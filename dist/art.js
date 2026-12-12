'use strict';
// NAHWUTOPIA pixel art kit — semua aset digambar di canvas (tajam, ringan, tanpa file gambar besar).
const PX = {
  ink:'#1c1238', ink2:'#2d1f52', sky1:'#2e4bd8', sky2:'#4a5fe6', sky3:'#7b63de', sky4:'#b26bd6', sky5:'#ea79b4', sky6:'#ff9a7a', sky7:'#ffc46b', sun:'#fff0a6',
  cloud:'#f9b7d3', cloudL:'#ffe3ef', cloudD:'#d886c0', mtn:'#6d55c4', mtnL:'#9a7ce0', mtnD:'#4b3a99',
  grass:'#4fc35a', grassL:'#9be36a', grassD:'#2a8a45', grassDD:'#1d5c3a', rock:'#8a6a9e', rockL:'#b294c4', rockD:'#5a4378', dirt:'#9b5a3c', dirtD:'#6a3a2c',
  stone:'#a497d8', stoneL:'#cdc3f0', stoneD:'#6c5fb0', roof:'#4a5fd0', roofL:'#7a8cf0', flag:'#e8423c', win:'#ffd86b',
  water:'#56c8ff', waterL:'#c4f2ff', waterD:'#2f8fd8', wood:'#a0602f', woodL:'#d08a48', woodD:'#5e3418',
  gold:'#ffd23f', goldL:'#fff09a', goldD:'#e0891c', orange:'#ff8a1f', red:'#e8423c', redD:'#a8263a', white:'#fff8f0', parch:'#fbe9c6', parchD:'#e6c992'
};
const pxPalette = { k:PX.ink, y:PX.goldL, g:PX.gold, o:PX.goldD, w:PX.white, r:PX.red, R:PX.redD, b:'#3d6be0', B:'#2a46a8', t:'#3fd0c0', T:'#24998f', p:PX.parch, P:PX.parchD,
  n:PX.wood, N:PX.woodD, l:PX.grass, d:PX.grassD, s:'#d6d0ec', S:PX.stoneD, v:'#9a5ae0', V:'#6a34b0', c:'#7fe8ff', C:'#3aa8e8', m:'#ff8fb8' };
function pxCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function pxMap(g, rows, ox = 0, oy = 0, pal = pxPalette) {
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.' || ch === ' ') return; g.fillStyle = pal[ch] || ch; g.fillRect(ox + x, oy + y, 1, 1); }));
}
function pxRand(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
// Hilangkan anti-alias: piksel setengah transparan dibulatkan.
function pxQuantize(canvas) {
  const g = canvas.getContext('2d'), img = g.getImageData(0, 0, canvas.width, canvas.height), a = img.data;
  for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 110 ? 255 : 0;
  g.putImageData(img, 0, 0);
}
function outlineSprite(canvas, color = PX.ink) {
  const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  const src = g.getImageData(0, 0, w, h), a = src.data, out = g.createImageData(w, h), o = out.data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 40;
  const [r, gg, b] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (solid(x, y)) continue;
    if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) { const i = (y * w + x) * 4; o[i] = r; o[i + 1] = gg; o[i + 2] = b; o[i + 3] = 255; }
  }
  const tmp = pxCanvas(w, h); tmp.getContext('2d').putImageData(out, 0, 0); g.drawImage(tmp, 0, 0);
}
function shadeSprite(canvas) {
  const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  const img = g.getImageData(0, 0, w, h), a = img.data, copy = new Uint8ClampedArray(a);
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : copy[(y * w + x) * 4 + 3];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (copy[i + 3] < 200) continue;
    if (copy[i] * .3 + copy[i + 1] * .59 + copy[i + 2] * .11 < 60) continue;
    if (!at(x + 1, y) || !at(x + 1, y + 1)) { a[i] *= .76; a[i + 1] *= .72; a[i + 2] *= .86; }
    else if (!at(x - 1, y) || !at(x, y - 1)) { a[i] = Math.min(255, a[i] + 22); a[i + 1] = Math.min(255, a[i + 1] + 18); a[i + 2] = Math.min(255, a[i + 2] + 14); }
  }
  g.putImageData(img, 0, 0);
}

