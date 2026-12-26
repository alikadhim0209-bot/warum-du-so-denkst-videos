// sz_C03.js – Szene C03 (Sätze 33–35): Der Müllberg brennt. Ace bleibt stehen und schreit, die Piraten kippen um, Dadan packt ihn.
// BAUPLAN Abschnitt 5, Zeile C03. Ort N3 (orte/muellberg_brand.js, feuer 1, Nacht). Ein: vordergrund flamme.
// Einstellungen (jede an einem Wort, Zeiten nur aus zeiten.json):
//   vor      S33 Satzanfang  Ace nah, er dreht den Kopf zum Feuer (Reaktionsbild, damit die Totale erst bei „brennt“ beginnt)
//   weit     S33 „brennt“    Totale: der Müllberg in Flammen, die Piraten kommen von rechts (höchstens 1,5 s)
//   ace      S33 „und“       Halbtotale Ace vor dem brennenden Schuppen, er bleibt stehen, Fäuste
//   schrei   S34 „schreist“  Punch-in: Ace schreit, Druckringe gehen von ihm aus
//   kippen   S34 „fallen“    Ganzkörper: der Ring läuft über die drei Piraten, zwei sacken auf die Knie, der dritte beginnt zu kippen
//   ergebnis S34 „berührst“  Totale: der Dritte schlägt hin, alle drei am Boden, Ace steht weit weg (höchstens 1,5 s)
//   haende   S35 Satzanfang  Punch-in: Ace starrt auf seine offenen Hände
//   dadan    S35 „war“       Halbtotale: Dadan rennt heran, packt ihn am Handgelenk und zieht ihn weg
// Rücksicht: kein Schlag, keine Waffe, niemand berührt die Piraten, kein Kind verletzt (ohneBlessuren). Münder zu (Erzähler); Aces Schrei ist Bild, kein Sprechen.
import * as THREE from 'three';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';
import { erstelleDadan } from '/flach2d/figur_dadan_plus.js';
import { baue as baueBrand } from '../orte/muellberg_brand.js';
import { satz, wort, weich, huegel, mische } from '../motor/zeit.js';
import { flaeche, staub, wackeln } from '../motor/effekte2d.js';
import { ruhe, gehen, rennen, knien, hinfallen, erschrecken, greifen, schauZu, gefuehl, fertig, kopfPunkt, punktWelt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt, gruppe } from './hilf_plus.js';
import { einstellungen, kam, nahPunkt, zoomFuer, ohneBlessuren, knieSitz, zeig } from './hilf_ace.js';

const SEITEN = [['L', 1], ['R', -1]];

/**
 * Druckring: heller, durchscheinender Ring ohne schwarzen Rand. Läuft ab t0 vom Punkt p nach außen und verblasst.
 * tempo = Pixel je Sekunde, flach = Höhe zu Breite. Liegt auf einer eigenen Ebene vor den Figuren.
 */
function druckRing(b, ebene = 72, farbe = 0xfff0d2, kraft = 1) {
  const g = gruppe(b, ebene), ms = [];
  for (const [r0, r1, a] of [[90, 100, 0.5], [72, 80, 0.26]]) {
    const m = flaeche(b.stil, [[0, 0], [1, 0], [0, 1]], farbe, { alpha: a, ordnung: ms.length });
    m.geometry = new THREE.RingGeometry(r0, r1, 72); g.add(m); ms.push([m, a * kraft]);
  }
  g.visible = false;
  return { gruppe: g, zeichne(t, t0, p, { dauer = 1.2, tempo = 1500, flach = 0.55 } = {}) {
    const u = (t - t0) / dauer, an = u > 0 && u < 1; g.visible = an; if (!an) return;
    const r = Math.max(10, tempo * (t - t0));
    g.position.set(p[0], p[1], 0); g.scale.set(r / 100, (r / 100) * flach, 1);
    for (const [m, a] of ms) { const v = Math.min(0.8, a) * (1 - u) ** 1.3 * Math.min(1, u * 14); if (m.material.uniforms?.alpha) m.material.uniforms.alpha.value = v; else m.material.opacity = v; }
  } };
}

