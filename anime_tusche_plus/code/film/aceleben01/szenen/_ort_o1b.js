// _ort_o1b.js – Probebilder der Orte von Agent o1b: kneipe_fuschia, meer (alle Varianten), corvo_berg (alle Teile). Aufruf: o=test:ort_o1b;a:kneipe | a:meer | a:corvo
// Eine Szene zeigt die Ansichten nacheinander (je 1,5 s, harter Schnitt). Bilder bei Start+0,3 s und Start+1,3 s (1 s Abstand = Beleg für Bewegung).
import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';
import { erstelleShanks } from '/flach2d/figur_shanks_plus.js';
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { ruhe, gefuehl, fertig } from '../motor/bewegung_plus.js';
import { satz } from '../motor/zeit.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const K = (x, y, ms = 0.55) => ({ f: 'kind', x, y, ms });
const S = (x, y, ms = 0.42) => ({ f: 'shanks', x, y, ms });
const R = (x, y, ms = 0.42) => ({ f: 'ruffy', x, y, ms });
const ERZ = { kind: erstelleRuffyKind, shanks: erstelleShanks, ruffy: erstelleRuffy };
export const DAUER = 1.5;

export const LISTEN = {
  kneipe: { ort: 'kneipe_fuschia', v: [
    { n: 'saal', opt: {}, figs: [S(900, 360), K(1100, 350)], cam: { x: 900, y: 850, zoom: 1.0 } },
    { n: 'theke', opt: {}, figs: [S(1450, 350), K(1180, 340)], cam: { x: 1500, y: 880, zoom: 1.0 } },
    { n: 'tuer', opt: { tuer: 3.6 }, figs: [R(-100, 360)], cam: { x: -150, y: 850, zoom: 1.0 } },
    { n: 'ecke', opt: {}, figs: [K(1850, 350)], cam: { x: 2050, y: 800, zoom: 1.0 } },
    { n: 'tisch2', opt: {}, figs: [S(-700, 360)], cam: { x: -800, y: 850, zoom: 1.0 } },
    { n: 'schild', opt: {}, figs: [], cam: { x: 1500, y: 1250, zoom: 0.8 } },
  ] },
  meer: { ort: 'meer', v: [
    { n: 'tag_boot', opt: { zeit: 'tag', boot: true }, figs: [K(540, 392, 0.5)], cam: { x: 540, y: 960, zoom: 1.0 } },
    { n: 'abend_stadt', opt: { zeit: 'abend', stadt: true }, figs: [], cam: { x: 540, y: 960, zoom: 1.0 } },
    { n: 'sturm_saeule', opt: { zeit: 'sturm', saeule: true }, figs: [], cam: { x: 600, y: 1100, zoom: 1.0 } },
    { n: 'nacht_fontaene', opt: { zeit: 'nacht', fontaene: 4.9 }, figs: [], cam: { x: 540, y: 960, zoom: 1.0 } },
    { n: 'strudel', opt: { zeit: 'abend', strudel: true }, figs: [], cam: { x: 540, y: 800, zoom: 1.0 } },
    { n: 'rauch', opt: { zeit: 'rauch' }, figs: [K(540, 380, 0.5)], cam: { x: 540, y: 960, zoom: 1.0 } },
    { n: 'unter_steg', opt: { zeit: 'unter', teil: 'steg' }, figs: [], cam: { x: 540, y: 1000, zoom: 1.0 } },
    { n: 'unter_schiff', opt: { zeit: 'unter', teil: 'schiff', uboot: [11.0, 12.0] }, figs: [], cam: { x: 600, y: 1000, zoom: 1.0 } },
    { n: 'oben', opt: { sicht: 'oben' }, figs: [], cam: { x: 540, y: 960, zoom: 1.0 } },
    { n: 'tag_hoch', opt: { zeit: 'tag' }, figs: [K(540, 380, 0.5)], cam: { x: 540, y: 960, zoom: 1.0 } },
  ] },
  corvo: { ort: 'corvo_berg', v: [
    { n: 'huette', opt: { teil: 'huette' }, figs: [K(1500, 440, 0.55), R(1250, 430, 0.42)], cam: { x: 1550, y: 850, zoom: 1.0 } },
    { n: 'huette_weit', opt: { teil: 'huette' }, figs: [], cam: { x: 1300, y: 1150, zoom: 0.62 } },
    { n: 'wald', opt: { teil: 'wald' }, figs: [K(540, 360, 0.55)], cam: { x: 640, y: 850, zoom: 1.0 } },
    { n: 'schlucht', opt: { teil: 'schlucht' }, figs: [K(720, 500, 0.5)], cam: { x: 720, y: 900, zoom: 1.0 } },
    { n: 'fluss', opt: { teil: 'fluss' }, figs: [K(540, 380, 0.55)], cam: { x: 540, y: 750, zoom: 1.0 } },
    { n: 'dornen', opt: { teil: 'dornen' }, figs: [K(540, 380, 0.55)], cam: { x: 540, y: 800, zoom: 1.0 } },
    { n: 'baumhaus', opt: { teil: 'baumhaus' }, figs: [K(1100, 360, 0.5)], cam: { x: 800, y: 900, zoom: 0.9 } },
    { n: 'lichtung', opt: { teil: 'lichtung' }, figs: [K(250, 360, 0.5), R(850, 360, 0.42)], cam: { x: 540, y: 850, zoom: 1.0 } },
    { n: 'klippe', opt: { teil: 'klippe', zeit: 'abend' }, figs: [K(400, 340, 0.55), K(760, 340, 0.5)], cam: { x: 540, y: 900, zoom: 1.0 } },
  ] },
};

export const szenen = [
  { id: 'o1btest', von: 1, bis: 11, ut: 'aus',
    async baue(b) {
      const L = LISTEN[b.o.a ?? 'kneipe'];
      if (!L) throw new Error('Liste fehlt: ' + b.o.a);
      const { baue } = await import(`../orte/${L.ort}.js`);
      const cache = new Map(), orte = [];
      const holeOrt = (opt) => { const k = JSON.stringify(opt); if (!cache.has(k)) { const ort = legeOrt(b, baue, opt); cache.set(k, ort); orte.push(ort); } return cache.get(k); };
      const views = L.v.map((v, i) => ({ ...v, t0: i * DAUER, ort: holeOrt(v.opt), figs: v.figs.map((f, j) => ({ f, fig: figur(b, ERZ[f.f], { x: f.x, y: f.y, massstab: f.ms, ebene: 60 + j * 2, name: `f${i}_${j}` }) })) }));
      const T0 = satz(1).start, cams = [{ t: -1, ...views[0].cam }, ...views.slice(1).map((v) => ({ t: T0 + v.t0, ...v.cam }))];
      return {
        zeichne(t0) {
          const t = t0 - T0, ai = Math.max(0, Math.min(views.length - 1, Math.floor(t / DAUER)));
          orte.forEach((o) => { const an = o === views[ai].ort; o.schichten.forEach((s) => { (s.gruppe ?? s.figur?.wurzel).visible = an; }); });
          views[ai].ort.zeichne(t);
          views.forEach((v, i) => v.figs.forEach(({ f, fig }, j) => { ruhe(fig, t, { seed: 3 + j, x: i === ai ? f.x : -9000, y: f.y }); gefuehl(fig, j ? 'froh' : 'neutral'); fertig(fig); }));
          kamera(b, t0, cams);
        },
      };
    } },
];
