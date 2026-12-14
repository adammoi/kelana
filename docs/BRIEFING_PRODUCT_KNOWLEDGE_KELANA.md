# BRIEFING & PRODUCT KNOWLEDGE — PROYEK KELANA
**Panduan Lengkap Presentasi & Tanya Jawab Personal (Skenario 3 Orang & 5 Orang)**  
Kelompok 4 – Kelas 2 TRI A | Prodi Teknologi Rekayasa Internet, PENS  
Dosen Pengampu: Norma Ningsih, S.ST., M.T. & Febby Ronaldo, S.Tr.T., M.Tr.Kom.

> **Tujuan Dokumen Ini:** Memastikan **Uril, Sean** (serta **Andy & Dehan** jika hadir) memahami sistem KELANA dari hulu ke hilir (masalah, hardware, firmware, jaringan, algoritma server, web, sampai demo) sehingga **mampu menjawab pertanyaan personal dari dosen secara mandiri** tanpa harus mengandalkan Adam.

---

## 1. Paham Besar dalam 30 Detik (Elevator Pitch)

Kalau dosen tanya *"Sebenarnya KELANA itu apa sih?"*, jawab dengan bahasa sendiri yang intinya:

> **KELANA** adalah sistem **IoT pelaporan dan peringatan dini kondisi jalan secara real-time** khusus untuk pengendara (terutama sepeda motor) di perkotaan seperti Surabaya.  
> Perangkat dipasang di kendaraan (berbasis ESP32 + GPS + sensor hujan + 6 tombol fisik + strip 8-LED + buzzer). Pengendara cukup menekan **1 tombol fisik tanpa menatap layar HP** untuk melapor (Insiden, Macet, Genangan, Hujan, Aman). Server memvalidasi laporan tersebut secara spasial, menampilkannya di web real-time, lalu mengirim **peringatan dini (LED + buzzer) khusus ke pengendara lain yang searah di jalur tersebut**.

### Kenapa KELANA Dibuat? (Masalah Nyata di Surabaya)
Jangan cuma bilang "karena macet", sebutkan **3 pembanding nyata** ini (ada di Laporan & Sitasi **Sahira & Megawati, 2022**):
1. **SITS CCTV Dishub Surabaya:** Punya ~600 kamera di 137 persimpangan (104 titik publik), tetapi menurut riset Sahira & Megawati (2022): **10–20 kamera mati setiap hari**, hanya fokus di simpang besar, aplikasi hanya di Android, dan saat ini aplikasinya sering ***force close*** sehingga masyarakat tidak bisa mengaksesnya.
2. **Radio Suara Surabaya:** Informasinya cepat dan penyiar melaporkan ruas jalan bermasalah secara detail, tetapi sifatnya **siaran radio satu arah (*broadcast*)**. Bagi **pengendara roda dua (sepeda motor)**, radio kurang praktis baik untuk didengarkan di perjalanan maupun untuk **melapor** secara aktif — berbeda dengan pengendara mobil (roda empat/lebih) yang memiliki *head unit* radio dan lebih leluasa menelepon atau mengirim laporan.
3. **Google Maps:** Pengendara harus **menatap layar HP** (berbahaya saat naik motor), tidak selalu menunjukkan **penyebab** kemacetan secara real-time (apakah banjir, kecelakaan, atau pohon tumbang), dan sering lupa dicek saat berangkat pagi.

**Contoh Kasus Nyata (Boleh Diceritakan Saat Presentasi):**  
Saat berangkat dari Surabaya Barat (Sambikerep/Manukan) ke PENS, pengendara sering bingung memilih **jalur luar (jalan utama)** atau **jalur dalam**. Jalur luar cepat kalau lancar, tapi kalau ada macet/genangan langsung terjebak tanpa alternatif. Dengan KELANA, pengendara tahu sejak dini kalau jalur depan bermasalah sehingga bisa langsung ambil jalur alternatif.

---

## 2. Pembagian Peran Presentasi (2 Skenario: 3 Orang vs Lengkap 5 Orang)

Karena **Andy dan Dehan** rawan berhalangan hadir, siapkan dua skenario pembagian slide berikut:

### Skenario A — 3 Presenter (Adam, Uril, Sean) *(Utama)*

| Presenter | Bagian Presentasi (12 Slide) | Fokus Utama yang Dijelaskan |
| :--- | :--- | :--- |
| **Uril** | **Slide 1–3** (Pembuka & Masalah) & **Slide 11–12** (RAB, Kesimpulan, Pengembangan) | Latar belakang Surabaya (SITS, Suara Surabaya untuk roda dua, Google Maps), tujuan proyek, rincian RAB (**Rp 384.057 untuk 2 unit**), hasil pengujian, dan rencana pengembangan (IP65, GSM/LTE, TTS helm). |
| **Sean** | **Slide 4–6** (Hardware, Pinout, Tombol, LED, Casing) & **Portal Web** | Spesifikasi 8 komponen, alasan pin GPIO (ADC1 `GPIO 34`), fungsi 6 tombol fisik (SW1–SW6), cara kerja LM393 & kapasitor 470 µF, arti warna 8-LED & buzzer, serta arsitektur web/server. |
| **Adam** | **Slide 7–10** (Firmware FreeRTOS, MQTT, Spatial & Trust Engine & **Live Demo**) | FreeRTOS 3-task, protokol MQTT & topik, Spatial & Trust Engine (anti-hoax & kerucut arah), serta kendali utama **Live Demo 2 ESP32 + Web Portal** (dibantu Uril & Sean memegang ESP32). |

### Skenario B — Lengkap 5 Presenter (Adam, Uril, Sean, Andy, Dehan)

