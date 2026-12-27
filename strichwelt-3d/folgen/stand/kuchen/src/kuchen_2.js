// Folge "kuchen", Fahrten 4-7: die ganze Nacht im Vorgarten, duenne Stuecke, Sessel, Streifenwagen
import { Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { effekt, requisite } from './effekte.js';
import { fliege } from './fahrten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, LOOKS, redet, variante } from './figur.js';
import { bewegung } from './helfer.js';
import * as H from './kuchen_hilfe.js';
import { V, an, weich, klemm, stoss, licht, THREE } from './kuchen_hilfe.js';
export const welt = (o, sperre, q = {}) => { fernwelt(o, { ort: 'vorstadt', skyline: [[1000, -40, 1.15], [-1130, 60, 0.8]] }); return leben(o, { ort: 'vorstadt', autos: 0, raeder: 0, dichte: 0.8, sperre, ...q }); };

// ---------- 4: aus deinem Flur hinaus: er steht im Vorgarten, bis die Sonne aufgeht ----------
const nacht = (plan) => ({ id: 'nacht', ab: plan.an('Und wenn') - 0.08, rein: { art: 'blende', dauer: 0.4 }, bau(R, plan, S) {
  const st = 'nacht', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), cam = new Kamera(52), P = o.punkte, L = welt(o, [[-10, 12, 5, 16]]), li = licht(o, st), li2 = licht(o, 'morgen');
  const held = new Figur(LOOKS.dale, { licht: li }), k = H.gugel(0.25); held.g.position.set(1.9, 0.05, 11.2); o.scene.add(held.g, k); const la = o.licht([1.7, 2.6, 13.2], { farbe: 0xffd9a0, k: 9, weite: 9 });
  const voegel = P.haus;
  return { scene: o.scene, get look() { return o.look; }, cam, zeige(t) {
    const tN = plan.an('Die ganze', 2), u = weich(tN - 0.05, S.bis + 0.1, t); P.haus.tuer(1); o.mische('morgen', u); la.intensity = 9 * (1 - u);
    fliege(cam, [[S.ab, [1.55, 1.95, 22.2], [1.6, 1.7, 12], 56], [plan.an('Vorgarten'), [1.6, 1.95, 19.4], [1.75, 1.65, 11], 52], [tN, [1.65, 1.95, 16.9], [1.85, 1.55, 11], 48], [S.bis, [1.9, 1.9, 15.6], [1.9, 1.6, 9], 47]], t, { wackeln: 0.005 });
    const T = H.beide(held, cam, { hoch: 0.9, halb: 0.3, vor: 0.32 }); k.position.copy(T.p);
    held.zeige({ haltung: 'steht', nach: cam, hand: T.hand, schaut: cam, gesicht: { augen: 'gross', brauen: 'traurig', mund: 'traurig' }, traenen: 0.6, kopfneig: 0.12 * Math.sin((t - S.ab) * 0.9), licht: u > 0.5 ? li2 : li, stoss: 0.04 * Math.sin(t * 2.2) }, cam, t);
    o.fokus = new V(2, 0, 11); o.zeige(t, cam);
  } };
} });

