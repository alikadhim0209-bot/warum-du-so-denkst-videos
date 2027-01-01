// Folge "klopapier", Teil 1: Bad, Keller, Flur und Treppe (Einstellungen 1 bis 9)
import * as H from './klopapier_hilfe.js';
import { THREE, V, PI, HEINZ, FRAU, LICHT, LICHT_K, klemm, weich, stoss, misch, Kamera, schnitte, effekt, Figur, redet, Band, Rolle, bogen, OB, stufe } from './klopapier_hilfe.js';
const badSz = (plan) => ({ id: 'bad', ab: 0, bau(R, plan, S) {
  const o = H.bad(R), cam = new Kamera(46), he = new Figur(HEINZ, { licht: LICHT }), fr = new Figur(FRAU, { licht: LICHT }), st = H.stift3d(o.W), b1 = new Band({ n: 90 }), b2 = new Band({ n: 60 });
  o.scene.add(he.g, fr.g, st, b1.g, b2.g, H.papierberg(o.W, { ort: [-0.62, 0, 0.25], rx: 0.5, rz: 0.5, h: 0.42, n: 110, seed: 2 }), H.papierberg(o.W, { ort: [1.0, 0, 0.1], rx: 0.5, rz: 0.55, h: 0.5, n: 120, seed: 3 }), H.papierberg(o.W, { ort: [0.25, 0, 0.95], rx: 0.55, rz: 0.3, h: 0.16, n: 70, seed: 5 }), ...H.schlangen([[[0.45, 0.02, 1.25], [0.75, 0.3, 0.62], [1.0, 0.55, 0.15], [1.3, 0.4, 0.3], [1.5, 0.1, 0.8], [1.35, 0.02, 1.3]], [[-1.25, 0.02, 0.9], [-0.95, 0.3, 0.55], [-0.6, 0.47, 0.25], [-0.3, 0.25, 0.55], [-0.1, 0.03, 1.1], [-0.5, 0.02, 1.5]], [[1.7, 0.86, -0.7], [1.55, 0.84, -0.1], [1.28, 0.62, 0.2], [1.24, 0.3, 0.5], [0.8, 0.28, 0.6]]]));
  const a = [148, 149, 150].map((_, i) => plan.an(['Hundertachtundvierzig', 'Hundertneunundvierzig', 'Hundertfünfzig'][i])), tU = plan.an('Und zählt jedes'), tE = plan.an('Ende', 1), tD = plan.an('Da fehlen') - 0.06, tF = plan.an('Seine Frau') - 0.05;
  const K = [[0, 143.35], [0.55, 144], [1.3, 144], [1.75, 145], [tU + 0.9, 145], [tU + 1.3, 146], [a[0] - 0.7, 146], [a[0] - 0.35, 147], [a[0] + 0.25, 147], [a[0] + 0.75, 148], [a[1] + 0.25, 148], [a[1] + 0.75, 149], [a[2] + 0.2, 149], [a[2] + 0.75, 150]], zahl = (t) => { let i = 1; while (i < K.length - 1 && t >= K[i][0]) i++; return misch(K[i - 1][1], K[i][1], weich(K[i - 1][0], K[i][0], t)); };
  const leer = tE - 0.15;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [0, [[0, [0.12, 1.22, 3.05], [0.24, 1.12, -0.5], 44], [tU - 0.05, [0.2, 1.2, 2.55], [0.27, 1.13, -0.5], 44]]],
      [tU - 0.05, [[tU, [1.25, 2.0, 4.1], [-0.1, 0.95, -0.5], 50], [a[0], [0.75, 1.75, 3.75], [-0.08, 0.95, -0.5], 50]]],
      [a[0] - 0.05, [[a[0], [0.72, 1.3, 0.62], [1.02, 1.02, -1], 42], [a[1], [0.98, 1.2, 0.3], [1.1, 0.97, -1], 42]]],
      [a[1] - 0.05, [[a[1], [-0.75, 1.15, 2.3], [0.28, 1.05, -0.6], 44], [tE, [-0.35, 1.18, 2.05], [0.22, 1.05, -0.6], 44], [tD, [-0.3, 1.16, 1.85], [0.05, 1.05, -0.6], 44]]],
      [tD, [[tD, [0.35, 0.62, 2.95], [0.05, 1.24, -0.1], 46], [tF, [0.15, 0.7, 2.5], [0.04, 1.28, -0.1], 46]], { schlag: 0.6 * stoss(t, tD + 0.15, 0.5, 8) }],
      [tF, [[tF, [-0.55, 1.35, 3.1], [-1.0, 1.1, -0.8], 48], [S.bis, [-1.05, 1.35, 1.9], [-1.42, 1.16, -0.8], 46]]]], t);
    const n = zahl(t); o.st.zeige(n); const steht = i >= 4, rr = t < leer ? misch(0.1, 0.066, klemm((n - 143) / 7)) : 0.05, zug = n * 0.26; o.ro.setze(rr, -zug / 0.09 + (t > leer ? -Math.exp(-(t - leer) * 1.2) * 14 * (1 - Math.exp(-(t - leer) * 3)) : 0)); o.ro.g.visible = !steht;
    // Heinz
    const sp = o.st.spitze(n), an = i < 4 && t < a[2] + 1.0, hz = -0.42, ruh = new V(0.62, 0.95, -0.4); st.visible = !steht; const gr = H.fuehre(st, an ? sp : ruh.clone().add(new V(0.03, 0.1, 0)), an ? [0.25, -0.75, 0.6] : [0, -0.9, 0.4], 0.09);
    const hl = new V(-0.42, 0.83 + 0.05 * Math.sin(t * 3.1), -0.12), red = i === 4 ? redet(plan, t, tD, plan.ende('fehlen fünfzig')) : i < 4 ? Math.max(redet(plan, t, a[0], plan.ende('Ende', 1)), t < tU ? 0.3 + 0.3 * Math.sin(t * 15) : 0) : 0;
    he.g.position.set(steht ? 0.02 : 0, 0, steht ? -0.1 : hz);
    if (!steht) he.zeige({ haltung: 'sitzt', sitzhoehe: 0.5, gurt: H.hemd, hand: { r: { ziel: gr, form: 'faust', vor: true }, l: { ziel: hl, form: 'faust', vor: true } }, schaut: i === 2 ? sp : t < 0.8 || (t > tE - 0.1) ? cam : Math.sin(t * 2.4) > 0.2 ? new V(1.7, 1.15, 1.3) : cam, sprechen: red, gesicht: { augen: 'weit', brauen: 'hoch', mund: t > tE - 0.05 ? 'staunen' : 'zaehne' }, kopfneig: 0.05 * Math.sin(t * 4), stoss: 0.06 * Math.sin(t * 7) }, cam, t);
    else { const u = weich(tD - 0.02, tD + 0.22, t), b = plan.an('brüllt'); he.zeige({ sichtbar: i === 4, haltung: 'steht', gurt: H.hemd, arme: { l: 'zeigt' }, haelt: { r: H.kern }, hand: { r: { ziel: [0.66, misch(1.1, 1.36, u) + 0.03 * Math.sin(t * 13)], form: 'faust', vor: true }, l: { ziel: [-0.66, 0.95 + 0.06 * Math.sin(t * 11)], form: 'faust', vor: true } }, schaut: i === 5 ? cam : cam, sprechen: red, gesicht: { augen: i === 5 ? 'wuetend' : 'gross', brauen: 'wuetend', mund: i === 5 ? 'zaehne' : t < b + 0.6 ? 'schrei' : 'zaehne' }, kopfneig: 0.07 * Math.sin(t * 9), stoss: 0.2 * Math.sin(t * 16) * Math.exp(-Math.max(0, t - b) * 1.5) }, cam, t); }
    // Papier: von der Rolle in die linke Hand, von dort auf den Berg
    b1.g.visible = b2.g.visible = !steht; if (!steht) { const ab = t < leer ? 1 : 1 - weich(leer, leer + 0.3, t), X = new V(0, 0, 1); b1.leg(bogen([[-0.5, H.HA[1] - rr * 0.9, -0.84], [-0.5, 0.74, -0.6], [-0.46, 0.76, -0.3], hl]), { quer: new V(1, 0, 0.0), laenge: 9 * ab, ab: -zug }); b2.leg(bogen([hl, [-0.43, 0.62, 0.02], [-0.5, 0.46, 0.18], [-0.66, 0.4, 0.34], [-0.62, 0.34, 0.6], [-0.5, 0.12, 0.8]]), { quer: new V(1, 0, 0), ab: -zug + 0.6 }); }
    // Frau mit Telefon
    fr.g.position.set(-1.5, 0, -0.86); fr.zeige({ sichtbar: i === 5 || i === 1, haltung: 'steht', haelt: { r: 'telefon' }, hand: { r: { ziel: [0.42, 0.98 + 0.02 * Math.sin(t * 3)], form: 'faust', vor: true }, l: { ziel: [-0.42, 0.9 + 0.05 * Math.sin(t * 5)], vor: true } }, schaut: i === 5 && t > plan.an('den Arzt') ? cam : he.g, gesicht: { augen: i === 1 ? 'offen' : 'weit', brauen: 'traurig', mund: 'wellig' }, kopfneig: 0.08 * Math.sin(t * 2.6) }, cam, t);
  } };
} });

