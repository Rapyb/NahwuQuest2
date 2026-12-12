'use strict';
// NAHWUTOPIA — pendamping (pet) beranimasi. Kanvas 34 × 28, menghadap kanan.
// state: idle · walk · happy (jawaban benar) · sad (jawaban salah) · cheer (quest/pencapaian selesai)
const petList = [
  // id, nama, jenis, kepribadian, buka setelah (quest), kelangkaan, label cara dapat
  ['dog', 'Qithmir', 'Anjing penjelajah', 'Setia dan ceria', 0, 'biasa', 'Teman pertama'],
  ['cat', 'Kucing Kristal', 'Kucing', 'Cerdas dan jahil', 2, 'langka', '2 quest selesai'],
  ['dragon', 'Naga Api', 'Naga kecil', 'Berani dan berapi-api', 6, 'legenda', 'Pulau pertama tuntas'],
  ['lion', 'Singa Kerajaan', 'Anak singa', 'Bangga dan melindungi', 9, 'epik', '9 quest selesai'],
  ['fox', 'Rubah Hutan', 'Rubah', 'Lihai dan cepat', 3, 'langka', '3 quest selesai'],
  ['owl', 'Burung Hantu Bulan', 'Burung hantu', 'Bijak dan tenang', 5, 'epik', '5 quest selesai'],
  ['bunny', 'Kelinci Langit', 'Kelinci', 'Penuh semangat', 1, 'biasa', 'Langkah Pertama'],
  ['slime', 'Slime Ceria', 'Slime', 'Lucu dan konyol', 1, 'biasa', 'Langkah Pertama'],
  ['phoenix', 'Anak Phoenix', 'Phoenix', 'Hangat dan pantang menyerah', 12, 'legenda', '12 quest selesai'],
  ['panda', 'Panda Bambu', 'Panda', 'Santai dan sabar', 4, 'langka', '4 quest selesai'],
  ['wolf', 'Anak Serigala', 'Serigala', 'Pemberani dan setia kawan', 7, 'epik', '7 quest selesai'],
  ['spirit', 'Roh Bintang', 'Roh melayang', 'Misterius dan baik hati', 18, 'legenda', 'Ahli Nahwu (semua quest)']
];
const petSkins = { cat: [['Kristal', '#b9a8f0', '#f3eeff', '#6a58c0'], ['Jingga', '#ffa64d', '#ffe3c0', '#c4601a'], ['Malam', '#4a4a7a', '#9a9ac8', '#24244a']] };
const petIndex = id => Math.max(0, petList.findIndex(p => p[0] === id));

