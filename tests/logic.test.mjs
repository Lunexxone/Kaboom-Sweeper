import test from 'node:test';
import assert from 'node:assert/strict';
import logic from './load-logic.mjs';
const { makeRng, dayKey, weekKey, buildMines, challengeInfo, levelFromDuelCode, LESSONS } = logic;

test('makeRng: seed sama menghasilkan urutan sama, seed beda berbeda', () => {
  const a = makeRng('d_2026-12-08#kaboom'), b = makeRng('d_2026-12-08#kaboom'), c = makeRng('d_2026-12-09#kaboom');
  const A = Array.from({ length: 20 }, a), B = Array.from({ length: 20 }, b), C = Array.from({ length: 20 }, c);
  assert.deepEqual(A, B); assert.notDeepEqual(A, C);
  assert.ok(A.every(x => x >= 0 && x < 1));
});

test('dayKey: format YYYY-MM-DD', () => {
  assert.equal(dayKey(new Date(2026, 11, 12)), '2026-12-12');
  assert.equal(dayKey(new Date(2026, 0, 5)), '2026-01-05');
});

test('weekKey: minggu ISO, termasuk batas tahun', () => {
  assert.equal(weekKey(new Date(2026, 0, 1)), '2026-W01');
  assert.equal(weekKey(new Date(2026, 11, 12)), '2026-W50');
  assert.equal(weekKey(new Date(2024, 11, 30)), '2025-W01'); // Senin, termasuk minggu 1 tahun berikutnya
  assert.equal(weekKey(new Date(2021, 0, 3)), '2020-W53');   // Minggu, masih minggu 53 tahun lalu
});

for (const [name, rows, cols, mines] of [['easy', 9, 9, 10], ['medium', 16, 16, 40], ['hard', 16, 30, 99]]) {
  test(`buildMines ${name}: jumlah pas, unik, di dalam papan, area klik pertama aman`, () => {
    for (const [fr, fc] of [[0, 0], [rows - 1, cols - 1], [Math.floor(rows / 2), Math.floor(cols / 2)]]) {
      const m = buildMines(rows, cols, mines, fr, fc);
      assert.equal(m.length, mines);
      assert.equal(new Set(m.map(([r, c]) => r * cols + c)).size, mines);
      assert.ok(m.every(([r, c]) => r >= 0 && r < rows && c >= 0 && c < cols));
      assert.ok(m.every(([r, c]) => Math.abs(r - fr) > 1 || Math.abs(c - fc) > 1));
    }
  });
}

test('buildMines: papan sama untuk seed sama', () => {
  const x = buildMines(16, 16, 40, 3, 3, makeRng('w_2026-W50#kaboom'));
  const y = buildMines(16, 16, 40, 3, 3, makeRng('w_2026-W50#kaboom'));
  assert.deepEqual(x, y);
});

test('challengeInfo: harian, mingguan, duel', () => {
  assert.equal(challengeInfo('daily').level, 'medium');
  assert.match(challengeInfo('daily').key, /^d_\d{4}-\d{2}-\d{2}$/);
  assert.equal(challengeInfo('weekly').level, 'hard');
  assert.match(challengeInfo('weekly').key, /^w_\d{4}-W\d{2}$/);
  assert.deepEqual(challengeInfo('duel', 'KB-M-7F3Q2K'), { key: 'x_KB-M-7F3Q2K', level: 'medium', label: 'Duel' });
  assert.equal(levelFromDuelCode('KB-E-AAAAAA'), 'easy');
  assert.equal(levelFromDuelCode('KB-H-AAAAAA'), 'hard');
});

// Setiap pelajaran harus bisa diselesaikan dengan logika murni: tepat satu solusi yang cocok dengan kunci jawaban.
function solutions(rows) {
  const H = rows.length, W = rows[0].length, isMine = (r, c) => 'MF'.includes(rows[r][c]);
  const nb = (r, c) => [-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => [r + i, c + j])).filter(([a, b], k) => k !== 4 && a >= 0 && a < H && b >= 0 && b < W);
  const nums = [], unk = [];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    if (rows[r][c] === '.') nums.push([r, c, nb(r, c).filter(([a, b]) => isMine(a, b)).length]);
    if ('MS'.includes(rows[r][c])) unk.push([r, c]);
  }
  let found = [];
  for (let mask = 0; mask < 1 << unk.length; mask++) {
    const asg = new Map(unk.map((u, i) => [u.join(), (mask >> i) & 1]));
    const m = (r, c) => rows[r][c] === 'F' ? 1 : (asg.get(r + ',' + c) || 0);
    if (nums.every(([r, c, v]) => nb(r, c).reduce((s, [a, b]) => s + m(a, b), 0) === v)) found.push(asg);
  }
  const truth = new Map(unk.map(([r, c]) => [r + ',' + c, rows[r][c] === 'M' ? 1 : 0]));
  return { found, truth };
}
LESSONS.forEach((L, i) => test(`pelajaran ${i + 1} (${L.title}): bentuk benar & solusi unik`, () => {
  assert.ok(L.rows.every(r => r.length === L.rows[0].length), 'baris harus sama panjang');
  assert.ok(L.rows.every(r => /^[.MFS]+$/.test(r)), 'karakter hanya . M F S');
  assert.ok(L.text && L.hint && L.done && ['dig', 'flag'].includes(L.tool));
  const { found, truth } = solutions(L.rows);
  assert.equal(found.length, 1);
  assert.deepEqual([...found[0]], [...truth]);
}));
