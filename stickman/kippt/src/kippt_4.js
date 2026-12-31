// Folge "kippt", Einstellungen 14 bis 18: 14 dach, 15 stuetzen, 16 gruebelt (Versuchstisch), 17 welchen (Matchschnitt auf den grossen Turm), 18 klatscht.
// Der kleine Steinhaufen ist der grosse Turm im Massstab HK: gleiche Lage je Teil, damit der Schnitt 16 -> 17 deckungsgleich sitzt.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, spur, stoss, zitter } from './folge.js';
import { newId } from './engine.js';
import { Koerper, LOOKS3, steht3, kniet3, haltung, mische3, seite, v3, UP, aulaort, aula, aulatuer, plakat, kulisse, Buehne, Turm, zeichenschild, Koenig, setzeKoenig, kostuemkiste, publikum, plaetze, zustand, zeiten, KIPPWINKEL, lichtstaub, scheine, rund, Bau } from './kippt_hilfe.js';
const V = THREE.Vector3, TH = 0.78;
export const HK = 0.4; // Massstab Steinhaufen : Turm
const FA = [0xe8453c, 0x2f8ee0, 0xffc62a, 0x4fb85e, 0xff8a2a, 0x9a5fd8];
export const satz = (plan, w, t, n = 1) => { const a = plan.an(w, n), e = plan.ende(w, n); return t > a && t < e ? klemm(0.35 + 0.35 * Math.sin((t - a) * 26) + 0.2 * Math.sin((t - a) * 41)) : 0; };

