// abschnitt_O2.js – Abschnitt O ab Satz 183 (Paket 8b, Runde 3): O06 Herzschlag im Krater · O07 Gear-5-Verwandlung · O08 Ausweichen/Blitz/Gear Fünf · O09 Seilspringen mit dem Drachen ·
// O10 Inselfaust + Wano jubelt · O11 Steckbrief 3 Milliarden + Zeitung. Alles nur aus t; Zeiten über satz()/wort(). Alle Sätze: Erzähler (Münder zu), Figuren gestikulieren.
import * as THREE from 'three';
import { erstelleRuffy19 } from '/flach2d/figur_ruffy19_plus.js';
import { erstelleRuffyGear5 } from '/flach2d/figur_ruffygear5_plus.js';
import { erstelleKaido } from '/flach2d/figur_kaido_plus.js';
import { erstelleKaidoDrache } from '/flach2d/wesen_plus.js';
import { erstelleWano, mengeWano } from '/flach2d/figur_wanovolk_plus.js';
import { erstelleNamiX } from '/flach2d/figur_namix_plus.js';
import { erstelleLysopX } from '/flach2d/figur_lysopx_plus.js';
import { erstelleZoroX } from '/flach2d/figur_zorox_plus.js';
import { erstelleZeitung } from '/flach2d/dinge_plus.js';
import { baue as baueOni } from '../orte/onigashima.js';
import { baue as baueWano } from '../orte/wano.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, weich, huegel, anteil, klemme, mische } from '../motor/zeit.js';
import { form, flaeche, wackeln } from '../motor/effekte2d.js';
import { ruhe, gehen, gefuehl, schauZu, greifen, halten, mitGewicht, posenFolge, hinfallen, gummiArm, fertig, masse, beinZu, jubeln } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera } from './hilf_plus.js';
import { utFest, autoUt } from './hilf_N.js';
import { zeitungsBild, ding, wangenZug } from './hilf_faeden.js';
import { zeigeOrt } from './hilf_AB.js';
import { mengeStell, stelle } from './hilf_GH.js';
import { wolke, glut } from './hilf_IJ.js';
import { fange, aus, zaehlwerk, blitzSpeer, riesenFaust, schwindel, gummiBoden, sonnenGott, schlagzeile, hutLos, schlagZeiten, letzter, herzRing } from './hilf_O2.js';

const MK = 0.36, MR = 0.45;
const pose = (fig, k, name) => mitGewicht(fig, k, () => fig.pose(name));
const R19 = (b, x, y, o = {}) => figur(b, erstelleRuffy19, { x, y, massstab: MR, ebene: 64, name: 'ruffy', outfit: 'wano', hut: true, ...o });
const G5 = (b, x, y, o = {}) => figur(b, erstelleRuffyGear5, { x, y, massstab: MR, ebene: 64, name: 'g5', hut: false, dampf: 1, ...o });
const KAI = (b, x, y, o = {}) => figur(b, erstelleKaido, { x, y, massstab: MK, ebene: 62, name: 'kaido', ...o });
/** Beine drehen sich wie ein Rad (rennt in der Luft auf der Stelle). */
function radBeine(fig, t, tempo = 15) {
  const M = masse(fig), W = fig.punkte();
  for (const X of ['L', 'R']) {
    const h = W['oberschenkel_' + X].p, ph = t * tempo + (X === 'L' ? 0 : Math.PI);
    beinZu(fig, X, [h[0] + 120 * M.f * Math.cos(ph), h[1] - (M.OS + M.US) * 0.72 + 150 * M.f * Math.sin(ph)], 0.3 * Math.cos(ph));
  }
}

