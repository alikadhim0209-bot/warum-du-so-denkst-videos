// kurz.js – kleiner Szenen-Baukasten für saboleben01: Eine Szene ist eine Liste von Einstellungen, jede mit Ort, Figuren, Kamera und Handlung.
//   export const szenen = [ kurz({ id, von, bis, ein, stark }, (W) => { …Orte/Figuren/Dinge…; return [ {…Einstellung…}, … ]; }) ];
// Einstellung: { t: Zeit, n: Name, o: Ort, f: [S(fig, x, y, gefuehl, blick, mehr)…], z: [Dinge], k: Kamera, tu(t, {u, s, d}), nach(t, …) }
//   Kamera k: { a: Anteil } alle Figuren (Höhe der ersten) · { p: fig, g: Kopfhöhe im Bild 0…1, dx, tief } Nahaufnahme · { x, y, zoom, fahrt } fest
//   mehr: { geh: [x0, x1, t0?, t1?], renn: [x0, x1, t0?, t1?], vorn: Tempo, wind, lid }
import * as THREE from 'three';
import { satz, wort, weich, klemme, mische } from '../motor/zeit.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse, chaikin } from '../flach2d/form2d.js';
import { ruhe, gehen, rennen, gehenVorn, gefuehl, schauZu, greifen, halten, fertig, kopfPunkt, masse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt } from './hilf_plus.js';
import { einstellungen, kam, zeig, zeigeOrt, nahPunkt, schattenriss as riss } from './hilf_ace.js';
import { ding } from './hilf_faeden.js';
import { erinnerungsBild } from './hilf_ace_faeden.js';

/** Zeit: T(5) Satzanfang · T(5, 0.4) plus Sekunden · T(5, 'Wort') Wortanfang · T(5, 'Wort', −0.1) */
export const T = (n, w = 0, d = 0) => (typeof w === 'string' ? wort(n, w) + d : satz(n).start + w);
export const S = (fig, x, y, g = 'neutral', bl = null, mehr = {}) => ({ fig, x, y, g, bl, ...mehr });
/** Punkt am Kopf in Kopfmaßen: hx in Kopfbreiten (+ = Bild rechts), hy in Kopfhöhen (− = nach unten; −0,5 Kinn, −1,2 Brust, −2 Bauch) */
export const amKopf = (f, hx, hy) => { const M = masse(f), s = f.wurzel.scale, k = kopfPunkt(f); return [k[0] + hx * M.kopfB * s.x, k[1] + hy * M.kopfH * s.y]; };
/** Hand X an einen Punkt in Kopfmaßen (Ellbogen unten) */
export function hand(f, X, hx, hy, k = 1, h = 'faust', o = {}) { if (k <= 0) return; greifen(f, X, amKopf(f, hx, hy), k, { hand: h, ...o }); if (k > 0.4) f.zustand.arm[X] = 'vor'; }
/** Hand X an einen Weltpunkt */
export function fasse(f, X, p, k = 1, h = 'faust', o = {}) { if (k <= 0) return; greifen(f, X, p, k, { hand: h, ...o }); if (k > 0.4) f.zustand.arm[X] = 'vor'; }

