'use strict';
// NAHWUTOPIA — Dunia terbuka: desa fantasi besar dengan 8 distrik, bangunan yang bisa dimasuki, NPC, dialog, dan quest.
// Pelajaran nahwu asli (catalog.json) tetap menjadi quest utama: setiap guru distrik membuka pelajaran pulau yang sama.
const VS = 2, VCELL = 4, VWW = 2048, VWH = 1536;
const V = { scene: 'world', x: 1024, y: 872, at: {}, facing: 1, quests: {}, prog: {}, got: {}, tracked: 'm0', zone: null, intro: false, msgs: 0 };

// --- Data: distrik ----------------------------------------------------------------------
const VZONES = [
  ['istana', 'Distrik Istana', 'Istana Raja Nahwan', 700, 0, 650, 372], ['akademi', 'Distrik Akademi', 'Akademi & Perpustakaan', 110, 150, 600, 560],
  ['kampung', 'Kampung Kristal', 'Permukiman', 1120, 150, 860, 560], ['alun', 'Alun-alun', 'Air Mancur Kristal · Portal Pulau', 840, 600, 380, 400],
  ['pasar', 'Pasar Raya', 'Distrik Pasar', 110, 710, 730, 330], ['pelabuhan', 'Pelabuhan Kota', 'Dermaga & Mercusuar', 1460, 640, 588, 640],
  ['hutan', 'Hutan Lumut', 'Sungai, Oasis & Gua', 0, 1050, 860, 486], ['kebun', 'Ladang Kota', 'Ladang & Kincir', 1060, 1100, 560, 436]
];
// --- Data: bangunan yang bisa dimasuki ----------------------------------------------------
const VB = [
  { id: 'aula', name: 'Aula Kerajaan', castle: true, x: 1024, y: 330, type: 'hall' },
  { id: 'perpus', name: 'Perpustakaan Agung', x: 420, y: 462, type: 'library', h: { w: 150, wall: 46, roof: 40, roofC: 'blue', wallT: 'stone', double: true, win: 4, sign: '#3d6be0', dormer: true } },
  { id: 'akademi', name: 'Akademi Nahwu', x: 680, y: 462, type: 'academy', h: { w: 140, wall: 46, roof: 36, roofC: 'purple', wallT: 'stone', double: true, win: 4, sign: '#9a5ae0', tower: { c: 'purple', w: 24, h: 42 } } },
  { id: 'rhamid', name: 'Rumah Ustadz Hamid', x: 1200, y: 462, type: 'house', h: { w: 78, wall: 36, roof: 32, roofC: 'blue', chimney: true, sign: '#3d6be0' } },
  { id: 'rumar', name: 'Rumah Pak Umar', x: 1340, y: 462, type: 'house', h: { w: 74, wall: 34, roof: 30, roofC: 'red', win: 2 } },
  { id: 'raisyah', name: 'Rumah Nenek Aisyah', x: 1480, y: 462, type: 'house', h: { w: 70, wall: 34, roof: 30, roofC: 'purple', chimney: true } },
  { id: 'balai', name: 'Balai Desa', x: 1172, y: 704, type: 'balai', h: { w: 110, wall: 40, roof: 34, roofC: 'orange', double: true, win: 4, sign: '#ffd23f', tower: { c: 'orange', w: 20, h: 32 } } },
  { id: 'tumum', name: 'Toko Umum', x: 232, y: 752, type: 'shop', h: { w: 82, wall: 38, roof: 30, roofC: 'green', awning: ['#ffffff', '#58b04e'], sign: '#4fa83a' } },
  { id: 'tramuan', name: 'Toko Ramuan', x: 372, y: 752, type: 'potion', h: { w: 72, wall: 38, roof: 32, roofC: 'purple', awning: ['#d488f0', '#ffffff'], sign: '#b874ff', chimney: true } },
  { id: 'tbesi', name: 'Pandai Besi', x: 512, y: 752, type: 'smith', h: { w: 80, wall: 38, roof: 30, roofC: 'blue', wallT: 'stone', chimney: true, sign: '#8a8098' } },
  { id: 'taks', name: 'Toko Aksesori', x: 652, y: 752, type: 'boutique', h: { w: 74, wall: 38, roof: 30, roofC: 'pink', awning: ['#ffaad0', '#ffffff'], sign: '#ff8fb8' } },
  { id: 'thewan', name: 'Toko Hewan', x: 262, y: 1004, type: 'petshop', h: { w: 84, wall: 38, roof: 32, roofC: 'orange', awning: ['#ffbc5a', '#ffffff'], sign: '#ff9a3c' } },
  { id: 'syahbandar', name: 'Kantor Syahbandar', x: 1572, y: 752, type: 'office', h: { w: 92, wall: 40, roof: 32, roofC: 'blue', wallT: 'white', win: 4, sign: '#3d6be0' } },
  { id: 'mercu', name: 'Mercusuar', light: true, x: 1752, y: 700, type: 'lighthouse' },
  { id: 'kedai', name: 'Kedai Jangkar', x: 1572, y: 1004, type: 'tavern', h: { w: 96, wall: 40, roof: 34, roofC: 'red', chimney: true, double: true, win: 4, sign: '#ffd23f', awning: ['#ec5c44', '#ffe17a'] } },
  { id: 'gudang', name: 'Gudang Pelabuhan', x: 1660, y: 1176, type: 'warehouse', h: { w: 104, wall: 40, roof: 30, roofC: 'teal', wallT: 'wood', double: true, win: 0, flowers: false } },
  { id: 'gua', name: 'Gua Kristal', cave: true, x: 150, y: 1486, type: 'cave' },
  { id: 'tani', name: 'Rumah Pak Bilal', x: 1300, y: 1236, type: 'house', h: { w: 80, wall: 36, roof: 32, roofC: 'orange', chimney: true } },
  { id: 'lumbung', name: 'Lumbung', x: 1450, y: 1236, type: 'barn', h: { w: 86, wall: 42, roof: 34, roofC: 'red', wallT: 'barn', double: true, win: 0, flowers: false, lantern: false } },
  { id: 'harta', name: 'Ruang Harta Kerajaan', inner: 'aula', type: 'treasure' }
];
// --- Data: NPC --------------------------------------------------------------------------
const VN = [
  { id: 'kades', name: 'Kepala Desa Harun', role: 'Kepala desa', scene: 'world', x: 1110, y: 726, look: { character: 2, skin: 2, gear: 20 }, lines: ['Air mancur kristal itu jantung NAHWUTOPIA. Setiap jalan bermula dari sini.', 'Kalau bingung, lihat papan quest di sisi barat alun-alun.'] },
  { id: 'zaki', name: 'Zaki', role: 'Anak desa', scene: 'world', x: 960, y: 900, wander: 60, look: { character: 4, skin: 14 }, lines: ['Aku mau jadi murid Akademi Nahwu kalau sudah besar!', 'Katanya ada gua kristal di hutan barat daya…'] },
  { id: 'rina', name: 'Bu Rina', role: 'Warga', scene: 'world', x: 470, y: 840, wander: 70, look: { character: 11, skin: 7 }, lines: ['Pasar Kalimat paling ramai saat pagi.', 'Toko hewan di selatan pasar punya teman berbulu yang lucu.'] },
  { id: 'fatimah', name: 'Bu Fatimah', role: 'Tukang roti', scene: 'world', x: 520, y: 918, look: { character: 1, skin: 30 }, lines: ['Roti hangat, baru keluar dari tungku!'] },
  { id: 'sami', name: 'Penjaga Sami', role: 'Penjaga gerbang', scene: 'world', x: 988, y: 354, look: { character: 8, skin: 27, gear: 2 }, lines: ['Gerbang istana terbuka untuk para pelajar.', 'Aula kerajaan ada di balik gerbang ini.'] },
  { id: 'pengawal', name: 'Pengawal Bara', role: 'Pengawal istana', scene: 'world', x: 1060, y: 354, look: { character: 10, skin: 12, gear: 6 }, lines: ['Taman kerajaan dirawat setiap hari oleh tukang kebun istana.'] },
  { id: 'umar', name: 'Pak Umar', role: 'Warga kampung', scene: 'world', x: 1384, y: 484, look: { character: 4, skin: 0 }, lines: ['Kampung Kristal tenang, cocok untuk belajar.'] },
  { id: 'hasan', name: 'Nelayan Hasan', role: 'Nelayan', scene: 'world', x: 1960, y: 890, look: { character: 4, skin: 18, gear: 3 }, lines: ['Laut sedang tenang hari ini.'] },
  { id: 'ilyas', name: 'Pelaut Ilyas', role: 'Pelaut', scene: 'world', x: 1872, y: 1092, look: { character: 10, skin: 5, gear: 20 }, lines: ['Mau ke pulau lain? Portal Pulau di selatan alun-alun lebih cepat daripada kapalku!'] },
  { id: 'bahar', name: 'Bahar', role: 'Pelaut', scene: 'world', x: 1640, y: 900, wander: 90, look: { character: 2, skin: 28 }, lines: ['Ombak di Pelabuhan Waktu seperti jam: datang dan pergi.'] },
  { id: 'rania', name: 'Penjelajah Rania', role: 'Penjelajah', scene: 'world', x: 470, y: 1356, look: { character: 7, skin: 3, gear: 12, accessory: 2 }, lines: ['Aku baru pulang dari Pulau Oasis Isyarah. Guru-guru di sana ramah sekali!', 'Pulau-pulau bisa dicapai lewat Portal Pulau di selatan alun-alun.'] },
  { id: 'bilal', name: 'Petani Bilal', role: 'Petani', scene: 'world', x: 1250, y: 1300, look: { character: 2, skin: 4, accessory: 2 }, lines: ['Benih yang dirawat akan berbuah. Begitu juga ilmu.'] },
  { id: 'sari', name: 'Bu Sari', role: 'Peternak', scene: 'world', x: 1514, y: 1294, look: { character: 1, skin: 31 }, lines: ['Ayam-ayamku rajin bertelur.'] },
  { id: 'tono', name: 'Pak Tono', role: 'Petani', scene: 'world', x: 1180, y: 1470, wander: 80, look: { character: 8, skin: 4 }, lines: ['Kincir angin itu memutar batu penggiling gandum.'] },
  // interior
  { id: 'nia', name: 'Sekretaris Nia', role: 'Balai Desa', scene: 'balai', x: 100, y: 96, look: { character: 3, skin: 6 }, lines: ['Peta besar ini menunjukkan semua distrik NAHWUTOPIA.', 'Tekan M untuk membuka peta dunia kapan saja.'] },
  { id: 'idris', name: 'Penasihat Idris', role: 'Penasihat raja', scene: 'aula', x: 120, y: 132, look: { character: 6, skin: 1, gear: 5 }, lines: ['I’rab adalah bahasa rahasia akhir kata. Pelajari di Pulau Menara I’rab!'] },
  { id: 'raja', name: 'Raja Nahwan', role: 'Raja NAHWUTOPIA', scene: 'aula', x: 160, y: 84, look: { character: 4, skin: 2, accessory: 10 }, lines: ['Selamat datang di istanaku, pelajar muda.', 'Ruang harta di belakangku terbuka bagi yang menuntaskan 12 pelajaran.'] },
  { id: 'mahmud', name: 'Syaikh Mahmud', role: 'Guru Besar Akademi', scene: 'akademi', x: 160, y: 84, counter: true, look: { character: 6, skin: 10, gear: 8 }, lines: ['Ilmu nahwu adalah kunci memahami kalimat.'] },
  { id: 'murid', name: 'Murid Aisyah', role: 'Murid akademi', scene: 'akademi', x: 96, y: 150, look: { character: 3, skin: 14 }, lines: ['Aku sedang menghafal tanda-tanda isim.'] },
  { id: 'ratih', name: 'Pustakawan Ratih', role: 'Pustakawan', scene: 'perpus', x: 160, y: 96, counter: true, look: { character: 9, skin: 8, gear: 20 }, lines: ['Ssst… perpustakaan adalah tempat yang tenang.'] },
  { id: 'hamid', name: 'Ustadz Hamid', role: 'Guru pensiun', scene: 'rhamid', x: 150, y: 96, look: { character: 4, skin: 6, gear: 22 }, lines: ['Setiap kata dalam bahasa Arab adalah isim, fi’il, atau huruf.', 'Murid-muridku kini mengajar di pulau-pulau. Pergilah ke Portal Pulau di alun-alun.'] },
  { id: 'hana', name: 'Bu Hana', role: 'Istri Pak Umar', scene: 'rumar', x: 90, y: 110, look: { character: 11, skin: 30 }, lines: ['Suamiku sedang di halaman depan.'] },
  { id: 'aisyah', name: 'Nenek Aisyah', role: 'Warga kampung', scene: 'raisyah', x: 150, y: 104, look: { character: 9, skin: 31 }, lines: ['Duduklah, Nak. Nenek dulu juga murid akademi.'] },
  { id: 'karim', name: 'Saudagar Karim', role: 'Pedagang pakaian', shop: 'skin', scene: 'tumum', x: 128, y: 86, counter: true, look: { character: 10, skin: 2, gear: 16 }, lines: ['Kalimat itu seperti dagangan: harus tersusun rapi.'] },
  { id: 'zahra', name: 'Penyihir Zahra', role: 'Peramu', scene: 'tramuan', x: 128, y: 86, counter: true, look: { character: 5, skin: 16, gear: 5 }, lines: ['Ramuan yang baik butuh bahan yang tepat.'] },
  { id: 'daud', name: 'Pandai Besi Daud', role: 'Pandai besi', shop: 'gear', scene: 'tbesi', x: 128, y: 86, counter: true, look: { character: 8, skin: 12, gear: 10 }, lines: ['Setiap benda di sini ditempa untuk petualang.'] },
  { id: 'laila', name: 'Nona Laila', role: 'Penjual aksesori', shop: 'accessory', scene: 'taks', x: 128, y: 86, counter: true, look: { character: 3, skin: 20, accessory: 5 }, lines: ['Aksesori ajaib membuat petualanganmu bersinar.'] },
  { id: 'nisa', name: 'Kak Nisa', role: 'Penjaga toko hewan', shop: 'pet', scene: 'thewan', x: 128, y: 86, counter: true, look: { character: 11, skin: 25 }, lines: ['Semua teman di sini sudah jinak dan sehat.'] },
  { id: 'yusuf', name: 'Kapten Yusuf', role: 'Syahbandar', scene: 'syahbandar', x: 128, y: 96, counter: true, look: { character: 2, skin: 28, gear: 16, accessory: 3 }, lines: ['Fi’il berubah mengikuti waktu, seperti pasang dan surut.'] },
  { id: 'tariq', name: 'Pengembara Tariq', role: 'Pengembara', scene: 'kedai', x: 80, y: 128, look: { character: 6, skin: 29, gear: 7 }, lines: ['Aku sudah menjelajah enam pulau. Masing-masing punya pelajaran.', 'Di seberang laut ada Oasis dan Menara yang lebih tinggi dari awan.'] },
  { id: 'musa', name: 'Pak Musa', role: 'Pemilik kedai', scene: 'kedai', x: 196, y: 82, counter: true, look: { character: 8, skin: 0 }, lines: ['Susu jahe hangat untuk para pelaut!'] },
  { id: 'dina', name: 'Dina', role: 'Anak petani', scene: 'tani', x: 90, y: 120, look: { character: 3, skin: 4 }, lines: ['Ayah mengajar di ladang, bukan di kelas!'] },
  { id: 'pekerja', name: 'Pekerja Gudang', role: 'Buruh pelabuhan', scene: 'gudang', x: 110, y: 120, look: { character: 2, skin: 0 }, lines: ['Peti-peti ini berisi kurma dari Oasis.'] }
];
// --- Data: quest samping & utama (pelajaran dibuat otomatis dari catalog) -------------------
const VQ = {
  m0: { title: 'Selamat Datang di NAHWUTOPIA', main: true, giver: 'kades', xp: 30,
    offer: 'Selamat datang, pelajar muda! Desa ini dibangun di atas ilmu nahwu.', desc: 'Kepala Desa memintamu menemui Syaikh Mahmud, Guru Besar di Akademi Nahwu (barat laut).',
    obj: [{ t: 'enter', b: 'akademi', txt: 'Masuki Akademi Nahwu' }, { t: 'talk', npc: 'mahmud', txt: 'Bicara dengan Syaikh Mahmud', line: 'Jadi kamu murid baru itu? Bagus! Para guru menunggumu di pulau-pulau. Lewati Portal Pulau di selatan alun-alun, lalu cari tanda seru emas di atas kepala mereka.' }] },
  m1: { title: 'Ujian Akademi', main: true, giver: 'mahmud', xp: 80, need: () => V.quests.m0 === 'done',
    offer: 'Para guru di pulau-pulau mengajarkan materi nahwu.', desc: 'Tuntaskan 6 pelajaran dari guru-guru di pulau, lalu kembali ke Syaikh Mahmud.', ret: true, doneLine: 'Luar biasa! Kamu resmi menjadi Murid Akademi.',
    obj: [{ t: 'count', n: 6, txt: 'Tuntaskan pelajaran' }] },
  s1: { title: 'Si Oren Hilang', giver: 'umar', xp: 40, offer: 'Kucingku, Si Oren, kabur ke hutan sejak pagi…', desc: 'Pak Umar kehilangan kucing oranyenya. Terakhir terlihat di Hutan Lumut, dekat sungai.', ret: true, doneLine: 'Si Oren! Terima kasih banyak, Nak!',
    obj: [{ t: 'get', item: 'kucing', txt: 'Temukan Si Oren di hutan barat daya' }] },
  s2: { title: 'Roti untuk Nenek', giver: 'fatimah', xp: 30, give: 'roti', offer: 'Nenek Aisyah memesan roti, tapi aku tak bisa meninggalkan lapak.', desc: 'Antar roti hangat Bu Fatimah ke rumah Nenek Aisyah di Kampung Kristal.',
    obj: [{ t: 'talk', npc: 'aisyah', txt: 'Antar roti ke Nenek Aisyah', line: 'Roti dari Fatimah? Masih hangat! Terima kasih, cucuku.' }] },
  s3: { title: 'Kitab yang Tertinggal', giver: 'ratih', xp: 45, offer: 'Satu kitab langka belum dikembalikan: Al-Ajurrumiyah.', desc: 'Kabarnya kitab itu tertinggal di Kedai Jangkar, pelabuhan. Bawa kembali ke perpustakaan.', ret: true, doneLine: 'Kitabnya utuh! Rak nahwu lengkap lagi.',
    obj: [{ t: 'get', item: 'kitab', txt: 'Cari kitab di Kedai Jangkar' }] },
  s4: { title: 'Jaring Nelayan', giver: 'hasan', xp: 35, offer: 'Jaringku robek diterjang ombak semalam.', desc: 'Kumpulkan 3 gulungan tali di sekitar dermaga untuk memperbaiki jaring Nelayan Hasan.', ret: true, doneLine: 'Cukup untuk menambal jaring. Kamu cekatan!',
    obj: [{ t: 'collect', item: 'tali', n: 3, txt: 'Kumpulkan gulungan tali' }] },
  s5: { title: 'Paket Syahbandar', giver: 'ilyas', xp: 30, give: 'paket', offer: 'Ada paket penting untuk Kapten Yusuf, tapi kapalku harus dijaga.', desc: 'Antar paket dari Pelaut Ilyas ke Kapten Yusuf di Kantor Syahbandar.',
    obj: [{ t: 'talk', npc: 'yusuf', txt: 'Antar paket ke Kapten Yusuf', line: 'Akhirnya paket ini datang. Isinya peta jalur kapal ke pulau-pulau baru!' }] },
  s6: { title: 'Bunga Bulan', giver: 'zahra', xp: 45, offer: 'Ramuan cahayaku butuh Bunga Bulan yang hanya tumbuh di hutan.', desc: 'Petik 3 Bunga Bulan bercahaya di Hutan Lumut untuk Penyihir Zahra.', ret: true, doneLine: 'Kelopaknya bersinar sempurna. Ramuanku pasti berhasil!',
    obj: [{ t: 'collect', item: 'bunga', n: 3, txt: 'Petik Bunga Bulan' }] },
  s7: { title: 'Peta Harta di Gua', giver: 'tariq', xp: 50, offer: 'Dulu aku menyembunyikan peta harta di Gua Kristal, tapi kakiku sudah tak kuat.', desc: 'Temukan Gua Kristal di pojok hutan, ambil peta di dalamnya, lalu kembali ke Tariq.', ret: true, doneLine: 'Peta lamaku! Petualangan berikutnya akan kuceritakan padamu.',
    obj: [{ t: 'enter', b: 'gua', txt: 'Temukan Gua Kristal' }, { t: 'get', item: 'peta', txt: 'Ambil peta harta' }] },
  s8: { title: 'Lensa Mercusuar', giver: 'yusuf', xp: 40, need: () => V.quests.s5 === 'done', offer: 'Lensa cadangan mercusuar harus dipasang sebelum malam.', desc: 'Naik ke Mercusuar, ambil lensa cadangan, lalu laporkan ke Kapten Yusuf.', ret: true, doneLine: 'Kapal-kapal akan pulang dengan selamat malam ini.',
    obj: [{ t: 'enter', b: 'mercu', txt: 'Masuki Mercusuar' }, { t: 'get', item: 'lensa', txt: 'Ambil lensa cadangan' }] },
  s9: { title: 'Telur Pagi', giver: 'sari', xp: 30, offer: 'Ayam-ayam bertelur di sudut kandang.', desc: 'Kumpulkan 3 telur di kandang ayam Bu Sari.', ret: true, doneLine: 'Telur segar! Nanti Dina kubuatkan kue.',
    obj: [{ t: 'collect', item: 'telur', n: 3, txt: 'Kumpulkan telur' }] },
  s10: { title: 'Kunci Ruang Harta', main: true, giver: 'sami', xp: 120, offer: 'Ruang harta kerajaan hanya terbuka bagi pelajar terbaik.', desc: 'Tuntaskan 12 pelajaran, lalu masuki Ruang Harta di belakang singgasana Aula Kerajaan.',
    obj: [{ t: 'count', n: 12, txt: 'Tuntaskan pelajaran' }, { t: 'enter', b: 'harta', txt: 'Masuki Ruang Harta Kerajaan' }] }
};
const VI = [
  { id: 'kucing', q: 's1', scene: 'world', x: 694, y: 1478, label: 'Si Oren' },
  { id: 'kitab', q: 's3', scene: 'kedai', x: 228, y: 150, label: 'Kitab Al-Ajurrumiyah' },
  { id: 'tali1', g: 'tali', q: 's4', scene: 'world', x: 1830, y: 930, label: 'Gulungan tali' }, { id: 'tali2', g: 'tali', q: 's4', scene: 'world', x: 1700, y: 1080, label: 'Gulungan tali' }, { id: 'tali3', g: 'tali', q: 's4', scene: 'world', x: 1886, y: 1270, label: 'Gulungan tali' },
  { id: 'bunga1', g: 'bunga', q: 's6', scene: 'world', x: 600, y: 1440, label: 'Bunga Bulan' }, { id: 'bunga2', g: 'bunga', q: 's6', scene: 'world', x: 318, y: 1446, label: 'Bunga Bulan' }, { id: 'bunga3', g: 'bunga', q: 's6', scene: 'world', x: 96, y: 1170, label: 'Bunga Bulan' },
  { id: 'peta', q: 's7', scene: 'gua', x: 144, y: 72, label: 'Peta harta' },
  { id: 'lensa', q: 's8', scene: 'mercu', x: 96, y: 76, label: 'Lensa cadangan' },
  { id: 'telur1', g: 'telur', q: 's9', scene: 'world', x: 1490, y: 1350, label: 'Telur' }, { id: 'telur2', g: 'telur', q: 's9', scene: 'world', x: 1548, y: 1388, label: 'Telur' }, { id: 'telur3', g: 'telur', q: 's9', scene: 'world', x: 1584, y: 1336, label: 'Telur' }
];
const vItemKind = it => it.g || it.id;
// pelajaran: satu quest utama per pelajaran catalog, diberikan guru distrik
function vLessonQuests() {
  if (typeof worlds === 'undefined') return;
  if (typeof vIslandSync === 'function') vIslandSync();
  for (const id of Object.keys(VQ)) if (VQ[id].lesson != null) delete VQ[id];
  worlds.forEach((w, k) => w.quests.forEach((q, j) => {
    const r = vQuestNpc(q, j), t = vNpc('isl' + k + '_' + r);
    VQ['L' + q.id] = { title: 'Pelajaran: ' + q.lesson[0], lesson: q.id, world: k, order: j, main: true, giver: t?.id, xp: 50, desc: `${t ? t.name : 'Guru'} di ${w.title} mengajarkan “${q.lesson[0]}”. Baca materinya lalu selesaikan ${q.questions.length} soal latihan.`, obj: [{ t: 'lesson', id: q.id, txt: 'Selesaikan pelajaran ' + q.lesson[0] }] };
  }));
}
const vQuestNpc = (q, j) => Number.isInteger(q.npc) ? q.npc : [0, 3, 1, 2][j % 4];
// --- Status quest -----------------------------------------------------------------------
const vDone = () => (typeof user !== 'undefined' ? user.done.length : 0);
function vQState(id) {
  const q = VQ[id]; if (!q) return 'locked';
  if (q.lesson != null) { if (user.done.includes(q.lesson)) return 'done'; if (V.quests[id]) return V.quests[id]; const prev = worlds[q.world].quests.slice(0, q.order).every(x => user.done.includes(x.id)); return prev ? 'avail' : 'locked'; }
  if (V.quests[id]) return V.quests[id];
  return !q.need || q.need() ? 'avail' : 'locked';
}
function vObjDone(qid, i) {
  const o = VQ[qid].obj[i], p = (V.prog[qid] || [])[i] || 0;
  if (o.t === 'lesson') return user.done.includes(o.id);
  if (o.t === 'count') return vDone() >= o.n;
  if (o.t === 'collect') return p >= o.n;
  return p > 0;
}
function vCurObj(qid) { const q = VQ[qid]; for (let i = 0; i < q.obj.length; i++) if (!vObjDone(qid, i)) return i; return -1; }
function vObjText(qid, i) { const o = VQ[qid].obj[i], p = (V.prog[qid] || [])[i] || 0; return o.t === 'collect' ? `${o.txt} (${Math.min(p, o.n)}/${o.n})` : o.t === 'count' ? `${o.txt} (${Math.min(vDone(), o.n)}/${o.n})` : o.txt; }
function vAccept(id) {
  V.quests[id] = 'active'; V.prog[id] = VQ[id].obj.map(() => 0); V.tracked = id;
  vToast((VQ[id].main ? '★ Quest utama: ' : 'Quest baru: ') + VQ[id].title); vCheck(id); vSave();
}
function vComplete(id) {
  const q = VQ[id]; V.quests[id] = 'done';
  if (V.tracked === id) V.tracked = vActive()[0] || null;
  vToast(`✓ Quest selesai: ${q.title} · +${q.xp} XP`); if (typeof chrome === 'function' && typeof route === 'function') chrome(route().name); vSave(); vGame?.burst();
}
function vCheck(id) { // setelah progres berubah
  if (V.quests[id] !== 'active') return;
  if (vCurObj(id) === -1) { if (VQ[id].ret) { V.quests[id] = 'ready'; vToast('Kembali ke ' + vNpc(VQ[id].giver).name + ' untuk hadiahmu'); } else vComplete(id); }
}
function vEvent(t, key) { // enter / talk / get
  for (const id of vActive()) {
    const i = vCurObj(id); if (i < 0) continue; const o = VQ[id].obj[i];
    if (o.t === t && (o.b === key || o.npc === key || o.item === key)) { V.prog[id][i] = (V.prog[id][i] || 0) + 1; vCheck(id); }
  }
}
const vActive = () => Object.keys(V.quests).filter(id => V.quests[id] === 'active' || V.quests[id] === 'ready');
function vSyncLessons() { // pelajaran yang selesai lewat kuis
  vLessonQuests();
  for (const id of Object.keys(VQ)) { const q = VQ[id]; if (q.lesson != null && V.quests[id] === 'active' && user.done.includes(q.lesson)) { V.quests[id] = 'done'; vToast(`✓ Quest utama selesai: ${q.title}`); if (V.tracked === id) V.tracked = vActive()[0] || null; } }
  for (const id of vActive()) vCheck(id);
}
const vNpc = id => VN.find(n => n.id === id);
function vNextLesson(k) { return worlds[k]?.quests.find(q => !user.done.includes(q.id)); }
function vMark(n) {
  const mine = Object.keys(VQ).filter(id => VQ[id].giver === n.id);
  if (mine.some(id => V.quests[id] === 'ready')) return 'ready';
  if (vActive().some(id => { const i = vCurObj(id); return i >= 0 && VQ[id].obj[i].t === 'talk' && VQ[id].obj[i].npc === n.id; })) return 'prog';
  if (mine.some(id => VQ[id].main && vQState(id) === 'avail')) return 'gold';
  if (mine.some(id => vQState(id) === 'avail')) return 'new';
  if (mine.some(id => V.quests[id] === 'active')) return 'prog';
  return null;
}
// Progres dunia disimpan di profil akun (field adventure, divalidasi server). Simpan ditunda sedikit agar hemat permintaan.
let vSaveTimer = 0;
function vSave() {
  if (typeof user === 'undefined' || !user) return;
  const quests = {}; for (const [k, v] of Object.entries(V.quests)) if (!VQ[k] || VQ[k].lesson == null) quests[k] = v;
  user.adventure = { quests, prog: V.prog, got: V.got };
  clearTimeout(vSaveTimer); vSaveTimer = setTimeout(() => { if (typeof save === 'function') save(p => { p.adventure = JSON.parse(JSON.stringify(user.adventure)); }); }, 700);
}
function vLoad() { const a = (typeof user !== 'undefined' && user && user.adventure) || {}; Object.assign(V, { quests: { ...(a.quests || {}) }, prog: JSON.parse(JSON.stringify(a.prog || {})), got: { ...(a.got || {}) }, tracked: null }); V.tracked = Object.keys(V.quests).find(k => V.quests[k] !== 'done') || (V.quests.m0 ? null : 'm0'); }
function vReset() { Object.assign(V, { scene: 'world', x: 1024, y: 872, at: {}, quests: {}, prog: {}, got: {}, tracked: 'm0', zone: null, intro: false, loaded: false, atlasAt: 0 }); }
const vSideXP = () => Object.keys(V.quests).reduce((a, k) => a + (V.quests[k] === 'done' && VQ[k] && VQ[k].lesson == null ? VQ[k].xp : 0), 0);

