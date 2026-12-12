'use strict';
// NAHWUTOPIA — perlengkapan ajaib beranimasi. Slot baru di samping outfit/benda/aksesori lama,
// jadi data dan indeks profil lama tidak berubah. Setiap slot: indeks 0 = kosong.
const magicRarity = { biasa: ['Biasa', '#cdc3f0'], langka: ['Langka', '#56c8ff'], epik: ['Epik', '#b48ae8'], legenda: ['Legendaris', '#ffd23f'] };
const magicSlots = [['back', 'Punggung'], ['head', 'Kepala'], ['aura', 'Aura'], ['body', 'Badan'], ['charm', 'Benda melayang']];
const magicItems = {
  back: [['Tanpa', 0, 'biasa'], ['Sayap naga', 9, 'legenda'], ['Sayap malaikat', 6, 'epik'], ['Sayap kelelawar', 4, 'langka'], ['Sayap mekanik rune', 8, 'epik'], ['Jetpack kristal', 7, 'epik'], ['Roket mini uap', 3, 'langka'], ['Jubah bintang melayang', 5, 'langka'], ['Ransel ajaib', 1, 'biasa']],
  head: [['Tanpa', 0, 'biasa'], ['Mahkota kerajaan', 12, 'legenda'], ['Mahkota mini', 2, 'langka'], ['Topi penyihir', 5, 'epik'], ['Helm ksatria', 6, 'epik'], ['Topi penjelajah', 1, 'biasa'], ['Bando telinga kucing', 2, 'biasa'], ['Tanduk ajaib', 4, 'langka'], ['Lingkaran halo', 10, 'legenda']],
  aura: [['Tanpa', 0, 'biasa'], ['Cincin aura', 3, 'langka'], ['Bola sihir melayang', 5, 'epik'], ['Kristal kekuatan', 7, 'epik'], ['Sabuk rune melayang', 9, 'legenda'], ['Api di bahu', 6, 'epik'], ['Kristal es', 6, 'epik'], ['Petir berderak', 8, 'legenda']],
  body: [['Tanpa', 0, 'biasa'], ['Pelindung bahu', 3, 'langka'], ['Pelindung lengan', 2, 'biasa'], ['Sepatu cahaya', 4, 'langka'], ['Syal bercahaya', 1, 'biasa'], ['Tas harta', 5, 'langka']],
  charm: [['Tanpa', 0, 'biasa'], ['Buku nahwu melayang', 1, 'biasa'], ['Gulungan i‘rab', 2, 'langka'], ['Pena bulu ajaib', 3, 'langka'], ['Lentera fantasi', 4, 'langka'], ['Kompas ajaib', 5, 'epik'], ['Lencana ilmu', 8, 'legenda']]
};
const magicEmpty = { back: 0, head: 0, aura: 0, body: 0, charm: 0 };

