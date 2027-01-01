// Folge "marathon": Buehne. Haelt eine Welt und alles, was darin auftritt; was in einem Bild nicht gerufen wird, ist unsichtbar.
import { Kamera, klemm, weich, misch, stoss, spur } from './folge.js';
import { fliege, umkreise, kran } from './fahrten.js';
import * as L from './marathon_leute.js';
import * as W from './marathon_welt.js';
import { Menge } from './marathon_menge.js';
import { effekt } from './effekte.js';
import { Auto } from './marathon_auto.js';
import { Herde } from './marathon_hund.js';
import { Stadion } from './marathon_stadion.js';
import { Insel, Stadt, Kneipe } from './marathon_insel.js';
export * from './marathon_leute.js'; export * from './marathon_auto.js'; export * from './marathon_insel.js'; export * from './marathon_stadion.js'; export * from './marathon_welt.js';
export { Kamera, klemm, weich, misch, stoss, spur, fliege, umkreise, kran, effekt, Menge };
const V = W.V, Q_ = new Map();
export const buehne = (R, name, mach) => Q_.get(name) || Q_.set(name, new Buehne(R, mach(R))).get(name);
export class Buehne {
  constructor(R, welt) { this.R = R; this.welt = welt; this.scene = welt.scene; this.W = welt.W; this.li = welt.li; this.cam = new Kamera(45); this.F = {}; this.N = {}; this.fx = {}; this.an = new Set(); this.Q = []; }
  auf(t) { this.an.clear(); this.t = t; this.Q = []; this.welt.o.fokus = null; if (this.welt.maisnetz) this.welt.maisnetz.visible = false; }
  zeig(g) { this.an.add(g); g.visible = true; return g; }
  ding(name, mach, p, r, s = 1) { const d = (this.N[name] ??= (() => { const q = mach(this.W); this.scene.add(q.g || q); return q; })()), g = d.g || d; this.zeig(g); if (p) g.position.set(...p); if (r !== undefined) typeof r === 'number' ? g.rotation.set(0, r, 0) : g.rotation.set(...r); typeof s === 'number' ? g.scale.setScalar(s) : g.scale.set(...s); return d; }
  // pose extra: nr (Nummer an/aus), hosebis, fransen, griff {r:{ding,w,sp,g,b}}, vorne
  figur(name, look, x, z, pose, t = this.t, y = 0) {
    const f = (this.F[name] ??= (() => { const q = new L.Figur(look, { licht: this.li, guete: 1.4 }); this.scene.add(q.g); return q; })()); this.zeig(f.g); f.g.position.set(x, y, z); this.cam.updateMatrixWorld();
    const d = L.koerper(pose, x, z, this.cam), bis = pose.hosebis ?? look.bis, n = pose.nr === undefined ? look.nummer : pose.nr, g = pose.griff, al = pose.vorne, lauf = pose.haltung === 'rennt' || pose.haltung === 'geht';
    const p = { ...pose, vorne: (c, S, K) => { if (bis) L.hose(c, S, K, { f: look.hosef || look.hose, bis, fransen: pose.fransen || 0, bein: look.bein || 1, dreh: d }); if (n) L.nummer(c, S, K, n, d); if (bis || n) for (const k of ['l', 'r']) { const fern = (S['fern' + k] > 0.5), kp = S.kopf, h = S['h' + k]; if (!fern && !pose.haelt && Math.hypot(h[0] - kp[0], h[1] - kp[1]) > 1.15) L.armvor(c, S, K, k); } al?.(c, S, K); for (const k in g || {}) if (g[k]) L.finger(c, S, k, g[k]); } };
    if (g) p.raum = Math.max(1.35, pose.raum || 0); f.zeige(p, this.cam, t); return f;
  }
  // Laeufer: q = { weg, s, art, lang, ph, ... } aus schritte()
  lauf(name, look, q, pose = {}, t = this.t) { const g = L.schritte({ gr: (look.groesse || 1) * (0.5 + 0.5 * (look.bein || 1)), ...q }, this.cam), m = g.pose; const f = this.figur(name, look, g.x, g.z, { ...m, ...pose, versatz: pose.versatz ? [pose.versatz[0], pose.versatz[1] + m.versatz[1]] : m.versatz, fuss: pose.fuss || m.fuss }, t, typeof q.boden === 'function' ? q.boden(g.x, g.z) : q.boden || 0); f.ort = g; return f; }
  felix(x, z, p, t, y) { return this.figur('felix', L.FELIX, x, z, p, t, y); }
  // Auto mit Mitfahrern: leute = [[name, look, [vor, seite, sitz], pose]]; Sitze siehe SITZ
  auto(x, z, r = 0, o = {}, leute = []) { const a = this.ding('auto' + (o.nr || ''), (W) => new Auto(W), [x, o.y || 0, z], r); const ru = o.ruck ?? 0.012 * Math.sin(this.t * 23) + 0.01 * Math.sin(this.t * 37); a.zeige({ ...o, ruck: ru }); a.g.updateMatrixWorld(true); for (const [n, look, s, pose] of leute) { const p = a.k.localToWorld(new V(s[0], 0, s[1])); this.figur(n, look, p.x, p.z, { haltung: 'sitzt', nach: r, sitzhoehe: s[2] - 0.56, schatten: false, bodenschatten: false, ...pose }, this.t, 0.56 + ru + (o.y || 0)); } return a; }
  hunde(P) { const h = (this.N.hunde ??= (() => { const q = new Herde(2, { nah: 2, ab: 99 }); this.scene.add(q.g); return q; })()); this.zeig(h.g); h.zeige(P, this.cam, this.t); return h; }
  staub(q) { this.Q.push(q); }
  effekt(name, mach) { const e = (this.fx[name] ??= (() => { const q = mach(); this.scene.add(q.g); return q; })()); this.zeig(e.g); return e; }
  menge(name, orte, zu, o = {}) { const m = (this.N[name] ??= new Menge(this.R, this.scene, orte(), { licht: this.li, ...o })); this.zeig(m.g); m.zeige(this.t, zu); return m; }
  ende(t) {
    if (this.Q.length) { const s = (this.N.staub ??= (() => { const q = new W.Staub(420, this.welt.staubfarbe ?? 0xe6c894); this.scene.add(q.g); return q; })()); this.zeig(s.g); s.c = this.cam.getWorldPosition(new V()); s.zeige(t, this.Q, this.scene); }
    for (const g of [...Object.values(this.F).map((f) => f.g), ...Object.values(this.N).map((f) => f.g || f), ...Object.values(this.fx).map((e) => e.g)]) if (!this.an.has(g)) g.visible = false;
    for (const e of Object.values(this.fx)) if (this.an.has(e.g)) e.zeige(t, this.cam); this.welt.zeige(t, this.cam);
  }
  szene(fn, look = {}) { const s = this; return { scene: s.scene, cam: s.cam, get look() { return { ...s.welt.o.look, line: 0.66, far: 130, bloom: 0.42, thick: 1.2, ...look }; }, zeige(t) { s.auf(t); fn(t, s); s.ende(t); } }; }
}
export const schnitte = (cam, Q, t, o = {}) => { let i = Q.length - 1; while (i > 0 && t < Q[i][0]) i--; fliege(cam, Q[i][1], t, { wackeln: 0.006, ...o, ...(Q[i][2] || {}) }); return i; };
export const land = (R, st, o = {}) => buehne(R, 'land_' + st, (r) => new W.Land(r, { stimmung: st, ...(st === 'm_gold' ? { sonne: [-14, 10, -7] } : {}), ...o }));
export const SITZ = { fahrer: [0.0, -0.22, 0.9], hinten: [-1.14, 0.1, 1.0] };
export const stadion = (R, st = 'm_mittag') => buehne(R, 'stadion_' + st, (r) => new Stadion(r, { stimmung: st })), insel = (R) => buehne(R, 'insel', (r) => new Insel(r)), kneipe = (R) => buehne(R, 'kneipe', (r) => new Kneipe(r)), stadt = (R) => buehne(R, 'stadt', (r) => new Stadt(r));
// gleichmaessiger Lauf: s = v * (t - t0), mit optionaler Beschleunigung am Anfang
export const strecke = (t, t0, v, an = 0) => { const u = Math.max(0, t - t0); return an && u < an ? (v * u * u) / (2 * an) : v * (u - an / 2); };