// --- Adegan: dasar --------------------------------------------------------------------
function vScene(id, w, h, name) {
  const [mc, m] = vcv(w / VCELL, h / VCELL), [nc, nt] = vcv(w / VCELL, h / VCELL), [gc, g] = vcv(w, h);
  return { id, w, h, name, ground: gc, g, mc, m, nc, nt, mask: null, mw: mc.width, mh: mc.height, objs: [], doors: [], signs: [], shimmer: [], anims: [], smoke: [], critters: [] };
}
function vBlk(S, x, y, w, h) { S.m.fillStyle = '#000'; S.m.fillRect(x / VCELL, y / VCELL, w / VCELL, h / VCELL); }
function vClear(S, x, y, w, h) { S.m.clearRect(x / VCELL, y / VCELL, w / VCELL, h / VCELL); }
function vNoTree(S, x, y, w, h) { S.nt.fillStyle = '#000'; S.nt.fillRect(x / VCELL, y / VCELL, w / VCELL, h / VCELL); }
function vObj(S, spr, x, y, o = {}) {
  const cv = spr.cv || spr, ax = spr.ax ?? cv.width / 2, ay = spr.ay ?? cv.height;
  const ob = { cv, x, y, ax, ay, frames: o.frames, ms: o.ms || 200, front: o.front || 0 };
  S.objs.push(ob);
  if (o.col) vBlk(S, x + o.col[0], y + o.col[1], o.col[2], o.col[3]);
  if (o.shadow !== false && S.id === 'world') { S.g.fillStyle = '#1d3a2a33'; const w = o.sw || cv.width * .8; S.g.beginPath(); S.g.ellipse(x, y - 1, w / 2, Math.max(2, w / 9), 0, 0, Math.PI * 2); S.g.fill(); }
  vNoTree(S, x - cv.width / 2 - 4, y - 14, cv.width + 8, 22);
  return ob;
}
function vFinish(S) {
  const d = S.m.getImageData(0, 0, S.mw, S.mh).data; S.mask = new Uint8Array(S.mw * S.mh); for (let i = 0; i < S.mask.length; i++) S.mask[i] = d[i * 4 + 3] > 90 ? 1 : 0;
  S.objs.sort((a, b) => a.y - b.y);
}
const vSolid = (S, x, y) => { const cx = x / VCELL | 0, cy = y / VCELL | 0; return cx < 0 || cy < 0 || cx >= S.mw || cy >= S.mh || S.mask[cy * S.mw + cx] === 1; };

