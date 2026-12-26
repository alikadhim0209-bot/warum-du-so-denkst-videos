// _pruef_n4_deck.js – Probe des unabhängigen Prüfers für orte/whitebeard_deck.js (N4). Nur mit  o=test:pruef_n4_deck;a:<ansicht>;ohneut:1
// Ändert nichts am Paket. Bildnummer = Sekunde × 30. Die Szene läuft über die Sätze 1–60 (lange Zeit zum Prüfen).
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleMarco } from '/flach2d/figur_marco_plus.js';
import { erstelleThatch } from '/flach2d/figur_thatch_plus.js';
import { erstelleBlackbeard, FILM_MASSSTAB as BB_FM } from '/flach2d/figur_blackbeard_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { satz } from '../motor/zeit.js';
import { ruhe, sitzen, knien, liegen, gehen, posenFolge, fertig, gefuehl, schauZu, kopfPunkt, sitzHoehe } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';
import { Ort } from '../orte/bau_ort.js';

const MS = 0.45;
const ERZ = { ace: erstelleAce, wb: erstelleWhitebeard, marco: erstelleMarco, thatch: erstelleThatch, bb: erstelleBlackbeard };
const FM = { ace: 1, wb: FILM_MASSSTAB, marco: 1, thatch: 1, bb: BB_FM };
// Figur: f (Art), an (Name des Ankers) oder x/y, e (Ebene), dazu: thront (Pose), sitzt (Anker der Sitzfläche), kniet, liegt, geht [x0, x1, t0, t1], pose
const V = {
  // ---- genau die Aufrufe aus dem Bericht
  bericht_sitz: { opt: { teil: 'deck' }, figs: [{ f: 'wb', an: 'sitz', e: 56, thront: 'thronen' }, { f: 'ace', an: 'vor_sitz', e: 64 }], cam: { x: 2000, y: 960, zoom: 1 } },
  bericht_lachen: { opt: { teil: 'deck', zeit: 'nacht', feuer: true }, figs: [{ f: 'wb', an: 'sitz', e: 56, thront: 'lachen' }, { f: 'ace', an: 'vor_sitz', e: 64 }], cam: { x: 2000, y: 960, zoom: 1 } },
  bericht_trinken: { opt: { teil: 'deck', zeit: 'abend', feuer: true }, figs: [{ f: 'wb', an: 'sitz', e: 56, thront: 'trinken' }, { f: 'ace', an: 'vor_sitz', e: 64, kniet: true }], cam: { x: 2000, y: 900, zoom: 1 } },
  bericht_feuer: { opt: { teil: 'deck', zeit: 'abend', feuer: true }, figs: [{ f: 'ace', an: 'am_feuer_l', e: 60, sitzt: 'am_feuer_l_oben' }, { f: 'marco', an: 'marco_steh', e: 62 }, { f: 'wb', an: 'sitz', e: 56, thront: 'thronen' }], cam: { x: 1250, y: 880, zoom: 1 } },
  bericht_liegen: { opt: { teil: 'deck' }, figs: [{ f: 'ace', an: 'liege_fuss', e: 60, liegt: 1, schatten: false }], cam: { x: 400, y: 800, zoom: 1.1 } },
  bericht_bordwand: { opt: { teil: 'bordwand', zeit: 'abend' }, figs: [{ f: 'wb', x: 540, y: 760, e: 56 }, { f: 'ace', x: 980, y: 760, e: 60 }], cam: { x: 740, y: 1060, zoom: 0.9 } },
  // ---- Szenen aus dem Bauplan
  e01: { opt: { teil: 'deck', nacht: [8, 14], striche: [2, 20, 0, 100] }, figs: [{ f: 'ace', an: 'liege_fuss', e: 60, liegt: 1, schatten: false }, { f: 'marco', an: 'netz_zug', e: 56 }], cam: { x: 400, y: 900, zoom: 1 } },
  e01_sitz: { opt: { teil: 'deck', nacht: [8, 14], striche: [2, 20, 0, 100] }, figs: [{ f: 'wb', an: 'sitz', e: 56, thront: 'thronen' }, { f: 'ace', an: 'vor_sitz', e: 64 }], cam: { x: 2000, y: 960, zoom: 1 } },
  e01_striche: { opt: { teil: 'deck', nacht: [8, 14], striche: [2, 20, 0, 100] }, figs: [], cam: { x: -470, y: 1060, zoom: 1.5 } },
  e01_tisch: { opt: { teil: 'deck' }, figs: [{ f: 'ace', x: 1420, y: 400, e: 60 }, { f: 'wb', an: 'sitz', e: 56, thront: 'abwehr' }], cam: { x: 1750, y: 900, zoom: 0.85 } },
  e02_us: { opt: { teil: 'deck', zeit: 'abend', feuer: true }, figs: [{ f: 'ace', an: 'am_feuer_l', e: 62, sitzt: 'am_feuer_l_oben' }, { f: 'marco', an: 'marco_steh', e: 60 }, { f: 'wb', an: 'sitz', e: 56, thront: 'thronen' }, { f: 'thatch', an: 'am_feuer_r', e: 58, sitzt: 'am_feuer_r_oben' }], cam: { x: 1640, y: 1000, zoom: 0.72 } },
  e04_reling: { opt: { teil: 'deck', zeit: 'nacht', feuer: true }, figs: [{ f: 'ace', an: 'reling_steh', e: 60 }], cam: { x: 420, y: 880, zoom: 1.1 } },
  e04_crew: { opt: { teil: 'deck', zeit: 'nacht', feuer: true }, figs: [{ f: 'ace', an: 'am_feuer_l', e: 62, sitzt: 'am_feuer_l_oben' }, { f: 'marco', an: 'crew_l', e: 56, dx: -330 }, { f: 'thatch', an: 'am_feuer_r', e: 60, sitzt: 'am_feuer_r_oben' }, { f: 'bb', an: 'crew_r', e: 54, dx: 60 }], cam: { x: 1380, y: 900, zoom: 0.95 } },
  f01: { opt: { teil: 'deck' }, figs: [{ f: 'bb', x: 560, y: 450, e: 54 }, { f: 'ace', an: 'liege', e: 62 }, { f: 'thatch', an: 'fass_weg_a', e: 52, geht: [-300, 1300, 0.5, 9] }], cam: { x: 420, y: 900, zoom: 0.95 } },
  f02_tuer: { opt: { teil: 'deck' }, figs: [{ f: 'bb', an: 'tuer', e: 52, dy: 30 }, { f: 'thatch', x: -380, y: 400, e: 60 }], cam: { x: -700, y: 960, zoom: 0.95 } },
  f02_tuer_nacht: { opt: { teil: 'deck', zeit: 'nacht', nebel: 0.6 }, figs: [{ f: 'bb', an: 'tuer', e: 52, dy: 30 }], cam: { x: -980, y: 1000, zoom: 1.3 } },
  f02_wand: { opt: { teil: 'wand', nebel: 0.6 }, figs: [], cam: { x: 540, y: 960, zoom: 1 }, licht: true },
  f03: { opt: { teil: 'deck', zeit: 'morgen', halbmast: true }, figs: [{ f: 'wb', an: 'wb_steh', e: 56, pose: 'hand_schulter' }, { f: 'ace', x: 680, y: 400, e: 62 }, { f: 'marco', x: 1150, y: 440, e: 54 }], cam: { x: 560, y: 1000, zoom: 0.85 } },
  f04: { opt: { teil: 'bordwand', zeit: 'abend' }, figs: [{ f: 'wb', an: 'reling_steh', e: 56 }, { f: 'ace', an: 'absprung', e: 74 }], cam: { x: 760, y: 1000, zoom: 0.8 } },
  f04_tag: { opt: { teil: 'bordwand' }, figs: [{ f: 'wb', an: 'reling_steh', e: 56 }, { f: 'ace', x: 900, y: 760, e: 60 }], cam: { x: 700, y: 760, zoom: 1 } },
  e03_segel: { opt: { teil: 'segel' }, figs: [{ f: 'ace', an: 'vor_segel', e: 60 }], cam: { x: 540, y: 1330, zoom: 0.62 } },
  e03_zeichen: { opt: { teil: 'segel' }, figs: [], cam: { x: 540, y: 1720, zoom: 1 } },
  segel_fenster: { opt: { teil: 'segel', zeit: 'abend', nacht: [1.5, 9] }, figs: [{ f: 'ace', an: 'vor_segel', e: 60 }, { f: 'marco', x: 860, y: 420, e: 58 }], cam: { x: 540, y: 960, zoom: 1 } },
  // ---- Standard ganz ohne Optionen, falsche Optionen, absolute Filmzeit
  standard: { opt: {}, figs: [{ f: 'ace', an: 'mitte', e: 60 }, { f: 'marco', x: 200, y: 430, e: 58 }], cam: { x: 540, y: 960, zoom: 1 } },
  falsch: { opt: { teil: 'kombuese', zeit: 'mittag', striche: 999, nebel: 7, sitzH: 0, zeichen: 'riesig', feuer: 'ja' }, figs: [{ f: 'wb', an: 'sitz', e: 56, thront: 'thronen' }], cam: { x: 1700, y: 1100, zoom: 0.62 } },
  abs: { opt: { teil: 'deck', zeit: 'abend', feuer: true }, figs: [{ f: 'ace', an: 'am_feuer_l', e: 60, sitzt: 'am_feuer_l_oben' }], cam: { x: 1300, y: 1100, zoom: 0.7 }, absolut: 300 },
  // ---- Ränder bei Zoom 0,62 und Fahrten
  ecke_lu: { opt: { teil: 'deck', striche: 125 }, figs: [], cam: { x: -989, y: 1148, zoom: 0.62 } },
  ecke_ro: { opt: { teil: 'deck' }, figs: [], cam: { x: 2069, y: 1252, zoom: 0.62 } },
  ecke_ru: { opt: { teil: 'deck', zeit: 'nacht', feuer: true }, figs: [], cam: { x: 2069, y: 1148, zoom: 0.62 } },
  bord_ecke_l: { opt: { teil: 'bordwand' }, figs: [], cam: { x: 11, y: 1148, zoom: 0.62 } },
  bord_ecke_r: { opt: { teil: 'bordwand', zeit: 'nacht' }, figs: [{ f: 'wb', an: 'reling_steh', e: 56 }], cam: { x: 1069, y: 1252, zoom: 0.62 } },
  segel_ecke: { opt: { teil: 'segel' }, figs: [], cam: { x: 411, y: 1252, zoom: 0.62 } },
  wand_ecke: { opt: { teil: 'wand' }, figs: [], cam: { x: 358, y: 1240, zoom: 0.66 } },
  // ---- Anker als Kreuze
  anker_deck_l: { opt: { teil: 'deck', striche: 125 }, figs: [], cam: { x: -400, y: 1150, zoom: 0.62 }, marken: true },
  anker_deck_m: { opt: { teil: 'deck', feuer: true, tisch: true }, figs: [], cam: { x: 1100, y: 1150, zoom: 0.62 }, marken: true },
  anker_deck_r: { opt: { teil: 'deck' }, figs: [], cam: { x: 2069, y: 1150, zoom: 0.62 }, marken: true },
  anker_deck_oben: { opt: { teil: 'deck' }, figs: [], cam: { x: 1000, y: 2200, zoom: 0.8 }, marken: true },
  anker_halbmast: { opt: { teil: 'deck', halbmast: true }, figs: [], cam: { x: 1000, y: 1800, zoom: 0.8 }, marken: true },
  anker_segel: { opt: { teil: 'segel' }, figs: [], cam: { x: 540, y: 1252, zoom: 0.62 }, marken: true },
  anker_wand: { opt: { teil: 'wand' }, figs: [], cam: { x: 700, y: 1240, zoom: 0.66 }, marken: true },
  anker_bord: { opt: { teil: 'bordwand' }, figs: [], cam: { x: 540, y: 1100, zoom: 0.62 }, marken: true },
  // ---- Liegen tiefer auf den Planken (Vergleich zum Anker liege_fuss mit y 400)
  liegen_300: { opt: { teil: 'deck' }, figs: [{ f: 'ace', an: 'liege_fuss', e: 60, liegt: 1, schatten: false, dy: -110 }], cam: { x: 400, y: 800, zoom: 1.1 } },
  // ---- Bordwand: Ace steht auf der Reling auf Ebene 60 (wie in der Probe des Bauers)
  f04_e60: { opt: { teil: 'bordwand', zeit: 'abend' }, figs: [{ f: 'wb', an: 'reling_steh', e: 56 }, { f: 'ace', an: 'absprung', e: 60 }], cam: { x: 860, y: 1100, zoom: 1.2 } },
  // ---- Optionen sitz: false, zeichen: 'gross', leute: false
  ohne: { opt: { teil: 'deck', sitz: false, zeichen: 'gross', leute: false, zeit: 'morgen' }, figs: [{ f: 'ace', x: 620, y: 400, e: 60 }], cam: { x: 1300, y: 1150, zoom: 0.5 } },
  zeichen_gross: { opt: { teil: 'deck', zeichen: 'gross' }, figs: [{ f: 'ace', x: 620, y: 400, e: 60 }], cam: { x: 800, y: 620, zoom: 1.6 } },
  // ---- Sitz in anderer Größe (sitzH 280 = Maßstab 0,50)
  sitz_050: { opt: { teil: 'deck', sitzH: 280 }, ms: 0.5, figs: [{ f: 'wb', an: 'sitz', e: 56, thront: 'thronen' }, { f: 'ace', an: 'vor_sitz', e: 64, kniet: true }], cam: { x: 2000, y: 1000, zoom: 0.9 } },
};

