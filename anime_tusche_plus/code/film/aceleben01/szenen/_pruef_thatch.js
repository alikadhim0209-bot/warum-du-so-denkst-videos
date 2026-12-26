// _pruef_thatch.js – Probe des unabhängigen Prüfers für Thatch (flach2d/figur_thatch_plus.js). Nur mit  o=test:pruef_thatch;ohneut:1;a:<ansicht> .
// Die Aufrufe stehen so da wie im Bericht des Bauers. Ort: Deck von Whitebeards Schiff (orte/whitebeard_deck.js). Zeiten ab satz(1).start.
// Ansichten: frucht (Tag, echte dunkle Frucht, neben Ace) · frucht_nah · krug (Nacht, Feuer, sitzt) · fass (geht nach links mit Fass)
//            gehen (geht nach links) · rede_r · rede_beide · schreck · winken · zeigen · jubeln · knien · rennen · folge (posenFolge stehen → frucht_hoch)
import { erstelleThatch, FILM_MASSSTAB, SK } from '/flach2d/figur_thatch_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleBierkrug } from '/flach2d/dinge_plus.js';
import { erstelleDunkleFrucht } from '/flach2d/dinge_ace_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { satz, weich } from '../motor/zeit.js';
import { ruhe, gehen, rennen, sitzen, knien, jubeln, winken, zeigen, erschrecken, gefuehl, blinzeln, sprechen, schauZu, armZu, halten, fertig, kopfPunkt, sitzHoehe, posenFolge } from '../motor/bewegung_plus.js';
import { legeOrt, figur, sitzKiste, kamera } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';

const BODEN = 400, MS = 0.45;
const CAM = {
  frucht: { x: 760, y: 900, zoom: 1.25 }, frucht_nah: { x: 590, y: 1120, zoom: 3.0 }, krug: { x: 1380, y: 800, zoom: 1.35 }, feuer: { x: 1230, y: 760, zoom: 1.7 }, fass: { x: 540, y: 860, zoom: 1.2 },
  gehen: { x: 540, y: 860, zoom: 1.2 }, rede_r: { x: 760, y: 940, zoom: 1.6 }, rede_beide: { x: 760, y: 940, zoom: 1.6 }, schreck: { x: 760, y: 940, zoom: 1.6 },
  winken: { x: 760, y: 900, zoom: 1.3 }, zeigen: { x: 760, y: 900, zoom: 1.3 }, jubeln: { x: 760, y: 900, zoom: 1.3 }, knien: { x: 760, y: 800, zoom: 1.3 },
  rennen: { x: 540, y: 860, zoom: 1.2 }, folge: { x: 760, y: 900, zoom: 1.25 },
};

