// sz_H03.js – Szene H03 (Sätze 110–113): Whitebeards Schiff taucht auf, Ruffy fällt mit einem Kriegsschiff vom Himmel, Ace schreit, Ruffy antwortet. BAUPLAN Abschnitt 5.
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleWhitebeardSchiff, erstelleKriegsschiff, setzeSchiff } from '/flach2d/schiffe_ace_plus.js';
import { baue as baueMarine } from '../orte/marineford.js';
import { form } from '../motor/effekte2d.js';
import { satz, wort, weich, anteil, mische, easeAus } from '../motor/zeit.js';
import { gefuehl, armZu, fertig, kopfPunkt, zuFigur } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt } from './hilf_plus.js';
import { einstellungen, zeig, zeigeOrt, platsch, rede } from './hilf_ace.js';
import { stelle, stellePaar, anBord, direkt, aceKniet } from './hilf_marine_ace.js';

export const szene = {
  id: 'H03', von: 110, bis: 113, ut: 'auto', stark: ['Whitebeard', 'Kriegsschiff', 'verschwinden', 'Bruder'], ein: { art: 'vordergrund', sorte: 'nebel', richtung: 'links' },
  baue(b) {
    const bucht = legeOrt(b, baueMarine, { teil: 'bucht', schiffe: false }), ger = legeOrt(b, baueMarine, { teil: 'geruest' });
    const P = ger.anker.pfahl, am = aceKniet(b, { x: P[0] - 330, y: P[1] }), AX = P[0] - 330;
    const WF = 0x5a7a9a, WX = 1200, WY = 610;
    const fern = stelle(b, erstelleWhitebeardSchiff, { x: WX - 60, y: WY + 75, massstab: 0.3, ebene: 27, zustand: { wasser: 1, wasserFarbe: WF, nass: 1 } });
    const nah = stellePaar(b, erstelleWhitebeardSchiff, { x: WX - 700, y: WY + 175, massstab: 0.7, strich: 0.43, ebeneHinten: 26, ebeneVorn: 29, zustand: { wasser: 1, wasserFarbe: WF, nass: 1 } });
    const wb = figur(b, erstelleWhitebeard, { massstab: 0.36 * FILM_MASSSTAB, ebene: 28, name: 'whitebeard', waffe: true, schatten: false });
    const kFern = stelle(b, erstelleKriegsschiff, { x: WX, y: 1500, massstab: 0.24, strich: 1, ebene: 40, zustand: { wasser: 0 } });
    const kNah = stellePaar(b, erstelleKriegsschiff, { x: WX - 900, y: 1500, massstab: 0.8, strich: 0.4, ebeneHinten: 41, ebeneVorn: 45, zustand: { wasser: 0 } });
    const rKlein = figur(b, erstelleRuffy17x, { massstab: 0.075, ebene: 42, name: 'ruffy_fern', schatten: false }), ruffy = figur(b, erstelleRuffy17x, { massstab: 0.42, ebene: 43, name: 'ruffy', schatten: false, verband: false });
    const spr = [platsch(b, 30, { n: 22, rand: 0x5a86a8 }), platsch(b, 31, { n: 18, rand: 0x5a86a8 })];
    const wind = gruppe(b, 39), striche = Array.from({ length: 16 }, (_, i) => { const m = form(b.stil, [[-3, 0], [0, 190 + 60 * (i % 3)], [3, 0]], 0xffffff, { kontur: 0, alpha: 0.75 }); wind.add(m); return m; });
    const t1 = satz(110).start, tMit = wort(110, 'mit'), tH = satz(111).start, tMitR = wort(111, 'mit'), tDu = satz(112).start, tSie = wort(112, 'sollen'), tBr = satz(113).start, tE = satz(114).start;
    const E = einstellungen('H03', [[t1, 'auf', { weit: true }], [tMit, 'wb'], [tH, 'fall'], [tMitR, 'ruffy'], [tDu, 'ace'], [tSie, 'schrei'], [tBr, 'bruder']], tE);
    return { zeichne(t) {
      const e = E.bei(t), n = e.name, u = e.u, aceBild = n === 'ace' || n === 'schrei', luft = n === 'ruffy' || n === 'bruder';
      zeigeOrt(bucht, !aceBild); zeigeOrt(ger, aceBild); (aceBild ? ger : bucht).zeichne(t); am.zeig(aceBild);
      fern.wurzel.visible = n === 'auf'; for (const s of nah) s.wurzel.visible = n === 'wb'; zeig(wb, n === 'wb');
      kFern.wurzel.visible = n === 'fall'; zeig(rKlein, n === 'fall'); for (const s of kNah) s.wurzel.visible = luft; zeig(ruffy, luft);
      for (const s of spr) s.gruppe.visible = false; wind.visible = luft || n === 'fall';
      if (n === 'auf') {
        setzeSchiff(fern, { ansicht: 'seite', auftauchen: mische(0.12, 0.86, easeAus(anteil(t, t1 - 0.2, tMit + 0.3))), wiegen: t * 1.2, wind: t * 2, flagge: t * 4, nassT: t, segel: 0.6 });
        spr[0].zeichne(t, t1 + 0.25, [WX + 260, WY + 10], 2.0, 1.7, 1.6); spr[1].zeichne(t, t1 + 0.55, [WX - 160, WY + 10], 1.7, 1.6, 1.8);
        direkt(b, [WX, 1130, 0.86], u, [0, 20]);
      } else if (n === 'wb') {
        setzeSchiff(nah, { ansicht: 'seite', auftauchen: 1, wiegen: t * 1.1, wind: t * 2, flagge: t * 4, nassT: t });
        const q = anBord(wb, nah[0], 'stand', t, { seed: 3 }); gefuehl(wb, 'ernst'); wb.zustand.wind = 0.6; fertig(wb);
        spr[0].zeichne(t, tMit - 0.7, [q.p[0] + 120, WY + 10], 1.5, 1.8, 1.6);
        direkt(b, [q.p[0] - 30, q.p[1] + 260, 1.5], u, [0, 14]);
      } else if (aceBild) {
        const s = n === 'schrei', z = weich(t, tDu - 0.1, tDu + 0.3);
        am.stelle(t, { kopf: 0.2 * (1 - z), zug: z * (s ? 1 : 0.6), gesicht: s ? 'schrei' : 'schreck', blick: [-0.2, 0.7] }); am.ace.zustand.traenen = 0;
        if (s) am.ace.zustand.mundAuf = 0.75 + 0.25 * Math.sin((t - tSie) * 15); am.fertig();
        const k = kopfPunkt(am.ace); direkt(b, s ? [k[0], k[1] - 70, 2.6] : [AX, P[1] + 240, 1.9], u);
      } else {
        const fall = n === 'fall';
        const rest = Math.max(0, tMitR - t), vE = 160 + 684 * (tMitR - tH), y0 = fall ? 1240 + vE * rest - 342 * rest * rest : 1500 + 14 * Math.sin(t * 9), fu = anteil(t, tH, tMitR), dreh = fall ? -0.16 + 0.03 * Math.sin(t * 6) : -0.07 + 0.012 * Math.sin(t * 8);
        setzeSchiff(fall ? kFern : kNah, { ansicht: 'seite', wind: t * 7, flagge: t * 12, segel: 1, segelFetzen: 0.35, wiegen: 0, neig: 0 }, { x: fall ? WX - 100 : WX - 900, y: y0, dreh });
        const f = fall ? rKlein : ruffy, sch = fall ? kFern : kNah[0], q = anBord(f, sch, 'stand', t, { seed: 4 }); f.wurzel.rotation.z = q.a * 0.4; f.zustand.wind = 1;
        const spr1 = n === 'bruder'; gefuehl(f, spr1 ? 'schrei' : 'lachen');
        const zf = zuFigur(f, [q.p[0], q.p[1]]); void zf;
        const w1 = Math.sin(t * 13), w2 = Math.sin(t * 13 + 1);
        if (spr1) { armZu(f, 'L', [262, 792 + 14 * w1], 0.25, 1, { knick: 1 }); armZu(f, 'R', [-262, 792 + 14 * w2], -0.25, 1, { knick: -1 }); f.zustand.hand = { L: 'faust', R: 'faust' }; }   // schreit mit geballten Fäusten
        else { armZu(f, 'L', [400, 1440 + 20 * w1], 2.4, 1, { knick: -1 }); armZu(f, 'R', [-400, 1420 + 20 * w2], -2.4, 1, { knick: 1 }); f.zustand.hand = { L: 'offen', R: 'offen' }; }     // stürzt jubelnd herunter, Arme hoch
        f.zustand.arm = { L: 'vor', R: 'vor' };
        if (spr1) rede(f, t, 113, { geste: false }); fertig(f);
        const k = kopfPunkt(f), K = fall ? [WX, y0 + mische(-60, 190, fu * fu), 1.0] : spr1 ? [k[0], k[1] - 110, 2.3] : [q.p[0] - 20, q.p[1] + 300, 1.55];
        striche.forEach((m, i) => { const h = 1500 / K[2], v = ((t * (2.2 + 0.3 * (i % 4)) + i * 0.37) % 1.4) / 1.4; m.position.set(K[0] + (((i * 0.618) % 1) - 0.5) * 1150 / K[2], K[1] - h * 0.8 + v * h * 1.6, 0); m.scale.setScalar(1.3 / K[2]); });
        direkt(b, K, u, [0, fall ? -40 : 8]);
      }
      autoUt(b, [wb, am.ace, ruffy].filter((f) => f.wurzel.visible));
    } };
  },
};
