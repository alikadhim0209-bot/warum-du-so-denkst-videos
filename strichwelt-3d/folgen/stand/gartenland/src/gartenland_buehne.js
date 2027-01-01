// Folge "gartenland": EINE Strasse fuer den ganzen Film. Je Stimmung eine Buehne, alle Plaetze stehen in ORT (Anschlussliste).
import { vorstadt, zwerg, lichterkette } from './orte_aussen.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { Ort } from './aussen_basis.js';
import { Kamera, klemm, weich, misch, stoss, spur } from './folge.js';
import { fliege, umkreise, kran } from './fahrten.js';
import { Figur, redet, mische, posenspur, SCHRITT, menge } from './figur.js';
import { effekt } from './effekte.js';
import { Fahrzeug } from './fahrzeuge.js';
import { imWagen } from './helfer.js';
import { Katze, stempelt, gaehnt, GANGLAENGE } from './gartenland_katze.js';
import { Flammen } from './gartenland_feuer.js';
import * as D from './gartenland_dinge.js';
import * as L from './gartenland_leute.js';
export * from './gartenland_dinge.js'; export * from './gartenland_leute.js';
export { Kamera, klemm, weich, misch, stoss, spur, fliege, umkreise, kran, Figur, redet, mische, posenspur, SCHRITT, effekt, Fahrzeug, imWagen, Katze, stempelt, gaehnt, Flammen, GANGLAENGE, zwerg, lichterkette, menge };
const { V, PI, THREE, Bau, tafel } = D;
// ---------- Anschlussliste: wer wohnt wo, was steht wo (Meter, +z = Fredseite, Wind weht nach -x) ----------
export const ORT = {
  fred: { schranke: [2.2, 8.15], l: 3.0, haus: [6.15, 8.75], mast: [9.3, 9.4], schuppen: [11.5, 14.1], tor: [2.0, 5.4, 8.75], zwerg: [1.1, 9.6] },
  udo: { schranke: [14.35, 8.15], l: 3.0, haus: [18.3, 8.75], mast: [13.95, 9.5], einfahrt: [-6.0, 4.75] },
  hecke: { x: 13.4, z0: 8.6, z1: 15.8, hoch: 1.23 },
  andere: { gisela: 5, peter: 3, baecker: 2, ingrid: 1, holger: 7, jens: 0, renate: 8 },
  markt: [-79, 7.5],
};
const B_ = new Map(); export const buehne = (R, st = 'tag') => B_.get(st) || B_.set(st, new Buehne(R, st)).get(st);
const LI = { tag: 'tag', morgen: 'tag', nachmittag: 'tag', sonnenuntergang: 'abend', nacht: 'nacht' };
export class Buehne {
  constructor(R, st) {
    this.st = st; const dunkel = st === 'nacht', pf = Ort.prototype.pflanze; /* freie Sicht auf Freds Garten */ Ort.prototype.pflanze = function (q, x) { return pf.call(this, q.filter((b) => !(b.z > 0 && b.z < 21 && b.x > -13 && b.x < 19)), x); }; const o = (this.o = vorstadt(R, { stimmung: st, seiten: 'beide', ...(st === 'morgen' ? { sonne: [-9, 9, -14] } : {}) })); this.scene = o.scene; this.look = o.look; this.W = o.W; Ort.prototype.pflanze = pf; fernwelt(o, { ort: 'vorstadt' }); this.leben = leben(o, { ort: 'vorstadt', dichte: 0.6, sperre: [[-64, 40, -9, 20]] });
    this.P = o.punkte; this.cam = new Kamera(45); this.li = { ton: dunkel ? '#c8cdf2' : st === 'sonnenuntergang' ? '#ffe9e0' : '#ffffff', seite: -1, stufe: { sat: o.look.sat, con: o.look.con, lift: o.look.lift }, ...(st === 'sonnenuntergang' ? { rand: '#ff9a4c' } : dunkel ? { rand: '#ff8a3c' } : {}) };
    this.F = {}; this.K = {}; this.N = {}; this.fx = {}; this.an = new Set(); for (const k of [4]) { this.P.zwerge[k].gruppe.visible = false; this.P.sprenger.gruppe.visible = false; }
    // Hecke zwischen Fred und Udo (zu hoch, 1.23 m) und ein Stueck vorn: dort misst Herr Stempel
    const H = ORT.hecke, b = new Bau(o.W), hc = dunkel ? 0x4f8a38 : 0x58a834; D.hecke(b, H.z1 - H.z0, H.hoch, 0.66, [H.x, 0.04, (H.z0 + H.z1) / 2], { r: [0, PI / 2, 0], seed: 3, c: hc }); D.hecke(b, 2.5, H.hoch, 0.62, [H.x - 1.25, 0.04, 8.5], { seed: 8, c: hc }); this.scene.add((this.heck = b.fertig()));
    this.lam = [0, 1].map(() => o.licht([0, -9, 0], { k: 0, weite: 9 })); // zwei feste Lampen, sonst uebersetzt der Renderer neu
  }
  auf(t) { this.an.clear(); this.t = t; this.o.fokus = null; this.li_ = 0; for (const l of this.lam) { l.userData.k = 0; l.intensity = 0; } return this; }
  lampe(p, farbe = 0xffb050, k = 3, weite = 8) { const l = this.lam[this.li_++ % 2]; l.position.set(...p); l.color.set(farbe); l.distance = weite; l.userData.k = k; l.intensity = k; }
  zeig(g) { this.an.add(g); g.visible = true; return g; }
  ding(name, mach, p, r, s = 1) { const d = (this.N[name] ??= (() => { const q = mach(this.W); this.scene.add(q.g || q); return q; })()), g = d.g || d; this.zeig(g); if (p) g.position.set(...p); if (r) typeof r === 'number' ? g.rotation.set(0, r, 0) : g.rotation.set(...r); typeof s === 'number' ? g.scale.setScalar(s) : g.scale.set(...s); return d; }
  figur(name, look, x, z, pose, t, y = null) {
    const f = (this.F[name] ??= (() => { const q = new Figur(look, { licht: this.li, guete: 1.45 }); this.scene.add(q.g); return q; })()); this.zeig(f.g); f.g.position.set(x, y ?? (Math.abs(z) > 7.85 ? 0.1 : Math.abs(z) > 6.1 ? 0.06 : Math.abs(z) > 4.1 ? 0.05 : 0.01), z);
    const g = pose.griff, hw = look.hoch, al = pose.vorne, zu = pose.zuletzt; if (g || hw || al || zu) pose = { ...pose, ...(Object.values(g || {}).some((q) => q.bild) ? { raum: Math.max(1.3, pose.raum || 0) } : {}), vorne: (c, S, K) => { if (hw) L.hochwasser(look.hose)(c, S, K); al?.(c, S, K); for (const k in g || {}) (g[k].bild || g[k].papier ? L.blatt : g[k].flach ? L.daumen : L.finger)(c, S, k, g[k]); zu?.(c, S, K); } };
    f.zeige(pose, this.cam, t); return f;
  }
  fred(x, z, p, t, y) { return this.figur('fred', L.FRED, x, z, { hut: { art: L.KRONE }, ...p }, t, y); }
  udo(x, z, p, t, y) { return this.figur('udo', L.UDO, x, z, { hut: { art: L.KRONE_UDO }, ...p }, t, y); }
  udoP(x, z, p, t, y) { return this.figur('udoP', L.UDOPYJAMA, x, z, { hut: { art: L.KRONE_UDO }, ...p }, t, y); }
  stempel(x, z, p, t, y) { return this.figur('stempel', { ...L.STEMPEL, hoch: true }, x, z, p, t, y); }
  post(x, z, p, t, y) { return this.figur('post', L.POST, x, z, p, t, y); }
  kind(x, z, p, t, y) { return this.figur('tochter', L.TOCHTER, x, z, { ...p, vorne: (c, S, K) => { L.rucksack()(c, S, K); p.vorne?.(c, S, K); } }, t, y); }
  katze(p, t, name = 'katze') { const k = (this.K[name] ??= (() => { const q = new Katze(); this.scene.add(q.g); return q; })()); this.zeig(k.g); k.zeige(p, t); return k; }
  // Katze auf der Theke des Grenzhaeuschens, schaut zur Strasse
  katzeDienst(p, t) { const [x, z] = ORT.fred.haus; return this.katze({ x: x + 0.02, y: 0.925, z: z - 0.33, r: PI / 2, haltung: 'sitzt', schwanz: 'legt', ...p }, t); }
  effekt(name, mach) { const e = (this.fx[name] ??= (() => { const q = mach(); this.scene.add(q.g); return q; })()); this.zeig(e.g); return e; }
  flammen(L_, t, o = {}) { const f = (this.N.flammen ??= (() => { const q = new Flammen(70); this.scene.add(q.g); return q; })()); this.zeig(f.g); f.zeige(L_, t, this.cam, { wind: [-0.28, 0.04], ...o }); return f; }
  wagen(name, art, o) { const a = (this.N[name] ??= (() => { const q = new Fahrzeug(art, o); this.scene.add(q.g); return q; })()); this.zeig(a.g); return a; }
  // ---- Laender ----
  schuppen(o = {}) { const [x, z] = ORT.fred.schuppen; const q = this.ding('schuppen', (W) => D.schuppen(W), [x, 0.04, z]); q.userData.schild.visible = o.schild !== false; return q; }
  zwerg(r = PI / 2, p = ORT.fred.zwerg, y = 0.04, s = 2.1) { return this.ding('zwerg', (W) => zwerg(W), [p[0], y, p[1]], r, s); }
  bogen(name, land, x0, x1, z, { h = 2.75, dreh = 0, hoch = 0.56, y = 0 } = {}) { return this.ding(name, (W) => { const B = new Bau(W), l = x1 - x0, A = D.LAND[land]; for (const x of [0, l]) { B.kasten('farbe', [0.11, h + 0.5, 0.11], [x, (h + 0.5) / 2, 0], { c: A.f }); B.geo('farbe', new THREE.SphereGeometry(0.1, 12, 10), { p: [x, h + 0.56, 0], c: A.f2 }); } const g = B.fertig(), hx = '#' + new THREE.Color(A.f).getHexString(), T = tafel(l - 0.16, hoch, [[A.name, 1]], { grund: hx, rand: '#ffffff', farbe: '#ffffff', px: 220 }); T.position.set(l / 2, h + 0.14, -0.06); T.rotation.y = PI; g.add(T); return g; }, [dreh ? x1 : x0, 0.04 + y, z], dreh); }
  // o: zaun 0..1 (waechst), w Schrankenwinkel, hoch Mast, auf Fahne entfaltet, haus, bogen
  fredonien(t, { zaun = 1, w = 0, hoch = 5.6, auf = 1, haus = true, bogen = true, mast = true, wind = 1, rot = 0, fb = 2.3, fh = 1.5, schranke = true } = {}) {
    const A = ORT.fred, q = {}; const zu = typeof zaun === 'function' ? zaun : () => zaun; [[6.95 + 2.6, 1.3], [6.95 + 1.3, 1.3], [6.95, 1.3], [0.6, 1.45], [-0.85, 1.45]].forEach(([x, l], i) => { const u = zu(i); if (u > 0.01) this.ding('z' + i, (W) => D.bretter(W, l, { seed: 2 + i }), [x, 0.05, 8.15], 0, [1, u, 1]); });
    if (schranke) q.schranke = this.ding('sF', (W) => new D.Schranke(W, { l: A.l, schild: [['GRENZE', 1]] }), [A.schranke[0], 0.05, A.schranke[1]]).zeige(w); if (haus) q.haus = this.ding('hF', (W) => D.haeuschen(W, { f: 0x2f6fd8, f2: 0xffcf2e, text: 'ZOLL', marke: true }), [A.haus[0], 0.05, A.haus[1]]); if (bogen) this.bogen('bF', 'fred', A.tor[0], A.tor[1], A.tor[2]); if (mast) q.mast = this.ding('mF', (W) => new D.Mast(W, 'fred', { b: 2.3, h: 1.5 }), [A.mast[0], 0.05, A.mast[1]]).zeige(t, { hoch, auf, wind, rot, b: fb, h: fh }); return q; }
  udonien(t, { w = 0, hoch = 8.4, auf = 1, rot = 0, einfahrt = null, mast = true, fb = 4.2, fh = 2.7, schranke = true, zaun = 1 } = {}) { const A = ORT.udo, q = {}; if (schranke) q.schranke = this.ding('sU', (W) => new D.Schranke(W, { l: A.l, c: 0x8a3fc0, c2: 0xff8a1e, schild: [['GRENZE', 1]] }), [A.schranke[0], 0.05, A.schranke[1]]).zeige(w); this.ding('hU', (W) => D.haeuschen(W, { f: 0x8a3fc0, f2: 0xff8a1e, text: 'ZOLL', hoch: 2.5 }), [A.haus[0], 0.05, A.haus[1]], 0, 1.12); this.bogen('bU', 'udo', 14.15, 17.55, 8.75, { h: 3.1, hoch: 0.7 }); if (zaun) this.ding('zU', (W) => D.bretter(W, 7.4, { seed: 9, c: [0x8a3fc0, 0xff8a1e] }), [24.2, 0.05, 8.15], 0, [1, zaun, 1]);
    if (mast) q.mast = this.ding('mU', (W) => new D.Mast(W, 'udo', { b: 4.2, h: 2.7 }), [A.mast[0], 0.05, A.mast[1]]).zeige(t, { hoch, auf, rot, ph: 1.3, b: fb, h: fh }); if (einfahrt !== null) q.einfahrt = this.ding('sE', (W) => new D.Schranke(W, { l: 5.3, c: 0x8a3fc0, c2: 0xff8a1e, schild: [['UDONIEN', 1]] }), [A.einfahrt[0], 0.05, A.einfahrt[1]]).zeige(einfahrt); return q; }
  platz(n) { const v = ORT.andere[n], H = this.P.haeuser[v], s = H.seite, p = H.punkt(3.4, 0, 0); return { x: p.x, s, z: s * 4.62, mast: [p.x + 3.6, s * 8.6], haus: [p.x + 3.5, s * 6.95], v }; }
  // w(n) Winkel je Land
  land(n, t, { w = 0, hoch = 6.2, mast = true, haus = true, schranke = true } = {}) { const q = this.platz(n), A = D.LAND[n], r = q.s > 0 ? 0 : PI, k = q.s; if (schranke) this.ding('s_' + n, (W) => new D.Schranke(W, { l: 5.0, c: A.f, c2: A.f2 === 0xffffff || n === 'baecker' ? A.f2 : 0xffffff }), [q.x - k * 2.5, 0.05, q.z], r).zeige(w); if (haus) this.ding('h_' + n, (W) => D.haeuschen(W, { f: A.f, f2: A.f2, text: 'ZOLL' }), [q.haus[0], 0.05, q.haus[1]], r); this.bogen('b_' + n, n, q.x - 2.6, q.x + 2.6, k * 5.0, { h: 2.95, dreh: r, hoch: 0.7 }); if (mast) this.ding('m_' + n, (W) => new D.Mast(W, n, { b: 2.9, h: 1.9 }), [q.mast[0], 0.05, q.mast[1]]).zeige(t, { hoch, ph: q.v * 1.7 }); return q; }
  alle(t, w = () => 0) { Object.keys(ORT.andere).forEach((n, i) => this.land(n, t, { w: w(n, i), hoch: 5.6 + (i % 3) * 0.9 })); }
  ende(t) { const mk = this.N.hF?.userData.marke; if (mk) mk.visible = this.cam.schuss === undefined || this.cam.schuss % 26 < 12; const alle = [...Object.values(this.F).map((f) => f.g), ...Object.values(this.K).map((f) => f.g), ...Object.values(this.N).map((f) => f.g || f), ...Object.values(this.fx).map((e) => e.g)]; for (const g of alle) if (!this.an.has(g)) g.visible = false; for (const e of Object.values(this.fx)) if (this.an.has(e.g)) e.zeige(t, this.cam); this.o.zeige(t, this.cam); }
  // Einstellung: fn(t, s) setzt Kamera und Figuren
  szene(fn, look = {}) { const s = this; return { scene: s.scene, cam: s.cam, get look() { return { ...s.o.look, line: 0.66, far: 130, bloom: 0.42, thick: 1.2, ...look }; }, zeige(t) { s.auf(t); fn(t, s); s.ende(t); } }; }
}
// Kamerafahrten hintereinander: [[t0, [[t, pos, ziel, fov], ...], opts], ...]
// weicher dunkler Fleck unter Fahrzeugen in der Nacht, damit die Raeder sichtbar stehen
export const bodenschatten = () => { const tx = D.canvasTex(256, 128, (c) => { c.save(); c.scale(1, 0.5); const q = c.createRadialGradient(128, 128, 30, 128, 128, 126); q.addColorStop(0, 'rgba(0,0,6,1)'); q.addColorStop(0.72, 'rgba(0,0,6,.93)'); q.addColorStop(1, 'rgba(4,4,14,0)'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); c.restore(); }), m = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 5.2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.userData.kind = 'noink'; m.renderOrder = 30; return m; };
// Seil zwischen zwei Punkten
export const seil = (s, name, a, b, d = 0.018, c = 0xe8d8a8) => { const A = new V(...a), D_ = new V(...b).sub(A), g = s.ding(name, (W) => { const q = new Bau(W); q.stange('farbe', d, [0, 0, 0], [0, 1, 0], { c }); return q.fertig(); }, a); g.scale.set(1, D_.length(), 1); g.quaternion.setFromUnitVectors(new V(0, 1, 0), D_.normalize()); return g; };
export const schnitte = (cam, Q, t, o = {}) => { let i = Q.length - 1; while (i > 0 && t < Q[i][0]) i--; cam.schuss = Q[i][0]; fliege(cam, Q[i][1], t, { wackeln: 0.006, ...o, ...(Q[i][2] || {}) }); return i; };
// Gehen ohne Rutschen: Weg als [[t, x, z], ...]
export const gang = (K, t, gr = 1, art = 'geht') => { let w = 0, i = 1; for (; i < K.length && t > K[i][0]; i++) w += Math.hypot(K[i][1] - K[i - 1][1], K[i][2] - K[i - 1][2]); if (i >= K.length) { const a = K[K.length - 1]; return { x: a[1], z: a[2], weg: w, laeuft: false, r: K.length > 1 ? Math.atan2(-(a[2] - K[K.length - 2][2]), a[1] - K[K.length - 2][1]) : 0 }; } const a = K[i - 1], b = K[i], u = klemm((t - a[0]) / (b[0] - a[0])), d = Math.hypot(b[1] - a[1], b[2] - a[2]); return { x: misch(a[1], b[1], u), z: misch(a[2], b[2], u), weg: w + d * u, laeuft: d > 0.01 && u > 0, r: Math.atan2(-(b[2] - a[2]), b[1] - a[1]) }; };
export const geht = (g, gr = 1, art = 'geht') => (g.laeuft ? { haltung: art, laufphase: g.weg / (SCHRITT[art] * gr), nach: g.r } : {});
