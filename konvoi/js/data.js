'use strict';
/* Levels, cars, passengers and siren kit. Every person and office here is made up. The cars carry the names of real models, drawn from scratch
   (see models.js); their makers have nothing to do with this game. Everything the player reads is in Indonesian. Money is in millions of rupiah. */
{
const K = window.K;
/* 'x.x.' to a number with one bit for each beat */
K.beat = s => [...s].reduce((n, c, i) => n | (c === 'x' ? 1 << i : 0), 0);
K.PAINT = [['Hitam', '#08090b'], ['Putih', '#dcdcd8'], ['Perak', '#8f959b'], ['Merah', '#8f0f12'], ['Biru', '#12336e'], ['Hijau', '#22402a'], ['Emas', '#8a6a2c'], ['Kuning', '#d49a10']];

/* cls: how grand the car feels, 1 to 5. soft: how well it hides bumps, 0 to 1. */
K.CARS = [
  { id: 'brio', merk: 'Honda', name: 'Brio RS', cls: 1, price: 0, top: 145, acc: 3.7, grip: .9, soft: .42, hp: 80, mass: .9 },
  { id: 'reborn', merk: 'Toyota', name: 'Kijang Innova Reborn', cls: 2, price: 0, top: 158, acc: 3.9, grip: .87, soft: .6, hp: 105, mass: 1.5 },
  { id: 'avanza', merk: 'Toyota', name: 'Avanza', cls: 2, price: 4, top: 150, acc: 3.7, grip: .86, soft: .55, hp: 95, mass: 1.2 },
  { id: 'angkot', merk: 'Suzuki', name: 'Carry Angkot', cls: 1, price: 5, top: 118, acc: 3.2, grip: .8, soft: .25, hp: 90, mass: 1.1 },
  { id: 'xpander', merk: 'Mitsubishi', name: 'Xpander Ultimate', cls: 2, price: 9, top: 154, acc: 3.8, grip: .87, soft: .64, hp: 98, mass: 1.3 },
  { id: 'hilux', merk: 'Toyota', name: 'Hilux Double Cabin', cls: 2, price: 14, top: 165, acc: 4.4, grip: .9, soft: .45, hp: 128, mass: 1.8 },
  { id: 'zenix', merk: 'Toyota', name: 'Innova Zenix Q Hybrid', cls: 3, price: 20, top: 172, acc: 4.7, grip: .92, soft: .74, hp: 108, mass: 1.6 },
  { id: 'fortuner', merk: 'Toyota', name: 'Fortuner GR Sport', cls: 3, price: 24, top: 175, acc: 4.6, grip: .9, soft: .63, hp: 126, mass: 1.9 },
  { id: 'pajero', merk: 'Mitsubishi', name: 'Pajero Sport Dakar', cls: 3, price: 26, top: 176, acc: 4.7, grip: .91, soft: .64, hp: 126, mass: 1.9 },
  { id: 'hiace', merk: 'Toyota', name: 'HiAce Premio', cls: 3, price: 30, top: 150, acc: 3.6, grip: .84, soft: .78, hp: 122, mass: 2.3 },
  { id: 'crv', merk: 'Honda', name: 'CR-V RS Hybrid', cls: 3, price: 34, top: 184, acc: 5.1, grip: .95, soft: .72, hp: 108, mass: 1.6 },
  { id: 'rubicon', merk: 'Jeep', name: 'Wrangler Rubicon', cls: 3, price: 42, top: 160, acc: 4.8, grip: .97, soft: .5, hp: 150, mass: 1.9 },
  { id: 'ioniq', merk: 'Hyundai', name: 'Ioniq 5', cls: 4, price: 48, top: 188, acc: 6.9, grip: 1, soft: .78, hp: 105, mass: 1.9, ev: 1 },
  { id: 'camry', merk: 'Toyota', name: 'Camry Hybrid', cls: 4, price: 54, top: 208, acc: 5.5, grip: .99, soft: .84, hp: 108, mass: 1.6 },
  { id: 'patrol', merk: 'Toyota', name: 'Fortuner Patwal', cls: 3, price: 65, top: 196, acc: 5.6, grip: 1, soft: .6, hp: 140, mass: 1.9, siren: 1.35 },
  { id: 'denza', merk: 'Denza', name: 'D9', cls: 5, price: 74, top: 180, acc: 5.9, grip: .92, soft: .93, hp: 112, mass: 2.4, ev: 1 },
  { id: 'alphard', merk: 'Toyota', name: 'Alphard HEV 2026', cls: 5, price: 85, top: 176, acc: 4.7, grip: .91, soft: .97, hp: 120, mass: 2.2 },
  { id: 'bus', merk: '', name: 'Bus Kota', cls: 2, price: 90, top: 112, acc: 2.6, grip: .78, soft: .7, hp: 260, mass: 8 },
  { id: 'x5', merk: 'BMW', name: 'X5 xDrive40i', cls: 5, price: 105, top: 215, acc: 6.2, grip: 1.01, soft: .83, hp: 140, mass: 2.2 },
  { id: 'ix', merk: 'BMW', name: 'iX xDrive50', cls: 5, price: 112, top: 200, acc: 7.2, grip: 1, soft: .92, hp: 128, mass: 2.5, ev: 1 },
  { id: 'lc300', merk: 'Toyota', name: 'Land Cruiser 300', cls: 5, price: 120, top: 200, acc: 5.5, grip: .95, soft: .85, hp: 168, mass: 2.6 },
  { id: 'gle', merk: 'Mercedes-Benz', name: 'GLE 450', cls: 5, price: 128, top: 212, acc: 6, grip: .99, soft: .9, hp: 142, mass: 2.3 },
  { id: 'lm', merk: 'Lexus', name: 'LM 350h', cls: 5, price: 135, top: 180, acc: 4.9, grip: .92, soft: 1, hp: 122, mass: 2.3 },
  { id: 'bmw7', merk: 'BMW', name: '735i', cls: 5, price: 150, top: 218, acc: 6.4, grip: 1.03, soft: .97, hp: 130, mass: 2.1 },
  { id: 'sclass', merk: 'Mercedes-Benz', name: 'S 450', cls: 5, price: 170, top: 220, acc: 6.3, grip: 1.02, soft: 1, hp: 130, mass: 2.1 },
  { id: 'gclass', merk: 'Mercedes-AMG', name: 'G 63', cls: 5, price: 195, top: 220, acc: 6.8, grip: .97, soft: .7, hp: 172, mass: 2.6 },
  { id: 'maung', merk: 'Pindad', name: 'Maung Garuda', cls: 5, price: 230, top: 176, acc: 5, grip: .96, soft: .88, hp: 230, mass: 2.95 }];
/* a car's colour is one of the eight above (a number) or any colour the player mixed (#rrggbb) */
K.cat = p => typeof p === 'string' ? p : (K.PAINT[p] || K.PAINT[0])[1];
K.carName = id => { const c = K.CARS.find(q => q.id === id); return (c.merk + ' ' + c.name).trim(); };
/* cars from the first version of the game, so old saves keep what was bought */
K.OLDCAR = { hatch: 'brio', mpv: 'reborn', pickup: 'hilux', suvm: 'fortuner', minibus: 'hiace', jeep: 'rubicon', ev: 'ioniq', van: 'alphard', suv: 'lc300', sedan: 'sclass' };

/* What sets each kind of passenger off: ride comfort, delay, noise, bad press, a cheap car. */
K.TEMPER = {
  sabar: { c: .7, h: .55, n: .3, i: .3, k: .4, id: 'Penyabar', hid: 'Susah marah. Cocok untuk belajar.' },
  buru: { c: .7, h: 1.9, n: .2, i: .4, k: .7, id: 'Buru-buru', hid: 'Benci macet dan telat.' },
  mabuk: { c: 1.9, h: .6, n: .6, i: .4, k: .5, id: 'Mabuk darat', hid: 'Jangan rem mendadak atau banting setir.' },
  gengsi: { c: .9, h: .9, n: .3, i: .7, k: 2.1, id: 'Gengsian', hid: 'Ngambek kalau mobilnya murah.' },
  tidur: { c: 1.2, h: .4, n: 2.3, i: .3, k: .6, id: 'Tukang tidur', hid: 'Sirene membangunkannya.' },
  konten: { c: .7, h: .8, n: 0, i: .1, k: 1.3, id: 'Anak konten', hid: 'Mau strobo nyala terus.' },
  citra: { c: .9, h: .8, n: .6, i: 2.2, k: .9, id: 'Jaga citra', hid: 'Panik kalau warga marah.' },
  galak: { c: 1.2, h: 1.5, n: .4, i: .6, k: 1.1, id: 'Galak', hid: 'Semuanya bikin marah.' },
  tamu: { c: 1.7, h: 1, n: 1, i: 1.5, k: 1.8, id: 'Tamu agung', hid: 'Harus sempurna. Bayarannya paling besar.' } };

/* the grandest car class each passenger expects */
K.need = p => Math.min(5, Math.max(1, Math.ceil(p.pay * 1.5 - .3)));
K.PEOPLE = [
  { id: 'slamet', name: 'Pak Slamet', role: 'Lurah Kebon Waru', t: 'sabar', pay: 1, lv: 1, face: { skin: '#b9835a', hair: 'peci', mou: 1, top: 'khaki', age: 1, w: 1.08 } },
  { id: 'ratna', name: 'Bu Ratna', role: 'Camat Gercep', t: 'buru', pay: 1.25, lv: 1, face: { skin: '#c89468', hair: 'hijab', hc: '#2f6d73', top: 'khaki', w: 1 } },
  { id: 'gunadi', name: 'Pak Gunadi', role: 'Kepala Dinas Taman', t: 'mabuk', pay: 1.4, lv: 2, face: { skin: '#a8744c', hair: 'short', hc: '#1b1613', gl: 1, top: 'batik', bc: '#7a3b1f', w: .94 } },
  { id: 'keisha', name: 'Mbak Keisha', role: 'Selebgram, anak pejabat', t: 'konten', pay: 1.5, lv: 3, face: { skin: '#dcae86', hair: 'long', hc: '#5a2f1c', sun: 1, top: 'tee', bc: '#d94f7c', w: .92 } },
  { id: 'tagor', name: 'Pak Tagor', role: 'Ketua Komisi Nasi Kotak', t: 'tidur', pay: 1.65, lv: 4, face: { skin: '#a06c46', hair: 'bald', mou: 2, top: 'suit', age: 1, w: 1.2 } },
  { id: 'melati', name: 'Bu Melati', role: 'Anggota Dewan', t: 'gengsi', pay: 1.8, lv: 5, face: { skin: '#d3a077', hair: 'bun', hc: '#17120f', ear: 1, top: 'suit', bc: '#7c1d3b', w: .98 } },
  { id: 'wiryo', name: 'Pak Wiryo', role: 'Menteri Urusan Rapat', t: 'citra', pay: 2.1, lv: 6, face: { skin: '#b17c54', hair: 'peci', gl: 1, top: 'suit', age: 1, w: 1 } },
  { id: 'intan', name: 'Bu Intan', role: 'Direktur Utama BUMN Kerupuk', t: 'buru', pay: 2.3, lv: 7, face: { skin: '#cf9a70', hair: 'hijab', hc: '#8a2e46', gl: 1, top: 'batik', bc: '#1f4f6b', w: .96 } },
  { id: 'bonar', name: 'Pak Bonar', role: 'Jenderal (Purn.)', t: 'galak', pay: 2.5, lv: 8, face: { skin: '#96633f', hair: 'short', hc: '#9a9a98', mou: 3, top: 'green', age: 1, w: 1.12 } },
  { id: 'tamu', name: 'Yang Mulia Orlando', role: 'Tamu negara dari Kerajaan Seberang', t: 'tamu', pay: 3.2, lv: 9, face: { skin: '#e3b894', hair: 'crown', hc: '#c9a24a', mou: 4, top: 'royal', w: 1.04 } }];

/* a, b: metres along the route. time: seconds allowed. jam: how thick the traffic is. */
K.LEVELS = [
  { n: 'Jemput Pak Lurah', r: 'elit', a: 60, b: 1390, t: 'sore', time: 165, jam: .6, pay: 3, slots: 2, from: 'Rumah Bukit Kencana', to: 'Gerbang depan' },
  { n: 'Rapat pagi di Sudirman', r: 'kota', a: 900, b: 2860, t: 'siang', time: 175, jam: .85, pay: 4, slots: 2, ev: [[.45, 'ambulans']], from: 'Thamrin', to: 'Sudirman' },
  { n: 'Kejar pesawat', r: 'tol', a: 900, b: 4100, t: 'siang', time: 168, jam: .8, pay: 5, slots: 3, ev: [[.6, 'ambulans']], from: 'Tol Dalam Kota', to: 'Tol Sedyatmo' },
  { n: 'Akhir pekan ke Puncak', r: 'puncak', a: 60, b: 2050, t: 'pagi', time: 215, jam: .6, pay: 6, slots: 3, from: 'Cisarua', to: 'Kebun teh' },
  { n: 'Hujan jam pulang kantor', r: 'kota', a: 1500, b: 3900, t: 'sore', rain: 1, time: 228, jam: 1.1, pay: 8, slots: 3, ev: [[.5, 'ambulans']], from: 'Kanal Banjir', to: 'Gatot Subroto' },
  { n: 'Senja di tol bandara', r: 'tol', a: 2500, b: 6200, t: 'sore', time: 188, jam: 1, pay: 9, slots: 4, ev: [[.35, 'ambulans']], from: 'Pluit', to: 'Bandara' },
  { n: 'Jakarta malam hari', r: 'kota', a: 60, b: 3300, t: 'malam', time: 285, jam: .9, pay: 11, slots: 4, ev: [[.3, 'ambulans'], [.75, 'ambulans']], from: 'Medan Merdeka', to: 'Gatot Subroto' },
  { n: 'Puncak macet total', r: 'puncak', a: 500, b: 3850, t: 'sore', rain: 1, time: 365, jam: 1, pay: 13, slots: 4, ev: [[.4, 'ambulans']], from: 'Tugu Utara', to: 'Puncak Pass' },
  { n: 'Jemput tamu negara', r: 'tol', a: 300, b: 6250, t: 'malam', rain: 1, time: 300, jam: 1, pay: 16, slots: 4, ev: [[.25, 'ambulans'], [.7, 'ambulans']], from: 'Tol Dalam Kota', to: 'Bandara' },
  { n: 'Iring-iringan penuh', r: 'kota', a: 60, b: 4320, t: 'sore', time: 370, jam: .85, pay: 22, slots: 4, ev: [[.2, 'ambulans'], [.5, 'ambulans'], [.8, 'ambulans']], from: 'Medan Merdeka', to: 'Senayan' }];

/* ---------- strobe kit: two colours, a 16-beat pattern for each side, a speed and the places the lamps are bolted on ---------- */
K.LAMPU = [['Biru', '#1a50ff'], ['Merah', '#ff1408'], ['Putih', '#eef2ff'], ['Kuning', '#ff9a10'], ['Hijau', '#18ff5a'], ['Ungu', '#a030ff'], ['Toska', '#10e8ff'], ['Merah muda', '#ff3a9a']];
K.POLA = [['Tiga kedip', 'x.x.x...........', '........x.x.x...'], ['Dua kedip', 'x.x.....x.x.....', '....x.x.....x.x.'], ['Kiri kanan', 'xxxx....xxxx....', '....xxxx....xxxx'], ['Rapat', 'x.x.x.x.........', '........x.x.x.x.'], ['Silang cepat', 'xx..xx..xx..xx..', '..xx..xx..xx..xx'], ['Barengan', 'xx..xx..........', 'xx..xx..........'], ['Kilat', 'x...............', '........x.......'], ['Santai', 'xxxxxxx.........', '........xxxxxxx.']].map(([n, a, b]) => ({ n, a: K.beat(a), b: K.beat(b) }));
K.LAJU = [.55, .85, 1.25, 1.65, 2.1];
K.TEMPAT = [['kisi', 'Gril'], ['kaca', 'Kaca depan'], ['atap', 'Atap'], ['bumper', 'Bumper'], ['spion', 'Spion'], ['samping', 'Samping'], ['belakang', 'Kaca belakang']];
/* ready-made sets to start from */
K.RACIKAN = [['Pejabat', { a: '#1a50ff', b: '#eef2ff', p: 1, sp: 3, at: ['kisi', 'kaca', 'belakang'], hl: 0 }], ['Patwal', { a: '#1a50ff', b: '#1a50ff', p: 0, sp: 3, at: ['kisi', 'atap', 'belakang'], hl: 0 }], ['Merah biru', { a: '#1a50ff', b: '#ff1408', p: 0, sp: 3, at: ['kisi', 'kaca', 'belakang'], hl: 0 }], ['Full kuning', { a: '#ff9a10', b: '#ff9a10', p: 2, sp: 2, at: ['atap', 'bumper', 'belakang'], hl: 0 }], ['Full lampu', { a: '#1a50ff', b: '#ff1408', p: 4, sp: 4, at: K.TEMPAT.map(q => q[0]), hl: 1 }]].map(([n, q]) => ({ n, set: { a: q.a, b: q.b, pa: K.POLA[q.p].a, pb: K.POLA[q.p].b, sp: q.sp, at: q.at, hl: q.hl } }));
/* which side is lit at a given time: [left, right] */
K.kedip = (s, time, soft) => { const k = Math.floor((time * K.LAJU[s.sp - 1] * (soft ? .3 : 1) % 1) * 16); return [s.pa >> k & 1, s.pb >> k & 1, k]; };
/* the three sounds an Indonesian siren box loops; the single "tot tot" has its own button */
K.SIREN = { wuk: { name: 'Wuk wuk', range: 98, rate: 1.35, pub: .32, noise: 1.05 }, wiu: { name: 'Wiu wiu', range: 112, rate: 1, pub: .36, noise: 1.1 }, yelp: { name: 'Yelp', range: 82, rate: 1.8, pub: .42, noise: 1.3 }, tet: { name: 'Tetetet', range: 62, rate: 2.6, pub: .62, noise: 1.7 }, ninu: { name: 'Ninu', range: 88, rate: 1.25, pub: .24, noise: .7 } };
K.RANKS = [[0, 'Sopir magang'], [3, 'Sopir honorer'], [7, 'Sopir dinas'], [12, 'Sopir senior'], [18, 'Komandan konvoi'], [25, 'Legenda jalanan']];
}
