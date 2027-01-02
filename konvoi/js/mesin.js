'use strict';
/* Computes the raw sounds as plain arrays: each car's engine, and the sirens of an Indonesian escort. Nothing here is a recording.
   The "tot" copies the loudness of every overtone measured on a real police siren horn; the engines follow each car's cylinders, fuel and gearbox. */
{
const K = window.K, TAU = 6.283185;

/* ---------- small tools on arrays ---------- */
const coef = (type, f, q, sr, db = 0) => { const w = TAU * Math.min(f, sr * .48) / sr, c = Math.cos(w), a = Math.sin(w) / (2 * q), A = 10 ** (db / 40); const [b0, b1, b2, a0, a1, a2] = type === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2, 1 + a, -2 * c, 1 - a] : type === 'hp' ? [(1 + c) / 2, -1 - c, (1 + c) / 2, 1 + a, -2 * c, 1 - a] : type === 'bp' ? [a, 0, -a, 1 + a, -2 * c, 1 - a] : [1 + a * A, -2 * c, 1 - a * A, 1 + a / A, -2 * c, 1 - a / A]; return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0]; };
/* filters in place; a loop is run twice so its end flows into its start */
const filt = (d, loop, ...list) => { for (const [b0, b1, b2, a1, a2] of list) { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; const n = d.length, src = loop ? d.slice() : d; for (let p = loop ? 0 : 1; p < 2; p++) for (let i = 0; i < n; i++) { const x = src[i], y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; if (p) d[i] = y; } } return d; };
const level = (d, rms, peak = .95) => { let s = 0, m = 0; for (const v of d) { s += v * v; m = Math.max(m, Math.abs(v)); } const k = Math.min(rms / Math.sqrt(s / d.length || 1), peak / (m || 1)); for (let i = 0; i < d.length; i++) d[i] *= k; return d; };

/* ---------- engines ----------
   cyl cylinders, d diesel, idle and red in rpm, gears with their real ratios (0 = CVT), tyre radius, cut the silencer's tone,
   kn how much it knocks, turbo whistle, hyb a hybrid (the engine comes and goes), ev electric, m the motor's whine per m/s */
