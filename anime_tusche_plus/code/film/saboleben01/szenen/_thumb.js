// Vorschaubild „WER IST DER TOTE?“ – Ebenen: a:h (grauer Hintergrund mit Leuten), a:w / a:s (nur Sabo auf Weiß / Schwarz, daraus wird die Deckkraft gerechnet). c:l | r | hoch
import { erstelleSabo, erstelleKoala, erstelleDragon, erstelleAceZeitung, flammen, sabo_orte } from './besetzung.js';
import { strahlen } from '../motor/effekte2d.js';
import { ruhe, gefuehl, fertig, masse } from '../motor/bewegung_plus.js';
import { figur } from './hilf_plus.js'; import { ding } from './hilf_faeden.js';
import { direkt } from './hilf_marine_ace.js';
import { liest } from './kurz.js';
export const szenen = [{ id: 'thumb', von: 1, bis: 1, ut: 'aus', baue(b) {
  const a = b.o.a ?? 'h', c = b.o.c ?? 'hoch', quer = c !== 'hoch', T = 3.2;
  const L = quer ? { x: 1130, y: -745, m: 0.98 } : { x: 540, y: -470, m: 1.02 };
  const farbe = a === 'w' ? 0xffffff : 0x000000, st = strahlen(b, { x: L.x, y: quer ? 500 : 1000, anzahl: 18, farbeA: a === 'h' ? 0x8d8d90 : farbe, farbeB: a === 'h' ? 0x6a6a6e : farbe, tempo: 0, radius: 2800, ebene: 1, parallaxe: 1 });
  const leute = a === 'h' ? (quer ? [[erstelleDragon, 1545, -760, 0.8]] : [[erstelleDragon, 130, -330, 0.85], [erstelleKoala, 935, -190, 0.9]]).map(([e, x, y, m], i) => [figur(b, e, { x, y, massstab: m, ebene: 30 + i, name: 'l' + i, schatten: false }), x, y, i]) : [];
  const sabo = a === 'h' ? null : figur(b, erstelleSabo, { x: L.x, y: L.y, massstab: L.m, ebene: 60, name: 'sabo', schatten: false }), z = sabo && ding(b, erstelleAceZeitung, { massstab: 0.8, ebene: 72, punkt: 'mitte' }), hinten = sabo && flammen(b, 50, { n: 11, breite: 1050, hoehe: quer ? 520 : 760, seed: 21 });
  return { zeichne() {
    st.zeichne(T);
    for (const [f, x, y, i] of leute) { ruhe(f, T + i, { seed: i, x, y, staerke: 0.3 }); gefuehl(f, 'ernst'); f.zustand.blick = [Math.sign(L.x - x) * 0.8, 0]; fertig(f); }
    if (sabo) { ruhe(sabo, T, { seed: 5, x: L.x, y: L.y, staerke: 0.3 }); gefuehl(sabo, 'schreck'); sabo.zustand.blick = [0, -0.55]; sabo.zustand.traenen = 1; sabo.zustand.wind = 0.6; liest(sabo, z, T, { m: 0.8 }); fertig(sabo); hinten.zeichne(T, [L.x, quer ? -60 : 270], 1); }
    direkt(b, c === 'l' ? [400, 450, 1.35] : c === 'r' ? [1200, 450, 1.35] : [540, 960, 1], 0);
  } };
} }];
