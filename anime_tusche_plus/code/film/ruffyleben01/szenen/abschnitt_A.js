// abschnitt_A.js – Abschnitt A (Sätze 1–11): Deck der Red Force im Hafen von Fuschia (BAUPLAN A01–A05).
// A01 Startbild = Loop-Bild (hilf_faeden.startbild) → Stich → Piratenschiff weit → Deck schreit auf · A02 Ruffy „Seht ihr?“, Shanks brüllt, Tuch
// A03 Shanks (rotes Haar, drei Narben) · A04 Hafen weit (Abend) · A04b Deck am Abend (Lachen, Anstoßen, Haare wuscheln) · A05 Ankertau, Größenvergleich, Messer im Deck.
// Alles hängt nur von t ab; Wörter über wort(n,'…'), nie feste Sekunden.
import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';
import { erstelleShanks } from '/flach2d/figur_shanks_plus.js';
import { erstelleShanksCrew } from '/flach2d/figur_shankscrew_plus.js';
import { erstelleBierkrug, erstelleMesser } from '/flach2d/dinge_plus.js';
import { baue as baueRedforce } from '../orte/redforce_deck.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, zitat, weich, mische, huegel, zufall } from '../motor/zeit.js';
import { form } from '../motor/effekte2d.js';
import { ruhe, gehen, rennen, sitzen, knien, sprechen, schauZu, greifen, zeigen, halten, gefuehl, erschrecken, mitGewicht, fertig, kopfPunkt, handPunkt, punktWelt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, autoUt, traenenTropfen, setzeEbene } from './hilf_plus.js';
import { startbild, ding } from './hilf_faeden.js';
import { zeigeOrt, zeig, tuchDing, blinker, kam, messerImGurt } from './hilf_AB.js';

const M45 = 0.45;                                               // Film-Maßstab für Kind und Männer (echte Größenverhältnisse: Kind 1,15 m, Männer 1,8–2,4 m)
const MS = 0.42;                                                // Shanks

/** Crew-Mitglied nr (0 Ben, 1 Lou, 2 Yasopp, 3–5 weitere). */
const crewFig = (b, nr, x, y, ebene = 60, m = 0.4) => figur(b, erstelleShanksCrew, { nr, x, y, massstab: m, ebene, name: 'crew' + nr });
const pose = (fig, k, name) => mitGewicht(fig, k, () => fig.pose(name));
const kl = (x) => Math.min(1, Math.max(0, x));
/** Kopf schütteln (Z.dreh pendelt), k = Stärke 0…1. Nach der Grundhaltung aufrufen. */
const schuetteln = (fig, t, t0, k = 1, tempo = 9) => { fig.zustand.dreh = 0.34 * k * Math.sin((t - t0) * tempo); };
/** Wange des Kindes (Bild rechts = linkes Auge des Kindes) in Weltkoordinaten. */
const wange = (kind) => { const M = masse(kind); return punktWelt(kind, 'kopf', [92, M.kopfH * 0.38]); };

/** Ein paar Bierspritzer ab t0 aus Punkt p (Richtung d = ±1). */
function spritzer(b, ebene, n = 7) {
  const g = gruppe(b, ebene), ts = [];
  for (let i = 0; i < n; i++) { const o = form(b.stil, ellipse(0, 0, 7, 10, 0, 10), 0xe8b840, { kontur: 0.4, ordnung: i }); g.add(o); ts.push(o); }
  return { gruppe: g, zeichne(t, t0, p, d = 1, dauer = 0.8) {
    const u = t - t0;
    ts.forEach((o, i) => {
      const v = u - i * 0.02, an = u > 0 && v > 0 && v < dauer;
      o.visible = an; if (!an) return;
      const vx = d * (180 + 120 * zufall(i, 1)), vy = 260 + 200 * zufall(i, 2);
      o.position.set(p[0] + vx * v, p[1] + vy * v - 1500 * v * v, 0); o.scale.setScalar(0.8 + 0.5 * zufall(i, 3));
    });
  } };
}

