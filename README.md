# 💣 Kaboom Sweeper

Game Minesweeper bergaya retro HD yang berjalan di browser, lengkap dengan akun pemain dan leaderboard online. Dibuat dengan HTML, Tailwind CSS, JavaScript murni, dan Firebase (Anonymous Auth + Firestore).

**Demo:** https://lunexxone.github.io/Kaboom-Sweeper/

## Fitur

- 3 level: Easy (9x9, 10 bom), Medium (16x16, 40 bom), Hard (30x16, 99 bom)
- Klik pertama selalu aman
- Di HP: ketuk kotak lalu pilih ⛏️ Gali atau 🚩 Bendera dari menu kecil yang muncul
- Ukuran kotak menyesuaikan lebar layar, jadi nyaman di HP
- Chord: klik angka yang benderanya sudah pas untuk membuka semua tetangganya
- Tata letak ala chess.com (header, menu samping, kartu beranda) dengan tema retro HD
- Bisa dipasang di Android sebagai aplikasi (PWA)
- Mode offline: Main Offline tanpa akun (statistik dan tantangan tersimpan di perangkat)
- Mode Belajar: 5 pelajaran interaktif (membaca angka, angka terpenuhi, angka 2, berpikir berantai, chord), progres tersimpan di perangkat
- Duel offline: papan sama lewat kode duel yang dibagikan (Bluetooth/Nearby Share/chat), bandingkan waktu
- Beranda: profil, streak harian 🔥, statistik, dan rekor per level
- Tantangan Harian (Medium) dan Mingguan (Hard): papan sama untuk semua pemain, skor pertama dihitung, leaderboard sendiri
- Registrasi dan login dengan PIN (di-hash SHA-256 + salt)
- Leaderboard global per level, menampilkan skor terbaik tiap pemain
- Tampilan besar dan responsif untuk desktop dan HP
- Animasi: kotak terbuka bergelombang, bendera dan angka muncul memantul, ledakan dengan layar bergetar, dan konfeti saat menang

## Cara bermain

| Aksi | Desktop | HP |
|---|---|---|
| Buka kotak | Klik kiri | Ketuk kotak, pilih ⛏️ Gali |
| Pasang/lepas bendera | Klik kanan | Ketuk kotak, pilih 🚩 Bendera / Cabut |
| Chord | Klik angka yang sudah dikelilingi bendera pas | Ketuk angkanya |

## Struktur repo

```
Kaboom-Sweeper/
├── index.html        # seluruh aplikasi (HTML, CSS, JS)
├── manifest.webmanifest  # data aplikasi untuk dipasang di Android
├── sw.js             # service worker
├── icons/            # ikon aplikasi (192, 512, maskable)
├── firestore.rules   # Firestore Security Rules
├── README.md
└── .gitignore
```

## Penting: jangan buka file dari WhatsApp / File Manager

Login memakai Firebase Auth, yang hanya bekerja di alamat web (`https://...` atau `localhost`). Jika `index.html` dibuka langsung dari WhatsApp atau File Manager (alamat `content://` atau `file://`), muncul pesan gagal terhubung. Selalu buka lewat link GitHub Pages.

## Menjalankan secara lokal

Aplikasi memakai ES module, jadi harus dibuka lewat server lokal (bukan klik dua kali file-nya):

```bash
npx serve .
# atau: python3 -m http.server 8000
```

Lalu buka alamat yang ditampilkan di browser.

## Setup Firebase

1. Buat project di [Firebase Console](https://console.firebase.google.com), lalu tambahkan aplikasi **Web**.
2. Salin `firebaseConfig` ke bagian atas `<script type="module">` di `index.html`.
3. **Authentication → Sign-in method:** aktifkan **Anonymous**.
4. **Firestore Database:** buat database, lalu tempel isi `firestore.rules` di tab **Rules** dan klik **Publish**.
5. **Authentication → Settings → Authorized domains:** tambahkan domain tempat game di-host (misalnya `lunexxone.github.io`).

> Jika project Firebase dipakai aplikasi lain, gabungkan `firestore.rules` sebagai blok `match` tambahan, jangan menimpa rules yang sudah ada.

## Deploy ke GitHub Pages

1. Pastikan `index.html` ada di root repo, branch `main`.
2. **Settings → Pages → Deploy from a branch →** `main` / `(root)` → Save.
3. Tunggu 1-2 menit, game tersedia di `https://<username>.github.io/Kaboom-Sweeper/`.

## Versi Android

**Pasang langsung (PWA):** buka situs lewat Chrome di Android, lalu menu ⋮ → **Instal aplikasi** / **Tambahkan ke layar utama**. Di dalam game ada juga tombol **📲 Pasang di Android** di menu samping (muncul otomatis jika perangkat mendukung). Aplikasi terbuka layar penuh tanpa bilah alamat.

**Jadi file APK / Play Store:** gunakan [PWABuilder](https://www.pwabuilder.com): masukkan URL situs, pilih **Android**, lalu unduh paketnya (APK untuk dipasang manual, AAB untuk Play Store). Alternatif: [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) lewat terminal. Untuk Play Store, perlu akun developer dan file `assetlinks.json` (dibuat otomatis oleh panduan PWABuilder).

> Login dan leaderboard butuh internet (Firebase). **Buka aplikasi sekali saat online** agar pustaka (Tailwind, font, Firebase) tersimpan; setelah itu **Main Offline** dan **Duel Offline** bisa dipakai tanpa internet.

### Tentang duel Bluetooth

Browser/PWA hanya bisa menjadi klien Bluetooth (BLE), tidak bisa menerima koneksi dari HP lain, jadi duel real-time antar dua HP lewat Bluetooth tidak mungkin dari web. Karena itu duel offline memakai **kode duel**: kode dibagikan lewat Bluetooth/Nearby Share/chat, kedua pemain bermain di papan yang sama, lalu membandingkan waktu. Duel real-time lewat Bluetooth membutuhkan aplikasi native (misalnya Capacitor + plugin Bluetooth), yang perlu dibangun dan diuji di Android Studio.

## Struktur data Firestore

Semua data berada di bawah `artifacts/{appId}/public/data`:

- `users/{nama_huruf_kecil}`: `username`, `salt`, `pinHash`, `createdAt`
- `stats/{nama_huruf_kecil}`: `played`, `won`, `streak`, `bestStreak`, `lastDay`, `best`
- `challenge/{kunci}_{nama_huruf_kecil}`: `username`, `time`, `key`, `type`
- `leaderboard/{level}_{nama_huruf_kecil}`: `username`, `time`, `level`, `date` (hanya rekor tercepat per pemain per level)

## Catatan keamanan

Config Firebase di sisi web memang tampak publik, jadi keamanan bergantung pada Security Rules. Perlu diketahui:

- Login ini dibuat sendiri di atas Auth anonim, sehingga hash PIN bisa dibaca pemain lain yang sudah login. Cukup untuk game santai, tapi gunakan PIN yang tidak dipakai di tempat lain.
- Skor dikirim dari client, jadi pemain yang paham teknis bisa mengirim skor palsu. Pencegahan sungguhan butuh validasi di server (misalnya Cloud Functions).

## Teknologi

HTML, [Tailwind CSS](https://tailwindcss.com) (CDN), JavaScript (ES modules), [Firebase](https://firebase.google.com) v11.

## Lisensi

Tentukan sendiri lisensinya (misalnya MIT) dan tambahkan file `LICENSE` jika repo ini ingin dibagikan.
