'use strict';
// NAHWUTOPIA — aset lingkungan dunia terbuka (desa fantasi). Semua digambar prosedural di canvas, gaya piksel + garis tepi tinta.
const VP = {
  ink: '#2a1d3c', grass: ['#6cc957', '#5fbf4a', '#54b043', '#4aa03f'], forest: ['#4c9e45', '#43923f', '#3a8539', '#327a35'],
  stone: ['#e2d9c8', '#d2c7b4', '#c0b49f', '#ab9e88'], mortar: '#857a6a', dirt: ['#d9b47a', '#c99f63', '#b88a52'],
  water: '#3f94dc', waterD: '#2f76c4', waterDD: '#255fa8', waterL: '#7cc8f2', foam: '#e8f8ff', sand: '#ecd69c', sandD: '#d4b97c',
  wood: '#a0602f', woodD: '#6e3c22', woodL: '#cd8648', plaster: '#f6e4bf', plasterD: '#e0c89c', beam: '#7a4a2a',
  glow: '#ffe17a', glowD: '#ffae42', gold: '#ffd23f', goldD: '#e0891c'
};
const VROOF = { red: ['#ff8a64', '#ec5c44', '#c03c36', '#7e2430'], purple: ['#d488f0', '#a858d4', '#7c38ac', '#4c2070'], blue: ['#7ea2f6', '#5274dc', '#3a50b0', '#243270'],
  orange: ['#ffbc5a', '#f68e2e', '#cc6424', '#7e3c1a'], teal: ['#6fdcc8', '#3cb2a6', '#2a8280', '#195256'], green: ['#8edc72', '#58b04e', '#3a823e', '#24522c'], pink: ['#ffaad0', '#f07ab0', '#c4508a', '#7a2c58'] };
function vcv(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return [c, c.getContext('2d')]; }
function vR(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function vRng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function vFin(c, shade = true) { if (shade) shadeSprite(c); outlineSprite(c, VP.ink); return c; }
function vEll(g, cx, cy, rx, ry, c) { g.fillStyle = c; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }

// --- Vegetasi -------------------------------------------------------------------
const VTREE_PAL = { green: ['#b2ec74', '#7ccc4c', '#529e3c', '#33713a'], forest: ['#8fd060', '#58a443', '#3b7f39', '#245a39'], pink: ['#ffe0ee', '#f8b2d2', '#dc84b4', '#9a4c80'],
  autumn: ['#ffe08a', '#f8ac44', '#d4742c', '#8e4626'], mint: ['#c6f4a8', '#8cd870', '#5aa856', '#357a46'] };
function vTree(kind = 'green', seed = 1) {
  const rnd = vRng(seed * 7919 + 13), W = 46, H = 58, [c, g] = vcv(W, H), P = VTREE_PAL[kind] || VTREE_PAL.green;
  vR(g, 20, 40, 7, 16, '#7a4a2a'); vR(g, 20, 40, 2, 16, '#a06a3a'); vR(g, 25, 40, 2, 16, '#55311e'); vR(g, 16, 54, 15, 3, '#5a3420'); vR(g, 18, 46, 3, 2, '#55311e');
  const blobs = [[23, 21, 15], [12, 28, 10], [34, 28, 10], [23, 32, 12], [15, 16, 9], [31, 15, 9]].map(([x, y, r]) => [x + (rnd() * 4 - 2), y + (rnd() * 3 - 1), r + rnd() * 2]);
  for (let y = 0; y < 46; y++) for (let x = 0; x < W; x++) {
    let inside = false, edge = 9; for (const [bx, by, r] of blobs) { const d = Math.hypot(x - bx, y - by); if (d <= r) { inside = true; edge = Math.min(edge, r - d); } }
    if (!inside) continue;
    const d = Math.hypot(x - 14, y - 9) / 34 + (rnd() - .5) * .16 + (edge < 1.5 && y > 24 ? .25 : 0);
    g.fillStyle = P[d < .3 ? 0 : d < .56 ? 1 : d < .82 ? 2 : 3]; g.fillRect(x, y, 1, 1);
  }
  for (let i = 0; i < 18; i++) { const x = 8 + rnd() * 30 | 0, y = 8 + rnd() * 30 | 0; const a = g.getImageData(x, y, 1, 1).data[3]; if (a) { vR(g, x, y, 2, 1, P[0]); vR(g, x, y + 1, 2, 1, P[1]); } }
  if (kind === 'pink' || kind === 'green' && rnd() < .3) for (let i = 0; i < 7; i++) { const x = 8 + rnd() * 30 | 0, y = 10 + rnd() * 28 | 0; if (g.getImageData(x, y, 1, 1).data[3]) vR(g, x, y, 2, 2, kind === 'pink' ? '#fff4fa' : '#ff6a6a'); }
  return vFin(c, false);
}
function vPine(seed = 1) {
  const rnd = vRng(seed + 99), [c, g] = vcv(34, 58), P = ['#7cc45a', '#4a9a48', '#2f7444', '#1f5238'];
  vR(g, 15, 44, 5, 12, '#6a3e24'); vR(g, 15, 44, 2, 12, '#8f5a32');
  for (let t = 0; t < 4; t++) { const top = 2 + t * 10, h = 18; for (let y = 0; y < h; y++) { const hw = Math.round((y + 2) * (0.55 + t * .05)); for (let x = -hw; x <= hw; x++) { const s = x < -hw * .3 ? 0 : x < hw * .3 ? 1 : 2; g.fillStyle = y > h - 3 ? P[3] : P[s + (rnd() < .08 ? 1 : 0)] || P[3]; g.fillRect(17 + x, top + y, 1, 1); } } }
  return vFin(c, false);
}
function vPalm(seed = 1) {
  const [c, g] = vcv(44, 56);
  for (let i = 0; i < 34; i++) { const x = 22 + Math.round(Math.sin(i / 12) * 4); vR(g, x - 2, 22 + i, 5, 1, i % 4 ? '#b8834a' : '#8a5a30'); }
  const fr = [[-1, -.35], [1, -.35], [-1, .25], [1, .25], [-.4, -1], [.4, -1], [0, .7]];
  for (const [dx, dy] of fr) for (let t = 0; t < 18; t++) { const x = 23 + dx * t, y = 22 + dy * t + (t * t) / 28; vR(g, x - 1, y - 1, 3, 2, t > 12 ? '#3a8a3a' : t > 6 ? '#58b04a' : '#7ccc5a'); }
  vR(g, 20, 21, 6, 5, '#7a4a26'); vR(g, 21, 24, 3, 3, '#5a3418');
  return vFin(c, false);
}
function vBush(seed = 1, flowers = null) {
  const rnd = vRng(seed + 5), [c, g] = vcv(22, 15), P = ['#9ade66', '#64b84a', '#3f8a3e'];
  for (let y = 0; y < 15; y++) for (let x = 0; x < 22; x++) { const d = Math.hypot((x - 11) / 11, (y - 9) / 7); if (d < 1 && !(y < 4 && (x < 5 || x > 16))) { g.fillStyle = P[(y < 6 ? 0 : y < 11 ? 1 : 2) + (rnd() < .1 ? 1 : 0)] || P[2]; g.fillRect(x, y, 1, 1); } }
  if (flowers) for (let i = 0; i < 6; i++) vR(g, 3 + rnd() * 15, 3 + rnd() * 8, 2, 2, flowers);
  return vFin(c, false);
}
function vFlowerBed(w, seed = 1) {
  const rnd = vRng(seed + 31), [c, g] = vcv(w, 12), cols = ['#ff6a8a', '#ffd23f', '#b874ff', '#ffffff', '#ff9a3c', '#6ad0ff'];
  vR(g, 0, 6, w, 6, '#7a4a2a'); vR(g, 1, 6, w - 2, 2, '#5a3a1e'); vR(g, 0, 10, w, 2, '#5e3a20');
  for (let x = 1; x < w - 1; x += 2) { vR(g, x, 3 + (rnd() * 3 | 0), 1, 4, '#3f8a3e'); }
  for (let i = 0; i < w / 2.2; i++) vR(g, 1 + rnd() * (w - 3), 1 + rnd() * 5, 2, 2, cols[rnd() * cols.length | 0]);
  return vFin(c, false);
}
function vMushroom(seed = 1) { const [c, g] = vcv(9, 9), red = seed % 2; vR(g, 3, 5, 3, 4, '#f6ecd8'); vR(g, 1, 2, 7, 3, red ? '#e8423c' : '#b874ff'); vR(g, 2, 1, 5, 1, red ? '#e8423c' : '#b874ff'); vR(g, 2, 2, 1, 1, '#fff'); vR(g, 5, 3, 1, 1, '#fff'); return vFin(c, false); }
function vRock(seed = 1, big = false) {
  const rnd = vRng(seed + 3), W = big ? 26 : 14, H = big ? 18 : 10, [c, g] = vcv(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - W / 2) / (W / 2), (y - H * .6) / (H * .55)); if (d < 1) { g.fillStyle = y < H * .4 ? '#d4cce0' : d > .75 ? '#7a7090' : rnd() < .06 ? '#8c82a2' : '#aaa0bc'; g.fillRect(x, y, 1, 1); } }
  return vFin(c, false);
}
function vTuft(seed = 1) { const [c, g] = vcv(7, 5); vR(g, 0, 3, 1, 2, '#3f8a3e'); vR(g, 2, 1, 1, 4, '#4f9e42'); vR(g, 4, 2, 1, 3, '#3f8a3e'); vR(g, 6, 3, 1, 2, '#4f9e42'); return c; }

