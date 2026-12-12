'use strict';
// NAHWUTOPIA — Atlas pulau melayang + peta jelajah per pulau. Setiap wilayah catalog = satu pulau;
// materi & soal diberikan NPC pulau itu (diatur di Studio Guru, field quest.npc = indeks NPC).
const VISLE_TH = [
  { name: 'Desa', sky: ['#3a5ae0', '#5a72e8', '#8a72e0', '#c078d0', '#f08ab0', '#ffb088'], ground: ['#7ad664', '#6cc957', '#5fbf4a', '#54b043'], path: 'dirt', trees: ['green', 'green', 'autumn', 'mint'], roofs: ['red', 'blue', 'orange'], main: { type: 'academy', name: 'Madrasah Alif', h: { w: 124, wall: 42, roof: 34, roofC: 'red', double: true, win: 4, sign: '#ffd23f', tower: { c: 'red', w: 20, h: 30 } } } },
  { name: 'Pasar', sky: ['#3a6ae0', '#5a7ae8', '#9a72dc', '#e07cb0', '#ff9a7a', '#ffc46b'], ground: ['#7ad664', '#6cc957', '#5fbf4a', '#54b043'], path: 'stone', trees: ['green', 'pink'], roofs: ['green', 'purple', 'pink', 'orange'], main: { type: 'shop', name: 'Toko Kalimat', h: { w: 100, wall: 40, roof: 32, roofC: 'green', awning: ['#ffffff', '#58b04e'], sign: '#4fa83a', double: true, win: 4 } } },
  { name: 'Oasis', sky: ['#3d7ce8', '#5a92ec', '#8aa8f0', '#f0a6b8', '#ffc08a', '#ffe08a'], ground: ['#f6e6b0', '#eeda9e', '#e4cc8a', '#d8bc7c'], path: 'sand', trees: ['palm'], roofs: ['orange', 'teal'], main: { type: 'tavern', name: 'Rumah Singgah Oasis', h: { w: 104, wall: 40, roof: 30, roofC: 'orange', wallT: 'white', double: true, win: 4, sign: '#ff9a3c' } } },
  { name: 'Kebun', sky: ['#3a6ae0', '#5a86e8', '#7aa0ec', '#b6a6e6', '#f0b0c8', '#ffd0a0'], ground: ['#86e070', '#74d260', '#62c050', '#52ae46'], path: 'dirt', trees: ['pink', 'mint', 'green', 'pink'], roofs: ['teal', 'pink', 'green'], main: { type: 'house', name: 'Rumah Kaca Sifat', h: { w: 100, wall: 40, roof: 32, roofC: 'teal', wallT: 'white', win: 4, sign: '#3cb2a6', chimney: true } } },
  { name: 'Pelabuhan', sky: ['#2e4bd8', '#4a6ae6', '#6a8af0', '#c88ad8', '#ff9fa0', '#ffc88a'], ground: ['#7ad664', '#6cc957', '#5fbf4a', '#54b043'], path: 'stone', trees: ['green', 'green', 'mint'], roofs: ['blue', 'red', 'teal'], main: { type: 'office', name: 'Menara Syahbandar', h: { w: 100, wall: 42, roof: 32, roofC: 'blue', wallT: 'white', win: 4, sign: '#3d6be0', tower: { c: 'blue', w: 20, h: 30 } } } },
  { name: 'Benteng', sky: ['#24308e', '#3a3fb0', '#5a4ac8', '#8a56c8', '#c868b0', '#f08a8a'], ground: ['#a6c66e', '#94b85e', '#84aa52', '#749a48'], path: 'stone', trees: ['pine', 'pine', 'green'], roofs: ['purple', 'blue'], main: { castle: true, type: 'hall', name: 'Benteng I’rab' } }
];
// 4 NPC per tema: 0-2 di luar, 3 di dalam bangunan utama
const VISLE_ROSTER = [
  [['Ustadzah Salma', 'Guru madrasah', { character: 3, skin: 10, gear: 8 }], ['Kak Fikri', 'Pemuda desa', { character: 4, skin: 0, gear: 20 }], ['Pak Darto', 'Petani', { character: 2, skin: 4, accessory: 2 }], ['Ustadz Hasyim', 'Kepala madrasah', { character: 6, skin: 6, gear: 22 }]],
  [['Saudagar Rasyid', 'Pedagang rempah', { character: 10, skin: 2, gear: 16 }], ['Bu Maryam', 'Penjual kain', { character: 11, skin: 20 }], ['Pak Jalal', 'Penjual kurma', { character: 8, skin: 0 }], ['Kak Rafi', 'Penjaga toko', { character: 4, skin: 15 }]],
  [['Syaikh Badr', 'Penjaga oasis', { character: 6, skin: 29, gear: 7 }], ['Khadijah', 'Pengembara gurun', { character: 7, skin: 3, accessory: 2 }], ['Pak Anwar', 'Penjual air', { character: 2, skin: 29 }], ['Penenun Nur', 'Tuan rumah singgah', { character: 9, skin: 7 }]],
  [['Bu Ratna', 'Tukang kebun', { character: 1, skin: 4, accessory: 5 }], ['Kak Bunga', 'Perangkai bunga', { character: 3, skin: 30 }], ['Pak Hadi', 'Peneliti tanaman', { character: 4, skin: 21, gear: 12 }], ['Nenek Siti', 'Penjaga rumah kaca', { character: 9, skin: 31 }]],
  [['Kapten Rahman', 'Kapten kapal langit', { character: 2, skin: 28, gear: 16, accessory: 3 }], ['Nelayan Udin', 'Nelayan awan', { character: 8, skin: 18, gear: 3 }], ['Navigator Sofia', 'Ahli peta', { character: 7, skin: 9, gear: 20 }], ['Syahbandar Ali', 'Kepala pelabuhan', { character: 10, skin: 5 }]],
  [['Penjaga Arsyad', 'Penjaga benteng', { character: 8, skin: 27, gear: 2 }], ['Panglima Faris', 'Panglima', { character: 4, skin: 12, gear: 6 }], ['Ahli Kitab Hasna', 'Penjaga arsip', { character: 9, skin: 8, gear: 8 }], ['Penasihat Zayd', 'Penasihat benteng', { character: 6, skin: 1, gear: 5 }]]
];
const VISLE_LINES = ['Selamat datang di pulau kami!', 'Belajar sedikit demi sedikit, lama-lama jadi bukit.', 'Kalau bingung, tanyakan pada guru yang bertanda seru emas.'];
const VISLE_SPOTS = [[318, 576], [834, 576], [660, 452]];
const VIN_POS = { academy: [160, 84, true], shop: [128, 86, true], tavern: [196, 82, true], house: [150, 96, false], office: [128, 96, true], hall: [160, 98, false] };
const vIsleSig = k => { const w = worlds[k]; return w ? w.title + '|' + ((w.visual ?? k) % 6) : ''; };
const vIsleName = (k, r) => VISLE_ROSTER[(worlds[k].visual ?? k) % 6][r];
let vIsleKey = '';
function vIslandSync() { // buat ulang NPC & bangunan pulau bila daftar pulau berubah
  const key = worlds.map((w, k) => vIsleSig(k)).join('#'); if (key === vIsleKey) return; vIsleKey = key;
  for (let i = VN.length - 1; i >= 0; i--) if (VN[i].isle) VN.splice(i, 1);
  for (let i = VB.length - 1; i >= 0; i--) if (VB[i].isle != null) VB.splice(i, 1);
  for (const id of Object.keys(VISLE)) if (VISLE[id].sig !== vIsleSig(+id.slice(5))) { delete VISLE[id]; delete VINT[id + '-in']; }
  worlds.forEach((w, k) => {
    const v = (w.visual ?? k) % 6, T = VISLE_TH[v], root = 'isle-' + k, inId = root + '-in';
    VB.push({ id: inId, name: T.main.name, parent: root, isle: k, castle: !!T.main.castle, type: T.main.type, x: 576, y: 262 });
    VISLE_ROSTER[v].forEach(([name, role, look], r) => {
      const ip = VIN_POS[T.main.type] || [150, 96, false], inside = r === 3, [x, y] = inside ? ip : VISLE_SPOTS[r];
      VN.push({ id: 'isl' + k + '_' + r, isle: k, name, role: role + ' · ' + w.title, scene: inside ? inId : root, x, y, wander: r === 2 ? 36 : 0, counter: inside && ip[2], look, lines: [VISLE_LINES[(r + k) % 3], `Pulau ${w.title} terkenal dengan pelajaran ${w.theme.toLowerCase()}.`] });
    });
  });
}
const VISLE = {};
function vBuildIsland(k) {
  const id = 'isle-' + k, sig = vIsleSig(k); if (VISLE[id] && VISLE[id].sig === sig) return VISLE[id];
  vIslandSync(); delete VINT[id + '-in'];
  const w = worlds[k], v = (w.visual ?? k) % 6, T = VISLE_TH[v], W = 1152, H = 864, S = vScene(id, W, H, w.title), g = S.g, rnd = vRng(k * 977 + v * 31 + 7);
  S.root = id; S.island = k; S.sig = sig;
  // langit senja + awan
  for (let y = 0; y < H; y += 4) { g.fillStyle = T.sky[Math.min(T.sky.length - 1, Math.floor(y / H * T.sky.length))]; g.fillRect(0, y, W, 4); }
  for (let i = 0; i < 90; i++) vR(g, rnd() * W, rnd() * H * .45, 1, 1, '#ffffffaa');
  for (let i = 0; i < 18; i++) { const x = rnd() * W, y = 40 + rnd() * (H - 40), r = 24 + rnd() * 46; vEll(g, x, y, r, r * .38, '#f9b7d3'); vEll(g, x - 4, y - 3, r * .8, r * .28, '#ffe3ef'); }
  // bentuk pulau melayang
  const cx = 576, cy = 400, pts = []; for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2, r = 1 + .06 * Math.sin(3 * a + k) + .035 * Math.sin(5 * a + k * 2); pts.push([cx + Math.cos(a) * 470 * r, cy + Math.sin(a) * 320 * r]); }
  const poly = (dy = 0, s = 1) => { const p = new Path2D(); pts.forEach(([x, y], i) => { const X = cx + (x - cx) * s, Y = cy + (y - cy) * s + dy; i ? p.lineTo(X, Y) : p.moveTo(X, Y); }); p.closePath(); return p; };
  for (let d = 84; d > 0; d -= 3) { g.fillStyle = d > 66 ? '#3a2a80' : d > 46 ? '#4b3a99' : d > 24 ? '#6d55c4' : '#8a6a9e'; g.fill(poly(d, 1 - d / 700)); }
  for (let i = 0; i < 70; i++) { const a = .15 + rnd() * (Math.PI - .3), x = cx + Math.cos(a) * 455, y = cy + Math.sin(a) * 312 + 18; vR(g, x, y, 3, 10 + rnd() * 40, rnd() < .5 ? '#3f9a48' : '#2f7a3c'); if (rnd() < .3) vR(g, x - 1, y + 8, 5, 3, '#ff8fb8'); }
  if (v === 2) { g.save(); g.clip(poly(84)); } else g.save();
  g.restore();
  g.save(); g.clip(poly()); g.fillStyle = T.ground[1]; g.fillRect(0, 0, W, H); for (let i = 0; i < 16000; i++) vR(g, rnd() * W, rnd() * H, 2, 2, T.ground[rnd() * 4 | 0]); if (v === 2) for (let i = 0; i < 26; i++) { const x = rnd() * W, y = rnd() * H; g.fillStyle = '#e4cc8a'; g.beginPath(); g.ellipse(x, y, 40 + rnd() * 40, 6, 0, 0, Math.PI); g.fill(); } g.restore();
  g.lineWidth = 6; g.strokeStyle = T.ground[0]; g.stroke(poly());
  // masker: di luar pulau tidak bisa dilalui
  for (const [ctx, sc] of [[S.m, .955], [S.nt, .9]]) { ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S.mw, S.mh); ctx.globalCompositeOperation = 'destination-out'; ctx.scale(1 / VCELL, 1 / VCELL); ctx.fill(poly(0, sc)); ctx.restore(); }
  // jalan
  const lines = [[576, 724, 576, 420], [576, 420, 330, 306], [576, 420, 822, 306], [576, 420, 318, 566], [576, 420, 834, 566], [576, 420, 576, 266]];
  const [pc, pg2] = vcv(W, H); pg2.strokeStyle = '#000'; pg2.fillStyle = '#000'; pg2.lineCap = 'round'; pg2.lineWidth = 36; for (const [a, b, c2, d] of lines) { pg2.beginPath(); pg2.moveTo(a, b); pg2.lineTo(c2, d); pg2.stroke(); } pg2.beginPath(); pg2.ellipse(576, 430, 104, 72, 0, 0, Math.PI * 2); pg2.fill();
  S.nt.save(); S.nt.scale(1 / VCELL, 1 / VCELL); S.nt.drawImage(pc, 0, 0); S.nt.restore();
  const [tc, tg] = vcv(W, H);
  if (T.path === 'stone') { tg.fillStyle = VP.mortar; tg.fillRect(0, 0, W, H); for (let y = 200, row = 0; y < 780; y += 7, row++) for (let x = 180 - (row % 2) * 5; x < 980;) { const ww = 7 + (rnd() * 5 | 0); vR(tg, x + 1, y + 1, ww - 1, 5, VP.stone[rnd() * 4 | 0]); vR(tg, x + 1, y + 1, ww - 1, 1, '#f2ead8'); vR(tg, x + 1, y + 5, ww - 1, 1, '#a39680'); x += ww; } }
  else { const col = T.path === 'sand' ? ['#d8b878', '#c8a468', '#e8cc90'] : VP.dirt; tg.fillStyle = col[1]; tg.fillRect(0, 0, W, H); for (let i = 0; i < 7000; i++) vR(tg, 180 + rnd() * 800, 200 + rnd() * 580, 2, 1, rnd() < .5 ? col[0] : col[2]); }
  pg2.globalCompositeOperation = 'source-in'; pg2.drawImage(tc, 0, 0);
  g.drawImage(pc, 0, 0);
  const P = (spr, x, y, col, o = {}) => vObj(S, spr, x, y, { col, ...o });
  // bangunan utama (bisa dimasuki)
  const b = VB.find(x => x.id === id + '-in');
  if (T.main.castle) { const spr = vCastle(); P(spr, 576, 262, [-176, -64, 352, 60], { sw: 330 }); vBlk(S, 426, 102, 300, 100); b.door = [576, 262]; }
  else { const spr = vHouse({ ...T.main.h, seed: k * 13 + 5 }); P(spr, 576, 262, [-spr.w / 2, -spr.depth, spr.w, spr.depth], { sw: spr.w + 8 }); b.door = [576 + (spr.doorX || 0), 262]; if (spr.chimney) S.smoke.push({ x: 576 + spr.chimney[0], y: 262 + spr.chimney[1], t: 0 }); }
  S.doors.push({ x: b.door[0], y: b.door[1] + 8, to: b.id, label: b.name });
  // rumah/tenda hiasan di ujung jalan barat & timur laut
  for (const [x, y, j] of [[330, 300, 0], [822, 300, 1], [200, 470, 2], [960, 470, 3]]) {
    if (v === 2 && j < 2) { P(vTent(), x, y, [-18, -14, 36, 14]); continue; }
    if (v === 4 && j === 0) { const L = vLighthouse(); P(L, x, y, [-20, -14, 40, 14]); S.anims.push({ kind: 'beam', x, y: y + L.lamp[1] }); continue; }
    const spr = vHouse({ w: 66 + (j % 2) * 8, wall: 32, roof: 28, roofC: T.roofs[j % T.roofs.length], chimney: j % 2 === 0, awning: v === 1 ? [['#ffaad0', '#fff'], ['#5274dc', '#fff'], ['#ffbc5a', '#c03c36'], ['#3cb2a6', '#ffe17a']][j] : null, wallT: v === 2 ? 'white' : v === 5 ? 'stone' : undefined, seed: k * 7 + j });
    P(spr, x, y, [-spr.w / 2, -spr.depth, spr.w, spr.depth], { sw: spr.w + 8 }); if (spr.chimney) S.smoke.push({ x: x + spr.chimney[0], y: y + spr.chimney[1], t: rnd() * 2 });
    S.signs.push({ x: x + (spr.doorX || 0), y: y + 8, label: 'Ketuk', text: 'Rumah warga pulau. Pemiliknya sedang belajar di bangunan utama.' });
  }
  // pusat alun-alun sesuai tema
  if (v === 0) P(vWell(), 576, 440, [-11, -6, 22, 6]);
  if (v === 1) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .5, x = 576 + Math.cos(a) * 80, y = 436 + Math.sin(a) * 50; P(vStall(['#ffd23f', '#5274dc', '#ec5c44', '#58b04e', '#a858d4', '#ffbc5a'][i], '#ffffff', ['#ff5a3c', '#ffd23f', '#7ccc4c', '#b874ff'], i + k), x, y, [-19, -12, 38, 10]); }
  if (v === 2) { g.fillStyle = VP.sand; g.beginPath(); g.ellipse(576, 436, 62, 34, 0, 0, 7); g.fill(); g.fillStyle = VP.water; g.beginPath(); g.ellipse(576, 436, 50, 26, 0, 0, 7); g.fill(); g.fillStyle = VP.waterL; g.fillRect(556, 428, 22, 2); vBlk(S, 530, 414, 92, 44); for (const [x, y] of [[504, 420], [650, 424], [530, 470], [624, 472]]) P(vPalm(x), x, y, [-4, -4, 8, 4]); S.shimmer.push([576, 436, 0, 5], [560, 444, 2, 4], [592, 430, 4, 4]); }
  if (v === 3) { for (const [x, y, ww] of [[520, 400, 56], [632, 400, 56], [520, 470, 56], [632, 470, 56]]) P(vFlowerBed(ww, x + y), x, y, [-ww / 2, -4, ww, 5], { shadow: false }); P(vTree('pink', k), 576, 440, [-6, -6, 12, 6]); }
  if (v >= 4 || v === 0) { const cols = v === 5 ? ['#f4d8ff', '#c08aff', '#7a4ad8'] : undefined; if (v !== 0) { P(vPedestal(), 576, 440, [-10, -6, 20, 6]); const cr = [0, 1, 2, 3].map(f => vCrystal(f, cols)); P({ cv: cr[0], ax: 10, ay: 34 }, 576, 441, null, { frames: cr, ms: 260, shadow: false, front: -14 }); } }
  // tema tambahan
  if (v === 0 || v === 3) { const field = (x, y, ww, hh, kind) => { vR(g, x, y, ww, hh, '#8a5a34'); for (let yy = y + 3; yy < y + hh - 2; yy += 8) { vR(g, x + 2, yy, ww - 4, 3, '#6e4426'); for (let xx = x + 4; xx < x + ww - 4; xx += 6) { if (kind) { vR(g, xx, yy - 3, 4, 3, ['#ff6a8a', '#ffd23f', '#b874ff', '#ffffff'][(xx + yy) % 4]); vR(g, xx + 1, yy - 1, 2, 2, '#3f8a3e'); } else { vR(g, xx, yy - 5, 2, 6, '#f0cc5a'); vR(g, xx, yy - 6, 2, 2, '#ffe9a0'); } } } vBlk(S, x, y, ww, hh); vNoTree(S, x - 8, y - 8, ww + 16, hh + 16); }; field(380, 610, 120, 70, v === 3); field(660, 610, 120, 70, v === 3); }
  if (v === 4) { const plank = (x, y, ww, hh) => { vR(g, x, y, ww, hh, '#b07a44'); for (let i = 0; i < ww; i += 5) vR(g, x + i, y, 1, hh, '#7a4a26'); }; plank(1000, 412, 150, 26); vClear(S, 1000, 412, 150, 26); vBlk(S, 1000, 404, 150, 8); vBlk(S, 1000, 438, 150, 8); const fr = [0, 1].map(f => vShip(f, '#fff4e4', '#3d6be0')); P({ cv: fr[0], ax: 59, ay: 86 }, 1090, 500, null, { frames: fr, ms: 700, shadow: false }); S.signs.push({ x: 1130, y: 426, label: 'Lihat', text: 'Kapal langit “Fi’il Waktu” — berlayar di antara awan dari masa lampau ke masa depan.' }); }
  if (v === 5) for (const [x, y] of [[470, 330], [682, 330], [470, 520], [682, 520]]) P(vPillar(), x, y, [-6, -5, 12, 5]);
  // dermaga langit + portal kembali ke atlas
  const pf = [0, 1, 2, 3].map(vPortal); P({ cv: pf[0], ax: 22, ay: 46 }, 576, 738, [-20, -6, 40, 6], { frames: pf, ms: 180 }); S.signs.push({ x: 576, y: 712, label: 'Atlas', atlas: true });
  for (const x of [520, 632]) { const fr2 = [vLamp(1), vLamp(0)]; P({ cv: fr2[0], ax: 5, ay: 32 }, x, 700, [-3, -3, 6, 3], { frames: fr2, ms: 700 }); }
  P(vSignpost('#ffd23f'), 620, 650, [-2, -3, 4, 3]); S.signs.push({ x: 620, y: 660, label: 'Baca', text: `Selamat datang di ${w.title}! ${w.theme}. Cari guru bertanda seru emas untuk mendapat materi dan soal.` });
  // pepohonan, semak, bunga, batu
  for (let i = 0; i < 520; i++) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()), x = cx + Math.cos(a) * 440 * r, y = cy + Math.sin(a) * 296 * r; if (!vTreeOk(S, x, y)) continue; const kind = T.trees[rnd() * T.trees.length | 0];
    if (rnd() < .55) { const spr = kind === 'palm' ? vPalm(i) : kind === 'pine' ? vPine(i + k) : vTree(kind, i * 7 + k); vObj(S, { cv: spr, ax: spr.width / 2, ay: spr.height - 3 }, x, y, { col: [-6, -6, 12, 6], sw: 28 }); vNoTree(S, x - 14, y - 10, 28, 14); }
    else if (rnd() < .6) { vObj(S, v === 2 ? vRock(i, rnd() < .3) : vBush(i, rnd() < .5 ? ['#ff8fb8', '#ffd23f', '#ffffff'][i % 3] : null), x, y, { col: [-8, -4, 16, 4] }); vNoTree(S, x - 12, y - 8, 24, 12); }
    else { for (let f = 0; f < 7; f++) { const fx = x + rnd() * 16 - 8, fy = y + rnd() * 8 - 4; vR(g, fx, fy + 2, 1, 2, '#3f8a3e'); vR(g, fx, fy, 2, 2, ['#ff6a8a', '#ffd23f', '#ffffff', '#b874ff'][(i + f) % 4]); } } }
  for (let i = 0; i < 6; i++) S.critters.push({ kind: 'fly', x: 300 + rnd() * 560, y: 250 + rnd() * 380, t: rnd() * 6, col: ['#ff9ad0', '#ffd23f', '#9ad8ff'][i % 3] });
  vFinish(S);
  return VISLE[id] = S;
}

