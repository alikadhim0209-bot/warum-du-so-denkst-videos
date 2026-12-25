// pruef_skelett.mjs – prüft alle Haltungen von Blackbeard (Tusche Plus) ohne Rendern, in beiden Outfits. Aufruf: node blaetter/blackbeard_plus/pruef_skelett.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const F = path.resolve(import.meta.dirname, '../../flach2d'), THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../../node_modules/three');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skelett-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
for (const n of ['figur_blackbeard_plus', 'tusche_plus', 'tusche2d', 'form2d', 'stile']) fs.writeFileSync(`${tmp}/${n}.js`, fs.readFileSync(`${F}/${n}.js`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const { erstelleBlackbeard, GRENZEN, POSEN, MASSE, VERKUERZT } = await lade('figur_blackbeard_plus'), { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d');
const fehler = new Map(), melde = (t) => fehler.set(t, (fehler.get(t) || 0) + 1);
let wo = ''; const alt = Tusche.prototype._poly;
Tusche.prototype._poly = function (p, ...r) { if (p.length < 3 || p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) melde(`${wo}: kaputte Form`); return alt.call(this, p, ...r); };
const GLIEDER = [['oberarm', 'unterarm', MASSE.oberarm], ['unterarm', 'hand', MASSE.unterarm], ['oberschenkel', 'unterschenkel', MASSE.oberschenkel], ['unterschenkel', 'fuss', MASSE.unterschenkel]];
// Zustände, mit denen jede Pose zusätzlich gezeichnet wird (Mund offen, Finsternis, Wind, Kopf gedreht, Dinge in der Hand)
const ZUSATZ = [{}, { mundAuf: 1 }, { dunkel: 0.5, dunkelT: 1.3 }, { dunkel: 1, dunkelHand: 'beide', dunkelT: 2.2 }, { wind: 1, windY: -1, dreh: 0.4, nick: -1 }, { wind: -1, dreh: -0.4, nick: 1, wackel: 1, lid: 0 }, { halt: { L: 'teller', R: 'kuchen' } }, { hand: { L: 'zeigen', R: 'faust' } }, { hand: { L: 'offen', R: 'zeigen' }, dunkel: 0.8 }];
for (const outfit of ['bord', 'mantel']) {
  const fig = erstelleBlackbeard({ ...STILE[3], _ss: 2 }, { outfit });
  for (const p of Object.keys(POSEN)) for (const g of fig.gesichter) for (const [zi, zu] of ZUSATZ.entries()) {
    if (zi && g !== 'standard' && g !== 'lachen') continue;
    wo = `${outfit}/${p}/${g}/${zi}`; fig.pose(p).gesicht(g); Object.assign(fig.zustand, { mundAuf: 0, dunkel: 0, wind: 0, windY: 0, dreh: 0, wackel: 0 }, JSON.parse(JSON.stringify(zu))); fig.aktualisiere();
    if (zi) continue;
    const w = fig.punkte(), kurz = VERKUERZT.includes(p);
    for (const X of ['L', 'R']) {
      for (const [a, b, soll] of GLIEDER) {
        const u = w[`${a}_${X}`].p, v = w[`${b}_${X}`].p, l = Math.hypot(u[0] - v[0], u[1] - v[1]);
        if (kurz && a === 'oberschenkel') { if (l > soll + 0.5) melde(`${p}: ${a}_${X} ist ${l.toFixed(0)}, länger als ${soll}`); continue; }
        if (Math.abs(l - soll) > (kurz ? 6 : 0.5)) melde(`${p}: ${a}_${X} ist ${l.toFixed(0)} statt ${soll} lang`);
      }
      const s = X === 'L' ? 1 : -1; if (s * (w['oberarm_' + X].p[0] - w.brust.p[0]) < 60) melde(`${p}: Schulter ${X} auf der falschen Seite`);
      if (s * w['hand_' + X].p[0] < 0) melde(`${p}: Hand ${X} über der Körpermitte`);
      if (Math.abs(w['fuss_' + X].p[1] - MASSE.knoechel) > 3) melde(`${p}: Fuß ${X} nicht am Boden (${(w['fuss_' + X].p[1] - MASSE.knoechel).toFixed(1)})`);
    }
    for (const n in fig.knochen) { const gr = GRENZEN[n.split('_')[0]]; if (gr && Math.abs(fig.knochen[n].rotation.z) > gr - 1e-6) melde(`${p}: ${n} am Anschlag`); }
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
for (const [t, n] of fehler) console.log('FEHLER', t, `(${n}x)`); console.log(fehler.size ? `${fehler.size} Fehlerarten` : 'OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung');
process.exitCode = fehler.size ? 1 : 0;
