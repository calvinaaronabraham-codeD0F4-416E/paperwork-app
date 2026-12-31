// Opens the page in a browser with a stand-in for Claude and prints what it finds.
// Run: node scam-check/test.js (needs Playwright)
const { chromium } = require('playwright');
const fs = require('fs'), os = require('os'), path = require('path');
const S = fs.mkdtempSync(path.join(os.tmpdir(), 'scam-check-')) + path.sep; // screenshots go here
const url = require('url').pathToFileURL(path.join(__dirname, 'index.html')).href;
const stub = (mode) => `
window.__calls=[];
const s=Object.assign(async()=>({text:'x',truncated:false}),{
 limits:async()=>({maxPromptBytes:262144,images:{maxCount:5,maxInputBytes:2e7,mediaTypes:['image/jpeg','image/png']}}),
 json:async(p,o)=>{window.__calls.push({p,n:o.images?.length||0});
  await new Promise((r,j)=>{const t=setTimeout(r,${mode === 'slow' ? 20000 : 150});o.signal.addEventListener('abort',()=>{clearTimeout(t);j({code:'cancelled'})})});
  if('${mode}'==='rate')throw{code:'rate_limited'};
  if('${mode}'==='bad')return{verdict:'constructor'};
  return {verdict:'scam',summary:'<img src=x onerror=window.__xss=1> They want your money.',text:o.images?'WIN a prize at http://secure.paypal.com@evil.top/a now':'',flags:[{quote:"banking app won't work",why:'An excuse for the request.'},{quote:'not in the text at all',why:'Unmatched quote.'},{quote:'need to  pay a bill today',why:'Urgency.'}],steps:['Call the old number.','Do not pay.']}}});
window.claude={use:async n=>n==='sample'?s:null};`;
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const open = async (mode, w, h, scheme = 'light') => {
    const c = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, locale: 'en-GB' });
    const p = await c.newPage();
    p.on('pageerror', e => errs.push(mode + ': ' + e.message));
    if (mode !== 'none') await p.addInitScript(stub(mode));
    await p.goto(url); await p.waitForTimeout(500);
    return p;
  };
  let p = await open('ok', 1280, 900);
  await p.screenshot({ path: S + 'd1.png', fullPage: true });
  console.log('country', await p.inputValue('#land'), 'shots visible', await p.isVisible('#shotbox'));
  await p.click('#go'); console.log('empty:', await p.textContent('#formerr'));
  await p.click('#samples button >> nth=0'); await p.click('#go'); await p.waitForSelector('mark');
  console.log('marks', await p.$$eval('mark', m => m.map(x => x.textContent)), 'list', await p.$$eval('.flags li', m => m.map(x => x.innerText.replace(/\n+/g,' '))), 'xss', await p.evaluate(() => window.__xss), 'past', await p.locator('#past li').count());
  await p.click('#wipe'); console.log('past after wipe hidden', await p.isHidden('#pastbox'));
  await p.click('#clear');
  await p.setInputFiles('#file', S + 'd1.png');
  await p.click('#go'); await p.waitForSelector('.dest');
  console.log('image call', await p.evaluate(() => window.__calls.at(-1).n), 'dest', await p.$$eval('.dest', d => d.map(x => x.innerText)));
  for (const t of ['Pay now.Thanks see e.g. this. mail bob@site.com', 'www.hmrc.gov.uk.refund-claim.co.uk/x', 'bit.ly/3x', 'http://192.168.4.5/login', 'https://аpple.com/id'])
    { await p.fill('#msg', t); await p.click('#go'); await p.waitForTimeout(250); console.log(JSON.stringify(t), await p.$$eval('.dest', d => d.map(x => x.innerText.replace(/\n/g, ' | ')))); }
  await Promise.all(['rate', 'bad', 'none'].map(async m => { const p = await open(m, 720, 900); await p.fill('#msg', 'hello'); await p.click('#go'); await p.waitForTimeout(700); console.log(m, await p.textContent('#out .sum')); }));
  p = await open('slow', 720, 900); await p.fill('#msg', 'hello bit.ly/x'); await p.click('#go'); await p.waitForTimeout(300); await p.click('#out button'); await p.waitForTimeout(200); console.log('stopped ->', await p.textContent('#out .tag'));
  p = await open('ok', 720, 900); await p.screenshot({ path: S + 'm720.png' });
  p = await open('ok', 390, 844, 'dark'); await p.click('#samples button >> nth=0'); await p.click('#go'); await p.waitForSelector('mark'); await p.screenshot({ path: S + 'phone.png', fullPage: true });
  await Promise.all([360, 390, 720, 1280].map(async w => { const p = await open('ok', w, 800); console.log(w, 'overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); }));
  console.log('errors', errs, 'screenshots', S); await b.close();
})();
