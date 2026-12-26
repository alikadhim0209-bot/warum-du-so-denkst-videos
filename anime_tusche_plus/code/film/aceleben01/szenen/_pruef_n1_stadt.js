// _pruef_n1_stadt.js – Probe des unabhängigen Prüfers für den Ort N1 „Stadt am Berg“. Nur zum Prüfen, gehört nicht zum Film.
// Aufruf: node render/render.mjs film/aceleben01 --bild N --param "o=test:pruef_n1_stadt;ohneut:1;m:<modus>;…" --aus ausgabe/aceleben01/pruef_n1_stadt/<name>.png
// m: bericht = genau der Aufruf aus dem Bericht des Bauers (Filmzeit t, katzeFlieht/kistenStoss an Satz 5)
//    frei    = Ort mit Optionen aus dem Parameter: teil, vg (0 = ohne Vordergrund), leute (0 = ohne), kf / ks (Zeit für Katze / Kisten),
//              figs (alle | zwei | geh | tuer | unten | keine), cx, cy, cz (Kamera), dt (Zeit-Versatz für ort.zeichne, auch negativ: mit „n“ davor, z. B. dt:n5)
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleHafenpirat } from '/flach2d/figur_hafenpirat_plus.js';
import { baue as baueStadt } from '../orte/stadt_am_berg.js';
import { satz } from '../motor/zeit.js';
import { ruhe, gehen, gefuehl, fertig, schauZu, kopfPunkt, mitGewicht } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const zahl = (v, std) => { if (v == null) return std; const s = String(v); return s.startsWith('n') ? -Number(s.slice(1)) : Number(s); };

