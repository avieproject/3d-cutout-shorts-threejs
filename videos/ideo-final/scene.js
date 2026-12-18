// "The solar cooker from cardboard: Pak Budi's innovation". 8 shots, one per script line,
// each cut on its first word (storyboard.md). Voice: to be recorded/aligned.
import {
  aimSun, animateFx, buildRoom, Card, falling, film, frameShot, keyedCamera, makePoster, onWords,
  PALETTE, puffCloud, wordAt, World,
} from 'cutout';
import * as THREE from 'three';
import {
  cardboardBox, powderJar, stampedSheet, paperPile, companySign,
} from './props.js';
import WORDS from './words.js';

const CAST = {
  budi: { id: 'budi', body: '#2563eb', pattern: ['collar', 'tie'], tie: PALETTE.ink, hair: 'part', turn: 0.35 },
  exec1: { id: 'exec1', body: '#475569', pattern: ['collar', 'tie'], tie: '#b91c1c', hair: 'part', turn: 0.3 },
  exec2: { id: 'exec2', body: '#334155', pattern: ['collar', 'tie'], tie: '#1d4ed8', hair: 'part', turn: 0.3 },
};

const K = (pos, look, fov = 65) => ({ pos, look, fov });
const at = (i) => (shot) => wordAt(WORDS, shot, i);
function card(w, id, pos, { pose = 'stand', expr = 'neutral', name, contact = true } = {}) {
  return w.addCard(new Card(CAST[id], { pose, expr, name: name || id, contact })).at(...pos);
}
function camera(w, A, B, { tm = 1, dur = 1.1, drift = [0.04, 0, -0.04], wobble = 0.12, seed = 0, sun = null } = {}) {
  if (w.siteSun && sun) aimSun(w.siteSun, A.pos, A.look, sun);
  const nudge = (k, s) => ({ ...k, pos: k.pos.map((v, i) => v + drift[i] * s), look: k.look.map((v, i) => v + drift[i] * s) });
  w.cameraFn = keyedCamera(B ? [{ t: 0, ...A }, { t: tm, ...nudge(A, tm), ease: 'linear' }, { t: tm + dur, ...B }] : [{ t: 0, ...A }], { drift, seed, wobble });
}
function room() { const w = new World({ grade: 'interior' }); buildRoom(w, { poolAt: [0, -0.4] }); return w; }

