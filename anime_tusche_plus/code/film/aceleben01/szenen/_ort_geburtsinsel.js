// _ort_geburtsinsel.js – Probebilder für den Ort N2 „Insel der Geburt“ (orte/geburtsinsel.js).
// Aufruf:  node render/render.mjs film/aceleben01 --bild 30 --param "o=test:ort_geburtsinsel;ohneut:1;a:<ansicht>" --aus …
// Ansichten: siehe ANSICHTEN (a:zimmer, a:zimmer_fig, a:zimmer_bett, a:aussen, a:aussen_fig …). Ohne a: gilt 'zimmer'.
// Die Szene läuft ab satz(1).start. Bild 30 und Bild 60 liegen 1 Sekunde auseinander (Bewegung vergleichen).
// Rouge gibt es hier noch nicht. Für sie steht Ace ohne Hut (stehend am Fenster, liegend im Bett).
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { baue as baueGeburt } from '../orte/geburtsinsel.js';
import { satz } from '../motor/zeit.js';
import { ruhe, liegen, gefuehl, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const ERZ = { ace: erstelleAce, kind: erstelleAceKind, garp: erstelleGarp };
const A = (x, y, o = {}) => ({ f: 'ace', x, y, ms: 0.45, opt: { hut: false }, ...o });      // Ace ohne Hut: rund 706 px hoch
const K = (x, y, o = {}) => ({ f: 'kind', x, y, ms: 0.55, ...o });                          // Ace als Kind: rund 620 px
const G = (x, y, o = {}) => ({ f: 'garp', x, y, ms: 0.62 * 0.45, ...o });                   // Garp im Film-Maßstab: rund 680 px

// opt: Optionen des Orts · figs: Figuren (Fuß = x, y) · cam: { x, y, zoom }
export const ANSICHTEN = {
  // ---- Zimmer
  zimmer: { opt: { teil: 'zimmer' }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  zimmer_fig: { opt: { teil: 'zimmer' }, figs: [A(990, 400, { ebene: 60 }), G(1420, 400, { ebene: 74 })], cam: { x: 1190, y: 900, zoom: 1 } },
  zimmer_fenster: { opt: { teil: 'zimmer' }, figs: [A(990, 400, { ebene: 60 })], cam: { x: 700, y: 900, zoom: 1 } },
  zimmer_bett: { opt: { teil: 'zimmer', belegt: true }, figs: [A(740, 610, { ebene: 60, liegt: -1, schatten: false }), G(1120, 400, { ebene: 74 })], cam: { x: 620, y: 860, zoom: 0.86 } },
  zimmer_bett_nah: { opt: { teil: 'zimmer', belegt: true }, figs: [A(740, 610, { ebene: 60, liegt: -1, schatten: false })], cam: { x: 380, y: 700, zoom: 1.5 } },
  zimmer_weit: { opt: { teil: 'zimmer' }, figs: [A(990, 400, { ebene: 60 }), G(1420, 400, { ebene: 74 })], cam: { x: 540, y: 1050, zoom: 0.62 } },
  zimmer_striche: { opt: { teil: 'zimmer' }, figs: [], cam: { x: -420, y: 1050, zoom: 1.8 } },
  zimmer_links: { opt: { teil: 'zimmer', striche: 13 }, figs: [K(-420, 380, { ebene: 60 })], cam: { x: -520, y: 960, zoom: 1 } },
  zimmer_tuer: { opt: { teil: 'zimmer' }, figs: [G(1420, 400, { ebene: 74 })], cam: { x: 1640, y: 960, zoom: 1 } },
  zimmer_wechsel: { opt: { teil: 'zimmer', belegt: 1.5 }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },            // Bild 30: flach, Bild 60: gewölbt
  zimmer_vase: { opt: { teil: 'zimmer', vase: true }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  zimmer_boden: { opt: { teil: 'zimmer', belegt: true }, figs: [], cam: { x: 60, y: 480, zoom: 1.6 } },
  // ---- Außen
  aussen: { opt: { teil: 'aussen' }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  aussen_fig: { opt: { teil: 'aussen' }, figs: [A(250, 400, { ebene: 60 }), K(560, 370, { ebene: 64 })], cam: { x: 420, y: 900, zoom: 1 } },
  aussen_nah: { opt: { teil: 'aussen' }, figs: [A(250, 400, { ebene: 60 })], cam: { x: 280, y: 960, zoom: 1.45 } },
  aussen_weit: { opt: { teil: 'aussen' }, figs: [A(250, 400, { ebene: 60 }), K(1250, 400, { ebene: 64 })], cam: { x: 700, y: 1230, zoom: 0.62 } },
  aussen_huette: { opt: { teil: 'aussen' }, figs: [A(1250, 400, { ebene: 60 }), K(1000, 370, { ebene: 64 })], cam: { x: 1260, y: 960, zoom: 1 } },
  aussen_strand: { opt: { teil: 'aussen' }, figs: [K(-400, 370, { ebene: 60 })], cam: { x: -420, y: 960, zoom: 1 } },
  aussen_rechts: { opt: { teil: 'aussen' }, figs: [], cam: { x: 1700, y: 960, zoom: 1 } },
};

export const szenen = [
  { id: 'n2test', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const AN = ANSICHTEN[b.o.a ?? 'zimmer'];
      if (!AN) throw new Error('Ansicht fehlt: ' + b.o.a);
      const ort = legeOrt(b, baueGeburt, AN.opt);
      const figs = AN.figs.map((f, i) => ({ f, fig: figur(b, ERZ[f.f], { x: f.x, y: f.y, massstab: f.ms, ebene: f.ebene ?? 60 + i * 2, name: 'f' + i, schatten: f.schatten ?? true, ...(f.opt ?? {}) }) }));
      const t0 = satz(1).start;
      return {
        zeichne(t) {
          ort.zeichne(t - t0);
          figs.forEach(({ f, fig }, i) => {
            ruhe(fig, t, { seed: 3 + i, x: f.x, y: f.y });
            if (f.liegt) liegen(fig, 1, { richtung: f.liegt });
            gefuehl(fig, 'neutral');
          });
          kamera(b, t, [{ t: -1, x: AN.cam.x, y: AN.cam.y, zoom: AN.cam.zoom }]);
          for (const { fig } of figs) fertig(fig);
        },
      };
    } },
];
