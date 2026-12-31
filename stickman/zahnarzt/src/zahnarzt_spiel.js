// Folge "zahnarzt", Einstellungen 14 bis 25: gemeinsames Spiel der Figuren (stehen, atmen, am Bein kleben, Kapuze rutscht), Zimmer 1 von heute mit Tuer und Decke.
import * as THREE from 'three';
import { klemm, weich, misch, stoss } from './folge.js';
import { Koerper, LOOKS3, mantel, steht3, sitzt3, klammert3, haltung, seite, mische3, v3, UP, drehung, einfarb, Bau, innenort, zimmer, ringlampe, rund, FARBEN } from './zahnarzt_hilfe.js';
const V = THREE.Vector3;
export const r3 = (x, z) => v3(x, 0, z).normalize();
// Wert aus Schluesseln [[t, wert]], springt (Gesicht); fuer Zahlen lauf()
export const stufe = (L, t) => { let w = L[0][1]; for (const [a, b] of L) if (t >= a) w = b; return w; };
export const lauf = (L, t) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) return misch(L[i - 1][1], L[i][1], weich(L[i - 1][0], L[i][0], t)); return L[L.length - 1][1]; };
export const blick3 = (L, t) => { const p = lauf(L.map(([a, b]) => [a, Array.isArray(b) ? b : b.toArray()]), t); return v3(...p); };
export const punkt = (o, a, b, c, s) => o.h.clone().add(v3(a, b, c).multiplyScalar(s).applyQuaternion(o.q)); // Koerperkoordinaten -> Welt

