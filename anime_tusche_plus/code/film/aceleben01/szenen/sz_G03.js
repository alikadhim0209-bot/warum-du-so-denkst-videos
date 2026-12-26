// sz_G03.js – Szene G03 (Sätze 96–101): Banaro bei Nacht, Ace stellt Blackbeard, Feuer gegen Finsternis, der Hut fällt. BAUPLAN Abschnitt 5.
import * as THREE from 'three';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleBlackbeard, FILM_MASSSTAB as BBF } from '/flach2d/figur_blackbeard_plus.js';
import { erstelleAceHut } from '/flach2d/dinge_ace_plus.js';
import { ellipse } from '../flach2d/form2d.js';
import { baue as baueBanaro } from '../orte/banaro.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { satz, wort, weich, anteil, zufall, mische, ease } from '../motor/zeit.js';
import { ruhe, gehen, gefuehl, schauZu, armZu, mitGewicht, fertig, kopfPunkt, handPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt, vignette } from './hilf_plus.js';
import { einstellungen, zeig } from './hilf_ace.js';
import { ding } from './hilf_faeden.js';
import { glut, rauchWolken } from './hilf_IJ_ace.js';
import { direkt } from './hilf_marine_ace.js';

/** Feuerkugel wie eine Sonne: Lichthof, Flammenzungen rundum, drei Farbstufen. */
function feuerkugel(b, ebene) {
  const g = gruppe(b, ebene), zungen = [], N = 22;
  for (const [r, a] of [[430, 0.12], [360, 0.18]]) g.add(flaeche(b.stil, ellipse(0, 0, r, r, 0, 48), 0xff9a3a, { alpha: a, ordnung: 0 }));
  for (let i = 0; i < N; i++) { const h = 86 + 60 * zufall(3, i), o = form(b.stil, [[-46, -40], [-34, 26], [-4, h], [30, 30], [46, -40]], i % 2 ? 0xe8501c : 0xf58a2a, { kontur: 0.6, ordnung: 1 + (i % 2) }), k = new THREE.Group(); k.renderOrder = ebene; o.position.set(0, 232, 0); k.add(o); k.rotation.z = (i / N) * Math.PI * 2; g.add(k); zungen.push(o); }
  [[250, 0xf07a22], [205, 0xffa63c], [140, 0xffcf66]].forEach(([r, f], i) => g.add(form(b.stil, ellipse(0, 0, r, r, 0, 44), f, { kontur: i ? 0 : 0.8, ordnung: 5 + i })));
  return { gruppe: g, zeichne(t, p, k) { g.visible = k > 0.01; g.position.set(p[0], p[1], 0); g.scale.setScalar(k * (1 + 0.03 * Math.sin(t * 7))); zungen.forEach((o, i) => o.scale.set(1, 0.8 + 0.35 * Math.sin(t * 11 + i * 1.9), 1)); } };
}
/** Schwarze Wand: viele dunkle Ballen mit violettem Rand wachsen von rechts herein. */
function finsternis(b, ebene, n = 34, vonUnten = false) {
  const g = gruppe(b, ebene), ms = [];
  for (let i = 0; i < n; i++) { const r = 130 + 130 * zufall(12, i), k = new THREE.Group(); k.add(form(b.stil, ellipse(0, 0, r, r * 0.9, 0, 26), 0x4a2c72, { kontur: 0, ordnung: 0 })); k.add(flaeche(b.stil, ellipse(0, 0, r - 12, r * 0.9 - 12, 0, 26), i % 3 ? 0x120c1c : 0x1c1230, { ordnung: 1 })); g.add(k); k.renderOrder = ebene; ms.push({ k, x: zufall(13, i), y: zufall(14, i), ph: 6 * zufall(15, i) }); }
  return { gruppe: g, zeichne(t, x0, x1, yu, yo, k) { g.visible = k > 0.01; for (const m of ms) { const x = mische(x1 + 400, x0 + (x1 - x0) * m.x, ease(Math.min(1, k * 1.35 - 0.35 * (vonUnten ? m.y : m.x)))); m.k.position.set(x + 22 * Math.sin(t * 1.7 + m.ph), yu + (yo - yu) * m.y + 18 * Math.cos(t * 1.3 + m.ph), 0); m.k.scale.setScalar(0.85 + 0.15 * Math.sin(t * 2.2 + m.ph)); } } };
}

