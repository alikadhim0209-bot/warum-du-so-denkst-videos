// _pruef_n6_felsinsel.js – Probe des Prüfers für orte/felsinsel.js (N6). Nur mit  o=test:pruef_n6_felsinsel;ohneut:1
// Zwei Zeitfenster: Sätze 1–6 (Bild = Sekunde × 30) und Sätze 53–59 (echte Filmzeit von D03 und D04, ab 169,9 s).
// Frei wählbar: zt:<tag|abend|nacht>  zy:<Dauer je Tag>  zs:<Start des Zeitraffers in s nach T0>  n:<Nächte>  en:<tag|abend|nacht>
//   d:<Dampf fest 0…1>  da:<Dampf ab s>  db:<Dampf bis s>  dox, doy (dampfOrt)  gx, gy (gestirn)  fl:0 (figurenLicht aus)
//   g:<Gruppe>  cx, cy, z (Kamera)  tot:1 (ort.totale)
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleJinbe } from '/flach2d/figur_jinbe_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleShanksCrew } from '/flach2d/figur_shankscrew_plus.js';
import { baue as baueFelsinsel } from '../orte/felsinsel.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gehen, rennen, knien, sitzen, liegen, hinfallen, aufstehen, gefuehl, schauZu, kopfPunkt, posenFolge, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const MS = 0.45;
const baueSzene = (von) => (b) => {
  const o = b.o, num = (v, d) => (v === undefined ? d : Number(v)), T0 = von <= 1 ? satz(1).start : satz(von).start;
  const opt = { zeit: String(o.zt ?? 'tag') };
  if (o.zy !== undefined) opt.zyklus = [T0 + num(o.zs, 1), Number(o.zy)];
  if (o.n !== undefined) opt.naechte = Number(o.n);
  if (o.en !== undefined) opt.ende = String(o.en);
  if (o.d !== undefined) opt.dampf = Number(o.d);
  if (o.da !== undefined) opt.dampf = [T0 + Number(o.da), T0 + num(o.db, 99)];
  if (o.dox !== undefined) opt.dampfOrt = [Number(o.dox), num(o.doy, 420)];
  if (o.gx !== undefined) opt.gestirn = [Number(o.gx), num(o.gy, 1500)];
  if (o.fl !== undefined) opt.figurenLicht = Number(o.fl);
  const ort = legeOrt(b, baueFelsinsel, opt), A = ort.anker, g = String(o.g ?? 'leer');
  console.log('PRUEF T0=' + T0 + ' opt=' + JSON.stringify(opt) + ' boden=' + ort.boden + ' breite=' + ort.breite + ' hoehe=' + ort.hoehe + ' y0=' + ort.y0 + ' bereich=' + JSON.stringify(ort.bereich)
    + ' ton=' + JSON.stringify(ort.ton) + ' totale=' + JSON.stringify(ort.totale) + ' horizontY=' + ort.horizontY + ' platte=' + JSON.stringify(ort.platte) + ' liege=' + JSON.stringify(ort.liege)
    + ' schichten=' + ort.schichten.map((s) => s.ebene + '/' + s.parallaxe).join(',') + ' anker=' + JSON.stringify(A));
  const F = {};
  const neu = (name, erz, wo, ms, ebene, mehr) => { const [x, y] = typeof wo === 'string' ? A[wo] : wo; F[name] = { x, y, fig: figur(b, erz, { x, y, massstab: ms, ebene, name, ...(mehr ?? {}) }) }; };
  if (['d03', 'knie', 'sitz'].includes(g)) { neu('ace', erstelleAce, 'ace', MS, 62); neu('jinbe', erstelleJinbe, 'jinbe', MS * 0.8, 64); }
  if (['d04', 'geh', 'auf', 'hinf'].includes(g)) { neu('ace', erstelleAce, 'liege_fuss', MS, 66, { schatten: g === 'hinf' || g === 'auf' }); neu('wb', erstelleWhitebeard, g === 'geh' ? [1900, 410] : 'whitebeard', MS * FILM_MASSSTAB, 62); }
  if (g === 'flucht') {
    neu('ace', erstelleAce, [80, 400], MS, 64);
    neu('c3', erstelleShanksCrew, 'flucht_start', MS, 60, { nr: 3 }); neu('c4', erstelleShanksCrew, [-380, 425], MS, 61, { nr: 4 }); neu('c5', erstelleShanksCrew, [-200, 455], MS, 59, { nr: 5 });
  }
  const cam = String(o.tot ?? '0') === '1' ? ort.totale : { x: num(o.cx, 540), y: num(o.cy, 960), zoom: num(o.z, 1) };
  return {
    zeichne(t) {
      ort.zeichne(t);
      const s = t - T0;
      console.log('PRUEF t=' + t.toFixed(3) + ' tau=' + ort.tau(t).toFixed(3) + ' abend=' + ort.abend(t).toFixed(3) + ' nacht=' + ort.nacht(t).toFixed(3) + ' dampfK=' + ort.dampfK(t).toFixed(3) + ' gestirnWelt=' + JSON.stringify(ort.gestirnWelt(cam.x, cam.y, t)));
      for (const [name, { x, y, fig }] of Object.entries(F)) {
        const i = name.length;
        if (g === 'geh' && name === 'wb') gehen(fig, t, { x0: 1900, x1: 1250, t0: T0 + 0.2, t1: T0 + 3.2, y: 410, seed: 4 });
        else if (g === 'flucht' && name !== 'ace') rennen(fig, t, { x0: x, x1: x - 800, t0: T0 + 0.3, t1: T0 + 2.3, y, seed: 2 + i });
        else ruhe(fig, t, { seed: 3 + i });
        if (name === 'ace') {
          if (g === 'd04' || g === 'geh') liegen(fig, 1, { richtung: -1 });
          if (g === 'hinf') hinfallen(fig, t, T0 + 0.5, { richtung: -1 });
          if (g === 'auf') { if (s < 1) liegen(fig, 1, { richtung: -1 }); else aufstehen(fig, t, T0 + 1, { richtung: -1, dauer: 1.5 }); }
          if (g === 'knie') knien(fig, 1, { bein: 'R' });
          if (g === 'sitz') sitzen(fig, y + 12, 1);
          if (g === 'flucht') knien(fig, 1, { bein: 'L' });
        }
        if (name === 'jinbe') { if (g === 'knie') knien(fig, 1, { bein: 'beide' }); if (g === 'sitz') sitzen(fig, y + 12, 1); }
        if (name === 'wb' && g === 'auf') posenFolge(fig, t, [{ t: T0 - 1, pose: 'hand_reichen' }]);
        gefuehl(fig, g === 'flucht' && name !== 'ace' ? 'schreck' : 'ernst');
      }
      if (F.ace && F.jinbe) { schauZu(F.ace.fig, kopfPunkt(F.jinbe.fig)); schauZu(F.jinbe.fig, kopfPunkt(F.ace.fig)); }
      kamera(b, t, [{ t: -1, x: cam.x, y: cam.y, zoom: cam.zoom }]);
      for (const { fig } of Object.values(F)) fertig(fig);
    },
  };
};

export const szenen = [
  { id: 'n6pruefA', von: 1, bis: 6, ut: 'aus', baue: baueSzene(1) },
  { id: 'n6pruefD', von: 53, bis: 59, ut: 'oben', baue: baueSzene(53) },
];