| Presenter | Bagian Presentasi (12 Slide) | Fokus Utama yang Dijelaskan |
| :--- | :--- | :--- |
| **Uril** | **Slide 1–3** (Pembuka, Latar Belakang, Rumusan & Tujuan) | Masalah lalu lintas Surabaya (SITS, Suara Surabaya, Google Maps), keresahan nyata jalur luar vs dalam, tujuan sistem. |
| **Dehan** | **Slide 4–5** (Hardware, Pinout GPIO & Casing Akrilik) | Daftar 8 komponen, pinout ESP32 (UART2, ADC1 `GPIO 34`), sensor hujan LM393, fungsi kapasitor 470 µF, casing akrilik 3 mm. |
| **Andy** | **Slide 6 & Slide 11** (6 Tombol, Kamus 8-LED & RAB) | Fungsi tombol SW1–SW6, arti warna/kedip 8-LED & buzzer, rincian RAB 2 unit (**Rp 384.057**). |
| **Sean** | **Slide 7–8** (Arsitektur Jaringan, Server Node.js, MQTT, SSE, InfluxDB & Web) | Diagram blok sistem, MQTT + topik, server Node.js, Cloudflare Tunnel (`kelana.hxms.web.id`), tampilan Portal Publik vs Admin. |
| **Adam** | **Slide 9–10 & Slide 12** (Firmware FreeRTOS, Spatial & Trust Engine, **Live Demo**, Penutup) | FreeRTOS 3-task, validasi anti-hoax & kerucut arah 400 m, eksekusi Live Demo 2 ESP32, kesimpulan & pengembangan. |

> **Catatan Penting:** Pembagian di atas hanya untuk **giliran bicara saat presentasi**. Saat sesi **tanya jawab personal**, dosen bebas bertanya materi apa saja ke siapa saja. Karena itu, **semua konsep dasar dan detail di bawah ini wajib dipahami seluruh tim.**

---

## 3. Bedah Lengkap Perangkat Keras (Hardware)

### A. Daftar Komponen & Harga (RAB 2 Unit = Rp 384.057 | ±Rp 192.000/unit)

| No | Komponen | Qty | Total (Rp) | Fungsi Utama |
| :--- | :--- | :---: | :---: | :--- |
| 1 | **ESP32 DevKit V1** (Dual-Core 240 MHz, Wi-Fi) | 2 | 160.000 | Otak utama: baca sensor, koneksi Wi-Fi/MQTT, antrean offline, kontrol LED & buzzer. |
| 2 | **GPS u-blox NEO-6M + Antena** | 2 | 111.000 | Membaca koordinat Lintang-Bujur (Lat/Lon), kecepatan (km/j), dan arah gerak (*heading*). |
| 3 | **Raindrop Sensor + LM393** | 2 | 22.000 | Mendeteksi tetesan hujan secara analog (ADC) untuk validasi cuaca otomatis. |
| 4 | **Active Buzzer 5V** | 2 | 13.000 | Peringatan suara bertingkat saat mendekati zona bahaya. |
| 5 | **Push Button Omron 12×12 mm** | 12 | 11.080 | 6 tombol fisik per unit untuk pelaporan cepat tanpa lihat layar. |
| 6 | **LED RGB Stick 8-bit WS2812 5050** | 2 | 6.977 | Indikator 8-LED warna-warni (cukup 1 pin data, brightness dibatasi `40/255` ≈ 16% biar nyaman di mata & hemat daya power bank). |
| 7 | **PCB Dot Matrix 9×15 cm + Pin Header Female** | 2 set | 45.500 | Papan rakit modular — modul bisa dicabut-pasang kalau rusak tanpa solder ulang. |
| 8 | **Kapasitor 470 µF & Kabel Tunggal 0.5 mm AWG** | 2 set | 14.500 | Menstabilkan tegangan 5V saat Wi-Fi kirim data + LED nyala bersamaan (mencegah ESP32 brownout/reset). |

**Catu Daya & Casing:**
- Saat purwarupa/demo, daya diambil dari **Power Bank USB 5V** yang diletakkan di bawah PCB dalam **casing akrilik 3 mm** (desain lubang tombol los agar presisi, pelat sensor hujan dimiringkan **15°** supaya air cepat mengalir turun saat hujan reda).
- Untuk implementasi permanen di motor nantinya: ambil daya dari aki motor 12V diturunkan ke 5V menggunakan *buck converter* (step-down).

### B. Pemetaan Pin GPIO ESP32 (Wajib Tahu Alasannya!)

| Pin ESP32 | Komponen | Mode | Kenapa Pakai Pin Ini? |
| :--- | :--- | :--- | :--- |
| **GPIO 16 / 17** | GPS NEO-6M (TX/RX) | UART2 (9600 bps) | Pakai hardware UART2 supaya tidak bentrok dengan UART0 (USB Serial ke laptop). |
| **GPIO 34** | Sensor Hujan (AO) | Analog Input (ADC1) | **JAWABAN EMAS:** Di ESP32, pin **ADC2 bentrok saat Wi-Fi aktif**. Karena kita pakai Wi-Fi terus, sensor analog **wajib di ADC1** (GPIO 32–39). |
| **GPIO 32** | SW1 — Merah | `INPUT_PULLUP` | Tombol **INSIDEN / HALANGAN** (active-low, debounce 30 ms). |
| **GPIO 33** | SW2 — Kuning | `INPUT_PULLUP` | Tombol **MACET**. |
| **GPIO 25** | SW3 — Biru | `INPUT_PULLUP` | Tombol **GENANGAN / BANJIR**. |
| **GPIO 26** | SW4 — Putih | `INPUT_PULLUP` | Tombol **HUJAN**. |
| **GPIO 27** | SW5 — Hijau | `INPUT_PULLUP` | Tombol **AMAN / CLEAR** (menyatakan jalan sudah normal). |
| **GPIO 14** | SW6 — Hitam | `INPUT_PULLUP` | **1x klik:** Mute/Unmute buzzer. **2x klik cepat (≤ 380 ms):** Soft Standby (LED & Wi-Fi OFF/ON). **Tahan 3 detik:** Toggle `SIM_MODE` (simulasi GPS indoor). *(GPIO 14 juga RTC GPIO).* |
| **GPIO 18** | WS2812 8-LED (DIN) | Digital Output | Satu jalur data mengontrol 8 pixel RGB secara serial. |
| **GPIO 13** | Active Buzzer 5V | Digital Output | Cukup `HIGH`/`LOW` (karena buzzer aktif sudah punya osilator internal). |