// --- Ikon ---------------------------------------------------------------
const pxIcons = {
  star:['.....k.....','....kyk....','....kyk....','kkkkyygkkkk','kyyyyyggggk','.kyyyggggk.','..kyggggk..','.kyggkggok.','.kygk.kgok.','kygk...kgok','kkk.....kkk'],
  lock:['...kkkkk...','..kssssSk..','..ks...Sk..','..ks...Sk..','kkkkkkkkkkk','kyyyyyyyyok','kyyyykyyyok','kyyykkkyyok','kyyyykyyyok','koooooooook','kkkkkkkkkkk'],
  check:['........kkk','.......kllk','......kllk.','kkk..kllk..','kllkkllk...','.kllllk....','..kllk.....','...kk......'],
  chest:['.kkkkkkkkkk.','knnnnnnnnnnk','knyyyyyyyynk','kggggkkggggk','kkkkkyykkkkk','knnnnkknnnnk','knnnnnnnnnnk','knnnnnnnnnnk','kggggggggggk','kkkkkkkkkkkk'],
  crystal:['....kk....','...kcck...','..kcwcCk..','.kcwccCCk.','kcwcccCCCk','kcccccCCCk','.kccccCCk.','..kcccCk..','...kcCk...','....kk....'],
  crown:['k....k....k','kk..kyk..kk','kyk.kyk.kyk','kyykyyykyyk','kyyyyyyyyyk','kyryyyyybyk','kooooooooook','kkkkkkkkkkk'],
  heart:['.kk...kk.','krwrkrrrk','krrrrrrrk','krrrrrrrk','.krrrrrk.','..krrrk..','...krk...','....k....'],
  flag:['kk.......','kkrrrrrk.','kkrrwrrrk','kkrrrrrk.','kkrrrrk..','kk.......','kk.......','kk.......','kk.......','kkk......'],
  scroll:['.kkkkkkkkk.','kpPkpppppPk','kpPkpnnnppk','.kkkpppppPk','..kpnnnnpPk','..kpppppppk','..kpnnnppPk','.kkkkkkkkPk','kpppppppkk.','.kkkkkkkk..'],
  book:['.kkkkkkkkkk.','kvvvvkkvvvvk','kvyyvkkvyyvk','kvvvvkkvvvvk','kvyvvkkvvyvk','kvvvvkkvvvvk','kvvvvkkvvvvk','kppppkkppppk','.kkkkkkkkkk.'],
  map:['kkkkkkkkkkk','kpppPpppPpk','kplpPpPpPpk','kplPprrpPpk','kpppPrrpPpk','kpPpPpppPpk','kpPbPpbbPpk','kppbPpbbPpk','kkkkkkkkkkk'],
  coin:['..kkkkk..','.kyyyyok.','kyygggook','kygkgkgok','kyggkggok','kygkgkgok','kyygggook','.kyooook.','..kkkkk..'],
  key:['.kkk.......','kyyyk......','kygoykkkkkk','kyoyyyyyyyk','kyyyokkokok','.kkkk..k.k.'],
  shirt:['.kkk.kkk.','krrkkkrrk','krrrrrrrk','kkrrrrrkk','.krrrrrk.','.krrrrrk.','.kRRRRRk.','.kkkkkkk.'],
  trophy:['kkkkkkkkk','kyyyyyyok','kyyyyyyok','.kyyyyok.','..kyyok..','...kok...','...kok...','..kkkkk..','.knnnnnk.','.kkkkkkk.'],
  people:['..kk...kk.','.kssk.kssk','.kssk.kssk','..kk...kk.','.krrk.kbbk','krrrrkbbbk','krrrrkbbbk','kkkkkkkkkk'],
  home:['....kk....','...krrk...','..krrrrk..','.krrrrrrk.','kkkkkkkkkk','.kppppppk.','.kpnnpppk.','.kpnnpPPk.','.kpnnpppk.','.kkkkkkkk.'],
  sword:['........kk','.......kwk','......kwk.','.....kwk..','.k..kwk...','.kkkwk....','..kok.....','.kokk.....','kok.......','kk........'],
  portal:['..kkkkk..','.kvvvvvk.','kvcccccVk','kvcwccCVk','kvccccCVk','kvccccCVk','kvcccCCVk','kkkkkkkkk']
};
function pxIcon(name, scale = 3) {
  const rows = pxIcons[name] || pxIcons.star, w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const c = pxCanvas(w, h); pxMap(c.getContext('2d'), rows);
  c.className = 'pxIcon'; c.style.width = w * scale + 'px'; c.style.height = h * scale + 'px';
  c.setAttribute('aria-hidden', 'true'); return c;
}

// --- Judul NAHWUTOPIA --------------------------------------------------------
function drawTitle(canvas, text = 'NAHWUTOPIA', size = 16) {
  const pad = 6, tmp = pxCanvas(text.length * size + pad * 2, size + pad * 2), t = tmp.getContext('2d');
  t.font = size + 'px "Press Start 2P", monospace'; t.textBaseline = 'top'; t.fillStyle = '#000';
  t.fillText(text, pad, pad);
  const W = tmp.width, H = tmp.height, src = t.getImageData(0, 0, W, H).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && src[(y * W + x) * 4 + 3] > 100;
  // tebalkan 1 px ke kanan + bawah agar huruf gemuk seperti judul arcade
  const fat = (x, y) => on(x, y) || on(x - 1, y) || on(x, y - 1) || on(x - 1, y - 1);
  let top = H, bot = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fat(x, y)) { top = Math.min(top, y); bot = Math.max(bot, y); }
  canvas.width = W + 4; canvas.height = H + 6; const g = canvas.getContext('2d'); g.clearRect(0, 0, canvas.width, canvas.height);
  const ramp = ['#fff3a8', '#ffe066', '#ffd23f', '#ffc12e', '#ffad24', '#ff961e', '#ff7f1a', '#f2681a'];
  const P = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  const shadow = (x, y) => fat(x - 3, y - 3);
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
    const sx = x - 1, sy = y - 1;
    if (fat(sx, sy)) {
      const k = Math.min(ramp.length - 1, Math.floor((sy - top) / Math.max(1, bot - top + 1) * ramp.length));
      let c = ramp[k]; if (!fat(sx, sy - 1)) c = '#fffbe0'; else if (!fat(sx, sy + 1)) c = '#c4501a';
      P(x, y, c);
    } else {
      let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3 && fat(sx + dx, sy + dy)) { near = true; break; }
      if (near) P(x, y, PX.ink); else if (shadow(sx, sy) || shadow(sx - 1, sy)) P(x, y, '#3a1f6e');
    }
  }
}
function titleCanvas(text = 'NAHWUTOPIA', size = 16) {
  const c = pxCanvas(10, 10); c.className = 'pxTitle'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', text);
  const draw = () => drawTitle(c, text, size);
  draw(); if (document.fonts) document.fonts.load('16px "Press Start 2P"').then(draw).catch(() => {});
  return c;
}

