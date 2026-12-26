// sz_B04.js – Szene B04 (Sätze 20–23): Garp bringt Ruffy auf den Berg. Ace spuckt ihn an und hängt ihn im Wald ab.
// Drei Monate lang bleibt Ruffy hinter ihm. BAUPLAN Abschnitt 5, Zeile B04. Schwere Szene (Tragen und Halten): Garp hält Ruffy am Kragen und setzt ihn ab.
// Orte: corvo_berg 'huette' → 'wald' → 'schlucht' → 'wald'. Jeder Ortswechsel ist ein harter Schnitt an einem Wort.
// Alles hängt nur an t. Zeiten nur über satz() und wort(). Erzähler-Sätze: alle Münder bleiben zu.
// Eigene Helfer dieser Szene stehen gleich hier unten (baumeln, armeRuhig, dreheUm). Nichts außerhalb dieser Datei wurde geändert.
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { baue as baueBerg } from '../orte/corvo_berg.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, weich, klemme, mische, huegel } from '../motor/zeit.js';
import { form, blaetter } from '../motor/effekte2d.js';
import { ruhe, gehen, rennen, greifen, armZu, beinZu, schauZu, gefuehl, erschrecken, mitGewicht, fertig, kopfPunkt, punktWelt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt } from './hilf_plus.js';
import { einstellungen, kam, zoomFuer, zeigeOrt, nur, ohneBlessuren } from './hilf_ace.js';

const M = 0.55;                                                   // Maßstab der Kinder in diesem Film
const MG = 0.34;                                                  // Garp: 0,62 × Maßstab der Kinder (SZENEN_REZEPT, Abschnitt 9)
const BILD_H = 1920;
/** Bildmitte (Welt-y) so, dass die Sohlen `unten` Bild-Pixel über dem unteren Bildrand stehen. */
const yMitte = (sohleY, zoom, unten = 300) => sohleY + (BILD_H / 2 - unten) / zoom;

/** Kind hängt ruhig am Kragen: Beine baumeln locker, Arme hängen leicht ab. k = 0…1. Nach ruhe(), vor fertig(). */
function baumeln(kind, t, k, seed = 0) {
  if (k <= 0) return;
  mitGewicht(kind, k, () => {
    const Mk = masse(kind), a = t * 3.1 + seed;
    for (const [X, q, ph] of [['L', 1, 0], ['R', -1, 2.4]]) {
      const s = Math.sin(a + ph), c = Math.cos(a + ph);
      beinZu(kind, X, [Mk.hueft[X][0] + q * 8 + 9 * s, Mk.knoechel + 5 + 9 * (0.5 + 0.5 * c)], 0.1 * s - q * 0.18);   // Beine hängen gerade unter der Hüfte, nicht gekreuzt
      const sch = kind.punkte()['oberarm_' + X].p;
      armZu(kind, X, [sch[0] + q * (26 + 5 * s), sch[1] - 262], null, 1);                                           // Arme hängen locker neben dem Körper
    }
  }, { fuesse: false });
}
/** Armschwung beim Gehen dämpfen: Jede Hand bleibt auf ihrer Körperseite. In der Dreiviertel-Ansicht schwingt die Hand sonst vor die Körpermitte.
 *  vor = Anteil des Schwungs nach vorn, hinten = Anteil nach hinten (1 = unverändert). Nach gehen() oder rennen(), vor fertig(). */
function armeRuhig(fig, vor = 0.15, hinten = 0.5) {
  const K = fig.knochen, R = fig.__armRuhe ?? {}, sg = Math.sign(fig.wurzel.scale.x) || 1;
  for (const n of ['oberarm_L', 'oberarm_R', 'unterarm_L', 'unterarm_R']) { const r0 = R[n] ?? 0, d = K[n].rotation.z - r0; K[n].rotation.z = r0 + d * (d * sg > 0 ? vor : hinten); }
}
/** Figur um einen Weltpunkt drehen (Pendeln am Kragen). Nach der Grundhaltung, vor fertig(). */
function dreheUm(fig, mitte, winkel) {
  const w = fig.wurzel, dx = w.position.x - mitte[0], dy = w.position.y - mitte[1], c = Math.cos(winkel), s = Math.sin(winkel);
  w.position.x = mitte[0] + dx * c - dy * s; w.position.y = mitte[1] + dx * s + dy * c; w.rotation.z += winkel;
}

