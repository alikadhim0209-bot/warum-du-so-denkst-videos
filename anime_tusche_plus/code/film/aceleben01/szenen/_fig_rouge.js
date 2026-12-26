// _fig_rouge.js – Bewegungstest für Rouge (flach2d/figur_rouge_plus.js) im Film-Motor, mit dem Ort N2 „Insel der Geburt“.
// Aufruf:  node render/render.mjs film/aceleben01 --bild 30 --param "o=test:fig_rouge;ohneut:1;a:<ansicht>[;k:<0…1>]" --aus …
// Ansichten (a:):  ruhe (neben Ace) · gehen (Bild 20, 32, 44 = drei Bilder eines Schritts) · sitzen · wiege (sitzt mit Tuchbündel)
//                  fenster (Gegenlicht, k = Blick aufs Meer) · fenster_nah · bett (k 0…0.5 = Hand sinkt, 0.5…1 = Blüte fällt) · bett_nah · brust (Erinnerungsbild)
// Die Hand im Bett liegt auf dem Anker bett_hand des Orts. ohneanker:1 = ohne Anker (Hand an der festen Stelle neben der Hüfte).
// k fehlt → k läuft mit der Zeit (0 bei Bild 0, 1 nach 3 Sekunden). Alle Zeiten zählen ab satz(1).start.
// Einzeln setzen (statt k): hs (handSinkt 0…1) · bl (bluete 0…1) · bm (blickMeer 0…1) · ges (gesicht 0…1) · dir:l (gehen nach links)
// Kamera überschreiben: cx, cy, cz. Mit frei:1 steht die Kamera genau dort (sonst hält der Motor die Köpfe im Bild).   Beispiel Hand nah: a:bett;hs:1;frei:1;cx:360;cy:740;cz:3.4
import { erstelleRouge } from '/flach2d/figur_rouge_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { baue as baueGeburt } from '../orte/geburtsinsel.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gehen, sitzen, liegen, gefuehl, blinzeln, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, sitzKiste } from './hilf_plus.js';

const MS = 0.45;                                                         // Film-Maßstab in diesem Ort: Rouge rund 631 px, Ace rund 708 px
const klemme = (v) => Math.min(1, Math.max(0, v)), weich = (v) => { const k = klemme(v); return k * k * (3 - 2 * k); }, num = (v, d) => (v != null ? +v : d);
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
          const o = b.o, s = t - t0, k = o.k != null ? +o.k : klemme(s / 3), Z = rouge.zustand, A = ort.anker;
          ort.zeichne(s);
          if (a === 'ruhe') { ruhe(rouge, t, { seed: 4, x: 250, y: 400 }); gefuehl(rouge, 'froh'); ruhe(ace, t, { seed: 7, x: 560, y: 400 }); gefuehl(ace, 'neutral'); blinzeln(ace, t, 3); }
          else if (a === 'gehen') { const l = o.dir === 'l'; gehen(rouge, t, { x0: l ? 860 : 120, x1: l ? 160 : 820, t0: t0 + 0.2, t1: t0 + 3.4, y: 400, seed: 4 }); gefuehl(rouge, 'froh'); Z.wind = l ? 0.4 : -0.4; }
          else if (a === 'sitzen') { ruhe(rouge, t, { seed: 4, x: 540, y: kiste.fussY }); sitzen(rouge, kiste.sitzY, 1); gefuehl(rouge, 'froh'); }
          else if (a === 'wiege') { ruhe(rouge, t, { seed: 4, x: 540, y: kiste.fussY }); sitzen(rouge, kiste.sitzY, 1, { haende: false }); rouge.haltBuendel(); rouge.knochen.kopf.rotation.z = -0.16; Z.dreh = 0.14; gefuehl(rouge, 'froh'); }
          else if (a.startsWith('fenster')) {
            ruhe(rouge, t, { seed: 4, x: A.fenster_steh[0], y: A.fenster_steh[1] }); rouge.pose('fenster');
            Z.rahmen = A.fenster_rahmen; Z.blickMeer = num(o.bm, weich(k)); Z.streich = Math.sin(s * 1.3); Z.atem = Math.sin(s * 2.1); Z.wind = 0.25 * Math.sin(s * 0.9);
            if (o.ges != null) Z.gesicht = +o.ges;
          } else if (imBett) {
            ruhe(rouge, t, { seed: 4, x: A.bett_fuss[0], y: A.bett_fuss[1], staerke: 0.3 }); liegen(rouge, 1, { richtung: -1 });
            rouge.imBett(num(o.hs, weich(k / 0.5)), o.ohneanker ? null : A.bett_hand); gefuehl(rouge, 'neutral');   // die Handfläche liegt auf dem Anker bett_hand (oben auf dem Deckenrand)
            Z.bluete = num(o.bl, klemme((k - 0.5) / 0.5)); Z.blueteZiel = A.bluete_boden;
          } else { ruhe(rouge, t, { seed: 4, x: A.strauch[0], y: A.strauch[1] }); rouge.pose('brust'); gefuehl(rouge, 'froh'); Z.wind = 0.3 * Math.sin(s * 1.1); if (o.ges != null) Z.gesicht = +o.ges; }
          if (o.frei) b.schaue(num(o.cx, AN.cam.x), num(o.cy, AN.cam.y), num(o.cz, AN.cam.zoom), 0);        // frei:1 = Kamera genau auf cx, cy (ohne Kopf-Schutz), z. B. für die Hand nah
          else kamera(b, t, [{ t: -1, x: num(o.cx, AN.cam.x), y: num(o.cy, AN.cam.y), zoom: num(o.cz, AN.cam.zoom) }]);
          fertig(rouge); if (ace) fertig(ace);
        },
      };
    } },
];