const G6 = { gears: [3.6, 2.09, 1.488, 1, .687, .58], final: 3.91, tyre: .336 }, G9 = { gears: [5.35, 3.24, 2.25, 1.64, 1.21, 1, .86, .72, .6], final: 3.27, tyre: .378 }, G8 = { gears: [5, 3.2, 2.14, 1.72, 1.31, 1, .82, .64], final: 3.15, tyre: .37 }, CVT = { gears: 0 }, HYB = { gears: 0, hyb: 1, m: 136, avas: 1 };
const P = { cyl: 4, idle: 750, red: 6000, cut: 620, kn: 0, turbo: 0, rough: .06, vol: 1, air: .5, body: 95 };
K.MESIN = {
  reborn: { ...P, ...G6, d: 1, idle: 760, red: 4300, cut: 480, kn: 1, turbo: .8, rough: .1, body: 82, vol: 1.1 },
  zenix: { ...P, ...HYB, idle: 1150, red: 5600, cut: 700, body: 104, vol: .85 }, alphard: { ...P, ...HYB, idle: 1050, red: 5200, cut: 540, body: 88, vol: .7, m: 128 },
  ix: { ev: 1, m: 116, zimmer: 1 }, gle: { ...P, ...G9, cyl: 6, idle: 650, red: 6100, cut: 560, turbo: .35, rough: .03, body: 78, vol: .95, air: .65 },
  brio: { ...P, ...CVT, idle: 800, red: 6200, cut: 980, body: 130, air: .7 }, avanza: { ...P, ...CVT, idle: 780, cut: 900, body: 120 }, taxi: { ...P, ...CVT, cut: 900, body: 120 }, xpander: { ...P, gears: [2.84, 1.55, 1, .7], final: 4.07, tyre: .33, cut: 820, body: 112 }, angkot: { ...P, gears: [3.58, 2.1, 1.38, 1, .8], final: 4.3, tyre: .29, idle: 850, cut: 1250, rough: .16, body: 135, vol: 1.2, air: .8 },
  hilux: { ...P, ...G6, d: 1, red: 4300, cut: 560, kn: 1.15, turbo: .9, rough: .11, body: 80, vol: 1.15 }, fortuner: { ...P, ...G6, d: 1, red: 4300, cut: 470, kn: .95, turbo: .9, rough: .09, body: 76, vol: 1.1 }, patrol: { ...P, ...G6, d: 1, red: 4300, cut: 540, kn: .95, turbo: 1, rough: .09, body: 78, vol: 1.15 }, pajero: { ...P, ...G8, final: 3.9, d: 1, red: 4200, cut: 480, kn: .85, turbo: 1, rough: .08, body: 80, vol: 1.1 }, hiace: { ...P, ...G6, d: 1, red: 4200, cut: 430, kn: 1.1, turbo: .7, rough: .1, body: 70, vol: 1.1 },
  crv: { ...P, ...HYB, cut: 720, body: 100, vol: .85, avas: 0 }, camry: { ...P, ...HYB, cut: 560, body: 90, vol: .75 }, lm: { ...P, ...HYB, cut: 480, body: 84, vol: .6, m: 128 }, ioniq: { ev: 1, m: 124 }, denza: { ev: 1, m: 110 },
  rubicon: { ...P, ...G8, final: 4.1, tyre: .41, cyl: 6, idle: 650, red: 6200, cut: 640, rough: .1, body: 74, vol: 1.1, air: .7 }, x5: { ...P, ...G8, cyl: 6, idle: 680, red: 6600, cut: 640, turbo: .4, rough: .03, body: 84, vol: 1, air: .7 }, bmw7: { ...P, ...G8, cyl: 6, idle: 650, red: 6400, cut: 480, turbo: .3, rough: .025, body: 74, vol: .8 }, sclass: { ...P, ...G9, cyl: 6, idle: 620, red: 6100, cut: 440, turbo: .25, rough: .02, body: 70, vol: .75 },
  lc300: { ...P, ...G8, final: 3.3, tyre: .4, cyl: 6, d: 1, idle: 650, red: 4300, cut: 430, kn: .6, turbo: .8, rough: .06, body: 66, vol: 1.1 }, gclass: { ...P, ...G9, tyre: .41, cyl: 8, idle: 620, red: 6600, cut: 760, turbo: .4, rough: .05, bias: [1.25, .6, 1.05, .7, 1.2, .55, 1.1, .75], body: 62, vol: 1.35, air: .8 }, maung: { ...P, ...G8, final: 4, tyre: .42, d: 1, red: 4200, cut: 520, kn: .9, turbo: 1, rough: .1, body: 68, vol: 1.2 }, bus: { ...P, gears: [6.35, 3.27, 1.77, 1, .81], final: 4.3, tyre: .48, cyl: 6, d: 1, idle: 600, red: 2600, cut: 340, kn: 1.2, turbo: 1.2, rough: .12, body: 52, vol: 1.3 },
  crown: { ...P, ...HYB, idle: 1000, red: 6000, cut: 520, body: 86, vol: .75 }, s600: { ...P, ...G9, cyl: 12, idle: 600, red: 5900, cut: 430, turbo: .25, rough: .015, body: 64, vol: .95, air: .5 }, prado: { ...P, ...G8, final: 3.6, tyre: .39, d: 1, red: 4200, cut: 460, kn: .8, turbo: .9, rough: .08, body: 74, vol: 1.05 },
  defender: { ...P, ...G8, final: 3.55, tyre: .41, cyl: 6, idle: 680, red: 6300, cut: 600, turbo: .5, rough: .04, body: 76, vol: 1, air: .7 }, range: { ...P, ...G8, final: 3.3, tyre: .405, cyl: 8, idle: 620, red: 6400, cut: 480, turbo: .25, rough: .03, bias: [1.2, .7, 1.05, .8, 1.15, .65, 1.05, .8], body: 62, vol: 1 }, palisade: { ...P, ...G8, final: 3.5, d: 1, red: 4200, cut: 450, kn: .6, turbo: .8, rough: .06, body: 82, vol: .9 },
  hrv: { ...P, ...CVT, idle: 780, red: 6200, cut: 820, turbo: .5, body: 108, vol: .95 }, civic: { ...P, ...CVT, idle: 760, red: 6300, cut: 900, turbo: .6, body: 112, vol: 1.05, air: .65 }, seal: { ev: 1, m: 130 }, polion: { ev: 1, m: 124 },
  /* what the traffic sounds like */
  matic: { ...P, cyl: 1, idle: 1600, red: 8500, cut: 1150, rough: .1, body: 170, air: .9 }, moge: { ...P, cyl: 2, idle: 1000, red: 7500, cut: 760, rough: .07, body: 96, bias: [1.2, .8], air: .6 } };
