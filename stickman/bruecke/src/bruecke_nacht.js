// Werkzeug fuer die Nachtszenen (Einstellungen 1 bis 13): Posen fuer Koerper3D in Weltmassen, Pinsel in der Hand, Klecks und Farbtupfer, Tolle von oben, Bodennebel, gemalte Zahl.
import * as THREE from 'three';
import { klemm, weich, misch, zitter } from './folge.js';
import { rng, canvasTex, newId } from './engine.js';
import { TUSCHE, farbe, setzeLicht, dunkler, heller, kreis, pinsel, kurve, linie } from './figur_mal.js';
import { LICHT } from './figur.js';
import { BLOOKS, Koerper3D, Teil, aufDemBauch, drehung, rohrGeo, einfarb, strick, verein, beuge, malerpinsel, KOERPER } from './bruecke_hilfe.js';
export const V = THREE.Vector3, G = 9.81, UP = new V(0, 1, 0), v3 = (x, y, z) => new V(x, y, z);
export const SK = BLOOKS.kleiner.groesse, S1 = BLOOKS.freund1.groesse, S2 = BLOOKS.freund2.groesse;

// ---------- Aussehen: Klecks am oberen Ohrrand, Farbtupfer im Haar, Tolle von oben ----------
// gesicht: { fleck 0..1 (Klecks am linken Ohr), tupfer 0..1 (Farbe im Haar), oben: 0..1 (Tolle von oben), feder, federquer }
function klecksOhr(c, S, k) {
  const p = S.k.lb(90, -3); if (p[2] < -0.3 || k <= 0) return; const L = Math.hypot(p[0], p[1]) || 1, x = p[0] * (1 + 0.1 * Math.min(1, L)), y = p[1] * 1.02, r = p[0] >= 0 ? 1 : -1, w = S.lw;
  // Haube auf dem oberen Rand, zwei Tropfen laufen herunter: das Ohr darunter bleibt ganz zu sehen
  const A = [], n = 9; for (let i = 0; i <= n; i++) { const a = (-162 + 146 * (i / n)) * (Math.PI / 180), q = 1.2 + 0.12 * Math.sin(i * 2.3); A.push([x + r * Math.cos(a) * 0.2 * q, y + Math.sin(a) * 0.25 * q]); }
  const B = []; for (let i = n; i >= 0; i--) { const a = (-150 + 128 * (i / n)) * (Math.PI / 180), q = 0.66 + 0.07 * Math.sin(i * 3.1); B.push([x + r * Math.cos(a) * 0.2 * q, y + Math.sin(a) * 0.25 * q]); }
  const nase = (a, l, b) => { const X = x + r * Math.cos(a) * 0.2, Y = y + Math.sin(a) * 0.25; return [[X - b, Y - 0.02], [X - b, Y + l * 0.7], [X, Y + l], [X + b, Y + l * 0.7], [X + b, Y - 0.02]]; }, F = [[...A, ...B], nase(-0.35, 0.24 * k, 0.042), nase(-1.5, 0.15 * k, 0.036)];
  c.save(); c.translate(x, y - 0.2); c.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); c.translate(-x, -y + 0.2); c.lineJoin = 'round';
  for (const [f, b] of [[TUSCHE, w * 1.3], ['#ffffff', 0]]) for (const Q of F) { c.beginPath(); kurve(c, Q, 3); if (b) { c.lineWidth = b; c.strokeStyle = farbe(f); c.stroke(); } c.fillStyle = farbe(f); c.fill(); }
  c.restore();
}
const TUPF = [[-30, 40, 0.075], [38, 34, 0.09], [10, 66, 0.07], [-58, 22, 0.06], [62, 48, 0.08], [-12, 30, 0.055], [25, 52, 0.05], [-45, 58, 0.085], [80, 30, 0.06], [150, 50, 0.08], [-150, 45, 0.075], [180, 65, 0.09], [120, 70, 0.06], [-110, 62, 0.07]];
function tupfer(c, S, n) { TUPF.forEach(([l, b, r], i) => { const k = klemm(n * TUPF.length - i); if (k <= 0) return; const p = S.k.lb(l, b); if (p[2] < 0.12) return; kreis(c, p[0], p[1], r * k, '#ffffff', r * k * (0.6 + 0.4 * p[2]), S.lw * 0.45); if (i % 3 === 0) kreis(c, p[0] + 0.09, p[1] + 0.05, r * 0.4 * k, '#ffffff', r * 0.4 * k, S.lw * 0.3); }); }
// Von oben gesehen zeigen die Buescheln zur Kamera; hier faechern sie sich nach vorn auf, mit Kontur auch ueber dem Haar
const FACH = [[-74, 0.92, 0.2], [70, 0.9, 0.2], [-46, 1.2, 0.23], [44, 1.16, 0.23], [-20, 1.42, 0.25], [20, 1.36, 0.25], [0, 1.62, 0.27]];
function tolleOben(c, S, look, g) {
  const v = S.k.dreh(0, 0, 1), L = Math.hypot(v[0], v[1]) || 1, w0 = Math.atan2(v[1] / L, v[0] / L), F = look.haarfarbe, lw = S.lw; c.save(); c.rotate(w0); c.translate(-0.08, 0); c.lineJoin = 'round'; const q = (g.federquer || 0) * 0.35, f = 1 + 0.22 * (g.feder || 0);
  const weg = ([a, l, d], i) => { const A = (a * Math.PI) / 180, ux = Math.cos(A), uy = Math.sin(A), l2 = l * f * (0.86 + 0.08 * Math.sin(i * 2.4)), b = uy * 0.18 + q; c.beginPath(); c.moveTo(-ux * 0.1 - uy * d, -uy * 0.1 + ux * d); c.quadraticCurveTo(ux * l2 * 0.55 - uy * d * 1.15, uy * l2 * 0.55 + ux * d * 1.15, ux * l2, uy * l2 + b); c.quadraticCurveTo(ux * l2 * 0.5 + uy * d * 1.0, uy * l2 * 0.5 - ux * d * 1.0, -ux * 0.1 + uy * d, -uy * 0.1 - ux * d); c.closePath(); return [ux, uy, l2, b, d]; };
  FACH.forEach((B, i) => { const [ux, uy, l, b, d] = weg(B, i); c.lineWidth = lw * 1.9; c.strokeStyle = farbe(TUSCHE); c.stroke(); c.fillStyle = farbe(i % 2 ? F : heller(F, 0.07)); c.fill(); pinsel(c, [[ux * 0.25 - uy * d * 0.35, uy * 0.25 + ux * d * 0.35], [ux * l * 0.55 - uy * d * 0.35, uy * l * 0.55 + ux * d * 0.35 + b * 0.3], [ux * l * 0.86, uy * l * 0.86 + b * 0.8]], 0.075, heller(F, 0.3), { a: 0.95, spitz: [0.1, 0.1] }); });
  kreis(c, -0.02, 0, 0.2, F, 0.2, 0); linie(c, [[-0.16, -0.05], [-0.05, -0.1], [0.06, -0.02], [0, 0.07], [-0.09, 0.03]], 0.03, dunkler(F, 0.5)); c.restore();
}
// Deckhaar von oben: ab rund 45 Grad Aufsicht wird die Haarkappe als geschlossene Flaeche ueber dem Kopf gezeichnet (die Frisur aus dem Baukasten kippt dort um und liesse den Kopf kahl)
const RANDHAAR = [[-180, -34], [-120, -26], [-90, -4], [-70, 11], [-52, 22], [-34, 28], [-12, 28], [12, 28], [34, 28], [52, 22], [70, 10], [90, -4], [120, -26], [180, -34]];
function haube(c, K, S, look) {
  if (K.nick < 0.8) return; const F = look.haarfarbe, P = []; for (let i = 1; i < RANDHAAR.length; i++) for (let k = 0; k < 6; k++) { const u = k / 6, l = misch(RANDHAAR[i - 1][0], RANDHAAR[i][0], u), b = misch(RANDHAAR[i - 1][1], RANDHAAR[i][1], u) + 1.4 * Math.sin(l * 0.6), p = S.k.lb(l, b); if (p[2] < 0) { const n = Math.hypot(p[0], p[1]) || 1; P.push([(p[0] / n) * 1.0, (p[1] / n) * 1.0]); } else P.push([p[0], p[1]]); }
  c.save(); c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.lineJoin = 'round'; c.fillStyle = farbe(F); c.fill(); c.lineWidth = S.lw * 0.9; c.strokeStyle = farbe(TUSCHE); c.stroke(); c.clip(); const v = S.k.dreh(0, 0, 1), w = Math.atan2(v[1], v[0]);
  c.rotate(-w * 0); pinsel(c, [[-0.78, -0.3], [-0.6, -0.6], [-0.28, -0.8]], 0.05, heller(F, 0.55), { a: 0.9, spitz: [0.2, 0.2] }); c.globalAlpha = 0.5; for (let i = 0; i < 9; i++) { const l = -160 + i * 40, A = S.k.lb(l, 78), B = S.k.lb(l + 6, 52); if (B[2] > 0.1) linie(c, [[A[0], A[1]], [B[0], B[1]]], 0.016, heller(F, 0.16)); } c.restore();
}
export const KLEIN = { ...BLOOKS.kleiner, dazu(c, K, S) { const g = K.gesicht; haube(c, K, S, this); if (g.tupfer) tupfer(c, S, g.tupfer); if (g.oben) tolleOben(c, S, this, g); klecksOhr(c, S, g.fleck || 0); } };
export const KLEINOBEN = { ...KLEIN, tolle: false };

