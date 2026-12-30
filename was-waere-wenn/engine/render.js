#!/usr/bin/env node
/* node engine/render.js <ep> [--ch kapitel | --from s --to s] [--out datei.mp4] [--jobs 4] [--crf 18] [--audio mix.wav]
   Teilt den Bereich in Stuecke, rendert parallel und setzt sie mit Ton zusammen. */
const { spawn, spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), C = require('./core');
const A = process.argv, ep = A[2], opt = (n, d) => { const i = A.indexOf('--' + n); return i > 0 ? A[i + 1] : d; };
async function part(f0, f1, out, crf) {
  const ab = +opt('ab', 0); // Kapitelstart: das erste Bild liegt durch Rundung oft knapp davor und gehoerte sonst noch zum vorigen Kapitel
  const E = C.loadEpisode(ep); await C.preload(E, E.shots.filter(s => s.opt.fahrt ? s.t1 > Math.max(f0 / C.FPS - .1, ab) && s.t0 < f1 / C.FPS - .02 : s.t1 > f0 / C.FPS - 8 && s.t0 < f1 / C.FPS + 1));
  const ctx = C.createCanvas(C.W, C.H).getContext('2d'), ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${C.W}x${C.H}`, '-r', C.FPS, '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', crf, '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-g', '60', '-threads', '2', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = f0; f < f1; f++) { C.frame(E, ctx, Math.max(f / C.FPS, ab)); if (!ff.stdin.write(Buffer.from(ctx.canvas.data()))) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((r, j) => ff.on('close', c => c ? j(new Error('ffmpeg ' + c)) : r()));
}
(async () => {
  if (opt('part')) { const [a, b, o] = opt('part').split(','); return part(+a, +b, o, opt('crf', '18')); }
  const E = C.loadEpisode(ep), B = path.join(C.ROOT, 'build', ep), ch = opt('ch'); let from = +opt('from', 0), to = +opt('to', E.tl.total);
  if (ch) { const i = E.chapters.findIndex(c => c.id === ch); from = E.chapters[i].t0; to = i + 1 < E.chapters.length ? E.chapters[i + 1].t0 : E.tl.total; }
  const L3 = E.shots.filter(s => s.opt.fahrt && s.t1 > Math.max(from - .1, ch ? from : +opt('ab', 0)) && s.t0 < to - .02); if (L3.length) { process.env.JOBS = opt('jobs', '4'); await C.preload(E, L3); } // Fahrtbilder einmal vorab, nicht je Teil
  const out = opt('out', path.join(B, process.env.V2 === '1' ? 'video_v2.mp4' : 'video.mp4')), jobs = +opt('jobs', 4), dir = path.join(B, 'parts_' + path.basename(out, '.mp4')); fs.mkdirSync(dir, { recursive: true });
  const F0 = Math.round(from * C.FPS), F1 = Math.round(to * C.FPS), step = Math.max(60, Math.min(900, Math.ceil((F1 - F0) / jobs))), L = []; for (let f = F0; f < F1; f += step) L.push([f, Math.min(F1, f + step)]);
  const t = Date.now(); let q = 0, done = 0; const one = async () => { while (q < L.length) { const i = q++, [a, b] = L[i], o = path.join(dir, `p${String(a).padStart(6, '0')}.mp4`); await new Promise((r, j) => { const p = spawn(process.execPath, [__filename, ep, '--part', `${a},${b},${o}.tmp.mp4`, '--crf', opt('crf', '18'), '--ab', String(ch ? from + 1e-4 : opt('ab', 0))], { stdio: 'inherit' }); p.on('close', c => c ? j(new Error('Teil ' + a)) : r()); }); fs.renameSync(o + '.tmp.mp4', o); done += b - a; console.log(`${done}/${F1 - F0} Bilder, ${(done / (Date.now() - t) * 1000).toFixed(1)}/s`); } };
  await Promise.all(Array.from({ length: jobs }, one));
  fs.writeFileSync(path.join(dir, 'l.txt'), L.map(([a]) => `file 'p${String(a).padStart(6, '0')}.mp4'`).join('\n'));
  const au = opt('audio', path.join(B, 'mix.wav')), args = ['-v', 'error', '-y', '-f', 'concat', '-i', path.join(dir, 'l.txt')]; if (fs.existsSync(au)) args.push('-ss', String(F0 / C.FPS), '-t', String((F1 - F0) / C.FPS), '-i', au, '-c:a', 'aac', '-b:a', '192k', '-map', '0:v', '-map', '1:a');
  const r = spawnSync('ffmpeg', [...args, '-c:v', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' }); if (r.status) process.exit(1); fs.rmSync(dir, { recursive: true }); console.log('fertig', out, ((Date.now() - t) / 1000).toFixed(0) + ' s');
})().catch(e => { console.error(e); process.exit(1); });
