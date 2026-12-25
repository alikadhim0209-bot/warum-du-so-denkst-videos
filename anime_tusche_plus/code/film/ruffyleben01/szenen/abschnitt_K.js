// abschnitt_K.js – Abschnitt K (Sätze 143–149): Zwei Jahre mit Rayleigh (BAUPLAN K01–K03).
// K01 Strand → Glocke in den Ruinen → Zeitung, Zeichen am Arm, vier Zeitungsleser · K02 Rusukaina: Jahreszeiten, Elefant, Hut auf dem Felsen · K03 Willen als Rüstung, größer, Narbe, Hut auf.
// Alles hängt nur von t ab; Wörter über wort(n,'…'), nie feste Sekunden.
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleRuffy19 } from '/flach2d/figur_ruffy19_plus.js';
import { erstelleRayleigh } from '/flach2d/figur_rayleigh_plus.js';
import { erstelleZoroX } from '/flach2d/figur_zorox_plus.js';
import { erstelleNamiX } from '/flach2d/figur_namix_plus.js';
import { erstelleSanjiX } from '/flach2d/figur_sanjix_plus.js';
import { erstelleRobin } from '/flach2d/figur_robin_plus.js';
import { erstelleSeekoenig, erstelleTiger, erstelleBaer } from '/flach2d/wesen_plus.js';
import { erstelleStrohhut, erstelleZeitung } from '/flach2d/dinge_plus.js';
import { baue as baueFrauen } from '../orte/fraueninsel.js';
import { baue as baueMarine } from '../orte/marineford.js';
import { baue as baueRusu } from '../orte/rusukaina.js';
import { ellipse, strich } from '../flach2d/form2d.js';
import { satz, wort, weich, huegel, anteil, klemme, mische, ease } from '../motor/zeit.js';
import { form } from '../motor/effekte2d.js';
import { ruhe, gehen, schauZu, greifen, halten, schlag, gummiArm, gefuehl, mitGewicht, haltFuesse, liegen, hinfallen, fertig, kopfPunkt, handPunkt, punktWelt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, autoUt, setzeEbene } from './hilf_plus.js';
import { ding, zeitungsBild } from './hilf_faeden.js';
import { fallBahn, stelle } from './hilf_AB.js';
import { brocken } from './hilf_GH.js';
import { wolke } from './hilf_IJ.js';
import { aus, fange, zeigeOrt, kulisse, strichSchrift, blitze, elefant, messe, wasserStreifen } from './hilf_KLM.js';

/** Riesen-Bär als Monster (wesen_plus), Schnittstelle wie vorher der Elefant. */
function baerDing(b, ebene) {
  const s = stelle(b, erstelleBaer, { x: 0, y: 0, massstab: 0.62, ebene }), sc0 = s.wurzel.scale.x;
  return { gruppe: s.wurzel, zeichne(t, { x, y, lauf = 0, flip = true, kopf = 0, hin = 0 }) {
    s.wurzel.visible = true; s.zustand.gehen = lauf; s.zustand.schritt = 0.85; s.zustand.maul = 0.75 * (1 - hin); s.zustand.kopf = kopf; s.aktualisiere();
    s.wurzel.position.set(x, y, 0); s.wurzel.scale.set(flip ? -sc0 : sc0, sc0 * (1 - 0.3 * hin), 1);
  } };
}