export const szenen = [
  { id: 'pruefn4', von: 1, bis: 60, ut: 'aus',
    baue(b) {
      const A = V[b.o.a ?? 'bericht_sitz'];
      if (!A) throw new Error('Ansicht fehlt: ' + b.o.a);
      const ort = legeOrt(b, baueWbDeck, A.opt), t0 = satz(1).start, AN = ort.anker, ms = A.ms ?? MS;
      console.log('PRUEF ort: teil=' + ort.teil + ' zeit=' + ort.zeit + ' boden=' + ort.boden + ' breite=' + ort.breite + ' hoehe=' + ort.hoehe + ' bereich=' + JSON.stringify(ort.bereich) + ' ton=' + JSON.stringify(ort.ton) + ' sitz=' + JSON.stringify(ort.sitz) + ' sitzkisten=' + JSON.stringify(ort.sitzkisten));
      console.log('PRUEF anker: ' + JSON.stringify(AN));
      console.log('PRUEF schichten: ' + ort.schichten.map((s) => s.ebene + '/' + s.parallaxe).join(' '));
      console.log('PRUEF mehr: ' + Object.keys(ort).join(','));
      const figs = A.figs.map((f, i) => {
        const p = f.an ? AN[f.an] : [f.x, f.y];
        if (!p) throw new Error('Anker fehlt: ' + f.an);
        const x = p[0] + (f.dx ?? 0), y = p[1] + (f.dy ?? 0);
        const fig = figur(b, ERZ[f.f], { x, y, massstab: ms * FM[f.f], ebene: f.e, name: f.f + i, schatten: f.schatten ?? true });
        if (f.f === 'ace') console.log('PRUEF sitzHoehe(ace)=' + sitzHoehe(fig).toFixed(1));
        return { f, fig, x, y };
      });
      let mk = null, lk = null;
      if (A.marken || A.licht) {
        const o2 = new Ort(b, { breite: 6000, hoehe: 4000, y0: -600, boden: 400 }), s = o2.schicht(89, 1), m = s.maler({ kontur: 0, ohneTon: true });
        if (A.marken) {
          for (const [n, p] of Object.entries(AN)) { m.linie([[p[0] - 46, p[1]], [p[0] + 46, p[1]]], 6, 0x30ff50); m.linie([[p[0], p[1] - 46], [p[0], p[1] + 46]], 6, 0x30ff50); }
          m.linie([[-2000, ort.boden], [3200, ort.boden]], 2, 0xff40ff);
          const [x0, y0, x1, y1] = ort.bereich;
          m.linie([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], 6, 0xff2020);
        }
        if (A.licht) { lk = s.knoten(); const ml = s.maler({ eltern: lk, kontur: 0, ohneTon: true }); ml.linie([[-60, 0], [60, 0]], 6, 0x30ff50); ml.linie([[0, -60], [0, 60]], 6, 0x30ff50); }
        mk = o2.fertig({}, {}); for (const s2 of mk.schichten) b.ebene(s2.gruppe, s2.ebene, { parallaxe: s2.parallaxe });
      }
      let gemeldet = false;
      return {
        zeichne(t) {
          const u = A.absolut != null ? A.absolut + (t - t0) : t - t0;
          ort.zeichne(u);
          if (mk) mk.zeichne(u);
          if (lk && ort.lichtMitte) { const p = ort.lichtMitte(u); lk.position.set(p[0], p[1], 0); }
          if (!gemeldet) { gemeldet = true; console.log('PRUEF t=' + u.toFixed(2) + ' nachtK=' + (ort.nachtK ? ort.nachtK(u).toFixed(2) : '-') + ' laterneWinkel=' + (ort.laterneWinkel ? ort.laterneWinkel(u).toFixed(3) : '-') + ' lichtMitte=' + (ort.lichtMitte ? JSON.stringify(ort.lichtMitte(u)) : '-')); }
          figs.forEach(({ f, fig, x, y }, i) => {
            if (f.geht) gehen(fig, t, { x0: f.geht[0], x1: f.geht[1], t0: t0 + f.geht[2], t1: t0 + f.geht[3], y, seed: 5 + i });
            else ruhe(fig, t, { seed: 3 + i, x, y });
            if (f.thront) posenFolge(fig, t, [{ t: -1, pose: f.thront }]);
            if (f.pose) posenFolge(fig, t, [{ t: -1, pose: f.pose }]);
            if (f.sitzt) sitzen(fig, AN[f.sitzt][1], 1);
            if (f.kniet) knien(fig, 1, { bein: 'R' });
            if (f.liegt) liegen(fig, 1, { richtung: f.liegt });
            gefuehl(fig, 'neutral');
          });
          if (figs.length > 1 && !figs[1].f.liegt) schauZu(figs[1].fig, kopfPunkt(figs[0].fig));
          kamera(b, t, [{ t: -1, x: A.cam.x, y: A.cam.y, zoom: A.cam.zoom }]);
          for (const { fig } of figs) fertig(fig);
        },
      };
    } },
];
