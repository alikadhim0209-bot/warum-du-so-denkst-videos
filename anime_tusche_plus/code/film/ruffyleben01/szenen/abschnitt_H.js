// abschnitt_H.js – Thriller Bark und Kuma (Sätze 102–111, ruffyleben01, Paket 5). Szenen H01–H04 nach BAUPLAN Abschnitt H.
// H04 ist in zwei Szenen geteilt (110 Hut/Zettel, 111 Zettel-Aufsicht), damit der Szenenwechsel auf Satzgrenze liegt.
// Fassung 2 (25.12.): Figuren groß (45–65 % der Bildhöhe), Schnitt alle 1–2,5 s (weit ↔ nah), Lücken zwischen den Sätzen mit Handlung gefüllt (fuell()).
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { erstelleSanji } from '/flach2d/figur_sanji_plus.js';
import { erstelleNami } from '/flach2d/figur_nami_plus.js';
import { erstelleChopper } from '/flach2d/figur_chopper_plus.js';
import { erstelleLysop } from '/flach2d/figur_lysop_plus.js';
import { erstelleRobin } from '/flach2d/figur_robin_plus.js';
import { erstelleBrook } from '/flach2d/figur_brook_plus.js';
import { erstelleMoria } from '/flach2d/figur_moria_plus.js';
import { erstelleKuma } from '/flach2d/figur_kuma_plus.js';
import { erstelleStrohhut, erstelleVivreCard, erstelleBierkrug } from '/flach2d/dinge_plus.js';
import { baue as baueGeist } from '../orte/geisterschiff.js';
import { satz, wort, zitat, weich, anteil, huegel, ease, easeAus, klemme, mische } from '../motor/zeit.js';
import { ruhe, gehen, sprechen, schauZu, gefuehl, fertig, kopfPunkt, handPunkt, greifen, zeigen, halten, hinfallen, aufstehen, liegen, knien, erschrecken, jubeln, posenFolge, mitGewicht } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera, autoUt, gruppe } from './hilf_plus.js';
import { funken, staub, form } from '../motor/effekte2d.js';
import { handAufsicht, ding } from './hilf_faeden.js';
import { A, P, fuell, schnitte, wind, pfoteDing, blutLache, noten, schattenForm, liegeLocker } from './hilf_GH.js';

const BO = 380;
const zeig = (fig, an) => { fig.wurzel.visible = !!an; return !!an; };
/** Ruffy liegt erschöpft auf dem Rücken (Fassung 17x, Pose am_boden), der Hut liegt neben dem Kopf. */
function liegeRuffy(RL, hut, t, x, y, an = true) {
  zeig(RL, an); hut.halter.visible = an;
  ruhe(RL, t, { seed: 5, x, y }); mitGewicht(RL, 1, () => RL.pose('am_boden')); RL.zustand.hut = false;
  const k = kopfPunkt(RL); hut.halter.position.set(k[0] - 185, y + 4, 0); hut.halter.rotation.z = 0.12;
}