// ---------- heller Versuchsraum ----------
function raum(R, fokus = [0, 0, 0]) {
  const o = aulaort(R, { sonne: [-4, 7, 6], kraft: 2.5, hemi: 1.75, warm: 0.25, schatten: 2.6, fokus }), W = o.W; let B = new Bau(W); o.scene.background = new THREE.Color(0xdff0ee);
  B.kasten('farbe', [9, 0.1, 9], [0, -0.05, 0.5], { c: 0xd8b48a }); for (let i = -10; i <= 10; i++) B.kasten('farbe', [0.012, 0.004, 9], [i * 0.42, 0.001, 0.5], { c: 0xb98f62 });
  B.wand('putz', -4.5, 4.5, 4.2, [[-0.2, 2.0, 1.15, 2.9]], -3.1, 0.12, { c: 0xbfe3df }); B.kasten('farbe', [9, 0.95, 0.04], [0, 0.47, -3.02], { c: 0xf6efe0 }); B.kasten('kistenholz', [9, 0.07, 0.08], [0, 0.96, -3.0], { c: 0xd89a56 });
  for (const s of [-1, 1]) { B.in({ p: [s * 3.4, 0, 0], r: [0, -s * Math.PI / 2, 0] }, () => { B.wand('putz', -4.5, 4.5, 4.2, [], 0, 0.12, { c: 0xcdebe4 }); B.kasten('farbe', [9, 0.95, 0.04], [0, 0.47, 0.08], { c: 0xf6efe0 }); }); }
  // Fenster mit Himmel und Baumkrone
  B.kasten('leucht', [2.3, 1.85, 0.02], [0.9, 2.02, -3.22], { c: 0x7cc4f4, l: 0.95, tag: 0x7cc4f4 }); for (const [x, y, r] of [[0.25, 1.35, 0.4], [0.7, 1.2, 0.36], [1.75, 1.3, 0.42], [1.3, 1.12, 0.3]]) B.geo('farbe', new THREE.SphereGeometry(r, 18, 12), { p: [x, y, -3.6], c: 0x63b85a, s: [1, 1, 0.3] });
  for (const [b, h, x, y] of [[2.36, 0.1, 0.9, 2.94], [2.5, 0.12, 0.9, 1.11], [0.1, 1.9, -0.22, 2.02], [0.1, 1.9, 2.02, 2.02], [0.07, 1.8, 0.9, 2.02]]) B.kasten('farbe', [b, h, 0.16], [x, y, -3.02], { c: 0xffffff });
  // Regal links mit Steinkisten, Ball, Topfpflanze
  for (const y of [1.35, 1.95, 2.55]) B.kasten('kistenholz', [1.7, 0.05, 0.34], [-1.55, y, -2.86], { c: 0xc98a4a }); for (const x of [-2.38, -0.72]) B.kasten('kistenholz', [0.05, 1.4, 0.34], [x, 1.92, -2.86], { c: 0xb0763a });
  [[-2.1, 1.375, 0xff8a5c], [-1.62, 1.375, 0x5aa8e8], [-1.12, 1.375, 0xffd04a], [-1.9, 1.975, 0x7cc86a], [-1.0, 1.975, 0xc68ae8]].forEach(([x, y, c]) => { B.geo('farbe', rund(0.38, 0.26, 0.26, 0.04, 0.012), { p: [x, y + 0.13, -2.84], c }); B.kasten('farbe', [0.12, 0.05, 0.02], [x, y + 0.17, -2.7], { c: 0xfffaf0 }); });
  B.geo('glanz', new THREE.SphereGeometry(0.15, 20, 14), { p: [-1.45, 2.13, -2.84], c: 0xf0483c }); B.rohr('farbe', 0.1, 0.13, 0.2, [-1.5, 2.68, -2.84], { c: 0xe88a4a }); for (let i = 0; i < 9; i++) { const a = i * 2.4; B.geo('farbe', new THREE.SphereGeometry(0.1, 10, 8), { p: [-1.5 + Math.cos(a) * 0.13, 2.9 + 0.05 * Math.sin(i * 1.7), -2.84 + Math.sin(a) * 0.08], s: [0.5, 1.3, 0.4], r: [0, 0, -Math.cos(a) * 0.8], c: i % 2 ? 0x3f9a4a : 0x58b85a }); }
  B.rohr('farbe', 0.02, 0.02, 1.2, [0.35, 3.7, -1.0], { c: 0x5a6070 }); B.rohr('farbe', 0.34, 0.07, 0.26, [0.35, 3.02, -1.0], { c: 0xffc62a, n: 28 }); B.kasten('putz', [9, 0.1, 9], [0, 4.2, 0.5], { c: 0xf4efe4 });
  o.dazu(B.fertig({ schatten: false })); B = new Bau(W);
  // Tisch
  B.geo('farbe', rund(1.9, 0.9, 0.06, 0.08, 0.015).rotateX(-Math.PI / 2), { p: [0, TH - 0.03, 0], c: 0xfff6e6 }); B.geo('kistenholz', rund(1.86, 0.86, 0.05, 0.07, 0.01).rotateX(-Math.PI / 2), { p: [0, TH - 0.083, 0], c: 0xd8954a }); for (const x of [-0.8, 0.8]) for (const z of [-0.33, 0.33]) B.stange('kistenholz', 0.032, [x, 0, z], [x * 0.96, TH - 0.09, z * 0.95], { c: 0xc88442 }); B.kasten('kistenholz', [1.6, 0.09, 0.03], [0, TH - 0.15, 0.36], { c: 0xc88442 });
  // buntes Tischtuch haengt vorn bis kurz ueber den Boden: ruhige Flaeche, die Beine dahinter stoeren nicht
  for (let i = -12; i <= 12; i++) B.rohr('farbe', 0.042, 0.05, TH - 0.12, [i * 0.074, (TH - 0.12) / 2 + 0.05, 0.4 + 0.012 * (i % 2)], { c: i % 2 ? 0xf28a5a : 0xffa06a, n: 10 }); for (let i = -11; i <= 11; i += 2) B.geo('farbe', new THREE.CylinderGeometry(0.045, 0.045, 0.012, 18).rotateX(Math.PI / 2), { p: [i * 0.074, 0.3 + 0.16 * (((i + 11) / 2) % 2), 0.47], c: 0xfff6e6 });
  o.dazu(B.fertig()); o.look = { ...o.look, vig: 0.24, bloom: 0.4, sat: 1.12 }; return o;
}
// ---------- Holzsteine ----------
const stein = (B, [b, h, t], c, p = [0, 0, 0], r) => B.geo('glanz', rund(b, h, t, 0.008, 0.005), { p, r, c });
const lose = (o, L) => { const B = new Bau(o.W); for (const [p, m, c, ry = 0, rz = 0] of L) stein(B, m, c, [p[0], TH + p[1], p[2]], [0, ry, rz]); return o.dazu(B.fertig()); };
function maennchen(o) { const g = new THREE.Group(), B = new Bau(o.W); B.geo('glanz', new THREE.LatheGeometry([[0, 0], [0.023, 0], [0.025, 0.006], [0.02, 0.045], [0.013, 0.066], [0, 0.068]].map((p) => new THREE.Vector2(...p)), 20), { c: 0xff5fa8 }); B.geo('glanz', new THREE.SphereGeometry(0.023, 20, 14), { p: [0, 0.085, 0], c: 0xfff3e0 }); B.geo('glanz', new THREE.SphereGeometry(0.0242, 18, 9, 0, 6.3, 0, 1.25), { p: [0, 0.0865, 0], r: [0.18, 0, 0], c: 0x5a3420 }); g.add(B.fertig()); return g; }
// Haus: gruene Platte, EIN Stein in der hinteren linken Ecke traegt das Dach. Dach kippelt um die Oberkante dieses Steins
const EH = 0.176, PL = 0.016, DT = 0.036, ECK = [-0.162, -0.08];
function haus(o) {
  const g = new THREE.Group(), B = new Bau(o.W); g.position.y = TH; B.geo('glanz', rund(0.45, 0.3, PL, 0.02, 0.004).rotateX(-Math.PI / 2), { p: [0, PL / 2, 0], c: 0x58b860 }); stein(B, [0.055, EH, 0.055], 0x2f8ee0, [ECK[0], PL + EH / 2, ECK[1]]); g.add(B.fertig()); const m = maennchen(o); m.position.set(0.105, PL, 0.03); g.add(m);
  const D = new Bau(o.W), dach = new THREE.Group(); D.geo('glanz', rund(0.4, 0.24, DT, 0.012, 0.006).rotateX(-Math.PI / 2), { p: [-ECK[0], DT / 2, -ECK[1]], c: 0xffc62a }); dach.add(D.fertig()); dach.position.set(ECK[0], PL + EH, ECK[1]); g.add(dach); o.dazu(g); g.userData = { dach, m }; return g;
}
// alle Anbauteile in der Reihenfolge des Hinstellens: [Mass|Art, Farbe, Ort im Haus, Handgriff oben, Neigung]
const GR = [[0, 0, 0.02, 0, 0, 0.572], [0.05, 0, 0.03, 0.1, -0.035, 0.402], [-0.06, 0, -0.02, 0.5, 0.06, 0.392], [0.05, 0, 0.02, -0.2, -0.075, 0.552], [-0.03, 0, 0, 0.1, 0.08, 0.76]]; // Lage der fuenf Turmteile wie in Turm.zeige
const STUETZ = [[-0.162, 0.092], [0.162, 0.092], [0.034, 0.092], [-0.096, 0.092], [0.162, -0.08], [-0.03, 0.092], [0.098, 0.092], [0.162, 0.006], [-0.162, 0.006], [0.055, -0.08], [-0.055, -0.08]];
function anbau(o) {
  const g = new THREE.Group(); g.position.y = TH; const T = []; STUETZ.forEach(([x, z], i) => { const B = new Bau(o.W); stein(B, [0.055, EH, 0.055], FA[(i * 5 + 0) % 6]); T.push({ n: B.fertig(), p: v3(x, PL + EH / 2, z), oben: EH / 2, r: [0, 0, 0] }); });
  let y = 0; GR.forEach(([x, , z, ry, rz, h], i) => { if (i) { const B = new Bau(o.W), k = HK; let hoch = h * k;
    if (i === 1) { for (const [q, c] of [[0, 0xe2362c], [1, 0xf4564a]]) B.geo('glanz', new THREE.CylinderGeometry(0.36 * k, 0.36 * k, 0.2 * k - 0.004, 30), { p: [0, (0.1 + q * 0.2) * k, 0], c }); hoch = 0.4 * k; }
    if (i === 2) { B.geo('glanz', new THREE.SphereGeometry(0.33 * k, 26, 12, 0, 6.2832, 0, 1.5708), { s: [1, 1.16, 1], c: 0xe8c078 }); B.geo('glanz', new THREE.CylinderGeometry(0.33 * k, 0.33 * k, 0.004, 26), { p: [0, 0.002, 0], c: 0xe8c078 }); hoch = 0.38 * k; }
    if (i === 3) { B.geo('glanz', new THREE.CylinderGeometry(0.11 * k, 0.16 * k, 0.14 * k, 24), { p: [0, 0.07 * k, 0], c: 0x9a5426 }); B.geo('glanz', new THREE.SphereGeometry(0.2 * k, 26, 18), { p: [0, 0.32 * k, 0], c: 0x2f8ee0 }); }
    if (i === 4) { const s = (b, hh, c, X, Y, r = 0) => stein(B, [b * k, hh * k, 0.2 * k], c, [X * k, Y * k, 0], [0, 0, r]); s(0.56, 0.2, 0x4fb85e, 0.06, 0.24); s(0.13, 0.15, 0x4fb85e, -0.16, 0.075); s(0.13, 0.15, 0x4fb85e, 0.24, 0.075); s(0.17, 0.3, 0x58c468, -0.2, 0.47, 0.12); s(0.32, 0.17, 0x4fb85e, -0.32, 0.66); B.geo('glanz', new THREE.ExtrudeGeometry(new THREE.Shape([[-0.1, 0.34], [0.3, 0.34], [0.14, 0.7]].map(([a, b]) => new THREE.Vector2(a * k, b * k))), { depth: 0.09 * k, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004 }).translate(0, 0, -0.045 * k), { c: 0xff8a2a }); }
    const w = -KIPPWINKEL * -1, X = x * k, Y = y * k; T.push({ n: B.fertig(), p: v3(X * Math.cos(w) - Y * Math.sin(w), Y * Math.cos(w) + X * Math.sin(w), z * k), oben: hoch, r: [0, ry, rz + w], gross: i }); } y += h; });
  T.forEach((q) => { q.g = new THREE.Group(); q.g.add(q.n); g.add(q.g); q.g.position.copy(q.p); q.g.rotation.set(...q.r); }); o.dazu(g); g.userData.T = T; return g;
}
// Haufen schwankt ganz leicht wie der grosse Turm
const schwankt = (A, t, w = 1) => A.userData.T.forEach((q) => { if (q.gross) { const d = w * q.gross * 0.006 * Math.sin(t * 2.6 + q.gross * 0.5); q.g.position.x = q.p.x + d * 0.6; q.g.rotation.z = q.r[2] + d; } });
function steinschachtel(o, { b = 0.44, h = 0.25, t = 0.26 } = {}) { const g = new THREE.Group(), B = new Bau(o.W); for (const s of [-1, 1]) { B.geo('farbe', rund(b, h, 0.014, 0.012, 0.004), { p: [0, h / 2, s * (t / 2 - 0.007)], c: 0x2f6fc0 }); B.geo('farbe', rund(t, h, 0.014, 0.012, 0.004).rotateY(Math.PI / 2), { p: [s * (b / 2 - 0.007), h / 2, 0], c: 0x285fa8 }); } B.kasten('farbe', [b - 0.03, 0.01, t - 0.03], [0, h * 0.6, 0], { c: 0x1c3f78 }); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.4) / 11); stein(B, [0.05, 0.1, 0.05], FA[(i * 5) % 6], [Math.cos(a) * r * (b / 2 - 0.05), h * 0.86 + 0.012 * Math.sin(i * 3), Math.sin(a) * r * (t / 2 - 0.045)], [1.2 + i, i * 0.9, 0.4 * Math.sin(i)]); } g.add(B.fertig()); const T = zeichenschild(o.W, b * 0.95, h * 0.86, { leucht: 0.25 }); T.position.set(0, h / 2, t / 2 + 0.012); g.add(T); o.dazu(g); return g; }
const FRAU = { sonne: [-0.4, 0.7, 0.6] };

