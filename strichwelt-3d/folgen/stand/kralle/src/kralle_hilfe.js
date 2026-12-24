// Hilfen nur fuer die Folge "kralle": Hund, Linsenzettel, Farbschirm, Buehnentuer, offenes Wartehaeuschen, Fluegelchen
import * as THREE from 'three';
import { mat, mesh, canvasTex, newId } from './engine.js';
import { klemm, weich, misch } from './folge.js';
import { Ding } from './figur.js';
import { flaeche, linie, kreis, text } from './figur_mal.js';
import { zettelBild } from './requisiten.js';
import { V, Bau, tafel, hydrant } from './aussen_basis.js';
export { klemm, weich, misch };
export const an = (a, b, t) => klemm((t - a) / (b - a || 1e-6));            // linear 0..1
export const rasch = (a, b, t) => { const u = an(a, b, t); return 1 - (1 - u) ** 3; }; // schnell los, weich an
export const fall = (a, b, t) => an(a, b, t) ** 2;                             // beschleunigt
export const feder = (a, b, t) => { const u = an(a, b, t); return u <= 0 ? 0 : 1 - Math.exp(-6 * u) * Math.cos(11 * u) * (1 - u ** 3); };
export const wahl = (t, L) => { let r = L[0][1]; for (const [z, w] of L) if (t >= z) r = w; return r; }; // harte Umschaltung

// Ebene fest vor der Linse. b, h in Bildanteilen (1 = Bildbreite bzw. -hoehe); deckend = verdeckt auch Tuschelinien
export class Linse {
  constructor(scene, material, { ordnung = 960, abstand = 0.2, kind = 'noink' } = {}) {
    this.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 8, 8), material); this.m.renderOrder = ordnung; this.m.frustumCulled = false; this.m.userData.kind = kind; this.d = abstand; scene.add(this.m); this.m.visible = false;
  }
  zeige(cam, { an = true, x = 0, y = 0, b = 1, h = 1, dreh = 0, kipp = 0, deckung } = {}) {
    this.m.visible = an; if (!an) return this; cam.updateMatrixWorld();
    const H = 2 * this.d * Math.tan((cam.fov * Math.PI) / 360), B = H * 9 / 16, f = new V(0, 0, -1).applyQuaternion(cam.quaternion), r = new V(1, 0, 0).applyQuaternion(cam.quaternion), u = new V(0, 1, 0).applyQuaternion(cam.quaternion);
    this.m.position.copy(cam.position).addScaledVector(f, this.d).addScaledVector(r, x * B).addScaledVector(u, y * H);
    this.m.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(kipp, 0, dreh)));
    this.m.scale.set(b * B, h * H, 1); if (deckung !== undefined) { this.m.material.opacity = deckung; this.m.visible = deckung > 0.003; }
    return this;
  }
}
export const farbschirm = (scene, farbe) => new Linse(scene, new THREE.MeshBasicMaterial({ color: farbe, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }), { ordnung: 985 });
// Strafzettel, der an die Linse klatscht
export function linsenzettel(scene, o = {}) {
  const t = canvasTex(720, 1120, (c, w, h) => { c.scale(720 / 256, 1120 / 400); zettelBild(c, 256, 400, { grund: '#fde9b0', betrag: '$40', ...o }); });
  return new Linse(scene, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, fog: false }), { kind: 'papier', ordnung: 700, abstand: 0.17 });
}

// Dalmatiner als Tuschefigur (Ding mit eigener Zeichnung). kopf -1..1 = Kopfschuetteln, sitzt auf Punkt g.position (Pfoten)
export function dalmatiner({ licht = 'tag', gross = 1 } = {}) {
  const Z = { k: 0, t: 0, ohr: 0 }, was = (c, z) => {
    const w = z.w * 1.15, weiss = '#fbf7f4', F = (P, f, e) => flaeche(c, P, f, w, { ecke: e ?? 0.9 }), fleck = (x, y, r, q = r) => kreis(c, x, y, r, '#2b2230', q);
    // Schwanz, Koerper sitzend von vorn/leicht seitlich
    linie(c, [[13, 26], [24, 20 + 3 * Math.sin(Z.t * 6)], [27, 8 + 4 * Math.sin(Z.t * 6)]], 5.2); linie(c, [[13, 26], [24, 20 + 3 * Math.sin(Z.t * 6)], [27, 8 + 4 * Math.sin(Z.t * 6)]], 2.6, weiss);
    F([[-9, -6], [9, -6], [15, 14], [17, 29], [-15, 29], [-13, 12]], weiss); fleck(9, 8, 3); fleck(12, 20, 3.6, 2.8); fleck(-8, 17, 2.4); fleck(2, 2, 1.8);
    for (const x of [-7, 5]) { F([[x - 3.6, 8], [x + 3.6, 8], [x + 3.8, 30], [x - 4.4, 30]], weiss); } fleck(-7, 20, 1.6); fleck(6, 15, 1.8);
    F([[-10, -7], [10, -7], [9, -1], [-9, -1]], '#d8242c', 0.5); kreis(c, 0, 0.5, 3, '#f2c23a', 3, w * 0.7);
    // Kopf
    const k = Z.k; c.save(); c.translate(0, -19); c.rotate(k * 0.12);
    for (const s of [-1, 1]) F([[s * 11, -10], [s * 20 + k * 2, -7], [s * 21 + k * 3, 6 + Z.ohr], [s * 14, 5]], '#2b2230');
    kreis(c, 0, 0, 15, weiss, 14, w); fleck(-6 + k * 5, -8, 2.6); fleck(9 + k * 4, 3, 2); fleck(2 + k * 5, -11, 1.5);
    const m = k * 7; kreis(c, m, 6, 8.4, weiss, 6.4, w * 0.9); kreis(c, m + k * 1.5, 2.6, 3.4, '#2b2230', 2.5); linie(c, [[m, 5], [m, 8]], w * 0.8); linie(c, [[m - 4, 9.6], [m, 8.2], [m + 4, 9.6]], w * 0.8);
    for (const s of [-1, 1]) { const x = s * 5.4 + k * 5.4; kreis(c, x, -3.4, 2.5, '#ffffff', 2.7, w * 0.7); kreis(c, x + k * 0.6, -2.7, 1.3, '#231621', 1.5); linie(c, [[x - 3, -5.4], [x + 3, -5.4]], w * 1.2); }
    c.restore();
  }; was.raum = 62;
  const d = new Ding({ was }, { licht }), alt = d.zeige.bind(d); d.zeige = (p, cam, t) => { Z.k = p.kopf || 0; Z.t = t; return alt({ gross: gross * 1.0, ...p }, cam, t); }; return d;
}

