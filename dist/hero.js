'use strict';
// NAHWUTOPIA — lapisan karakter petualang di atas sprite asli (equipment.js).
// Semua kombinasi karakter, outfit, benda, dan aksesori tetap memakai data lama.
const heroPoses = ['idle', 'walk', 'run', 'jump', 'celebrate', 'think', 'win', 'study'];
const heroPoseNames = { idle: 'Diam', walk: 'Berjalan', run: 'Berlari', jump: 'Melompat', celebrate: 'Merayakan', think: 'Berpikir', win: 'Menang', study: 'Belajar' };
const baseDrawEquipment = drawEquipment;
function heroGeometry(character) {
  const [, , , w, body, legs, , tone, hair] = characters[character] || characters[0];
  const cx = 36, base = 54, x = cx - Math.floor(w / 2), hip = base - legs, y = hip - body, head = y - 10;
  return { w, body, legs, tone, hair, cx, base, x, hip, y, head };
}
function drawHero(canvas, look, pose = 'idle', frame = 0) {
  const { skin = 0, gear = 0, character = 0 } = look; let accessory = look.accessory || 0;
  // aksesori ajaib berada di ujung daftar aksesori: ubah jadi lapisan ajaib, aksesori lama dikosongkan
  let accMagic = null; if (typeof accessoryBaseCount !== 'undefined' && accessory >= accessoryBaseCount) { const m = magicFlat[accessory - accessoryBaseCount]; if (m) accMagic = { [m.slot]: m.i }; accessory = 0; }
  const G = heroGeometry(character), { w, body, legs, tone, cx, base, x, hip, y, head } = G;
  const g = canvas.getContext('2d'), r = (a, b, ww, hh, c) => { g.fillStyle = c; g.fillRect(a, b, ww, hh); };
  const ink = '#2a1d3c', cape = '#d83a3a', capeD = '#a02236', capeL = '#ff6a5a', boot = '#7a4426', bootL = '#a8643a';
  const armsUp = ['celebrate', 'win', 'jump'].includes(pose), holding = pose === 'study' || pose === 'think';
  const moving = pose === 'walk' || pose === 'run', step = frame % 4;
  g.clearRect(0, 0, canvas.width, canvas.height);
  const magic = { ...(typeof magicEmpty !== 'undefined' ? magicEmpty : {}), ...(accMagic || look.magic || {}) }, hasMagic = typeof drawMagicBehind === 'function';
  if (hasMagic) { const back = document.createElement('canvas'); back.width = canvas.width; back.height = canvas.height; const bg = back.getContext('2d'); drawMagicBehind(bg, G, magic, frame); pxQuantize(back); g.drawImage(back, 0, 0); }
  // 1. jubah di belakang badan (berkibar saat bergerak)
  const flow = moving ? (pose === 'run' ? 4 : 2) + (step % 2) : pose === 'jump' ? 3 : 0;
  const capeLen = look.npc ? 0 : body + 2;
  for (let i = 0; i < capeLen; i++) { const spread = Math.floor(i / 6), lag = Math.floor(flow * i / capeLen); r(x - 2 - spread - lag, y + 1 + i, w + 4 + spread * 2, 1, i > capeLen - 3 ? capeD : cape); r(x - 2 - spread - lag, y + 1 + i, 1, 1, capeL); }
  if (!look.npc) for (let j = 0; j < w + 4; j += 3) r(x - 2 - Math.floor(capeLen / 6) - flow + j, y + capeLen + 1, 2, 1, capeD);
  // 2. sprite asli di kanvas sementara, lalu ditumpuk
  const tmp = document.createElement('canvas'); tmp.width = canvas.width; tmp.height = canvas.height;
  baseDrawEquipment(tmp, skin, armsUp || holding ? 0 : gear, character, accessory, frame);
  const t = tmp.getContext('2d');
  // kosongkan lengan / kaki asli bila pose mengubahnya
  if (armsUp || holding) { t.clearRect(x - 2, y + 2, 2, body - 2); t.clearRect(x + w, y + 2, 3, body - 2); if (holding) { t.clearRect(x - 2, y + 2, 4, body); t.clearRect(x + w - 1, y + 2, 4, body); } }
  if (moving || pose === 'jump') t.clearRect(x - 2, hip - 1, w + 4, legs + 2);
  g.drawImage(tmp, 0, 0);
  const color = colors[skin] || '#8ac';
  // 3. kaki & sepatu bot
  const leg = (fx, lift, bend = 0) => { r(fx, hip - 1, 4, legs - lift - 2, ink); r(fx - 1 + bend, base - 4 - lift, 6, 4, boot); r(fx - 1 + bend, base - 4 - lift, 6, 1, bootL); };
  if (pose === 'jump') { leg(x + 1, 3, -1); leg(x + w - 5, 3, 1); }
  else if (moving) { const a = pose === 'run' ? 3 : 2, s = step % 2 ? 1 : -1; leg(x + 2 - s * a, step % 2 ? 2 : 0); leg(x + w - 6 + s * a, step % 2 ? 0 : 2); }
  else { for (const fx of [x + 2, x + w - 6]) { r(fx - 1, base - 4, 6, 4, boot); r(fx - 1, base - 4, 6, 1, bootL); } }
  // 4. lengan sesuai pose
  if (armsUp) {
    for (const [ax, dir] of [[x - 3, -1], [x + w - 1, 1]]) { r(ax + dir, y - 6, 4, 9, color); r(ax + dir, y - 9, 4, 3, tone); }
    if (pose === 'win') { const sx = x + w + 1, sy = y - 17; for (const [a, b, ww, hh] of [[3, 0, 1, 7], [0, 3, 7, 1], [1, 1, 5, 5]]) r(sx + a, sy + b, ww, hh, '#ffd23f'); r(sx + 3, sy + 3, 1, 1, '#fff6c0'); }
    if (pose === 'celebrate' && frame % 2) { r(x - 6, y - 14, 1, 3, '#ffe066'); r(x - 7, y - 13, 3, 1, '#ffe066'); r(x + w + 5, y - 12, 1, 3, '#7fe8ff'); r(x + w + 4, y - 11, 3, 1, '#7fe8ff'); }
  }
  if (pose === 'study') { // memegang buku nahwu ajaib di depan dada
    r(x - 2, y + 4, 4, 8, color); r(x + w - 2, y + 4, 4, 8, color);
    r(cx - 8, y + 8, 16, 10, '#6a34b0'); r(cx - 7, y + 9, 6, 8, '#fbe9c6'); r(cx + 1, y + 9, 6, 8, '#fbe9c6'); r(cx - 1, y + 8, 2, 10, '#3d1f7a');
    for (let i = 0; i < 3; i++) { r(cx - 6, y + 11 + i * 2, 4, 1, '#b9a07a'); r(cx + 2, y + 11 + i * 2, 4, 1, '#b9a07a'); }
    r(x - 1, y + 14, 3, 3, tone); r(x + w - 2, y + 14, 3, 3, tone);
    if (frame % 3 === 0) { r(cx + 8, y + 4, 1, 1, '#fff6c0'); r(cx - 10, y + 6, 1, 1, '#7fe8ff'); }
  }
  if (pose === 'think') {
    r(x - 2, y + 2, 4, body - 6, color); r(x - 2, y + body - 4, 3, 4, tone);
    r(x + w - 2, y + 2, 4, 6, color); r(cx + 1, head + 9, 4, 3, tone);
    const qx = x + w + 4, qy = head - 8; r(qx, qy, 9, 9, '#fffaf0'); r(qx + 3, qy + 2, 3, 1, ink); r(qx + 5, qy + 3, 1, 2, ink); r(qx + 4, qy + 5, 1, 1, ink); r(qx + 4, qy + 7, 1, 1, ink); r(qx - 2, qy + 9, 2, 2, '#fffaf0');
  }
  // 5. syal merah + tas selempang (kecuali aksesori tas/syal sudah dipakai)
  if (accessory !== 6 && !look.npc) { r(cx - 6, y, 13, 2, cape); r(cx - 6, y + 2, 13, 1, capeD); r(cx + 3, y + 2, 3, 4 + (moving ? 0 : 1), cape); r(cx + 3 + (moving ? 2 : 0), y + 5, 3, 2, capeD); r(cx - 4, y, 3, 1, capeL); }
  if (accessory !== 9 && !holding && !look.npc) { for (let i = 0; i < Math.min(w, 12); i++) r(x + i, y + 2 + i, 2, 1, '#8a5230'); r(x - 3, hip - 7, 7, 6, '#9b5a30'); r(x - 2, hip - 6, 5, 2, '#c47a40'); r(x, hip - 4, 2, 2, '#ffd23f'); }
  // 6. wajah lebih ekspresif
  const blink = pose === 'idle' && frame % 12 === 11;
  r(cx - 3, head + 4, 2, 3, tone); r(cx + 2, head + 4, 2, 3, tone);
  if (blink || pose === 'celebrate' || pose === 'win') { r(cx - 3, head + 5, 2, 1, ink); r(cx + 2, head + 5, 2, 1, ink); }
  else if (pose === 'study') { r(cx - 3, head + 6, 2, 1, ink); r(cx + 2, head + 6, 2, 1, ink); }
  else { r(cx - 3, head + 4, 2, 3, ink); r(cx + 2, head + 4, 2, 3, ink); r(cx - 3, head + 4, 1, 1, '#fff'); r(cx + 2, head + 4, 1, 1, '#fff'); }
  r(cx - 5, head + 7, 2, 1, '#f08a8a'); r(cx + 4, head + 7, 2, 1, '#f08a8a');
  r(cx - 1, head + 8, 3, 1, tone);
  if (pose === 'celebrate' || pose === 'win' || pose === 'jump') { r(cx - 1, head + 8, 3, 2, '#7a2a3a'); r(cx, head + 9, 1, 1, '#ff8fa0'); } else if (pose === 'think') r(cx, head + 8, 2, 1, '#915e53'); else r(cx - 1, head + 8, 3, 1, '#915e53');
  if (hasMagic) { const front = document.createElement('canvas'); front.width = canvas.width; front.height = canvas.height; const fg = front.getContext('2d'); drawMagicFront(fg, G, magic, frame); pxQuantize(front); g.drawImage(front, 0, 0); }
  shadeSprite(canvas); outlineSprite(canvas);
  if (hasMagic) drawMagicFx(g, G, magic, frame);
}
// Sistem lama memanggil drawEquipment(canvas, skin, gear, character, accessory, frame): sekarang menghasilkan karakter baru.
drawEquipment = function (canvas, skin, gear, character = 0, accessory = 0, frame = 0, pose = 'idle') { drawHero(canvas, { skin, gear, character, accessory }, pose, frame); };
function heroCanvas(look, pose = 'idle', cls = 'hero-sprite') {
  const c = document.createElement('canvas'); c.width = 72; c.height = 56; c.className = cls + ' pose-' + pose;
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Karakter ' + (characters[look.character || 0][0]) + ' · ' + heroPoseNames[pose]);
  let f = 0; const paint = () => { drawHero(c, look, pose, f); if (pose === 'idle' || pose === 'walk' || pose === 'run') drawLookEffects(c, look.skin, look.gear, look.character, (look.accessory || 0) < (typeof accessoryBaseCount !== 'undefined' ? accessoryBaseCount : 99) ? look.accessory : 0, f % 24); };
  paint();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { const speed = pose === 'run' ? 110 : pose === 'walk' ? 170 : 240; const t = setInterval(() => { if (!c.isConnected) return clearInterval(t); f++; paint(); }, speed); }
  return c;
}
