// Folge "kaesebank", Teil 3: die echte Bank, ein Jahr spaeter, Aldo mit Tomate
import { Kamera } from './folge.js';
import * as H from './kaesebank_hilfe.js';
import { V, klemm, weich, stoss, misch, schnitte, licht, Kaese, effekt, Figur, PASSANTEN, tafel } from './kaesebank_hilfe.js';
import { BLICK1 } from './kaesebank_1.js';

// ---------- 20 Dorfplatz, 21 Tafel ----------
const aussen = (plan) => ({ id: 'aussen', ab: plan.an('Diese Bank') - 0.1, bau(R, plan, S) {
  const o = H.dorf(R), li = licht(o), cam = new Kamera(46), K = new Kaese({ reife: 0.3 }), K2 = new Kaese(), b = new Figur(PASSANTEN[3], { licht: li }), d = new Figur(PASSANTEN[6], { licht: li }), e = new Figur(PASSANTEN[1], { licht: li }); o.scene.add(K.g, K2.g, b.g, d.g, e.g);
  const tS = plan.an('Seit 1953') - 0.1;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[S.ab, [-2.2, 9.5, 27], [0, 5.2, 6], 46], [tS, [-0.6, 2.6, 20.5], [0, 3.6, 6], 46]]], [tS, [[tS, [0.85, 1.35, 13.5], [1.02, 1.2, 8.6], 43], [S.bis, [1.0, 1.32, 12.7], [1.1, 1.14, 8.6], 43]]]], t);
    if (!i) { H.schiebe(K, b, [-2.9, 11.4], [-0.5, 9.0], klemm((t - S.ab) / (tS - S.ab)), t, cam, { gesicht: 'freude' }); d.g.position.set(2.2, 0, 10.2 - 0.9 * (t - S.ab)); d.zeige({ haltung: 'geht', nach: new V(1.2, 1, 6), laufphase: (0.9 * (t - S.ab)) / 0.96 }, cam, t); K2.g.visible = false; e.zeige({ sichtbar: false }, cam, t); }
    else { const u = klemm((t - tS) / (S.bis - tS)); H.schiebe(K, b, [0.0, 9.3], [0.72, 8.0], u, t, cam, { schaut: new V(0.9, 1.4, 11), gesicht: 'freude' }); d.zeige({ sichtbar: false }, cam, t); K2.g.visible = false; e.g.position.set(0.02, 0, 7.2); e.zeige({ haltung: 'klatscht', nach: cam, schaut: b.g, gesicht: 'freude' }, cam, t); }
    o.zeige(t, cam);
  } };
} });