export const szenen = [
  // ================================================================================================================ K01 (143–145)
  { id: 'K01', von: 143, bis: 145, ut: 'unten', stark: ['Rayleigh', 'Zeichen', 'Jahre'], ein: { art: 'vordergrund', sorte: 'welle', richtung: 'rechts' },
    baue(b) {
      const strand = legeOrt(b, baueFrauen, { teil: 'strand', zeit: 'tag' }), BS = strand.boden;
      const ruinen = legeOrt(b, baueMarine, { teil: 'ruinen' }), BR = ruinen.boden;
      const tA = satz(143).start, tRay = wort(143, 'Rayleigh'), tB = satz(144).start, tZei = wort(145, 'Zeichen'), tEnd = satz(146).start;
      const DC = 0.82, cs = tB + 0.82, tArm = cs + 3 * DC, tArmEnd = Math.max(tZei + 0.45, tArm + 1.0), tNur = tArm, tEin = tArm + 0.4;
      const ruffyS = figur(b, erstelleRuffy17x, { x: 1000, y: BS - 30, massstab: 0.42, ebene: 64, name: 'ruffyS', verband: true });
      const ray = figur(b, erstelleRayleigh, { x: -120, y: 540, massstab: 0.42, ebene: 66, name: 'ray', nass: true });
      const wasser = wasserStreifen(b, 70, { breit: 380, hoch: 160 });
      // Endfix K01: Rayleigh schwimmt wirklich (nur Kopf und Arme über dem Wasser), watet dann ans Ufer. Meer-Fleck in Meerfarbe liegt vor ihm, der Sand (Ebene 30) davor.
      const meerG = gruppe(b, 28), meerW = [], MEER = 0x44a8c8;
      { const top = []; for (let i = 0; i <= 48; i++) top.push([-260 + i * 520 / 48, 7 * Math.sin(i / 48 * Math.PI * 6)]);
        meerG.add(form(b.stil, [...top, [260, -700], [-260, -700]], MEER, { kontur: 0, ordnung: 0 }));
        for (let i = 0; i < 2; i++) { const m = form(b.stil, strich(top.slice(8 + i * 6, 34 + i * 6), 5, 4), 0xf2fbff, { kontur: 0, ordnung: 1 + i }); meerG.add(m); meerW.push(m); } }
      meerG.visible = false;
      const tSchw = wort(143, 'schwimmt'), tWat = wort(143, 'deiner') + 0.1, tLand = tRay - 0.3, tNah = tRay - 0.2;
      const mon = stelle(b, erstelleSeekoenig, { x: 1500, y: 560, massstab: 0.26, ebene: 45 });
      const ruffyR = figur(b, erstelleRuffy17x, { x: 1330, y: BR - 20, massstab: 0.42, ebene: 64, name: 'ruffyR', verband: true });
      const bl = blitze(b, 76, 6), glocke = ruinen.anker.glocke ?? [1450, 1190], staub = wolke(b, 70, 8);
      const hits = [tB + 0.2, tB + 0.45, tB + 0.7];
      const kuA = kulisse(b, 'arm'), ruffyA = figur(b, erstelleRuffy17x, { x: 540, y: 330, massstab: 0.8, ebene: 64, name: 'ruffyA', verband: true, schatten: false });
      const s3D = strichSchrift(b, 70, '3D', { h: 80, durch: true }), s2Y = strichSchrift(b, 70, '2Y', { h: 80 });
      const crew = [['zoro', erstelleZoroX, { fassung: 'nach2' }], ['nami', erstelleNamiX, { fassung: 'nach2' }], ['sanji', erstelleSanjiX, { fassung: 'nach2' }], ['robin', erstelleRobin, {}]].map(([nm, mk, o]) => {
        const k = kulisse(b, nm), f = figur(b, mk, { x: 540, y: 330, massstab: 0.78, ebene: 64, name: nm, schatten: false, ...o }), z = ding(b, erstelleZeitung, { massstab: 0.6, ebene: 63, punkt: 'griff' });
        return { k, f, z, nm };
      });
      const cT = [cs, cs + DC, cs + 2 * DC, tArmEnd];                     // Beginn der vier Crew-Schnitte (Zoro, Nami, Sanji, Robin)
      return {
        zeichne(t) {
          const ph = t < tB ? 0 : t < cs ? 1 : t < tArm ? 2 : t < tArmEnd ? 3 : 2;
          const ci = t >= cT[3] ? 3 : t >= cT[2] ? 2 : t >= cT[1] ? 1 : 0, crewAn = ph === 2;
          zeigeOrt(strand, ph === 0); zeigeOrt(ruinen, ph === 1); kuA.zeige(ph === 3);
          aus(ruffyS, ph === 0); aus(ray, ph === 0); mon.wurzel.visible = ph === 0; aus(ruffyR, ph === 1); aus(ruffyA, ph === 3);
          crew.forEach((c, i) => { c.k.zeige(crewAn && i === ci); aus(c.f, crewAn && i === ci); c.z.halter.visible = crewAn && i === ci; });
          s3D.gruppe.visible = s2Y.gruppe.visible = false; bl.gruppe.visible = false; staub.gruppe.visible = false; wasser.zeichne(t, 0, 0, 0);
          const sicht = [];
          if (ph === 0) {
            strand.zeichne(t);
            mon.zustand.auftauchen = 0.55; mon.zustand.maul = 0; mon.zustand.welle = t * 1.6; mon.zustand.blick = 0; mon.zustand.gischt = 0.6; mon.aktualisiere();
            mon.wurzel.position.set(1450, 590 + Math.sin(t * 1.4) * 10, 0); mon.wurzel.rotation.z = 1.3 + 0.05 * Math.sin(t * 1.1);
            // Schwimmen (Kopf und kraulende Arme über dem Wasser) → waten (Wasser sinkt bis zu den Knöcheln) → Schnitt: steht tropfend am Strand
            const amStrand = t >= tNah, X0 = 330, X1 = 500, X2 = 610, Y0 = -70, Y1 = -40, Y2 = 412;
            if (amStrand) ruhe(ray, t, { seed: 5, x: X2, y: BS - 10 });
            else if (t >= tLand) ruhe(ray, t, { seed: 5, x: X2, y: Y2 });
            else if (t < tWat) { const u = anteil(t, tA - 0.6, tWat); ruhe(ray, t, { seed: 5, x: mische(X0, X1, u), y: mische(Y0, Y1, u) + 9 * Math.sin(t * 5.5) }); }
            else gehen(ray, t, { x0: X1, x1: X2, y: Y1, y1: Y2, t0: tWat, t1: tLand, seed: 5 });
            setzeEbene(ray, amStrand ? 66 : 27); if (ray.schatten) ray.schatten.visible = amStrand;
            const rx = ray.wurzel.position.x, ry = ray.wurzel.position.y, q = klemme((ry - Y1) / (Y2 - Y1), 0, 1), yW = mische(478, 414, q);
            ray.zustand.wasser = 0; wasser.zeichne(t, 0, 0, 0);
            meerG.visible = !amStrand; meerG.position.set(rx, yW, 0); meerW.forEach((m, i) => { m.position.x = (i ? -1 : 1) * 14 * Math.sin(t * 3.1 + i); m.position.y = 3 * Math.sin(t * 4.3 + i * 2); });
            if (!amStrand && t < tWat + 0.25) {                                       // Kraulen: Hände kreisen abwechselnd vor und über dem Wasser
              const sw = 1 - weich(t, tWat - 0.1, tWat + 0.25);
              for (const [X, p0] of [['L', 0], ['R', Math.PI]]) { const ph = t * 5.5 + p0; greifen(ray, X, [rx + 50 + 150 * Math.cos(ph), yW + 30 + 130 * Math.sin(ph)], sw, { hand: 'offen' }); }
              ray.zustand.dreh = 0.3;
            }
            const schutt = huegel(t, tRay - 0.2, tRay + 0.25, 0.2); if (amStrand) ray.zustand.dreh = 0.4 * Math.sin((t - tRay) * 17) * schutt;
            gefuehl(ray, t < tRay - 0.2 ? 'ernst' : 'lachen');
            ruhe(ruffyS, t, { seed: 3, x: 960, y: BS - 30 }); gefuehl(ruffyS, t < tRay ? 'schreck' : 'lachen'); schauZu(ruffyS, kopfPunkt(ray), 0.9);
            kamera(b, t, [
              { t: tA - 1, x: 640, y: 560, zoom: 1.15, fahrt: [30, 0] },
              { t: tSchw - 0.15, x: 440, y: 520, zoom: 1.9 },
              { t: tWat, x: 660, y: 560, zoom: 1.15 },
              { t: tNah, punch: ray, zoom: 2.1, tiefer: 0.7 },
            ]);
            fertig(ray); fertig(ruffyS); sicht.push(ray, ruffyS); if (ray.schatten) ray.schatten.visible = amStrand;      // im Wasser kein Bodenschatten
          } else if (ph === 1) {
            ruinen.zeichne(t);
            ruhe(ruffyR, t, { seed: 4, x: 1330, y: BR - 20 }); gefuehl(ruffyR, 'lachen');
            for (const h of hits) gummiArm(ruffyR, t, { seite: 'R', ziel: [glocke[0] - 20, glocke[1] - 90], t0: h - 0.22, t1: h, halte: 0.1 });
            schauZu(ruffyR, [glocke[0], glocke[1] - 120], 0.9);
            bl.zeichne(t, tB + 0.2, [1100, 900], { breit: 760, hoch: 520, dauer: 1.2 }); staub.zeichne(t, hits[0], [glocke[0], glocke[1] - 100], { radius: 180, dauer: 0.8, hoch: 30 });
            kamera(b, t, [
              { t: tB - 1, x: 1380, y: 880, zoom: 1.6 },
              { t: tB + 0.4, punch: [glocke[0], glocke[1] - 80], zoom: 1.5 },
            ]);
            fertig(ruffyR); sicht.push(ruffyR);
          } else if (ph === 3) {
            kuA.zeichne(t);
            ruhe(ruffyA, t, { seed: 6, x: 540, y: 330 }); gefuehl(ruffyA, 'ernst');
            greifen(ruffyA, 'R', [260, 1020], 1, { hand: 'faust' }); ruffyA.zustand.arm.R = 'vor';
            schauZu(ruffyA, [420, 960], 0.8);
            fertig(ruffyA); sicht.push(ruffyA);
            const e = punktWelt(ruffyA, 'unterarm_R'), hnd = punktWelt(ruffyA, 'hand_R', [0, 0]), m = [(e[0] + hnd[0]) / 2, (e[1] + hnd[1]) / 2], rot = Math.atan2(hnd[1] - e[1], hnd[0] - e[0]) - Math.PI / 2;
            const p3 = [m[0] + Math.cos(rot + Math.PI / 2) * 40, m[1] + Math.sin(rot + Math.PI / 2) * 40], p2 = [m[0] - Math.cos(rot + Math.PI / 2) * 40, m[1] - Math.sin(rot + Math.PI / 2) * 40];
            s3D.an(p3, rot, 1, t > tNur + 0.02); s3D.durch.visible = t > tEin;
            s2Y.an(p2, rot, 1, t > tZei);
            kamera(b, t, [{ t: tArm - 0.01, x: 470, y: 980, zoom: 1.25 }, { t: tEin - 0.05, punch: m, zoom: 2.4 }, { t: tZei + 0.2, x: 470, y: 980, zoom: 1.25 }]);
          } else {
            const c = crew[ci], u = t - cT[ci];
            ruhe(c.f, t, { seed: 7 + ci, x: 540, y: 330 }); gefuehl(c.f, u < DC * 0.4 ? 'ernst' : 'lachen');
            c.k.zeichne(t);
            greifen(c.f, 'R', [330, 880 + 40 * weich(u, 0, 0.3)], 1, { hand: 'faust' }); c.f.zustand.arm.R = 'vor'; halten(c.f, 'R', c.z.halter, { winkel: 0.1 });
            c.z.zustand.rot = 0.04 * Math.sin(t * 3); c.z.neu();
            kamera(b, t, [{ t: cT[ci] - 0.01, x: 540, y: (ci === 3 ? 960 : 880 + 30 * (ci % 2)), zoom: (ci === 3 ? 1.05 : 1.2 + 0.12 * (ci % 2)), fahrt: [ci % 2 ? -30 : 30, 0] }]);
            fertig(c.f); sicht.push(c.f);
          }
          messe(b, 'K01', t, sicht); autoUt(b, sicht);
          void tEnd;
        },
      };
    } },

  // ================================================================================================================ K02 (146–147)
  { id: 'K02', von: 146, bis: 147, ut: 'auto', stark: ['Jahre', 'Monster', 'Strohhut', 'Felsen'], ein: { art: 'schub', richtung: 'rechts' },
    baue(b) {
      const t146 = satz(146).start, tIns = wort(146, 'Insel'), t147 = satz(147).start, tHut = wort(147, 'Strohhut'), tFels = wort(147, 'Felsen'), tEnd = satz(147).ende;
      const ort = legeOrt(b, baueRusu, { wechsel: [t146, 0.6], moos: [tFels + 0.2, tEnd + 0.2] }), BO = ort.boden, FELS = ort.anker.fels, HX = FELS[0], HY = FELS[1];
      const ruffy = figur(b, erstelleRuffy17x, { x: 700, y: BO - 20, massstab: 0.4, ebene: 64, name: 'ruffy' });
      const ruffyB = figur(b, erstelleRuffy17x, { x: HX - 420, y: BO - 20, massstab: 0.42, ebene: 64, name: 'ruffyB' });
      const el = baerDing(b, 57);
      const hut = ding(b, erstelleStrohhut, { massstab: 0.2, ebene: 62, punkt: 'mitte' });
      const stein = gruppe(b, 63); stein.add(form(b.stil, ellipse(0, 0, 38, 26, 0.2, 14), 0x7a6c6e, { ordnung: 0, kontur: 1.2 })); stein.visible = false;
      const tHit = tIns + 0.75;                                                    // Elefant trifft Ruffy
      const staub = wolke(b, 70, 9, 0xd8c8b0), brk = brocken(b, { n: 8, t0: tHit, x: 760, y: BO + 40, breite: 260, hoch: 360, farbe: 0x7a6a6c, groesse: 22, seed: 4, boden: BO - 10 });
      const fl = (t) => fallBahn(t, tHit, { x0: 760, y0: BO + 90, vx: -620, vy: 520, yB: BO - 20, roll: 160, drehung: 7 });
      return {
        zeichne(t) {
          ort.zeichne(t);
          const teil2 = t >= t147;
          aus(ruffy, !teil2); aus(ruffyB, teil2);
          const sicht = [];
          if (!teil2) {
            const f = fl(t), eu = anteil(t, tIns - 0.7, tHit), flieht = weich(t, tHit + 0.5, tHit + 1.4);
            // Elefant stürmt von rechts heran, trottet danach ab
            if (t > tIns - 0.7) el.zeichne(t, { x: mische(1900, 1060, ease(eu)) + 300 * flieht, y: BO - 30, s: 1.1, lauf: t * 9 * (eu < 1 ? 1 : 0.4), flip: true, kopf: -0.12 * (1 - eu) }); else el.gruppe.visible = false;
            if (t < tHit) {
              ruhe(ruffy, t, { seed: 3, x: 700, y: BO - 20 }); gefuehl(ruffy, t < tIns - 0.5 ? 'ernst' : 'schreck');
              if (t < tIns - 0.6) for (let k = 0; k < 8; k++) schlag(ruffy, t, t146 + 0.7 + 0.5 * k, { seite: k % 2 ? 'L' : 'R', ziel: [1080, BO + 520 + 60 * (k % 3)], dauer: 0.4 });
              else { ruffy.zustand.arm.L = ruffy.zustand.arm.R = 'vor'; }
            } else if (!f.boden) { ruhe(ruffy, t, { seed: 3, x: f.x, y: f.y }); ruffy.wurzel.rotation.z = -f.rot * 0.35; gefuehl(ruffy, 'schreck'); }
            else {
              const up = weich(t, tHit + 0.85, tHit + 1.35);
              ruhe(ruffy, t, { seed: 3, x: f.x, y: BO - 20 }); mitGewicht(ruffy, 1 - up, () => liegen(ruffy, 1, { richtung: 1 })); gefuehl(ruffy, up < 0.5 ? 'schreck' : 'lachen');
            }
            staub.zeichne(t, tHit, [900, BO + 20], { radius: 220, dauer: 0.9, hoch: 40 }); brk.zeichne(t);
            hut.halter.visible = false; stein.visible = false;
            kamera(b, t, [
              { t: t146 - 1, x: 780, y: 760, zoom: 1.8, fahrt: [30, 0] },
              { t: t146 + 0.75, punch: ruffy, zoom: 2.3, tiefer: 0.6 },
              { t: tIns - 0.75, x: 980, y: 680, zoom: 0.92 },
              { t: tHit - 0.2, auf: [ruffy], zoom: 1.8, y: 700 },
              { t: tHit + 0.55, x: f.x + 300, y: 640, zoom: 1.15 },                 // Endfix: liegender Ruffy ganz im Bild (Kopf war rechts abgeschnitten)
            ]);
            fertig(ruffy); sicht.push(ruffy);
          } else {
            // Ruffy nimmt den Hut ab, geht zum Felsen, legt ihn ab und beschwert ihn; Moos wächst im Zeitraffer
            el.gruppe.visible = false; brk.zeichne(t); staub.gruppe.visible = false;
            // Endfix K02: linke Hand greift die Krempe am Kopf → hebt den Hut ab → Ruffy geht mit dem Hut in der Hand zum Felsen → bückt sich, legt ihn ab → Hand lässt los. Kein Stein mehr (lag ohne Hand da).
            const tGr = t147 + 0.08, tAb = t147 + 0.42, tSw = tAb + 0.12, tUn = t147 + 0.85, tG1 = tFels - 0.75, tLeg = tFels - 0.12, tHoch = tFels + 0.45, RX0 = HX - 420, RX1 = HX - 172;
            gehen(ruffyB, t, { x0: RX0, x1: RX1, y: BO - 20, t0: tUn, t1: tG1, seed: 6 }); gefuehl(ruffyB, 'ernst');
            const Mb = masse(ruffyB), sc = ruffyB.wurzel.scale.x, rx = ruffyB.wurzel.position.x, hutFels = [HX, HY + 12];
            const tief = weich(t, tG1 + 0.05, tLeg - 0.1) * (1 - weich(t, tLeg + 0.12, tHoch));
            mitGewicht(ruffyB, tief, () => haltFuesse(ruffyB, () => { const K = ruffyB.knochen; K.becken.position.y -= 0.8 * Mb.OS; K.becken.position.x += 50 * Mb.f; K.becken.rotation.z -= 0.26; K.brust.rotation.z -= 0.42; K.kopf.rotation.z += 0.16; }));
            const hh = 46 * weich(t, tAb, tSw), kp0 = punktWelt(ruffyB, 'kopf', [0, Mb.kopfH * 0.88]), gKopf = [kp0[0] + 78, kp0[1] + 14 + hh * sc];
            const seite = [rx + 150, BO + 330], rand = [HX - 68, HY + 14], u1 = weich(t, tSw, tUn), u3 = weich(t, tG1 + 0.05, tLeg);
            let hutP = hutFels, hutR = 0.05, hutS = 1, dingAn = t >= tSw;
            ruffyB.zustand.hut = !dingAn; ruffyB.zustand.hutHoch = hh; ruffyB.zustand.hutWinkel = -0.12 * weich(t, tAb, tSw);
            if (t < tSw) { const k = weich(t, tGr, tAb - 0.06); greifen(ruffyB, 'L', gKopf, k, { hand: k > 0.8 ? 'faust' : null }); if (k > 0.45) ruffyB.zustand.arm.L = 'vor'; }
            else if (t < tUn) {                                                                                       // Hut im Bogen außen herum an die Seite nehmen
              const q = (a0, c, d) => (1 - u1) * (1 - u1) * a0 + 2 * u1 * (1 - u1) * c + u1 * u1 * d;
              greifen(ruffyB, 'L', [q(gKopf[0], rx + 300, seite[0]), q(gKopf[1], BO + 600, seite[1])], 1, { hand: 'faust' }); if (u1 < 0.55) ruffyB.zustand.arm.L = 'vor';
            }
            else if (t < tLeg + 0.12) greifen(ruffyB, 'L', [mische(seite[0], rand[0], u3), mische(seite[1], rand[1], u3)], 1, { hand: 'faust' });
            else greifen(ruffyB, 'L', rand, 1 - weich(t, tLeg + 0.12, tHoch));
            if (dingAn && t < tLeg) {                                                                                 // Hut sitzt mit der Krempe fest in der linken Hand
              const hp = handPunkt(ruffyB, 'L'), dx = mische(-78, 66, u1), dy = mische(12, -10, u1) + 6 * u3;
              hutP = [mische(hp[0] + dx, hutFels[0], u3 * u3), mische(hp[1] + dy, hutFels[1], u3 * u3)]; hutR = mische(mische(-0.12, -0.32, u1), 0.05, u3); hutS = mische(1.18, 1, u1);
            }
            hut.halter.visible = dingAn; hut.halter.position.set(hutP[0], hutP[1], 0); hut.halter.rotation.z = hutR; hut.halter.scale.setScalar(hutS);
            stein.visible = false;
            kamera(b, t, [
              { t: t147 - 0.01, auf: [ruffyB], zoom: 1.8, y: 760 },
              { t: tUn, x: HX - 150, y: HY + 220, zoom: 1.35, fahrt: [40, 0] },
              { t: tG1, x: HX - 90, y: BO + 470, zoom: 1.4 },                        // am Felsen wie K03: Ruffy ganz, Hut und Hand im Bild, Schrift oben
              { t: tFels + 0.95, x: HX, y: HY + 330, zoom: 1.0 },
            ]);
            fertig(ruffyB); sicht.push(ruffyB);
          }
          messe(b, 'K02', t, sicht); autoUt(b, sicht, teil2 && t >= wort(147, 'Felsen') - 0.75 ? { reihe: ['oben', 'unten', 'mitte'] } : {});
        },
      };
    } },

  // ================================================================================================================ K03 (148–149)
  { id: 'K03', von: 148, bis: 149, ut: 'auto', stark: ['Willen', 'Rüstung', 'größer', 'Narbe'], ein: { art: 'blinzeln' },
    baue(b) {
      const t148 = satz(148).start, tWil = wort(148, 'Willen'), tRue = wort(148, 'Rüstung'), tTrag = wort(148, 'tragen'), t149 = satz(149).start, tGr = wort(149, 'größer'), tNa = wort(149, 'Narbe'), tBr = wort(149, 'Brust'), tEnd = satz(149).ende;
      const ort = legeOrt(b, baueRusu, { morgen: true, moos: 1 }), BO = ort.boden, FELS = ort.anker.fels, BX = ort.anker.baum[0];
      const FX = FELS[0], FY = FELS[1];
      const ruffy = figur(b, erstelleRuffy17x, { x: 700, y: BO - 20, massstab: 0.4, ebene: 64, name: 'ruffy', hut: false });
      const r19 = figur(b, erstelleRuffy19, { x: BX + 200, y: BO - 20, massstab: 0.455, ebene: 64, name: 'r19', hut: false });
      const ray = figur(b, erstelleRayleigh, { x: 330, y: BO - 50, massstab: 0.43, ebene: 62, name: 'ray' });
      const el = baerDing(b, 57), tiger = stelle(b, erstelleTiger, { x: 1750, y: BO - 20, massstab: 0.36, ebene: 56 });
      const knueppel = gruppe(b, 61); knueppel.add(form(b.stil, strich([[0, 20], [0, -330]], 30, 6), 0x7a5230, { ordnung: 0, kontur: 1.4 })); knueppel.add(form(b.stil, strich([[0, -250], [0, -330]], 44, 6), 0x5a3a20, { ordnung: 1, kontur: 1.2 }));
      const binde = gruppe(b, 70); binde.add(form(b.stil, [[-70, -18], [70, -18], [70, 18], [-70, 18]], 0x1c1c24, { ordnung: 0, kontur: 0.8 }));
      const faust = gruppe(b, 72); faust.add(form(b.stil, ellipse(0, 0, 58, 58, 0, 18), 0x1c1c26, { ordnung: 0, kontur: 1.2 })); faust.add(form(b.stil, ellipse(-18, 16, 16, 9, 0.6, 10), 0x7a7a98, { ordnung: 1, kontur: 0, alpha: 0.9 }));
      const brk = brocken(b, { n: 10, t0: tRue, x: FX - 160, y: BO + 160, breite: 340, hoch: 520, farbe: [0x8a7678, 0xb09ea0], groesse: 26, seed: 8, boden: BO - 12 });
      const staub = wolke(b, 70, 9, 0xd8c8b0), hut = ding(b, erstelleStrohhut, { massstab: 0.22, ebene: 62, punkt: 'mitte' });
      const felsBr = gruppe(b, 55); felsBr.add(form(b.stil, [[-130, 0], [-80, 70], [80, 76], [130, 0]], 0x8a7678, { ordnung: 0, kontur: 2 })); felsBr.visible = false;
      const hitK = t148 + 0.9, ruffyX = (t) => mische(700, 560, huegel(t, hitK - 0.35, hitK + 0.6, 0.12));
      return {
        zeichne(t) {
          ort.zeichne(t);
          const teil2 = t >= t149;
          aus(ruffy, !teil2); aus(ray, true); aus(r19, teil2); felsBr.visible = false;
          const sicht = []; let utOben = false;
          // ---- Satz 148: Rayleigh schlägt, Ruffy mit verbundenen Augen weicht aus, schwarze Faust zerschlägt den Felsen, der Elefant legt sich hin
          if (!teil2) {
            ruhe(ray, t, { seed: 2, x: 330 + 20 * Math.sin(t * 2.3), y: BO - 50 }); gefuehl(ray, 'ernst');
            const sw = [hitK - 1.4, hitK - 0.25, hitK + 0.95, hitK + 2.05];                                       // vier Hiebe
            sw.forEach((s0) => schlag(ray, t, s0 + 0.2, { seite: 'R', ziel: [ruffy.wurzel.position.x - 30, BO + 520], dauer: 0.4 }));
            halten(ray, 'R', knueppel, { winkel: 2.3 });
            ruhe(ruffy, t, { seed: 5, x: ruffyX(t) + (t > tWil - 0.3 ? 120 * weich(t, tWil - 0.3, tWil + 0.2) : 0), y: BO - 20 });
            gefuehl(ruffy, 'neutral'); ruffy.zustand.hut = false;
            const k = punktWelt(ruffy, 'kopf', [0, masse(ruffy).kopfH * 0.52]); binde.position.set(k[0], k[1], 0); binde.rotation.z = ruffy.punkte().kopf.a; binde.scale.setScalar(0.4 * 0.9); binde.visible = t < tWil + 0.3;
            // Faust wird schwarz, Schlag auf den Felsen
            const fs = weich(t, tWil, tWil + 0.3), hit = tRue;
            if (fs > 0) { schlag(ruffy, t, hit + 0.25, { seite: 'R', ziel: [FX - 160, BO + 140], dauer: 0.5 }); }
            const hp = handPunkt(ruffy, 'R'); faust.visible = fs > 0.05 && t < tTrag + 1.6; faust.position.set(hp[0], hp[1], 0); faust.scale.setScalar(0.5 * fs);
            felsBr.position.set(FX - 160, BO, 0); felsBr.visible = t < tRue + 0.3 && t > tWil - 0.2;
            brk.zeichne(t); staub.zeichne(t, tRue + 0.25, [FX - 160, BO + 120], { radius: 200, dauer: 0.9, hoch: 40 });
            const hin = weich(t, tTrag - 0.1, tTrag + 0.9);
            el.zeichne(t, { x: 1500, y: BO - 30, s: 1.1, lauf: 0, hin, flip: true, kopf: 0.1 * hin });
            tiger.zustand.gehen = 0; tiger.zustand.maul = 0; tiger.zustand.kopf = 0.1 * hin; tiger.aktualisiere(); tiger.wurzel.position.set(1960, BO - 20, 0); tiger.wurzel.scale.x = -Math.abs(tiger.wurzel.scale.x);
            hut.halter.position.set(FX, FY + 12, 0); hut.halter.visible = true;
            kamera(b, t, [
              { t: t148 - 1, auf: [ruffy, ray], zoom: 1.5, y: 780 },
              { t: hitK - 0.45, auf: [ruffy], zoom: 1.5 },
              { t: tWil - 0.1, punch: [hp[0] + 0, hp[1]], zoom: 2.4 },
              { t: tRue - 0.7, x: FX - 330, y: BO + 330, zoom: 1.35 },
              { t: tTrag - 0.2, x: 1500, y: BO + 400, zoom: 0.95 },
            ]);
            fertig(ruffy); fertig(ray); sicht.push(ruffy, ray);
          } else {
            // ---- Satz 149: Ruffy 19 tritt aus dem Schatten, wird größer gemessen, Narbe, nimmt den Hut vom Felsen und setzt ihn auf
            felsBr.visible = false; faust.visible = false; binde.visible = false; staub.gruppe.visible = false; brk.zeichne(t);
            gehen(ray, t, { x0: 330, x1: -300, y: BO - 50, t0: t149 + 0.15, t1: t149 + 2.6, seed: 2 }); gefuehl(ray, 'laecheln'); aus(ray, t < t149 + 2.8); if (t < t149 + 2.8) fertig(ray);
            // Ablauf (Naht-Korrektur K03): Schnitt zum Felsen → bücken, linke Hand greift die Krempe → aufrichten, Hut in der Hand → Narbe (Punch-in, gleicher Ort) → Hut mit der Hand aufsetzen.
            const tC = Math.max(tGr + 0.5, tNa - 1.2), tB0 = tC + 0.15, tG = tC + 0.6, tU = tC + 1.05, sP = Math.max(tNa - 0.05, tU);
            const tH0 = Math.max(tBr - 0.3, sP + 0.55), tSw = tH0 + 0.34, tAuf = tH0 + 0.46, RX = FX - 172, amFels = t >= tC;
            ruhe(r19, t, { seed: 8, x: amFels ? RX : BX + 330 - 130 * weich(t, t149 + 0.1, tGr - 0.2), y: BO - 20 }); gefuehl(r19, t < tAuf ? 'ernst' : 'grinsen');
            const hutLiegt = [FX, FY + 12], Mr = masse(r19), sc = r19.wurzel.scale.x;
            let hutP = hutLiegt, hutR = 0.05, hutS = 1, dingAn = true;
            if (amFels) {
              const tief = weich(t, tB0, tG - 0.08) * (1 - weich(t, tG + 0.1, tU));                                  // in die Hocke und wieder hoch
              mitGewicht(r19, tief, () => haltFuesse(r19, () => { const K = r19.knochen; K.becken.position.y -= 0.8 * Mr.OS; K.becken.position.x += 50 * Mr.f; K.becken.rotation.z -= 0.26; K.brust.rotation.z -= 0.42; K.kopf.rotation.z += 0.16; }));
              if (t < tSw) schauZu(r19, hutLiegt, 0.9 * weich(t, tB0, tG - 0.1) * (1 - weich(t, tG + 0.15, tU)));
              const rx = r19.wurzel.position.x, kp0 = punktWelt(r19, 'kopf', [0, Mr.kopfH * 0.88]);
              const rand = [FX - 68, FY + 14], hoch = [kp0[0] + 118, kp0[1] + 20];           // Krempe auf dem Felsen · neben der Hüfte · neben dem Scheitel
              const u1 = weich(t, tG + 0.06, tU), u2 = weich(t, tH0, tSw), ab = weich(t, tAuf + 0.06, tAuf + 0.36);
              if (t < tG + 0.06) greifen(r19, 'L', rand, weich(t, tB0 + 0.05, tG), { hand: 'faust' });
              else if (t < tH0) { greifen(r19, 'L', rand, 1 - u1); r19.zustand.hand.L = 'faust'; }                         // aufrichten: Arm kommt mit dem Hut an die Seite
              else if (t < tSw) {                                                                                      // Hut im Bogen außen herum neben den Scheitel heben
                const h0 = handPunkt(r19, 'L'), q = (a0, c, d) => (1 - u2) * (1 - u2) * a0 + 2 * u2 * (1 - u2) * c + u2 * u2 * d;
                greifen(r19, 'L', [q(h0[0], rx + 300, hoch[0]), q(h0[1], BO + 600, hoch[1])], weich(u2, 0, 0.3)); r19.zustand.hand.L = 'faust'; if (u2 > 0.45) r19.zustand.arm.L = 'vor';
              }
              else if (ab < 1) {                                                                                       // Hand an der Krempe, bis der Hut sitzt; dann im Bogen zurück an die Seite
                const hh = 46 * (1 - weich(t, tSw, tAuf)), h0 = handPunkt(r19, 'L'), g = [kp0[0] + 104, kp0[1] + 4 + hh * sc], q = (a0, c, d) => (1 - ab) * (1 - ab) * a0 + 2 * ab * (1 - ab) * c + ab * ab * d;
                greifen(r19, 'L', [q(g[0], rx + 250, h0[0]), q(g[1], BO + 620, h0[1])], 1 - weich(ab, 0.6, 1), { hand: ab < 0.3 ? 'faust' : null }); if (ab < 0.35) r19.zustand.arm.L = 'vor';
              }
              if (t >= tSw) { r19.zustand.hut = true; r19.zustand.hutHoch = 46 * (1 - weich(t, tSw, tAuf)); r19.zustand.hutWinkel = -0.12 * (1 - weich(t, tSw, tAuf)); dingAn = false; }
              else if (t >= tG) {                                                                                      // Hut sitzt mit der Krempe fest in der linken Hand
                const hp = handPunkt(r19, 'L'), kF = weich(t, tG, tG + 0.1);
                const dx = mische(mische(66, 52, u1), -104, u2), dy = mische(mische(-4, -16, u1), 22, u2);
                hutP = [mische(hutLiegt[0], hp[0] + dx, kF), mische(hutLiegt[1], hp[1] + dy, kF)]; hutR = mische(mische(0.05, -0.32, u1), -0.12, u2); hutS = 1 + 0.16 * u2;
              }
            }
            const kp = punktWelt(r19, 'kopf', [0, Mr.kopfH * 0.88]);
            hut.halter.visible = dingAn; hut.halter.position.set(hutP[0], hutP[1], 0); hut.halter.rotation.z = hutR; hut.halter.scale.setScalar(hutS);
            tiger.zustand.kopf = 0.1 + 0.35 * weich(t, tAuf - 0.2, tAuf + 0.4); tiger.aktualisiere(); tiger.wurzel.position.set(1960, BO - 20, 0);
            el.zeichne(t, { x: 1500, y: BO - 30, s: 1.1, lauf: 0, hin: 1, flip: true, kopf: 0.1 + 0.2 * weich(t, tAuf - 0.2, tAuf + 0.4) });
            kamera(b, t, [
              { t: t149 - 1, x: BX + 260, y: BO + 330, zoom: 1.3 },
              { t: tGr - 0.1, x: BX + 120, y: BO + 640, zoom: 1.35 },
              { t: tC, x: FX - 90, y: BO + 470, zoom: 1.4, fahrt: [-24, 0] },                                        // neue Einstellung am Felsen: Ruffy ganz, Hut und Hand im Bild
              { t: sP, x: RX, y: kp[1] - 160, zoom: 2.0 },                                                            // Narbe: Brust in der Bildmitte, Kopf unter dem oberen Schriftband
              { t: tH0, punch: kp, zoom: 1.8, tiefer: 0.6 },                                                          // Schlussbild wie bisher
            ]);
            fertig(r19); sicht.push(r19);
            utOben = amFels;
          }
          messe(b, 'K03', t, sicht); autoUt(b, sicht, utOben ? { reihe: ['oben', 'unten', 'mitte'] } : {});   // am Felsen Schrift oben: Hut, Hand und Brustnarbe bleiben frei
        },
      };
    } },
];
const mische2 = (a0, a1, k, b0, b1, k2) => [mische(a0, a1, k), mische(b0, b1, k2)];