const kellerSz = (plan) => ({ id: 'keller', ab: plan.an('Aber Heinz') - 0.05, bau(R, plan, S) {
  const o = H.keller(R), cam = new Kamera(46), he = new Figur(HEINZ, { licht: LICHT_K }), ro = new Rolle({ alt: true, b: 0.24 }), tH = plan.an('holt eine uralte') - 0.1, tP = plan.an('Rolle aus dem') + 0.25, staub = effekt.staub({ ort: [0.42, 0.7, 0.25], t0: tH + 0.25, n: 12, groesse: 0.26 }), st2 = effekt.staub({ ort: [0.3, 1.0, 0.45], t0: tP, n: 10, groesse: 0.24 }), gl = effekt.glanz({ ort: () => [0.4, 1.12, 0.6], t0: tP + 0.3, dauer: 0.7, groesse: 0.16 }); ro.setze(0.18); o.scene.add(he.g, ro.g, staub.g, st2.g, gl.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[S.ab, [[S.ab, [-0.55, 1.5, 3.9], [0.02, 0.98, 0], 46], [S.bis, [0.12, 1.15, 3.05], [-0.2, 1.02, 0], 46]]]], t);
    const u = weich(tH, tH + 0.85, t), x = misch(0.38, 0.2, u), y = misch(0.5, 1.0, u) + 0.012 * Math.sin(t * 3), z = misch(0.12, 0.42, weich(0.3, 1, u)); ro.g.position.set(x, y, z); ro.k.rotation.z = 0.25 * Math.sin(t * 1.7);
    he.g.position.set(-0.42, 0, 0.36); he.zeige({ haltung: 'steht', gurt: H.hemd, neigung: -0.16 * (1 - u), hand: { l: { ziel: new V(x - 0.12, y - 0.15, z + 0.14), form: 'schale', vor: true }, r: { ziel: new V(x - 0.02, y + 0.185, z + 0.02), form: 'schale', vor: true, ellbogen: 1 } }, schaut: t > tP + 0.3 ? cam : ro.g, gesicht: { augen: t > tP + 0.3 ? 'strahlend' : 'gross', brauen: 'hoch', mund: t > tP ? 'grinsen' : 'staunen' }, kopfneig: 0.05 * Math.sin(t * 2), stoss: t > tP ? 0.1 * stoss(t, tP, 0.6, 3) : 0 }, cam, t);
    staub.zeige(t, cam); st2.zeige(t, cam); gl.zeige(t, cam); o.zeige(t);
  } };
} });

