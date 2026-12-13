// Menyiapkan folder www/ untuk Capacitor (APK):
//  1. menyalin berkas web, 2. membuat firebase-config.js dari environment variable,
//  3. (jika ada internet) menyimpan Tailwind, font, dan Firebase secara lokal agar aplikasi bisa dibuka tanpa internet.
// Setiap langkah unduhan opsional: jika gagal, aplikasi tetap memakai CDN.
import { cpSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
const OUT = 'www', e = process.env;
const warn = (m, err) => console.warn('! ' + m + (err ? ': ' + (err.message || err) : ''));
const get = async (url, opt = {}) => { const r = await fetch(url, { ...opt, signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(url + ' -> ' + r.status); return r; };

rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${OUT}/vendor/fonts`, { recursive: true });
for (const f of ['index.html', 'sw.js', 'manifest.webmanifest']) cpSync(f, `${OUT}/${f}`);
cpSync('icons', `${OUT}/icons`, { recursive: true });

if (e.FIREBASE_API_KEY) {
  const cfg = { apiKey: e.FIREBASE_API_KEY, authDomain: e.FIREBASE_AUTH_DOMAIN, projectId: e.FIREBASE_PROJECT_ID, storageBucket: e.FIREBASE_STORAGE_BUCKET, messagingSenderId: e.FIREBASE_MESSAGING_SENDER_ID, appId: e.FIREBASE_APP_ID };
  writeFileSync(`${OUT}/firebase-config.js`, 'window.FIREBASE_CONFIG=' + JSON.stringify(cfg) + ';');
  console.log('✓ firebase-config.js dibuat dari environment variable');
} else if (existsSync('firebase-config.js')) {
  cpSync('firebase-config.js', `${OUT}/firebase-config.js`); console.log('✓ firebase-config.js disalin dari lokal');
} else warn('firebase-config.js tidak ada: login online tidak akan berfungsi (mode offline tetap bisa)');

let html = readFileSync(`${OUT}/index.html`, 'utf8');

try { // Tailwind
  let r; try { r = await get('https://cdn.tailwindcss.com/3.4.17'); } catch { r = await get('https://cdn.tailwindcss.com'); }
  writeFileSync(`${OUT}/vendor/tailwind.js`, await r.text());
  html = html.replace('<script src="https://cdn.tailwindcss.com"></script>', '<script src="vendor/tailwind.js"></script>');
  console.log('✓ Tailwind disimpan lokal');
} catch (err) { warn('Tailwind tetap lewat CDN', err); }

try { // Font Google
  const link = html.match(/<link href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)" rel="stylesheet">/);
  if (!link) throw new Error('tag font tidak ditemukan');
  const ua = { 'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36' };
  let css = await (await get(link[1].replace(/&amp;/g, '&'), { headers: ua })).text(), n = 0;
  for (const m of [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)]) {
    const file = `f${n++}.woff2`;
    writeFileSync(`${OUT}/vendor/fonts/${file}`, Buffer.from(await (await get(m[1])).arrayBuffer()));
    css = css.split(m[1]).join(`fonts/${file}`);
  }
  writeFileSync(`${OUT}/vendor/fonts.css`, css);
  html = html.replace(link[0], '<link href="vendor/fonts.css" rel="stylesheet">');
  console.log(`✓ ${n} berkas font disimpan lokal`);
} catch (err) { warn('Font tetap lewat Google Fonts', err); }

try { // Firebase
  const esbuild = await import('esbuild');
  await esbuild.build({ entryPoints: ['scripts/firebase-entry.js'], bundle: true, format: 'esm', minify: true, outfile: `${OUT}/vendor/firebase.js`, logLevel: 'warning' });
  console.log('✓ Firebase dibundel lokal');
} catch (err) { warn('Firebase tetap lewat CDN', err); }

writeFileSync(`${OUT}/index.html`, html);
console.log('Selesai: folder www/ siap.');
