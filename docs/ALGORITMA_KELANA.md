# Penjelasan Sederhana Algoritma KELANA

> **Cara pakai dokumen ini:** Setiap bagian menjelaskan *apa yang dilakukan algoritma dengan bahasa sehari-hari* supaya gampang diucapkan ke dosen. Angka pasti dan nama fungsinya tetap dicantumkan jika dosen menanyakan detail teknis.

---

## 1. Hitung Jarak & Arah Jalan (`haversineM`, `bearingDeg`, `angleDiff`)
- **Intinya:** Mengukur **seberapa jauh** motor dari lokasi masalah dan **menghadap ke mana**.
- **Kenapa tidak pakai pengurangan sudut biasa?** Kalau motor mengarah ke `359°` dan bahaya ada di `1°` (sama-sama ke Utara), pengurangan biasa mengira bedanya `358°`. Algoritma `angleDiff` membungkus sudutnya agar langsung terbaca berselisih **`2°`** (rentang `0°–180°`).
- **Catatan teknis:** Jarak dihitung dengan **rumus Haversine** (memperhitungkan lengkung bumi $R = 6.371.000\text{ m}$) dari `lat/lon`, bukan garis datar biasa.

---

## 2. Gabung Laporan & Anti-Hoax (`handleReport`)
Bayangkan 1 orang iseng menekan tombol Merah 10 kali supaya jalan terlihat rusak parah. Algoritma ini mencegah hal itu terjadi:
- **Cara kerja:**
  1. Jika ada laporan baru yang **kategorinya sama**, jaraknya dekat (**≤ 50 meter**), dan arahnya mirip (**≤ 50°**), laporan itu **digabung ke satu titik yang sama**, tidak membuat pin kembar.
  2. Setiap klaster mencatat daftar ID perangkat (`Set voters`). **1 perangkat hanya dihitung 1 suara**, walaupun tombol ditekan berkali-kali.
  3. Titik lokasi pin terus diperbarui ke titik tengah rata-rata dari semua pelapor (*running mean centroid*).
- **Hitung Skor Kepercayaan (`confirmThreshold = 2.0`):**
  - Laporan dari ESP32 / Sim = **`+1.0`**
  - Bonus kalau sensor hujan `LM393` basah (untuk Hujan/Genangan) = **`+0.5`**
  - Input manual dari web Admin = **`+0.5`**
  - **Skor `< 2.0` → Status `PENDING (50%)`** (misalnya baru 1 motor yang lapor = `1.0`, atau 1 motor kena hujan otomatis = `1.5`).
  - **Skor `≥ 2.0` → Status `CONFIRMED (100%)`** (wajib minimal **2 perangkat berbeda** yang melihat langsung).
- **Aturan Tombol Aman / `CLEAR` (SW5 Hijau):**
  - Kalau masalah sudah **`CONFIRMED` (100%)**, butuh **2 unit berbeda (`2/2`)** menekan SW5 Hijau dalam radius `450 m` baru pin hilang. Jika baru 1 unit menekan, tabel Admin menampilkan `Clear 1/2 unit`. Tujuannya agar 1 orang iseng tidak bisa menghapus peringatan valid seenaknya.
  - Kalau masih **`PENDING` (50%)**, cukup **1 unit** (`1/1`) menekan SW5 Hijau.

---

## 3. Baca Rute & Nyalakan 8-LED Stang (`projectOntoPolyline`, `computeSignedTurn`)
Saat pengendara memakai rute yang aktif, server mengecek apakah motor benar-benar melaju di jalur rute tersebut (Mode **`ROUTE`**):
- **Syarat masuk Mode `ROUTE`:** Jarak motor ke garis rute **≤ 120 meter** dan arah motor searah dengan ruas jalan (**selisih ≤ 75°**). Kalau pengendara jalan **berlawanan arah (~180°)**, langsung ditolak dari Mode `ROUTE` dan masuk Mode Bebas (`FREE`).
- **Peta Mini 8-LED (`rleds`):** Panjang rute dibagi rata jadi **8 potong (Segmen 1 = awal → Segmen 8 = tujuan)**.
  - Setiap gangguan di sepanjang rute (jarak ke garis rute `≤ 85 m`) menyalakan warna LED di segmennya (`HALANGAN` merah > `MACET` kuning > `GENANGAN` biru > `HUJAN` putih-cyan).
  - Posisi motor sekarang ditandai dengan kedip hijau terang (`dev_seg`).
