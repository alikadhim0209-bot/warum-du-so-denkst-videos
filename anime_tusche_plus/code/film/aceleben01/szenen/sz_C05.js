// sz_C05.js – Szene C05 (Sätze 39–42): Klippe am Berg Corvo, Abend. Ruffy weint, Ace stellt sich vor ihn und verspricht, nicht zu sterben.
// BAUPLAN Abschnitt 5, Zeile C05. Letztes Bild = Faden „Klippe“ (klippeAce, Ace und Ruffy von hinten am Rand, wie A02 und B02).
// Ort und Schattenrisse kommen aus klippeAce (hilf_ace_faeden.js). Ruffy steht von vorn am Platz seines Schattenrisses, Ace 70 px weiter links.
// Einstellungen (jede an einem Wort):  HT Ruffy · PI Ruffy · GK beide · PI Ace (spricht) · PI Ruffy (schaut hoch) · PI Ace (Gesicht fest) · V beide (Faden)
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { satz, wort, wortEnde, weich, huegel } from '../motor/zeit.js';
import { ruhe, gehen, weinen, greifen, schauZu, gefuehl, fertig, kopfPunkt, punktWelt, masse, mitGewicht } from '../motor/bewegung_plus.js';
import { figur, autoUt, traenenTropfen, figurenRahmen } from './hilf_plus.js';
import { einstellungen, kam, nahPunkt, zoomFuer, zeig, fange, ohneBlessuren, rede } from './hilf_ace.js';
import { klippeAce } from './hilf_ace_faeden.js';

