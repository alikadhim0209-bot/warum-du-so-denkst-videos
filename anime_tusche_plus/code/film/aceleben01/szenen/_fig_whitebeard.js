// _fig_whitebeard.js – Bewegungsprobe für Whitebeard im Film-Motor (nur mit  o=test:fig_whitebeard;ohneut:1 ).
// Heller Boden mit Strichen alle 100 px (Fußrutschen sieht man sofort). Zeiten ab satz(1).start, Bild = Sekunde × 30.
// Abschnitte (Sekunden): 0 ruhe + sprechen · 4.5 gehen · 9 sitzen (Motor, Kiste) · 14 thronen, trinken, lachen, abwehr (eigene Posen, Probe-Sitz) ·
//   21 Hand reichen, Hand auf Aces Schulter · 27 Waffe: steht, hebt sie, Schlag mit offener Hand
// Maßstab wie im Film: MS × FILM_MASSSTAB. Ace steht als Größenvergleich daneben.
import * as THREE from 'three';
import { erstelleWhitebeard, FILM_MASSSTAB } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { schriftMesh } from '../motor/buehne2d.js';
import { satz, weich, huegel } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { ruhe, gehen, sitzen, gefuehl, sprechen, schauZu, armZu, greifen, posenFolge, fertig, kopfPunkt, punktWelt, sitzHoehe } from '../motor/bewegung_plus.js';
import { gruppe, figur, kamera, setzeEbene, sitzKiste } from './hilf_plus.js';

