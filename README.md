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
├── index.html                 # aplikasi (HTML, CSS, JS)
├── firebase-config.example.js # contoh config (firebase-config.js dibuat saat deploy, tidak di-commit)
├── firestore.rules            # Firestore Security Rules
├── firebase.json              # konfigurasi emulator untuk uji rules
├── package.json               # perintah test
├── tests/
│   ├── logic.test.mjs         # uji logika game (diambil dari blok LOGIC di index.html)
│   ├── ui.test.mjs            # uji tombol: setiap onclick punya fungsi
│   ├── load-logic.mjs
│   └── rules.test.mjs         # uji Security Rules (emulator)
├── .github/workflows/deploy.yml     # test lalu deploy ke GitHub Pages
├── .github/workflows/build-apk.yml  # membangun file APK
├── manifest.webmanifest, sw.js, icons/   # PWA Android
├── capacitor.config.json      # pengaturan APK (Capacitor)
├── scripts/                   # build-www.mjs, android-icons.py, firebase-entry.js
├── README.md
└── .gitignore
```

## Penting: jangan buka file dari WhatsApp / File Manager

Login memakai Firebase Auth, yang hanya bekerja di alamat web (`https://...` atau `localhost`). Jika `index.html` dibuka langsung dari WhatsApp atau File Manager (alamat `content://` atau `file://`), muncul pesan gagal terhubung. Selalu buka lewat link GitHub Pages.

## Konfigurasi & API key (environment variable)

`index.html` tidak berisi API key. Config dibaca dari `firebase-config.js`, yang **tidak ikut di-commit** (ada di `.gitignore`).

- **Lokal:** salin `firebase-config.example.js` menjadi `firebase-config.js`, lalu isi.
- **GitHub Pages:** buka **Settings → Secrets and variables → Actions → New repository secret**, buat enam secret: `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_MESSAGING_SENDER_ID`, `FIREBASE_APP_ID`. Lalu di **Settings → Pages → Source** pilih **GitHub Actions**. Workflow membuat `firebase-config.js` dari secret saat deploy.

> **Penting:** API key Firebase untuk web memang bukan rahasia. Aplikasi web harus mengirimnya ke browser, jadi siapa pun tetap bisa melihatnya lewat DevTools. Secret hanya menjaganya tetap di luar kode di repo. Perlindungan yang sebenarnya: (1) **Security Rules** (`firestore.rules`), (2) batasi API key di Google Cloud Console → *APIs & Services → Credentials* → *Application restrictions: Websites* dan isi `https://lunexxone.github.io/*`, (3) **Firebase App Check**, (4) *Authorized domains* di Authentication.

## Alur setiap update

1. Ubah kode. Jika ada koleksi atau field Firestore baru, ubah juga `firestore.rules`.
2. Tambahkan atau perbarui tes: logika di `tests/logic.test.mjs`, rules di `tests/rules.test.mjs`. Pelajaran baru di blok `LOGIC` dalam `index.html` otomatis diuji (harus punya satu solusi pasti).
3. Jalankan `npm test` (logika) dan `npm run test:rules` (rules, butuh Java dan `npm install`).
4. **Publish rules** ke Firebase: tempel `firestore.rules` di Console → Firestore → Rules, atau `npx firebase deploy --only firestore:rules`.
5. Commit dan push ke `main`. Workflow menjalankan tes lalu deploy.

## Data tidak hilang saat refresh

- Data pemain, skor, dan statistik tersimpan permanen di Firestore. Login juga bertahan setelah refresh: sesi disimpan di koleksi `sessions` yang terikat ke perangkat (uid Firebase), dan dihapus saat Logout.
- Firestore memakai cache lokal (IndexedDB), jadi data tetap tampil saat sinyal buruk, dan tulisan yang tertunda dikirim otomatis saat online lagi.
- Mode offline mengingat pilihan "Main Offline" dan progres belajar di perangkat.

## Menjalankan secara lokal

Aplikasi memakai ES module, jadi harus dibuka lewat server lokal (bukan klik dua kali file-nya):

```bash
npx serve .
# atau: python3 -m http.server 8000
```

Lalu buka alamat yang ditampilkan di browser.

## Setup Firebase

