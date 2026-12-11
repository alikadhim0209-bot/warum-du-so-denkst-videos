// Rendert Bild fuer Bild als JPEG (Headless-Chromium + WebGL/SwiftShader).
//   node render.js <buildDir> [startFrame] [endFrame]
//   TIMES=1.5,20 node render.js <buildDir>          -> Testbilder nach <buildDir>/test
//   MID=1 node render.js <buildDir>                 -> je ein Testbild aus der Mitte jeder Einstellung
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const http = require('http');
const ROOT = __dirname;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };

(async () => {
  const [, , buildDir, a, b] = process.argv;
  const tl = JSON.parse(fs.readFileSync(path.join(buildDir, 'timeline.json'), 'utf8'));
  const fps = tl.fps, N = Math.round(tl.duration * fps);
  const test = process.env.TIMES || process.env.MID;
  const outDir = path.join(buildDir, test ? 'test' : 'frames');
  fs.mkdirSync(outDir, { recursive: true });
  let jobs;
  if (process.env.TIMES) jobs = process.env.TIMES.split(',').map((s) => ({ t: parseFloat(s), name: `t_${parseFloat(s).toFixed(2).padStart(7, '0')}.jpg` }));
  else if (process.env.MID) jobs = tl.shots.map((s) => ({ t: s.start + (s.end - s.start) * parseFloat(process.env.MID), name: `${s.id}_${s.kind}.jpg` }));
  else { jobs = []; for (let f = a ? +a : 0; f < (b ? +b : N); f++) jobs.push({ t: f / fps, name: `f_${String(f).padStart(5, '0')}.jpg` }); }

  const srv = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('console', (m) => { if (!/GPU stall|GL Driver/.test(m.text())) console.log('[page]', m.text()); });
  page.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await page.waitForFunction(() => window.pageReady === true, null, { timeout: 60000 });
  await page.evaluate((x) => window.setup(x), tl);
  const t0 = Date.now();
  for (const j of jobs) {
    await page.evaluate((tt) => window.renderFrame(tt), j.t);
    await page.screenshot({ path: path.join(outDir, j.name), type: 'jpeg', quality: 93 });
  }
  console.log(`rendered ${jobs.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  await browser.close();
  srv.close();
})();