export const szene = {
  id: 'B04', von: 20, bis: 23, ut: 'auto', stark: ['Strohhut', 'Ruffy', 'spuckst', 'Monate'],
  ein: { art: 'vordergrund', sorte: 'bambus', richtung: 'rechts' },
  baue(b) {
    // ---------------------------------------------------------------- 1. Orte (drei Ansichten des Bergs) und Figuren
    const hu = legeOrt(b, baueBerg, { teil: 'huette', zeit: 'tag', leute: false });
    const wa = legeOrt(b, baueBerg, { teil: 'wald', zeit: 'tag' });
    const sc = legeOrt(b, baueBerg, { teil: 'schlucht', zeit: 'tag' });
    const gH = (x) => (hu.bodenY ? hu.bodenY(x) : 400) - 14;                       // Standhöhe an der Hütte (der Pfad steigt nach rechts)
    const gW = (x) => (wa.bodenY ? wa.bodenY(x) : 380) - 34;                       // Standhöhe auf dem Waldweg
    const pY = (x) => (x > 300 && x < 1140 ? 490 - 26 * Math.sin((Math.PI * (x - 300)) / 840) : 500);   // Oberkante der Planken, daneben Gras

    const GX0 = 60, GX1 = 300, RDX = 240;                                           // Garp geht von GX0 nach GX1, Ruffy hängt RDX rechts von ihm
    const RX = GX1 + RDX, AX = 1570, HUB = 150;                                     // Ruffys Platz nach dem Absetzen, Aces Platz vor der Hütte, Hubhöhe am Kragen
    const garp = figur(b, erstelleGarp, { x: GX1, y: gH(GX1), massstab: MG, ebene: 60, name: 'garp' });
    const ruffy = ohneBlessuren(figur(b, erstelleRuffyKindBerg, { x: RX, y: gH(RX), massstab: M, ebene: 66, name: 'ruffy' }));
    const ace = ohneBlessuren(figur(b, erstelleAceKind, { x: AX, y: gH(AX), massstab: M, ebene: 62, name: 'ace' }));
    const alle = [garp, ruffy, ace];
    for (const f of [ruffy, ace]) { f.pose('stehen'); f.__armRuhe = Object.fromEntries(['oberarm_L', 'oberarm_R', 'unterarm_L', 'unterarm_R'].map((n) => [n, f.knochen[n].rotation.z])); }   // Arme im Stand merken

    // Spucke: kleiner heller Tropfen (eigene Gruppe über den Figuren)
    const sg = gruppe(b, 72), tropfen = form(b.stil, ellipse(0, 0, 9, 6, 0, 12), 0xe9f4f6, { kontur: 0.3, ordnung: 3 }); sg.add(tropfen);
    // Laub in drei Farben nacheinander (Effekt der Szene): liegt fest vor dem Bild, je Monat eine Farbe
    const laub = [
      blaetter(b, { anzahl: 15, seed: 31, farbe: 0x6fae4c, groesse: 40, tempo: 2.4, wind: 150 }),
      blaetter(b, { anzahl: 17, seed: 47, farbe: 0xe6b93c, groesse: 42, tempo: 2.4, wind: 170 }),
      blaetter(b, { anzahl: 19, seed: 59, farbe: 0xc8572c, groesse: 44, tempo: 2.4, wind: 190 }),
    ];

    // ---------------------------------------------------------------- 2. Zeiten: nur über satz() und wort()
    const t20 = satz(20).start, tHut = wort(20, 'Strohhut'), tRuffy = wort(21, 'Ruffy'), tNach = wort(21, 'hinterher');
    const tSp = wort(22, 'spuckst'), tAn = wort(22, 'an'), tWald = wort(22, 'Wald');
    const tMon = wort(23, 'Monate'), tGibt = wort(23, 'gibt'), tAuf = wort(23, 'auf'), tEnde = satz(24).start;
    const tSteht = t20 + 1.1;                                                       // Garp ist angekommen
    const tAb0 = tHut + 0.2, tAb1 = tHut + 0.75, tLos0 = tAb1 + 0.12, tLos1 = tAb1 + 0.7;   // Faust senkt sich, Hand lässt los
    const tWeg = tRuffy + 0.9;                                                      // Ace dreht sich weg und geht
    const tFlug0 = tSp + 0.07, FLUG = 0.24, tTrifft = tFlug0 + FLUG, tWisch = tAn + 0.24;
    const WX = 1000, WDX = 280;                                                      // Wald: Ace steht bei WX, Ruffy WDX links von ihm
    const MONAT = [{ t: tMon, x: -1500, dx: 250 }, { t: tGibt, x: 300, dx: 250 }, { t: tAuf, x: 2100, dx: 420 }];   // drei Stellen im Wald
    const V = 430;                                                                  // Gehtempo im Wald (Pixel je Sekunde)

    // ---------------------------------------------------------------- 3. Einstellungen: jede Zeile ein harter Schnitt an einem Wort
    const zG = zoomFuer(garp, 0.58), zA = zoomFuer(ace, 0.56), zW = zoomFuer(ace, 0.47), zS = zoomFuer(ace, 0.58), zB = zoomFuer(ace, 0.43), zM = zoomFuer(ruffy, 0.52);
    const E = einstellungen('B04', [
      [t20,    'ankunft', { x: GX1 + 60, y: yMitte(gH(GX1), zG), zoom: zG, fahrt: [155, 0] }],                       // HT: Garp bringt Ruffy
      [tHut,   'hut',     { x: RX - 50, y: yMitte(gH(RX), 1.86, 330), zoom: 1.86 }],                    // PI → Ruffy unter dem Strohhut, Garp setzt ihn ab
      [tRuffy, 'ace',     { x: AX + 40, y: yMitte(gH(AX), zA), zoom: zA, fahrt: [190, 12] }],          // GK Ace: schaut finster, geht weg
      [tNach,  'wald',    { auf: [ruffy, ace], zoom: zW }],                                                // MF: Ruffy rennt Ace nach
      [tSp,    'spuckt',  { auf: [ace, ruffy], bisHuefte: true, zoom: zS }],                 // halbnah beide: Ace spuckt
      [tAn,    'wischt',  { punch: [WX - WDX - 30, gW(WX - WDX) + 318], zoom: 2.0 }],                  // PI → Ruffys Gesicht: er wischt sich ab
      [tWald,  'bruecke', { x: 790, y: yMitte(478, zB, 480), zoom: zB, weit: true }],                  // W: Ace läuft über die Seilbrücke
      [tMon,   'monat1',  { auf: [ruffy, ace], bisHuefte: true, zoom: zM }],                           // Ruffy wieder hinter ihm, grünes Laub
      [tGibt,  'monat2',  { auf: [ruffy, ace], bisHuefte: true, zoom: zM }],                           // gelbes Laub
      [tAuf,   'monat3',  { punch: ruffy, zoom: 2.0, dauer: 4 }],                                      // PI → Ruffy grinst, rotes Laub
    ], tEnde);

    // ---------------------------------------------------------------- 4. Teile der Handlung
    // Hütte: Garp trägt Ruffy am Kragen heran (linke Faust, im Bild rechts, in Gehrichtung) und setzt ihn ab.
    const huette = (t, e) => {
      hu.zeichne(t);
      nur(alle, garp, ruffy, ace);
      ace.schattenAn = ruffy.schattenAn = true;
      // --- Garp
      gehen(garp, t, { x0: GX0, x1: GX1, t0: t20 - 0.45, t1: tSteht, seed: 3, y: gH(GX1) });
      const gx = garp.wurzel.position.x; garp.wurzel.position.y = gH(gx);
      // --- Ruffy: Platz neben Garp, am Kragen hochgehoben, dann abgesetzt
      const rx = gx + RDX, ry = gH(rx), oben = 1 - weich(t, tAb0, tAb1), haengt = klemme(oben * 2.2);
      ruhe(ruffy, t, { seed: 4, x: rx, y: ry + HUB * oben });
      ruffy.bodenY = ry;                                                            // der Schatten bleibt am Boden
      const geht = huegel(t, t20 - 0.45, tSteht, 0.25), nacken0 = punktWelt(ruffy, 'hals', [0, 0]);
      dreheUm(ruffy, nacken0, haengt * (0.05 * Math.sin(t * 3.7) + 0.05 * geht * Math.sin(t * 9.5)));   // pendelt leicht am Kragen
      baumeln(ruffy, t, haengt, 1);
      const nacken = punktWelt(ruffy, 'hals', [0, 0]);
      // --- Garps linker Arm: Faust hinten an Ruffys Kragen (Ruffy liegt über der Faust), danach zurück an die Seite
      const griff = 1 - weich(t, tLos0, tLos1), beugt = weich(t, tAb0, tAb1) * (1 - weich(t, tLos0 + 0.1, tLos1 + 0.25));
      garp.knochen.brust.rotation.z -= 0.09 * beugt; garp.knochen.bauch.rotation.z -= 0.04 * beugt;   // beugt sich beim Absetzen leicht zu ihm
      greifen(garp, 'L', [nacken[0] - 10, nacken[1] + 4], griff, { hand: 'faust' });
      gefuehl(garp, 'laecheln'); schauZu(garp, kopfPunkt(ruffy), 0.75);
      // --- Blicke und Gefühl
      gefuehl(ruffy, 'grinsen');
      const zuAce = weich(t, tLos0 + 0.15, tLos0 + 0.5);
      schauZu(ruffy, kopfPunkt(garp), 0.7 * (1 - zuAce)); schauZu(ruffy, kopfPunkt(ace), 0.85 * zuAce);
      // --- Ace vor der Hütte: schaut finster herüber, Arme hängen locker, dreht sich weg und geht
      if (t < tWeg) { ruhe(ace, t, { seed: 6, x: AX, y: gH(AX) }); schauZu(ace, [rx, ry + 420], 0.95); }
      else { gehen(ace, t, { x0: AX, x1: AX + 560, t0: tWeg, t1: tWeg + 1.35, seed: 6, y: gH(AX) }); ace.wurzel.position.y = gH(ace.wurzel.position.x); armeRuhig(ace); }
      gefuehl(ace, 'finster');
      tropfen.visible = false;
      kam(b, t, E, { ort: hu });
      autoUt(b, e.name === 'ace' ? [ace] : [garp, ruffy]);
      fertig(garp); fertig(ruffy); fertig(ace);
    };

    // Wald: Ruffy rennt Ace nach, Ace spuckt, Ruffy wischt sich ab
    const wald = (t, e) => {
      wa.zeichne(t);
      nur(alle, ruffy, ace);
      ace.schattenAn = ruffy.schattenAn = true; ruffy.bodenY = undefined;
      const RW = WX - WDX;
      // --- Ace: geht vor, bleibt stehen, dreht sich um, spuckt, geht weiter
      if (e.name === 'wischt') { gehen(ace, t, { x0: WX + 260, x1: WX + 1000, t0: tAn - 0.3, t1: tWald + 0.4, seed: 6, y: gW(WX + 500) }); }
      else gehen(ace, t, { x0: WX - 600, x1: WX, t0: tNach - 0.5, t1: tSp - 0.14, seed: 6, y: gW(WX) });
      ace.wurzel.position.y = gW(ace.wurzel.position.x); if (t < tSp - 0.14 || e.name === 'wischt') armeRuhig(ace);
      // --- Ruffy: rennt hinterher, bleibt hinter Ace stehen
      rennen(ruffy, t, { x0: RW - 760, x1: RW, t0: tNach - 0.45, t1: tSp - 0.06, seed: 4, y: gW(RW) });
      ruffy.wurzel.position.y = gW(ruffy.wurzel.position.x);
      const steht = t >= tSp - 0.06;
      if (!steht) armeRuhig(ruffy, 0.5, 0.5);
      // --- Spucken: Ace beugt sich kurz vor, der Tropfen fliegt im Bogen auf Ruffys Wange
      const stoss = huegel(t, tFlug0 - 0.16, tFlug0 + 0.2, 0.12);
      if (e.name === 'spuckt') {
        schauZu(ace, kopfPunkt(ruffy), 1);
        ace.knochen.brust.rotation.z += 0.1 * stoss; ace.knochen.hals.rotation.z += 0.08 * stoss;
        ace.zustand.mundAuf = 0.22 * huegel(t, tFlug0 - 0.08, tFlug0 + 0.1, 0.06);
      }
      gefuehl(ace, e.name === 'spuckt' ? 'wut' : 'finster');
      const kr = kopfPunkt(ruffy), wange = [kr[0] + 50 * (ruffy.wurzel.scale.x / M), kr[1] - 34];
      // --- Ruffy: grinst, erschrickt beim Treffer, wischt mit der linken Hand (im Bild rechts, auf ihrer Seite) die Wange ab
      if (steht) {
        gefuehl(ruffy, t < tTrifft ? 'grinsen' : t < tAn ? 'schreck' : 'trotzig');
        schauZu(ruffy, e.name === 'wischt' ? [kr[0] + 420, kr[1] + 30] : kopfPunkt(ace), 0.85);
        erschrecken(ruffy, t, tTrifft, { von: [kr[0] + 200, kr[1]], staerke: 0.18, dauer: 0.5 });
        const hoch = weich(t, tAn + 0.02, tWisch) * (1 - weich(t, tAn + 0.62, tAn + 0.9)), zug = weich(t, tWisch, tAn + 0.6);
        if (hoch > 0) {
          greifen(ruffy, 'L', [wange[0] + 26 + 24 * zug, wange[1] - 6 - 20 * zug], hoch, { hand: 'offen', handWinkel: 0.5 - 0.5 * zug });
          if (hoch > 0.35) ruffy.zustand.arm.L = 'vor';
        }
      } else gefuehl(ruffy, 'grinsen');
      // --- Tropfen
      const u = (t - tFlug0) / FLUG, km = kopfPunkt(ace), mund = [km[0] - 46, km[1] - 52];
      tropfen.visible = (e.name === 'spuckt' || e.name === 'wischt') && u > 0 && t < tWisch + 0.02;
      if (u < 1) { const k = klemme(u); tropfen.position.set(mische(mund[0], wange[0], k), mische(mund[1], wange[1], k) + 30 * Math.sin(Math.PI * k), 0); tropfen.rotation.z = 0.5 - 1.2 * k; tropfen.scale.set(1.25, 0.9, 1); }
      else { tropfen.position.set(wange[0], wange[1] - 5 * klemme((t - tTrifft) / 0.6), 0); tropfen.rotation.z = 0; tropfen.scale.set(1.15, 1.25, 1); }
      kam(b, t, E, { ort: wa });
      autoUt(b, e.name === 'wischt' ? [ruffy] : [ruffy, ace]);
      fertig(ruffy); fertig(ace);
    };

    // Schlucht: Ace läuft über die Seilbrücke, Ruffy bleibt am Anfang der Brücke zurück
    const schlucht = (t) => {
      sc.zeichne(t);
      nur(alle, ruffy, ace);
      ace.schattenAn = ruffy.schattenAn = false; ruffy.bodenY = undefined;          // auf den Planken kein Bodenschatten (hinge sonst in der Luft)
      tropfen.visible = false;
      gehen(ace, t, { x0: 760, x1: 1050, t0: tWald - 0.35, t1: tMon + 0.12, seed: 6, y: pY(800) });
      ace.wurzel.position.y = pY(ace.wurzel.position.x); armeRuhig(ace); gefuehl(ace, 'finster');
      gehen(ruffy, t, { x0: 380, x1: 590, t0: tWald - 0.3, t1: tWald + 0.35, seed: 4, y: pY(500) });
      ruffy.wurzel.position.y = pY(ruffy.wurzel.position.x); armeRuhig(ruffy);
      // Ruffy wackelt auf den ersten Planken: Arme breit zum Ausgleich, jede Hand auf ihrer Seite
      const wack = weich(t, tWald + 0.1, tWald + 0.4), w = Math.sin(t * 8.5);
      if (wack > 0) {
        const sl = punktWelt(ruffy, 'oberarm_L', [0, 0]), sr = punktWelt(ruffy, 'oberarm_R', [0, 0]);
        greifen(ruffy, 'L', [sl[0] + 100, sl[1] - 6 + 20 * w], wack, { hand: 'offen' }); greifen(ruffy, 'R', [sr[0] - 100, sr[1] - 6 - 20 * w], wack, { hand: 'offen' });
        ruffy.knochen.brust.rotation.z += 0.06 * w * wack;
      }
      gefuehl(ruffy, 'schreck'); schauZu(ruffy, kopfPunkt(ace), 0.8); ruffy.lider(1.1);   // Augen bleiben weit offen (kein Blinzeln mitten im Schreck)
      kam(b, t, E, { ort: sc });
      autoUt(b, [ruffy, ace]);
      fertig(ruffy); fertig(ace);
    };

    // Wald, drei Monate: drei Stellen, drei Laubfarben, Ruffy immer hinter Ace
    const monate = (t, e) => {
      wa.zeichne(t);
      nur(alle, ruffy, ace);
      ace.schattenAn = ruffy.schattenAn = true; ruffy.bodenY = undefined;
      tropfen.visible = false;
      const nr = e.name === 'monat1' ? 0 : e.name === 'monat2' ? 1 : 2, m = MONAT[nr];
      gehen(ace, t, { x0: m.x - V * 0.9, x1: m.x + V * 2.7, t0: m.t - 0.9, t1: m.t + 2.7, seed: 6 + nr, y: gW(m.x) });
      ace.wurzel.position.y = gW(ace.wurzel.position.x); armeRuhig(ace);
      gehen(ruffy, t, { x0: m.x - m.dx - V * 0.9, x1: m.x - m.dx + V * 2.7, t0: m.t - 0.9, t1: m.t + 2.7, seed: 14 + nr, y: gW(m.x - m.dx) });
      ruffy.wurzel.position.y = gW(ruffy.wurzel.position.x); armeRuhig(ruffy, 0.3, 0.6);
      gefuehl(ruffy, 'grinsen'); schauZu(ruffy, kopfPunkt(ace), 0.5);
      gefuehl(ace, nr === 1 ? 'wut' : 'finster');
      if (nr === 1) schauZu(ace, kopfPunkt(ruffy), weich(t, m.t + 0.1, m.t + 0.4));  // im zweiten Monat schaut Ace genervt zurück
      kam(b, t, E, { ort: wa });
      autoUt(b, nr === 2 ? [ruffy] : [ruffy, ace]);
      fertig(ruffy); fertig(ace);
      return nr;
    };

    return {
      /** Ruffys Auge in Bild-Pixeln (für den Übergang der nächsten Szene: zoomPunkt). */
      auge() { const k = kopfPunkt(ruffy); return b.zuBild(k[0] + 16, k[1] + 6); },
      zeichne(t) {
        const e = E.bei(t), n = e.name;
        const ort = n === 'ankunft' || n === 'hut' || n === 'ace' ? hu : n === 'bruecke' ? sc : wa;
        zeigeOrt(hu, ort === hu); zeigeOrt(wa, ort === wa); zeigeOrt(sc, ort === sc);
        let monat = -1;
        if (ort === hu) huette(t, e);
        else if (ort === sc) schlucht(t);
        else if (n === 'wald' || n === 'spuckt' || n === 'wischt') wald(t, e);
        else monat = monate(t, e);
        laub.forEach((l, i) => { l.gruppe.visible = i === monat; if (i === monat) l.zeichne(t); });
      },
    };
  },
};
