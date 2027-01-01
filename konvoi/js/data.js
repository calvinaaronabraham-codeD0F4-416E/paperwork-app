'use strict';
/* Levels, cars, passengers and siren kit. Every person, office and car model here is made up. Money is in millions of rupiah. */
{
const K = window.K;
K.PAINT = [['Hitam', 'Black', '#08090b'], ['Putih', 'White', '#dcdcd8'], ['Perak', 'Silver', '#8f959b'], ['Merah', 'Red', '#8f0f12'], ['Biru', 'Blue', '#12336e'], ['Hijau', 'Green', '#22402a'], ['Emas', 'Gold', '#8a6a2c'], ['Kuning', 'Yellow', '#d49a10']];

/* cls: how grand the car feels, 1 to 5. soft: how well it hides bumps, 0 to 1. */
K.CARS = [
  { id: 'hatch', name: 'Kancil 1.0', cls: 1, price: 0, top: 138, acc: 3.5, grip: .86, soft: .4, hp: 80, mass: .9 },
  { id: 'mpv', name: 'Nusa Keluarga', cls: 2, price: 0, top: 150, acc: 3.7, grip: .86, soft: .55, hp: 95, mass: 1.2 },
  { id: 'angkot', name: 'Angkot M-01', cls: 1, price: 5, top: 118, acc: 3.2, grip: .8, soft: .25, hp: 90, mass: 1.1 },
  { id: 'pickup', name: 'Juragan 4x4', cls: 2, price: 14, top: 160, acc: 4.3, grip: .9, soft: .45, hp: 125, mass: 1.7 },
  { id: 'suvm', name: 'Badak 2.4', cls: 3, price: 24, top: 172, acc: 4.5, grip: .9, soft: .65, hp: 125, mass: 1.8 },
  { id: 'minibus', name: 'Rombongan 12', cls: 3, price: 30, top: 148, acc: 3.5, grip: .84, soft: .75, hp: 120, mass: 2.2 },
  { id: 'jeep', name: 'Rimba 4x4', cls: 3, price: 42, top: 158, acc: 4.8, grip: .97, soft: .5, hp: 150, mass: 1.9 },
  { id: 'ev', name: 'Petir EV', cls: 4, price: 55, top: 205, acc: 7, grip: 1, soft: .8, hp: 105, mass: 1.9 },
  { id: 'patrol', name: 'Patwal V6', cls: 3, price: 65, top: 196, acc: 5.6, grip: 1, soft: .6, hp: 140, mass: 1.8, siren: 1.35 },
  { id: 'van', name: 'Sultan VIP', cls: 5, price: 85, top: 172, acc: 4.6, grip: .9, soft: .97, hp: 120, mass: 2.2 },
  { id: 'bus', name: 'Bus Kota', cls: 2, price: 90, top: 112, acc: 2.6, grip: .78, soft: .7, hp: 260, mass: 8 },
  { id: 'suv', name: 'Macan Hitam', cls: 5, price: 125, top: 200, acc: 5.6, grip: .96, soft: .86, hp: 165, mass: 2.5 },
  { id: 'sedan', name: 'Cendana Limo', cls: 5, price: 170, top: 218, acc: 6.2, grip: 1.02, soft: 1, hp: 130, mass: 2.1 }];

/* What sets each kind of passenger off: ride comfort, delay, noise, bad press, a cheap car. */
K.TEMPER = {
  sabar: { c: .7, h: .55, n: .3, i: .3, k: .4, id: 'Penyabar', en: 'Patient', hid: 'Susah marah. Cocok untuk belajar.', hen: 'Slow to anger. Good for learning.' },
  buru: { c: .7, h: 1.9, n: .2, i: .4, k: .7, id: 'Buru-buru', en: 'Always late', hid: 'Benci macet dan telat.', hen: 'Hates jams and being late.' },
  mabuk: { c: 1.9, h: .6, n: .6, i: .4, k: .5, id: 'Mabuk darat', en: 'Carsick', hid: 'Jangan rem mendadak atau banting setir.', hen: 'No hard braking, no sharp turns.' },
  gengsi: { c: .9, h: .9, n: .3, i: .7, k: 2.1, id: 'Gengsian', en: 'Status-conscious', hid: 'Ngambek kalau mobilnya murah.', hen: 'Sulks in a cheap car.' },
  tidur: { c: 1.2, h: .4, n: 2.3, i: .3, k: .6, id: 'Tukang tidur', en: 'Napper', hid: 'Sirene membangunkannya.', hen: 'The siren wakes him up.' },
  konten: { c: .7, h: .8, n: 0, i: .1, k: 1.3, id: 'Anak konten', en: 'Content creator', hid: 'Mau strobo nyala terus.', hen: 'Wants the strobe on all the time.' },
  citra: { c: .9, h: .8, n: .6, i: 2.2, k: .9, id: 'Jaga citra', en: 'Image-conscious', hid: 'Panik kalau warga marah.', hen: 'Panics when the public is angry.' },
  galak: { c: 1.2, h: 1.5, n: .4, i: .6, k: 1.1, id: 'Galak', en: 'Short fuse', hid: 'Semuanya bikin marah.', hen: 'Everything makes him angry.' },
  tamu: { c: 1.7, h: 1, n: 1, i: 1.5, k: 1.8, id: 'Tamu agung', en: 'Honoured guest', hid: 'Harus sempurna. Bayarannya paling besar.', hen: 'Must be perfect. Pays the most.' } };

/* the grandest car class each passenger expects */
K.need = p => Math.min(5, Math.max(1, Math.ceil(p.pay * 1.5 - .3)));
K.PEOPLE = [
  { id: 'slamet', name: 'Pak Slamet', role: ['Lurah Kebon Waru', 'Village head, Kebon Waru'], t: 'sabar', pay: 1, lv: 1, face: { skin: '#b9835a', hair: 'peci', mou: 1, top: 'khaki', age: 1, w: 1.08 } },
  { id: 'ratna', name: 'Bu Ratna', role: ['Camat Gercep', 'District head'], t: 'buru', pay: 1.25, lv: 1, face: { skin: '#c89468', hair: 'hijab', hc: '#2f6d73', top: 'khaki', w: 1 } },
  { id: 'gunadi', name: 'Pak Gunadi', role: ['Kepala Dinas Taman', 'Head of Parks'], t: 'mabuk', pay: 1.4, lv: 2, face: { skin: '#a8744c', hair: 'short', hc: '#1b1613', gl: 1, top: 'batik', bc: '#7a3b1f', w: .94 } },
  { id: 'keisha', name: 'Mbak Keisha', role: ['Selebgram, anak pejabat', 'Influencer, official’s daughter'], t: 'konten', pay: 1.5, lv: 3, face: { skin: '#dcae86', hair: 'long', hc: '#5a2f1c', sun: 1, top: 'tee', bc: '#d94f7c', w: .92 } },
  { id: 'tagor', name: 'Pak Tagor', role: ['Ketua Komisi Nasi Kotak', 'Chair, Boxed Lunch Commission'], t: 'tidur', pay: 1.65, lv: 4, face: { skin: '#a06c46', hair: 'bald', mou: 2, top: 'suit', age: 1, w: 1.2 } },
  { id: 'melati', name: 'Bu Melati', role: ['Anggota Dewan', 'Member of parliament'], t: 'gengsi', pay: 1.8, lv: 5, face: { skin: '#d3a077', hair: 'bun', hc: '#17120f', ear: 1, top: 'suit', bc: '#7c1d3b', w: .98 } },
  { id: 'wiryo', name: 'Pak Wiryo', role: ['Menteri Urusan Rapat', 'Minister for Meetings'], t: 'citra', pay: 2.1, lv: 6, face: { skin: '#b17c54', hair: 'peci', gl: 1, top: 'suit', age: 1, w: 1 } },
  { id: 'intan', name: 'Bu Intan', role: ['Direktur Utama BUMN Kerupuk', 'CEO, State Cracker Company'], t: 'buru', pay: 2.3, lv: 7, face: { skin: '#cf9a70', hair: 'hijab', hc: '#8a2e46', gl: 1, top: 'batik', bc: '#1f4f6b', w: .96 } },
  { id: 'bonar', name: 'Pak Bonar', role: ['Jenderal (Purn.)', 'Retired general'], t: 'galak', pay: 2.5, lv: 8, face: { skin: '#96633f', hair: 'short', hc: '#9a9a98', mou: 3, top: 'green', age: 1, w: 1.12 } },
  { id: 'tamu', name: 'Yang Mulia Orlando', role: ['Tamu negara dari Kerajaan Seberang', 'State guest from a kingdom overseas'], t: 'tamu', pay: 3.2, lv: 9, face: { skin: '#e3b894', hair: 'crown', hc: '#c9a24a', mou: 4, top: 'royal', w: 1.04 } }];

/* a, b: metres along the route. time: seconds allowed. jam: how thick the traffic is. */
K.LEVELS = [
  { n: ['Antar Pak Lurah', 'Driving the village head'], r: 'kota', a: 60, b: 1480, t: 'pagi', time: 165, jam: .55, pay: 3, slots: 2, from: ['Medan Merdeka', 'Medan Merdeka'], to: ['Thamrin', 'Thamrin'] },
  { n: ['Rapat pagi di Sudirman', 'Morning meeting on Sudirman'], r: 'kota', a: 900, b: 2860, t: 'siang', time: 175, jam: .85, pay: 4, slots: 2, ev: [[.45, 'ambulans']], from: ['Thamrin', 'Thamrin'], to: ['Sudirman', 'Sudirman'] },
  { n: ['Kejar pesawat', 'Catch the flight'], r: 'tol', a: 900, b: 4100, t: 'siang', time: 168, jam: .8, pay: 5, slots: 3, ev: [[.6, 'ambulans']], from: ['Tol Dalam Kota', 'Inner toll road'], to: ['Tol Sedyatmo', 'Sedyatmo toll road'] },
  { n: ['Akhir pekan ke Puncak', 'Weekend in Puncak'], r: 'puncak', a: 60, b: 2050, t: 'pagi', time: 215, jam: .6, pay: 6, slots: 3, from: ['Cisarua', 'Cisarua'], to: ['Kebun teh', 'Tea gardens'] },
  { n: ['Hujan jam pulang kantor', 'Rain at rush hour'], r: 'kota', a: 1500, b: 3900, t: 'sore', rain: 1, time: 228, jam: 1.1, pay: 8, slots: 3, ev: [[.5, 'ambulans']], from: ['Kanal Banjir', 'Flood canal'], to: ['Gatot Subroto', 'Gatot Subroto'] },
  { n: ['Senja di tol bandara', 'Sunset on the airport road'], r: 'tol', a: 2500, b: 6200, t: 'sore', time: 188, jam: 1, pay: 9, slots: 4, ev: [[.35, 'ambulans']], from: ['Pluit', 'Pluit'], to: ['Bandara', 'Airport'] },
  { n: ['Jakarta malam hari', 'Jakarta after dark'], r: 'kota', a: 60, b: 3300, t: 'malam', time: 285, jam: .9, pay: 11, slots: 4, ev: [[.3, 'ambulans'], [.75, 'ambulans']], from: ['Medan Merdeka', 'Medan Merdeka'], to: ['Gatot Subroto', 'Gatot Subroto'] },
  { n: ['Puncak macet total', 'Puncak gridlock'], r: 'puncak', a: 500, b: 3850, t: 'sore', rain: 1, time: 365, jam: 1, pay: 13, slots: 4, ev: [[.4, 'ambulans']], from: ['Tugu Utara', 'Tugu Utara'], to: ['Puncak Pass', 'Puncak Pass'] },
  { n: ['Jemput tamu negara', 'Collecting a state guest'], r: 'tol', a: 300, b: 6250, t: 'malam', rain: 1, time: 300, jam: 1, pay: 16, slots: 4, ev: [[.25, 'ambulans'], [.7, 'ambulans']], from: ['Tol Dalam Kota', 'Inner toll road'], to: ['Bandara', 'Airport'] },
  { n: ['Iring-iringan penuh', 'The full motorcade'], r: 'kota', a: 60, b: 4320, t: 'sore', time: 370, jam: .85, pay: 22, slots: 4, ev: [[.2, 'ambulans'], [.5, 'ambulans'], [.8, 'ambulans']], from: ['Medan Merdeka', 'Medan Merdeka'], to: ['Senayan', 'Senayan'] }];

K.STROBE = [{ id: 'bb', name: ['Biru', 'Blue'], c: ['#1a50ff', '#1a50ff'], price: 0 }, { id: 'mb', name: ['Merah biru', 'Red and blue'], c: ['#ff1408', '#1a50ff'], price: 0 }, { id: 'bp', name: ['Biru putih', 'Blue and white'], c: ['#1a50ff', '#eef2ff'], price: 6 }, { id: 'kk', name: ['Kuning', 'Amber'], c: ['#ff9a10', '#ff9a10'], price: 6 }, { id: 'mp', name: ['Merah putih', 'Red and white'], c: ['#ff1408', '#fff2ee'], price: 10 }, { id: 'hu', name: ['Hijau ungu', 'Green and violet'], c: ['#18ff5a', '#a030ff'], price: 20 }];
K.PATTERN = [{ id: 1, name: ['Tiga kedip', 'Triple flash'] }, { id: 2, name: ['Bergantian', 'Alternating'] }, { id: 3, name: ['Rapat', 'Rapid'] }];
K.SIREN = { wail: { name: 'WAIL', range: 105, rate: 1, pub: .3, noise: 1 }, yelp: { name: 'YELP', range: 78, rate: 1.9, pub: .42, noise: 1.3 }, hilo: { name: 'HI-LO', range: 88, rate: 1.25, pub: .24, noise: .7 } };
K.RANKS = [[0, 'Sopir magang', 'Trainee driver'], [3, 'Sopir honorer', 'Contract driver'], [7, 'Sopir dinas', 'Staff driver'], [12, 'Sopir senior', 'Senior driver'], [18, 'Komandan konvoi', 'Convoy commander'], [25, 'Legenda jalanan', 'Legend of the road']];
}
