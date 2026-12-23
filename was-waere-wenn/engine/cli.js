#!/usr/bin/env node
/* Werkzeug:
 node engine/cli.js info  <ep> <kapitel>              Zeilen + Wortzeiten + Shots
 node engine/cli.js sheet <ep> <kapitel> [--n 4] [--shots 3-6] [--out f.jpg] [--w 480]   Kontaktbogen (n Bilder je Shot)
 node engine/cli.js still <ep> <sekunde> [--out f.png]  ein Bild in voller Groesse (Sekunde global) oder <kapitel>#<shot>@<t>
 node engine/cli.js check <ep> [kapitel]              rendert jeden Shot 3x ohne Ausgabe, meldet Fehler
 node engine/cli.js props                             alle Requisiten als Bogen */
const C = require('./core'), fs = require('fs'), path = require('path');
const [, , cmd, ep, arg] = process.argv, opt = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
(async () => {
  if (cmd === 'props') { const P = require('./props'), n = P.names(), c = C.createCanvas(1920, 1200), x = c.getContext('2d'); x.fillStyle = '#9fc6b0'; x.fillRect(0, 0, 1920, 1200); n.forEach((k, i) => { x.save(); const X = 120 + i % 9 * 212, Y = 170 + Math.floor(i / 9) * 260; x.translate(X, Y); const s = { car: .28, bus: .16, truck: .17, truckfront: .28, flamingo: .5, wheelchair: .42, crutch: .5 }[k] || .9; x.scale(s, s); P.draw(x, k, { steam: 1, candles: 4, noodles: 1, lid: 0, grade: '3-', label: '$' }, 1.2); x.restore(); x.fillStyle = '#222'; x.font = '22px Baloo'; x.fillText(k, X - 60, Y + 70); }); fs.writeFileSync(opt('out', '/tmp/props.png'), c.toBuffer('image/png')); return; }
  const E = C.loadEpisode(ep), ctx = C.createCanvas(C.W, C.H).getContext('2d');
  const sel = E.shots.filter(s => cmd === 'still' || !arg || s.ch.id === arg);
  if (cmd === 'info') { const c = E.chapters.find(c => c.id === arg); if (!c) { console.log('Kapitel:', E.chapters.map(c => c.id).join(' ')); return; } c.lines.forEach((l, i) => { console.log(`${i + 1} ${l.sp} [${(l.t0 - c.t0).toFixed(2)}-${(l.t1 - c.t0).toFixed(2)}] ` + l.words.map(w => w[0] + '@' + (w[1] - c.t0).toFixed(1)).join(' ')); }); await C.preload(E, sel); console.log('Kapitelstart global', c.t0.toFixed(2)); sel.forEach(s => console.log(s.id, 'Z' + s.line, `global ${s.t0.toFixed(2)} dauer ${s.d.toFixed(2)}`, s.set)); return; }
  if (cmd === 'events') { const sfx = [], mood = [], fz = []; const P = E.shots.map(s => s.set); await C.preload(E, E.shots); for (const s of E.shots) { let r; try { r = C.recOf(E, s); } catch (e) { console.error(s.id, e.message); continue; } for (const q of r.sfx) sfx.push({ ...q, t: s.t0 + q.t, id: s.id }); if (r.mood) mood.push([s.t0, r.mood, s.id]); for (const [a, b] of r.freeze) { const x = s.t0 + Math.max(0, a), y = s.t0 + Math.min(s.d, b); if (y <= x) continue; const l = fz[fz.length - 1]; if (l && x - l[1] < .05) l[1] = y; else fz.push([x, y]); } } fs.writeFileSync(opt('out', path.join(C.ROOT, 'build', ep, 'events.json')), JSON.stringify({ total: E.tl.total, sfx, mood, freeze: fz, shots: E.shots.map(s => [s.id, +s.t0.toFixed(2), +s.d.toFixed(2), s.set]) }, null, 0)); console.log('Shots', E.shots.length, 'Geraeusche', sfx.length, 'Stimmungen', mood.length, 'Pausen', fz.length); return; }
  if (cmd === 'still') { let T = +arg; if (isNaN(T)) { const [id, t] = arg.split('@'), s = E.shots.find(s => s.id === id); T = s.t0 + +t; } const s = E.shots.find(s => T < s.t1); await C.preload(E, [E.shots[Math.max(0, s.i - 1)], s]); C.frame(E, ctx, T); fs.writeFileSync(opt('out', '/tmp/still.png'), ctx.canvas.toBuffer('image/png')); return; }
  await C.preload(E, sel);
  if (cmd === 'check') { let bad = 0; for (const s of sel) for (const u of [0, .5, .98]) try { if (s.i) await C.loadPlate(E.shots[s.i - 1].set); C.frame(E, ctx, s.t0 + s.d * u); } catch (e) { bad++; console.log(s.id, u, e.message.split('\n')[0]); break; } console.log('Shots', sel.length, 'Fehler', bad); return; }
  if (cmd === 'sheet') {
    let L = sel; const r = opt('shots'); if (r) { const [a, b] = r.split('-').map(Number); L = L.slice(a - 1, b || a); } if (L[0].i) await C.loadPlate(E.shots[L[0].i - 1].set);
    const n = +opt('n', 4), w = +opt('w', 480), h = Math.round(w * 9 / 16), H = h + 26, c = C.createCanvas(w * n, H * L.length), x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height);
    L.forEach((s, j) => { for (let i = 0; i < n; i++) { const t = s.d * (i + .5) / n; try { C.frame(E, ctx, s.t0 + t); x.drawImage(ctx.canvas, i * w, j * H + 26, w, h); } catch (e) { x.fillStyle = '#f55'; x.font = '18px sans-serif'; x.fillText(e.message.slice(0, 60), i * w + 5, j * H + 90); console.log(s.id, e.message); } x.fillStyle = '#fff'; x.font = '18px Baloo'; x.fillText(`${s.id} t=${t.toFixed(1)}/${s.d.toFixed(1)}`, i * w + 6, j * H + 19); } });
    fs.writeFileSync(opt('out', '/tmp/sheet.jpg'), c.toBuffer('image/jpeg', 84)); console.log('ok', L.length, 'Shots');
  }
})().catch(e => { console.error(e.stack.split('\n').slice(0, 5).join('\n')); process.exit(1); });