// --- Bangunan ---------------------------------------------------------------------
// o = { w, wall, roof, roofC, wallT, door, win, sign, awning, chimney, tower, double, flowers, seed }
function vHouse(o) {
  const w = o.w, wallH = o.wall, roofH = o.roof, towerH = o.tower ? o.tower.h || 34 : 0, rnd = vRng(o.seed || 7);
  const W = w + 12, H = roofH + wallH + 4 + towerH, [c, g] = vcv(W, H), L = 6, base = H - 2, wt = base - wallH, rt = wt - roofH + 7;
  const RC = VROOF[o.roofC || 'red'];
  // dinding
  if (o.wallT === 'stone' || o.wallT === 'castle') {
    vR(g, L, wt, w, wallH, o.wallT === 'castle' ? '#b8b0cc' : '#d8d0c4');
    for (let y = wt + 2, row = 0; y < base; y += 5, row++) for (let x = L + (row % 2 ? -4 : 0); x < L + w; x += 9 + (rnd() * 3 | 0)) { vR(g, Math.max(L, x), y, 1, 4, '#9a90a8'); vR(g, Math.max(L, x), y + 4, Math.min(9, L + w - Math.max(L, x)), 1, '#9a90a8'); }
  } else if (o.wallT === 'wood' || o.wallT === 'barn') {
    vR(g, L, wt, w, wallH, o.wallT === 'barn' ? '#c8443a' : '#c08048');
    for (let x = L + 2; x < L + w; x += 5) vR(g, x, wt, 1, wallH, o.wallT === 'barn' ? '#982e2c' : '#8e5630');
    if (o.wallT === 'barn') { vR(g, L, wt, w, 2, '#f4ece0'); vR(g, L, wt, 2, wallH, '#f4ece0'); vR(g, L + w - 2, wt, 2, wallH, '#f4ece0'); }
  } else if (o.wallT === 'white') {
    vR(g, L, wt, w, wallH, '#fff4e4'); vR(g, L, wt, w, 2, '#e8d6bc');
  } else {
    vR(g, L, wt, w, wallH, VP.plaster);
    vR(g, L, wt, 3, wallH, VP.beam); vR(g, L + w - 3, wt, 3, wallH, VP.beam); vR(g, L, wt + 1, w, 3, VP.beam); vR(g, L, wt + Math.round(wallH * .5), w, 2, VP.beam);
    for (let x = L + 22; x < L + w - 10; x += 24) vR(g, x, wt, 2, wallH, VP.beam);
  }
  vR(g, L, base - 5, w, 5, '#a99c88'); for (let x = L; x < L + w; x += 6) vR(g, x + (x / 6 % 2 ? 3 : 0), base - 5, 1, 5, '#857a6a'); vR(g, L, base - 5, w, 1, '#c8bca8');
  // pintu
  const dw = o.double ? 18 : 12, dh = Math.min(19, wallH - 6), dx = Math.round(L + w / 2 + (o.door || 0) - dw / 2), dy = base - dh;
  vR(g, dx - 2, dy - 2, dw + 4, dh + 2, '#5a3a22'); vR(g, dx, dy, dw, dh, o.gate ? '#3a2a40' : '#8a4c28');
  vR(g, dx + 1, dy - 1, dw - 2, 1, o.gate ? '#3a2a40' : '#8a4c28');
  if (o.gate) { for (let x = dx + 2; x < dx + dw; x += 4) vR(g, x, dy, 1, dh, '#8a8098'); for (let y = dy + 3; y < base; y += 4) vR(g, dx, y, dw, 1, '#8a8098'); }
  else { for (let x = dx + 3; x < dx + dw; x += 3) vR(g, x, dy, 1, dh, '#6a3820'); vR(g, dx + dw - 4, dy + dh / 2, 2, 2, VP.gold); if (o.double) vR(g, dx + dw / 2, dy, 1, dh, '#4a2814'); }
  vR(g, dx - 3, base, dw + 6, 2, '#b8ad9a');
  // jendela
  const nWin = o.win ?? 2, spots = [];
  for (let i = 0; i < nWin; i++) { const side = i % 2 ? 1 : -1, k = Math.floor(i / 2); spots.push(Math.round(L + w / 2 + (o.door || 0) + side * (dw / 2 + 9 + k * 18))); }
  for (const sx of spots) {
    if (sx < L + 4 || sx > L + w - 14) continue;
    const wy = wt + Math.round(wallH * .22), ww = 11, wh = 11;
    vR(g, sx - 1, wy - 1, ww + 2, wh + 2, '#5a3a22'); vR(g, sx, wy, ww, wh, '#ffcc5a'); vR(g, sx, wy, ww, 4, '#fff0a0'); vR(g, sx + 1, wy + 1, 2, 2, '#ffffff');
    vR(g, sx + 5, wy, 1, wh, '#6a4428'); vR(g, sx, wy + 5, ww, 1, '#6a4428');
    if (o.flowers !== false) { vR(g, sx - 1, wy + wh + 1, ww + 2, 3, '#8a5230'); for (let k = 0; k < 4; k++) vR(g, sx + k * 3, wy + wh - 1, 2, 2, ['#ff6a8a', '#ffd23f', '#ff9a3c', '#b874ff'][(k + sx) % 4]); }
  }
  // atap
  const ov = 5;
  for (let r = 0; r < roofH; r++) {
    const t = r / roofH, hw = Math.round((w / 2 + ov) - (1 - t) * (w * .2)), y = rt + r, x0 = Math.round(L + w / 2 - hw);
    for (let x = 0; x < hw * 2; x++) {
      const band = (r % 5 === 4) ? 3 : 1, seam = ((x + (Math.floor(r / 5) % 2) * 3) % 6 === 0) && r % 5 !== 4;
      let col = RC[band === 3 ? 2 : seam ? 2 : 1]; if (x < hw * .55 && band !== 3 && !seam) col = RC[0]; if (x > hw * 1.6 && band !== 3) col = RC[2];
      g.fillStyle = col; g.fillRect(x0 + x, y, 1, 1);
    }
  }
  vR(g, L - ov + 1, rt + roofH - 2, w + ov * 2 - 2, 2, RC[3]);
  vR(g, Math.round(L + w * .2 + 2), rt - 1, Math.round(w * .6 - 4), 2, RC[3]);
  if (o.chimney) { const cx = Math.round(L + w * .72); vR(g, cx, rt - 6, 8, 14, '#b0a090'); vR(g, cx - 1, rt - 7, 10, 3, '#8a7a6a'); vR(g, cx + 1, rt - 4, 1, 10, '#c8bca8'); }
  if (o.dormer) { const cx = Math.round(L + w / 2 - 7); vR(g, cx, rt + 4, 14, 12, VP.plaster); vR(g, cx + 3, rt + 7, 8, 7, '#ffcc5a'); vR(g, cx + 6, rt + 7, 1, 7, '#6a4428'); for (let r = 0; r < 6; r++) vR(g, cx - 2 + r, rt - 2 + r, 18 - r * 2, 1, RC[r < 2 ? 0 : 1]); }
  // menara
  if (o.tower) {
    const tw = o.tower.w || 22, tx = Math.round(L + w / 2 - tw / 2), ty = rt - towerH + 8, TC = VROOF[o.tower.c || 'purple'];
    vR(g, tx, ty + 12, tw, towerH - 8, o.wallT === 'stone' || o.wallT === 'castle' ? '#d0c8d8' : VP.plaster); vR(g, tx, ty + 12, 2, towerH - 8, '#a89cb8');
    vR(g, tx + tw / 2 - 3, ty + 17, 6, 8, '#ffcc5a'); vR(g, tx + tw / 2, ty + 17, 1, 8, '#6a4428');
    for (let r = 0; r < 14; r++) { const hw = Math.round(1 + r * (tw / 2 + 2) / 14); vR(g, tx + tw / 2 - hw, ty - 2 + r, hw * 2, 1, r % 4 === 3 ? TC[2] : TC[1]); vR(g, tx + tw / 2 - hw, ty - 2 + r, Math.max(1, hw * .6), 1, TC[0]); }
  }
  // papan nama, kanopi
  if (o.awning) {
    const [a1, a2] = o.awning, ay = wt + Math.round(wallH * .22) - 5, ax = L + 3, aw = w - 6;
    for (let x = 0; x < aw; x++) { const col = Math.floor(x / 5) % 2 ? a2 : a1; vR(g, ax + x, ay, 1, 6, col); if (x % 5 === 2) vR(g, ax + x - 1, ay + 6, 3, 1, col); vR(g, ax + x, ay, 1, 1, '#ffffff55'); }
  }
  if (o.sign) { const sx = Math.round(L + w / 2 + (o.door || 0) - 10), sy = dy - 9; vR(g, sx, sy, 20, 7, '#c8884a'); vR(g, sx, sy, 20, 1, '#e8b070'); vR(g, sx + 7, sy + 2, 6, 3, o.sign); vR(g, sx + 2, sy + 3, 3, 1, '#6a3c20'); vR(g, sx + 15, sy + 3, 3, 1, '#6a3c20'); }
  if (o.lantern !== false) { const lx = Math.round(L + w / 2 + (o.door || 0) + dw / 2 + 3); vR(g, lx, dy + 2, 4, 5, '#ffe17a'); vR(g, lx, dy + 1, 4, 1, '#4a3a3a'); vR(g, lx + 1, dy + 3, 2, 2, '#fff8d0'); }
  vFin(c);
  return { cv: c, ax: W / 2, ay: H - 2, doorX: (o.door || 0), w, depth: Math.min(40, Math.round(wallH * .9)), towerTop: o.tower ? rt - towerH + 6 : null, chimney: o.chimney ? [Math.round(L + w * .72) + 4 - W / 2, rt - 8 - (H - 2)] : null };
}
function vCastle() {
  const W = 360, H = 210, [c, g] = vcv(W, H), base = H - 2, wallTop = 110;
  const stone = (x, y, w, h, light = '#c8c0d8', dark = '#9890ac') => { vR(g, x, y, w, h, light); for (let yy = y + 3, r = 0; yy < y + h; yy += 6, r++) for (let xx = x + (r % 2) * 5; xx < x + w; xx += 10) { vR(g, xx, yy, 1, 5, dark); vR(g, Math.max(x, xx - 10), yy + 5, 10, 1, dark); } vR(g, x, y, 2, h, '#e2dcee'); };
  stone(30, wallTop, 300, base - wallTop);
  for (let x = 30; x < 330; x += 12) vR(g, x, wallTop - 7, 7, 8, '#c8c0d8');
  // keep tengah
  stone(120, 52, 120, 70, '#d0c8e0'); for (let x = 120; x < 240; x += 12) vR(g, x, 45, 7, 8, '#d0c8e0');
  for (let r = 0; r < 30; r++) { const hw = 6 + r * 1.9; vR(g, 180 - hw, 16 + r, hw * 2, 1, r % 5 === 4 ? '#4c2070' : '#a858d4'); vR(g, 180 - hw, 16 + r, hw * .7, 1, '#d488f0'); }
  vR(g, 179, 2, 2, 15, '#6a5a50'); vR(g, 181, 3, 12, 7, '#e8423c'); vR(g, 181, 3, 12, 2, '#ff7a6a'); vR(g, 185, 5, 3, 3, '#ffd23f');
  for (const wx of [140, 172, 204]) { vR(g, wx, 66, 14, 18, '#3a2a50'); vR(g, wx + 2, 68, 10, 14, '#ffcc5a'); vR(g, wx + 6, 68, 1, 14, '#6a4428'); vR(g, wx + 2, 68, 10, 4, '#fff0a0'); }
  // menara bulat
  for (const tx of [8, 292]) {
    stone(tx, 60, 60, base - 60, '#cfc7de'); for (let x = tx; x < tx + 60; x += 12) vR(g, x, 53, 8, 8, '#cfc7de');
    for (let r = 0; r < 34; r++) { const hw = 4 + r * 1.05; vR(g, tx + 30 - hw, 18 + r, hw * 2, 1, r % 5 === 4 ? '#243270' : '#5274dc'); vR(g, tx + 30 - hw, 18 + r, hw * .7, 1, '#7ea2f6'); }
    vR(g, tx + 29, 6, 2, 13, '#6a5a50'); vR(g, tx + 31, 7, 10, 6, '#ffd23f'); vR(g, tx + 31, 7, 10, 2, '#fff09a');
    vR(g, tx + 24, 90, 12, 16, '#3a2a50'); vR(g, tx + 26, 92, 8, 12, '#ffcc5a'); vR(g, tx + 24, 140, 12, 16, '#3a2a50'); vR(g, tx + 26, 142, 8, 12, '#ffcc5a');
  }
  // spanduk
  for (const bx of [92, 254]) { vR(g, bx, wallTop + 8, 14, 34, '#7c38ac'); vR(g, bx, wallTop + 8, 14, 3, '#ffd23f'); vR(g, bx + 4, wallTop + 18, 6, 6, '#ffd23f'); vR(g, bx, wallTop + 42, 4, 4, '#7c38ac'); vR(g, bx + 10, wallTop + 42, 4, 4, '#7c38ac'); }
  // gerbang
  const gx = 155, gw = 50, gy = base - 58;
  vR(g, gx - 6, gy - 6, gw + 12, 64, '#8c84a0'); vR(g, gx, gy, gw, 58, '#2a1d3c'); for (let r = 0; r < 12; r++) vR(g, gx + r * 1.2, gy - 6 + r * .4, gw - r * 2.4, 1, '#8c84a0');
  for (let x = gx + 4; x < gx + gw; x += 7) vR(g, x, gy + 2, 2, 56, '#8a8098'); for (let y = gy + 8; y < base; y += 8) vR(g, gx, y, gw, 2, '#8a8098');
  vR(g, gx - 12, base - 14, 6, 10, '#ffe17a'); vR(g, gx + gw + 6, base - 14, 6, 10, '#ffe17a');
  vFin(c);
  return { cv: c, ax: W / 2, ay: H - 2 };
}
function vLighthouse() {
  const [c, g] = vcv(48, 124), base = 122;
  vR(g, 6, base - 12, 36, 12, '#a99c88'); vR(g, 6, base - 12, 36, 2, '#c8bca8');
  for (let y = 30; y < base - 12; y++) { const t = (y - 30) / (base - 42), hw = Math.round(9 + t * 7), band = Math.floor((y - 30) / 12) % 2; vR(g, 24 - hw, y, hw * 2, 1, band ? '#fff4ea' : '#e8423c'); vR(g, 24 - hw, y, 2, 1, band ? '#ffffff' : '#ff7a6a'); vR(g, 24 + hw - 3, y, 3, 1, band ? '#d8ccc0' : '#a8263a'); }
  vR(g, 19, 84, 10, 12, '#5a3a22'); vR(g, 21, 86, 6, 10, '#8a4c28'); vR(g, 21, 55, 6, 7, '#3a2a50');
  vR(g, 10, 27, 28, 4, '#4a3a5a'); vR(g, 12, 13, 24, 14, '#4a3a5a'); vR(g, 14, 15, 20, 10, '#fff4b0');
  for (let r = 0; r < 10; r++) vR(g, 24 - (2 + r * 1.4), 3 + r, (2 + r * 1.4) * 2, 1, r % 4 === 3 ? '#7e2430' : '#ec5c44');
  vFin(c);
  return { cv: c, ax: 24, ay: base, lamp: [0, 20 - base] };
}
function vWindmillBase() {
  const [c, g] = vcv(44, 70), base = 68;
  for (let y = 22; y < base; y++) { const t = (y - 22) / (base - 22), hw = Math.round(11 + t * 7); vR(g, 22 - hw, y, hw * 2, 1, (y % 6 === 0) ? '#b0a090' : '#e8dcc8'); vR(g, 22 - hw, y, 2, 1, '#fff4e4'); }
  for (let r = 0; r < 16; r++) { const hw = 3 + r * .85; vR(g, 22 - hw, 8 + r, hw * 2, 1, r % 4 === 3 ? '#7e2430' : '#ec5c44'); }
  vR(g, 17, base - 15, 10, 15, '#8a4c28'); vR(g, 18, base - 34, 7, 7, '#ffcc5a'); vR(g, 21, base - 34, 1, 7, '#6a4428');
  vFin(c); return { cv: c, ax: 22, ay: base, hub: [0, 20 - base] };
}
function vWindmillBlades(angle) {
  const S = 64, [c, g] = vcv(S, S), cx = S / 2, cy = S / 2;
  for (let b = 0; b < 4; b++) { const a = angle + b * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
    for (let t = 2; t < 30; t++) for (let s = -1; s <= (t > 9 ? 6 : 0); s++) { const x = cx + ca * t - sa * s, y = cy + sa * t + ca * s; g.fillStyle = s <= 0 ? '#6e3c22' : (t + s) % 4 === 0 ? '#d8ccb8' : '#fff4e4'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } }
  vR(g, cx - 2, cy - 2, 5, 5, '#5a3a22'); return vFin(c, false);
}
function vShip(frame = 0, sail = '#fff4e4', emblem = '#e8423c') {
  const [c, g] = vcv(118, 96), wl = 84 + (frame % 2);
  for (let y = 0; y < 18; y++) { const hw = 52 - Math.max(0, y - 8) * 2.2; vR(g, 59 - hw, wl - 18 + y, hw * 2, 1, y < 3 ? '#c87a40' : y % 5 === 4 ? '#6e3c22' : '#9b5a30'); }
  vR(g, 10, wl - 18, 98, 3, '#e0a060'); for (let x = 20; x < 100; x += 14) vR(g, x, wl - 11, 5, 4, '#3a2410');
  vR(g, 56, wl - 86, 4, 70, '#7a4a2a'); vR(g, 30, wl - 76, 56, 2, '#7a4a2a');
  const wav = frame % 2;
  for (let y = 0; y < 46; y++) { const bow = Math.round(Math.sin(y / 46 * Math.PI) * (6 + wav)); vR(g, 32 + bow, wl - 74 + y, 52 - bow + wav, 1, y % 9 === 0 ? '#e8dcc8' : sail); }
  vEll(g, 60, wl - 52, 8, 8, emblem); vR(g, 57, wl - 55, 6, 6, '#ffd23f');
  vR(g, 60, wl - 92, 14, 6 - wav, '#3a6ae0'); vR(g, 92, wl - 30, 2, 14, '#7a4a2a');
  return vFin(c);
}
function vBoat(seed = 0) { const [c, g] = vcv(34, 14); for (let y = 0; y < 8; y++) { const hw = 15 - Math.max(0, y - 3) * 1.6; vR(g, 17 - hw, 5 + y, hw * 2, 1, y < 2 ? '#d08848' : '#9b5a30'); } vR(g, 6, 7, 22, 2, '#6e3c22'); vR(g, 14, 2, 1, 5, '#7a4a2a'); vR(g, 4 + seed % 3, 4, 8, 2, '#c8a070'); return vFin(c); }