// --- Qithmir, anjing pendamping (26 × 20) ------------------------------------
function drawPup(canvas, frame = 0, pose = 'sit') {
  const g = canvas.getContext('2d'); g.clearRect(0, 0, canvas.width, canvas.height);
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const W = '#f7f4ff', S = '#cfc8ea', E = '#b9b0dc', K = PX.ink, R = '#e23b44', RD = '#a8263a';
  const hop = pose === 'jump' ? -2 : 0, wag = frame % 2;
  // ekor
  r(1, 7 + wag + hop, 3, 2, W); r(2, 9 + hop, 3, 3, W); r(1, 6 + wag + hop, 2, 2, S);
  // badan duduk
  r(4, 10 + hop, 11, 7, W); r(4, 15 + hop, 11, 2, S); r(13, 11 + hop, 2, 6, S);
  r(3, 14 + hop, 6, 5, W); r(3, 18 + hop, 6, 1, S); // kaki belakang
  r(12, 12 + hop, 3, 7, W); r(16, 13 + hop, 3, 6, W); r(12, 18 + hop, 3, 1, S); r(16, 18 + hop, 3, 1, S); // kaki depan
  // kepala
  r(12, 3 + hop, 11, 9, W); r(13, 2 + hop, 9, 1, W); r(12, 10 + hop, 11, 2, S);
  r(11, 1 + hop, 3, 6, E); r(10, 3 + hop, 2, 4, E); r(21, 1 + hop, 3, 6, E); r(23, 3 + hop, 2, 4, E); // telinga terkulai
  r(20, 7 + hop, 5, 4, W); r(24, 7 + hop, 2, 2, K); // moncong + hidung
  const blink = frame % 9 === 8;
  if (blink) { r(15, 6 + hop, 2, 1, K); r(19, 6 + hop, 2, 1, K); }
  else { r(15, 5 + hop, 2, 2, K); r(19, 5 + hop, 2, 2, K); r(15, 5 + hop, 1, 1, '#fff'); r(19, 5 + hop, 1, 1, '#fff'); }
  r(14, 8 + hop, 2, 1, '#ffb3c8'); r(21, 8 + hop, 1, 1, '#ffb3c8');
  if (pose === 'happy' || wag) r(22, 10 + hop, 2, 2, '#ff8fb1');
  // syal merah
  r(11, 11 + hop, 11, 2, R); r(11, 13 + hop, 11, 1, RD); r(9, 12 + hop, 3, 4, R); r(8, 15 + hop, 3, 2, RD);
  outlineSprite(canvas);
}
function pup(size = 78, pose = 'sit') {
  const c = pxCanvas(26, 20); c.className = 'pup'; c.style.width = size + 'px'; c.style.height = size * 20 / 26 + 'px';
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Qithmir, anjing pendamping');
  let f = 0; drawPup(c, 0, pose);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { const t = setInterval(() => { if (!c.isConnected) return clearInterval(t); drawPup(c, ++f, pose); }, 260); }
  return c;
}