// --- Adegan: dunia luar ----------------------------------------------------------------
let VWORLD = null;
function vBuildWorld() {
  if (VWORLD) return VWORLD;
  const S = vScene('world', VWW, VWH, 'NAHWUTOPIA'), g = S.g, rnd = vRng(2026);
  // 1. rumput bertekstur (blok 2×2)
  const img = g.createImageData(VWW, VWH), a = img.data, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const GR = VP.grass.map(hex), FR = VP.forest.map(hex);
  for (let by = 0; by < VWH; by += 2) for (let bx = 0; bx < VWW; bx += 2) {
    const n = Math.sin(bx * .011 + Math.cos(by * .009) * 2.2) * .5 + Math.sin(by * .015 + bx * .006) * .5, h = ((bx * 73856093) ^ (by * 19349663)) >>> 0, dz = (h % 97) / 97;
    const forest = bx < 860 && by > 1040 + Math.sin(bx * .03) * 26, P = forest ? FR : GR;
    let k = n > .45 ? 0 : n > -.1 ? 1 : n > -.6 ? 2 : 3; if (dz < .07) k = Math.max(0, k - 1); else if (dz > .93) k = Math.min(3, k + 1);
    const c = P[k]; for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) { const i = ((by + yy) * VWW + bx + xx) * 4; a[i] = c[0]; a[i + 1] = c[1]; a[i + 2] = c[2]; a[i + 3] = 255; }
  }
  g.putImageData(img, 0, 0);
  // 2. air: laut timur, sungai hutan, kolam oasis
  const sea = [[1812, 560], [1796, 640], [1808, 720], [1796, 820], [1792, 1000], [1786, 1160], [1792, 1300], [1780, 1420], [1790, 1536], [2048, 1536], [2048, 520], [1940, 540]];
  const river = [[-10, 1124], [140, 1146], [300, 1116], [470, 1164], [630, 1176], [748, 1214], [790, 1320], [772, 1440], [792, 1546]];
  const seaPath = new Path2D(); sea.forEach(([x, y], i) => i ? seaPath.lineTo(x, y) : seaPath.moveTo(x, y)); seaPath.closePath();
  const riverPath = new Path2D(); river.forEach(([x, y], i) => i ? riverPath.lineTo(x, y) : riverPath.moveTo(x, y));
  const pond = new Path2D(); pond.ellipse(250, 1330, 82, 44, 0, 0, Math.PI * 2);
  const waterDraw = (ctx, col, grow) => { ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = grow * 2 || 1; ctx.fill(seaPath); if (grow) ctx.stroke(seaPath); ctx.lineWidth = 36 + grow * 2; ctx.stroke(riverPath); ctx.fill(pond); ctx.lineWidth = grow * 2 || 1; if (grow) ctx.stroke(pond); };
  waterDraw(g, VP.sandD, 15); waterDraw(g, VP.sand, 12); waterDraw(g, VP.waterL, 3); waterDraw(g, VP.water, 0);
  g.save(); g.translate(46, 0); g.fillStyle = VP.waterD; g.fill(seaPath); g.translate(70, 0); g.fillStyle = VP.waterDD; g.fill(seaPath); g.restore();
  g.save(); g.strokeStyle = VP.waterD; g.lineWidth = 14; g.lineCap = 'round'; g.stroke(riverPath); g.fillStyle = VP.waterD; g.beginPath(); g.ellipse(250, 1334, 52, 24, 0, 0, Math.PI * 2); g.fill(); g.restore();
  // masker tabrakan air
  S.m.save(); S.m.scale(1 / VCELL, 1 / VCELL); S.m.fillStyle = '#000'; S.m.strokeStyle = '#000'; S.m.lineCap = 'round'; S.m.lineJoin = 'round'; S.m.translate(6, 0); S.m.fill(seaPath); S.m.translate(-6, 0); S.m.lineWidth = 30; S.m.stroke(riverPath); S.m.beginPath(); S.m.ellipse(250, 1330, 76, 38, 0, 0, Math.PI * 2); S.m.fill(); S.m.restore();
  S.nt.save(); S.nt.scale(1 / VCELL, 1 / VCELL); S.nt.fillStyle = '#000'; S.nt.strokeStyle = '#000'; S.nt.lineCap = 'round'; S.nt.translate(-30, 0); S.nt.fill(seaPath); S.nt.translate(30, 0); S.nt.lineWidth = 70; S.nt.stroke(riverPath); S.nt.beginPath(); S.nt.ellipse(250, 1330, 110, 70, 0, 0, Math.PI * 2); S.nt.fill(); S.nt.restore();
  // titik kilau air (dipakai animasi)
  const wd = (() => { const [c2, g2] = vcv(VWW / 8, VWH / 8); g2.scale(1 / 8, 1 / 8); waterDraw(g2, '#000', 0); return g2.getImageData(0, 0, c2.width, c2.height).data; })();
  for (let i = 0; i < 1400 && S.shimmer.length < 520; i++) { const x = rnd() * VWW, y = rnd() * VWH; if (wd[((y / 8 | 0) * (VWW / 8) + (x / 8 | 0)) * 4 + 3] > 200) S.shimmer.push([x, y, rnd() * 6.28, 3 + rnd() * 5 | 0]); }
  // 3. jalan batu & tanah
  const road = new Path2D(), dirt = new Path2D();
  const rr = [[1000, 330, 48, 920], [110, 766, 1700, 48], [292, 468, 1548, 40], [150, 752, 700, 262], [1470, 690, 340, 576], [940, 330, 168, 30], [1080, 712, 200, 50]];
  rr.forEach(r => road.rect(...r)); road.moveTo(1184, 790); road.arc(1024, 790, 160, 0, Math.PI * 2);
  [[1048, 1250, 380, 34], [1410, 1250, 70, 34], [380, 1250, 620, 34], [1000, 1250, 48, 260], [380, 1250, 34, 120], [140, 1430, 260, 30], [366, 1340, 36, 110], [770, 330, 0, 0]].forEach(r => dirt.rect(...r));
  dirt.moveTo(560, 708); dirt.rect(500, 508, 40, 258);
  S.nt.save(); S.nt.scale(1 / VCELL, 1 / VCELL); S.nt.fillStyle = '#000'; S.nt.fill(road); S.nt.fill(dirt); S.nt.restore();
  g.fillStyle = VP.dirt[1]; g.fill(dirt); g.save(); g.clip(dirt); for (let i = 0; i < 2600; i++) { const x = 100 + rnd() * 1500, y = 500 + rnd() * 1030; vR(g, x, y, 2, 1, rnd() < .5 ? VP.dirt[0] : VP.dirt[2]); } g.restore();
  g.fillStyle = VP.mortar; g.fill(road); g.save(); g.clip(road);
  for (const r of [...rr, [864, 630, 320, 320]]) for (let y = r[1], row = 0; y < r[1] + r[3]; y += 7, row++) { let x = r[0] - (row % 2) * 5; while (x < r[0] + r[2]) { const w = 7 + (rnd() * 5 | 0), c = VP.stone[rnd() * 4 | 0]; vR(g, x + 1, y + 1, w - 1, 5, c); vR(g, x + 1, y + 1, w - 1, 1, '#f2ead8'); vR(g, x + 1, y + 5, w - 1, 1, '#a39680'); x += w; } }
  g.restore();
  // jembatan kayu di sungai hutan
  const plank = (x, y, w, h, vert) => { vR(g, x, y, w, h, '#b07a44'); for (let i = 0; i < (vert ? h : w); i += 5) vert ? vR(g, x, y + i, w, 1, '#7a4a26') : vR(g, x + i, y, 1, h, '#7a4a26'); vR(g, x, y, vert ? 2 : w, vert ? h : 2, '#6e3c22'); vR(g, vert ? x + w - 2 : x, vert ? y : y + h - 2, vert ? 2 : w, vert ? h : 2, '#6e3c22'); };
  plank(736, 1240, 92, 54, false); vClear(S, 736, 1244, 92, 46); vBlk(S, 736, 1236, 92, 6); vBlk(S, 736, 1290, 92, 6);
  plank(140, 1188, 50, 30, false); vClear(S, 140, 1188, 50, 30);
  // dermaga
  plank(1770, 836, 44, 470, true); vClear(S, 1770, 836, 44, 470);
  plank(1810, 876, 186, 26, false); vClear(S, 1810, 876, 186, 26); plank(1810, 1080, 214, 26, false); vClear(S, 1810, 1080, 214, 26); plank(1810, 1262, 120, 24, false); vClear(S, 1810, 1262, 120, 24);
  for (const [x, y] of [[1990, 874], [1990, 900], [2018, 1078], [2018, 1104], [1924, 1260], [1924, 1284]]) vR(g, x, y, 5, 5, '#5a3418');
  vNoTree(S, 1740, 800, 300, 520);
  // 4. ladang, kandang, kebun istana
  const field = (x, y, w, h, kind) => { vR(g, x, y, w, h, '#8a5a34'); for (let yy = y + 3; yy < y + h - 2; yy += 8) { vR(g, x + 2, yy, w - 4, 3, '#6e4426'); for (let xx = x + 4; xx < x + w - 4; xx += kind === 'pumpkin' ? 14 : 6) { if (kind === 'wheat') { vR(g, xx, yy - 5, 2, 6, '#f0cc5a'); vR(g, xx, yy - 6, 2, 2, '#ffe9a0'); } else if (kind === 'pumpkin') { vR(g, xx, yy - 3, 7, 5, '#ff8a1f'); vR(g, xx + 1, yy - 3, 2, 2, '#ffb05a'); vR(g, xx + 3, yy - 5, 1, 2, '#3f8a3e'); } else { vR(g, xx, yy - 3, 4, 3, '#58b04e'); vR(g, xx + 1, yy - 4, 2, 1, '#9ade66'); } } } vBlk(S, x, y, w, h); vNoTree(S, x - 10, y - 10, w + 20, h + 20); };
  field(1100, 1310, 170, 130, 'wheat'); field(1290, 1310, 150, 130, 'veg'); field(1100, 1150, 50, 70, 'pumpkin');
  // kandang ayam
  vR(g, 1462, 1306, 140, 108, '#b8a070'); for (let i = 0; i < 160; i++) vR(g, 1464 + rnd() * 136, 1308 + rnd() * 104, 2, 1, '#d4bc88');
  vObj(S, vFenceH(140), 1532, 1418, { col: [-70, -4, 140, 6], shadow: false }); vObj(S, vFenceH(56), 1490, 1306, { col: [-28, -4, 56, 6], shadow: false }); vObj(S, vFenceH(56), 1574, 1306, { col: [-28, -4, 56, 6], shadow: false });
  vObj(S, vFenceV(112), 1462, 1418, { col: [0, -112, 4, 112], shadow: false }); vObj(S, vFenceV(112), 1600, 1418, { col: [0, -112, 4, 112], shadow: false });
  vNoTree(S, 1450, 1290, 170, 140);
  for (let i = 0; i < 5; i++) S.critters.push({ kind: 'chicken', x: 1480 + rnd() * 100, y: 1330 + rnd() * 70, box: [1470, 1318, 124, 92], t: rnd() * 3, f: 0, dir: 1 });
  for (let i = 0; i < 3; i++) S.critters.push({ kind: 'cow', x: 1120 + i * 70, y: 1490, box: [1100, 1470, 330, 46], t: rnd() * 3, f: 0, dir: 1 });
  // 5. air mancur kristal di alun-alun
  for (let a2 = 0; a2 < 64; a2++) { const ang = a2 / 64 * Math.PI * 2, x = 1024 + Math.cos(ang) * 64, y = 790 + Math.sin(ang) * 44; vR(g, x - 3, y - 2, 6, 5, '#4fa83a'); vR(g, x - 1, y - 2, 2, 2, ['#ff6a8a', '#ffd23f', '#b874ff', '#ffffff'][a2 % 4]); }
  const fountain = (f) => { const [c, gg] = vcv(108, 96); vEll(gg, 54, 70, 50, 24, '#9a8e7a'); vEll(gg, 54, 68, 48, 22, '#d8cfbf'); vEll(gg, 54, 69, 42, 18, '#2f8fd8'); vEll(gg, 54, 67, 40, 15, '#56c8ff'); for (let i = 0; i < 6; i++) { const x = 20 + ((i * 13 + f * 5) % 68), y = 62 + (i * 7 + f * 3) % 12; vR(gg, x, y, 4, 1, '#c4f2ff'); } vR(gg, 46, 46, 16, 24, '#c8bca8'); vR(gg, 42, 44, 24, 5, '#e2d9c8'); vR(gg, 46, 46, 3, 24, '#e8e0d0'); vEll(gg, 54, 44, 12, 4, '#56c8ff'); return vFin(c); };
  const fFrames = [0, 1, 2, 3].map(fountain);
  vObj(S, { cv: fFrames[0], ax: 54, ay: 92 }, 1024, 814, { frames: fFrames, ms: 220, col: [-46, -40, 92, 40], sw: 96 });
  const crys = [0, 1, 2, 3].map(f => vCrystal(f));
  vObj(S, { cv: crys[0], ax: 10, ay: 34 }, 1024, 815, { frames: crys, ms: 260, shadow: false, front: -44 });
  S.anims.push({ kind: 'sparkle', x: 1024, y: 760, r: 26 });
  // 6. bangunan
  const doorOf = (b, spr) => { b.door = [b.x + (spr.doorX || 0), b.y]; };
  for (const b of VB) {
    if (b.inner || b.parent) continue;
    if (b.castle) { const spr = vCastle(); vObj(S, spr, b.x, b.y, { col: [-176, -64, 352, 60], sw: 330 }); vBlk(S, b.x - 150, b.y - 160, 300, 100); b.door = [b.x, b.y]; vNoTree(S, b.x - 200, b.y - 220, 400, 240); continue; }
    if (b.light) { const spr = vLighthouse(); vObj(S, spr, b.x, b.y, { col: [-20, -14, 40, 14] }); b.door = [b.x, b.y]; S.anims.push({ kind: 'beam', x: b.x, y: b.y + spr.lamp[1] }); continue; }
    if (b.cave) { const spr = vCave(); vObj(S, { cv: spr, ax: 32, ay: 44 }, b.x, b.y, { col: [-30, -18, 60, 14], shadow: false }); vBlk(S, b.x - 30, b.y - 18, 16, 18); vBlk(S, b.x + 14, b.y - 18, 16, 18); b.door = [b.x, b.y]; continue; }
    const spr = vHouse({ ...b.h, seed: b.x + b.y }); doorOf(b, spr);
    vObj(S, spr, b.x, b.y, { col: [-spr.w / 2, -spr.depth, spr.w, spr.depth], sw: spr.w + 8 });
    if (spr.chimney) S.smoke.push({ x: b.x + spr.chimney[0], y: b.y + spr.chimney[1], t: rnd() * 3 });
    if (spr.towerTop != null && b.id === 'akademi') S.anims.push({ kind: 'orb', x: b.x, y: b.y + spr.towerTop - 12 });
  }
  for (const b of VB) if (b.door && !b.inner && !b.parent) S.doors.push({ x: b.door[0], y: b.door[1] + 8, to: b.id, label: b.name });
  // rumah hiasan (terkunci)
  const deco = [[1620, 462, { w: 72, wall: 34, roof: 30, roofC: 'orange', chimney: true }, 'Rumah Keluarga Yasin'], [1760, 462, { w: 70, wall: 34, roof: 30, roofC: 'teal' }, 'Rumah Pak Lurah Tua'],
    [1340, 652, { w: 72, wall: 34, roof: 30, roofC: 'green', chimney: true }, 'Rumah Bu Rina'], [1500, 652, { w: 70, wall: 34, roof: 30, roofC: 'pink' }, 'Rumah Pelukis Sinta'],
    [722, 1004, { w: 78, wall: 38, roof: 30, roofC: 'red', awning: ['#ec5c44', '#ffffff'], sign: '#e8423c' }, 'Kedai Kurma']];
  for (const [x, y, o, nm] of deco) { const spr = vHouse({ ...o, seed: x * 3 + y }); vObj(S, spr, x, y, { col: [-spr.w / 2, -spr.depth, spr.w, spr.depth], sw: spr.w + 8 }); if (spr.chimney) S.smoke.push({ x: x + spr.chimney[0], y: y + spr.chimney[1], t: rnd() * 3 }); S.signs.push({ x, y: y + 8, label: 'Ketuk', text: `${nm} — pemiliknya sedang tidak di rumah. Pintunya terkunci.` }); }
  // kincir angin
  const wm = vWindmillBase(); vObj(S, wm, 1166, 1236, { col: [-16, -14, 32, 14] });
  const blades = [0, 1, 2, 3, 4, 5].map(i => vWindmillBlades(i * Math.PI / 12));
  vObj(S, { cv: blades[0], ax: 32, ay: 32 + 50 }, 1166, 1237, { frames: blades, ms: 160, shadow: false, front: 0 });
  S.signs.push({ x: 1166, y: 1246, label: 'Lihat', text: 'Kincir angin memutar batu penggiling gandum. Angin hari ini bertiup dari laut.' });
  // kapal & perahu
  for (const [x, y, sail, em] of [[1930, 960, '#fff4e4', '#e8423c'], [1962, 1170, '#ffe9c0', '#3d6be0']]) { const fr = [0, 1].map(f => vShip(f, sail, em)); vObj(S, { cv: fr[0], ax: 59, ay: 86 }, x, y, { frames: fr, ms: 700, shadow: false }); }
  for (const [x, y, s] of [[1860, 1010, 1], [1890, 1312, 2], [1980, 820, 0]]) vObj(S, { cv: vBoat(s), ax: 17, ay: 13 }, x, y, { shadow: false });
  S.signs.push({ x: 1880, y: 1076, label: 'Lihat', text: 'Kapal “Bintang Waktu”. Kelak menjadi kapal penghubung ke pulau-pulau lain.' });
  // 7. properti
  const P = (spr, x, y, col, o = {}) => vObj(S, spr, x, y, { col, ...o });
  const pf = [0, 1, 2, 3].map(vPortal); P({ cv: pf[0], ax: 22, ay: 46 }, 1110, 1004, [-20, -6, 40, 6], { frames: pf, ms: 180 }); S.signs.push({ x: 1110, y: 1014, label: 'Atlas', atlas: true });
  P(vBoard(), 900, 712, [-16, -4, 32, 5]); S.signs.push({ x: 900, y: 722, label: 'Baca', board: true });
  for (let i = 0; i < 8; i++) { const ang = i / 8 * Math.PI * 2 + .39, x = 1024 + Math.cos(ang) * 132, y = 790 + Math.sin(ang) * 116; if (Math.abs(x - 1024) < 40) continue; const fr = [vLamp(1), vLamp(0)]; P({ cv: fr[0], ax: 5, ay: 32 }, x, y, [-3, -3, 6, 3], { frames: fr, ms: 600 + i * 40 }); }
  P(vBench(), 952, 868, [-12, -4, 24, 4]); P(vBench(), 1096, 868, [-12, -4, 24, 4]); P(vBench(), 952, 722, [-12, -4, 24, 4]);
  for (const [x, y, a1, a2, goods] of [[892, 916, '#ffd23f', '#e8423c', ['#ff5a3c', '#ffd23f', '#7ccc4c']], [1156, 916, '#5274dc', '#ffffff', ['#b874ff', '#6ad8ff', '#ff8fb8']],
    [520, 906, '#ffbc5a', '#c03c36', ['#d88a3a', '#f0b060', '#c86a3a']], [396, 880, '#58b04e', '#ffffff', ['#ff5a3c', '#ffd23f', '#ff9a3c']], [646, 880, '#3cb2a6', '#ffe17a', ['#6ad8ff', '#ffffff', '#ffd23f']], [300, 900, '#a858d4', '#ffd23f', ['#ff8fb8', '#b874ff', '#fff']],
    [1530, 860, '#3a50b0', '#ffffff', ['#9ad8ff', '#c0c0d0', '#7cc4f0']]]) P(vStall(a1, a2, goods, x), x, y, [-19, -12, 38, 10]);
  for (const [x, y] of [[180, 790], [802, 790], [450, 960], [600, 960], [700, 860], [1490, 820], [1500, 960], [1700, 840], [1730, 1110], [1520, 1120], [1600, 1250], [1750, 1240], [1430, 960], [1100, 1220]]) { P(vBarrel(), x, y, [-6, -4, 12, 4]); if ((x + y) % 3) P(vCrate(), x + 14, y + 4, [-7, -4, 14, 4]); }
  for (const [x, y] of [[1690, 960], [1716, 970], [1700, 1250], [1520, 1180], [1560, 1190], [1400, 1300], [880, 960], [1060, 1240]]) P(vSack(), x, y, [-5, -3, 10, 3]);
  for (const [x, y, c] of [[156, 760, '#ff6a8a'], [810, 760, '#ffd23f'], [1110, 512, '#b874ff'], [1268, 512, '#ff6a8a'], [1410, 512, '#ffd23f'], [1550, 512, '#ff9a3c'], [354, 512, '#ffd23f'], [490, 512, '#ff6a8a'], [612, 512, '#b874ff'], [748, 512, '#ffd23f']]) P(vPot(c), x, y, [-4, -3, 8, 3]);
  // kebun akademi
  P(vBookStatue(), 520, 616, [-12, -8, 24, 8]); const kc = [0, 1, 2, 3].map(f => vCrystal(f, ['#f4d8ff', '#c08aff', '#7a4ad8'])); P(vPedestal(), 380, 618, [-10, -6, 20, 6]); P({ cv: kc[0], ax: 10, ay: 34 }, 380, 619, null, { frames: kc, ms: 280, shadow: false, front: -14 });
  S.signs.push({ x: 380, y: 628, label: 'Sentuh', text: 'Kristal Pengetahuan berdenyut pelan. Setiap pelajaran yang kamu tuntaskan membuatnya bersinar lebih terang.' });
  S.signs.push({ x: 520, y: 626, label: 'Baca', text: 'Prasasti Kitab Terbuka: “Kalam adalah lafaz yang tersusun dan berfaedah.”' });
  P(vBench(), 450, 660, [-12, -4, 24, 4]); P(vBench(), 600, 660, [-12, -4, 24, 4]); P(vWell(), 1260, 590, [-11, -6, 22, 6]);
  for (const [x, y, w] of [[300, 560, 60], [640, 560, 60], [430, 700, 50], [580, 700, 50], [1150, 580, 48], [1426, 580, 56], [880, 300, 60], [1168, 300, 60], [780, 250, 48], [1270, 250, 48]]) P(vFlowerBed(w, x), x, y, [-w / 2, -4, w, 5], { shadow: false });
  for (const [x, y] of [[770, 320], [810, 320], [1240, 320], [1280, 320], [790, 200], [1258, 200], [740, 280], [1310, 280]]) P(vBush(x, '#ff8fb8'), x, y, [-10, -5, 20, 5]);
  for (const [x, y] of [[1130, 620], [1460, 620], [1240, 690], [1600, 620], [1680, 560], [1100, 560]]) P(vBush(x + y, (x + y) % 2 ? '#ffd23f' : null), x, y, [-10, -5, 20, 5]);
  // pagar rumah kampung
  for (const [x, y, w] of [[1150, 520, 30], [1250, 520, 40], [1300, 520, 40], [1430, 520, 40], [1530, 520, 40]]) P(vFenceH(w), x, y, [-w / 2, -4, w, 5], { shadow: false });
  // perkemahan Rania, gua, oasis
  P(vTent(), 432, 1352, [-18, -14, 36, 14]); const cf = [0, 1, 2].map(vCampfire); P({ cv: cf[0], ax: 9, ay: 17 }, 460, 1384, [-7, -4, 14, 4], { frames: cf, ms: 140 }); P(vSignpost('#3cb2a6'), 400, 1272, [-2, -3, 4, 3]);
  S.signs.push({ x: 400, y: 1282, label: 'Baca', text: '⇐ Oasis kecil · ⇓ Gua Kristal · ⇒ Jembatan ke Ladang Kota' });
  for (const [x, y] of [[170, 1290], [330, 1296], [180, 1376], [320, 1380], [250, 1388]]) P(vPalm(x), x, y, [-4, -4, 8, 4]);
  for (let i = 0; i < 26; i++) { const x = 40 + rnd() * 780, y = 1100 + rnd() * 420; P(vMushroom(i), x, y, null, { shadow: false }); }
  for (const [x, y, b] of [[96, 1420, 1], [560, 1490, 0], [690, 1300, 1], [210, 1240, 0], [1700, 640, 1], [1820, 660, 0], [640, 1060, 0], [1640, 1450, 1], [1720, 1400, 0]]) P(vRock(x, !!b), x, y, b ? [-12, -6, 24, 6] : [-6, -3, 12, 3]);
  for (const [x, y] of [[1000, 1504], [1020, 1504]]) P(vHay(), x, y, [-10, -4, 20, 4]);
  P(vHay(), 1400, 1290, [-10, -4, 20, 4]); P(vHay(), 1532, 1210, [-10, -4, 20, 4]); P(vSignpost('#ffd23f'), 1072, 1240, [-2, -3, 4, 3]);
  S.signs.push({ x: 1072, y: 1250, label: 'Baca', text: '⇒ Ladang Kota · ⇐ Hutan Lumut · ⇑ Alun-alun' });
  P(vSignpost('#e8423c'), 1040, 548, [-2, -3, 4, 3]); S.signs.push({ x: 1040, y: 558, label: 'Baca', text: '⇑ Istana · ⇐ Akademi & Perpustakaan · ⇒ Kampung Kristal · ⇓ Alun-alun & Portal Pulau' });
  S.signs.push({ x: 1024, y: 826, label: 'Lihat', text: 'Air Mancur Kristal — landmark NAHWUTOPIA. Konon kristalnya menyimpan cahaya dari setiap kata yang dipelajari.' });
  // 8. pohon: batas dunia + hutan + hiasan
  vFinishNoTree(S);
  const tree = (x, y, kind) => { if (!vTreeOk(S, x, y)) return false; const spr = kind === 'pine' ? vPine(x * 7 + y) : vTree(kind, x * 13 + y * 7); vObj(S, { cv: spr, ax: spr.width / 2, ay: spr.height - 3 }, x, y, { col: [-6, -6, 12, 6], sw: 30 }); vNoTree(S, x - 12, y - 10, 24, 14); return true; };
  for (let x = 20; x < VWW; x += 30 + rnd() * 10) for (const y of [36, 96]) tree(x + rnd() * 10, y + rnd() * 14, rnd() < .3 ? 'pine' : 'green');
  for (let y = 120; y < 1100; y += 32 + rnd() * 10) { tree(26 + rnd() * 20, y, 'green'); tree(76 + rnd() * 10, y + 16, rnd() < .5 ? 'green' : 'mint'); }
  for (let y = 120; y < 560; y += 34) tree(1990 + rnd() * 30, y, 'green');
  for (let y = 1470; y < VWH + 20; y += 24) for (let x = 840; x < 1780; x += 34 + rnd() * 10) tree(x + rnd() * 8, y + rnd() * 10, rnd() < .25 ? 'autumn' : 'green');
  for (let i = 0; i < 900; i++) { const x = 20 + rnd() * 830, y = 1060 + rnd() * 470; tree(x, y, rnd() < .25 ? 'pine' : rnd() < .2 ? 'mint' : 'forest'); }
  for (const [x, y, k] of [[860, 620, 'pink'], [1188, 940, 'pink'], [860, 966, 'autumn'], [1190, 600, 'green'], [300, 640, 'pink'], [700, 640, 'pink'], [180, 560, 'green'], [760, 580, 'autumn'],
    [1960, 640, 'green'], [1650, 700, 'green'], [1240, 1100, 'autumn'], [1520, 1100, 'green'], [1660, 1310, 'green'], [1700, 1360, 'autumn'], [860, 1100, 'green'], [900, 1300, 'green'], [900, 1420, 'autumn'],
    [150, 680, 'green'], [820, 420, 'green'], [1290, 420, 'pink'], [1900, 420, 'autumn'], [1860, 300, 'green'], [1700, 280, 'pink'], [1500, 300, 'green'], [1300, 260, 'autumn'], [1400, 350, 'green'],
    [600, 300, 'green'], [440, 280, 'autumn'], [300, 330, 'pink'], [200, 400, 'green'], [700, 230, 'mint'], [1600, 380, 'mint'], [1460, 960, 'pink'], [1400, 880, 'green'], [1290, 1000, 'green'], [1340, 920, 'autumn']]) tree(x, y, k);
  // kelompok pohon & semak di padang (di luar hutan)
  for (let i = 0; i < 700; i++) { const x = 120 + rnd() * 1680, y = 130 + rnd() * 1360; if (x < 860 && y > 1040) continue; if (rnd() < .45) tree(x, y, ['green', 'pink', 'autumn', 'mint', 'green'][rnd() * 5 | 0]); else if (vTreeOk(S, x, y)) { vObj(S, vBush(i, rnd() < .5 ? ['#ff8fb8', '#ffd23f', '#ffffff', '#b874ff'][i % 4] : null), x, y, { col: [-9, -4, 18, 4] }); vNoTree(S, x - 12, y - 8, 24, 12); } }
  for (let i = 0; i < 160; i++) { const x = 120 + rnd() * 1680, y = 130 + rnd() * 1360; if (!vTreeOk(S, x, y)) continue; for (let k = 0; k < 9; k++) { const fx = x + rnd() * 18 - 9, fy = y + rnd() * 10 - 5; vR(g, fx, fy + 2, 1, 2, '#3f8a3e'); vR(g, fx, fy, 2, 2, ['#ff6a8a', '#ffd23f', '#ffffff', '#b874ff'][(i + k) % 4]); } }
  // rumput & bunga kecil
  for (let i = 0; i < 2400; i++) { const x = rnd() * VWW, y = rnd() * VWH; if (!vTreeOk(S, x, y)) continue; if (rnd() < .7) g.drawImage(vTuft(i), x | 0, y | 0); else { vR(g, x, y, 2, 2, ['#ff6a8a', '#ffd23f', '#ffffff', '#b874ff', '#6ad0ff'][i % 5]); vR(g, x, y + 2, 1, 2, '#3f8a3e'); } }
  for (let i = 0; i < 7; i++) S.critters.push({ kind: 'fly', x: 300 + rnd() * 1400, y: 300 + rnd() * 1000, t: rnd() * 6, col: ['#ff9ad0', '#ffd23f', '#9ad8ff', '#ffffff'][i % 4] });
  // batas dunia
  vBlk(S, 0, 0, VWW, 24); vBlk(S, 0, 0, 16, VWH); vBlk(S, VWW - 8, 0, 8, VWH); vBlk(S, 0, VWH - 10, VWW, 10);
  vFinish(S);
  S.root = 'world';
  return VWORLD = S;
}
function vFinishNoTree(S) { const d = S.nt.getImageData(0, 0, S.mw, S.mh).data; S._nt = d; }
function vTreeOk(S, x, y) {
  const cx = x / VCELL | 0, cy = y / VCELL | 0; if (cx < 2 || cy < 2 || cx >= S.mw - 2 || cy >= S.mh - 2) return false;
  const d = S.nt.getImageData(cx - 2, cy - 2, 5, 4).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) return false;
  const m = S.m.getImageData(cx - 1, cy - 1, 3, 2).data; for (let i = 3; i < m.length; i += 4) if (m[i] > 60) return false; return true;
}

