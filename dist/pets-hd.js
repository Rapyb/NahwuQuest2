'use strict';
// NAHWUTOPIA — set pet unggulan (Naga, Singa, Rubah) resolusi tinggi.
// Digambar dengan "rig" bagian tubuh + shading cahaya kiri-atas, lalu garis tepi berwarna per pet,
// sehingga setiap frame (diam, jalan, lari, lompat, sedih, depan, belakang) konsisten.
const HDL = (() => { const v = [-0.55, -0.72, 0.42], m = Math.hypot(...v); return v.map(x => x / m); })();
function hdShade(nx, ny) { const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); const b = nx * HDL[0] + ny * HDL[1] + nz * HDL[2]; return b < -.12 ? 0 : b < .22 ? 1 : b < .56 ? 2 : b < .84 ? 3 : 4; }
function hdNoise(x, y, s = 7) { const n = Math.sin(Math.floor(x / 2) * 12.99 + Math.floor(y / 2) * 78.23 + s) * 43758.55; return n - Math.floor(n); }
class HdBuf {
  constructor(w, h, oy = 0) { this.oy = oy; this.w = w; this.h = h + oy; this.c = new Array(w * this.h).fill(null); }
  set(x, y, col) { x = Math.round(x); y = Math.round(y) + this.oy; if (x < 0 || y < 0 || x >= this.w || y >= this.h || !col) return; this.c[y * this.w + x] = col; }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.c[y * this.w + x]; }
  rect(x, y, w, h, col) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, col); }
  ell(cx, cy, rx, ry, ramp, o = {}) {
    const rot = (o.rot || 0) * Math.PI / 180, cs = Math.cos(rot), sn = Math.sin(rot), R = Math.max(rx, ry) + 1, shift = o.shift || 0;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + .5 - cx, dy = y + .5 - cy, u = (dx * cs + dy * sn) / rx, v = (-dx * sn + dy * cs) / ry;
      if (u * u + v * v > 1) continue;
      if (o.clip && !o.clip(x, y)) continue;
      const nx = u * cs - v * sn, ny = u * sn + v * cs;
      let k = (o.flat != null ? o.flat : hdShade(nx * .92, ny * .92)) + shift;
      if (o.noise) k += hdNoise(x, y, o.seed) > .72 ? 1 : hdNoise(x + 3, y + 5, o.seed) < .2 ? -1 : 0;
      this.set(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, k))]);
    }
  }
  cap(x1, y1, x2, y2, r1, r2, ramp, o = {}) {
    const minx = Math.floor(Math.min(x1, x2) - Math.max(r1, r2) - 1), maxx = Math.ceil(Math.max(x1, x2) + Math.max(r1, r2) + 1);
    const miny = Math.floor(Math.min(y1, y2) - Math.max(r1, r2) - 1), maxy = Math.ceil(Math.max(y1, y2) + Math.max(r1, r2) + 1);
    const vx = x2 - x1, vy = y2 - y1, L2 = vx * vx + vy * vy || 1, shift = o.shift || 0;
    for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
      const px = x + .5, py = y + .5; let t = ((px - x1) * vx + (py - y1) * vy) / L2; t = Math.max(0, Math.min(1, t));
      const qx = x1 + vx * t, qy = y1 + vy * t, r = r1 + (r2 - r1) * t, d = Math.hypot(px - qx, py - qy);
      if (d > r) continue;
      const k = (o.flat != null ? o.flat : hdShade((px - qx) / (r + .3), (py - qy) / (r + .3))) + shift;
      this.set(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, k))]);
    }
  }
  chain(pts, radii, ramp, o) { for (let i = 0; i < pts.length - 1; i++) this.cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], radii[i], radii[i + 1], ramp, o); }
  poly(pts, colFn) {
    const ys = pts.map(p => p[1]), xs = pts.map(p => p[0]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
      let inside = false; const px = x + .5, py = y + .5;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside; }
      if (inside) this.set(x, y, typeof colFn === 'function' ? colFn(x, y) : colFn);
    }
  }
  spiky(cx, cy, rx, ry, ramp, spikes, amp, seed, o = {}) { // surai / bulu bergerigi
    const R = Math.max(rx, ry) * (1 + amp) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + .5 - cx, dy = y + .5 - cy, th = Math.atan2(dy, dx), jag = 1 + amp * (Math.abs(Math.sin(th * spikes + seed)) * .8 + Math.sin(th * spikes * 2.3 + seed * 2) * .2);
      const u = dx / (rx * jag), v = dy / (ry * jag); if (u * u + v * v > 1) continue;
      let k = hdShade(dx / (rx * 1.1), dy / (ry * 1.1)) + (o.shift || 0);
      const n = hdNoise(x, y, seed * 9); k += n > .7 ? 1 : n < .22 ? -1 : 0;
      this.set(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, k))]);
    }
  }
  outline(col) {
    const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) add.push([x, y]);
    for (const [x, y] of add) this.c[y * this.w + x] = col;
  }
  render(canvas) {
    canvas.width = this.w; canvas.height = this.h; const g = canvas.getContext('2d'), img = g.createImageData(this.w, this.h), a = img.data;
    this.c.forEach((col, i) => { if (!col) return; a[i * 4] = parseInt(col.slice(1, 3), 16); a[i * 4 + 1] = parseInt(col.slice(3, 5), 16); a[i * 4 + 2] = parseInt(col.slice(5, 7), 16); a[i * 4 + 3] = 255; });
    g.putImageData(img, 0, 0);
  }
}
// kaki dua ruas: sudut dari vertikal (+ = maju ke kanan), tekukan lutut
function hdLeg(b, hx, hy, len, ang, knee, ramp, o = {}) {
  const a1 = ang * Math.PI / 180, a2 = (ang + knee) * Math.PI / 180, l1 = len * .52, l2 = len * .5;
  const kx = hx + Math.sin(a1) * l1, ky = hy + Math.cos(a1) * l1, fx = kx + Math.sin(a2) * l2, fy = ky + Math.cos(a2) * l2;
  b.cap(hx, hy, kx, ky, o.r1 || 2.6, o.r2 || 2, ramp, { shift: o.shift });
  b.cap(kx, ky, fx, fy, o.r2 || 2, o.r3 || 1.7, o.lower || ramp, { shift: o.shift });
  b.ell(fx + (o.toe || 1), fy - .4, o.paw || 2.6, 1.5, o.pawRamp || o.lower || ramp, { shift: o.shift });
  if (o.claws) { b.set(fx + 3, fy, o.claws); b.set(fx + 1.5, fy + .5, o.claws); }
  return [fx, fy];
}
// --- parameter animasi bersama --------------------------------------------
const hdAnims = { idle: 4, walk: 6, run: 4, jump: 3, sad: 2 };
function hdPose(anim, f) {
  const P = { bob: 0, st: 1, hd: 0, tail: 0, blink: false, legs: [[0, 0], [0, 0], [0, 0], [0, 0]], wing: .5, mood: 'calm', ear: 0, mane: 0, lean: 0 };
  if (anim === 'idle') { P.bob = [0, 0, .7, .7][f % 4]; P.tail = Math.sin(f * Math.PI / 2) * 6; P.blink = f % 4 === 3; P.wing = [.35, .4, .45, .4][f % 4]; P.mane = f % 2 * .6; P.ear = f === 1 ? 1 : 0; }
  if (anim === 'walk') { const t = f / 6 * Math.PI * 2; const L = ph => { const s = Math.sin(t + ph), c = Math.cos(t + ph); return [s * 22, c > 0 ? -c * 26 : 0]; };
    const back = ph => { const [a, k] = L(ph); return [a, -k]; }; P.legs = [back(0), L(Math.PI), back(Math.PI), L(0)]; P.bob = -Math.abs(Math.sin(t)) * 1.2; P.tail = Math.sin(t) * 8; P.wing = .45 + Math.sin(t) * .1; P.mane = Math.abs(Math.sin(t)) * .8; }
  if (anim === 'run') { const F = [[-34, 30], [8, 0], [38, -10], [0, -20]][f % 4], B = [[30, -10], [-6, 30], [-38, 10], [-10, 0]][f % 4];
    P.legs = [[B[0] * .85 + 4, B[1]], [F[0] * .85 - 4, F[1]], B, F]; P.bob = [-1, -3, -4, -1][f % 4]; P.st = [.96, 1.02, 1.08, 1][f % 4]; P.tail = [-6, 4, 10, 2][f % 4]; P.wing = [.2, .8, 1, .4][f % 4]; P.mane = [0, 1, 1.4, .4][f % 4]; P.lean = -2; }
  if (anim === 'jump') { P.legs = [[[-15, 40], [15, -40], [-15, 40], [15, -40]], [[-40, 15], [38, -15], [-40, 15], [38, -15]], [[-8, 10], [10, -10], [-8, 10], [10, -10]]][f % 3];
    P.bob = [3, -9, 0][f % 3]; P.tail = [0, 12, 4][f % 3]; P.wing = [.2, 1, .5][f % 3]; P.mood = f === 1 ? 'happy' : 'calm'; P.mane = [0, 1.5, .6][f % 3]; }
  if (anim === 'sad') { P.hd = 3; P.tail = -10; P.mood = 'sad'; P.ear = -2; P.bob = f % 2 * .5; P.wing = .1; }
  if (anim === 'front' || anim === 'back') { P.bob = f % 2 * .7; P.blink = false; P.wing = .4 + f % 2 * .2; P.tail = f % 2 * 4; }
  return P;
}
function hdEye(b, x, y, mood, blink, iris, o = {}) {
  // mata besar imut: 3×4 dengan dua kilau + pipi merona
  const K = o.ink || '#1a0e1e';
  if (!o.noBlush) b.rect(x - 1, y + 5, 3, 1, '#ff9ab4');
  if (blink) { b.rect(x - 1, y + 2, 4, 1, K); return; }
  if (mood === 'happy') { b.set(x - 1, y + 2, K); b.set(x, y + 1, K); b.set(x + 1, y, K); b.set(x + 2, y + 1, K); b.set(x + 3, y + 2, K); return; }
  b.rect(x, y, 3, 4, K);
  if (iris) b.rect(x, y + 2, 3, 2, iris);
  b.set(x + 1, y + 3, K);
  b.rect(x, y, 2, 2, '#ffffff'); b.set(x + 2, y + 3, '#ffffff');
  if (mood === 'sad') { b.set(x - 1, y - 2, K); b.set(x, y - 1, K); b.set(x + 1, y - 1, K); b.rect(x - 1, y + 4, 1, 2, '#7fd0ff'); }
}