const flurSz = (plan) => ({ id: 'flur', ab: plan.an('Er rollt sie') - 0.05, bau(R, plan, S) {
  const o = H.flur(R), cam = new Kamera(48), he = new Figur(HEINZ, { licht: LICHT }), ro = new Rolle({ alt: true }), b = new Band({ alt: true, n: 420 }), tT = plan.an('Die Treppe runter') - 0.05; o.scene.add(he.g, ro.g, b.g); ro.g.rotation.y = PI / 2;
  const t0 = S.ab, zR = (t) => t < tT ? misch(-7.3, -3.95, klemm((t - t0) / (tT - t0))) : misch(-3.4, 2.2, ((t - tT) / (S.bis - tT)) ** 0.9), P = [new V(0, OB + 0.014, -8.2)]; for (let z = -8; z < -3; z += 0.25) P.push(new V(0, OB + 0.014, z)); for (let k = 0; k < H.TN; k++) { const z = -3 + k * (H.TT / H.TN), y = OB - (k + 1) * (OB / H.TN); P.push(new V(0, y + OB / H.TN + 0.02, z + 0.03), new V(0, y + 0.07, z + 0.07), new V(0, y + 0.016, z + 0.16)); } for (let z = 0.05; z < 3.2; z += 0.25) P.push(new V(0, 0.016, z));
  const LA = [0]; for (let i = 1; i < P.length; i++) LA.push(LA[i - 1] + P[i].distanceTo(P[i - 1])); const weg = (z) => { let i = 1; while (i < P.length - 1 && P[i].z < z) i++; return misch(LA[i - 1], LA[i], klemm((z - P[i - 1].z) / (P[i].z - P[i - 1].z || 1))); };
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[t0, [[t0, [0.5, OB + 0.55, -1.9], [0, OB + 0.95, -6], 50], [tT, [0.42, OB + 0.5, -1.6], [0, OB + 0.8, -5], 50]], { boden: 0 }], [tT, [[tT, [0.5, 1.0, 4.6], [-0.02, 1.75, -1.6], 50], [S.bis, [0.45, 0.75, 4.9], [-0.02, 1.25, -0.6], 50]]]], t);
    const z = zR(t), r = 0.19, hop = z > -3 && z < 0 ? 0.1 * Math.abs(Math.sin(((z + 3) / (H.TT / H.TN)) * PI)) : 0, y = (z < -3 ? OB : stufe(z)) + r + hop; ro.setze(r); ro.k.rotation.z = -weg(z) / r; ro.g.position.set(-0.2, y, z); b.g.position.x = -0.2; b.leg(P, { laenge: Math.max(0.05, weg(z) - 0.02) });
    const hz = z - (i ? 1.25 : 1.15), lauf = hz / 0.96; he.g.position.set(0.3, hz < -3 ? OB : hz > 0 ? 0 : misch(OB, 0, (hz + 3) / 3) - 0.02, hz);
    he.zeige({ haltung: 'rennt', laufphase: hz / 1.5, gurt: H.hemd, neigung: 0.06 * Math.sin(t * 7), hand: { l: { ziel: [-0.5, 0.86 + 0.1 * Math.sin(lauf * 6)] }, r: { ziel: [0.52, 0.86 - 0.1 * Math.sin(lauf * 6)] } }, schaut: Math.sin(t * 2) > 0 ? cam : ro.g, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'offen' }, wind: -0.4 }, cam, t);
  } };
} });
export const teil1 = (plan) => [badSz(plan), kellerSz(plan), flurSz(plan)];
