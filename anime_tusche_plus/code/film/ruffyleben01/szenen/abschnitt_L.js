// abschnitt_L.js – Abschnitt L (Sätze 150–153): Rückkehr, Fischmenscheninsel, Jinbe (BAUPLAN L01–L03).
// Alles hängt nur von t ab; Wörter über wort(n,'…'), nie feste Sekunden.
import { erstelleRuffy19 } from '/flach2d/figur_ruffy19_plus.js';
import { erstelleJinbe } from '/flach2d/figur_jinbe_plus.js';
import { erstelleZoroX } from '/flach2d/figur_zorox_plus.js';
import { erstelleNamiX } from '/flach2d/figur_namix_plus.js';
import { erstelleSanjiX } from '/flach2d/figur_sanjix_plus.js';
import { erstelleLysopX } from '/flach2d/figur_lysopx_plus.js';
import { erstelleChopper } from '/flach2d/figur_chopper_plus.js';
import { erstelleRobin } from '/flach2d/figur_robin_plus.js';
import { erstelleFranky } from '/flach2d/figur_franky_plus.js';
import { erstelleBrook } from '/flach2d/figur_brook_plus.js';
import { erstelleSunny } from '/flach2d/schiffe_plus.js';
import { baue as baueArchipel } from '../orte/archipel.js';
import { baue as baueFisch } from '../orte/fischmenscheninsel.js';
import { ellipse, strich } from '../flach2d/form2d.js';
import { satz, wort, weich, huegel, anteil, klemme, mische, ease } from '../motor/zeit.js';
import { form } from '../motor/effekte2d.js';
import { ruhe, gehen, schauZu, greifen, halten, gefuehl, winken, jubeln, mitGewicht, sitzen, fertig, kopfPunkt, handPunkt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, autoUt, sitzKiste } from './hilf_plus.js';
import { stelle } from './hilf_AB.js';
import { wolke, glut } from './hilf_IJ.js';
import { aus, zeigeOrt, messe, fleisch } from './hilf_KLM.js';

