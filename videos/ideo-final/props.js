// Props for "Pak Budi": solar cardboard cooker, powder, stamps and the sun
import { lambert, makePoster, PALETTE, paintedTexture, place, roundedBox } from 'cutout';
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

/** The cardboard box (solar cooker body) — the main taunt object. */
export function cardboardBox() {
  const g = new THREE.Group();
  // Body of the box
  const body = box(1.2, 0.8, 0.6, '#ffe9dc', 0, 0, 0); g.add(body);
  // Flap
  const flap = box(1.2, 0.2, 0.1, '#f5c6cb', 0, 0.4, 0.3, Math.PI / 6); g.add(flap);
  // Sun poster
  const sunPoster = makePoster({ lines: [['TERMASUK', ink, 100], ['PANAS SURYA', ink, 80]], bg: '#fff8e2', w: 0.8, h: 0.4, post: false });
  sunPoster.position.set(0, 0.5, 0.25); g.add(sunPoster);
  return g;
}
// Powder jar for mixing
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
    ctx.clearRect(0, 0, w, h); ctx.strokeStyle = '#e65c00'; ctx.lineWidth = 12;
    ctx.strokeRect(12, 12, w - 24, h - 24); ctx.fillStyle = '#e65c00';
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
export function companySign(text) {
  return makePoster({ lines: [[text, '#ffffff', 130]], bg: '#1f2a44', w: 1.5, h: 0.55, post: false });
}