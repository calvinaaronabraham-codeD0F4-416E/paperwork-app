// Opens the page in a browser with stand-ins for Claude, the database and downloads, and checks each flow.
// Run: node paperwork/test.js [folder with pdf.min.js and pdf.worker.min.js 3.11.174] (needs Playwright)
const { chromium } = require('playwright');
const assert = require('assert');
const fs = require('fs'), os = require('os'), path = require('path');
const S = fs.mkdtempSync(path.join(os.tmpdir(), 'paperwork-')) + path.sep; // screenshots go here
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const PDF = process.argv[2];

function stub(mode) {
  window.__calls = []; window.__saved = [];
  const iso = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const wait = (ms, sig) => new Promise((r, j) => { const t = setTimeout(r, ms); sig?.addEventListener('abort', () => { clearTimeout(t); j({ code: 'cancelled' }); }); });
  const sample = Object.assign(async (p, o) => { window.__calls.push({ p, n: 0 }); await wait(60, o.signal); o.onText?.({ text: 'You could', delta: '' }); await wait(60, o.signal); return { text: 'You could be charged a late fee.', truncated: false }; }, {
    limits: async () => ({ images: { maxCount: 3, maxInputBytes: 2e7, mediaTypes: ['image/jpeg', 'image/png'] } }),
    json: async (p, o) => {
      window.__calls.push({ p, n: o.images?.length || 0, types: (o.images || []).map(b => b.type) });
      await wait(mode === 'slow' ? 20000 : 120, o.signal);
      if (mode === 'rate') throw { code: 'rate_limited' };
      if (mode === 'bad') return [1, 2];
      if (p.includes('"meaning"')) return { reply: 'Dear Sir,\nI need more time.\n[your name]', meaning: '' };
      return { title: 'Council tax <b>bill</b>', from: 'Town Council', kind: 'constructor', language: 'English', summary: 'You owe <img src=x onerror=window.__xss=1> money.',
        tasks: [{ text: 'Appeal, if you disagree; or not', due: iso(12), worked: true, quote: 'within 14 days' }, { text: 'Pay the first part', due: iso(2), worked: false, quote: 'by  Friday' }, { text: 'Late thing', due: iso(-3), quote: 'words not in there' }, { text: 'Fake date', due: '2027-02-31', quote: '' }],
        facts: [{ label: 'Amount', value: 120 }, { label: '', value: 'x' }], warnings: ['A fee of 10'], unsure: null, help: '', suspicious: false, text: o.images ? 'Pay by Friday. Appeal within 14 days.' : '' };
    } });
  const read = () => JSON.parse(localStorage.getItem('__db') || '{}'); let cb = null;
  const snap = () => cb?.({ docs: Object.entries(read()).map(([id, d]) => ({ id, exists: true, data: () => Object.freeze(d) })), metadata: { fromCache: false } });
  const write = (id, d) => { const a = read(); d ? a[id] = JSON.parse(JSON.stringify(d)) : delete a[id]; localStorage.setItem('__db', JSON.stringify(a)); snap(); };
  const db = { collection: c => { window.__col = c; return { onSnapshot: f => { cb = f; setTimeout(snap, 50); }, doc: id => ({ set: async d => { if (mode === 'nosave') throw { code: 'unavailable' }; write(id, d); }, delete: async () => write(id) }) }; } };
  const caps = { sample, db: mode === 'nodb' ? null : db, user: { id: async () => 'u_abc' }, downloads: { save: async f => { window.__saved.push(f); return { status: 'saved' }; } } };
  window.claude = { use: async n => mode === 'none' ? null : caps[n] ?? null };
}

