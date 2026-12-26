// _schatten.js – Probebilder für die Schatten-Figuren (flach2d/schatten_plus.js). Film aceleben01.
// Aufruf (aus code/):
//   node render/render.mjs film/aceleben01 --bild 30 --param "o=test:schatten;ohneut:1;a:<ansicht>[;k:<0…1>]" --aus ausgabe/aceleben01/schatten/<name>.png
// Ansichten (a:):
//   roger (A02: Klippe am Abend, Kind von hinten, k = form 0.5…1) · roger_zerfall (k = zerfall) · roger_tag (C06: Meer am Tag, k = grinsen) · wb_wolke (D02)
//   chef (H02: Marine-Chef am Gerüst, k = arm) · chef_nah (vor hellem Himmel)
//   vater (C02: Rücken-Schatten neben Sabo, k = faellt) · hand (C02: die Hand in Farbe an Sabos Unterarm, k = hand) · hand_weit (dasselbe, weiter)
//   wand (F02: Thatch und Teach an der Bretterwand, k = nah) · wand_eins (dasselbe, beide Schatten verschmelzen) · wand_arm (k = Thatchs Arm mit der Frucht)
//   boot (F02: Teach im Ruderboot, klein; die Ruder zeichnet das Boot) · boot_eigen (Teach zeichnet zwei Ruder selbst)
//   ace (E03: Ace von hinten vor dem Segel, k = kopf) · piraten (B05: drei ruhige Schatten an einer hellen Bretterwand)
//   vgl_thatch, vgl_teach, vgl_wb, vgl_ace (links der Schatten, rechts die echte Figur als Schattenriss) · blank (alle Umrisse klein nebeneinander)
// k fehlt → k läuft mit der Zeit (0 bei Bild 0, 1 nach 3 Sekunden). Alle Zeiten zählen ab satz(1).start.
import { erstelleSchatten, setzeSchatten } from '/flach2d/schatten_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { erstelleThatch } from '/flach2d/figur_thatch_plus.js';
import { erstelleBlackbeard } from '/flach2d/figur_blackbeard_plus.js';
import { erstelleWhitebeard } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleRuderboot } from '/flach2d/schiffe_plus.js';
import { baue as baueMeer } from '../orte/meer.js';
import { baue as baueMarineford } from '../orte/marineford.js';
import { baue as baueBrand } from '../orte/muellberg_brand.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { satz } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { ruhe, armZu, gefuehl, fertig, punktWelt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';
import { klippeAce, alsSchattenriss } from './hilf_ace_faeden.js';

const klemme = (v) => Math.min(1, Math.max(0, v)), weich = (v) => { const k = klemme(v); return k * k * (3 - 2 * k); };
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** einfache helle Bretterwand mit Lichtkreis (nur für die Probe) */
function bretterwand(b, { hell = 0xf2c878, dunkel = 0xb98a52, boden = 0x6e4a32, y0 = 470 } = {}) {
  const g = gruppe(b, 20), st = b.stil;
  g.add(flaeche(st, R(-900, y0, 1980, 2600), hell, { ordnung: 0 }));
  for (let x = -900; x < 1980; x += 150) g.add(flaeche(st, R(x - 3, y0, x + 3, 2600), dunkel, { ordnung: 1 }));
  const kreis = []; for (let i = 0; i < 48; i++) { const w = i / 48 * Math.PI * 2; kreis.push([540 + 620 * Math.cos(w), 1080 + 640 * Math.sin(w)]); }
  g.add(flaeche(st, kreis, 0xfff0b4, { ordnung: 2, alpha: 0.35 }));
  const gb = gruppe(b, 30); gb.add(flaeche(st, R(-900, -400, 1980, y0), boden, { ordnung: 0 }));
  return g;
}