// --- Properti luar ------------------------------------------------------------------
function vStall(a1, a2, goods, seed = 1) {
  const rnd = vRng(seed + 17), [c, g] = vcv(40, 36);
  vR(g, 3, 10, 3, 24, '#7a4a2a'); vR(g, 34, 10, 3, 24, '#7a4a2a');
  vR(g, 2, 22, 36, 8, '#b06a34'); vR(g, 2, 22, 36, 2, '#d8904c'); vR(g, 2, 30, 36, 3, '#6e3c22');
  for (let i = 0; i < 9; i++) { const col = goods[i % goods.length]; vR(g, 4 + i * 3.6, 18 + (i % 2), 4, 4, col); vR(g, 4 + i * 3.6, 18 + (i % 2), 2, 1, '#ffffff88'); }
  for (let x = 0; x < 40; x++) { const col = Math.floor(x / 5) % 2 ? a2 : a1; vR(g, x, 2, 1, 8, col); if (x % 5 === 2) vR(g, x - 1, 10, 3, 1, col); }
  vR(g, 0, 2, 40, 1, '#ffffff66');
  return vFin(c);
}
function vBarrel() { const [c, g] = vcv(12, 14); vR(g, 1, 1, 10, 13, '#a0602f'); vR(g, 0, 3, 12, 9, '#a0602f'); vR(g, 0, 3, 12, 1, '#4a3a3a'); vR(g, 0, 10, 12, 1, '#4a3a3a'); vR(g, 2, 1, 8, 2, '#c87a40'); vR(g, 3, 4, 1, 6, '#c87a40'); return vFin(c); }
function vCrate() { const [c, g] = vcv(14, 13); vR(g, 0, 0, 14, 13, '#c8884a'); vR(g, 0, 0, 14, 2, '#e0a868'); vR(g, 1, 1, 12, 1, '#e8b878'); for (const y of [4, 8]) vR(g, 0, y, 14, 1, '#8a5428'); vR(g, 2, 2, 1, 10, '#8a5428'); vR(g, 11, 2, 1, 10, '#8a5428'); return vFin(c); }
function vSack() { const [c, g] = vcv(11, 12); vR(g, 1, 3, 9, 9, '#d8c08a'); vR(g, 3, 1, 5, 3, '#c0a470'); vR(g, 4, 0, 3, 1, '#8a6a3a'); vR(g, 2, 4, 2, 4, '#efdcaa'); return vFin(c); }
function vPot(col = '#ff6a8a') { const [c, g] = vcv(10, 13); vR(g, 1, 7, 8, 6, '#c86a3a'); vR(g, 0, 6, 10, 2, '#e0884c'); vR(g, 2, 1, 6, 6, '#4fa83a'); vR(g, 3, 0, 4, 2, col); vR(g, 1, 3, 2, 2, col); vR(g, 7, 2, 2, 2, col); return vFin(c); }
function vLamp(on = 1) { const [c, g] = vcv(10, 32); vR(g, 4, 9, 2, 22, '#3a3050'); vR(g, 2, 29, 6, 3, '#3a3050'); vR(g, 1, 2, 8, 8, '#3a3050'); vR(g, 2, 3, 6, 6, on ? '#fff0a0' : '#ffd060'); vR(g, 3, 4, 2, 2, '#ffffff'); vR(g, 3, 0, 4, 2, '#3a3050'); return vFin(c, false); }
function vBench() { const [c, g] = vcv(26, 12); vR(g, 1, 2, 24, 3, '#b06a34'); vR(g, 1, 6, 24, 3, '#c87a40'); vR(g, 3, 9, 2, 3, '#4a3a3a'); vR(g, 21, 9, 2, 3, '#4a3a3a'); vR(g, 1, 6, 24, 1, '#e0a060'); return vFin(c); }
function vFenceH(w) { const [c, g] = vcv(w, 12); vR(g, 0, 3, w, 2, '#d8a868'); vR(g, 0, 7, w, 2, '#c08850'); for (let x = 0; x < w; x += 6) { vR(g, x, 0, 3, 12, '#e8c088'); vR(g, x, 0, 3, 1, '#fff0d0'); } return vFin(c); }
function vFenceV(h) { const [c, g] = vcv(4, h); vR(g, 0, 0, 3, h, '#d8a868'); for (let y = 0; y < h; y += 6) vR(g, 0, y, 4, 3, '#e8c088'); return vFin(c); }
function vSignpost(col = '#ffd23f') { const [c, g] = vcv(22, 26); vR(g, 10, 6, 3, 20, '#7a4a2a'); vR(g, 1, 3, 20, 8, '#c8884a'); vR(g, 1, 3, 20, 1, '#e8b070'); vR(g, 4, 6, 14, 2, col); return vFin(c); }
function vBoard() {
  const [c, g] = vcv(36, 32); vR(g, 3, 8, 3, 24, '#7a4a2a'); vR(g, 30, 8, 3, 24, '#7a4a2a'); vR(g, 0, 2, 36, 22, '#a0602f'); vR(g, 2, 4, 32, 18, '#c8884a');
  vR(g, 0, 0, 36, 3, '#7e2430'); vR(g, 0, 0, 36, 1, '#ec5c44');
  [[4, 6, '#fff4dc'], [14, 5, '#ffe9a8'], [24, 7, '#fff4dc'], [6, 14, '#ffe0e8'], [18, 13, '#fff4dc']].forEach(([x, y, col]) => { vR(g, x, y, 8, 7, col); vR(g, x + 1, y + 2, 6, 1, '#a08060'); vR(g, x + 1, y + 4, 4, 1, '#a08060'); vR(g, x + 3, y, 2, 1, '#e8423c'); });
  return vFin(c);
}
function vWell() { const [c, g] = vcv(26, 30); vEll(g, 13, 23, 12, 6, '#a99c88'); vEll(g, 13, 22, 9, 4, '#2f5a9a'); vR(g, 2, 8, 3, 16, '#7a4a2a'); vR(g, 21, 8, 3, 16, '#7a4a2a'); for (let r = 0; r < 7; r++) vR(g, r, 7 - r * .8, 26 - r * 2, 1, '#c03c36'); vR(g, 12, 9, 2, 7, '#8a6a4a'); vR(g, 10, 15, 6, 4, '#8a5a30'); return vFin(c); }
function vHay() { const [c, g] = vcv(22, 16); for (let y = 0; y < 16; y++) { const hw = Math.round(11 * Math.sqrt(1 - ((15 - y) / 16) ** 2)); vR(g, 11 - hw, y, hw * 2, 1, y % 3 ? '#f0cc5a' : '#d8a83a'); } vR(g, 6, 5, 3, 1, '#fff0a0'); return vFin(c); }
function vTent() { const [c, g] = vcv(40, 30); for (let y = 0; y < 26; y++) { const hw = Math.round(y * .8) + 1; vR(g, 20 - hw, 3 + y, hw * 2, 1, y % 5 === 4 ? '#2a8280' : '#3cb2a6'); vR(g, 20 - hw, 3 + y, Math.max(1, hw * .6), 1, '#6fdcc8'); } vR(g, 16, 16, 8, 13, '#1c3a3a'); vR(g, 19, 0, 2, 5, '#7a4a2a'); vR(g, 21, 0, 6, 3, '#ffd23f'); return vFin(c); }
function vCampfire(f) { const [c, g] = vcv(18, 18); vR(g, 2, 14, 14, 3, '#6e3c22'); vR(g, 4, 12, 10, 2, '#8a5228'); const h = [0, 2, 1][f % 3]; vR(g, 5, 5 + h, 8, 8 - h, '#ff8a1f'); vR(g, 7, 2 + h, 4, 11 - h, '#ffd23f'); vR(g, 8, 7, 2, 5, '#fff4b0'); if (f % 2) vR(g, 4, 3, 1, 1, '#ffd23f'); else vR(g, 13, 2, 1, 1, '#ff8a1f'); return vFin(c, false); }
function vChest(open = false) { const [c, g] = vcv(16, 14); vR(g, 1, 6, 14, 8, '#a0602f'); vR(g, 1, open ? 1 : 2, 14, open ? 3 : 5, '#c8784a'); vR(g, 1, 6, 14, 1, '#ffd23f'); vR(g, 7, 6, 2, 4, '#ffd23f'); if (open) vR(g, 3, 5, 10, 2, '#fff09a'); vR(g, 1, 12, 14, 2, '#6e3c22'); return vFin(c); }
function vCrystal(f = 0, col = ['#bff4ff', '#6ad8ff', '#3a8ae8']) {
  const [c, g] = vcv(20, 34), lift = [0, 1, 2, 1][f % 4];
  for (let y = 0; y < 22; y++) { const hw = y < 9 ? Math.round(y * .8) : Math.round(7 - (y - 9) * .55); if (hw < 0) continue; vR(g, 10 - hw, 2 + y - lift, hw * 2, 1, col[1]); vR(g, 10 - hw, 2 + y - lift, Math.max(1, hw * .5), 1, col[0]); vR(g, 10 + hw * .4, 2 + y - lift, hw * .6, 1, col[2]); }
  vR(g, 8, 6 - lift, 2, 3, '#ffffff'); if (f % 2) { vR(g, 2, 8, 1, 1, '#fff'); vR(g, 17, 14, 1, 1, '#fff'); } else vR(g, 16, 5, 1, 1, '#fff');
  return vFin(c, false);
}
function vPedestal() { const [c, g] = vcv(22, 16); vR(g, 3, 2, 16, 12, '#c0b4c8'); vR(g, 1, 0, 20, 3, '#ddd4e4'); vR(g, 1, 13, 20, 3, '#9a90a8'); vR(g, 3, 2, 2, 12, '#e4dcec'); return vFin(c); }
function vBookStatue() { const [c, g] = vcv(30, 34); vR(g, 5, 24, 20, 10, '#a99c88'); vR(g, 3, 22, 24, 3, '#c8bca8'); vR(g, 4, 6, 11, 16, '#fbe9c6'); vR(g, 15, 6, 11, 16, '#f0dcb0'); vR(g, 14, 5, 2, 18, '#6a34b0'); for (let i = 0; i < 4; i++) { vR(g, 6, 9 + i * 3, 7, 1, '#9a8060'); vR(g, 17, 9 + i * 3, 7, 1, '#9a8060'); } vR(g, 4, 4, 22, 2, '#7c38ac'); return vFin(c); }
function vCave() { const [c, g] = vcv(64, 44); for (let y = 0; y < 44; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot((x - 32) / 32, (y - 44) / 42); if (d < 1) { g.fillStyle = y < 14 ? '#b4aac4' : d > .8 ? '#6a6080' : (x + y) % 7 ? '#8c82a2' : '#7a7090'; g.fillRect(x, y, 1, 1); } } vEll(g, 32, 40, 13, 14, '#140c22'); vR(g, 19, 40, 27, 4, '#140c22'); vR(g, 10, 6, 6, 3, '#4fa83a'); vR(g, 44, 9, 7, 3, '#4fa83a'); vR(g, 24, 36, 2, 2, '#6ad8ff'); vR(g, 40, 38, 2, 2, '#b874ff'); return vFin(c, false); }
function vCow(f = 0) { const [c, g] = vcv(28, 20); vR(g, 4, 5, 18, 10, '#fff4ea'); vR(g, 8, 6, 6, 5, '#3a2a30'); vR(g, 16, 10, 4, 4, '#3a2a30'); vR(g, 20, 3, 7, 8, '#fff4ea'); vR(g, 24, 8, 4, 3, '#ffb0b8'); vR(g, 21, 5, 1, 1, '#2a1d3c'); vR(g, 20, 1, 2, 2, '#e0d0b0'); const s = f % 2; vR(g, 5 + s, 15, 3, 4, '#3a2a30'); vR(g, 18 - s, 15, 3, 4, '#3a2a30'); vR(g, 2, 6, 2, 6, '#3a2a30'); return vFin(c); }
function vChicken(f = 0) { const [c, g] = vcv(12, 12); const s = f % 2; vR(g, 2, 4 + s, 7, 5, '#ffffff'); vR(g, 7, 1 + s, 4, 4, '#ffffff'); vR(g, 8, 0 + s, 2, 1, '#e8423c'); vR(g, 11, 3 + s, 1, 1, '#ffb83a'); vR(g, 9, 2 + s, 1, 1, '#2a1d3c'); vR(g, 4, 9, 1, 3, '#ffb83a'); vR(g, 7, 9, 1, 3, '#ffb83a'); vR(g, 2, 5 + s, 2, 2, '#e8e0d8'); return vFin(c); }
function vButterfly(f = 0, col = '#ff9ad0') { const [c, g] = vcv(7, 5); vR(g, 3, 1, 1, 3, '#3a2a40'); if (f % 2) { vR(g, 0, 0, 3, 3, col); vR(g, 4, 0, 3, 3, col); } else { vR(g, 1, 1, 2, 2, col); vR(g, 4, 1, 2, 2, col); } return c; }
// ikon kecil benda quest (dipakai di dunia & jurnal)
function vItemIcon(kind) {
  const [c, g] = vcv(14, 14);
  const P = {
    kucing: () => { vR(g, 2, 5, 9, 6, '#ff9a3c'); vR(g, 8, 2, 5, 5, '#ff9a3c'); vR(g, 8, 1, 1, 2, '#ff9a3c'); vR(g, 12, 1, 1, 2, '#ff9a3c'); vR(g, 9, 4, 1, 1, '#2a1d3c'); vR(g, 11, 4, 1, 1, '#2a1d3c'); vR(g, 0, 4, 2, 2, '#ff9a3c'); vR(g, 3, 6, 6, 1, '#ffc27a'); vR(g, 3, 11, 2, 2, '#ff9a3c'); vR(g, 8, 11, 2, 2, '#ff9a3c'); },
    kitab: () => { vR(g, 2, 2, 10, 11, '#6a34b0'); vR(g, 3, 3, 8, 9, '#8a54d0'); vR(g, 5, 5, 4, 2, '#ffd23f'); vR(g, 2, 11, 10, 2, '#fbe9c6'); },
    tali: () => { vEll(g, 7, 8, 5, 4, '#c8a070'); vEll(g, 7, 8, 2, 1, '#8a6a3a'); vR(g, 10, 3, 2, 4, '#c8a070'); },
    bunga: () => { vR(g, 6, 7, 2, 7, '#3f8a3e'); for (const [x, y] of [[4, 3], [8, 3], [4, 7], [8, 7]]) vR(g, x, y, 3, 3, '#b8e8ff'); vR(g, 6, 5, 3, 3, '#ffffff'); vR(g, 7, 6, 1, 1, '#6ad8ff'); },
    peta: () => { vR(g, 1, 3, 12, 9, '#fbe9c6'); vR(g, 1, 3, 12, 1, '#c8a070'); vR(g, 3, 6, 4, 1, '#a08060'); vR(g, 8, 8, 3, 3, '#e8423c'); vR(g, 9, 9, 1, 1, '#fff'); },
    lensa: () => { vEll(g, 7, 7, 5, 5, '#ffd23f'); vEll(g, 7, 7, 3, 3, '#cff4ff'); vR(g, 5, 5, 2, 1, '#ffffff'); },
    telur: () => { vEll(g, 7, 8, 4, 5, '#fff4e4'); vR(g, 5, 5, 2, 2, '#ffffff'); },
    roti: () => { vEll(g, 7, 8, 6, 4, '#d88a3a'); vR(g, 3, 6, 8, 2, '#f0b060'); vR(g, 5, 7, 1, 2, '#a85a20'); vR(g, 8, 7, 1, 2, '#a85a20'); },
    paket: () => { vR(g, 2, 3, 10, 9, '#c8884a'); vR(g, 6, 3, 2, 9, '#7e2430'); vR(g, 2, 6, 10, 2, '#7e2430'); },
    kunci: () => { vEll(g, 4, 5, 3, 3, '#ffd23f'); vR(g, 6, 5, 7, 2, '#ffd23f'); vR(g, 10, 7, 2, 3, '#ffd23f'); vR(g, 4, 5, 1, 1, '#2a1d3c'); }
  };
  (P[kind] || P.paket)(); return vFin(c, false);
}

