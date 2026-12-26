// _pruef_schatten.js – Probe des unabhängigen Prüfers für flach2d/schatten_plus.js (Film aceleben01). Ändert nichts am Paket.
// Aufruf (aus code/):
//   node render/render.mjs film/aceleben01 --bild 30 --param "o=test:pruef_schatten;ohneut:1;a:<ansicht>;…" --aus ausgabe/aceleben01/pruef_schatten/<name>.png
// Ansichten (a:): anker · sturm · wbabend · a02 · h02 · c02s · f02 · e03 · boot · c06
// Zahlen kommen aus dem o-Parameter (k, f, z, w, n, d …). Alles hängt nur an der Zeit.
// Die Import-Zeile ist genau die aus dem Bericht des Bauers:
import { erstelleSchatten, setzeSchatten, ZEITEN, MASSE, HAND_FARBEN, WER } from '/flach2d/schatten_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleMarine } from '/flach2d/figur_marine_plus.js';
import { erstelleRuderboot } from '/flach2d/schiffe_plus.js';
import { baue as baueMeer } from '../orte/meer.js';
import { baue as baueMarineford } from '../orte/marineford.js';
import { baue as baueBrand } from '../orte/muellberg_brand.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { satz } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { ruhe, armZu, gefuehl, fertig, punktWelt, masse, knien } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';
import { klippeAce } from './hilf_ace_faeden.js';

const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const zahl = (v, d) => (v != null && v !== '' && !Number.isNaN(+v) ? +v : d);

