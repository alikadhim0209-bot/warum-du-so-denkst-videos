// V2=1 node engine/nutzung.js <ep> [kapitel,kapitel]  schreibt build/fahrten/nutzung.json: welche Stellen (u) jeder Kamerafahrt der Film wirklich zeigt.
// engine/fahrt.py --luecken prueft mit FAHRT_FEIN=40 dann nur diese Stellen, sets/bl.py flickt danach.
const C = require('./core'), fs = require('fs'), path = require('path');
(async () => {
  const E = C.loadEpisode(process.argv[2]), nur = (process.argv[3] || '').split(',').filter(Boolean), f = path.join(C.ROOT, 'build', 'fahrten', 'nutzung.json');
  const N = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}, neu = {};
  for (const s of E.shots.filter(s => s.opt.fahrt && (!nur.length || nur.includes(s.ch.id)))) try { C.recOf(E, s); (neu[s.opt.fahrt] = neu[s.opt.fahrt] || []).push(...C.F3.plan(s, C).u); } catch (e) { console.log(s.id, e.message.split('\n')[0]); }
  for (const k in neu) N[k] = [...new Set(neu[k].map(u => +u.toFixed(4)))].sort((a, b) => a - b);
  fs.writeFileSync(f, JSON.stringify(N)); for (const k in neu) console.log(k, N[k].length, N[k][0], N[k][N[k].length - 1]);
})();
