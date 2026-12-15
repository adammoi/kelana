# Spesifikasi Lengkap Algoritma — Proyek KELANA

> **Referensi Kode Aktual:** Dokumen ini merangkum seluruh algoritma matematika, spasial, pemrosesan sinyal sensor, hingga keandalan jaringan yang berjalan di **Backend (`server/local-server.js`)** dan **Firmware Edge ESP32 v0.3.0 (`firmware/lib/kelana_core/kelana_core.h`, `src/task_sensors.cpp`, `src/task_net.cpp`)**.

---

## 1. Geodesic Distance, Azimuth & Circular Angle Difference

Dipakai identik baik di Node.js (`haversineM`, `bearingDeg`, `angleDiff`) maupun di C++ ESP32 (`kelana::haversineM`, `kelana::bearingDeg`, `kelana::normalizeDeg`).

### a. Rumus Haversine (Jarak Permukaan Bumi)
Mengukur jarak busur terpendek antar dua koordinat $(\phi_1, \lambda_1)$ dan $(\phi_2, \lambda_2)$ pada jari-jari rata-rata bumi $R = 6.371.000\text{ m}$:
$$a = \sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta\lambda}{2}\right)$$
$$d = 2R \cdot \operatorname{atan2}\left(\sqrt{a},\,\sqrt{1-a}\right)$$
Kompleksitas waktu: $O(1)$ per pasangan titik.

### b. Forward Bearing (Azimuth Arah Perjalanan)
Menghitung sudut kompas $0^\circ\text{–}360^\circ$ ($0^\circ = \text{Utara}$, $90^\circ = \text{Timur}$, $180^\circ = \text{Selatan}$, $270^\circ = \text{Barat}$):
$$y = \sin(\Delta\lambda)\cos(\phi_2), \quad x = \cos(\phi_1)\sin(\phi_2) - \sin(\phi_1)\cos(\phi_2)\cos(\Delta\lambda)$$
$$\theta = \left(\operatorname{atan2}(y, x) \cdot \frac{180}{\pi} + 360\right) \bmod 360$$

### c. Selisih Sudut Melingkar (`angleDiff`)
Agar transisi sudut $359^\circ \leftrightarrow 1^\circ$ terbaca selisih $2^\circ$ (bukan $358^\circ$), digunakan pembungkusan modulo simetris pada rentang $[0^\circ, 180^\circ]$:
$$\Delta\theta(a, b) = \left| ((b - a + 540) \bmod 360) - 180 \right|$$

---

## 2. Spatial-Directional Clustering, Running Centroid & Anti-Hoax Trust Scoring

Dijalankan oleh `handleReport()` (`server/local-server.js`) setiap kali laporan tombol fisik (`SW1–SW5`), auto-report hujan `LM393`, simulator, atau `+ Lapor` Admin diterima.

### a. Pencarian Klaster Spasial-Arah (`mergeRadiusM = 50 m`, `sameDirTolDeg = 50°`)
Laporan aktif non-`CLEAR` dicocokkan terhadap seluruh hazard yang belum `RESOLVED`/`EXPIRED`:
1. **Tipe harus sama:** `h.type === incoming.type`.
2. **Kedekatan jarak:** `haversineM(lat, lon, h.lat, h.lon) <= 50 m`.
3. **Kesesuaian arah:** jika keduanya punya `heading` valid, `angleDiff(hdg, h.hdg) <= 50°` (mencegah laporan macet di jalur arah Selatan tergabung ke laporan di jalur seberang arah Utara).

### b. Deduplikasi Pelapor & Running Mean Centroid
- Setiap klaster menyimpan `voters = new Set()`.
- Bila `devId` **belum ada** di `voters`:
  - `devId` ditambahkan; jumlah voter $n = |\text{voters}|$.
  - Koordinat klaster diperbarui menggunakan **Running Mean Centroid** (kompleksitas $O(1)$, tanpa menyimpan seluruh riwayat koordinat):
    $$\text{lat}_n = \frac{\text{lat}_{n-1}\cdot(n - 1) + \text{lat}_{\text{baru}}}{n}, \quad \text{lon}_n = \frac{\text{lon}_{n-1}\cdot(n - 1) + \text{lon}_{\text{baru}}}{n}$$
- Jika `devId` yang **sama** menekan tombol berkali-kali, skornya **tidak bertambah** (kebal spam 1 pengguna).

