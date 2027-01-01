// Plays the game in a browser and checks each thing a player can do.
// Run: node konvoi/test.js [folder of the npm package three@0.160.1] (needs Playwright; without the folder, three.js comes from the CDN)
// ONLY='strobe|horn' runs just the tests whose name matches
const { chromium } = require('playwright');
const assert = require('assert'), fs = require('fs'), http = require('http'), path = require('path');
const THREE_DIR = process.argv[2], TYPES = { '.html': 'text/html', '.js': 'text/javascript' };
const server = http.createServer((q, r) => { const f = path.join(__dirname, path.normalize(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(__dirname + path.sep) || !fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'text/plain' }).end(fs.readFileSync(f)); });
/* a saved game from the first version, with the old car names, the old strobe and an English setting: it must still open */
const OLD = { v: 1, lang: 1, lv: 7, at: 4, stars: { 0: 3 }, cash: 50, own: ['suv', 'van'], lamps: [], lamp: 'kk', pat: 2, q: 0, fired: 0, trips: 9, slots: [{ car: 'suv', paint: 0, who: 'wiryo' }, { car: 'mpv', paint: 4, who: 'melati' }, null, null], t: 5 };
const RICH = { v: 2, lv: 10, at: 4, stars: { 0: 3 }, cash: 140, own: ['lc300'], q: 0, fired: 0, trips: 9, slots: [{ car: 'lc300', paint: 0, who: 'wiryo' }, { car: 'reborn', paint: 0, who: 'melati' }, null, null], t: 5 };

