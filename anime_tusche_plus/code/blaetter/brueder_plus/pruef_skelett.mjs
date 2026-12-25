// pruef_skelett.mjs – prüft alle Haltungen einer Figur der Brüder-Gruppe (Tusche Plus) ohne Rendern. Aufruf: node pruef_skelett.mjs <datei ohne .js> <exportname> [rohr|ketten …] [zeig]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const F = path.resolve(import.meta.dirname, '../../flach2d'), THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../../node_modules/three');
const [datei, name, ...opts] = process.argv.slice(2), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skelett-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
for (const n of [datei, 'hilf_brueder_plus', 'tusche_plus', 'tusche2d', 'form2d', 'stile']) fs.writeFileSync(`${tmp}/${n}.js`, fs.readFileSync(`${F}/${n}.js`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const M = await lade(datei), erstelle = M[name], { GRENZEN, POSEN, MASSE } = M, { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d');
const fehler = new Map(), melde = (t) => fehler.set(t, (fehler.get(t) || 0) + 1);
let wo = ''; const alt = Tusche.prototype._poly;
Tusche.prototype._poly = function (p, ...r) { if (p.length < 3 || p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) melde(`${wo}: kaputte Form`); return alt.call(this, p, ...r); };
const o = Object.fromEntries(opts.filter((a) => a !== 'zeig').map((a) => [a, true]));
const fig = erstelle({ ...STILE[3], _ss: 2 }, o), GLIEDER = [['oberarm', 'unterarm', MASSE.oberarm], ['unterarm', 'hand', MASSE.unterarm], ['oberschenkel', 'unterschenkel', MASSE.oberschenkel], ['unterschenkel', 'fuss', MASSE.unterschenkel]];
const AUSNAHME = M.FUSS_FREI ?? [];                                     // Haltungen, in denen die Füße absichtlich nicht am Boden stehen (Knien, Sinken)
for (const p of Object.keys(POSEN)) for (const g of fig.gesichter) {
  wo = `${p}/${g}`; fig.pose(p).gesicht(g).aktualisiere(); const w = fig.punkte();
  if (opts.includes('zeig') && g === fig.gesichter[0]) console.log(p, ['oberarm_L', 'hand_L', 'oberarm_R', 'hand_R', 'kopf'].map((n) => `${n} ${w[n].p.map((v) => v.toFixed(0))}`).join(' | '));
  for (const X of ['L', 'R']) {
    for (const [a, b, soll] of GLIEDER) { const u = w[`${a}_${X}`].p, v = w[`${b}_${X}`].p, l = Math.hypot(u[0] - v[0], u[1] - v[1]); if (Math.abs(l - soll) > 0.5) melde(`${p}: ${a}_${X} ist ${l.toFixed(0)} statt ${soll} lang`); }
    const s = X === 'L' ? 1 : -1; if (s * (w['oberarm_' + X].p[0] - w.brust.p[0]) < 40) melde(`${p}: Schulter ${X} auf der falschen Seite`);
    if (!AUSNAHME.includes(p) && Math.abs(w['fuss_' + X].p[1] - (fig.fussHoehe?.(p) ?? MASSE.knoechel)) > 3) melde(`${p}: Fuß ${X} nicht am Boden (${(w['fuss_' + X].p[1] - (fig.fussHoehe?.(p) ?? MASSE.knoechel)).toFixed(1)})`);
  }
  for (const n in fig.knochen) { const gr = GRENZEN[n.split('_')[0]]; if (gr && Math.abs(fig.knochen[n].rotation.z) > gr - 1e-6) melde(`${p}: ${n} am Anschlag`); }
}
fs.rmSync(tmp, { recursive: true, force: true });
for (const [t, n] of fehler) console.log('FEHLER', t, `(${n}x)`); console.log(fehler.size ? `${fehler.size} Fehlerarten` : 'OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung'); process.exitCode = fehler.size ? 1 : 0;