export const szenen = [
  // ------------------------------------------------------------------------------------------------ H01 (102–103)
  { id: 'H01', von: 102, bis: 103, ut: 'auto', stark: ['Schatten', 'Brook', 'Geige'], ein: { art: 'vordergrund', sorte: 'nebel', richtung: 'rechts' },
    baue(b) {
      const t103 = satz(103).start, tSt = wort(102, 'stiehlt'), tSch = wort(102, 'Schatten'), tFr = wort(102, 'Freunde');
      const tSk = wort(103, 'Skelett'), tAf = wort(103, 'Afro'), tGe = wort(103, 'Geige'), tB = wort(103, 'Brook');
      const ort = legeOrt(b, baueGeist, { zeit: 'nacht' });
      const moria = figur(b, erstelleMoria, { x: 1290, y: BO, massstab: 0.28, ebene: 60, name: 'moria' });
      const schat = schattenForm(b, 61);
      const zoro = figur(b, erstelleZoro, { x: 900, y: BO, massstab: 0.42, ebene: 63, name: 'zoro' });
      const ruffy = figur(b, erstelleRuffy, { x: 620, y: BO - 14, massstab: 0.42, ebene: 65, name: 'ruffy' });
      const brook = figur(b, erstelleBrook, { x: 230, y: BO, massstab: 0.34, ebene: 66, name: 'brook', stock: true });
      const nt = noten(b, 70);
      const fk = funken(b, { x: 1000, y: BO + 40, t0: tSch, anzahl: 10, seed: 2, farbe: 0xb0a0ff, groesse: 22, dauer: 0.6 });
      return { zeichne(t) {
        ort.zeichne(t);
        const teilB = t >= t103;
        // Moria: Schere auf, Schnitt bei „Schatten“, lacht
        ruhe(moria, t, { seed: 2, x: 1290, y: BO }); gefuehl(moria, 'lachen');
        if ('schere' in moria.zustand) moria.zustand.schere = true;
        moria.zustand.schereAuf = weich(t, tSt - 0.3, tSt + 0.3) * (1 - weich(t, tSch - 0.08, tSch + 0.02));
        posenFolge(moria, t, [{ t: tSt - 0.4, pose: 'stehen' }, { t: tSch, pose: 'schere_schnitt', halte: 0.5 }, { t: tFr + 0.3, pose: 'lachen', halte: 99 }]);
        // Zoros Schatten wird lang gezogen, abgeschnitten und fliegt zu Moria; Zoro kippt um
        const zug = weich(t, tSt, tSch), weg = anteil(t, tSch, tSch + 0.5);
        schat.setze(mische(930, 1180, easeAus(weg)), mische(BO - 4, BO + 560, easeAus(weg)), mische(0.5, 1.5, zug) * (1 - 0.6 * weg), 1 - 0.3 * weg, 0.9 * weg, t > tSt - 0.2 && weg < 1);
        ruhe(zoro, t, { seed: 4, x: 900, y: BO }); gefuehl(zoro, t < tSt ? 'ernst' : 'schreck'); schauZu(zoro, t < tSch ? [1060, BO] : kopfPunkt(moria), 1);
        erschrecken(zoro, t, tSt + 0.1, { von: [1100, 600], rest: 0.5 });
        const zf = hinfallen(zoro, t, tSch + 0.3, { richtung: 1 }); liegeLocker(zoro, zf, 0);       // kippt nach rechts, weg von Ruffy und Brook; liegt locker
        if (zf >= 1) { gefuehl(zoro, 'ernst'); zoro.zustand.augeOffen = 0.06; }
        fk.zeichne(t);
        // Ruffy: wütend auf Moria, dann staunt er über Brook
        ruhe(ruffy, t, { seed: 1, x: 620, y: BO - 14 }); gefuehl(ruffy, !teilB ? (t < tSch ? 'ernst' : 'wut') : 'lachen');
        schauZu(ruffy, teilB ? kopfPunkt(brook) : kopfPunkt(moria), 1);
        if (!teilB) zeigen(ruffy, 'L', kopfPunkt(moria), weich(t, tFr - 0.1, tFr + 0.2)); else jubeln(ruffy, t, 0.6 * weich(t, tAf, tAf + 0.3) * (1 - weich(t, tGe, tGe + 0.4)));
        // Brook: lüftet den Zylinder, lacht, spielt Geige, verbeugt sich
        zeig(brook, teilB); ruhe(brook, t, { seed: 3, x: 230, y: BO }); gefuehl(brook, 'lachen');
        const spielt = t >= tGe - 0.35 && t < tB - 0.2;
        posenFolge(brook, t, [{ t: t103, pose: 'stehen' }, { t: tSk + 0.2, pose: 'lachen', halte: 0.4 }, { t: tGe - 0.1, pose: 'geige', halte: Math.max(0.2, tB - tGe - 0.25) }, { t: tB + 0.25, pose: 'verbeugen', halte: 99 }]);
        if ('geige' in brook.zustand) brook.zustand.geige = spielt; if ('stock' in brook.zustand) brook.zustand.stock = !spielt;
        brook.zustand.hutWinkel = 0.4 * huegel(t, t103 + 0.15, t103 + 0.95, 0.25);
        if (spielt) brook.wurzel.rotation.z = 0.03 * Math.sin(t * 5); else brook.wurzel.rotation.z = 0;
        if (brook.mund) brook.mund(t > tSk && !spielt ? 0.5 + 0.5 * Math.sin(t * 14) : 0);
        const kb = kopfPunkt(brook); nt.zeichne(t, kb[0] + 60, kb[1] - 40, spielt && t > tGe);
        // Kamera: Schiff mit Moria (kurz) → Schere nah → Zoros Schatten → Ruffy nah | Brook ganz → Schädel nah → Ruffy staunt → Brook geigt → Verbeugung vor Ruffy
        kamera(b, t, schnitte([
          { t: -1, x: 900, y: 900, zoom: 0.72, fahrt: [90, 0] },
          { t: tSt - 0.15, ...P(moria, 1.0, 0.8) },
          { t: wort(102, 'ein') + 0.05, x: 1130, y: BO + 330, zoom: 1.3 },
          { t: tFr, ...P(ruffy, 2.0, 0.6) },
          { t: t103, ...A(brook, 1.15) },
          { t: tSk - 0.07, ...A([brook, ruffy], 1.5) },                                                // Endfix: Ruffy nicht mehr am Rand angeschnitten
          { t: tAf + 0.05, ...P(ruffy, 2.0, 0.6) },
          { t: tGe - 0.13, ...A(brook, 1.2) },
          { t: tB - 0.11, ...A([brook, ruffy]) },
        ]));
        autoUt(b, [ruffy, moria, brook, zoro].filter((f) => f.wurzel.visible));
        fertig(moria); fertig(zoro); fertig(ruffy); fertig(brook);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ H02 (104–105)
  { id: 'H02', von: 104, bis: 105, ut: { 104: 'auto', 105: 'oben' }, stark: ['Kuma', 'Bibel', 'Handschuh'], ein: { art: 'reissschwenk', richtung: 'links' },
    baue(b) {
      const t104 = satz(104).start, t105 = satz(105).start, tBae = wort(104, 'Bärenohren'), tVor = wort(104, 'vor'), tEr = wort(105, 'Er'), tKopf = wort(105, 'Kopf');
      const ort = legeOrt(b, baueGeist, { truemmer: true });
      const KX = 1080;
      const kuma = figur(b, erstelleKuma, { x: KX, y: BO, massstab: 0.26, ebene: 60, name: 'kuma' });
      // am Boden, mit Abstand (niemand über- oder aufeinander): Nami liegt vorn links; Robin und Sanji sind zusammengesackt (knien, Kopf hängt), Chopper und Lysop liegen hinten
      const lieg = [[erstelleNami, 215, 338, -1, 69, 0.38, 'l'], [erstelleRobin, -200, 404, 1, 61, 0.38, 'k'], [erstelleSanji, 0, 398, 1, 62, 0.38, 'k'], [erstelleLysop, 195, 404, -1, 61, 0.36, 'k'], [erstelleChopper, 1190, 410, 1, 62, 0.42, 'l']]
        .map(([e, x, y, r, eb, ms, art], i) => ({ f: figur(b, e, { x, y, massstab: ms, ebene: eb, name: 'l' + i, ...(e === erstelleRobin ? { outfit: 'enies' } : {}) }), x, y, r, art }));
      const ruffy = figur(b, erstelleRuffy, { x: 560, y: BO - 20, massstab: 0.42, ebene: 66, name: 'ruffy' });
      const zoro = figur(b, erstelleZoro, { x: 800, y: BO - 8, massstab: 0.42, ebene: 65, name: 'zoro' });
      const hut = ding(b, erstelleStrohhut, { massstab: 0.42, ebene: 69, punkt: 'kopf' });
      const RL = figur(b, erstelleRuffy17x, { x: 600, y: 344, massstab: 0.42, ebene: 70, name: 'ruffyL' });
      const pfote = pfoteDing(b, 74);
      const st = staub(b, { x: KX, y: BO, t0: t104 + 0.25, anzahl: 8, seed: 3, breite: 340, groesse: 80, farbe: 0xb8b0a8, dauer: 1.2 });
      return { zeichne(t) {
        ort.zeichne(t);
        const unten = t >= t105;
        // Kuma: liest in der Bibel, klappt sie zu, zieht den Handschuh aus
        ruhe(kuma, t, { seed: 4, x: KX, y: BO }); gefuehl(kuma, 'neutral'); kuma.zustand.baer = 1; kuma.zustand.bibel = t < tEr - 0.2 ? 1 : 0;
        posenFolge(kuma, t, [{ t: t104, pose: 'bibel', halte: Math.max(0.3, tEr - 0.5 - t104) }, { t: tEr, pose: 'handschuh_ausziehen', halte: 0.3 }, { t: tKopf + 0.1, pose: 'handflaeche', halte: 99 }]);
        if (kuma.zustand.handschuh) kuma.zustand.handschuh.R = t < tEr + 0.3 ? 1 : 0;
        if (kuma.zustand.pfoten) kuma.zustand.pfoten.R = 1;
        schauZu(kuma, [600, 500], 1);
        // Ruffy und Zoro stehen noch (keuchen), dann liegen alle
        zeig(ruffy, !unten); ruhe(ruffy, t, { seed: 5, x: 560, y: BO - 20 + 8 * Math.abs(Math.sin(t * 4)) }); gefuehl(ruffy, 'wut'); schauZu(ruffy, kopfPunkt(kuma), 1);
        mitGewicht(ruffy, 0.6, () => ruffy.pose('pistole')); ruffy.wurzel.rotation.z = 0.03 * Math.sin(t * 2.2);
        ruhe(zoro, t, { seed: 6, x: unten ? 985 : 800, y: BO - 8 });
        if (!unten) posenFolge(zoro, t, [{ t: t104, pose: 'griff' }, { t: tVor, pose: 'gezogen', halte: 99 }]); else knien(zoro, 1, { bein: 'R' });
        gefuehl(zoro, unten ? 'wut' : 'ernst'); schauZu(zoro, kopfPunkt(kuma), unten ? 0.35 : 0.6);                 // nie grinsen; Kopf nur wenig drehen (Ohrringe bleiben am Ohr)
        liegeRuffy(RL, hut, t, 620, 344, unten); gefuehl(RL, 'neutral'); RL.zustand.lid = 0.03; RL.zustand.traenen = 0; liegeLocker(RL, 0.6, 0);   // bewusstlos: Augen zu, keine Tränen
        lieg.forEach(({ f, x, y, r, art }, i) => {
          ruhe(f, t, { seed: 50 + i, x, y, blick: false });
          if (art === 'l') { liegen(f, 1, { richtung: r }); liegeLocker(f, 1, i); }
          else { knien(f, 1, { bein: 'beide', haende: 'knie' }); f.knochen.kopf.rotation.z += 0.5 * r; if (f.knochen.brust) f.knochen.brust.rotation.z += 0.32 * r; f.wurzel.rotation.z += 0.16 * r; }   // deutlich zusammengesackt
          gefuehl(f, 'traurig'); const Z = f.zustand; if ('traenen' in Z) Z.traenen = 0; Z.auge = 'bogen'; if ('lid' in Z) Z.lid = 0.05;      // Augen zu, niemand lächelt
        });
        st.zeichne(t);
        // Pfote senkt sich über Ruffys Kopf
        const kR = kopfPunkt(RL), up = weich(t, tKopf - 0.2, tKopf + 0.5);
        pfote.setze(kR[0] + 50, kR[1] + mische(760, 345, up), 0.85, unten && t > tKopf - 0.3, 0.08);
        // Kamera: Kuma von unten nach oben → Kopf mit Bärenohren → Ruffy und Zoro davor | Fahrt über die Liegenden → Handschuh aus → Pfote über Ruffys Kopf
        kamera(b, t, schnitte([
          { t: -1, x: KX, y: 620, zoom: 0.9, fahrt: [0, 520] },
          { t: tBae - 0.03, ...P(kuma, 1.5, 0.3) },
          { t: tVor - 0.03, ...A([ruffy, zoro], 1.4) },
          { t: t105, x: 150, y: 560, zoom: 1.45, fahrt: [600, 0] },
          { t: tEr - 0.05, punch: handPunkt(kuma, 'R'), zoom: 1.25 },
          { t: tKopf - 0.17, punch: [kR[0] + 40, kR[1] + 210], zoom: 1.7 },
        ]));
        autoUt(b, [kuma, ruffy, zoro, RL].filter((f) => f.wurzel.visible));
        fertig(kuma); fertig(ruffy); fertig(zoro); fertig(RL); lieg.forEach(({ f }) => fertig(f));
      } };
    } },

  // ------------------------------------------------------------------------------------------------ H03 (106–109)
  { id: 'H03', von: 106, bis: 109, ut: 'auto', stark: ['Zoro', 'Blut', 'Nichts'], ein: { art: 'blinzeln' },
    baue(b) {
      const t106 = satz(106).start, t107 = satz(107).start, e107 = satz(107).ende, e108 = satz(108).ende, t109 = satz(109).start, e109 = satz(109).ende;
      const tSteht = wort(107, 'steht'), tAr = wort(107, 'Arme'), tAl = wort(107, 'Alles'), z108 = zitat(108), tGar = wort(108, 'Gar');
      const ort = legeOrt(b, baueGeist, { truemmer: true, zeit: 'morgen' });
      const ZX = 1250, RX0 = 420, RX1 = 300, BX = 110;
      // Runde 3: alle Figuren liegen über der vordersten Ort-Schicht (82, Sonnenstrahlen), damit kein Lichtstrahl vor ihnen liegt
      const lache = blutLache(b, 84), lache2 = blutLache(b, 84, { n: 2 }), lache3 = blutLache(b, 84, { n: 2 });      // Endfix: mehr Blut am Boden um Zoro (dezent, Erwachsener)
      const zoro = figur(b, erstelleZoro, { x: ZX, y: BO, massstab: 0.42, ebene: 91, name: 'zoro' });
      const sanji = figur(b, erstelleSanji, { x: 760, y: BO - 6, massstab: 0.42, ebene: 92, name: 'sanji' });
      const brook = figur(b, erstelleBrook, { x: BX, y: BO + 6, massstab: 0.34, ebene: 90, name: 'brook' });
      const k2 = ding(b, erstelleBierkrug, { massstab: 0.3, ebene: 89 }), k1 = ding(b, erstelleBierkrug, { massstab: 0.3, ebene: 93 });
      const ruffy = figur(b, erstelleRuffy, { x: RX0, y: BO - 10, massstab: 0.42, ebene: 94, name: 'ruffy' });
      const hut = ding(b, erstelleStrohhut, { massstab: 0.42, ebene: 97, punkt: 'kopf' });
      const RL = figur(b, erstelleRuffy17x, { x: RX0, y: BO - 30, massstab: 0.42, ebene: 98, name: 'ruffyL' });
      const kippe = gruppe(b, 94); kippe.add(form(b.stil, [[-14, -3], [14, -3], [14, 3], [-14, 3]], 0xf2efe6, { ordnung: 0, kontur: 0.5 })); kippe.add(form(b.stil, [[14, -3], [20, -3], [20, 3], [14, 3]], 0xe8742a, { ordnung: 1, kontur: 0 }));
      const tAuf = t106 + 0.8, tFall = e107 + 0.3;
      return { zeichne(t) {
        ort.zeichne(t);
        // Ruffy wacht auf, steht auf, hüpft und spannt die Arme; läuft dann zu Brook und stößt mit ihm an
        const wach = t >= tAuf;
        liegeRuffy(RL, hut, t, RX0, BO - 30, !wach); gefuehl(RL, 'neutral'); liegeLocker(RL, 0.6, 0); RL.zustand.lid = weich(t, t106 + 0.15, t106 + 0.55);
        zeig(ruffy, wach);
        const hop = huegel(t, tAuf + 0.9, t107 - 0.05, 0.2);
        if (t < t107) { ruhe(ruffy, t, { seed: 1, x: RX0, y: BO - 10 + 46 * hop * Math.abs(Math.sin((t - tAuf) * 8)) }); knien(ruffy, 1 - ease(anteil(t, tAuf + 0.1, tAuf + 0.75)), { bein: 'R' }); jubeln(ruffy, t, hop); }   // nach dem Schnitt kniet er schon und steht auf (kein Kippen als Brett)
        else gehen(ruffy, t, { x0: RX0, x1: RX1, t0: t107 + 0.1, t1: t107 + 0.8, seed: 1, y: BO - 10 });
        gefuehl(ruffy, t < tAuf + 0.6 ? 'neutral' : t < e109 ? 'lachen' : 'neutral');
        ruhe(brook, t, { seed: 9, x: BX, y: BO + 6 }); gefuehl(brook, 'lachen'); if (brook.mund) brook.mund(t > t109 ? 0.5 + 0.5 * Math.sin(t * 13) : 0);
        const an = weich(t, t109 + 0.3, t109 + 0.6), ruck = 24 * Math.sin(Math.PI * anteil(t, t109 + 0.6, t109 + 0.9));
        if (t >= t107 + 0.8) {
          greifen(ruffy, 'R', [mische(RX1 - 120, 222, an), BO + mische(360, 560, an) + ruck], 1); halten(ruffy, 'R', k1.halter, { winkel: 0 });
          greifen(brook, 'L', [mische(BX + 110, 196, an), BO + mische(400, 570, an) + ruck], 1); halten(brook, 'L', k2.halter, { winkel: 0 });
          if (t < e109) schauZu(ruffy, kopfPunkt(brook), 1); else schauZu(ruffy, [RX1, BO + 900], 1);
        }
        k1.halter.visible = k2.halter.visible = t >= t107 + 0.8;
        // Sanji sucht, bleibt stehen, die Zigarette fällt ihm aus dem Mund; in der Pause tritt er näher
        if (t < e108) gehen(sanji, t, { x0: 760, x1: 1000, t0: t107 + 0.05, t1: tSteht + 0.4, seed: 3, y: BO - 6 });
        else gehen(sanji, t, { x0: 1000, x1: 1075, t0: e108 + 0.4, t1: e108 + 1.3, seed: 3, y: BO - 6 });
        gefuehl(sanji, t < tSteht ? 'ernst' : 'schreck'); schauZu(sanji, t < tSteht ? [1400, 700] : kopfPunkt(zoro), 1);
        erschrecken(sanji, t, tSteht + 0.15, { von: [ZX, 800], staerke: 0.8, rest: 0.3 });
        if ('zigarette' in sanji.zustand) sanji.zustand.zigarette = t < tFall ? 1 : 0;
        const ks = kopfPunkt(sanji), uf = anteil(t, tFall, tFall + 0.55);
        kippe.visible = t >= tFall; kippe.position.set(ks[0] + 34 + 20 * uf, mische(ks[1] - 52, BO - 2, uf * uf), 0); kippe.rotation.z = uf < 1 ? uf * 7 : 0.2;
        // Zoro steht, Arme verschränkt, schwankt kaum merklich; Blut tropft in die Lache; er spricht
        ruhe(zoro, t, { seed: 5, x: ZX, y: BO }); gefuehl(zoro, 'ernst'); mitGewicht(zoro, 1, () => zoro.pose('verschraenkt'));
        zoro.wurzel.rotation.z = 0.014 * Math.sin(t * 1.7) + (t > e108 + 1.4 && t < t109 ? 0.006 * Math.sin(t * 43) : 0);
        zoro.zustand.lid = t > wort(109, 'Nacht') + 0.3 ? 1 - weich(t, wort(109, 'Nacht') + 0.3, wort(109, 'Nacht') + 0.8) * 0.85 : zoro.zustand.lid;
        if (z108 && t >= z108.von - 0.1 && t < z108.bis + 0.2) sprechen(zoro, t, z108.woerter, { geste: false });
        lache.zeichne(t, ZX + 10, BO - 10, 0.75 + 0.55 * weich(t, tSteht, tAl + 0.8), 300, 62);
        lache2.zeichne(t + 0.4, ZX + 215, BO - 34, 0.5, 250, 30); lache3.zeichne(t + 0.9, ZX - 150, BO - 46, 0.36, 235, 26);
        const kz = kopfPunkt(zoro), arme = [kz[0], kz[1] - 175];
        // Kamera: Ruffys Augen gehen auf → steht auf → hüpft nah | Sanji sucht → Zoro von den Stiefeln hoch → ganz → Blutlache nah → Sanji erschrickt
        //         → Zoro näher → nah → ganz nah (spricht) | Pause: Sanji tritt heran → verschränkte Arme zittern | Ruffy und Brook stoßen an → Zoro allein → Zoros Augen → Ruffy lacht
        kamera(b, t, schnitte([
          { t: -1, ...P(RL, 2.2, 0) },
          { t: tAuf, ...A(ruffy, 1.4) },
          { t: tAuf + 0.95, ...P(ruffy, 1.9, 0.9) },
          { t: t107, ...A(sanji, 1.45) },
          { t: tSteht - 0.05, x: ZX, y: 600, zoom: 1.6, fahrt: [0, 440] },
          { t: tAr, ...A(zoro, 1.45) },
          { t: tAl, punch: [ZX + 10, BO + 70], zoom: 2.4 },
          { t: e107, ...P(sanji, 2.1, 0.6) },
          { t: z108.von - 0.72, ...P(zoro, 1.8, 0.8) },
          { t: z108.von - 0.05, ...P(zoro, 2.3, 0.5) },
          { t: tGar - 0.02, ...P(zoro, 2.8, 0.3) },
        ], fuell(e108, t109, [
          { dt: 0.3, ...A([sanji, zoro], 1.3) },
          { dt: 1.5, punch: arme, zoom: 2.6 },
        ]), [
          { t: t109, ...A([brook, ruffy], 1.2) },
          { t: wort(109, 'was'), ...A(zoro, 1.25, { fahrt: [70, 0] }) },
          { t: wort(109, 'Nacht'), ...P(zoro, 2.3, 0.5) },
          { t: wort(109, 'getan'), ...P(ruffy, 2.0, 0.6) },
        ]));
        autoUt(b, [ruffy, RL, zoro, sanji, brook].filter((f) => f.wurzel.visible));
        for (const f of [zoro, sanji, brook, ruffy, RL]) fertig(f);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ H04 (110)
  { id: 'H04', von: 110, bis: 110, ut: 'auto', stark: ['Zettel', 'Hutband'], ein: { art: 'schub', richtung: 'rechts' },
    baue(b) {
      const t110 = satz(110).start, tZ = wort(110, 'Zettel'), tH = wort(110, 'Hutband'), tEr = wort(110, 'Er'), tLe = wort(110, 'Leben');
      const ort = legeOrt(b, baueGeist, { truemmer: true, zeit: 'morgen' });
      const CX = 560, tCut = tZ - 0.1;
      // Runde 3: derselbe Ruffy wie vorher (Hut bleibt auf dem Kopf), er zieht den kleinen Zettel seitlich aus dem Hutband; Figuren über der Strahlen-Schicht (82)
      const ruffy = figur(b, erstelleRuffy, { x: CX, y: BO, massstab: 0.42, ebene: 92, name: 'ruffy' });
      const zA = ding(b, erstelleVivreCard, { massstab: 0.2, ebene: 94 }), zB = ding(b, erstelleVivreCard, { massstab: 0.2, ebene: 91 });
      let karte = [CX + 150, BO + 500];
      return { auge: () => b.zuBild(karte[0], karte[1]), zeichne(t) {
        ort.zeichne(t);
        ruhe(ruffy, t, { seed: 2, x: CX, y: BO }); wind(ruffy, t, 0.5);
        gefuehl(ruffy, t < tEr ? 'neutral' : 'ernst'); if ('traenen' in ruffy.zustand) ruffy.zustand.traenen = 0;      // erst still, dann ernst – keine Tränen
        const kr = kopfPunkt(ruffy), gk = weich(t, t110 + 0.05, t110 + 0.5);
        const raus = weich(t, tCut + 0.15, tH - 0.15), hoch = weich(t, tH - 0.1, tH + 0.45);
        const band = [kr[0] + 84, kr[1] + 82], vor = [CX + 178, BO + 462];                               // Endfix: Hand mit dem Zettel seitlich vor der Schulter (Unterarm hoch, kein Z-Knick vor der Brust)
        // rechte Hand hält die Krempe, die linke greift ans Hutband, zieht den Zettel heraus und hält ihn vor die Brust
        ruffy.zustand.hutWinkel = 0.05 * gk * (1 - hoch);                                              // nur EINE Hand geht zum Hut (zwei erhobene Arme sahen wie 'Hände hoch' aus)
        const hand = [mische(band[0] + 10, vor[0], hoch), mische(band[1] - 6 + 44 * raus, vor[1], hoch)];
        greifen(ruffy, 'L', hand, gk, hoch > 0 ? { handWinkel: mische(2.2, 2.85, hoch) } : {}); if (gk > 0.3) ruffy.zustand.arm.L = 'vor';
        // Endfix: der Zettel liegt immer sichtbar VOR der Hand (Ebene über der Figur) und geht mit ihr vom Hutband vor die Schulter
        zA.halter.visible = t >= tCut; zA.halter.position.set(mische(band[0], hand[0] + 4, hoch), mische(band[1], hand[1] - 8, hoch), 0); zA.halter.scale.set(1, Math.max(0.08, raus), 1); zA.halter.rotation.z = -0.12 * (1 - hoch) + 0.05 * Math.sin(t * 9) * (1 - raus) + 0.1 * hoch;
        zB.halter.visible = false; if (hoch > 0.5) ruffy.zustand.hand.L = 'offen';
        karte = [hand[0], hand[1] + 30];
        schauZu(ruffy, hoch > 0.3 ? karte : t >= tCut ? band : [CX + 200, BO + 800], 1);
        // Kamera: Ruffy greift an den Hut → Hutband nah, der Zettel kommt heraus → Ruffy ganz mit Zettel → Gesicht → Ruffy mit Zettel halbnah (Gesicht mittig, nichts angeschnitten)
        kamera(b, t, schnitte([
          { t: -1, ...A(ruffy, 1.45) },
          { t: tCut, punch: [band[0] - 30, band[1] - 10], zoom: 2.4 },
          { t: tH + 0.1, ...A(ruffy, 1.5) },
          { t: tEr, ...P(ruffy, 2.1, 0.6) },
          { t: tLe - 0.1, x: CX + 50, y: BO + 540, zoom: 2.0, fahrt: [14, 0] },
        ]));
        autoUt(b, [ruffy]);
        fertig(ruffy);
      } };
    } },

  // ------------------------------------------------------------------------------------------------ H04b (111)
  { id: 'H04b', von: 111, bis: 111, ut: 'auto', stark: ['Zettel'], ein: { art: 'zoomPunkt', punkt: (alt) => alt?.auge?.() ?? [540, 900], dauer: 0.7 },
    baue(b) {
      const t111 = satz(111).start, tEnd = satz(112).start;
      const ha = handAufsicht(b, { boden: 'stein' });
      return { zeichne(t) { ha.zeichne(t, 0.2 + 0.45 * anteil(t, t111, tEnd)); } };
    } },
];