export const szenen = [
  // ================================================================================================================ L01 (150)
  { id: 'L01', von: 150, bis: 150, ut: 'auto', stark: ['zurück', 'Crew'], ein: { art: 'zoomPunkt' },
    baue(b) {
      const t0 = satz(150).start, tCrew = wort(150, 'Crew'), tDa = wort(150, 'da'), tEnd = satz(151).start;
      const ort = legeOrt(b, baueArchipel, { teil: 'ufer' }), BO = ort.boden;
      const ruffy = figur(b, erstelleRuffy19, { x: 140, y: BO - 10, massstab: 0.45, ebene: 66, name: 'ruffy' });
      const mk = [['zoro', erstelleZoroX, { fassung: 'nach2' }], ['nami', erstelleNamiX, { fassung: 'nach2' }], ['sanji', erstelleSanjiX, { fassung: 'nach2' }], ['lysop', erstelleLysopX, { fassung: 'nach2' }],
        ['chopper', erstelleChopper, { nach2: true }], ['robin', erstelleRobin, {}], ['franky', erstelleFranky, { nach2: true }], ['brook', erstelleBrook, { nach2: true }]];
      const crew = mk.map(([nm, f, o], i) => figur(b, f, { x: 640 + i * 175, y: BO - 14 + (i % 2) * 22, massstab: 0.38, ebene: 60 - (i % 2) * 2, name: nm, ...o }));
      const sunny = stelle(b, erstelleSunny, { x: 1350, y: BO + 40, massstab: 0.4, ebene: 41, zustand: { wasser: 0 } });
      const POSEN = ['verschraenkt', 'jubel', 'verliebt', 'winken', 'jubeln', 'arme_kreuzen', 'super', 'lachen'];
      return {
        zeichne(t) {
          ort.zeichne(t);
          const zeigCrew = t >= tCrew - 0.25;
          crew.forEach((c, i) => {
            ruhe(c, t, { seed: 11 + i, x: 640 + i * 175, y: BO - 14 + (i % 2) * 22 });
            gefuehl(c, i % 3 === 0 ? 'lachen' : 'grinsen');
            mitGewicht(c, weich(t, tCrew - 0.2 + 0.08 * i, tCrew + 0.2 + 0.08 * i), () => c.pose(POSEN[i]));
            if (i === 4 || i === 3) c.wurzel.position.y = BO - 14 + (i % 2) * 22 + 40 * Math.abs(Math.sin((t - tCrew) * 6)) * weich(t, tCrew, tCrew + 0.3);
            schauZu(c, kopfPunkt(ruffy), 0.8);
            fertig(c); aus(c, zeigCrew);
          });
          sunny.zustand.wiegen = t * 1.3; sunny.aktualisiere(); sunny.wurzel.visible = true;
          gehen(ruffy, t, { x0: 120, x1: 520, y: BO - 10, t0: t0, t1: tCrew - 0.1, seed: 4 });
          gefuehl(ruffy, t < tDa ? 'lachen' : 'grinsen'); schauZu(ruffy, [900, BO + 500], 0.7);
          const rk = kopfPunkt(ruffy);
          kamera(b, t, [
            { t: t0 - 0.5, x: 420, y: 760, zoom: 1.6, fahrt: [110, 0] },
            { t: tCrew - 0.3, x: 900, y: 900, zoom: 0.8, fahrt: [-30, 0] },
            { t: tCrew + 0.35, x: 1150, y: 840, zoom: 1.4, fahrt: [-90, 0] },
            { t: tDa - 0.25, x: 1500, y: 820, zoom: 1.3, fahrt: [-70, 0] },
            { t: tDa + 0.15, punch: [rk[0], rk[1]], zoom: 2.2, tiefer: 0.6 },
          ]);
          fertig(ruffy); messe(b, 'L01', t, [ruffy, ...crew]); autoUt(b, [ruffy]);
        },
      };
    } },

  // ================================================================================================================ L02 (151–152)
  { id: 'L02', von: 151, bis: 152, ut: 'unten', stark: ['Fischmenschen', 'Hunderttausend', 'Hälfte'], ein: { art: 'vordergrund', sorte: 'blasen', richtung: 'unten' },
    baue(b) {
      const t151 = satz(151).start, tUn = wort(151, 'unter'), tStadt = wort(151, 'Stadt'), t152 = satz(152).start, tHund = wort(152, 'Hunderttausend'), tDu = wort(152, 'Du'), tHalf = wort(152, 'Hälfte'), tKipp = wort(152, 'kippt'), tEnd = satz(153).start;
      const ort = legeOrt(b, baueFisch, { menge: true }), BO = ort.boden;
      const A0 = ort.anker.abstieg0, A1 = ort.anker.abstieg1, PV = ort.anker.platzVorn, ST = ort.anker.stadt;
      const sunny = stelle(b, erstelleSunny, { x: A0[0] - 330, y: A0[1], massstab: 0.3, ebene: 78, zustand: { wasser: 0 } });
      const blase = gruppe(b, 79); { const ring = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; ring.push([Math.cos(a) * 560, Math.sin(a) * 380]); } blase.add(form(b.stil, strich(ring, 7, 6), 0xdff2ff, { kontur: 0, ordnung: 0 })); } blase.visible = false;
      const ruffy = figur(b, erstelleRuffy19, { x: PV[0] + 80, y: PV[1] - 20, massstab: 0.45, ebene: 66, name: 'ruffy' });
      const welle = wolke(b, 72, 6, 0xcfe8ff);
      // Ruffy von hinten (Hut, Haare, Schultern) groß im Vordergrund: Blick über ihn auf die Menge, die umkippt
      const ruecken = gruppe(b, 80); { const F = (pts, f, o = {}) => ruecken.add(form(b.stil, pts, f, { kontur: 1.6, ...o }));
        F([[-270, -420], [-250, -150], [-150, -92], [150, -92], [250, -150], [270, -420]], 0xc8302a, { ordnung: 0 });
        F([[-52, -110], [52, -110], [46, -40], [-46, -40]], 0xe8b890, { ordnung: 1 });
        F(ellipse(0, -30, 112, 78, 0, 18), 0x1c1c22, { ordnung: 2 });
        F(ellipse(0, 0, 215, 52, 0, 26), 0xe8c85a, { ordnung: 3 });
        F([[-118, 4], [-112, 78], [-70, 122], [0, 136], [70, 122], [112, 78], [118, 4], [60, -14], [-60, -14]], 0xf0d470, { ordnung: 4 });
        F([[-118, 4], [-114, 44], [0, 30], [114, 44], [118, 4], [60, -14], [-60, -14]], 0xc8302a, { ordnung: 5, kontur: 1 }); } ruecken.visible = false;
      const tAb0 = t151 - 0.3, tAb1 = tStadt, tUeber = tHalf - 0.75;
      // Menge des Orts (Schicht 54: 6 + 6 + 5 Figuren, hinten → vorn). Die vordere Reihe und die Mitte der zweiten kippen als Welle um (von der Mitte nach außen).
      const sM = ort.schichten.find((q) => q.ebene === 54), mfig = sM ? sM.gruppe.children.filter((c) => c.children.length >= 3).slice(-17) : [];
      const sVorn = ort.schichten.find((q) => q.ebene === 85);
      const kipp = (t) => mfig.forEach((c, i) => {
        const reihe = i < 6 ? 0 : i < 12 ? 1 : 2, x = c.position.x, faellt = reihe === 2 || (reihe === 1 && Math.abs(x - 540) < 330); if (!faellt) return;
        const t0 = tUeber + 0.15 + (reihe === 1 ? 0.4 : 0) + Math.abs(x - 540) / 520 * 0.45, u = klemme((t - t0) / 0.5, 0, 1);
        c.rotation.z = (x < 540 ? 1 : -1) * 1.5 * u * u; if (u > 0) c.position.y -= 14 * u;
      });
      return {
        zeichne(t) {
          ort.zeichne(t); kipp(t);
          if (sVorn) sVorn.gruppe.visible = !(t >= t152 - 0.01 && t < tUeber);        // Endfix L02: große Vordergrund-Fische schwammen über Ruffys Gesicht – in den Ruffy-Einstellungen aus (Schnitt zu Schnitt)
          const ab = t < tAb1, k = anteil(t, tAb0, tAb1), ey = mische(A0[1], A1[1] + 250, ease(k)), ex = A0[0] - 300 + 40 * Math.sin(t * 1.5);
          sunny.wurzel.visible = ab; sunny.zustand.wiegen = t * 1.6; sunny.wurzel.position.set(ex, ey, 0); sunny.aktualisiere();
          blase.visible = ab; blase.position.set(ex + 20, ey + 260, 0);
          const stadtZeit = t >= tAb1 && t < t152 + 0.0;
          aus(ruffy, t >= tAb1 && t < tUeber); ruecken.visible = t >= tUeber; ruecken.position.set(540 + 6 * Math.sin(t * 1.7), 150 + 5 * Math.sin(t * 2.6), 0);
          const sicht = [];
          if (ab) {
            kamera(b, t, [
              { t: tAb0 - 0.01, x: A0[0] - 160, y: A0[1] - 100, zoom: 1.1, fahrt: [0, -(A0[1] - A1[1]) * 0.68] },
              { t: tUn + 0.35, x: A0[0] - 200, y: (A0[1] + A1[1]) / 2 + 300, zoom: 1.35, fahrt: [0, -1250] },
            ]);
          } else if (stadtZeit) {
            ruhe(ruffy, t, { seed: 4, x: PV[0] - 120 + 130 * weich(t, tStadt, t152), y: PV[1] - 20 }); gefuehl(ruffy, 'ernst'); schauZu(ruffy, [ST[0] + 300, ST[1] + 200], 0.8);
            kamera(b, t, [
              { t: tAb1, x: ST[0] + 40, y: ST[1] + 280, zoom: 0.9, fahrt: [60, 40] },
              { t: tStadt + 0.7, x: PV[0] - 40, y: PV[1] + 330, zoom: 1.5, fahrt: [40, 0] },
            ]);
            fertig(ruffy); sicht.push(ruffy);
          } else {
            // Platz: Ruffy geht nach vorn, Blick – die Hälfte kippt um (Druckwelle)
            const wx = PV[0] - 40 + 60 * weich(t, t152, tDu + 0.3);
            ruhe(ruffy, t, { seed: 4, x: wx, y: PV[1] - 20 }); gefuehl(ruffy, t < tDu ? 'ernst' : (t < tKipp ? 'wut' : 'neutral'));
            schauZu(ruffy, [wx + 900, PV[1] + 400], 0.9);
            welle.zeichne(t, tUeber + 0.05, [540, 420], { radius: 560, dauer: 1.3, hoch: 10, groesse: 1.4 });
            kamera(b, t, [
              { t: t152 - 0.01, x: PV[0] + 160, y: PV[1] + 380, zoom: 1.0, fahrt: [-60, 0] },
              { t: tHund + 0.9, auf: [ruffy], zoom: 1.7, y: PV[1] + 330 },
              { t: tDu - 0.15, punch: ruffy, zoom: 2.2, tiefer: 0.6 },                                   // der Blick
              { t: tUeber, x: 540, y: 520, zoom: 1.35, fahrt: [0, 30] },                                  // über Ruffys Schulter: die Reihen kippen als Welle um
            ]);
            fertig(ruffy); if (t < tUeber) sicht.push(ruffy);
          }
          messe(b, 'L02', t, sicht); autoUt(b, sicht);
          void tEnd; void BO;
        },
      };
    } },

  // ================================================================================================================ L03 (153)
  { id: 'L03', von: 153, bis: 153, ut: 'auto', stark: ['Jinbe', 'Crew', 'Bald'], ein: { art: 'reissschwenk', richtung: 'links' },
    baue(b) {
      const t0 = satz(153).start, tLebt = wort(153, 'lebt'), tFragt = wort(153, 'fragst:'), tKomm = wort(153, 'Kommst'), tEr = wort(153, 'Er'), tBald = wort(153, 'Bald.');
      const ort = legeOrt(b, baueFisch, { menge: false }), BO = ort.boden, WS = ort.anker.wurzelsitz;
      const JX = WS[0] + 120, sk = sitzKiste(b, { x: JX, boden: BO, breite: 420, hoehe: 250, tiefe: 50, farbe: 0x6a4a3a, ebene: 55 });
      const jinbe = figur(b, erstelleJinbe, { x: JX, y: sk.fussY, massstab: 0.4, ebene: 62, name: 'jinbe' });
      const ruffy = figur(b, erstelleRuffy19, { x: WS[0] - 360, y: BO - 10, massstab: 0.42, ebene: 66, name: 'ruffy' });
      const fl = fleisch(b, 68);
      return {
        zeichne(t) {
          ort.zeichne(t);
          // Jinbe sitzt auf der Wurzel, Arme verschränkt (Hände am gegenüberliegenden Oberarm)
          ruhe(jinbe, t, { seed: 9, x: JX, y: sk.fussY }); sitzen(jinbe, sk.sitzY); gefuehl(jinbe, t < tBald - 0.2 ? 'ernst' : 'laecheln');
          const kp = kopfPunkt(jinbe), ch = kp[1] - 210;
          greifen(jinbe, 'R', [kp[0] - 75, ch], 1, { hand: 'faust' }); greifen(jinbe, 'L', [kp[0] + 75, ch + 20], 1, { hand: 'faust' });
          const lacht = weich(t, tBald - 0.1, tBald + 0.25);
          ruffy.zustand.hut = true;
          const hin = weich(t, t0 + 0.2, tFragt - 0.2);
          ruhe(ruffy, t, { seed: 4, x: mische(WS[0] - 700, WS[0] - 330, hin), y: BO - 10 }); gefuehl(ruffy, t < tKomm - 0.2 ? 'grinsen' : 'ernst');
          schauZu(ruffy, kopfPunkt(jinbe), 0.9); schauZu(jinbe, kopfPunkt(ruffy), 0.8);
          if (t > tKomm - 0.4 && t < tEr) greifen(ruffy, 'R', [WS[0] - 150, BO + 560], weich(t, tKomm - 0.4, tKomm), { hand: 'offen' });
          else if (t >= tEr) greifen(ruffy, 'R', handPunkt(ruffy, 'L'), 0, {});
          const hl = handPunkt(ruffy, 'L'); fl.zeichne(hl[0] + 8, hl[1] + 6, 0.5, 0.55, t >= t0 && t < tEr + 0.8);
          void lacht;
          const rk = kopfPunkt(ruffy);
          kamera(b, t, [
            { t: t0 - 0.01, x: WS[0] - 100, y: WS[1] + 330, zoom: 1.0, fahrt: [60, 0] },
            { t: tLebt + 0.35, punch: jinbe, zoom: 1.5, tiefer: 0.7 },
            { t: tFragt - 0.35, x: WS[0] - 220, y: WS[1] + 360, zoom: 1.3, fahrt: [-40, 0] },
            { t: tKomm - 0.05, auf: [ruffy, jinbe], zoom: 1.35, y: BO + 560 },
            { t: tEr - 0.1, punch: jinbe, zoom: 1.5, tiefer: 0.6 },
            { t: tBald + 0.25, x: WS[0] - 120, y: WS[1] + 380, zoom: 1.15, fahrt: [30, 0] },
          ]);
          fertig(ruffy); fertig(jinbe); messe(b, 'L03', t, [ruffy, jinbe]); autoUt(b, [ruffy, jinbe]);
          void rk; void masse;
        },
      };
    } },
];
