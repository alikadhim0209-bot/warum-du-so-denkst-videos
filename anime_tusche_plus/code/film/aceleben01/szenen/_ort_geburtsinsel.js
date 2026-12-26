// _ort_geburtsinsel.js – Probebilder für den Ort N2 „Insel der Geburt“ (orte/geburtsinsel.js).
// Aufruf:  node render/render.mjs film/aceleben01 --bild 30 --param "o=test:ort_geburtsinsel;ohneut:1;a:<ansicht>" --aus …
// Ansichten: siehe ANSICHTEN (a:zimmer, a:zimmer_fig, a:zimmer_bett, a:aussen, a:aussen_fig …). Ohne a: gilt 'zimmer'.
// Die Szene läuft ab satz(1).start. Bild 30 und Bild 60 liegen 1 Sekunde auseinander (Bewegung vergleichen).
// Zusätze im o-Parameter:
//   n:<Zahl>   Zahl der Striche (überschreibt die Ansicht), z. B. n:7, n:23, n:0
//   k:<0…1>    im Bett: handSinkt (0 = Hand leicht gehoben, 1 = Hand liegt). Ohne k: 1.
//   h:1        im Bett: die Hand geht zum Anker bett_hand (sonst ohne Handpunkt)
//   bl:<0…1>   im Bett: die Blüte löst sich und fällt zum Anker bluete_boden
//   m:1        rote Kreuze an allen Ankern des Orts (zum Messen)
// Rouge im Zimmer: echte Figur mit licht 'gegen' (Pose fenster oder im Bett). Außen: licht 'weich', Pose brust.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { erstelleRouge } from '/flach2d/figur_rouge_plus.js';
import { baue as baueGeburt } from '../orte/geburtsinsel.js';
import { Ort } from '../orte/bau_ort.js';
import { satz } from '../motor/zeit.js';
import { ruhe, liegen, sitzen, gefuehl, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const ERZ = { ace: erstelleAce, kind: erstelleAceKind, garp: erstelleGarp, rouge: erstelleRouge };
const A = (x, y, o = {}) => ({ f: 'ace', x, y, ms: 0.45, opt: { hut: false }, ...o });      // Ace ohne Hut: rund 706 px hoch
const K = (x, y, o = {}) => ({ f: 'kind', x, y, ms: 0.55, ...o });                          // Ace als Kind: rund 620 px
const G = (x, y, o = {}) => ({ f: 'garp', x, y, ms: 0.62 * 0.45, ...o });                   // Garp im Film-Maßstab: rund 680 px
// Rouge: rund 646 px hoch. art: 'fenster' (Gegenlicht, Hand am Rahmen) · 'bett' (liegt, Kopf links) · 'brust' (außen, weiches Licht) · 'bank' (sitzt)
const RF = (o = {}) => ({ f: 'rouge', x: 990, y: 400, ms: 0.45, art: 'fenster', opt: { licht: 'gegen', gesicht: 0, bauch: 1 }, ebene: 60, ...o });
const RB = (o = {}) => ({ f: 'rouge', x: 740, y: 610, ms: 0.45, art: 'bett', opt: { licht: 'gegen', gesicht: 1, bauch: 0 }, ebene: 60, schatten: false, ...o });
const RA = (x, y, o = {}) => ({ f: 'rouge', x, y, ms: 0.45, art: 'brust', opt: { licht: 'weich', gesicht: 1, bauch: 0 }, ebene: 60, ...o });

// opt: Optionen des Orts · figs: Figuren (Fuß = x, y) · cam: { x, y, zoom }
export const ANSICHTEN = {
  // ---- Zimmer
  zimmer: { opt: { teil: 'zimmer' }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  zimmer_fig: { opt: { teil: 'zimmer' }, figs: [RF(), G(1420, 400, { ebene: 76 })], cam: { x: 1190, y: 900, zoom: 1 } },
  zimmer_fenster: { opt: { teil: 'zimmer' }, figs: [RF()], cam: { x: 700, y: 900, zoom: 1 } },
  zimmer_ht: { opt: { teil: 'zimmer' }, figs: [RF()], cam: { x: 900, y: 820, zoom: 1.3 } },                       // Haupteinstellung A03: Rouge im Gegenlicht
  zimmer_bett: { opt: { teil: 'zimmer', belegt: true }, figs: [RB(), G(1120, 400, { ebene: 76 })], cam: { x: 620, y: 860, zoom: 0.86 } },
  zimmer_bett_nah: { opt: { teil: 'zimmer', belegt: true }, figs: [RB()], cam: { x: 380, y: 700, zoom: 1.5 } },
  zimmer_bett_ace: { opt: { teil: 'zimmer', belegt: true }, figs: [A(740, 610, { ebene: 60, liegt: -1, schatten: false })], cam: { x: 380, y: 700, zoom: 1.5 } },   // nur zum Vergleich: Ace ist breiter als die Decke hoch ist
  zimmer_weit: { opt: { teil: 'zimmer' }, figs: [RF(), G(1420, 400, { ebene: 76 })], cam: { x: 540, y: 1050, zoom: 0.62 } },
  zimmer_striche: { opt: { teil: 'zimmer' }, figs: [], cam: { x: -420, y: 1050, zoom: 1.8 } },
  zimmer_links: { opt: { teil: 'zimmer', striche: 13 }, figs: [K(-420, 380, { ebene: 60 })], cam: { x: -520, y: 960, zoom: 1 } },
  zimmer_links_weit: { opt: { teil: 'zimmer' }, figs: [K(-420, 380, { ebene: 60 })], cam: { x: -190, y: 1050, zoom: 0.62 } },
  zimmer_tuer: { opt: { teil: 'zimmer' }, figs: [G(1420, 400, { ebene: 76 })], cam: { x: 1640, y: 960, zoom: 1 } },
  zimmer_wechsel: { opt: { teil: 'zimmer', belegt: 1.5 }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },            // Bild 30: flach, Bild 60: gewölbt
  zimmer_vase: { opt: { teil: 'zimmer', vase: true }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  zimmer_boden: { opt: { teil: 'zimmer', belegt: true }, figs: [RB()], cam: { x: 60, y: 480, zoom: 1.6 } },
  zimmer_hocker: { opt: { teil: 'zimmer' }, figs: [], cam: { x: 330, y: 330, zoom: 1.5 } },
  // ---- Außen
  aussen: { opt: { teil: 'aussen' }, figs: [], cam: { x: 540, y: 960, zoom: 1 } },
  aussen_fig: { opt: { teil: 'aussen' }, figs: [RA(250, 400), K(560, 370, { ebene: 64 })], cam: { x: 420, y: 900, zoom: 1 } },
  aussen_nah: { opt: { teil: 'aussen' }, figs: [RA(250, 400)], cam: { x: 280, y: 960, zoom: 1.45 } },
  aussen_weit: { opt: { teil: 'aussen' }, figs: [RA(250, 400), K(1343, 400, { ebene: 64 })], cam: { x: 700, y: 1230, zoom: 0.62 } },
  aussen_links_weit: { opt: { teil: 'aussen' }, figs: [K(-360, 370, { ebene: 64 })], cam: { x: -190, y: 1230, zoom: 0.62 } },
  aussen_huette: { opt: { teil: 'aussen' }, figs: [A(1343, 400, { ebene: 60 }), K(1010, 370, { ebene: 64 })], cam: { x: 1340, y: 960, zoom: 1 } },
  aussen_bank: { opt: { teil: 'aussen' }, figs: [RA(1685, 380, { art: 'bank', opt: { licht: 'weich', gesicht: 1, bauch: 1 } }), A(1343, 400, { ebene: 62 })], cam: { x: 1480, y: 800, zoom: 1.2 } },
  aussen_bank_ace: { opt: { teil: 'aussen' }, figs: [A(1685, 380, { art: 'bank', ebene: 60 }), RA(1343, 400, { ebene: 62, art: 'steht' })], cam: { x: 1480, y: 800, zoom: 1.2 } },
  aussen_strand: { opt: { teil: 'aussen' }, figs: [K(-400, 370, { ebene: 60 })], cam: { x: -420, y: 960, zoom: 1 } },
  aussen_rechts: { opt: { teil: 'aussen' }, figs: [], cam: { x: 1700, y: 960, zoom: 1 } },
  aussen_unten: { opt: { teil: 'aussen' }, figs: [A(250, 400, { ebene: 60 }), K(620, 360, { ebene: 64 })], cam: { x: 540, y: 700, zoom: 0.8 } },
};

const weltPunkt = (fig, [fx, fy]) => { const w = fig.wurzel, c = Math.cos(w.rotation.z), s = Math.sin(w.rotation.z), m = w.scale.x; return [Math.round(w.position.x + (fx * c - fy * s) * m), Math.round(w.position.y + (fx * s + fy * c) * m)]; };

export const szenen = [
  { id: 'n2test', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const AN = ANSICHTEN[b.o.a ?? 'zimmer'];
      if (!AN) throw new Error('Ansicht fehlt: ' + b.o.a);
      const opt = { ...AN.opt }; if (b.o.n != null) opt.striche = +b.o.n;
      const ort = legeOrt(b, baueGeburt, opt), AK = ort.anker;
      const figs = AN.figs.map((f, i) => ({ f, fig: figur(b, ERZ[f.f], { x: f.x, y: f.y, massstab: f.ms, ebene: f.ebene ?? 60 + i * 2, name: 'f' + i, schatten: f.schatten ?? true, ...(f.opt ?? {}) }) }));
      for (const { f, fig } of figs) if (f.art === 'bett') b.ebene(fig.vorn, 74);                    // Arm auf der Decke und fallende Blüte liegen VOR der Decke (72)
      if (b.o.m) {                                                                                    // Messkreuze an den Ankern
        const o2 = new Ort(b, { breite: 3200, hoehe: 2600, boden: 400 }), m = o2.schicht(95, 1).maler({ kontur: 0, ohneTon: true });
        for (const n in AK) { const [x, y] = AK[n]; m.linie([[x - 16, y], [x + 16, y]], 3, 0xff2020); m.linie([[x, y - 16], [x, y + 16]], 3, 0xff2020); }
        const e = o2.fertig(); for (const sc of e.schichten) b.ebene(sc.gruppe, sc.ebene, { parallaxe: sc.parallaxe });
      }
      const t0 = satz(1).start; let gemeldet = false;
      return {
        zeichne(t) {
          const s = t - t0;
          ort.zeichne(s);
          figs.forEach(({ f, fig }, i) => {
            const Z = fig.zustand;
            ruhe(fig, t, { seed: 3 + i, x: f.x, y: f.y, ...(f.art === 'bett' ? { staerke: 0.3 } : {}) });
            if (f.art === 'fenster') { fig.pose('fenster'); Z.rahmen = AK.fenster_rahmen; Z.blickMeer = 0.5 + 0.5 * Math.sin(s * 0.7); Z.streich = Math.sin(s * 1.3); Z.atem = Math.sin(s * 2.1); Z.wind = 0.25 * Math.sin(s * 0.9); }
            else if (f.art === 'bett') {
              liegen(fig, 1, { richtung: -1 }); fig.imBett(b.o.k != null ? +b.o.k : 1, b.o.h ? AK.bett_hand : null); gefuehl(fig, 'neutral');
              if (b.o.bl != null) { Z.bluete = +b.o.bl; Z.blueteZiel = AK.bluete_boden; }
              if (!gemeldet) { gemeldet = true; const W = fig.punkte(); console.log('N2 MESSEN', JSON.stringify({ wurzel: [Math.round(fig.wurzel.position.x), Math.round(fig.wurzel.position.y)], handStandard: weltPunkt(fig, [150, 716]), kopfGelenk: weltPunkt(fig, W.kopf.p), schulterL: weltPunkt(fig, W.oberarm_L.p), schulterR: weltPunkt(fig, W.oberarm_R.p), becken: weltPunkt(fig, W.becken.p), scheitel: weltPunkt(fig, [0, 1435]) })); }
            } else if (f.art === 'brust') { fig.pose('brust'); gefuehl(fig, 'froh'); Z.wind = 0.3 * Math.sin(s * 1.1); }
            else if (f.art === 'bank') { sitzen(fig, AK.bank[1], 1); gefuehl(fig, 'froh'); }
            else { if (f.liegt) liegen(fig, 1, { richtung: f.liegt }); gefuehl(fig, 'neutral'); }
          });
          kamera(b, t, [{ t: -1, x: AN.cam.x, y: AN.cam.y, zoom: AN.cam.zoom }]);
          for (const { fig } of figs) fertig(fig);
        },
      };
    } },
];