// 14: auf Tischhoehe hinter dem Maennchen, ihr riesiges Gesicht unter dem Dach
export function dach(R, plan, S) {
  const o = raum(R), cam = new Kamera(50), sc = o.scene, H = haus(o), f = new Koerper(LOOKS3.frau, FRAU), { dach: D, m } = H.userData; sc.add(f.g); lose(o, [[[0.33, 0.027, 0.2], [0.055, 0.055, 0.15], 0xe8453c, 0.7], [[-0.36, 0.027, 0.17], [0.055, 0.055, 0.15], 0x9a5fd8, 1.25], [[0.4, 0.027, -0.05], [0.055, 0.055, 0.15], 0x4fb85e, 1.4], [[-0.4, 0.027, -0.14], [0.055, 0.055, 0.15], 0xff8a2a, 0.3], [[0.28, 0.027, 0.33], [0.055, 0.055, 0.15], 0x2f8ee0, 1.9], [[-0.23, 0.027, 0.32], [0.055, 0.055, 0.15], 0xffc62a, 0.25]]);
  const t1 = plan.an('wackliges') - 0.1, t2 = plan.an('reparieren'), tief = (t) => { const s = f.s, p = v3(-0.02 + 0.02 * Math.sin(t * 1.3), 0, -1.28), d = v3(0.02, 0, 1).normalize(); return [s, p, d]; };
  return { scene: sc, look: o.look, cam, zeige(t) {
    cam.stelle([[S.ab, [0.3, TH + 0.12, 1.3], [0, TH + 0.16, 0], 50], [S.bis, [0.03, TH + 0.14, 0.93], [0.0, TH + 0.15, 0], 50]], t, { wackeln: 0.003 });
    // Dach: haengt etwas schief auf dem einen Stein, kippelt nach dem Tippen gefaehrlich
    const u = Math.max(0, t - t1), vor = 1 - weich(t1 - 0.75, t1 - 0.35, t), w = t > t1 ? Math.exp(-u * 0.75) * Math.sin(u * 8.2) : 0.62 * vor * Math.sin((t - S.ab) * 7.4 + 0.9), ru = 0.012 * Math.sin(t * 2.3); D.rotation.set(0.05 + 0.35 * ru + 0.07 * w, 0.02 * w, -0.075 + ru - 0.085 * w); m.rotation.z = 0.05 * w; m.rotation.x = 0.03 * Math.sin(t * 2);
    const [s, p, d] = tief(t), tipp = weich(t1 - 0.55, t1 - 0.12, t) * (1 - weich(t1 + 0.1, t1 + 0.5, t)), auf = weich(t2 + 0.15, t2 + 0.75, t), stups = Math.max(0, 1 - Math.abs(t - t1) / 0.12) * 0.012, ecke = D.localToWorld(v3(0.27, DT, 0.12)).add(v3(0.0, 0.035 - stups, -0.02));
    const rL = v3(0.36, TH + 0.035, -0.35), rR = v3(-0.36, TH + 0.035, -0.35), hl = rL.clone().lerp(ecke.clone().add(v3(0.03, 0.11, -0.03)), tipp), schreck = weich(t1 + 0.12, t1 + 0.3, t);
    hl.y += 0.12 * Math.sin(Math.PI * klemm(tipp)) * (1 - tipp); const kn = kniet3(s, p, d, { lehn: 0.78 - 0.04 * schreck, tief: 0.34 + 0.02 * schreck + 0.006 * Math.sin(t * 2.4), hand: { l: hl, r: rR }, blick: v3(0.0 + 0.05 * w, TH + 0.12, 0.9), kopfvor: 0.02, kippt: 0.05 * Math.sin(t * 1.1) + 0.06 * w, pol: { al: v3(1, -0.2, -0.2), ar: v3(-1, -0.2, -0.2) } });
    const st = steht3(s, p.clone().add(v3(0, 0, 0.2)), d, { lehn: 0.25, hand: { l: v3(0.3, TH + 0.14, -0.3), r: v3(-0.3, TH + 0.14, -0.3) }, blick: v3(0, TH + 0.1, 0.1) }), G = mische3(kn, st, auf);
    f.zeige({ ...G, gesicht: t < t1 + 0.1 ? { augen: 'gross', brauen: 'hoch', mund: t < t1 - 0.5 ? 'laecheln' : 'klein', blick: [0.25 * Math.sin(t * 1.7), 0.1] } : t < t2 ? { augen: 'weit', brauen: 'keine', maul: 0.45 + 0.2 * Math.abs(w), froh: 0 } : { augen: 'offen', brauen: 'skeptisch', mund: 'schief' }, zeig: tipp > 0.05 ? { l: v3(-0.15, -1, 0.1) } : {}, finger: tipp > 0.05 ? { r: v3(0.3, 0, 1) } : { l: v3(-0.2, 0, 1), r: v3(0.2, 0, 1) }, handnormale: { l: tipp > 0.05 ? v3(0, 0.2, -1) : UP.clone(), r: UP.clone() } }, cam, t); o.zeige(t, cam);
  } };
}

