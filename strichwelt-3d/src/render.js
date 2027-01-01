// node render.js <szene> <ausgabeordner> [start] [ende]   |  TIMES=1,2.5 -> Testbilder
const { chromium } = require('playwright');
const http = require('http'),
  fs = require('fs'),
  path = require('path');
(async () => {
  const [, , scene, out, a0, b0] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
  const s = http
    .createServer((r, a) => {
      const p = path.join(__dirname, decodeURIComponent(r.url.split('?')[0]));
      if (!p.startsWith(__dirname) || !fs.existsSync(p)) {
        a.writeHead(404);
        return a.end();
      }
      a.writeHead(200, { 'Content-Type': M[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(a);
    })
    .listen(0, '127.0.0.1', async () => {
      const b = await chromium.launch({
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'],
      });
      const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
      p.on('console', (m) => {
        if (!/GL Driver/.test(m.text())) console.log(m.text());
      });
      let bereit = false;
      p.on('pageerror', (e) => {
        console.log('ERR', e.message);
        if (!bereit) process.exit(1); // Ladefehler: nicht auf die Seite warten
      });
      await p.goto(`http://127.0.0.1:${s.address().port}/page.html?scene=${scene}&w=${process.env.W || 1080}`);
      await p.waitForFunction(() => window.pageReady, null, { timeout: 180000 });
      bereit = true;
      const T = process.env.TIMES,
        N = Math.round((await p.evaluate(() => window.dur)) * 30);
      const L = T ? T.split(',').map(Number) : Array.from({ length: (+b0 || N) - (+a0 || 0) }, (_, i) => ((+a0 || 0) + i) / 30);
      const t0 = Date.now();
      let vor = -9;
    for (const t of L) {
      // Vorlauf: Koepfe und Blicke haengen am Bild davor, sonst zuckt das erste Bild jedes Pakets
      if (Math.abs(t - vor - 1 / 30) > 1e-4) try { await p.evaluate((t) => window.frame(t), Math.max(0, t - 1 / 30)); } catch (e) {}
      vor = t;
        await p.evaluate((t) => window.frame(t), t);
        const f = T ? `t_${t}.jpg` : `f_${String(Math.round(t * 30)).padStart(5, '0')}.jpg`;
        await p.screenshot({ path: path.join(out, f), type: 'jpeg', quality: 96 });
      }
      console.log(L.length, 'Bilder', ((Date.now() - t0) / 1000).toFixed(1) + 's');
      await b.close();
      s.close();
    });
})();
