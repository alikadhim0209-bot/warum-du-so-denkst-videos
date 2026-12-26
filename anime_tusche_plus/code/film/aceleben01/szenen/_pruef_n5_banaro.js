// _pruef_n5_banaro.js – Probe des unabhängigen Prüfers für orte/banaro.js (N5). Nur mit  o=test:pruef_n5_banaro;a:<ansicht>;ohneut:1
// Ändert nichts am Paket. Bildnummer = Sekunde × 30. Die Szene läuft über die Sätze 1–60 (lange Zeit zum Prüfen).
import { erstelleAce, SK as ACE_SK } from '/flach2d/figur_ace_plus.js';
import { erstelleBlackbeard, FILM_MASSSTAB, SITZ_HOEHE, SK } from '/flach2d/figur_blackbeard_plus.js';
import { erstelleAceHut } from '/flach2d/dinge_ace_plus.js';
import { baue as baueBanaro, SITZ_H } from '../orte/banaro.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gehen, gefuehl, schauZu, kopfPunkt, fertig, mitGewicht, pruefeGrenzen } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';
import { Ort } from '../orte/bau_ort.js';
import { ellipse } from '/flach2d/form2d.js';

const MS = 0.45, MB = MS * FILM_MASSSTAB;
const A = {
  // genau der Aufruf aus dem Bericht (Optionen teil, zeit, glut)
  bericht: { opt: { teil: 'ruine', zeit: 'nacht', glut: 0.6 }, cam: 'gk_beide' },
  // nur Standard, ohne jede Option (Steckbrief: legeOrt(b, baueBanaro, { zeit: 'nacht' }))
  standard: { opt: { zeit: 'nacht' }, cam: 'totale' },
  // Ace geht von links durch die Trümmer (G03 Anfang), Kamera folgt
  gehen: { opt: {}, geht: [-420, 300, 0.5, 4.0], cam: 'folge' },
  // Sitz ganz nah: Becken auf der Kante? Füße am Boden?
  sitz_nah: { opt: {}, cam: { x: 980, y: 600, zoom: 1.7 }, ohneAce: true },
  // PI → Hand: Blackbeard steht und reicht die Hand
  hand: { opt: {}, bb: 'hand_reichen', cam: { x: 820, y: 760, zoom: 1.5 }, dunkel: true },
  // Anker als Kreuze
  anker: { opt: {}, cam: { x: 640, y: 760, zoom: 0.8 }, marken: true },
  anker_totale: { opt: {}, cam: 'totale', marken: true, ohneFig: true },
  // falsche Optionen
  falsch: { opt: { teil: 'strasse', zeit: 'tag', glut: 'abc', sitzH: 999, schleier: -1 }, cam: 'gk_beide' },
  // Ecken bei Zoom 0,62
  ecke_lu: { opt: {}, cam: { x: -189, y: 1048, zoom: 0.62 }, ohneFig: true },
  ecke_ro: { opt: {}, cam: { x: 1269, y: 1352, zoom: 0.62 }, ohneFig: true },
  weit: { opt: {}, cam: { x: 640, y: 1300, zoom: 0.5 } },
  // Hut D8 am Anker hut, nah
  hut_ding: { opt: {}, cam: 'hut', hut: true, aceOhneHut: true },
  hut_gk: { opt: {}, cam: 'gk_beide', hut: true, aceOhneHut: true },
  // Ace vorn und hinten im Standstreifen (y 340 und 460), Blackbeard sitzt
  tiefe: { opt: {}, cam: 'gk_beide', aceY: 340, zweiter: 460 },
  // Kameras aus ort.kamera
  gk_ace: { opt: {}, cam: 'gk_ace' },
  ht_bb: { opt: {}, cam: 'ht_blackbeard' },
  unten: { opt: {}, cam: 'unten_ace' },
  totale: { opt: {}, cam: 'totale' },
  leer_mitte: { opt: {}, cam: { x: 540, y: 960, zoom: 1 }, ohneFig: true },
  ohne_schleier: { opt: { schleier: 0 }, cam: 'gk_beide' },
  // absolute Filmzeit an ort.zeichne (statt t − t0)
  abs: { opt: {}, cam: 'totale', absolut: 291 },
};

