// Einstellungen 17-19: die 90 kommen, der Flug ueber die Briefkaesten, die erste Bodenschwelle
import { Kamera } from './folge.js';
import { vorstadt, verkaufsstand, ampel } from './orte_aussen.js';
import { cockpit } from './orte_innen.js';
import { effekt } from './effekte.js';
import { requisite } from './requisiten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { imWagen } from './helfer.js';
import { huegel, XH } from './schwelle_5.js';
import * as H from './schwelle_hilfe.js';
import { LOOKS, BRILLE, VERKAEUFER, RUHIGER, Figur, V, THREE, an, weich, klemm, feder, limo, licht, stoss } from './schwelle_hilfe.js';

const V90 = 40, flammen = (o, L, t0) => [0, 2, 4].map((i) => { const e = effekt.flamme({ ort: (t) => L.orgel.muendung(i).toArray(), richtung: [-1, 0.5, 0], t0, laenge: 0.9 }); o.scene.add(e.g); return e; });
const weg = (P) => { P.tonnen.forEach((k) => k.zeige(false)); P.zwerge?.forEach((k) => k.zeige(false)); P.briefkaesten.forEach((k) => { k.zeige(false); k.pfosten.visible = false; }); };

// ---------- 17: Bodenkamera hinter dem Huegel ----------
const neunzig = (plan) => ({ id: 'neunzig', ab: plan.an('And here') - 0.06, rein: { art: 'reisshoch', dauer: 0.22 }, bau(R, plan, S) {
  const st = 'nebelabend', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), cam = new Kamera(40), li = licht(o, 'morgen'), HG = huegel(o), L = limo(o, BRILLE, li, { zwerg: true, orgel: true }), z0 = 0.4, tA = S.bis + 0.0; weg(o.punkte); HG.g.position.set(XH, 0, 0);
  const x = (t) => XH - 3.35 + 26 * (t - tA), LK = ['nachbarin', 'nachbar1', 'kuchendame', 'nachbar3', 'nachbar4', 'nachbar6', 'nachbar8', 'nachbar5'], leute = LK.map((n, i) => { const f = new Figur(LOOKS[n], { licht: li }); o.scene.add(f.g); f.g.position.set(XH - 5.6 - Math.floor(i / 2) * 3.1, 0.05, (i % 2 ? -1 : 1) * (4.62 + (i % 3) * 0.25)); return f; });
  // Nebelschwaden, die der Wagen aufreisst
  const nebel = [0, 1, 2, 3, 4].map((i) => { const e = effekt.rauch({ ort: [XH - 19 + i * 1.2, 0.8, -3 + i * 1.6], t0: S.ab - 3, groesse: 2.4, farbe: 0xdfe0ee }); o.scene.add(e.g); return e; });
  const RZ = H.rng(4), kiesel = Array.from({ length: 26 }, () => { const m = H.mesh(new THREE.IcosahedronGeometry(0.01 + 0.014 * RZ(), 0), H.mat(0xc9c4cc)); m.userData.d = [XH - 0.6 + 1.7 * RZ(), -1.8 + 4.2 * RZ(), RZ(), 0.6 + RZ()]; o.scene.add(m); return m; });
  const fl = flammen(o, L, S.ab - 1), linien = effekt.tempolinien({ art: 'bild', staerke: 0.45 }); o.scene.add(linien.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const nah = klemm((x(t) - (XH - 30)) / 27), beb = nah * nah; L.g.position.set(x(t), 0.02, z0); L.a.zeige({ strecke: x(t), licht: 2, nick: 0.02, zittern: 1 }, t); L.orgel.stelle(1, 0.4 + 0.4 * Math.sin(t * 60));
    cam.stelle([[S.ab, [XH + 3.1, 0.24, 0.9], [XH - 6, 1.0, 0.4], 51], [S.bis, [XH + 2.0, 0.2, 0.7], [XH - 6, 1.35, 0.35], 66, 'rein']], t, { wackeln: 0.003 + 0.02 * beb }); cam.position.y += 0.012 * beb * Math.sin(t * 90); cam.updateMatrixWorld();
    HG.stelle(1, 1); L.f.zeige({ gesicht: { augen: 'halb', brauen: 'frech', mund: 'zaehne' }, brille: 'auf', lenk: 0.02 }, cam, t);
    leute.forEach((f, i) => f.zeige({ haltung: 'steht', haelt: { r: 'tasse' }, hand: { r: [0.06, 1.12], l: [-0.1, 1.06] }, gesicht: t > S.ab + 0.35 ? 'schreck' : 'gleichgueltig', versatz: [0.012 * beb * Math.sin(t * 70 + i), 0], richtung: i % 2 ? -0.3 : 0.3 }, cam, t));
    kiesel.forEach((m) => { const [a, z, p, h] = m.userData.d, q = (t * (4.5 + p * 2) + p * 3) % 1; m.position.set(a, 0.02 + beb * h * 0.34 * 4 * q * (1 - q), z); m.rotation.set(t * 9 * p, t * 7, 0); });
    nebel.forEach((e) => e.zeige(t, cam)); fl.forEach((e) => e.zeige(t, cam)); linien.g.visible = t > S.ab + 0.55; linien.zeige(t, cam); o.mische('morgen', 0.62 + 0.38 * an(S.ab, S.bis - 0.1, t)); o.fokus = new V(XH - 4, 0, 0); o.zeige(t, cam);
  } };
} });

