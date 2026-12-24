// Einstellungen 4-6: Tonnen, Zwerge, Zaun; die ruhige Woche; Garage mit Orgelpfeifen
import { Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { effekt } from './effekte.js';
import { requisite } from './requisiten.js';
import * as H from './schwelle_hilfe.js';
import { LOOKS, BRILLE, VERKAEUFER, Figur, V, THREE, an, weich, klemm, feder, limo, licht } from './schwelle_hilfe.js';
import { IchHaende as Hand } from './figur.js';

// ---------- 4: Parallelfahrt, drei Schlaege ----------
const beute = (plan) => ({ id: 'beute', ab: plan.an('The week') - 0.04, rein: { art: 'blende', dauer: 0.24 }, bau(R, plan, S) {
  const st = 'sonnenuntergang', o = vorstadt(R, { stimmung: st, kreuzung: false, zaun: false }), P = o.punkte, cam = new Kamera(46), li = licht(o, st), t1 = plan.an('trash') - 0.02, t2 = plan.an('gnomes') - 0.04, t3 = plan.an('fence') - 0.42, v = 15;
  const L = limo(o, H.variante(VERKAEUFER, { gesicht: { mund: 'grinsen' } }), li, { kasten: true }), xW = (t) => -26 + v * (t - S.ab), zW = -2.3; L.a.licht && 0;
  P.briefkaesten.forEach((k, i) => { if (i % 2) { k.zeige(false); k.pfosten.visible = false; } }); P.tonnen.forEach((k, i) => i % 2 && k.zeige(false)); P.zwerge?.forEach((k) => k.zeige(false));
  // Dachschild: klappt nach jedem Schlag hoch und wechselt
  const dach = new THREE.Group(), brett = [['TRASH', 'CANS'], ['GARDEN', 'GNOMES'], ['FENCE', '(PER MILE)']].map((z) => { const g = new THREE.Group(); for (const s of [0, Math.PI]) { const m = H.malflaeche(1.5, 0.78, (c, w, h) => { c.fillStyle = '#fff4d6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d3202c'; c.lineWidth = h * 0.05; c.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9); H.schreibe(c, z[0], w / 2, h * 0.32, h * 0.4, { f: '#d3202c', max: w * 0.84 }); H.schreibe(c, z[1], w / 2, h * 0.71, h * 0.36, { max: w * 0.84 }); }, { px: 420, leucht: 0.45 }); m.userData.male(1); m.position.set(0, 0.42, s ? -0.025 : 0.025); m.rotation.y = s; g.add(m); } g.add(H.mesh(new THREE.BoxGeometry(1.54, 0.82, 0.04), H.mat(0x8a4a24), { p: [0, 0.42, 0] })); dach.add(g); return g; }); L.a.k.add(dach); dach.position.set(-0.35, 1.44, 0);
  // Tonnen am Rand der -z-Seite, Zwerge auf dem Gehweg, Zaun
  const T = [0, 1, 2, 3, 4].map((i) => { const g = H.THREE && new THREE.Group(), k = requisite('muelltonne', { farbe: [0x3f7a4a, 0x2c5fa8, 0x8a8f9a, 0x3f7a4a, 0x2c5fa8][i] }) ; g.add(k); o.scene.add(g); g.userData.x = xW(t1) + 2.6 + i * 1.15; return g; });
  const Z = [0, 1, 2, 3, 4, 5].map((i) => { const g = H.zwerg(o.W, [0xd8322a, 0x2f8a4a, 0xf2c230][i % 3], [0x2f6fb0, 0xd8322a, 0x7a3fa0][i % 3]); g.scale.setScalar(1.7); o.scene.add(g); g.userData.x = xW(t2) + 2.2 + i * 0.95; return g; });
  const klebt = requisite('gartenzwerg', { gesicht: 'schreck' }); klebt.scale.setScalar(1.15); L.a.k.add(klebt);
  const funken = effekt.splitter({ ort: [xW(t2) + 4, 0.6, -5.2], t0: t2, n: 60 }), staub = effekt.staub({ ort: () => [xW(t1) + 3, 0.2, -4.8], t0: t1, groesse: 1.3 }); o.scene.add(funken.g, staub.g);
  // langer Lattenzaun in Fahrtrichtung, geht auf wie ein Reissverschluss
  const nZ = 170, latte = new THREE.BoxGeometry(0.09, 0.95, 0.022).translate(0, 0.475, 0), I = new THREE.InstancedMesh(latte, H.mat(0xfbf6ec), nZ), dZ = 0.145, xZ = xW(t3) + 1.4; I.castShadow = true; I.frustumCulled = false; I.userData.oid = H.newId(); o.scene.add(I); const riegel = H.mesh(new THREE.BoxGeometry(1, 0.07, 0.03).translate(0.5, 0, 0), H.mat(0xefe8dc)), riegel2 = riegel.clone(); o.scene.add(riegel, riegel2);
  const schwarz = H.vorhang(0x07060c), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), p = new V(), g1 = new V(1, 1, 1);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xW(t), k = weich(t3 - 0.25, t3 + 0.35, t);
    L.g.position.set(x, 0, zW + 0.1 * Math.sin(t * 3)); L.a.zeige({ strecke: x, nick: 0.02 + 0.04 * H.stoss(t, t1, 0.3) + 0.03 * H.stoss(t, t2, 0.3), roll: 0.04 * Math.sin(t * 4), federn: 0.01 * Math.sin(t * 50), licht: 0.6 }, t);
    // erst parallel auf der Fahrerseite, dann schwenkt die Kamera nach vorn und schaut zurueck
    cam.stelle([[0, [x + 1.1 + 5.4 * k, 1.35 + 0.25 * k, -8.9 + 3.0 * k + 1.0 * Math.sin(Math.PI * k) * -0.6], [x + 0.25 - 1.0 * k, 1.18 - 0.1 * k, zW - 0.5 - 0.6 * k], 45 + 3 * k]], 0, { rollen: 0.02 * Math.sin(t * 5) }); cam.position.y += 0.03 * Math.sin(t * 23) * (0.5 + H.stoss(t, t1, 0.4) + H.stoss(t, t2, 0.4)); cam.updateMatrixWorld();
    L.f.zeige({ gesicht: t > t1 && t < t1 + 0.5 ? 'frech' : 'dreist', lenk: 0.25 * Math.sin(t * 6), schaut: cam }, cam, t);
    const zahl = t < t1 ? -1 : t < t2 ? 0 : t < t3 + 0.3 ? 1 : 2, tz = [t1, t2, t3 + 0.3]; brett.forEach((g, i) => { g.visible = i === zahl; const a = feder(an(tz[i] + 0.06, tz[i] + 0.5, t)); g.rotation.x = 0; g.rotation.z = -1.5 * (1 - a); g.scale.setScalar(0.3 + 0.7 * a); });
    T.forEach((g, i) => { const s = t - t1 - (g.userData.x - xW(t1) - 2.6) / v, a = (i * 0.618) % 1; if (s <= 0) { g.position.set(g.userData.x, 0.05, -4.75); g.rotation.set(0, i, 0); } else { g.position.set(g.userData.x + v * (0.75 + 0.25 * a) * s, Math.max(0.3, 0.3 + (3.2 + 2 * a) * s - 4.9 * s * s), -4.75 - (0.9 + 1.2 * a) * s); g.rotation.set(s * 3, i, -s * (8 + 5 * a)); } });
    Z.forEach((g, i) => { const s = t - t2 - (g.userData.x - xW(t2) - 2.2) / v, a = (i * 0.618) % 1; g.visible = i !== 2 || s < 0; if (s <= 0) { g.position.set(g.userData.x, 0.05, -4.9 - 0.25 * (i % 2)); g.rotation.set(0, Math.PI, 0); } else { g.position.set(g.userData.x + v * (0.8 + 0.25 * a) * s, 0.4 + (4 + 2.4 * a) * s - 4.9 * s * s, -4.9 - (0.6 + 1.3 * a) * s); g.rotation.set(s * 9, Math.PI + s * 7, s * 5 * (a - 0.4)); } });
    const sk = t - t2 - 0.12, kl = weich(0, 0.06, sk); klebt.visible = sk > 0; klebt.position.set(-0.62, 0.86 + 0.1 * (1 - kl), -0.98 - 0.4 * (1 - kl)); klebt.rotation.set(0.12, Math.PI, 0.25 + 0.05 * Math.sin(t * 30)); klebt.scale.set(1.05, 1.05, 0.55);
    // Zaun: Welle laeuft mit dem Wagen mit
    const front = x + 2.2; for (let i = 0; i < nZ; i++) { const xi = xZ + i * dZ, s = t < t3 ? -1 : (front - xi) / v, a = (i * 0.618034) % 1, zz = -4.75; if (s <= 0) { p.set(xi, 0.05, zz); E.set(0, 0, 0); } else { p.set(xi + v * (0.55 + 0.3 * a) * s, Math.max(0.05, 0.05 + (3.6 + 2.6 * a) * s - 4.9 * s * s), zz - (0.7 + 2.4 * ((a * 7) % 1)) * s); E.set(s * (5 + 7 * a), s * 4 * (a - 0.5), s * (9 - 8 * a)); } M.compose(p, Q.setFromEuler(E), g1); I.setMatrixAt(i, M); } I.instanceMatrix.needsUpdate = true; const xe = xZ + nZ * dZ, xs = Math.min(xe, Math.max(xZ, t < t3 ? xZ : front)); for (const [m, y] of [[riegel, 0.3], [riegel2, 0.78]]) { m.position.set(xs, y, -4.72); m.scale.x = Math.max(0.01, xe - xs); }
    funken.zeige(t, cam); staub.zeige(t, cam); schwarz.zeige(weich(S.bis - 0.1, S.bis - 0.03, t), cam);
    o.fokus = new V(x + 0.5, 0, -4); o.zeige(t, cam);
  } };
} });