### C. Penjelasan Komponen Kunci: Apa Itu LM393 & Fungsi Kapasitor?

#### 1. Apa Itu Modul LM393 (Sensor Hujan)?
- **LM393** adalah **IC komparator tegangan ganda (*dual voltage comparator*)** yang terpasang di modul kecil berwarna biru pada sensor hujan.
- **Cara kerjanya:** Pelat sensor hujan (jalur tembaga zig-zag) berfungsi seperti resistor yang nilainya turun saat terkena air. Modul LM393 menerima tegangan dari pelat tersebut, lalu membandingkannya dengan tegangan acuan yang diatur lewat **potensiometer biru (trimmer)**.
- Modul ini punya **2 pin output**:
  - **`DO` (Digital Output):** Hasil komparasi langsung dari IC LM393 (hanya `HIGH` = kering atau `LOW` = basah).
  - **`AO` (Analog Output):** Sinyal tegangan mentah dari rangkaian pembagi tegangan pelat sensor (0–3.3V).
- **Di KELANA kita memakai pin `AO` ke `GPIO 34` (ADC1 ESP32)** supaya nilai kebasahan bisa dibaca lebih halus dalam angka **0–4095 (12-bit)**:
  - Kondisi **Kering:** ADC ≈ **4095**.
  - Kondisi **Basah:** ADC turun ke ~**1835–2022**.
  - **Ambang batas (`RAIN_ADC_THRESHOLD`):** `< 2800` dianggap basah.
  - **Filter Anti-Cipratan:** Diambil rata-rata **8 sampel** (sebaran `spread < 400`), dan harus terus basah selama **3 detik (`RAIN_HOLD_MS = 3000 ms`)** baru dikonfirmasi `rain = true`. Jadi cipratan genangan sesaat tidak memicu alarm hujan palsu!

#### 2. Apa Fungsi Kapasitor 470 µF di PCB?
- Pada PCB 9×15 cm dipasang **kapasitor elektrolit 470 µF (16V)** secara paralel antara jalur catu daya **`5V` dan `GND`** (dekat strip LED WS2812 & ESP32).
- **Fungsi utamanya sebagai *bulk / decoupling capacitor* (penyangga arus & peredam riak tegangan):**
  1. **Mencegah ESP32 *Brownout* (Restart Sendiri):** Saat Wi-Fi ESP32 memancarkan paket data (*TX burst*, lonjakan arus bisa mencapai 250–400 mA seketika) bersamaan dengan 8-LED WS2812 menyala dan buzzer berbunyi, tegangan dari kabel USB/power bank bisa turun mendadak (*voltage sag*). Kapasitor 470 µF langsung "menambal" lonjakan arus sesaat itu.
  2. **Menjaga Kestabilan LED WS2812:** Strip LED WS2812 sangat sensitif terhadap fluktuasi tegangan 5V; kapasitor meredam *ripple* (riak listrik) supaya warna LED tidak berkedip acak/salah warna.
  3. **Melindungi Komponen dari Lonjakan Awal (*Inrush/Spike*):** Saat kabel USB power bank baru dicolokkan, kapasitor membantu meredam lonjakan tegangan sesaat.

### D. Kamus Lengkap 8-LED WS2812 & Buzzer (Hafalkan Sebelum Demo!)

| Pola 8-LED di Alat | Kondisi Sistem | Buzzer |
| :--- | :--- | :--- |
| **Ungu kedip pelan (1 Hz)** | Wi-Fi atau MQTT **terputus** (Offline). | Diam |
| **Biru jalan bolak-balik (LED 1→8)** | Wi-Fi & MQTT konek, sedang **mencari sinyal GPS**. | Diam |
| **Biru-cyan redup diam** | GPS & MQTT OK, menunggu status awal/heartbeat server. | Diam |
| **Hijau stabil** (atau 8 segmen rute) | **Jalur aman (CLEAR).** Di mode rute, LED 1 = awal rute, LED 8 = tujuan; LED hijau kedip terang = posisi pengendara sekarang. | Diam |
| **Kedip pelan (1 Hz)** warna kategori | Bahaya **`PENDING` (50%)** — baru 1 pelapor. | Beep pelan berkala |
| **Kedip bergantian (2 Hz)** warna kategori | Peringatan dini (**Early Warning** > 400 m). | Beep sedang berkala |
| **Kedip cepat (5 Hz)** warna kategori | Bahaya **`CONFIRMED` (100%)** dekat (**≤ 400 m**). | Beep cepat ritmis (2x pendek berulang) |
| **Hanya LED 1–4 kedip** | Bahaya ada di cabang/belokan **KIRI**. | Sesuai level alert |
| **Hanya LED 5–8 kedip** | Bahaya ada di cabang/belokan **KANAN**. | Sesuai level alert |
| **Flash hijau 0,35 dtk** | Laporan tombol berhasil masuk antrean kirim. | 1 beep singkat |
| **Flash merah 0,45 dtk** | Tombol ditolak (misal belum ada fix GPS). | 2 beep panjang |
| **Flash ungu / cyan 0,28 dtk** | SW6 Hitam 1x klik: Ungu = **Mute ON**, Cyan = **Unmute**. | Diam / 1 beep |
| **Semua 8-LED padam total** | SW6 Hitam **2x klik cepat** = **Soft Standby (OFF)**. Flash merah-oranye 0,22 dtk lalu padam; Wi-Fi & MQTT putus (tampil Offline di peta). Klik **2x lagi** untuk bangun (flash hijau-cyan + 2 beep singkat). | Diam |