// --- Adegan: interior ---------------------------------------------------------------------
const VINT = {};
const VROOMS = { house: [240, 176, 'wood'], shop: [256, 176, 'wood'], potion: [256, 176, 'stone'], smith: [256, 176, 'stone'], boutique: [256, 176, 'carpet'], petshop: [256, 176, 'wood'], library: [320, 224, 'wood'], academy: [320, 224, 'tile'],
  hall: [320, 256, 'royal'], treasure: [224, 176, 'royal'], balai: [272, 192, 'wood'], office: [256, 176, 'wood'], lighthouse: [192, 176, 'stone'], tavern: [288, 200, 'wood'], warehouse: [272, 192, 'wood'], cave: [288, 208, 'cave'], barn: [272, 192, 'hay'] };
function vBuildInterior(id) {
  if (VINT[id]) return VINT[id];
  const b = VB.find(x => x.id === id), [w, h, floor] = VROOMS[b.type], S = vScene(id, w, h, b.name), g = S.g, rnd = vRng(w * 31 + id.length * 97), WALL = 54;
  S.interior = true;
  vR(g, 0, 0, w, h, '#1c1238');
  // lantai
  if (floor === 'cave') { for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) vR(g, x, y, 2, 2, ['#4a4062', '#544a6e', '#40385a'][(x * 7 + y * 13 + (rnd() * 3 | 0)) % 3]); }
  else if (floor === 'stone' || floor === 'tile' || floor === 'royal') { for (let y = WALL; y < h; y += 12) for (let x = 0; x < w; x += 12) { const alt = ((x + y) / 12) % 2; vR(g, x, y, 12, 12, floor === 'tile' ? (alt ? '#e8dcc4' : '#c8b48c') : floor === 'royal' ? (alt ? '#e2dcee' : '#c8c0d8') : (alt ? '#b0a8bc' : '#a098ac')); vR(g, x, y, 12, 1, '#ffffff33'); } }
  else if (floor === 'hay') { vR(g, 0, WALL, w, h, '#c89a5a'); for (let i = 0; i < 900; i++) vR(g, rnd() * w, WALL + rnd() * (h - WALL), 3, 1, rnd() < .5 ? '#e8c070' : '#a87a40'); }
  else { for (let y = WALL; y < h; y += 8) { vR(g, 0, y, w, 8, (y / 8) % 2 ? '#b8743c' : '#c88248'); vR(g, 0, y + 7, w, 1, '#8a5428'); for (let x = (y / 8 % 3) * 17; x < w; x += 52) vR(g, x, y, 1, 7, '#8a5428'); } if (floor === 'carpet') { const r = vRug(w - 60, h - WALL - 40, '#c4508a', '#ffd0e4'); g.drawImage(r, 30, WALL + 16); } }
  if (floor === 'royal') g.drawImage(vRug(56, h - WALL - 14, '#a8263a', '#ffd23f'), w / 2 - 28, WALL + 4);
  // dinding belakang
  const wallCol = { cave: ['#2a2240', '#3a3058'], stone: ['#8a7e9a', '#a89cb6'], tile: ['#d8c8e8', '#c4b0dc'], royal: ['#7c5ab0', '#9a74cc'], hay: ['#9a5a34', '#b06a3a'], carpet: ['#f4c8dc', '#ffdce8'] }[floor] || ['#c8905a', '#dca46a'];
  vR(g, 0, 0, w, WALL, wallCol[0]); for (let x = 0; x < w; x += 16) vR(g, x, 6, 8, WALL - 14, wallCol[1]);
  if (floor === 'cave') for (let i = 0; i < 60; i++) vR(g, rnd() * w, rnd() * WALL, 4, 3, rnd() < .5 ? '#3a3058' : '#221a36');
  else if (floor === 'stone' || floor === 'royal') for (let y = 2; y < WALL - 6; y += 8) for (let x = (y / 8 % 2) * 8; x < w; x += 16) vR(g, x, y, 1, 7, '#00000022');
  vR(g, 0, WALL - 6, w, 6, floor === 'cave' ? '#1c1430' : '#6e3c22'); vR(g, 0, WALL - 6, w, 1, '#ffffff33');
  // dinding samping & bawah
  vR(g, 0, WALL - 6, 6, h, '#3a2440'); vR(g, w - 6, WALL - 6, 6, h, '#3a2440'); vR(g, 0, h - 8, w, 8, '#3a2440');
  const dw = 24; vR(g, w / 2 - dw / 2, h - 8, dw, 8, floor === 'cave' ? '#140c22' : '#8a5428'); vR(g, w / 2 - 14, h - 18, 28, 10, floor === 'cave' ? '#3a3058' : '#a8263a'); vR(g, w / 2 - 12, h - 16, 24, 6, floor === 'cave' ? '#4a4062' : '#ffd23f');
  vBlk(S, 0, 0, w, WALL - 2); vBlk(S, 0, 0, 8, h); vBlk(S, w - 8, 0, 8, h); vBlk(S, 0, h - 6, w / 2 - dw / 2, 6); vBlk(S, w / 2 + dw / 2, h - 6, w / 2, 6);
  S.exit = { x: w / 2, y: h - 10, to: 'world', from: id };
  const deco = (spr, x, y) => g.drawImage(spr, Math.round(x - spr.width / 2), Math.round(y));
  const F = (spr, x, y, col = [-spr.width / 2 + 2, -6, spr.width - 4, 6]) => vObj(S, spr, x, y, { col, shadow: false });
  const Fa = (frames, x, y, ms, col) => vObj(S, { cv: frames[0], ax: frames[0].width / 2, ay: frames[0].height }, x, y, { frames, ms, col: col || [-frames[0].width / 2 + 2, -6, frames[0].width - 4, 6], shadow: false });
  const win = () => { if (floor !== 'cave' && floor !== 'hay') for (const x of [w * .25, w * .75]) deco(vWindowWall(), x, 12); };
  const T = b.type;
  if (T === 'house') { win(); deco(vPainting(w), w / 2, 14); Fa([0, 1, 2].map(vFireplace), 44, WALL + 4, 150, [-17, -12, 34, 12]); F(vBed(['#e8423c', '#3d6be0', '#9a5ae0'][w % 3]), w - 34, WALL + 34, [-12, -32, 24, 32]); F(vTable(30, true), w / 2, 128); F(vChair(), w / 2 - 22, 128); F(vChair(), w / 2 + 22, 128); F(vBookshelf(w, 28), 78, WALL + 2, [-14, -10, 28, 10]); F(vPot('#ff6a8a'), 20, h - 22); g.drawImage(vRug(60, 30), w / 2 - 30, 110); }
  else if (['shop', 'potion', 'smith', 'boutique', 'petshop'].includes(T)) {
    win(); F(vCounter(w - 90), w / 2, 106, [-(w - 90) / 2, -10, w - 90, 10]);
    const stock = { shop: () => { F(vSack(), 24, 140); F(vSack(), 36, 146); F(vBarrel(), w - 24, 140); F(vCrate(), w - 40, 150); F(vBookshelf(3, 30), 40, WALL + 2); F(vBookshelf(4, 30), w - 40, WALL + 2); },
      potion: () => { F(vPotionShelf(1), 40, WALL + 2); F(vPotionShelf(2), w - 40, WALL + 2); Fa([0, 1, 2].map(vCauldron), 40, 150, 180); F(vPot('#b874ff'), w - 24, 150); },
      smith: () => { Fa([0, 1].map(vForge), 40, WALL + 4, 200, [-15, -10, 30, 10]); F(vAnvil(), 60, 150); F(vWeaponRack(), w - 40, WALL + 2); F(vBarrel(), w - 22, 150); },
      boutique: () => { F(vDisplay('#ffd23f'), 40, 150); F(vDisplay('#ff8fb8'), 64, 150); F(vDisplay('#6ad8ff'), w - 64, 150); F(vDisplay('#b874ff'), w - 40, 150); deco(vBanner('#c4508a'), 40, 6); deco(vBanner('#c4508a'), w - 40, 6); },
      petshop: () => { F(vPetBed('#ff8fb8'), 40, 150, [-9, -4, 18, 4]); F(vPetBed('#9ad8ff'), w - 40, 150, [-9, -4, 18, 4]); F(vPetBed('#ffd23f'), 70, 156, [-9, -4, 18, 4]); F(vPot('#ffd23f'), w - 20, 120); } };
    stock[T](); S.petshop = T === 'petshop';
  }
  else if (T === 'library') { for (let i = 0; i < 5; i++) F(vBookshelf(i + 3, 34), 30 + i * 40 + (i > 1 ? 100 : 0), WALL + 2, [-16, -10, 32, 10]); F(vCounter(70), 160, 108); for (const x of [70, 250]) for (const y of [150, 196]) { F(vTable(34), x, y); F(vChair(), x - 22, y); } F(vBookshelf(9, 30), 24, 196, [-14, -8, 28, 8]); S.anims.push({ kind: 'books', x: 160, y: 120 }); }
  else if (T === 'academy') { deco(vBlackboard(), w / 2, 12); deco(vBanner('#7c38ac'), 40, 8); deco(vBanner('#7c38ac'), w - 40, 8); F(vDesk(), 160, 100); for (let r = 0; r < 2; r++) for (let c2 = 0; c2 < 4; c2++) { F(vDesk(), 64 + c2 * 64, 150 + r * 40); F(vChair(), 64 + c2 * 64, 164 + r * 40, [-4, -3, 8, 3]); } const kc = [0, 1, 2, 3].map(f => vCrystal(f, ['#f4d8ff', '#c08aff', '#7a4ad8'])); F(vPedestal(), w - 34, 110); Fa(kc, w - 34, 112, 260, [0, 0, 0, 0]); F(vGlobe(), 30, 112); }
  else if (T === 'hall') { for (const x of [60, 120, 200, 260]) for (const y of [120, 200]) F(vPillar(), x, y, [-6, -5, 12, 5]); F(vThrone(), 160, 76, [-14, -10, 28, 10]); deco(vBanner('#7c38ac'), 90, 6); deco(vBanner('#7c38ac'), 230, 6); deco(vBanner('#c03c36'), 40, 6); deco(vBanner('#c03c36'), 280, 6); if (id === 'aula') { vR(g, 216, 8, 26, 40, '#3a2440'); vR(g, 219, 11, 20, 37, '#5a3a22'); vR(g, 228, 26, 2, 4, '#ffd23f'); S.doors.push({ x: 229, y: 58, to: 'harta', label: 'Ruang Harta' }); } S.signs.push({ x: 100, y: 64, label: 'Lihat', text: 'Lukisan para ahli nahwu terdahulu: Sibawaih, Al-Khalil, dan Ibnu Malik.' }); }
  else if (T === 'treasure') { F(vChest(true), 70, 110); F(vChest(false), 154, 110); F(vGold(), 40, 150); F(vGold(), 184, 150); F(vGold(), 112, 100); Fa([0, 1, 2, 3].map(f => vCrystal(f, ['#fff6c0', '#ffd23f', '#e0891c'])), 112, 132, 240, [-8, -4, 16, 4]); S.signs.push({ x: 112, y: 116, label: 'Buka', text: 'Peti emas berisi lencana “Penjaga Kalam”. Selamat — kamu termasuk pelajar terbaik NAHWUTOPIA!' }); }
  else if (T === 'balai') { win(); F(vMapTable(), w / 2, 120, [-18, -10, 36, 10]); for (const x of [w / 2 - 30, w / 2 + 30]) F(vChair(), x, 122); deco(vBanner('#f68e2e'), 40, 6); deco(vBanner('#f68e2e'), w - 40, 6); F(vBookshelf(12, 30), w - 50, WALL + 2); S.signs.push({ x: w / 2, y: 132, label: 'Lihat', map: true }); }
  else if (T === 'office') { win(); F(vMapTable(), 128, 112, [-18, -10, 36, 10]); deco(vWheel(), 40, 14); F(vCrate(), 30, 150); F(vCrate(), 44, 154); F(vBarrel(), w - 26, 150); F(vGlobe(), w - 40, 108); F(vBookshelf(21, 30), w - 44, WALL + 2); }
  else if (T === 'lighthouse') { F(vStairs(), w - 40, WALL + 30, [-15, -30, 30, 30]); F(vPedestal(), 96, 80); F(vCrate(), 30, 140); F(vBarrel(), 44, 146); deco(vWindowWall('#ffe9a0'), 60, 14); }
  else if (T === 'tavern') { F(vCounter(110, '#a0602f'), 196, 98); for (const x of [150, 176, 202, 228, 254]) if (x !== 202) F(vBarrel(), x, WALL + 12, [-6, -4, 12, 4]); Fa([0, 1, 2].map(vFireplace), 44, WALL + 4, 150, [-17, -12, 34, 12]); for (const [x, y] of [[80, 140], [150, 160], [228, 160]]) { F(vTable(26, true), x, y); F(vChair(), x - 18, y); F(vChair(), x + 18, y); } deco(vWheel(), w / 2 - 10, 14); }
  else if (T === 'warehouse') { for (let i = 0; i < 6; i++) { F(vCrate(), 30 + i * 16, WALL + 14); F(vCrate(), 200 + (i % 3) * 16, WALL + 14 + Math.floor(i / 3) * 14); } for (const x of [40, 60, 220, 240]) F(vBarrel(), x, 150); F(vSack(), 140, 150); }
  else if (T === 'cave') { for (const [x, y, c2] of [[40, 90, 0], [250, 90, 1], [60, 170, 1], [230, 170, 0]]) Fa([0, 1, 2, 3].map(f => vCrystal(f, c2 ? ['#f4d8ff', '#c08aff', '#7a4ad8'] : undefined)), x, y, 240 + x, [-8, -4, 16, 4]); F(vRock(3, true), 120, 150); F(vRock(5, true), 190, 120); F(vChest(false), 144, 74); S.dark = true; }
  else if (T === 'barn') { for (const x of [36, 60, 220, 244]) F(vHay(), x, WALL + 18); S.critters.push({ kind: 'cow', x: 100, y: 150, box: [70, 130, 140, 40], t: 0, f: 0, dir: 1 }); S.critters.push({ kind: 'chicken', x: 200, y: 160, box: [150, 140, 90, 40], t: 1, f: 0, dir: 1 }); F(vBarrel(), w - 22, 160); }
  vFinish(S); S.root = b.parent || 'world';
  return VINT[id] = S;
}
const vSceneOf = id => id === 'world' ? vBuildWorld() : /^isle-\d+$/.test(id) ? vBuildIsland(+id.slice(5)) : vBuildInterior(id);
function vRootOf(id) { if (id === 'world' || /^isle-\d+$/.test(id)) return id; const b = vBuilding(id); return b ? (b.inner ? vRootOf(b.inner) : b.parent || 'world') : 'world'; }
const vRootName = r => r === 'world' ? 'Kota NAHWUTOPIA' : worlds[+r.slice(5)]?.title || 'Pulau';
function vOutPos(scene, x, y) { // [akar, x, y] di peta luar
  if (scene === 'world' || /^isle-\d+$/.test(scene)) return [scene, x, y];
  const b = vBuilding(scene); if (!b) return ['world', x, y]; if (b.inner) return vOutPos(b.inner, 0, 0);
  vSceneOf(b.parent || 'world'); return [b.parent || 'world', ...(b.door || [b.x, b.y])];
}
function vUnstick(S) { // pastikan pemain tidak muncul di dalam benda padat
  const hit = (x, y) => vSolid(S, x - 5, y - 4) || vSolid(S, x + 5, y - 4) || vSolid(S, x - 5, y) || vSolid(S, x + 5, y);
  if (!hit(V.x, V.y)) return; for (let r = 4; r < 120; r += 4) for (let a = 0; a < 16; a++) { const x = V.x + Math.cos(a / 16 * 6.283) * r, y = V.y + Math.sin(a / 16 * 6.283) * r; if (!hit(x, y)) { V.x = x; V.y = y; return; } }
}
const vBuilding = id => VB.find(b => b.id === id);