export const szene = {
  id: 'G03', von: 96, bis: 101, ut: 'auto', stark: ['Teach', 'Blackbeard', 'Nein', 'Sonne', 'Finsternis', 'verlierst'], ein: { art: 'vordergrund', sorte: 'rauch', richtung: 'rechts' },
  baue(b) {
    const ort = legeOrt(b, baueBanaro, { teil: 'ruine' }), A = ort.anker, BO = ort.boden, AX = A.ace[0], SO = A.sonne;
    const bb = figur(b, erstelleBlackbeard, { x: A.sitz[0], y: A.sitz[1], massstab: 0.45 * BBF, ebene: 60, name: 'blackbeard', outfit: 'mantel' }), ace = figur(b, erstelleAce, { x: AX, y: BO, massstab: 0.45, ebene: 62, name: 'ace' });
    const sonne = feuerkugel(b, 40), nacht = finsternis(b, 56), schwarz = finsternis(b, 70, 90, true), funken = glut(b, 74, 16), rauch = rauchWolken(b, 58, 8, 0x1a1226, 0.55), hut = ding(b, erstelleAceHut, { massstab: 0.45 * 1.063, ebene: 63, punkt: 'boden' }), vig = vignette(b, { mitte: [540, 960], innen: 330 });
    const t1 = satz(96).start, tF = wort(96, 'findest'), tEr = satz(97).start, tU = wort(97, 'und'), tW = satz(98).start, tAn = wort(98, 'dich'), tN = satz(99).start, tFe = satz(100).start, tSe = wort(100, 'seine'), tSch = wort(100, 'schluckt') + 0.35, tV = satz(101).start, tE = satz(102).start;
    const E = einstellungen('G03', [[t1, 'geht'], [tF, 'sitzt'], [tEr, 'gesicht'], [tU, 'hand'], [tW, 'beide'], [tN, 'nein'], [tFe, 'sonne'], [tSe, 'total', { weit: true }], [tSch, 'schluckt'], [tV, 'hut']], tE);
    return { zeichne(t) {
      const e = E.bei(t), n = e.name, u = e.u; ort.zeichne(t); zeig(ace, n !== 'hut'); zeig(bb, n !== 'hut' && n !== 'sonne' && n !== 'schluckt'); hut.halter.visible = n === 'hut';
      // Blackbeard sitzt auf dem Trümmerblock, reicht die Hand, Finsternis um die Hand
      const reicht = weich(t, tAn - 0.15, tAn + 0.35) * (1 - weich(t, tN + 0.3, tN + 0.9)), dk = weich(t, tU - 0.1, tU + 0.8), steht = t > tSe - 0.02;
      ruhe(bb, t, { seed: 7, x: A.sitz[0], y: A.sitz[1], staerke: steht ? 1 : 0.4 });
      if (!steht) { mitGewicht(bb, 1, () => bb.pose('sitzen'), { fuesse: false }); if (reicht > 0) mitGewicht(bb, reicht, () => bb.pose('sitzen_reichen'), { fuesse: false }); }
      gefuehl(bb, n === 'gesicht' || n === 'hand' ? 'boese_lachen' : 'boese');   // Alis Regel: Böse sehen böse aus
      if (n === 'gesicht') bb.zustand.wackel = Math.sin(t * 14) * 0.6;
      bb.zustand.dunkel = steht ? 1 : dk * 0.9; bb.zustand.dunkelHand = steht ? 'beide' : 'R'; bb.zustand.dunkelT = t; schauZu(bb, kopfPunkt(ace), 0.5);
      if (steht) { armZu(bb, 'R', [-560, 1250], -1.0, 1); armZu(bb, 'L', [560, 1250], 1.0, 1); bb.zustand.hand = { L: 'offen', R: 'offen' }; bb.zustand.arm = { L: 'vor', R: 'vor' }; }
      // Ace
      if (t < tF - 0.05) { gehen(ace, t, { x0: AX - 330, x1: AX, y: BO, t0: t1 - 0.4, t1: tF - 0.1, seed: 5 }); gefuehl(ace, 'ernst'); }
      else {
        ruhe(ace, t, { seed: 5, x: AX, y: BO }); gefuehl(ace, t > tN ? 'wut' : 'ernst'); schauZu(ace, kopfPunkt(bb), 0.7);
        const nein = t > tN && t < tFe ? Math.sin((t - tN) * 9) * (1 - anteil(t, tN + 0.3, tFe)) : 0; ace.knochen.kopf.rotation.z += 0.03 * nein; ace.zustand.dreh = (ace.zustand.dreh ?? 0) + 0.35 * nein;
        const auf = weich(t, tFe - 0.05, tFe + 0.5); if (auf > 0) { armZu(ace, 'R', [-215, 1900], -2.95, auf, { knick: -1 }); ace.zustand.hand.R = 'offen'; ace.zustand.arm.R = 'vor'; armZu(ace, 'L', [250, 900], 0.5, auf); ace.zustand.hand.L = 'faust'; }
        ace.zustand.flammen = 0.75 * weich(t, tN + 0.1, tFe) * (1 - weich(t, tSch + 0.3, tV)); ace.zustand.flammenT = t; if (t > tSch) gefuehl(ace, 'schreck'), ace.zustand.mundAuf = 0;
      }
      fertig(bb); fertig(ace);
      const hB = handPunkt(bb, 'R'), so = n === 'sonne' ? [AX + 60, BO + 1230] : [SO[0], BO + 1330];
      sonne.zeichne(t, so, ['sonne', 'total', 'schluckt'].includes(n) ? weich(t, tFe, tFe + 1.1) * (n === 'schluckt' ? 1 - 0.75 * weich(t, tSch, tV) : 1) : 0);
      nacht.zeichne(t, 640, 1500, 700, 2000, n === 'total' ? 0.55 + 0.45 * weich(t, tSe, tSe + 0.9) : 0); if (n === 'total') nacht.gruppe.renderOrder = 39;
      schwarz.zeichne(t, AX - 480, AX + 520, BO - 200, BO + 1250, n === 'schluckt' ? weich(t, tSch - 0.55, tSch + 0.8) : 0);
      rauch.zeichne(t, hB, { breit: 260, hoch: 420, k: n === 'hand' || n === 'sitzt' || n === 'beide' ? dk : 0, tempo: 0.4, groesse: 0.7 });
      funken.zeichne(t, tN, [AX, BO + 300], { dauer: 1.4, breit: 420, hoch: 900, dauerhaft: true }); funken.gruppe.visible = ['nein', 'sonne', 'total'].includes(n);
      const HP = A.hut, f = Math.min(1, (t - tV + 0.05) / 0.45), y = f < 1 ? HP[1] + 520 * (1 - f * f) : HP[1] + 26 * Math.max(0, Math.sin((t - tV - 0.4) * 11)) * Math.exp(-(t - tV - 0.4) * 6);
      hut.halter.position.set(HP[0], y, 0); hut.halter.rotation.z = 0.5 * (1 - f) + 0.05 * Math.sin(t * 12) * Math.exp(-Math.max(0, t - tV - 0.4) * 4); hut.zustand.staub = 0.6; hut.neu();
      vig.zeichne(n === 'hut' ? 0.75 * weich(t, tV + 0.35, tE - 0.1) : 0);
      const kB = kopfPunkt(bb), kA = kopfPunkt(ace);
      direkt(b, { geht: [ace.wurzel.position.x + 30, BO + 430, 1.35], sitzt: [A.sitz[0] - 20, BO + 390, 1.45], gesicht: [kB[0], kB[1] - 70, 2.3], hand: [hB[0] + 60, hB[1] + 40, 2.4], beide: [690, BO + 440, 1.0], nein: [kA[0], kA[1] - 120, 2.1], sonne: [AX + 40, BO + 800, 1.02], total: [640, BO + 860, 0.82], schluckt: [AX + 20, BO + 560, 1.5], hut: [HP[0], HP[1] + 60, 2.6] }[n], u);
      autoUt(b, [ace, bb].filter((q) => q.wurzel.visible));
    } };
  },
};
