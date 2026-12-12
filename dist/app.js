'use strict';
/* NAHWUTOPIA — aplikasi utama.
   Akun, progres, materi guru, dan arena memakai API /api/arena (server.py lokal atau api/arena.py di Vercel).
   Tamu hanya dapat membuka Home (layar pembuka + masuk/daftar). Studio Guru hanya untuk akun di TEACHER_ACCOUNT_IDS. */
const $ = id => document.getElementById(id);
const appEl = $('app'), screen = $('screen'), modalRoot = $('modalRoot');
function heading(tag, s) { const h = document.createElement(tag); h.textContent = s; return h; }
function el(tag, cls = '', html = '') { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
function btn(label, action, cls = '') { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.className = cls === '' ? 'btn' : cls === 'gold' ? 'btn btn-gold' : cls; b.onclick = action; return b; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const isArabic = s => /[؀-ۿ]/.test(s);

// Gaya baru untuk aset lama: latar wilayah & landmark ikut palet senja + garis tepi.
landscape = drawRegionLandscape;
const baseDrawSite = drawSite; drawSite = s => { const c = baseDrawSite(s); outlineSprite(c); return c; };

// --- Data ---------------------------------------------------------------------
let worlds = [], lessons = [], bank = [];
let user = null, session = '', isTeacher = false, revision = 0, version = 0, saving = false;
let pos = 64, main = null, panel = null;
// Lapisan kompatibilitas untuk arena.js & explore.js lama (memakai dialog/show/panel/main).
const dialog = { get open() { return modalRoot.classList.contains('open'); }, set open(v) { }, close() { closeModal(true); }, showModal() { } };
function show(title) { panel = openModal(title, { icon: 'scroll' }); return panel; }
function message(s, bad = false) { toast((bad ? '⚠ ' : '') + s, bad); }

function portrait(i, gear = user.gear, character = user.character, accessory = user.accessory, pose = 'idle') { return heroCanvas({ skin: i, gear, character, accessory }, pose, 'look'); }
function heroSprite(look = user, pose = 'idle') { return heroCanvas({ ...look }, pose); }
function myPet(state = 'idle', size = 76, look = user) { return petCanvas(look.pet || 'dog', state, size, look.petSkin || 0); }
// --- Adegan otomatis: karakter berjalan sendiri, pet mengikuti di belakang (tanpa kontrol) ---
const autoScenes = new Set(); let autoLast = 0, autoRunning = false;
function autoScene(pairs, opts = {}) {
  const box = el('div', 'autoScene' + (opts.cls ? ' ' + opts.cls : '')); const bg = landscapeCanvas(opts.theme ?? 0); bg.className = 'bg'; box.append(bg);
  box._actors = pairs.map((p, k) => {
    const heroWrap = el('div', 'asHero'), petWrap = el('div', 'asPet');
    const poses = { idle: heroCanvas(p.look, 'idle'), walk: heroCanvas(p.look, 'walk'), run: heroCanvas(p.look, 'run') };
    Object.entries(poses).forEach(([k2, c]) => { c.hidden = k2 !== 'idle'; heroWrap.append(c); });
    const pet = hdPetCanvas(p.pet, 'idle', 50, p.skin || 0); petWrap.append(pet); box.append(petWrap, heroWrap);
    return { id: p.pet, heroWrap, petWrap, poses, cur: 'idle', pet, lastH: 0, petState: 'idle', x: null, petX: null, target: null, wait: .6 + k * .9, facing: 1, speed: 0, jumpT: -1, lane: k, n: pairs.length, calm: opts.calm };
  });
  autoScenes.add(box); if (!autoRunning) { autoRunning = true; autoLast = performance.now(); requestAnimationFrame(autoTick); }
  return box;
}
function autoTick(now) {
  const dt = Math.min(.05, (now - autoLast) / 1000); autoLast = now;
  for (const box of autoScenes) {
    if (!box.isConnected) { autoScenes.delete(box); continue; }
    const W = box.clientWidth; if (!W) continue;
    for (const a of box._actors) {
      const hw = a.heroWrap.offsetWidth || 144, hh = a.poses[a.cur].offsetHeight;
      if (hh && hh !== a.lastH) { a.lastH = hh; const sc = hh * .82 * .58 / hdBox(a.id).h; a.pet.style.width = Math.round(hdPets[a.id].w * sc) + 'px'; a.pet.style.height = Math.round(hdPets[a.id].h * sc) + 'px'; }
      const pw = a.pet.offsetWidth || 60;
      if (a.x == null) { a.x = W * (a.n > 1 ? .25 + .5 * a.lane / (a.n - 1) : .55); a.petX = a.x - hw * .5; }
      const min = hw * .5 + pw * .6, max = W - hw * .5 - pw * .6;
      if (a.target == null) { a.wait -= dt; if (a.wait <= 0 && max > min) { a.target = min + Math.random() * (max - min); a.speed = !a.calm && Math.random() < .35 ? 150 : 72; if (!a.calm && Math.random() < .22) a.jumpT = 0; } }
      let moving = false;
      if (a.target != null) { const d = a.target - a.x, st = Math.sign(d) * Math.min(Math.abs(d), a.speed * dt); a.x += st; if (st) { a.facing = Math.sign(st); moving = true; } if (Math.abs(d) < 1) { a.target = null; a.wait = (a.calm ? 2 : .8) + Math.random() * 2; } }
      let jy = 0; if (a.jumpT >= 0) { a.jumpT += dt; jy = Math.sin(Math.min(1, a.jumpT / .6) * Math.PI) * 36; if (a.jumpT > .6) a.jumpT = -1; }
      const pose = moving ? (a.speed > 100 ? 'run' : 'walk') : 'idle';
      if (pose !== a.cur) { a.poses[a.cur].hidden = true; a.poses[pose].hidden = false; a.cur = pose; }
      a.heroWrap.style.transform = `translate(${Math.round(a.x - hw / 2)}px,${-Math.round(jy)}px)`;
      a.heroWrap.classList.toggle('faceLeft', a.facing < 0);
      const behind = a.x - a.facing * (hw * .42 + pw * .32), prev = a.petX;
      a.petX += (behind - a.petX) * Math.min(1, dt * 3.4);
      const v = (a.petX - prev) / (dt || .016);
      const ps = a.jumpT > .12 ? 'jump' : Math.abs(v) > 105 ? 'run' : Math.abs(v) > 14 ? 'walk' : 'idle';
      if (ps !== a.petState) { a.petState = ps; a.pet.setState(ps); }
      a.petWrap.classList.toggle('faceLeft', (Math.abs(v) > 14 ? Math.sign(v) : a.facing) < 0);
      a.petWrap.style.transform = `translateX(${Math.round(a.petX - pw / 2)}px)`;
    }
  }
  if (autoScenes.size) requestAnimationFrame(autoTick); else autoRunning = false;
}
const rarityTag = k => `<span class="rarity r-${k}">${magicRarity[k][0]}</span>`;
const xp = () => user ? user.done.length * 50 + (user.arenaXP || 0) + (typeof vSideXP === 'function' ? vSideXP() : 0) : 0;
function wardrobeGroups() {
  return [
    { key: 'character', title: 'Karakter', names: characters.map(c => c[0]), needs: characters.map(() => 0) },
    { key: 'skin', title: 'Outfit', names: outfits, needs: gates },
    { key: 'gear', title: 'Benda genggam', names: items.map(i => i[0]), needs: itemGates },
    { key: 'accessory', title: 'Aksesori', names: accessories, needs: accessoryGates }
  ];
}
function status(i) { return user.steps[i] ? 'Lanjut · soal ' + (user.steps[i] + 1) + '/' + bank[i].length : user.done.includes(i) ? '✓ Selesai · ulangi' : bank[i].length + ' soal · 50 XP'; }
const worldOf = id => worlds.findIndex(w => w.quests.some(q => q.id === id));
const worldDone = w => worlds[w].quests.filter(q => user.done.includes(q.id)).length;
function nextQuestId() { const s = Object.keys(user.steps).map(Number).find(i => user.steps[i] > 0 && lessons[i]); return s ?? lessons.findIndex((a, i) => a && !user.done.includes(i)); }
function nextReward() { const n = user.done.length; let best = null; for (const g of wardrobeGroups()) g.needs.forEach((need, i) => { if (need > n && (!best || need < best.need)) best = { need, name: g.names[i], key: g.key, i }; }); return best; }
function landscapeCanvas(theme) { const c = document.createElement('canvas'); c.width = 480; c.height = 128; drawRegionLandscape(theme, c); return c; }


// --- Akun ---------------------------------------------------------------------
const sessionKey = 'nahwuquest-session-v4';
async function requestAccount(action, fields = {}) {
  const sentSession = session;
  const response = await fetch(window.NAHWU_ARENA_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ service: 'account', action, session, ...fields }), signal: AbortSignal.timeout(20000) });
  if (!response.headers.get('content-type')?.includes('application/json')) throw Error('API akun belum terhubung. Periksa konfigurasi deployment.');
  const result = await response.json();
  if (result.expired && session === sentSession) clearSession();
  if (!response.ok || result.error) throw Error(result.error || 'Server belum tersedia.');
  return result;
}
function setCatalog(data) {
  worlds = data.worlds.map((w, k) => ({ ...w, visual: w.visual ?? k % 6 })); version = data.version;
  lessons = []; bank = [];
  for (const w of worlds) for (const q of w.quests) { lessons[q.id] = q.lesson; bank[q.id] = q.questions; }
  if (user) {
    user.world = Math.max(0, worlds.findIndex(w => w.key === user.worldKey)); user.worldKey = worlds[user.world]?.key ?? null;
    for (const [id, n] of Object.entries(user.steps)) if (!bank[id] || n >= bank[id].length) delete user.steps[id];
  }
  if (typeof vLessonQuests === 'function') vLessonQuests();
}
function clearSession() {
  session = ''; user = null; isTeacher = false; if (typeof vReset === 'function') vReset();
  try { localStorage.removeItem(sessionKey); sessionStorage.removeItem(sessionKey); } catch { }
  closeModal(true); if (location.hash && location.hash !== '#home') location.hash = 'home'; else render();
}
function accept(data) {
  session = data.session; user = data.profile; isTeacher = !!data.teacher; revision = data.revision;
  user.pet ||= 'dog'; user.petSkin ||= 0; user.adventure ||= { quests: {}, prog: {}, got: {} };
  if (typeof vReset === 'function') vReset();
  setCatalog(data); pos = 64; render();
}
// Simpan perubahan profil secara berurutan (kuis, ruang ganti, quest dunia tidak saling menimpa).
let saveChain = Promise.resolve(true);
function save(change) {
  const run = async () => {
    if (!user) return false; saving = true;
    try {
      const owner = session, fresh = JSON.parse(JSON.stringify(user)); change(fresh); fresh.worldKey = worlds[fresh.world]?.key ?? null;
      const result = await requestAccount('save', { profile: fresh, revision, version });
      if (session !== owner) return false;
      revision = result.revision; Object.assign(user, fresh); return true;
    } catch (err) { message(err.message, true); return false; } finally { saving = false; }
  };
  return saveChain = saveChain.then(run, run);
}
async function logout() { try { await requestAccount('logout'); } catch (err) { } clearSession(); toast('Kamu sudah keluar. Sampai jumpa!'); }
async function boot() {
  try {
    session = sessionStorage.getItem(sessionKey) || localStorage.getItem(sessionKey) || '';
    if (session) { screen.innerHTML = '<div class="wrap"><p class="loading">Memuat progres…</p></div>'; accept(await requestAccount('resume')); }
    else render();
  } catch (err) { session = ''; render(); message(err.message, true); }
}

