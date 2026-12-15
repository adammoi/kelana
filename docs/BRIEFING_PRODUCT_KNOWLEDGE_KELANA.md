# BRIEFING & PRODUCT KNOWLEDGE LENGKAP (A–Z) — PROYEK KELANA
**Panduan Induk Sistem, Pameran 3 Monitor, & Argumen Tanya Jawab Dosen**  
Kelompok 4 – Kelas 2 TRI A | Prodi Teknologi Rekayasa Internet, PENS  
Dosen Pengampu: Norma Ningsih, S.ST., M.T. & Febby Ronaldo, S.Tr.T., M.Tr.Kom.

> **Tujuan Dokumen Ini:** Memberikan pemahaman menyeluruh dari nol (**A sampai Z**) bagi **Adam, Uril, Sean, Andy, dan Dehan** tentang latar belakang, hardware, firmware `v0.3.0`, jaringan, algoritma server, portal web, setup nirkabel di dalam casing akrilik, serta argumen logis saat diuji dosen di booth pameran.

---

## BAGIAN A — Paham Besar, Masalah Nyata, & Posisi KELANA

### 1. Elevator Pitch (Paham dalam 30 Detik)
> **KELANA** adalah sistem **IoT pelaporan dan peringatan dini kondisi jalan secara real-time** untuk pengendara (terutama sepeda motor) di perkotaan seperti Surabaya.  
> Alat dipasang di stang motor (ESP32 + GPS NEO-6M + sensor hujan LM393 + 6 tombol fisik Omron + strip 8-LED WS2812 + buzzer 5V). Pengendara cukup menekan **1 tombol fisik tanpa menatap layar HP** untuk melapor kondisi jalan (**Insiden, Macet, Genangan, Hujan, Aman**). Server memvalidasi laporan secara **anti-hoax multi-pelapor** dan **filter arah**, menampilkannya di portal web real-time secara **anonim (*Privacy by Design*)**, lalu mengirim **peringatan dini LED & buzzer khusus ke pengendara lain yang searah** di jalur tersebut.

### 2. Masalah Nyata di Surabaya & Keunggulan KELANA (Sitasi & Fakta Lapangan)
Saat dosen bertanya *"Kenapa bikin KELANA? Kan sudah ada Google Maps, SITS, dan Suara Surabaya?"*, gunakan **3 pembanding nyata** ini:

| Pembanding | Fakta & Kelemahan bagi Pengendara Motor | Solusi KELANA |
| :--- | :--- | :--- |
| **1. SITS CCTV Dishub Surabaya** | Menurut riset **Sahira & Megawati (2022)**, dari ~600 kamera di 137 simpang, **10–20 kamera mati tiap hari**, fokus hanya di persimpangan besar, aplikasi hanya di Android, dan kini aplikasinya sering ***force close*** sehingga tidak bisa diakses warga. | Laporan muncul dari ruas jalan mana pun tempat pengendara melintas (*crowdsourced edge*), tidak bergantung pada CCTV persimpangan. |
| **2. Radio Suara Surabaya** | Sangat cepat & penyiar detail melaporkan ruas jalan, tetapi sifatnya **siaran audio satu arah (*broadcast* satu kota)**. Bagi **pengendara roda dua (motor)**, mendengarkan radio sambil berkendara dan menelepon/melapor kurang praktis dibanding pengguna mobil (*head unit*). | **1 klik tombol fisik** di stang untuk melapor dalam < 1 detik; peringatan di-**filter per arah perjalanan** (radius 400 m) bukan broadcast satu kota. |
| **3. Google Maps / Waze** | Mengharuskan pengendara **menatap dan menyentuh layar HP** (berbahaya, kena tilang, sulit saat hujan), tidak menjelaskan penyebab spesifik macet (pohon tumbang vs genangan vs antrean) secara instan tanpa buka HP, dan sering lupa dicek sebelum jalan. | **Zero-screen operation**: 6 tombol warna + 8-LED stang + buzzer suara. Sensor hujan `LM393` bahkan melapor cuaca hujan otomatis tanpa disentuh. |

**Contoh Kasus Nyata (Boleh Diceritakan Saat Pameran):**  
Saat berangkat dari Surabaya Barat (Sambikerep/Manukan) menuju kampus PENS, pengendara sering dihadapkan pilihan **jalur luar (arteri utama)** atau **jalur dalam**. Jika ada pohon tumbang atau banjir di jalur utama depan, pengendara motor sering baru sadar setelah telanjur terjebak macet. Dengan KELANA, pengendara mendapat peringatan visual **LED + buzzer** sejak jauh (400 m di belakang) atau melihat segmen rute di **8-LED stang (`rleds`)** sehingga sempat berbelok ke jalur alternatif lebih awal.

---

## BAGIAN B — Setup Pameran 3 Monitor & Pembagian Peran Tim

### 1. Konsep Pameran (4 Dosen Keliling · 3 Monitor/Laptop · 2 ESP32 Fisik)
1. **Monitor 1 — Video Animasi 3D Roblox (`kelana-remotion`):** Memutar video looping 1080p cerita visual cara kerja KELANA (pohon tumbang → Anti-Hoax → kipas 400 m → Sean berbelok vs Uril lawan arah tetap aman → 4 kategori & LM393 → Andy & Dehan pantau jarak jauh > 1 km lewat `rleds`). Berfungsi sebagai penarik perhatian pengunjung/dosen yang baru datang.
2. **Monitor 2 — Portal Publik Real-Time:** Tampilan warga umum (peta Surabaya, filter kategori Insiden/Macet/Genangan/Hujan, daftar kejadian real-time). Menunjukkan **Privacy by Design**: posisi individu unit motor sama sekali tidak ditampilkan ke publik.
3. **Monitor 3 — Panel Admin (`Mode Pameran`) + 2 Unit ESP32 Fisik:** Kontrol demo 1-klik (`Stop & Acak Kota`, Preset `1–3`), dropdown `Rute Demo` (termasuk Rute Custom), tombol `+ Lapor`, dok `Mirror 8-LED Live`, dan kartu melayang `Perangkat` yang terhubung langsung ke 2 ESP32 fisik lewat MQTT.

### 2. Pembagian Peran Presentasi (Skenario 3 Orang Utama vs 5 Orang)
- **Skenario Utama 3 Presenter (Adam, Uril, Sean — jika Andy/Dehan absen):**
  - **Uril:** Latar belakang Surabaya (SITS, Suara Surabaya, Google Maps), tujuan, RAB (**Rp 384.057 untuk 2 unit**), dan pengembangan masa depan (IP65, LTE/GSM, TTS helm).
  - **Sean:** Hardware & elektronika (8 komponen, alasan ADC1 `GPIO 34`, cara kerja `LM393`, fungsi kapasitor `470 µF`, 6 tombol SW1–SW6, kamus 8-LED & buzzer, casing akrilik). Memegang **ESP32 #1**.
  - **Adam:** Arsitektur firmware FreeRTOS `v0.3.0`, MQTT QoS 1 & Wireless Console/OTA, Spatial & Trust Engine (`50 m / 50°`, `400 m`, `CLEAR 2/2`), dan operator utama **Live Demo Panel Admin + ESP32 #2**.
- **Skenario Lengkap 5 Presenter (+ Dehan & Andy):** Uril (Masalah & RAB), Dehan (Hardware, Pinout, LM393, Kapasitor, Casing), Andy (6 Tombol & Kamus 8-LED), Sean (Arsitektur Jaringan, MQTT, SSE, Tunnel, Portal Web), Adam (FreeRTOS, Spatial/Trust Engine & Live Demo).

---

## BAGIAN C — Bedah Perangkat Keras (Hardware & Elektronika)

### 1. Rincian RAB (2 Unit Lengkap = Rp 384.057 | ±Rp 192.029 / unit)

| No | Komponen | Qty | Total (Rp) | Peran Sistem |
| :---: | :--- | :---: | :---: | :--- |
| 1 | **ESP32 DevKit V1** (Dual-Core 240 MHz, Wi-Fi 2.4 GHz, BLE) | 2 | 160.000 | Mikrokontroler utama, FreeRTOS 3-Task, NVS Flash, Wi-Fi/MQTT/OTA/Web Console. |
| 2 | **GPS u-blox NEO-6M + Antena Keramik** | 2 | 111.000 | Membaca posisi Lat/Lon, kecepatan (`km/h`), jumlah satelit, dan arah (*course/heading*). |
| 3 | **Raindrop Sensor + Modul LM393** | 2 | 22.000 | Pelat tembaga + IC komparator LM393 untuk deteksi hujan otomatis lewat sinyal analog. |
| 4 | **Active Buzzer 5V** | 2 | 13.000 | Mengeluarkan bunyi peringatan bertingkat (punya osilator internal, cukup sinyal `HIGH`/`LOW`). |
| 5 | **Push Button Omron 12×12 mm** | 12 | 11.080 | 6 tombol taktil berukuran besar per unit agar mudah ditekan tanpa menatap stang. |
| 6 | **LED RGB Stick 8-bit WS2812 5050** | 2 | 6.977 | 8 pixel RGB addressable lewat 1 kabel data (`GPIO 18`), kecerahan dibatasi `40/255` (~16%). |
| 7 | **PCB Dot Matrix 9×15 cm + Pin Header Female** | 2 set | 45.500 | Dudukan modular — jika modul rusak tinggal cabut-ganti tanpa solder ulang langsung ke IC. |
| 8 | **Kapasitor 470 µF (16V) & Kabel Tunggal 0.5 mm AWG** | 2 set | 14.500 | Penyangga tegangan 5V (*decoupling/bulk*) anti-brownout dan jalur pengkabelan rapi. |

### 2. Pemetaan Pin GPIO ESP32 & Alasan Pemilihan

| Pin ESP32 | Terhubung Ke | Mode / Protokol | Alasan Teknis Pemilihan Pin |
| :--- | :--- | :--- | :--- |
| **GPIO 16 / 17** | GPS NEO-6M (`TX` → 16, `RX` → 17) | **Hardware UART2** (`9600` bps) | Memisahkan jalur GPS dari UART0 (USB Serial laptop) supaya tidak bentrok. |
| **GPIO 34** | Sensor Hujan (`AO`) | **ADC1 Channel 6** (Input analog 12-bit) | **Kritis:** Pada ESP32, **ADC2 diblokir/bentrok saat Wi-Fi aktif**. Karena Wi-Fi menyala terus, pembacaan analog wajib menggunakan **ADC1 (`GPIO 32–39`)**. `GPIO 34` adalah *input-only pin* sehingga pas untuk sensor analog. |
| **GPIO 32** | SW1 — Merah | `INPUT_PULLUP` | Lapor **INSIDEN / HALANGAN** (pohon tumbang, kecelakaan, penutupan jalan). |
| **GPIO 33** | SW2 — Kuning | `INPUT_PULLUP` | Lapor **MACET** (antrean padat). |
| **GPIO 25** | SW3 — Biru | `INPUT_PULLUP` | Lapor **GENANGAN / BANJIR**. |
| **GPIO 26** | SW4 — Putih | `INPUT_PULLUP` | Lapor **HUJAN** (manual). |
| **GPIO 27** | SW5 — Hijau | `INPUT_PULLUP` | Lapor **AMAN / CLEAR** (verifikasi bahwa gangguan depan sudah selesai). |
| **GPIO 14** | SW6 — Hitam | `INPUT_PULLUP` | **1x klik:** Mute/Unmute buzzer · **2x klik ≤ 380 ms:** Soft Standby (LED, buzzer, Wi-Fi/AP mati/nyala) · **Tahan ≥ 3 dtk:** Toggle `SIM_MODE` indoor. |
| **GPIO 18** | WS2812 8-LED (`DIN`) | Digital Output (Timing 800 kHz) | Cukup 1 kabel data untuk menyalakan 8 LED berbeda warna & kedip independen. |
| **GPIO 13** | Active Buzzer 5V | Digital Output (`HIGH`/`LOW`) | Active buzzer langsung berbunyi saat diberi logika `HIGH` tanpa PWM tambahan. |

