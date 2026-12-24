// Folge Blitzer: gemeinsame Hilfen (geteilte Welten, Figur im Innenraum, Huete im Baum, eigene 3D-Teile)
import * as THREE from 'three';
import { mat, glow, mesh, canvasTex, newId, rng, Engine } from './engine.js';
import { Figur, Ding, LOOKS, variante } from './figur.js';
import { klemm, weich, misch } from './folge.js';
import { stoss as hart } from './folge.js';
// Weicher Stoss: hoechstens 4.6 Hz, damit das Bild bei 30 Bildern je Sekunde nicht von Bild zu Bild hin- und herspringt
export const stoss = (t, t0, dauer = 0.5, hz = 4.6) => 0.62 * hart(t, t0, dauer, Math.min(hz, 4.6));
export const V = THREE.Vector3;
export const u01 = (t, a, b) => klemm((t - a) / (b - a || 1e-6));
export const puls = (t, a, b, r = 0.08) => klemm((t - a) / r) * klemm((b - t) / r); // 1 zwischen a und b, weiche Flanken
export const feder = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(11 * u) * (1 - u * u * u));
export const SCHRIFT = '"Libre Franklin"';

// Eine Welt fuer mehrere Einstellungen: welt('wald', () => landstrasse(...)). Jede Einstellung haengt ihre Sachen in eine eigene Buehne.
const WELTEN = new Map();
export function welt(name, bau) {
  if (!WELTEN.has(name)) { if (WELTEN.size > 1) WELTEN.delete(WELTEN.keys().next().value); WELTEN.set(name, bau()); }
  const o = WELTEN.get(name); o.buehnen ??= []; return o;
}
export function buehne(o) { const g = new THREE.Group(); g.visible = false; o.scene.add(g); o.buehnen.push(g); g.vor = () => { for (const b of o.buehnen) b.visible = b === g; }; return g; }

// Dale trifft man in jeder Einstellung gleich an
export const DALE = LOOKS.dale, DALEB = LOOKS.daleBrille;
export const COP = variante(LOOKS.polizist, { streif: true });
export const MEDAILLE = { text: 'SAFEST DRIVER', r: 0.5 };

// Figur in einem Innenraum (cockpit): Huefte an o.punkte.huefte, Haende am Lenkrad
export function imCockpit(o, look, licht, platz = 'huefte', gr = 0.86) {
  const f = new Figur(look, { licht, groesse: gr, schatten: false, bodenschatten: false }), h = o.punkte[platz], sh = 0.42; f.g.position.set(h[0], h[1] - sh, h[2]); o.gruppe.add(f.g);
  const alt = f.zeige.bind(f);
  f.zeige = (p = {}, cam, t) => {
    if (platz === 'huefte' && !p.haltung) {
      cam.updateMatrixWorld(); const rx = new V().setFromMatrixColumn(cam.matrixWorld, 0), H = o.punkte.haende(p.lenk || 0).map((q) => new V(...(q.toArray ? q.toArray() : q))).sort((a, b) => a.dot(rx) - b.dot(rx)), frei = (k) => (p.hand && k in p.hand) || (p.haelt && typeof p.haelt === 'object' && k in p.haelt) || (p.arme && k in p.arme);
      p = { ...p, hand: { ...(frei('l') ? {} : { l: H[0] }), ...(frei('r') ? {} : { r: H[1] }), ...(p.hand || {}) } };
    }
    return alt({ haltung: platz === 'huefte' ? 'sitztamsteuer' : 'sitzt', nach: 0, sitzhoehe: sh, ...p }, cam, t);
  };
  return f;
}

