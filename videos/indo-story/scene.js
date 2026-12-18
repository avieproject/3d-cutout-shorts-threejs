// "The solar cooker they laughed at": Pak Budi and the cardboard solar cooker. 16 shots, one per script line,
// each cut on its first word (storyboard.md). Voice: to be recorded/aligned.
import {
  aimSun, animateFx, buildRoom, buildDesert, Card, falling, film, frameShot, keyedCamera, makePoster, onWords,
  PALETTE, puffCloud, wordAt, World,
} from 'cutout';
import * as THREE from 'three';
import {
  cardboardBox, powderJar, stampedSheet, paperPile, companySign,
} from './props.js';
import WORDS from './words.js';

const CAST = {
  budi: { id: 'budi', body: '#2563eb', pattern: ['collar', 'tie'], tie: PALETTE.ink, hair: 'part', turn: 0.35 },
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
function wallSlip(w, x = -0.9, y = 1.95, z = -2.82, s = 1) {
  const slip = new THREE.Group(); // simplified from astoriaSlip
  slip.position.set(x, y, z); slip.scale.setScalar(s); w.scene.add(slip); return slip;
}

const SHOTS = onWords(WORDS, [
  { word: 0, size: 'wide', build(s) {             // Di dapur kecil Yogyakarta, Pak Budi menciptakan panci solar dari kardus dan kaca bekas.
    const w = room();
    const c = card(w, 'budi', [-0.85, 0, 0.1], { pose: 'point', expr: 'happy' });
    w.scene.add(cardboardBox()); cardboardBox().position.set(0, 0, -0.5); w.scene.add(cardboardBox());
    camera(w, frameShot([c], { size: 'wide', yaw: 0.2, x: 0.42 }), frameShot([c], { size: 'medium', yaw: -0.2, x: 0.5 }), { tm: 1.2, dur: 1.4, seed: 1 });
    return w; } },
  { word: 14, build(s) {           // Sobatnya tertawa: "Pak, panci itu hanya kardus, tidak akan panas!"
    const w = room();
    const c = card(w, 'budi', [0.75, 0, 0.35], { pose: 'hold', expr: 'surprised' });
    c.swaps([{ t: at(20)(s), pose: 'point', expr: 'happy' }, { t: at(22)(s), expr: 'happy' }]);
    camera(w, frameShot([c], { size: 'close', yaw: 0.3, x: 0.55 }), frameShot([c], { size: 'medium', yaw: -0.25, x: 0.45 }), { tm: at(19)(s) + 0.3, dur: 0.8, seed: 2 });
    return w; } },
  { word: 24, build(s) {           // Kampung menolak ide: "Membuat masak dengan surya itu mustahil!"
    const w = room();
    const c = card(w, 'budi', [-0.6, 0, -0.3], { pose: 'stunned', expr: 'stunned' });
    const slip = wallSlip(w, -0.4, 2.0, -2.82, 1.3); w.scene.add(slip);
    c.swaps([{ t: at(27)(s), expr: 'smug' }]);
    camera(w, frameShot([c], { size: 'medium', yaw: 0.35, x: 0.55 }), frameShot([c], { size: 'close', yaw: -0.15, x: 0.45 }), { tm: at(28)(s) - 0.2, dur: 0.9, seed: 3 });
    return w; } },
  { word: 34, build(s) {           // Pak Budi terus mencoba campuran cat gelap dan kaca.
    const w = room();
    const c = card(w, 'budi', [0, 0, -0.1], { pose: 'hold', expr: 'neutral' });
    w.onUpdate((t) => { /* experiment animation */ });
    c.swaps([{ t: at(42)(s), pose: 'lean', expr: 'smug' }, { t: at(44)(s), expr: 'happy' }]);
    camera(w, frameShot([c], { size: 'medium', yaw: 0.4, x: 0.5, angle: 'eye' }), frameShot([c], { size: 'close', yaw: -0.2, x: 0.5 }), { tm: at(41)(s), dur: 0.9, seed: 4 });
    return w; } },
  { word: 46, size: 'wide', build(s) {  // Kedua kandang ayamnya gagal terbang saat uji aerodinamika.
    const w = room();
    const c = card(w, 'budi', [0, 0, 0.2], { pose: 'walk', expr: 'neutral' });
    c.swaps([{ t: at(53)(s), pose: 'point', expr: 'neutral' }, { t: at(56)(s), pose: 'walk', expr: 'stunned' }]);
    c.motion.hop = { t0: 0, every: 0.42, dur: 0.16, h: 0.035 };
    camera(w, frameShot([c], { size: 'full', yaw: 0.08, x: 0.5, angle: 'eye' }), frameShot([c], { size: 'medium', yaw: -0.22, x: 0.45 }), { tm: 1.0, dur: 1.4, seed: 5 });
    return w; } },
  { word: 58, build(s) {           // You see, panel surya mampu memanaskan 2 liter air hingga 60°C dalam 40 menit.
    const w = room();
    const c = card(w, 'budi', [-0.95, 0, 0.2], { pose: 'push', expr: 'angry' });
    w.onUpdate((t) => { /* temperature rise visualization */ });
    c.swaps([{ t: at(63)(s), pose: 'stunned', expr: 'stunned' }]);
    camera(w, frameShot([c], { size: 'medium', yaw: -0.2, x: 0.45, angle: 'high' }), frameShot([c], { size: 'close', yaw: 0.25, x: 0.5 }), { tm: at(62)(s) - 0.2, dur: 0.8, seed: 6 });
    return w; } },
  { word: 67, build(s) {           // Seperti bayangannya anak, panas surya itu sekuat listrik butang.
    const w = room();
    const c = card(w, 'budi', [0.55, 0, -0.7], { pose: 'stand', expr: 'neutral' });
    c.swaps([{ t: at(72)(s), pose: 'point', expr: 'smug' }]);
    camera(w, frameShot([c], { size: 'medium', yaw: 0.35, x: 0.55 }), frameShot([c], { size: 'close', yaw: -0.15, x: 0.45 }), { tm: at(71)(s), dur: 0.9, seed: 7 });
    return w; } },
  { word: 76, build(s) {           // Pak Budi memperoleh patent lokal dan peserta pada kompetisi inovasi kampung.
    const w = room();
    const c = card(w, 'budi', [-0.55, 0, -0.7], { pose: 'thumb', expr: 'happy' });
    const h = card(w, 'haloid', [0.55, 0, -0.75], { pose: 'cheer', expr: 'happy', name: 'haloid-boss' });
    h.swaps([{ t: at(91)(s), pose: 'thumb', expr: 'smug' }]);
    camera(w, frameShot([c, h], { size: 'full', yaw: -0.15, x: 0.5 }), frameShot([c, h], { size: 'medium', yaw: 0.25, x: 0.5 }), { tm: at(91)(s) - 0.3, dur: 0.9, seed: 9, wobble: 0.05 });
    return w; } },
  { word: 85, build(s) {           // Pak Budi peserta pada kompetisi inovasi kampung kota Yogyakarta.
    const w = room();
    const con = companySign('INOVASI KAMPUNG'); con.position.set(0, 1.15, -1.4); w.scene.add(con);
    const c = card(w, 'budi', [-0.55, 0, -0.7], { pose: 'thumb', expr: 'happy' });
    const h = card(w, 'haloid', [0.55, 0, -0.75], { pose: 'cheer', expr: 'happy', name: 'haloid-boss' });
    h.swaps([{ t: at(91)(s), pose: 'thumb', expr: 'smug' }]);
    camera(w, frameShot([c, h], { size: 'full', yaw: -0.15, x: 0.5 }), frameShot([c, h], { size: 'medium', yaw: 0.25, x: 0.5 }), { tm: at(91)(s) - 0.3, dur: 0.9, seed: 10, wobble: 0.05 });
    return w; } },
  { word: 94, size: 'wide', build(s) {  // Kamu bisa menciptakan solusi dari barang sederhana.
    const w = room();
    ['SOLAR', 'KARDUS'].forEach((name, i) => {
      const sign = companySign(name); sign.position.set(-1.7 + i * 1.7, 1.75, -2.82); sign.scale.setScalar(1.15); w.scene.add(sign);
    });
    const c = card(w, 'budi', [0, 0, 0], { pose: 'walk', expr: 'neutral' });
    c.swaps([{ t: at(103)(s), pose: 'point', expr: 'neutral' }, { t: at(106)(s), pose: 'walk', expr: 'stunned' }]);
    c.motion.hop = { t0: 0, every: 0.42, dur: 0.16, h: 0.035 };
    camera(w, frameShot([c], { size: 'full', yaw: 0.08, x: 0.5, angle: 'eye' }), frameShot([c], { size: 'medium', yaw: -0.22, x: 0.45 }), { tm: 1.0, dur: 1.4, seed: 11 });
    return w; } },
  { word: 105, build(s) {          // Masa depan energry terbarukan di tangan kita.
    const w = room();
    const c = card(w, 'budi', [1.05, 0, -0.35], { pose: 'push', expr: 'happy' });
    c.swaps([{ t: at(110)(s), expr: 'smug' }]);
    camera(w, frameShot([c], { size: 'full', yaw: 0.3, x: 0.55 }), frameShot([c], { size: 'medium', yaw: -0.2, x: 0.45 }), { tm: at(109)(s) - 0.2, dur: 0.9, seed: 12 });
    return w; } },
  { word: 116, build(s) {          Like bayangannya anak, panas surya teruji.
    const w = room();
    // simple graphic: temperature rising
    const c = card(w, 'budi', [-1.0, 0, -0.3], { pose: 'point', expr: 'surprised' });
    c.swaps([{ t: at(121)(s), expr: 'happy' }]);
    camera(w, frameShot([c], { size: 'close', yaw: -0.35, x: 0.42 }), frameShot([c], { size: 'medium', yaw: 0.2, x: 0.5 }), { tm: at(120)(s) - 0.2, dur: 0.9, seed: 13 });
    return w; } },
  { word: 126, build(s) {          // Setiap orang bisa menciptakan perubahan.
    const w = room();
    const c = card(w, 'budi', [1.0, 0, -0.35], { pose: 'thumb', expr: 'smug' });
    camera(w, frameShot([c], { size: 'full', yaw: 0.12, x: 0.5, angle: 'eye' }), frameShot([c], { size: 'medium', yaw: -0.12, x: 0.5 }), { tm: at(132)(s) - 0.3, dur: 1.0, seed: 14 });
    return w; } },
  { word: 136, build(s) {          // Orang awal dikolakan kemudian menjadi pemimpin tokoh lokal.
    const w = room();
    const e1 = card(w, 'exec1', [-0.7, 0, -1.15], { pose: 'stunned', expr: 'stunned', name: 'exec-a' });
    const e2 = card(w, 'exec2', [0.45, 0, -1.3], { pose: 'raise', expr: 'shout', name: 'exec-b' });
    e1.motion.rock = 0.06; e1.motion.rockHz = 3; e2.motion.rock = 0.05; e2.motion.rockHz = 2.6;
    e2.swaps([{ t: at(141)(s), pose: 'stunned', expr: 'stunned' }]);
    camera(w, frameShot([e1, e2, c], { size: 'full', yaw: 0.15, x: 0.5 }), frameShot([e1, e2, c], { size: 'medium', yaw: -0.15, x: 0.5 }), { tm: at(141)(s) - 0.3, dur: 0.9, seed: 15 });
    return w; } },
  { word: 147, build(s) {          // Pak Budi senyum sambil menempelkan rancangan pertama.
    const w = room();
    const c = card(w, 'budi', [0.45, 0, -1.1], { pose: 'raise', expr: 'happy' });
    c.swaps([{ t: at(151)(s), pose: 'thumb', expr: 'smug' }]);
    camera(w, frameShot([c], { size: 'medium', yaw: -0.3, x: 0.5 }), frameShot([c], { size: 'close', yaw: 0.2, x: 0.45 }), { tm: at(152)(s) - 0.3, dur: 0.9, seed: 16 });
    return w; } },
  { word: 156, size: 'wide', build(s) {          // Dan kecil dari dapur tetap menjadi inspiracinya dari dinding.
    const w = room();
    const c = card(w, 'budi', [-0.9, 0, -1.0], { pose: 'thumb', expr: 'smug' });
    const e = card(w, 'exec1', [1.05, 0, -0.9], { pose: 'stunned', expr: 'stunned', name: 'final-exec' });
    e.swaps([{ t: at(163)(s), pose: 'shrug', expr: 'angry' }]);
    camera(w, frameShot([c, e], { size: 'full', yaw: 0.15, x: 0.5, angle: 'low' }), K([-1.8, 2.4, 5.2], [0, 1.7, -2], 60), { tm: at(162)(s) - 0.3, dur: 1.2, seed: 16 });
    return w; } },
]);

export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });