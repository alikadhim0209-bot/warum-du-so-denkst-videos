// sz_I05.js – Szene I05 (Satz 131): Zwei Jahre später, Arena. Sabo beißt in die Feuerfrucht, Flamme in der Faust. BAUPLAN Abschnitt 5.
import { erstelleSabo } from '/flach2d/figur_sabo_plus.js';
import { erstelleFeuerfrucht } from '/flach2d/dinge_plus.js';
import { baue as baueDressrosa } from '../orte/dressrosa.js';
import { satz, wort, weich, mische } from '../motor/zeit.js';
import { ruhe, greifen, halten, gefuehl, fertig, kopfPunkt, handPunkt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt, hintergrundLeute } from './hilf_plus.js';
import { einstellungen } from './hilf_ace.js';
import { ding } from './hilf_faeden.js';
import { glut } from './hilf_IJ_ace.js';

export const szene = {
  id: 'I05', von: 131, bis: 131, ut: 'auto', stark: ['Feuerfrucht', 'Sabo', 'lebt'], ein: { art: 'wirbel', farbe: 0xf0a258 },
  baue(b) {
    const ort = legeOrt(b, baueDressrosa, { teil: 'arena' }), BO = ort.boden, SX = 600, SY = BO - 20;
    const sabo = figur(b, erstelleSabo, { x: SX, y: SY, massstab: 0.46, ebene: 64, name: 'sabo' });
    const frucht = ding(b, erstelleFeuerfrucht, { massstab: 0.4, ebene: 65, punkt: 'mitte' }), funken = glut(b, 70, 14);
    const zus = hintergrundLeute(b, Array.from({ length: 9 }, (_, i) => ({ name: ['dorf_b', 'koch_b', 'dorf_a', 'koch_a'][i % 4], x0: -420 + i * 190, y: 830, massstab: 0.3, ebene: 29, steht: true, pose: 'jubeln', seed: 40 + i })));
    const t1 = satz(131).start, tIsst = wort(131, 'isst'), tFr = wort(131, 'Feuerfrucht'), tSabo = wort(131, 'Sabo'), tEr = wort(131, 'er'), tE = satz(132).start;
    const E = einstellungen('I05', [[t1, 'da'], [tIsst, 'biss'], [tSabo, 'sabo'], [tEr, 'feuer']], tE);
    const tBiss = tFr;
    return { zeichne(t) {
      const n = E.bei(t).name, u = E.bei(t).u;
      ort.zeichne(t); zus.zeichne(t); zus.leute.forEach((l, i) => { l.fig.wurzel.position.y = 830 + 22 * Math.abs(Math.sin(t * 6.5 + i * 1.3)); });
      ruhe(sabo, t, { seed: 6, x: SX, y: SY }); gefuehl(sabo, t < tSabo ? 'ernst' : 'grinsen');
      const k = kopfPunkt(sabo), M = masse(sabo), sc = sabo.wurzel.scale.x, mund = [k[0] + 4, k[1] - M.kopfH * sc * 0.52], hoch = weich(t, tIsst - 0.1, tBiss - 0.05), isst = t < tSabo;
      if (isst) {                                                          // Frucht vor der Brust, dann an den Mund, Biss
        greifen(sabo, 'L', [mische(SX + 78, mund[0] + 44, hoch), mische(SY + 500, mund[1] - 44, hoch)], 1, { hand: 'faust' }); sabo.zustand.arm.L = 'vor';
        sabo.zustand.mundAuf = weich(t, tBiss - 0.22, tBiss - 0.06) * (1 - 0.7 * weich(t, tBiss, tBiss + 0.08)) + 0.22 * Math.max(0, Math.sin((t - tBiss) * 13)) * (t > tBiss ? 1 : 0);
      } else { greifen(sabo, 'R', [SX - 150, SY + 520], weich(t, tSabo - 0.1, tSabo + 0.4), { hand: 'faust' }); sabo.zustand.arm.R = 'vor'; }
      frucht.halter.visible = isst; halten(sabo, 'L', frucht.halter, { winkel: 0 });
      sabo.zustand.feuerHand = 'R'; sabo.zustand.feuer = weich(t, tSabo + 0.15, tEr); sabo.zustand.flammenT = t;
      fertig(sabo); const h = handPunkt(sabo, 'R'); funken.zeichne(t, tSabo + 0.2, h, { dauer: 1.2, breit: 90, hoch: 320, dauerhaft: true }); funken.gruppe.visible = t > tSabo + 0.2;
      const K = { da: [SX, SY + 440, 1.45], biss: [k[0] + 10, k[1] - 60, 2.35], sabo: [SX - 20, SY + 450, 1.42], feuer: [h[0] + 60, h[1] + 70, 2.3] }[n];
      const schutz = b.__plus; b.__plus = []; b.schaue(K[0], K[1] + 8 * u, K[2], 0); b.__plus = schutz; autoUt(b, [sabo]);
    } };
  },
};
