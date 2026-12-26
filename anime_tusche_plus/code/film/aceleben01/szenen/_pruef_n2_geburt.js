// _pruef_n2_geburt.js – Probe des unabhängigen Prüfers für den Ort N2 (orte/geburtsinsel.js). Ändert nichts am Paket.
// Aufruf: node render/render.mjs film/aceleben01 --bild 30 --param "o=test:pruef_n2_geburt;ohneut:1;a:<ansicht>[;k:0…1]" --aus …
// Zeiten zählen ab satz(1).start.
import { erstelleRouge } from '/flach2d/figur_rouge_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { baue as baueGeburt, strichliste, bluete } from '../orte/geburtsinsel.js';
import { Ort } from '../orte/bau_ort.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gehen, sitzen, liegen, gefuehl, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const MS = 0.45, klemme = (v) => Math.min(1, Math.max(0, v)), weich = (v) => { const k = klemme(v); return k * k * (3 - 2 * k); };
const AN = {
  // ---- Zimmer mit der echten Rouge
  r_fenster: { opt: { teil: 'zimmer', striche: 20 }, art: 'fenster', garp: 'garp', cam: { x: 1190, y: 900, zoom: 1 } },
  r_fenster_ht: { opt: { teil: 'zimmer', striche: 20 }, art: 'fenster', cam: { x: 900, y: 820, zoom: 1.3 } },
  r_fenster_weit: { opt: { teil: 'zimmer', striche: 20 }, art: 'fenster', garp: 'garp', cam: { x: 760, y: 1000, zoom: 0.8 } },
  r_bett: { opt: { teil: 'zimmer', striche: 20, belegt: true }, art: 'bett', garp: 'garp_bett', cam: { x: 560, y: 820, zoom: 1 } },
  r_bett_anker: { opt: { teil: 'zimmer', striche: 20, belegt: true }, art: 'bett', hand: true, cam: { x: 420, y: 700, zoom: 1.4 } },
  r_bett_feld: { opt: { teil: 'zimmer', striche: 20, belegt: [0.5, 1.5] }, art: 'bett', cam: { x: 420, y: 700, zoom: 1.2 } },
  r_bluete: { opt: { teil: 'zimmer', striche: 20, belegt: true }, art: 'bett', cam: { x: 120, y: 520, zoom: 1.6 } },
  striche7: { opt: { teil: 'zimmer', striche: 7 }, cam: { x: -420, y: 1050, zoom: 2.2 } },
  striche23: { opt: { teil: 'zimmer', striche: 23 }, cam: { x: -420, y: 1050, zoom: 1.4 } },
  tuer_weit: { opt: { teil: 'zimmer' }, garp: 'garp', kind: [1700, 380], cam: { x: 1465, y: 1000, zoom: 0.8 } },
  rand_r: { opt: { teil: 'zimmer' }, garp: 'garp', cam: { x: 1270, y: 1050, zoom: 0.62 } },
  rand_l: { opt: { teil: 'zimmer' }, kind: [-420, 380], cam: { x: -190, y: 1050, zoom: 0.62 } },
  fahrt: { opt: { teil: 'zimmer' }, art: 'fenster', cam: { x: 300, y: 760, zoom: 1.2 } },
  extern: { opt: { teil: 'zimmer', striche: 0 }, extern: true, cam: { x: -420, y: 1050, zoom: 1.2 } },
  // ---- Außen
  a_brust: { opt: { teil: 'aussen' }, art: 'brust', cam: { x: 258, y: 930, zoom: 1.9 } },
  a_gehen: { opt: { teil: 'aussen' }, art: 'gehen', kind: [760, 380], cam: { x: 540, y: 800, zoom: 1.15 } },
  a_bank: { opt: { teil: 'aussen' }, art: 'bank', ace: [1250, 400], cam: { x: 1400, y: 800, zoom: 1.2 } },
  a_rand_r: { opt: { teil: 'aussen' }, ace: [1420, 400], cam: { x: 1270, y: 1230, zoom: 0.62 } },
  a_rand_l: { opt: { teil: 'aussen' }, kind: [-360, 370], cam: { x: -190, y: 1230, zoom: 0.62 } },
  a_unten: { opt: { teil: 'aussen' }, ace: [250, 400], kind: [620, 360], cam: { x: 540, y: 700, zoom: 0.8 } },
  a_spaet: { opt: { teil: 'aussen' }, ace: [250, 400], kind: [1000, 380], cam: { x: 620, y: 1000, zoom: 0.9 } },
};

