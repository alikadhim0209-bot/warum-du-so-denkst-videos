// _pruef_blackbeard.js – Probe des unabhängigen Prüfers für Blackbeard (nur mit  o=test:pruef_blackbeard;ohneut:1 ).
// Zeiten ab satz(1).start, Bild = Sekunde × 30. Die Aufrufe stehen so da, wie sie im Bericht des Bauers stehen.
// Abschnitte: 0 essen + lachen (bord, neben Ace) · 5 gehen (beide Outfits) · 10 sitzen (bord mit eigener Pose, mantel mit Motor)
//             15 lauern + Hand reichen nach links (mantel, Wind) · 20 lauern + gier + abwinken + dunkle Hand (bord) · 25 liegen, knien, sprechen
import * as THREE from 'three';
import { erstelleBlackbeard, FILM_MASSSTAB, SITZ_HOEHE, SK } from '/flach2d/figur_blackbeard_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { satz, weich, huegel } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { ruhe, gehen, sitzen, knien, liegen, gefuehl, sprechen, schauZu, zeigen, winken, armZu, posenFolge, erschrecken, fertig, kopfPunkt, sitzHoehe } from '../motor/bewegung_plus.js';
import { gruppe, figur, kamera, setzeEbene, sitzKiste } from './hilf_plus.js';

