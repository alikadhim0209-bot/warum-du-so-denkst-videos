// _pruef_whitebeard.js – Probe des unabhängigen Prüfers für das Paket „whitebeard“ (nur mit o=test:pruef_whitebeard;ohneut:1;a:<ansicht>).
// Ansichten (a:): deck (m: knie | lach | nah | e01a | e01b | steh; z: tag | abend | nacht), geh, sitzstd, d04, f03, h03, sonst.
// Kamera frei: cx, cy, cz. Zeiten ab satz(1).start, Bild = Sekunde × 30.
import * as THREE from 'three';
import { erstelleWhitebeard, FILM_MASSSTAB, HOEHE_PX, SK, MASSE, POSEN, GRENZEN, SITZ_POSEN } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { satz, weich, huegel } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { ruhe, gehen, rennen, sitzen, knien, liegen, zeigen, winken, gefuehl, sprechen, schauZu, greifen, posenFolge, fertig, kopfPunkt, punktWelt, sitzHoehe, pruefeGrenzen } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, setzeEbene, sitzKiste } from './hilf_plus.js';

const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export const szenen = [
  { id: 'pruef_whitebeard', von: 1, bis: 10, ut: 'aus',
    baue(b) {
      const A = b.o.a ?? 'geh', M = b.o.m ?? 'knie', T0 = satz(1).start, num = (n, d) => (b.o[n] != null ? +b.o[n] : d);
      console.log('Pruefer: T0 = ' + T0 + ', Ansicht ' + A + ', FILM_MASSSTAB ' + FILM_MASSSTAB + ', HOEHE_PX ' + HOEHE_PX + ', SK ' + SK + ', MASSE ' + JSON.stringify(MASSE) + ', SITZ_POSEN ' + SITZ_POSEN + ', POSEN ' + Object.keys(POSEN) + ', GRENZEN ' + JSON.stringify(GRENZEN));
      let ort = null, BO = 400, MS = 0.42;
      if (A === 'deck' || A === 'h03') { MS = 0.45; ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: b.o.z ?? 'tag', feuer: (b.o.z ?? 'tag') !== 'tag' }); BO = ort.boden; console.log('Pruefer: Anker sitz ' + JSON.stringify(ort.anker.sitz) + ' vor_sitz ' + JSON.stringify(ort.anker.vor_sitz) + ' sitz-Masse ' + JSON.stringify(ort.sitz)); }
      else {
        const nacht = A === 'h03n';
        b.hintergrund = new THREE.Color(nacht ? 0x1a2238 : 0xcfe3ee);
        const hg = gruppe(b, 10);
        hg.add(flaeche(b.stil, R(-1500, BO + 40, 2600, 3200), nacht ? 0x1a2238 : 0xcfe3ee, { ordnung: 0 }));
        hg.add(flaeche(b.stil, R(-1500, -600, 2600, BO + 40), nacht ? 0x3a3a4a : 0xf1ead8, { ordnung: 1 }));
        for (let x = -1400; x <= 2500; x += 100) hg.add(flaeche(b.stil, R(x - 2, BO - 70, x + 2, BO + 40), x % 500 === 0 ? 0x8a7a5a : 0xc9bea2, { ordnung: 2 }));
      }
      const MB = MS * FILM_MASSSTAB;
      const sx = ort ? ort.anker.sitz[0] : 600;
      const wb = figur(b, erstelleWhitebeard, { x: sx, y: BO, massstab: MB, ebene: 58, name: 'whitebeard', mantel: !(A === 'deck' && M === 'e01a') });
      const wbw = figur(b, erstelleWhitebeard, { x: 240, y: BO, massstab: MB, ebene: 58, name: 'whitebeard_waffe', waffe: true });
      const ace = figur(b, erstelleAce, { x: ort ? ort.anker.vor_sitz[0] : 240, y: BO, massstab: MS, ebene: 66, name: 'ace' });
      const sitzG = gruppe(b, 52), S1 = sitzKiste(b, { gruppe: sitzG, x: 600, boden: BO, breite: 520, hoehe: sitzHoehe(wb), farbe: 0xb98a56 });
      sitzG.visible = A === 'sitzstd';
      console.log('Pruefer: sitzHoehe(wb) = ' + sitzHoehe(wb).toFixed(1) + ', kopfMass ' + JSON.stringify(wb.kopfMass) + ', Scheitel Welt ' + (punktWelt(wb, 'kopf', [0, wb.kopfMass.h])[1] - BO).toFixed(0) + ' px ueber Boden, Ace Scheitel ' + (punktWelt(ace, 'kopf', [0, 255])[1] - BO).toFixed(0));
      const wort = (w, s, e) => ({ w, s: T0 + s, e: T0 + e });
      const REDE = [wort('Ist', 0.3, 0.5), wort('doch', 0.55, 0.8), wort('egal', 0.85, 1.3), wort('wer', 1.5, 1.7), wort('dein', 1.75, 2.0), wort('Vater', 2.05, 2.5), wort('war', 2.55, 2.9), wort('Wir', 3.2, 3.5), wort('sind', 3.55, 3.8), wort('alle', 3.85, 4.2), wort('Kinder', 4.25, 4.7)];
      let gemeldet = false;
      return { zeichne(tf) {
        const t = tf - T0;
        if (ort) ort.zeichne(t);
        wbw.wurzel.visible = A === 'h03' || A === 'h03n'; wb.wurzel.visible = !wbw.wurzel.visible; ace.wurzel.visible = true;
        let cam = { x: 540, y: 960, zoom: 1 };
        ruhe(wbw, tf, { seed: 4 });
        if (A === 'deck') {
          const [ax, ay] = ort.anker.vor_sitz;
          ruhe(wb, tf, { seed: 3, x: sx, y: BO }); ruhe(ace, tf, { seed: 2, x: ax, y: ay });
          cam = { x: 2000, y: 900, zoom: 1.05 };
          if (M === 'knie') { posenFolge(wb, tf, [{ t: T0 - 1, pose: 'thronen', halte: 99 }]); gefuehl(wb, 'standard'); knien(ace, 1, { bein: 'R' }); schauZu(ace, kopfPunkt(wb)); schauZu(wb, kopfPunkt(ace)); }
          else if (M === 'lach') { posenFolge(wb, tf, [{ t: T0 - 1, pose: 'thronen', halte: 1.3 }, { t: T0 + 1.2, pose: 'lachen', halte: 99 }]); const l = weich(t, 0.6, 1.2); gefuehl(wb, l > 0.5 ? 'lachen' : 'neutral'); wb.zustand.nick = l; if (l > 0.5) { wb.mund(0.5 + 0.4 * Math.sin(tf * 12)); wb.zustand.bart = Math.sin(tf * 12); } schauZu(ace, kopfPunkt(wb)); gefuehl(ace, 'ernst'); }
          else if (M === 'nah') { posenFolge(wb, tf, [{ t: T0 - 1, pose: 'thronen', halte: 99 }]); gefuehl(wb, 'laecheln'); schauZu(wb, kopfPunkt(ace)); sprechen(wb, tf, REDE, { geste: false }); const k = kopfPunkt(wb); cam = { x: k[0], y: k[1] - 40, zoom: 2.5 }; }
          else if (M === 'e01a') {                                                 // schläft ohne Mantel, wehrt aus dem Schlaf ab
            posenFolge(wb, tf, [{ t: T0 - 1, pose: 'thronen', halte: 2.0 }, { t: T0 + 1.6, pose: 'abwehr', halte: 0.5 }, { t: T0 + 3.0, pose: 'thronen', halte: 99 }]);
            gefuehl(wb, 'schlaf'); wb.knochen.kopf.rotation.z += 0.12; wb.knochen.hals.rotation.z += 0.1; wb.zustand.atem = 0.5 + 0.5 * Math.sin(tf * 1.4);
            ace.wurzel.visible = false;
          } else if (M === 'e01b') {                                               // trinkt, der freie linke Arm wehrt ab
            const ab = (f) => { f.pose('trinken'); f.armPunkte('L', [600, 1310], [900, 1480]); f.zustand.hand.L = 'offen'; f.zustand.arm.L = 'vor'; };
            posenFolge(wb, tf, [{ t: T0 - 1, pose: 'trinken', halte: 2.0 }, { t: T0 + 1.6, pose: ab, halte: 0.5 }, { t: T0 + 3.0, pose: 'trinken', halte: 99 }]);
            gefuehl(wb, 'neutral'); wb.zustand.nick = 0.5; wb.zustand.schale = 1;
            ace.wurzel.visible = false;
          } else if (M === 'steh') {                                               // steht auf: thronen → stehen (Mischung mit verkürzten Gliedern)
            posenFolge(wb, tf, [{ t: T0 - 1, pose: 'thronen', halte: 1.5 }, { t: T0 + 2.5, pose: 'stehen', halte: 99 }]); gefuehl(wb, 'ernst'); schauZu(ace, kopfPunkt(wb));
          }
        } else if (A === 'geh') {
          ace.wurzel.visible = false;
          if (t < 4.5) gehen(wb, tf, { x0: 150, x1: 930, t0: T0 + 0.4, t1: T0 + 4.2, seed: 5 }); else gehen(wb, tf, { x0: 930, x1: 150, t0: T0 + 4.8, t1: T0 + 8.6, seed: 5 });
          gefuehl(wb, 'ernst'); wb.zustand.wind = t < 4.5 ? -0.3 : 0.3;
        } else if (A === 'sitzstd') {
          ace.wurzel.visible = false;
          const k = weich(t, 0.5, 1.5);
          ruhe(wb, tf, { seed: 3, x: 600, y: S1.fussY }); sitzen(wb, S1.sitzY, k); gefuehl(wb, 'neutral');
        } else if (A === 'd04') {                                                 // Ace kniet links, Whitebeard: stehen → ausholen → schlag → stehen → hand_reichen
          ruhe(wb, tf, { seed: 3, x: 700, y: BO }); ruhe(ace, tf, { seed: 2, x: 250, y: BO }); knien(ace, 1, { bein: 'beide' });
          posenFolge(wb, tf, [{ t: T0 + 0.3, pose: 'stehen', halte: 0.3 }, { t: T0 + 1.2, pose: 'ausholen', halte: 0.15 }, { t: T0 + 1.7, pose: 'schlag', halte: 0.6 }, { t: T0 + 3.2, pose: 'stehen', halte: 0.4 }, { t: T0 + 4.8, pose: 'hand_reichen', halte: 99 }]);
          gefuehl(wb, t < 3 ? 'ernst' : 'laecheln'); schauZu(wb, kopfPunkt(ace)); schauZu(ace, kopfPunkt(wb));
        } else if (A === 'f03') {                                                 // Ace steht RECHTS: linke Hand auf Aces Schulter, dann löst sie sich und sinkt
          ruhe(wb, tf, { seed: 3, x: 400, y: BO }); ruhe(ace, tf, { seed: 2, x: 735, y: BO });
          posenFolge(wb, tf, [{ t: T0 + 0.2, pose: 'stehen', halte: 0.2 }, { t: T0 + 1.4, pose: 'hand_schulter_L', halte: 1.8 }, { t: T0 + 4.4, pose: 'stehen', halte: 99 }]);
          const sch = weich(t, 0.6, 1.4) * (1 - weich(t, 3.0, 3.4));
          greifen(wb, 'L', punktWelt(ace, 'oberarm_R', [-26, 34]), sch, { handWinkel: 0.6, knick: -1, hand: 'offen' });
          if (t > 3.0 && t < 4.0) wb.zustand.hand.L = 'offen';
          gefuehl(wb, 'sorge'); schauZu(wb, kopfPunkt(ace)); schauZu(ace, kopfPunkt(wb)); gefuehl(ace, 'ernst'); setzeEbene(wb, 70);
          cam = { x: 560, y: 900, zoom: 1 };
        } else if (A === 'h03' || A === 'h03n') {                                 // nachts mit Waffe
          ace.wurzel.visible = false; wb.wurzel.visible = false;
          const px = ort ? ort.anker.wb_steh : [600, BO];
          ruhe(wbw, tf, { seed: 4, x: px[0], y: px[1] });
          posenFolge(wbw, tf, [{ t: T0 + 0.3, pose: 'stehen', halte: 0.5 }, { t: T0 + 2.0, pose: 'waffe_hoch', halte: 99 }]);
          gefuehl(wbw, 'ernst'); wbw.zustand.wind = 0.5 + 0.3 * Math.sin(tf * 1.7); wbw.zustand.windY = 0.3 * Math.sin(tf * 1.1);
          cam = { x: px[0], y: 1150, zoom: 0.8 };
        } else {                                                                  // sonst: knien, zeigen, winken, rennen, liegen
          ace.wurzel.visible = false;
          if (t < 2) { ruhe(wb, tf, { seed: 3, x: 600, y: BO }); knien(wb, weich(t, 0.2, 1.2), { bein: 'R' }); }
          else if (t < 4) { ruhe(wb, tf, { seed: 3, x: 600, y: BO }); zeigen(wb, 'L', [1050, 1200], weich(t, 2.2, 3.0)); }
          else if (t < 6) { ruhe(wb, tf, { seed: 3, x: 600, y: BO }); winken(wb, tf, 'R', weich(t, 4.2, 4.8)); }
          else if (t < 8) rennen(wb, tf, { x0: 150, x1: 930, t0: T0 + 6.1, t1: T0 + 7.9, seed: 5 });
          else { ruhe(wb, tf, { seed: 3, x: 250, y: BO }); liegen(wb, weich(t, 8.2, 9.2), { richtung: 1 }); }
        }
        if (!gemeldet) { gemeldet = true; for (const f of [wb, wbw]) { const g = pruefeGrenzen(f); if (g.length) console.warn('Pruefer: Grenzen ' + f.name + ': ' + g.join(',')); } }
        kamera(b, tf, [{ t: -1, x: num('cx', cam.x), y: num('cy', cam.y), zoom: num('cz', cam.zoom), ruhig: true }]);
        fertig(wb); fertig(wbw); fertig(ace);
        if (b.o.mess) { const W = wb.punkte(); console.log('Pruefer t=' + t.toFixed(2) + ' hand_L ' + W.hand_L.p.map((v) => v.toFixed(0)) + ' hand_R ' + W.hand_R.p.map((v) => v.toFixed(0)) + ' ell_L ' + W.unterarm_L.p.map((v) => v.toFixed(0)) + ' ell_R ' + W.unterarm_R.p.map((v) => v.toFixed(0)) + ' fuss_L ' + W.fuss_L.p.map((v) => v.toFixed(0)) + ' fuss_R ' + W.fuss_R.p.map((v) => v.toFixed(0)) + ' becken ' + W.becken.p.map((v) => v.toFixed(0))); }
      } };
    } },
];