// 15: schraeg von oben halb um den Tisch; Stuetze um Stuetze, immer schneller
export function stuetzen(R, plan, S) {
  const o = raum(R), cam = new Kamera(48), sc = o.scene, H = haus(o), A = anbau(o), f = new Koerper(LOOKS3.frau, FRAU), sch = steinschachtel(o); sc.add(f.g); sch.position.set(-0.46, TH, 0.12); sch.rotation.y = -0.12; const T = A.userData.T, n = T.length, t0 = plan.an('Auch da') + 0.22, t1 = plan.ende('etwas dran') + 0.62; H.userData.dach.rotation.set(0, 0, 0);
  lose(o, [[[0.42, 0.027, 0.16], [0.055, 0.055, 0.15], 0xe8453c, 0.5], [[0.52, 0.027, 0.02], [0.055, 0.055, 0.15], 0x4fb85e, 1.4], [[0.4, 0.027, -0.12], [0.055, 0.055, 0.15], 0xff8a2a, 0.3], [[0.6, 0.027, 0.22], [0.055, 0.055, 0.15], 0x2f8ee0, 1.1], [[0.36, 0.027, 0.32], [0.055, 0.055, 0.15], 0x9a5fd8, 0.9]]);
  const Z = T.map((_, i) => (i < n - 4 ? t0 + (t1 - 0.92 - t0) * (i / (n - 5)) ** 0.72 : t1 - 0.24 * (n - 1 - i))), GN = v3(0.14, 0.72, -0.6), faellt = new THREE.Group(), FB = new Bau(o.W); stein(FB, [0.055, 0.15, 0.055], 0xe8453c); faellt.add(FB.fertig()); o.dazu(faellt); const tf = t1 + 0.28, ruhe = { l: v3(-0.34, TH + 0.33, 0.06), r: v3(-0.52, TH + 0.33, 0.08) };
  const hand = (k, t) => { const L = T.map((q, i) => i).filter((i) => (i % 2 || T[i].gross ? 'l' : 'r') === k); let v = ruhe[k].clone(), i0 = null; for (let j = 0; j < L.length; j++) { const i = L[j], b = Z[i], a = j ? Z[L[j - 1]] : b - 0.55, m = misch(a, b, 0.48), nimm = T[i].gross ? GN : ruhe[k], ziel = A.localToWorld(T[i].p.clone()).add(v3(0, T[i].oben + 0.045, -0.01)); if (t >= a && t < m) { const von = j ? A.localToWorld(T[L[j - 1]].p.clone()).add(v3(0, T[L[j - 1]].oben + 0.045, -0.01)) : nimm, u = weich(a, m, t); v = von.clone().lerp(nimm, u); v.y += 0.07 * Math.sin(u * Math.PI); } else if (t >= m && t < b) { const u = weich(m, b, t); v = nimm.clone().lerp(ziel, u); v.y += 0.1 * Math.sin(u * Math.PI); if (T[i].gross) v.x += 0.22 * Math.sin(u * Math.PI); i0 = i; } else if (t >= b && j === L.length - 1) { const u = weich(b, b + 0.3, t); v = ziel.lerp(k === 'l' ? v3(-0.02, 1.2, -0.58) : v3(-0.8, 1.22, -0.5), u); } } return [v, i0]; };
  return { scene: sc, look: o.look, cam, zeige(t) {
    const a = misch(0.98, -0.3, weich(S.ab - 0.4, S.bis + 0.5, t)), r = 2.25; cam.stelle([[0, [r * Math.sin(a) - 0.12, 2.0, r * Math.cos(a) - 0.05], [-0.24, 1.02, -0.12], 50]], t, { wackeln: 0.003 }); A.updateMatrixWorld(true);
    const [hl, il] = hand('l', t), [hr, ir] = hand('r', t), stolz = weich(t1 + 0.05, t1 + 0.3, t); T.forEach((q, i) => { const im = i === il ? hl : i === ir ? hr : null; q.g.visible = t >= Z[i] || !!im; if (im) q.g.position.copy(A.worldToLocal(im.clone())).add(v3(0, -q.oben - 0.045, 0.01)); else { const h = stoss(t, Z[i], 0.16, 9); q.g.position.copy(q.p).add(v3(0, 0.004 * Math.abs(h), 0)); } q.g.rotation.set(...q.r); }); if (t > t1) schwankt(A, t, stolz);
    H.userData.dach.rotation.set(0.05 * (t < Z[0] ? 1 : 0.4 * stoss(t, Z[0], 0.3, 6)), 0, -0.05 * (1 - weich(Z[1] - 0.08, Z[1], t)));
    const s = f.s, p = v3(-0.4, 0, -0.72), d = v3(0.16, 0, 1).normalize(), eile = Math.sin(t * 9) * 0.02 * (1 - stolz), ziel = hr.clone().lerp(hl, misch(0.5, 1, weich(Z[n - 5], Z[n - 4], t))), G = steht3(s, p, d, { lehn: 0.16 - 0.2 * stolz + 0.01 * Math.sin(t * 3), hand: { l: hl, r: hr }, blick: ziel.clone().lerp(v3(0, 1.15, 0), 0.4).lerp(cam.position.clone(), stolz), kippt: 0.1 * stolz + eile, pol: { al: v3(1, -0.4, -0.3), ar: v3(-1, -0.4, -0.3) } });
    f.zeige({ ...G, gesicht: stolz > 0.5 ? { augen: 'strahlend', brauen: 'hoch', maul: 0.4, froh: 1, roetung: 0.4 } : t < plan.an('viele') ? { augen: 'offen', brauen: 'hoch', mund: 'laecheln' } : { augen: 'gross', brauen: 'wuetend', mund: 'zaehne' }, finger: { l: stolz > 0.5 ? v3(0.5, 1, 0.2) : v3(-0.3, -0.5, 1), r: stolz > 0.5 ? v3(-0.5, 1, 0.2) : v3(0.3, -0.5, 1) }, handnormale: { l: stolz > 0.5 ? v3(0, 0, 1) : v3(0, 1, 0.4), r: stolz > 0.5 ? v3(0, 0, 1) : v3(0, 1, 0.4) } }, cam, t);
    // ein Stein faellt ihr vom Aermel auf den Tisch und kippt um
    const u = klemm((t - tf) / 0.24), k = weich(tf + 0.24, tf + 0.42, t); faellt.visible = t > t1 + 0.12; const ae = G.hand.l.clone().lerp(G.h.clone().add(v3(0.15, 0.4, 0)), 0.45).add(v3(0, 0.1, 0.02)); faellt.position.copy(ae.lerp(v3(0.43, TH + misch(0.075, 0.028, k), 0.0), Math.min(1, u))); if (u < 1) faellt.position.y = misch(ae.y, TH + 0.075, 0) + 0.0; faellt.position.y = u < 1 ? misch(G.hand.l.y + 0.02, TH + 0.075, u * u) : TH + misch(0.075, 0.028, k) + 0.02 * Math.abs(stoss(t, tf + 0.24, 0.2, 6)); faellt.rotation.set(0, 0.3, u * 0.3 + k * 1.27); o.zeige(t, cam);
  } };
}

