// Einstellungen 7-10: Schild, groesseres Schild, Polizist; "That sign says twenty."; Hausnummer; die Rechnung im Staub
import { Kamera } from './folge.js';
import { vorstadt, birnenschild, temposchild } from './orte_aussen.js';
import { cockpit } from './orte_innen.js';
import { effekt } from './effekte.js';
import { requisite } from './requisiten.js';
import * as H from './schwelle_hilfe.js';
import { LOOKS, BRILLE, VERKAEUFER, Figur, V, THREE, an, weich, klemm, feder, limo, licht, stoss } from './schwelle_hilfe.js';

const huegelchen = () => { const g = new THREE.Group(), m = H.mat(0x6b4326, { roughness: 1 }); for (let i = 0; i < 13; i++) { const a = i * 0.83, r = 0.2 + 0.16 * ((i * 0.618) % 1); g.add(H.mesh(new THREE.IcosahedronGeometry(0.09 + 0.05 * ((i * 0.37) % 1), 1), m, { p: [Math.cos(a) * r, 0.03, Math.sin(a) * r] })); } return g; };

// ---------- 7: a sign, a bigger sign, a cop ----------
const schilder = (plan) => ({ id: 'schilder', ab: plan.an('The neighbors') - 0.06, rein: { art: 'blende', dauer: 0.2 }, bau(R, plan, S) {
  const st = 'tag', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), P = o.punkte, cam = new Kamera(44), li = licht(o, st), t1 = plan.an('sign') - 0.02, f1 = plan.an('sign') + 0.5, t2 = plan.an('bigger') - 0.02, f2 = t2 + 0.62, t3 = plan.an('cop') - 0.05;
  P.briefkaesten.forEach((k) => { k.zeige(false); k.pfosten.visible = false; }); P.tonnen.forEach((k) => k.zeige(false));
  const X = -9.1, klein = temposchild(o.W, '20'), gross = birnenschild(o.W, '20'), kb = new THREE.Group(); kb.add(klein); o.scene.add(kb, gross); klein.scale.setScalar(0.86); kb.position.set(X + 0.55, 0.05, 5.4); gross.position.set(X + 0.4, 0, -10.5);
  const L = limo(o, BRILLE, li, { zwerg: true }), n1 = new Figur(LOOKS.nachbar7, { licht: li }), cop = new Figur(LOOKS.polizist, { licht: li }), frau = new Figur(LOOKS.nachbarin, { licht: li }); o.scene.add(n1.g, cop.g, frau.g);
  const erde = huegelchen(); erde.scale.set(1.25, 1.1, 1.1); erde.position.set(X - 0.25, 0.05, 7.6); o.scene.add(erde);
  const staub = [[X + 0.4, 0.2, -10], t2 + 0.16], w1 = effekt.staub({ ort: staub[0], t0: staub[1], groesse: 3.4, n: 26 }), w2 = effekt.staub({ ort: [X - 0.25, 0.15, 7.6], t0: t3 + 0.1, groesse: 0.9, farbe: '#a07a52' }), guss = effekt.wasserstrahl({ ort: () => { const h = frau.hand('l'); return [h.x - 0.3, h.y + 0.02, h.z + 0.05]; }, richtung: [-0.7, 0.35, 0], tempo: 1.7, t0: t3 + 0.12, dicke: 0.03, rate: 200 }); o.scene.add(w1.g, w2.g, guss.g);
  const V0 = 30, F = [f1, f2];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    cam.stelle([[S.ab, [X + 0.1, 1.45, 9.3], [X + 0.1, 1.5, 0], 44], [t1 + 0.3, [X + 0.1, 1.42, 9.6], [X + 0.1, 1.5, 0], 44], [t2, [X + 0.05, 1.45, 10.0], [X + 0.1, 1.75, 0], 45], [t2 + 0.3, [X, 1.35, 11.6], [X + 0.1, 2.85, 0], 48], [t3 - 0.06, [X, 1.35, 11.9], [X + 0.1, 2.85, 0], 48], [t3 + 0.2, [X, 1.4, 12.4], [X + 0.1, 2.2, 0], 47], [S.bis, [X, 1.42, 12.0], [X + 0.05, 2.1, 0], 46]], t, { schlag: 0.8 * stoss(t, t2 + 0.16, 0.4) + 0.4 * stoss(t, t3 + 0.08, 0.25) });
    // Vorbeifahrten
    const i = t > f1 + 0.5 ? 1 : 0, x = X - 7 + V0 * (t - F[i]) + (i ? 0 : 0); L.g.visible = t > F[i] - 0.1 && t < F[i] + 0.62; L.g.position.set(x, 0, 1.7); L.a.zeige({ strecke: x, nick: 0.03 }, t); L.f.zeige({ gesicht: 'dreist', lenk: 0 }, cam, t);
    const wind = (z) => (t > z + 0.18 ? Math.exp(-(t - z - 0.18) * 2.6) : 0), b1 = wind(f1), b2 = wind(f2), schlaeg = [t1, t1 + 0.22].reduce((s, z) => s + stoss(t, z, 0.16, 8), 0);
    // kleines Schild: hineingehaemmert, dreht sich nach der Vorbeifahrt wie ein Kreisel
    const tief = 0.55 * (1 - weich(t1 - 0.02, t1 + 0.02, t) * 0.5 - weich(t1 + 0.2, t1 + 0.24, t) * 0.5); klein.position.y = tief; const dr = t > f1 + 0.18 ? 34 * (1 - Math.exp(-(t - f1 - 0.18) * 1.1)) : 0; klein.rotation.set(0.05 * schlaeg, dr, 0.03 * schlaeg + 0.2 * b2 * Math.sin(t * 25)); kb.visible = true;
    const holt = Math.sin(klemm((t - (t1 - 0.2)) / 0.2) * Math.PI) + Math.sin(klemm((t - (t1 + 0.04)) / 0.18) * Math.PI);
    n1.g.position.set(X - 0.35, 0.05, 5.6); n1.zeige({ haltung: 'haemmert', richtung: 0.7, haelt: { r: { was: 'schlosserhammer', gross: 1.5 } }, hand: { r: [0.42 - 0.1 * holt, 1.62 + 0.45 * holt] }, gesicht: b1 > 0.15 || b2 > 0.15 ? 'schreck' : t > t1 + 0.4 ? 'zufrieden' : 'streng', wind: Math.max(b1, b2), neigung: 0.15 * Math.max(b1, b2) }, cam, t);
    // grosses Schild ploppt
    const u = feder(an(t2, t2 + 0.55, t)); gross.visible = t > t2; gross.scale.set(1, Math.max(0.01, u), 1); gross.userData.licht(weich(t2 + 0.3, t2 + 0.6, t), t);
    // Polizist wird eingepflanzt
    const pf = an(t3 - 0.1, t3 + 0.08, t), cy = 1.6 * (1 - pf * pf) - 0.2; cop.g.position.set(X - 0.25, 0.05 + cy, 7.5); cop.zeige({ haltung: 'verschraenkt', richtung: 0, gesicht: t > t3 + 0.3 ? 'gleichgueltig' : 'streng', stoss: -0.6 * stoss(t, t3 + 0.08, 0.35, 6), sichtbar: t > t3 - 0.12, bodenschatten: false }, cam, t); erde.visible = t > t3 + 0.06;
    const da = t > t3 + 0.12, hin = weich(t3 - 0.25, t3 + 0.12, t); frau.g.position.set(X + 1.3 - 0.52 * hin, 0.05, 6.6 + 1.1 * hin); frau.zeige({ haltung: hin > 0.5 ? 'haelt' : 'jubelt', richtung: -0.6 * hin, sichtbar: t > t2 + 0.1, wind: b2, haelt: hin > 0.5 ? { l: { was: 'giesskanne', kipp: 0.75, spiegel: true } } : null, hand: hin > 0.5 ? { l: [-0.42, 1.05] } : undefined, gesicht: b2 > 0.2 ? 'schreck' : hin > 0.5 ? 'zufrieden' : 'freude' }, cam, t); guss.g.visible = da; if (da) guss.zeige(t, cam);
    w1.zeige(t, cam); w2.zeige(t, cam); o.fokus = new V(X, 0, 5); o.zeige(t, cam); o.K.zieh(t * 40);
  } };
} });

