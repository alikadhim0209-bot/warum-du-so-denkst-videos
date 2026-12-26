// _ort_felsinsel.js – Probebilder für den Ort orte/felsinsel.js (N6, flache Felsinsel im Meer, D03 und D04).
// Nur mit  o=test:ort_felsinsel;a:<ansicht>;ohneut:1   Ansichten: siehe ANSICHTEN unten. Bildnummer = Sekunde × 30 (Zeiten ab satz(1).start).
// Beispiel:  node render/render.mjs film/aceleben01 --bild 60 --param "o=test:ort_felsinsel;a:tag_d03;ohneut:1" --aus ausgabe/aceleben01/n6_felsinsel/tag_d03.png
// Kamera von Hand überschreiben: ;kx:<x>;ky:<y>;z:<zoom>
// Die Ansichten alt_* zeigen zum Vergleich die vorhandenen Orte (Strände, Felsen), die für D03 und D04 geprüft wurden.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleJinbe } from '/flach2d/figur_jinbe_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleShanksCrew } from '/flach2d/figur_shankscrew_plus.js';
import { baue } from '../orte/felsinsel.js';
import { baue as baueSyrup } from '../orte/syrup_kueste.js';
import { baue as baueFelsen } from '../orte/felsen.js';
import { baue as baueFrauen } from '../orte/fraueninsel.js';
import { baue as baueT3 } from '../orte/t3_insel.js';
import { baue as baueHafen } from '../orte/fuschia_hafen.js';
import { satz } from '../motor/zeit.js';
import { ruhe, rennen, knien, liegen, gefuehl, schauZu, kopfPunkt, posenFolge, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const MS = 0.45;
// Erzeuger, Maßstab im Film (Jinbe 0,8 · Whitebeard FILM_MASSSTAB), Optionen
const ERZ = {
  ace: [erstelleAce, MS], jinbe: [erstelleJinbe, MS * 0.8], wb: [erstelleWhitebeard, MS * FILM_MASSSTAB],
  crew3: [erstelleShanksCrew, MS, { nr: 3 }], crew4: [erstelleShanksCrew, MS, { nr: 4 }], crew5: [erstelleShanksCrew, MS, { nr: 5 }],
};
const BAU = { insel: baue, syrup: baueSyrup, felsen: baueFelsen, frauen: baueFrauen, t3: baueT3, hafen: baueHafen };
// figs: [Erzeuger, Anker oder [x, y], Haltung ('steht' | 'kniet' | 'liegt' | 'rennt' | 'hand'), Gefühl]
const D03 = [['ace', 'ace', 'steht', 'ernst'], ['jinbe', 'jinbe', 'steht', 'ernst']];
const KNIEN = [['ace', 'ace', 'kniet', 'ernst'], ['jinbe', 'jinbe', 'kniet', 'ernst']];
const D04 = [['ace', 'liege_fuss', 'liegt', 'ernst'], ['wb', 'whitebeard', 'steht', 'ernst']];
const HAND = [['ace', [560, 400], 'kniet', 'ernst'], ['wb', 'whitebeard', 'hand', 'froh']];
const CREW = [['ace', [80, 400], 'kniet', 'wut'], ['crew3', [-420, 440], 'rennt', 'schreck'], ['crew4', [-640, 425], 'rennt', 'schreck'], ['crew5', [-860, 450], 'rennt', 'schreck']];
const ALT3 = [['ace', [300, 0], 'steht', 'ernst'], ['jinbe', [820, 0], 'steht', 'ernst']], ALT4 = [['ace', [300, 0], 'steht', 'ernst'], ['wb', [1000, 0], 'steht', 'ernst']];
const TAG = { zeit: 'tag' }, ABEND = { zeit: 'abend' }, NACHT = { zeit: 'nacht' };
export const ANSICHTEN = {
  // ---- D03: Tag
  tag_d03: { opt: TAG, figs: D03, cam: { x: 560, y: 900, zoom: 0.95 } },
  tag_leer: { opt: TAG, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  tag_weit: { opt: TAG, figs: D03, cam: 'totale' },
  tag_knien: { opt: TAG, figs: KNIEN, cam: { x: 560, y: 800, zoom: 1.1 } },
  tag_links: { opt: TAG, figs: [], cam: { x: -700, y: 960, zoom: 0.8 } },
  tag_rechts: { opt: TAG, figs: [], cam: { x: 1500, y: 960, zoom: 0.8 } },
  tag_dampf: { opt: { zeit: 'tag', dampf: 1 }, figs: D03, cam: { x: 560, y: 960, zoom: 0.85 } },
  // ---- D04: Abend
  abend_d04: { opt: ABEND, figs: D04, cam: { x: 690, y: 1040, zoom: 0.66 } },
  abend_wb: { opt: ABEND, figs: [['wb', 'whitebeard', 'steht', 'ernst']], cam: { x: 1220, y: 1040, zoom: 0.95 } },
  abend_hand: { opt: ABEND, figs: HAND, cam: { x: 900, y: 900, zoom: 0.85 } },
  abend_leer: { opt: ABEND, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  abend_weit: { opt: ABEND, figs: D04, cam: 'totale' },
  abend_flucht: { opt: ABEND, figs: CREW, cam: { x: -420, y: 880, zoom: 0.9 } },
  abend_rechts: { opt: ABEND, figs: [], cam: { x: 1500, y: 960, zoom: 0.8 } },
  // ---- Nacht
  nacht_d03: { opt: NACHT, figs: D03, cam: { x: 560, y: 900, zoom: 0.95 } },
  nacht_leer: { opt: NACHT, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  nacht_weit: { opt: NACHT, figs: D03, cam: 'totale' },
  // ---- Zeitraffer „fünf Tage“ (D03): ab Sekunde 1, jede Nacht und jeder Tag 0,8 s, 5 Nächte, bleibt am Abend stehen. Dampf von Sekunde 0,5 bis 8.
  zyklus: { opt: (T0) => ({ zeit: 'tag', zyklus: [T0 + 1, 0.8], naechte: 5, ende: 'abend', dampf: [T0 + 0.5, T0 + 8] }), figs: D03, cam: { x: 560, y: 960, zoom: 0.85 } },
  zyklus_weit: { opt: (T0) => ({ zeit: 'tag', zyklus: [T0 + 1, 0.8] }), figs: D03, cam: 'totale' },
  zyklus_leer: { opt: (T0) => ({ zeit: 'tag', zyklus: [T0 + 1, 0.8], naechte: 2 }), figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  // ---- Vergleich: vorhandene Orte (geprüft, passen nicht)
  alt_syrup: { bau: 'syrup', opt: { teil: 'strand' }, figs: ALT3, cam: { x: 560, y: 900, zoom: 0.9 } },
  alt_syrup_wb: { bau: 'syrup', opt: { teil: 'strand' }, figs: ALT4, cam: { x: 650, y: 950, zoom: 0.75 } },
  alt_felsen: { bau: 'felsen', opt: { breit: 1 }, figs: ALT3, cam: { x: 560, y: 900, zoom: 0.9 } },
  alt_felsen_wb: { bau: 'felsen', opt: { breit: 1, zeit: 'abend' }, figs: ALT4, cam: { x: 650, y: 950, zoom: 0.75 } },
  alt_frauen: { bau: 'frauen', opt: { teil: 'strand' }, figs: ALT3, cam: { x: 560, y: 900, zoom: 0.9 } },
  alt_t3: { bau: 't3', opt: {}, figs: ALT3, cam: { x: 560, y: 900, zoom: 0.9 } },
  alt_hafen: { bau: 'hafen', opt: { zeit: 'tag' }, figs: ALT3, anker: 'strand', cam: { x: 560, y: 900, zoom: 0.9 } },
};

export const szenen = [
  { id: 'n6test', von: 1, bis: 6, ut: 'aus',
    baue(b) {
      const A = ANSICHTEN[b.o.a ?? 'tag_d03'];
      if (!A) throw new Error('Ansicht fehlt: ' + b.o.a);
      const T0 = satz(1).start, alt = !!A.bau;
      const ort = legeOrt(b, BAU[A.bau ?? 'insel'], typeof A.opt === 'function' ? A.opt(T0) : A.opt), BO = ort.boden;
      const [ax, ay] = alt ? (A.anker && ort.anker[A.anker] ? ort.anker[A.anker] : [300, BO]) : [0, 0];
      console.log('ORT boden ' + BO + ' anker ' + JSON.stringify(ort.anker) + ' bereich ' + JSON.stringify(ort.bereich) + ' totale ' + JSON.stringify(ort.totale ?? null));
      const figs = A.figs.map(([erz, wo, tun, gf], i) => {
        const [x, y] = alt ? [wo[0] + ax - 300, ay + wo[1]] : typeof wo === 'string' ? ort.anker[wo] : wo;
        const [erzeuge, ms, mehr] = ERZ[erz];
        return { tun, gf, x, y, fig: figur(b, erzeuge, { x, y, massstab: ms, ebene: 60 + i * 2 + Math.round((440 - y) / 20), name: erz + i, schatten: tun !== 'liegt', ...(mehr ?? {}) }) };
      });
      const c0 = A.cam === 'totale' ? ort.totale : A.cam;
      const cam = { x: Number(b.o.kx ?? c0.x + (alt ? ax - 300 : 0)), y: Number(b.o.ky ?? c0.y + (alt ? ay - 400 : 0)), zoom: Number(b.o.z ?? c0.zoom) };
      return {
        zeichne(t) {
          ort.zeichne(t);
          figs.forEach(({ tun, gf, x, y, fig }, i) => {
            if (tun === 'rennt') rennen(fig, t, { x0: x + 500, x1: x - 500, t0: T0 - 1.2, t1: T0 + 3.2, y, seed: 2 + i });
            else ruhe(fig, t, { seed: 3 + i });
            if (tun === 'kniet') knien(fig, 1, { bein: 'beide' });
            if (tun === 'liegt') liegen(fig, 1, { richtung: -1 });
            if (tun === 'hand') posenFolge(fig, t, [{ t: T0 - 1, pose: 'hand_reichen' }]);
            gefuehl(fig, gf);
            const an = figs[(i + 1) % figs.length]?.fig;
            if (an && an !== fig && tun !== 'rennt' && tun !== 'liegt') schauZu(fig, kopfPunkt(an));
          });
          kamera(b, t, [{ t: -1, x: cam.x, y: cam.y, zoom: cam.zoom }]);
          figs.forEach(({ fig }) => fertig(fig));
        },
      };
    } },
];