// =================== SINGA ===================
const LION = { body: ['#5e2e22', '#9a5434', '#d48a5a', '#efb784', '#ffdcb0'], face: ['#8a4a30', '#c47a50', '#eaa878', '#f8cc9c', '#ffe6c4'],
  mane: ['#4a1814', '#8a2e18', '#c85a18', '#ec8c1c', '#ffc040', '#ffe27a'], tuft: ['#2a0e0e', '#4a1a14', '#7a2a1a', '#a03a1e', '#c85a24'], line: '#2a1210' };
function drawLionHD(canvas, anim = 'idle', f = 0) {
  const W = 64, H = 50, G = 47, b = new HdBuf(W, H, 10), P = hdPose(anim, f), by = 35 + P.bob;
  const leg = (i, hx, hy, shift) => hdLeg(b, hx, hy, G - hy, P.legs[i][0] * .8, P.legs[i][1] * .8, LION.body, { shift, r1: 3.2, r2: 2.6, r3: 2.4, paw: 3.2, pawRamp: LION.face });
  const tw = P.tail, tp = [[18, by - 3], [13, by - 3], [10, by + 1 + tw * .2], [8 + tw * .25, by + 5 + tw * .3]];
  b.chain(tp, [1.6, 1.4, 1.3, 1.2], LION.body);
  b.spiky(tp[3][0], tp[3][1] + 1, 2.8, 3.2, LION.tuft, 5, .3, 3);
  leg(0, 22, by + 2, -1); leg(1, 33, by + 2, -1);
  b.ell(27, by, 11 * P.st, 7.6, LION.body);
  b.ell(22, by + 1, 5.6, 6.4, LION.body, { rot: -10 });
  leg(2, 24, by + 3, 0);
  const hx = 43, hy = 21 + P.bob + P.hd, mb = P.mane;
  b.spiky(hx - 2, hy + 1 - mb * .5, 13.5 + mb * .4, 14 + mb * .3, LION.mane, 8, .2, 2.2);
  leg(3, 35, by + 3, 0);
  b.ell(hx - 4, hy - 9, 3, 2.8, LION.face); b.set(hx - 4, hy - 9, '#e07a7a');
  b.ell(hx + 1, hy, 8.8, 8.2, LION.face);
  b.ell(hx + 6, hy + 3.6, 4.2, 3.2, LION.face, { shift: 1 });
  b.ell(hx + 5, hy + 6.4, 2.6, 1.6, LION.face, { shift: 1 });
  b.rect(hx + 8, hy + 1, 3, 2, '#4a2024'); b.set(hx + 8, hy + 1, '#8a5050');
  if (P.mood === 'happy') { b.rect(hx + 5, hy + 5, 3, 2, '#7a2a30'); b.set(hx + 6, hy + 6, '#ff8fa0'); } else { b.set(hx + 5, hy + 5, '#7a3a30'); b.set(hx + 7, hy + 5, '#7a3a30'); }
  hdEye(b, hx + 2, hy - 4, P.mood, P.blink, '#c87a10', { ink: '#2a1210' });
  b.outline(LION.line);
  b.render(canvas);
}
function lionFront(b, P, canvas) {
  const cx = 32, hy = 18 + P.bob;
  b.ell(cx, 34, 10, 8, LION.body);
  b.cap(cx + 12, 33, cx + 15, 40 + P.tail * .3, 1.4, 1.2, LION.body); b.spiky(cx + 15, 42 + P.tail * .3, 2.2, 2.6, LION.tuft, 5, .3, 2);
  b.spiky(cx, hy, 14, 14, LION.mane, 9, .2, 1.3);
  for (const lx of [cx - 5, cx + 5]) { b.cap(lx, 33, lx, 45, 3, 2.4, LION.body); b.ell(lx, 46, 3.4, 1.8, LION.face); }
  b.ell(cx - 7, hy - 9, 2.6, 2.4, LION.face); b.ell(cx + 7, hy - 9, 2.6, 2.4, LION.face);
  b.ell(cx, hy + 1, 8, 7.6, LION.face);
  b.ell(cx, hy + 5, 4.6, 3.4, LION.face, { shift: 1 });
  b.rect(cx - 1, hy + 2, 3, 2, '#4a2024'); b.rect(cx - 1, hy + 6, 3, 1, '#7a3a30');
  hdEye(b, cx - 4, hy - 2, 'calm', false, '#e8a020'); hdEye(b, cx + 3, hy - 2, 'calm', false, '#e8a020');
  b.rect(cx - 5, hy - 4, 3, 1, LION.face[0]); b.rect(cx + 3, hy - 4, 3, 1, LION.face[0]);
  b.outline(LION.line); b.render(canvas);
}
function lionBack(b, P, canvas) {
  const cx = 32;
  for (const lx of [cx - 6, cx + 6]) { b.cap(lx, 32, lx, 45, 3.6, 2.4, LION.body); b.ell(lx, 46, 3.4, 1.8, LION.face, { shift: -1 }); }
  b.ell(cx, 31 + P.bob, 11, 9.5, LION.body);
  b.spiky(cx, 16 + P.bob, 13, 12, LION.mane, 9, .22, 2.6);
  b.ell(cx - 7, 7 + P.bob, 2.6, 2.4, LION.face); b.ell(cx + 7, 7 + P.bob, 2.6, 2.4, LION.face);
  const tw = P.tail; b.chain([[cx, 33], [cx + 1, 38], [cx + 2 + tw * .3, 42]], [1.6, 1.4, 1.2], LION.body); b.spiky(cx + 2 + tw * .3, 44, 2.4, 2.8, LION.tuft, 5, .3, 3);
  b.outline(LION.line); b.render(canvas);
}

