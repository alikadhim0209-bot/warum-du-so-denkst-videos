// _faeden.js – Prüfstand für hilf_faeden.js, autoUt und vignette (o=test:faeden). Je Satz ein Baustein.
import { erstelleRuffyKind } from '/flach2d/figur_ruffykind_plus.js';
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleShanks } from '/flach2d/figur_shanks_plus.js';
import { satz, weich, klemme, anteil } from '../motor/zeit.js';
import { ruhe, gehen, gefuehl, fertig, kopfPunkt } from '../motor/bewegung_plus.js';
import { gruppe, figur, kamera, autoUt, vignette } from './hilf_plus.js';
import { flaeche } from '../motor/effekte2d.js';
import { startbild, wangenZug, handAufsicht, klippe, hutHand, unterwasserBlick, zeitungsBild } from './hilf_faeden.js';

const grund = (b, farbe) => { const g = gruppe(b, 5); g.add(flaeche(b.stil, [[-900, -900], [2000, -900], [2000, 2900], [-900, 2900]], farbe)); g.add(flaeche(b.stil, [[-900, -900], [2000, -900], [2000, 400], [-900, 400]], 0xe9dfc8, { ordnung: 1 })); };
export const szenen = [
  { id: 'f_start', von: 1, bis: 1, ut: 'aus', baue(b) { const sb = startbild(b), s = satz(1); return { zeichne(t) { const u = t - s.start; sb.zeichne(u, { arm: 1 - weich(u, 1.2, 2.4) }); } }; } },
  { id: 'f_wange', von: 2, bis: 2, ut: 'aus', baue(b) {
    grund(b, 0xbfe0ee); const s = satz(2), r = figur(b, erstelleRuffyKind, { x: 540, y: 400, massstab: 0.8, name: 'kind' }), wz = wangenZug(b, r, 'B03');
    return { zeichne(t) { const u = t - s.start; ruhe(r, t, { seed: 2, x: 540, y: 400 }); gefuehl(r, 'grinsen'); wz.zeichne(weich(u, 0.6, 2.2) - 0.9 * weich(u, 4, 4.2)); fertig(r); kamera(b, t, [{ t: 0, x: 540, y: 1000, zoom: 1 }]); } };
  } },
  { id: 'f_hand', von: 3, bis: 3, ut: 'aus', ein: { art: 'vordergrund', sorte: 'rauch' }, baue(b) { const ha = handAufsicht(b), s = satz(3); return { zeichne(t) { ha.zeichne(t, klemme((t - s.start - 0.6) / 2.2)); } }; } },
  { id: 'f_klippe', von: 4, bis: 4, ut: 'aus', baue(b) { const kl = klippe(b), s = satz(4); return { zeichne(t) { kl.zeichne(t, { blick: weich(t - s.start, 2, 2.8) }); } }; } },
  { id: 'f_hut', von: 5, bis: 5, ut: 'aus', baue(b) {
    grund(b, 0xf2d9a8); const s = satz(5), sh = figur(b, erstelleShanks, { x: 760, y: 400, massstab: 0.5, name: 'shanks', hut: false }), k = figur(b, erstelleRuffyKind, { x: 430, y: 400, massstab: 0.5, name: 'kind', hut: false, ebene: 62 });
    const hh = hutHand(b, sh, k, { seite: 'R' });
    return { zeichne(t) { const u = t - s.start, kk = weich(u, 0.5, 2.6); ruhe(sh, t, { seed: 1, x: 760, y: 400 }); ruhe(k, t, { seed: 2, x: 430, y: 400 }); gefuehl(k, 'weinen'); hh.zeichne(kk); fertig(sh); fertig(k); const c = hh.kam(kk); b.schaue(c.x + 90, c.y, Math.min(c.zoom, 1.5), 0); } };
  } },
  { id: 'f_wasser', von: 6, bis: 7, ut: 'aus', ein: { art: 'vordergrund', sorte: 'blasen', richtung: 'hoch' }, baue(b) { const s = satz(6), k = figur(b, erstelleRuffyKind, { x: 540, y: 900, massstab: 0.55, name: 'kind', schatten: false }), uw = unterwasserBlick(b, k, 'B03'); return { zeichne(t) { uw.zeichne(t, { sink: anteil(t - s.start, 0, 6), arm: 1 }); fertig(k); } }; } },
  { id: 'f_wasser2', von: 8, bis: 8, ut: 'aus', baue(b) { const k = figur(b, erstelleRuffy, { x: 540, y: 900, massstab: 0.5, name: 'ruffy', schatten: false }), uw = unterwasserBlick(b, k, 'P02'); return { zeichne(t) { uw.zeichne(t); fertig(k); } }; } },
  { id: 'f_zeitung', von: 9, bis: 9, ut: 'aus', ein: { art: 'vordergrund', sorte: 'zeitung' }, baue(b) { const zb = zeitungsBild(b), s = satz(9); return { zeichne(t) { zb.zeichne(t, { nah: t - s.start > 1.4 ? 1 : 0 }); } }; } },
  { id: 'f_ut', von: 10, bis: 12, ut: 'auto', baue(b) {
    grund(b, 0xcfe3c0); const s = satz(10), r = figur(b, erstelleRuffy, { x: 300, y: 400, massstab: 0.5, name: 'ruffy' }), vig = vignette(b);
    return { zeichne(t) { const u = t - s.start; gehen(r, t, { x0: 300, x1: 800, t0: s.start + 0.5, t1: s.start + 6, y: 400 }); fertig(r);
      kamera(b, t, [{ t: 0, x: 540, y: 1000, zoom: 0.9 }, { t: s.start + 3, x: 540, y: 700, zoom: 1.5 }, { t: s.start + 6, x: 540, y: 1250, zoom: 1.5 }]);
      autoUt(b, [r]); const hp = kopfPunkt(r); vig.zeichne(weich(u, 7, 9), { mitte: b.zuBild(hp[0], hp[1]) }); } };
  } },
];