// ---------- 5: Haustuer von innen, die ruhige Woche ----------
const landkarte = () => { const m = H.malflaeche(1.5, 1.0, (c, w, h) => { const R = H.rng(5); c.fillStyle = '#f3ead0'; c.fillRect(0, 0, w, h); c.fillStyle = '#bfe0b0'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(R() * w, R() * h, w * 0.14, h * 0.13, R(), 0, 7); c.fill(); } c.lineWidth = 7; for (let i = 0; i < 16; i++) { c.strokeStyle = ['#d8443a', '#3f7fd0', '#8a8494', '#e8a63a'][i % 4]; c.beginPath(); c.moveTo(R() * w, i % 2 ? 0 : h); c.bezierCurveTo(R() * w, R() * h, R() * w, R() * h, i % 3 ? w : R() * w, R() * h); c.stroke(); } c.strokeStyle = 'rgba(60,50,70,.35)'; c.lineWidth = 4; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo((i * w) / 5, 0); c.lineTo((i * w) / 5, h); c.stroke(); } c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); c.strokeStyle = '#181420'; c.lineWidth = 9; c.strokeRect(0, 0, w, h); H.schreibe(c, 'MAP', w * 0.5, h * 0.27, h * 0.36); c.fillStyle = '#e02a2a'; c.beginPath(); c.arc(w * 0.72, h * 0.72, h * 0.09, 0, 7); c.fill(); H.schreibe(c, '?', w * 0.72, h * 0.725, h * 0.13, { f: '#fff' }); }, { px: 420, doppel: true, leucht: 0.55 }); m.userData.male(1); return m; };
const ruhe = (plan) => ({ id: 'ruhe', ab: plan.an('Soon') - 0.05, bau(R, plan, S) {
  const st = 'nacht', o = vorstadt(R, { stimmung: st, kreuzung: false, zaun: false }), P = o.punkte, H1 = P.haeuser[4], cam = new Kamera(56), li = licht(o, st, { ton: '#f2e2e6', rand: '#ffb860' }), tN = plan.an('and if') + 0.02, tG = plan.an('he gets') - 0.05, tA = plan.an('All night') - 0.02;
  const dale = new Figur(VERKAEUFER, { licht: li }), ich = new Hand({ licht: li, dick: 0.075 }); o.scene.add(dale.g, ich.g);
  const karte = H.malflaeche(0.74, 0.5, (c, w, h) => { c.fillStyle = '#fff6dc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f6a3a'; c.lineWidth = h * 0.035; c.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h * 0.88); H.schreibe(c, 'QUIET WEEK', w / 2, h * 0.27, h * 0.23, { max: w * 0.8 }); H.schreibe(c, '$50', w / 2, h * 0.66, h * 0.5, { f: '#1f8a45' }); }, { leucht: 0.6 }); karte.userData.male(1); o.scene.add(karte);
  const L = limo(o, VERKAEUFER, li, { kasten: true }), plan3 = landkarte(); o.scene.add(plan3); plan3.scale.setScalar(0.74); const raus = new Figur(VERKAEUFER, { licht: li, schatten: false, bodenschatten: false }); o.scene.add(raus.g);
  const mond = new THREE.Mesh(new THREE.CircleGeometry(5.5, 48), new THREE.MeshBasicMaterial({ color: 0xfff3cf, fog: false })); mond.userData.oid = H.newId(); o.scene.add(mond);
  const schein = new H.Zeichnung({ was: 'geldschein' }, { licht: li }); o.scene.add(schein.g); const fort = plan.ende('night') + 0.02;
  // Vorbeifahrten: [Beginn, Richtung]; z = Bahn ueber Gehweg und Rasen
  const F = [[tG, -1, 0.72], [tG + 0.72, 1, tA - tG - 0.74], [tA - 0.08, -1, 0.7, 1]], lauf = (t, [a, r, d, halt]) => { const q = Math.min(halt ? 0 : 1, 2 * klemm((t - a) / d) - 1); return 1.95 + r * (6.4 * q * q * q + 0.75 * q); }, staub = F.map((fa) => { const [a, r] = fa, e = effekt.reifenqualm({ quelle: (t) => [lauf(t, fa) - r * 1.6, 0.15, 10.6], t0: a + 0.05, t1: a + 0.62, licht: 0.5 }); o.scene.add(e.g); return e; });
  const lampe = o.licht([1.55, 2.6, 17.2], { k: 9, weite: 8, farbe: 0xffc27a });
  const flur = o.licht([1.1, 2.0, 21.2], { k: 7, weite: 6, farbe: 0xffc27a });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const auf = weich(S.ab, S.ab + 0.32, t), hoch = weich(fort, S.bis, t);
    let i = 0; F.forEach(([a], j) => { if (t >= a) i = j; }); const [a, r, d] = F[i], x = lauf(t, F[i]), wumm = Math.exp(-(((t - a - 0.1) * 9) ** 2));
    cam.stelle([[S.ab, [1.55, 1.75, 21.3], [1.55, 1.66, 12], 50], [S.ab + 0.5, [1.55, 1.62, 20.6], [1.55, 0.95, 12], 48], [tN + 0.45, [1.55, 1.6, 20.25], [1.55, 0.95, 12], 48], [tG + 0.12, [1.55, 1.3, 15.4], [1.55, 1.5, 9], 52], [fort, [1.55, 1.28, 14.9], [1.55, 1.52, 9], 51], [S.bis, [1.65, 1.35, 14.8], [2.1, 6.2, 9], 51, 'rein']], t, { wackeln: 0.005, schlag: 0.3 * wumm * (t > tG ? 1 : 0) });
    H1.tuer(auf);
    const wink = [0, 0.33, 0.66, 1][Math.min(3, (t > tG ? 1 : 0) + (t > F[1][0] ? 1 : 0) + (t > tA ? 1 : 0))]; mond.position.set(-20 + 34 * (wink + 0.03 * (t - tG)), 40 + 9 * Math.sin(Math.PI * (0.15 + 0.7 * wink)), -110); mond.lookAt(cam.position);
    // Dale mit Karte
    const zeig = feder(an(S.ab + 0.2, S.ab + 0.6, t)), zuck = weich(tN + 0.42, tN + 0.54, t), geh = Math.max(0, t - (tN + 0.68)), gx = 1.6 + 22 * geh * geh; dale.g.position.set(gx, 0.34, 17.4);
    dale.zeige({ haltung: geh > 0 ? 'geht' : zuck > 0.3 ? 'schultert' : 'haelt', richtung: geh > 0.05 ? 0.9 : 0, laufphase: (gx - 1.6) / 0.96, sichtbar: gx < 7, neigung: geh > 0 ? 0 : 0.1 * (1 - zuck) + 0.02 * Math.sin(t * 5), gesicht: zuck > 0.3 ? { augen: 'halb', brauen: 'hoch', mund: 'schief' } : { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, hand: geh > 0 || zuck > 0.3 ? undefined : { r: [0.3, 0.98 + 0.1 * zeig], l: [-0.32, 0.96 + 0.1 * zeig] }, sprechen: t < tN + 0.3 ? Math.max(0, Math.sin(t * 21)) * 0.5 : 0 }, cam, t);
    karte.visible = gx < 7; const kp = dale.punkt(0, 1.0); karte.position.set(kp.x, 0.34 + 0.86 + 0.06 * zeig - 0.1 * zuck, 17.72); karte.rotation.set(0, 0, 0.05 * Math.sin(t * 4) - 0.08); if (geh > 0) karte.position.x = gx + 0.05; karte.scale.setScalar(0.3 + 0.7 * zeig); 
    // Vorbeifahrt
    // verfahren: vorwaerts vorbei, rueckwaerts zurueck, wieder vor; Dale haengt mit der Karte aus dem Fenster
    L.g.visible = t > tG; L.g.position.set(x, 0.05, 10.6); L.g.rotation.y = Math.PI - 0.03; L.a.zeige({ strecke: -x, nick: r > 0 ? -0.03 : 0.03, roll: 0.02 * Math.sin(t * 9), licht: 1, brems: Math.abs(x - 1.95) < 1 ? 1 : 0 }, t); staub.forEach((e) => e.zeige(t, cam));
    { L.g.updateMatrixWorld(true); const w = new V(0.05, 0.98, -0.98).applyMatrix4(L.a.k.matrixWorld), da = t > tG, k3 = t > fort - 0.1 ? 1 : 0, such = Math.sin((t - tG) * 13); raus.g.position.set(w.x, w.y - 0.86, w.z); L.f.zeige({ sichtbar: false }, cam, t);
      raus.zeige({ sichtbar: da, haltung: 'steht', richtung: k3 ? 0 : 0.35 * such, neigung: 0.05 * Math.sin(t * 8), kopfneig: i === 1 ? -0.22 : 0.08, gesicht: k3 ? { augen: 'dollar', brauen: 'hoch', mund: 'grinsen' } : [{ augen: 'gross', brauen: 'skeptisch', mund: 'o' }, { augen: 'halb', brauen: 'traurig', mund: 'wellig' }, { augen: 'gross', brauen: 'hoch', mund: 'schief' }][i], blick: k3 ? undefined : [0, 0.7], hand: { l: [-0.5, 0.74], r: k3 ? [0.62, 1.55] : [0.5, 0.74] }, wind: r * 0.6, vorne: (c) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillRect(-9, -2.3, 18, 9); c.restore(); } }, cam, t);
      const m = raus.punkt(0, 0.72); plan3.visible = da; plan3.position.set(m.x, m.y, m.z + 0.12); plan3.rotation.set(-0.05, 0.05 * such, (i === 1 ? Math.PI : 0) + 0.05 * Math.sin(t * 17)); }
    // unsere Hand: erst Zeigefinger, dann der Fuenfziger
    const f1 = weich(tN - 0.1, tN + 0.06, t) * (1 - weich(tN + 0.5, tN + 0.68, t)), f2 = weich(tA - 0.05, tA + 0.16, t), zit = 0.018 * Math.sin(t * 61) + 0.012 * Math.sin(t * 47);
    ich.zeige(f1 > 0.01 ? { r: { ziel: [0.5 + 0.13 * Math.sin((t - tN) * 21), -1.15 + 1.0 * f1], form: 'finger', zeig: 1.57 + 0.35 * Math.sin((t - tN) * 21), von: [0.9, -1.5] } } : f2 > 0.01 ? { r: { ziel: [-0.36 + zit, -1.25 + 0.88 * f2 - 0.9 * weich(fort + 0.1, S.bis, t) + zit], ...(t < fort ? { haelt: { was: 'geldschein', text: '50', gross: 1.15 } } : { form: 'offen' }), von: [0.3, -1.7] } } : {}, cam, t);
    const s = Math.max(0, t - fort), q = H.vorKamera(cam, -0.34 + 0.9 * s + 0.12 * Math.sin(s * 14), -0.12 + 1.0 * s, 1.1 + 2.5 * s); schein.g.position.copy(q); schein.zeige({ sichtbar: t >= fort, dreh: 0.4 * Math.sin(s * 17) + s * 2, gross: 0.9 }, cam, t);
    o.fokus = new V(1.5, 0, 12); o.zeige(t, cam);
  } };
} });

