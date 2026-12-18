// Props for "Chester Carlson": the Astoria slip (taunt object), zinc plate, powder, stamps and the Xerox 914.
import { lambert, makePoster, PALETTE, paintedTexture, place, rng, roundedBox } from 'cutout';
import * as THREE from 'three';

const ink = PALETTE.ink;
function box(w, h, d, color, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Mesh(place(new roundedBox(w, h, d, Math.min(0.03, h / 3)), [x, y, z], [0, ry, 0]), lambert(color));
  m.castShadow = true; m.receiveShadow = true; return m;
}
function flatSheet(color, x, y, z, ry = 0, s = 1) {
  const m = new THREE.Mesh(place(new THREE.BoxGeometry(0.42 * s, 0.015, 0.56 * s), [x, y, z], [0, ry, 0]), lambert(color, { side: THREE.DoubleSide }));
  m.receiveShadow = true; return m;
}

/** The first copy itself — the recurring taunt object. */
export function astoriaSlip() {
  const g = new THREE.Group();
  const p = makePoster({ lines: [['10-22-38', ink, 120], ['ASTORIA', ink, 120]], bg: '#fff8e2', w: 0.52, h: 0.38, post: false });
  g.add(p);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), lambert(PALETTE.truckRed));
  pin.position.set(0, 0.2, 0.03); g.add(pin);
  return g;
}
export function zincPlate() {
  const g = new THREE.Group();
  g.add(box(0.62, 0.04, 0.48, '#8fb8dd', 0, 0.02, 0));
  g.add(box(0.5, 0.015, 0.36, '#5b8fc4', 0, 0.05, 0));
  return g;
}
export function powderJar() {
  const g = new THREE.Group();
  const jar = new THREE.Mesh(place(new THREE.CylinderGeometry(0.09, 0.1, 0.18, 18), [0, 0.09, 0]), lambert('#ffb02e'));
  jar.castShadow = true; g.add(jar);
  const lid = new THREE.Mesh(place(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 18), [0, 0.2, 0]), lambert(PALETTE.truckRed));
  g.add(lid);
  return g;
}
export function paperSheet(color = '#fffdf3') { const g = new THREE.Group(); g.add(flatSheet(color, 0, 0, 0)); return g; }
export function tableWithPlate() {
  const g = new THREE.Group();
  g.add(box(1.7, 0.08, 1.0, '#8a5a34', 0, 0.78, 0));
  for (const [x, z] of [[-0.75, -0.4], [0.75, -0.4], [-0.75, 0.4], [0.75, 0.4]]) g.add(box(0.08, 0.78, 0.08, '#6e4525', x, 0.39, z));
  const plate = zincPlate(); plate.position.set(-0.25, 0.82, 0); g.add(plate);
  const jar = powderJar(); jar.position.set(0.45, 0.82, -0.2); g.add(jar);
  g.add(flatSheet('#fffdf3', 0.35, 0.83, 0.15, 0.15));
  return g;
}
export function stampProp() {
  const g = new THREE.Group();
  g.add(box(0.34, 0.06, 0.22, PALETTE.truckRed, 0, 0.03, 0));
  const handle = new THREE.Mesh(place(new THREE.CylinderGeometry(0.035, 0.045, 0.3, 14), [0, 0.2, 0]), lambert('#6e4525'));
  handle.castShadow = true; g.add(handle);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12).translate(0, 0.37, 0), lambert('#6e4525'));
  g.add(knob);
  return g;
}
export function stampedSheet() {
  const g = new THREE.Group();
  g.add(flatSheet('#fffdf3', 0, 0, 0, 0, 1.4));
  const tex = paintedTexture('ditolak-stamp', 512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h); ctx.strokeStyle = '#c81e1e'; ctx.lineWidth = 16;
    ctx.strokeRect(18, 18, w - 36, h - 36); ctx.fillStyle = '#c81e1e';
    ctx.font = '900 110px Montserrat, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('DITOLAK', w / 2, h / 2 + 6);
  }, { repeat: false });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshLambertMaterial({ map: tex, transparent: true }));
  s.rotation.x = -Math.PI / 2; s.rotation.z = 0.08; s.position.y = 0.012; g.add(s);
  return g;
}
export function paperPile(n = 14, seed = 3, spread = 0.7) {
  const g = new THREE.Group(); const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const s = flatSheet(i % 5 ? '#fffdf3' : '#ffe9dc', (r() - 0.5) * spread, 0.02 + i * 0.018, (r() - 0.5) * spread, (r() - 0.5) * 0.7, 1 + r() * 0.25);
    g.add(s);
  }
  return g;
}
export function carbonSheets() {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) g.add(flatSheet(i % 2 ? '#2b2b3a' : '#8a8fa8', -0.3 + i * 0.18, 0.02 + i * 0.012, (i % 2 - 0.5) * 0.2, i * 0.2));
  const stain = new THREE.Mesh(place(new THREE.CylinderGeometry(0.13, 0.16, 0.015, 16), [0.25, 0.03, 0.2]), lambert('#2b2b3a'));
  g.add(stain);
  return g;
}
export function companySign(text) {
  return makePoster({ lines: [[text, '#ffffff', 130]], bg: '#1f2a44', w: 1.5, h: 0.55, post: false });
}
export function contractSheet() {
  const p = makePoster({ lines: [['LICENSE', ink, 90], ['XEROGRAPHY', ink, 80]], bg: '#fffdf3', w: 0.55, h: 0.7, post: false });
  return p;
}
export function xeroxMachine() {
  const g = new THREE.Group();
  const body = box(1.5, 1.15, 0.95, '#14a89e', 0, 0.72, 0); g.add(body);
  g.add(box(1.55, 0.14, 1.0, '#0d7a72', 0, 1.34, 0));
  g.add(box(1.2, 0.28, 0.7, '#fff6ea', 0, 1.55, 0));
  g.add(box(1.3, 0.1, 0.85, '#2b2b3a', 0, 0.18, 0.05));
  // output tray with fresh pages
  const tray = box(1.1, 0.06, 0.5, '#8a5a34', 0, 0.55, 0.62); tray.rotation.x = 0.12; g.add(tray);
  for (let i = 0; i < 5; i++) { const s = flatSheet('#fffdf3', -0.2 + i * 0.1, 0.62 + i * 0.012, 0.66, i * 0.06); s.rotation.x = 0.12; g.add(s); }
  // control panel buttons
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10).translate(-0.45 + i * 0.3, 1.18, 0.48), lambert(['#e3262b', '#ffd23f', '#2fb84f', '#2f6fe0'][i]));
    g.add(b);
  }
  const label = makePoster({ lines: [['XEROX 914', ink, 120]], bg: '#fff6ea', w: 1.0, h: 0.32, post: false });
  label.position.set(0, 0.95, 0.49); g.add(label);
  // paper feeder on top
  const feed = flatSheet('#fffdf3', 0.1, 1.72, -0.05, 0.1, 1.3); feed.rotation.x = -0.25; g.add(feed);
  g.userData.feed = feed;
  return g;
}
