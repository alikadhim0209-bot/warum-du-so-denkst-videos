// abschnitt_B.js – Abschnitt B (Sätze 12–31): Fuschia, Banditen, Frucht, Wasser, Seekönig, Strohhut (BAUPLAN B01–B08).
// B01 Kneipe: Banditen, Bier auf den Hut · B02 Teufelsfrucht, Gummi · B03 Hafen→Unterwasser→Wangen-Zug→Kragen · B04 Angriff, Boot · B05 Seekönig, Shanks · B06 im Wasser
// B07 Hutübergabe (hutHand, Steg am Morgen) · B08 Strand, Red Force segelt weg.
// Alles hängt nur von t ab; Wörter über wort(n,'…'). Kind: Narbe (Pflaster) – nach dem Messer-Moment immer mit Narbe.
import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';
import { erstelleShanks } from '/flach2d/figur_shanks_plus.js';
import { erstelleShanksCrew } from '/flach2d/figur_shankscrew_plus.js';
import { erstelleBandit } from '/flach2d/figur_bandit_plus.js';
import { erstelleBierkrug, erstelleTeufelsfrucht } from '/flach2d/dinge_plus.js';
import { erstelleSeekoenig } from '/flach2d/wesen_plus.js';
import { erstelleRuderboot } from '/flach2d/schiffe_plus.js';
import { baue as baueKneipe } from '../orte/kneipe_fuschia.js';
import { baue as baueHafen } from '../orte/fuschia_hafen.js';
import { baue as baueMeer } from '../orte/meer.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, zitat, weich, mische, huegel, zufall } from '../motor/zeit.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { ruhe, gehen, rennen, sprechen, schauZu, greifen, sitzen, knien, halten, gefuehl, erschrecken, mitGewicht, fertig, kopfPunkt, handPunkt, punktWelt, masse, gummiArm, weinen, zeigen, tragen } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, autoUt, traenenTropfen, setzeEbene, sitzKiste } from './hilf_plus.js';
import { ding, wangenZug, unterwasserBlick, hutHand } from './hilf_faeden.js';
import { zeigeOrt, fallBahn, stelle, zeig, kam, dyn, wasserBand, wasserGlanz, platsch, tropfen, lasche, fuchteln, THREE } from './hilf_AB.js';

const M45 = 0.45, MS = 0.42, MB = 0.42;                          // Kind/Männer · Shanks · Banditen (Higuma 1,90 m = 0,42 × 1615 px)
const kl = (x) => Math.min(1, Math.max(0, x));
const pose = (fig, k, name) => mitGewicht(fig, k, () => fig.pose(name));
const crewFig = (b, nr, x, y, ebene = 60, m = 0.4) => figur(b, erstelleShanksCrew, { nr, x, y, massstab: m, ebene, name: 'crew' + nr });
const bandit = (b, nr, x, y, ebene = 61, m = MB) => figur(b, erstelleBandit, { nr, x, y, massstab: nr === 0 ? m : m * 0.93, ebene, name: 'bandit' + nr });
const WH = 0x5aa2cc, WYH = 112;                                  // Hafenwasser vor dem Steg: Farbe, Wasserlinie
const WM = 300, KT = 250, ST = 430;                              // Meer: Wasserlinie der vorderen Welle; so tief stehen Kind / Shanks bis zur Brust im Wasser
const kindF = (b, x, y, o = {}) => figur(b, erstelleRuffyKind, { x, y, massstab: M45, ebene: 66, name: 'kind', hut: false, ...o });

