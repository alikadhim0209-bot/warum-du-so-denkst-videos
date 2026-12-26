// _pruef_luecken_orte.js – Prüfstand des unabhängigen Prüfers für das Paket „luecken_orte“ (aceleben01).
// Aufruf (aus code/): node render/render.mjs film/aceleben01 --bild N --param "o=test:pruef_luecken_orte;ohneut:1;fall:<name>" --aus ausgabe/aceleben01/pruef_luecken_orte/<name>.png
//   q:PREVIEW schneller Entwurf · kx, ky, zoom = eigene Kamera · schild:0 ohne Schrift oben
// Die Aufrufe der Orte stehen hier GENAU so, wie sie im Bericht des Bauers stehen. Eine Szene (Sätze 1 bis 3). Bild N = Sekunde N / 30. Alles hängt nur an t.
import * as THREE from 'three';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleSabo } from '/flach2d/figur_sabo_plus.js';
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { erstelleJinbe } from '/flach2d/figur_jinbe_plus.js';
import { erstelleDadan } from '/flach2d/figur_dadan_plus.js';
import { schriftMesh } from '../motor/buehne2d.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gefuehl, fertig } from '../motor/bewegung_plus.js';
// --- Import-Zeilen aus dem Bericht (wörtlich)
import { legeOrt, kamera } from './hilf_plus.js';
import { klippeAce } from './hilf_ace_faeden.js';
import { baue as baueCorvo } from '../orte/corvo_berg.js';
import { baue as baueGrab } from '../orte/treppe_grab.js';
import { baue as baueGefaengnis } from '../orte/gefaengnis.js';
import { baue as baueSchuppen } from '../orte/muellberg_schuppen.js';
import { baue as baueMeer } from '../orte/meer.js';
import { baue as baueWueste } from '../orte/wueste.js';
import { baue as baueMarineford } from '../orte/marineford.js';
import { baue as baueStrahlen } from '../orte/strahlen.js';
import { baueLaub, erstelleAceDolch, erstelleSakeSchale } from '../orte/ace_zusatz.js';
import { figur } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';

const ERZ = { ace: erstelleAce, acekind: erstelleAceKind, sabo: erstelleSabo, ruffykind: erstelleRuffyKindBerg, ruffy17: erstelleRuffy17x, garp: erstelleGarp, jinbe: erstelleJinbe, dadan: erstelleDadan };

