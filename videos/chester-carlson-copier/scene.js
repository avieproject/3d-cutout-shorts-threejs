// "The copy machine they laughed at": Chester Carlson and xerography. 16 shots, one per script line,
// each cut on its first word (storyboard.md). Voice: vo.wav (69.4 s), words timed in words.js.
import {
  aimSun, animateFx, buildDesert, buildRoom, Card, falling, film, frameShot, keyedCamera, makePoster, onWords,
  PALETTE, puffCloud, wordAt, World,
} from 'cutout';
import * as THREE from 'three';
import {
  astoriaSlip, carbonSheets, companySign, contractSheet, paperPile, paperSheet, powderJar, stampedSheet,
  stampProp, tableWithPlate, xeroxMachine,
} from './props.js';
import WORDS from './words.js';

const CAST = {
  carlson: { id: 'carlson', body: '#2563eb', pattern: ['collar', 'tie'], tie: PALETTE.ink, hair: 'part', turn: 0.35 },
  exec1: { id: 'exec1', body: '#1f2a44', pattern: ['pinstripe', 'tie'], tie: PALETTE.tieRed, hair: 'part', turn: -0.3 },
  exec2: { id: 'exec2', body: '#34479a', pattern: ['pinstripe', 'tie'], tie: '#ffd23f', hair: 'tuft', turn: 0.25 },
  exec3: { id: 'exec3', body: '#5b2a6e', pattern: ['vest', 'tie'], tie: PALETTE.ink, hair: 'curls', turn: -0.5 },
  haloid: { id: 'haloid', body: PALETTE.outfitOrange, pattern: ['vest', 'collar'], hair: 'part', turn: 0.4 },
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
  const slip = astoriaSlip(); slip.position.set(x, y, z); slip.scale.setScalar(s); w.scene.add(slip); return slip;
}

