// _bewegung.js – Prüfstand für bewegung_plus.js (nur mit o=test:bewegung;ohneut:1). Heller Boden mit Strichen alle 100 px
// (Fußrutschen sieht man sofort), Ruffy, Zoro, Garp (Film-Maßstab 0,62 × Bühne) und Ruffy als Kind.
// Abschnitte (Sekunden): 0 gehen · 5 rennen · 9 sitzen · 15 hinfallen/liegen/aufstehen · 21 schlag/jubeln/winken · 25 tragen ·
// 30 zeigen/winken/knien · 35 Gummi-Arm 4× · 39 Punch-in/Kopf-Schutz/rahmeFiguren · 45 Ende
import * as THREE from 'three';
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { schriftMesh } from '../motor/buehne2d.js';
import { weich, huegel } from '../motor/zeit.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { ruhe, gehen, rennen, sitzen, knien, liegen, hinfallen, aufstehen, jubeln, schlag, gummiArm, tragen, zeigen, winken, erschrecken, gefuehl, schauZu,
  fertig, kopfPunkt, masse, sitzHoehe } from '../motor/bewegung_plus.js';
import { gruppe, figur, kamera, setzeEbene, sitzKiste } from './hilf_plus.js';

const AB = [[0, 'gehen'], [5, 'rennen'], [9, 'sitzen'], [15, 'fallen liegen aufstehen'], [21, 'schlag jubeln winken'], [25, 'tragen'], [30, 'zeigen winken knien'], [35, 'gummiArm 4x'], [39, 'punch-in rahmen']];
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export const szenen = [
  { id: 'bewegung', von: 1, bis: 14, ut: 'aus',
    baue(b) {
      const BO = 400, M = 0.42;
      b.hintergrund = new THREE.Color(0xcfe3ee);
      const hg = gruppe(b, 10);
      hg.add(flaeche(b.stil, R(-1500, BO + 40, 2600, 2600), 0xcfe3ee, { ordnung: 0 }));
      hg.add(flaeche(b.stil, R(-1500, -600, 2600, BO + 40), 0xf1ead8, { ordnung: 1 }));                    // heller Boden
      for (let x = -1400; x <= 2500; x += 100) hg.add(flaeche(b.stil, R(x - 2, BO - 70, x + 2, BO + 40), x % 500 === 0 ? 0x8a7a5a : 0xc9bea2, { ordnung: 2 }));
      for (let y = 600; y < 2000; y += 200) hg.add(flaeche(b.stil, R(-1500, y - 1, 2600, y + 1), 0xb9d2e0, { ordnung: 2 }));
      // Sitze (Ebene hinter den Figuren, mit sichtbarer Oberseite): Bank für Erwachsene, kleine Kiste für das Kind, Block für Garp
      const sitzG = gruppe(b, 52);
      const zoro = figur(b, erstelleZoro, { x: 950, y: BO + 10, massstab: M, ebene: 58, name: 'zoro' });
      const garp = figur(b, erstelleGarp, { x: 120, y: BO + 10, massstab: 0.62 * M, ebene: 56, name: 'garp' });
      const ruffy = figur(b, erstelleRuffy, { x: 150, y: BO - 30, massstab: M, ebene: 64, name: 'ruffy' });
      const kind = figur(b, erstelleRuffyKind, { x: 100, y: BO - 60, massstab: 0.45, ebene: 68, name: 'kind' });
      const SB = sitzKiste(b, { gruppe: sitzG, x: 495, boden: BO, breite: 440, hoehe: sitzHoehe(ruffy), farbe: 0xb98a56 });
      const SK = sitzKiste(b, { gruppe: sitzG, x: 880, boden: BO, breite: 190, hoehe: sitzHoehe(kind) + 40, farbe: 0xa67846, ordnung: 10 });   // etwas zu hoch: Füße baumeln
      const SG = sitzKiste(b, { gruppe: sitzG, x: 130, boden: BO, breite: 230, hoehe: sitzHoehe(garp) - 50, farbe: 0x9a8a7a, ordnung: 20 });   // etwas zu niedrig: Knie kommen hoch
      sitzG.visible = false;
      const schild = new THREE.Group(); b.hudEbene(schild, 97);
      const marken = AB.map(([, n]) => { const m = schriftMesh(n, { groesse: 44 }); m.position.set(540, 1820, 0); schild.add(m); return m; });
      return { zeichne(t) {
        const ab = AB.reduce((r, [t0], i) => (t >= t0 ? i : r), 0); marken.forEach((m, i) => { m.visible = i === ab; });
        sitzG.visible = ab === 2;
        setzeEbene(kind, 68); setzeEbene(ruffy, 64); setzeEbene(zoro, 58); setzeEbene(garp, 56);
        let kam = [{ t: -1, x: 540, y: 960, zoom: 1, ruhig: true }];
        if (ab === 0) {                                                           // ---------------- gehen
          gehen(ruffy, t, { x0: 150, x1: 900, t0: 0.4, t1: 2.6, seed: 2 });
          if (t < 2.7) gehen(zoro, t, { x0: 950, x1: 250, t0: 0.6, t1: 2.6, seed: 5 }); else gehen(zoro, t, { x0: 250, x1: 700, t0: 3.0, t1: 4.6, seed: 5 });
          gehen(kind, t, { x0: 100, x1: 560, t0: 1.0, t1: 3.2, seed: 4 });
          gehen(garp, t, { x0: 120, x1: 420, t0: 2.4, t1: 4.4, seed: 7 });
        } else if (ab === 1) {                                                    // ---------------- rennen
          rennen(ruffy, t, { x0: 900, x1: 80, t0: 5.4, t1: 6.3, seed: 2 });
          rennen(kind, t, { x0: 560, x1: 1000, t0: 6.2, t1: 6.9, seed: 4 });
          rennen(zoro, t, { x0: 700, x1: 200, t0: 7.0, t1: 7.6, seed: 5 });
          rennen(garp, t, { x0: 420, x1: 900, t0: 7.6, t1: 8.5, seed: 7 });
        } else if (ab === 2) {                                                    // ---------------- sitzen
          const k = weich(t, 9.6, 10.4) * (1 - weich(t, 13.6, 14.4));
          ruhe(ruffy, t, { seed: 2, x: 390, y: SB.fussY }); sitzen(ruffy, SB.sitzY, k);
          ruhe(zoro, t, { seed: 5, x: 600, y: SB.fussY }); sitzen(zoro, SB.sitzY, k, { haende: false });
          ruhe(kind, t, { seed: 4, x: 880, y: SK.fussY }); sitzen(kind, SK.sitzY, k);
          ruhe(garp, t, { seed: 7, x: 130, y: SG.fussY }); sitzen(garp, SG.sitzY, k);
          kam = [{ t: -1, x: 540, y: 960, zoom: 1, ruhig: true }, { t: 11.2, x: 495, y: 700, zoom: 1.7, ruhig: true }, { t: 12.4, x: 500, y: 640, zoom: 1.9, ruhig: true }, { t: 13.2, x: 540, y: 960, zoom: 1, ruhig: true }];
        } else if (ab === 3) {                                                    // ---------------- fallen, liegen, aufstehen
          ruhe(zoro, t, { seed: 5, x: 90, y: BO + 30 }); if (t < 18.2) hinfallen(zoro, t, 15.6, { richtung: 1 }); else aufstehen(zoro, t, 18.2, { richtung: 1 });
          ruhe(ruffy, t, { seed: 2, x: 1010, y: BO - 60 }); liegen(ruffy, weich(t, 16.2, 17.0) * (1 - weich(t, 19.4, 20.4)), { richtung: -1 });
          ruhe(kind, t, { seed: 4, x: 700, y: BO - 190 }); if (t < 19) hinfallen(kind, t, 17.2, { richtung: -1 }); else aufstehen(kind, t, 19, { richtung: -1, dauer: 1.2 });
          ruhe(garp, t, { seed: 7, x: 960, y: BO + 40 }); schauZu(garp, kopfPunkt(zoro));
        } else if (ab === 4) {                                                    // ---------------- schlag, jubeln, winken
          ruhe(zoro, t, { seed: 5, x: 760, y: BO }); ruhe(ruffy, t, { seed: 2, x: 480, y: BO - 20 }); ruhe(kind, t, { seed: 4, x: 240, y: BO - 50 }); ruhe(garp, t, { seed: 7, x: 960, y: BO + 20 });
          const ziel = [zoro.wurzel.position.x - 40, BO + 470];
          schlag(ruffy, t, 22.0, { seite: 'L', ziel }); schlag(ruffy, t, 23.6, { seite: 'R', ziel: [ziel[0], ziel[1] - 60] });
          erschrecken(zoro, t, 22.0, { von: kopfPunkt(ruffy) }); erschrecken(zoro, t, 23.6, { von: kopfPunkt(ruffy) });
          jubeln(kind, t, huegel(t, 21.4, 24.6, 0.3)); winken(garp, t, 'R', huegel(t, 21.6, 24.4, 0.3));
          kam.push({ t: 21.95, x: 620, y: 800, zoom: 1.5, ruhig: true }, { t: 22.7, x: 540, y: 960, zoom: 1, ruhig: true });
        } else if (ab === 5) {                                                    // ---------------- tragen
          ruhe(garp, t, { seed: 7, x: 260, y: BO }); ruhe(kind, t, { seed: 4, x: 260, y: BO });
          if (t < 27.4) gehen(zoro, t, { x0: 900, x1: 640, t0: 25.6, t1: 27.0, seed: 5 }); else ruhe(zoro, t, { seed: 5, x: 640, y: BO + 10 });
          ruhe(ruffy, t, { seed: 2, x: 640, y: BO });
          tragen(garp, kind, { art: 'sitzend', seite: 'L' }); setzeEbene(kind, 57);
          tragen(zoro, ruffy, { art: 'liegend', seite: 'L' }); gefuehl(ruffy, 'traurig'); ruffy.zustand.lid = 0.1;
          kam.push({ t: 27.6, x: 260, y: 860, zoom: 1.6, ruhig: true }, { t: 28.6, x: 640, y: 800, zoom: 1.5, ruhig: true }, { t: 29.4, x: 540, y: 960, zoom: 1, ruhig: true });
        } else if (ab === 6) {                                                    // ---------------- zeigen, winken, knien
          ruhe(ruffy, t, { seed: 2, x: 300, y: BO - 20 }); ruhe(zoro, t, { seed: 5, x: 620, y: BO }); ruhe(kind, t, { seed: 4, x: 860, y: BO - 50 }); ruhe(garp, t, { seed: 7, x: 80, y: BO + 20 });
          const k = huegel(t, 30.4, 34.4, 0.4);
          zeigen(ruffy, 'L', [1000, 1500], k * (1 - weich(t, 32.2, 32.6))); zeigen(ruffy, 'R', [0, 500], weich(t, 32.4, 32.8) * k);
          knien(zoro, k, { bein: 'beide' }); zeigen(zoro, 'R', [300, 300], weich(t, 31.4, 31.9) * k);
          winken(kind, t, 'L', k); knien(garp, k, { bein: 'R' });
        } else if (ab === 7) {                                                    // ---------------- Gummi-Arm bis 4-fache Armlänge
          ruhe(ruffy, t, { seed: 2, x: 130, y: BO - 20 }); ruhe(zoro, t, { seed: 5, x: 980, y: BO }); ruhe(kind, t, { seed: 4, x: 420, y: BO - 60 }); ruhe(garp, t, { seed: 7, x: 700, y: BO + 20 });
          const Mr = masse(ruffy), arm = (Mr.OA + Mr.UA) * M, z1 = [130 + 4 * arm * 0.92, BO + 1150];
          const g = gummiArm(ruffy, t, { seite: 'L', ziel: z1, t0: 35.4, t1: 36.9, halte: 0.3 });
          const g2 = gummiArm(kind, t, { seite: 'R', ziel: [60, 1500], t0: 37.2, t1: 38.4 });
          schauZu(zoro, g.s > 0.05 ? g.hand : kopfPunkt(ruffy)); schauZu(garp, g2.s > 0.05 ? g2.hand : kopfPunkt(kind)); erschrecken(zoro, t, 35.6, { von: z1 });
        } else {                                                                  // ---------------- Punch-in, Kopf-Schutz, rahmen
          ruhe(ruffy, t, { seed: 2, x: 60, y: BO - 20 }); ruhe(zoro, t, { seed: 5, x: 1030, y: BO }); ruhe(kind, t, { seed: 4, x: 420, y: BO - 60 }); ruhe(garp, t, { seed: 7, x: 700, y: BO + 20 });
          kam = [{ t: -1, auf: [ruffy, zoro, kind, garp] }, { t: 39.8, punch: ruffy, zoom: 2.6 }, { t: 40.6, punch: zoro, zoom: 2.2 }, { t: 41.4, punch: kind, zoom: 3 }, { t: 42.2, punch: garp, zoom: 2.4 },
            { t: 43, auf: [kind, garp], bisHuefte: true }, { t: 43.8, auf: [ruffy, kind] }, { t: 44.4, auf: [ruffy, zoro, kind, garp] }];
        }
        kamera(b, t, kam);
        fertig(garp); fertig(zoro); fertig(ruffy); fertig(kind);
      } };
    } },
];