// --- Naga ungu (64 × 40) -----------------------------------------------------
function drawDragon(canvas, frame = 0) {
  const g = canvas.getContext('2d'); g.clearRect(0, 0, canvas.width, canvas.height);
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const ell = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
  const up = frame % 2 === 0;
  const body = '#7a4cc8', dark = '#4f2e94', belly = '#c79af0', wing = '#c2489a', wingD = '#7d2a74';
  // sayap belakang
  poly(up ? [[30, 18], [22, 2], [14, 0], [18, 10], [10, 6], [12, 14], [24, 22]] : [[30, 20], [20, 32], [10, 36], [14, 28], [6, 30], [12, 24], [24, 20]], wingD);
  // ekor
  poly([[18, 22], [10, 26], [4, 24], [1, 19], [5, 22], [10, 22], [17, 19]], body); poly([[1, 19], [-1, 14], [4, 17]], wing);
  // badan
  ell(26, 22, 11, 7, body); ell(27, 25, 8, 3, belly);
  // leher + kepala
  poly([[33, 18], [40, 10], [44, 12], [38, 22]], body);
  ell(46, 11, 6, 5, body); poly([[49, 9], [58, 11], [57, 15], [49, 15]], body); poly([[51, 14], [58, 14], [56, 17], [51, 16]], belly);
  poly([[43, 7], [41, 1], [46, 6]], '#f3e0ff'); poly([[47, 7], [48, 1], [50, 7]], '#f3e0ff');
  g.fillStyle = '#ffe66b'; g.fillRect(47, 9, 3, 2); g.fillStyle = PX.ink; g.fillRect(49, 9, 1, 2);
  g.fillStyle = '#ff9f43'; g.fillRect(57, 12, 1, 1);
  // kaki
  g.fillStyle = dark; g.fillRect(20, 27, 3, 5); g.fillRect(30, 27, 3, 5); g.fillStyle = '#f3e0ff'; g.fillRect(20, 31, 4, 1); g.fillRect(30, 31, 4, 1);
  // sayap depan
  poly(up ? [[30, 17], [34, 2], [40, 0], [38, 8], [46, 6], [40, 14], [34, 20]] : [[30, 20], [36, 32], [42, 36], [40, 28], [48, 30], [40, 22], [34, 19]], wing);
  g.fillStyle = wingD; for (const [x, y] of up ? [[35, 6], [37, 10], [33, 12]] : [[36, 27], [38, 24], [34, 23]]) g.fillRect(x, y, 1, 4);
  // duri punggung
  for (const x of [18, 22, 26, 30]) poly([[x, 16], [x + 2, 12], [x + 3, 16]], '#f3e0ff');
  pxQuantize(canvas); outlineSprite(canvas);
}
function dragon(size = 170) {
  const c = pxCanvas(64, 40); c.className = 'dragon'; c.style.width = size + 'px'; c.style.height = size * 40 / 64 + 'px'; c.setAttribute('aria-hidden', 'true');
  let f = 0; drawDragon(c, 0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { const t = setInterval(() => { if (!c.isConnected) return clearInterval(t); drawDragon(c, ++f); }, 320); }
  return c;
}

// --- Elemen pemandangan ------------------------------------------------------
const SKY = [PX.sky1, PX.sky2, PX.sky3, PX.sky4, PX.sky5, PX.sky6, PX.sky7];
function pxSky(g, W, H, horizon = .78, ramp = SKY) {
  const band = H * horizon / ramp.length;
  ramp.forEach((c, i) => {
    g.fillStyle = c; g.fillRect(0, Math.floor(i * band), W, Math.ceil(band) + 1);
    if (i) { g.fillStyle = ramp[i - 1]; for (let x = 0; x < W; x += 2) { g.fillRect(x + (i % 2), Math.floor(i * band), 1, 1); if (x % 4 === 0) g.fillRect(x + 1, Math.floor(i * band) + 1, 1, 1); } }
  });
  g.fillStyle = ramp[ramp.length - 1]; g.fillRect(0, Math.floor(H * horizon), W, H);
}
function pxBlob(g, cx, cy, rx, ry, c) { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); g.fillStyle = c; g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
function pxCloudShape(g, x, y, w, rnd, light = PX.cloudL, mid = PX.cloud, dark = PX.cloudD) {
  const puffs = []; for (let i = 0; i < Math.max(3, w / 9); i++) puffs.push([x + (i + .5) * w / Math.max(3, w / 9), y - rnd() * 4, 4 + rnd() * w / 6]);
  for (const [px, py, r] of puffs) pxBlob(g, px, py + 2, r, r * .7, dark);
  for (const [px, py, r] of puffs) pxBlob(g, px, py, r, r * .65, mid);
  for (const [px, py, r] of puffs) pxBlob(g, px - r * .2, py - r * .3, r * .55, r * .35, light);
}
function pxMountains(g, W, base, color, light, seed, height = 40) {
  const rnd = pxRand(seed); let x = -10;
  while (x < W + 10) {
    const w = 30 + rnd() * 40, h = height * (.6 + rnd() * .5), peak = x + w / 2;
    for (let i = 0; i <= w; i++) { const t = 1 - Math.abs(i - w / 2) / (w / 2), top = base - h * t; g.fillStyle = color; g.fillRect(Math.round(x + i), Math.round(top), 1, Math.ceil(base - top) + 2); if (i < w / 2 && i > w * .15) { g.fillStyle = light; g.fillRect(Math.round(x + i), Math.round(top), 1, 2); } }
    g.fillStyle = '#f2ecff'; for (let i = -2; i <= 2; i++) g.fillRect(Math.round(peak + i), Math.round(base - h + Math.abs(i)), 1, 2);
    x += w * .7;
  }
}
function pxTree(g, x, y, s = 1, tone = 0) {
  const pal = [[PX.grassDD, PX.grassD, PX.grass, PX.grassL], ['#1f4f5a', '#2a7a6a', '#3fa874', '#8fd88a']][tone];
  g.fillStyle = PX.woodD; g.fillRect(x - 1, y - 2, 2 * s, 5 * s);
  pxBlob(g, x, y - 6 * s, 6 * s, 5 * s, pal[0]); pxBlob(g, x, y - 7 * s, 5 * s, 4 * s, pal[1]); pxBlob(g, x - s, y - 8 * s, 3 * s, 2.5 * s, pal[2]); g.fillStyle = pal[3]; g.fillRect(x - 2 * s, y - 10 * s, 2 * s, s);
}
function pxIsland(g, cx, top, w, rnd, opts = {}) {
  const h = opts.depth || w * .55, half = w / 2;
  for (let y = 0; y < h; y++) {
    const t = y / h, ww = half * (1 - t * t * .95) * (1 + Math.sin(y * .9) * .04), jag = Math.round(Math.sin(y * 1.7 + cx) * 1.5);
    g.fillStyle = y < 3 ? PX.dirt : (y % 4 === 0 ? PX.rockD : PX.rock); g.fillRect(Math.round(cx - ww + jag), top + 4 + y, Math.round(ww * 2), 1);
    g.fillStyle = PX.rockL; g.fillRect(Math.round(cx - ww + jag), top + 4 + y, 2, 1);
    g.fillStyle = PX.rockD; g.fillRect(Math.round(cx + ww + jag - 2), top + 4 + y, 2, 1);
  }
  for (let i = 0; i < w / 6; i++) { const x = cx - half * .7 + rnd() * w * .7, l = 3 + rnd() * h * .5; g.fillStyle = PX.grassD; g.fillRect(Math.round(x), top + 5, 1, Math.round(l)); g.fillStyle = PX.grass; g.fillRect(Math.round(x), top + 5 + Math.round(l), 1, 1); }
  g.fillStyle = PX.grassD; g.fillRect(Math.round(cx - half - 1), top + 1, Math.round(w + 2), 5);
  g.fillStyle = PX.grass; g.fillRect(Math.round(cx - half), top, Math.round(w), 4);
  g.fillStyle = PX.grassL; for (let x = cx - half; x < cx + half; x += 3) g.fillRect(Math.round(x), top, 2, 1);
  for (let x = cx - half; x < cx + half; x += 4) { g.fillStyle = PX.grassD; g.fillRect(Math.round(x), top + 5, 2, 1 + (x % 3)); }
}
function pxCastle(g, x, base, s = 1) {
  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + a * s), Math.round(base - b * s), Math.ceil(w * s), Math.ceil(h * s)); };
  const tower = (a, w, h, roofH) => {
    R(a, h, w, h, PX.stone); R(a, h, 1, h, PX.stoneL); R(a + w - 1, h, 1, h, PX.stoneD);
    for (let yy = 3; yy < h; yy += 4) R(a + (yy % 8 ? 1 : 2), h - yy, 2, 1, PX.stoneD);
    for (let i = 0; i < w + 2; i++) { const hh = Math.max(1, roofH * (1 - Math.abs(i - (w + 1) / 2) / ((w + 2) / 2))); R(a - 1 + i, h + hh, 1, hh, i < (w + 2) / 2 ? PX.roofL : PX.roof); }
    R(a + w / 2 - .5, h + roofH + 6, 1, 6, PX.ink2); R(a + w / 2 + .5, h + roofH + 6, 4, 2, PX.flag);
    R(a + w / 2 - 1, h - 5, 2, 3, PX.win); R(a + w / 2 - 1, h - 12, 2, 3, PX.win);
  };
  R(4, 18, 52, 18, PX.stone); R(4, 18, 52, 2, PX.stoneL); for (let i = 4; i < 56; i += 4) R(i, 20, 2, 2, PX.stone);
  for (let i = 8; i < 54; i += 6) R(i, 12, 2, 3, PX.win);
  R(26, 9, 8, 9, PX.ink2); R(27, 8, 6, 8, '#3a2a6a');
  tower(0, 8, 30, 12); tower(48, 8, 28, 11); tower(14, 7, 38, 13); tower(36, 7, 34, 12); tower(25, 10, 48, 16);
}
function pxWaterfall(g, x, top, w, h, frame = 0) {
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const k = (y + frame * 3 + i * 5) % 9; g.fillStyle = k < 2 ? PX.waterL : i === 0 || i === w - 1 ? PX.waterD : PX.water; g.fillRect(x + i, top + y, 1, 1); }
  for (let i = -3; i < w + 3; i++) { g.fillStyle = (i + frame) % 3 ? PX.waterL : '#fff'; g.fillRect(x + i, top + h - 1 - (i % 2), 1, 2); }
}
function pxBridge(g, x1, x2, y, sag = 4) {
  for (let x = x1; x <= x2; x++) {
    const t = (x - x1) / (x2 - x1), yy = Math.round(y + Math.sin(t * Math.PI) * sag);
    g.fillStyle = PX.ink; g.fillRect(x, yy + 2, 1, 1);
    g.fillStyle = (x - x1) % 3 === 0 ? PX.woodD : PX.wood; g.fillRect(x, yy, 1, 2);
    g.fillStyle = PX.woodL; if ((x - x1) % 3 === 1) g.fillRect(x, yy, 1, 1);
    if ((x - x1) % 8 === 0) { g.fillStyle = PX.woodD; g.fillRect(x, yy - 5, 1, 5); }
    g.fillStyle = '#d9b07a'; g.fillRect(x, Math.round(y - 5 + Math.sin(t * Math.PI) * (sag - 1)), 1, 1);
  }
}
function pxGrassHill(g, W, H, from, to, top, rnd) {
  for (let x = from; x < to; x++) {
    const t = (x - from) / (to - from), y = Math.round(top + Math.pow(t, 2.2) * (H - top) * .55 + Math.sin(x * .3) * 1.2);
    g.fillStyle = PX.grassDD; g.fillRect(x, y + 6, 1, H);
    g.fillStyle = PX.grassD; g.fillRect(x, y + 2, 1, 6);
    g.fillStyle = PX.grass; g.fillRect(x, y, 1, 4);
    if (x % 3 === 0) { g.fillStyle = PX.grassL; g.fillRect(x, y - 1, 1, 2); }
    if (rnd() < .06) { g.fillStyle = ['#ff6b8a', '#ffd23f', '#fff', '#9ad0ff'][Math.floor(rnd() * 4)]; g.fillRect(x, y + 3 + Math.floor(rnd() * 6), 1, 1); }
  }
}