// =================== RUBAH ===================
const FOX = { fur: ['#4a1410', '#902a18', '#d4521c', '#f47e26', '#ffae58'], white: ['#7a6a92', '#b8aacb', '#e4dcee', '#fbf8ff', '#ffffff'], sock: ['#1a0e1e', '#2a1a2e', '#3e2a40', '#56405a', '#6a5470'], line: '#28101e' };
function drawFoxHD(canvas, anim = 'idle', f = 0) {
  const W = 60, H = 46, G = 43, b = new HdBuf(W, H, 8), P = hdPose(anim, f);
  if (anim === 'idle' || anim === 'sad') return foxSit(b, P, canvas);
  const by = 31 + P.bob;
  const leg = (i, hx, hy, shift) => hdLeg(b, hx, hy, G - hy, P.legs[i][0] * .85, P.legs[i][1] * .85, FOX.fur, { shift, r1: 2.4, r2: 1.8, r3: 1.6, paw: 2.2, lower: FOX.sock, pawRamp: FOX.sock });
  const tw = P.tail * .5, tail = [[18, by - 1], [12, by - 4 + tw * .3], [7, by - 5 + tw * .6], [4, by - 4 + tw]];
  b.chain(tail, [3.6, 5.8, 6, 4.4], FOX.fur);
  b.ell(tail[3][0], tail[3][1], 3.6, 3.4, FOX.white);
  leg(0, 20, by + 1, -1); leg(1, 31, by + 1, -1);
  b.ell(25, by, 9 * P.st, 5.8, FOX.fur);
  b.ell(31, by - 1, 5, 6, FOX.fur);
  b.ell(33, by + 2, 3.4, 4, FOX.white);
  leg(2, 22, by + 2, 0); leg(3, 33, by + 2, 0);
  foxHead(b, 37, 19 + P.bob + P.hd, P);
  b.outline(FOX.line); b.render(canvas);
}
function foxHead(b, hx, hy, P, k = 1.32) {
  const ear = P.ear || 0, X = v => hx + v * k, Y = v => hy + v * k;
  b.poly([[X(-4), Y(-1)], [X(-3), Y(-10 - ear)], [X(1), Y(-3)]], (x, y) => y < Y(-7 - ear) ? FOX.sock[2] : FOX.fur[2]);
  b.poly([[X(-2.6), Y(-2)], [X(-2.6), Y(-7 - ear)], [X(-.4), Y(-3)]], FOX.white[2]);
  b.ell(hx, hy, 5.6 * k, 5 * k, FOX.fur);
  b.poly([[X(1), Y(-1)], [X(4), Y(-11 - ear * 1.5)], [X(6), Y(-1)]], (x, y) => y < Y(-8 - ear) ? FOX.sock[2] : FOX.fur[3]);
  b.poly([[X(3), Y(-2)], [X(4), Y(-8 - ear)], [X(5), Y(-2)]], FOX.white[3]);
  b.poly([[X(3), Y(0)], [X(8.5), Y(2)], [X(3), Y(3.6)]], (x, y) => y > Y(1.6) ? FOX.white[3] : FOX.fur[3]);
  b.ell(X(1.6), Y(2.4), 3.6 * k, 2.4 * k, FOX.white);
  b.rect(X(8) - 1, Y(1.4), 2, 2, FOX.sock[0]);
  if (P.mood === 'happy') b.rect(X(5), Y(3.2), 2, 1, '#ff8fa0');
  hdEye(b, X(2), Y(-2.6), P.mood, P.blink, '#5a3010', { ink: '#1a0e1e' });
}
function foxSit(b, P, canvas) {
  const sad = P.mood === 'sad', tw = P.tail * .4;
  b.chain([[18, 37], [11, 39 + tw * .1], [6, 38 + tw * .2], [4, 33 + tw * .4]], [4.4, 5.8, 5.4, 4], FOX.fur);
  b.ell(11, 41, 5.4, 2.2, FOX.white); b.ell(4, 32 + tw * .4, 3.2, 3, FOX.white);
  b.ell(22, 35 + P.bob * .5, 8.4, 7.6, FOX.fur);
  b.ell(26, 41, 4.4, 1.8, FOX.white, { shift: -1 });
  b.ell(29, 29 + P.bob, 5.4, 8, FOX.fur);
  b.ell(31, 31 + P.bob, 3.4, 6.2, FOX.white);
  for (const [lx, sh] of [[28, -1], [32, 0]]) { b.cap(lx, 33, lx, 41, 1.8, 1.5, FOX.fur, { shift: sh }); b.cap(lx, 38, lx, 41, 1.6, 1.5, FOX.sock); b.ell(lx + 1, 42, 2.2, 1.2, FOX.sock); }
  foxHead(b, 33, 17 + P.bob + (sad ? 3 : 0), { ...P, ear: sad ? -3 : P.ear });
  b.outline(FOX.line); b.render(canvas);
}
function foxFront(b, P, canvas) {
  const cx = 30;
  b.chain([[cx + 9, 40], [cx + 15, 39], [cx + 18, 34 + P.tail * .2]], [3.4, 4, 3], FOX.fur); b.ell(cx + 18, 33 + P.tail * .2, 2.6, 2.6, FOX.white);
  b.ell(cx, 33, 9, 9, FOX.fur); b.ell(cx, 31 + P.bob, 5, 8, FOX.white);
  for (const lx of [cx - 3, cx + 3]) { b.cap(lx, 34, lx, 42, 1.8, 1.5, FOX.white); b.cap(lx, 39, lx, 42, 1.6, 1.5, FOX.sock); }
  const hy = 16 + P.bob;
  for (const s of [-1, 1]) { b.poly([[cx + s * 2, hy - 3], [cx + s * 7, hy - 13], [cx + s * 8, hy - 1]], (x, y) => y < hy - 9 ? FOX.sock[2] : FOX.fur[s < 0 ? 3 : 2]); b.poly([[cx + s * 4, hy - 3], [cx + s * 7, hy - 9], [cx + s * 7, hy - 2]], FOX.white[3]); }
  b.ell(cx, hy, 7, 6, FOX.fur);
  b.ell(cx - 3, hy + 3, 3.4, 2.4, FOX.white); b.ell(cx + 3, hy + 3, 3.4, 2.4, FOX.white);
  b.ell(cx, hy + 4, 2.6, 2.6, FOX.white, { shift: 1 }); b.rect(cx - 1, hy + 4, 2, 2, FOX.sock[0]);
  hdEye(b, cx - 4, hy - 1, 'calm', false); hdEye(b, cx + 3, hy - 1, 'calm', false);
  b.outline(FOX.line); b.render(canvas);
}
function foxBack(b, P, canvas) {
  const cx = 30, sw = P.tail * .4;
  b.ell(cx, 32, 10, 10, FOX.fur);
  b.chain([[cx + 2, 38], [cx + 9, 40], [cx + 15 + sw, 36]], [4, 4.6, 3.6], FOX.fur); b.ell(cx + 16 + sw, 35, 2.8, 2.8, FOX.white);
  const hy = 16 + P.bob;
  for (const s of [-1, 1]) b.poly([[cx + s * 2, hy - 2], [cx + s * 7, hy - 13], [cx + s * 8, hy]], (x, y) => y < hy - 9 ? FOX.sock[2] : FOX.fur[s < 0 ? 3 : 2]);
  b.ell(cx, hy, 7, 6.4, FOX.fur); b.ell(cx, 22, 4, 3, FOX.fur, { shift: -1 });
  b.outline(FOX.line); b.render(canvas);
}

// =================== NAGA ===================
const DRAGON = { body: ['#3e0a0c', '#86181a', '#cc3a1c', '#f0702a', '#ffb45a'], belly: ['#9a5a1e', '#d8963a', '#ffd070', '#fff0b0', '#ffffff'],
  wing: ['#2e0808', '#5e1210', '#9c2414', '#d8501c', '#ff9a40'], horn: ['#3a1a0a', '#7a4a16', '#c8902a', '#f2c85a', '#fff0b0'], frill: ['#a8601a', '#e0962a', '#ffc84a', '#fff0a0', '#ffffff'], line: '#1e0606' };
