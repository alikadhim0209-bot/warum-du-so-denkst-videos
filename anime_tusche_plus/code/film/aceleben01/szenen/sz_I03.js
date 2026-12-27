// sz_I03.js – Szene I03 (Sätze 123–127): Ruffy kniet und sucht den Zettel, Akainu holt aus, Ace stellt sich dazwischen, fällt Ruffy in die Arme, der Zettel verbrennt.
// BAUPLAN Abschnitt 5. Der Glutschein hinter Ace wächst, beim Treffer spritzt Blut, dann ein Schnitt. Danach sieht man Blut an Aces Brust und am Boden (hilf_umarmung_ace.js).
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleAdmiral } from '/flach2d/figur_admiral_plus.js';
import { baue as baueMarine } from '../orte/marineford.js';
import { form, blut } from '../motor/effekte2d.js';
import { satz, wort, weich, anteil, klemme, mische, ease } from '../motor/zeit.js';
import { ruhe, rennen, schauZu, greifen, gefuehl, erschrecken, mitGewicht, posenFolge, fertig, kopfPunkt, handPunkt, punktWelt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt } from './hilf_plus.js';
import { einstellungen, zeig, zeigeOrt, fange } from './hilf_ace.js';
import { handAufsicht } from './hilf_faeden.js';
import { glut, flocken, schattenFigur, LAVA_HELL, glutSchein, schleier, rauchWolken, knieSitz, lavaFaust } from './hilf_IJ_ace.js';
import { umarmung } from './hilf_umarmung_ace.js';
import { blutFleck } from './hilf_blut_ace.js';

