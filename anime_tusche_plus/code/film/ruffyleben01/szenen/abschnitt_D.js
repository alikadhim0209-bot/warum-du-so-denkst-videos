// abschnitt_D.js – Abschnitt D (Sätze 45–51): Abfahrt, Alvida, Marine-Basis (BAUPLAN D01–D04), Paket 2.
// D01 Ruffy (17) legt ab, Strudel · D02 Alvidas Schiff: Fass, Faustschlag · D03 Marine-Basis: Corby, Zoro am Pfahl, „Der wird mein Freund“ · D04 Zoro befreit, schwört.
// Alles hängt nur von t ab; Wörter über wort(n,'…'). Film-Maßstab 0.5 für Menschen.
// Runde 3 (24.12.): Kamera bleibt in der Welt (kamOrt), Figuren gross, Strudel von oben, Corby/Zoro/Schwerter neu gestellt.
import * as THREE from 'three';
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { erstelleZoroX } from '/flach2d/figur_zorox_plus.js';
import { erstelleCorby, erstelleAlvida } from '/flach2d/figur_corby_plus.js';
import { erstelleMarine } from '/flach2d/figur_marine_plus.js';
import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';
import { erstelleRuderboot, erstelleFass } from '/flach2d/schiffe_plus.js';
import { baue as baueHafen } from '../orte/fuschia_hafen.js';
import { baue as baueMeer } from '../orte/meer.js';
import { baue as baueAlvida } from '../orte/alvida_schiff.js';
import { baue as baueHof } from '../orte/marinehof.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, zitat, weich, anteil, klemme, mische, huegel } from '../motor/zeit.js';
import { form } from '../motor/effekte2d.js';
import { ruhe, gehen, rennen, schauZu, greifen, gefuehl, erschrecken, mitGewicht, fertig, kopfPunkt, handPunkt, punktWelt, sitzen, hinfallen, zeigen, gummiArm, jubeln, armZu, knien, sprechen, sitzHoehe } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, autoUt } from './hilf_plus.js';
import { zeigeOrt, wurf, dreheUm, nur, stelle, kamOrt, katanaForm, schwertBoden, strudelOben, bootOben } from './hilf_CD.js';

const kam = kamOrt;                                              // kamera() + Bildausschnitt bleibt im Ort (kein Welt-Rand im Bild)
const M = 0.5;
const pose = (fig, k, name) => mitGewicht(fig, k, () => fig.pose(name));
const ruffy17 = (b, o) => figur(b, erstelleRuffy, { massstab: M, ebene: 60, ...o });

