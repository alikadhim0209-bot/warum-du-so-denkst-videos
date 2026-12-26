// sz_B02.js – Szene B02 (Sätze 15–17): Klippe am Abend. Ace fragt Garp, ob er hätte geboren werden sollen. BAUPLAN Abschnitt 5.
// Ort und Faden kommen aus klippeAce (hilf_ace_faeden.js, corvo_berg 'klippe'). Die Bilder von vorn stehen fast am selben Platz wie die Schattenrisse:
// beide sitzen im Gras an der Kante, die Beine hängen hinter dem Rand. Vorn wiegt hohes Gras (eigene Gruppe), so liest man „sitzt im Gras“.
// Einstellungen (jede an einem Wort):
//   1 ues           S15 Anfang    über Garps Schulter auf Ace (Garp von hinten = Schattenriss)
//   2 garp          S15 „Garp“    Reaktionsbild: Garp hört die Frage (neu, weil die echte Stimme langsamer ist)
//   3 ace_gesicht   S15 „geboren“ Punch-in: Ace sieht zu Garp hoch
//   4 garp_spricht  S16           Halbtotale: Garp spricht, seine Hand legt sich auf Aces Kopf
//   5 ace_nah       S17 „Du“      Punch-in: Ace versteht nicht. Bei „nicht“ schaut er aufs Meer.
//   6 faden         S17 „Merk“    beide von hinten am Rand (Faden Klippe, gleiche Kamera wie in klippeAce)
// Untertitel: unten. In jeder Einstellung liegen die Köpfe über dem unteren Schriftband. So schiebt der Kopf-Schutz die Kamera nie,
// und ein Bild allein gerendert ist dasselbe wie im Durchlauf.
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { satz, wort, weich, mische, zufall } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { ruhe, armZu, greifen, schauZu, gefuehl, fertig, kopfPunkt, punktWelt, masse } from '../motor/bewegung_plus.js';
import { figur, autoUt, gruppe, setzeEbene } from './hilf_plus.js';
import { einstellungen, kam, rede, zeig, ohneBlessuren } from './hilf_ace.js';
import { klippeAce, alsSchattenriss } from './hilf_ace_faeden.js';

const seiteVon = (fig, X) => (fig.punkte()['oberarm_' + X].p[0] >= fig.punkte().becken.p[0] ? 1 : -1);   // +1 = Arm X ist im Bild rechts
/** Hand X zum Punkt (Figur-Koordinaten), der Ellbogen zeigt sicher nach außen. Probiert beide Knicke und nimmt den passenden. */
function armAussen(fig, X, ziel, handWinkel = null) {
  const K = fig.knochen, n = ['oberarm_', 'unterarm_', 'hand_'].map((q) => K[q + X]), alt = n.map((q) => q.rotation.z), s = seiteVon(fig, X);
  const probe = (kn) => { n.forEach((q, i) => { q.rotation.z = alt[i]; }); armZu(fig, X, ziel, handWinkel, 1, { knick: kn }); return fig.punkte()['unterarm_' + X].p[0]; };
  const e1 = probe(1), e2 = probe(-1);
  if ((e1 - e2) * s > 0) probe(1);
}
/**
 * Hohes Gras ganz vorn: drei Reihen Halme, jede wiegt für sich im Wind. Deckt das Plateau unter den Sitzenden (sie sitzen IM Gras).
 * yOben = Fuß der hintersten Reihe (Welt). Rückgabe { zeichne(t, an) }.
 */