// ---------- 18: der Flug ----------
const XK0 = XH + 5.2, DK = 1.75, NK = 8, XS = XH + 25.5, ZS = 4.9;
const flug = (plan) => ({ id: 'flug', ab: plan.an('This time') - 0.2, rein: { art: 'schnitt' }, bau(R, plan, S) {
  const st = 'morgen', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false, sonne: [-6, 17, -8] }), P = o.punkte, cam = new Kamera(44), li = licht(o, st), HG = huegel(o), L = limo(o, BRILLE, li, { zwerg: true, orgel: true }); weg(P); HG.g.position.set(XH, 0, 0);
  const tI = plan.an('stay') + 0.1, tK = plan.an('goes', 3) - 0.1, tB = plan.an('flying', 2) + 0.14, tH = tB + 0.3, tP = tH + 0.18;
  const KA = Array.from({ length: NK }, (_, i) => { const b = H.briefkasten(o.W, { c: [0xf6f6f2, 0x3f7fc0, 0xf2c43a, 0xf6f6f2, 0x3f7a4a, 0xe0483a, 0xf6f6f2, 0x3f7fc0][i], nummer: 10 + i * 2 }); b.gruppe.position.set(XK0 + i * DK, 0.05, 4.65); b.gruppe.rotation.y = Math.PI; b.gruppe.scale.setScalar(1.3); o.scene.add(b.gruppe); return b; });
  // Bahn: Zeitlupe bis tK, dann der Rest in Normaltempo; s = Anteil 0..1 von Huegel bis Stand
  const T0 = plan.an('This time') - 0.2, s = (t) => (t < tK ? 0.02 + 0.63 * an(T0, tK, t) : 0.65 + 0.35 * an(tK, tB, t)), ort = (u) => new V(XH - 1.4 + (XS - XH + 0.4) * u, 0.05 + 4 * 3.05 * u * (1 - u) * (1 - 0.06 * u), 0.6 + (ZS - 0.7) * weich(0, 0.3, u, 1));
  const stand = verkaufsstand(o.W); stand.position.set(XS + 1.2, 0.05, ZS); stand.rotation.y = -Math.PI / 2; o.scene.add(stand);
  const krach = effekt.splitter({ ort: [XS + 1.2, 1.2, ZS], t0: tB - 0.06, n: 90, farbe: 0xb9773e }), staub = effekt.staub({ ort: () => [XS + 0.2, 0.5, ZS - 0.9], t0: tB - 0.1, groesse: 2.3, dauer: 0.34 }), staub2 = effekt.staub({ ort: () => [XS + 2.4, 0.8, ZS + 1.2], t0: tB - 0.07, groesse: 3.0, dauer: 0.8 }), post = effekt.zettelsturm({ art: 'explosion', sorte: 'brief', ort: [XS + 1, 1.2, ZS], t0: tB - 0.05, n: 60, hoch: 4, weit: 4 }); o.scene.add(krach.g, staub.g, staub2.g, post.g);
  // Blechhaufen: verbeulte Kaesten, Bretter, Markise
  const RZ = H.rng(12), haufen = new THREE.Group(); for (let i = 0; i < 30; i++) { const k = H.briefkasten(o.W, { c: [0xf4f4f0, 0x3f7fc0, 0xe0483a, 0xf2c43a, 0x3f7a4a][i % 5], nummer: 2 + i }).kasten, a = RZ() * 6.28, r = 0.35 + 1.25 * Math.sqrt(RZ()); k.position.set(Math.cos(a) * r, 0.08 + Math.max(0, 0.95 - r * 0.62) * RZ() + 0.12 * RZ(), Math.sin(a) * r * 1.1); k.rotation.set(RZ() * 3, RZ() * 6, RZ() * 3); k.scale.setScalar(1.15); haufen.add(k); }
  for (let i = 0; i < 9; i++) haufen.add(H.mesh(new THREE.BoxGeometry(1.5, 0.05, 0.12), H.mat([0xb9773e, 0xe03a2e, 0xffffff][i % 3]), { p: [(RZ() - 0.5) * 2.4, 0.15 + RZ() * 0.55, (RZ() - 0.5) * 2.4], r: [RZ() * 1.2, RZ() * 6, (RZ() - 0.5) * 1.4] }));
  const tafel = H.tafel(2.7, 0.5, [["DALE'S MAILBOXES", 1]], { grund: '#fff6d8', farbe: '#c22a1e', rand: '#c22a1e', radius: 0.03 }); tafel.rotation.set(-0.25, -Math.PI / 2, 0.3, 'YXZ'); haufen.add(tafel); haufen.position.set(XS + 0.6, 0.05, ZS); o.scene.add(haufen);
  const dale = new Figur(VERKAEUFER, { licht: li }), helm = requisite('briefkasten', { farbe: 0xd8323c, pfosten: false, nummer: 1 }); o.scene.add(dale.g, helm); const pling = effekt.glanz({ ort: () => [0, 0, 0], t0: tP, dauer: 0.4, groesse: 0.3 });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const u = s(t), p = ort(u), d = ort(u + 0.01).sub(ort(u - 0.01)), nach = t >= tB, st2 = Math.atan2(d.y, Math.hypot(d.x, d.z)), gier = -Math.atan2(d.z, d.x), innen = false;
    L.g.position.copy(nach ? new V(XS + 3.6, 0.1, ZS + 1.2) : p); L.g.rotation.set(0, nach ? -0.5 : gier, nach ? -0.12 : st2 * 0.62 + 0.05, 'YXZ'); L.a.zeige({ strecke: u * 60, licht: 0, dellen: nach ? 0.9 : 0, federn: nach ? 0 : -0.05, motorhaube: nach ? 0.6 : 0, lenk: innen ? 0.5 : 0 }, t); L.orgel.stelle(1, 0);
    HG.stelle(1, 1); stand.visible = !nach; haufen.visible = nach;
    if (t < tK - 0.02) { const k = an(T0, tI, t); cam.stelle([[0, [p.x + 1.9 - 3.4 * k, 0.55 + 0.75 * k, -3.6 + 0.3 * k], [p.x + 0.15, 1.0 + 0.62 * k + 0.28 * p.y, 0.3 * p.z + 3.0], 57]], 0, { rollen: 0.04 * (k - 0.5) }); }
    else if (innen) { const a = L.a.g; a.updateMatrixWorld(true); const q = (x, y, z) => a.localToWorld(new V(x, y, z)).toArray(); cam.stelle([[tI, q(0.62, 1.18, -2.15), q(-0.05, 0.98, -0.3), 46], [tK, q(0.45, 1.12, -1.85), q(0.02, 1.0, -0.3), 46]], t); }
    else cam.stelle([[tK - 0.02, [XS - 5.6, 1.15, ZS - 4.4], [XS + 0.3, 1.75, ZS], 56], [tB, [XS - 4.4, 1.1, ZS - 3.8], [XS + 0.7, 1.35, ZS], 54], [tB + 0.28, [XS - 3.5, 1.05, ZS - 2.7], [XS + 0.4, 1.12, ZS - 0.1], 46], [S.bis, [XS - 3.15, 1.05, ZS - 2.25], [XS + 0.35, 1.2, ZS - 0.1], 44]], t, { schlag: stoss(t, tB, 0.5, 9) });
    L.f.zeige({ gesicht: { augen: 'gross', brauen: 'hoch', mund: 'offen' }, brille: 'hoch', arme: { l: 'haendehoch', r: 'haendehoch' }, sichtbar: !nach }, cam, t);
    const hu = an(tB + 0.05, tH, t), hk = t < tH ? 1 - hu * hu : 0; dale.g.position.set(XS - 0.25, 0.62, ZS - 0.15); dale.zeige({ haltung: 'sitztboden', sitzhoehe: 0.1, richtung: 0.2, brille: 'weg', gesicht: t < tH ? { augen: 'gross', brauen: 'hoch', mund: 'o' } : { augen: 'halb', brauen: 'traurig', mund: 'wellig' }, sichtbar: nach, stoss: 0.5 * stoss(t, tH, 0.2), hut: nach ? { art: 'briefkasten', farbe: '#d8323c', text: '1', fahne: feder(an(tP, tP + 0.3, t)) } : null, hutversatz: [0.02, -4.2 * hk, 0.1 + 0.8 * hk] }, cam, t);
    helm.visible = false; const kp = nach ? dale.kopfpunkt() : new V(); helm.scale.setScalar(2.35); helm.position.set(kp.x + 0.02, kp.y + 0.12 + 1.9 * hk, kp.z); helm.rotation.set(0, -Math.PI / 2 - 0.55, 0.1 * stoss(t, tH, 0.3)); helm.stelle({ flagge: feder(an(tP, tP + 0.3, t)) });
    for (const e of [krach, staub, staub2, post]) e.zeige(t, cam); o.K.zieh?.(t); o.fokus = new V(nach ? XS : p.x, 0, 3); o.zeige(t, cam);
  } };
} });

