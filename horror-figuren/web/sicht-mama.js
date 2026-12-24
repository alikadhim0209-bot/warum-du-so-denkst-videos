// Ich-Kamera und eigene Haende fuer "Mama, warum siehst du so aus". Das Kind IST die Kamera (Augen 1,35 m), sichtbar sind nur Haende und Aermel (dunkelblauer Kapuzenpulli).
// const ich = await ichBauen();  welt.s.add(ich.obj)
// ich.kopf(t, {p, z, fov, roll, atem, zittern, gang}) -> Kamera; ich.haende(t, L, R)  L/R = null (nicht im Bild) oder Spur [[Zeit, Haltung, Dauer]]
// Haltungen: stab(...) runde Stange, flach(...) Handflaeche auf einer Flaeche, amHandy, faust/abwehr/rennen im Blickrahmen. Alles reine Funktion der Zeit.
import * as THREE from 'three'; import { ladeFigur } from '/maschine.js'; import { Spieler, spur, v, ns, cl, zug, amGeraet, geraetAn } from '/bewegung.js';
const { Quaternion: Q, Vector3: V3, Euler, Matrix4 } = THREE, PI = Math.PI, G = PI / 180, sin = Math.sin, cos = Math.cos; export const mix = (a, b, k) => a + (b - a) * k, weich = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const GRIFFE = await import('/griffe-mama.js').then((m) => m.GRIFFE, () => ({}));
const M_ = 1.35 / 1.5626, ARM = /^(Left|Right)(Arm|ForeArm|Hand)/, mV = (a, b, k) => v(a).lerp(v(b), k);
export const KAM = new THREE.PerspectiveCamera(62, 9 / 16, .03, 90);
export async function ichBauen() { const f = await ladeFigur('/modelle/jonas.glb'); f.nm = 'ich'; return new Ich(f); }

