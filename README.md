# 💣 Kaboom Sweeper

Game Minesweeper bergaya retro HD yang berjalan di browser, lengkap dengan akun pemain dan leaderboard online. Dibuat dengan HTML, Tailwind CSS, JavaScript murni, dan Firebase (Anonymous Auth + Firestore).

**Demo:** https://lunexxone.github.io/Kaboom-Sweeper/

## Fitur

- 3 level: Easy (9x9, 10 bom), Medium (16x16, 40 bom), Hard (30x16, 99 bom)
- Klik pertama selalu aman
- Di HP: ketuk kotak lalu pilih ⛏️ Gali atau 🚩 Bendera dari menu kecil yang muncul
- Ukuran kotak menyesuaikan lebar layar, jadi nyaman di HP
- Chord: klik angka yang benderanya sudah pas untuk membuka semua tetangganya
- Registrasi dan login dengan PIN (di-hash SHA-256 + salt)
- Leaderboard global per level, menampilkan skor terbaik tiap pemain
- Tampilan responsif untuk desktop dan HP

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
├── firestore.rules   # Firestore Security Rules
├── README.md
└── .gitignore
```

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

## Struktur data Firestore

Semua data berada di bawah `artifacts/{appId}/public/data`:

- `users/{nama_huruf_kecil}`: `username`, `salt`, `pinHash`, `createdAt`
- `leaderboard/{level}_{nama_huruf_kecil}`: `username`, `time`, `level`, `date` (hanya rekor tercepat per pemain per level)

## Catatan keamanan

Config Firebase di sisi web memang tampak publik, jadi keamanan bergantung pada Security Rules. Perlu diketahui:

- Login ini dibuat sendiri di atas Auth anonim, sehingga hash PIN bisa dibaca pemain lain yang sudah login. Cukup untuk game santai, tapi gunakan PIN yang tidak dipakai di tempat lain.
- Skor dikirim dari client, jadi pemain yang paham teknis bisa mengirim skor palsu. Pencegahan sungguhan butuh validasi di server (misalnya Cloud Functions).

## Teknologi

HTML, [Tailwind CSS](https://tailwindcss.com) (CDN), JavaScript (ES modules), [Firebase](https://firebase.google.com) v11.

## Lisensi

Tentukan sendiri lisensinya (misalnya MIT) dan tambahkan file `LICENSE` jika repo ini ingin dibagikan.