**Kode Warna Kategori (Sama persis dengan warna tombol fisik!):**
- **Merah** = Insiden / Halangan | **Kuning/Oranye** = Macet | **Biru** = Genangan | **Putih-Cyan** = Hujan.

---

## 4. Bedah Lengkap Software, Jaringan & Algoritma

### A. Firmware ESP32 — Arsitektur FreeRTOS 3 Task
Firmware ditulis dengan **C++ (PlatformIO / Arduino Framework)** versi `0.2.0`. Kami **tidak memakai `void loop()` tunggal**, melainkan **3 task FreeRTOS paralel**:
1. **`Task_Sensors` (Priority 2, Stack 4 KB):** Baca GPS UART2, sampling sensor hujan tiap 250 ms, debounce 6 tombol, jalankan `SIM_MODE` (jika aktif), dan terima perintah Serial CLI.
2. **`Task_Net` (Priority 2, Stack 6 KB):** Kelola Wi-Fi + reconnect backoff eksponensial (1–30 dtk), NTP waktu, klien MQTT non-blocking (`espMqttClient`), kirim posisi & laporan, terima `/alert` & `/cmd`, dan kuras antrean offline saat koneksi pulih.
3. **`Task_UI` (Priority 1, Stack 3 KB):** Update 8-LED WS2812 dan pola buzzer non-blocking tiap 20 ms.

**Kenapa harus pakai FreeRTOS 3 Task?**  
Supaya kalau Wi-Fi atau MQTT sedang lemot/reconnect, pembacaan tombol dan kedipan LED/buzzer **tidak pernah nge-freeze**.

**Identitas Perangkat (Device ID):**  
Dibuat otomatis dari **3 byte terakhir MAC Address pabrik ESP32** (`kl-xxxxxx`, contoh `kl-0ae6d1`).  
- Bukan angka random → Flash ke 2 ESP32 berbeda otomatis punya ID berbeda.
- Flash ulang ESP32 yang sama → ID tetap sama permanen.

**Antrean Offline (Ketahanan Sinyal Putus):**  
Jika Wi-Fi/MQTT putus di jalan, laporan tombol masuk ke **antrean FIFO berkapasitas 50 laporan** (menggunakan MQTT **QoS 1** sehingga laporan baru dihapus dari antrean setelah broker membalas `PUBACK`). Kredensial Wi-Fi & IP broker MQTT disimpan permanen di **NVS Flash (`Preferences`)** ESP32.

> ⚠️ **Catatan Sinkronisasi (Wajib Tahu Bertiga!):**  
> Di dokumen laporan tertulis `LittleFS` & `PubSubClient` (rancangan awal). Pada implementasi firmware final `v0.2.0`, kami upgrade ke **`espMqttClient` (async QoS 1 non-blocking)** karena `PubSubClient` bersifat blocking dan tidak mendukung publish QoS 1 secara penuh, sementara antrean laporan menggunakan **FIFO ring buffer 50 slot (zero-heap)** dan penyimpanan permanen konfigurasi memakai **NVS Flash**. Kalau dosen bertanya detail ini, jelaskan alasannya — justru ini nilai plus karena paham *engineering trade-off*!

#### Daftar Library yang Dipakai (Wajib Tahu Jika Ditanya Dosen!)

**1. Firmware ESP32 (PlatformIO / Arduino C++17):**
- **`TinyGPSPlus` (`v1.1.0`):** Parsing kalimat NMEA dari modul GPS NEO-6M menjadi koordinat Lat/Lon, kecepatan (`km/h`), arah (*course/heading*), dan jumlah satelit.
- **`ArduinoJson` (`v7.4.3`):** Serialisasi & deserialisasi payload JSON untuk topik `/pos`, `/report`, `/status`, `/alert`, dan `/cmd`.
- **`espMqttClient` (`v1.7.3`):** Klien MQTT non-blocking (`UseInternalTask::NO`) yang berjalan di dalam FreeRTOS `Task_Net` dan mendukung **QoS 1 (`PUBACK`)** serta **LWT** tanpa memacetkan tombol/LED.
- **`Adafruit NeoPixel` (`v1.15.6`):** Mengendalikan strip 8-LED RGB **WS2812** lewat 1 pin data (`GPIO 18`) beserta pengaturan kecerahan (`40/255`).
- **`WiFi` & `Preferences` (bawaan ESP32 Arduino Core `v2.0.0`):** Koneksi Wi-Fi Station 2.4 GHz + penyimpanan permanen SSID/password Wi-Fi & IP broker MQTT di memori **NVS Flash** (bisa diubah lewat Serial CLI tanpa flash ulang).
- **`FreeRTOS` (bawaan ESP-IDF/ESP32):** Menjalankan 3 task paralel (`Task_Sensors`, `Task_Net`, `Task_UI`) + `Queue` & `Mutex` antar-task.
- **`kelana_core` (library lokal buatan tim):** Logika murni C++17 (debouncer tombol + double-click, filter hujan, heading tracker, antrean offline FIFO, resolver warna LED, Haversine & simulator polyline) yang bisa diuji dengan **`Unity`** test framework.

**2. Server Backend & Simulator (`Node.js`):**
- **`mqtt` (`v5.10.1`):** Klien MQTT untuk backend `local-server.js` dan simulator `sim.js` agar terhubung ke broker **Eclipse Mosquitto** (`port 1883`).
- **Modul Bawaan `Node.js` (`node:http`, `node:fs`, `node:path`, `node:child_process`, `fetch`):** Menjalankan web server + SSE + REST API + Spatial Engine + dual-write ke **InfluxDB v2** tanpa ketergantungan framework berat (tanpa Express).

**3. Antarmuka Web (`HTML5 / CSS3 / Vanilla JS`):**
- **`Leaflet.js` (lokal `/vendor/leaflet.js` & `leaflet.css`):** Peta interaktif real-time (marker bahaya, koridor 400 m, rute polyline, dan dukung mode peta offline).
- **`Chart.js` (lokal `/vendor/chart.umd.min.js`):** Grafik analitik distribusi kategori & tren kejadian di tab Statistik Admin.

