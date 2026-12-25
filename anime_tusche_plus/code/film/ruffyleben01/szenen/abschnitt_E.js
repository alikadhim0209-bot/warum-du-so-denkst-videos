// abschnitt_E.js – Abschnitt E (Sätze 52–68): East Blue (BAUPLAN E01–E11), Fassung 2 (24.12.).
// E01 Nami liefert Ruffy an Buggy aus · E02 Messer durch den Hut, „richtig böse“ · E03 Buggy fliegt, Nami näht den Hut, Karte/Wetter · E04 Lysop, der Lügner ·
// E05 Kuro fällt, Flying Lamb · E06 Baratie: Sanji, Don Krieg · E07 Nami stiehlt das Schiff · E08 Arlong, Rückblende, Kartenzimmer · E09 Nami sticht, Ruffy hält ihre Hand ·
// E10 Hut-Hand (Ruffy → Nami) · E11 Arlongs Turm fällt.
// Fassung 2: Hauptfiguren groß (Maßstab 0,4–0,46 × Zoom 1,2–2), Schnitt alle 1–1,5 s (schnitte/A/P wie Abschnitt G), Helfer in hilf_E.js.
// Alles hängt nur von t ab; Wörter über wort(n,'…'); nie feste Sekunden. Erzähler spricht fast alles (Münder zu), nur S65 Nami und S67 Ruffy.
import * as THREE from 'three';
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleNami } from '/flach2d/figur_nami_plus.js';
import { erstelleNamiX } from '/flach2d/figur_namix_plus.js';
import { erstelleBuggy } from '/flach2d/figur_buggy_plus.js';
import { erstelleLysop } from '/flach2d/figur_lysop_plus.js';
import { erstelleKuro, erstelleKaya } from '/flach2d/figur_kuro_plus.js';
import { erstelleSanji } from '/flach2d/figur_sanji_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { erstelleDonKrieg } from '/flach2d/figur_donkrieg_plus.js';
import { erstelleArlong } from '/flach2d/figur_arlong_plus.js';
import { erstelleFischpirat } from '/flach2d/figur_fischpirat_plus.js';
import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';
import { erstelleFlyingLamb, erstelleRedForce } from '/flach2d/schiffe_plus.js';
import { erstelleStrohhut, erstelleMesser, erstelleSchatzkiste } from '/flach2d/dinge_plus.js';
import { baue as baueOrange } from '../orte/orange_stadt.js';
import { baue as baueSyrup } from '../orte/syrup_kueste.js';
import { baue as baueBaratie } from '../orte/baratie.js';
import { baue as baueKokos } from '../orte/kokos_arlongpark.js';
import { baue as baueMeer } from '../orte/meer.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, zitat, weich, anteil, klemme, mische, huegel, zufall, ease, easeAus } from '../motor/zeit.js';
import { form } from '../motor/effekte2d.js';
import { ruhe, gehen, rennen, sprechen, schauZu, greifen, zeigen, halten, gefuehl, erschrecken, mitGewicht, sitzen, knien, hinfallen, schlag, weinen,
  fertig, kopfPunkt, handPunkt, punktWelt, zuWelt, zuFigur, masse, armZu, sitzHoehe, setzeBein, GRENZEN_STD } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, autoUt, sitzKiste, hintergrundLeute, traenenTropfen } from './hilf_plus.js';
import { ding, hutHand } from './hilf_faeden.js';
import { zeigeOrt } from './hilf_CD.js';
import { wolke } from './hilf_IJ.js';
import { A, P, schnitte, brocken, stelle, dingPunkt, wind, bootRumpf, kugel, seil, haengt, buggyHand, gesichtSchatten, seekarte, katzenKopf, kisteDing, teller, geld,
  schattenriss, gummiBein, blaetter, laubWischer, trefferStern, puff, toeneDunkel, knack, knieBeine } from './hilf_E.js';

const pose = (fig, k, name) => mitGewicht(fig, k, () => fig.pose(name));
const aus = (f, an) => { f.wurzel.visible = !!an; if (f.schatten) f.schatten.visible = !!an; f.schattenAn = !!an; };
const nur = (alle, ...sicht) => { for (const f of alle) aus(f, sicht.includes(f)); };
/** Kamera aus Schnittliste (sortiert, zu kurze Einstellungen entfallen); die erste gilt von Anfang an (auch im Übergang davor). */
const K = (b, t, ...teile) => { const l = schnitte(...teile); l[0] = { ...l[0], t: -1e9 }; return kamera(b, t, l); };
/** Wortzeit mit Rückfall (Anteil f im Satz), falls das Wort nicht gefunden wird. */
const wt = (n, w, f = 0.5, k = 1) => { try { const v = wort(n, w, k); if (Number.isFinite(v)) return v; } catch { /* Rückfall */ } const s = satz(n); return mische(s.start, s.ende, f); };
const mix2 = (a, c, k) => [mische(a[0], c[0], k), mische(a[1], c[1], k)];
const groesse = (fig, s) => { fig.wurzel.scale.set(Math.sign(fig.wurzel.scale.x || 1) * s, s, 1); };
const SE = ['L', 'R'], sg = (X) => (X === 'L' ? 1 : -1);
/** Arme hängen eng am Körper (gefesselt / still). */
const armeAn = (fig) => { const M = masse(fig); for (const X of SE) armZu(fig, X, [M.hand[X].p[0] - sg(X) * 14 * M.f, M.hand[X].p[1]], M.hand[X].a, 1); };
/** Beide Hände als Trichter an den Mund (Rufen). */
const trichter = (fig, k = 1) => { const M = masse(fig); for (const X of SE) greifen(fig, X, punktWelt(fig, 'kopf', [sg(X) * M.kopfB * 1.0, -M.kopfH * 0.1]), k, { hand: 'offen' }); if (k > 0.5) fig.zustand.arm = { L: 'vor', R: 'vor' }; };