// --- Navigasi -----------------------------------------------------------------
const menu = [['home', 'Home', 'home'], ['map', 'Atlas', 'map'], ['jurnal', 'Quest', 'scroll'], ['karakter', 'Karakter', 'shirt'], ['global', 'Peringkat', 'trophy'], ['arena', 'Lobi', 'people'], ['studio', 'Studio Guru', 'book']];
const tabs = [['home', 'Home', 'home'], ['map', 'Atlas', 'map'], ['jurnal', 'Quest', 'scroll'], ['karakter', 'Karakter', 'shirt'], ['arena', 'Lobi', 'people'], ['studio', 'Studio', 'book']];
function route() { const [name, arg] = location.hash.slice(1).split('-'); return { name: name || 'home', arg: arg != null && arg !== '' ? Number(arg) : null }; }
function go(hash) { if (location.hash === '#' + hash) render(); else location.hash = hash; }
const activeOf = (k, a) => k === a || (['kota', 'pulau'].includes(a) && k === 'map');
const allowedMenu = k => k !== 'studio' || isTeacher;
function chrome(active) {
  const top = $('topbar'), nav = $('tabbar'), loggedIn = !!user;
  top.innerHTML = ''; const wrap = el('div', 'wrap');
  const brand = el('button', 'brand'); brand.setAttribute('aria-label', 'NAHWUTOPIA · Home'); brand.append(titleCanvas('NAHWUTOPIA', 16)); brand.onclick = () => go('home');
  wrap.append(brand);
  if (loggedIn) {
    const nv = el('nav', 'mainnav'); nv.setAttribute('aria-label', 'Menu utama');
    for (const [k, label, icon] of menu) { if (!allowedMenu(k)) continue; const b = el('button'); b.append(pxIcon(icon, 2), label); b.onclick = () => go(k); if (activeOf(k, active)) b.setAttribute('aria-current', 'page'); nv.append(b); }
    const chip = el('button', 'playerchip'); chip.onclick = () => go('karakter'); chip.setAttribute('aria-label', 'Profil ' + user.name);
    const face = el('span', 'face'); face.append(portrait(user.skin));
    const info = el('div'); info.innerHTML = `<strong>${esc(user.name)}</strong><small></small>`; info.querySelector('small').append(pxIcon('coin', 1.4), xp() + ' XP · ' + (user.arenaRank || 'Perunggu'));
    chip.append(face, info); wrap.append(nv, chip);
  } else { const r = el('div'); r.style.marginLeft = 'auto'; r.append(btn('Masuk', () => document.getElementById('authPanel')?.scrollIntoView({ behavior: 'smooth' }), 'btn btn-parch btn-sm')); wrap.append(r); }
  top.append(wrap);
  nav.innerHTML = ''; nav.hidden = !loggedIn;
  if (loggedIn) for (const [k, label, icon] of tabs) { if (!allowedMenu(k)) continue; const b = el('button'); b.append(pxIcon(icon, 2), label); b.onclick = () => go(k); if (activeOf(k, active) || (active === 'global' && k === 'arena')) b.setAttribute('aria-current', 'page'); nav.append(b); }
}
function footer() { const f = el('footer', 'foot'); f.innerHTML = '<div class="wrap"><span>NAHWUTOPIA · Atlas Nahwu</span><span>Petualangan bahasa Arab</span></div>'; return f; }
const views = { home: () => user ? home : landing, map: () => vAtlasView, kota: () => (w) => villageView(w, null, 'world'), pulau: () => (w, k) => villageView(w, k, 'isle-' + (Number.isInteger(k) ? k : 0)), studio: () => studioView, jurnal: () => journal, karakter: () => wardrobe, global: () => globalView, arena: () => arenaPage };
function render() {
  activeTrail?.destroy(); if (typeof stopArena === 'function') stopArena(); closeModal(true);
  const r = route();
  // Tamu hanya boleh membuka Home. Studio Guru hanya untuk akun guru.
  let v = views[r.name] ? r.name : 'home';
  if (!user || (v === 'studio' && !isTeacher)) v = 'home';
  if (v !== r.name && location.hash && location.hash !== '#' + v) { history.replaceState(null, '', '#' + v); }
  chrome(v); screen.replaceChildren();
  const w = el('div', 'wrap'); screen.append(w); main = w; views[v]()(w, r.arg); screen.append(footer());
  appEl.scrollTop = 0; window.scrollTo(0, 0);
}
function secHead(eyebrow, title, extra = '', tag = 'h1') { return el('div', 'secHead', `<div><span class="eyebrow">${eyebrow}</span><${tag}>${title}</${tag}>${extra}</div>`); }