// ---------- 16 und 17 teilen sich eine Kamerafahrt: Kamera(16) = Tisch + HK * (Kamera(17) - Turmfuss) ----------
const FAHRT = (plan) => { const a = plan.an('Den einfacheren') - 0.06, c = plan.an('Welchen'), e = plan.an('Eine Minute') - 0.06; return (t) => { const u = t < c ? misch(0.86, 0, weich(a - 0.5, c + 0.9, t) / weich(a - 0.5, c + 0.9, c)) : -0.26 * weich(c - 0.35, e + 0.4, t) + 0.26 * weich(c - 0.35, e + 0.4, c); return u; }; };
const KOPFLAGE = v3(-0.44, 0.13, -2.75); // Kopfmitte vom Kameraort aus, in beiden Einstellungen gleich
const blickpunkt = (fuss, k, u) => { const c = v3(-0.12 + 0.1 * u, 1.26 - 0.5, 5.35 + u), z = v3(-0.14, 0.9, 0); return [fuss.clone().addScaledVector(c, k), fuss.clone().addScaledVector(z, k)]; };
const denkt = (plan, t, k) => ({ kippt: 0.2 + 0.05 * Math.sin(t * 1.4), augen: 'offen', blick: [0.75, 0.5 + 0.2 * Math.sin(t * 1.9)] , brauen: 'skeptisch', mund: Math.sin(t * 2.3) > 0.5 && !k ? 'schief' : 'klein' });

