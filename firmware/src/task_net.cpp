// Task_Net: sole owner of Wi-Fi, NTP, espMqttClient (UseInternalTask::NO),
// JSON parsing/serialization, QoS 1 offline FIFO queue, and PDR/RTT test runners.

#include <ArduinoJson.h>
#include <ArduinoOTA.h>
#include <Preferences.h>
#include <WebServer.h>
#include <WiFi.h>
#include <espMqttClient.h>
#include <time.h>

#include "app_state.h"

#if __has_include("secrets.h")
#include "secrets.h"
#else
#include "secrets.example.h"
#endif

namespace {

// Static buffers for espMqttClient (library stores raw pointers, never copies!)
char sDeviceId[16] = "kl-000000";
char sWifiSsid[40] = "";
char sWifiPass[64] = "";
char sMqttHost[64] = "";
char sMqttUser[40] = "";
char sMqttPass[40] = "";
uint16_t sMqttPort = MQTT_PORT;

char sTopicReport[48] = "";
char sTopicPos[48] = "";
char sTopicStatus[48] = "";
char sTopicAlert[48] = "";
char sTopicAck[48] = "";
char sTopicCmd[48] = "";
const char sLwtPayload[] = "{\"v\":1,\"online\":false}";

char sRxBuf[1024];

espMqttClient gMqtt(espMqttClientTypes::UseInternalTask::NO);
kelana::OfflineReportQueue gOfflineQ;
WebServer gWeb(WEB_CONSOLE_PORT);
bool gWebStarted = false;
bool gApActive = false;
uint32_t gWifiDownSinceMs = 0;
uint32_t gWifiUpSinceMs = 0;
char gLogOutBuf[AppContext::kLogRingSize + 1]{};

const char kWebConsoleHtml[] PROGMEM = R"HTML(<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KELANA Console</title><style>
*{box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif}body{margin:0;padding:12px;background:#f8fafc;color:#0f172a;max-width:760px;margin-inline:auto}
h2{margin:0 0 8px;font-size:1.1rem}.card{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:12px;margin-bottom:10px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:6px;font-size:.82rem}.kv{background:#f1f5f9;padding:6px 8px;border-radius:6px}
.kv b{display:block;font-size:.72rem;color:#475569}label{display:block;font-size:.8rem;font-weight:600;margin:6px 0 3px}
input{width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:7px;font-size:.88rem}
.row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}button{padding:8px 12px;border:0;border-radius:7px;font-weight:700;cursor:pointer;font-size:.82rem}
.pri{background:#15803d;color:#fff}.sec{background:#e2e8f0;color:#0f172a}.dan{background:#dc2626;color:#fff}
pre{background:#0f172a;color:#e2e8f0;padding:10px;border-radius:8px;height:260px;overflow:auto;font-size:.74rem;line-height:1.35;margin:8px 0 0;white-space:pre-wrap;word-break:break-word}
.msg{font-size:.82rem;margin-top:6px;color:#15803d;font-weight:600}
</style></head><body>
<h2>KELANA Wireless Console</h2>
<div class="card"><div class="grid" id="st">Memuat status...</div>
<div class="row"><button class="sec" onclick="act('/sim','Toggle SIM')">Toggle SIM</button><button class="dan" onclick="if(confirm('Reboot ESP32?'))act('/reboot','Reboot')">Reboot ESP32</button></div></div>
<div class="card"><form id="cfg"><div class="grid">
<div><label>Wi-Fi SSID</label><input id="ssid" name="ssid" maxlength="38" placeholder="SSID baru"></div>
<div><label>Wi-Fi Password</label><input id="pass" name="pass" type="password" maxlength="62" placeholder="(kosong = tidak ubah / open)"></div>
<div><label>MQTT Host / IP</label><input id="host" name="host" maxlength="62" placeholder="192.168.x.x"></div>
<div><label>MQTT Port</label><input id="port" name="port" type="number" min="1" max="65535"></div>
<div><label>MQTT User (opsional)</label><input id="user" name="user" maxlength="38"></div>
<div><label>MQTT Pass (opsional)</label><input id="mpass" name="mpass" type="password" maxlength="38"></div>
</div><div class="row"><button class="pri" type="submit">Simpan &amp; Hubungkan Ulang</button></div><div class="msg" id="msg"></div></form></div>
<div class="card"><div class="row" style="margin-top:0;justify-content:space-between;align-items:center"><b>Serial Monitor Wireless</b>
<div><button class="sec" id="pbtn" onclick="paused=!paused;this.textContent=paused?'Resume':'Pause'">Pause</button> <button class="sec" onclick="pollLogs(true)">Refresh</button></div></div>
<pre id="logs">Menunggu log...</pre></div>
<script>
let paused=false,prefilled=false;
async function pollStatus(){try{const r=await fetch('/status.json');if(!r.ok)return;const d=await r.json();
document.getElementById('st').innerHTML=`<div class="kv"><b>Device</b>${d.id} (v${d.fw})</div><div class="kv"><b>Wi-Fi</b>${d.wifi?d.ip+' ('+d.rssi+' dBm)':'Putus'}${d.ap?' + AP 192.168.4.1':''}</div><div class="kv"><b>MQTT</b>${d.mqtt?'Terhubung':'Terputus'} (${d.host}:${d.port})</div><div class="kv"><b>GPS / Antre</b>${d.sim?'SIM':(d.fix?'Fix '+d.sat:'No Fix '+d.sat)} · q=${d.q}</div><div class="kv"><b>Sensor Hujan</b>${d.rain?'BASAH':'Kering'} (ADC ${d.radc})</div>`;
if(!prefilled){prefilled=true;ssid.value=d.ssid||'';host.value=d.host||'';port.value=d.port||1883;}}catch{}}
async function pollLogs(force){if(paused&&!force)return;try{const r=await fetch('/logs');if(!r.ok)return;const el=document.getElementById('logs');const atBot=el.scrollTop+el.clientHeight>=el.scrollHeight-24;el.textContent=await r.text();if(atBot)el.scrollTop=el.scrollHeight;}catch{}}
async function act(u,lbl){const m=document.getElementById('msg');try{const r=await fetch(u,{method:'POST'});m.textContent=r.ok?lbl+' terkirim.':'Gagal '+lbl;setTimeout(pollStatus,600);}catch{m.textContent='Koneksi terputus saat '+lbl;}}
document.getElementById('cfg').onsubmit=async(e)=>{e.preventDefault();const m=document.getElementById('msg');m.textContent='Menyimpan...';
try{const r=await fetch('/config',{method:'POST',body:new URLSearchParams(new FormData(e.target))});const t=await r.text();m.textContent=t;setTimeout(pollStatus,800);}catch{m.textContent='Gagal mengirim konfigurasi.';}};
pollStatus();pollLogs(true);setInterval(pollStatus,3000);setInterval(()=>pollLogs(false),1500);
</script></body></html>)HTML";

uint32_t gSeqCounter = 0;
uint16_t gInFlightPktId = 0;
uint32_t gInFlightSentMs = 0;
bool gNeedInitialStatus = false;

// Exponential reconnect backoff state
uint32_t gWifiBackoffMs = RECONNECT_BACKOFF_MIN_MS;
uint32_t gNextWifiAttemptMs = 0;
uint32_t gMqttBackoffMs = RECONNECT_BACKOFF_MIN_MS;
uint32_t gNextMqttAttemptMs = 0;

// PDR / RTT test state
enum class TestMode : uint8_t { IDLE, PDR, RTT };
TestMode gTestMode = TestMode::IDLE;
uint16_t gTestRemaining = 0;
uint16_t gTestTotal = 0;
uint32_t gNextTestSendMs = 0;

struct RttEntry {
  uint32_t seq = 0;
  uint32_t sentMs = 0;
  bool used = false;
};
constexpr size_t kRttSlots = 16;
RttEntry gRttSlots[kRttSlots]{};
uint32_t gRttCount = 0;
uint32_t gRttSumMs = 0;
uint32_t gRttMinMs = 0xFFFFFFFFUL;
uint32_t gRttMaxMs = 0;
uint32_t gRttLastSentMs = 0;

uint32_t currentEpochSec() {
  time_t now = time(nullptr);
  return (now >= 1700000000) ? static_cast<uint32_t>(now) : 0;
}

void recordRttSend(uint32_t seq, uint32_t nowMs) {
  for (size_t i = 0; i < kRttSlots; ++i) {
    if (!gRttSlots[i].used) {
      gRttSlots[i] = {seq, nowMs, true};
      return;
    }
  }
  // Overwrite slot 0 if saturated
  gRttSlots[0] = {seq, nowMs, true};
}

bool consumeRttAck(uint32_t seq, uint32_t nowMs, uint32_t& outRttMs) {
  for (size_t i = 0; i < kRttSlots; ++i) {
    if (gRttSlots[i].used && gRttSlots[i].seq == seq) {
      outRttMs = nowMs - gRttSlots[i].sentMs;
      gRttSlots[i].used = false;
      return true;
    }
  }
  return false;
}

uint32_t fnv1aHash(const char* a, const char* b, const char* c) {
  uint32_t h = 2166136261UL;
  const char* parts[3] = {a ? a : "", b ? b : "", c ? c : ""};
  for (int i = 0; i < 3; ++i) {
    for (const char* p = parts[i]; *p; ++p) {
      h ^= static_cast<uint8_t>(*p);
      h *= 16777619UL;
    }
    h ^= 0xFF;
    h *= 16777619UL;
  }
  return h == 0 ? 1UL : h;
}

void loadConfigFromNvs() {
  Preferences prefs;
  prefs.begin("kelana", false);
  const uint32_t compiledHash = fnv1aHash(WIFI_SSID, WIFI_PASS, MQTT_HOST);
  const uint32_t storedHash = prefs.getUInt("sec_h", 0);
  if (storedHash != compiledHash) {
    prefs.putString("ssid", WIFI_SSID);
    prefs.putString("pass", WIFI_PASS);
    prefs.putString("host", MQTT_HOST);
    prefs.putString("user", MQTT_USER);
    prefs.putString("mpass", MQTT_PASS);
    prefs.putUShort("port", MQTT_PORT);
    prefs.putUInt("sec_h", compiledHash);
    gApp.logPrintf("[NET] Updated NVS from secrets.h (SSID='%s', host='%s')\n", WIFI_SSID, MQTT_HOST);
  }
  String ssid = prefs.getString("ssid", WIFI_SSID);
  String pass = prefs.getString("pass", WIFI_PASS);
  String host = prefs.getString("host", MQTT_HOST);
  String user = prefs.getString("user", MQTT_USER);
  String mpass = prefs.getString("mpass", MQTT_PASS);
  sMqttPort = prefs.getUShort("port", MQTT_PORT);
  prefs.end();

  strncpy(sWifiSsid, ssid.c_str(), sizeof(sWifiSsid) - 1);
  strncpy(sWifiPass, pass.c_str(), sizeof(sWifiPass) - 1);
  strncpy(sMqttHost, host.c_str(), sizeof(sMqttHost) - 1);
  strncpy(sMqttUser, user.c_str(), sizeof(sMqttUser) - 1);
  strncpy(sMqttPass, mpass.c_str(), sizeof(sMqttPass) - 1);
}

void saveWifiToNvs(const char* ssid, const char* pass) {
  Preferences prefs;
  prefs.begin("kelana", false);
  prefs.putString("ssid", ssid);
  prefs.putString("pass", pass);
  prefs.end();
  strncpy(sWifiSsid, ssid, sizeof(sWifiSsid) - 1);
  sWifiSsid[sizeof(sWifiSsid) - 1] = '\0';
  strncpy(sWifiPass, pass, sizeof(sWifiPass) - 1);
  sWifiPass[sizeof(sWifiPass) - 1] = '\0';
}

void saveMqttToNvs(const char* host, uint16_t port) {
  Preferences prefs;
  prefs.begin("kelana", false);
  prefs.putString("host", host);
  prefs.putUShort("port", port);
  prefs.end();
  strncpy(sMqttHost, host, sizeof(sMqttHost) - 1);
  sMqttHost[sizeof(sMqttHost) - 1] = '\0';
  sMqttPort = port;
}

void saveMqttAuthToNvs(const char* user, const char* pass) {
  Preferences prefs;
  prefs.begin("kelana", false);
  prefs.putString("user", user);
  prefs.putString("mpass", pass);
  prefs.end();
  strncpy(sMqttUser, user, sizeof(sMqttUser) - 1);
  sMqttUser[sizeof(sMqttUser) - 1] = '\0';
  strncpy(sMqttPass, pass, sizeof(sMqttPass) - 1);
  sMqttPass[sizeof(sMqttPass) - 1] = '\0';
}

void buildTopics() {
  uint8_t mac[6]{};
  WiFi.macAddress(mac);
  snprintf(sDeviceId, sizeof(sDeviceId), "kl-%02x%02x%02x", mac[3], mac[4], mac[5]);
  snprintf(sTopicReport, sizeof(sTopicReport), "kelana/v1/dev/%s/report", sDeviceId);
  snprintf(sTopicPos,    sizeof(sTopicPos),    "kelana/v1/dev/%s/pos",    sDeviceId);
  snprintf(sTopicStatus, sizeof(sTopicStatus), "kelana/v1/dev/%s/status", sDeviceId);
  snprintf(sTopicAlert,  sizeof(sTopicAlert),  "kelana/v1/dev/%s/alert",  sDeviceId);
  snprintf(sTopicAck,    sizeof(sTopicAck),    "kelana/v1/dev/%s/ack",    sDeviceId);
  snprintf(sTopicCmd,    sizeof(sTopicCmd),    "kelana/v1/dev/%s/cmd",    sDeviceId);
}

void configureMqttClient() {
  gMqtt.setClientId(sDeviceId);
  gMqtt.setKeepAlive(MQTT_KEEPALIVE_S);
  gMqtt.setCleanSession(true);
  gMqtt.setServer(sMqttHost, sMqttPort);
  gMqtt.setWill(sTopicStatus, 1, true, sLwtPayload);
  if (sMqttUser[0] != '\0') {
    gMqtt.setCredentials(sMqttUser, sMqttPass);
  } else {
    gMqtt.setCredentials(nullptr, nullptr);
  }
}

void publishStatus(const PosSnapshot& pos, uint32_t nowMs) {
  if (!gMqtt.connected()) return;
  char payload[288];
  snprintf(payload, sizeof(payload),
           "{\"v\":1,\"online\":true,\"rssi\":%d,\"fw\":\"%s\",\"ip\":\"%s\",\"rain\":%s,\"radc\":%d,\"q\":%u,\"dropped\":%u,\"sat\":%u,\"sim\":%s,\"up\":%lu}",
           WiFi.RSSI(), KELANA_FW_VERSION,
           WiFi.localIP().toString().c_str(),
           pos.rain ? "true" : "false", pos.rainAdc,
           static_cast<unsigned>(gOfflineQ.size()),
           static_cast<unsigned>(gOfflineQ.dropped()),
           static_cast<unsigned>(pos.sat),
           pos.sim ? "true" : "false",
           static_cast<unsigned long>(nowMs));
  gMqtt.publish(sTopicStatus, 1, true, payload);
}

void publishPos(const PosSnapshot& pos, uint32_t nowMs) {
  if (!gMqtt.connected()) return;
  char hdgBuf[16];
  if (pos.hasHdg) {
    snprintf(hdgBuf, sizeof(hdgBuf), "%.1f", pos.hdg);
  } else {
    strcpy(hdgBuf, "null");
  }
  char payload[240];
  snprintf(payload, sizeof(payload),
           "{\"v\":1,\"id\":\"%s\",\"lat\":%.6f,\"lon\":%.6f,\"hdg\":%s,\"spd\":%.1f,\"fix\":%s,\"sim\":%s,\"ts\":%lu,\"up\":%lu}",
           sDeviceId, pos.lat, pos.lon, hdgBuf, pos.spd,
           pos.fix ? "true" : "false",
           pos.sim ? "true" : "false",
           static_cast<unsigned long>(currentEpochSec()),
           static_cast<unsigned long>(nowMs));
  gMqtt.publish(sTopicPos, 0, false, payload);
}

void trySendNextReport(uint32_t nowMs) {
  if (!gMqtt.connected() || gInFlightPktId != 0 || gOfflineQ.empty()) return;
  kelana::ReportItem* item = gOfflineQ.peek();
  if (!item) return;

  char hdgBuf[16];
  if (item->hasHdg) {
    snprintf(hdgBuf, sizeof(hdgBuf), "%.1f", item->hdg);
  } else {
    strcpy(hdgBuf, "null");
  }
  char payload[280];
  snprintf(payload, sizeof(payload),
           "{\"v\":1,\"id\":\"%s\",\"seq\":%lu,\"type\":\"%s\",\"lat\":%.6f,\"lon\":%.6f,"
           "\"hdg\":%s,\"spd\":%.1f,\"rain\":%s,\"sim\":%s,\"q\":%s,\"ts\":%lu,\"up\":%lu}",
           sDeviceId, static_cast<unsigned long>(item->seq), kelana::reportTypeStr(item->type),
           item->lat, item->lon, hdgBuf, item->spd,
           item->rain ? "true" : "false",
           item->sim ? "true" : "false",
           item->queued ? "true" : "false",
           static_cast<unsigned long>(item->ts),
           static_cast<unsigned long>(item->upMs));

  uint16_t pid = gMqtt.publish(sTopicReport, 1, false, payload);
  if (pid != 0) {
    gInFlightPktId = pid;
    gInFlightSentMs = nowMs;
    if (item->type == kelana::ReportType::TEST && gTestMode == TestMode::RTT) {
      recordRttSend(item->seq, nowMs);
      gRttLastSentMs = nowMs;
    }
    gApp.logPrintf("[NET] TX report seq=%lu type=%s q=%d (pkt=%u)\n",
                   static_cast<unsigned long>(item->seq),
                   kelana::reportTypeStr(item->type),
                   item->queued ? 1 : 0, pid);
  }
}

void handleIncomingJson(const char* topic, const char* jsonStr, uint32_t nowMs) {
  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, jsonStr);
  if (err) {
    gApp.logPrintf("[NET] Bad JSON on %s: %s\n", topic, err.c_str());
    return;
  }

  if (strcmp(topic, sTopicAlert) == 0) {
    const char* st = doc["state"] | "";
    kelana::AlertState parsed = kelana::parseAlertState(st);
    if (parsed == kelana::AlertState::NONE) return;

    AlertSnapshot a{};
    a.state = parsed;
    strncpy(a.hid, doc["hid"] | "", sizeof(a.hid) - 1);
    strncpy(a.type, doc["type"] | "", sizeof(a.type) - 1);
    strncpy(a.turn, doc["turn"] | "LURUS", sizeof(a.turn) - 1);
    strncpy(a.rleds, doc["rleds"] | "", sizeof(a.rleds) - 1);
    a.devSeg = static_cast<uint8_t>(doc["dev_seg"] | 0);
    a.distM = doc["dist"] | 0;
    a.ageS = doc["age_s"] | 0;
    a.reporters = doc["n"] | 0;
    a.receivedMs = nowMs;
    gApp.writeAlert(a);

    gApp.logPrintf("[ALERT] %s hid=%s type=%s dist=%dm turn=%s seg=%u rleds=%s\n",
                   kelana::alertStateStr(a.state), a.hid[0] ? a.hid : "-",
                   a.type[0] ? a.type : "-", a.distM, a.turn,
                   static_cast<unsigned>(a.devSeg), a.rleds[0] ? a.rleds : "-");
  } else if (strcmp(topic, sTopicAck) == 0) {
    uint32_t seq = doc["seq"] | 0;
    uint32_t rttMs = 0;
    if (consumeRttAck(seq, nowMs, rttMs)) {
      ++gRttCount;
      gRttSumMs += rttMs;
      if (rttMs < gRttMinMs) gRttMinMs = rttMs;
      if (rttMs > gRttMaxMs) gRttMaxMs = rttMs;
      gApp.logPrintf("RTT_CSV,%lu,%lu,%d\n",
                     static_cast<unsigned long>(seq),
                     static_cast<unsigned long>(rttMs),
                     WiFi.RSSI());
    }
  } else if (strcmp(topic, sTopicCmd) == 0) {
    if (doc["wifi_ssid"].is<const char*>()) {
      const char* nSsid = doc["wifi_ssid"] | "";
      const char* nPass = doc["wifi_pass"] | "";
      if (nSsid[0] != '\0') {
        NetCmd nc{};
        nc.kind = NetCmdKind::SET_WIFI;
        strncpy(nc.a, nSsid, sizeof(nc.a) - 1);
        strncpy(nc.b, nPass, sizeof(nc.b) - 1);
        xQueueSend(gApp.qNetCmd, &nc, pdMS_TO_TICKS(50));
      }
    }
    if (doc["mqtt_host"].is<const char*>()) {
      const char* nHost = doc["mqtt_host"] | "";
      uint16_t nPort = doc["mqtt_port"] | sMqttPort;
      if (nHost[0] != '\0') {
        NetCmd nc{};
        nc.kind = NetCmdKind::SET_MQTT;
        strncpy(nc.a, nHost, sizeof(nc.a) - 1);
        nc.num = nPort ? nPort : MQTT_PORT;
        xQueueSend(gApp.qNetCmd, &nc, pdMS_TO_TICKS(50));
      }
    }
    if (!doc["mqtt_user"].isNull()) {
      NetCmd nc{};
      nc.kind = NetCmdKind::SET_MQTT_AUTH;
      strncpy(nc.a, doc["mqtt_user"] | "", sizeof(nc.a) - 1);
      strncpy(nc.b, doc["mqtt_pass"] | "", sizeof(nc.b) - 1);
      xQueueSend(gApp.qNetCmd, &nc, pdMS_TO_TICKS(50));
    }
    if (doc["reboot"] | false) {
      gApp.logPrintf("[NET] Reboot requested via MQTT cmd\n");
      delay(150);
      ESP.restart();
    }

    SimCmd sc{};
    bool hasSim = !doc["sim"].isNull();
    sc.flag = doc["sim"] | true;
    sc.speedKmh = doc["speed_kmh"] | SIM_DEFAULT_SPEED_KMH;
    sc.startM = doc["start_m"] | 0.0f;
    sc.loop = doc["loop"] | true;
    const char* trk = doc["track"] | "";
    strncpy(sc.trackName, trk, sizeof(sc.trackName) - 1);

    if (doc["pts"].is<JsonArray>()) {
      JsonArray arr = doc["pts"].as<JsonArray>();
      uint8_t n = 0;
      for (JsonVariant v : arr) {
        if (n >= SIM_MAX_POINTS) break;
        if (v.is<JsonArray>() && v.size() >= 2) {
          sc.pts[n].lat = v[0].as<double>();
          sc.pts[n].lon = v[1].as<double>();
          ++n;
        }
      }
      if (n >= 2) {
        sc.kind = SimCmdKind::SET_TRACK_POINTS;
        sc.numPts = n;
        xQueueSend(gApp.qSimCmd, &sc, pdMS_TO_TICKS(50));
        return;
      }
    }

    if (trk[0] != '\0') {
      sc.kind = SimCmdKind::LOAD_PRESET;
      xQueueSend(gApp.qSimCmd, &sc, pdMS_TO_TICKS(50));
    } else if (hasSim) {
      sc.kind = SimCmdKind::SET_SIM_ENABLED;
      xQueueSend(gApp.qSimCmd, &sc, pdMS_TO_TICKS(50));
    } else if (!doc["speed_kmh"].isNull()) {
      sc.kind = SimCmdKind::SET_SPEED;
      xQueueSend(gApp.qSimCmd, &sc, pdMS_TO_TICKS(50));
    }
  }
}

void onMqttConnect(bool sessionPresent) {
  (void)sessionPresent;
  gMqttBackoffMs = RECONNECT_BACKOFF_MIN_MS;
  gInFlightPktId = 0;
  gNeedInitialStatus = true;

  gMqtt.subscribe(sTopicAlert, 1);
  gMqtt.subscribe(sTopicAck, 0);
  gMqtt.subscribe(sTopicCmd, 1);
  gApp.logPrintf("[NET] MQTT connected to %s:%u as %s (queued=%u)\n",
                 sMqttHost, sMqttPort, sDeviceId, static_cast<unsigned>(gOfflineQ.size()));
}

void onMqttDisconnect(espMqttClientTypes::DisconnectReason reason) {
  gInFlightPktId = 0;
  gOfflineQ.markAllQueued();
  gApp.logPrintf("[NET] MQTT disconnected (%s), queued=%u\n",
                 espMqttClientTypes::disconnectReasonToString(reason),
                 static_cast<unsigned>(gOfflineQ.size()));
}

void onMqttPublishAck(uint16_t packetId) {
  if (packetId != 0 && packetId == gInFlightPktId) {
    gOfflineQ.pop();
    gInFlightPktId = 0;
  }
}

void onMqttMessage(const espMqttClientTypes::MessageProperties& props, const char* topic,
                   const uint8_t* payload, size_t len, size_t index, size_t total) {
  (void)props;
  if (total >= sizeof(sRxBuf)) return;
  if (index + len <= sizeof(sRxBuf) - 1) {
    memcpy(sRxBuf + index, payload, len);
  }
  if (index + len == total) {
    sRxBuf[total] = '\0';
    handleIncomingJson(topic, sRxBuf, millis());
  }
}

void setupWebConsole() {
  if (gWebStarted) return;
  gWeb.on("/", HTTP_GET, []() {
    gWeb.send_P(200, "text/html", kWebConsoleHtml);
  });
  gWeb.on("/logs", HTTP_GET, []() {
    gApp.copyLogs(gLogOutBuf, sizeof(gLogOutBuf));
    gWeb.send(200, "text/plain; charset=utf-8", gLogOutBuf);
  });
  gWeb.on("/status.json", HTTP_GET, []() {
    const PosSnapshot p = gApp.readPos();
    char buf[420];
    snprintf(buf, sizeof(buf),
             "{\"id\":\"%s\",\"fw\":\"%s\",\"wifi\":%s,\"ip\":\"%s\",\"rssi\":%d,\"ap\":%s,"
             "\"ssid\":\"%s\",\"mqtt\":%s,\"host\":\"%s\",\"port\":%u,\"fix\":%s,\"sat\":%u,"
             "\"sim\":%s,\"rain\":%s,\"radc\":%d,\"rspr\":%d,\"q\":%u,\"heap\":%lu}",
             sDeviceId, KELANA_FW_VERSION,
             WiFi.status() == WL_CONNECTED ? "true" : "false",
             WiFi.localIP().toString().c_str(),
             WiFi.status() == WL_CONNECTED ? WiFi.RSSI() : 0,
             gApActive ? "true" : "false",
             sWifiSsid,
             gMqtt.connected() ? "true" : "false",
             sMqttHost, static_cast<unsigned>(sMqttPort),
             p.fix ? "true" : "false", static_cast<unsigned>(p.sat),
             p.sim ? "true" : "false",
             p.rain ? "true" : "false", p.rainAdc, p.rainSpread,
             static_cast<unsigned>(gOfflineQ.size()),
             static_cast<unsigned long>(ESP.getFreeHeap()));
    gWeb.send(200, "application/json", buf);
  });
  gWeb.on("/config", HTTP_POST, []() {
    bool updated = false;
    String nSsid = gWeb.arg("ssid");
    nSsid.trim();
    if (nSsid.length() > 0) {
      String nPass = gWeb.arg("pass");
      const bool ssidChanged = (strcmp(nSsid.c_str(), sWifiSsid) != 0);
      if (nPass.length() > 0 || ssidChanged || gWeb.arg("clear_pass") == "1") {
        NetCmd nc{};
        nc.kind = NetCmdKind::SET_WIFI;
        strncpy(nc.a, nSsid.c_str(), sizeof(nc.a) - 1);
        strncpy(nc.b, nPass.c_str(), sizeof(nc.b) - 1);
        xQueueSend(gApp.qNetCmd, &nc, pdMS_TO_TICKS(50));
        updated = true;
      }
    }
    String nHost = gWeb.arg("host");
    nHost.trim();
    if (nHost.length() > 0) {
      long nPort = gWeb.arg("port").toInt();
      NetCmd nc{};
      nc.kind = NetCmdKind::SET_MQTT;
      strncpy(nc.a, nHost.c_str(), sizeof(nc.a) - 1);
      nc.num = (nPort > 0 && nPort <= 65535) ? static_cast<uint16_t>(nPort) : sMqttPort;
      xQueueSend(gApp.qNetCmd, &nc, pdMS_TO_TICKS(50));
      updated = true;
    }
    if (gWeb.hasArg("user")) {
      String nUser = gWeb.arg("user");
      nUser.trim();
      String nMpass = gWeb.arg("mpass");
      if (nUser.length() > 0 || strcmp(sMqttUser, "") != 0) {
        NetCmd nc{};
        nc.kind = NetCmdKind::SET_MQTT_AUTH;
        strncpy(nc.a, nUser.c_str(), sizeof(nc.a) - 1);
        strncpy(nc.b, nMpass.c_str(), sizeof(nc.b) - 1);
        xQueueSend(gApp.qNetCmd, &nc, pdMS_TO_TICKS(50));
        updated = true;
      }
    }
    gWeb.send(200, "text/plain", updated ? "Konfigurasi disimpan. Menyambungkan ulang..." : "Tidak ada perubahan.");
  });
  gWeb.on("/sim", HTTP_POST, []() {
    SimCmd sc{};
    sc.kind = SimCmdKind::TOGGLE_SIM;
    xQueueSend(gApp.qSimCmd, &sc, pdMS_TO_TICKS(50));
    gWeb.send(200, "text/plain", "SIM toggled");
  });
  gWeb.on("/reboot", HTTP_POST, []() {
    gWeb.send(200, "text/plain", "Rebooting...");
    gApp.logPrintf("[NET] Reboot requested via Web Console\n");
    delay(200);
    ESP.restart();
  });
  gWeb.begin();
  gWebStarted = true;
  gApp.logPrintf("[WEB] Wireless console ready on port %u\n", WEB_CONSOLE_PORT);
}

}  // namespace

void taskNet(void* param) {
  (void)param;

  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(false);
  if (WIFI_SLEEP_DISABLED) {
    WiFi.setSleep(false);
  }

  buildTopics();
  loadConfigFromNvs();
  setupWebConsole();

  gMqtt.onConnect(onMqttConnect);
  gMqtt.onDisconnect(onMqttDisconnect);
  gMqtt.onPublish(onMqttPublishAck);
  gMqtt.onMessage(onMqttMessage);
  configureMqttClient();

  gApp.logPrintf("[NET] Device ID: %s | WiFi SSID: '%s' | Broker: %s:%u\n",
                 sDeviceId, sWifiSsid, sMqttHost, sMqttPort);
  gApp.logPrintf("[NET] To change without reflashing: wifi <ssid> <pass> | mqtt <ip> [port]\n");

  bool ntpStarted = false;
  bool otaStarted = false;
  bool wasStandby = false;
  uint32_t lastPosMs = 0;
  uint32_t lastStatusMs = 0;
  uint32_t lastSnapMs = 0;

  for (;;) {
    const uint32_t nowMs = millis();
    const bool inStandby = gApp.isStandby();

    // Soft Standby power management: clean MQTT offline + Wi-Fi radio off
    if (inStandby) {
      if (!wasStandby) {
        wasStandby = true;
        otaStarted = false;
        if (gMqtt.connected()) {
          gMqtt.publish(sTopicStatus, 1, true, sLwtPayload);
          for (int k = 0; k < 5; ++k) {
            gMqtt.loop();
            vTaskDelay(pdMS_TO_TICKS(20));
          }
          gMqtt.disconnect(false);
          gMqtt.loop();
        }
        WiFi.disconnect(true);
        if (gApActive) {
          WiFi.softAPdisconnect(true);
          gApActive = false;
        }
        WiFi.mode(WIFI_OFF);
        gWifiDownSinceMs = 0;
        gWifiUpSinceMs = 0;
        gInFlightPktId = 0;
        gApp.logPrintf("[NET] Soft Standby ON: MQTT offline, Wi-Fi radio OFF\n");

        NetSnapshot ns{};
        ns.wifiConnected = false;
        ns.mqttConnected = false;
        ns.ntpSynced = false;
        ns.rssi = 0;
        ns.queued = static_cast<uint32_t>(gOfflineQ.size());
        ns.dropped = gOfflineQ.dropped();
        strncpy(ns.deviceId, sDeviceId, sizeof(ns.deviceId) - 1);
        strncpy(ns.ssid, sWifiSsid, sizeof(ns.ssid) - 1);
        strncpy(ns.mqttHost, sMqttHost, sizeof(ns.mqttHost) - 1);
        ns.mqttPort = sMqttPort;
        gApp.writeNet(ns);
      }
      vTaskDelay(pdMS_TO_TICKS(100));
      continue;
    } else if (wasStandby) {
      wasStandby = false;
      WiFi.mode(WIFI_STA);
      WiFi.setAutoReconnect(false);
      if (WIFI_SLEEP_DISABLED) {
        WiFi.setSleep(false);
      }
      ntpStarted = false;
      gWifiBackoffMs = RECONNECT_BACKOFF_MIN_MS;
      gNextWifiAttemptMs = nowMs;
      gMqttBackoffMs = RECONNECT_BACKOFF_MIN_MS;
      gNextMqttAttemptMs = nowMs;
      gApp.logPrintf("[NET] Soft Standby OFF: Wi-Fi STA enabled, reconnecting...\n");
    }

    const PosSnapshot pos = gApp.readPos();

    // 1. Handle CLI network commands (Wi-Fi/MQTT reconfig, PDR/RTT tests)
    NetCmd nc{};
    while (xQueueReceive(gApp.qNetCmd, &nc, 0) == pdTRUE) {
      if (nc.kind == NetCmdKind::SET_WIFI) {
        saveWifiToNvs(nc.a, nc.b);
        gApp.logPrintf("[NET] Saved Wi-Fi SSID='%s', reconnecting...\n", sWifiSsid);
        if (gMqtt.connected()) gMqtt.disconnect(true);
        WiFi.disconnect(true);
        gWifiBackoffMs = RECONNECT_BACKOFF_MIN_MS;
        gNextWifiAttemptMs = nowMs;
      } else if (nc.kind == NetCmdKind::SET_MQTT) {
        saveMqttToNvs(nc.a, nc.num);
        gApp.logPrintf("[NET] Saved MQTT broker=%s:%u, reconnecting...\n", sMqttHost, sMqttPort);
        if (gMqtt.connected()) gMqtt.disconnect(true);
        configureMqttClient();
        gMqttBackoffMs = RECONNECT_BACKOFF_MIN_MS;
        gNextMqttAttemptMs = nowMs;
      } else if (nc.kind == NetCmdKind::SET_MQTT_AUTH) {
        saveMqttAuthToNvs(nc.a, nc.b);
        gApp.logPrintf("[NET] Saved MQTT auth (user='%s'), reconnecting...\n",
                       sMqttUser[0] ? sMqttUser : "<anonymous>");
        if (gMqtt.connected()) gMqtt.disconnect(true);
        configureMqttClient();
        gMqttBackoffMs = RECONNECT_BACKOFF_MIN_MS;
        gNextMqttAttemptMs = nowMs;
      } else if (nc.kind == NetCmdKind::START_TEST_PDR) {
        gTestMode = TestMode::PDR;
        gTestTotal = nc.num;
        gTestRemaining = nc.num;
        gNextTestSendMs = nowMs;
        gApp.logPrintf("[TEST] Starting PDR test: %u TEST packets (seq starts at %lu)\n",
                       gTestTotal, static_cast<unsigned long>(gSeqCounter + 1));
      } else if (nc.kind == NetCmdKind::START_TEST_RTT) {
        gTestMode = TestMode::RTT;
        gTestTotal = nc.num;
        gTestRemaining = nc.num;
        gRttCount = 0; gRttSumMs = 0; gRttMinMs = 0xFFFFFFFFUL; gRttMaxMs = 0;
        memset(gRttSlots, 0, sizeof(gRttSlots));
        gNextTestSendMs = nowMs;
        gApp.logPrintf("[TEST] Starting RTT test: %u TEST packets\nRTT_CSV,seq,rtt_ms,rssi\n", gTestTotal);
      }
    }

    // 2. Drain new reports from Task_Sensors into persistent offline FIFO queue
    kelana::ReportItem incoming{};
    while (xQueueReceive(gApp.qReport, &incoming, 0) == pdTRUE) {
      incoming.seq = ++gSeqCounter;
      if (!gMqtt.connected()) {
        incoming.queued = true;
      }
      if (!gOfflineQ.push(incoming)) {
        gApp.logPrintf("[NET] Offline queue full (%u), dropped oldest! total_dropped=%lu\n",
                       QUEUE_MAX, static_cast<unsigned long>(gOfflineQ.dropped()));
        gApp.emitUi(UiEventKind::QUEUE_DROPPED);
      }
    }

    // 3. Wi-Fi reconnect state machine + Auto-Setup AP fallback (when Wi-Fi absent >= 20s)
    const bool wifiOk = (WiFi.status() == WL_CONNECTED);
    if (!wifiOk) {
      gWifiUpSinceMs = 0;
      if (gWifiDownSinceMs == 0) gWifiDownSinceMs = nowMs;
      if (!gApActive && (nowMs - gWifiDownSinceMs) >= WIFI_AP_FALLBACK_MS) {
        WiFi.mode(WIFI_AP_STA);
        char apName[28];
        snprintf(apName, sizeof(apName), "KELANA-%s", sDeviceId);
        WiFi.softAP(apName, WIFI_AP_PASS);
        gApActive = true;
        gApp.logPrintf("[AP] Setup AP aktif: SSID='%s' pass='%s' -> http://%s/\n",
                       apName, WIFI_AP_PASS, WiFi.softAPIP().toString().c_str());
      }
      if (sWifiSsid[0] != '\0' && static_cast<int32_t>(nowMs - gNextWifiAttemptMs) >= 0) {
        gApp.logPrintf("[NET] Connecting Wi-Fi '%s'...\n", sWifiSsid);
        WiFi.begin(sWifiSsid, sWifiPass);
        gNextWifiAttemptMs = nowMs + gWifiBackoffMs;
        gWifiBackoffMs = min<uint32_t>(gWifiBackoffMs * 2, RECONNECT_BACKOFF_MAX_MS);
      }
    } else {
      gWifiDownSinceMs = 0;
      if (gWifiUpSinceMs == 0) gWifiUpSinceMs = nowMs;
      if (gApActive && (nowMs - gWifiUpSinceMs) >= 15000) {
        WiFi.softAPdisconnect(true);
        WiFi.mode(WIFI_STA);
        gApActive = false;
        gApp.logPrintf("[AP] Wi-Fi stabil 15 dtk, Setup AP dimatikan.\n");
      }
      gWifiBackoffMs = RECONNECT_BACKOFF_MIN_MS;
      if (!ntpStarted) {
        configTime(7 * 3600, 0, NTP_SERVER);
        ntpStarted = true;
        gApp.logPrintf("[NET] Wi-Fi OK IP=%s RSSI=%d dBm\n",
                       WiFi.localIP().toString().c_str(), WiFi.RSSI());
      }
      if (OTA_ENABLED && !otaStarted) {
        ArduinoOTA.setHostname(sDeviceId);
        ArduinoOTA.setPort(OTA_PORT);
        if (OTA_PASSWORD[0] != '\0') {
          ArduinoOTA.setPassword(OTA_PASSWORD);
        }
        ArduinoOTA.onStart([]() {
          if (gMqtt.connected()) gMqtt.disconnect(true);
          gApp.logPrintf("[OTA] Start firmware update...\n");
        });
        ArduinoOTA.onEnd([]() {
          gApp.logPrintf("[OTA] Done, rebooting...\n");
        });
        ArduinoOTA.onError([](ota_error_t error) {
          gApp.logPrintf("[OTA] Error[%u]\n", static_cast<unsigned>(error));
        });
        ArduinoOTA.begin();
        otaStarted = true;
        gApp.logPrintf("[OTA] Ready: %s.local (%s:%u)\n",
                       sDeviceId, WiFi.localIP().toString().c_str(), OTA_PORT);
      }

      // 4. MQTT reconnect state machine (exponential backoff)
      if (gMqtt.disconnected() && sMqttHost[0] != '\0' &&
          static_cast<int32_t>(nowMs - gNextMqttAttemptMs) >= 0) {
        gApp.logPrintf("[NET] Connecting MQTT %s:%u...\n", sMqttHost, sMqttPort);
        gMqtt.connect();
        gNextMqttAttemptMs = nowMs + gMqttBackoffMs;
        gMqttBackoffMs = min<uint32_t>(gMqttBackoffMs * 2, RECONNECT_BACKOFF_MAX_MS);
      }
    }

    // 5. Drive espMqttClient, ArduinoOTA & Wireless Web Console inside Task_Net
    gMqtt.loop();
    if (OTA_ENABLED && otaStarted && wifiOk) {
      ArduinoOTA.handle();
    }
    if (gWebStarted && (wifiOk || gApActive)) {
      gWeb.handleClient();
    }

    // 6. Timeout stuck in-flight QoS 1 publish (retry without popping)
    if (gInFlightPktId != 0 && (nowMs - gInFlightSentMs) > 10000) {
      gApp.logPrintf("[NET] PUBACK timeout pkt=%u, will retry with q=true\n", gInFlightPktId);
      gInFlightPktId = 0;
      gOfflineQ.markAllQueued();
    }

    // 7. Run PDR / RTT generator if active
    if (gTestMode != TestMode::IDLE) {
      if (gTestRemaining > 0 && static_cast<int32_t>(nowMs - gNextTestSendMs) >= 0) {
        kelana::ReportItem t{};
        t.seq = ++gSeqCounter;
        t.type = kelana::ReportType::TEST;
        t.lat = pos.fix ? pos.lat : -7.2575;
        t.lon = pos.fix ? pos.lon : 112.7521;
        t.hdg = pos.hdg;
        t.hasHdg = pos.hasHdg;
        t.spd = pos.spd;
        t.rain = pos.rain;
        t.sim = true;
        t.queued = !gMqtt.connected();
        t.ts = currentEpochSec();
        t.upMs = nowMs;
        gOfflineQ.push(t);
        --gTestRemaining;
        gNextTestSendMs = nowMs + (gTestMode == TestMode::RTT ? 500 : 150);
      } else if (gTestRemaining == 0) {
        if (gTestMode == TestMode::PDR && gOfflineQ.empty() && gInFlightPktId == 0) {
          gApp.logPrintf("[TEST] PDR test finished: %u TEST packets PUBACK'd\n", gTestTotal);
          gTestMode = TestMode::IDLE;
        } else if (gTestMode == TestMode::RTT && gOfflineQ.empty() && gInFlightPktId == 0 &&
                   gRttLastSentMs != 0 && (nowMs - gRttLastSentMs) > 3000) {
          uint32_t avg = gRttCount ? (gRttSumMs / gRttCount) : 0;
          gApp.logPrintf("[TEST] RTT summary: ack=%lu/%u min=%lu avg=%lu max=%lu ms\n",
                         static_cast<unsigned long>(gRttCount), gTestTotal,
                         static_cast<unsigned long>(gRttCount ? gRttMinMs : 0),
                         static_cast<unsigned long>(avg),
                         static_cast<unsigned long>(gRttMaxMs));
          gTestMode = TestMode::IDLE;
        }
      }
    }

    // 8. Periodic status, pos, and queued report publishing
    if (gMqtt.connected()) {
      if (gNeedInitialStatus || (nowMs - lastStatusMs) >= STATUS_INTERVAL_MS) {
        gNeedInitialStatus = false;
        lastStatusMs = nowMs;
        publishStatus(pos, nowMs);
      }

      const uint32_t posInterval =
          (pos.spd >= SPEED_MOVING_KMH) ? POS_INTERVAL_MOVING_MS : POS_INTERVAL_IDLE_MS;
      if ((nowMs - lastPosMs) >= posInterval) {
        lastPosMs = nowMs;
        publishPos(pos, nowMs);
      }

      trySendNextReport(nowMs);
    }

    // 9. Publish NetSnapshot for Task_UI and CLI status
    if ((nowMs - lastSnapMs) >= 250) {
      lastSnapMs = nowMs;
      NetSnapshot ns{};
      ns.wifiConnected = wifiOk;
      ns.mqttConnected = gMqtt.connected();
      ns.ntpSynced = (currentEpochSec() > 0);
      ns.rssi = wifiOk ? WiFi.RSSI() : 0;
      ns.queued = static_cast<uint32_t>(gOfflineQ.size());
      ns.dropped = gOfflineQ.dropped();
      strncpy(ns.deviceId, sDeviceId, sizeof(ns.deviceId) - 1);
      strncpy(ns.ssid, sWifiSsid, sizeof(ns.ssid) - 1);
      strncpy(ns.mqttHost, sMqttHost, sizeof(ns.mqttHost) - 1);
      ns.mqttPort = sMqttPort;
      gApp.writeNet(ns);
    }

    vTaskDelay(pdMS_TO_TICKS(20));
  }
}
