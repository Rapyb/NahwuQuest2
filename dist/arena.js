'use strict';
// NAHWUTOPIA — Lobi multiplayer (balapan 2–4 pemain). Real-time lewat polling API arena (server.py / api/arena.py).
// Peta jalur: pemain berjalan/berlari/melompat bersama pet, kunjungi pos 1–5 berurutan lalu buka soal (E / Ambil).
let arenaRun = 0, arenaTimer;
function stopArena() { arenaRun++; clearTimeout(arenaTimer); }
const arenaQuestNames = { "i'rab": 'Sprint I‘rāb', jumlah: 'Reli Susun Kalimat' };
function arenaHero(look, pose = 'idle', size = 1) { const c = heroCanvas({ character: look.character || 0, skin: look.skin || 0, gear: look.gear || 0, accessory: look.accessory || 0 }, pose); c.style.width = 72 * 2 * size + 'px'; c.style.height = 56 * 2 * size + 'px'; return c; }
function arenaView() {
  const run = arenaRun, w = main, token = user.arenaToken;
  w.replaceChildren();
  // Spanduk + kartu rank beranimasi
  const ban = el('section', 'arenaHead'), bg = landscapeCanvas(5); bg.className = 'bg'; ban.append(bg);
  const copy = el('div', 'copy', '<span class="eyebrow">Multiplayer · quest ranked</span><h1>Arena Nahwu</h1><p>Lima soal, tiga menit, 2–4 pemain. Finis pertama mendapat 100 XP dan 30 RP; finisher lain 50 XP dan 12 RP.</p>');
  const rankCard = el('div', 'rankCard parchment'), stage = el('div', 'rankStage'), rankInfo = el('div', 'rankInfo');
  stage.append(arenaHero(user, 'idle', 1.25), myPet('idle', 70)); rankCard.append(stage, rankInfo); ban.append(copy, rankCard); w.append(ban);
  const notice = el('p', 'arenaNotice'); notice.setAttribute('role', 'status'); const mapHost = el('section', 'arenaMap'), area = el('div', 'arenaArea'); w.append(notice, mapHost, area);
  let trail = null, mapKey = '', opened = -1, modalState = '';
  const roomTheme = r => r.arenaMap?.visual ?? (r.quest === 'jumlah' ? 3 : 0);
  let current = null, last = '', busy = false, quest = "i'rab", inputCode = '', mapKeySelected = worlds[user.world]?.key ?? worlds[0]?.key, latest = null, heroPose = 'idle';
  const setRank = d => { rankInfo.replaceChildren(rankBadge(d.rank)); rankInfo.insertAdjacentHTML('beforeend', `<strong>${d.rp} RP</strong><small>${d.next ? 'Rank berikutnya: ' + d.next + ' RP' : 'Rank tertinggi!'} · ${d.xp} XP arena</small>`); };
  const setHeroPose = pose => { if (pose === heroPose) return; heroPose = pose; stage.firstChild.replaceWith(arenaHero(user, pose, 1.25)); };
  async function update(action = 'state', fields = {}) {
    if (run !== arenaRun) return;
    if (busy) { if (action !== 'state') setTimeout(() => update(action, fields), 60); return; }
    clearTimeout(arenaTimer); busy = true;
    try {
      const pose = trail?.pose() || { x: 64, skin: user.skin, accessory: user.accessory, gear: user.gear, character: user.character, facing: 1, pet: user.pet || 'dog', petSkin: user.petSkin || 0 };
      const response = await fetch(window.NAHWU_ARENA_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, token, name: user.name, code: current?.code, pose, ...fields }), signal: AbortSignal.timeout(8000) });
      if (!response.headers.get('content-type')?.includes('application/json')) throw Error('API arena belum terhubung. Periksa alamat backend pada konfigurasi deployment.');
      const data = await response.json();
      if (run !== arenaRun) return;
      if (!response.ok) throw Error(data.error || 'Server belum tersedia.');
      if (action !== 'state' || notice.dataset.connection) notice.textContent = '';
      delete notice.dataset.connection;
      current = data.room;
      if (user.arenaXP !== data.xp || user.arenaRP !== data.rp || user.arenaRank !== data.rank) { Object.assign(user, { arenaXP: data.xp, arenaRP: data.rp, arenaRank: data.rank }); chrome('arena'); }
      setRank(data); draw(data);
    } catch (err) {
      if (run !== arenaRun) return;
      notice.textContent = err instanceof TypeError || err.name === 'TimeoutError' ? 'Koneksi ke arena terputus. Mencoba kembali…' : err.message;
      if (action === 'state') notice.dataset.connection = '1';
    } finally { busy = false; if (run === arenaRun) arenaTimer = setTimeout(() => update(), current ? 500 : 1600); }
  }
  const memberLook = p => p.me ? user : p;
  function lineup(r, phase) { // barisan karakter pemain beranimasi
    const row = el('div', 'arenaLineup');
    r.members.forEach(p => {
      const pose = phase === 'waiting' ? (p.ready ? 'celebrate' : 'idle') : phase === 'result' ? (p.place === 1 ? 'win' : p.place ? 'celebrate' : 'think') : 'idle';
      const c = el('div', 'arenaPlayer' + (p.me ? ' me' : '')); c.append(arenaHero(memberLook(p), pose, 1.05));
      c.insertAdjacentHTML('beforeend', `<strong>${esc(p.name)}${p.me ? ' (kamu)' : ''}</strong>`); c.append(rankBadge(p.rank));
      c.insertAdjacentHTML('beforeend', `<small>${phase === 'waiting' ? (p.host ? 'Host · ' : '') + (p.ready ? '✓ Siap' : 'Menunggu') : phase === 'result' ? (p.place ? '#' + p.place + ' · ' + p.elapsed.toFixed(2) + ' dtk' : p.left ? 'Keluar' : 'Tidak finis') : ''}</small>`);
      row.append(c);
    });
    return row;
  }
  function track(r) { // lintasan balapan: karakter berlari sesuai jumlah soal benar
    const box = el('div', 'arenaTrack');
    [...r.members].sort((a, b) => (a.place || 9) - (b.place || 9) || b.step - a.step).forEach(p => {
      const lane = el('div', 'lane' + (p.me ? ' me' : '')), runner = el('div', 'runner'); runner.style.left = `calc(${p.step / 5 * 100}% - ${p.step / 5 * 88}px)`;
      runner.append(arenaHero(memberLook(p), p.place ? 'win' : p.left ? 'think' : 'run', .6));
      lane.innerHTML = `<span class="who">${esc(p.name)}${p.me ? ' (kamu)' : ''}</span><span class="steps">${p.place ? '🏁 #' + p.place : p.left ? 'Keluar' : p.step + '/5'}</span>`;
      for (let i = 1; i <= 5; i++) lane.insertAdjacentHTML('beforeend', `<i class="flag${p.step >= i ? ' got' : ''}" style="left:${i / 5 * 100}%"></i>`);
      lane.append(runner); box.append(lane);
    });
    return box;
  }
  function draw(data) {
    const r = data.room, now = data.now; latest = data;
    const remaining = r ? Math.max(0, Math.ceil(r.start + 180 - now)) : 0, count = r ? Math.max(0, Math.ceil(r.start - now)) : 0, retry = r ? Math.max(0, Math.ceil(r.retry - now)) : 0;
    const clock = document.getElementById('arenaClock'); if (clock) clock.textContent = '⏱ ' + remaining + ' detik';
    // peta jalur bersama (dibuat ulang saat ruangan / fase berganti)
    const mapId = r ? r.code + '-' + r.phase : '';
    if (mapId !== mapKey) {
      mapKey = mapId; trail?.destroy(); trail = null; mapHost.replaceChildren(); opened = -1; if (dialog.open) closeModal(true);
      if (r && r.phase !== 'result') {
        const me0 = r.members.find(p => p.me);
        mapHost.append(secHead(r.phase === 'waiting' ? 'Jalan-jalan sambil menunggu' : 'Balapan dimulai!', esc(r.arenaMap?.title ?? 'Arena'), '<p>← → untuk berjalan, ↑ untuk lompat. Saat balapan, kunjungi lima pos sesuai urutan lalu tekan E atau Ambil untuk membuka soal.</p>', 'h2'));
        trail = explore(mapHost, { name: r.code, theme: roomTheme(r), skin: user.skin, initial: me0.x, stops: Array.from({ length: 5 }, (_, i) => 'Pos ' + (i + 1) + ' · ' + siteAt(roomTheme(r), i)[0]), allowed: i => current?.phase === 'race' && !!current?.question && current.members.find(p => p.me).step === i, enter: i => { opened = i; modalState = ''; arenaQuestion(); } });
        mapHost.querySelectorAll('.trailControls button').forEach(b => { if (!b.className.includes('btn')) b.className = 'btn btn-blue'; });
      }
    }
    if (trail) { trail.sync(r.members); trail.mark(r.phase === 'race' ? r.members.find(p => p.me).step : -1); }
    if (opened >= 0) arenaQuestion();
    const signature = JSON.stringify(r ? [{ ...r, members: r.members.map(({ x, jump, ...m }) => m) }, count, retry, r.phase === 'race' ? 0 : remaining] : data.rooms);
    if (last === signature) return; last = signature;
    area.replaceChildren();
    if (!r) {
      setHeroPose('idle');
      const two = el('div', 'grid2'), mk = el('section', 'parchment'), list = el('section', 'wood');
      mk.innerHTML = '<span class="eyebrow">Buat ruangan</span><h2>Ruangan baru</h2>';
      const field = (label, sel) => { const l = el('label', 'field'); l.innerHTML = `<span>${label}</span>`; l.append(sel); mk.append(l); };
      const qs = document.createElement('select'); for (const [id, title] of Object.entries(arenaQuestNames)) qs.add(new Option(title, id)); qs.value = quest; qs.onchange = () => { quest = qs.value; }; field('Jenis balapan', qs);
      const ms = document.createElement('select'); worlds.forEach(m => ms.add(new Option(m.title + ' · ' + visualThemes[m.visual % 6], m.key))); if (mapKeySelected != null) ms.value = mapKeySelected; ms.onchange = () => { mapKeySelected = Number(ms.value); }; field('Latar arena', ms);
      const create = btn('Buat ruangan', () => update('create', { quest, mapKey: mapKeySelected }), 'btn btn-gold'); create.disabled = !worlds.length; mk.append(create, btn('Peringkat global', () => go('global'), 'btn btn-parch'));
      if (!worlds.length) mk.append(el('p', 'muted', 'Guru belum menyediakan pulau.'));
      list.innerHTML = '<span class="eyebrow">Ruangan terbuka</span><h2>Gabung balapan</h2>';
      const f = el('form', 'joinForm'), input = document.createElement('input'); input.placeholder = 'Kode ruangan'; input.setAttribute('aria-label', 'Kode ruangan'); input.maxLength = 6; input.required = true; input.value = inputCode; input.oninput = () => { inputCode = input.value; };
      const jb = btn('Gabung', null, 'btn btn-gold'); jb.type = 'submit'; f.append(input, jb); f.onsubmit = e => { e.preventDefault(); update('join', { code: input.value.trim().toUpperCase() }); }; list.append(f);
      for (const room of data.rooms) { const row = el('div', 'questLine room'); row.innerHTML = `<span class="medal">${room.count}/4</span><div><strong>${esc(arenaQuestNames[room.quest])}</strong><small>${esc(room.arenaMap?.title ?? 'Arena')} · kode ${esc(room.code)}</small></div>`; row.append(btn('Gabung', () => update('join', { code: room.code }), 'btn btn-blue btn-sm')); list.append(row); }
      if (!data.rooms.length) list.append(el('p', 'muted', 'Belum ada ruangan terbuka. Buat ruangan dan bagikan kodenya ke temanmu.'));
      two.append(mk, list); area.append(two); return;
    }
    const me = r.members.find(p => p.me), card = el('section', 'parchment arenaRoom');
    card.insertAdjacentHTML('beforeend', `<span class="eyebrow">${esc(arenaQuestNames[r.quest])} · ${esc(r.arenaMap?.title ?? 'Arena')}</span><h2>Ruangan <span class="code">${esc(r.code)}</span></h2>`);
    if (r.phase === 'waiting') {
      setHeroPose(me.ready ? 'celebrate' : 'idle');
      card.append(el('p', 'muted', 'Bagikan kode ruangan. Setelah semua pemain siap, host memulai balapan.'), lineup(r, 'waiting'));
      const acts = el('div', 'actions'); acts.append(btn(me.ready ? 'Batalkan siap' : '✓ Saya siap', () => update('ready', { ready: !me.ready }), me.ready ? 'btn btn-parch' : 'btn btn-green'));
      if (r.host) { const start = btn('▶ Mulai balapan', () => update('start'), 'btn btn-gold'); start.disabled = r.members.length < 2 || !r.members.every(p => p.ready); acts.append(start); if (r.members.length < 2) acts.append(el('small', 'muted', 'Minimal 2 pemain.')); }
      acts.append(btn('Keluar ruangan', () => update('leave'), 'btn btn-parch')); card.append(acts);
    } else if (count) {
      setHeroPose('jump'); card.append(el('div', 'countdown', String(count)), lineup(r, 'race'));
    } else if (me.place || r.phase === 'result' || me.left) {
      setHeroPose(me.place === 1 ? 'win' : me.place ? 'celebrate' : 'think');
      card.insertAdjacentHTML('beforeend', `<h3 class="resultTitle">${me.place === 1 ? '🏆 Kamu juara!' : me.place ? 'Finis di posisi ' + me.place : 'Waktu habis'}</h3><p>Hadiahmu · +${me.reward[0]} XP · +${me.reward[1]} RP${me.place ? ' · waktu ' + me.elapsed.toFixed(2) + ' dtk' : ''}</p>`);
      if (r.phase === 'race') { const t = el('p', 'muted'); t.id = 'arenaClock'; card.append(t, el('p', 'muted', 'Menunggu pemain lain menyelesaikan balapan…')); }
      card.append(r.phase === 'result' ? lineup(r, 'result') : track(r));
      const acts = el('div', 'actions'); acts.append(btn('Kembali ke lobi', () => update('leave'), 'btn btn-gold')); card.append(acts);
    } else if (r.question) {
      setHeroPose('run');
      const head = el('div', 'qHead'); head.innerHTML = `<span class="tag tag-gold">Pos ${me.step + 1} / 5</span>`; const t = el('span', 'tag'); t.id = 'arenaClock'; t.textContent = '⏱ ' + remaining + ' detik'; head.append(t); card.append(head);
      card.insertAdjacentHTML('beforeend', `<p>Tujuan: <b>${esc(siteAt(roomTheme(r), me.step)[0])}</b>. Berjalan ke pos itu di peta, lalu tekan <kbd>E</kbd> atau <b>Ambil</b> untuk membuka soal.</p>`);
      if (retry) card.append(el('div', 'feedback no', `<span>✗</span><div><strong>Belum tepat</strong>Coba lagi dalam ${retry} detik.</div>`));
      const acts = el('div', 'actions'); acts.append(btn('▶ Jalan ke pos soal', () => { trail?.goto(me.step); mapHost.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 'btn btn-gold'), btn('Menyerah & keluar', () => { if (window.confirm('Keluar sekarang akan mengakhiri balapanmu tanpa hadiah.')) update('leave'); }, 'btn btn-parch btn-sm')); card.append(acts);
      card.append(heading('h3', 'Lintasan balapan'), track(r));
    }
    area.append(card);
  }
  function arenaQuestion() { // soal dibuka saat pemain berada di pos yang benar
    const r = latest?.room, me = r?.members.find(p => p.me);
    if (!r?.question || me?.step !== opened || r.phase !== 'race') { opened = -1; if (dialog.open) closeModal(true); return; }
    if (modalState && !dialog.open) { opened = -1; modalState = ''; return; } // pemain menutup jendela soal
    const retry = Math.max(0, Math.ceil(r.retry - latest.now)), state = opened + '-' + retry;
    if (state === modalState) { if (!dialog.open) opened = -1; return; }
    modalState = state;
    const p = openModal(siteAt(roomTheme(r), opened)[0] + ' · Soal ' + (opened + 1), { icon: 'scroll' });
    p.append(venueBanner(roomTheme(r), opened));
    p.insertAdjacentHTML('beforeend', `<p class="qText">${r.question.prompt.split(/([؀-ۿ][؀-ۿ\sً-ْ…]*[؀-ۿً-ْ])/).map((s2, k) => k % 2 ? `<span class="ar" lang="ar">${esc(s2)}</span>` : esc(s2)).join('')}</p>`);
    const answers = el('div', 'answers');
    r.question.choices.forEach((choice, i) => { const b = el('button', 'answer'); b.type = 'button'; b.innerHTML = `<span class="key">${'ABC'[i]}</span><span class="txt${isArabic(choice) ? ' ar' : ''}"${isArabic(choice) ? ' lang="ar"' : ''}>${esc(choice)}</span>`; b.disabled = retry > 0; b.onclick = () => { answers.querySelectorAll('.answer').forEach(x => x.disabled = true); update('answer', { step: me.step, choice: i }); }; answers.append(b); });
    p.append(answers); if (retry) p.append(el('div', 'feedback no', `<span>✗</span><div><strong>Belum tepat</strong>Coba lagi dalam ${retry} detik.</div>`));
  }
  update();
}