// --- 1. Layar pembuka -------------------------------------------------------------
function landing(w) {
  const op = el('section', 'opening');
  const scene = document.createElement('canvas'); scene.className = 'scene';
  let frame = 0; const paint = () => { const portraitMode = op.clientWidth < op.clientHeight * .8; drawOpeningScene(scene, portraitMode ? 225 : 400, portraitMode ? 400 : 225, frame); };
  const path = el('div', 'dragonPath'); const dg = dragon(180); dg.style.animationDelay = '-9s'; path.append(dg);
  const tb = el('div', 'titleBlock');
  const crown = el('div', 'crownMark'); crown.append(pxIcon('crown', 6));
  tb.append(crown, titleCanvas('NAHWUTOPIA', 16));
  tb.insertAdjacentHTML('beforeend', '<p class="tagline">BELAJAR • JELAJAHI • MENANG</p><p class="sub">Atlas Nahwu — petualangan bahasa Arab</p>');
  const ctas = el('div', 'ctas');
  ctas.append(btn('▶ Mulai petualangan', () => { drawAuth(true); $('authPanel').scrollIntoView({ behavior: 'smooth' }); }, 'btn btn-gold btn-lg'), btn('Masuk', () => { drawAuth(false); $('authPanel').scrollIntoView({ behavior: 'smooth' }); }, 'btn btn-green btn-lg'));
  tb.append(ctas);
  const cast = el('div', 'cast');
  const sp = el('div', 'speech'); sp.textContent = 'Guk! Aku Qithmir. Ayo mulai dari Desa Alif!';
  cast.append(sp, petCanvas('dog', 'idle', 110), heroSprite({ skin: 0, gear: 1, character: 0, accessory: 0 }));
  op.append(scene, path, tb, cast); screen.insertBefore(op, w);
  requestAnimationFrame(paint);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { const t = setInterval(() => { if (!scene.isConnected) return clearInterval(t); frame++; paint(); }, 220); }
  new ResizeObserver(paint).observe(op);

  w.append(secHead('Dunia NAHWUTOPIA', 'Masuk untuk mulai berpetualang', '<p>Pulau melayang, NPC guru, materi nahwu, dan balapan bersama teman.</p>', 'h2'));
  const two = el('div', 'grid2');
  const auth = el('section', 'parchment'); auth.id = 'authPanel';
  function drawAuth(reg) {
    auth.innerHTML = `<span class="eyebrow">${reg ? 'Petualang baru' : 'Selamat datang kembali'}</span><h2>${reg ? 'Buat akun' : 'Masuk bermain'}</h2><p class="muted">${reg ? 'Simpan progres dan lanjutkan dari perangkat mana pun.' : 'Masuk untuk membuka atlas, quest, ruang ganti, dan lobi.'}</p>`;
    const sw = el('div', 'switcher'); [['Masuk', false], ['Daftar akun', true]].forEach(([l, v]) => { const b = el('button'); b.type = 'button'; b.textContent = l; b.onclick = () => drawAuth(v); b.setAttribute('aria-pressed', v === reg); sw.append(b); });
    const f = el('form'), field = (label, attrs) => { const l = el('label', 'field'); l.innerHTML = `<span>${label}</span>`; const i = document.createElement('input'); Object.assign(i, attrs); l.append(i); f.append(l); return i; };
    const login = field('Nama pengguna', { required: true, maxLength: 48, autocomplete: 'username' });
    const pass = field('Kata sandi', { type: 'password', required: true, minLength: reg ? 8 : 1, maxLength: 128, autocomplete: reg ? 'new-password' : 'current-password' });
    let name, select, profiles = [];
    if (reg) {
      name = field('Nama karakter', { required: true, maxLength: 24, autocomplete: 'nickname' });
      try {
        profiles = Object.keys(localStorage).filter(k => k.startsWith('nahwuquest-player-v3:')).map(k => JSON.parse(localStorage.getItem(k))).filter(p => p?.name);
        if (!profiles.length) { const p = JSON.parse(localStorage.getItem('nahwuquest-atlas-v2') || localStorage.getItem('nahwuquest-v1') || 'null'); if (p) profiles.push({ ...p, name: p.name || 'Petualang lama' }); }
      } catch { }
      if (profiles.length) { const l = el('label', 'field'); l.innerHTML = '<span>Progres awal</span>'; select = document.createElement('select'); select.add(new Option('Mulai dari awal', '')); profiles.forEach((p, i) => select.add(new Option('Impor profil lokal · ' + p.name, i))); select.onchange = () => { if (select.value !== '') name.value = profiles[select.value].name; }; l.append(select); f.append(l); }
    }
    const rl = el('label', 'check'), remember = document.createElement('input'); remember.type = 'checkbox'; rl.append(remember, ' Tetap masuk di perangkat ini'); f.append(rl);
    const st = el('p', 'formStatus'); st.setAttribute('role', 'status');
    const sb = btn(reg ? 'Daftar dan bermain' : 'Masuk', null, 'btn btn-gold btn-block'); sb.type = 'submit'; f.append(sb, st);
    f.onsubmit = async e => {
      e.preventDefault(); sb.disabled = true; st.textContent = reg ? 'Membuat akun…' : 'Memeriksa akun…';
      try {
        const profile = reg ? { ...(select && select.value !== '' ? profiles[select.value] : {}), name: name.value } : undefined;
        const data = await requestAccount(reg ? 'register' : 'login', { login: login.value, password: pass.value, profile });
        try { sessionStorage.setItem(sessionKey, data.session); if (remember.checked) localStorage.setItem(sessionKey, data.session); else localStorage.removeItem(sessionKey); } catch { }
        if (location.hash && location.hash !== '#home') history.replaceState(null, '', '#home');
        accept(data); toast('Selamat datang, ' + user.name + '!');
      } catch (err) { st.textContent = err.message; } finally { sb.disabled = false; }
    };
    auth.append(sw, f);
  }
  drawAuth(false);
  const side = el('section', 'wood');
  side.innerHTML = '<span class="eyebrow">Cara bermain</span><h2>Belajar sambil berpetualang</h2>';
  for (const [icon, t, d] of [['map', 'Jelajahi pulau melayang', 'Berjalan, melompati rintangan, dan ambil quest di setiap lokasi wilayah.'], ['book', 'Buka buku nahwu ajaib', 'Baca materi singkat, lalu jawab soal pilihan ganda dengan pembahasan.'], ['chest', 'Kumpulkan harta', 'Setiap quest yang tuntas membuka outfit, benda, dan aksesori baru.'], ['people', 'Balapan bersama', 'Lomba Sprint I‘rāb atau Reli Susun Kalimat dengan 2–4 teman.']]) {
    const f = el('div', 'feature'); f.append(pxIcon(icon, 3.4)); f.insertAdjacentHTML('beforeend', `<div><h3>${t}</h3><p>${d}</p></div>`); side.append(f);
  }
  two.append(auth, side); w.append(two);
}