// --- Atlas pulau melayang ------------------------------------------------------------
function vAtlasNodes(n) { return Array.from({ length: n }, (_, i) => [n === 1 ? 50 : 9 + 82 * i / (n - 1), (i % 2 ? 66 : 36) + Math.sin(i * 1.9) * 4]); }
function drawIslandAtlas(canvas, nodes, frame = 0) {
  const W = 320, H = 200; canvas.width = W; canvas.height = H; const g = canvas.getContext('2d'), rnd = pxRand(41);
  pxSky(g, W, H, 1, ['#3a5ae0', '#5a6ae8', '#8a6de0', '#bb70d6', '#ee82b6', '#ffa37e']);
  pxBlob(g, 160, 214, 40, 40, '#ffd88a');
  for (let i = 0; i < 40; i++) { g.fillStyle = '#ffffff99'; g.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * 56), 1, 1); }
  for (const [x, y, w] of [[10, 22, 46], [200, 14, 54], [260, 120, 46], [120, 140, 60]]) pxCloudShape(g, x, y, w, rnd);
  pxMountains(g, W, 200, '#8f6ad8', '#b48ae8', 3, 32);
  for (let x = -10; x < W + 10; x += 16) pxCloudShape(g, x, 190 + Math.floor(rnd() * 6), 22, rnd, '#fff0f7', '#fbc4dc', '#e59ac8');
  const P = nodes.map(([x, y]) => [Math.round(x / 100 * W), Math.round(y / 100 * H)]);
  for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], steps = Math.hypot(bx - ax, by - ay); for (let s = 0; s <= steps; s++) { const t = s / steps, x = Math.round(ax + (bx - ax) * t), y = Math.round(ay + 4 + (by - ay) * t + Math.sin(t * Math.PI) * 6); g.fillStyle = PX.ink; g.fillRect(x, y + 2, 1, 1); g.fillStyle = s % 3 === 0 ? PX.woodD : PX.wood; g.fillRect(x, y, 1, 2); } }
  const size = Math.min(44, Math.max(26, 300 / P.length * 1.05));
  P.forEach(([x, y], i) => pxIsland(g, x, y + 2, i === 0 ? size + 4 : size, rnd, { depth: size * .7 }));
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const house = (x, y, roof) => { R(x, y - 6, 8, 6, PX.ink); R(x + 1, y - 5, 6, 5, PX.parch); R(x - 1, y - 9, 10, 3, PX.ink); R(x, y - 9, 8, 2, roof); R(x + 3, y - 3, 2, 3, PX.woodD); };
  const tent = (x, y, c) => { for (let i = 0; i < 7; i++) R(x + 6 - i, y - 7 + i, i * 2 + 1, 1, i % 2 ? c : '#fff1d6'); R(x - 1, y, 15, 1, PX.ink); };
  const palm = (x, y) => { R(x, y - 9, 2, 9, PX.woodD); R(x - 4, y - 11, 10, 2, PX.grassD); R(x - 2, y - 13, 6, 2, PX.grass); R(x - 5, y - 9, 2, 2, PX.grassD); R(x + 5, y - 9, 2, 2, PX.grassD); };
  P.forEach(([x, y], i) => {
    if (i === 0) { // kota pusat: air mancur kristal + menara
      house(x - 15, y + 2, PX.red); house(x + 8, y + 2, '#a858d4'); R(x - 4, y - 14, 8, 15, PX.ink); R(x - 3, y - 13, 6, 14, '#d0c8e0'); R(x - 5, y - 17, 10, 4, '#f68e2e'); R(x - 1, y - 21, 2, 4, '#ffd23f');
      pxBlob(g, x, y + 5, 7, 2, '#56c8ff'); R(x - 1, y + 1 + (frame % 2), 2, 3, '#bff4ff'); return;
    }
    const v = (worlds[i - 1]?.visual ?? i - 1) % 6;
    if (v === 0) { house(x - 14, y + 2, PX.red); house(x - 2, y + 2, PX.roof); house(x + 9, y + 2, PX.red); pxTree(g, x - 17, y - 4, 1); }
    else if (v === 1) { tent(x - 14, y + 2, PX.red); tent(x + 2, y + 2, '#3d6be0'); }
    else if (v === 2) { pxBlob(g, x, y + 2, 8, 2, PX.water); R(x - 4, y + 1, 6, 1, PX.waterL); palm(x - 12, y + 2); palm(x + 10, y + 2); pxWaterfall(g, x + 14, y + 6, 3, 26, frame); }
    else if (v === 3) for (let j = 0; j < 5; j++) pxTree(g, x - 12 + j * 6, y + 2 - (j % 2) * 2, 1, j % 2);
    else if (v === 4) { R(x - 14, y - 12, 5, 14, PX.ink); R(x - 13, y - 11, 3, 13, PX.white); R(x - 13, y - 6, 3, 2, PX.red); R(x - 14, y - 15, 5, 3, PX.gold); R(x + 2, y - 1, 14, 3, PX.ink); R(x + 3, y - 1, 12, 2, PX.wood); R(x + 8, y - 12, 1, 11, PX.ink); R(x + 9, y - 11, 5, 8, PX.white); }
    else pxCastle(g, x - 23, y + 2, .78);
  });
  for (let x = 0; x < W; x++) { R(x, 0, 1, 2, x % 6 < 3 ? PX.gold : PX.ink); R(x, H - 2, 1, 2, x % 6 < 3 ? PX.gold : PX.ink); }
  for (let y = 0; y < H; y++) { R(0, y, 2, 1, y % 6 < 3 ? PX.gold : PX.ink); R(W - 2, y, 2, 1, y % 6 < 3 ? PX.gold : PX.ink); }
}
function vAtlasView(w) {
  vLessonQuests(); if (!V.loaded) { V.loaded = true; vLoad(); } vSyncLessons();
  const N = worlds.length + 1, nodesPct = vAtlasNodes(N); if (V.atlasAt == null || V.atlasAt >= N) V.atlasAt = 0;
  let selected = V.atlasAt;
  w.append(secHead('Atlas NAHWUTOPIA', 'Pulau-pulau Melayang', `<p>${N} pulau: Kota NAHWUTOPIA dan ${N - 1} pulau pelajaran. Klik pulau — karakter berjalan menyeberangi jembatan, lalu masuk dan jelajahi petanya.</p>`));
  const lay = el('div', 'atlasLayout'), mapBox = el('div'), map = el('div', 'worldmap'), cv = document.createElement('canvas'); cv.className = 'map';
  let f = 0; drawIslandAtlas(cv, nodesPct, 0); map.append(cv);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { const t = setInterval(() => { if (!cv.isConnected) return clearInterval(t); drawIslandAtlas(cv, nodesPct, ++f); }, 300); }
  const sky = el('div', 'sky'); [[8, 0], [38, -22], [68, -44]].forEach(([top, delay]) => { const c = pxCloud(44); c.style.top = top + '%'; c.style.animationDelay = delay + 's'; sky.append(c); });
  const dr = dragon(88); dr.style.animationDelay = '-8s'; sky.append(dr); map.append(sky);
  const walker = el('div', 'mapWalker'), heroIdle = heroCanvas(user, 'idle'), heroWalk = heroCanvas(user, 'walk'); heroWalk.hidden = true;
  const heroBox = el('div', 'mwHero'); heroBox.append(heroIdle, heroWalk); const petBox = el('div', 'mwPet'), pet = myPet('idle', 48); petBox.append(pet);
  map.append(petBox, walker); walker.append(heroBox);
  const panel = el('section', 'parchment regionPanel');
  const NP = nodesPct.map(([x, y]) => [x / 100 * 320, y / 100 * 200]), stand = k => [NP[k][0], NP[k][1] + 2];
  const bridge = (i, j) => { const [ax, ay] = NP[Math.min(i, j)], [bx, by] = NP[Math.max(i, j)], pts = []; for (let s2 = 0; s2 <= 24; s2++) { const t = s2 / 24; pts.push([ax + (bx - ax) * t, ay + 3 + (by - ay) * t + Math.sin(t * Math.PI) * 6]); } return i < j ? pts : pts.reverse(); };
  let pos = stand(V.atlasAt), petPos = [pos[0] - 6, pos[1]], facing = 1, traveling = false; const trail = [];
  const place = () => { walker.style.left = pos[0] / 3.2 + '%'; walker.style.top = pos[1] / 2 + '%'; petBox.style.left = petPos[0] / 3.2 + '%'; petBox.style.top = petPos[1] / 2 + '%'; heroBox.classList.toggle('faceLeft', facing < 0); };
  place();
  const nodes = nodesPct.map(([x, y], k) => { const b = el('button', 'node'); b.style.left = x + '%'; b.style.top = Math.max(y - 9, 14) + '%'; b.onclick = () => travel(k); map.append(b); return b; });
  const info = k => { if (!k) return { title: 'Kota NAHWUTOPIA', d: 0, n: 0 }; const m = worlds[k - 1]; return { title: m.title, d: worldDone(k - 1), n: m.quests.length }; };
  function refresh() {
    nodes.forEach((b, k) => {
      const I = info(k), done = k && I.n && I.d === I.n; b.className = 'node ' + (k === 0 ? 'current' : done ? 'done' : k === N - 1 ? 'boss' : 'open');
      const pin = el('span', 'pin'); if (k === 0) pin.append(pxIcon('home', 2.4)); else if (done) pin.append(pxIcon('star', 2.4)); else pin.textContent = k;
      if (k === V.atlasAt) { const c = pxIcon('crown', 3); c.classList.add('crownTop'); pin.append(c); }
      b.replaceChildren(pin); b.insertAdjacentHTML('beforeend', `<span class="label">${esc(I.title)}${k ? `<small>${I.d}/${I.n}</small>` : ''}</span>`);
      b.setAttribute('aria-label', I.title + (k ? `, ${I.d} dari ${I.n} pelajaran` : ', pulau pusat')); b.setAttribute('aria-pressed', k === selected);
    });
  }
  function draw() {
    refresh(); panel.replaceChildren(); const k = selected, here = k === V.atlasAt;
    const bn = landscapeCanvas(k ? worlds[k - 1].visual : 0); bn.className = 'banner'; panel.append(bn);
    if (!k) {
      panel.insertAdjacentHTML('beforeend', `<span class="eyebrow">Pulau pusat</span><h2>Kota NAHWUTOPIA</h2><p class="muted">Alun-alun air mancur kristal, Akademi Nahwu, perpustakaan, toko perlengkapan & hewan, istana, pelabuhan, hutan, dan ladang.</p>`);
      const act = vActive().filter(id => VQ[id].lesson == null).length; panel.append(el('div', 'questLine', `<span class="medal go">!</span><div><strong>Quest warga & akademi</strong><small>${act} sedang aktif · cari NPC bertanda seru</small></div>`));
    } else {
      const m = worlds[k - 1], T = VISLE_TH[m.visual % 6];
      panel.insertAdjacentHTML('beforeend', `<span class="eyebrow">Pulau ${k} · ${esc(T.name)}</span><h2>${esc(m.title)}</h2><p class="muted">${esc(m.theme)}</p>`);
      m.quests.forEach((q, j) => { const done = user.done.includes(q.id), now = user.steps[q.id], npc = vNpc('isl' + (k - 1) + '_' + vQuestNpc(q, j)); panel.append(el('div', 'questLine', `<span class="medal ${done ? 'done' : now ? 'go' : ''}">${done ? '✓' : j + 1}</span><div><strong>${esc(q.lesson[0])}</strong><small>Guru: ${esc(npc ? npc.name : '-')} · ${esc(status(q.id))}</small></div>`)); });
      if (!m.quests.length) panel.append(el('p', 'muted', 'Belum ada materi. Tambahkan lewat Studio Guru.'));
    }
    const a = el('div'); a.style.marginTop = '14px';
    const go1 = btn(here ? '▶ Masuk & jelajahi pulau' : traveling ? 'Sedang menyeberang…' : 'Klik lagi / tunggu tiba…', () => { if (selected === V.atlasAt && !traveling) go(selected ? 'pulau-' + (selected - 1) : 'kota'); }, 'btn btn-gold btn-block'); go1.disabled = !here || traveling; a.append(go1); panel.append(a);
  }
  function travel(to) {
    if (traveling) return; selected = to; if (to === V.atlasAt) { draw(); return; }
    draw(); const path = []; let k = V.atlasAt; const step = Math.sign(to - k); while (k !== to) { path.push(...bridge(k, k + step)); k += step; } path.push(stand(to));
    traveling = true; heroIdle.hidden = true; heroWalk.hidden = false; pet.setState('walk'); nodes.forEach(b => b.disabled = true); draw();
    let idx = 0, last = performance.now();
    (function tick(now) {
      if (!walker.isConnected) return; const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; let left = 60 * dt;
      while (left > 0 && idx < path.length) { const [tx, ty] = path[idx], dx = tx - pos[0], dy = ty - pos[1], d = Math.hypot(dx, dy); if (d <= left) { pos = [tx, ty]; left -= d; idx++; } else { pos = [pos[0] + dx / d * left, pos[1] + dy / d * left]; left = 0; } if (Math.abs(dx) > .05) facing = Math.sign(dx); }
      trail.push(pos.slice()); if (trail.length > 22) trail.shift(); const tg = trail[0]; petPos = [petPos[0] + (tg[0] - petPos[0]) * .25, petPos[1] + (tg[1] - petPos[1]) * .25];
      petBox.classList.toggle('faceLeft', (tg[0] - petPos[0] < -.05) || (Math.abs(tg[0] - petPos[0]) <= .05 && facing < 0)); place();
      if (idx < path.length) return requestAnimationFrame(tick);
      traveling = false; heroIdle.hidden = false; heroWalk.hidden = true; V.atlasAt = to; if (to) user.world = to - 1;
      setTimeout(() => { petPos = [pos[0] - facing * 7, pos[1]]; petBox.classList.toggle('faceLeft', facing < 0); place(); pet.setState('happy', 1200); }, 260);
      nodes.forEach(b => b.disabled = false); draw(); toast('Tiba di ' + info(to).title); if (to) save(p => { p.world = to - 1; });
    })(last);
  }
  draw(); mapBox.append(map);
  mapBox.append(el('div', 'legend', '<span><i style="background:#3d6be0"></i>Kota pusat</span><span><i style="background:#ffd23f"></i>Pulau pelajaran</span><span><i style="background:#b6f07a"></i>Tuntas · bintang</span><span><i style="background:#7a4cc8"></i>Pulau terakhir</span>'));
  lay.append(mapBox, panel); w.append(lay);
}