K.MESIN.bearcat = { ...P, ...G6, cyl: 8, d: 1, idle: 620, red: 3300, cut: 420, kn: 1.1, turbo: 1, rough: .1, body: 54, vol: 1.35, air: .8, tyre: .46, final: 4.6 };
/* these share an engine with a car above */
for (const [a, b] of [['vellfire', 'alphard'], ['polsed', 'camry'], ['ambul', 'hiace']]) K.MESIN[a] = K.MESIN[b];
K.nadaMesin = p => p.ev ? [] : p.cyl === 1 ? [5200] : [p.idle, ...[.24, .4, .62, .9].map(k => p.idle + (p.red - p.idle) * k)].map(Math.round);

/* one seamless loop of an engine turning at a fixed speed */
K.putar = (p, rpm, sr = 24000) => { const r = K.rng(rpm | 0), cyc = 120 / rpm, C = Math.max(6, Math.round(1.5 / cyc)), N = Math.round(C * cyc * sr), ex = new Float32Array(N), me = new Float32Array(N), noise = Float32Array.from({ length: N }, () => r() * 2 - 1), n = p.cyl, lo = 1 - (rpm - p.idle) / (p.red - p.idle), bias = p.bias || Array.from({ length: n }, () => 1 + (r() - .5) * p.rough * 2.4);
  const tau = .0016 + .0042 * Math.min(1, 900 / rpm), len = Math.min(N, Math.round(sr * tau * 7)), kl = Math.round(sr * .011), modes = [[880, .0042, .5], [1620, .003, 1], [2450, .0022, .85], [3500, .0016, .5]];
  for (let c = 0; c < C; c++) for (let j = 0; j < n; j++) { const t0 = (c + j / n) * cyc * sr * (N / (C * cyc * sr)), a = bias[j] * (1 + (r() - .5) * p.rough * 3), i0 = Math.round(t0);
    /* the exhaust valve opens: a sharp push that dies away, with rushing gas in it */
    for (let i = 0; i < len; i++) { const t = i / sr, e = (1 - Math.exp(-t / .0005)) * Math.exp(-t / tau), k = (i0 + i) % N; ex[k] += a * e; me[k] += a * e * noise[k] * p.air * .55; }
    /* diesel: fuel lights with a knock that rings through the iron, loudest at idle */
    if (p.d) for (let h = 0; h < 2; h++) { const q = Math.round(h * .0011 * sr), g = p.kn * (h ? 1 : .35) * (.45 + .55 * lo) * (.55 + r() * .9), ph = r() * 6; for (const [f, d, m] of modes) { const w = TAU * f * (1 + (r() - .5) * .05) / sr, D = Math.exp(-1 / (d * sr)); let E = g * m * .62; for (let i = 0; i < kl; i++) { me[(i0 + q + i) % N] += E * Math.sin(w * i + ph); E *= D; } } }
    /* valves and injectors ticking */
    const tk = Math.round((c + (j + .42) / n) * cyc * sr), g = (p.d ? .1 : .055) * (.6 + r() * .8); for (let i = 0; i < 60; i++) me[(tk + i) % N] += g * Math.exp(-i / 11) * (r() * 2 - 1); }
  /* pipe and silencer, then the engine bay */
  const D = Math.max(20, Math.round(sr / (p.body * 2.05))); let y = new Float32Array(D), lp = 0; for (let pass = 0; pass < 3; pass++) for (let i = 0; i < N; i++) { const q = i % D, v = ex[i] + lp * .46; lp += (y[q] - lp) * .5; y[q] = v; if (pass === 2) me[i] = me[i] * (p.d ? .5 : .6) + 0 * v, ex[i] = v; }
  const cut = p.cut * (.75 + .9 * (1 - lo)); filt(ex, true, coef('hp', 32, .7, sr), coef('lp', cut, .8, sr), coef('lp', cut * 2.6, .7, sr), coef('pk', p.body, 1.2, sr, 5), coef('pk', p.body * 2.4, 1.6, sr, 3)); filt(me, true, coef('hp', 260, .7, sr), coef('lp', p.d ? 5200 : 3600, .7, sr)); level(ex, .2); let s = 0; for (const v of me) s += v * v; const mk = (p.d ? .085 + .04 * lo : .03 + .02 * (1 - lo)) / Math.sqrt(s / N || 1); for (let i = 0; i < N; i++) ex[i] += me[i] * mk; return level(ex, .2); };

