// _pruef_n3_muellberg.js – Probe des Prüfers für orte/muellberg_brand.js. Nur mit  o=test:pruef_n3_muellberg;ohneut:1
// Frei wählbar: f:<feuer 0…1>  zt:<nacht|abend>  l:<0|1 Leute>  cx:<Kamera x>  cy:<Kamera y>  z:<Zoom>  g:<Figuren-Gruppe>  tot:1 (nimmt ort.totale)
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { erstelleDadan } from '/flach2d/figur_dadan_plus.js';
import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';
import { baue as baueBrand } from '../orte/muellberg_brand.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gefuehl, schauZu, kopfPunkt, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const ERZ = { ace: erstelleAceKind, ruffy: erstelleRuffyKindBerg, sabo: erstelleSaboKind, dadan: erstelleDadan, pirat: erstelleHafenpirat };
// Gruppen: [Erzeuger, Anker oder [x, y], Maßstab, Gefühl, Optionen]
const GRUPPEN = {
  leer: [],
  c03: [['ace', 'ace', 0.55, 'wut'], ['pirat', 'pirat_1', 0.45, 'schreck', { nr: 1 }], ['pirat', 'pirat_2', 0.45, 'schreck', { nr: 2 }], ['pirat', 'pirat_3', 0.45, 'schreck', { nr: 3 }], ['pirat', 'pirat_4', 0.45, 'wut', { nr: 0 }]],
  flucht: [['dadan', 'flucht', 0.45, 'ernst'], ['ace', [-640, 400], 0.55, 'schreck']],
  dadan: [['dadan', 'dadan_ein', 0.45, 'ernst'], ['ace', 'ace', 0.55, 'schreck']],
  ace: [['ace', 'ace', 0.55, 'schreck']],
  b05: [['ace', 'vor_schuppen', 0.55, 'ernst'], ['ruffy', 'ruffy', 0.55, 'traurig']],
  b05drei: [['sabo', 'sabo', 0.55, 'froh'], ['ace', 'vor_schuppen', 0.55, 'ernst'], ['ruffy', 'ruffy', 0.55, 'traurig']],
  c02: [['ace', 'vor_schuppen', 0.55, 'schreck'], ['sabo', 'sabo_weg', 0.55, 'traurig']],
  sabo: [['sabo', 'sabo_weg', 0.55, 'traurig']],
  karren: [['ace', 'karren', 0.55, 'ernst'], ['pirat', 'haufen_r', 0.45, 'wut', { nr: 1 }]],
  haufenl: [['ace', 'haufen_l', 0.55, 'ernst'], ['ruffy', [-700, 400], 0.55, 'froh']],
};

export const szenen = [
  { id: 'n3pruef', von: 1, bis: 6, ut: 'aus',
    baue(b) {
      const o = b.o, num = (v, d) => (v === undefined ? d : Number(v));
      const opt = {};
      if (o.f !== undefined) opt.feuer = Number(o.f);
      if (o.zt !== undefined) opt.zeit = String(o.zt);
      if (o.l !== undefined) opt.leute = String(o.l) !== '0';
      const ort = legeOrt(b, baueBrand, opt), t0 = satz(1).start;
      const G = GRUPPEN[o.g ?? 'leer'];
      if (!G) throw new Error('Gruppe fehlt: ' + o.g);
      const figs = G.map(([erz, wo, ms, gf, mehr], i) => {
        const [x, y] = typeof wo === 'string' ? ort.anker[wo] : wo;
        return { gf, fig: figur(b, ERZ[erz], { x, y, massstab: ms, ebene: 60 + i * 2 + Math.round((440 - y) / 20), name: erz + i, ...(mehr ?? {}) }) };
      });
      const cam = String(o.tot ?? '0') === '1' ? ort.totale : { x: num(o.cx, 540), y: num(o.cy, 960), zoom: num(o.z, 1) };
      console.log('PRUEF ort: boden=' + ort.boden + ' breite=' + ort.breite + ' hoehe=' + ort.hoehe + ' bereich=' + JSON.stringify(ort.bereich) + ' y0=' + ort.y0 + ' feuer=' + ort.feuer + ' nacht=' + ort.nacht + ' ton=' + JSON.stringify(ort.ton) + ' totale=' + JSON.stringify(ort.totale) + ' schichten=' + ort.schichten.map((s) => s.ebene + '/' + s.parallaxe).join(',') + ' anker=' + JSON.stringify(ort.anker));
      return {
        zeichne(t) {
          ort.zeichne(t - t0 + num(o.dt, 0));
          figs.forEach(({ gf, fig }, i) => { ruhe(fig, t, { seed: 3 + i }); gefuehl(fig, gf); const an = figs[(i + 1) % figs.length]?.fig; if (an && an !== fig) schauZu(fig, kopfPunkt(an)); });
          kamera(b, t, [{ t: -1, x: cam.x, y: cam.y, zoom: cam.zoom }]);
          figs.forEach(({ fig }) => fertig(fig));
        },
      };
    } },
];
