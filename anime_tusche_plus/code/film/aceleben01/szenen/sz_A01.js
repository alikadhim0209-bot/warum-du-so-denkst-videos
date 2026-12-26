// sz_A01.js – Szene A01 (Sätze 1–5): Kneipengasse am Abend. Ace (Kind) stellt drei Fremden seine Frage, sie lachen, er schlägt zu.
// BAUPLAN Abschnitt 5, Zeile A01. Bild 0 ist das Startbild (Faden startbildAce, gleich dem letzten Bild von I07).
// Einstellungen (jede ein harter Schnitt an einem Wort, echte Zeiten aus daten/zeiten.json):
//   start   Satz 1 Anfang     GK alle mit Fass (Startbild, Totale)          kind    S1 „alt“      Ace ganz, Fass mit Zeichen
//   kinn    S1 „Fremden“      Punch-in: Ace ab der Hüfte, er hebt das Kinn  rede    S2 Anfang     noch näher: Aces Gesicht, er spricht nach oben
//   ues     S2 „Piratenkönig“ über Aces Schulter (Schattenriss): die Männer drehen sich um und hören zu
//   unten   S3 „lachen“       Männer von unten (zweiter Satz Männer im Ort-Teil 'unten'), sie lachen, einer hebt den Krug
//   hohn    S4 „leben“        Punch-in Gesicht des Mannes, er beugt sich herunter
//   schlag  S5 „zu“           Ace holt aus und schlägt, Staubwolke          kisten  S5 „jedes“    Männer liegen flach bei den Kisten, Katze flieht
// Der Schlag selbst ist nie zu sehen (Staubwolke). Kein Blut, keine Wunde. Münder: nur Ace (Satz 2) und der Mann (Satz 4) sprechen.
// Kamera: 'kind' und 'unten' über kam() (mit Kopf-Schutz), alle anderen fest über b.schaue (Nahbild bleibt nah, nichts pumpt).
// Probe für das Bild nach dem Ende: szenen/_sz_A01_rand.js  (o=test:sz_A01_rand).
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';
import { erstelleBierkrug } from '/flach2d/dinge_plus.js';
import { chaikin } from '../flach2d/form2d.js';
import { baue as baueStadt } from '../orte/stadt_am_berg.js';
import { form } from '../motor/effekte2d.js';
import { satz, wort, weich, klemme, mische, ease, easeAus, zufall } from '../motor/zeit.js';
import { ruhe, armZu, halten, schauZu, gefuehl, mitGewicht, haltFuesse, liegen, fertig, kopfPunkt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt, gruppe, setzeEbene } from './hilf_plus.js';
import { einstellungen, kam, rede, spricht, zeig, zeigeOrt, zoomFuer, ohneBlessuren } from './hilf_ace.js';
import { startbildAce, loopU, WELT0, alsSchattenriss } from './hilf_ace_faeden.js';
import { ding } from './hilf_faeden.js';

const TAU = Math.PI * 2;
const STAUB = 0xe6d2a8, STAUB_D = 0xcdb488;

/** Hand X zum Punkt (Figur-Koordinaten), der Ellbogen zeigt nach außen. Probiert beide Beugeseiten und nimmt die passende. */
function armAussen(fig, X, ziel, handWinkel = null) {
  const K = fig.knochen, n = ['oberarm_', 'unterarm_', 'hand_'].map((q) => K[q + X]), alt = n.map((q) => q.rotation.z), s = X === 'L' ? 1 : -1;
  const probe = (kn) => { n.forEach((q, i) => { q.rotation.z = alt[i]; }); armZu(fig, X, ziel, handWinkel, 1, { knick: kn }); return fig.punkte()['unterarm_' + X].p[0]; };
  const e1 = probe(1), e2 = probe(-1);
  if ((e1 - e2) * s > 0) probe(1);
  return fig;
}