/* ---------- sirens ----------
   loudness of each overtone of the horn, in dB, measured on a street recording of a police car (342.5 Hz) */
const TOT = [0, -2, -5.5, -5, -8.5, -9.7, -16, -18, -15.8, -15.4, -17.3, -18.7, -19.9, -22, -23, -23, -22, -21, -20, -22.5, -28, -28], F0 = 342.5;
/* the roof speaker: no bass, a bark in the middle */
const toa = (d, sr, loop) => filt(d, loop, coef('hp', 420, .8, sr), coef('pk', 1250, 1.1, sr, 5), coef('pk', 2600, 1.6, sr, 4), coef('lp', 5200, .8, sr));
const edge = (t, a, b, len) => Math.min(1, Math.max(0, t / a), Math.max(0, (len - t) / b));
/* adds one "tot" at t0 seconds */
const tot = (d, sr, t0, len, pitch) => { const i0 = Math.round(t0 * sr), n = Math.round(len * sr), f0 = F0 * pitch, H = TOT.map((q, k) => [10 ** (q / 20), f0 * (k + 1), k * k * .9]).filter(q => q[1] < sr * .45); for (let i = 0; i < n; i++) { const t = i / sr, e = edge(t, .004, .012, len), bend = .0035 * f0 / 340 * (1 - Math.exp(-t / .01)); let v = 0; for (const [a, f, ph] of H) v += a * Math.sin(TAU * f * (t - bend * .12) + ph); d[(i0 + i) % d.length] += v * e * .16; } };
/* a tone whose pitch follows f(t): the square-ish wave these boxes make */
const sweep = (d, sr, t0, len, f, amp) => { const i0 = Math.round(t0 * sr), n = Math.round(len * sr); let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr, q = f(t); ph += q / sr; let v = 0; for (let k = 1; k < 12 && k * q < sr * .42; k++) v += Math.sin(TAU * k * ph) * (k % 2 ? 1 : .42) / k; d[(i0 + i) % d.length] += v * amp(t) * .5; } };
/* "wuk": starts low, whips up, and is bitten off at the top */
const wuk = (d, sr, t0, T, pitch) => sweep(d, sr, t0, T, t => { const x = t / T; return pitch * (x < .74 ? 590 * (1480 / 590) ** ((x / .74) ** .85) : 1480 * (590 / 1480) ** ((x - .74) / .26)); }, t => { const x = t / T; return x < .07 ? .25 + .75 * x / .07 : x < .72 ? 1 : Math.max(.1, 1 - (x - .72) / .16); });
/* nada shifts the pitch, tempo the speed; both are 1 for the standard box */
K.SIRENE = { tot: (sr, nada) => { const d = new Float32Array(Math.round(sr * .5)); tot(d, sr, .005, .165, nada); tot(d, sr, .285, .175, nada); return level(filt(d, false, coef('hp', 220, .7, sr)), .3); },
  wuk: (sr, nada, tempo) => { const T = .35 / tempo, n = 4, d = new Float32Array(Math.round(sr * T * n)); for (let i = 0; i < n; i++) wuk(d, sr, i * T, T, nada); return level(toa(d, sr, true), .26); },
  /* stand-ins for the recordings, in case the file cannot be fetched */
  wiu: (sr, nada, tempo) => { const T = 4.9 / tempo, d = new Float32Array(Math.round(sr * T)); sweep(d, sr, 0, T, t => { const x = t / T; return nada * (x < .58 ? 1380 * (690 / 1380) ** (x / .58) : 690 + 690 * Math.sin((x - .58) / .42 * Math.PI / 2)); }, () => 1); return level(toa(d, sr, true), .22); },
  yelp: (sr, nada, tempo) => K.SIRENE.wuk(sr, nada * .95, tempo), tet: (sr, nada, tempo) => K.SIRENE.wuk(sr, nada, tempo * 7),
  ninu: (sr, nada, tempo) => { const T = .62 / tempo, d = new Float32Array(Math.round(sr * T * 2)); let hi = Math.round(960 * nada * T) / T, lo = Math.round(770 * nada * T) / T; sweep(d, sr, 0, T * 2, t => t < T ? hi : lo, t => { const x = t % T; return Math.min(1, .25 + x / .012, .25 + (T - x) / .012); }); return level(toa(d, sr, true), .26); } };
