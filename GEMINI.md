# GEMINI.md — KELANA Shared AI Context & Sync Hub

> **Kanvas Konteks Bersama (Gemini Web ↔ GitHub ↔ Antigravity / Gemini CLI)**  
> File ini adalah sumber kebenaran utama (*single source of truth*) agar Gemini Web, Gemini CLI, dan Antigravity selalu sinkron membaca status, arsitektur, dan instruksi terbaru proyek **KELANA**.

---

## 1. Identitas Proyek
- **Nama:** KELANA — Sistem Smart Edge Client Pelaporan & Peringatan Dini Kondisi Jalan Perkotaan Berbasis IoT & MQTT
- **Tim:** Kelompok 4 – Kelas 2 TRI A, Prodi Teknologi Rekayasa Internet, PENS
  - Presenter Pameran Utama: **Adam**, **Uril**, **Sean** (lengkap: + Andy, Dehan)
- **Dosen Pengampu:** Norma Ningsih, S.ST., M.T. & Febby Ronaldo, S.Tr.T., M.Tr.Kom.
- **Format Acara:** Pameran 4 dosen keliling dengan 3 monitor/laptop:
  1. Monitor 1: Loop video animasi 3D Roblox (`kelana-remotion`, 45 detik 1080p seamless).
  2. Monitor 2: Portal Publik Real-Time (anonim, *Privacy by Design*).
  3. Monitor 3: Panel Admin + Kartu Perangkat + demo fisik 2x ESP32.

---

## 2. Peta Folder & Aturan Sinkronisasi
- **Repo GitHub Resmi:** `kelana-web/`
  - `origin`: `https://github.com/adammoi/kelana.git`
  - `upstream`: `https://github.com/shawzn/kelana.git`
  - Branch aktif: **`feat/ux-contextual-tutorials`**