### 3. Pendalaman Komponen Kunci: LM393, Kapasitor 470 µF, Casing, & Power
- **Modul Sensor Hujan & IC LM393:**
  - **LM393** adalah *dual voltage comparator IC* (komparator tegangan) pada PCB biru sensor hujan. Pelat zig-zag tembaga bertindak sebagai resistor variabel yang hambatannya turun saat terkena air.
  - Modul punya output `DO` (digital biner) dan `AO` (tegangan analog mentah pembagi tegangan 0–3.3V).
  - **KELANA memakai pin `AO` ke `GPIO 34` (ADC 12-bit, rentang `0–4095`)** agar kalibrasi dan filter anti-cipratan dilakukan presisi oleh firmware:
    - Kering terukur: `4095` | Basah terukur: `1835–2022` | Ambang firmware (`RAIN_ADC_THRESHOLD`): **`< 2800`**.
    - **Filter Anti-Cipratan:** Rata-rata **8 sampel** (sebaran `spread < 400`), kondisi basah harus kontinu selama **`3.000 ms` (`3 detik`)** sebelum status `rain = true` dikirim. Cipratan air genangan sesaat otomatis ditolak.
- **Fungsi Kapasitor Elektrolit 470 µF (16V):**
  - Dipasang paralel di jalur `5V–GND` dekat ESP32 & strip WS2812 sebagai ***bulk / decoupling capacitor***.
  - Mencegah **ESP32 *brownout* (restart sendiri)** saat Wi-Fi memancarkan paket data (*TX burst* bisa menarik lonjakan 250–400 mA seketika) bersamaan dengan nyala 8-LED + buzzer, yang membuat tegangan kabel USB/powerbank sempat turun (*voltage sag*).
  - Meredam *ripple* tegangan supaya warna LED WS2812 tidak acak/berkedip liar dan meredam lonjakan arus awal saat powerbank baru dicolokkan.
- **Casing Akrilik 3 mm & Catu Daya:**
  - Casing dibuat dari **akrilik bening 3 mm**, lubang tombol didesain **los tanpa sekat tipis** agar toleransi ukuran tombol tetap pas dan mudah ditekan. Pelat sensor hujan dipasang miring **15°** di sisi luar agar air hujan langsung mengalir turun (tidak menggenang membuat deteksi basah terus setelah hujan berhenti).
  - Untuk demo, powerbank USB 5V diletakkan di kompartemen bawah PCB. Karena tidak semua kabel USB data mudah dicolok setelah PCB masuk casing, sistem dibekali **Soft Standby (`SW6` 2x klik)** supaya alat bisa dimatikan/dinyalakan cepat tanpa mencabut powerbank (menghindari fitur *auto-shutoff* beberapa powerbank), serta **ArduinoOTA & Web Console nirkabel** agar update/setting tidak perlu membuka casing.
  - Untuk penerapan nyata di motor: catu daya langsung dari **aki 12V motor → modul *buck converter* (step-down ke 5V)** mengikuti kontak kunci motor.

### 4. Kamus Lengkap 8-LED WS2812 & Buzzer

| Tampilan 8-LED | Makna Status Sistem | Buzzer |
| :--- | :--- | :--- |
| **Ungu kedip 1 Hz** | Wi-Fi atau MQTT **terputus** (Offline). Jika > 20 dtk Wi-Fi putus, Setup AP aktif. | Diam |
| **Biru berjalan 1 ↔ 8** | Wi-Fi & MQTT tersambung, sedang **mencari sinyal GPS** (*No Fix*). | Diam |
| **Biru-cyan redup diam** | GPS & MQTT OK, menunggu balasan status/alert pertama dari server. | Diam |
| **Hijau stabil** *(Free Mode)* | **Jalur Aman (`CLEAR`)** atau unit berada di arah/jalur yang tidak terdampak bahaya. | Diam |
| **8 Segmen Rute (`rleds`)** *(Route Mode)* | Saat mengikuti rute searah: LED 1 (awal) → LED 8 (tujuan). **LED hijau terang berkedip** = posisi unit sekarang (`dev_seg`). Warna merah/kuning/biru/putih di segmen lain = gangguan di segmen depan. | Diam *(jika belum masuk jarak alert)* |
| **Kedip 1 Hz** warna kategori | Ada bahaya **`PENDING (50%)`** di depan (baru 1 pelapor). | Beep pelan berkala |
| **Kedip 2 Hz** warna kategori | **Early Warning** (> 400 m di jalur rute aktif). | Beep sedang |
| **Kedip 5 Hz** warna kategori | Bahaya **`CONFIRMED (100%)`** dekat (**≤ 400 m** searah). | Beep cepat ritmis (2x pendek berulang) |
| **Hanya LED 1–4 kedip / LED 5–8 kedip** | Arah bahaya berada pada belokan **KIRI** (1–4) atau **KANAN** (5–8). | Sesuai level |
| **Flash Hijau 0,35 dtk / Merah 0,45 dtk** | Tombol laporan diterima ke antrean kirim (Hijau + 1 beep) / Ditolak misal belum fix GPS (Merah + 2 beep panjang). | 1x singkat / 2x panjang |
| **Flash Ungu / Cyan 0,28 dtk** | SW6 1x klik: Ungu = **Mute ON** (buzzer diam, LED tetap kedip); Cyan = **Unmute**. | Diam / 1x singkat |
| **Flash Oranye → Padam Total** | SW6 **2x klik cepat**: masuk/keluar **Soft Standby** (LED, buzzer, Wi-Fi mati total; alat tampil `Offline` via LWT). | Diam |

---

## BAGIAN D — Firmware ESP32 `v0.3.0` (Arsitektur & Fitur Nirkabel Tanpa Buka Casing)