export const szenen = [
  { id: 'pruefn1', von: 1, bis: 8, ut: 'aus',
    baue(b) {
      const o = b.o, modus = o.m ?? 'bericht';
      let ort, figs = [], cam, zeitFn;
      if (modus === 'bericht') {
        // ---- wörtlich aus dem Bericht
        ort = legeOrt(b, baueStadt, { teil: 'gasse', katzeFlieht: satz(5).start, kistenStoss: satz(5).start + 0.4 });
        const an = ort.anker;
        const ace = figur(b, erstelleAceKind, { x: an.ace[0], y: an.ace[1], massstab: 0.55, ebene: 64, name: 'ace', rohr: true });
        const m1 = figur(b, erstelleHafenpirat, { x: an.fremde_1[0], y: an.fremde_1[1], massstab: 0.45, ebene: 60, name: 'mann1', nr: 3 });
        const m2 = figur(b, erstelleHafenpirat, { x: an.fremde_2[0], y: an.fremde_2[1], massstab: 0.45, ebene: 56, name: 'mann2', nr: 1 });
        const m3 = figur(b, erstelleHafenpirat, { x: an.fremde_3[0], y: an.fremde_3[1], massstab: 0.45, ebene: 62, name: 'mann3', nr: 2 });
        figs = [{ fig: ace, ace: true }, { fig: m1 }, { fig: m2 }, { fig: m3 }];
        cam = { x: zahl(o.cx, 540), y: zahl(o.cy, 900), zoom: zahl(o.cz, 1) };
        zeitFn = (t) => t;
      } else {
        const opt = { teil: o.teil ?? 'gasse', zeit: 'abend' };
        if (o.vg != null && String(o.vg) === '0') opt.vordergrund = false;
        if (o.leute != null && String(o.leute) === '0') opt.leute = false;
        if (o.kf != null) opt.katzeFlieht = zahl(o.kf);
        if (o.ks != null) opt.kistenStoss = zahl(o.ks);
        ort = legeOrt(b, baueStadt, opt);
        const an = ort.anker, f = o.figs ?? 'keine';
        if (f === 'alle' || f === 'zwei') {
          figs.push({ ace: true, fig: figur(b, erstelleAceKind, { x: an.ace[0], y: an.ace[1], massstab: 0.55, ebene: 64, name: 'ace', rohr: true }) });
          figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_1[0], y: an.fremde_1[1], massstab: 0.45, ebene: 60, name: 'mann1', nr: 3 }) });
          if (f === 'alle') {
            figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_2[0], y: an.fremde_2[1], massstab: 0.45, ebene: 56, name: 'mann2', nr: 1 }) });
            figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_3[0], y: an.fremde_3[1], massstab: 0.45, ebene: 62, name: 'mann3', nr: 2 }) });
          }
        } else if (f === 'geh') {
          figs.push({ geh: true, fig: figur(b, erstelleAceKind, { x: an.ace[0], y: an.ace[1], massstab: 0.55, ebene: 64, name: 'ace', rohr: false }) });
          figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.kisten[0] - 330, y: 400, massstab: 0.45, ebene: 60, name: 'mann1', nr: 2 }) });
        } else if (f === 'tuer') {                                                                          // Größenvergleich: Mann an der Kneipentür, Ace an der Haustür rechts
          figs.push({ fig: figur(b, erstelleHafenpirat, { x: (an.kneipe_tuer ?? [-260, 400])[0], y: 405, massstab: 0.45, ebene: 60, name: 'mann1', nr: 1 }) });
          figs.push({ fig: figur(b, erstelleAceKind, { x: (an.haus_tuer ?? [1740, 400])[0], y: 405, massstab: 0.55, ebene: 62, name: 'ace2', rohr: false }) });
        } else if (f === 'unten') {
          const ms = zahl(o.ms, 0.56);
          figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_1[0], y: an.fremde_1[1], massstab: ms, ebene: 60, name: 'mann1', nr: 3 }) });
          figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_2[0], y: an.fremde_2[1], massstab: ms, ebene: 56, name: 'mann2', nr: 1 }) });
          figs.push({ fig: figur(b, erstelleHafenpirat, { x: an.fremde_3[0], y: an.fremde_3[1], massstab: ms, ebene: 62, name: 'mann3', nr: 2 }) });
        }
        cam = { x: zahl(o.cx, 540), y: zahl(o.cy, 960), zoom: zahl(o.cz, 1) };
        const dt = zahl(o.dt, 0);
        zeitFn = (t) => t + dt;
      }
      console.log('PRUEF anker ' + JSON.stringify(ort.anker));
      console.log('PRUEF masse ' + JSON.stringify({ boden: ort.boden, breite: ort.breite, hoehe: ort.hoehe, bereich: ort.bereich, ton: ort.ton, y0: ort.y0, teil: ort.teil, zeitName: ort.zeitName, fassGroesse: ort.fassGroesse,
        kisten: !!ort.kisten, kisteOben: !!ort.kisteOben, zeigeVordergrund: typeof ort.zeigeVordergrund, ebenen: ort.schichten.map((s) => s.ebene + '/' + s.parallaxe).join(' ') }));
      let einmal = false;
      return {
        zeichne(t) {
          ort.zeichne(zeitFn(t));
          figs.forEach(({ fig, ace, geh }, i) => {
            if (geh) { gehen(fig, t, { x0: 300, x1: 1080, t0: 0.2, t1: 3.2, seed: 2 }); gefuehl(fig, 'trotzig'); return; }
            ruhe(fig, t, { seed: 3 + i });
            if (ace) { mitGewicht(fig, 1, () => fig.pose('rohr_schulter')); gefuehl(fig, 'trotzig'); if (figs[1]) schauZu(fig, kopfPunkt(figs[1].fig)); }
            else { gefuehl(fig, fig.gesichter?.includes(i === 2 ? 'lachen' : 'hohn') ? (i === 2 ? 'lachen' : 'hohn') : 'neutral'); if (figs[0].ace) schauZu(fig, kopfPunkt(figs[0].fig)); }
          });
          kamera(b, t, [{ t: -1, x: cam.x, y: cam.y, zoom: cam.zoom }]);
          figs.forEach(({ fig }) => fertig(fig));
          if (!einmal) { einmal = true; console.log('PRUEF zeit t=' + t.toFixed(3) + ' ortzeit=' + zeitFn(t).toFixed(3) + ' kopf=' + figs.map(({ fig }) => fig.name + ':' + kopfPunkt(fig).map((v) => Math.round(v)).join('/')).join(' ')); }
        },
      };
    } },
];
