// _thumb_yt_1.js – YouTube-Thumbnail „DAS VERBOTENE KIND“ (Entwurf 1 aus upload_paket.md, 4.2). Als Einzelbild rendern:
//   quer (zwei Kacheln, je 1080 x 1215 aus der Bildmitte, nebeneinander = 2160 x 1215):  o=test:thumb_yt_1;ohneut:1;a:l   und   a:r
//   hoch (1080 x 1350 aus der Bildmitte):                                                o=test:thumb_yt_1;ohneut:1;a:hoch
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { strahlen } from '../motor/effekte2d.js';
import { schriftMesh } from '../motor/buehne2d.js';
import { ruhe, gefuehl, greifen, mitGewicht, fertig, masse, punktWelt, handPunkt } from '../motor/bewegung_plus.js';
import { figur, gruppe } from './hilf_plus.js';
import { flammen } from './hilf_feuer_ace.js';
import { glut } from './hilf_IJ_ace.js';
import { direkt } from './hilf_marine_ace.js';

export const szenen = [{ id: 'thumb', von: 1, bis: 1, ut: 'aus', baue(b) {
  const a = b.o.a ?? 'hoch', quer = a !== 'hoch', T = 3.2;
  // Maße in Welt-Pixeln: quer = Fläche 1600 x 900 (Ecke unten links 0, 0); hoch = Fläche 1080 x 1350 (Ecke 0, 285)
  const L = quer ? { ax: 1165, ay: -815, ams: 0.97, kx: 500, ky: -520, kms: 0.93, z1: [420, 802, 132, 770], z2: [222, 640, 190, 420], str: [1165, 420] }
    : { ax: 690, ay: -500, ams: 1.0, kx: 285, ky: -215, kms: 0.93, z1: [540, 1540, 146, 1010], z2: [250, 1372, 186, 440], str: [690, 900] };
  const st = strahlen(b, { x: L.str[0], y: L.str[1], anzahl: 16, farbeA: 0xb3201c, farbeB: 0x7a0f14, tempo: 0, radius: 2800, ebene: 1, parallaxe: 1 });
  const hinten = flammen(b, 40, { n: 9, breite: 1150, hoehe: quer ? 620 : 760, seed: 21 }), faust = flammen(b, 59, { n: 5, breite: 200, hoehe: 380, seed: 4 }), gl = glut(b, 45, 26);
  const ace = figur(b, erstelleAce, { x: L.ax, y: L.ay, massstab: L.ams, ebene: 60, name: 'ace', schatten: false }), kind = figur(b, erstelleAceKind, { x: L.kx, y: L.ky, massstab: L.kms, ebene: 70, name: 'kind', schatten: false, rohr: true });
  const g = gruppe(b, 95), w1 = schriftMesh('DAS VERBOTENE', { groesse: L.z1[2], maxBreite: L.z1[3], konturBreite: 0.09, schatten: [5, -7] }), w2 = schriftMesh('KIND', { groesse: L.z2[2], maxBreite: L.z2[3], farbe: '#ffd21f', konturBreite: 0.085, schatten: [7, -9] });
  w1.position.set(L.z1[0], L.z1[1], 0); w2.position.set(L.z2[0], L.z2[1], 0); w1.renderOrder = 1; w2.renderOrder = 2; g.add(w1, w2);
  return { zeichne() {
    const t = T, M = masse(ace), s = ace.wurzel.scale.y; st.zeichne(t);
    ruhe(ace, t, { seed: 5, x: L.ax, y: L.ay, staerke: 0.3 }); gefuehl(ace, 'wut'); ace.zustand.blick = [0, -0.62]; ace.zustand.pupille = 1.45; ace.zustand.lid = 1; ace.zustand.wind = 0.8; ace.zustand.flammen = 0.8; ace.zustand.flammenT = t;
    const sL = punktWelt(ace, 'oberarm_L'); greifen(ace, 'L', [sL[0] + 0.32 * M.UA * s, sL[1] - 0.02 * M.OA * s], 1, { hand: 'faust' }); ace.zustand.arm.L = 'vor'; fertig(ace);
    ruhe(kind, t, { seed: 2, x: L.kx, y: L.ky, staerke: 0.3 }); mitGewicht(kind, 1, () => kind.pose('rohr_schulter'), { fuesse: false }); gefuehl(kind, 'finster'); kind.zustand.blick = [0, 0]; fertig(kind);
    const h = handPunkt(ace, 'L'); faust.zeichne(t, [h[0], h[1] - 60], 1); hinten.zeichne(t, [L.ax, quer ? -40 : 270], 1); gl.zeichne(t, t - 0.6, [L.ax, quer ? 100 : 500], { dauer: 2, breit: 1300, hoch: 900, dauerhaft: true });
    direkt(b, a === 'l' ? [400, 450, 1.35] : a === 'r' ? [1200, 450, 1.35] : [540, 960, 1], 0);
  } };
} }];
