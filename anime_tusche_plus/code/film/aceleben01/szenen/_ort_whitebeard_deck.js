// _ort_whitebeard_deck.js – Probebilder für den Ort N4 „Deck von Whitebeards Schiff“ (orte/whitebeard_deck.js).
// Aufruf (aus code/):
//   node render/render.mjs film/aceleben01 --bild 30 --param "o=test:ort_whitebeard_deck;ohneut:1;a:<ansicht>" --aus ausgabe/aceleben01/n4_deck/<name>.png
// Ansichten: siehe ANSICHTEN (a:deck, a:deck_sitz, a:deck_nacht_feuer, a:segel, a:wand, a:bordwand_abend …). Ohne a: gilt 'deck'.
// Die Szene läuft ab satz(1).start. Der Ort bekommt die Zeit ab Szenenbeginn (t − T0). Bild 30 und Bild 60 liegen 1 Sekunde auseinander.
// Zeitfenster in den Optionen (nacht, striche) stehen darum hier in Sekunden ab Szenenbeginn.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB } from '/flach2d/figur_whitebeard_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { satz } from '../motor/zeit.js';
import { ruhe, sitzen, knien, liegen, gefuehl, schauZu, posenFolge, fertig, kopfPunkt, sitzHoehe } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const MS = 0.45;                                                                              // Szenen-Maßstab von Ace: rund 706 px ohne Hut
const ERZ = { ace: erstelleAce, garp: erstelleGarp, wb: erstelleWhitebeard };
const A = (x, y, o = {}) => ({ f: 'ace', x, y, ms: MS, ...o });
const G = (x, y, o = {}) => ({ f: 'garp', x, y, ms: 0.62 * MS, ...o });                       // Garp steht für einen Mann der Crew (rund 680 px)
const W = (x, y, o = {}) => ({ f: 'wb', x, y, ms: MS * FILM_MASSSTAB, ebene: 56, ...o });     // Whitebeard im Film-Maßstab

