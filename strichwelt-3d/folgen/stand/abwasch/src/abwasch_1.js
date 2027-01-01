// Folge "abwasch", Teil 1: Giesskanne, der Satz, der Schwamm, Tag 1 und 2
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import { effekt } from './effekte.js';
import { titelkarte } from './titelkarte.js';
import * as H from './abwasch_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, Figur, PAPA, PAPA5, MAMA, SOHN, GL, KT, MY, F, schnitte, licht } from './abwasch_hilfe.js';
export const h = (ziel, form = 'offen', o = {}) => ({ ziel, vor: true, form, ...o });
export const da = (f, x, y, z) => { f.g.visible = true; f.g.position.set(x, y, z); };
export const stell = (o, was, { am = true, li = licht() } = {}) => was.map(([look, gr]) => { if (am) return new H.AmTisch(look, { groesse: gr, licht: li }).dazu(o); const f = new Figur(look, { groesse: gr, licht: li }); f.weg = () => { f.g.visible = false; }; o.add(f.g); return f; });
export const PY = -0.25, FZ = -0.65; // Erwachsene hinter dem Tisch
export const ruheP = { l: h([-0.27, 0.85], 'faust'), r: h([0.27, 0.85], 'faust') }, ruheK = { l: h([-0.14, 0.34], 'faust'), r: h([0.14, 0.34], 'faust') };
export const abwinken = (t, t0) => { return 0.5 - 0.5 * Math.cos(klemm((t - t0) / 1.65) * 6.283 * 3); };

