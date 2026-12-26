// _pruef_rouge.js – Probe des unabhängigen Prüfers für das Paket „rouge“. Ändert nichts am Paket.
// Aufruf: node render/render.mjs film/aceleben01 --bild N --param "o=test:pruef_rouge;ohneut:1;a:<ansicht>;…" --aus ausgabe/aceleben01/pruef_rouge/<name>.png
// Ansichten: bett · fenster · fensterein (Pose mit mitGewicht einblenden, k) · h02 · gehen (dir:l|r) · sitzen · wiege · motor (m:knien|sprechen|jubeln|weinen|hinfallen|liegen)
// Kamera: cx, cy, cz überschreiben die Ansicht. Alle Zeiten zählen ab satz(1).start.
import { erstelleRouge } from '/flach2d/figur_rouge_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { baue as baueGeburt } from '../orte/geburtsinsel.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gehen, sitzen, liegen, knien, jubeln, weinen, sprechen, hinfallen, gefuehl, mitGewicht, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, sitzKiste } from './hilf_plus.js';

const CAM = {
  bett: [420, 700, 1.9], fenster: [960, 800, 1.5], fensterein: [960, 800, 1.5], h02: [258, 960, 2.4], gehen: [480, 760, 1.5],
  sitzen: [540, 700, 1.9], wiege: [540, 700, 1.9], motor: [540, 700, 1.5],
};
const num = (v, d) => (v != null ? +v : d);

export const szenen = [
  { id: 'pruef_rouge', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const o = b.o, a = o.a ?? 'bett', t0 = satz(1).start;
      const zimmer = a === 'bett' || a.startsWith('fenster');
      const ort = legeOrt(b, baueGeburt, { teil: zimmer ? 'zimmer' : 'aussen', belegt: a === 'bett' });
      const A = ort.anker;
      let rouge, kiste = null, ace = null;
      // ---- Anlegen genau wie im Bericht des Bauers
      if (a.startsWith('fenster')) rouge = figur(b, erstelleRouge, { x: 990, y: 400, massstab: 0.45, ebene: 60, name: 'rouge', licht: 'gegen', gesicht: 0, bauch: 1 });
      else if (a === 'bett') { rouge = figur(b, erstelleRouge, { x: 740, y: 610, massstab: 0.45, ebene: 60, name: 'rouge', licht: 'gegen', gesicht: 1, bauch: 0, schatten: false }); b.ebene(rouge.vorn, 74); }
      else if (a === 'h02') rouge = figur(b, erstelleRouge, { x: 250, y: 400, massstab: 0.45, ebene: 60, name: 'rouge', licht: 'weich', gesicht: 1, bauch: 0 });
      else {
        if (a === 'sitzen' || a === 'wiege') kiste = sitzKiste(b, { x: 540, boden: 400, breite: 250, hoehe: num(o.h, 150), ebene: 55 });
        rouge = figur(b, erstelleRouge, { x: 540, y: 400, massstab: 0.45, ebene: 60, name: 'rouge', licht: o.licht ?? 'weich', gesicht: 1, bauch: num(o.bauch, a === 'wiege' ? 0 : 1) });
        if (o.ace) { ace = figur(b, erstelleAce, { x: 820, y: 400, massstab: 0.45, ebene: 62, name: 'ace' }); ace.zeichner.basis = 100; }
      }
      return {
        zeichne(t) {
          const s = t - t0, k = num(o.k, Math.min(1, Math.max(0, s / 3))), Z = rouge.zustand;
          ort.zeichne(s);
          if (a === 'fenster') {
            ruhe(rouge, t, { seed: 4, x: A.fenster_steh[0], y: A.fenster_steh[1] }); rouge.pose('fenster');
            if (!o.nr) Z.rahmen = A.fenster_rahmen;
            Z.blickMeer = num(o.bm, k); Z.streich = num(o.st, Math.sin(s * 1.3)); Z.atem = Math.sin(s * 2.1);
            if (o.ges != null) Z.gesicht = +o.ges;
          } else if (a === 'fensterein') {
            ruhe(rouge, t, { seed: 4, x: A.fenster_steh[0], y: A.fenster_steh[1] });
            mitGewicht(rouge, k, () => rouge.pose('fenster'));
            Z.rahmen = k > 0.5 ? A.fenster_rahmen : null; Z.bauchSeite = 0.75 * k;
          } else if (a === 'bett') {
            ruhe(rouge, t, { seed: 4, x: A.bett_fuss[0], y: A.bett_fuss[1], staerke: 0.3 }); liegen(rouge, 1, { richtung: -1 });
            rouge.imBett(num(o.hs, k), o.anker ? A.bett_hand : undefined);
            gefuehl(rouge, 'neutral'); Z.bluete = num(o.bl, 0); Z.blueteZiel = A.bluete_boden;
          } else if (a === 'h02') {
            ruhe(rouge, t, { seed: 4, x: A.strauch[0], y: A.strauch[1] }); rouge.pose('brust'); gefuehl(rouge, 'froh');
            if (o.ges != null) Z.gesicht = +o.ges;
          } else if (a === 'gehen') {
            const l = o.dir === 'l';
            gehen(rouge, t, { x0: l ? 860 : 120, x1: l ? 160 : 820, t0: t0 + 0.2, t1: t0 + 3.4, y: 400, seed: 4 }); gefuehl(rouge, 'froh');
          } else if (a === 'sitzen') {
            ruhe(rouge, t, { seed: 4, x: 540, y: kiste.fussY }); sitzen(rouge, kiste.sitzY, k); gefuehl(rouge, 'froh');
          } else if (a === 'wiege') {
            if (o.steh) { ruhe(rouge, t, { seed: 4, x: 540, y: 400 }); rouge.pose('wiege'); }
            else { ruhe(rouge, t, { seed: 4, x: 540, y: kiste.fussY }); sitzen(rouge, kiste.sitzY, 1, { haende: false }); rouge.haltBuendel(); }
            gefuehl(rouge, 'froh');
          } else if (a === 'motor') {
            const m = o.m ?? 'knien';
            ruhe(rouge, t, { seed: 4, x: 540, y: 400 });
            if (m === 'knien') knien(rouge, k, { bein: o.bein ?? 'R' });
            else if (m === 'jubeln') jubeln(rouge, t, k, { seed: 4 });
            else if (m === 'weinen') weinen(rouge, t, k);
            else if (m === 'sprechen') sprechen(rouge, t, [{ s: t0, e: t0 + 0.8, w: 'Hallo' }, { s: t0 + 0.9, e: t0 + 1.8, w: 'mein' }, { s: t0 + 1.9, e: t0 + 3, w: 'Kleiner' }], { geste: 'R', seed: 4 });
            else if (m === 'hinfallen') hinfallen(rouge, t, t0 + 0.2, { richtung: 1 });
            else if (m === 'liegen') liegen(rouge, k, { richtung: num(o.r, 1) });
            gefuehl(rouge, 'froh');
          }
          if (ace) { ruhe(ace, t, { seed: 7, x: 820, y: 400 }); gefuehl(ace, 'neutral'); }
          const C = CAM[a];
          kamera(b, t, [{ t: -1, x: num(o.cx, C[0]), y: num(o.cy, C[1]), zoom: num(o.cz, C[2]) }]);
          fertig(rouge); if (ace) fertig(ace);
        },
      };
    } },
];