// Bewegliche Buehnentuer vor der festen Tuer der Stadt (seite:'konzert'). auf(u): linker/rechter Fluegel 0..1 nach aussen, dahinter warmes Licht
export function buehnentuer(o) {
  const g = new THREE.Group(), W = o.W, B = new Bau(W), F = [], z0 = 9.52; g.position.set(6, 0.14, z0); o.dazu(g);
  // Blick nach drinnen: Gang mit Notenstaender als Bild
  const t = canvasTex(380, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#ffdf9a'); q.addColorStop(1, '#c8702c'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#7a3a1e'; c.beginPath(); c.moveTo(0, h); c.lineTo(w * 0.28, h * 0.74); c.lineTo(w * 0.72, h * 0.74); c.lineTo(w, h); c.fill(); c.fillStyle = '#ffeebc'; c.fillRect(w * 0.28, h * 0.12, w * 0.44, h * 0.62); c.fillStyle = '#a8242c'; c.fillRect(w * 0.28, h * 0.12, w * 0.09, h * 0.62); c.fillRect(w * 0.63, h * 0.12, w * 0.09, h * 0.62); c.strokeStyle = '#4a2214'; c.lineWidth = 6; c.strokeRect(w * 0.28, h * 0.12, w * 0.44, h * 0.62); c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.28, h * 0.12); c.moveTo(w, 0); c.lineTo(w * 0.72, h * 0.12); c.stroke(); c.fillStyle = '#2a1a20'; c.fillRect(w * 0.46, h * 0.5, 8, h * 0.24); c.beginPath(); c.moveTo(w * 0.38, h * 0.38); c.lineTo(w * 0.58, h * 0.38); c.lineTo(w * 0.62, h * 0.52); c.lineTo(w * 0.34, h * 0.52); c.fill(); });
  const innen = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 2.46), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.25, 1.2, 1.1) })); innen.position.set(0, 1.25, -0.055); innen.rotation.y = Math.PI; g.add(innen);
  for (const s of [-1, 1]) { const f = new THREE.Group(), K = new Bau(W); f.position.set(s * 0.94, 0, -0.06); K.kasten('farbe', [0.92, 2.44, 0.07], [-s * 0.47, 1.22, 0], { c: 0x2c5a4c }); for (const z of [-0.04, 0.04]) { K.kasten('farbe', [0.62, 0.8, 0.02], [-s * 0.47, 0.75, z], { c: 0x3a7060 }); K.kasten('leucht', [0.44, 0.56, 0.02], [-s * 0.47, 1.75, z], { c: 0xffc878, l: 1.4 }); K.stange('metall', 0.022, [-s * 0.84, 0.95, z * 2], [-s * 0.84, 1.3, z * 2], { c: 0xe0c060 }); } K.fertig({ ziel: f }); g.add(f); F.push(f); }
  const l = o.licht([6, 2.0, 9.0], { k: 0, weite: 6, farbe: 0xffc070 }); l.userData.tuer = 1;
  return { g, licht: l, auf(u, v = 0) { F[0].rotation.y = -u * 1.7; F[1].rotation.y = v * 1.7; innen.visible = u + v > 0.01; l.intensity = 9 * Math.min(1, u + v); } };
}

