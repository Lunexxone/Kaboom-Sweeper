// Uji statis: setiap onclick="app.xxx(...)" di HTML harus punya fungsi xxx di window.app.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
test('semua onclick app.* punya implementasi', () => {
  const used = new Set([...html.matchAll(/app\.([A-Za-z]+)\(/g)].map(m => m[1]));
  const body = html.slice(html.indexOf('window.app = {'));
  const missing = [...used].filter(n => !new RegExp('(^|\\n|\\s)(async\\s+)?' + n + '\\s*[(:]|app\\.' + n + '\\s*=').test(body) && !['game'].includes(n));
  assert.deepEqual(missing, []);
});
test('id yang dipakai script ada di HTML', () => {
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  const used = [...html.matchAll(/\$\('([A-Za-z0-9_-]+)'\)/g)].map(m => m[1]);
  assert.deepEqual([...new Set(used)].filter(i => !ids.has(i)), []);
});
test('tidak ada API key di index.html', () => assert.ok(!/AIzaSy[0-9A-Za-z_-]{20,}/.test(html)));