- **Kapan buzzer bunyi dan kapan diam?**
  - Buzzer hanya aktif untuk bahaya yang ada **di depan motor** (`≤ 400 m`). Begitu motor sudah **melewati** titik bahaya sejauh `> 20 meter` (`aheadM < -20 m`), buzzer otomatis berhenti.
- **Petunjuk Belok (`computeSignedTurn`):** Jika bahaya ada di belokan depan (`> 28°` ke kanan → **`KANAN`** LED 5–8 kedip; `< -28°` ke kiri → **`KIRI`** LED 1–4 kedip; selain itu **`LURUS`** semua LED 1–8 kedip).

---

## 4. Filter Arah 4 Lapis untuk Anti-Alarm Palsu (`Mode FREE`)
Kalau motor tidak sedang mengikuti rute (atau datang dari arah berlawanan), server menyaring setiap bahaya dengan **4 syarat bertingkat**:
1. **Jarak:** Masih dalam radius **`400 meter`** (atau `650 meter` jika mode peringatan dini 2-Zona aktif).
2. **Searah Jalan:** Selisih arah motor dan arah pelapor maksimal **`50°`**. Motor dari jalur seberang (selisih `~180°`) **langsung gugur di sini** → LED tetap Hijau Stabil.
3. **Di Depan Mata (Kerucut Pandang):** Bahaya harus berada di kerucut depan motor maksimal **`35°`**.
4. **Satu Koridor Jalan (*Cross-Track*):** Jarak menyamping dari sumbu jalur bahaya maksimal **`75 meter`**. Jadi motor di gang sebelah yang sejajar tidak ikut kena alarm.

---

## 5. Potong & Ringkas Rute Panjang ke ESP32 (`slicePolylineWindow`, `simplifyPolylineMax`)
- **Masalahnya:** Rute panjang (seperti Sambikerep–PENS 20 km) berisi ratusan titik koordinat, sedangkan memori penerima JSON ESP32 hanya `1.024 byte` (maksimal `25` titik).
- **Solusinya:**
  1. Server memotong rute sepanjang **`3,8 km`** saja di depan motor (**jendela geser**). Begitu motor hampir sampai ujung potongan (`sisa < 300 m`), server otomatis mengirim potongan `3,8 km` berikutnya.
  2. Titik-titik di dalam potongan `3,8 km` disederhanakan menjadi **maksimal `22` titik** menggunakan algoritma varian **Douglas-Peucker** (`simplifyPolylineMax`). Titik di jalan lurus dibuang, sedangkan titik **tikungan tajam (deviasi ≥ 1,5 m)** tetap dipertahankan supaya garis jalan tetap presisi.

---

## 6. Kedaluwarsa Otomatis (`TTL Auto-Expire`)
Supaya peta tidak penuh sampah laporan lama dari jam-jam sebelumnya, tiap kategori punya batas waktu hidup otomatis (*Time-To-Live*):
- **Macet:** `20 menit` · **Hujan:** `30 menit` · **Halangan/Insiden:** `45 menit` · **Genangan:** `60 menit`.
- Setiap kali ada laporan baru di titik yang sama, umurnya diperpanjang lagi. Server menyapu laporan yang sudah habis waktunya setiap `5 detik`. *(Saat Mode Demo, waktu dipercepat `0,05×` supaya proses kedaluwarsa bisa terlihat saat pameran).*

---

## 7. Pengaman Sinyal di Alat ESP32 (`kelana_core.h`, `task_sensors.cpp`)
Supaya alat tidak gampang salah baca di jalan yang getar dan berair:
- **Anti-Getar Tombol (`ButtonDebouncer`):** Tombol baru dianggap ditekan kalau stabil selama **`30 milidetik`** (cegah loncatan listrik saat jalan berlubang). Khusus tombol Hitam (`SW6`):
  - **1x klik** = Mute/Unmute suara buzzer.
  - **2x klik cepat (≤ 380 ms)** = **Soft Standby** (LED & Wi-Fi mati/nyala tanpa cabut powerbank).
  - **Tahan 3 detik** = nyalakan/matikan **`SIM_MODE`**.