function mxPoly(g, pts, c) { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
function mxDisc(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
function mxSpark(g, x, y, c, big) { g.fillStyle = c; g.fillRect(x, y, 1, 1); if (big) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } }

// --- Lapisan belakang (di balik badan) -------------------------------------
function drawMagicBehind(g, G, m, f) {
  const { cx, x, w, y, hip, base, head } = G, sy = y + 4, flap = (Math.sin(f * .7) + 1) / 2;
  const wing = (s, style) => {
    const k = style === 'mech' ? (Math.sin(f * .35) + 1) / 2 : flap, up = 6 + k * 8;
    if (style === 'dragon' || style === 'bat') {
      const mem = style === 'dragon' ? '#d8428a' : '#5a3a8a', bone = style === 'dragon' ? '#7a2a74' : '#2d1f52';
      mxPoly(g, [[cx + s * 3, sy], [cx + s * 10, sy - up], [cx + s * 22, sy - up + 2], [cx + s * 20, sy + 3], [cx + s * 16, sy + 1], [cx + s * 14, sy + 7], [cx + s * 9, sy + 3], [cx + s * 6, sy + 8]], mem);
      g.fillStyle = bone; for (const t of [.35, .6, .85]) { for (let i = 0; i < 9; i++) g.fillRect(Math.round(cx + s * (3 + (19 * t) * i / 9)), Math.round(sy - (up - 2) * i / 9 * t * 1.2), 1, 1); }
      if (style === 'dragon') { g.fillStyle = '#ffd23f'; g.fillRect(cx + s * 10 - (s < 0 ? 1 : 0), sy - up - 1, 2, 2); }
    } else if (style === 'angel') {
      for (let i = 0; i < 5; i++) { const ex = cx + s * (6 + i * 3.5), ey = sy - 2 - k * (6 - i) + i * 1.2; mxPoly(g, [[ex - s * 3, ey + 6], [ex + s * 2, ey - 4 - (4 - i)], [ex + s * 4, ey + 1], [ex + s, ey + 9]], i % 2 ? '#f2ecff' : '#ffffff'); }
      g.fillStyle = '#ffe9a8'; g.fillRect(cx + s * 8, sy - 6 - Math.round(k * 4), 2, 1);
    } else if (style === 'mech') {
      for (let i = 0; i < 3; i++) { const ang = -.9 + i * .45 - k * .25; const ex = cx + s * Math.cos(ang) * 20, ey = sy + Math.sin(ang) * 20; g.strokeStyle = '#a0602f'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + s * 4, sy); g.lineTo(ex, ey); g.stroke(); mxPoly(g, [[cx + s * 6, sy + 1], [ex, ey], [ex - s * 2, ey + 5]], i === 1 ? '#3fd0c0' : '#2a998f'); }
      mxDisc(g, cx + s * 6, sy, 3, '#e0891c'); g.fillStyle = '#5e3418'; g.fillRect(cx + s * 6, sy, 1, 1);
    }
  };
  if (m.back === 1) { wing(-1, 'dragon'); wing(1, 'dragon'); }
  if (m.back === 2) { wing(-1, 'angel'); wing(1, 'angel'); }
  if (m.back === 3) { wing(-1, 'bat'); wing(1, 'bat'); }
  if (m.back === 4) { wing(-1, 'mech'); wing(1, 'mech'); }
  if (m.back === 5) { // jetpack kristal: dua tabung mengintip di kiri-kanan badan
    for (const tx of [x - 6, x + w + 1]) { g.fillStyle = '#c47a40'; g.fillRect(tx, y - 1, 5, 15); g.fillStyle = '#e0a060'; g.fillRect(tx, y - 1, 1, 15); g.fillStyle = '#6c5fb0'; g.fillRect(tx, y - 3, 5, 2); g.fillStyle = f % 4 < 2 ? '#7fe8ff' : '#3fd0c0'; g.fillRect(tx + 1, y + 4, 3, 4); g.fillStyle = '#5e3418'; g.fillRect(tx + 1, y + 14, 3, 2); }
  }
  if (m.back === 6) { const rx = x + w - 1, ry = y - 12 + (f % 2); g.fillStyle = '#e8423c'; mxPoly(g, [[rx + 2, ry - 4], [rx + 5, ry + 1], [rx - 1, ry + 1]], '#e8423c'); g.fillStyle = '#d6d0ec'; g.fillRect(rx - 1, ry + 1, 6, 12); g.fillStyle = '#7fe8ff'; g.fillRect(rx + 1, ry + 4, 2, 2); g.fillStyle = '#a0602f'; g.fillRect(rx - 2, ry + 11, 8, 2); }
  if (m.back === 7) { // jubah bintang melayang
    const sw = Math.round(Math.sin(f * .5) * 2);
    for (let i = 0; i < 26; i++) { const spread = Math.floor(i / 3); g.fillStyle = i % 6 === 5 ? '#3a1f8e' : '#4a2ab0'; g.fillRect(x - 4 - spread + Math.round(sw * i / 26), y + i - 1, w + 8 + spread * 2, 1); }
    for (const [a, b] of [[-6, 6], [w + 3, 10], [-2, 18], [w, 20], [3, 13]]) mxSpark(g, x + a + (b > 15 ? sw : 0), y + b, (f + a) % 4 < 2 ? '#fff6c0' : '#7fe8ff', (f + b) % 6 === 0);
  }
  if (m.back === 8) { g.fillStyle = '#7a4426'; g.fillRect(x - 2, y - 4, w + 4, 6); g.fillStyle = '#9b5a30'; g.fillRect(x - 1, y - 3, w + 2, 4); g.fillStyle = f % 6 < 3 ? '#b48ae8' : '#7fe8ff'; g.fillRect(cx - 1, y - 2, 3, 2); }
  if (m.aura === 1) { const c = ['#ffd23f', '#7fe8ff', '#b48ae8'][Math.floor(f / 3) % 3], rr = 13 + (f % 4 < 2 ? 0 : 1); g.fillStyle = c; for (let a = Math.PI; a < Math.PI * 2; a += .08) g.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(base - 1 + Math.sin(a) * 3), 1, 1); }
  // orbit: bagian belakang lintasan
  if (m.aura === 2 || m.aura === 3 || m.aura === 4) drawOrbit(g, G, m.aura, f, 'back');
}
function drawOrbit(g, G, kind, f, layer) {
  const { cx, y, hip } = G, cyy = kind === 4 ? hip - 3 : y + 6, n = kind === 4 ? 8 : kind === 3 ? 2 : 3, rx = kind === 4 ? 14 : 19, ry = kind === 4 ? 3 : 6;
  for (let i = 0; i < n; i++) {
    const a = f * .25 + i * Math.PI * 2 / n, front = Math.sin(a) > 0;
    if ((layer === 'front') !== front) continue;
    const px = Math.round(cx + Math.cos(a) * rx), py = Math.round(cyy + Math.sin(a) * ry + (kind === 2 ? Math.sin(f * .5 + i) * 2 : 0));
    if (kind === 2) { const c = ['#ff6b8a', '#7fe8ff', '#ffd23f'][i]; mxDisc(g, px, py, 2.4, c); g.fillStyle = '#fff'; g.fillRect(px - 1, py - 1, 1, 1); }
    if (kind === 3) { const c = i ? '#b48ae8' : '#56c8ff'; mxPoly(g, [[px, py - 4], [px + 2, py], [px, py + 4], [px - 2, py]], c); g.fillStyle = '#fff'; g.fillRect(px - 1, py - 2, 1, 2); }
    if (kind === 4) { g.fillStyle = (f + i) % 5 === 0 ? '#ffffff' : '#ffd23f'; const glyph = [[0, 0, 1, 3], [0, 0, 3, 1], [2, 0, 1, 3], [0, 2, 3, 1]][i % 4]; g.fillRect(px + glyph[0], py + glyph[1], glyph[2], glyph[3]); g.fillRect(px + 1, py + 1, 1, 1); }
  }
}