// Huete, die im Baum haengen: H = [[punkt, seit?], ...]; nach der Landung kreiselt der Hut aus
export class Huete {
  constructor(eltern, orte, { licht = 'tag', gross = 1 } = {}) { this.L = orte.map((p, i) => { const d = new Ding({ hut: 'polizei' }, { licht, schatten: false }); d.g.position.copy(p); d.ort = p.clone(); d.gross = gross * (0.92 + 0.16 * ((i * 7) % 5) / 4); eltern.add(d.g); return d; }); }
  // ab(i) = Landezeit des Hutes i (Vorgabe: haengt schon immer)
  zeige(cam, t, ab = () => -9, licht) { this.L.forEach((d, i) => { const s = t - ab(i); d.g.position.copy(d.ort); d.g.position.y += s > 0 && s < 1 ? 0.12 * Math.exp(-s * 6) * Math.sin(s * 26) : 0; d.zeige({ sichtbar: s >= 0, gross: d.gross, dreh: (i % 2 ? 1 : -1) * (0.16 + 0.12 * (i % 3)) + Math.exp(-Math.max(0, s) * 2.2) * Math.sin(s * 13) * 0.7 + 0.05 * Math.sin(t * 1.9 + i * 2), ...(licht ? { licht } : {}) }, cam, t); }); }
}
// Bogenflug von a nach b mit Scheitelhoehe
export const bogen = (a, b, h, u) => new V().lerpVectors(a, b, u).add(new V(0, 4 * h * u * (1 - u), 0));

// Schnecke fuer die Leitplanke (schaut nach +x), 22 cm lang
export function schnecke() {
  const g = new THREE.Group(), leib = mat(0xe9b06a, { roughness: 0.6, emissive: 0x6a3c14, emissiveIntensity: 0.35 }), haus = mat(0xc2542c, { roughness: 0.4, emissive: 0x4a1408, emissiveIntensity: 0.4 }), id = newId(), auf = (geo, m, p, s, o = {}) => { const x = mesh(geo, m, { p, ...o }); if (s) x.scale.set(...s); g.add(x); return x; };
  auf(new THREE.CapsuleGeometry(0.03, 0.2, 6, 16).rotateZ(Math.PI / 2), leib, [0, 0.025, 0], [1, 0.8, 1], { oid: id }); auf(new THREE.CapsuleGeometry(0.026, 0.07, 6, 14), leib, [0.105, 0.075, 0], null, { oid: id }).rotation.z = -0.35; auf(new THREE.SphereGeometry(0.036, 18, 14), leib, [0.125, 0.125, 0], null, { oid: id });
  auf(new THREE.SphereGeometry(0.085, 24, 18), haus, [-0.03, 0.11, 0], [1, 1, 0.75]); { const P = []; for (let i = 0; i <= 60; i++) { const a = i * 0.24, r = 0.076 * (1 - i / 66); P.push(new V(-0.03 + Math.cos(a) * r, 0.11 + Math.sin(a) * r, 0.056 + 0.012 * (i / 60))); } for (const s of [1, -1]) { const m = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 80, 0.0055, 6), mat(0x5a1c10), { cast: false }); m.scale.z = s; g.add(m); } }
  const augen = [1, -1].map((s) => { const a = new THREE.Group(); a.position.set(0.135, 0.15, s * 0.018); a.add(mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.07, 8), leib, { p: [0.004, 0.03, 0], oid: id }), mesh(new THREE.SphereGeometry(0.02, 14, 12), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.4 }), { p: [0.006, 0.07, 0] })); const pu = mesh(new THREE.SphereGeometry(0.01, 10, 8), mat(0x0a0a10), { p: [0.02, 0.072, 0], cast: false }); a.add(pu); a.pu = pu; g.add(a); return a; });
  // schaut -1..1: Augen drehen sich zur Kamera (um y)
  g.schaut = (w) => { for (const a of augen) a.rotation.y = w; }; g.kriecht = (t) => { g.scale.set(1 + 0.08 * Math.sin(t * 9), 1 - 0.06 * Math.sin(t * 9), 1); }; return g;
}

