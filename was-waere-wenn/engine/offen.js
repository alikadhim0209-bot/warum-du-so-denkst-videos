#!/usr/bin/env node
/* node engine/offen.js <ep> <kapitel> [kapitel ...]  -> die Befehle fuer alle Fahrten dieser Kapitel, die noch nicht final (volle Groesse) vorliegen */
process.env.V2 = '1'; const fs = require('fs'), path = require('path'), C = require('./core'); const [, , ep, ...ks] = process.argv, E = C.loadEpisode(ep), G = {};
for (const k of ks) {
  const i = E.chapters.findIndex(c => c.id === k); if (i < 0) { console.error('Kapitel unbekannt:', k); process.exit(1); }
  const a = E.chapters[i].t0, b = i + 1 < E.chapters.length ? E.chapters[i + 1].t0 : E.tl.total;
  for (const s of E.shots) if (s.opt.fahrt && s.t0 >= a - 1e-3 && s.t0 < b - 1e-3) {
    let m = 0; try { m = JSON.parse(fs.readFileSync(path.join(C.ROOT, 'build/fahrten', s.opt.fahrt, 'fahrt.json'))).mass; } catch (e) { } if (m >= 1) continue;
    const t = s.opt.fahrt.split('_'); if (/^e3\w*$/.test(t[0]) && t.length > 2) t.splice(0, 2, t[0] + '_' + t[1]); const set = t[0]; let v = 'a', n = t.slice(1).join('_');
    if (set === 'obernicken' || (/^e3/.test(set) && t.length > 3)) { v = t[1]; n = t.slice(2).join('_'); } else if (set === 'garten') v = 'c'; else if (n === 'buero' || (set === 'klasse' && n !== 'n1')) v = 'b';
    (G[set + ' ' + v] = G[set + ' ' + v] || new Set()).add(n);
  }
}
for (const k in G) { const [s, v] = k.split(' '); console.log(`python3 sets/${s}.py --view ${v} --fahrt ${[...G[k]].join(',')} --final`); }
