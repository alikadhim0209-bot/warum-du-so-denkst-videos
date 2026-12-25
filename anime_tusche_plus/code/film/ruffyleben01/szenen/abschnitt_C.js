// abschnitt_C.js – Abschnitt C (Sätze 32–44): Berg Corvo (BAUPLAN C01–C07), Paket 2.
// C01 Garp packt Ruffy, wirft ihn zu den Bergräubern · C02 Ace auf dem Büffel, Verfolgung im Wald · C03 Sabo springt vom Ast · C04 Schuppen: Schatten-Schläge, Wand bricht
// C05 Sake-Schalen auf dem Baumstumpf (Brüder) · C06 Sabos Boot brennt · C07 Klippe (Merkbild, hilf_faeden.klippe).
// Runde 3 (24.12.): Figuren gross im Bild, Kamera bleibt in der Welt (kamOrt), Schnitte alle 1-2 s, Bueffel/Schalen neu, C04/C05/C07 neu gestellt.
// Alles hängt nur von t ab; Wörter über wort(n,'…'), nie feste Sekunden. Alle Figuren Maßstab 0.5 (echte Größenverhältnisse).
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { erstelleDadan } from '/flach2d/figur_dadan_plus.js';
import { erstelleBandit } from '/flach2d/figur_bandit_plus.js';
import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';
import { erstelleKrokodil } from '/flach2d/wesen_plus.js';
import { erstelleSaboBoot, erstelleAdelsschiff } from '/flach2d/schiffe_plus.js';
import { erstelleEisenrohr, erstelleMesser } from '/flach2d/dinge_plus.js';
import { baue as baueHafen } from '../orte/fuschia_hafen.js';
import { baue as baueBerg } from '../orte/corvo_berg.js';
import { baue as baueSchuppen } from '../orte/muellberg_schuppen.js';
import { baue as baueMeer } from '../orte/meer.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, wortEnde, zitat, weich, anteil, klemme, mische, huegel, zufall } from '../motor/zeit.js';
import { form } from '../motor/effekte2d.js';
import { ruhe, gehen, rennen, sprechen, schauZu, greifen, halten, gefuehl, erschrecken, mitGewicht, fertig, kopfPunkt, handPunkt, punktWelt, masse, weinen, jubeln, sitzen, hinfallen, aufstehen, knien, armZu, beinZu, zeigen, grund, sitzHoehe } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, autoUt, hintergrundLeute, setzeEbene, sitzKiste } from './hilf_plus.js';
import { ding, klippe } from './hilf_faeden.js';
import { stelle } from './hilf_CD.js';
import { zeigeOrt, wurf, dreheUm, haengen, zigarette, nur, strampeln, buffel, schaleForm, flammeForm, kamOrt, zappeln, grasBuckel, ohneBlessuren } from './hilf_CD.js';
import * as THREE from 'three';

const kam = kamOrt;                                              // kamera() + Bildausschnitt bleibt im Ort (kein Papier am Rand)
const M = 0.5;                                                  // einheitlicher Film-Maßstab (Kinder 490–560 px, Erwachsene 740–1220 px)
const kind = (b, o) => ohneBlessuren(figur(b, erstelleRuffyKindBerg, { massstab: M, ebene: 60, ...o }));   // Endfix: Kinder ohne Kratzer/Schrammen/Flecken (Narbe unter dem Auge und Pflaster bleiben)
const aceK = (b, o) => ohneBlessuren(figur(b, erstelleAceKind, o));
const pose = (fig, k, name) => mitGewicht(fig, k, () => fig.pose(name));
const armeHoch = (fig, k = 1) => { for (const X of ['L', 'R']) { const s = X === 'L' ? 1 : -1, sch = fig.punkte()['oberarm_' + X].p, Mf = masse(fig); armZu(fig, X, [sch[0] + s * 40 * Mf.f, sch[1] + (Mf.OA + Mf.UA) * 0.86], s * 3.0, k, { knick: -s }); fig.zustand.hand[X] = 'faust'; fig.zustand.arm[X] = 'vor'; } };

