// Hilfen fuer die zweite Haelfte der Folge "kralle" (Sekunde 29 bis Ende): Wege, geparkter Wagen, leuchtende Krallen, Falschparker
import * as THREE from 'three';
import { klemm, weich, misch, stoss, gang, requisite, note, canvasTex, V, Figur, Ding, LOOKS, LICHT, variante, PASSANTEN, Kralle, Fahrzeug, mische, wort, kreis } from './kralle_hilfe.js';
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
// Schrift auf der Krallenscheibe mit gleichmaessigem Abstand je nach Buchstabenbreite (sonst klafft es um jedes schmale I)
let bogenbild = null;
export const krallenschrift = (kr) => { bogenbild ??= canvasTex(512, 512, (c) => { c.translate(256, 256); c.fillStyle = '#17141a'; c.lineWidth = 9; c.strokeStyle = '#17141a'; c.beginPath(); c.arc(0, 0, 232, 0, 7); c.stroke(); c.font = '900 58px "Libre Franklin"'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [s, q] of [['DO NOT MOVE', 1], ['NICE TRY', -1]]) { const L = [...(globalThis.uebersetzt?.(s) ?? s)], B = L.map((b) => c.measureText(b).width + 5), W = B.reduce((x, y) => x + y, 0), r = 186, k = Math.min(1, (2.75 * r) / W); let x = -W / 2; L.forEach((b, i) => { c.save(); c.rotate((((x + B[i] / 2) * k) / r) * q); c.translate(0, -r * q); c.scale(k, 1); c.fillText(b, 0, 0); c.restore(); x += B[i]; }); } }); kr.schrift.material.map = bogenbild; return kr; };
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
// ---------- Weich umdrehen ----------
// Winkel "nach", bei dem eine Figur genau in die Kamera schaut; + = nach rechts im Bild gedreht
export const vorne = (cam) => { const z = new V().setFromMatrixColumn(cam.matrixWorld, 2); return Math.atan2(-z.z, z.x); };
export const bildwinkel = (nach, cam) => drehe(0, nach - vorne(cam), 1);
// Zeichenwinkel des Kopfes zu einem Bildwinkel (wie in figur.js)
export const kopfwinkel = (f) => { const s = Math.sign(f) || 1, g = Math.abs(f) * 180 / Math.PI, K = [[0, 0], [40, 36], [90, 58], [118, 68], [142, 128], [180, 180]]; let i = 0; while (i < 4 && K[i + 1][0] < g) i++; return s * misch(K[i][1], K[i + 1][1], (g - K[i][0]) / (K[i + 1][0] - K[i][0])) * Math.PI / 180; };
// wie mische(a, b, u), aber Rumpf (pa -> pb, Weltwinkel zur Kamera) und Kopf (ka -> kb, Zeichenwinkel) drehen sich dabei stetig mit, statt in der Mitte umzuspringen
export const wende = (a, b, u, [pa, pb], [ka, kb], cam) => { if (u <= 0) return a; if (u >= 1) return b; const { schaut, richtung, ...m } = mische(a, b, u); return { ...m, nach: vorne(cam) + misch(pa, pb, u), gier: misch(ka, kb, weich(0, 0.85, u)) / 1.05 }; };
// ---------- Geigenkasten: von der Buehnentuer bis zum Abgang EIN 3D-Kasten, am Griff getragen oder liegend ----------
// Punkt neben einer Figur in ihrer Ebene: x nach rechts im Bild, y hoch, tiefe zur Kamera hin
export const nebenFigur = (p, cam, x, y, tiefe = 0) => { const a = new V().setFromMatrixColumn(cam.matrixWorld, 2); a.y = 0; a.normalize(); return new V(p[0] + a.z * x + a.x * tiefe, p[1] + y, p[2] - a.x * x + a.z * tiefe); };
export const geigenkasten = () => requisite('geigenkasten', { inhalt: null, farbe: 0x74432f }); // Leder, hebt sich vom Frack ab
const GRIFF = new V(0, 0.055, 0.167), LG = 0.62;
// u = 0: haengt mit dem Griff oben an der Hand (griff), 1: liegt an ort. Liefert den Weltpunkt des Griffs
export function kastenlage(k, griff, gier, u = 0, ort = null) {
  const s = misch(1.15, 1.3, u), frei = GRIFF.clone().multiplyScalar(s).applyEuler(new THREE.Euler(-Math.PI / 2, gier, 0, 'YXZ')).negate().add(griff);
  k.scale.setScalar(s); k.rotation.set((-Math.PI / 2) * (1 - u), u > 0 ? drehe(gier, LG, u) : gier, 0, 'YXZ'); k.position.copy(ort ? frei.lerp(ort, u) : frei); k.visible = true; k.updateMatrixWorld(true); return k.localToWorld(GRIFF.clone());
}
// Vorderkante des Deckels (offen 0..1)
export const deckelkante = (k, offen, x = -0.1) => k.localToWorld(new V(x, 0.1 + 0.3 * Math.sin(offen * 1.8), -0.15 + 0.3 * Math.cos(offen * 1.8)));
// Faust als eigene Ebene VOR einem 3D-Ding: die Hand der Figur selbst laege dahinter
const faustbild = (c, z) => { kreis(c, 0, 0, 5, '#231621'); kreis(c, 0.3, -0.3, 1.6, '#efe4e8', 1.5); kreis(c, 0.55, 0.05, 0.8, '#231621', 0.65); }; faustbild.raum = 9;
export const faeuste = (B) => [0, 1].map(() => B.neu(new Ding({ was: faustbild }, { licht: 'nacht', schatten: false })));
export function zeigeFaeuste(F, P, cam, T, an = true) { const z = new V().setFromMatrixColumn(cam.matrixWorld, 2); F.forEach((f, i) => { if (!an || !P[i]) return; f.g.position.copy(P[i]).addScaledVector(z, 0.07); f.zeige({ sichtbar: true }, cam, T); }); }
export const GEIGER = { gesicht: 'gleichgueltig', nass: 0.8, blinzeln: false, licht: { ...LICHT.nacht, rand: '#ffc67c' } };
const RADM = [1.45, 0.37, -0.98];
export const amRad = () => { const z = amW(...RADM).add(new V(0.1, 0.1, -0.12)); return { l: z.clone().add(new V(0.02, -0.12, -0.16)), r: z.clone().add(new V(-0.26, 0.1, -0.02)) }; };
// Abgang nach dem Einschnappen: Kasten zu, aufstehen, rechts aus dem Bild. 'buehne' und 'vollgas' zeigen beide genau dies, damit der Szenenwechsel unsichtbar bleibt
export function geigerAb(plan) {
  const t0 = wort(plan, 'around', 50) + 0.12, W = laufweg([[t0 + 0.36, 7.45, 6.08], [t0 + 0.76, 6.95, 5.42], [t0 + 2.3, 3.8, 5.2]]), ort = new V(8.18, 0.15, 5.63);
  return { t0, zeige(T, B, G, kasten, F, cam) {
    const q = W(T), los = weich(t0, t0 + 0.1, T), zu = weich(t0 + 0.06, t0 + 0.2, T), auf = weich(t0 + 0.16, t0 + 0.4, T), geht = weich(t0 + 0.38, t0 + 0.54, T), A = amRad(), zk = zurKamera(q.p, cam) - 0.236, nach = drehe(zk, W(klemm(T, t0 + 0.42, t0 + 2.2)).nach, weich(t0 + 0.38, t0 + 0.62, T));
    const griff = kastenlage(kasten, nebenFigur(q.p, cam, -0.34, 0.74 + 0.02 * Math.sin(q.laufphase * 12.57), 0.14), nach + Math.PI, 1 - auf, ort); kasten.stelle({ offen: 1 - zu, klick1: 1 - zu, klick2: 1 - zu });
    const l = A.l.lerp(griff, los), r = A.r.lerp(deckelkante(kasten, 1 - zu), los), frei = { l: { ziel: l, vor: true } }, kniet = { haltung: 'kniet', richtung: -0.35, hand: { ...frei, r: { ziel: r, vor: true } } }, steht = { haltung: 'steht', nach, hand: frei };
    B.stell(G, q.p, { ...GEIGER, gesicht: { art: 'gleichgueltig', mund: 'laecheln' }, ...(auf < 1 ? mische(kniet, { haltung: 'steht', richtung: -0.35, hand: frei }, auf) : mische(steht, { haltung: 'geht', nach, laufphase: q.laufphase, hand: frei }, geht)) });
    zeigeFaeuste(F, [auf < 1 && los > 0.6 ? l : null, auf < 0.5 && los > 0.6 ? r : null], cam, T);
  } };
}
// Dale entsetzt neben der Kralle (Ende 'buehne', Anfang 'vollgas')
export const DALEORT = [6.75, 0.14, 6.1], entsetzt = { haltung: 'steht', arme: 'haareraufen', gesicht: { art: 'schreck', mund: 'schrei', augen: 'weit' }, nass: 0.6 };
// Gemeinsame Kamerapunkte rund um den Szenenwechsel (gleiche Nachbarn = gleiche Bahn in beiden Szenen)
export const wechselfahrt = (plan) => { const w = (s, t) => wort(plan, s, t), t = w('around', 50) + 0.06; return [[t - 0.14, [9.85, 0.9, 5.25], [7.52, 0.5, 7.36], 46], [t + 0.12, [9.8, 0.9, 5.25], [7.52, 0.5, 7.36], 46], [w('So', 51) - 0.06, [12.05, 1.5, 3.95], [6.95, 0.92, 6.75], 51.5], [w('jumps', 51) + 0.3, [11.9, 1.3, 4.3], [7.0, 0.78, 7.3], 54], [w('gas', 51.5) + 0.1, [10.85, 1.0, 4.75], [7.45, 0.68, 7.2], 57]]; };
export const wechselverkehr = (o, Verkehr) => { const vk = new Verkehr(o, [{ z: -1.6, v: -9, n: 5, art: 'limo' }, { z: -1.6, v: -9, n: 4, art: 'kombi' }, { z: 1.6, v: 9, n: 6, art: 'gelaende', frei: 48 }], { weit: 110, seed: 12 }); return { g: vk.g, vk, zeige(T) { const m = 9 * (T - 39); vk.aus = [[8 - m, 75 - m]]; vk.zeige(T, 0); } }; }; // vor der Kamera bleibt die Spur frei
export const REGENLEUTE = [[-13.6, 8.4], [-17.2, 8.2], [-18.1, 7.8], [-11.8, 7.0], [-7.5, 6.9, 0.14, -0.9], [20, -7.2, 0.14, -1.1], [2, -7.6, 0.14, 0.9], [-8, -7.3, 0.14, 0.8]];
// Kralle mit Schloss, das auch bei offenen Backen am Arm haengt
export function krallenzustand(k, u, o, T) { k.zeige(u, o, T); const c = 1 - weich(0.72, 0.94, u); k.schloss.visible = true; k.schloss.position.x = 0.245 + k.arm.position.x; k.schloss.position.y = -0.03 + 0.05 * c + k.arm.position.y; k.schloss.rotation.z = 0.5 * c; return k; }
// Weite Welt und Leute ringsum; sperre = Handlungsort
export const welt = (o, ort, sperre, q = {}) => { fernwelt(o, { ort, ...(q.fern || {}) }); return leben(o, { ort, autos: 0, sperre, ...q }); };
export { schwung };