// ---------- 8: "That sign says twenty." ----------
const zwanzig = (plan) => ({ id: 'zwanzig', ab: plan.an('That sign') - 0.05, rein: { art: 'reissrechts', dauer: 0.2 }, bau(R, plan, S) {
  const st = 'nachmittag', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), P = o.punkte, cam = new Kamera(42), li = licht(o, st), tS = plan.an('sign', 3) + 0.05; P.briefkaesten.forEach((k) => { k.zeige(false); k.pfosten.visible = false; }); P.tonnen.forEach((k) => k.zeige(false));
  const X = 6, gross = birnenschild(o.W, '20'); gross.position.set(X - 5.2, 0, -11.5); gross.rotation.y = 0.5; o.scene.add(gross); const L = limo(o, BRILLE, li, { zwerg: true }); L.g.position.set(X, 0, -2.35);
  const cop = new Figur(H.variante(LOOKS.polizist, {}), { licht: li }), blau = effekt.blaulicht ? null : null; o.scene.add(cop.g);
  const gras = (c) => { c.strokeStyle = '#181420'; for (const [q, w] of [['#181420', 0.12], ['#6fbf2e', 0.07]]) { c.strokeStyle = q; c.lineWidth = w; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-0.12 + i * 0.05, 0); c.quadraticCurveTo(-0.16 + i * 0.05, -0.25, -0.36 + i * 0.12, -0.34 - 0.1 * (i % 2)); c.stroke(); } } };
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    cam.stelle([[S.ab, [X + 4.0, 1.6, -3.5], [X - 0.6, 1.42, -3.9], 50], [tS, [X + 3.8, 1.62, -3.5], [X - 0.6, 1.47, -3.95], 50], [S.bis, [X + 2.3, 2.5, -4.5], [X - 2.9, 4.6, -9.6], 54]], t, { wackeln: 0.004 });
    L.a.zeige({ licht: 0.4, brems: 1 }, t); L.f.zeige({ gesicht: 'unschuld', schaut: cop.g, brille: 'auf' }, cam, t); gross.userData.licht(Math.sin(t * 14) > -0.5 ? 1 : 0.05, t);
    cop.g.position.set(X - 0.35, 0.05, -4.5); const z = weich(tS - 0.1, tS + 0.12, t);
    cop.zeige({ haltung: 'steht', richtung: -0.45, neigung: -0.1 * (1 - z), arme: { l: 'inhueften' }, hand: { r: H.misch2([0.3, 0.8], [0.78, 1.42], z) }, handform: { r: z > 0.4 ? 'finger' : 'faust' }, gesicht: 'streng', sprechen: H.redet(plan, t, S.ab, S.bis + 0.1), vorne: (c) => { c.save(); c.translate(0.02, -6.02); gras(c); c.restore(); } }, cam, t);
    o.fokus = new V(X - 0.5, 0, -4); o.zeige(t, cam);
  } };
} });

