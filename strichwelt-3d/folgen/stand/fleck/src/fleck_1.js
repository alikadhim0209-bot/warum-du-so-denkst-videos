// Folge "fleck", Fahrt 1 und 2: der Weg die Ladenstrasse entlang in EINER Einstellung, dann sein Kopfkino bei Nacht
import { Kamera } from './folge.js';
import { fliege } from './fahrten.js';
import { effekt, requisite } from './effekte.js';
import { Figur, LOOKS, redet, variante } from './figur.js';
import * as H from './fleck_hilfe.js';
import { V, weich, klemm, stoss, licht, THREE, GH, mat, mesh, newId, rng, malflaeche, schreibe } from './fleck_hilfe.js';
const HZ = 7.9; // seine Laufspur

// Leute an der Strasse: [x, z, Aussehen]
export const LEUTE = [[-44.6, 9.0, 'passant1'], [-43.9, 6.5, 'nachbar4'], [-41.9, 9.05, 'passant5'], [-37.0, 9.05, 'passant3'], [-35.0, 6.55, 'nachbar1'], [-31.0, 6.5, 'passant6'], [-29.6, 9.05, 'nachbar5'], [-26.4, 6.6, 'passant8']];
// Ding faellt flatternd: Ort und Drehung ab t0
const faellt = (m, p, t, t0, { d = 0.75, weit = -0.5, seit = 0.2, rollt = 0 } = {}) => { const s = t - t0; m.visible = s > 0 && s < 6; if (!m.visible) return; const u = klemm(s / d), y0 = p.y, y = Math.max(GH + 0.02, y0 - (y0 - GH - 0.02) * u * u); m.position.set(p.x + weit * u + 0.08 * Math.sin(s * 9) * (1 - u), y, p.z + seit * u); m.rotation.set(-Math.PI / 2 * weich(0.1, 1, u) + 0.35 * Math.sin(s * 8) * (1 - u), Math.PI / 2 * (1 - u), rollt * u + 0.4); };