const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export const szenen = [
  { id: 'pruef_blackbeard', von: 1, bis: 10, ut: 'aus',
    baue(b) {
      const BO = 400, MS = 0.42, T0 = satz(1).start;
      b.hintergrund = new THREE.Color(0xcfe3ee);
      const hg = gruppe(b, 10);
      hg.add(flaeche(b.stil, R(-1500, BO + 40, 2600, 2600), 0xcfe3ee, { ordnung: 0 }));
      hg.add(flaeche(b.stil, R(-1500, -600, 2600, BO + 40), 0xf1ead8, { ordnung: 1 }));
      for (let x = -1400; x <= 2500; x += 100) hg.add(flaeche(b.stil, R(x - 2, BO - 70, x + 2, BO + 40), x % 500 === 0 ? 0x8a7a5a : 0xc9bea2, { ordnung: 2 }));
      const sitzG = gruppe(b, 52);
      // genau wie im Bericht
      const teach = figur(b, erstelleBlackbeard, { x: 400, y: BO, massstab: MS * FILM_MASSSTAB, ebene: 62, name: 'teach', outfit: 'bord' });
      const kapt = figur(b, erstelleBlackbeard, { x: 330, y: BO, massstab: MS * FILM_MASSSTAB, ebene: 58, name: 'kapt', outfit: 'mantel' });
      const ace = figur(b, erstelleAce, { x: 780, y: BO, massstab: MS, ebene: 66, name: 'ace' });
      const S1 = sitzKiste(b, { gruppe: sitzG, x: 760, boden: BO, breite: 330, hoehe: sitzHoehe(kapt), farbe: 0xb98a56 });
      const S2 = sitzKiste(b, { gruppe: sitzG, x: 330, boden: BO, breite: 360, hoehe: SITZ_HOEHE * SK * MS * FILM_MASSSTAB - 20, farbe: 0x9a948c, ordnung: 10 });
      sitzG.visible = false;
      const wort = (w, s, e) => ({ w, s: T0 + s, e: T0 + e });
      const REDE = [wort('Komm', 28.1, 28.5), wort('unter', 28.55, 28.9), wort('mein', 28.95, 29.2), wort('Kommando', 29.25, 29.9)];
      const cam = (x, y, zoom) => [{ t: -1, x, y, zoom, ruhig: true }];
      return { zeichne(tf) {
        const t = tf - T0, ab = Math.min(5, Math.max(0, Math.floor(t / 5)));
        sitzG.visible = ab === 2;
        const zeige = (fig, an) => { fig.wurzel.visible = an; };
        zeige(teach, ab !== 3); zeige(kapt, ab !== 0 && ab !== 4); zeige(ace, ab === 0 || ab === 3);
        setzeEbene(kapt, 58); setzeEbene(teach, 62); setzeEbene(ace, 66);
        let kam = cam(540, 800, 1.45);
        if (ab === 0) {                                                           // essen, lachen: Zeilen aus dem Bericht
          const t0 = T0 + 0.3;
          ruhe(teach, tf, { seed: 3, x: 400, y: BO }); ruhe(ace, tf, { seed: 2, x: 790, y: BO }); ruhe(kapt, tf, { seed: 5 });
          gefuehl(teach, 'froh');
          posenFolge(teach, tf, [{ t: t0, pose: 'stehen' }, { t: t0 + 0.7, pose: 'essen', halte: 1.5 }, { t: t0 + 2.8, pose: 'lachen', halte: 1.3 }, { t: t0 + 4.7, pose: 'stehen' }]);
          const iss = huegel(t, 0.8, 2.6, 0.25), lach = huegel(t, 2.9, 4.6, 0.3);
          gefuehl(teach, lach > 0.5 ? 'lachen' : 'froh');
          teach.mund(Math.max(iss * (0.45 + 0.4 * Math.sin(tf * 9)), lach * (0.5 + 0.4 * Math.sin(tf * 12))));
          teach.zustand.wackel = lach * Math.sin(tf * 14);
          teach.zustand.nick = 0.25 * iss - 0.8 * lach;
          schauZu(ace, kopfPunkt(teach));
          kam = cam(450, 860, 1.7);
        } else if (ab === 1) {                                                    // gehen: jeder in seiner Bildhälfte
          gehen(teach, tf, { x0: 200, x1: 860, t0: T0 + 5.3, t1: T0 + 9.0, seed: 7 });
          ruhe(kapt, tf, { seed: 4 }); kapt.wurzel.visible = false;
          kapt.zustand.wind = -0.5 * weich(t, 5.5, 6.5);
          ruhe(ace, tf, { seed: 2 });
          kam = cam(545, 860, 1.25);
        } else if (ab === 2) {                                                    // sitzen: bord mit der eigenen Pose (wie in E04, lacht), mantel mit dem Motor
          const k = weich(t, 10.5, 11.4) * (1 - weich(t, 14.2, 14.9));
          ruhe(kapt, tf, { seed: 3, x: 760, y: S1.fussY }); sitzen(kapt, S1.sitzY, k, { haende: false, spreiz: 2.1 });
          if (k > 0) {
            const W = kapt.punkte(), kr = W.unterschenkel_R.p, kl = W.unterschenkel_L.p;
            armZu(kapt, 'R', [kr[0] + 40, kr[1] + 190], 0.62, k, { knick: -1 }); armZu(kapt, 'L', [kl[0] + 34, kl[1] + 160], -0.35, k, { knick: 1 });
          }
          gefuehl(kapt, 'hohn');
          ruhe(teach, tf, { seed: 5, x: 330, y: S2.fussY });
          posenFolge(teach, tf, [{ t: T0 + 10.5, pose: 'stehen' }, { t: T0 + 11.4, pose: 'sitzen', halte: 2.8 }, { t: T0 + 14.9, pose: 'stehen' }]);
          const lach = huegel(t, 11.8, 13.8, 0.3);
          gefuehl(teach, lach > 0.5 ? 'lachen' : 'froh'); teach.mund(lach * (0.5 + 0.4 * Math.sin(tf * 12)));
          teach.zustand.wackel = lach * Math.sin(tf * 14); teach.zustand.nick = -0.6 * lach;
          ruhe(ace, tf, { seed: 2 });
          kam = cam(545, 800, 1.4);
        } else if (ab === 3) {                                                    // lauern, dann Hand reichen nach Bild links (hand_reichen), Ace steht links
          ruhe(kapt, tf, { seed: 5, x: 740, y: BO }); ruhe(ace, tf, { seed: 2, x: 370, y: BO }); ruhe(teach, tf, { seed: 3 });
          posenFolge(kapt, tf, [{ t: T0 + 15.2, pose: 'lauern', halte: 1.4 }, { t: T0 + 17.5, pose: 'hand_reichen', halte: 9 }]);
          const lau = 1 - weich(t, 16.7, 17.5), d = weich(t, 17.2, 19.2);
          gefuehl(kapt, lau > 0.5 ? 'gier' : 'hohn');
          Object.assign(kapt.zustand, { gesichtSchatten: Math.max(lau, 0.5 * d), nick: lau, dunkel: d, dunkelT: tf, dunkelHand: 'R', wind: 0.9 * Math.sin(tf * 1.7), windY: 0.5 * Math.sin(tf * 1.1) });
          schauZu(kapt, kopfPunkt(ace), 1 - lau); schauZu(ace, kopfPunkt(kapt));
          gefuehl(ace, 'ernst');
          kam = cam(560, 800, 1.5);
          if (t >= 19.6) kam = cam(520, 760, 3.2);                                 // Nahaufnahme der schwarzen Hand
        } else if (ab === 4) {                                                    // bord: lauern mit gier (wie F02), abwinken, dunkle Hand
          ruhe(teach, tf, { seed: 3, x: 540, y: BO }); ruhe(kapt, tf, { seed: 5 }); ruhe(ace, tf, { seed: 2 });
          posenFolge(teach, tf, [{ t: T0 + 20.2, pose: 'lauern', halte: 1.9 }, { t: T0 + 22.9, pose: 'abwinken', halte: 0.8 }, { t: T0 + 24.3, pose: 'hand_reichen_L', halte: 5 }]);
          const lau = 1 - weich(t, 22.1, 22.7), d = weich(t, 24.0, 24.6);
          gefuehl(teach, lau > 0.5 ? 'gier' : 'froh');
          Object.assign(teach.zustand, { gesichtSchatten: lau, nick: lau, dunkel: d, dunkelT: tf, dunkelHand: 'L' });
          teach.knochen.hand_L.rotation.z += 0.22 * Math.sin(tf * 10) * huegel(t, 22.8, 23.8, 0.2);
          kam = cam(540, 800, 1.6);
          if (t >= 21.2 && t < 22.1) kam = cam(kopfPunkt(teach)[0], kopfPunkt(teach)[1] + 14, 7.5);   // Nahaufnahme der Augen (F02 „gewartet“)
        } else {                                                                  // liegen (nur zur Auskunft), knien, sprechen mit Geste R
          ruhe(teach, tf, { seed: 3, x: 300, y: BO }); ruhe(kapt, tf, { seed: 5, x: 760, y: BO }); ruhe(ace, tf, { seed: 2 });
          const li = weich(t, 25.2, 26.0) * (1 - weich(t, 27.0, 27.4)), kn = weich(t, 27.6, 28.2);
          if (kn > 0) knien(teach, kn, { bein: 'R' });
          liegen(teach, li, { richtung: 1 });
          gefuehl(teach, 'neutral'); gefuehl(kapt, 'hohn');
          sprechen(kapt, tf, REDE, { geste: 'R' });
          schauZu(kapt, [100, BO + 300]);
          kam = cam(545, 760, 1.4);
        }
        kamera(b, tf, kam);
        fertig(teach); fertig(kapt); fertig(ace);
      } };
    } },
];
