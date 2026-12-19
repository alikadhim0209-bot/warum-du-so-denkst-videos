// atm01 – three.js-Renderer (Port 8797), nach blitz01.
// node render_three.mjs                                   -> stumm.mp4 (ganzer Film nach regie.json, stumm)
// node render_three.mjs ziel.mp4                          -> ganzer Film nach ziel.mp4
// node render_three.mjs --probe 0,100                     -> Probebilder nach pruef_3d\p_<n>.jpg
// Zusätzlich: --regie <datei.json> (im Ordner voll\, Standard regie.json), --aus <ordner> (Probe-Ordner), --ss 1 (ohne Überabtastung)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Users/Alika/.claude/skills/horror/bruecke/node_modules/playwright-core');
const P = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")));
const T = 'C:/Users/Alika/three-js/node_modules/three';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const REGIE = opt('--regie') || 'regie.json';
const AUS = opt('--aus');
const SS = opt('--ss');
const PRB = opt('--probe');
const XQ = opt('--q');   // vq: zusätzliche URL-Parameter, z. B. --q vq=1&vq_ao=0
const PROBE = PRB ? PRB.split(',').map(Number) : null;
const ZIEL = PROBE ? null : path.resolve(P, (AUS && AUS.endsWith('.mp4')) ? AUS : (args.find(a => a.endsWith('.mp4')) || 'stumm.mp4'));   // Ziel: --aus x.mp4 oder erstes .mp4-Argument
const PRUEF = path.resolve(P, AUS || 'pruef_3d'); if (PROBE) fs.mkdirSync(PRUEF, { recursive: true });
const RG = JSON.parse(fs.readFileSync(path.join(P, REGIE)));
const N = RG.n || RG.bilder.length;
const liste = PROBE || [...Array(N).keys()];

let ff = null, naechstes = 0; const warte = new Map();
if (ZIEL) ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(RG.fps || 30), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-r', '30', ZIEL], { stdio: ['pipe', 'inherit', 'inherit'] });
const schreibe = async () => {
  while (warte.has(naechstes)) { const d = warte.get(naechstes); warte.delete(naechstes); naechstes++; if (!ff.stdin.write(d)) await new Promise(ok => ff.stdin.once('drain', ok)); }
};
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (q.method === 'POST' && u.startsWith('/bild/')) {
    const n = +u.slice(6), teile = [];
    q.on('data', c => teile.push(c)); q.on('end', async () => {
      const d = Buffer.concat(teile);
      if (PROBE) fs.writeFileSync(path.join(PRUEF, `p_${n}.jpg`), d); else { warte.set(n, d); await schreibe(); }
      r.writeHead(200); r.end();
    });
    return;
  }
  const f = u.startsWith('/lib/') ? path.join(T, u.slice(5)) : u.startsWith('/jsm/') ? path.join(T, 'examples', u) : path.join(P, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
await new Promise(ok => srv.listen(8797, ok));
const t0 = Date.now();
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('console', m => { if ((m.type() === 'error' && !m.text().includes('404')) || m.text().startsWith('bild ')) console.log('[page]', m.text()); });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(`http://localhost:8797/three/index.html?regie=${encodeURIComponent(REGIE)}${SS ? '&ss=' + SS : ''}${XQ ? '&' + XQ.split(',').join('&') : ''}`);
await page.waitForFunction(() => window.bereit === true, null, { timeout: 300000 });
const t1 = Date.now();
const erg = await page.evaluate(l => window.lauf(l), liste);
if (ff) { await schreibe(); ff.stdin.end(); await new Promise(ok => ff.on('close', ok)); }
console.log(`three.js: ${liste.length} Bilder, Laden ${((t1 - t0) / 1000).toFixed(1)} s, ${erg.s_je_bild.toFixed(3)} s/Bild, gesamt ${((Date.now() - t0) / 1000).toFixed(1)} s` +
  (erg.platzhalter ? `, PLATZHALTER-Figuren: ${erg.platzhalter}` : '') + (ff ? ` -> ${ZIEL}` : ` -> ${PRUEF}`));
await browser.close(); srv.close();
