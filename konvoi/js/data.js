'use strict';
/* Levels, cars, passengers, convoys and siren kit. Every person and office here is made up, the President too. The cars carry the names of real models, drawn from scratch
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
  { id: 'patrol', merk: 'Toyota', name: 'Fortuner Patwal', cls: 3, price: 65, top: 196, acc: 5.6, grip: 1, soft: .6, hp: 140, mass: 1.9, siren: 1.35, pol: 1 },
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
  { id: 'maung', merk: 'Pindad', name: 'Maung Garuda', cls: 5, price: 230, top: 182, acc: 5.4, grip: .97, soft: .92, hp: 230, mass: 2.95 },
  { id: 'polsed', merk: 'Toyota', name: 'Camry Patwal', j: 'patwal', baru: 1, cls: 3, price: 60, top: 222, acc: 6.2, grip: 1.03, soft: .74, hp: 138, mass: 1.7, siren: 1.35, pol: 1 },
  { id: 'polion', merk: 'Hyundai', name: 'Ioniq 5 Patwal', j: 'patwal', baru: 1, cls: 3, price: 60, top: 205, acc: 7.1, grip: 1.02, soft: .74, hp: 138, mass: 2, siren: 1.35, pol: 1, ev: 1 },
  { id: 'crown', merk: 'Toyota', name: 'Crown', j: 'sedan', baru: 1, cls: 5, price: 95, top: 205, acc: 5.8, grip: 1, soft: .94, hp: 124, mass: 1.9 },
  { id: 's600', merk: 'Mercedes-Benz', name: 'S 600 Guard', j: 'sedan', baru: 1, cls: 5, price: 220, top: 210, acc: 5.6, grip: 1, soft: 1, hp: 240, mass: 3.8 },
  { id: 'vellfire', merk: 'Toyota', name: 'Vellfire', j: 'mpv', baru: 1, cls: 5, price: 88, top: 180, acc: 5, grip: .92, soft: .95, hp: 120, mass: 2.2 },
  { id: 'prado', merk: 'Toyota', name: 'Land Cruiser Prado', j: 'suv', baru: 1, cls: 4, price: 92, top: 185, acc: 5, grip: .95, soft: .78, hp: 158, mass: 2.4 },
  { id: 'defender', merk: 'Land Rover', name: 'Defender 110', j: 'suv', baru: 1, cls: 4, price: 110, top: 195, acc: 5.6, grip: .97, soft: .82, hp: 166, mass: 2.4 },
  { id: 'range', merk: 'Land Rover', name: 'Range Rover', j: 'suv', baru: 1, cls: 5, price: 180, top: 220, acc: 6.3, grip: .98, soft: .98, hp: 160, mass: 2.6 },
  { id: 'palisade', merk: 'Hyundai', name: 'Palisade', j: 'suv', baru: 1, cls: 4, price: 55, top: 195, acc: 5.1, grip: .94, soft: .86, hp: 136, mass: 2.1 },
  { id: 'hrv', merk: 'Honda', name: 'HR-V RS', j: 'suv', baru: 1, cls: 3, price: 26, top: 190, acc: 5.3, grip: .95, soft: .68, hp: 104, mass: 1.4 },
  { id: 'seal', merk: 'BYD', name: 'Seal', j: 'sedan', baru: 1, cls: 4, price: 50, top: 200, acc: 7.6, grip: 1.03, soft: .82, hp: 112, mass: 2.1, ev: 1 },
  { id: 'civic', merk: 'Honda', name: 'Civic RS', j: 'sedan', baru: 1, cls: 3, price: 38, top: 212, acc: 6, grip: 1.03, soft: .66, hp: 104, mass: 1.4 },
  { id: 'ambul', merk: 'Toyota', name: 'HiAce Ambulans', j: 'patwal', baru: 1, cls: 2, price: 40, top: 165, acc: 4.4, grip: .88, soft: .72, hp: 126, mass: 2.4, siren: 1.1, pol: 1 }];
/* which shelf of the car list each one stands on */
K.JENIS = [['patwal', 'Patwal', 'patrol'], ['suv', 'SUV', 'fortuner pajero crv rubicon lc300 x5 ix gle gclass maung'], ['mpv', 'MPV', 'avanza xpander reborn zenix alphard lm denza hiace'], ['sedan', 'Sedan', 'camry bmw7 sclass'], ['lain', 'Lainnya', 'brio ioniq hilux angkot bus']]; for (const [j, , l] of K.JENIS) for (const id of l.split(' ')) K.CARS.find(c => c.id === id).j = j;
/* what one level of the workshop does to a car (levels 1 to 5), and its price in millions */
K.TINGKAT = { n: 5, harga: t => 6 + 4 * t, jadi: (c, t = 1) => { const k = t - 1; return k ? { ...c, acc: c.acc * (1 + .06 * k), grip: c.grip * (1 + .02 * k), top: c.top * (1 + .025 * k), hp: c.hp * (1 + .16 * k), soft: Math.min(1, c.soft + .02 * k) } : c; } };
/* a car's colour is one of the eight above (a number) or any colour the player mixed (#rrggbb) */
K.cat = p => typeof p === 'string' ? p : (K.PAINT[p] || K.PAINT[0])[1];
K.carName = id => { const c = K.CARS.find(q => q.id === id); return (c.merk + ' ' + c.name).trim(); };
/* cars from the first version of the game, so old saves keep what was bought */
K.OLDCAR = { hatch: 'brio', mpv: 'reborn', pickup: 'hilux', suvm: 'fortuner', minibus: 'hiace', jeep: 'rubicon', ev: 'ioniq', van: 'alphard', suv: 'lc300', sedan: 'sclass' };

