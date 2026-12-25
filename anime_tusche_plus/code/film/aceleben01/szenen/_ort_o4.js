// _ort_o4.js – Probebilder der Orte von Agent o4 (rusukaina, fischmenscheninsel, dressrosa, kuchen_insel, wano, onigashima, sunny_deck).
// Aufruf: --param "o=test:ort_o4;q:PREVIEW;ort:dressrosa;teil:arena;zeit:tag;anker:mitte;kx:540;ky:900;zoom:1;ms:0.45;fig:ruffy;dx:0;dy:0"
//   ort = Dateiname in orte/ (ohne .js) · teil/zeit/wetter gehen als opt an baue() · anker = Name im Ort-Anker (Ruffy steht dort; 'keiner' = keine Figur)
//   kx, ky, zoom = Kamera (Weltpunkt in Bildmitte, fest) · ms = Figuren-Maßstab · fig = ruffy | kind · dx, dy = Verschiebung der Figur
// Bild n = Sekunde n/30 (t ab 1 s: --bild 30 und --bild 60 zeigen 1 s Abstand).
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';
import { ruhe, fertig } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';

export const szenen = [
  { id: 'o4', von: 1, bis: 204, ut: 'aus', stark: [],
    async baue(b) {
      const o = b.o, num = (k, d) => (o[k] === undefined ? d : Number(o[k]));
      const mod = await import('../orte/' + (o.ort ?? 'sunny_deck') + '.js');
      const opt = {}, RES = ['test', 'q', 'ort', 'anker', 'kx', 'ky', 'zoom', 'ms', 'fig', 'dx', 'dy', 'vorschau', 'nur', 'ohneut'];
      for (const k of Object.keys(o)) if (!RES.includes(k)) { const v = o[k]; opt[k] = v.includes(',') ? v.split(',').map(Number) : /^-?[\d.]+$/.test(v) ? Number(v) : v === '1' ? 1 : v; }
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
          kamera(b, t, [{ t: -1, x: num('kx', ax), y: num('ky', ay + 420), zoom: num('zoom', 1) }]);
        },
      };
    } },
];