// --- Perabot interior ----------------------------------------------------------------
function vBookshelf(seed = 1, w = 32) {
  const rnd = vRng(seed + 41), [c, g] = vcv(w, 42), cols = ['#e8423c', '#3d6be0', '#4fa83a', '#ffd23f', '#9a5ae0', '#ff8a3c', '#3fd0c0', '#fbe9c6'];
  vR(g, 0, 0, w, 42, '#7a4426'); vR(g, 2, 2, w - 4, 38, '#4a2814');
  for (let s = 0; s < 4; s++) { const y = 3 + s * 9; let x = 3; while (x < w - 4) { const bw = 2 + (rnd() * 2 | 0), bh = 6 + (rnd() * 2 | 0); vR(g, x, y + 8 - bh, bw, bh, cols[rnd() * cols.length | 0]); vR(g, x, y + 8 - bh, 1, 1, '#ffffff66'); x += bw + (rnd() < .15 ? 2 : 0); } vR(g, 2, y + 8, w - 4, 1, '#a0602f'); }
  vR(g, 0, 0, w, 2, '#a0602f'); return vFin(c);
}
function vTable(w = 28, round = false, cloth = null) {
  const [c, g] = vcv(w, 20);
  if (round) { vEll(g, w / 2, 8, w / 2 - 1, 6, cloth || '#c8884a'); vEll(g, w / 2, 7, w / 2 - 3, 4, cloth ? '#ffffff55' : '#e0a868'); vR(g, w / 2 - 2, 13, 4, 6, '#7a4426'); }
  else { vR(g, 0, 3, w, 9, cloth || '#c8884a'); vR(g, 0, 3, w, 2, '#e8b070'); vR(g, 0, 12, w, 2, '#7a4426'); vR(g, 2, 14, 3, 6, '#6e3c22'); vR(g, w - 5, 14, 3, 6, '#6e3c22'); }
  return vFin(c);
}
function vChair() { const [c, g] = vcv(10, 14); vR(g, 1, 0, 8, 7, '#a0602f'); vR(g, 2, 1, 6, 1, '#d08a48'); vR(g, 0, 7, 10, 3, '#c87a40'); vR(g, 1, 10, 2, 4, '#6e3c22'); vR(g, 7, 10, 2, 4, '#6e3c22'); return vFin(c); }
function vBed(col = '#e8423c') { const [c, g] = vcv(24, 34); vR(g, 0, 0, 24, 6, '#7a4426'); vR(g, 1, 6, 22, 26, '#a0602f'); vR(g, 2, 6, 20, 8, '#fff4ea'); vR(g, 2, 14, 20, 18, col); vR(g, 2, 14, 20, 2, '#ffffff55'); vR(g, 0, 30, 24, 4, '#6e3c22'); return vFin(c); }
function vCounter(w = 60, top = '#c8884a') { const [c, g] = vcv(w, 22); vR(g, 0, 4, w, 18, '#8a4c28'); vR(g, 0, 2, w, 5, top); vR(g, 0, 2, w, 1, '#ffffff55'); for (let x = 6; x < w; x += 12) vR(g, x, 10, 8, 9, '#6e3c22'); return vFin(c); }
function vFireplace(f = 0) { const [c, g] = vcv(34, 34); vR(g, 0, 4, 34, 30, '#a89cb0'); vR(g, 0, 0, 34, 5, '#8a5a3a'); for (let y = 8; y < 34; y += 5) for (let x = (y / 5 % 2) * 4; x < 34; x += 8) vR(g, x, y, 1, 4, '#867a90'); vR(g, 7, 14, 20, 20, '#2a1d3c'); const h = [0, 2, 1][f % 3]; vR(g, 10, 22 + h, 14, 10 - h, '#ff8a1f'); vR(g, 13, 19 + h, 8, 13 - h, '#ffd23f'); vR(g, 15, 25, 4, 6, '#fff4b0'); vR(g, 9, 31, 16, 3, '#6e3c22'); return vFin(c, false); }
function vCauldron(f = 0) { const [c, g] = vcv(22, 22); vEll(g, 11, 13, 10, 8, '#3a3050'); vEll(g, 11, 8, 9, 3, '#7affb0'); vR(g, 4 + f % 3 * 4, 4 - f % 2, 3, 3, '#b8ffd0'); vR(g, 14 - f % 2 * 3, 2, 2, 2, '#b8ffd0'); vR(g, 3, 19, 3, 3, '#3a3050'); vR(g, 16, 19, 3, 3, '#3a3050'); vR(g, 6, 20, 10, 2, f % 2 ? '#ff8a1f' : '#ffd23f'); return vFin(c, false); }
function vPotionShelf(seed = 1) { const rnd = vRng(seed), [c, g] = vcv(34, 34), cols = ['#ff5a8a', '#5ad0ff', '#7aff9a', '#ffd23f', '#b874ff']; vR(g, 0, 0, 34, 34, '#6e3c22'); vR(g, 2, 2, 30, 30, '#3a2014'); for (let s = 0; s < 3; s++) { for (let i = 0; i < 5; i++) { const x = 4 + i * 6, y = 4 + s * 10, col = cols[rnd() * 5 | 0]; vR(g, x, y + 3, 4, 5, col); vR(g, x + 1, y + 1, 2, 2, '#e8e0f0'); vR(g, x, y + 3, 1, 2, '#ffffff99'); } vR(g, 2, 12 + s * 10, 30, 1, '#a0602f'); } return vFin(c); }
function vAnvil() { const [c, g] = vcv(20, 14); vR(g, 0, 0, 20, 5, '#5a5070'); vR(g, 0, 0, 20, 1, '#9a90b0'); vR(g, 6, 5, 8, 4, '#4a4060'); vR(g, 3, 9, 14, 5, '#3a3050'); vR(g, 16, 1, 4, 2, '#7a7090'); return vFin(c); }
function vForge(f = 0) { const [c, g] = vcv(30, 34); vR(g, 0, 6, 30, 28, '#7a6a80'); for (let y = 10; y < 34; y += 6) vR(g, 0, y, 30, 1, '#5a4a60'); vR(g, 5, 16, 20, 14, '#2a1d3c'); vR(g, 8, 22 + f % 2, 14, 7, '#ff6a1f'); vR(g, 11, 20, 8, 9, '#ffd23f'); vR(g, 10, 0, 10, 7, '#5a4a60'); return vFin(c, false); }
function vWeaponRack() { const [c, g] = vcv(28, 28); vR(g, 0, 22, 28, 4, '#7a4426'); vR(g, 0, 2, 28, 3, '#7a4426'); vR(g, 4, 3, 2, 21, '#c8c0d8'); vR(g, 3, 20, 4, 2, '#7a4426'); vR(g, 12, 2, 2, 22, '#8a5a30'); vR(g, 10, 2, 6, 4, '#c8c0d8'); vR(g, 21, 5, 2, 19, '#c8c0d8'); vR(g, 19, 8, 6, 2, '#ffd23f'); return vFin(c); }
function vDisplay(item = '#ffd23f') { const [c, g] = vcv(16, 24); vR(g, 3, 10, 10, 14, '#8a4c28'); vR(g, 1, 8, 14, 3, '#c8884a'); vR(g, 4, 1, 8, 7, '#cff4ff55'); vR(g, 5, 3, 6, 4, item); vR(g, 5, 3, 2, 1, '#ffffff'); return vFin(c); }
function vRug(w, h, a = '#c03c36', b = '#ffd23f') { const [c, g] = vcv(w, h); vR(g, 0, 0, w, h, a); vR(g, 2, 2, w - 4, h - 4, b); vR(g, 4, 4, w - 8, h - 8, a); for (let x = 6; x < w - 6; x += 6) vR(g, x, h / 2 - 1, 3, 2, b); return c; }
function vBlackboard() { const [c, g] = vcv(64, 30); vR(g, 0, 0, 64, 28, '#7a4426'); vR(g, 2, 2, 60, 23, '#2f5a48'); vR(g, 6, 6, 18, 2, '#e8f0e8'); vR(g, 8, 10, 12, 2, '#e8f0e8'); vR(g, 30, 7, 2, 10, '#e8f0e8'); vR(g, 34, 9, 10, 2, '#ffe9a0'); vR(g, 46, 6, 2, 10, '#e8f0e8'); vR(g, 50, 13, 8, 2, '#e8f0e8'); vR(g, 6, 18, 30, 1, '#bfd8c8'); vR(g, 0, 26, 64, 3, '#a0602f'); return vFin(c); }
function vDesk() { const [c, g] = vcv(24, 16); vR(g, 0, 2, 24, 7, '#c8884a'); vR(g, 0, 2, 24, 2, '#e8b070'); vR(g, 2, 9, 3, 7, '#6e3c22'); vR(g, 19, 9, 3, 7, '#6e3c22'); vR(g, 8, 0, 8, 3, '#fbe9c6'); vR(g, 12, 0, 1, 3, '#a08060'); return vFin(c); }
function vThrone() { const [c, g] = vcv(32, 40); vR(g, 4, 0, 24, 26, '#ffd23f'); vR(g, 7, 3, 18, 20, '#a8263a'); vR(g, 14, 1, 4, 4, '#6ad8ff'); vR(g, 0, 20, 32, 8, '#e0891c'); vR(g, 3, 22, 26, 5, '#c03c36'); vR(g, 2, 28, 4, 12, '#e0891c'); vR(g, 26, 28, 4, 12, '#e0891c'); vR(g, 6, 28, 20, 4, '#c03c36'); return vFin(c); }
function vPillar(h = 46) { const [c, g] = vcv(14, h); vR(g, 0, 0, 14, 4, '#ddd4e4'); vR(g, 2, 4, 10, h - 8, '#c8c0d8'); vR(g, 3, 4, 2, h - 8, '#efe8f4'); vR(g, 9, 4, 2, h - 8, '#a89cb8'); vR(g, 0, h - 4, 14, 4, '#ddd4e4'); return vFin(c); }
function vBanner(col = '#7c38ac') { const [c, g] = vcv(14, 30); vR(g, 0, 0, 14, 2, '#ffd23f'); vR(g, 1, 2, 12, 24, col); vR(g, 4, 9, 6, 6, '#ffd23f'); vR(g, 1, 26, 4, 4, col); vR(g, 9, 26, 4, 4, col); return vFin(c); }
function vGold() { const [c, g] = vcv(22, 12); for (let y = 0; y < 10; y++) { const hw = Math.round(10 * Math.sqrt(1 - ((9 - y) / 10) ** 2)); vR(g, 11 - hw, 2 + y, hw * 2, 1, y % 3 ? '#ffd23f' : '#e0891c'); } vR(g, 7, 4, 2, 1, '#fff09a'); vR(g, 13, 6, 2, 1, '#fff09a'); return vFin(c); }
function vPetBed(col = '#ff8fb8') { const [c, g] = vcv(20, 10); vEll(g, 10, 5, 9, 4, col); vEll(g, 10, 4, 6, 2, '#fff0f4'); return vFin(c); }
function vGlobe() { const [c, g] = vcv(14, 20); vEll(g, 7, 6, 6, 6, '#3d8fd6'); vR(g, 3, 4, 4, 3, '#4fa83a'); vR(g, 8, 7, 3, 3, '#4fa83a'); vR(g, 6, 12, 2, 5, '#7a4426'); vR(g, 3, 17, 8, 3, '#7a4426'); return vFin(c); }
function vMapTable() { const [c, g] = vcv(36, 22); vR(g, 0, 2, 36, 12, '#a0602f'); vR(g, 2, 3, 32, 9, '#fbe9c6'); vR(g, 5, 5, 10, 4, '#7cc4f0'); vR(g, 18, 4, 8, 6, '#9ad06a'); vR(g, 28, 6, 3, 3, '#e8423c'); vR(g, 2, 14, 3, 8, '#6e3c22'); vR(g, 31, 14, 3, 8, '#6e3c22'); return vFin(c); }
function vWheel() { const [c, g] = vcv(22, 22); vEll(g, 11, 11, 8, 8, '#8a4c28'); vEll(g, 11, 11, 5, 5, '#00000000'); g.clearRect(7, 7, 9, 9); for (let a = 0; a < 8; a++) { const x = 11 + Math.cos(a * Math.PI / 4) * 10, y = 11 + Math.sin(a * Math.PI / 4) * 10; vR(g, x - 1, y - 1, 2, 2, '#c87a40'); } vR(g, 9, 9, 4, 4, '#ffd23f'); return vFin(c); }
function vStairs() { const [c, g] = vcv(30, 30); for (let i = 0; i < 6; i++) { vR(g, 0, i * 5, 30, 5, i % 2 ? '#a89cb0' : '#c0b4c8'); vR(g, 0, i * 5, 30, 1, '#e0d8e8'); } return vFin(c); }
function vWindowWall(col = '#9ad8ff') { const [c, g] = vcv(18, 20); vR(g, 0, 0, 18, 20, '#5a3a22'); vR(g, 2, 2, 14, 16, col); vR(g, 2, 2, 14, 6, '#e0f6ff'); vR(g, 8, 2, 2, 16, '#5a3a22'); vR(g, 2, 9, 14, 2, '#5a3a22'); return c; }
function vPainting(seed = 1) { const [c, g] = vcv(20, 16); vR(g, 0, 0, 20, 16, '#e0891c'); vR(g, 2, 2, 16, 12, '#7cc4f0'); vR(g, 2, 9, 16, 5, '#58b04e'); vR(g, 10 + seed % 4, 4, 3, 3, '#ffd23f'); return c; }
function vPortal(f = 0) {
  const [c, g] = vcv(44, 48);
  for (let y = 0; y < 44; y++) { const hw = y < 20 ? Math.round(Math.sqrt(Math.max(0, 400 - (20 - y) ** 2))) : 20; vR(g, 22 - hw, y + 2, 5, 1, '#c0b4c8'); vR(g, 22 + hw - 5, y + 2, 5, 1, '#9a90a8'); }
  for (let y = 6; y < 44; y++) { const hw = y < 22 ? Math.round(Math.sqrt(Math.max(0, 256 - (22 - y) ** 2))) : 16; vR(g, 22 - hw + 1, y + 2, (hw - 1) * 2, 1, ['#5a2ab0', '#7a4ad8', '#9a5ae0', '#7fe8ff'][(Math.floor((y + f * 3) / 4)) % 4]); }
  for (let i = 0; i < 5; i++) { const a = f * .8 + i * 1.25, x = 22 + Math.cos(a) * 9, y = 28 + Math.sin(a) * 9; vR(g, x, y, 2, 2, '#ffffff'); }
  vR(g, 2, 44, 40, 4, '#8a7e98'); vR(g, 18, 0, 8, 5, '#ffd23f'); vR(g, 20, 1, 4, 3, '#7fe8ff');
  return vFin(c, false);
}
