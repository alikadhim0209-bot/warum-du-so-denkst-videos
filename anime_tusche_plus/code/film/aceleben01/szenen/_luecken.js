// _luecken.js – Probe-Bühne für das Paket „luecken_orte“ (aceleben01): die Lücken in den VORHANDENEN Orten, vorher und nachher.
// Aufruf (aus code/):  node render/render.mjs film/aceleben01 --bild N --param "o=test:luecken;ohneut:1;fall:<name>" --aus ausgabe/aceleben01/luecken_orte/<name>.png
//   fall:<name>   ein Eintrag aus FAELLE unten (z. B. grab, grab_vorher, zelle, klippe_marine, meer_gewitter …)
//   q:PREVIEW     schneller Entwurf        schild:0   ohne Schrift oben        kx, ky, zoom   eigene Kamera
// Eine einzige Szene (Sätze 1 bis 3, beginnt bei t = 0). Bild N = Sekunde N / 30. Zeiten der Orte sind relativ zu T0 = satz(1).start.
// Jeder Fall: Ort-Datei, Optionen (auch als Funktion von T0), Figuren im Film-Maßstab am Anker, Kamera. Alles hängt nur an t.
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
import { ruhe, gefuehl, fertig, mitGewicht } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';
import { klippeAce } from './hilf_ace_faeden.js';
import { baue as baueCorvo } from '../orte/corvo_berg.js';
import { baueLaub } from '../orte/ace_zusatz.js';

const ERZ = { ace: erstelleAce, acekind: erstelleAceKind, sabo: erstelleSabo, ruffykind: erstelleRuffyKindBerg, ruffy17: erstelleRuffy17x, garp: erstelleGarp, jinbe: erstelleJinbe, dadan: erstelleDadan };
/** Figur: Art, x, y (Fuß), Maßstab, mehr = { opt: Optionen des Erzeugers, pose, gesicht, ebene, hutAus } */
const F = (art, x, y, ms, mehr = {}) => ({ art, x, y, ms, ...mehr });
const A = (ort, name, dx = 0, dy = 0) => { const p = ort.anker?.[name]; if (!p) throw new Error('Anker fehlt: ' + name); return [p[0] + dx, p[1] + dy]; };