// ---------- Koerper ----------
function tuch(look, licht) { // Pullover und Anorak rundum: v 0 Saum .. 1 Hals
  const cv = document.createElement('canvas'), W = (cv.width = 1024), H = (cv.height = 512), c = cv.getContext('2d'), f = look.farbe, d = dunkler(f, 0.45); setzeLicht(LICHT[licht]); c.fillStyle = farbe(f); c.fillRect(0, 0, W, H); const y = (v) => H * (1 - v), B = (a, b, fa) => { c.fillStyle = farbe(fa); c.fillRect(0, y(b), W, y(a) - y(b)); };
  if (look.name === 'freund1') { for (let i = 0; i < 30; i++) { c.fillStyle = farbe(d, 0.55); c.fillRect((i + 0.5) * (W / 30) - 3, 0, 6, H); } B(0.2, 0.3, dunkler(f, 0.18)); B(0.295, 0.305, TUSCHE); B(0.86, 1, dunkler(f, 0.14)); }
  else { for (const v of [0.4, 0.55, 0.85]) B(v, v + 0.012, d); B(0.66, 0.74, '#e8f4f0'); B(0.655, 0.662, TUSCHE); B(0.738, 0.745, TUSCHE); for (const u of [0, 1]) { c.fillStyle = farbe('#22303a'); c.fillRect(u * W - 9, 0, 18, H); c.fillStyle = farbe('#e9d27a'); c.fillRect(u * W - 3, 0, 6, H); } B(0.2, 0.26, dunkler(f, 0.25)); }
  B(0, 0.2, look.hose); B(0.195, 0.206, TUSCHE); return Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, anisotropy: 4 });
}
export const kleinen = (oben = false) => { const k = new Koerper3D(oben ? KLEINOBEN : KLEIN, { licht: 'laterne' }); const alt = k.zeige.bind(k); k.zeige = (o, c, t) => { k.zuletzt = o.hand; return alt(o, c, t); }; k.dm = [0, 1, 2, 3, 4].map((n) => new Teil(k, new THREE.BufferGeometry(), einfarb(n === 4 ? '#3d2a42' : '#2c1c2c', 'laterne'), 0.62)); // Hand dunkel wie alle Haende, Daumen hoch: d = Richtung, quer = Richtung der eingerollten Finger, g = Groesse
  k.daumen = (hand, d, g = 1, quer = v3(1, 0, 0)) => { const a = d.clone().normalize(), s = k.s * g, w = quer.clone().addScaledVector(a, -quer.dot(a)).normalize(), P = (x, y) => hand.clone().addScaledVector(w, x * s).addScaledVector(a, y * s); k.dm.forEach((m) => (m.g.visible = g > 0.02)); const [n1, n2] = k.zuletzt.l.distanceTo(hand) < k.zuletzt.r.distanceTo(hand) ? ['l', 'r'] : ['r', 'l']; k.glied[n1].hand.g.visible = k.glied[n1].glanz.g.visible = g <= 0.02; k.glied[n2].hand.g.visible = k.glied[n2].glanz.g.visible = true; if (g <= 0.02) return;
    for (let n = 0; n < 4; n++) { const L = 0.062 - 0.005 * Math.abs(n - 1.2), y = 0.042 - n * 0.031; k.dm[n].geo(rohrGeo([P(-L - 0.019, y), P(-L - 0.01, y), P(-L, y), P(L, y), P(L + 0.01, y), P(L + 0.019, y)], [0.003, 0.014, 0.02, 0.02, 0.014, 0.003].map((r) => r * s), 10)); }
    k.dm[4].geo(rohrGeo([P(-0.045, 0.02), P(-0.045, 0.06), P(-0.05, 0.1), P(-0.066, 0.135), P(-0.072, 0.147), P(-0.075, 0.152)], [0.027, 0.026, 0.022, 0.02, 0.012, 0.003].map((r) => r * s), 10)); }; return k; };