### 1. FreeRTOS 3 Task Paralel (`src/main.cpp`)
Kami memisahkan tugas menjadi **3 FreeRTOS Task independen** (tidak memakai `void loop()` tunggal):
1. **`Task_Sensors` (Priority 2, Stack 4 KB):** Membaca GPS UART2 (9600 bps), sampling sensor hujan tiap 250 ms, debounce tombol + deteksi *double-click* & *long-press*, menjalankan `SIM_MODE` polyline, dan membaca Serial CLI USB (`115200` bps).
2. **`Task_Net` (Priority 2, Stack 10 KB):** Mengelola koneksi Wi-Fi + *exponential backoff* (`1–30 dtk`), sinkronisasi NTP, klien **MQTT async (`espMqttClient`)** QoS 1 + FIFO antrean offline, **ArduinoOTA (port 3232)**, **Web Console (port 80)**, **Auto-Setup AP Fallback**, dan penerimaan remote command `/cmd`.
3. **`Task_UI` (Priority 1, Stack 3 KB):** Meng-update animasi 8-LED WS2812 dan irama buzzer secara non-blocking tiap 20 ms lewat snapshot mutex.

**Kenapa harus 3 Task FreeRTOS?**  
Jika Wi-Fi atau broker MQTT terputus dan mengalami retry jaringan, `Task_Sensors` dan `Task_UI` tetap responsif — klik tombol laporan langsung tercatat ke antrean tanpa *freeze*, dan LED ungu tetap berkedip mulus.

### 2. Identitas Permanen, Antrean Offline, & NVS Auto-Sync
- **Device ID Otomatis (`kl-xxxxxx`):** Dihasilkan dari 3 byte terakhir MAC Address pabrik chip ESP32 (`WiFi.macAddress()`). Satu kode firmware bisa di-flash ke puluhan ESP32 tanpa edit ID dan ID tidak akan pernah berubah meski di-flash ulang.
- **Antrean Offline FIFO (`QUEUE_MAX = 50`):** Laporan tombol disimpan pada ring buffer zero-heap 50 slot dan dikirim dengan **MQTT QoS 1**. Item hanya dihapus dari antrean (`pop()`) setelah ESP32 menerima paket **`PUBACK`** dari broker Mosquitto (`onMqttPublishAck`). Jika putus sebelum `PUBACK`, flag `q: true` dipasang dan item dikirim ulang otomatis saat online.
- **NVS `Preferences` + Hash Auto-Sync `secrets.h`:** Wi-Fi SSID, password, dan IP/port MQTT disimpan permanen di partisi NVS Flash ESP32. Firmware menyimpan hash **FNV-1a (`sec_h`)** dari nilai compile `secrets.h`; jika saat flash baru `secrets.h` diubah, NVS langsung diperbarui otomatis (tidak nyangkut di SSID lama!).

### 3. Kontrol & Debugging Nirkabel Penuh (Solusi Casing Akrilik Tertutup!)
Karena PCB berada di dalam casing akrilik dan ditenagai powerbank, **v0.3.0** memastikan tim tidak perlu membongkar casing atau mencolok kabel USB saat demo:
1. **Wireless Web Console (`http://<IP-ESP32>/` atau `http://kl-xxxxxx.local/`):**
   - Dilayani langsung oleh `WebServer` di port `80` pada ESP32 (tersedia tombol cepat **`Console`** langsung di kartu `Perangkat` Admin!).
   - **Live Serial Monitor Wireless (`/logs`):** Menyimpan 4 KB circular ring buffer seluruh log `[NET]`, `[ALERT]`, `[SENSOR]`, `[OTA]` dengan fitur **Pause / Auto-Scroll** di browser HP atau laptop.
   - **Form Ganti Wi-Fi & MQTT Live (`/config`):** Ubah SSID, Password Wi-Fi, Host/IP MQTT, Port, dan Auth MQTT langsung dari browser → tersimpan ke NVS → langsung reconnect saat itu juga tanpa reboot/flash ulang.
   - **Kontrol Cepat:** Tombol `Toggle SIM` dan `Reboot ESP32` dari browser.
2. **Auto-Setup Access Point (`KELANA-kl-xxxxxx`, Password: `kelana2026`):**
   - Jika Wi-Fi target tidak ditemukan / hotspot gagal tersambung selama **`20 detik` (`WIFI_AP_FALLBACK_MS`)**, ESP32 otomatis memancarkan Access Point darurat sendiri (mode `AP+STA`).
   - Tinggal sambungkan HP/laptop ke Wi-Fi `KELANA-kl-xxxxxx` → buka browser ke **`http://192.168.4.1/`** → masukkan hotspot pameran baru & IP MQTT → simpan. Setelah Wi-Fi tersambung stabil 15 detik, AP darurat mati otomatis.
3. **ArduinoOTA (Update Firmware Lewat Wi-Fi, Port `3232`):**
   - Update kode firmware cukup lewat hotspot lokal dengan `platformio run -e esp32dev -t upload --upload-port <IP_ESP32>`.
4. **Remote Config via MQTT (`/cmd`):**
   - Bisa mengubah Wi-Fi/MQTT atau me-reboot perangkat dari server via topik `kelana/v1/dev/{id}/cmd` dengan JSON `{"wifi_ssid":..., "mqtt_host":..., "reboot":true}`.