class Werk {
  constructor(b, kopf) { this.b = b; this.kopf = kopf; this.orte = []; this.figs = []; this.dinge = []; this.weg = []; }
  ort(baue, opt) { const o = legeOrt(this.b, baue, opt); this.orte.push(o); return o; }
  f(erstelle, m = 0.46, ebene = 60, o = {}) { const f = figur(this.b, erstelle, { x: 540, y: 400, massstab: m, ebene, name: 'f' + this.figs.length, ...o }); f.__seed = 3 + this.figs.length * 2; this.figs.push(f); return f; }
  /** Ding mit Griff im Ursprung (halter bewegen oder halten()) */
  d(erstelle, m = 0.4, ebene = 62, o = {}) { const d = ding(this.b, erstelle, { massstab: m, ebene, ...o }); this.dinge.push(d.halter); return Object.assign(d, { an: d.halter }); }
  g(ebene) { const g = gruppe(this.b, ebene); this.dinge.push(g); return g; }
  /** fertiges Hilfsding mit .gruppe oder .wurzel mitschalten */
  z(x) { this.dinge.push(x.gruppe ?? x.wurzel ?? x); return x; }
  /** Erinnerungsbild (runde Blase): bau(i, ort) → { mal(t), kam: [x, y, zoom] } */
  bild(baue, opt, bau, o = {}) {
    const eb = erinnerungsBild(this.b, { radius: 330, ...o }), i = eb.sicht, ort = legeOrt(i, baue, opt), r = bau(i, ort); this.weg.push(eb); const o1 = { benutzt: false };
    const bl = { zeichne(t, k, mitte = [540, 1420], zuWelt = null) { o1.benutzt = true; if (k > 0) { ort.zeichne(t); r.mal(t); i.schaue(r.kam[0], r.kam[1], r.kam[2], 0); } eb.zeichne(t, { mitte, k, zuWelt }); }, frisch() { if (!o1.benutzt) eb.zeichne(0, { k: 0 }); o1.benutzt = false; } };
    (this.blasen ??= []).push(bl); return bl;
  }
  start(liste) {
    const b = this.b, W = this, ende = satz(this.kopf.bis + 1)?.start ?? satz(this.kopf.bis).ende + 0.1;
    const E = einstellungen(this.kopf.id, liste.map((e) => { const k = { ...e.k }, R = { ...k };
      if (k.a) { delete R.a; R.auf = (k.auf ?? e.f.map((q) => q.fig)); R.anteil = k.a; }
      if (k.p) { delete R.p; delete R.g; const M = masse(k.p); R.zoom = (k.g ?? 0.13) * 1920 / (M.kopfH * k.p.wurzel.scale.x); R.punch = k.dx ? nahPunkt(k.p, k.dx, k.tief ?? 0.5) : k.p; R.tiefer = k.tief ?? 0.5; }
      e.__R = R; return [e.t, e.n, R]; }), ende);
    const nachT = liste.slice().sort((p, q) => p.t - q.t);
    return { zeichne(t) {
      const eb = E.bei(t), e = nachT[eb.i], s = t - eb.t0, d = eb.t1 - eb.t0, I = { u: eb.u, s, d, t0: eb.t0, t1: eb.t1 };
      for (const o of W.orte) zeigeOrt(o, o === e.o);
      e.o?.zeichne(t);
      const da = new Set(e.f?.map((q) => q.fig)), dz = new Set((e.z ?? []).map((x) => x.an ?? x.gruppe ?? x.wurzel ?? x));
      for (const f of W.figs) zeig(f, da.has(f));
      for (const g of W.dinge) g.visible = dz.has(g);
      for (const q of e.f ?? []) {
        const f = q.fig, sd = f.__seed;
        if (q.geh || q.renn) { const [x0, x1, a = 0, c = d] = q.geh ?? q.renn; (q.renn ? rennen : gehen)(f, t, { x0, x1, y: q.y, t0: eb.t0 + a, t1: eb.t0 + c, seed: sd }); }
        else if (q.vorn) gehenVorn(f, t, { seed: sd, tempo: q.vorn, x: q.x, y: q.y });
        else ruhe(f, t, { seed: sd, x: q.x, y: q.y });
        gefuehl(f, q.g); f.zustand.wind = q.wind ?? 0.25 + 0.2 * Math.sin(t * 1.7 + sd) + 0.08 * Math.sin(t * 4.1 + sd);
        if (q.lid != null) f.zustand.lid = q.lid;
      }
      for (const q of e.f ?? []) if (q.bl) schauZu(q.fig, q.bl.wurzel ? kopfPunkt(q.bl) : q.bl, 0.85);
      e.tu?.(t, I);
      if (e.k.p && e.k.dx) { const q = nahPunkt(e.k.p, e.k.dx, e.k.tief ?? 0.5), v = e.__R.punch; if (Array.isArray(v)) { v[0] = q[0]; v[1] = q[1]; } }
      kam(b, t, E, { ort: e.o });
      for (const q of e.f ?? []) { if (q.fig.__dunkel) { riss(q.fig, 0); q.fig.__dunkel = false; } fertig(q.fig); }
      e.nach?.(t, I);
      for (const x of W.blasen ?? []) x.frisch();
      autoUt(b, e.utFrei ? [] : (e.f ?? []).map((q) => q.fig));
    }, entferne() { for (const x of W.weg) x.entferne(); } };
  }
}
export const kurz = (kopf, bau) => ({ ut: 'auto', stark: [], ...kopf, baue(b) { const W = new Werk(b, kopf); return W.start(bau(W, b)); } });

