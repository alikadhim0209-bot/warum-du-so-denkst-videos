// hilf_umarmung_ace.js – I03 und I04: Ace fällt Ruffy in die Arme, Ruffy kniet und hält ihn (nach J08 aus ruffyleben01, ohne Wegrutschen: er bleibt in Ruffys Armen).
//   const um = umarmung(b, { x, y });   um.stelle(t, { fall, lehn, fang, augen, traenen, sprichtN });   um.zeig(an);   um.punkte(t) → { kR, kA, mx, my }
// Blut an Aces Brust und am Mund, eine Lache am Boden (Alis Regel vom 26.12.2026), keine offene Wunde. Alles hängt nur an t.
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { ellipse } from '../flach2d/form2d.js';
import { form } from '../motor/effekte2d.js';
import { weich, klemme, mische, ease } from '../motor/zeit.js';
import { zuFigur, armZu, setzeBein, ruhe, schauZu, gefuehl, fertig, kopfPunkt, handPunkt, punktWelt } from '../motor/bewegung_plus.js';
import { figur, gruppe, traenenTropfen } from './hilf_plus.js';
import { rede, zeig as zeigFig } from './hilf_ace.js';
import { kippe, geist, gleiche, knieSitz } from './hilf_IJ_ace.js';
import { lache, spritzer, blutFleck, BLUT } from './hilf_blut_ace.js';