/** Staubwolke aus deckenden Bällchen mit Tuscherand. zeichne(t, t0, [x, y], { dauer, radius, hoch, groesse }). Hängt nur an t. */
function wolke(b, ebene, n, seed, kontur = 0.5) {
  const g = gruppe(b, ebene), ms = [];
  const ball = Array.from({ length: 56 }, (_, i) => { const a = (i / 56) * TAU, r = 0.84 + 0.24 * Math.abs(Math.sin(a * 3.5 + 0.4)); return [Math.cos(a) * r * 48, Math.sin(a) * r * 40]; });   // runde Wölkchen mit 7 Bäuchen
  for (let i = 0; i < n; i++) { const m = form(b.stil, ball, i % 3 === 1 ? STAUB_D : STAUB, { kontur, ordnung: i }); g.add(m); ms.push(m); }
  g.visible = false;
  return { gruppe: g, zeichne(t, t0, p, { dauer = 0.9, radius = 120, hoch = 60, groesse = 1 } = {}) {
    const u = (t - t0) / dauer, an = u > 0 && u < 1; g.visible = an; if (!an) return;
    const auf = easeAus(klemme(u / 0.22)), weg = 1 - ease(klemme((u - 0.6) / 0.4));
    ms.forEach((m, i) => {
      const a = (i / n) * TAU + zufall(seed, i) * 1.2, r = radius * (0.25 + 0.75 * auf) * (0.25 + 0.75 * zufall(seed + 1, i));
      m.position.set(p[0] + Math.cos(a) * r + 20 * u * Math.cos(a), p[1] + Math.sin(a) * r * 0.62 + hoch * u * (0.4 + zufall(seed + 2, i)), 0);
      m.scale.setScalar(Math.max(1e-3, groesse * (0.55 + 0.6 * auf) * (0.6 + 0.6 * zufall(seed + 3, i)) * weg)); m.rotation.z = a + u * (i % 2 ? 1 : -1);
    });
  } };
}

/** Kleine gelbe Sterne: kreisen über einem Kopf (benommen) oder spritzen vom Treffpunkt weg. */
function sterne(b, ebene, n) {
  const g = gruppe(b, ebene), ms = [];
  const st = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU + Math.PI / 2, r = i % 2 ? 9 : 22; return [Math.cos(a) * r, Math.sin(a) * r]; });
  for (let i = 0; i < n; i++) { const m = form(b.stil, st, 0xffd84a, { kontur: 0.5, ordnung: i }); g.add(m); ms.push(m); }
  g.visible = false;
  return { gruppe: g, ms,
    kreise(t, p, an, gr = 1) { g.visible = !!an; if (!an) return; ms.forEach((m, i) => { const a = t * 4.2 + (i / n) * TAU; m.visible = true; m.position.set(p[0] + Math.cos(a) * 46 * gr, p[1] + Math.sin(a) * 13 * gr, 0); m.rotation.z = t * 3 + i; m.scale.setScalar(gr * (0.8 + 0.25 * Math.sin(a))); }); },
    spritze(t, t0, p, dauer = 0.35) { const u = (t - t0) / dauer, an = u > 0 && u < 1; g.visible = an; if (!an) return; ms.forEach((m, i) => { const a = -1.1 + (i / (n - 1)) * 2.9, r = 60 + 330 * easeAus(u); m.visible = true; m.position.set(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.8, 0); m.rotation.z = a + u * 5; m.scale.setScalar(2.2 * (1 - u * u)); }); } };
}

