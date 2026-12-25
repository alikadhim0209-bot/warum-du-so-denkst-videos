// pruef_skelett.mjs (neuewelt_plus) – prüft alle Haltungen einer Figur ohne Rendern. Aufruf: node pruef_skelett.mjs <jinbe|doflamingo|law|katakuri|bigmom|kaido>
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const NAME = process.argv[2] || 'jinbe', MODS = { jinbe: ['figur_jinbe_plus', 'erstelleJinbe'], doflamingo: ['figur_doflamingo_plus', 'erstelleDoflamingo'], law: ['figur_law_plus', 'erstelleLaw'], katakuri: ['figur_katakuri_plus', 'erstelleKatakuri'], bigmom: ['figur_bigmom_plus', 'erstelleBigMom'], kaido: ['figur_kaido_plus', 'erstelleKaido'] };
const [DATEI, FUNK] = MODS[NAME];
const F = path.resolve(import.meta.dirname, '../../flach2d'), THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../../node_modules/three');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skelett-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
for (const n of [DATEI, 'hilf_dorf_plus', 'hilf_neuewelt_plus', 'tusche_plus', 'tusche2d', 'form2d', 'stile']) fs.writeFileSync(`${tmp}/${n}.js`, fs.readFileSync(`${F}/${n}.js`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const M = await lade(DATEI), { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d'), { GRENZEN } = await lade('hilf_neuewelt_plus');
const fehler = new Map(), melde = (t) => fehler.set(t, (fehler.get(t) || 0) + 1);
let wo = ''; const alt = Tusche.prototype._poly;
Tusche.prototype._poly = function (p, ...r) { if (p.length < 3 || p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) melde(`${wo}: kaputte Form`); return alt.call(this, p, ...r); };
const fig = M[FUNK]({ ...STILE[3], _ss: 2 }), POSEN = M.POSEN, m = fig.masse, GLIEDER = [['oberarm', 'unterarm', m.oberarm], ['unterarm', 'hand', m.unterarm], ['oberschenkel', 'unterschenkel', m.oberschenkel], ['unterschenkel', 'fuss', m.unterschenkel]];
for (const p of Object.keys(POSEN)) for (const g of fig.gesichter) {
  wo = `${p}/${g}`; fig.pose(p).gesicht(g).aktualisiere(); const w = fig.punkte(), Gr = Object.assign({}, GRENZEN, M.GRENZEN_EXTRA ?? {});
  for (const X of ['L', 'R']) {
    for (const [a, b, soll] of GLIEDER) { const u = w[`${a}_${X}`].p, v = w[`${b}_${X}`].p, l = Math.hypot(u[0] - v[0], u[1] - v[1]); if (Math.abs(l - soll) > 0.5) melde(`${p}: ${a}_${X} ist ${l.toFixed(0)} statt ${soll.toFixed(0)} lang`); }
    const s = X === 'L' ? 1 : -1; if (!POSEN[p].frei && s * (w['oberarm_' + X].p[0] - w.brust.p[0]) < 60) melde(`${p}: Schulter ${X} auf der falschen Seite`);
    if (!POSEN[p].frei && Math.abs(w['fuss_' + X].p[1] - fig.boden) > 3) melde(`${p}: Fuß ${X} nicht am Boden (${(w['fuss_' + X].p[1] - fig.boden).toFixed(1)})`);
  }
  for (const n in fig.knochen) { const gr = Gr[n.split('_')[0]]; if (gr && Math.abs(fig.knochen[n].rotation.z) > gr - 1e-6) melde(`${p}: ${n} am Anschlag`); }
}
fs.rmSync(tmp, { recursive: true, force: true });
for (const [t, n] of fehler) console.log('FEHLER', t, `(${n}x)`); console.log(fehler.size ? `${fehler.size} Fehlerarten` : 'OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung'); process.exitCode = fehler.size ? 1 : 0;
