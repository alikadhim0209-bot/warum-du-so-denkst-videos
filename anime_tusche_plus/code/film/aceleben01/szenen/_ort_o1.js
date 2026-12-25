// _ort_o1.js – Probebilder der Orte von Agent o1 (nur mit  o=test:ort_o1;a:<ansicht> ). Eine Szene, Ort + Figur(en) im richtigen Maßstab am Anker.
// Ansichten: siehe ANSICHTEN unten (a:deck_mitte, a:fuschia_steg, a:meer_tag …). Bildnummer = Sekunde × 30 (Szene läuft von 0 bis ca. 7 s).
import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';
import { erstelleShanks } from '/flach2d/figur_shanks_plus.js';
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gehen, gefuehl, fertig, sprechen } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const K = (x, y, ms = 0.55, o = {}) => ({ f: 'kind', x, y, ms, ...o });
const S = (x, y, ms = 0.42, o = {}) => ({ f: 'shanks', x, y, ms, ...o });
const R = (x, y, ms = 0.42, o = {}) => ({ f: 'ruffy', x, y, ms, ...o });
const ERZ = { kind: (b, o) => erstelleRuffyKind(b.stil, o), shanks: erstelleShanks, ruffy: erstelleRuffy };
const ERZEUGER = { kind: erstelleRuffyKind, shanks: erstelleShanks, ruffy: erstelleRuffy };