export function freund(n) { // 1 = roter Pullover, 2 = tuerkiser Anorak
  const L = { ...BLOOKS['freund' + n] }, k = new Koerper3D(L, { licht: 'laterne' }); k.rumpf.f.material.uniforms.map.value = tuch(L, 'laterne');
  if (n === 1) for (const g of [k.glied.l, k.glied.r]) { g.aermel.f.material.uniforms.map.value = strick(L.aermel, 'laterne', 14); g.bund.f.material.uniforms.map.value = strick(dunkler(L.aermel, 0.12), 'laterne', 20); }
  k.finger = new Teil(k, new THREE.BufferGeometry(), einfarb('#231621', 'laterne'), 0);
  // Faust um einen Griff: vier Finger als Ringe um die Achse
  k.greift = (hand, achse, s = k.s) => { const F = [], q = new THREE.Quaternion().setFromUnitVectors(UP, achse); for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(0.034 * s, 0.0165 * s, 8, 16).rotateX(Math.PI / 2).applyQuaternion(q), p = hand.clone().addScaledVector(achse, (i - 1.5) * 0.029 * s); g.translate(p.x, p.y, p.z); F.push(g); } k.finger.geo(verein(F)); };
  if (n === 2) { // Kapuze: liegt als weicher Wulst im Nacken und auf dem oberen Ruecken
    k.rolle = new Teil(k, verein([new THREE.TorusGeometry(0.115, 0.05, 10, 24).rotateX(Math.PI / 2 - 0.25).translate(0, 0.0, -0.01), new THREE.SphereGeometry(0.13, 18, 12).scale(1.08, 0.95, 0.5).translate(0, -0.05, -0.115)]), einfarb(dunkler(L.farbe, 0.16), 'laterne')); const alt = k.zeige.bind(k); k.zeige = (o, cam, t) => { alt(o, cam, t); k.rolle.g.position.copy(new V(0, 0.5, 0).multiplyScalar(k.s).applyQuaternion(o.q).add(o.h)); k.rolle.g.quaternion.copy(o.q); k.rolle.g.scale.setScalar(k.s); return k; }; }
  if (n === 1) { k.rolle = new Teil(k, new THREE.TorusGeometry(0.1, 0.045, 10, 24).rotateX(Math.PI / 2), einfarb(dunkler(L.farbe, 0.1), 'laterne')); const alt = k.zeige.bind(k); k.zeige = (o, cam, t) => { alt(o, cam, t); k.rolle.g.position.copy(new V(0, 0.5, 0).multiplyScalar(k.s).applyQuaternion(o.q).add(o.h)); k.rolle.g.quaternion.copy(o.q); k.rolle.g.scale.setScalar(k.s); return k; }; }
  return k;
}
export const basis = (ax, vorn) => { const y = ax.clone().normalize(), x = y.clone().cross(vorn).normalize(), z = x.clone().cross(y); return [new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), x, z]; };
// allgemeine Haltung: h Huefte, ax Wirbelsaeule, vorn Bauchrichtung, blick Weltpunkt, kippt = Kopf zur Seite (rad)
export function haltung(s, { h, ax = UP, vorn, blick, kopfvor = 0.03, kopfab = 0, hand = {}, fuss = {}, zehe, kippt = 0, pol = {}, finger }) {
  const [q, x, z] = basis(ax, vorn), a = ax.clone().normalize(), P = (l, u, v) => h.clone().addScaledVector(x, l * s).addScaledVector(a, u * s).addScaledVector(z, v * s), kopf = P(0, 0.81 - kopfab, kopfvor), F = (blick || kopf.clone().addScaledVector(z, 2)).clone().sub(kopf).normalize(), ob = a.clone().lerp(UP, 0.6); if (Math.abs(ob.clone().normalize().dot(F)) > 0.97) ob.copy(z);
  const kq = drehung(F, ob); if (kippt) kq.multiply(new THREE.Quaternion().setFromAxisAngle(new V(0, 0, 1), kippt)); const vz = z.clone().setY(0).normalize();
  return { h: h.clone(), q, kopf, kq, hand: { l: hand.l || P(0.3, 0.0, 0.08), r: hand.r || P(-0.3, 0.0, 0.08) }, fuss: { l: fuss.l || h.clone().setY(0.06 * s).addScaledVector(x, 0.1 * s), r: fuss.r || h.clone().setY(0.06 * s).addScaledVector(x, -0.1 * s) }, zehe: zehe || { l: vz.clone().addScaledVector(x, 0.3), r: vz.clone().addScaledVector(x, -0.3) }, pol: { al: x.clone().addScaledVector(z, -0.35).add(new V(0, -0.2, 0)), ar: x.clone().negate().addScaledVector(z, -0.35).add(new V(0, -0.2, 0)), bl: vz.clone().addScaledVector(x, 0.25), br: vz.clone().addScaledVector(x, -0.25), ...pol }, finger };
}
export const seite = (d) => new V(d.z, 0, -d.x); // links von Blickrichtung d
export const steht3 = (s, p, d, o = {}) => { const l = seite(d), g = o.gang, L = (k) => { if (g === undefined) return p.clone().addScaledVector(l, k * (o.breit ?? 0.13) * s).setY(0.06 * s); const u = (((g + (k > 0 ? 0 : 0.5)) % 1) + 1) % 1, st = o.schritt ?? 0.3, x = u < 0.6 ? misch(st, -st, u / 0.6) : misch(-st, st, weich(0.6, 1, u)), y = u < 0.6 ? 0 : Math.sin(((u - 0.6) / 0.4) * Math.PI) * 0.16; return p.clone().addScaledVector(l, k * 0.12 * s).addScaledVector(d, x * s * 0.5).setY((0.06 + y) * s); }; const lehn = o.lehn || 0, ab = o.ab || 0; return haltung(s, { ...o, h: p.clone().addScaledVector(d, -lehn * 0.16 * s).setY((0.7 - ab + (g === undefined ? 0 : 0.02 * Math.cos(g * Math.PI * 4))) * s + (o.y || 0)), ax: UP.clone().multiplyScalar(Math.cos(lehn)).addScaledVector(d, Math.sin(lehn)), vorn: d.clone().add(new V(0, 0.001, 0)), fuss: { l: L(1).add(new V(0, o.y || 0, 0)), r: L(-1).add(new V(0, o.y || 0, 0)) }, zehe: { l: d.clone().addScaledVector(l, 0.25), r: d.clone().addScaledVector(l, -0.25) } }); };
// kniet auf beiden Knien, lehn = Oberkoerper nach vorn (rad)
export const kniet3 = (s, p, d, o = {}) => { const l = seite(d), F = (k) => p.clone().addScaledVector(d, -0.36 * s).addScaledVector(l, k * 0.15 * s).setY(0.05 * s), le = o.lehn ?? 0.35, z = d.clone().multiplyScalar(-0.35).add(new V(0, -1, 0)); return haltung(s, { ...o, h: p.clone().addScaledVector(d, -0.14 * s).setY((o.tief ?? 0.33) * s), ax: UP.clone().multiplyScalar(Math.cos(le)).addScaledVector(d, Math.sin(le)), vorn: d.clone().add(new V(0, 0.001, 0)), fuss: { l: F(1), r: F(-1) }, zehe: { l: z, r: z.clone() }, pol: { bl: d.clone().add(new V(0, -0.6, 0)).addScaledVector(l, 0.35), br: d.clone().add(new V(0, -0.6, 0)).addScaledVector(l, -0.35), ...(o.pol || {}) } }); };
// steif auf dem Ruecken: p = Huefte, a = Richtung zum Scheitel
export function brett3(s, p, a, { blick, hand, bieg = 0 } = {}) {
  const q = drehung(UP, a), l = new V(1, 0, 0).applyQuaternion(q), P = (x, y, z) => p.clone().addScaledVector(a, x * s).addScaledVector(l, z * s).add(new V(0, y * s, 0)), k = P(0.8, 0.03 - bieg * 0.6, 0);
  return { h: p.clone(), q, kopf: k, kq: blick ? drehung(blick.clone().sub(k), a) : q, hand: hand || { l: P(-0.1, 0.02, 0.25), r: P(-0.1, 0.02, -0.25) }, fuss: { l: P(-0.67, -bieg, 0.09), r: P(-0.67, -bieg, -0.09) }, zehe: { l: UP.clone(), r: UP.clone() }, pol: { al: l.clone(), ar: l.clone().negate(), bl: UP.clone(), br: UP.clone() } };
}
export const liegt3 = (o) => aufDemBauch(SK, o);
// Uebergang zweier Haltungen; uy = eigener Verlauf der Hoehe (Fall)
const mv = (a, b, u, uy) => new V(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * uy, a.z + (b.z - a.z) * u);
export function mische3(a, b, u, uy = u) {
  if (u <= 0) return a; if (u >= 1) return b; const paar = (k) => ({ l: mv(a[k]?.l || b[k].l, b[k]?.l || a[k].l, u, uy), r: mv(a[k]?.r || b[k].r, b[k]?.r || a[k].r, u, uy) }), P = {}; for (const k of ['al', 'ar', 'bl', 'br']) { const x = a.pol?.[k], y = b.pol?.[k]; if (x && y) P[k] = x.clone().normalize().lerp(y.clone().normalize(), u); else if (x || y) P[k] = (x || y).clone(); }
  return { ...(u < 0.5 ? a : b), h: mv(a.h, b.h, u, uy), kopf: mv(a.kopf, b.kopf, u, uy), q: a.q.clone().slerp(b.q, u), kq: a.kq.clone().slerp(b.kq, u), hand: paar('hand'), fuss: paar('fuss'), zehe: paar('zehe'), pol: P, finger: u < 0.5 ? a.finger : b.finger };
}
const E = { sanft: (u) => u * u * (3 - 2 * u), linear: (u) => u, fall: (u) => u, rein: (u) => u * u, raus: (u) => 1 - (1 - u) ** 2 };
// Schluessel [[t, haltung, art]]; art 'fall' = waagerecht gleichmaessig, Hoehe beschleunigt
export function spur3(L, t) { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const u = (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), a = L[i][2] || 'sanft', e = E[a](u); return mische3(L[i - 1][1], L[i][1], e, a === 'fall' ? u * u : e); } return L[L.length - 1][1]; }
// Ein Messschritt: liegt mit dem Kopf bei z0, drueckt sich hoch, springt eine Koerperlaenge weiter, landet bei tl. Rueckgabe Schluessel fuer spur3
export function messschritt(x, z0, t0, tl, { muede = 0, weit = KOERPER, von = null, blick } = {}) {
  const d = new V(0, 0, 1), D = tl - t0, B = (z) => blick || new V(x, 0.5, z + 3), L0 = liegt3({ x, z: z0, blick: B(z0) }), L1 = liegt3({ x, z: z0 + weit, blick: B(z0 + weit), beinhoch: 0.05 }), hz = z0 - 0.1;
  const hock = haltung(SK, { h: new V(x, 0.36 * SK, hz - 0.22), ax: new V(0, 0.75, 0.75 - 0.2 * muede), vorn: d.clone().add(new V(0, -0.5, 0)), blick: B(z0), hand: { l: new V(x + 0.25, 0.04, hz + 0.32), r: new V(x - 0.25, 0.04, hz + 0.32) }, fuss: { l: new V(x + 0.12, 0.05, hz - 0.28), r: new V(x - 0.12, 0.05, hz - 0.24) } });
  const hoch = steht3(SK, new V(x, 0, hz + 0.12), d, { lehn: 0.25 + 0.5 * muede, ab: 0.05 + 0.16 * muede, blick: B(z0), hand: muede > 0.5 ? undefined : { l: new V(x + 0.4, 1.1 * SK, hz + 0.1), r: new V(x - 0.4, 1.1 * SK, hz + 0.1) } });
  const sprung = haltung(SK, { h: new V(x, (0.82 - 0.24 * muede) * SK, z0 + 0.42 * weit), ax: new V(0, 0.55, 0.85), vorn: d.clone().add(new V(0, -0.8, 0)), blick: B(z0), hand: { l: new V(x + 0.3, 0.95 * SK, z0 + weit * 0.42 + 1.05 * SK), r: new V(x - 0.3, 0.95 * SK, z0 + weit * 0.42 + 1.05 * SK) }, fuss: { l: new V(x + 0.12, 0.32, z0 - 0.02), r: new V(x - 0.12, 0.18, z0 - 0.08) }, zehe: { l: new V(0, -1, 0.2), r: new V(0, -1, 0.2) } });
  return [[t0, von || L0], [t0 + 0.26 * D, hock], [t0 + 0.5 * D, hoch, 'raus'], [t0 + 0.72 * D, sprung, 'raus'], [tl, L1, 'fall']];
}
// Tolle, Koerper und Beine federn nach dem Aufprall (s = Zeit seit Landung)
export const nachfedern = (s, k = 1) => (s < 0 ? { feder: -0.45 * k, quer: 0, platt: 0, stauch: [0.985, 1.02], bein: 0 } : { feder: 1.1 * k * Math.exp(-3.6 * s) * Math.cos(s * 17), quer: 0.35 * k * Math.exp(-3 * s) * Math.sin(s * 13), platt: 0.9 * k * Math.exp(-14 * s), stauch: [1 + 0.15 * k * Math.exp(-12 * s), 1 - 0.16 * k * Math.exp(-12 * s)], bein: Math.max(0, 3.0 * s - 6.5 * s * s) * k });
// ---------- Pinsel in der Hand ----------
export const GRIFF = 0.4;
export function pinselwerk(o, s = 0.78) { const g = malerpinsel(o, { s }); g.lage = (spitze, achse, bieg = 0) => { const a = achse.clone().normalize(); g.position.copy(spitze); g.quaternion.setFromUnitVectors(UP, a); g.rotateY(1.2); g.userData.bieg(bieg, 0); g.griff = spitze.clone().addScaledVector(a, GRIFF * s); g.achse = a; return g.griff; }; return g; }
// Tropfen, die beim Ziehen von der Spitze spritzen; meidet das Feld des Untertitels (cam = Kamera der Landung)
export function spritzer(saat, n, bau, { cam = null, frei = null } = {}) { const R = rng(saat), L = []; let i = 0; while (L.length < n && i++ < n * 12) { const q = bau(R, L.length / n); if (cam && frei) { let gut = true; for (let s = 0; s < 1.1 && gut; s += 0.03) { const y = q.p[1] + q.v[1] * s - 4.905 * s * s; if (y < 0) { s = 9; } const p = new V(q.p[0] + q.v[0] * Math.min(s, 1.1), Math.max(0, y), q.p[2] + q.v[2] * Math.min(s, 1.1)).project(cam), X = (p.x + 1) * 540, Y = (1 - p.y) * 960; if (X > frei[0] && X < frei[2] && Y > frei[1] && Y < frei[3]) gut = false; } if (!gut) continue; } L.push(q); } return L; }
// ---------- Bodennebel: weiche Schwaden flach ueber dem Boden, ziehen mit dem Wind ----------
let NB = null;
export function bodennebel(o, L, { farbe: f = 0x7f95ea, k = 0.3, y = 0.25 } = {}) {
  NB ??= canvasTex(256, 256, (c) => { const R = rng(9); for (let i = 0; i < 30; i++) { const x = 70 + R() * 116, z = 70 + R() * 116, r = 26 + R() * 42, g = c.createRadialGradient(x, z, 0, x, z, r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); } });
  const g = new THREE.Group(); L.forEach(([x, z, b, t], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b, t).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: NB, transparent: true, depthWrite: false, opacity: k, fog: false })); m.material.color.copy(o.farbe(f)); m.position.set(x, y + 0.03 * i, z); m.userData.kind = 'noink'; m.renderOrder = 4; m.userData.w = [x, z, i]; m.layers.set(1); g.add(m); });
  o.takt.push((t) => g.children.forEach((m) => { const [x, z, i] = m.userData.w; m.position.x = x + 0.35 * t + 0.4 * Math.sin(t * 0.4 + i); m.position.z = z + 0.3 * Math.sin(t * 0.3 + i * 2); m.material.opacity = k * (0.8 + 0.2 * Math.sin(t * 0.7 + i * 1.7)); })); o.dazu(g); return g;
}
export { TUSCHE, farbe, setzeLicht, LICHT, einfarb, Teil, rohrGeo, verein, beuge, strick, drehung };