// --- 2. Dashboard -----------------------------------------------------------------
function heroStage(look = user, theme = user.world) {
  const st = el('div', 'stage'); const bg = landscapeCanvas(worlds[theme]?.visual ?? 0); bg.className = 'bg';
  st.append(bg, heroSprite(look), myPet('idle', 110, look)); return st;
}
function home(w) {
  const dash = el('div', 'dash');
  const card = el('section', 'parchment heroCard');
  card.append(heroStage());
  card.insertAdjacentHTML('beforeend', `<span class="eyebrow">${esc(characters[user.character][1])}</span><h2>${esc(user.name)}</h2>`);
  card.append(rankBadge(user.arenaRank));
  const total = lessons.filter(Boolean).length;
  const sr = el('div', 'statRow');
  [['coin', xp(), 'XP'], ['scroll', user.done.filter(i => lessons[i]).length + '/' + total, 'Quest'], ['crystal', user.arenaRP || 0, 'RP']].forEach(([ic, v, l]) => { const s = el('div', 'stat'); const b = el('b'); b.append(pxIcon(ic, 1.6), String(v)); s.append(b, heading('small', l)); sr.append(s); });
  card.append(sr);
  const nr = nextReward();
  if (nr) {
    const box = el('div', 'nextReward'); box.append(portrait(nr.key === 'skin' ? nr.i : user.skin, nr.key === 'gear' ? nr.i : user.gear, user.character, nr.key === 'accessory' ? nr.i : user.accessory));
    const d = el('div'); d.innerHTML = `<small>Harta berikutnya</small><strong>${esc(nr.name)}</strong><div class="meter" style="margin:6px 0 4px"><i style="width:${user.done.length / nr.need * 100}%"></i></div><small>${user.done.length} / ${nr.need} quest</small>`;
    box.append(d); card.append(box);
  }
  const acts = el('div'); acts.style.marginTop = '16px';
  acts.append(btn('Atur penampilan', () => go('karakter'), 'btn btn-blue btn-sm'), btn('Keluar akun', logout, 'btn btn-parch btn-sm')); if (isTeacher) acts.append(btn('Buka Studio Guru', () => go('studio'), 'btn btn-gold btn-sm'));
  card.append(acts);

  const right = el('div');
  const id = nextQuestId(), wk = worldOf(id), wv = worlds[wk];
  const cont = el('section', 'parchment continue');
  if (id < 0 || !wv) { cont.innerHTML = `<div><span class="eyebrow">Quest</span><h2>${worlds.some(m => m.quests.length) ? 'Semua quest selesai!' : 'Belum ada quest'}</h2><p class="muted">${worlds.some(m => m.quests.length) ? 'Ulangi latihan lewat Jurnal atau jelajahi pulau.' : 'Guru belum menambahkan materi.'}</p></div>`; cont.append(btn('Atlas pulau', () => go('map'), 'btn btn-blue')); right.append(cont); }
  else {
  const venue = venueBanner(wv.visual, wv.quests.findIndex(q => q.id === id)).querySelector('canvas'); venue.className = 'venue';
  const body = el('div');
  body.innerHTML = `<span class="eyebrow">Lanjutkan quest</span><h2>${esc(lessons[id][0])}</h2><p class="muted">${esc(wv.title)} · ${esc(status(id))}</p>`;
  body.append(btn('▶ Buka quest', () => openLesson(id), 'btn btn-gold'), btn('Ke pulau ini', () => go('pulau-' + wk), 'btn btn-blue'));
  cont.append(venue, body); right.append(cont); }
  const sh = secHead(worlds.length + ' wilayah', 'Pulau-pulau Atlas', '', 'h2'); sh.append(btn('Atlas pulau →', () => go('map'), 'btn btn-parch btn-sm')); right.append(sh);
  const list = el('div', 'regionList');
  worlds.forEach((m, k) => {
    const t = el('button', 'regionTile'); t.onclick = () => go('pulau-' + k);
    const d = worldDone(k), n = m.quests.length;
    const rt = el('div', 'rt'); rt.innerHTML = `<h3>${esc(m.title)}</h3><small>${esc(m.theme)}</small><div class="meter green"><i style="width:${n ? d / n * 100 : 0}%"></i></div><div class="row"><span>${d}/${n} quest</span><span>${d === n && n ? '★ Tuntas' : k === user.world ? '● Di sini' : k === worlds.length - 1 ? '♜ Menara akhir' : ''}</span></div>`;
    t.append(landscapeCanvas(m.visual), rt); list.append(t);
  });
  right.append(list); dash.append(card, right); w.append(dash);
}

