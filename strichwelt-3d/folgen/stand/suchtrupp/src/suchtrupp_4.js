// Folge "suchtrupp", Teil 4: Keiner glaubt ihm, Tuerkei, Gerti, einer fehlt, letztes Bild wie Bild 1
import * as H from './suchtrupp_hilfe.js';
import { THREE, V, klemm, weich, misch, stoss, schnitte, S, PI, mitLampe, hoehe, redet, LOOKS, variante } from './suchtrupp_hilfe.js';
const hier = (plan) => ({ id: 'hier', ab: plan.an('Ich bin') - 0.08, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, tr = plan.an('Ich bin') + 0.0;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchnacht', 1, { ferne: { x: 0, b: 24, z0: -8, z1: -18, dir: 1 } }); H.fliege(cam, [[Sz.ab, [1.0, 1.05, 7.2], [0.85, 1.35, 1.2], 52], [Sz.bis, [0.95, 1.05, 6.4], [0.88, 1.38, 1.2], 52]], t, { wackeln: 0.01 }); const r = t - Sz.ab, hop = Math.abs(S(r * 7)), w = S(r * 14);
    s.figur(s.bruno, 1.5, 1.9, { hut: H.BLATT, gier: 0.1, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'offen' }, sprechen: redet(plan, t, tr, plan.an('ruft er')), versatz: [0, 0.1 * hop], ...mitLampe('r', 1.0 + 0.15 * w, [0.62, 1.16], { hand: { l: { ziel: [-0.64 + 0.07 * w, 1.52], form: 'offen', zeig: 1.9, ellbogen: -1 } } }) }, t, { l: 4, tief: 0, k: 1 });
    for (const [i, x0, d, z, v] of [[0, -1.9, 1, -1.3, 1.0], [3, 2.7, -1, -0.8, 1.0], [1, -0.4, 1, -2.4, 1.1], [7, 3.4, -1, -3.0, 1]]) s.geht(i, x0 + d * v * r, z, d, v * r, t); s.schein(0, [1.0, 1.8, 4.2], 7, 0xffe0b0); s.ende(t);
  } };
} });
const psst = (plan) => ({ id: 'psst', ab: plan.an('Pssst') - 0.1, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, t1 = plan.an('Wir suchen') - 0.08, tk = plan.an('Keiner') - 0.06, tz = tk + 0.72;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchnacht', 1, { ferne: { x: 0, b: 24, z0: -8, z1: -18, dir: 1 } }); const i = schnitte(cam, [[0, [[Sz.ab, [1.3, 1.5, 4.35], [1.72, 1.42, 1.6], 46], [t1, [1.4, 1.5, 3.95], [1.74, 1.44, 1.6], 46]]], [t1, [[t1, [0.75, 1.35, 6.0], [1.42, 1.25, 1.5], 48], [tk, [1.0, 1.35, 5.5], [1.42, 1.28, 1.5], 48]]], [tk, [[tk, [1.05, 1.38, 5.9], [0.98, 1.3, 1], 47], [Sz.bis, [1.02, 1.38, 5.4], [0.98, 1.3, 1], 47]]]], t, { wackeln: 0.007 });
    const r = t - Sz.ab; s.geht(1, -1.6 + 0.9 * r, -2.4, 1, 0.9 * r, t); s.geht(3, 4.6 - 0.9 * r, -1.9, -1, 0.9 * r, t);
    if (i < 2) { const psch = i === 0, v = stoss(t, Sz.ab + 0.12, 0.3, 6); s.figur(s.falk, i ? 2.0 : 1.85, 1.6, { gier: -0.35, koerper: -0.25, blick: [-0.9, 0], neigung: psch ? -0.07 : 0.03 * S(t * 8), gesicht: { augen: psch ? 'gekniffen' : 'wuetend', brauen: 'wuetend', mund: psch ? 'klein' : 'zaehne' }, sprechen: redet(plan, t, i ? t1 : Sz.ab, tk), stoss: 0.1 * v, hand: { l: psch ? { ziel: [-0.55, 1.1 + 0.03 * v], form: 'finger', zeig: 1.57, vor: true, ellbogen: 1 } : { ziel: [-0.52 - 0.05 * S(t * 9), 0.98], form: 'offen', zeig: 2.7 }, r: [0.4, 0.74] } }, t);
      s.figur(s.bruno, i ? 0.85 : 0.72, i ? 1.5 : 1.3, { hut: H.BLATT, gier: 0.4, koerper: 0.3, blick: [0.9, 0.1], gesicht: { augen: 'weit', brauen: i ? 'traurig' : 'hoch', mund: i ? 'zu' : 'o' }, ...mitLampe('r', -1.1, [0.4, 0.74], { hand: { l: [-0.38, 0.74] } }) }, t, { l: 3, tief: 0.1, k: 0.8 }); }
    else { // dieselbe Grimasse wie auf dem Plakat; Falk schaut hin und her, dann schiebt er ihn weg
      const u = klemm((t - tz) / 0.5), k = u * u * (3 - 2 * u), her = S((t - tk) * 7); s.figur(s.bruno, 0.95 - 0.02 * k, 0.95, { hut: H.BLATT, gier: 0, blick: [0, 0], blinzeln: false, gesicht: k > 0.3 ? { augen: 'weit', brauen: 'hoch', mund: 'o' } : H.PASSBILD, neigung: -0.16 * k, kopfneig: -0.1 * k, hand: { l: { ziel: [-0.4, 0.84], form: 'finger', zeig: 2.3, vor: true }, r: [0.36, 0.74] } }, t);
      s.figur(s.falk, 1.85 - 0.08 * k, 1.1, { gier: k > 0.1 ? -0.3 + 0.28 * S((t - tz) * 15) : -0.5, koerper: -0.3, blick: [-0.9, k > 0.1 ? 0 : 0.25 * her], gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'klein' }, hand: { l: { ziel: [misch(-0.36, -0.58, k), 0.92], form: 'offen', zeig: PI, vor: true }, r: [0.4, 0.74] } }, t); }
    s.schein(0, [1.2, 1.9, 3.9], 7, 0xffe0b0); s.ende(t);
  } };
} });
const TUR = variante(LOOKS.dale, { haar: 'kurz', haarfarbe: '#2a2024', bart: 'stoppel', kleidung: 'regenmantel', farbe: '#3f8a4a', hose: '#3a4258', brille: null, brillensitz: 'weg', hut: null, saat: 2.4, statur: { breit: 1, bauch: 0.04 } });
const tuerkei = (plan) => ({ id: 'tuerkei', ab: plan.an('In der Türkei') - 0.1, rein: { art: 'reiss', dauer: 0.25 }, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, tw = plan.an('wirklich'); if (!s.mann) { s.mann = new H.Figur(TUR); s.dazu(s.mann.g); }
  const X = -40, Z = 7.2;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'tuerkei', 1, { ferne: false, plakat: null }); H.fliege(cam, [[Sz.ab, [X + 1.0, 1.35, Z + 5.6], [X, 1.28, Z], 50], [Sz.bis, [X - 0.1, 1.38, Z + 4.1], [X, 1.33, Z], 50]], t, { wackeln: 0.007 }); const r = t - Sz.ab, u = weich(tw - 0.1, tw + 0.1, t); s.mann.g.visible = true; s.mann.g.position.set(X, hoehe(X, Z), Z);
    s.mann.zeige({ licht: s.li, gier: u < 0.5 ? 0.5 * S(r * 4) : 0, blick: u < 0.5 ? [S(r * 4), 0] : [0, 0], gesicht: { augen: 'weit', brauen: 'hoch', mund: u > 0.5 ? 'staunen' : 'o' }, kopfneig: 0.04 * S(t * 5), hand: { r: { ziel: [misch(0.44, 0.2, u), misch(0.84, 0.93 + 0.02 * S(t * 9), u)], form: 'finger', zeig: 2.3, vor: true }, l: { ziel: [-0.5, 0.88 + 0.04 * S(t * 6)], form: 'offen', zeig: 2.4 } } }, cam, t);
    for (const [i, x0, d, z, v] of [[4, X - 2.3, 1, Z - 1.1, 1.15], [6, X + 2.1, -1, Z - 1.9, 1.15], [7, X - 1.0, 1, Z - 3.6, 1]]) { s.geht(i, x0 + d * v * r, z, d, v * r, t, { strahl: { k: 0.35, l: 3 }, pose: { gesicht: { augen: 'offen', brauen: 'hoch', mund: 'o' }, sprechen: Math.abs(S(t * 8 + i)) } }); } s.ende(t);
  } };
} });
const selbst = (plan) => ({ id: 'selbst', ab: plan.an('Er hat') - 0.08, rein: { art: 'reiss', dauer: 0.22 }, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, ts = plan.an('selbst') - 0.05;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) { // Bruno sucht weiter, der Hund gibt auf
    s.neu(t, 'suchmorgen', 0.3, { ferne: { x: -12, b: 22, z0: -7, z1: -16 }, plakat: null }); H.fliege(cam, [[Sz.ab, [-13.4, 0.95, 9.3], [-13.66, 1.05, 4.7], 50], [Sz.bis, [-13.65, 0.95, 8.7], [-13.66, 1.08, 4.7], 50]], t, { wackeln: 0.006 }); const u = weich(ts, ts + 0.35, t); s.hund.g.visible = true;
    s.hund.zeige({ x: -14.35, z: 5.2, r: misch(-0.3, -1.2, u), sitz: 1, kopf: misch(0.2, -0.12, u), dreh: 0, neig: 0.1 * u, schwanz: 0 }, cam, t, { lid: misch(0.2, 0.62, u), hoch: 0, blick: [0, misch(0.3, -0.1, u)], laune: -0.5 });
    const sn = S((t - Sz.ab) * 4.2); s.figur(s.bruno, -13.0, 4.5, { hut: H.BLATT, gier: 0.75 * sn, koerper: 0.3 * sn, blick: [0.9 * sn, -0.3], gesicht: { augen: 'offen', brauen: 'skeptisch', mund: 'klein' }, ...mitLampe('r', -0.35, [0.46, 0.86], { hand: { l: [-0.4, 0.74] } }) }, t, { l: 3, tief: 0.3, k: 0.9 });
    s.geht(1, -15.4 + 0.6 * (t - Sz.ab), -0.6, 1, 0.6 * t, t); s.schein(0, [-13.6, 1.5, 6.9], 7, 0xffe2b8); s.ende(t);
  } };
} });
const gerti = (plan) => ({ id: 'gerti', ab: plan.an('Erst seine') - 0.1, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, t1 = plan.an('Sie drückt') - 0.1, t2 = plan.an('Und dann') - 0.08, ta = plan.an('Ärger') - 0.1, te = plan.an('erkennt') - 0.05;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchmorgen', t < t2 ? 0.5 : 0.62, { ferne: { x: -12, b: 22, z0: -7, z1: -16 }, plakat: null }); const X = -13.7, Z = 5;
    const i = schnitte(cam, [[0, [[Sz.ab, [X - 1.0, 1.4, Z + 5.2], [X - 0.5, 1.3, Z], 50], [t1, [X - 0.3, 1.42, Z + 4.2], [X + 0.1, 1.33, Z], 48]]], [t1, [[t1, [X + 0.5, 1.5, Z + 3.3], [X + 0.02, 1.38, Z], 46], [t2, [X - 0.1, 1.5, Z + 2.9], [X + 0.02, 1.4, Z], 46]]], [t2, [[t2, [X + 0.5, 1.15, Z + 5.2], [X, 1.22, Z], 48], [Sz.bis, [X + 0.3, 1.2, Z + 4.3], [X, 1.27, Z], 48]]]], t);
    s.geht(3, X + 3 - 0.6 * (t - Sz.ab), -0.8, -1, 0.6 * t, t); s.geht(0, X - 3.5 + 0.6 * (t - Sz.ab), -1.8, 1, 0.6 * t, t);
    if (i === 0) { const r = Math.min(t, te + 0.25) - Sz.ab, w = 1.36 * r, x = X - 2.05 + w, steht = t > te + 0.22; s.figur(s.gerti, x, Z, { ...(steht ? {} : { haltung: 'rennt', richtung: 0.8, laufphase: w / 1.9 }), gier: 0.4, koerper: 0.3, blick: [1, 0], gesicht: { augen: steht ? 'gross' : 'weit', brauen: steht ? 'traurig' : 'hoch', mund: steht ? 'grinsen' : 'offen' }, hand: { r: { ziel: [0.5, 1.0], form: steht ? 'finger' : 'offen', zeig: 0.05, vor: true }, l: [-0.4, 0.86] } }, t); s.figur(s.bruno, X + 0.72, Z - 0.05, { hut: H.BLATT, gier: -0.35, koerper: -0.2, blick: [-1, 0], gesicht: steht ? { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } : { augen: 'weit', brauen: 'hoch', mund: 'o' }, versatz: [0, steht ? 0.03 * Math.abs(S(t * 8)) : 0], ...mitLampe('r', -0.9, [0.42, 0.76], { hand: { l: [-0.4, 0.8] } }) }, t, { l: 3, tief: 0.1, k: 0.7 }); }
    else if (i === 1) { const d = weich(t1, t1 + 0.18, t), sq = 0.02 * S((t - t1) * 9), a = misch(0.5, 0.37, d); s.figur(s.bruno, X + a, Z - 0.1, { hut: H.BLATT, gier: -0.15, blick: [-0.6, 0.1], neigung: 0.05 * d + sq, kopfneig: -0.08, gesicht: { augen: 'gekniffen', brauen: 'hoch', mund: 'laecheln' }, hand: { l: { ziel: [-0.54, 0.84] }, r: [0.38, 0.74] } }, t); s.figur(s.gerti, X - a, Z + 0.06, { gier: 0.25, koerper: 0.2, neigung: -0.05 * d + sq, kopfneig: 0.1, gesicht: { augen: 'zu', brauen: 'traurig', mund: 'laecheln' }, traenen: 0.3, hand: { r: { ziel: [0.66, 0.9 + sq], vor: true, ellbogen: 1 }, l: { ziel: [0.2, 0.74 + sq], vor: true, ellbogen: 1 } } }, t); }
    else { const u = weich(ta - 0.15, ta + 0.08, t), f = S((t - ta) * 15) * u; s.figur(s.gerti, X - 0.52, Z, { gier: 0.35, koerper: 0.25, blick: [1, 0], neigung: 0.08 * u, gesicht: u > 0.5 ? { augen: 'wuetend', brauen: 'wuetend', mund: 'schrei' } : { augen: 'halb', brauen: 'streng', mund: 'schief' }, sprechen: u * Math.abs(S(t * 10)), stoss: 0.15 * stoss(t, ta, 0.35, 6), hand: { r: { ziel: [0.5, misch(0.8, 1.02, u) + 0.05 * f], form: 'finger', zeig: 1.1 + 0.25 * f, vor: true, ellbogen: -1 }, l: { ziel: [-0.3, 0.72] } } }, t); s.figur(s.bruno, X + 0.72, Z - 0.05, { hut: H.BLATT, gier: -0.3, koerper: -0.2, blick: [-0.9, 0.1], versatz: [0, -0.05 * u], neigung: 0.1 * u, gesicht: { augen: u > 0.5 ? 'gross' : 'offen', brauen: 'traurig', mund: u > 0.5 ? 'wellig' : 'laecheln' }, schweiss: u, hand: { l: [-0.2, 0.7], r: [0.2, 0.7] } }, t); }
    s.schein(0, [X, 1.8, Z + 2.5], 6, 0xffe6c0); s.ende(t);
  } };
} });
const reihe = (plan) => ({ id: 'reihe', ab: plan.an('Alle zählen') - 0.1, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, tf = plan.an('Einer fehlt') - 0.08, tk = plan.an('Der Kommissar') - 0.06, X = -14, Z = 5, L = [[s.h[0], -2.1], [s.h[1], -1.4], [s.h[2], -0.7], [null, 0], [s.h[3], 0.7], [s.h[5], 1.4], [s.h[7], 2.1]];
  if (!s.spur) { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0x2a1c14, transparent: true, opacity: 0.75, depthWrite: false }), geo = new THREE.CircleGeometry(0.1, 18).scale(0.55, 1.25, 1).rotateX(-PI / 2); for (let i = 0; i < 9; i++) { const x = X + (i % 2 ? 0.1 : -0.1) + 0.14 * S(i * 0.7), z = Z + 0.05 - 0.42 * Math.max(0, i - 1), q = new THREE.Mesh(geo, m); q.position.set(x, hoehe(x, z) + 0.022, z); q.rotation.y = -0.1 * i; g.add(q); } s.spur = s.dazu(g); }
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchmorgen', 1, { ferne: false, plakat: null }); s.spur.visible = true; const q = klemm((t - Sz.ab) / (tf - Sz.ab)); const i = schnitte(cam, [[0, [[Sz.ab, [X - 2.5, 1.4, Z + 4.0], [X - 1.7, 1.24, Z], 50], [tf, [X + 0.1, 1.45, Z + 4.3], [X - 0.1, 1.24, Z], 50]]], [tf, [[tf, [X - 0.15, 1.95, Z + 3.0], [X, 1.0, Z - 0.2], 54], [Sz.bis, [X + 0.05, 1.8, Z + 2.4], [X, 1.0, Z - 0.2], 54]]]], t);
    const dran = Math.floor(q * 4.2), nach = t > tk; L.forEach(([f, x], n) => { if (!f) return; const r = n < 3 ? 1 : -1, je = n === dran && !i, sieht = i > 0 || n <= dran - 2; s.figur(f, X + x, Z, { gier: i ? r * 0.5 : sieht ? 0.35 : je ? 0.25 : 0, blick: i ? [r, nach ? -0.1 : 0.9] : [0.4, 0], kopfneig: i ? r * 0.06 : 0, gesicht: i ? { augen: 'weit', brauen: 'hoch', mund: nach ? 'staunen' : 'o' } : je ? { augen: 'offen', brauen: 'hoch', mund: 'schrei' } : { augen: 'offen', brauen: 'normal', mund: 'zu' }, sprechen: je ? 1 : nach ? 0.5 : 0, versatz: [0, je ? 0.1 * S(klemm((q * 4.2 - n) * 1.6) * PI) : nach ? 0.06 * S(klemm((t - tk) / 0.25) * PI) : 0], hand: je ? { r: { ziel: [0.3, 1.0], form: 'finger', zeig: 1.5, vor: true }, l: [-0.28, 0.72] } : i ? { [r > 0 ? 'r' : 'l']: { ziel: [r * 0.36, 0.7], form: 'finger', zeig: r > 0 ? -0.7 : PI + 0.7, vor: true }, [r > 0 ? 'l' : 'r']: [-r * 0.28, 0.72] } : { r: [0.28, 0.72], l: [-0.28, 0.72] } }, t); }); s.schein(0, [X, 2.0, Z + 2.6], 3, 0xffe6c0); s.ende(t);
  } };
} });
const ende = (plan) => ({ id: 'ende', ab: plan.an('Bruno knipst') - 0.1, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, tl = plan.an('Lampe an') + 0.2, ti = plan.an('Ich helfe') - 0.05;
  return { scene: s.scene, get look() { return s.look; }, cam, zeige(t) {
    s.neu(t, 'suchmorgen', 0.42, { ferne: { x: 4, b: 24, z0: -11, z1: -19 }, plakat: 'F' }); H.fliege(cam, [[Sz.ab, [0.8, 1.32, 4.5], [0.68, 1.3, 0.6], 46], [Sz.bis, [0.98, 1.3, 5.7], [0.86, 1.25, 0.6], 46]], t, { wackeln: 0.006 }); const an = t > tl ? 1 : 0, r = t - Sz.ab, k = an ? 1 + 1.2 * Math.max(0, 1 - (t - tl) * 6) : 0;
    s.figur(s.bruno, 1.0, 0.95, { hut: H.BLATT, gier: t > ti ? 0.1 : 0.42, koerper: 0.25, blick: t > ti ? [0, 0] : [0.8, 0.3], gesicht: t > ti ? { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } : { augen: 'offen', brauen: 'hoch', mund: 'grinsen' }, sprechen: redet(plan, t, ti, Sz.bis - 0.8), stoss: 0.25 * stoss(t, tl, 0.3, 7), versatz: [0, t > ti ? 0.03 * Math.abs(S((t - ti) * 7)) : 0], ...mitLampe('r', 0.12 + 0.05 * S(t * 4), [0.42, 0.84], { an, hand: { l: [-0.36, 0.72] } }) }, t, { tief: 0.15, l: 5, k: 1.2 * k, echt: 0, hell: 30 });
    // hinten: der verlorene Kommissar laeuft durchs Bild, schaut sich um
    const w = 0.28 * r, x = 3.1 - w; s.figur(s.falk, x, -2.5, { haltung: 'geht', richtung: -0.6, laufphase: w / 0.96, gier: 0.7 * S(r * 3.4), blick: [S(r * 3.4), 0], gesicht: { augen: 'gross', brauen: 'traurig', mund: 'wellig' }, schweiss: 0.6, hand: { r: { ziel: [0.5, 0.94], form: 'offen', zeig: 0.5 }, l: { ziel: [-0.46, 0.86], form: 'offen', zeig: 2.6 } } }, t); s.plakatF.userData.blatt?.material.color.setScalar(0.95); s.schein(0, [0.3, 1.6, 1.9], 4, 0xffd8a0); s.ende(t);
  } };
} });
export const teil = (plan) => [hier(plan), psst(plan), tuerkei(plan), selbst(plan), gerti(plan), reihe(plan), ende(plan)];