export const szenen = [
  { id: 'pruef_schatten', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const a = b.o.a ?? 'anker', t0 = satz(1).start, o = b.o;
      let cam = { x: 540, y: 960, zoom: 1 }, bild = () => {};
      console.log('PRUEF import ok: WER=' + WER.join(',') + ' MASSE=' + Object.keys(MASSE).join(',') + ' ZEITEN=' + Object.keys(ZEITEN).join(',') + ' HAND=' + Object.keys(HAND_FARBEN).join(','));
      try { erstelleSchatten(b.stil, { wer: 'gibtsnicht' }); console.log('PRUEF FEHLER: unbekanntes wer wirft nicht'); } catch (e) { console.log('PRUEF ok, unbekanntes wer wirft: ' + e.message); }

      if (a === 'anker') {
        // alle Schatten auf hellem Grund, rote Punkte = Anker nach der Formel des Berichts, blaue Linien = Boden und Höhe aus MASSE
        b.hintergrund.set(0xf2dcb4);
        const st = b.stil, g = gruppe(b, 90);
        const liste = [
          ['marinechef', 200, 1300, 0.22, {}, { arm: 1 }], ['vater', 560, 1300, 0.26, {}, {}], ['vaterhand', 800, 1560, 0.3, { aermel: 500 }, { hand: 1 }],
          ['thatch', 180, 690, 0.26, {}, { arm: 1 }], ['teach', 540, 690, 0.26, {}, { nah: 0.4737 }], ['ace_ruecken', 900, 690, 0.26, {}, {}],
          ['roger', 130, 300, 0.2, { bank: false, deckkraft: 1 }, {}], ['whitebeard', 350, 300, 0.2, { bank: false, deckkraft: 1 }, {}],
          ['pirat', 560, 90, 0.2, { nr: 0 }, {}], ['pirat', 770, 90, 0.2, { nr: 1 }, {}], ['pirat', 960, 90, 0.2, { nr: 2 }, {}],
        ];
        for (const [wer, x, y, ms, opt, zu] of liste) {
          const s = setzeSchatten(b, { wer, x, y, massstab: ms, ebene: 60, deckkraft: 1, saum: 0, ...opt });
          Object.assign(s.zustand, zu); s.aktualisiere();
          const M = MASSE[wer], P = s.punkte();
          console.log('PRUEF anker ' + wer + ': ' + Object.keys(P).join(','));
          const h = Array.isArray(M.hoehe) ? M.hoehe[opt.nr ?? 0] : M.hoehe;
          if (M.ursprung === 'fuss') { g.add(flaeche(st, R(x - 120, y - 1, x + 120, y + 1), 0x2060ff, { ordnung: 1 })); g.add(flaeche(st, R(x - 120, y + h * ms - 1, x + 120, y + h * ms + 1), 0x2060ff, { ordnung: 1 })); }
          if (M.ursprung === 'mitte') for (const yy of [-h / 2, h / 2]) g.add(flaeche(st, R(x - M.breite / 2 * ms, y + yy * ms - 1, x + M.breite / 2 * ms, y + yy * ms + 1), 0x2060ff, { ordnung: 1 }));
          if (M.breite && M.ursprung === 'fuss') for (const xx of [-M.breite / 2, M.breite / 2]) g.add(flaeche(st, R(x + xx * ms - 1, y, x + xx * ms + 1, y + 60), 0x2060ff, { ordnung: 1 }));
          for (const k of Object.keys(P)) { const px = s.wurzel.position.x + P[k].p[0] * ms, py = s.wurzel.position.y + P[k].p[1] * ms; g.add(flaeche(st, R(px - 5, py - 5, px + 5, py + 5), 0xff2020, { ordnung: 2 })); }
        }
      } else if (a === 'sturm' || a === 'wbabend' || a === 'c06') {
        const zeit = a === 'sturm' ? 'sturm' : a === 'wbabend' ? 'abend' : 'tag';
        const ort = legeOrt(b, baueMeer, { zeit });
        const s = setzeSchatten(b, { wer: a === 'wbabend' ? 'whitebeard' : 'roger', zeit, ebene: 5, parallaxe: 0.12, massstab: 0.7 });
        cam = { x: 540, y: 1000, zoom: zahl(o.zoom, 1.0) };
        bild = (sek) => {
          ort.zeichne(sek);
          const p = b.zuWelt(540, 1330, 0.12); s.wurzel.position.set(p[0], p[1], 0);
          s.zustand.t = sek; s.zustand.form = zahl(o.f, 1); s.zustand.zerfall = zahl(o.z, 0); s.zustand.grinsen = zahl(o.k, 0); s.aktualisiere();
        };
      } else if (a === 'a02') {
        // genau der Aufruf aus dem Bericht
        const kl = klippeAce(b, { besetzung: 'ace', kamera: false });
        const s = setzeSchatten(b, { wer: 'roger', zeit: 'abend', ebene: 5, parallaxe: 0.14, massstab: 0.62 });
        cam = { x: 500, y: 1010, zoom: zahl(o.zoom, 1.0) };
        bild = (sek) => {
          kl.zeichne(sek, { faust: 1 });
          const p = b.zuWelt(560, 1420, 0.14); s.wurzel.position.set(p[0], p[1], 0);
          s.zustand.t = sek; s.zustand.form = zahl(o.f, 1); s.zustand.zerfall = zahl(o.z, 0); s.aktualisiere();
        };
      } else if (a === 'h02') {
        // Gerüst, Ace kniet in Ketten, ein Soldat daneben, Marine-Chef als Schatten dahinter
        const ort = legeOrt(b, baueMarineford, { teil: 'geruest' });
        const s = setzeSchatten(b, { wer: 'marinechef', x: 1050, y: 800, massstab: 0.3, ebene: 60 });
        const MS = zahl(o.ms, 0.3);
        const ace = figur(b, erstelleAce, { x: 820, y: 790, massstab: MS, ebene: 64, name: 'ace', ketten: true });
        const sol = figur(b, erstelleMarine, { x: 1330, y: 800, massstab: MS, ebene: 62, name: 'soldat', nr: 3 });
        cam = { x: 1050, y: 1130, zoom: zahl(o.zoom, 1.35) };
        bild = (sek) => {
          ort.zeichne(sek);
          ruhe(ace, t0 + sek, { seed: 4, x: 820, y: 790 }); knien(ace, 1, { bein: 'beide' }); gefuehl(ace, 'ernst'); fertig(ace);
          ruhe(sol, t0 + sek, { seed: 9, x: 1330, y: 800 }); fertig(sol);
          Object.assign(s.zustand, { arm: zahl(o.k, 1), sprech: zahl(o.sp, Math.sin(sek * 6)), wind: zahl(o.w, Math.sin(sek * 1.3)), t: sek }); s.aktualisiere();
        };
      } else if (a === 'c02s') {
        // gespiegelt: Vater links (seite −1), Sabo rechts davon, Sabos Arm R (im Bild links) wird gegriffen
        const ort = legeOrt(b, baueBrand, { teil: 'hang', zeit: 'abend', feuer: 0 });
        const MS = 0.55, sabo = figur(b, erstelleSaboKind, { x: 620, y: 400, massstab: MS, ebene: 60, name: 'sabo' });
        const h = setzeSchatten(b, { wer: 'vaterhand', seite: -1, massstab: 0.5, armBreite: 52, ebene: 62 });
        const v = setzeSchatten(b, { wer: 'vater', seite: -1, x: 260, y: 380, massstab: MS, ebene: 64 });
        const nah = o.nah === '1';
        cam = { x: 440, y: 860, zoom: 1.22 };
        bild = (sek) => {
          ort.zeichne(sek);
          const M = masse(sabo), X = 'R';
          ruhe(sabo, t0 + sek, { seed: 5, x: 620, y: 400 }); gefuehl(sabo, 'ernst');
          const sch = sabo.punkte()['oberarm_' + X].p, si = Math.sign(sch[0] || 1);
          armZu(sabo, X, [sch[0] + si * (M.OA + M.UA) * 0.9, sch[1] + (M.OA + M.UA) * 0.12], si * 0.1, 1);
          fertig(sabo);
          const e = punktWelt(sabo, 'unterarm_' + X), hd = punktWelt(sabo, 'hand_' + X), g = [e[0] + (hd[0] - e[0]) * 0.62, e[1] + (hd[1] - e[1]) * 0.62];
          v.zustand.faellt = zahl(o.f, 1); v.zustand.greift = zahl(o.g, 1); v.zustand.atem = Math.sin(sek * 2); v.aktualisiere();
          const sp = v.punkte().schulter_frei.p, schulter = [v.wurzel.position.x + sp[0] * MS, v.wurzel.position.y + sp[1] * MS];
          h.richte(g, schulter); h.zustand.hand = zahl(o.k, 1); h.aktualisiere();
          h.wurzel.visible = zahl(o.g, 1) > 0.5;
          if (nah) cam = { x: g[0] - 40, y: g[1] + 20, zoom: 3.0 };
        };
      } else if (a === 'f02') {
        // genau der Aufruf aus dem Bericht
        const ort = legeOrt(b, baueWbDeck, { teil: 'wand' });
        const te = setzeSchatten(b, { wer: 'teach', x: 650, y: 470, massstab: 0.5, ebene: 27 });
        const th = setzeSchatten(b, { wer: 'thatch', x: 400, y: 470, massstab: 0.5, ebene: 27 });
        cam = { x: 560, y: 1080, zoom: zahl(o.zoom, 1.0) };
        bild = (sek) => {
          ort.zeichne(sek);
          const sw = zahl(o.sw, Math.sin(ort.laterneWinkel(sek)) * 4);
          Object.assign(te.zustand, { nah: zahl(o.n, 0.15), schwank: sw }); te.aktualisiere();
          Object.assign(th.zustand, { arm: zahl(o.k, 1), frucht: zahl(o.fr, 1), schwank: sw, wind: zahl(o.w, Math.sin(sek * 2)) }); th.aktualisiere();
        };
      } else if (a === 'e03') {
        const ort = legeOrt(b, baueWbDeck, { teil: 'segel' });
        const opt = o.d != null ? { deckkraft: +o.d } : {};
        const s = setzeSchatten(b, { wer: 'ace_ruecken', x: zahl(o.x, 330), y: 400, massstab: 0.5, ebene: 60, ...opt });
        cam = { x: 540, y: 1180, zoom: zahl(o.zoom, 0.95) };
        bild = (sek) => { ort.zeichne(sek); Object.assign(s.zustand, { kopf: zahl(o.k, 0), wind: zahl(o.w, Math.sin(sek * 1.7)), atem: Math.sin(sek * 2.1) }); s.aktualisiere(); };
      } else if (a === 'boot') {
        // genau der Aufruf aus dem Bericht
        const ort = legeOrt(b, baueMeer, { zeit: 'nacht' });
        const te = setzeSchatten(b, { wer: 'teach', ruder: true, massstab: 0.2, ebene: 44, farbe: 0x1a1622 });
        const boot = ding(b, erstelleRuderboot, { massstab: 0.2, ebene: 46 });
        cam = { x: 540, y: 520, zoom: zahl(o.zoom, 2.4) };
        bild = (sek) => {
          ort.zeichne(sek);
          const wy = 330 + 6 * Math.sin(sek * 1.4);
          boot.zustand.rudern = sek * 2.2; boot.zustand.wiegen = sek * 1.4; boot.halter.position.set(540, wy, 0); boot.neu?.();
          const sitz = boot.d.punkte().sitz.p; te.wurzel.position.set(540 + sitz[0] * 0.2, wy + sitz[1] * 0.2 - 16, 0); te.zustand.zug = (sek * 2.2 / (Math.PI * 2)) % 1; te.aktualisiere();
        };
      } else throw new Error('Ansicht fehlt: ' + a);

      return {
        zeichne(t) {
          const sek = zahl(o.s, t - t0);
          b.schaue(cam.x, cam.y, cam.zoom, 0);
          bild(sek);
          b.schaue(cam.x, cam.y, cam.zoom, 0);
        },
      };
    } },
];
void erstelleSchatten;