export function umarmung(b, { x: RX, y: RY, ms = 0.36 }) {
  const AXK = RX + 205, AY = RY + 8;
  const ruffy = figur(b, erstelleRuffy17x, { x: RX, y: RY, massstab: ms, ebene: 64, name: 'ruffy_u', verband: true });
  const ace = figur(b, erstelleAce, { x: AXK, y: AY, massstab: ms, ebene: 65, name: 'ace_u', hut: false });
  const gRuffy = geist(b, erstelleRuffy17x, { teile: 'arme', ebene: 66, x: RX, y: RY, massstab: ms, name: 'ruffy_arme', verband: true });
  const gAce = geist(b, erstelleAce, { teile: 'kopf', ebene: 67, x: AXK, y: AY, massstab: ms, name: 'ace_kopf', hut: false });
  const finger = gruppe(b, 66);                                          // Ruffys Fingerkuppen greifen von hinten über Aces Schulter
  for (let i = 0; i < 4; i++) { const f = form(b.stil, ellipse(0, 0, 9.5 - Math.abs(i - 1.5) * 1.1, 3.3, 0, 14), 0xf3c69c, { kontur: 0.3 }); f.position.set(-2 + 1.6 * Math.abs(i - 1.5), 9 - 6 * i, 0); f.rotation.z = 0.14 - 0.09 * i; finger.add(f); }
  const trR = traenenTropfen(b, ruffy, { ebene: 68 }), trA = traenenTropfen(b, ace, { ebene: 68, n: 4 });
  const fleck = blutFleck(b, { ebene: 65.9, seed: 6, laeufe: 3 }), pf = lache(b, { ebene: 62, seed: 5 }), sp = spritzer(b, { ebene: 62, seed: 9, n: 10 });
  const mund = gruppe(b, 67.5); mund.add(form(b.stil, [[-4, 3], [4, 3], [4.5, -26], [2, -35], [-2, -35], [-4, -26]], BLUT, { kontur: 0.35 }));
  const sA = ace.wurzel.scale.y;

  function posiereAce(t, d, L, tFall) {
    const K = ace.knochen, Z = ace.zustand, KNIE = [82, -34];
    const by = d < 0.5 ? mische(744, 520, ease(d * 2)) : mische(520, KNIE[1] + 0.8 * 364 + 18, d * 2 - 1);
    K.becken.position.set(0, by - 3 * Z.atem * d, 0); K.becken.rotation.z = 0; Z.knien = 0;
    for (const [X, q] of [['L', 1], ['R', -1]]) {                        // Knie geben nach, die Stiefel bleiben dahinter am Boden
      const u = klemme(d * 2 - 1), ky = d < 0.5 ? mische(376, 300, ease(d * 2)) : mische(300, KNIE[1], u), kx = q * (50 + 40 * Math.sin(Math.PI * klemme(d * 1.1)) + (KNIE[0] - 50) * u);
      setzeBein(ace, X, [kx, ky], [mische(kx + q * 8, q * 138, u), mische(70, 18, u)], q * 0.8 * u);
    }
    K.bauch.rotation.z = 0.1 * L; K.brust.rotation.z = 0.1 * L; K.hals.rotation.z = 0.05 * d + 0.1 * L; K.kopf.rotation.z = 0.08 * d + 0.14 * L;
    const rot = 0.1 * L, haengt = -(rot + K.bauch.rotation.z + K.brust.rotation.z), schw = 0.1 * Math.sin(t * 5.2) * Math.exp(-Math.max(0, t - tFall) * 1.6) * d;
    K.oberarm_L.rotation.z = haengt + 0.16 + schw; K.unterarm_L.rotation.z = -0.3 * L - 0.1; K.hand_L.rotation.z = -0.12;      // äußerer Arm hängt locker
    K.oberarm_R.rotation.z = haengt - 0.05 + schw; K.unterarm_R.rotation.z = -0.08; K.hand_R.rotation.z = -0.05;
    return rot;
  }

  return {
    ruffy, ace,
    zeig(an) { zeigFig([ruffy, ace], an); for (const g of [gRuffy.wurzel, gAce.wurzel, trR.gruppe, trA.gruppe, finger, fleck.gruppe, pf.gruppe, sp.gruppe, mund]) if (!an) g.visible = false; trR.gruppe.visible = trA.gruppe.visible = !!an; },
    /** tFall = Zeit, zu der die Knie nachgeben. ab = 0…1: Aces nahe Hand sinkt von Ruffys Seite. augen = 0…1 geschlossen. */
    stelle(t, { tFall = -99, ab = 0, augen = 0, traenen = 0.3, spricht = 0, weintR = 0.9 } = {}) {
      const d = weich(t, tFall, tFall + 0.45), L = weich(t, tFall + 0.35, tFall + 0.85), fang = weich(t, tFall + 0.2, tFall + 0.75);
      ruhe(ace, t, { seed: 5, x: AXK, y: AY, blick: false, staerke: 0.6 });
      const rot = posiereAce(t, d, L, tFall);
      ace.wurzel.scale.setScalar(sA); kippe(ace, rot, [0, -34]);
      const seite = zuFigur(ace, [RX + 56, RY + 226 - 30 * ab]);
      void seite; void ab;                                                 // der nahe Arm hängt schlaff herunter (kein Haken um Ruffy)
      const K = ace.knochen, Z = ace.zustand;
      Z.hand = { L: 'locker', R: 'locker' }; Z.arm = { L: 'hinter', R: 'hinter' };
      const TL = punktWelt(ace, 'oberarm_L', [-74, -40]), TR = punktWelt(ace, 'bauch', [-60, 40]), FP = punktWelt(ace, 'oberarm_L', [34, -30]);
      const aRot = ace.wurzel.rotation.z + K.bauch.rotation.z + K.brust.rotation.z;
      K.kopf.rotation.z += 0.07 * augen; K.hals.rotation.z += 0.04 * augen;
      gefuehl(ace, L < 0.9 ? 'ernst' : 'laecheln_traenen');
      Z.lid = L < 0.9 ? mische(0.75, 0.4, d) : mische(0.46, 0.02, augen); Z.traenen = L < 0.9 ? 0 : traenen; Z.blick = [-0.55 * L, -0.1]; Z.mundAuf = 0;
      if (spricht) { rede(ace, t, spricht, { geste: false, staerke: 0.2 }); ace.mund((Z.mundAuf ?? 0) > 0.11 ? 0.06 : 0); }   // kaum geöffnet, sonst das matte Lächeln
      // Ruffy kniet auf beiden Knien, fängt ihn und hält ihn
      ruhe(ruffy, t, { seed: 3, x: RX, y: RY, blick: false }); knieSitz(ruffy, 1, { hoch: 0.85 });
      const RK = ruffy.knochen, RZ = ruffy.zustand, zit = Math.sin(t * 29) * (0.5 + 0.5 * Math.sin(t * 3.1));
      RK.brust.rotation.z += -0.03 * L + 0.006 * zit; RK.kopf.rotation.z += 0.07 * L + 0.008 * zit; RK.hals.rotation.z += 0.03 * L;
      kippe(ruffy, -0.1 * L, [0, -10]);
      RZ.arm = { L: 'hinter', R: 'vor' };
      armZu(ruffy, 'L', zuFigur(ruffy, TL), 1.0, fang, { knick: -1 }); armZu(ruffy, 'R', zuFigur(ruffy, TR), 1.1, fang, { knick: 'tief' });
      RZ.hand = { L: 'locker', R: 'locker' };
      finger.visible = fang > 0.8; finger.position.set(FP[0], FP[1], 0); finger.rotation.z = aRot; finger.scale.setScalar(Math.max(1e-3, weich(fang, 0.8, 1)));
      gefuehl(ruffy, 'schreck'); const gefasst = weich(t, tFall + 1.0, tFall + 1.6);
      RZ.traenen = weintR * gefasst; RZ.pupille = 0.6; if (gefasst > 0.5) RZ.mund = 'traurig'; RZ.mundAuf = mische(0.42, 0.1, gefasst) + 0.05 * Math.abs(zit);
      RZ.hut = false;
      schauZu(ruffy, kopfPunkt(ace), 0.85);
      this._ = { fang, L, tA: Z.traenen, tR: RZ.traenen, blut: weich(t, tFall - 0.3, tFall + 3.2) };
    },
    fertig(t) {
      const q = this._; fertig(ruffy); fertig(ace);
      gleiche(gRuffy, ruffy, q.fang > 0.05); if (gRuffy.wurzel.visible) fertig(gRuffy);
      gleiche(gAce, ace, q.L > 0.25); if (gAce.wurzel.visible) fertig(gAce);
      trR.zeichne(t, q.tR); trA.zeichne(t, q.tA);
      const W = ace.punkte().brust, bp = punktWelt(ace, 'brust', [6, 70]), mp = punktWelt(ace, 'kopf', [12, 34]);
      fleck.zeichne(bp, (W?.a ?? 0) * 0.6 + ace.wurzel.rotation.z * 0.4, ms * 1.55, 0.55 + 0.45 * q.blut);
      pf.zeichne([AXK - 30, RY - 16], 260 + 170 * q.blut, weich(q.blut, 0.08, 0.6)); sp.zeichne([AXK - 10, RY - 26], 210, weich(q.blut, 0.05, 0.4));
      mund.visible = q.L > 0.9; mund.position.set(mp[0], mp[1], 0); mund.rotation.z = 0; mund.scale.set(ms * 1.5, ms * 1.5 * Math.max(0.05, weich(q.L, 0.9, 1)), 1);
    },
    punkte() { const kR = kopfPunkt(ruffy), kA = kopfPunkt(ace); return { kR, kA, mx: (kR[0] + kA[0]) / 2, my: (kR[1] + kA[1]) / 2 }; },
  };
}