// --- 5. Materi & soal --------------------------------------------------------------------
let modalOnClose = null;
function openModal(title, opts = {}) {
  dialog.open = true;
  const m = el('div', 'modal parchment'); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', title);
  const rib = el('div', 'ribbon'); rib.append(pxIcon(opts.icon || 'book', 2.6), heading('h2', title));
  const x = el('button', 'close'); x.textContent = '×'; x.setAttribute('aria-label', 'Tutup'); x.onclick = () => closeModal(); rib.append(x);
  const content = el('div', 'content'); m.append(rib, content);
  modalRoot.replaceChildren(m); modalRoot.classList.add('open'); modalRoot.onclick = e => { if (e.target === modalRoot) closeModal(); };
  setTimeout(() => x.focus(), 30); return content;
}
function closeModal(silent) { if (!modalRoot.classList.contains('open')) return; modalRoot.classList.remove('open'); modalRoot.replaceChildren(); dialog.open = false; if (!silent && modalOnClose) { const f = modalOnClose; modalOnClose = null; f(); } }
function questScene(i) { const w = worlds[worldOf(i)]; const c = venueBanner(w.visual, w.quests.findIndex(q => q.id === i)).querySelector('canvas'); c.className = 'venue'; return c; }
function buddyTip(html, state = 'happy') { const tip = el('div', 'tip'); tip.append(myPet(state, 74)); tip.insertAdjacentHTML('beforeend', `<div class="speech">${html}</div>`); return tip; }
function openLesson(i) {
  const a = lessons[i], p = openModal(a[0]), w = worlds[worldOf(i)];
  p.append(questScene(i));
  p.insertAdjacentHTML('beforeend', `<span class="eyebrow">${esc(w.title)} · Buku nahwu</span>`);
  if (a[1] || a[2]) p.insertAdjacentHTML('beforeend', `<div class="example"><b class="ar" lang="ar">${esc(a[1])}</b><span>${esc(a[2])}</span></div>`);
  if (a[3]) p.insertAdjacentHTML('beforeend', `<h3>Cara membacanya</h3><p>${esc(a[3])}</p>`);
  if (a[4]) p.append(buddyTip(`<strong>Perhatikan!</strong> ${esc(a[4])}`));
  const act = el('div', 'actions');
  act.append(btn(user.steps[i] ? '▶ Lanjut ke soal ' + (user.steps[i] + 1) : '▶ Mulai latihan · ' + bank[i].length + ' soal', () => quiz(i), 'btn btn-gold btn-lg'));
  p.append(act);
}
function quiz(i) {
  const n = user.steps[i] || 0, [q, correct, ...rest] = bank[i][n], p = openModal(lessons[i][0], { icon: 'scroll' });
  const pips = el('div', 'pips'); for (let s = 0; s < bank[i].length; s++) pips.append(el('i', s < n ? 'done' : s === n ? 'now' : ''));
  p.insertAdjacentHTML('beforeend', `<span class="eyebrow">Soal ${n + 1} / ${bank[i].length}</span>`); p.append(pips);
  p.insertAdjacentHTML('beforeend', `<p class="qText">${q.split(/([؀-ۿ][؀-ۿ\sً-ْ…]*[؀-ۿً-ْ])/).map((s, k) => k % 2 ? `<span class="ar" lang="ar">${esc(s)}</span>` : esc(s)).join('')}</p>`);
  const opts = [correct, ...rest.slice(0, 2)];
  for (let j = 2; j > 0; j--) { const k = Math.floor(Math.random() * (j + 1)); [opts[j], opts[k]] = [opts[k], opts[j]]; }
  const box = el('div', 'answers'), note = el('div'); note.setAttribute('role', 'status');
  opts.forEach((x, j) => {
    const b = el('button', 'answer'); b.type = 'button';
    b.innerHTML = `<span class="key">${'ABC'[j]}</span><span class="txt${isArabic(x) ? ' ar' : ''}"${isArabic(x) ? ' lang="ar"' : ''}>${esc(x)}</span>`;
    b.onclick = async () => {
      if (x !== correct) { b.disabled = true; b.classList.add('wrong'); note.innerHTML = `<div class="feedback no"><span>✗</span><div><strong>Belum tepat</strong>${esc(rest[2])} Coba lagi.</div></div>`; return; }
      b.classList.add('right'); box.querySelectorAll('.answer').forEach(o => o.disabled = true);
      const before = user.done.length;
      const ok = await save(p => { if ((p.steps[i] || 0) !== n) return; if (n + 1 < bank[i].length) p.steps[i] = n + 1; else { delete p.steps[i]; if (!p.done.includes(i)) p.done.push(i); } });
      if (!ok) { b.classList.remove('right'); box.querySelectorAll('.answer').forEach(o => { if (!o.classList.contains('wrong')) o.disabled = false; }); note.innerHTML = '<div class="feedback no"><span>!</span><div><strong>Belum tersimpan</strong>Periksa koneksi, lalu pilih jawabanmu lagi.</div></div>'; return; }
      note.innerHTML = `<div class="feedback ok"><span>✓</span><div><strong>Benar!</strong>${esc(rest[2])}</div></div>`;
      const act = el('div', 'actions'); act.append(btn(n + 1 < bank[i].length ? 'Soal berikutnya →' : 'Buka peti harta →', () => n + 1 < bank[i].length ? quiz(i) : result(i, user.done.length > before), 'btn btn-gold btn-lg'));
      note.append(act); chrome(route().name); if (typeof vSyncLessons === 'function') vSyncLessons();
    };
    box.append(b);
  });
  const tip = buddyTip('Baca kata kuncinya pelan-pelan. Kalau salah, pembahasan muncul dan kamu bisa mencoba lagi.', 'idle'); p.append(box, note, tip);
  const tipPet = tip.querySelector('canvas'), tipText = tip.querySelector('.speech');
  box.addEventListener('click', e => { const b = e.target.closest('.answer'); if (!b) return; setTimeout(() => { if (b.classList.contains('right')) { tipPet.setState('cheer', 2600); tipText.textContent = 'Hebat! Jawabanmu tepat!'; } else if (b.classList.contains('wrong')) { tipPet.setState('sad', 2200); tipText.textContent = 'Tidak apa-apa, baca pembahasannya lalu coba lagi ya.'; } }, 0); });
}

