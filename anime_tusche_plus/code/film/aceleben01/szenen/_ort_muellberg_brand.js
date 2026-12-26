// _ort_muellberg_brand.js – Probebilder für den Ort orte/muellberg_brand.js (N3, Müllberg außen). Nur mit  o=test:ort_muellberg_brand;a:<ansicht>;ohneut:1
// Ansichten: siehe ANSICHTEN unten. Bildnummer = Sekunde × 30 (die Szene läuft ab satz(1).start, also ab Bild 0).
// Beispiel:  node render/render.mjs film/aceleben01 --bild 60 --param "o=test:ort_muellberg_brand;a:brand_ht;ohneut:1" --aus ausgabe/aceleben01/n3_muellberg/brand_ht.png
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { erstelleDadan } from '/flach2d/figur_dadan_plus.js';
import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';
import { baue } from '../orte/muellberg_brand.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gefuehl, schauZu, kopfPunkt, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const ERZ = { ace: erstelleAceKind, ruffy: erstelleRuffyKindBerg, sabo: erstelleSaboKind, dadan: erstelleDadan, pirat: erstelleHafenpirat };
const BRAND = { feuer: 1, zeit: 'nacht' }, ABEND = { feuer: 0, zeit: 'abend' };
// figs: [Erzeuger, Anker oder [x, y], Maßstab, Gefühl, Optionen]. cam: { x, y, zoom } oder 'totale' (nimmt ort.totale).
export const ANSICHTEN = {
  // ---- C03: Feuer, Nacht
  brand_ht: { opt: BRAND, figs: [['ace', 'ace', 0.55, 'ernst'], ['pirat', 'pirat_1', 0.45, 'schreck', { nr: 1 }]], cam: { x: 640, y: 860, zoom: 1.0 } },
  brand_weit: { opt: BRAND, figs: [['ace', 'ace', 0.55, 'ernst'], ['pirat', 'pirat_2', 0.45, 'schreck', { nr: 2 }]], cam: 'totale' },
  brand_leer: { opt: BRAND, figs: [], cam: { x: 540, y: 960, zoom: 1.0 } },
  brand_piraten: { opt: BRAND, figs: [['pirat', 'pirat_1', 0.45, 'wut', { nr: 1 }], ['pirat', 'pirat_2', 0.45, 'schreck', { nr: 0 }], ['pirat', 'pirat_3', 0.45, 'schreck', { nr: 3 }]], cam: { x: 1040, y: 880, zoom: 0.95 } },
  brand_dadan: { opt: BRAND, figs: [['dadan', 'dadan_ein', 0.45, 'ernst'], ['ace', [-60, 400], 0.55, 'schreck']], cam: { x: -200, y: 880, zoom: 0.95 } },
  brand_rechts: { opt: BRAND, figs: [], cam: { x: 1500, y: 960, zoom: 1.0 } },
  brand_nah: { opt: BRAND, figs: [['ace', 'ace', 0.55, 'wut']], cam: { x: 540, y: 880, zoom: 1.6 } },
  brand_ohne_leute: { opt: { ...BRAND, leute: false }, figs: [], cam: { x: 540, y: 960, zoom: 1.0 } },
  brand_c03: { opt: BRAND, figs: [['ace', 'ace', 0.55, 'wut'], ['pirat', 'pirat_1', 0.45, 'schreck', { nr: 1 }], ['pirat', 'pirat_2', 0.45, 'schreck', { nr: 2 }], ['pirat', 'pirat_3', 0.45, 'schreck', { nr: 3 }], ['pirat', 'pirat_4', 0.45, 'wut', { nr: 0 }]], cam: { x: 640, y: 900, zoom: 0.8 } },
  brand_flucht: { opt: BRAND, figs: [['dadan', 'flucht', 0.45, 'ernst'], ['ace', [-640, 400], 0.55, 'schreck']], cam: { x: -560, y: 880, zoom: 0.95 } },
  brand_links: { opt: BRAND, figs: [], cam: { x: -420, y: 960, zoom: 1.0 } },
  brand_dadan2: { opt: BRAND, figs: [['dadan', [-20, 394], 0.45, 'wut'], ['ace', [270, 400], 0.55, 'schreck']], cam: { x: 100, y: 960, zoom: 1.36 } },   // wie in sz_C03 („Dadan packt Ace“)
  brand_ace2: { opt: BRAND, figs: [['ace', [270, 400], 0.55, 'ernst']], cam: { x: 165, y: 900, zoom: 1.4 } },                                                  // wie in sz_C03 („Ace vor dem Schuppen“)
  brand_weit_leer: { opt: BRAND, figs: [], cam: 'totale' },
  brand_kamm: { opt: BRAND, figs: [], cam: { x: 1040, y: 1250, zoom: 1.0 } },
  // ---- B05 draußen und C02: ohne Feuer, Abend
  abend_b05: { opt: ABEND, figs: [['sabo', 'sabo', 0.55, 'froh'], ['ace', 'vor_schuppen', 0.55, 'ernst'], ['ruffy', 'ruffy', 0.55, 'traurig']], cam: { x: 250, y: 860, zoom: 1.0 } },
  abend_c02: { opt: ABEND, figs: [['ace', 'vor_schuppen', 0.55, 'schreck'], ['sabo', 'sabo_weg', 0.55, 'traurig']], cam: { x: 500, y: 860, zoom: 1.0 } },
  abend_weit: { opt: ABEND, figs: [['ace', 'vor_schuppen', 0.55, 'ernst'], ['ruffy', 'ruffy', 0.55, 'traurig']], cam: 'totale' },
  abend_loch: { opt: ABEND, figs: [['ace', [-120, 400], 0.55, 'ernst']], cam: { x: -420, y: 900, zoom: 1.0 } },
  abend_leer: { opt: ABEND, figs: [], cam: { x: 540, y: 960, zoom: 1.0 } },
  abend_rechts: { opt: ABEND, figs: [['sabo', [1100, 400], 0.55, 'traurig']], cam: { x: 1400, y: 900, zoom: 1.0 } },
  // ---- Zwischenstufen
  feuer04: { opt: { feuer: 0.4, zeit: 'nacht' }, figs: [['ace', 'ace', 0.55, 'ernst']], cam: { x: 300, y: 960, zoom: 0.8 } },
  nacht0: { opt: { feuer: 0, zeit: 'nacht' }, figs: [['ace', 'vor_schuppen', 0.55, 'ernst'], ['ruffy', 'ruffy', 0.55, 'froh']], cam: { x: 250, y: 860, zoom: 1.0 } },
  abend_feuer: { opt: { feuer: 1, zeit: 'abend' }, figs: [['ace', 'ace', 0.55, 'ernst']], cam: { x: 540, y: 960, zoom: 0.8 } },
};