function dragonWing(b, sx, sy, flap, far, k = 1) {
  const ang = (flap - .5) * 70 * Math.PI / 180, R = ([x, y]) => [sx + (x * Math.cos(ang) - y * Math.sin(ang)) * k, sy + (x * Math.sin(ang) + y * Math.cos(ang)) * k];
  const E = R([-3, -13]), tips = [[-6, -24], [-15, -26], [-23, -19], [-26, -8]].map(R), root = R([-14, 3]);
  const shift = far ? -1 : 0;
  b.poly([[sx, sy], E, ...tips, root], (x, y) => { const t = Math.max(0, Math.min(4, Math.round(((y - (sy - 26)) / 30) * 3) + 1 + shift)); return DRAGON.wing[4 - t] || DRAGON.wing[0]; });
  // tepi bergelombang di antara jari sayap
  for (let i = 0; i < tips.length - 1; i++) { const [ax, ay] = tips[i], [cx2, cy2] = tips[i + 1]; b.ell((ax + cx2) / 2 + 1, (ay + cy2) / 2 + 2, 2.4, 2.4, DRAGON.wing, { shift: shift - 1 }); }
  b.cap(sx, sy, E[0], E[1], 2, 1.6, DRAGON.body, { shift });
  for (const t of tips) b.cap(E[0], E[1], t[0], t[1], 1.1, .7, DRAGON.body, { shift });
  b.set(E[0], E[1] - 2, DRAGON.horn[3]);
}
function drawDragonHD(canvas, anim = 'idle', f = 0) {
  const W = 72, H = 58, G = 55, b = new HdBuf(W, H, 12), P = hdPose(anim, f);
  const by = 45 + P.bob, sx = 33, sy = 37 + P.bob;
  dragonWing(b, sx + 7, sy - 2, Math.min(1, P.wing + .12), true, .56);
  const leg = (i, hx, hy, shift, front) => hdLeg(b, hx, hy, G - hy, P.legs[i][0] * .8, P.legs[i][1] * .8, DRAGON.body, { shift, r1: front ? 2.6 : 3.2, r2: 2.4, r3: 2, paw: 3, claws: '#ffffff' });
  const tw = P.tail; const tail = [[23, by], [17, by + 3], [12, by + 4 + tw * .2], [8, by + 1 + tw * .4], [7, by - 4 + tw * .6]];
  b.chain(tail, [3.6, 3, 2.4, 1.8, 1.3], DRAGON.body);
  const tip = tail[4]; b.poly([[tip[0] - 1, tip[1] + 1], [tip[0] + 3, tip[1] - 4], [tip[0] + 4, tip[1] + 2]], DRAGON.wing[3]); b.poly([[tip[0] - 3, tip[1]], [tip[0] - 1, tip[1] - 5], [tip[0] + 2, tip[1] - 1]], DRAGON.wing[2]);
  leg(0, 26, by + 2, -1); leg(1, 38, by + 2, -1, true);
  b.ell(32, by, 11 * P.st, 7.6, DRAGON.body);
  for (let x = 24; x <= 36; x += 4) b.poly([[x, by - 6], [x + 1.5, by - 10], [x + 3, by - 6]], DRAGON.wing[3]);
  b.ell(34, by + 3.4, 7.5, 3, DRAGON.belly);
  b.ell(26, by + 1.5, 5.6, 6, DRAGON.body, { rot: -12 });
  leg(2, 27, by + 3, 0);
  const hx = 47, hy = 28 + P.bob + P.hd;
  b.cap(39, by - 4, hx - 3, hy + 5, 4.6, 4, DRAGON.body);
  b.cap(40, by - 2, hx - 1, hy + 7, 2.8, 2.2, DRAGON.belly);
  b.poly([[hx - 7, hy - 1], [hx - 13, hy - 3], [hx - 8, hy + 3]], DRAGON.frill[2]); b.poly([[hx - 7, hy + 3], [hx - 13, hy + 5], [hx - 7, hy + 6]], DRAGON.frill[1]);
  leg(3, 40, by + 3, 0, true);
  dragonWing(b, sx, sy, P.wing, false, .78);
  b.chain([[hx - 1, hy - 5], [hx - 5, hy - 10], [hx - 9, hy - 12]], [1.6, 1.2, .8], DRAGON.horn, { shift: -1 });
  b.ell(hx, hy, 8, 7, DRAGON.body);
  b.ell(hx + 6.5, hy + 2.6, 4.2, 3, DRAGON.body, { shift: 1 });
  b.ell(hx + 6, hy + 4.8, 3.6, 1.4, DRAGON.belly, { shift: P.mood === 'happy' ? 0 : 1 });
  b.chain([[hx + 1, hy - 6], [hx - 2, hy - 11], [hx - 6, hy - 15]], [1.9, 1.4, .9], DRAGON.horn);
  b.set(hx + 10, hy + 1, DRAGON.line);
  hdEye(b, hx + 1, hy - 3, P.mood, P.blink, '#ffd23f', { ink: '#1e0606' });
  if (P.mood === 'happy') { b.rect(hx + 11, hy + 2, 2, 2, '#ffd23f'); b.set(hx + 13, hy + 1, '#ff8a1f'); b.set(hx + 13, hy + 3, '#ffe066'); }
  b.outline(DRAGON.line); b.render(canvas);
}
function dragonFront(b, P, canvas) {
  const cx = 36, by = 38 + P.bob;
  for (const s of [-1, 1]) { const wy = 26 - P.wing * 6; b.poly([[cx + s * 6, 30], [cx + s * 14, wy - 8], [cx + s * 26, wy - 6], [cx + s * 30, wy + 6], [cx + s * 22, wy + 10], [cx + s * 10, 36]], (x, y) => DRAGON.wing[Math.max(0, 4 - Math.round((y - (wy - 8)) / 6))]); b.cap(cx + s * 6, 30, cx + s * 14, wy - 8, 1.8, 1.4, DRAGON.body); b.cap(cx + s * 14, wy - 8, cx + s * 30, wy + 6, 1.2, .8, DRAGON.body); }
  b.chain([[cx + 9, by + 4], [cx + 16, by + 10], [cx + 22, by + 8 + P.tail * .3]], [3, 2.2, 1.4], DRAGON.body);
  b.ell(cx, by, 10, 9, DRAGON.body); b.ell(cx, by + 1, 6, 8, DRAGON.belly);
  for (const lx of [cx - 6, cx + 6]) { b.cap(lx, by + 4, lx, 54, 3, 2.2, DRAGON.body); b.ell(lx, 55, 3.2, 1.5, DRAGON.body, { shift: 1 }); b.set(lx - 2, 56, '#fff'); b.set(lx + 2, 56, '#fff'); }
  b.cap(cx, by - 6, cx, 22 + P.bob, 4.6, 4, DRAGON.body); b.cap(cx, by - 4, cx, 24 + P.bob, 2.4, 2, DRAGON.belly);
  const hy = 17 + P.bob;
  for (const s of [-1, 1]) { b.chain([[cx + s * 3, hy - 3], [cx + s * 7, hy - 9], [cx + s * 9, hy - 14]], [1.6, 1.2, .8], DRAGON.horn); b.poly([[cx + s * 5, hy], [cx + s * 11, hy - 1], [cx + s * 6, hy + 3]], DRAGON.frill[2]); }
  b.ell(cx, hy, 6.6, 5.6, DRAGON.body); b.ell(cx, hy + 4, 4.4, 3, DRAGON.body, { shift: 1 }); b.set(cx - 2, hy + 4, DRAGON.line); b.set(cx + 1, hy + 4, DRAGON.line);
  hdEye(b, cx - 4, hy - 2, 'calm', false, '#7ff0ff', { ink: '#0c0820' }); hdEye(b, cx + 3, hy - 2, 'calm', false, '#7ff0ff', { ink: '#0c0820' });
  b.outline(DRAGON.line); b.render(canvas);
}
function dragonBack(b, P, canvas) {
  const cx = 36, by = 38 + P.bob;
  b.chain([[cx, by + 6], [cx + 2, by + 12], [cx + 8 + P.tail * .3, by + 15], [cx + 14 + P.tail * .4, by + 12]], [4, 3, 2, 1.4], DRAGON.body);
  const t = [cx + 14 + P.tail * .4, by + 12]; b.poly([[t[0], t[1] + 1], [t[0] + 4, t[1] - 5], [t[0] + 5, t[1] + 2]], DRAGON.wing[3]);
  for (const lx of [cx - 7, cx + 7]) { b.cap(lx, by + 2, lx, 54, 3.6, 2.4, DRAGON.body, { shift: -1 }); b.ell(lx, 55, 3.2, 1.5, DRAGON.body); }
  b.ell(cx, by, 11, 9, DRAGON.body);
  for (const s of [-1, 1]) { const wy = 26 - P.wing * 6; b.poly([[cx + s * 4, 30], [cx + s * 14, wy - 8], [cx + s * 26, wy - 6], [cx + s * 30, wy + 6], [cx + s * 22, wy + 10], [cx + s * 9, 36]], (x, y) => DRAGON.wing[Math.max(0, 3 - Math.round((y - (wy - 8)) / 6))]); b.cap(cx + s * 4, 30, cx + s * 14, wy - 8, 2, 1.6, DRAGON.body); b.cap(cx + s * 14, wy - 8, cx + s * 30, wy + 6, 1.4, 1, DRAGON.body); }
  for (let y = 26; y < by + 6; y += 4) b.poly([[cx - 1.5, y + 3], [cx, y - 1], [cx + 1.5, y + 3]], DRAGON.wing[3]);
  const hy = 18 + P.bob;
  b.cap(cx, by - 6, cx, hy + 4, 4.6, 4, DRAGON.body);
  for (const s of [-1, 1]) b.chain([[cx + s * 3, hy - 3], [cx + s * 7, hy - 9], [cx + s * 9, hy - 14]], [1.6, 1.2, .8], DRAGON.horn);
  b.ell(cx, hy, 6.6, 5.6, DRAGON.body, { shift: -1 });
  for (const s of [-1, 1]) b.poly([[cx + s * 4, hy - 1], [cx + s * 11, hy - 1], [cx + s * 5, hy + 3]], DRAGON.frill[2]);
  b.outline(DRAGON.line); b.render(canvas);
}


// =================== RIG BERKAKI EMPAT (anjing, kucing, serigala, panda, kelinci) ===================
const QUADS = {
  dog: { W: 58, H: 48, G: 45, oy: 10, by: 34, bodyX: 24, rx: 8.6, ry: 6, hx: 36, hy: 22, hrx: 8.4, hry: 7.6, legR: 2.5, ears: 'flop', snout: 'long', tail: 'wag',
    fur: ['#7a6e9e', '#b4abd2', '#e2dcf2', '#f8f6ff', '#ffffff'], ear: ['#6a5a86', '#9686b8', '#c2b6de', '#ddd4f0', '#efe8fa'], belly: ['#a49ac6', '#d6cfea', '#f4f0fc', '#ffffff', '#ffffff'], line: '#241a3a', iris: '#5a3a2a', scarf: true },
  wolf: { W: 60, H: 50, G: 47, oy: 10, by: 35, bodyX: 25, rx: 9.2, ry: 6.2, hx: 37, hy: 23, hrx: 8, hry: 7.2, legR: 2.5, ears: 'point', snout: 'long', tail: 'bushy',
    fur: ['#262a4e', '#4a5282', '#7880b4', '#a8b0dc', '#d4daf4'], ear: ['#262a4e', '#4a5282', '#7880b4', '#a8b0dc', '#d4daf4'], belly: ['#7a82b0', '#b4bcde', '#e2e6f6', '#ffffff', '#ffffff'], line: '#141632', iris: '#ffd23f', bandana: true },
  cat: { W: 54, H: 48, G: 45, oy: 10, by: 35, bodyX: 23, rx: 8, ry: 5.6, hx: 33, hy: 24, hrx: 7.8, hry: 7, legR: 2.1, ears: 'point', snout: 'short', tail: 'curl',
    fur: ['#3e2e7a', '#6a58b8', '#9e8ce0', '#c8bcf4', '#eee8ff'], ear: ['#3e2e7a', '#6a58b8', '#9e8ce0', '#c8bcf4', '#eee8ff'], belly: ['#8a7ac8', '#c4b8ec', '#ece6ff', '#ffffff', '#ffffff'], line: '#1c1240', iris: '#7ff0ff', stripes: true, collar: true },
  panda: { W: 58, H: 48, G: 45, oy: 10, by: 34, bodyX: 24, rx: 9.6, ry: 7, hx: 36, hy: 21, hrx: 8.8, hry: 8, legR: 2.9, ears: 'round', snout: 'round', tail: 'stub',
    fur: ['#8a86a4', '#c4c0d8', '#ecebf4', '#ffffff', '#ffffff'], ear: ['#14101e', '#241e32', '#3a3248', '#524a62', '#6a627a'], belly: ['#8a86a4', '#c4c0d8', '#ecebf4', '#ffffff', '#ffffff'], dark: ['#14101e', '#241e32', '#3a3248', '#524a62', '#6a627a'], line: '#100c1a', iris: '#1a1420', panda: true },
  bunny: { W: 50, H: 50, G: 47, oy: 12, by: 39, bodyX: 21, rx: 7.6, ry: 6.2, hx: 30, hy: 29, hrx: 7.4, hry: 6.8, legR: 2.2, ears: 'long', snout: 'short', tail: 'puff', hop: true,
    fur: ['#8a7ab0', '#c4b8e0', '#ece6fa', '#ffffff', '#ffffff'], ear: ['#8a7ab0', '#c4b8e0', '#ece6fa', '#ffffff', '#ffffff'], belly: ['#c4b8e0', '#ece6fa', '#ffffff', '#ffffff', '#ffffff'], line: '#2a1e44', iris: '#e8426a', gem: true }
};
const CAT_SKINS = [null, { fur: ['#5a2010', '#a8481c', '#e47a2e', '#ffaa5a', '#ffd8a0'], belly: ['#c88a5a', '#f0c8a0', '#fff0dc', '#ffffff', '#ffffff'], line: '#2a1008', iris: '#4fc35a' },
  { fur: ['#0e0c22', '#1e1a40', '#34305e', '#4e4a80', '#6e6aa0'], belly: ['#34305e', '#5a5688', '#8a86b4', '#b4b0d8', '#d4d0f0'], line: '#06050f', iris: '#ffd23f' }];
