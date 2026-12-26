// sz_C02.js – Szene C02 (Satz 32): „Doch Sabo ist der Sohn von Adligen, und sein Vater holt ihn zurück.“ BAUPLAN Abschnitt 5, Zeile C02.
// Ort N3 (orte/muellberg_brand.js, feuer 0, Abend). Ein: klinge. Figuren: Sabo Kind, Ace Kind, Sabos Vater (Rücken-Schatten und EINE Hand in Farbe, schatten_plus.js).
// Einstellungen (jede ein harter Schnitt an einem Wort, Zeiten nur aus zeiten.json):
//   beide  S32 Satzanfang  Halbtotale: Sabo (Zylinder, Jacke) und Ace am Müllberg, Sabo tippt an den Hut
//   sabo   S32 „Adligen“   Punch-in Sabo: das Grinsen geht weg, er dreht den Kopf zur Seite. Kurz vor „Vater“ wird er dunkel: der Schatten fällt über ihn
//   hand   S32 „Vater“     Punch-in Hand am Arm: der Rücken-Schatten steht neben ihm, die Hand im feinen Ärmel kommt aus dem Schatten,
//                          packt bei „holt“ sein Handgelenk und zieht. Bei „ihn“ schaut Sabo zu Ace zurück
//   ace    S32 „zurück“    Punch-in Ace: er streckt die Hand aus
// Rücksicht: fester Griff, kein Schmerzgesicht, kein verletztes Kind (ohneBlessuren), kein Schlag. Der Vater hat kein Gesicht (nur Umriss von hinten).
// Münder bleiben zu (der Erzähler spricht). Alles hängt nur an t: kein Zufall, keine Uhr, keine feste Sekunde.
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { setzeSchatten } from '/flach2d/schatten_plus.js';
import { baue as baueBrand } from '../orte/muellberg_brand.js';
import { satz, wort, weich, huegel, mische, zufall } from '../motor/zeit.js';
import { form } from '../motor/effekte2d.js';
import { ruhe, armZu, greifen, zeigen, schauZu, gefuehl, fertig, kopfPunkt, punktWelt, masse, haltFuesse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt } from './hilf_plus.js';
import { einstellungen, kam, nahPunkt, zoomFuer, ohneBlessuren, schattenriss, zeig } from './hilf_ace.js';

const M = 0.55;                                                                       // Maßstab der Kinder in diesem Film
const SCHATTEN_TON = 0x241c30;                                                        // Farbe des Vater-Schattens (schatten_plus.js)

/**
 * Papierfetzen, die der Wind dicht über den Platz treibt (hinter den Figuren). Bauplan: „Papierfetzen wehen“.
 * In den Nahaufnahmen ist vom Ort sonst wenig Bewegtes im Bild. Jeder Fetzen läuft in einer Schleife von links nach rechts durch den Streifen x0…x1.
 */
function papierWind(b, ebene, { n = 9, x0 = -200, x1 = 1500, y0 = 520, y1 = 1180, seed = 32 } = {}) {
  const g = gruppe(b, ebene), ps = [];
  for (let i = 0; i < n; i++) {
    const w = 11 + 10 * zufall(seed, i), h = w * (0.62 + 0.3 * zufall(seed + 1, i));
    const o = form(b.stil, [[-w, -h], [w * 0.9, -h * 0.8], [w, h * 0.7], [-w * 0.3, h], [-w * 0.95, h * 0.35]], [0xe9dcc0, 0xd8c8a4, 0xcbb894][i % 3], { kontur: 0.5, ordnung: i });
    g.add(o); ps.push({ o, ph: zufall(seed + 2, i), v: 150 + 130 * zufall(seed + 3, i), y: y0 + (y1 - y0) * zufall(seed + 4, i), dr: 1.6 + 2.6 * zufall(seed + 5, i), i });
  }
  return { gruppe: g, zeichne(t) {
    const B = x1 - x0;
    for (const p of ps) {
      const u = ((((t * p.v) / B + p.ph) % 1) + 1) % 1;
      p.o.position.set(x0 + B * u, p.y + 46 * Math.sin(t * 1.7 + p.i * 2.1) + 22 * Math.sin(t * 3.1 + p.i), 0);
      p.o.rotation.z = Math.sin(t * p.dr + p.i * 1.3) * 0.9 + t * 0.6 * (p.i % 2 ? 1 : -1);
      p.o.scale.set(1, 0.55 + 0.45 * Math.cos(t * p.dr * 1.4 + p.i), 1);              // das Blatt flattert: es wird mal schmal, mal breit
    }
  } };
}