- **Anti-Cipratan Sensor Hujan `LM393` (`RainTracker`):**
  - Tiap `250 ms`, alat membaca **8 sampel** nilai analog sensor di `GPIO 34`.
  - Syarat basah: nilai tidak acak/stabil (`spread < 800`), nilai tegangan turun (`ADC < 2800`), dan **harus basah terus selama `3 detik`** (`RAIN_HOLD_MS = 3000 ms`). Cipratan genangan sesaat langsung diabaikan.
  - Begitu lolos 3 detik + GPS/SIM aktif, alat **otomatis lapor `HUJAN`** tanpa perlu tekan tombol (jeda anti-spam `60 detik`, langsung reset jika pelat dikeringkan).
- **Penstabil Arah Kompas (`HeadingTracker`):** Saat motor berhenti (`< 7 km/j`), data arah GPS suka berputar-putar acak. Firmware mengunci arah terakhir yang sah selama motor melaju **`≥ 7 km/j`** (tahan hingga `120 detik` saat berhenti di lampu merah). Di bawah `7 km/j`, server menganggap motor diam (`hdg = null`).

---

## 8. Antrean Offline & Pemulihan Koneksi Otomatis (`task_net.cpp`)
- **Antrean FIFO `50` Slot + MQTT QoS 1:** Kalau sinyal Wi-Fi/hotspot putus di jalan, laporan tombol masuk ke daftar tunggu **50 slot berurutan (*First-In First-Out*)** di RAM. Pesan baru boleh dihapus dari antrean setelah server membalas tanda terima (**`PUBACK`**, batas tunggu `10 detik`). Jika putus, otomatis dikirim ulang begitu koneksi nyambung.
- **Mundur Bertahap (*Exponential Backoff*):** Saat Wi-Fi/MQTT putus, ESP32 mencoba sambung ulang setiap `1 dtk → 2 dtk → 4 dtk → 8 dtk → 16 dtk → 30 dtk` supaya tidak boros baterai dan tidak membanjiri jaringan.
- **Auto-Setup AP Darurat (`20 dtk` / `15 dtk`):** Jika Wi-Fi tidak ketemu selama `20 detik`, ESP32 otomatis membuat Wi-Fi sendiri **`KELANA-kl-xxxxxx`** (`192.168.4.1`) agar Wi-Fi/MQTT bisa diganti dari HP tanpa membuka casing akrilik. Jika Wi-Fi utama sudah tersambung stabil `15 detik`, hotspot darurat mati sendiri.
- **Auto-Sync `secrets.h` (`FNV-1a`):** Firmware menghitung kode sidik (*hash* `FNV-1a` 32-bit) dari isi `secrets.h`. Kalau kita flash ulang dengan nama Wi-Fi/IP baru di `secrets.h`, memori NVS langsung ter-update otomatis tanpa nyangkut di Wi-Fi lama.

---

## Ringkasan Cepat (Contekan Tanya Jawab Dosen)

| Masalah yang Diselesaikan | Cara KERJA Singkat | Angka Kuncinya |
| :--- | :--- | :--- |
| **Hoax 1 orang iseng** | Gabung laporan mirip + hitung skor per ID unik | Gabung `50 m / 50°`, Valid `≥ 2.0` (min 2 unit) |
| **1 orang hapus peringatan valid** | Tombol Hijau butuh kesepakatan 2 unit untuk kasus Confirmed | `2/2` (`CONFIRMED`), `1/1` (`PENDING`), `450 m` |
| **Alarm salah bunyi di jalur lawan** | Saring jarak, searah, kerucut depan, dan lebar jalan | `400 m`, arah `≤ 50°`, kerucut `35°`, lebar `75 m` |
| **Rute panjang macet di ESP32** | Potong rute per `3,8 km` & buang titik lurus | Maks `22` titik (deviasi tikungan `1,5 m`) |
| **Sensor hujan kena cipratan air** | Ambil 8 sampel stabil & wajib basah kontinu | `8` sampel, `spread < 800`, `ADC < 2800`, `3 detik` |
| **Hotspot/sinyal putus di jalan** | Simpan antrean offline, kirim ulang saat online + AP darurat | FIFO `50` slot, MQTT QoS 1, Auto-AP `20 detik` |
