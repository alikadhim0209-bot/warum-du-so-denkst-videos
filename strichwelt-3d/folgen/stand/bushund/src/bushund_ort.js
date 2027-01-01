// Zwei eigene Orte der Folge "bushund": der Stadtpark (Tor, Weg, Baeume, Bank) und die Endstation (dunkler Wendeplatz, EINE Laterne, Wald).
// Ursprung = Bus bei x 0; Fahrbahn |z| < 5.4, Gehweg y 0.14 (wie in der Stadt), Tuer des Busses bei x 3.5.
import { Ort, Bau, stadtlaterne, tafel, lichtflecken, scheine, THREE } from './aussen_basis.js';
import { hecke } from './aussen_natur.js';
import { rng, newId } from './engine.js';
const GH = 0.14, { PI, cos, sin, hypot } = Math;
export function parkort(R, { stimmung = 'regen' } = {}) {
  const O = new Ort(R, { stimmung, sonne: stimmung === 'tag' ? [-10, 20, -13] : null, schatten: 24, wolkenOben: 36 }), { B, F, W, nass, dunkel } = O, Z = rng(12);
  const asp = nass ? 0x4a5466 : 0xe0dcda, geh = nass ? 0x9aa4ac : 0xf2ebe4, kies = nass ? 0xd8bc8c : 0xf4dcae, gr = nass ? 0x4f8a44 : 0x7cc050;
  B.boden('asphalt', 260, 10.8, [0, 0, 0], { c: asp }); for (const z of [-0.11, 0.11]) F.boden('farbe', 260, 0.1, [0, 0.008, z], { c: 0xffc020 });
  B.boden('farbe', 260, 120, [0, -0.02, 65.3], { c: gr }); B.boden('farbe', 260, 120, [0, -0.02, -65.3], { c: gr });
  B.kasten('beton', [260, GH, 2.7], [0, GH / 2, 6.72], { c: geh }); for (let x = -40; x < 40; x += 1.5) F.boden('farbe', 0.02, 2.6, [x, GH + 0.004, 6.72], { c: nass ? 0x3c444e : 0x7a7078 });
  // Weg durch das Tor, leicht geschwungen
  { const s = new THREE.Shape(), L = [], Q = []; for (let i = 0; i <= 24; i++) { const z = 7.9 + i * 1.3, x = 3.5 + 2.6 * sin(Math.max(0, i - 3) * 0.17), b = 1.15 + 0.01 * i; L.push([x - b, -z]); Q.push([x + b, -z]); } [...L, ...Q.reverse()].forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); B.geo('beton', new THREE.ShapeGeometry(s).rotateX(-PI / 2), { p: [0, 0.02, 0], c: kies }); }
  // Mauerpfeiler, Bogen mit Schrift, offene Fluegel, Zaun und Hecke
  const ei = 0x1d3a30; for (const k of [-1, 1]) { const x = 3.5 + k * 1.5; B.kasten('ziegel', [0.5, 2.3, 0.5], [x, GH + 1.0, 8.35], { c: 0xc06a4a }); B.kasten('beton', [0.64, 0.12, 0.64], [x, GH + 2.2, 8.35], { c: 0xf2e8d8 }); B.geo('glanz', new THREE.SphereGeometry(0.17, 20, 14), { p: [x, GH + 2.42, 8.35], c: 0xf2e8d8 });
    for (let i = 0; i < 7; i++) B.stange('metall', 0.016, [x - k * 0.25, GH, 8.5 + i * 0.17], [x - k * 0.25, GH + 1.5 + 0.06 * i, 8.5 + i * 0.17], { c: ei }); for (const y of [0.25, 1.35]) B.stange('metall', 0.02, [x - k * 0.25, GH + y, 8.5], [x - k * 0.25, GH + y, 9.55], { c: ei });
    const l = 42; B.in({ p: [x + k * (l / 2 + 0.25), 0, 8.5] }, () => hecke(B, l, 1.05, 0.55, [0, 0.05, 0], { c: nass ? 0x4f9440 : 0x66b040, seed: k + 3 })); }
  const bo = new THREE.TorusGeometry(1.5, 0.045, 10, 40, PI); bo.scale(1, 0.42, 1); B.geo('metall', bo, { p: [3.5, GH + 2.3, 8.35], c: ei });
  { const T = tafel(2.5, 0.52, [['STADTPARK', 1]], { grund: '#2c8a52', farbe: '#ffffff', rand: '#ffffff', leucht: 0.28, doppel: true }); T.position.set(3.5, GH + 2.5, 8.3); T.rotation.y = PI; O.dazu(T); }
  // Bank am Weg, Parklaterne
  B.in({ p: [5.7, 0, 11.6], r: [0, PI - 0.5, 0] }, () => { for (let i = 0; i < 4; i++) B.kasten('farbe', [1.7, 0.05, 0.1], [0, 0.46, -0.18 + i * 0.12], { c: 0xb8743c }); for (let i = 0; i < 3; i++) B.kasten('farbe', [1.7, 0.1, 0.04], [0, 0.62 + i * 0.14, 0.24], { c: 0xb8743c }); for (const x of [-0.7, 0.7]) B.kasten('metall', [0.06, 0.95, 0.42], [x, 0.46, 0.05], { c: 0x26302e }); });
  const LP = [stadtlaterne(B, [1.55, 0, 11.4], { nacht: nass || dunkel, h: 2.9 }), stadtlaterne(B, [6.9, 0, 17], { nacht: nass || dunkel, h: 2.9 })]; if (nass) O.dazu(scheine(LP.map((q) => [...q, 1.1]), { farbe: 0xffd49a, k: 0.5 }));
  const T = []; for (const [x, z, s, t] of [[0.2, 10.6, 0.95, 'kugel'], [7.6, 10.8, 0.9, 'kugel'], [-4, 11.4, 1.0, 'kugel'], [-8.5, 10.5, 0.9, 'kugel'], [12, 11, 1, 'kugel'], [-0.9, 16, 0.9, 'hoch'], [9.6, 15.5, 0.95, 'hoch'], [2.0, 23, 1.0, 'kugel'], [5.2, 31, 1.1, 'hoch'], [-13, 12, 0.95, 'kugel'], [17, 12, 0.95, 'kugel']]) T.push({ typ: t, x, z, s }); for (const d of [-1, 1]) for (let i = 0; i < 34; i++) { const x = -75 + i * 4.6 + Z() * 2, z = d > 0 ? 24 + Z() * 20 : -(9 + Z() * 14); if (d > 0 && Math.abs(x - 3.5) < 4) continue; T.push({ typ: i % 3 ? 'kugel' : 'hoch', x, z, s: 0.85 + 0.4 * Z() }); }
  for (let i = 0; i < 9; i++) T.push({ typ: 'busch', x: i % 2 ? 1.4 - Z() * 1.4 : 5.8 + Z() * 1.5, z: 9.4 + i * 1.2, s: 0.9 + 0.5 * Z() }); O.pflanze(T, { nah: 30 }); O.wiese([{ x0: -9, x1: 2.1, z0: 8.9, z1: 20 }, { x0: 4.9, x1: 16, z0: 8.9, z1: 20 }], {});
  O.dazu(B.fertig()); O.dazu(F.fertig({ linie: false, schatten: false })); if (nass) O.spiegelboden(90, 10.5, { p: [0, 0.016, 0], grund: 0.34, pfuetzen: 0.62, w: 480 }); return O;
}
export function wendeplatz(R) {
  const O = new Ort(R, { stimmung: 'regennacht', schatten: 24 }), { B, F } = O, Z = rng(5);
  B.geo('asphalt', new THREE.CircleGeometry(17, 64).rotateX(-PI / 2), { p: [0, 0, 0], c: 0x4a5466 }); B.boden('asphalt', 90, 7, [-55, -0.004, 0], { c: 0x4a5466 }); B.boden('farbe', 260, 260, [0, -0.03, 0], { c: 0x2c4434 });
  const r = new THREE.RingGeometry(16.9, 17.3, 64).rotateX(-PI / 2); B.geo('beton', r, { p: [0, 0.03, 0], c: 0x8a949c }); const ge = new THREE.RingGeometry(12.2, 12.32, 64, 1, 0.3, 5.6).rotateX(-PI / 2); F.geo('farbe', ge, { p: [0, 0.01, 0], c: 0xe6eef2 });
  const q = stadtlaterne(B, [-5.6, 0, 7.2], { nacht: true, h: 4.3 }); O.dazu(O.nachts(lichtflecken([[-5.6, 6.9, 4.6]], { farbe: 0xffd49a, k: 0.55, y: 0.03 }))); O.dazu(O.nachts(scheine([[...q, 1.9]], { farbe: 0xffd49a, k: 0.8 }))); O.licht([q[0], q[1] - 0.3, q[2]], { k: 34, weite: 15, farbe: 0xffcf90 });
  { const T = tafel(2.3, 0.56, [['ENDSTATION', 1]], { grund: '#f4f0e4', farbe: '#1d2a3c', rand: '#1d2a3c', leucht: 0.75 }); T.position.set(-3.5, 2.75, 7.2); T.rotation.y = 2.5; O.dazu(T); for (const k of [-1, 1]) B.rohr('metall', 0.035, 0.035, 2.9, [-3.5 + k * 0.72, 1.45, 7.22 + k * 0.54], { c: 0x8a949c }); }
  B.in({ p: [-7.6, 0, 7.6], r: [0, PI, 0] }, () => { for (let i = 0; i < 4; i++) B.kasten('farbe', [1.6, 0.05, 0.1], [0, 0.46, -0.18 + i * 0.12], { c: 0x8a5a38 }); for (const x of [-0.65, 0.65]) B.kasten('metall', [0.06, 0.46, 0.42], [x, 0.23, 0], { c: 0x26302e }); });
  const T = []; for (let i = 0; i < 130; i++) { const a = i * 2.399, d = 20 + 26 * Z() ** 1.3, x = d * cos(a), z = d * sin(a); if (x < -12 && Math.abs(z) < 6) continue; T.push({ typ: i % 4 ? 'kiefer' : 'hoch', x, z, s: 0.8 + 0.5 * Z() }); } for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; if (cos(a) < -0.9) continue; T.push({ typ: 'busch', x: 18.3 * cos(a), z: 18.3 * sin(a), s: 1.2 + 0.6 * Z() }); } O.pflanze(T, { nah: 26 });
  O.dazu(B.fertig()); O.dazu(F.fertig({ linie: false, schatten: false })); O.spiegelboden(34, 34, { p: [0, 0.016, 0], grund: 0.34, pfuetzen: 0.62, w: 480 }); return O;
}