// ---------- 1: Suppe aus der Giesskanne ----------
const kanne = (plan) => ({ id: 'kanne', ab: 0, ueber: (x, t) => titelkarte(x, t, ['MAMA', 'STREIKT!'], [0, 2.0], 165, { gross: 132 }), bau(R, plan, S) {
  const o = H.kueche(R), cam = new Kamera(46), be = H.geschirrberg(o, 0.3), [p, s1] = stell(o, [[PAPA5, 1], [SOHN, GL]]), ka = H.giesskanne(o), st = H.strahl(o);
  const fa = H.ding(o, (B) => H.teller(B, [0, 0, 0], 0.17, 0xffe27a, [0, 0, 0], 0x8a4a1e)), vase = H.ding(o, (B) => { B.rohr('glanz', 0.07, 0.1, 0.2, [0, 0.1, 0], { c: 0x2fae6a, n: 34 }); B.rohr('farbe', 0.088, 0.088, 0.006, [0, 0.197, 0], { c: 0xff6a2a, n: 30 }); }); vase.position.set(0.1, KT, 0.1);
  const tW = plan.an('Weil') - 0.06, tE = plan.an('Einen', 2), kl = effekt.glanz({ ort: [0.02, 1.52, -0.4], t0: tE, dauer: 0.3, groesse: 0.3, farbe: '#fff0b0' }); o.add(kl.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[0, [0.0, 1.12, 2.15], [0.02, 0.97, -0.5], 46], [tW, [-0.02, 1.12, 1.8], [0.01, 1.0, -0.5], 46]]],
      [tW, [[tW, [0.1, 1.2, 1.35], [0.03, 1.12, -0.6], 46], [tE - 0.1, [0.05, 1.18, 1.05], [0.02, 1.14, -0.6], 46], [S.bis, [0.03, 1.18, 1.0], [0.02, 1.14, -0.6], 46]]]], t, { wackeln: 0.005, schlag: 0.5 * stoss(t, tE, 0.5, 6) });
    be.zeige(t, 1, 0.6); kl.zeige(t, cam); const wp = 0.02 * Math.sin(t * 3.4); ka.g.visible = s === 0; vase.visible = s === 1; fa.visible = s === 1; vase.visible = false;
    if (s === 0) { ka.g.position.set(0.155, 1.085 + wp, -0.28); ka.g.rotation.z = 0.62 + 0.06 * Math.sin(t * 5); ka.g.updateMatrixWorld(); const m = new V(-0.305, 0.925, -0.4); st.zeige(ka.tuelle(), m, t);
      da(p, 0.44, 0.03, -0.72); p.zeige({ haltung: 'steht', richtung: -0.3, schaut: m, hand: { r: h(ka.henkel(), 'faust', { ellbogen: -1 }), l: h(ka.griff(), 'faust', { ellbogen: 1 }) }, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'grinsen' }, stoss: 0.03 * Math.sin(t * 6) }, cam, t, 'lr');
      const sl = Math.max(0, Math.sin(t * 8)); da(s1, -0.46, MY - 0.24, FZ); s1.zeige({ haltung: 'steht', richtung: 0.2, gier: 0.2, nick: -0.1, blick: [0.9, -0.4], kopfneig: -0.95, hand: { l: h(new V(-0.52, KT + 0.04, -0.1), 'offen'), r: h(new V(-0.24, KT + 0.04, -0.05), 'offen') }, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'offen' }, sprechen: 0.75 + 0.25 * sl, stoss: 0.06 * sl }, cam, t, 'lr'); return; }
    st.zeige(null, null, t, false); s1.weg(); const d = t - tE, fy = d < 0 ? misch(1.45, 2.5, klemm(-d / 0.34)) : 1.45 + 0.05 * Math.abs(Math.sin(d * 14)) * Math.exp(-5 * d); fa.visible = d > -0.34; const du = d > 0 ? Math.exp(-7 * d) : 0; fa.position.set(0.02 + 0.03 * Math.sin(Math.max(0, d) * 9) * Math.exp(-3 * Math.max(0, d)), fy - 0.06 * du, -0.55); fa.rotation.set(0.35, 0, 0.3 * Math.sin(Math.max(0, d) * 13) * Math.exp(-3.5 * Math.max(0, d)) + (d < 0 ? d * 2 : 0.12));
    const fi = weich(plan.an('einen Satz') - 0.15, plan.an('einen Satz') + 0.1, t) * (1 - weich(tE - 0.1, tE + 0.1, t)); da(p, 0.02, PY + 0.02 - 0.05 * du, FZ);
    p.zeige({ haltung: 'steht', richtung: 0.05, schaut: d > -0.1 ? cam : undefined, blick: d < 0 ? [0.5 * Math.sin(t * 2), 0.4] : undefined, hand: { l: h([-0.27, 0.9], 'faust'), r: h([misch(0.3, 0.33, fi), misch(0.9, 1.12, fi)], fi > 0.4 ? 'finger' : 'faust', { zeig: 1.57, ellbogen: -1 }) }, gesicht: d > 0 ? { augen: d < 0.14 ? 'gekniffen' : 'muede', brauen: 'traurig', mund: 'wellig' } : { augen: 'halb', brauen: 'traurig', mund: 'schief' }, stoss: -0.35 * du }, cam, t, 'lr');
  } };
} });