// selbst: (b, T0) => { ort, zeichne(t) } baut alles allein (für Fäden wie klippeAce) · nach: … darf { nachKamera(t) } liefern (läuft nach der Kamera, z. B. Laub)
// ort: Datei in orte/ · opt: Optionen (oder (T0) => Optionen) · figs: (ort) => [F(…)] · cam: { x, y, zoom } oder (ort) => { … } · nach: (b, ort, T0) => zeichne(t) für Zusätze
export const FAELLE = {
  // ---------------------------------------------------------------- 7.3 Grab (I06)
  grab_vorher: { ort: 'treppe_grab', opt: { teil: 'grab' }, figs: (o) => [F('sabo', 640, o.boden - 6, 0.46, { gesicht: 'traurig' })], cam: { x: 470, y: 860, zoom: 1.05 } },
  grab: { ort: 'treppe_grab', opt: (T0) => ({ teil: 'grab', ace: true, schale3: T0 + 3 }), figs: (o) => [F('sabo', 640, o.boden - 6, 0.46, { gesicht: 'traurig' })], cam: { x: 470, y: 860, zoom: 1.05 } },
  grab_nah: { ort: 'treppe_grab', opt: { teil: 'grab', ace: true, schalen: 3 }, figs: () => [], cam: (o) => ({ x: A(o, 'hut')[0] + 20, y: A(o, 'hut')[1] - 150, zoom: 2.1 }) },
  grab_schalen: { ort: 'treppe_grab', opt: { teil: 'grab', ace: true, schalen: 3 }, figs: () => [], cam: (o) => ({ x: A(o, 'schalen')[0], y: A(o, 'schalen')[1] + 120, zoom: 2.6 }) },
  grab_regen: { ort: 'treppe_grab', opt: { teil: 'grab', ace: true, regen: 1, staub: 0.6 }, figs: (o) => [F('sabo', 640, o.boden - 6, 0.46, { gesicht: 'traurig' })], cam: { x: 470, y: 860, zoom: 1.05 } },
  // ---------------------------------------------------------------- 7.4 Zelle (H01)
  zelle_vorher: { ort: 'gefaengnis', opt: { teil: 'zelle', stock: 'blau' }, figs: (o) => [F('jinbe', 250, o.boden - 4, 0.36), F('ace', 620, o.boden - 10, 0.36, { opt: { ketten: true, hut: false }, pose: 'knien_ketten', gesicht: 'ernst' })], cam: { x: 700, y: 1020, zoom: 0.8 } },
  zelle: { ort: 'gefaengnis', opt: { teil: 'zelle', stock: 'blau', gefangener: false, staub: true },
    figs: (o) => [F('jinbe', 250, o.boden - 4, 0.36), F('ace', A(o, 'licht')[0], o.boden - 10, 0.36, { opt: { ketten: true, hut: false }, pose: 'knien_ketten', gesicht: 'ernst' }), F('garp', 1090, o.boden - 16, 0.36)], cam: { x: 700, y: 1020, zoom: 0.8 } },
  zelle_fenster: { ort: 'gefaengnis', opt: { teil: 'zelle', stock: 'blau', gefangener: false, staub: true }, figs: () => [], cam: (o) => ({ x: A(o, 'fenster')[0], y: A(o, 'fenster')[1] - 330, zoom: 1.5 }) },
  // ---------------------------------------------------------------- 7.5 Klippe, Hütte, Wald (A02, B01, B02, B04)
  klippe_vorher: { ort: 'corvo_berg', opt: { teil: 'klippe' }, figs: (o) => [F('acekind', 430, o.boden - 46, 0.55)], cam: { x: 540, y: 920, zoom: 1 } },
  huette_vorher: { ort: 'corvo_berg', opt: { teil: 'huette' }, figs: (o) => [F('dadan', A(o, 'huette_tuer')[0] - 330, A(o, 'huette')[1] - 30, 0.42)], cam: (o) => ({ x: A(o, 'huette_tuer')[0] - 60, y: A(o, 'huette')[1] + 560, zoom: 0.95 }) },
  wald_vorher: { ort: 'corvo_berg', opt: { teil: 'wald' }, figs: (o) => [F('acekind', 600, o.boden - 30, 0.55), F('ruffykind', 300, o.boden - 30, 0.55)], cam: { x: 520, y: 900, zoom: 1 } },
  klippe_sonne: { ort: 'corvo_berg', opt: (T0) => ({ teil: 'klippe', sonne: [T0 + 1, T0 + 5] }), figs: (o) => [F('acekind', 430, o.boden - 46, 0.55)], cam: { x: 540, y: 920, zoom: 1 } },
  klippe_marine: { ort: 'corvo_berg', opt: { teil: 'klippe', marine: true }, figs: (o) => [F('acekind', 430, o.boden - 46, 0.55)], cam: { x: 540, y: 920, zoom: 1 } },
  huette: { ort: 'corvo_berg', opt: { teil: 'huette', schild: true }, figs: (o) => [F('dadan', A(o, 'huette_tuer')[0] - 330, A(o, 'huette')[1] - 30, 0.42)], cam: (o) => ({ x: A(o, 'huette_tuer')[0] - 60, y: A(o, 'huette')[1] + 560, zoom: 0.95 }) },
  huette_schild: { ort: 'corvo_berg', opt: { teil: 'huette', schild: true }, figs: () => [], cam: (o) => ({ x: A(o, 'schild')[0], y: A(o, 'schild')[1] - 120, zoom: 2 }) },
  // Überlagerung (zusatz: true) auf dem fertigen Faden klippeAce, der keine Optionen durchreicht
  klippe_zusatz_ace: { ort: 'corvo_berg', opt: { teil: 'klippe', zusatz: true, marine: true }, selbst: (b, T0, opt) => { const kl = klippeAce(b, { besetzung: 'ace' }), z = legeOrt(b, baueCorvo, opt); return { ort: z, zeichne(t) { kl.zeichne(t); z.zeichne(t); } }; } },
  klippe_zusatz_garp: { ort: 'corvo_berg', opt: (T0) => ({ teil: 'klippe', zusatz: true, sonne: [T0 + 1, T0 + 5] }), selbst: (b, T0, opt) => { const kl = klippeAce(b, { besetzung: 'ace_garp' }), z = legeOrt(b, baueCorvo, opt); return { ort: z, zeichne(t) { kl.zeichne(t); z.zeichne(t); } }; } },
  // Laub in drei Farben (B04): eigener kleiner Ort baueLaub aus ace_zusatz.js, über dem Wald
  laub: { ort: 'corvo_berg', opt: { teil: 'wald' }, figs: (o) => [F('acekind', 600, o.boden - 30, 0.55), F('ruffykind', 300, o.boden - 30, 0.55)], cam: { x: 520, y: 900, zoom: 1 },
    nach: (b, ort, T0) => { const laub = legeOrt(b, baueLaub, { zeiten: [T0, T0 + 1.3, T0 + 2.6, T0 + 3.9] }); return () => ({ nachKamera: (t) => laub.zeichne(t) }); } },
  // ---------------------------------------------------------------- 7.5 Schuppen (B05)
  schuppen_vorher: { ort: 'muellberg_schuppen', opt: { teil: 'schatten' }, figs: () => [], cam: { x: 540, y: 980, zoom: 1 } },
  schuppen_ruhig: { ort: 'muellberg_schuppen', opt: { teil: 'schatten', schatten: 'ruhig' }, figs: () => [], cam: { x: 540, y: 980, zoom: 1 } },
  schuppen_leer: { ort: 'muellberg_schuppen', opt: { teil: 'schatten', schatten: 'leer' }, figs: () => [], cam: { x: 540, y: 980, zoom: 1 } },
  // ---------------------------------------------------------------- 7.5 Meer (F04, G01)
  meer_abend_vorher: { ort: 'meer', opt: { zeit: 'abend' }, figs: () => [], cam: { x: 540, y: 960, zoom: 1 } },
  meer_sturm_vorher: { ort: 'meer', opt: { zeit: 'sturm' }, figs: () => [], cam: { x: 540, y: 960, zoom: 1 } },
  meer_weit_vorher: { ort: 'meer', opt: { zeit: 'abend' }, figs: () => [], cam: { x: 540, y: 1000, zoom: 0.56 } },
  meer_gewitter: { ort: 'meer', opt: (T0) => ({ zeit: 'abend', gewitter: true, blitz: [T0 + 2] }), figs: () => [], cam: { x: 540, y: 960, zoom: 1 } },
  meer_sturm_blitz: { ort: 'meer', opt: (T0) => ({ zeit: 'sturm', blitz: [T0 + 2], blitz_x: 620 }), figs: () => [], cam: { x: 540, y: 960, zoom: 1 } },
  meer_breit: { ort: 'meer', opt: { zeit: 'abend', breite: 6000, gewitter: true }, figs: () => [], cam: { x: 2400, y: 960, zoom: 1 } },
  meer_breit_weit: { ort: 'meer', opt: { zeit: 'abend', breite: 6000, gewitter: true, tief: true }, figs: () => [], cam: { x: 540, y: 1000, zoom: 0.56 } },
  // ---------------------------------------------------------------- 7.5 Wüste, Marineford, Strahlen
  wueste_vorher: { ort: 'wueste', opt: {}, figs: (o) => [F('ace', 700, o.boden, 0.46), F('ruffy17', 380, o.boden, 0.46)], cam: { x: 540, y: 850, zoom: 1 } },
  bucht_vorher: { ort: 'marineford', opt: { teil: 'bucht' }, figs: () => [], cam: { x: 1300, y: 960, zoom: 0.62 } },
  wueste: { ort: 'wueste', opt: {}, figs: (o) => [F('ace', A(o, 'rechts')[0] - 120, A(o, 'rechts')[1], 0.46), F('ruffy17', A(o, 'links')[0] + 120, A(o, 'links')[1], 0.46)], cam: (o) => ({ x: A(o, 'mitte')[0], y: 850, zoom: 1 }) },
  bucht: { ort: 'marineford', opt: { teil: 'bucht', schiffe: false }, figs: () => [], cam: { x: 1300, y: 960, zoom: 0.62 } },
  strahlen_orange: { ort: 'strahlen', opt: { farbe: 'orange' }, figs: (o) => [F('sabo', 540, o.boden, 0.46)], cam: { x: 540, y: 860, zoom: 1 } },
  strahlen_vorher: { ort: 'strahlen', opt: { farbe: 'gelb' }, figs: (o) => [F('sabo', 540, o.boden, 0.46)], cam: { x: 540, y: 860, zoom: 1 } },
};

