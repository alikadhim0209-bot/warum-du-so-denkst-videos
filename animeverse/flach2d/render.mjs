// node render.mjs <seite.html> <aus.png|aus.mp4> [parameter] [--bilder N] [--von B]   (--von: Startbild, für parallele Stücke)
// Rechnet mit doppelter Auflösung (2160x3840) und verkleinert mit Lanczos auf 1080x1920 (Regel A2 Schärfe).
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn, execFileSync } from 'child_process'; import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [seite, aus, param = ''] = process.argv.slice(2), nI = process.argv.indexOf('--bilder'), N = nI > 0 ? +process.argv[nI + 1] : 1, vI = process.argv.indexOf('--von'), VON = vI > 0 ? +process.argv[vI + 1] : 0;
const root = path.dirname(new URL(import.meta.url).pathname), typ = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': typ[path.extname(f)] ?? 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); p.on('console', m => m.type() === 'error' && console.log(m.text())); p.on('pageerror', e => console.log('FEHLER', e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/${seite}?${param}`); await p.waitForFunction('window.fertig===true', null, { timeout: 60000 });
const bild = async t => Buffer.from(await p.evaluate(async t => { window.zeichne(t); const c = document.querySelector('canvas'); const bl = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.97)); const u = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, t), 'base64');
const vf = 'scale=1080:1920:flags=lanczos';
fs.mkdirSync(path.dirname(path.resolve(aus)), { recursive: true });
if (N === 1) { const t = aus + '.tmp.jpg'; fs.writeFileSync(t, await bild(+(new URLSearchParams(param).get('t') ?? 0))); execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', t, '-vf', vf, aus]); fs.unlinkSync(t); }
else {
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '30', '-i', '-', '-vf', vf + ',format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-movflags', '+faststart', aus], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < N; i++) { if (!ff.stdin.write(await bild((VON + i) / 30))) await new Promise(r => ff.stdin.once('drain', r)); if (i % 60 === 59) console.log(`${i + 1}/${N} Bilder, ${((i + 1) / (Date.now() - t0) * 1000).toFixed(1)}/s`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await b.close(); srv.close();