const weg = (plan) => ({ id: 'weg', ab: 0, bau(R, plan, S) {
  const st = 'nachmittag', o = H.stadtwelt(R, st), li = licht(o, st), cam = new Kamera(48), W = o.W, add = (...a) => o.scene.add(...a);
  const m = new Figur(LOOKS.dale, { licht: li }), post = new Figur(H.POST, { licht: li }), oma = new Figur(H.OMA, { licht: li }), hund = H.dackel(W), leser = new Figur(LOOKS.nachbar3, { licht: li }), eis = new Figur(variante(LOOKS.passant2, { brille: { art: 'sonne', farbe: '#1c1320' } }), { licht: li });
  const wirt = new Figur(variante(LOOKS.nachbar6, { schuerze: '#ffffff' }), { licht: li }), L = LEUTE.map(([x, z, l]) => { const f = new Figur(LOOKS[l], { licht: li }); f.g.position.set(x, GH, z); add(f.g); return f; });
  add(m.g, post.g, oma.g, hund.g, leser.g, eis.g, wirt.g); const im = H.imbiss(W); im.position.set(-44.0, GH, 8.55); im.rotation.y = Math.PI / 2; add(im); wirt.g.position.set(-44.9, GH, 8.3);
  const bank = requisite('klappstuhl', { farbe: 0x2fb5ff }); bank.position.set(-38.7, GH, 6.7); bank.rotation.y = Math.PI / 2; add(bank);
  const staender = new THREE.Group(); { const B = new H.Bau(W); B.rohr('metall', 0.19, 0.16, 0.5, [0, 0.25, 0], { c: 0x2f6a4a, n: 22 }); for (const [x, z, c] of [[-0.07, 0.05, 0xe8323c], [0.06, 0.07, 0x2f8fe0], [0.0, -0.08, 0xffc21e]]) { B.stange('farbe', 0.03, [x, 0.2, z], [x * 2.2, 0.86, z * 2.2], { c }); B.stange('farbe', 0.013, [x * 2.2, 0.86, z * 2.2], [x * 2.5, 1.0, z * 2.5], { c: 0x6a3a1e }); } staender.add(B.fertig()); } staender.position.set(-28.4, GH, 8.75); add(staender);
  const bu = H.busch(W); add(bu); const topf = [1, 2, 3].map((i) => { const b = H.busch(W); b.scale.setScalar(0.5 + 0.08 * i); b.position.set(-25.9 + i * 1.25, GH + 0.1, 9.15); add(b); return b; });
  const zblatt = malflaeche(0.68, 0.5, (c, w, h) => { c.translate(w / 2, h / 2); c.scale(w / 68, w / 68); H.zeitung(c, { w: 1.4 }); }, { doppel: true }); zblatt.userData.male(1); add(zblatt);
  const sblatt = malflaeche(1.06, 1.06, (c, w) => { c.translate(w / 2, w / 2); c.scale(w / 106, w / 106); H.schirmschild(1, 0.2)(c, { w: 1.6 }); }, { doppel: true, durch: true }); sblatt.userData.male(1); add(sblatt);
  // Ketchup: Tropfen fliegen vom Hotdog auf die Brust
  const Z = rng(3), TR = Array.from({ length: 14 }, (_, i) => { const q = mesh(new THREE.SphereGeometry(0.02 + 0.018 * Z(), 12, 9), mat(0xd3141f, { roughness: 0.35 }), { oid: newId() }); add(q); return { q, t0: -0.12 + 0.03 * i, v: [(Z() - 0.5) * 0.5, 1.2 + Z() * 0.9, (Z() - 0.5) * 0.7] }; });
  const tL = plan.an('Er läuft'), tA = plan.an('starren'), tP = plan.an('Der Postbote'), tO = plan.an('Die Oma'), tH = plan.an('Sogar'), tZ = plan.an('hält er'), tJ = plan.an('Jetzt'), tR = plan.an('Er spannt'), tS = plan.an('Regenschirm'), tSo = plan.an('Bei Sonne'), tB = plan.an('nimmt er', 1), tBu = plan.an('Busch'), xh = (t) => H.HELD(t, tL);
  leser.g.position.set(xh(tZ + 0.25) + 0.25, GH, 8.95); eis.g.position.set(-27.2, GH, 6.55); const bx = xh(tB + 0.35) + 0.45; bu.position.set(bx, GH + 0.17, 8.6);
  const K = (t, dx, y, z, zx = -2, zy = 1.35, zz = HZ, f = 48) => [t, [xh(t) + dx, y, z], [xh(t) + zx, zy, zz], f];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xh(t), geht = t > tL; m.g.position.set(x, GH, HZ);
    fliege(cam, [K(0, 2.7, 1.55, 6.9, -0.6, 1.33, 7.95, 46), K(1.3, 2.35, 1.45, 6.95, -0.4, 1.2, 7.95, 44), K(3.0, 2.7, 1.55, 6.8, -0.6, 1.3, 7.9, 46), K(tL, 3.6, 1.6, 7.0, -1.2, 1.35), K(tA, 5.0, 1.75, 7.1, -2.4, 1.3, 7.9, 50), K(tP + 0.4, 3.9, 1.65, 7.75, -2.2, 1.35, 8.25, 45), K(tO + 0.3, 3.9, 1.6, 7.75, -2.2, 1.25, 7.4, 45), K(tH + 0.8, 4.1, 1.25, 7.5, -2.0, 0.95, 8.05, 46), K(tZ + 0.2, 4.0, 1.6, 7.2, -1.6, 1.35, 8.1, 47), K(tJ + 0.4, 4.6, 1.8, 7.3, -2.6, 1.3, 7.9, 51), K(tR, 4.3, 1.6, 7.1, -2, 1.3, 7.95, 48), K(tSo + 0.3, 4.9, 1.05, 7.0, -2.2, 1.95, 7.8, 53), K(tB + 0.2, 4.4, 1.5, 7.0, -1.8, 1.3, 8.1, 49), K(tBu, 3.9, 1.6, 7.1, -1.6, 1.3, 7.95, 47), K(S.bis, 2.9, 1.62, 7.4, -1, 1.45, 7.9, 40)], t, { wackeln: 0.007 });
    // --- er ---
    const biss = 1 - weich(0.3, 0.75, t), zt = t > tZ + 0.28 && t < tR + 0.02, su = weich(tS - 0.12, tS + 0.24, t), schirm = t > tR + 0.22 && t < tB - 0.12, hebt = weich(tB, tB + 0.75, t);
    const wahn = weich(tA, tA + 0.4, t), gr = 0.27 * H.feder((t - 0.24) / 0.5) * (1 + 0.55 * weich(1.2, 1.7, t) * (1 - weich(2.6, 3.0, t)) + 0.55 * wahn + 0.3 * weich(tO, tH, t));
    let hand = { r: { ziel: [0.2 + 0.24 * (1 - biss), 1.34 - 0.36 * (1 - biss)], vor: true }, l: [-0.32, 0.8] }, haelt = { r: H.hotdog, l: null }, ges = 'schreck', kn = 0, extra = {};
    if (t < 0.32) ges = { augen: 'zu', brauen: 'hoch', mund: 'o' }; else if (t < 1.05) ges = 'schreck';
    else if (t < 2.95) { hand.l = { ziel: [-0.2, 1.02], form: 'finger', vor: true, zeig: 0.2 }; ges = { augen: 'gross', brauen: 'traurig', mund: 'offen' }; kn = 0.2; extra.blick = [0.15, 1]; }
    else if (t < tL) { const u = weich(2.95, 3.25, t); hand.l = { ziel: [-0.34 + 0.02 * Math.sin(t * 21), 0.8 + 0.42 * u], vor: true }; haelt.l = { was: 'telefon', text: '10 MIN', gross: 2.2 }; ges = 'panik'; extra.schweiss = weich(3.4, 4.2, t); extra.blick = [-0.8, 0.3]; }
    else { ges = t < tA ? 'nervoes' : 'panik'; extra = { schweiss: 0.6 + 0.4 * wahn }; hand.l = [-0.36 - 0.05 * Math.sin(t * 7), 0.78]; hand.r = { ziel: [0.42 + 0.03 * Math.sin(t * 7), 0.98 + 0.03 * Math.cos(t * 14)], vor: true }; extra.gier = 0.75 * Math.sin((t - tL) * 2.6) * wahn; }
    const greif = (u, p) => ({ ziel: p, vor: true, form: 'offen' });
    if (t > tZ - 0.15 && t <= tZ + 0.28) hand.l = greif(0, leser.g.position.clone().add(new V(0.1, 1.0, -0.25)));
    if (zt) { hand.l = { ziel: [-0.36, 0.98], vor: true }; haelt.l = (c, z) => { c.translate(35, 0); H.zeitung(c, z); }; extra.nick = 0.05; ges = t > tJ ? 'panik' : 'nervoes'; }
    if (t > tR + 0.02 && t <= tR + 0.22) hand.l = greif(0, staender.position.clone().add(new V(0, 0.95, 0)));
    if (schirm) { hand.l = { ziel: [-0.1, 0.96], vor: true }; haelt.l = (c, z) => { c.translate(8, 0); H.schirmschild(su, (t - tS) * 0.9)(c, z); }; ges = t > tSo ? { augen: 'halb', brauen: 'normal', mund: 'schief' } : 'nervoes'; }
    if (t > tB - 0.12) { const P = H.beide(m, cam, { hoch: 0.48, halb: 0.18, vor: 0.34 }), u = hebt; bu.position.set(bx + (P.p.x - bx) * u, GH + 0.17 + (P.p.y - GH - 0.17) * u + 0.25 * Math.sin(Math.PI * u), 8.6 + (P.p.z - 8.6) * u); bu.rotation.set(0.04 * Math.sin(t * 9) * u, 0.3, 0.05 * Math.sin(t * 7) * u);
      const re = new V().setFromMatrixColumn(cam.matrixWorld, 0).setY(0).normalize(), q = (k) => ({ ziel: bu.position.clone().addScaledVector(re, 0.185 * k).add(new V(0, 0.02, 0)), vor: true, form: 'schale' }); hand = { l: q(-1), r: q(1) }; ges = { augen: 'weit', brauen: 'hoch', mund: 'zu' }; extra.neigung = 0.12 * Math.sin(Math.PI * klemm((t - tB) / 0.7)); }
    bu.scale.setScalar(0.76);
    m.zeige({ haltung: geht ? 'geht' : 'steht', nach: geht ? [x + 9, 1.4, HZ - 1.2] : cam, ...(geht ? { laufphase: (x + 42.6) / 0.96 } : {}), hand, haelt, gesicht: ges, kopfneig: 0, nick: kn, stoss: 0.35 * stoss(t, 0.28, 0.4, 5) + 0.3 * stoss(t, tA, 0.35, 5), vorne: zt || (schirm && su > 0.22) ? undefined : H.fleck(gr, { wab: Math.sin(t * 6) * wahn }), ...extra }, cam, t);
    { const h = m.hand('r'), b = m.punkt(0.04, 0.95); TR.forEach(({ q, t0, v }) => { const s = t - t0, D = 0.34; q.visible = s > 0 && s < D && t < 0.75; if (!q.visible) return; const u = s / D, her = new V().subVectors(cam.position, m.g.position).setY(0).normalize(); q.position.lerpVectors(h, b, u).add(new V(v[0] * u * (1 - u), v[1] * 0.5 * u * (1 - u), v[2] * u * (1 - u))).addScaledVector(her, 0.12); }); }
    // --- die anderen: erst beschaeftigt, dann drehen sich alle um ---
    const guckt = (f, i, tg) => { const w = weich(tg, tg + 0.2, t), k = 0.35 * stoss(t, tg, 0.35, 4) + 0.12 * Math.sin(t * 2 + i); return w > 0.5 ? { nach: m.g, schaut: m.g, gesicht: { augen: 'gross', brauen: 'hoch', mund: t > tJ ? 'offen' : 'klein' }, stoss: k, neigung: 0.06, kopfversatz: [0, 0.03 + 0.05 * weich(tJ, tJ + 0.25, t)] } : { gesicht: 'neutral', stoss: k }; };
    const TUN = ['telefoniert', 'steht', 'wartet', 'lehnt', 'denkt', 'telefoniert', 'steht', 'wartet']; L.forEach((f, i) => { const g = guckt(f, i, tA + 0.05 * i); f.zeige({ haltung: g.nach ? (i % 3 === 1 ? 'fassungslos' : 'steht') : TUN[i], nach: [f.g.position.x + 1, 1.4, i % 2 ? 20 : -5], ...g }, cam, t); });
    post.g.position.set(-40.3, GH, 9.0); post.zeige({ haltung: 'steht', haelt: { l: { was: 'zettel', text: 'POST' } }, hand: { l: { ziel: [-0.24, 0.95], vor: true }, r: { ziel: [0.3, 1.0], vor: true } }, nach: [-41, 1.4, 20], ...guckt(post, 1, tA + 0.1) }, cam, t);
    oma.g.position.set(-38.62, GH, 6.7); oma.zeige({ haltung: 'sitzt', sitzhoehe: 0.46, arme: { l: 'schoss', r: 'schoss' }, nach: cam, ...guckt(oma, 2, tA + 0.35) }, cam, t);
    { const hx0 = -35.2, f = tH + 1.5, hx = t < f ? hx0 : Math.max(hx0, xh(t) - 1.25 - 0.7 * (1 - weich(f, f + 1.8, t))), q = weich(f, f + 1.6, t), lauf = t > f && hx > hx0 ? (hx - hx0) / 0.75 : null; hund.g.position.set(hx, GH, 8.6 - 1.35 * q); hund.g.rotation.y = 0.45 - 0.3 * q + 0.5 * Math.sin(Math.PI * q); hund.zeige({ blick: [0.4, 0.8], kopf: 0.2, wedel: 0.55 * weich(tA + 0.5, tA + 0.8, t), lauf }, t); }
    leser.zeige({ haltung: t > tZ + 0.28 ? 'fassungslos' : 'steht', nach: t > tZ ? m.g : cam, ...(t <= tZ + 0.28 ? { hand: { l: { ziel: [-0.12, 1.0], vor: true }, r: { ziel: [0.24, 0.98], vor: true } }, haelt: { l: (c, z) => { c.translate(12, 0); H.zeitung(c, z); } }, gesicht: 'zufrieden' } : { gesicht: 'staunt' }) }, cam, t);
    eis.zeige({ haltung: 'isst', haelt: 'eis', nach: m.g, brille: 'auf', gesicht: 'zufrieden' }, cam, t); wirt.zeige({ haltung: 'winkt', nach: m.g, gesicht: 'freude' }, cam, t);
    faellt(zblatt, new V(xh(tR) + 0.3, 1.1, HZ - 0.1), t, tR + 0.02, { d: 0.6, weit: 0.1, seit: -0.3 }); faellt(sblatt, new V(xh(tB) + 0.3, 1.1, HZ - 0.1), t, tB - 0.12, { d: 0.6, weit: -0.5, seit: -0.7, rollt: 2 });
    o.fokus = new V(x - 1, 0, HZ); o.zeige(t, cam);
  } };
} });