// ---------- 22 bezahlt, 23 hinaus, 24 Aldo mit Tomate ----------
const herbst = (plan) => ({ id: 'herbst', ab: plan.an('Ein Jahr später') - 0.1, bau(R, plan, S) {
  const o = H.halle(R, { herbst: true }), li = licht(o, '#fff3e2'), cam = new Kamera(45), K = new Kaese({ reife: 0.75 }), g = H.gino(li), a = H.aldo(li), c = new Figur(H.CHEFIN, { licht: li }), Q = H.reihe(o, li), N = [0, 1, 2].map(() => H.schein()), T = H.tomate(0.125); o.scene.add(K.g, g.g, a.g, c.g, T, ...N); o.tuer.stelle(0, 0, 0);
  const tb = plan.an('bezahlt'), tR = plan.an('und Gino rollt') - 0.1, tW = plan.an('Und wer steht') - 0.1, tA = plan.an('Aldo', 5), tM = plan.an('Mit einer Tomate'), tT = plan.an('Tomate', 2);
  const blatt = tafel(0.46, 0.34, (x, w, h) => { x.fillStyle = '#fffdf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9c0b0'; for (const y of [0.14, 0.26, 0.76, 0.88]) x.fillRect(w * 0.1, h * y, w * (y > 0.8 ? 0.5 : 0.8), h * 0.035); }, { px: 700, leucht: 0.25 }), stempel = tafel(0.4, 0.13, (x, w, h) => { x.strokeStyle = '#c8202c'; x.lineWidth = h * 0.09; x.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h * 0.84); H.schrift(x, 'BEZAHLT', w / 2, h * 0.54, h * 0.66, '#c8202c', { max: w * 0.84 }); }, { px: 1100, leucht: 0.3, grund: '#fffdf2', radius: 0 }); o.scene.add(blatt, stempel);
  const gl = effekt.glanz({ ort: () => T.position.clone().add(new V(-0.05, 0.06, -0.14)).toArray(), t0: tT + 0.1, groesse: 0.2 }); o.scene.add(gl.g); const P = new V(1.5, 0, 4.85);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const q = misch(0, 1, weich(tW, tA - 0.15, t)), i = schnitte(cam, [[0, [[S.ab, [1.12, 1.5, 0.45], [1.26, 1.34, -3], 44], [tR, [1.2, 1.48, 0.1], [1.28, 1.36, -3], 43]]],
      [tR, [[tR, [BLICK1[0][0], 1.4, -2.0], [0.1, 1.12, 2.5], 43], [tW, [-1.85, 1.4, -1.6], [-0.3, 1.12, 2.7], 43]]],
      [tW, [[tW, [0.1, 1.42, -1.7], [1.7, 1.22, 0.6], 45], [tA - 0.15, [0.22, 1.38, 2.05], [1.32, 1.14, 4.85], 45], [S.bis, [0.3, 1.36, 2.3], [1.34, 1.14, 4.85], 44]]]], t);
    blatt.visible = stempel.visible = false; K.g.visible = i === 1; for (const n of N) n.visible = i === 0; c.zeige({ sichtbar: false }, cam, t); a.zeige({ sichtbar: false }, cam, t); g.zeige({ sichtbar: false }, cam, t); T.visible = false;
    if (i === 0) {
      const u = weich(S.ab + 0.2, S.ab + 0.8, t), f = weich(tb - 0.35, tb - 0.1, t); g.g.position.set(0.86, 0, -2.1); const hz = new V(misch(1.15, 1.34, u), misch(0.9, 1.0, u), -2.35); g.zeige({ haltung: 'steht', nach: new V(2.2, 1, -1.6), schaut: t > tb ? new V(1.9, 1.4, 0.2) : new V(2.2, 1.5, -2.6), arme: { l: 'inhueften' }, hand: { r: { ziel: f > 0.5 ? g.punkt(0.28, 0.84) : hz, vor: true, form: 'faust' } }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: t > tb ? 'offen' : 'grinsen' }, kopfneig: 0.05 * Math.sin(t * 3.4), stoss: 0.06 * stoss(t, tb, 0.5, 4) }, cam, t);
      N.forEach((m, k) => { const w = (k - 1) * 0.3; m.visible = f < 0.5; m.position.set(hz.x + 0.05 + 0.12 * Math.sin(-w), hz.y + 0.12 * Math.cos(w), hz.z + 0.05 + k * 0.006); m.rotation.set(0, 0, Math.PI / 2 - w - 0.3); });
      c.g.position.set(1.56, 0.42, -3.42); const z = weich(tb - 0.35, tb - 0.05, t), b = new V(1.56, misch(1.1, 1.38, z), -3.1); c.zeige({ haltung: 'steht', nach: cam, schaut: t > tb ? cam : g.g.position.clone().setY(1.4), hand: { l: { ziel: b.clone().add(new V(-0.22, -0.06, 0)), vor: true, form: 'faust' }, r: { ziel: b.clone().add(new V(0.22, -0.06, 0)), vor: true, form: 'faust' } }, gesicht: { augen: 'halb', brauen: 'hoch', mund: 'laecheln' }, kopfneig: 0.04 * Math.sin(t * 2.3) }, cam, t); blatt.visible = z > 0.05; blatt.position.copy(b).add(new V(0, 0, 0.03)); blatt.rotation.z = 0.03 * Math.sin(t * 4); const s = weich(tb - 0.06, tb + 0.06, t); stempel.visible = s > 0; stempel.position.copy(b).add(new V(0, -0.01, 0.05)); stempel.rotation.z = 0.1; stempel.scale.setScalar(1.8 - 0.8 * s); }
    if (i === 1) H.schiebe(K, g, [0.2, 2.2], [-0.85, 3.75], klemm((t - tR) / (tW - tR)), t, cam, { schaut: new V(-2.4, 1.5, 1.0), gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } }, 0.9, -0.25);
    const ga = new V(P.x, 1.35, P.z); Q.zeige(t, cam, (k) => (i === 0 ? { sichtbar: false } : i === 1 ? { ...H.warten(t, k, K.g.position.clone().setY(1)), gesicht: k % 2 ? 'freude' : 'neutral' } : { ...H.warten(t, k, t > tA - 1.5 + 0.1 * k ? ga : new V(0.6, 1.3, -2.5)), haltung: ['wartet', 'inhueften', 'steht', 'inhueften', 'wartet'][k], ...(k === 4 ? { nach: new V(-1.5, 1, 4.1), schaut: new V(-1.5, 1.3, 4.2) } : {}), gesicht: t > tT ? { augen: 'weit', brauen: 'hoch', mund: 'grinsen' } : { augen: 'halb', brauen: k % 2 ? 'hoch' : 'normal', mund: 'zu' } }));
    if (i === 2) { a.g.position.copy(P); const z = weich(tM - 0.05, tT + 0.1, t), y = misch(0.62, 0.98, z) + 0.012 * Math.sin(t * 5) * z + 0.03 * stoss(t, tT + 0.1, 0.5, 4), hx = misch(-0.34, 0.0, z); a.zeige({ haltung: 'steht', nach: cam, schaut: t < tA + 0.25 ? new V(3, 1.2, 3.2) : t < tM ? new V(-1.5, 1.1, 2.5) : cam, hand: { l: { ziel: a.punkt(hx - 0.11, y - 0.05), vor: z > 0.12, form: 'schale' }, r: { ziel: a.punkt(misch(0.34, 0.11, z), y - 0.05), vor: z > 0.12, form: 'schale' } }, gesicht: t < tM ? { augen: 'halb', brauen: 'traurig', mund: 'wellig' } : { augen: 'gross', brauen: 'traurig', mund: 'laecheln' }, roetung: 0.4, schweiss: 0.6, blinzeln: false, kopfneig: 0.05 * Math.sin(t * 2.4) + 0.05 * z }, cam, t); T.visible = z > 0.1; T.position.copy(a.punkt(hx * 0.9, y + 0.05, 0.1)); T.rotation.set(-0.12, Math.PI + 0.3 * Math.sin(t * 1.7), 0.08 * Math.sin(t * 3)); }
    gl.zeige(t, cam); gl.g.visible = i === 2; o.regeln(t, cam); o.zeige(t, cam);
  } };
} });
export const teil3 = (plan) => [aussen(plan), herbst(plan)];
