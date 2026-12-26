// sz_C04.js – Szene C04 (Sätze 36–38): Sabo flieht allein aufs Meer. Ein Schiff der Weltadligen schießt sein Boot in Stücke. Ace hält Sabos Brief.
// BAUPLAN Abschnitt 5, Zeile C04. Ort 1: meer.js (Tag, Stadt am Horizont). Ort 2 (ab „tot“): Klippe am Berg Corvo aus klippeAce (hilf_ace_faeden.js).
// Einstellungen (jede an einem Wort):  HT Boot · W allein auf dem Meer · PI Flagge · PI Sabo schaut zurück · W Schiff, Kanonenblitz · HT Wassersäule · PI Ace mit Brief
// Regeln: kein Körper im Wasser, kein Treffer im Bild (die weiße Gischt deckt das Boot schon im ersten Bild), alle Münder zu (Erzähler).
import { Object3D } from 'three';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleSaboBoot, erstelleAdelsschiff } from '/flach2d/schiffe_plus.js';
import { erstelleBrief } from '/flach2d/dinge_ace_plus.js';
import { baue as baueMeer } from '../orte/meer.js';
import { satz, wort, weich, huegel, klemme, mische, zufall, easeAus } from '../motor/zeit.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse, chaikin } from '../flach2d/form2d.js';
import { ruhe, schauZu, gefuehl, fertig, armZu, halten, masse, mitGewicht, handPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt } from './hilf_plus.js';
import { einstellungen, kam, zeigeOrt, zeig, fange, stelle, ohneBlessuren } from './hilf_ace.js';
import { klippeAce } from './hilf_ace_faeden.js';
import { ding } from './hilf_faeden.js';

const WASSER_HELL = 0xeef8fc, WASSER_SCH = 0xa9d0e6, WASSER_LINIE = 0x3c82b8;

/**
 * Wassersäule aus der Ferne (nur für C04): schießt hoch, steht kurz, fällt als Regen zurück. Dazu Ringe auf dem Wasser, ein paar Planken
 * und ein schwarzer Fetzen der Flagge, der herabsinkt und treibt. Kein Körper. u = Sekunden seit dem Einschlag.
 */