export const szene = {
  id: 'A01', von: 1, bis: 5, ut: 'auto', stark: ['Frage', 'Piratenkönig', 'Sohn', 'lachen', 'leben', 'zu'],
  ein: null,                                                             // erste Szene des Films: kein Übergang. Der Loop aus I07 ist bildgleich (Startbild).
  baue(b) {
    // ---------- Zeiten (nur satz/wort)
    const t1 = satz(1).start, tAlt = wort(1, 'alt'), tFremd = wort(1, 'Fremden'), tWas = satz(2).start, tKoenig = wort(2, 'Piratenkönig'), tSohn = wort(2, 'Sohn');
    const tMaenner = wort(3, 'Männer'), tLachen = wort(3, 'lachen'), tDer = satz(4).start, tNicht = wort(4, 'nicht'), tLeben = wort(4, 'leben');
    const tZu = wort(5, 'zu'), tJedes = wort(5, 'jedes'), tEnde = satz(6).start;
    const tTreff = tZu + 0.2;                                            // Treffer: 6 Bilder nach dem Schnitt, von der Staubwolke verdeckt
    const tLand = [tTreff + 0.5, tTreff + 0.58, tTreff + 0.66];          // Landung der drei Männer bei den Kisten

    // ---------- Ort 1 (Gasse von vorn) mit dem Startbild: Ace, drei Männer, Krug, Fass mit Zeichen
    const sb = startbildAce(b, { baueOrt: baueStadt, ortOpt: { teil: 'gasse', zeit: 'abend', katzeFlieht: WELT0 + tLand[0] - 0.12, kistenStoss: WELT0 + tLand[0] } });
    const ort = sb.ort, ace = sb.ace, [m1, m2, m3] = sb.maenner, P = sb.plaetze, BO = ort.boden ?? 400;
    ohneBlessuren(ace);                                                   // Regel: kein verletztes Kind (keine Kratzer, keine Narbe in der Braue)
    // ---------- Ort 2 (dieselbe Gasse von unten) mit einem zweiten Satz Männer (größer, Blick von unten)
    const ortU = legeOrt(b, baueStadt, { teil: 'unten', zeit: 'abend' }), AU = ortU.anker;
    const MU = 0.56;
    const u1 = figur(b, erstelleHafenpirat, { x: AU.fremde_1[0], y: AU.fremde_1[1], massstab: MU, ebene: 58, name: 'mann_1u', nr: 3 });
    const u2 = figur(b, erstelleHafenpirat, { x: AU.fremde_2[0], y: AU.fremde_2[1], massstab: MU, ebene: 56, name: 'mann_2u', nr: 1 });
    const u3 = figur(b, erstelleHafenpirat, { x: AU.fremde_3[0], y: AU.fremde_3[1], massstab: MU, ebene: 60, name: 'mann_3u', nr: 2 });
    const krugU = ding(b, erstelleBierkrug, { massstab: MU * 0.5, ebene: 57 }); 
    // ---------- Aces Hinterkopf für den Blick über die Schulter: Schattenriss, groß im Vordergrund. Bewusst NICHT über figur() (kein Kopf-Schutz, kein Messrahmen).
    const sil = erstelleAceKind(b.stil, { x: 0, y: 0, massstab: 1.0, rohr: true });
    b.ebene(sil.wurzel, 80); setzeEbene(sil, 80); alsSchattenriss(sil, 0x241a26);
    sil.wurzel.scale.x *= -1;                                             // von hinten gesehen: Rohr auf der anderen Bildseite
    // ---------- Staub und Sterne
    const wTreff = wolke(b, 72, 18, 11, 0.2), wLand = [0, 1, 2].map((i) => wolke(b, 73, 9, 31 + 7 * i, 0.33)), wFuss = wolke(b, 63, 6, 5);
    const stTreff = sterne(b, 74, 6), stKopf = [0, 1, 2].map(() => sterne(b, 74, 3));

    // ---------- Einstellungen
    const kamS = sb.kam, zKind = zoomFuer(ace, 0.56);
    const KA = [P.ace[0] - 2, P.ace[1] + 491], KU = [AU.fremde_1[0], AU.fremde_1[1] + 773];   // Kopfmitte von Ace (Gasse) und vom linken Mann (von unten), fest: die Kamera hängt nicht am wippenden Kopf
    const E = einstellungen('A01', [
      [t1,      'start',  { x: kamS.x, y: kamS.y, zoom: kamS.zoom, weit: true, ruhig: true }],      // Startbild (wird je Bild mit sb.schaue() genau gesetzt)
      [tAlt,    'kind',   { x: P.ace[0] - 85, y: P.ace[1] + 300, zoom: zKind }],                    // Ace ganz, Fass mit Zeichen links
      [tFremd,  'kinn',   { x: KA[0] - 78, y: KA[1] - 82, zoom: 3.0 }],                             // Punch-in: Ace ab der Hüfte, er hebt das Kinn
      [tWas,    'rede',   { x: KA[0] - 25, y: KA[1] - 75, zoom: 4.6 }],                             // noch näher: Aces Gesicht, er spricht nach oben
      [tKoenig, 'ues',    { x: 715, y: BO + 430, zoom: 1.3 }],                                      // über die Schulter auf die Männer
      [tLachen, 'unten',  { x: 590, y: 905, zoom: 1.09 }],                                          // Männer von unten
      [tLeben,  'hohn',   { x: KU[0] - 36, y: KU[1] - 138, zoom: 3.3 }],                            // Punch-in: Gesicht des Mannes, er beugt sich herunter
      [tZu,     'schlag', { x: 375, y: BO + 330, zoom: zoomFuer(ace, 0.47) }],                      // Ace schlägt, Staubwolke
      [tJedes,  'kisten', { x: 1195, y: 640, zoom: 1.1 }],                                         // Männer landen bei den Kisten
    ], tEnde);

    // Landeplätze bei den Kisten: [Fußpunkt x, y, Richtung (+1 = Kopf nach rechts)]. Hinten = großes y und tiefe Ebene (m2 56, m1 58, m3 60).
    const LAND = [[1710, 140, -1], [820, 345, 1], [840, -65, 1]];
    const flug = (i, t) => {                                               // Bahn von Mann i: 0 = steht noch, k 0…1 = fliegt, danach liegt er
      const s = [P.m1, P.m2, P.m3][i], z = LAND[i], ta = tTreff + 0.03 * i, tl = tLand[i], k = klemme((t - ta) / (tl - ta));
      const r = z[2];
      return { k, da: t >= ta, liegt: t >= tl, nach: t - tl, x: mische(s[0], z[0], k), y: mische(s[1], z[1], k) + 520 * 4 * k * (1 - k) * 0.5, r };
    };

    function lachen(f, t, k, seed) {                                       // Körper schüttelt sich vor Lachen (kein Sprechen)
      if (k <= 0) return; const K = f.knochen, M = masse(f), s = Math.sin(t * 15 + seed), s2 = Math.sin(t * 7.3 + seed * 2);
      haltFuesse(f, () => { K.becken.position.y -= (4 + 4 * Math.abs(s)) * M.f * k; K.brust.rotation.z += 0.022 * s * k; });
      K.kopf.rotation.z += (0.05 * s2 + 0.025 * s) * k; K.oberarm_L.rotation.z += 0.03 * s * k; K.oberarm_R.rotation.z -= 0.03 * s * k;
    }

    return { zeichne(t) {
      const u = loopU(t, 'anfang'), e = E.bei(t), n = e.name, w = u + WELT0;
      const unten = n === 'unten' || n === 'hohn', kisten = n === 'kisten', ues = n === 'ues';

      // ================= Startbild: genau der Faden (Bild 0 = letztes Bild von I07) =================
      if (n === 'start') {
        zeigeOrt(ort, true); zeigeOrt(ortU, false); ort.zeigeVordergrund?.(true);
        zeig([ace, m1, m2, m3], true); zeig([u1, u2, u3], false); sil.wurzel.visible = false; sb.krug.halter.visible = true; krugU.halter.visible = false;
        for (const x of [wTreff, wFuss, ...wLand, stTreff, ...stKopf]) x.gruppe.visible = false;
        sb.stelle(u); sb.fertig(); sb.schaue();
        autoUt(b, [ace, m1, m2, m3]);
        return;
      }

      // ================= Ort und Sichtbarkeit =================
      zeigeOrt(ort, !unten); zeigeOrt(ortU, unten); ort.zeigeVordergrund?.(!kisten);
      zeig([m1, m2, m3], !unten); zeig(ace, !unten && !ues && !kisten); zeig([u1, u2, u3], unten);
      sil.wurzel.visible = ues; sb.krug.halter.visible = !unten; krugU.halter.visible = unten;

      // ================= Gasse von vorn: Grundstellung aller vier aus dem Faden =================
      const kDreh = [weich(t, tKoenig + 0.1, tKoenig + 0.5), weich(t, tKoenig + 0.5, tKoenig + 0.95), weich(t, tKoenig + 0.95, tKoenig + 1.4)];
      const krugHoch = n === 'schlag' ? 1 : 0;
      sb.stelle(u, { krug: krugHoch });
      if (!unten) {
        // --- Ace
        const kKinn = weich(t, tFremd + 0.12, tFremd + 0.55);
        if (kKinn > 0) { const K = ace.knochen, Z = ace.zustand; K.kopf.rotation.z += 0.07 * kKinn; K.hals.rotation.z += 0.03 * kKinn; K.kopf.position.y += 7 * kKinn; K.brust.rotation.z -= 0.025 * kKinn; Z.blick = [Z.blick[0], Z.blick[1] + 0.3 * kKinn]; Z.braue = { hoch: -0.35 - 0.1 * kKinn, zorn: 0.85 + 0.2 * kKinn }; }
        gefuehl(ace, n === 'schlag' ? 'wut' : 'ernst');
        const redet = rede(ace, t, 2, { geste: false, seed: 4, staerke: 0.8 });
        if (redet) { const Z = ace.zustand; Z.blick = [Z.blick[0], Z.blick[1] + 0.25]; Z.lid = 1; Z.braue = { hoch: -0.45, zorn: 1.05 }; if (Z.mundAuf >= 0.12) Z.mund = 'traurig'; }   // trotzig, nicht fröhlich: Augen offen, Brauen tief
        schauZu(ace, kopfPunkt(n === 'schlag' ? m1 : n === 'rede' ? m2 : m1), 1);

        // --- Männer: drehen sich bei „Piratenkönig“ nacheinander zu Ace und hören zu (Münder zu), ab „Männer“ kommt der Hohn
        [m1, m2, m3].forEach((m, i) => {
          const k = kDreh[i];
          if (k > 0) { schauZu(m, kopfPunkt(ace), k); if (k > 0.5) gefuehl(m, t >= tMaenner + 0.1 * i ? 'hohn' : i === 1 ? 'neutral' : 'ernst'); }
        });
        if (t >= tSohn && t < tMaenner) { for (const m of [m1, m3]) { const Z = m.zustand; if (Z.braue) Z.braue = { ...Z.braue, hoch: 0.8 }; } }
      }

      // ================= Blick über die Schulter: Schattenriss von Aces Hinterkopf =================
      if (ues) {
        ruhe(sil, w, { seed: 11, x: 372, y: -330, blick: false, staerke: 0.5 });
        mitGewicht(sil, 1, () => sil.pose('rohr_schulter'));
        sil.zustand.wind = 0.3 * Math.sin(w * 1.3 + 2) + 0.18 * Math.sin(w * 3.1 + 1); sil.knochen.kopf.rotation.z += 0.012 * Math.sin(w * 0.9 + 0.4);
        fertig(sil);
      }

      // ================= Gasse von unten: die Männer lachen, einer hebt den Krug, dann spricht der linke (Satz 4) =================
      ruhe(u1, t, { seed: 41, x: AU.fremde_1[0], y: AU.fremde_1[1] }); ruhe(u2, t, { seed: 42, x: AU.fremde_2[0], y: AU.fremde_2[1] }); ruhe(u3, t, { seed: 43, x: AU.fremde_3[0], y: AU.fremde_3[1] });
      if (unten) {
        ortU.zeichne?.(w);
        const mund4 = spricht(4, t), kBeug = weich(t, tNicht, tLeben + 0.25);
        const kL = 1 - 0.75 * weich(t, tDer - 0.15, tDer + 0.2);              // Lachen klingt ab, wenn der Mann spricht
        // u1: Faust in der Hüfte (Seite zu Ace), spricht Satz 4 und beugt sich herunter
        { const M = masse(u1), h = u1.punkte().oberarm_R.p; armAussen(u1, 'R', [h[0] - 34 * M.f, h[1] - (M.OA + M.UA) * 0.6], 0.5); u1.zustand.hand.R = 'faust'; }
        lachen(u1, t, kL * (1 - kBeug), 1);
        if (kBeug > 0) { const K = u1.knochen, M = masse(u1); haltFuesse(u1, () => { K.becken.position.y -= 45 * M.f * kBeug; K.becken.position.x += 26 * M.f * kBeug; K.brust.rotation.z -= 0.09 * kBeug; }); K.kopf.rotation.z -= 0.1 * kBeug; K.hals.rotation.z -= 0.05 * kBeug; K.kopf.position.y -= 14 * M.f * kBeug; }
        gefuehl(u1, t < tDer - 0.1 ? 'lachen' : 'hohn'); rede(u1, t, 4, { geste: false, seed: 7 });
        // u2: hebt den Krug (Hand im Bild links), lacht
        { const M = masse(u2), h = M.schulter.R, Lg = M.OA + M.UA, k = n === 'hohn' ? 0 : weich(t, tLachen + 0.15, tLachen + 0.6);   // im Nahbild danach hält er den Krug unten (Schnitt)
          const ph = mische(5.05, 1.95, k), rr = mische(0.6, 0.9, k) * Lg;           // Hand kreist außen um die Schulter: unten am Bauch → hoch über den Kopf des Nachbarn
          armAussen(u2, 'R', [h[0] + rr * Math.cos(ph), h[1] + rr * Math.sin(ph) + 5 * M.f * Math.sin(t * 1.9)], Math.PI);
          const a = u2.punkte().hand_R.a; halten(u2, 'R', krugU.halter, { winkel: -a - (0.08 + 0.04 * Math.sin(t * 1.9) - 0.22 * k) });
          if (k > 0.4) u2.zustand.arm.R = 'vor'; }
        lachen(u2, t, kL, 2); gefuehl(u2, mund4 ? 'hohn' : 'lachen');
        // u3: Daumen im Gürtel, lacht
        { const M = masse(u3), h = u3.punkte().oberarm_L.p; armAussen(u3, 'L', [h[0] + 20 * M.f, h[1] - (M.OA + M.UA) * 0.62], -0.5); u3.zustand.hand.L = 'faust'; }
        lachen(u3, t, kL, 3); gefuehl(u3, mund4 ? 'hohn' : 'lachen');
        for (const m of [u1, u2, u3]) schauZu(m, [540, 330], 1);              // sie sehen herunter (zu Ace, zur Kamera)
      }

      // ================= Schlag, Staubwolke, Flug zu den Kisten =================
      const nachZu = t >= tZu;
      if (nachZu && !unten) {
        // --- Ace: holt aus (Rohr hoch auf seiner Seite), schlägt nach vorn unten. Die rechte Hand bleibt auf ihrer Körperseite.
        const kAus = 1 - weich(t, tZu + 0.1, tTreff), kHieb = weich(t, tZu + 0.1, tTreff + 0.02), kSenk = weich(t, tTreff + 0.25, tTreff + 0.7);
        const K = ace.knochen, Z = ace.zustand;
        haltFuesse(ace, () => { K.becken.position.x += mische(-22, 34, kHieb) - 14 * kSenk; K.becken.position.y -= 14 * kHieb * (1 - kSenk); K.brust.rotation.z += mische(0.1, -0.12, kHieb) + 0.08 * kSenk; });
        // Hand: hinten oben (Arm fast gestreckt) → außen herum nach unten → vorn an die eigene Seite. Der Arm bleibt lang, die Hand kreuzt nie die Körpermitte.
        const sh = masse(ace).schulter.R, Lg = masse(ace).OA + masse(ace).UA, ph = mische(2.36, 4.94, kHieb), rr = mische(0.87, 0.64, kHieb) * Lg;
        const hx = mische(sh[0] + rr * Math.cos(ph), -150, kSenk), hy = mische(sh[1] + rr * Math.sin(ph), 430, kSenk);
        armAussen(ace, 'R', [hx, hy], null);
        Z.hand.R = 'faust'; Z.arm.R = 'vor'; Z.halt.R = 'rohr'; Z.haltHinten = kAus > 0.5; Z.rohrLang = [70, 680];
        Z.haltW.R = kHieb < 1 ? mische(-0.75, 1.22 - TAU, kHieb) : mische(1.22, 2.6, kSenk);   // Rohr: hinten hoch → schwingt unten durch → zeigt nach vorn oben
        armZu(ace, 'L', [mische(150, 175, kHieb), mische(470, 430, kHieb)], null, 1, { knick: 1 }); Z.hand.L = 'faust';
        gefuehl(ace, 'wut');
      }
      if (nachZu && !unten) {
        const figs = [m1, m2, m3];
        figs.forEach((m, i) => {
          const f = flug(i, t), Z = m.zustand, K = m.knochen;
          if (!f.da) {                                                       // vor dem Treffer: der vordere Mann beugt sich herunter (Hohn), die anderen lachen
            if (i === 0) { const M = masse(m); haltFuesse(m, () => { K.becken.position.y -= 34 * M.f; K.becken.position.x -= 14 * M.f; K.brust.rotation.z += 0.06; }); K.kopf.rotation.z += 0.1; gefuehl(m, 'hohn'); }
            else { lachen(m, t, 1, i); gefuehl(m, 'lachen'); }
            schauZu(m, kopfPunkt(ace), 1);
            return;
          }
          ruhe(m, t, { seed: 31 + i, x: f.x, y: f.y, blick: false });
          if (!f.liegt) {                                                    // fliegt: Arme rudern, Körper kippt in die Waagrechte
            for (const [X, s] of [['L', 1], ['R', -1]]) { K['oberarm_' + X].rotation.z += s * (1.9 + 0.3 * Math.sin((t - tTreff) * 24 + s + i)); K['unterarm_' + X].rotation.z += s * 0.45; Z.hand[X] = 'offen'; K['oberschenkel_' + X].rotation.z += s * 0.16 + 0.12 * Math.sin((t - tTreff) * 20 + s * 2 + i); }
            gefuehl(m, 'schreck'); Z.mundAuf = 0.7;
            liegen(m, ease(f.k), { richtung: f.r });
          } else {                                                           // liegt flach, Beine in Körperrichtung, Arme auf ihrer Seite
            liegen(m, 1, { richtung: f.r });
            { const M = masse(m); for (const [X, sx] of [['L', 1], ['R', -1]]) armZu(m, X, [sx * (Math.abs(M.schulter[X][0]) + (12 + 5 * i) * M.f), M.schulter[X][1] - (M.OA + M.UA) * (0.985 - 0.01 * i)], 0, 1, { knick: sx }); }   // Arme eng am Körper, jede Hand auf ihrer Seite
            Z.hand.L = Z.hand.R = 'locker';
            gefuehl(m, 'traurig'); Z.mundAuf = 0; m.lider?.(0.04); Z.blick = [0, 0];                    // benommen: Augen zu, Mund zu. Keine Wunde.
            const mm = Math.abs(m.wurzel.scale.y);
            m.wurzel.position.y += 20 * mm / 0.46 * Math.abs(Math.sin(f.nach * 13)) * Math.exp(-f.nach * 9);
          }
        });
        // Krug: fliegt aus der Hand, landet vorn und kullert aus
        if (t >= tTreff) {
          m2.__haelt = (m2.__haelt ?? []).filter((h) => h.ding !== sb.krug.halter);
          const kk = klemme((t - tTreff) / 0.75), kx = mische(P.m2[0] - 60, 1230, kk), ky = kk < 1 ? mische(BO + 520, -150, kk) + 420 * 4 * kk * (1 - kk) * 0.5 : -150 + 26 * Math.abs(Math.sin((t - tTreff - 0.75) * 11)) * Math.exp(-(t - tTreff - 0.75) * 5);
          sb.krug.halter.position.set(kx, ky, 0); sb.krug.halter.rotation.z = kk < 1 ? -kk * 9 : -1.5 + 0.1 * Math.sin((t - tTreff) * 6) * Math.exp(-(t - tTreff - 0.75) * 3);
        }
      }

      // ================= Kamera =================
      kam(b, t, E, unten ? { ort: ortU } : { ort });
      if (n !== 'kind' && n !== 'unten') {                                     // feste Kamera ohne Kopf-Schutz: Nahbild bleibt nah, fliegende Köpfe lassen das Bild nicht pumpen
        const kk = E.liste[e.i].k, wk = n === 'schlag' ? 9 * Math.sin((t - tTreff) * 55) * Math.exp(-Math.max(0, t - tTreff) * 9) * (t >= tTreff ? 1 : 0) : 0;
        const zz = kk.zoom * (n === 'hohn' || n === 'rede' ? 1 + 0.07 * e.u : 1);  // leichte Fahrt ins Gesicht
        b.schaue(kk.x + (5 * Math.sin(t * 0.63 + e.i)) / zz + wk, kk.y + (4 * Math.sin(t * 0.81 + 1 + e.i)) / zz + wk * 0.6, zz, 0);
      }
      autoUt(b, unten ? [u1, u2, u3] : ues ? [m1, m2, m3] : kisten ? [m1, m2, m3] : [ace, m1, m2, m3], ues || kisten ? { reihe: ['oben', 'unten', 'mitte'] } : undefined);

      // ================= zeichnen =================
      for (const f of [m2, m1, m3, ace, u2, u1, u3]) fertig(f);
      // Staub und Sterne (nach den Figuren, sie brauchen deren Kopfpunkte)
      wTreff.zeichne(t, tTreff - 0.03, [P.m1[0] + 95, BO + 330], { dauer: 0.95, radius: 215, hoch: 110, groesse: 2.7 });
      if (unten) wTreff.gruppe.visible = false;
      stTreff.spritze(t, tTreff - 0.03, [P.m1[0] + 10, BO + 380]); if (unten) stTreff.gruppe.visible = false;
      wFuss.zeichne(t, tZu + 0.08, [P.ace[0] + 30, BO + 10], { dauer: 0.5, radius: 90, hoch: 30, groesse: 0.7 }); if (unten) wFuss.gruppe.visible = false;
      [m1, m2, m3].forEach((m, i) => {
        const f = flug(i, t), z = LAND[i];
        wLand[i].zeichne(t, tLand[i] - 0.02, [z[0] + z[2] * 330, z[1] + 40], { dauer: 0.9, radius: 330, hoch: 70, groesse: 1.5 });
        if (!kisten) wLand[i].gruppe.visible = false;
        const kp = kopfPunkt(m); stKopf[i].kreise(t + i, [kp[0], kp[1] + 95], kisten && f.liegt && f.nach > 0.12, 1.1);
      });
    } };
  },
};