---

### B. Konsep Dasar: Apa Itu MQTT & Apa Itu Topik?

#### 1. Apa Itu MQTT?
- **MQTT (*Message Queuing Telemetry Transport*)** adalah protokol komunikasi ringan berbasis TCP/IP yang dirancang khusus untuk **IoT** (perangkat kecil, jaringan seluler/hotspot yang kadang naik-turun, dan hemat kuota/daya).
- **Cara Kerjanya (Pola *Publish–Subscribe* lewat Broker):**
  - Berbeda dengan HTTP biasa (yang harus *request–response* satu-satu langsung ke server), di MQTT ada perantara pusat bernama **Broker** (kita pakai **Eclipse Mosquitto** di TCP Port `1883`).
  - Pengirim data cukup melakukan **`PUBLISH`** (kirim pesan ke Broker).
  - Penerima data cukup melakukan **`SUBSCRIBE`** (berlangganan ke Broker).
  - Broker otomatis meneruskan pesan dari Publisher ke semua Subscriber secara real-time dalam hitungan milidetik.

#### 2. Apa Itu Topik (*Topic*) di MQTT?
- **Topik** adalah **alamat saluran bertingkat** (mirip struktur folder komputer, dipisah tanda garis miring `/`) yang dipakai Broker untuk menyortir pesan agar sampai ke tujuan yang tepat.
- Contoh topik di KELANA: **`kelana/v1/dev/kl-0ae6d1/report`**
  - `kelana` → nama sistem/proyek.
  - `v1` → versi format protokol.
  - `dev` → kategori pengirim (perangkat lapangan).
  - `kl-0ae6d1` → ID unik perangkat ESP32 (dari MAC Address pabrik).
  - `report` → jenis pesan (laporan tombol bahaya).
- **Keunggulan Wildcard (`+`):** Server Node.js cukup subscribe ke `kelana/v1/dev/+/report`. Tanda `+` artinya "perangkat mana saja", jadi mau ada 2, 10, atau 1.000 ESP32, server langsung bisa menerima semuanya tanpa ubah kode!

### C. Arsitektur Komunikasi Lengkap (MQTT, SSE, REST, InfluxDB, Cloudflare)

```text
[2x ESP32 di Jalan]
   │  Wi-Fi / Hotspot → MQTT (Mosquitto Port 1883, QoS 1)
   ▼
[Server Pusat Node.js (Port 1880)]
   ├─► Spatial & Trust Engine (Validasi 50 m / 50° & Alert Koridor 400 m)
   ├─► Database Historis: history.jsonl + InfluxDB v2 (Time-Series)
   └─► SSE (Server-Sent Events) ──► [Portal Web Leaflet.js (Zero-Refresh)]
                                        └─► Publikasi Online: Cloudflare Tunnel (kelana.hxms.web.id)
```

**6 Topik MQTT (`kelana/v1/dev/{id}/...`):**
- **Naik (Device → Server):**
  1. `.../pos` — Posisi GPS, kecepatan, heading, status hujan (dikirim tiap **5 detik** saat bergerak > 5 km/j, atau **10 detik** saat diam).
  2. `.../report` — Laporan tombol fisik (**QoS 1**, dijamin sampai).
  3. `.../status` — Heartbeat kesehatan alat (RSSI Wi-Fi, versi FW, jumlah antrean) + **LWT (Last Will & Testament)** otomatis kirim `online: false` kalau alat mati mendadak.
- **Turun (Server → Device):**
  4. `.../alert` — Status jalur (`CLEAR`, `PENDING`, `CONFIRMED`), jenis bahaya, jarak (meter), arah belok (`KIRI`/`KANAN`), dan status 8 segmen rute (`rleds`).
  5. `.../ack` — Konfirmasi terima untuk uji latensi (RTT).
  6. `.../cmd` — Perintah remote dari Panel Admin (aktifkan `SIM_MODE`, kirim potongan rute polyline, atur kecepatan, uji LED/buzzer).

**Kenapa pakai MQTT (bukan HTTP biasa)?**
1. Paket data sangat kecil (hemat bandwidth di jaringan seluler/hotspot).
2. Mendukung **push dua arah instan** (server langsung dorong `/alert` ke ESP32 tanpa ESP32 harus *polling* terus-menerus).
3. Ada **QoS 1** (anti-hilang) dan **LWT** (otomatis tahu kalau device mati/putus mendadak).

**Kenapa Web pakai SSE (Server-Sent Events)?**  
Supaya peta di browser (Leaflet.js) langsung berubah seketika ada laporan masuk tanpa harus tekan F5 (*zero-refresh*), dan lebih sederhana/ringan daripada WebSocket karena komunikasi dashboard ke browser dominan satu arah (server → browser).

---

### D. Otak Validasi: Spatial & Trust Engine (Paling Sering Ditanya!)

1. **Validasi Multi-Pelapor (Anti-Hoax):**
   - Laporan baru kategori sama dalam jarak **≤ 50 meter** dan selisih arah **≤ 50°** digabung ke satu titik bahaya yang sama.
   - Bobot skor kepercayaan:
     - Perangkat fisik ESP32 / Simulator = **`+1.0`**
     - Bonus sensor hujan LM393 basah (untuk laporan Hujan/Genangan) = **`+0.5`**
     - Laporan manual dari Web = **`+0.5`**
   - **Skor `< 2.0`** → Status **`PENDING (50%)`** (1 pelapor).
   - **Skor `≥ 2.0`** → Status **`CONFIRMED (100%)`** (minimal 2 pelapor independen berbeda ID — 1 orang pencet berkali-kali tidak bisa menaikkan skor!).