export const szenen = [
  // ================================================================================================================ O06 (183–185)
  // Schnittfolge: U Kaido schlägt, Ruffy fällt (beide im Bild) · Ruffy liegt reglos, Hut rollt aus · W Kaido geht weg · PI Brust (Herz-Ringe) · Ringe laufen über das Dach · PI Grinsen · Kaido dreht den Kopf
  { id: 'O06', von: 183, bis: 185, ut: 'auto', stark: ['Herz', 'Trommeln', 'lachst'], ein: { art: 'schub', richtung: 'links' },
    baue(b) {
      const t0 = satz(183).start, tHit = wort(183, 'trifft'), tHerz = wort(183, 'Herz'), t184 = satz(184).start, tHz = wort(184, 'Herz'), t185 = satz(185).start, tLach = wort(185, 'lachst'), tEnd = satz(186).start;
      const ort = legeOrt(b, baueOni, { teil: 'dach', takt: 1.2 }), BO = ort.boden;
      const RX = 1150, KX = RX + 900;
      const kaido = KAI(b, KX, BO), ruffy = R19(b, RX, BO);
      const hut = hutLos(b, ruffy, { ebene: 66 });
      const ringe = [herzRing(b), herzRing(b), herzRing(b)], staub = wolke(b, 70, 9);
      const beats = schlagZeiten(tHerz + 0.45, tEnd + 0.7, (t) => (t < tHz ? 0.86 : t < t185 ? 0.6 : 0.5));
      const wegT0 = tHit + 0.75, tWach = tLach - 0.25, HZP = [RX - 60, BO + 70], tK7 = tLach + 0.45;
      return {
        zeichne(t) {
          ort.zeichne(t);
          // Kaido: Keule oben, schlägt, dreht ab und geht; am Schluss bleibt er stehen und dreht den Kopf zurück
          if (t < wegT0) { ruhe(kaido, t, { seed: 1, x: KX, y: BO }); posenFolge(kaido, t, [{ t: t0 - 1.5, pose: 'keule_ausholen', halte: 1.25 }, { t: tHit, pose: 'keule_schlag', halte: 0.4 }, { t: tHit + 0.9, pose: 'stehen' }]); }
          else if (t < t185) gehen(kaido, t, { x0: KX, x1: KX + 700, t0: wegT0, t1: t185, seed: 1 });
          else ruhe(kaido, t, { seed: 1, x: KX + 700, y: BO });
          gefuehl(kaido, t < tHit ? 'wut' : t < tHerz + 0.8 ? 'hohn' : t > tLach + 0.3 ? 'schreck' : 'ernst');
          if (t > tLach + 0.3) schauZu(kaido, [RX, BO + 60], weich(t, tLach + 0.3, tLach + 0.8));
          // Ruffy: steht schwankend, wird getroffen, fällt und liegt reglos (Augen zu), Herz pocht, er grinst
          const bi = letzter(beats, t), env = bi >= 0 ? Math.exp(-(t - beats[bi]) * 7) : 0;
          ruhe(ruffy, t, { seed: 2, x: RX, y: BO });
          const fall = weich(t, tHit, tHit + 0.42);
          if (fall > 0) mitGewicht(ruffy, fall, () => ruffy.pose('am_boden'));
          gefuehl(ruffy, t < tHit ? 'schrei' : t < tWach ? 'neutral' : t < tLach + 0.2 ? 'grinsen' : 'lachen');
          if (t > tHit + 0.25 && t < tWach) ruffy.lider?.(0);
          if (t > tHit + 0.5) ruffy.wurzel.position.y += 6 * env;
          if (t > tLach) { const sch = weich(t, tLach, tLach + 0.4); ruffy.wurzel.position.y += 5 * sch * Math.abs(Math.sin(t * 17)); }
          // Hut fliegt nach links weg (weg von Kaido) und rollt neben dem Kopf aus
          ruffy.zeige('hut', t < tHit);
          { const u = t - tHit;
            if (u < 0) hut.lege(0, 0, 0, false);
            else if (u < 0.6) { const q = u / 0.6; hut.lege(RX - 60 - 440 * q, BO + 700 - 690 * q * q + 220 * Math.sin(Math.PI * q), -6 * u, true); }
            else { const v = u - 0.6, roll = 1 - Math.exp(-v * 2.2); hut.lege(RX - 500 - 110 * roll, BO + 10 + 14 * Math.abs(Math.sin(v * 12)) * Math.exp(-v * 4), -3.6 - 2.683 * roll, true); } }
          // Herz-Ringe: dünn, hell, am Boden hinter der Figur
          ringe.forEach((r, i) => { const k = bi - i; if (k >= 0) r.zeichne(t, beats[k], HZP, { dauer: 1.3, weite: 760 }); else r.gruppe.visible = false; });
          staub.zeichne(t, tHit + 0.33, [RX - 40, BO + 20], { dauer: 0.9, radius: 330, hoch: 70, groesse: 1.1 });
          // Endfix: Schrift in die Mitte (nicht auf Kaidos Kopf), Totalen ohne Kopf-Schutz (der sprang je Bild zwischen zwei Bändern)
          utFest(b, t, [[t0, t184, 'mitte', null], [t184, t184 + 0.2, 'unten', null], [t184 + 0.2, wort(184, 'Es'), 'unten']]);
          kamera(b, t, [
            { t: t0 - 1, x: RX + 420, y: BO + 1000, zoom: 0.58, fahrt: [0, 30] },
            { t: tHit + 0.5, x: RX - 80, y: BO + 330, zoom: 1.0, fahrt: [-24, 0] },
            { t: tHerz + 0.3, x: RX + 560, y: BO + 1050, zoom: 0.5, fahrt: [50, 0] },
            { t: t184 + 0.2, punch: HZP, zoom: 2.1 },
            { t: tHz - 0.1, x: RX - 80, y: BO + 110, zoom: 0.8, fahrt: [0, 30] },
            { t: t185 + 0.1, punch: ruffy, zoom: 1.8, tiefer: 0 },
            { t: tK7, x: KX + 560, y: BO + 1050, zoom: 0.5, fahrt: [30, 0] },
          ]);
          wackeln(b, t, tHit + 0.02, { staerke: 26, dauer: 0.3, seed: 1 });
          fertig(ruffy); fertig(kaido);
          autoUt(b, [ruffy]);
        },
      };
    } },

  // ================================================================================================================ O07 (186–188)
  // Schnittfolge: Ruffy steht in einem Zug auf · HT · PI Faust im Gummi-Boden · W Kaido dreht um und kommt zurück · Himmel: die tanzende Gestalt · Ruffy blickt hoch · Verwandlung · PI · Totale
  { id: 'O07', von: 186, bis: 188, ut: 'auto', stark: ['Gummimann', 'Gottes', 'weiß'], ein: { art: 'iris', punkt: [500, 900] },
    baue(b) {
      const t0 = satz(186).start, tK = wort(186, 'keine'), t187 = satz(187).start, tGott = wort(187, 'Gottes'), t188 = satz(188).start, tHaar = wort(188, 'Haar'), tDampf = wort(188, 'Dampf'), tEnd = satz(189).start;
      const tW = tHaar + 0.45;                                              // hier tauscht die Figur (Weißer Puff verdeckt)
      const ort = legeOrt(b, baueOni, { teil: 'dach', hell: [tHaar - 0.2, tHaar + 2.6] }), BO = ort.boden;
      const RX = 1150, KX = RX + 1350;
      const kaido = KAI(b, KX, BO), ruffy = R19(b, RX, BO, { hut: false }), g5 = G5(b, RX, BO);
      const hut = hutLos(b, ruffy, { ebene: 63 });
      const boden = gummiBoden(b, 47), gott = sonnenGott(b, 12), puff = wolke(b, 80, 14, 0xf6f6fa);
      const ringe = [herzRing(b), herzRing(b), herzRing(b)], beats = schlagZeiten(t0 + 0.1, tW, () => 0.5);
      const kT0 = t187 - 0.3, kT1 = tGott + 0.4, GP = [RX - 260, BO + 1500];
      return {
        zeichne(t) {
          ort.zeichne(t);
          const swap = t >= tW;
          aus(ruffy, !swap); aus(g5, swap);
          hut.lege(RX - 610, BO + 10, 0, true);                              // der Hut liegt noch dort, wo er ausgerollt ist
          if (t < kT0) ruhe(kaido, t, { seed: 1, x: KX, y: BO }); else if (t < kT1) gehen(kaido, t, { x0: KX, x1: KX - 320, t0: kT0, t1: kT1, seed: 1 }); else ruhe(kaido, t, { seed: 1, x: KX - 320, y: BO });
          gefuehl(kaido, t < tHaar ? 'ernst' : 'schreck'); schauZu(kaido, [RX, BO + 300], 0.6);
          // vor dem Tausch: Ruffy liegt, steht in einem Zug auf, die Faust sinkt in den weichen Boden, Haar noch schwarz
          if (!swap) {
            ruhe(ruffy, t, { seed: 2, x: RX, y: BO });
            const lieg = 1 - weich(t, t0 + 0.35, t0 + 1.9);
            if (lieg > 0) mitGewicht(ruffy, lieg, () => ruffy.pose('am_boden'));
            gefuehl(ruffy, t < t0 + 1.2 ? 'grinsen' : t < tK ? 'ernst' : t < t187 ? 'schreck' : t < tHaar ? 'neutral' : 'lachen');
            gummiArm(ruffy, t, { seite: 'L', ziel: [RX + 430, BO + 30], t0: t0 + 2.0, t1: tK + 1.3, halte: 0.6 });
            if (t > tGott - 0.3) schauZu(ruffy, GP, weich(t, tGott - 0.3, tGott + 0.1));
            ruffy.zeige('hut', false);
            fertig(ruffy);
          } else {
            ruhe(g5, t, { seed: 2, x: RX, y: BO }); const ap = weich(t, tW, tW + 0.6), ende = weich(t, tDampf + 0.8, tDampf + 1.3);
            pose(g5, ap * (1 - ende), 'lachen'); if (t > tDampf + 1.0) pose(g5, weich(t, tDampf + 1.0, tDampf + 1.4), 'springen');
            g5.wurzel.position.y += 30 * Math.abs(Math.sin((t - tW) * 7.5)) * ap * (1 - ende);      // er lacht und federt wie Gummi
            g5.zustand.dampf = weich(t, tW, tW + 0.9); g5.zustand.dampfT = t; gefuehl(g5, 'lachen');
            fertig(g5);
          }
          const bi = letzter(beats, t);
          ringe.forEach((r, i) => { const k = bi - i; if (k >= 0 && !swap) r.zeichne(t, beats[k], [RX, BO + 30], { dauer: 1.2, weite: 700 }); else r.gruppe.visible = false; });
          boden.zeichne(t, [RX + 430, BO + 24], weich(t, tK - 0.1, tK + 0.5) * (1 - weich(t, t187 - 0.2, t187 + 0.4)), 330);
          gott.zeichne(t, GP, weich(t, t187 - 0.1, t187 + 0.5) * (1 - weich(t, tHaar + 0.2, tHaar + 0.9)), 1.1);
          puff.zeichne(t, tW - 0.2, [RX, BO + 380], { dauer: 0.9, radius: 250, hoch: 100, groesse: 1.1 });
          fertig(kaido);
          kamera(b, t, [
            { t: t0 - 0.5, x: RX - 60, y: BO + 340, zoom: 1.0, fahrt: [40, 30] },
            { t: t0 + 2.0, punch: ruffy, zoom: 1.3, tiefer: 0.4 },
            { t: tK - 0.15, punch: [RX + 430, BO + 40], zoom: 1.8 },
            { t: t187 - 0.1, x: KX - 720, y: BO + 1100, zoom: 0.5, fahrt: [-50, 0] },
            { t: tGott - 0.2, x: GP[0], y: GP[1], zoom: 0.95, fahrt: [0, 30] },
            { t: tGott + 1.0, punch: ruffy, zoom: 1.35, tiefer: 0.15 },
            { t: t188 + 0.1, x: RX, y: BO + 420, zoom: 1.0 },
            { t: tHaar + 0.35, punch: swap ? g5 : ruffy, zoom: 1.5, tiefer: 0.05 },
            { t: tDampf - 0.35, punch: g5, zoom: 2.1, tiefer: 0.02 },
            { t: tDampf + 0.6, x: RX, y: BO + 330, zoom: 0.8, fahrt: [0, 60] },
          ]);
          autoUt(b, [swap ? g5 : ruffy]);
        },
      };
    } },

  // ================================================================================================================ O08 (189–190)
  // Schnittfolge: beide im Bild, Ruffy biegt sich unter der Keule weg · PI er lacht · er fängt den Blitz (linke Hand, Gesicht frei) · zweiter Hieb, er rennt in der Luft · „Gear Fünf“: Ganzkörper-Pose groß
  { id: 'O08', von: 189, bis: 190, ut: 'auto', stark: ['lachst', 'frei', 'Gear'], ein: { art: 'wirbel', farbe: 0xf4f8ff },
    baue(b) {
      const t0 = satz(189).start, tFrei = wort(189, 'frei'), t190 = satz(190).start, tEnd = satz(191).start;
      const tSchlag = t0 + 0.55, tSchlag2 = tFrei - 0.05, tFang = t0 + 1.7;
      const ort = legeOrt(b, baueOni, { teil: 'dach', hell: 1 }), BO = ort.boden;
      const RX = 1150, KX = RX + 950;
      const kaido = KAI(b, KX, BO), g5 = G5(b, RX, BO);
      const speer = blitzSpeer(b, 65, 640), stoss = wolke(b, 70, 9, 0xe8e4f4), lande = wolke(b, 71, 9, 0xe8e4f4);
      return {
        zeichne(t) {
          ort.zeichne(t);
          ruhe(kaido, t, { seed: 1, x: KX, y: BO });
          posenFolge(kaido, t, [{ t: t0 - 1, pose: 'stehen' }, { t: tSchlag - 0.4, pose: 'keule_ausholen' }, { t: tSchlag, pose: 'keule_schlag', halte: 0.3 }, { t: tSchlag + 0.9, pose: 'keule_ausholen' }, { t: tSchlag2, pose: 'keule_schlag', halte: 0.3 }, { t: tSchlag2 + 1.2, pose: 'stehen' }]);
          gefuehl(kaido, 'wut');
          // Ruffy weicht aus (Körper biegt sich), lacht, fängt den Blitz, rennt in der Luft, landet in Pose
          const aus1 = huegel(t, tSchlag - 0.45, tSchlag + 0.9, 0.35), aus2 = huegel(t, tSchlag2 - 0.4, tSchlag2 + 0.36, 0.18), am = Math.max(aus1, aus2);
          const dx = -330 * aus1 - 240 * aus2;
          const hover = weich(t, tSchlag2 - 0.35, tSchlag2) * (1 - weich(t, t190 - 0.3, t190 - 0.02)), steh = weich(t, t190 - 0.12, t190 + 0.1);
          ruhe(g5, t, { seed: 2, x: RX + dx, y: BO + 430 * hover + 90 * am * (1 - hover) });
          g5.zustand.dampfT = t; g5.zustand.dampf = 1; gefuehl(g5, 'lachen');
          pose(g5, am * (1 - steh), 'springen'); pose(g5, steh, 'kampf');
          g5.wurzel.rotation.z = -0.5 * am * (1 - hover);
          if (hover > 0.05) radBeine(g5, t, 16);
          // Blitz fällt aus der Wolke in die linke Hand (rechts im Bild, neben dem Kopf – das Gesicht bleibt frei)
          const fall = weich(t, t0 + 0.9, tFang), nachFang = t >= tFang, hz = [RX + dx + 230, BO + 760 + 430 * hover];
          if (t < t0 + 0.9) speer.gruppe.visible = false;
          else if (!nachFang) {
            speer.gruppe.visible = true; speer.gruppe.position.set(RX + dx + 230, mische(BO + 2300, BO + 760, fall * fall), 0); speer.gruppe.rotation.z = 0.12;
            if (t > tFang - 0.3) { greifen(g5, 'L', [RX + dx + 230, BO + 760], weich(t, tFang - 0.3, tFang), { hand: 'offen', knick: 1 }); g5.zustand.arm.L = 'vor'; }
          } else { speer.gruppe.visible = true; greifen(g5, 'L', hz, 1, { hand: 'faust', knick: 1 }); g5.zustand.arm.L = 'vor'; halten(g5, 'L', speer.gruppe, { winkel: 0.1 }); }
          stoss.zeichne(t, tSchlag + 0.02, [KX - 520, BO + 20], { dauer: 0.8, radius: 260, hoch: 60 });
          lande.zeichne(t, t190 - 0.02, [RX, BO + 20], { dauer: 0.7, radius: 240, hoch: 50 });
          fertig(g5); fertig(kaido);
          utFest(b, t, [[t0, wort(189, 'während'), 'mitte', null]]);                        // Endfix: „Du lachst“ lag auf Kaidos Gesicht
          kamera(b, t, [
            { t: t0 - 0.5, x: RX + 470, y: BO + 1000, zoom: 0.58, fahrt: [0, 30] },
            { t: tSchlag + 0.35, punch: g5, zoom: 1.3, tiefer: 0.4 },
            { t: tFang - 0.3, x: RX + 60, y: BO + 660, zoom: 1.0 },
            { t: tSchlag2 - 0.25, x: RX + 420, y: BO + 1000, zoom: 0.6 },
            { t: t190 - 0.05, x: RX, y: BO + 430, zoom: 1.35, fahrt: [0, 24] },
          ]);
          wackeln(b, t, t190 - 0.02, { staerke: 18, dauer: 0.25, seed: 2 });
          autoUt(b, [g5]);
        },
      };
    } },

  // ================================================================================================================ O09 (191–192)
  // Ruffy riesig: der Drache ist sein Springseil (Kopf und Schwanz stehen aus den Fäusten heraus), drei Sprünge, das Dach bebt; dann zieht er sich die Wange lang
  { id: 'O09', von: 191, bis: 192, ut: 'auto', stark: ['Drachen', 'Seil', 'Gummi', 'dümmste'], ein: { art: 'schub', richtung: 'links', dauer: 0.2 },
    baue(b) {
      const t0 = satz(191).start, tSeil = wort(191, 'springst'), t192 = satz(192).start, tWange = wort(192, 'dümmste'), tEnd = satz(193).start;
      const ort = legeOrt(b, baueOni, { teil: 'himmel', hell: 1 }), BO = ort.boden;
      const RX = 700, DS = 0.4, SP = 440;
      const g5 = G5(b, RX, BO, { massstab: 0.8 });
      const drache = stelle(b, erstelleKaidoDrache, { x: RX, y: BO, massstab: DS, ebene: 63 });
      const wz = wangenZug(b, g5, { seite: 'R', zug: 0.85 }), stern = schwindel(b, 76, 5), staub = wolke(b, 70, 9, 0xf4f0ff);
      const per = 0.78, tS0 = t0 + 0.9, tL = [0, 1, 2].map((n) => tS0 + 0.22 + n * per), tH = t192 + 0.05;
      return {
        zeichne(t) {
          ort.zeichne(t);
          const hang = t >= tH;
          const spring = weich(t, tS0 - 0.15, tS0 + 0.15) * (1 - weich(t, t192 - 0.25, t192));
          const th = (t - tS0) * (Math.PI * 2 / per), hop = spring * Math.pow(Math.max(0, Math.cos(th - 0.2)), 2.5);
          ruhe(g5, t, { seed: 3, x: RX, y: BO + 300 * hop });
          g5.zustand.dampfT = t; g5.zustand.dampf = 1;
          gefuehl(g5, hang ? 'grinsen' : 'lachen');
          const loc = (p) => [(p[0] - RX) / DS, (p[1] - BO) / DS];
          if (!hang) {                                                       // Fäuste außen (links und rechts), der Drache schwingt als Seil über Kopf und unter den Füßen durch
            const hy = BO + 760 + 300 * hop + 110 * Math.sin(th) * spring;
            wz.zeichne(0);
            greifen(g5, 'L', [RX + SP, hy], 1, { hand: 'faust', knick: 1 }); greifen(g5, 'R', [RX - SP, hy], 1, { hand: 'faust', knick: -1 });
            g5.zustand.arm.L = 'vor'; g5.zustand.arm.R = 'vor';
            drache.seil(loc([RX - SP, hy]), loc([RX + SP, hy]), { durchhang: 2100, phase: t * 3, schwung: spring > 0.05 ? Math.cos(th) : 0.35, ueberstand: 600 });
            drache.zustand.maul = 0.6;
          } else {                                                           // der Drache liegt benommen am Boden; eine Hand in der Hüfte, die andere zieht die Wange lang
            greifen(g5, 'L', [RX + 170, BO + 690], 1, { hand: 'faust', knick: 1 }); g5.zustand.arm.L = 'vor';
            const k = weich(t, t192 + 0.2, tWange + 0.15) + 0.15 * weich(t, tWange + 0.3, tWange + 0.5) * (1 - weich(t, tWange + 0.6, tWange + 0.9));
            wz.zeichne(k);
            drache.seil(loc([RX - 820, BO + 90]), loc([RX + 820, BO + 130]), { durchhang: 260, phase: t * 1.5, schwung: 1, ueberstand: 500 });
            drache.zustand.maul = 0.2;
          }
          drache.aktualisiere();
          const tl = tL.find((x) => t >= x && t < x + 0.7);
          if (tl !== undefined) staub.zeichne(t, tl, [RX, BO + 20], { dauer: 0.7, radius: 420, hoch: 60, groesse: 1.5 }); else staub.gruppe.visible = false;
          stern.zeichne(t, [RX + 900, BO + 330], weich(t, tH, tH + 0.4), 150, 1.8);
          fertig(g5);
          kamera(b, t, [
            { t: t0 - 0.5, x: RX, y: BO + 820, zoom: 0.6, fahrt: [0, 40] },
            { t: tS0 + 0.6, x: RX, y: BO + 1180, zoom: 0.95 },
            { t: tSeil + 0.25, x: RX, y: BO + 420, zoom: 0.85, fahrt: [0, 30] },
            { t: tH, x: RX - 80, y: BO + 1130, zoom: 0.95 },
            { t: tWange + 0.3, punch: g5, zoom: 1.5, tiefer: 0.1 },
          ]);
          for (const x of tL) wackeln(b, t, x, { staerke: 26, dauer: 0.3, seed: 3 });       // das Dach bebt bei jeder Landung
          autoUt(b, [g5]);
        },
      };
    } },

  // ================================================================================================================ O10 (193–194)
  // Schnittfolge: Ruffy nah, die Faust wächst · W die Faust am Arm über der Insel · Mitfahrt nach unten · Aufsicht Glutloch, Kaido stürzt hinein · Wano jubelt
  { id: 'O10', von: 193, bis: 194, ut: 'auto', stark: ['Faust', 'Insel', 'stürzt', 'jubelt'], ein: { art: 'zoomPunkt', punkt: [540, 900] },
    baue(b) {
      const t0 = satz(193).start, tInsel = wort(193, 'Insel'), tTief = wort(193, 'tief'), t194 = satz(194).start, tStz = wort(194, 'stürzt'), tLand = wort(194, 'Land'), tJub = wort(194, 'jubelt'), tEnd = satz(195).start;
      const tB = tInsel - 0.5;                                              // ab hier Blick von der Seite: die Faust über der Insel
      const tD = tLand - 0.15;                                              // ab hier Wano
      const oA = legeOrt(b, baueOni, { teil: 'himmel', hell: 1 }), oB = legeOrt(b, baueOni, { teil: 'weit', hell: 1 }), oD = legeOrt(b, baueWano, { teil: 'hauptstadt', zeit: 'nacht' });
      const BA = oA.boden, BD = oD.boden, anB = oB.anker.schaedel ?? [1500, 900], LP = [anB[0], anB[1] - 60];
      const g5 = G5(b, 540, BA);
      const faust = riesenFaust(b, 66);
      const kaido = KAI(b, anB[0], anB[1], { massstab: 0.1, schatten: false });
      const loch = fange(b, () => { const g = gruppe(b, 40); g.add(form(b.stil, ellipse(0, 0, 520, 170, 0, 40), 0x1a1020, { kontur: 1.5, ordnung: 0 })); g.add(form(b.stil, ellipse(0, -8, 400, 118, 0, 36), 0xb8441c, { kontur: 0, ordnung: 1, alpha: 0.75 })); g.add(form(b.stil, ellipse(0, -14, 250, 66, 0, 30), 0xdc8a3a, { kontur: 0, ordnung: 2, alpha: 0.8 })); g.position.set(LP[0], LP[1], 0); return g; });
      const gl = glut(b, 74, 16, 0xff8a20), staub = wolke(b, 70, 9, 0xb08a68), lampen = glut(b, 74, 16, 0xffc060);
      const volk = mengeStell(b, mengeWano, { ebene: 36, anzahl: 12, breite: 2000, tiefe: 260, massstab: 0.3, x: 1000, y: BD - 40 });
      const vater = figur(b, erstelleWano, { x: 720, y: BD - 30, massstab: 0.5, ebene: 50, name: 'vater', nr: 3 });
      const alte = figur(b, erstelleWano, { x: 1130, y: BD - 36, massstab: 0.44, ebene: 49, name: 'alte', nr: 5 });
      const samurai = figur(b, erstelleWano, { x: 330, y: BD - 40, massstab: 0.46, ebene: 48, name: 'samurai', nr: 0 });
      const trio = [vater, alte, samurai, figur(b, erstelleWano, { x: 1420, y: BD - 44, massstab: 0.46, ebene: 47, name: 'samurai2', nr: 1 }), figur(b, erstelleWano, { x: 20, y: BD - 46, massstab: 0.44, ebene: 46, name: 'frau', nr: 4 }), figur(b, erstelleWano, { x: 1700, y: BD - 40, massstab: 0.46, ebene: 45, name: 'samurai3', nr: 2 })];
      const TX = [720, 1130, 330, 1420, 20, 1700], TY = [30, 36, 40, 44, 46, 40], KS0 = Math.abs(kaido.wurzel.scale.y);
      return {
        zeichne(t) {
          const inA = t < tB, inB = t >= tB && t < tD, inD = t >= tD;
          zeigeOrt(oA, inA); zeigeOrt(oB, inB); zeigeOrt(oD, inD);
          aus(g5, inA); loch.zeige(inB && t > tTief + 0.12); aus(kaido, inB);
          faust.gruppe.visible = inB; kaido.wurzel.visible = inB;
          trio.forEach((f) => aus(f, inD)); volk.wurzel.visible = false;
          if (inA) {
            oA.zeichne(t);
            ruhe(g5, t, { seed: 3, x: 540, y: BA + 60 }); g5.zustand.dampfT = t; g5.zustand.dampf = 1; gefuehl(g5, 'lachen');
            pose(g5, weich(t, t0 + 0.2, t0 + 0.7), 'riesenfaust'); g5.zustand.faust = mische(1, 6, weich(t, t0 + 0.6, tB));
            fertig(g5);
            kamera(b, t, [
              { t: t0 - 0.5, x: 540, y: BA + 480, zoom: 1.25, fahrt: [0, 30] },
              { t: t0 + 0.55, x: 620, y: BA + 560, zoom: 1.0, fahrt: [40, 60] },
            ]);
            autoUt(b, [g5]);
          } else if (inB) {
            oB.zeichne(t);
            const fall = weich(t, tB, tTief + 0.1), hoch = weich(t, tTief + 0.3, tTief + 0.95), lage = [anB[0] - 20, mische(anB[1] + 2600, anB[1] + 330, fall * fall) + 3400 * hoch * hoch];
            faust.zeichne(lage, 2.6, 0.0, t, true);
            // Kaido wird getroffen und stürzt in das Glutloch (von oben gesehen: er wird kleiner und verschwindet in der Tiefe)
            const dr = weich(t, tTief + 0.25, tStz + 0.85), ks = KS0 * (1 - 0.5 * dr);
            ruhe(kaido, t, { seed: 5, x: mische(anB[0] + 30, LP[0], dr), y: mische(anB[1], LP[1] - 60, dr) }); pose(kaido, weich(t, tTief + 0.12, tTief + 0.4), 'getroffen'); if (t > t194 - 0.2) pose(kaido, weich(t, t194 - 0.2, t194 + 0.3), 'stuerzen');
            kaido.wurzel.scale.set((kaido.wurzel.scale.x < 0 ? -1 : 1) * ks, ks, 1); kaido.wurzel.rotation.z = 2.4 * dr * dr;
            gefuehl(kaido, 'schreck'); fertig(kaido);
            kaido.wurzel.visible = t < tStz + 0.85;
            gl.zeichne(t, tTief + 0.2, [LP[0], LP[1]], { dauer: 2.6, breit: 620, hoch: 700 });
            staub.zeichne(t, tTief + 0.1, [anB[0], anB[1] - 30], { dauer: 1.1, radius: 520, hoch: 140, groesse: 2 });
            kamera(b, t, [
              { t: tB - 0.3, x: anB[0], y: anB[1] + 900, zoom: 0.42 },
              { t: tTief - 0.55, x: anB[0], y: anB[1] + 1200, zoom: 0.55, fahrt: [0, -700] },
              { t: tTief + 0.35, x: anB[0], y: anB[1] + 60, zoom: 0.9, fahrt: [0, -60] },
              { t: t194 + 0.1, x: LP[0], y: LP[1] + 40, zoom: 1.5, fahrt: [0, -30] },
            ]);
            wackeln(b, t, tTief + 0.1, { staerke: 30, dauer: 0.35, seed: 4 });
            autoUt(b, []);
          } else {
            oD.zeichne(t);
            trio.forEach((f, i) => { ruhe(f, t, { seed: i + 1, x: TX[i], y: BD - TY[i] }); jubeln(f, t, weich(t, tD + 0.1 * i, tD + 0.3 + 0.1 * i), { seed: 3 + i * 2 }); gefuehl(f, 'lachen'); });
            lampen.zeichne(t, tD - 1, [1000, BD + 300], { dauer: 3.2, breit: 1800, hoch: 1800, dauerhaft: true });
            trio.forEach((f) => fertig(f));
            kamera(b, t, [
              { t: tD - 0.3, x: 900, y: BD + 650, zoom: 0.8, fahrt: [60, 60] },
              { t: tJub - 0.25, auf: [samurai, vater, alte], zoom: 1.0 },
              { t: tJub + 0.4, punch: vater, zoom: 1.3, tiefer: 0.3 },
            ]);
            autoUt(b, [vater]);
          }
        },
      };
    } },

  // ================================================================================================================ O11 (195–196)
  // Schnittfolge: Steckbrief mit Gear-5-Foto, Zählwerk oben · PI Foto · Dach: Ruffy schläft verbunden, Nami liest die Zeitung · PI Nami · Schlagzeile „Die vier Kaiser“ · PI viertes Feld · Dach: Lysop liegt
  { id: 'O11', von: 195, bis: 196, ut: 'auto', stark: ['Kopfgeld', 'Milliarden', 'Kaiser'], ein: { art: 'schub', richtung: 'hoch' },
    baue(b) {
      const t0 = satz(195).start, tZahl = wort(195, 'drei'), t196 = satz(196).start, tKaiser = wort(196, 'vier'), tEnd = satz(197).start;
      const ort = legeOrt(b, baueWano, { teil: 'dach', zeit: 'morgen' }), BO = ort.boden;
      const RX = 560, MC = 0.42, HY = BO + 50, ZX = 215, NX = 520, LX = 760;
      const ruffy = R19(b, RX, BO + 10, { verband: true, hut: false, massstab: 0.45, ebene: 66 });
      const hut = hutLos(b, ruffy, { ebene: 67 });
      const zoro = figur(b, erstelleZoroX, { x: ZX, y: HY, massstab: MC, ebene: 61, name: 'zoro', fassung: 'nach2' });
      const nami = figur(b, erstelleNamiX, { x: NX, y: HY, massstab: MC, ebene: 63, name: 'nami', fassung: 'nach2' });
      const lysop = figur(b, erstelleLysopX, { x: LX, y: HY, massstab: MC, ebene: 62, name: 'lysop', fassung: 'nach2' });
      const blattN = ding(b, erstelleZeitung, { massstab: 0.2, ebene: 64, punkt: 'griff' });
      const zb = fange(b, () => zeitungsBild(b, { grund: 'holz', kamera: false })), zeit = zb.r;
      const zw = fange(b, () => zaehlwerk(b, 82)), sz = fange(b, () => schlagzeile(b, 84));
      const karte = fange(b, () => { const g = gruppe(b, 60); g.add(form(b.stil, [[-216, -90], [216, -90], [216, 250], [-216, 250]], 0x3a342c, { ordnung: 0, kontur: 0 })); g.add(flaeche(b.stil, [[-208, -82], [208, -82], [208, 242], [-208, 242]], 0xbcd4dc, { ordnung: 1 })); g.add(flaeche(b.stil, [[-208, -82], [208, -82], [208, -30], [-208, -30]], 0x9a8a72, { ordnung: 2 })); return g; });
      const g5p = figur(b, erstelleRuffyGear5, { x: 0, y: 0, massstab: 0.2, ebene: 86, name: 'g5p', hut: false, dampf: 0, schatten: false });
      const moewe = fange(b, () => { const g = gruppe(b, 72); g.add(form(b.stil, ellipse(0, 0, 50, 20, 0, 14), 0xf4f4f0, { ordnung: 0, kontur: 1 })); const f1 = form(b.stil, [[0, 0], [-60, 70], [-110, 60], [-40, 0]], 0xdcdcd4, { ordnung: 1, kontur: 0.8 }), f2 = form(b.stil, [[0, 0], [60, 70], [110, 60], [40, 0]], 0xdcdcd4, { ordnung: 1, kontur: 0.8 }); g.add(f1, f2); return { g, f1, f2 }; });
      const tDach = t196 - 0.05, tZ2 = t196 + 1.0, tCrew = tKaiser + 0.9, tUm = t196 + 0.55;
      const portrait = (t, x, y, rot) => { ruhe(g5p, t, { seed: 9, x, y }); pose(g5p, 1, 'lachen'); gefuehl(g5p, 'lachen'); g5p.zustand.dampf = 0; g5p.wurzel.rotation.z = rot; fertig(g5p); };
      return {
        zeichne(t) {
          const bild1 = t < tDach, bild2 = t >= tZ2 && t < tCrew, dach = !bild1 && !bild2;
          zeigeOrt(ort, dach); [ruffy, nami, lysop, zoro].forEach((f) => aus(f, dach)); blattN.halter.visible = dach; if (!dach) hut.lege(0, 0, 0, false);
          zb.zeige(bild1); zw.zeige(bild1); karte.zeige(bild1); sz.zeige(bild2); moewe.zeige(dach); aus(g5p, !dach);
          if (bild1) {                                                      // Steckbrief: echtes Gear-5-Foto, Zählwerk läuft oben (nicht unter dem Untertitel)
            zeit.zeichne(t, { nah: 0, wind: 0.5 });
            const hp = zeit.zeitung.halter.position, rot = 0.03 + 0.5 * (0.018 * Math.sin(t * 2.3) + 0.01 * Math.sin(t * 5.1)), c = Math.cos(rot), s = Math.sin(rot);
            karte.r.position.set(hp.x, hp.y, 0); karte.r.rotation.z = rot;
            portrait(t, hp.x + 76 * s, hp.y - 76 * c, rot);
            zw.r.zeichne(t, weich(t, tZahl - 0.3, tZahl + 1.05), [540, 1490], 0.8);
            const pi = t >= t0 + 0.45 && t < tZahl - 0.25;
            if (pi) b.schaue(540, 1040, 1.7 + 0.06 * anteil(t, t0 + 0.45, tZahl - 0.25), 0); else b.schaue(540, 800 + 14 * anteil(t, t0, t196), 1.0, 0.01 * Math.sin(t * 0.7));
            autoUt(b, []); return;
          }
          if (bild2) {                                                      // Schlagzeile: im vierten Feld der neue Kaiser
            const p = [540, 960], sk = 1.55, rot = 0.02 * Math.sin(t * 1.3), f = sz.r.feld4(p, sk, rot);
            sz.r.zeichne(p, sk, rot, true);
            portrait(t, f.x, f.y - f.h * 0.47, rot);
            if (t >= tKaiser - 0.05) b.schaue(f.x - 30, f.y, 2.0 + 0.1 * anteil(t, tKaiser, tCrew), 0); else b.schaue(540, 960 + 40 * anteil(t, tZ2, tKaiser), 1.0, 0);
            autoUt(b, []); return;
          }
          ort.zeichne(t);
          // Ruffy schläft verbunden und alle viere von sich gestreckt (Augen zu), der Hut liegt neben ihm; Nami liest und erstarrt, Lysop fällt um, Zoro grinst
          ruhe(ruffy, t, { seed: 2, x: RX, y: BO + 10 }); mitGewicht(ruffy, 1, () => ruffy.pose('am_boden')); gefuehl(ruffy, 'neutral'); ruffy.lider?.(0); ruffy.zeige('hut', false); ruffy.zeige('verband', true);
          ruffy.wurzel.position.y += 5 * Math.sin(t * 2.0); ruffy.zustand.atem = Math.sin(t * 2);
          hut.lege(RX - 440, BO + 120, 0.1, true);
          ruhe(nami, t, { seed: 4, x: NX, y: HY }); ruhe(lysop, t, { seed: 5, x: LX, y: HY }); ruhe(zoro, t, { seed: 6, x: ZX, y: HY });
          const schock = weich(t, t196 + 0.3, t196 + 0.5);
          gefuehl(nami, schock > 0.5 ? 'schreck' : 'froh'); gefuehl(lysop, t > t196 + 0.4 ? 'schreck' : 'neutral'); gefuehl(zoro, 'laessig'); schauZu(zoro, [RX - 300, BO + 60], 0.7); schauZu(lysop, [NX + 40, HY + 420], 0.8);
          { const zit = 7 * schock * Math.sin(t * 41), zh = [NX - 105 + zit, HY + 400];                          // Nami hält die Zeitung mit beiden Händen
            greifen(nami, 'R', zh, 1, { hand: 'faust' }); nami.zustand.arm.R = 'vor'; halten(nami, 'R', blattN.halter, { winkel: 0.1 + 0.03 * schock * Math.sin(t * 37) });
            greifen(nami, 'L', [NX + 95 + zit, HY + 400], 1, { hand: 'faust' }); nami.zustand.arm.L = 'vor'; nami.zustand.nacken = -0.25; }
          if (t > tUm) hinfallen(lysop, t, tUm, { richtung: 1, dauer: 0.45 });
          const mu = anteil(t, tDach - 0.6, tDach + 1.6);
          moewe.r.g.position.set(mische(-200, 1500, mu), BO + 1250 + 60 * Math.sin(t * 2) + 20 * Math.sin(t * 6), 0); moewe.r.g.visible = t < tZ2;
          moewe.r.f1.rotation.z = 0.5 * Math.sin(t * 22); moewe.r.f2.rotation.z = -0.5 * Math.sin(t * 22);
          kamera(b, t, [
            { t: tDach, x: 580, y: BO + 330, zoom: 1.2, fahrt: [10, 0] },
            { t: t196 + 0.5, x: 640, y: HY + 430, zoom: 1.7, fahrt: [10, 0] },
            { t: tCrew - 0.05, x: 432, y: BO + 457, zoom: 1.5, fahrt: [-10, 0] },      // halbnah: Crew füllt das Bild (vorher winzig zwischen Himmel und Dach)
          ]);
          fertig(ruffy); fertig(nami); fertig(lysop); fertig(zoro);
          autoUt(b, t >= tCrew - 0.05 ? [nami, zoro, lysop, ruffy] : [nami]);
        },
      };
    } },
];
