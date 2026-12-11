// Thumbnail: ein Standbild aus dem Schlafzimmer + grosse Schrift.  node thumb.js <buildDir> <out.jpg>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = __dirname;
(async () => {
  const [, , buildDir, out] = process.argv;
  const tl = JSON.parse(fs.readFileSync(path.join(buildDir, 'timeline.json'), 'utf8'));
  const srv = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.html') ? 'text/html' : 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await page.waitForFunction(() => window.pageReady === true);
  await page.evaluate((x) => window.setup(x), tl);
  const s = tl.shots.find((x) => x.id === 's24');
  await page.evaluate((t) => {
    window.renderFrame(t);
    for (const id of ['cap', 'pill', 'ui']) document.getElementById(id).style.display = 'none';
    const d = document.createElement('div');
    d.innerHTML = '<div style="font-size:150px;color:#fff">WARUM DU MIT</div><div style="font-size:236px;color:#FFD23F">FERNSEHER</div><div style="font-size:150px;color:#fff">EINSCHLÄFST</div>';
    d.style.cssText = "position:absolute;right:70px;top:300px;text-align:right;font-family:Anton;line-height:1.02;-webkit-text-stroke:22px #080a14;paint-order:stroke fill;text-shadow:0 10px 0 rgba(0,0,0,.6)";
    document.getElementById('stage').appendChild(d);
    const g = document.createElement('div');
    g.style.cssText = 'position:absolute;inset:0;background:linear-gradient(90deg,rgba(4,6,14,0) 30%,rgba(4,6,14,.72) 75%)';
    document.getElementById('stage').insertBefore(g, d);
  }, s.start + 6);
  await page.screenshot({ path: out, type: 'jpeg', quality: 92 });
  await browser.close(); srv.close();
})();
