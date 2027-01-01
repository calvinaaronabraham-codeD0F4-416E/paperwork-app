'use strict';
/* Everything the outriders say. Each line: where it starts in suara/patwal.mp3, how long it lasts (seconds), and the words on screen.
   The voice is made by a computer (Supertonic 3, Indonesian), not by a person. Lines that start with "toa" go over the loudspeaker, the rest over the radio. */
window.K.VO = {
  halo: [0.1, 3.772, "Siap berangkat, Komandan! Kami buka jalan di depan."],
  merah: [3.993, 2.498, "Aduh, Komandan! Lampunya merah tadi!"],
  amb: [6.61, 3.37, "Ada ambulans di belakang! Beri jalan, minggir dulu!"],
  ambOk: [10.1, 2.859, "Ambulans sudah lewat. Terima kasih, Komandan."],
  ambBlock: [13.079, 3.691, "Komandan, kita menghalangi ambulans! Warga marah besar."],
  patGo1: [16.89, 3.449, "Siap, 86! Simpang di depan kami tutup."],
  patGo2: [20.458, 2.822, "Siap, meluncur! Lampu merah kami pegang."],
  patGo3: [23.401, 2.972, "86! Silakan lanjut, simpang aman."],
  patClear1: [26.492, 3.193, "Siap, 86! Jalur di depan kami buka."],
  patClear2: [29.806, 2.337, "Siap, Komandan! Kami sisir depan."],
  patNo: [32.263, 1.947, "Belum ada simpang di depan, Komandan."],
  patWait: [34.33, 2.427, "Sabar, Komandan. Tunggu sebentar."],
  putus: [36.877, 3.487, "Konvoi terputus! Pelan dulu, tunggu mobil belakang."],
  sambung: [40.484, 2.353, "Konvoi sudah rapat lagi. Lanjut!"],
  pub65: [42.957, 3.713, "Warga mulai merekam kita. Matikan sirene dulu, Komandan."],
  motor: [46.79, 3.438, "Aduh, kita menyenggol motor! Hati-hati, Komandan."],
  mobil: [50.348, 1.872, "Aduh, kita menyenggol mobil orang!"],
  pagar: [52.34, 1.422, "Waduh, pagarnya jebol!"],
  lompat: [53.882, 2.051, "Hati-hati! Orang sampai lompat!"],
  ciprat: [56.054, 1.766, "Pejalan kaki kecipratan, Komandan!"],
  derek: [57.94, 2.821, "Mobil sudah diderek ke jalan. Lanjut, Komandan."],
  lawan: [60.88, 1.34, "Komandan, kita melawan arah!"],
  busway: [62.34, 3.121, "Itu jalur busway, Komandan! Warga kesal."],
  trotoar: [65.581, 1.487, "Itu trotoar, bukan jalan!"],
  bahu: [67.188, 1.679, "Jangan lewat bahu jalan, Komandan."],
  padat: [68.987, 1.886, "Di depan padat merayap, Komandan."],
  lancar: [70.993, 2.694, "Jalan di depan lancar, Komandan. Silakan."],
  tikungan: [73.806, 2.877, "Tikungan tajam di depan. Pelan-pelan, Komandan."],
  licin: [76.804, 2.425, "Jalan licin, Komandan. Jaga jarak."],
  tiba: [79.349, 4.481, "Sudah sampai tujuan. Terima kasih, Komandan. Selamat bertugas."],
  air: [83.949, 2.426, "Waduh, Komandan! Mobilnya masuk air!"],
  celaka: [86.496, 2.304, "Aduh, Komandan. Kita pulang saja."],
  toa1: [88.92, 1.959, "Minggir, minggir! Beri jalan!"],
  toa2: [90.998, 1.63, "Yang di depan, minggir ke kiri!"],
  toa3: [92.748, 1.786, "Motor, motor! Minggir dulu!"],
  toa4: [94.654, 2.013, "Mobil di depan, tolong beri jalan!"],
  toa5: [96.787, 1.772, "Ayo minggir! Cepat minggir!"],
  toa6: [98.679, 1.778, "Permisi, rombongan mau lewat!"],
  toa7: [100.578, 2.449, "Berhenti sebentar! Rombongan mau lewat!"],
  toa8: [103.147, 2.789, "Terima kasih, Bapak, Ibu. Silakan jalan lagi."],
  toa9: [106.055, 2.531, "Mobil kanan, ambil kiri! Ambil kiri!"]
};
/* siren box and radio beep, cut from recordings the player supplied: where each one starts and ends in suara/sirene.mp3. All but "tot" and "klik" loop without a seam. */
window.K.REK = {wuk: [0.11, 3.4814], wiu: [3.6514, 8.5951], yelp: [8.7651, 10.155], tet: [10.325, 12.3154], tot: [12.4254, 12.9704], klik: [13.0204, 13.2954]};
/* real radio talk from another convoy, for the background: [start, length] in suara/ht.mp3 */
window.K.HT = [[0.05, 2.503], [2.633, 9.34], [12.053, 4.386], [16.519, 6.887], [23.486, 8.464], [32.03, 2.103], [34.212, 1.966], [36.258, 4.019], [40.357, 1.422], [41.859, 2.99]];
