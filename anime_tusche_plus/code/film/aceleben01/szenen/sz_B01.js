// sz_B01.js – Szene B01 (Sätze 13–14): Garp bringt das Tuchbündel zu Dadans Hütte. Dadan und die Räuber erschrecken.
// Dann der Sprung: Ace ist zehn und rennt wild durch den Wald, Krähen fliegen auf. BAUPLAN Abschnitt 5, Zeile B01.
// Schwere Szene (Tragen und Halten): Garp trägt das Bündel im linken Arm (im Bild rechts), die Hand bleibt auf ihrer Körperseite.
// Orte: corvo_berg 'huette' (mit Schild über der Tür = Markenzeichen), dann 'wald'. Der Ortswechsel ist ein harter Schnitt am Wort „wild“.
// Alles hängt nur an t. Zeiten nur über satz() und wort(). Beide Sätze spricht der Erzähler: alle Münder bleiben zu (nur Schreck-Gesichter).
// Einstellungen (jede an einem Wort, mit den echten Zeiten der Stimme gerechnet):
//   1 pfad     S13 Anfang     HT Garp: er geht mit dem Bündel den Pfad hoch (Mitfahrt)
//   2 huette   S13 „Garp“     HT an der Hütte: Garp kommt an. Bei „versteckt“ hält er das Bündel hin, Dadan und zwei Räuber erschrecken
//   3 dadan    S13 „Räubern“  PI → Dadans Gesicht: Schreck, die Zigarette fällt ihr aus dem Mund, dann schaut sie finster auf das Bündel
//   4 buendel  S14 „Du“       PI → das Bündel in Garps Arm: die kleine Faust stößt heraus (neu, weil die echte Stimme langsamer ist)
//   5 wald     S14 „wild“     MF: Ace (10) rennt durch den Wald, Krähen fliegen vor ihm auf
//   6 ace      S14 „Wölfen“   PI → Ace im Lauf (Kamera fährt mit), bei „Dieben“ schaut er grinsend über die Schulter
// Eigene Helfer dieser Szene stehen gleich hier unten (handBei, aufrecht, armeRuhig, laufArme, kraehe). Nichts außerhalb dieser Datei wurde geändert.
import { Object3D } from 'three';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { erstelleDadan } from '/flach2d/figur_dadan_plus.js';
import { erstelleBandit } from '/flach2d/figur_bandit_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleTuchbuendel } from '/flach2d/dinge_ace_plus.js';
import { baue as baueBerg } from '../orte/corvo_berg.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, weich, klemme, mische, zufall } from '../motor/zeit.js';
import { form } from '../motor/effekte2d.js';
import { ruhe, gehen, rennen, armZu, schauZu, gefuehl, erschrecken, halten, fertig, kopfPunkt, punktWelt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';
import { einstellungen, kam, zoomFuer, nahPunkt, zeigeOrt, nur, ohneBlessuren } from './hilf_ace.js';

const MG = 0.34;                                                  // Garp wie in B04 (gleiche Hütte, gleiche Größe)
const MD = 0.40, MR = 0.37;                                       // Dadan und die Räuber: kleiner als Garp, größer als die Tür
const MT = MG * 1.29;                                             // Tuchbündel: gleiches Verhältnis zu Garp wie in A03
const MA = 0.55;                                                  // Ace als Kind (Maßstab der Kinder in diesem Film)
const BILD_H = 1920;
/** Bildmitte (Welt-y) so, dass die Sohlen `unten` Bild-Pixel über dem unteren Bildrand stehen. */
const yMitte = (sohleY, zoom, unten = 300) => sohleY + (BILD_H / 2 - unten) / zoom;
/** Hand X vor den Körper. aus, hoch = Anteile der Armlänge ab der Schulter (aus > 0 = von der Körpermitte weg). hw = Richtung der Hand. */
function handBei(fig, X, aus, hoch, hw = null) {
  const M = masse(fig), s = fig.punkte()['oberarm_' + X].p, L = M.OA + M.UA;
  armZu(fig, X, [s[0] + (X === 'L' ? 1 : -1) * aus * L, s[1] + hoch * L], hw); fig.zustand.arm[X] = 'vor';
}
/** Winkel für halten(), damit das Ding aufrecht bleibt (plus extra). */
const aufrecht = (fig, X, extra = 0) => -fig.punkte()['hand_' + X].a - fig.wurzel.rotation.z + extra;
/** Armschwung beim Gehen und Rennen dämpfen: Jede Hand bleibt auf ihrer Körperseite (in der Dreiviertel-Ansicht schwingt sie sonst vor die Körpermitte).
 *  ruheW = Winkel der Arme im Stand (einmal beim Bau gemerkt). vor = Anteil des Schwungs nach vorn, hinten = nach hinten. Nach gehen()/rennen(), vor fertig(). */
function armeRuhig(fig, ruheW, seiten = ['L', 'R'], vor = 0.3, hinten = 0.6) {
  const K = fig.knochen, sg = Math.sign(fig.wurzel.scale.x) || 1;
  for (const X of seiten) for (const n of ['oberarm_' + X, 'unterarm_' + X]) { const r0 = ruheW[n] ?? 0, d = K[n].rotation.z - r0; K[n].rotation.z = r0 + d * (d * sg > 0 ? vor : hinten); }
}
/**
 * Arme beim Rennen selbst stellen (nach rennen(), vor fertig()). Grund: In der Dreiviertel-Ansicht legt rennen() den Unterarm
 * quer hinter den Rumpf, die Hände verschwinden (sieht aus wie „Hände auf dem Rücken“). Hier: Ellbogen gebeugt, Fäuste,
 * der Arm zur Kamera pumpt vor dem Rumpf auf SEINER Seite (Ellbogen nach hinten), der ferne Arm schwingt vor der Brust nach vorn.
 * Gegengleich zu den Beinen. r = Rückgabe von rennen(), ruheW = Armwinkel im Stand.
 */
function laufArme(fig, r, ruheW) {
  const e = r.geht ?? 0; if (e <= 0) return;
  const K = fig.knochen, Z = fig.zustand, M = masse(fig), W = fig.punkte(), d = r.d;
  const q = klemme((W.fuss_L.p[0] - W.fuss_R.p[0]) * d / (0.5 * M.bein), -1, 1);          // +1 = linker Fuß vorn
  const nah = d > 0 ? 'R' : 'L', fern = d > 0 ? 'L' : 'R';
  const sN = 0.5 + 0.5 * (nah === 'R' ? q : -q), sF = 1 - sN;                              // Anteil „Arm vorn“ (gegengleich zum Bein)
  const setze = (X, ob, un) => {
    K['oberarm_' + X].rotation.z = mische(ruheW['oberarm_' + X] ?? 0, d * ob, e); K['unterarm_' + X].rotation.z = mische(ruheW['unterarm_' + X] ?? 0, d * un, e);
    K['hand_' + X].rotation.z *= 1 - e; Z.hand[X] = 'faust';
  };
  setze(nah, mische(-0.85, -0.35, sN), mische(1.25, 1.35, sN));
  setze(fern, mische(-0.25, 0.45, sF), mische(1.0, 0.85, sF));
  if (e > 0.25 && Z.arm) { Z.arm[nah] = 'vor'; Z.arm[fern] = 'ganz_hinten'; }
}
const armWinkel = (fig) => Object.fromEntries(['oberarm_L', 'oberarm_R', 'unterarm_L', 'unterarm_R'].map((n) => [n, fig.knochen[n].rotation.z]));

/**
 * Krähe aus Flächen (eigenes Ding dieser Szene): sitzt, pickt und fliegt mit Flügelschlag auf. Schaut nach rechts (+x).
 * g = Gruppe auf einer Ebene. Rückgabe { setze(x, y, u, t, ph, mass) }: u < 0 sitzt, u ≥ 0 = Sekunden seit dem Abflug.
 */
function kraehe(b, g) {
  const S = b.stil, C = 0x25232d, o = new Object3D();
  const fluegel = [[-18, 0], [16, 0], [30, 30], [24, 66], [6, 84], [-10, 58], [-24, 30]];
  const hinten = form(S, fluegel, 0x1a1820, { kontur: 0.45, ordnung: 0 });
  const schwanz = form(S, [[-22, 6], [-58, 12], [-62, -4], [-22, -9]], C, { kontur: 0.45, ordnung: 1 });
  const rumpf = form(S, ellipse(0, 0, 31, 17, 0.14, 16), C, { kontur: 0.45, ordnung: 2 });
  const schnabel = form(S, [[35, 19], [57, 11], [36, 7]], 0x4a4854, { kontur: 0.4, ordnung: 2.6 });
  const kopf = form(S, ellipse(27, 13, 13, 12, 0, 14), C, { kontur: 0.45, ordnung: 3 });
  const auge = form(S, ellipse(31, 16, 2.8, 2.8, 0, 8), 0xf2efe6, { kontur: 0, ordnung: 3.8 });
  const vorn = form(S, fluegel, 0x33313d, { kontur: 0.45, ordnung: 4.4 });
  for (const f of [hinten, vorn]) f.position.set(-2, 7, 0);
  o.add(hinten, schwanz, rumpf, schnabel, kopf, auge, vorn); g.add(o);
  return { o, setze(x, y, u, t, ph = 0, mass = 1) {
    o.visible = true; o.position.set(x, y, 0); o.scale.set(mass, mass, 1);
    if (u < 0) {                                                                    // sitzt: Flügel angelegt, pickt ab und zu
      const pick = Math.max(0, Math.sin(t * 2.6 + ph)) ** 3;
      o.rotation.z = -0.5 * pick + 0.04 * Math.sin(t * 5 + ph);
      vorn.rotation.z = hinten.rotation.z = 1.75; vorn.scale.set(0.8, 0.5, 1); hinten.scale.set(0.8, 0.5, 1);
    } else {                                                                        // fliegt: Flügel schlagen, Körper steigt schräg
      const fl = Math.sin(u * 27 + ph), los = klemme(u / 0.12);
      o.rotation.z = 0.45 * los + 0.06 * fl;
      vorn.rotation.z = mische(1.75, -0.25, los); hinten.rotation.z = mische(1.75, -0.05, los);
      vorn.scale.set(1, mische(0.5, 0.25 + 0.95 * fl, los) || 0.02, 1); hinten.scale.set(1, mische(0.5, 0.2 + 0.9 * Math.sin(u * 27 + ph - 0.5), los) || 0.02, 1);
    }
  } };
}

export const szene = {
  id: 'B01', von: 13, bis: 14, ut: 'auto', stark: ['Garp', 'Räubern', 'wild'],
  ein: { art: 'schub', richtung: 'hoch' },
  baue(b) {
    // ---------------------------------------------------------------- 1. Orte und Figuren
    const hu = legeOrt(b, baueBerg, { teil: 'huette', zeit: 'tag', leute: false, schild: true });   // Schild über der Tür = Markenzeichen (geschnitzt)
    const wa = legeOrt(b, baueBerg, { teil: 'wald', zeit: 'tag' });
    const gH = (x) => (hu.bodenY ? hu.bodenY(x) : 400) - 14;                       // Standhöhe an der Hütte (der Pfad steigt nach rechts)
    const gV = (x) => (hu.bodenY ? hu.bodenY(x) : 400) - 40;                       // vorn auf dem Pfad vor der Hütte: klar VOR dem Lagerfeuer
    const gW = (x) => (wa.bodenY ? wa.bodenY(x) : 380) - 34;                       // Standhöhe auf dem Waldweg

    const PX0 = 250, PX1 = 800;                                                     // Pfad: Garp geht von PX0 nach PX1
    const GXA = 1000, GX = 1150, DX = 1510, R1X = 1672, R2X = 1782;                 // Hütte: Garp kommt bei GX an, Dadan, zwei Räuber vor der Tür
    const garp = figur(b, erstelleGarp, { x: GX, y: gV(GX), massstab: MG, ebene: 64, name: 'garp' });
    const dadan = figur(b, erstelleDadan, { x: DX, y: gV(DX) + 4, massstab: MD, ebene: 62, name: 'dadan' });
    const r1 = figur(b, erstelleBandit, { nr: 2, x: R1X, y: gH(R1X) + 34, massstab: MR, ebene: 58, name: 'raeuber1' });   // der Lange, halb hinter Dadan
    const r2 = figur(b, erstelleBandit, { nr: 1, x: R2X, y: gH(R2X) + 22, massstab: MR, ebene: 60, name: 'raeuber2' });   // der Breite, vor der Tür
    const tuch = ding(b, erstelleTuchbuendel, { massstab: MT, ebene: 65 });
    const ace = ohneBlessuren(figur(b, erstelleAceKind, { x: 0, y: gW(0), massstab: MA, ebene: 62, name: 'ace' }));
    const alle = [garp, dadan, r1, r2, ace];
    ace.pose('stehen'); const aceArme = armWinkel(ace);
    garp.pose('stehen'); const garpArme = armWinkel(garp);

    // Zigarette, die Dadan aus dem Mund fällt (eigene Gruppe über den Figuren)
    const zg = gruppe(b, 66), stummel = new Object3D();
    stummel.add(form(b.stil, [[-26, -4], [14, -4], [14, 4], [-26, 4]], 0xf4efe2, { kontur: 0.4, ordnung: 1 }), form(b.stil, [[14, -4], [26, -4], [26, 4], [14, 4]], 0xe8742c, { kontur: 0.4, ordnung: 2 }));
    zg.add(stummel); stummel.visible = false;
    // Krähen: fünf sitzen am Weg und fliegen auf, wenn Ace kommt (hinter ihm und vor ihm), drei kreisen später über ihm
    const kh = gruppe(b, 56), kv = gruppe(b, 70);
    const KR = [[560, 0, kh], [860, 1, kv], [1210, 2, kh], [1540, 3, kh], [1900, 4, kv], [2230, 5, kh]].map(([dx, i, g]) => ({ dx, i, vorn: g === kv, k: kraehe(b, g) }));
    const KO = [0, 1, 2].map((i) => ({ i, k: kraehe(b, kh) }));

    // ---------------------------------------------------------------- 2. Zeiten: nur über satz() und wort()
    const t13 = satz(13).start, tGarp = wort(13, 'Garp'), tVer = wort(13, 'versteckt'), tRaeub = wort(13, 'Räubern'), tBerg = wort(13, 'Bergen');
    const tDu = satz(14).start, tWild = wort(14, 'wild'), tWoelf = wort(14, 'Wölfen'), tDieb = wort(14, 'Dieben'), tEnde = satz(15).start;
    const tP0 = t13 - 0.6, tP1 = tGarp + 0.3;                                       // Weg auf dem Pfad (läuft über beide Schnitte hinaus)
    const tA0 = tGarp - 0.35, tA1 = tVer - 0.08;                                    // letzte Schritte zur Hütte
    const tHin0 = tVer - 0.02, tHin1 = tVer + 0.3;                                  // Garp hält das Bündel hin
    const tSchreck = tVer + 0.2;                                                    // Dadan und die Räuber erschrecken
    const tFall = tRaeub + 0.3;                                                     // die Zigarette fällt
    const tFinster = tBerg + 0.2;                                                   // Dadan schaut finster auf das Bündel
    const V = 1300;                                                                 // Renntempo im Wald (Pixel je Sekunde, 2360 × Maßstab)
    const tW0 = tWild - 0.5, tW1 = tWoelf + 0.3, WX0 = -2100, WX1 = WX0 + V * (tW1 - tW0);      // Lauf 1 (Mitfahrt)
    const tN0 = tWoelf - 0.4, tN1 = tEnde + 0.75, NX0 = -700, NX1 = NX0 + V * (tN1 - tN0);      // Lauf 2 (nah), läuft über das Szenenende hinaus
    const KX = WX0 + V * 0.5;                                                       // etwa Aces Ort beim Schnitt „wild“

    // ---------------------------------------------------------------- 3. Einstellungen: jede Zeile ein harter Schnitt an einem Wort
    const zP = zoomFuer(garp, 0.57), zH = zoomFuer(garp, 0.48), zW = zoomFuer(ace, 0.5), zN = 1.9;
    const dKopf = nahPunkt(dadan, -8, 0.55);
    // Ort des Bündels in Garps Arm (einmal beim Bau gestellt, für die feste Kamera der Nahaufnahme)
    const trage = (hin, t) => {
      handBei(garp, 'L', mische(-0.1, 0.12, hin), mische(-0.56, -0.5, hin), 2.0); garp.zustand.hand.L = 'offen';
      const nah = t >= tDu && t < tWild;
      tuch.zustand.faust = nah ? 0.55 + 0.45 * weich(t, tDu, tDu + 0.14) : 0.55; tuch.zustand.wackel = nah ? (t - tDu) * 19 : t * 5; tuch.zustand.rot = 0.05 * hin; tuch.neu();
      halten(garp, 'L', tuch.halter, { faust: false, winkel: aufrecht(garp, 'L', 0.18), versatz: [0, -10] });
    };
    ruhe(garp, tDu, { seed: 3, x: GX, y: gV(GX) }); trage(1, tDu); fertig(garp);
    const BP = [tuch.halter.position.x, tuch.halter.position.y];                    // Griff = Unterkante des Bündels
    const E = einstellungen('B01', [
      [t13,    'pfad',    { x: PX0 + 215, y: yMitte(gH(600), zP), zoom: zP, fahrt: [340, 0] }],     // HT Garp: geht mit dem Bündel den Pfad hoch
      [tGarp,  'huette',  { x: 1440, y: yMitte(gV(1300), zH), zoom: zH }],                          // HT: Ankunft, Tür mit Schild im Bild, alle erschrecken
      [tRaeub, 'dadan',   { punch: dKopf, zoom: 1.85 }],                                            // PI → Dadans Gesicht
      [tDu,    'buendel', { punch: [BP[0] - 8, BP[1] + 83], zoom: 2.4 }],                          // PI → Bündel, kleine Faust
      [tWild,  'wald',    { x: KX + 110, y: yMitte(gW(KX), zW), zoom: zW }],                        // MF: Ace rennt (x und y folgen je Bild)
      [tWoelf, 'ace',     { punch: [0, 0], zoom: zN }],                                             // PI → Ace im Lauf (Punkt folgt je Bild)
    ], tEnde);
    const kWald = E.kamListe[E.liste.findIndex((e) => e.name === 'wald')], kAce = E.kamListe[E.liste.findIndex((e) => e.name === 'ace')];
    ruhe(ace, tWild, { seed: 6, x: 0, y: gW(0) }); const aceKopfH = kopfPunkt(ace)[1] - gW(0);       // Kopfhöhe über dem Boden (für die nahe Kamera)

    // ---------------------------------------------------------------- 4. Teile der Handlung
    // Hütte (Einstellungen pfad, huette, dadan, buendel)
    const huette = (t, e) => {
      hu.zeichne(t);
      const n = e.name, pfad = n === 'pfad';
      if (pfad) nur(alle, garp); else if (n === 'dadan') nur(alle, dadan); else if (n === 'buendel') nur(alle, garp); else nur(alle, garp, dadan, r1, r2);
      tuch.halter.visible = n !== 'dadan';
      // --- Garp: geht den Pfad hoch, kommt an der Hütte an, hält das Bündel hin
      const hin = weich(t, tHin0, tHin1);
      if (pfad) { gehen(garp, t, { x0: PX0, x1: PX1, t0: tP0, t1: tP1, seed: 3, y: gH(PX1) }); armeRuhig(garp, garpArme, ['R']); }
      else { gehen(garp, t, { x0: GXA, x1: GX, t0: tA0, t1: tA1, seed: 3, y: gV(GX) }); if (t < tA1) armeRuhig(garp, garpArme, ['R']); }
      garp.wurzel.position.y = (pfad ? gH : gV)(garp.wurzel.position.x);
      if (hin > 0) { garp.knochen.brust.rotation.z -= 0.05 * hin; }                 // beugt sich leicht zu Dadan
      trage(hin, t);
      gefuehl(garp, 'laecheln');
      const bp = punktWelt(garp, 'hand_L', [0, 0]), buendel = [bp[0] + 20, bp[1] + 50];
      if (n === 'buendel') schauZu(garp, buendel, 0.9);
      else if (!pfad) schauZu(garp, kopfPunkt(dadan), 0.8 * weich(t, tA1 - 0.2, tA1 + 0.1));
      // --- Dadan und die Räuber: stehen vor der Hütte, schauen Garp entgegen, erschrecken vor dem Bündel
      if (!pfad && n !== 'buendel') {
        ruhe(dadan, t, { seed: 5, x: DX, y: gV(DX) + 4 });
        const a = erschrecken(dadan, t, tSchreck, { von: buendel, staerke: 0.85, dauer: 1.5, rest: 0.5 });
        const finster = weich(t, tFinster, tFinster + 0.18);
        if (a <= 0.3) gefuehl(dadan, 'ernst');
        if (finster > 0.5) { gefuehl(dadan, 'wut'); dadan.zustand.mundAuf = 0; }
        schauZu(dadan, t < tSchreck ? kopfPunkt(garp) : buendel, 0.9);
        dadan.zustand.zig = t < tFall ? 1 : 0;
        if (n !== 'dadan') {
          ruhe(r1, t, { seed: 8, x: R1X, y: gH(R1X) + 34 }); ruhe(r2, t, { seed: 11, x: R2X, y: gH(R2X) + 22 });
          const a1 = erschrecken(r1, t, tSchreck + 0.07, { von: buendel, staerke: 0.9, dauer: 1.4, rest: 0.5 });
          const a2 = erschrecken(r2, t, tSchreck + 0.13, { von: buendel, staerke: 1.1, dauer: 1.4, rest: 0.5 });
          if (a1 <= 0.3) { gefuehl(r1, 'hohn'); schauZu(r1, kopfPunkt(garp), 0.85); }
          if (a2 <= 0.3) { gefuehl(r2, 'ernst'); schauZu(r2, kopfPunkt(garp), 0.85); }
        }
      }
      // --- Zigarette fällt (nur in der Nahaufnahme von Dadan)
      const uf = t - tFall;
      stummel.visible = n === 'dadan' && uf >= 0;
      if (stummel.visible) { const m = punktWelt(dadan, 'kopf', [-92, 46]); stummel.position.set(m[0] - 30 * uf, m[1] + 60 * uf - 1790 * uf * uf, 0); stummel.rotation.z = Math.PI + 0.1 + 5.5 * uf; stummel.scale.setScalar(MD * 1.25); }
      kam(b, t, E, { ort: hu });
      autoUt(b, pfad || n === 'buendel' ? [garp] : n === 'dadan' ? [dadan] : [garp, dadan, r1, r2]);
      fertig(garp);
      if (!pfad && n !== 'buendel') { fertig(dadan); if (n !== 'dadan') { fertig(r1); fertig(r2); } }
    };

    // Wald (Einstellungen wald, ace): Ace rennt, Krähen fliegen auf
    const wald = (t, e) => {
      wa.zeichne(t);
      nur(alle, ace); tuch.halter.visible = false; stummel.visible = false;
      const nah = e.name === 'ace';
      const lauf = nah ? rennen(ace, t, { x0: NX0, x1: NX1, t0: tN0, t1: tN1, seed: 6, y: gW(NX0) })
        : rennen(ace, t, { x0: WX0, x1: WX1, t0: tW0, t1: tW1, seed: 6, y: gW(WX0) });
      const ax = ace.wurzel.position.x; ace.wurzel.position.y = gW(ax);
      laufArme(ace, lauf, aceArme);
      // Gesicht: erst ernst und schnell, dann schaut er grinsend über die Schulter zurück
      const zurueck = nah ? weich(t, tDieb - 0.1, tDieb + 0.15) : 0;
      gefuehl(ace, zurueck > 0.5 ? 'grinsen' : 'ernst');
      if (zurueck > 0) { const k = kopfPunkt(ace); schauZu(ace, [k[0] - 500, k[1] + 30], 0.8 * zurueck); }
      // Krähen
      // Krähen am Weg: sitzen und picken, fliegen auf, bevor Ace da ist (die vorderen früher, damit sie über seinem Kopf sind, wenn er vorbeikommt)
      for (const { dx, i, vorn, k } of KR) {
        const x0 = KX + dx, y0 = gW(x0) + (vorn ? -70 : 44 + 30 * zufall(77, i)), u = (ax - (x0 - (vorn ? 900 : 620))) / V;
        if (nah) { k.o.visible = false; continue; }
        if (u < 0) k.setze(x0, y0, -1, t, i * 1.9, 1.05);
        else k.setze(x0 + (240 + 130 * zufall(78, i)) * u + 120 * u * u, y0 + 900 * u + 300 * u * u, u, t, i * 1.9, 1.05);
      }
      // drei Krähen fliegen in der nahen Einstellung über ihm mit
      for (const { i, k } of KO) {
        if (!nah) { k.o.visible = false; continue; }
        const u = t - tWoelf + 0.6 + 0.35 * i;
        k.setze(ax - 150 + 190 * i + 50 * (t - tWoelf) * (i - 1), gW(ax) + aceKopfH + 175 + 60 * i + 25 * Math.sin(t * 2.2 + i * 2), u, t, i * 2.3, 0.8);
      }
      // Kamera fährt mit (x und y folgen dem Läufer, der Zoom bleibt fest)
      kWald.x = ax + 110; kWald.y = yMitte(gW(ax + 110), zW);
      kAce.punch = [ax + 70, gW(ax) + aceKopfH - 150];
      kam(b, t, E, { ort: wa });
      autoUt(b, [ace]);
      fertig(ace);
    };

    return {
      zeichne(t) {
        const e = E.bei(t), imWald = e.name === 'wald' || e.name === 'ace';
        zeigeOrt(hu, !imWald); zeigeOrt(wa, imWald);
        if (!imWald) for (const { k } of [...KR, ...KO]) k.o.visible = false;
        if (imWald) wald(t, e); else huette(t, e);
      },
    };
  },
};
