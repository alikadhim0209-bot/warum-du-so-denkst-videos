// _fig_blackbeard.js – Bewegungsprobe für Blackbeard im Film-Motor (nur mit  o=test:fig_blackbeard;ohneut:1 ).
// Heller Boden mit Strichen alle 100 px (Fußrutschen sieht man sofort). Zeiten ab satz(1).start, Bild = Sekunde × 30.
// Abschnitte (Sekunden): 0 ruhe + sprechen · 4.5 gehen · 9 sitzen · 14 essen + lachen · 19 abwinken, winken, zeigen · 23.5 lauern, Hand reichen mit Finsternis
// teach = Outfit 'bord', kapt = Outfit 'mantel', dazu Ace als Größenvergleich. Maßstab wie im Film: MS × FILM_MASSSTAB.
import * as THREE from 'three';
import { erstelleBlackbeard, FILM_MASSSTAB, SITZ_HOEHE, SK } from '/flach2d/figur_blackbeard_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { schriftMesh } from '../motor/buehne2d.js';
import { satz, weich, huegel } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { ruhe, gehen, sitzen, gefuehl, sprechen, schauZu, zeigen, winken, armZu, posenFolge, erschrecken, fertig, kopfPunkt, sitzHoehe } from '../motor/bewegung_plus.js';
import { gruppe, figur, kamera, setzeEbene, sitzKiste } from './hilf_plus.js';