function grasVorn(b, ebene, yOben) {
  const X0 = -500, X1 = 1700, reihen = [];
  [[0x8a9552, 0, 54], [0x7b8749, -52, 60], [0x6c773f, -110, 68]].forEach(([farbe, dy, hoch], r) => {
    const y = yOben + dy, s = 30 + 5 * r, pts = [[X0, y - 1400]];
    for (let x = X0, i = 0; x < X1; x += s, i++) pts.push([x, y - 6], [x + s * (0.5 + 0.5 * (zufall(41 + r, i) - 0.4)), y + hoch * (0.5 + 0.9 * zufall(51 + r, i))]);
    pts.push([X1, y - 6], [X1, y - 1400]);
    const o = gruppe(b, ebene + r);                                                       // jede Reihe eine eigene Gruppe: sie schiebt sich einzeln
    const kante = pts.map(([x, yy], i) => (i === 0 || i === pts.length - 1 ? [x, yy] : [x, yy + 7]));
    o.add(flaeche(b.stil, kante, 0x2c2a1c, { ordnung: 0 }));                              // dunkle Kante hinter den Halmen
    o.add(flaeche(b.stil, pts, farbe, { ordnung: 1 }));
    reihen.push(o);
  });
  return { zeichne(t, an = true) {
    reihen.forEach((o, r) => { o.visible = !!an; o.position.x = (7 + 4 * r) * Math.sin(t * (1.5 - 0.2 * r) + r * 1.7) + 3 * Math.sin(t * 3.4 + r); o.position.y = 2.5 * Math.sin(t * 2.2 + r * 0.9); });
  } };
}

