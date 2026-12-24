// Aussenorte, Teil Basis: gemeinsames Geruest eines Ortes (Szene, Himmel, Licht, Schattenfokus, Regen, Naesse) und Strassenmoebel.
import * as THREE from 'three';
import { sky, bildfarbe, stimmung as moodVon, STIMMUNG } from './world.js';
import { newId, rng, clamp, lerp } from './engine.js';
import { Bau, werkstoffe, tafel, Ding, vielfach, tusche } from './aussen_bau.js';
import { Rasen, Wald } from './aussen_natur.js';
import { Regen, naesse, kegel, lichtflecken, scheine, nebel } from './aussen_wetter.js';
export const V = THREE.Vector3;

export class Ort {
  constructor(R, { stimmung = 'tag', sonne = null, schatten = 26, karte = 3072, seed = 4, fokusWeite = 11, regen = null, yaw = 0, wolkenOben = 0 } = {}) {
    this.R = R; this.name = stimmung; this.scene = new THREE.Scene(); this.gruppe = new THREE.Group(); this.scene.add(this.gruppe);
    this.K = sky(this.scene, stimmung, R, { sonne, schatten, karte, seed, yaw, oben: wolkenOben }); this.M = this.K.M; this.look = this.K.look; this.nacht = !!this.M.nacht; this.nass = !!this.M.regen; this.dunkel = this.nacht || STIMMUNG[stimmung] === 'dusk' || stimmung === 'dusk';
    this.W = werkstoffe(this.M); this.B = new Bau(this.W); this.F = new Bau(this.W); /* F: flache Fugen und Striche ohne Tuschelinie */ this.punkte = {}; this.fokus = null; this.fokusWeite = fokusWeite; this.takt = []; this.rasen = []; this.wald = []; this.spiegel = []; this.nachtlichter = []; this.lampen = []; this.fernfarben = []; this.aus = 0; this.staerke = regen ?? (this.nass ? 1 : 0);
    if (this.nass) { this.regen = new Regen(); this.scene.add(this.regen.g); }
  }
  tusche(m) { return tusche(m, { instanzen: true }); }
  // Farbe fuer Bild -> linear, passend zum Look
  farbe(hex) { return bildfarbe(hex, this.M.look); }
  dazu(...o) { this.gruppe.add(...o); return o[0]; }
  // Nachtlicht des Ortes (scheine, lichtflecken, kegel): geht mit, wenn mische() von dunkel nach hell blendet
  nachts(o) { this.nachtlichter.push(o); return o; }
  // eigener Werkstoffsatz fuer Tuerme im Dunst; ihre Nachtfarbe hellt beim Blenden zum Tag auf. v = Verhaeltnis Tag/Nacht [r,g,b], b = dasselbe fuer den Boden
  fernstoff(v = [5.6, 7.1, 3.9], b = null) { if (!this.dunkel) return this.W; const W = { ...this.W, farbe: this.W.farbe.clone(), beton: this.W.beton.clone() }; this.fernfarben.push([W.farbe, v]); if (b) this.fernfarben.push([W.beton, b]); return W; }
  wiese(flaechen, o = {}) { const nacht = this.nacht; const r = new Rasen(flaechen, { nass: this.nass, wind: this.nass ? 1.8 : 1, ...o }); this.rasen.push(r); this.dazu(r.g); return r; }
  pflanze(liste, o = {}) { const w = new Wald(this.M, liste, { ton: this.nacht ? new THREE.Color(0.72, 0.98, 1.4) : this.nass ? new THREE.Color(0.55, 0.70, 0.84) : this.dunkel ? new THREE.Color(0.98, 1.36, 0.92) : 0xffffff, schattenradius: this.K.sun.shadow.camera.right * 1.1, ...o }); this.wald.push(w); this.dazu(w.g); return w; }
  spiegelboden(b, t, o = {}) { const s = naesse(b, t, o); this.spiegel.push(s); this.dazu(s); return s; }
  licht(p, { farbe = 0xffdca0, k = 20, weite = 14, abfall = 1.7 } = {}) { const l = new THREE.PointLight(farbe, k, weite, abfall); l.position.set(...p); l.userData.k = k; this.lampen.push(l); this.dazu(l); return l; }
  strahler(p, ziel, { farbe = 0xffe6bc, k = 60, winkel = 0.75, weich = 0.6, weite = 22, abfall = 1.5, schatten = false } = {}) { const l = new THREE.SpotLight(farbe, k, weite, winkel, weich, abfall); l.position.set(...p); l.target.position.set(...ziel); l.userData.k = k; this.lampen.push(l); if (schatten) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.001; l.shadow.normalBias = 0.03; } this.dazu(l, l.target); return l; }
  // wenige echte Lichter, die stets an den naechsten Lampen stehen; Blende ohne Sprung (Abstand zur naechstferneren Lampe)
  lampenpool(L, { n = 3, k = 14, weite = 12, farbe = 0xffd49a, rand = 7, unten = 0.35 } = {}) { const G = Array.from({ length: n }, () => this.licht([0, -9, 0], { farbe, k: 0, weite })); G.forEach((l) => (l.userData.pool = 1)); this.pool = { G, k }; this.takt.push((t, cam, c) => { const f = cam.getWorldDirection(new V()), x = c.x + f.x * 7, z = c.z + f.z * 7, D = L.map((q) => [Math.hypot(q[0] - x, q[2] - z), q]).sort((a, b) => a[0] - b[0]), g = D[n] ? D[n][0] : 1e9; G.forEach((l, i) => { const [d, q] = D[i] || [1e9, [0, -9, 0]]; l.position.set(q[0], q[1] - unten, q[2]); l.intensity = this.pool.k * clamp((g - d) / rand) * (1 - this.aus); }); }); return this.pool; }
  // je Bild aufrufen, NACH dem Setzen der Kamera
  zeige(t, cam) {
    cam.layers.enable(1); cam.updateMatrixWorld();
    const c = cam.getWorldPosition(new V()), f = cam.getWorldDirection(new V()); let q = this.fokus;
    if (!q) { const l = Math.hypot(f.x, f.z) || 1, w = this.fokusWeite; q = new V(c.x + (f.x / l) * w, 0, c.z + (f.z / l) * w); }
    this.K.focus(q.x, 0, q.z); this.K.zieh(t); this.K.g.position.set(c.x, 0, c.z); // Himmel wandert mit
    for (const r of this.rasen) r.zeige(t, cam);
    for (const w of this.wald) w.zeige(t, cam, q);
    for (const s of this.spiegel) s.userData.zeit(t);
    if (this.regen) this.regen.zeige(t, cam, { staerke: this.staerke, dach: this.dach, zeitlupe: this.zeitlupe ?? 1 });
    for (const fn of this.takt) fn(t, cam, c);
    return this;
  }
  // Stimmung ueberblenden (z. B. 'regen' -> 'morgen'); Regen und Naesse gehen mit
  mische(ziel, u) {
    this.K.mische(ziel, u); const B = moodVon(ziel); const r0 = this.M.regen ? 1 : 0, r1 = B.regen ? 1 : 0; this.staerke = lerp(r0, r1, clamp(u * 1.6));
    const hell = !B.nacht && !B.regen && STIMMUNG[ziel] !== 'dusk' && ziel !== 'dusk', q = clamp((u - 0.15) / 0.7); this.lichtaus(this.dunkel && hell ? q * q * (3 - 2 * q) : 0); return this;
  }
  // Licht des Ortes loeschen (0 = Nacht wie gebaut, 1 = Tag): Fenster, Lampen, Scheine, Lichtkegel, Schilder, Tuerme im Dunst. Lampen, die eine Szene selbst regelt, bleiben in Ruhe
  lichtaus(a) {
    if (a === this.aus) return this; this.aus = a; this.W.leucht.userData.aus.value = a; this.W.glas.envMapIntensity = lerp(this.glas0 ??= this.W.glas.envMapIntensity, 1.5, a);
    for (const o of this.nachtlichter) o.userData.anteil(1 - a);
    for (const l of this.lampen) { if (l.userData.pool || l.intensity !== (l.userData.soll ?? l.userData.k)) continue; l.intensity = l.userData.soll = l.userData.k * (1 - a); }
    for (const [m, v] of this.fernfarben) m.color.setRGB(lerp(1, v[0], a), lerp(1, v[1], a), lerp(1, v[2], a), THREE.LinearSRGBColorSpace);
    if (!this.schilder) { this.schilder = []; this.gruppe.traverse((o) => { const m = o.userData.tafel && o.material; if (m && m.emissiveIntensity > 0.4) this.schilder.push([m, m.emissiveIntensity, m.emissiveIntensity]); }); }
    for (const s of this.schilder) if (s[0].emissiveIntensity === s[2]) s[0].emissiveIntensity = s[2] = lerp(s[1], 0.16, a);
    return this;
  }
}

