// pruef_skelett.mjs – prüft alle Haltungen aller East-Blue-Figuren ohne Rendern. Aufruf: node pruef_skelett.mjs [figur]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const F = path.resolve(import.meta.dirname, '../../flach2d'), THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../../node_modules/three');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skelett-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
const dateien = fs.readdirSync(F).filter((n) => /^(figur_(buggy|kuro|donkrieg|arlong|hafenpirat)_plus|hilf_eastblue_plus|tusche_plus|tusche2d|form2d|stile)\.js$/.test(n));
for (const n of dateien) fs.writeFileSync(`${tmp}/${n}`, fs.readFileSync(`${F}/${n}`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d');
const nur = process.argv[2];
const FIG = [];
const k = dateien.includes('figur_kuro_plus.js') && await lade('figur_kuro_plus'); if (k) { FIG.push(['kuro', k.erstelleKuro, k.POSEN], ['kaya', k.erstelleKaya, k.POSEN_KAYA]); }
for (const [d, ex, nm, pz] of [['buggy', 'erstelleBuggy', 'buggy', 'POSEN'], ['donkrieg', 'erstelleDonKrieg', 'donkrieg', 'POSEN'], ['arlong', 'erstelleArlong', 'arlong', 'POSEN'], ['hafenpirat', 'erstelleHafenpirat', 'pirat', 'POSEN']]) {
  if (dateien.includes(`figur_${d}_plus.js`)) { const m = await lade(`figur_${d}_plus`); FIG.push([nm, m[ex], m[pz]]); }
}
const fehler = new Map(), melde = (t) => fehler.set(t, (fehler.get(t) || 0) + 1);
let wo = ''; const alt = Tusche.prototype._poly;
Tusche.prototype._poly = function (p, ...r) { if (p.length < 3 || p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) melde(`${wo}: kaputte Form`); return alt.call(this, p, ...r); };
for (const [nm, fab, POSEN] of FIG) {
  if (nur && nur !== nm) continue;
  const fig = fab({ ...STILE[3], _ss: 2 }, { x: 540, y: 230 }), M = fig.masse, GR = (await lade('hilf_eastblue_plus')).GRENZEN;
  const GLIEDER = [['oberarm', 'unterarm', M.oberarm], ['unterarm', 'hand', M.unterarm], ['oberschenkel', 'unterschenkel', M.oberschenkel], ['unterschenkel', 'fuss', M.unterschenkel]];
  for (const p of Object.keys(POSEN)) for (const g of fig.gesichter) {
    wo = `${nm}/${p}/${g}`; fig.pose(p).gesicht(g).aktualisiere(); const w = fig.punkte();
    for (const X of ['L', 'R']) {
      for (const [a, b, soll] of GLIEDER) { const u = w[`${a}_${X}`].p, v = w[`${b}_${X}`].p, l = Math.hypot(u[0] - v[0], u[1] - v[1]); if (Math.abs(l - soll) > 0.5) melde(`${nm}/${p}: ${a}_${X} ist ${l.toFixed(0)} statt ${soll.toFixed(0)} lang`); }
      const s = X === 'L' ? 1 : -1; if (s * (w['oberarm_' + X].p[0] - w.brust.p[0]) < 40) melde(`${nm}/${p}: Schulter ${X} auf der falschen Seite`);
      if (Math.abs(w['fuss_' + X].p[1] - 84) > 3) melde(`${nm}/${p}: Fuß ${X} nicht am Boden (${(w['fuss_' + X].p[1] - 84).toFixed(1)})`);
    }
    for (const n in fig.knochen) { const gr = GR[n.split('_')[0]]; if (gr && Math.abs(fig.knochen[n].rotation.z) > gr - 1e-6) melde(`${nm}/${p}: ${n} am Anschlag`); }
  }
  console.log(nm, Object.keys(POSEN).join(','), '·', fig.gesichter.length, 'Gesichter');
}
fs.rmSync(tmp, { recursive: true, force: true });
for (const [t, n] of fehler) console.log('FEHLER', t, `(${n}x)`); console.log(fehler.size ? `${fehler.size} Fehlerarten` : 'OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung'); process.exitCode = fehler.size ? 1 : 0;