// --- Sprite karakter ---------------------------------------------------------------
function vHeroFrames(look, npc = false) {
  const L = { ...look, npc }, make = (pose, n) => Array.from({ length: n }, (_, f) => { const c = document.createElement('canvas'); c.width = 72; c.height = 56; drawHero(c, L, pose, f); if (!npc && typeof drawLookEffects === 'function' && (look.accessory || 0) < (typeof accessoryBaseCount !== 'undefined' ? accessoryBaseCount : 99)) drawLookEffects(c, look.skin || 0, look.gear || 0, look.character || 0, look.accessory || 0, f % 24); return c; });
  return { idle: make('idle', npc ? 2 : 12), walk: make('walk', 4), run: npc ? null : make('run', 4) };
}
function vMakeNpc(n) { if (!n.frames) { n.frames = vHeroFrames(n.look, true); n.hx = n.x; n.hy = n.y; n.facing = 1; n.t = Math.random() * 4; n.moving = false; } }
const vPetCache = {};
function vPetFrames(id, skin = 0) {
  const key = id + ':' + skin; if (vPetCache[key]) return vPetCache[key];
  const P = hdPets[id], out = { w: P.w, h: P.h };
  for (const a of ['idle', 'walk', 'run']) out[a] = Array.from({ length: hdAnims[a] }, (_, f) => { const c = document.createElement('canvas'); c.width = P.w; c.height = P.h; P.draw(c, a, f, skin); petFx(c, id, f, a); return c; });
  const d = out.idle[0].getContext('2d').getImageData(0, 0, P.w, P.h).data; let B = 0; for (let y = 0; y < P.h; y++) for (let x = 0; x < P.w; x++) if (d[(y * P.w + x) * 4 + 3] > 127) B = Math.max(B, y);
  out.bottom = B; out.speed = P.speed; out.scale = (40 * VS * .55) / hdBox(id).h;
  return vPetCache[key] = out;
}

// --- Mesin permainan ----------------------------------------------------------------
let vGame = null;
function villageView(w, arg, root = 'world') {
  vLessonQuests(); if (!V.loaded) { V.loaded = true; vLoad(); } vSyncLessons();
  if (root !== 'world' && !worlds[+root.slice(5)]) root = 'world';
  if (vRootOf(V.scene) !== root) { const at = V.at[root]; if (at) Object.assign(V, { scene: at.scene, x: at.x, y: at.y }); else Object.assign(V, root === 'world' ? { scene: 'world', x: 1110, y: 1036 } : { scene: root, x: 576, y: 668 }); }
  const isle = root !== 'world', k = isle ? +root.slice(5) : -1, wd = isle ? worlds[k] : null;
  const head = secHead(isle ? `Pulau ${k + 1} · ${esc(visualThemes[wd.visual % 6])}` : 'Pulau pusat', isle ? esc(wd.title) : 'Kota NAHWUTOPIA', `<p>${isle ? esc(wd.theme) + ' · ' + wd.quests.length + ' materi dari NPC guru pulau ini.' : 'Akademi, perpustakaan, toko, istana, dan quest warga. Pelajaran nahwu ada di pulau-pulau — lewati Portal Pulau di selatan alun-alun.'}</p>`);
  const nav = el('div', 'vHeadNav'); nav.append(btn('← Atlas pulau', () => go('map'), 'btn btn-parch btn-sm'));
  if (isle && worlds[k + 1]) nav.append(btn(worlds[k + 1].title + ' →', () => go('pulau-' + (k + 1)), 'btn btn-blue btn-sm'));
  head.append(nav); w.append(head);
  const host = el('div', 'vGame'); w.append(host);
  const keys = el('div', 'vKeys', '<span><kbd>W A S D</kbd> / <kbd>↑ ← ↓ →</kbd> berjalan</span><span><kbd>Shift</kbd> lari</span><span><kbd>E</kbd> bicara · masuk · ambil</span><span><kbd>J</kbd> jurnal quest</span><span><kbd>M</kbd> peta</span>' + (isle ? '' : '<span><kbd>T</kbd> chat kota</span>') + '<span>Klik/ketuk tanah untuk berjalan ke sana</span>');
  w.append(keys);
  vGame = vStart(host);
}
function vToAtlas(G) { vTransition(G, () => { V.at[vRootOf(V.scene)] = { scene: V.scene, x: V.x, y: V.y + 14 }; setTimeout(() => go('map'), 10); }); }
function vStart(host) {
  const cv = document.createElement('canvas'); cv.className = 'vCanvas'; cv.tabIndex = 0; cv.setAttribute('aria-label', 'Dunia NAHWUTOPIA. Gunakan WASD atau panah untuk berjalan, E untuk berinteraksi.');
  const g = cv.getContext('2d');
  const hud = el('div', 'vHud'), mini = el('div', 'vMini'), banner = el('div', 'vBanner'), fade = el('div', 'vFade'), pad = el('div', 'vPad'), toastBox = el('div', 'vToasts');
  host.append(cv, hud, mini, banner, toastBox, pad, fade);
  const G = { host, cv, g, keys: {}, joy: [0, 0], target: null, t: 0, last: performance.now(), busy: false, overlay: null, petId: null, trail: [], pet: { x: V.x - 20, y: V.y, facing: 1, state: 'idle' }, near: null, parts: [], heroLook: '' };
  // ukuran viewport
  const resize = () => { const narrow = host.clientWidth < 600; G.vw = narrow ? 272 : 576; G.vh = narrow ? 340 : 360; cv.width = G.vw * VS; cv.height = G.vh * VS; cv.style.aspectRatio = G.vw + ' / ' + G.vh; g.imageSmoothingEnabled = false; };
  resize(); const ro = new ResizeObserver(resize); ro.observe(host);
  G.scene = vSceneOf(V.scene); vUnstick(G.scene);
  const heroSprites = () => { const k = JSON.stringify([user.character, user.skin, user.gear, user.accessory]); if (k !== G.heroLook) { G.heroLook = k; G.hero = vHeroFrames(user); } if (G.petId !== user.pet + ':' + (user.petSkin || 0)) { G.petId = user.pet + ':' + (user.petSkin || 0); G.petF = vPetFrames(user.pet || 'dog', user.petSkin || 0); } };
  heroSprites(); G.refresh = heroSprites;
  // minimap
  const mm = document.createElement('canvas'); mm.width = 160; mm.height = 120; mini.append(mm);
  const mmBtns = el('div', 'vMiniBtns'); mmBtns.append(btn('Jurnal (J)', () => vLog(G), 'btn btn-parch btn-sm'), btn('Peta (M)', () => vBigMap(G), 'btn btn-blue btn-sm'), btn('Atlas', () => vToAtlas(G), 'btn btn-gold btn-sm')); mini.append(mmBtns);
  G.mmBases = {};
  // input
  const kd = e => {
    if (!cv.isConnected) return; const k = e.key.toLowerCase(), tag = (e.target.tagName || '').toLowerCase(); if (tag === 'input' || tag === 'textarea') return;
    if (document.getElementById('modalRoot')?.classList.contains('open')) return;
    if (G.overlay) { if (k === 'escape' || (k === 'j' && G.overlay === 'log') || (k === 'm' && G.overlay === 'map')) { vCloseOverlay(G); e.preventDefault(); } return; }
    if (G.dialog) { if (k === 'e' || k === ' ' || k === 'enter') { G.dialog.next(); e.preventDefault(); } else if (/^[1-3]$/.test(k)) { G.dialog.pick(+k - 1); e.preventDefault(); } else if (k === 'escape') G.dialog.close(); return; }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (k === 'e' || k === 'enter' || k === ' ') { if (!e.repeat) vInteract(G); return; }
    if (k === 'j') { vLog(G); return; } if (k === 'm') { vBigMap(G); return; }
    if ((k === 't' || k === '/') && G.chat) { e.preventDefault(); G.chat.box.classList.remove('min'); G.chat.inp.focus(); return; }
    G.keys[k] = true; G.target = null;
  };
  const ku = e => { G.keys[e.key.toLowerCase()] = false; };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  G.cleanup = () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); ro.disconnect(); if (G.others) { clearTimeout(G.townTimer); requestAccount('leaveTown').catch(() => { }); } };
  cv.addEventListener('pointerdown', e => { cv.focus({ preventScroll: true }); if (G.dialog || G.overlay || G.busy) return; const r = cv.getBoundingClientRect(), wx = G.cam[0] + (e.clientX - r.left) / r.width * G.ew, wy = G.cam[1] + (e.clientY - r.top) / r.height * G.eh; const hit = vPickAt(G, wx, wy); G.target = [wx, wy]; G.targetHit = hit; });
  // kontrol sentuh
  const stick = el('div', 'vStick'), knob = el('i'); stick.append(knob); const act = el('button', 'vAct'); act.type = 'button'; act.textContent = 'A'; act.setAttribute('aria-label', 'Interaksi');
  act.onclick = () => G.dialog ? G.dialog.next() : vInteract(G); pad.append(stick, act); G.actBtn = act;
  let sid = null; const sMove = e => { const r = stick.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy), m = r.width / 2; const k2 = Math.min(1, d / m); G.joy = d > 6 ? [dx / d * k2, dy / d * k2] : [0, 0]; knob.style.transform = `translate(${G.joy[0] * m * .6}px,${G.joy[1] * m * .6}px)`; };
  stick.addEventListener('pointerdown', e => { sid = e.pointerId; stick.setPointerCapture(sid); G.target = null; sMove(e); }); stick.addEventListener('pointermove', e => { if (e.pointerId === sid) sMove(e); });
  const sEnd = () => { sid = null; G.joy = [0, 0]; knob.style.transform = ''; }; stick.addEventListener('pointerup', sEnd); stick.addEventListener('pointercancel', sEnd);
  G.hud = hud; G.mm = mm; G.banner = banner; G.fade = fade; G.toastBox = toastBox;
  G.burst = () => { for (let i = 0; i < 24; i++) G.parts.push({ x: V.x, y: V.y - 24, vx: (Math.random() - .5) * 90, vy: -40 - Math.random() * 70, life: 1, col: ['#ffd23f', '#ff8fb8', '#7fe8ff', '#ffffff'][i % 4] }); };
  vHudUpdate(G); const root0 = vRootOf(V.scene); if (root0 === 'world') vZoneCheck(G, true); else { const k = +root0.slice(5); vBannerShow(G, worlds[k].title, 'Pulau ' + (k + 1) + ' · ' + worlds[k].theme); }
  if (!V.intro && root0 === 'world') { V.intro = true; setTimeout(() => vToast('Bicara dengan Kepala Desa Harun (tanda ★ emas) di dekat air mancur'), 600); }
  if (root0 === 'world' && typeof requestAccount === 'function' && typeof user !== 'undefined' && user) vTownStart(G);
  const loop = now => { if (!cv.isConnected) { G.cleanup(); if (vGame === G) vGame = null; return; } const dt = Math.max(0, Math.min(.05, (now - G.last) / 1000)); G.last = now; G.t += dt; vUpdate(G, dt); vDraw(G); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  setTimeout(() => cv.focus({ preventScroll: true }), 50);
  return G;
}
function vToast(msg) { const box = vGame?.toastBox; if (!box) { if (typeof toast === 'function') toast(msg); return; } const t = el('div', 'vToast'); t.textContent = msg; box.append(t); setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3100); }
function vPickAt(G, x, y) { const S = G.scene; return vNpcsIn(S.id).find(n => Math.abs(n.x - x) < 12 && y > n.y - 40 && y < n.y + 4) || null; }
const vNpcsIn = id => VN.filter(n => { if (n.scene !== id) return false; vMakeNpc(n); return true; });
function vItemsIn(id) { return VI.filter(it => it.scene === id && !V.got[it.id] && V.quests[it.q] === 'active' && (() => { const i = vCurObj(it.q); return i >= 0 && VQ[it.q].obj[i].item === vItemKind(it); })()); }

