// _fig_rouge.js – Bewegungstest für Rouge (flach2d/figur_rouge_plus.js) im Film-Motor, mit dem Ort N2 „Insel der Geburt“.
// Aufruf:  node render/render.mjs film/aceleben01 --bild 30 --param "o=test:fig_rouge;ohneut:1;a:<ansicht>[;k:<0…1>]" --aus …
// Ansichten (a:):  ruhe (neben Ace) · gehen (Bild 20, 32, 44 = drei Bilder eines Schritts) · sitzen · wiege (sitzt mit Tuchbündel)
//                  fenster (Gegenlicht, k = Blick aufs Meer) · fenster_nah · bett (k 0…0.5 = Hand sinkt, 0.5…1 = Blüte fällt) · bett_nah · brust (Erinnerungsbild)
// anker:1 (nur bett) = Hand zum Anker bett_hand des Orts (liegt außer Reichweite, der Arm wird dann lang und steif – nur zum Vergleich).
// k fehlt → k läuft mit der Zeit (0 bei Bild 0, 1 nach 3 Sekunden). Alle Zeiten zählen ab satz(1).start.
import { erstelleRouge } from '/flach2d/figur_rouge_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { baue as baueGeburt } from '../orte/geburtsinsel.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gehen, sitzen, liegen, gefuehl, blinzeln, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, sitzKiste } from './hilf_plus.js';

const MS = 0.45;                                                         // Film-Maßstab in diesem Ort: Rouge rund 631 px, Ace rund 708 px
const klemme = (v) => Math.min(1, Math.max(0, v)), weich = (v) => { const k = klemme(v); return k * k * (3 - 2 * k); };
const ANSICHTEN = {
  ruhe: { teil: 'aussen', cam: { x: 420, y: 760, zoom: 1.5 } }, gehen: { teil: 'aussen', cam: { x: 480, y: 760, zoom: 1.4 } },
  sitzen: { teil: 'aussen', cam: { x: 540, y: 700, zoom: 1.7 } }, wiege: { teil: 'aussen', cam: { x: 540, y: 700, zoom: 1.7 } },
  fenster: { teil: 'zimmer', cam: { x: 880, y: 800, zoom: 1.25 } }, fenster_nah: { teil: 'zimmer', cam: { x: 1010, y: 860, zoom: 2.3 } },
  bett: { teil: 'zimmer', belegt: true, cam: { x: 420, y: 640, zoom: 1.2 } }, bett_nah: { teil: 'zimmer', belegt: true, cam: { x: 270, y: 730, zoom: 2.3 } },
  brust: { teil: 'aussen', cam: { x: 258, y: 960, zoom: 2.4 } },
};

export const szenen = [
  { id: 'fig_rouge', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const a = b.o.a ?? 'ruhe', AN = ANSICHTEN[a];
      if (!AN) throw new Error('Ansicht fehlt: ' + a);
      const ort = legeOrt(b, baueGeburt, { teil: AN.teil, belegt: AN.belegt ?? false }), zimmer = AN.teil === 'zimmer', t0 = satz(1).start;
      const imBett = a.startsWith('bett'), sitzt = a === 'sitzen' || a === 'wiege';
      const kiste = sitzt ? sitzKiste(b, { x: 540, boden: 400, breite: 250, hoehe: 150, ebene: 55 }) : null;
      const rouge = figur(b, erstelleRouge, { x: 250, y: 400, massstab: MS, ebene: 60, name: 'rouge', schatten: !imBett,
        licht: zimmer ? 'gegen' : 'weich', gesicht: zimmer && !imBett ? 0 : 1, bauch: imBett || a === 'wiege' || a === 'brust' ? 0 : 1 });
      b.ebene(rouge.vorn, 74);                                           // Arm auf der Decke und fallende Blüte: vor der Bettdecke (Ebene 72)
      const ace = a === 'ruhe' ? figur(b, erstelleAce, { x: 560, y: 400, massstab: MS, ebene: 62, name: 'ace' }) : null;
      return {
        zeichne(t) {
          const s = t - t0, k = b.o.k != null ? +b.o.k : klemme(s / 3), Z = rouge.zustand, A = ort.anker;
          ort.zeichne(s);
          if (a === 'ruhe') { ruhe(rouge, t, { seed: 4, x: 250, y: 400 }); gefuehl(rouge, 'froh'); ruhe(ace, t, { seed: 7, x: 560, y: 400 }); gefuehl(ace, 'neutral'); blinzeln(ace, t, 3); }
          else if (a === 'gehen') { gehen(rouge, t, { x0: 120, x1: 820, t0: t0 + 0.2, t1: t0 + 3.4, y: 400, seed: 4 }); gefuehl(rouge, 'froh'); Z.wind = -0.4; }
          else if (a === 'sitzen') { ruhe(rouge, t, { seed: 4, x: 540, y: kiste.fussY }); sitzen(rouge, kiste.sitzY, 1); gefuehl(rouge, 'froh'); }
          else if (a === 'wiege') { ruhe(rouge, t, { seed: 4, x: 540, y: kiste.fussY }); sitzen(rouge, kiste.sitzY, 1, { haende: false }); rouge.haltBuendel(); rouge.knochen.kopf.rotation.z = -0.16; Z.dreh = 0.14; gefuehl(rouge, 'froh'); }
          else if (a.startsWith('fenster')) {
            ruhe(rouge, t, { seed: 4, x: A.fenster_steh[0], y: A.fenster_steh[1] }); rouge.pose('fenster');
            Z.rahmen = A.fenster_rahmen; Z.blickMeer = weich(k); Z.streich = Math.sin(s * 1.3); Z.atem = Math.sin(s * 2.1); Z.wind = 0.25 * Math.sin(s * 0.9);
          } else if (imBett) {
            ruhe(rouge, t, { seed: 4, x: A.bett_fuss[0], y: A.bett_fuss[1], staerke: 0.3 }); liegen(rouge, 1, { richtung: -1 });
            rouge.imBett(weich(k / 0.5), b.o.anker ? A.bett_hand : null); gefuehl(rouge, 'neutral');   // ohne Anker: Hand auf dem umgeschlagenen Deckenrand an der Hüfte
            Z.bluete = klemme((k - 0.5) / 0.5); Z.blueteZiel = A.bluete_boden;
          } else { ruhe(rouge, t, { seed: 4, x: A.strauch[0], y: A.strauch[1] }); rouge.pose('brust'); gefuehl(rouge, 'froh'); Z.wind = 0.3 * Math.sin(s * 1.1); }
          kamera(b, t, [{ t: -1, x: AN.cam.x, y: AN.cam.y, zoom: AN.cam.zoom }]);
          fertig(rouge); if (ace) fertig(ace);
        },
      };
    } },
];