2. **Peringatan Dini Kerucut Arah (*Cone Alerting* — Anti-Alarm Palsu):**
   - Server hanya mengirim alert jika bahaya berada:
     - Di depan pengendara dalam radius **400 meter**,
     - Masuk sudut kerucut depan **≤ 35°**,
     - Searah perjalanan (selisih arah maksimal **50°**),
     - Jarak menyamping dari sumbu jalur (*cross-track*) maksimal **75 meter**.
   - **Hasilnya:** Motor di jalur **berlawanan arah** atau di **gang/jalan sejajar sebelah** tidak kena alarm palsu!

3. **Masa Berlaku Otomatis (TTL) & Penyelesaian (`CLEAR`):**
   - Bahaya otomatis kedaluwarsa kalau tidak ada laporan baru: **Macet 20 mnt**, **Hujan 30 mnt**, **Insiden 45 mnt**, **Genangan 60 mnt**. *(Saat mode demo dipercepat 0.05× supaya efeknya terlihat).*
   - Bisa hilang lebih cepat jika ada **2 pelapor menekan tombol Hijau (`AMAN/CLEAR`)** dalam radius 450 m, atau Admin klik **Selesai**.

4. **Privasi (*Privacy by Design*):**
   - Di **Portal Publik**, lokasi GPS individu pengendara **disembunyikan**! Publik hanya melihat titik bahaya dan rekap jumlah laporan per kecamatan di Surabaya.
   - Lokasi unit hanya tampil di **Panel Admin** (khusus operasional/demo).

---

## 5. Panduan Demo Live (Step-by-Step + Plan B)

### Cara Menyalakan Sistem Lokal
```powershell
cd "e:\01_KULIAH_TRI\SEMESTER 3\PBL\kelana-web"
powershell -ExecutionPolicy Bypass -File .\start-local.ps1
```
- Buka browser: `http://localhost:1880/` (atau online `https://kelana.hxms.web.id` jika server cloud aktif).
- Login Admin: **`admin`** / **`kelana2026`**.
- Pastikan kedua ESP32 sudah tersambung ke hotspot/Wi-Fi yang sama dengan laptop (LED bukan ungu kedip).

### Skenario Demo Ideal (3–4 Menit — Padat & Meyakinkan)
1. **Buka Portal Publik:** Tunjukkan peta real-time, filter kategori (Insiden/Macet/Genangan/Hujan), dan tekankan bahwa lokasi pengendara tidak ditampilkan demi privasi.
2. **Masuk Admin → Buka Kartu Melayang `Perangkat`:** Tunjukkan 2 ESP32 fisik status `Online` dengan ID unik (`kl-xxxxxx`) dan sinyal Wi-Fi.
3. **Jalankan Simulasi Rute:** Aktifkan `SIM_MODE` pada ESP32 fisik (bisa lewat tahan tombol Hitam 3 detik atau klik `SIM On` + `Spawn` di kartu Perangkat). Tunjukkan ikon bergerak presisi mengikuti jalan di peta.
4. **Demo Anti-Hoax (PENDING → CONFIRMED):**
   - **Unit ESP32 #1 (dipegang Sean / Dehan)** tekan tombol **Merah (Insiden)** → di web muncul marker status `PENDING (50%)`.
   - **Unit ESP32 #2 (dipegang Uril / Andy)** tekan tombol **Merah (Insiden)** di dekat posisi tersebut → status naik jadi `CONFIRMED (100%)`!
5. **Demo Peringatan Dini & Mute:**
   - Saat unit mendekati radius 400 m dari titik bahaya → **8-LED berkedip cepat warna merah + buzzer bunyi**.
   - Tekan **SW6 Hitam** 1x → buzzer diam (LED flash ungu), lampu tetap berkedip sebagai pengingat visual.
6. **Demo Sensor Hujan:**
   - Tempelkan tisu basah / tetes air ke pelat sensor hujan selama 3 detik → status hujan terbaca otomatis di payload & dashboard.
7. **Demo Penyelesaian (`CLEAR`):**
   - Tekan tombol **Hijau (SW5)** atau klik **Selesai** di Admin → marker hilang, 8-LED kembali **Hijau Stabil**.

### Plan B (Kalau Ada Kendala Saat Demo!)
- **GPS tidak dapat sinyal di dalam ruangan?** → Wajar! GPS butuh pandangan langit terbuka. Gunakan **`SIM_MODE`** (tahan SW6 Hitam 3 detik, atau klik `SIM On` di kartu Perangkat) — justru ini alasan kita bikin `SIM_MODE`!
- **Wi-Fi kampus memblokir port MQTT 1883?** → Langsung pakai **Hotspot HP** yang sudah dikonfigurasi untuk laptop + 2 ESP32.
- **Peta tidak muncul karena tidak ada internet?** → Tenang! Sistem sudah punya **cache tile peta lokal** Surabaya untuk mode offline.

---

## 6. Bank 20 Pertanyaan Personal Dosen & Kunci Jawabannya

Pelajari **inti jawabannya**, lalu ucapkan dengan gaya bahasa masing-masing!

### A. Tentang Konsep, Masalah & Privasi
1. **Kenapa tidak pakai Google Maps atau Waze saja?**  
   *Jawab:* Google Maps/Waze mewajibkan pengendara motor menatap dan menyentuh layar HP (berbahaya & tidak praktis saat hujan). KELANA bekerja **tanpa layar** (tombol taktil + LED + buzzer), bisa mendeteksi hujan otomatis, dan dirancang khusus menampilkan penyebab hambatan secara real-time.
2. **Kan sudah ada SITS CCTV Surabaya dan Suara Surabaya, apa bedanya?**  
   *Jawab:* Menurut studi Sahira & Megawati (2022), dari ~600 CCTV SITS ada 10–20 yang mati tiap hari, hanya di persimpangan besar, khusus Android, dan sekarang aplikasinya sering *force close*. Sedangkan Radio Suara Surabaya memang sangat detail melaporkan ruas jalan, tetapi sebagai siaran radio kurang praktis bagi **pengendara motor** untuk mendengarkan maupun melapor (berbeda dengan mobil/roda 4 yang lebih leluasa). KELANA melengkapi celah itu khusus untuk pengendara motor lewat tombol fisik dan peringatan LED/buzzer searah.
