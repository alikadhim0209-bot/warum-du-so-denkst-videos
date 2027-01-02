// node werkzeug/kamera31.js KURZ roh|jetzt [quer]  -> JSON {dauer, E:[[S|P,...]]} Kamerawege ohne Rendern (Quellen: arbeit/KURZ/src)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'); const [, , K, art, quer] = process.argv, W = path.join(__dirname, '../arbeit', K, 'src');
const M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const s = http.createServer((r, a) => { const p = path.join(W, decodeURIComponent(r.url.split('?')[0])); if (!p.startsWith(W) || !fs.existsSync(p)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'Content-Type': M[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(a); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'] });
  const url = `http://127.0.0.1:${s.address().port}/protokoll.html?scene=${K}${art === 'roh' ? '&roh=1' : ''}${quer ? '&quer=1' : ''}`, auf = async () => { const p = await b.newPage(); p.on('pageerror', (e) => { console.error('ERR', e.message); process.exit(1); }); await p.goto(url); await p.waitForFunction(() => window.pageReady, null, { timeout: 120000 }); return p; };
  const p = await auf(), dauer = await p.evaluate(() => window.dur), n = 3, d = Math.ceil(dauer * 30 / n) / 30, S = [p, await auf(), await auf()];
  const R = await Promise.all(S.map((q, i) => q.evaluate(([v, e]) => window.wege(v, e), [i ? i * d - 1 / 30 : 0, Math.min(dauer, (i + 1) * d)])));
  console.log(JSON.stringify({ dauer, E: R.flatMap((r, i) => (i ? r.slice(1) : r)) })); await b.close(); process.exit(0);
});
