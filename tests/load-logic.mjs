// Mengambil blok LOGIC dari index.html supaya yang diuji adalah kode yang benar-benar dipakai game.
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const m = html.match(/\/\* LOGIC:START[\s\S]*?\*\/([\s\S]*?)\/\* LOGIC:END \*\//);
if (!m) throw new Error('Blok LOGIC:START/LOGIC:END tidak ditemukan di index.html');
const code = m[1] + '\nexport { dayKey, weekKey, makeRng, buildMines, levelFromDuelCode, challengeInfo, LESSONS };';
export default await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
