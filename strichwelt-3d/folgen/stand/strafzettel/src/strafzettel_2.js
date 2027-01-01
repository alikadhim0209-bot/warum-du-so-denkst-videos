// Folge "strafzettel", Teil 2: Fahrt durch Finnland, 82 statt 50, der Elch, die Polizistin
import * as H from './strafzettel_hilfe.js';
import { V, klemm, weich, misch, stoss, schnitte, S, WZ, hoehe } from './strafzettel_hilfe.js';
import { lacht } from './strafzettel_1.js';
export const tachoBau = (s) => { const { a } = s; return (s.tacho ??= (() => { const g = new H.THREE.Group(), q = [50, 82, 30].map((z) => { const w = H.tafel(0.3, 0.2, (c, b, h) => { c.fillStyle = '#14101c'; c.fillRect(0, 0, b, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = z > 50 ? '#ff4a3a' : '#7dff9a'; c.font = `900 ${h * 0.68}px "Libre Franklin"`; c.fillText(z, b * 0.5, h * 0.43); c.font = `800 ${h * 0.17}px "Libre Franklin"`; c.fillStyle = '#ffffff'; c.fillText('km/h', b * 0.5, h * 0.84); }, { grund: '#14101c', leucht: 0.9 }); w.visible = false; g.add(w); return w; }); a.k.add(g); return { g, q }; })()); };
const fahrt = (plan) => ({ id: 'fahrt', ab: plan.an('Im Urlaub') - 0.1, rein: { art: 'reiss', dauer: 0.25 }, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam, a } = s, t1 = plan.an('drückt') - 0.06, t2 = plan.an('Zweiundachtzig') - 0.1, t3 = plan.an('wo fünfzig') - 0.1, t4 = plan.an('Sogar') - 0.1, t5 = plan.an('springt') + 0.02 + 0.62 + 0.22;
  // Wagen: je Einstellung eigene Strecke, immer 36 m/s
  const v = 36, xS = -236, tS = plan.an('fünfzig', 2) + 0.05, xE = -120, tE = plan.an('Seite') - 0.2, X = [(t) => -50 + 30 * (t - Sz.ab), (t) => -420 + v * (t - t1), (t) => -380 + v * (t - t2), (t) => xS + v * (t - tS), (t) => xE + 30 * (t - tE)];
  const e = (s.elch ??= (() => { const q = new H.Elch({ hoehe }); s.dazu(q.g); return q; })()); e.g.visible = false; const li = s.tempo ??= (() => { const q = H.effekt.tempolinien({ art: 'raum', ort: [0, 1, 0], richtung: [-1, 0, 0], tempo: 40, laenge: 12 }); s.dazu(q.g); return q; })();
  // Anzeige 82 im Wagen
  const tacho = tachoBau(s);
  const J0 = plan.an('springt') + 0.02, FL = 0.62, J1 = J0 + FL, g = 9.81, zA = 1.6, zB = -2.4; // Elch: Absprung, Landung (echter Wurf)
  const elch = (t) => { const seh = t4 + 0.34, los = J0 - 0.5; let z = 2.4, y = 0, q = {}, ge = { boese: -0.4, hoch: 1, lid: 0, blick: [0.5, 0] }; const k = klemm((t - los) / 0.5), lauf = 1.9 * k * k; 
    const z0 = 2.0, zAb = z0 + lauf, zL = zAb + 4.2; if (t < los) { z = z0; q = { kopf: t > seh ? 0.0 : 0.25, dreh: 0, senk: 0.12 * weich(los - 0.16, los, t) }; if (t < seh) ge = { lid: 0.45, blick: [0, -0.2] }; } else if (t < J0) { z = zAb; q = { gang: 'rennt', weg: lauf, nick: 0.06 * k }; } else if (t < J1) { const d = t - J0, u = d / FL; z = z0 + 1.9 + 4.2 * u; y = misch(0, -0.25, u) + 0.5 * g * d * (FL - d); q = { nick: misch(0.32, -0.3, u), bein: [[0.28, 0.5 - 0.25 * u, -1 + u], [0.22, 0.46 - 0.25 * u, -1 + u], [-0.5 + 0.35 * u, 0.1 + 0.25 * u, -0.8], [-0.42 + 0.35 * u, 0.15 + 0.25 * u, -0.8]], schwanz: 1 }; } else { const d = t - J1; z = z0 + 6.1 + 0.25 * (1 - Math.exp(-d * 6)); y = 0; q = { senk: 0.22 * stoss(t, J1, 0.45, 6), nick: -0.1 * Math.exp(-d * 5) }; ge = { boese: 1, lid: 0.25, unten: 0.25, o: 0.6, blick: [0.3, 0] }; } return [z, y, q, ge]; };
  const st = [J1].map((t0) => { const q = H.effekt.staub({ ort: [xE + 0, 0.05, 8.1], t0, groesse: 1.3, n: 18 }); s.dazu(q.g); return q; }), sch = s.schild50;
  return { scene: s.scene, look: s.look, cam, zeige(t) {
    const B = [Sz.ab, t1, t2, t3, t4, t5]; let n = 0; while (n < 5 && t >= B[n + 1]) n++; const x = (X[Math.min(n, 4)])(t), ry = 0.012 * S(t * 31) + 0.008 * S(t * 47); s.ruhe(t, { px: null, x, z: 1.75, fahrer: n === 1 || n === 2 || n === 0, wagen: { strecke: x, zittern: 0.8, federn: ry, nick: 0.012 * S(t * 19), fensterFL: 1, licht: 1 } }); li.g.visible = n === 1; tacho.q.forEach((q, i) => (q.visible = i === 1 && n === 2)); a.punkt('armaturen');
    const P = (dx, y, z) => [x + dx, y, z];
    if (n === 0) H.fliege(cam, [[Sz.ab, [-66, 14, -12], [14, -2, 26], 55], [t1, [-44, 10, -11], [24, 0, 26], 55]], t);
    if (n === 1) { const u = (t - t1) / (t2 - t1); H.fliege(cam, [[t - 1, P(misch(1.1, 0.7, u), 1.1, -0.55), P(0.05, 0.98, 1.5), 54], [t + 1, P(misch(1.1, 0.7, u), 1.1, -0.55), P(0.05, 0.98, 1.5), 54]], t, { wackeln: 0.02 }); }
    if (n === 2) { const u = (t - t2) / (t3 - t2); const q = P(misch(0.78, 0.72, u), 1.08, 2.2), z = P(0.05, 0.9, 1.5); H.fliege(cam, [[t - 1, q, z, 62], [t + 1, q, z, 62]], t, { wackeln: 0.01 }); }
    if (n === 3) H.fliege(cam, [[t3, [-243.5, 1.35, 1.0], [-236, 2.0, 4.1], 58], [t4, [-242.9, 1.3, 1.1], [-235.5, 1.95, 4.0], 58]], t, { schlag: 0.9 * stoss(t, tS, 0.5, 7) });
    if (n === 4) { const zz = elch(t)[0], zi = [-120, misch(1.35, 1.6, weich(J0 - 0.3, J0 + 0.2, t)), zz + 0.35]; H.fliege(cam, [[t - 1, [-128.6, 1.45, zz * 0.45 - 1.6], zi, 46], [t + 1, [-128.6, 1.45, zz * 0.45 - 1.6], zi, 46]], t, { schlag: 0.5 * stoss(t, J1, 0.4, 8) }); }
    if (n === 5) H.fliege(cam, [[t5, [-115.9, 2.3, 6.0], [-118.5, 2.3, 7.75], 50], [Sz.bis, [-116.2, 2.3, 6.15], [-118.5, 2.3, 7.75], 48]], t);
    if (n === 1) s.im.zeige({ brille: 'auf', schaut: new V(x + 5, 1.15, -1.2), wind: 0.5, gesicht: { augen: 'offen', brauen: 'frech', mund: 'grinsen' }, ...lacht(t, 1), lenk: 0.05 * S(t * 5) }, cam, t);
    if (n === 0) s.im.zeige({ brille: 'auf' }, cam, t);
    if (n === 2) { s.im.zeige({ brille: 'hoch', wind: 0.6, schaut: new V(x + 9, 1.2, 0.5), gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' }, ...lacht(t, 0.9), lenk: 0.06 * S(t * 6) }, cam, t); tacho.g.position.set(0.42, 0.89, 0.13); tacho.g.scale.setScalar(0.66); tacho.g.updateWorldMatrix(true, false); tacho.g.lookAt(cam.position); }
    li.zeige(t, cam); if (n === 1) li.g.position.set(x, 0, 1.75);
    { const d = t - tS, w = d > 0 && n === 3 ? 0.75 * Math.exp(-3.2 * d) * S(21 * d) : 0; sch.rotation.z = -0.35 * w; sch.rotation.y = 0.9 * w; }
    if (n >= 4) { e.g.visible = true; if (n === 4) { const [z, y, q, ge] = elch(t); e.zeige({ x: xE, z, y, r: -Math.PI / 2, ...q }, cam, t, ge); } else { const d = t - t5; e.zeige({ x: xE, z: 8.35, y: 0, r: 0.5, nick: 0.05 + 0.1 * stoss(t, t5 + 0.15, 0.4, 7), ohr: 0.3 * S(t * 22) }, cam, t, { boese: 1, lid: 0.3, unten: 0.3, blick: [0, 0], o: 0.5 + 0.5 * Math.abs(S(d * 9)) }); } } for (const q of st) { q.g.visible = n >= 4; q.zeige(t, cam); }
    s.ende(t);
  } };
} });
const halt = (plan) => ({ id: 'halt', ab: plan.an('Polizistin') - 0.02, rein: { art: 'schnitt' }, bau(R, plan, Sz) {
  const s = H.buehne(R), { cam, a } = s, tw = plan.an('winkt'), t1 = plan.an('Ganz ruhig') - 0.1, t2 = plan.an('Henrik wedelt') - 0.08, t3 = plan.an('Stimmt') - 0.08, tHalt = t1 - 0.12, x0 = 0, br = 1.5; const xf = (t) => x0 - 7.5 * Math.max(0, tHalt - t) ** 2 - 0.0, st = H.effekt.staub({ ort: [1.5, 0.05, 5.2], t0: tHalt - 0.5, groesse: 2.4, n: 34, dauer: 2.2, richtung: [1, 0.1, -0.1] }), st2 = H.effekt.staub({ ort: [1.0, 0.05, 6.2], t0: tHalt - 0.15, groesse: 2.2, n: 30, dauer: 2.4, richtung: [1, 0.1, 0] }); s.dazu(st.g); s.dazu(st2.g);
  return { scene: s.scene, look: s.look, cam, zeige(t) {
    const b = H.bewegung(xf, t), x = b.x, i = schnitte(cam, [[Sz.ab, [[Sz.ab, [2.9, 1.15, -0.5], [2.2, 1.12, 5.4], 54], [t1, [2.6, 1.15, 0.1], [1.9, 1.12, 5.5], 54]], { schlag: 0.25 * stoss(t, tHalt, 0.4, 8) }], [t1, [[t1, [4.75, 1.5, 4.2], [3.0, 1.38, 5.4], 44], [t2, [4.45, 1.5, 4.35], [3.0, 1.4, 5.4], 42]]], [t2, [[t2, [0.5, 1.2, 3.1], [0.06, 1.0, 5.2], 42], [t3, [0.42, 1.18, 3.2], [0.06, 1.0, 5.2], 42]]], [t3, [[t3, [1.75, 1.4, 1.9], [-0.3, 1.05, 4.6], 55], [Sz.bis, [1.65, 1.38, 2.0], [-0.3, 1.06, 4.6], 54]]]], t);
    s.ruhe(t, { px: i === 0 || i === 3 ? 7.2 : null, x, polizei: {}, fahrer: true, wagen: { strecke: x, nick: b.nick * 1.3 + 0.02 * stoss(t, tHalt, 0.5, 7), bremslicht: t < tHalt + 0.5 ? 1 : 0, fensterFL: 1, licht: 1 } }); s.tacho && s.tacho.q.forEach((q) => (q.visible = false));
    const auf = H.feder(t - tw + 0.1, 16, 7); if (i < 2) s.figur(s.aino, 3.0, 0, 5.3, { gier: i ? 0 : 0.75, koerper: i ? 0.1 : 0.5, schaut: i ? cam : undefined, blinzeln: i ? false : undefined, wind: -0.9 * Math.exp(-Math.max(0, t - tHalt) * 0.9) * (0.8 + 0.2 * S(t * 15)), gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' }, arme: { l: 'inhueften' }, haelt: { r: 'kelle' }, hand: { r: { ziel: [misch(0.5, 0.56, auf), misch(0.7, 1.2, auf)], winkel: 0.1 + 0.06 * S(t * 8) * (1 - weich(t1 - 0.3, t1, t)) } }, kopfneig: 0 }, t);
    if (i === 3) s.figur(s.aino, -0.85, 0, 4.2, { schaut: new V(0, 1.2, 5.2), koerper: 0.2, gesicht: { augen: 'halb', brauen: t > t3 + 0.5 ? 'skeptisch' : 'normal', mund: 'zu' }, arme: 'inhueften' }, t);
    const we = S(t * 15), rd = H.redet(plan, t, plan.an('Stimmt') - 0.02, plan.ende('so')); s.im.zeige(i < 2 ? { brille: 'auf', gesicht: 'dreist' } : { brille: 'hoch', schaut: i === 3 ? s.aino.g : cam, gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' }, ...(i === 3 ? { sprechen: rd } : lacht(t, 0.5)), kopfneig: 0.08 * S(t * 5), haelt: { [i === 3 ? 'r' : 'l']: H.fuenfziger(0.22 * we) }, hand: { [i === 3 ? 'r' : 'l']: { ziel: new V(0.42 + 0.03 * we, 1.06, 4.42), vor: true } } }, cam, t);
    st.g.visible = st2.g.visible = i < 2; st.zeige(t, cam); st2.zeige(t, cam); s.ende(t);
  } };
} });
export const teil = (plan) => [fahrt(plan), halt(plan)];