// Jeder Fall: (b, T0) => { ort, figs: [[art, x, y, massstab, gesicht]], cam: {x,y,zoom} | (t) => {…}, vor(t), nach(t) (nach der Kamera), eigen: true = Kamera vom Faden }
export const FAELLE = {
  // ------------------------------------------------ I06 Grab
  grab: (b, T0) => { const ort = legeOrt(b, baueGrab, { teil: 'grab', ace: true, schale3: T0 + 3 });
    return { ort, figs: [['sabo', ort.anker.vor_grab[0], ort.anker.vor_grab[1], 0.46, 'ernst'], ['ruffy17', 900, ort.boden - 10, 0.46, 'traurig']], cam: { x: 540, y: 900, zoom: 0.82 } }; },
  grab_nah: (b) => { const ort = legeOrt(b, baueGrab, { teil: 'grab', ace: true, schalen: 3 }); return { ort, figs: [], cam: { x: 316, y: 916, zoom: 2.1 } }; },
  grab_setze: (b) => { const ort = legeOrt(b, baueGrab, { teil: 'grab', ace: true, staub: 1, massstab: 0.55 }); ort.setzeSchale3(true);
    return { ort, figs: [['sabo', 640, ort.boden - 6, 0.55, 'ernst']], cam: { x: 470, y: 900, zoom: 0.95 } }; },
  grab_weit: (b) => { const ort = legeOrt(b, baueGrab, { teil: 'grab', ace: true, schalen: 3 }); return { ort, figs: [['sabo', 700, ort.boden, 0.46, 'ernst']], cam: (t) => ({ x: 300 + 120 * t, y: 1000, zoom: 0.6 }) }; },
  grab_schalen: (b) => { const ort = legeOrt(b, baueGrab, { teil: 'grab', ace: true, schalen: 3 }); return { ort, figs: [], cam: { x: ort.anker.schalen[0], y: ort.anker.schalen[1] + 60, zoom: 3.2 } }; },
  // ------------------------------------------------ H01 Zelle
  zelle: (b) => { const ort = legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau', gefangener: false, staub: true });
    return { ort, figs: [['jinbe', 250, ort.boden - 4, 0.36], ['ace', ort.anker.licht[0], ort.boden - 10, 0.36, 'ernst'], ['garp', 1090, ort.boden - 16, 0.36, 'ernst']], cam: (t) => ({ x: 560 + 90 * t, y: 1000, zoom: 0.95 }) }; },
  zelle_licht: (b) => { const ort = legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau', gefangener: false, staub: true }); return { ort, figs: [['ace', ort.anker.licht[0], ort.boden - 10, 0.4, 'ernst']], cam: { x: 640, y: 900, zoom: 1.5 } }; },
  zelle_alt_staub: (b) => { const ort = legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau', staub: true }); return { ort, figs: [['ace', 620, ort.boden - 10, 0.36, 'ernst']], cam: { x: 900, y: 1000, zoom: 0.8 } }; },
  // ------------------------------------------------ A02 / B02 Klippe
  a02: (b) => { const kl = klippeAce(b, { besetzung: 'ace' }); const z = legeOrt(b, baueCorvo, { teil: 'klippe', zusatz: true, marine: true });
    return { ort: z, eigen: true, vor(t) { kl.zeichne(t); z.zeichne(t); } }; },
  a02_frei: (b, T0) => { const ort = legeOrt(b, baueCorvo, { teil: 'klippe', marine: { ab: T0 + 2, licht: 1, farbe: 0x2a2a40, schiffe: [{ x: 260, massstab: 0.07, richtung: 1, fahrt: 20 }, { x: 820, massstab: 0.05, richtung: -1 }] } });
    return { ort, figs: [['acekind', 430, ort.boden - 46, 0.55, 'ernst'], ['garp', 760, ort.boden - 46, 0.4, 'ernst']], cam: { x: 540, y: 920, zoom: 1 } }; },
  a02_zahl: (b, T0) => { const ort = legeOrt(b, baueCorvo, { teil: 'klippe', marine: T0 + 2 }); return { ort, figs: [['acekind', 430, ort.boden - 46, 0.55, 'ernst']], cam: { x: 540, y: 1000, zoom: 1.5 } }; },
  b02: (b, T0) => { const kl = klippeAce(b, { besetzung: 'ace_garp' }); const z = legeOrt(b, baueCorvo, { teil: 'klippe', zusatz: true, sonne: [T0 + 1, T0 + 5] });
    return { ort: z, eigen: true, vor(t) { kl.zeichne(t); z.zeichne(t); } }; },
  b02_frei: (b, T0) => { const ort = legeOrt(b, baueCorvo, { teil: 'klippe', sonne: [T0 + 1, T0 + 5], sonneHub: 240 });
    return { ort, figs: [['acekind', 400, ort.boden - 46, 0.55, 'ernst'], ['garp', 720, ort.boden - 46, 0.4, 'ernst']], cam: (t) => ({ x: 540 + 60 * t, y: 1000, zoom: 0.8 }) }; },
  b02_beides: (b, T0) => { const kl = klippeAce(b, { besetzung: 'ace_garp', kamera: false }); const z = legeOrt(b, baueCorvo, { teil: 'klippe', zusatz: true, sonne: [T0 + 1, T0 + 5], marine: true });
    return { ort: z, cam: (t) => ({ x: 700 + 80 * t, y: 1050, zoom: 1.3 }), figs: [], vor(t) { kl.zeichne(t); z.zeichne(t); } }; },
  // ------------------------------------------------ B01 Hütte mit Schild
  b01: (b) => { const ort = legeOrt(b, baueCorvo, { teil: 'huette', schild: true }); const tx = ort.anker.huette_tuer[0], y = ort.bodenY ? ort.bodenY(tx - 300) : ort.anker.huette[1];
    return { ort, figs: [['dadan', tx - 60, ort.anker.huette[1] - 30, 0.42], ['garp', tx - 420, y - 40, 0.42, 'ernst']], cam: { x: tx - 120, y: ort.anker.huette[1] + 520, zoom: 0.78 } }; },
  // ------------------------------------------------ B04 Laub
  b04_huette: (b, T0) => { const ort = legeOrt(b, baueCorvo, { teil: 'huette' }); const laub = legeOrt(b, baueLaub, { zeiten: [T0, T0 + 2, T0 + 4, T0 + 6] }); const tx = ort.anker.huette_tuer[0];
    return { ort, figs: [['acekind', tx - 380, ort.anker.huette[1] - 40, 0.55], ['ruffykind', tx - 640, ort.anker.huette[1] - 50, 0.55]], cam: (t) => ({ x: tx - 700 + 90 * t, y: ort.anker.huette[1] + 520, zoom: 0.8 }), nach(t) { laub.zeichne(t); } }; },
  b04_schlucht: (b, T0) => { const ort = legeOrt(b, baueCorvo, { teil: 'schlucht' }); const laub = legeOrt(b, baueLaub, { zeiten: [T0, T0 + 2, T0 + 4, T0 + 6], ebene: 58 });
    return { ort, figs: [['acekind', 620, 500, 0.5], ['ruffykind', 380, 500, 0.5]], cam: { x: 540, y: 1000, zoom: 1.25 }, nach(t) { laub.zeichne(t); } }; },
  // ------------------------------------------------ B05 Schuppen
  b05: (b) => { const ort = legeOrt(b, baueSchuppen, { teil: 'schatten', schatten: 'ruhig' });
    return { ort, figs: [['ruffykind', 420, ort.boden - 30, 0.55, 'ernst'], ['acekind', 720, ort.boden - 30, 0.55, 'ernst']], cam: { x: 600, y: 940, zoom: 0.75 } }; },
  b05_nah: (b) => { const ort = legeOrt(b, baueSchuppen, { teil: 'schatten', schatten: 'ruhig' }); return { ort, figs: [], cam: { x: 520, y: 1200, zoom: 1.3 } }; },
  b05_leer: (b) => { const ort = legeOrt(b, baueSchuppen, { teil: 'schatten', schatten: 'leer' }); return { ort, figs: [['ruffykind', 540, ort.boden - 30, 0.55, 'ernst']], cam: { x: 540, y: 980, zoom: 1 } }; },
  b05_innen: (b, T0) => { const ort = legeOrt(b, baueSchuppen, { teil: 'innen', bruch: T0 + 1 }); return { ort, figs: [['ruffykind', 420, ort.boden - 30, 0.55, 'ernst'], ['acekind', 720, ort.boden - 30, 0.55, 'ernst']], cam: { x: 600, y: 940, zoom: 0.8 } }; },
  // ------------------------------------------------ F04 / G01 Meer
  f04: (b, T0) => { const ort = legeOrt(b, baueMeer, { zeit: 'abend', gewitter: true, blitz: [T0 + 1, T0 + 3], blitz_x: 760, tief: true }); return { ort, figs: [], cam: { x: 540, y: 1000, zoom: 0.56 } }; },
  f04_nah: (b, T0) => { const ort = legeOrt(b, baueMeer, { zeit: 'abend', gewitter: true, blitz: [T0 + 1, T0 + 3], blitz_x: 760, tief: true }); return { ort, figs: [], cam: { x: 640, y: 1020, zoom: 1.3 } }; },
  f04_breit: (b, T0) => { const ort = legeOrt(b, baueMeer, { zeit: 'abend', gewitter: true, blitz: [T0 + 1], breite: 6000 }); return { ort, figs: [], cam: (t) => ({ x: 600 + 900 * t, y: 960, zoom: 1 }) }; },
  f04_rand: (b, T0) => { const ort = legeOrt(b, baueMeer, { zeit: 'abend', gewitter: true, blitz: [T0 + 1], breite: 6000, tief: true }); return { ort, figs: [], cam: (t) => ({ x: t < 2 ? 2990 : -1910, y: 960, zoom: 1 }) }; },
  g01: (b, T0) => { const ort = legeOrt(b, baueMeer, { zeit: 'sturm', blitz: [T0 + 1, T0 + 3], blitz_x: 620 }); return { ort, figs: [], cam: { x: 540, y: 960, zoom: 1 } }; },
  meer_nacht: (b, T0) => { const ort = legeOrt(b, baueMeer, { zeit: 'nacht', gewitter: true, blitz: [T0 + 1] }); return { ort, figs: [], cam: { x: 540, y: 960, zoom: 1 } }; },
  meer_tag: (b, T0) => { const ort = legeOrt(b, baueMeer, { gewitter: true, blitz: '1.055,3' }); return { ort, figs: [], cam: { x: 540, y: 960, zoom: 0.8 } }; },
  // ------------------------------------------------ G02, H03, I05
  g02: (b) => { const ort = legeOrt(b, baueWueste, {}); return { ort, figs: [['ace', ort.anker.rechts[0], ort.anker.rechts[1], 0.46], ['ruffy17', ort.anker.links[0], ort.anker.links[1], 0.46], ['sabo', ort.anker.mitte[0], ort.anker.mitte[1], 0.46]], cam: { x: ort.anker.mitte[0], y: 850, zoom: 0.85 } }; },
  h03: (b) => { const ort = legeOrt(b, baueMarineford, { teil: 'bucht', schiffe: false }); return { ort, figs: [['garp', ort.anker.kai[0], ort.anker.kai[1], 0.4]], cam: (t) => ({ x: ort.anker.wasser[0] - 200 + 100 * t, y: 900, zoom: 1 }) }; },
  i05: (b) => { const ort = legeOrt(b, baueStrahlen, { farbe: 'orange' }); return { ort, figs: [['sabo', 440, ort.boden, 0.46, 'ernst'], ['ruffy17', 720, ort.boden, 0.46]], cam: { x: 540, y: 800, zoom: 0.9 } }; },
  // ------------------------------------------------ Dinge allein (Dolch, Schale) im Film mit ding(b, …)
  dinge: (b) => { const ort = legeOrt(b, baueStrahlen, { farbe: 'gelb' });
    const d1 = ding(b, erstelleAceDolch, { massstab: 1.0, ebene: 70 }), d2 = ding(b, erstelleSakeSchale, { massstab: 2.2, ebene: 70 }), d3 = ding(b, erstelleAceDolch, { massstab: 1.0, ebene: 70 });
    return { ort, figs: [], cam: { x: 540, y: 960, zoom: 1 }, vor(t) {
      d1.halter.position.set(280, 700, 0); d1.zustand.rot = 0; d1.neu();
      d3.halter.position.set(800, 760, 0); d3.zustand.rot = 0.5 * Math.sin(t); d3.zustand.kordel = 0; d3.neu();
      d2.halter.position.set(540, 1300, 0); d2.zustand.fuell = 0.5 + 0.5 * Math.sin(t * 2); d2.zustand.neigen = 0.3 * Math.sin(t); d2.neu();
    } }; },
};

export const szenen = [
  { id: 'pruef_luecken_orte', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const name = b.o.fall ?? 'grab', C = FAELLE[name];
      if (!C) throw new Error('_pruef_luecken_orte.js: Fall fehlt: ' + name + ' (gibt es: ' + Object.keys(FAELLE).join(', ') + ')');
      const T0 = satz(1).start, F = C(b, T0), ort = F.ort;
      const figs = (F.figs ?? []).map(([art, x, y, ms, gesicht], i) => ({ x, y, gesicht, fig: figur(b, ERZ[art], { x, y, massstab: ms, ebene: 60 + i * 2, name: art + i }) }));
      if (b.o.schild !== '0') {
        const hud = new THREE.Group(); b.hudEbene(hud, 97);
        const m = schriftMesh('PRÜFER · ' + name + ' · boden ' + ort.boden + ' · breite ' + ort.breite, { groesse: 28, maxBreite: 1040 }); m.position.set(540, 1880, 0); hud.add(m);
      }
      console.log('_pruef ' + name + ': Anker ' + JSON.stringify(ort.anker) + ' · boden ' + ort.boden + ' · breite ' + ort.breite + ' · mehr ' + Object.keys(ort).filter((k) => !['schichten', 'anker', 'zeichne', 'boden', 'breite', 'hoehe', 'bereich'].includes(k)).join(','));
      return {
        zeichne(t) {
          if (F.eigen) { F.vor(t); return; }
          ort.zeichne(t);
          F.vor?.(t);
          figs.forEach(({ x, y, gesicht, fig }, i) => { ruhe(fig, t, { seed: 3 + i, x, y }); if (gesicht) gefuehl(fig, gesicht); });
          for (const { fig } of figs) fertig(fig);
          const c0 = typeof F.cam === 'function' ? F.cam(t) : F.cam;
          kamera(b, t, [{ t: -1, x: Number(b.o.kx ?? c0.x), y: Number(b.o.ky ?? c0.y), zoom: Number(b.o.zoom ?? c0.zoom) }], { treib: 0 });
          F.nach?.(t);
        },
      };
    } },
];