// --- 6. Hadiah --------------------------------------------------------------------------
function result(i, fresh) {
  const p = openModal('Quest selesai!', { icon: 'trophy' }); modalOnClose = () => render();
  const r = el('div', 'reward');
  const burst = el('div', 'burst'); burst.append(pxIcon('chest', 11)); r.append(burst);
  r.insertAdjacentHTML('beforeend', `<div><span class="eyebrow">${esc(lessons[i][0])} · ${bank[i].length} soal selesai</span></div>`);
  const xpLine = el('div', 'xp'); xpLine.append(pxIcon('coin', 4), fresh ? '+50 XP' : 'ULANG'); r.append(xpLine);
  const cel = el('div'); cel.style.cssText = 'display:flex;justify-content:center;align-items:flex-end'; const hs = heroSprite(user, 'win'); hs.style.cssText = 'width:180px;height:140px'; cel.append(hs, myPet('cheer', 84)); r.append(cel);
  r.insertAdjacentHTML('beforeend', `<p class="muted">Total XP: ${xp()} · ${user.done.length} quest tuntas</p>`);
  const rewards = fresh ? wardrobeGroups().flatMap(g => g.names.map((name, k) => ({ name, k, key: g.key, title: g.title })).filter(o => g.needs[o.k] === user.done.length)) : [];
  if (rewards.length) {
    r.insertAdjacentHTML('beforeend', '<h3>Harta baru di ruang ganti</h3>');
    const grid = el('div', 'unlocks');
    rewards.forEach((o, n) => { const u = el('div', 'unlock'); u.style.animationDelay = n * .12 + 's'; const look = { ...user, [o.key]: o.k }; u.append(portrait(look.skin, look.gear, look.character, look.accessory)); u.insertAdjacentHTML('beforeend', `<strong>${esc(o.name)}</strong><small>${esc(o.title)}</small>`); grid.append(u); });
    r.append(grid);
  }
  const act = el('div', 'actions'); act.style.justifyContent = 'center';
  if (rewards.length) act.append(btn('Lihat harta', () => { modalOnClose = null; closeModal(); go('karakter'); }, 'btn btn-blue'));
  act.append(btn('Kembali', () => closeModal(), 'btn btn-gold')); r.append(act); p.append(r);
}

// --- 7. Jurnal --------------------------------------------------------------------------
function journal(w) {
  const d = user.done;
  const jh = secHead('Jurnal petualang', 'Quest &amp; Achievement'); const jc = el('div', 'cheerPair'); jc.append(heroSprite(user, 'celebrate'), myPet('cheer', 70)); jh.append(jc); w.append(jh);
  const stats = [['Langkah Pertama', d.length, 1, 'quest', 'flag'], ['Penjelajah Atlas', worlds.filter(m => m.quests.length && m.quests.every(q => d.includes(q.id))).length, worlds.length, 'wilayah tuntas', 'map'], ['Kolektor Skin', gates.filter(g => g <= d.length).length, gates.length, 'skin', 'shirt'], ['Ahli Nahwu', d.filter(id => lessons[id]).length, lessons.filter(Boolean).length, 'quest', 'crown']];
  const g = el('div', 'achievements');
  for (const [name, n, max, unit, icon] of stats) {
    const got = max > 0 && n >= max, a = el('div', 'stone achv' + (got ? ' got' : ''));
    const seal = el('div', 'seal'); seal.append(pxIcon(icon, 4.4)); a.append(seal);
    a.insertAdjacentHTML('beforeend', `<h3>${got ? '★ ' : ''}${esc(name)}</h3><div class="meter"><i style="width:${Math.min(1, n / max) * 100}%"></i></div><small>${Math.min(n, max)} / ${max} ${unit}</small>`); g.append(a);
  }
  w.append(g, secHead('Semua pulau', 'Daftar quest', '', 'h2'));
  worlds.forEach((m, k) => {
    const sec = el('section', 'journalWorld'); const h = heading('h3', m.title); h.className = 'wtitle'; h.prepend(pxIcon(worldDone(k) === m.quests.length ? 'star' : 'flag', 2.2));
    h.insertAdjacentHTML('beforeend', `<span class="tag" style="margin-left:auto">${worldDone(k)}/${m.quests.length}</span>`); sec.append(h);
    const row = el('div', 'grid3');
    m.quests.forEach((q, j) => { const c = el('button', 'questCard'); c.onclick = () => openLesson(q.id); const done = d.includes(q.id);
      c.innerHTML = `<span class="top"><span class="tag ${done ? 'tag-ok' : ''}">POS ${j + 1}</span>${done ? '<span class="tag tag-gold">★★★</span>' : ''}</span><h3>${esc(q.lesson[0])}</h3><span class="ar" lang="ar">${esc(q.lesson[1])}</span><small>${esc(status(q.id))}</small>`; row.append(c); });
    sec.append(row); w.append(sec);
  });
}

