// node schriften.js SRC FOLGE -> alle gemalten Texte einer Folge (ohne Rendern, ueber protokoll.html)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [, , dir0, name] = process.argv, dir = path.resolve(dir0), M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const s = http.createServer((r, a) => { const p = path.join(dir, decodeURIComponent(r.url.split('?')[0])); if (!p.startsWith(dir) || !fs.existsSync(p)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'Content-Type': M[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(a); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'] }), p = await b.newPage();
  await p.addInitScript(() => { window.schriften = {}; let t = 0; window.zeitSetzen = (x) => (t = x); const P = CanvasRenderingContext2D.prototype; for (const f of ['fillText', 'strokeText']) { const alt = P[f]; P[f] = function (s, ...r) { s = String(s); if (!(s in window.schriften)) window.schriften[s] = t; return alt.call(this, s, ...r); }; } });
  p.on('pageerror', (e) => console.error('ERR', e.message));
  await p.goto(`http://127.0.0.1:${s.address().port}/protokoll.html?scene=${name}`); await p.waitForFunction(() => window.pageReady, null, { timeout: 120000 });
  const dur = await p.evaluate(() => window.dur);
  for (let t = 0; t < dur; t += 0.5) await p.evaluate((t) => { window.zeitSetzen(t); try { window.mess(t); } catch (e) { console.error(e.message); } }, t);
  console.log(JSON.stringify(await p.evaluate(() => window.schriften))); await b.close(); s.close(); process.exit(0);
});