export const szenen = [
  { id: 'pruefn2', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const a = b.o.a ?? 'r_fenster', V = AN[a];
      if (!V) throw new Error('Ansicht fehlt: ' + a);
      const ort = legeOrt(b, baueGeburt, V.opt), A = ort.anker, t0 = satz(1).start, zimmer = V.opt.teil === 'zimmer';
      console.log('PRUEF ort', JSON.stringify({ boden: ort.boden, breite: ort.breite, hoehe: ort.hoehe, bereich: ort.bereich, teil: ort.teil, ton: ort.ton, liegeY: ort.liegeY, anker: ort.anker,
        deckeY: ort.deckeY ? [330, 450, 740, 868].map((x) => [x, Math.round(ort.deckeY(x)), Math.round(ort.deckeY(x, false))]) : null, ebenen: ort.schichten.map((s) => [s.ebene, s.parallaxe]) }));
      const imBett = V.art === 'bett';
      const rouge = V.art ? figur(b, erstelleRouge, { x: 250, y: 400, massstab: MS, ebene: 60, name: 'rouge', schatten: !imBett,
        licht: zimmer ? 'gegen' : 'weich', gesicht: zimmer && !imBett ? 0 : 1, bauch: imBett || V.art === 'brust' ? 0 : 1 }) : null;
      if (rouge) b.ebene(rouge.vorn, 74);
      const garp = V.garp ? figur(b, erstelleGarp, { x: A[V.garp][0], y: A[V.garp][1], massstab: 0.62 * 0.45, ebene: 76, name: 'garp' }) : null;
      const kind = V.kind ? figur(b, erstelleAceKind, { x: V.kind[0], y: V.kind[1], massstab: 0.55, ebene: 64, name: 'kind' }) : null;
      const ace = V.ace ? figur(b, erstelleAce, { x: V.ace[0], y: V.ace[1], massstab: MS, ebene: 62, name: 'ace', hut: false }) : null;
      if (V.extern) {                                                    // Exporte strichliste und bluete aus einer fremden Datei benutzen
        const o2 = new Ort(b, { breite: 3200, hoehe: 2600, boden: 400 }), s = o2.schicht(23, 1), m = s.maler({ kontur: 3 });
        const g = strichliste(m, -420, 1050, 33, { kante: null, rille: 0xf4efe2 });
        const g2 = strichliste(m, -420, 1250, 12);
        bluete(s.maler({ kontur: 2, ohneTon: true }), -420, 800, 70, 0.4);
        console.log('PRUEF extern', JSON.stringify([g, g2]));
        const e = o2.fertig();
        for (const sc of e.schichten) b.ebene(sc.gruppe, sc.ebene, { parallaxe: sc.parallaxe });
      }
      return {
        zeichne(t) {
          const s = t - t0, k = b.o.k != null ? +b.o.k : klemme(s / 3);
          ort.zeichne(s);
          if (V.art === 'fenster') {
            const Z = rouge.zustand;
            ruhe(rouge, t, { seed: 4, x: A.fenster_steh[0], y: A.fenster_steh[1] }); rouge.pose('fenster');
            Z.rahmen = A.fenster_rahmen; Z.blickMeer = weich(k); Z.streich = Math.sin(s * 1.3); Z.atem = Math.sin(s * 2.1); Z.wind = 0.25 * Math.sin(s * 0.9);
          } else if (imBett) {
            const Z = rouge.zustand;
            ruhe(rouge, t, { seed: 4, x: A.bett_fuss[0], y: A.bett_fuss[1], staerke: 0.3 }); liegen(rouge, 1, { richtung: -1 });
            rouge.imBett(weich(k / 0.5), V.hand ? A.bett_hand : null); gefuehl(rouge, 'neutral');
            Z.bluete = klemme((k - 0.5) / 0.5); Z.blueteZiel = A.bluete_boden;
          } else if (V.art === 'brust') {
            ruhe(rouge, t, { seed: 4, x: A.strauch[0], y: A.strauch[1] }); rouge.pose('brust'); gefuehl(rouge, 'froh'); rouge.zustand.wind = 0.3 * Math.sin(s * 1.1);
          } else if (V.art === 'gehen') {
            gehen(rouge, t, { x0: 120, x1: 900, t0: t0 + 0.2, t1: t0 + 3.6, y: 400, seed: 4 }); gefuehl(rouge, 'froh');
          } else if (V.art === 'bank') {
            ruhe(rouge, t, { seed: 4, x: A.bank[0], y: 380 }); sitzen(rouge, A.bank[1], 1); gefuehl(rouge, 'froh');
          }
          if (garp) { ruhe(garp, t, { seed: 5, x: A[V.garp][0], y: A[V.garp][1] }); gefuehl(garp, 'ernst'); }
          if (kind) { ruhe(kind, t, { seed: 6, x: V.kind[0], y: V.kind[1] }); gefuehl(kind, 'neutral'); }
          if (ace) { ruhe(ace, t, { seed: 7, x: V.ace[0], y: V.ace[1] }); gefuehl(ace, 'neutral'); }
          if (a === 'fahrt') kamera(b, t, [{ t: -1, x: 300, y: 760, zoom: 1.2 }, { t: t0 + 0.2, x: 300, y: 760, zoom: 1.2 }, { t: t0 + 2.2, x: 1300, y: 1000, zoom: 1.2 }]);
          else kamera(b, t, [{ t: -1, x: V.cam.x, y: V.cam.y, zoom: V.cam.zoom }]);
          for (const f of [rouge, garp, kind, ace]) if (f) fertig(f);
        },
      };
    } },
];
