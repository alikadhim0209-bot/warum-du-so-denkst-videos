// _fig_thatch.js – Bewegungstest für Thatch (flach2d/figur_thatch_plus.js) im Film-Motor. Nur mit  o=test:fig_thatch;ohneut:1 .
// Aufruf:  node render/render.mjs film/aceleben01 --bild 30 --param "o=test:fig_thatch;ohneut:1;a:<ansicht>" --aus …
// Ansichten (a:):  ruhe (neben Ace) · sprechen (kleine Geste zur Seite von Ace, Bild 30 bis 80) · gehen (Bild 20, 32, 44 = drei Bilder eines Schritts)
//                  sitzen (Kiste, Hände auf den Knien) · krug (sitzt, Krug in der rechten Hand, E04) · frucht (stehen → frucht_hoch, Bild 15, 28, 60)
//                  frucht_nah (dasselbe, Kamera nah an Hand und Kopf) · fass (geht mit dem Fass, Bild 20, 32, 44, F01) · fass_steh (steht mit dem Fass)
// Heller Boden mit Strichen alle 100 px (Fußrutschen sieht man sofort). Alle Zeiten zählen ab satz(1).start. Bild = Sekunde × 30.
// Die dunkle Frucht gibt es noch nicht als eigenes Ding (flach2d/dinge_ace_plus.js fehlte beim Bau) → hier steht die lila Teufelsfrucht als Ersatz.
import * as THREE from 'three';
import { erstelleThatch, FILM_MASSSTAB, SK } from '/flach2d/figur_thatch_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleTeufelsfrucht, erstelleBierkrug } from '/flach2d/dinge_plus.js';
import { satz } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { ruhe, gehen, sitzen, gefuehl, blinzeln, sprechen, schauZu, armZu, posenFolge, halten, fertig, kopfPunkt, sitzHoehe } from '../motor/bewegung_plus.js';
import { gruppe, figur, kamera, sitzKiste } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';

const BO = 400, MS = 0.45, MT = MS * FILM_MASSSTAB;                      // Thatch rund 0,45 × 1627 = 732 px bis zum Scheitel, Ace rund 707 px
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const CAM = {
  ruhe: { x: 540, y: 800, zoom: 1.35 }, sprechen: { x: 540, y: 860, zoom: 1.7 }, gehen: { x: 540, y: 800, zoom: 1.35 }, sitzen: { x: 540, y: 720, zoom: 1.6 },
  krug: { x: 520, y: 720, zoom: 1.6 }, frucht: { x: 540, y: 800, zoom: 1.35 }, frucht_nah: { x: 470, y: 1040, zoom: 3.0 }, fass: { x: 540, y: 800, zoom: 1.35 }, fass_steh: { x: 540, y: 800, zoom: 1.6 },
};