// ---------- Kopfkino: Nacht, eine Wand aus Bildschirmen, alle zeigen den Fleck, dann der Hubschrauber ----------
const hemd = (c, w, h, k) => { const s = h / 100; c.fillStyle = ['#2747c9', '#7a1fa8', '#0f7f8a', '#c2185b'][k % 4]; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h * 0.52); c.scale(s, s); c.lineWidth = 2.6; c.lineJoin = 'round'; c.strokeStyle = '#1c1320'; c.fillStyle = '#fff';
  const z = [1, 1.7, 1.25, 2.3][k % 4]; c.scale(z, z); if (k % 4 !== 3) { c.beginPath(); c.moveTo(-26, 50); c.lineTo(-22, -6); c.quadraticCurveTo(0, -16, 22, -6); c.lineTo(26, 50); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -26, 17, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#6b3a1e'; c.beginPath(); c.arc(0, -29, 17, 3.3, 6.12); c.fill(); c.stroke(); c.fillStyle = '#1c1320'; for (const q of [-6, 6]) { c.beginPath(); c.arc(q, -24, 2.4, 0, 7); c.fill(); } } else { c.fillStyle = '#fff'; c.fillRect(-80, -40, 160, 80); } c.save(); if (k % 4 === 3) { c.translate(0, -4); c.scale(13, 13); } else { c.translate(3, 14); c.scale(9, 9); } H.fleck(1, { x: 0, y: 0 })(c); c.restore(); c.restore();
  c.fillStyle = '#d3141f'; c.fillRect(0, h * 0.82, w, h * 0.18); schreibe(c, ['DER FLECK!', 'LIVE', 'SKANDAL!', 'SO GROSS!'][k % 4], w / 2, h * 0.915, h * 0.13, { f: '#fff', max: w * 0.9 }); };