// --- Adegan pembuka (mengikuti komposisi poster referensi) ------------------
function drawOpeningScene(canvas, W, H, frame = 0) {
  canvas.width = W; canvas.height = H; const g = canvas.getContext('2d'), rnd = pxRand(23), portrait = H > W;
  pxSky(g, W, H, .74);
  const hz = Math.round(H * (portrait ? .62 : .66));
  // matahari terbenam
  const sx = Math.round(W * (portrait ? .55 : .58));
  pxBlob(g, sx, hz - 6, 22, 22, '#ffd88a'); pxBlob(g, sx, hz - 6, 16, 16, PX.sun); g.fillStyle = '#ffffff66'; for (let i = 0; i < 3; i++) g.fillRect(sx - 9, hz - 12 + i * 5, 18, 1);
  // bintang samar di langit atas
  for (let i = 0; i < 40; i++) { g.fillStyle = rnd() > .5 ? '#ffffffaa' : '#c9d4ff88'; g.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * H * .25), 1, 1); }
  // awan
  const clouds = portrait ? [[.02, .10, 46], [.62, .17, 60], [.05, .33, 40], [.70, .42, 50], [.30, .50, 36]] : [[.0, .12, 60], [.72, .1, 70], [.32, .28, 46], [.86, .36, 50], [.12, .46, 44], [.55, .5, 40]];
  for (const [cx, cy, w] of clouds) pxCloudShape(g, Math.round(cx * W), Math.round(cy * H), w, rnd);
  // pegunungan jauh
  pxMountains(g, W, hz + 4, PX.mtnD, PX.mtn, 5, portrait ? 34 : 46);
  pxMountains(g, W, hz + 8, PX.mtn, PX.mtnL, 9, portrait ? 22 : 30);
  // danau / sungai berkilau di cakrawala
  g.fillStyle = '#ff9fb0'; g.fillRect(0, hz + 6, W, 3); g.fillStyle = PX.sky6; for (let i = 0; i < 40; i++) g.fillRect(Math.floor(rnd() * W), hz + 6 + Math.floor(rnd() * 3), 4, 1);
  // hutan lembah
  for (let x = -4; x < W + 6; x += 6) pxTree(g, x + Math.floor(rnd() * 3), hz + 18 + Math.floor(rnd() * 4), 1, 1);
  g.fillStyle = '#1f4f5a'; g.fillRect(0, hz + 18, W, H);
  for (let x = -4; x < W + 6; x += 7) pxTree(g, x + Math.floor(rnd() * 3), hz + 28 + Math.floor(rnd() * 5), 1, 0);
  g.fillStyle = PX.grassDD; g.fillRect(0, hz + 28, W, H);
  // pulau melayang
  const isles = portrait ? [[.18, .47, 40], [.86, .3, 14]] : [[.13, .44, 52], [.27, .6, 18], [.92, .2, 12]];
  isles.forEach(([ix, iy, w], k) => { const cx = Math.round(ix * W), top = Math.round(iy * H); pxIsland(g, cx, top, w, rnd); if (w > 30) { pxTree(g, cx - 10, top + 1, 1); pxTree(g, cx + 6, top + 1, 1); g.fillStyle = PX.ink2; g.fillRect(cx - 1, top - 14, 1, 14); g.fillStyle = PX.flag; g.fillRect(cx, top - 14, 5, 3); pxWaterfall(g, cx + w / 2 - 8, top + 5, 2, 18, frame); } else pxTree(g, cx, top + 1, 1); });
  // tebing + kastel di kanan
  const cliffX = Math.round(W * (portrait ? .6 : .68)), cliffTop = Math.round(hz - (portrait ? 6 : 10)), cw = W - cliffX + 10;
  for (let y = cliffTop; y < H; y++) {
    const inset = Math.round(Math.max(0, 6 - (y - cliffTop) * .3) + Math.sin(y * .4) * 1.5);
    for (let x = cliffX + inset; x < W; x++) {
      const n = Math.sin(x * .35 + Math.sin(y * .21) * 3) + Math.sin(y * .5 + x * .07) * .8;
      g.fillStyle = x < cliffX + inset + 2 ? PX.rockL : n > 1.1 ? PX.rockL : n < -1.1 ? PX.rockD : (x - cliffX) % 23 < 9 ? PX.rock : '#7a5c92';
      g.fillRect(x, y, 1, 1);
    }
  }
  for (let i = 0; i < 26; i++) { const vx = cliffX + 4 + Math.floor(rnd() * cw), vl = 4 + Math.floor(rnd() * 22); g.fillStyle = PX.grassD; g.fillRect(vx, cliffTop + 2, 1, vl); g.fillStyle = PX.grass; g.fillRect(vx, cliffTop + 2 + vl, 1, 1); }
  for (let i = 0; i < 14; i++) { const lx = cliffX + 6 + Math.floor(rnd() * cw), ly = cliffTop + 18 + Math.floor(rnd() * (H - cliffTop - 20)); g.fillStyle = PX.grassD; g.fillRect(lx - 3, ly + 1, 8, 2); g.fillStyle = PX.grass; g.fillRect(lx - 2, ly, 6, 2); }
  g.fillStyle = PX.grassD; g.fillRect(cliffX, cliffTop - 1, cw, 5); g.fillStyle = PX.grass; g.fillRect(cliffX + 2, cliffTop - 2, cw, 3);
  for (let x = cliffX + 2; x < W; x += 9) pxTree(g, x, cliffTop + 1, 1);
  const cs = portrait ? .9 : 1.15; pxCastle(g, Math.round(cliffX + (W - cliffX) / 2 - 30 * cs), cliffTop, cs);
  // air terjun dari tebing + jembatan
  const fx = cliffX + 8; pxWaterfall(g, fx, cliffTop + 2, 6, H - cliffTop, frame);
  pxBridge(g, Math.round(W * (portrait ? .36 : .5)), cliffX + 4, Math.round(H * (portrait ? .84 : .82)), 5);
  // bukit rumput depan (tempat hero berdiri)
  pxGrassHill(g, W, H, 0, Math.round(W * (portrait ? .72 : .56)), Math.round(H * (portrait ? .86 : .8)), rnd);
  // semak & bunga depan
  for (const bx of portrait ? [.06, .64] : [.03, .52]) { pxBlob(g, W * bx, H * .9, 10, 7, PX.grassD); pxBlob(g, W * bx - 2, H * .89, 7, 5, PX.grass); }
}