// ---------- 9: "I thought that was the address." ----------
const adresse = (plan) => ({ id: 'adresse', ab: plan.an('I thought') - 0.06, bau(R, plan, S) {
  const st = 'nachmittag', w = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), X = 6, cam = new Kamera(), tB = plan.an('address') - 0.05, gnom = requisite('gartenzwerg'); gnom.scale.setScalar(1.15); gnom.rotation.y = 2.9;
  const o = cockpit(R, { typ: 'limo', blick: 'seite', stimmung: 'dusk', welt: { scene: w.scene, k: w.K }, aussen: null, sitzablage: gnom }), li = licht(w, st), d = new Figur(BRILLE, { licht: li, schatten: false, bodenschatten: false }), cop = new Figur(LOOKS.polizist, { licht: li }); w.scene.add(d.g, cop.g); o.gruppe.position.set(X, 0, -2.35);
  const nr = H.malflaeche(0.62, 0.42, (c, b, h) => { c.fillStyle = '#1f3f77'; c.fillRect(0, 0, b, h); c.strokeStyle = '#fff'; c.lineWidth = h * 0.05; c.strokeRect(h * 0.08, h * 0.08, b - h * 0.16, h * 0.84); H.schreibe(c, '14', b / 2, h * 0.54, h * 0.72, { f: '#fff' }); }, { leucht: 0.35 }); nr.userData.male(1); w.scene.add(nr);
  return { scene: w.scene, look: o.look || w.look, cam, zeige(t) {
    const K = o.kameras.seite, v = (p, a = 0, b = 0, c = 0) => [p[0] + X + a, p[1] + b, p[2] - 2.35 + c], blink = Math.sin(t * 14) > -0.3 ? 1 : 0;
    cam.stelle([[S.ab, v(K[0], 0.06, 0.02, 0.1), v(K[1], -0.24, 0.06), K[2] + 4], [S.bis, v(K[0], 0.0, 0.0, -0.18), v(K[1], -0.2, 0.09), K[2] - 1]], t, { wackeln: 0.003 });
    o.zeige(t, cam, { tempo: 0, drehzahl: 0.15, strecke: 0, lenk: 0, pendel: [0, 0.03 * Math.sin(t * 5)] });
    const h = o.punkte.huefte, ha = o.punkte.haende(0).map((q) => new V(q[0] + X, q[1], q[2] - 2.35)), hoch = weich(S.ab + 0.02, S.ab + 0.2, t); d.g.position.set(h[0] + X, h[1] - 0.45, h[2] - 2.35);
    const kopf = d.stand ? d.kopfpunkt() : null; d.zeige({ haltung: 'sitztamsteuer', richtung: 0.25, gier: 0.05, sitzhoehe: 0.45, gurt: 'l', brille: hoch > 0.6 ? 'hoch' : 'auf', gesicht: { augen: hoch > 0.5 ? 'gross' : 'offen', brauen: 'traurig', mund: 'klein' }, sprechen: H.redet(plan, t, S.ab, S.bis), hand: { r: ha[1], l: hoch < 0.98 || t < S.ab + 0.42 ? [-0.16, 1.62] : ha[0] }, licht: { ...li, ton: blink ? '#fff0cf' : '#d8c8d8' } }, cam, t);
    const g = weich(tB, tB + 0.1, t) * (1 - weich(tB + 0.32, tB + 0.42, t)); cop.g.position.set(X - 2.0, -0.1, -4.5); cop.zeige({ haltung: 'steht', richtung: 0.3, gier: 0.35 - 1.3 * g, blick: [-g * 0.8, 0], gesicht: { augen: 'offen', brauen: g > 0.5 ? 'hoch' : 'normal', mund: g > 0.5 || t > tB + 0.4 ? 'o' : 'zu' }, licht: { ...li, ton: blink ? '#fff0cf' : '#d8c8d8' } }, cam, t);
    nr.position.set(X - 3.25, 1.5, -5.4); nr.rotation.set(0, 0.1, -0.03);
    w.fokus = new V(X, 0, -3.4); w.zeige(t, cam);
  } };
} });