### 4. Daftar Library Lengkap & Catatan Evolusi vs Laporan Awal
- **Firmware ESP32:** `TinyGPSPlus ^1.1.0` (parser NMEA GPS), `ArduinoJson ^7.2.0` (JSON `/pos`, `/report`, `/status`, `/alert`, `/cmd`), `espMqttClient ^1.7.0` (MQTT async non-blocking QoS 1 + LWT), `Adafruit NeoPixel ^1.12.3` (kontrol WS2812), `ArduinoOTA`, `WebServer`, `Preferences`, `WiFi` (ESP32 Arduino Core `2.0.x`), `kelana_core` (logika murni C++17 yang di-unit-test dengan `Unity`).
- **Backend & Web:** `Node.js` (`node:http`, `node:child_process`, `fs`), `mqtt` `v5.10.1`, **Eclipse Mosquitto** (`port 1883`), opsional **InfluxDB v2**, **Leaflet.js** + **Chart.js** (vendor lokal offline).
- **Catatan Evolusi (*Trade-off* Saat Ditanya Dosen):** Dokumen perancangan awal sempat menyebut `PubSubClient` dan `LittleFS`. Dalam implementasi akhir, kami memilih **`espMqttClient`** (karena `PubSubClient` bersifat *blocking* dan tidak mendukung `PUBACK` QoS 1 secara penuh) serta **NVS `Preferences` + FIFO Ring Buffer 50-slot** (zero heap fragmentation di FreeRTOS).

---

## BAGIAN E — Jaringan, Server Node.js, & Algoritma Spatial Engine

### 1. Topologi Jaringan, Split-DNS, & Cloudflare Tunnel
- **Komunikasi Perangkat ↔ Server:** Menggunakan **MQTT over TCP port `1883`** lewat broker Eclipse Mosquitto dengan 6 topik `kelana/v1/dev/{id}/...`:
  - Naik (*Publish* oleh ESP32): `pos` (tiap 5 dtk bergerak / 10 dtk diam), `report` (QoS 1 tombol/hujan), `status` (heartbeat + IP + RSSI + antrean + **LWT `online:false`** retained).
  - Turun (*Subscribe* oleh ESP32): `alert` (QoS 1 status rute/bahaya), `ack` (uji latensi RTT), `cmd` (kontrol remote `SIM_MODE`, polyline rute, kecepatan, uji LED/Wi-Fi/MQTT).
- **Komunikasi Server ↔ Browser:** Menggunakan **SSE (`GET /api/events`)** (*Server-Sent Events*) dengan `X-Accel-Buffering: no` agar setiap perubahan peta langsung tampil **zero-refresh**.
- **Split-DNS & Akses Publik (`kelana.hxms.web.id`):**
  - Saat pameran lokal (server teman `plutohxm`), perangkat dan laptop lokal mengakses **broker MQTT lokal langsung (`1883`)** + DNS lokal agar latensi < 10 ms dan tidak bergantung internet publik; sedangkan pengunjung / dosen yang membuka lewat HP di internet publik dapat mengakses portal lewat domain Cloudflare Tunnel (`https://kelana.hxms.web.id`).
- **Perbaikan Bug Peta Kotak-Kotak (Tile Cache + CDN Fallback):**
  - Web memakai layer peta lokal `/tiles/{theme}/{z}/{x}/{y}.png` agar tetap berjalan tanpa internet. Sebelumnya, jika satu tile berhasil muat lalu user menggeser/zoom keluar area cache (seperti di server teman), fallback ke ArcGIS CDN terkunci oleh syarat `loadedCount > 0`. Sekarang **setiap tile yang gagal langsung dialihkan satu per satu ke CDN ArcGIS** jika online (`tileerror`), ditambah `invalidateSize()` otomatis saat layar diubah ukuran atau sidebar dibuka-tutup.

### 2. Spatial & Trust Engine (Otak Anti-Hoax & Filter Arah)
*(Detail rumus matematis, pseudocode, dan kompleksitas lengkap tersedia di [docs/ALGORITMA_KELANA.md](./docs/ALGORITMA_KELANA.md)).*
1. **Validasi Multi-Pelapor & Running Mean Centroid (Anti-Hoax):**
   - Laporan baru kategori sama dalam jarak Haversine **≤ 50 m** dan selisih arah melingkar (`angleDiff`) **≤ 50°** otomatis digabung ke kejadian yang sama (*merge cluster*).
   - Setiap klaster memakai `Set` ID pelapor (`voters`) + rata-rata koordinat berjalan (*running centroid*) agar 1 orang menekan berkali-kali tidak menambah skor.
   - Bobot skor: ESP32/Sim = **`+1.0`**, Sensor Hujan `LM393` (untuk Hujan/Genangan) = **`+0.5`**, Input Admin Web = **`+0.5`**.
   - **Skor `< 2.0`** → **`PENDING (50%)`** | **Skor `≥ 2.0`** → **`CONFIRMED (100%)`** (wajib minimal **2 Device ID berbeda**). Skor asli (misal `Skor 1.5/2.0 (+LM393)`) tampil langsung di tabel & popup Panel Admin.
2. **Verifikasi Penyelesaian Konsisten (`CLEAR` 2/2 untuk `CONFIRMED`):**
   - Laporan **`CONFIRMED` (100%)** hanya selesai jika **minimal 2 unit berbeda** menekan **SW5 Hijau (`CLEAR`)** dalam radius `450 m` (progres **`Clear 1/2 unit`** tampil di Admin). Laporan **`PENDING` (50%)** cukup **1 unit** (`1/1`).
3. **Proyeksi Polyline & Filter Arah 4 Lapis (`400 m`, `35°`, `75 m` Cross-Track):**
   - **Mode `ROUTE` (Saat unit searah rute aktif: `crossM ≤ 120 m` & `angleDiff ≤ 75°`):** `projectOntoPolyline()` memetakan unit (`dev_seg`) dan bahaya ke **8 segmen rute (`rleds`)** dengan prioritas `HALANGAN > MACET > GENANGAN > HUJAN`, serta `computeSignedTurn()` menentukan belok `KIRI`/`KANAN`/`LURUS` (`±28°`). Bahaya yang sudah dilewati (`aheadM < -20 m`) berhenti membunyikan buzzer.
   - **Mode `FREE` (Unit di luar rute atau lawan arah ~180°):** memakai filter 4 lapis — jarak Haversine `≤ 400 m`, selisih arah `≤ 50°`, kerucut depan `≤ 35°`, dan *cross-track* $d\sin(\Delta\theta) \le 75\text{ m}$. Kendaraan **berlawanan arah otomatis menerima `CLEAR` (8-LED full hijau — Bebas Alarm Palsu)**.