// ---------- 6: Garage, Orgelpfeifen, Preistafel ----------
const garage = (plan) => ({ id: 'garage', ab: plan.an('Business') - 0.05, bau(R, plan, S) {
  const st = 'nacht', o = vorstadt(R, { stimmung: st, kreuzung: false, zaun: false }), P = o.punkte, H1 = P.haeuser[4], cam = new Kamera(48), li = licht(o, st, { ton: '#f4e4e2', rand: '#ffb860' }), tM = plan.an('muffler'), tO = plan.an('off') - 0.03, G = [plan.an('charges'), plan.an('more'), plan.an('quiet', 3)].map((x) => x - 0.03);
  const L = limo(o, null, li, { orgel: true }), XG = -3.4; L.g.position.set(XG + 0.35, 0.05, 12.4); L.g.rotation.y = -Math.PI / 2;
  const berg = effekt.geldberg({ ort: [XG - 1.2, 0.05, 16.2], rx: 1.9, rz: 1.5, h: 1.9, dichte: 0.8 }), regen = effekt.scheine({ ort: [XG - 1.0, 1.8, 14.6], breite: 4, hoehe: 4, tiefe: 3, n: 70, fall: 0.8, groesse: 0.2 }); o.scene.add(berg.g, regen.g); for (const l of [o.strahler([XG, 3.6, 13.4], [XG - 0.4, 0.2, 14.6], { k: 42, winkel: 1.0 }), o.licht([XG - 1.2, 2.2, 10.0], { k: 7, weite: 8 })]) if (l) l.userData.meins = true;
  const dale = new Figur(BRILLE, { licht: li }), topf = new THREE.Group(), alu = H.mat(0xb9c0cc, { roughness: 0.35, metalness: 0.6, envMapIntensity: 1.4 }); topf.add(H.mesh(new THREE.CapsuleGeometry(0.13, 0.42, 6, 20).rotateZ(Math.PI / 2), alu), H.mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 12).rotateZ(Math.PI / 2), alu, { p: [0.48, 0.03, 0] }), H.mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 12).rotateZ(Math.PI / 2), alu, { p: [-0.42, -0.03, 0] })); o.scene.add(dale.g, topf);
  const tafelM = H.malflaeche(1.15, 1.35, (c, w, h, k) => { c.fillStyle = '#21301f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c98a4c'; c.lineWidth = h * 0.05; c.strokeRect(0, 0, w, h); H.schreibe(c, 'QUIET', w / 2, h * 0.2, h * 0.2, { f: '#fff3d0', max: w * 0.8 }); c.fillStyle = '#fff3d0'; c.fillRect(w * 0.09, h * 0.36, w * 0.82, h * 0.5); H.schreibe(c, k, w / 2, h * 0.62, h * 0.4, { f: '#d3202c', max: w * 0.74 }); c.fillStyle = 'rgba(20,20,30,.4)'; c.fillRect(w * 0.09, h * 0.605, w * 0.82, h * 0.012); }, { leucht: 0.12 }), staender = new THREE.Group(), holz = H.mat(0x8a4a24); tafelM.position.set(0, 2.62, -0.03); tafelM.rotation.y = Math.PI; const brett = new THREE.Group(); brett.add(tafelM, H.mesh(new THREE.BoxGeometry(1.2, 1.4, 0.05), holz, { p: [0, 2.62, 0] })); staender.add(brett, H.mesh(new THREE.BoxGeometry(0.09, 2.9, 0.07), holz, { p: [-0.42, 1.45, 0.05] }), H.mesh(new THREE.BoxGeometry(0.09, 2.9, 0.07), holz, { p: [0.42, 1.45, 0.05] })); tafelM.material.color.setScalar(0.5); staender.position.set(XG - 1.12, 0.05, 11.0); staender.rotation.y = -0.1; o.scene.add(staender);
  const flammen = []; L.g.updateMatrixWorld(true); L.orgel.stelle(1); G.forEach((g, j) => L.orgel.P.forEach((k, i) => { const m = L.orgel.muendung(i), e = effekt.flamme({ ort: [m.x, m.y, m.z], richtung: [0, 0.8, -0.6], t0: g + 0.03 * Math.abs(i - 2), t1: g + 0.2 + 0.05 * j, laenge: 0.7 + 0.35 * j, dicke: 0.12 + 0.02 * j, blau: false }); flammen.push(e); o.scene.add(e.g); }));
  const qualm = effekt.rauch({ ort: [XG + 0.35, 1.2, 9.4], t0: G[0], t1: G[2] + 0.4, groesse: 0.8, licht: 0.5 }); o.scene.add(qualm.g);
  const hand = new Hand({ licht: li, dick: 0.075 }); o.scene.add(hand.g); // Nachbarhand mit Geld
  const sch = new H.Zeichnung({ was: 'geldschein' }, { licht: li }); o.scene.add(sch.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const wumm = G.reduce((s, g, j) => s + (t > g ? Math.exp(-(t - g) * 7) * (0.6 + 0.4 * j) : 0), 0), spaet = t > G[2] + 0.1;
    cam.stelle([[S.ab, [XG - 0.6, 1.75, 6.6], [XG - 0.6, 5.6, 14], 52], [S.ab + 0.62, [XG - 0.5, 1.55, 7.0], [XG - 0.45, 1.6, 13], 48], [tM - 0.2, [XG - 0.45, 1.35, 7.5], [XG - 0.4, 1.25, 12], 46], [tO + 0.05, [XG - 0.4, 1.3, 6.9], [XG - 0.35, 1.35, 12], 46], [G[0], [XG - 0.4, 1.35, 5.3], [XG - 0.52, 1.75, 12], 46], [G[1] + 0.1, [XG - 0.42, 1.4, 5.0], [XG - 0.52, 1.9, 12], 46], [S.bis, [XG - 0.45, 1.5, 4.8], [XG - 0.55, 1.95, 12], 47]], t, { schlag: 0.9 * wumm, wackeln: 0.004 });
    H1.tor(1); H1.tuer(0);
    L.a.zeige({ licht: 0.5, brems: wumm > 0.2 ? 1 : 0, nick: -0.03 * wumm, federn: 0.04 * wumm * Math.sin(t * 60) }, t); L.orgel.stelle(an(tO + 0.02, tO + 0.45, t) * (t > tO ? 1 : 0), wumm);
    // Dale: tanzt vor dem Geld, bueckt sich, reisst den Topf heraus, wirft ihn ueber die Schulter
    const bueck = weich(tM - 0.5, tM - 0.2, t) * (1 - weich(tM + 0.12, tM + 0.3, t)), wirf = Math.max(0, t - tO), freu = t > tO + 0.25; dale.g.position.set(XG - 0.72, 0.05, 9.35);
    const zieh = weich(tM - 0.12, tM + 0.16, t), T0 = [XG + 0.1, 0.34, 9.95], T1 = [XG - 0.42, 1.02, 9.1]; topf.position.set(...H.misch3(T0, T1, zieh)); topf.rotation.set(0, 0.2, 0.1 + 0.5 * zieh); if (wirf > 0) { topf.position.set(T1[0] - 1.4 * wirf, T1[1] + 4.6 * wirf - 5.2 * wirf * wirf, T1[2] - 3.4 * wirf); topf.rotation.set(wirf * 6, wirf * 9, wirf * 11); } topf.visible = topf.position.y > -0.3;
    dale.zeige({ haltung: bueck > 0.45 ? 'buecktsich' : freu ? (wumm > 0.25 ? 'jubelt' : 'verschraenkt') : t < tM - 0.5 ? 'inhueften' : 'steht', richtung: bueck > 0.45 ? -0.6 : -0.15, gesicht: { augen: 'halb', brauen: 'frech', mund: bueck > 0.4 ? 'zaehne' : 'grinsen' }, hand: bueck > 0.45 ? { l: topf.position.clone() } : t > tM + 0.1 && wirf < 0.12 ? { l: [-0.35, 1.0 + 6 * wirf] } : undefined, wind: 0.8 * wumm, stoss: 0.5 * wumm, versatz: [0, freu ? 0.05 * wumm : 0] }, cam, t);
    tafelM.userData.male(t < G[0] ? '$50' : t < G[1] ? '$200' : t < G[2] ? '$400' : '$900'); const kl = G.reduce((s, g) => s + H.stoss(t, g, 0.35, 5), 0); brett.scale.set(1 + 0.08 * kl, 1 + 0.04 * kl, 1); brett.position.y = 0.72 * feder(an(G[0] - 0.12, G[0] + 0.4, t)); 
    flammen.forEach((e) => e.zeige(t, cam)); qualm.zeige(t, cam); berg.zeige(t, cam); regen.zeige(t, cam);
    const hs = weich(G[2] + 0.16, G[2] + 0.36, t); hand.zeige(hs > 0.01 ? { l: { ziel: [-1.5 + 0.92 * hs + 0.012 * Math.sin(t * 60), -0.16 + 0.1 * hs], haelt: { was: 'geldbuendel', gross: 0.8 }, von: [-1.6, -0.75] } } : {}, cam, t);
    const sf = klemm((t - S.ab) / 0.95); sch.g.position.set(XG - 0.9 + 0.35 * Math.sin(sf * 9), 4.9 - 3.3 * sf, 9.8 + 3 * sf); sch.zeige({ sichtbar: sf < 1, dreh: 0.5 * Math.sin(sf * 14), gross: 1.4 }, cam, t);
    o.fokus = new V(XG, 0, 11); o.zeige(t, cam); H.strom(o, spaet ? 0 : t > G[2] ? (Math.sin(t * 90) > 0 ? 1 : 0.2) : 1);
  } };
} });

export const teil2 = (plan) => [beute(plan), ruhe(plan), garage(plan)];