// ---------- 5: hauchduenne Scheiben wehen die Strasse hinunter ----------
function scheibe() { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.09, 6, 22, Math.PI * 0.55), H.mat(0xc9783a, { roughness: 0.8, side: THREE.DoubleSide })); a.scale.z = 0.09; a.userData.oid = H.newId(); a.position.set(-0.1, -0.1, 0); const b = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.018, 6, 22, Math.PI * 0.55), H.mat(0xfff3f0, { side: THREE.DoubleSide })); b.position.copy(a.position); b.scale.z = 0.5; const c = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 6, 14, Math.PI * 0.4), H.mat(0x5a2c14, { side: THREE.DoubleSide })); c.scale.z = 0.25; c.position.copy(a.position); c.rotation.z = 0.15; g.add(a, b, c); return g; }
const duenn = (plan) => ({ id: 'duenn', ab: plan.an('Bald') - 0.06, rein: { art: 'reiss', dauer: 0.3 }, bau(R, plan, S) {
  const st = 'tag', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), li = licht(o, st), cam = new Kamera(50); welt(o, [[-40, 14, -5.6, 16]]);
  const held = new Figur(LOOKS.dale, { licht: li }), T = new H.Bau(o.W); T.kasten('farbe', [0.8, 0.07, 1.6], [0, 0.86, 0], { c: 0xfbfaf6 }); for (const z of [-0.68, 0.68]) for (const x of [-0.3, 0.3]) T.kasten('farbe', [0.07, 0.86, 0.07], [x, 0.43, z], { c: 0xd8b070 }); T.kasten('farbe', [0.82, 0.3, 1.64], [0, 0.76, 0], { c: 0xff7fb0 }); const tisch = T.fertig(); tisch.position.set(2.6, 0.02, 2.0);
  const sch = H.tafel(1.4, 0.26, [['GANZ VIEL KUCHEN', 1, '#fff']], { grund: '#e2559a', leucht: 0.3 }); sch.rotation.y = -Math.PI / 2; sch.rotation.y = Math.PI / 2; sch.position.set(3.03, 0.76 + 0.02, 2.0); 
  const k = H.gugel(0.32); k.position.set(2.55, 0.92, 1.75); held.g.position.set(1.7, 0, 2.2); o.scene.add(held.g, tisch, sch, k);
  const N = 15, D = Array.from({ length: N }, (_, i) => { const g = scheibe(); o.scene.add(g); return { g, t0: S.ab - 1.1 + i * 0.24, a: (i * 0.618) % 1 }; });
  const J = [['nachbar2', -3.2, 0.6], ['nachbar4', -5.6, 3.2], ['nachbar1', -8.4, -0.4]].map(([l, x, z], i) => { const f = new Figur(LOOKS[l], { licht: li }); o.scene.add(f.g); return { f, x, z, i }; });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[S.ab, [8.3, 1.75, 1.0], [-4, 1.5, 3.3], 48], [plan.an('dünn'), [7.8, 1.9, 0.6], [-4, 1.55, 3.2], 50], [plan.an('Wind'), [5.0, 2.9, -1.0], [-9, 1.7, 2.2], 52], [S.bis, [3.4, 4.2, -2.0], [-14, 2.1, 1.8], 55]], t, { wackeln: 0.006 });
    const takt = (t * 4.2) % 1, sag = 0.5 + 0.5 * Math.sin(t * 26);
    held.zeige({ haltung: 'steht', nach: [6, 1.3, 1.6], hand: { r: { ziel: new V(2.7, 1.34 + 0.07 * sag, 1.36), vor: true, form: 'faust' }, l: { ziel: new V(2.7, 1.16, 2.08), vor: true, form: 'offen' } }, haelt: { r: (c, z) => { c.lineJoin = 'round'; c.lineWidth = z.w * 0.9; c.strokeStyle = '#1c1320'; c.fillStyle = '#e9eef6'; c.beginPath(); c.moveTo(-2, -2); c.lineTo(-30, -3); c.quadraticCurveTo(-34, 2, -28, 3); c.lineTo(-2, 3); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#7a4320'; c.beginPath(); c.roundRect(-3, -3.4, 12, 7, 3); c.fill(); c.stroke(); } }, gesicht: { augen: 'gekniffen', brauen: 'frech', mund: 'grinsen' }, neigung: 0.08 }, cam, t);
    D.forEach(({ g, t0, a }, i) => { const s = t - t0; g.visible = s > 0; const w = Math.max(0, s), x = 2.5 - 2.4 * w - 0.7 * w * w, y = 1.2 + 0.9 * w - 0.12 * w * w + 0.25 * Math.sin(w * 4 + a * 6), z = 1.35 - (0.25 + a * 1.9) * klemm(w * 1.3) + 0.2 * Math.sin(w * 3 + a * 9); g.position.set(x, y, z); g.rotation.set(0.5 * Math.sin(w * 5 + a * 5), Math.PI / 2 + 1.0 * Math.sin(w * 3.1 + a * 7), w * 3 * (a - 0.5)); g.scale.setScalar(0.9 + 0.3 * a); });
    J.forEach(({ f, x, z, i }) => { const w = t - S.ab, X = x - 2.4 * w; f.g.position.set(X, 0, z); const hoch = 0.18 * Math.abs(Math.sin(t * 5 + i)); f.zeige({ haltung: 'rennt', nach: Math.PI, laufphase: (2.4 * w) / 1.9 + i * 0.3, arme: { l: 'haelthoch', r: 'haelthoch' }, haelt: null, gesicht: 'panik', versatz: [0, hoch] }, cam, t); });
    o.fokus = new V(1, 0, 2); o.zeige(t, cam);
  } };
} });

