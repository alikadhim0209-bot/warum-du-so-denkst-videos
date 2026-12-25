// _fig_marco.js – Bewegungsprobe für Marco im Film-Motor (nur mit  o=test:fig_marco;ohneut:1 ).
// Heller Boden mit Strichen alle 100 px (Fußrutschen sieht man sofort). Zeiten ab satz(1).start, Bild = Sekunde × 30.
// Abschnitte (Sekunden): 0 ruhe + sprechen mit Geste · 4.5 gehen · 9 sitzen (Motor, Kiste: Unterarm auf dem Knie, andere Hand stützt hinten) ·
//   14 hocken (eigene Pose, Kiste in SITZ_HOEHE) · 18 netz ziehen (drei lange Züge am Seil) · 25 reichen (Schale zu Ace) ·
//   29 schulter klopfen (Hand folgt Aces Schulter) · 34 F03: Kopf gesenkt, beide Hände locker unten
// Maßstab wie im Film: MS × FILM_MASSSTAB (= 1). Ace steht als Größenvergleich daneben.
import * as THREE from 'three';
import { erstelleMarco, FILM_MASSSTAB, SITZ_HOEHE, SK } from '/flach2d/figur_marco_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { schriftMesh } from '../motor/buehne2d.js';
import { satz, weich, huegel } from '../motor/zeit.js';
import { flaeche, form } from '../motor/effekte2d.js';
import { ruhe, gehen, sitzen, gefuehl, sprechen, schauZu, armZu, greifen, posenFolge, fertig, kopfPunkt, punktWelt, handPunkt, sitzHoehe } from '../motor/bewegung_plus.js';
import { gruppe, figur, kamera, setzeEbene, sitzKiste } from './hilf_plus.js';