// Wartehaeuschen ohne linke Seitenscheibe (x-), Strasse bei -z. Teile fuer die Folge selbst gebaut
export function haeuschen(o) {
  const W = o.W, g = new THREE.Group(), B = new Bau(W), c = 0x3a4550, b = 4.4; for (const x of [-b / 2, b / 2]) { B.kasten('metall', [0.09, 2.5, 0.09], [x, 1.25, 0.95], { c }); B.kasten('metall', [0.09, 2.5, 0.09], [x, 1.25, -0.95], { c }); }
  B.kasten('metall', [b + 0.4, 0.14, 2.3], [0, 2.56, 0], { c: 0x2f7fb0 }); B.kasten('metall', [b + 0.5, 0.06, 2.4], [0, 2.65, 0], { c: 0xe8eef2 }); B.kasten('leucht', [b - 0.4, 0.03, 0.2], [0, 2.47, 0], { c: 0xf2f6ff, l: 2.4 }); for (const y of [0.3, 2.3]) B.kasten('metall', [b, 0.06, 0.05], [0, y, 0.95], { c }); for (const x of [-b / 6, b / 6]) B.kasten('metall', [0.05, 2.0, 0.05], [x, 1.3, 0.95], { c }); B.fertig({ ziel: g });
  const gl = new THREE.MeshStandardMaterial({ color: 0xbfdcf4, transparent: true, opacity: 0.2, roughness: 0.05, envMapIntensity: 2, depthWrite: false }); for (const x of [-b / 3, 0, b / 3]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(b / 3 - 0.06, 1.95), gl); m.position.set(x, 1.3, 0.93); m.rotation.y = Math.PI; g.add(m); }
  const T = tafel(1.5, 0.34, [['BUS STOP', 1]], { grund: '#2f7fb0', farbe: '#fff', leucht: 0.6, px: 260 }); T.position.set(0, 2.82, -1.12); T.rotation.y = Math.PI; g.add(T); const K = new Bau(W); K.kasten('farbe', [1.6, 0.42, 0.06], [0, 2.82, -1.08], { c: 0x24506e }); K.fertig({ ziel: g });
  const L = tafel(1.3, 1.7, (c2, w, h) => { c2.fillStyle = '#ffd23a'; c2.fillRect(0, 0, w, h); c2.fillStyle = '#e0483a'; c2.beginPath(); c2.arc(w / 2, h * 0.4, w * 0.36, 0, 7); c2.fill(); c2.fillStyle = '#fff'; c2.font = `900 ${w * 0.17}px "Libre Franklin"`; c2.textAlign = 'center'; c2.fillText('PIZZA', w / 2, h * 0.43); c2.fillStyle = '#24202a'; c2.fillText('NOW', w / 2, h * 0.78); c2.fillText('HOTTER', w / 2, h * 0.9); }, { leucht: 0.6, doppel: true }); L.position.set(b / 2 - 0.02, 1.3, 0); L.rotation.y = -Math.PI / 2; g.add(L);
  const Q = new Bau(W); for (let i = 0; i < 4; i++) Q.kasten('farbe', [2.3, 0.05, 0.11], [0, 0.46, -0.19 + i * 0.13], { c: 0xb8783e }); for (let i = 0; i < 2; i++) Q.kasten('farbe', [2.3, 0.12, 0.04], [0, 0.68 + i * 0.17, 0.27 + i * 0.03], { c: 0xb8783e }); for (const x of [-0.95, 0.95]) { Q.kasten('metall', [0.06, 0.46, 0.42], [x, 0.23, 0], { c: 0x2a2e36 }); Q.kasten('metall', [0.06, 0.5, 0.05], [x, 0.68, 0.32], { c: 0x2a2e36 }); }
  o.dazu(g); const bank = Q.fertig(); o.dazu(bank); return { g, bank };
}
// Winziger Spielzeugfluegel zum Hinstellen wird aus requisite('klavierfluegel',{mass}) gebaut.
// Billiger Hotdogwagen, der hinten brennt
export function hotdogwagen(o) {
  const B = new Bau(o.W), g = new THREE.Group(); B.kasten('farbe', [1.7, 0.8, 0.85], [0, 0.8, 0], { c: 0xe8402c }); B.kasten('farbe', [1.76, 0.14, 0.9], [0, 0.98, 0], { c: 0xffd23a }); B.kasten('metall', [1.8, 0.06, 0.95], [0, 1.22, 0], { c: 0xdfe4ea }); for (const x of [-0.6, 0.6]) B.rohr('metall', 0.27, 0.27, 0.08, [x, 0.27, -0.42], { c: 0x24262e, r: [Math.PI / 2, 0, 0], n: 18 }); B.rohr('metall', 0.025, 0.025, 1.4, [0, 1.9, 0], { c: 0xf0f0f0 });
  for (let i = 0; i < 8; i++) { const a = i * 0.7854; B.geo('farbe', new THREE.ConeGeometry(1.05, 0.42, 1, 1, true, a, 0.7854), { p: [0, 2.7, 0], c: i % 2 ? 0xffffff : 0xe02a2a, id: 0 }); } B.fertig({ ziel: g }); const T = tafel(1.4, 0.34, [['HOT DOGS', 1]], { grund: '#fff3d0', farbe: '#c0261c' }); T.position.set(0, 0.66, -0.435); T.rotation.y = Math.PI; g.add(T); o.dazu(g); return g;
}
export { THREE, V, Bau, tafel, flaeche, linie, kreis, text, mat, mesh, canvasTex, newId };
// ---------- Sammelausfuhr und Regiehelfer ----------
export { Kamera, spur, stoss, zitter, KURVEN } from './folge.js';
export { stadt, vorstadt, abschlepphof, hauslichter } from './orte_aussen.js';
export { Fahrzeug, schleppe, Kralle, Scherben, Schlauch, Qualm, Rad } from './fahrzeuge.js';
export { Figur, Ding, IchHaende, LOOKS, LICHT, PASSANTEN, mische, posenspur, redet, plappert, variante, SCHRITT } from './figur.js';
export { imWagen, bewegung } from './helfer.js';
export { effekt, requisite } from './effekte.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, LOOKS } from './figur.js';
export const GLAS = { glasFront: 0.35, glasSeite: 0.4 };
// Die Auspuffrohre hingen frei unter der Stossstange: hoeher, weiter unter den Wagen und dunkel
const ROHR = new THREE.MeshStandardMaterial({ color: 0x2b2c34, roughness: 0.5, metalness: 0.4 });
export const limo = (o = {}) => { const a = new Fahrzeug('limo', { schild: 'PAYLTR', ...GLAS, ...o }), T = a.T; a.g.traverse((m) => { if (!m.isMesh || m.material !== a.m?.chrom) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, mx = (b.min.x + b.max.x) / 2, w = b.max.x - b.min.x, h = b.max.y - b.min.y; if (Math.abs(mx + T.L / 2 - 0.11) < 0.02 && w < 0.2 && h < 0.09 && b.max.y < T.sill + 0.12) { m.position.y += 0.045; m.position.x += 0.1; m.material = ROHR; } }); return a; };
// Verwaltet, was in welcher Einstellung zu sehen ist: jedes Bild leer(), dann an(...)
export class Buehne {
  constructor(o, licht) { this.o = o; this.licht = licht; this.L = []; this.F = new Map(); }
  neu(x, ziel) { (ziel || this.o.scene).add(x.g || x); this.L.push(x); return x; }
  fig(look, opt = {}) { return this.neu(new Figur(typeof look === 'string' ? LOOKS[look] : look, { licht: this.licht, ...opt })); }
  leer() { for (const x of this.L) (x.g || x).visible = false; }
  an(...X) { for (const x of X.flat()) (x.g || x).visible = true; return X[0]; }
  // Figur hinstellen und nach der Kamera zeigen
  stell(f, p, pose) { f.g.position.set(...p); f.g.visible = true; this.F.set(f, pose); }
  // Effekt nur in dieser Einstellung zeigen
  figuren(cam, t) { for (const [f, p] of this.F) f.zeige(p, cam, t); this.F.clear(); }
}
// Einstellungen in einer Szene: L = [[ab, fn(t seit ab, T Filmzeit)], ...]
export const einstellung = (L, T) => { let r = L[0]; for (const e of L) if (T >= e[0] - 1e-6) r = e; r[1](T - r[0], T); };
// Fuesse rutschen nicht: Gehzyklus aus Weg
export const gang = (weg, rennt = false, g = 1) => weg / ((rennt ? 1.9 : 0.96) * g);
// Weltpunkt im Fahrzeugsystem
export const amWagen = (a, x, y, z) => { a.g.updateWorldMatrix(true, false); return new V(x, y, z).applyMatrix4(a.g.matrixWorld); };
export { buero, wohnzimmer, cockpit, zeichne, teile, holzstempel, liste } from './orte_innen.js';
// Kamerastand [ort, ziel, fov] aus dem Koordinatensystem einer Gruppe (z. B. Cockpit) in die Welt
export const ausGruppe = (g, K) => { g.updateWorldMatrix(true, false); const f = (p) => new V(...p).applyMatrix4(g.matrixWorld).toArray(); return [f(K[0]), f(K[1]), K[2]]; };
// Gedeckter Tisch: runder Tisch mit Tuch, Pfannkuchenturm, Kanne; Ursprung Boden Mitte
export function fruehstueck(W, { h = 0.74, r = 0.52 } = {}) {
  const B = new Bau(W), g = new THREE.Group(); B.rohr('farbe', r, r, 0.03, [0, h, 0], { c: 0xffffff, n: 36 }); B.rohr('farbe', r * 1.0, r * 1.12, 0.3, [0, h - 0.16, 0], { c: 0xfdf6ee, n: 36 }); B.rohr('metall', 0.04, 0.04, h, [0, h / 2, 0], { c: 0x4a4d58 }); B.rohr('metall', 0.24, 0.3, 0.04, [0, 0.02, 0], { c: 0x4a4d58, n: 20 });
  B.rohr('farbe', 0.17, 0.15, 0.02, [-0.12, h + 0.03, 0], { c: 0xe8f0fa, n: 28 }); for (let i = 0; i < 9; i++) B.rohr('farbe', 0.125, 0.125, 0.03, [-0.12 + 0.008 * Math.sin(i * 2.4), h + 0.058 + i * 0.031, 0.008 * Math.cos(i * 1.7)], { c: i % 2 ? 0xe0a050 : 0xf0bc6c, n: 24 }); B.rohr('farbe', 0.09, 0.1, 0.014, [-0.12, h + 0.337, 0], { c: 0x8a3c12, n: 24 }); B.kasten('farbe', [0.06, 0.035, 0.06], [-0.12, h + 0.36, 0], { c: 0xffe88a });
  B.rohr('glanz', 0.05, 0.07, 0.2, [0.27, h + 0.11, 0.18], { c: 0xd8dde6, n: 20 }); B.rohr('glanz', 0.02, 0.05, 0.04, [0.27, h + 0.23, 0.18], { c: 0xd8dde6, n: 16 }); B.rohr('farbe', 0.035, 0.03, 0.12, [0.1, h + 0.075, -0.24], { c: 0xffa028, n: 18 }); B.rohr('farbe', 0.03, 0.025, 0.16, [-0.33, h + 0.09, 0.2], { c: 0x9ad0f0, n: 14 }); B.kugel?.('farbe', 0.05, [-0.33, h + 0.2, 0.2], { c: 0xff5a7a });
  B.fertig({ ziel: g }); return g;
}
// Kreideumriss, den Dale in die Luft malt: Zeichnung fuer Ding; Z.u = Fortschritt 0..1
export function luftbild(art = 'tv', { b = 120, h = 72 } = {}) {
  const Z = { u: 0 }, was = (c, z) => {
    const P = art === 'tv' ? [[-b / 2, h / 2], [-b / 2, -h / 2], [b / 2, -h / 2], [b / 2, h / 2], [-b / 2, h / 2]] : [[0, 0]], L = []; for (let i = 1; i < P.length; i++) for (let k = 0; k < 24; k++) L.push([P[i - 1][0] + ((P[i][0] - P[i - 1][0]) * k) / 24, P[i - 1][1] + ((P[i][1] - P[i - 1][1]) * k) / 24]); L.push(P[P.length - 1]);
    const n = Math.max(2, Math.floor(Z.u * L.length)), S = L.slice(0, n); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [w, f, dash] of [[7.5, '#1a1420', []], [4.4, '#ffffff', []]]) { c.setLineDash(dash.length ? dash : [11, 8]); c.lineWidth = w; c.strokeStyle = f; c.beginPath(); S.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); }
    c.setLineDash([]); if (Z.u > 0.98) { c.font = '900 34px "Libre Franklin"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 7; c.strokeStyle = '#1a1420'; c.strokeText('MY TV', 0, 0); c.fillStyle = '#ffffff'; c.fillText('MY TV', 0, 0); }
  }; was.raum = Math.max(b, h) + 20; const d = new Ding({ was }, { licht: 'tag' }); d.Z = Z; return d;
}
// Musiknoten fuer das Pfeifen: Ding, das aufsteigt
export function note(licht = 'nacht') { const was = (c, z) => { const w = z.w * 1.1; linie(c, [[5, 10], [5, -14], [15, -9]], 5.4); linie(c, [[5, 10], [5, -14], [15, -9]], 2.4, '#ffe27a'); kreis(c, 0, 11, 6.4, '#ffe27a', 4.8, w); }; was.raum = 30; return new Ding({ was }, { licht }); }
// Buehneneingang des Konzerthauses mit Limousine, die ihn blockiert. Gemeinsamer Aufbau fuer Einstellung 12 bis 19
export const KX = 4.2, KZ = 8.1, RAD = [5.65, 0.51, 7.3];
// Wortzeit: erstes Vorkommen nach der Filmzeit t0 (statt abzuzaehlen, das wievielte es ist)
export const wort = (plan, s, t0 = 0) => { for (let n = 1; n < 40; n++) { const t = plan.an(s, n); if (t >= t0) return t; } throw new Error('Wort fehlt: ' + s); };
// ---------- Papierbahn aus Strafzetteln (Einstellung 18) ----------
const bahnTex = () => { const T = canvasTex(256, 1600, (c) => { [['#fff2a8', '$40'], ['#ffd0d4', '$110'], ['#fff2a8', '$60'], ['#ffe08a', '$110']].forEach(([grund, betrag], i) => { c.save(); c.translate(256, (i + 1) * 400); c.rotate(Math.PI); zettelBild(c, 256, 400, { grund, betrag, seed: i + 3 }); c.fillStyle = 'rgba(120,90,60,.5)'; c.fillRect(0, 396, 256, 4); c.restore(); }); }); T.wrapS = T.wrapT = THREE.RepeatWrapping; return T; };
// P: Punkte [x,y]; Breite laeuft in z. setze(m) schiebt die Zettel um m Meter weiter
export function papierbahn(P, { b = 0.56, z = 0, wellen = 0 } = {}) {
  const K = new THREE.CatmullRomCurve3(P.map((p) => new V(p[0], p[1], z)), false, 'centripetal'), n = 160, L = K.getLength(), pos = [], uv = [], ix = []; for (let i = 0; i <= n; i++) { const p = K.getPointAt(i / n); for (const s of [-1, 1]) { pos.push(p.x, p.y + wellen * Math.sin(i * 0.9 + s), p.z + (s * b) / 2); uv.push(s < 0 ? 0 : 1, (i / n) * L); } if (i < n) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const T = bahnTex(), l4 = b * (1600 / 256); T.repeat.set(1, 1 / l4);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: T, side: THREE.DoubleSide, roughness: 0.95, emissive: 0xffffff, emissiveMap: T, emissiveIntensity: 0.18 })); m.castShadow = m.receiveShadow = true; m.userData.setze = (s) => { T.offset.y = -s / l4; }; m.userData.id = newId(); return m;
}
export function papierrolle({ r = 0.8, b = 0.6 } = {}) {
  const g = new THREE.Group(), T = bahnTex(); T.rotation = 0; const u = (2 * Math.PI * r) / (b * 6.25); const c = new THREE.CylinderGeometry(r, r, b, 56, 1, true).rotateX(Math.PI / 2), q = c.attributes.uv; for (let i = 0; i < q.count; i++) q.setXY(i, 1 - q.getY(i), q.getX(i) * u); const f = new THREE.Mesh(c, new THREE.MeshStandardMaterial({ map: T, roughness: 0.95, emissive: 0xffffff, emissiveMap: T, emissiveIntensity: 0.15 })); f.castShadow = true; g.add(f);
  const S = canvasTex(512, 512, (x) => { x.fillStyle = '#fff0c0'; x.fillRect(0, 0, 512, 512); x.strokeStyle = '#c99a5a'; x.lineWidth = 3; x.beginPath(); for (let a = 0; a < 6.283 * 17; a += 0.1) { const R = 40 + a * 1.98; x.lineTo(256 + R * Math.cos(a), 256 + R * Math.sin(a)); } x.stroke(); x.fillStyle = '#5a3420'; x.beginPath(); x.arc(256, 256, 34, 0, 7); x.fill(); }); for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 56), new THREE.MeshStandardMaterial({ map: S, roughness: 0.95, emissive: 0xffffff, emissiveMap: S, emissiveIntensity: 0.15 })); d.position.z = (s * b) / 2; if (s < 0) d.rotation.y = Math.PI; g.add(d); } return g;
}
// Der gerahmte erste Strafzettel samt Bilderlampe
export function rahmenlampe(titel = 'MY FIRST ONE') {
  const g = new THREE.Group(), holz = mat(0x2a1c18, { roughness: 0.4 }), gold = mat(0xe0b040, { roughness: 0.3, metalness: 0.5 }); const k = mesh(new THREE.BoxGeometry(0.46, 0.66, 0.04), holz, {}); g.add(k); const t = canvasTex(400, 600, (c) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 400, 600); c.save(); c.translate(56, 36); c.scale(1.12, 1.12); zettelBild(c, 256, 400, { betrag: '$40' }); c.restore(); c.fillStyle = '#c0862a'; c.font = '900 40px "Libre Franklin"'; c.textAlign = 'center'; c.fillText(titel, 200, 560); });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.6), new THREE.MeshBasicMaterial({ map: t })); b.position.z = 0.022 * s; if (s < 0) b.rotation.y = Math.PI; g.add(b); const l = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 14).rotateZ(Math.PI / 2), gold, {}); l.position.set(0, 0.42, 0.1 * s); g.add(l); const e = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.0, 1.2) })); e.position.set(0, 0.39, 0.1 * s); g.add(e); }
  return g;
}
// Zusammengelegter Pelzmantel als Figurenrequisite (Ding/haelt), Einheit cm
export const pelzbuendel = (c, z) => { const w = (z && z.w) || 1.6, P = []; for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.283, R = (i % 2 ? 1 : 1.12), x = Math.cos(a), y = Math.sin(a); P.push([30 * R * Math.sign(x) * Math.abs(x) ** 0.6, 12 * R * Math.sign(y) * Math.abs(y) ** 0.7]); } flaeche(c, P, '#8a5a38', w * 1.1, { ecke: 0.2 }); for (const [x, y] of [[-16, -3], [-6, 3], [5, -4], [14, 2], [20, -3], [-22, 4]]) linie(c, [[x, y], [x + 3, y + 5]], w * 0.7); };
pelzbuendel.raum = 90;
// Pelzmantel am Buegel
export const pelzmantel = (c, z) => {
  const w = (z && z.w) || 1.6, zack = (P, n, k) => { const Q = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / n)); for (let j = 0; j < m; j++) { const f = j / m, s = j % 2 ? k : 0; Q.push([a[0] + (b[0] - a[0]) * f + ((b[1] - a[1]) / l) * s, a[1] + (b[1] - a[1]) * f - ((b[0] - a[0]) / l) * s]); } } return Q; };
  linie(c, [[0, -30], [0, -38], [4, -42], [1, -46], [-4, -43]], w * 1.2); for (const s of [-1, 1]) flaeche(c, zack([[s * 12, -27], [s * 27, -20], [s * 34, 20], [s * 21, 23], [s * 17, -6]], 4, 2.4 * s), '#7a4c2c', w * 1.1, { ecke: 0.2 });
  flaeche(c, zack([[-13, -28], [13, -28], [20, -12], [22, 38], [-22, 38], [-20, -12]], 4, 2.6), '#8f5c38', w * 1.15, { ecke: 0.2 }); flaeche(c, [[-5, -27], [5, -27], [4, 36], [-4, 36]], '#e2b23a', w * 0.9, {}); flaeche(c, zack([[-13, -29], [-3, -28], [-6, 2], [-13, -4]], 4, 2), '#b5794c', w, { ecke: 0.2 }); flaeche(c, zack([[13, -29], [3, -28], [6, 2], [13, -4]], 4, -2), '#b5794c', w, { ecke: 0.2 });
  for (const [x, y] of [[-15, 8], [-12, 20], [-16, 29], [12, 10], [15, 22], [11, 30], [-28, 0], [28, 2], [-27, 12], [29, 13]]) linie(c, [[x, y], [x + 1.5, y + 5]], w * 0.7);
};
pelzmantel.raum = 110;