const SHOTS = onWords(WORDS, [
  { word: 0, size: 'wide', build(s) {            // Di dapur mungil Astoria, Carlson membuat salinan kertas tanpa tinta basah.
    const w = room();
    const t = tableWithPlate(); t.position.set(0, 0, -0.5); w.scene.add(t);
    wallSlip(w, 1.1, 2.0, -2.82, 0.8);
    const c = card(w, 'carlson', [-0.85, 0, 0.1], { pose: 'push', expr: 'happy' });
    c.swaps([{ t: at(7)(s), pose: 'point', expr: 'happy' }]);
    w.scene.add(puffCloud({ at: [-0.25, 0.9, -0.5], r: 0.5, h: 0.5, n: 10, size: 0.25, keys: [[0, 0], [at(9)(s), 0], [at(11)(s), 0.7]] }));
    animateFx(w);
    camera(w, frameShot([c], { size: 'wide', yaw: 0.2, x: 0.42 }), frameShot([c], { size: 'medium', yaw: -0.2, x: 0.5 }), { tm: 1.2, dur: 1.4, seed: 1 });
    return w; } },
  { word: 14, build(s) {           // Dia menggosok pelat seng, lalu kertasnya menempel dan muncullah salinannya.
    const w = room();
    const t = tableWithPlate(); t.position.set(0, 0, -0.4); w.scene.add(t);
    const c = card(w, 'carlson', [0.75, 0, 0.35], { pose: 'hold', expr: 'neutral' });
    c.swaps([{ t: at(20)(s), pose: 'point', expr: 'surprised' }, { t: at(22)(s), expr: 'happy' }]);
    const jar = powderJar(); jar.position.set(0.8, 0.82, -0.5); w.scene.add(jar);
    camera(w, frameShot([c], { size: 'close', yaw: 0.3, x: 0.55 }), frameShot([c], { size: 'medium', yaw: -0.25, x: 0.45 }), { tm: at(19)(s) + 0.3, dur: 0.8, seed: 2 });
    return w; } },
  { word: 24, build(s) {           // Salinan pertamanya tertulis: “10-22-38 ASTORIA”
    const w = room();
    const slip = wallSlip(w, 0, 1.8, -2.82, 1.9);
    const c = card(w, 'carlson', [0.75, 0, -0.6], { pose: 'point', expr: 'happy' });
    c.swaps([{ t: at(27)(s), expr: 'smug' }]);
    w.onUpdate((t) => { slip.rotation.z = 0.03 * Math.sin(t * 2.2); });
    animateFx(w);
    camera(w, frameShot([c, [0, 1.8, -2.82]], { size: 'medium', yaw: 0.05, x: 0.5 }), frameShot([c], { size: 'close', yaw: -0.3, x: 0.45 }), { tm: at(28)(s) - 0.2, dur: 0.9, seed: 3 });
    return w; } },
  { word: 34, build(s) {           // “Salinan kering? Siapa yang mau membayar untuk itu?” tawa eksekutif IBM.
    const w = room();
    const table = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.9).translate(0, 0.78, 0), new THREE.MeshLambertMaterial({ color: '#6e4525' }));
    top.castShadow = true; top.receiveShadow = true; table.add(top); table.position.set(0, 0, -1.2); w.scene.add(table);
    const c = card(w, 'carlson', [-1.25, 0, -0.15], { pose: 'hold', expr: 'stunned' });
    c.hold(astoriaSlip(), { hand: 'hold', scale: 0.8 });
    const e1 = card(w, 'exec1', [-0.55, 0, -1.85], { pose: 'cheer', expr: 'happy', name: 'exec-a' });
    const e2 = card(w, 'exec2', [0.25, 0, -1.95], { pose: 'hips', expr: 'smug', name: 'exec-b' });
    const e3 = card(w, 'exec3', [1.0, 0, -1.85], { pose: 'wave', expr: 'happy', name: 'exec-c' });
    e1.motion.rock = 0.05; e1.motion.rockHz = 2.4; e2.motion.rock = 0.04; e2.motion.rockHz = 2.0;
    e1.swaps([{ t: at(42)(s), expr: 'shout' }]);
    camera(w, frameShot([c, e1, e2, e3], { size: 'full', yaw: -0.12, x: 0.5 }), frameShot([c, e1, e2, e3], { size: 'medium', yaw: 0.08, x: 0.5 }), { tm: at(41)(s), dur: 0.9, seed: 4 });
    return w; } },
  { word: 46, size: 'wide', build(s) {  // Dia mendatangi lebih dari dua puluh perusahaan, termasuk IBM, RCA, dan GE.
    const w = room();
    ['IBM', 'RCA', 'GE'].forEach((name, i) => {
      const sign = companySign(name); sign.position.set(-1.7 + i * 1.7, 1.75, -2.82); sign.scale.setScalar(1.15); w.scene.add(sign);
    });
    const c = card(w, 'carlson', [0, 0, 0.2], { pose: 'walk', expr: 'neutral' });
    c.swaps([{ t: at(53)(s), pose: 'point', expr: 'neutral' }, { t: at(56)(s), pose: 'walk', expr: 'stunned' }]);
    c.motion.hop = { t0: 0, every: 0.42, dur: 0.16, h: 0.035 };
    camera(w, frameShot([c], { size: 'full', yaw: 0.08, x: 0.5, angle: 'eye' }), frameShot([c], { size: 'medium', yaw: -0.22, x: 0.45 }), { tm: 1.0, dur: 1.4, seed: 5 });
    return w; } },
  { word: 58, build(s) {           // Setiap kantor menolaknya, dan stempel DITOLAK bertambah di mejanya.
    const w = room();
    const t = tableWithPlate(); t.position.set(0, 0, -0.6); w.scene.add(t);
    const sheet = stampedSheet(); sheet.position.set(0, 0.85, -0.55); sheet.rotation.y = 0.1; w.scene.add(sheet);
    const pile = paperPile(16, 7); pile.position.set(0.85, 0.82, -0.7); w.scene.add(pile);
    const stamp = stampProp(); stamp.position.set(-0.5, 0.84, -0.4); w.scene.add(stamp);
    const c = card(w, 'carlson', [-0.95, 0, 0.2], { pose: 'push', expr: 'angry' });
    const tStamp = at(62)(s);
    w.onUpdate((t) => { const u = Math.max(0, (t - tStamp)) % 0.9; stamp.position.y = 0.84 + 0.22 * Math.abs(Math.sin(u * 3.4)) * (t >= tStamp ? 1 : 0); });
    c.swaps([{ t: at(63)(s), pose: 'stunned', expr: 'stunned' }]);
    camera(w, frameShot([c], { size: 'medium', yaw: -0.2, x: 0.45, angle: 'high' }), frameShot([c], { size: 'close', yaw: 0.25, x: 0.5 }), { tm: at(62)(s) - 0.2, dur: 0.8, seed: 6 });
    return w; } },
  { word: 67, build(s) {           // Setiap pagi, salinan Astoria itu menatapnya dari dinding dapur.
    const w = room();
    wallSlip(w, -0.4, 2.0, -2.82, 1.3);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.12, 16).translate(0.55, 0.06, 0), new THREE.MeshLambertMaterial({ color: PALETTE.truckRed }));
    const cupG = new THREE.Group(); cupG.add(cup); cupG.position.set(-0.95, 0.82, -0.8); w.scene.add(cupG);
    w.scene.add(puffCloud({ at: [-0.95, 0.95, -0.8], r: 0.25, h: 0.5, n: 8, size: 0.18, keys: [[0, 0.5], [3, 0.8]] }));
    const c = card(w, 'carlson', [0.55, 0, -0.7], { pose: 'stand', expr: 'neutral' });
    c.swaps([{ t: at(72)(s), pose: 'point', expr: 'smug' }]);
    animateFx(w);
    camera(w, frameShot([c], { size: 'medium', yaw: 0.35, x: 0.55 }), frameShot([c], { size: 'close', yaw: -0.15, x: 0.45 }), { tm: at(71)(s), dur: 0.9, seed: 7 });
    return w; } },
  { word: 76, build(s) {           // Tapi dia terus menyempurnakan pelat, bubuk, dan listrik statisnya.
    const w = room();
    const t = tableWithPlate(); t.position.set(0, 0, -0.5); w.scene.add(t);
    const carb = carbonSheets(); carb.position.set(-0.8, 0.84, -0.35); w.scene.add(carb);
    const clean = paperSheet('#fffdf3'); clean.position.set(0.75, 0.84, -0.4); w.scene.add(clean);
    const c = card(w, 'carlson', [0.7, 0, 0.3], { pose: 'hold', expr: 'neutral' });
    c.swaps([{ t: at(79)(s), pose: 'lean', expr: 'smug' }, { t: at(83)(s), expr: 'happy' }]);
    w.scene.add(puffCloud({ at: [-0.25, 1.0, -0.5], r: 0.45, h: 0.5, n: 12, size: 0.22, keys: [[0, 0.2], [at(81)(s), 0.8]] }));
    animateFx(w);
    camera(w, frameShot([c], { size: 'medium', yaw: 0.4, x: 0.5, angle: 'eye' }), frameShot([c], { size: 'close', yaw: -0.2, x: 0.5 }), { tm: at(82)(s) - 0.3, dur: 0.8, seed: 8 });
    return w; } },
  { word: 85, build(s) {           // Lalu perusahaan kecil Haloid di Rochester berani melisensikan temuannya.
    const w = room();
    const con = contractSheet(); con.position.set(0, 1.15, -1.4); w.scene.add(con);
    const c = card(w, 'carlson', [-0.55, 0, -0.7], { pose: 'thumb', expr: 'happy' });
    const h = card(w, 'haloid', [0.55, 0, -0.75], { pose: 'cheer', expr: 'happy', name: 'haloid-boss' });
    h.swaps([{ t: at(91)(s), pose: 'thumb', expr: 'smug' }]);
    camera(w, frameShot([c, h], { size: 'full', yaw: -0.15, x: 0.5 }), frameShot([c, h], { size: 'medium', yaw: 0.25, x: 0.5 }), { tm: at(91)(s) - 0.3, dur: 0.9, seed: 9, wobble: 0.05 });
    return w; } },
  { word: 94, size: 'wide', build(s) {  // Kamu tahu, dua puluh satu tahun kemudian Haloid meluncurkan Xerox 914.
    const w = room();
    const m = xeroxMachine(); m.position.set(0, 0, -1.1); w.scene.add(m);
    const banner = companySign('XEROX 914'); banner.position.set(0, 2.6, -1.6); banner.scale.setScalar(1.6); w.scene.add(banner);
    const c = card(w, 'carlson', [-1.35, 0, -0.2], { pose: 'cheer', expr: 'happy' });
    c.swaps([{ t: at(103)(s), pose: 'point', expr: 'happy' }]);
    const t0 = at(103)(s);
    w.onUpdate((t) => { m.rotation.y = 0.12 * Math.sin(Math.max(0, t - t0) * 0.9); });
    camera(w, frameShot([c, [0, 1.2, -1.1]], { size: 'full', yaw: -0.25, x: 0.5, angle: 'low' }), frameShot([c], { size: 'medium', yaw: 0.2, x: 0.4 }), { tm: at(102)(s) - 0.3, dur: 1.0, seed: 10 });
    return w; } },
  { word: 105, build(s) {          // Mesin itu menyalin halaman demi halaman di atas kertas putih biasa.
    const w = room();
    const m = xeroxMachine(); m.position.set(-0.3, 0, -1.2); w.scene.add(m);
    const pile = paperPile(12, 11); pile.position.set(1.1, 0.02, -0.6); w.scene.add(pile);
    const c = card(w, 'carlson', [1.05, 0, -0.35], { pose: 'push', expr: 'happy' });
    c.swaps([{ t: at(110)(s), expr: 'smug' }]);
    w.onUpdate((t) => { if (m.userData.feed) m.userData.feed.position.x = 0.1 + 0.1 * Math.sin(t * 2.4); });
    camera(w, frameShot([c], { size: 'full', yaw: 0.3, x: 0.55 }), frameShot([c], { size: 'medium', yaw: -0.2, x: 0.45 }), { tm: at(109)(s) - 0.2, dur: 0.9, seed: 11 });
    return w; } },
  { word: 116, build(s) {          // Seperti berteriak lewat bayangan listrik: tulisannya menempel sendiri pada kertas.
    const w = room();
    const m = xeroxMachine(); m.position.set(0, 0, -1.3); m.scale.setScalar(0.9); w.scene.add(m);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5).translate(0, 1.35, -0.75), new THREE.MeshLambertMaterial({ color: '#bfe9ff', emissive: '#7fd3ff', emissiveIntensity: 1.2, transparent: true, opacity: 0.85 }));
    w.scene.add(glow);
    const c = card(w, 'carlson', [-1.0, 0, -0.3], { pose: 'point', expr: 'surprised' });
    c.swaps([{ t: at(121)(s), expr: 'happy' }]);
    w.onUpdate((t) => { glow.material.opacity = 0.55 + 0.3 * Math.sin(t * 3); glow.position.z = -0.75 + 0.05 * Math.sin(t * 1.5); });
    camera(w, frameShot([c], { size: 'close', yaw: -0.35, x: 0.42 }), frameShot([c], { size: 'medium', yaw: 0.2, x: 0.5 }), { tm: at(120)(s) - 0.2, dur: 0.9, seed: 12 });
    return w; } },
  { word: 126, size: 'wide', build(s) { // Kantor-kantor yang dulu menolaknya kini antre membeli mesin yang sama.
    const w = room();
    const m = xeroxMachine(); m.position.set(1.55, 0, -2.1); w.scene.add(m);
    const q1 = card(w, 'exec1', [-1.2, 0, -0.5], { pose: 'walk', expr: 'neutral', name: 'queue-a' });
    const q2 = card(w, 'exec2', [-0.45, 0, -0.2], { pose: 'hips', expr: 'stunned', name: 'queue-b' });
    const q3 = card(w, 'exec3', [0.3, 0, -0.45], { pose: 'point', expr: 'angry', name: 'queue-c' });
    const c = card(w, 'carlson', [1.0, 0, -0.35], { pose: 'thumb', expr: 'smug' });
    q2.swaps([{ t: at(131)(s), pose: 'cheer', expr: 'happy' }]);
    camera(w, frameShot([q1, q2, q3, c], { size: 'full', yaw: 0.12, x: 0.5, angle: 'eye' }), frameShot([q1, q2, q3, c], { size: 'medium', yaw: -0.12, x: 0.5 }), { tm: at(132)(s) - 0.3, dur: 1.0, seed: 13 });
    return w; } },
  { word: 136, build(s) {          // Para eksekutif IBM tenggelam dalam tumpukan kertas salinan dari mesin itu.
    const w = room();
    const pile = paperPile(26, 5, 1.5); pile.position.set(0, 0.02, -1.55); pile.scale.setScalar(1.5); w.scene.add(pile);
    const e1 = card(w, 'exec1', [-0.7, 0, -1.15], { pose: 'stunned', expr: 'stunned', name: 'buried-a' });
    const e2 = card(w, 'exec2', [0.45, 0, -1.3], { pose: 'raise', expr: 'shout', name: 'buried-b' });
    e1.motion.rock = 0.06; e1.motion.rockHz = 3; e2.motion.rock = 0.05; e2.motion.rockHz = 2.6;
    e2.swaps([{ t: at(141)(s), pose: 'stunned', expr: 'stunned' }]);
    w.scene.add(falling({ from: [-0.4, 3.2, -1.2], t0: at(139)(s), every: 0.08, n: 40, spread: 1.3, seed: 4 }));
    animateFx(w);
    const c = card(w, 'carlson', [1.3, 0, -0.4], { pose: 'hips', expr: 'smug' });
    camera(w, frameShot([e1, e2, c], { size: 'full', yaw: 0.15, x: 0.5 }), frameShot([e1, e2, c], { size: 'medium', yaw: -0.15, x: 0.5 }), { tm: at(141)(s) - 0.3, dur: 0.9, seed: 14 });
    return w; } },
  { word: 147, build(s) {          // Carlson tersenyum tenang sambil menempelkan kembali salinan Astoria pertamanya.
    const w = room();
    const slip = wallSlip(w, -0.5, 1.95, -2.82, 1.1);
    const c = card(w, 'carlson', [0.45, 0, -1.1], { pose: 'raise', expr: 'happy' });
    c.swaps([{ t: at(151)(s), pose: 'thumb', expr: 'smug' }]);
    w.onUpdate((t) => { slip.rotation.z = 0.02 * Math.sin(t * 1.8); });
    animateFx(w);
    camera(w, frameShot([c], { size: 'medium', yaw: -0.3, x: 0.5 }), frameShot([c], { size: 'close', yaw: 0.2, x: 0.45 }), { tm: at(152)(s) - 0.3, dur: 0.9, seed: 15 });
    return w; } },
  { word: 156, size: 'wide', build(s) {          // Dan kertas kecil dari dapur itu masih mengejek mereka dari dinding.
    const w = room();
    const slip = wallSlip(w, 0, 2.05, -2.82, 2.1);
    const c = card(w, 'carlson', [-0.9, 0, -1.0], { pose: 'thumb', expr: 'smug' });
    const e = card(w, 'exec1', [1.05, 0, -0.9], { pose: 'stunned', expr: 'stunned', name: 'final-exec' });
    e.swaps([{ t: at(163)(s), pose: 'shrug', expr: 'angry' }]);
    w.onUpdate((t) => { slip.rotation.z = 0.025 * Math.sin(t * 2.6); });
    camera(w, frameShot([c, e], { size: 'full', yaw: 0.15, x: 0.5, angle: 'low' }), K([-1.8, 2.4, 5.2], [0, 1.7, -2], 60), { tm: at(162)(s) - 0.3, dur: 1.2, seed: 16 });
    return w; } },
]);

export default film({ words: WORDS, shots: SHOTS.map((s) => ({ from: s.from, to: s.to, size: s.size, build: () => s.build(s) })) });