// --- Lapisan depan (setelah badan & wajah, sebelum garis tepi) -----------
function drawMagicFront(g, G, m, f) {
  const { cx, x, w, y, hip, base, head } = G, r = (a, b, ww, hh, c) => { g.fillStyle = c; g.fillRect(a, b, ww, hh); };
  // badan
  if (m.body === 1) for (const sx of [x - 3, x + w - 2]) { r(sx, y - 1, 6, 4, '#c9d1e8'); r(sx, y - 1, 6, 1, '#ffffff'); r(sx, y + 2, 6, 1, '#ffd23f'); r(sx + 2, y, 2, 1, '#8a96b8'); }
  if (m.body === 2) for (const sx of [x - 2, x + w - 1]) { r(sx, y + 8, 4, 4, '#a0602f'); r(sx, y + 9, 4, 1, '#ffd23f'); r(sx, y + 11, 4, 1, '#ffd23f'); }
  if (m.body === 3) for (const fx of [x + 1, x + w - 7]) { r(fx, base - 4, 6, 4, '#3fd0c0'); r(fx, base - 4, 6, 1, '#b8fff3'); if (f % 4 < 2) r(fx + 1 + (f % 3), base, 1, 1, '#b8fff3'); }
  if (m.body === 4) { const c = ['#3fd0c0', '#7fe8ff', '#b8fff3', '#7fe8ff'][f % 4]; r(cx - 6, y, 13, 2, c); r(cx - 6, y + 2, 13, 1, '#2a998f'); r(cx + 3, y + 2, 3, 6, c); r(cx + 4 + (f % 2), y + 7, 3, 2, '#2a998f'); }
  if (m.body === 5) { r(x - 4, hip - 8, 8, 7, '#b8743c'); r(x - 4, hip - 8, 8, 2, '#ffd23f'); r(x - 1, hip - 5, 2, 2, '#fff09a'); if (f % 8 < 2) r(x - 6, hip - 10, 1, 1, '#fff6c0'); }
  // kepala
  const hx = cx - 5, ht = head;
  if (m.head === 1) { const sh = f % 16 < 2; r(hx - 1, ht - 2, 12, 3, '#ffd23f'); for (const px of [hx - 1, hx + 4, hx + 9]) { r(px + (px === hx + 4 ? 0 : 0), ht - 6, 2, 4, '#ffd23f'); r(px, ht - 7, 2, 1, sh ? '#ffffff' : '#fff09a'); } r(hx + 1, ht - 1, 2, 1, '#e8423c'); r(hx + 5, ht - 2, 2, 2, '#56c8ff'); r(hx + 8, ht - 1, 2, 1, '#4fc35a'); if (sh) { r(hx + 12, ht - 8, 1, 3, '#fff'); r(hx + 11, ht - 7, 3, 1, '#fff'); } }
  if (m.head === 2) { r(hx + 6, ht - 3, 6, 2, '#ffd23f'); r(hx + 6, ht - 5, 1, 2, '#ffd23f'); r(hx + 8, ht - 6, 2, 3, '#ffd23f'); r(hx + 11, ht - 5, 1, 2, '#ffd23f'); r(hx + 8, ht - 2, 2, 1, '#e8423c'); if (f % 14 < 2) r(hx + 13, ht - 7, 1, 1, '#fff'); }
  if (m.head === 3) { const sw = Math.round(Math.sin(f * .4) * 1.5); r(hx - 4, ht, 18, 2, '#4a2ab0'); for (let i = 0; i < 11; i++) { const ww = Math.max(1, 11 - i); r(hx + (11 - ww) / 2 + Math.round(sw * i / 11) - .5, ht - 1 - i, ww, 1, i === 2 ? '#ffd23f' : '#5a3ad0'); } r(hx + 3, ht - 5, 1, 1, '#fff6c0'); r(hx + 7 + sw, ht - 9, 1, 1, f % 4 < 2 ? '#fff' : '#7fe8ff'); }
  if (m.head === 4) { r(hx - 1, ht - 1, 12, 9, '#c9d1e8'); r(hx - 1, ht - 1, 12, 2, '#eef2ff'); r(hx + 1, ht + 4, 8, 2, '#2a1d3c'); r(hx + 2, ht + 4, 1, 1, '#7fe8ff'); r(hx + 7, ht + 4, 1, 1, '#7fe8ff'); r(hx + 4, ht + 1, 2, 3, '#8a96b8'); const pl = Math.round(Math.sin(f * .5)); r(hx + 4, ht - 5, 3, 4, '#e8423c'); r(hx + 6 + pl, ht - 7, 3, 3, '#e8423c'); }
  if (m.head === 5) { r(hx - 4, ht + 1, 18, 2, '#7a4426'); r(hx, ht - 3, 10, 4, '#9b5a30'); r(hx, ht - 1, 10, 1, '#5e3418'); r(hx + 7, ht - 3, 2, 2, '#4fc35a'); }
  if (m.head === 6) { const tw = f % 10 === 0 ? 1 : 0; r(hx - 1, ht, 12, 1, '#1c1238'); for (const [ex, d] of [[hx - 1, 0], [hx + 7, tw]]) { r(ex, ht - 3 + d, 4, 3, '#ff8fb8'); r(ex + 1, ht - 5 + d, 2, 2, '#ff8fb8'); r(ex + 1, ht - 2 + d, 2, 2, '#ffd0e0'); } }
  if (m.head === 7) for (const s of [-1, 1]) { const bx = s < 0 ? hx - 2 : hx + 10; r(bx, ht, 2, 2, '#f3e0ff'); r(bx + s, ht - 2, 2, 2, '#f3e0ff'); r(bx + s * 2, ht - 4, 2, 2, '#d9c0f0'); r(bx + s * 2, ht - 5, 1, 1, '#b48ae8'); }
  if (m.aura === 5) for (const sx of [x - 2, x + w - 2]) { const fl = [[1, -1, 3, 2, '#ff8a1f'], [0, -3 - (f % 3), 2, 3, '#ffd23f'], [2, -4 + (f % 2), 1, 3, '#fff09a'], [1, 0, 3, 1, '#e8423c']]; for (const [a, b, ww, hh, c] of fl) r(sx + a, y + b, ww, hh, c); }
  if (m.aura === 6) for (const sx of [x - 2, x + w - 1]) { mxPoly(g, [[sx + 1, y - 6], [sx + 3, y + 1], [sx - 1, y + 1]], '#a9ecff'); r(sx + 1, y - 3, 1, 2, '#ffffff'); }
  // orbit depan
  if (m.aura === 2 || m.aura === 3 || m.aura === 4) drawOrbit(g, G, m.aura, f, 'front');
  if (m.aura === 1) { const c = ['#ffd23f', '#7fe8ff', '#b48ae8'][Math.floor(f / 3) % 3], rr = 13 + (f % 4 < 2 ? 0 : 1); g.fillStyle = c; for (let a = 0; a < Math.PI; a += .08) g.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(base - 1 + Math.sin(a) * 3), 1, 1); }
  // benda melayang (kiri atas)
  const bx = x - 15, by = head + 4 + Math.round(Math.sin(f * .45) * 2);
  if (m.charm === 1) { r(bx, by, 9, 7, '#6a34b0'); r(bx + 1, by + 1, 3, 5, '#fbe9c6'); r(bx + 5, by + 1, 3, 5, '#fbe9c6'); r(bx + 4, by, 1, 7, '#3d1f7a'); r(bx + 1 + (f % 3), by + 2, 2, 1, '#b9a07a'); }
  if (m.charm === 2) { r(bx, by, 9, 6, '#fbe9c6'); r(bx - 1, by - 1, 2, 8, '#d9b07a'); r(bx + 8, by - 1, 2, 8, '#d9b07a'); r(bx + 2, by + 2, 5, 1, '#a0602f'); r(bx + 2, by + 4, 4, 1, '#a0602f'); }
  if (m.charm === 3) { for (let i = 0; i < 9; i++) r(bx + i, by + 8 - i, 2, 1, i < 3 ? '#1c1238' : '#ffffff'); r(bx + 5, by + 2, 3, 2, '#e6deff'); if (f % 3 === 0) r(bx - 1, by + 10, 1, 1, '#ffd23f'); }
  if (m.charm === 4) { const fl = f % 4; r(bx + 3, by - 3, 3, 2, '#5e3418'); r(bx + 1, by - 1, 7, 9, '#5e3418'); r(bx + 2, by, 5, 7, fl < 2 ? '#ffd86b' : '#ffc040'); r(bx + 3, by + 2 + (fl % 2), 3, 3, '#fff6c0'); }
  if (m.charm === 5) { mxDisc(g, bx + 4, by + 4, 4.6, '#e0891c'); mxDisc(g, bx + 4, by + 4, 3.4, '#fbe9c6'); const a = f * .6; r(Math.round(bx + 4 + Math.cos(a) * 2), Math.round(by + 4 + Math.sin(a) * 2), 1, 1, '#e8423c'); r(bx + 4, by + 4, 1, 1, '#1c1238'); }
  if (m.charm === 6) { r(cx - 2, y + 5, 5, 5, '#ffd23f'); r(cx - 1, y + 6, 3, 3, '#e8423c'); r(cx, y + 7, 1, 1, '#fff'); r(cx - 2, y + 4, 1, 1, '#fff09a'); }
}
// --- Lapisan efek (setelah garis tepi: kilau tanpa outline) -----------------
function drawMagicFx(g, G, m, f) {
  const { cx, x, w, y, hip, base, head } = G, r = (a, b, ww, hh, c) => { g.fillStyle = c; g.fillRect(a, b, ww, hh); };
  if (m.head === 8) { const by = head - 6 + Math.round(Math.sin(f * .4)), c = f % 6 < 3 ? '#ffe066' : '#fff6c0'; for (let a = 0; a < Math.PI * 2; a += .2) r(Math.round(cx + Math.cos(a) * 6), Math.round(by + Math.sin(a) * 1.6), 1, 1, c); r(cx - 6 + (f % 12), by - 1, 1, 1, '#ffffff'); }
  if (m.back === 5 || m.back === 6) { const nozzles = m.back === 5 ? [x - 5, x + w + 2] : [x + w]; for (const nx of nozzles) { const ny = (m.back === 5 ? y + 16 : y - 10 + (f % 2) + 13); r(nx, ny, 3, 2, '#fff09a'); r(nx, ny + 2, 3, 2 + (f % 3), '#ff8a1f'); r(nx + 1, ny + 4 + (f % 3), 1, 2, '#e8423c'); if (f % 2) r(nx - 1 + (f % 4), ny + 7 + (f % 3), 1, 1, '#cfc8ea'); } }
  if (m.aura === 6 && f % 3 === 0) for (let i = 0; i < 3; i++) r(cx - 14 + ((f * 7 + i * 11) % 28), y - 6 + ((f * 3 + i * 9) % 22), 1, 1, '#ffffff');
  if (m.aura === 7 && f % 4 < 2) { const s = f % 8 < 4 ? -1 : 1, bx = cx + s * 15, by = y - 4; for (const [a, b] of [[0, 0], [s, 1], [0, 2], [s, 3], [2 * s, 4], [s, 5], [2 * s, 6]]) r(bx + a, by + b, 1, 1, '#fff09a'); r(bx + s, by + 3, 1, 1, '#ffffff'); r(cx - 12 + (f % 5) * 6, base - 2, 1, 1, '#fff09a'); }
  if (m.aura === 1 && f % 5 === 0) r(cx - 10 + (f % 20), base - 6 - (f % 6), 1, 1, '#ffffff');
  if (m.back === 7 && f % 7 === 0) r(x - 6 + (f % 9), y + 22, 1, 1, '#fff6c0');
  if (m.body === 3 && f % 2) r(x + (f % 12), base - 1, 1, 1, '#b8fff3');
  if (m.charm === 4 && f % 4 < 2) r(x - 15, head + 2, 11, 12, '#ffd86b22');
}

// --- Satu daftar aksesori: aksesori lama + perlengkapan ajaib (pemain memakai 1 aksesori saja) ---
const accessoryBaseCount = accessories.length;
const magicFlat = [];
for (const [slot] of magicSlots) magicItems[slot].forEach(([name, gate, rar], i) => { if (i) magicFlat.push({ slot, i, name, gate, rar }); });
magicFlat.forEach(m => { accessories.push(m.name); accessoryGates.push(m.gate); });
const accessoryRarity = i => i >= accessoryBaseCount ? magicFlat[i - accessoryBaseCount].rar : null;
const accessoryIndexOf = name => accessories.indexOf(name);
