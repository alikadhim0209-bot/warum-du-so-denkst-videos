// Folge "schild", Teil 1: Er klettert, er schraubt; dann die verpasste Ausfahrt bei jedem Wetter
import * as H from './schild_hilfe.js';
import { V, klemm, weich, misch, stoss, schnitte, S, C, PI, fliege, STEG, MUT } from './schild_hilfe.js';
const E1 = new URLSearchParams(location.search).get('e') === '1' ? 1 : -1, LZ = 12.98, LX = -1.32;
const anfang = (plan) => ({ id: 'anfang', ab: 0, ueber: (x, t, B) => H.haken(x, t, B, 0.15, 1.95, [['WIRD ER', '#fff', 0.9], ['ERWISCHT?', '#ffd21f', 1.12]], 0.13), bau(R, plan, Sz) {
  const s = H.dazuBruecke(H.buehne(R)), { cam, rudi } = s, t1 = plan.an('Am helllichten') - 0.06, t2 = plan.an('Und schraubt') - 0.05, t3 = plan.an('falsches') - 0.05;
  return { scene: s.scene, look: s.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[0, [-3.5, 9.5, 4.4], [-1.0, 7.6, 3.15], 58], [t1, [-3.4, 10.3, 4.1], [-1.0, 8.4, 3.1], 56]]], [t1, [[t1, [-25, 9.5, 11], [8, 4.6, 5], 46], [t2, [-22, 10.4, 10], [8, 4.8, 5], 45]]], [t2, [[t2, [-3.9, 8.0, 3.7], [-0.9, 7.34, 4.85], 48], [t3, [-4.0, 8.05, 3.8], [-0.9, 7.34, 4.95], 48], [t3 + 0.75, [-7.6, 8.5, 1.4], [-0.8, 7.55, 5.9], 54], [Sz.bis, [-7.9, 8.6, 1.2], [-0.8, 7.55, 5.95], 54]]]], t);
    s.ruhe(t, { schild: true }); s.lasche.visible = true;
    if (i === 0) { // Steigleiter ueber den Spuren: Haende und Fuesse greifen abwechselnd um
      const T = 0.6, k = (t + 0.25) / T, n = Math.floor(k), u = weich(0.1, 0.75, k - n), st = 0.32, h = (j) => 6.5 + st * (Math.floor((n + j) / 2) * 2 - j + ((n + j) % 2 ? 2 * u : 0)), y = 6.42 + st * (n + u);
      s.setz(rudi, -1.22, y, 2.96, { haltung: 'steht', kippt: 0.3, koerper: -0.2, gier: 0.3, nick: 0.2, gesicht: { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, blick: [0.15, 0.7], schweiss: 1, gurt: 'l', haelt: { l: H.stangenhand(undefined, undefined, 1), r: H.stangenhand(undefined, undefined, -1) }, hand: { r: { ziel: new V(-0.66, h(0) + 0.66, 3.2), winkel: 0, ellbogen: 1 }, l: { ziel: new V(-0.66, h(1) + 0.66, 2.72), winkel: 0, ellbogen: -1 } }, fuss: { r: [0.13, h(1) - y], l: [-0.13, h(0) - y] }, kopfneig: 0.05 * S(t * 7), blinzeln: false }, t); H.amSeil(s, rudi, 3.9, 0.05, 1);
    } else { const q = H.takt(t - t2 + 0.1, 0.8, 0.95), g = i === 1 ? 'weit' : t > t3 + 0.5 ? 'halb' : 'gekniffen';
      rudi.g.visible = true; rudi.g.position.set(-1.08, STEG, 4.06); H.schraubt(rudi, { koerper: 0.35, gier: t > t3 + 0.55 ? -0.35 : 0.5, gesicht: { augen: g, brauen: t > t3 + 0.5 ? 'frech' : 'traurig', mund: t > t3 + 0.5 ? 'schief' : q.zug > 0.3 ? 'zaehne' : 'zu' }, schweiss: 0.9, gurt: 'l', hand: { l: { ziel: [-0.5, 0.72 + 0.02 * S(t * 9)], ellbogen: -1 } }, neigung: 0.05 + 0.07 * q.zug, kopfneig: 0.05 * q.zug }, MUT, cam, t, q, { ellbogen: E1 }); H.amSeil(s, rudi, 3.5); }
    if (i === 1) s.amLaster(t, t1 + 0.6, 4); s.ende(t);
  } };
} });