export const szenen = [
  // ================================================================================================================ D01 (Sätze 45–46)
  { id: 'D01', von: 45, bis: 46, ut: 'auto', stark: ['siebzehn', 'winzigen', 'allein', 'Strudel', 'verschluckt'], ein: { art: 'zoomPunkt', punkt: [750, 860] },
    baue(b) {
      const hafen = legeOrt(b, baueHafen, { zeit: 'morgen', brandung: false }), mA = legeOrt(b, baueMeer, { zeit: 'tag', strudel: true }), mO = legeOrt(b, baueMeer, { zeit: 'tag', sicht: 'oben' }), mW = legeOrt(b, baueMeer, { zeit: 'tag' });   // mW (Endfix): offenes Meer für „winziges Boot, ganz allein“
      const BX0 = 960, WY = 105;                                                    // Endfix: Boot liegt VOR dem Steg im Wasser (Wasserlinie y = 120), nicht auf dem Steg
      const WL = mA.anker.boot[1], C = mA.anker.strudel ?? [540, 470], OM = mO.anker.mitte ?? mO.anker.boot ?? [540, 960];
      const boot = stelle(b, erstelleRuderboot, { x: BX0, y: WY + 70, massstab: 0.5, ebene: 58, zustand: { wasser: 0 } });
      const ru = ruffy17(b, { name: 'ru', x: BX0, y: WY + 60, ebene: 59 });
      const bootS = stelle(b, erstelleRuderboot, { x: 0, y: 0, massstab: 0.3, ebene: 58, zustand: { wasser: 0 } });
      const ruS = figur(b, erstelleRuffy, { massstab: 0.3, ebene: 59, name: 'ruS', x: 0, y: 0, schatten: false });
      const fass = stelle(b, erstelleFass, { x: 540, y: 420, massstab: 0.9, ebene: 60 });
      const ruH = figur(b, erstelleRuffy, { massstab: M, ebene: 59, name: 'ruH', x: 540, y: 300, schatten: false });
      const og = gruppe(b, 90), strO = strudelOben(THREE, og, b.stil, 620), btO = bootOben(THREE, og, b.stil); strO.gruppe.position.set(OM[0], OM[1], 0);
      const t45 = satz(45).start, t46 = satz(46).start, tSi = wort(45, 'siebzehn'), tAb = wort(45, 'legst'), tWi = wort(45, 'winzigen'),
        tStr = wort(46, 'Strudel'), tVer = wort(46, 'verschluckt');
      const tO = tStr + 0.2, tFin = tVer + 0.75;
      const dorf = [3, 4, 5].map((n, i) => figur(b, erstelleHafenpirat, { nr: n, massstab: M, ebene: 50 + i, name: 'dorf' + n, x: 1190 + i * 125, y: 380 - i * 12, schatten: true }));
      const alle = [ru, ruS, ruH];
      void t45;
      return { zeichne(t) {
        const nah = t < tWi - 0.1, weit = t >= tWi - 0.1 && t < t46 - 0.02, sturz = t >= t46 - 0.02;
        const seite = sturz && t < tO, oben = sturz && t >= tO && t < tFin, fin = sturz && t >= tFin;
        zeigeOrt(hafen, nah); zeigeOrt(mW, weit); zeigeOrt(mA, seite || fin); zeigeOrt(mO, oben); og.visible = oben;
        dorf.forEach((d) => { d.wurzel.visible = nah; });
        boot.wurzel.visible = nah || seite; boot.zustand.ansicht = nah ? 'bug' : 'seite'; /* Endfix: am Steg von vorn (Bug zur Kamera), so liegt das ganze Boot im Wasser vor dem Steg */ bootS.wurzel.visible = weit; fass.wurzel.visible = ruH.wurzel.visible = fin; boot.wurzel.rotation.z = 0;
        if (!sturz) {
          if (nah) {
            hafen.zeichne(t);
            nur(alle, ru);
            // Ruffy steht im Boot, Hut hebt sich (grinst), stößt sich vom Steg ab, Boot gleitet nach rechts; das Dorf winkt
            const ab = weich(t, tAb - 0.1, tAb + 1.4), bx = BX0 - 70 * ab * ab, wg = t * 1.6, byB = WY + 70 - 90 * ab * ab + 5 * Math.sin(wg);   // legt ab: gleitet vom Steg weg (auf die Kamera zu)
            boot.wurzel.position.set(bx, byB, 0); boot.zustand.wiegen = wg; boot.aktualisiere();
            const stp = boot.punkte().stand.p;
            ruhe(ru, t, { seed: 3, x: bx + stp[0] * 0.5, y: byB + stp[1] * 0.5 - 4 }); pose(ru, 1, 'stolz'); gefuehl(ru, 'froh'); schauZu(ru, [bx + 600, 800], 0.6);
            const hut = weich(t, tSi - 0.3, tSi + 0.1); if (hut > 0 && ru.zustand.hutHoch !== undefined) ru.zustand.hutHoch = 0.6 * hut;
            const stoss = huegel(t, tAb - 0.15, tAb + 0.5, 0.12); if (stoss > 0) { greifen(ru, 'R', [bx - 330, byB + 190], stoss, { hand: 'faust' }); ru.knochen.brust.rotation.z -= 0.08 * stoss; }
            fertig(ru);
            dorf.forEach((d, i) => { ruhe(d, t, { seed: 40 + i, x: 1190 + i * 125, y: 380 - i * 12 }); gefuehl(d, 'froh'); schauZu(d, [bx, WY + 500], 0.5); greifen(d, 'R', [d.wurzel.position.x + 60 + 40 * Math.sin(t * 7 + i), d.wurzel.position.y + 430 + 80 * Math.sin(t * 7 + i)], 1, { hand: 'offen' }); fertig(d); });
            kam(b, t, [{ t: -1, auf: [ru], zoom: 1.2 }, { t: tAb - 0.1, x: BX0 + 190, y: 740, zoom: 0.95, fahrt: [-60, 0] }], hafen);
            autoUt(b, [ru]); return;
          }
          // kurze Totale: das winzige Boot allein auf dem offenen Meer; dann nah heran (Endfix: Meer statt Bucht – im Hafen hing das Boot über Strand und Steg)
          mW.zeichne(t); nur(alle, ruS); const u = anteil(t, tWi - 0.1, t46), WLw = mW.anker.boot[1], px = mische(400, 640, u), py = WLw + 42 + 3 * Math.sin(t * 1.8);
          bootS.wurzel.position.set(px, py, 0); bootS.zustand.wiegen = t * 1.8; bootS.aktualisiere();
          ruhe(ruS, t, { seed: 3, x: px, y: py - 11 }); pose(ruS, 1, 'stolz'); gefuehl(ruS, 'froh'); schauZu(ruS, [px + 600, py + 300], 0.6); fertig(ruS);
          kam(b, t, [{ t: -1, x: 540, y: WLw + 620, zoom: 0.76 }, { t: tWi + 1.2, auf: [ruS], zoom: 2.1 }], mW);
          autoUt(b, [ruS]); return;
        }
        // ============================================================ Strudel: Boot schwankt (Seite) · kreist in den Trichter (von oben) · Ruffy im Fass
        if (seite) {
          mA.zeichne(t); nur(alle, ru);
          const u = anteil(t, t46 - 0.02, tO), bx = mische(C[0] - 560, C[0] - 250, u), by = WL + 70 + 14 * Math.sin(t * 6), rock = 0.2 * Math.sin(t * 7.5);
          boot.wurzel.position.set(bx, by, 0); boot.zustand.wiegen = t * 3; boot.wurzel.rotation.z = rock; boot.aktualisiere();
          ruhe(ru, t, { seed: 3, x: bx, y: by - 18 });
          greifen(ru, 'L', [bx + 230, by + 420 + 90 * Math.sin(t * 9)], 1, { hand: 'offen' }); greifen(ru, 'R', [bx - 230, by + 420 - 90 * Math.sin(t * 9)], 1, { hand: 'offen' }); ru.zustand.arm.L = ru.zustand.arm.R = 'vor';
          gefuehl(ru, 'schreck'); schauZu(ru, [C[0], C[1]], 0.8); dreheUm(ru, [bx, by], rock);
          fertig(ru);
          kam(b, t, [{ t: -1, auf: [ru], zoom: 1.2 }], mA); autoUt(b, [ru]); return;
        }
        if (oben) {
          mO.zeichne(t); nur(alle); strO.zeichne(t);
          const u = anteil(t, tO, tFin), a = -(0.6 + 6.4 * u), r = mische(500, 50, Math.pow(u, 0.8));
          btO.position.set(OM[0] + r * Math.cos(a), OM[1] + r * Math.sin(a), 0); btO.rotation.z = a - Math.PI / 2 - 0.35; btO.scale.setScalar(mische(2.4, 1.0, u));
          kam(b, t, [{ t: -1, x: OM[0], y: OM[1], zoom: 0.95 }, { t: tVer - 0.02, punch: [OM[0], OM[1]], zoom: 1.5 }], mO); return;
        }
        // Ruffy kniet im Fass, beide Fäuste am Rand
        mA.zeichne(t); nur(alle, ruH);
        const fx = C[0] + 24 * Math.sin(t * 2.2), fy = WL + 270 + 10 * Math.sin(t * 3.1);
        fass.wurzel.position.set(fx, fy, 0); fass.zustand.wiegen = t * 2.5; fass.zustand.deckel = 0; fass.aktualisiere();
        ruhe(ruH, t, { seed: 3, x: fx, y: fy - 50 }); knien(ruH, 1, { bein: 'beide', haende: false }); gefuehl(ruH, 'schreck');
        greifen(ruH, 'L', [fx + 150, fy + 226], 1, { hand: 'faust' }); greifen(ruH, 'R', [fx - 150, fy + 226], 1, { hand: 'faust' }); ruH.zustand.arm.L = ruH.zustand.arm.R = 'vor';
        schauZu(ruH, [fx + 500, fy + 700], 0.6); fertig(ruH);
        kam(b, t, [{ t: -1, punch: [C[0] + 110, WL + 560], zoom: 1.8 }, { t: tFin + 0.55, x: C[0], y: WL + 640, zoom: 1.15 }], mA); autoUt(b, [ruH]);
      } };
    } },

  // ================================================================================================================ D02 (Satz 47)
  { id: 'D02', von: 47, bis: 47, ut: 'auto', stark: ['Fass', 'Alvida', 'Corby', 'Marine'], ein: { art: 'wirbel', farbe: 0x8ac4f0 },
    baue(b) {
      const t0 = satz(47).start, ort = legeOrt(b, baueAlvida, { zeit: 'mittag', marineX: 850, t0 }), BO = 400, FX = 540, ALX = 1000, CX = 170;
      const fass = stelle(b, erstelleFass, { x: 330, y: BO + 208, massstab: 0.8, ebene: 62 });
      const ru = ruffy17(b, { name: 'ru', x: 330, y: BO + 40, ebene: 60 });
      const al = figur(b, erstelleAlvida, { massstab: 0.65, ebene: 61, name: 'al', x: ALX, y: BO + 10 });
      const co = figur(b, erstelleCorby, { massstab: M, ebene: 59, name: 'co', x: CX, y: BO + 20 });
      const pi = [3, 4, 5].map((n, i) => figur(b, erstelleHafenpirat, { nr: n, massstab: M, ebene: 56 + i, name: 'pi' + n, x: 1420 + i * 150, y: BO + 40 - i * 15 }));
      const dg = gruppe(b, 70), deckel = form(b.stil, ellipse(0, 0, 150, 30, 0, 20), 0xc89a60, { kontur: 4, ordnung: 2 }); dg.add(deckel);
      const kg = gruppe(b, 63), schatten = form(b.stil, ellipse(0, 0, 236, 40, 0, 26), 0x8a6238, { kontur: 0, ordnung: 1 }); kg.add(schatten);
      const tFa = wort(47, 'Fass'), tAl = wort(47, 'Alvida'), tCo = wort(47, 'Corby'), tTr = wort(47, 'träumt'), tMa = wort(47, 'Marine'), tNeu = tAl + 0.3, tSchlag = tAl + 0.75, tStop = tFa + 0.6;
      return { zeichne(t) {
        ort.zeichne(t);
        // Fass poltert heran, wackelt aus; Deckel fliegt einmal und bleibt liegen; Ruffy streckt sich gähnend heraus
        const rollx = mische(330, FX, weich(t, t0 + 0.05, tStop));
        fass.wurzel.position.set(rollx, BO + 208 + (t < tStop ? 10 * Math.abs(Math.sin(t * 13)) : 0), 0); fass.zustand.deckel = t < tFa + 0.55 ? 1 : 0;
        fass.wurzel.rotation.z = t < tStop ? 0.11 * Math.sin(t * 13) : 0.12 * Math.sin((t - tStop) * 16) * Math.exp(-(t - tStop) * 3.5); fass.aktualisiere();
        schatten.position.set(rollx, BO + 8, 0);
        const dw = wurf(t, tFa + 0.55, { x0: rollx, y0: BO + 430, vx: 140, vy: 900, yB: BO + 30 }); deckel.visible = dw.da; deckel.position.set(dw.x, dw.y, 0); deckel.rotation.z = dw.boden ? 0 : 6 * (dw.u ?? 0);
        const auf = weich(t, tFa + 0.5, tFa + 1.1);
        ruhe(ru, t, { seed: 3, x: rollx, y: BO + 130 + (1 - auf) * -130 });
        const gaehn = huegel(t, tFa + 0.9, tAl - 0.1, 0.25); gefuehl(ru, t < tAl - 0.1 ? 'froh' : 'wut');
        if (gaehn > 0) { ru.zustand.mundAuf = 0.9 * gaehn; ru.zustand.lid = 1 - 0.8 * gaehn; greifen(ru, 'L', [rollx + 120, BO + 900], gaehn); greifen(ru, 'R', [rollx - 120, BO + 900], gaehn); ru.knochen.kopf.rotation.z -= 0.15 * gaehn; }
        else ru.zustand.lid = 1;
        if (t > tAl - 0.1) schauZu(ru, kopfPunkt(al), 0.7);
        // Alvida hebt die Keule, Ruffy schlägt mit dem Gummi-Arm, sie fliegt über die Reling
        if (t < tAl - 0.2) gehen(al, t, { x0: ALX + 900, x1: ALX, t0: tAl - 1.1, t1: tAl - 0.2, seed: 5, y: BO + 10 }); else ruhe(al, t, { seed: 5, x: ALX, y: BO + 10 }); const hoch = weich(t, tAl - 0.15, tNeu + 0.2); pose(al, hoch, 'keule_schwingen'); gefuehl(al, t < tSchlag ? 'wut' : 'schreck');
        const wf = wurf(t, tSchlag + 0.18, { x0: ALX, y0: BO + 10, vx: 700, vy: 1500, yB: -400, g: 2400 });
        if (wf.da) { al.wurzel.position.set(wf.x, wf.y, 0); al.wurzel.rotation.z = -0.9 * Math.min(1, wf.u * 2.5); }
        const gm = gummiArm(ru, t, { seite: 'L', ziel: [ALX - 20, BO + 520], t0: tSchlag - 0.3, t1: tSchlag + 0.5, halte: 0.25 });
        if (gm.s > 0) { ru.zustand.hand.L = 'faust'; }
        // Corby starrt, zittert, schaut dann zum Marineschiff hinaus und ballt zaghaft die Faust
        ruhe(co, t, { seed: 6, x: CX, y: BO + 20 }); pose(co, 1, t < tSchlag ? 'stehen' : 'zittern'); gefuehl(co, t < tMa ? 'schreck' : 'froh');
        schauZu(co, t < tTr - 0.1 ? kopfPunkt(ru) : ort.anker.marineschiff, 0.9);
        const fk = weich(t, tMa - 0.2, tMa + 0.15); if (fk > 0) { greifen(co, 'L', [CX + 84, BO + 470 + 8 * Math.sin(t * 14)], fk, { hand: 'faust' }); co.zustand.arm.L = 'vor'; }
        pi.forEach((p, i) => { ruhe(p, t, { seed: 20 + i, x: 1420 + i * 150 + 160 * weich(t, tSchlag + 0.3, tSchlag + 0.9), y: BO + 40 - i * 15 }); gefuehl(p, 'schreck'); fertig(p); });
        [ru, al, co].forEach((f) => fertig(f));
        kam(b, t, [
          { t: -1, x: 440, y: BO + 330, zoom: 1.15 },                                              // das Fass poltert über das Deck
          { t: tFa + 0.45, x: FX, y: BO + 560, zoom: 1.2 },                                        // Ruffy streckt sich gähnend heraus
          { t: tAl - 0.05, auf: [al], oben: 330 },                                                 // Alvida mit der Keule, ganz im Bild
          { t: tSchlag - 0.3, x: 770, y: BO + 470, zoom: 1.0 },                                    // Gummi-Faust trifft, sie fliegt
          { t: tSchlag + 0.7, auf: [co], zoom: 1.4 },                                              // Corby starrt
          { t: tCo + 0.55, auf: [co, ru], zoom: 1.15 },                                            // Corby und Ruffy
          { t: tTr - 0.1, x: 500, y: 820, zoom: 1.0 },                                             // Blick hinaus zum Marineschiff
          { t: tMa + 0.1, punch: co, zoom: 1.8, tiefer: 0.8 },                                     // PI: Corbys Faust
        ], ort);
        autoUt(b, [ru, co, al]);
      } };
    } },

  // ================================================================================================================ D03 (Sätze 48–50)
  { id: 'D03', von: 48, bis: 50, ut: 'auto', stark: ['mit', 'Marine-Basis', 'Pfahl', 'grünen', 'Freund'], ein: { art: 'schub', richtung: 'rechts' },
    baue(b) {
      const see = legeOrt(b, baueMeer, { zeit: 'tag' }), aussen = legeOrt(b, baueHof, { teil: 'aussen' }), hof = legeOrt(b, baueHof, { teil: 'hof' }), P = hof.anker, WT = aussen.anker.krone[1] ?? 380, WL = see.anker.boot[1];
      const ru = ruffy17(b, { name: 'ru', x: 250, y: WT, ebene: 88 });
      const co = figur(b, erstelleCorby, { massstab: M, ebene: 87, name: 'co', x: 60, y: WT });
      const rb = stelle(b, erstelleRuderboot, { x: 300, y: WL + 70, massstab: 0.5, ebene: 86, zustand: { wasser: 0 } });
      const zo = figur(b, erstelleZoroX, { fassung: 'pfahl', massstab: M, ebene: 58, name: 'zo', x: P.pfahl[0], y: P.pfahl[1], schatten: false });
      const t48 = satz(48).start, tBas = wort(48, 'Marine-Basis'), t49 = satz(49).start, tPf = wort(49, 'Pfahl'), tGr = wort(49, 'grünen'), t50 = satz(50).start, tFr = wort(50, 'Freund'), tDer = wort(50, 'Der');
      const tKipp = tFr + 0.25, SITZ = WT + 14, RX = 250, CX = 50, ZIEL = [P.pfahl[0] + 420, WT + 560];
      return { zeichne(t) {
        const A = t < tBas - 0.15, W = !A && t < t49 - 0.1, Z1 = t >= t49 - 0.1 && t < t50 - 0.1, Z2 = t >= t50 - 0.1;
        zeigeOrt(see, A); zeigeOrt(aussen, W || Z2); zeigeOrt(hof, Z1);
        ru.wurzel.visible = co.wurzel.visible = !Z1; zo.wurzel.visible = !A; rb.wurzel.visible = A;
        // ---- A: Ruffy nimmt Corby im Boot mit
        if (A) {
          see.zeichne(t);
          const an = weich(t, t48 - 0.4, tBas), wg = t * 1.6, bx = mische(160, 640, an), by = WL + 70 + 5 * Math.sin(wg);
          rb.wurzel.position.set(bx, by, 0); rb.zustand.wiegen = wg; rb.aktualisiere();
          ruhe(ru, t, { seed: 3, x: bx + 90, y: by - 18 }); pose(ru, 1, 'stolz'); gefuehl(ru, 'froh'); schauZu(ru, [bx + 800, 900], 0.6);
          ruhe(co, t, { seed: 6, x: bx - 110, y: by - 18 }); pose(co, 1, 'zittern'); gefuehl(co, 'angst'); schauZu(co, kopfPunkt(ru), 0.7);
          fertig(ru); fertig(co);
          kam(b, t, [{ t: -1, auf: [co, ru], zoom: 1.15 }], see); autoUt(b, [ru, co]); return;
        }
        // ---- Z1: Zoro am Pfahl (Arme seitlich am Querholz), Kopf gesenkt, hebt ihn bei „grünen Haaren“
        if (Z1) {
          hof.zeichne(t);
          ruhe(zo, t, { seed: 8, x: P.pfahl[0], y: P.pfahl[1] }); pose(zo, 1, 'pfahl');
          const hebt = weich(t, tGr - 0.1, tGr + 0.4); zo.knochen.kopf.rotation.z += 0.26 * (1 - hebt); zo.knochen.hals.rotation.z += 0.1 * (1 - hebt); gefuehl(zo, hebt > 0.5 ? 'trotzig' : 'erschoepft'); zo.zustand.lid = mische(0.5, 1, hebt);
          fertig(zo);
          kam(b, t, [
            { t: -1, auf: [zo], zoom: 1.0, oben: 300 },                                            // der Mann am Pfahl, ganz
            { t: tPf + 0.35, auf: [zo], zoom: 1.35, bisHuefte: true },                             // gefesselt, Kopf gesenkt
            { t: tGr - 0.1, punch: zo, zoom: 2.2, tiefer: 0.1 },                                   // PI: grüne Haare, er hebt den Blick
            { t: tGr + 0.9, auf: [zo], zoom: 1.15, oben: 300 },
          ], hof);
          autoUt(b, [zo]); return;
        }
        // ---- W / Z2: Ruffy sitzt oben auf der Mauerkrone, Corby zitternd daneben; „Der wird mein Freund“: Ruffy zeigt in den Hof, Corby kippt hintenüber
        aussen.zeichne(t);
        ruhe(zo, t, { seed: 8, x: P.pfahl[0], y: P.pfahl[1] }); pose(zo, 1, 'pfahl'); zo.knochen.kopf.rotation.z += 0.2; gefuehl(zo, 'trotzig'); fertig(zo);
        ruhe(ru, t, { seed: 3, x: RX, y: SITZ - sitzHoehe(ru) }); sitzen(ru, SITZ, 1, { haende: 'knie' });
        const zg = weich(t, tDer - 0.1, tDer + 0.25); gefuehl(ru, t < tDer - 0.1 ? 'neutral' : 'froh');
        if (zg > 0) { zeigen(ru, 'L', ZIEL, zg); }
        schauZu(ru, ZIEL, 0.8);
        const rz = zitat(50)?.woerter; if (rz) sprechen(ru, t, rz, { geste: false, seed: 5 });
        const fall = klemme((t - tKipp) / 0.6);
        ruhe(co, t, { seed: 6, x: CX, y: SITZ - sitzHoehe(co) });
        if (fall <= 0) { sitzen(co, SITZ, 1, { haende: 'knie' }); co.knochen.brust.rotation.z += 0.03 * Math.sin(t * 22); gefuehl(co, t < tDer ? 'angst' : 'schreck'); schauZu(co, t < tDer ? ZIEL : kopfPunkt(ru), 0.7); }
        else { sitzen(co, SITZ, 1 - fall, { haende: false }); jubeln(co, t, 0.7 * fall); gefuehl(co, 'schreck'); dreheUm(co, [CX, SITZ], 1.2 * fall); co.wurzel.position.y -= 700 * fall * fall; co.wurzel.position.x -= 80 * fall; }
        fertig(ru); fertig(co);
        kam(b, t, W ? [{ t: -1, x: 430, y: WT + 600, zoom: 0.82 }] : [
          { t: -1, auf: [co, ru], zoom: 1.2 },                                                     // beide oben auf der Mauer
          { t: tDer + 0.3, punch: ru, zoom: 1.7, tiefer: 1.0 },                                    // Ruffy grinst und zeigt
          { t: tKipp - 0.05, x: 150, y: WT + 330, zoom: 1.2 },                                     // Corby kippt hintenüber
        ], aussen);
        autoUt(b, [ru, co]);
      } };
    } },

  // ================================================================================================================ D04 (Satz 51)
  { id: 'D04', von: 51, bis: 51, ut: 'auto', stark: ['befreist', 'Zoro', 'schwört', 'Schwertkämpfer'], ein: { art: 'klinge', punkt: [590, 820] },
    baue(b) {
      const hof = legeOrt(b, baueHof, { teil: 'hof', seile: false }), P = hof.anker, BO = 400, RX = 250;
      const ru = ruffy17(b, { name: 'ru', x: RX, y: BO - 10, ebene: 61 });
      const zo0 = figur(b, erstelleZoroX, { fassung: 'pfahl', massstab: M, ebene: 58, name: 'zo0', x: P.pfahl[0], y: BO - 5, schatten: false });
      const zo = figur(b, erstelleZoro, { massstab: M, ebene: 58, name: 'zo', x: P.pfahl[0], y: BO - 5 });
      const mOff = [0, 30, -16, 38, 10, -24], mX = (i) => 800 + i * 105, mY = (i) => BO - 20 + mOff[i];
      const ma = [0, 1, 2, 3, 4, 5].map((n) => figur(b, erstelleMarine, { nr: n, massstab: M, ebene: 56 - Math.round(mOff[n] / 12), name: 'ma' + n, x: mX(n), y: mY(n) }));
      const sg = gruppe(b, 72);
      const klingen = [0, 1, 2].map((i) => katanaForm(THREE, sg, b.stil, i === 0 ? { scheide: 0xf2f0e8, griff: 0xf2f0e8, laenge: 300 } : { laenge: 300 }));
      const bogen = form(b.stil, [[-260, 0], [0, 40], [260, 0], [0, 12]], 0xffffff, { kontur: 0, ordnung: 5, alpha: 0.85 }); sg.add(bogen);
      // Endfix: abgerissenes Fesselseil (in Ruffys Faust, fällt dann zu Boden und bleibt liegen); kein Schwert mehr im Boden
      const seil = form(b.stil, [[-44, -4], [-20, -7], [8, -3], [40, -6], [47, 0], [40, 5], [8, 6], [-20, 3], [-44, 5], [-49, 0]], 0xc8b078, { kontur: 0, ordnung: 7 }), seilU = form(b.stil, [[-46, -7], [-20, -10], [8, -6], [41, -9], [51, 0], [41, 8], [8, 9], [-20, 6], [-46, 8], [-53, 0]], 0x15121a, { kontur: 0, ordnung: 6 }); sg.add(seilU); sg.add(seil); klingen.forEach((k) => k.scale.setScalar(0.85));
      const tBef = wort(51, 'befreist'), tSch = wort(51, 'schwört'), tKaem = wort(51, 'Schwertkämpfer'), tHieb = tBef + 0.85, tFang = tBef + 0.55;
      return { zeichne(t) {
        const frei = t >= tBef, nachFang = t >= tFang;
        hof.zeichne(t);
        // Ruffy: linke Hand packt das Seil an Zoros Handgelenk (liegt direkt neben ihm auf dem Querholz) und reisst es ab („befreist“); rechte Faust hält die drei Schwerter und reicht sie Zoro in die Hand
        ruhe(ru, t, { seed: 3, x: RX, y: BO - 10 }); gefuehl(ru, 'froh'); schauZu(ru, kopfPunkt(zo), 0.6);
        const pk = weich(t, tBef - 0.55, tBef - 0.2), rs = weich(t, tBef, tBef + 0.16), ls = weich(t, tBef + 0.3, tBef + 0.55);
        if (pk * (1 - ls) > 0) { greifen(ru, 'L', [mische(RX + 150, RX + 95, rs), mische(BO + 572, BO + 450, rs)], pk * (1 - ls), { hand: 'faust' }); ru.knochen.brust.rotation.z += 0.1 * rs * (1 - ls); }
        const rei = weich(t, tBef + 0.15, tFang - 0.08), zur = weich(t, tFang + 0.1, tFang + 0.4), jub = weich(t, tSch + 0.25, tSch + 0.6);
        if (rei * (1 - zur) > 0) { greifen(ru, 'R', [RX + 100, BO + 470], rei * (1 - zur), { hand: 'faust' }); ru.zustand.arm.R = 'vor'; }
        else if (jub > 0) { greifen(ru, 'R', [RX + 90, BO + 1010 + 14 * Math.sin(t * 9)], jub, { hand: 'faust' }); ru.knochen.brust.rotation.z -= 0.05 * jub; }   // freut sich über den Schwur
        else ru.zustand.hand.R = 'faust';
        const hpL = handPunkt(ru, 'L'), hpR = handPunkt(ru, 'R');
        // Seilstück: ab dem Abreissen in Ruffys Faust, fällt dann zu Boden und bleibt dort liegen
        const tLos = tBef + 0.42, fl = klemme((t - tLos) / 0.35);
        seil.visible = frei;
        if (t < tLos) { seil.position.set(hpL[0], hpL[1] - 6, 0); seil.rotation.z = -1.25; }
        else { seil.position.set(RX + 95 + 20 * fl, mische(BO + 444, BO + 12, fl * fl), 0); seil.rotation.z = -1.25 + 1.25 * fl; }
        klingen.forEach((k, i) => {
          seilU.visible = seil.visible; seilU.position.copy(seil.position); seilU.rotation.z = seil.rotation.z;
          k.visible = !nachFang; if (!k.visible) return;
          k.position.set(hpR[0] + 5 * (i - 1) * (1 - rei), hpR[1] + 10 + 7 * (i - 1) * rei, 0); k.rotation.z = mische(2.95, 1.62, rei) + 0.08 * (i - 1);   // Bündel bleibt in Ruffys Faust (Griffe voran), bis Zoro zugreift
        });
        // Zoro: zuerst gefesselt am Pfahl; frei: Arme sinken, er greift nach dem Bündel; danach mit Schwertern, Rundhieb, die Soldaten fliehen; Schwur
        zo0.wurzel.visible = !nachFang; zo.wurzel.visible = nachFang;
        const fng0 = weich(t, tFang - 0.25, tFang); ruhe(zo0, t, { seed: 8, x: P.pfahl[0], y: BO - 5 }); if (!frei) pose(zo0, 1, 'pfahl'); else { pose(zo0, 1, 'stehen'); const ob = 1 - weich(t, tBef, tBef + 0.32); if (ob > 0) { greifen(zo0, 'L', [P.pfahl[0] + 270, BO + 560], ob, { hand: 'faust' }); greifen(zo0, 'R', [P.pfahl[0] - 270, BO + 560], ob * (1 - fng0), { hand: 'faust' }); } } gefuehl(zo0, 'trotzig'); const fng = weich(t, tFang - 0.25, tFang); greifen(zo0, 'R', [hpR[0] + 66, hpR[1] + 4], fng, { hand: 'offen' }); if (fng > 0) zo0.zustand.arm.R = 'vor'; fertig(zo0);
        fertig(ru);
        ruhe(zo, t, { seed: 8, x: P.pfahl[0], y: BO - 5 });
        const hb = huegel(t, tHieb - 0.2, tHieb + 0.3, 0.1), sw = weich(t, tSch - 0.1, tSch + 0.35);
        pose(zo, 1, 'gezogen'); if (hb > 0.01) { zo.knochen.brust.rotation.z += 0.45 * Math.sin((t - tHieb + 0.2) * 12) * hb; }
        zo.zustand.dreh = hb * 0.5; gefuehl(zo, t < tSch ? 'wut' : 'trotzig'); greifen(zo, 'R', [P.pfahl[0] - 120 - 80 * sw, BO + 520 + 60 * sw], sw, { hand: 'faust' }); schauZu(zo, t < tSch - 0.2 ? [1100, 800] : kopfPunkt(ru), 0.6);
        bogen.visible = hb > 0.3; bogen.position.set(P.pfahl[0] + 60, BO + 480, 0); bogen.scale.set(0.5 + 2 * hb, 1 + hb, 1);
        fertig(zo);
        // Marinesoldaten: zielen mit ihren Gewehren, weichen beim Rundhieb zurück und fliehen
        ma.forEach((m, i) => {
          const fl = t > tHieb + 0.12 + 0.05 * i;
          if (!fl) { ruhe(m, t, { seed: 30 + i, x: mX(i), y: mY(i) }); pose(m, 1, 'zielen'); gefuehl(m, t > tHieb - 0.05 ? 'schreck' : 'wut'); }
          else { rennen(m, t, { x0: mX(i), x1: 1750 + i * 70, t0: tHieb + 0.12 + 0.05 * i, t1: tHieb + 1.05 + 0.05 * i, seed: 30 + i, y: mY(i) }); gefuehl(m, 'schreck'); }
          fertig(m);
        });
        kam(b, t, [
          { t: -1, x: 400, y: BO + 640, zoom: 1.12 },                                              // beide im Bild: Ruffy reisst das Seil ab und reicht die Schwerter
          { t: tBef, auf: [zo], zoom: 1.4 },                                                       // Schnitt auf den Ruck: Zoro ist frei, greift nach den Schwertern
          { t: tHieb - 0.12, x: 780, y: 790, zoom: 0.95 },                                         // Rundhieb, die Soldaten weichen
          { t: tHieb + 0.5, auf: [zo], zoom: 1.5 },                                                // er schwört
          { t: tKaem - 0.15, x: 520, y: 760, zoom: 1.054, fahrt: [-120, 0] },                      // Schlussbild wie bisher (Anschluss E01)
        ], hof);
        autoUt(b, [ru, zo, zo0, ...ma]);
      } };
    } },
];