// ---------- 2: der Satz ----------
const satz = (plan) => ({ id: 'satz', ab: plan.an('Fünf Tage') - 0.06, bau(R, plan, S) {
  const o = H.kueche(R, { tisch: false }), cam = new Kamera(46), be = H.geschirrberg(o, 0.3), kl = H.kalender(o), [p, m] = stell(o, [[PAPA, 1], [MAMA, 0.96]], { am: false }), sw = H.schwamm(o);
  const tB = plan.an('Der Geschirrberg') - 0.1, tP = plan.an('Papa sagt') - 0.08, tA = plan.an('Ach'), tW = plan.an('wackelt');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.3, 1.98, -0.1], [-0.4, 1.9, -1.7], 46], [tB, [-0.38, 1.98, -0.45], [-0.42, 1.92, -1.7], 46]]],
      [tB, [[tB, [0.0, 1.0, 1.7], [0.02, 1.15, -1.0], 48], [tW, [0.0, 1.0, 1.75], [0.05, 1.5, -1.0], 48], [tP, [0.0, 1.0, 1.9], [0.05, 1.55, -1.0], 48]]],
      [tP, [[tP, [0.0, 1.25, 1.45], [0.04, 1.12, -0.6], 46], [S.bis, [0.02, 1.25, 1.1], [0.05, 1.16, -0.6], 46]]]], t, { wackeln: 0.005 });
    be.zeige(t, 1, s === 1 ? 0.3 + 1.7 * weich(tW - 0.1, tW + 0.2, t) : 0.5); kl.g.visible = s === 0; const q = klemm((t - S.ab - 0.1) / (tB - S.ab - 0.3)) * 5, n = Math.min(4, Math.floor(q)), f = q - n; if (s === 0) kl.zeige(5 - n, 4 - n, 1 - Math.min(1, f));
    sw.visible = s === 1; o.scene.updateMatrixWorld();
    if (s === 1) { const sp = new V(-0.08, 1.02, -0.72); sw.position.copy(sp); sw.rotation.set(1.2, 0, 0.2); da(m, -0.24, 0, -0.95); m.zeige({ haltung: 'steht', richtung: 0.25, schaut: new V(0.3, misch(1.6, 2.6, weich(tB, tW, t)), -1.2), hand: { l: h([-0.27, 0.85], 'faust'), r: h(sp, 'faust', { ellbogen: -1 }) }, gesicht: { augen: 'weit', brauen: 'hoch', mund: t > tW ? 'o' : 'klein' } }, cam, t); } else m.weg();
    if (s === 2) { const a = abwinken(t, tA - 0.05); da(p, -0.12, 0, -0.65); p.zeige({ haltung: 'steht', richtung: 0.05, schaut: t > tA - 0.1 ? cam : undefined, blick: [0.9, -0.5], hand: { l: h([-0.24, 1.0 + 0.02 * Math.sin(t * 3)], 'faust', { ellbogen: 1 }), r: h([misch(0.34, 0.5, a), misch(0.92, 1.2, a)], 'offen', { zeig: misch(0.9, -0.5, a), ellbogen: -1 }) }, haelt: { l: 'tasse' }, gesicht: { augen: 'zu', brauen: 'hoch', mund: 'grinsen', ...(t < tA ? { augen: 'halb' } : {}) }, sprechen: redet(plan, t, tA - 0.05, S.bis - 0.15), kopfneig: -0.08 + 0.05 * Math.sin(t * 5) }, cam, t); } else p.weg();
  } };
} });

// ---------- 3: Mama laechelt ----------
const mama = (plan) => ({ id: 'mama', ab: plan.an('Mama lächelt') - 0.07, bau(R, plan, S) {
  const o = H.kueche(R, { bild: false }), cam = new Kamera(46), be = H.geschirrberg(o, 0.5), [m] = stell(o, [[MAMA, 0.96]]), [p] = stell(o, [[PAPA, 1]], { am: false }), sw = H.schwamm(o); const tS = plan.an('Sie legt') - 0.06, tH = plan.an('hin', 1), tG = plan.an('Und geht') - 0.02;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [-0.02, 1.25, 1.15], [0.02, 1.2, -0.65], 46], [tS, [0.0, 1.22, 0.55], [0.02, 1.16, -0.65], 46]]],
      [tS, [[tS, [0.05, 1.15, 1.9], [0.05, 0.78, -0.3], 46], [S.bis, [0.02, 1.1, 1.7], [0.03, 0.78, -0.3], 46]]]], t, { wackeln: 0.004 });
    be.zeige(t, 1, 0.5); const u = weich(tH - 0.55, tH, t), g = weich(tG, S.bis + 0.15, t), ho = new V(misch(0.3, 0.06, u), misch(1.0, KT, u), misch(-0.1, 0.12, u)); sw.visible = s === 1; sw.position.copy(ho); sw.rotation.set(0, 0.25, misch(-0.3, 0, u)); sw.scale.set(1.25 + 0.15 * stoss(t, tH, 0.3, 8), 1.25 - 0.3 * stoss(t, tH, 0.3, 8), 1.25); o.scene.updateMatrixWorld();
    if (s === 0) { p.weg(); da(m, 0.04, -0.17, FZ); m.zeige({ haltung: 'steht', richtung: 0.04, schaut: cam, hand: ruheP, gesicht: { augen: t < S.ab + 0.25 ? 'offen' : 'halb', brauen: t < S.ab + 0.25 ? 'normal' : 'frech', mund: 'laecheln' }, kopfneig: 0.12 * weich(S.ab + 0.2, S.ab + 0.7, t) }, cam, t, ''); return; }
    da(p, -0.38, 0, -1.05); p.zeige({ haltung: 'steht', richtung: 0.15, schaut: m.g.position.clone().add(new V(0, 1.3, 0)), hand: { l: h([-0.25, 0.85], 'faust'), r: h([0.05, 1.05 + 0.04 * Math.sin(t * 4)], 'faust', { ellbogen: -1 }) }, haelt: { r: 'tasse' }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' } }, cam, t);
    da(m, misch(0.22, 1.25, g), -0.17 + 0.03 * Math.abs(Math.sin(g * 9)), FZ); m.zeige({ haltung: 'steht', richtung: misch(-0.05, 0.9, weich(tG, tG + 0.15, t)), schaut: t > tH + 0.05 && g < 0.05 ? cam : undefined, blick: g > 0 ? [0.5, 0] : [-0.2, 0.8], hand: g > 0.02 ? ruheP : { l: h(ho.clone().add(new V(0, 0.11, 0)), 'faust', { ellbogen: 1 }), r: h([0.28, 0.85], 'faust') }, gesicht: F.fies }, cam, t, g > 0.02 ? '' : 'l');
  } };
} });