function wasserSaeule(b, ebene, { hoehe = 560, breite = 120 } = {}) {
  const g = gruppe(b, ebene), st = b.stil, H = hoehe, B = breite;
  // Stamm: unten breit, oben schmaler, wellige Flanken. Wird in y gestreckt (0…1).
  const stamm = new Object3D();
  const li = [], re = [];
  for (let i = 0; i <= 10; i++) { const q = i / 10, w = B * (1 - 0.42 * q) + 10 * Math.sin(i * 1.9); li.push([-w + 8 * Math.sin(i * 1.3), q * H]); re.push([w + 8 * Math.sin(i * 1.7 + 1), q * H]); }
  stamm.add(form(st, chaikin([...li, ...re.reverse()], 1), WASSER_HELL, { konturFarbe: WASSER_LINIE, kontur: 0.8, ordnung: 2 }));
  stamm.add(flaeche(st, chaikin([[B * 0.2, 0], [B * 0.86, 0], [B * 0.5, H * 0.5], [B * 0.45, H * 0.96], [B * 0.22, H * 0.96], [B * 0.16, H * 0.5]], 2), WASSER_SCH, { ordnung: 3 }));   // Schattenseite rechts (Licht von links oben)
  for (const [x, w] of [[-B * 0.5, 7], [-B * 0.12, 5], [B * 0.05, 6]]) stamm.add(flaeche(st, [[x, H * 0.06], [x + w, H * 0.06], [x * 0.62 + w, H * 0.9], [x * 0.62, H * 0.9]], WASSER_SCH, { ordnung: 4 }));   // Fließlinien
  g.add(stamm);
  // Krone: Schaumballen am Kopf der Säule
  const krone = [[-0.62, 0.0, 62], [0.0, 0.1, 78], [0.6, -0.02, 58], [-0.3, 0.16, 50], [0.34, 0.15, 46]].map(([x, y, r], i) => { const o = form(st, ellipse(0, 0, r, r * 0.8, 0, 16), WASSER_HELL, { konturFarbe: WASSER_LINIE, kontur: 0.8, ordnung: 6 + i }); g.add(o); return { o, x, y }; });
  // Fuß: Gischt am Wasser
  const fuss = [[-1.25, 44], [-0.6, 60], [0, 70], [0.62, 58], [1.3, 42]].map(([x, r], i) => { const o = form(st, ellipse(0, 0, r * 1.5, r * 0.62, 0, 16), WASSER_HELL, { konturFarbe: WASSER_LINIE, kontur: 0.8, ordnung: 12 + i }); g.add(o); return { o, x }; });
  // Tropfen, Regen, Ringe
  const tropfen = Array.from({ length: 18 }, (_, i) => { const o = form(st, ellipse(0, 0, 8, 12, 0, 10), WASSER_HELL, { konturFarbe: WASSER_LINIE, kontur: 0.5, ordnung: 20 + i * 0.01 }); g.add(o); return o; });
  const regen = Array.from({ length: 16 }, (_, i) => { const o = flaeche(st, [[-2.5, 0], [2.5, 0], [2.5, 34], [-2.5, 34]], WASSER_HELL, { ordnung: 21 }); g.add(o); return o; });
  const ringe = [0, 1, 2].map((i) => { const o = form(st, ellipse(0, 0, 100, 13, 0, 24), 0x8ec4e2, { konturFarbe: WASSER_HELL, kontur: 0.9, ordnung: 0.1 * i }); g.add(o); return o; });
  // Planken (klein, fern) und der Fetzen der schwarzen Flagge
  const planken = Array.from({ length: 5 }, (_, i) => { const o = form(st, [[-24, -5], [24, -5], [22, 5], [-24, 6]], i % 2 ? 0x7a5430 : 0x5a3c1e, { kontur: 0.6, ordnung: 22 + i }); g.add(o); return o; });
  const fetzen = form(st, chaikin([[-34, -18], [-6, -22], [30, -14], [36, 6], [14, 2], [8, 20], [-12, 14], [-30, 20], [-24, 2]], 1), 0x1a181e, { kontur: 0.6, ordnung: 30 }); g.add(fetzen);
  return { gruppe: g,
    zeichne(t, t0, [x, y], an = true) {
      const u = t - t0; g.visible = an && u > 0; if (!g.visible) return;
      g.position.set(x, y, 0);
      const hoch = easeAus(u / 0.3), fall = weich(u, 0.75, 1.45), h = Math.max(0.02, hoch * (1 - 0.94 * fall)), wob = 1 + 0.035 * Math.sin(u * 23);
      stamm.visible = fall < 0.985; stamm.scale.set((1 + 0.5 * fall) * (0.75 + 0.25 * hoch) * wob, h, 1);
      for (const k of krone) { k.o.visible = fall < 0.9; k.o.position.set(k.x * B * (0.9 + 0.8 * fall) + 5 * Math.sin(u * 9 + k.x * 4), (1 + k.y) * H * h + 6 * Math.sin(u * 11 + k.x * 7), 0); k.o.scale.setScalar((0.5 + 0.5 * hoch) * (1 - 0.5 * fall)); }
      const breit = 0.7 + 0.5 * hoch + 0.9 * fall - 0.9 * weich(u, 1.4, 2.3);
      for (const f of fuss) { f.o.visible = breit > 0.25; f.o.position.set(f.x * B * breit, 8 + 5 * Math.sin(u * 7 + f.x * 3), 0); f.o.scale.set(Math.max(0.3, breit), (0.6 + 0.4 * hoch) * (1 - 0.6 * weich(u, 1.3, 2.2)), 1); }
      tropfen.forEach((o, i) => {                                                       // fliegen aus dem Kopf der Säule und fallen ins Wasser
        const a = (zufall(41, i) - 0.5) * 1.9, v = 560 + 420 * zufall(42, i), tu = u - 0.1 - 0.25 * zufall(43, i), px = Math.sin(a) * v * tu * 0.75, py = H * 0.55 + Math.cos(a) * v * tu - 900 * tu * tu;
        o.visible = tu > 0 && py > 4; o.position.set(px, py, 0); o.rotation.z = -a * (1 - tu) ; o.scale.setScalar(0.7 + 0.9 * zufall(44, i));
      });
      const rk = huegel(u, 0.7, 2.4, 0.5);                                               // Regen aus der zerfallenden Säule
      regen.forEach((o, i) => { const ph = (u * (1.5 + 0.6 * zufall(51, i)) + zufall(52, i)) % 1, px = (zufall(53, i) - 0.5) * B * 3.4; o.visible = rk > 0.05; o.position.set(px - 26 * ph, H * (0.72 - 0.7 * ph) * (0.5 + 0.5 * rk) + 10, 0); o.scale.set(1, 0.4 + rk, 1); });
      ringe.forEach((o, i) => { const ru = u - 0.25 - i * 0.5, r = ru / 1.8; o.visible = ru > 0 && r < 1; o.position.set(0, -6 - 14 * i, 0); o.scale.set(0.9 + 2.6 * r + 0.3 * i, (1 + 0.5 * i) * (1 - 0.55 * r), 1); });
      planken.forEach((o, i) => {
        const a = (zufall(61, i) - 0.5) * 1.5, v = 430 + 240 * zufall(62, i), tu = u - 0.05, px = Math.sin(a) * v * tu * 0.9, py = H * 0.2 + Math.cos(a) * v * tu - 620 * tu * tu;
        o.visible = tu > 0 && py > -6; o.position.set(px, py, 0); o.rotation.z = (2 + 5 * zufall(63, i)) * tu * (i % 2 ? 1 : -1) + i;
      });
      // Fetzen der Flagge: steigt mit der Säule, sinkt pendelnd, treibt dann auf dem Wasser
      const fu = klemme((u - 0.15) / 1.55), fy = u < 0.15 ? H * 0.3 : mische(H * 1.02, 4, fu * fu * (3 - 2 * fu)) + (fu < 0.2 ? H * 0.12 * Math.sin((fu / 0.2) * Math.PI) : 0);
      const treib = weich(u, 1.7, 1.9);
      fetzen.visible = u > 0.12; fetzen.position.set(B * 0.9 + 70 * fu + 46 * Math.sin(u * 3.1) * (1 - treib) + 14 * (u - 1.7) * treib, fy + 3 * Math.sin(u * 2.4) * treib, 0);
      fetzen.rotation.z = 0.5 * Math.sin(u * 3.1 + 0.8) * (1 - treib) + 0.06 * Math.sin(u * 2.2) * treib; fetzen.scale.set(1, 1 - 0.55 * treib, 1);
    } };
}