// Siegerpodest, faehrt aus dem Boden: hoch(u)
export function podest() {
  const g = new THREE.Group(), T = (s, f) => canvasTex(256, 256, (c) => { c.fillStyle = f; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(0, 0, 256, 18); c.font = `900 190px ${SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.lineWidth = 12; c.strokeStyle = '#17121f'; c.strokeText(s, 128, 142); c.fillText(s, 128, 142); });
  const kopf = mat(0xfff6e4, { roughness: 0.6 }), K = [['2', -1.02, 0.55, '#8a93a8'], ['1', 0, 0.86, '#e8a915'], ['3', 1.02, 0.36, '#b8693a']];
  for (const [s, x, h, f] of K) { const seite = mat(new THREE.Color(f).getHex(), { roughness: 0.5 }), k = mesh(new THREE.BoxGeometry(1.0, h, 0.95), seite, { p: [x, h / 2, 0] }); g.add(k, mesh(new THREE.BoxGeometry(1.04, 0.06, 1.0), kopf, { p: [x, h, 0] })); for (const r of [0, Math.PI]) { const q = mesh(new THREE.PlaneGeometry(0.62 * Math.min(1, h / 0.6), 0.62 * Math.min(1, h / 0.6)), mat(0xffffff, { map: T(s, f), polygonOffset: true, polygonOffsetFactor: -1 }), { p: [x, h * 0.5 - 0.02, (r ? -1 : 1) * 0.478], r: [0, r, 0], cast: false, kind: 'noink' }); g.add(q); } }
  g.hoch = (u) => { g.position.y = -0.95 + 0.95 * feder(u); g.visible = u > 0; }; g.oben = 0.89; return g;
}
// Konfettikanone auf Raedern, Rohr zeigt schraeg nach +x/oben
export function kanone() {
  const g = new THREE.Group(), rot = mat(0xe0262e, { roughness: 0.35 }), gold = mat(0xffc52e, { roughness: 0.3, metalness: 0.4, emissive: 0x5a3200, emissiveIntensity: 0.4 }), dk = mat(0x2a2530), R = new THREE.Group(); R.position.set(0, 0.42, 0); R.rotation.z = 0.95; g.add(R); g.rohr = R;
  R.add(mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.95, 24).rotateZ(-Math.PI / 2), rot, { p: [0.28, 0, 0] })); for (const x of [-0.18, 0.2, 0.74]) R.add(mesh(new THREE.TorusGeometry(x > 0.7 ? 0.2 : 0.175 + x * 0.03, 0.028, 10, 28).rotateY(Math.PI / 2), gold, { p: [x, 0, 0] })); R.add(mesh(new THREE.SphereGeometry(0.155, 20, 14), rot, { p: [-0.2, 0, 0] }), mesh(new THREE.CircleGeometry(0.17, 24).rotateY(Math.PI / 2), dk, { p: [0.757, 0, 0], cast: false }));
  for (const s of [-1, 1]) { g.add(mesh(new THREE.TorusGeometry(0.27, 0.035, 10, 30), dk, { p: [-0.02, 0.3, s * 0.27] })); for (let i = 0; i < 6; i++) g.add(mesh(new THREE.BoxGeometry(0.5, 0.03, 0.03), gold, { p: [-0.02, 0.3, s * 0.27], r: [0, 0, (i * Math.PI) / 6], cast: false })); } return g;
}

// Standbild einer fertigen Szene als Zeichenflaeche: rendert mit dem Tuschelook der Engine und gibt eine Canvas zurueck
let E2 = null;
export function schnappschuss(R, scene, cam, look, { sw = 0, con = 1 } = {}) {
  const w = R.domElement.width, h = R.domElement.height;
  if (!E2 || E2.w !== w) { E2 = new Engine(w, h); E2.r.forceContextLoss?.(); E2.r.dispose(); E2.r = R; }
  E2.look(look || {}); E2.render(scene, cam); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (sw || con !== 1) x.filter = `grayscale(${sw}) contrast(${con})`; x.drawImage(R.domElement, 0, 0); return c;
}
export const bildTex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// Flugzeug ON TIME AIR: Nase nach +x, Rumpfmitte y=0, Radius 1.35, Laenge 24. tuer(u) oeffnet die vordere Tuer auf der Seite s (-1 = links z<0)
export function flugzeug({ nacht = false, seite = -1 } = {}) {
  const g = new THREE.Group(), R0 = 1.35, weiss = mat(0xf6f4fa, { roughness: 0.4, emissive: 0x8088b0, emissiveIntensity: nacht ? 0.32 : 0.14 }), blau = mat(0x2456c8, { roughness: 0.45, emissive: 0x10286a, emissiveIntensity: nacht ? 0.8 : 0.3 }), rot = mat(0xe83038, { roughness: 0.45, emissive: 0x6a1014, emissiveIntensity: 0.5 }), dk = mat(0x23222e, { roughness: 0.5 });
  const P = [[-12, 0.12, 0.75], [-11, 0.42, 0.62], [-9, 0.86, 0.36], [-7, 1.18, 0.14], [-5, 1.35, 0], [7.4, 1.35, 0], [8.8, 1.24, -0.04], [10, 0.98, -0.14], [10.9, 0.6, -0.26], [11.35, 0.22, -0.34], [11.45, 0.02, -0.35]], geo = new THREE.CylinderGeometry(1, 1, 1, 40, P.length - 1, true); { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.round((0.5 - p.getY(i)) * (P.length - 1)), [x, r, y] = P[P.length - 1 - k], a = Math.atan2(p.getZ(i), p.getX(i)); p.setXYZ(i, x, y + r * Math.sin(a), r * Math.cos(a)); } geo.computeVertexNormals(); }
  const id = newId(), rumpf = mesh(geo, weiss, { oid: id }); weiss.side = THREE.DoubleSide; g.add(rumpf);
  // Seitenbild: Fenster, Streifen, Schrift
  const F = (s) => canvasTex(2048, 420, (c, w, h) => { c.clearRect(0, 0, w, h); if (s > 0) { /* +z: Nase rechts */ } const X = (x) => (s > 0 ? ((x + 5) / 12.4) * w : (1 - (x + 5) / 12.4) * w); c.fillStyle = '#2456c8'; c.fillRect(0, h * 0.63, w, h * 0.1); c.fillStyle = '#e83038'; c.fillRect(0, h * 0.755, w, h * 0.035); for (let i = 0; i < 15; i++) { const x = X(-4.6 + i * 0.66); if (-4.6 + i * 0.66 > 4.7) continue; c.fillStyle = nacht ? '#ffd773' : '#33405e'; c.strokeStyle = '#17121f'; c.lineWidth = 7; c.beginPath(); c.roundRect(x - 24, h * 0.36, 48, 74, 22); c.fill(); c.stroke(); } c.font = `900 118px ${SCHRIFT}`; c.fillStyle = '#e83038'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ON TIME AIR', X(-0.4), h * 0.19); });
  for (const s of [1, -1]) { const q = new THREE.PlaneGeometry(12.4, 1, 1, 14), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getY(i) * 1.7 + 0.12; p.setXYZ(i, s > 0 ? p.getX(i) + 1.2 : 1.2 - p.getX(i), Math.sin(a) * (R0 + 0.012), s * Math.cos(a) * (R0 + 0.012)); } q.computeVertexNormals(); const m = mesh(q, mat(0xffffff, { map: F(s), transparent: true, roughness: 0.45, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 }), { cast: false, kind: 'noink' }); if (nacht) { m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = 0.55; } g.add(m); }
  // Cockpitscheibe
  { const q = new THREE.PlaneGeometry(1, 1, 16, 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) * 2.3, v = p.getY(i) + 0.5, x = 9.75 - v * 0.75, r = 1.05 + v * 0.17; p.setXYZ(i, x, -0.12 + r * Math.sin(Math.PI / 2 - Math.abs(a)) * 1.0, r * Math.sin(a) * 1.0); } q.computeVertexNormals(); g.add(mesh(q, mat(nacht ? 0xffdf80 : 0x2a3450, { side: THREE.DoubleSide, roughness: 0.2, emissive: nacht ? 0xffc040 : 0x101828, emissiveIntensity: nacht ? 0.8 : 0.4, polygonOffset: true, polygonOffsetFactor: -4 }), { cast: false })); }
  const platte = (pkt, d, m) => { const s = new THREE.Shape(pkt.map((q) => new THREE.Vector2(...q))), e = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); return mesh(e, m); };
  for (const s of [1, -1]) { const fl = platte([[2.2, 0], [-1.6, 0], [-4.4, 9.5], [-3.2, 9.5]], 0.16, weiss); fl.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2; fl.position.set(0.4, -0.7 + (s > 0 ? 0.16 : 0), s * 0.6); g.add(fl); const sp = platte([[0, 0], [-1.2, 0], [-1.9, 1.3], [-1.1, 1.3]], 0.08, rot); sp.position.set(-2.8, -0.64, s * 10.1); g.add(sp); const tw = mesh(new THREE.CylinderGeometry(0.52, 0.4, 2.1, 26).rotateZ(-Math.PI / 2), blau, { p: [0.4, -1.28, s * 3.9] }); g.add(tw, mesh(new THREE.TorusGeometry(0.5, 0.08, 10, 28).rotateY(Math.PI / 2), weiss, { p: [1.45, -1.28, s * 3.9] }), mesh(new THREE.CircleGeometry(0.44, 24).rotateY(Math.PI / 2), dk, { p: [1.4, -1.28, s * 3.9], cast: false })); const hl = platte([[0.3, 0], [-1.3, 0], [-2.4, 3.2], [-1.6, 3.2]], 0.1, weiss); hl.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2; hl.position.set(-9.6, 0.62, s * 0.3); g.add(hl); }
  const leit = platte([[1.6, 0], [-1.5, 0], [-2.7, 3.6], [-1.2, 3.6]], 0.14, rot); leit.position.set(-9.4, 0.95, -0.07); g.add(leit); { const m = mesh(new THREE.CircleGeometry(0.5, 28), glow(0xffffff, 0.95), { p: [-10.7, 3.1, 0.13], cast: false, kind: 'noink' }), n = m.clone(); n.rotation.y = Math.PI; n.position.z = -0.13; g.add(m, n); const zg = (z, r) => { for (const [dx, dy, w, h] of [[0, 0.14, 0.07, 0.32], [0.12, 0, 0.28, 0.07]]) g.add(mesh(new THREE.PlaneGeometry(w, h), glow(0x17121f, 1), { p: [-10.7 + (r ? -dx : dx), 3.1 + dy, z], r: [0, r, 0], cast: false, kind: 'noink' })); }; zg(0.15, 0); zg(-0.15, Math.PI); }
  // Tuer vorn (x=6.1): helles Loch, Blatt klappt nach vorn
  const T = new THREE.Group(); T.position.set(6.15, 0, 0); if (seite < 0) T.scale.z = -1; g.add(T); const loch = mesh(new THREE.PlaneGeometry(0.98, 1.95), glow(0xffd890, nacht ? 0.62 : 0.85), { p: [0, 0.06, R0 - 0.06], cast: false }), rahmen = (() => { const s = new THREE.Shape(); s.moveTo(-0.6, -0.98); s.lineTo(0.6, -0.98); s.lineTo(0.6, 1.1); s.lineTo(-0.6, 1.1); const h = new THREE.Path(); h.moveTo(-0.48, -0.9); h.lineTo(-0.48, 1.0); h.lineTo(0.48, 1.0); h.lineTo(0.48, -0.9); s.holes.push(h); return mesh(new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }), weiss, { p: [0, 0, R0 - 0.46] }); })(), blatt = mesh(new THREE.BoxGeometry(0.98, 1.94, 0.1), blau, { p: [0.49, 0.06, 0] }), an = new THREE.Group(); loch.material.side = THREE.DoubleSide; an.position.set(-0.49, 0, R0 + 0.02); an.add(blatt); T.add(rahmen, loch, an); const schwelle = mesh(new THREE.BoxGeometry(1.2, 0.08, 0.5), blau, { p: [0, -0.95, R0 + 0.15] }); T.add(schwelle);
  g.tuer = (u) => { an.position.x = -0.49 + 1.12 * u; an.position.z = R0 + 0.04 + 0.12 * Math.sin(Math.PI * u) + 0.06 * u; }; g.tuerort = [6.15, -0.88, seite * (R0 + 0.08)]; g.tuer(0);
  // Lichter
  const L = [[0.4, -1.5, 0, 0xff3030], [-3, -0.5, 10.1, 0x30ff70], [-3, -0.5, -10.1, 0xff3030], [11.2, -0.75, 0, 0xffffff]].map(([x, y, z, f]) => { const m = mesh(new THREE.SphereGeometry(0.11, 12, 10), glow(f, 2.4), { p: [x, y, z], cast: false, kind: 'noink' }); g.add(m); return m; });
  g.zeigt = (t) => { L[0].visible = (t * 2.2) % 1 < 0.35; }; return g;
}
// Stoffbahn (Brautschleppe): punkte(u) -> [x,y,z] der Mittellinie, breite(u)
export function bahn3d({ n = 44, farbe = 0xffffff } = {}) {
  const geo = new THREE.PlaneGeometry(1, 1, n, 6), m = mesh(geo, mat(farbe, { side: THREE.DoubleSide, roughness: 0.75, emissive: 0xb8b0d8, emissiveIntensity: 0.3 })), P = geo.attributes.position, U = geo.attributes.uv; m.frustumCulled = false;
  m.lege = (f, quer = [0, 0, 1]) => { for (let i = 0; i < P.count; i++) { const u = U.getX(i), v = U.getY(i) - 0.5, [x, y, z, b, w = 0] = f(u); P.setXYZ(i, x + quer[0] * v * b, y + quer[1] * v * b + w * Math.sin(v * 9 + u * 14), z + quer[2] * v * b); } P.needsUpdate = true; geo.computeVertexNormals(); }; return m;
}
// Dachschild LATE?
export function dachschild(text = 'LATE?') {
  const g = new THREE.Group(), T = canvasTex(1024, 360, (c, w, h) => { c.fillStyle = '#ffd21e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#17121f'; c.lineWidth = 22; c.strokeRect(20, 20, w - 40, h - 40); c.font = `900 270px ${SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#17121f'; c.fillText(text, w / 2, h / 2 + 18); }), hell = mat(0xffffff, { map: T, emissive: 0xffffff, emissiveMap: T, emissiveIntensity: 0.2, roughness: 0.5 });
  g.add(mesh(new THREE.BoxGeometry(1.16, 0.42, 0.24), mat(0xffc81a, { roughness: 0.5 }), { p: [0, 0.25, 0] })); for (const r of [0, Math.PI]) g.add(mesh(new THREE.PlaneGeometry(1.1, 0.386), hell, { p: [0, 0.25, r ? -0.123 : 0.123], r: [0, r, 0], cast: false, kind: 'noink' })); g.add(mesh(new THREE.BoxGeometry(0.9, 0.05, 0.3), mat(0x23222e), { p: [0, 0.03, 0] })); g.an = (k) => { hell.emissiveIntensity = 0.1 + 0.8 * k; }; return g;
}
const kopfkreis = (z, x, y, r) => { z.beginPath(); z.arc(x, y, r, 0, 7); };
// Besetzung, die es im Baukasten nicht gibt
export const BRAUT = variante(LOOKS.kaeuferin, { haar: 'dutt', haarfarbe: '#8a4a26', kleidung: 'kleid', farbe: '#fbf9ff', knoepfe: 0, guertel: null, wimpern: true, saat: 1.35, gesicht: { augen: 'weit', brauen: 'traurig', mund: 'schrei' } });
export const CHIRURG = variante(LOOKS.krankenschwester, { haar: 'kurz', haarfarbe: '#2a2a33', farbe: '#3fae9c', hose: '#2f8f82', hut: { art: 'haartuch', farbe: '#3fae9c' }, wimpern: false, saat: 2.2, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'zu' } });
export const STEWARDESS = variante(LOOKS.krankenschwester, { haar: 'dutt', haarfarbe: '#d8a040', kleidung: 'kleid', farbe: '#2456c8', guertel: '#e83038', augenringe: false, hut: null, saat: 1.1, gesicht: { augen: 'halb', brauen: 'streng', mund: 'zu' } });
// Zeichnungen am Kopf: vorne: amKopf((c) => ...), Einheit Kopfradius, Ursprung Kopfmitte, y nach unten
export const amKopf = (fn) => (c, S, L) => { c.save(); c.translate(S.kopf[0], -S.kopf[1]); c.rotate(S.kopfneig || 0); fn(c, S, L); c.restore(); };
const tusch = (c, f, lw = 0.05) => { c.fillStyle = f; c.fill(); c.lineWidth = lw; c.strokeStyle = '#17121f'; c.lineJoin = 'round'; c.stroke(); };
// Schleier mit Bluetenkranz; w = Wind -1..1 (weht nach rechts bei +)
export const schleier = (w = 0, t = 0) => amKopf((c) => { const q = 0.12 * Math.sin(t * 9), s = w >= 0 ? 1 : -1, W = Math.abs(w); c.beginPath(); c.moveTo(-0.15 * s, -1.08); c.bezierCurveTo(s * 0.9, -1.35, s * (1.1 + W * 1.1), -0.6 - W * 0.5, s * (1.15 + W * 2.0), 0.9 - W * 1.5 + q); c.bezierCurveTo(s * (1.25 + W * 1.7), 1.2 - W * 1.1 + q, s * (0.9 + W * 1.2), 1.3 - W * 0.7 - q, s * 0.78, 0.75 - W * 0.2); c.bezierCurveTo(s * 1.02, -0.1, s * 0.75, -0.8, -0.15 * s, -1.08); c.globalAlpha = 0.86; tusch(c, '#ffffff', 0.045); c.globalAlpha = 1; for (let i = 0; i < 6; i++) { const a = -2.35 + i * 0.32; c.beginPath(); c.arc(Math.cos(a) * 0.98, Math.sin(a) * 0.98, 0.13, 0, 7); tusch(c, i % 2 ? '#ff9fc0' : '#ffffff', 0.035); } });
export const mundschutz = (g = 0) => amKopf((c) => { const x = g * 0.42; c.beginPath(); c.moveTo(x - 0.52, 0.16); c.quadraticCurveTo(x, 0.02, x + 0.52, 0.16); c.quadraticCurveTo(x + 0.56, 0.62, x, 0.86); c.quadraticCurveTo(x - 0.56, 0.62, x - 0.52, 0.16); tusch(c, '#bfe6f2', 0.05); c.beginPath(); for (const y of [0.32, 0.48]) { c.moveTo(x - 0.4, y); c.quadraticCurveTo(x, y - 0.07, x + 0.4, y); } c.moveTo(x - 0.52, 0.2); c.lineTo(-0.95, 0.0); c.moveTo(x + 0.52, 0.2); c.lineTo(0.95, 0.0); c.lineWidth = 0.035; c.strokeStyle = '#4c7f92'; c.stroke(); });
// Messingwaage, 0.86 m hoch, Balken 0.8 m; stelle(w): + = rechte Schale (+x) sinkt. schale[0|1] = Gruppen (Ursprung Schalenboden)
export function waage() {
  const g = new THREE.Group(), gold = mat(0xf2b42c, { roughness: 0.28, metalness: 0.55, emissive: 0x6a3c04, emissiveIntensity: 0.5 }), dk = mat(0x4a2616, { roughness: 0.5 });
  g.add(mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.04, 36), dk, { p: [0, 0.02, 0] }), mesh(new THREE.LatheGeometry([[0, 0], [0.12, 0], [0.1, 0.03], [0.035, 0.06], [0.022, 0.12], [0.034, 0.18], [0.018, 0.24], [0.018, 0.74], [0.034, 0.77], [0.02, 0.8], [0.03, 0.83], [0, 0.86]].map((p) => new THREE.Vector2(...p)), 24), gold, { p: [0, 0.04, 0] }));
  const B = new THREE.Group(); B.position.y = 0.79; g.add(B); const P = []; for (let i = 0; i <= 20; i++) { const u = i / 10 - 1; P.push(new V(u * 0.4, 0.05 * (1 - u * u) - 0.02 * Math.abs(u), 0)); } B.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 40, 0.016, 10), gold), mesh(new THREE.SphereGeometry(0.036, 18, 14), gold, { p: [0, 0.05, 0.0] })); for (const s of [-1, 1]) B.add(mesh(new THREE.SphereGeometry(0.022, 14, 12), gold, { p: [s * 0.4, -0.02, 0] }));
  g.schale = [-1, 1].map((s) => { const S = new THREE.Group(); g.add(S); const L = 0.4, r = 0.17; S.add(mesh(new THREE.LatheGeometry([[0, 0], [0.09, 0.004], [0.14, 0.02], [r, 0.05], [r + 0.012, 0.052], [r + 0.006, 0.042], [0.145, 0.012], [0.09, -0.008], [0, -0.012]].map((p) => new THREE.Vector2(...p)), 36), gold)); for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.283 + 0.5, von = new V(Math.cos(a) * r, 0.05, Math.sin(a) * r), zu = new V(0, L, 0), m = mesh(new THREE.CylinderGeometry(0.0045, 0.0045, von.distanceTo(zu), 6), gold, { cast: false }); m.position.lerpVectors(von, zu, 0.5); m.quaternion.setFromUnitVectors(new V(0, 1, 0), zu.clone().sub(von).normalize()); S.add(m); } S.seite = s; return S; });
  g.stelle = (w, pendel = 0) => { B.rotation.z = -w; for (const S of g.schale) { S.position.set(S.seite * 0.4 * Math.cos(w), 0.79 - 0.02 - S.seite * 0.4 * Math.sin(w) - 0.4, 0); S.rotation.z = pendel; } }; g.stelle(0); return g;
}