// opt: Optionen des Orts · figs: Figuren (Fuß = x, y) · cam: { x, y, zoom }
export const ANSICHTEN = {
  // ---- Deck, leer, je Tageszeit
  deck: { opt: { teil: 'deck' }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  deck_abend: { opt: { teil: 'deck', zeit: 'abend', feuer: true }, figs: [], cam: { x: 1380, y: 960, zoom: 1 } },
  deck_nacht: { opt: { teil: 'deck', zeit: 'nacht', feuer: true }, figs: [], cam: { x: 1380, y: 960, zoom: 1 } },
  deck_morgen: { opt: { teil: 'deck', zeit: 'morgen', halbmast: true }, figs: [], cam: { x: 700, y: 960, zoom: 1 } },
  deck_weit: { opt: { teil: 'deck', striche: 104 }, figs: [], cam: { x: 540, y: 1150, zoom: 0.62 } },
  deck_weit_r: { opt: { teil: 'deck' }, figs: [W(2230, 400, { thront: true })], cam: { x: 1900, y: 1150, zoom: 0.62 } },
  deck_weit_nacht: { opt: { teil: 'deck', zeit: 'nacht', feuer: true }, figs: [W(2230, 400, { thront: true })], cam: { x: 1500, y: 1150, zoom: 0.62 } },
  deck_weit_morgen: { opt: { teil: 'deck', zeit: 'morgen', halbmast: true }, figs: [], cam: { x: 760, y: 1250, zoom: 0.62 } },
  // ---- Deck mit Figuren
  deck_sitz: { opt: { teil: 'deck' }, figs: [W(2230, 400, { thront: true }), A(1790, 400, { ebene: 64 })], cam: { x: 2060, y: 960, zoom: 1 } },
  deck_sitz_gross: { opt: { teil: 'deck', sitzH: 308, leute: false }, figs: [{ f: 'wb', x: 2230, y: 400, ms: 0.55 * FILM_MASSSTAB, ebene: 56, thront: true }, { f: 'ace', x: 1730, y: 400, ms: 0.55, ebene: 64 }], cam: { x: 2060, y: 1060, zoom: 0.86 } },
  deck_ohne_sitz: { opt: { teil: 'deck', sitz: false, feuer: true, tisch: true, zeit: 'abend' }, figs: [], cam: { x: 1900, y: 1150, zoom: 0.62 } },
  deck_sitz_leer: { opt: { teil: 'deck' }, figs: [], cam: { x: 2150, y: 960, zoom: 1 } },
  deck_knien: { opt: { teil: 'deck' }, figs: [W(2230, 400, { thront: true }), A(1790, 400, { ebene: 64, kniet: true })], cam: { x: 2000, y: 900, zoom: 1.05 } },
  deck_liege: { opt: { teil: 'deck' }, figs: [A(-90, 400, { ebene: 60, liegt: 1, schatten: false }), G(880, 420, { ebene: 58 })], cam: { x: 400, y: 900, zoom: 1 } },
  deck_kiste: { opt: { teil: 'deck', zeichen: 'klein' }, figs: [A(680, 400, { ebene: 60 }), G(970, 400, { ebene: 62 })], cam: { x: 800, y: 900, zoom: 1 } },
  deck_zeichen: { opt: { teil: 'deck', zeichen: 'gross' }, figs: [], cam: { x: 860, y: 560, zoom: 2.2 } },
  deck_tuer: { opt: { teil: 'deck', striche: 104 }, figs: [G(-980, 430, { ebene: 60 })], cam: { x: -760, y: 960, zoom: 1 } },
  deck_striche: { opt: { teil: 'deck', striche: [0.5, 2.5, 0, 104] }, figs: [], cam: { x: -470, y: 1060, zoom: 1.7 } },
  deck_feuer: { opt: { teil: 'deck', zeit: 'abend', feuer: true }, figs: [A(1200, 385, { ebene: 60, sitzt: 590 }), G(970, 400, { ebene: 62 }), W(2230, 400, { thront: true })], cam: { x: 1250, y: 880, zoom: 1 } },
  deck_feuer_weit: { opt: { teil: 'deck', zeit: 'abend', feuer: true }, figs: [W(2230, 400, { thront: true }), A(1200, 385, { ebene: 60, sitzt: 590 })], cam: { x: 1760, y: 1100, zoom: 0.62 } },
  deck_nacht_feuer: { opt: { teil: 'deck', zeit: 'nacht', feuer: true }, figs: [A(1200, 385, { ebene: 60, sitzt: 590 }), G(1560, 385, { ebene: 62, sitzt: 590 })], cam: { x: 1380, y: 880, zoom: 1 } },
  deck_nacht_sitz: { opt: { teil: 'deck', zeit: 'nacht', feuer: true }, figs: [W(2230, 400, { thront: true }), A(1790, 400, { ebene: 64 })], cam: { x: 2060, y: 960, zoom: 1 } },
  deck_nacht_reling: { opt: { teil: 'deck', zeit: 'nacht', feuer: true }, figs: [A(300, 430, { ebene: 60 })], cam: { x: 380, y: 900, zoom: 1 } },
  deck_fenster: { opt: { teil: 'deck', nacht: [1.5, 9] }, figs: [W(2230, 400, { thront: true }), A(1790, 400, { ebene: 64 })], cam: { x: 2060, y: 960, zoom: 1 } },   // Bild 30: Tag, Bild 60: Nacht
  deck_morgen_fig: { opt: { teil: 'deck', zeit: 'morgen', halbmast: true }, figs: [A(680, 400, { ebene: 62 }), W(240, 410, { ebene: 56 })], cam: { x: 520, y: 1000, zoom: 0.9 } },
  deck_nebel: { opt: { teil: 'deck', zeit: 'nacht', nebel: 1 }, figs: [G(540, 400, { ebene: 60 })], cam: { x: 540, y: 960, zoom: 1 } },
  deck_bug: { opt: { teil: 'deck' }, figs: [], cam: { x: 2400, y: 960, zoom: 1 } },
  deck_tisch: { opt: { teil: 'deck' }, figs: [A(1420, 400, { ebene: 60 })], cam: { x: 1500, y: 900, zoom: 1 } },
  // ---- Segel
  segel: { opt: { teil: 'segel' }, figs: [], cam: { x: 540, y: 1500, zoom: 1 } },
  segel_weit: { opt: { teil: 'segel' }, figs: [A(540, 400, { ebene: 60 })], cam: { x: 540, y: 1280, zoom: 0.62 } },
  segel_unten: { opt: { teil: 'segel' }, figs: [A(540, 400, { ebene: 60 }), G(900, 420, { ebene: 58 })], cam: { x: 540, y: 960, zoom: 1 } },
  segel_abend: { opt: { teil: 'segel', zeit: 'abend' }, figs: [], cam: { x: 540, y: 1280, zoom: 0.62 } },
  segel_nacht: { opt: { teil: 'segel', zeit: 'nacht' }, figs: [], cam: { x: 540, y: 1280, zoom: 0.62 } },
  segel_morgen: { opt: { teil: 'segel', zeit: 'morgen' }, figs: [], cam: { x: 540, y: 1280, zoom: 0.62 } },
  // ---- Wand
  wand_tag: { opt: { teil: 'wand', zeit: 'tag' }, figs: [], cam: { x: 760, y: 1100, zoom: 0.66 } },
  wand_morgen: { opt: { teil: 'wand', zeit: 'morgen' }, figs: [], cam: { x: 760, y: 1100, zoom: 0.66 } },
  wand: { opt: { teil: 'wand' }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  wand_fig: { opt: { teil: 'wand', nebel: 0.8 }, figs: [A(330, 400, { ebene: 60 }), G(760, 400, { ebene: 62 })], cam: { x: 540, y: 960, zoom: 1 } },
  wand_blatt: { opt: { teil: 'wand', nebel: 0.6 }, figs: [W(760, 410, { ebene: 56 }), A(300, 400, { ebene: 60 })], cam: { x: 600, y: 1000, zoom: 0.9 } },
  wand_weit: { opt: { teil: 'wand', nebel: 0.8 }, figs: [], cam: { x: 760, y: 1100, zoom: 0.66 } },
  wand_boden: { opt: { teil: 'wand', nebel: 0.6 }, figs: [], cam: { x: 600, y: 520, zoom: 1.5 } },
  wand_abend: { opt: { teil: 'wand', zeit: 'abend' }, figs: [], cam: { x: 760, y: 1100, zoom: 0.66 } },
  // ---- Bordwand
  bordwand: { opt: { teil: 'bordwand' }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  bordwand_abend: { opt: { teil: 'bordwand', zeit: 'abend' }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  bordwand_fig: { opt: { teil: 'bordwand', zeit: 'abend' }, figs: [W(540, 760, { ebene: 56 }), A(980, 760, { ebene: 60 })], cam: { x: 740, y: 1060, zoom: 0.9 } },
  bordwand_weit: { opt: { teil: 'bordwand', zeit: 'abend' }, figs: [W(540, 760, { ebene: 56 }), A(980, 1010, { ebene: 60 })], cam: { x: 700, y: 1150, zoom: 0.62 } },
  bordwand_nacht: { opt: { teil: 'bordwand', zeit: 'nacht' }, figs: [W(540, 760, { ebene: 56 })], cam: { x: 540, y: 1060, zoom: 0.9 } },
  bordwand_morgen: { opt: { teil: 'bordwand', zeit: 'morgen', nebel: 0.7 }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
};

export const szenen = [
  { id: 'n4test', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const AN = ANSICHTEN[b.o.a ?? 'deck'];
      if (!AN) throw new Error('Ansicht fehlt: ' + b.o.a);
      const ort = legeOrt(b, baueWbDeck, AN.opt);
      const figs = AN.figs.map((f, i) => ({ f, fig: figur(b, ERZ[f.f], { x: f.x, y: f.y, massstab: f.ms, ebene: f.ebene ?? 60 + i * 2, name: f.f + i, schatten: f.schatten ?? true, ...(f.opt ?? {}) }) }));
      const t0 = satz(1).start;
      for (const { f, fig } of figs) if (f.f === 'ace') console.log('Probe: sitzHoehe(ace) = ' + sitzHoehe(fig).toFixed(1) + ' px, Sitzkiste = 190 px');
      console.log('Probe: Anker ' + JSON.stringify(ort.anker));
      return {
        zeichne(t) {
          ort.zeichne(t - t0);
          figs.forEach(({ f, fig }, i) => {
            ruhe(fig, t, { seed: 3 + i, x: f.x, y: f.y });
            if (f.thront) posenFolge(fig, t, [{ t: -1, pose: 'thronen' }]);
            if (f.sitzt) sitzen(fig, f.sitzt, 1);
            if (f.kniet) knien(fig, 1, { bein: 'R' });
            if (f.liegt) liegen(fig, 1, { richtung: f.liegt });
            gefuehl(fig, 'neutral');
          });
          if (figs.length > 1) { schauZu(figs[1].fig, kopfPunkt(figs[0].fig)); }
          kamera(b, t, [{ t: -1, x: AN.cam.x, y: AN.cam.y, zoom: AN.cam.zoom }]);
          for (const { fig } of figs) fertig(fig);
        },
      };
    } },
];