### c. Pembobotan Skor Kepercayaan (`confirmThreshold = 2.0`)
$$\text{Skor Tambahan} = w_{\text{sumber}} + w_{\text{rainBonus}}$$
- `w_device = +1.0` (ESP32 fisik) · `w_sim = +1.0` (unit simulator) · `w_web = +0.5` (input manual `+ Lapor` Admin).
- `w_rainBonus = +0.5` jika `rain == true` dan tipe laporan adalah `HUJAN` atau `GENANGAN`.
- **Hasil Status:**
  - $\text{score} < 2.0 \implies$ **`PENDING` (`50%`)** — contoh: 1 unit tekan tombol biasa (`1.0`) atau 1 unit kena hujan otomatis `LM393` (`1.5`).
  - $\text{score} \ge 2.0 \implies$ **`CONFIRMED` (`100%`)** — wajib minimal **2 Device ID independen** (kecuali Admin klik `Konfirmasi` manual).

### d. Konsensus Penyelesaian `CLEAR` (SW5 Hijau)
Untuk mencocokkan bahaya di depan saat pengendara menekan tombol **SW5 Hijau (`CLEAR`)**:
- Bahaya cocok jika `h.hid === activeAlertHid` **atau** `haversineM(lat, lon, h.lat, h.lon) <= 450 m` (`max(clearRadiusM, nearRadiusM)`).
- Setiap unit unik ditambahkan ke `h.clearVoters = new Set()`:
  - Jika hazard berstatus **`CONFIRMED`**, syarat selesai **`neededClearVotes = 2`** (unit ke-1 menampilkan `Clear 1/2 unit`, unit ke-2 baru mengubah hazard ke `RESOLVED`).
  - Jika hazard berstatus **`PENDING`**, syarat selesai cukup **`neededClearVotes = 1`**.

---

## 3. Orthogonal Polyline Projection & 8-Segment Route Mapping (`Mode ROUTE`)

Ketika pengendara mengikuti rute aktif (`activeRouteId`), `evaluateAlertForDevice()` menghitung proyeksi ortogonal posisi unit ke segmen garis polyline ($[P_{i-1}, P_i]$) lewat `projectOntoPolyline()`.

### a. Proyeksi Bidang Singgung Lokal (*Local Tangent-Plane Projection*)
Untuk jarak lokal perkotaan ($\le 20\text{ km}$), koordinat derajat dikonversi ke meter lokal dengan faktor skala bujur $\cos(\phi)$:
$$d_x = (\lambda_2 - \lambda_1)\cdot 111320 \cdot \cos(\phi), \quad d_y = (\phi_2 - \phi_1)\cdot 111320$$
$$p_x = (\lambda - \lambda_1)\cdot 111320 \cdot \cos(\phi), \quad p_y = (\phi - \phi_1)\cdot 111320$$
Parameter proyeksi ternormalisasi pada segmen ke-$i$:
$$t = \operatorname{clamp}\!\left(\frac{p_x d_x + p_y d_y}{d_x^2 + d_y^2},\; 0,\; 1\right)$$
Titik terdekat pada ruas dipilih berdasarkan jarak menyamping minimum `crossM` ($\min_i d_{\text{Haversine}}(P, P_{\text{proj}, i})$), menghasilkan jarak sepanjang rute `distAlongM`, `totalM`, dan arah segmen `segHdg`.

### b. Syarat Masuk Mode `ROUTE` vs `FREE`
Pengendara masuk ke **Mode `ROUTE`** jika dan hanya jika:
$$\text{crossM}_{\text{dev}} \le 120\text{ m} \quad \land \quad (\text{last\_hdg} = \text{null} \;\lor\; \Delta\theta(\text{last\_hdg}, \text{segHdg}) \le 75^\circ)$$
- Kendaraan yang berjalan di **arah berlawanan** ($\Delta\theta \approx 180^\circ > 75^\circ$) otomatis **gagal** syarat `ROUTE` dan jatuh ke **Mode `FREE`**.