// ---------- 18b: im Wagen schwebt alles ----------
const schwebe = (plan) => ({ id: 'schwebe', ab: plan.an('stay') + 0.1, bau(R, plan, S) {
  const w = vorstadt(R, { stimmung: 'morgen', zaun: false, kreuzung: false }), o = cockpit(R, { typ: 'limo', blick: 'seite', stimmung: 'day', welt: { scene: w.scene, k: w.K }, aussen: null, handy: null }), cam = new Kamera(), K = o.kameras.seite, G = new THREE.Group(); weg(w.punkte); w.scene.add(G); G.add(o.gruppe);
  const d = new Figur(VERKAEUFER, { licht: 'innen', schatten: false, bodenschatten: false }), zw = requisite('gartenzwerg', { gesicht: 'schreck' }), kuchen = requisite('kuchen', { art: 'pie', text: ['MY', 'HERO'] }), brillchen = 0, scheine = Array.from({ length: 9 }, (_, i) => new H.Zeichnung({ was: i % 3 ? 'geldschein' : 'strafzettel' }, { licht: 'innen' })); w.scene.add(d.g, zw, kuchen); scheine.forEach((q) => w.scene.add(q.g)); zw.scale.setScalar(0.62); kuchen.scale.setScalar(0.72);
  return { scene: w.scene, look: w.look, cam, zeige(t) {
    const u = t - S.ab, X = XH + 12 + 1.6 * u, Y = 2.9 + 0.12 * Math.sin(u * 2.2), Z = 4.6; G.position.set(X, Y, Z); G.rotation.z = 0.1 - 0.14 * u; G.updateMatrixWorld(true); const q = (x, y, z) => G.localToWorld(new V(x, y, z)), k = (p, dx = 0, dy = 0, dz = 0) => q(p[0] + dx, p[1] + dy, p[2] + dz).toArray();
    cam.stelle([[S.ab, k(K[0], 0.05, 0.0, 0.05), k(K[1], -0.08, 0.16, 0), K[2] - 5], [S.bis, k(K[0], -0.02, -0.04, -0.08), k(K[1], -0.08, 0.17, 0), K[2] - 7]], t, { rollen: 0.05 - 0.13 * u });
    o.zeige(t, cam, { tempo: 90, strecke: X, lenk: 0.5 * Math.sin(u * 2), pendel: [0.5 * Math.sin(u * 2.4), 0.9] });
    const h = o.punkte.huefte, f = 0.05 * Math.sin(u * 2.6 + 0.6) - 0.02; d.g.position.copy(q(h[0], h[1] - 0.45 + f, h[2])); d.zeige({ haltung: 'sitztamsteuer', sitzhoehe: 0.45, gurt: 'l', richtung: 0.25, gesicht: { augen: 'gross', brauen: 'hoch', mund: u > 0.42 ? 'staunen' : 'o' }, brille: 'auf', hand: { l: [-0.46, 1.28 + 0.03 * Math.sin(u * 4)], r: [0.5, 1.3 + 0.03 * Math.cos(u * 4)] } , neigung: 0.05 * Math.sin(u * 3) }, cam, t);
    const g = (m, x, y, z, a) => { m.position.copy(q(x, y, z)); m.rotation.set(...a); }; g(zw, 0.34, 0.86 + 0.05 * Math.sin(u * 2), 0.12, [0.25, 0.2 + u * 0.5, -0.35 + 0.35 * u]); g(kuchen, -0.2, 0.83 + 0.09 * u, 0.3, [1.0, 0.1, 0.25 - 0.4 * u]);
    scheine.forEach((m, i) => { const a = i * 2.4; m.g.position.copy(q(-0.1 + 0.55 * Math.cos(a) + 0.05 * u, 0.98 + 0.42 * Math.sin(a * 1.3) + 0.06 * Math.sin(u * 2 + i), -0.1 + 0.34 * ((i * 0.618) % 1))); m.zeige({ dreh: a + 0.5 * u * (i % 2 ? 1 : -1), gross: 0.72 }, cam, t); });
    w.fokus = new V(X, 0, Z); w.zeige(t, cam);
  } };
} });
const absturz = (plan) => { const e = flug(plan); return { ...e, id: 'absturz', ab: plan.an('goes', 3) - 0.1 - 0.02 }; };