// 16: sie gruebelt vor dem hohen Haufen
export function gruebelt(R, plan, S) {
  const o = raum(R), cam = new Kamera(50), sc = o.scene; haus(o).userData.dach.rotation.set(0, 0, 0); const A = anbau(o), f = new Koerper(LOOKS3.frau, FRAU), F = FAHRT(plan); sc.add(f.g); A.userData.T.forEach((q) => (q.g.visible = true)); const c0 = blickpunkt(v3(0, TH, 0), HK, 0)[0];
  lose(o, [[[0.33, 0.027, 0.2], [0.055, 0.055, 0.15], 0xe8453c, 0.7], [[0.45, 0.027, 0.08], [0.055, 0.055, 0.15], 0x4fb85e, 1.4], [[-0.34, 0.027, 0.24], [0.055, 0.055, 0.15], 0xff8a2a, 0.3], [[0.24, 0.027, 0.34], [0.055, 0.055, 0.15], 0x2f8ee0, 1.9]]);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const [c, z] = blickpunkt(v3(0, TH, 0), HK, F(t)); cam.stelle([[0, c.toArray(), z.toArray(), 50]], t, { wackeln: 0 }); schwankt(A, t);
    const s = f.s, kopf = c0.clone().add(KOPFLAGE), d = v3(0.42, 0, 1).normalize(), D = denkt(plan, t), hoch = kopf.y - 0.8 * s, p = v3(kopf.x, 0, kopf.z), kinn = kopf.clone().addScaledVector(d, 0.2).add(v3(0.03, -0.29 + 0.006 * Math.sin(t * 2.2), 0.0)), tippen = 0.012 * Math.max(0, Math.sin(t * 7));
    const G = steht3(s, p, d, { ab: 0.7 - hoch / s + 0.004 * Math.sin(t * 2.2), lehn: 0.0, hand: { r: kinn, l: v3(-0.12, TH + 0.05 + tippen, -0.36) }, blick: v3(0.02, 1.5, 0.35), kippt: D.kippt, pol: { ar: v3(-0.8, -1, 0.2), al: v3(0.6, -0.8, -0.2) } });
    f.zeige({ ...G, gesicht: { augen: D.augen, brauen: D.brauen, mund: D.mund, blick: D.blick }, finger: { l: v3(0.4, 0, 1) }, handnormale: { l: UP.clone() }, zeig: { r: v3(0.25, 0.95, 0.1) } }, cam, t); o.zeige(t, cam);
  } };
}

