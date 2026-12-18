// Karakter 2D flat (kepala bulat, badan kacang, anggota garis tipis) digambar di canvas tiap frame,
// lalu ditempel ke bidang yang selalu menghadap kamera di dalam dunia 3D. Terkena cahaya set lewat tint.
import * as THREE from 'three';
import { radial } from './lukis.js';

const TINTA = '#1b1530';
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
// ?tokoh=simple : bentuk anggota tubuh versi lama (garis tipis, tangan bulat, sepatu oval); gerak tetap baru
const SIMPLE = typeof location !== 'undefined' && new URLSearchParams(location.search).get('tokoh') !== 'detail';

// ---- penggambar ----
const campur = (c, t, w) => { const f = (sh) => Math.round(((c >> sh) & 255) * (1 - w) + ((t >> sh) & 255) * w); return `rgb(${f(16)},${f(8)},${f(0)})`; };
function garis(ctx, pts, lebar, warna = TINTA) {
  ctx.strokeStyle = warna; ctx.lineWidth = lebar; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}

function gayaTangan(sisi, sud, s) {
  const e = s['tangan' + sisi]; if (e) return e;
  const ik = s['ik' + sisi]; if (ik && (ik.w ?? 1) > 0.5) return 'genggam';
  const a = Math.abs(sud); return a > 1.7 ? 'tunjuk' : a > 0.85 ? 'buka' : 'santai';
}
// angkat 0..1: kaki diangkat (lutut ditekuk ke luar), untuk langkah tampak depan/belakang tanpa menyilang
function kaki(ctx, x0, y0, sudut, panjang, sepatu, celana, arah = 1, angkat = 0) {
  const lutut = [x0 + Math.sin(sudut) * panjang * 0.5 + arah * angkat * panjang * 0.07, y0 + Math.cos(sudut) * panjang * 0.5 - angkat * panjang * 0.06];
  const sendi2 = sudut * 0.4 - Math.max(0, Math.sin(sudut)) * 0.35;
  const tumit = [lutut[0] + Math.sin(sendi2) * panjang * 0.5 - arah * angkat * panjang * 0.05, lutut[1] + Math.cos(sendi2) * panjang * 0.5 - angkat * panjang * 0.16];
  if (SIMPLE) {
    ctx.save(); ctx.fillStyle = 'rgba(20,12,40,0.25)'; ctx.beginPath(); ctx.ellipse(tumit[0] + arah * 8, tumit[1] + 14, 30, 7, 0, 0, 6.28); ctx.fill(); ctx.restore();
    garis(ctx, [[x0, y0], lutut, tumit], 8);
    ctx.fillStyle = sepatu; ctx.strokeStyle = TINTA; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(tumit[0] + arah * 9, tumit[1] + 3, 20, 10, 0, 0, 6.28); ctx.fill(); ctx.stroke();
    return;
  }
  garis(ctx, [[x0, y0], lutut, tumit], 22, TINTA);
  garis(ctx, [[x0, y0], lutut, tumit], 13, celana || '#2a2a3a');
  // bayangan kontak di lantai
  ctx.save(); ctx.fillStyle = 'rgba(20,12,40,0.28)'; ctx.beginPath(); ctx.ellipse(tumit[0] + arah * 10, tumit[1] + 20, 38, 8, 0, 0, 6.28); ctx.fill(); ctx.restore();
  // sepatu: ujung membulat menghadap keluar, sol putih, ujung (toe cap) dan tali
  ctx.save(); ctx.translate(tumit[0], tumit[1] + 2); ctx.scale(arah, 1);
  ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = TINTA;
  ctx.fillStyle = '#f3efe6'; ctx.beginPath(); ctx.roundRect(-16, 8, 62, 12, 6); ctx.fill(); ctx.stroke();          // sol
  ctx.fillStyle = sepatu; ctx.beginPath(); ctx.moveTo(-15, 10); ctx.lineTo(-15, -12); ctx.quadraticCurveTo(-14, -18, -4, -18); ctx.lineTo(8, -14);
  ctx.quadraticCurveTo(20, -8, 36, -2); ctx.quadraticCurveTo(50, 2, 46, 11); ctx.lineTo(-15, 11); ctx.closePath(); ctx.fill(); ctx.stroke();            // upper
  ctx.strokeStyle = 'rgba(27,21,48,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(26, 8); ctx.quadraticCurveTo(28, -2, 22, -6); ctx.stroke();    // toe cap
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(8, -8); ctx.moveTo(-6, -5); ctx.lineTo(10, -1); ctx.stroke(); // tali
  ctx.restore();
}

