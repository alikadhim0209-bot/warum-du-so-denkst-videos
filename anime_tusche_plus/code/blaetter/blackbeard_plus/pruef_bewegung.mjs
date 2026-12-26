// pruef_bewegung.mjs – spielt Blackbeards Abläufe mit dem ECHTEN Film-Motor (film/aceleben01/motor/bewegung_plus.js) Bild für Bild durch,
// ohne zu rendern (30 Bilder je Sekunde). Aufruf: node blaetter/blackbeard_plus/pruef_bewegung.mjs
// Geprüft wird je Bild: Gelenkgrenzen (pruefeGrenzen, dieselbe Prüfung wie fertig()), Sprung der Hand von Bild zu Bild,
// Hand auf der eigenen Körperseite, beim Gehen zusätzlich: Hand bleibt außen neben dem Bauch, die Füße kreuzen nicht.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const CODE = path.resolve(import.meta.dirname, '../..'), F = CODE + '/flach2d', M = CODE + '/film/aceleben01/motor', THREE = process.env.THREE_PFAD || CODE + '/node_modules/three';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bewegung-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
for (const n of ['figur_blackbeard_plus', 'tusche_plus', 'tusche2d', 'form2d', 'stile']) fs.writeFileSync(`${tmp}/${n}.js`, fs.readFileSync(`${F}/${n}.js`, 'utf8').replace(/from 'three'/g, `from ${url}`));
for (const n of ['bewegung_plus', 'zeit']) fs.writeFileSync(`${tmp}/${n}.js`, fs.readFileSync(`${M}/${n}.js`, 'utf8'));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const { erstelleBlackbeard, FILM_MASSSTAB, gehOpt, gehArme } = await lade('figur_blackbeard_plus'), { STILE } = await lade('stile');
const B = await lade('bewegung_plus');
const MS = 0.42 * FILM_MASSSTAB, BO = 400;
const neu = (outfit) => { const f = erstelleBlackbeard({ ...STILE[3], _ss: 2 }, { x: 400, y: BO, massstab: MS, outfit }); f.name = outfit; f.pose('stehen'); return f; };
const fehler = [];
/** Ablauf durchspielen. je(fig, t) setzt die Figur für die Zeit t. opt.gehen: Hände außen, Füße nicht über Kreuz. */
function lauf(name, fig, t0, t1, je, { gehen = false, sprung = 60 } = {}) {
  let alt = null, maxS = 0, woS = '', warn = new Set(), minHand = 1e9, minFuss = 1e9, n = 0;
  for (let i = Math.round(t0 * 30); i <= Math.round(t1 * 30); i++, n++) {
    const t = i / 30; je(fig, t);
    for (const g of B.pruefeGrenzen(fig)) warn.add(g);
    const W = fig.punkte(), h = { L: [...W.hand_L.p], R: [...W.hand_R.p] };
    for (const X of ['L', 'R']) {
      const s = X === 'L' ? 1 : -1;
      minHand = Math.min(minHand, s * h[X][0]);
      if (alt) { const d = Math.hypot(h[X][0] - alt[X][0], h[X][1] - alt[X][1]); if (d > maxS) { maxS = d; woS = `${X} bei ${t.toFixed(2)} s`; } }
    }
    minFuss = Math.min(minFuss, W.fuss_L.p[0] - W.fuss_R.p[0]);
    alt = h;
  }
  const f = [];
  if (warn.size) f.push('Gelenke über der Grenze: ' + [...warn].join(', '));
  if (maxS > sprung) f.push(`Hand springt ${maxS.toFixed(0)} in einem Bild`);
  if (minHand < (gehen ? 250 : 0)) f.push(`Hand zu weit innen (${minHand.toFixed(0)})`);
  if (gehen && minFuss < 0) f.push(`Füße über Kreuz (${minFuss.toFixed(0)})`);
  console.log(`${f.length ? 'FEHLER' : 'gut   '} ${name.padEnd(46)} ${n} Bilder · größter Handweg je Bild ${maxS.toFixed(0)} (${woS}) · Hand mindestens ${minHand.toFixed(0)} von der Mitte${gehen ? ` · Füße mindestens ${minFuss.toFixed(0)} auseinander` : ''}${f.length ? ' · ' + f.join(' · ') : ''}`);
  if (f.length) fehler.push(name);
}
const folge = (liste) => (fig, t) => { B.ruhe(fig, t, { seed: 3, x: 400, y: BO }); B.posenFolge(fig, t, liste); };
for (const outfit of ['bord', 'mantel']) {
  const fig = neu(outfit);
  lauf(`${outfit}: stehen → essen → lachen → stehen`, fig, 0, 5.4, folge([{ t: 0.3, pose: 'stehen' }, { t: 1.0, pose: 'essen', halte: 1.5 }, { t: 3.1, pose: 'lachen', halte: 1.3 }, { t: 5.0, pose: 'stehen' }]));
  lauf(`${outfit}: kuchen → essen → lachen_teller → abwinken_teller → stehen`, fig, 0, 6.4, folge([{ t: 0.3, pose: 'kuchen' }, { t: 1.0, pose: 'essen', halte: 1.2 }, { t: 2.9, pose: 'lachen_teller', halte: 1.0 }, { t: 4.4, pose: 'abwinken_teller', halte: 0.6 }, { t: 5.8, pose: 'stehen' }]));
  lauf(`${outfit}: essen schnell (0,3 s hin, 0,3 s zurück)`, fig, 0, 2.2, folge([{ t: 0.3, pose: 'kuchen' }, { t: 0.6, pose: 'essen', halte: 0.6 }, { t: 1.5, pose: 'kuchen' }]), { sprung: 110 });
  lauf(`${outfit}: stehen → abwinken → stehen`, fig, 0, 3.4, folge([{ t: 0.3, pose: 'stehen' }, { t: 0.9, pose: 'abwinken', halte: 1.6 }, { t: 3.2, pose: 'stehen' }]));
  lauf(`${outfit}: lauern → hand_reichen_L`, fig, 0, 3.4, folge([{ t: 0.3, pose: 'stehen' }, { t: 0.9, pose: 'lauern', halte: 1.4 }, { t: 3.2, pose: 'hand_reichen_L', halte: 2 }]));
  lauf(`${outfit}: lauern → hand_reichen`, fig, 0, 3.4, folge([{ t: 0.3, pose: 'lauern', halte: 1.4 }, { t: 2.6, pose: 'hand_reichen', halte: 2 }]));
  lauf(`${outfit}: stehen → sitzen → sitzen_reichen → sitzen → stehen`, fig, 0, 5.2, folge([{ t: 0.3, pose: 'stehen' }, { t: 1.2, pose: 'sitzen', halte: 0.8 }, { t: 2.7, pose: 'sitzen_reichen', halte: 0.8 }, { t: 4.0, pose: 'sitzen' }, { t: 4.9, pose: 'stehen' }]));
  lauf(`${outfit}: sitzen → sitzen_reichen_L → sitzen`, fig, 0, 4.2, folge([{ t: 0.3, pose: 'sitzen', halte: 0.8 }, { t: 1.8, pose: 'sitzen_reichen_L', halte: 0.8 }, { t: 3.4, pose: 'sitzen' }]));
  lauf(`${outfit}: sprechen mit Geste L, winken R, zeigen L`, fig, 0, 6, (f, t) => {
    B.ruhe(f, t, { seed: 3, x: 400, y: BO }); B.sprechen(f, t, [{ w: 'Zehahaha', s: 0.5, e: 1.2 }, { w: 'Kommandant', s: 1.4, e: 2.1 }], { geste: 'L' });
    B.winken(f, t, 'R', Math.max(0, Math.min(1, Math.min((t - 2.4) / 0.3, (4.0 - t) / 0.3)))); B.zeigen(f, 'L', [900, BO + 760], Math.max(0, Math.min(1, Math.min((t - 4.2) / 0.3, (5.8 - t) / 0.3))));
  });
  lauf(`${outfit}: gehen nach rechts mit gehOpt + gehArme`, fig, 0, 4.4, (f, t) => { B.gehen(f, t, { x0: 230, x1: 820, t0: 0.4, t1: 4.0, seed: 3, ...gehOpt(f) }); gehArme(f); }, { gehen: true });
  lauf(`${outfit}: gehen nach links mit gehOpt + gehArme`, fig, 0, 4.4, (f, t) => { B.gehen(f, t, { x0: 880, x1: 280, t0: 0.4, t1: 4.0, seed: 5, ...gehOpt(f) }); gehArme(f); }, { gehen: true });
  lauf(`${outfit}: gehen langsam (65 px/s) mit gehOpt + gehArme`, fig, 0, 6.4, (f, t) => { B.gehen(f, t, { x0: 300, x1: 690, t0: 0.2, t1: 6.2, seed: 7, ...gehOpt(f) }); gehArme(f); }, { gehen: true });
}
{ // Gegenprobe: gehen() OHNE die Hilfen muss die Fehler zeigen (sonst prüft diese Datei nichts)
  const fig = neu('bord'); const vor = fehler.length;
  lauf('Gegenprobe: gehen ohne Hilfen (muss FEHLER melden)', fig, 0, 4.4, (f, t) => { B.gehen(f, t, { x0: 230, x1: 820, t0: 0.4, t1: 4.0, seed: 3 }); }, { gehen: true });
  if (fehler.length === vor) fehler.push('Gegenprobe hat nichts gefunden'); else fehler.pop();
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(fehler.length ? `${fehler.length} Abläufe mit Fehlern: ${fehler.join(' | ')}` : 'OK: alle Abläufe ohne Gelenk-Warnung, ohne Sprung, Hände auf ihrer Seite');
process.exitCode = fehler.length ? 1 : 0;