const AB = [[0, 'ruhe sprechen'], [4.5, 'gehen'], [9, 'sitzen (Motor)'], [14, 'hocken (Pose)'], [18, 'netz ziehen'], [25, 'reichen'], [29, 'schulter klopfen'], [34, 'kopf gesenkt']];
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export const szenen = [
  { id: 'fig_marco', von: 1, bis: 13, ut: 'aus',
    baue(b) {
      const BO = 400, MS = 0.42, MB = MS * FILM_MASSSTAB, T0 = satz(1).start;
      b.hintergrund = new THREE.Color(0xcfe3ee);
      const hg = gruppe(b, 10);
      hg.add(flaeche(b.stil, R(-1500, BO + 40, 2600, 3200), 0xcfe3ee, { ordnung: 0 }));
      hg.add(flaeche(b.stil, R(-1500, -600, 2600, BO + 40), 0xf1ead8, { ordnung: 1 }));
      for (let x = -1400; x <= 2500; x += 100) hg.add(flaeche(b.stil, R(x - 2, BO - 70, x + 2, BO + 40), x % 500 === 0 ? 0x8a7a5a : 0xc9bea2, { ordnung: 2 }));
      const sitzG = gruppe(b, 52), hockG = gruppe(b, 52);
      const marco = figur(b, erstelleMarco, { x: 640, y: BO, massstab: MB, ebene: 62, name: 'marco' });
      const ace = figur(b, erstelleAce, { x: 300, y: BO, massstab: MS, ebene: 58, name: 'ace' });
      const S1 = sitzKiste(b, { gruppe: sitzG, x: 640, boden: BO, breite: 420, hoehe: sitzHoehe(marco), farbe: 0xb98a56 });
      const S2 = sitzKiste(b, { gruppe: hockG, x: 640, boden: BO, breite: 420, hoehe: SITZ_HOEHE * SK * MB, farbe: 0xb98a56 });
      sitzG.visible = hockG.visible = false;
      // Seil (hängt gerade nach unten, Griff im Ursprung) und Suppenschale (Rand im Ursprung): je eine eigene Ebene unter der Figur, keine Gruppe in der Gruppe
      const seil = gruppe(b, 56); seil.add(flaeche(b.stil, R(-6, -1400, 6, 30), 0x5a4424, { ordnung: 0 })); seil.add(flaeche(b.stil, R(-3, -1400, 3, 30), 0xc9a66a, { ordnung: 1 }));
      const schale = gruppe(b, 57);
      schale.add(form(b.stil, [[-36, 0], [36, 0], [27, -24], [12, -32], [-12, -32], [-27, -24]], 0xe9e2d0, { ordnung: 2 })); schale.add(flaeche(b.stil, R(-29, -4, 29, 1), 0xb5653a, { ordnung: 3 }));
      const schild = new THREE.Group(); b.hudEbene(schild, 97);
      const marken = AB.map(([, n]) => { const m = schriftMesh(n, { groesse: 44 }); m.position.set(540, 1820, 0); schild.add(m); return m; });
      const wort = (w, s, e) => ({ w, s: T0 + s, e: T0 + e });
      const REDE = [wort('Setz', 0.7, 1.0), wort('dich', 1.05, 1.3), wort('Du', 1.6, 1.8), wort('gehörst', 1.85, 2.3), wort('jetzt', 2.35, 2.7), wort('zu', 2.75, 2.9), wort('uns', 2.95, 3.5)];
      return { zeichne(tf) {
        const t = tf - T0, ab = AB.reduce((r, [t0], i) => (t >= t0 ? i : r), 0), Z = marco.zustand, K = marco.knochen; marken.forEach((m, i) => { m.visible = i === ab; });
        sitzG.visible = ab === 2; hockG.visible = ab === 3; seil.visible = ab === 4; schale.visible = ab === 5;
        ace.wurzel.visible = ab === 0 || ab >= 5;
        setzeEbene(marco, 62); setzeEbene(ace, 58);
        let kam = [{ t: -1, x: 540, y: 960, zoom: 1.0, ruhig: true }];
        if (ab === 0) {                                                           // ---------------- ruhe + sprechen mit kleiner Geste
          ruhe(marco, tf, { seed: 3, x: 660, y: BO }); ruhe(ace, tf, { seed: 2, x: 300, y: BO });
          gefuehl(marco, 'standard'); schauZu(marco, kopfPunkt(ace)); schauZu(ace, kopfPunkt(marco));
          sprechen(marco, tf, REDE, { geste: 'L', staerke: 0.8 });
          kam.push({ t: T0 + 2.0, x: 640, y: 1010, zoom: 2.2, ruhig: true }, { t: T0 + 3.8, x: 540, y: 960, zoom: 1.0, ruhig: true });
        } else if (ab === 1) {                                                    // ---------------- gehen
          gehen(marco, tf, { x0: 180, x1: 900, t0: T0 + 4.9, t1: T0 + 8.4, seed: 3 }); gefuehl(marco, 'standard');
        } else if (ab === 2) {                                                    // ---------------- sitzen (Motor) auf der Kiste
          const k = weich(t, 9.5, 10.5) * (1 - weich(t, 13.0, 13.8));
          ruhe(marco, tf, { seed: 3, x: 640, y: S1.fussY }); sitzen(marco, S1.sitzY, k, { haende: false, spreiz: 1.5 });
          if (k > 0) {                                                            // rechter Unterarm auf dem Knie, linke Hand stützt hinten außen auf der Kiste
            const W = marco.punkte(), kr = W.unterschenkel_R.p, hl = W.oberschenkel_L.p;
            armZu(marco, 'R', [kr[0] + 26, kr[1] + 46], 0.75, k, { knick: -1 }); armZu(marco, 'L', [hl[0] + 196, hl[1] - 26], 1.0, k, { knick: 1 });
            if (k > 0.5) { Z.hand.R = 'locker'; Z.hand.L = 'offen'; }
          }
          gefuehl(marco, 'laecheln');
        } else if (ab === 3) {                                                    // ---------------- eigene Pose hocken auf der Kiste in SITZ_HOEHE
          ruhe(marco, tf, { seed: 3, x: 640, y: S2.fussY + 20 });
          posenFolge(marco, tf, [{ t: T0 + 14.1, pose: 'stehen', halte: 0.2 }, { t: T0 + 15.2, pose: 'hocken', halte: 2.0 }, { t: T0 + 17.9, pose: 'stehen' }]);
          gefuehl(marco, 'standard');
        } else if (ab === 4) {                                                    // ---------------- Netz ziehen: drei lange Züge
          ruhe(marco, tf, { seed: 3, x: 640, y: BO, staerke: 0.4 });
          posenFolge(marco, tf, [{ t: T0 + 18.2, pose: 'laessig', halte: 0.1 }, { t: T0 + 18.9, pose: 'netz_fassen', halte: 0.15 }, { t: T0 + 19.9, pose: 'netz_ziehen', halte: 0.2 },
            { t: T0 + 20.7, pose: 'netz_fassen', halte: 0.15 }, { t: T0 + 21.7, pose: 'netz_ziehen', halte: 0.2 }, { t: T0 + 22.5, pose: 'netz_fassen', halte: 0.15 },
            { t: T0 + 23.5, pose: 'netz_ziehen', halte: 0.4 }, { t: T0 + 24.8, pose: 'laessig' }]);
          gefuehl(marco, 'ernst');
        } else if (ab === 5) {                                                    // ---------------- reichen: Schale zu Ace hin
          ruhe(marco, tf, { seed: 3, x: 700, y: BO }); ruhe(ace, tf, { seed: 2, x: 300, y: BO });
          posenFolge(marco, tf, [{ t: T0 + 25.2, pose: 'stehen', halte: 0.2 }, { t: T0 + 26.3, pose: 'reichen', halte: 1.8 }, { t: T0 + 28.9, pose: 'stehen' }]);
          gefuehl(marco, 'laecheln'); schauZu(marco, kopfPunkt(ace)); schauZu(ace, kopfPunkt(marco)); gefuehl(ace, 'ernst');
        } else if (ab === 6) {                                                    // ---------------- Schulter klopfen: Hand folgt Aces Schulter, drei Mal aus dem Ellbogen
          ruhe(marco, tf, { seed: 3, x: 640, y: BO }); ruhe(ace, tf, { seed: 2, x: 320, y: BO });
          posenFolge(marco, tf, [{ t: T0 + 29.2, pose: 'stehen', halte: 0.2 }, { t: T0 + 30.2, pose: 'klopfen', halte: 3.0 }, { t: T0 + 33.9, pose: 'stehen' }]);
          const an = weich(t, 29.6, 30.2) * (1 - weich(t, 33.2, 33.8)), tap = Math.max(0, Math.sin((t - 30.3) * Math.PI * 2 / 0.8)) * (t > 30.3 && t < 32.7 ? 1 : 0);
          const z0 = punktWelt(ace, 'oberarm_L'), z = [z0[0] + 46, z0[1] + 24];                          // außen oben auf Aces Schulter (Welt-Pixel)
          greifen(marco, 'R', [z[0] + 18 * tap, z[1] + 14 * tap], an, { handWinkel: -0.5 - 0.35 * tap, knick: 1, hand: 'offen' });
          gefuehl(marco, 'laecheln'); schauZu(marco, kopfPunkt(ace)); schauZu(ace, kopfPunkt(marco)); gefuehl(ace, 'neutral');
          kam.push({ t: T0 + 30.0, x: 540, y: 960, zoom: 1.0, ruhig: true }, { t: T0 + 30.8, x: 480, y: 930, zoom: 1.8, ruhig: true });
        } else {                                                                  // ---------------- F03: Kopf gesenkt, beide Hände locker unten
          ruhe(marco, tf, { seed: 3, x: 640, y: BO, staerke: 0.5 }); ruhe(ace, tf, { seed: 2, x: 300, y: BO });
          const k = weich(t, 34.4, 35.6);
          K.hals.rotation.z += 0.05 * k; K.kopf.rotation.z += 0.07 * k; Z.nick = k; Z.blick = [0, -0.6 * k];
          gefuehl(marco, k > 0.4 ? 'traurig' : 'ernst'); marco.lider(1 - 0.35 * k);
          kam.push({ t: T0 + 35.0, x: 540, y: 960, zoom: 1.0, ruhig: true }, { t: T0 + 36.2, x: 640, y: 1010, zoom: 2.2, ruhig: true });
        }
        if (ab !== 7) Z.nick = 0;
        kamera(b, tf, kam);
        fertig(marco); fertig(ace);
        if (ab === 4) { const p = handPunkt(marco, 'R'); seil.position.set(p[0], p[1], 0); }
        if (ab === 5) { const p = handPunkt(marco, 'R'); schale.position.set(p[0] - 10, p[1] + 20, 0); }
      } };
    } },
];