function lengan(ctx, x0, y0, sudut, panjang, bengkok, kulit, baju, tebal, gaya = 'santai') {
  const siku = [x0 + Math.sin(sudut) * panjang * 0.5, y0 + Math.cos(sudut) * panjang * 0.5];
  const s2 = sudut + bengkok;
  const pergelangan = [siku[0] + Math.sin(s2) * panjang * 0.5, siku[1] + Math.cos(s2) * panjang * 0.5];
  if (SIMPLE) {
    garis(ctx, [[x0, y0], siku, pergelangan], 7);
    ctx.fillStyle = kulit; ctx.strokeStyle = TINTA; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(pergelangan[0], pergelangan[1], 15, 0, 6.28); ctx.fill(); ctx.stroke();
    return pergelangan;
  }
  garis(ctx, [[x0, y0], siku, pergelangan], tebal + 9, TINTA);
  garis(ctx, [[x0, y0], siku], tebal, baju);
  garis(ctx, [siku, pergelangan], tebal * 0.85, kulit);
  // manset: pinggir lengan baju di pergelangan
  const r = tebal * 1.3, m = x0 < ctx.canvas.width / 2 ? 1 : -1;
  ctx.save(); ctx.translate(pergelangan[0], pergelangan[1]); ctx.rotate(-s2); ctx.scale(m, 1);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = TINTA; ctx.fillStyle = kulit;
  const kap = (x, y0_, y1_, w) => { ctx.beginPath(); ctx.roundRect(x - w / 2, y0_, w, y1_ - y0_, w / 2); ctx.fill(); ctx.stroke(); };
  const jempol = (a, pj) => { ctx.save(); ctx.translate(r * 0.8, r * 0.5); ctx.rotate(a); kap(0, -r * 0.18, pj, r * 0.56); ctx.restore(); };
  const telapak = (h) => { ctx.beginPath(); ctx.roundRect(-r * 0.85, -r * 0.1, r * 1.7, h, r * 0.55); ctx.fill(); ctx.stroke(); };
  if (gaya === 'tunjuk') {          // kepalan + telunjuk lurus
    kap(-r * 0.5, r * 0.6, r * 2.55, r * 0.46); telapak(r * 1.35); jempol(-0.7, r * 0.75);
    ctx.strokeStyle = 'rgba(27,21,48,0.5)'; ctx.lineWidth = 3; for (const x of [-0.1, 0.35]) { ctx.beginPath(); ctx.moveTo(r * x, r * 1.1); ctx.lineTo(r * x, r * 1.3); ctx.stroke(); }
  } else if (gaya === 'buka') {     // telapak terbuka, empat jari merenggang
    telapak(r * 1.2);
    [[-0.62, -0.18], [-0.2, -0.05], [0.22, 0.05], [0.62, 0.2]].forEach(([x, a], i) => { ctx.save(); ctx.translate(r * x, r * 1.05); ctx.rotate(-a); kap(0, 0, r * (1.05 - (i === 3 ? 0.2 : 0) + (i === 1 || i === 2 ? 0.15 : 0)), r * 0.4); ctx.restore(); });
    jempol(-0.9, r * 0.85);
  } else if (gaya === 'genggam') {  // kepalan memegang benda: buku jari + jempol melintang
    telapak(r * 1.5);
    ctx.strokeStyle = 'rgba(27,21,48,0.6)'; ctx.lineWidth = 3.5; for (const x of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.moveTo(r * x, r * 0.7); ctx.lineTo(r * x, r * 1.4); ctx.stroke(); }
    ctx.lineWidth = 5; ctx.strokeStyle = TINTA; ctx.beginPath(); ctx.roundRect(-r * 0.2, r * 0.25, r * 1.1, r * 0.5, r * 0.25); ctx.fill(); ctx.stroke();
  } else {                          // santai: tangan melengkung, jari menekuk ringan
    telapak(r * 1.35);
    ctx.strokeStyle = 'rgba(27,21,48,0.5)'; ctx.lineWidth = 3; for (const x of [-0.45, -0.05, 0.35]) { ctx.beginPath(); ctx.moveTo(r * x, r * 0.8); ctx.lineTo(r * x, r * 1.3); ctx.stroke(); }
    jempol(-0.35, r * 0.8);
  }
  ctx.restore();
  return [pergelangan[0] + Math.sin(s2) * r * 0.9, pergelangan[1] + Math.cos(s2) * r * 0.9];
}


function mata(ctx, x, y, jenis, lihat, kedip, sg, fem, luar) {
  const [lx, ly] = lihat;
  if (kedip > 0.5 || jenis === 'tutup') { garis(ctx, [[x - 17, y + 2], [x + 17, y + 2]], 6); return; }
  if (jenis === 'senang') {
    ctx.strokeStyle = TINTA; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y + 8, 16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); return;
  }
  if (sg && jenis !== 'lebar') { // mata sigma: kelopak berat setengah menutup, tatapan datar
    const ty = fem ? 15 : 12;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = TINTA; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.ellipse(x, y + 2, 22, ty, 0, 0, 6.28); ctx.fill(); ctx.stroke();
    ctx.fillStyle = TINTA; ctx.beginPath(); ctx.arc(x + lx * 8, y + 4 + ly * 3, fem ? 9 : 8, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + lx * 8 - 3, y + 1 + ly * 3, 2.6, 0, 6.28); ctx.fill();
    ctx.fillStyle = fem ? 'rgba(120,70,80,0.4)' : 'rgba(70,50,60,0.55)'; ctx.beginPath(); ctx.ellipse(x, y - 4, 23, fem ? 7 : 9, 0, Math.PI, 6.28); ctx.fill(); // kelopak atas
    garis(ctx, [[x - 25, y - 5], [x + 25, y - 5]], fem ? 8 : 10);
    if (fem) { // bulu mata lentik di sudut luar
      const o = luar || 1; ctx.strokeStyle = TINTA; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const [dy, dl] of [[-6, 16], [-1, 14], [4, 10]]) { ctx.beginPath(); ctx.moveTo(x + o * 22, y + dy); ctx.lineTo(x + o * (22 + dl * 0.8), y + dy - dl * 0.7); ctx.stroke(); }
    } else { ctx.strokeStyle = 'rgba(60,40,60,0.5)'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(x, y + 14, 19, 0.25, Math.PI - 0.25); ctx.stroke(); } // kantung mata
    return;
  }
  const lebar = jenis === 'lebar' ? 24 : 19;
  const tinggi = jenis === 'lebar' ? 28 : (jenis === 'setengah' ? 13 : 21);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = TINTA; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(x, y, lebar, tinggi, 0, 0, 6.28); ctx.fill(); ctx.stroke();
  ctx.fillStyle = TINTA;
  const pr = jenis === 'lebar' ? 5 : 8;
  ctx.beginPath(); ctx.arc(x + lx * 7, y + ly * 6 + (jenis === 'setengah' ? 3 : 0), pr, 0, 6.28); ctx.fill();
  if (jenis === 'setengah') { // kelopak turun, wajah datar ala referensi
    ctx.fillStyle = 'rgba(0,0,0,0)';
    garis(ctx, [[x - lebar - 2, y - 4], [x + lebar + 2, y - 4]], 6);
  }
}

function alis(ctx, x, y, miring, sisi, sg, fem) {
  if (fem && Math.abs(miring) < 0.45) { // alis feminin: tipis melengkung, satu sedikit terangkat
    ctx.strokeStyle = TINTA; ctx.lineWidth = 7; ctx.lineCap = 'round'; const naik = sisi === 1 ? 0 : 7;
    ctx.beginPath(); ctx.moveTo(x - 22, y + 4 - naik * 0.3); ctx.quadraticCurveTo(x, y - 16 - naik, x + 22, y + 2); ctx.stroke(); return;
  }
  if (sg && Math.abs(miring) < 0.45) { // sigma: satu alis turun datar, satu terangkat melengkung
    if (sisi === 1) garis(ctx, [[x - 22, y + 8], [x + 22, y + 2]], 11);
    else { ctx.strokeStyle = TINTA; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 22, y - 2); ctx.quadraticCurveTo(x, y - 30, x + 24, y - 6); ctx.stroke(); }
    return;
  }
  // miring: -1 marah/curiga (ujung dalam turun) .. +1 sedih/cemas (ujung dalam naik). sisi: +1 mata kiri, -1 mata kanan
  garis(ctx, [[x - sisi * 17, y + miring * 10], [x + sisi * 17, y - miring * 10]], 8);
}