1. Buat project di [Firebase Console](https://console.firebase.google.com), lalu tambahkan aplikasi **Web**.
2. Salin `firebaseConfig` ke `firebase-config.js` (salinan dari `firebase-config.example.js`). **Jangan** menaruh nilai itu di `index.html`.
3. **Authentication → Sign-in method:** aktifkan **Anonymous**.
4. **Firestore Database:** buat database, lalu tempel isi `firestore.rules` di tab **Rules** dan klik **Publish**.
5. **Authentication → Settings → Authorized domains:** tambahkan domain tempat game di-host (misalnya `lunexxone.github.io`).

> Jika project Firebase dipakai aplikasi lain, gabungkan `firestore.rules` sebagai blok `match` tambahan, jangan menimpa rules yang sudah ada.

## Deploy ke GitHub Pages

1. Pastikan `index.html` ada di root repo, branch `main`.
2. **Settings → Pages → Deploy from a branch →** `main` / `(root)` → Save.
3. Tunggu 1-2 menit, game tersedia di `https://<username>.github.io/Kaboom-Sweeper/`.

## Membuat file APK (tanpa Android Studio)

Proyek memakai [Capacitor](https://capacitorjs.com). APK dibangun di cloud oleh GitHub Actions (`.github/workflows/build-apk.yml`).

1. Pastikan 6 GitHub Secrets Firebase sudah diisi (lihat bagian *Konfigurasi & API key*).
2. Buka tab **Actions → Build APK → Run workflow**. Atau buat tag, misalnya `git tag v1.0.0 && git push --tags`, yang sekaligus membuat **Release** berisi APK.
3. Tunggu sekitar 5-10 menit. Unduh **Kaboom-Sweeper.apk** dari bagian *Artifacts* (atau dari Releases).
4. Kirim ke HP Android, buka file-nya, lalu izinkan **Instal dari sumber tidak dikenal**.

Hal yang perlu diatur sekali:
- Di Google Cloud → Credentials → API key, tambahkan `https://localhost/*` ke daftar **Websites** (aplikasi APK berjalan di alamat itu).
- Di Firebase → Authentication → Authorized domains, pastikan `localhost` ada (biasanya sudah ada).
- ID aplikasi: `com.lunexxone.kaboomsweeper` (ubah di `capacitor.config.json` sebelum rilis pertama; setelah terbit di Play Store tidak bisa diganti).

Catatan:
- Saat build, workflow menyimpan Tailwind, font, dan Firebase ke dalam APK (jika unduhan gagal, otomatis memakai CDN), jadi tampilan dan Mode Offline bisa dibuka tanpa internet.
- APK ini bertanda tangan **debug**: cukup untuk dipasang sendiri atau dibagikan, tetapi **tidak bisa diunggah ke Play Store**. Untuk Play Store, dibutuhkan keystore rilis dan akun developer Play (biaya sekali bayar).
- Tombol Kembali di Android berpindah antar layar di dalam game, bukan langsung keluar.

## Versi Android (PWA)

**Pasang langsung (PWA):** buka situs lewat Chrome di Android, lalu menu ⋮ → **Instal aplikasi** / **Tambahkan ke layar utama**. Di dalam game ada juga tombol **📲 Pasang di Android** di menu samping (muncul otomatis jika perangkat mendukung). Aplikasi terbuka layar penuh tanpa bilah alamat.

**Jadi file APK / Play Store:** gunakan [PWABuilder](https://www.pwabuilder.com): masukkan URL situs, pilih **Android**, lalu unduh paketnya (APK untuk dipasang manual, AAB untuk Play Store). Alternatif: [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) lewat terminal. Untuk Play Store, perlu akun developer dan file `assetlinks.json` (dibuat otomatis oleh panduan PWABuilder).

> Login dan leaderboard butuh internet (Firebase). **Buka aplikasi sekali saat online** agar pustaka (Tailwind, font, Firebase) tersimpan; setelah itu **Main Offline** dan **Duel Offline** bisa dipakai tanpa internet.

### Tentang duel Bluetooth

Browser/PWA hanya bisa menjadi klien Bluetooth (BLE), tidak bisa menerima koneksi dari HP lain, jadi duel real-time antar dua HP lewat Bluetooth tidak mungkin dari web. Karena itu duel offline memakai **kode duel**: kode dibagikan lewat Bluetooth/Nearby Share/chat, kedua pemain bermain di papan yang sama, lalu membandingkan waktu. Duel real-time lewat Bluetooth membutuhkan aplikasi native (misalnya Capacitor + plugin Bluetooth), yang perlu dibangun dan diuji di Android Studio.

## Struktur data Firestore

Semua data berada di bawah `artifacts/{appId}/public/data`:

- `sessions/{uid}`: `username`, `ts` (login yang sedang aktif di perangkat itu)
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