// --- Peta dunia pulau melayang (240 × 150) -----------------------------------
const atlasNodes = [[14, 66], [31, 42], [47, 70], [61, 36], [78, 64], [87, 25]];
function drawWorldMap(canvas, nodes = atlasNodes, frame = 0) {
  const W = 240, H = 150; canvas.width = W; canvas.height = H; const g = canvas.getContext('2d'), rnd = pxRand(41);
  pxSky(g, W, H, 1, ['#3a5ae0', '#5a6ae8', '#8a6de0', '#bb70d6', '#ee82b6', '#ffa37e']);
  pxBlob(g, 120, 160, 30, 30, '#ffd88a');
  for (let i = 0; i < 30; i++) { g.fillStyle = '#ffffff99'; g.fillRect(Math.floor(rnd() * W), Math.floor(rnd() * 40), 1, 1); }
  for (const [x, y, w] of [[10, 18, 40], [150, 12, 46], [200, 92, 40], [96, 104, 50]]) pxCloudShape(g, x, y, w, rnd);
  pxMountains(g, W, 150, '#8f6ad8', '#b48ae8', 3, 26);
  // lautan awan di bawah
  for (let x = -10; x < W + 10; x += 16) pxCloudShape(g, x, 142 + Math.floor(rnd() * 6), 22, rnd, '#fff0f7', '#fbc4dc', '#e59ac8');
  const P = nodes.map(([x, y]) => [Math.round(x / 100 * W), Math.round(y / 100 * H)]);
  // jembatan antar pulau
  for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1]; const steps = Math.hypot(bx - ax, by - ay); for (let s = 0; s <= steps; s++) { const t = s / steps, x = Math.round(ax + (bx - ax) * t), y = Math.round(ay + 4 + (by - ay) * t + Math.sin(t * Math.PI) * 6); g.fillStyle = PX.ink; g.fillRect(x, y + 2, 1, 1); g.fillStyle = s % 3 === 0 ? PX.woodD : PX.wood; g.fillRect(x, y, 1, 2); if (s % 3 === 1) { g.fillStyle = PX.woodL; g.fillRect(x, y, 1, 1); } if (s % 8 === 0) { g.fillStyle = '#e8c08a'; g.fillRect(x, y - 3, 1, 3); } } }
  const sizes = [40, 34, 38, 36, 36, 42];
  P.forEach(([x, y], i) => pxIsland(g, x, y + 2, sizes[i], rnd, { depth: sizes[i] * .7 }));
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const house = (x, y, roof) => { R(x, y - 6, 8, 6, PX.ink); R(x + 1, y - 5, 6, 5, PX.parch); R(x - 1, y - 9, 10, 3, PX.ink); R(x, y - 9, 8, 2, roof); R(x + 3, y - 3, 2, 3, PX.woodD); };
  const tent = (x, y, c) => { for (let i = 0; i < 7; i++) R(x + 6 - i, y - 7 + i, i * 2 + 1, 1, i % 2 ? c : '#fff1d6'); R(x - 1, y, 15, 1, PX.ink); };
  const palm = (x, y) => { R(x, y - 9, 2, 9, PX.woodD); R(x - 4, y - 11, 10, 2, PX.grassD); R(x - 2, y - 13, 6, 2, PX.grass); R(x - 5, y - 9, 2, 2, PX.grassD); R(x + 5, y - 9, 2, 2, PX.grassD); };
  const [d, p, o, k, h, m] = P;
  house(d[0] - 14, d[1] + 2, PX.red); house(d[0] - 2, d[1] + 2, PX.roof); house(d[0] + 9, d[1] + 2, PX.red); pxTree(g, d[0] - 17, d[1] - 4, 1);
  tent(p[0] - 14, p[1] + 2, PX.red); tent(p[0] + 2, p[1] + 2, '#3d6be0');
  pxBlob(g, o[0], o[1] + 2, 8, 2, PX.water); R(o[0] - 4, o[1] + 1, 6, 1, PX.waterL); palm(o[0] - 12, o[1] + 2); palm(o[0] + 10, o[1] + 2);
  pxWaterfall(g, o[0] + 14, o[1] + 6, 3, 30, frame);
  for (let i = 0; i < 5; i++) pxTree(g, k[0] - 12 + i * 6, k[1] + 2 - (i % 2) * 2, 1, i % 2);
  R(h[0] - 14, h[1] - 12, 5, 14, PX.ink); R(h[0] - 13, h[1] - 11, 3, 13, PX.white); R(h[0] - 13, h[1] - 6, 3, 2, PX.red); R(h[0] - 14, h[1] - 15, 5, 3, PX.gold);
  R(h[0] + 2, h[1] - 1, 14, 3, PX.ink); R(h[0] + 3, h[1] - 1, 12, 2, PX.wood); R(h[0] + 8, h[1] - 12, 1, 11, PX.ink); R(h[0] + 9, h[1] - 11, 5, 8, PX.white);
  pxCastle(g, m[0] - 23, m[1] + 2, .78);
  // pusaran portal di antara pulau 3 dan 4
  for (let r = 6; r > 0; r -= 2) pxBlob(g, 150, 22, r, r * 1.2, ['#5a2ab0', '#9a5ae0', '#7fe8ff'][r / 2 - 1]);
  // bingkai emas
  for (let x = 0; x < W; x++) { R(x, 0, 1, 2, x % 6 < 3 ? PX.gold : PX.ink); R(x, H - 2, 1, 2, x % 6 < 3 ? PX.gold : PX.ink); }
  for (let y = 0; y < H; y++) { R(0, y, 2, 1, y % 6 < 3 ? PX.gold : PX.ink); R(W - 2, y, 2, 1, y % 6 < 3 ? PX.gold : PX.ink); }
}

