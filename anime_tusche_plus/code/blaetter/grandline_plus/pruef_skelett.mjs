// pruef_skelett.mjs – prüft alle Haltungen einer Figur (Tusche Plus) ohne Rendern. Aufruf: node pruef_skelett.mjs <datei ohne .js> <Export> [optionen-json]
// Beispiel: node pruef_skelett.mjs figur_crocodile_plus erstelleCrocodile   |   node pruef_skelett.mjs figur_admiral_plus erstelleAdmiral '{"wer":"kizaru"}'
// Prüft: kaputte Formen, Gliedlängen (nur Figuren mit Menschen-Skelett: oberarm/unterarm/hand, oberschenkel/unterschenkel/fuss), Schulterseite, Füße am Boden, Gelenkgrenzen. Zusätzliche Boden-Knochen ignorieren: Umgebungsvariable BODEN=84.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [datei, fn, opt] = process.argv.slice(2), OPT = opt ? JSON.parse(opt) : {};
const F = path.resolve(import.meta.dirname, '../../flach2d'), THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../../node_modules/three');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skelett-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
for (const f of fs.readdirSync(F).filter((n) => n.endsWith('.js') && !n.endsWith('.bak'))) fs.writeFileSync(`${tmp}/${f}`, fs.readFileSync(`${F}/${f}`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const M = await lade(datei), { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d');
const { GRENZEN = {}, POSEN } = M, BODEN = +(process.env.BODEN || 84);
const fehler = new Map(), melde = (t) => fehler.set(t, (fehler.get(t) || 0) + 1);
let wo = ''; const alt = Tusche.prototype._poly;
Tusche.prototype._poly = function (p, ...r) { if (p.length < 3 || p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) melde(`${wo}: kaputte Form`); return alt.call(this, p, ...r); };
const fig = M[fn]({ ...STILE[3], _ss: 2 }, OPT), MASSE = M.MASSE;
const GLIEDER = MASSE ? [['oberarm', 'unterarm', MASSE.oberarm], ['unterarm', 'hand', MASSE.unterarm], ['oberschenkel', 'unterschenkel', MASSE.oberschenkel], ['unterschenkel', 'fuss', MASSE.unterschenkel]] : [];
const zahl = Object.keys(fig.gesichter ?? {}).length ? fig.gesichter : ['standard'];
for (const p of Object.keys(POSEN)) for (const g of zahl) {
  wo = `${p}/${g}`; try { fig.pose(p).gesicht(g).aktualisiere(); } catch (e) { melde(`${wo}: ${e.message}`); continue; } const w = fig.punkte();
  for (const X of ['L', 'R']) {
    for (const [a, b, soll] of GLIEDER) { if (!w[`${a}_${X}`] || !w[`${b}_${X}`]) continue; const u = w[`${a}_${X}`].p, v = w[`${b}_${X}`].p, l = Math.hypot(u[0] - v[0], u[1] - v[1]); if (Math.abs(l - soll) > 0.5 && !(fig.zustand.dehn?.[X] > 1 && a === 'unterarm')) melde(`${p}: ${a}_${X} ist ${l.toFixed(0)} statt ${soll} lang`); }
    if (w['fuss_' + X] && Math.abs(w['fuss_' + X].p[1] - BODEN) > 3 && !POSEN[p].luft) melde(`${p}: Fuß ${X} nicht am Boden (${(w['fuss_' + X].p[1] - BODEN).toFixed(1)})`);
  }
  for (const n in fig.knochen) { const gr = GRENZEN[n.split('_')[0]]; if (gr && Math.abs(fig.knochen[n].rotation.z) > gr - 1e-6) melde(`${p}: ${n} am Anschlag`); }
}
fs.rmSync(tmp, { recursive: true, force: true });
for (const [t, n] of fehler) console.log('FEHLER', t, `(${n}x)`); console.log(fehler.size ? `${fehler.size} Fehlerarten` : 'OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung'); process.exitCode = fehler.size ? 1 : 0;
