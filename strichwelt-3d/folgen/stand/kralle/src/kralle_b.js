// Hilfen fuer die zweite Haelfte der Folge "kralle" (Sekunde 29 bis Ende): Wege, geparkter Wagen, leuchtende Krallen, Falschparker
import * as THREE from 'three';
import { klemm, weich, misch, stoss, gang, requisite, note, canvasTex, V, Figur, LOOKS, LICHT, variante, PASSANTEN, Kralle, Fahrzeug } from './kralle_hilfe.js';
import { schwung } from './fahrten.js';
import { scheine } from './aussen_basis.js';
import { parkende } from './aussen_verkehr.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';

// Dales Wagen genau vor der Buehnentuer (x 5,06 bis 6,94): dicht an der Wand, die Tuer schlaegt ans Blech. Gemeinsam fuer alle Szenen ab 'one rainy night'
export const WP = [6.1, 0.14, 7.95], WR = -0.17;
// Winkel weich drehen, immer den kurzen Weg
export const drehe = (a, b, u) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * u; };
export const zurKamera = (p, cam) => Math.atan2(-(cam.position.z - p[2]), cam.position.x - p[0]);
// Gelb der Kralle leuchtet im Dunkeln nach, damit sie die hellste Farbe im Bild ist
export const gelbHell = (kr, u) => { kr.gelb.emissive.setRGB(0.045 + 0.62 * u, 0.016 + 0.36 * u, 0.0 + 0.01 * u); kr.gelb.emissiveIntensity = 0.5 + 0.35 * u; };
const c0 = Math.cos(WR), s0 = Math.sin(WR);
export const amW = (x, y, z) => new V(WP[0] + x * c0 + z * s0, WP[1] + y, WP[2] - x * s0 + z * c0);
export const RADP = amW(1.45, 0.37, -0.82); // Mitte des linken Vorderrads, dort sitzt die Kralle
export const vomWagen = (dx, dz) => [RADP.x + dx, 0.14, RADP.z + dz];

// Gehweg einer Figur: K = [[Zeit, x, z], ...] weich durchlaufen; liefert Ort, Blickwinkel, Schrittphase
export function laufweg(K, { g = 1, rennt = false, y = 0.14 } = {}) {
  const Q = K.map(([t, x, z]) => [t, [x, z]]), t0 = K[0][0], t1 = K[K.length - 1][0], p = (T) => schwung(Q, klemm(T, t0, t1), { ruheAn: true, ruheAus: true }), n = Math.max(2, Math.ceil((t1 - t0) * 60)), L = [0];
  for (let i = 1; i <= n; i++) { const a = p(t0 + ((i - 1) / n) * (t1 - t0)), b = p(t0 + (i / n) * (t1 - t0)); L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  return (T) => { const u = klemm((T - t0) / (t1 - t0)) * n, i = Math.min(n - 1, Math.floor(u)), weg = L[i] + (L[i + 1] - L[i]) * (u - i), a = p(T - 0.04), b = p(T + 0.04), q = p(T), d = Math.hypot(b[0] - a[0], b[1] - a[1]); return { p: [q[0], y * weich(5.25, 5.5, q[1]), q[1]], weg, nach: Math.atan2(-(b[1] - a[1]), b[0] - a[0]), v: d / 0.08, geht: d / 0.08 > 0.25, laufphase: gang(weg, rennt, g) }; };
}
// Fahrweg eines Wagens: x(T), z(x) -> Lage samt Richtung
export const fahrlage = (x, z, d = 0.15) => ({ x, z: z(x), r: -Math.atan2(z(x + d) - z(x - d), 2 * d) });

// Eine einzelne Laterne samt Schein entfernen (raeume laesst die Instanzen stehen)
export function ohneLaterne(o, x, z, d = 0.8) { const M = new THREE.Matrix4(), v = new V(); o.scene.updateMatrixWorld(true); o.scene.traverse((m) => { if (!m.isInstancedMesh) return; for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); v.setFromMatrixPosition(M).applyMatrix4(m.matrixWorld); if (Math.abs(v.x - x) < d && Math.abs(v.z - z) < d) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); m.instanceMatrix.needsUpdate = true; } } }); }
// Leute im Regen: kleine Gruppe mit Schirmen, dunkel gekleidet; Orte [x, z, y?, 'geht'?]
export function regenleute(o, B, L) {
  const F = L.map(([x, z, y = 0.14, v = 0], i) => { const f = B.fig(PASSANTEN[(i * 3 + 1) % PASSANTEN.length], { guete: 1.1 }); return { f, x, z, y, v }; });
  return (T, cam) => { for (const q of F) { const x = q.x + q.v * T; B.stell(q.f, [x, q.y, q.z], q.v ? { haltung: 'geht', nach: q.v > 0 ? 0 : Math.PI, laufphase: gang(Math.abs(q.v) * T), arme: { r: 'schirm' }, haelt: { r: 'regenschirm' } } : { haltung: 'schirm', gier: 0.5 * Math.sin(T * 0.7 + q.x) }); } };
}