export const szenen = [
  { id: 'luecken', von: 1, bis: 3, ut: 'aus',
    async baue(b) {
      const name = b.o.fall ?? 'grab', C = FAELLE[name];
      if (!C) throw new Error('_luecken.js: Fall fehlt: ' + name + ' (gibt es: ' + Object.keys(FAELLE).join(', ') + ')');
      const T0 = satz(1).start;
      const { baue } = await import(`../orte/${C.ort}.js`);
      const opt = typeof C.opt === 'function' ? C.opt(T0) : (C.opt ?? {});
      const eigen = C.selbst ? C.selbst(b, T0, opt) : null;
      const ort = eigen ? eigen.ort : legeOrt(b, baue, opt);
      const figs = (C.figs?.(ort) ?? []).map((f, i) => ({ f, fig: figur(b, ERZ[f.art], { x: f.x, y: f.y, massstab: f.ms, ebene: f.ebene ?? 60 + i * 2, name: f.art + i, ...(f.opt ?? {}) }) }));
      const nach = C.nach ? await C.nach(b, ort, T0, figs.map((q) => q.fig)) : null;
      if (b.o.schild !== '0') {
        const hud = new THREE.Group(); b.hudEbene(hud, 97);
        const zeile = (txt, y, gr) => { const m = schriftMesh(txt, { groesse: gr, maxBreite: 1040 }); m.position.set(540, y, 0); hud.add(m); };
        zeile(name + ' · ' + C.ort + '.js · boden ' + ort.boden, 1870, 30);
        zeile(JSON.stringify(opt).slice(0, 110), 1830, 24);
      }
      const cam0 = eigen ? { x: 540, y: 960, zoom: 1 } : typeof C.cam === 'function' ? C.cam(ort) : C.cam;
      const cam = { x: Number(b.o.kx ?? cam0.x), y: Number(b.o.ky ?? cam0.y), zoom: Number(b.o.zoom ?? cam0.zoom) };
      console.log('_luecken ' + name + ': Anker ' + JSON.stringify(ort.anker) + ' · boden ' + ort.boden + ' · breite ' + ort.breite + ' · mehr ' + Object.keys(ort).filter((k) => !['schichten', 'anker', 'zeichne', 'boden', 'breite', 'hoehe', 'bereich'].includes(k)).join(','));
      return {
        zeichne(t) {
          if (eigen) { eigen.zeichne(t); return; }
          ort.zeichne(t);
          figs.forEach(({ f, fig }, i) => {
            ruhe(fig, t, { seed: 3 + i, x: f.x, y: f.y });
            if (f.pose) mitGewicht(fig, 1, () => fig.pose(f.pose), { fuesse: false });
            if (f.hutAus) fig.zustand.hutAn = 0;
            if (f.gesicht) gefuehl(fig, f.gesicht);
          });
          const z = nach?.(t);
          for (const { fig } of figs) fertig(fig);
          z?.danach?.(t);
          kamera(b, t, [{ t: -1, x: cam.x, y: cam.y, zoom: cam.zoom }], { treib: 0 });
          z?.nachKamera?.(t);
        },
      };
    } },
];
