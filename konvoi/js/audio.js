'use strict';
/* All sound in the game. The raw engine and siren sounds are computed in mesin.js; this file plays them, mixes them and keeps them in step with the car.
   The outriders' voice is the only sound file (suara/patwal.mp3). */
{
const K = window.K, { clamp, damp, lerp } = K, TAU = 6.283185;

/* ---------- a helicopter: the thump of the blades, duller and softer with distance ---------- */
class Rotor {
  constructor(snd, id, out) { this.s = snd; this.id = id; const c = snd.c, b = this.b = c.createBufferSource(); this.f = snd.filt('lowpass', 6000, .4); this.g = snd.gain(0); b.buffer = snd.loops['heli' + id] || (snd.loops['heli' + id] = snd.make(K.nadaHeli(id), 24000)); b.loop = true; b.connect(this.f); this.f.connect(this.g); this.g.connect(out); b.start(); }
  main(vol, jauh, beban, pitch = 1) { const s = this.s; s.set(this.g.gain, vol / (1 + (jauh / 34) ** 1.5), .09); s.set(this.f.frequency, clamp(7500 / (1 + jauh / 45), 420, 7500), .1); s.set(this.b.playbackRate, K.BALING[this.id][0] / 20 * (1 + beban * .035) * pitch, .12); }
  stop() { const s = this.s, n = [this.b, this.f, this.g]; s.set(this.g.gain, 0, .05); setTimeout(() => { this.b.stop(); n.forEach(q => q.disconnect()); }, 320); } }

/* ---------- one engine, ready to run at any speed ---------- */
class Mesin {
  constructor(snd, id, out) { this.s = snd; this.id = id; this.p = K.MESIN[id] || K.MESIN.avanza; this.rpm = this.p.idle || 0; this.g = 0; this.sh = 0; this.on = this.p.ev || this.p.hyb ? 0 : 1; this.onT = 0; this.load = 0; const c = snd.c, p = this.p, N = this.nodes = [], keep = n => { N.push(n); return n; };
    this.out = keep(snd.gain(0)); this.out.connect(out); this.f = keep(snd.filt('lowpass', 900, .5)); this.f.connect(this.out); this.bed = keep(snd.gain(0)); this.bed.connect(this.f);
    /* five loops at five speeds; the two nearest are mixed and stretched to fit */
    this.L = K.nadaMesin(p).map(r => { const b = c.createBufferSource(), g = keep(snd.gain(0)); b.buffer = snd.putaran(id, r); b.loop = true; b.connect(g); g.connect(this.bed); b.start(0, Math.random() * b.buffer.duration); N.push(b); return { r, b, g: g.gain }; });
    const osc = (type, v0 = 0, to = this.out) => { const o = keep(c.createOscillator()), g = keep(snd.gain(v0)); o.type = type; o.frequency.value = 60; o.connect(g); g.connect(to); o.start(); return { f: o.frequency, g: g.gain }; };
    if (p.turbo) { this.tf = keep(snd.filt('bandpass', 4000, 9)); this.tg = keep(snd.gain(0)); const n = keep(snd.loop()); n.connect(this.tf); this.tf.connect(this.tg); this.tg.connect(this.out); this.tw = osc('sine'); }
    if (p.m) { this.w = [osc('sine'), osc('sine'), osc('triangle')]; } if (p.avas) this.av = [osc('triangle'), osc('sine'), osc('sine')];
    if (p.zimmer) { const f = this.zf = keep(snd.filt('lowpass', 600, .6)); f.connect(this.out); this.z = [1, 1.5, 2.005, 2.994, 4.01].map(k => ({ k, ...osc('triangle', 0, f) })); } }
  /* which gear, how many rpm: every car shifts with its own ratios */
  putar(v, gas, dt) { const p = this.p, R = p.red - p.idle; this.load = damp(this.load, gas, 9, dt); if (p.ev) return; let to, k = 9;
    if (p.hyb) { /* the petrol engine only joins in when the battery needs help */ this.onT -= dt; if (gas > .55 && v > 2.5 || v > 19 || gas > .2 && v > 12) { if (!this.on) { this.on = 1; this.rpm = 500; } this.onT = 2.2; } else if (this.onT < 0) this.on = 0; }
    if (p.gears) { const wr = v / (TAU * p.tyre) * 60 * p.final, n = p.gears.length, at = g => wr * p.gears[g], up = p.idle + R * (.34 + .52 * gas), dn = p.idle + R * (.05 + .28 * gas); this.sh -= dt; if (this.sh < 0) { if (this.g < n - 1 && at(this.g) > up) { this.g++; this.sh = p.red < 3000 ? .8 : .42; } else if (this.g && at(this.g) < dn && at(this.g - 1) < up * .88) { this.g--; this.sh = .3; } } to = Math.max(at(this.g), p.idle + gas * R * .3 * Math.max(0, 1 - v / 9)); k = this.sh > 0 ? 11 : 16; }
    else { to = p.idle + R * clamp(.08 * Math.min(1, v / 4) + gas * (.22 + .4 * clamp(v / 22)) + v / 50 * .22); k = gas > .1 ? 2.6 : 3.4; }
    if (!this.on) to = 0; this.rpm = damp(this.rpm, clamp(to, this.on ? p.idle : 0, p.red), k, dt); }
  /* v metres a second, gas 0..1, vol overall loudness, pitch for the Doppler shift */
  main(v, gas, vol, dt, pitch = 1, rem = 0) { const p = this.p, s = this.s; this.putar(v, gas, dt); const q = this.load * (this.sh > .12 ? .45 : 1); s.set(this.out.gain, vol, .05);
    if (this.L.length) { const r = this.rpm * pitch, x = clamp((this.rpm - p.idle) / (p.red - p.idle)), L = this.L; let i = 0; while (i < L.length - 2 && r > L[i + 1].r) i++; const a = L[i], b = L[i + 1], k = b ? clamp(Math.log(Math.max(1, r) / a.r) / Math.log(b.r / a.r)) : 0; L.forEach((l, j) => { s.set(l.b.playbackRate, clamp(r / l.r, .3, 3), .03); s.set(l.g, j === i ? Math.cos(k * 1.5708) : j === i + 1 ? Math.sin(k * 1.5708) : 0, .03); }); s.set(this.bed.gain, this.on || this.rpm > 250 ? p.vol * (.5 + .62 * q + .34 * x) * (p.hyb ? .9 : 1) * clamp(this.rpm / 900) : 0, .05); s.set(this.f.frequency, (p.d ? 1500 : 800) + 2600 * q + 2400 * x, .07);
      if (this.tw) { const b = clamp(q * 1.1) * clamp((this.rpm - p.idle * 1.3) / (p.red - p.idle) * 2.2), f = 3300 + 5200 * x + 900 * q; s.set(this.tf.frequency, f * .62, .12); s.set(this.tg.gain, b * p.turbo * .2, .12); s.set(this.tw.f, f, .14); s.set(this.tw.g, b * p.turbo * .011, .14); } }
    /* electric motors whine: higher with speed, louder when they pull or slow the car */
    if (this.w) { const f = Math.max(30, v * p.m) * pitch, e = clamp(v / 1.5) * (1 - clamp((f - 3400) / 2600) * .8) * (.25 + .75 * Math.max(this.load, rem * .8)) * (p.ev ? 1 : .55); s.set(this.w[0].f, f, .04); s.set(this.w[1].f, f * 2.01, .04); s.set(this.w[2].f, f * .335, .04); s.set(this.w[0].g, e * .05); s.set(this.w[1].g, e * .017); s.set(this.w[2].g, e * .045); }
    /* the hum a hybrid must make at walking pace, so people hear it coming */
    if (this.av) { const e = clamp(v / .6) * clamp((8.5 - v) / 2.5) * .03; [392, 588, 786].forEach((f, i) => { s.set(this.av[i].f, f * (1 + v * .016), .05); s.set(this.av[i].g, e * [1, .6, .35][i], .12); }); }
    /* the composed sound in the cabin of the big electric BMW */
    if (this.z) { const f = 62 * 2 ** (v / 26) * (1 + this.load * .05); s.set(this.zf.frequency, 380 + 1500 * this.load + v * 26, .1); this.z.forEach((z, i) => { s.set(z.f, f * z.k, .09); s.set(z.g, (.05 + .15 * this.load + .05 * clamp(v / 30)) * [1, .8, .6, .34, .22][i] * clamp(.25 + v / 3), .1); }); } }
  stop() { const s = this.s; s.set(this.out.gain, 0, .04); setTimeout(() => { for (const n of this.nodes) { try { n.stop?.(); } catch { /* already stopped */ } n.disconnect(); } }, 260); }
}

/* the recordings: inside the page when it is one file (see gabung.js), otherwise beside it */
const ambil = async f => { const e = document.getElementById('suara-' + f); if (e) { const s = atob(e.textContent), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); e.remove(); return b.buffer; } const r = await fetch(`suara/${f}.mp3`); if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); };

K.Sound = class {
  constructor() { this.on = true; this.ok = false; this.loops = {}; this.buf = {}; this.dalam = false; this.said = []; this.htT = 16; this.ber = {}; for (const f of ['patwal', 'komando', 'sirene', 'ht', 'warga']) { this.ber[f] = ambil(f); this.ber[f].catch(() => {}); } }
  gain(v) { const g = this.c.createGain(); g.gain.value = v; return g; }
  filt(t, f, q = .7, db = 0) { const x = this.c.createBiquadFilter(); x.type = t; x.frequency.value = f; x.Q.value = q; x.gain.value = db; return x; }
  loop() { const s = this.c.createBufferSource(); s.buffer = this.noise; s.loop = true; s.start(0, Math.random() * 1.9); return s; }
  make(d, sr) { const b = this.c.createBuffer(1, d.length, sr); b.copyToChannel(d, 0); return b; }
  putaran(id, r) { return this.loops[id + r] || (this.loops[id + r] = this.make(K.putar(K.MESIN[id] || K.MESIN.avanza, r), 24000)); }
  /* the recorded siren if it has arrived, or else the computed one */
  sirene(k, nada = 1, tempo = 1) { const q = K.REK[k], r = this.rek; if (q && r && nada === 1 && tempo === 1) { const n = 'rek' + k; if (!this.buf[n]) { const d = r.getChannelData(0), a = Math.round(q[0] * r.sampleRate), b = Math.round(q[1] * r.sampleRate); this.buf[n] = this.make(d.slice(a, b), r.sampleRate); } return this.buf[n]; } const n = k + nada + tempo; return this.buf[n] || (this.buf[n] = this.make(K.SIRENE[k](32000, nada, tempo), 32000)); }
  /* browsers only allow sound after a click or key press */
  start() { if (this.ok) { this.c.resume?.(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { const c = this.c = new A(); this.ok = true; this.now = c.currentTime; const m = this.m = this.gain(this.on ? .7 : 0), k = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 5; k.attack.value = .004; k.release.value = .18; m.connect(k); k.connect(c.destination);
      const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = b * .6 + w * .4; d[i] = b * 1.4; } this.noise = n;
      /* groups: the engine, everything on the street, and the radio, which the other two make room for */
      this.bus = this.gain(1); this.bus.connect(m); this.sf = this.filt('lowpass', 9000, .5); this.sf.connect(this.bus); this.ef = this.filt('lowpass', 9000, .5); this.ef.connect(this.bus); this.vg = this.gain(1.15); this.vg.connect(m);
      /* the street: walls send a siren back, a little late and a little dull */
      const e = c.createBuffer(1, Math.round(c.sampleRate * .55), c.sampleRate), x = e.getChannelData(0); let q = 0; for (let i = 0; i < x.length; i++) { const t = i / c.sampleRate; q += ((Math.random() * 2 - 1) - q) * (.5 - t * .6); x[i] = t < .035 ? 0 : q * Math.exp(-t / .13) * .5; } const rv = c.createConvolver(); rv.buffer = e; this.rv = this.gain(.2); this.rv.connect(rv); rv.connect(this.sf);
      this.sg = this.gain(0); this.sg.connect(this.sf); this.sg.connect(this.rv); this.tg = this.gain(.95); this.tg.connect(this.sf); this.tg.connect(this.rv);
      this.hg = this.gain(0); const hf = this.filt('lowpass', 2100); this.hf = [418, 499].map(f => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.start(); o.connect(hf); return o.frequency; }); hf.connect(this.hg); this.hg.connect(this.sf);
      const bed = (type, f, q0) => { const g = this.gain(0), w = this.filt(type, f, q0); this.loop().connect(w); w.connect(g); g.connect(this.bus); return [g, w]; }; [this.rg, this.rf] = bed('lowpass', 420); [this.ag] = bed('bandpass', 700, .4); [this.wg] = bed('highpass', 1900); [this.kg] = bed('bandpass', 950, 5); [this.mg] = bed('bandpass', 520, 1.2);
      /* other people's vehicles: the nearest outrider, the nearest scooter, and an ambulance */
      const side = () => { const g = this.gain(0), p = c.createStereoPanner ? c.createStereoPanner() : this.gain(1); g.connect(p); p.connect(this.sf); return { g, p: p.pan }; }; this.ot = side(); this.om = side(); this.oa = side(); this.mo = new Mesin(this, 'moge', this.ot.g); this.ma = new Mesin(this, 'matic', this.om.g);
      this.siap = this.muat(); } catch (e) { console.warn('suara', e); this.ok = false; } }
  /* the voice arrives in the background; until then the words on screen do the job */
  async muat() { const isi = async (f, k) => { try { this[k] = await this.c.decodeAudioData(await this.ber[f]); } catch (e) { this[k] = null; console.warn(f + ' tidak bisa dimuat', e); } }; await Promise.all([isi('sirene', 'rek').then(() => { this.sk = undefined; }), isi('patwal', 'vo'), isi('komando', 'vk'), isi('ht', 'obrolan'), isi('warga', 'wr')]); }
  /* an outrider speaks; returns how long it takes */
  ucap(id) { const k = !K.VO[id], v = K.VO[id] || K.VK[id]; if (!v) return 0; this.diam(); this.said.push(id); if (this.said.length > 40) this.said.shift(); if (!this.ok || !(k ? this.vk : this.vo)) return v[1]; const c = this.c, toa = id.startsWith('toa'), s = c.createBufferSource(), g = this.gain(toa ? .95 : 1.25), t = c.currentTime + (toa ? .02 : .24); s.buffer = k ? this.vk : this.vo; s.connect(g); g.connect(toa ? this.sf : this.vg); s.start(t, v[0] - .01, v[1] + .02); this.vn = { s, g, end: t + v[1] }; this.talk = t + v[1] - .1; return v[1] + .24; }
  diam() { this.bisu(); if (this.vn) { const { s, g, end } = this.vn; this.vn = null; this.talk = 0; if (this.c.currentTime < end) { this.set(g.gain, 0, .015); setTimeout(() => { try { s.stop(); } catch { /* it had just ended */ } }, 90); } } }
  /* a passenger, or a driver in the street, heard from where they are: pan -1 left to 1 right */
  orang(id, pan = 0, vol = 1, nanti = .03) { const v = K.VW[id]; if (!v) return 0; this.said.push(id); if (this.said.length > 40) this.said.shift(); if (!this.ok || !this.wr) return v[1]; const c = this.c, s = c.createBufferSource(), g = this.gain(vol), t = c.currentTime + nanti; s.buffer = this.wr; s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -.85, .85); g.connect(p); p.connect(this.vg); } else g.connect(this.vg); s.start(t, v[0] - .01, v[1] + .01); this.talk = Math.max(this.talk || 0, t + v[1] - .1); this.on2 = (this.on2 || []).filter(q => q.end > c.currentTime); this.on2.push({ s, g, end: t + v[1] }); return v[1] + nanti; }
  /* everybody in the street falls silent: the trip is over */
  sepi() { for (const q of this.on2 || []) { if (this.c.currentTime < q.end) { this.set(q.g.gain, 0, .03); setTimeout(() => { try { q.s.stop(); } catch { /* it had just ended */ } }, 160); } } this.on2 = []; }
  /* an angry driver leans on the horn: short, then long */
  tin(pan, vol) { if (!this.ok) return; const c = this.c, t = c.currentTime, g = this.gain(0), f = this.filt('lowpass', 2000), a = .17 * vol; for (const [d, n] of [[0, .11], [.19, .42]]) { g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(a, t + d + .012); g.gain.setValueAtTime(a, t + d + n); g.gain.linearRampToValueAtTime(0, t + d + n + .03); } for (const h of [392, 494]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.connect(f); o.start(t); o.stop(t + .7); } f.connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -.85, .85); g.connect(p); p.connect(this.sf); } else g.connect(this.sf); }
  /* the relay behind the dashboard that ticks with the indicator */
  tik(on) { if (!this.ok) return; this.burst('bandpass', on ? 2900 : 2100, on ? 2500 : 1800, .022, .5, this.bus); this.burst('bandpass', on ? 950 : 760, 620, .03, .3, this.bus); }
  /* other units talking on the same channel, faintly, when nobody is speaking to you */
  obrol() { if (!this.ok || !this.obrolan) return; this.bisu(); let i; do i = Math.floor(Math.random() * K.HT.length); while (i === this.htI); this.htI = i; const [a, n] = K.HT[i], c = this.c, s = c.createBufferSource(), g = this.gain(.34), t = c.currentTime + .25; this.krek(.4); s.buffer = this.obrolan; s.connect(g); g.connect(this.vg); s.start(t, a, n); this.hn = { s, g, end: t + n }; }
  bisu() { if (!this.hn) return; const { s, g, end } = this.hn; this.hn = null; if (this.c.currentTime < end) { this.set(g.gain, 0, .03); setTimeout(() => { try { s.stop(); } catch { /* it had just ended */ } }, 160); } }
  /* the "tot tot" of the siren box: two short hard barks. It is not a car horn and never sounds with one. */
  tot() { if (!this.ok) return; const s = this.c.createBufferSource(); s.buffer = this.sirene('tot'); s.connect(this.tg); s.start(); }
  /* the same sound from the police car in front, softer with distance and from its own side */
  totDepan(F, P) { if (!this.ok || this.c.currentTime < (this.talk || 0)) return; const c = this.c, s = c.createBufferSource(), g = this.gain(clamp(.55 / (1 + Math.hypot(F.s - P.s, F.d - P.d) / 34), .1, .45)); s.buffer = this.sirene('tot'); s.connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp((F.d - P.d) / 9, -.7, .7); g.connect(p); p.connect(this.sf); p.connect(this.rv); } else g.connect(this.sf); s.start(); }
  /* switch the siren box to another sound, from its beginning */
  bunyi(k) { if (k === this.sk) return; this.sk = k; const c = this.c; if (this.sn) { const { s, g } = this.sn; this.set(g.gain, 0, .012); setTimeout(() => { s.stop(); g.disconnect(); }, 120); this.sn = null; } if (k) { const s = c.createBufferSource(), g = this.gain(1); s.buffer = this.sirene(k); s.loop = true; s.connect(g); g.connect(this.sg); s.start(); this.sn = { s, g }; } }
  /* the click and hiss when somebody keys the patrol radio */
  krek(v = 1) { if (this.ok && this.rek) { const s = this.c.createBufferSource(), g = this.gain(.3 * v); s.buffer = this.sirene('klik'); s.connect(g); g.connect(this.vg); s.start(); return; } this.burst('bandpass', 2700, 1900, .05, .8, this.vg); if (this.ok) setTimeout(() => this.burst('bandpass', 2300, 2100, .09, .25, this.vg), 60); }
  mute(v) { this.on = !v; if (this.ok) this.m.gain.setTargetAtTime(v ? 0 : .7, this.c.currentTime, .05); }
  set(p, v, k = .06) { p.setTargetAtTime(v, this.c.currentTime, k); }
  /* one-off burst of filtered noise */
  burst(type, f0, f1, len, vol, to = this.m) { if (!this.ok) return; const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = this.noise; s.playbackRate.value = .7 + Math.random() * .5; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f); f.connect(g); g.connect(to); s.start(t); s.stop(t + len); }
  tone(f0, f1, len, vol, type = 'triangle', at = 0) { if (!this.ok) return; const c = this.c, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(this.m); o.start(t); o.stop(t + len + .02); }
  crash(v) { this.burst('lowpass', 2600, 160, .22 + v * .03, clamp(v / 12, .15, .9)); this.tone(150, 42, .22, clamp(v / 14, .1, .7)); if (v > 5) this.burst('highpass', 3800, 1600, .5, .22); }
  /* ---------- guns, blasts and everything else of a fight ---------- */
  /* one shot: a sharp crack, the thump of the powder, and the echo of the street. s: { k: 'aku' | 'teman' | 'musuh', w weapon, a muzzle } */
  dor(s, aku) { if (!this.ok) return; const c = this.c, t = c.currentTime, w = s.k === 'musuh' ? 2 : s.w ?? 2, key = 'dor' + w, n = this.buf[key] || (this.buf[key] = this.make(K.letusan(w), 32000)), P = this.kuping; let j = 0, pan = 0; if (!aku && P && s.a) { const dx = s.a[0] - P.x, dz = s.a[2] - P.z; j = Math.hypot(dx, dz); pan = clamp((dx * -Math.cos(P.h) + dz * Math.sin(P.h)) / (j + 6), -.85, .85); } if (!aku && t - (this.dorT || 0) < .035) return; if (!aku) this.dorT = t; const q = c.createBufferSource(), g = this.gain((aku ? .8 : .62) / (1 + (j / 26) ** 1.3)), f = this.filt('lowpass', aku ? 12000 : clamp(11000 / (1 + j / 22), 700, 11000)); q.buffer = n; q.playbackRate.value = .95 + Math.random() * .1; q.connect(f); f.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(this.m); p.connect(this.rv); } else { g.connect(this.m); g.connect(this.rv); } q.start(t + Math.min(.35, j / 340)); }
  ledak(j = 20) { if (!this.ok) return; const v = clamp(1.5 / (1 + j / 30), .12, 1); this.burst('lowpass', 1700, 46, 1.7, v); this.burst('lowpass', 420, 60, 2.6, v * .7); this.burst('highpass', 2600, 900, .16, v * .55); this.tone(82, 24, .9, v * .9, 'sine'); for (let i = 0; i < 6; i++) setTimeout(() => this.burst('bandpass', 1500 + Math.random() * 2200, 700, .05 + Math.random() * .06, v * .22), 260 + i * 110 + Math.random() * 90); }
  /* hands on the weapon: 0 magazine out, 1 magazine in, 2 bolt, 3 one shell, 4 empty click */
  kokang(n = 2) { if (!this.ok) return; const k = (f, l, v, at = 0) => setTimeout(() => { this.burst('bandpass', f, f * .6, l, v); this.tone(f * .28, f * .2, l * .8, v * .16, 'square'); }, at * 1000); if (n === 0) { k(1500, .05, .5); k(900, .09, .35, .07); } else if (n === 1) { k(1200, .07, .6); k(2300, .035, .6, .05); } else if (n === 3) { k(1700, .04, .4); k(1000, .06, .3, .05); } else if (n === 4) k(3100, .022, .5); else { k(1900, .05, .55); k(2600, .045, .7, .13); } }
  alarm() { for (let i = 0; i < 3; i++) { this.tone(880, 880, .13, .13, 'square', i * .34); this.tone(660, 660, .13, .13, 'square', i * .34 + .16); } }
  ting(v = .5) { this.tone(2900 + Math.random() * 1300, 1500, .13, .2 * v, 'sine'); this.burst('highpass', 5200, 2800, .05, .35 * v); }
  kena(n = 1) { this.burst('lowpass', 700, 90, .2, .55); this.tone(120, 50, .16, .3 * clamp(n)); }
  langkah(d) { if (!this.ok) return; this.burst('lowpass', d ? 900 : 620, 130, d ? .07 : .09, d ? .28 : .24, this.bus); if (d) this.burst('bandpass', 1900, 1200, .025, .1, this.bus); }
  pintu() { this.burst('lowpass', 480, 70, .2, .9); this.tone(95, 48, .14, .4); setTimeout(() => this.burst('bandpass', 1300, 700, .05, .3), 40); }
  splash() { this.burst('lowpass', 1900, 190, 1.9, 1); this.burst('bandpass', 700, 260, 1.2, .8); for (let i = 0; i < 9; i++) this.tone(260 + Math.random() * 340, 520 + Math.random() * 500, .1, .12, 'sine', 1 + i * .23 + Math.random() * .12); }
  stamp() { this.tone(120, 45, .2, .9); this.burst('lowpass', 1200, 120, .16, .8); }
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, .34, .22, 'triangle', i * .13)); }
  click() { this.tone(900, 640, .05, .09); }
  ding(ok) { this.tone(ok ? 784 : 330, ok ? 1047 : 247, .18, .16); }

  /* ---------- listening in the garage ---------- */
  coba(id) { this.pv = { id, t: 0, v: 0 }; }
  rotor(id) { if (this.ro?.id !== id) { this.ro?.stop(); this.ro = id ? new Rotor(this, id, this.ef) : null; } return this.ro; }
  async cobaSirene(k) { await this.siap; if (k === 'tot') { this.ps = null; this.tot(); } else { this.ps = { k, t: k === 'wiu' ? 5 : 2.4 }; this.sk = undefined; } }
  mobil(id) { if (this.me?.id !== id) { this.me?.stop(); this.me = id ? new Mesin(this, id, this.ef) : null; } return this.me; }

  /* ---------- every frame ---------- */
  update(S, st, paused) { if (!this.ok) return; const go = st !== 'menu' && !paused, P = S?.P, t = this.c.currentTime, dt = clamp(t - this.now, 0, .1); this.now = t;
    if (!go || !P) { if (this.ps && !paused) { this.ps.t -= dt; this.bunyi(this.ps.k); this.set(this.sg.gain, this.ps.t > .1 ? .42 : 0, .02); if (this.ps.t < 0) this.ps = null; } else { this.set(this.sg.gain, 0, .05); this.bunyi(null); }
      const q = this.pv; if (q && !paused && K.BALING[q.id]) { q.t += dt; this.mobil(null); this.rotor(q.id).main(.6 * clamp(q.t * 2) * clamp((3.4 - q.t) * 1.6), 6, 0, lerp(.55, 1, clamp(q.t / 1.2))); if (q.t > 3.5) this.pv = null; } else if (q && !paused) { this.rotor(null); q.t += dt; const gas = q.t < .8 ? 0 : q.t < 2.6 ? 1 : 0, ev = K.MESIN[q.id]?.ev || K.MESIN[q.id]?.hyb; q.v = clamp(q.v + (gas ? 7 : q.t > 2.6 ? -9 : 0) * dt, 0, 30); this.mobil(q.id).main(q.v, gas, clamp((4.4 - q.t) / .6) * .62, dt); if (q.t > 4.4) this.pv = null; } else { this.mobil(null); this.rotor(null); }
      for (const g of [this.hg, this.rg, this.ag, this.kg, this.ot.g, this.om.g, this.oa.g]) this.set(g.gain, 0, .1); this.set(this.wg.gain, S?.wet && !paused ? .05 : 0, .3); this.set(this.mg.gain, paused ? 0 : .026, .3); this.set(this.bus.gain, paused ? 0 : 1, .05); return; }
    this.pv = this.ps = null; const v = Math.abs(P.v), dead = S.over && (S.over.why === 'air' || S.over.why === 'rusak'), talk = t < (this.talk || 0), gas = S.over ? 0 : P.gas || 0;
    /* inside the car the street is duller and the engine closer */
    this.set(this.sf.frequency, this.dalam ? 1900 : 9000, .1); this.set(this.ef.frequency, this.dalam ? 1500 : 9000, .1); this.set(this.bus.gain, talk ? .62 : 1, .07);
    const U = S.heli ? P : S.U, tinggi = S.heli ? P.alt : 0; if (U) { const j = S.heli ? (this.dalam ? 5 : 12) : Math.hypot(U.s - P.s, U.d - P.d, U.y - P.y); this.rotor(U.car.id).main(S.heli ? (U.mati ? 0 : this.dalam ? .7 : .52) : .5, j, S.heli ? clamp(Math.abs(P.vy || 0) / 8) + gas * .5 : 0, S.heli && dead ? .7 : 1); } else this.rotor(null);
    if (S.heli) { this.mobil(null); this.set(this.sf.frequency, (this.dalam ? 1500 : 9000) / (1 + tinggi / 70), .1); } else this.mobil(P.car.id).main(v, gas, dead ? 0 : .5, dt, 1, P.brake); this.set(this.rg.gain, P.air || S.heli ? 0 : clamp(v / 34) * .3); this.set(this.rf.frequency, 260 + v * 16, .1); this.set(this.ag.gain, clamp((v - 9) / 40) ** 1.5 * .22, .1); this.set(this.kg.gain, P.skid && !S.over ? .42 : 0, .04); this.set(this.wg.gain, S.wet ? .11 : 0, .3); this.set(this.mg.gain, .03 + S.pub * .0011, .3);
    if (!S.over && (this.htT -= dt) < 0 && !talk) { this.htT = 18 + Math.random() * 26; if (S.req?.k !== 'quiet') this.obrol(); } if (talk) this.htT = Math.max(this.htT, 5);
    /* the siren box goes quiet while it says "tot tot" */
    this.bunyi(S.siren && !S.over ? S.siren : null); this.set(this.sg.gain, S.horn > 0 ? 0 : talk ? .24 : .42, S.horn > 0 ? .006 : .05); this.set(this.hg.gain, S.klak > 0 && S.horn <= 0 && !S.over ? .2 : 0, .012);
    const hk = P.car.id === 'bus' ? [311, 370] : P.car.cls > 3 ? [392, 494] : [418, 499]; if (hk[0] !== this.hk) { this.hk = hk[0]; this.hf.forEach((f, i) => f.setValueAtTime(hk[i], t)); }
    const near = (o, e, s, d, ev, far) => { const ds = s - P.s, dd = d - P.d, r = Math.hypot(ds, dd, tinggi); this.set(o.g.gain, far / (1 + (r / 7) ** 1.6), .08); if (o.p) this.set(o.p, clamp(dd / (4 + Math.abs(ds) * .6), -.9, .9), .08); return 1 - (ev - P.v) * Math.sign(ds) / 340; };
    const b = S.B?.reduce((a, q) => !a || Math.abs(q.s - P.s) < Math.abs(a.s - P.s) ? q : a, null); if (b) this.mo.main(b.v, clamp((b.v - (b.v0 || 0)) / Math.max(dt, .004) * .4 + .2), 1, dt, near(this.ot, this.mo, b.s, b.d, b.v, .3)), b.v0 = b.v; else this.set(this.ot.g.gain, 0);
    let m = null, mr = 26; for (const q of S.T || []) if (q.two) { const r = Math.abs(q.s - P.s) + Math.abs(q.d - P.d); if (r < mr && Math.abs(q.v) > .5) { mr = r; m = q; } } if (m) this.ma.main(Math.abs(m.v), .5, 1, dt, near(this.om, this.ma, m.s, m.d, m.v * m.dir, .2)); else this.set(this.om.g.gain, 0, .2);
    const a = S.amb; if (a && !S.over) { if (!this.as) { const s = this.as = this.c.createBufferSource(); s.buffer = this.sirene('ninu', .92, .9); s.loop = true; s.connect(this.oa.g); s.start(); } this.set(this.as.playbackRate, near(this.oa, null, a.s, a.d, a.v * (a.dir || 1), .8), .1); } else if (this.as) { this.set(this.oa.g.gain, 0, .1); const s = this.as; this.as = null; setTimeout(() => s.stop(), 500); } } };
}