// Stehen mit Atem und lockeren Armen. hand/finger/griff wie steht3; l, r = Koerperkoordinaten [seit, hoch, vor] ab Huefte
export function steh(k, P, d, t, o = {}) {
  const s = k.s, a = Math.sin(t * 2.3 + (k.look.saat || 0)) * 0.006, B = k.look.breit || 1, p = steht3(s, P, d, { breit: 0.14, ...o, ab: (o.ab || 0) - a, hand: {} }), sw = Math.sin(t * 1.5 + (k.look.saat || 0)) * 0.012;
  p.hand = { l: o.hand?.l || punkt(p, ...(o.l || [0.33 * B + sw, -0.04, 0.08]), s), r: o.hand?.r || punkt(p, ...(o.r || [-0.33 * B + sw, -0.04, 0.08]), s) }; for (const q of ['finger', 'griff', 'handnormale', 'daumen', 'daumenquer', 'stange']) if (o[q]) p[q] = o[q]; return p;
}
// Kind sitzt auf dem Schuh und umarmt das Bein: Huefte dicht am Schienbein, Knie nach aussen, Stiefel vorn neben dem Schuh. F = Fuss des Erwachsenen (hebt er ihn, faehrt das Kind mit), u = Richtung vom Bein zum Kind, blick = Weltpunkt, dreh = Oberkoerper zur Seite (rad)
export function amBein(s, F, u, { blick, wackel = 0, y = 0.2, ab = 0.27, dreh = 0 } = {}) {
  const hb = Math.max(0, F.y - 0.072), m = v3(F.x, hb, F.z), x = seite(u.clone().negate()), P = (a, b, h) => m.clone().addScaledVector(u, a).addScaledVector(x, b).add(v3(0, h, 0));
  const p = haltung(s, { h: P(ab, 0, y), ax: UP.clone().addScaledVector(u, 0.1 + 0.05 * wackel).addScaledVector(x, 0.03 * wackel), vorn: u.clone().negate().applyAxisAngle(UP, dreh).add(v3(0, 0.001, 0)), blick, kopfvor: 0.03, hand: { l: P(-0.11, -0.05, y + 0.29), r: P(-0.12, 0.05, y + 0.21) }, fuss: { l: P(-0.1, 0.19, 0.06), r: P(-0.1, -0.19, 0.06) }, zehe: { l: u.clone().multiplyScalar(-0.45).addScaledVector(x, 0.4).add(UP), r: u.clone().multiplyScalar(-0.45).addScaledVector(x, -0.4).add(UP) }, pol: { al: x.clone().addScaledVector(u, 0.3).add(v3(0, -0.5, 0)), ar: x.clone().negate().addScaledVector(u, 0.3).add(v3(0, -0.5, 0)), bl: x.clone().add(v3(0, 0.55, 0)), br: x.clone().negate().add(v3(0, 0.55, 0)) } }); p.ohnefleck = true; return p;
}
// Ole im gelben Mantel: zeige(pose, q) mit q 0 = Kapuze oben, 1 = unten (rutscht nach hinten, Schopf springt hoch)
export class MantelOle {
  constructor(o, { kurz = true, licht = 'praxis' } = {}) { this.zu = new Koerper(mantel('ole'), { kurz, licht }); this.auf = new Koerper(mantel('ole', { auf: false, offen: true }), { kurz, licht }); this.s = this.zu.s; this.look = this.zu.look; o.scene.add(this.zu.g, this.auf.g); }
  zeige(p, cam, t, q = 1) {
    this.zu.g.visible = q < 0.99; this.auf.g.visible = q > 0.001; if (q > 0.001) { this.auf.zeige(p, cam, t); this.auf.kapuze.g.visible = q > 0.6; }
    if (q < 0.99) { this.zu.zeige({ ...p, gesicht: q > 0.001 ? {} : p.gesicht }, cam, t); const A = this.zu, nur = q > 0.001; for (const T of A.teile) if (T !== A.kapuze && T !== A.rand2 && T !== A.dunkel) { if (nur) T.g.visible = false; else if (![A.glied.l, A.glied.r].some((g) => Object.values(g.schuhe).flat().includes(T))) T.g.visible = true; } A.kopf.g.visible = !nur && A.kopf.g.visible; for (const f of A.flecken) f.visible = f.visible && !nur;
      if (nur) for (const T of [A.kapuze, A.rand2]) { const y = v3(0, 1, 0).applyQuaternion(p.kq), z = v3(0, 0, 1).applyQuaternion(p.kq); T.g.position.addScaledVector(z, -0.3 * this.s * q).addScaledVector(y, (0.12 * Math.sin(q * 3) - 0.38 * q * q) * this.s); T.g.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -1.5 * q)); T.g.scale.multiplyScalar(1 - 0.42 * q); } }
  }
}
// Schopf springt nach dem Rutschen hoch und federt nach: feder und Streckung des Kopfes
export const schopfspringt = (t, t0) => ({ feder: t < t0 ? -0.95 : -0.95 * Math.exp(-(t - t0) * 7) * Math.cos((t - t0) * 21) });
export function miaHeute(o, latz = false) { const k = new Koerper(mantel('mia', { auf: false, offen: true }), { latz, kurz: true }); for (const q of ['l', 'r']) k.glied[q].hose.f.material.uniforms.map.value = einfarb('#ff8420', 'praxis'); o.scene.add(k.g); return k; }
// Mia sitzt heute im Stuhl von Zimmer 1, Beine baumeln; winkt = 0..1
export function miaSitzt(k, st, t, { blick, winkt = 0, gesicht = {}, lach = 0 } = {}) {
  const s = k.s, x = Math.sin(t * 3.4), L = st.lage(), p = sitzt3(s, st, { blick, kippt: 0.05 * Math.sin(t * 2.1) + 0.06 * winkt * Math.sin(t * 11), beine: { l: [0.5, -0.26 + 0.06 * x, 0.17], r: [0.5, -0.26 - 0.06 * x, -0.17] }, zehe: { l: v3(0.25, 0.25 + 0.3 * x, 1), r: v3(-0.25, 0.25 - 0.3 * x, 1) } }); p.h.y += 0.004 * Math.sin(t * 2.6); if (winkt > 0) { const w = Math.sin(t * 13), z = p.h.clone().addScaledVector(L.quer, (-0.46 - 0.09 * w) * s).add(v3(0, 0.86 * s, 0.2 * s)); p.hand.r = p.hand.r.clone().lerp(z, weich(0, 1, winkt)); if (winkt > 0.15) { p.griff = { l: p.griff.l }; p.finger = { r: v3(-0.28 * w, 1, 0.05) }; p.handnormale = { r: v3(0, 0, -1) }; } p.pol.ar = v3(-1, -0.5, 0.2); }
  return { ...p, gesicht: { zopf: [0.12 + 0.14 * Math.sin(t * 5.1) * (0.4 + winkt), 0.12 - 0.14 * Math.sin(t * 5.1 + 0.6) * (0.4 + winkt)], ...gesicht } };
}
// Zimmer 1 heute: Decke, Ringlampe ueber dem Stuhl, Vorderwand mit offener Tuer zum Flur (x -1.42 .. -0.2)
export function heute(R, { vorn = true, warm = 0.75, lampe = true, ...rest } = {}) {
  const o = innenort(R, { warm, ...rest }), Z = zimmer(o, 1, { lampe: false, decke: true }), C = FARBEN[1]; o.scene.background.set(0x2f5a4c); if (lampe) { const L = ringlampe(o, { arm: [0.5, 0.75, -0.1] }); L.position.set(0.12, 2.02, -0.15); L.quaternion.copy(drehung(v3(-0.05, -1, -0.25), v3(0, -0.2, 1))); Z.lampe = L; o.dazu(L); }
  Z.tuer = () => {}; if (vorn) { const B = new Bau(o.W), z = 3.2, H = 2.8, a = -1.42, b = -0.2; B.wand('putz', -2.3, 2.3, H, [[a, b, 0, 2.2]], z + 0.06, 0.12, { c: C.wand }); for (const [x0, x1] of [[-2.3, a], [b, 2.3]]) { B.kasten('farbe', [x1 - x0, 1.1, 0.02], [(x0 + x1) / 2, 0.55, z - 0.01], { c: 0x8fd6b8 }); B.kasten('farbe', [x1 - x0, 0.05, 0.05], [(x0 + x1) / 2, 1.12, z - 0.02], { c: C.leiste }); } for (const [w, h, x, y] of [[0.1, 2.3, a, 1.15], [0.1, 2.3, b, 1.15], [1.32, 0.12, (a + b) / 2, 2.26]]) B.kasten('farbe', [w, h, 0.2], [x, y, z + 0.05], { c: C.leiste });
    // Flur dahinter: Boden, Wand mit Taefelung, Bild
    B.kasten('farbe', [5, 0.04, 2.6], [-0.6, -0.021, z + 1.4], { c: 0xe8c79c }); B.kasten('putz', [5, 2.8, 0.1], [-0.6, 1.4, z + 2.6], { c: 0xfbe7c8 }); B.kasten('farbe', [5, 0.95, 0.03], [-0.6, 0.48, z + 2.53], { c: 0xe9b98a }); B.kasten('farbe', [5, 0.06, 0.06], [-0.6, 0.98, z + 2.5], { c: 0xc98a4e }); B.geo('farbe', rund(0.62, 0.5, 0.04, 0.02, 0.01), { p: [-0.75, 1.65, z + 2.52], c: 0xc98a4e }); B.geo('farbe', rund(0.52, 0.4, 0.04, 0.02, 0.01), { p: [-0.75, 1.65, z + 2.5], c: 0x58b8ea }); o.dazu(B.fertig({ schatten: false }));
    const T = new THREE.Group(), D = new Bau(o.W); D.geo('farbe', rund(1.18, 2.16, 0.05, 0.02, 0.01), { p: [0.59, 1.09, 0], c: C.wand }); for (const q of [-1, 1]) for (const y of [0.55, 1.52]) D.geo('farbe', rund(0.86, 0.76, 0.02, 0.05, 0.008), { p: [0.59, y, q * 0.028], c: C.kachel }); D.geo('metall', new THREE.CapsuleGeometry(0.018, 0.12, 5, 10).rotateZ(Math.PI / 2), { p: [1.06, 1.05, 0.07], c: 0xd0a040 }); D.geo('metall', new THREE.CapsuleGeometry(0.018, 0.12, 5, 10).rotateZ(Math.PI / 2), { p: [1.06, 1.05, -0.07], c: 0xd0a040 }); T.add(D.fertig({ schatten: false })); T.position.set(a, 0, z); o.dazu(T); Z.tuer = (w) => (T.rotation.y = w * 1.6); Z.tuerblatt = T; Z.tuer(1); }
  o.licht([-0.8, 2.2, 2.2], { farbe: 0xffe0b0, k: 3, weite: 5 }); return { o, Z };
}
export { klemm, weich, misch, stoss };