// ---------------------------------------------------------------- Dinge am Kopf und in der Hand
/** Gruppe sitzt am Kopf der Figur (Maße in Figur-Einheiten, Ursprung = Kopfmitte). Nach fertig(fig) rufen (nach). */
export function anKopf(g, f, dy = 0, m = 1) { const s = f.wurzel.scale.x, k = kopfPunkt(f), M = masse(f); g.visible = true; g.position.set(k[0], k[1] + dy * M.kopfH * s, 0); g.scale.setScalar(s * m * M.kopfB / 280); g.rotation.z = f.punkte().kopf.a + f.wurzel.rotation.z; }
/** Lucys goldener Gladiatorenhelm mit Kamm und Wangenschutz, Gesicht frei. Auch in der Hand oder am Boden. */
export function lucyHelm(W, ebene = 71) {
  const g = W.g(ebene), st = W.b.stil, add = (p, f, o, k = 2.2) => { const m = form(st, p, f, { kontur: k, ordnung: o }); g.add(m); return m; };
  add(chaikin([[-150, 150], [-176, 230], [-120, 322], [0, 352], [120, 322], [176, 230], [150, 150], [92, 220], [0, 244], [-92, 220]], 2), 0xb23a2c, 0);
  for (let i = -4; i <= 4; i++) g.add(flaeche(st, [[i * 30 - 4, 232 - Math.abs(i) * 11], [i * 30 + 4, 232 - Math.abs(i) * 11], [i * 37 + 3, 338 - i * i * 7], [i * 37 - 5, 338 - i * i * 7]], 0x7c2018, { ordnung: 1 }));
  add(chaikin([[-196, 6], [-206, 90], [-176, 186], [-96, 246], [0, 262], [96, 246], [176, 186], [206, 90], [196, 6], [150, 40], [0, 66], [-150, 40]], 2), 0xe6b93c, 2);
  g.add(flaeche(st, chaikin([[86, 60], [196, 20], [200, 96], [168, 184], [92, 238], [128, 140]], 2), 0xb07f22, { ordnung: 3 }));
  g.add(flaeche(st, chaikin([[-150, 120], [-120, 184], [-70, 216], [-96, 160]], 2), 0xfbe79a, { ordnung: 3 }));
  for (const s of [-1, 1]) { add(chaikin([[s * 198, 26], [s * 204, -60], [s * 160, -122], [s * 128, -96], [s * 134, -20], [s * 150, 40]], 2), s < 0 ? 0xe6b93c : 0xc4922c, 2.5); add(ellipse(s * 172, 18, 17, 17, 0, 14), 0xfbe79a, 4, 1.6); }
  add([[-172, 34], [-150, 68], [0, 92], [150, 68], [172, 34], [148, 30], [0, 54], [-148, 30]], 0xf6d468, 4); add(ellipse(0, 152, 26, 26, 0, 18), 0xb23a2c, 5, 1.8);
  return g;
}
/** Kopfverband ohne Wunde */
export function verband(W, ebene = 71) { const g = W.g(ebene), st = W.b.stil; g.add(form(st, chaikin([[-146, 60], [-140, 112], [0, 132], [140, 112], [146, 60], [0, 82]], 2), 0xf6f2e8, { kontur: 2, ordnung: 0 })); g.add(flaeche(st, [[-120, 84], [120, 108], [121, 100], [-119, 76]], 0xc4bcae, { ordnung: 1 })); return g; }
/** Säbel, Griff im Ursprung, Klinge zeigt nach oben. setze(x, y, winkel, groesse, s): ab s > 0 (Sekunden) bricht die Klinge in Stücke, die mit Schwerkraft fallen */
export function saebel(W, ebene = 63, L = 330) {
  const g = W.g(ebene), st = W.b.stil, teile = [];
  g.add(form(st, [[-9, -46], [9, -46], [10, 26], [-10, 26]], 0x5a3626, { kontur: 1.4, ordnung: 0 })); g.add(form(st, [[-40, 22], [40, 22], [40, 36], [-40, 36]], 0xd8a840, { kontur: 1.4, ordnung: 1 }));
  const n = 6, zk = [0, 10, -8, 9, -10, 6, 0];
  for (let i = 0; i < n; i++) {
    const y0 = 36 + (L * i) / n, y1 = 36 + (L * (i + 1)) / n, w0 = 15 - i * 1.1, w1 = 15 - (i + 1) * 1.1, o = new THREE.Object3D(), yc = (y0 + y1) / 2;
    const p = i === n - 1 ? [[-w0, y0 - yc], [w0, y0 - yc + zk[i]], [0, y1 - yc + 20]] : [[-w0, y0 - yc], [w0, y0 - yc + zk[i]], [w1, y1 - yc + zk[i + 1]], [-w1, y1 - yc]];
    o.add(form(st, p, 0xd6dce6, { kontur: 1.3, ordnung: 2 })); o.position.y = yc; g.add(o); teile.push({ o, yc, i });
  }
  return { gruppe: g, setze(x, y, w, sc = 1, s = -1) {
    g.position.set(x, y, 0); g.rotation.z = w; g.scale.setScalar(sc);
    for (const q of teile) { const u = q.i > 1 ? Math.max(0, s) : 0, vx = (q.i - 3.5) * 130, vy = 260 + q.i * 60, dx = vx * u, dy = vy * u - 1300 * u * u, c = Math.cos(-w), si = Math.sin(-w); q.o.position.set((dx * c - dy * si) / sc, q.yc + (dx * si + dy * c) / sc, 0); q.o.rotation.z = u * (4 + q.i) * (q.i % 2 ? 1 : -1); }
  } };
}
/** Zeitung mit beiden Händen vor der Brust halten. z = W.d(erstelleAceZeitung, m, 70, { punkt: 'mitte' }) */
export function liest(f, z, t, { hy = -1.75, k = 1, zittern = 0, m = 0.46 } = {}) {
  const p = amKopf(f, 0, hy); p[1] += zittern * 5 * Math.sin(t * 41) + 3 * Math.sin(t * 1.4); const h = 262 * m;
  z.halter.position.set(p[0], p[1], 0); z.zustand.rot = 0.02 * Math.sin(t * 2.3) + zittern * 0.03 * Math.sin(t * 33); z.neu();
  for (const [X, s] of [['R', -1], ['L', 1]]) fasse(f, X, [p[0] + s * h * 0.98, p[1] - 20], k, 'faust');
  schauZu(f, p, 0.8);
}
/** Figur dunkel färben (nach fertig rufen); in der nächsten Einstellung sind die Farben von selbst wieder da */
export function schattenriss(f, k = 1, ton) { riss(f, k, ton); f.__dunkel = true; }
export { weich, klemme, mische, satz, wort };
/** Ding d in Hand X, bleibt aufrecht (w = zusätzliche Drehung in der Welt) */
export function aufrecht(f, X, d, w = 0) { halten(f, X, d.halter ?? d, { winkel: -f.punkte()['hand_' + X].a - f.wurzel.rotation.z + w }); }
/** Sabos Zylinder ohne Kopf (treibt auf dem Wasser): Ursprung = Mitte der Krempe */
export function zylinder(W, ebene = 60) {
  const g = W.g(ebene), st = W.b.stil, add = (p, f, o, k = 2) => g.add(form(st, p, f, { kontur: k, ordnung: o }));
  add(chaikin([[-78, 4], [-84, 150], [-60, 164], [60, 164], [84, 150], [78, 4]], 1), 0x2f5fb4, 1); add([[-80, 14], [80, 14], [81, 46], [-81, 46]], 0x1c2f66, 2, 1.6);
  g.add(flaeche(st, [[34, 52], [72, 52], [76, 150], [40, 156]], 0x234a92, { ordnung: 3 })); add(ellipse(0, 0, 132, 20, 0, 30), 0x2f5fb4, 4);
  for (const s of [-1, 1]) { add(ellipse(s * 26, 34, 21, 21, 0, 18), 0xd8a840, 5, 1.6); add(ellipse(s * 26, 34, 13, 13, 0, 14), 0xbfe0ee, 6, 1); }
  return g;
}
/** Prall gefüllter Münzsack, Griff (zugebundener Hals) im Ursprung, hängt nach unten */
export function sack(W, ebene = 66, m = 1) {
  const g = W.g(ebene), st = W.b.stil, add = (p, f, o, k = 1.8) => g.add(form(st, p.map(([x, y]) => [x * m, y * m]), f, { kontur: k, ordnung: o }));
  add(chaikin([[-16, 6], [-30, 30], [-10, 22], [2, 34], [12, 22], [30, 28], [16, 6]], 1), 0xb98a52, 0); add(chaikin([[-14, 2], [-58, -40], [-66, -100], [-30, -128], [34, -128], [66, -98], [56, -40], [14, 2]], 2), 0xa8773f, 1);
  g.add(flaeche(st, chaikin([[18, -10], [56, -44], [62, -98], [34, -124], [6, -122], [36, -80]], 2).map(([x, y]) => [x * m, y * m]), 0x7e5528, { ordnung: 2 })); add([[-18, -4], [18, -4], [17, 9], [-17, 9]], 0xe0c080, 3, 1.4); add(ellipse(-14, -70, 17, 17, 0, 16), 0xf0c848, 4, 1.4);
  return g;
}
/** Drachenklaue: Handschuh-Hand mit drei gekrümmten Doppelfingern. setze(x, y, winkel, s, k): k 0 = offen, 1 = zugepackt. winkel 0 = Finger nach oben */
export function klaue(W, ebene = 73) {
  const g = W.g(ebene), st = W.b.stil, F = 0x7a4e2e, D = 0x54341e, fing = [];
  g.add(form(st, chaikin([[-34, -40], [-46, 10], [-38, 46], [0, 58], [38, 46], [46, 10], [34, -40]], 2), F, { kontur: 1.4, ordnung: 4 })); g.add(flaeche(st, chaikin([[8, -36], [40, 10], [34, 42], [12, 50], [22, 10]], 2), D, { ordnung: 5 }));
  for (const [x, y, w, sp] of [[-36, 6, 0.98, 1], [-4, 50, 0.1, -1], [34, 26, -0.78, -1]]) {
    const a = new THREE.Object3D(), c = new THREE.Object3D(); a.position.set(x, y, 0);
    a.add(form(st, chaikin([[-17, -10], [-19, 66], [0, 80], [19, 66], [17, -10]], 2), F, { kontur: 1.4, ordnung: 1 })); c.position.set(0, 68, 0);
    c.add(form(st, chaikin([[-17, -4], [-15, 40], [-3, 74], [6, 76], [15, 36], [17, -4]], 2), F, { kontur: 1.4, ordnung: 2 })); c.add(flaeche(st, chaikin([[4, 0], [16, 2], [14, 30], [5, 50]], 2), D, { ordnung: 3 }));
    a.add(c); g.add(a); fing.push({ a, c, w, sp });
  }
  return { gruppe: g, setze(x, y, w = 0, s = 1, k = 0.5) { g.position.set(x, y, 0); g.rotation.z = w; g.scale.setScalar(s); for (const f of fing) { f.a.rotation.z = f.w * (1.05 - 0.3 * k); f.c.rotation.z = -Math.sign(f.w) * (Math.abs(f.w) < 0.3 ? 0.25 + 0.5 * k : 0.45 + 0.95 * k); } } };
}
/** Trainingspfahl mit Strohwickel (Ursprung = Boden), federt bei wackel */
export function pfahl(W, ebene = 58) { const g = W.g(ebene), st = W.b.stil, r = (x, y, w, h, f, o) => g.add(form(st, [[x + 4, y], [x + w - 5, y + 2], [x + w, y + h - 3], [x, y + h]], f, { kontur: 1.6, ordnung: o })); r(-26, 0, 52, 520, 0x7a5430, 0); r(-46, 210, 92, 230, 0xd8b56a, 1); for (let i = 0; i < 4; i++) g.add(flaeche(st, [[-45, 246 + i * 50], [45, 250 + i * 50], [45, 257 + i * 50], [-45, 253 + i * 50]], 0x8a6a34, { ordnung: 2 + i })); return g; }
/** Falscher Bart (hilf_KLM falscherBart) ans Kinn setzen; fall (s) ab 0: löst sich und fällt mit Schwerkraft */
export function bartAnKinn(bart, f, fall = -1) {
  const p = amKopf(f, 0, -0.36), M = masse(f), s = f.wurzel.scale.x, u = Math.max(0, fall); bart.visible = true;
  bart.position.set(p[0] + 40 * u, p[1] - 1300 * u * u, 0); bart.scale.setScalar(s * M.kopfB / 190); bart.rotation.z = (f.punkte().kopf.a + f.wurzel.rotation.z) * (u > 0 ? 0.5 : 1) + u * 2.2;
}
/** Aces Umriss aus Feuer: die echte Ace-Figur, in Flammenfarbe getaucht, davor und dahinter Flammen. In f: S(fa.fig, x, y, 'lachen'), in z: ...fa.z, in tu: fa.gross(s), in nach: fa.zeichne(t, k) */
export function feuerAce(W, erstelleAce, flammen, m = 0.62, ebene = 58) {
  const fig = W.f(erstelleAce, m, ebene, { ketten: false, hut: true, schatten: false }), h = W.z(flammen(W.b, ebene - 1, { n: 11, breite: 620, hoehe: 1000, seed: 6 })), h2 = W.z(flammen(W.b, ebene - 1, { n: 7, breite: 360, hoehe: 1180, seed: 9 })), v = W.z(flammen(W.b, ebene + 1, { n: 9, breite: 460, hoehe: 330, seed: 3 }));
  let g = 1;
  return { fig, z: [h, h2, v], gross(s = 1) { g = s; fig.wurzel.scale.setScalar(Math.max(0.01, m * s)); fig.zustand.wind = 0.8; }, zeichne(t, k = 1) { const p = [fig.wurzel.position.x, fig.wurzel.position.y - 6]; schattenriss(fig, 0.8, 0xffb52e); fig.wurzel.visible = k > 0.35; const q = k * g * m / 0.62; h.zeichne(t, p, q); h2.zeichne(t * 1.1 + 3, p, q); v.zeichne(t, [p[0], p[1] - 12], q); } };
}
/** Helm sitzt; ab fall > 0 (s) rutscht er nach hinten vom Kopf und fällt mit Schwerkraft */
export function helmFall(g, f, fall = -1) { anKopf(g, f); const u = Math.max(0, fall); if (u > 0) { g.position.x -= 190 * u; g.position.y += 220 * u - 1300 * u * u; g.rotation.z += 3.2 * u; } }