export const szenen = [
  { id: 'fig_thatch', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const a = b.o.a ?? 'ruhe', cam = CAM[a], t0 = satz(1).start;
      if (!cam) throw new Error('Ansicht fehlt: ' + a);
      b.hintergrund = new THREE.Color(0xcfe3ee);
      const hg = gruppe(b, 10);
      hg.add(flaeche(b.stil, R(-1500, BO + 40, 2600, 3200), 0xcfe3ee, { ordnung: 0 }));
      hg.add(flaeche(b.stil, R(-1500, -600, 2600, BO + 40), 0xf1ead8, { ordnung: 1 }));
      for (let x = -1400; x <= 2500; x += 100) hg.add(flaeche(b.stil, R(x - 2, BO - 70, x + 2, BO + 40), x % 500 === 0 ? 0x8a7a5a : 0xc9bea2, { ordnung: 2 }));
      const sitzt = a === 'sitzen' || a === 'krug', mitAce = a === 'ruhe' || a === 'sprechen', mitFrucht = a.startsWith('frucht');
      const thatch = figur(b, erstelleThatch, { x: 540, y: BO, massstab: MT, ebene: 62, name: 'thatch' });
      const kiste = sitzt ? sitzKiste(b, { x: 540, boden: BO, breite: 420, hoehe: sitzHoehe(thatch), ebene: 55 }) : null;
      const ace = mitAce ? figur(b, erstelleAce, { x: 740, y: BO, massstab: MS, ebene: 58, name: 'ace' }) : null;
      const frucht = mitFrucht ? ding(b, erstelleTeufelsfrucht, { massstab: 0.62 * SK * MT, ebene: 61 }) : null;   // rund 195 Figur-Pixel breit, liegt hinter der Hand
      const krug = a === 'krug' ? ding(b, erstelleBierkrug, { massstab: 0.42 * MT, ebene: 61 }) : null;             // Griff des Krugs in der Faust
      const wort = (w, s, e) => ({ w, s: t0 + s, e: t0 + e });
      const REDE = [wort('Komm', 0.9, 1.15), wort('iss', 1.2, 1.45), wort('mit', 1.5, 1.8), wort('uns', 1.85, 2.3), wort('Ace', 2.45, 2.9)];
      return {
        zeichne(t) {
          const Z = thatch.zustand;
          if (mitAce) {
            ruhe(thatch, t, { seed: 5, x: 360, y: BO }); ruhe(ace, t, { seed: 7, x: 740, y: BO }); gefuehl(thatch, 'froh'); gefuehl(ace, 'neutral'); blinzeln(ace, t, 3); blinzeln(thatch, t, 5);
            if (a === 'sprechen') { schauZu(thatch, kopfPunkt(ace)); schauZu(ace, kopfPunkt(thatch)); sprechen(thatch, t, REDE, { geste: 'L', staerke: 0.8, seed: 5 }); }
          } else if (a === 'gehen') { gehen(thatch, t, { x0: 150, x1: 900, t0: t0 + 0.2, t1: t0 + 3.4, y: BO, seed: 5 }); gefuehl(thatch, 'froh'); Z.wind = -0.4; }
          else if (sitzt) {
            ruhe(thatch, t, { seed: 5, x: 540, y: kiste.fussY }); sitzen(thatch, kiste.sitzY, 1); gefuehl(thatch, 'froh'); blinzeln(thatch, t, 5);
            if (krug) {                                                   // E04: Krug in der rechten Hand (Bild links), Ellbogen außen, Hand auf Brusthöhe neben dem Körper
              const s = thatch.punkte().oberarm_R.p; armZu(thatch, 'R', [s[0] - 150, s[1] - 170 + 8 * Math.sin((t - t0) * 1.7)], null, 1, { knick: -1 });
              Z.arm.R = 'vor'; halten(thatch, 'R', krug.halter, { winkel: -thatch.punkte().hand_R.a - 0.06 });
            }
          } else if (mitFrucht) {
            ruhe(thatch, t, { seed: 5, x: 540, y: BO, staerke: 0.5 });
            posenFolge(thatch, t, [{ t: t0 + 0.3, pose: 'stehen', halte: 0.1 }, { t: t0 + 1.5, pose: 'frucht_hoch', halte: 9 }]);
            gefuehl(thatch, t > t0 + 1.2 ? 'lachen' : 'froh'); Z.hand.R = 'halten'; Z.arm.R = 'vor';
            halten(thatch, 'R', frucht.halter, { faust: false, versatz: [0, 98], winkel: -thatch.punkte().hand_R.a - 0.1 });   // Frucht bleibt aufrecht, die Hand greift von unten
          } else if (a === 'fass') { gehen(thatch, t, { x0: 150, x1: 900, t0: t0 + 0.2, t1: t0 + 3.4, y: BO, seed: 5 }); thatch.trageFass(); gefuehl(thatch, 'froh'); }
          else { ruhe(thatch, t, { seed: 5, x: 540, y: BO }); thatch.trageFass(); gefuehl(thatch, 'froh'); blinzeln(thatch, t, 5); }
          kamera(b, t, [{ t: -1, x: cam.x, y: cam.y, zoom: cam.zoom }]);
          fertig(thatch); if (ace) fertig(ace);
        },
      };
    } },
];