// --- 8. Karakter, perlengkapan ajaib & pendamping ------------------------------------
function lookGroups() {
  return wardrobeGroups().map(g => ({ ...g, get: d => d[g.key], set: (d, i) => { d[g.key] = i; }, look: (d, i) => g.key === 'character' ? { skin: 0, gear: 0, character: i, accessory: 0 } : { ...d, [g.key]: i }, sub: g.key === 'character' ? i => characters[i][1] : null, rarity: g.key === 'accessory' ? accessoryRarity : () => null }));
}
function wardrobe(w) {
  w.append(secHead('Profil petualang', 'Karakter &amp; Ruang Ganti', '<p>Coba apa saja sebelum dipakai. Hanya satu aksesori yang bisa dipakai sekaligus; barang terkunci terbuka seiring quest.</p>'));
  const old = lookGroups(), count = user.done.length;
  const draft = { character: user.character, skin: user.skin, gear: user.gear, accessory: user.accessory, pet: user.pet, petSkin: user.petSkin };
  const lay = el('div', 'fitting'), prev = el('section', 'parchment fittingPreview'), gal = el('section', 'parchment');
  const tabsEl = el('div', 'fittingTabs'), subTabs = el('div', 'fittingTabs sub'), grid = el('div', 'lookGrid');
  let mode = 'old', current = old[1];
  const apply = btn('Simpan kombinasi', async () => { apply.disabled = true; const snap = JSON.parse(JSON.stringify(draft)); if (await save(p => Object.assign(p, snap))) { toast('Penampilan dan pendamping tersimpan.'); chrome('karakter'); } refresh(); }, 'btn btn-gold btn-block');
  const lockedNeed = () => Math.max(...old.map(g => g.needs[g.get(draft)]), petList[petIndex(draft.pet)][4]);
  function refresh() {
    prev.replaceChildren(autoScene([{ look: { ...draft }, pet: draft.pet, skin: draft.petSkin, size: 70 }], { theme: worlds[user.world]?.visual ?? 0, calm: true, cls: 'stageScene' }));
    const req = lockedNeed();
    prev.insertAdjacentHTML('beforeend', `<span class="eyebrow">${esc(characters[draft.character][1])}</span><h2>${esc(user.name)}</h2><p class="muted" aria-live="polite">${esc([outfits[draft.skin], items[draft.gear][0], accessories[draft.accessory]].join(' · '))}${req > count ? ' — <b>Sedang dicoba.</b> Terbuka setelah ' + req + ' quest (' + count + '/' + req + ').' : ''}</p>`);
    prev.append(rankBadge(user.arenaRank)); prev.insertAdjacentHTML('beforeend', `<p class="muted" style="margin-top:10px">${user.arenaRP || 0} RP · ID akun <code class="acctId">${esc(user.id)}</code></p>`);
    apply.disabled = req > count; prev.append(apply);
    const pm = petList[petIndex(draft.pet)];
    const bud = el('div', 'buddyCard'); bud.append(myPet('idle', 74, draft)); bud.insertAdjacentHTML('beforeend', `<div><strong>${esc(pm[1])}</strong> ${rarityTag(pm[5])}<br><small class="muted">${esc(pm[2])} · ${esc(pm[3])}</small></div>`); prev.append(bud);
    const form = el('form'); form.style.marginTop = '16px'; form.innerHTML = `<label class="field"><span>Nama karakter</span><input value="${esc(user.name)}" maxlength="24" required></label>`;
    const sb = btn('Simpan nama', null, 'btn btn-blue btn-sm'); sb.type = 'submit'; form.append(sb);
    form.onsubmit = async e => { e.preventDefault(); const nm = form.querySelector('input').value.trim(); if (!nm) return; if (await save(p => { p.name = nm; })) { toast('Nama karakter berhasil disimpan.'); chrome('karakter'); refresh(); } };
    prev.append(form);
  }
  function card(label, sub, need, rarity, pressed, canvas, onPick) {
    const t = el('button', 'lookCard' + (need > count ? ' locked' : '') + (rarity ? ' r-' + rarity : ''));
    t.append(canvas); t.insertAdjacentHTML('beforeend', `<strong>${esc(label)}</strong>${rarity && rarity !== 'biasa' ? rarityTag(rarity) : ''}<small>${need > count ? '🔒 ' + need + ' quest · bisa dicoba' : esc(sub || 'Tersedia')}</small>`);
    t.setAttribute('aria-pressed', pressed); t.onclick = () => { onPick(); [...grid.children].forEach(b => b.setAttribute('aria-pressed', b === t)); refresh(); }; return t;
  }
  function draw() {
    refresh(); grid.replaceChildren(); subTabs.replaceChildren(); subTabs.hidden = true;
    [...tabsEl.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === (mode === 'old' ? current.key : mode)));
    if (mode === 'old') current.names.forEach((label, i) => grid.append(card(label, current.sub?.(i), current.needs[i], current.rarity(i), i === current.get(draft), portrait(...(l => [l.skin, l.gear, l.character, l.accessory])(current.look(draft, i))), () => current.set(draft, i))));
    if (mode === 'pet') {
      subTabs.hidden = !petSkins[draft.pet];
      if (petSkins[draft.pet]) { subTabs.insertAdjacentHTML('beforeend', '<span class="subLabel">Skin:</span>'); petSkins[draft.pet].forEach(([nm], k) => { const b = btn(nm, () => { draft.petSkin = k; draw(); }, 'btn btn-parch btn-sm'); b.setAttribute('aria-pressed', draft.petSkin === k); subTabs.append(b); }); }
      petList.forEach(([id, name, kind, pers, need, rar]) => grid.append(card(name, kind + ' · ' + pers, need, rar, id === draft.pet, petCanvas(id, 'idle', 110, id === draft.pet ? draft.petSkin : 0), () => { draft.pet = id; draft.petSkin = 0; draw(); })));
    }
  }
  old.forEach(g => { const b = btn(g.title, () => { mode = 'old'; current = g; draw(); }, 'btn btn-parch btn-sm'); b.dataset.k = g.key; tabsEl.append(b); });
  const pb = btn('♥ Pendamping', () => { mode = 'pet'; draw(); }, 'btn btn-parch btn-sm'); pb.dataset.k = 'pet'; tabsEl.append(pb);
  gal.append(tabsEl, subTabs, grid); lay.append(prev, gal); w.append(lay);
  
  draw();

}

