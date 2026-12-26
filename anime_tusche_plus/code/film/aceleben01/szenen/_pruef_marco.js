// _pruef_marco.js – Probe des unabhängigen Prüfers für Marco (nur mit  o=test:pruef_marco;ohneut:1 ).
// Zeiten ab satz(1).start (0,055 s). Bild = (0,055 + Sekunde) × 30.
// Abschnitte (Sekunden): 0 ruhe + sprechen (Geste R, Ace rechts) · 4 gehen nach links · 9 sitzen (Aufruf aus dem Bericht) ·
//   14 liegen (Kopf rechts) · 16.5 liegen (Kopf links) · 19 knien · 23 klopfen_L (Ace rechts) · 29 reichen (Mitte der Bewegung) ·
//   34 netz (Mitte der Bewegung) · 40 hocken (Mitte der Bewegung)
import * as THREE from 'three';
import { erstelleMarco, FILM_MASSSTAB, SITZ_HOEHE, SK } from '/flach2d/figur_marco_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { schriftMesh } from '../motor/buehne2d.js';
import { satz, weich } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { ruhe, gehen, sitzen, knien, liegen, gefuehl, sprechen, schauZu, armZu, greifen, posenFolge, fertig, kopfPunkt, punktWelt, handPunkt, sitzHoehe } from '../motor/bewegung_plus.js';
import { gruppe, figur, kamera, setzeEbene, sitzKiste } from './hilf_plus.js';