- **Folder Kerja Lokal di `e:\01_KULIAH_TRI\SEMESTER 3\PBL\`:**
  - `kelana-web/` → Server Node.js, web frontend, mirror bersih `firmware/`, mirror bersih `kelana-remotion/`, `docs/ALGORITMA_KELANA.md`, dan `GEMINI.md`.
  - `kelana/firmware/` → Folder build PlatformIO utama (memiliki `include/secrets.h` lokal yang **wajib tetap di-gitignore**).
  - `kelana-remotion/` → Workspace lokal Remotion 3D + preview PNG di `out/`.
  - `BRIEFING_PRODUCT_KNOWLEDGE_KELANA.md` → Panduan presentasi, detail komponen/library, Q&A dosen, dan agenda briefing tim.

> **ATURAN SINKRONISASI WAJIB:**
> 1. **JANGAN PERNAH** commit `secrets.h`, `.pio/`, `node_modules/`, `out/`, atau `*.wav` hasil generate ke GitHub.
> 2. Jika mengubah firmware di `kelana/firmware/`, salin source bersih (`include/config.h`, `src/*`, `lib/*`, `test/*`, `platformio.ini`) ke `kelana-web/firmware/` sebelum push.
> 3. Jika `kelana-web/firmware/` atau `kelana-web/kelana-remotion/` diperbarui lewat GitHub (misal oleh Gemini Web), salin perubahannya ke `kelana/firmware/` atau `PBL/kelana-remotion/` setelah `git pull`.

---

## 3. Ringkasan Teknis Sistem Saat Ini

### A. Firmware ESP32 (`v0.3.0` — FreeRTOS 3-Task + Wireless Web Console & Auto-AP)
- **Task:** `Task_Sensors` (4 KB), `Task_Net` (10 KB), `Task_UI` (3 KB). Logika murni C++17 di `firmware/lib/kelana_core/kelana_core.h` + test `Unity` di `firmware/test/test_core/`.
- **Device ID Otomatis:** `kl-xxxxxx` dari 3 byte terakhir MAC eFuse (`WiFi.macAddress`). Tidak bentrok antar ESP32 & permanen saat flash ulang.
- **Pinout & Threshold (`firmware/include/config.h`):**
  - GPS u-blox NEO-6M: UART2 `GPIO 16/17` (`9600` bps).
  - Sensor Hujan LM393 (`AO`): **ADC1 `GPIO 34`** (`RAIN_ADC_THRESHOLD < 2800`, 8 sampel, spread `< 800`, tahan `3s`, auto-report `HUJAN` cooldown `60s`).
  - Tombol (`INPUT_PULLUP`): SW1 Merah `32` (`INSIDEN/HALANGAN`), SW2 Kuning `33` (`MACET`), SW3 Biru `25` (`GENANGAN`), SW4 Putih `26` (`HUJAN`), SW5 Hijau `27` (`AMAN/CLEAR`), SW6 Hitam `14` (**1x** Mute/Unmute, **2x ≤ 380 ms** Soft Standby OFF/ON, **tahan 3 dtk** `SIM_MODE`).
  - Output: WS2812 8-LED `GPIO 18` (`WS2812_BRIGHTNESS = 40`), Active Buzzer 5V `GPIO 13`.
- **Pola 8-LED:**
  - `NO_MQTT_VIOLET`: ungu kedip 1 Hz (Wi-Fi/MQTT putus).
  - `NO_GPS_SCAN`: biru jalan bolak-balik (MQTT OK, cari GPS).
  - `STALE_BLUE`: biru-cyan redup diam (GPS + MQTT OK, tunggu server).
  - `CLEAR_GREEN`: hijau stabil / 8 segmen rute (`rleds`).
  - `PENDING_YELLOW` (1 Hz), `CONFIRMED_RED_EARLY` (2 Hz > 400 m), `CONFIRMED_RED_NEAR` (5 Hz ≤ 400 m) dalam warna kategori + indikasi belok `KIRI`/`KANAN`.
- **Jaringan, NVS, OTA, & Wireless Console (Tanpa Buka Casing Akrilik):**
  - `espMqttClient` async QoS 1 + LWT, antrean FIFO 50 slot, NVS `Preferences` dengan **auto-sync hash FNV-1a (`sec_h`) dari `secrets.h`**.
  - **ArduinoOTA** aktif di port `3232` (`<deviceId>.local` / IP Wi-Fi), plus `"ip"` ikut dikirim pada topik `/status`.
  - **Wireless Web Console (Port `80`):** Live Serial Monitor (circular ring buffer 4 KB di `/logs`), form ganti SSID/pass Wi-Fi & IP/port MQTT ke NVS (`/config`), `Toggle SIM` & `Reboot` langsung dari browser (atau remote via MQTT `/cmd`).
  - **Auto-Setup AP Fallback:** Jika Wi-Fi gagal terhubung `≥ 20 dtk`, ESP32 otomatis memancarkan hotspot `KELANA-kl-xxxxxx` (pass `kelana2026`, `http://192.168.4.1/`) dan mati otomatis 15 dtk setelah Wi-Fi terhubung stabil.
- **Library Firmware:** `TinyGPSPlus 1.1.0`, `ArduinoJson 7.4.3`, `espMqttClient 1.7.3`, `Adafruit NeoPixel 1.15.6`, `WebServer`, `ArduinoOTA 2.0.0`, `Preferences 2.0.0`, `WiFi 2.0.0`, `kelana_core`, `Unity`.

### B. Backend & Web Portal (`server/local-server.js` + `server/node-red/public/`)
- **Stack:** Node.js murni (`http` port `1880`, SSE real-time dengan debounce 350 ms, `mqtt 5.10.1` ke Mosquitto `1883`, opsional InfluxDB v2), Leaflet.js (tile cache lokal + per-tile CDN ArcGIS fallback + `invalidateSize` otomatis), Chart.js (vendor lokal untuk mode offline).
- **Spatial & Trust Engine (rincian rumus di `docs/ALGORITMA_KELANA.md`):** klaster Haversine 50 m / `angleDiff` 50° + running centroid, ambang `CONFIRMED` skor `2.0` (`+1.0` device/sim, `+0.5` web, `+0.5` rain sensor), **`CLEAR` konsisten butuh `2/2` unit untuk `CONFIRMED`** (`1` klik untuk `PENDING`, progres `Clear 1/2 unit` tampil di tabel Admin), koridor peringatan `400 m` / `35°` / `75 m` cross-track (`Mode ROUTE` proyeksi ortogonal 8-LED + `computeSignedTurn` vs `Mode FREE` lawan arah full hijau), kompresi rute `simplifyPolylineMax` maks 22 titik / jendela `3,8 km`.
- **Mode Pameran & Fitur Demo (`app.js v125`):**
  - **4 Preset 1-Klik + Dropdown `Rute Demo` (mendukung Rute Custom):** `Stop & Acak Kota` (`reset` 6–8 titik Surabaya + jarak ESP32 `44 m`), `1. Uji Anti-Hoax` (konvoi `6 km/j`, jarak `30 m`), `2. Searah vs Lawan` (`~480 m`), `3. 8-LED & 4 Kategori` (`route_8led`, jarak `60 m`) di rute lurus bebas loopback **`demo_merr_pameran`** (`2.52 km`).
  - Guard offline HTTP `409` mencegah kontrol perangkat offline memalsukan status online; warna unik + badge ID + alamat IP + ADC hujan tampil di dok `Mirror 8-LED Live` & kartu `Perangkat`; skor trust mentah + `+LM393` tampil di tabel & popup Panel Admin.

### C. Video Animasi 3D Pameran (`kelana-remotion/`)
- Format: `1920×1080` (16:9), `30 fps`, `45 detik` (`1350` frame), seamless loop (`SCROLL_LUT` exact 160 unit).
- Gaya: **Siang Cerah Roblox R6 Chunky** (kepala silinder bevel, 4 ekspresi kartun 2D, helm *open-face*), jalan 2 jalur bermedian tengah, pohon tumbang mendadak (murni `INSIDEN` merah tanpa cone), dan transisi **Peta Kota 2D Datar 400 m** dengan jalur alternatif tersambung.
- Karakter: **Adam** (pelapor #1), **Sean** (`400 m` di belakang, belok ke jalur alternatif), **Uril** (arah berlawanan tetap hijau).

---

## 4. Perintah Penting (Windows PowerShell)
- **Jalankan Web & Broker Lokal:**
  ```powershell
  cd "e:\01_KULIAH_TRI\SEMESTER 3\PBL\kelana-web"
  powershell -ExecutionPolicy Bypass -File .\start-local.ps1
  ```
- **Flash Firmware via USB / OTA:**
  ```powershell
  cd "e:\01_KULIAH_TRI\SEMESTER 3\PBL\kelana\firmware"
  python -m platformio run -e esp32dev -t upload
  # Update berikutnya via Wi-Fi OTA:
  python -m platformio run -e esp32dev -t upload --upload-port 192.168.x.x
  ```
- **Render Video 1080p di Laptop TUF/ROG:**
  ```powershell
  cd "e:\01_KULIAH_TRI\SEMESTER 3\PBL\kelana-remotion"
  npm install
  npm run sfx
  npm run render:rog
  ```
- **Tarik Perubahan dari GitHub (Setelah Gemini Web Update `.md`/Repo):**
  ```powershell
  cd "e:\01_KULIAH_TRI\SEMESTER 3\PBL\kelana-web"
  git pull origin feat/ux-contextual-tutorials
  ```

---

## 5. Handoff / Catatan Terbaru (Gemini Web ↔ Antigravity)
- **Status terakhir:**
  - Firmware **`v0.3.0`** siap (Wireless Web Console port `80`, Auto-Setup AP `KELANA-<id>`, ArduinoOTA `3232`, Remote Config MQTT `/cmd`, dan auto-report `HUJAN` `LM393` `spread < 800` + telemetri ADC live).
  - Web & Backend siap (per-tile CDN fallback anti-kotak-kotak, Mode Pameran 4 tombol + `demo_merr_pameran`/custom, Anti-Hoax konvoi `6 km/j`, `CLEAR 2/2` konsisten, guard offline `409`, skor trust + IP ESP32 di dok & kartu `Perangkat`).
  - Dokumentasi lengkap tersedia di `docs/BRIEFING_PRODUCT_KNOWLEDGE_KELANA.md`, `docs/ALGORITMA_KELANA.md`, dan strategi pameran 4 dosen keliling.
- **Instruksi untuk Gemini Web:** Jika menulis atau memperbarui dokumentasi/rencana tugas untuk Antigravity (AGY), tulis di bagian ini atau buat file `.md` di repo `kelana-web` lalu commit/push ke branch `feat/ux-contextual-tutorials`. User akan menjalankan `git pull` agar AGY membacanya langsung dari disk lokal.
