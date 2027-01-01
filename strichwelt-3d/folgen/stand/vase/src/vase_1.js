// Folge "vase", Teil 1: der Finger, alle Koepfe, die Scherben, Mamas leise Frage
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import { titelkarte } from './titelkarte.js';
import * as H from './vase_hilfe.js';
import { V, klemm, weich, stoss, misch, feder, h, kopf, lage, MIENE, ORT, KT, ZEIGT } from './vase_hilfe.js';
const anfang = (plan) => ({ id: 'anfang', ab: 0, ueber: (x, t) => titelkarte(x, t, ['ER LÜGT!'], [0, 2.0], 200, { gross: 190 }), bau(R, plan, S) {
  const o = H.runde(R), cam = new Kamera(60), an = (w, n) => plan.an(w, n);
  const t2 = an('Und die'), tM = an('die ganze'), tP = an('Familie') - 0.05, tO = an('dreht') + 0.1, tB = an('Auf dem') - 0.1, tV = an('Vase'), tH = an('hundert'), tU = an('Die von') + 0.05, tL = an('Mama schreit') - 0.05, tF = an('Sie fragt'), tW = an('Warst', 2), tN = an('Du sagst') - 0.05, tA = an('Aber du') - 0.05;
  const K = [[0, [0, 1.13, 1.13], [0.02, 1.0, -0.75], 60], [0.22, [0, 1.15, 1.2], [0.02, 1.01, -0.75], 60, 'raus'], [1.5, [0, 1.15, 1.16], [0.02, 1.01, -0.75], 59], [1.62, [0, 1.17, 1.24], [0.02, 1.03, -0.75], 60, 'raus'], [t2 - 0.05, [0, 1.17, 1.22], [0.02, 1.02, -0.75], 59],
    [t2 + 0.28, [0, 1.24, 2.05], [0.01, 0.92, -0.72], 60], [tO - 0.25, [0.02, 1.24, 2.02], [0.06, 0.93, -0.72], 59], [tO + 0.05, [0.02, 1.2, 1.7], [1.25, 0.95, -0.15], 57], [tB - 0.08, [0.03, 1.2, 1.66], [1.24, 0.96, -0.15], 55],
    [tB + 0.32, [-0.1, 1.16, 1.5], [-1.4, 0.02, 0.74], 55], [tV - 0.1, [-0.15, 1.12, 1.48], [-1.44, 0.02, 0.73], 53], [tV + 0.35, [-0.72, 0.82, 1.32], [-1.46, 0.02, 0.72], 50], [tU - 0.15, [-0.82, 0.74, 1.22], [-1.5, 0.02, 0.7], 48],
    [tU + 0.18, [-0.3, 1.2, 1.3], [-0.92, 1.9, -1.97], 31], [tL - 0.1, [-0.3, 1.2, 1.3], [-0.92, 1.92, -1.97], 27], [tL + 0.22, [0, 1.17, 1.45], [-0.46, 1.1, -0.7], 52], [tF, [0, 1.17, 1.45], [-0.46, 1.1, -0.7], 50], [tW - 0.1, [0.0, 1.16, 1.42], [-0.12, 1.1, 0.28], 57], [tN - 0.1, [0.0, 1.16, 1.46], [-0.12, 1.11, 0.28], 54],
    [tN + 0.22, [0, 1.16, 1.34], [0.02, 0.54, 0.62], 56], [tA - 0.1, [0, 1.15, 1.34], [0.03, 0.55, 0.6], 54], [tA + 0.2, [0, 1.15, 1.25], [0, 1.03, -0.75], 46], [S.bis, [0, 1.14, 1.05], [0, 1.04, -0.75], 41]];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const j = t < 1.2 ? 0 : 1, tz = j ? an('zeigt') : 0; kopf(cam, K, t, { schlag: 0.5 * stoss(t, 0.1, 0.4, 6) + 0.25 * stoss(t, tz + 0.1, 0.4, 6) });
    const dr = (t0, von) => { const u = weich(t0, t0 + 0.16, t); return u > 0.5 ? { schaut: cam } : { gier: von * (1 - u), blick: [von, 0.1] }; }, lehn = t > tF && t < tN + 0.16 ? weich(tF, tW, t) * (1 - weich(tN - 0.3, tN + 0.14, t)) : 0, mo = ORT.m.map((v, i) => misch(v, [-0.12, -0.21, 0.28][i], lehn));
    const zeig = t < tL, nb = t > tA - 0.2, ru = t < t2 ? 0.8 + 0.2 * Math.sin(t * 30) : 0, red = t < 0.9 ? Math.max(0.35, redet(plan, t, 0, 0.9)) : 0;
    const B = new V(0.13, 0.84, -0.69);
    o.bild(t, cam, {
      m: t < t2 - 0.2 ? { gier: 0.8, blick: [0.9, 0], gesicht: MIENE.starr } : t < tL ? { ...dr(tM, 0.9), gesicht: t > tM + 0.1 ? MIENE.starr : MIENE.sorge } : lehn > 0 ? { ort: mo, neigung: 0, arme: '', gesicht: t > tW ? { augen: 'offen', brauen: 'traurig', mund: 'zu' } : MIENE.sorge, sprechen: 0.55 * redet(plan, t, tW, an('Leise') - 0.08), hand: { l: h([-0.3, 0.78], 'faust', { ellbogen: -1 }), r: h([0.3, 0.78], 'faust', { ellbogen: 1 }) }, blinzeln: t < tW ? true : undefined } : { gesicht: MIENE.sorge },
      b: zeig ? { gesicht: t < 1.9 ? MIENE.sauer : { augen: 'weit', brauen: 'wuetend', mund: 'zaehne' }, sprechen: red || undefined, schweiss: 0.5, arme: 'l', hand: { l: h(new V(-0.17, KT + 0.045, -0.42), 'faust', { ellbogen: 1 }), r: h(new V(0.2, KT - 0.3, -0.7), 'faust') } } : nb ? { gesicht: { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, blick: t < tA + 0.75 ? [0.9 * Math.sin((t - tA) * 5), -0.2] : undefined, schaut: t < tA + 0.75 ? undefined : cam, schweiss: 1, kopfneig: 0.05 * Math.sin(t * 7) } : { blick: [0.3, 0.9], gesicht: MIENE.bitte, arme: lehn > 0 ? '' : 'lr' },
      p: t < t2 - 0.2 ? { gier: -0.8, blick: [-0.9, 0], gesicht: MIENE.starr } : { ...dr(tP, -0.9), gesicht: MIENE.streng },
      o: { ...dr(tO + 0.05, -1), gesicht: t > tO + 0.12 ? { augen: 'weit', brauen: 'hoch', mund: 'o' } : MIENE.sorge },
    }, { frei: t < tB, dampfAn: t > tB, hund: { dreh: -1.0 * (1 - weich(tO + 0.35, tO + 0.5, t)), nick: 0.1, neig: 0.22 * weich(tO + 0.5, tO + 0.65, t) } });
    if (zeig) { const u = t < 1.2 ? misch(0.1, 1, feder(klemm((t + 0.05) / 0.3))) : 1 - 0.16 * weich(1.25, 1.5, t) + 0.16 * feder(klemm((t - tz) / 0.28)), b = weich(t2, t2 + 0.3, t), ziel = new V(0.14, misch(0.84, 0.8, b), misch(0.24, -0.06, b)), n = B.clone().lerp(ziel, u); n.x += 0.004 * Math.sin(t * 40) * (t < 1 ? 1 : 0.3); o.ba.zeige({ von: B, ueber: B.clone().lerp(n, 0.45).add(new V(0.42, 0.0, 0.05)), nach: n, q: lage(new V(-0.24, 0.1, 0.6), new V(1, 0, 0.25)), f: [0, 0.95, 1, 1], d: 0.35 }); }
    if (t < tB || t > tL) { const faellt = t - (tN + 0.55); o.essen(cam, t, t > tN ? 1 : 0.2, t > tN ? 1 : 0.3); if (lehn > 0.1 && t < tN) { o.ich.r.weg(); o.ich.l.weg(); o.ga.visible = false; } if (t > tN - 0.05 && t < tA + 0.1) { o.nu.visible = true; o.ga.updateMatrixWorld(); const p = o.ga.localToWorld(new V(0, 0.11, 0)); o.nu.position.copy(p); if (faellt > 0) o.nu.position.y = Math.max(KT + 0.075, p.y - 4.9 * faellt * faellt); } }
  } };
} });
export const teil1 = (plan) => [anfang(plan)];
