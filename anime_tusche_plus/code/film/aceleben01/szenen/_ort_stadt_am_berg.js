// _ort_stadt_am_berg.js – Probebilder für den Ort N1 „Stadt am Berg“ (orte/stadt_am_berg.js). Nur zum Prüfen, gehört nicht zum Film.
// Aufruf:  node render/render.mjs film/aceleben01 --bild N --param "o=test:ort_stadt_am_berg;ohneut:1;a:<ansicht>" --aus ausgabe/aceleben01/n1_stadt/<name>.png
// Ansichten (a:…): gk (Standard, Ace und drei Männer am Anker, mit Fass) · leer · totale · links (Kneipentür) · rechts (Kisten, Katze) · flucht (Katze flieht,
//   Kisten wackeln ab Sekunde 1) · tief (tiefe Kamera auf die Männer) · unten (teil 'unten', drei Männer) · unten_leer.
// Zeit: t läuft ab satz(1).start. Bild N = Sekunde × 30.
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';
import { baue as baueStadt } from '../orte/stadt_am_berg.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gefuehl, fertig, schauZu, kopfPunkt, mitGewicht } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const T0 = () => satz(1).start;
// figs: 'gasse' = Ace und drei Männer an den Ankern der Gasse, 'unten' = drei Männer an den Ankern der Ansicht von unten
export const ANSICHTEN = {
  gk: { opt: {}, figs: 'gasse', cam: { x: 540, y: 900, zoom: 1 } },
  leer: { opt: {}, figs: null, cam: { x: 540, y: 960, zoom: 1 } },
  totale: { opt: { vordergrund: false }, figs: 'gasse', cam: { x: 540, y: 1050, zoom: 0.62 } },
  links: { opt: {}, figs: null, cam: { x: -330, y: 900, zoom: 1 } },
  rechts: { opt: {}, figs: null, cam: { x: 1420, y: 900, zoom: 1 } },
  flucht: { opt: { katzeFlieht: 1, kistenStoss: 1 }, figs: null, cam: { x: 1420, y: 800, zoom: 1 } },
  tief: { opt: {}, figs: 'gasse', cam: { x: 800, y: 760, zoom: 1.15 } },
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
      const figs = [];
      if (A.figs === 'gasse') {
        figs.push({ ace: true, fig: figur(b, erstelleAceKind, { x: an.ace[0], y: an.ace[1], massstab: 0.55, ebene: 64, name: 'ace', rohr: true }) });
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_1[0], y: an.fremde_1[1], massstab: 0.45, ebene: 60, name: 'mann1', nr: 3 }) });
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_2[0], y: an.fremde_2[1], massstab: 0.45, ebene: 56, name: 'mann2', nr: 1 }) });
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_3[0], y: an.fremde_3[1], massstab: 0.45, ebene: 62, name: 'mann3', nr: 2 }) });
      } else if (A.figs === 'unten') {
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_1[0], y: an.fremde_1[1], massstab: 0.56, ebene: 60, name: 'mann1', nr: 3 }) });
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_2[0], y: an.fremde_2[1], massstab: 0.56, ebene: 56, name: 'mann2', nr: 1 }) });
        figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_3[0], y: an.fremde_3[1], massstab: 0.56, ebene: 62, name: 'mann3', nr: 2 }) });
      }
      return {
        zeichne(t) {
          ort.zeichne(t - T0());
          figs.forEach(({ fig, ace }, i) => {
            ruhe(fig, t, { seed: 3 + i });
            if (ace) { mitGewicht(fig, 1, () => fig.pose('rohr_schulter')); gefuehl(fig, 'trotzig'); schauZu(fig, kopfPunkt(figs[1].fig)); }
            else { gefuehl(fig, i === 2 ? 'lachen' : 'hohn'); if (figs[0].ace) schauZu(fig, kopfPunkt(figs[0].fig)); }
          });
          kamera(b, t, [{ t: -1, x: A.cam.x, y: A.cam.y, zoom: A.cam.zoom }]);
          figs.forEach(({ fig }) => fertig(fig));
        },
      };
    } },
];