const AB = [[0, 'ruhe sprechen'], [4.5, 'gehen'], [9, 'sitzen'], [14, 'essen lachen'], [19, 'abwinken winken zeigen'], [23.5, 'lauern hand reichen dunkel']];
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export const szenen = [
  { id: 'fig_blackbeard', von: 1, bis: 10, ut: 'aus',
    baue(b) {
      const BO = 400, MS = 0.42, MB = MS * FILM_MASSSTAB, T0 = satz(1).start;
      b.hintergrund = new THREE.Color(0xcfe3ee);
      const hg = gruppe(b, 10);
      hg.add(flaeche(b.stil, R(-1500, BO + 40, 2600, 2600), 0xcfe3ee, { ordnung: 0 }));
      hg.add(flaeche(b.stil, R(-1500, -600, 2600, BO + 40), 0xf1ead8, { ordnung: 1 }));
      for (let x = -1400; x <= 2500; x += 100) hg.add(flaeche(b.stil, R(x - 2, BO - 70, x + 2, BO + 40), x % 500 === 0 ? 0x8a7a5a : 0xc9bea2, { ordnung: 2 }));
      const sitzG = gruppe(b, 52);
      const kapt = figur(b, erstelleBlackbeard, { x: 700, y: BO, massstab: MB, ebene: 58, name: 'kapt', outfit: 'mantel' });
      const teach = figur(b, erstelleBlackbeard, { x: 400, y: BO, massstab: MB, ebene: 62, name: 'teach', outfit: 'bord' });
      const ace = figur(b, erstelleAce, { x: 780, y: BO, massstab: MS, ebene: 66, name: 'ace' });
      // Sitze: Kiste für sitzen() aus dem Motor (teach), Trümmerblock für die eigene Pose 'sitzen' (kapt, Sitzfläche bei SITZ_HOEHE)
      const S1 = sitzKiste(b, { gruppe: sitzG, x: 360, boden: BO, breite: 330, hoehe: sitzHoehe(teach), farbe: 0xb98a56 });
      const S2 = sitzKiste(b, { gruppe: sitzG, x: 740, boden: BO, breite: 360, hoehe: SITZ_HOEHE * SK * MB - 20, farbe: 0x9a948c, ordnung: 10 });
      sitzG.visible = false;
      const schild = new THREE.Group(); b.hudEbene(schild, 97);
      const marken = AB.map(([, n]) => { const m = schriftMesh(n, { groesse: 44 }); m.position.set(540, 1820, 0); schild.add(m); return m; });
      const wort = (w, s, e) => ({ w, s: T0 + s, e: T0 + e });
      const REDE = [wort('Zehahaha', 0.7, 1.4), wort('Kommandant', 1.6, 2.3), wort('Ace', 2.35, 2.7), wort('trink', 2.9, 3.2), wort('mit', 3.25, 3.4), wort('uns', 3.45, 3.8)];
      return { zeichne(tf) {
        const t = tf - T0, ab = AB.reduce((r, [t0], i) => (t >= t0 ? i : r), 0); marken.forEach((m, i) => { m.visible = i === ab; });
        sitzG.visible = ab === 2;
        const zeige = (fig, an) => { fig.wurzel.visible = an; };
        zeige(teach, ab !== 5); zeige(kapt, ab === 1 || ab === 2 || ab === 4 || ab === 5); zeige(ace, ab === 0 || ab === 3 || ab === 5);
        setzeEbene(kapt, 58); setzeEbene(teach, 62); setzeEbene(ace, 66);
        let kam = [{ t: -1, x: 540, y: 800, zoom: 1.45, ruhig: true }];
        if (ab === 0) {                                                           // ---------------- ruhe + sprechen
          ruhe(teach, tf, { seed: 3, x: 380, y: BO }); ruhe(ace, tf, { seed: 2, x: 770, y: BO }); ruhe(kapt, tf, { seed: 5 });
          gefuehl(teach, 'froh'); schauZu(teach, kopfPunkt(ace)); schauZu(ace, kopfPunkt(teach));
          sprechen(teach, tf, REDE, { geste: 'L' });
          kam.push({ t: T0 + 2.0, x: 420, y: 860, zoom: 2.6, ruhig: true }, { t: T0 + 3.6, x: 540, y: 800, zoom: 1.45, ruhig: true });
        } else if (ab === 1) {                                                    // ---------------- gehen (beide Outfits, gegenläufig)
          gehen(teach, tf, { x0: 230, x1: 820, t0: T0 + 4.9, t1: T0 + 8.3, seed: 3 });
          gehen(kapt, tf, { x0: 880, x1: 280, t0: T0 + 5.2, t1: T0 + 8.5, seed: 5 });
          ruhe(ace, tf, { seed: 2 });
        } else if (ab === 2) {                                                    // ---------------- sitzen
          const k = weich(t, 9.5, 10.4) * (1 - weich(t, 13.2, 13.9));
          ruhe(teach, tf, { seed: 3, x: 360, y: S1.fussY }); sitzen(teach, S1.sitzY, k, { haende: false, spreiz: 2.1 });
          if (k > 0) {                                                            // Arme nicht spiegelgleich: rechter Unterarm auf dem Schenkel, linke Hand stützt
            const W = teach.punkte(), kr = W.unterschenkel_R.p, kl = W.unterschenkel_L.p;
            armZu(teach, 'R', [kr[0] + 40, kr[1] + 190], 0.62, k, { knick: -1 }); armZu(teach, 'L', [kl[0] + 34, kl[1] + 160], -0.35, k, { knick: 1 });
            if (k > 0.5) teach.zustand.hand.L = 'offen';
          }
          gefuehl(teach, 'froh');
          ruhe(kapt, tf, { seed: 5, x: 740, y: S2.fussY });
          posenFolge(kapt, tf, [{ t: T0 + 9.5, pose: 'stehen' }, { t: T0 + 10.4, pose: 'sitzen', halte: 2.8 }, { t: T0 + 13.9, pose: 'stehen' }]);
          gefuehl(kapt, 'hohn'); ruhe(ace, tf, { seed: 2 });
          kam.push({ t: T0 + 11.4, x: 540, y: 760, zoom: 1.9, ruhig: true }, { t: T0 + 13.0, x: 540, y: 800, zoom: 1.45, ruhig: true });
        } else if (ab === 3) {                                                    // ---------------- essen, dann lachen
          ruhe(teach, tf, { seed: 3, x: 400, y: BO }); ruhe(ace, tf, { seed: 2, x: 790, y: BO }); ruhe(kapt, tf, { seed: 5 });
          posenFolge(teach, tf, [{ t: T0 + 14.2, pose: 'stehen' }, { t: T0 + 14.9, pose: 'essen', halte: 1.5 }, { t: T0 + 17.0, pose: 'lachen', halte: 1.3 }, { t: T0 + 18.9, pose: 'stehen' }]);
          const iss = huegel(t, 14.7, 16.5, 0.25), lach = huegel(t, 16.8, 18.5, 0.3);
          gefuehl(teach, lach > 0.5 ? 'lachen' : 'froh');
          teach.mund(Math.max(iss * (0.45 + 0.4 * Math.sin(tf * 9)), lach * (0.5 + 0.4 * Math.sin(tf * 12))));
          teach.zustand.wackel = lach * Math.sin(tf * 14);
          teach.zustand.nick = 0.25 * iss - 0.8 * lach;                           // Kopf weich nicken (die Posen schalten nick sonst hart um)
          schauZu(ace, kopfPunkt(teach));
          kam.push({ t: T0 + 15.4, x: 400, y: 880, zoom: 2.4, ruhig: true }, { t: T0 + 16.6, x: 540, y: 800, zoom: 1.45, ruhig: true });
        } else if (ab === 4) {                                                    // ---------------- abwinken (eigene Pose), winken und zeigen (Motor)
          ruhe(teach, tf, { seed: 3, x: 300, y: BO }); ruhe(kapt, tf, { seed: 5, x: 660, y: BO }); ruhe(ace, tf, { seed: 2 });
          posenFolge(teach, tf, [{ t: T0 + 19.3, pose: 'stehen' }, { t: T0 + 19.9, pose: 'abwinken', halte: 1.6 }, { t: T0 + 22.2, pose: 'stehen' }]);
          teach.knochen.hand_L.rotation.z += 0.22 * Math.sin(tf * 10) * huegel(t, 19.8, 21.6, 0.2);     // kleines Wedeln aus dem Handgelenk
          gefuehl(teach, 'froh');
          winken(kapt, tf, 'R', huegel(t, 19.4, 21.2, 0.3)); zeigen(kapt, 'L', [900, BO + 760], huegel(t, 21.3, 23.2, 0.3));
          gefuehl(kapt, 'hohn');
          kam = [{ t: -1, x: 540, y: 800, zoom: 1.25, ruhig: true }];
        } else {                                                                  // ---------------- lauern, dann die schwarze Hand reichen
          ruhe(kapt, tf, { seed: 5, x: 330, y: BO }); ruhe(ace, tf, { seed: 2, x: 860, y: BO }); ruhe(teach, tf, { seed: 3 });
          posenFolge(kapt, tf, [{ t: T0 + 23.9, pose: 'stehen' }, { t: T0 + 24.5, pose: 'lauern', halte: 1.4 }, { t: T0 + 26.8, pose: 'hand_reichen_L', halte: 9 }]);
          const lau = 1 - weich(t, 26.0, 26.8), d = weich(t, 26.4, 27.8);
          gefuehl(kapt, lau > 0.5 ? 'gier' : 'hohn');
          Object.assign(kapt.zustand, { gesichtSchatten: Math.max(lau, 0.5 * d), nick: lau, dunkel: d, dunkelT: tf, dunkelHand: 'L' });
          schauZu(kapt, kopfPunkt(ace), 1 - lau); schauZu(ace, kopfPunkt(kapt));
          gefuehl(ace, t > 27 ? 'ernst' : 'neutral'); erschrecken(ace, tf, T0 + 27.2, { von: kopfPunkt(kapt) });
          kam.push({ t: T0 + 24.6, x: 330, y: 900, zoom: 2.5, ruhig: true }, { t: T0 + 26.2, x: 560, y: 800, zoom: 1.5, ruhig: true });
        }
        kamera(b, tf, kam);
        fertig(teach); fertig(kapt); fertig(ace);
      } };
    } },
];