// ---------- Strassenmoebel (nehmen einen Bau auf) ----------
export function laterne(B, p, r, { nacht = false, h = 5.6, arm = 1.5, c = 0x4a4d58 } = {}) {
  B.in({ p, r: [0, r, 0] }, () => { B.rohr('metall', 0.13, 0.1, 0.5, [0, 0.25, 0], { c }); B.rohr('metall', 0.07, 0.05, h, [0, h / 2, 0], { c }); B.stange('metall', 0.035, [0, h - 0.1, 0], [0, h + 0.28, arm * 0.55], { c }); B.stange('metall', 0.035, [0, h + 0.28, arm * 0.55], [0, h + 0.3, arm], { c }); B.kasten('metall', [0.24, 0.12, 0.62], [0, h + 0.3, arm + 0.2], { c }); B.kasten('leucht', [0.18, 0.03, 0.46], [0, h + 0.23, arm + 0.22], { c: nacht ? 0xffe2ac : 0xcfd6dc, l: nacht ? 5 : 0.8 }); });
  const q = new V(0, h + 0.2, arm + 0.22).applyAxisAngle(new V(0, 1, 0), r).add(new V(...p)); return [q.x, q.y, q.z];
}
export function stadtlaterne(B, p, { nacht = false, h = 3.9, c = 0x20352f } = {}) {
  B.in({ p }, () => { B.rohr('metall', 0.24, 0.16, 0.55, [0, 0.27, 0], { c, n: 8 }); B.rohr('metall', 0.075, 0.05, h, [0, h / 2, 0], { c, n: 10 }); B.rohr('metall', 0.11, 0.11, 0.07, [0, 0.95, 0], { c }); B.rohr('metall', 0.1, 0.1, 0.06, [0, h - 0.25, 0], { c }); B.stange('metall', 0.025, [-0.42, h - 0.32, 0], [0.42, h - 0.32, 0], { c }); B.rohr('leucht', 0.15, 0.23, 0.5, [0, h + 0.27, 0], { c: nacht ? 0xffdf9e : 0xf2ecd8, l: nacht ? 3.4 : 0.95, n: 8 }); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; B.stange('metall', 0.012, [Math.cos(a) * 0.15, h + 0.02, Math.sin(a) * 0.15], [Math.cos(a) * 0.235, h + 0.53, Math.sin(a) * 0.235], { c }); } B.rohr('metall', 0.3, 0.05, 0.22, [0, h + 0.63, 0], { c, n: 8 }); B.rohr('metall', 0.03, 0.01, 0.16, [0, h + 0.82, 0], { c, n: 6 }); });
  return [p[0], p[1] + h + 0.27, p[2]];
}
export function telegrafenmast(B, p, { h = 10.5, r = 0, c = 0x5a4436, trafo = false } = {}) { B.in({ p, r: [0, r, 0] }, () => { B.rohr('farbe', 0.17, 0.12, h, [0, h / 2, 0], { c, n: 8 }); for (const [y, l] of [[h - 0.8, 2.5], [h - 1.7, 1.9]]) { B.kasten('farbe', [0.11, 0.13, l], [0.1, y, 0], { c }); for (const z of [-l / 2 + 0.12, -l / 5, l / 5, l / 2 - 0.12]) B.rohr('farbe', 0.035, 0.03, 0.16, [0.1, y + 0.13, z], { c: 0x8fa3a0, n: 6 }); } if (trafo) { B.rohr('metall', 0.24, 0.24, 0.8, [-0.36, h - 2.9, 0], { c: 0x7b8794 }); } }); }
export function hydrant(B, p, c = 0xe02a1e) { const id = newId(); B.in({ p }, () => { B.rohr('glanz', 0.2, 0.2, 0.06, [0, 0.03, 0], { c, n: 16 }); B.rohr('glanz', 0.125, 0.12, 0.56, [0, 0.32, 0], { c, n: 16 }); B.rohr('glanz', 0.165, 0.165, 0.05, [0, 0.58, 0], { c, n: 16 }); B.geo('glanz', new THREE.SphereGeometry(0.14, 16, 8, 0, 6.3, 0, 1.57), { p: [0, 0.6, 0], c }); B.rohr('metall', 0.04, 0.04, 0.08, [0, 0.76, 0], { c: 0xe8e2d8, n: 5 }); for (const s of [-1, 1]) { B.rohr('glanz', 0.06, 0.06, 0.13, [s * 0.16, 0.43, 0], { c, r: [0, 0, 1.5708] }); B.rohr('metall', 0.072, 0.072, 0.04, [s * 0.235, 0.43, 0], { c: 0xe8e2d8, r: [0, 0, 1.5708], n: 8 }); } B.rohr('glanz', 0.085, 0.085, 0.13, [0, 0.4, 0.15], { c, r: [1.5708, 0, 0] }); B.rohr('metall', 0.095, 0.095, 0.04, [0, 0.4, 0.225], { c: 0xe8e2d8, r: [1.5708, 0, 0], n: 8 }); }); }
export function tonne(W, c = 0x3f7a4a) { const B = new Bau(W); B.rohr('farbe', 0.24, 0.29, 0.78, [0, 0.42, 0], { c, n: 16 }); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; B.kasten('farbe', [0.03, 0.7, 0.03], [Math.cos(a) * 0.27, 0.42, Math.sin(a) * 0.27], { c: new THREE.Color(c).multiplyScalar(0.8), r: [0, -a, 0] }); } B.rohr('farbe', 0.315, 0.315, 0.05, [0, 0.83, 0], { c }); B.rohr('farbe', 0.31, 0.1, 0.1, [0, 0.9, 0], { c, n: 16 }); B.geo('metall', new THREE.TorusGeometry(0.07, 0.015, 6, 12, Math.PI), { p: [0, 0.94, 0], c: 0x33343c }); for (const s of [-1, 1]) B.geo('metall', new THREE.TorusGeometry(0.06, 0.014, 6, 12), { p: [s * 0.3, 0.6, 0], c: 0x33343c }); const g = B.fertig(); return g; }
export function briefkasten(W, { c = 0xf4f4f0, fahne = true, nummer = null } = {}) {
  // Kasten sitzt in einer eigenen Gruppe (fliegt weg), der Pfosten bleibt
  const P = new Bau(W), K = new Bau(W); P.kasten('farbe', [0.1, 1.05, 0.1], [0, 0.52, 0], { c: 0xf0ece4 }); P.kasten('farbe', [0.09, 0.08, 0.5], [0, 0.98, 0.04], { c: 0xf0ece4 }); P.stange('farbe', 0.03, [0, 0.72, 0], [0, 0.96, 0.2], { c: 0xf0ece4 });
  const s = new THREE.Shape(); s.moveTo(-0.115, 0); s.lineTo(0.115, 0); s.lineTo(0.115, 0.13); s.absarc(0, 0.13, 0.115, 0, Math.PI, false); s.lineTo(-0.115, 0); K.geo('glanz', new THREE.ExtrudeGeometry(s, { depth: 0.52, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -0.26), { c }); const f = new THREE.Shape(); f.moveTo(-0.125, -0.01); f.lineTo(0.125, -0.01); f.lineTo(0.125, 0.13); f.absarc(0, 0.13, 0.125, 0, Math.PI, false); K.geo('glanz', new THREE.ExtrudeGeometry(f, { depth: 0.03, bevelEnabled: false, curveSegments: 10 }), { p: [0, 0, 0.25], c: new THREE.Color(c).multiplyScalar(0.92) }); K.kasten('metall', [0.05, 0.05, 0.03], [0, 0.2, 0.29], { c: 0x9aa0a8 });
  if (fahne) { K.kasten('farbe', [0.012, 0.22, 0.03], [0.125, 0.18, 0.02], { c: 0xe02a1e }); K.kasten('farbe', [0.014, 0.08, 0.13], [0.127, 0.26, 0.07], { c: 0xe02a1e }); }
  const g = new THREE.Group(), pf = P.fertig(), ka = K.fertig(); ka.position.set(0, 1.02, 0.04); if (nummer !== null) for (const q of [-1, 1]) { const t = tafel(0.2, 0.1, [[String(nummer), 1]], { grund: 'rgba(0,0,0,0)', farbe: '#1c2430' }); t.position.set(q * 0.117, 0.08, -0.05); t.rotation.y = (q * Math.PI) / 2; ka.add(t); } g.add(pf, ka); return { gruppe: g, kasten: ka, pfosten: pf };
}
export function zwerg(W, c = 0xd8322a, jacke = 0x2f6fb0) { const B = new Bau(W); B.rohr('farbe', 0.13, 0.1, 0.17, [0, 0.12, 0], { c: jacke, n: 14 }); B.rohr('farbe', 0.115, 0.115, 0.03, [0, 0.1, 0], { c: 0x4a2f20, n: 14 }); for (const s of [-1, 1]) { B.geo('farbe', new THREE.SphereGeometry(0.055, 10, 8), { p: [s * 0.055, 0.03, 0.04], c: 0x3a2a22, s: [1, 0.7, 1.5] }); B.stange('farbe', 0.03, [s * 0.1, 0.19, 0], [s * 0.12, 0.11, 0.07], { c: jacke }); B.geo('farbe', new THREE.SphereGeometry(0.03, 8, 6), { p: [s * 0.12, 0.1, 0.08], c: 0xf2c4a0 }); B.geo('farbe', new THREE.SphereGeometry(0.0105, 8, 6), { p: [s * 0.03, 0.275, 0.08], c: 0x111111 }); } B.geo('farbe', new THREE.SphereGeometry(0.085, 16, 12), { p: [0, 0.255, 0], c: 0xf4c8a4 }); B.geo('farbe', new THREE.SphereGeometry(0.024, 10, 8), { p: [0, 0.25, 0.092], c: 0xe8937a }); B.geo('farbe', new THREE.SphereGeometry(0.08, 14, 10), { p: [0, 0.2, 0.035], c: 0xfafafa, s: [1, 1.15, 0.85] }); B.geo('farbe', new THREE.ConeGeometry(0.098, 0.25, 16), { p: [0, 0.42, -0.01], c, r: [-0.12, 0, 0.06] }); return B.fertig(); }
export function schildmast(W, h, T, { c = 0x8f98a4, r = 0.035, tief = 0.0 } = {}) { const B = new Bau(W); B.rohr('metall', r, r, h, [0, h / 2, -0.03], { c }); const g = B.fertig(); g.add(T); return g; }
// Ampel an Auslegerarm; stelle('rot'|'gelb'|'gruen')
export function ampel(W, { arm = 5, h = 5.4, c = 0x3a3f46, stehend = false } = {}) {
  const B = new Bau(W), g = new THREE.Group(), KO = []; B.rohr('metall', 0.16, 0.16, 0.3, [0, 0.15, 0], { c }); B.rohr('metall', 0.09, 0.075, h, [0, h / 2, 0], { c }); if (!stehend) B.stange('metall', 0.06, [0, h - 0.15, 0], [-arm, h + 0.05, 0], { c });
  const kopf = (x, y, z) => { B.kasten('metall', [0.34, 0.98, 0.26], [x, y, z], { c: 0xe8b21c }); B.kasten('metall', [0.46, 1.1, 0.03], [x, y, z - 0.14], { c: 0x16181c }); for (let i = 0; i < 3; i++) B.geo('metall', new THREE.CylinderGeometry(0.125, 0.125, 0.16, 16, 1, true, -1.9, 3.8).rotateX(Math.PI / 2), { p: [x, y + 0.31 - i * 0.31, z + 0.2], c: 0x15161a }); const L = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), new THREE.MeshBasicMaterial()); m.position.set(x, y + 0.31 - i * 0.31, z + 0.135); m.userData.oid = newId(); g.add(m); return m; }); KO.push(L); };
  if (stehend) kopf(0, h - 0.6, 0.12); else { kopf(-arm + 0.3, h - 0.45, 0.1); kopf(-arm * 0.45, h - 0.5, 0.1); }
  B.fertig({ ziel: g }); const F = [0xff2a1a, 0xffc21a, 0x2aff6a], N = ['rot', 'gelb', 'gruen']; g.userData.stelle = (n) => { for (const L of KO) L.forEach((m, i) => m.material.color.set(F[i]).multiplyScalar(N[i] === n ? 2.6 : 0.16)); }; g.userData.stelle('rot'); return g;
}
export function stoppschild(W) { const T = tafel(0.76, 0.76, (c, w, h) => { c.clearRect(0, 0, w, h); const o = (r, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.3927; c.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); } c.fill(); }; o(w * 0.54, '#fff'); o(w * 0.5, '#d01e22'); c.fillStyle = '#fff'; c.font = `900 ${w * 0.27}px "Libre Franklin"`; c.textAlign = 'center'; c.fillText('STOP', w / 2, h * 0.6); }, { doppel: false }); T.position.set(0, 2.15, 0.01); return schildmast(W, 2.5, T); }
export { Bau, tafel, Ding, vielfach, tusche, kegel, lichtflecken, scheine, nebel, THREE };
