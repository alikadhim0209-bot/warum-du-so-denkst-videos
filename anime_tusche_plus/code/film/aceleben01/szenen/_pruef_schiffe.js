// _pruef_schiffe.js – Probe des unabhängigen Prüfers für das Paket „schiffe“ (flach2d/schiffe_ace_plus.js). Gehört nicht zum Film.
// Aufruf:  node render/render.mjs film/aceleben01 --bild N --param "o=test:pruef_schiffe;ohneut:1;a:<ansicht>" --aus ausgabe/aceleben01/pruef_schiffe/<name>.png
// Zeit: t läuft ab satz(1).start. Bild N = Sekunde × 30.
// Ansichten a:
//   ber1 … ber5   die fünf Beispiele aus dem Bericht des Bauers, Wort für Wort (Import, Aufruf, Zahlen). z:<zeit> wählt die Tageszeit von meer.js.
//   frei          ein Schiff allein mit eigenem Wasser auf hellem Grund. s:1..4, ms, an:bug, seg, hm, nass, au, fl, gi, nei, br, fe, sch (schicht), zoom, kx, ky
//   punkte        Schiff s:1..4 auf meer.js, kleine Figuren auf ALLEN Punkten (Seitenansicht)
//   klein         F04 letzte Totale: Feuer-Boot klein, dahinter Schiff S1 klein (haupt) und fern
//   masse         schreibt Punkte und Rahmen aller vier Schiffe bei Massstab 1 in den Render-Ausdruck
import * as THREE from 'three';
import { erstelleWhitebeardSchiff, erstelleFeuerboot, erstelleSpadeSchiff, erstelleKriegsschiff, punktWelt, setzeSchiff, SCHIFFE_ACE } from '/flach2d/schiffe_ace_plus.js';
import { stelle, stellePaar, anBord } from './_schiffe_ace.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleMarine } from '/flach2d/figur_marine_plus.js';
import { baue as baueMeer } from '../orte/meer.js';
import { satz } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { ruhe, gefuehl, fertig, schauZu, kopfPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, gruppe } from './hilf_plus.js';

const WL = 315;
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const ERZ = { 1: erstelleWhitebeardSchiff, 2: erstelleFeuerboot, 3: erstelleSpadeSchiff, 4: erstelleKriegsschiff };
const HH = { 1: 250, 2: 110, 3: 200, 4: 240 }, MS = { 1: 0.30, 2: 0.5, 3: 0.78, 4: 0.30 };
const num = (v, d) => (v == null || v === '' ? d : Number(v));