4. **Kompresi Polyline & Sliding Window (Khusus ESP32):** Rute panjang dipotong per **jendela `3,8 km`** (`slicePolylineWindow`) dan disederhanakan oleh algoritma iteratif **`simplifyPolylineMax()`** (varian Douglas-Peucker berbujet tetap **maksimal `22` titik**, ambang `1,5 m`) agar muat di buffer JSON `< 1 KB` sambil menjaga tikungan $90^\circ$ tetap presisi.
5. **TTL Auto-Expire:** Macet `20 mnt`, Hujan `30 mnt`, Halangan `45 mnt`, Genangan `60 mnt` (saat Mode Demo diskalakan **`0.05x`**), disapu berkala tiap `5 detik`.
6. **Privacy by Design:** Portal Publik menyembunyikan koordinat, kecepatan, maupun ID unit kendaraan seluruhnya (`filter` penuh di tampilan publik).

---

## BAGIAN F — Panduan Demo Pameran & Checklist Sesi Tanya Jawab

### 1. Daftar Fitur: Live by Demo vs Penjelasan Lisan
- **Demo Langsung di Tempat (Tunjukkan ke Dosen):**
  1. **`Stop & Acak Kota`**: Diamkan demo sebelumnya, isi 6–8 titik acak 4 kategori di Surabaya, pisahkan jarak spawn ESP32 (44 m).
  2. **`1. Uji Anti-Hoax`**: Konvoi 2 unit (`6 km/j`, jarak `30 m`) → tekan SW1 Merah Unit #1 (`PENDING 50%`) → tekan SW1 Merah Unit #2 (`CONFIRMED 100%`) → tekan SW5 Hijau Unit #1 (`Clear 1/2 unit`, marker tetap ada!) → tekan SW5 Hijau Unit #2 (`Aman`, marker hilang).
  3. **`2. Searah vs Lawan`**: Unit #1 (`240 m` di belakang, searah) memicu **ALERT merah 5 Hz + buzzer + 8-LED rute**; tekan SW6 Hitam 1x untuk **Mute**. Unit #2 (`lawan arah`) tetap **Hijau Stabil**.
  4. **`3. 8-LED & 4 Kategori`**: Menyalakan Hujan, Genangan, Macet, dan Halangan sekaligus di sepanjang **Rute Demo (`MERR Soekarno` / Rute Custom)** sambil 8-LED di stang menyorot posisi segmen bergerak (`..RGMH..`).
  5. **Sensor Hujan Fisik (`LM393`)**: Teteskan air ke pelat sensor selama 3 dtk → status hujan terkirim tanpa tekan tombol.
  6. **`SW6` Hitam 2x Klik Cepat (`Soft Standby`)** & **Web Console (`Console` di kartu `Perangkat`)** sebagai bukti kontrol wireless tanpa bongkar casing.
- **Penjelasan Lisan (Jika Ditanya Dosen):**
  - Store-and-forward NVS FIFO 50 slot (atau cabut hotspot sebentar jika mau didemokan cepat).
  - Anti-cipratan LM393 (8 sampel, `spread < 800`, `ADC < 2800`, tahan 3 detik, auto-report cooldown 60 detik).
  - Hybrid Koridor 400 m saat ini vs Poligon Ruas Dinas di pengembangan selanjutnya.

### 2. Cara Menggunakan Server Teman (`plutohxm`) & Menyalakan Lokal
- **Di Laptop Sendiri (Lokal Windows):**
  ```powershell
  cd "e:\01_KULIAH_TRI\SEMESTER 3\PBL\kelana-web"
  powershell -ExecutionPolicy Bypass -File .\start-local.ps1
  ```
- **Di Server Teman (`plutohxm`, Ubuntu Linux):**
  - Pull update dari `adammoi`: `cd ~/kelana-repo && git fetch adammoi && git reset --hard adammoi/feat/ux-contextual-tutorials && sudo systemctl restart kelana-web.service`
- **Akses Web:** Portal Publik & Login Admin (`admin` / `kelana2026`).
- **Flash Firmware `v0.3.0` (USB sekali untuk pasang Web Console + OTA, selanjutnya cukup OTA/Wireless):**
  ```powershell
  cd "e:\01_KULIAH_TRI\SEMESTER 3\PBL\kelana\firmware"
  python -m platformio run -e esp32dev -t upload
  # Update berikutnya via Wi-Fi OTA tanpa buka casing:
  python -m platformio run -e esp32dev -t upload --upload-port 192.168.x.x
  ```

### 3. Plan B Saat Kendala di Lapangan
1. **GPS tidak dapat fix di dalam ruangan:** Tahan SW6 Hitam **3 detik** (atau klik `SIM On` / jalankan Preset 1–3) → GPS beralih ke simulasi jalan nyata Surabaya.
2. **Hotspot pameran berubah atau IP broker pindah (padahal casing akrilik sudah ditutup):** Tunggu 20 dtk setelah Wi-Fi gagal → sambung HP ke Wi-Fi **`KELANA-kl-xxxxxx`** (pass `kelana2026`) → buka **`http://192.168.4.1/`** → ganti SSID/IP MQTT langsung lewat browser tanpa obeng & tanpa kabel USB!
3. **Salah satu ESP32 mati / kehabisan daya saat pameran:** Server otomatis mengisi peran unit yang kurang memakai virtual simulator (`sim-01` / `sim-02`) sehingga Preset 1–3 tetap berjalan 100%.

---

## BAGIAN G — Bank 25 Pertanyaan Kritis Dosen & Argumen Tajam

### I. Konsep, Masalah & Privasi
1. **Kenapa tidak pakai Google Maps atau Waze saja?**  
   *Argumen:* Google Maps memaksa pengendara motor menatap/menyentuh layar HP (berisiko kecelakaan & sulit saat hujan) serta tidak langsung menjelaskan *penyebab* hambatan. KELANA adalah antarmuka **taktil bebas layar** (tombol warna fisik + LED + buzzer) + sensor hujan otomatis.
