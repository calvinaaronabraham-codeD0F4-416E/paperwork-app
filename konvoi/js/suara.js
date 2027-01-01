'use strict';
/* Everything the outriders say. Each line: where it starts in suara/patwal.mp3, how long it lasts (seconds), and the words on screen.
   The voice is made by a computer (Supertonic 3, Indonesian), not by a person. Lines that start with "toa" go over the loudspeaker, the rest over the radio. */
window.K.VO = {
  halo: [0.1, 3.458, "RI 1 siap bergerak. Pengawal depan, buka jalan!"],
  merah: [3.678, 2.498, "Aduh, Komandan! Lampunya merah tadi!"],
  amb: [6.296, 3.37, "Ada ambulans di belakang! Beri jalan, minggir dulu!"],
  ambOk: [9.786, 2.859, "Ambulans sudah lewat. Terima kasih, Komandan."],
  ambBlock: [12.765, 3.691, "Komandan, kita menghalangi ambulans! Warga marah besar."],
  patGo1: [16.575, 3.449, "Siap, 86! Simpang di depan kami tutup."],
  patGo2: [20.144, 2.822, "Siap, meluncur! Lampu merah kami pegang."],
  patGo3: [23.086, 2.972, "86! Silakan lanjut, simpang aman."],
  patClear1: [26.178, 3.193, "Siap, 86! Jalur di depan kami buka."],
  patClear2: [29.491, 2.337, "Siap, Komandan! Kami sisir depan."],
  patNol: [31.948, 2.423, "Rombongan ini tidak pakai motor, Komandan."],
  patWait: [34.491, 2.427, "Sabar, Komandan. Tunggu sebentar."],
  putus: [37.039, 3.487, "Konvoi terputus! Pelan dulu, tunggu mobil belakang."],
  sambung: [40.646, 2.353, "Konvoi sudah rapat lagi. Lanjut!"],
  pub65: [43.119, 3.713, "Warga mulai merekam kita. Matikan sirene dulu, Komandan."],
  motor: [46.952, 3.438, "Aduh, kita menyenggol motor! Hati-hati, Komandan."],
  mobil: [50.51, 1.872, "Aduh, kita menyenggol mobil orang!"],
  pagar: [52.502, 1.422, "Waduh, pagarnya jebol!"],
  lompat: [54.044, 2.051, "Hati-hati! Orang sampai lompat!"],
  ciprat: [56.215, 1.766, "Pejalan kaki kecipratan, Komandan!"],
  derek: [58.101, 2.821, "Mobil sudah diderek ke jalan. Lanjut, Komandan."],
  lawan: [61.042, 1.34, "Komandan, kita melawan arah!"],
  busway: [62.502, 3.121, "Itu jalur busway, Komandan! Warga kesal."],
  trotoar: [65.743, 1.487, "Itu trotoar, bukan jalan!"],
  bahu: [67.35, 1.679, "Jangan lewat bahu jalan, Komandan."],
  padat: [69.149, 1.886, "Di depan padat merayap, Komandan."],
  lancar: [71.154, 2.694, "Jalan di depan lancar, Komandan. Silakan."],
  tikungan: [73.968, 2.877, "Tikungan tajam di depan. Pelan-pelan, Komandan."],
  licin: [76.966, 2.425, "Jalan licin, Komandan. Jaga jarak."],
  tiba: [79.51, 5.334, "RI 1 sudah tiba di tujuan. Terima kasih, Komandan. Selamat bertugas."],
  air: [84.965, 3.015, "Waduh, Komandan! Mobil Presiden masuk air!"],
  celaka: [88.099, 2.304, "Aduh, Komandan. Kita pulang saja."],
  toa1: [90.523, 1.959, "Minggir, minggir! Beri jalan!"],
  toa2: [92.602, 1.63, "Yang di depan, minggir ke kiri!"],
  toa3: [94.352, 1.786, "Motor, motor! Minggir dulu!"],
  toa4: [96.258, 2.013, "Mobil di depan, tolong beri jalan!"],
  toa5: [98.391, 1.772, "Ayo minggir! Cepat minggir!"],
  toa6: [100.283, 2.174, "Permisi, rombongan Presiden mau lewat!"],
  toa7: [102.577, 2.998, "Berhenti sebentar! Rombongan Presiden mau lewat!"],
  toa8: [105.695, 2.789, "Terima kasih, Bapak, Ibu. Silakan jalan lagi."],
  toa9: [108.604, 2.531, "Mobil kanan, ambil kiri! Ambil kiri!"],
  halo2: [111.255, 2.886, "Bapak Presiden sudah naik. Rombongan berangkat!"],
  kawal: [114.261, 2.811, "Jaga jarak, Komandan! Itu mobil pengawal."],
  susul: [117.192, 2.671, "Komandan, pengawal kita tertinggal. Pelan dulu."],
  toa10: [119.983, 2.563, "Beri jalan! Bapak Presiden mau lewat!"],
  tunggu: [122.666, 3.159, "Komandan tertinggal. Kami berhenti dulu, kami tunggu."],
  rapat: [125.945, 2.477, "Komandan sudah rapat. Rombongan lanjut!"]
};
/* siren box and radio beep, cut from recordings the player supplied: where each one starts and ends in suara/sirene.mp3. All but "tot" and "klik" loop without a seam. */
window.K.REK = {wuk: [0.11, 3.4814], wiu: [3.6514, 8.5951], yelp: [8.7651, 10.155], tet: [10.325, 12.3154], tot: [12.4254, 12.9704], klik: [13.0204, 13.2954]};
/* real radio talk from another convoy, for the background: [start, length] in suara/ht.mp3 */
window.K.HT = [[0.05, 2.503], [2.633, 9.34], [12.053, 4.386], [16.519, 6.887], [23.486, 8.464], [32.03, 2.103], [34.212, 1.966], [36.258, 4.019], [40.357, 1.422], [41.859, 2.99]];
/* people who complain, all computer voices: where each line starts in suara/warga.mp3 and how long it lasts. Passengers: the reason and number from SAY and SAY_RI in ui.js, then p (man), w (woman) or r (the President). Other drivers start with "o_" and their words are in K.OMEL: [man or woman, text]. */
window.K.VW = {
  rem0p: [0.1, 2.503], rem0w: [2.723, 2.455], rem1p: [5.298, 1.654], rem1w: [7.072, 1.759], rem2p: [8.951, 1.248],
  rem2w: [10.319, 1.435], belok0p: [11.874, 2.561], belok0w: [14.555, 2.375], belok1p: [17.05, 2.231], belok1w: [19.401, 2.158],
  belok2p: [21.679, 1.43], belok2w: [23.229, 1.295], tabrak0p: [24.644, 0.783], tabrak0w: [25.547, 0.696], tabrak1p: [26.363, 1.345],
  tabrak1w: [27.828, 1.291], tabrak2p: [29.239, 0.977], tabrak2w: [30.336, 0.845], macet0p: [31.301, 1.892], macet0w: [33.313, 1.798],
  macet1p: [35.23, 1.374], macet1w: [36.724, 1.351], macet2p: [38.196, 1.637], macet2w: [39.952, 1.399], telat0p: [41.471, 2.07],
  telat0w: [43.661, 1.941], telat1p: [45.721, 1.532], telat1w: [47.373, 1.606], berisik0p: [49.099, 1.811], berisik0w: [51.029, 1.776],
  berisik1p: [52.925, 1.168], berisik1w: [54.213, 1.126], warga0p: [55.459, 2.279], warga0w: [57.858, 2.362], warga1p: [60.34, 1.712],
  warga1w: [62.172, 1.773], hilang0p: [64.065, 1.355], hilang0w: [65.541, 1.591], sepi0p: [67.252, 1.788], sepi0w: [69.16, 1.704],
  sepi1p: [70.984, 1.576], sepi1w: [72.68, 1.665], rem0r: [74.465, 1.471], rem1r: [76.056, 1.705], belok0r: [77.881, 1.918],
  belok1r: [79.918, 2.877], tabrak0r: [82.915, 1.548], tabrak1r: [84.583, 1.892], macet0r: [86.595, 1.31], macet1r: [88.025, 1.444],
  telat0r: [89.59, 2.965], telat1r: [92.674, 2.027], berisik0r: [94.821, 1.955], warga0r: [96.896, 2.776], warga1r: [99.792, 2.518],
  o_tabrak0: [102.43, 1.885], o_tabrak1: [104.436, 1.793], o_tabrak2: [106.348, 2.494], o_tabrak3: [108.963, 1.237], o_tabrak4: [110.319, 1.124],
  o_klakson0: [111.563, 1.872], o_klakson1: [113.555, 2.418], o_toa0: [116.093, 2.013], o_toa1: [118.226, 2.006], o_toa2: [120.353, 1.327],
  o_toa3: [121.799, 1.796], o_sirene0: [123.715, 2.737], o_sirene1: [126.572, 1.563], o_sirene2: [128.255, 1.661], o_sirene3: [130.036, 2.408],
  o_sirene4: [132.564, 1.549]
};
window.K.OMEL = {
  tabrak: [['p', "Woi! Mobil saya penyok, nih!"], ['w', "Hei! Matanya dipakai, dong!"], ['p', "Ganti rugi! Cicilannya belum lunas ini!"], ['w', "Aduh, mobil suami saya!"], ['p', "Bisa nyetir nggak, sih?!"]],
  klakson: [['p', "Klakson terus! Berisik, tahu!"], ['w', "Sabar, dong! Saya juga mau pulang!"]],
  toa: [['p', "Iya, iya! Ini juga lagi minggir!"], ['w', "Minggir ke mana? Sudah mentok ini!"], ['p', "Saya juga bayar pajak, Pak!"], ['w', "Teriak terus! Kuping saya sakit!"]],
  sirene: [['p', "Konvoi lagi, konvoi lagi! Saya telat kerja!"], ['w', "Anak saya jadi bangun, tuh!"], ['p', "Jalan ini punya semua orang, woi!"], ['w', "Tiap hari begini terus! Capek saya!"], ['p', "Pusing saya dengar sirene itu!"]]
};