export const szene = {
  id: 'B02', von: 15, bis: 17, ut: 'auto', stark: ['geboren', 'gelebt', 'Merk'],
  ein: { art: 'iris', punkt: (alt, neu) => neu.sonne() },                    // Kreis öffnet sich um die Sonne
  baue(b) {
    // ---------------------------------------------------------------- 1. Ort, Faden, Figuren
    const kl = klippeAce(b, { besetzung: 'ace_garp', kamera: false }), ort = kl.ort, rand = kl.rand;
    const AX = 730, GX = 350;                                                // von vorn etwas weiter auseinander als im Faden (705 und 395): Garps Arm deckt Ace sonst zu
    const MA = 0.55, MG = 0.55 * 0.7;                                        // Maßstäbe wie im Faden
    const ace = ohneBlessuren(figur(b, erstelleAceKind, { x: AX, y: rand(AX), massstab: MA, ebene: 28, name: 'ace', schatten: false }));
    const garp = figur(b, erstelleGarp, { x: GX, y: rand(GX), massstab: MG, ebene: 29, name: 'garp', schatten: false });
    const sitzY = (f, x) => { const m = Math.abs(f.wurzel.scale.y); return rand(x) + 26 * (m / 0.55) - masse(f).hueft.L[1] * m; };   // Hüfte knapp über der Graskante (wie klippeAce)
    const AY = sitzY(ace, AX), GY = sitzY(garp, GX);
    ace.wurzel.position.y = AY; garp.wurzel.position.y = GY;
    const kA0 = kopfPunkt(ace), kG0 = kopfPunkt(garp);                       // Köpfe am Sitzplatz (für die festen Kameras)
    // Garp von hinten, groß im Vordergrund (nur für „über die Schulter“). Nicht angemeldet: kein Kopf-Schutz, kein Messrahmen.
    const garpV = erstelleGarp(b.stil, { x: 402, y: -572, massstab: 0.6243 });
    garpV.name = 'garp_vorn'; b.ebene(garpV.wurzel, 80); setzeEbene(garpV, 80); alsSchattenriss(garpV);
    const gras = grasVorn(b, 82, 410);

    // ---------------------------------------------------------------- 2. Zeiten (nur satz und wort)
    const t15 = satz(15).start, tFragst = wort(15, 'fragst'), tGarp = wort(15, 'Garp'), tOb = wort(15, 'ob'), tUeber = wort(15, 'überhaupt'), tGeb = wort(15, 'geboren');
    const t16 = satz(16).start, tErst = wort(16, 'erst'), tWenn = wort(16, 'wenn'), tGelebt = wort(16, 'gelebt'), t16e = satz(16).ende;
    const tDu = wort(17, 'Du'), tNicht = wort(17, 'nicht'), tMerk = wort(17, 'Merk'), tEnde = satz(18).start;

    // ---------------------------------------------------------------- 3. Einstellungen (feste Kameras: beide sitzen, niemand läuft)
    const E = einstellungen('B02', [
      [t15,   'ues',          { x: kA0[0] - 56, y: kA0[1] - 6, zoom: 1.8 }],                 // über Garps Schulter auf Ace
      [tGarp, 'garp',         { punch: [kG0[0] + 40, kG0[1] - 7], zoom: 2.1 }],              // Garp hört die Frage
      [tGeb,  'ace_gesicht',  { punch: [kA0[0] - 28, kA0[1] - 12], zoom: 1.95 }],              // Ace sieht zu Garp hoch
      [t16,   'garp_spricht', { x: (kA0[0] + kG0[0]) / 2 - 16, y: kA0[1] + 6, zoom: 1.55 }], // Garp spricht, Hand auf Aces Kopf
      [tDu,   'ace_nah',      { punch: [kA0[0] + 45, kA0[1] - 6], zoom: 1.8 }],              // Ace versteht nicht
      [tMerk, 'faden',        { x: kl.kam.x, y: kl.kam.y, zoom: kl.kam.zoom, ruhig: true }],  // von hinten am Rand (Faden)
    ], tEnde);

    /** Sitzt im Gras an der Kante: Hüfte knapp über dem Rand, Hände stützen neben der Hüfte (im Gras), Ellbogen außen. */
    const sitz = (f, t, x, y, seed, [ax, ay]) => {
      ruhe(f, t, { seed, x, y, staerke: 0.5, blick: false });
      const M = masse(f);
      for (const X of ['L', 'R']) { const s = seiteVon(f, X), W = f.punkte(), hp = W['oberschenkel_' + X].p, h = W['oberarm_' + X].p; armAussen(f, X, [h[0] + s * ax * M.f, hp[1] + ay * M.f], s * 0.35); }
      f.zustand.wind = 0.45 + 0.3 * Math.sin(t * 1.6 + seed) + 0.15 * Math.sin(t * 3.7 + seed * 2);
    };

    return {
      sonne: () => b.zuBild(ort.anker.sonne[0], ort.anker.sonne[1], 0.08),   // die Sonne liegt in der Himmel-Schicht (Parallaxe 0,08)
      zeichne(t) {
        const e = E.bei(t).name, faden = e === 'faden', ues = e === 'ues';
        // wer ist zu sehen (hart, je Einstellung)
        zeig([kl.fig.ace, kl.fig.garp], faden);
        zeig(ace, !faden && e !== 'garp'); zeig(garp, e === 'garp' || e === 'garp_spricht' || e === 'ace_nah');
        garpV.wurzel.visible = ues;
        kl.zeichne(t, { neig: 0.55 * weich(t, tMerk + 0.15, tMerk + 0.95) });               // Ort + Schattenrisse (Faden)
        gras.zeichne(t, !faden);

        // ---------------------------------------------------------------- Grundhaltung: beide sitzen
        sitz(ace, t, AX, AY, 6, [34, 62]); sitz(garp, t, GX, GY, 9, [62, 10]);
        const kA = kopfPunkt(ace), kG = kopfPunkt(garp), mA = Math.abs(ace.wurzel.scale.y);

        // ---------------------------------------------------------------- Garp
        const kHin = weich(t, tOb, tOb + 0.45);                                             // Garp dreht den Kopf zu Ace
        const kHand = weich(t, tErst, tWenn + 0.05) * (1 - weich(t, tDu + 0.1, tDu + 0.6)); // Hand auf Aces Kopf, bei „Du“ wieder weg
        const wusch = weich(t, tGelebt - 0.1, tGelebt + 0.1) * (1 - weich(t, tDu - 0.2, tDu));   // zaust das Haar
        rede(garp, t, 16, { geste: false, seed: 4 });
        gefuehl(garp, t >= t16e + 0.05 ? 'laecheln' : t >= tUeber && t < t16 ? 'ernst' : 'neutral');
        if (t < t16) garp.zustand.braue = { hoch: mische(0, 0.45, weich(t, tUeber, tUeber + 0.2)), zorn: mische(0, 0.3, weich(t, tGeb, tGeb + 0.3)) };
        schauZu(garp, [kA[0], kA[1] + 20], kHin);
        if (kHand > 0) {
          // Weg der Hand: erst hoch vor die eigene Schulter (Ellbogen außen), dann im Bogen von oben auf Aces Kopf.
          // So wischt der Arm nie quer über Aces Körper oder Gesicht.
          const S = punktWelt(garp, 'oberarm_L'), mG = Math.abs(garp.wurzel.scale.y);
          const Z = [kA[0] - 22 * mA + 8 * wusch * Math.sin(t * 11), kA[1] + masse(ace).kopfH * 0.5 * mA + 10];
          const B1 = [S[0] + 120 * mG, S[1] + 110 * mG], C = [Z[0] - 110 * mG, Z[1] + 150 * mG];
          const q = weich(kHand, 0.3, 1), u = 1 - q;
          const ziel = [u * u * B1[0] + 2 * u * q * C[0] + q * q * Z[0], u * u * B1[1] + 2 * u * q * C[1] + q * q * Z[1]];
          greifen(garp, 'L', ziel, weich(kHand, 0, 0.45), { handWinkel: mische(2.2, 0.75, weich(q, 0.2, 0.9)), knick: -1, hand: 'offen' });
          garp.zustand.arm.L = 'vor';
        }

        // ---------------------------------------------------------------- Ace
        const kFrag = weich(t, tFragst - 0.1, tFragst + 0.4);                               // Ace dreht sich zu Garp
        const kMeer = weich(t, tNicht - 0.05, tNicht + 0.45);                               // Ace schaut wieder aufs Meer
        const kDruck = weich(t, tWenn - 0.1, tWenn + 0.1) * (1 - weich(t, tDu + 0.1, tDu + 0.5));   // die Hand drückt den Kopf leicht herunter
        const kRaetsel = weich(t, tDu - 0.2, tDu + 0.1) * (1 - 0.6 * kMeer);                // er versteht nicht
        gefuehl(ace, 'neutral'); ace.zustand.traenen = 0;
        ace.zustand.mund = t < t16 ? 'finsterM' : 'ernst';                             // Mund bleibt zu (Ace sagt in dieser Szene nichts)
        ace.zustand.braue = { hoch: mische(mische(0.1, 0.45, weich(t, tWenn, tWenn + 0.15)), 0.1, kRaetsel), zorn: mische(mische(-0.75, -0.2, weich(t, t16, t16 + 0.3)), 0.95, kRaetsel) };
        schauZu(ace, [kG[0], kG[1] + 10], kFrag * (1 - kMeer));
        if (kMeer > 0) { const Z = ace.zustand; Z.blick = [mische(Z.blick[0], 0.12, kMeer), mische(Z.blick[1], -0.32, kMeer)]; }
        ace.knochen.kopf.rotation.z += 0.11 * kRaetsel - 0.05 * kDruck;
        ace.knochen.hals.rotation.z += -0.03 * kDruck;
        ace.knochen.becken.position.y -= 7 * masse(ace).f * kDruck;
        if (kDruck > 0) ace.zustand.lid = Math.min(ace.zustand.lid, 1 - 0.55 * weich(t, tWenn - 0.05, tWenn + 0.1) * (1 - weich(t, tWenn + 0.3, tWenn + 0.6)));

        // ---------------------------------------------------------------- Garp von hinten im Vordergrund (nur ÜS)
        if (ues) { ruhe(garpV, t, { seed: 13, staerke: 0.5, blick: false }); garpV.zustand.wind = 0.4 + 0.3 * Math.sin(t * 1.5 + 2); fertig(garpV); }

        // ---------------------------------------------------------------- Kamera, Untertitel, zeichnen
        kam(b, t, E, { ort });
        autoUt(b, [ace, garp, kl.fig.ace, kl.fig.garp]);
        fertig(ace); fertig(garp);
      },
    };
  },
};