export const szene = {
  id: 'C02', von: 32, bis: 32, ut: 'auto', stark: ['Adligen', 'Vater', 'zurück'], ein: { art: 'klinge' },
  baue(b) {
    // ---------- 1. Zeiten: nur über satz() und wort()
    const t32 = satz(32).start, tAdl = wort(32, 'Adligen'), tSein = wort(32, 'sein'), tVater = wort(32, 'Vater'), tHolt = wort(32, 'holt');
    const tIhn = wort(32, 'ihn'), tZur = wort(32, 'zurück'), tEnde = satz(33).start;

    // ---------- 2. Ort und Figuren
    const ort = legeOrt(b, baueBrand, { feuer: 0, zeit: 'abend' }), BO = ort.boden;
    const SX = ort.anker.sabo_weg[0], AX = SX - 370, VX = SX + 335;                   // Ace links, Sabo rechts, der Vater kommt von rechts
    const ace = ohneBlessuren(figur(b, erstelleAceKind, { x: AX, y: BO, massstab: M, ebene: 58, name: 'ace' }));
    const sabo = figur(b, erstelleSaboKind, { x: SX, y: BO, massstab: M, ebene: 60, name: 'sabo', hut: true });
    const hand = setzeSchatten(b, { wer: 'vaterhand', massstab: 0.5, armBreite: 52, ebene: 62 });   // Hand in Farbe: vor Sabo, hinter dem Schatten (der Ärmel kommt aus dem Schatten)
    const vater = setzeSchatten(b, { wer: 'vater', x: VX, y: BO - 20, massstab: M, ebene: 64 });    // Rücken-Schatten: steht näher an der Kamera als die Kinder
    const papier = papierWind(b, 34, { x0: AX - 520, x1: SX + 620, y0: BO + 150, y1: BO + 820 });
    const mS = Math.abs(sabo.wurzel.scale.y);
    const vW = (p) => [vater.wurzel.position.x + p[0] * M, vater.wurzel.position.y + p[1] * M];    // Punkt des Vaters (Figur) → Welt

    // ---------- 3. Einstellungen
    const E = einstellungen('C02', [
      [t32,    'beide', { auf: [sabo, ace], anteil: 0.47 }],                                        // HT Sabo, Ace daneben
      [tAdl,   'sabo',  { punch: nahPunkt(sabo, 60), zoom: zoomFuer(sabo, 0.56) }],                 // PI Sabo
      [tVater, 'hand',  { x: SX + 142, y: BO + 560, zoom: zoomFuer(sabo, 0.65), dreh: -0.04 }],     // PI Hand am Arm, enger und leicht gekippt (Sabos Kopf bleibt ganz im Bild, die Hand liegt im unteren Drittel)
      [tZur,   'ace',   { punch: nahPunkt(ace, 70), zoom: zoomFuer(ace, 0.6) }],                    // PI Ace: Hand ausgestreckt
    ], tEnde);

    return { zeichne(t) {
      const e = E.bei(t).name, weg = t >= tZur;                                       // mit dem Schnitt auf „zurück“ sind Sabo und der Vater aus dem Bild gezogen
      ort.zeichne(t); papier.zeichne(t);

      // ---------- Zeitkurven
      const faellt = weich(t, tVater - 0.32, tVater + 0.1);                           // der Rücken-Schatten schiebt sich von rechts ins Bild
      const dunkel = 0.3 * weich(t, tVater - 0.22, tVater + 0.05);                    // sein Schatten fällt über Sabo
      const kommt = weich(t, tVater + 0.05, tHolt - 0.05);                            // die Hand kommt aus dem Schatten zum Handgelenk
      const zu = weich(t, tHolt - 0.1, tHolt + 0.04);                                 // „holt“: die Finger schließen sich
      const zug = weich(t, tHolt + 0.02, tHolt + 0.24);                               // dann zieht er
      const zurueck = weich(t, tIhn - 0.08, tIhn + 0.14);                             // „ihn“: Sabo schaut zu Ace zurück

      // ---------- Sabo
      ruhe(sabo, t, { seed: 7, x: SX, y: BO });
      const hut = huegel(t, t32 + 0.25, tAdl + 0.3, 0.3);                             // Halbtotale: er tippt an den Zylinder (rechte Hand = im Bild links, bleibt auf ihrer Seite)
      if (hut > 0) { greifen(sabo, 'R', [SX - 122, kopfPunkt(sabo)[1] + 0.5 * masse(sabo).kopfH * mS], hut, { hand: 'locker' }); sabo.zustand.arm.R = 'vor'; }
      if (zug > 0) {                                                                  // der gepackte Arm wird zur Seite und etwas hoch gezogen, der Körper gibt nach (Füße bleiben stehen)
        const sch = sabo.punkte().oberarm_L.p, L = masse(sabo).OA + masse(sabo).UA;
        armZu(sabo, 'L', [sch[0] + L * 0.8, sch[1] - L * 0.3], 0.1, zug);
        haltFuesse(sabo, () => { sabo.knochen.becken.position.x += 12 * masse(sabo).f * zug; sabo.knochen.brust.rotation.z -= 0.035 * zug; });
      }
      // Gesicht: erst Grinsen, bei „Adligen“ ruhig, vor „Vater“ große Augen, nach dem Griff ernst und traurige Brauen. Mund immer zu.
      if (t < tAdl + 0.22) gefuehl(sabo, 'standard');
      else if (t < tSein - 0.05) gefuehl(sabo, 'neutral');
      else if (t < tHolt + 0.1) { gefuehl(sabo, 'schreck'); sabo.zustand.mund = 'zu'; }
      else { gefuehl(sabo, 'neutral'); sabo.zustand.mund = 'ernst'; sabo.zustand.braue = { hoch: 0.35, zorn: -0.75 }; sabo.zustand.augeOffen = 0.92; }
      sabo.zustand.mundAuf = 0;
      // Blick: zu Ace → zur Seite (Schritte) → hoch zum Vater → zurück zu Ace
      const kA = kopfPunkt(ace), dreht = weich(t, tAdl + 0.12, tAdl + 0.55), hoch = weich(t, tSein, tVater + 0.1);
      const ziel = [mische(mische(kA[0], SX + 900, dreht), VX - 40, hoch), mische(mische(kA[1], BO + 560, dreht), BO + 860, hoch)];
      schauZu(sabo, [mische(ziel[0], AX, zurueck), mische(ziel[1], kA[1], zurueck)], 0.9);

      // ---------- Ace
      ruhe(ace, t, { seed: 2, x: AX, y: BO });
      const streck = weich(t, tZur - 0.12, tZur + 0.2);                               // „zurück“: er streckt die Hand nach Sabo aus (linke Hand = im Bild rechts, auf ihrer Seite)
      if (streck > 0) {                                                               // der Körper geht mit, der Arm ist gestreckt, die Finger offen. Die andere Hand ballt sich
        const zit = 4 * Math.sin(t * 23) * weich(t, tZur + 0.2, tZur + 0.35);
        haltFuesse(ace, () => { ace.knochen.becken.position.x += 30 * masse(ace).f * streck; ace.knochen.brust.rotation.z -= 0.1 * streck; });
        zeigen(ace, 'L', [AX + 420, BO + 468 + zit], streck); ace.zustand.hand.L = 'offen';
        if (streck > 0.5) ace.zustand.hand.R = 'faust';
      }
      if (t < tVater - 0.1) gefuehl(ace, 'grinsen');
      else { gefuehl(ace, 'wut'); ace.zustand.augeOffen = 1.12; ace.zustand.braue = { hoch: 0.25, zorn: 0.7 }; }   // Zähne zusammengebissen, Augen weit: kein Sprechen
      if (weg) ace.zustand.lid = 1;                                                   // kein Blinzeln in dem kurzen Bild
      ace.zustand.mundAuf = 0;
      schauZu(ace, weg ? [AX + 640, BO + 600] : kopfPunkt(sabo), 0.9);

      // ---------- wer ist zu sehen (nur mit einem Schnitt)
      zeig(sabo, !weg);
      vater.wurzel.visible = !weg && t >= tVater - 0.4;
      hand.wurzel.visible = !weg && t >= tVater;

      // ---------- Kamera, Untertitel, zeichnen
      kam(b, t, E, { ort });
      autoUt(b, [ace, sabo], e === 'hand' ? { reihe: ['oben', 'unten', 'mitte'] } : undefined);   // im Hand-Bild liegt die Hand im unteren Band: Schrift nach oben
      fertig(ace); fertig(sabo);
      schattenriss(sabo, dunkel, SCHATTEN_TON);

      // ---------- Vater-Schatten und Hand (nach fertig(sabo): der Griff sitzt an Sabos Handgelenk)
      Object.assign(vater.zustand, { faellt, greift: 1, atem: Math.sin(t * 2.1) });
      vater.aktualisiere();
      if (hand.wurzel.visible) {
        const el = punktWelt(sabo, 'unterarm_L'), hd = punktWelt(sabo, 'hand_L'), g = [el[0] + (hd[0] - el[0]) * 0.62, el[1] + (hd[1] - el[1]) * 0.62];
        const schulter = vW(vater.punkte().schulter_frei.p), innenH = vW([-70, 1150]), innenS = vW([-40, 1380]);   // innen = versteckt hinter dem Mantel
        hand.richte([mische(innenH[0], g[0], kommt), mische(innenH[1], g[1], kommt)], [mische(innenS[0], schulter[0], kommt), mische(innenS[1], schulter[1], kommt)]);
        hand.zustand.hand = zu; hand.aktualisiere();
      }
    } };
  },
};