### c. Pemetaan 8-LED Segmen Rute (`rleds`) & `dev_seg`
Panjang rute dibagi rata menjadi 8 segmen:
$$\text{seg}(d) = \operatorname{clamp}\!\left(\left\lfloor \frac{d}{L_{\text{total}}} \cdot 8 \right\rfloor + 1,\; 1,\; 8\right)$$
- Setiap hazard yang dekat dengan rute ($\text{crossM}_{\text{haz}} \le 85\text{ m}$) dipetakan ke segmennya. Bila beberapa hazard berada di satu segmen, dipakai prioritas keparahan **`HALANGAN (4) > MACET (3) > GENANGAN (2) > HUJAN (1) > CLEAR (0)`**, di-encode menjadi string 8 karakter `rleds` (`.`, `R`, `G`, `M`, `H`).
- Hanya hazard dengan jarak di depan **`aheadM = distAlongM_haz - distAlongM_dev >= -20 m`** dan **`aheadM <= maxR`** (`400 m` dekat / `earlyRadiusM` dini) yang memicu buzzer/alert aktif; bahaya yang sudah lewat di belakang (`aheadM < -20 m`) otomatis berhenti membunyikan buzzer.

### d. Indikasi Belok Bertanda (`computeSignedTurn`)
Selisih arah unit terhadap segmen jalan tempat bahaya berada:
$$\delta = ((h_{\text{seg}} - h_{\text{cur}} + 540) \bmod 360) - 180$$
- $\delta > +28^\circ \implies$ **`KANAN`** (LED `5–8` kedip) · $\delta < -28^\circ \implies$ **`KIRI`** (LED `1–4` kedip) · lainnya **`LURUS`** (semua LED `1–8` kedip).

---

## 4. Directional Cone + Cross-Track Filtering (`Mode FREE`)

Jika pengendara berada di luar rute aktif atau melaju di **arah berlawanan**, server memakai **4 lapis penyaringan arah** agar alarm hanya berbunyi bila relevan:

1. **Radius Jarak:** $d_{\text{Haversine}} \le R_{\max}$ (`400 m` standar, atau `650 m` pada mode 2-Zona Dini untuk `MACET`/`GENANGAN`/`HUJAN`).
2. **Toleransi Arah Perjalanan:** $\Delta\theta(\text{hdg}_{\text{dev}}, \text{hdg}_{\text{haz}}) \le 50^\circ$ (`sameDirTolDeg`).
3. **Kerucut Pandang Depan (*Forward Cone*):** azimuth $\text{brg}$ dari pengendara menuju bahaya harus masuk sudut kerucut $\Delta\theta(\text{hdg}_{\text{dev}}, \text{brg}) \le 35^\circ$ (zona dekat) atau $\le 25^\circ$ (zona dini).
4. **Cross-Track Corridor (Anti Gang/Jalan Sejajar):**
   $$d_{\perp} = d \cdot \sin\!\left(\Delta\theta(\text{brg}, \text{hdg}_{\text{haz}}) \cdot \frac{\pi}{180}\right) \le 75\text{ m}$$

**Contoh Matematis Searah vs Lawan Arah:**
- Hazard berada $240\text{ m}$ ke Selatan ($\text{hdg}_{\text{haz}} = 180^\circ$):
  - **Unit #1 (Searah, di belakang menghadap $184^\circ$):** $\Delta\theta = 4^\circ \le 50^\circ$, $\text{brg} \approx 180^\circ$ (di kerucut depan $35^\circ$), $d_\perp \approx 16\text{ m} \le 75\text{ m}$ $\implies$ **`CONFIRMED ALERT 5 Hz`**.
  - **Unit #2 (Lawan Arah, menghadap Utara $344^\circ$):** $\Delta\theta = |344^\circ - 180^\circ| = 164^\circ > 50^\circ$ $\implies$ langsung ditolak di Lapis #2 dan menerima **`CLEAR` (8-LED Hijau Stabil)**.

---

## 5. Kompresi Polyline & Sliding Window 3,8 km ke ESP32

Memori paket JSON MQTT di ESP32 dibatasi `sRxBuf = 1024 byte` dan `SIM_MAX_POINTS = 25` titik. Untuk rute panjang (misal $20\text{ km}$ Sambikerep–PENS dengan ratusan koordinat), server memakai kombinasi dua algoritma (`local-server.js` baris `695–794`):