const AB = [[0, 'P ruhe sprechen R'], [4, 'P gehen links'], [9, 'P sitzen Bericht'], [14, 'P liegen rechts'], [16.5, 'P liegen links'], [19, 'P knien'],
  [23, 'P klopfen_L'], [29, 'P reichen'], [34, 'P netz'], [40, 'P hocken']];
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export const szenen = [
  { id: 'pruef_marco', von: 1, bis: 13, ut: 'aus',
    baue(b) {
      const BO = 400, MS = 0.42, T0 = satz(1).start;
      b.hintergrund = new THREE.Color(0xcfe3ee);
      const hg = gruppe(b, 10);
      hg.add(flaeche(b.stil, R(-1500, BO + 40, 2600, 3200), 0xcfe3ee, { ordnung: 0 }));
      hg.add(flaeche(b.stil, R(-1500, -600, 2600, BO + 40), 0xf1ead8, { ordnung: 1 }));
      for (let x = -1400; x <= 2500; x += 100) hg.add(flaeche(b.stil, R(x - 2, BO - 70, x + 2, BO + 40), x % 500 === 0 ? 0x8a7a5a : 0xc9bea2, { ordnung: 2 }));
      const sitzG = gruppe(b, 52), hockG = gruppe(b, 52);
      // genau der Aufruf aus dem Bericht des Bauers
      const marco = figur(b, erstelleMarco, { x: 640, y: BO, massstab: MS * FILM_MASSSTAB, ebene: 62, name: 'marco' });
      const ace = figur(b, erstelleAce, { x: 300, y: BO, massstab: MS, ebene: 58, name: 'ace' });
      const S1 = sitzKiste(b, { gruppe: sitzG, x: 640, boden: BO, breite: 420, hoehe: sitzHoehe(marco), farbe: 0xb98a56 });
      const S2 = sitzKiste(b, { gruppe: hockG, x: 640, boden: BO, breite: 420, hoehe: SITZ_HOEHE * SK * MS * FILM_MASSSTAB, farbe: 0xb98a56 });
      sitzG.visible = hockG.visible = false;
      const seil = gruppe(b, 56); seil.add(flaeche(b.stil, R(-6, -1400, 6, 30), 0x5a4424, { ordnung: 0 })); seil.add(flaeche(b.stil, R(-3, -1400, 3, 30), 0xc9a66a, { ordnung: 1 }));
      const schild = new THREE.Group(); b.hudEbene(schild, 97);
      const marken = AB.map(([, n]) => { const m = schriftMesh(n, { groesse: 44 }); m.position.set(540, 1820, 0); schild.add(m); return m; });
      const wort = (w, s, e) => ({ w, s: T0 + s, e: T0 + e });
      const REDE = [wort('Weil', 0.7, 1.0), wort('er', 1.05, 1.2), wort('uns', 1.25, 1.5), wort('Söhne', 1.6, 2.1), wort('nennt', 2.15, 2.7)];
      return { zeichne(tf) {
        const t = tf - T0, ab = AB.reduce((r, [t0], i) => (t >= t0 ? i : r), 0), Z = marco.zustand; marken.forEach((m, i) => { m.visible = i === ab; });
        sitzG.visible = ab === 2; hockG.visible = ab === 9; seil.visible = ab === 8;
        ace.wurzel.visible = ab === 0 || ab === 6 || ab === 7;
        setzeEbene(marco, 62); setzeEbene(ace, 58);
        marco.wurzel.rotation.z = 0;
        const kam = [{ t: -1, x: 540, y: 960, zoom: 1.0, ruhig: true }];
        if (ab === 0) {                                                           // ruhe + sprechen, Geste mit der rechten Hand, Ace steht rechts
          ruhe(marco, tf, { seed: 3, x: 420, y: BO }); ruhe(ace, tf, { seed: 2, x: 780, y: BO });
          gefuehl(marco, 'standard'); schauZu(marco, kopfPunkt(ace)); schauZu(ace, kopfPunkt(marco));
          sprechen(marco, tf, REDE, { geste: 'R', staerke: 1 });
        } else if (ab === 1) {                                                    // gehen nach links
          gehen(marco, tf, { x0: 900, x1: 180, t0: T0 + 4.4, t1: T0 + 8.4, seed: 5 }); gefuehl(marco, 'neutral');
        } else if (ab === 2) {                                                    // sitzen: Aufruf aus dem Bericht
          const k = weich(t, 9.5, 10.5) * (1 - weich(t, 13.0, 13.8));
          ruhe(marco, tf, { seed: 3, x: 640, y: S1.fussY }); sitzen(marco, S1.sitzY, k, { haende: false, spreiz: 1.5 });
          const W = marco.punkte(), kr = W.unterschenkel_R.p, hl = W.oberschenkel_L.p;
          armZu(marco, 'R', [kr[0] + 26, kr[1] + 46], 0.75, k, { knick: -1 }); armZu(marco, 'L', [hl[0] + 196, hl[1] - 26], 1.0, k, { knick: 1 });
          if (k > 0.5) { Z.hand.R = 'locker'; Z.hand.L = 'offen'; }
          gefuehl(marco, 'ernst');
        } else if (ab === 3) {                                                    // liegen, Kopf nach rechts
          ruhe(marco, tf, { seed: 3, x: 360, y: BO }); liegen(marco, weich(t, 14.3, 15.8), { richtung: 1 }); gefuehl(marco, 'neutral');
        } else if (ab === 4) {                                                    // liegen, Kopf nach links
          ruhe(marco, tf, { seed: 3, x: 760, y: BO }); liegen(marco, weich(t, 16.6, 17.8), { richtung: -1 }); gefuehl(marco, 'traurig'); marco.lider(0);
        } else if (ab === 5) {                                                    // knien, rechtes Knie am Boden
          ruhe(marco, tf, { seed: 3, x: 540, y: BO }); knien(marco, weich(t, 19.4, 20.6), { bein: 'R' }); gefuehl(marco, 'ernst');
        } else if (ab === 6) {                                                    // Schulter klopfen mit der linken Hand, Ace steht rechts
          ruhe(marco, tf, { seed: 3, x: 400, y: BO }); ruhe(ace, tf, { seed: 2, x: 720, y: BO });
          posenFolge(marco, tf, [{ t: T0 + 23.2, pose: 'stehen', halte: 0.2 }, { t: T0 + 24.2, pose: 'klopfen_L', halte: 3.0 }, { t: T0 + 27.9, pose: 'stehen' }]);
          const an = weich(t, 23.6, 24.2) * (1 - weich(t, 27.2, 27.8)), tap = Math.max(0, Math.sin((t - 24.3) * Math.PI * 2 / 0.8)) * (t > 24.3 && t < 26.7 ? 1 : 0);
          const z0 = punktWelt(ace, 'oberarm_R'), z = [z0[0] - 46, z0[1] + 24];
          greifen(marco, 'L', [z[0] - 18 * tap, z[1] + 14 * tap], an, { handWinkel: 0.5 + 0.35 * tap, knick: -1, hand: 'offen' });
          gefuehl(marco, 'laecheln'); schauZu(marco, kopfPunkt(ace)); schauZu(ace, kopfPunkt(marco)); gefuehl(ace, 'neutral');
          kam.push({ t: T0 + 23.1, x: 560, y: 960, zoom: 1.5, ruhig: true });
        } else if (ab === 7) {                                                    // reichen: Aufruf aus dem Bericht
          ruhe(marco, tf, { seed: 3, x: 700, y: BO }); ruhe(ace, tf, { seed: 2, x: 300, y: BO });
          posenFolge(marco, tf, [{ t: T0 + 29.2, pose: 'stehen', halte: 0.2 }, { t: T0 + 30.3, pose: 'reichen', halte: 1.8 }, { t: T0 + 33.4, pose: 'stehen' }]);
          gefuehl(marco, 'standard'); schauZu(marco, kopfPunkt(ace));
        } else if (ab === 8) {                                                    // Netz ziehen: Ablauf aus dem Bericht
          ruhe(marco, tf, { seed: 3, x: 640, y: BO, staerke: 0.4 });
          const a = T0 + 34.2;
          posenFolge(marco, tf, [{ t: a, pose: 'laessig', halte: 0.1 }, { t: a + 0.7, pose: 'netz_fassen', halte: 0.15 }, { t: a + 1.7, pose: 'netz_ziehen', halte: 0.2 },
            { t: a + 2.5, pose: 'netz_fassen', halte: 0.15 }, { t: a + 3.5, pose: 'netz_ziehen', halte: 0.2 }, { t: a + 5.0, pose: 'laessig' }]);
          gefuehl(marco, 'standard');
        } else {                                                                  // hocken: Ablauf aus dem Bericht
          ruhe(marco, tf, { seed: 3, x: 640, y: S2.fussY + 20 });
          posenFolge(marco, tf, [{ t: T0 + 40.1, pose: 'stehen', halte: 0.2 }, { t: T0 + 41.2, pose: 'hocken', halte: 2.0 }]);
          gefuehl(marco, 'standard');
        }
        Z.nick = 0;
        kamera(b, tf, kam);
        fertig(marco); fertig(ace);
        if (ab === 8) { const p = handPunkt(marco, 'R'); seil.position.set(p[0], p[1], 0); }
      } };
    } },
];