export const szene = {
  id: 'I03', von: 123, bis: 127, ut: 'auto', utGruppe: { 'Du stellst': 'unten' }, stark: ['Knie', 'Akainu', 'dazwischen', 'Versprechen', 'Arme', 'Asche'], ein: { art: 'zoomPunkt', punkt: [540, 960] },
  baue(b) {
    const ort = legeOrt(b, baueMarine, { teil: 'ruinen' }), BO = ort.boden, RM = ort.anker.ruinen_mitte ?? [1400, 400];
    const ha = fange(b, () => handAufsicht(b, { boden: 'stein', kamera: false }));
    const RX = RM[0] - 420, RY = BO - 30, AX = RX + 330, AY = BO - 20, KX = RX + 620, KY = BO - 10;
    const dunkel = schleier(b, 52), schein = glutSchein(b, 55), rauchH = rauchWolken(b, 57, 10), licht = glutSchein(b, 62, [[420, 0x8a1c08, 0.26], [300, 0xc23c10, 0.28], [200, 0xe8701e, 0.3]]);
    const akainu = figur(b, erstelleAdmiral, { x: KX, y: KY, massstab: 0.4, ebene: 60, name: 'akainu', wer: 'akainu' });
    const lf = lavaFaust(b, 61);
    const ace = figur(b, erstelleAce, { x: RX - 760, y: AY, massstab: 0.38, ebene: 63, name: 'ace', hut: false });
    const ruffy = figur(b, erstelleRuffy17x, { x: RX, y: RY, massstab: 0.4, ebene: 64, name: 'ruffy', verband: true });
    const zettel = gruppe(b, 65); zettel.add(form(b.stil, [[-19, -12], [19, -13], [18, 12], [-18, 13]], 0xf6f0dc, { kontur: 0.6 }));
    const um = umarmung(b, { x: RM[0] - 250, y: BO - 30 });
    const rauchV = rauchWolken(b, 70, 6, 0x3a3034, 0.4), funken = glut(b, 72, 12), asche = flocken(b, 74, 16);
    const t1 = satz(123).start, tSucht = wort(123, 'sucht'), tAk = satz(124).start, tHolt = wort(124, 'holt'), tAuf = wort(124, 'auf'), tDu = satz(125).start, tDaz = wort(125, 'dazwischen');
    const tVer = wort(126, 'Versprechen'), tNicht = wort(126, 'nicht'), tFall = satz(127).start, tZett = wort(127, 'und'), tAsche = wort(127, 'Asche'), tE = satz(128).start;
    const ZP = [RX + 96, RY + 4], hAk = akainu.hoehePx ?? 900, aSk = akainu.wurzel.scale.y;
    const BL = [0.35, 1.2, 2.0, 2.8].map((w, i) => blut(b, { x: AX, y: AY + 400, t0: tFall - 0.3, winkel: w, anzahl: 7, seed: 41 + i, groesse: 5.5, dauer: 0.6, ebene: 73 }));
    const fleckA = blutFleck(b, { ebene: 63.9, seed: 6, laeufe: 3 });                    // der Treffer: Blut auf der Brust
    const E = einstellungen('I03', [
      [t1, 'knie'], [tSucht, 'zettel'], [tAk, 'akainu'], [tAuf, 'ruffy'], [tDu, 'sprung', { weit: true }], [tDaz, 'davor'], [tVer, 'gesicht'], [tFall, 'fall'], [tZett, 'asche'],
    ], tE);
    return { zeichne(t) {
      const e = E.bei(t), n = e.name, hand = n === 'asche', arme = n === 'fall';
      ha.zeige(hand); zeigeOrt(ort, !hand); um.zeig(arme);
      zeig(ruffy, !hand && !arme && ['knie', 'zettel', 'ruffy', 'sprung'].includes(n)); zeig(akainu, ['akainu', 'sprung', 'davor', 'gesicht'].includes(n)); zeig(ace, ['sprung', 'davor', 'gesicht'].includes(n));
      fleckA.gruppe.visible = false; zettel.visible = !hand && !arme && ruffy.wurzel.visible; for (const q of BL) { q.zeichne(t); q.gruppe.visible = n === 'gesicht'; }
      if (hand) {                                                          // der Zettel verbrennt in Ruffys Hand
        for (const q of [dunkel, schein, rauchH, rauchV, licht, funken, asche, lf]) q.gruppe.visible = false;
        ha.r.zeichne(t - tZett, klemme(anteil(t, tZett + 0.15, tAsche + 0.7))); b.schaue(540, 940, 1.12, 0); autoUt(b, [], { reihe: ['oben', 'unten'] });
        return;
      }
      ort.zeichne(t);
      const la = weich(t, tAk - 0.6, tAk + 0.05), hol = weich(t, tHolt, tHolt + 0.5), nah = n === 'davor' || n === 'gesicht';
      if (arme) {
        for (const q of [schein, rauchH, licht, funken, lf]) q.gruppe.visible = false;
        dunkel.zeichne(0.25); rauchV.zeichne(t, [RM[0], BO - 120], { breit: 1100, hoch: 230, k: 0.8, tempo: 0.12, groesse: 1.2 }); asche.zeichne(t, tFall - 1, [RM[0] - 100, BO + 380], { fall: true, dauer: 9, weite: 620, hoch: 620 });
        um.stelle(t, { tFall: tFall - 0.05, traenen: 0 }); um.fertig(t);
        b.schaue(RM[0] - 110, BO + 330, 1.62, 0); autoUt(b, [um.ruffy, um.ace], { reihe: ['oben', 'unten', 'mitte'] });
        return;
      }
      // ---- Ruffy sinkt auf die Knie, seine Hand sucht den Zettel; dann merkt er etwas
      const kn = weich(t, t1 + 0.35, t1 + 1.5), such = weich(t, tSucht - 0.1, tSucht + 0.3), wisch = Math.sin((t - tSucht) * 5) * 34 * (1 - weich(t, tSucht + 0.8, tSucht + 1.2)), merkt = weich(t, tAuf - 0.05, tAuf + 0.15);
      ruhe(ruffy, t, { seed: 3, x: RX, y: RY }); knieSitz(ruffy, kn, { hoch: mische(0.85, 0.74, such) });
      ruffy.knochen.brust.rotation.z -= 0.05 * such;
      greifen(ruffy, 'L', [ZP[0] + 14 + wisch, ZP[1] + 6], such * (1 - merkt), { hand: 'offen' });
      gefuehl(ruffy, merkt < 0.5 ? 'traurig' : 'schreck'); ruffy.zustand.lid = merkt < 0.5 ? 0.62 : 1; if (merkt < 0.5) ruffy.zustand.mundAuf = 0.12 + 0.05 * Math.sin(t * 6);
      if (merkt > 0) { erschrecken(ruffy, t, tAuf, { von: [KX, BO + 600], staerke: 0.6, dauer: 0.8, rest: 0.4 }); schauZu(ruffy, [KX - 100, BO + 800], merkt); } else schauZu(ruffy, ZP, kn);
      // ---- Akainu dunkel vor der Glut, holt aus. Der Schlag wird nie gezeigt.
      const ax = nah ? AX + 60 : KX;
      ruhe(akainu, t, { seed: 9, x: ax, y: KY, blick: false }); akainu.wurzel.scale.setScalar(aSk);
      posenFolge(akainu, t, [{ t: tHolt - 0.05, pose: 'stehen' }, { t: tHolt + 0.5, pose: 'ausholen' }]);
      akainu.zustand.lava = Math.max(la * 0.6, hol); gefuehl(akainu, 'wut'); akainu.zustand.blick = [-0.5, -0.5];
      // ---- Ace rennt vor und stellt sich mit ausgebreiteten Armen vor Ruffy
      if (t < tDaz - 0.28) { rennen(ace, t, { x0: RX - 640, x1: RX + 190, t0: tDu - 0.1, t1: tDaz - 0.28, y: AY - 40, seed: 5 }); gefuehl(ace, 'ernst'); }
      else {
        const s = ease(anteil(t, tDaz - 0.28, tDaz));
        ruhe(ace, t, { seed: 5, x: mische(RX + 190, AX, s), y: mische(AY - 40, AY, s), blick: false });
        mitGewicht(ace, weich(t, tDaz - 0.28, tDaz + 0.05), () => ace.pose('dazwischen'), { fuesse: false });
        gefuehl(ace, 'ernst'); ace.zustand.blick = [0, -0.15]; ace.zustand.lid = mische(0.92, 0.06, weich(t, tNicht + 0.05, tNicht + 0.5));   // er schließt ruhig die Augen
        if (t > tFall - 0.32) { gefuehl(ace, 'schreck'); ace.zustand.lid = 1; ace.wurzel.position.x -= 14 * weich(t, tFall - 0.32, tFall - 0.2); }   // der Treffer
      }
      // ---- Licht: die Glut hinter Ace wächst
      const wachs = weich(t, tVer, tFall);
      dunkel.zeichne(la * (nah || n === 'akainu' ? 1 : 0.7));
      schein.zeichne(t, [ax - 20, KY + hAk * 0.6], n === 'knie' || n === 'zettel' || n === 'ruffy' ? 0 : la, 0.9 + 0.25 * hol + 0.7 * wachs);
      licht.zeichne(t, [AX, AY + 430], nah ? 0.35 + 0.65 * wachs : 0, 1 + 0.5 * wachs);
      rauchH.zeichne(t, [ax, KY - 40], { breit: 560, hoch: 1250, k: n === 'akainu' || n === 'sprung' || nah ? la : 0, tempo: 0.16, groesse: 1.4 });
      rauchV.zeichne(t, [(RX + KX) / 2, BO - 130], { breit: 1200, hoch: 220, k: 0.8, tempo: 0.12, groesse: 1.2 });
      funken.zeichne(t, tAk, [nah ? AX : KX, BO + 200], { dauer: 1.8, breit: 700, hoch: 900, dauerhaft: true }); funken.gruppe.visible = !['knie', 'zettel'].includes(n);
      asche.zeichne(t, t1 - 1, [(RX + KX) / 2, BO + 350], { fall: true, dauer: 14, weite: 900, hoch: 700 });
      fertig(ruffy); fertig(akainu); fertig(ace);
      if (n === 'gesicht') fleckA.zeichne(punktWelt(ace, 'brust', [4, 60]), 0, 0.62, weich(t, tFall - 0.32, tFall + 0.5) * 0.9);
      schattenFigur(akainu, 0.55 * la, { hell: LAVA_HELL }); schattenFigur(ace, nah ? 0.12 : 0);
      zettel.position.set(ZP[0], ZP[1], 0); zettel.rotation.z = 0.2;
      const hP = handPunkt(akainu, 'R'); lf.zeichne(t, [hP[0], hP[1] + 20], akainu.wurzel.visible && !nah ? la * (0.4 + 0.4 * hol) : 0, 0.55 + 0.4 * hol);
      const kR = kopfPunkt(ruffy), u = e.u;
      const K = { knie: [RX + 60, BO + 320, 1.5], zettel: [RX + 45, BO + 170, 2.5], akainu: [KX - 20, KY + hAk * 0.62, 1.55], ruffy: [kR[0], kR[1] - 70, 2.7], sprung: [RX + 250, BO + 420, 1.05], davor: [AX, AY + 330, 1.62], gesicht: [AX, AY + 520, 2.7] }[n];
      const schutz = b.__plus; b.__plus = []; b.schaue(K[0], K[1] + 10 * u, K[2], 0); b.__plus = schutz;
      autoUt(b, [ruffy, ace, akainu].filter((f) => f.wurzel.visible), { reihe: ['unten', 'oben', 'mitte'] });
    } };
  },
};