(async () => {
  const b = await chromium.launch(), errs = [], ok = m => console.log('ok  ' + m);
  const open = async (mode, w = 1280, h = 900, scheme = 'light') => {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, locale: 'en-US' }), p = await c.newPage(); p.setDefaultTimeout(5000);
    p.on('pageerror', e => errs.push(mode + ': ' + e.message));
    await p.route('https://app.test/**', r => r.fulfill({ contentType: 'text/html', body: html }));
    if (PDF) await p.route('**/pdf.js/3.11.174/*', r => r.fulfill({ contentType: 'text/javascript', path: path.join(PDF, path.basename(r.request().url())) }));
    await p.addInitScript(stub, mode); await p.goto('https://app.test/'); await p.waitForTimeout(400); return p;
  };
  const readText = async (p, t = 'Pay by Friday. You may appeal within 14 days.') => { if (await p.isHidden('#pastebox')) await p.click('#pastebtn'); await p.fill('#paste', t); await p.click('#go'); };
  const flows = {
    async main() {
      const p = await open('ok'); await p.screenshot({ path: S + 'empty.png', fullPage: true });
      await p.click('#go'); assert.match(await p.textContent('#formerr'), /Add a photo/);
      await readText(p); await p.waitForSelector('#title'); await p.screenshot({ path: S + 'letter.png', fullPage: true });
      assert.equal(await p.textContent('#title'), 'Council tax <b>bill</b>'); assert.equal(await p.evaluate(() => window.__xss), undefined);
      assert.deepEqual(await p.$$eval('#letter .due h3', e => e.map(x => x.textContent)), ['Late thing', 'Pay the first part', 'Appeal, if you disagree; or not', 'Fake date']);
      assert.equal(await p.locator('#letter .none').count(), 1); assert.deepEqual(await p.$$eval('mark', e => e.map(x => x.textContent)), ['by Friday', 'within 14 days']);
      assert.deepEqual(await p.$$eval('.chk', e => e.map(x => x.textContent.slice(0, 11))), ['Those words', 'This date w']); ok('reads text, orders tasks, rejects a fake date, marks quotes, warns on unmatched ones');
      assert.equal(await p.evaluate(() => window.__col), 'data/users/u_abc');
      await p.click('text=Calendar file >> nth=0'); await p.waitForFunction(() => window.__saved.length); const f = await p.evaluate(() => window.__saved[0]);
      assert.match(f.data, /BEGIN:VCALENDAR\r\n[\s\S]*SUMMARY:Late thing\r\n[\s\S]*END:VCALENDAR\r\n$/); ok('calendar file');
      await p.click('#edit-3'); await p.fill('#date-3', '2027-03-01'); await p.click('text=Save date'); assert.equal(await p.locator('#letter .none').count(), 0);
      await p.click('#rgo'); await p.waitForSelector('#rtext'); await p.fill('#rtext', 'My edited reply'); await p.fill('#qtext', 'What if I do nothing?'); await p.click('#qgo'); await p.waitForSelector('.qa'); assert.equal(await p.inputValue('#qtext'), '');
      await p.check('#letter .tick input >> nth=0'); await p.reload(); await p.waitForSelector('#rtext');
      assert.equal(await p.inputValue('#rtext'), 'My edited reply'); assert.equal(await p.locator('.qa h3').count(), 1); assert.ok(await p.isChecked('#letter .tick input >> nth=0')); ok('date edit, reply, question and ticks survive a reload');
      await p.click('#back'); await p.waitForSelector('#list li'); assert.equal(await p.locator('#duebox .due li').count(), 3); await p.screenshot({ path: S + 'home.png', fullPage: true });
      await p.click('#calall'); await p.waitForFunction(() => window.__saved.length); const all = await p.evaluate(() => window.__saved[0].data);
      assert.equal(all.match(/BEGIN:VEVENT/g).length, 3); assert.ok(all.includes('SUMMARY:Appeal\\, if you disagree\\; or not')); assert.ok(all.split('\r\n').every(l => Buffer.byteLength(l) <= 75));
      await p.click('#list button'); await p.click('#finish'); await p.click('#back'); await p.waitForFunction(() => !document.querySelector('#home').hidden); assert.equal(await p.locator('#list li').count(), 0); await p.check('#fin'); assert.equal(await p.locator('#list li').count(), 1);
      await p.click('#list button'); await p.click('#del'); await p.click('#del'); await p.waitForSelector('#home:not([hidden])'); await p.reload(); await p.waitForTimeout(400); assert.equal(await p.locator('#list li').count(), 0); ok('finish, show finished and delete');
      await p.click('#seeex'); await p.waitForSelector('#title'); assert.equal(await p.locator('mark').count(), 2); assert.equal(await p.locator('.chk').count(), 1); assert.equal(await p.locator('#del').count(), 0); await p.goBack(); await p.waitForSelector('#home:not([hidden])'); ok('example letter and back button');
    },
    async photosAndPdfs() {
      const p = await open('ok'), t = await b.newPage(); await t.setContent('<h1>Water bill</h1>' + '<p>Please pay the full amount of 64 dollars before the end of the month.</p>'.repeat(4)); const pdf = await t.pdf(), png = await t.screenshot();
      await t.setContent('<img style="width:600px" src="data:image/png;base64,' + png.toString('base64') + '">'); await t.waitForTimeout(150); const scan = await t.pdf(); await t.close();
      await p.setInputFiles('#file', [{ name: 'a.png', mimeType: 'image/png', buffer: png }, { name: 'n.txt', mimeType: 'text/plain', buffer: Buffer.from('x') }]); assert.match(await p.textContent('#formerr'), /file type/);
      await p.click('#go'); await p.waitForSelector('#title'); assert.equal((await p.evaluate(() => window.__calls.at(-1))).n, 1); await p.click('#back'); ok('photo');
      if (!PDF) return console.log('--  PDF checks skipped: no library folder given');
      await p.setInputFiles('#file', { name: 'bill.pdf', mimeType: 'application/pdf', buffer: pdf }); await p.waitForSelector('#pages span'); await p.click('#go'); await p.waitForSelector('#title');
      let c = await p.evaluate(() => window.__calls.at(-1)); assert.equal(c.n, 0); assert.match(c.p, /full amount of 64 dollars/); await p.click('#back'); ok('PDF with text');
      await p.setInputFiles('#file', { name: 'scan.pdf', mimeType: 'application/pdf', buffer: scan }); await p.waitForSelector('#pages img'); await p.click('#go'); await p.waitForSelector('#title');
      c = await p.evaluate(() => window.__calls.at(-1)); assert.deepEqual(c.types, ['image/jpeg']); await p.click('#back'); ok('scanned PDF');
      await p.setInputFiles('#file', { name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from('nope') }); await p.waitForSelector('#formerr:not([hidden])'); assert.match(await p.textContent('#formerr'), /couldn’t be opened/); ok('broken PDF');
    },
    async errors() {
      await Promise.all([['rate', /Too many/], ['bad', /incomplete/], ['none', /signed in/]].map(async ([m, r]) => { const p = await open(m); await readText(p); await p.waitForSelector('#formerr:not([hidden])'); assert.match(await p.textContent('#formerr'), r); assert.notEqual(await p.inputValue('#paste'), ''); }));
      const s = await open('slow'); await readText(s); await s.click('#stop'); await s.waitForSelector('#work', { state: 'hidden' }); assert.ok(await s.isHidden('#formerr'));
      const n = await open('nodb'); await readText(n); await n.waitForSelector('#title'); await n.click('#back'); await n.waitForSelector('#list li'); assert.match(await n.textContent('#savenote'), /disappear/); assert.equal(await n.locator('#list li').count(), 1);
      const f = await open('nosave'); await readText(f); await f.waitForSelector('#title'); await f.click('#back'); await f.waitForSelector('#list li'); assert.match(await f.textContent('#savenote'), /isn’t saved/); assert.equal(await f.locator('#list li').count(), 1); ok('limits, bad answers, stop, no storage and failed saves are all explained');
    },
    async sizes() {
      await Promise.all([[360, 'light'], [390, 'dark'], [720, 'light'], [1280, 'dark']].map(async ([w, s]) => { const p = await open('ok', w, 844, s); const o = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.equal(await o(), 0); await p.click('#seeex'); await p.waitForSelector('#title'); assert.equal(await o(), 0, 'letter at ' + w); await p.screenshot({ path: S + 'ex' + w + '.png', fullPage: true }); })); ok('no sideways scroll at 360, 390, 720 and 1280');
    } };
  const res = await Promise.allSettled(Object.entries(flows).map(async ([n, f]) => { try { await f(); } catch (e) { console.log('FAIL ' + n + ': ' + e.message.slice(0, 600)); throw e; } }));
  if (errs.length) console.log('page errors', errs);
  console.log('screenshots in ' + S); await b.close(); process.exit(errs.length || res.some(r => r.status === 'rejected') ? 1 : 0);
})();