3. **Bukannya mengirim GPS terus-menerus melanggar privasi pengguna (bisa dilacak)?**  
   *Jawab:* Kami menerapkan ***privacy by design***. Di Portal Publik, koordinat individu pengendara sama sekali tidak ditampilkan — publik hanya melihat lokasi kejadian bahaya. Di sisi server, koordinat kendaraan hanya dipakai sementara di memori (RAM) untuk menghitung apakah ada bahaya 400 m di depannya, tidak dibagikan ke pengguna lain.
4. **Apakah aman memencet tombol sambil naik motor?**  
   *Jawab:* Jauh lebih aman dibanding membuka HP karena memakai **6 tombol fisik besar (12×12 mm) berbeda warna dan urutan tetap** (seperti klakson/sein motor, bisa ditekan tanpa menatap). Selain itu, di firmware sudah ada fitur `BUTTON_MAX_SPEED_KMH` dan `TAG_WHILE_MOVING` yang bisa diaktifkan untuk menandai lokasi saat melaju lalu baru dikirim saat berhenti.

### B. Tentang Hardware & Elektronika
5. **Kenapa sensor hujan dipasang di GPIO 34, bukan pin lain sembarang?**  
   *Jawab:* Di ESP32, **ADC2 bentrok dengan Wi-Fi**. Karena Wi-Fi kita aktif terus, pembacaan analog sensor hujan wajib menggunakan pin **ADC1**, salah satunya GPIO 34.
6. **Kenapa pakai kapasitor 470 µF di PCB dan apa itu LM393?**  
   *Jawab:* **Kapasitor 470 µF** dipasang paralel di jalur `5V–GND` sebagai penyangga arus (*bulk/decoupling capacitor*) dan filter riak tegangan supaya ESP32 tidak *brownout* (restart sendiri) saat Wi-Fi TX + 8-LED WS2812 + buzzer menarik arus mendadak bersamaan. Sedangkan **LM393** adalah IC komparator tegangan pada modul sensor hujan; kita membaca pin analognya (`AO`) lewat ADC ESP32 agar ambang basah (`< 2800`) dan filter anti-cipratan 3 detik bisa dikontrol presisi di firmware.
7. **Kenapa pakai LED WS2812 (addressable), bukan LED biasa 3 warna?**  
   *Jawab:* WS2812 hanya butuh **1 pin GPIO (GPIO 18)** untuk mengendalikan **8 LED dengan warna berbeda-beda sekaligus** (bisa menampilkan 8 segmen rute dan indikator belok kiri/kanan). Kalau pakai LED biasa butuh banyak pin dan resistor.
8. **Kenapa brightness LED dibatasi 40 dari 255?**  
   *Jawab:* Supaya nyaman di mata pengendara/demo (tidak menyilaukan, ~16% kecerahan sudah sangat kontras) sekaligus menekan konsumsi arus agar aman ditenagai Power Bank USB 5V tanpa tegangan jatuh (*voltage drop*).
9. **Kenapa GPS NEO-6M dipasang di GPIO 16 & 17?**  
   *Jawab:* Itu adalah jalur **Hardware UART2** ESP32 (9600 bps), sehingga terpisah dari UART0 yang dipakai untuk flashing dan debugging Serial USB ke komputer.
10. **Bagaimana kalau sensor hujan kena cipratan air genangan, apa langsung dianggap hujan?**  
    *Jawab:* Tidak. Firmware mengambil rata-rata **8 sampel ADC** dengan syarat sebaran stabil (`spread < 400`), ambang `< 2800`, dan kondisi basah harus bertahan minimal **3 detik berturut-turut** baru dikonfirmasi hujan.
11. **Kenapa dayanya masih pakai Power Bank? Kalau di motor beneran gimana?**  
    *Jawab:* Untuk purwarupa demo di dalam ruangan, power bank USB 5V paling praktis dan aman. Pada implementasi di motor sungguhan, daya cukup diambil dari aki 12V motor diturunkan ke 5V pakai modul *buck converter* (seperti charger HP motor).

### C. Tentang Firmware, Jaringan & Server
12. **Apa yang terjadi kalau di tengah jalan koneksi Wi-Fi / hotspot putus?**  
    *Jawab:* LED otomatis berkedip **ungu** sebagai tanda offline. Kalau pengendara tetap menekan tombol laporan, data tidak hilang — disimpan di **antrean offline FIFO (hingga 50 laporan)**. Begitu koneksi pulih, ESP32 reconnect otomatis (*exponential backoff*) dan langsung menguras antrean ke server dengan **MQTT QoS 1**.
13. **Bagaimana server tahu kalau ESP32 mati mendadak (kehabisan baterai)?**  
    *Jawab:* Menggunakan fitur **LWT (Last Will and Testament)** pada protokol MQTT. Saat koneksi putus tanpa pamit (melewati *keep-alive* 15 detik), broker Mosquitto otomatis mem-publish status `online: false` ke server.
14. **Kenapa pakai FreeRTOS 3 Task di ESP32, tidak pakai `loop()` biasa?**  
    *Jawab:* Supaya proses jaringan (`Task_Net`), pembacaan sensor/tombol (`Task_Sensors`), dan animasi LED/buzzer (`Task_UI`) berjalan independen. Kalau Wi-Fi sedang putus dan mencoba reconnect, tombol tetap responsif dan LED tidak macet.
15. **Kalau nanti ada 2 atau 10 ESP32 memakai firmware yang sama, apakah ID-nya bentrok?**  
    *Jawab:* Tidak bentrok. Firmware membaca **3 byte terakhir MAC Address pabrik** tiap chip ESP32 dan menjadikannya ID unik otomatis (`kl-xxxxxx`). Jadi satu file firmware bisa di-flash ke banyak unit tanpa ubah kode.