// ---------- Regennacht am Buehneneingang: kuehles Licht, nasser spiegelnder Gehweg statt Fahrbahnspiegel, warme Lampe nur an der Tuer ----------
export function nassenacht(o, { x = 5, b = 26 } = {}) {
  for (const s of o.spiegel) s.visible = false; // Fahrbahn ist hier kaum im Bild; eine Spiegelung je Bild genuegt
  const g = o.spiegelboden(b, 4.35, { p: [x, 0.1475, 7.45], grund: 0.46, pfuetzen: 0.72, w: 540, ton: 0xd6e6ff, seed: 3 });
  for (const l of o.pool.G) l.color.set(0xa9c4ff); o.pool.k = 13;
  const kalt = o.licht([0, 3, 0], { farbe: 0x7fa6ff, k: 0, weite: 11, abfall: 1.5 });
  const look = { ...o.look, sat: 1.2, con: 1.14, lift: [0, 0.012, 0.075], bloom: 0.8 };
  // je Bild: schwaches kuehles Fuelllicht schraeg neben der Kamera (statt Taschenlampe)
  return { boden: g, look, licht(cam, k = 4.5, dx = -1.6, dy = 2.2) { const r = new V(1, 0, 0).applyQuaternion(cam.quaternion); kalt.position.copy(cam.position).addScaledVector(r, dx); kalt.position.y += dy; kalt.intensity = k; } };
}

