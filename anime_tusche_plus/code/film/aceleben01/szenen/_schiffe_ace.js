// _schiffe_ace.js – Probebilder für die vier Schiffe S1 bis S4 (flach2d/schiffe_ace_plus.js). Nur zum Prüfen, gehört nicht zum Film.
// Aufruf:  node render/render.mjs film/aceleben01 --bild N --param "o=test:schiffe_ace;ohneut:1;a:<ansicht>" --aus ausgabe/aceleben01/schiffe/<name>.png
// Ansichten (a:…): blatt (alle vier, Standard) · s1 (Whitebeards Schiff auf dem Meer, Whitebeard auf dem Walkopf) · s1bug (von vorn) · s1tauch (taucht auf, Seite) ·
//   s1tauchbug (taucht auf, von vorn) · s1nass (liegt gerade, nass, Halbmast) · s2 (Feuer-Boot am Abend, Ace steht darin) · s2sturm (Sturm, geneigt) · s2bug ·
//   s3 (Spade-Schiff ganz, Ace am Bug, zwei Leute an Deck) · s3nah (Film-Massstab 0,78) · s3bug · s4 (Kriegsschiff, Ruffy am Bug) · s4fall (fällt, bricht, Segel in Fetzen) · fern (S1 und S4 als Schattenriss).
// Zusatz: au:<0..1> setzt bei s1tauch und s1tauchbug den Wert auftauchen (Standard 0.5).
//   p:1 stellt bei s1 und s4 kleine Ace-Figuren auf die übrigen Punkte (deck, reling, heck, deckL, deckR).
// Zeit: t läuft ab satz(1).start. Bild N = Sekunde × 30.
//
// MUSTER FÜR SZENEN (zum Abschreiben): stelle() legt ein Schiff auf eine Ebene. Für Figuren an Bord zwei Schichten bauen (hinten unter, vorn über den Figuren),
//   je Bild setzeSchiff([hinten, vorn], { … }) und die Figur mit anBord(fig, schiff, 'stand', t) auf den Punkt stellen (sie schaukelt mit).
import * as THREE from 'three';
import { erstelleWhitebeardSchiff, erstelleFeuerboot, erstelleSpadeSchiff, erstelleKriegsschiff, punktWelt, setzeSchiff } from '/flach2d/schiffe_ace_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleShanksCrew } from '/flach2d/figur_shankscrew_plus.js';
import { erstelleMarine } from '/flach2d/figur_marine_plus.js';
import { baue as baueMeer } from '../orte/meer.js';
import { satz } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { schriftMesh } from '../motor/buehne2d.js';
import { ruhe, gefuehl, fertig, schauZu, kopfPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, gruppe, setzeEbene } from './hilf_plus.js';

/** Schiff auf die Bühne stellen (wie stelle() in ruffyleben01/szenen/hilf_GH.js). Weitere Optionen (variante, schicht) gehen an den Erzeuger. */
export function stelle(b, erstelle, { x = 540, y = 400, massstab = 0.3, ebene = 40, zustand = {}, ...mehr } = {}) {
  const s = erstelle(b.stil, { x, y, massstab, ...mehr });
  b.ebene(s.wurzel, ebene); setzeEbene(s, ebene); Object.assign(s.zustand, zustand); s.aktualisiere(); s.ebene = ebene;
  return s;
}
/** Schiff in zwei Schichten: [hinten, vorn]. Figuren an Bord liegen auf Ebenen dazwischen. */
export function stellePaar(b, erstelle, { ebeneHinten = 50, ebeneVorn = 70, ...o } = {}) {
  return [stelle(b, erstelle, { ...o, schicht: 'hinten', ebene: ebeneHinten }), stelle(b, erstelle, { ...o, schicht: 'vorn', ebene: ebeneVorn })];
}
/** Figur auf einen Punkt des Schiffs stellen: Grundhaltung ruhe, Standort = Punkt, Neigung = Schaukelwinkel. dx, dy = Versatz in Welt-Pixeln. */
export function anBord(fig, schiff, name, t, { seed = 1, dx = 0, dy = 0 } = {}) {
  const q = punktWelt(schiff, name);
  ruhe(fig, t, { seed, x: q.p[0] + dx, y: q.p[1] + dy });
  fig.wurzel.rotation.z = q.a;
  return q;
}

