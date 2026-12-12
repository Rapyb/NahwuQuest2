'use strict';
// NAHWUTOPIA — Studio Guru. Hanya terlihat & bisa dibuka oleh akun guru (TEACHER_ACCOUNT_IDS di server).
// Semua perubahan dikirim ke server lewat requestAccount('publish', …); server memeriksa ulang hak guru dan isinya.
function npcFace(look) { const c = document.createElement('canvas'); c.width = 36; c.height = 36; const t = document.createElement('canvas'); t.width = 72; t.height = 56; drawHero(t, { ...look, npc: true }, 'idle', 0); c.getContext('2d').drawImage(t, 18, 4, 36, 36, 0, 0, 36, 36); c.className = 'npcFace'; return c; }
async function publish(fields, done) {
  const data = await requestAccount('publish', { version, ...fields });
  setCatalog(data); toast(done); render();
}
function studioView(w) {
  if (!isTeacher) { w.append(el('p', 'muted', 'Studio Guru hanya untuk akun guru.')); return; }
  w.append(secHead('Mode guru', 'Studio Guru', '<p>Atur pulau, NPC pemberi materi, materi nahwu, soal, dan akun pemain. Setelah diterbitkan, siswa memuat ulang game untuk melihat perubahan.</p>'));
  const bar = el('div', 'stBar');
  bar.append(btn('+ Buat pulau baru', () => mapForm(worlds.length), 'btn btn-gold'), btn('Kelola akun pemain', () => playerManager(), 'btn btn-blue'));
  bar.insertAdjacentHTML('beforeend', `<span class="tag">${worlds.length} pulau · ${worlds.reduce((a, m) => a + m.quests.length, 0)} materi · ${worlds.reduce((a, m) => a + m.quests.reduce((b, q) => b + q.questions.length, 0), 0)} soal</span>`);
  w.append(bar);
  if (!worlds.length) w.append(el('p', 'muted', 'Belum ada pulau. Buat pulau baru untuk mulai.'));
  const grid = el('div', 'stGrid'); w.append(grid);
  worlds.forEach((m, k) => {
    const v = (m.visual ?? k) % 6, card = el('section', 'stCard parchment'), bn = landscapeCanvas(m.visual); bn.className = 'banner'; card.append(bn);
    card.insertAdjacentHTML('beforeend', `<span class="eyebrow">Pulau ${k + 1} · ${esc(VISLE_TH[v].name)}</span><h2>${esc(m.title)}</h2><p class="muted">${esc(m.theme)}</p>`);
    const roster = el('div', 'stRoster'); VISLE_ROSTER[v].forEach(([name, role, look], r) => { const n = el('div', 'stNpc'); n.append(npcFace(look)); const cnt = m.quests.filter((q, j) => vQuestNpc(q, j) === r).length; n.insertAdjacentHTML('beforeend', `<span><b>${esc(name)}</b><small>${esc(role)}${r === 3 ? ' · di dalam ' + esc(VISLE_TH[v].main.name) : ''} · ${cnt} materi</small></span>`); roster.append(n); });
    card.append(heading('h3', 'NPC di pulau ini'), roster, heading('h3', 'Materi & soal'));
    const list = el('div', 'stList');
    m.quests.forEach((q, j) => {
      const npc = VISLE_ROSTER[v][vQuestNpc(q, j)], row = el('div', 'stRow');
      row.innerHTML = `<span class="medal">${j + 1}</span><div><strong>${esc(q.lesson[0])}</strong><small>${npc ? esc(npc[0]) : '-'} · ${q.questions.length} soal${q.lesson[1] ? ' · <span class="ar" lang="ar">' + esc(q.lesson[1]) + '</span>' : ''}</small></div>`;
      const acts = el('div', 'acts'); acts.append(btn('Ubah', () => questForm(k, q), 'btn btn-blue btn-sm'), btn('Hapus', () => confirmBox(`Hapus materi “${q.lesson[0]}” beserta ${q.questions.length} soalnya dari ${m.title}? XP siswa yang sudah didapat tetap tersimpan.`, () => publish({ kind: 'deleteQuest', world: k, quest: q.id }, 'Materi dihapus.'), 'Hapus materi'), 'btn btn-parch btn-sm'));
      row.append(acts); list.append(row);
    });
    if (!m.quests.length) list.append(el('p', 'muted', 'Belum ada materi di pulau ini.'));
    card.append(list);
    const foot = el('div', 'stFoot'); foot.append(btn('+ Buat materi', () => questForm(k), 'btn btn-gold btn-sm'), btn('Ubah pulau', () => mapForm(k), 'btn btn-parch btn-sm'), btn('Lihat di dunia', () => go('pulau-' + k), 'btn btn-blue btn-sm'), btn('Hapus pulau', () => confirmBox(`Hapus pulau “${m.title}” dan ${m.quests.length} materi di dalamnya? XP dan perlengkapan yang sudah diperoleh siswa tetap tersimpan.`, () => publish({ kind: 'deleteMap', world: k }, 'Pulau dihapus.'), 'Hapus pulau'), 'btn btn-parch btn-sm'));
    card.append(foot); grid.append(card);
  });
}
function confirmBox(text, yes, label = 'Ya, lanjutkan') {
  const p = openModal('Konfirmasi', { icon: 'scroll' }); p.append(el('p', '', esc(text)));
  const st = el('p', 'stStatus'); st.setAttribute('role', 'status');
  const a = el('div', 'actions'), ok = btn(label, async () => { ok.disabled = true; st.textContent = 'Menyimpan…'; try { await yes(); closeModal(true); } catch (err) { st.textContent = err.message; ok.disabled = false; } }, 'btn btn-gold');
  a.append(ok, btn('Batal', () => closeModal(true), 'btn btn-parch')); p.append(a, st);
}
function stField(parent, label, value = '', opts = {}) {
  const l = el('label', 'stField'); l.append(el('span', '', esc(label) + (opts.required ? ' <i>*</i>' : '')));
  const inp = document.createElement(opts.area ? 'textarea' : 'input'); if (!opts.area) inp.type = 'text'; inp.value = value || ''; if (opts.required) inp.required = true; inp.maxLength = opts.max || 600; if (opts.rows) inp.rows = opts.rows; if (opts.dir) inp.dir = opts.dir; if (opts.ph) inp.placeholder = opts.ph;
  l.append(inp); parent.append(l); return inp;
}
function submitRow(f, label) {
  const st = el('p', 'stStatus'); st.setAttribute('role', 'status');
  const a = el('div', 'actions'), save = document.createElement('button'); save.className = 'btn btn-gold btn-lg'; save.textContent = label;
  a.append(save, btn('Batal', () => closeModal(true), 'btn btn-parch')); f.append(a, st); return { st, save };
}
async function sending(ui, task) { ui.save.disabled = true; ui.st.textContent = 'Menerbitkan…'; try { await task(); closeModal(true); } catch (err) { ui.st.textContent = err.message; } finally { ui.save.disabled = false; } }
function mapForm(k) {
  const m = worlds[k], p = openModal(m ? 'Ubah pulau' : 'Buat pulau baru', { icon: 'map' }), f = el('form', 'stForm'); p.append(f);
  const title = stField(f, 'Nama pulau', m?.title, { required: true, max: 100, ph: 'mis. Lembah Mubtada' });
  const theme = stField(f, 'Tema pembelajaran', m?.theme, { required: true, max: 300, ph: 'mis. Kalimat nominal' });
  const l = el('label', 'stField'); l.append(el('span', '', 'Tampilan pulau (bangunan, pohon, dan NPC guru)')); const sel = document.createElement('select'); VISLE_TH.forEach((t, i) => sel.add(new Option(`${visualThemes[i]} — ${t.main.name} · ${VISLE_ROSTER[i].map(r => r[0]).join(', ')}`, i))); sel.value = m?.visual ?? (k % 6); l.append(sel); f.append(l);
  const ui = submitRow(f, m ? 'Simpan pulau' : 'Buat pulau');
  f.onsubmit = e => { e.preventDefault(); if (!title.value.trim() || !theme.value.trim()) { ui.st.textContent = 'Nama dan tema wajib diisi.'; return; } sending(ui, () => publish({ kind: 'map', world: k, title: title.value.trim(), theme: theme.value.trim(), visual: +sel.value }, m ? 'Pulau disimpan.' : 'Pulau baru muncul di atlas!')); };
}
function questForm(k, q) {
  const m = worlds[k], v = (m.visual ?? k) % 6, p = openModal(q ? 'Ubah materi' : 'Buat materi', { icon: 'book' }), f = el('form', 'stForm'); p.append(f);
  f.append(el('p', 'muted', `Pulau ${k + 1}: ${esc(m.title)}. Materi tampil saat siswa menerima quest dari NPC, lalu dilanjutkan dengan soal pilihan ganda.`));
  const l = el('label', 'stField'); l.append(el('span', '', 'NPC pemberi materi <i>*</i>')); const sel = document.createElement('select');
  VISLE_ROSTER[v].forEach(([name, role], r) => sel.add(new Option(`${name} — ${role}${r === 3 ? ' (di dalam ' + VISLE_TH[v].main.name + ')' : ''}`, r)));
  sel.value = q ? vQuestNpc(q, m.quests.indexOf(q)) : vQuestNpc({}, m.quests.length); l.append(sel); f.append(l);
  const face = el('div', 'stNpcPick'); const showFace = () => face.replaceChildren(npcFace(VISLE_ROSTER[v][+sel.value][2]), el('span', '', esc(VISLE_ROSTER[v][+sel.value][0]) + ' akan bertanda <b>!</b> emas di pulau ini.')); sel.onchange = showFace; showFace(); f.append(face);
  const fs = el('fieldset', 'stSet'); fs.append(el('legend', '', 'Materi nahwu')); f.append(fs);
  const L = q?.lesson || [];
  const lf = [stField(fs, 'Judul materi', L[0], { required: true, max: 100, ph: 'mis. Isim' }), stField(fs, 'Contoh bahasa Arab', L[1], { max: 1000, dir: 'rtl', ph: 'كِتَابٌ' }), stField(fs, 'Arti contoh', L[2], { max: 1000, ph: 'Sebuah buku' }), stField(fs, 'Penjelasan / cara membaca', L[3], { area: true, rows: 3, max: 1000 }), stField(fs, 'Catatan penting (ditampilkan pet)', L[4], { area: true, rows: 2, max: 1000 })];
  const rows = el('div', 'stQs'); f.append(heading('h3', 'Soal latihan'), rows);
  const items = [], add = btn('+ Tambah soal', () => addRow([]), 'btn btn-blue btn-sm'); f.append(add);
  function refresh() { items.forEach((it, j) => { it.lg.textContent = 'Soal ' + (j + 1); it.rm.disabled = items.length === 1; }); add.disabled = items.length >= 30; }
  function addRow(vals) {
    const set = el('fieldset', 'stSet q'), lg = el('legend'); set.append(lg);
    const ins = [['Pertanyaan', true, 'mis. Mana nama tempat?'], ['Jawaban benar', true, ''], ['Pilihan salah 1', true, ''], ['Pilihan salah 2', true, ''], ['Pembahasan (opsional)', false, 'Ditampilkan setelah menjawab']].map(([lab, req, ph], j) => stField(set, lab, vals[j], { required: req, max: 600, ph, area: j === 4, rows: 2 }));
    ins[1].parentElement.classList.add('ok'); const rm = btn('Hapus soal ini', () => { items.splice(items.indexOf(it), 1); set.remove(); refresh(); }, 'btn btn-parch btn-sm'); set.append(rm);
    const it = { lg, ins, rm }; items.push(it); rows.append(set); refresh();
  }
  for (const vals of q?.questions?.length ? q.questions : [[]]) addRow(vals);
  const ui = submitRow(f, q ? 'Simpan materi' : 'Terbitkan materi');
  f.onsubmit = e => {
    e.preventDefault();
    if (!lf[0].value.trim()) { ui.st.textContent = 'Judul materi wajib diisi.'; return; }
    const qs = items.map(it => it.ins.map(x => x.value.trim())), bad = qs.findIndex(r => r.slice(0, 4).some(x => !x)); if (bad >= 0) { ui.st.textContent = `Soal ${bad + 1}: pertanyaan, jawaban benar, dan dua pilihan salah wajib diisi.`; return; }
    const dup = qs.findIndex(r => new Set(r.slice(1, 4)).size < 3); if (dup >= 0) { ui.st.textContent = `Soal ${dup + 1}: ketiga pilihan jawaban harus berbeda.`; return; }
    sending(ui, () => publish({ kind: 'quest', world: k, quest: q?.id ?? null, lesson: lf.map(x => x.value), questions: qs, npc: +sel.value }, q ? 'Materi disimpan.' : 'Materi terbit — NPC siap mengajar.'));
  };
}
// --- Kelola akun pemain (hapus akun siswa) --------------------------------------------
async function playerManager() {
  const p = openModal('Kelola akun pemain', { icon: 'people' }); p.append(el('p', 'loading', 'Memuat daftar pemain…'));
  try {
    const { players } = await requestAccount('listPlayers'); p.replaceChildren();
    p.append(el('p', 'muted', `${players.length} akun pemain. Akun guru tidak ditampilkan dan tidak dapat dihapus.`));
    const f = el('div', 'stForm'), q = stField(f, 'Cari nama pengguna atau nama karakter', '', { ph: 'ketik untuk mencari' }); p.append(f);
    const list = el('div', 'stList'); p.append(list);
    const draw = () => {
      list.replaceChildren(); const s = q.value.trim().toLowerCase();
      const rows = players.filter(x => !s || x.login.includes(s) || x.name.toLowerCase().includes(s));
      rows.forEach(x => { const r = el('div', 'stRow'); r.innerHTML = `<span class="medal">♟</span><div><strong>${esc(x.name)}</strong><small>@${esc(x.login)}</small></div>`; const a = el('div', 'acts'); a.append(btn('Hapus akun', () => deletePlayer(x), 'btn btn-red btn-sm')); r.append(a); list.append(r); });
      if (!rows.length) list.append(el('p', 'muted', 'Tidak ada pemain yang cocok.'));
    };
    q.oninput = draw; draw();
  } catch (err) { p.replaceChildren(el('p', 'stStatus', esc(err.message)), btn('Coba lagi', playerManager, 'btn btn-gold')); }
}
function deletePlayer(x) {
  const p = openModal('Hapus akun ' + x.name + '?', { icon: 'lock' }), f = el('form', 'stForm'); p.append(f);
  f.append(el('p', '', `Akun <b>@${esc(x.login)}</b>, sesi masuk, progres, dan peringkatnya akan dihapus permanen. Ketik nama pengguna untuk konfirmasi.`));
  const c = stField(f, 'Nama pengguna', '', { required: true, max: 48, ph: x.login });
  const ui = submitRow(f, 'Hapus akun permanen'); ui.save.className = 'btn btn-red btn-lg';
  f.onsubmit = async e => { e.preventDefault(); if (c.value.trim() !== x.login) { ui.st.textContent = 'Nama pengguna konfirmasi tidak sesuai.'; return; } ui.save.disabled = true; ui.st.textContent = 'Menghapus…'; try { await requestAccount('deletePlayer', { target: x.id, confirmation: c.value.trim() }); toast('Akun ' + x.name + ' dihapus.'); playerManager(); } catch (err) { ui.st.textContent = err.message; ui.save.disabled = false; } };
}