const count = () => user.done.length;
const petFxNote = { dog: 'Gelembung hati saat diam, jejak tapak saat berjalan', cat: 'Pecahan kristal mengorbit tubuhnya', dragon: 'Lidah api di punggung, asap dari hidung', lion: 'Sinar matahari berputar di belakang surai', fox: 'Dua api roh biru melayang di dekat ekor', owl: 'Melayang di atas tornado kecil', bunny: 'Berdiri di atas awan, jejak pelangi saat melompat', slime: 'Tetesan lendir dan gelembung yang pecah', phoenix: 'Cincin api berputar dan bara beterbangan', panda: 'Daun bambu berguguran, tangkai daun di kepala', wolf: 'Napas beku, salju, dan kabut es di kaki', spirit: 'Jejak bintang dan dua bintang mengorbit' };


// --- Peringkat global (data server) ----------------------------------------------
function globalView(w, arg) {
  const offset = Number.isInteger(arg) && arg > 0 ? arg : 0;
  w.append(secHead('Arena', 'Peringkat Global', '<p>Urutan berdasarkan RP arena. Pemain dengan RP sama berbagi posisi. Klik nama untuk melihat profil.</p>'));
  const host = el('div'); host.innerHTML = '<p class="loading">Memuat peringkat…</p>'; w.append(host);
  requestAccount('leaderboard', { offset }).then(data => {
    if (!host.isConnected) return; host.replaceChildren();
    if (data.mine) host.append(el('p', 'tag tag-gold myPlace', `Posisimu #${data.mine.place} · ${data.mine.rp} RP`));
    if (!offset && data.rows.length) {
      const pod = el('div', 'podium');
      [1, 0, 2].forEach(k => { const p = data.rows[k]; if (!p) return; const c = el('div', 'parchment' + (k === 0 ? ' p1' : '')); c.append(heroCanvas({ ...p.look }, k === 0 ? 'win' : 'celebrate')); c.insertAdjacentHTML('beforeend', `<h3>#${p.place} ${esc(p.name)}</h3>`); c.append(rankBadge(p.rank)); c.insertAdjacentHTML('beforeend', `<p class="muted">${p.rp} RP</p>`); pod.append(c); });
      host.append(pod);
    }
    const box = el('section', 'parchment'), t = el('table', 'rankTable'); t.innerHTML = '<thead><tr><th>Posisi</th><th>Pemain</th><th>Rank</th><th>RP</th></tr></thead>';
    const tb = el('tbody');
    data.rows.forEach(p => { const tr = el('tr', p.me ? 'me' : ''); tr.innerHTML = `<td>#${p.place}</td><td></td><td></td><td>${p.rp}</td>`; const who = el('button', 'who'); who.type = 'button'; who.append(portrait(p.look.skin, p.look.gear, p.look.character, p.look.accessory), p.name + (p.me ? ' (kamu)' : '')); who.onclick = () => playerCard(p); tr.children[1].append(who); tr.children[2].append(rankBadge(p.rank)); tb.append(tr); });
    if (!data.rows.length) tb.innerHTML = '<tr><td colspan="4">Belum ada pemain.</td></tr>';
    t.append(tb); box.append(t);
    const pg = el('div', 'actions'); if (offset) pg.append(btn('← Sebelumnya', () => go('global-' + Math.max(0, offset - 25)), 'btn btn-parch btn-sm')); if (offset + 25 < data.total) pg.append(btn('Berikutnya →', () => go('global-' + (offset + 25)), 'btn btn-parch btn-sm'));
    box.append(pg); host.append(box);
  }).catch(err => { host.replaceChildren(el('p', 'muted', esc(err.message)), btn('Coba lagi', () => render(), 'btn btn-gold')); });
}
function playerCard(p) {
  const { character, skin, gear, accessory } = p.look, m = openModal('Profil ' + p.name, { icon: 'trophy' });
  const c = el('div', 'reward'); const hs = heroCanvas({ character, skin, gear, accessory }, 'idle'); hs.style.cssText = 'width:216px;height:168px'; c.append(hs, rankBadge(p.rank));
  c.insertAdjacentHTML('beforeend', `<h3>#${p.place} global · ${p.rp} RP</h3><p class="muted">${esc(characters[character].slice(0, 2).join(' · '))}<br>${esc([outfits[skin], items[gear][0], accessories[accessory]].join(' · '))}</p>`); m.append(c);
}
// --- Lobi multiplayer (arena.js, real-time lewat API) ------------------------------
function arenaPage(w) { w.classList.add('arenaPage'); arenaView(); }

// --- Mulai ---------------------------------------------------------------------
window.addEventListener('hashchange', render);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modalRoot.classList.contains('open')) closeModal(); });
(async function start() { try { await document.fonts.load('16px "Press Start 2P"'); } catch { } boot(); })();

function toast(msg, bad) { const t = el('div', 'toast' + (bad ? ' bad' : '')); t.setAttribute('role', 'status'); t.append(pxIcon(bad ? 'lock' : 'check', 2), msg); document.body.append(t); setTimeout(() => t.remove(), bad ? 4200 : 2400); }