function quadHD(C, canvas, anim, f) {
  const b = new HdBuf(C.W, C.H, C.oy); let P = hdPose(anim, f);
  if (C.hop && (anim === 'walk' || anim === 'run')) { const k = anim === 'run' ? f % 4 : Math.floor(f / 1.5) % 4; P = { ...P, ...hdPose('run', k), bob: [0, -3, -5, -2][k] * (anim === 'run' ? 1.3 : 1) }; }
  const by = C.by + P.bob, G = C.G, x0 = C.bodyX - C.rx + 1;
  const hips = [[C.bodyX - C.rx * .6, by + 1], [C.bodyX + C.rx * .6, by + 1], [C.bodyX - C.rx * .45, by + 2], [C.bodyX + C.rx * .72, by + 2]];
  const legRamp = C.panda ? C.dark : C.fur;
  const leg = (i, sh) => hdLeg(b, hips[i][0], hips[i][1], G - hips[i][1], P.legs[i][0] * .8, P.legs[i][1] * .8, legRamp, { shift: sh, r1: C.legR, r2: C.legR * .78, r3: C.legR * .7, paw: C.legR + .4, pawRamp: C.panda ? C.dark : C.belly });
  // ekor
  const t = P.tail;
  if (C.tail === 'wag') b.chain([[x0 + 1, by - 3], [x0 - 3, by - 7 + t * .2], [x0 - 4 + t * .2, by - 11 + t * .3]], [2, 1.7, 1.3], C.fur);
  if (C.tail === 'curl') b.chain([[x0 + 1, by - 1], [x0 - 4, by], [x0 - 7, by - 4 + t * .2], [x0 - 7 + t * .1, by - 10 + t * .4], [x0 - 4 + t * .2, by - 13 + t * .4]], [1.6, 1.5, 1.4, 1.3, 1.2], C.fur);
  if (C.tail === 'bushy') { const tp = [[x0 + 2, by - 2], [x0 - 4, by + 1 + t * .1], [x0 - 9, by + 4 + t * .3]]; b.chain(tp, [3, 4.4, 3.4], C.fur); b.ell(tp[2][0], tp[2][1], 2.8, 2.6, C.belly); }
  if (C.tail === 'stub') b.ell(x0, by - 2, 2.6, 2.4, C.fur);
  if (C.tail === 'puff') b.ell(x0, by - 1 + (f % 2), 3.4, 3.2, C.belly);
  leg(0, -1); leg(1, -1);
  b.ell(C.bodyX, by, C.rx * P.st, C.ry, C.fur);
  b.ell(C.bodyX + C.rx * .7, by - 1, C.ry * .95, C.ry * 1.1, C.fur);
  if (!C.panda) b.ell(C.bodyX + C.rx * .5, by + C.ry * .55, C.rx * .55, C.ry * .45, C.belly);
  if (C.panda) { b.ell(C.bodyX + C.rx * .45, by - 1, 4.4, C.ry * 1.05, C.dark); }
  if (C.stripes) for (let i = 0; i < 3; i++) b.cap(C.bodyX - 5 + i * 4, by - C.ry + 1, C.bodyX - 6 + i * 4, by - C.ry + 4, .8, .6, C.fur, { shift: -2 });
  leg(2, 0); leg(3, 0);
  // kepala
  const hx = C.hx, hy = C.hy + P.bob + P.hd, ear = P.mood === 'sad' ? -2 : P.ear;
  const k = C.hrx / 6;
  if (C.ears === 'point') for (const [ex, kk] of [[hx - 3.6 * k, -1], [hx + 1.6 * k, 0]]) { b.poly([[ex - 2.8 * k, hy - 2 * k], [ex + .2 * k, hy - (8.6 + ear) * k + (kk < 0 ? 1 : 0)], [ex + 2.8 * k, hy - 2 * k]], C.ear[2 + kk]); b.poly([[ex - 1.3 * k, hy - 3 * k], [ex + .2 * k, hy - (6.6 + ear) * k], [ex + 1.5 * k, hy - 3 * k]], '#f2a0c0'); }
  if (C.ears === 'round') for (const ex of [hx - 4.6 * k, hx + 3.2 * k]) b.ell(ex, hy - 5.2 * k, 2.9 * k, 2.7 * k, C.ear);
  if (C.ears === 'long') for (const [ex, kk] of [[hx - 2.6 * k, -1], [hx + 1.4 * k, 0]]) { const tip = ear < 0 ? 3 : 0; b.cap(ex, hy - 3 * k, ex - 1 - tip, hy - 12.5 * k + tip * 2 - ear, 2 * k, 1.7 * k, C.ear, { shift: kk }); b.cap(ex, hy - 4 * k, ex - 1 - tip, hy - 10.5 * k + tip * 2 - ear, .8 * k, .7 * k, ['#f2a0c0', '#f2a0c0', '#f8c0d4', '#f8c0d4', '#ffe0ea']); }
  b.ell(hx, hy, C.hrx, C.hry, C.fur);
  if (C.panda) { b.ell(hx + 3, hy - 1.4, 3.2, 2.8, C.dark); }
  if (C.snout === 'long') { b.ell(hx + C.hrx * .78, hy + 2.6, 3.2, 2.3, C.belly); b.rect(hx + C.hrx + 1, hy + 1, 2, 2, '#2a1a2a'); b.set(hx + C.hrx + 1, hy + 1, '#6a5a6a'); }
  if (C.snout === 'round') { b.ell(hx + C.hrx * .7, hy + 2.4, 3, 2.3, C.fur, { shift: 1 }); b.rect(hx + C.hrx + .5, hy + 1.5, 2, 1, '#2a1a2a'); }
  if (C.snout === 'short') { b.ell(hx + C.hrx * .7, hy + 2, 2.4, 1.8, C.belly); b.set(hx + C.hrx + 1, hy + 1, '#e8708a'); b.set(hx + C.hrx + 2, hy + 1, '#e8708a'); for (const wy of [hy + 2, hy + 4]) b.rect(hx + C.hrx + 2, wy, 3, 1, '#ffffff'); }
  if (C.ears === 'flop') { b.ell(hx - 4, hy + 1 + (ear < 0 ? 1 : 0), 2.9, 5.4, C.ear, { rot: 18 + (ear < 0 ? 12 : 0) }); }
  if (P.mood === 'happy') b.rect(hx + C.hrx, hy + 4, 2, 2, '#ff7a9a');
  hdEye(b, hx + 2, hy - 3, P.mood, P.blink, C.iris, { ink: C.line });
  if (C.scarf) { b.cap(hx - 6, hy + 6.5, hx + 1, hy + 7.5, 1.6, 1.6, ['#6a1020', '#a8263a', '#e23b44', '#ff6a6a', '#ff9a9a']); b.cap(hx - 5, hy + 6, hx - 7 - t * .1, hy + 10, 1.4, 1.1, ['#6a1020', '#a8263a', '#e23b44', '#ff6a6a', '#ff9a9a']); }
  if (C.bandana) b.cap(hx - 6, hy + 6.5, hx + 1, hy + 7.5, 1.5, 1.5, ['#14205a', '#2a46a8', '#3d6be0', '#6a90ff', '#a8c2ff']);
  if (C.collar) { b.cap(hx - 5, hy + 6.5, hx + 1, hy + 7.2, 1, 1, ['#6a1020', '#a8263a', '#e23b44', '#ff6a6a', '#ff9a9a']); b.rect(hx - 1, hy + 8, 2, 2, '#7ff0ff'); b.set(hx - 1, hy + 8, '#ffffff'); }
  if (C.gem) { b.rect(hx - 3, hy + 7, 2, 2, '#7ff0ff'); b.set(hx - 3, hy + 7, '#ffffff'); }
  b.outline(C.line); b.render(canvas);
}