const WL = 315;                                                            // Wasserlinie auf orte/meer.js (Anker boot liegt bei y 330; die vordere Welle deckt bis rund 336)
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export const szenen = [
  { id: 'schiffe_ace', von: 1, bis: 5, ut: 'aus',
    baue(b) {
      const a = b.o.a ?? 'blatt', T0 = satz(1).start;
      // ---------------- Blatt: alle vier Schiffe nebeneinander, ohne Ort
      if (a === 'blatt' || a === 'fern') {
        b.hintergrund = new THREE.Color(0xcfe3ee);
        const hg = gruppe(b, 5);
        hg.add(flaeche(b.stil, R(-200, -200, 1300, 2200), 0xcfe3ee, { ordnung: 0 }));
        const fern = a === 'fern', P = fern
          ? [[erstelleWhitebeardSchiff, 520, 1080, 0.22, { variante: 'fern' }, 250, 'S1 fern'], [erstelleKriegsschiff, 560, 300, 0.22, { variante: 'fern' }, 240, 'S4 fern mit Suchlicht']]
          : [[erstelleWhitebeardSchiff, 275, 1150, 0.15, {}, 250, 'S1 Whitebeards Schiff'], [erstelleKriegsschiff, 800, 1150, 0.15, {}, 240, 'S4 Marine-Kriegsschiff'],
            [erstelleSpadeSchiff, 250, 420, 0.15, {}, 200, 'S3 Spade-Schiff'], [erstelleFeuerboot, 830, 420, 0.165, { zustand: { flamme: 0.5 } }, 110, 'S2 Feuer-Boot']];
        // P: Erzeuger, x, y der WASSERLINIE, Massstab, Optionen, H des Schiffs, Name. Wurzel-y = Wasserlinie + H × Massstab.
        for (const y of [...new Set(P.map((q) => q[2]))]) hg.add(flaeche(b.stil, R(-200, y - 110, 1300, y + 4), 0x5f95b4, { ordnung: 1 }));
        const sch = P.map(([erz, x, y, ms, o, H = fern ? 245 : 0]) => stelle(b, erz, { x, y: y + H * ms, massstab: ms, ebene: 40, ...o }));
        const schild = new THREE.Group(); b.hudEbene(schild, 97);
        const titel = (text, x, y, groesse) => { const m = schriftMesh(text, { groesse }); m.position.set(x, y, 0); schild.add(m); };
        titel(fern ? 'Schiffe für die Ferne (variante fern)' : 'Schiffe S1 bis S4', 540, 1840, fern ? 42 : 56);
        for (const [, x, y, , , , name] of P) if (name) titel(name, x, y - 160, 36);
        return { zeichne(tf) {
          const t = tf - T0;
          sch.forEach((s, i) => setzeSchiff(s, { wiegen: t * 1.2, wind: t * 2 + i, flagge: t * 4, flammeT: t, lichtT: t * 3, nassT: t }));
          kamera(b, tf, [{ t: -1, x: 540, y: 960, zoom: 1 }]);
        } };
      }
      // ---------------- Schiffe auf dem Meer
      const zeit = a === 's2' ? 'abend' : a === 's2sturm' ? 'sturm' : 'tag', ort = legeOrt(b, baueMeer, { zeit });
      const figs = []; let kam = { x: 540, y: 960, zoom: 1 }, bild = () => {};
      // Zusatz p:1 – kleine Ace-Figuren auf den übrigen Punkten (deck, reling, heck), um die Punkte zu prüfen
      const probe = (paar, namen) => { if (!b.o.p) return () => {}; const fs = namen.map((n, i) => figur(b, erstelleAce, { massstab: 0.2, ebene: 59, name: 'p_' + n, schatten: false })); figs.push(...fs); return (tf) => fs.forEach((f, i) => anBord(f, paar[0], namen[i], tf, { seed: 11 + i })); };
      if (a.startsWith('s1')) {
        const ms = 0.45, bug = a.endsWith('bug'), tauch = a.startsWith('s1tauch'), nass = a === 's1nass';
        const wf = 0x4a94c8, paar = stellePaar(b, erstelleWhitebeardSchiff, { x: bug ? 540 : 420, y: WL + 250 * ms, massstab: ms, zustand: { ansicht: bug ? 'bug' : 'seite', wasser: tauch ? 1 : 0, wasserFarbe: wf } });
        const wb = figur(b, erstelleWhitebeard, { massstab: 0.30 * FILM_MASSSTAB, ebene: 60, name: 'whitebeard', waffe: true, schatten: false });
        figs.push(wb); wb.wurzel.visible = !tauch;
        const pr = probe(paar, bug ? ['deck', 'heck'] : ['deck', 'reling', 'heck', 'deckL']);
        kam = bug ? { x: 540, y: 1060, zoom: 0.72 } : { x: 470, y: 1060, zoom: 0.62 };
        bild = (t, tf) => {
          setzeSchiff(paar, { wiegen: t * 1.2, wind: t * 2, flagge: t * 4, nassT: t, auftauchen: tauch ? Number(b.o.au ?? 0.5) : 1, nass: nass || tauch ? 1 : 0, halbmast: nass ? 1 : 0, segel: nass ? 0.1 : 1 });
          anBord(wb, paar[0], 'stand', tf, { seed: 3 }); gefuehl(wb, 'ernst'); pr(tf);
        };
      } else if (a.startsWith('s2')) {
        const ms = 0.5, sturm = a === 's2sturm', bug = a === 's2bug';
        const paar = stellePaar(b, erstelleFeuerboot, { x: bug ? 540 : 700, y: WL + 110 * ms, massstab: ms, zustand: { ansicht: bug ? 'bug' : 'seite', wasser: 0 } });
        const ace = figur(b, erstelleAce, { massstab: 0.45, ebene: 60, name: 'ace', schatten: false });
        figs.push(ace); kam = bug ? { x: 540, y: 800, zoom: 1.05 } : { x: 540, y: 760, zoom: 0.8 };
        bild = (t, tf) => {
          setzeSchiff(paar, { wiegen: t * (sturm ? 2.2 : 1.3), wind: t * 2, flagge: t * 5, flamme: 1, flammeT: t, gischt: sturm ? 1 : 0.6, neigung: sturm ? 0.16 + 0.08 * Math.sin(t * 1.7) : 0 }, { y: WL + 110 * ms + (sturm ? 40 + 30 * Math.sin(t * 1.7) : 0) });
          anBord(ace, paar[0], 'stand', tf, { seed: 2 }); gefuehl(ace, sturm ? 'ernst' : 'froh');
        };
      } else if (a.startsWith('s3')) {
        const nah = a === 's3nah', bug = a === 's3bug', ms = nah ? 0.78 : 0.6, mf = ms / 0.78;      // s3nah = Film-Massstab 0,78 (Schiff größer als das Bild), s3 = ganzes Schiff
        const paar = stellePaar(b, erstelleSpadeSchiff, { x: nah ? 420 : 500, y: WL + 200 * ms, massstab: ms, zustand: { ansicht: bug ? 'bug' : 'seite', wasser: 0 } });
        const ace = figur(b, erstelleAce, { massstab: 0.45 * mf, ebene: 62, name: 'ace', schatten: false });
        const c1 = figur(b, erstelleShanksCrew, { massstab: 0.42 * mf, ebene: 60, name: 'crew1', nr: 3, schatten: false });
        const bote = figur(b, erstelleMarine, { massstab: 0.42 * mf, ebene: 61, name: 'bote', nr: 0, schatten: false });
        figs.push(ace, c1, bote); kam = bug ? { x: 500, y: 1100, zoom: 0.62 } : nah ? { x: 620, y: 1150, zoom: 0.66 } : { x: 540, y: 1100, zoom: 0.6 };
        bild = (t, tf) => {
          setzeSchiff(paar, { wiegen: t * 1.2, wind: t * 2, flagge: t * 4 });
          anBord(ace, paar[0], 'stand', tf, { seed: 2 }); gefuehl(ace, 'froh');
          anBord(c1, paar[0], bug ? 'deck' : 'deckL', tf, { seed: 5 }); gefuehl(c1, 'lachen'); c1.wurzel.visible = !bug;
          anBord(bote, paar[0], bug ? 'deck' : 'deckR', tf, { seed: 7, dx: bug ? 170 : 0 }); gefuehl(bote, 'ernst');
          if (!bug) { schauZu(bote, kopfPunkt(ace)); schauZu(ace, kopfPunkt(bote)); }
        };
      } else {
        const ms = 0.45, fall = a === 's4fall';
        const paar = stellePaar(b, erstelleKriegsschiff, { x: 420, y: WL + 240 * ms, massstab: ms, zustand: { wasser: 0 } });
        const ruffy = figur(b, erstelleRuffy17x, { massstab: 0.3, ebene: 60, name: 'ruffy', schatten: false });
        const pr = probe(paar, ['deck', 'heck', 'deckL', 'deckR']);
        figs.push(ruffy); kam = fall ? { x: 540, y: 1150, zoom: 0.6 } : { x: 470, y: 1000, zoom: 0.62 };
        bild = (t, tf) => {
          setzeSchiff(paar, { wiegen: t * 1.2, wind: t * 2, flagge: t * 4, neig: fall ? -0.5 : 0, bruch: fall ? 0.55 : 0, segelFetzen: fall ? 1 : 0 }, fall ? { y: 1150 } : {});
          anBord(ruffy, paar[0], 'stand', tf, { seed: 4 }); gefuehl(ruffy, fall ? 'schrei' : 'froh'); pr(tf);
        };
      }
      return { zeichne(tf) {
        const t = tf - T0;
        ort.zeichne(t);
        bild(t, tf);
        kamera(b, tf, [{ t: -1, x: kam.x, y: kam.y, zoom: kam.zoom }]);
        figs.forEach((f) => { if (f.wurzel.visible) fertig(f); });
      } };
    } },
];