export const szenen = [
  // ================================================================================================================ C01 (Sätze 32–34)
  { id: 'C01', von: 32, bis: 34, ut: 'auto', stark: ['packt', 'Garp', 'wirft', 'Marine', 'Pirat'], ein: { art: 'vordergrund', sorte: 'mantel', richtung: 'rechts' },
    baue(b) {
      const hafen = legeOrt(b, baueHafen, { zeit: 'tag' }), berg = legeOrt(b, baueBerg, { teil: 'huette', zeit: 'tag' });
      zeigeOrt(hafen, false); zeigeOrt(berg, false);
      const BO = 400, TUX = berg.anker.huette_tuer[0], gY = (x) => (berg.bodenY ? berg.bodenY(x) : BO);
      const ruffy = kind(b, { x: -60, y: BO - 10, ebene: 85, name: 'ruffy', schatten: false });   // über Garps Faust und über dem Vordergrund-Gras
      const garp = figur(b, erstelleGarp, { x: 400, y: BO + 30, massstab: M, ebene: 64, name: 'garp' });
      const dadan = figur(b, erstelleDadan, { x: TUX + 80, y: gY(TUX + 80) - 30, massstab: M, ebene: 58, name: 'dadan' });
      const r1 = figur(b, erstelleBandit, { nr: 2, x: TUX + 430, y: gY(TUX + 430) - 70, massstab: M, ebene: 57, name: 'r1' });
      const r2 = figur(b, erstelleBandit, { nr: 3, x: TUX + 250, y: gY(TUX + 250) - 90, massstab: M, ebene: 55, name: 'r2' });
      const r3 = figur(b, erstelleBandit, { nr: 4, x: TUX + 640, y: gY(TUX + 640) - 20, massstab: M, ebene: 59, name: 'r3' });
      const zg = gruppe(b, 66), stummel = zigarette(form, b.stil, zg, ellipse);
      const t32 = satz(32).start, tPackt = wort(32, 'packt'), tGarp = wort(32, 'Garp');
      const t33 = satz(33).start, tWirft = wort(33, 'wirft'), tMarine = wort(33, 'Marine'), tMachen = wort(33, 'machen');
      const t34 = satz(34).start, tPirat = wort(34, 'Pirat'), tIch = wort(34, 'Ich');
      const GX = TUX - 800, landX = TUX - 400, sitzX = TUX - 350, wT = tWirft, tRel = wT + 0.1, FT = 0.62, tLand = tRel + FT, tZig = tMachen + 0.3;
      // Garp am Berg: hält Ruffy am Kragen, holt aus, schleudert, steht wieder
      const garpBerg = (t) => {
        ruhe(garp, t, { seed: 3, x: GX, y: gY(GX) + 20 });
        const aus = weich(t, t33 - 0.1, wT - 0.1), los = weich(t, wT - 0.02, wT + 0.14), zur = weich(t, wT + 0.45, wT + 0.85);
        pose(garp, 1 - aus, 'packen'); pose(garp, aus * (1 - zur), 'werfen');
        if (los > 0 && zur < 1) { const s = punktWelt(garp, 'oberarm_R', [0, 0]); greifen(garp, 'R', [s[0] + 320, s[1] + 220], los * (1 - zur), { hand: 'offen' }); garp.zustand.arm.R = 'vor'; garp.knochen.brust.rotation.z -= 0.2 * los * (1 - zur); }
      };
      return { zeichne(t) {
        const strand = t < t33 - 0.02;
        zeigeOrt(hafen, strand); zeigeOrt(berg, !strand);
        const pk = weich(t, tPackt, tPackt + 0.32);                        // Garps Griff (0 → 1)
        // ============================================================ Strand (Satz 32)
        if (strand) {
          hafen.zeichne(t);
          [dadan, r1, r2, r3].forEach((f) => { f.wurzel.visible = false; });
          ruffy.wurzel.visible = true; garp.wurzel.visible = true; stummel.zeichne(t, 1e9, [0, 0], 0);
          ruhe(ruffy, t, { seed: 4, x: -60, y: BO - 10 }); pose(ruffy, 1 - pk, 'huthalten'); gefuehl(ruffy, pk > 0.3 ? 'schreck' : 'traurig'); schauZu(ruffy, pk > 0.3 ? kopfPunkt(garp) : [-700, 700], 0.8);
          gehen(garp, t, { x0: 560, x1: 150, t0: t32 + 0.05, t1: tPackt - 0.1, seed: 3 });
          mitGewicht(garp, pk, () => garp.pose('packen'));
          garp.knochen.kopf.rotation.z -= 0.14 * weich(t, tGarp - 0.1, tGarp + 0.3);               // Kopf in den Nacken (Lachen)
          gefuehl(garp, t >= tGarp - 0.1 ? 'lachen' : 'ernst');
          if (pk > 0) {
            const fist = handPunkt(garp, 'R');
            haengen(ruffy, t, [fist[0] - 4, fist[1] - 16], { staerke: 0.5 + 0.7 * pk, seed: 1, blend: pk });   // Faust sitzt hinten am Kragen (Ruffy liegt über der Faust), Gesicht frei
          }
          fertig(garp); fertig(ruffy);
          kam(b, t, [
            { t: -1, auf: [garp, ruffy], zoom: 1.0 },
            { t: tGarp - 0.12, auf: [garp, ruffy] },
            { t: tGarp + 0.75, auf: [garp, ruffy], bisHuefte: true },                               // Garp lacht, Ruffy zappelt an der Faust
          ], hafen);
          autoUt(b, [garp, ruffy]);
          return;
        }
        // ============================================================ Berg (Sätze 33–34)
        berg.zeichne(t);
        [dadan, r1, r2, r3].forEach((f) => { f.wurzel.visible = true; });
        garpBerg(tRel); const h0 = handPunkt(garp, 'R');                   // Stelle, an der die Faust loslässt (nur aus t gerechnet)
        garpBerg(t);
        gefuehl(garp, t >= tPirat - 0.25 ? 'wut' : t >= tMarine - 0.25 ? 'lachen' : 'ernst');
        let sitzt = false;
        if (t < tRel) {
          ruhe(ruffy, t, { seed: 4, x: 0, y: 0 });
          const fist = handPunkt(garp, 'R');
          haengen(ruffy, t, [fist[0] - 4, fist[1] - 16], { staerke: 1, seed: 1 }); gefuehl(ruffy, 'schrei');
        } else {
          const y0 = h0[1] - 280, yB = gY(landX), wf = wurf(t, tRel, { x0: h0[0], y0, vx: (landX - h0[0]) / FT, vy: (yB - y0) / FT + 1100 * FT, yB });
          if (!wf.boden) {                                                 // fliegt im Bogen, überschlägt sich einmal, zappelt
            ruhe(ruffy, t, { seed: 4, x: wf.x, y: wf.y }); zappeln(ruffy, t, { staerke: 1, seed: 2 }); gefuehl(ruffy, 'schrei');
            dreheUm(ruffy, [wf.x, wf.y + 130], -2 * Math.PI * klemme(wf.u / FT));
          } else {                                                         // landet, plumpst auf den Hintern, rutscht ein Stück
            sitzt = true;
            const ub = t - tLand, rut = 1 - (1 - klemme(ub / 0.45)) ** 2, x = mische(landX, sitzX, rut), y = gY(x);
            ruhe(ruffy, t, { seed: 4, x, y: y + 30 * Math.abs(Math.sin(ub * 13)) * Math.exp(-ub * 6) });
            pose(ruffy, weich(t, t34 - 0.3, t34), 'trotzig');              // Arme verschränkt
            sitzen(ruffy, y + 66, weich(t, tLand, tLand + 0.22), { haende: false });
            gefuehl(ruffy, ub < 0.6 ? 'schreck' : t < t34 - 0.3 ? 'neutral' : 'trotzig');
            schauZu(ruffy, t < t34 - 0.3 ? kopfPunkt(dadan) : kopfPunkt(garp), 0.7);
            if (t >= tIch) ruffy.zustand.mundAuf = 0.3 + 0.4 * Math.abs(Math.sin(t * 15));
          }
        }
        // Dadan und die Bergräuber
        ruhe(dadan, t, { seed: 7, x: TUX + 80, y: gY(TUX + 80) - 30 });
        pose(dadan, weich(t, wT + 0.2, wT + 0.6) * 0.9, 'arme_verschraenkt'); gefuehl(dadan, t > tZig - 0.15 ? 'schreck' : 'wut');
        schauZu(dadan, sitzt && t < tMarine ? kopfPunkt(ruffy) : kopfPunkt(garp), 0.9);
        if (t > tZig) { dadan.zustand.zig = 0; const m = kopfPunkt(dadan); stummel.zeichne(t, tZig, [m[0] - 40, m[1] - 70], gY(TUX + 40) - 14); } else stummel.zeichne(t, 1e9, [0, 0], 0);
        ruhe(r1, t, { seed: 8, x: TUX + 430, y: gY(TUX + 430) - 70 }); gefuehl(r1, 'neutral');
        ruhe(r2, t, { seed: 9, x: TUX + 250, y: gY(TUX + 250) - 90 }); gefuehl(r2, 'neutral');
        ruhe(r3, t, { seed: 10, x: TUX + 640, y: gY(TUX + 640) - 20 }); gefuehl(r3, 'neutral');
        [r1, r2, r3].forEach((f) => { erschrecken(f, t, tLand, { von: [landX, 700], staerke: 0.6 }); });
        const duck = weich(t, tPirat - 0.1, tPirat + 0.2);
        [r1, r2, r3].forEach((f) => { if (duck > 0.01) { knien(f, duck, { bein: 'R', haende: false }); gefuehl(f, 'schreck'); } });
        // Garp tippt mit dem Finger auf seine Schulterklappe (Marine), später Faust hoch
        const zeig = weich(t, tMarine - 0.2, tMarine + 0.1) * (1 - weich(t, t34 - 0.15, t34 + 0.15));
        if (zeig > 0) { const sp = punktWelt(garp, 'oberarm_L', [0, 0]); greifen(garp, 'R', [sp[0] - 26 + 6 * Math.sin(t * 16), sp[1] + 34], zeig, { hand: 'zeigen' }); garp.zustand.arm.R = 'vor'; }
        const faust = weich(t, tPirat - 0.2, tPirat + 0.1);
        if (faust > 0) { const sp = punktWelt(garp, 'oberarm_R', [0, 0]); greifen(garp, 'R', [sp[0] - 70, sp[1] + 400 + 20 * Math.sin(t * 20)], faust, { hand: 'faust' }); garp.zustand.arm.R = 'vor'; }
        schauZu(garp, sitzt ? kopfPunkt(ruffy) : [landX, 700], 0.8);
        fertig(garp); fertig(ruffy); fertig(dadan); fertig(r1); fertig(r2); fertig(r3);
        kam(b, t, [
          { t: t33 - 0.5, auf: [garp, ruffy], zoom: 1.0 },                                          // Garp holt aus
          { t: wT - 0.05, x: (GX + TUX + 80) / 2, y: gY(landX) + 590, zoom: 0.8 },            // Wurf im Bogen bis vor Dadan
          { t: tLand + 0.3, auf: [garp, ruffy, dadan] },                                                  // Ruffy sitzt vor der Räuberchefin
          { t: tMarine - 0.25, auf: [garp], bisHuefte: true },                                      // Finger auf der Schulterklappe
          { t: tZig - 0.15, punch: dadan, zoom: 1.35, tiefer: 1.0 },                                // Zigarette fällt
          { t: t34 - 0.02, auf: [ruffy], zoom: 1.8 },                                               // Halbtotale: sitzt, Arme verschränkt
          { t: tPirat - 0.1, auf: [garp, ruffy], zoom: 1.0 },                                       // Garps Faust
        ], berg);
        autoUt(b, [garp, ruffy, dadan]);
      } };
    } },
  // ================================================================================================================ C02 (Sätze 35–36)
  { id: 'C02', von: 35, bis: 36, ut: 'auto', stark: ['Sommersprossen', 'Ace', 'spuckt', 'jeden', 'Wald'], ein: { art: 'zoomBild', rechteck: [700, 960, 340] },
    baue(b) {
      const O = { hu: legeOrt(b, baueBerg, { teil: 'huette', zeit: 'tag' }), wa: legeOrt(b, baueBerg, { teil: 'wald', zeit: 'tag' }), sc: legeOrt(b, baueBerg, { teil: 'schlucht', zeit: 'tag' }),
        fl: legeOrt(b, baueBerg, { teil: 'fluss', zeit: 'tag' }), dn: legeOrt(b, baueBerg, { teil: 'dornen', zeit: 'tag' }) };
      const zeige = (k) => { for (const n in O) zeigeOrt(O[n], n === k); };
      zeige('hu');
      const TUX = O.hu.anker.huette_tuer[0], gY = (x) => (O.hu.bodenY ? O.hu.bodenY(x) : 400), BX = TUX - 300, AX0 = BX + 60, AX1 = BX - 210, RX = BX - 650;
      const bg = gruppe(b, 52), bf = buffel(bg, b.stil, BX, gY(BX));
      const ace = aceK(b, { massstab: M, ebene: 62, rohr: true, name: 'ace', x: AX0, y: 400 });
      const ruffy = kind(b, { name: 'ruffy', x: RX, y: 400 });
      const croc = stelle(b, erstelleKrokodil, { massstab: 0.22, ebene: 58, x: 0, y: 300 });
      const alle = [ace, ruffy, croc];
      const sg = gruppe(b, 70), spuckF = form(b.stil, ellipse(0, 0, 11, 7, 0, 10), 0xe8f2f4, { kontur: 1.4, ordnung: 3 }), pfuetze = form(b.stil, ellipse(0, 0, 26, 7, 0, 12), 0xdfeaec, { kontur: 1.2, ordnung: 2 }); sg.add(spuckF); sg.add(pfuetze);
      const tJu = wort(35, 'Junge.'), tSomm = wort(35, 'Sommersprossen'), tBl = wort(35, 'böser'), tAce = wort(35, 'Ace.'), tSp = wort(36, 'spuckt'), tLf = wort(36, 'läufst'), tNach = wort(36, 'nach,'), tWald = wort(36, 'Wald.');
      const c1 = tNach, d3 = (tWald + 0.08 - c1) / 3, c2 = c1 + d3, c3 = c1 + 2 * d3, tWd = c1 + 3 * d3;      // drei Bilder je ca. 0,55 s, dann der Wald
      const lx = RX + 120;
      return { zeichne(t) {
        const ph = t < c1 ? 'hu' : t < c2 ? 'sc' : t < c3 ? 'fl' : t < tWd ? 'dn' : 'wa';
        zeige(ph); bg.visible = sg.visible = ph === 'hu';
        ace.schattenAn = ruffy.schattenAn = ph !== 'sc';                                           // auf den Planken kein Bodenschatten (hinge sonst in der Luft)
        // ============================================================ Hütte: Ace sitzt auf dem Büffel, springt herunter, spuckt, Ruffy rennt ihm nach
        if (ph === 'hu') {
          O.hu.zeichne(t); bf.zeichne(t);
          nur(alle, ace, ruffy);
          const ab = weich(t, tAce - 0.3, tAce + 0.15), gehtA = t > tSp + 0.8;
          if (gehtA) { gehen(ace, t, { x0: AX1, x1: AX1 + 900, t0: tSp + 0.8, t1: c1 + 0.5, seed: 2, y: gY(AX1) }); ace.wurzel.position.y = gY(ace.wurzel.position.x); }
          else ruhe(ace, t, { seed: 2, x: mische(AX0, AX1, ab), y: mische(bf.sitzY - sitzHoehe(ace), gY(AX1), ab) + 120 * Math.sin(Math.PI * ab) });
          mitGewicht(ace, 1, () => ace.pose('rohr_schulter'));                                      // Rohr liegt auf der Schulter
          if (!gehtA) sitzen(ace, bf.sitzY, 1 - ab, { haende: false, spreiz: 1.5 });                 // breitbeinig auf dem Büffel
          gefuehl(ace, t < tBl - 0.05 ? 'ernst' : 'wut');
          if (!gehtA && t > tAce) schauZu(ace, kopfPunkt(ruffy), 0.8);
          // Ruffy kommt neugierig heran, wird angespuckt, rennt hinterher
          if (t < tLf) {
            gehen(ruffy, t, { x0: RX - 700, x1: RX, t0: tAce - 0.2, t1: tAce + 0.9, seed: 4, y: gY(RX) });
            gefuehl(ruffy, t < tSp + 0.6 ? 'grinsen' : 'schreck'); schauZu(ruffy, kopfPunkt(ace), 0.8);
            if (t > tAce + 0.95 && t < tSp + 0.3) { const kp = kopfPunkt(ruffy); greifen(ruffy, 'L', [kp[0] + 110, kp[1] + 20 + 16 * Math.sin(t * 12)], weich(t, tAce + 0.95, tAce + 1.2), { hand: 'offen' }); ruffy.zustand.arm.L = 'vor'; }   // winkt kurz
            erschrecken(ruffy, t, tSp + 0.62, { von: [lx, gY(lx)], staerke: 0.6 });
          } else {
            rennen(ruffy, t, { x0: RX, x1: RX + 760, t0: tLf, t1: c1 + 0.15, seed: 4, y: gY(RX) }); ruffy.wurzel.position.y = gY(ruffy.wurzel.position.x); gefuehl(ruffy, 'wut');
          }
          // Spucke: Bogen vor Ruffys Füße (nicht ins Gesicht), bleibt als Pfütze
          const tS = tSp + 0.12, sp = wurf(t, tS, { x0: AX1 - 30, y0: gY(AX1) + 400, vx: (lx - (AX1 - 30)) / 0.5, vy: 160, yB: gY(lx) + 6 });
          spuckF.visible = sp.da && !sp.boden; pfuetze.visible = sp.boden; spuckF.position.set(sp.x, sp.y, 0); pfuetze.position.set(lx, gY(lx) + 6, 0);
          fertig(ace); fertig(ruffy);
          kam(b, t, [
            { t: -1, x: BX - 40, y: gY(BX) + 350, zoom: 1.0 },                                     // der Büffel und der Junge darauf
            { t: tJu + 0.3, auf: [ace], zoom: 1.5 },                                               // „Zehn Jahre alt“
            { t: tSomm - 0.12, punch: ace, zoom: 2.2, tiefer: 0.3 },                               // PI: Sommersprossen, böser Blick
            { t: tAce - 0.12, x: (AX1 + RX) / 2, y: gY(AX1) + 330, zoom: 1.25 },                   // Ace springt herunter, Ruffy kommt
            { t: tSp + 0.5, auf: [ruffy], zoom: 1.7 },                                             // Ruffy erschrickt: Spucke vor seinen Füßen
            { t: tLf - 0.05, x: RX + 360, y: gY(RX) + 330, zoom: 1.2, fahrt: [420, 0] },           // Ruffy rennt hinterher
          ], O.hu);
          autoUt(b, [ace, ruffy]);
          return;
        }
        // ============================================================ drei Bilder „jeden Tag“
        if (ph === 'sc') {                                                                         // Endfix: beide AUF der Seilbrücke – Ace geht voraus, Ruffy wackelt mit ausgebreiteten Armen hinterher
          O.sc.zeichne(t); nur(alle, ace, ruffy);
          const pY = (x) => 500 - 26 * Math.sin(Math.PI * (x - 300) / 840) - 10;                   // Oberkante der Planken
          gehen(ace, t, { x0: 900, x1: 1010, t0: c1 - 0.3, t1: c2 + 0.3, seed: 2, y: pY(955) }); mitGewicht(ace, 1, () => ace.pose('rohr_schulter')); gefuehl(ace, 'lachen');
          gehen(ruffy, t, { x0: 520, x1: 660, t0: c1 - 0.3, t1: c2 + 0.3, seed: 4, y: pY(590) }); gefuehl(ruffy, 'schreck');
          { const s = punktWelt(ruffy, 'oberarm_L', [0, 0]), r = punktWelt(ruffy, 'oberarm_R', [0, 0]), w = 22 * Math.sin(t * 9);   // Arme ausgebreitet, balanciert
            greifen(ruffy, 'L', [s[0] + 118, s[1] + 14 + w], 1, { hand: 'offen' }); greifen(ruffy, 'R', [r[0] - 118, r[1] + 14 - w], 1, { hand: 'offen' }); ruffy.knochen.brust.rotation.z += 0.07 * Math.sin(t * 9); }
          schauZu(ruffy, kopfPunkt(ace), 0.6);
          fertig(ace); fertig(ruffy);
          kam(b, t, [{ t: -1, x: 770, y: 905, zoom: 1.3 }], O.sc); autoUt(b, [ace, ruffy]); return;
        }
        if (ph === 'fl') {                                                                         // Krokodil schnappt hinter ihm her
          O.fl.zeichne(t); nur(alle, ace, ruffy, croc); const u = klemme((t - c2) / d3), gy = 400;
          rennen(ruffy, t, { x0: 330, x1: 720, t0: c2 - 0.35, t1: c3 + 0.35, seed: 4, y: gy }); gefuehl(ruffy, 'schreck'); armeHoch(ruffy, 0.8);
          const rx = ruffy.wurzel.position.x;
          croc.wurzel.position.set(rx - 420, gy - 30, 0); croc.zustand.maul = 0.25 + 0.75 * Math.abs(Math.sin(u * 9 + 0.5)); croc.zustand.gehen = t * 7; croc.aktualisiere();
          ruhe(ace, t, { seed: 2, x: 1010, y: gy + 20 }); pose(ace, 1, 'rohr_schulter'); gefuehl(ace, 'lachen'); schauZu(ace, kopfPunkt(ruffy), 0.8);
          fertig(ace); fertig(ruffy);
          kam(b, t, [{ t: -1, x: 610, y: 720, zoom: 1.1 }], O.fl); autoUt(b, [ace, ruffy]); return;
        }
        if (ph === 'dn') {                                                                         // kämpft sich durch die Dornen
          O.dn.zeichne(t); nur(alle, ace, ruffy); const gy = 400;
          gehen(ruffy, t, { x0: 330, x1: 560, t0: c3 - 0.3, t1: tWd + 0.3, seed: 4, y: gy }); gefuehl(ruffy, 'wut');
          const kp = kopfPunkt(ruffy); greifen(ruffy, 'L', [kp[0] + 70, kp[1] + 10], 1, { hand: 'faust' }); greifen(ruffy, 'R', [kp[0] - 90, kp[1] - 60], 1, { hand: 'faust' }); ruffy.zustand.arm.L = ruffy.zustand.arm.R = 'vor';
          gehen(ace, t, { x0: 820, x1: 980, t0: c3 - 0.3, t1: tWd + 0.3, seed: 2, y: gy }); mitGewicht(ace, 1, () => ace.pose('rohr_schulter')); gefuehl(ace, 'froh');
          fertig(ace); fertig(ruffy);
          kam(b, t, [{ t: -1, x: 650, y: 730, zoom: 1.1 }], O.dn); autoUt(b, [ace, ruffy]); return;
        }
        // ============================================================ „durch den ganzen Wald“: kurze Totale, dann Ruffy groß
        O.wa.zeichne(t); nur(alle, ace, ruffy);
        const x0 = 540;
        gehen(ace, t, { x0: x0 + 430, x1: x0 + 1000, t0: tWd - 0.3, t1: tWd + 2.6, seed: 2, y: 400 }); mitGewicht(ace, 1, () => ace.pose('rohr_schulter')); gefuehl(ace, 'ernst');
        rennen(ruffy, t, { x0: x0 - 200, x1: x0 + 700, t0: tWd - 0.3, t1: tWd + 2.6, seed: 4, y: 400 }); gefuehl(ruffy, t < tWd + 1.15 ? 'wut' : 'grinsen');
        fertig(ace); fertig(ruffy);
        kam(b, t, [{ t: -1, x: x0 + 250, y: 880, zoom: 0.95, fahrt: [200, 0] }, { t: tWd + 1.15, auf: [ruffy], zoom: 1.45 }], O.wa); autoUt(b, [ace, ruffy]);
      } };
    } },

  // ================================================================================================================ C03 (Satz 37)
  { id: 'C03', von: 37, bis: 37, ut: 'auto', stark: ['Freund', 'Zylinder', 'Zahnlücke', 'Sabo'], ein: { art: 'wirbel', farbe: 0x7ab84a },
    baue(b) {
      const ort = legeOrt(b, baueBerg, { teil: 'baumhaus', zeit: 'tag' }), BO = 400, ast = ort.anker.ast, loch = ort.anker.baumloch;
      const AX = 640, LX = 930, SX1 = 860;
      const ace = aceK(b, { massstab: M, ebene: 62, rohr: true, name: 'ace', x: AX, y: BO });
      const sabo = figur(b, erstelleSaboKind, { massstab: M, ebene: 63, rohr: false, hut: true, name: 'sabo', x: ast[0], y: ast[1] });
      const ruffy = kind(b, { name: 'ruffy', x: 1190, y: BO + 20, massstab: 0.44, ebene: 50 });
      const mg = gruppe(b, 56), muenz = []; for (let i = 0; i < 7; i++) { const m = form(b.stil, ellipse(0, 0, 11, 11, 0, 12), 0xffd040, { kontur: 1.6, ordnung: 1 }); mg.add(m); muenz.push(m); }
      const t0 = satz(37).start, tFr = wort(37, 'Freund'), tZa = wort(37, 'Zahnlücke'), tSa = wort(37, 'Sabo.');
      const tJump = tFr - 0.2, LY = BO + 6, FT = 0.82;
      return { zeichne(t) {
        ort.zeichne(t);
        // Sabo steht auf dem Ast, springt, landet federnd, geht zu Ace, Faust an Faust
        const sp = wurf(t, tJump, { x0: ast[0], y0: ast[1], vx: (LX - ast[0]) / FT, vy: (LY - ast[1]) / FT + 1100 * FT, yB: LY }), tL = tJump + FT;
        if (!sp.da) { ruhe(sabo, t, { seed: 5, x: ast[0], y: ast[1] }); pose(sabo, weich(t, t0 + 0.3, t0 + 0.6), 'winken'); }
        else if (!sp.boden) { ruhe(sabo, t, { seed: 5, x: sp.x, y: sp.y }); jubeln(sabo, t, 0.8); sabo.wurzel.position.y = sp.y; }
        else {
          gehen(sabo, t, { x0: LX, x1: SX1, t0: tL + 0.25, t1: tZa - 0.2, seed: 5, y: LY });
          const fed = huegel(t, tL - 0.02, tL + 0.3, 0.1); if (fed > 0) { sabo.knochen.becken.position.y -= 46 * fed * masse(sabo).f; sabo.knochen.brust.rotation.z += 0.06 * fed; }
        }
        gefuehl(sabo, t >= tZa - 0.15 ? 'lachen' : 'froh'); schauZu(sabo, kopfPunkt(ace), 0.8);
        ruhe(ace, t, { seed: 6, x: AX, y: BO }); mitGewicht(ace, 1, () => ace.pose('rohr_schulter')); gefuehl(ace, t < tFr ? 'ernst' : 'froh'); schauZu(ace, kopfPunkt(sabo), 0.8);
        const hs = weich(t, tSa - 0.25, tSa), mx = (AX + SX1) / 2, my = BO + 300 + 10 * Math.sin(t * 16) * hs;
        if (hs > 0) { greifen(ace, 'L', [mx - 4, my], hs, { hand: 'faust' }); greifen(sabo, 'R', [mx + 4, my], hs, { hand: 'faust' }); ace.zustand.arm.L = sabo.zustand.arm.R = 'vor'; }
        // Ruffy lugt klein vom Stamm herüber
        ruhe(ruffy, t, { seed: 9, x: 1190, y: BO + 20 }); pose(ruffy, 1, 'huthalten'); gefuehl(ruffy, t < tSa ? 'neutral' : 'grinsen'); schauZu(ruffy, kopfPunkt(sabo), 0.9);
        muenz.forEach((m, i) => { const p = Math.max(0, Math.sin(t * 3.1 + i * 1.7)); m.position.set(loch[0] - 36 + (i % 4) * 24, loch[1] - 10 + Math.floor(i / 4) * 22, 0); m.scale.setScalar(0.5 + 0.7 * p * p); });
        fertig(ace); fertig(sabo); fertig(ruffy);
        kam(b, t, [
          { t: -1, auf: [ace], zoom: 1.45 },                                                       // Ace schaut hoch
          { t: tJump - 0.25, x: (ast[0] + AX) / 2 + 20, y: (ast[1] + BO) / 2 + 330, zoom: 0.95 },  // Sabo springt vom Ast
          { t: tL + 0.12, auf: [sabo], zoom: 1.4, oben: 330 },                                     // ganz im Bild, mit Zylinder
          { t: tZa - 0.12, punch: sabo, zoom: 2.1, tiefer: 0.15 },                                 // PI: Grinsen mit Zahnlücke
          { t: tZa + 0.75, x: 930, y: BO + 420, zoom: 1.05 },                                      // alle drei: Ruffy lugt vom Stamm
          { t: tSa - 0.2, auf: [ace, sabo], zoom: 1.45, oben: 330 },                               // Faust an Faust
        ], ort);
        autoUt(b, [ace, sabo, ruffy]);
      } };
    } },

  // ================================================================================================================ C04 (Sätze 38–40)
  { id: 'C04', von: 38, bis: 40, ut: 'auto', stark: ['fangen', 'prügeln', 'Geldversteck', 'kein', 'Warum', 'Allein', 'Schmerzen'], ein: { art: 'schub', richtung: 'runter' },
    baue(b) {
      const tFa = wort(38, 'fangen'), tPr = wort(38, 'prügeln'), tGe = wort(38, 'Geldversteck'), tVe = wort(38, 'verrätst.'), tDu = wort(38, 'Du'), t39 = satz(39).start, t40 = satz(40).start;
      const tBruch = satz(38).ende - 0.55, tCut = t39 + 0.3, tWarum = wort(39, 'Warum'), tSchl = wort(40, 'schlimmer'), tSchm = wort(40, 'Schmerzen');
      const innen = legeOrt(b, baueSchuppen, { teil: 'innen', bruch: tBruch }), schat = legeOrt(b, baueSchuppen, { teil: 'schatten' });
      const BO = 400, RX = 300, AX = 530, SBX = 960;                                          // Endfix: Sabo weiter rechts (im Punch-in auf Ace nicht mehr halb am Rand)
      const ruffy = kind(b, { name: 'ruffy', x: RX, y: BO, gefesselt: true });
      const p1 = figur(b, erstelleHafenpirat, { nr: 0, massstab: M, ebene: 59, name: 'p1', x: 60, y: BO - 20 });
      const p2 = figur(b, erstelleHafenpirat, { nr: 1, massstab: M, ebene: 57, name: 'p2', x: 1040, y: BO - 40 });
      const p3 = figur(b, erstelleHafenpirat, { nr: 2, massstab: M, ebene: 58, name: 'p3', x: 560, y: BO - 10 });
      const ace = aceK(b, { massstab: M, ebene: 62, rohr: true, name: 'ace', x: 672, y: BO });
      const sabo = figur(b, erstelleSaboKind, { massstab: M, ebene: 56, rohr: false, hut: true, name: 'sabo', x: 672, y: BO });
      const alle = [ruffy, p1, p2, p3, ace, sabo];
      const mg = gruppe(b, 75), muenze = form(b.stil, ellipse(0, 0, 20, 20, 0, 16), 0xffd040, { kontur: 2.4, ordnung: 2 }); mg.add(muenze);
      const mgl = form(b.stil, ellipse(-5, 5, 6, 6, 0, 10), 0xfff2b0, { kontur: 0, ordnung: 3 }); mg.add(mgl);
      const sl = gruppe(b, 64), stueck = form(b.stil, [[-60, -5], [-20, 6], [20, -4], [60, 5], [60, -5], [20, -14], [-20, -4], [-60, -15]], 0xb58a4c, { kontur: 1.8, ordnung: 5 }); sl.add(stueck);
      const rg = gruppe(b, 61), rohrB = form(b.stil, [[-150, -8], [150, -8], [150, 8], [-150, 8]], 0x8a9098, { kontur: 2.4, ordnung: 1 }); rg.add(rohrB);
      for (const x of [-120, 110]) rg.add(form(b.stil, [[x - 7, -11], [x + 7, -11], [x + 7, 11], [x - 7, 11]], 0x5e646c, { kontur: 1.6, ordnung: 2 }));
      rg.position.set(AX + 150, BO + 6, 0); rg.rotation.z = 0.05;
      return { zeichne(t) {
        const Bp = t >= tPr - 0.05 && t < tGe - 0.12;
        zeigeOrt(innen, !Bp); zeigeOrt(schat, Bp);
        mg.visible = !Bp && t >= tGe - 0.3 && t < tBruch - 0.05; sl.visible = !Bp; rg.visible = !Bp && t > tCut - 0.05;
        if (Bp) { schat.zeichne(t); nur(alle); kam(b, t, [{ t: -1, x: 540, y: 980, zoom: 1.0, ruhig: true }], schat); return; }
        innen.zeichne(t); alle.forEach((f) => { f.wurzel.visible = true; });
        // ---- Ruffy: gefesselt (Seil um Arme und Handgelenke, kein Seil von der Decke), sagt kein Wort; nach der Befreiung sitzt er am Boden
        const frei = t >= tCut, si = weich(t, tCut + 0.1, tCut + 0.5);
        ruhe(ruffy, t, { seed: 4, x: RX, y: BO });
        if (!frei) {
          pose(ruffy, 1, 'gefesselt');
          if (t >= tDu - 0.1 && t < tBruch) { ruffy.knochen.kopf.rotation.z += 0.09 * Math.sin((t - tDu) * 11) * huegel(t, tDu - 0.1, tBruch, 0.15); }   // schüttelt den Kopf
          gefuehl(ruffy, 'trotzig'); ruffy.zustand.mundAuf = 0;
          if (t > tBruch) { gefuehl(ruffy, 'schreck'); schauZu(ruffy, [672, 800], 0.9); } else if (t > tGe - 0.2) schauZu(ruffy, [RX - 300, 500], 0.7);   // schaut von der Münze weg
        } else {
          sitzen(ruffy, BO + 60, si, { haende: 'knie' }); ruffy.zustand.gefesselt = false;
          gefuehl(ruffy, 'traurig');
          const rd = zitat(40)?.woerter; if (rd) sprechen(ruffy, t, rd, { geste: false, seed: 2 });
          schauZu(ruffy, t < t40 - 0.3 ? [RX, 300] : kopfPunkt(ace), 0.8);
          const wi = huegel(t, satz(40).ende + 0.2, satz(40).ende + 0.9, 0.15); if (wi > 0) { const kp = kopfPunkt(ruffy); greifen(ruffy, 'R', [kp[0] - 34, kp[1] - 6 + 8 * Math.sin(t * 16)], wi, { hand: 'faust' }); ruffy.zustand.arm.R = 'vor'; }   // wischt sich über das Auge
        }
        { const fu = klemme((t - tCut) / 0.35); stueck.visible = t >= tCut; stueck.position.set(RX + 90 + 40 * fu, mische(BO + 230, BO + 8, fu * fu), 0); stueck.rotation.z = 1.4 * (1 - fu); }
        // ---- Piraten: bedrohen ihn, einer hält ihm die Münze vor das Gesicht; beim Krachen der Wand rennen sie weg
        const weg = t >= tBruch + 0.3;
        p3.zustand.knueppel = 0;
        if (!weg) {
          ruhe(p1, t, { seed: 11, x: 60, y: BO - 20 }); pose(p1, weich(t, tFa, tFa + 0.4), 'drohen'); gefuehl(p1, 'wut'); schauZu(p1, t > tBruch ? [672, 700] : kopfPunkt(ruffy), 0.9);
          ruhe(p2, t, { seed: 12, x: 1040, y: BO - 40 }); gefuehl(p2, 'froh'); schauZu(p2, t > tBruch ? [672, 700] : kopfPunkt(ruffy), 0.9);
          ruhe(p3, t, { seed: 13, x: 560, y: BO - 10 }); gefuehl(p3, t > tBruch ? 'schreck' : 'froh'); schauZu(p3, t > tBruch ? [672, 700] : kopfPunkt(ruffy), 0.9);
          const mk = weich(t, tGe - 0.3, tGe) * (1 - weich(t, tBruch - 0.05, tBruch + 0.15));
          if (mk > 0) { const kp = kopfPunkt(ruffy); greifen(p3, 'R', [kp[0] + 132, kp[1] - 4 + 8 * Math.sin(t * 5)], mk, { hand: 'faust' }); p3.zustand.arm.R = 'vor'; p3.knochen.brust.rotation.z += 0.1 * mk; }
          const mp = handPunkt(p3, 'R'); muenze.position.set(mp[0] - 26, mp[1] + 10, 0); mgl.position.copy(muenze.position);
        } else {
          rennen(p1, t, { x0: 60, x1: -900, t0: tBruch + 0.3, t1: tBruch + 1.2, seed: 11, y: BO - 20 }); gefuehl(p1, 'schreck');
          rennen(p2, t, { x0: 1040, x1: 1900, t0: tBruch + 0.3, t1: tBruch + 1.2, seed: 12, y: BO - 40 }); gefuehl(p2, 'schreck');
          rennen(p3, t, { x0: 560, x1: -700, t0: tBruch + 0.3, t1: tBruch + 1.5, seed: 13, y: BO - 10 }); gefuehl(p3, 'schreck');
        }
        // ---- Ace und Sabo brechen durch die Wand und rennen herein; Ace kniet sich zu Ruffy, legt das Rohr ab; Sabo steht dahinter
        const drin = t > tBruch + 0.12;
        ace.wurzel.visible = sabo.wurzel.visible = drin;
        if (drin) {
          const tR = tBruch + 0.85;
          if (t < tR + 0.1) { rennen(ace, t, { x0: 672, x1: AX, t0: tBruch + 0.12, t1: tR, seed: 2, y: BO - 10 }); mitGewicht(ace, 1, () => ace.pose('rohr_schulter')); }
          else { ruhe(ace, t, { seed: 2, x: AX, y: BO - 10 }); if (t < tCut) mitGewicht(ace, 1, () => ace.pose('rohr_schulter')); else ace.zustand.halt.R = null; }
          const kn = weich(t, tCut - 0.05, tCut + 0.35); if (kn > 0) knien(ace, kn, { bein: 'L', haende: false });
          const los = huegel(t, tCut - 0.25, tCut + 0.2, 0.12); if (los > 0) { greifen(ace, 'R', [RX + 70, BO + 250], los, { hand: 'offen' }); ace.zustand.arm.R = 'vor'; }     // löst das Seil
          const off = weich(t, tWarum - 0.2, tWarum + 0.15) * (1 - weich(t, tSchl - 0.2, tSchl + 0.1));                                                                     // offene Hände: „Warum?“
          if (off > 0) { const s = punktWelt(ace, 'oberarm_L', [0, 0]), r = punktWelt(ace, 'oberarm_R', [0, 0]); greifen(ace, 'L', [s[0] + 70, s[1] - 90 + 8 * Math.sin(t * 9)], off, { hand: 'offen' }); greifen(ace, 'R', [r[0] - 70, r[1] - 90 - 8 * Math.sin(t * 9)], off, { hand: 'offen' }); ace.zustand.arm.L = ace.zustand.arm.R = 'vor'; }
          gefuehl(ace, t < tCut - 0.3 ? 'wut' : t < tSchm - 0.1 ? 'ernst' : 'traurig');
          schauZu(ace, t < tCut - 0.3 ? [-300, 700] : kopfPunkt(ruffy), 0.9);
          if (t >= tWarum - 0.1 && t < satz(39).ende) ace.zustand.mundAuf = 0.2 + 0.4 * Math.abs(Math.sin(t * 13));
          if (t < tR + 0.5) { rennen(sabo, t, { x0: 672, x1: 940, t0: tBruch + 0.12, t1: tR, seed: 3, y: BO + 20 }); gefuehl(sabo, 'wut'); }
          else { gehen(sabo, t, { x0: 940, x1: SBX, t0: tR + 0.5, t1: tR + 1.4, seed: 3, y: BO + 20 }); gefuehl(sabo, 'ernst'); schauZu(sabo, kopfPunkt(ruffy), 0.8); }
        }
        alle.forEach((f) => fertig(f));
        const kp = kopfPunkt(ruffy);
        kam(b, t, [
          { t: -1, auf: [p1, ruffy, p3], zoom: 1.0 },                                              // Piraten haben ihn gefesselt
          { t: tFa + 0.3, auf: [ruffy], zoom: 1.5 },                                               // trotzig, gefesselt
          { t: tGe - 0.12, auf: [ruffy, p3], zoom: 1.12 },                                         // Münze vor dem Gesicht
          { t: tVe - 0.07, punch: [kp[0] + 60, kp[1] - 10], zoom: 1.9 },                           // PI: Münze und Ruffys Gesicht
          { t: tDu - 0.05, auf: [ruffy], zoom: 1.6 },                                              // „kein Wort“: schüttelt den Kopf
          { t: tBruch - 0.05, x: 520, y: BO + 560, zoom: 0.86 },                                   // Wand kracht, Ace und Sabo rennen herein, Piraten fliehen
          { t: tBruch + 0.95, auf: [ruffy, ace], zoom: 1.4 },                                      // Ace kniet sich zu ihm, löst das Seil
          { t: tWarum - 0.05, punch: ace, zoom: 1.9, tiefer: 1.0 },                                // Gegenschuss Ace: „Warum?“
          { t: satz(39).ende - 0.15, punch: ruffy, zoom: 1.9, tiefer: 0.9 },                       // nah Ruffy: „Allein sein …“
          { t: tSchl - 0.05, auf: [ruffy, ace, sabo], zoom: 1.15 },                                // Sabo in der Tiefe
          { t: tSchm - 0.05, punch: ace, zoom: 1.9, tiefer: 1.0 },                                 // Ace getroffen
          { t: satz(40).ende + 0.15, auf: [ruffy, ace, sabo], zoom: 1.15 },
        ], innen);
        autoUt(b, alle);
      } };
    } },

  // ================================================================================================================ C05 (Sätze 41–42)
  { id: 'C05', von: 41, bis: 42, ut: 'auto', stark: ['drei', 'Sake', 'Bruder'], ein: { art: 'blinzeln' },
    baue(b) {
      const ort = legeOrt(b, baueBerg, { teil: 'lichtung', zeit: 'nachmittag' }), BO = 400, SX = ort.anker.stumpf[0], ST = ort.anker.stumpf_oben[1];
      const ace = aceK(b, { massstab: M, ebene: 29, rohr: false, name: 'ace', x: SX, y: BO + 10 });                   // hinter dem Stumpf, in der Mitte
      const sabo = figur(b, erstelleSaboKind, { massstab: M, ebene: 62, rohr: false, hut: true, name: 'sabo', x: SX - 205, y: BO - 10 });
      const ruffy = kind(b, { name: 'ruffy', x: SX + 205, y: BO - 10, ebene: 62 });
      const sg = gruppe(b, 66), schalen = [0, 1, 2].map(() => schaleForm(THREE, sg, b.stil));
      const st = form(b.stil, [[-3, 0], [3, 0], [2, -70], [-2, -70]], 0xf4ecc8, { kontur: 0, ordnung: 5 }), stG = gruppe(b, 67); stG.add(st);
      const s41 = satz(41), tSt = wort(41, 'stellt'), tEi = wort(41, 'einen'), tGi = wort(41, 'gießt'), t42 = satz(42).start, tBr = wort(42, 'Bruder');
      const ruheX = (i) => SX + (i - 1) * 105, bY = ST + 4;
      const tAuf = (i) => tSt + 0.05 + 0.45 * i, tFill = (i) => tGi + 0.15 + 0.33 * i, tGiEnd = s41.ende + 0.2, tHeb = t42 + 0.05, tKl = t42 + 0.62, tDr = tBr + 0.32;
      const klang = [[SX - 62, ST + 150], [SX - 2, ST + 168], [SX + 62, ST + 150]];
      return { zeichne(t) {
        ort.zeichne(t);
        ruhe(ace, t, { seed: 6, x: SX, y: BO + 10 }); ruhe(sabo, t, { seed: 7, x: SX - 205, y: BO - 10 }); ruhe(ruffy, t, { seed: 8, x: SX + 205, y: BO - 10 });
        const mund = [kopfPunkt(sabo), kopfPunkt(ace), kopfPunkt(ruffy)];
        const hb = weich(t, tHeb, tHeb + 0.45), an = huegel(t, tKl - 0.12, tKl + 0.2, 0.1), tr = [weich(t, tDr, tDr + 0.3), weich(t, tDr + 0.2, tDr + 0.5), weich(t, tDr, tDr + 0.3)];
        // ---- Ace stellt die drei Schalen mit der Hand auf den Stumpf (zwei mit rechts, eine mit links)
        const pos = [0, 1, 2].map((i) => {
          const k = weich(t, tAuf(i) - 0.32, tAuf(i)), von = [SX + (i - 1) * 46, ST + 150];
          const p = [mische(von[0], ruheX(i), k), mische(von[1], bY, k) + 40 * Math.sin(Math.PI * k)];
          const hk = weich(t, tAuf(i) - 0.32, tAuf(i) - 0.1) * (1 - weich(t, tAuf(i) + 0.05, tAuf(i) + 0.28));
          if (hk > 0) { const X = i === 2 ? 'L' : 'R'; greifen(ace, X, [p[0], p[1] + 34], hk, { hand: 'locker', handWinkel: 0 }); ace.zustand.arm[X] = 'vor'; }
          return p;
        });
        // ---- Ace gießt ein: Flasche in der linken Hand, wandert von Schale zu Schale
        const gi = weich(t, tGi - 0.35, tGi - 0.05) * (1 - weich(t, tGiEnd, tGiEnd + 0.25));
        if (gi > 0) {
          const xs = mische(ruheX(0), ruheX(2), weich(t, tFill(0) + 0.2, tFill(2) - 0.05));
          greifen(ace, 'L', [xs + 74, ST + 132], gi, { hand: 'faust', handWinkel: 0 }); ace.zustand.arm.L = 'vor'; ace.zustand.halt.L = 'flasche'; ace.zustand.haltW.L = -2.0 * gi; ace.zustand.giesst = 0;
          const sk = weich(t, tGi, tGi + 0.12) * (1 - weich(t, tGiEnd - 0.1, tGiEnd)); stG.visible = sk > 0.02; st.position.set(xs + 14, ST + 104, 0); st.scale.y = Math.max(0.01, sk);
        } else stG.visible = false;
        // ---- Schalen: stehen, werden gefüllt, gehoben, stoßen an, gehen an den Mund
        const hand = [null, null, null];
        schalen.forEach((s, i) => {
          let p = pos[i];
          if (i !== 1) {
            p = [mische(p[0], klang[i][0], hb), mische(p[1], klang[i][1], hb) + 12 * an];
            const m = mund[i]; p = [mische(p[0], m[0] + (i === 0 ? 6 : -6), tr[i]), mische(p[1], m[1] - 118, tr[i])];
            hand[i] = p;
          }
          s.visible = t >= tAuf(i) - 0.32 && !(i === 1 && t >= tHeb); s.position.set(p[0], p[1], 0); s.rotation.z = (i === 0 ? -0.3 : 0.3) * (i === 1 ? 0 : tr[i]); s.scale.setScalar(i === 1 ? 1 : 1 - 0.25 * hb);
          s.userData.fuell.visible = t >= tFill(i) + 0.12;
        });
        // Ace nimmt die mittlere Schale selbst in die rechte Hand (Schale der Figur), hebt sie, trinkt zuletzt
        const nimm = weich(t, tHeb - 0.3, tHeb);
        if (nimm > 0) {
          const z = hb > 0 ? [mische(klang[1][0], mund[1][0] - 8, tr[1]), mische(mische(bY + 30, klang[1][1], hb) + 12 * an, mund[1][1] - 96, tr[1])] : [ruheX(1), bY + 30];
          greifen(ace, 'R', z, nimm, { hand: 'locker' }); ace.zustand.arm.R = 'vor';
          if (t >= tHeb) { ace.zustand.halt.R = 'schale'; ace.zustand.haltW.R = 0; ace.zustand.fuell = 0.85; }
        }
        gefuehl(ace, t < t42 - 0.2 ? 'ernst' : 'froh');
        schauZu(ace, t < t42 - 0.3 ? [SX, ST] : t < tBr - 0.4 ? kopfPunkt(sabo) : kopfPunkt(ruffy), 0.7);
        const az = zitat(42)?.woerter; if (az) sprechen(ace, t, az, { geste: false, seed: 3 });
        // Sabo (links) und Ruffy (rechts) greifen ihre Schale: Sabo mit links, Ruffy mit rechts
        const gr = weich(t, tHeb - 0.3, tHeb);
        if (gr > 0) { greifen(sabo, 'L', [hand[0][0] - 6, hand[0][1] + 16], gr, { hand: 'locker' }); sabo.zustand.arm.L = 'vor'; greifen(ruffy, 'R', [hand[2][0] + 6, hand[2][1] + 16], gr, { hand: 'locker' }); ruffy.zustand.arm.R = 'vor'; }
        gefuehl(sabo, 'froh'); schauZu(sabo, t < t42 ? [SX, ST + 60] : kopfPunkt(ace), 0.6);
        // Ruffy staunt erst mit großen Augen, bei „Bruder“ strahlt er
        const strahlt = t >= tBr - 0.1;
        gefuehl(ruffy, strahlt ? 'lachen' : 'neutral'); if (!strahlt) ruffy.zustand.mundAuf = 0.25 * weich(t, tGi - 0.2, tGi + 0.2);
        schauZu(ruffy, t < t42 ? [SX, ST + 60] : kopfPunkt(ace), 0.7);
        const hu = huegel(t, tBr, tBr + 0.35, 0.12); if (hu > 0) { ruffy.wurzel.position.y += 26 * hu; }                                  // kleiner Freudenhüpfer
        [ace, sabo, ruffy].forEach((f) => fertig(f));
        kam(b, t, [
          { t: -1, x: SX, y: ST + 235, zoom: 1.15 },                                               // die drei um den Stumpf
          { t: tSt - 0.1, x: SX, y: ST - 30, zoom: 1.8 },                                          // PI: Hände stellen die Schalen hin
          { t: tEi - 0.05, x: SX, y: ST + 235, zoom: 1.25 },
          { t: tGi - 0.2, x: SX, y: ST - 20, zoom: 1.9 },                                          // PI: Sake läuft in die Schalen
          { t: tGiEnd + 0.1, punch: ruffy, zoom: 1.9, tiefer: 0.6 },                               // Ruffy staunt
          { t: t42 - 0.12, x: SX, y: ST + 245, zoom: 1.25 },                                       // sie heben die Schalen
          { t: tKl - 0.12, x: SX, y: ST + 190, zoom: 1.7 },                                        // PI: Schalen stoßen an
          { t: tKl + 0.55, punch: ace, zoom: 1.9, tiefer: 0.6 },                                   // Ace spricht
          { t: tBr - 0.35, punch: ruffy, zoom: 1.9, tiefer: 0.6 },                                 // Ruffy strahlt
          { t: tDr - 0.02, x: SX, y: ST + 245, zoom: 1.25 },                                       // alle trinken
        ], ort);
        autoUt(b, [ace, sabo, ruffy]);
      } };
    } },

  // ================================================================================================================ C06 (Satz 43)
  { id: 'C06', von: 43, bis: 43, ut: 'auto', stark: ['Sabo', 'allein', 'Weltadligen', 'schießt', 'Brand'], ein: { art: 'iris', punkt: [540, 910] },
    baue(b) {
      const ort = legeOrt(b, baueMeer, { zeit: 'abend', stadt: true }), WL = ort.anker.boot[1];
      const sabo = figur(b, erstelleSaboKind, { massstab: 0.42, ebene: 62, hut: true, name: 'sabo', x: 400, y: WL + 40, schatten: false });
      const bootA = stelle(b, erstelleSaboBoot, { x: 400, y: WL + 40, massstab: 0.42, ebene: 61, zustand: {} });
      sabo.zustand.boot = 0;
      const adel = stelle(b, erstelleAdelsschiff, { x: -900, y: WL + 360, massstab: 0.42, ebene: 56, zustand: { wasser: 0 } });
      const fg = gruppe(b, 70), flamme = flammeForm(THREE, fg, b.stil, 7);
      const blitz = form(b.stil, [[0, 0], [60, 30], [30, 10], [120, 0], [40, -10], [70, -40], [10, -14], [-60, -30], [-20, -4], [-90, 20], [-20, 6]], 0xfff2a0, { kontur: 0, ordnung: 6 }); fg.add(blitz);
      const kern = form(b.stil, ellipse(0, 0, 34, 34, 0, 14), 0xffffff, { kontur: 0, ordnung: 7 }); fg.add(kern);
      const kugel = form(b.stil, ellipse(0, 0, 13, 13, 0, 10), 0x15121a, { kontur: 1.4, ordnung: 5 }); fg.add(kugel);
      const hut = gruppe(b, 88);
      hut.add(form(b.stil, [[-48, 0], [48, 0], [44, 100], [-44, 100]], 0x2f4fa8, { kontur: 3, ordnung: 2 }));
      hut.add(form(b.stil, ellipse(0, 0, 80, 14, 0, 22), 0x23398a, { kontur: 3, ordnung: 1 }));
      hut.add(form(b.stil, ellipse(0, 100, 44, 9, 0, 18), 0x1c2d6e, { kontur: 3, ordnung: 3 }));
      hut.add(form(b.stil, [[-46, 28], [46, 28], [46, 50], [-46, 50]], 0x6a4a28, { kontur: 2, ordnung: 4 }));
      for (const sx of [-20, 20]) { hut.add(form(b.stil, ellipse(sx, 52, 19, 19, 0, 16), 0xd8e8f0, { kontur: 2.6, ordnung: 5 })); hut.add(form(b.stil, ellipse(sx, 52, 11, 11, 0, 12), 0x9ac4e0, { kontur: 0, ordnung: 6 })); }
      hut.add(form(b.stil, ellipse(-20, 70, 40, 24, 0.3, 14), 0x1a1612, { kontur: 0, ordnung: 7, alpha: 0.5 }));                  // Rußfleck
      const rauch = [0, 1, 2, 3, 4].map(() => { const m = form(b.stil, ellipse(0, 0, 60, 46, 0, 16), 0x4a4650, { kontur: 0, ordnung: 8, alpha: 0.5 }); fg.add(m); return m; });
      const t0 = satz(43).start, tAl = wort(43, 'allein'), tEinS = wort(43, 'Ein'), tSchuss = wort(43, 'schießt'), tBrand = wort(43, 'Brand');
      const tEin = tSchuss + 0.3, bX0 = 420, bX1 = 980, bootBei = (t) => mische(bX0, bX1, weich(t, t0 - 0.5, tSchuss));
      return { zeichne(t) {
        ort.zeichne(t);
        // Sabos Boot fährt allein hinaus (nach rechts), er schaut einmal zurück
        const bootX = bootBei(t) + 8 * Math.sin(t * 1.2), by = WL + 40 + 8 * Math.sin(t * 1.7);
        const brenn = weich(t, tEin, tEin + 0.5), sichtS = t < tEin - 0.05;
        bootA.wurzel.position.set(bootX, by, 0); bootA.zustand.wiegen = t * 1.7; bootA.zustand.wind = t * 2; bootA.zustand.flagge = t * 3; bootA.wurzel.rotation.z = 0.14 * brenn; bootA.aktualisiere();
        // Endfix: nur EIN Boot – Sabo steht vorn auf dem Bug des Holzboots (kein eigenes Boot der Figur, kein Wasserfleck)
        const st = bootA.punkte().stand.p, sx = bootX + st[0] * 0.42, sy = by + st[1] * 0.42 - 6;
        sabo.wurzel.visible = sichtS; ruhe(sabo, t, { seed: 5, x: sx, y: sy }); sabo.zustand.boot = 0;
        const zur = huegel(t, tAl - 0.1, tEinS + 0.1, 0.25), schr = t > tSchuss - 0.45;
        gefuehl(sabo, schr ? 'schreck' : zur > 0.5 ? 'traurig' : 'ernst'); schauZu(sabo, schr || zur > 0.3 ? [sx - 900, WL + 500] : [sx + 700, WL + 300], 0.9);
        sabo.knochen.brust.rotation.z += 0.03 * Math.sin(t * 1.7); if ('wehen' in sabo.zustand) sabo.zustand.wehen = 1;
        fertig(sabo);
        // Adelsschiff schiebt sich von links ins Bild
        const ax = mische(-1500, -160, weich(t, tEinS - 0.3, tSchuss - 0.15)); adel.wurzel.position.set(ax, WL + 300, 0); adel.zustand.wiegen = t * 1.3; adel.zustand.wind = t * 2; adel.zustand.flagge = t * 3; adel.aktualisiere();
        // Mündungsblitz + Kugel
        const bl = huegel(t, tSchuss - 0.02, tSchuss + 0.2, 0.05), mxy = [ax + 760, WL + 620];
        blitz.visible = kern.visible = bl > 0.02; blitz.position.set(mxy[0], mxy[1], 0); blitz.scale.setScalar(0.5 + 2.2 * bl); blitz.rotation.z = t * 30; kern.position.set(mxy[0], mxy[1], 0); kern.scale.setScalar(0.5 + bl);
        const ku = klemme((t - (tSchuss + 0.05)) / 0.25); kugel.visible = ku > 0 && ku < 1; kugel.position.set(mxy[0] + (bootX - 40 - mxy[0]) * ku, mxy[1] + (WL + 140 - mxy[1]) * ku, 0);
        // Boot brennt (Flammen über dem Boot), Rauch steigt
        flamme.zeichne(t, brenn, [bootX, WL + 150], 560, 2.6);
        rauch.forEach((m, i) => { const u = ((t * 0.4 + i * 0.2) % 1); m.visible = brenn > 0.1; m.position.set(bootX - 40 + 70 * Math.sin(u * 5 + i) + 140 * u, WL + 330 + 520 * u, 0); m.scale.setScalar(0.8 + 1.4 * u); });
        // Zylinder mit Brille treibt angesengt auf dem Wasser
        const hx = bootX - 330 - 60 * weich(t, tEin + 0.4, tEin + 2.2), hy = WL - 40 + 6 * Math.sin(t * 2.3), hs = weich(t, tEin + 0.25, tEin + 0.45);
        hut.visible = hs > 0.02; hut.position.set(hx, hy + (1 - hs) * 220, 0); hut.rotation.z = -0.35 + 0.08 * Math.sin(t * 1.9); hut.scale.setScalar(0.9);
        kam(b, t, [
          { t: -1, auf: [sabo], zoom: 1.7, oben: 330 },                                            // Halbtotale: Sabo im Boot
          { t: tAl - 0.12, x: bootBei(tAl + 0.5) + 130, y: WL + 430, zoom: 1.3 },                   // allein auf dem Meer, die Stadt hinter ihm
          { t: tEinS - 0.1, x: 700, y: WL + 760, zoom: 0.85 },                    // das große Schiff schiebt sich heran
          { t: tSchuss - 0.18, punch: mxy, zoom: 1.5 },                                            // PI: Mündungsblitz
          { t: tSchuss + 0.22, x: bX1, y: WL + 430, zoom: 1.1 },                                   // das Boot brennt
          { t: tBrand + 0.05, punch: [hx + 10, hy + 60], zoom: 2.0 },                               // PI: der Zylinder treibt im Wasser
        ], ort);
        autoUt(b, [sabo]);
      } };
    } },

  // ================================================================================================================ C07 (Satz 44)
  { id: 'C07', von: 44, bis: 44, ut: 'auto', stark: ['sterbe', 'Versprochen', 'schwachen', 'Bruder'], ein: { art: 'vordergrund', sorte: 'rauch', richtung: 'hoch' },
    baue(b) {
      // Klippe aus hilf_faeden (nur die Welt); Figuren hier: Ruffy im Trägerhemd wie im ganzen Abschnitt, sitzt auf einem Grasbuckel (keine Kiste), Ace von vorn.
      const kl = klippe(b, { kamera: false, figuren: false }), BO = 520, AX0 = 330, AX1 = 575, RX = 730;
      const ace = aceK(b, { x: AX0, y: BO - 30, massstab: 0.56, ebene: 60, rohr: false, name: 'ace' });
      const ruffy = ohneBlessuren(figur(b, erstelleRuffyKindBerg, { x: RX, y: BO - 34, massstab: 0.52, ebene: 62, name: 'ruffy' }));
      const sitzH = sitzHoehe(ruffy) - 6, bu = gruppe(b, 55); grasBuckel(bu, b.stil, 290, sitzH); bu.position.set(RX, BO - 16, 0);
      const tVer = wort(44, 'Versprochen.'), tSo = wort(44, 'So'), tBr = wort(44, 'Bruder'), tLa = wort(44, 'lasse'), tEnd = satz(44).ende;
      return { zeichne(t) {
        kl.zeichne(t);
        // Ace: schaut aufs Meer, Faust geballt; dreht sich zu Ruffy, tritt heran, gibt ihm einen Klaps auf den Hut, Hand bleibt liegen
        gehen(ace, t, { x0: AX0, x1: AX1, t0: tSo - 0.1, t1: tBr - 0.35, seed: 6, y: BO - 30 });
        const bl = weich(t, tVer - 0.15, tVer + 0.25);
        gefuehl(ace, t < tBr ? 'ernst' : 'froh'); ace.zustand.hand.R = 'faust';
        if (bl < 1) { ace.zustand.dreh = 0.45 * (1 - bl); ace.zustand.blick = [0.7 * (1 - bl), 0.1]; }
        ruhe(ruffy, t, { seed: 9, x: RX, y: BO - 34 }); sitzen(ruffy, BO - 16 + sitzH, 1);
        const weint = 1 - 0.75 * weich(t, tBr + 0.3, tBr + 0.9);
        weinen(ruffy, t, weint); if ('hutHoch' in ruffy.zustand) ruffy.zustand.hutHoch = -0.4 * weint;
        const hut = kopfPunkt(ruffy), klaps = weich(t, tBr - 0.3, tBr - 0.06), wip = huegel(t, tBr - 0.06, tBr + 0.3, 0.08);
        if (klaps > 0) { greifen(ace, 'L', [hut[0] - 50, hut[1] + 74 + 40 * (1 - klaps) - 10 * wip], klaps, { hand: 'faust', handWinkel: 0.5 }); ace.zustand.arm.L = 'vor'; ruffy.knochen.kopf.rotation.z += 0.07 * wip; }
        if (bl > 0) schauZu(ace, kopfPunkt(ruffy), bl);
        const az = zitat(44)?.woerter; if (az) sprechen(ace, t, az, { geste: false, seed: 4 });
        // Ruffy: wischt sich mit dem Unterarm über die Augen, nickt
        const wi = huegel(t, tLa, tEnd + 0.5, 0.2); if (wi > 0) { const kp = kopfPunkt(ruffy); greifen(ruffy, 'R', [kp[0] - 40 + 12 * Math.sin(t * 9), kp[1] - 4], wi, { hand: 'faust' }); ruffy.zustand.arm.R = 'vor'; }
        const nick = huegel(t, tEnd + 0.1, tEnd + 0.9, 0.15); if (nick > 0) ruffy.knochen.kopf.rotation.z += 0.1 * Math.sin((t - tEnd) * 12) * nick;
        if (t > tEnd + 0.5) gefuehl(ruffy, 'grinsen');
        fertig(ace); fertig(ruffy);
        kamera(b, t, [
          { t: -1, auf: [ace, ruffy], zoom: 1.3 },                                                 // beide an der Klippe: „Ich sterbe nicht.“
          { t: tVer - 0.1, punch: ace, zoom: 1.9, tiefer: 0.6 },                                   // Ace: „Versprochen.“
          { t: tSo - 0.08, punch: ruffy, zoom: 1.9, tiefer: 0.7 },                                 // Ruffy weint unter dem Hut
          { t: tBr - 0.3, punch: [hut[0] - 30, hut[1] + 40], zoom: 2.1 },                          // PI: Faust auf dem Strohhut
          { t: tLa + 0.3, auf: [ace, ruffy], zoom: 1.5 },                                          // nicht allein
        ]);
        autoUt(b, [ace, ruffy]);
      } };
    } },
];