export const szenen = [
  { id: 'pruef_schiffe', von: 1, bis: 5, ut: 'aus',
    baue(b) {
      const a = b.o.a ?? 'frei', T0 = satz(1).start, o = b.o;
      const figs = []; let kam = { x: 540, y: 960, zoom: 1 }, bild = () => {}, ort = null;
      if (o.zoom) kam.zoom = Number(o.zoom); if (o.kx) kam.x = Number(o.kx); if (o.ky) kam.y = Number(o.ky);

      if (a === 'masse') {
        b.hintergrund = new THREE.Color(0xcfe3ee);
        for (const n of [1, 2, 3, 4]) for (const an of ['seite', 'bug']) {
          const s = stelle(b, ERZ[n], { x: 0, y: 0, massstab: 1, ebene: 40, zustand: { ansicht: an, wasser: 0, flamme: n === 2 ? 1 : undefined } });
          const p = s.punkte(), box = new THREE.Box3().setFromObject(s.wurzel);
          console.log(`MASSE S${n} ${an}: x ${Math.round(box.min.x)} bis ${Math.round(box.max.x)}, y ${Math.round(box.min.y)} bis ${Math.round(box.max.y)} | ` + Object.keys(p).map((k) => `${k} [${Math.round(p[k].p[0])}, ${Math.round(p[k].p[1])}]`).join(', '));
          s.wurzel.visible = false;
        }
        console.log('MASSE SCHIFFE_ACE ' + JSON.stringify(SCHIFFE_ACE));
        return { zeichne() {} };
      }

      if (a === 'frei') {
        b.hintergrund = new THREE.Color(0xcfe3ee);
        const hg = gruppe(b, 5); hg.add(flaeche(b.stil, R(-3000, -3000, 4000, 5000), 0xcfe3ee, { ordnung: 0 }));
        hg.add(flaeche(b.stil, R(-3000, -3000, 4000, 404), 0x5f95b4, { ordnung: 1 }));
        const n = num(o.s, 1), ms = num(o.ms, MS[n]);
        const s = stelle(b, ERZ[n], { x: num(o.x, 540), y: 400 + HH[n] * ms, massstab: ms, ebene: 40, ...(o.sch ? { schicht: o.sch } : {}), ...(o.var ? { variante: o.var } : {}), ...(o.str ? { strich: Number(o.str) } : {}), zustand: { ansicht: o.an ?? 'seite', wasser: num(o.w, 1) } });
        bild = (t) => {
          const z = { wiegen: t * 1.2, wind: t * 2, flagge: t * 4, flammeT: t, nassT: t, lichtT: t };
          for (const [k, name] of [['seg', 'segel'], ['hm', 'halbmast'], ['nass', 'nass'], ['au', 'auftauchen'], ['fl', 'flamme'], ['gi', 'gischt'], ['nei', n === 2 ? 'neigung' : 'neig'], ['br', 'bruch'], ['fe', 'segelFetzen']]) if (o[k] != null) z[name] = Number(o[k]);
          setzeSchiff(s, z);
        };
      } else {
        const zeit = o.z ?? 'tag';
        ort = legeOrt(b, baueMeer, { zeit, ...(o.gew ? { gewitter: true } : {}) });
        if (a === 'ber1') {                                                 // BEISPIEL 1 aus dem Bericht, Wort für Wort
          const ms = 0.78;
          const paar = stellePaar(b, erstelleSpadeSchiff, { x: 420, y: WL + 200 * ms, massstab: ms, zustand: { wasser: 0 } });
          const ace = figur(b, erstelleAce, { massstab: 0.45, ebene: 62, name: 'ace', schatten: false });
          figs.push(ace);
          bild = (t, tf) => { setzeSchiff(paar, { wiegen: t * 1.2, wind: t * 2, flagge: t * 4 }); anBord(ace, paar[0], 'stand', tf, { seed: 2 }); gefuehl(ace, 'ernst'); };
        } else if (a === 'ber2') {                                          // BEISPIEL 2 (ruhig und Sturm)
          const sturm = zeit === 'sturm';
          const paar = stellePaar(b, erstelleFeuerboot, { x: 700, y: WL + 110 * 0.5, massstab: 0.5, zustand: { wasser: 0 } });
          const ace = figur(b, erstelleAce, { massstab: 0.45, ebene: 60, name: 'ace', schatten: false });
          figs.push(ace);
          bild = (t, tf) => {
            if (!sturm) setzeSchiff(paar, { wiegen: t * 1.3, wind: t * 2, flagge: t * 5, flamme: num(o.fl, 1), flammeT: t, gischt: num(o.gi, 0.6), neigung: 0 });
            else setzeSchiff(paar, { wiegen: t * 2.2, wind: t * 2, flagge: t * 5, flamme: 1, flammeT: t, gischt: 1, neigung: 0.16 + 0.08 * Math.sin(t * 1.7) }, { y: WL + 110 * 0.5 + 40 + 30 * Math.sin(t * 1.7) });
            anBord(ace, paar[0], 'stand', tf, { seed: 2 }); gefuehl(ace, 'ernst');
          };
        } else if (a === 'ber3') {                                          // BEISPIEL 3: taucht auf, a läuft 0 → 1 in 3 s (oder fest mit au:)
          const paar = stellePaar(b, erstelleWhitebeardSchiff, { x: 540, y: WL + 250 * 0.45, massstab: 0.45, zustand: { ansicht: o.an ?? 'bug', wasser: 1, wasserFarbe: 0x4a94c8 } });
          const wb = figur(b, erstelleWhitebeard, { massstab: 0.30 * FILM_MASSSTAB, ebene: 60, name: 'whitebeard', waffe: true, schatten: false });
          figs.push(wb);
          bild = (t, tf) => {
            const au = o.au != null ? Number(o.au) : Math.max(0, Math.min(1, t / 3));
            setzeSchiff(paar, { auftauchen: au, nass: 1, nassT: t, wiegen: t * 1.2, wind: t * 2, flagge: t * 4 });
            anBord(wb, paar[0], 'stand', tf, { seed: 3 }); gefuehl(wb, 'ernst');
          };
        } else if (a === 'ber4') {                                          // BEISPIEL 4: Kriegsschiff fällt
          const ms = 0.45;
          const paar = stellePaar(b, erstelleKriegsschiff, { x: 420, y: WL + 240 * ms, massstab: ms, zustand: { wasser: 0, ansicht: o.an ?? 'seite' } });
          const ruffy = figur(b, erstelleRuffy17x, { massstab: 0.3, ebene: 60, name: 'ruffy', schatten: false });
          figs.push(ruffy);
          bild = (t, tf) => {
            setzeSchiff(paar, { neig: num(o.nei, -0.5), bruch: num(o.br, 0.55), segelFetzen: num(o.fe, 1), wiegen: t * 1.2, wind: t * 2, flagge: t * 4 }, { y: num(o.y, 1150) });
            anBord(ruffy, paar[0], 'stand', tf, { seed: 4 }); gefuehl(ruffy, 'schrei');
          };
        } else if (a === 'ber5') {                                          // BEISPIEL 5: fern, ohne Schichten (dazu S1 fern)
          const fern = stelle(b, erstelleKriegsschiff, { x: 500, y: 600, massstab: 0.12, ebene: 30, variante: 'fern', zustand: { wasser: 0, farbe: 0x2a3348 } });
          const f2 = stelle(b, erstelleWhitebeardSchiff, { x: 860, y: 640, massstab: 0.09, ebene: 29, variante: 'fern', zustand: { wasser: 0, farbe: 0x2a3348 } });
          const f3 = stelle(b, erstelleKriegsschiff, { x: 180, y: 660, massstab: 0.08, ebene: 29, variante: 'fern', zustand: { wasser: 0, farbe: 0x2a3348 } });
          bild = (t) => { setzeSchiff(fern, { lichtT: t, suchlicht: 1 }); setzeSchiff(f2, { flagge: t * 4, wiegen: t }); setzeSchiff(f3, { lichtT: t + 3, suchlicht: 1, wiegen: t }); };
        } else if (a === 'punkte') {
          const n = num(o.s, 1), ms = num(o.ms, n === 2 ? 0.5 : 0.42);
          const paar = stellePaar(b, ERZ[n], { x: num(o.x, 470), y: WL + HH[n] * ms, massstab: ms, zustand: { wasser: 0 } });
          const namen = Object.keys(paar[0].punkte()).filter((k) => !['wasser', 'mast', 'nest', 'flagge', 'zeichen', 'motor', 'bug', 'kopf'].includes(k) && !(n === 2 && k === 'deck'));
          console.log('PUNKTE S' + n + ': ' + namen.join(', '));
          const fs = namen.map((nm, i) => figur(b, i % 2 ? erstelleMarine : erstelleAce, { massstab: num(o.fm, 0.2), ebene: 59 + (i % 3), name: 'p_' + nm, schatten: false, ...(i % 2 ? { nr: 0 } : {}) }));
          figs.push(...fs);
          bild = (t, tf) => { setzeSchiff(paar, { wiegen: t * 1.2, wind: t * 2, flagge: t * 4, flammeT: t }); fs.forEach((f, i) => anBord(f, paar[0], namen[i], tf, { seed: 11 + i })); };
        } else if (a === 'klein') {
          const s1 = stelle(b, erstelleWhitebeardSchiff, { x: 300, y: 560 + 250 * 0.16, massstab: 0.16, ebene: 35, zustand: { wasser: 0 } });
          const s1f = stelle(b, erstelleWhitebeardSchiff, { x: 860, y: 640, massstab: 0.07, ebene: 30, variante: 'fern', zustand: { wasser: 0, farbe: 0x6c5a7c } });
          const ms = 0.22, paar = stellePaar(b, erstelleFeuerboot, { x: 620, y: WL + 110 * ms, massstab: ms, zustand: { wasser: 0 } });
          const ace = figur(b, erstelleAce, { massstab: 0.45 * ms / 0.5, ebene: 60, name: 'ace', schatten: false });
          figs.push(ace);
          bild = (t, tf) => {
            setzeSchiff(s1, { wiegen: t * 1.1, wind: t * 2, flagge: t * 4 }); setzeSchiff(s1f, { wiegen: t, flagge: t * 4 });
            setzeSchiff(paar, { wiegen: t * 1.3, wind: t * 2, flagge: t * 5, flamme: 1, flammeT: t, gischt: 0.6, neigung: 0 });
            anBord(ace, paar[0], 'stand', tf, { seed: 2 });
          };
        }
      }
      return { zeichne(tf) {
        const t = tf - T0;
        if (ort) ort.zeichne(t);
        bild(t, tf);
        kamera(b, tf, [{ t: -1, x: kam.x, y: kam.y, zoom: kam.zoom }]);
        figs.forEach((f) => { if (f.wurzel.visible) fertig(f); });
      } };
    } },
];
void schauZu; void kopfPunkt; void ruhe;