// ---------- 19: so wurde die Bodenschwelle erfunden ----------
const ende = (plan) => ({ id: 'ende', ab: plan.an("And that's") - 0.1, rein: { art: 'schnitt' }, bau(R, plan, S) {
  const st = 'morgen', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false, sonne: [-15, 14, 3] }), P = o.punkte, cam = new Kamera(46), li = licht(o, st), HG = huegel(o); weg(P); HG.g.position.set(XH, 0, 0);
  const X0 = XH - 5.2, tE = S.bis, tV = S.ab + 0.78, a = new Fahrzeug('kombi', { schild: 'E=MC2', glasFront: 0.3, glasSeite: 0.25 }), er = imWagen(a, RUHIGER, 'fahrer', { licht: li }), v = 8.9, XD = X0 + 1.9, x = (t) => XD + 0.75 - v * (t - tV); o.scene.add(a.g); a.g.rotation.y = Math.PI;
  const dale = new Figur(VERKAEUFER, { licht: li }), helm = requisite('briefkasten', { farbe: 0xd8323c, pfosten: false, nummer: 1 }), brief = new H.Zeichnung({ was: 'zettel', text: 'TO DALE', breit: 26, hoch: 16 }, { licht: li }), rot = ampel(o.W, { stehend: true, h: 3.4 }); o.scene.add(dale.g, helm, brief.g, rot); rot.position.set(XH + 62, 0.05, 0.6); rot.rotation.y = -Math.PI / 2; rot.scale.setScalar(2.9);
  const RZ = H.rng(12), haufen = new THREE.Group(); for (let i = 0; i < 16; i++) { const k = H.briefkasten(o.W, { c: [0xf4f4f0, 0x3f7fc0, 0xe0483a, 0xf2c43a][i % 4] }).kasten; k.position.set(RZ() * 2.4, 0.1 + 0.5 * RZ(), 0.4 + RZ() * 2); k.rotation.set(RZ() * 3, RZ() * 6, RZ() * 3); haufen.add(k); } haufen.position.set(XD + 1.0, 0.05, 4.9); o.scene.add(haufen);
  const pl = P.schwellen, staub = [0, 1, 2, 3, 4, 5].map((i) => { const e = effekt.staub({ ort: () => [XH + 9 + i * 8.5, 0.1, 0], t0: tV + 0.42 + i * 0.12, groesse: 1.2 }); o.scene.add(e.g); return e; });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const xw = x(t), g = (d) => Math.exp(-(((xw - (XH + d)) / 0.8) ** 2)), hoch = weich(tV + 0.12, S.bis - 0.12, t);
    a.g.position.set(xw, 0.06 * (g(1.39) + g(-1.37)), 2.0); a.zeige({ strecke: -xw, nick: 0.05 * (g(1.39) - g(-1.37)), licht: 0, fensterFL: 1 }, t);
    cam.stelle([[S.ab, [X0 - 4.0, 1.4, 3.1], [XD, 1.12, 3.5], 47], [tV, [X0 - 3.8, 1.45, 3.35], [XD, 1.2, 3.75], 46], [tV + 0.3, [X0 - 4.0, 1.7, 3.2], [XD + 1, 1.2, 3.5], 46], [S.bis - 0.1, [X0 - 6.0, 5.6, 1.4], [X0 + 16, 0.2, 1.0], 48]], t, { wackeln: 0.002 });
    HG.stelle(1, 1); pl.forEach((q, i) => { const j = i; q.hoch(j < 6 ? feder(an(tV + 0.4 + j * 0.12, tV + 0.75 + j * 0.12, t)) * 1.5 : 0, XH + 9 + j * 8.5); }); staub.forEach((e) => e.zeige(t, cam));
    const steck = weich(tV - 0.16, tV - 0.02, t), los = t > tV + 0.06; dale.g.position.set(XD, 0.05, 4.62); dale.zeige({ haltung: 'steht', richtung: -0.3, brille: 'weg', gesicht: { augen: 'halb', brauen: 'traurig', mund: 'wellig' }, stoss: 0.25 * stoss(t, tV, 0.2), hut: { art: 'briefkasten', farbe: '#d8323c', text: '1', fahne: 1 }, hutversatz: [0.02, 0, 0.1 + 0.08 * stoss(t, tV, 0.3)] }, cam, t); helm.visible = false;
    const kp = dale.kopfpunkt(); helm.scale.setScalar(2.35); helm.position.set(kp.x + 0.02, kp.y + 0.12, kp.z); helm.rotation.set(0, -Math.PI / 2 - 0.25, 0.06 * stoss(t, tV, 0.3)); helm.stelle({ flagge: 1, klappe: weich(tV - 0.3, tV - 0.15, t) * (1 - weich(tV + 0.08, tV + 0.2, t)) });
    const schlitz = new V(kp.x - 0.08, kp.y + 0.26, kp.z - 0.42), fen = new V(xw + 0.1, 1.15, 2.95), hand = fen.clone().lerp(schlitz, 0.25 + 0.75 * steck); er.zeige({ gesicht: 'zufrieden', arme: { l: 'amsteuer' }, haelt: { r: t < tV - 0.35 ? 'tasse' : undefined }, hand: t < tV - 0.3 ? { r: new V(xw - 0.3, 1.28, 1.4) } : t < tV + 0.12 ? { r: hand } : {}, schaut: undefined }, cam, t);
    brief.g.position.copy(los ? schlitz.clone().add(new V(0.25, 0, 0)) : hand.clone().add(new V(-0.02, 0.06, 0))); brief.zeige({ sichtbar: t > tV - 0.34 && t < tV + 0.1, dreh: 0.1, gross: 1.2 }, cam, t);
    rot.userData.stelle?.('rot', 1); o.fokus = new V(X0 + 4, 0, 1); o.zeige(t, cam);
  } };
} });

export const teil6 = (plan) => [neunzig(plan), flug(plan), schwebe(plan), absturz(plan), ende(plan)];