// --- Latar wilayah (pengganti landscape, 480 × 128, bisa diulang horizontal) --
function drawRegionLandscape(k, canvas) {
  const W = 480, H = 128; canvas.width = W; canvas.height = H; const g = canvas.getContext('2d'), rnd = pxRand(k * 7 + 3);
  const skies = [SKY, ['#3a6ae0', '#5a7ae8', '#9a72dc', '#e07cb0', '#ff9a7a', '#ffc46b'], ['#3d7ce8', '#5a92ec', '#8aa8f0', '#f0a6b8', '#ffc08a', '#ffe08a'], ['#3a6ae0', '#5a86e8', '#7aa0ec', '#b6a6e6', '#f0b0c8', '#ffd0a0'], ['#2e4bd8', '#4a6ae6', '#6a8af0', '#c88ad8', '#ff9fa0', '#ffc88a'], ['#24308e', '#3a3fb0', '#5a4ac8', '#8a56c8', '#c868b0', '#f08a8a']][k % 6];
  pxSky(g, W, H, .7, skies);
  pxBlob(g, 360, 84, 10, 10, PX.sun);
  for (let i = 0; i < 6; i++) pxCloudShape(g, (i * 80 + 20) % W, 14 + (i % 3) * 10, 34, rnd);
  pxMountains(g, W, 90, PX.mtnD, PX.mtn, k + 2, 30);
  const base = 104, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  for (let x = 0; x < W; x += 40) {
    const ox = x + rnd() * 10;
    if (k === 0) { R(ox, base - 22, 22, 22, '#f3d6a8'); R(ox + 20, base - 22, 2, 22, '#c8a07a'); for (let i = 0; i < 26; i++) R(ox - 2 + i, base - 22 - Math.max(0, 8 - Math.abs(i - 12) * .7), 1, Math.max(1, 8 - Math.abs(i - 12) * .7), i < 12 ? PX.red : PX.redD); R(ox + 4, base - 15, 4, 4, PX.win); R(ox + 13, base - 9, 5, 9, PX.woodD); }
    if (k === 1) { for (let i = 0; i < 9; i++) R(ox + 7 - i, base - 26 + i, i * 2 + 1, 1, i % 2 ? (x % 80 ? PX.red : '#3d6be0') : '#fff1d6'); R(ox - 2, base - 17, 2, 17, PX.woodD); R(ox + 16, base - 17, 2, 17, PX.woodD); R(ox, base - 7, 16, 7, PX.wood); }
    if (k === 2) { R(ox + 8, base - 26, 3, 26, PX.woodD); for (let i = 0; i < 12; i++) { R(ox + 9 + i, base - 28 + Math.floor(i * i / 30), 2, 2, PX.grassD); R(ox + 9 - i, base - 28 + Math.floor(i * i / 30), 2, 2, PX.grass); } }
    if (k === 3) { pxTree(g, ox + 10, base, 2, x % 80 ? 0 : 1); pxBlob(g, ox + 26, base - 4, 7, 4, PX.grassD); R(ox + 24, base - 7, 2, 2, '#ff6b8a'); }
    if (k === 4) { R(ox + 10, base - 30, 2, 22, PX.woodD); for (let i = 0; i < 12; i++) R(ox + 12, base - 30 + i, Math.round(i * .9), 1, '#fff8f0'); R(ox, base - 8, 26, 4, PX.wood); R(ox + 2, base - 4, 22, 2, PX.woodD); }
    if (k === 5) { R(ox, base - 34, 18, 34, PX.stone); R(ox, base - 34, 2, 34, PX.stoneL); for (let i = 0; i < 3; i++) R(ox + i * 7, base - 38, 4, 4, PX.stone); R(ox + 7, base - 24, 3, 5, PX.win); R(ox + 8, base - 48, 1, 12, PX.ink2); R(ox + 9, base - 48, 6, 3, PX.flag); }
  }
  if (k === 2 || k === 4) { R(0, base - 2, W, 6, PX.water); for (let i = 0; i < 60; i++) R(Math.floor(rnd() * W), base - 1 + Math.floor(rnd() * 4), 4, 1, PX.waterL); }
  for (let x = 0; x < W; x++) { const y = base + Math.round(Math.sin(x / W * Math.PI * 8) * 1.5); R(x, y, 1, 4, PX.grass); R(x, y + 4, 1, 2, PX.grassD); R(x, y + 6, 1, H, PX.dirt); if (x % 3 === 0) R(x, y - 1, 1, 1, PX.grassL); }
  for (let i = 0; i < 220; i++) R(Math.floor(rnd() * W), base + 9 + Math.floor(rnd() * 18), 2 + Math.floor(rnd() * 3), 1, PX.dirtD);
}

// --- Awan DOM melayang ----------------------------------------------------------
function pxCloud(w = 40) { const c = pxCanvas(w, 16), g = c.getContext('2d'); pxCloudShape(g, 2, 9, w - 4, pxRand(w)); c.className = 'pxCloud'; c.setAttribute('aria-hidden', 'true'); return c; }
