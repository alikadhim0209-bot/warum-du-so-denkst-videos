// Die Katze von Fredonien: Grenzbeamtin mit Dienstmuetze. Eigenes Skelett, strenges Gesicht, Kontur wie die Strichfiguren.
//   const k = new Katze(); scene.add(k.g); k.zeige({ x, z, r, haltung: 'sitzt', ... }, t)
// Blick nach +x, r = rotation.y (wie Autos), Boden y = 0. Groesse 1: sitzt 0.72 m hoch (mit Muetze 0.82). Alles folgt nur aus Pose und t.
// Pose: haltung 'steht' | 'sitzt' | 'liegt' | 'schleicht' | 'aufrecht' | 'streckt' | 'springt'  oder misch: [a, b, u]
//   weg (m, Fuesse rutschen nicht), gang 'geht' | 'rennt'
//   dreh (Kopf zur Seite, + = links/-z), nick (+ hoch), neig, kopfvor, blick [vorn, hoch], lid 0..1, braue -1..1 (1 streng), auf 0..1 (Maul), gaehn 0..1
//   pfote: { l: [x,y,z,u], r: [...] } Ziel im Katzenraum (Groesse 1), schwanz 'legt' | 'hoch' | 'peitscht' | 'haengt', wut 0..1 (Buckel, dicker Schwanz)
import * as THREE from 'three';
import { mesh, newId, canvasTex } from './engine.js';
import { Schlauch, teil, kontur } from './gartenland_kontur.js';
const V = THREE.Vector3, S = Math.sin, C = Math.cos, PI = Math.PI, kl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, x) => { const u = kl((x - a) / (b - a || 1e-6)); return u * u * (3 - 2 * u); }, mi = (a, b, u) => a + (b - a) * u, ein = (a) => a - Math.floor(a);
const FELL = new THREE.Color(0xf08a2c), STREIF = new THREE.Color(0xb9561a), WEISS = new THREE.Color(0xfff4e4);
// Gelenke: h Huefte, m Ruecken, b Brust, k Kopf; vf/hf Vorder-/Hinterfuss x; kn Keule sichtbar 0..1; bo Bauchbreite
const HALT = {
  steht: { h: [-0.2, 0.27], m: [-0.02, 0.31], b: [0.17, 0.29], k: [0.33, 0.47], vf: 0.19, hf: -0.2, keule: 0.55, br: 1 },
  sitzt: { h: [-0.1, 0.125], m: [-0.045, 0.27], b: [0.055, 0.385], k: [0.1, 0.6], vf: 0.13, hf: 0.03, keule: 1, br: 1.08 },
  liegt: { h: [-0.2, 0.11], m: [-0.02, 0.145], b: [0.15, 0.125], k: [0.27, 0.27], vf: 0.3, hf: -0.08, keule: 0.9, br: 1.12 },
  schleicht: { h: [-0.24, 0.235], m: [-0.02, 0.2], b: [0.2, 0.17], k: [0.41, 0.25], vf: 0.22, hf: -0.22, keule: 0.7, br: 0.95 },
  aufrecht: { h: [-0.03, 0.24], m: [0.0, 0.42], b: [0.035, 0.6], k: [0.07, 0.83], vf: 0.16, hf: 0.0, keule: 0.7, br: 1 },
  streckt: { h: [-0.2, 0.33], m: [0.0, 0.22], b: [0.18, 0.13], k: [0.36, 0.27], vf: 0.42, hf: -0.22, keule: 0.6, br: 0.95 },
  springt: { h: [-0.26, 0.2], m: [0, 0.29], b: [0.22, 0.34], k: [0.4, 0.46], vf: 0.42, hf: -0.46, keule: 0.35, br: 0.92 },
};
const GANG = { geht: { lang: 0.52, auf: 0.62, hub: 0.075 }, rennt: { lang: 1.15, auf: 0.42, hub: 0.12 } };
export const GANGLAENGE = GANG;
const mix = (A, B, u) => { const o = {}; for (const k in A) o[k] = Array.isArray(A[k]) ? A[k].map((v, i) => mi(v, B[k][i], u)) : mi(A[k], B[k], u); return o; };
const streifen = (c, u, w) => { c.copy(FELL); const oben = C(w), s = ss(0.45, 0.8, S(u * 34)) * ss(-0.15, 0.25, oben); c.lerp(STREIF, s * 0.95); c.lerp(WEISS, ss(-0.55, -0.8, oben) * ss(0.2, 0.5, u)); };
export class Katze {
  constructor({ gross = 1, muetze = true } = {}) {
    this.mass = gross; this.g = new THREE.Group(); this.w = new THREE.Group(); this.g.add(this.w); const id = (this.id = newId()), fm = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.9, envMapIntensity: 0.45 }), m = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, envMapIntensity: 0.45, ...o });
    this.leib = new Schlauch(fm, { N: 40, K: 32, id, k: 1, farbe: streifen });
    this.schweif = new Schlauch(fm, { N: 34, K: 16, id: newId(), k: 1, farbe: (c, u) => { c.copy(FELL).lerp(STREIF, ss(0.3, 0.7, S(u * 30)) * 0.95); if (u > 0.86) c.copy(WEISS); } });
    this.beine = ['vl', 'vr', 'hl', 'hr'].map((n) => { const b = new Schlauch(fm, { N: 20, K: 16, id, k: 0.95, farbe: (c, u) => { c.copy(FELL); if (n[0] === 'v') c.lerp(STREIF, ss(0.5, 0.8, S(u * 26)) * 0.9 * (u < 0.66 ? 1 : 0)); if (u > 0.74) c.copy(WEISS); } }); this.w.add(b.m); const p = new THREE.Group(), pg = new THREE.SphereGeometry(1, 20, 14).scale(0.058, 0.036, 0.046).translate(0.016, 0.004, 0); p.add(teil(pg, m(WEISS), id, { k: 0.95 })); for (const z of [-0.016, 0.016]) p.add(teil(new THREE.CapsuleGeometry(0.0028, 0.016, 4, 6).rotateZ(0.5), m(0x1a1016), 0, { p: [0.069, 0.004, z], kind: 'noink' })); this.w.add(p); return { n, s: n[1] === 'l' ? -1 : 1, v: n[0] === 'v', b, p }; });
    this.keulen = [-1, 1].map((s) => { const k = teil(new THREE.SphereGeometry(1, 26, 18).scale(0.125, 0.125, 0.062), m(FELL), id, { k: 0.95 }); for (let i = 0; i < 2; i++) k.add(teil(new THREE.TorusGeometry(0.062 + i * 0.036, 0.0075, 6, 16, 1.5).rotateZ(0.6).scale(1, 1, 0.5), m(STREIF), 0, { p: [0, 0.006, s * (0.056 - i * 0.012)], kind: 'noink' })); this.w.add(k); return { s, k }; });
    this.w.add(this.leib.m, this.schweif.m);
    // ---- Kopf: Ursprung Mitte, Gesicht nach +x ----
    const K = (this.kopf = new THREE.Group()); this.w.add(K); const kid = newId();
    const kg = new THREE.SphereGeometry(1, 48, 34), P = kg.attributes.position, F = new Float32Array(P.count * 3), c = new THREE.Color(); for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); c.copy(FELL); // Zeichnung: Stirnstreifen, weisse Schnauze, Backenstreifen
      if (x > 0.1 && y > 0.25) for (const q of [-0.34, 0, 0.34]) if (Math.abs(z - q * (1 - 0.3 * y)) < 0.07) c.copy(STREIF); if (Math.abs(z) > 0.72 && (Math.abs(y + 0.02) < 0.05 || Math.abs(y + 0.24) < 0.05)) c.copy(STREIF); if (x > 0.2 && y < -0.02 - Math.abs(z) * 0.25 && Math.abs(z) < 0.62) c.copy(WEISS); F.set([c.r, c.g, c.b], i * 3);
      const ba = 1 + 0.13 * Math.exp(-(((y + 0.28) / 0.32) ** 2)) * Math.abs(z); P.setXYZ(i, x * 0.138, y * 0.13 * (y > 0 ? 0.94 : 1), z * 0.172 * ba); } kg.setAttribute('color', new THREE.BufferAttribute(F, 3)); kg.computeVertexNormals(); this.schaedel = mesh(kg, fm, { oid: kid }); kontur(this.schaedel, 1); K.add(this.schaedel);
    this.ohren = [-1, 1].map((s) => { const g = new THREE.Group(), sh = (q, d) => { const h = new THREE.Shape(); h.moveTo(-0.056 * q, 0); h.quadraticCurveTo(-0.045 * q, 0.07 * q, 0.004, 0.125 * q); h.quadraticCurveTo(0.05 * q, 0.07 * q, 0.056 * q, 0); h.closePath(); return new THREE.ExtrudeGeometry(h, { depth: d, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 8 }).rotateY(PI / 2); }; g.add(teil(sh(1, 0.022), m(FELL), kid, { k: 0.95 })); g.add(teil(sh(0.6, 0.006), m(0xf7a49a), 0, { p: [0.026, 0.012, 0], kind: 'noink' })); g.position.set(-0.012, 0.085, s * 0.098); K.add(g); return { s, g }; });
    for (const s of [-1, 1]) K.add(teil(new THREE.SphereGeometry(1, 22, 16).scale(0.036, 0.036, 0.046), m(WEISS), kid, { p: [0.123, -0.05, s * 0.032], k: 0.6 }));
    K.add(teil(new THREE.SphereGeometry(1, 16, 12).scale(0.016, 0.014, 0.022), m(0xe8606a, { roughness: 0.4 }), newId(), { p: [0.158, -0.024, 0], k: 0.5 }));
    // Maul: Hoehle, Zunge, Zaehne, Kinn
    this.maul = new THREE.Group(); this.maul.position.set(0.112, -0.078, 0); this.maul.add(teil(new THREE.SphereGeometry(1, 22, 14).scale(0.03, 0.05, 0.05), m(0x5a1420), newId(), { k: 0.6 })); this.maul.add(teil(new THREE.SphereGeometry(1, 16, 10).scale(0.018, 0.022, 0.028), m(0xf2808a), 0, { p: [0.02, -0.02, 0], kind: 'noink' })); for (const s of [-1, 1]) this.maul.add(teil(new THREE.ConeGeometry(0.0075, 0.03, 8).rotateX(PI), m(0xffffff), 0, { p: [0.027, 0.018, s * 0.022], kind: 'noink' })); K.add(this.maul);
    this.kinn = teil(new THREE.SphereGeometry(1, 18, 12).scale(0.034, 0.021, 0.036), m(WEISS), kid, { p: [0.11, -0.088, 0], k: 0.6 }); K.add(this.kinn);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = new V(0.135, -0.046 - i * 0.008, s * 0.055), e = new V(0.12, -0.022 - i * 0.032, s * (0.235 - i * 0.012)), q = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(e, 0.5).add(new V(0.03, 0.01, 0)), e); K.add(teil(new THREE.TubeGeometry(q, 10, 0.0022, 5), m(0x1a1016), 0, { kind: 'noink' })); }
    // Augen: gruen, senkrechte Pupille, schwere Lider
    this.augen = [-1, 1].map((s) => { const a = new THREE.Group(), r = 0.046; a.position.set(0.094, 0.022, s * 0.064); a.rotation.y = -s * 0.34; a.scale.set(0.72, 1, 1); const ball = teil(new THREE.SphereGeometry(r, 28, 20), m(0xf4f7c8, { roughness: 0.25, emissive: 0xffffff, emissiveIntensity: 0.1 }), newId(), { k: 0.6 }); a.add(ball); const e = new THREE.Group(); e.add(teil(new THREE.SphereGeometry(r * 1.015, 28, 14, 0, 6.3, 0, 0.86).rotateZ(-PI / 2), m(0x6fc24a, { roughness: 0.25, emissive: 0x3f8f20, emissiveIntensity: 0.25 }), 0, { kind: 'noink' })); const pu = teil(new THREE.SphereGeometry(r * 1.03, 24, 14, 0, 6.3, 0, 0.62).rotateZ(-PI / 2), m(0x08070b, { roughness: 0.2 }), 0, { kind: 'noink' }); e.add(pu); a.add(e); const gl = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); gl.userData.kind = 'noink'; gl.position.set(0.041, 0.017, -0.012); a.add(gl);
      const hk = (f, q) => { const g = new THREE.Group(); g.add(teil(new THREE.SphereGeometry(r * q, 28, 14, 0, 6.3, 0, PI / 2), m(f, { side: THREE.DoubleSide }), newId(), {})); a.add(g); return g; }; const lid = hk(0xd9741f, 1.085), ul = hk(0xf3dcc4, 1.06); ul.children[0].rotation.x = PI; const kante = teil(new THREE.TorusGeometry(r * 1.085, 0.0042, 6, 30, PI).rotateX(PI / 2), m(0x0b080d), 0, { kind: 'noink' }); lid.add(kante); kante.rotation.y = PI / 2;
      const b = new THREE.Group(); b.add(teil(new THREE.CapsuleGeometry(0.0095, 0.062, 5, 10).rotateX(PI / 2), m(0x1a1016), newId(), {})); K.add(a, b); return { s, a, e, pu, lid, ul, b, gl }; });
    // Dienstmuetze
    if (muetze) { const M = (this.muetze = new THREE.Group()), bl = m(0x1f3a78), go = m(0xf2c22e, { roughness: 0.35 }), sw = m(0x15151d, { roughness: 0.25 }); const pr = [[0.088, 0], [0.09, 0.03], [0.124, 0.058], [0.132, 0.072], [0.12, 0.084], [0.06, 0.096], [0, 0.099]].map((q) => new THREE.Vector2(...q)); M.add(teil(new THREE.LatheGeometry(pr, 40), bl, newId(), { k: 0.9 })); M.add(teil(new THREE.CylinderGeometry(0.0925, 0.0915, 0.024, 40, 1, true), m(0xc8302a, { side: THREE.DoubleSide }), newId(), { p: [0, 0.016, 0] }));
      const sg = new THREE.CylinderGeometry(0.098, 0.13, 0.016, 30, 1, false, PI / 2 - 1.05, 2.1).translate(0.026, 0, 0); const sch = teil(sg, sw, newId(), { k: 0.7 }); sch.rotation.z = -0.28; sch.position.set(0, 0.002, 0); M.add(sch); M.add(teil(new THREE.SphereGeometry(1, 18, 12).scale(0.01, 0.021, 0.021), go, newId(), { p: [0.108, 0.05, 0], k: 0.5 })); K.add(M); }
  }
  zeige(p = {}, t = 0) {
    const s = this.mass * (p.s ?? 1), A = p.misch ? mix(HALT[p.misch[0]], HALT[p.misch[1]], ss(0, 1, p.misch[2])) : HALT[p.haltung || (p.weg !== undefined ? 'steht' : 'sitzt')], W = this.w; this.g.position.set(p.x || 0, p.y || 0, p.z || 0); this.g.rotation.set(0, p.r || 0, 0); this.g.scale.setScalar(s); W.rotation.set(p.roll || 0, 0, p.kipp || 0);
    const at = 0.006 * S(t * 2.4), wut = p.wut || 0, g = GANG[p.gang || 'geht'], gehend = p.weg !== undefined, ph = gehend ? p.weg / (g.lang * s) : 0, wipp = gehend ? 0.012 * S(ph * 2 * TAU_) : 0, renn = gehend && p.gang === 'rennt' ? S(ph * TAU_) : 0;
    const hv = A.h, mv = A.m, bv = A.b, off = (A.k[0] - bv[0]), y0 = wipp + (p.hoch || 0);
    const H = new V(hv[0] - 0.02 * renn, hv[1] + y0 + 0.02 * renn, 0), M = new V(mv[0], mv[1] + y0 + at + wut * 0.13 + 0.02 * Math.abs(renn), 0), B = new V(bv[0], bv[1] + y0 + at - 0.02 * renn, 0), kx = A.k[0] + (p.kopfvor || 0), ky = A.k[1] + y0 + at * 1.5 + (p.kopfhoch || 0), Kp = new V(kx, ky, p.kopfseit || 0);
    const ach = B.clone().sub(M).normalize(), E = B.clone().lerp(Kp, 0.5), br = A.br * (1 + at * 2);
    const Hv = H.clone().addScaledVector(M.clone().sub(H).normalize(), -0.03);
    this.leib.setze([Hv, H.clone().lerp(M, 0.5).add(new V(0, 0.012, 0)), M, B, E, Kp.clone().addScaledVector(Kp.clone().sub(E).normalize(), -0.02)], (u) => br * (u < 0.5 ? mi(0.098, 0.116, ss(0, 0.3, u)) : mi(0.116, 0.07, ss(0.58, 0.95, u))) * (1 - 0.18 * ss(0.12, 0, u)), new V(-0.35, 1, 0).normalize(), 0.86);
    // Beine
    const F = (this.fuesse = {}); this.beine.forEach((q) => {
      const z = q.s * (q.v ? 0.056 : mi(0.07, 0.105, kl(A.keule * 1.6 - 0.9))); let x = q.v ? A.vf : A.hf, y = 0.034, kipp = 0; const wurz = q.v ? new V(bv[0] + 0.005, bv[1] + y0 - 0.02, q.s * 0.056) : new V(hv[0] + 0.01, hv[1] + y0 + 0.01, q.s * 0.068);
      if (gehend) { const o = { hl: 0, vl: 0.25, hr: 0.5, vr: 0.75 }[q.n], o2 = p.gang === 'rennt' ? { hl: 0, hr: 0.1, vl: 0.5, vr: 0.6 }[q.n] : o, f = ein(ph + o2), L = g.lang; if (f < g.auf) x += L * (g.auf / 2 - f); else { const u = (f - g.auf) / (1 - g.auf), e = u * u * (3 - 2 * u); x += L * (-g.auf / 2 + g.auf * e); y += g.hub * S(u * PI); kipp = -0.7 * S(u * PI) * (1 - u) * 1.6; } }
      if (p.haltung === 'springt') { y = q.v ? 0.3 : 0.16; kipp = q.v ? 0.2 : -1.2; } if (p.haltung === 'aufrecht' && q.v) { x = 0.15; y = 0.47; } if (p.misch && q.v) { const hoch = (n) => (n === 'aufrecht' ? 0.47 : 0.034); y = mi(hoch(p.misch[0]), hoch(p.misch[1]), ss(0, 1, p.misch[2])); }
      let T = new V(x, y, z); const zi = p.pfote?.[q.n[1]]; if (q.v && zi) { const u = ss(0, 1, zi[3] ?? 1); T.lerp(new V(zi[0], zi[1], zi[2] ?? z), u); kipp = mi(kipp, zi[4] ?? 0, u); }
      const an = new V(T.x - 0.01, T.y + 0.012, T.z), d = an.clone().sub(wurz), l = d.length(), lang = q.v ? 0.3 : 0.27, kn = wurz.clone().lerp(an, 0.5), bieg = Math.sqrt(Math.max(0, (lang / 2) ** 2 - (Math.min(l, lang) / 2) ** 2)) * 0.8; const nrm = new V(-d.y, d.x, 0).normalize(); if ((q.v ? -1 : 1) * nrm.x < 0) nrm.negate(); kn.addScaledVector(nrm, bieg);
      const vis = !(A.keule > 0.85 && !q.v); q.b.m.visible = vis; if (vis) q.b.setze([wurz, kn, an], (u) => (q.v ? mi(0.05, 0.034, ss(0, 0.6, u)) : mi(0.078, 0.034, ss(0, 0.7, u))), new V(1, 0, 0)); q.p.position.copy(T); q.p.rotation.set(0, q.v ? 0 : -q.s * 0.25 * A.keule, kipp); F[q.n] = T; });
    this.keulen.forEach(({ s: q, k }) => { k.visible = A.keule > 0.3; const u = kl((A.keule - 0.3) / 0.7); k.position.set(hv[0] + mi(0.0, 0.035, u), hv[1] + y0 + mi(-0.03, -0.004, u), q * mi(0.05, 0.082, u)); k.scale.setScalar(mi(0.72, 1.02, u)); k.rotation.z = mi(0.3, 0, u); });
    // Schwanz: haengt aus der Huefte nach hinten
    const art = p.schwanz || (A.keule > 0.85 ? 'legt' : 'hoch'), sw = S(t * (art === 'peitscht' ? 7.5 : 1.7)), w0 = new V(hv[0] - 0.075, hv[1] + y0 + (A.keule > 0.85 ? -0.035 : 0.03), 0); let L;
    if (art === 'legt') L = [w0, new V(w0.x - 0.1, 0.05, 0.06), new V(w0.x - 0.06, 0.036, 0.17), new V(w0.x + 0.1, 0.036, 0.215), new V(w0.x + 0.22, 0.04 + 0.025 * Math.max(0, S(t * 2.2)), 0.19 + 0.02 * sw)];
    else if (art === 'peitscht') L = [w0, new V(w0.x - 0.11, w0.y + 0.01, 0.03 * sw), new V(w0.x - 0.2, w0.y + 0.08, 0.12 * S(t * 7.5 - 0.7)), new V(w0.x - 0.25, w0.y + 0.2, 0.17 * S(t * 7.5 - 1.4)), new V(w0.x - 0.22, w0.y + 0.31, 0.2 * S(t * 7.5 - 2.1))];
    else if (art === 'haengt') L = [w0, new V(w0.x - 0.1, w0.y - 0.02, 0), new V(w0.x - 0.18, w0.y - 0.12, 0.02 * sw), new V(w0.x - 0.26, Math.max(0.05, w0.y - 0.17), 0.04 * sw), new V(w0.x - 0.34, Math.max(0.08, w0.y - 0.13), 0.06 * sw)];
    else L = [w0, new V(w0.x - 0.09, w0.y + 0.05, 0.01 * sw), new V(w0.x - 0.12, w0.y + 0.19, 0.03 * sw), new V(w0.x - 0.1, w0.y + 0.31, 0.05 * S(t * 1.7 - 0.6)), new V(w0.x - 0.03, w0.y + 0.38, 0.07 * S(t * 1.7 - 1.2))];
    this.schweif.setze(L, (u) => (0.028 + 0.008 * S(u * 2.6)) * (1 + 1.3 * wut * S(u * 3)));
    // Kopf
    const K = this.kopf, gz = p.gaehn || 0, auf = Math.max(p.auf || 0, gz); K.position.copy(Kp); K.rotation.set(0, (p.dreh || 0), 0); K.rotateZ((p.nick || 0) + 0.38 * gz + 0.01 * S(t * 1.3)); K.rotateX(p.neig || 0);
    const bl = ein(t * 0.23 + 0.31) < 0.03 && !p.starrt ? 1 : 0, lid = Math.max(kl(p.lid ?? 0.34), bl, gz * 0.97), br2 = (p.braue ?? 0.75) * (1 - gz), bk = p.blick || [0, 0];
    for (const a of this.augen) { a.lid.rotation.z = mi(0.95, -0.35, lid); a.lid.rotation.x = -a.s * 0.3 * br2 * (1 - lid) * 0.9; a.ul.rotation.z = mi(-0.95, -0.3, Math.max(gz, kl((p.kneif || 0)))); a.e.rotation.set(0, -0.5 * bk[0], 0); a.e.rotateZ(0.42 * bk[1]); a.pu.scale.set(1, 1, mi(0.42, 1, p.pupille ?? 0.25)); a.b.position.set(0.108 - 0.006 * Math.abs(br2), 0.086 + 0.02 * (p.brauenhoch || 0) - 0.016 * Math.max(0, br2) + 0.012 * gz, a.s * 0.066); a.b.rotation.set(-a.s * 0.5 * br2, -a.s * 0.42, 0); }
    this.ohren.forEach((o) => o.g.rotation.set(o.s * (0.2 + 0.75 * (p.ohren || 0) + 0.06 * (ein(t * 0.4 + (o.s > 0 ? 0.2 : 0.7)) < 0.05 ? 1 : 0)), 0, 0.12 - 0.35 * (p.ohren || 0)));
    this.maul.scale.set(mi(0.5, 1.1, auf), mi(0.12, 1.25, auf), mi(0.55, 1, auf)); this.maul.position.y = -0.072 - 0.035 * auf; this.maul.visible = auf > 0.03; this.kinn.position.set(0.107 - 0.02 * auf, -0.088 - 0.088 * auf, 0);
    if (this.muetze) { const a = p.muetze ?? 1; this.muetze.visible = a !== 0; const v = p.muetzenflug; this.muetze.position.set(v ? v[0] : 0.012, v ? v[1] : 0.108, v ? v[2] || 0 : 0); this.muetze.rotation.set(0.0, 0, (v ? v[3] || 0 : 0) + 0.06); this.muetze.scale.setScalar(0.98); }
    return this;
  }
  // Weltpunkte
  punkt(n) { this.g.updateMatrixWorld(true); if (n === 'kopf') return this.kopf.getWorldPosition(new V()); return this.w.localToWorld(this.fuesse[n].clone()); }
  // Weltpunkt -> Katzenraum fuer pfote
  innen(v) { this.g.updateMatrixWorld(true); return this.w.worldToLocal(new V(...(v.toArray ? v.toArray() : v))).toArray(); }
}
const TAU_ = PI * 2;
// Fertige Bewegungen
export const stempelt = (s, ziel = [0.33, 0.05, 0.05]) => { const u = ein(s), h = u < 0.45 ? ss(0, 0.45, u) : 1 - ss(0.45, 0.6, u), d = u > 0.6 ? Math.exp(-(u - 0.6) * 14) : 0; return { pfote: { r: [ziel[0] - 0.02 * h, ziel[1] + 0.24 * h, ziel[2], 1, 0.5 * h] }, nick: 0.1 * h - 0.14 * d, kopfhoch: -0.012 * d, lid: 0.4 }; };
export const gaehnt = (u) => ({ gaehn: ss(0, 0.35, u) * (1 - ss(0.7, 1, u)), ohren: 0.6 * ss(0, 0.3, u) * (1 - ss(0.7, 1, u)) });