1. **`slicePolylineWindow(pts, startM, 3800)` (Jendela Geser 3,8 km):** memotong segmen rute mulai posisi unit hingga $+3.800\text{ m}$ ke depan dengan interpolasi linear di ujung potongan.
2. **`simplifyPolylineMax(slicePts, 22)` (Iterative Max-Perpendicular Deviation Selection — varian Douglas-Peucker berbujet tetap):**
   - Selalu mengunci titik awal dan titik akhir segmen (`keep = {0, N-1}`).
   - Pada tiap iterasi selama $| \text{keep} | < 22$, mencari titik antara $P_k$ dengan deviasi tegak lurus `perpDistM(P_k, P_{i_0}, P_{i_1})` **terbesar** di seluruh sub-interval, dan menghentikannya lebih awal jika deviasi maksimal $< 1,5\text{ m}$.
   - Menjamin **tikungan tajam $90^\circ$ tetap presisi** tanpa melebihi batas paket 22 titik (`< 700 byte` JSON).
3. **`maybeAdvancePhysicalWindow()`:** saat jarak tersisa di jendela kurang dari $300\text{ m}$ (`distAlongM >= windowEndM - 300`, jeda minimal 4 detik), server otomatis mendorong potongan jendela berikutnya via `/cmd`.

---

## 6. TTL Auto-Expiration & Sweeper

Setiap hazard memiliki `expires_at = now + max(15.000 ms, ttlMin * 60.000 * ttlScale)`:
- **Macet:** `20 menit` · **Hujan:** `30 menit` · **Halangan/Insiden:** `45 menit` · **Genangan:** `60 menit`.
- Setiap report gabungan baru me-refresh `expires_at`.
- Timer background setiap **`5.000 ms`** menyapu hazard yang melewati `expires_at` menjadi `EXPIRED`.
- Pada preset/demo pameran, `ttlScale = 0.05` membuat masa berlaku tampil cepat (~`45–180 detik`).

---

## 7. Edge Signal Processing pada Firmware ESP32 (`kelana_core.h`, `task_sensors.cpp`)

### a. `ButtonDebouncer` Multi-Gestur (`30 ms`)
- Membaca logika *active-low* (`INPUT_PULLUP`) pada 6 tombol:
  - **SW1–SW5 (Laporan):** mode *edge-on-press* (`emitOnRelease = false`) — begitu stabil rendah selama `30 ms`, langsung kirim `PRESSED` tanpa menunggu tombol dilepas agar respons cepat saat berkendara.
  - **SW6 Hitam (Multi-fungsi):** mode `emitOnRelease = true`:
    - Tekan tahan $\ge 3.000\text{ ms} \implies$ `LONG_HOLD` (**Toggle `SIM_MODE`**).
    - 2x rilis singkat selisih $\le 380\text{ ms} \implies$ `DOUBLE_CLICK` (**Soft Standby OFF/ON**).
    - 1x rilis singkat tanpa klik kedua setelah $380\text{ ms} \implies$ `SHORT_RELEASE` (**Mute/Unmute buzzer**).

### b. `RainTracker` Anti-Cipratan & Auto-Report `LM393`
1. Setiap `250 ms`, `readRainAdc()` mengambil **`RAIN_SAMPLES = 8`** sampel ADC 12-bit (`0–4095`, jeda `150 µs` per sampel) pada `GPIO 34` (ADC1), lalu menghitung rata-rata `adcAvg` dan rentang noise `spread = max - min`.
2. **Validasi Noise:** pembacaan dianggap sah hanya jika **`spread < 800`** (`RAIN_ADC_MAX_SPREAD`) dan **`adcAvg < 2800`** (`RAIN_ADC_THRESHOLD`).
3. **Hold Filter (`RAIN_HOLD_MS = 3.000 ms`):** kondisi basah stabil harus bertahan minimal `3 detik` berturut-turut sebelum `snap.rain = true` (cipratan sesaat langsung me-reset timer).
4. **Edge-Trigger Auto-Report + Cooldown:** transisi Kering → Basah menandai `gRainAutoPending = true`. Begitu `snap.fix == true` (GPS atau `SIM_MODE`), firmware otomatis mengirim `ReportType::HUJAN` (`rain: true`) ke antrean MQTT dengan cooldown **`60.000 ms`** (cooldown langsung di-reset jika sensor mengering lalu basah lagi saat demo).

### c. `HeadingTracker` (Penstabil Arah GPS)
- GPS sering mengacak sudut kompas saat kendaraan berhenti (`0–3 km/j`). Firmware hanya menerima sudut `course` sebagai arah sah jika **`fix == true` dan `spd >= 7.0 km/j`** (`HEADING_VALID_MIN_SPEED_KMH`), dan menyimpannya maksimal **`120 detik`** (`HEADING_MAX_AGE_S`) saat berhenti di lampu merah. Di bawah `7 km/j`, server menganggap kendaraan diam (`last_hdg = null`) agar tidak salah menyaring arah.

