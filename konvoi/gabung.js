// Joins the page, its scripts, pictures and sounds into one HTML file, so that it also opens on phones that cannot load a page of many files.
// Run: node konvoi/gabung.js out/index.html   (the result is a build: edit the files in js/, never the joined page)
const fs = require('fs'), path = require('path');
const baca = f => fs.readFileSync(path.join(__dirname, f));
exports.gabung = () => {
  let n = 0; const suara = fs.readdirSync(path.join(__dirname, 'suara')).filter(f => f.endsWith('.mp3')).sort();
  const html = baca('index.html').toString().replace(/<script src="(js\/[\w.]+)"><\/script>/g, (_, f) => { n++; return `<script>/* ${f} */\n${baca(f).toString().replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')}\n</script>`; });
  const di = html.indexOf('<script>/* js/'), gambar = fs.readdirSync(path.join(__dirname, 'gambar')).filter(f => f.endsWith('.webp')).map(f => `<script type="text/plain" id="gambar-${path.parse(f).name}">${baca('gambar/' + f).toString('base64')}</script>\n`).join(''), rekam = suara.map(f => `<script type="text/plain" id="suara-${path.parse(f).name}">${baca('suara/' + f).toString('base64')}</script>\n`).join('');
  if (n !== fs.readdirSync(path.join(__dirname, 'js')).length || /<script src="(?!https:)/.test(html)) throw new Error('a script in js/ is not on the page, or the page asks for a file that is not in js/'); return html.slice(0, di) + gambar + rekam + html.slice(di);
};
if (require.main === module) { const out = process.argv[2]; if (!out) { console.error('give the file to write, outside the repository'); process.exit(1); } fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, exports.gabung()); console.log(out, (fs.statSync(out).size / 1e6).toFixed(1) + ' MB'); }