// ort: Datei in orte/, opt: Optionen des Orts, figs: Figuren (Fuß = x, y), cam: { x, y, zoom }
export const ANSICHTEN = {
  // ---- Red Force
  deck_mitte: { ort: 'redforce_deck', opt: {}, figs: [K(700, 350), S(330, 340)], cam: { x: 520, y: 840, zoom: 1.15 } },
  deck_bug: { ort: 'redforce_deck', opt: {}, figs: [K(1330, 350, 0.55), S(1130, 340)], cam: { x: 1500, y: 900, zoom: 1.0 } },
  deck_heck: { ort: 'redforce_deck', opt: {}, figs: [S(-300, 350)], cam: { x: -550, y: 860, zoom: 1.0 } },
  deck_weit: { ort: 'redforce_deck', opt: {}, figs: [K(700, 350), S(330, 340)], cam: { x: 600, y: 1400, zoom: 0.55 } },
  deck_planke: { ort: 'redforce_deck', opt: {}, figs: [K(880, 380, 0.55)], cam: { x: 880, y: 800, zoom: 1.2 } },
  deck_abend: { ort: 'redforce_deck', opt: { zeit: 'abend' }, figs: [K(700, 350), S(330, 340)], cam: { x: 520, y: 840, zoom: 1.15 } },
  bug: { ort: 'redforce_deck', opt: { teil: 'bug' }, figs: [K(540, 600, 0.6)], cam: { x: 620, y: 1250, zoom: 0.8 } },
  aussen: { ort: 'redforce_deck', opt: { teil: 'aussen' }, figs: [], cam: { x: 1000, y: 880, zoom: 0.62 } },
  // ---- Fuschia
  hafen_steg: { ort: 'fuschia_hafen', opt: {}, figs: [S(1130, 380), K(1290, 380, 0.5)], cam: { x: 1180, y: 840, zoom: 1.0 } },
  hafen_weit: { ort: 'fuschia_hafen', opt: {}, figs: [], cam: { x: 1000, y: 1060, zoom: 0.58 } },
  hafen_strand: { ort: 'fuschia_hafen', opt: {}, figs: [K(-120, 370, 0.55)], cam: { x: -120, y: 820, zoom: 1.0 } },
  hafen_platz: { ort: 'fuschia_hafen', opt: {}, figs: [K(1700, 380, 0.55), R(1500, 370)], cam: { x: 1750, y: 840, zoom: 1.0 } },
  hafen_kante: { ort: 'fuschia_hafen', opt: {}, figs: [K(1150, 380, 0.55)], cam: { x: 1150, y: 520, zoom: 1.2 } },
  hafen_morgen: { ort: 'fuschia_hafen', opt: { zeit: 'morgen' }, figs: [S(1130, 380), K(1290, 380, 0.5)], cam: { x: 1180, y: 840, zoom: 1.0 } },
  hafen_abend: { ort: 'fuschia_hafen', opt: { zeit: 'abend' }, figs: [S(1130, 380), K(1290, 380, 0.5)], cam: { x: 1180, y: 840, zoom: 1.0 } },
  // ---- Kneipe
  kneipe_saal: { ort: 'kneipe_fuschia', opt: {}, figs: [S(900, 360), K(1100, 350, 0.55)], cam: { x: 900, y: 850, zoom: 1.0 } },
  kneipe_tuer: { ort: 'kneipe_fuschia', opt: {}, figs: [R(-100, 360)], cam: { x: -150, y: 850, zoom: 1.0 } },
  kneipe_theke: { ort: 'kneipe_fuschia', opt: {}, figs: [S(1400, 350), K(1200, 350, 0.55)], cam: { x: 1500, y: 880, zoom: 1.0 } },
  kneipe_ecke: { ort: 'kneipe_fuschia', opt: {}, figs: [K(2050, 350, 0.55)], cam: { x: 2050, y: 800, zoom: 1.0 } },
  // ---- Meer
  meer_tag: { ort: 'meer', opt: { zeit: 'tag' }, figs: [K(540, 380, 0.5)], cam: { x: 540, y: 960, zoom: 1.0 } },
  meer_abend: { ort: 'meer', opt: { zeit: 'abend', stadt: true }, figs: [K(540, 380, 0.5)], cam: { x: 540, y: 960, zoom: 1.0 } },
  meer_sturm: { ort: 'meer', opt: { zeit: 'sturm' }, figs: [K(540, 380, 0.5)], cam: { x: 540, y: 960, zoom: 1.0 } },
  meer_nacht: { ort: 'meer', opt: { zeit: 'nacht' }, figs: [K(540, 380, 0.5)], cam: { x: 540, y: 960, zoom: 1.0 } },
  meer_strudel: { ort: 'meer', opt: { zeit: 'strudel' }, figs: [], cam: { x: 540, y: 800, zoom: 1.0 } },
  meer_rauch: { ort: 'meer', opt: { zeit: 'rauch' }, figs: [K(540, 380, 0.5)], cam: { x: 540, y: 960, zoom: 1.0 } },
  meer_unter: { ort: 'meer', opt: { zeit: 'unter' }, figs: [], cam: { x: 540, y: 960, zoom: 1.0 } },
  // ---- Corvo-Berg, Schuppen, Alvida, Marinehof
  corvo_huette: { ort: 'corvo_berg', opt: { teil: 'huette' }, figs: [K(900, 360, 0.55)], cam: { x: 1000, y: 850, zoom: 1.0 } },
  corvo_wald: { ort: 'corvo_berg', opt: { teil: 'wald' }, figs: [K(600, 360, 0.55)], cam: { x: 700, y: 850, zoom: 1.0 } },
  corvo_schlucht: { ort: 'corvo_berg', opt: { teil: 'schlucht' }, figs: [K(540, 520, 0.5)], cam: { x: 540, y: 900, zoom: 1.0 } },
  corvo_baumhaus: { ort: 'corvo_berg', opt: { teil: 'baumhaus' }, figs: [K(500, 360, 0.5)], cam: { x: 600, y: 900, zoom: 1.0 } },
  corvo_lichtung: { ort: 'corvo_berg', opt: { teil: 'lichtung' }, figs: [K(540, 360, 0.5)], cam: { x: 540, y: 880, zoom: 1.0 } },
  corvo_klippe: { ort: 'corvo_berg', opt: { teil: 'klippe', zeit: 'abend' }, figs: [K(500, 340, 0.55)], cam: { x: 620, y: 900, zoom: 1.0 } },
  schuppen: { ort: 'muellberg_schuppen', opt: {}, figs: [K(700, 330, 0.55)], cam: { x: 760, y: 850, zoom: 1.0 } },
  alvida: { ort: 'alvida_schiff', opt: {}, figs: [R(600, 350)], cam: { x: 700, y: 880, zoom: 1.0 } },
  marinehof: { ort: 'marinehof', opt: {}, figs: [R(700, 360)], cam: { x: 700, y: 880, zoom: 1.0 } },
};

export const szenen = [
  { id: 'o1test', von: 1, bis: 3, ut: 'aus',
    async baue(b) {
      const A = ANSICHTEN[b.o.a ?? 'deck_mitte'];
      if (!A) throw new Error('Ansicht fehlt: ' + b.o.a);
      const { baue } = await import(`../orte/${A.ort}.js`);
      const ort = legeOrt(b, baue, A.opt);
      const figs = A.figs.map((f, i) => ({ f, fig: figur(b, ERZEUGER[f.f], { x: f.x, y: f.y, massstab: f.ms, ebene: 60 + i * 2, name: 'f' + i, ...(f.opt ?? {}) }) }));
      return {
        zeichne(t) {
          ort.zeichne(t);
          figs.forEach(({ f, fig }, i) => { ruhe(fig, t, { seed: 3 + i }); gefuehl(fig, i ? 'froh' : 'neutral'); fertig(fig); });
          kamera(b, t, [{ t: -1, x: A.cam.x, y: A.cam.y, zoom: A.cam.zoom }]);
        },
      };
    } },
];