---

## 8. Algoritma Keandalan Jaringan, Memori & Sinkronisasi NVS (`task_net.cpp`)

1. **`OfflineReportQueue` (Circular Ring Buffer `50` Slot, Zero-Heap):**
   - Menyimpan hingga `50` objek `ReportItem` di array statis. Jika penuh saat offline sangat lama, entry tertua digeser (`dropped++`) agar RAM FreeRTOS tidak pernah bocor/fragmentasi.
   - Bekerja berpasangan dengan **MQTT QoS 1**: item paling depan (`peek()`) hanya di-`pop()` setelah broker membalas `PUBACK` dengan `packetId` cocok. Jika `PUBACK` timeout $> 10.000\text{ ms}$ atau disconnect terjadi, semua item ditandai `queued = true` untuk kirim ulang otomatis.
2. **`HidMemory` (Once-Per-Hazard Buzzer + Mute Memory, 8 Slot):**
   - Menyimpan 8 ID bahaya (`hid`) terakhir di buffer melingkar sehingga buzzer utama/ringkas berbunyi terukur per insiden dan tidak berisik berulang bila user menekan `Mute` (SW6) untuk `hid` tersebut.
3. **Exponential Backoff Wi-Fi & MQTT (`1 s → 30 s`):**
   - Setiap kegagalan koneksi menggandakan jeda tunggu: $1\text{ s} \to 2\text{ s} \to 4\text{ s} \to 8\text{ s} \to 16\text{ s} \to 30\text{ s}$ (maks), mencegah banjir permintaan koneksi yang memakan CPU & baterai.
4. **Auto-Setup AP Fallback (`20 s` / `15 s`):**
   - Wi-Fi gagal terhubung $\ge 20.000\text{ ms} \implies$ aktifkan AP konfigurasi `KELANA-<id>` (`192.168.4.1`, mode `AP+STA`). Setelah Wi-Fi Station terhubung stabil $\ge 15.000\text{ ms}$, AP dimatikan otomatis.
5. **Sinkronisasi NVS Otomatis (`FNV-1a` 32-bit Hash):**
   - Firmware menghitung hash FNV-1a (offset `2166136261UL`, prime `16777619UL`) atas `(WIFI_SSID, WIFI_PASS, MQTT_HOST)` saat kompilasi dan membandingkannya dengan kunci `sec_h` di NVS Flash. Jika berbeda (misal `secrets.h` diperbarui lalu di-flash), nilai NVS lama langsung ditimpa; namun perubahan lewat Web Console/Serial CLI tetap tersimpan persisten selama hash build sama.

---

## 9. Ringkasan Cepat Parameter Kunci (Contekan Tanya Jawab)

| Algoritma | Parameter Kunci | Kompleksitas | Tujuan Utama |
| :--- | :--- | :---: | :--- |
| Klaster & Anti-Hoax | `50 m`, `50°`, skor `≥ 2.0`, `Set(voters)` | $O(H)$ | Tolak spam 1 orang, butuh 2 unit independen |
| Konsensus `CLEAR` | `2/2` (`CONFIRMED`), `1/1` (`PENDING`), `450 m` | $O(H)$ | Cegah 1 pihak menghapus peringatan valid |
| Mode `ROUTE` (`rleds`) | `crossM ≤ 120 m`, `≤ 75°`, `aheadM ≥ -20 m` | $O(N_{\text{pts}} \cdot H)$ | Peta 8-LED rute + supresi hazard terlewati |
| Mode `FREE` Cone | `400 m`, arah `≤ 50°`, kerucut `35°`, $d_\perp \le 75\text{ m}$ | $O(H)$ | Nol alarm palsu di jalur seberang / gang sejajar |
| Kompresi Rute | `3.800 m` window, maks `22` titik, deviasi `1,5 m` | $O(N_{\text{pts}} \cdot 22)$ | Muat dalam payload MQTT ESP32 `< 1 KB` |
| Rain Filter `LM393` | `8` sampel, `spread < 800`, `< 2800`, `3 dtk` | $O(1)$ | Tolak cipratan air genangan sesaat |
| Antrean Offline | Circular FIFO `50` slot + QoS 1 `PUBACK` | $O(1)$ push/pop | Zero packet loss tanpa fragmentasi heap |