/**
 * Beim Gehen stellt bewegung_plus den Arm der abgewandten Seite auf 'ganz_hinten'. Die Figur Ace Kind kennt diese Lage nicht: der Arm wird
 * dann gar nicht gezeichnet. Für Ace ist das der Arm, an dem Dadan ihn zieht – er muss zu sehen sein. Hier wird er wieder hinter den Rumpf
 * gelegt. Nach gehen() aufrufen. (Bei Dadan und den Piraten bleibt es beim Verhalten des Motors: der ferne Arm ist im Halbprofil verdeckt.)
 */
function armeDa(fig) { const a = fig.zustand.arm; if (a) for (const X of ['L', 'R']) if (a[X] === 'ganz_hinten') a[X] = 'hinter'; return fig; }

/** Erschrockenes Gesicht mit GESCHLOSSENEM Mund (der Erzähler spricht, niemand im Bild redet). */
function starr(fig) { gefuehl(fig, 'schreck'); fig.zustand.mund = 'ernst'; fig.zustand.mundAuf = 0; return fig; }

/** Ohnmacht: Augen rollen kurz nach oben und fallen zu, der Mund bleibt zu. k = 0…1. Nach allen Posen aufrufen. */
function ohnmacht(fig, k) {
  if (k <= 0) return;
  const Z = fig.zustand;
  gefuehl(fig, 'neutral'); Z.mund = 'ernst';
  Z.blick = [0, 0.7 * (1 - k)]; Z.lid = mische(1, 0.04, k); Z.mundAuf = 0;
}

/**
 * Zusammensacken ab t0: kurzer Ruck, die Knie geben nach, die Figur sinkt auf beide Knie, Rumpf und Kopf sacken zur Seite r (+1 = im Bild nach links).
 * Die Arme hängen schlaff herunter. Bleibt kompakt am Platz (niemand liegt auf einem anderen). Rückgabe 0…1.
 */
function sacke(fig, t, t0, r, { von, art = 'sitz', tief = 0.6, neig = 1, ruck = 0.7 } = {}) {
  if (t < t0) return 0;
  if (erschrecken(fig, t, t0, { von, staerke: ruck, dauer: 0.5 }) > 0.3 * ruck) starr(fig);
  for (const [X] of SEITEN) fig.knochen['oberarm_' + X].rotation.z *= 0.4;                                  // Arme beim Ruck kaum abspreizen: keine Hand vor dem Nachbarn
  const k = weich(t, t0 + 0.14, t0 + 0.6), k2 = weich(t, t0 + 0.32, t0 + 0.95);
  if (k <= 0) return 0;
  const K = fig.knochen;
  if (art === 'sitz') knieSitz(fig, k, { hoch: mische(0.92, tief, k2) }); else knien(fig, k, { bein: 'beide', haende: false });
  const s = r * k2 * neig, atem = 0.012 * Math.sin(t * 2.3 + r);
  if (K.bauch) K.bauch.rotation.z += 0.05 * s;
  K.brust.rotation.z += 0.12 * s + atem; K.hals.rotation.z += 0.14 * s; K.kopf.rotation.z += 0.3 * s;
  fig.wurzel.rotation.z = 0.05 * s;
  for (const [X] of SEITEN) { K['oberarm_' + X].rotation.z -= 0.12 * s; if (k2 > 0.4) fig.zustand.hand[X] = 'locker'; }   // Arme hängen schlaff neben dem Körper, jede auf ihrer Seite
  return k;
}

/**
 * Liegende Figur natürlich: das obere Knie leicht angewinkelt, die obere Hand auf dem Bauch, Kopf zur Seite. Nur kleine Winkel,
 * die Beine bleiben in Körperrichtung. richtung wie bei liegen(). NACH hinfallen()/liegen() aufrufen.
 */