export const szene = {
  id: 'C04', von: 36, bis: 38, ut: 'auto', stark: ['Piratenflagge', 'schießt', 'tot'], ein: { art: 'vordergrund', sorte: 'segel' },
  baue(b) {
    // ---------- 1. Orte: Meer am Tag mit der Stadt am Horizont · Klippe (Welt aus dem Faden klippeAce)
    const meer = legeOrt(b, baueMeer, { zeit: 'tag', stadt: true, stadt_x: -330 }), WL = meer.anker.boot[1];
    const kf = fange(b, () => klippeAce(b, { besetzung: 'ace', kamera: false })), kl = kf.r, aceS = kl.fig.ace, [AX, AY] = kl.plaetze.ace;

    // ---------- 2. Figuren, Boote, Dinge
    const MS = 0.55, MF = 0.2;                                                            // nah (echte Größe) · fern (Totale)
    const bootN = stelle(b, erstelleSaboBoot, { x: 480, y: WL + 40, massstab: MS, ebene: 61, zustand: { wasser: 0 } });
    const saboN = figur(b, erstelleSaboKind, { x: 480, y: WL + 80, massstab: MS, ebene: 60, name: 'sabo', schatten: false, hut: true });
    const bootF = stelle(b, erstelleSaboBoot, { x: 700, y: 670, massstab: MF, ebene: 31, zustand: { wasser: 0 } });
    const saboF = figur(b, erstelleSaboKind, { x: 700, y: 660, massstab: MF, ebene: 30, name: 'sabo_fern', schatten: false, hut: true });
    const AMS = 0.4, adel = stelle(b, erstelleAdelsschiff, { x: 60, y: WL + 110, massstab: AMS, ebene: 56, zustand: { wasser: 0 } });
    const ace = ohneBlessuren(figur(b, erstelleAceKind, { x: AX, y: AY, massstab: MS, ebene: 60, name: 'ace', schatten: false }));
    const brief = ding(b, erstelleBrief, { massstab: MS, ebene: 59, variante: 'schlicht' });
    const saeule = wasserSaeule(b, 33);
    // Kanone: Mündungsblitz (klein, nie Vollbild), Kugel, Pulverrauch
    const fx = gruppe(b, 58);
    const blitz = form(b.stil, [[0, 0], [60, 30], [30, 10], [120, 0], [40, -10], [70, -40], [10, -14], [-60, -30], [-20, -4], [-90, 20], [-20, 6]], 0xffd66a, { kontur: 0.6, ordnung: 6 }); fx.add(blitz);
    const kern = form(b.stil, ellipse(0, 0, 26, 26, 0, 14), 0xfff3c4, { kontur: 0, ordnung: 7 }); fx.add(kern);
    const kugel = form(b.stil, ellipse(0, 0, 11, 11, 0, 10), 0x15121a, { kontur: 0.5, ordnung: 5 }); fx.add(kugel);
    const qualm = [0, 1, 2, 3, 4].map((i) => { const o = form(b.stil, ellipse(0, 0, 54, 42, 0, 16), i % 2 ? 0xd9d6d2 : 0xc4c0bc, { kontur: 0.7, ordnung: 1 + i * 0.1 }); fx.add(o); return o; });

    // ---------- 3. Zeiten: nur über satz() und wort()
    const t36 = satz(36).start, tMeer = wort(36, 'Meer'), tFlagge = wort(36, 'Piratenflagge');
    const tEin = wort(37, 'Ein'), tSchiff = wort(37, 'Schiff'), tSchuss = wort(37, 'schießt'), tStuecke = wort(37, 'Stücke');
    const tTot = wort(38, 'tot'), tMerk = wort(38, 'Merk'), tEnde = satz(39).start;
    const tTreffer = tStuecke - 0.1;                                                      // die Gischt beginnt 3 Bilder vor dem Schnitt

    // ---------- 4. Wege: das nahe Boot fährt langsam nach rechts, die Kamera fährt mit (die Wellen und die Stadt ziehen vorbei)
    const V = 60, bxN = (t) => 470 + V * (t - t36), byN = (t) => WL + 44 + 7 * Math.sin(t * 1.7);
    const VF = 22, FX = 1150, FY = 670;                                                    // fernes Boot: Platz beim Treffer
    const bxF = (t) => (t < tFlagge ? 640 + VF * (t - tMeer) : FX + VF * (t - tTreffer)), byF = (t) => FY + 3 * Math.sin(t * 1.7);
    const axS = (t) => 40 + 26 * (t - tSchuss);                                           // Schiff der Weltadligen schiebt sich langsam vor
    const dauer = (a, c) => Math.max(0.01, c - a);

    // ---------- 5. Einstellungen
    const kopfH = 713 * MS / 0.55, zHT = 0.5 * 1920 / kopfH, zPI = 0.62 * 1920 / kopfH;      // Sabo mit Zylinder: rund 713 px hoch
    const P0 = bootN.punkte(), flg = P0.flagge.p, std = P0.stand.p;
    const E = einstellungen('C04', [
      [t36,      'boot',   { x: bxN(t36) + 190, y: WL + 470, zoom: zHT, fahrt: [V * dauer(t36, tMeer), 0] }],                         // HT Boot: Sabo steht vorn im Boot
      [tMeer,    'allein', { x: 640, y: 1010, zoom: 0.78, fahrt: [30, 0], weit: true }],                                              // W: klein und allein auf dem Meer (zusätzlich, sonst stünde das Boot 3,05 s)
      [tFlagge,  'flagge', { x: bxN(tFlagge) + flg[0] * MS + 50, y: WL + 44 + flg[1] * MS - 40, zoom: 2.5, fahrt: [V * dauer(tFlagge, tEin), 0] }],   // PI Flagge
      [tEin,     'sabo',   { punch: saboN, zoom: zPI }],                                                                              // PI Sabo: er dreht sich um (zusätzlich, Reaktion)
      [tSchuss,  'schiff', { x: 560, y: 1000, zoom: 0.78, fahrt: [24, 0], weit: true }],                                              // W Schiff: Kanonenblitz
      [tStuecke, 'saeule', { x: FX - 10, y: FY + 330, zoom: 1.45, fahrt: [0, 30] }],                                                  // HT Wassersäule
      [tTot,     'ace',    { x: AX - 40, y: AY + 330, zoom: 1.8 }],                                                                   // PI Ace: Gesicht, in der Hand der Brief
    ], tEnde);

    // Aces rechter Arm (im Bild links) hält den Brief seitlich vor sich: Hand außen neben dem Körper, Ellbogen zeigt nach unten
    const briefArm = (aus, hoch, hw) => {
      const M = masse(ace), s = ace.punkte().oberarm_R.p, L = M.OA + M.UA;
      armZu(ace, 'R', [s[0] - aus * L, s[1] + hoch * L], hw); ace.zustand.arm.R = 'vor';
    };
    // Sabo steht im Boot (hinter der Bordwand: die Füße sind verdeckt), wiegt mit dem Boot
    const imBoot = (sabo, boot, ms, t, seed) => {
      const P = boot.punkte().stand, w = boot.wurzel.position, x = w.x + (P.p[0] - 100) * ms, y = w.y + (P.p[1] - 150) * ms;
      ruhe(sabo, t, { seed, x, y, staerke: 0.6 }); sabo.wurzel.rotation.z = P.a;
      sabo.zustand.wind = 0.5 + 0.3 * Math.sin(t * 2.1 + seed);
    };
    const setzeBoot = (boot, x, y, t) => { boot.wurzel.position.set(x, y, 0); Object.assign(boot.zustand, { wiegen: t * 1.7, wind: t * 2, flagge: t * 3.2 }); boot.aktualisiere(); };

    return { zeichne(t) {
      const e = E.bei(t), klippe = e.name === 'ace', nah = E.ist(t, 'boot', 'flagge', 'sabo'), fern = !klippe && !nah, getroffen = t >= tTreffer;
      // ---------- Orte
      zeigeOrt(meer, !klippe); kf.zeige(klippe);
      if (klippe) { kl.zeichne(t, { faust: 0 }); zeig(aceS, false); } else meer.zeichne(t);

      // ---------- Sabo im Boot: nah (HT, PI) oder fern (Totalen)
      bootN.wurzel.visible = nah; zeig(saboN, nah);
      setzeBoot(bootN, bxN(t), byN(t), t); imBoot(saboN, bootN, MS, t, 5);
      const zurueck = weich(t, tEin + 0.1, tEin + 0.45), schreck = weich(t, tSchiff + 0.25, tSchiff + 0.45);
      gefuehl(saboN, schreck > 0.5 ? 'schreck' : 'ernst');
      schauZu(saboN, zurueck > 0 ? [bxN(t) - 900, WL + 620] : [bxN(t) + 1200, WL + 480], zurueck > 0 ? zurueck : 0.7);
      bootF.wurzel.visible = fern && !getroffen; zeig(saboF, fern && !getroffen);
      setzeBoot(bootF, bxF(t), byF(t), t); imBoot(saboF, bootF, MF, t, 8);
      gefuehl(saboF, 'ernst');

      // ---------- Schiff der Weltadligen, Kanone
      adel.wurzel.visible = !klippe && t >= tSchuss;
      const ax = axS(t), ay = WL + 110 + 5 * Math.sin(t * 1.3);
      adel.wurzel.position.set(ax, ay, 0); Object.assign(adel.zustand, { wiegen: t * 1.3, wind: t * 2, flagge: t * 3 }); adel.aktualisiere();
      const mxy = [ax + 1370 * AMS, ay + 800 * AMS], us = t - tSchuss;
      fx.visible = !klippe && us >= 0;
      const bl = huegel(t, tSchuss, tSchuss + 0.24, 0.07);
      blitz.visible = kern.visible = bl > 0.02; blitz.position.set(mxy[0] + 30, mxy[1], 0); blitz.scale.setScalar(0.5 + 1.5 * bl); blitz.rotation.z = us * 30; kern.position.set(mxy[0] + 14, mxy[1], 0); kern.scale.setScalar(0.5 + 0.8 * bl);
      const ku = klemme((t - (tSchuss + 0.06)) / dauer(tSchuss + 0.06, tTreffer)), zx = bxF(tTreffer), zy = FY + 30;
      kugel.visible = ku > 0 && ku < 1; kugel.position.set(mische(mxy[0] + 40, zx, ku), mische(mxy[1], zy, ku) + 150 * Math.sin(Math.PI * ku), 0); kugel.scale.setScalar(1 - 0.45 * ku);
      qualm.forEach((o, i) => { const qu = us - 0.05 - i * 0.07; o.visible = qu > 0; o.position.set(mxy[0] + 50 + (60 + 34 * i) * easeAus(qu / 1.2) - 40 * qu, mxy[1] + 14 * i + 60 * qu + 8 * Math.sin(us * 3 + i), 0); o.scale.setScalar(0.45 + 0.55 * easeAus(qu / 0.5) + 0.25 * qu); });

      // ---------- Wassersäule (kein Körper, kein Boot mehr)
      saeule.zeichne(t, tTreffer, [bxF(tTreffer) + 20, FY - 22], !klippe);

      // ---------- Ace an der Klippe: sieht auf den Brief, bei „Merk“ sinkt die Hand, er hebt den Kopf
      zeig(ace, klippe); brief.halter.visible = klippe;
      ruhe(ace, t, { seed: 6, x: AX, y: AY, staerke: 0.6 });
      const senk = weich(t, tMerk - 0.05, tMerk + 0.4);
      briefArm(0.5, -0.36, -1.0);
      mitGewicht(ace, senk, () => briefArm(0.36, -0.7, -0.5));
      gefuehl(ace, 'traurig'); ace.zustand.mund = 'ernst'; ace.zustand.traenen = 0.35 + 0.25 * senk;                    // Mund bleibt zu (Erzähler)
      ace.zustand.hand.L = senk > 0.5 ? 'faust' : 'locker';
      const hp = handPunkt(ace, 'R'); schauZu(ace, [hp[0], hp[1] + 40], 0.95 * (1 - senk));                              // Blick auf den Brief, dann geradeaus
      ace.zustand.wind = 0.45 + 0.3 * Math.sin(t * 1.6) + 0.15 * Math.sin(t * 3.7);
      brief.zustand.rot = 0.05 * Math.sin(t * 5.2) + 0.03 * Math.sin(t * 13) * senk; brief.neu();                      // der Brief zittert im Wind
      halten(ace, 'R', brief.halter, { winkel: -ace.punkte().hand_R.a - ace.wurzel.rotation.z + 0.12 });

      // ---------- Kamera, Untertitel-Lage, zeichnen
      kam(b, t, E, { ort: klippe ? kl.ort : meer });
      fertig(saboN); fertig(saboF); fertig(ace);
      autoUt(b, klippe ? [ace] : nah ? [saboN] : fern && !getroffen ? [saboF] : []);
    } };
  },
};