const AB = [[0, 'ruhe sprechen'], [4.5, 'gehen'], [9, 'sitzen (Motor)'], [14, 'thronen trinken lachen abwehr'], [21, 'hand reichen, hand auf schulter'], [27, 'waffe, schlag']];
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export const szenen = [
  { id: 'fig_whitebeard', von: 1, bis: 10, ut: 'aus',
    baue(b) {
      const BO = 400, MS = 0.42, MB = MS * FILM_MASSSTAB, T0 = satz(1).start;
      b.hintergrund = new THREE.Color(0xcfe3ee);
      const hg = gruppe(b, 10);
      hg.add(flaeche(b.stil, R(-1500, BO + 40, 2600, 3200), 0xcfe3ee, { ordnung: 0 }));
      hg.add(flaeche(b.stil, R(-1500, -600, 2600, BO + 40), 0xf1ead8, { ordnung: 1 }));
      for (let x = -1400; x <= 2500; x += 100) hg.add(flaeche(b.stil, R(x - 2, BO - 70, x + 2, BO + 40), x % 500 === 0 ? 0x8a7a5a : 0xc9bea2, { ordnung: 2 }));
      const sitzG = gruppe(b, 52);
      const wb = figur(b, erstelleWhitebeard, { x: 600, y: BO, massstab: MB, ebene: 58, name: 'whitebeard' });
      const wbw = figur(b, erstelleWhitebeard, { x: 600, y: BO, massstab: MB, ebene: 58, name: 'whitebeard_waffe', waffe: true });
      const ace = figur(b, erstelleAce, { x: 240, y: BO, massstab: MS, ebene: 66, name: 'ace' });
      const S1 = sitzKiste(b, { gruppe: sitzG, x: 600, boden: BO, breite: 520, hoehe: sitzHoehe(wb), farbe: 0xb98a56 });
      sitzG.visible = false;
      const schild = new THREE.Group(); b.hudEbene(schild, 97);
      const marken = AB.map(([, n]) => { const m = schriftMesh(n, { groesse: 44 }); m.position.set(540, 1820, 0); schild.add(m); return m; });
      const wort = (w, s, e) => ({ w, s: T0 + s, e: T0 + e });
      const REDE = [wort('Gurarara', 0.7, 1.5), wort('werde', 1.7, 2.0), wort('mein', 2.05, 2.3), wort('Sohn', 2.35, 2.9), wort('Junge', 3.1, 3.7)];
      return { zeichne(tf) {
        const t = tf - T0, ab = AB.reduce((r, [t0], i) => (t >= t0 ? i : r), 0); marken.forEach((m, i) => { m.visible = i === ab; });
        sitzG.visible = ab === 2;
        wb.wurzel.visible = ab !== 5; wbw.wurzel.visible = ab === 5; ace.wurzel.visible = ab !== 1 && ab !== 2;
        setzeEbene(wb, ab === 4 ? 70 : 58); setzeEbene(ace, 66);                         // bei der Hand auf der Schulter liegt Whitebeard vor Ace
        let kam = [{ t: -1, x: 540, y: 960, zoom: 1.0, ruhig: true }];
        if (ab === 0) {                                                           // ---------------- ruhe + sprechen
          ruhe(wb, tf, { seed: 3, x: 620, y: BO }); ruhe(ace, tf, { seed: 2, x: 220, y: BO }); ruhe(wbw, tf, { seed: 4 });
          gefuehl(wb, 'froh'); schauZu(wb, kopfPunkt(ace)); schauZu(ace, kopfPunkt(wb));
          sprechen(wb, tf, REDE, { geste: 'L' });
          kam.push({ t: T0 + 2.0, x: 600, y: 1180, zoom: 2.2, ruhig: true }, { t: T0 + 3.8, x: 540, y: 960, zoom: 1.0, ruhig: true });
        } else if (ab === 1) {                                                    // ---------------- gehen
          gehen(wb, tf, { x0: 180, x1: 900, t0: T0 + 4.9, t1: T0 + 8.4, seed: 3 });
          ruhe(ace, tf, { seed: 2 }); ruhe(wbw, tf, { seed: 4 });
        } else if (ab === 2) {                                                    // ---------------- sitzen (Motor) auf der Kiste
          const k = weich(t, 9.5, 10.5) * (1 - weich(t, 13.0, 13.8));
          ruhe(wb, tf, { seed: 3, x: 600, y: S1.fussY }); sitzen(wb, S1.sitzY, k, { haende: false, spreiz: 1.9 });
          if (k > 0) {                                                            // Arme nicht spiegelgleich: rechte Faust auf dem Schenkel, linke Hand offen auf dem Knie
            const W = wb.punkte(), kr = W.unterschenkel_R.p, kl = W.unterschenkel_L.p;
            armZu(wb, 'R', [kr[0] - 30, kr[1] + 230], 0.5, k, { knick: -1 }); armZu(wb, 'L', [kl[0] + 40, kl[1] + 170], -0.3, k, { knick: 1 });
            if (k > 0.5) { wb.zustand.hand.R = 'faust'; wb.zustand.hand.L = 'offen'; }
          }
          gefuehl(wb, 'neutral'); ruhe(ace, tf, { seed: 2 }); ruhe(wbw, tf, { seed: 4 });
        } else if (ab === 3) {                                                    // ---------------- eigene Sitz-Posen im Probe-Sitz der Figur
          ruhe(wb, tf, { seed: 3, x: 600, y: BO }); ruhe(ace, tf, { seed: 2, x: 150, y: BO }); ruhe(wbw, tf, { seed: 4 });
          posenFolge(wb, tf, [{ t: T0 + 14.1, pose: 'thronen', halte: 1.2 }, { t: T0 + 15.9, pose: 'trinken', halte: 1.2 }, { t: T0 + 17.7, pose: 'lachen', halte: 1.3 },
            { t: T0 + 19.5, pose: 'abwehr', halte: 0.7 }, { t: T0 + 20.8, pose: 'thronen' }]);
          wb.zustand.thron = 1;
          const lach = huegel(t, 17.4, 19.1, 0.3), trink = huegel(t, 15.6, 17.2, 0.3);
          gefuehl(wb, lach > 0.5 ? 'lachen' : t > 19.2 ? 'ernst' : 'standard');
          if (lach > 0.5) { wb.mund(0.45 + 0.4 * Math.sin(tf * 12)); wb.zustand.bart = Math.sin(tf * 12); }
          wb.zustand.nick = Math.max(0.5 * trink, lach);                          // Kopf weich in den Nacken (die Posen schalten nick sonst hart um)
          schauZu(ace, kopfPunkt(wb));
          kam.push({ t: T0 + 16.2, x: 600, y: 1000, zoom: 1.7, ruhig: true }, { t: T0 + 19.3, x: 540, y: 960, zoom: 1.0, ruhig: true });
        } else if (ab === 4) {                                                    // ---------------- Hand reichen, dann Hand auf Aces Schulter
          ruhe(wb, tf, { seed: 3, x: 700, y: BO }); gehen(ace, tf, { x0: 230, x1: 385, t0: T0 + 23.0, t1: T0 + 24.0, seed: 2, y: BO }); ruhe(wbw, tf, { seed: 4 });   // Ace tritt näher
          posenFolge(wb, tf, [{ t: T0 + 21.3, pose: 'stehen' }, { t: T0 + 22.1, pose: 'hand_reichen', halte: 1.0 }, { t: T0 + 23.9, pose: 'stehen', halte: 0.1 }, { t: T0 + 24.8, pose: 'hand_schulter', halte: 9 }]);
          const sch = weich(t, 24.0, 24.8);
          greifen(wb, 'R', punktWelt(ace, 'oberarm_L', [26, 34]), sch, { handWinkel: -0.6, knick: 1, hand: 'offen' });   // die Hand landet genau auf Aces Schulter
          gefuehl(wb, sch > 0.5 ? 'sorge' : 'laecheln'); schauZu(wb, kopfPunkt(ace)); schauZu(ace, kopfPunkt(wb)); gefuehl(ace, 'ernst');
          kam.push({ t: T0 + 24.4, x: 540, y: 960, zoom: 1.0, ruhig: true }, { t: T0 + 25.4, x: 520, y: 900, zoom: 1.9, ruhig: true });
        } else {                                                                  // ---------------- Waffe: steht neben ihm, er hebt sie; dann Schlag (ohne Waffe gebaut: hier nur die Arme)
          ruhe(wbw, tf, { seed: 4, x: 620, y: BO }); ruhe(ace, tf, { seed: 2, x: 130, y: BO }); ruhe(wb, tf, { seed: 3 });
          posenFolge(wbw, tf, [{ t: T0 + 27.3, pose: 'stehen', halte: 1.0 }, { t: T0 + 29.2, pose: 'waffe_hoch', halte: 1.6 }, { t: T0 + 31.6, pose: 'stehen', halte: 9 }]);
          const hoch = huegel(t, 28.6, 31.0, 0.5);
          gefuehl(wbw, hoch > 0.5 ? 'wut' : 'ernst'); wbw.zustand.wind = 0.6 * hoch + 0.2 * Math.sin(tf * 1.7);
          schauZu(ace, kopfPunkt(wbw));
          kam = [{ t: -1, x: 480, y: 1100, zoom: 0.82, ruhig: true }];
        }
        kamera(b, tf, kam);
        fertig(wb); fertig(wbw); fertig(ace);
      } };
    } },
];
