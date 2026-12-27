// node render.js <folge> <ordner> [von] [bis]   |  TIMES=1,2.5 -> Testbilder t_*.jpg  |  W=540 halbe Groesse  |  Q="s=..." Zusatzparameter
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const [, , scene, out, a0, b0] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
  const s = http.createServer((r, a) => {
    const p = path.join(__dirname, decodeURIComponent(r.url.split('?')[0]));
    if (!p.startsWith(__dirname) || !fs.existsSync(p)) { a.writeHead(404); return a.end(); }
    a.writeHead(200, { 'Content-Type': M[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(a);
  }).listen(0, '127.0.0.1', async () => {
    const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'] });
    const p = await b.newPage({ viewport: /quer=1/.test(process.env.Q || '') ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 } });
    let bereit = false, fehler = 0;
    p.on('console', (m) => { if (!/GL Driver|404/.test(m.text())) console.log(m.text()); });
    p.on('pageerror', (e) => { console.log('ERR', e.stack?.split('\n').slice(0, 4).join(' | ') || e.message); if (!bereit) process.exit(1); });
    await p.goto(`http://127.0.0.1:${s.address().port}/page.html?scene=${scene}&w=${process.env.W || (/quer=1/.test(process.env.Q || '') ? 1920 : 1080)}&${process.env.Q || ''}`);
    await p.waitForFunction(() => window.pageReady, null, { timeout: 180000 });
    bereit = true;
    const T = process.env.TIMES, N = Math.round((await p.evaluate(() => window.dur)) * 30), von = +a0 || 0, bis = Math.min(+b0 || N, N);
    const L = T ? T.split(',').map(Number) : Array.from({ length: Math.max(0, bis - von) }, (_, i) => (von + i) / 30), t0 = Date.now();
    let vor = -9;
    for (const t of L) {
      // Vorlauf: Koepfe und Blicke haengen am Bild davor, sonst zuckt das erste Bild jedes Pakets
      if (Math.abs(t - vor - 1 / 30) > 1e-4) try { await p.evaluate((t) => window.frame(t), Math.max(0, t - 1 / 30)); } catch (e) {}
      vor = t;
      try { await p.evaluate((t) => window.frame(t), t); } catch (e) { console.log('ERR bei t=' + t, e.message.split('\n').slice(0, 3).join(' | ')); fehler = 1; if (T) continue; break; }
      await p.screenshot({ path: path.join(out, T ? `t_${t.toFixed(3).padStart(7, '0')}.jpg` : `f_${String(Math.round(t * 30)).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 95 });
    }
    console.log(L.length, 'Bilder', ((Date.now() - t0) / 1000).toFixed(1) + 's');
    await b.close(); s.close(); process.exit(fehler);
  });
})();