(async () => {
  await new Promise(r => server.listen(0, r)); const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async ({ save, cloud, vp = { width: 900, height: 560 }, lang = 'id-ID', hang } = {}) => {
    const x = await browser.newContext({ viewport: vp, locale: lang }), errors = [];
    if (THREE_DIR) await x.route('https://cdn.jsdelivr.net/npm/three@0.160.1/**', r => r.fulfill({ path: path.join(THREE_DIR, new URL(r.request().url()).pathname.split('three@0.160.1/')[1]), contentType: 'text/javascript' }));
    await x.route('https://fonts.g*/**', r => r.abort());
    const p = await x.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await p.addInitScript(([s, c, h]) => { if (s && !sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem('iring-iringan', JSON.stringify(s)); } if (c !== undefined) { window.__cloud = c; window.__sets = 0; const doc = { get: async () => { if (h) await new Promise(r => { window.__answer = r; }); return { exists: !!window.__cloud, data: () => Object.freeze(window.__cloud), metadata: { fromCache: false } }; }, set: async d => { window.__sets++; window.__cloud = d; } }; window.claude = { use: async n => n === 'db' ? { collection: k => ({ doc: i => { window.__path = k + '/' + i; return doc; } }) } : n === 'user' ? { id: async () => 'u1' } : null }; } }, [save, cloud, hang]);
    await p.goto(url); await p.waitForFunction('window.game && game.st === "menu"', null, { timeout: 60000 });
    /* from here the test turns the clock itself, and only draws when asked */
    p.hold = () => p.evaluate(() => { const V = game.V, draw = V.render; game.manual = true; V.render = (...a) => { if (game.show) draw(...a); }; });
    p.run = (sec, until = 'false') => p.evaluate(([s, u]) => { const f = new Function('return ' + u); for (let i = 0; i < s * 30 && !f(); i++) game.tick(1 / 30); game.show = true; game.tick(1 / 60); game.show = false; }, [sec, until]);
    p.done = async name => { assert.deepStrictEqual(errors, [], name); console.log('ok  ' + name); await x.close(); }; return p;
  };
  const txt = (p, s) => p.locator(s).innerText(), G = (p, s) => p.evaluate(s);

  const tests = {
    async 'a new driver starts with one job, and real keys drive the car'() {
      const p = await open(); assert.equal(await p.locator('.job').count(), 10); assert.equal(await p.locator('.job:enabled').count(), 1); await p.click('#go'); await p.keyboard.down('KeyW'); await p.waitForFunction('game.S.P.v > 2', null, { timeout: 30000 }); await p.keyboard.press('Digit1'); await p.keyboard.press('KeyF'); await p.keyboard.up('KeyW');
      assert.equal(await G(p, 'game.S.siren'), 'wail'); assert.equal(await G(p, 'game.S.strobe'), true); await p.keyboard.press('KeyP'); assert(await p.isVisible('#pause')); const s = await G(p, 'game.S.t'); await p.waitForTimeout(300); assert.equal(await G(p, 'game.S.t'), s); await p.click('[data-p=go]'); await p.waitForFunction(t => game.S.t > t, s); await p.done('a new driver starts with one job, and real keys drive the car');
    },
    async 'cars, passengers and any colour can be chosen, and are remembered'() {
      const p = await open({ save: RICH }); await p.hold(); await p.click('#tab-konvoi'); await p.click('[data-slot="1"]'); await p.click('[data-who=wiryo]'); assert.deepEqual(await G(p, 'game.save.slots.map(s => s && s.who)'), [null, 'wiryo', null, null]); await p.click('[data-car=sclass]'); assert.equal(await G(p, 'game.save.cash'), 140); assert.match(await txt(p, '#toast'), /kurang/);
      await p.click('[data-car=bus]'); assert.equal(await G(p, 'game.save.cash'), 50); assert.equal(await G(p, 'game.S.cars[1].kind'), 'bus'); await p.click('[data-car=reborn]'); await p.click('[data-paint="4"]'); assert.equal(await G(p, 'game.save.slots[1].paint'), 4); await p.fill('#cat', '#ff66cc'); assert.equal(await G(p, 'game.save.slots[1].paint'), '#ff66cc'); assert.deepEqual(await G(p, 'game.S.cars[1].col'), await G(p, 'K.hex("#ff66cc")')); await p.click('[data-who=wiryo]'); assert(await p.isDisabled('#go'), 'needs a passenger'); await p.click('[data-who=wiryo]');
      await p.reload(); await p.waitForFunction('window.game && game.st === "menu"', null, { timeout: 60000 }); assert.deepEqual(await G(p, '[game.save.slots[1].car, game.save.slots[1].paint, game.save.slots[1].who]'), ['reborn', '#ff66cc', 'wiryo']); await p.done('cars, passengers and any colour can be chosen, and are remembered');
    },
    async 'the player can build a strobe'() {
      const p = await open({ save: RICH }); await p.hold(); await p.click('#tab-strobo'); await p.click('[data-racik="3"]'); await p.click('[data-ca="#a030ff"]'); await p.fill('#laincb', '#123456'); await p.click('[data-at=spion]'); await p.click('[data-at=atap]'); await p.click('[data-pola="6"]'); await p.click('[data-pa="3"]'); await p.fill('#sp', '5'); await p.check('#hl');
      const want = { a: '#a030ff', b: '#123456', pa: 9, pb: 256, sp: 5, at: ['bumper', 'spion', 'belakang'], hl: 1 }; assert.deepEqual(await G(p, 'game.save.strobo'), want); assert.deepEqual(await G(p, 'JSON.parse(localStorage["iring-iringan"]).strobo'), want); await p.run(.5); assert(await G(p, 'Object.keys(game.F.t).includes("kit|lc300|bumper,spion,belakang")'), 'the lamps sit on the car'); const seen = await G(p, '(() => { const s = new Set(); for (let i = 0; i < 90; i++) { game.tick(1 / 60); s.add(K.U.uOn.value.x + 2 * K.U.uOn.value.y); } return [...s].sort(); })()'); assert.deepEqual(seen, [0, 1, 2]); await p.done('the player can build a strobe');
    },
    async 'tot tot and the horn never sound together'() {
      const p = await open({ save: RICH }); await p.hold(); await p.click('#go'); await G(p, 'window.tots = 0; game.snd.tot = () => window.tots++'); await p.keyboard.down('KeyK'); await p.run(.4); assert(await G(p, 'game.S.klak > 0 && game.S.horn <= 0')); await p.keyboard.press('KeyH'); await p.run(.2); assert.equal(await G(p, 'tots'), 0); await p.keyboard.up('KeyK'); await p.run(.5); assert(await G(p, 'game.S.klak <= 0')); await p.keyboard.press('KeyH'); await p.keyboard.down('KeyK'); await p.run(.2); assert.deepEqual(await G(p, '[tots, game.S.horn > 0, game.S.klak <= 0]'), [1, true, true]); await p.run(.5); assert(await G(p, 'game.S.klak > 0 && game.S.horn <= 0')); await p.keyboard.up('KeyK'); await p.done('tot tot and the horn never sound together');
    },
    async 'an old save opens with the new cars, and everything is in Indonesian'() {
      const p = await open({ save: OLD, lang: 'en-GB' }); await p.hold(); const o = await G(p, 'game.save'); assert.deepEqual(o.own, ['brio', 'reborn', 'lc300', 'alphard']); assert.deepEqual(o.slots.slice(0, 2), [{ car: 'lc300', paint: 0, who: 'wiryo' }, { car: 'reborn', paint: 4, who: 'melati' }]); assert.deepEqual([o.lv, o.cash, o.strobo.a, o.strobo.b, o.lang], [7, 50, '#ff9a10', '#ff9a10', undefined]); assert.equal(await p.locator('#langb').count(), 0);
      let all = ''; for (const t of ['tugas', 'konvoi', 'strobo']) { await p.click('#tab-' + t); all += await txt(p, '#menu'); } await p.click('#go'); await p.run(.3); all += await txt(p, '#hud'); await p.keyboard.press('KeyP'); all += await txt(p, '#pause'); const en = all.match(/\b(the|your|drive|horn|speed|passenger|buy|owned|settings|language|pattern|colou?r|pause|time|you)\b/gi); assert.equal(en, null); await p.done('an old save opens with the new cars, and everything is in Indonesian');
    },
    async 'arriving pays, gives stars and opens the next job'() {
      const p = await open(); await p.hold(); await G(p, 'game.pilot = {}'); await p.click('#go'); await p.run(240, 'game.st === "over"'); assert.match(await txt(p, '#letter'), /Laporan perjalanan/i); const [s, lv, cash] = await G(p, '[game.save.stars[0], game.save.lv, game.save.cash]'); assert(s >= 1 && lv === 2 && cash > 4, [s, lv, cash].join()); await p.click('[data-act=next]'); await p.waitForFunction('game.st === "menu"'); assert.equal(await G(p, 'game.save.at'), 1); assert(await p.isEnabled('#go')); await p.done('arriving pays, gives stars and opens the next job');
    },
    async 'driving into the canal gets you fired'() {
      const p = await open({ save: RICH }); await p.hold(); await p.click('#go'); await G(p, '{ const S = game.S, P = S.P, o = S.R.pos(1800, -10, {}); Object.assign(P, { x: o.x, y: o.y, z: o.z, h: o.h + .6, s: 1800, d: -10, v: 20, g: o.y }); game.input = () => ({ steer: .5, gas: 1, brake: 0 }); }'); await p.run(20, 'game.st === "over"'); assert.equal(await G(p, 'game.S.over.why'), 'air'); assert.match(await txt(p, '#letter'), /DIPECAT[\s\S]*masuk ke air/); assert.equal(await G(p, 'game.save.cash'), 112); assert.equal(await G(p, 'game.save.lv'), 10); await p.click('[data-act=again]'); assert.equal(await G(p, 'game.st'), 'drive'); await p.done('driving into the canal gets you fired');
    },
    async 'a furious passenger or a furious public gets you fired'() {
      const p = await open({ save: RICH, lang: 'en-GB' }); await p.hold(); for (const [set, why, say] of [['game.S.cars[0].ang = 99; game.S.P.v = 20; game.input = () => ({ steer: 0, gas: 0, brake: 1 })', 'marah', /kehabisan kesabaran/], ['delete game.input; game.S.pub = 99.9; game.S.siren = "wail"', 'viral', /viral/]]) { await p.click(why === 'marah' ? '#go' : '[data-act=again]'); await p.run(2); await G(p, set); await p.run(25, 'game.st === "over"'); assert.equal(await G(p, 'game.S.over && game.S.over.why'), why); assert.match(await txt(p, '#letter'), say); } await p.done('a furious passenger or a furious public gets you fired');
    },
    async 'saved progress survives a second device'() {
      const p = await open({ cloud: { ...RICH, lv: 6, cash: 77 }, hang: true }); await p.waitForFunction('window.__answer'); await G(p, 'game.store()'); await p.waitForTimeout(1000); assert.equal(await G(p, '__sets'), 0, 'must not write before reading'); await G(p, '__answer()'); await p.waitForFunction('game.cloud && game.st === "menu"'); assert.deepEqual(await G(p, '[game.save.lv, game.save.cash, __path]'), [6, 77, 'data/users/u1/save']); await p.click('#tab-strobo'); await p.click('[data-ca="#10e8ff"]'); await p.waitForFunction('__cloud.strobo.a === "#10e8ff" && __cloud.lv === 6'); await p.done('saved progress survives a second device');
    },
    async 'broken saves are ignored'() { const p = await open({ save: { lv: 'x', at: 99, cash: null, own: 3, slots: [{ car: 'nope' }, { car: 'reborn', who: '<b>', paint: 'red;' }], strobo: { a: 'x', at: ['<i>'], sp: 99, pa: {} }, stars: { 0: 'z' } } }); assert.deepEqual(await G(p, '[game.save.lv, game.save.at, game.save.cash, game.save.slots[0].car, game.save.slots[1].paint, game.save.strobo.a, game.save.strobo.at.length, game.save.strobo.sp]'), [1, 0, 4, 'reborn', 0, '#1a50ff', 3, 5]); await p.done('broken saves are ignored'); },
  };
  const names = Object.keys(tests), only = process.env.ONLY; let bad = 0; const work = async () => { while (names.length) { const n = names.shift(); if (only && !new RegExp(only).test(n)) continue; try { await tests[n](); } catch (e) { bad++; console.log('FAIL ' + n + '\n' + e.stack.slice(0, 900)); } } };
  await Promise.all([work(), work()]); await browser.close(); server.close(); process.exitCode = bad ? 1 : 0;
})();
