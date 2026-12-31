// Titelbilder "dolmetscherin": node film/dolmetscherin-titel.js -> titelbilder/dolmetscherin-2.jpg (NICHT UEBERSETZEN!, wird genommen), -1.jpg (Ersatz: WER SITZT DA?), gleiches Bild, dazu -ohne-text.jpg (1280 x 720)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), R = path.join(__dirname, '../web'), AUS = path.join(__dirname, '../titelbilder');
const T = [ // Name, Zeilen, Schrift x y, Groesse, Mitte des Lichts x y (Rest wird dunkler)
  ['titel2', ['WER', 'SITZT DA?'], [1250, 14], 104, [660, 430]], ['titel2', ['NICHT', 'ÜBERSETZEN!'], [1250, 14], 90, [660, 430]]];
(async () => {
  const srv = http.createServer((q, r) => { const p = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' }[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('[e]', e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/dolmetscherin-probe.html`); await p.waitForFunction(() => window.bereit === true, null, { timeout: 120000 });
  for (const [i, [n, L, [x, y], gr, [mx, my]]] of T.entries()) for (const mit of i ? [1] : [0, 1]) {
    const d = await p.evaluate(async ({ n, L, x, y, gr, mx, my, mit }) => {
      const im = new Image(); im.src = 'data:image/jpeg;base64,' + window.zelle({ n, t: 1, w: 1920, h: 1080 }); await im.decode();
      const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.filter = 'contrast(1.12) brightness(1.18) saturate(1.10)'; g.drawImage(im, 0, 0, 1280, 720); g.filter = 'none';
      const v = g.createRadialGradient(mx, my, 260, mx, my, 860); v.addColorStop(0, 'rgba(3,6,10,0)'); v.addColorStop(1, 'rgba(3,6,10,.72)'); g.fillStyle = v; g.fillRect(0, 0, 1280, 720);
      if (mit) { g.font = `800 ${gr}px Mont`; g.lineJoin = 'round'; g.textAlign = x > 640 ? 'right' : 'left'; L.forEach((s, k) => { const yy = y + gr * .82 + k * gr * 1.02; g.lineWidth = gr * .26; g.strokeStyle = '#0b0b0d'; g.strokeText(s, x, yy); g.fillStyle = k ? '#ffd21f' : '#fff'; g.fillText(s, x, yy); }); }
      return c.toDataURL('image/jpeg', .9).slice(23); }, { n, L, x, y, gr, mx, my, mit });
    fs.writeFileSync(`${AUS}/dolmetscherin-${mit ? i + 1 : 'ohne-text'}.jpg`, Buffer.from(d, 'base64')); }
  await b.close(); srv.close(); })();
