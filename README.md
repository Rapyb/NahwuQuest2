# NAHWUTOPIA — Petualangan Nahwu

Game edukasi pixel art untuk belajar nahwu (tata bahasa Arab). Pemain menjelajahi pulau-pulau melayang, belajar dari NPC guru, mengumpulkan perlengkapan dan pet, lalu balapan dengan teman di arena multiplayer. Ini versi baru dari NahwuQuest: akun, progres, materi guru, dan database lama tetap dipakai.

## Fitur

- **Akses tamu dibatasi.** Sebelum masuk, pemain hanya bisa membuka **Home**, yaitu layar pembuka dengan formulir Masuk dan Daftar. Halaman lain (Atlas, Quest, Karakter, Peringkat, Lobi, Studio) otomatis kembali ke Home.
- **Studio Guru hanya untuk akun guru.** Menu Studio hanya muncul untuk ID akun yang tercantum di `TEACHER_ACCOUNT_IDS`. Server juga memeriksa ulang setiap aksi guru, jadi akun biasa tidak bisa memanggilnya lewat API.
- **Atlas pulau.** Kota NAHWUTOPIA menjadi pulau pusat, dan setiap wilayah materi menjadi satu pulau pelajaran. Karakter dan pet berjalan menyeberangi jembatan ke pulau tujuan.
- **Peta jelajah.** Kota dan setiap pulau bisa dijelajahi:
  - Bangunannya bisa dimasuki, masing-masing dengan interior sendiri.
  - Ada NPC dengan tanda quest: ! emas untuk quest utama, ! kuning untuk quest baru, ? biru untuk yang sedang berjalan, dan ✓ hijau untuk yang siap diserahkan.
  - Tersedia dialog, jurnal quest (tombol J), minimap, peta besar (tombol M), dan kontrol sentuh di ponsel.
- **NPC guru memberi materi dan soal.** Setiap pulau punya 4 NPC guru. Guru memilih NPC pemberi untuk setiap materi lewat Studio Guru.
- **Studio Guru** berisi:
  - Buat, ubah, dan hapus pulau (nama, tema pelajaran, dan 6 gaya tampilan).
  - Buat, ubah, dan hapus materi: judul, contoh Arab, arti, penjelasan, catatan, NPC pemberi, serta 1–30 soal dengan pembahasan.
  - **Kelola akun pemain:** cari pemain lalu hapus akunnya dengan konfirmasi nama pengguna. Akun guru tidak bisa dihapus.
- **Ruang ganti:** 12 karakter, 32 outfit, 25 benda, 47 aksesori (hanya satu yang bisa dipakai sekaligus), dan 12 pet yang mengikuti karakter. Semuanya terbuka seiring jumlah quest yang tuntas.
- **Kota NAHWUTOPIA sebagai tempat berkumpul.** Pemain yang sedang online di kota saling terlihat berjalan bersama pet-nya, termasuk di dalam bangunan kota.
  - Ada **Chat Kota**: tekan T atau buka panel chat di pojok layar. Pesan juga tampil sebagai gelembung di atas kepala pengirimnya.
  - Chat hanya bisa dipakai di kota, tidak di pulau pelajaran.
  - Server membatasi pengiriman (satu pesan per 1,5 detik, maksimal 120 karakter), menyensor kata kasar, dan menyimpan pesan selama 30 menit.
  - Guru ditandai dengan label "Guru" berwarna emas.
- **Peringkat global** dengan podium dan karakter beranimasi.
- **Lobi multiplayer (balapan 2–4 pemain):**
  - Peta jalur bersama: pemain berjalan, berlari, dan melompat dengan animasi, masing-masing diikuti pet-nya.
  - Saat balapan, kunjungi pos 1–5 secara berurutan, lalu tekan E atau Ambil untuk membuka soal.
  - Kartu ruangan menampilkan barisan pemain beranimasi, lintasan progres balapan, dan kartu rank dengan karakter yang bergerak.
- **Karakter beranimasi** di Peringkat (podium), Lobi, dan layar hadiah.

## Struktur proyek

```
api/arena.py          Endpoint Vercel (Python, PostgreSQL via DATABASE_URL)
server.py             Server lokal (statis + API, SQLite) dan mesin arena bersama
accounts.py           Akun, sesi, validasi profil, materi guru (publish), kelola pemain
catalog.json          Materi awal (dipakai sekali saat database pertama kali dibuat)
dist/                 Frontend statis (tanpa build step)
  index.html          Kerangka aplikasi
  app.js              Aplikasi utama: login, navigasi + pembatasan akses, dashboard, kuis, ruang ganti, peringkat
  village.js          Mesin dunia jelajah (kota), NPC, dialog, quest, jurnal, toko
  islands.js          Atlas pulau + peta per pulau + NPC guru pulau
  teacher-studio.js   Studio Guru (materi, soal, pulau, NPC, kelola akun)
  arena.js            Lobi multiplayer (real-time lewat API)
  village-art.js, art.js, hero.js, magic.js, pets*.js, equipment.js, atlas.js, regions.js, explore.js  Aset pixel art prosedural
  theme.css, screens.css, fonts/, pixel.ttf, logo.png
scripts/configure_pages.py   Menulis alamat API untuk build GitHub Pages
.github/workflows/pages.yml  Publikasi otomatis ke GitHub Pages (opsional)
```