/* ---------- a helicopter ----------
   One second that repeats without a seam: twenty blades going past, each a thump of air and a swish after it, the tail rotor buzzing in between and the turbine whining above. */
K.BALING = { nbo: [28, .34, 1], dauphin: [23.5, .5, .55], puma: [17.8, .3, 1.5], bell: [21.6, .26, 1.4], aw: [27.5, .5, .6], caracal: [22, .32, 1.35], apache: [19.3, .5, 1.25] };
K.nadaHeli = (id, sr = 24000) => { const [, siul, dentum] = K.BALING[id] || K.BALING.nbo, n = sr, d = new Float32Array(n), r = K.rng(77), T = 6.283185; let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { const t = i / sr, k = t * 20 % 1 / 20, bl = Math.floor(t * 20), kuat = 1 + .12 * Math.sin(bl * 1.5708 + .4), w = r() * 2 - 1; a += (w - a) * .2; b += (a - b) * .05; c += (w - c) * .7; const mk = Math.min(1, k / .003); d[i] = ((Math.sin(T * 74 * k * (1 - k * 3.2)) * Math.exp(-k * 44) * .62 + Math.sin(T * 205 * k * (1 - k * 5)) * Math.exp(-k * 70) * .62 + Math.sin(T * 390 * k * (1 - k * 6)) * Math.exp(-k * 105) * .34) * dentum + (a - b) * (Math.exp(-k * 62) * 1.35 + Math.exp(-(((k - .02) / .01) ** 2)) * .6)) * mk * kuat + a * .1 + Math.sin(T * 118 * t) * .05 + Math.sin(T * 236 * t) * .03 + siul * (Math.sin(T * 1840 * t + 2.4 * Math.sin(T * 3 * t) + 1.1 * Math.sin(T * 7 * t)) * .009 + Math.sin(T * 2790 * t + 2 * Math.sin(T * 5 * t)) * .005 + (w - c) * .022); }
  /* join the end to the start */ const m = Math.round(sr * .02); for (let i = 0; i < m; i++) { const k = i / m; d[n - m + i] = d[n - m + i] * (1 - k) + d[i] * k * .2; } let mx = 0; for (const v of d) mx = Math.max(mx, Math.abs(v)); for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] / mx * 1.7) * .8; return d; };

/* ---------- a gunshot, by weapon: pistol, submachine gun, rifle, shotgun, sniper rifle ---------- */
K.letusan = w => { const sr = 32000, [len, ba, th, cr, lp, ek] = [[.7, 150, .05, .0016, 5200, .13], [.55, 175, .038, .0013, 5600, .1], [.95, 118, .07, .0011, 6800, .17], [1.15, 78, .12, .0026, 3600, .22], [1.7, 66, .13, .001, 7600, .36]][w] || [.9, 118, .07, .0011, 6800, .17], N = Math.round(len * sr), r = K.rng(90 + w), a = new Float32Array(N), b = new Float32Array(N), c = new Float32Array(N), d = new Float32Array(N); let ph = 0; for (let i = 0; i < N; i++) { const t = i / sr, n = r() * 2 - 1; a[i] = n * Math.exp(-t / (th * .42)) * (1 - Math.exp(-t / .00015)); b[i] = (r() * 2 - 1) * (t > .012 ? Math.exp(-(t - .012) / ek) * (.55 + .45 * Math.sin(t * 41 + w)) : 0); ph += TAU * ba * (1 + 2.4 * Math.exp(-t / .012)) / sr; c[i] = Math.sin(ph) * Math.exp(-t / th); d[i] = (t < cr * 5 ? Math.sin(TAU * t / (cr * 5)) * (1 - t / (cr * 5)) : 0) + n * Math.exp(-t / cr) * .9; }
  filt(a, 0, coef('lp', lp, .7, sr), coef('hp', 130, .7, sr)); filt(b, 0, coef('lp', 1500 - w * 90, .6, sr), coef('hp', 90, .7, sr)); filt(d, 0, coef('hp', 900, .7, sr)); const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = Math.tanh((a[i] * 2 + b[i] * .62 + c[i] * .62 + d[i] * 1.1) * 1.9) * Math.min(1, (N - i) / 900); return level(o, .3, .93); };
}