function vUpdate(G, dt) {
  const S = G.scene; G.refresh();
  // gerak pemain
  let mx = 0, my = 0;
  if (!G.dialog && !G.overlay && !G.busy) {
    const K = G.keys; mx = (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0); my = (K.s || K.arrowdown ? 1 : 0) - (K.w || K.arrowup ? 1 : 0);
    if (G.joy[0] || G.joy[1]) { mx = G.joy[0]; my = G.joy[1]; }
    if (!mx && !my && G.target) { const dx = G.target[0] - V.x, dy = G.target[1] - V.y, d = Math.hypot(dx, dy); if (d < 3 || (G.targetHit && d < 20)) { const hit = G.targetHit; G.target = null; G.targetHit = null; if (hit) vInteract(G, hit); } else { mx = dx / d; my = dy / d; } }
  }
  const len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
  const run = G.keys.shift || Math.hypot(G.joy[0], G.joy[1]) > .95, sp = (run ? 118 : 74) * dt;
  let moved = false;
  if (mx || my) {
    const hit = (x, y) => vSolid(S, x - 5, y - 4) || vSolid(S, x + 5, y - 4) || vSolid(S, x - 5, y) || vSolid(S, x + 5, y);
    const nx = V.x + mx * sp, ny = V.y + my * sp;
    if (!hit(nx, V.y)) { V.x = nx; moved = true; } if (!hit(V.x, ny)) { V.y = ny; moved = true; }
    if (!moved && G.target) G.target = null;
    if (Math.abs(mx) > .2) V.facing = Math.sign(mx);
    // masuk pintu dengan berjalan ke atas / keluar dengan berjalan ke bawah
    if (my < -.5) for (const d of S.doors) if (Math.abs(V.x - d.x) < 9 && Math.abs(V.y - d.y) < 9) { vEnter(G, d); break; }
    if (S.exit && my > .5 && Math.abs(V.x - S.exit.x) < 14 && V.y > S.exit.y - 2) vExit(G);
  }
  G.moving = moved; G.running = moved && run; V.at[vRootOf(V.scene)] = { scene: V.scene, x: V.x, y: V.y };
  if (moved) { G.trail.push([V.x, V.y]); if (G.trail.length > 60) G.trail.shift(); }
  // pet mengikuti di belakang
  const P = G.pet, lag = Math.max(0, G.trail.length - 14), tgt = G.trail[lag] || [V.x - V.facing * 18, V.y];
  const pdx = tgt[0] - P.x, pdy = tgt[1] - P.y, pd = Math.hypot(pdx, pdy);
  if (pd > 120) { P.x = V.x - V.facing * 18; P.y = V.y; }
  else if (pd > 6) { const s = Math.min(pd, (pd > 40 ? 140 : moved ? (run ? 118 : 74) : 50) * dt); P.x += pdx / pd * s; P.y += pdy / pd * s; if (Math.abs(pdx) > 1) P.facing = Math.sign(pdx); P.state = pd > 40 || G.running ? 'run' : 'walk'; }
  else { P.state = 'idle'; if (!moved) P.facing = Math.sign(V.x - P.x) || P.facing; }
  // NPC berkeliling
  for (const n of vNpcsIn(S.id)) {
    const near = Math.hypot(n.x - V.x, n.y - V.y) < 40; n.moving = false;
    if (near || G.dialog?.npc === n) { n.facing = Math.sign(V.x - n.x) || n.facing; continue; }
    if (!n.wander) continue;
    n.t -= dt; if (n.t <= 0 && !n.goal) { const a = Math.random() * 6.28, r = Math.random() * n.wander; n.goal = [n.hx + Math.cos(a) * r, n.hy + Math.sin(a) * r * .6]; }
    if (n.goal) { const dx = n.goal[0] - n.x, dy = n.goal[1] - n.y, d = Math.hypot(dx, dy); if (d < 2) { n.goal = null; n.t = 1.5 + Math.random() * 3; } else { const s = 28 * dt, nx = n.x + dx / d * s, ny = n.y + dy / d * s; if (vSolid(S, nx, ny) || vSolid(S, nx, ny - 3)) { n.goal = null; n.t = 1; } else { n.x = nx; n.y = ny; n.moving = true; if (Math.abs(dx) > .5) n.facing = Math.sign(dx); } } }
  }
  for (const c of S.critters) {
    c.t -= dt; if (c.kind === 'fly') { c.x += Math.cos(G.t * 1.3 + c.t) * 14 * dt; c.y += Math.sin(G.t * 1.9 + c.t) * 10 * dt; continue; }
    if (c.t <= 0) { c.goal = [c.box[0] + Math.random() * c.box[2], c.box[1] + Math.random() * c.box[3]]; c.t = 2 + Math.random() * 4; }
    if (c.goal) { const dx = c.goal[0] - c.x, dy = c.goal[1] - c.y, d = Math.hypot(dx, dy); if (d > 1) { const s = (c.kind === 'cow' ? 8 : 16) * dt; c.x += dx / d * s; c.y += dy / d * s; c.dir = Math.sign(dx) || c.dir; c.walk = true; } else c.walk = false; }
  }
  if (G.others) for (const o of G.others.values()) { const k = Math.min(1, dt * 7); o.cx += (o.tx - o.cx) * k; o.cy += (o.ty - o.cy) * k; const bx = o.cx - o.facing * 18; o.px = o.px == null ? bx : o.px + (bx - o.px) * Math.min(1, dt * 4); o.py = o.py == null ? o.cy : o.py + (o.cy - o.py) * Math.min(1, dt * 4); o.walk = Math.hypot(o.tx - o.cx, o.ty - o.cy) > 1.5 || o.moving; }
  for (const p of G.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; p.life -= dt * .9; } G.parts = G.parts.filter(p => p.life > 0);
  // asap cerobong
  for (const s of S.smoke) { s.t -= dt; if (s.t <= 0) { s.t = .5 + Math.random() * .6; G.parts.push({ x: s.x + Math.random() * 3, y: s.y, vx: 4 + Math.random() * 4, vy: -12, life: 1.6, col: 'smoke', grav: 0 }); } }
  G.parts.forEach(p => { if (p.col === 'smoke') p.vy = -12; });
  // interaksi terdekat
  G.near = vNearest(G);
  if (G.actBtn) G.actBtn.textContent = G.dialog ? '▶' : G.near ? G.near.verb : 'A';
  if (moved && S.id === 'world') vZoneCheck(G);
  // kamera
  G.zoom = S.interior ? Math.max(1, Math.min(1.5, G.vw / (S.w + 16))) : 1; G.ew = G.vw / G.zoom; G.eh = G.vh / G.zoom;
  const cx = S.w <= G.ew ? (S.w - G.ew) / 2 : Math.max(0, Math.min(S.w - G.ew, V.x - G.ew / 2)), cy = S.h <= G.eh ? (S.h - G.eh) / 2 : Math.max(0, Math.min(S.h - G.eh, V.y - 20 - G.eh / 2));
  G.cam = [Math.round(cx), Math.round(cy)];
  if ((G.hudT = (G.hudT || 0) + dt) > .4) { G.hudT = 0; vHudUpdate(G); }
}
function vNearest(G) {
  const S = G.scene, cand = [];
  for (const n of vNpcsIn(S.id)) cand.push({ kind: 'npc', ref: n, x: n.x, y: n.y, r: n.counter ? 42 : 24, verb: 'Bicara', label: n.name });
  for (const it of vItemsIn(S.id)) cand.push({ kind: 'item', ref: it, x: it.x, y: it.y, r: 18, verb: 'Ambil', label: it.label });
  for (const d of S.doors) cand.push({ kind: 'door', ref: d, x: d.x, y: d.y, r: 16, verb: 'Masuk', label: d.label });
  if (S.exit) cand.push({ kind: 'exit', x: S.exit.x, y: S.exit.y, r: 16, verb: 'Keluar', label: 'Keluar' });
  for (const s of S.signs) cand.push({ kind: 'sign', ref: s, x: s.x, y: s.y, r: 18, verb: s.label || 'Lihat', label: s.label });
  let best = null, bd = 1e9; for (const c of cand) { const d = Math.hypot(c.x - V.x, (c.y - V.y) * 1.3); if (d < c.r && d < bd) { bd = d; best = c; } }
  return best;
}
function vInteract(G, forced) {
  const n = forced ? { kind: 'npc', ref: forced } : G.near; if (!n) return;
  if (n.kind === 'npc') vTalk(G, n.ref);
  else if (n.kind === 'item') { const it = n.ref; V.got[it.id] = true; vEvent(it.g ? 'collect' : 'get', vItemKind(it)); vToast('Didapat: ' + it.label); G.burst(); vSave(); vHudUpdate(G); }
  else if (n.kind === 'door') vEnter(G, n.ref);
  else if (n.kind === 'exit') vExit(G);
  else if (n.kind === 'sign') { const s = n.ref; if (s.atlas) vToAtlas(G); else if (s.board) vBoardPanel(G); else if (s.map) vBigMap(G); else vDialog(G, { name: s.label === 'Ketuk' ? 'Pintu' : 'Papan', portrait: null }, [{ t: s.text }]); }
}
// --- pindah adegan -------------------------------------------------------------------
function vTransition(G, fn) { G.busy = true; G.fade.classList.add('on'); setTimeout(() => { fn(); G.trail = []; G.pet.x = V.x - V.facing * 16; G.pet.y = V.y + 2; G.target = null; G.keys = {}; vHudUpdate(G); setTimeout(() => { G.fade.classList.remove('on'); G.busy = false; }, 60); }, 220); }
function vEnter(G, d) {
  const b = vBuilding(d.to);
  if (d.to === 'harta' && vDone() < 12) { vDialog(G, { name: 'Pintu Ruang Harta', portrait: null }, [{ t: `Pintu berukir ini terkunci rapat. Tulisan di atasnya: “Hanya untuk pelajar yang menuntaskan 12 pelajaran.” (${vDone()}/12)` }]); G.keys = {}; return; }
  vTransition(G, () => { const S = vBuildInterior(d.to); G.from = { scene: G.scene.id, x: V.x, y: V.y + 6 }; G.scene = S; V.scene = S.id; V.x = S.exit.x; V.y = S.exit.y - 14; V.facing = 1; vUnstick(S); vEvent('enter', d.to); vBannerShow(G, b.name, 'Tekan E di karpet pintu atau berjalan ke bawah untuk keluar'); vSave(); });
}
function vExit(G) {
  const S = G.scene; if (!S.exit) return; const b = vBuilding(S.id);
  vTransition(G, () => {
    if (b.inner) { const P = vBuildInterior(b.inner), dd = P.doors.find(x => x.to === b.id); G.scene = P; V.scene = P.id; V.x = dd.x; V.y = dd.y + 10; vUnstick(P); return; }
    const W = vSceneOf(b.parent || 'world'); G.scene = W; V.scene = W.id; V.x = b.door[0]; V.y = b.door[1] + 18; vUnstick(W); if (W.id === 'world') { V.zone = null; vZoneCheck(G, true); } else vBannerShow(G, vRootName(W.id), 'Pulau ' + (W.island + 1));
  });
}
function vZoneCheck(G, force) {
  if (G.scene.id !== 'world') return; const z = VZONES.find(([, , , x, y, w, h]) => V.x >= x && V.x < x + w && V.y >= y && V.y < y + h);
  const id = z ? z[0] : null; if (id === V.zone && !force) return; V.zone = id; if (z) vBannerShow(G, z[1], z[2]);
}
function vBannerShow(G, title, sub) { G.banner.innerHTML = `<strong>${esc(title)}</strong><small>${esc(sub)}</small>`; G.banner.classList.remove('show'); void G.banner.offsetWidth; G.banner.classList.add('show'); }