function drawPet(canvas, id = 'dog', state = 'idle', f = 0, skin = 0) {
  const g = canvas.getContext('2d'); g.clearRect(0, 0, canvas.width, canvas.height);
  const K = '#1c1238';
  const ell = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(.5, rx), Math.max(.5, ry), 0, 0, Math.PI * 2); g.fill(); };
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const hop = state === 'happy' ? [0, -2, -4, -2][f % 4] : state === 'cheer' ? [0, -3, -5, -3][f % 4] : 0;
  const breathe = state === 'idle' && f % 6 < 3 ? 1 : 0, sad = state === 'sad', walk = state === 'walk';
  const fly = ['dragon', 'owl', 'phoenix', 'spirit'].includes(id), hover = fly ? Math.round(Math.sin(f * .6) * 1.5) - 2 : 0;
  const oy = hop + hover, hd = sad ? 2 : 0;
  const blink = state !== 'happy' && state !== 'cheer' && f % 14 === 13;
  // pola mata bersama
  const eyes = (pts, big = false) => {
    for (const [ex, ey] of pts) {
      if (state === 'happy' || state === 'cheer') { r(ex - 1, ey + 1, 1, 1, K); r(ex, ey, 1, 1, K); r(ex + 1, ey + 1, 1, 1, K); }
      else if (blink) r(ex - 1, ey + 1, 3, 1, K);
      else if (sad) { r(ex - 1, ey + 1, 3, 1, K); r(ex, ey + 2, 2, 1, K); }
      else { r(ex - (big ? 1 : 0), ey, big ? 3 : 2, big ? 3 : 2, K); r(ex - (big ? 1 : 0), ey, 1, 1, '#ffffff'); }
    }
  };
  const tear = (x, y) => { if (sad && f % 4 < 3) { r(x, y + (f % 4), 1, 2, '#56c8ff'); } };
  const sparkles = () => { if (state === 'cheer' || state === 'happy') for (let i = 0; i < 3; i++) { const sx = 4 + ((f * 5 + i * 11) % 26), sy = 2 + ((f * 3 + i * 7) % 10); r(sx, sy, 1, 1, i % 2 ? '#ffd23f' : '#ffffff'); if (state === 'cheer') { r(sx - 1, sy, 3, 1, '#ffd23f'); r(sx, sy - 1, 1, 3, '#ffd23f'); } } };
  const legs = (xs, top, h, c, foot) => xs.forEach((lx, i) => { const lift = walk && (i + f) % 2 ? 1 : 0; r(lx, top - lift, 3, h, c); if (foot) r(lx, top + h - 1 - lift, 3, 1, foot); });

  if (id === 'dog' || id === 'fox' || id === 'wolf' || id === 'lion' || id === 'panda' || id === 'cat' || id === 'dragon') {
    const P = {
      dog: ['#f7f4ff', '#cfc8ea', '#b9b0dc'], fox: ['#ff7a2f', '#ffe9d6', '#c4501a'], wolf: ['#9aa0c8', '#e6e8f8', '#5a5f8a'],
      lion: ['#f2b552', '#ffe0a0', '#c4801c'], panda: ['#f7f4ff', '#f7f4ff', '#2a2340'],
      cat: petSkins.cat[skin % 3].slice(1), dragon: ['#30a4d8', '#e0f8ff', '#1c3c80']
    }[id];
    const [body, belly, dark] = P, by = 18 + oy + (id === 'dragon' ? -1 : 0);
    // ekor
    const wag = f % 2;
    if (id === 'dog') { r(4, by - 6 + wag, 3, 3, body); r(5, by - 3, 3, 3, body); }
    if (id === 'wolf') poly([[7, by - 1], [1, by - 6 - wag], [3, by + 1]], body);
    if (id === 'fox') { ell(5, by - 4 - wag, 4.5, 3.2, body); ell(2.5, by - 6 - wag, 2, 1.8, '#fff6ee'); }
    if (id === 'cat') { const c = Math.round(Math.sin(f * .5) * 2); r(5, by - 3, 2, 3, body); r(3, by - 7, 2, 5, body); r(3 + c, by - 10, 2, 3, body); r(4 + c, by - 11, 2, 2, dark); }
    if (id === 'lion') { r(4, by - 2, 4, 1, body); r(3, by - 4 + wag, 1, 3, body); ell(3, by - 5 + wag, 1.8, 1.8, '#c4501a'); }
    if (id === 'panda') ell(6, by - 2, 2, 2, body);
    if (id === 'dragon') { poly([[7, by], [2, by - 2 + wag], [0, by - 6 + wag], [4, by - 3]], body); poly([[0, by - 6 + wag], [-2, by - 9 + wag], [3, by - 7 + wag]], dark); }
    // sayap naga (belakang)
    if (id === 'dragon') { const up = (Math.sin(f * 1.1) + 1) * 3; poly([[12, by - 4], [8, by - 10 - up], [16, by - 8 - up * .6], [18, by - 4]], dark); poly([[13, by - 4], [11, by - 9 - up], [17, by - 7 - up * .6], [17, by - 4]], body); }
    // badan & kaki
    const legH = id === 'dragon' ? 3 : 5;
    legs([8, 11, 16, 19], by + 2, legH, id === 'panda' ? dark : body, id === 'panda' ? null : dark);
    ell(14, by - breathe * .5, 8.5, 5 + breathe * .3, body);
    ell(15, by + 2, 5.5, 2.2, belly);
    if (id === 'panda') { ell(19, by - 1, 3.6, 4.6, dark); ell(9, by + 1, 3, 3.4, dark); }
    if (id === 'cat') { for (const sx of [10, 13, 16]) r(sx, by - 5, 1, 3, dark); }
    // kepala
    const hx = 23, hy = 11 + oy + hd + (id === 'dragon' ? -1 : 0);
    if (id === 'lion') { const mb = f % 4 < 2 ? 0 : .6; ell(hx, hy, 9 + mb, 8.5 + mb, '#c4501a'); ell(hx, hy - 1, 7.5 + mb, 7 + mb, '#e0751c'); }
    // telinga
    if (id === 'dog') { const e = sad ? 3 : f % 10 === 0 ? 1 : 0; r(17, hy - 4 + e, 3, 7, dark); r(27, hy - 4 + e, 3, 7, dark); }
    if (id === 'fox' || id === 'wolf' || id === 'cat') { const tw = f % 12 === 0 ? 1 : 0, d = sad ? 2 : 0; poly([[18, hy - 2 + d], [19 + tw, hy - 9 + d * 2], [23, hy - 4 + d]], body); poly([[24, hy - 4 + d], [27, hy - 9 + d * 2], [29, hy - 1 + d]], body); r(20, hy - 5 + d * 2, 1, 2, '#ffb3c8'); r(27, hy - 5 + d * 2, 1, 2, '#ffb3c8'); }
    if (id === 'lion' || id === 'panda') { ell(18, hy - 5, 2.4, 2.4, id === 'panda' ? dark : body); ell(28, hy - 5, 2.4, 2.4, id === 'panda' ? dark : body); }
    if (id === 'dragon') { poly([[19, hy - 4], [17, hy - 10], [21, hy - 5]], '#fff6e0'); poly([[25, hy - 5], [27, hy - 11], [28, hy - 4]], '#fff6e0'); }
    ell(hx, hy, 6.3, 5.8, body);
    if (id === 'panda') { ell(21, hy, 2.2, 1.8, dark); ell(26, hy, 2.2, 1.8, dark); }
    // moncong
    const snout = id === 'cat' ? null : id === 'dragon' ? [28.5, hy + 2, 3.6, 2.6] : [28, hy + 2.5, 3.4, 2.6];
    if (snout) { ell(snout[0], snout[1], snout[2], snout[3], id === 'dog' || id === 'panda' ? '#ffffff' : belly); r(snout[0] + 2, snout[1] - 2, 2, 2, K); }
    else r(27, hy + 1, 2, 1, '#ff8fb8');
    pxQuantize(canvas);
    eyes([[21, hy - 2], [25, hy - 2]], id === 'cat');
    r(19, hy + 2, 2, 1, '#ffb3c8'); r(26, hy + 2, 1, 1, '#ffb3c8');
    if (state === 'happy' || state === 'cheer') { r(28, hy + 4, 2, 2, '#ff6b8a'); }
    if (id === 'cat') { r(30, hy + 1, 3, 1, '#fff'); r(30, hy + 3, 3, 1, '#fff'); r(15, by + 4, 4, 1, '#7fe8ff'); r(16, by + 5, 2, 1, '#ffffff'); }
    if (id === 'dog') { r(15, by - 6, 10, 2, '#e23b44'); r(15, by - 4, 10, 1, '#a8263a'); r(13, by - 5, 3, 4, '#e23b44'); }
    if (id === 'lion') { r(hx - 3, hy - 8, 7, 2, '#ffd23f'); r(hx - 3, hy - 10, 1, 2, '#ffd23f'); r(hx, hy - 11, 1, 3, '#ffd23f'); r(hx + 3, hy - 10, 1, 2, '#ffd23f'); r(hx, hy - 8, 1, 1, '#e8423c'); }
    if (id === 'fox') { r(14, by - 6, 3, 2, '#4fc35a'); r(15, by - 7, 1, 1, '#9be36a'); }
    if (id === 'wolf') { r(14, by - 5, 9, 2, '#3d6be0'); r(18, by - 3, 2, 2, '#ffd23f'); }
    if (id === 'panda') { r(9, by - 3, 1, 6, '#4fc35a'); r(10, by - 4, 2, 1, '#9be36a'); }
    if (id === 'dragon' && (state === 'idle' ? f % 12 > 8 : state === 'cheer' || state === 'happy')) { const p = f % 3; r(32, hy + 1, 2, 2, '#ffd23f'); r(33, hy + p, 1, 2, '#ff8a1f'); }
    tear(20, hy + 1);
  }
  if (id === 'bunny') {
    const by = 19 + oy + (walk && f % 2 ? -2 : 0), hy = 13 + oy + hd;
    ell(6, by - 2, 2.5, 2.5, '#ffffff');
    legs([9, 17], by + 2, 4, '#f3eaff', '#d8c8f0');
    ell(13, by, 7, 5, '#f3eaff'); ell(14, by + 2, 4, 2, '#ffffff');
    const ear = sad ? 4 : f % 8 === 0 ? 1 : 0;
    r(19, hy - 11 + ear, 3, 9 - ear, '#f3eaff'); r(23, hy - 12 + ear * 1.5, 3, 10 - ear, '#f3eaff'); r(20, hy - 9 + ear, 1, 6 - ear, '#ffb3c8'); r(24, hy - 10 + ear, 1, 6 - ear, '#ffb3c8');
    ell(22, hy, 5.3, 4.8, '#f3eaff');
    pxQuantize(canvas);
    eyes([[20, hy - 1], [24, hy - 1]]); r(26, hy + 1, 1, 1, '#ff8fb8'); r(19, hy + 2, 1, 1, '#ffb3c8');
    r(12, by - 5, 2, 2, '#7fe8ff'); r(14, by - 6, 1, 1, '#ffffff');
    tear(19, hy + 1);
  }
  if (id === 'owl') {
    const cy = 15 + oy, flap = state === 'happy' || state === 'cheer' ? f % 2 * 3 : 0;
    r(11, cy + 8, 2, 3, '#ffad24'); r(18, cy + 8, 2, 3, '#ffad24');
    poly([[8, cy - 2], [3, cy + 3 - flap], [7, cy + 7]], '#5a3a8a'); poly([[24, cy - 2], [29, cy + 3 - flap], [25, cy + 7]], '#5a3a8a');
    ell(16, cy + 1, 8.5, 9, '#7a5ab8'); ell(16, cy + 4, 5.5, 5, '#d9c8f8');
    poly([[9, cy - 6], [10, cy - 12], [13, cy - 7]], '#7a5ab8'); poly([[19, cy - 7], [22, cy - 12], [23, cy - 6]], '#7a5ab8');
    ell(12.5, cy - 2, 3.4, 3.4, '#fff6e0'); ell(19.5, cy - 2, 3.4, 3.4, '#fff6e0');
    pxQuantize(canvas);
    eyes([[13, cy - 3], [20, cy - 3]], true);
    poly([[15, cy], [17, cy], [16, cy + 3]], '#ffad24');
    if (f % 10 < 5) r(24, cy - 9, 3, 3, '#fff09a'); r(25, cy - 9, 2, 1, '#7a5ab8');
    for (const [a, b] of [[14, cy + 4], [17, cy + 6], [15, cy + 7]]) r(a, b, 1, 1, '#b9a8e8');
    tear(11, cy);
  }
  if (id === 'phoenix') {
    const cy = 17 + oy, flame = f % 3;
    for (let i = 0; i < 3; i++) poly([[6, cy + 1 + i], [1 - flame + i, cy - 4 + i * 3], [6, cy + 3 + i]], ['#ffd23f', '#ff8a1f', '#e8423c'][i]);
    ell(15, cy, 8, 7, '#ff8a1f'); ell(16, cy + 2, 5, 4, '#ffd88a');
    poly([[11, cy - 6], [12, cy - 13 - flame], [14, cy - 7]], '#ffd23f'); poly([[14, cy - 7], [16, cy - 14 + flame], [18, cy - 7]], '#ff8a1f'); poly([[17, cy - 6], [20, cy - 12 - flame], [20, cy - 5]], '#e8423c');
    const wf = state === 'happy' || state === 'cheer' ? f % 2 * 3 : 0; poly([[9, cy - 1], [4, cy + 2 - wf], [9, cy + 5]], '#e8423c');
    r(12, cy + 6, 2, 3, '#c4501a'); r(17, cy + 6, 2, 3, '#c4501a');
    pxQuantize(canvas);
    eyes([[15, cy - 3], [19, cy - 3]]); poly([[21, cy - 2], [24, cy - 1], [21, cy + 1]], '#ffd23f');
    if (f % 2) r(6 + (f % 8), 2 + (f % 5), 1, 1, '#ffd23f');
    tear(14, cy - 1);
  }
  if (id === 'slime') {
    const sq = state === 'idle' ? [0, .6, 1.2, .6][f % 4] : state === 'happy' || state === 'cheer' ? [1.5, 0, -1, 0][f % 4] : sad ? 1.5 : [0, 1][f % 2];
    const cy = 20 + oy + sq;
    ell(17, cy, 11 + sq, 8 - sq, '#4fd09a'); ell(17, cy + 4 - sq, 9 + sq, 3, '#2fa874');
    pxQuantize(canvas);
    r(12, cy - 5 + sq * .5, 3, 2, '#c8ffe4'); r(11, cy - 3, 1, 1, '#c8ffe4');
    eyes([[15, cy - 2], [21, cy - 2]], true);
    if (state === 'happy' || state === 'cheer') r(17, cy + 1, 3, 2, '#1c1238'); else r(17, cy + 1, 3, 1, '#1c1238');
    r(14, cy - 9 + sq, 3, 1, '#ffd23f'); r(14, cy - 10 + sq, 1, 1, '#ffd23f'); r(16, cy - 10 + sq, 1, 1, '#ffd23f');
    if (sad) r(26, cy - 3 + (f % 3), 1, 2, '#56c8ff');
  }
  if (id === 'spirit') {
    const cy = 13 + oy;
    for (let y = 0; y < 14; y++) { const w = y < 8 ? Math.round(Math.sqrt(64 - (y - 8) * (y - 8))) : 8; r(17 - w, cy - 7 + y, w * 2, 1, y > 10 ? '#9ad8ff' : '#d6eeff'); }
    for (let i = 0; i < 4; i++) r(9 + i * 4 + (f % 2), cy + 7, 3, 2 + ((i + f) % 2), '#9ad8ff');
    pxQuantize(canvas);
    eyes([[14, cy - 2], [20, cy - 2]], true);
    r(17, cy + 2, 2, 1, '#6a90ff'); r(12, cy, 1, 1, '#ffb3c8'); r(22, cy, 1, 1, '#ffb3c8');
    const sx = 17 + Math.round(Math.cos(f * .5) * 11), sy = cy + Math.round(Math.sin(f * .5) * 5) - 2; r(sx, sy, 1, 1, '#ffd23f'); r(sx - 1, sy, 3, 1, '#ffd23f'); r(sx, sy - 1, 1, 3, '#ffd23f');
    tear(13, cy);
  }
  outlineSprite(canvas);
  sparkles();
}
function petCanvas(id = 'dog', state = 'idle', size = 80, skin = 0) {
  if (typeof hdPets !== 'undefined' && hdPets[id]) return hdPetCanvas(id, state, size * .62, skin);
  const c = document.createElement('canvas'); c.width = 34; c.height = 28; c.className = 'pet pup';
  c.style.width = size + 'px'; c.style.height = Math.round(size * 28 / 34) + 'px';
  const meta = petList[petIndex(id)]; c.setAttribute('role', 'img'); c.setAttribute('aria-label', meta[1] + ', pendamping');
  let f = 0, cur = state, timer;
  c.setState = (s, ms = 0) => { cur = s; drawPet(c, id, cur, f, skin); clearTimeout(timer); if (ms) timer = setTimeout(() => { cur = state; }, ms); };
  drawPet(c, id, state, 0, skin);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { const t = setInterval(() => { if (!c.isConnected) return clearInterval(t); drawPet(c, id, cur, ++f, skin); }, cur === 'walk' ? 150 : 200); }
  return c;
}