export const szenen = [
  // ================================================================================================================ B01 (Sätze 12–14)
  // Kneipe: Shanks und der Junge sitzen an der Theke · Tür knallt auf, Higuma im Rahmen · schlägt den Krug weg · gießt Bier über den Hut · Shanks lacht · der Junge springt wütend auf
  { id: 'B01', von: 12, bis: 14, ut: 'auto', stark: ['Banditen', 'Bier', 'lacht', 'wütend'], ein: { art: 'zoomBild' },
    baue(b) {
      const tB = wort(12, 'Banditen'), tTür = tB - 0.25;
      const ort = legeOrt(b, baueKneipe, { tuer: tTür, leute: false }), BO = ort.boden, SY = ort.anker.hocker_y ?? 470;
      const SX = 1180, KX = 1360, FY = 332, HX = SX - 255;                                                  // Hocker 1 (Shanks), Hocker 2 (Kind), Standort der Sitzenden, Higumas Platz
      const shanks = figur(b, erstelleShanks, { x: SX, y: FY, massstab: MS, ebene: 62, name: 'shanks' });
      const kind = kindF(b, KX, FY, { narbe: true });
      const ben = crewFig(b, 0, 1700, BO - 5, 58);
      const hig = bandit(b, 0, -340, BO - 25, 64), ban = [1, 2, 3, 4].map((n, i) => bandit(b, n, [-365, -325, -350, -315][i], BO - 5 - 8 * (i % 2), 61 - (i % 2)));
      const krug = ding(b, erstelleBierkrug, { massstab: 0.16, ebene: 61 });                                 // Shanks' Krug, nachdem er ihm aus der Hand geschlagen wurde
      const fl2 = ding(b, erstelleBierkrug, { massstab: 0.22, ebene: 65, flasche: 1 });                      // Higumas Flasche
      const strahl = flaeche(b.stil, [[-6, 0], [6, 0], [4, -1], [-4, -1]], 0xe8b840); const sg = gruppe(b, 63); sg.add(strahl);
      const trf = tropfen(b, 63, { n: 8 }), spr = platsch(b, 63, { n: 9, farbe: 0xe8b840, rand: 0x8a6418, ring: false });
      const tKnock = wort(12, 'Shanks'), tBier = wort(13, 'Bier'), tLacht = wort(13, 'lacht'), tWut = wort(14, 'wütend'), t14 = satz(14).start, tVer = wort(14, 'verstehst'), tEin = wort(12, 'Dorf') + 0.32;
      const BX = [150, 20, -110, -240], FH = [SX - 156, FY + 500];                                            // Plätze der Banditen · Shanks' Krughand
      return { zeichne(t) {
        ort.zeichne(t);
        // ---- Banditen kommen durch die Tür, Higuma vorn; er baut sich links neben Shanks auf
        gehen(hig, t, { x0: -340, x1: HX, t0: tTür + 0.3, t1: tKnock - 0.4, seed: 2 });
        gefuehl(hig, t < tLacht + 0.7 ? 'hohn' : 'wut');
        zeig(ban, t >= tTür + 0.05);
        ban.forEach((f, i) => { gehen(f, t, { x0: [-365, -325, -350, -315][i], x1: BX[i], t0: tTür + 0.75 + 0.22 * i, t1: tTür + 1.9 + 0.3 * i, seed: 10 + i }); gefuehl(f, t > tBier ? 'lachen' : 'hohn'); schauZu(f, kopfPunkt(shanks), 0.7); });
        // ---- Shanks sitzt auf dem Hocker, Krug in der Rechten
        ruhe(shanks, t, { seed: 6, x: SX, y: FY }); sitzen(shanks, SY, 1, { haende: 'knie' });
        gefuehl(shanks, t < tKnock ? 'lachen' : t < tBier + 0.7 ? 'neutral' : 'lachen');
        if (t < tKnock) { greifen(shanks, 'R', FH, 1, { hand: 'faust' }); shanks.zustand.arm.R = 'vor'; shanks.zustand.krug = 1; } else shanks.zustand.krug = 0;
        erschrecken(shanks, t, tKnock + 0.02, { von: kopfPunkt(hig), staerke: 0.45, rest: 0.05 });
        if (t >= tLacht - 0.1) mitGewicht(shanks, huegel(t, tLacht - 0.1, tLacht + 1.5, 0.25), () => { shanks.knochen.kopf.rotation.z += -0.1; });
        schauZu(shanks, kopfPunkt(t < tTür ? kind : hig), t < tTür ? 0.6 : 0.7 * (1 - kl((t - tLacht) / 0.5)));
        // Krug fliegt aus der Hand und rollt über den Boden
        const flug = fallBahn(t, tKnock, { x0: FH[0] - 30, y0: FH[1] + 10, vx: 420, vy: 260, yB: FY - 70, roll: 170 });
        krug.halter.visible = t >= tKnock; krug.halter.position.set(flug.x, flug.y, 0); krug.halter.rotation.z = flug.rot;
        spr.zeichne(t, tKnock, [FH[0] - 20, FH[1] + 20], 0.6, 0.6, 1.6);
        // ---- Higuma: schlägt den Krug weg (linke Hand), hebt dann die Flasche über den Hut und kippt sie aus
        const hieb = huegel(t, tKnock - 0.16, tKnock + 0.3, 0.12), giess = weich(t, tBier - 0.5, tBier - 0.12) * (1 - weich(t, tLacht + 0.6, tLacht + 0.95));
        const hutOben = punktWelt(shanks, 'kopf', [0, masse(shanks).kopfH * 1.0]);
        if (hieb > 0 && giess <= 0) { greifen(hig, 'L', [FH[0] - 30, FH[1] + 30], hieb, { hand: 'offen' }); hig.zustand.arm.L = 'vor'; }
        if (giess > 0) { greifen(hig, 'L', [hutOben[0] - 30, hutOben[1] + 215], giess, { hand: 'faust' }); hig.zustand.arm.L = 'vor'; }
        halten(hig, 'L', fl2.halter, { winkel: 0 });
        schauZu(hig, kopfPunkt(shanks), 0.8);
        // ---- Kind: sitzt daneben, erschrickt, springt bei „wütend“ vom Hocker, Fäuste geballt
        const kJ = kl((t - tWut) / 0.5), kx = mische(KX, KX - 30, weich(kJ, 0.05, 0.95));
        ruhe(kind, t, { seed: 3, x: kx, y: FY + 70 * Math.sin(Math.PI * kJ) });
        sitzen(kind, SY, 1 - weich(t, tWut - 0.1, tWut + 0.12));
        gefuehl(kind, t >= tWut - 0.15 ? 'wut' : t >= tKnock ? 'schreck' : 'lachen');
        schauZu(kind, kopfPunkt(t < tTür ? shanks : t < t14 ? hig : shanks), 0.8);
        if (t >= tWut) { const f = weich(t, tWut, tWut + 0.25); greifen(kind, 'L', punktWelt(kind, 'oberarm_L', [70, -210]), f, { hand: 'faust' }); greifen(kind, 'R', punktWelt(kind, 'oberarm_R', [-70, -210]), f, { hand: 'faust' }); kind.zustand.arm.L = 'vor'; kind.zustand.arm.R = 'vor'; }
        for (const [f, s, x, y] of [[ben, 1, 1700, BO - 5]]) { ruhe(f, t, { seed: s, x, y }); gefuehl(f, t < tTür ? 'lachen' : t < tLacht ? 'ernst' : 'laecheln'); schauZu(f, kopfPunkt(t < tWut ? hig : kind), 0.5); fertig(f); }
        fertig(shanks); fertig(hig); ban.forEach(fertig); fertig(kind);
        // ---- Bierstrahl aus der Flasche auf den Hut, Tropfen laufen von der Krempe
        const hh = handPunkt(hig, 'L'), aktiv = t > tBier - 0.1 && t < tLacht + 0.6;
        sg.visible = aktiv;
        if (aktiv) { const y0 = hh[1] - 26, L = Math.max(10, y0 - (hutOben[1] - 6)); sg.position.set(hh[0] + 4, y0, 0); strahl.scale.set(1 + 0.25 * Math.sin(t * 30), L, 1); }
        trf.zeichne(t, t > tBier + 0.15 && t < tLacht + 2.2, [hutOben[0], hutOben[1] - 70], { breite: 250, takt: 0.55, fall: 230 });
        kam(b, t, [
          { t: -1, x: 1395, y: BO + 440, zoom: 0.85, ruhig: true },                                                       // an der Theke: beide sitzen, lachen
          { t: tTür - 0.06, x: -330, y: BO + 470, zoom: 0.9, ruhig: true },                                          // die Tür knallt auf, Higuma im Rahmen
          { t: tEin - 0.25, auf: [hig], zoom: 1.0 },                                        // er geht auf Shanks zu
          { t: tKnock - 0.18, punch: [FH[0], FH[1] + 20], zoom: 2.1 },                                                // PI: der Krug wird aus der Hand geschlagen
          { t: tKnock + 0.5, auf: [hig, shanks, kind], zoom: 1.0, bisHuefte: true },
          { t: tBier - 0.3, x: SX - 70, y: hutOben[1] - 60, zoom: 1.2, ruhig: true },                                // Flasche kippt über dem Hut, Bier läuft über die Krempe
          { t: tLacht - 0.1, punch: shanks, zoom: 1.9, tiefer: 0.35 },                                                // PI: er lacht nur, Bier tropft
          { t: t14 - 0.05, auf: [kind, shanks], zoom: 1.5, bisHuefte: true },                                                     // der Junge: wütend
          { t: tVer - 0.25, auf: [hig, shanks, kind], zoom: 0.95 },
        ]);
        autoUt(b, [hig, shanks, kind]);
      } };
    } },

  // ================================================================================================================ B02 (Sätze 15–17)
  // Schatzkiste: der Junge greift die Frucht (Kiste danach leer), beißt ab, Shanks erschrickt (Gegenschuss), widerlich, dann: Arm wird lang wie Gummi und schnalzt zurück
  { id: 'B02', von: 15, bis: 17, ut: 'auto', stark: ['Wut', 'Frucht', 'widerlich', 'Gummi'], ein: { art: 'reissschwenk', richtung: 'links' },
    baue(b) {
      const ort = legeOrt(b, baueKneipe, { tuer: 'zu', leute: false }), BO = ort.boden;
      const FK = ort.anker.frucht ?? [2060, 615];
      // Die Frucht des Orts liegt auf der Kiste; sobald der Junge sie nimmt, wird sie dort ausgeblendet (sonst gäbe es zwei)
      const ortFrucht = [];
      for (const s of ort.schichten) s.gruppe?.traverse((o) => { if (!o.isMesh || !o.geometry) return; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox; if (!bb) return; const cx = (bb.min.x + bb.max.x) / 2, cy = (bb.min.y + bb.max.y) / 2, w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y; if (Math.abs(cx - FK[0]) < 40 && Math.abs(cy - FK[1] - 12) < 50 && w < 190 && h < 230 && w > 30) ortFrucht.push(o); });
      const kx0 = 1650, kxK = 1900, sx = 1320, sxN = 1640;
      const kind = kindF(b, kx0, BO - 40);
      const shanks = figur(b, erstelleShanks, { x: sx, y: BO - 10, massstab: MS, ebene: 62, name: 'shanks' });
      const fr = ding(b, erstelleTeufelsfrucht, { massstab: 0.28, ebene: 67 });
      const biss = form(b.stil, ellipse(0, 0, 17, 15, 0, 14), 0xf6ecd0, { kontur: 0.5, konturFarbe: 0x4a2a78 }); biss.position.set(-20, 30, 0); fr.halter.add(biss);
      const spuck = platsch(b, 68, { n: 4, farbe: 0xb48ae0, rand: 0x4a2a78, ring: false });
      const t15 = satz(15).start, tFr = wort(15, 'Frucht'), tIsst = wort(15, 'isst'), tKi = wort(15, 'Schatzkiste'), t16 = satz(16).start, tW = wort(16, 'widerlich'), t17 = satz(17).start, tPl = wort(17, 'plötzlich'), tG = wort(17, 'Gummi');
      const tNimm = tIsst - 0.25, tBiss = tFr - 0.05, tZ0 = tPl + 0.1, tZ1 = tG + 0.85;
      return { zeichne(t) {
        ort.zeichne(t);
        for (const o of ortFrucht) o.visible = t < tNimm + 0.12;
        // ---- Kind stampft zur Kiste, greift die Frucht, beißt hinein, kaut, verzieht das Gesicht, lässt sie fallen
        gehen(kind, t, { x0: kx0, x1: kxK, t0: t15 + 0.05, t1: tNimm - 0.05, seed: 3 });
        gefuehl(kind, t < tNimm ? 'wut' : t < tW - 0.15 ? 'trotzig' : 'schreck');
        const zuKiste = weich(t, tNimm - 0.2, tNimm + 0.1), zuMund = weich(t, tBiss - 0.3, tBiss), weg = weich(t, tBiss + 0.45, tBiss + 0.8);
        const mund = punktWelt(kind, 'kopf', [-10, masse(kind).kopfH * 0.2]);
        const lass = t >= tW + 0.15;
        if (t >= tNimm - 0.2 && !lass && t < tZ0 - 0.2) {
          const zm = [mund[0] - 34, mund[1] - 6], ru = [kxK - 95, BO + 215];
          const ziel = t < tBiss - 0.3 ? [FK[0] - 22, FK[1] - 18] : [mische(mische(FK[0] - 22, zm[0], zuMund), ru[0], weg), mische(mische(FK[1] - 18, zm[1], zuMund), ru[1], weg)];
          greifen(kind, 'R', ziel, zuKiste, { hand: 'faust' }); kind.zustand.arm.R = 'vor';
          if (t >= tNimm + 0.12) halten(kind, 'R', fr.halter, { winkel: 0.3 });
        }
        if (t >= tBiss && t < tW) kind.knochen.kopf.rotation.z += 0.04 * Math.sin((t - tBiss) * 16) * (1 - weich(t, tW - 0.5, tW));        // kaut
        if (t >= tW) mitGewicht(kind, weich(t, tW, tW + 0.25) * (1 - weich(t, t17 - 0.3, t17)), () => { kind.knochen.brust.rotation.z += 0.1; kind.knochen.kopf.rotation.z += 0.12; });
        const fall = fallBahn(t, tW + 0.15, { x0: kxK - 95, y0: BO + 215, vx: -90, vy: 120, yB: BO - 60, roll: -90 });
        fr.halter.visible = t >= tNimm + 0.12; biss.visible = t >= tBiss + 0.1;
        if (lass) { fr.halter.position.set(fall.x, fall.y, 0); fr.halter.rotation.z = fall.rot; }
        // ---- Shanks: lacht erst, erschrickt beim Biss, packt später den Arm und zieht: der Arm wird lang
        const zieh = weich(t, tZ0 + 0.15, tZ1 - 0.45);
        if (t < t17 - 0.1) ruhe(shanks, t, { seed: 6, x: sx, y: BO - 10 }); else if (t < tZ0 + 0.15) gehen(shanks, t, { x0: sx, x1: sxN, t0: t17 - 0.1, t1: tZ0 - 0.12, seed: 6 }); else gehen(shanks, t, { x0: sxN, x1: sxN - 330, t0: tZ0 + 0.15, t1: tZ1 - 0.45, seed: 6 });
        gefuehl(shanks, t >= tBiss ? 'schreck' : 'laecheln'); schauZu(shanks, kopfPunkt(kind), 0.8);
        erschrecken(shanks, t, tBiss + 0.15, { von: kopfPunkt(kind), staerke: 0.8, rest: 0.25 });
        if (t >= tKi - 0.1 && t < t16) zeigen(shanks, 'L', [FK[0], FK[1]], weich(t, tKi - 0.1, tKi + 0.2));
        const SH = [mische(sxN, sxN - 330, zieh) + 175, BO + 360];
        kind.zustand.dehn = { L: 1, R: 1 };
        const ga = gummiArm(kind, t, { seite: 'R', ziel: SH, t0: tZ0 - 0.15, t1: tZ1, halte: 0.6 });
        if (t >= tZ0 - 0.1 && t < ga.tWeg + 0.05) { greifen(shanks, 'L', SH, weich(t, tZ0 - 0.1, tZ0 + 0.1), { hand: 'faust' }); shanks.zustand.arm.L = 'vor'; }
        if (t >= tZ0) gefuehl(kind, 'schreck');
        if (t > ga.tWeg) { const u = t - ga.tWeg; kind.knochen.brust.rotation.z += 0.12 * Math.exp(-u * 5) * Math.sin(u * 30); kind.knochen.kopf.rotation.z += -0.1 * Math.exp(-u * 5) * Math.sin(u * 30); }   // Rückschlag
        fertig(shanks); fertig(kind);
        spuck.zeichne(t, tW + 0.05, [mund[0] - 20, mund[1] - 10], 0.45, 0.6, 1.2);
        kam(b, t, [
          { t: -1, x: 1850, y: BO + 300, zoom: 1.2, ruhig: true },                                                       // der Junge stampft zur Schatzkiste
          { t: tNimm - 0.05, punch: [FK[0] - 40, FK[1] - 10], zoom: 2.2 },                                               // PI: die Hand greift die lila Frucht
          { t: tBiss - 0.3, punch: kind, zoom: 2.2, tiefer: 0.35 },                                                      // PI: der Biss
          { t: tKi - 0.05, punch: shanks, zoom: 1.7, tiefer: 0.3 },                                                      // Gegenschuss: Shanks erschrickt
          { t: t16 - 0.05, punch: kind, zoom: 2.2, tiefer: 0.35 },                                                       // widerlich: Gesicht verzieht sich, er spuckt
          { t: t17 - 0.1, auf: [shanks, kind], bisHuefte: true, zoom: 1.25 },                                            // Shanks packt den Arm …
          { t: tZ0 + 0.5, auf: [shanks, kind], bisHuefte: true },                                                             // … und der wird lang wie Gummi
          { t: ga.tWeg - 0.05, punch: kind, zoom: 1.9, tiefer: 0.5 },                                                    // PI: der Arm schnalzt zurück
        ]);
        autoUt(b, [kind, shanks]);
      } };
    } },

  // ================================================================================================================ B03 (Sätze 18–20)
  // Steg: der Junge rutscht von der Kante, fällt rudernd ins Wasser (Platscher) → unter Wasser, sinkt wie ein Stein → Gummi-Wange → Shanks zieht ihn am Kragen heraus
  { id: 'B03', von: 18, bis: 20, ut: 'auto', stark: ['Wasser', 'dümmsten', 'Merk'], ein: { art: 'schub', richtung: 'runter' },
    baue(b) {
      const ort = legeOrt(b, baueHafen, { zeit: 'tag', brandung: false, leute: false }), BO = ort.boden;
      const SK = ort.anker.stegkante ?? [1100, 335], KY = SK[1] + 4;
      const kHaf = kindF(b, SK[0] - 40, BO - 20);
      const shanksH = figur(b, erstelleShanks, { x: SK[0] - 230, y: BO - 5, massstab: MS, ebene: 62, name: 'shanksH' });
      const wb = wasserBand(b, 72, { x0: 684, x1: 1536, farbe: WH, n: 12 }), pl = platsch(b, 73, { n: 16 });
      const kUW = figur(b, erstelleRuffyKind, { x: 540, y: 400, massstab: 0.72, ebene: 60, name: 'kUW', hut: false, schatten: false });
      const uwG = [], ebOrig = b.ebene; b.ebene = (o, ...r) => { uwG.push(o); return ebOrig.call(b, o, ...r); };
      const uw = unterwasserBlick(b, kUW, 'B03'); b.ebene = ebOrig;
      const KWX = SK[0] + 60, SX2 = KWX - 215;                                                              // Platz des nassen Jungen auf dem Steg · Shanks' Platz neben ihm
      const kWZ = kindF(b, KWX, BO - 30);
      const wz = wangenZug(b, kWZ, { seite: 'L', zug: 0.85 }), nass = tropfen(b, 68, { n: 5, farbe: 0xbfe6ff, rand: 0x3c82b8 });   // die eigene Faust zieht die Wange lang (Faden B03, kürzer: so weit, wie sein Arm reicht)
      const sH2 = figur(b, erstelleShanks, { x: SX2 - 330, y: BO - 5, massstab: MS, ebene: 68, name: 'sH2' });  // vor dem Jungen: seine Hand am Kragen bleibt sichtbar
      const kH2 = kindF(b, KWX, BO - 30);
      const t18 = satz(18).start, tW = wort(18, 'Wasser'), t19 = satz(19).start, tD = wort(19, 'dümmsten'), tWe = wort(19, 'Welt'), t20 = satz(20).start, tM = wort(20, 'Merk');
      const tRu = tW - 0.12, tUW0 = tW + 0.62;
      const hautF = kWZ.farben?.haut ?? 0xf3c69c;
      return { zeichne(t) {
        const phase = t < tUW0 ? 'hafen1' : t < t19 ? 'uw' : t < t20 ? 'wz' : 'hafen2';
        zeigeOrt(ort, phase !== 'uw');
        zeig([kHaf, shanksH], phase === 'hafen1'); zeig([kUW], phase === 'uw'); for (const g of uwG) g.visible = phase === 'uw'; zeig([kWZ], phase === 'wz'); zeig([sH2, kH2], phase === 'hafen2');
        wz.gruppe.visible = false; nass.gruppe.visible = false; pl.gruppe.visible = false;
        wb.zeichne(t, WYH, phase === 'hafen1' || phase === 'hafen2');
        if (phase === 'hafen1') {
          ort.zeichne(t);
          // Kind balanciert rückwärts an die Stegkante, rutscht ab, kippt, fällt mit rudernden Armen ins Wasser
          const u = Math.max(0, t - tRu), kipp = weich(t, tRu - 0.1, tRu + 0.25);
          const kx = SK[0] - 40 + 70 * weich(t, t18 + 0.1, tRu) + 60 * Math.min(1, u * 2.2), ky = (t < tRu ? mische(BO - 20, KY, weich(t, t18 + 0.1, tRu)) : KY + 130 * u - 2300 * u * u);
          ruhe(kHaf, t, { seed: 3, x: kx, y: ky }); kHaf.wurzel.rotation.z = -0.5 * kipp - 0.9 * Math.min(1, u * 1.4);
          gefuehl(kHaf, t < tRu - 0.1 ? 'froh' : 'schreck');
          if (kipp > 0) fuchteln(kHaf, t, kipp, { tempo: 22, hoch: 1.25 });
          fertig(kHaf);
          ruhe(shanksH, t, { seed: 6, x: SK[0] - 230, y: BO - 5 }); gefuehl(shanksH, t < tRu ? 'laecheln' : 'schreck'); schauZu(shanksH, kopfPunkt(kHaf), 0.8);
          erschrecken(shanksH, t, tRu + 0.05, { von: kopfPunkt(kHaf), staerke: 0.8, rest: 0.3 });
          fertig(shanksH);
          pl.zeichne(t, tRu + 0.42, [SK[0] + 95, WYH], 1.25, 0.8);
          kam(b, t, [{ t: -1, x: SK[0] - 50, y: BO + 245, zoom: 1.04, ruhig: true }, { t: tRu + 0.34, x: SK[0] + 215, y: 500, zoom: 1.4, ruhig: true }]);
          autoUt(b, [kHaf, shanksH], { reihe: ['mitte', 'unten', 'oben'] });
        } else if (phase === 'uw') {
          const k = (t - tUW0) / Math.max(0.1, t19 - tUW0);
          uw.zeichne(t, { sink: 0.08 + 0.5 * kl(k), arm: kl(k * 1.5) }); fertig(kUW); autoUt(b, [kUW]);
        } else if (phase === 'wz') {
          ort.zeichne(t);
          // der Junge (nass) packt mit der eigenen Faust seine Wange und zieht sie lang, lässt los, sie schnalzt zurück
          const zug = weich(t, t19 + 0.15, tD + 0.25), snap = t >= tWe, u = t - tWe, wack = snap ? Math.exp(-u * 7) * Math.sin(u * 42) : 0;
          const steh = () => { ruhe(kWZ, t, { seed: 3, x: KWX, y: BO - 30 }); gefuehl(kWZ, snap ? 'schreck' : 'froh'); kWZ.knochen.kopf.rotation.z += -0.07 * (snap ? 0 : zug) + 0.06 * wack; };
          steh();
          if (!snap) wz.zeichne(zug);
          else {
            const z1 = wz.zeichne(1); wz.zeichne(Math.max(0, 1 - u / 0.07) + 0.14 * Math.max(0, wack)); steh();              // Wange schnellt zurück, die offene Hand bleibt kurz draußen und sinkt
            const hk = 1 - weich(t, tWe + 0.12, tWe + 0.45);
            if (hk > 0) { greifen(kWZ, 'L', z1, hk, { hand: 'offen' }); if (hk > 0.3) kWZ.zustand.arm.L = 'vor'; }
          }
          fertig(kWZ);
          const kp = kopfPunkt(kWZ), ty = masse(kWZ).kopfH * 1.1 * kWZ.wurzel.scale.x; nass.zeichne(t, true, [kp[0], kp[1] - 120], { breite: 230, takt: 0.7, fall: 300 });
          kam(b, t, [
            { t: -1, punch: [kp[0] + 80, kp[1] - 0.75 * ty], zoom: 2.0 },                                                 // der Junge, nass, bis zur Hüfte; Platz für Wange und Faust
            { t: tD - 0.1, punch: [kp[0] + 90, kp[1] - 20], zoom: 2.2 },                                                // PI: die lange Wange mit der Faust am Ende
            { t: tWe - 0.02, punch: [kp[0] + 80, kp[1] - 0.6 * ty], zoom: 2.0 },                                          // sie schnalzt zurück
          ]);
          autoUt(b, [kWZ]);
        } else {
          ort.zeichne(t);
          // „Merk dir das“: Shanks kommt über den Steg, geht vor dem nassen Jungen aufs Knie, packt ihn an der Schulter und rüttelt ihn kurz (der Junge steht weiter auf dem Steg)
          const tAn = t20 + 0.3, tPack = tAn + 0.4;
          gehen(sH2, t, { x0: SX2 - 330, x1: SX2, t0: t20 - 0.55, t1: tAn, seed: 6 });
          const kn = weich(t, tAn, tAn + 0.35); if (kn > 0) knien(sH2, kn, { bein: 'R', haende: false });
          gefuehl(sH2, 'ernst');
          ruhe(kH2, t, { seed: 3, x: KWX, y: BO - 30 }); gefuehl(kH2, t < tPack + 0.5 ? 'schreck' : 'trotzig');
          if (t > tPack) { const v = t - tPack, r = Math.exp(-v * 3) * Math.sin(v * 15); kH2.knochen.brust.rotation.z += 0.05 * r; kH2.knochen.kopf.rotation.z += -0.07 * r; }
          const pack = weich(t, tAn + 0.05, tPack);
          if (pack > 0) { greifen(sH2, 'L', punktWelt(kH2, 'oberarm_R', [4, 2]), pack, { hand: 'offen' }); sH2.zustand.arm.L = 'vor'; }   // Hand packt die Schulter (Gesicht bleibt frei)
          schauZu(sH2, kopfPunkt(kH2), 0.8); schauZu(kH2, kopfPunkt(sH2), 0.7);
          fertig(kH2); fertig(sH2);
          const kp = kopfPunkt(kH2); nass.zeichne(t, true, [kp[0], kp[1] - 120], { breite: 230, takt: 0.7, fall: 300 });
          kam(b, t, [{ t: -1, x: KWX - 130, y: BO + 330, zoom: 1.0, ruhig: true }, { t: tPack + 0.1, auf: [sH2, kH2], zoom: 1.3, bisHuefte: true }]);
          autoUt(b, [sH2, kH2]);
        }
      } };
    } },

  // ================================================================================================================ B04 (Sätze 21–22)
  // Dorfplatz: der Junge rennt allein auf die Banditen los, Gummi-Faust geht daneben und schnalzt ihm ins Gesicht · Higuma schleppt ihn weg · Boot: er stößt ihn ins Meer
  { id: 'B04', von: 21, bis: 22, ut: 'auto', stark: ['allein', 'sieben', 'Anführer', 'Boot'], ein: { art: 'blinzeln' },
    baue(b) {
      const ort = legeOrt(b, baueHafen, { zeit: 'tag' }), BO = ort.boden;
      const meer = legeOrt(b, baueMeer, { zeit: 'tag' });
      const kind = kindF(b, 1400, BO - 30);
      const BP = [[2090, 0], [2230, -12], [1990, 14], [2310, 6], [2160, 22]];
      const ban = [0, 1, 2, 3, 4].map((n, i) => bandit(b, n, BP[i][0], BO + BP[i][1], i === 0 ? 63 : 62 - (i % 2)));
      const hig = ban[0];
      const BMS = 0.6, bx = 900, by = 372;
      const boot = stelle(b, erstelleRuderboot, { x: bx, y: by, massstab: BMS, ebene: 58, zustand: { wasser: 0 } });
      const higB = bandit(b, 0, bx + 150, by - 70, 57);
      const KBX = bx - 95, KBY = by - 62;                                                                   // der Junge steht IM Boot (hinter der Bordwand), nicht dahinter auf dem Wasser
      const kB = kindF(b, KBX, KBY, { ebene: 56, schatten: false });
      const pl = platsch(b, 84, { n: 18 }), gl = wasserGlanz(b, 83, { x0: -600, x1: 1900 });
      const t21 = satz(21).start, tA = wort(21, 'allein'), tLos = wort(21, 'los'), tM = wort(21, 'Mit'), t22 = satz(22).start, tAn = wort(22, 'Anführer'), tBo = wort(22, 'Boot'), tSt = wort(22, 'stößt');
      const tF0 = tA + 0.45, tF1 = tLos + 0.45, G = 1900, VX = -560;
      const wipSt = Math.sin(tSt * 1.3) * 7, tPl = (420 + Math.sqrt(420 * 420 + 2 * G * (by + 250 + wipSt + 150))) / G;   // Flugdauer bis zum Platsch wie bisher (Ton liegt dort)
      const y0F = KBY + wipSt, VY = (0.5 * G * tPl * tPl - (y0F + 150)) / tPl;                              // Wurf aus dem Boot: höherer Bogen, gleiche Dauer
      return { zeichne(t) {
        const ph = t < t22 ? 'platz1' : t < tBo - 0.15 ? 'platz2' : 'meer';
        zeigeOrt(ort, ph !== 'meer'); zeigeOrt(meer, ph === 'meer');
        zeig([kind, ...ban], ph !== 'meer'); zeig([kB, higB], ph === 'meer'); boot.wurzel.visible = ph === 'meer'; gl.zeichne(t, ph === 'meer'); pl.gruppe.visible = false;
        kind.wurzel.rotation.z = 0;
        if (ph === 'platz1') {
          ort.zeichne(t);
          // Kind rennt los, schlägt zu: die Gummi-Faust fliegt an Higuma vorbei und schnalzt ihm selbst ins Gesicht
          rennen(kind, t, { x0: 1400, x1: 1780, t0: t21 + 0.1, t1: tF0 - 0.05, seed: 3 });
          kind.zustand.dehn = { L: 1, R: 1 };
          const ga = gummiArm(kind, t, { seite: 'L', ziel: [2060, BO + 760], t0: tF0, t1: tF1, halte: 0.25 });
          const rueck = t > ga.tWeg ? Math.exp(-(t - ga.tWeg) * 4) : 0;
          gefuehl(kind, t > ga.tWeg ? 'schreck' : 'wut');
          if (rueck > 0.02) { kind.knochen.kopf.rotation.z += 0.3 * rueck * Math.cos((t - ga.tWeg) * 20); kind.knochen.brust.rotation.z += 0.12 * rueck; }
          ban.forEach((f, i) => { ruhe(f, t, { seed: 30 + i, x: BP[i][0], y: BO + BP[i][1] }); gefuehl(f, t > ga.tWeg ? 'lachen' : 'hohn'); schauZu(f, kopfPunkt(kind), 0.6); });
          if (t > tF0 && t < ga.tWeg + 0.3) mitGewicht(hig, huegel(t, tF0 + 0.05, ga.tWeg + 0.3, 0.12), () => { hig.knochen.brust.rotation.z += -0.12; hig.knochen.kopf.rotation.z += -0.1; });   // weicht dem Schlag aus
          ban.forEach(fertig); fertig(kind);
          kam(b, t, [
            { t: -1, x: 1740, y: BO + 420, zoom: 0.8, ruhig: true },                                                     // der Junge rennt los (Kamera läuft mit)
            { t: tF0 - 0.1, auf: [kind, hig], zoom: 1.0 },                                                            // Faust schießt vor, Higuma weicht aus
            { t: ga.tWeg - 0.05, punch: kind, zoom: 2.0, tiefer: 0.4 },                                               // PI: die Faust schnalzt zurück ins eigene Gesicht
            { t: tM - 0.1, x: 1960, y: BO + 440, zoom: 0.85, ruhig: true },                                                          // mit sieben gegen fünf
          ]);
          autoUt(b, [kind, hig]);
        } else if (ph === 'platz2') {
          ort.zeichne(t);
          // Higuma hat den Jungen gepackt und schleppt ihn (zappelnd) zum Wasser
          gehen(hig, t, { x0: 2000, x1: 1560, t0: t22 + 0.05, t1: tBo - 0.1, seed: 4 }); gefuehl(hig, 'hohn');
          ruhe(kind, t, { seed: 3 }); gefuehl(kind, 'wut');
          tragen(hig, kind, { art: 'liegend', seite: 'L' });
          for (const X of ['L', 'R']) kind.knochen['unterschenkel_' + X].rotation.z += 0.5 * Math.sin(t * 17 + (X === 'L' ? 0 : 2));
          kind.knochen.kopf.rotation.z += 0.08 * Math.sin(t * 13);
          ban.slice(1).forEach((f, i) => { ruhe(f, t, { seed: 31 + i, x: BP[i + 1][0], y: BO + BP[i + 1][1] }); gefuehl(f, 'lachen'); schauZu(f, kopfPunkt(hig), 0.5); fertig(f); });
          fertig(hig); fertig(kind);
          kam(b, t, [{ t: -1, auf: [hig], zoom: 1.0 }]);
          autoUt(b, [hig, kind]);
        } else {
          meer.zeichne(t);
          // Boot weit draußen: Higuma steht IM Boot, hält den Jungen am Kragen über die Bordwand, stößt ihn weg: Bogenflug, Platsch
          const wip = Math.sin(t * 1.3) * 7, u = t - tSt, fliegt = u > 0;
          boot.zustand.t = t; boot.zustand.wiegen = t * 1.2; boot.zustand.rudern = 1.2; boot.zustand.wasser = 0; boot.wurzel.position.set(bx, by + wip, 0); boot.wurzel.rotation.z = 0.02 * Math.sin(t * 1.3 + 1) - (fliegt ? 0.05 * Math.exp(-u * 3) * Math.sin(u * 9) : 0); boot.aktualisiere();
          ruhe(higB, t, { seed: 4, x: bx + 150, y: by - 70 + wip }); gefuehl(higB, fliegt ? 'lachen' : 'hohn');
          const x0 = KBX, y0 = fliegt ? y0F : KBY + wip;
          let kx = x0, ky = y0, rot = 0;
          setzeEbene(kB, u > 0.22 ? 66 : 56);                                                                    // im Boot hinter der Bordwand; im Flug über die Bordwand hinweg nach vorn
          if (fliegt) { const v = Math.min(u, tPl); kx = x0 + VX * v; ky = y0 + VY * v - 0.5 * G * v * v; rot = 0.9 * Math.min(1, u * 1.6); if (u > tPl) { ky = mische(-150, WM - KT, weich(u, tPl + 0.05, tPl + 0.5)) + 8 * Math.sin(t * 5); rot = 0.9 * (1 - weich(u, tPl, tPl + 0.3)); } }
          ruhe(kB, t, { seed: 3, x: kx, y: ky }); kB.wurzel.rotation.z = rot; gefuehl(kB, fliegt ? 'schreck' : 'wut');
          if (fliegt) fuchteln(kB, t, 1, { tempo: 18, hoch: 1.2 }); else { kB.knochen.brust.rotation.z += 0.05 * Math.sin(t * 11); kB.knochen.kopf.rotation.z += 0.07 * Math.sin(t * 13); for (const X of ['L', 'R']) { greifen(kB, X, punktWelt(kB, 'oberarm_' + X, [(X === 'L' ? 62 : -62), -150 + 26 * Math.sin(t * 15 + (X === 'L' ? 0 : 2))]), 1, { hand: 'faust' }); } }   // er steht im Boot und zerrt mit geballten Fäusten
          if (!fliegt) { greifen(higB, 'R', punktWelt(kB, 'oberarm_L', [-6, 6]), 1, { hand: 'faust' }); higB.zustand.arm.R = 'vor'; }   // Faust an der Schulter (Gesicht frei)
          else pose(higB, huegel(t, tSt - 0.02, tSt + 0.7, 0.14), 'stossen');
          schauZu(higB, kopfPunkt(kB), 0.7);
          fertig(higB); fertig(kB);
          pl.zeichne(t, tSt + tPl - 0.02, [x0 + VX * tPl, WM], 1.5, 0.9);
          kam(b, t, [
            { t: -1, x: bx - 20, y: by + 480, zoom: 0.86, ruhig: true },                                                // Boot, Higuma, der Junge am Kragen
            { t: tSt + 0.12, auf: [kB], zoom: 1.0, unten: 260 },                                                         // er fliegt im Bogen
            { t: tSt + tPl - 0.08, x: x0 + VX * tPl + 30, y: 470, zoom: 1.1, ruhig: true },                            // Platsch, er schlägt um sich
          ]);
          autoUt(b, [kB, higB]);
        }
      } };
    } },

  // ================================================================================================================ B05 (Sätze 23–25)
  // Meer: der Junge strampelt im Wasser · der Seekönig taucht neben dem Boot auf, das Boot kippt, Higuma schreit, das Maul schnappt zu · Shanks schwimmt dazwischen,
  // den Jungen im rechten Arm · das Maul schnappt nach seinem linken Arm · leerer nasser Ärmel
  { id: 'B05', von: 23, bis: 25, ut: 'auto', stark: ['Seeungeheuer', 'fressen', 'Shanks', 'Arm'], ein: { art: 'vordergrund', sorte: 'welle', richtung: 'rechts' },
    baue(b) {
      const t23 = satz(23).start, tTa = wort(23, 'taucht'), tEs = wort(23, 'Es'), tFr = wort(23, 'fressen'), t24 = satz(24).start, tSh = wort(24, 'Shanks'), tSt = wort(24, 'stellt'), t25 = satz(25).start, tVer = wort(25, 'verliert'), tLi = wort(25, 'linken');
      const MX = 1820, BMS = 0.6, bx = 1150, by = 372, KX = 430, SX1 = 640;
      const ort = legeOrt(b, baueMeer, { zeit: 'tag' });
      const mon = stelle(b, erstelleSeekoenig, { x: MX, y: WM + 10, massstab: 0.52, ebene: 45 });
      const boot = stelle(b, erstelleRuderboot, { x: bx, y: by, massstab: BMS, ebene: 58, zustand: { wasser: 0 } });
      const hig = bandit(b, 0, bx + 120, by - 70, 57);
      const kind = kindF(b, KX, WM - KT);
      const shanks = figur(b, erstelleShanks, { x: SX1, y: WM - ST, massstab: MS, ebene: 62, name: 'shanks' });
      const gl = wasserGlanz(b, 83, { x0: -500, x1: 2500, n: 46 }), pl = platsch(b, 84, { n: 20 }), pl2 = platsch(b, 84, { n: 20 });
      return { zeichne(t) {
        ort.zeichne(t); gl.zeichne(t);
        // ---- Seekönig (gespiegelt: Kopf zeigt nach links): taucht auf, stößt aufs Boot herab, schnappt zu; wendet sich dann dem Jungen zu; schnappt nach Shanks; taucht ab
        const auf = weich(t, tTa - 0.25, tTa + 0.85), ab = weich(t, tVer + 0.7, tVer + 1.9);
        const stoss1 = weich(t, tEs + 0.05, tFr) * (1 - weich(t, tFr + 0.3, tFr + 0.9)), stoss2 = weich(t, t25 + 0.05, tVer) * (1 - weich(t, tVer + 0.25, tVer + 0.8));
        const gefressen = t > tFr + 0.06;
        mon.zustand.auftauchen = Math.max(0.02, auf * (1 - 0.97 * ab) * (1 - 0.1 * stoss1));
        mon.zustand.maul = t < tFr ? weich(t, tTa + 0.5, tEs + 0.2) : t < tFr + 0.5 ? 1 - weich(t, tFr, tFr + 0.08) : t < tVer ? weich(t, t24 - 0.2, t24 + 0.4) : 1 - weich(t, tVer, tVer + 0.07);
        mon.zustand.welle = t * 2; mon.zustand.blick = 0; mon.zustand.gischt = auf * (1 - ab);
        mon.aktualisiere();
        mon.wurzel.scale.x = -Math.abs(mon.wurzel.scale.x); mon.wurzel.position.set(MX, WM + 10, 0); mon.wurzel.rotation.z = 0.52 * stoss1 + 0.78 * stoss2 + 0.03 * Math.sin(t * 1.7);
        // ---- Boot mit Higuma: schaukelt, kippt, als das Ungeheuer daneben auftaucht; Higuma schreit; weg
        const wip = Math.sin(t * 1.3) * 7, kipp = weich(t, tTa - 0.15, tTa + 0.5);
        boot.wurzel.visible = !gefressen; boot.zustand.t = t; boot.zustand.wiegen = t * 1.2; boot.zustand.rudern = 1.2; boot.zustand.wasser = 0;
        boot.wurzel.position.set(bx - 40 * kipp, by + wip + 30 * kipp * Math.abs(Math.sin(t * 6)), 0); boot.wurzel.rotation.z = 0.02 * Math.sin(t * 1.3) + 0.2 * kipp + 0.05 * kipp * Math.sin(t * 9); boot.aktualisiere();
        zeig([hig], !gefressen); ruhe(hig, t, { seed: 4, x: bx + 120 - 40 * kipp, y: by - 70 + wip + 40 * kipp }); hig.wurzel.rotation.z = 0.16 * kipp;
        gefuehl(hig, t > tTa - 0.1 ? 'schreck' : 'lachen'); if (kipp > 0.2) fuchteln(hig, t, kipp, { tempo: 14, hoch: 1.4 });
        schauZu(hig, t > tTa - 0.1 ? [MX - 300, 1500] : kopfPunkt(kind), 0.8); fertig(hig);
        pl.zeichne(t, tFr + 0.04, [bx, WM], 2.4, 1.1, 1.3);
        // ---- Shanks: taucht links auf, schwimmt zum Jungen, nimmt ihn in den rechten Arm, streckt den linken dem Maul entgegen; danach fehlt der linke Arm
        const da = t >= tSh - 0.25, sx = mische(-260, SX1, weich(t, tSh - 0.25, tSt + 0.1)), sy = WM - ST - (da ? 0 : 500) + 9 * Math.sin(t * 2.2);
        zeig([shanks], da);
        shanks.zustand.einarm = t > tVer + 0.05 ? 1 : 0;
        ruhe(shanks, t, { seed: 6, x: sx, y: sy }); gefuehl(shanks, t > tVer + 0.3 ? 'ernst' : 'wut');
        const gehalten = weich(t, tSt - 0.1, tSt + 0.25);
        const kx = mische(KX, sx - 150, gehalten), ky = WM - KT + 8 * Math.sin(t * 2.6) + 60 * gehalten;
        ruhe(kind, t, { seed: 3, x: kx, y: ky }); kind.wurzel.rotation.z = 0.3 * gehalten; gefuehl(kind, 'schreck');
        if (gehalten < 0.5) fuchteln(kind, t, 1 - gehalten * 2, { tempo: 15, hoch: 1.3 });
        else { greifen(kind, 'L', punktWelt(shanks, 'brust', [-60, 60]), 1, { hand: 'faust' }); kind.zustand.arm.L = 'vor'; }
        schauZu(kind, t < t24 ? [MX - 400, 1300] : kopfPunkt(shanks), 0.6);
        if (gehalten > 0) { greifen(shanks, 'R', [kx - 70, ky + 250], gehalten, { hand: 'offen' }); }
        if (t >= tSt && t < tVer + 0.05) { greifen(shanks, 'L', [sx + 250, sy + 640 + 40 * Math.sin(t * 3)], weich(t, tSt, tSt + 0.35), { hand: 'offen' }); shanks.zustand.arm.L = 'vor'; }
        schauZu(shanks, [MX - 500, 1500], 0.7);
        fertig(shanks); fertig(kind);
        pl2.zeichne(t, tVer + 0.02, [sx + 230, WM], 2.0, 1.0, 1.2);
        const aermel = punktWelt(shanks, 'brust', [150, 20]);
        kam(b, t, [
          { t: -1, x: KX + 150, y: 500, zoom: 1.45, ruhig: true, g: 1 },                                             // der Junge strampelt im Wasser, hinten das Boot
          { t: tTa - 0.3, x: 1225, y: 1060, zoom: 0.72, ruhig: true, g: 1 },                                         // W: das Seeungeheuer steigt neben dem Boot auf
          { t: tEs - 0.05, x: 1260, y: 760, zoom: 1.0, ruhig: true, g: 1 },                                          // das Maul stößt herab, schnappt zu
          { t: t24 - 0.12, x: 700, y: 740, zoom: 0.8, ruhig: true, g: 1 },                                           // der Junge allein vor dem Ungeheuer, Shanks schwimmt heran
          { t: tSt + 0.3, auf: [shanks, kind], zoom: 1.2, bisHuefte: true },                                          // Shanks hält ihn, Arm ausgestreckt
          { t: t25 - 0.05, x: 950, y: 800, zoom: 0.8, ruhig: true, g: 1 },                                           // das Maul schnappt nach dem Arm, Gischt
          { t: tVer + 0.5, punch: shanks, zoom: 1.75, tiefer: 0.3 },                                                  // sein Blick, das Ungeheuer taucht ab
          { t: tLi - 0.1, punch: aermel, zoom: 2.3 },                                                                 // PI: leerer nasser linker Ärmel
        ]);
        autoUt(b, [shanks, kind]);
      } };
    } },

  // ================================================================================================================ B06 (Sätze 26–27)
  // Beide bis zur Brust im Wasser: der Junge heult an Shanks' Brust, Shanks lacht · Blick auf den leeren Ärmel · Rückblick: Bier über dem Hut · der Junge versteht
  { id: 'B06', von: 26, bis: 27, ut: 'auto', stark: ['heulst', 'lacht', 'Stark', 'Bier'], ein: { art: 'zoomPunkt' },
    baue(b) {
      const t26 = satz(26).start, tL = wort(26, 'lacht'), tHa = wort(26, 'Hauptsache'), t27 = satz(27).start, tSt = wort(27, 'Stark'), tBi = wort(27, 'Bier');
      const ort = legeOrt(b, baueMeer, { zeit: 'tag' });
      const SX = 640;
      const kind = kindF(b, SX - 150, WM - KT + 60);
      const shanks = figur(b, erstelleShanks, { x: SX, y: WM - ST, massstab: MS, ebene: 62, name: 'shanks', einarm: true });
      const gl = wasserGlanz(b, 83, { x0: -400, x1: 1700 }), tr = traenenTropfen(b, kind);
      // Rückblick (0,8 s): Shanks in der Kneipe, die Flasche kippt über seinem Hut, er lacht – eigenes Bild weit neben dem Meer
      const RX = 7000, RY = 400;
      const rg = gruppe(b, 20); rg.add(form(b.stil, [[RX - 1500, RY - 900], [RX + 1500, RY - 900], [RX + 1500, RY + 2200], [RX - 1500, RY + 2200]], 0xcfa66e, { kontur: 0 }));
      rg.add(form(b.stil, [[RX - 1500, RY - 900], [RX + 1500, RY - 900], [RX + 1500, RY + 40], [RX - 1500, RY + 40]], 0x9a6c40, { kontur: 0.5, ordnung: 1 }));
      for (let i = 0; i < 7; i++) rg.add(form(b.stil, [[RX - 1500 + i * 430, RY + 40], [RX - 1492 + i * 430, RY + 40], [RX - 1492 + i * 430, RY + 2200], [RX - 1500 + i * 430, RY + 2200]], 0xb48a54, { kontur: 0, ordnung: 2 }));
      const sR = figur(b, erstelleShanks, { x: RX, y: RY, massstab: 0.5, ebene: 62, name: 'sR' });
      const flR = ding(b, erstelleBierkrug, { massstab: 0.27, ebene: 64, flasche: 1 }), stR = flaeche(b.stil, [[-8, 0], [8, 0], [6, -1], [-6, -1]], 0xe8b840); const sgR = gruppe(b, 63); sgR.add(stR);
      const trR = tropfen(b, 63, { n: 8 });
      const tRueck = tBi - 0.1, tR1 = tRueck + 0.9;
      return { zeichne(t) {
        ort.zeichne(t); gl.zeichne(t);
        const rueck = t >= tRueck && t < tR1;
        rg.visible = rueck; zeig([sR], rueck); flR.halter.visible = rueck; sgR.visible = rueck;
        if (rueck) {
          ruhe(sR, t, { seed: 6, x: RX, y: RY }); gefuehl(sR, 'lachen'); sR.knochen.kopf.rotation.z += -0.08; fertig(sR);
          const ho = punktWelt(sR, 'kopf', [0, masse(sR).kopfH * 1.0]), fp = [ho[0] - 60, ho[1] + 240];
          flR.halter.position.set(fp[0], fp[1], 0); flR.halter.rotation.z = Math.PI - 0.5;
          sgR.position.set(fp[0] + 38, fp[1] - 62, 0); stR.scale.set(1 + 0.25 * Math.sin(t * 30), Math.max(10, fp[1] - 62 - ho[1] + 8), 1);
          trR.zeichne(t, true, [ho[0], ho[1] - 80], { breite: 300, takt: 0.45, fall: 260 });
        } else trR.zeichne(t, false, [0, 0]);
        // ---- Shanks (linker Arm fehlt) hält den Jungen im rechten Arm, lacht; der Junge klammert sich fest und heult
        const sy = WM - ST + 8 * Math.sin(t * 2.1);
        ruhe(shanks, t, { seed: 6, x: SX, y: sy }); gefuehl(shanks, t < tL - 0.15 ? 'laecheln' : t < t27 ? 'lachen' : 'laecheln');
        mitGewicht(shanks, huegel(t, tL - 0.15, tL + 1.3, 0.3), () => { shanks.knochen.kopf.rotation.z += -0.12; });
        const kx = SX - 150, ky = sy + ST - KT + 60;
        const still = weich(t, tSt - 0.3, tSt + 0.4);
        ruhe(kind, t, { seed: 3, x: kx, y: ky }); kind.wurzel.rotation.z = 0.28;
        weinen(kind, t, 1 - 0.85 * still); if (still > 0.6) gefuehl(kind, t > tR1 ? 'ernst' : 'traurig');
        greifen(kind, 'L', punktWelt(shanks, 'brust', [-70, 40]), 1, { hand: 'faust' }); kind.zustand.arm.L = 'vor';
        greifen(shanks, 'R', [kx - 70, ky + 250], 1, { hand: 'offen' });
        const aermel = punktWelt(shanks, 'brust', [150, 20]);
        schauZu(shanks, kopfPunkt(kind), 0.8); schauZu(kind, t >= t27 - 0.1 ? aermel : kopfPunkt(shanks), 0.8);
        fertig(shanks); fertig(kind);
        tr.zeichne(t, rueck ? 0 : 1 - still);
        kam(b, t, [
          { t: -1, auf: [kind, shanks], zoom: 1.25, bisHuefte: true },                                                // beide im Wasser, er heult
          { t: tL - 0.1, punch: shanks, zoom: 1.8, tiefer: 0.3 },                                                     // er lacht
          { t: tHa - 0.1, punch: kind, zoom: 2.2, tiefer: 0.3 },                                                      // Tränen
          { t: t27 - 0.1, punch: aermel, zoom: 2.2 },                                                                 // der leere Ärmel als Blickziel
          { t: tSt - 0.15, auf: [kind, shanks], zoom: 1.35, bisHuefte: true },
          { t: tRueck, x: RX + 10, y: RY + 640, zoom: 1.9, ruhig: true, g: 1 },                                           // Rückblick: Bier über dem Hut
          { t: tR1, punch: kind, zoom: 2.1, tiefer: 0.3 },                                                            // er versteht
        ]);
        autoUt(b, rueck ? [sR] : [kind, shanks]);
      } };
    } },

  // ================================================================================================================ B07 (Sätze 28–30)
  // Steg am Morgen: Shanks (ein Arm) nimmt den Hut vom eigenen Kopf und setzt ihn dem Jungen auf (hutHand) · „Pass gut darauf auf“ · „Ich werde der Piratenkönig!“
  { id: 'B07', von: 28, bis: 30, ut: 'auto', stark: ['Strohhut', 'Pass', 'Piratenkönig'], ein: { art: 'schub', richtung: 'links' },
    baue(b) {
      const t28 = satz(28).start, tGi = wort(28, 'gibt'), tH = wort(28, 'Strohhut'), t29 = satz(29).start, tPass = wort(29, 'Pass'), tBr = wort(29, 'Bring'), tGr = wort(29, 'großer'), t30 = satz(30).start, tIch = wort(30, 'werde') - 0.3, tPk = wort(30, 'Piratenkönig');
      const ort = legeOrt(b, baueHafen, { zeit: 'morgen' }), BO = ort.boden, HS = ort.anker.hut_stelle ?? [1210, 400];
      const SX = HS[0] - 150, KX = HS[0] + 130;
      const shanks = figur(b, erstelleShanks, { x: SX, y: BO - 10, massstab: MS, ebene: 62, name: 'shanks', einarm: true });
      const kind = kindF(b, KX, BO - 20, { verband: false });
      const hh = hutHand(b, shanks, kind, { seite: 'R', variante: 'normal' });
      const tr = traenenTropfen(b, kind);
      const tAb = tGi - 0.35, tCut = tH - 0.55, tSitzt = tH + 0.2, SXN = KX - 185;                                             // Hand am Hut · Schnitt aufs Kind · Hut sitzt
      return { zeichne(t) {
        ort.zeichne(t);
        const hatHut = t < tAb, inHand = t >= tAb && t < tCut, setzt = t >= tCut && t < t29 - 0.05, traegt = t >= t29 - 0.05;
        if (t < tCut - 0.02) gehen(shanks, t, { x0: SX, x1: SXN, t0: tAb + 0.05, t1: tCut - 0.05, seed: 6, dreh: 0.4 }); else ruhe(shanks, t, { seed: 6, x: SXN, y: BO - 10 });
        gefuehl(shanks, 'laecheln');
        ruhe(kind, t, { seed: 3, x: KX, y: BO - 20 });
        shanks.zustand.hut = hatHut ? 1 : 0; shanks.zustand.hutHand = inHand ? 1 : 0; kind.zustand.hut = traegt ? 1 : 0;
        const kopfS = punktWelt(shanks, 'kopf', [0, masse(shanks).kopfH * 1.05]), kopfK = punktWelt(kind, 'kopf', [0, masse(kind).kopfH * 0.9]);
        hh.hut.halter.visible = setzt;
        if (t < tCut) {
          // rechte Hand greift an den eigenen Hut, nimmt ihn ab, hält ihn dem Jungen hin
          const hoch = weich(t, t28 + 0.1, tAb), hin = weich(t, tAb + 0.05, tCut);
          const ziel = [mische(kopfS[0] - 10, SX + 190, hin), mische(kopfS[1] + 20, kopfK[1] + 330, hin)];
          greifen(shanks, 'R', ziel, hoch, { handWinkel: Math.PI * (1 - 0.15 * hin) }); shanks.zustand.arm.R = 'vor';
          gefuehl(kind, 'traurig'); schauZu(kind, kopfPunkt(shanks), 0.8);
        } else if (setzt) {
          const k = mische(0.3, 1, weich(t, tCut, tSitzt)); hh.zeichne(k);
          gefuehl(kind, k > 0.9 ? 'traurig' : 'schreck');
        } else {
          // Gespräch: Shanks tippt auf die Krempe, spricht; der Junge weint unter dem Hut, schiebt ihn hoch, ruft seinen Schwur mit beiden Fäusten oben
          sprechen(shanks, t, zitat(29).woerter, { geste: false, seed: 6 });
          const kp = kopfPunkt(kind), klopf = huegel(t, tPass + 0.2, tPass + 1.2, 0.25);
          if (klopf > 0.01) { greifen(shanks, 'R', [kp[0] - 40, kp[1] + 150], klopf, { hand: 'offen' }); shanks.zustand.arm.R = 'vor'; }
          const sch = weich(t, t30 - 0.2, t30 + 0.15), fs = weich(t, tPk - 0.3, tPk);
          gefuehl(kind, t < t30 - 0.2 ? 'traurig' : fs > 0.3 ? 'grinsen' : 'wut');
          if (t >= t30) sprechen(kind, t, zitat(30).woerter, { geste: false, seed: 3 });
          if (sch > 0 && fs < 0.5) { greifen(kind, 'R', punktWelt(kind, 'kopf', [-60, masse(kind).kopfH * 0.8]), sch * (1 - fs * 2), { hand: 'offen' }); kind.zustand.arm.R = 'vor'; }
          if (fs > 0) { greifen(kind, 'L', punktWelt(kind, 'oberarm_L', [50, 250]), fs, { hand: 'faust' }); greifen(kind, 'R', punktWelt(kind, 'oberarm_R', [-50, 250]), fs, { hand: 'faust' }); kind.zustand.arm.L = 'vor'; kind.zustand.arm.R = 'vor'; }
          if (fs < 0.5) weinen(kind, t, 0.7 * (1 - sch * 0.5));
        }
        schauZu(shanks, kopfPunkt(kind), 0.8); if (traegt) schauZu(kind, kopfPunkt(shanks), 0.6);
        fertig(shanks); fertig(kind);
        tr.zeichne(t, traegt && t < tPk - 0.3 ? 0.8 : setzt ? 0.5 : 0);
        const kp2 = kopfPunkt(kind);
        kam(b, t, [
          { t: -1, auf: [shanks, kind], zoom: 1.2 },                                                                  // beide ganz: er nimmt den Hut ab
          { t: tCut, punch: [kp2[0] - 30, kp2[1] + 40], zoom: 1.9 },                                                  // PI: die Hand setzt ihm den Hut auf
          { t: t29 - 0.05, auf: [shanks, kind], zoom: 1.08, bisHuefte: true },                                         // „Pass gut darauf auf“
          { t: tPass + 0.25, punch: [kp2[0] - 20, kp2[1] + 60], zoom: 2.0 },                                          // PI: Hand auf der Krempe
          { t: tBr - 0.1, punch: shanks, zoom: 1.75, tiefer: 0.3 },                                                   // Shanks spricht
          { t: tGr - 0.1, punch: [kp2[0] + 130, kp2[1] - 60], zoom: 2.0 },                                             // der Junge unter dem Hut, Tränen
          { t: t30 - 0.25, auf: [shanks, kind], zoom: 1.08, bisHuefte: true },                                        // er schiebt die Krempe hoch
          { t: tIch - 0.15, punch: [kp2[0] + 130, kp2[1] - 70], zoom: 1.9 },                                           // „Ich werde …
          { t: tPk - 0.35, auf: [shanks, kind], zoom: 1.15 },                                                         // … der Piratenkönig!“ beide ganz, Fäuste oben
        ]);
        autoUt(b, [shanks, kind]);
      } };
    } },

  // ================================================================================================================ B08 (Satz 31)
  // Strand am Morgen: der Junge groß vorn, Hände an der Krempe, hinter ihm legt die Red Force ab · weit: er bleibt klein am Strand zurück, das Schiff wird kleiner
  { id: 'B08', von: 31, bis: 31, ut: 'auto', stark: ['segelt', 'Strand'], ein: { art: 'iris', punkt: [540, 1100] },
    baue(b) {
      const t31 = satz(31).start, tSeg = wort(31, 'segelt'), tUnd = wort(31, 'Und'), tStr = wort(31, 'Strand');
      const ort = legeOrt(b, baueHafen, { zeit: 'morgen', schiff: true, brandung: false }), BO = ort.boden;
      const KX = 610, KY = BO - 60;
      const kind = kindF(b, KX, KY, { hut: true });
      const tr = traenenTropfen(b, kind);
      const schiffG = ort.schichten.find((s) => s.ebene === 29)?.gruppe;
      const tFahrt0 = tSeg - 0.2;
      return { zeichne(t) {
        ort.zeichne(t);
        // Red Force fährt weg: wird kleiner und rückt Richtung Horizont (um den Heck-Mittelpunkt skaliert)
        if (schiffG) { const u = weich(t, tFahrt0, tFahrt0 + 3.2), sc = 1 - 0.7 * u; schiffG.scale.set(sc, sc, 1); schiffG.position.set(1050 * (1 - sc) + 360 * u, 500 * (1 - sc) + 70 * u, 0); }
        ruhe(kind, t, { seed: 3, x: KX, y: KY }); kind.zustand.hut = 1;
        pose(kind, 1, 'huthalten'); gefuehl(kind, t < tStr ? 'traurig' : 'trotzig');
        if (t < tUnd) weinen(kind, t, 0.5);
        fertig(kind);
        tr.zeichne(t, t < tUnd ? 0.7 : 0.2);
        const kp = kopfPunkt(kind);
        kam(b, t, [
          { t: t31 - 1, punch: [kp[0] + 40, kp[1] - 110], zoom: 2.0, ruhig: true },                                // der Junge groß, Hände an der Krempe; hinter ihm das Schiff
          { t: tSeg + 0.75, x: 900, y: 930, zoom: 0.62, fahrt: [60, 0], ruhig: true },                              // das Schiff legt ab
          { t: tUnd - 0.1, x: 820, y: 880, zoom: 0.75, fahrt: [150, 0], ruhig: true },                              // W: er bleibt am Strand zurück, das Schiff wird klein
        ]);
        autoUt(b, [kind]);
      } };
    } },
];