// ---------- Warum: er verfaehrt sich, jeden Tag ----------
// Rudis Wagen auf der Spur 'c' der Buehne s, faehrt im Tempo der Spur; f0 = Zeit, zu der er bei x0 ist
export const faehrt = (s, t, t0, x0, { lane = 'c', v } = {}) => { const a = s.dazu('wagen', () => H.rudisWagen()), V0 = v ?? s.b.v[lane], x = x0 + V0 * (t - t0), z = lane === 'c' ? 3.7 : lane === 'b' ? 0 : H.ZA; a.g.visible = true; a.g.position.set(x, 0, z); a.g.rotation.y = 0; return { a, x, z, p: [x, 0, z], frei: { [lane]: [x - 15, x + 15], ab: true } }; };
const fahrer = (s, a) => (s.fahrer ??= H.rudiFahrer(s, a));
const taeglich = (plan, ab, st, nr) => ({ id: 'tag' + nr, ab, bau(R, plan2, Sz) {
  const s = H.buehne(R, st), { cam } = s, t0 = Sz.ab;
  return { scene: s.scene, look: s.look, cam, zeige(t) {
    s.ruhe(t, { schild: false }); const w = faehrt(s, t, t0, [-4, 2, -24, -6][nr]), { a, p } = w, f = fahrer(s, a), sch = s.dazu('schaf', () => new H.Schaf(0.8));
    const ruck = nr === 0 ? stoss(t, plan.an('verfährt'), 0.5, 7) : 0;
    a.zeige({ strecke: p[0], licht: nr > 0 && nr < 3 ? 1 : 0, wischer: nr === 1 ? t : 0, lenk: 0.02 * S(t * 3), bremslicht: 0, nick: 0.01 * ruck }, t);
    if (nr === 0) H.anAuto(cam, { p, r: 0 }, [[t0, [3.5, 1.5, -0.95], [0.1, 1.02, -0.12], 36], [Sz.bis, [2.7, 1.42, -0.9], [0.1, 1.05, -0.22], 33]], t, { wackeln: 0.014 });
    if (nr === 1) H.anAuto(cam, { p, r: 0 }, [[t0, [2.5, 1.35, -0.1], [0, 1.03, -0.3], 34], [Sz.bis, [2.35, 1.35, -0.15], [0, 1.03, -0.32], 33]], t, { wackeln: 0.012 });
    if (nr === 2) H.anAuto(cam, { p, r: 0 }, [[t0, [3.6, 1.3, -1.9], [0.3, 1.0, -0.15], 42], [Sz.bis, [3.1, 1.28, -1.6], [0.25, 1.02, -0.15], 42]], t, { wackeln: 0.02 });
    if (nr === 3) H.anAuto(cam, { p, r: 0 }, [[t0, [3.1, 1.42, 0.1], [0, 1.04, -0.02], 42], [Sz.bis, [2.7, 1.4, 0.05], [0, 1.04, -0.02], 42]], t, { wackeln: 0.012 });
    const tv = plan.an('verfährt'), u = t - t0;
    const pose = nr === 0 ? { gesicht: t < tv - 0.1 ? { augen: 'offen', brauen: 'traurig', mund: 'klein' } : { augen: 'weit', brauen: 'hoch', mund: 'o' }, gier: t < tv - 0.1 ? 0.5 * S(u * 3.4) : misch(0.1, -1.05, weich(tv - 0.1, tv + 0.2, t)), nick: -0.15 } : nr === 1 ? { gesicht: { augen: 'halb', brauen: 'wuetend', mund: 'wellig' }, gier: 0.15, kopfneig: 0.1 } : nr === 2 ? { gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'schrei' }, gier: -0.3, kopfneig: 0.1 * S(u * 22) } : { gesicht: { augen: t < plan.an('Ausfahrt steht') ? 'flach' : 'halb', brauen: 'wuetend', mund: 'zu' }, gier: u < 0.45 ? 0.1 : -1.0 * weich(0.45, 0.75, u) * (1 - weich(1.05, 1.2, u)) + 0.1, augenblick: 0 };
    f.zeige({ lenk: 0.1 * S(t * 2), ...pose }, cam, t);
    sch.g.visible = nr === 3; if (nr === 3) { const q = a.sitz('beifahrer').getWorldPosition(new V()); sch.zeige(t, { kau: 1, dreh: 0.3 * S(t * 1.3), nick: 0.15 }); sch.g.position.set(q.x - 0.02, q.y - 0.1, q.z); sch.g.rotation.y = 0; }
    s.ende(t, t, w.frei);
  } };
} });
const nirgends = (plan) => ({ id: 'nirgends', ab: plan.an('steht nämlich') - 0.05, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, t0 = Sz.ab, tk = plan.an('Kennst') - 0.05, tn = plan.an('nirgends');
  return { scene: s.scene, look: s.look, cam, zeige(t) {
    s.ruhe(t, { schild: false }); const r = s.fig('rudi', H.RUDI), sch = s.dazu('schaf', () => new H.Schaf(0.8)), i = schnitte(cam, [[0, [[t0, [-15.9, 1.35, 17.1], [-6, 3.7, 10.6], 62], [tk, [-15.3, 1.3, 16.7], [-6, 3.9, 10.3], 60]]], [tk, [[tk, [-14.8, 1.55, 13.0], [-12.0, 1.3, 14.45], 40], [Sz.bis, [-14.3, 1.5, 13.2], [-12.0, 1.32, 14.45], 38]]]], t);
    sch.g.position.set(i ? -12.6 : -12.6, -0.02, i ? 14.95 : 14.0); sch.g.rotation.y = i ? PI - 0.45 : 0.3;
    if (i === 0) s.setz(r, -12.0, 0, 14.85, { haltung: 'steht', koerper: 0.5, gier: 0.7, nick: -0.5, gesicht: { augen: 'weit', brauen: t > tn ? 'wuetend' : 'hoch', mund: t > tn ? 'schrei' : 'o' }, hand: { r: [0.62, 1.02 + 0.08 * S(Math.max(0, t - tn) * 15) * Math.exp(-Math.max(0, t - tn) * 4)], l: [-0.42, 0.62] }, sprechen: 0 }, t);
    else s.setz(r, -12.1, 0, 14.35, { haltung: 'inhueften', koerper: 0, gier: 0, neigung: 0.05 * S((t - tk) * 5), gesicht: { augen: 'offen', brauen: 'hoch', mund: t > plan.an('so eine') + 0.3 ? 'schief' : 'offen' }, hand: { r: { ziel: [0.3 + 0.03 * S(t * 11), 0.84], form: 'finger', winkel: 0.2 }, l: [-0.36, 0.5] }, kopfneig: 0.14 * weich(tk, tk + 0.3, t) }, t);
    sch.zeige(t, { kau: 1, nick: i ? 0 : 0.35 * weich(tn, tn + 0.3, t) }); s.ende(t, t, { ab: true });
  } };
} });
export const teil = (plan) => [anfang(plan), taeglich(plan, plan.an('Warum') - 0.05, 'tag', 0), taeglich(plan, plan.an('Jeden') - 0.06, 'regen', 1), taeglich(plan, plan.an('Einzelnen') - 0.06, 'sonnenuntergang', 2), taeglich(plan, plan.an('Tag Die') - 0.06, 'tag', 3), nirgends(plan)];