// =================== RIG BURUNG (burung hantu, phoenix) ===================
const BIRDS = {
  owl: { body: ['#2a1a50', '#4a2e86', '#7454b8', '#a088dc', '#ccbcf4'], belly: ['#8a76c0', '#bcaee0', '#e6defa', '#ffffff', '#ffffff'], wing: ['#1e1240', '#36226a', '#563a9a', '#7a5cc4', '#a084e0'], line: '#140c30' },
  phoenix: { body: ['#7a1a10', '#c43a14', '#f2701c', '#ffa830', '#ffd860'], belly: ['#c87a2a', '#f2b048', '#ffd878', '#fff0b0', '#ffffff'], wing: ['#6a0e18', '#a8202a', '#e2422e', '#ff7a3a', '#ffb050'], line: '#3a0a0a' }
};
function birdHD(id, canvas, anim, f) {
  const C = BIRDS[id], W = 52, H = 46, G = 44, b = new HdBuf(W, H, 14), P = hdPose(anim, f);
  const hop = anim === 'walk' ? [0, -2, 0, -2, 0, -2][f % 6] : anim === 'run' ? [-2, -6, -3, -7][f % 4] : anim === 'jump' ? [1, -12, -3][f % 3] : P.bob * .6 + (P.mood === 'sad' ? 1 : 0);
  const flap = anim === 'run' || anim === 'jump' ? (f % 2 ? 1 : 0) : anim === 'idle' ? (f === 2 ? .4 : 0) : 0;
  const lift = id === 'owl' ? 13 : 0, cx = 24, cy = 30 + hop - lift;
  // ekor
  if (id === 'phoenix') { const fl = f % 3; [['#ffd23f', 0], ['#ff8a1f', 2], ['#e23b2e', 4]].forEach(([c, k], i) => b.poly([[cx - 6, cy + 3 + k * .5], [cx - 18 - fl + i * 2, cy - 2 + k * 2 - (P.tail * .2)], [cx - 14 + i, cy + 6 + k], [cx - 5, cy + 7]], c)); }
  else b.poly([[cx - 4, cy + 6], [cx - 10, cy + 12], [cx - 2, cy + 10]], C.wing[2]);
  // sayap jauh
  b.ell(cx + 4, cy - 1 - flap * 6, 3.4, 7.5, C.wing, { rot: 20 + flap * 50, shift: -1 });
  // kaki
  const step = anim === 'walk' ? f % 2 : 0;
  for (const [fx, up] of [[cx - 3, step], [cx + 3, 1 - step]]) { if (hop < -3 || lift) { b.cap(fx, cy + 9, fx + 1, cy + 12, .9, .8, ['#8a4a10', '#c47a1c', '#f2a830', '#ffd060', '#fff0a0']); continue; } b.cap(fx, cy + 9, fx, G - (anim === 'walk' ? up : 0), 1, .9, ['#8a4a10', '#c47a1c', '#f2a830', '#ffd060', '#fff0a0']); b.rect(fx - 1, G - (anim === 'walk' ? up : 0), 4, 1, '#f2a830'); }
  b.ell(cx, cy, 10, 11, C.body);
  b.ell(cx + 2, cy + 3, 6.6, 7.6, C.belly);
  if (id === 'owl') { for (let i = 0; i < 6; i++) b.set(cx - 1 + (i % 3) * 3, cy + 1 + Math.floor(i / 3) * 3 + (i % 2), C.belly[0]); }
  // kepala
  if (id === 'owl') {
    const hy = cy - 7 + (P.mood === 'sad' ? 1 : 0);
    for (const s of [-1, 1]) b.poly([[cx + s * 4 - 2, hy - 5], [cx + s * 7 - 1, hy - 11 - (P.ear > 0 ? 1 : 0)], [cx + s * 7 + 2, hy - 4]], C.body[2]);
    b.ell(cx, hy, 9, 7.4, C.body);
    b.ell(cx - 3.4, hy, 3.8, 3.8, C.belly, { shift: 1 }); b.ell(cx + 4, hy, 3.8, 3.8, C.belly, { shift: 1 });
    for (const ex of [cx - 4, cx + 3]) { if (P.blink || P.mood === 'happy') { b.rect(ex - 1, hy, 4, 1, C.line); continue; } b.ell(ex + .8, hy + .5, 2.2, 2.4, ['#ffd23f', '#ffd23f', '#ffe066', '#ffe066', '#fff09a']); b.rect(ex, hy, 2, 2, C.line); b.set(ex, hy, '#ffffff'); if (P.mood === 'sad') b.rect(ex - 1, hy - 1, 4, 1, C.body[1]); }
    b.poly([[cx - .5, hy + 2], [cx + 2, hy + 2], [cx + .8, hy + 5]], '#ffad24');
  } else {
    const hx = cx + 5, hy = cy - 9 + (P.mood === 'sad' ? 2 : 0), fl = f % 3;
    [['#ffd23f', -3, 0], ['#ff8a1f', 0, 1], ['#e23b2e', 3, 2]].forEach(([c, dx, k]) => b.poly([[hx + dx - 2, hy - 3], [hx + dx - 3 - (k === fl ? 1 : 0), hy - 12 + (k === fl ? -2 : 0) + k], [hx + dx + 1, hy - 4]], c));
    b.ell(hx, hy, 7.6, 7, C.body);
    b.poly([[hx + 6, hy], [hx + 10, hy + 1.5], [hx + 6, hy + 3]], '#ffd23f');
    hdEye(b, hx + 1, hy - 3, P.mood, P.blink, '#5a2a0a', { ink: C.line });
  }
  // sayap dekat
  b.ell(cx - 5, cy - (flap ? 4 : 0), 3.8, 8, C.wing, { rot: -18 - flap * 60 });
  if (id === 'phoenix' && (anim === 'run' || anim === 'jump' || f % 2)) { b.set(cx - 14 - f % 4, cy - 8 + f % 3, '#ffd23f'); b.set(cx + 10, cy - 14 + f % 4, '#ffe066'); }
  b.outline(C.line); b.render(canvas);
}

// =================== SLIME ===================
function slimeHD(canvas, anim, f) {
  const W = 50, H = 40, G = 38, b = new HdBuf(W, H, 14), P = hdPose(anim, f);
  const sq = { idle: [[1, 1, 0], [1.03, .97, 0], [1.06, .94, 0], [1.03, .97, 0]], walk: [[1.1, .88, 0], [.94, 1.08, -2], [.92, 1.1, -4], [.96, 1.04, -2], [1.08, .9, 0], [1, 1, 0]], run: [[1.16, .82, 0], [.9, 1.12, -4], [.88, 1.14, -7], [1.04, .96, -2]], jump: [[1.2, .78, 0], [.84, 1.2, -13], [1.14, .86, 0]], sad: [[1.14, .82, 0], [1.16, .8, 0]] }[anim] || [[1, 1, 0]];
  const [sx, sy, dy] = sq[f % sq.length], cx = 24, ry = 10 * sy, rx = 13 * sx, cy = G - ry + dy;
  const ramp = ['#0e5a4a', '#1e9070', '#3ac898', '#7ef0c0', '#d0fff0'];
  b.ell(cx, cy, rx, ry, ramp, { clip: (x, y) => y <= G + dy });
  b.ell(cx + 2, cy + ry * .55, rx * .7, ry * .3, ramp, { shift: -1 });
  b.ell(cx - rx * .45, cy - ry * .45, 3, 2, ramp, { flat: 4 }); b.set(cx - rx * .45 - 3, cy - ry * .2, '#ffffff');
  for (const ex of [cx + 1, cx + 7]) { if (P.blink || P.mood === 'happy') { b.rect(ex, cy - 1, 3, 1, '#0a2a24'); continue; } b.rect(ex, cy - 3, 3, 4, '#0a2a24'); b.set(ex, cy - 3, '#ffffff'); if (P.mood === 'sad') b.rect(ex - 1, cy - 4, 4, 1, ramp[1]); }
  b.rect(cx + 4, cy + 2, 3, P.mood === 'happy' ? 2 : 1, '#0a2a24');
  b.rect(cx - 2, cy - ry - 1, 6, 2, '#ffd23f'); for (const k of [0, 2.5, 5]) b.set(cx - 2 + k, cy - ry - 2, '#ffd23f'); b.set(cx + .5, cy - ry - 1, '#e23b44');
  if (anim === 'run' || anim === 'walk') b.ell(cx - rx - 2 - f % 3, G - 1 + dy * .2, 1.4, 1, ramp, { shift: 1 });
  b.outline('#082a22'); b.render(canvas);
}

// =================== ROH BINTANG ===================
function spiritHD(canvas, anim, f) {
  const W = 50, H = 46, b = new HdBuf(W, H, 12), P = hdPose(anim, f);
  const fl = anim === 'jump' ? [0, -10, -3][f % 3] : Math.round(Math.sin(f * 1.3) * 1.5) + (P.mood === 'sad' ? 3 : 0);
  const tilt = anim === 'run' ? 4 : anim === 'walk' ? 2 : 0, cx = 24, cy = 20 + fl;
  const ramp = ['#3a5ab0', '#6a90e0', '#a8c8f8', '#dcecff', '#ffffff'];
  // ekor melambai
  const wave = f % 4;
  b.poly([[cx - 10, cy + 2], [cx + 10, cy + 2], [cx + 9 - tilt, cy + 14], [cx + 5 - tilt, cy + 12 + (wave % 2) * 2], [cx + 1 - tilt, cy + 15 - (wave % 2) * 2], [cx - 3 - tilt * 1.5, cy + 12 + (wave % 2) * 2], [cx - 8 - tilt * 2, cy + 17 - wave]], (x, y) => ramp[y - 12 > cy + 10 ? 1 : 2]);
  b.ell(cx, cy, 10, 10, ramp);
  for (const ex of [cx + 1, cx + 6]) { if (P.blink || P.mood === 'happy') { b.rect(ex, cy, 3, 1, '#1a2a6a'); continue; } b.rect(ex, cy - 2, 2, 4, '#1a2a6a'); b.set(ex, cy - 2, '#ffffff'); }
  b.set(cx - 1, cy + 3, '#ffb0c8'); b.set(cx + 9, cy + 3, '#ffb0c8');
  b.rect(cx + 3, cy + 4, 2, 1, '#4a6ac0');
  if (anim === 'walk' || anim === 'run') for (let i = 1; i <= 3; i++) b.set(cx - 10 - i * 4 - f % 2, cy + 10 + (i % 2) * 2, i % 2 ? '#dcecff' : '#ffd23f');
  b.outline('#1a2460');
  const a = f * .9, sx = cx + Math.cos(a) * 14, sy = cy + Math.sin(a) * 6 - 2;
  for (const [dx, dy2] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) b.set(sx + dx, sy + dy2, '#ffd23f');
  b.render(canvas);
}