export const szenen = [
  // ================================================================================================================ A01 (Sätze 1–2)
  // Startbild (Loop-Bild) → Gesicht → der Ruck: die Faust mit dem Messer schnellt an die Wange → Cut-in Faust/Messer, ein Tropfen → Messer gesenkt, Hand aufs linke Auge
  // → Bug weit → Schiff im Hafen (1,5 s) → Deck: alle schreien auf
  { id: 'A01', von: 1, bis: 2, ut: 'auto', stark: ['rammst', 'Messer', 'linke', 'schreien'],
    baue(b) {
      const sb = startbild(b), junge0 = sb.junge, messer0 = sb.messer;
      const messerV = ding(b, erstelleMesser, { massstab: 0.62 * 0.8, ebene: 62 });               // dasselbe Messer, vor der Figur (ab dem Stich)
      const hafen = legeOrt(b, baueRedforce, { teil: 'aussen', zeit: 'tag' });                // Schiff ganz von der Seite im Hafen
      const deck = legeOrt(b, baueRedforce, { teil: 'deck', zeit: 'tag' }), BO = deck.boden;
      zeigeOrt(hafen, false); zeigeOrt(deck, false);
      const winzig = figur(b, erstelleRuffyKind, { x: 0, y: 0, massstab: 0.14, ebene: 61, name: 'winzig', hut: false });
      const kind = figur(b, erstelleRuffyKind, { x: 540, y: BO - 250, massstab: 0.58, ebene: 66, name: 'kind', hut: false, narbe: false });
      const messerD = ding(b, erstelleMesser, { massstab: 0.58 * 0.8, ebene: 67 });
      const shanks = figur(b, erstelleShanks, { x: 330, y: BO - 20, massstab: 0.4, ebene: 62, name: 'shanks' });
      const ben = crewFig(b, 0, 40, BO - 10, 60), lou = crewFig(b, 1, 800, BO + 80, 56, 0.3), yas = crewFig(b, 2, 960, BO + 40, 57, 0.36);
      const c3 = crewFig(b, 3, 180, BO - 70, 64), c4 = crewFig(b, 4, 640, BO + 60, 56, 0.33);
      const spuck = spritzer(b, 67);
      const trG = gruppe(b, 63), tr = form(b.stil, ellipse(0, 0, 6, 9, 0, 10), 0xa8282c, { kontur: 0.3 }); trG.add(tr);
      const t1 = satz(1).start, tRamm = wort(1, 'rammst'), tMess = wort(1, 'Messer'), tLinke = wort(1, 'linke'), t2 = satz(2).start, tSchiff = wort(2, 'Piratenschiff'), tSchreien = wort(2, 'schreien');
      const tF = Math.max(0.7, tRamm - 1.2), tSt = tRamm - 0.3, tHafen = tSchiff - 0.3, tDeck = tHafen + 1.5;
      return { zeichne(t) {
        const bug = t < tHafen, imDeck = t >= tDeck, imHafen = !bug && !imDeck;
        zeigeOrt(sb.ort, bug); zeigeOrt(hafen, imHafen); zeigeOrt(deck, imDeck);
        winzig.wurzel.visible = imHafen; junge0.wurzel.visible = bug; if (junge0.schatten) junge0.schatten.visible = bug;
        for (const f of [kind, shanks, ben, lou, yas, c3, c4]) { f.wurzel.visible = imDeck; if (f.schatten) f.schatten.visible = imDeck; }
        if (winzig.schatten) winzig.schatten.visible = imHafen;
        tr.visible = false;
        // ------------------------------------------------------------ Satz 1: Startbild (Bug), Gesicht, Stich (kein Blut im Gesicht, keine Wunde)
        if (bug) {
          const dip = 1 - 0.16 * Math.sin(Math.PI * kl((t - (tRamm - 0.75)) / 0.5));
          sb.zeichne(t - t1, { arm: t < tSt ? dip : mische(dip, 0.5, weich(t, tRamm - 0.14, tRamm - 0.04)) });
          const wp = wange(junge0);
          if (t >= tSt) {
            const jab = weich(t, tRamm - 0.1, tRamm + 0.05), senk = weich(t, tLinke - 0.35, tLinke - 0.05), aug = weich(t, tLinke - 0.25, tLinke + 0.05);
            const sch = punktWelt(junge0, 'oberarm_R', [0, 0]), zG = [wp[0] - 70, wp[1] - 80], zU = [sch[0] - 70, sch[1] - 250];
            if (jab > 0) { greifen(junge0, 'R', [mische(zG[0], zU[0], senk), mische(zG[1], zU[1], senk)], jab, { hand: 'faust' }); if (senk < 0.5) junge0.zustand.arm.R = 'vor'; }
            if (aug > 0) { greifen(junge0, 'L', [wp[0] + 6, wp[1] + 8], aug, { hand: 'offen' }); junge0.zustand.arm.L = 'vor'; }
            const zuck = t > tRamm ? Math.exp(-(t - tRamm) * 3.5) : 0;
            junge0.knochen.kopf.rotation.z += 0.13 * zuck; junge0.knochen.brust.rotation.z += 0.05 * zuck;
            gefuehl(junge0, t < tRamm ? 'trotzig' : t < tLinke - 0.25 ? 'schreck' : 'trotzig');
            halten(junge0, 'R', messerV.halter, { winkel: -Math.PI / 2 });
            fertig(junge0);
            tr.visible = false;                                                                              // kein Blut am Kind (Naht-Prüfung)
          }
          messer0.halter.visible = t < tSt; messerV.halter.visible = t >= tSt; messerD.halter.visible = false;
          kam(b, t, [
            { t: -1, x: sb.kam.x, y: sb.kam.y, zoom: sb.kam.zoom, ruhig: true, g: 1 },
            { t: tF, punch: junge0, zoom: 1.9, ruhig: true },                                      // Cut-in: entschlossenes Gesicht
            { t: tSt, punch: junge0, zoom: 1.45, tiefer: 0.8, ruhig: true },                      // der Ruck: Faust mit Messer schnellt an die Wange
            { t: tMess - 0.12, punch: [wp[0] - 45, wp[1] - 45], zoom: 2.4, ruhig: true },         // PI: Faust, Messer, ein Tropfen
            { t: tLinke - 0.2, punch: junge0, zoom: 1.6, tiefer: 0.7, ruhig: true },              // Messer gesenkt, Hand auf dem linken Auge
            { t: t2, x: sb.kam.x, y: sb.kam.y, zoom: sb.kam.zoom, ruhig: true, g: 1 },            // weit: er steht am Bug
          ]);
          if (t < tF) b.schaue(sb.kam.x, sb.kam.y, sb.kam.zoom, 0);                           // Startbild exakt (gleich P04)
          autoUt(b, [junge0]);
          return;
        }
        messer0.halter.visible = false; messerV.halter.visible = false; messerD.halter.visible = imDeck;
        // ------------------------------------------------------------ Satz 2a: Schiff weit von der Seite (1,5 s), kleiner Junge am Bug
        if (imHafen) {
          hafen.zeichne(t);
          const A = hafen.anker.schiff_bug ?? [900, 560];
          ruhe(winzig, t, { seed: 3, x: A[0] - 40, y: A[1] }); gefuehl(winzig, 'trotzig'); fertig(winzig);
          kam(b, t, [{ t: tHafen, x: A[0] - 330, y: 1150, zoom: 1.1, fahrt: [150, -20], ruhig: true, g: 1 }]);
          autoUt(b, [winzig]);
          return;
        }
        // ------------------------------------------------------------ Satz 2b: Deck, alle Männer schreien auf; der Junge vorn: Hand auf dem Auge, Messer in der Faust
        deck.zeichne(t);
        const aus = weich(t, tSchreien - 0.05, tSchreien + 0.2), schr = aus > 0.3;
        ruhe(kind, t, { seed: 3, x: 540, y: BO - 250 }); gefuehl(kind, 'trotzig');
        const wk = wange(kind); greifen(kind, 'L', [wk[0] + 6, wk[1] + 8], 1, { hand: 'offen' }); kind.zustand.arm.L = 'vor';
        halten(kind, 'R', messerD.halter, { winkel: 0.2 }); fertig(kind);
        const hop = 70 * Math.sin(Math.PI * kl((t - tSchreien) / 0.5));
        ruhe(shanks, t, { seed: 7, x: 330, y: BO - 20 + hop }); gefuehl(shanks, schr ? 'schreck' : 'froh'); schauZu(shanks, kopfPunkt(kind), 0.6);
        for (const [f, x, y, s] of [[ben, 40, BO - 10, 1], [lou, 800, BO + 80, 2], [yas, 960, BO + 40, 3], [c3, 180, BO - 70, 4], [c4, 640, BO + 60, 5]]) {
          ruhe(f, t, { seed: s, x, y }); pose(f, f === c4 ? aus * 0.7 : aus, 'aufschreien'); gefuehl(f, schr ? 'schreck' : 'lachen'); schauZu(f, kopfPunkt(kind), 0.5);
        }
        spuck.zeichne(t, tSchreien + 0.1, punktWelt(c3, 'kopf', [20, 40]), 1);
        fertig(shanks); fertig(ben); fertig(lou); fertig(yas); fertig(c3); fertig(c4);
        kam(b, t, [
          { t: tDeck, x: 520, y: 760, zoom: 1.0, ruhig: true },                                     // Deck: die Crew dreht sich zu ihm
          { t: tSchreien - 0.12, punch: shanks, zoom: 1.7, ruhig: true },                           // PI: Shanks schreit auf
          { t: tSchreien + 0.75, x: 520, y: 770, zoom: 1.04, fahrt: [-30, 0], ruhig: true },        // alle schreien
        ]);
        autoUt(b, [kind, shanks, ben, lou, yas, c3, c4]);
      } };
    } },

  // ================================================================================================================ A02 (Sätze 3–4)
  // Der Junge groß: Messer in der gesenkten Faust, Tränen, „Seht ihr?“ → Shanks/Ben reagieren → Shanks stürmt heran, kniet sich hin,
  // drückt das Tuch auf die linke Gesichtshälfte, nimmt mit der anderen Hand das Messer
  { id: 'A02', von: 3, bis: 4, ut: 'auto', stark: ['Seht', 'wehgetan', 'brüllt', 'Tuch'], ein: { art: 'reissschwenk', richtung: 'rechts' },
    baue(b) {
      const ort = legeOrt(b, baueRedforce, { teil: 'deck', zeit: 'tag' }), BO = ort.boden;
      const KX = 720, SX0 = 280, SX1 = 500;
      const kind = figur(b, erstelleRuffyKind, { x: KX, y: BO - 60, massstab: M45, ebene: 64, name: 'kind', hut: false, narbe: false });
      const shanks = figur(b, erstelleShanks, { x: SX0, y: BO - 30, massstab: MS, ebene: 66, name: 'shanks' });
      const ben = crewFig(b, 0, 90, BO - 5, 60), yas = crewFig(b, 2, 1010, BO + 45, 57, 0.36), lou = crewFig(b, 1, 1230, BO + 70, 55, 0.3);
      const messer = ding(b, erstelleMesser, { massstab: M45 * 0.8, ebene: 67 }), tuch = tuchDing(b, { ebene: 67, s: 0.34 });
      const tropfen = traenenTropfen(b, kind), gurtM = messerImGurt(b, shanks);
      const t3 = satz(3).start, tWeh = wort(3, 'wehgetan'), tBr = wort(4, 'brüllt'), tTuch = wort(4, 'Tuch'), tGes = wort(4, 'Gesicht');
      const tGeh0 = tBr - 0.15, tGeh1 = tBr + 0.85, tDruck = tTuch - 0.1, tMesser = tGes + 0.1, tSteck = tMesser + 0.5;
      return { zeichne(t) {
        ort.zeichne(t);
        // ---- Kind: reckt das Kinn, grinst mit Tränen, Messer in der gesenkten Faust
        ruhe(kind, t, { seed: 3, x: KX, y: BO - 60 }); gefuehl(kind, t > tBr + 0.3 ? 'schreck' : 'froh');
        kind.knochen.kopf.rotation.z += -0.1 * weich(t, t3 + 0.2, t3 + 0.7) * (1 - weich(t, tBr, tBr + 0.4)) + 0.08 * weich(t, tDruck, tDruck + 0.15);
        schauZu(kind, t < tBr ? kopfPunkt(ben) : kopfPunkt(shanks), weich(t, t3 + 0.1, t3 + 0.6));
        sprechen(kind, t, zitat(3).woerter, { geste: 'L', seed: 3 });
        if (t < tMesser) halten(kind, 'R', messer.halter, { winkel: 0.2 });
        fertig(kind);
        const wp = wange(kind);
        tropfen.zeichne(t, t < tDruck ? 0.8 : 0);
        // ---- Shanks: brüllt, stürmt heran, kniet sich hin, Tuch (linke Hand) auf die Wange, rechte Hand nimmt das Messer
        gehen(shanks, t, { x0: SX0, x1: SX1, t0: tGeh0, t1: tGeh1, seed: 7 });
        const kn = weich(t, tGeh1, tGeh1 + 0.35);
        if (kn > 0) knien(shanks, kn, { bein: 'L', haende: false });
        gefuehl(shanks, t >= tBr - 0.1 ? 'wut' : 'neutral');
        schauZu(shanks, kopfPunkt(kind), weich(t, tBr - 0.3, tBr));
        if (t >= tBr - 0.1 && t < tGeh1) zeigen(shanks, 'L', kopfPunkt(kind), weich(t, tBr - 0.1, tBr + 0.2) * (1 - weich(t, tGeh1 - 0.2, tGeh1)));
        const gurt = punktWelt(shanks, 'becken', [110, 40]);
        const kBelt = huegel(t, tGeh1 - 0.1, tGeh1 + 0.45, 0.15), kFace = weich(t, tDruck - 0.25, tDruck + 0.05), hatTuch = t >= tGeh1 + 0.15;
        if (kFace <= 0 && kBelt > 0) greifen(shanks, 'L', gurt, kBelt, { hand: 'faust' });
        if (kFace > 0) { greifen(shanks, 'L', [wp[0] - 10, wp[1] - 4], kFace, { hand: 'offen' }); shanks.zustand.arm.L = 'vor'; }
        // rechte Hand: greift das Messer aus der Faust des Jungen, führt es an die eigene Hüfte und steckt es in die Schärpe, dann lässt sie los
        const kM = weich(t, tMesser - 0.35, tMesser) * (1 - weich(t, tSteck + 0.05, tSteck + 0.4)), zuG = weich(t, tMesser + 0.08, tSteck - 0.05);
        if (kM > 0) { const hk = handPunkt(kind, 'R'), gg = gurtM.griff(); greifen(shanks, 'R', [mische(hk[0], gg[0], zuG), mische(hk[1], gg[1], zuG)], kM, { hand: 'faust' }); if (kM > 0.2) shanks.zustand.arm.R = 'vor'; }
        if (t >= tMesser && t < tSteck) halten(shanks, 'R', messer.halter, { winkel: 0.2 });
        if (hatTuch) halten(shanks, 'L', tuch, { winkel: 0.4 });
        fertig(shanks);
        if (t >= tMesser) gurtM.zeichne(messer.halter, t >= tSteck ? 1 : weich(t, tMesser + 0.12, tSteck)); else gurtM.zeichne(messer.halter, 0);
        if (!hatTuch) { tuch.position.set(gurt[0], gurt[1] - 20, 0); tuch.rotation.z = 0.2; }
        else if (kFace >= 1) { tuch.position.set(wp[0] - 4, wp[1] - 6, 0); tuch.rotation.z = 0.15; }
        // ---- Crew: zuschauen, erschrecken über den Schrei
        for (const [f, x, y, s] of [[ben, 90, BO - 5, 1], [yas, 1010, BO + 45, 3], [lou, 1230, BO + 70, 5]]) {
          ruhe(f, t, { seed: s, x, y }); gefuehl(f, t >= tBr ? 'schreck' : 'laecheln'); schauZu(f, t < tBr ? kopfPunkt(kind) : kopfPunkt(shanks), 0.8);
          erschrecken(f, t, tBr + 0.05 * s, { von: kopfPunkt(shanks), rest: 0.2, staerke: 0.7 });
          fertig(f);
        }
        kam(b, t, [
          { t: t3 - 1, auf: [kind], zoom: 1.7 },                                                             // der Junge groß: Messer, Tränen, Grinsen
          { t: satz(3).ende, auf: [shanks, ben], zoom: 1.2, bisHuefte: true },                                 // Gegenschuss: die Männer starren
          { t: tBr - 0.2, x: 540, y: 770, zoom: 1.0, ruhig: true },                                          // Shanks brüllt und stürmt heran
          { t: tGeh1 + 0.1, auf: [shanks, kind], zoom: 1.45 },                                               // er kniet sich vor den Jungen
          { t: tDruck - 0.1, punch: [wp[0] - 30, wp[1] - 10], zoom: 2.2 },                                   // PI: das Tuch auf der linken Gesichtshälfte
          { t: tMesser - 0.2, punch: handPunkt(kind, 'R'), zoom: 2.0 },                                      // PI: das Messer wechselt die Hand
          { t: tSteck + 0.25, auf: [shanks, kind], zoom: 1.45 },                                             // das Messer steckt in seiner Schärpe
        ]);
        autoUt(b, [kind, shanks, ben, yas, lou]);
      } };
    } },

  // ================================================================================================================ A03 (Sätze 5–6)
  // Shanks kniet weiter vor dem Jungen und drückt das Tuch auf: rotes Haar im Wind → Cut-in drei Narben → der Junge schaut ihn an → beide → „Shanks“
  { id: 'A03', von: 5, bis: 6, ut: 'auto', stark: ['rotem', 'Narben', 'Shanks'], ein: { art: 'vordergrund', sorte: 'mantel', richtung: 'rechts' },
    baue(b) {
      const ort = legeOrt(b, baueRedforce, { teil: 'deck', zeit: 'tag' }), BO = ort.boden;
      const KX = 720, SX = 500;
      const kind = figur(b, erstelleRuffyKind, { x: KX, y: BO - 60, massstab: M45, ebene: 64, name: 'kind', hut: false, narbe: false });
      const shanks = figur(b, erstelleShanks, { x: SX, y: BO - 30, massstab: MS, ebene: 66, name: 'shanks' });
      const tuch = tuchDing(b, { ebene: 67, s: 0.34 }), tropfen = traenenTropfen(b, kind), bl = blinker(b, 68, 36);
      const messer = ding(b, erstelleMesser, { massstab: M45 * 0.8, ebene: 67 }), gurtM = messerImGurt(b, shanks);          // Anschluss A02: das Messer des Jungen steckt in Shanks' Schärpe
      const t5 = satz(5).start, tRot = wort(5, 'rotem'), tNarb = wort(5, 'Narben'), t6 = satz(6).start;
      return { zeichne(t) {
        ort.zeichne(t);
        ruhe(kind, t, { seed: 3, x: KX, y: BO - 60 }); gefuehl(kind, t >= t6 ? 'froh' : 'neutral'); schauZu(kind, kopfPunkt(shanks), 1);
        kind.knochen.kopf.rotation.z += 0.07;
        fertig(kind);
        const wp = wange(kind), tupf = 3 * Math.sin(t * 5);
        ruhe(shanks, t, { seed: 4, x: SX, y: BO - 30 }); knien(shanks, 1, { bein: 'L', haende: false });
        const wind = 0.55 + 0.45 * Math.sin(t * 2.3) + 0.4 * huegel(t, tRot - 0.15, tRot + 1.2, 0.3);
        shanks.zustand.wind = wind; shanks.zustand.windY = 0.25 * wind;
        gefuehl(shanks, t >= t6 ? 'laecheln' : t >= tNarb ? 'ernst' : 'neutral');
        schauZu(shanks, kopfPunkt(kind), 0.8);
        shanks.knochen.kopf.rotation.z += 0.05 * Math.sin(t * 1.4) - 0.06 * weich(t, t6, t6 + 0.3);
        greifen(shanks, 'L', [wp[0] - 10 + tupf, wp[1] - 4], 1, { hand: 'offen' }); shanks.zustand.arm.L = 'vor'; halten(shanks, 'L', tuch, { winkel: 0.4 });
        if (t >= t6) { greifen(shanks, 'R', punktWelt(shanks, 'brust', [-10, 20]), weich(t, t6, t6 + 0.3), { hand: 'faust' }); shanks.zustand.arm.R = 'vor'; }   // Faust auf die eigene Brust
        fertig(shanks);
        gurtM.zeichne(messer.halter, 1);
        tuch.position.set(wp[0] - 4 + tupf, wp[1] - 6, 0); tuch.rotation.z = 0.15;
        tropfen.zeichne(t, 0.4 * (1 - weich(t, t6 - 1, t6)));
        const sg = punktWelt(shanks, 'becken', [-135, 70]);                                                // Säbelgriff blinkt
        bl.zeichne(sg[0], sg[1], weich(t, tNarb + 2.1, tNarb + 2.4) * (1 - weich(t, t6 - 0.3, t6)), t);
        const ks = kopfPunkt(shanks);
        kam(b, t, [
          { t: t5 - 1, auf: [shanks, kind], zoom: 1.4 },                                                    // beide: er kniet, Tuch an der Wange
          { t: tRot - 0.15, punch: shanks, zoom: 2.0, tiefer: 0.15 },                                       // rotes Haar weht im Wind
          { t: tNarb - 0.15, punch: [ks[0] + 30, ks[1] + 10], zoom: 2.6 },                                  // PI: drei Narben über dem Auge
          { t: tNarb + 0.9, punch: kind, zoom: 2.0, tiefer: 0.4 },                                          // der Junge schaut ihn an
          { t: tNarb + 2.0, auf: [shanks, kind], zoom: 1.3 },
          { t: t6 - 0.05, punch: shanks, zoom: 1.8, tiefer: 0.35 },                                         // „Shanks“
        ]);
        autoUt(b, [shanks, kind]);
      } };
    } },

  // ================================================================================================================ A04 (Satz 7)
  // Abend: Schiff im Hafen (1,45 s) → auf Deck: der Junge rennt lachend über die Planken, die Crew schaut ihm nach → Windmühlendorf → Hafen
  { id: 'A04', von: 7, bis: 7, ut: 'auto', stark: ['Jahr', 'Windmühlendorf'], ein: { art: 'iris', punkt: [540, 1250] },
    baue(b) {
      const ort = legeOrt(b, baueRedforce, { teil: 'aussen', zeit: 'abend' });
      const deck = legeOrt(b, baueRedforce, { teil: 'deck', zeit: 'abend' }), BO = deck.boden;
      const kind = figur(b, erstelleRuffyKind, { x: 0, y: BO - 50, massstab: M45, ebene: 66, name: 'kind', hut: false, narbe: false });   // Rückblick: das Jahr vor dem Stich
      const shanks = figur(b, erstelleShanks, { x: 1040, y: BO - 5, massstab: MS, ebene: 62, name: 'shanks' });
      const ben = crewFig(b, 0, 400, BO, 60), yas = crewFig(b, 2, 1330, BO + 30, 58, 0.38);
      const tW = wort(7, 'Windmühlendorf'), t7 = satz(7).start, tD0 = t7 + 1.45, tD1 = tW - 0.1, tE = tD1 + 1.05;
      return { zeichne(t) {
        const imDeck = t >= tD0 && t < tD1;
        zeigeOrt(ort, !imDeck); zeigeOrt(deck, imDeck); zeig([kind, shanks, ben, yas], imDeck);
        if (imDeck) {
          deck.zeichne(t);
          rennen(kind, t, { x0: 60, x1: 1400, t0: tD0 - 0.3, t1: tD1 + 0.3, seed: 3 }); gefuehl(kind, 'froh');
          for (const [f, x, y, s] of [[shanks, 1040, BO - 5, 5], [ben, 400, BO, 1], [yas, 1330, BO + 30, 3]]) { ruhe(f, t, { seed: s, x, y }); gefuehl(f, 'lachen'); schauZu(f, kopfPunkt(kind), 0.8); fertig(f); }
          fertig(kind);
          kam(b, t, [{ t: tD0, auf: [kind], zoom: 1.15 }, { t: tD0 + 0.8, auf: [kind, shanks], zoom: 1.0 }]);
          autoUt(b, [kind, shanks]);
          return;
        }
        ort.zeichne(t);
        kam(b, t, [
          { t: t7 - 1, x: 1320, y: 900, zoom: 1.5, fahrt: [200, 20], ruhig: true, g: 1 },                           // Bug mit Drachenkopf, Steg, Hafenleben
          { t: tD1, x: 1850, y: 1150, zoom: 0.8, fahrt: [-80, 40], ruhig: true, g: 1 },                            // Windmühlen, Dorf
          { t: tE, x: 1560, y: 1010, zoom: 1.25, fahrt: [-110, 0], ruhig: true, g: 1 },                            // zurück zum Schiff
        ]);
        autoUt(b, []);
      } };
    } },

  // ================================================================================================================ A04b (Satz 8)
  // Deck am Abend: beide sitzen auf Kisten am Fass · Shanks lacht · sie stoßen an und trinken · seine Hand wuschelt dem Jungen von oben durchs Haar
  { id: 'A04b', von: 8, bis: 8, ut: 'auto', stark: ['lacht', 'trinkt', 'Freund'], ein: { art: 'schub', richtung: 'links' },
    baue(b) {
      const ort = legeOrt(b, baueRedforce, { teil: 'deck', zeit: 'abend' }), BO = ort.boden;
      const XF = 1030, SXs = XF - 150, KXs = XF + 112, SYf = BO - 25, KYf = BO - 45, SH = 170, KH = 112;       // Fass · Sitzplätze · Kistenhöhen
      const sitzG = gruppe(b, 61);
      const kisteF = (x, y, w, h) => {
        sitzG.add(form(b.stil, [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]], 0x9a6a3c, { kontur: 0.6, ordnung: 0 }));
        sitzG.add(form(b.stil, [[x - w / 2, y + h * 0.44], [x + w / 2, y + h * 0.44], [x + w / 2, y + h * 0.56], [x - w / 2, y + h * 0.56]], 0x7c5230, { kontur: 0.4, ordnung: 1 }));
        for (const s of [-1, 1]) sitzG.add(form(b.stil, [[x + s * w * 0.36 - 5, y], [x + s * w * 0.36 + 5, y], [x + s * w * 0.36 + 5, y + h], [x + s * w * 0.36 - 5, y + h]], 0x7c5230, { kontur: 0.4, ordnung: 2 }));
      };
      kisteF(SXs, SYf - 6, 340, SH + 6); kisteF(KXs, KYf - 6, 130, KH + 6);
      const shanks = figur(b, erstelleShanks, { x: SXs, y: SYf, massstab: MS, ebene: 64, name: 'shanks' });
      const kind = figur(b, erstelleRuffyKind, { x: KXs, y: KYf, massstab: M45, ebene: 66, name: 'kind', hut: false, narbe: false });   // Rückblick: vor dem Stich
      const krug = ding(b, erstelleBierkrug, { massstab: 0.2, ebene: 65 }), glas = ding(b, erstelleBierkrug, { massstab: 0.14, ebene: 67 });
      const wuerfler = [crewFig(b, 0, 190, BO - 10, 58), crewFig(b, 2, 380, BO - 25, 59, 0.38), crewFig(b, 3, 540, BO - 10, 58, 0.38)];
      const t8 = satz(8).start, tLacht = wort(8, 'lacht'), tTrinkt = wort(8, 'trinkt'), tFreund = wort(8, 'Freund'), tAn = tTrinkt + 0.7, tWusch = tFreund - 0.1;
      glas.zustand.voll = 0.7;
      const mix = (a, c, k) => [mische(a[0], c[0], k), mische(a[1], c[1], k)];
      return { zeichne(t) {
        ort.zeichne(t);
        const lach = huegel(t, tLacht - 0.1, tLacht + 1.2, 0.25), kz = weich(t, tTrinkt - 0.2, tTrinkt + 0.3), anst = kz * (1 - weich(t, tAn + 0.2, tAn + 0.4));
        const ab = weich(t, tWusch - 0.55, tWusch - 0.3), trink = weich(t, tAn + 0.3, tAn + 0.6) * (1 - ab), wusch = weich(t, tWusch - 0.2, tWusch + 0.05);
        ruhe(shanks, t, { seed: 5, x: SXs, y: SYf }); sitzen(shanks, SYf + SH, 1); gefuehl(shanks, 'lachen');
        mitGewicht(shanks, lach, () => { shanks.knochen.kopf.rotation.z += -0.2; shanks.knochen.hals.rotation.z += -0.06; });          // Kopf in den Nacken
        ruhe(kind, t, { seed: 6, x: KXs, y: KYf }); sitzen(kind, KYf + KH, 1); gefuehl(kind, lach > 0.3 ? 'lachen' : 'froh');
        schauZu(kind, kopfPunkt(shanks), 0.7); schauZu(shanks, kopfPunkt(kind), 0.7 * (1 - lach));
        const mitte = [XF - 18, BO + 345], fassOben = [XF - 50, BO + 232];
        // Shanks' linke Hand (Bild rechts) mit dem Krug: Fass → anstoßen → trinken → abstellen → dem Jungen von oben durchs Haar
        const mundS = punktWelt(shanks, 'kopf', [34, masse(shanks).kopfH * 0.2]), kp = kopfPunkt(kind), w = Math.sin((t - tWusch) * 15);
        const haar = [kp[0] - 10 + 16 * w * wusch, kp[1] + 140 * kind.wurzel.scale.x + 6];
        let zs = mix(mix(mix(fassOben, [mitte[0] + 22, mitte[1] + 30 * anst], kz), [mundS[0] + 34, mundS[1] - 26], trink), fassOben, ab);
        if (wusch > 0) zs = mix(fassOben, haar, wusch);
        greifen(shanks, 'L', zs, 1, { hand: wusch > 0.5 ? 'offen' : 'faust' }); shanks.zustand.arm.L = 'vor';
        const haelt = t < tWusch - 0.3;
        if (haelt) halten(shanks, 'L', krug.halter, { winkel: -0.15 * anst - 0.85 * trink });
        mitGewicht(shanks, wusch, () => { shanks.knochen.brust.rotation.z += -0.1; });
        // Kind: Glas in der rechten Hand (Bild links): Schoß → anstoßen → trinken → Schoß; die linke schiebt Shanks' Hand weg
        const mundK = punktWelt(kind, 'kopf', [-22, masse(kind).kopfH * 0.2]), trinkK = weich(t, tAn + 0.35, tAn + 0.65) * (1 - weich(t, tWusch - 0.4, tWusch - 0.15));
        const zk = mix(mix([KXs - 70, KYf + KH + 62], [mitte[0] - 22, mitte[1]], anst), [mundK[0] - 30, mundK[1] - 18], trinkK);
        greifen(kind, 'R', zk, 1, { hand: 'faust' }); kind.zustand.arm.R = 'vor'; halten(kind, 'R', glas.halter, { winkel: 0.1 * anst + 0.8 * trinkK });
        if (wusch > 0.01) {
          greifen(kind, 'L', [kp[0] + 100, kp[1] + 60 * kind.wurzel.scale.x], wusch * weich(t, tWusch + 0.25, tWusch + 0.5), { hand: 'offen' }); gefuehl(kind, 'trotzig');
          kind.knochen.kopf.rotation.z += 0.05 * w * wusch;
        }
        fertig(shanks); fertig(kind);
        if (!haelt) { krug.halter.position.set(fassOben[0], fassOben[1] - 6, 0); krug.halter.rotation.z = 0; }
        // Crew würfelt am Nachbarfass
        wuerfler.forEach((f, i) => { ruhe(f, t, { seed: 10 + i, x: [190, 380, 540][i], y: BO - [10, 25, 10][i] }); gefuehl(f, 'lachen'); schauZu(f, [XF, BO + 500], 0.4); fertig(f); });
        kam(b, t, [
          { t: t8 - 1, auf: [shanks, kind], zoom: 1.3 },                                                    // beide sitzen am Fass
          { t: tLacht + 0.5, punch: shanks, zoom: 1.8, tiefer: 0.3 },                                       // er lacht, Kopf im Nacken
          { t: tAn - 0.12, punch: mitte, zoom: 2.6 },                                                       // PI: Krug und Glas stoßen an
          { t: tAn + 0.45, auf: [shanks, kind], zoom: 1.45, bisHuefte: true },                              // beide trinken
          { t: tWusch - 0.2, punch: [(SXs + KXs) / 2 + 10, (kopfPunkt(shanks)[1] + kp[1]) / 2 - 70], zoom: 1.7 },   // die Hand von oben im Haar (beide Gesichter ganz im Bild)
        ]);
        if (t < tLacht + 0.5) autoUt(b, [], { reihe: ['oben'] }); else autoUt(b, [shanks, kind]);          // erste Einstellung: Schrift fest oben über dem Hut (unten stieß sie an die Wange des Jungen)
      } };
    } },

  // ================================================================================================================ A05 (Sätze 9–11)
  // Ankertau: der Junge klammert sich oben ans Tau, zwei Piraten ziehen ihn an den Füßen waagrecht weg · Ben misst ihn mit der flachen Hand, alle schütteln den Kopf
  // · das Messer fährt ins Deckholz und zittert · Brust raus (letzte Einstellung wie bisher)
  { id: 'A05', von: 9, bis: 11, ut: 'auto', stark: ['unbedingt', 'klein', 'Messer', 'Mann'], ein: { art: 'vordergrund', sorte: 'segel', richtung: 'links' },
    baue(b) {
      const ort = legeOrt(b, baueRedforce, { teil: 'deck', zeit: 'morgen' }), BO = ort.boden;
      const TX = 1470;                                                                                    // Ankertau
      const kindA = figur(b, erstelleRuffyKind, { x: TX - 90, y: BO - 50, massstab: M45, ebene: 66, name: 'kind', hut: false, narbe: false });   // Teil 1–2: vor dem Stich
      const kindB = figur(b, erstelleRuffyKind, { x: 760, y: BO - 30, massstab: M45, ebene: 66, name: 'kind', hut: false, verband: true });        // Teil 3: danach, mit Pflaster
      const shanks = figur(b, erstelleShanks, { x: 700, y: BO - 30, massstab: MS, ebene: 62, name: 'shanks' });
      const ben = crewFig(b, 0, 620, BO - 10, 63), lou = crewFig(b, 1, 900, BO + 85, 56, 0.3), yas = crewFig(b, 2, 1180, BO + 45, 57, 0.36);
      const zieher = [crewFig(b, 3, TX - 480, BO - 15, 67), crewFig(b, 4, TX - 190, BO - 20, 64)];
      const messer = ding(b, erstelleMesser, { massstab: M45 * 0.8, ebene: 70 });
      const t9 = satz(9).start, tUnb = wort(9, 'unbedingt'), t10 = satz(10).start, tKlein = wort(10, 'klein'), tAlle = wort(10, 'alle'), t11 = satz(11).start, tMesser = wort(11, 'Messer'), tMann = wort(11, 'Mann');
      const Fx = 300;                                                                                     // Fass mit eingebranntem Markenzeichen
      const tT3 = t11 - 0.05, tAuf = tMesser - 0.1, tWurf = tAuf - 0.13, MX = 672, MY = BO - 78, GL = 113 * (M45 / 0.45);   // Schnitt auf Teil 3 · Messer trifft · Hand lässt los · Stelle im Deck · Griff über der Spitze
      const vorneVoegel = ort.schichten.filter((s) => s.ebene === 85);                                    // Möwen der Vordergrund-Schicht: flogen in Teil 3 vor den Figuren durchs Bild
      return { zeichne(t) {
        ort.zeichne(t);
        const teil = t < t10 ? 1 : t < tT3 ? 2 : 3, kind = teil === 3 ? kindB : kindA;
        for (const s of vorneVoegel) if (s.gruppe) s.gruppe.visible = teil !== 3;
        zeig([kindA], teil !== 3); zeig([kindB], teil === 3);
        const ruck = Math.sin(t * 7), fx = TX - 385 - 12 * (1 + ruck), fy = BO + 330;
        // ---------------- Kind
        if (teil === 1) {
          // hängt waagrecht am Tau: beide Fäuste oben am Tau, die Füße in den Händen des Piraten
          ruhe(kind, t, { seed: 3, x: fx, y: fy }); kind.wurzel.rotation.z = -1.0 - 0.03 * ruck; gefuehl(kind, 'trotzig');
          greifen(kind, 'L', [TX + 4, BO + 640], 1, { hand: 'faust' }); greifen(kind, 'R', [TX - 4, BO + 600], 1, { hand: 'faust' });
          kind.zustand.arm.L = 'vor'; kind.zustand.arm.R = 'vor';
        } else {
          kind.wurzel.rotation.z = 0;
          ruhe(kind, t, { seed: 3, x: teil === 2 ? 520 : 760, y: BO - 30 }); kind.wurzel.rotation.z = 0;
          gefuehl(kind, teil === 3 && t >= tAuf + 0.15 ? 'froh' : 'trotzig');
          if (teil === 2) schauZu(kind, kopfPunkt(ben), 0.8);
        }
        if (teil === 3) {
          const brust = weich(t, tMann - 0.3, tMann + 0.2);                                                  // Brust raus, Fäuste in die Hüften
          mitGewicht(kind, brust, () => { kind.knochen.brust.rotation.z += -0.06; kind.zustand.hand.L = 'faust'; kind.zustand.hand.R = 'faust'; });
          greifen(kind, 'L', punktWelt(kind, 'becken', [112, 20]), brust, { handWinkel: -2.9, knick: -1 }); greifen(kind, 'R', punktWelt(kind, 'becken', [-112, 20]), brust, { handWinkel: 2.9, knick: 1 });
          // „Deshalb das Messer“: die rechte Faust (Bild links) hält das Messer neben dem Kopf, stößt nach unten und lässt los → es fährt ins Deckholz
          const ab = weich(t, tWurf - 0.12, tWurf), kArm = 1 - weich(t, tAuf + 0.1, tAuf + 0.5);
          if (kArm > 0) {
            greifen(kind, 'R', [mische(668, 684, ab), mische(BO + 405, BO + 165, ab)], kArm, { hand: t < tWurf ? 'faust' : 'offen' });
            if (ab < 0.5) kind.zustand.arm.R = 'vor';
            mitGewicht(kind, ab * kArm, () => { kind.knochen.brust.rotation.z += 0.07; });
          }
          if (t < tWurf) halten(kind, 'R', messer.halter, { winkel: -Math.PI / 2 });
        }
        fertig(kind);
        if (teil === 3 && t < tWurf) messer.halter.rotation.z = -Math.PI / 2 + 0.1 * (1 - weich(t, tWurf - 0.12, tWurf));      // Klinge zeigt nach unten
        // ---------------- zwei Piraten ziehen (nur Teil 1): einer an beiden Knöcheln, einer am Hosenbund
        zieher.forEach((z, i) => {
          z.wurzel.visible = teil === 1; if (z.schatten) z.schatten.visible = teil === 1;
          if (teil !== 1) return;
          ruhe(z, t, { seed: 12 + i, x: i ? fx + 185 : fx - 95, y: BO - 15 - 5 * i }); gefuehl(z, 'lachen');
          if (i === 0) {
            for (const X of ['L', 'R']) greifen(z, X, punktWelt(kind, 'unterschenkel_' + X, [0, -70]), 1, { hand: 'faust' });
            z.zustand.arm.L = 'vor'; z.zustand.arm.R = 'vor';
            mitGewicht(z, 0.7 + 0.3 * ruck, () => { z.knochen.brust.rotation.z += 0.1; });
          } else { greifen(z, 'R', punktWelt(kind, 'becken', [0, 20]), 1, { hand: 'faust' }); z.zustand.arm.R = 'vor'; schauZu(z, kopfPunkt(kind), 0.6); }
          fertig(z);
        });
        // ---------------- Crew
        const xs = teil === 3 ? { s: 900, b: Fx + 170, l: 1400, y: 1560 } : teil === 2 ? { s: 900, b: 320, l: 1130, y: 1330 } : { s: 700, b: 560, l: 880, y: 1100 };
        ruhe(shanks, t, { seed: 4, x: xs.s, y: BO - 30 });
        ruhe(ben, t, { seed: 1, x: xs.b, y: BO - 10 }); gefuehl(ben, teil === 2 ? 'laecheln' : 'neutral');
        ruhe(lou, t, { seed: 2, x: xs.l, y: BO + 85 }); ruhe(yas, t, { seed: 3, x: xs.y, y: BO + 45 });
        if (teil === 1) { for (const f of [shanks, ben, lou, yas]) { gefuehl(f, 'lachen'); schauZu(f, kopfPunkt(kind), 0.6); } }
        if (teil === 2) {
          // Ben hält die flache Hand über den Kopf des Jungen und führt sie dann waagrecht an den eigenen Gürtel: „so klein“
          const flach = weich(t, tKlein - 0.25, tKlein + 0.1), zu = weich(t, tKlein + 0.45, tKlein + 0.9);
          const kp = kopfPunkt(kind), oben = kp[1] + 120 * kind.wurzel.scale.x + 16;
          greifen(ben, 'L', [mische(kp[0] - 6, xs.b + 95, zu), oben], flach, { handWinkel: -1.57, knick: -1 }); ben.zustand.arm.L = 'vor'; ben.zustand.hand.L = 'offen';
          schauZu(ben, kp, 0.8);
          const kS = (t0) => huegel(t, t0, t0 + 0.9, 0.15);
          schuetteln(ben, t, tAlle - 0.3, kS(tAlle - 0.3)); schuetteln(shanks, t, tAlle, kS(tAlle) * 0.6); schuetteln(lou, t, tAlle + 0.1, kS(tAlle + 0.1)); schuetteln(yas, t, tAlle + 0.25, kS(tAlle + 0.25));
          for (const f of [lou, yas]) { schauZu(f, kopfPunkt(kind), 0.6); gefuehl(f, 'neutral'); }
          schauZu(shanks, kopfPunkt(kind), 0.7); gefuehl(shanks, 'laecheln');
        }
        if (teil === 3) {
          // Shanks hinter dem Jungen seufzt und grinst (Kopf nickt, Schultern fallen), die anderen schauen
          const sz = weich(t, tMann, tMann + 0.4);
          mitGewicht(shanks, sz, () => { shanks.knochen.brust.rotation.z += 0.03; shanks.knochen.kopf.rotation.z += 0.06; });
          schauZu(shanks, kopfPunkt(kind), 0.8); gefuehl(shanks, sz > 0.4 ? 'laecheln' : 'ernst');
          for (const f of [ben, lou, yas]) { schauZu(f, kopfPunkt(kind), 0.6); gefuehl(f, 'laecheln'); }
        }
        for (const f of [shanks, ben, lou, yas]) fertig(f);
        // ---------------- Messer: fällt ins Deckholz, steckt und zittert (ab Satz 11)
        messer.halter.visible = teil === 3;
        if (teil === 3 && t >= tWurf) {
          const u = Math.max(0, t - tAuf), f = weich(t, tWurf, tAuf), f2 = f * f;                           // kurzer Flug aus der Hand (beschleunigt), dann steckt es senkrecht und zittert
          messer.halter.position.set(mische(684, MX, f2), mische(BO + 165, MY + GL, f2), 0); messer.halter.rotation.z = -Math.PI / 2 + 0.16 * Math.exp(-u * 2.6) * Math.sin(u * 40);
        }
        const kpk = kopfPunkt(kind);
        kam(b, t, [
          { t: t9 - 1, x: TX - 250, y: BO + 400, zoom: 1.05, ruhig: true },                                  // am Tau: er hängt waagrecht, zwei ziehen
          { t: tUnb - 0.1, punch: [kpk[0] - 50, kpk[1] - 30], zoom: 2.0 },                                   // PI: Fäuste am Tau, Zähne zusammen
          { t: tUnb + 0.9, x: TX - 300, y: BO + 390, zoom: 0.92, ruhig: true },
          { t: t10, auf: [ben, kind], zoom: 1.15 },                                                          // Größenvergleich: Ben riesig, der Junge klein
          { t: tKlein + 0.6, punch: kind, zoom: 2.0, tiefer: 0.4 },                                          // trotziger Blick nach oben
          { t: tAlle - 0.12, x: 1110, y: BO + 430, zoom: 0.95, ruhig: true },                                // alle schütteln den Kopf
          { t: tT3, punch: [MX + 20, BO + 130], zoom: 2.0 },                                                 // PI: der Junge rammt das Messer ins Deckholz
          { t: tMesser + 0.5, punch: kind, zoom: 2.0, tiefer: 0.5 },                                         // er grinst
          { t: tMann - 0.35, auf: [kind, shanks], zoom: 1.15, bisHuefte: true },                             // U auf den Jungen, Shanks dahinter (wie bisher)
        ]);
        autoUt(b, [kind, shanks, ben, lou, yas]);
      } };
    } },
];