2. **Sudah ada SITS CCTV Surabaya dan Radio Suara Surabaya, apa nilai tambahnya?**  
   *Argumen:* Riset Sahira & Megawati (2022) mencatat dari ~600 kamera SITS hanya terpasang di persimpangan besar dan 10–20 unit mati tiap hari, ditambah aplikasinya kini kerap *force close*. Suara Surabaya sangat detail di radio, tetapi sebagai *broadcast* audio satu arah kurang praktis bagi **pengendara sepeda motor** untuk mendengarkan dan menelepon/melapor di perjalanan. KELANA mengisi celah mobilitas roda dua dengan pelaporan 1 klik dan peringatan terarah 400 m.
3. **Apakah melacak lokasi pengendara terus-menerus tidak melanggar privasi?**  
   *Argumen:* Kami menerapkan ***Privacy by Design***. Koordinat pengendara hanya diolah sementara di RAM server untuk mengecek bahaya 400 m di depannya, **tidak pernah ditampilkan di Portal Publik** (publik hanya melihat titik bahaya anonim).
4. **Apakah aman menekan tombol saat motor berjalan?**  
   *Argumen:* Lebih aman dibanding menatap layar HP karena memakai **6 tombol besar 12×12 mm berjarak jelas** (prinsip otot memori seperti saklar sein/klakson). Firmware juga sudah menyediakan parameter `BUTTON_MAX_SPEED_KMH` dan `TAG_WHILE_MOVING` yang bisa membatasi pengiriman saat kecepatan sangat tinggi.

### II. Hardware, Elektronika & Desain Mekanis
5. **Kenapa sensor hujan dicolok ke GPIO 34, tidak ke GPIO 2 atau 4 saja?**  
   *Argumen:* Di ESP32, **ADC2 (GPIO 0, 2, 4, 12–15, 25–27) bentrok tidak bisa dipakai bersamaan dengan Wi-Fi**. Karena Wi-Fi menyala terus untuk MQTT, sinyal analog `AO` sensor hujan **wajib** masuk ke **ADC1 (`GPIO 32–39`)**, yaitu `GPIO 34`.
6. **Apa itu LM393 dan kenapa pakai pin `AO` bukan `DO`?**  
   *Argumen:* LM393 adalah IC komparator tegangan di modul hujan. Jika memakai `DO`, ambang basah hanya ditentukan putaran potensio fisik secara biner (`HIGH`/`LOW`). Dengan membaca `AO` via ADC 12-bit (`0–4095`), firmware dapat menerapkan **rata-rata 8 sampel, cek kestabilan `spread < 800`, ambang `< 2800`, dan tahan kontinu 3 detik** sebelum otomatis mengirim laporan `HUJAN`, agar cipratan air genangan tidak memicu false alarm.
7. **Apa fungsi kapasitor 470 µF pada rangkaian?**  
   *Argumen:* Sebagai **penyangga arus (*bulk capacitor*) & filter riak (*decoupling*)** pada jalur `5V–GND`. Mencegah ESP32 *brownout* (reset sendiri) akibat tegangan jatuh sesaat ketika Wi-Fi memancarkan data bersamaan dengan nyala 8-LED WS2812 dan buzzer, sekaligus menstabilkan sinyal warna WS2812.
8. **Kenapa memakai 8-LED WS2812, bukan LED 5 mm biasa?**  
   *Argumen:* WS2812 hanya memakai **1 pin GPIO (`GPIO 18`)** untuk mengendalikan 8 pixel warna penuh secara individual, memungkinkan kami menampilkan **peta mini 8 segmen rute (`rleds`)** dan **arah belokan (kiri 1–4, kanan 5–8)** tanpa memboroskan pin ESP32.
9. **Kenapa brightness LED dibatasi `40/255` (~16%)?**  
   *Argumen:* Supaya mata pengendara tidak silau (terutama malam hari) dan konsumsi daya tetap hemat untuk suplai powerbank USB 5V tanpa *voltage drop*.
10. **Kenapa pelat sensor hujan dimiringkan 15° dan tombol akrilik dibuat los tanpa sekat?**  
    *Argumen:* Kemiringan 15° membuat air cepat turun setelah hujan berhenti sehingga tidak menggenang dan menyebabkan *false positive* berkelanjutan. Lubang tombol dibuat los untuk memberi toleransi presisi pemasangan PCB di dalam casing 3 mm.
11. **Kenapa masih pakai powerbank & hotspot HP? Apakah siap di motor nyata?**  
    *Argumen:* Purwarupa pameran memakai powerbank + tethering hotspot agar portable di dalam gedung dan menekan biaya (Rp 192 ribu/unit). Untuk komersialisasi motor nyata: suplai listrik diambil dari **aki 12V + *buck converter* 5V**, Wi-Fi diganti **modem seluler LTE Cat-1/SIM7600**, dan casing ditingkatkan ke **IP65 tahan air**.

### III. Firmware FreeRTOS & Pemeliharaan Nirkabel
12. **Kenapa memakai FreeRTOS 3 Task daripada `loop()` Arduino biasa?**  
    *Argumen:* Memisahkan `Task_Sensors`, `Task_Net`, dan `Task_UI`. Saat jaringan Wi-Fi lemah atau timeout reconnect, tombol darurat dan animasi LED tetap berjalan *real-time* tanpa nge-hang.
13. **Bagaimana kalau di tengah jalan Wi-Fi/hotspot putus?**  
    *Argumen:* LED berkedip **ungu**. Laporan tombol masuk ke **antrean offline FIFO 50 slot** dengan pengiriman **MQTT QoS 1** — hanya dihapus setelah server/broker membalas `PUBACK`. Begitu sinyal kembali, antrean otomatis dikuras berurutan (*flag* `q: true`).