export const szenen = [
  { id: 'schatten', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const a = b.o.a ?? 'wand', t0 = satz(1).start, K = (s) => (b.o.k != null ? +b.o.k : klemme(s / 3));
      let cam = { x: 540, y: 960, zoom: 1 }, bild = () => {};

      if (a === 'roger' || a === 'roger_zerfall') {
        const kl = klippeAce(b, { besetzung: 'ace', kamera: false });
        const s = setzeSchatten(b, { wer: 'roger', zeit: 'abend', ebene: 5, parallaxe: 0.14, massstab: 0.62 });
        cam = { x: 500, y: 1010, zoom: 1.0 };
        bild = (sek) => {
          kl.zeichne(sek, { faust: 1 });
          const p = b.zuWelt(560, 1420, 0.14); s.wurzel.position.set(p[0], p[1], 0);
          const k = K(sek); s.zustand.t = sek;
          if (a === 'roger') { s.zustand.form = 0.5 + 0.5 * k; s.zustand.zerfall = 0; } else { s.zustand.form = 1; s.zustand.zerfall = k; }
          s.aktualisiere();
        };
      } else if (a === 'roger_tag' || a === 'wb_wolke') {
        const ort = legeOrt(b, baueMeer, { zeit: 'tag' });
        const s = setzeSchatten(b, { wer: a === 'wb_wolke' ? 'whitebeard' : 'roger', zeit: 'tag', ebene: 5, parallaxe: 0.12, massstab: 0.7 });
        cam = { x: 540, y: 1000, zoom: 1.0 };
        bild = (sek) => {
          ort.zeichne(sek);
          const p = b.zuWelt(540, 1330, 0.12); s.wurzel.position.set(p[0], p[1], 0);
          s.zustand.t = sek; s.zustand.form = 1; s.zustand.grinsen = a === 'roger_tag' ? K(sek) : 0; s.aktualisiere();
        };
      } else if (a === 'chef' || a === 'chef_nah') {
        let ort = null, s;
        if (a === 'chef') {
          ort = legeOrt(b, baueMarineford, { teil: 'geruest' });
          s = setzeSchatten(b, { wer: 'marinechef', x: 1050, y: 800, massstab: 0.3, ebene: 60 });
          cam = { x: 1050, y: 1150, zoom: 1.5 };
        } else {
          b.hintergrund.set(0xb8c8dc);
          s = setzeSchatten(b, { wer: 'marinechef', x: 540, y: 200, massstab: 0.62, ebene: 60 });
        }
        bild = (sek) => { ort?.zeichne(sek); const k = K(sek); Object.assign(s.zustand, { arm: weich(k), sprech: Math.sin(sek * 7) * weich(k), wind: Math.sin(sek * 1.3), t: sek }); s.aktualisiere(); };
      } else if (a === 'vater' || a === 'hand' || a === 'hand_weit') {
        const ort = legeOrt(b, baueBrand, { teil: 'hang', zeit: 'abend', feuer: 0 });
        const MS = 0.55, sabo = figur(b, erstelleSaboKind, { x: 540, y: 400, massstab: MS, ebene: 60, name: 'sabo' });
        const h = setzeSchatten(b, { wer: 'vaterhand', massstab: 0.5, armBreite: 52, ebene: 62 });                  // Hand: vor Sabo, hinter dem Schatten des Vaters (der Ärmel kommt aus dem Schatten)
        const v = setzeSchatten(b, { wer: 'vater', x: 900, y: 380, massstab: MS, ebene: 64 });
        cam = a === 'vater' ? { x: 740, y: 860, zoom: 1.22 } : { x: 800, y: 660, zoom: a === 'hand' ? 3.0 : 1.9 };
        bild = (sek) => {
          ort.zeichne(sek);
          const k = K(sek), M = masse(sabo), X = 'L';
          ruhe(sabo, t0 + sek, { seed: 5, x: 540, y: 400 }); gefuehl(sabo, 'ernst');
          const sch = sabo.punkte()['oberarm_' + X].p, si = Math.sign(sch[0] || 1);                    // Sabos Arm (auf der Seite des Vaters) ist zur Seite und etwas hoch gezogen
          armZu(sabo, X, [sch[0] + si * (M.OA + M.UA) * 0.9, sch[1] + (M.OA + M.UA) * 0.12], si * 0.1, 1);
          fertig(sabo);
          const e = punktWelt(sabo, 'unterarm_' + X), hd = punktWelt(sabo, 'hand_' + X), g = [e[0] + (hd[0] - e[0]) * 0.62, e[1] + (hd[1] - e[1]) * 0.62];
          v.zustand.faellt = a === 'vater' ? k : 1; v.zustand.greift = 1; v.aktualisiere();
          const sp = v.punkte().schulter_frei.p, schulter = [v.wurzel.position.x + sp[0] * MS, v.wurzel.position.y + sp[1] * MS];
          h.richte(g, schulter); h.zustand.hand = a === 'vater' ? 1 : k; h.aktualisiere();
          if (a !== 'vater') cam = { x: g[0] + 40, y: g[1] + (a === 'hand' ? 20 : 120), zoom: cam.zoom };
        };
      } else if (a === 'wand' || a === 'wand_eins' || a === 'wand_arm') {
        const ort = legeOrt(b, baueWbDeck, { teil: 'wand' }), eins = a === 'wand_eins';
        const te = setzeSchatten(b, { wer: 'teach', x: 650, y: 470, massstab: 0.5, ebene: 27, eins });
        const th = setzeSchatten(b, { wer: 'thatch', x: 400, y: 470, massstab: 0.5, ebene: 27, eins, mit: eins ? te : null });
        cam = { x: 560, y: 1080, zoom: 1.0 };
        bild = (sek) => {
          ort.zeichne(sek);
          const k = K(sek), sw = Math.sin(ort.laterneWinkel(sek)) * 4;
          Object.assign(te.zustand, { nah: a === 'wand_arm' ? 0.15 : k, schwank: sw }); te.aktualisiere();
          Object.assign(th.zustand, { arm: a === 'wand_arm' ? k : 1, schwank: sw, wind: Math.sin(sek * 2) }); th.aktualisiere();
        };
      } else if (a === 'boot' || a === 'boot_eigen') {
        const ort = legeOrt(b, baueMeer, { zeit: 'nacht' });
        const te = setzeSchatten(b, { wer: 'teach', ruder: a === 'boot_eigen' ? 'eigen' : true, x: 540, y: 330, massstab: 0.2, ebene: 44, farbe: 0x1a1622 });
        const boot = ding(b, erstelleRuderboot, { massstab: 0.2, ebene: 46 });
        cam = { x: 540, y: 620, zoom: 1.5 };
        bild = (sek) => {
          ort.zeichne(sek);
          const wy = 330 + 6 * Math.sin(sek * 1.4);
          boot.zustand.rudern = sek * 2.2; boot.zustand.wiegen = sek * 1.4; boot.zustand.wasser = 0;
          boot.halter.position.set(540, wy, 0); boot.neu?.(); boot.d?.aktualisiere?.();
          const sitz = boot.d.punkte().sitz.p;
          te.wurzel.position.set(540 + sitz[0] * 0.2, wy + sitz[1] * 0.2 - 16, 0); te.zustand.zug = (sek * 2.2 / (Math.PI * 2)) % 1; te.aktualisiere();
        };
      } else if (a === 'ace') {
        const ort = legeOrt(b, baueWbDeck, { teil: 'segel' });
        const s = setzeSchatten(b, { wer: 'ace_ruecken', x: 330, y: 400, massstab: 0.5, ebene: 60 });
        cam = { x: 540, y: 1180, zoom: 0.95 };
        bild = (sek) => { ort.zeichne(sek); Object.assign(s.zustand, { kopf: weich(K(sek)), wind: Math.sin(sek * 1.7), atem: Math.sin(sek * 2.1) }); s.aktualisiere(); };
      } else if (a === 'piraten') {
        bretterwand(b);
        const ps = [0, 1, 2].map((nr) => setzeSchatten(b, { wer: 'pirat', nr, x: [200, 560, 900][nr], y: 470, massstab: [0.46, 0.5, 0.44][nr], ebene: 27 }));
        cam = { x: 540, y: 1000, zoom: 1.0 };
        bild = (sek) => { for (const [i, p] of ps.entries()) { p.zustand.schwank = Math.sin(sek * 1.15) * 0.6; p.zustand.atem = Math.sin(sek * 2 + i); p.aktualisiere(); } };
      } else if (a.startsWith('vgl_')) {
        b.hintergrund.set(0xf2dcb4);
        const wer = a.slice(4), FARBE = 0x1a1622;
        const ERZ = { thatch: [erstelleThatch, {}, 1, 'thatch', {}], teach: [erstelleBlackbeard, { outfit: 'bord' }, 1, 'teach', {}], wb: [erstelleWhitebeard, {}, 1, 'whitebeard', { bank: false, farbe: FARBE, deckkraft: 1 }], ace: [erstelleAce, {}, 1, 'ace_ruecken', {}] }[wer];
        if (!ERZ) throw new Error('Vergleich fehlt: ' + wer);
        const ms = wer === 'wb' ? 0.17 : 0.42;
        const echt = figur(b, ERZ[0], { x: 800, y: 300, massstab: ms, ebene: 60, name: wer, schatten: false, ...ERZ[1] });
        alsSchattenriss(echt, FARBE);
        const s = setzeSchatten(b, { wer: ERZ[3], x: 270, y: wer === 'wb' ? 1150 : 300, massstab: wer === 'wb' ? 0.5 : ms, ebene: 62, deckkraft: 1, saum: 0, ...ERZ[4] });
        if (wer === 'wb') cam = { x: 540, y: 960, zoom: 1 };
        else cam = { x: 540, y: 300 + 950 * ms, zoom: 1.0 };
        bild = (sek) => {
          ruhe(echt, t0 + sek, { seed: 3, x: 800, y: 300, staerke: 0.2 });
          if (wer === 'thatch' && typeof echt.pose === 'function') echt.pose('frucht_hoch');
          fertig(echt);
          if (wer === 'teach') s.zustand.nah = 0.529;                                                    // rund die Größe der echten Figur
          s.aktualisiere();
        };
      } else if (a === 'blank') {
        b.hintergrund.set(0xf2dcb4);
        const liste = [['marinechef', 150, 1100, 0.26], ['vater', 420, 1100, 0.3], ['thatch', 660, 1100, 0.3], ['teach', 920, 1100, 0.3], ['ace_ruecken', 150, 300, 0.3], ['pirat', 400, 300, 0.3, { nr: 0 }], ['pirat', 660, 300, 0.3, { nr: 1 }], ['pirat', 920, 300, 0.3, { nr: 2 }]];
        const ss = liste.map(([wer, x, y, ms, o]) => setzeSchatten(b, { wer, x, y, massstab: ms, ebene: 60, deckkraft: 1, saum: 0, ...(o ?? {}) }));
        bild = () => { for (const s of ss) { if (s.wer === 'teach') s.zustand.nah = 0.5; s.aktualisiere(); } };
      } else throw new Error('Ansicht fehlt: ' + a);

      return {
        zeichne(t) {
          const sek = t - t0;
          b.schaue(cam.x, cam.y, cam.zoom, 0);
          bild(sek);
          b.schaue(cam.x, cam.y, cam.zoom, 0);
        },
      };
    } },
];
void erstelleSchatten;