function liegeNatuerlich(fig, k, richtung) {
  if (k <= 0) return;
  const K = fig.knochen, o = richtung > 0 ? 'R' : 'L', so = o === 'L' ? 1 : -1;
  K['oberschenkel_' + o].rotation.z += so * 0.17 * k; K['unterschenkel_' + o].rotation.z -= so * 0.34 * k;
  K['oberarm_' + o].rotation.z += so * 0.14 * k; K['unterarm_' + o].rotation.z -= so * 0.62 * k;
  K.kopf.rotation.z += -richtung * 0.08 * k;
}

/**
 * Ace hält beide offenen Hände vor die Brust (Unterarme zeigen zur Kamera, darum verkürzt). Jede Hand bleibt auf ihrer Seite. k = 0…1.
 * Der Weg dorthin: Ellbogen gehen erst nach außen, der Unterarm verkürzt sich früh – so kreuzen sich die Hände auch auf halbem Weg nicht.
 */
function haendeVor(fig, t, k) {
  if (k <= 0) return;
  const K = fig.knochen, M = masse(fig), e = k * k * (3 - 2 * k);
  for (const [X, s] of SEITEN) {
    const zit = 0.02 * Math.sin(t * 23 + s) * e, oa = K['oberarm_' + X], ua = K['unterarm_' + X], ha = K['hand_' + X];   // die Hände zittern ganz leicht
    oa.rotation.z = mische(oa.rotation.z, s * (0.22 + 0.34 * Math.sin(Math.PI * e)), e);
    ua.rotation.z = mische(ua.rotation.z, -s * 2.5, e) + zit;
    ha.position.y = -M.UA * (1 - 0.5 * Math.min(1, e * 2.4));
    ha.rotation.z = mische(ha.rotation.z, -s * 0.62, e) + zit;
    if (e > 0.25) fig.zustand.hand[X] = 'offen';
  }
  fig.zustand.arm.L = fig.zustand.arm.R = 'vor';                                 // Unterarme und Hände liegen VOR dem Rumpf
}