export const szene = {
  id: 'C05', von: 39, bis: 42, ut: 'auto', stark: ['weint', 'sterben', 'Bruder'], ein: { art: 'blinzeln' },
  baue(b) {
    // ---------- 1. Ort, Schattenrisse (Faden) und die zwei Figuren von vorn an denselben Plätzen
    const kf = fange(b, () => klippeAce(b, { besetzung: 'ace_ruffy', kamera: false })), kl = kf.r, ort = kl.ort;
    const aceS = kl.fig.ace, ruffyS = kl.fig.ruffy, [AXF, AYF] = kl.plaetze.ace, [RX, RY] = kl.plaetze.ruffy;
    // Von vorn steht Ace 70 px weiter links als sein Schattenriss. So passt Ruffy mit dem breiten Hut allein in ein Nahbild, ohne dass Aces Arm hineinragt.
    const AX = AXF - 70, AY = kl.rand(AX) - (kl.rand(AXF) - AYF);
    const ace = ohneBlessuren(figur(b, erstelleAceKind, { x: AX, y: AY, massstab: Math.abs(aceS.wurzel.scale.y), ebene: 60, name: 'ace', schatten: false }));
    const ruffy = ohneBlessuren(figur(b, erstelleRuffyKindBerg, { x: RX, y: RY, massstab: Math.abs(ruffyS.wurzel.scale.y), ebene: 62, name: 'ruffy', schatten: false, hut: true }));
    const tr = traenenTropfen(b, ruffy);
    // Schlagschatten auf dem Gras (gehören zu klippeAce): der von Ace wandert mit Ace mit, solange er herangeht
    const fest = new Set([...ort.schichten.map((s) => s.gruppe), aceS.wurzel, ruffyS.wurzel]);
    const schAce = kf.gruppen.find((g) => !fest.has(g))?.children.filter((c) => c.isMesh && !String(c.name).startsWith('_'))[0] ?? null;   // erste Fläche = Ace (Reihenfolge der Besetzung)
    if (!schAce) console.warn('sz_C05: Schlagschatten von Ace nicht gefunden – er bleibt an seinem Platz');
    // Ace kommt von links (außerhalb des Bildes) heran
    const AX0 = AX - 300, AY0 = kl.rand(AX0) - (kl.rand(AXF) - AYF);

    // ---------- 2. Zeiten: nur über satz() und wort()
    const t39 = satz(39).start, tTage = wort(39, 'tagelang'), tStellst = wort(40, 'stellst'), tVor = wort(40, 'vor'), tIhnE = wortEnde(40, 'ihn'), tVer = wort(40, 'versprichst');
    const t41 = satz(41).start, tNicht = wort(41, 'nicht'), tSchwach = wort(41, 'schwachen'), tAllein = wort(41, 'allein'), tLassenE = wortEnde(41, 'lassen');
    const tMerk = wort(42, 'Merk'), tDas = wort(42, 'das'), tEnde = satz(43).start;
    const tLos = tStellst - 0.25, tAn = tIhnE;                                        // Ace geht los und steht

    // ---------- 3. Einstellungen: feste Kameras (die Figuren stehen beim Bau an ihrem Platz)
    const mA = Math.abs(ace.wurzel.scale.y), rR = figurenRahmen([ruffy]), rB = figurenRahmen([ace, ruffy]);
    const xB = (rB[0] + rB[2]) / 2, yB = (rB[1] + rB[3]) / 2, zRuffy = 2.28;
    const zGK = zoomFuer(ace, 0.45), zZwei = Math.min(zoomFuer(ace, 0.6), 1080 / (rB[2] - rB[0] + 24));   // enger Zweier: beide ganz im Bild, nichts angeschnitten
    const pRuffy = nahPunkt(ruffy, 0, 0.5), xRuffyAllein = Math.max(pRuffy[0], AX + 225 * mA + 540 / zRuffy);   // Ruffy allein: Aces Arm bleibt links draußen
    const E = einstellungen('C05', [
      [t39,      'ruffy',      { x: RX + 10, y: (rR[1] + rR[3]) / 2 + 40, zoom: zoomFuer(ruffy, 0.47) }],   // HT Ruffy: steht am Rand, weint, Hut im Gesicht
      [tTage,    'ruffy_nah',  { punch: pRuffy, zoom: zRuffy }],                                            // PI Ruffy: Tränen (zusätzlich, sonst stünde das Bild 3,06 s)
      [tVor,     'beide',      { x: xB - 30, y: yB - 30, zoom: zGK }],                                      // GK beide: Ace tritt heran
      [t41,      'ace',        { x: xB, y: yB + 20, zoom: zZwei }],                                         // PI Ace (enger Zweier): Ace spricht, Faust. Ruffy still unter dem Hut
      [tSchwach, 'ruffy_hoch', { punch: [xRuffyAllein, pRuffy[1]], zoom: zRuffy }],                         // PI Ruffy: schaut unter dem Hut hoch
      [tMerk,    'ace_fest',   { x: xB, y: yB + 20, zoom: zZwei }],                                         // PI Ace (enger Zweier): Gesicht fest, Ruffy sieht zu ihm hoch
      [tDas,     'faden',      { x: kl.kam.x, y: kl.kam.y, zoom: kl.kam.zoom, ruhig: true, weit: true }],   // V beide am Rand (Faden)
    ], tEnde);

    // Aces rechte Faust (im Bild links, weg von Ruffy): Zielpunkt vor der Brust, unter der Schulter
    const schulterR = punktWelt(ace, 'oberarm_R', [0, 0]), FAUST = [schulterR[0] - 50, schulterR[1] - 8];
    const Zr = ruffy.zustand;
    // Ruffy hält die Krempe mit beiden Händen und zieht den Hut tief (tief 0…1). Jede Hand bleibt auf ihrer Seite.
    const hutHalten = (tief) => {
      ruffy.pose('huthalten'); Zr.hutHoch = -3 - 58 * tief; Zr.hutWinkel = 0.03;
      const l = ruffy.hutPunkt([150, 150]), r = ruffy.hutPunkt([-150, 150]);
      ruffy.greife('L', l, -2.75, { knick: -1 }).greife('R', r, 2.75, { knick: 1 });
      Zr.hand = { L: 'faust', R: 'faust' }; Zr.arm = { L: 'vor', R: 'vor' };
    };

    return { zeichne(t) {
      const e = E.bei(t), faden = e.name === 'faden';
      // ---------- Ort und Faden (klippeAce zeichnet den Ort und die Schattenrisse, auch wenn sie aus sind)
      kl.zeichne(t, { faust: 1, neig: 0.8 * weich(t, tDas + 0.05, tDas + 0.6) });
      zeig([aceS, ruffyS], faden); zeig([ace, ruffy], !faden);

      // ---------- Ace: geht heran, steht, spricht mit erhobener Faust
      if (t < tAn) {
        const g = gehen(ace, t, { x0: AX0, x1: AX, t0: tLos, t1: tAn, seed: 6, y: AY0, y1: AY });
        for (const X of ['L', 'R']) ace.knochen['unterarm_' + X].rotation.z *= 1 - 0.7 * g.geht;                  // Unterarm schwingt nicht vor den Körper: die Hand bleibt neben der Hüfte
      } else ruhe(ace, t, { seed: 6, x: AX, y: AY });
      gefuehl(ace, 'ernst');
      if (t >= tVer) { ace.zustand.hand.L = 'faust'; ace.zustand.hand.R = 'faust'; }                              // ballt die Fäuste bei „versprichst“
      const kHeb = Math.min(weich(t, tNicht - 0.3, tNicht + 0.1), 1 - weich(t, tLassenE, tLassenE + 0.4));
      if (kHeb > 0) { greifen(ace, 'R', [FAUST[0], FAUST[1] + 7 * huegel(t, tAllein - 0.1, tAllein + 0.3, 0.12)], kHeb, { hand: 'faust', handWinkel: 2.9 }); ace.zustand.arm.R = 'vor'; }
      rede(ace, t, 41, { geste: false, seed: 3 });                                                               // nur Ace bewegt den Mund, nur in Satz 41
      if (t < tMerk) schauZu(ace, kopfPunkt(ruffy), weich(t, tAn - 0.3, tAn + 0.15));                             // ab „Merk“ schaut er geradeaus
      if (schAce) schAce.position.x = faden ? 0 : ace.wurzel.position.x - AXF;

      // ---------- Ruffy: weint mit dem Hut im Gesicht, schaut bei „schwachen“ unter dem Hut hoch (Mund zu), lässt die Krempe los
      ruhe(ruffy, t, { seed: 9, x: RX, y: RY });
      const hoch = weich(t, tSchwach + 0.1, tSchwach + 0.5), kHalt = t < tMerk ? 1 : 0;   // die Hände bleiben am Hut bis zum Schnitt auf „Merk“ (kein Arm wandert durch den Körper)
      mitGewicht(ruffy, kHalt, () => hutHalten(1 - hoch));
      if (t < t41) weinen(ruffy, t, 1);                                                                           // weint laut (Erzähler-Sätze 39 und 40)
      else {                                                                                                     // Ace spricht: Ruffy wird still, Mund zu, schluchzt nur noch
        const still = 1 - hoch, sch = Math.sin(t * 11) * (0.5 + 0.5 * Math.sin(t * 2.3));
        gefuehl(ruffy, 'traurig'); Zr.traenen = 0.75 + 0.25 * still; Zr.mundAuf = 0;
        ruffy.knochen.brust.rotation.z += 0.014 * sch * still; ruffy.knochen.kopf.rotation.z += 0.03 * still + 0.014 * sch * still;
        schauZu(ruffy, kopfPunkt(ace), hoch);
      }
      if (t >= tVor && t < tSchwach) schauZu(ruffy, kopfPunkt(ace), 0.35 * weich(t, tAn, tAn + 0.4));             // merkt, dass Ace da ist

      // ---------- Kamera, Untertitel-Lage, zeichnen
      if (faden) b.schaue(kl.kam.x, kl.kam.y, kl.kam.zoom, 0); else kam(b, t, E, { ort });
      autoUt(b, faden ? [aceS, ruffyS] : [ace, ruffy]);
      fertig(ace); fertig(ruffy);
      tr.zeichne(t, faden ? 0 : t < tSchwach ? 1 : 1 - weich(t, tAllein, tLassenE));
      const yKinn = kopfPunkt(ruffy)[1] - 175 * Math.abs(ruffy.wurzel.scale.y);                                                              // Tropfen fallen nur bis unter das Kinn (sonst sehen sie wie Flecken auf dem Hemd aus)
      for (const o of tr.gruppe.children) if (o.position.y < yKinn) o.visible = false;
    } };
  },
};