// --- Gambar --------------------------------------------------------------------------
const VMARK = { gold: ['#ffc21a', '#d46a10', '!', '#5a1a00'], new: ['#fff7a8', '#e8d050', '!', '#5a4a00'], prog: ['#7ab8ff', '#3a6ae0', '?', '#ffffff'], ready: ['#7ae07a', '#2e9a4a', '✓', '#ffffff'] };
function vDraw(G) {
  const { g, cam } = G, vw = G.ew, vh = G.eh, S = G.scene, t = G.t, Z = VS * G.zoom, sx = x => Math.round((x - cam[0]) * Z), sy = y => Math.round((y - cam[1]) * Z);
  g.fillStyle = '#1c1238'; g.fillRect(0, 0, G.cv.width, G.cv.height);
  // latar
  const srcX = Math.max(0, cam[0]), srcY = Math.max(0, cam[1]), srcW = Math.min(vw, S.w - srcX), srcH = Math.min(vh, S.h - srcY);
  g.drawImage(S.ground, srcX, srcY, srcW, srcH, sx(srcX), sy(srcY), srcW * Z, srcH * Z);
  // kilau air
  if (S.shimmer.length) { g.fillStyle = '#d8f4ff'; for (const [x, y, ph, w] of S.shimmer) { if (x < cam[0] - 10 || x > cam[0] + vw + 10 || y < cam[1] || y > cam[1] + vh) continue; const s = Math.sin(t * 1.6 + ph); if (s > .55) g.fillRect(sx(x + Math.sin(t * .7 + ph) * 3), sy(y), w * Z, Z); } }
  // daftar gambar (diurutkan menurut y)
  const list = [];
  for (const o of S.objs) { if (o.x - o.ax > cam[0] + vw + 8 || o.x - o.ax + o.cv.width < cam[0] - 8 || o.y - o.ay > cam[1] + vh + 8 || o.y < cam[1] - 8) continue; list.push(o); }
  const ent = (y, fn) => list.push({ y, fn });
  const blit = (c, x, y, ax, ay, flip, scale = Z) => { const w = c.width * scale, h = c.height * scale, X = Math.round((x - cam[0]) * Z - ax * scale), Y = Math.round((y - cam[1]) * Z - ay * scale); if (flip) { g.save(); g.translate(X + w, Y); g.scale(-1, 1); g.drawImage(c, 0, 0, w, h); g.restore(); } else g.drawImage(c, X, Y, w, h); };
  const shadow = (x, y, w) => { g.fillStyle = '#1c123844'; g.beginPath(); g.ellipse(sx(x), sy(y), w * Z, w * Z * .32, 0, 0, 7); g.fill(); };
  // pemain
  const H = G.hero, hf = G.moving ? (G.running ? H.run : H.walk) : H.idle, hfi = Math.floor(t * (G.moving ? (G.running ? 10 : 7) : 4)) % hf.length;
  ent(V.y, () => { shadow(V.x, V.y, 9); blit(hf[hfi], V.x, V.y, 36, 54, V.facing < 0); });
  // pet
  const PF = G.petF, P = G.pet, pa = PF[P.state] || PF.idle, pfi = Math.floor(t * 1000 / (PF.speed[P.state] || 200)) % pa.length;
  ent(P.y, () => { shadow(P.x, P.y, 7); blit(pa[pfi], P.x, P.y + 1, PF.w / 2, PF.bottom, P.facing < 0, PF.scale * G.zoom); });
  // NPC
  for (const n of vNpcsIn(S.id)) { if (n.x < cam[0] - 40 || n.x > cam[0] + vw + 40 || n.y < cam[1] - 10 || n.y > cam[1] + vh + 60) continue; const fr = n.moving ? n.frames.walk : n.frames.idle, fi = Math.floor(t * (n.moving ? 6 : 1.5) + n.hx) % fr.length; ent(n.y, () => { shadow(n.x, n.y, 9); blit(fr[fi], n.x, n.y, 36, 54, n.facing < 0); }); }
  // pemain lain yang online di kota
  if (G.others) for (const o of G.others.values()) {
    if (o.scene !== S.id || o.cx < cam[0] - 60 || o.cx > cam[0] + vw + 60 || o.cy < cam[1] - 20 || o.cy > cam[1] + vh + 70) continue;
    const H2 = vLookFrames(o.look), fr = o.walk ? H2.walk : H2.idle, fi = Math.floor(t * (o.walk ? 7 : 4)) % fr.length;
    ent(o.cy, () => { shadow(o.cx, o.cy, 9); blit(fr[fi], o.cx, o.cy, 36, 54, o.facing < 0); });
    const PF2 = vPetFrames(o.look.pet || 'dog', o.look.petSkin || 0), pa2 = o.walk ? PF2.walk : PF2.idle, pf2 = Math.floor(t * 1000 / (PF2.speed[o.walk ? 'walk' : 'idle'] || 200)) % pa2.length;
    ent(o.py, () => { shadow(o.px, o.py, 7); blit(pa2[pf2], o.px, o.py + 1, PF2.w / 2, PF2.bottom, o.facing < 0, PF2.scale * G.zoom); });
  }
  // hewan & kupu-kupu
  for (const c of S.critters) { if (c.x < cam[0] - 30 || c.x > cam[0] + vw + 30 || c.y < cam[1] - 30 || c.y > cam[1] + vh + 30) continue; const f = Math.floor(t * (c.walk ? 6 : 1.4) + c.t) % 2; if (c.kind === 'fly') { const spr = (c.spr ||= [vButterfly(0, c.col), vButterfly(1, c.col)]); ent(c.y + 40, () => blit(spr[Math.floor(t * 8) % 2], c.x, c.y, 3, 5, false)); } else { const spr = (c.spr ||= c.kind === 'cow' ? [vCow(0), vCow(1)] : [vChicken(0), vChicken(1)]); ent(c.y, () => { shadow(c.x, c.y, c.kind === 'cow' ? 12 : 5); blit(spr[f], c.x, c.y, spr[0].width / 2, spr[0].height - 1, c.dir < 0); }); } }
  // benda quest
  for (const it of vItemsIn(S.id)) { const ic = (it.ic ||= vItemIcon(vItemKind(it))); const bob = Math.sin(t * 4 + it.x) * 1.5; ent(it.y, () => { shadow(it.x, it.y, 6); blit(ic, it.x, it.y - 2 + bob, 7, 14, false); if (Math.floor(t * 3 + it.x) % 2) { g.fillStyle = '#fff6c0'; g.fillRect(sx(it.x + 6), sy(it.y - 18 + bob), Z * 2, Z * 2); } }); }
  list.sort((a, b) => a.y - b.y);
  for (const o of list) { if (o.fn) { o.fn(); continue; } const c = o.frames ? o.frames[Math.floor(t * 1000 / o.ms) % o.frames.length] : o.cv; g.drawImage(c, sx(o.x - o.ax), sy(o.y - o.ay + o.front), c.width * Z, c.height * Z); }
  // efek animasi
  for (const a of S.anims) {
    if (a.kind === 'sparkle') for (let i = 0; i < 5; i++) { const ang = t * 1.4 + i * 1.26, x = a.x + Math.cos(ang) * a.r, y = a.y + Math.sin(ang) * a.r * .4 - 10 - Math.sin(t * 2 + i) * 6; g.fillStyle = i % 2 ? '#c4f2ff' : '#ffffff'; g.fillRect(sx(x), sy(y), Z * 2, Z * 2); }
    else if (a.kind === 'beam') { const s = .22 + Math.sin(t * 2) * .1; g.fillStyle = `rgba(255,240,170,${s})`; g.beginPath(); const bx = sx(a.x), by = sy(a.y), dir = Math.sin(t * .8); g.moveTo(bx, by); g.lineTo(bx + dir * 130 * Z, by - 18 * Z); g.lineTo(bx + dir * 130 * Z, by + 8 * Z); g.closePath(); g.fill(); }
    else if (a.kind === 'orb') { const y = a.y - Math.sin(t * 2) * 2; g.fillStyle = '#e0b4ff'; g.fillRect(sx(a.x - 3), sy(y - 3), 6 * Z, 6 * Z); g.fillStyle = '#ffffff'; g.fillRect(sx(a.x - 1), sy(y - 1), 2 * Z, 2 * Z); }
    else if (a.kind === 'books') for (let i = 0; i < 3; i++) { const x = a.x - 60 + i * 60, y = a.y - 40 + Math.sin(t * 1.6 + i * 2) * 5; g.fillStyle = ['#e8423c', '#3d6be0', '#4fa83a'][i]; g.fillRect(sx(x - 4), sy(y), 8 * Z, 6 * Z); g.fillStyle = '#fbe9c6'; g.fillRect(sx(x - 3), sy(y + 1), 6 * Z, 2 * Z); }
  }
  // partikel
  for (const p of G.parts) { if (p.col === 'smoke') { g.fillStyle = `rgba(240,236,250,${Math.max(0, p.life * .45)})`; const s = (3 + (1.6 - p.life) * 4) * Z; g.fillRect(sx(p.x) - s / 2, sy(p.y) - s / 2, s, s); } else { g.fillStyle = p.col; g.fillRect(sx(p.x), sy(p.y), Z * 2, Z * 2); } }
  if (S.dark) { const grd = g.createRadialGradient(sx(V.x), sy(V.y - 20), 30 * Z, sx(V.x), sy(V.y - 20), 140 * Z); grd.addColorStop(0, 'rgba(10,6,24,0)'); grd.addColorStop(1, 'rgba(10,6,24,.72)'); g.fillStyle = grd; g.fillRect(0, 0, G.cv.width, G.cv.height); }
  // nama & gelembung chat pemain online
  if (G.others) {
    for (const [id, o] of G.others) { if (o.scene !== S.id) continue; vLabel(g, o.name + (o.teacher ? ' · Guru' : ''), sx(o.cx), sy(o.cy - 48), Z, o.teacher ? '#ffd23f' : '#ffffff', o.teacher ? '#7a3a00' : '#3d6be0'); const b = G.bubbles.get(id); if (b && b.until > t) vBubble(g, b.text, sx(o.cx), sy(o.cy - 60), Z); }
    vLabel(g, user.name, sx(V.x), sy(V.y - 48), Z, '#ffffff', '#c03c36');
    const mb = G.bubbles.get('me'); if (mb && mb.until > t) vBubble(g, mb.text, sx(V.x), sy(V.y - 60), Z);
  }
  // penanda quest di atas NPC + nama
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  for (const n of vNpcsIn(S.id)) {
    const m = vMark(n), x = sx(n.x), y = sy(n.y - 50) + Math.round(Math.sin(t * 3 + n.hx) * 2) * Z;
    if (m) { const [c1, c2, ch, ink] = VMARK[m]; g.fillStyle = '#2a1d3c'; g.fillRect(x - 6 * Z, y - 9 * Z, 12 * Z, 12 * Z); if (m === 'gold') { g.fillStyle = '#fff09a'; g.fillRect(x - 7 * Z, y - 10 * Z, 14 * Z, Z); g.fillRect(x - 7 * Z, y + 3 * Z, 14 * Z, Z); g.fillRect(x - 7 * Z, y - 10 * Z, Z, 14 * Z); g.fillRect(x + 6 * Z, y - 10 * Z, Z, 14 * Z); if (Math.floor(t * 4) % 2) { g.fillRect(x + 8 * Z, y - 12 * Z, Z * 2, Z * 2); } } g.fillStyle = c2; g.fillRect(x - 5 * Z, y - 8 * Z, 10 * Z, 10 * Z); g.fillStyle = c1; g.fillRect(x - 5 * Z, y - 8 * Z, 10 * Z, 6 * Z); if (m === 'gold') { g.fillStyle = '#fff6c0'; g.fillRect(x - 5 * Z, y - 8 * Z, 2 * Z, 2 * Z); } g.fillStyle = '#2a1d3c'; g.fillRect(x - 1 * Z, y + 3 * Z, 2 * Z, 2 * Z); g.font = `700 ${9 * Z}px "Pixelify Sans", monospace`; g.fillStyle = ink; g.fillText(ch, x, y + 1 * Z); }
    if (Math.hypot(n.x - V.x, n.y - V.y) < 60) vLabel(g, n.name, x, sy(n.y - (m ? 62 : 48)), Z, n.teach != null ? '#ffd23f' : '#ffffff');
  }
  // petunjuk interaksi
  if (G.near && !G.dialog && !G.overlay) { const n = G.near, x = sx(n.x), y = sy(n.kind === 'npc' ? n.y - (vMark(n.ref) ? 74 : 60) : n.kind === 'item' ? n.y - 26 : n.y - 30); vLabel(g, `E · ${n.verb}${n.kind === 'door' ? ' ' + n.label : ''}`, x, y, Z, '#ffe17a', '#3a1f6e'); }
  // panah tujuan quest
  const tg = vTarget(); if (tg && tg.scene === S.id) { const dx = tg.x - V.x, dy = tg.y - V.y, onScreen = tg.x > cam[0] && tg.x < cam[0] + vw && tg.y > cam[1] && tg.y < cam[1] + vh; if (!onScreen) { const a = Math.atan2(dy, dx), cxs = G.cv.width / 2, cys = G.cv.height / 2, r = Math.min(cxs, cys) - 26 * Z; const ax = cxs + Math.cos(a) * r, ay = cys + Math.sin(a) * r; g.save(); g.translate(ax, ay); g.rotate(a); g.fillStyle = '#2a1d3c'; g.beginPath(); g.moveTo(11 * Z, 0); g.lineTo(-7 * Z, -8 * Z); g.lineTo(-7 * Z, 8 * Z); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(8 * Z, 0); g.lineTo(-5 * Z, -6 * Z); g.lineTo(-5 * Z, 6 * Z); g.fill(); g.restore(); } else { const x = sx(tg.x), y = sy(tg.y) - (tg.npc ? 0 : 20 * Z) + Math.sin(t * 4) * 3 * Z; if (!tg.npc) { g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5 * Z, y - 7 * Z); g.lineTo(x + 5 * Z, y - 7 * Z); g.fill(); } } }
  vMinimap(G);
}
function vLabel(g, text, x, y, Z, col = '#fff', bg = '#2a1d3c') { g.font = `700 ${7 * Z}px "Pixelify Sans", monospace`; const w = g.measureText(text).width + 8 * Z; g.fillStyle = bg; g.fillRect(Math.round(x - w / 2), y - 9 * Z, Math.round(w), 11 * Z); g.fillStyle = '#ffffff22'; g.fillRect(Math.round(x - w / 2), y - 9 * Z, Math.round(w), Z); g.fillStyle = col; g.textAlign = 'center'; g.fillText(text, x, y - Z); }
function vTarget() { // posisi tujuan quest yang dilacak
  const id = V.tracked; if (!id || !VQ[id]) return null; const st = V.quests[id];
  const npcPos = n => ({ scene: n.scene, x: n.x, y: n.y, npc: true });
  if (st === 'ready') return npcPos(vNpc(VQ[id].giver));
  if (st !== 'active') return null; const i = vCurObj(id); if (i < 0) return null; const o = VQ[id].obj[i];
  if (o.t === 'talk') return npcPos(vNpc(o.npc));
  if (o.t === 'lesson') return npcPos(vNpc(VQ[id].giver));
  if (o.t === 'enter') { const b = vBuilding(o.b); if (b.inner) { const P = vBuildInterior(b.inner); const d = P.doors.find(x => x.to === b.id); return { scene: b.inner, x: d.x, y: d.y }; } vSceneOf(b.parent || 'world'); return { scene: b.parent || 'world', x: b.door[0], y: b.door[1] }; }
  if (o.t === 'get' || o.t === 'collect') { const it = VI.find(x => vItemKind(x) === o.item && !V.got[x.id]); return it ? { scene: it.scene, x: it.x, y: it.y } : null; }
  return null;
}
function vMmBase(G, root) {
  if (G.mmBases[root]) return G.mmBases[root];
  const S = vSceneOf(root), [c, cg] = vcv(160, 120), k = 160 / S.w; cg.imageSmoothingEnabled = true; cg.drawImage(S.ground, 0, 0, 160, 120);
  for (const o of S.objs) if (o.cv.width > (root === 'world' ? 60 : 30)) cg.drawImage(o.frames ? o.frames[0] : o.cv, (o.x - o.ax) * k, (o.y - o.ay) * k, o.cv.width * k, o.cv.height * k);
  return G.mmBases[root] = c;
}
function vMinimap(G) {
  const root = vRootOf(G.scene.id), S = vSceneOf(root), c = G.mm, g = c.getContext('2d'), k = 160 / S.w; g.imageSmoothingEnabled = false; g.drawImage(vMmBase(G, root), 0, 0);
  const tg = vTarget(); if (tg) { const [r, x, y] = vOutPos(tg.scene, tg.x, tg.y); if (r === root) { g.fillStyle = '#2a1d3c'; g.fillRect(x * k - 4, y * k - 4, 8, 8); g.fillStyle = '#ffd23f'; g.fillRect(x * k - 3, y * k - 3, 6, 6); } }
  for (const n of VN) { const m = vMark(n); if (!m || m === 'prog') continue; const [r, x, y] = vOutPos(n.scene, n.x, n.y); if (r !== root) continue; g.fillStyle = VMARK[m][0]; g.fillRect(x * k - 1.5, y * k - 1.5, 3, 3); }
  const [, px, py] = vOutPos(G.scene.id, V.x, V.y);
  g.fillStyle = '#ffffff'; g.fillRect(px * k - 3, py * k - 3, 6, 6); g.fillStyle = '#e8423c'; g.fillRect(px * k - 2, py * k - 2, 4, 4);
  if (G.scene.id === root) { g.strokeStyle = '#ffffffaa'; g.lineWidth = 1; g.strokeRect(G.cam[0] * k + .5, G.cam[1] * k + .5, G.ew * k, G.eh * k); }
}
function vHudUpdate(G) {
  const id = V.tracked && VQ[V.tracked] && vActive().includes(V.tracked) ? V.tracked : vActive()[0];
  if (id !== V.tracked) V.tracked = id || null;
  const root = vRootOf(G.scene.id), loc = G.scene.id === 'world' ? (VZONES.find(z => z[0] === V.zone)?.[1] || 'Kota NAHWUTOPIA') : G.scene.id === root ? vRootName(root) : G.scene.name;
  if (!id) { G.hud.innerHTML = `<div class="vLoc">📍 ${esc(loc)}</div><div class="vTrack idle"><small>Tidak ada quest aktif</small><b>Cari NPC bertanda <i class="m gold">!</i> atau <i class="m new">!</i></b></div>`; return; }
  const q = VQ[id], st = V.quests[id], i = vCurObj(id);
  let line = st === 'ready' ? 'Kembali ke ' + vNpc(q.giver).name : i >= 0 ? vObjText(id, i) : 'Selesai'; const tg = vTarget(); if (tg) { const r = vOutPos(tg.scene, tg.x, tg.y)[0]; if (r !== root) line += ' · di ' + vRootName(r); }
  const html = `<div class="vLoc">📍 ${esc(loc)}</div><div class="vTrack${q.main ? ' main' : ''}"><small>${q.main ? '★ Quest utama' : 'Quest'} · ${vActive().length} aktif</small><b>${esc(q.title)}</b><span>▸ ${esc(line)}</span></div>`;
  if (G.hud._h !== html) { G.hud._h = html; G.hud.innerHTML = html; }
}

