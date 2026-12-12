// Uji Firestore Security Rules. Jalankan: npm run test:rules (butuh Java + Firebase emulator)
import test, { before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';

const P = 'artifacts/app/public/data';
let env;
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'kaboom-test', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 } });
});
after(async () => { await env.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async ctx => {
    const db = ctx.firestore();
    await setDoc(doc(db, `${P}/users/arm`), { username: 'Arm', salt: 's', pinHash: 'h', createdAt: 'x' });
    await setDoc(doc(db, `${P}/sessions/u1`), { username: 'Arm', ts: 1 }); // u1 sudah login sebagai Arm
  });
});
const db = uid => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();

test('users: harus login, id = nama huruf kecil, tanpa field asing, tidak bisa dihapus', async () => {
  await assertFails(getDoc(doc(db(null), `${P}/users/arm`)));
  await assertSucceeds(setDoc(doc(db('u2'), `${P}/users/budi`), { username: 'Budi', salt: 's', pinHash: 'h', createdAt: 'x' }));
  await assertFails(setDoc(doc(db('u2'), `${P}/users/lain`), { username: 'Budi', salt: 's', pinHash: 'h', createdAt: 'x' }));
  await assertFails(setDoc(doc(db('u2'), `${P}/users/cici`), { username: 'Cici', salt: 's', pinHash: 'h', createdAt: 'x', admin: true }));
  await assertFails(deleteDoc(doc(db('u1'), `${P}/users/arm`)));
  await assertFails(setDoc(doc(db('u2'), `${P}/users/arm`), { username: 'Arm', salt: 's', pinHash: 'baru', createdAt: 'x' })); // tidak boleh menimpa akun
});

test('sessions: hanya pemilik uid, dan akun harus ada', async () => {
  await assertSucceeds(setDoc(doc(db('u3'), `${P}/sessions/u3`), { username: 'Arm', ts: 2 }));
  await assertFails(setDoc(doc(db('u3'), `${P}/sessions/u4`), { username: 'Arm', ts: 2 }));
  await assertFails(setDoc(doc(db('u3'), `${P}/sessions/u3`), { username: 'TidakAda', ts: 2 }));
  await assertFails(getDoc(doc(db('u3'), `${P}/sessions/u1`)));
  await assertSucceeds(deleteDoc(doc(db('u1'), `${P}/sessions/u1`)));
});

test('stats: butuh sesi yang cocok dengan nama pemain', async () => {
  const s = { username: 'Arm', played: 3, won: 2, streak: 1, bestStreak: 1, lastDay: '2026-12-12', best: { easy: 30 } };
  await assertSucceeds(setDoc(doc(db('u1'), `${P}/stats/arm`), s));
  await assertFails(setDoc(doc(db('u9'), `${P}/stats/arm`), s));                       // tanpa sesi
  await assertFails(setDoc(doc(db('u1'), `${P}/stats/budi`), { ...s, username: 'Budi' })); // sesi Arm menulis untuk Budi
  await assertFails(setDoc(doc(db('u1'), `${P}/stats/arm`), { ...s, won: 9 }));          // menang > dimainkan
});

test('challenge: sekali per hari, waktu 1-999, nama sesuai sesi', async () => {
  const c = { username: 'Arm', time: 80, key: 'd_2026-12-12', type: 'daily' };
  await assertSucceeds(setDoc(doc(db('u1'), `${P}/challenge/d_2026-12-12_arm`), c));
  await assertFails(setDoc(doc(db('u1'), `${P}/challenge/d_2026-12-12_arm`), { ...c, time: 10 })); // tidak bisa ditimpa
  await assertFails(setDoc(doc(db('u1'), `${P}/challenge/d_2026-12-13_arm`), { ...c, key: 'd_2026-12-13', time: 0 }));
  await assertFails(setDoc(doc(db('u9'), `${P}/challenge/d_2026-12-14_arm`), { ...c, key: 'd_2026-12-14' }));
});

test('leaderboard: hanya rekor yang lebih cepat yang boleh menimpa', async () => {
  const l = t => ({ username: 'Arm', time: t, level: 'easy', date: 'x' });
  await assertSucceeds(setDoc(doc(db('u1'), `${P}/leaderboard/easy_arm`), l(50)));
  await assertSucceeds(setDoc(doc(db('u1'), `${P}/leaderboard/easy_arm`), l(40)));
  await assertFails(setDoc(doc(db('u1'), `${P}/leaderboard/easy_arm`), l(45)));
  await assertFails(setDoc(doc(db('u1'), `${P}/leaderboard/easy_arm`), { ...l(30), level: 'ultra' }));
});