/* What sets each kind of passenger off: ride comfort, delay, noise, bad press, a cheap car. */
K.TEMPER = {
  wibawa: { c: 1, h: .75, n: .35, i: 1.3, k: .9, id: 'Berwibawa', hid: 'Tenang, tapi tidak suka rem mendadak dan warga yang marah.' },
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
K.need = p => p.need || Math.min(5, Math.max(1, Math.ceil(p.pay * 1.5 - .3)));
K.PEOPLE = [
  { id: 'presiden', name: 'Presiden Adiwangsa', pendek: 'Presiden', role: 'Presiden', t: 'wibawa', pay: 1.6, need: 4, lv: 1, ri: 1, face: { skin: '#b9855c', hair: 'peci', hc: '#8d8d8b', top: 'suit', age: 1, w: 1.08 } },
  { id: 'ibu', jk: 'w', name: 'Ibu Negara Kinasih', pendek: 'Ibu Negara', role: 'Ibu Negara', t: 'sabar', pay: 1.1, need: 3, lv: 1, face: { skin: '#d3a077', hair: 'bun', hc: '#2a1d17', ear: 1, top: 'batik', bc: '#9c2f45', w: .96 } },
  { id: 'wapres', name: 'Wakil Presiden Suryadi', pendek: 'Wakil Presiden', role: 'Wakil Presiden', t: 'sabar', pay: 1.3, need: 3, lv: 2, face: { skin: '#a8744c', hair: 'short', hc: '#4a4642', gl: 1, top: 'suit', w: 1 } },
  { id: 'slamet', name: 'Pak Slamet', role: 'Ajudan Presiden', t: 'sabar', pay: 1, lv: 1, face: { skin: '#b9835a', hair: 'peci', mou: 1, top: 'khaki', age: 1, w: 1.08 } },
  { id: 'ratna', jk: 'w', name: 'Bu Ratna', role: 'Protokol Istana', t: 'buru', pay: 1.25, lv: 1, face: { skin: '#c89468', hair: 'hijab', hc: '#2f6d73', top: 'khaki', w: 1 } },
  { id: 'gunadi', name: 'Pak Gunadi', role: 'Dokter kepresidenan', t: 'mabuk', pay: 1.4, lv: 2, face: { skin: '#a8744c', hair: 'short', hc: '#1b1613', gl: 1, top: 'batik', bc: '#7a3b1f', w: .94 } },
  { id: 'keisha', jk: 'w', name: 'Mbak Keisha', role: 'Tim media Istana', t: 'konten', pay: 1.5, lv: 3, face: { skin: '#dcae86', hair: 'long', hc: '#5a2f1c', sun: 1, top: 'tee', bc: '#d94f7c', w: .92 } },
  { id: 'tagor', name: 'Pak Tagor', role: 'Kepala Dapur Istana', t: 'tidur', pay: 1.65, lv: 4, face: { skin: '#a06c46', hair: 'bald', mou: 2, top: 'suit', age: 1, w: 1.2 } },
  { id: 'melati', jk: 'w', name: 'Bu Melati', role: 'Ketua Dewan', t: 'gengsi', pay: 1.8, lv: 5, face: { skin: '#d3a077', hair: 'bun', hc: '#17120f', ear: 1, top: 'suit', bc: '#7c1d3b', w: .98 } },
  { id: 'wiryo', name: 'Pak Wiryo', role: 'Juru bicara Istana', t: 'citra', pay: 2.1, lv: 6, face: { skin: '#b17c54', hair: 'peci', gl: 1, top: 'suit', age: 1, w: 1 } },
  { id: 'intan', jk: 'w', name: 'Bu Intan', role: 'Menteri Urusan Rapat', t: 'buru', pay: 2.3, lv: 7, face: { skin: '#cf9a70', hair: 'hijab', hc: '#8a2e46', gl: 1, top: 'batik', bc: '#1f4f6b', w: .96 } },
  { id: 'bonar', name: 'Pak Bonar', role: 'Komandan pengawal', t: 'galak', pay: 2.5, lv: 8, face: { skin: '#96633f', hair: 'short', hc: '#9a9a98', mou: 3, top: 'green', age: 1, w: 1.12 } },
  { id: 'tamu', name: 'Yang Mulia Orlando', role: 'Tamu negara dari Kerajaan Seberang', t: 'tamu', pay: 3.2, lv: 9, face: { skin: '#e3b894', hair: 'crown', hc: '#c9a24a', mou: 4, top: 'royal', w: 1.04 } }];

/* a, b: metres along the route. time: seconds allowed. jam: how thick the traffic is. */
K.LEVELS = [
  { n: 'Jemput Presiden di rumah', r: 'elit', a: 60, b: 1390, t: 'sore', time: 165, jam: .6, pay: 3, from: 'Rumah Bukit Kencana', to: 'Gerbang depan' },
  { n: 'Buka pameran di Sudirman', r: 'kota', a: 900, b: 2860, t: 'siang', time: 175, jam: .85, pay: 4, ev: [[.45, 'ambulans']], from: 'Thamrin', to: 'Sudirman' },
  { n: 'Kejar pesawat kepresidenan', r: 'tol', a: 900, b: 4100, t: 'siang', time: 168, jam: .8, pay: 5, ev: [[.6, 'ambulans']], from: 'Tol Dalam Kota', to: 'Tol Sedyatmo' },
  { n: 'Tinjau kebun teh di Puncak', r: 'puncak', a: 60, b: 2050, t: 'pagi', time: 215, jam: .6, pay: 6, from: 'Cisarua', to: 'Kebun teh' },
  { n: 'Hujan deras, tinjau banjir', r: 'kota', a: 1500, b: 3900, t: 'sore', rain: 1, time: 228, jam: 1.1, pay: 8, ev: [[.5, 'ambulans']], from: 'Kanal Banjir', to: 'Gatot Subroto' },
  { n: 'Terbang ke luar negeri', r: 'tol', a: 2500, b: 6200, t: 'sore', time: 188, jam: 1, pay: 9, ev: [[.35, 'ambulans']], from: 'Pluit', to: 'Bandara' },
  { n: 'Jamuan malam kenegaraan', r: 'kota', a: 60, b: 3300, t: 'malam', time: 285, jam: .9, pay: 11, ev: [[.3, 'ambulans'], [.75, 'ambulans']], from: 'Medan Merdeka', to: 'Gatot Subroto' },
  { n: 'Rapat kilat di Puncak Pass', r: 'puncak', a: 500, b: 3850, t: 'sore', rain: 1, time: 365, jam: 1, pay: 13, ev: [[.4, 'ambulans']], from: 'Tugu Utara', to: 'Puncak Pass' },
  { n: 'Jemput tamu negara', r: 'tol', a: 300, b: 6250, t: 'malam', rain: 1, time: 315, jam: .8, pay: 16, ev: [[.25, 'ambulans'], [.7, 'ambulans']], from: 'Tol Dalam Kota', to: 'Bandara' },
  { n: 'Pidato kenegaraan', r: 'kota', a: 60, b: 4290, t: 'sore', time: 370, jam: .85, pay: 22, ev: [[.2, 'ambulans'], [.5, 'ambulans'], [.8, 'ambulans']], from: 'Medan Merdeka', to: 'Senayan' }];

/* ---------- strobe kit: two colours, a 16-beat pattern for each side, a speed and the places the lamps are bolted on ---------- */
K.LAMPU = [['Biru', '#1a50ff'], ['Merah', '#ff1408'], ['Putih', '#eef2ff'], ['Kuning', '#ff9a10'], ['Hijau', '#18ff5a'], ['Ungu', '#a030ff'], ['Toska', '#10e8ff'], ['Merah muda', '#ff3a9a']];
K.POLA = [['Tiga kedip', 'x.x.x...........', '........x.x.x...'], ['Dua kedip', 'x.x.....x.x.....', '....x.x.....x.x.'], ['Kiri kanan', 'xxxx....xxxx....', '....xxxx....xxxx'], ['Rapat', 'x.x.x.x.........', '........x.x.x.x.'], ['Silang cepat', 'xx..xx..xx..xx..', '..xx..xx..xx..xx'], ['Barengan', 'xx..xx..........', 'xx..xx..........'], ['Kilat', 'x...............', '........x.......'], ['Santai', 'xxxxxxx.........', '........xxxxxxx.']].map(([n, a, b]) => ({ n, a: K.beat(a), b: K.beat(b) }));
K.LAJU = [.55, .85, 1.25, 1.65, 2.1];
K.TEMPAT = [['kisi', 'Gril'], ['kaca', 'Kaca depan'], ['atap', 'Atap'], ['bumper', 'Bumper'], ['spion', 'Spion'], ['samping', 'Samping'], ['belakang', 'Kaca belakang']];
/* ready-made sets to start from */
K.RACIKAN = [['RI 1', { a: '#1a50ff', b: '#ff1408', p: 0, sp: 3, at: ['kisi', 'kaca', 'belakang'], hl: 1 }], ['Pejabat', { a: '#1a50ff', b: '#eef2ff', p: 1, sp: 3, at: ['kisi', 'kaca', 'belakang'], hl: 0 }], ['Patwal', { a: '#1a50ff', b: '#1a50ff', p: 0, sp: 3, at: ['kisi', 'atap', 'belakang'], hl: 0 }], ['Merah biru', { a: '#1a50ff', b: '#ff1408', p: 0, sp: 3, at: ['kisi', 'kaca', 'belakang'], hl: 0 }], ['Full kuning', { a: '#ff9a10', b: '#ff9a10', p: 2, sp: 2, at: ['atap', 'bumper', 'belakang'], hl: 0 }], ['Full lampu', { a: '#1a50ff', b: '#ff1408', p: 4, sp: 4, at: K.TEMPAT.map(q => q[0]), hl: 1 }]].map(([n, q]) => ({ n, set: { a: q.a, b: q.b, pa: K.POLA[q.p].a, pb: K.POLA[q.p].b, sp: q.sp, at: q.at, hl: q.hl } }));
/* which side is lit at a given time: [left, right] */
K.kedip = (s, time, soft) => { const k = Math.floor((time * K.LAJU[s.sp - 1] * (soft ? .3 : 1) % 1) * 16); return [s.pa >> k & 1, s.pb >> k & 1, k]; };
/* the three sounds an Indonesian siren box loops; the single "tot tot" has its own button */
K.SIREN = { wuk: { name: 'Wuk wuk', range: 98, rate: 1.35, pub: .32, noise: 1.05 }, wiu: { name: 'Wiu wiu', range: 112, rate: 1, pub: .36, noise: 1.1 }, yelp: { name: 'Yelp', range: 82, rate: 1.8, pub: .42, noise: 1.3 }, tet: { name: 'Tetetet', range: 62, rate: 2.6, pub: .62, noise: 1.7 }, ninu: { name: 'Ninu', range: 88, rate: 1.25, pub: .24, noise: .7 } };
K.RANKS = [[0, 'Sopir cadangan Istana'], [3, 'Sopir rombongan'], [7, 'Sopir Istana'], [12, 'Sopir senior Istana'], [18, 'Sopir kepercayaan Presiden'], [25, 'Legenda Istana']];

/* ---------- the convoy: motorcycles first, then the front cars, the President's car (always driven by the player), then the cars behind ---------- */
K.MAKS = { motor: 8, depan: 4, belakang: 5 };
K.FORMASI = [['v', 'Segitiga'], ['dua', 'Dua baris'], ['satu', 'Satu baris']];
/* ready-made convoys to start from; paints are numbers from K.PAINT */
K.ROMBONGAN = [
  { n: 'Resmi', motor: { n: 4, f: 'v', pas: 0, paint: 1 }, depan: [['polsed', 1], ['polion', 1], ['patrol', 1]], belakang: [['gclass', 0], ['alphard', 0], ['ambul', 1]] },
  { n: 'Sederhana', motor: { n: 2, f: 'dua', pas: 0, paint: 1 }, depan: [['patrol', 1]], belakang: [['zenix', 0]] },
  { n: 'Serba putih', motor: { n: 4, f: 'dua', pas: 0, paint: 1 }, depan: [['polion', 1], ['patrol', 1]], ri: 1, belakang: [['lc300', 1], ['vellfire', 1], ['palisade', 1]] },
  { n: 'Serba hitam', motor: { n: 4, f: 'v', pas: 1, paint: 0 }, depan: [['prado', 0], ['crown', 0]], ri: 0, belakang: [['range', 0], ['gclass', 0], ['vellfire', 0]] },
  { n: 'Paling panjang', motor: { n: 8, f: 'v', pas: 0, paint: 1 }, depan: [['polsed', 1], ['polion', 1], ['patrol', 1], ['prado', 0]], belakang: [['gclass', 0], ['alphard', 0], ['s600', 0], ['hiace', 1], ['ambul', 1]] }];
}
