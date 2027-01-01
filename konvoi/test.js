// Plays the game in a browser and checks each thing a player can do.
// Run: node konvoi/test.js [folder of the npm package three@0.160.1] (needs Playwright; without the folder, three.js comes from the CDN)
const { chromium } = require('playwright');
const assert = require('assert'), fs = require('fs'), http = require('http'), path = require('path');
const THREE_DIR = process.argv[2], TYPES = { '.html': 'text/html', '.js': 'text/javascript' };
const server = http.createServer((q, r) => { const f = path.join(__dirname, path.normalize(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(__dirname + path.sep) || !fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'text/plain' }).end(fs.readFileSync(f)); });
const RICH = { v: 1, lang: 0, lv: 10, at: 4, stars: { 0: 3 }, cash: 140, own: ['suv'], lamps: [], lamp: 'bb', pat: 1, q: 0, fired: 0, trips: 9, slots: [{ car: 'suv', paint: 0, who: 'wiryo' }, { car: 'mpv', paint: 0, who: 'melati' }, null, null], t: 5 };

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
    async 'cars, passengers and strobes can be chosen and bought'() {
      const p = await open({ save: RICH }); await p.hold(); await p.click('#tab-konvoi'); await p.click('[data-slot="1"]'); await p.click('[data-who=wiryo]'); assert.deepEqual(await G(p, 'game.save.slots.map(s => s && s.who)'), [null, 'wiryo', null, null]); await p.click('[data-car=sedan]'); assert.equal(await G(p, 'game.save.cash'), 140); assert.match(await txt(p, '#toast'), /kurang/);
      await p.click('[data-car=bus]'); assert.equal(await G(p, 'game.save.cash'), 50); assert.equal(await G(p, 'game.save.slots[1].car'), 'bus'); assert.equal(await G(p, 'game.S.cars[1].kind'), 'bus'); await p.click('[data-paint="4"]'); assert.equal(await G(p, 'game.save.slots[1].paint'), 4); await p.click('[data-who=wiryo]'); assert(await p.isDisabled('#go'), 'needs a passenger'); await p.click('[data-who=wiryo]'); await p.click('#tab-strobo'); await p.click('[data-lamp=kk]'); await p.click('[data-pat="2"]'); assert.equal(await G(p, 'game.save.lamp'), 'kk'); await p.click('#langb'); assert.equal(await txt(p, '#go'), 'Drive'); await p.reload(); await p.waitForFunction('window.game && game.st === "menu"', null, { timeout: 60000 }); assert.equal(await G(p, 'game.save.slots[1].car + game.save.lamp + game.save.lang'), 'buskk1'); await p.done('cars, passengers and strobes can be chosen and bought');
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
      const p = await open({ cloud: { ...RICH, lv: 6, cash: 77 }, hang: true }); await p.waitForFunction('window.__answer'); await G(p, 'game.store()'); await p.waitForTimeout(1000); assert.equal(await G(p, '__sets'), 0, 'must not write before reading'); await G(p, '__answer()'); await p.waitForFunction('game.cloud && game.st === "menu"'); assert.deepEqual(await G(p, '[game.save.lv, game.save.cash, __path]'), [6, 77, 'data/users/u1/save']); await p.click('#tab-strobo'); await p.click('[data-pat="3"]'); await p.waitForFunction('__cloud.pat === 3 && __cloud.lv === 6'); await p.done('saved progress survives a second device');
    },
    async 'broken saves are ignored'() { const p = await open({ save: { lv: 'x', at: 99, cash: null, own: 3, slots: [{ car: 'nope' }, { car: 'mpv', who: '<b>' }], stars: { 0: 'z' } } }); assert.deepEqual(await G(p, '[game.save.lv, game.save.at, game.save.cash, game.save.slots[0].car]'), [1, 0, 4, 'mpv']); await p.done('broken saves are ignored'); },
  };
  const names = Object.keys(tests), only = process.env.ONLY; let bad = 0; const work = async () => { while (names.length) { const n = names.shift(); if (only && !n.includes(only)) continue; try { await tests[n](); } catch (e) { bad++; console.log('FAIL ' + n + '\n' + e.stack.slice(0, 900)); } } };
  await Promise.all([work(), work()]); await browser.close(); server.close(); process.exitCode = bad ? 1 : 0;
})();
