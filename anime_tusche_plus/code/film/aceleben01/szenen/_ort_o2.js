// _ort_o2.js – Probebilder der Orte von Agent o2 (orange_stadt, syrup_kueste, baratie, kokos_arlongpark, trommel_schnee, wueste, lamb_deck, wolkeninsel).
// Aufruf: --param "o=test:ort_o2;q:PREVIEW;ort:orange_stadt;teil:dach;anker:thron;kx:1400;ky:900;zoom:1;ms:0.42;fig:ruffy;dx:0;dy:0"
//   ort = Dateiname in orte/ (ohne .js) · alle übrigen Schlüssel außer den hier genannten gehen als opt an baue() (teil, zeit, wetter, taubenAuf, …)
//   anker = Name im Ort-Anker (Ruffy steht dort; 'keiner' = keine Figur) · kx, ky, zoom = feste Kamera (Weltpunkt in der Bildmitte)
//   ms = Maßstab der Figur · fig = ruffy | kind · dx, dy = Verschiebung · t0 = Zeit-Versatz gibt es nicht: Bild n = Sekunde n/30
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';
import { ruhe, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

const RES = new Set(['test', 'q', 'ort', 'anker', 'kx', 'ky', 'zoom', 'ms', 'fig', 'dx', 'dy', 'ohneut', 'nur', 'mess']);
export const szenen = [
  { id: 'o2', von: 1, bis: 204, ut: 'aus', stark: [],
    async baue(b) {
      const o = b.o, num = (k, d) => (o[k] === undefined ? d : Number(o[k]));
      const mod = await import('../orte/' + (o.ort ?? 'orange_stadt') + '.js');
      const opt = {}; for (const k of Object.keys(o)) if (!RES.has(k)) opt[k] = isNaN(Number(o[k])) ? o[k] : Number(o[k]);
      const ort = legeOrt(b, mod.baue, opt);
      let fig = null, ax = 540, ay = ort.boden;
      if (o.anker !== 'keiner') {
        const a = ort.anker?.[o.anker ?? 'mitte'] ?? [540, ort.boden];
        ax = a[0] + num('dx', 0); ay = a[1] + num('dy', 0);
        fig = figur(b, o.fig === 'kind' ? erstelleRuffyKind : erstelleRuffy, { x: ax, y: ay, massstab: num('ms', 0.45), ebene: 64, name: 'ruffy' });
      }
      return {
        zeichne(t) {
          ort.zeichne(t);
          if (fig) { ruhe(fig, t, { seed: 2 }); fertig(fig); }
          kamera(b, t, [{ t: -1, x: num('kx', ax), y: num('ky', ay + 420), zoom: num('zoom', 1) }], { treib: 0 });
        },
      };
    } },
];