export class Ich {
  constructor(f) {
    this.f = f; this.obj = f.obj; f.obj.scale.setScalar(M_); this.sp = new Spieler(f, { unruhe: .6 }, []); this.E0 = this.sp.w0.Auge_L.clone().add(this.sp.w0.Auge_R).multiplyScalar(.5);
    for (const o of f.netze) { if (/^(kopf|augen|mund|haare|kapuze)/.test(o.name)) { o.visible = false; o.userData.weg = 1; continue; } this.nurArme(o); if (/^kleidung/.test(o.name)) this.faerbe(o, '#22345e'); if (o.userData.art !== 'tusche') o.castShadow = true; }
    f.netze = f.netze.filter((o) => { if (o.userData.weg || !o.geometry.index.count) { o.removeFromParent(); return false; } return true; }); this.sp._hh = {};
    this.auge = v(0, 1.35, 0); this.blick = v(0, 1.35, 1); this.R = new Q(); this.griffe = {}; this.sp.griff = GRIFFE.k; for (const s of ['Left', 'Right']) this.sicht(s, false); }
  nurArme(o) { const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bn = o.skeleton.bones.map((b) => b.name.replace(/mixamorig:?/, '')), n = si.count, an = new Int8Array(n); for (let i = 0; i < n; i++) { let l = 0, r = 0; for (let q = 0; q < 4; q++) { const m = ARM.exec(bn[si.getComponent(i, q)]); if (m) { if (m[1] === 'Left') l += sw.getComponent(i, q); else r += sw.getComponent(i, q); } } an[i] = l > .55 ? 1 : r > .55 ? 2 : 0; }
    const ix = g.index ? g.index.array : [...Array(n).keys()], L = [], R = []; for (let i = 0; i < ix.length; i += 3) { const a = an[ix[i]]; if (a && a === an[ix[i + 1]] && a === an[ix[i + 2]]) (a === 1 ? L : R).push(ix[i], ix[i + 1], ix[i + 2]); } g.setIndex([...L, ...R]); o.teil = { Left: [0, L.length], Right: [L.length, R.length] }; o.alle = L.length + R.length; }
  faerbe(o, f) { const c = o.geometry.attributes.color; if (!c) return; const z = new THREE.Color(f), n = c.count; let s = 0; const lu = (i) => c.getX(i) * .3 + c.getY(i) * .59 + c.getZ(i) * .11; for (let i = 0; i < n; i++) s += lu(i) / n; const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const k = cl(lu(i) / s, .35, 1.4); a.set([z.r * k, z.g * k, z.b * k, 1], i * 4); } o.geometry.setAttribute('color', new THREE.BufferAttribute(a, 4)); }
  sicht(s, an) { (this.an ||= {})[s] = an; const l = this.an.Left, r = this.an.Right; for (const o of this.f.netze) { if (!o.teil) continue; const T = o.teil; o.visible = !!(l || r); o.geometry.setDrawRange(l ? 0 : T.Left[1], (l ? T.Left[1] : 0) + (r ? T.Right[1] : 0)); } }

  // ------------------------------------------------------------ Kopf und Kamera
  // p, z = Punkt | Funktion(t) | Spur [[Zeit, Punkt, Dauer], ...]; gang = {ph, amp} ph = Schrittzahl bis t; koerper = Drehung des Rumpfs in Grad, neig = Rumpf vorgebeugt
  kopf(t, o) {
    const wert = (x) => (typeof x === 'function' ? v(x(t)) : Array.isArray(x[0]) ? spur(x, t, mV, .8, .02) : v(x)), za = o.zittern || 0, at = o.atem ?? .5, p0 = wert(o.p), z0 = wert(o.z); this.auge = p0.clone(); this.blick = z0.clone();
    const d = z0.clone().sub(p0).normalize(); const r = v(-d.z, 0, d.x); if (r.lengthSq() < 1e-4) r.set(1, 0, 0); r.normalize(); const u = r.clone().cross(d).normalize();
    const w = t * 2 * PI * (.24 + at * .22), g = o.gang, ga = g ? (g.amp ?? 1) : 0, ph = g ? g.ph : 0;
    const p = p0.clone().addScaledVector(v(0, 1, 0), sin(w) * .0035 * (.6 + at) - ga * Math.abs(cos(ph * PI)) * .034 + ga * .017 + ns(t * 13, 2) * .0022 * za).addScaledVector(r, ns(t * .5, 3) * .005 + ga * sin(ph * PI) * .017 + ns(t * 12, 4) * .0024 * za);
    const nick = sin(w + .7) * .25 * (.5 + at) + ns(t * .45, 5) * .5 + ns(t * 11, 6) * .22 * za + ga * cos(ph * 2 * PI) * .45, dreh = ns(t * .37, 7) * .7 + ns(t * 10, 8) * .24 * za + ga * sin(ph * PI) * .4, roll = (o.roll ? (typeof o.roll === 'function' ? o.roll(t) : o.roll) : 0) + ns(t * .3, 9) * .5 + ga * sin(ph * PI) * .7;
    const stoss = o.stoss ? o.stoss.reduce((s, [z, k]) => s + (t > z ? k * Math.exp(-(t - z) * 7) * sin((t - z) * 38) : 0), 0) : 0;
    KAM.position.copy(p); KAM.up.copy(u); KAM.lookAt(p.clone().add(d)); KAM.rotateX((nick + stoss * 1.3) * G); KAM.rotateY((dreh + stoss * .5) * G); KAM.rotateZ((roll + stoss * .8) * G); if (KAM.fov !== (o.fov || 62)) { KAM.fov = o.fov || 62; } KAM.updateProjectionMatrix(); KAM.updateMatrixWorld(true);
    // ruhiger Blickrahmen (ohne Zittern) fuer Dinge, die vor den Augen gehalten werden
    this.rahmen = new Q().setFromRotationMatrix(new Matrix4().makeBasis(r, u, d.clone().negate())); this.rechts = r; this.oben = u; this.vor = d;
    const yaw = o.koerper !== undefined ? (typeof o.koerper === 'function' ? o.koerper(t) : o.koerper) * G : Math.atan2(d.x, d.z), q = new Q().setFromEuler(new Euler((o.neig || 0) * G, yaw, 0, 'YXZ')); this.obj.quaternion.copy(q); this.obj.position.copy(p0).sub(this.E0.clone().applyQuaternion(q)).addScaledVector(v(0, 0, -.015).applyQuaternion(q), 1); this.sp.neu(); this.sp.schulter = 0; this.obj.updateMatrixWorld(true); this.yaw = yaw; this.za = za; this.leib = q; return KAM;
  }
  // Punkt/Richtung im Blickrahmen (x rechts, y oben, z nach vorn) oder im Rumpfrahmen (x rechts, y oben ab Boden der Augen, z vorn)
  sichtP(x, y, z) { return this.auge.clone().addScaledVector(this.rechts, x).addScaledVector(this.oben, y).addScaledVector(this.vor, z); }
  sichtD(x, y, z) { return v(0, 0, 0).addScaledVector(this.rechts, x).addScaledVector(this.oben, y).addScaledVector(this.vor, z); }
  leibP(x, y, z) { return v(-x, y, z).applyQuaternion(this.leib).add(this.auge); }
  leibD(x, y, z) { return v(-x, y, z).applyQuaternion(this.leib); }

  // ------------------------------------------------------------ Haende
  haende(t, L, R) { this.sp.o = { zittern: this.za }; for (const [s, K] of [['Left', L], ['Right', R]]) { const an = !!K; this.sicht(s, an); if (!an) continue; const S = Array.isArray(K) ? K : [[-1e3, K]], z = spur(S.map(([z0, h, d]) => [z0, () => this.wert(h, t, s), d]), t, mZ, .55, .02); if (!z.fest) z.p.addScaledVector(v(ns(t * .7, 11), ns(t * .6, 12), ns(t * .5, 13)), .004).addScaledVector(v(ns(t * 14, 21), ns(t * 15, 22), ns(t * 13, 23)), .0022 * this.za); this.sp.arm(s, z); this[s] = z; } this.obj.updateMatrixWorld(true); }
  wert(h, t, s) { while (typeof h === 'function') h = h(t, s, this.sp, this); const sg = s === 'Left' ? 1 : -1; return { fest: h.fest, p: v(h.p), F: v(h.F), N: v(h.N), pol: h.pol ? v(h.pol) : this.leibD(-sg * .7, -1, -.25), fi: typeof h.fi === 'object' ? h.fi : FI[h.fi || 'locker'] }; }
  // passt die Finger an eine Stange mit Radius r an: Handteller liegt an, jedes Glied schliesst bis zur Beruehrung
  runde(s, r) {
    const key = s + r.toFixed(4); if (this.griffe[key]) return this.griffe[key]; const p = this.sp, H = p.hand[s], hb = p.k[s + 'Hand'], sg = s === 'Left' ? 1 : -1; hb.updateWorldMatrix(true, true); this.obj.updateMatrixWorld(true);
    const hp = hb.getWorldPosition(v(0, 0, 0)), hq = hb.getWorldQuaternion(new Q()).invert(), F = H.F.clone().normalize(), N = H.N.clone().addScaledVector(F, -H.N.dot(F)).normalize(), D = new V3().crossVectors(F, N), Lh = p.handhaut(s), FI_ = { f: [0, 1, 2, 3].map(() => [0, 0, 0]), d: [-30, 0], s: 0 };
    const pts = (P) => { p.finger(s, FI_); hb.updateMatrixWorld(true); const x = v(0, 0, 0); return P.map((h) => { p.hautpunkt(h, x).sub(hp).applyQuaternion(hq); return [x.dot(F), x.dot(N), x.dot(D), h[3]]; }); };
    const vor = H.m3 * .60; let tief = -9; for (const q of pts(Lh.filter((h) => h[2] === 'Hand'))) if (Math.abs(q[0] - vor) < r) tief = Math.max(tief, q[1] + Math.sqrt(r * r - (q[0] - vor) ** 2)); tief += .0008; const ab = (q) => Math.hypot(q[0] - vor, q[1] - tief) - r;
    const kost = (P, pr) => { let pen = 0; const mn = [9, 9, 9, 9]; for (const q of P) { const a = ab(q); if (a < .0004) pen += .0004 - a; if (a < mn[q[3]]) mn[q[3]] = a; } return pen * 700 + (mn[1] * .4 + mn[2] * 1 + mn[3] * 1.2) * 60 + pr; };
    ['Index', 'Middle', 'Ring', 'Pinky'].forEach((na, i) => { const P = Lh.filter((h) => h[2] === na); let b = [1e9]; const T = (x, y, z) => { if (x < -5 || y < 0 || z < 0) return; FI_.f[i] = [x, y, z]; const c = kost(pts(P), Math.abs(z - y * .6) * .004); if (c < b[0]) b = [c, [x, y, z]]; }; for (let x = 0; x <= 90; x += 15) for (let y = 0; y <= 100; y += 14) T(x, y, y * .6); for (const e of [7, 3]) { const [x, y, z] = b[1]; for (const a of [-e, 0, e]) for (const c of [-e, 0, e]) for (const g of [-e, 0, e]) T(x + a, y + c, z + g); } FI_.f[i] = b[1]; });
    { const P = Lh.filter((h) => h[2] === 'Thumb'); let b = [1e9]; const T = (x, y) => { FI_.d = [x, y]; const c = kost(pts(P), Math.abs(y - 25) * .004); if (c < b[0]) b = [c, [x, y]]; }; for (let x = -45; x <= 60; x += 15) for (let y = -10; y <= 60; y += 14) T(x, y); for (const e of [7, 3]) { const [x, y] = b[1]; for (const a of [-e, 0, e]) for (const c of [-e, 0, e]) T(x + a, y + c); } FI_.d = b[1]; }
    const o = { vor, tief, fi: { f: FI_.f.map((x) => [...x]), d: [...FI_.d], s: 0 }, sg, D: Math.sign(D.dot(H.D)) }; return (this.griffe[key] = o);
  }
  // Hand umfasst eine Stange: m = Punkt auf der Achse, achse = Richtung zur Daumenseite, N = Richtung, in die die Handflaeche drueckt (Hand -> Stange)
  stab(m, achse, N, r = .015, o = {}) { return (t, s) => { const g = this.runde(s, r), wt = (x) => v(typeof x === 'function' ? x(t) : x), d = wt(achse).normalize(), n = wt(N); n.addScaledVector(d, -n.dot(d)).normalize(); const F = new V3().crossVectors(n, d).multiplyScalar(g.D), lo = o.locker ? (typeof o.locker === 'function' ? o.locker(t) : o.locker) : 0; return { p: wt(m).addScaledVector(F, -g.vor).addScaledVector(n, -g.tief - lo * .035), F, N: n, pol: o.pol && wt(o.pol), fi: lo > 0 ? mF(g.fi, FI.greifen, lo) : g.fi, fest: lo < .05 }; }; }
  // Handflaeche auf einer Flaeche: m = Mitte der Hand auf der Flaeche, N = in die Flaeche hinein, F = Fingerrichtung
  flach(m, N, F, o = {}) { return (t, s) => { const wt = (x) => v(typeof x === 'function' ? x(t) : x), H = this.sp.hand[s], n = wt(N).normalize(), f = wt(F); f.addScaledVector(n, -f.dot(n)).normalize(); return { p: wt(m).addScaledVector(f, -H.lang * .8).addScaledVector(n, -(this.dicke(s) + (o.ab ? (typeof o.ab === 'function' ? o.ab(t) : o.ab) : 0))), F: f, N: n, pol: o.pol && wt(o.pol), fi: o.fi || 'auf', fest: true }; }; }
  dicke(s) { if ((this._d ||= {})[s]) return this._d[s]; const p = this.sp, H = p.hand[s], hb = p.k[s + 'Hand']; this.obj.updateMatrixWorld(true); p.finger(s, FI.auf); hb.updateMatrixWorld(true); const hp = hb.getWorldPosition(v(0, 0, 0)), hq = hb.getWorldQuaternion(new Q()).invert(), F = H.F.clone().normalize(), N = H.N.clone().addScaledVector(F, -H.N.dot(F)).normalize(), x = v(0, 0, 0); let d = 0; for (const h of p.handhaut(s)) d = Math.max(d, p.hautpunkt(h, x).sub(hp).applyQuaternion(hq).dot(N)); return (this._d[s] = d + .001); }
  // Handy vor den Augen: Lage {p,q}; ab = Abstand, x/y Versatz im Blickrahmen, kipp = nach hinten geneigt
  handyLage(o = {}) { const { x = .012, y = -.02, z = .205, kipp = 10, dreh = -4, roll = -3 } = o; return { p: this.sichtP(x, y, z), q: this.rahmen.clone().multiply(new Q().setFromEuler(new Euler(-kipp * G, dreh * G, roll * G))) }; }
  amHandy(lage) { return amGeraet(lage, { pol: this.leibD(.55, -1, -.1).toArray() }); }
  geraetIn(s) { return geraetAn(this.sp, s); }
  // im Blickrahmen gehaltene freie Haende
  frei(x, y, z, F, N, fi = 'locker') { return () => ({ p: this.sichtP(x, y, z), F: this.sichtD(...F), N: this.sichtD(...N), fi }); }
  rennen(ph, k = 1) { return (t, s) => { const sg = s === 'Left' ? -1 : 1, a = sin((ph(t) + (sg > 0 ? 0 : 1)) * PI) * k; return { p: this.leibP(sg * (.15 - .05 * a), -.30 + .10 * a, .26 + .14 * a), F: this.leibD(-sg * .25, .35 + .55 * a, 1), N: this.leibD(-sg, -.1, .1), fi: this.runde(s, .010).fi }; }; }
  // Kriechen: Haende greifen abwechselnd nach vorn ins Gras; z0 = zurueckgelegter Weg (m)
  unten(s) { return this.frei(s * .24, -.66, .24, [0, .5, 1], [-s, 0, 0]); }   // Hand wartet unter dem Bildrand (s = -1 links, 1 rechts)
  kriechen(weg, boden = 0, L = .34) { return (t, s) => { const sg = s === 'Left' ? -1 : 1, q = weg(t) / L + (sg > 0 ? 0 : .5), n = Math.floor(q), u = q - n, vorn = .58, f = this.leibD(0, 0, 1); f.y = 0; f.normalize(); const r = v(-f.z, 0, f.x), hub = u > .62 ? (u - .62) / .38 : 0, zu = hub ? mix(-.62 * L, .38 * L * 0, weich(hub)) : -u * L; const m = this.auge.clone().addScaledVector(f, vorn + zu).addScaledVector(r, sg * .105); m.y = boden + sin(hub * PI) * .09; return { ...this.flach(m, [0, -1, 0], f.clone().addScaledVector(r, -sg * .25), {})(t, s), pol: r.clone().multiplyScalar(sg).add(v(0, .3, -.2)) }; }; }
}
export const FI = { handy: { f: [[1, 3, 6], [1, 4, 46], [1, 4, 40], [0, 3, 5]], d: [-20, 0], s: 2 },
  locker: { f: [[14, 22, 14], [20, 27, 16], [25, 31, 18], [30, 34, 20]], d: [10, 12], s: 0 }, auf: { f: [[1, 2, 2], [1, 2, 2], [1, 3, 2], [2, 3, 2]], d: [-14, 2], s: 6 }, gespreizt: { f: [[-4, 8, 6], [-6, 8, 6], [-4, 9, 6], [-2, 12, 8]], d: [-18, 4], s: 11 },
  faust: { f: [[68, 88, 58], [72, 90, 58], [74, 90, 58], [76, 88, 56]], d: [36, 42], s: 0 }, greifen: { f: [[8, 16, 10], [9, 17, 10], [10, 18, 10], [12, 20, 12]], d: [-30, 0], s: 4 }, zeigen: { f: [[4, 8, 6], [64, 84, 52], [70, 86, 54], [72, 84, 52]], d: [34, 36], s: 0 }, krampf: { f: [[20, 40, 30], [22, 42, 30], [24, 42, 30], [26, 40, 28]], d: [0, 14], s: 5 },
};
const mF = (a, b, k) => ({ f: a.f.map((x, i) => x.map((y, j) => y + (b.f[i][j] - y) * cl(k * 1.15 - i * .05))), d: a.d.map((y, j) => y + (b.d[j] - y) * cl(k)), s: a.s + (b.s - a.s) * cl(k) });
function mZ(a, b, k) { const p = a.p.clone().lerp(b.p, k), r = (x, y) => { const q = x.clone().lerp(y, k); return q.lengthSq() < 1e-4 ? y.clone() : q.normalize(); }; return { p, F: r(a.F, b.F), N: r(a.N, b.N), pol: r(a.pol, b.pol), fi: mF(a.fi, b.fi, k), fest: b.fest && k > .98 }; }
export { THREE, v, ns, cl, zug, spur };
