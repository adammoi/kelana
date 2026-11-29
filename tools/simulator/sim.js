import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mqtt from 'mqtt';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROUTES = JSON.parse(fs.readFileSync(path.join(__dirname, 'routes.json'), 'utf8'));

const args = process.argv.slice(2);
const mode = args[0] || 'crowd';

function getArg(flag, fallback) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

const BROKER_URL = getArg('--broker', 'mqtt://127.0.0.1:1883');
const RIDER_COUNT = Number(getArg('--count', '24'));

function bearingDeg(lat1, lon1, lat2, lon2) {
  const toRad = Math.PI / 180;
  const dLon = (lon2 - lon1) * toRad;
  const y = Math.sin(dLon) * Math.cos(lat2 * toRad);
  const x =
    Math.cos(lat1 * toRad) * Math.sin(lat2 * toRad) -
    Math.sin(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function interpolate(p1, p2, t) {
  return [p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t];
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runCrowdMode(client) {
  const routeKeys = Object.keys(ROUTES);
  const riders = Array.from({ length: RIDER_COUNT }, (_, i) => {
    const id = `sim-${String(i + 1).padStart(2, '0')}`;
    const routeKey = routeKeys[i % routeKeys.length];
    const waypoints = ROUTES[routeKey].waypoints;
    const segIdx = i % (waypoints.length - 1);
    const t = ((i * 0.27) % 0.85) + 0.05;
    const [lat, lon] = interpolate(waypoints[segIdx], waypoints[segIdx + 1], t);
    return {
      id,
      routeKey,
      waypoints,
      dir: i % 2 === 0 ? 1 : -1,
      segIdx,
      t,
      seq: 1,
      baseSpeedKmh: 20 + (i % 5) * 4.5,
      speedKmh: 20 + (i % 5) * 4.5,
      uptime: i * 12,
      lat,
      lon,
      hdg: 90,
    };
  });

  const activeSimHazards = [];
  const categories = ['MACET', 'GENANGAN', 'POHON_TUMBANG', 'KECELAKAAN', 'HALANGAN'];

  function publishStatuses() {
    for (const r of riders) {
      client.publish(
        `kelana/v1/dev/${r.id}/status`,
        JSON.stringify({
          v: 1,
          online: true,
          rssi: -54 - Math.floor(Math.random() * 18),
          fw: 'sim-0.3.0',
          q: 0,
          sat: 8 + Math.floor(Math.random() * 4),
          sim: true,
          up: r.uptime,
        }),
        { qos: 1, retain: true }
      );
    }
  }

  function spawnInitialIncidents() {
    routeKeys.forEach((rk, idx) => {
      const wp = ROUTES[rk].waypoints[1] || ROUTES[rk].waypoints[0];
      const cat = categories[idx % categories.length];
      const creator = riders[idx];
      const lat = Number((wp[0] + (Math.random() - 0.5) * 0.0003).toFixed(6));
      const lon = Number((wp[1] + (Math.random() - 0.5) * 0.0003).toFixed(6));
      const repSpeed = cat === 'MACET' ? 7.5 : 3.0;

      client.publish(
        `kelana/v1/dev/${creator.id}/report`,
        JSON.stringify({
          v: 1,
          id: creator.id,
          seq: creator.seq++,
          type: cat,
          lat,
          lon,
          hdg: creator.hdg,
          spd: repSpeed,
          rain: cat === 'GENANGAN',
          sim: true,
          q: false,
          ts: Date.now(),
          up: creator.uptime,
        }),
        { qos: 1 }
      );

      activeSimHazards.push({
        type: cat,
        lat,
        lon,
        creatorId: creator.id,
        voters: new Set([creator.id]),
        clearVoters: new Set(),
        confirmed: false,
        createdAt: Date.now(),
        minDurationMs: 150_000 + Math.floor(Math.random() * 150_000),
      });
    });
  }

  console.log(`[SIM KOTA] Active with ${riders.length} human-like riders across ${routeKeys.length} corridors`);
  publishStatuses();
  spawnInitialIncidents();

  setInterval(publishStatuses, 25_000);

  setInterval(() => {
    const tester = riders[Math.floor(Math.random() * 4)];
    client.publish(
      `kelana/v1/dev/${tester.id}/report`,
      JSON.stringify({
        v: 1,
        id: tester.id,
        seq: tester.seq++,
        type: 'TEST',
        lat: tester.lat,
        lon: tester.lon,
        hdg: tester.hdg,
        spd: Number(tester.speedKmh.toFixed(1)),
        rain: false,
        sim: true,
        q: false,
        ts: Date.now(),
        up: tester.uptime,
      }),
      { qos: 1 }
    );
  }, 15_000);

  setInterval(() => {
    const now = Date.now();

    for (const r of riders) {
      r.uptime += 5;

      // Cek kedekatan dengan kejadian aktif untuk penyesuaian kecepatan alami
      let speedFactor = 1.0;
      for (const h of activeSimHazards) {
        const d = haversineMeters(r.lat, r.lon, h.lat, h.lon);
        if (d <= 160) {
          if (['MACET', 'KECELAKAAN', 'POHON_TUMBANG'].includes(h.type)) {
            speedFactor = Math.min(speedFactor, 0.38);
          } else {
            speedFactor = Math.min(speedFactor, 0.58);
          }
        }
      }

      r.speedKmh = Math.max(5.5, r.baseSpeedKmh * speedFactor + (Math.random() - 0.5) * 2);
      r.t += 0.13 * speedFactor * r.dir;

      if (r.t >= 1) {
        r.t = 0;
        if (r.segIdx < r.waypoints.length - 2) {
          r.segIdx += 1;
        } else {
          r.dir = -1;
          r.t = 0.99;
        }
      } else if (r.t <= 0) {
        r.t = 1;
        if (r.segIdx > 0) {
          r.segIdx -= 1;
        } else {
          r.dir = 1;
          r.t = 0.01;
        }
      }

      const p1 = r.waypoints[r.segIdx];
      const p2 = r.waypoints[r.segIdx + 1];
      const [lat, lon] = interpolate(p1, p2, r.t);
      const jitterLat = Number((lat + (Math.random() - 0.5) * 0.00004).toFixed(6));
      const jitterLon = Number((lon + (Math.random() - 0.5) * 0.00004).toFixed(6));
      const rawHdg = bearingDeg(p1[0], p1[1], p2[0], p2[1]);
      const hdg = Math.round(r.dir === 1 ? rawHdg : (rawHdg + 180) % 360);

      r.lat = jitterLat;
      r.lon = jitterLon;
      r.hdg = hdg;

      client.publish(
        `kelana/v1/dev/${r.id}/pos`,
        JSON.stringify({
          v: 1,
          id: r.id,
          lat: jitterLat,
          lon: jitterLon,
          hdg,
          spd: Number(r.speedKmh.toFixed(1)),
          fix: true,
          sim: true,
          ts: now,
          up: r.uptime,
        }),
        { qos: 0 }
      );

      // Algoritma Human Corroboration & Clearance saat node melintas dekat titik laporan
      for (let i = activeSimHazards.length - 1; i >= 0; i--) {
        const h = activeSimHazards[i];
        const dist = haversineMeters(r.lat, r.lon, h.lat, h.lon);
        if (dist > 130) continue;

        const ageMs = now - h.createdAt;

        // 1. Perkuat trust jika laporan masih PENDING dan node lain melintas (jarak <= 130m)
        if (!h.confirmed && !h.voters.has(r.id) && ageMs >= 6000 && Math.random() < 0.78) {
          h.voters.add(r.id);
          client.publish(
            `kelana/v1/dev/${r.id}/report`,
            JSON.stringify({
              v: 1,
              id: r.id,
              seq: r.seq++,
              type: h.type,
              lat: r.lat,
              lon: r.lon,
              hdg: r.hdg,
              spd: Number(r.speedKmh.toFixed(1)),
              rain: h.type === 'GENANGAN' ? true : Math.random() < 0.12,
              sim: true,
              q: false,
              ts: now,
              up: r.uptime,
            }),
            { qos: 1 }
          );
          if (h.voters.size >= 2) {
            h.confirmed = true;
            console.log(`[SIM HUMAN-CONFIRM] ${r.id} memperkuat ${h.type} pada jarak ${Math.round(dist)}m`);
          }
        }
        // 2. Voting CLEAR organik ketika kejadian sudah berlalu dan node melintas lancar
        else if (h.confirmed && ageMs > h.minDurationMs && !h.clearVoters.has(r.id) && Math.random() < 0.65) {
          h.clearVoters.add(r.id);
          client.publish(
            `kelana/v1/dev/${r.id}/report`,
            JSON.stringify({
              v: 1,
              id: r.id,
              seq: r.seq++,
              type: 'CLEAR',
              lat: r.lat,
              lon: r.lon,
              hdg: r.hdg,
              spd: Number(Math.max(18, r.speedKmh).toFixed(1)),
              rain: false,
              sim: true,
              q: false,
              ts: now,
              up: r.uptime,
            }),
            { qos: 1 }
          );
          if (h.clearVoters.size >= 2) {
            console.log(`[SIM HUMAN-CLEAR] ${r.id} menyelesaikan laporan ${h.type}`);
            activeSimHazards.splice(i, 1);
          }
        }
      }
    }

    // Pelaporan kejadian baru secara organik oleh pengendara di lokasi yang belum ada gangguan
    if (activeSimHazards.length < 10 && Math.random() < 0.24) {
      const reporter = riders[Math.floor(Math.random() * riders.length)];
      const tooClose = activeSimHazards.some(
        (h) => haversineMeters(reporter.lat, reporter.lon, h.lat, h.lon) < 250
      );
      if (!tooClose) {
        const type = categories[Math.floor(Math.random() * categories.length)];
        const reportSpd = type === 'MACET' ? Number((6 + Math.random() * 5).toFixed(1)) : Number((Math.random() * 6).toFixed(1));
        client.publish(
          `kelana/v1/dev/${reporter.id}/report`,
          JSON.stringify({
            v: 1,
            id: reporter.id,
            seq: reporter.seq++,
            type,
            lat: reporter.lat,
            lon: reporter.lon,
            hdg: reporter.hdg,
            spd: reportSpd,
            rain: type === 'GENANGAN',
            sim: true,
            q: false,
            ts: now,
            up: reporter.uptime,
          }),
          { qos: 1 }
        );
        activeSimHazards.push({
          type,
          lat: reporter.lat,
          lon: reporter.lon,
          creatorId: reporter.id,
          voters: new Set([reporter.id]),
          clearVoters: new Set(),
          confirmed: false,
          createdAt: now,
          minDurationMs: 150_000 + Math.floor(Math.random() * 150_000),
        });
      }
    }
  }, 5000);
}

async function runDemo1Scenario(client) {
  console.log('[SIM DEMO1] Starting scripted demo sequence...');
  const pointP = [-7.2758, 112.7937];
  client.subscribe('kelana/v1/dev/sim-02/alert');
  client.on('message', (topic, buf) => console.log(`[SIM DEMO1] ${topic} -> ${buf.toString()}`));

  client.publish(
    'kelana/v1/dev/sim-01/report',
    JSON.stringify({
      v: 1, id: 'sim-01', seq: 1, type: 'GENANGAN',
      lat: pointP[0], lon: pointP[1], hdg: 180, spd: 4.2,
      rain: false, sim: true, q: false, ts: Date.now(), up: 10
    }),
    { qos: 1 }
  );
  await sleep(3000);
  client.publish(
    'kelana/v1/dev/sim-03/report',
    JSON.stringify({
      v: 1, id: 'sim-03', seq: 1, type: 'GENANGAN',
      lat: -7.2759, lon: 112.7937, hdg: 180, spd: 5.1,
      rain: true, sim: true, q: false, ts: Date.now(), up: 15
    }),
    { qos: 1 }
  );
  await sleep(2000);
  client.end();
}

const client = mqtt.connect(BROKER_URL);
client.on('error', (err) => console.error('[SIM MQTT ERROR]', err.message));
client.once('connect', () => {
  if (mode === 'scenario' && args[1] === 'demo1') {
    runDemo1Scenario(client);
  } else {
    runCrowdMode(client);
  }
});