16. **Kenapa pakai Node.js untuk backend, bukan Node-RED?**  
    *Jawab:* Awalnya kami mempertimbangkan Node-RED, tetapi kami memilih **Node.js murni** karena logika komputasi spasial (*Haversine*, *cross-track*, *heading cone*, *sliding-window polyline* OSRM), SSE real-time, dan integrasi InfluxDB jauh lebih cepat, ringan, stabil, serta mudah dikelola lewat Git.
17. **Apa fungsi InfluxDB v2 di sistem ini?**  
    *Jawab:* Menyimpan data riwayat insiden berbasis waktu (*time-series database*) untuk analisis tren kemacetan/genangan berdasarkan jam dan wilayah (kecamatan).

### D. Tentang Algoritma & Pertanyaan Kritis / Jebakan
18. **Bagaimana mencegah orang iseng (hoax) pencet tombol berkali-kali?**  
    *Jawab:* Satu perangkat maksimal hanya menyumbang skor `+1.0` (`PENDING 50%`) meskipun tombol ditekan berkali-kali. Untuk naik ke `CONFIRMED (100%)` (skor `≥ 2.0`), wajib ada **pelapor kedua dengan Device ID berbeda** dalam radius 50 m dan arah sama (≤ 50°).
19. **Kalau bahaya ada di jalur seberang (berlawanan arah), apakah saya ikut kena alarm?**  
    *Jawab:* Tidak. Server memfilter dengan **toleransi arah maksimal 50°** dan jarak menyamping (*cross-track*) **maksimal 75 m**. Kendaraan berlawanan arah (selisih ~180°) otomatis diabaikan.
20. **Bagaimana kalau macet atau banjirnya panjang (misalnya 2 km), bukan cuma 1 titik?**  
    *Jawab:* Untuk purwarupa demo saat ini menggunakan titik + koridor peringatan 400 m. Sebagai pengembangan, sistem dirancang memakai **Hybrid Chain-Clustering** — laporan berdekatan di ruas jalan yang sama otomatis dirangkai menjadi poligon/segmen ruas terdampak, didukung opsi penandaan ruas oleh Admin/Dinas terkait.
21. **Kenapa harus pakai tethering hotspot HP? Repot kalau dipakai harian.**  
    *Jawab:* Benar, itu menjadi batasan purwarupa saat ini untuk menekan biaya (total 2 unit hanya Rp 384 ribu). Di Bab V Saran Pengembangan, solusi produk finalnya adalah menambahkan **modul GSM/LTE mandiri (seperti SIM7600)** sehingga alat terhubung internet otomatis tanpa HP.

---

## 7. Agenda Sesi Product Knowledge Siang Ini (Target 45–60 Menit)

Supaya briefing siang nanti efektif (tidak cuma Adam yang ngomong terus teman-teman angguk-angguk), ikuti 4 sesi ini bersama **Uril & Sean** (plus **Andy & Dehan** jika hadir):

1. **Sesi 1 — Gambaran Besar (10 menit):**  
   Adam jelaskan alur dari tombol → ESP32 → MQTT (Broker + Topik) → Node.js → Web → LED/Buzzer di kertas/papan. Setelah itu, minta **Uril** dan **Sean** mengulang alur tersebut dalam 30 detik dengan bahasa sendiri.
2. **Sesi 2 — Bedah Alat Fisik Langsung (15 menit):**  
   Serahkan 2 unit ESP32 ke teman-teman. Minta mereka menunjuk langsung: mana ESP32, GPS NEO-6M, modul komparator LM393, kapasitor 470 µF, fungsi tombol SW1–SW6, dan arti warna LED saat dinyalakan.
3. **Sesi 3 — Latihan Demo Langsung (15 menit):**  
   Nyalakan `start-local.ps1`. Jangan Adam yang pegang semua — **Uril pegang ESP32 #1, Sean pegang ESP32 #2** (atau bergantian dengan Andy/Dehan jika hadir). Latihan skenario: nyalakan SIM, pencet Insiden (PENDING → CONFIRMED), tes Mute, tes Sensor Hujan, tes Clear.
4. **Sesi 4 — Simulasi Tembak Pertanyaan Dosen (15 menit):**  
   Adam berperan jadi Bu Norma & Pak Febby. Lempar acak **12 pertanyaan wajib** di bawah ini ke tiap anggota **tanpa melihat contekan**:

### Checklist Mini-Quiz Wajib Lulus (Semua Presenter)
- [ ] Apa bedanya KELANA dengan Google Maps, Radio Suara Surabaya (bagi roda 2), dan SITS CCTV Surabaya?
- [ ] Berapa total biaya RAB untuk 2 unit? (~Rp 384.057 / ~Rp 192 ribu per unit).
- [ ] Apa itu **LM393** dan kenapa sensor hujan harus dicolok ke `GPIO 34` (ADC1)?
- [ ] Apa fungsi **kapasitor 470 µF** di PCB KELANA?
- [ ] Apa itu **MQTT**, siapa Brokernya, dan apa maksud **Topik** (`kelana/v1/dev/{id}/report`)?
- [ ] Apa fungsi tombol Merah, Kuning, Biru, Putih, Hijau, dan Hitam?
- [ ] Kalau LED kedip **ungu**, **biru jalan**, dan **merah cepat**, artinya apa masing-masing?
- [ ] Gimana cara sistem mencegah berita hoax dari 1 orang iseng?
- [ ] Gimana cara sistem mencegah motor arah berlawanan kena alarm palsu?
- [ ] Kalau internet/Wi-Fi putus di tengah jalan, laporan tombolnya hilang atau tidak?
- [ ] Kenapa pakai protokol MQTT (QoS 1 & LWT), bukan HTTP biasa?
- [ ] Apakah lokasi GPS pengguna bisa dilacak orang lain di web publik?