export const szenen = [
  // ================================================================================================================ E01 (Satz 52)
  { id: 'E01', von: 52, bis: 52, ut: 'auto', stark: ['orangen', 'gefesselt', 'Clown', 'Buggy'], ein: { art: 'reissschwenk', richtung: 'rechts' },
    baue(b) {
      const ort = legeOrt(b, baueOrange, { teil: 'dach' }), BO = ort.boden, TH = ort.anker.thron, M = 0.44, Y = BO - 16;
      const nami = figur(b, erstelleNami, { x: 0, y: Y, massstab: M, ebene: 60, name: 'nami' });
      const ruf = figur(b, erstelleRuffy17x, { x: 0, y: Y, massstab: M, ebene: 62, name: 'ruf' });
      const bug = figur(b, erstelleBuggy, { x: TH[0], y: TH[1], massstab: M, ebene: 57, name: 'bug' });
      const messer = ding(b, erstelleMesser, { massstab: M * 0.5, ebene: 58 });
      const leine = seil(b, 61, 10), band = [0, 1, 2].map(() => seil(b, 63, 4)), knoten = gruppe(b, 63.5), hand = buggyHand(b, 66);
      knoten.add(form(b.stil, ellipse(0, 0, 17, 14, 0, 12), 0xc09a58, { kontur: 0.8 })); knoten.add(form(b.stil, ellipse(-3, 2, 7, 6, 0, 8), 0xd2ad6a, { kontur: 0, ordnung: 1 }));
      const t0 = satz(52).start, tFrau = wt(52, 'Frau', 0.3), tGef = wt(52, 'gefesselt', 0.55), tCl = wt(52, 'Clown', 0.7), tBug = wt(52, 'Buggy', 0.92);
      const XR = TH[0] - 440, rM = masse(ruf), tG = tCl - 0.15;
      const bx = rM.schulter.L[0] + 66, yT = rM.schulter.L[1] - 70, yB = rM.hueft.L[1] + 60;
      return { zeichne(t) {
        ort.zeichne(t);
        const schub = weich(t, tCl - 0.1, tCl + 0.35);
        // Ruffy geht gefesselt voraus, Nami führt ihn von hinten an der Leine; beim „Clown“ schubst sie ihn vor den Thron
        if (t < tG) gehen(ruf, t, { x0: XR - 640, x1: XR - 130, t0: t0 - 0.4, t1: tG, seed: 5, y: Y }); else ruhe(ruf, t, { seed: 5, x: mische(XR - 130, XR, schub), y: Y });
        if (t < tG) gehen(nami, t, { x0: XR - 920, x1: XR - 410, t0: t0 - 0.4, t1: tG, seed: 4, y: Y }); else ruhe(nami, t, { seed: 4, x: XR - 410 + 60 * huegel(t, tCl - 0.12, tCl + 0.6, 0.2), y: Y });
        const rx = ruf.wurzel.position.x, nx = nami.wurzel.position.x;
        armeAn(ruf); gefuehl(ruf, t < tBug + 0.3 ? 'froh' : 'trotzig');
        ruf.knochen.brust.rotation.z += -0.12 * huegel(t, tCl - 0.1, tCl + 0.6, 0.15);
        gefuehl(nami, 'frech'); schauZu(nami, kopfPunkt(t < tCl ? ruf : bug), 0.8);
        greifen(nami, 'L', [nx + 104, Y + M * 930], 1, { hand: 'faust' });
        greifen(nami, 'L', [rx - 76, Y + M * 1180], huegel(t, tCl - 0.14, tCl + 0.5, 0.14), { hand: 'offen' });
        greifen(nami, 'R', [nx - 60, Y + M * 870], 1, { hand: 'faust' });                                     // Faust in der Hüfte
        // Buggy auf dem Podest: lacht, hebt bei „Buggy“ den Arm – die Hand löst sich und packt Ruffys Kinn
        const auf = weich(t, tBug - 0.3, tBug + 0.05), ab = anteil(t, tBug + 0.05, tBug + 0.5);
        ruhe(bug, t, { seed: 6, x: TH[0], y: TH[1] }); pose(bug, 1, 'lachen'); gefuehl(bug, t < tBug - 0.3 ? 'lachen' : 'hohn');
        bug.knochen.kopf.rotation.z += 0.05 * Math.sin(t * 3);
        if (auf > 0) greifen(bug, 'R', [TH[0] - 200, TH[1] + M * 1240], auf, { hand: 'offen' });
        halten(bug, 'L', messer.halter, { winkel: 0.3 });
        if (ab > 0) { bug.zustand.handGr.R = 0.001; ruf.knochen.kopf.rotation.z += 0.1 * ease(ab); schauZu(ruf, kopfPunkt(bug), ab); }
        fertig(nami); fertig(ruf); fertig(bug);
        // Seil: drei Bänder um Arme und Brust, Knoten, Leine zu Namis Hand
        band.forEach((o, i) => { const y = mische(yT, yB, [0.12, 0.5, 0.88][i]); o.setze([-1, -0.5, 0, 0.5, 1].map((u) => zuWelt(ruf, [u * bx, y - 12 * (1 - u * u) + (i - 1) * 5 * u])), 9); });
        const kn = zuWelt(ruf, [-bx + 6, mische(yT, yB, 0.5)]); knoten.position.set(kn[0], kn[1], 0);
        leine.setze(haengt(handPunkt(nami, 'L'), kn, 10, 16 * (1 - schub)), 7);
        const kinn = punktWelt(ruf, 'kopf', [0, rM.kopfH * 0.06]), hp = handPunkt(bug, 'R');
        if (ab > 0) { const e = ease(ab); hand.setze(mische(hp[0], kinn[0] + 26, e), mische(hp[1], kinn[1] - 44, e) + 90 * Math.sin(Math.PI * e), mische(-1.1, -2.45, e), 0.66, true); } else hand.setze(0, 0, 0, 1, false);
        K(b, t, [
          { t: t0, ...A([nami, ruf], 1.3) },
          { t: tFrau - 0.1, ...P(nami, 1.9, 0.6) },
          { t: tGef - 0.15, punch: zuWelt(ruf, [0, mische(yT, yB, 0.42)]), zoom: 2.0 },
          { t: tCl - 0.25, ...A([nami, ruf, bug], 0.9) },
          { t: tBug - 0.14, ...A([ruf, bug], 1.3) },
        ]);
        autoUt(b, [nami, ruf, bug]);
      } };
    } },

  // ================================================================================================================ E02 (Satz 53)
  { id: 'E02', von: 53, bis: 53, ut: 'auto', stark: ['Messer', 'Strohhut', 'böse'], ein: { art: 'zoomPunkt', punkt: [540, 700] },
    baue(b) {
      const t0 = satz(53).start, tMes = wt(53, 'Messer', 0.15), tHit = wt(53, 'durch', 0.22) + 0.06, tZum = wt(53, 'Zum', 0.53), tRi = wt(53, 'richtig', 0.8), tBo = wt(53, 'böse', 0.9), tEnd = satz(54).start;
      const ort = legeOrt(b, baueOrange, { teil: 'platz', taubenAuf: tHit }), BO = ort.boden, AN = ort.anker, M = 0.46, Y = BO - 14, HX = AN.hut[0], HY = AN.hut[1], BX = HX + 350, RX = HX - 300;
      const nami = figur(b, erstelleNami, { x: 175, y: BO - 4, massstab: M * 0.92, ebene: 31, name: 'nami', schatten: false });
      const ruf = figur(b, erstelleRuffy17x, { x: RX, y: Y, massstab: M, ebene: 62, name: 'ruf', hut: false });
      const bug = figur(b, erstelleBuggy, { x: BX, y: Y, massstab: M, ebene: 60, name: 'bug' });
      const hs = M * 0.68, hutN = ding(b, erstelleStrohhut, { massstab: hs, ebene: 56, punkt: 'kopf', variante: 'normal' }), hutM = ding(b, erstelleStrohhut, { massstab: hs, ebene: 56, punkt: 'kopf', variante: 'messer' });
      const hand = buggyHand(b, 66, { messer: true }), schatten = gesichtSchatten(b, 63), kn = knack(b, 66), staubH = wolke(b, 58, 8, 0xe8d4a8), staubR = wolke(b, 64, 10, 0xe8d4a8);
      const rM = masse(ruf), SC = 0.72, E = [HX - 54, HY - 4 + 212 * SC];
      return { zeichne(t) {
        ort.zeichne(t);
        // Hut liegt im Staub; ab dem Stich steckt das Messer darin
        const stich = t >= tHit;
        for (const [h, an] of [[hutN, !stich], [hutM, stich]]) { h.halter.visible = an; h.halter.position.set(HX, HY - 6 * huegel(t, tHit, tHit + 0.25, 0.1), 0); h.halter.rotation.z = 0.05; }
        // Buggy lacht; seine rechte Hand ist ab (Armstumpf erhoben)
        ruhe(bug, t, { seed: 6, x: BX, y: Y }); pose(bug, 1, 'lachen'); gefuehl(bug, t < tBo + 0.05 ? 'lachen' : 'schreck');
        if (t < tBo) { bug.zustand.mundAuf = 0.45 + 0.4 * Math.sin(t * 15); bug.knochen.kopf.rotation.z += 0.06 * Math.sin(t * 7); bug.wurzel.position.y += 8 * Math.abs(Math.sin(t * 7)); }
        else erschrecken(bug, t, tBo + 0.05, { von: kopfPunkt(ruf), rest: 0.6 });
        greifen(bug, 'R', [BX - 170, Y + M * 1560], 1 - 0.6 * weich(t, tHit, tHit + 0.5), { hand: 'offen' }); bug.zustand.handGr.R = 0.001;
        // Ruffy: erschrickt um den Hut, dann Gesicht im Schatten, Fäuste knacken, Blick hebt sich
        ruhe(ruf, t, { seed: 5, x: RX, y: Y });
        const dunkel = huegel(t, tZum - 0.15, tBo - 0.12, 0.2), kf = weich(t, tZum + 0.45, tZum + 0.85);
        gefuehl(ruf, t < tZum - 0.2 ? 'schreck' : t < tBo - 0.15 ? 'ernst' : 'wut');
        if (t < tZum - 0.2) schauZu(ruf, [HX, HY + 60], 1); else { ruf.zustand.blick = [0, mische(-0.7, 0, weich(t, tBo - 0.2, tBo + 0.05))]; ruf.knochen.kopf.rotation.z = 0; }
        if (kf > 0) { const c = zuWelt(ruf, [0, rM.schulter.L[1] - 145]), z = 5 * Math.sin(t * 30) * huegel(t, tRi, tBo + 0.3, 0.1); greifen(ruf, 'L', [c[0] + 20 - z, c[1]], kf, { hand: 'faust', handWinkel: -1.35 }); greifen(ruf, 'R', [c[0] - 26 + z, c[1] - 4], kf, { hand: 'offen', handWinkel: 1.2 }); kn.zeichne(t, [tRi - 0.05, tRi + 0.3, tBo - 0.1], [c[0] - 4, c[1] + 34], 1.25); if (kf > 0.5) ruf.zustand.hand = { L: 'faust', R: 'offen' }; if (kf > 0.5) ruf.zustand.arm = { L: 'vor', R: 'vor' }; }
        // Nami duckt sich hinter den Kisten
        ruhe(nami, t, { seed: 4, x: 175, y: BO + 48 - 26 * weich(t, tHit, tHit + 0.3) });                 // weiter hinten: die Knie-Beine liegen ganz hinter den Kisten (ragten sonst seitlich darunter hervor)
        knien(nami, 1, { bein: 'beide', haende: false }); gefuehl(nami, 'schreck'); schauZu(nami, t < tZum ? [HX, HY] : kopfPunkt(ruf), 1);
        fertig(nami); fertig(ruf); fertig(bug);
        // Die abgetrennte Hand mit dem Messer: löst sich, steigt, saust im Bogen herab und nagelt den Hut fest
        const hp = handPunkt(bug, 'R'), S = [hp[0] - 10, hp[1] + 40 + 90 * weich(t, t0 - 0.35, t0 + 0.1)], C = [(S[0] + E[0]) / 2 + 40, Y + M * 2500], u = ease(anteil(t, t0 + 0.2, tHit));
        if (t < tHit) { const p = [(1 - u) ** 2 * S[0] + 2 * u * (1 - u) * C[0] + u * u * E[0], (1 - u) ** 2 * S[1] + 2 * u * (1 - u) * C[1] + u * u * E[1]], d = [2 * (1 - u) * (C[0] - S[0]) + 2 * u * (E[0] - C[0]), 2 * (1 - u) * (C[1] - S[1]) + 2 * u * (E[1] - C[1])];
          hand.setze(p[0], p[1] + (u <= 0 ? 8 * Math.sin(t * 9) : 0), u <= 0 ? 0.12 * Math.sin(t * 6) : Math.atan2(d[0], -d[1]) * Math.min(1, u * 4), SC, true); }
        else hand.setze(E[0], E[1], 0.07 * Math.sin((t - tHit) * 42) * Math.exp(-(t - tHit) * 6), SC, true);
        staubH.zeichne(t, tHit, [HX - 40, HY + 10], { dauer: 0.8, radius: 150, hoch: 50, groesse: 0.9 });
        staubR.zeichne(t, tRi + 0.1, [RX, Y + 16], { dauer: 1.2, radius: 190, hoch: 70, groesse: 1 });
        schatten.setze(punktWelt(ruf, 'kopf', [0, rM.kopfH * 0.5]), rM.kopfB * 0.56 * M, rM.kopfH * 0.56 * M, dunkel, ruf.punkte().kopf.a);
        K(b, t, [
          { t: t0, x: BX - 90, y: Y + M * 1330, zoom: 1.45 },
          { t: tMes - 0.12, x: HX - 10, y: HY + 150, zoom: 2.1, fahrt: [0, -30] },
          { t: tZum - 0.12, ...P(ruf, 1.95, 0.5) },
          { t: tRi - 0.1, ...A([ruf], 1.4) },
          { t: tBo + 0.05, ...A([ruf, bug], 1.12) },
        ]);
        autoUt(b, [ruf, bug]);
      } };
    } },

  // ================================================================================================================ E03 (Sätze 54–55)
  { id: 'E03', von: 54, bis: 55, ut: 'auto', stark: ['Dächer', 'näht', 'Nami', 'Karten', 'Wetter'], ein: { art: 'schub', richtung: 'hoch' },
    baue(b) {
      const t0 = satz(54).start, tS = wt(54, 'schießt', 0.05) + 0.1, tFr = wt(54, 'Frau', 0.5), tN = wt(54, 'näht', 0.58), tBoot = tFr - 0.2, tW = satz(54).ende + 0.2, tL = tW + 0.5;
      const tNa = satz(55).start, tKar = wt(55, 'Karten', 0.35), tWet = wt(55, 'Wetter', 0.75), tEnd = satz(56).start;
      const weit = legeOrt(b, baueOrange, { teil: 'weit' }), meer = legeOrt(b, baueMeer, { zeit: 'tag' });
      const D = weit.anker.dach, BXY = meer.anker.boot, BX = BXY[0], BY = BXY[1], M = 0.44;
      const rufA = figur(b, erstelleRuffy17x, { x: D[0] - 280, y: D[1], massstab: 0.42, ebene: 62, name: 'rufA', hut: false });
      const bug = figur(b, erstelleBuggy, { x: D[0] + 20, y: D[1], massstab: 0.42, ebene: 60, name: 'bug' });
      const nami = figur(b, erstelleNami, { x: BX - 170, y: BY, massstab: M, ebene: 61, name: 'nami', schatten: false });
      const ruf = figur(b, erstelleRuffy17x, { x: BX + 190, y: BY, massstab: M, ebene: 60, name: 'ruf', schatten: false });
      const karte = seekarte(b, 58), rumpf = bootRumpf(b, 66, 840), faden = seil(b, 63, 2, 0xf4f0e6, 0xf4f0e6, 0x8a7a6a), stern = trefferStern(b, 64), blink = trefferStern(b, 40, 0xffffff);
      const hs = M * 0.6, hut = ding(b, erstelleStrohhut, { massstab: hs, ebene: 62, punkt: 'kopf', variante: 'genaeht' });
      const nadel = gruppe(b, 63.5); nadel.add(form(b.stil, [[-2, -26], [2, -26], [1.5, 26], [-1.5, 26]], 0xdfe6ee, { kontur: 0.5 }));
      const aM = masse(rufA), nM = masse(nami), rM = masse(ruf), alle = [rufA, bug, nami, ruf];
      return { zeichne(t) {
        const A1 = t < tBoot; zeigeOrt(weit, A1); zeigeOrt(meer, !A1);
        karte.gruppe.visible = false; rumpf.gruppe.visible = !A1; faden.aus(); hut.halter.visible = false; nadel.visible = false;
        if (A1) {
          // ---- über den Dächern: beide Arme weit nach hinten gedehnt, schnellen vor, Buggy fliegt in Teilen zum Horizont
          weit.zeichne(t); nur(alle, rufA, bug);
          ruhe(rufA, t, { seed: 5, x: D[0] - 280, y: D[1] }); gefuehl(rufA, 'wut');
          const vorK = anteil(t, tS - 0.07, tS), rueck = weich(t, tS + 0.3, tS + 0.7), zurueck = weich(t, t0 - 0.4, tS - 0.2);
          const hinten = [-760, aM.schulter.L[1] + 60], vorn = zuFigur(rufA, [D[0] - 30, D[1] + 0.42 * 1080]), z = mix2(hinten, vorn, ease(vorK));
          for (const X of SE) { armZu(rufA, X, [z[0], z[1] + sg(X) * 40], null, zurueck * (1 - rueck), { dehnbar: true, versetzt: false, knick: 1 }); rufA.zustand.hand[X] = 'offen'; rufA.zustand.arm[X] = 'vor'; }
          rufA.knochen.brust.rotation.z += 0.16 * zurueck * (1 - vorK) - 0.14 * huegel(t, tS - 0.05, tS + 0.5, 0.1);
          const v = easeAus(anteil(t, tS, tS + 1.25)), fl = t >= tS;
          ruhe(bug, t, { seed: 6, x: D[0] + 20 + 820 * v, y: D[1] + 1250 * v - 330 * v * v });
          if (fl) { pose(bug, 1, 'wegfliegen'); gefuehl(bug, 'schreck'); bug.zustand.mundAuf = 0.9; bug.wurzel.rotation.z = -3.2 * v; groesse(bug, 0.42 * (1 - 0.78 * v)); }
          else { pose(bug, 1, 'lachen'); gefuehl(bug, 'schreck'); erschrecken(bug, t, t0 - 0.3, { von: kopfPunkt(rufA), rest: 0.7 }); }
          aus(bug, v < 0.985);
          fertig(rufA); fertig(bug);
          stern.zeichne(t, tS, [D[0] - 10, D[1] + 0.42 * 1080], 0.9, 0.26);
          blink.zeichne(t, tS + 1.2, [D[0] + 840, D[1] + 920], 0.5, 0.3);
          K(b, t, [{ t: t0, ...A([rufA, bug], 1.3) }, { t: tS + 0.42, x: D[0] + 240, y: D[1] + 640, zoom: 0.8 }]);
          autoUt(b, [rufA]); return;
        }
        // ---- im Boot: Nami kniet und näht, Ruffy sitzt gegenüber; dann Seekarte und Wetter
        meer.zeichne(t); nur(alle, nami, ruf);
        const gy = BY + 7 * Math.sin(t * 1.3) - 30; rumpf.setze(BX, BY - 8, t); rumpf.gruppe.scale.y = 1.3;
        const naeh = t < tW, hutDa = t >= tL, kartK = weich(t, tL + 0.15, tL + 0.6), wet = weich(t, tWet - 0.3, tWet + 0.1);
        ruhe(nami, t, { seed: 4, x: BX - 170, y: gy }); knien(nami, 1, { bein: 'beide', haende: false }); gefuehl(nami, naeh ? 'neutral' : wet > 0.5 ? 'ernst' : 'frech');
        ruhe(ruf, t, { seed: 5, x: BX + 190, y: gy }); sitzen(ruf, gy + sitzHoehe(ruf), 1); ruf.zustand.hut = hutDa; gefuehl(ruf, hutDa ? 'lachen' : 'froh');
        const hp = zuWelt(nami, [16, nami.punkte().oberarm_L.p[1] - 215]);
        let np = null;
        if (naeh) {
          const st = (t - tN) * 2.1, pp = t < tN ? 0 : 0.5 - 0.5 * Math.cos(st * Math.PI * 2);
          greifen(nami, 'R', [hp[0] - 78, hp[1] + 4], 1, { hand: 'faust' });
          np = [hp[0] + 60 + 46 * pp, hp[1] + 20 + 62 * pp]; greifen(nami, 'L', [np[0] + 6, np[1] - 26], 1, { hand: 'faust', handWinkel: 2.6 }); nami.zustand.arm = { L: 'vor', R: 'vor' };
          schauZu(nami, hp, 1); nami.knochen.kopf.rotation.z += 0.1; schauZu(ruf, hp, 0.9);
        } else {
          const f = anteil(t, tW, tL), kopf = punktWelt(ruf, 'kopf', [0, rM.kopfH * 0.88]);
          if (f < 1) { const wp = mix2(hp, kopf, ease(f)); wp[1] += 170 * Math.sin(Math.PI * f); hut.halter.visible = true; hut.halter.position.set(wp[0], wp[1], 0); hut.halter.rotation.z = -5 * (1 - f) * f;
            greifen(nami, 'L', [hp[0] + 150, hp[1] + 200], huegel(t, tW - 0.1, tL, 0.15), { hand: 'offen' });
            for (const X of SE) greifen(ruf, X, [kopf[0] + sg(X) * 90, kopf[1] + 30], weich(t, tW + 0.15, tL), { hand: 'offen' }); }
          else for (const X of SE) greifen(ruf, X, [kopf[0] + sg(X) * 96, kopf[1] - 6], 1 - weich(t, tL + 0.15, tL + 0.55), { hand: 'offen' });
          schauZu(ruf, wet > 0.5 ? [BX - 400, gy + 1400] : kopfPunkt(nami), 0.9);
          if (wet > 0) { zeigen(nami, 'R', [nami.wurzel.position.x - 190, gy + M * 2050], wet); schauZu(nami, [BX - 500, gy + 1500], wet); }
        }
        wind(nami, t, 0.4 + 0.8 * wet); wind(ruf, t, 0.4 + 0.8 * wet);
        // Seekarte auf dem Brett zwischen beiden; die Feder zieht die Route
        const kx = BX + 6, ky = gy + mische(120, 300, kartK), kk = anteil(t, tKar - 0.15, tWet - 0.3);
        if (kartK > 0) { const tip = karte.zeichne(kx, ky, 0.52, kk, true); if (wet < 0.4) { greifen(nami, 'L', [tip[0] + 60, tip[1] + 52], kartK * (1 - wet * 2.5), { hand: 'faust', handWinkel: 2.4 }); nami.zustand.arm.L = 'vor'; if (kk > 0 && kk < 1) schauZu(nami, tip, 1); } }
        fertig(nami); fertig(ruf);
        if (naeh) { hut.halter.visible = true; hut.halter.position.set(hp[0], hp[1], 0); hut.halter.rotation.z = -0.08;
          if (t >= tN - 0.3) { nadel.visible = true; nadel.position.set(np[0], np[1], 0); nadel.rotation.z = -0.6; faden.setze([[hp[0] - 44, hp[1] + 8], mix2([hp[0] - 44, hp[1] + 8], np, 0.55), [np[0] + 6, np[1] - 20]], 2.4); } }
        K(b, t, [
          { t: tBoot, ...A([nami, ruf], 1.45) },
          { t: tN + 0.3, x: hp[0] + 30, y: hp[1] + 40, zoom: 2.3 },
          { t: tW - 0.06, ...A([nami, ruf], 1.45) },
          { t: tNa - 0.06, ...P(nami, 1.8, 0.7) },
          { t: tKar - 0.26, x: kx, y: gy + 304, zoom: 2.35 },
          { t: tWet - 0.3, ...A([nami], 1.7) },
          { t: tWet + 0.55, ...A([nami, ruf], 1.45) },
        ]);
        autoUt(b, [nami, ruf]);
      } };
    } },

  // ================================================================================================================ E04 (Sätze 56–57)
  { id: 'E04', von: 56, bis: 57, ut: 'auto', stark: ['Lügner', 'Lysop', 'Piraten', 'keiner'], ein: { art: 'zoomBild', rechteck: [540, 700, 300] },
    baue(b) {
      const t0 = satz(56).start, tNase = wt(56, 'langer', 0.45), tLys = wt(56, 'Lysop', 0.75), tLue = satz(57).start, tPir = wt(57, 'Piraten', 0.35), tKom = wt(57, 'kommen', 0.45), tAls = wt(57, 'Als', 0.55), tGl = wt(57, 'glaubt', 0.85), tEnd = satz(58).start;
      const str = legeOrt(b, baueSyrup, { teil: 'strasse' }), strand = legeOrt(b, baueSyrup, { teil: 'strand' }), BO = str.boden, M = 0.44, Y = BO - 14, LX = 760, SY = 318;
      const lys = figur(b, erstelleLysop, { x: LX, y: Y, massstab: M, ebene: 62, name: 'lys' });
      const dorf = hintergrundLeute(b, [
        { name: 'dorf_a', x0: LX + 470, y: BO + 10, massstab: 0.37, ebene: 50, steht: true, seed: 2 },
        { name: 'dorf_b', x0: LX + 700, y: BO + 18, massstab: 0.36, ebene: 49, steht: true, seed: 3 },
        { name: 'dorf_a', x0: LX + 930, y: BO + 26, massstab: 0.35, ebene: 48, steht: true, seed: 4, aendern: { hoehe: 1.03, frisur: { art: 'stachel', farbe: 0x2a2a2e, len: 0.16, n: 11, pony: false }, gesicht: { augen: 'scharf', brauen: 'dick', braueFarbe: 0x2a2a2e, nase: 'spitz', offen: 0.8 }, oben: { art: 'hemd', farbe: 0x6f86a8, knoepfe: 0x3a4660, aermel: 'kurz' }, unten: { art: 'lang', farbe: 0x4a4a52 } } }]);
      const besen = gruppe(b, 64); besen.add(form(b.stil, [[-4, -150], [4, -150], [4, 60], [-4, 60]], 0x8a6238, { kontur: 0.7 })); besen.add(form(b.stil, [[-30, 60], [30, 60], [44, 150], [-44, 150]], 0xd8b45a, { kontur: 0.8, ordnung: 1 })); besen.add(form(b.stil, [[-32, 56], [32, 56], [32, 76], [-32, 76]], 0x7a3a22, { kontur: 0.6, ordnung: 2 }));
      const schiff = stelle(b, erstelleRedForce, { x: 2000, y: 396, massstab: 0.3, ebene: 27, zustand: { ansicht: 'seite' } }), katze = katzenKopf(b, 27.6);
      
      const pir = [0, 2, 4].map((nr, i) => figur(b, erstelleHafenpirat, { x: 0, y: SY, massstab: 0.38, ebene: 56 + i, name: 'p' + i, nr }));
      const staub = wolke(b, 55, 10, 0xf0e2b8), alle = [lys, ...pir];
      console.log('E04 schiff ' + JSON.stringify(schiff.punkte()));
      return { zeichne(t) {
        const S = t >= tAls - 0.06; zeigeOrt(str, !S); zeigeOrt(strand, S);
        dorf.leute.forEach((l) => { l.fig.wurzel.visible = !S && t >= tLys - 0.12; }); besen.visible = false; schiff.wurzel.visible = S; katze.gruppe.visible = S;
        if (!S) {
          // ---- Dorfstraße: Lysop rennt und ruft, bleibt stehen (Daumen auf die Brust), ruft wieder – ein Besen fliegt
          str.zeichne(t); nur(alle, lys); dorf.zeichne(t);
          const tStop = tLys - 0.2;
          if (t < tStop) rennen(lys, t, { x0: LX + 1500, x1: LX, t0: t0 - 0.5, t1: tStop, seed: 7, y: Y }); else ruhe(lys, t, { seed: 7, x: LX, y: Y });
          const ang = huegel(t, tLys - 0.15, tLue - 0.05, 0.2), ruf = t < tStop ? 1 : weich(t, tLue - 0.05, tLue + 0.25), tTreff = tKom + 0.45, weg = weich(t, tTreff - 0.1, tTreff + 0.15);
          if (ang > 0) pose(lys, ang, 'angeber');
          gefuehl(lys, ang > 0.5 ? 'angeber' : t > tTreff ? 'schreck' : 'schrei');
          if (ruf > 0 && ang < 0.5) { trichter(lys, ruf * (1 - weg)); lys.zustand.mundAuf = 0.55 + 0.4 * Math.sin(t * 13); }
          if (t > tTreff - 0.1) { erschrecken(lys, t, tTreff, { von: [LX + 470, Y + 500], rest: 0.5 }); for (const X of SE) greifen(lys, X, punktWelt(lys, 'kopf', [sg(X) * 180, 300]), weg, { hand: 'offen' }); lys.wurzel.position.y -= 0; }
          fertig(lys);
          // Dorfleute: einer wirft den Besen, die Frau winkt ab, der dritte lacht
          const u = anteil(t, tKom + 0.05, tTreff), v = anteil(t, tTreff, tTreff + 0.5), kp = kopfPunkt(lys), start = [LX + 470 - 40, BO + 0.37 * 1150];
          if (u > 0) { besen.visible = true; if (v <= 0) { besen.position.set(mische(start[0], kp[0] + 50, u), mische(start[1], kp[1] + 30, u) + 150 * Math.sin(Math.PI * u), 0); besen.rotation.z = 1.2 + u * 9; } else { besen.position.set(kp[0] + 50 + 160 * v, Math.max(Y + 12, kp[1] + 30 + 150 * v - 900 * v * v), 0); besen.rotation.z = 1.2 + 9 + (v < 1 ? v * 4 : 4) ; } besen.scale.setScalar(0.8); }
          K(b, t, [
            { t: t0, ...A([lys], 1.4) },
            { t: tNase - 0.25, ...A([lys], 1.75) },
            { t: tLys - 0.12, ...A([lys], 1.3) },
            { t: tLue + 0.02, ...A([lys], 1.7) },
            { t: tPir - 0.25, x: LX + 440, y: Y + M * 900, zoom: 0.92 },
          ]);
          autoUt(b, [lys]); return;
        }
        // ---- Strand: das schwarze Schiff mit Katzenkopf rammt den Sand, Piraten springen herab; Lysop steht allein mit zitternden Knien
        strand.zeichne(t); nur(alle, lys, ...pir);
        const ein = easeAus(anteil(t, tAls - 0.5, tAls + 0.55)), tRamm = tAls + 0.55, sx = mische(2150, 1420, ein) + 10 * Math.sin((t - tRamm) * 40) * Math.exp(-Math.max(0, t - tRamm) * 5) * (t > tRamm ? 1 : 0);
        schiff.wurzel.position.set(sx, 396, 0); schiff.wurzel.scale.x = -Math.abs(schiff.wurzel.scale.y); schiff.wurzel.rotation.z = 0.035 * weich(t, tRamm - 0.1, tRamm + 0.15) + 0.01 * Math.sin(t * 1.4);
        schiff.zustand.wiegen = 0; schiff.aktualisiere(); toeneDunkel(schiff.wurzel, 0.72);
        const kq = dingPunkt(schiff, 'kopf'); katze.setze(kq[0] - 30, kq[1] - 72, 1.3, 0.1);
        staub.zeichne(t, tRamm - 0.05, [sx - 400, 380], { dauer: 1.3, radius: 240, hoch: 90, groesse: 1.3 });
        pir.forEach((p, i) => {
          const tj = tRamm + 0.1 + i * 0.2, u = anteil(t, tj, tj + 0.5), land = [1240 - i * 200, SY + 6 - i * 10], von = [sx - 300, 660];
          aus(p, u > 0);
          ruhe(p, t, { seed: 40 + i, x: mische(von[0], land[0], u), y: mische(von[1], land[1], u * u) + 120 * Math.sin(Math.PI * u) });
          pose(p, 1, u < 1 ? 'ausholen' : 'drohen'); gefuehl(p, i % 2 ? 'lachen' : 'wut'); if (u >= 1) schauZu(p, kopfPunkt(lys), 1);
          fertig(p);
        });
        ruhe(lys, t, { seed: 7, x: 230 + 3.5 * Math.sin(t * 31), y: SY }); pose(lys, 1, 'angst'); gefuehl(lys, 'angst'); lys.zustand.schweiss = 1; lys.zustand.halte.L = 'schleuder';
        for (const X of SE) lys.knochen['oberschenkel_' + X].rotation.z += 0.05 * Math.sin(t * 31 + sg(X));
        schauZu(lys, [sx - 400, 700], 1); fertig(lys);
        K(b, t, [
          { t: tAls - 0.06, x: 1080, y: 660, zoom: 0.86, fahrt: [-50, 0] },
          { t: tGl - 0.08, ...A([lys], 1.45) },
          { t: satz(57).ende + 0.2, x: 760, y: 790, zoom: 0.8 },
        ]);
        autoUt(b, [lys]);
      } };
    } },

  // ================================================================================================================ E05 (Satz 58)
  { id: 'E05', von: 58, bis: 58, ut: 'auto', stark: ['Kuro', 'Boden', 'Schafskopf', 'Lamb'], ein: { art: 'reissschwenk', richtung: 'links' },
    baue(b) {
      const t0 = satz(58).start, tSchl = wt(58, 'schlägst', 0.05), tKuro = wt(58, 'Kuro', 0.25), tDank = wt(58, 'Zum', 0.5), tSchiff = wt(58, 'Schiff', 0.67), tFly = wt(58, 'Flying', 0.9), tEnd = satz(59).start;
      const ort = legeOrt(b, baueSyrup, { teil: 'strand' }), M = 0.44, SY = 318, RX = 560, KX = RX + 235, LX = 1480;
      for (const s of ort.schichten) if (s.ebene === 18) s.gruppe.visible = false;                              // die kleine Lamb des Ortes: hier steht die große
      const ruf = figur(b, erstelleRuffy17x, { x: RX, y: SY, massstab: M, ebene: 62, name: 'ruf' });
      const kuro = figur(b, erstelleKuro, { x: KX, y: SY, massstab: M, ebene: 60, name: 'kuro' });
      const kaya = figur(b, erstelleKaya, { x: -260, y: SY + 6, massstab: 0.42, ebene: 58, name: 'kaya' });
      const lamb = stelle(b, erstelleFlyingLamb, { x: LX, y: 400, massstab: 0.36, ebene: 27, zustand: { ansicht: 'seite' } });
      const ruf2 = figur(b, erstelleRuffy17x, { x: LX, y: 800, massstab: 0.36, ebene: 26.6, name: 'ruf2', schatten: false });
      const lys = figur(b, erstelleLysop, { x: LX - 700, y: SY, massstab: 0.42, ebene: 62, name: 'lys' });
      const kiste = kisteDing(b, 61.5, 150, 116), k2 = kisteDing(b, 56, 150, 120), k3 = kisteDing(b, 56.2, 130, 104, 0xa07a50);
      const stern = trefferStern(b, 66), glas = brocken(b, { n: 10, t0: tKuro, x: KX - 40, y: SY + M * 1500, breite: 320, hoch: 560, farbe: [0xcfe8f0, 0xffffff, 0x9ab8c8], groesse: 6, seed: 4, boden: SY + 6, ebene: 67 });
      const staub = wolke(b, 59, 9, 0xf0e2b8), alle = [ruf, kuro, kaya, ruf2, lys];
      console.log('E05 lamb ' + JSON.stringify(lamb.punkte()));
      return { zeichne(t) {
        ort.zeichne(t);
        const teilB = t >= tDank - 0.1, teilC = t >= tSchiff + 0.12;
        lamb.zustand.wiegen = 1; lamb.aktualisiere(); lamb.wurzel.visible = teilC;
        kiste.setze(0, 0, 0, false); k2.setze(LX - 250, SY + 62, 0, teilC); k3.setze(LX - 262, SY + 174, 0.04, teilC);
        if (!teilB) {
          // ---- Kampf: Kuro huscht heran, Ruffy packt ihn an den Schultern, Kopfstoß, die Brille splittert, Kuro fällt
          nur(alle, ruf, kuro);
          const tDa = tSchl + 0.5, pack = weich(t, tDa - 0.05, tDa + 0.3), aush = weich(t, tKuro - 0.5, tKuro - 0.14), hit = anteil(t, tKuro - 0.1, tKuro), nach = weich(t, tKuro + 0.12, tKuro + 0.55), los = t < tKuro + 0.05 ? 0 : 1;
          ruhe(ruf, t, { seed: 5, x: RX + 46 * ease(hit) * (1 - nach), y: SY }); gefuehl(ruf, t < tKuro + 0.3 ? 'wut' : 'froh');
          if (t < tDa) rennen(kuro, t, { x0: KX + 620, x1: KX, t0: t0 - 0.45, t1: tDa, seed: 9, y: SY }); else ruhe(kuro, t, { seed: 9, x: KX, y: SY });
          if (t >= tDa - 0.2) pose(kuro, weich(t, tDa - 0.2, tDa + 0.1) * (1 - weich(t, tKuro, tKuro + 0.1)), 'krallen_bereit');
          kuro.zustand.krallen = 1; gefuehl(kuro, t < tKuro ? 'hohn' : 'schreck'); kuro.zustand.brilleY = 14 * weich(t, tKuro, tKuro + 0.1);
          const lean = 0.24 * aush - 0.52 * ease(hit) + 0.3 * nach;
          ruf.knochen.brust.rotation.z += lean * 0.55; ruf.knochen.hals.rotation.z += lean * 0.3; ruf.knochen.kopf.rotation.z += lean * 0.25;
          const fall = hinfallen(kuro, t, tKuro + 0.08, { richtung: 1, dauer: 0.6 });
          if (pack > 0 && los < 1) { greifen(ruf, 'L', punktWelt(kuro, 'oberarm_R', [0, -20]), pack * (1 - los), { hand: 'faust' }); greifen(ruf, 'R', punktWelt(kuro, 'oberarm_R', [40, -120]), pack * (1 - los), { hand: 'faust' }); ruf.zustand.arm = { L: 'vor', R: 'vor' }; }
          fertig(ruf); fertig(kuro);
          const kr = kopfPunkt(ruf), kk = punktWelt(kuro, 'kopf', [0, 100]), mid = [(RX + KX) / 2 + 30, SY + M * 1500];
          stern.zeichne(t, tKuro, [mid[0] + 40, mid[1]], 0.8, 0.3); glas.zeichne(t);
          staub.zeichne(t, tKuro + 0.6, [KX + 260, SY + 20], { dauer: 1, radius: 230, hoch: 60, groesse: 1 });
          void kr; void kk; void fall;
          K(b, t, [
            { t: t0, ...A([ruf, kuro], 1.3) },
            { t: tDa + 0.2, punch: [mid[0], mid[1] - 105], zoom: 1.9 },                                         // Gesichter über dem Untertitel-Band
            { t: tKuro + 0.5, ...A([ruf, kuro], 1.05) },
          ]);
          autoUt(b, [ruf, kuro]); return;
        }
        if (!teilC) {
          // ---- Kaya zeigt zur Bucht
          nur(alle, kaya);
          ruhe(kaya, t, { seed: 12, x: -260, y: SY + 6 }); gefuehl(kaya, 'froh'); zeigen(kaya, 'L', [900, SY + 760], weich(t, tDank, tDank + 0.35)); schauZu(kaya, [900, SY + 700], weich(t, tDank + 0.1, tDank + 0.5) * 0.8); wind(kaya, t, 0.6);
          fertig(kaya);
          K(b, t, [{ t: tDank - 0.1, ...A([kaya], 1.8) }]);
          autoUt(b, [kaya]); return;
        }
        // ---- die Flying Lamb nah: Ruffy sitzt auf dem Schafskopf, Lysop trägt Kisten zum Schiff
        nur(alle, ruf2, lys);
        const kp = dingPunkt(lamb, 'kopf');
        const hy = kp[1] - 14; ruhe(ruf2, t, { seed: 5, x: kp[0] - 16, y: hy - sitzHoehe(ruf2) }); sitzen(ruf2, hy, 1, { haende: false }); gefuehl(ruf2, 'lachen'); ruf2.zustand.mundAuf = 0.5 + 0.3 * Math.sin(t * 9);
        greifen(ruf2, 'L', [kp[0] + 130, kp[1] + 0.36 * 1100 + 26 * Math.sin(t * 8)], 1, { hand: 'faust' }); wind(ruf2, t, 0.8);
        gehen(lys, t, { x0: LX - 760, x1: LX - 430, t0: tSchiff - 0.4, t1: tEnd + 0.4, seed: 7, y: SY });
        const kc = punktWelt(lys, 'kopf', [0, masse(lys).kopfH + 120]);
        for (const X of SE) greifen(lys, X, [kc[0] + sg(X) * 58, kc[1] - 70], 1, { hand: 'offen', handWinkel: Math.PI }); lys.zustand.arm = { L: 'vor', R: 'vor' }; gefuehl(lys, 'grinsen');
        fertig(ruf2); fertig(lys);
        kiste.setze(kc[0], kc[1] + 8, 0.03 * Math.sin(t * 6), true);
        K(b, t, [
          { t: tSchiff + 0.12, x: kp[0] - 30, y: kp[1] + 90, zoom: 1.8 },
          { t: tFly - 0.25, x: LX - 30, y: 800, zoom: 0.8, fahrt: [-30, 0] },
          { t: tFly + 0.75, ...A([lys], 1.35) },
        ]);
        autoUt(b, [ruf2, lys]);
      } };
    } },

  // ================================================================================================================ E06 (Sätze 59–60)
  { id: 'E06', von: 59, bis: 60, ut: 'auto', stark: ['Koch', 'Sanji', 'Don', 'goldener'], ein: { art: 'vordergrund', sorte: 'segel', richtung: 'links' },
    baue(b) {
      const t0 = satz(59).start, tKoch = wt(59, 'Koch', 0.25), tAuf = wt(59, 'auf', 0.3), tSa = wt(59, 'Sanji', 0.9), tRet = satz(60).start, tDon = wt(60, 'Don', 0.38), tEin = wt(60, 'einem', 0.53), tHit = wt(60, 'goldener', 0.75) + 0.36, tEnd = satz(61).start;
      const ter = legeOrt(b, baueBaratie, { teil: 'terrasse' }), pla = legeOrt(b, baueBaratie, { teil: 'plattform' }), BT = ter.boden, AT = ter.anker, PL = pla.anker, M = 0.44, Y = BT - 10, PY = PL.plattform[1] - 8;
      const sanji = figur(b, erstelleSanji, { x: AT.tuer[0], y: Y, massstab: M, ebene: 62, name: 'sanji' });
      const GX = AT.tuer[0] + 620, gast = figur(b, erstelleHafenpirat, { x: GX, y: Y - 4, massstab: 0.42, ebene: 60, name: 'gast', nr: 3 });
      const stuhl = sitzKiste(b, { x: GX, boden: Y + 16, breite: 130, hoehe: sitzHoehe(gast) - 20, farbe: 0x9a6a3e, ebene: 55 });
      const tel = teller(b, 63);
      const krieg = figur(b, erstelleDonKrieg, { x: PL.plattform_rechts[0] + 60, y: PY, massstab: 0.41, ebene: 60, name: 'krieg' });
      const ruf = figur(b, erstelleRuffy17x, { x: PL.plattform[0] - 120, y: PY, massstab: M, ebene: 62, name: 'ruf' });
      ruf.grenzen = { ...GRENZEN_STD, unterarm: 2.7 };                                                   // Ausholen des Gummi-Schlags (schlag) liegt 0,05 über der Standardgrenze
      const koeche = hintergrundLeute(b, [{ name: 'koch_a', x0: PL.plattform[0] - 400, y: PY + 16, massstab: 0.34, ebene: 50, steht: true, seed: 5 }, { name: 'koch_b', x0: PL.plattform[0] - 590, y: PY + 24, massstab: 0.33, ebene: 49, steht: true, seed: 6 }]);
      const kug = [0, 1, 2].map(() => kugel(b, 64, 0x2a2c34, 22, 0x5a5e6a)), rauch = [0, 1, 2].map(() => puff(b, 65, 5)), gold = brocken(b, { n: 18, t0: tHit, x: 0, y: 0, breite: 460, hoch: 680, farbe: [0xe2b23c, 0xfff0a0, 0xa8761c], groesse: 15, seed: 8, boden: PY + 8, ebene: 67 });
      const stern = trefferStern(b, 66), platsch = puff(b, 59, 8, 0xdff0fa), alle = [sanji, gast, krieg, ruf];
      const KX = PL.plattform_rechts[0] + 60;
      return { zeichne(t) {
        const weitB = t >= tAuf + 0.4 && t < tSa - 0.65, P2 = t >= tRet - 0.02, T = !weitB && !P2;
        zeigeOrt(ter, T); zeigeOrt(pla, !T); stuhl.gruppe.visible = T; tel.setze(0, 0, 0, false);
        koeche.leute.forEach((l) => { l.fig.wurzel.visible = P2; });
        for (const k of kug) k.setze(0, 0, 1, false);
        if (weitB) { pla.zeichne(t); nur(alle); K(b, t, [{ t: tAuf + 0.4, x: 600, y: 800, zoom: 1.0, fahrt: [-90, 30] }]); autoUt(b, []); return; }
        if (T) {
          // ---- Terrasse: Sanji serviert im Gehen; ein pöbelnder Gast fliegt mit einem Tritt vom Stuhl – der Teller bleibt gerade
          ter.zeichne(t); nur(alle, sanji, gast);
          const SX = GX - 185, tGeh = tAuf + 0.3, tK = tSa, kick = huegel(t, tK - 0.22, tK + 0.5, 0.16);
          if (t < tGeh) gehen(sanji, t, { x0: AT.tuer[0] - 40, x1: AT.tuer[0] + 330, t0: t0 - 0.4, t1: tGeh, seed: 8, y: Y }); else ruhe(sanji, t, { seed: 8, x: SX, y: Y });
          if (kick > 0) { pose(sanji, kick, 'tritt'); for (const X of SE) { const o = sanji.knochen['oberschenkel_' + X]; o.rotation.z = klemme(o.rotation.z, -1.86, 1.86); } }
          gefuehl(sanji, kick > 0.3 ? 'ernst' : 'laecheln');
          greifen(sanji, 'R', punktWelt(sanji, 'kopf', [-215, 70]), 1, { hand: 'offen', handWinkel: Math.PI }); sanji.zustand.arm.R = 'vor';
          const fl = t - tK, weg = fl > 0;
          ruhe(gast, t, { seed: 31, x: GX + (weg ? 900 * fl : 0), y: Y - 4 + (weg ? 620 * fl - 1000 * fl * fl : 0) });
          if (!weg) { sitzen(gast, Y + sitzHoehe(gast) - 4, 1, { haende: false }); greifen(gast, 'R', [GX - 110, Y + 0.42 * 1560 + 26 * Math.sin(t * 12)], 1, { hand: 'faust' }); gefuehl(gast, 'wut'); gast.zustand.mundAuf = 0.4 + 0.3 * Math.sin(t * 10); schauZu(gast, kopfPunkt(sanji), 1); }
          else { pose(gast, 1, 'ausholen'); gefuehl(gast, 'schreck'); gast.wurzel.rotation.z = -5 * fl; }
          aus(gast, fl < 1);
          fertig(sanji); fertig(gast);
          const hp = handPunkt(sanji, 'R'); tel.setze(hp[0], hp[1] + 14, 0, true, 0.95);
          K(b, t, [
            { t: t0, ...A([sanji], 1.4) },
            { t: tKoch - 0.1, ...P(sanji, 1.9, 0.6) },
            { t: tSa - 0.65, x: (SX + GX) / 2 + 30, y: Y + M * 960, zoom: 1.3 },
            { t: tK + 0.34, ...P(sanji, 1.75, 0.9) },
          ]);
          autoUt(b, [sanji, gast]); return;
        }
        // ---- Plattform: Don Kriegs Schulterkanonen feuern; Ruffys Faust zerschlägt die goldene Rüstung, Krieg stürzt ins Wasser
        pla.zeichne(t); nur(alle, krieg, ruf); koeche.zeichne(t);
        const ft = t - tHit, flug = Math.max(0, ft);
        ruhe(krieg, t, { seed: 20, x: KX + 520 * flug, y: PY + 380 * flug - 900 * flug * flug });
        if (ft < 0) { pose(krieg, 1, 'drohen'); gefuehl(krieg, 'lachen'); } else { pose(krieg, 1, 'getroffen'); gefuehl(krieg, 'schreck'); krieg.wurzel.rotation.z = -1.4 * ease(klemme(flug / 0.6)); }
        const RX = PL.plattform[0] - 120, duck = huegel(t, tRet + 0.2, tDon + 0.3, 0.2);
        ruhe(ruf, t, { seed: 5, x: RX + 70 * weich(t, tEin, tHit), y: PY }); gefuehl(ruf, t < tEin ? 'ernst' : 'wut');
        ruf.knochen.brust.rotation.z += 0.16 * duck; ruf.wurzel.position.y -= 30 * duck;
        const brust = punktWelt(krieg, 'brust', [0, 60]);
        const sl = schlag(ruf, t, tHit, { seite: 'L', ziel: [KX - 30, PY + 0.41 * 1250], dauer: 0.5, gummi: true });
        fertig(krieg); fertig(ruf);
        kug.forEach((k, i) => { const tk = tRet + 0.25 + i * 0.3, u = t - tk, s = punktWelt(krieg, i % 2 ? 'oberarm_L' : 'oberarm_R', [0, 110]);
          if (u > 0 && u < 0.9) k.setze(s[0] - 1100 * u, s[1] + 420 * u - 500 * u * u, 1, true);
          rauch[i].zeichne(t, tk, [s[0] - 30, s[1] + 20], { r: [-1, 0.5], weite: 180, dauer: 0.8 }); });
        gold.gruppe.position.set(KX - 20, PY + 0.41 * 1250, 0); gold.zeichne(t);
        stern.zeichne(t, tHit, [KX - 60, PY + 0.41 * 1250], 1.1, 0.3);
        platsch.zeichne(t, tHit + 0.6, [KX + 330, PY - 30], { r: [0, 1], weite: 260, dauer: 0.8, groesse: 1.2 });
        void brust; void sl;
        K(b, t, [
          { t: tRet - 0.02, ...A([krieg], 1.3) },
          { t: tRet + 0.75, x: (RX + KX) / 2 - 10, y: PY + 500, zoom: 0.85 },
          { t: tDon - 0.1, ...P(krieg, 1.7, 0.9) },
          { t: tEin + 0.14, ...A([ruf], 1.5) },
          { t: tHit - 0.2, x: (RX + KX) / 2 + 120, y: PY + 480, zoom: 1.15 },
          { t: tHit + 0.5, x: KX + 300, y: PY + 330, zoom: 1.2 },
        ]);
        autoUt(b, [krieg, ruf]);
      } };
    } },

  // ================================================================================================================ E07 (Satz 61)
  { id: 'E07', von: 61, bis: 61, ut: 'auto', stark: ['stiehlt', 'Schiff', 'verschwindet'], ein: { art: 'iris', punkt: [540, 800] },
    baue(b) {
      const t0 = satz(61).start, tSt = wt(61, 'stiehlt', 0.06) + 0.16, tVer = wt(61, 'verschwindet', 0.7), tEnd = satz(62).start;
      const ort = legeOrt(b, baueBaratie, { teil: 'plattform' }), PL = ort.anker, PY = PL.plattform[1] - 8, M = 0.4, PX = PL.plattform_rechts[0] + 130;
      const lamb = stelle(b, erstelleFlyingLamb, { x: PX + 420, y: PY + 40, massstab: 0.34, ebene: 27, zustand: { ansicht: 'seite' } });
      const namiS = figur(b, erstelleNami, { x: 0, y: 0, massstab: 0.22, ebene: 27.5, name: 'namiS', schatten: false });
      const zoro = figur(b, erstelleZoro, { x: PX - 440, y: PY + 8, massstab: M, ebene: 58, name: 'zoro' });
      const sanji = figur(b, erstelleSanji, { x: PX - 590, y: PY + 2, massstab: M, ebene: 59, name: 'sanji' });
      const lys = figur(b, erstelleLysop, { x: PX - 130, y: PY - 6, massstab: M, ebene: 61, name: 'lys' });
      const ruf = figur(b, erstelleRuffy17x, { x: PX - 280, y: PY - 14, massstab: M, ebene: 62, name: 'ruf' });
      const poller = gruppe(b, 56); poller.add(form(b.stil, [[-22, 0], [22, 0], [18, 90], [-18, 90]], 0x6a4a30, { kontur: 1 })); poller.add(form(b.stil, [[-28, 84], [28, 84], [28, 106], [-28, 106]], 0x8a6238, { kontur: 0.9, ordnung: 1 })); poller.position.set(PX, PY + 6, 0);
      const tauA = seil(b, 57, 8), tauB = seil(b, 28, 8), stern = trefferStern(b, 66);
      console.log('E07 lamb ' + JSON.stringify(lamb.punkte()) + ' anker ' + JSON.stringify(PL));
      return { zeichne(t) {
        ort.zeichne(t);
        const v = ease(anteil(t, tSt + 0.1, tEnd + 0.6)), s = mische(0.34, 0.13, v), lx = mische(PX + 640, PX + 900, v), ly = mische(PY + 40, PY + 250, v);
        lamb.wurzel.position.set(lx, ly, 0); groesse(lamb, s); lamb.zustand.wiegen = 1; lamb.aktualisiere();
        const heck = dingPunkt(lamb, 'heck'), deck = dingPunkt(lamb, 'deck');
        ruhe(namiS, t, { seed: 4, x: (heck[0] + deck[0]) / 2, y: deck[1] }); groesse(namiS, 0.24 * s / 0.34); gefuehl(namiS, 'ernst'); fertig(namiS);
        const pk = [PX, PY + 100], cut = t >= tSt, c = Math.max(0, t - tSt);
        if (!cut) { tauA.setze(haengt(pk, heck, 8, 14), 12); tauB.aus(); }
        else { const m = [mische(pk[0], heck[0], 0.5), mische(pk[1], heck[1], 0.5)];
          tauA.setze(haengt(pk, [pk[0] + 150 - 110 * klemme(c * 2.2), Math.max(PY + 14, m[1] - 700 * c * c)], 8, 30 + 60 * klemme(c * 3)), 8);
          tauB.setze(haengt(heck, [heck[0] - 170 * s / 0.34 * (1 - 0.5 * klemme(c * 2)), heck[1] - 120 * klemme(c * 2.5) * s / 0.34], 8, 26), 8 * s / 0.34); }
        stern.zeichne(t, tSt, [mische(pk[0], heck[0], 0.5), mische(pk[1], heck[1], 0.5)], 0.6, 0.25);
        const ziel = [lx, ly + 300 * s / 0.34], k = weich(t, tSt + 0.05, tSt + 0.45);
        for (const f of [zoro, sanji, lys, ruf]) ruhe(f, t, { seed: 5 + f.ebene });
        gefuehl(ruf, cut ? 'schreck' : 'froh'); zeigen(ruf, 'L', ziel, k * huegel(t, tSt, tEnd + 1, 0.3)); ruf.zustand.mundAuf = 0.8 * k;
        gefuehl(lys, cut ? 'schreck' : 'grinsen'); for (const X of SE) greifen(lys, X, punktWelt(lys, 'kopf', [sg(X) * 180, 300]), k, { hand: 'offen' }); lys.zustand.mundAuf = 0.9 * k;
        gefuehl(zoro, 'ernst'); pose(zoro, 1, 'verschraenkt'); gefuehl(sanji, cut ? 'schreck' : 'laecheln'); pose(sanji, 1 - k, 'taschen');
        for (const f of [zoro, sanji, lys, ruf]) { schauZu(f, ziel, 0.4 + 0.6 * k); wind(f, t, 0.5); fertig(f); }
        K(b, t, [
          { t: t0, x: PX + 150, y: PY + 170, zoom: 1.7 },
          { t: tSt + 0.42, x: PX + 110, y: PY + 520, zoom: 0.8, fahrt: [70, 20] },
          { t: tVer + 0.1, ...A([sanji, zoro, ruf, lys], 1.25) },
        ]);
        autoUt(b, [ruf, lys, zoro, sanji]);
      } };
    } },

  // ================================================================================================================ E08 (Sätze 62–63)
  { id: 'E08', von: 62, bis: 63, ut: 'auto', stark: ['Fischmensch', 'Arlong', 'Mutter', 'Karten', 'freizukaufen'], ein: { art: 'schub', richtung: 'links' },
    baue(b) {
      const t0 = satz(62).start, tDort = wt(62, 'Dort', 0.36) - 0.12, tSaege = wt(62, 'Sägenase', 0.68), tArl = wt(62, 'Arlong', 0.83), tMu = satz(63).start + 0.05, tSeit = wt(63, 'Seit', 0.3) - 0.1, tKar = wt(63, 'Karten', 0.56), tUm = wt(63, 'um', 0.75) - 0.35, tFrei = wt(63, 'freizukaufen', 0.86), tEnd = satz(64).start;
      const dorf = legeOrt(b, baueKokos, { teil: 'dorf' }), park = legeOrt(b, baueKokos, { teil: 'park' }), karten = legeOrt(b, baueKokos, { teil: 'karten', zeit: 'kerze' }), strasse = legeOrt(b, baueKokos, { teil: 'strasse' });
      const orte = [dorf, park, null, karten, strasse], BD = dorf.boden, BP = park.boden, M = 0.44, SX = park.anker.stuhl[0], TX = karten.anker.tisch[0], BS = strasse.boden, GK = strasse.anker.geldkiste;
      const nami = figur(b, erstelleNamiX, { x: 0, y: BD, massstab: M, ebene: 62, name: 'nami', fassung: 'arlong', tattoo: true });
      const namiT = figur(b, erstelleNamiX, { x: TX - 40, y: 60, massstab: M, ebene: 29, name: 'namiT', fassung: 'arlong', tattoo: true, schatten: false });
      const arl = figur(b, erstelleArlong, { x: SX, y: BP, massstab: 0.5, ebene: 60, name: 'arl' }), HW = Number(new URLSearchParams(location.search).get('hw') ?? -1.57);
      const arlT = figur(b, erstelleArlong, { x: TX - 300, y: 210, massstab: 0.4, ebene: 28, name: 'arlT', schatten: false });
      const fisch = [1, 3].map((nr, i) => figur(b, erstelleFischpirat, { x: SX + 520 + i * 330, y: BP - 6 + i * 12, massstab: 0.4, ebene: 56 + i, name: 'f' + i, nr }));
      const leute = hintergrundLeute(b, [{ name: 'dorf_b', x0: dorf.anker.strasse[0] + 420, y: BD + 14, massstab: 0.35, ebene: 50, steht: true, seed: 2 }, { name: 'dorf_a', x0: dorf.anker.strasse[0] + 700, y: BD + 22, massstab: 0.34, ebene: 49, steht: true, seed: 3 }]);
      const riss = schattenriss(b, 40), karte = seekarte(b, 31), scheine = geld(b, 64, 4, 5), laub = laubWischer(b, {}), kb8 = knieBeine(b, 61), alle = [nami, namiT, arl, arlT, ...fisch];
      const nM = masse(namiT), wechsel = [tDort, tMu, tSeit, tUm];
      console.log('E08 karten ' + JSON.stringify(karten.anker) + ' boden ' + karten.boden + ' park ' + JSON.stringify(park.anker) + ' ' + BP);
      return { zeichne(t) {
        const ph = t < tDort ? 0 : t < tMu ? 1 : t < tSeit ? 2 : t < tUm ? 3 : 4;
        orte.forEach((o, i) => { if (o) zeigeOrt(o, i === ph); }); if (orte[ph]) orte[ph].zeichne(t);
        leute.leute.forEach((l) => { l.fig.wurzel.visible = ph === 0; }); riss.gruppe.visible = ph === 2; karte.gruppe.visible = false;
        laub.zeichne(t, wechsel);
        if (ph === 0) {
          // ---- Kokos: Nami kommt ins Dorf zurück, die Leute sehen weg
          nur(alle, nami); leute.zeichne(t);
          const X = dorf.anker.strasse[0];
          gehen(nami, t, { x0: X - 420, x1: X + 40, t0: t0 - 0.4, t1: tDort + 0.3, seed: 6, y: BD - 12 }); gefuehl(nami, 'ernst'); nami.zustand.blick = [0.3, -0.4]; wind(nami, t, 0.5); fertig(nami);
          K(b, t, [{ t: t0, ...A([nami], 1.35) }, { t: wt(62, 'Dorf', 0.2) + 0.12, ...P(nami, 1.9, 0.6) }]);
          autoUt(b, [nami]); return;
        }
        if (ph === 1) {
          // ---- Arlong Park: der Fischmensch mit der Sägenase auf seinem Stuhl, seine Leute daneben
          nur(alle, arl, ...fisch);
          ruhe(arl, t, { seed: 71, x: SX, y: park.anker.stuhl[1] - 100 }); pose(arl, 1, 'sitzen_thron'); gefuehl(arl, t < tSaege ? 'hohn' : 'lachen'); if (t > tArl) arl.zustand.mundAuf = 0.5 + 0.35 * Math.sin(t * 13);
          arl.knochen.kopf.rotation.z += 0.05 * Math.sin(t * 2.4);
          fisch.forEach((f, i) => { ruhe(f, t, { seed: 72 + i }); gefuehl(f, 'lachen'); schauZu(f, kopfPunkt(arl), 0.8); if (t > tArl) for (const X of SE) greifen(f, X, punktWelt(f, 'kopf', [sg(X) * 190, 260 + 40 * Math.sin(t * 11 + i)]), weich(t, tArl, tArl + 0.3), { hand: 'faust' }); fertig(f); });
          fertig(arl);
          K(b, t, [{ t: tDort, ...A([arl], 1.2) }, { t: tSaege - 0.1, ...P(arl, 2.1, 0.5) }, { t: tArl - 0.08, x: SX + 330, y: BP + 520, zoom: 0.92 }]);
          autoUt(b, [arl]); return;
        }
        if (ph === 2) {
          // ---- Rückblende als Schattenriss im Abendrot: die Mutter stellt sich vor die Kinder, ein großer Schatten kommt (nichts wird gezeigt)
          nur(alle);
          riss.zeichne(t, tMu, 540, 300, 1, true);
          K(b, t, [{ t: tMu, x: 430, y: 720, zoom: 1.45, fahrt: [30, 0] }, { t: wt(63, 'Mutter', 0.1) + 0.5, x: 850, y: 775, zoom: 1.15, fahrt: [30, 0] }]);
          autoUt(b, []); return;
        }
        if (ph === 3) {
          // ---- Kartenzimmer bei Kerzenlicht: Nami sitzt am Tisch und zeichnet; Arlongs Hand liegt schwer auf ihrer Schulter
          nur(alle, namiT, arlT);
          const PY = 424, FY = 214;
          ruhe(namiT, t, { seed: 6, x: TX - 40, y: FY }); sitzen(namiT, FY + sitzHoehe(namiT) - 14, 1, { haende: false }); gefuehl(namiT, 'traurig'); namiT.knochen.kopf.rotation.z += 0.12; namiT.knochen.brust.rotation.z += 0.04;
          const kx = TX + 150, ky = PY + 118, kk = anteil(t, tSeit + 0.2, tUm);
          const tip = karte.zeichne(kx, ky, 0.42, kk, true);
          greifen(namiT, 'L', [tip[0] + 44, tip[1] + 40], 1, { hand: 'faust', handWinkel: 2.4 }); namiT.zustand.arm.L = 'vor';
          greifen(namiT, 'R', [TX - 150, PY + 26], 1, { hand: 'offen', handWinkel: Math.PI / 2 }); namiT.zustand.arm.R = 'vor'; schauZu(namiT, tip, 1);
          ruhe(arlT, t, { seed: 71, x: TX - 300, y: FY - 4 }); gefuehl(arlT, 'hohn');
          { const q = punktWelt(namiT, 'oberarm_R', [0, 0]); greifen(arlT, 'L', [q[0] - 34, q[1] + 16], 1, { hand: 'offen', handWinkel: HW }); }
          fertig(arlT); fertig(namiT);
          K(b, t, [{ t: tSeit, x: TX - 60, y: PY + 290, zoom: 1.3 }, { t: wt(63, 'zeichnet', 0.45) + 0.3, x: kx - 30, y: ky + 30, zoom: 2.2 }, { t: tKar + 0.1, x: TX + 30, y: PY + 330, zoom: 1.9 }]);
          autoUt(b, [namiT]); return;
        }
        // ---- unter dem Mandarinenbaum: Nami kniet an der Geldkiste, Schein um Schein, Münze um Münze
        nur(alle, nami);
        const NX = GK[0] - 200;
        ruhe(nami, t, { seed: 6, x: NX, y: BS - 44 }); pose(nami, 1, 'knien_weinen'); gefuehl(nami, 'ernst'); nami.knochen.kopf.rotation.z = -0.1; schauZu(nami, [GK[0], GK[1] + 90], 1);
        const takt = 0.42, u = ((t - tUm) / takt) % 1, vor = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
        const hand = [mische(NX + 135, GK[0] - 50, vor), BS + mische(255, 215, vor)];
        greifen(nami, 'L', hand, 1, { hand: 'faust' }); nami.zustand.arm.L = 'vor'; 
        fertig(nami);
        scheine.zeichne(t, tUm + 0.1, [GK[0] - 80, BS + 270], [GK[0], GK[1] + 70], { takt: 0.2, dauer: 0.6, gr: 0.75 });
        kb8.setze(['L', 'R'].map((X) => punktWelt(nami, 'unterschenkel_' + X, [0, 0])), M / 0.46, true);
        K(b, t, [{ t: tUm, x: NX + 90, y: BS + 330, zoom: 1.3 }, { t: tUm + 0.7, x: GK[0] - 40, y: GK[1] + 150, zoom: 1.9 }]);
        autoUt(b, [nami]);
      } };
    } },

  // ================================================================================================================ E09 (Sätze 64–65)
  { id: 'E09', von: 64, bis: 65, ut: 'auto', stark: ['Messer', 'Schulter', 'Hand', 'hilf'], ein: { art: 'zoomPunkt', punkt: [540, 900] },
    baue(b) {
      const t0 = satz(64).start, tMes = wt(64, 'Messer', 0.18), tZei = wt(64, 'Zeichen', 0.33), tSch = wt(64, 'Schulter', 0.52), tDu = wt(64, 'Du', 0.72), tHand = wt(64, 'Hand', 0.87), tN = satz(65).start, tHilf = wt(65, 'hilf', 0.45), tEnd = satz(66).start;
      const ort = legeOrt(b, baueKokos, { teil: 'strasse' }), BO = ort.boden, M = 0.46, NX = ort.anker.mitte[0] - 140, Y = BO - 130, tHalt = tDu + 0.12;
      const nami = figur(b, erstelleNamiX, { x: NX, y: Y, massstab: M, ebene: 60, name: 'nami', fassung: 'arlong', tattoo: true });
      const ruf = figur(b, erstelleRuffy17x, { x: NX - 600, y: Y + 10, massstab: M, ebene: 63, name: 'ruf' });
      const messer = ding(b, erstelleMesser, { massstab: M * 0.5, ebene: 61 }), tr = traenenTropfen(b, nami), staub = wolke(b, 59, 5, 0xe8dcc0), kb = knieBeine(b, 59.5);
      return { zeichne(t) {
        ort.zeichne(t);
        // Nami kniet; das Messer hebt sich über die Schulter und stößt herab – nur angedeutet, ohne Wunde. Ruffys Hand fängt das Handgelenk.
        ruhe(nami, t, { seed: 6, x: NX, y: Y }); pose(nami, 1, 'knien_weinen'); if (t >= tN - 0.05) sprechen(nami, t, zitat(65).woerter, {});
        const frei = t < tHalt, lass = weich(t, tHilf - 0.1, tHilf + 0.3);
        const ph = (t - t0) * Math.max(1, Math.round((tHalt - t0) * 2)) / (tHalt - t0), hub = frei ? 0.5 + 0.5 * Math.cos(ph * Math.PI * 2) : 1;   // 1 = oben; bei tHalt genau oben (kein Sprung)
        greifen(nami, 'L', punktWelt(nami, 'oberarm_L', [-70, -235]), 1, { hand: 'faust' }); nami.zustand.arm.L = 'vor';
        const sch = punktWelt(nami, 'oberarm_L', [0, -20]), tat = mix2(punktWelt(nami, 'oberarm_L', [0, 0]), punktWelt(nami, 'unterarm_L', [0, 0]), 0.3);   // tat = Zeichen (Tattoo) am linken Oberarm
        const oben = [sch[0] - 275, sch[1] + 140], unten = [tat[0] - 64, tat[1] - 60], ueber = [sch[0] - 250, sch[1] - 40];
        const hk = frei ? ease(hub) : 1, hp = mix2(mix2(unten, ueber, hk), mix2(ueber, oben, hk), hk);   // Stich: die Messerhand fährt quer vor der Brust (unter dem Kinn) bis ans Zeichen an der Schulter
        { const sR = punktWelt(nami, 'oberarm_R', [0, 0]), rMin = Math.hypot(unten[0] - sR[0], unten[1] - sR[1]) * 1.04, d = Math.hypot(hp[0] - sR[0], hp[1] - sR[1]);   // nie näher an der eigenen Schulter als am Stichende (Ellbogen bleibt in der Gelenkgrenze)
          if (d < rMin && d > 1) { hp[0] = sR[0] + (hp[0] - sR[0]) * rMin / d; hp[1] = sR[1] + (hp[1] - sR[1]) * rMin / d; } }
        if (lass < 1) { greifen(nami, 'R', hp, 1 - lass, { hand: 'faust', handWinkel: -0.5, knick: -1 }); nami.zustand.hand.R = 'faust'; nami.zustand.arm.R = 'vor'; }
        gefuehl(nami, t < tN - 0.4 ? 'wut' : 'weinen'); weinen(nami, t, weich(t, tZei, tSch));
        nami.knochen.kopf.rotation.z += frei ? 0.08 : -0.1 * weich(t, tN - 0.5, tN); nami.knochen.brust.rotation.z += frei ? -0.05 * (1 - hub) : 0;
        
        // Ruffy kommt von hinten, bleibt dicht hinter ihr stehen und hält ihre Hand fest
        const RX = NX - 440;
        const tNah = tHilf + 0.3;                                                                               // nach dem Fallen des Messers tritt er einen Schritt an sie heran (Anschluss E10)
        if (t < tHalt - 0.1) gehen(ruf, t, { x0: RX - 400, x1: RX, t0: tZei - 0.2, t1: tHalt - 0.1, seed: 5, y: Y - 34 }); else if (t > tNah) gehen(ruf, t, { x0: RX, x1: NX - 330, t0: tNah, t1: tEnd - 0.08, seed: 5, y: Y - 34 }); else ruhe(ruf, t, { seed: 5, x: RX, y: Y - 34 });
        aus(ruf, t > tZei - 0.25); gefuehl(ruf, 'ernst'); ruf.zustand.blick = [0.5, -0.5];
        const gk = weich(t, tHalt - 0.14, tHalt) * (1 - lass);
        if (gk > 0) { const gel = mix2(handPunkt(nami, 'R'), punktWelt(nami, 'unterarm_R', [0, 0]), 0.3); greifen(ruf, 'L', gel, gk, { hand: 'faust', handWinkel: 0.9 }); ruf.zustand.arm.L = 'vor'; }   // seine Faust umschließt ihr Handgelenk
        fertig(nami); fertig(ruf);
        kb.setze(['L', 'R'].map((X) => punktWelt(nami, 'unterschenkel_' + X, [0, 0])), M / 0.46, true);
        // Messer in Namis Faust (Klinge zeigt zur Schulter); fällt bei „hilf mir“ in den Staub
        const hw = handPunkt(nami, 'R'), fall = Math.max(0, t - (tHilf - 0.05)), liegt = BO - 4;
        if (fall <= 0) { messer.halter.position.set(hw[0] + 6, hw[1] - 6, 0); messer.halter.rotation.z = mische(0.75, -0.95, hk); }
        else { const y = Math.max(liegt, hw[1] - 900 * fall * fall); messer.halter.position.set(oben[0] + 10 + 60 * Math.min(fall, 0.5), y, 0); messer.halter.rotation.z = y > liegt ? -0.95 - fall * 7 : 0.06; }
        staub.zeichne(t, tHilf + 0.42, [oben[0] + 40, BO + 8], { dauer: 0.7, radius: 90, hoch: 30, groesse: 0.6 });
        tr.zeichne(t, weich(t, tSch, tDu));
        const kopf = kopfPunkt(nami);
        K(b, t, [
          { t: t0, ...A([nami], 1.7) },
          { t: tMes - 0.1, x: sch[0] - 50, y: sch[1] - 60, zoom: 2.2 },                                          // Schulter und Zeichen über dem Untertitel-Band
          { t: tSch - 0.3, ...A([ruf, nami], 1.15) },
          { t: tDu - 0.05, x: NX - 190, y: Y + 380, zoom: 1.45 },                                             // beide ganz im Bild (Kopf bis Hüfte), die haltende Hand in der Mitte
          { t: tHand + 0.45, x: kopf[0], y: kopf[1] - 50, zoom: 2.0 },
          { t: tN - 0.25, ...A([ruf, nami], 1.2) },
          { t: tHilf - 0.2, x: kopf[0], y: kopf[1] - 60, zoom: 1.9 },
          { t: tHilf + 0.75, ...A([ruf, nami], 1.25) },
        ]);
        autoUt(b, [nami, ruf]);
      } };
    } },

  // ================================================================================================================ E10 (Sätze 66–67)
  { id: 'E10', von: 66, bis: 67, ut: 'auto', stark: ['Strohhut', 'Kopf'], ein: { art: 'blinzeln' },
    baue(b) {
      const t0 = satz(66).start, tSetzt = wt(66, 'setzt', 0.12), tStroh = wt(66, 'Strohhut', 0.44), tKopf = wt(66, 'Kopf', 0.88), tR = satz(67).start, tRE = satz(67).ende, tEnd = satz(68).start;
      const ort = legeOrt(b, baueKokos, { teil: 'strasse' }), BO = ort.boden, M = 0.46, NX = ort.anker.mitte[0] - 140, Y = BO - 130, RX = NX - 330, WX = NX + 1330;
      const nami = figur(b, erstelleNamiX, { x: NX, y: Y, massstab: M, ebene: 60, name: 'nami', fassung: 'arlong', tattoo: true });
      const ruf = figur(b, erstelleRuffy17x, { x: RX, y: Y - 34, massstab: M, ebene: 63, name: 'ruf' });
      const zoro = figur(b, erstelleZoro, { x: WX - 330, y: Y + 30, massstab: 0.43, ebene: 56, name: 'zoro' });
      const sanji = figur(b, erstelleSanji, { x: WX - 620, y: Y + 22, massstab: 0.43, ebene: 55, name: 'sanji' });
      const lys = figur(b, erstelleLysop, { x: WX - 60, y: Y + 26, massstab: 0.43, ebene: 57, name: 'lys' });
      const kz = sitzKiste(b, { x: WX - 330, boden: Y + 40, breite: 150, hoehe: sitzHoehe(zoro) - 12, farbe: 0x9a8a78, ebene: 50 }), kl = sitzKiste(b, { x: WX - 60, boden: Y + 36, breite: 140, hoehe: sitzHoehe(lys) - 12, farbe: 0xa07a50, ebene: 50 });
      const hh = hutHand(b, ruf, nami, { seite: 'L', variante: 'genaeht', hutMass: 1.0, ebene: 64 }), kb = knieBeine(b, 59.5), tr = traenenTropfen(b, nami), tA = tSetzt - 0.25, tB = tKopf - 0.1;
      const tLos = tKopf + 0.75, tSteh = tR - 0.15, GX = NX + 330, tAuf = tRE + 0.25;
      return { zeichne(t) {
        ort.zeichne(t);
        const k = anteil(t, tA, tB), sitzt = t >= tB;
        ruhe(nami, t, { seed: 6, x: NX, y: Y }); pose(nami, 1, 'knien_weinen'); gefuehl(nami, 'weinen'); weinen(nami, t, sitzt ? 0.45 : 1);
        if (sitzt) { nami.zustand.hut = true; nami.zustand.hutWinkel = 0.04; nami.zustand.hutHoch = 58; const hk = weich(t, tB + 0.1, tB + 0.55); greifen(nami, 'L', punktWelt(nami, 'kopf', [205, masse(nami).kopfH * 0.5]), hk, { hand: 'faust' }); if (hk > 0.5) nami.zustand.arm.L = 'vor'; nami.knochen.kopf.rotation.z += 0.1 * hk; }
        // Ruffy: nimmt den Hut ab, setzt ihn ihr auf, geht ohne Hut los, bleibt stehen und brüllt in den Himmel
        const geht = t >= tLos && t < tSteh;
        if (t < tLos) ruhe(ruf, t, { seed: 5, x: RX, y: Y - 34 }); else if (geht) gehen(ruf, t, { x0: RX, x1: GX, t0: tLos, t1: tSteh, seed: 5, y: Y - 34 }); else ruhe(ruf, t, { seed: 5, x: GX, y: Y - 34 });
        ruf.zustand.hut = t < tA; gefuehl(ruf, t < tLos ? 'ernst' : t < tSteh ? 'wut' : 'schrei');
        if (t < tLos) schauZu(ruf, kopfPunkt(nami), 0.8);
        const schrei = weich(t, tSteh, tSteh + 0.25) * (1 - weich(t, tAuf + 0.3, tAuf + 0.8));
        if (t >= tR - 0.05 && t < tRE + 0.1) sprechen(ruf, t, zitat(67).woerter, {});
        if (schrei > 0) { for (const X of SE) greifen(ruf, X, [GX + sg(X) * 250, Y + M * 1900 + 12 * Math.sin(t * 22 + sg(X))], schrei, { hand: 'faust' }); ruf.knochen.kopf.rotation.z += 0; ruf.knochen.brust.rotation.z += 0.02 * Math.sin(t * 20) * schrei; ruf.zustand.blick = [0, 0.8]; }
        if (t >= tR && t < tRE) ruf.zustand.mundAuf = Math.max(ruf.zustand.mundAuf || 0, 0.75);
        hh.hut.halter.visible = t >= tA && !sitzt;
        if (t >= tA && !sitzt) hh.zeichne(k);
        // Die drei warten am Wegrand – jeder auf seine Art; nach dem Schrei stehen sie auf
        const auf = weich(t, tAuf, tAuf + 0.5);
        ruhe(zoro, t, { seed: 9, x: WX - 330, y: Y + 30 }); pose(zoro, 1, 'verschraenkt'); sitzen(zoro, Y + 30 + sitzHoehe(zoro) - 2, 1 - auf, { haende: false }); gefuehl(zoro, auf > 0.5 ? 'grinsen' : 'ernst');
        ruhe(sanji, t, { seed: 8, x: WX - 620, y: Y + 22 }); pose(sanji, 1, 'taschen'); sanji.knochen.brust.rotation.z += -0.07 * (1 - auf); gefuehl(sanji, 'ernst');
        ruhe(lys, t, { seed: 7, x: WX - 60, y: Y + 26 }); sitzen(lys, Y + 26 + sitzHoehe(lys) - 2, 1 - auf, { haende: 'knie' }); gefuehl(lys, auf > 0.5 ? 'grinsen' : 'angst');
        for (const f of [zoro, sanji, lys]) { schauZu(f, kopfPunkt(ruf), 0.7); wind(f, t, 0.4); }
        fertig(nami); fertig(ruf); fertig(zoro); fertig(sanji); fertig(lys);
        kb.setze(['L', 'R'].map((X) => punktWelt(nami, 'unterschenkel_' + X, [0, 0])), M / 0.46, true);
        tr.zeichne(t, 1);
        const kopf = kopfPunkt(nami);
        K(b, t, [
          { t: t0, ...A([ruf, nami], 1.2) },
          { t: tStroh - 0.2, x: kopf[0] - 40, y: kopf[1] + 40, zoom: 1.9 },
          { t: tKopf + 0.2, x: kopf[0], y: kopf[1] - 30, zoom: 1.9 },
          { t: tLos + 0.1, ...A([ruf], 1.4) },
          { t: tLos + 0.95, x: WX - 340, y: Y + 400, zoom: 1.12, fahrt: [-40, 0] },
          { t: tSteh - 0.05, x: GX, y: Y + M * 1250, zoom: 1.45 },
          { t: tR + 0.8, x: GX, y: Y + M * 1500, zoom: 2.0 },
          { t: tAuf - 0.05, x: WX - 340, y: Y + 400, zoom: 1.12 },
          { t: tAuf + 0.95, ...A([nami, ruf], 1.3) },
        ]);
        autoUt(b, [nami, ruf, zoro, sanji, lys]);
      } };
    } },

  // ================================================================================================================ E11 (Satz 68)
  { id: 'E11', von: 68, bis: 68, ut: 'auto', stark: ['Turm', 'Stockwerk'], ein: { art: 'klinge', punkt: [540, 960] },
    baue(b) {
      const t0 = satz(68).start, tReisst = wt(68, 'reißt', 0.12), tTurm = wt(68, 'Turm', 0.39), tSt1 = wt(68, 'Stockwerk', 0.72), tSt2 = wt(68, 'Stockwerk', 0.87, 2), tEnd = satz(69).start;
      const es = [tSt1, tSt1 + 0.42, tSt1 + 0.84];
      const ort = legeOrt(b, baueKokos, { teil: 'turm', einsturz: es }), BO = ort.boden, TX = ort.anker.turm[0], M = 0.44, RX = TX - 620, Y = BO - 16, TOP = 400 + 3 * 380;
      const ruf = figur(b, erstelleRuffy17x, { x: RX, y: Y, massstab: M, ebene: 62, name: 'ruf', hut: false });
      const bein = gummiBein(b, 64), bl = [0, 1, 2].map((i) => blaetter(b, 66, 12, 3 + i)), stern = [0, 1, 2].map(() => trefferStern(b, 67)), staub = wolke(b, 65, 12, 0xd8d0c0);
      const brock = es.map((te, i) => brocken(b, { n: 12, t0: te, x: TX, y: 400 + (2 - i) * 380 + 200, breite: 620, hoch: 520, farbe: [0xb8b0a4, 0x8a8478, 0xd8d0c0], groesse: 22, seed: 5 + i, boden: BO + 6, ebene: 66 }));
      const rM = masse(ruf);
      void tSt2;
      return { zeichne(t) {
        ort.zeichne(t);
        ruhe(ruf, t, { seed: 5, x: RX, y: Y }); gefuehl(ruf, t < tSt1 - 0.3 ? 'wut' : 'schrei'); ruf.zustand.hut = false; ruf.zustand.mundAuf = t < tSt1 - 0.3 ? 0.12 : 0.85;
        // das rechte Bein schießt weit über den Turm hinaus und kracht als Axt herab – Stockwerk für Stockwerk
        const hoch = ease(anteil(t, tReisst - 0.1, tTurm + 0.25)), ab = anteil(t, tSt1 - 0.4, tSt1 + 0.9), abE = ab * ab * (3 - 2 * ab), an = hoch > 0.02 && t < tSt1 + 1.15;
        const hf = zuWelt(ruf, [rM.hueft.L[0], rM.hueft.L[1]]);
        const oben = [TX - 40, TOP + 620], unten = [TX - 60, BO + 150], rein = weich(t, tSt1 + 0.95, tSt1 + 1.15);
        let fuss = mix2([hf[0] + 90, hf[1] - 40], oben, hoch); if (ab > 0) fuss = mix2(oben, unten, abE); if (rein > 0) fuss = mix2(fuss, [hf[0] + 60, Y + 20], rein);
        ruf.knochen.brust.rotation.z += 0.2 * hoch * (1 - abE) - 0.1 * abE - 0.1 * (1 - hoch); ruf.wurzel.position.y -= 26 * huegel(t, t0 + 0.05, tReisst + 0.1, 0.18); for (const X of SE) greifen(ruf, X, [RX - sg(X) * 130 - 40, Y + M * 1180], hoch, { hand: 'faust' });
        if (an) setzeBein(ruf, 'L', [rM.hueft.L[0] + 40, rM.hueft.L[1] - 60], [rM.hueft.L[0] + 20, rM.hueft.L[1] - 150]);
        fertig(ruf);
        bein.setze(hf, fuss, { breite: 46 * M / 0.44, an, s: M / 0.44, fussS: 1 + 1.5 * hoch * (1 - rein) });
        // Karten und Federn wirbeln aus den Fenstern, Trümmer und Staub
        bl.forEach((o, i) => o.zeichne(t, i === 0 ? tTurm + 0.25 : es[i - 1] + 0.05, [TX + (i - 1) * 60, 400 + (2 - i) * 380 + 220], { weite: 620, hoch: 420, dauer: 1.7, richtung: i % 2 ? 1 : -1, groesse: 1.2 }));
        brock.forEach((o) => o.zeichne(t));
        es.forEach((te, i) => stern[i].zeichne(t, te, [TX - 60, 400 + (3 - i) * 380 - 40], 1.6, 0.26));
        staub.zeichne(t, es[2] + 0.1, [TX, BO + 30], { dauer: 1.4, radius: 520, hoch: 200, groesse: 2.2 });
        K(b, t, [
          { t: t0, ...A([ruf], 1.5) },                                                                        // Ausholen, groß
          { t: tReisst + 0.3, x: TX - 250, y: BO + 760, zoom: 0.62, fahrt: [0, 110] },                         // Totale: das Bein schießt über den Turm (kurz)
          { t: tReisst + 0.78, x: RX + 70, y: Y + M * 1180, zoom: 1.55 },                                        // Ruffy groß: entschlossenes Gesicht, Hosenbein und gedehntes Bein
          { t: tSt1 - 0.26, x: TX - 40, y: TOP + 330, zoom: 1.25, fahrt: [0, -90] },                           // der Fuß kracht groß aufs Dach
          { t: tSt1 + 0.3, x: TX - 310, y: BO + 690, zoom: 1.32 },                                              // Ruffy vorn, der Turm bricht Stockwerk für Stockwerk
          { t: es[2] + 0.12, x: TX - 430, y: BO + 470, zoom: 1.5 },                                            // Ruffy groß vor Staub und Trümmern
        ]);
        autoUt(b, [ruf]);
      } };
    } },
];