// Strassenmoebel wegraeumen, das vor Gesichtern steht: klappt alle Dreiecke ein, die ganz in der Kiste [x0,x1,y0,y1,z0,z1] liegen
export function raeume(o, K) {
  const v = new V(), [x0, x1, y0, y1, z0, z1] = K, drin = (p, M, i) => { v.fromBufferAttribute(p, i).applyMatrix4(M); return v.x > x0 && v.x < x1 && v.y > y0 && v.y < y1 && v.z > z0 && v.z < z1; }, fertig = new Set(); o.scene.updateMatrixWorld(true);
  o.scene.traverse((m) => { const g = m.geometry; if (!m.isMesh || m.isInstancedMesh || !g?.attributes.position || fertig.has(g)) return; fertig.add(g); const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count; let da = false;
    for (let i = 0; i < n; i += 3) { const q = [0, 1, 2].map((k) => (ix ? ix.getX(i + k) : i + k)); if (q.every((k) => drin(p, m.matrixWorld, k))) { for (const k of q) p.setXYZ(k, 0, -50, 0); da = true; } } if (da) p.needsUpdate = true; });
}

// Kofferraum von innen: Filz mit Naht, Schwelle mit Gummidichtung und Blech, kleine Lampe, Verbandtasche. Haengt am Wagen (kofferLeer)
export function kofferinnen(a) {
  const { x0, x1, y0, y1, w } = a.kofferMass, P = a.punkt('kofferraum'), g = new THREE.Group(), L = x1 - x0, h = y1 - y0; g.position.set(-(x0 + x1) / 2, -y0 - 0.01, 0); P.add(g);
  const filz = canvasTex(512, 512, (c) => { c.fillStyle = '#6d6f86'; c.fillRect(0, 0, 512, 512); let q = 7; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 5200; i++) { c.fillStyle = r() < 0.5 ? 'rgba(40,40,64,.28)' : 'rgba(190,194,220,.24)'; c.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2); } c.strokeStyle = 'rgba(28,26,44,.75)'; c.lineWidth = 5; c.setLineDash([18, 12]); c.strokeRect(34, 34, 444, 444); });
  const fm = new THREE.MeshStandardMaterial({ map: filz, roughness: 1, emissive: 0xffffff, emissiveMap: filz, emissiveIntensity: 0.22, side: THREE.DoubleSide }), auf = (geo, m, p, r = [0, 0, 0], o = {}) => { const x = mesh(geo, m, { p, r, cast: false, ...o }); g.add(x); return x; };
  auf(new THREE.PlaneGeometry(L - 0.02, 2 * w - 0.02), fm, [(x0 + x1) / 2, y0 + 0.027, 0], [-Math.PI / 2, 0, 0]);
  auf(new THREE.PlaneGeometry(2 * w - 0.02, h - 0.02), fm, [x1 - 0.012, y0 + h / 2, 0], [0, -Math.PI / 2, 0]); auf(new THREE.PlaneGeometry(2 * w - 0.02, h * 0.8), fm, [x0 + 0.012, y0 + h * 0.4, 0], [0, Math.PI / 2, 0]);
  for (const s of [-1, 1]) auf(new THREE.PlaneGeometry(L - 0.02, h - 0.02), fm, [(x0 + x1) / 2, y0 + h / 2, s * (w - 0.012)], [0, s > 0 ? Math.PI : 0, 0]);
  // Verbandtasche in der Ecke
  const rot = mat(0xe0262e, { roughness: 0.6, emissive: 0x400608 }), weiss = new THREE.MeshBasicMaterial({ color: 0xffffff }), vx = x1 - 0.13, vz = -w + 0.2; auf(new THREE.BoxGeometry(0.16, 0.13, 0.26), rot, [vx, y0 + 0.08, vz], [0, 0.25, 0], { oid: newId(), cast: true }); for (const q of [[0.1, 0.004, 0.032], [0.032, 0.004, 0.1]]) auf(new THREE.BoxGeometry(...q), weiss, [vx, y0 + 0.148, vz], [0, 0.25, 0], { kind: 'noink' });
  // Lampe an der Seitenwand
  const lampe = auf(new THREE.BoxGeometry(0.1, 0.035, 0.012), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.1, 1.5) }), [(x0 + x1) / 2, y1 - 0.06, w - 0.02]);
  const licht = new THREE.PointLight(0xffe6bc, 0, 1.6, 1.4); licht.position.set((x0 + x1) / 2, y1 + 0.12, 0.1); g.add(licht);
  return { g, licht, lampe, an(k) { g.visible = k > 0; licht.intensity = k; } };
}
// Baum an der Stelle (x,z) wegnehmen, der ein Gesicht verdeckt
export const baumweg = (o, x, z, r = 1) => { for (const w of o.wald) w.aus = [...w.aus, [x - r, x + r, z - r, z + r]]; };
// Strichhand in 3D, die etwas greift: Arm von der Schulter (von) zur Hand (zu), Finger ueber die Kante
export function greifhand(szene, r = 0.034) {
  const g = new THREE.Group(), m = mat(0x1c1620, { roughness: 0.35 }), id = newId(), arm = mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.62, 1, 10), m, { oid: id }), hand = new THREE.Group(); hand.add(mesh(new THREE.SphereGeometry(r * 1.45, 18, 12), m, { oid: id }));
  for (let i = 0; i < 4; i++) { const f = mesh(new THREE.CapsuleGeometry(r * 0.42, r * 1.7, 4, 8), m, { oid: id, p: [(i - 1.5) * r * 0.86, -r * 0.7, r * 1.15], r: [0.25, 0, (i - 1.5) * 0.12] }); hand.add(f); }
  const glanz = mesh(new THREE.SphereGeometry(r * 0.3, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), { kind: 'noink', cast: false, p: [-r * 0.55, r * 0.75, r * 1.05] }); hand.add(glanz); g.add(arm, hand); szene.add(g); const d = new V(), oben = new V(0, 1, 0);
  return { g, hand, zeige(von, zu) { d.copy(zu).sub(von); const l = d.length(); arm.position.copy(von).addScaledVector(d, 0.5); arm.scale.set(1, l, 1); arm.quaternion.setFromUnitVectors(oben, d.divideScalar(l)); hand.position.copy(zu); } };
}
// Wartehalle hinter Dale im Rathaus: Wand mit Schalterschild und Nummernanzeige, schaut nach -z
export function wartewand() {
  const t = canvasTex(1400, 1400, (c, W, H) => { c.fillStyle = '#d9c79c'; c.fillRect(0, 0, W, H); const s = c.createLinearGradient(0, 0, 0, 900); s.addColorStop(0, 'rgba(90,50,40,.45)'); s.addColorStop(1, 'rgba(90,50,40,0)'); c.fillStyle = s; c.fillRect(0, 0, W, 900); c.lineWidth = 9; c.strokeStyle = '#1a1420';
    c.fillStyle = '#7a3a22'; c.fillRect(0, 960, W, 440); for (let i = 0; i < 12; i++) { c.fillStyle = '#93492b'; c.fillRect(i * 118 + 14, 1000, 90, 380); c.strokeRect(i * 118 + 14, 1000, 90, 380); } c.fillStyle = '#a75a34'; c.fillRect(0, 936, W, 40); c.strokeRect(-20, 936, W + 40, 40);
    c.fillStyle = '#1f4f3a'; c.fillRect(590, 296, 560, 150); c.strokeRect(590, 296, 560, 150); c.fillStyle = '#fff3cf'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 118px "Libre Franklin"'; c.fillText('CLAIMS', 870, 377, 500);
    c.fillStyle = '#17131f'; c.fillRect(1000, 500, 170, 330); c.strokeRect(1000, 500, 170, 330); for (const [y, a, b, f] of [[500, 'NOW', '018', '#7dff6a'], [662, 'YOU', '904', '#ff5a3c']]) { c.fillStyle = '#ffffff'; c.font = '900 44px "Libre Franklin"'; c.fillText(a, 1085, y + 34); c.fillStyle = f; c.font = '900 92px "Libre Franklin"'; c.fillText(b, 1085, y + 108, 150); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: t })); m.rotation.y = Math.PI; return m;
}
// Blumen im Beet vor dem Wagen: grosse Koepfe, dazu ein umgeknicktes Schild
export function beetblumen(o, x0, x1, z0, z1, y, n = 60) {
  const g = new THREE.Group(), gr = mat(0x3f9a34), F = [0xff3a5a, 0xffd23a, 0xff8ad0, 0xffffff, 0xff7a2a].map((c) => mat(c, { emissive: c, emissiveIntensity: 0.12 })), kern = mat(0xffc21c), gelb = mat(0x8a4a18), st = new THREE.CylinderGeometry(0.013, 0.016, 1, 5), bl = new THREE.SphereGeometry(0.05, 8, 6), ke = new THREE.SphereGeometry(0.042, 8, 6); let q = 11; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647); r(); r();
  for (let i = 0; i < n; i++) { const b = new THREE.Group(), h = 0.2 + r() * 0.24, id = newId(), f = (r() * 5) | 0, s = 0.9 + r() * 0.5; b.position.set(x0 + r() * (x1 - x0), y, z0 + r() * (z1 - z0)); const S = mesh(st, gr, { oid: id, p: [0, h / 2, 0] }); S.scale.y = h; b.add(S); const k = new THREE.Group(); k.position.y = h; k.rotation.set(0, Math.PI / 2 + (r() - 0.5) * 0.9, 0); k.scale.setScalar(s); for (let j = 0; j < 6; j++) { const m = mesh(bl, F[f], { oid: id, p: [0.062 * Math.cos(j * 1.047), 0.062 * Math.sin(j * 1.047), 0] }); m.scale.z = 0.4; k.add(m); } k.add(mesh(ke, f === 1 ? gelb : kern, { oid: id, p: [0, 0, 0.022] })); b.add(k); b.rotation.z = (r() - 0.5) * 0.35; b.rotation.x = (r() - 0.5) * 0.35; g.add(b); }
  o.scene.add(g); return g;
}
// Halteverbotsschild mit eigenem Text statt der drei Baukasten-Zeilen (deutsch: HALTEVERBOT / FEUERWEHRZUFAHRT / JEDERZEIT)
export function halteverbot(P) { const S = P.verbotsschild, alt = S.children[S.children.length - 1], r = '#d8241c', de = globalThis.uebersetzt, T = de ? tafel(0.94, 0.88, [['HALTE-', 1.45, r], ['VERBOT', 1.45, r], ['FIRE LANE', 0.72, '#1a1420'], ['ANY TIME', 0.72, '#1a1420']], { grund: '#fff', rand: r, px: 560 }) : tafel(0.62, 0.62, [['NO PARKING', 1, r], ['FIRE ACCESS', 0.8, r], ['ANY TIME', 0.8, r]], { grund: '#fff', rand: r }); T.position.copy(alt.position); T.position.y = de ? 2.12 : 2.05; S.remove(alt); S.add(T); return S; }
// Eigener Hydrant (die Stadt baut ihren fest ein): kann wackeln, kippen und wegfliegen
export function hydrantLos(o, x, z, gross = 1.3) { const H = new Bau(o.W); hydrant(H, [0, 0, 0]); const g = H.fertig(); g.scale.setScalar(gross); g.position.set(x, 0.14, z); g.rotation.order = 'YXZ'; o.scene.add(g); return g; }
