// Folge "schild", Teil 4: Zeitraffer unter dem Schild; Los Angeles: acht Jahre, acht Nester
import * as H from './schild_hilfe.js';
import { V, klemm, weich, misch, stoss, schnitte, S, C, PI, STEG, SM, ZA } from './schild_hilfe.js';
import { faehrt } from './schild_1.js';
const J = ['sommer', 'herbst', 'winter', 'fruehling'];
const zeit = (plan) => ({ id: 'zeit', ab: plan.an('Eine Woche') - 0.06, bau(R, plan, Sz) {
  const s = H.dazuBruecke(H.buehne(R)), { cam, b } = s, t0 = Sz.ab, tM = plan.an('Ein Monat'), tN = plan.an('Neun Monate'), tK = plan.an('Keiner merkt') - 0.06, tP = plan.an('Plötzlich') - 0.06, tJ = plan.an('jeder die');
  const ruf = s.fig('rudi', H.RUDI), sch = s.dazu('schaf', () => new H.Schaf(0.8)), stuhl = s.dazu('stuhl', () => { const B = new H.Bau(b.W); for (const q of [-0.3, 0.3]) { B.stange('metall', 0.018, [-0.26, 0.02, q], [0.28, 0.46, q], { c: 0xcfd8e4 }); B.stange('metall', 0.018, [0.28, 0.02, q], [-0.26, 0.46, q], { c: 0xcfd8e4 }); B.stange('metall', 0.018, [-0.24, 0.42, q], [-0.42, 1.0, q], { c: 0xcfd8e4 }); } B.kasten('farbe', [0.5, 0.03, 0.58], [0, 0.44, 0], { c: 0xd8342a }); B.kasten('farbe', [0.03, 0.54, 0.58], [-0.34, 0.74, 0], { c: 0xd8342a, r: [0, 0, 0.3] }); return B.fertig(); });
  return { scene: s.scene, look: s.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[t0, [-15, 2.3, 15.6], [-1, 5.0, 8.6], 62], [tK, [-14.3, 2.1, 15.6], [-1, 5.1, 8.5], 62]]], [tK, [[tK, [0, 0, 0], [1, 0, 0], 40]]], [tP, [[tP, [-17.6, 2.3, 18.3], [3, 2.9, 10.2], 56], [Sz.bis, [-18.6, 3.2, 18.6], [5, 3.0, 10.2], 56]]]], t, { wackeln: 0.004 });
    if (i === 0) { // Jahreszeiten: Woche (Sommer), Monat (Herbst), neun Monate (Winter, Fruehling)
      const A = tM - 0.1, B = tN - 0.1, D = tN + 0.5, w = 0.24; let j0 = 0, j1 = 0, u = 0; if (t >= A) { j0 = 0; j1 = 1; u = weich(A - 0.05, A + w, t); } if (t >= B) { j0 = 1; j1 = 2; u = weich(B - 0.05, B + w, t); } if (t >= D) { j0 = 2; j1 = 3; u = weich(D - 0.05, D + w, t); }
      s.ruhe(t, { jahr: [J[j0], J[j1], u] }); const jetzt = u > 0.5 ? J[j1] : J[j0]; const tag = (t - t0) * 2.1; b.helle(0.62 + 0.38 * C(tag * 2 * PI)); const w2 = faehrt(s, t, t0 + 1.0, -2, { lane: 'ab', v: 12 }); w2.a.g.visible = false;
      s.setz(ruf, -10.65, 0, 14.2, { haltung: 'sitzt', koerper: 0.35, gier: 0.55 + 0.25 * S(t * 5), nick: -0.25, sitz: 0.45, kleid: 0, gesicht: { augen: 'offen', brauen: 'frech', mund: jetzt === 'winter' ? 'zaehne' : 'grinsen' }, hut: jetzt === 'winter' ? { art: 'zipfel' } : jetzt === 'sommer' ? { art: 'stroh' } : null, arme: 'verschraenkt' }, t); stuhl.visible = true; stuhl.position.set(-10.6, -0.03, 14.2); stuhl.rotation.y = 0.2; sch.g.position.set(-9.2, -0.02, 13.7); sch.g.rotation.y = 0.5; sch.zeige(t * 2, { kau: 1 }); s.ende(t, t * 1.7, { ab: false }); b.treibe(jetzt, t * 2.2, cam); return; }
    if (i === 1) { // im Wagen, pfeifend, Ausfahrtspur: niemand merkt etwas
      s.ruhe(t, {}); const wf = faehrt(s, t, tK, -26, { lane: 'ab', v: b.v.ab }), { a, p } = wf, f = (s.fahrer ??= H.rudiFahrer(s, a)); a.zeige({ strecke: p[0], lenk: 0.02 * S(t * 3), blinker: 'rechts' }, t); const tk = plan.an('Nur komisch') - 0.05, k = klemm((t - tK) / 2.3);
      H.anAuto(cam, { p, r: 0 }, [[tK, [3.0, 1.2, -0.75], [0.1, 1.12, -0.3], 40], [tP, [3.3, 1.12, -0.85], [0.1, 1.2, -0.28], 41]], t, { wackeln: 0.01 }); const kom = t > tk; f.zeige({ gesicht: kom ? { augen: 'offen', brauen: 'hoch', mund: 'schief' } : { augen: 'halb', brauen: 'hoch', mund: 'o' }, gier: kom ? misch(0, 0.75, weich(tk, tk + 0.25, t)) : 0.3 * S((t - tK) * 4), kopfneig: 0.1 * S((t - tK) * 8), nick: kom ? 0 : -0.15 }, cam, t); void k; s.ende(t, t, { ab: [p[0] - 9, p[0] + 9], c: false }); b.treibe('fruehling', t, cam); return; }
    s.ruhe(t, { jahr: ['fruehling'] }); stuhl.visible = true; stuhl.position.set(-12.7, -0.03, 15.0); stuhl.rotation.y = -0.5; const ju = weich(tJ - 0.1, tJ + 0.1, t); s.setz(ruf, -12.6, 0, 15.0, { haltung: 'sitzt', koerper: 0.5, gier: 0.75 - 0.9 * ju, gesicht: ju > 0.5 ? { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } : { augen: 'weit', brauen: 'hoch', mund: 'o' }, arme: ju > 0.5 ? { l: 'jubelt', r: 'jubelt' } : undefined }, t); sch.g.position.set(-11.6, -0.02, 15.9); sch.g.rotation.y = 0.3 + PI * 0.9; sch.zeige(t, { kau: 1, dreh: -0.5 }); s.ende(t, t, {}); b.treibe('fruehling', t, cam);
  } };
} });
// ---------- Los Angeles ----------
const la = (plan) => ({ id: 'la', ab: plan.an('In Los Angeles') - 0.06, bau(R, plan, Sz) {
  const s = H.buehne(R, 'tag', { palmen: true }), { cam, b } = s; if (!s.lasche) H.dazuBruecke(s);
  const t0 = Sz.ab, tD = plan.an('Da blieb') - 0.06, tA = plan.an('acht Jahre'), mann = s.fig('kunst', H.KUNST), vogel = s.dazu('vogel', () => new H.Vogel(0xd8532a, 1.25)), nester = (s.nester ??= Array.from({ length: 8 }, (_, n) => { const g = H.nest(n + 1); s.scene.add(g); s.extra.push(g); return g; }));
  const ort = (n) => new V(-0.78, SM + SH2, ZA - 1.72 + n * 0.49), SH2 = H.SH / 2 + 0.01;
  return { scene: s.scene, look: s.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[t0, [-5.6, 7.75, 1.7], [-0.95, 7.3, 4.9], 50], [tD, [-6.6, 8.3, 2.1], [-0.9, 7.5, 5.5], 52]]], [tD, [[tD, [-12.6, 9.0, 5.4], [-0.8, 8.15, 7.2], 43], [Sz.bis, [-11.4, 9.5, 5.8], [-0.8, 8.3, 7.3], 43]]]], t);
    s.ruhe(t, {}); s.lasche.visible = true;
    if (i === 0) { const q = H.takt(t - t0, 0.8, 0.95); mann.g.visible = true; mann.g.position.set(-1.08, STEG, 4.06); H.schraubt(mann, { koerper: 0.35, gier: 0.45 - 0.5 * weich(plan.an('wirklich'), plan.an('wirklich') + 0.25, t), gesicht: { augen: 'halb', brauen: q.zug > 0.3 ? 'wuetend' : 'hoch', mund: q.zug > 0.3 ? 'zaehne' : 'schief' }, gurt: 'l', neigung: 0.06 * q.zug, hand: { l: { ziel: [-0.44, 0.64], ellbogen: -1 } } }, H.MUT, cam, t, q, { ellbogen: -1 }); H.amSeil(s, mann, 3.5); s.ende(t, t); return; }
    // acht Jahre: je Jahr ein Tag-Nacht-Wechsel und ein Nest; das achte sitzt auf "acht"
    const t1 = tD + 0.08, T = (tA + 0.06 - t1) / 8, k = (t - t1) / T, n = Math.min(7, Math.max(0, Math.floor(k))), u = k - n, fertig = k >= 8; nester.forEach((g, m) => { const v = m < n || fertig ? 1 : m === n ? klemm((u - 0.35) / 0.5) : 0; g.visible = v > 0.02; g.scale.set(0.8 + 0.2 * v, v * (fertig && m === 7 ? H.feder(t - tA + 0.1, 24, 7) : 1), 0.8 + 0.2 * v).multiplyScalar(0.76); g.position.copy(ort(m)); });
    b.helle(fertig ? 1 : 0.3 + 0.7 * (0.5 + 0.5 * C(k * 2 * PI))); const a = ort(n), z = fertig ? weich(0, 0.35, t - tA) : 0, flug = fertig ? 1 - z : 1 - klemm(S(u * PI) * 1.8 - 0.4); const von = n ? ort(n - 1) : ort(0).add(new V(0, 1, -1.6)); const p = von.lerp(a, weich(0, 0.45, u)); if (fertig) p.copy(ort(7)); vogel.g.position.set(p.x - 0.12, p.y + 0.3 + 0.55 * S(klemm(u / 0.5) * PI) * (fertig ? 0 : 1), p.z); vogel.g.rotation.y = fertig ? PI + 0.5 : -PI / 2 - 0.25; vogel.zeige(t, { fl: fertig ? 0 : misch(0.25, 1, flug), zweig: !fertig }); if (fertig) vogel.g.position.y += 0.05 * Math.abs(S((t - tA) * 7)) * (1 - weich(0.6, 1, t - tA));
    s.ende(t, t * (fertig ? 1 : 1.8), {});
  } };
} });
export const teil = (plan) => [zeit(plan), la(plan)];