export const szenen = [
  { id: 'pruef_thatch', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const a = b.o.a ?? 'frucht', cam = CAM[a], t0 = satz(1).start;
      if (!cam) throw new Error('Ansicht fehlt: ' + a);
      const nacht = a === 'krug', amFeuer = a === 'feuer', mitFrucht = a.startsWith('frucht') || a === 'folge', lauf = a === 'fass' || a === 'gehen' || a === 'rennen';
      const ort = legeOrt(b, baueWbDeck, nacht ? { teil: 'deck', zeit: 'nacht', feuer: true } : amFeuer ? { teil: 'deck', zeit: 'abend', feuer: true } : { teil: 'deck' });
      const tx = nacht || amFeuer ? 1200 : 640;
      const thatch = figur(b, erstelleThatch, { x: tx, y: BODEN, massstab: MS * FILM_MASSSTAB, ebene: 62, name: 'thatch' });
      const ace = !lauf && !nacht && !amFeuer ? figur(b, erstelleAce, { x: 960, y: BODEN, massstab: MS, ebene: 58, name: 'ace' }) : null;
      const aceGeht = a === 'gehen' && b.o.wer === 'ace' ? figur(b, erstelleAce, { x: 640, y: BODEN, massstab: MS, ebene: 64, name: 'acegeht' }) : null;
      const kiste = nacht ? sitzKiste(b, { x: tx, boden: BODEN, breite: 420, hoehe: sitzHoehe(thatch), ebene: 55 }) : null;
      const krug = nacht || amFeuer ? ding(b, erstelleBierkrug, { massstab: 0.7 * MS, ebene: 61 }) : null;
      const frucht = mitFrucht ? ding(b, erstelleDunkleFrucht, { massstab: 1.0 * SK * MS, ebene: 61 }) : null;      // rund 190 Figur-Pixel breit
      const wort = (w, s, e) => ({ w, s: t0 + s, e: t0 + e });
      const REDE = [wort('Schau', 0.5, 0.8), wort('mal', 0.85, 1.1), wort('was', 1.15, 1.4), wort('ich', 1.45, 1.6), wort('gefunden', 1.65, 2.3), wort('habe', 2.35, 2.8)];
      console.log('Pruef: sitzHoehe(thatch) = ' + sitzHoehe(thatch).toFixed(1) + ' · gesichter ' + thatch.gesichter.join(','));
      return {
        zeichne(t) {
          const Z = thatch.zustand;
          ort.zeichne(t - t0);
          if (ace) { ruhe(ace, t, { seed: 7, x: 960, y: BODEN }); gefuehl(ace, 'neutral'); schauZu(ace, kopfPunkt(thatch)); }
          if (a === 'frucht' || a === 'frucht_nah') {
            ruhe(thatch, t, { seed: 5, x: tx, y: BODEN, staerke: 0.5 });
            gefuehl(thatch, t > t0 + 1.2 ? 'lachen' : 'froh'); thatch.hebeFrucht(b.o.k != null ? +b.o.k : weich(t, t0 + 0.3, t0 + 1.5));
            Z.hand.R = 'halten';
            halten(thatch, 'R', frucht.halter, { faust: false, versatz: [0, b.o.fv != null ? +b.o.fv : 98], winkel: -thatch.punkte().hand_R.a - 0.1 });   // fv: Probe des Prüfers
          } else if (a === 'folge') {                                      // was passiert, wenn ein Szenen-Helfer doch posenFolge nimmt
            ruhe(thatch, t, { seed: 5, x: tx, y: BODEN, staerke: 0.5 });
            posenFolge(thatch, t, [{ t: t0, pose: 'stehen' }, { t: t0 + 1.2, pose: 'frucht_hoch' }]); gefuehl(thatch, 'lachen');
            halten(thatch, 'R', frucht.halter, { faust: false, versatz: [0, 98], winkel: -thatch.punkte().hand_R.a - 0.1 });
          } else if (a === 'krug') {
            ruhe(thatch, t, { seed: 5, x: tx, y: kiste.fussY }); sitzen(thatch, kiste.sitzY, 1); gefuehl(thatch, 'lachen'); blinzeln(thatch, t, 5);
            const s = thatch.punkte().oberarm_R.p; armZu(thatch, 'R', [s[0] - 215, s[1] - 40]); thatch.zustand.arm.R = 'vor';
            halten(thatch, 'R', krug.halter, { winkel: -thatch.punkte().hand_R.a - 0.06 });
          } else if (a === 'feuer') {                                      // E04: auf der Kiste des Orts (Anker am_feuer_l [1200,385], Oberseite 590)
            ruhe(thatch, t, { seed: 5, x: 1200, y: 385 }); sitzen(thatch, 590, 1); gefuehl(thatch, 'froh'); blinzeln(thatch, t, 5);
            const s = thatch.punkte().oberarm_R.p; armZu(thatch, 'R', [s[0] - 215, s[1] - 40]); thatch.zustand.arm.R = 'vor';
            halten(thatch, 'R', krug.halter, { winkel: -thatch.punkte().hand_R.a - 0.06 });
          } else if (a === 'fass') { gehen(thatch, t, { x0: 950, x1: 120, t0: t0 + 0.2, t1: t0 + 3.4, y: BODEN, seed: 5 }); thatch.trageFass(); gefuehl(thatch, 'froh'); }
          else if (a === 'gehen') {
            gehen(thatch, t, { x0: 950, x1: 120, t0: t0 + 0.2, t1: t0 + 3.4, y: BODEN, seed: 5 }); gefuehl(thatch, 'froh');
            if (aceGeht) { gehen(aceGeht, t, { x0: 950, x1: 120, t0: t0 + 0.2, t1: t0 + 3.4, y: BODEN - 0, seed: 5 }); thatch.wurzel.visible = false; if (thatch.schatten) thatch.schatten.visible = false; }   // Vergleich: Ace im selben Schritt
          }
          else if (a === 'rennen') { rennen(thatch, t, { x0: 100, x1: 1000, t0: t0 + 0.2, t1: t0 + 2.2, y: BODEN, seed: 5 }); gefuehl(thatch, 'schreck'); }
          else {
            ruhe(thatch, t, { seed: 5, x: tx, y: BODEN }); gefuehl(thatch, 'froh'); blinzeln(thatch, t, 5); schauZu(thatch, kopfPunkt(ace));
            if (a === 'rede_r') sprechen(thatch, t, REDE, { geste: 'R', staerke: 1, seed: 5 });
            if (a === 'rede_beide') sprechen(thatch, t, REDE, { geste: 'beide', staerke: 1, seed: 5 });
            if (a === 'schreck') { erschrecken(thatch, t, t0 + 0.6, { von: kopfPunkt(ace), rest: 0.6 }); if (t > t0 + 0.6) gefuehl(thatch, 'schreck'); }
            if (a === 'winken') winken(thatch, t, 'L', 1);
            if (a === 'zeigen') zeigen(thatch, 'L', kopfPunkt(ace), 1);
            if (a === 'jubeln') { jubeln(thatch, t, 1, { seed: 5 }); gefuehl(thatch, 'lachen'); }
            if (a === 'knien') knien(thatch, 1, { bein: 'R' });
          }
          kamera(b, t, [{ t: -1, x: cam.x, y: cam.y, zoom: cam.zoom }]);
          fertig(thatch); if (ace) fertig(ace); if (aceGeht) fertig(aceGeht);
        },
      };
    } },
];