// ---------- 6: vier Nachbarn tragen ihn im Sessel zum Briefkasten ----------
const sessel = (plan) => ({ id: 'sessel', ab: plan.an('Für einen') - 0.06, rein: { art: 'reiss', dauer: 0.3 }, bau(R, plan, S) {
  const st = 'nachmittag', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), li = licht(o, st), cam = new Kamera(50), P = o.punkte; welt(o, [[-40, 40, -5.6, 5.6], [-36, 16, 5.6, 16]]);
  const reich = variante(LOOKS.daleBrille, { hut: { art: 'zylinder', farbe: '#2a2140' }, goldkette: true }), held = new Figur(reich, { licht: li, groesse: 0.92 }), stuhl = H.saenfte(o.W); o.scene.add(held.g, stuhl);
  const T = [['nachbar2', 1.6, -0.62], ['nachbar4', 1.6, 0.62], ['nachbar5', -1.6, -0.62], ['nachbar8', -1.6, 0.62]].map(([l, dx, dz]) => { const f = new Figur(LOOKS[l], { licht: li }); o.scene.add(f.g); return { f, dx, dz }; });
  const kr = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 1), H.mat(0xb4682a)); kr.userData.oid = H.newId(); o.scene.add(kr); const g1 = effekt.glanz({ ort: () => kr.position.toArray(), t0: plan.an('Krümel') - 0.05, dauer: 0.9, groesse: 0.5 }); o.scene.add(g1.g);
  const K = P.briefkaesten[4].gruppe.position, v = 1.15, xE = K.x - 1.0, x = (t) => xE - v * (S.bis - 0.1 - Math.min(t, S.bis - 0.1));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const X = x(t), ph = X / 0.96, wipp = 0.035 * Math.sin(ph * 12.566), Z = 2.0, y0 = 0.68 + wipp;
    fliege(cam, [[S.ab, [X + 3.6, 2.1, Z - 5.4], [X - 0.6, 1.75, Z + 0.6], 48], [plan.an('tragen'), [X + 4.0, 2.4, Z - 5.9], [X - 0.8, 1.6, Z + 0.6], 50], [plan.an('Sessel') + 0.2, [X + 4.8, 3.2, Z - 6.2], [X - 1.4, 1.35, Z + 1.0], 52], [S.bis, [X + 6.0, 4.9, Z - 6.6], [X - 3.0, 1.1, Z + 2.8], 56]], t, { wackeln: 0.006 });
    stuhl.position.set(X, y0, Z); stuhl.rotation.z = 0.02 * Math.sin(ph * 6.283);
    T.forEach(({ f, dx, dz }, i) => { f.g.position.set(X + dx, 0, Z + dz * 1.55); const g = new V(X + dx, y0 + 0.2, Z + dz); f.zeige({ haltung: 'geht', nach: 0, laufphase: ph + (i % 2) * 0.5, hand: { l: { ziel: g.clone().add(new V(-0.1, 0, 0)), form: 'faust' }, r: { ziel: g.clone().add(new V(0.1, 0, 0)), form: 'faust' } }, gesicht: i % 2 ? 'schmerz' : 'muede', schweiss: 0.8 }, cam, t); });
    held.g.position.set(X + 0.12, y0 + 0.05, Z); const nah = weich(plan.an('Krümel') - 0.15, plan.an('Krümel') + 0.2, t);
    held.zeige({ haltung: 'sitzt', sitzhoehe: 0.45, nach: [X + 6, 1.4, Z - 3], arme: { l: 'aufbauch' }, hand: { r: { ziel: [0.5 + 0.12 * nah, 1.15 + 0.6 * nah], form: 'finger', vor: true, zeig: -1.57 } }, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, schaut: kr, gurt: null }, cam, t);
    const h = held.hand('r'), her = new V().subVectors(cam.position, h).normalize(); kr.position.copy(h).addScaledVector(her, 0.06); kr.position.y += 0.13; kr.rotation.y = t; g1.zeige(t, cam);
    o.fokus = new V(X, 0, Z); o.zeige(t, cam);
  } };
} });