export const szene = {
  id: 'C03', von: 33, bis: 35, ut: 'auto', stark: ['brennt', 'schreist', 'fallen', 'berührst'], ein: { art: 'vordergrund', sorte: 'flamme', richtung: 'hoch' },
  baue(b) {
    // ---------- 1. Ort und Figuren
    const ort = legeOrt(b, baueBrand, { feuer: 1, zeit: 'nacht' }), BO = ort.boden;
    // Aufstellung (Regeln des Orts): Ace steht vor der dunklen, verkohlten Schuppenwand (x −800 … 80), nie in Flammen. Die Piraten stehen rechts
    // davon auf dem feuerfreien Streifen. Der Dünne liegt am Ende bis x ≈ 1225 – das bleibt links vom brennenden Karren (dort darf keine Figur hin).
    const AX = -300, AY = BO;
    const ace = ohneBlessuren(figur(b, erstelleAceKind, { x: AX, y: AY, massstab: 0.55, ebene: 64, name: 'ace' }));
    // Drei Hafenpiraten (wie in B05: Anführer, Glatze, Dünner). Glatze und Anführer sacken auf die Knie, der Dünne kippt nach rechts weg (weg von Ace).
    const WEG = 240, GX = 130, CX = 305, DUX = 470, DUY = BO - 55;                                                             // so weit kommen sie in der Totale von rechts heran
    const glatze = figur(b, erstelleHafenpirat, { nr: 1, x: GX + WEG, y: BO + 14, massstab: 0.45, ebene: 58, name: 'glatze' });
    const chef = figur(b, erstelleHafenpirat, { nr: 0, x: CX + WEG, y: BO - 14, massstab: 0.45, ebene: 66, name: 'anfuehrer' });
    const duenn = figur(b, erstelleHafenpirat, { nr: 2, x: DUX + WEG, y: DUY, massstab: 0.45, ebene: 69, name: 'duenn' });
    const PIR = [{ f: glatze, x: GX, y: BO + 14, seed: 21 }, { f: chef, x: CX, y: BO - 14, seed: 22 }, { f: duenn, x: DUX, y: DUY, seed: 23 }];
    const DY = BO - 6, DX1 = AX - 290, ZUG = 170;
    const dadan = figur(b, erstelleDadan, { x: DX1 - 750, y: DY, massstab: 0.45, ebene: 68, name: 'dadan' });

    // ---------- 2. Zeiten: nur über satz() und wort()
    const t33 = satz(33).start, tBrennt = wort(33, 'brennt'), tUnd = wort(33, 'und'), tRennst = wort(33, 'rennst');
    const t34 = satz(34).start, tSchrei = wort(34, 'schreist'), tFallen = wort(34, 'fallen'), tBer = wort(34, 'berührst');
    const t35 = satz(35).start, tWar = wort(35, 'war'), tEnde = satz(36).start;
    // Druckringe: drei Stöße im Schrei, dann der große Ring. Er trifft die Piraten der Reihe nach (Tempo TEMPO).
    const TEMPO = 1500, tRing = tFallen - 0.28, BRUST = [AX, AY + 390];
    const treffer = (x) => tRing + (x - AX) / TEMPO;
    const tHitG = treffer(GX), tHitC = treffer(CX), tHitD = treffer(DUX), tKipp = tHitD + 0.7, KIPP = 0.85;
    // Dadan: rennt heran, greift zu, zieht
    const tLauf = tWar - 0.5, tDa = tWar + 0.18, tZieh = tWar + 0.42;

    const ringe = [druckRing(b, 63), druckRing(b, 63), druckRing(b, 63)];           // die Schrei-Ringe laufen HINTER Ace nach außen
    const grossH = druckRing(b, 63, 0xfff4dc, 1.25), gross = druckRing(b, 72, 0xfff4dc, 1.25);   // der große Ring: erst hinter Ace, ab „fallen“ vor den Piraten
    const stD = staub(b, { x: DUX + 400, y: DUY + 4, t0: tKipp + KIPP * 0.96, anzahl: 6, seed: 5, breite: 420, groesse: 28, farbe: 0xb49478, dauer: 0.6, ebene: 70 });

    // ---------- 3. Einstellungen: jede Zeile ein harter Schnitt an einem Wort
    const E = einstellungen('C03', [
      [t33,     'vor',      { punch: nahPunkt(ace, 20, 0.5), zoom: 1.8 }],
      [tBrennt, 'weit',     { x: 380, y: 1100, zoom: 0.62, weit: true }],
      [tUnd,    'ace',      { auf: [ace], anteil: 0.48, x: AX - 92 }],
      [tSchrei, 'schrei',   { punch: nahPunkt(ace, 0, 0.62), zoom: 1.84 }],
      [tFallen, 'kippen',   { x: (GX + DUX) / 2 + 35, y: BO + 470, zoom: zoomFuer(chef, 0.47) }],
      [tBer,    'ergebnis', { x: (AX + DUX + 640) / 2, y: 1100, zoom: 0.62, weit: true }],
      [t35,     'haende',   { punch: [AX - 24, AY + 430], zoom: 1.85 }],
      [tWar,    'dadan',    { x: (DX1 + AX) / 2 - 25, y: BO + 560, zoom: 1.36 }],
    ], tEnde);

    return { zeichne(t) {
      ort.zeichne(t - (tRennst - 0.25));                                         // Ort-Zeit 0: am Schuppen stürzt ein brennendes Brett ab, hinter Ace („rennst nicht weg“)

      // ================= Ace
      const gA = gehen(ace, t, { x0: AX, x1: AX - ZUG, t0: tZieh + 0.06, t1: tZieh + 0.86, seed: 6, y: AY });
      armeDa(ace);
      if (gA.geht > 0.25) ace.zustand.arm.L = 'vor';                             // der Arm auf der Kamera-Seite schwingt VOR dem Körper
      const A = ace.zustand, KA = ace.knochen;
      const kTrotz = weich(t, tUnd - 0.35, tUnd + 0.2) * (1 - weich(t, tFallen + 0.3, tFallen + 0.75));
      const kLuft = huegel(t, t34 - 0.1, tSchrei + 0.04, 0.16);
      const kSchrei = weich(t, tSchrei - 0.05, tSchrei + 0.1) * (1 - weich(t, tFallen + 0.2, tFallen + 0.55));
      const kHand = weich(t, t35 - 0.16, t35 + 0.24) * (1 - weich(t, tWar + 0.05, tWar + 0.3));
      const kGriff = weich(t, tDa - 0.14, tDa + 0.1), kZieh = weich(t, tZieh, tZieh + 0.5);
      const zit = Math.sin(t * 31) * kSchrei;
      if (kTrotz > 0) {                                                          // Fäuste, Arme leicht vom Körper weg, jede auf ihrer Seite
        for (const [X, s] of SEITEN) { KA['oberarm_' + X].rotation.z += s * (0.12 + 0.2 * kSchrei) * kTrotz; KA['unterarm_' + X].rotation.z += s * (0.12 - 0.2 * kSchrei) * kTrotz; }
        if (kTrotz > 0.5) A.hand.L = A.hand.R = 'faust';
      }
      haendeVor(ace, t, kHand);
      // Körper: holt Luft (leicht zurück), schreit (nach vorn, zittert), wird gezogen (nach links)
      ace.wurzel.rotation.z = 0.03 * kLuft - 0.055 * kSchrei + 0.07 * kZieh;
      KA.kopf.rotation.z += 0.012 * zit; KA.brust.rotation.z += 0.008 * zit;
      // Gesicht
      const tDreh = tBrennt - 0.5;
      if (t < tDreh + 0.12) gefuehl(ace, 'ernst');
      else if (t < tUnd - 0.3) starr(ace);
      else if (t < tSchrei - 0.05) gefuehl(ace, 'finster');
      else if (t < tFallen + 0.35) { gefuehl(ace, 'wut'); A.mundAuf = 0.25 + 0.75 * kSchrei; A.braue = { hoch: -0.5, zorn: 1.4 }; }
      else starr(ace);                                                         // starrt auf seine Hände, dann auf Dadan: große Augen, Mund zu
      A.wind = -0.55 + 0.2 * Math.sin(t * 5.3) - 0.5 * kSchrei * Math.sin(t * 37);                   // heißer Wind vom Feuer rechts, im Schrei flattert das Haar
      // Blick
      if (t < tDreh) schauZu(ace, [AX - 600, AY + 420], 0.8);                                         // dorthin, wo Sabo verschwand
      else if (t < t35 - 0.3) schauZu(ace, [AX + 900, AY + 560], Math.min(1, 0.25 + 3 * (t - tDreh))); // zum Feuer und zu den Piraten
      else if (t < tWar) { schauZu(ace, [AX, AY + 250], 1); A.blick = [0, -0.9]; }                     // auf seine Hände
      else if (t < tZieh + 0.25) schauZu(ace, kopfPunkt(dadan), 1);
      else schauZu(ace, [AX + 900, AY + 500], 1);                                                      // schaut zurück zum Feuer

      // ================= Piraten
      const figs = PIR.map((p) => p.f);
      PIR.forEach((p, i) => { gehen(p.f, t, { x0: p.x + WEG, x1: p.x, t0: tBrennt - 0.2 + 0.07 * i, t1: tBrennt + 0.55 + 0.07 * i, seed: p.seed, y: p.y }); });
      for (const [f, tH, gf] of [[glatze, tHitG, 'hohn'], [chef, tHitC, 'wut'], [duenn, tHitD, 'hohn']]) {
        if (t < tH) { if (t < tSchrei + 0.25) gefuehl(f, gf); else starr(f); f.zustand.mundAuf = 0; schauZu(f, kopfPunkt(ace), 0.9); f.zustand.hand.L = f.zustand.hand.R = 'faust'; }
      }
      // Glatze und Anführer sacken auf die Knie (kompakt, mit Abstand), der Dünne taumelt und kippt nach rechts
      sacke(glatze, t, tHitG, 1, { von: BRUST, art: 'sitz', tief: 0.58, ruck: 0.45 }); ohnmacht(glatze, weich(t, tHitG + 0.2, tHitG + 0.5));
      sacke(chef, t, tHitC, -1, { von: BRUST, art: 'sitz', tief: 0.74, neig: 0.8, ruck: 0.5 }); ohnmacht(chef, weich(t, tHitC + 0.2, tHitC + 0.5));
      if (t >= tHitD) {
        if (erschrecken(duenn, t, tHitD, { von: BRUST, staerke: 0.6, dauer: 0.6 }) > 0.22) starr(duenn);
        for (const [X] of SEITEN) duenn.knochen['oberarm_' + X].rotation.z *= 0.35;                       // Arme nur wenig abspreizen: keine Hand vor dem Nachbarn
        const taumel = huegel(t, tHitD + 0.1, tKipp, 0.22);
        duenn.wurzel.rotation.z = -0.035 * taumel * Math.sin((t - tHitD) * 8);
        const kf = hinfallen(duenn, t, tKipp, { richtung: 1, dauer: KIPP });
        liegeNatuerlich(duenn, weich(kf, 0.55, 1), 1);
        ohnmacht(duenn, weich(t, tHitD + 0.3, tKipp + 0.15));
      }

      // ================= Dadan
      zeig(dadan, t >= t35 - 0.1);
      if (t < tZieh) rennen(dadan, t, { x0: DX1 - 750, x1: DX1, t0: tLauf, t1: tDa, seed: 11, y: DY });
      else gehen(dadan, t, { x0: DX1, x1: DX1 - ZUG, t0: tZieh, t1: tZieh + 0.8, seed: 11, y: DY });
      if (t < tDa) starr(dadan); else gefuehl(dadan, 'wut'); dadan.zustand.mundAuf = 0;
      if (t < tZieh + 0.2) schauZu(dadan, kopfPunkt(ace), 1);
      // Griff: Aces rechte Hand (im Bild links) geht ihr entgegen, Dadans linke Faust schließt sich um sein Handgelenk. Beide Hände bleiben auf ihrer Seite.
      if (kGriff > 0) {
        const sa = punktWelt(ace, 'oberarm_R');
        greifen(ace, 'R', [sa[0] - 104 - 22 * kZieh, sa[1] + 30 + 8 * kZieh], kGriff, { hand: 'locker' });
        const hg = punktWelt(ace, 'hand_R'), el = punktWelt(ace, 'unterarm_R');      // Handgelenk und Ellbogen von Ace
        greifen(dadan, 'L', [hg[0] + 0.2 * (el[0] - hg[0]), hg[1] + 0.2 * (el[1] - hg[1])], kGriff, { hand: 'faust' });   // ihre Faust sitzt um sein Handgelenk
        dadan.knochen.brust.rotation.z += -0.05 * kGriff * (1 - kZieh);                                // beugt sich zu ihm
      }

      // ================= Druckringe, Staub
      ringe.forEach((r, i) => r.zeichne(t, tSchrei + 0.02 + 0.42 * i, BRUST, { tempo: 900, dauer: 1.15, flach: 0.6 }));
      (t < tFallen ? grossH : gross).zeichne(t, tRing, BRUST, { tempo: TEMPO, dauer: 1.25, flach: 0.6 });
      (t < tFallen ? gross : grossH).gruppe.visible = false;
      stD.zeichne(t);

      // ================= Kamera, Untertitel, zeichnen
      kam(b, t, E, { ort });
      wackeln(b, t, tSchrei, { staerke: 15, dauer: 0.45, seed: 3 });
      wackeln(b, t, tSchrei + 0.45, { staerke: 6, dauer: 1.2, seed: 5 });
      autoUt(b, [ace, ...figs, dadan]);
      fertig(ace); figs.forEach(fertig); fertig(dadan);
    } };
  },
};