const kopf = (plan) => ({ id: 'kopf', ab: plan.an('In seinem') - 0.05, rein: { art: 'blende', dauer: 0.5 }, bau(R, plan, S) {
  const st = 'nacht', o = H.stadtwelt(R, st, { sperre: [[-30, -4, -5, 9.6]], dichte: 0.4, verkehr: 0 }), haltestelleWeg = H.ohneHaltestelle(o), li = licht(o, st), cam = new Kamera(48), W = o.W, X = -20.6, Z0 = 2.0, add = (...a) => o.scene.add(...a);
  const m = new Figur(LOOKS.dale, { licht: li }), T = []; add(m.g); m.g.position.set(X, 0, Z0);
  // Bildschirme: ein Halbkreis um ihn herum, in drei Reihen, dazu grosse Tafeln an den Haeusern
  const wand = (k, b, h, p, ry, rx = 0) => { const g = new THREE.Group(), B = new H.Bau(W); B.kasten('farbe', [b + 0.14, h + 0.14, 0.16], [0, 0, -0.1], { c: 0x17161d }); g.add(B.fertig()); const f = malflaeche(b, h, (c, w, H2) => hemd(c, w, H2, k), { px: 260, leucht: 1.15 }); f.userData.male(1); g.add(f); g.position.set(...p); g.rotation.set(rx, ry, 0, 'YXZ'); add(g); T.push({ g, f, k }); return g; };
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.36, q = 3.9 + 0.12 * r; wand(i * 3 + r, 1.3, 0.95, [X + Math.sin(a) * q, 0.72 + r * 1.12, Z0 + Math.cos(a) * q], Math.PI + a, 0.0); }
  for (const [k, x, y] of [[0, -29.5, 9], [1, -23.6, 11.2], [2, -17.6, 10.6], [3, -11.6, 9]]) wand(k, 4.6, 3.3, [x, y, 9.0], Math.PI);
  const he = H.heli(W); he.scale.setScalar(0.8); add(he); const tB = plan.an('Bildschirm'), tH = plan.an('Und ein'), tU = plan.an('leuchtet'), ke = H.kegel([0, 0, 0], [0, -1, 0], 0.2, { farbe: 0xfff3c8, k: 0.55, r0: 0.02 }); add(ke); const fl = H.lichtflecken([[0, 0, 1]], { farbe: 0xfff3c8, k: 1.1, y: 0.03 }); add(fl); const sp = o.licht([X, 3.4, Z0 - 1.4], { farbe: 0xfff3c8, k: 0, weite: 9 }); o.licht([X, 2.2, Z0 - 1.6], { farbe: 0xffb0c0, k: 9, weite: 8 });
  const G = [[-1.5, -3.6], [2.1, -3.2], [-1.75, -2.6], [1.7, -2.3], [-2.3, -0.9], [2.4, -0.6]].map(([x, z], i) => { const f = new Figur(LOOKS['passant' + (i + 1)], { licht: li }); f.g.position.set(X + x, 0, Z0 + z); add(f.g); return f; });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[S.ab, [X - 0.2, 1.6, Z0 - 2.0], [X, 1.42, Z0], 42], [tB, [X + 0.1, 1.75, Z0 - 4.2], [X, 1.75, Z0], 50], [tH - 0.1, [X + 0.6, 1.9, Z0 - 7.0], [X, 2.7, Z0 + 0.4], 59], [tU, [X + 1.0, 1.75, Z0 - 8.2], [X, 3.0, Z0 + 0.6], 63], [S.bis, [X + 1.7, 1.9, Z0 - 8.4], [X, 3.05, Z0 + 0.4], 63]], t, { wackeln: 0.008 });
    const an = weich(tU - 0.12, tU + 0.12, t), gr = 0.5 + 0.09 * Math.sin(t * 7);
    m.zeige({ haltung: t > tH ? 'haendehoch' : 'fassungslos', nach: cam, gier: t > tH ? 0 : 0.7 * Math.sin((t - S.ab) * 3), blick: t > tH ? [0.1, -0.9] : undefined, gesicht: 'panik', schweiss: 1, stoss: 0.3 * stoss(t, tU, 0.4, 4), vorne: H.fleck(gr, { wab: Math.sin(t * 9) }) }, cam, t);
    const hp = new V(X - 7 + 6.2 * weich(tH - 0.9, tU + 0.3, t) + 0.25 * Math.sin(t * 1.7), 5.9 + 0.12 * Math.sin(t * 2.3), Z0 + 1.2 + 1.5 * (1 - weich(tH - 0.9, tU + 0.3, t))); he.position.copy(hp); he.rotation.set(0, 0.5, -0.16 + 0.1 * weich(tU, tU + 0.6, t)); he.userData.zeige(t); he.visible = t > tH - 0.95;
    const L0 = he.localToWorld(new V(0.9, -1.0, 0)), z = new V(X, 0, Z0), d = new V().subVectors(z, L0), l = d.length(); ke.position.copy(L0); ke.scale.set(l * 0.62, l, l * 0.62); ke.quaternion.setFromUnitVectors(new V(0, -1, 0), d.clone().normalize()); ke.userData.staerke(an); ke.visible = an > 0.01; fl.position.set(X, 0, Z0); fl.scale.set(2.1, 1, 2.1); fl.userData.staerke(an); sp.intensity = 26 * an;
    G.forEach((f, i) => f.zeige({ haltung: 'zeigt', nach: m.g, haelt: i % 3 === 0 ? { r: 'telefonrueck' } : undefined, stoss: 0.15 * Math.sin(t * 7 + i) }, cam, t)); T.forEach(({ f, k }, i) => { f.material.emissiveIntensity = 1.05 + 0.18 * Math.sin(t * 11 + i * 2.1); });
    o.fokus = new V(X, 0, Z0); o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [weg(plan), kopf(plan)];
