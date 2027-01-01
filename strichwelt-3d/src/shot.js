const { chromium } = require('playwright');
const http = require('http'),
  fs = require('fs'),
  path = require('path');
(async () => {
  const [, , page_, out, w, h, q] = process.argv;
  const M = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
  const s = http
    .createServer((r, a) => {
      const p = path.join(__dirname, r.url.split('?')[0]);
      if (!fs.existsSync(p)) {
        a.writeHead(404);
        return a.end();
      }
      a.writeHead(200, { 'Content-Type': M[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(a);
    })
    .listen(0, async () => {
      const b = await chromium.launch({
        args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'],
      });
      const p = await b.newPage({ viewport: { width: +w, height: +h } });
      p.on('console', (m) => console.log(m.text()));
      p.on('pageerror', (e) => console.log('ERR', e.message));
      await p.goto(`http://127.0.0.1:${s.address().port}/${page_}?${q || ''}`);
      await p.waitForFunction(() => window.pageReady, null, { timeout: 120000 });
      await p.screenshot({ path: out });
      await b.close();
      s.close();
    });
})();