function mulut(ctx, x, y, jenis, buka, sg, fem) {
  ctx.strokeStyle = TINTA; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (sg && (jenis === 'datar' || jenis === 'senyum' || jenis === 'senyum-miring')) { // seringai sigma tertutup
    const naik = jenis === 'datar' ? 8 : 16;
    if (fem) { ctx.fillStyle = '#e8587a'; ctx.beginPath(); ctx.moveTo(x - 22, y + 3); ctx.quadraticCurveTo(x + 4, y + 7, x + 28, y + 3 - naik); ctx.quadraticCurveTo(x + 6, y + 24, x - 22, y + 3); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(x - 24, y + 3); ctx.quadraticCurveTo(x + 4, y + 7, x + 30, y + 3 - naik); ctx.stroke();
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 30, y + 3 - naik); ctx.lineTo(x + 36, y - naik - 2); ctx.stroke(); return;
  }
  switch (jenis) {
    case 'senyum':
      ctx.beginPath(); ctx.arc(x, y - 8, 26, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); break;
    case 'senyum-miring':
      ctx.beginPath(); ctx.moveTo(x - 22, y + 2); ctx.quadraticCurveTo(x + 6, y + 14, x + 28, y - 8); ctx.stroke(); break;
    case 'sedih':
      ctx.beginPath(); ctx.arc(x, y + 26, 22, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); break;
    case 'buka': {
      const h = 14 + buka * 26;
      ctx.fillStyle = '#4a1d2e';
      ctx.beginPath(); ctx.ellipse(x, y + h * 0.3, 18 + buka * 6, h, 0, 0, 6.28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e8587a';
      ctx.beginPath(); ctx.ellipse(x, y + h * 0.9, 12, h * 0.35, 0, 0, 6.28); ctx.fill(); break;
    }
    case 'giginya': {
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.roundRect(x - 26, y - 8, 52, 24, 8); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * 13, y - 8); ctx.lineTo(x + i * 13, y + 16); ctx.stroke(); }
      break;
    }
    case 'o':
      ctx.fillStyle = '#4a1d2e'; ctx.beginPath(); ctx.ellipse(x, y + 4, 11, 14, 0, 0, 6.28); ctx.fill(); ctx.stroke(); break;
    default: // datar
      garis(ctx, [[x - 18, y], [x + 18, y]], 6);
  }
}