// ---------- Aula mit fertigem Turm ----------
export const KLATSCH = (plan, t) => { const t0 = plan.an('Eine Minute') + 0.2, d = 0.46, u = (t - t0) / d; return u < 0 ? [0, 0] : [Math.max(0, Math.sin((u % 1) * Math.PI)), Math.exp(-(u % 1) * 5)]; }; // [Haende auf/zu 0..1, Schlag]
// 17: aus dem kleinen Haufen wird der grosse Turm, die Lehrerin haelt den Kopf genauso schief
export function welchen(R, plan, S) {
  const o = aulaort(R, { schatten: 5, kraft: 2.2, hemi: 1.5, fokus: [0, 0, 0.8] }), cam = new Kamera(50), sc = o.scene; aula(o); kulisse(o, { loch: true, p: [-1.6, 0, -4.55] }); const b = new Buehne(o), T = new Turm(o, b), k = new Koenig(o), l = new Koerper(LOOKS3.lehrerin, { sonne: [-0.45, 0.7, 0.55] }), F = FAHRT(plan); o.dazu(k.g); sc.add(l.g); b.zeige(zustand(S.ab, plan)); const fuss = b.auflage.localToWorld(v3(0.52, 0, -0.02)), c0 = blickpunkt(fuss, 1, 0)[0], staub = lichtstaub(60, [-2, 2.6, 0.2, 3.4, -2, 3], { gross: 0.011, k: 0.6 }); sc.add(staub);
  return { scene: sc, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan), [c, z] = blickpunkt(fuss, 1, F(t)); cam.stelle([[0, c.toArray(), z.toArray(), 50]], t, { wackeln: 0 }); b.zeige(Z); T.zeige(Z, { wackel: 1.0 + 1.6 * weich(S.ab + 0.2, S.ab + 0.7, t) * Math.sin(t * 1.1) ** 2 }); setzeKoenig(k, Z, { auge: [0.35, 0.35] });
    const s = l.s, kopf = c0.clone().add(KOPFLAGE), d = v3(0.42, 0, 1).normalize(), D = denkt(plan, t, 1), p = v3(kopf.x, 0, kopf.z), kinn = kopf.clone().addScaledVector(d, 0.2).add(v3(0.03, -0.29 + 0.006 * Math.sin(t * 2.2), 0)), auf = weich(S.bis - 0.75, S.bis - 0.4, t);
    const G = steht3(s, p, d, { hand: { r: kinn, l: p.clone().add(v3(0.16, 0.95, 0.2)) }, blick: p.clone().add(v3(0.6, 1.72, 1.4)), kippt: D.kippt * (1 - 0.6 * auf), pol: { ar: v3(-0.8, -1, 0.2), al: v3(0.9, -0.6, -0.4) } });
    l.zeige({ ...G, gesicht: { augen: auf > 0.4 ? 'weit' : D.augen, brauen: auf > 0.4 ? 'keine' : D.brauen, mund: auf > 0.4 ? 'o' : D.mund, blick: D.blick }, zeig: { r: v3(0.25, 0.95, 0.1) }, finger: { l: v3(-0.7, 0.1, 0.6) }, handnormale: { l: v3(0, 0.3, 1) } }, cam, t); staub.userData.zeig(t); o.zeige(t, cam);
  } };
}
// 18: von hinter dem Turm in den klatschenden Saal, dann herum auf ihr eingefrorenes Laecheln; die Hand hinter dem Ruecken winkt den Papa weg
const SITZ = v3(-0.02, 0, 2.95);
export function klatscht(R, plan, S) {
  const o = aulaort(R, { sonne: [-5, 8, 6], kraft: 1.9, hemi: 1.45, schatten: 7, fokus: [0.8, 0, 0.6] }), karte1 = o.K.sun.shadow.mapSize.set(1024, 1024), cam = new Kamera(56), sc = o.scene; aula(o, { klavier: false, matten: false, reihen: 8, saal: true, vorhang: true, plakat: false }); aulatuer(o); kulisse(o, { loch: true, p: [-1.6, 0, -4.55] }); const b = new Buehne(o), T = new Turm(o, b), k = new Koenig(o), l = new Koerper(LOOKS3.lehrerin, { sonne: [-0.45, 0.7, 0.55] }), pa = new Koerper(LOOKS3.papa, { sonne: [-0.45, 0.7, 0.55] }); o.dazu(k.g); sc.add(l.g, pa.g);
  const P = publikum(o, plaetze({ bis: 8, halb: 5, frei: (x, r) => r === 0 && Math.abs(x - SITZ.x) < 0.45 }), { stimmung: 'jubel' }), staub = lichtstaub(90, [-2, 3, 0.2, 3.4, -2, 3], { gross: 0.011, k: 0.6 }), ts = plan.an('Saal klatscht'); sc.add(staub);
  return { scene: sc, look: { ...o.look, vig: 0.32 }, cam, zeige(t) {
    const Z = zustand(t, plan), [auf, schlag] = KLATSCH(plan, t), u = weich(S.ab - 0.5, S.bis - 0.55, t), a = misch(-0.12, 2.3, u), rr = misch(3.5, 2.35, u), mi = v3(misch(0.95, 1.4, u), 0, misch(0, 0.5, u)); // Bogen aussen rechts herum
    cam.stelle([[0, [mi.x + rr * Math.sin(a) + 0.1, misch(1.95, 1.5, u), mi.z - rr * Math.cos(a)], [misch(0.95, 1.33, u), misch(1.25, 1.2, u), misch(1.2, 0.4, u)], misch(58, 50, u)]], t, { wackeln: 0.004, schlag: schlag * 0.05 }); const hopp = 0.03 * Math.abs(Math.sin(klemm(schlag, 0, 1) * Math.PI)); b.zeige(Z); T.zeige(Z, { wackel: 1.7 }); T.teile.forEach((q, i) => (q.position.y += hopp * (0.25 + i * 0.3))); setzeKoenig(k, Z, { auge: [0.5 * Math.sin(t * 6.8), 0.1] });
    P.userData.stimmung?.('jubel'); P.userData.zeig?.(t); P.userData.klatsch?.(t, auf); P.position.y = 0.018 * auf;
    const s = l.s, p = v3(1.5, 0, 0.42), d = v3(0.1, 0, 1).normalize(), w = Math.sin(t * 21), wink = v3(1.27 + 0.03 * w, 1.06 + 0.05 * w, 0.08), v = v3(2.1, 1.12 + 0.03 * Math.sin(t * 5), 0.72), H = steht3(s, p, d, { hand: { l: v, r: wink }, blick: u > 0.55 ? cam.position.clone().lerp(v3(0.6, 1.5, 4), 0.25) : v3(0.4, 1.4, 4), kippt: 0.05 * Math.sin(t * 2.6), lehn: -0.03, y: 0, pol: { ar: v3(-1, 0.1, -0.5), al: v3(0.9, -0.8, -0.2) } });
    l.zeige({ ...H, gesicht: { augen: t > S.bis - 1.0 && t < S.bis - 0.55 ? 'weit' : 'gross', brauen: 'hoch', mund: 'grinsen', blick: [t > S.bis - 1.0 && t < S.bis - 0.5 ? -0.9 : 0.1 * Math.sin(t * 3), 0], roetung: 0.3 }, kopfopt: { schweiss: weich(ts, ts + 0.8, t) }, finger: { r: v3(-0.35 + 0.3 * w, -1, -0.5), l: v3(0.25 + 0.12 * Math.sin(t * 9), 1, 0.2) }, handnormale: { r: v3(0, 0.3, -1), l: v3(0, 0, 1) } }, cam, t);
    // Papa huscht geduckt zu seinem Platz und setzt sich
    const g = weich(S.ab - 0.35, S.ab + 1.55, t), sp = pa.s, von = v3(0.55, 0, 1.35), zu = SITZ.clone().add(v3(0, 0, -0.3)), pp = von.clone().lerp(zu, g), dl = zu.clone().sub(von).normalize(), dreh = weich(S.ab + 1.45, S.ab + 1.85, t), sitzt = weich(S.ab + 1.7, S.ab + 2.1, t), dp = dl.clone().lerp(v3(0.12, 0, -1), dreh); dp.x += 0.7 * Math.sin(dreh * Math.PI); dp.normalize(); const li = seite(dp), schl = 0.05 + 0.2 * auf, KL = (q) => pp.clone().addScaledVector(dp, 0.42 * sp).addScaledVector(li, q * schl * sp).setY((0.98 - 0.14 * sitzt) * sp);
    const HP = steht3(sp, pp.clone().addScaledVector(dp, -0.12 * sitzt), dp, { gang: g < 0.985 ? g * 2.4 : undefined, schritt: 0.32, lehn: 0.18 * (1 - sitzt), ab: 0.06 + 0.24 * sitzt, hand: { l: KL(1), r: KL(-1) }, blick: dreh > 0.5 ? v3(0.9, 1.5, 0) : pp.clone().addScaledVector(dl, 3).setY(1.2) }); pa.zeige({ ...HP, gesicht: { augen: sitzt > 0.5 ? 'strahlend' : 'offen', brauen: 'hoch', maul: 0.35, froh: 1 }, finger: { l: dp.clone().add(v3(0, 0.6, 0)), r: dp.clone().add(v3(0, 0.6, 0)) }, handnormale: { l: li.clone().negate(), r: li.clone() } }, cam, t); staub.userData.zeig(t); o.zeige(t, cam);
  } };
}

const an = (w, n) => (plan) => plan.an(w, n) - 0.06;
export const einstellungen4 = [
  { id: 'dach', ab: an('In einem echten Versuch'), bau: dach }, { id: 'stuetzen', ab: an('Auch da bauten'), bau: stuetzen }, { id: 'gruebelt', ab: an('Den einfacheren Trick'), bau: gruebelt },
  { id: 'welchen', ab: (plan) => plan.an('Welchen'), bau: welchen }, { id: 'klatscht', ab: an('Eine Minute noch'), bau: klatscht },
];
export const TEIL4 = einstellungen4;
