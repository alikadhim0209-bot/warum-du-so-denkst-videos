// _ort_banaro.js – Probebilder für den Ort orte/banaro.js (N5, Insel Banaro bei Nacht). Nur mit  o=test:ort_banaro;a:<ansicht>;ohneut:1
// Ansichten: siehe ANSICHTEN unten. Bildnummer = Sekunde × 30 (die Szene läuft ab satz(1).start, also ab Bild 0).
// Beispiel:  node render/render.mjs film/aceleben01 --bild 60 --param "o=test:ort_banaro;a:gk_beide;ohneut:1" --aus ausgabe/aceleben01/n5_banaro/gk_beide.png
// Blackbeard sitzt mit seiner eigenen Pose 'sitzen' auf dem Block: Standort = Anker sitz, Sitzkante = Anker sitz_oben.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleBlackbeard, FILM_MASSSTAB, SITZ_HOEHE, SK } from '/flach2d/figur_blackbeard_plus.js';
import { baue, SITZ_H } from '../orte/banaro.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gefuehl, schauZu, kopfPunkt, fertig, mitGewicht } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, vignette } from './hilf_plus.js';
import { Ort } from '../orte/bau_ort.js';
import { ellipse } from '/flach2d/form2d.js';

const MS = 0.45, MB = MS * FILM_MASSSTAB;
// figs: 'ace' (steht am Anker ace), 'bb' (sitzt auf dem Block), 'bb_steht' (steht am Anker sitz). cam: Name aus ort.kamera oder { x, y, zoom }.
export const ANSICHTEN = {
  gk_beide: { figs: ['ace', 'bb'], cam: 'gk_beide' },
  gk_ace: { figs: ['ace', 'bb'], cam: 'gk_ace' },
  ht_blackbeard: { figs: ['ace', 'bb'], cam: 'ht_blackbeard' },
  unten_ace: { figs: ['ace', 'bb'], cam: 'unten_ace' },
  totale: { figs: ['ace', 'bb'], cam: 'totale' },
  hut: { figs: ['bb'], cam: 'hut' },
  hut_vignette: { figs: ['bb'], cam: 'hut', vignette: 1 },
  effekt_totale: { figs: ['ace', 'bb'], cam: 'totale', effekt: 1 },
  effekt_unten: { figs: ['ace', 'bb'], cam: 'unten_ace', effekt: 1 },
  effekt_gk: { figs: ['ace', 'bb'], cam: 'gk_beide', effekt: 1 },
  rand_l: { figs: [], cam: { x: -189, y: 1300, zoom: 0.62 } },
  rand_r: { figs: [], cam: { x: 1269, y: 1300, zoom: 0.62 } },
  tief: { figs: ['ace', 'bb'], cam: { x: 640, y: 420, zoom: 1 } },
  leer: { figs: [], cam: 'gk_beide' },
  leer_totale: { figs: [], cam: 'totale' },
  leer_mitte: { figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  links: { figs: ['ace'], cam: { x: -300, y: 900, zoom: 0.9 } },
  rechts: { figs: ['bb'], cam: { x: 1500, y: 900, zoom: 0.9 } },
  steht: { figs: ['ace', 'bb_steht'], cam: 'gk_beide' },
  glut0: { opt: { glut: 0 }, figs: ['ace', 'bb'], cam: 'gk_beide' },
  glut1: { opt: { glut: 1 }, figs: ['ace', 'bb'], cam: 'gk_beide' },
  ohne_schleier: { opt: { schleier: 0 }, figs: ['ace', 'bb'], cam: 'gk_beide' },
  sitz_hoch: { opt: { sitzH: 230 }, figs: ['ace', 'bb'], cam: 'ht_blackbeard', ms: 0.55 },
};

export const szenen = [
  { id: 'n5test', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const A = ANSICHTEN[b.o.a ?? 'gk_beide'];
      if (!A) throw new Error('Ansicht fehlt: ' + b.o.a);
      const mb = (A.ms ?? MS) * FILM_MASSSTAB;
      const ort = legeOrt(b, baue, { zeit: 'nacht', ...(A.opt ?? {}) }), t0 = satz(1).start, AN = ort.anker;
      if (Math.abs(SITZ_HOEHE * SK * MB - SITZ_H) > 2) console.warn('banaro: SITZ_H passt nicht mehr zur Figur: ' + SITZ_HOEHE * SK * MB);
      const ace = A.figs.includes('ace') ? figur(b, erstelleAce, { x: AN.ace[0], y: AN.ace[1], massstab: MS, ebene: 64, name: 'ace' }) : null;
      const sitzt = A.figs.includes('bb'), bb = sitzt || A.figs.includes('bb_steht') ? figur(b, erstelleBlackbeard, { x: AN.sitz[0], y: AN.sitz[1], massstab: mb, ebene: 60, name: 'blackbeard', outfit: 'mantel' }) : null;
      const cam = typeof A.cam === 'string' ? ort.kamera[A.cam] : A.cam;
      // Probe-Effekte (nur Platzhalter, die echten macht die Szene): Feuerkugel am Anker sonne, schwarze Wand am Anker finsternis.
      let fx = null;
      if (A.effekt) {
        const o2 = new Ort(b, { breite: 3200, hoehe: 3400, y0: -500, boden: 400 }), [sx, sy] = AN.sonne, [fxx, fy] = AN.finsternis;
        const mD = o2.schicht(56, 1).maler({ kontur: 0, ohneTon: true }), wand = [[fxx - 330, 380]];
        for (let i = 0; i <= 24; i++) wand.push([fxx - 330 - 70 * Math.sin(i * 1.3) - 40 * Math.sin(i * 0.5), 380 + i * 90]);
        wand.push([fxx + 1400, 2540], [fxx + 1400, 380]);
        mD.flach(wand.map(([x, y]) => [x - 26, y]), 0x4a2a6a); mD.flach(wand, 0x0b0a0c);
        const mS = o2.schicht(57, 1).maler({ kontur: 0, ohneTon: true });
        for (const [r, f, a] of [[640, 0xff8a2a, 0.08], [540, 0xff8a2a, 0.1], [458, 0x0b0a0c, 1], [450, 0xf2661c, 1], [372, 0xff8a2a, 1], [270, 0xffb04a, 1], [150, 0xffd070, 1]]) mS.flach(ellipse(sx, sy, r, r, 0, 64), f, { alpha: a });
        fx = o2.fertig({}, {}); for (const s of fx.schichten) b.ebene(s.gruppe, s.ebene, { parallaxe: s.parallaxe });
      }
      const vig = A.vignette ? vignette(b, {}) : null;
      return {
        zeichne(t) {
          ort.zeichne(t - t0);
          if (fx) fx.zeichne(t - t0); if (vig) vig.zeichne(A.vignette);
          if (ace) { ruhe(ace, t, { seed: 3 }); gefuehl(ace, 'ernst'); if (bb) schauZu(ace, kopfPunkt(bb)); if (A.effekt) { ace.zustand.flammen = 1; ace.zustand.flammenT = t; } }
          if (bb) { ruhe(bb, t, { seed: 5 }); if (sitzt) mitGewicht(bb, 1, () => bb.pose('sitzen')); gefuehl(bb, 'hohn'); if (ace) schauZu(bb, kopfPunkt(ace)); if (A.effekt) { bb.zustand.dunkel = 1; bb.zustand.dunkelT = t; } }
          kamera(b, t, [{ t: -1, x: cam.x, y: cam.y, zoom: cam.zoom }]);
          if (bb) fertig(bb); if (ace) fertig(ace);
        },
      };
    } },
];