## Menjalankan secara lokal

Kebutuhan: Python 3.9+ (tanpa paket tambahan untuk server lokal).

```bash
python3 server.py            # buka http://localhost:8000
# opsional: PORT=8000 NAHWU_DB=arena.sqlite3 TEACHER_ACCOUNT_IDS=<id_guru> python3 server.py
```

## Mengaktifkan akun guru

1. Daftar akun seperti biasa, lalu buka menu **Karakter** dan salin **ID akun**.
2. Isi environment variable `TEACHER_ACCOUNT_IDS` dengan ID tersebut. Kalau ada beberapa guru, pisahkan dengan koma tanpa spasi.
   - **Vercel:** Settings → Environment Variables (Production) → Redeploy.
   - **Lokal:** set variabelnya sebelum menjalankan `python3 server.py`.
3. Masuk ulang. Menu **Studio Guru** akan muncul.

## Memperbarui proyek GitHub + Vercel yang sudah ada

1. Salin **isi** folder ini ke root repositori yang sudah terhubung ke Vercel, lalu timpa file lama.
2. Hapus file frontend lama yang sudah tidak dipakai, kalau masih ada di repositori:
   - `dist/game.js`, `dist/style.css`, `dist/play.js`, `dist/account.js`, `dist/studio.js`, `dist/atlas.css`, `dist/extra.js`
   - `dist/hero0.png` sampai `dist/hero3.png`, `dist/book.png`, `dist/potion.png`, `dist/scroll.png`, `dist/village.png`
3. Jangan mengubah environment variable yang sudah ada (`DATABASE_URL`, `TEACHER_ACCOUNT_IDS`, `ARENA_BACKEND_URL`). Akun, progres, materi guru, dan peringkat tetap memakai database yang sama.
4. Commit dan push ke branch produksi (`main`). Vercel akan men-deploy otomatis.
5. Minta semua pemain memuat ulang halaman, karena pemain yang sedang terhubung masih memakai versi lama sampai halaman dimuat ulang.

Konfigurasi `vercel.json` tidak berubah: `outputDirectory` = `dist` dan function `api/arena.py`. Tidak ada build step.

## Deploy baru ke Vercel

1. Push isi folder ini ke repositori GitHub (branch `main`).
2. Siapkan PostgreSQL persisten (misalnya Neon) dan salin *pooled connection string* yang memakai TLS.
3. Di Vercel: Add New → Project → impor repositori → preset **Other** → root proyek.
4. Tambahkan environment variable **Production**:
   - `DATABASE_URL`
   - `TEACHER_ACCOUNT_IDS` (boleh diisi belakangan)
5. Klik Deploy. Schema `nahwuquest` dan tabelnya dibuat otomatis saat permintaan pertama.

## GitHub Pages (opsional)

Isi repository variable `ARENA_BACKEND_URL` dengan origin Vercel, misalnya `https://nama-proyek.vercel.app`. Lalu buka Settings → Pages → Source: GitHub Actions. Workflow `pages.yml` akan menerbitkan `dist/` yang terhubung ke API Vercel yang sama.

## Data & keamanan

- Tidak ada rahasia di repositori. Kredensial hanya disimpan di environment variable. Lihat `.env.example`; file `.env` sudah diabaikan oleh git.
- Kata sandi disimpan dengan PBKDF2-SHA256 (600.000 iterasi) dan salt. Sesi hanya disimpan sebagai hash. Login dibatasi 8 percobaan per 5 menit.
- Profil yang dikirim pemain selalu divalidasi server:
  - Perlengkapan dan pet hanya diterima kalau syarat jumlah quest-nya sudah terpenuhi.
  - Progres quest dunia (`adventure`) dibatasi bentuk dan ukurannya.
- **Beban chat dan kehadiran di Vercel:** setiap pemain di kota mengirim posisinya sekitar sekali per detik lewat `/api/arena`. Tabel `town` dan `chat` dibuat otomatis. Untuk kelas yang besar, pastikan paket database atau Vercel cukup.
- Field baru pada data (kompatibel dengan data lama):
  - `profile.pet`, `profile.petSkin`, `profile.adventure`
  - `quest.npc`: indeks NPC pemberi materi (0–3). Kalau kosong, NPC dipilih otomatis sesuai urutan materi.

## Kontrol

- **Jelajah:** WASD atau tombol panah untuk berjalan, Shift untuk berlari, E untuk bicara/masuk/ambil, J untuk jurnal quest, M untuk peta. Bisa juga klik atau ketuk tanah untuk berjalan ke titik itu.
- **Ponsel:** joystick di kiri dan tombol aksi di kanan.
- **Keluar bangunan:** berjalan ke bawah lewat karpet pintu.
