// pruef_skelett.mjs – prüft Haltungen und Testfilm ohne Rendern. Aufruf: node pruef_skelett.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const F = path.resolve(import.meta.dirname, '../flach2d'), HIER = import.meta.dirname, THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../node_modules/three');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skelett-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
for (const [o, l] of [[F, ['figur_muster', 'tusche_plus', 'tusche2d', 'form2d', 'stile', 'welt_hafen']], [HIER, ['film']]]) for (const n of l) fs.writeFileSync(`${tmp}/${n}.js`, fs.readFileSync(`${o}/${n}.js`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const { erstelleMuster, GRENZEN } = await lade('figur_muster'), { film } = await lade('film'), { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d');
const fehler = new Map(), melde = (t) => fehler.set(t, (fehler.get(t) || 0) + 1);
let wo = ''; const alt = Tusche.prototype._poly;
Tusche.prototype._poly = function (p, ...r) { if (p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) melde(`${wo}: ungültiger Punkt in ${new Error().stack.split('\n').slice(2, 6).map((l) => l.replace(/.*skelett-[^/]*./, '').replace(')', '')).join(' < ')}`); return alt.call(this, p, ...r); };
const fig = erstelleMuster({ ...STILE[3], _ss: 2 }), GLIEDER = [['oberarm', 'unterarm', 210], ['unterarm', 'hand', 202], ['oberschenkel', 'unterschenkel', 358], ['unterschenkel', 'fuss', 344]];
let vor = null;
function pruefe(name, folge) {
  wo = name; const w = fig.punkte(), grad = {};
  for (const X of ['L', 'R']) {
    for (const [a, b, soll] of GLIEDER) { const p = w[`${a}_${X}`].p, q = w[`${b}_${X}`].p, l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (Math.abs(l - soll) > 0.5) melde(`${name}: ${a}_${X} ist ${l.toFixed(0)} statt ${soll} lang`); }
    const s = X === 'L' ? 1 : -1; if (s * (w['oberarm_' + X].p[0] - w.brust.p[0]) < 60) melde(`${name}: Schulter ${X} auf der falschen Seite`);
    const f = w['fuss_' + X].p; if (Math.abs(f[1] - 80) > 3) melde(`${name}: Fuß ${X} nicht am Boden (${(f[1] - 80).toFixed(1)})`);
    if (folge && vor) { if (Math.hypot(f[0] - vor.w['fuss_' + X].p[0], f[1] - vor.w['fuss_' + X].p[1]) > 1) melde(`${name}: Fuß ${X} rutscht`); }
  }
  for (const n in fig.knochen) { const g = GRENZEN[n.split('_')[0]], r = fig.knochen[n].rotation.z; grad[n] = r; if (g && Math.abs(r) > g - 1e-6) melde(`${name}: ${n} am Anschlag`); if (folge && vor && Math.abs(r - vor.grad[n]) > 0.36) melde(`${name}: ${n} springt ${((r - vor.grad[n]) * 57.3).toFixed(0)}°`); }
  vor = { w, grad };
}
for (const p of ['stehen', 'winken']) for (const g of fig.gesichter) { wo = `${p}/${g}`; fig.pose(p).gesicht(g).aktualisiere(); pruefe(wo, false); }
const { Hafenstadt } = await lade('welt_hafen'), welt = new Hafenstadt({ ...STILE[3], _ss: 2 }, { add() {} });
vor = null; for (let i = 0; i < 120; i++) { wo = 'Film'; film(fig, i / 30); pruefe('Film', true); wo = 'Welt'; welt.zeichne(i / 30); }
fs.rmSync(tmp, { recursive: true, force: true });
for (const [t, n] of fehler) console.log('FEHLER', t, `(${n}x)`); console.log(fehler.size ? `${fehler.size} Fehlerarten` : 'OK: Skelett, Gelenkgrenzen, Füße, Bewegung und Formen in Ordnung'); process.exitCode = fehler.size ? 1 : 0;
