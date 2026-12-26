// pruef_skelett.mjs – prüft alle Haltungen von Thatch (Tusche Plus) ohne Rendern. Aufruf (aus code/): node blaetter/thatch_plus/pruef_skelett.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const F = path.resolve(import.meta.dirname, '../../flach2d'), THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../../node_modules/three');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skelett-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
for (const n of ['figur_thatch_plus', 'hilf_mensch_plus', 'tusche_plus', 'tusche2d', 'form2d', 'stile']) fs.writeFileSync(`${tmp}/${n}.js`, fs.readFileSync(`${F}/${n}.js`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const { erstelleThatch, GRENZEN, POSEN, MASSE, LUFT } = await lade('figur_thatch_plus'), { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d');
const fehler = new Map(), melde = (t) => fehler.set(t, (fehler.get(t) || 0) + 1);
let wo = ''; const alt = Tusche.prototype._poly;
Tusche.prototype._poly = function (p, ...r) { if (p.length < 3 || p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) melde(`${wo}: kaputte Form`); return alt.call(this, p, ...r); };
const GLIEDER = [['oberarm', 'unterarm', MASSE.oberarm], ['unterarm', 'hand', MASSE.unterarm], ['oberschenkel', 'unterschenkel', MASSE.oberschenkel], ['unterschenkel', 'fuss', MASSE.unterschenkel]];
// Zustände, mit denen jede Pose zusätzlich gezeichnet wird (Mund offen, Wind, Kopf gedreht, Hände, ferner Arm, Fass)
const ZUSATZ = [{}, { mundAuf: 1 }, { wind: 1, windY: -1, dreh: 0.45 }, { wind: -1, windY: 1, dreh: -0.45, lid: 0 }, { hand: { L: 'offen', R: 'halten' } }, { hand: { L: 'faust', R: 'locker' }, arm: { L: 'ganz_hinten', R: 'vor' } },
  { arm: { L: 'vor', R: 'ganz_hinten' }, bein: { L: 1, R: 0 } }, { fass: 1 }];
for (const stiefel of ['hoch', 'kurz']) {
  const fig = erstelleThatch({ ...STILE[3], _ss: 2 }, { stiefel });
  for (const p of Object.keys(POSEN)) for (const g of fig.gesichter) for (const [zi, zu] of ZUSATZ.entries()) {
    wo = `${stiefel}/${p}/${g}/${zi}`;
    try { fig.pose(p).gesicht(g); Object.assign(fig.zustand, { mundAuf: 0, wind: 0, windY: 0, dreh: 0, lid: 1 }, JSON.parse(JSON.stringify(zu))); fig.aktualisiere(); }
    catch (e) { melde(`${wo}: Ausnahme ${e.message} ${(e.stack || '').split('\n').slice(1, 3).join('|').replace(/file:[^ ]*\//g, '')}`); continue; }
    if (fig.zustand.arm.L === 'kein' || fig.zustand.arm.R === 'kein') melde(`${p}: Z.arm nach dem Zeichnen nicht zurückgestellt`);
    if (zi) continue;
    const w = fig.punkte();
    for (const X of ['L', 'R']) {
      for (const [a, b, soll] of GLIEDER) { const u = w[`${a}_${X}`].p, v = w[`${b}_${X}`].p, l = Math.hypot(u[0] - v[0], u[1] - v[1]); if (Math.abs(l - soll) > 0.5) melde(`${p}: ${a}_${X} ist ${l.toFixed(0)} statt ${soll} lang`); }
      const s = X === 'L' ? 1 : -1; if (s * (w['oberarm_' + X].p[0] - w.brust.p[0]) < 60) melde(`${p}: Schulter ${X} auf der falschen Seite`);
      if (s * w['hand_' + X].p[0] < 60) melde(`${p}: Hand ${X} nicht auf ihrer Körperseite (${w['hand_' + X].p[0].toFixed(0)})`);
      if (s * (w['unterarm_' + X].p[0] - w['oberarm_' + X].p[0]) < -20) melde(`${p}: Ellbogen ${X} zeigt nach innen`);
      if (!LUFT.includes(p) && Math.abs(w['fuss_' + X].p[1] - MASSE.knoechel) > 3) melde(`${p}: Fuß ${X} nicht am Boden (${(w['fuss_' + X].p[1] - MASSE.knoechel).toFixed(1)})`);
    }
    for (const n in fig.knochen) { const gr = GRENZEN[n.split('_')[0]]; if (gr && Math.abs(fig.knochen[n].rotation.z) > gr - 1e-6) melde(`${p}: ${n} am Anschlag`); }
    if (stiefel === 'hoch' && g === 'standard') console.log(`${p}: Ellbogen R ${w.unterarm_R.p.map((v) => v.toFixed(0))} L ${w.unterarm_L.p.map((v) => v.toFixed(0))} · Hand R ${w.hand_R.p.map((v) => v.toFixed(0))} (${w.hand_R.a.toFixed(2)}) L ${w.hand_L.p.map((v) => v.toFixed(0))} (${w.hand_L.a.toFixed(2)})`);
  }
}
// Frucht heben in Schritten: Hand bleibt außen, Ellbogen zeigt nicht nach innen, kein Gelenk am Anschlag, kein Sprung zwischen zwei Schritten
{ const fig = erstelleThatch({ ...STILE[3], _ss: 2 }, {}); let vor = null, zeile = [];
  for (let k = 0; k <= 1.0001; k += 0.05) {
    wo = `hebeFrucht ${k.toFixed(2)}`; fig.pose('stehen').gesicht('standard'); fig.hebeFrucht(k); fig.aktualisiere(); const w = fig.punkte(), h = w.hand_R.p, el = w.unterarm_R.p, sch = w.oberarm_R.p;
    if (h[0] > -150) melde(`${wo}: Hand R zu nah an der Körpermitte (${h[0].toFixed(0)})`);
    if (el[0] - sch[0] > 45) melde(`${wo}: Ellbogen R zeigt nach innen (${(el[0] - sch[0]).toFixed(0)})`);
    if (w.hand_L.p[0] < 60) melde(`${wo}: Hand L nicht auf ihrer Seite`);
    if (vor && Math.hypot(h[0] - vor[0], h[1] - vor[1]) > 90) melde(`${wo}: Hand R springt (${Math.hypot(h[0] - vor[0], h[1] - vor[1]).toFixed(0)} px in einem Schritt)`); vor = [...h];
    for (const n in fig.knochen) { const gr = GRENZEN[n.split('_')[0]]; if (gr && Math.abs(fig.knochen[n].rotation.z) > gr - 1e-6) melde(`${wo}: ${n} am Anschlag (${fig.knochen[n].rotation.z.toFixed(2)})`); }
    if (Math.round(k * 20) % 5 === 0) zeile.push(`k ${k.toFixed(2)}: Hand ${h.map((v) => v.toFixed(0))} Ellbogen ${el.map((v) => v.toFixed(0))}`);
  }
  console.log('hebeFrucht · ' + zeile.join(' · ')); }
fs.rmSync(tmp, { recursive: true, force: true });
for (const [t, n] of fehler) console.log('FEHLER', t, `(${n}x)`); console.log(fehler.size ? `${fehler.size} Fehlerarten` : 'OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung');
process.exitCode = fehler.size ? 1 : 0;
