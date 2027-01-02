'use strict';
/* Positions the player can buy, from driver to the President. The three highest ones sit in RI 1 and give orders instead of driving. */
{
const K = window.K, rp = v => 'Rp ' + (Math.round(v * 10) / 10).toLocaleString('id-ID') + ' jt';
/* h price in millions; kursi: rides in RI 1; ad and au: how often the army and the air force come when called; pay: what a trip is worth; muka: the face on the card */
K.JABATAN = [
  { id: 'sopir', n: 'Sopir Istana', h: 0, ad: 1, au: 1, pay: 1, t: 'Setir kendaraan apa saja di rombongan.', muka: { face: { w: 1, skin: '#a9744d', hair: 'peci', hc: '#15120f', top: 'batik', bc: '#5a3a20', mou: 0, age: 1 } } },
  { id: 'patwal', n: 'Komandan Patwal', h: 25, ad: 2, au: 1, pay: 1.1, t: 'Motor patwal dua kali lebih sering menyapu jalan.', muka: { face: { w: 1, skin: '#9a6840', hair: 'baret', hc: '#15120f', top: 'khaki', bc: '#8a7a50', mou: 1, age: 1, sun: 1 } } },
  { id: 'ketua', n: 'Ketua Tim Force 1', h: 50, ad: 2, au: 2, pay: 1.2, t: 'Pelindung RI 1 lebih tebal kalau diserang.', muka: { face: { w: 1, skin: '#8f5d3e', hair: 'baret', hc: '#15120f', top: 'suit', bc: '#15171b', age: 1, sun: 1, ear: 1 } } },
  { id: 'asisten', n: 'Asisten Pribadi Presiden', h: 75, kursi: 1, ad: 2, au: 2, pay: 1.3, t: 'Duduk di samping Presiden. Kamu mengatur sirene, menegur sopir, dan melapor kalau ada yang salah.', muka: { face: { w: 1, skin: '#b9855c', hair: 'short', hc: '#1c1512', top: 'suit', bc: '#252d3c', gl: 1, ear: 1 } } },
  { id: 'jenderal', n: 'Komandan Jenderal', h: 100, kursi: 1, ad: 5, au: 4, pay: 1.5, t: 'Semua pasukan ikut perintahmu. TNI datang paling sering.', muka: { face: { w: 1, skin: '#a9744d', hair: 'baret', hc: '#77757a', top: 'green', bc: '#39452c', mou: 1, age: 2 } } },
  { id: 'presiden', n: 'Presiden', h: 150, kursi: 1, ad: 4, au: 4, pay: 2, t: 'Jabatan tertinggi. Kamu yang menentukan sirene boleh bunyi atau tidak, mengomeli sopir yang ngebut, dan memecat yang lelet.', muka: null }];
K.jab = V => K.JABATAN.find(j => j.id === V.jabatan) || K.JABATAN[0];
/* the money everybody starts with, once, also for a game that was saved earlier */
K.MODAL = 400;
K.cekJabatan = (o, d) => { const ada = id => K.JABATAN.some(j => j.id === id); o.punya = ['sopir', ...(Array.isArray(d.punya) ? d.punya : []).filter(id => id !== 'sopir' && ada(id))].filter((x, i, l) => l.indexOf(x) === i); o.jabatan = o.punya.includes(d.jabatan) ? d.jabatan : 'sopir'; if (!d.modal) o.cash = Math.max(o.cash, K.MODAL); o.modal = 1; o.mode = ['level', 'rute', 'tur'].includes(d.mode) ? d.mode : 'level'; o.rute = K.cekRute(d.rute); o.tur = Number.isInteger(d.tur) ? Math.max(0, Math.min(5, d.tur)) : 0; o.turKe = ['monas', 'istora', 'tmii'].includes(d.turKe) ? d.turKe : 'monas'; o.pidato = Number.isInteger(d.pidato) ? Math.max(0, Math.min(3, d.pidato)) : 0; o.omel = { ngomel: d.omel?.ngomel | 0, pecat: d.omel?.pecat | 0 }; K.pasJabatan(o); };
/* whoever sits in RI 1 does not drive, and the other way round */
K.pasJabatan = V => { const k = !!K.jab(V).kursi; if (k && V.peran.j !== 'kursi') V.peran = { j: 'kursi', i: 0 }; else if (!k && V.peran.j === 'kursi') V.peran = { j: 'mobil', i: 0 }; };

K.lengkapi(K.UI, {
  jabatan() { const V = this.G.save, skr = K.jab(V), cap = j => j.id === V.jabatan ? 'Jabatanmu sekarang' : V.punya.includes(j.id) ? 'Pakai jabatan ini' : V.cash >= j.h ? 'Beli ' + rp(j.h) : 'Kurang ' + rp(j.h - V.cash);
    return `<p class="hint">Uangmu <b>${rp(V.cash)}</b>. Kamu boleh langsung membeli yang paling tinggi. Jabatan yang sudah dibeli bisa diganti kapan saja.</p><div class="jbt">` + [...K.JABATAN].reverse().map(j => `<button type="button" class="who jb" data-jabat="${j.id}" aria-pressed="${j.id === skr.id}"><span class="fc">${K.face(j.muka || K.PEOPLE[0])}</span><span class="tx"><b>${j.n}</b><span>${j.t}</span><span class="ft">TNI AD ${j.ad}×, TNI AU ${j.au}×, upah ×${j.pay.toLocaleString('id-ID')}</span></span><span class="hg${V.punya.includes(j.id) ? '' : V.cash >= j.h ? ' bisa' : ' mahal'}">${cap(j)}</span></button>`).join('') + `</div>`; },
  klikJabatan(d) { const G = this.G, V = G.save; if (!d.jabat) return false; const j = K.JABATAN.find(q => q.id === d.jabat); if (!j || j.id === V.jabatan) return true; if (!V.punya.includes(j.id)) { if (V.cash < j.h) { this.toast('Uangmu kurang ' + rp(j.h - V.cash) + '.'); return true; } V.cash = Math.round((V.cash - j.h) * 10) / 10; V.punya.push(j.id); G.snd.win(); this.toast(j.id === 'presiden' ? 'Selamat, sekarang kamu Presiden!' : 'Selamat, sekarang kamu ' + j.n + '!'); } const k0 = V.peran.j; V.jabatan = j.id; K.pasJabatan(V); G.store(); if (k0 === 'heli' && V.peran.j !== 'heli') G.load(); else { G.park(); G.C.cut = 1; this.menu(); } return true; } });
}