// ---------- 4: Tag eins und zwei ----------
const tag12 = (plan) => ({ id: 'tag12', ab: plan.an('Tag eins') - 0.06, bau(R, plan, S) {
  const o = H.kueche(R), cam = new Kamera(46), be = H.geschirrberg(o, 0.42), kl = H.kalender(o), [p, s1] = stell(o, [[PAPA, 1], [SOHN, GL]]), bk = H.besteckkasten(o), mo = H.motte(o), sd = H.schrauber(o), nt = H.nudeltopf(o);
  const es = H.ding(o, (B) => { for (const x of [-0.3, 0.28]) { H.teller(B, [x, KT, 0.08], 0.17, 0xffffff); for (let i = 0; i < 6; i++) B.geo('farbe', new THREE.SphereGeometry(0.035, 14, 10), { p: [x + 0.07 * Math.cos(i * 1.05), KT + 0.045, 0.08 + 0.07 * Math.sin(i * 1.05)], c: [0xe8502a, 0x6abf3a, 0xffc61e][i % 3] }); } });
  const gab = [-0.3, 0.28].map(() => H.ding(o, (B) => { B.stange('metall', 0.008, [0, 0, 0], [0, 0.17, 0], { c: 0xd8dee8, n: 12 }); B.kasten('metall', [0.045, 0.012, 0.01], [0, 0.17, 0], { c: 0xd8dee8 }); for (const x of [-0.018, 0, 0.018]) B.stange('metall', 0.004, [x, 0.17, 0], [x, 0.225, 0], { c: 0xd8dee8 }); }));
  const t1 = plan.an('eins', 1), t2 = plan.an('Tag zwei') - 0.06, tz = plan.an('zwei'), tk = plan.an('keine Gabeln') - 0.02, t3 = plan.an('Papa isst') - 0.06;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.0, 1.25, 2.1], [-0.02, 1.16, -0.4], 46], [t2, [0.0, 1.25, 1.85], [-0.02, 1.16, -0.4], 46]]],
      [t2, [[t2, [-0.04, 1.45, 1.75], [-0.05, 1.32, -0.6], 46], [tk - 0.05, [-0.03, 1.45, 1.7], [-0.04, 1.3, -0.6], 46], [tk + 0.45, [0.0, 1.45, 1.7], [0, 0.98, -0.3], 46], [t3, [0.0, 1.42, 1.55], [0, 0.98, -0.3], 46]]],
      [t3, [[t3, [0.05, 1.1, 1.15], [0.03, 0.95, -0.5], 46], [S.bis, [0.03, 1.08, 0.85], [0.03, 0.98, -0.5], 46]]]], t);
    be.zeige(t, s === 0 ? 0.4 : 0.58, 0.5); kl.g.visible = s < 2; kl.tag(t, s === 0 ? t1 - 0.1 : tz - 0.1, s === 0 ? 1 : 2); es.visible = s === 0; gab.forEach((g) => { g.visible = s === 0; }); bk.visible = mo.g.visible = s === 1; sd.visible = nt.visible = s === 2; bk.position.set(0, KT, 0.08);
    const fl = t - tk - 0.25; mo.g.position.set(0.1 * Math.sin(fl * 5), KT + 0.06 + Math.max(0, fl) * 0.75, 0.15 + 0.08 * Math.cos(fl * 6)); mo.g.scale.setScalar(1.5); mo.zeige(t); nt.position.set(0.02, KT, 0.06);
    if (s === 0) { [[p, 0.3, PY, 0.28, 1.05, 0], [s1, -0.32, MY, -0.3, 0.98, 1.6]].forEach(([f, x, y, tx, my, ph], i) => { const k = 0.5 + 0.5 * Math.sin(t * 6 + ph), g = gab[i ? 0 : 1], hz = new V(misch(tx + 0.1, x + (i ? 0.12 : 0.14), k), misch(KT + 0.2, my - 0.05, k), misch(0.1, -0.35, k)); g.position.copy(hz); g.rotation.z = misch(2.6, 1.0, k); da(f, x, y, FZ); f.zeige({ haltung: 'steht', richtung: i ? 0.1 : -0.1, blick: [0, k < 0.5 ? 0.8 : 0], hand: { l: h(new V(x - (i ? 0.17 : 0.24), KT + 0.04, -0.02), 'faust'), r: h(hz, 'faust', { ellbogen: -1 }) }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: k > 0.6 ? 'offen' : 'laecheln' } }, cam, t, 'lr'); }); }
    if (s === 1) { const w = 0.015 * Math.sin(t * 20); bk.position.x = w; da(p, 0.3, PY, FZ); const g = t > tk; p.zeige({ haltung: 'steht', richtung: -0.1, schaut: g ? mo.g.position : bk.position, hand: { l: h(new V(0.06, KT + 0.1, 0.0), 'faust', { ellbogen: 1 }), r: h(new V(0.34 + w, KT + 0.07, 0.1), 'faust') }, gesicht: g ? F.staunt : F.skep }, cam, t, 'r'); da(s1, -0.32, MY, FZ); s1.zeige({ haltung: 'steht', richtung: 0.15, schaut: g ? mo.g.position : bk.position, hand: { l: h(new V(-0.34 + w, KT + 0.07, 0.1), 'faust'), r: h([0.14, 0.34], 'faust') }, gesicht: g ? { augen: 'gross', brauen: 'hoch', mund: 'offen' } : { augen: 'offen', brauen: 'hoch', mund: 'klein' } }, cam, t, 'l'); }
    if (s === 2) { s1.weg(); const k = (t - t3) / 0.9 + 0.15, c = 0.5 - 0.5 * Math.cos(k * 6.283), dr = c < 0.3; da(p, 0.0, PY, FZ); const hz = new V(misch(0.25, 0.3, c), misch(KT + 0.42, 1.0, c), misch(0.08, -0.25, c)); sd.position.copy(hz); sd.rotation.order = "ZYX"; sd.rotation.set(dr ? t * 16 : 0, 0, misch(0.85, -0.12, c)); p.zeige({ haltung: 'steht', richtung: 0.05, blick: [0.1, misch(1, 0.2, c)], nick: 0.05, hand: { r: h(hz, 'faust', { ellbogen: -1 }), l: h(new V(-0.18, KT + 0.1, 0.06), 'faust') }, gesicht: { augen: c > 0.7 ? 'zu' : 'offen', brauen: 'hoch', mund: c > 0.55 ? 'o' : 'zu' }, sprechen: c > 0.55 && c < 0.9 ? 0.7 : 0, stoss: 0.05 * Math.sin(t * 9) }, cam, t, 'lr'); }
  } };
} });
export const teil1 = (plan) => [kanne(plan), satz(plan), mama(plan), tag12(plan)];