// ---------- 7: der Streifenwagen haelt, die Frage, das volle Maul, das gewaschene Auto. Eine Fahrt ----------
const polizei = (plan) => ({ id: 'polizei', ab: plan.an('Da hält') - 0.06, bau(R, plan, S) {
  const st = 'nachmittag', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), li = licht(o, st), cam = new Kamera(50); const L = welt(o, [[-40, 14, -5.6, 16]]);
  const held = new Figur(LOOKS.dale, { licht: li }), cop = new Figur(LOOKS.polizist, { licht: li }), pw = new Fahrzeug('polizei', { schild: 'POL 1', glasFront: 0.35, glasSeite: 0.4 }), auto = new Fahrzeug('sport', { farbe: 0x2fd07a, schild: 'DANKE', schleife: true }), k = H.gugel(0.25), stueck = scheibe(), eimer = requisite('blumentopf', {}); 
  const tH = plan.an('Da hält') + 0.6, xw = (t) => { const T = tH - S.ab, u = klemm((t - S.ab) / T); return -5.8 - 3.0 * (1 - u) ** 2; };
  auto.g.position.set(5.6, 0, 2.2); auto.g.rotation.y = 0; o.scene.add(held.g, cop.g, pw.g, auto.g, k);
  // Eimer mit Schaum
  const E = new H.Bau(o.W); E.rohr('farbe', 0.17, 0.13, 0.3, [0, 0.15, 0], { c: 0x2f8fe0, n: 24 }); for (let i = 0; i < 7; i++) E.geo('farbe', new THREE.SphereGeometry(0.075, 12, 8), { p: [0.09 * Math.cos(i * 0.9), 0.32, 0.09 * Math.sin(i * 0.9)], c: 0xffffff }); const eim = E.fertig(); eim.position.set(4.5, 0, 0.3); o.scene.add(eim);
  const Z = H.rng(6), schaum = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + Z() * 0.07, 12, 8), H.mat(0xffffff, { roughness: 0.25 })); const x = 4.0 + Z() * 3.1; m.position.set(x, 0.55 + Z() * 0.35, 2.2 - 1.0 - Z() * 0.02); m.userData.u = Z(); o.scene.add(m); return m; });
  const blasen = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + Z() * 0.06, 16, 12), new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.2 })); m.userData = { a: Z(), b: Z(), c: Z(), kind: 'noink' }; o.scene.add(m); return m; });
  const t1 = plan.an('Sie haben'), t2 = plan.an('Es war'), tA = plan.an('Aber'), tM = plan.an('und der Polizist'), tJ = plan.an('Jetzt'), xC = -1.7, zC = 0.9, xH = -0.1, zH = 1.0;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const b = bewegung(xw, t), X = xw(t); pw.g.position.set(X, 0, 2.2); pw.zeige({ strecke: X, nick: t < tH ? b.nick * 0.6 : -0.03 * Math.exp(-(t - tH) * 5), bremslicht: t < tH + 0.4 ? 1 : 0, blaulicht: true, licht: 1, tuerFL: weich(tH - 0.05, tH + 0.2, t) }, t); auto.zeige({ schmutz: 0.0 }, t);
    fliege(cam, [[S.ab, [4.4, 1.6, -3.4], [-9, 1.7, 1.8], 50], [t1, [3.3, 1.65, -4.1], [-1.7, 1.55, 1.1], 53], [t2, [0.6, 1.65, -5.0], [-1.0, 1.45, 1.4], 47], [tA, [-0.4, 1.7, -5.1], [-0.8, 1.45, 1.6], 47], [tM + 0.7, [-2.2, 1.75, -4.8], [-0.95, 1.4, 1.6], 47], [tJ + 0.1, [-1.9, 2.0, -3.6], [5.2, 1.3, 1.9], 50], [S.bis, [-0.4, 2.7, -4.4], [8.2, 1.4, 1.9], 53]], t, { wackeln: 0.006 });
    // Polizist: steht am Wagen, bekommt den Kuchen, isst, geht zum Auto und waescht es
    const raus = t > tH + 0.12, kommt = klemm((t - tH - 0.3) / (t1 + 0.5 - tH - 0.3)), gib = weich(tA - 0.15, tA + 0.35, t), geht = weich(tJ - 0.75, tJ + 0.35, t), xc = xC + (3.75 - xC) * geht, zc = zC + (0.35 - zC) * geht; cop.g.position.set(xc - 3.7 * (1 - kommt), -0.35 * (1 - weich(tH + 0.12, tH + 0.35, t)), zc); cop.g.visible = raus;
    held.g.position.set(xH, 0, zH);
    const T = H.beide(held, cam, { hoch: 0.95, halb: 0.3 }), M = H.beide(cop, cam, { hoch: 1.02, halb: 0.3 }); k.visible = t < tJ - 0.75; const U = H.uebergabe(T, M, cam, gib, 0.3); k.position.copy(U.p);
    const wisch = [0.55 * Math.cos(t * 7), 0.16 * Math.sin(t * 7)], kaut = t > tM - 0.2;
    if (raus) cop.zeige(kommt < 1 ? { haltung: 'geht', nach: 0, laufphase: (xc - 3.7 * (1 - kommt)) / 0.96, gesicht: 'streng', sprechen: redet(plan, t, t1, plan.ende('Kuchen', 4)) } : geht > 0.02 && geht < 0.98 ? { haltung: 'geht', nach: 0, laufphase: xc / 0.96, gesicht: 'freude' } : geht >= 0.98 ? { haltung: 'steht', nach: -0.15, neigung: 0.12, hand: { r: { ziel: new V(4.75 + wisch[0] * 0.7, 0.78 + wisch[1], 1.12), vor: true, form: 'offen' }, l: 'x' === 0 ? null : [-0.3, 0.85] }, haelt: { r: 'lappen' }, gesicht: 'freude', schweiss: 0.4 } : { haltung: U.nehmer ? 'steht' : 'inhueften', nach: held.g, ...(U.nehmer ? { hand: U.nehmer } : {}), gesicht: kaut ? { augen: 'strahlend', brauen: 'hoch', mund: 'laecheln' } : gib > 0.5 ? 'staunt' : 'streng', sprechen: t < t2 ? redet(plan, t, t1, plan.ende('Kuchen', 4)) : kaut ? 0.35 + 0.35 * Math.sin(t * 22) : 0, neigung: kaut && t < tM + 0.35 ? 0.3 * Math.sin(Math.PI * klemm((t - tM + 0.2) / 0.55)) : 0, vorne: kaut ? H.kruemelmund : undefined }, cam, t);
    held.zeige({ haltung: 'steht', nach: t < tJ - 0.6 ? cop.g : auto.g, ...(U.geber ? { hand: U.geber } : geht > 0.3 ? { haltung: 'verschraenkt' } : { arme: 'schultert' }), gesicht: t > tJ - 0.5 ? 'dreist' : 'unschuld', sprechen: redet(plan, t, t2, plan.ende('Stück', 2)) }, cam, t);
    schaum.forEach((m) => { m.visible = t > tJ + 0.1 + m.userData.u * 0.9; }); eim.visible = true;
    blasen.forEach((m) => { const { a, b: bb, c } = m.userData, s = ((t - tJ) * (0.5 + 0.3 * a) + bb) % 1.6; m.visible = t > tJ + 0.25; m.position.set(4.2 + c * 2.4 + 0.12 * Math.sin(t * 3 + a * 9), 0.8 + 1.3 * s, 0.9 - 0.5 * a); });
    o.fokus = new V(1, 0, 1); o.zeige(t, cam);
  } };
} });
export const teil2 = (plan) => [nacht(plan), duenn(plan), sessel(plan), polizei(plan)];