export const szenen = [
  { id: 'n3test', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const A = ANSICHTEN[b.o.a ?? 'brand_ht'];
      if (!A) throw new Error('Ansicht fehlt: ' + b.o.a);
      const ort = legeOrt(b, baue, A.opt), t0 = satz(1).start;
      const figs = A.figs.map(([erz, wo, ms, gf, mehr], i) => {
        const [x, y] = typeof wo === 'string' ? ort.anker[wo] : wo;
        return { gf, fig: figur(b, ERZ[erz], { x, y, massstab: ms, ebene: 60 + i * 2 + Math.round((440 - y) / 20), name: erz + i, ...(mehr ?? {}) }) };
      });
      const cam = A.cam === 'totale' ? ort.totale : A.cam;
      return {
        zeichne(t) {
          ort.zeichne(t - t0);
          figs.forEach(({ gf, fig }, i) => { ruhe(fig, t, { seed: 3 + i }); gefuehl(fig, gf); const an = figs[(i + 1) % figs.length]?.fig; if (an && an !== fig) schauZu(fig, kopfPunkt(an)); });
          kamera(b, t, [{ t: -1, x: cam.x, y: cam.y, zoom: cam.zoom }]);
          figs.forEach(({ fig }) => fertig(fig));
        },
      };
    } },
];