// Orange leuchtende Krallen an vielen Wagen: L = [[x,y,z, dreh]] (Radmitte, Scheibe schaut entlang dreh), an(i) 0..1
export function krallenmeer(szene, L, { r = 0.42 } = {}) {
  const T = canvasTex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.translate(128, 128); c.fillStyle = '#ffb21c'; c.strokeStyle = '#1a1420'; c.lineWidth = 11; for (const s of [1, -1]) { c.save(); c.rotate(-0.62 + (s < 0 ? Math.PI : 0)); c.fillRect(20, -24, 98, 48); c.strokeRect(20, -24, 98, 48); c.fillStyle = '#1a1420'; for (const k of [82, 100]) c.fillRect(k, -22, 7, 44); c.restore(); c.fillStyle = '#ffb21c'; } c.beginPath(); c.arc(0, 0, 66, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(0, 0, 44, 0, 7); c.lineWidth = 7; c.stroke(); });
  const m = new THREE.MeshBasicMaterial({ map: T, color: new THREE.Color(1.5, 1.25, 1.0), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), I = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.7 * r, 2.7 * r), m, L.length); I.frustumCulled = false; I.userData.kind = 'noink'; szene.add(I);
  const S = scheine(L.map((q) => [q[0], q[1], q[2], 1]), { farbe: 0xff9418, k: 0.9 }); S.frustumCulled = false; szene.add(S); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  return { g: I, S, zeige(an, halo = 1.5) { L.forEach(([x, y, z, d], i) => { const u = klemm(an(i)), k = u <= 0 ? 0 : 1 + 0.9 * Math.exp(-5 * u * 1.2) * Math.sin(u * 9); q.setFromEuler(e.set(0, d, 0)); I.setMatrixAt(i, M.compose(new V(x + 0.1 * Math.sin(d), y, z + 0.1 * Math.cos(d)), q, new V(k, k, k))); const h = u <= 0 ? 0 : halo * (1 + 1.2 * Math.exp(-u * 4)) * Math.min(1, u * 6); S.setMatrixAt(i, M.makeScale(h, h, h).setPosition(x + 0.2 * Math.sin(d), y + 0.1, z + 0.2 * Math.cos(d))); }); I.instanceMatrix.needsUpdate = S.instanceMatrix.needsUpdate = true; } };
}
// Falschparker: [{x,z,r,c,art,y}] als billige Wagen; liefert Gruppe und die Radorte links vorn (Seite s=-1) bzw. rechts vorn (s=1)
export function falschparker(o, L) {
  const g = parkende(o.W, L); o.scene.add(g); const V0 = { limo: [1.38, 0.35, 0.92], gelaende: [1.41, 0.39, 0.975], kombi: [1.41, 0.35, 0.92], pritsche: [1.62, 0.42, 1.0], laster: [3.05, 0.5, 1.2] };
  return { g, raeder: L.map((q) => { const [vx, vy, vz] = V0[q.art || 'limo'], s = q.seite ?? -1, c = Math.cos(q.r || 0), n = Math.sin(q.r || 0), z = s * (vz + 0.06); return [q.x + vx * c + z * n, (q.y || 0) + vy, q.z - vx * n + z * c, (q.r || 0) + (s < 0 ? Math.PI : 0)]; }) };
}
// Weite Welt und Leute ringsum; sperre = Handlungsort
export const welt = (o, ort, sperre, q = {}) => { fernwelt(o, { ort, ...(q.fern || {}) }); return leben(o, { ort, autos: 0, sperre, ...q }); };
export { schwung };
