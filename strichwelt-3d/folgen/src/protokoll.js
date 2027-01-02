// node protokoll.js <folge> [von] [bis] [schritt]  -> JSON-Zeilen der Kameradaten (ohne Rendern)
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const [, , name, a0, b0, d0] = process.argv, M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
  const s = http.createServer((r, a) => { const p = path.join(__dirname, decodeURIComponent(r.url.split('?')[0])); if (!p.startsWith(__dirname) || !fs.existsSync(p)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'Content-Type': M[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(a); }).listen(0, '127.0.0.1', async () => {
    const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'] }), p = await b.newPage();
    p.on('pageerror', (e) => { console.error('ERR', e.stack?.split('\n').slice(0, 4).join(' | ')); process.exit(1); });
    await p.goto(`http://127.0.0.1:${s.address().port}/protokoll.html?scene=${name}&${process.env.Q || ''}`); await p.waitForFunction(() => window.pageReady, null, { timeout: 120000 });
    const dur = await p.evaluate(() => window.dur), d = +d0 || 1 / 15, von = +a0 || 0, bis = Math.min(+b0 || dur, dur);
    const LT = process.env.ZEITEN ? process.env.ZEITEN.split(',').map(Number) : null, zahl = LT ? LT.length : Math.ceil((bis - von) / d - 1e-6);
    for (let i = 0; i < zahl; i += 30) { const T = LT ? LT.slice(i, i + 30) : Array.from({ length: 30 }, (_, k) => von + (i + k) * d).filter((t) => t < bis - 1e-6); const Z = await p.evaluate((T) => T.map((t) => { try { return [t, ...window.mess(t)]; } catch (e) { return [t, 'ERR', e.message]; } }), T); for (const z of Z) console.log(JSON.stringify(z)); }
    await b.close(); s.close(); process.exit(0);
  });
})();
