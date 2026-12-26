// sz_A03.js – Szene A03 (Sätze 10–12): Insel der Geburt. Rouge am Fenster, 20 Striche an der Wand. Sie bringt das Kind zur Welt,
// gibt ihm ihren Namen und stirbt. Garp hält das Tuchbündel, eine kleine Faust kommt aus dem Tuch. BAUPLAN Abschnitt 5, Zeile A03.
// Schwere Szene (Liegen, Halten, heikler Inhalt): Tod ohne Wunde. Man sieht nur die sinkende Hand und die fallende Blüte.
// Das Tuchbündel zeigt kein Kind, nur Stoff und die kleine Faust. Erzähler-Sätze: alle Münder bleiben zu.
// Ort: N2 geburtsinsel 'zimmer' (striche: 20, Morgen). Die Decke wölbt sich ab dem Schnitt bei „Welt“ (belegt: Zeit).
// Zwei Rouge-Figuren (gleiche Figur, anderer Zustand): am Fenster mit Bauch und ohne Gesicht, im Bett ohne Bauch und ohne Bodenschatten.
// Der Wechsel liegt genau auf dem harten Schnitt bei „Welt“. Garp und das Bündel kommen mit demselben Schnitt ins Bild.
// Alles hängt nur an t. Zeiten nur über satz() und wort(). Nichts außerhalb dieser Datei wurde geändert.
import { erstelleRouge } from '/flach2d/figur_rouge_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { erstelleTuchbuendel } from '/flach2d/dinge_ace_plus.js';
import { baue as baueGeburt } from '../orte/geburtsinsel.js';
import { satz, wort, weich, klemme } from '../motor/zeit.js';
import { blaetter } from '../motor/effekte2d.js';
import { ruhe, liegen, armZu, halten, schauZu, gefuehl, fertig, kopfPunkt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';
import { einstellungen, kam, zoomFuer, zeig, pose } from './hilf_ace.js';

const MS = 0.45;                                                  // Maßstab im Ort N2 (Rouge rund 634 px)
const MG = MS * 0.62;                                             // Garp: 0,62 × Maßstab (rund 680 px)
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

export const szene = {
  id: 'A03', von: 10, bis: 12, ut: 'auto', stark: ['zwanzig', 'stirbt', 'Ace'],
  ein: { art: 'vordergrund', sorte: 'welle', richtung: 'rechts' },
  baue(b) {
    // ---------------------------------------------------------------- 1. Zeiten: nur über satz() und wort()
    const t10 = satz(10).start, tZw = wort(10, 'zwanzig'), tBauch = wort(10, 'Bauch'), tFindet = wort(10, 'findet');
    const tWelt = wort(11, 'Welt'), tNamen = wort(11, 'Namen'), tUnd = wort(11, 'und'), tStirbt = wort(11, 'stirbt');
    const tPort = wort(12, 'Portgas'), tAce = wort(12, 'Ace'), tEnde = satz(13).start;

    // ---------------------------------------------------------------- 2. Ort und Figuren
    const ort = legeOrt(b, baueGeburt, { teil: 'zimmer', striche: 20, belegt: tWelt }), A = ort.anker, BO = ort.boden;
    const rougeF = figur(b, erstelleRouge, { x: A.fenster_steh[0], y: BO, massstab: MS, ebene: 60, name: 'rouge', licht: 'weich', gesicht: 1, bauch: 1 });
    const rougeB = figur(b, erstelleRouge, { x: A.bett_fuss[0], y: A.bett_fuss[1], massstab: MS, ebene: 60, name: 'rouge_bett', licht: 'weich', gesicht: 1, bauch: 0, schatten: false });
    b.ebene(rougeB.vorn, 74);                                     // Arm auf der Decke und fallende Blüte liegen vor der Bettdecke (Ebene 72)
    const GX = A.garp_bett[0] - 70, garp = figur(b, erstelleGarp, { x: GX, y: BO, massstab: MG, ebene: 74, name: 'garp' });
    const tuch = ding(b, erstelleTuchbuendel, { massstab: MS * 0.8, ebene: 75 });

    // ---------------------------------------------------------------- 3. Einstellungen: jede Zeile ein harter Schnitt an einem Wort
    const zF = zoomFuer(rougeF, 0.5), zG = zoomFuer(garp, 0.54), zB = 5.8;
    const [SX, SY] = A.striche, FX = A.fenster_steh[0];
    // Bauch-Nahaufnahme: der Kopf bleibt ganz über dem Bildrand (sonst zieht der Kopf-Schutz ihn halb herein)
    ruhe(rougeF, t10, { seed: 4, x: FX, y: BO }); pose(rougeF, 1, 'fenster');
    const kinnY = kopfPunkt(rougeF)[1] - masse(rougeF).kopfH * 0.52 * Math.abs(rougeF.wurzel.scale.x), yBauch = kinnY - (BILD_H / 2 + 70) / zB;
    const E = einstellungen('A03', [
      [t10,     'fenster', { x: FX - 95, y: yMitte(BO, zF, 330), zoom: zF }],                           // HT Rouge am Fenster, Hand auf dem Bauch
      [tZw,     'striche', { punch: [SX - 10, SY - 30], zoom: 2.0, fahrt: [50, 0] }],                    // PI → 20 Striche an der Wand
      [tBauch,  'bauch',   { punch: [FX + 15, yBauch], zoom: zB }],                                     // PI → die Hand streicht über den Bauch (eingefügt, Wort desselben Satzes)
      [tFindet, 'meer',    { punch: [FX - 40, BO + 434], zoom: 3.0 }],                                  // PI → Rouge nah, sie hebt den Kopf und schaut aufs Meer
      [tWelt,   'bett',    { x: 615, y: 800, zoom: 0.87, weit: true }],                                 // Totale (eingefügt): Rouge liegt im Bett, Garp steht mit dem Bündel am Fußende
      [tNamen,  'garp',    { x: GX - 70, y: yMitte(BO, zG, 330), zoom: zG }],                           // GK Garp hält das Tuchbündel
      [tStirbt, 'bluete',  { punch: [205, 610], zoom: 1.9, fahrt: [0, -80] }],                          // PI → die Hand sinkt, die Blüte fällt
      [tAce,    'faust',   { punch: [GX + 50, BO + 465], zoom: 3.5 }],                                  // PI → kleine Faust aus dem Tuch
    ], tEnde);
    const blatt = blaetter(b, { anzahl: 5, seed: 23, farbe: 0xd8262e, groesse: 24, tempo: 0.42, wind: 70 });   // Blütenblätter treiben vor den Strichen vorbei (nur diese Einstellung)
    const vorn84 = ort.schichten.filter((sch) => sch.gruppe && sch.ebene === 84).map((sch) => sch.gruppe);   // Hocker und Stoffband (Vordergrund)

    // Handlung in der Zeit
    const tSinkt0 = tStirbt - 0.05, tSinkt1 = tStirbt + 0.8;      // die offene Hand sinkt auf die Decke
    const tFall0 = tStirbt + 0.55, tFall1 = tPort + 0.05;         // die Blüte löst sich und liegt bei „Portgas“ am Boden

    return { zeichne(t) {
      const imBett = t >= tWelt, e = E.bei(t), s = t - t10;
      ort.zeichne(t);                                             // Vorhänge, Wellen, Glitzern, Wolken, Blütenzweige, Blütenblätter, Staub
      blatt.gruppe.visible = e.name === 'striche'; if (blatt.gruppe.visible) blatt.zeichne(t - t10 + 3);
      for (const g of vorn84) g.visible = e.name !== 'bluete';    // Nahaufnahme am Bett: die Kamera steht vor dem Hocker, er ist nicht im Bild
      zeig(rougeF, !imBett); zeig([rougeB, garp], imBett); tuch.halter.visible = imBett;

      // ---------- Rouge am Fenster (Gegenlicht, kein Gesicht)
      ruhe(rougeF, t, { seed: 4, x: A.fenster_steh[0], y: BO });
      pose(rougeF, 1, 'fenster');
      const ZF = rougeF.zustand;
      ZF.rahmen = A.fenster_rahmen; ZF.bauchSeite = 0.75;
      ZF.blickMeer = weich(t, tFindet + 0.1, tFindet + 0.95);                               // bei „findet“ hebt sie den Kopf und schaut hinaus
      ZF.streich = Math.sin((t - tBauch) * 2.6 + 0.6) * (0.55 + 0.45 * weich(t, tBauch - 0.3, tBauch + 0.1));   // die Hand streicht leise über den Bauch
      ZF.atem = Math.sin(s * 2.1); ZF.wind = 0.25 * Math.sin(s * 0.9);

      // ---------- Rouge im Bett (Kopf links, flach, die Decke verdeckt Hüfte und Beine)
      const tot = weich(t, tUnd, tSinkt1);                                                  // der Atem wird still
      ruhe(rougeB, t, { seed: 4, x: A.bett_fuss[0], y: A.bett_fuss[1], staerke: 0.3 * (1 - 0.85 * tot) });
      liegen(rougeB, 1, { richtung: -1, natur: 0 });
      rougeB.imBett(weich(t, tSinkt0, tSinkt1));                                            // 0 = Hand leicht gehoben, 1 = liegt offen auf dem Deckenrand
      gefuehl(rougeB, 'neutral');
      const ZB = rougeB.zustand;
      ZB.atem = Math.sin(s * 2.1) * (1 - tot); ZB.bluete = klemme((t - tFall0) / (tFall1 - tFall0)); ZB.blueteZiel = A.bluete_boden;

      // ---------- Garp am Fußende: das Bündel liegt in seiner linken Armbeuge (im Bild rechts), die rechte Hand hängt ruhig
      ruhe(garp, t, { seed: 6, x: GX, y: BO, staerke: 0.5 });
      handBei(garp, 'L', -0.1, -0.56, 2.0); garp.zustand.hand.L = 'offen';
      const zumKind = e.name === 'faust' ? 1 : weich(t, tNamen + 0.15, tNamen + 0.6) * (1 - weich(t, tStirbt - 0.2, tStirbt + 0.1));
      const buendelPunkt = [GX + 60, BO + 400];
      schauZu(garp, kopfPunkt(rougeB), 0.85 * (1 - zumKind)); schauZu(garp, buendelPunkt, 0.9 * zumKind);
      gefuehl(garp, 'traurig');
      tuch.zustand.faust = weich(t, tAce + 0.12, tAce + 0.6); tuch.zustand.wackel = (t - tAce) * 5; tuch.neu();
      halten(garp, 'L', tuch.halter, { faust: false, winkel: aufrecht(garp, 'L', 0.18), versatz: [0, -10] });

      // ---------- Kamera, Untertitel, zeichnen
      kam(b, t, E, { ort });
      autoUt(b, imBett ? (e.name === 'bluete' ? [rougeB] : e.name === 'bett' ? [rougeB, garp] : [garp]) : e.name === 'striche' ? [] : [rougeF],
        e.name === 'bluete' ? { reihe: ['oben', 'unten', 'mitte'] } : {});   // Blüte und Hand bleiben frei: die Schrift steht dort oben
      fertig(rougeF); fertig(rougeB); fertig(garp);
    } };
  },
};