// ---------- 10: Rueckscheibe, Rechnung im Staub ----------
const rechnung = (plan) => ({ id: 'rechnung', ab: plan.an('But a ticket') - 0.06, rein: { art: 'reiss', dauer: 0.22 }, bau(R, plan, S) {
  const st = 'sonnenuntergang', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), P = o.punkte, cam = new Kamera(44), li = licht(o, st), tT = plan.an('ticket') - 0.02, tM = plan.an('mailbox', 2) - 0.05, tR = plan.an('he can do') - 0.1, tE = plan.an('math') - 0.02; P.briefkaesten.forEach((k) => { k.zeige(false); k.pfosten.visible = false; }); P.tonnen.forEach((k) => k.zeige(false));
  const X = 6, Z = 1.8, L = limo(o, null, li, {}); L.g.position.set(X, 0, Z); L.a.zeige({ licht: 0.5, brems: 0.4 }, 0); L.g.updateMatrixWorld(true);
  // Lage der Rueckscheibe durch Abtasten finden
  const rc = new THREE.Raycaster(new V(), new V(1, 0, 0)), _ = (rc.camera = new THREE.PerspectiveCamera()), tr = (y, z) => { rc.set(new V(X - 5, y, Z + z), new V(1, 0, 0)); return rc.intersectObject(L.g, true)[0]?.point; }, A = tr(1.03, 0), B = tr(1.3, 0), oben = B.clone().sub(A).normalize(), rechts = new V(0, 0, 1), vorn = new V().crossVectors(rechts, oben).normalize(), mitte = A.clone().lerp(B, 0.5).addScaledVector(oben, 0.1).addScaledVector(vorn, 0.02);
  const scheibe = H.malflaeche(1.24, 0.72, (c, w, h, k) => { c.fillStyle = 'rgba(236,216,180,.8)'; c.beginPath(); c.roundRect(0, 0, w, h, h * 0.12); c.fill(); const R2 = H.rng(3); for (let i = 0; i < 900; i++) { c.fillStyle = R2() < 0.5 ? 'rgba(255,240,210,.12)' : 'rgba(110,84,60,.14)'; c.beginPath(); c.arc(R2() * w, R2() * h, 2 + R2() * 9, 0, 7); c.fill(); }
    c.globalCompositeOperation = 'destination-out'; c.strokeStyle = '#000'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = h * 0.075; const Z8 = [[0.5, 0.45], [0.3, 0.3], [0.5, 0.12], [0.7, 0.3], [0.5, 0.45], [0.26, 0.7], [0.5, 0.92], [0.74, 0.7], [0.5, 0.45]], Z0 = [[0.5, 0.08], [0.24, 0.3], [0.24, 0.7], [0.5, 0.92], [0.76, 0.7], [0.76, 0.3], [0.5, 0.08]], Z4 = [[0.62, 0.92], [0.62, 0.08], [0.2, 0.62], [0.84, 0.62]], M = [[0.2, 0.5], [0.8, 0.5]], G1 = [[0.2, 0.38], [0.8, 0.38]], G2 = [[0.2, 0.62], [0.8, 0.62]];
    const zug = [[0, Z8], [1, Z0], [2, M], [3, Z4], [4, Z0], [5, G1], [5, G2]], bw = w * 0.13, x0 = w * 0.05, y0 = h * 0.3, bh = h * 0.5; let rest = k * zug.length; for (const [i, Q] of zug) { const u = Math.min(1, rest); if (u <= 0) break; rest -= 1; const n = (Q.length - 1) * u; c.beginPath(); c.moveTo(x0 + (i + Q[0][0]) * bw, y0 + Q[0][1] * bh); for (let j = 1; j < Q.length; j++) { const f = Math.min(1, n - (j - 1)); if (f <= 0) break; c.lineTo(x0 + (i + Q[j - 1][0] + (Q[j][0] - Q[j - 1][0]) * f) * bw, y0 + (Q[j - 1][1] + (Q[j][1] - Q[j - 1][1]) * f) * bh); } c.stroke(); }
    const s = klemm((k - 1) / 0.5); if (s > 0) { const cx = x0 + 6.45 * bw, cy = y0 + bh * 0.5, r = h * 0.25; c.lineWidth = h * 0.055; c.beginPath(); c.arc(cx, cy, r, -1.5, -1.5 + 6.3 * klemm(s * 1.7)); c.stroke(); if (s > 0.55) { c.beginPath(); c.arc(cx, cy + r * 0.05, r * 0.55, 0.35, 0.35 + 2.4 * klemm((s - 0.55) / 0.25)); c.stroke(); } if (s > 0.8) for (const q of [-1, 1]) { c.beginPath(); c.arc(cx + q * r * 0.35, cy - r * 0.3, h * 0.014, 0, 7); c.stroke(); } } }, { px: 700, durch: true, leucht: 0.18 }); scheibe.material.polygonOffsetFactor = -6; o.scene.add(scheibe);
  const bas = new THREE.Matrix4().makeBasis(rechts, oben, vorn); scheibe.position.copy(mitte); scheibe.quaternion.setFromRotationMatrix(bas); scheibe.castShadow = false;
  // dreissig alte Strafzettel rund um die Scheibe, einer kommt neu dazu
  const zettelBild = H.canvasTex(128, 170, (c) => { c.fillStyle = '#fbe3a2'; c.fillRect(0, 0, 128, 170); c.fillStyle = '#e2452f'; c.fillRect(0, 0, 128, 32); H.schreibe(c, 'TICKET', 64, 18, 26, { f: '#fff' }); H.schreibe(c, '$40', 64, 82, 52); c.fillStyle = '#8a7a5a'; for (let i = 0; i < 3; i++) c.fillRect(16, 122 + i * 14, 96, 5); c.strokeStyle = '#181420'; c.lineWidth = 5; c.strokeRect(0, 0, 128, 170); }), zm = new THREE.MeshStandardMaterial({ map: zettelBild, roughness: 0.9, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: zettelBild, emissiveIntensity: 0.12, polygonOffset: true, polygonOffsetFactor: -8 }), zg = new THREE.PlaneGeometry(0.17, 0.225), Rz = H.rng(9), alle = [];
  for (let i = 0; i < 34; i++) { const z = -0.78 + 1.56 * Rz(), unten = i % 3 !== 0, y = unten ? 0.62 + 0.3 * Rz() : 0.95 + 0.38 * Rz(), zz = unten ? z : Math.sign(z || 1) * (0.62 + 0.14 * Rz()); const p = tr(y, zz), q = tr(y + 0.06, zz); if (!p || !q) continue; const m = new THREE.Mesh(zg, zm), up = q.clone().sub(p).normalize(), n = new V().crossVectors(rechts, up).normalize(); m.userData.oid = H.newId(); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rechts, up, n)); m.rotateZ((Rz() - 0.5) * 0.7); m.position.copy(p).addScaledVector(n, 0.02 + i * 0.0007); o.scene.add(m); alle.push(m); }
  const neu = new THREE.Mesh(zg, zm); neu.userData.oid = H.newId(); o.scene.add(neu); const zielZ = scheibe.localToWorld(new V(-0.47, 0.27, 0.03)), qZ = scheibe.quaternion.clone();
  const dale = new Figur(BRILLE, { licht: li }), kunde = new Figur(LOOKS.nachbar5, { licht: li }), cop = new Figur(LOOKS.polizist, { licht: li }), ware = requisite('briefkasten', { farbe: 0xf6f6f2, pfosten: false, nummer: 28 }), stuhl = requisite('klappstuhl'); o.scene.add(dale.g, kunde.g, cop.g, ware, stuhl);
  const gross = birnenschild(o.W, '20'); gross.position.set(X + 28, 0, -9.5); gross.rotation.y = -1.2; o.scene.add(gross);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const kx = X - 2.2; cam.stelle([[S.ab, [kx - 3.3, 2.2, Z + 1.0], [kx + 0.6, 1.2, Z + 0.32], 47], [tT + 0.3, [kx - 2.9, 2.12, Z + 0.95], [kx + 0.6, 1.16, Z + 0.32], 46], [tM - 0.35, [kx - 2.95, 2.1, Z + 0.95], [kx + 0.6, 1.16, Z + 0.34], 46], [tM, [kx - 3.1, 1.95, Z + 1.0], [kx + 0.6, 1.2, Z + 0.68], 46], [tM + 0.6, [kx - 3.1, 1.95, Z + 1.0], [kx + 0.6, 1.2, Z + 0.68], 46], [tR + 0.05, [kx - 2.8, 2.25, Z + 0.85], [kx + 0.6, 1.14, Z + 0.3], 46], [tE + 0.35, [kx - 2.7, 2.2, Z + 0.85], [kx + 0.6, 1.16, Z + 0.28], 46], [S.bis, [kx - 2.9, 2.0, Z + 0.9], [kx + 0.8, 1.45, Z + 0.1], 47]], t, { schlag: 0.35 * stoss(t, tT + 0.02, 0.25) });
    const k1 = an(tR, tE + 0.02, t), k2 = an(tE + 0.02, tE + 0.42, t), k = k1 + 0.5 * k2; scheibe.userData.male(Math.round(k * 60) / 60);
    // Zettel ankleben
    const u = weich(tT - 0.22, tT, t), da = t > S.ab; neu.visible = da; const hV = new V(kx - 0.55, 1.35, Z + 0.85); neu.position.copy(hV).lerp(zielZ, u); neu.quaternion.copy(qZ); neu.rotateZ(0.5 * (1 - u) + 0.12);
    const verk = weich(tM - 0.32, tM - 0.05, t) * (1 - weich(tR - 0.28, tR - 0.04, t)), schreib = t > tR - 0.06 && t < tE + 0.46, spitze = scheibe.localToWorld(new V(-0.55 + 1.05 * k1 + 0.0, -0.03 + 0.12 * Math.sin(k * 40), 0.05));
    dale.g.position.set(kx - 0.1, 0, Z + 1.02); const zl = t < tT + 0.12 ? neu.position.clone() : schreib ? spitze : null;
    dale.zeige({ haltung: 'steht', richtung: verk > 0.4 ? 0.5 : -0.5, gesicht: { augen: 'halb', brauen: 'frech', mund: t > tE ? 'grinsen' : verk > 0.4 ? 'grinsen' : 'schief' }, hand: { ...(zl ? { l: zl } : {}), ...(verk > 0.05 ? { r: H.misch2([0.3, 0.9], [0.55, 1.12], verk) } : {}) }, handform: { l: schreib ? 'finger' : 'faust' }, schaut: t > tE + 0.42 ? cam : undefined }, cam, t);
    kunde.g.position.set(kx + 0.35, 0, Z + 2.6 - 0.8 * verk); kunde.zeige({ haltung: 'reicht', richtung: -0.6, sichtbar: verk > 0.02, haelt: verk > 0.9 && t > tM + 0.45 ? null : { l: { was: 'geldfaecher' } }, gesicht: 'freude' }, cam, t);
    const hr = dale.hand('r'); ware.visible = verk > 0.05; ware.position.set(hr.x - 0.12, hr.y + 0.02, hr.z + 0.02 + 0.3 * weich(tM + 0.2, tM + 0.5, t)); ware.rotation.set(0, -Math.PI / 2 + 0.5, 0); ware.scale.setScalar(1.05);
    // Polizist im Hintergrund: Feierabend
    cop.g.position.set(X + 9, 0.05, -4.9); cop.zeige({ haltung: t < tR ? 'steht' : 'geht', richtung: t < tR ? 0 : 0.6, gesicht: 'gleichgueltig', versatz: [t > tR ? (t - tR) * 0.5 : 0, 0] }, cam, t); stuhl.position.set(X + 9.3 + (t > tR ? (t - tR) * 0.5 : 0), t < tR ? 0.05 : 0.75, -4.7); stuhl.rotation.z = t < tR ? 0 : 0.9;
    const f = klemm((t - tE - 0.12) / 0.62); gross.userData.licht(1 - klemm((t - tE + 0.25) / 0.6), t); gross.userData.kipp(f);
    o.fokus = new V(X - 2, 0, Z); o.zeige(t, cam);
  } };
} });

export const teil3 = (plan) => [schilder(plan), zwanzig(plan), adresse(plan), rechnung(plan)];
