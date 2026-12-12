// Logika murni (tanpa DOM/Firebase) supaya bisa diuji dengan `npm test`.
const pad = n => String(n).padStart(2, '0');
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Minggu ISO, contoh: 2026-W50
export function weekKey(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), n = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - n);
  const y = t.getUTCFullYear();
  return `${y}-W${pad(Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7))}`;
}

// PRNG deterministik: seed sama = urutan angka sama = papan sama
export function makeRng(s) {
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
  let a = (h ^ h >>> 16) >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// Posisi ranjau; kotak klik pertama (dan 8 tetangganya) bebas ranjau
export function buildMines(rows, cols, mines, fr, fc, rng = Math.random) {
  const dense = mines >= rows * cols - 9, seen = new Set(), out = [];
  while (out.length < mines) {
    const r = Math.floor(rng() * rows), c = Math.floor(rng() * cols);
    const safe = dense ? (r === fr && c === fc) : (Math.abs(r - fr) <= 1 && Math.abs(c - fc) <= 1);
    if (!seen.has(r * cols + c) && !safe) { seen.add(r * cols + c); out.push([r, c]); }
  }
  return out;
}

export const levelFromDuelCode = code => ({ E: 'easy', M: 'medium', H: 'hard' }[code[3]]);

export function challengeInfo(type, duelCode = '') {
  if (type === 'duel') return { key: 'x_' + duelCode, level: levelFromDuelCode(duelCode), label: 'Duel' };
  if (type === 'daily') return { key: 'd_' + dayKey(), level: 'medium', label: 'Harian' };
  return { key: 'w_' + weekKey(), level: 'hard', label: 'Mingguan' };
}

// ---- Mode belajar: pelajaran interaktif (M = ranjau tersembunyi, F = ranjau berbendera, S = aman tertutup, . = terbuka) ----
export const LESSONS = [
  { title: 'Membaca angka', sub: 'Satu kotak tertutup', tool: 'flag', rows: ['....', '..M.', '....', '....'],
    text: 'Angka menunjukkan jumlah ranjau di 8 kotak di sekelilingnya. Angka 1 di dekat kotak tertutup ini hanya punya SATU kotak tertutup, jadi kotak itu pasti ranjau. Pilih 🚩 lalu ketuk kotaknya.',
    hint: 'Lihat angka 1 di sekitar kotak tertutup. Tidak ada kotak tertutup lain di dekatnya.',
    done: 'Betul! Jika jumlah kotak tertutup di sekitar angka sama dengan angkanya, semuanya pasti ranjau.' },
  { title: 'Angka terpenuhi', sub: 'Sisanya aman', tool: 'dig', rows: ['....', 'F.S.', '.SS.'],
    text: 'Angka 1 di tengah sudah punya 1 bendera di sampingnya. Artinya semua kotak tertutup lain di sekitarnya AMAN. Pilih ⛏️ lalu gali ketiga kotak tertutup.',
    hint: 'Angka 1 sudah terpenuhi oleh bendera, jadi kotak tertutup lainnya tidak mungkin ranjau.',
    done: 'Betul! Angka yang sudah dipenuhi bendera membuat kotak tertutup lain di sekitarnya aman.' },
  { title: 'Angka 2', sub: 'Dua kotak, dua ranjau', tool: 'flag', rows: ['....', '..M.', '..M.', '....'],
    text: 'Angka 2 di sudut kiri atas kotak tertutup punya tepat DUA kotak tertutup di sekitarnya. Berarti keduanya ranjau. Pasang 🚩 di kedua kotak.',
    hint: 'Hitung kotak tertutup di sekitar angka 2. Jumlahnya sama dengan angkanya.',
    done: 'Betul! Angka sama dengan jumlah kotak tertutup berarti semuanya ranjau.' },
  { title: 'Berpikir berantai', sub: 'Pola 1-1-2-1-1', tool: 'dig', both: true, rows: ['.....', 'SMSMS'],
    text: 'Baris atas berisi 1 1 2 1 1, baris bawah tertutup. Angka 1 paling kiri melihat kotak bawah nomor 1-2, sedangkan angka 1 di sebelahnya melihat kotak 1-3. Keduanya hanya punya 1 ranjau, jadi kotak nomor 3 pasti aman. Selesaikan semuanya: gali kotak aman dan beri 🚩 pada ranjau.',
    hint: 'Bandingkan angka 1 paling kiri (melihat kotak 1-2) dan 1 di sebelahnya (melihat kotak 1-3). Kotak 3 pasti aman. Lalu angka 2 membutuhkan dua ranjau di kotak 2 dan 4.',
    done: 'Hebat! Dengan membandingkan angka yang bersebelahan, kamu bisa menemukan kotak aman lalu menyimpulkan ranjau lainnya.' },
  { title: 'Chord', sub: 'Buka sekaligus', tool: 'dig', rows: ['FSS', 'S.S', 'SSF'],
    text: 'Angka 2 di tengah sudah dikelilingi 2 bendera. Ketuk ANGKA 2-nya untuk membuka semua kotak tertutup di sekitarnya sekaligus (chord).',
    hint: 'Ketuk angka 2 di tengah, bukan kotak tertutupnya.',
    done: 'Mantap! Chord membuka semua tetangga sekaligus asalkan jumlah bendera sama dengan angkanya. Hati-hati: jika benderanya salah, kamu menginjak ranjau.' }
];