const SHOTS = onWords(WORDS, [
  { word: 0, size: 'wide', build(s) {             // Bayangkan seseorang mencoba memasak hanya bermodal kardus bekas.
    const w = room();
    const c = card(w, 'budi', [-0.85, 0, 0.1], { pose: 'point', expr: 'happy' });
    w.scene.add(cardboardBox()); cardboardBox().position.set(0, 0, -0.5); w.scene.add(cardboardBox());
    camera(w, frameShot([c], { size: 'wide', yaw: 0.2, x: 0.42 }), frameShot([c], { size: 'medium', yaw: -0.2, x: 0.5 }), { tm: 1.2, dur: 1.4, seed: 1 });
    return w; } },
  { word: 14, build(s) {           // Disambut tawa meremehkan: "Di lingkungan Pak Budi, ide ini awalnya disambut tawa meremehkan"
    const w = room();
    const c = card(w, 'budi', [0.75, 0, 0.35], { pose: 'hold', expr: 'surprised' });
    c.swaps([{ t: at(20)(s), pose: 'point', expr: 'happy' }, { t: at(22)(s), expr: 'happy' }]);
    camera(w, frameShot([c], { size: 'close', yaw: 0.3, x: 0.55 }), frameShot([c], { size: 'medium', yaw: -0.25, x: 0.45 }), { tm: at(19)(s) + 0.3, dur: 0.8, seed: 2 });
    return w; } },
  { word: 24, build(s) {           // Awal: "Saat ia merakit kompor tenaga surya dari kardus dan kaca bekas"
    const w = room();
    const c = card(w, 'budi', [-0.6, 0, -0.3], { pose: 'stunned', expr: 'stunned' });
    c.swaps([{ t: at(27)(s), expr: 'smug' }]);
    camera(w, frameShot([c], { size: 'medium', yaw: 0.35, x: 0.55 }), frameShot([c], { size: 'close', yaw: -0.15, x: 0.45 }), { tm: at(28)(s) - 0.2, dur: 0.9, seed: 3 });
    return w; } },
  { word: 34, build(s) {           // "Saat ia merakit kompor tenaga surya dari kardus dan kaca bekas"
    const w = room();
    const c = card(w, 'budi', [0, 0, -0.1], { pose: 'hold', expr: 'neutral' });
    w.onUpdate((t) => { /* experiment animation */ });
    c.swaps([{ t: at(42)(s), pose: 'lean', expr: 'smug' }, { t: at(44)(s), expr: 'happy' }]);
    camera(w, frameShot([c], { size: 'medium', yaw: 0.4, x: 0.5, angle: 'eye' }), frameShot([c], { size: 'close', yaw: -0.2, x: 0.5 }), { tm: at(41)(s), dur: 0.9, seed: 4 });
    return w; } },
  { word: 46, build(s) {           // Prototipe pertamanya bahkan gagal total
    const w = room();
    const c = card(w, 'budi', [-0.95, 0, 0.2], { pose: 'push', expr: 'angry' });
    w.onUpdate((t) => { /* first prototype failed */ });
    c.swaps([{ t: at(63)(s), pose: 'stunned', expr: 'stunned' }]);
    camera(w, frameShot([c], { size: 'medium', yaw: -0.2, x: 0.45, angle: 'high' }), frameShot([c], { size: 'close', yaw: 0.25, x: 0.5 }), { tm: at(62)(s) - 0.2, dur: 0.8, seed: 6 });
    return w; } },
  { word: 58, build(s) {           // Namun, Pak Budi tak ambil pusing. Ia kembali ke meja kerja, bereksperimen melapisi kardus dengan cat hitam pekat
    const w = room();
    const c = card(w, 'budi', [0.55, 0, -0.7], { pose: 'stand', expr: 'neutral' });
    c.swaps([{ t: at(72)(s), pose: 'point', expr: 'smug' }]);
    camera(w, frameShot([c], { size: 'medium', yaw: 0.35, x: 0.55 }), frameShot([c], { size: 'close', yaw: -0.15, x: 0.45 }), { tm: at(71)(s), dur: 0.9, seed: 7 });
    return w; } },
  { word: 67, build(s) {           // Hasilnya di luar dugaan. Hanya dalam 40 menit, dua liter air berhasil dipanaskan hingga 60 derajat Celcius—sebuah performa yang setara dengan kompor listrik berdaya 2000 watt
    const w = room();
    const c = card(w, 'budi', [-1.0, 0, -0.3], { pose: 'point', expr: 'surprised' });
    c.swaps([{ t: at(121)(s), expr: 'happy' }]);
    camera(w, frameShot([c], { size: 'close', yaw: -0.35, x: 0.42 }), frameShot([c], { size: 'medium', yaw: 0.2, x: 0.5 }), { tm: at(120)(s) - 0.2, dur: 0.9, seed: 13 });
    return w; } },
  { word: 76, build(s) {           // Kini, kompor kardus buatan Pak Budi telah mengantongi paten dan menjadi inspirasi utama kompetisi inovasi di desanya
    const w = room();
    const c = card(w, 'budi', [1.0, 0, -0.35], { pose: 'thumb', expr: 'smug' });
    camera(w, frameShot([c], { size: 'full', yaw: 0.12, x: 0.5, angle: 'eye' }), frameShot([c], { size: 'medium', yaw: -0.12, x: 0.5 }), { tm: at(132)(s) - 0.3, dur: 1.0, seed: 14 });
    return w; } },
  { word: 85, build(s) {           // Inovasi sejati tidak selalu lahir dari laboratorium canggih, melainkan dari ketekunan melihat peluang
    const w = room();
    const e1 = card(w, 'exec1', [-0.7, 0, -1.15], { pose: 'stunned', expr: 'stunned', name: 'exec-a' });
    const e2 = card(w, 'exec2', [0.45, 0, -1.3], { pose: 'raise', expr: 'shout', name: 'exec-b' });
    e1.motion.rock = 0.06; e1.motion.rockHz = 3; e2.motion.rock = 0.05; e2.motion.rockHz = 2.6;
  const c = card(w, 'budi', [0, 0, 0.2], { pose: 'hold', expr: 'surprised' });
    e2.swaps([{ t: at(141)(s), pose: 'stunned', expr: 'stunned' }]);
    camera(w, frameShot([e1, e2, c], { size: 'full', yaw: 0.15, x: 0.5 }), frameShot([e1, e2, c], { size: 'medium', yaw: -0.15, x: 0.5 }), { tm: at(141)(s) - 0.3, dur: 0.9, seed: 15 });
    return w; } },
  { word: 147, build(s) {          // Menurut kamu, barang bekas apa lagi yang punya potensi luar besar? Yuk, berbagi ide di kolom komentar.
    const w = room();
    const c = card(w, 'budi', [-0.7, 0, -1.15], { pose: 'point', expr: 'surprised' });
    c.swaps([{ t: at(163)(s), expr: 'happy' }]);
    camera(w, frameShot([c], { size: 'close', yaw: -0.35, x: 0.42 }), frameShot([c], { size: 'medium', yaw: 0.2, x: 0.5 }), { tm: at(162)(s) - 0.2, dur: 0.9, seed: 16 });
    return w; } },
]);

export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });