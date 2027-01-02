'use strict';
/* Every texture is drawn here at load: no image files. */
{
const K = window.K, cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };

/* Tiling value noise, several octaves, as a Float32 field. */
function field(n, base, oct, seed, gain = .5) { const r = K.rng(seed), out = new Float32Array(n * n); let amp = 1, sum = 0;
  for (let o = 0, f = base; o < oct; o++, f *= 2, amp *= gain) { const g = new Float32Array(f * f).map(() => r()); sum += amp;
    for (let y = 0; y < n; y++) { const fy = y / n * f, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), a = y0 * f, b = (y0 + 1) % f * f;
      for (let x = 0; x < n; x++) { const fx = x / n * f, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % f; out[y * n + x] += amp * ((g[a + x0] * (1 - sx) + g[a + x1] * sx) * (1 - sy) + (g[b + x0] * (1 - sx) + g[b + x1] * sx) * sy); } } }
  for (let i = 0; i < out.length; i++) out[i] /= sum; return out; }
const fin = (c, srgb, rep = true) => { const T = window.THREE, t = new T.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = K.aniso || 4; return t; };
const pixels = (n, fn) => { const [c, x] = cv(n), im = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { const p = fn(i, i % n, i / n | 0); im.data[i * 4] = p[0]; im.data[i * 4 + 1] = p[1]; im.data[i * 4 + 2] = p[2]; im.data[i * 4 + 3] = p[3] ?? 255; } x.putImageData(im, 0, 0); return [c, x]; };

/* Ground textures keep colour in RGB. The height used for bumps is the brightness. */
K.texAsphalt = () => { const n = 1024, f = field(n, 128, 3, 11, .8), g = field(n, 6, 4, 12), r = K.rng(5), [c, x] = pixels(n, i => { const v = 92 + (f[i] - .5) * 95 + (g[i] - .5) * 46; return [v, v * .992, v * .975]; });
  for (let i = 0; i < 2600; i++) { const v = r() < .5 ? 60 + r() * 30 : 140 + r() * 60; x.fillStyle = `rgba(${v},${v},${v * .97},.5)`; x.fillRect(r() * n, r() * n, 1 + r() * 2, 1 + r() * 2); }
  x.lineCap = 'round'; for (let i = 0; i < 9; i++) { let px = r() * n, py = r() * n, a = r() * 7; x.strokeStyle = 'rgba(28,27,26,.55)'; x.lineWidth = 1 + r() * 1.6; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 26; k++) { a += (r() - .5) * 1.1; px += Math.cos(a) * 13; py += Math.sin(a) * 13; x.lineTo(px, py); } x.stroke(); }
  return fin(c, true); };
K.texPave = () => { const n = 512, f = field(n, 64, 3, 21), r = K.rng(8), [c, x] = pixels(n, i => { const v = 150 + (f[i] - .5) * 60; return [v, v * .97, v * .92]; }); const b = 32;
  for (let j = 0; j < n / b * 2; j++) for (let i = -1; i < n / b / 2; i++) { const X = i * b * 2 + (j % 2) * b, Y = j * b / 2 * 1; x.fillStyle = `rgba(${r() < .5 ? '40,34,30' : '235,226,214'},${r() * .16})`; x.fillRect(X, Y * 2, b * 2, b); x.strokeStyle = 'rgba(52,48,42,.75)'; x.lineWidth = 2; x.strokeRect(X, Y * 2, b * 2, b); }
  return fin(c, true); };
K.texGrass = () => { const n = 1024, g = field(n, 8, 5, 31), r = K.rng(9), [c, x] = pixels(n, i => { const v = g[i]; return [62 + v * 50, 84 + v * 52, 30 + v * 24]; }); x.lineCap = 'round';
  for (let i = 0; i < 26000; i++) { const X = r() * n, Y = r() * n, a = r() * 7, l = 3 + r() * 9, t = r(); x.strokeStyle = t < .1 ? `rgba(170,158,84,.5)` : `rgba(${45 + t * 70},${84 + t * 84},${24 + t * 34},.55)`; x.lineWidth = .8 + r(); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); }
  return fin(c, true); };

/* Leaf cards, four per sheet: 0 rain tree, 1 dense broadleaf, 2 flowering shrub, 3 palm or banana frond. */
K.texLeaf = () => { const n = 1024, h = 512, [c, x] = cv(n), r = K.rng(77);
  const leaf = (X, Y, a, l, w, col) => { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .5, -w, l, 0); x.quadraticCurveTo(l * .5, w, 0, 0); x.fill(); x.strokeStyle = 'rgba(225,240,170,.18)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 0); x.lineTo(l, 0); x.stroke(); x.restore(); };
  const blob = (ox, oy, cnt, len, wid, pal) => { x.save(); x.beginPath(); x.rect(ox + 2, oy + 2, h - 4, h - 4); x.clip(); for (let i = 0; i < cnt; i++) { const q = i / cnt, a = r() * 6.283, d = Math.sqrt(r()) * h * .4 * (1.06 - q * .22), X = ox + h / 2 + Math.cos(a) * d, Y = oy + h / 2 + Math.sin(a) * d, lum = .5 + q * .55; const p = r.pick(pal); leaf(X, Y, a + (r() - .5) * 2.2, len * (.7 + r() * .6), wid * (.7 + r() * .6), `rgb(${p.map(v => v * lum | 0)})`); } x.restore(); };
  blob(0, 0, 950, 26, 6, [[104, 138, 58], [88, 126, 50], [122, 152, 70], [78, 112, 46]]); blob(h, 0, 420, 50, 13, [[70, 118, 48], [88, 134, 54], [58, 100, 42], [112, 148, 66]]); blob(0, h, 360, 34, 10, [[84, 128, 54], [70, 110, 46]]);
  for (let i = 0; i < 150; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * h * .4; x.fillStyle = r.pick(['#d9327e', '#e85a9c', '#c41f66', '#f087b6']); for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(h / 2 + Math.cos(a) * d + Math.cos(k * 1.57) * 5, h * 1.5 + Math.sin(a) * d + Math.sin(k * 1.57) * 5, 6, 4, k * 1.57, 0, 7); x.fill(); } }
  for (let i = 0; i < 66; i++) { const t = i / 66, X = h + 14 + t * (h - 36), Y = h * 1.5, l = 190 * Math.sin(Math.min(1, t * 1.25 + .16) * 2.6) + 22; for (const s of [-1, 1]) { const g = 96 + r() * 50; leaf(X, Y, s * (1.05 - t * .45), l, 6, `rgb(${g * .66 | 0},${g * 1.05 | 0},${g * .4 | 0})`); } }
  x.strokeStyle = '#8f9a55'; x.lineWidth = 6; x.beginPath(); x.moveTo(h + 8, h * 1.5); x.lineTo(n - 14, h * 1.5); x.stroke();
  /* A raw data texture, not a canvas one: see-through pixels keep a leaf colour, so edges do not turn black in the distance. */
  const T = window.THREE, D = x.getImageData(0, 0, n, n).data, out = new Uint8Array(D.length);
  for (let y = 0; y < n; y++) for (let i = 0; i < n; i++) { const a = (y * n + i) * 4, b = ((n - 1 - y) * n + i) * 4, o = D[a + 3] < 10; out[b] = o ? 84 : D[a]; out[b + 1] = o ? 118 : D[a + 1]; out[b + 2] = o ? 50 : D[a + 2]; out[b + 3] = o ? 0 : D[a + 3]; }
  const t = new T.DataTexture(out, n, n, T.RGBAFormat); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; };

/* ---------- lettering sheets ---------- */
const FONT = 'Overpass, "Arial Narrow", Arial, sans-serif';
function sheet(size, tall = size) { const [c, x] = cv(size, tall); const S = { c, x, map: {}, X: 0, Y: 0, H: 0 }; x.fillStyle = '#fff'; x.fillRect(0, 0, size, tall);
  S.cell = (name, w, h, draw) => { if (S.X + w + 4 > size) { S.X = 0; S.Y += S.H + 4; S.H = 0; } if (S.Y + h > tall) { console.warn('lettering sheet is full', name); return; } x.save(); x.translate(S.X, S.Y); x.beginPath(); x.rect(0, 0, w, h); x.clip(); draw(x, w, h); x.restore(); S.map[name] = [(S.X + 1) / size, 1 - (S.Y + h - 1) / tall, (S.X + w - 1) / size, 1 - (S.Y + 1) / tall]; S.X += w + 4; S.H = Math.max(S.H, h); };
  return S; }
const text = (x, t, X, Y, px, col, { w = 800, a = 'center', max, font = FONT } = {}) => { x.font = `${w} ${px}px ${font}`; x.fillStyle = col; x.textAlign = a; x.textBaseline = 'middle'; x.fillText(t, X, Y + px * .06, max); };

K.SHOPS = [['RM PADANG BUNDO', '#b3161b', '#ffe14d'], ['APOTEK SEHAT', '#0b7a3c', '#fff'], ['PULSA & TOKEN LISTRIK', '#f0b400', '#b3161b'], ['BENGKEL MOTOR JAYA', '#123a8c', '#fff'], ['KOPI TUBRUK 88', '#2c1a12', '#f2dcb0'], ['LAUNDRY KILOAN', '#1aa0d8', '#fff'], ['FOTOCOPY & PRINT', '#fff', '#c11'], ['WARUNG PECEL LELE', '#fff4c9', '#b3161b'], ['TOKO EMAS MULIA', '#8c0f14', '#ffd75a'], ['SOTO BETAWI H. MAMAT', '#0d6b3a', '#ffe14d'], ['SALON ANGGUN', '#d2418a', '#fff'], ['TOKO BANGUNAN MAJU', '#e8590c', '#fff'], ['BAKSO PAK KUMIS', '#fff', '#c22'], ['MINIMARKET NUSA', '#d11', '#fff'], ['OPTIK CEMERLANG', '#fff', '#0a4f9e'], ['MIE AYAM BERKAH', '#ffd21f', '#8c0f14']];
K.TOWERS = ['MENARA KHATULISTIWA', 'BANK NUSARAYA', 'GRAHA SAMUDRA', 'WISMA CENDANA', 'PLAZA ANGGREK', 'MENARA RAJAWALI', 'SENTRA NIAGA', 'HOTEL SRIWEDARI'];
const panel = (x, w, h, lines, { bg = '#0b6b3f', fg = '#fff' } = {}) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = h * .025; x.beginPath(); x.roundRect(h * .035, h * .035, w - h * .07, h * .93, h * .07); x.stroke(); lines.forEach(([t, X, Y, px, a = 'center']) => text(x, t, X * w, Y * h, px * h, fg, { w: 600, a, max: w * .9 })); };
const arrow = (x, X, Y, s, rot, col = '#fff') => { x.save(); x.translate(X, Y); x.rotate(rot); x.fillStyle = col; x.beginPath(); x.moveTo(0, -s); x.lineTo(s * .55, -s * .25); x.lineTo(s * .18, -s * .25); x.lineTo(s * .18, s); x.lineTo(-s * .18, s); x.lineTo(-s * .18, -s * .25); x.lineTo(-s * .55, -s * .25); x.fill(); x.restore(); };

K.texSigns = () => { const S = sheet(2048, 4096), c = S.cell, r = K.rng(4);
  c('white', 16, 16, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 16, 16); });
  K.SHOPS.forEach(([t, bg, fg], i) => c('shop' + i, 500, 92, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, bg); g.addColorStop(1, bg); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(0, h * .84, w, h * .16); text(x, t, w / 2, h * .46, 54, fg, { max: w * .92 }); }));
  K.TOWERS.forEach((t, i) => c('tower' + i, 500, 66, (x, w, h) => { x.fillStyle = '#10151c'; x.fillRect(0, 0, w, h); text(x, t, w / 2, h / 2, 46, ['#fff', '#ffd45a', '#9fdcff'][i % 3], { max: w * .94 }); }));
  const dir = (n, rows) => c(n, 620, 250, (x, w, h) => { panel(x, w, h, []); rows.forEach(([t, rot], i) => { const Y = h * (rows.length === 1 ? .5 : .28 + i * .44 / (rows.length - 1)); arrow(x, 62, Y, 34, rot); text(x, t, 118, Y, rows.length > 2 ? 54 : 68, '#fff', { w: 600, a: 'left', max: 470 }); }); });
  const up = 0, lf = -Math.PI / 2, rt = Math.PI / 2;
  dir('dir0', [['Thamrin', up], ['Tanah Abang', lf], ['Menteng', rt]]); dir('dir1', [['Sudirman', up], ['Karet', lf], ['Kuningan', rt]]); dir('dir2', [['Gatot Subroto', up], ['Semanggi', lf], ['Blok M', rt]]); dir('dir3', [['Senayan', up], ['Slipi', lf]]);
  dir('tol0', [['Bandara Int’l', up], ['Pluit', lf]]); dir('tol1', [['Bandara Int’l', up], ['Kapuk', lf]]); dir('tol2', [['Terminal 1 · 2 · 3', up]]); dir('mon0', [['Merdeka Barat', lf], ['Harmoni', up]]); dir('mon1', [['Merdeka Selatan', lf], ['Thamrin', up]]); dir('mon2', [['Monas', lf], ['Gambir', up]]); dir('hal0', [['Halim', up], ['Semanggi', lf]]); dir('hal1', [['Halim', up], ['Cawang', lf]]); dir('hal2', [['Bandara Halim', up]]); dir('pck0', [['Puncak', up], ['Cianjur', up]]); dir('pck1', [['Kebun Teh', up], ['Cisarua', lf]]);
  c('gate', 1100, 120, (x, w, h) => { x.fillStyle = '#0d3f86'; x.fillRect(0, 0, w, h); text(x, 'GERBANG TOL KAPUK MUARA', w / 2, h / 2, 82, '#fff', { max: w * .95 }); });
  c('gto', 200, 120, (x, w, h) => { x.fillStyle = '#0a0d0a'; x.fillRect(0, 0, w, h); text(x, 'GTO', w / 2, h * .34, 52, '#4dff7a'); text(x, '▼', w / 2, h * .74, 44, '#4dff7a'); });
  c('gtx', 200, 120, (x, w, h) => { x.fillStyle = '#0a0d0a'; x.fillRect(0, 0, w, h); text(x, 'KHUSUS', w / 2, h * .34, 44, '#ffb52e'); text(x, '▼', w / 2, h * .74, 44, '#ffb52e'); });
  c('airport', 1000, 120, (x, w, h) => { x.fillStyle = '#163a5f'; x.fillRect(0, 0, w, h); text(x, 'BANDAR UDARA INTERNASIONAL', w / 2, h / 2, 64, '#fff', { max: w * .95 }); });
  c('limit60', 120, 120, (x, w) => { x.fillStyle = '#c4161c'; x.fillRect(0, 0, w, w); x.fillStyle = '#fff'; x.beginPath(); x.arc(60, 60, 44, 0, 7); x.fill(); text(x, '60', 60, 60, 52, '#111'); });
  c('nostop', 120, 120, (x, w) => { x.fillStyle = '#123a8c'; x.fillRect(0, 0, w, w); x.strokeStyle = '#c4161c'; x.lineWidth = 12; x.beginPath(); x.arc(60, 60, 50, 0, 7); x.moveTo(25, 25); x.lineTo(95, 95); x.stroke(); text(x, 'S', 60, 60, 66, '#fff'); });
  c('flag', 60, 40, (x, w, h) => { x.fillStyle = '#d0121b'; x.fillRect(0, 0, w, h / 2); x.fillStyle = '#fff'; x.fillRect(0, h / 2, w, h / 2); });
  [['#e8b400', '#c4161c'], ['#1f7a3d', '#ffd21f'], ['#c4161c', '#fff'], ['#1a4fa3', '#ffd21f']].forEach(([a, b], i) => c('umbul' + i, 50, 230, (x, w, h) => { x.fillStyle = a; x.fillRect(0, 0, w, h); x.fillStyle = b; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(0, k * 46 + 8); x.lineTo(w, k * 46 + 30); x.lineTo(0, k * 46 + 50); x.fill(); } }));
  const ads = [['KOPI GUNUNG', 'Hangatnya sampai rumah', '#3a1d10', '#f6d9a0'], ['MUDIK AMAN', 'Istirahat tiap 4 jam', '#0b5d9a', '#fff'], ['TEH PUNCAK ASRI', 'Segar dari kebun', '#1c6b33', '#fff6c8'], ['INTERNET KILAT', 'Mulai Rp 99 ribu', '#a01258', '#fff'], ['MIE RAWIT', 'Pedasnya nampol', '#c4161c', '#ffe14d']];
  ads.forEach(([a, b, bg, fg], i) => c('ad' + i, 560, 300, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, bg); g.addColorStop(1, '#0a0a0a'); x.fillStyle = bg; x.fillRect(0, 0, w, h); x.globalAlpha = .45; x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalAlpha = .2; x.fillStyle = fg; for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(w * (.55 + r() * .5), h * r(), 20 + r() * 80, 0, 7); x.fill(); } x.globalAlpha = 1; text(x, a, 32, h * .4, 84, fg, { a: 'left', max: w - 60 }); text(x, b, 34, h * .68, 38, '#fff', { w: 600, a: 'left', max: w - 60 }); }));
  c('selamat', 700, 130, (x, w, h) => { x.fillStyle = '#7a1414'; x.fillRect(0, 0, w, h); text(x, 'SELAMAT DATANG DI PUNCAK', w / 2, h / 2, 54, '#ffe9a8', { max: w * .94 }); });
  c('bukit', 740, 105, (x, w, h) => { x.fillStyle = '#efe9dd'; x.fillRect(0, 0, w, h); text(x, 'BUKIT KENCANA', w / 2, h / 2, 66, '#6b3d12', { max: w * .94 }); });
  c('sate', 400, 100, (x, w, h) => { x.fillStyle = '#f4f1e4'; x.fillRect(0, 0, w, h); text(x, 'SATE MARANGGI', w / 2, h / 2, 50, '#b3161b', { max: w * .9 }); });
  c('jagung', 400, 100, (x, w, h) => { x.fillStyle = '#ffd21f'; x.fillRect(0, 0, w, h); text(x, 'JAGUNG BAKAR', w / 2, h / 2, 50, '#1c5c2c', { max: w * .9 }); });
  c('atap', 128, 128, x => { x.fillStyle = '#9a4a30'; x.fillRect(0, 0, 128, 128); for (let j = 0; j < 8; j++) for (let i = -1; i < 9; i++) { x.fillStyle = `rgba(${r() < .5 ? '40,12,4' : '235,150,110'},${.1 + r() * .22})`; x.fillRect(i * 16 + (j % 2) * 8, j * 16, 15, 14); } });
  /* a board for every place one can choose to go to */ for (const l of K.LOKASI) c('lok-' + l.id, 420, 170, (x, w, h) => { panel(x, w, h, []); arrow(x, 44, h / 2, 25, up); text(x, l.s, 82, h / 2, 50, '#fff', { w: 600, a: 'left', max: w - 100 }); });
  const t = fin(S.c, true, false); K.SIGN = S.map; return t; };

/* Number plates and paintwork for vehicles. Texel "w" is plain white. */
K.texFleet = () => { const S = sheet(1024, 1280), c = S.cell, r = K.rng(99);
  c('w', 16, 16, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 16, 16); });
  const plate = (n, t, bg, fg) => c(n, 190, 62, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 3; x.strokeRect(4, 4, w - 8, h - 8); text(x, t, w / 2, h * .42, 40, fg, { max: w * .9 }); text(x, '05·29', w / 2, h * .82, 13, fg); });
  ['B 1847 KJT', 'B 2390 SUV', 'F 1126 PCK', 'D 1785 AE', 'B 6071 TNA', 'B 1945 RI'].forEach((t, i) => plate('p' + i, t, '#f4f4f0', '#111')); plate('pk', 'B 7120 UM', '#f0c400', '#111'); plate('pd', 'RI 77', '#b3141b', '#fff'); plate('pv', 'RI 7', '#111', '#fff'); plate('pi', 'INDONESIA 1', '#b3141b', '#fff'); plate('pp', '17-07', '#111', '#ffd21f');
  c('patwal', 400, 90, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); text(x, 'PATWAL', w / 2, h / 2, 78, '#12306e', { max: w * .94 }); });
  c('patwalf', 300, 60, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); text(x, 'PENGAWALAN', w / 2, h / 2, 42, '#12306e', { max: w * .94 }); });
  c('ambul', 360, 80, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); text(x, 'AMBULANS', w / 2, h / 2, 66, '#c4161c', { max: w * .94 }); });
  c('bus', 620, 110, (x, w, h) => { x.fillStyle = '#1763b0'; x.fillRect(0, 0, w, h); x.fillStyle = '#e9eef4'; x.beginPath(); x.moveTo(w * .55, 0); x.lineTo(w, 0); x.lineTo(w, h); x.lineTo(w * .4, h); x.fill(); text(x, 'BUS KOTA', w * .22, h / 2, 66, '#fff'); text(x, 'KORIDOR 1', w * .76, h / 2, 54, '#1763b0'); });
  c('dest', 360, 60, (x, w, h) => { x.fillStyle = '#0a0a08'; x.fillRect(0, 0, w, h); text(x, '1 BLOK M – KOTA', w / 2, h / 2, 42, '#ffb52e', { max: w * .94 }); });
  c('angkot', 380, 60, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); text(x, 'M 01  KP. MELAYU – SENEN', w / 2, h / 2, 34, '#c4161c', { max: w * .94 }); });
  c('taxi', 160, 50, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); text(x, 'TAKSI', w / 2, h / 2, 42, '#0a4f9e'); });
  [['PAPA PULANG', 'MAMA SENYUM', '#1456a8', '#ffe14d'], ['DOA IBU', 'rezeki lancar', '#b3161b', '#fff'], ['BURONAN', 'MERTUA', '#0d6b3a', '#ffe14d'], ['UTAMAKAN', 'SELAMAT', '#e8a400', '#8c0f14']].forEach(([a, b, bg, fg], i) => c('truk' + i, 400, 200, (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(12, 12, w - 24, h - 24); x.globalAlpha = .35; x.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(60 + k * 90, h - 20); x.lineTo(110 + k * 90, 90 + r() * 30); x.lineTo(160 + k * 90, h - 20); x.fill(); } x.globalAlpha = 1; text(x, a, w / 2, h * .36, 58, fg, { max: w * .88 }); text(x, b, w / 2, h * .7, 46, '#fff', { max: w * .88 }); }));
  /* lamps: dark housings with projector lenses and light strips, so only the lit parts glow */
  c('lampf', 240, 96, (x, w, h) => { x.fillStyle = '#2b3036'; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#565d65'); g.addColorStop(1, '#1a1d21'); x.fillStyle = g; x.fillRect(5, 5, w - 10, h - 10); for (const [X, r] of [[62, 27], [134, 25], [194, 17]]) { const q = x.createRadialGradient(X - 4, h * .44 - 5, 2, X, h * .44, r); q.addColorStop(0, '#fff'); q.addColorStop(.5, '#dfe8ee'); q.addColorStop(.8, '#5d666e'); q.addColorStop(1, '#14171a'); x.fillStyle = q; x.beginPath(); x.arc(X, h * .44, r, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.fillRect(10, h - 17, w - 20, 8); });
  c('lampt', 240, 96, (x, w, h) => { x.fillStyle = '#5a5a5a'; x.fillRect(0, 0, w, h); x.fillStyle = '#9a9a9a'; for (let i = 0; i < 24; i++) x.fillRect(i * 10, 4, 7, h - 8); x.fillStyle = '#fff'; x.fillRect(8, 12, w - 16, 12); x.fillRect(8, h - 30, w - 16, 12); x.fillStyle = '#d8d8d8'; x.fillRect(w * .62, 32, w * .3, h - 70); });
  c('grille', 200, 80, (x, w, h) => { x.fillStyle = '#0b0c0e'; x.fillRect(0, 0, w, h); x.fillStyle = '#6f757c'; for (let j = 0; j < 6; j++) x.fillRect(0, j * 14 + 4, w, 4); });
  c('mesh', 100, 60, (x, w, h) => { x.fillStyle = '#08090a'; x.fillRect(0, 0, w, h); x.fillStyle = '#26292d'; for (let j = 0; j < 10; j++) for (let i = 0; i < 17; i++) x.fillRect(i * 6 + (j % 2) * 3, j * 6, 3, 3); });
  c('pasp', 250, 56, (x, w, h) => { x.fillStyle = '#15171a'; x.fillRect(0, 0, w, h); text(x, 'PASPAMPRES', w / 2, h / 2, 42, '#e9ebee', { max: w * .92 }); });
  c('polisi', 300, 64, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); text(x, 'POLISI', w / 2, h / 2, 58, '#12306e', { max: w * .94 }); });
  c('rihel', 400, 44, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); text(x, 'REPUBLIK INDONESIA', w / 2, h / 2, 36, '#1a1a1c', { max: w * .96 }); });
  for (const [n, t, fg] of [['tniad', 'TNI AD', '#1b1e17'], ['tniau', 'TNI AU', '#1d2321'], ['force1', 'FORCE 1', '#e8ebe6'], ['pasus', 'PASUKAN KHUSUS', '#e8ebe6']]) c(n, n === 'pasus' ? 340 : 200, 52, (x, w, h) => { x.fillStyle = fg[1] === 'e' ? '#1d2022' : '#a9ada2'; x.fillRect(0, 0, w, h); text(x, t, w / 2, h / 2, 42, fg, { max: w * .92 }); });
  c('ripes', 980, 70, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); text(x, 'REPUBLIK INDONESIA', w / 2, h / 2, 64, '#16171a', { max: w * .97 }); });
  const t = fin(S.c, true, false); K.FLEETUV = S.map; return t; };
}