// --- Dialog ---------------------------------------------------------------------------
function vTalk(G, n) {
  const pages = vPagesFor(n); vDialog(G, n, pages);
}
function vPagesFor(n) {
  const mine = Object.keys(VQ).filter(id => VQ[id].giver === n.id);
  const ready = mine.find(id => V.quests[id] === 'ready');
  if (ready) return [{ t: VQ[ready].doneLine || 'Terima kasih banyak!', then: () => vComplete(ready) }];
  for (const id of vActive()) { const i = vCurObj(id); if (i >= 0 && VQ[id].obj[i].t === 'talk' && VQ[id].obj[i].npc === n.id) { const o = VQ[id].obj[i]; return [{ t: o.line || 'Terima kasih!', then: () => { V.prog[id][i] = 1; vCheck(id); vSave(); } }]; } }
  const myLessons = mine.filter(id => VQ[id].lesson != null).sort((a, b) => VQ[a].order - VQ[b].order);
  if (myLessons.length) {
    const next = myLessons.find(id => !user.done.includes(VQ[id].lesson)), w = worlds[VQ[myLessons[0]].world];
    if (!next) return [{ t: `Semua materi dariku di ${w.title} sudah kamu tuntaskan. Barakallahu fiik!` }, ...(n.shop ? [vShopPage(n)] : [])];
    const q = VQ[next], lid = q.lesson, title = lessons[lid][0];
    if (vQState(next) === 'locked') { const prev = w.quests.slice(0, q.order).find(x => !user.done.includes(x.id)), pq = VQ['L' + prev.id], pn = vNpc(pq.giver); return [{ t: `Materiku berikutnya “${title}”. Tapi selesaikan dulu “${prev.lesson[0]}” bersama ${pn ? pn.name : 'guru lain'}, ya.` }]; }
    const start = { t: `Materi “${title}” sudah siap: penjelasan, contoh, lalu ${bank[lid].length} soal. Mulai sekarang?`, choices: [['▶ Buka materi & soal', () => vStartLesson(lid)], ['Nanti dulu', null]] };
    if (V.quests[next] === 'active') return [start];
    return [{ t: n.lines[0] }, { t: `Aku mengajar “${title}” di ${w.title} — ${w.theme.toLowerCase()}. Mau belajar bersamaku?`, choices: [['★ Terima quest', () => { vAccept(next); return start; }], ['Nanti dulu', null]] }];
  }
  const avail = mine.find(id => vQState(id) === 'avail');
  if (avail) { const q = VQ[avail]; return [{ t: q.offer }, { t: q.desc, choices: [[q.main ? '★ Terima quest' : 'Terima quest', () => { vAccept(avail); if (q.give) vToast('Didapat: ' + ({ roti: 'Roti hangat', paket: 'Paket syahbandar' }[q.give])); return { t: 'Terima kasih! Lihat jurnal (J) untuk tujuanmu.' }; }], ['Tolak', () => ({ t: 'Baiklah, datang lagi kalau berubah pikiran.' })]] }]; }
  const act = mine.find(id => V.quests[id] === 'active');
  if (act) { const i = vCurObj(act); return [{ t: `Bagaimana? Jangan lupa: ${i >= 0 ? vObjText(act, i).toLowerCase() : 'kembali padaku'}.` }]; }
  if (n.shop) return [{ t: n.lines[0] }, vShopPage(n)];
  return [{ t: n.lines[(n.talkN = ((n.talkN ?? -1) + 1)) % n.lines.length] }];
}
function vShopPage(n) { return { t: 'Mau lihat koleksiku? Barang terbuka seiring pelajaran yang kamu tuntaskan.', choices: [['Lihat barang', () => { vShop(vGame, n); return null; }], ['Tutup', null]] }; }
function vStartLesson(id) { vGame?.dialog?.close(); setTimeout(() => openLesson(id), 60); return null; }
function vDialog(G, n, pages) {
  G.dialog?.close(true);
  const box = el('div', 'vDialog'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Dialog ' + n.name);
  const face = el('div', 'face'); if (n.frames) { const c = document.createElement('canvas'); c.width = 36; c.height = 36; c.getContext('2d').drawImage(n.frames.idle[0], 18, 4, 36, 36, 0, 0, 36, 36); face.append(c); } else face.append(pxIcon('scroll', 4));
  const body = el('div', 'body'), name = el('div', 'name', `${esc(n.name)}${n.role ? `<small>${esc(n.role)}</small>` : ''}`), text = el('p', 'text'), ch = el('div', 'choices'), hint = el('div', 'hint', 'E / Spasi ▶');
  body.append(name, text, ch); box.append(face, body, hint); G.host.append(box); box.onclick = e => { if (!e.target.closest('button')) D.next(); };
  let k = 0, typing = null, full = '';
  const D = G.dialog = { npc: n, box,
    close(silent) { clearInterval(typing); box.remove(); if (G.dialog === D) G.dialog = null; if (!silent) vHudUpdate(G); setTimeout(() => G.cv.focus({ preventScroll: true }), 10); },
    show(p) { clearInterval(typing); ch.replaceChildren(); full = p.t; text.textContent = ''; let i = 0; D.page = p; typing = setInterval(() => { i += 2; text.textContent = full.slice(0, i); if (i >= full.length) { clearInterval(typing); typing = null; D.choicesOut(); } }, 16); hint.hidden = !!p.choices; },
    choicesOut() { const p = D.page; if (!p.choices) return; p.choices.forEach(([label, fn], j) => { const b = btn(`${j + 1}. ${label}`, () => D.pick(j), j === 0 ? 'btn btn-gold btn-sm' : 'btn btn-parch btn-sm'); ch.append(b); }); ch.querySelector('button')?.focus({ preventScroll: true }); },
    pick(j) { const p = D.page; if (!p?.choices || typing) return; const c = p.choices[j]; if (!c) return; const r = c[1] ? c[1]() : null; if (r && r.t) D.show(r); else if (G.dialog === D) D.close(); },
    next() { if (typing) { clearInterval(typing); typing = null; text.textContent = full; D.choicesOut(); return; } const p = D.page; if (p.choices) return; p.then?.(); k++; if (k < pages.length) D.show(pages[k]); else D.close(); }
  };
  D.show(pages[0]);
}
// --- Panel: jurnal, papan, peta, toko ---------------------------------------------------
function vOverlay(G, kind, title, icon) {
  vCloseOverlay(G); G.overlay = kind; G.keys = {};
  const o = el('div', 'vOverlay parchment ' + kind); const rib = el('div', 'ribbon'); rib.append(pxIcon(icon, 2.4), heading('h2', title)); const x = el('button', 'close'); x.textContent = '×'; x.setAttribute('aria-label', 'Tutup'); x.onclick = () => vCloseOverlay(G); rib.append(x);
  const body = el('div', 'content'); o.append(rib, body); G.host.append(o); G.overlayEl = o; setTimeout(() => x.focus({ preventScroll: true }), 20); return body;
}
function vCloseOverlay(G) { G.overlayEl?.remove(); G.overlayEl = null; G.overlay = null; vHudUpdate(G); setTimeout(() => G.cv.focus({ preventScroll: true }), 10); }
function vLog(G, tab = 'aktif') {
  const body = vOverlay(G, 'log', 'Jurnal Quest', 'scroll');
  const tabs = el('div', 'vTabs'); const list = el('div', 'vQList');
  const done = Object.keys(VQ).filter(id => vQState(id) === 'done' && (VQ[id].lesson == null || true));
  const act = vActive();
  [['aktif', `Aktif (${act.length})`], ['selesai', `Selesai (${done.length})`]].forEach(([k, l]) => { const b = btn(l, () => vLog(G, k), k === tab ? 'btn btn-gold btn-sm' : 'btn btn-parch btn-sm'); b.setAttribute('aria-pressed', k === tab); tabs.append(b); });
  body.append(tabs, list);
  const ids = tab === 'aktif' ? act : done;
  if (!ids.length) list.append(el('p', 'muted', tab === 'aktif' ? 'Belum ada quest aktif. Cari NPC dengan tanda ! di atas kepalanya, atau baca papan quest di alun-alun.' : 'Belum ada quest yang selesai.'));
  ids.sort((a, b) => (VQ[b].main ? 1 : 0) - (VQ[a].main ? 1 : 0)).forEach(id => {
    const q = VQ[id], st = vQState(id), giver = vNpc(q.giver), card = el('div', 'vQ' + (q.main ? ' main' : '') + (id === V.tracked ? ' tracked' : ''));
    card.innerHTML = `<div class="top"><span class="tag ${q.main ? 'tag-gold' : ''}">${q.main ? '★ Utama' : 'Sampingan'}</span><strong>${esc(q.title)}</strong><small>${giver ? esc(giver.name) : ''} · +${q.xp} XP</small></div><p>${esc(q.desc)}</p>`;
    const ol = el('ul', 'objs'); q.obj.forEach((o, i) => { const ok = st === 'done' || vObjDone(id, i), cur = st !== 'done' && vCurObj(id) === i; ol.insertAdjacentHTML('beforeend', `<li class="${ok ? 'ok' : cur ? 'cur' : ''}">${ok ? '☑' : '☐'} ${esc(vObjText(id, i))}</li>`); });
    if (st === 'ready') ol.insertAdjacentHTML('beforeend', `<li class="cur">☐ Kembali ke ${esc(giver.name)}</li>`);
    card.append(ol);
    if (tab === 'aktif') card.append(btn(id === V.tracked ? '◉ Sedang dilacak' : '○ Lacak quest ini', () => { V.tracked = id; vSave(); vLog(G, tab); }, 'btn btn-blue btn-sm'));
    list.append(card);
  });
}
function vBoardPanel(G) {
  const body = vOverlay(G, 'board', 'Papan Quest Alun-alun', 'flag');
  body.append(el('p', 'muted', 'Warga yang membutuhkan bantuan. Tanda emas = quest utama (pelajaran nahwu).'));
  const list = el('div', 'vQList'); let n = 0;
  Object.keys(VQ).filter(id => vQState(id) === 'avail').sort((a, b) => (VQ[b].main ? 1 : 0) - (VQ[a].main ? 1 : 0)).forEach(id => {
    const q = VQ[id], gv = vNpc(q.giver); if (!gv) return; n++;
    const where = gv.scene === 'world' ? (VZONES.find(([, , , x, y, w, h]) => gv.x >= x && gv.x < x + w && gv.y >= y && gv.y < y + h)?.[1] || 'NAHWUTOPIA') : vBuilding(gv.scene).name;
    list.append(el('div', 'vQ' + (q.main ? ' main' : ''), `<div class="top"><span class="tag ${q.main ? 'tag-gold' : ''}">${q.main ? '★ Utama' : 'Sampingan'}</span><strong>${esc(q.title)}</strong><small>Temui ${esc(gv.name)} · ${esc(where)}</small></div>`));
  });
  if (!n) list.append(el('p', 'muted', 'Semua quest sudah kamu ambil. Hebat!'));
  body.append(list);
}
function vBigMap(G) {
  const root = vRootOf(G.scene.id), S = vSceneOf(root), body = vOverlay(G, 'map', 'Peta ' + vRootName(root), 'map');
  const wrap = el('div', 'vMapWrap'), c = document.createElement('canvas'); c.width = 512; c.height = 384; wrap.append(c); body.append(wrap);
  const g = c.getContext('2d'), k = 512 / S.w; g.imageSmoothingEnabled = true; g.drawImage(S.ground, 0, 0, 512, 384); for (const o of S.objs) if (o.cv.width > 24) g.drawImage(o.frames ? o.frames[0] : o.cv, (o.x - o.ax) * k, (o.y - o.ay) * k, o.cv.width * k, o.cv.height * k);
  if (root === 'world') for (const [, nm, , x, y, w, h] of VZONES) { const L = el('span', 'vZoneLbl'); L.textContent = nm; L.style.left = (x + w / 2) / VWW * 100 + '%'; L.style.top = (y + h / 2) / VWH * 100 + '%'; wrap.append(L); }
  else for (const b of VB.filter(b => b.parent === root)) { const L = el('span', 'vZoneLbl'); L.textContent = b.name; L.style.left = b.x / S.w * 100 + '%'; L.style.top = (b.y + 16) / S.h * 100 + '%'; wrap.append(L); }
  for (const n of VN) { const m = vMark(n); if (!m) continue; const [r, x, y] = vOutPos(n.scene, n.x, n.y); if (r !== root) continue; const p = el('i', 'vPin ' + m); p.textContent = VMARK[m][2]; p.title = n.name; p.style.left = x / S.w * 100 + '%'; p.style.top = y / S.h * 100 + '%'; wrap.append(p); }
  const [, px, py] = vOutPos(G.scene.id, V.x, V.y); const me = el('i', 'vPin me'); me.title = 'Kamu'; me.style.left = px / S.w * 100 + '%'; me.style.top = py / S.h * 100 + '%'; wrap.append(me);
  body.append(el('div', 'legend', '<span><i style="background:#e8423c"></i>Posisimu</span><span><i style="background:#ffc21a"></i>Quest utama</span><span><i style="background:#fff7a8"></i>Quest baru</span><span><i style="background:#7ae07a"></i>Siap diserahkan</span>'));
  const a = el('div', 'actions'); a.style.cssText = 'display:flex;justify-content:center;margin-top:12px'; a.append(btn('🗺 Buka atlas pulau', () => { vCloseOverlay(G); vToAtlas(G); }, 'btn btn-gold')); body.append(a);
}
function vShop(G, n) {
  const kind = n.shop, title = { accessory: 'Toko Aksesori', gear: 'Pandai Besi', skin: 'Toko Umum · Pakaian', pet: 'Toko Hewan' }[kind];
  const body = vOverlay(G, 'shop', title, kind === 'pet' ? 'heart' : 'chest');
  const total = vDone(); body.append(el('p', 'muted', `Barang terbuka seiring pelajaran yang kamu tuntaskan (${total} selesai). Pilih untuk dipakai — tanpa koin, semua hadiah belajar.`));
  const grid = el('div', 'vShopGrid'); body.append(grid);
  const rows = kind === 'pet' ? petList.map(p => ({ name: p[1], need: p[4], key: 'pet', val: p[0], sub: p[2] })) : kind === 'accessory' ? accessories.map((a, i) => ({ name: a, need: accessoryGates[i], key: 'accessory', val: i, rar: typeof accessoryRarity === 'function' ? accessoryRarity(i) : null })) : kind === 'gear' ? items.map((a, i) => ({ name: a[0], need: itemGates[i], key: 'gear', val: i })) : outfits.map((a, i) => ({ name: a, need: gates[i], key: 'skin', val: i }));
  rows.forEach(r => {
    const open = total >= r.need, on = user[r.key] === r.val, card = el('div', 'vItem' + (on ? ' on' : '') + (open ? '' : ' locked'));
    if (kind === 'pet') card.append(hdPetCanvas(r.val, 'idle', 40)); else { const c = document.createElement('canvas'); c.width = 72; c.height = 56; drawHero(c, { ...user, [r.key]: r.val }, 'idle', 0); card.append(c); }
    card.insertAdjacentHTML('beforeend', `<strong>${esc(r.name)}</strong><small>${r.rar ? esc(magicRarity[r.rar][0]) + ' · ' : ''}${open ? (on ? 'Dipakai' : 'Terbuka') : '🔒 ' + r.need + ' pelajaran'}</small>`);
    const b = btn(on ? '✓ Dipakai' : open ? 'Pakai' : 'Terkunci', async () => { if (!open || on) return; b.disabled = true; const ok = typeof save === 'function' ? await save(p => { p[r.key] = r.val; if (r.key === 'pet') p.petSkin = 0; }) : (user[r.key] = r.val, true); if (!ok) { b.disabled = false; return; } G.refresh(); vToast('Dipakai: ' + r.name); if (typeof chrome === 'function') chrome(route().name); vShop(G, n); }, on ? 'btn btn-green btn-sm' : open ? 'btn btn-gold btn-sm' : 'btn btn-parch btn-sm');
    b.disabled = !open; card.append(b); grid.append(card);
  });
}

// --- Kota multiplayer: pemain online saling bertemu + chat khusus kota -----------------
const vOtherFrames = new Map();
function vLookFrames(look) { const k = JSON.stringify([look.character, look.skin, look.gear, look.accessory]); if (!vOtherFrames.has(k)) vOtherFrames.set(k, vHeroFrames(look)); return vOtherFrames.get(k); }
function vBubble(g, text, x, y, Z) {
  g.font = `600 ${7 * Z}px "Pixelify Sans", sans-serif`; const maxW = 120 * Z, words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t2 = cur ? cur + ' ' + w : w; if (g.measureText(t2).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t2; } if (cur) lines.push(cur);
  const shown = lines.slice(0, 3); if (lines.length > 3) shown[2] += '…';
  const w = Math.min(maxW, Math.max(...shown.map(l => g.measureText(l).width))) + 10 * Z, lh = 9 * Z, h = shown.length * lh + 6 * Z, bx = Math.round(x - w / 2), by = Math.round(y - h);
  g.fillStyle = '#2a1d3c'; g.fillRect(bx - Z, by - Z, w + 2 * Z, h + 2 * Z); g.fillStyle = '#fffaf0'; g.fillRect(bx, by, w, h);
  g.fillStyle = '#2a1d3c'; g.fillRect(x - 2 * Z, by + h, 4 * Z, 2 * Z); g.fillStyle = '#fffaf0'; g.fillRect(x - Z, by + h, 2 * Z, Z);
  g.fillStyle = '#2a1d3c'; g.textAlign = 'center'; shown.forEach((l, i) => g.fillText(l, x, by + (i + 1) * lh)); 
}
function vTownPose(G) { return { scene: G.scene.id, x: Math.round(V.x), y: Math.round(V.y), facing: V.facing < 0 ? -1 : 1, moving: !!G.moving }; }
function vTownStart(G) {
  G.others = new Map(); G.bubbles = new Map(); G.chatSince = 0; G.townBusy = false;
  const box = el('div', 'vChat' + (G.host.clientWidth < 600 ? ' min' : '')), head = el('div', 'head'), log = el('div', 'log'), form = el('form', 'say'), inp = document.createElement('input');
  head.innerHTML = '<b>💬 Chat Kota</b><span class="online">menghubungkan…</span>'; const tog = btn('▾', () => box.classList.toggle('min'), 'mini'); tog.setAttribute('aria-label', 'Buka/tutup chat'); head.append(tog); head.onclick = e => { if (e.target === head || e.target.tagName === 'B') box.classList.toggle('min'); };
  log.setAttribute('aria-live', 'polite'); log.setAttribute('role', 'log');
  inp.maxLength = 120; inp.placeholder = 'Sapa pemain lain… (T)'; inp.setAttribute('aria-label', 'Pesan chat kota'); inp.autocomplete = 'off';
  const send = btn('Kirim', null, 'btn btn-gold btn-sm'); send.type = 'submit'; form.append(inp, send);
  box.append(head, log, form); G.host.append(box); G.chat = { box, log, inp, online: head.querySelector('.online') };
  log.append(el('div', 'line sys', 'Kamu berada di Kota NAHWUTOPIA. Pemain yang online akan terlihat di sini — sapa mereka!'));
  form.onsubmit = async e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; send.disabled = true; try { const d = await requestAccount('say', { text: t, pose: vTownPose(G), since: G.chatSince }); inp.value = ''; vTownApply(G, d); } catch (err) { vToast(err.message); } finally { send.disabled = false; } };
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { inp.blur(); G.cv.focus({ preventScroll: true }); } });
  inp.addEventListener('keyup', e => e.stopPropagation());
  const tick = async () => {
    if (!G.cv.isConnected) return;
    if (!document.hidden && !G.townBusy && vRootOf(G.scene.id) === 'world') { G.townBusy = true; try { vTownApply(G, await requestAccount('town', { pose: vTownPose(G), since: G.chatSince })); } catch (e) { G.chat.online.textContent = 'terputus, mencoba lagi…'; } finally { G.townBusy = false; } }
    G.townTimer = setTimeout(tick, 1100);
  };
  tick();
}
function vTownApply(G, d) {
  const seen = new Set();
  for (const p of d.players) { seen.add(p.id); let o = G.others.get(p.id); if (!o) { o = { cx: p.x, cy: p.y }; G.others.set(p.id, o); } if (o.scene !== p.scene) { o.cx = p.x; o.cy = p.y; o.px = null; } Object.assign(o, { name: p.name, look: p.look, scene: p.scene, tx: p.x, ty: p.y, facing: p.facing, moving: p.moving, teacher: p.teacher }); }
  for (const id of [...G.others.keys()]) if (!seen.has(id)) G.others.delete(id);
  for (const m of d.chat) { if (m.at <= G.chatSince) continue; G.chatSince = Math.max(G.chatSince, m.at); vChatLine(G, m); if (d.now - m.at < 8000) G.bubbles.set(m.mine ? 'me' : m.from, { text: m.text, until: G.t + 6 }); }
  G.chat.online.textContent = `👥 ${d.players.length + 1} online di kota`;
}
function vChatLine(G, m) {
  const line = el('div', 'line' + (m.mine ? ' mine' : '')), n = el('b', m.teacher ? 'guru' : ''); n.textContent = m.name + (m.teacher ? ' · Guru' : '') + ': ';
  const tm = el('small'); tm.textContent = new Date(m.at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' ';
  line.append(tm, n, document.createTextNode(m.text)); G.chat.log.append(line); while (G.chat.log.children.length > 40) G.chat.log.firstChild.remove(); G.chat.log.scrollTop = G.chat.log.scrollHeight;
}