14. **Jika firmware sama di-flash ke 10 unit ESP32, apa ID-nya bentrok?**  
    *Argumen:* Tidak. Device ID (`kl-xxxxxx`) dibaca langsung dari **3 byte terakhir MAC Address pabrik ESP32** yang unik per chip dan permanen saat re-flash.
15. **Bagaimana cara debug Serial atau ganti Wi-Fi/MQTT kalau PCB sudah tertutup casing akrilik & pakai powerbank?**  
    *Argumen:* Firmware `v0.3.0` dilengkapi **Web Console Wireless (Port 80)** lengkap dengan *Live Serial Monitor* circular ring 4 KB + form ganti Wi-Fi/MQTT ke NVS Flash, **Auto-Setup AP (`KELANA-kl-xxxxxx`, `192.168.4.1`)** otomatis bila Wi-Fi gagal > 20 dtk, serta **ArduinoOTA (Port 3232)** untuk update firmware lewat Wi-Fi tanpa membuka casing.
16. **Di rancangan awal tertulis `PubSubClient` dan `LittleFS`, kenapa di kode akhir berbeda?**  
    *Argumen:* Keputusan engineering: `PubSubClient` berjalan *blocking* dan QoS 1 publish-nya terbatas, sehingga kami ganti ke **`espMqttClient`** agar non-blocking penuh + *PUBACK tracking*. Untuk konfigurasi permanen kami pakai **NVS `Preferences`** (lebih aman terhadap *corruption* saat mati mendadak) plus **FNV-1a hash sync** dari `secrets.h`.

### IV. Jaringan, Server & Algoritma Spatial Engine
17. **Kenapa memakai MQTT, bukan HTTP REST biasa untuk ESP32?**  
    *Argumen:* Header MQTT jauh lebih kecil (2 byte dasar vs ratusan byte HTTP), hemat bandwidth seluler, mendukung **QoS 1 anti-hilang**, **LWT** untuk deteksi unit mati mendadak (`online: false`), dan **push instan dua arah** (`/alert` & `/cmd`) tanpa *polling*.
18. **Kenapa dashboard web pakai SSE (*Server-Sent Events*) bukan WebSocket?**  
    *Argumen:* Aliran telemetri ke peta dominan satu arah (server → browser). SSE berjalan di atas HTTP standar, otomatis reconnect di browser, jauh lebih ringan kodenya, dan cukup *zero-refresh* untuk peta real-time.
19. **Kenapa memakai Node.js murni dan bukan Node-RED saja?**  
    *Argumen:* Logika spasial kami (*Haversine*, proyeksi segmen polyline, *cross-track error*, klaster anti-hoax, antrean TTL) jauh lebih cepat, mudah diuji unit, dan rapi di-versioning via Git dalam JavaScript terstruktur daripada *flow* visual Node-RED.
20. **Bagaimana cara mencegah 1 orang iseng bikin laporan palsu atau menghapus laporan valid (`CLEAR`)?**  
    *Argumen:* Satu Device ID maksimal menyumbang **+1.0 (`PENDING 50%`)** meski menekan tombol 100 kali. Untuk status **`CONFIRMED (100%)`** butuh skor `≥ 2.0` dari **minimal 2 Device ID berbeda** dalam radius `50 m` dan selisih arah `≤ 50°`. Begitu pula saat laporan sudah `CONFIRMED`, untuk memulihkannya lewat tombol **SW5 Hijau (`CLEAR`)** juga wajib **2 unit berbeda (`2/2`)** agar tidak bisa dimanipulasi 1 orang iseng.
21. **Kenapa unit lawan arah tidak menerima alarm meskipun melewati kipas 400 m?**  
    *Argumen:* Di Mode Bebas (`FREE`), server memfilter **selisih arah maksimal `≤ 50°`**, kerucut depan `≤ 35°`, dan *cross-track* `≤ 75 m`. Pengendara lawan arah punya selisih ~`180°`, sedangkan di Mode Rute (`ROUTE`), hanya unit dengan arah cocok (`≤ 75°`) terhadap polyline rute yang masuk evaluasi segmen. Hasilnya, jalur seberang tetap **Hijau Stabil (Bebas Alarm Palsu)**.
22. **Kenapa saat Preset 2 (`Searah vs Lawan`), unit searah menampilkan segmen 8-LED berjalan sedangkan lawan arah hanya hijau polos?**  
    *Argumen:* Unit searah berada di jalur rute aktif → masuk **Mode `ROUTE`** sehingga strip LED memetakan **8 segmen rute (`rleds`)** + posisi `dev_seg`. Unit lawan arah berada pada arah berlawanan (`> 75°` dari sumbu rute tersebut) → masuk **Mode `FREE` reguler** dan karena tidak ada bahaya di arahnya, 8-LED menampilkan hijau polos.
23. **Bagaimana jika banjir atau kemacetan terjadi panjang (misal 2 km), bukan cuma 1 titik?**  
    *Argumen:* Purwarupa saat ini menggunakan koridor dinamis `400 m` dari titik pelapor supaya ringan otomatis. Pada roadmap pengembangan, arsitektur sudah siap untuk **Hybrid Chain-Clustering** (laporan berdekatan searah dirangkai jadi segmen panjang) plus alat gambar poligon manual oleh Admin/Dinas terkait.
24. **Bagaimana kalau server/internet mati atau peta menjadi kotak-kotak?**  
    *Argumen:* Server sudah menyimpan **cache tile peta lokal Surabaya** agar peta tetap tampil secara offline, dan kini ditambah mekanisme **per-tile fallback CDN ArcGIS** seketika saat zoom ke luar area cache ketika internet aktif.
25. **Kenapa memakai Split-DNS pada server pameran?**  
    *Argumen:* Supaya ESP32 dan laptop demo di lokasi pameran berkomunikasi lewat jaringan LAN lokal (port MQTT 1883 latensi milidetik tanpa memakan kuota tunnel), sementara pengakses dari luar lewat internet tetap bisa membuka portal resmi melalui domain publik (`kelana.hxms.web.id`).
