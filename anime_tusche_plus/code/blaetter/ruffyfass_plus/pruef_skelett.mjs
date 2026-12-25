// pruef_skelett.mjs (Gruppe ruffyfass) – prüft alle Haltungen ohne Rendern. Aufruf: node pruef_skelett.mjs <datei ohne .js> <Export> [Optionen als JSON] [Längen: oberarm,unterarm,oberschenkel,unterschenkel] [liegend: Posen,mit,Komma]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const F = path.resolve(import.meta.dirname, '../../flach2d'), THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../../node_modules/three');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skelett-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
const [ARG_D, ARG_F, ARG_O = '{}', ARG_L = '220,206,364,348', ARG_B = ''] = process.argv.slice(2), LL = ARG_L.split(',').map(Number), LIEG = ARG_B.split(',').filter(Boolean), BOD = +(process.env.BODEN || 70);
for (const n of [ARG_D, 'tusche_plus', 'tusche2d', 'form2d', 'stile']) fs.writeFileSync(`${tmp}/${n}.js`, fs.readFileSync(`${F}/${n}.js`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const MOD = await lade(ARG_D), erstelle = MOD[ARG_F], GRENZEN = MOD.GRENZEN, POSEN = MOD.POSEN, { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d');
const fehler = new Map(), melde = (t) => fehler.set(t, (fehler.get(t) || 0) + 1);
let wo = ''; const alt = Tusche.prototype._poly;
Tusche.prototype._poly = function (p, ...r) { if (p.length < 3 || p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) melde(`${wo}: kaputte Form`); return alt.call(this, p, ...r); };
const fig = erstelle({ ...STILE[3], _ss: 2 }, JSON.parse(ARG_O)), GLIEDER = [['oberarm', 'unterarm', LL[0]], ['unterarm', 'hand', LL[1]], ['oberschenkel', 'unterschenkel', LL[2]], ['unterschenkel', 'fuss', LL[3]]];
for (const p of Object.keys(POSEN)) for (const g of fig.gesichter) {
  wo = `${p}/${g}`; fig.pose(p).gesicht(g).aktualisiere(); const w = fig.punkte();
  for (const X of ['L', 'R']) {
    for (const [a, b, soll] of GLIEDER) { if (LIEG.includes(p)) break; const u = w[`${a}_${X}`].p, v = w[`${b}_${X}`].p, l = Math.hypot(u[0] - v[0], u[1] - v[1]); if (Math.abs(l - soll) > 0.5 && !(fig.zustand.dehn[X] > 1 && a === 'unterarm')) melde(`${p}: ${a}_${X} ist ${l.toFixed(0)} statt ${soll} lang`); }
    const s = X === 'L' ? 1 : -1; if (!LIEG.includes(p) && s * (w['oberarm_' + X].p[0] - w.brust.p[0]) < 30) melde(`${p}: Schulter ${X} auf der falschen Seite`);
    if (!LIEG.includes(p) && Math.abs(w['fuss_' + X].p[1] - BOD) > 3 && !(p.startsWith('knien') && X === 'R')) melde(`${p}: Fuß ${X} nicht am Boden (${(w['fuss_' + X].p[1] - BOD).toFixed(1)})`);
  }
  for (const n in fig.knochen) { const gr = GRENZEN[n.split('_')[0]]; if (gr && Math.abs(fig.knochen[n].rotation.z) > gr - 1e-6) melde(`${p}: ${n} am Anschlag`); }
}
fs.rmSync(tmp, { recursive: true, force: true });
for (const [t, n] of fehler) console.log('FEHLER', t, `(${n}x)`); console.log(fehler.size ? `${fehler.size} Fehlerarten` : 'OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung'); process.exitCode = fehler.size ? 1 : 0;