export const szenen = [
  { id: 'pruefn5', von: 1, bis: 60, ut: 'aus',
    baue(b) {
      const V = A[b.o.a ?? 'bericht'];
      if (!V) throw new Error('Ansicht fehlt: ' + b.o.a);
      const ort = legeOrt(b, baueBanaro, V.opt), t0 = satz(1).start, AN = ort.anker;
      console.log('PRUEF ort: boden=' + ort.boden + ' sitzH=' + ort.sitzH + ' sitzY=' + ort.sitzY + ' glut=' + ort.glut + ' y0=' + ort.y0 + ' breite=' + ort.breite + ' hoehe=' + ort.hoehe + ' x0=' + ort.x0 + ' x1=' + ort.x1 + ' ton=' + JSON.stringify(ort.ton));
      console.log('PRUEF anker: ' + JSON.stringify(AN));
      console.log('PRUEF kamera: ' + JSON.stringify(ort.kamera));
      console.log('PRUEF schichten: ' + ort.schichten.map((s) => s.ebene + '/' + s.parallaxe).join(' '));
      console.log('PRUEF SITZ_H=' + SITZ_H + ' Formel=' + (SITZ_HOEHE * SK * MB).toFixed(1));
      const ace = V.ohneFig ? null : figur(b, erstelleAce, { x: AN.ace[0], y: V.aceY ?? AN.ace[1], massstab: MS, ebene: V.aceY && V.aceY < 400 ? 68 : 64, name: 'ace', hut: !V.aceOhneHut });
      const ace2 = V.zweiter ? figur(b, erstelleAce, { x: 620, y: V.zweiter, massstab: MS, ebene: 56, name: 'ace2' }) : null;
      const bb = V.ohneFig ? null : figur(b, erstelleBlackbeard, { x: AN.sitz[0], y: AN.sitz[1], massstab: MB, ebene: 60, name: 'blackbeard', outfit: 'mantel' });
      const hut = V.hut ? ding(b, erstelleAceHut, { massstab: MS * ACE_SK, ebene: 66, punkt: 'boden' }) : null;
      let mk = null;
      if (V.marken) {
        const o2 = new Ort(b, { breite: 3200, hoehe: 3400, y0: -500, boden: 400 }), m = o2.schicht(89, 1).maler({ kontur: 0, ohneTon: true });
        for (const [n, p] of Object.entries(AN)) {
          const f = ['horizont', 'mond', 'turm', 'giebel'].includes(n) ? 0x40e0ff : 0x40ff60;
          m.linie([[p[0] - 40, p[1]], [p[0] + 40, p[1]]], 5, f); m.linie([[p[0], p[1] - 40], [p[0], p[1] + 40]], 5, f);
        }
        m.flach(ellipse(AN.sonne[0], AN.sonne[1], 450, 450, 0, 64), 0xffe040, { alpha: 0.18 });               // Feuerkugel, Durchmesser 900
        m.linie([[AN.block_l[0], ort.sitzY], [AN.block_r[0], ort.sitzY]], 4, 0xff40ff);                         // Sitzkante
        m.linie([[-1060, 400], [2140, 400]], 2, 0xffffff);                                                     // Bodenlinie
        mk = o2.fertig({}, {}); for (const s of mk.schichten) b.ebene(s.gruppe, s.ebene, { parallaxe: s.parallaxe });
      }
      return {
        zeichne(t) {
          const u = V.absolut != null ? V.absolut + (t - t0) : t - t0;
          ort.zeichne(u); if (mk) mk.zeichne(u);
          let cam = typeof V.cam === 'string' && V.cam !== 'folge' ? ort.kamera[V.cam] : V.cam;
          if (ace) {
            if (V.geht) { const [xa, xb, ta, tb] = V.geht; gehen(ace, t, { x0: xa, x1: xb, t0: t0 + ta, t1: t0 + tb, seed: 3 }); gefuehl(ace, 'ernst'); }
            else { ruhe(ace, t, { seed: 3 }); gefuehl(ace, 'ernst'); if (bb) schauZu(ace, kopfPunkt(bb)); }
            if (V.cam === 'folge') cam = { x: ace.wurzel.position.x + 120, y: 860, zoom: 1.05 };
          }
          if (ace2) { ruhe(ace2, t, { seed: 9 }); gefuehl(ace2, 'ernst'); }
          if (bb) {
            ruhe(bb, t, { seed: 5 });
            mitGewicht(bb, 1, () => bb.pose(V.bb ?? 'sitzen')); gefuehl(bb, 'hohn'); if (ace) schauZu(bb, kopfPunkt(ace));
            if (V.dunkel) { bb.zustand.dunkel = 1; bb.zustand.dunkelT = t; }
          }
          if (hut) { hut.zustand.staub = 0.6; hut.zustand.kipp = 0.08; hut.neu(); hut.halter.position.set(AN.hut[0], AN.hut[1], 0); }
          kamera(b, t, [{ t: -1, x: cam.x, y: cam.y, zoom: cam.zoom }]);
          if (bb) { fertig(bb); const w = pruefeGrenzen(bb); if (w?.length) console.log('PRUEF grenzen bb: ' + JSON.stringify(w)); }
          if (ace2) fertig(ace2);
          if (ace) { fertig(ace); const w = pruefeGrenzen(ace); if (w?.length) console.log('PRUEF grenzen ace: ' + JSON.stringify(w)); }
        },
      };
    } },
];