// =================== EFEK KHAS SETIAP PET (aura + partikel unik) ===================
function petFx(canvas, id, f, anim) {
  const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height, data = g.getImageData(0, 0, W, H).data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && data[(Math.round(y) * W + Math.round(x)) * 4 + 3] > 127;
  let L = W, R = 0, T = H, B = 0; const top = new Array(W).fill(-1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 127) { if (top[x] < 0) top[x] = y; L = Math.min(L, x); R = Math.max(R, x); T = Math.min(T, y); B = Math.max(B, y); }
  if (R < L) return;
  const w = R - L, h = B - T, topAt = x => top[Math.max(0, Math.min(W - 1, Math.round(x)))];
  const P = (x, y, c, behind) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H || (behind && solid(x, y))) return; g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  const plus = (x, y, c, c2, behind) => { P(x, y, c, behind); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) P(x + dx, y + dy, c2 || c, behind); };
  const rnd = n => { const v = Math.sin(n * 91.7 + f * 12.3) * 4375.5; return v - Math.floor(v); };
  const moving = anim === 'walk' || anim === 'run';
  // titik moncong: piksel paling kanan di separuh atas
  let nx = L, ny = T; for (let y = T; y < T + h * .6; y++) for (let x = R; x >= L; x--) if (solid(x, y)) { if (x > nx) { nx = x; ny = y; } break; }
  const fxs = {
    dragon() { // Naga Api: api di punggung, asap hidung, bara
      for (let i = 0; i < 4; i++) { const x = L + w * (.3 + i * .09), ty = topAt(x); if (ty < 0) continue; const l = (f + i * 3) % 4, fx = x + ((f + i) % 2);
        P(fx, ty - 4 - l, '#fff6b0'); P(fx, ty - 3 - l, '#ffe066'); for (let k = -1; k <= 1; k++) { P(fx + k, ty - 2 - l + Math.abs(k), '#ffa52a'); P(fx + k, ty - 1, '#f05a1c'); } }
      const ph = f % 6; if (ph < 4) { const r = 1 + ph * .5; for (let a = 0; a < 6.3; a += .9) P(nx + 2 + ph * 2 + Math.cos(a) * r, ny - 2 - ph * 2 + Math.sin(a) * r, ph < 2 ? '#c8c0c8' : '#9a9098'); }
      for (let i = 0; i < 3; i++) P(L + w * rnd(i + 3), T - ((f * 2 + i * 7) % 12), i % 2 ? '#ffd23f' : '#ff7a1f');
    },
    owl() { // Burung Hantu Bulan: melayang di atas tornado
      const cx = (L + R) / 2 + 1, y0 = B + 1, y1 = H - 1, n = Math.max(1, y1 - y0);
      for (let y = y0; y <= y1; y++) {
        const t = (y - y0) / n, rx = 8.5 - t * 6.5, sh = Math.sin(y * .45 + f * 1.1) * (1 + t * 1.5), c0 = cx + sh;
        P(c0 - rx, y, '#b4a8e8'); P(c0 + rx, y, '#8a7ad0');
        for (let k = -rx + 1; k < rx; k++) { const band = Math.floor((k + y * 1.7 + f * 2.2) / 2.5) % 3; if (band === 0) P(c0 + k, y, (y + f) % 3 ? '#f0ecff' : '#d4ccf8'); else if (band === 1 && (y % 2)) P(c0 + k, y, '#c8bcf0'); }
      }
      for (let i = 0; i < 4; i++) { const a = f * .9 + i * 1.6; P(cx + Math.cos(a) * (9 + i % 2), y0 + 2 + i * 2 + Math.sin(a) * 1.5, i % 2 ? '#ffffff' : '#dcd4ff'); }
      for (let i = 0; i < 4; i++) P(cx - 10 + ((f * 3 + i * 5) % 20), y1 - (i % 2), '#a898d8');
    },
    panda() { // Panda Bambu: daun bambu berguguran + tangkai di kepala
      const sx = R - w * .3, sy = topAt(sx); if (sy >= 0) { P(sx, sy - 1, '#2a7a34'); P(sx, sy - 2, '#2a7a34'); const sw = f % 2; for (let k = 1; k <= 3; k++) { P(sx - k - sw, sy - 2 - (k > 1 ? 1 : 0), k < 3 ? '#4fb84a' : '#9ade6a'); P(sx + k, sy - 3 - sw, k < 3 ? '#4fb84a' : '#9ade6a'); } }
      for (let i = 0; i < 3; i++) { const t = (f * 2 + i * 8) % (h + 14), x = L - 3 + (w + 6) * ((i * .37 + .15) % 1) + Math.sin((f + i * 2) * .7) * 3, y = T - 8 + t; const c = i === 1 ? '#c8d84a' : '#5ac84a'; P(x, y, c); P(x + 1, y, c); P(x + 1, y + 1, c); P(x + 2, y + 1, c); P(x + 3, y + 1 + (f % 2), '#2a8a34'); P(x + 2, y + 2, '#2a8a34'); }
    },
    dog() { // Qithmir: gelembung hati saat diam, jejak tapak saat berjalan
      if (!moving) { const ph = f % 8, hx = nx - 6, hy = T - 1 - ph; if (ph < 6) { const c = '#ff7a9a'; [[0, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [1, 3]].forEach(([dx, dy]) => P(hx + dx, hy + dy, c)); P(hx, hy, '#ffd0dc'); } }
      else for (let i = 0; i < 4; i++) { const x = L - 3 - i * 6 - (f % 2) * 3, y = H - 2 + (i % 2); if (x < 0) continue; P(x, y, '#c8a07a'); P(x + 1, y, '#c8a07a'); P(x - 1, y - 1, '#c8a07a'); P(x + 2, y - 1, '#c8a07a'); }
    },
    cat() { // Kucing Kristal: pecahan kristal mengorbit
      const cx = (L + R) / 2, cy = T + h * .55;
      for (let i = 0; i < 3; i++) { const a = f * .55 + i * 2.1, back = Math.sin(a) < 0, x = cx + Math.cos(a) * (w * .55), y = cy + Math.sin(a) * 5 - 3;
        [[0, -2, '#ffffff'], [0, -1, '#bff4ff'], [-1, 0, '#7ad8f8'], [0, 0, '#bff4ff'], [1, 0, '#4aa8e0'], [0, 1, '#4aa8e0'], [0, 2, '#2a6ab8']].forEach(([dx, dy, c]) => P(x + dx, y + dy, c, back)); }
      if (f % 3 === 0) plus(L + w * rnd(5), T + h * rnd(6), '#ffffff', '#bff4ff');
    },
    lion() { // Singa Kerajaan: lingkaran sinar matahari di belakang surai
      const cx = R - w * .3, cy = T + h * .38, rr = h * .44;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + f * .1, len = i % 2 ? 4 : 6; for (let k = 0; k < len; k++) P(cx + Math.cos(a) * (rr + k), cy + Math.sin(a) * (rr + k), k < 2 ? '#fff0a0' : k < 4 ? '#ffd23f' : '#ffb02a', true); }
      for (let a = 0; a < 6.3; a += .12) if (Math.floor(a * 8 + f) % 2) P(cx + Math.cos(a) * (rr - 1), cy + Math.sin(a) * (rr - 1), '#ffe066', true);
      if (f % 2) plus(cx + Math.cos(f * .5) * (rr + 8), cy + Math.sin(f * .5) * (rr + 6), '#fffbe0', '#ffd23f');
    },
    fox() { // Rubah Hutan: api roh biru (kitsune) di dekat ekor
      for (let i = 0; i < 2; i++) { const x = L + 3 + i * 8 + Math.sin(f * .7 + i * 2) * 1.5, y = T + h * .25 - i * 5 + Math.sin(f * .9 + i) * 2;
        [[0, -5, '#ffffff'], [0, -4, '#e8ffff'], [-1, -3, '#9af4ff'], [0, -3, '#e8ffff'], [-1, -2, '#5ad8f0'], [0, -2, '#9af4ff'], [1, -2, '#5ad8f0'], [-2, -1, '#3aa8e0'], [-1, -1, '#5ad8f0'], [0, -1, '#e8ffff'], [1, -1, '#5ad8f0'], [2, -1, '#3aa8e0'], [-1, 0, '#3aa8e0'], [0, 0, '#9af4ff'], [1, 0, '#3aa8e0'], [0, 1, '#2a6ab8']].forEach(([dx, dy, c]) => P(x + dx + (dy < -1 ? f % 2 : 0), y + dy, c)); }
    },
    bunny() { // Kelinci Langit: awan kecil di kaki + jejak pelangi
      const y = B - 1;
      for (const [dx, r] of [[-5, 2.4], [-1, 3], [3, 2.6], [7, 2]]) for (let a = 0; a < 6.3; a += .5) for (let rr = 0; rr <= r; rr += 1) P((L + R) / 2 + dx + Math.cos(a) * rr, y + 1 + Math.sin(a) * rr * .6, rr > r - 1 ? '#d8d0f4' : '#ffffff');
      if (moving || anim === 'jump') ['#ff6b8a', '#ffd23f', '#6ad04a', '#56c8ff'].forEach((c, i) => { for (let k = 0; k < 8; k++) P(L - 2 - k - (f % 2), T + h * .55 + i, c); });
    },
    slime() { // Slime Ceria: tetesan, gelembung pecah, genangan
      for (let i = 0; i < 2; i++) { const ph = (f + i * 3) % 6, x = i ? R - 3 : L + 3, y = B - 4 + ph; if (ph < 5) { P(x, y, '#7ef0c0'); P(x, y + 1, '#3ac898'); } }
      const bph = f % 6, bx = L + w * .7, by = T - 1 - bph; if (bph < 4) { for (let a = 0; a < 6.3; a += 1.05) P(bx + Math.cos(a) * (1 + bph * .4), by + Math.sin(a) * (1 + bph * .4), '#bfffe8'); } else plus(bx, by, '#ffffff', '#7ef0c0');
      if (moving) for (let k = 0; k < 10; k++) P(L - 1 - k, H - 1, k % 3 ? '#3ac898' : '#7ef0c0');
    },
    phoenix() { // Anak Phoenix: cincin api berputar + bara
      const cx = (L + R) / 2, cy = T + h * .5, rx = w * .62, ry = h * .55;
      for (let i = 0; i < 14; i++) { const a = i * .45 + f * .4; P(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, i % 3 ? '#ff8a1f' : '#ffd23f', true); }
      for (let i = 0; i < 3; i++) P(L + w * rnd(i + 9), T - ((f * 3 + i * 5) % 12), i % 2 ? '#ffe066' : '#ff5a1c');
    },
    wolf() { // Anak Serigala: napas beku, salju, kabut es di kaki
      const ph = f % 6; if (ph < 4) for (let k = 0; k <= ph; k++) P(nx + 2 + k * 1.5, ny + 1 + Math.sin(k + f) * .8, k === ph ? '#ffffff' : '#c8e8ff');
      for (let i = 0; i < 4; i++) P(L - 4 + (w + 8) * ((i * .29 + .07) % 1) + Math.sin(f * .6 + i) * 1.5, T - 8 + ((f * 2 + i * 7) % (h + 10)), '#f0faff');
      for (let k = 0; k < w; k += 2) if ((k + f) % 4 < 2) P(L + k, B - (k % 3 === 0 ? 1 : 0), '#d8f0ff');
    },
    spirit() { // Roh Bintang: jejak bintang + dua bintang mengorbit
      for (let i = 0; i < 2; i++) { const a = f * .7 + i * Math.PI, back = Math.sin(a) < 0; plus((L + R) / 2 + Math.cos(a) * (w * .65), T + h * .45 + Math.sin(a) * 4, '#ffffff', '#ffd23f', back); }
      if (moving) for (let i = 1; i <= 4; i++) P(L - i * 4 - (f % 2), B - 4 + (i % 2) * 2, i % 2 ? '#ffe066' : '#dcecff');
      if (f % 4 === 0) P(L + w * rnd(2), T + h * rnd(3), '#ffffff');
    }
  };
  fxs[id]?.();
}
// Ukuran visual (tinggi piksel tubuh) setiap pet, untuk menjaga pet selalu lebih kecil dari karakter.
const hdBoxCache = {};
function hdBox(id) {
  if (hdBoxCache[id]) return hdBoxCache[id];
  const c = document.createElement('canvas'); hdPets[id].draw(c, 'idle', 0, 0); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let T = c.height, B = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 127) { T = Math.min(T, y); B = Math.max(B, y); }
  return hdBoxCache[id] = { h: Math.max(1, B - T + 1) };
}
// --- API -----------------------------------------------------------------------
const hdSpeed = (i, w, r, j) => ({ idle: i, walk: w, run: r, jump: j, sad: 420 });
const hdPets = {
  dog: { draw: (c, a, f, k) => quadHD(QUADS.dog, c, a, f), w: 58, h: 58, name: 'Qithmir', speed: hdSpeed(280, 130, 95, 170) },
  cat: { draw: (c, a, f, k = 0) => quadHD({ ...QUADS.cat, ...(CAT_SKINS[k % 3] || {}), ear: (CAT_SKINS[k % 3] || QUADS.cat).fur }, c, a, f), w: 54, h: 58, name: 'Kucing Kristal', speed: hdSpeed(300, 130, 95, 170) },
  dragon: { draw: drawDragonHD, w: 72, h: 70, name: 'Naga Api', speed: hdSpeed(260, 130, 95, 170) },
  lion: { draw: drawLionHD, w: 64, h: 60, name: 'Singa Kerajaan', speed: hdSpeed(300, 140, 100, 180) },
  fox: { draw: drawFoxHD, w: 60, h: 54, name: 'Rubah Hutan', speed: hdSpeed(280, 130, 95, 170) },
  owl: { draw: (c, a, f) => birdHD('owl', c, a, f), w: 52, h: 60, name: 'Burung Hantu Bulan', speed: hdSpeed(320, 150, 110, 170) },
  bunny: { draw: (c, a, f) => quadHD(QUADS.bunny, c, a, f), w: 50, h: 62, name: 'Kelinci Langit', speed: hdSpeed(300, 120, 90, 170) },
  slime: { draw: slimeHD, w: 50, h: 54, name: 'Slime Ceria', speed: hdSpeed(260, 120, 90, 170) },
  phoenix: { draw: (c, a, f) => birdHD('phoenix', c, a, f), w: 52, h: 60, name: 'Anak Phoenix', speed: hdSpeed(220, 140, 100, 170) },
  panda: { draw: (c, a, f) => quadHD(QUADS.panda, c, a, f), w: 58, h: 58, name: 'Panda Bambu', speed: hdSpeed(340, 150, 110, 180) },
  wolf: { draw: (c, a, f) => quadHD(QUADS.wolf, c, a, f), w: 60, h: 60, name: 'Anak Serigala', speed: hdSpeed(280, 130, 95, 170) },
  spirit: { draw: spiritHD, w: 50, h: 58, name: 'Roh Bintang', speed: hdSpeed(220, 140, 100, 170) }
};
// petState (dari game) → animasi sprite
const hdStateMap = { idle: 'idle', walk: 'walk', run: 'run', happy: 'jump', cheer: 'jump', sad: 'sad', jump: 'jump' };
// targetH = tinggi tubuh pet di layar (px). Pemanggil memberi nilai lebih kecil dari tinggi karakter.
function hdPetCanvas(id, state = 'idle', targetH = 48, skin = 0) {
  const P = hdPets[id], c = document.createElement('canvas'); c.width = P.w; c.height = P.h; c.className = 'pet hdpet';
  const scale = targetH / hdBox(id).h;
  c.style.width = Math.round(P.w * scale) + 'px'; c.style.height = Math.round(P.h * scale) + 'px'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', P.name);
  let f = 0, cur = state, timer, t;
  const tick = () => { const anim = hdStateMap[cur] || 'idle'; P.draw(c, anim, f % hdAnims[anim], skin); petFx(c, id, f, anim); if (cur === 'cheer' && f % 2) sparkleOver(c, f); };
  const loop = () => { clearInterval(t); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; t = setInterval(() => { if (!c.isConnected && f > 3) return clearInterval(t); f++; tick(); }, P.speed[hdStateMap[cur] || 'idle']); };
  c.setState = (s, ms = 0) => { if (s === cur && !ms) return; cur = s; tick(); loop(); clearTimeout(timer); if (ms) timer = setTimeout(() => c.setState(state), ms); };
  tick(); loop(); return c;
}
function sparkleOver(c, f) { const g = c.getContext('2d'); for (let i = 0; i < 3; i++) { const x = (f * 11 + i * 19) % c.width, y = (f * 5 + i * 7) % 16; g.fillStyle = i % 2 ? '#ffd23f' : '#ffffff'; g.fillRect(x, y, 1, 1); g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } }
// lembar sprite siap pakai (semua animasi berderet)
function hdSheet(id, skin = 0) {
  const P = hdPets[id], anims = Object.keys(hdAnims), cols = Math.max(...Object.values(hdAnims));
  const sheet = document.createElement('canvas'); sheet.width = P.w * cols; sheet.height = P.h * anims.length; const g = sheet.getContext('2d');
  const meta = { image: id + '-sheet.png', frameWidth: P.w, frameHeight: P.h, animations: {} };
  anims.forEach((a, row) => { meta.animations[a] = { row, frames: hdAnims[a], msPerFrame: P.speed[a] }; for (let f = 0; f < hdAnims[a]; f++) { const c = document.createElement('canvas'); P.draw(c, a, f, skin); petFx(c, id, f, a); g.drawImage(c, f * P.w, row * P.h); } });
  return { sheet, meta };
}
