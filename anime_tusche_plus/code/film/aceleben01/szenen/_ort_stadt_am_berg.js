// _ort_stadt_am_berg.js – Probebilder für den Ort N1 „Stadt am Berg“ (orte/stadt_am_berg.js). Nur zum Prüfen, gehört nicht zum Film.
// Aufruf:  node render/render.mjs film/aceleben01 --bild N --param "o=test:ort_stadt_am_berg;ohneut:1;a:<ansicht>" --aus ausgabe/aceleben01/n1_stadt/<name>.png
// Ansichten (a:…):
//   gk (Standard: Ace und drei Männer an den Ankern, mit Fass) · gk_katze (wie gk, Katze auf dem Fass) · leer · totale (ohne Vordergrund) ·
//   links (Kneipentür) · rechts (Kisten, Katze) · flucht (Katze flieht vom Sims, Kisten wackeln ab Sekunde 1) · flucht_fass (Katze flieht vom Fass ab Sekunde 1) ·
//   staub (Ausschnitt „HT Staubwolke“, Kisten ab Sekunde 1, ohne Leute) · tief (tiefe Kamera auf die Männer) · lampe (Ace und ein Mann unter der Laterne) ·
//   oben (hohe Kamera, mit Vordergrund) · z09 (Zoom 0,9 mit Vordergrund) · ohne_kegel · unten (teil 'unten', drei Männer) · unten_leer.
// Zeit: t läuft ab satz(1).start. Bild N = Sekunde × 30.
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';
import { baue as baueStadt } from '../orte/stadt_am_berg.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gefuehl, fertig, schauZu, kopfPunkt, mitGewicht } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const T0 = () => satz(1).start;
const GK = { x: 540, y: 930, zoom: 1 };
// figs: 'gasse' = Ace und drei Männer an den Ankern der Gasse · 'unten' = drei Männer an den Ankern der Ansicht von unten · 'lampe' = Ace und ein Mann unter der Laterne
export const ANSICHTEN = {
  gk: { opt: {}, figs: 'gasse', cam: GK },
  gk_katze: { opt: { katze: 'fass' }, figs: 'gasse', cam: GK },
  leer: { opt: {}, figs: null, cam: { x: 540, y: 960, zoom: 1 } },
  totale: { opt: { vordergrund: false }, figs: 'gasse', cam: { x: 540, y: 1050, zoom: 0.62 } },
  links: { opt: {}, figs: null, cam: { x: -330, y: 900, zoom: 1 } },
  rechts: { opt: {}, figs: null, cam: { x: 1420, y: 900, zoom: 1 } },
  flucht: { opt: { katzeFlieht: 1, kistenStoss: 1 }, figs: null, cam: { x: 1420, y: 800, zoom: 1 } },
  flucht_fass: { opt: { katze: 'fass', katzeFlieht: 1 }, figs: null, cam: { x: -60, y: 800, zoom: 1 } },
  staub: { opt: { katzeFlieht: 1, kistenStoss: 1, leute: false }, figs: null, cam: { x: 1350, y: 650, zoom: 1.25 } },
  tief: { opt: {}, figs: 'gasse', cam: { x: 800, y: 760, zoom: 1.15 } },
  lampe: { opt: {}, figs: 'lampe', cam: { x: 820, y: 820, zoom: 1.25 } },
  oben: { opt: {}, figs: null, cam: { x: 540, y: 1640, zoom: 1 } },
  z09: { opt: {}, figs: 'gasse', cam: { x: 540, y: 990, zoom: 0.9 } },
  ohne_kegel: { opt: { kegel: false }, figs: 'gasse', cam: GK },
  unten: { opt: { teil: 'unten' }, figs: 'unten', cam: { x: 540, y: 960, zoom: 1 } },
  unten_leer: { opt: { teil: 'unten' }, figs: null, cam: { x: 540, y: 960, zoom: 1 } },
};

export const szenen = [
  { id: 'n1test', von: 1, bis: 5, ut: 'aus',
    baue(b) {
      const A = ANSICHTEN[b.o.a ?? 'gk'];
      if (!A) throw new Error('Ansicht fehlt: ' + b.o.a);
      const opt = { ...A.opt };
      const ort = legeOrt(b, baueStadt, opt), an = ort.anker;
      console.log('N1 anker ' + JSON.stringify(an));
      const figs = [], MA = Number(b.o.ma ?? 0.6), MM = Number(b.o.mm ?? 0.5);                       // ma / mm: Maßstab Ace / Männer (zum Ausprobieren)
      for (const k of ['ace', 'fremde_1', 'fremde_2', 'fremde_3']) { const v = b.o['x_' + k]; if (v != null && an[k]) an[k] = [Number(v), an[k][1]]; }   // x_ace, x_fremde_1 …: Standplatz zum Ausprobieren verschieben
      if (A.figs === 'gasse') {
        figs.push({ ace: true, fig: figur(b, erstelleAceKind, { x: an.ace[0], y: an.ace[1], massstab: MA, ebene: 64, name: 'ace', rohr: true }) });
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_1[0], y: an.fremde_1[1], massstab: MM, ebene: 60, name: 'mann1', nr: 3 }) });
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_2[0], y: an.fremde_2[1], massstab: MM, ebene: 56, name: 'mann2', nr: 1 }) });
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_3[0], y: an.fremde_3[1], massstab: MM, ebene: 62, name: 'mann3', nr: 2 }) });
      } else if (A.figs === 'lampe') {
        figs.push({ ace: true, fig: figur(b, erstelleAceKind, { x: 900, y: 392, massstab: 0.6, ebene: 64, name: 'ace', rohr: true }) });
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: 700, y: 402, massstab: 0.5, ebene: 60, name: 'mann1', nr: 1 }) });
      } else if (A.figs === 'unten') {
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_1[0], y: an.fremde_1[1], massstab: 0.56, ebene: 60, name: 'mann1', nr: 3 }) });
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_2[0], y: an.fremde_2[1], massstab: 0.56, ebene: 56, name: 'mann2', nr: 1 }) });
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_3[0], y: an.fremde_3[1], massstab: 0.56, ebene: 62, name: 'mann3', nr: 2 }) });
      }
      const cam = { x: Number(b.o.cx ?? A.cam.x), y: Number(b.o.cy ?? A.cam.y), zoom: Number(b.o.cz ?? A.cam.zoom) };   // cx / cy / cz: Kamera überschreiben
      return {
        zeichne(t) {
          ort.zeichne(t - T0());
          figs.forEach(({ fig, ace }, i) => {
            ruhe(fig, t, { seed: 3 + i });
            if (ace) { mitGewicht(fig, 1, () => fig.pose('rohr_schulter')); gefuehl(fig, 'trotzig'); schauZu(fig, kopfPunkt(figs[1].fig)); }
            else { gefuehl(fig, i === 2 ? 'lachen' : 'hohn'); if (figs[0].ace) schauZu(fig, kopfPunkt(figs[0].fig)); }
          });
          kamera(b, t, [{ t: -1, x: cam.x, y: cam.y, zoom: cam.zoom }]);
          figs.forEach(({ fig }) => fertig(fig));
        },
      };
    } },
];
