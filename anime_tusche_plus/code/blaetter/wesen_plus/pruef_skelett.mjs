// pruef_skelett.mjs (Gruppe wesen) – prüft alle Haltungen × Gesichter × nr einer Menschenfigur ohne Rendern. Aufruf: node pruef_skelett.mjs <modul> <erstelleX> [nrMax]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [modul, fn, nrMax = '5'] = process.argv.slice(2);
const F = path.resolve(import.meta.dirname, '../../flach2d'), THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../../node_modules/three');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skelett-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
for (const f of fs.readdirSync(F).filter((n) => n.endsWith('.js'))) fs.writeFileSync(`${tmp}/${f}`, fs.readFileSync(`${F}/${f}`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const M = await lade(modul), { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d');
const { GRENZEN, POSEN_BASIS } = await lade('hilf_mensch_plus'), POSEN = { ...POSEN_BASIS, ...(M.POSEN ?? {}) }, LUFT = M.LUFT ?? ['rennen', 'umfallen', 'kippen'];
const fehler = new Map(), melde = (t) => fehler.set(t, (fehler.get(t) || 0) + 1);
let wo = ''; const alt = Tusche.prototype._poly;
Tusche.prototype._poly = function (p, ...r) { if (p.length < 3 || p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) melde(`${wo}: kaputte Form`); return alt.call(this, p, ...r); };
const GLIEDER = [['oberarm', 'unterarm', 250], ['unterarm', 'hand', 232], ['oberschenkel', 'unterschenkel', 406], ['unterschenkel', 'fuss', 394]];
for (let nr = 0; nr <= +nrMax; nr++) {
  const fig = M[fn]({ ...STILE[3], _ss: 2 }, { nr });
  for (const p of Object.keys(POSEN)) for (const g of fig.gesichter) {
    wo = `nr${nr} ${p}/${g}`; try { fig.pose(p).gesicht(g).aktualisiere(); } catch (e) { melde(`${wo}: Ausnahme ${e.message} ${(e.stack||"").split("\n").slice(1,3).join("|").replace(/file:[^ ]*\//g,"")}`); continue; } const w = fig.punkte();
    for (const X of ['L', 'R']) {
      for (const [a, b, soll] of GLIEDER) { const u = w[`${a}_${X}`].p, v = w[`${b}_${X}`].p, l = Math.hypot(u[0] - v[0], u[1] - v[1]); if (Math.abs(l - soll) > 0.5 && !(fig.zustand.dehn[X] > 1 && a === 'unterarm')) melde(`${p}: ${a}_${X} ist ${l.toFixed(0)} statt ${soll} lang`); }
      const s = X === 'L' ? 1 : -1; if (s * (w['oberarm_' + X].p[0] - w.brust.p[0]) < 40 && !/umfallen|kippen/.test(p)) melde(`${p}: Schulter ${X} auf der falschen Seite`);
      if (!LUFT.includes(p) && Math.abs(w['fuss_' + X].p[1] - 84) > 3) melde(`${p}: Fuß ${X} nicht am Boden (${(w['fuss_' + X].p[1] - 84).toFixed(1)})`);
      if (w['fuss_' + X].p[1] < 80) melde(`${p}: Fuß ${X} unter dem Boden (${w['fuss_' + X].p[1].toFixed(1)})`);
    }
    for (const n in fig.knochen) { const gr = GRENZEN[n.split('_')[0]]; if (gr && Math.abs(fig.knochen[n].rotation.z) > gr - 1e-6) melde(`${p}: ${n} am Anschlag`); }
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
for (const [t, n] of fehler) console.log('FEHLER', t, `(${n}x)`); console.log(fehler.size ? `${fehler.size} Fehlerarten` : 'OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung'); process.exitCode = fehler.size ? 1 : 0;