// kepala berahang tegas (bukan bulat): tengkorak lebar, pipi lurus, dagu kotak
// rambut depan: gaya 'sigma' (disisir ke belakang, bervolume, cambang) atau 'poni' (poni belah tengah)
function rambutDepan(ctx, hx, hy, R, warna, gaya) {
  const g = ctx.createLinearGradient(0, hy - R * 1.3, 0, hy);
  g.addColorStop(0, campur(warna, 0xb08a70, 0.3)); g.addColorStop(0.5, campur(warna, 0, 0)); g.addColorStop(1, campur(warna, 0, 0.25));
  ctx.fillStyle = g; ctx.strokeStyle = TINTA; ctx.lineWidth = 8; ctx.lineJoin = 'round';
  ctx.beginPath();
  if (gaya === 'koma') { // comma hair: tipis, rapat ke kepala, garis rambut sisi tinggi, satu helai melengkung di dahi
    ctx.moveTo(hx - R * 0.9, hy - R * 0.4);
    ctx.bezierCurveTo(hx - R * 1.0, hy - R * 0.9, hx - R * 0.45, hy - R * 1.14, hx + R * 0.08, hy - R * 1.12);
    ctx.bezierCurveTo(hx + R * 0.72, hy - R * 1.1, hx + R * 1.0, hy - R * 0.72, hx + R * 0.9, hy - R * 0.4);
    ctx.lineTo(hx + R * 0.8, hy - R * 0.52);
    ctx.bezierCurveTo(hx + R * 0.66, hy - R * 0.68, hx + R * 0.5, hy - R * 0.72, hx + R * 0.4, hy - R * 0.62);
    ctx.bezierCurveTo(hx + R * 0.46, hy - R * 0.26, hx + R * 0.14, hy - R * 0.0, hx - R * 0.22, hy - R * 0.1);   // ujung koma
    ctx.bezierCurveTo(hx - R * 0.04, hy - R * 0.3, hx - R * 0.1, hy - R * 0.5, hx - R * 0.3, hy - R * 0.64);
    ctx.bezierCurveTo(hx - R * 0.55, hy - R * 0.72, hx - R * 0.74, hy - R * 0.6, hx - R * 0.8, hy - R * 0.5);
  } else if (gaya === 'kuncir') { // rambut rapi belah samping (dikuncir di belakang)
    ctx.moveTo(hx - R * 0.98, hy + R * 0.1);
    ctx.bezierCurveTo(hx - R * 1.06, hy - R * 0.8, hx - R * 0.6, hy - R * 1.12, hx, hy - R * 1.1);
    ctx.bezierCurveTo(hx + R * 0.6, hy - R * 1.12, hx + R * 1.06, hy - R * 0.8, hx + R * 0.98, hy + R * 0.1);
    ctx.lineTo(hx + R * 0.88, hy - R * 0.22);
    ctx.bezierCurveTo(hx + R * 0.6, hy - R * 0.5, hx + R * 0.2, hy - R * 0.64, hx - R * 0.22, hy - R * 0.5);
    ctx.bezierCurveTo(hx - R * 0.5, hy - R * 0.4, hx - R * 0.8, hy - R * 0.3, hx - R * 0.88, hy - R * 0.2);
  } else if (gaya === 'sigma') {
    ctx.moveTo(hx - R * 0.95, hy + R * 0.08);                  // cambang pendek (fade)
    ctx.bezierCurveTo(hx - R * 1.08, hy - R * 0.6, hx - R * 0.9, hy - R * 1.1, hx - R * 0.45, hy - R * 1.22);
    ctx.lineTo(hx - R * 0.3, hy - R * 1.5); ctx.lineTo(hx - R * 0.08, hy - R * 1.28);   // jambul menjulang ke belakang
    ctx.lineTo(hx + R * 0.2, hy - R * 1.62); ctx.lineTo(hx + R * 0.42, hy - R * 1.24);
    ctx.lineTo(hx + R * 0.7, hy - R * 1.4); ctx.lineTo(hx + R * 0.82, hy - R * 1.02);
    ctx.bezierCurveTo(hx + R * 1.06, hy - R * 0.8, hx + R * 1.08, hy - R * 0.4, hx + R * 0.97, hy + R * 0.08);
    ctx.lineTo(hx + R * 0.9, hy + R * 0.08); ctx.lineTo(hx + R * 0.86, hy - R * 0.28);
    ctx.bezierCurveTo(hx + R * 0.55, hy - R * 0.5, hx + R * 0.1, hy - R * 0.72, hx - R * 0.3, hy - R * 0.62);
    ctx.bezierCurveTo(hx - R * 0.65, hy - R * 0.52, hx - R * 0.82, hy - R * 0.3, hx - R * 0.86, hy - R * 0.28);
  } else { // poni belah tengah menutupi sisi dahi
    ctx.moveTo(hx - R * 1.0, hy + R * 0.2);
    ctx.bezierCurveTo(hx - R * 1.1, hy - R * 0.7, hx - R * 0.8, hy - R * 1.2, hx, hy - R * 1.2);
    ctx.bezierCurveTo(hx + R * 0.8, hy - R * 1.2, hx + R * 1.1, hy - R * 0.7, hx + R * 1.0, hy + R * 0.2);
    ctx.bezierCurveTo(hx + R * 0.86, hy - R * 0.2, hx + R * 0.5, hy - R * 0.5, hx + R * 0.04, hy - R * 0.62);
    ctx.bezierCurveTo(hx - R * 0.5, hy - R * 0.5, hx - R * 0.86, hy - R * 0.2, hx - R * 1.0, hy + R * 0.2);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 7; ctx.lineCap = 'round';   // kilau helai rambut
  for (const [a, b, c2] of [[-0.55, -0.95, 0.4], [-0.1, -1.1, 0.5], [0.4, -1.0, 0.45]]) { ctx.beginPath(); ctx.moveTo(hx + R * a, hy - R * 0.62 + (gaya === 'sigma' ? 0 : 10)); ctx.quadraticCurveTo(hx + R * (a + 0.06), hy + R * b * 0.9, hx + R * (a + c2 * 0.5), hy + R * (b - 0.12)); ctx.stroke(); }
}

function jalurKepala(ctx, hx, hy, R, sg, fem) {
  ctx.beginPath();
  if (fem) { // oval feminin: dahi lebar, rahang meruncing lembut, dagu halus
    ctx.moveTo(hx, hy - R);
    ctx.bezierCurveTo(hx + R * 0.68, hy - R, hx + R * 0.98, hy - R * 0.55, hx + R * 0.94, hy - R * 0.02);
    ctx.bezierCurveTo(hx + R * 0.9, hy + R * 0.42, hx + R * 0.66, hy + R * 0.86, hx + R * 0.26, hy + R * 1.06);
    ctx.quadraticCurveTo(hx, hy + R * 1.13, hx - R * 0.26, hy + R * 1.06);
    ctx.bezierCurveTo(hx - R * 0.66, hy + R * 0.86, hx - R * 0.9, hy + R * 0.42, hx - R * 0.94, hy - R * 0.02);
    ctx.bezierCurveTo(hx - R * 0.98, hy - R * 0.55, hx - R * 0.68, hy - R, hx, hy - R);
    ctx.closePath(); return;
  }
  if (!sg) { ctx.ellipse(hx, hy, R, R * 0.97, 0, 0, 6.28); return; }
  ctx.moveTo(hx, hy - R);
  ctx.bezierCurveTo(hx + R * 0.66, hy - R, hx + R * 0.98, hy - R * 0.6, hx + R * 0.95, hy - R * 0.08);
  ctx.bezierCurveTo(hx + R * 0.93, hy + R * 0.3, hx + R * 0.9, hy + R * 0.55, hx + R * 0.76, hy + R * 0.78);
  ctx.lineTo(hx + R * 0.7, hy + R * 1.04);                     // rahang menyudut tegas
  ctx.quadraticCurveTo(hx + R * 0.68, hy + R * 1.3, hx + R * 0.46, hy + R * 1.32);   // dagu kotak menonjol
  ctx.lineTo(hx - R * 0.46, hy + R * 1.32);
  ctx.quadraticCurveTo(hx - R * 0.68, hy + R * 1.3, hx - R * 0.7, hy + R * 1.04);
  ctx.lineTo(hx - R * 0.76, hy + R * 0.78);
  ctx.bezierCurveTo(hx - R * 0.9, hy + R * 0.55, hx - R * 0.93, hy + R * 0.3, hx - R * 0.95, hy - R * 0.08);
  ctx.bezierCurveTo(hx - R * 0.98, hy - R * 0.6, hx - R * 0.66, hy - R, hx, hy - R);
  ctx.closePath();
}

// Gambar satu karakter. p: { warna:{kulit,baju,celana,sepatu,aksen}, topi, rambut, apron }
// lapis (opsional, mode 2.5D): [kaki, badan, lengan, kepala] -> tiap bagian digambar ke kanvas sendiri
export function gambarKarakter(ctx, W, H, p, s, lapis) {
  if (lapis) { for (const l of lapis) l.clearRect(0, 0, W, H); ctx = lapis[0]; } else ctx.clearRect(0, 0, W, H);
  const cx = W / 2;
  const alas = H - 36;                   // y telapak kaki
  const t = s.t || 0;
  const bob = Math.sin(t * 2.2) * 3 + (s.lompat || 0) + (s.jalan ? Math.abs(Math.sin(s.fase)) * 9 : 0);
  const goyang = (s.jalan ? Math.sin(s.fase) : 0);
  const kulit = hex(p.warna.kulit), baju = hex(p.warna.baju), sepatu = hex(p.warna.sepatu);

  const KP = p.kakiPanjang || 245, wB = p.bodi?.l || 1;
  const pinggulY = alas - KP - 5 - bob * 0.3;
  // kaki panjang tipis
  const ayun = s.jalan ? 0.1 : 0.75, angL = s.jalan ? Math.max(0, Math.sin(s.fase)) : 0, angR = s.jalan ? Math.max(0, -Math.sin(s.fase)) : 0;
  kaki(ctx, cx - 20 * wB, pinggulY, goyang * ayun + (s.kakiSudut?.[0] || 0), KP, sepatu, hex(p.warna.celana), -1, angL);
  kaki(ctx, cx + 20 * wB, pinggulY, goyang * ayun + (s.kakiSudut?.[1] || 0), KP, sepatu, hex(p.warna.celana), 1, angR);

  // badan kacang
  if (lapis) ctx = lapis[1];
  const bx = cx, by = pinggulY - 105 - bob;
  ctx.save();
  ctx.translate(bx, by + 70);
  ctx.rotate((s.condong || 0) + goyang * 0.03);
  ctx.translate(-bx, -(by + 70));
  { const gb = ctx.createLinearGradient(bx - 62, by - 20, bx + 40, by + 140); gb.addColorStop(0, campur(p.warna.baju, 0xffffff, 0.22)); gb.addColorStop(0.5, campur(p.warna.baju, 0xffffff, 0)); gb.addColorStop(1, campur(p.warna.baju, 0x3a2a6a, 0.28)); ctx.fillStyle = gb; }
  ctx.strokeStyle = TINTA; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.roundRect(bx - 62 * wB, by - 20, 124 * wB, 160, 56); ctx.fill(); ctx.stroke();
  // bayangan sel (kiri-bawah) agar terasa "terkena cahaya"
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(40,30,110,0.2)';
  ctx.beginPath(); ctx.ellipse(bx + 80, by + 60, 60, 120, 0, 0, 6.28); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = TINTA; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(bx - 62 * wB, by - 20, 124 * wB, 160, 56); ctx.stroke();
  if (p.apron) {
    ctx.fillStyle = hex(p.warna.aksen); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(bx - 40, by + 28, 80, 102, [14, 14, 30, 30]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.roundRect(bx - 22, by + 70, 44, 26, 8); ctx.fill();
  }
  if (p.dasi) {
    ctx.fillStyle = hex(p.warna.aksen); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(bx, by - 18); ctx.lineTo(bx - 14, by + 8); ctx.lineTo(bx, by + 70); ctx.lineTo(bx + 14, by + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (p.syal) { // syal: pita di leher + ekor menjuntai
    ctx.fillStyle = hex(p.syal); ctx.lineWidth = 5; ctx.strokeStyle = TINTA;
    ctx.beginPath(); ctx.roundRect(bx - 58, by - 30, 116, 34, 16); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(bx + 14, by - 2, 34, 90, 10); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(bx + 16, by + 20 + k * 20); ctx.lineTo(bx + 46, by + 20 + k * 20); ctx.stroke(); }
  }
  if (p.tas) { // tali tas menyilang + tas di pinggul
    ctx.strokeStyle = TINTA; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx - 40 * wB, by - 6); ctx.lineTo(bx + 56 * wB, by + 118); ctx.stroke();
    ctx.strokeStyle = hex(p.tas); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(bx - 40 * wB, by - 6); ctx.lineTo(bx + 56 * wB, by + 118); ctx.stroke();
    ctx.fillStyle = hex(p.tas); ctx.strokeStyle = TINTA; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(bx + 36 * wB, by + 96, 62, 56, 10); ctx.fill(); ctx.stroke();
  }
  // lengan (dari bahu), panjang dan tebal; ik{L,R}: target tangan di piksel kanvas
  const bahuY = by + 14, LP = p.lenganPanjang || 215, TB = p.lenganTebal || 20, bajuS = hex(p.warna.baju);
  const selesai = (sisi, sx) => {
    let sud, bk;
    if (sisi === 'L') { sud = (s.lenganL ?? 0.25) + (s.lenganOfset || 0) + goyang * 0.35; bk = (s.bengkokL ?? 0.3) * (s.bengkokSkala ?? 1); } else { sud = -(s.lenganR ?? 0.25) - (s.lenganOfset || 0) + goyang * 0.35; bk = -(s.bengkokR ?? 0.3) * (s.bengkokSkala ?? 1); }
    const ik = s['ik' + sisi];
    if (ik) {
      const dx = ik.x - sx, dy = ik.y - bahuY, d = Math.min(Math.hypot(dx, dy), LP * 0.999), half = Math.acos(d / LP), th = Math.atan2(dx, dy);
      const bend = (sisi === 'L' ? 1 : -1) * 2 * half, sI = th - bend / 2, w = ik.w ?? 1;
      sud += (sI - sud) * w; bk += (bend - bk) * w;
    }
    return [sud, bk];
  };
  s.tg = {};
  if (lapis) { const T = ctx.getTransform(); ctx.restore(); ctx = lapis[2]; ctx.save(); ctx.setTransform(T); }
  { const [a, b] = selesai('L', bx - 60 * wB); s.tg.L = lengan(ctx, bx - 60 * wB, bahuY, a, LP, b, kulit, bajuS, TB, gayaTangan('L', a, s)); }
  const [aR, bR] = selesai('R', bx + 60 * wB);
  const tR = lengan(ctx, bx + 60 * wB, bahuY, aR, LP, bR, kulit, bajuS, TB, gayaTangan('R', aR, s)); s.tg.R = tR;
  if (s.cangkir) { // cangkir kopi di tangan kanan + uap
    const [cxk, cyk] = tR;
    ctx.fillStyle = '#fff6e2'; ctx.strokeStyle = TINTA; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cxk + 22, cyk - 8, 12, -1.2, 1.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cxk - 20, cyk - 26); ctx.lineTo(cxk + 20, cyk - 26); ctx.lineTo(cxk + 14, cyk + 8); ctx.quadraticCurveTo(cxk, cyk + 16, cxk - 14, cyk + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6b3a22'; ctx.beginPath(); ctx.ellipse(cxk, cyk - 26, 20, 5, 0, 0, 6.28); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
    for (const dx of [-8, 8]) { ctx.beginPath(); ctx.moveTo(cxk + dx, cyk - 36); ctx.bezierCurveTo(cxk + dx - 8, cyk - 48, cxk + dx + 8, cyk - 56, cxk + dx, cyk - 70 - Math.sin(t * 3 + dx) * 4); ctx.stroke(); }
  }
  ctx.restore();

  // kepala besar
  if (lapis) ctx = lapis[3];
  const KK = 0.79;                                         // skala kepala: ~38% tinggi total (golden ratio)
  const hx = cx + (s.kepalaX || 0), hy = by - 128 * KK - bob * 1.3 + (s.kepalaY || 0);
  const R = 132;
  ctx.save();
  ctx.translate(hx, hy); ctx.rotate(s.miringKepala || 0); ctx.scale(KK, KK); ctx.translate(-hx, -hy);
  const _lw = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'lineWidth');
  Object.defineProperty(ctx, 'lineWidth', { configurable: true, get() { return _lw.get.call(ctx); }, set(v) { _lw.set.call(ctx, v / KK * 0.92); } }); // tebal garis tidak ikut mengecil
  if (false) { // (diganti rambutDepan)
    ctx.fillStyle = hex(p.warna.rambut || 0x3b2418); ctx.strokeStyle = TINTA; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(hx - 50, hy - R + 24); ctx.quadraticCurveTo(hx - 20, hy - R - 56, hx + 6, hy - R + 4);
    ctx.quadraticCurveTo(hx + 22, hy - R - 70, hx + 60, hy - R + 26); ctx.lineTo(hx - 50, hy - R + 24);
    ctx.fill(); ctx.stroke();
  }
  const fem = !!p.feminin;
  if (fem) { // kuncir kuda di belakang kepala, menjuntai ke sisi kanan layar
    const rc = p.warna.rambut || 0x2a1a16;
    const gh = ctx.createLinearGradient(hx, hy - R * 0.8, hx + R * 1.4, hy + R * 1.2); gh.addColorStop(0, campur(rc, 0x8a6a5a, 0.15)); gh.addColorStop(1, campur(rc, 0, 0.3));
    ctx.fillStyle = gh; ctx.strokeStyle = TINTA; ctx.lineWidth = 8; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(hx + R * 0.55, hy - R * 0.75);
    ctx.bezierCurveTo(hx + R * 1.5, hy - R * 0.95, hx + R * 1.85, hy - R * 0.1, hx + R * 1.5, hy + R * 0.7);
    ctx.bezierCurveTo(hx + R * 1.45, hy + R * 1.05, hx + R * 1.2, hy + R * 1.25, hx + R * 1.3, hy + R * 1.45);
    ctx.bezierCurveTo(hx + R * 1.0, hy + R * 1.2, hx + R * 1.0, hy + R * 0.5, hx + R * 1.1, hy - R * 0.05);
    ctx.bezierCurveTo(hx + R * 1.0, hy - R * 0.4, hx + R * 0.8, hy - R * 0.5, hx + R * 0.55, hy - R * 0.75);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = hex(p.warna.aksen); ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(hx + R * 0.82, hy - R * 0.62, 20, 26, 0.6, 0, 6.28); ctx.fill(); ctx.stroke();   // ikat rambut
  }
  const sg = p.sigma !== false;
  const kg = ctx.createRadialGradient(hx - R * 0.35, hy - R * 0.45, R * 0.1, hx, hy + R * 0.1, R * 1.25);
  kg.addColorStop(0, campur(p.warna.kulit, 0xffffff, 0.38)); kg.addColorStop(0.45, campur(p.warna.kulit, 0xffffff, 0.06)); kg.addColorStop(1, campur(p.warna.kulit, 0xc47a86, 0.34));
  ctx.fillStyle = kg; ctx.strokeStyle = TINTA; ctx.lineWidth = 8;
  jalurKepala(ctx, hx, hy, R, sg, fem); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(70,50,150,0.16)';       // bayangan biru-ungu tipis di tepi jauh dari cahaya
  ctx.beginPath(); ctx.ellipse(hx + 158, hy + 20, 108, 165, 0, 0, 6.28); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';     // sorot
  ctx.beginPath(); ctx.ellipse(hx - 66, hy - 72, 34, 20, -0.6, 0, 6.28); ctx.fill();
  ctx.restore();
  ctx.lineWidth = 8; jalurKepala(ctx, hx, hy, R, sg, fem); ctx.stroke();
  if (fem) rambutDepan(ctx, hx, hy, R, p.warna.rambut || 0x2a1a16, 'kuncir');
  else if (p.rambut) rambutDepan(ctx, hx, hy, R, p.warna.rambut || 0x3b2418, 'koma');
  if (p.gayaRambut) { const rc = hex(p.warna.rambut || 0x2a1a12); ctx.fillStyle = rc; ctx.strokeStyle = TINTA; ctx.lineWidth = 7;
    if (p.gayaRambut === 'keriting') { for (let k = 0; k < 8; k++) { const a = Math.PI * (1.05 + k * 0.127); ctx.beginPath(); ctx.arc(hx + Math.cos(a) * R * 0.95, hy + Math.sin(a) * R * 0.95, 36, 0, 6.28); ctx.fill(); ctx.stroke(); } }
    else if (p.gayaRambut === 'panjang') { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.roundRect(hx + sd * R * 0.98 - 24, hy - R * 0.5, 48, R * 1.6, 22); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(hx, hy - R * 0.62, R * 0.98, R * 0.5, 0, Math.PI, 6.28); ctx.fill(); ctx.stroke(); }
    else if (p.gayaRambut === 'cepak') { ctx.beginPath(); ctx.ellipse(hx, hy - R * 0.68, R * 0.9, R * 0.36, 0, Math.PI, 6.28); ctx.fill(); ctx.stroke(); }
  }
  // pipi
  if (fem && !s.pipi) { ctx.fillStyle = 'rgba(255,110,130,0.32)'; ctx.beginPath(); ctx.ellipse(hx - 76, hy + 44, 22, 13, 0, 0, 6.28); ctx.ellipse(hx + 76, hy + 44, 22, 13, 0, 0, 6.28); ctx.fill(); }
  if (s.pipi) { ctx.fillStyle = 'rgba(255,110,120,0.35)'; ctx.beginPath(); ctx.ellipse(hx - 74, hy + 38, 20, 12, 0, 0, 6.28); ctx.ellipse(hx + 74, hy + 38, 20, 12, 0, 0, 6.28); ctx.fill(); }
  // wajah
  const fx = hx + (s.lihat?.[0] || 0) * 10, fy = hy + 6 + (s.lihat?.[1] || 0) * 6;
  const kedip = ((t + (p.kedipFase || 0)) % 3.4) > 3.28 ? 1 : 0;
  mata(ctx, fx - 46, fy, s.mata || 'normal', s.lihat || [0, 0], kedip, sg, fem, -1);
  mata(ctx, fx + 46, fy, s.mata || 'normal', s.lihat || [0, 0], kedip, sg, fem, 1);
  const ay = fy - 38 - (s.mata === 'lebar' ? 12 : 0);
  alis(ctx, fx - 46, ay, s.alis ?? 0, 1, sg, fem);
  alis(ctx, fx + 46, ay, s.alis ?? 0, -1, sg, fem);
  if (sg) { // hidung, cekungan pipi, belahan dagu
    ctx.strokeStyle = 'rgba(40,25,50,0.8)'; ctx.lineWidth = fem ? 4.5 : 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(fx + 2, fy + 14); ctx.lineTo(fx - 3, fy + 40); ctx.lineTo(fx + 12, fy + 42); ctx.stroke();
    if (!fem) { ctx.strokeStyle = 'rgba(70,40,80,0.45)'; ctx.lineWidth = 5;
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx + sd * 86, fy + 18); ctx.quadraticCurveTo(fx + sd * 70, fy + 52, fx + sd * 58, fy + 84); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(40,25,50,0.6)'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(fx, fy + 138); ctx.lineTo(fx + 2, fy + 152); ctx.stroke(); }
    if (fem) { ctx.fillStyle = '#f2c14a'; ctx.strokeStyle = TINTA; ctx.lineWidth = 4; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + sd * R * 0.93, hy + R * 0.42, 9, 0, 6.28); ctx.fill(); ctx.stroke(); } }
  }
  const buka = s.bicara ? (0.5 + 0.5 * Math.sin(t * 16)) : (s.buka || 0);
  mulut(ctx, fx + (s.mulutX || 0), fy + 62, s.bicara ? 'buka' : (s.mulut || 'datar'), s.bicara ? buka * 0.7 : buka, sg, fem);
  if (p.kacamata) { ctx.strokeStyle = TINTA; ctx.lineWidth = 7; ctx.fillStyle = 'rgba(180,220,255,0.25)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + sd * 46, fy + 2, 36, 32, 0, 0, 6.28); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(fx - 10, fy); ctx.lineTo(fx + 10, fy); ctx.stroke(); }
  if (p.kumis) { ctx.fillStyle = hex(p.warna.rambut || 0x2a1a12); ctx.strokeStyle = TINTA; ctx.lineWidth = 5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(fx + sd * 20, fy + 48, 26, 10, sd * -0.25, 0, 6.28); ctx.fill(); ctx.stroke(); } }
  if (p.topi === 'hijab') {
    ctx.fillStyle = hex(p.warna.aksen); ctx.strokeStyle = TINTA; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.ellipse(hx, hy - 6, R * 1.16, R * 1.22, 0, 0, 6.28); ctx.ellipse(hx, hy + 30, R * 0.84, R * 0.88, 0, 0, 6.28); ctx.fill('evenodd');
    ctx.beginPath(); ctx.ellipse(hx, hy - 6, R * 1.16, R * 1.22, 0, 0, 6.28); ctx.stroke(); ctx.beginPath(); ctx.ellipse(hx, hy + 30, R * 0.84, R * 0.88, 0, 0, 6.28); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(hx - R * 0.95, hy + R * 0.98, R * 1.9, 70, [10, 10, 40, 40]); ctx.fill(); ctx.stroke();
  } else if (p.topi === 'bisbol') {
    ctx.fillStyle = hex(p.warna.aksen); ctx.strokeStyle = TINTA; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(hx, hy - R * 0.5, R * 0.98, R * 0.62, 0, Math.PI, 6.28); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(hx - 20, hy - R * 0.58, R * 1.25, 28, 12); ctx.fill(); ctx.stroke();
  } else if (p.topi === 'helm') {
    ctx.fillStyle = hex(p.warna.aksen); ctx.strokeStyle = TINTA; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.ellipse(hx, hy - R * 0.28, R * 1.08, R * 0.95, 0, Math.PI, 6.28); ctx.lineTo(hx + R * 1.08, hy - R * 0.1); ctx.lineTo(hx - R * 1.08, hy - R * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(hx - R * 0.4, hy - R * 0.8, 30, 14, -0.5, 0, 6.28); ctx.fill();
  }
  // topi / aksesori kepala
  if (p.topi === 'koki') {
    ctx.fillStyle = '#fffdf7'; ctx.lineWidth = 7; ctx.strokeStyle = TINTA;
    ctx.beginPath(); ctx.roundRect(hx - 90, hy - R - 52, 180, 84, 30); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(hx - 100, hy - R - 140, 200, 110, 50); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(60,40,140,0.15)'; ctx.beginPath(); ctx.roundRect(hx + 30, hy - R - 130, 62, 94, 30); ctx.fill();
  } else if (p.topi === 'peci') {
    ctx.fillStyle = '#1e1a2a'; ctx.lineWidth = 7; ctx.strokeStyle = TINTA;
    ctx.beginPath(); ctx.roundRect(hx - 88, hy - R - 34, 176, 86, [30, 30, 8, 8]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.roundRect(hx - 80, hy - R - 28, 60, 30, 14); ctx.fill();
  } else if (p.topi === 'bandana') { // bandana tipis melintang di dahi
    ctx.lineCap = 'round'; ctx.strokeStyle = TINTA; ctx.lineWidth = 21;
    ctx.beginPath(); ctx.moveTo(hx - R * 0.97, hy - R * 0.2); ctx.quadraticCurveTo(hx, hy - R * 0.95, hx + R * 0.97, hy - R * 0.2); ctx.stroke();
    ctx.strokeStyle = hex(p.warna.aksen); ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(hx - R * 0.97, hy - R * 0.2); ctx.quadraticCurveTo(hx, hy - R * 0.95, hx + R * 0.97, hy - R * 0.2); ctx.stroke();
  }
  delete ctx.lineWidth;
  ctx.restore();
}

// ---- objek 3D: potongan kertas berlapis (2.5D) + bayangan siluet di tanah ----
// Kaki, badan, lengan, kepala = 4 lembar bertebal, berjarak sedikit (parallax saat kamera bergerak).
// Lembar menyerong `miring` rad dari arah kamera agar tebal kertas terlihat. ?tokoh2d=datar -> satu lembar seperti dulu.
const DATAR = typeof location !== 'undefined' && new URLSearchParams(location.search).get('tokoh2d') === 'datar';
export class Karakter2D {
  constructor(parameter, { tinggi = 3.0 } = {}) {
    this.p = parameter;
    this.W = 512; this.H = 1024;
    this.tinggi = tinggi;
    const lebar = tinggi * (this.W / this.H), k = tinggi / 3;
    const N = DATAR ? 1 : 4;
    this.kanvasL = []; this.ctxL = []; this.teksL = []; this.bahanL = [];
    this.bidang = new THREE.Group(); this.bidang.position.y = tinggi / 2 - 0.05;
    const geo = new THREE.PlaneGeometry(lebar, tinggi);
    const REF = [0.22, 0.52, 0.52, 0.8], JARAK = [0, 0.08, 0.16, 0.24], TEBAL = [0.012, 0.024, 0.036, 0.048];
    for (let i = 0; i < N; i++) {
      const c = document.createElement('canvas'); c.width = this.W; c.height = this.H;
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
      const m = new THREE.MeshBasicMaterial({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide, fog: false });
      const muka = new THREE.Mesh(geo, m); muka.position.z = JARAK[i] * k; muka.userData.ref = REF[i]; muka.layers.set(1); muka.renderOrder = 2; this.bidang.add(muka);
      if (!DATAR) for (const tb of TEBAL) {   // sisi tebal kertas (warna karton gelap)
        const e = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, color: 0xb7aa96, alphaTest: 0.5, side: THREE.DoubleSide, fog: false }));
        e.position.z = (JARAK[i] - tb) * k; e.userData.ref = REF[i]; e.layers.set(1); e.renderOrder = 2; this.bidang.add(e);
      }
      this.kanvasL.push(c); this.ctxL.push(c.getContext('2d')); this.teksL.push(tx); this.bahanL.push(m);
    }
    this.kanvas = this.kanvasL[0]; this.ctx = this.ctxL[0]; this.tekstur = this.teksL[0]; this.bahan = this.bahanL[0];
    this.akar = new THREE.Group();
    this.akar.add(this.bidang);
    // bayangan kontak kecil di kaki
    const bayang = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.55), new THREE.MeshBasicMaterial({ map: radial('rgba(25,12,55,0.5)'), transparent: true, depthWrite: false }));
    bayang.rotation.x = -Math.PI / 2; bayang.position.y = 0.012; bayang.layers.set(1);
    this.bayang = bayang; this.akar.add(bayang);
    // bayangan siluet jatuh (tekstur gabungan semua lapis, warna hitam transparan)
    this.kanvasS = document.createElement('canvas'); this.kanvasS.width = this.W / 2; this.kanvasS.height = this.H / 2;
    this.teksS = new THREE.CanvasTexture(this.kanvasS);
    const gS = new THREE.PlaneGeometry(lebar, tinggi).translate(0, tinggi / 2 - 0.05, 0).rotateX(-Math.PI / 2);
    this.siluet = new THREE.Mesh(gS, new THREE.MeshBasicMaterial({ map: this.teksS, color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false, fog: false }));
    this.siluet.position.y = 0.02; this.siluet.layers.set(1); this.siluet.renderOrder = 1;
    this.akar.add(this.siluet);
    this.miring = parameter.miring ?? (((parameter.kedipFase || 0) * 7) % 2 < 1 ? 0.2 : -0.2);
    this.keadaan = {};
    this.tint = new THREE.Color(1, 1, 1);
  }
  // keadaan: ekspresi + pose; tint: THREE.Color dari cahaya set
  setel(keadaan, t) {
    this.keadaan = { ...keadaan, t };
    if (this.ctxL.length > 1) gambarKarakter(this.ctxL[0], this.W, this.H, this.p, this.keadaan, this.ctxL);
    else gambarKarakter(this.ctx, this.W, this.H, this.p, this.keadaan);
    if (this.ctxL.length > 1) this._tepiKertas();
    for (const tx of this.teksL) tx.needsUpdate = true;
    for (const m of this.bahanL) m.color.copy(this.tint);
    const g = this.kanvasS.getContext('2d'); g.clearRect(0, 0, this.kanvasS.width, this.kanvasS.height);
    for (const c of this.kanvasL) g.drawImage(c, 0, 0, this.kanvasS.width, this.kanvasS.height);
    this.teksS.needsUpdate = true;
  }
  // tepi putih potongan kertas (die-cut) di sekeliling tiap lapis
  _tepiKertas() {
    if (!this._tmp) { this._tmp = document.createElement('canvas'); this._tmp.width = this.W; this._tmp.height = this.H; }
    const tg = this._tmp.getContext('2d'), R = 3;
    for (const g of this.ctxL) {
      tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, this.W, this.H);
      for (let a = 0; a < 12; a++) tg.drawImage(g.canvas, Math.cos(a * 0.5236) * R, Math.sin(a * 0.5236) * R);
      tg.globalCompositeOperation = 'source-in'; tg.fillStyle = '#1b1530'; tg.fillRect(0, 0, this.W, this.H);
      g.save(); g.globalCompositeOperation = 'destination-over'; g.drawImage(this._tmp, 0, 0); g.restore();
    }
  }
  _lapisLengan() { return this.bidang.children.find((m, i) => m.position.z >= 0.159 * this.tinggi / 3) || this.bidang.children[0]; }
  keCanvas(P) { const b = this._lapisLengan(); b.updateWorldMatrix(true, false); const l = b.worldToLocal(P.clone()), u = this.H / this.tinggi; return [this.W / 2 + l.x * u, this.H / 2 - l.y * u]; }
  dariCanvas(x, y) { const b = this._lapisLengan(); b.updateWorldMatrix(true, false); const u = this.H / this.tinggi; return b.localToWorld(new THREE.Vector3((x - this.W / 2) / u, (this.H / 2 - y) / u, 0)); }
  tanganDunia(sisi) { const t = this.keadaan.tg && this.keadaan.tg[sisi]; return t ? this.dariCanvas(t[0], t[1]) : null; }
  hadapKamera(cam) {
    const d = new THREE.Vector3().subVectors(cam.position, this.akar.position);
    this.bidang.rotation.y = Math.atan2(d.x, d.z) + (DATAR ? 0 : this.miring);
    // koreksi tunduk: lapis yang lebih dekat kamera digeser vertikal sepanjang garis pandang,
    // agar kepala tidak tampak turun/menunduk saat kamera lebih tinggi dari tokoh
    if (!DATAR) { const hd = Math.max(0.5, Math.hypot(d.x, d.z)), camY = d.y - this.bidang.position.y, cz = Math.cos(this.miring);
      for (const m of this.bidang.children) { const refY = (m.userData.ref - 0.5) * this.tinggi, dz = m.position.z * cz; m.position.y = dz * (camY - refY) / hd; const sk = Math.max(0.7, (hd - dz) / hd); m.scale.set(sk, sk, 1); m.position.y += refY * (1 - sk); } }
    this.bayang.rotation.z = 0;
    // bayangan jatuh berlawanan arah matahari; panjang mengikuti tinggi matahari
    const S = Karakter2D.MATAHARI;
    this.siluet.visible = !DATAR && !!S && Karakter2D.KUAT_BAYANG > 0.02;
    if (this.siluet.visible) {
      const h = Math.hypot(S.x, S.z), pj = Math.min(1.5, Math.max(0.45, h / Math.max(0.15, S.y)));
      this.siluet.rotation.y = Math.atan2(S.x, S.z);   // sumbu -z lokal (ujung kepala) menjauhi matahari
      this.siluet.scale.set(1, 1, pj);
      this.siluet.material.opacity = 0.38 * Karakter2D.KUAT_BAYANG;
    }
  }
}
Karakter2D.MATAHARI = null;   // THREE.Vector3 arah KE matahari (set mengisi, mis. D.SUN_DIR)
Karakter2D.KUAT_BAYANG = 1;   // 0..1 (hujan/mendung -> kecil)
