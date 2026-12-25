// _ort_o1c.js – Probebilder der Orte von Agent o1c: muellberg_schuppen, alvida_schiff, marinehof (nur mit  o=test:ort_o1c;a:<ansicht> ).
// Eine Szene (0…3 s), Ort + Figuren im richtigen Maßstab an den Ankern. Bildnummer = Sekunde × 30.
import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { erstelleCorby, erstelleAlvida } from '/flach2d/figur_corby_plus.js';
import { erstelleSaboKind as erstelleSabo } from '/flach2d/figur_sabokind_plus.js';
import { ruhe, gefuehl, fertig, schauZu } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const E = { kind: erstelleRuffyKind, ace: erstelleAceKind, ruffy: erstelleRuffy, zoro: erstelleZoro, corby: erstelleCorby, alvida: erstelleAlvida, sabo: erstelleSabo };
const F = (f, x, y, ms = 0.5, o = {}) => ({ f, x, y, ms, ...o });

export const ANSICHTEN = {
  // ---- Schuppen (Boden 400; Ruffy hängt am Seil [560,1128])
  schuppen: { ort: 'muellberg_schuppen', opt: {}, figs: [F('kind', 560, 500, 0.55)], cam: { x: 600, y: 900, zoom: 1.0 } },
  schuppen_weit: { ort: 'muellberg_schuppen', opt: {}, figs: [F('kind', 560, 500, 0.55)], cam: { x: 540, y: 1100, zoom: 0.55 } },
  schuppen_bruch: { ort: 'muellberg_schuppen', opt: { bruch: 1.0 }, figs: [F('kind', 560, 500, 0.55), F('ace', 760, 380, 0.5), F('sabo', 900, 370, 0.5)], cam: { x: 700, y: 900, zoom: 1.0 } },
  schuppen_bruch_leer: { ort: 'muellberg_schuppen', opt: { bruch: 0.5 }, figs: [], cam: { x: 700, y: 800, zoom: 0.8 } },
  schuppen_schatten: { ort: 'muellberg_schuppen', opt: { teil: 'schatten' }, figs: [], cam: { x: 600, y: 980, zoom: 0.85 } },
  // ---- Alvida
  alvida: { ort: 'alvida_schiff', opt: {}, figs: [F('ruffy', 640, 400, 0.42), F('alvida', 1050, 400, 0.45), F('corby', 250, 400, 0.4)], cam: { x: 640, y: 880, zoom: 1.0 } },
  alvida_unten: { ort: 'alvida_schiff', opt: {}, figs: [F('alvida', 700, 420, 0.5)], cam: { x: 700, y: 760, zoom: 1.0 } },
  alvida_weit: { ort: 'alvida_schiff', opt: {}, figs: [F('corby', 560, 400, 0.45), F('ruffy', 330, 380, 0.45)], cam: { x: 540, y: 960, zoom: 0.62 } },
  // ---- Marinehof
  hof: { ort: 'marinehof', opt: {}, figs: [F('ruffy', 840, 420, 0.4), F('corby', 350, 390, 0.36)], cam: { x: 600, y: 900, zoom: 1.0 } },
  hof_pfahl: { ort: 'marinehof', opt: {}, figs: [F('zoro', 540, 400, 0.44)], cam: { x: 540, y: 880, zoom: 1.0 } },
  hof_weit: { ort: 'marinehof', opt: {}, figs: [], cam: { x: 540, y: 1250, zoom: 0.55 } },
  hof_aussen: { ort: 'marinehof', opt: { teil: 'aussen' }, figs: [], cam: { x: 540, y: 1000, zoom: 0.55 } },
  hof_mauer: { ort: 'marinehof', opt: {}, figs: [], cam: { x: 540, y: 900, zoom: 0.75, tief: true } },
  hof_tor: { ort: 'marinehof', opt: {}, figs: [F('ruffy', 520, 380, 0.42)], cam: { x: 340, y: 780, zoom: 1.0 } },
};

export const szenen = [
  { id: 'o1ctest', von: 1, bis: 3, ut: 'aus',
    async baue(b) {
      const A = ANSICHTEN[b.o.a ?? 'schuppen'];
      if (!A) throw new Error('Ansicht fehlt: ' + b.o.a);
      const { baue } = await import(`../orte/${A.ort}.js`);
      const ort = legeOrt(b, baue, A.opt);
      const figs = A.figs.map((f, i) => ({ f, fig: figur(b, E[f.f], { x: f.x, y: f.y, massstab: f.ms, ebene: 60 + i * 2, name: 'f' + i }) }));
      return {
        zeichne(t) {
          ort.zeichne(t);
          figs.forEach(({ f, fig }, i) => { ruhe(fig, t, { seed: 3 + i }); gefuehl(fig, 'neutral'); fertig(fig); });
          kamera(b, t, [{ t: -1, x: A.cam.x, y: A.cam.y, zoom: A.cam.zoom }]);
        },
      };
    } },
];
