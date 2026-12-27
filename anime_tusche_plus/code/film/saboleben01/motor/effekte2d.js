// effekte2d.js – Comic-Effekte für die flache 2D-Bühne (schwarze Kontur, flache Farben).
// Jede Funktion ist deterministisch: alles nur aus t und einem Seed. Nichts blendet ein oder aus –
// Teile schießen herein, wachsen oder schrumpfen weg.
// Muster:  const f = funken(b, { x, y, t0 });   …   in zeichne(t):  f.zeichne(t);
// t und t0 müssen dieselbe Uhr haben (beide Filmzeit oder beide tLokal).
// opt.ebene: Ebene (Standard je Effekt), opt.fest: true = fest am Bild (HUD), opt.parallaxe.
import * as THREE from 'three';
import { material } from '../flach2d/stile.js';
import { chaikin, versatz, ellipse } from '../flach2d/form2d.js';
import { schriftMesh, B, H } from './buehne2d.js';
import { anteil, ease, easeAus, easeEin, easeRuck, klemme, mische, zufall } from './zeit.js';

const TAU = Math.PI * 2;
const mod = (a, n) => ((a % n) + n) % n;

// ---------- Bausteine ----------
function geo(pts) {
  return new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))));
}
/** Flache Fläche aus Punkten (ohne Kontur). */
export function flaeche(stil, pts, farbe, { ordnung = 0, alpha = 1, muster = 0 } = {}) {
  const m = new THREE.Mesh(geo(pts), material(farbe, stil, { alpha, muster }));
  m.renderOrder = ordnung; m.frustumCulled = false;
  return m;
}
/** Fläche mit schwarzer Comic-Kontur als ein Objekt (THREE.Object3D, keine Group). kontur: Faktor der Stilbreite. */
export function form(stil, pts, farbe, { kontur = 1, konturFarbe = null, ordnung = 0, alpha = 1, muster = 0 } = {}) {
  const o = new THREE.Object3D();
  const kw = (stil.kontur ?? 6) * kontur;
  if (kw > 0.3) o.add(flaeche(stil, versatz(pts, kw), konturFarbe ?? stil.konturFarbe, { ordnung }));
  o.add(flaeche(stil, pts, farbe, { ordnung: ordnung + 0.5, alpha, muster }));
  return o;
}
/** n gleiche Teilchen (Kontur + Fläche, Geometrie und Material geteilt) in eine Gruppe hängen. rand = Konturbreite in Einheiten der Form (Form ist ca. ±1 groß). */
function teilchen(gruppe, stil, n, pts, farbe, { rand = 0.14, ordnung = 0, alpha = 1, konturFarbe = null } = {}) {
  const gK = rand > 0 ? geo(versatz(pts, rand)) : null, gF = geo(pts);
  const mK = material(konturFarbe ?? stil.konturFarbe, stil, { muster: 0 }), mF = material(farbe, stil, { alpha, muster: 0 });
  const liste = [];
  for (let i = 0; i < n; i++) {
    const o = new THREE.Object3D();
    if (gK) { const k = new THREE.Mesh(gK, mK); k.renderOrder = ordnung + i * 0.01; k.frustumCulled = false; o.add(k); }
    const f = new THREE.Mesh(gF, mF); f.renderOrder = ordnung + i * 0.01 + 0.005; f.frustumCulled = false; o.add(f);
    o.visible = false;
    gruppe.add(o); liste.push(o);
  }
  return liste;
}
function haenge(b, gruppe, opt, ebene, fest = false) {
  if (opt.ebene === null) return gruppe;                               // der Aufrufer hängt die Gruppe selbst ein
  if (opt.fest ?? fest) b.hudEbene(gruppe, opt.ebene ?? ebene); else b.ebene(gruppe, opt.ebene ?? ebene, { parallaxe: opt.parallaxe ?? 1 });
  return gruppe;
}
const stern = (zacken, ra, ri, dreh = 0) => Array.from({ length: zacken * 2 }, (_, i) => {
  const a = dreh + (i / (zacken * 2)) * TAU, r = i % 2 ? ri : ra; return [Math.cos(a) * r, Math.sin(a) * r];
});
const linse = (n = 10, bauch = 0.5) => [
  ...Array.from({ length: n + 1 }, (_, i) => [i / n, Math.sin((Math.PI * i) / n) ** 0.8 * bauch]),
  ...Array.from({ length: n - 1 }, (_, i) => [1 - (i + 1) / n, -(Math.sin((Math.PI * (i + 1)) / n) ** 0.8) * bauch]),
];

// ---------- Schnittlinie: weißer Blitzstrich von (x1,y1) nach (x2,y2) ----------
export function schnittlinie(b, opt = {}) {
  const { x1 = 200, y1 = 600, x2 = 880, y2 = 1300, t0 = 0, dauer = 0.4, breite = 34, farbe = 0xffffff } = opt;
  const gruppe = new THREE.Group(), st = b.stil, kw = st.kontur ?? 6;
  const aussen = flaeche(st, linse(), st.konturFarbe, { ordnung: 0 }), innen = flaeche(st, linse(), farbe, { ordnung: 1 });
  gruppe.add(aussen, innen);
  const len = Math.hypot(x2 - x1, y2 - y1), w = Math.atan2(y2 - y1, x2 - x1), ux = Math.cos(w), uy = Math.sin(w);
  haenge(b, gruppe, opt, 92);
  return { gruppe, zeichne(t) {
    const an = t >= t0 && t < t0 + dauer;
    gruppe.visible = an;
    if (!an) return;
    const vorn = easeAus(anteil(t, t0, t0 + 0.07)), hinten = easeEin(anteil(t, t0 + 0.1, t0 + dauer));   // Spitze schießt vor, Ende zieht nach
    const l = Math.max(1, len * (vorn - hinten)), d = breite * (1 - 0.75 * hinten);
    const px = x1 + ux * len * hinten, py = y1 + uy * len * hinten;
    for (const [m, r] of [[aussen, kw], [innen, 0]]) {
      m.position.set(px - ux * r, py - uy * r, 0); m.rotation.z = w; m.scale.set(l + 2 * r, d + 2 * r, 1);
    }
  } };
}

// ---------- Funken: kleine Sterne spritzen von einem Punkt weg ----------
export function funken(b, opt = {}) {
  const { x = 540, y = 960, t0 = 0, anzahl = 12, seed = 1, staerke = 1, farbe = 0xffe14a, groesse = 22, dauer = 0.55, winkel = null, streu = Math.PI } = opt;
  const gruppe = new THREE.Group();
  const P = teilchen(gruppe, b.stil, anzahl, stern(4, 1, 0.36), farbe, { rand: 0.17 });
  haenge(b, gruppe, opt, 92);
  return { gruppe, zeichne(t) {
    P.forEach((o, i) => {
      const leben = dauer * (0.6 + 0.4 * zufall(seed, i * 5)), u = (t - t0) / leben;
      o.visible = u >= 0 && u < 1;
      if (!o.visible) return;
      const a = winkel === null ? ((i + zufall(seed, i * 5 + 1)) / anzahl) * TAU : winkel + (zufall(seed, i * 5 + 1) - 0.5) * 2 * streu;
      const v = (260 + 460 * zufall(seed, i * 5 + 2)) * staerke, s = 1 - (1 - u) ** 2;
      o.position.set(x + Math.cos(a) * v * s * leben * 1.6, y + Math.sin(a) * v * s * leben * 1.6 - 500 * u * u * leben, 0);
      o.rotation.z = a + u * 6 * (zufall(seed, i * 5 + 3) - 0.5);
      o.scale.setScalar(groesse * (0.6 + 0.8 * zufall(seed, i * 5 + 4)) * Math.min(1, u * 12) * (1 - u * u));
    });
  } };
}

// ---------- Staub: Wölkchen quellen am Boden auf und schrumpfen weg ----------
export function staub(b, opt = {}) {
  const { x = 540, y = 300, t0 = 0, anzahl = 6, seed = 1, breite = 200, groesse = 46, farbe = 0xe9dfc8, dauer = 0.8 } = opt;
  const gruppe = new THREE.Group();
  const wolke = chaikin(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU, r = i % 2 ? 0.78 : 1.08; return [Math.cos(a) * r, Math.sin(a) * r * 0.8]; }), 2);
  const P = teilchen(gruppe, b.stil, anzahl, wolke, farbe, { rand: 0.1 });
  haenge(b, gruppe, opt, 82);
  return { gruppe, zeichne(t) {
    P.forEach((o, i) => {
      const leben = dauer * (0.7 + 0.3 * zufall(seed, i * 4)), u = (t - t0) / leben;
      o.visible = u >= 0 && u < 1;
      if (!o.visible) return;
      const s = easeAus(u), seite = (i % 2 ? 1 : -1) * (0.25 + 0.75 * zufall(seed, i * 4 + 1));
      o.position.set(x + seite * breite * s, y + (20 + 90 * zufall(seed, i * 4 + 2)) * s, 0);
      o.rotation.z = seite * u * 0.8;
      o.scale.setScalar(groesse * (0.6 + 0.7 * zufall(seed, i * 4 + 3)) * Math.min(1, u * 8) * (1 - easeEin(u)));
    });
  } };
}

// ---------- Tempolinien: Keile vom Bildrand auf einen Punkt (oder parallel mit opt.winkel) ----------
export function tempolinien(b, opt = {}) {
  const { punkt = [540, 960], anzahl = 30, seed = 1, innen = 430, farbe = 0x0b0a0c, von = -1e9, bis = 1e9, winkel = null, dicke = 30 } = opt;
  const gruppe = new THREE.Group(), st = b.stil;
  const g = geo([[0, 0], [1, 0.5], [1, -0.5]]), m = material(farbe, st, {});
  const L = Array.from({ length: anzahl }, (_, i) => { const o = new THREE.Mesh(g, m); o.renderOrder = i * 0.01; o.frustumCulled = false; gruppe.add(o); return o; });
  haenge(b, gruppe, opt, 90, true);
  return { gruppe, zeichne(t) {
    const an = t >= von && t < bis;
    gruppe.visible = an;
    if (!an) return;
    const takt = Math.floor(t * 15 + 1e-6), rein = easeAus(anteil(t, von, von + 0.12)), raus = 1 - easeEin(anteil(t, bis - 0.12, bis));
    L.forEach((o, i) => {
      const z = (k) => zufall(seed + takt * 131, i * 4 + k);
      if (winkel === null) {
        const a = ((i + z(0)) / anzahl) * TAU, r0 = innen * (0.85 + 0.6 * z(1)), r1 = 1500;
        const lang = (r1 - r0) * rein * raus;
        o.position.set(punkt[0] + Math.cos(a) * (r1 - lang), punkt[1] + Math.sin(a) * (r1 - lang), 0);
        o.rotation.z = a; o.scale.set(Math.max(1, lang), dicke * (0.3 + z(2)), 1);
      } else {                                                         // parallele Striche (Figur rast quer durchs Bild)
        const quer = (z(0) - 0.5) * 2300, laengs = (z(1) - 0.5) * 1800, lang = (260 + 700 * z(2)) * rein * raus;
        const c = Math.cos(winkel), s = Math.sin(winkel);
        o.position.set(540 + c * laengs - s * quer, 960 + s * laengs + c * quer, 0);
        o.rotation.z = winkel; o.scale.set(Math.max(1, lang), dicke * 0.35 * (0.3 + z(3)), 1);
      }
    });
  } };
}

// ---------- Strahlen-Hintergrund: zwei Farben, dreht sich langsam ----------
export function strahlen(b, opt = {}) {
  const { x = 540, y = 960, anzahl = 14, farbeA = 0x3d8a46, farbeB = 0x2f7a3c, tempo = 0.1, radius = 2600 } = opt;
  const gruppe = new THREE.Group(), st = b.stil;
  const grund = flaeche(st, ellipse(0, 0, radius, radius, 0, 48), farbeA, { ordnung: 0 });
  const rad = new THREE.Object3D();
  const keil = geo([[0, 0], [radius, -radius * Math.tan(Math.PI / anzahl / 2)], [radius, radius * Math.tan(Math.PI / anzahl / 2)]]), mB = material(farbeB, st, {});
  for (let i = 0; i < anzahl; i++) { const k = new THREE.Mesh(keil, mB); k.rotation.z = (i / anzahl) * TAU; k.renderOrder = 1; k.frustumCulled = false; rad.add(k); }
  gruppe.add(grund, rad);
  gruppe.position.set(x, y, 0);
  haenge(b, gruppe, { parallaxe: 0, ...opt }, 1);
  return { gruppe, zeichne(t) { rad.rotation.z = t * tempo; } };
}

// ---------- Wackeln: Kamera rüttelt kurz (nach dem Setzen der Kamera aufrufen) ----------
export function wackeln(b, t, t0, { staerke = 16, dauer = 0.35, seed = 1, dreh = 0.004 } = {}) {
  const u = (t - t0) / dauer;
  if (u < 0 || u >= 1) return;
  const n = Math.round(t * 30), a = (staerke * (1 - u) ** 2) / Math.max(0.2, b.kamera.zoom);
  b.kamera.x += a * (zufall(seed + n, 0) * 2 - 1);
  b.kamera.y += a * (zufall(seed + n, 1) * 2 - 1);
  b.kamera.dreh += dreh * (1 - u) * (zufall(seed + n, 2) * 2 - 1);
}

// ---------- Schrift-Knall: „SCHING!“ mit Zackenstern ----------
export function schriftKnall(b, text, x, y, t0, opt = {}) {
  const { groesse = 150, farbe = '#ffe14a', dreh = -0.1, dauer = 0.9, zacken = true, sternFarbe = 0xffffff, maxBreite = 820, seed = 1 } = opt;
  const gruppe = new THREE.Group(), st = b.stil, kern = new THREE.Object3D();
  const schrift = schriftMesh(text, { groesse, farbe, konturBreite: 0.11, schatten: [groesse * 0.05, -groesse * 0.05], maxBreite, sperrung: 2 });
  schrift.renderOrder = 2;
  const tb = schrift.userData.breite, th = schrift.userData.hoehe;
  if (zacken) {
    const n = 16, pts = Array.from({ length: n * 2 }, (_, i) => {
      const a = (i / (n * 2)) * TAU, r = i % 2 ? 0.74 + 0.08 * zufall(seed, i) : 1.0 + 0.22 * zufall(seed, i);
      return [Math.cos(a) * r * (tb * 0.62 + 40), Math.sin(a) * r * (th * 0.75 + 40)];
    });
    kern.add(form(st, pts, sternFarbe, { ordnung: 0, kontur: 0.9 }));
  }
  kern.add(schrift);
  gruppe.add(kern);
  gruppe.position.set(x, y, 0);
  haenge(b, gruppe, opt, 93);
  return { gruppe, breite: tb, zeichne(t) {
    const an = t >= t0 && t < t0 + dauer;
    gruppe.visible = an;
    if (!an) return;
    const s = easeRuck(anteil(t, t0, t0 + 0.16), 2.4) * (1 - easeEin(anteil(t, t0 + dauer - 0.12, t0 + dauer)));
    kern.scale.setScalar(Math.max(0.001, s));
    kern.rotation.z = dreh + 0.025 * Math.sin((t - t0) * 31) * (1 - anteil(t, t0, t0 + 0.4));
  } };
}

// ---------- Banner: Schriftband oben im sicheren Bereich (schiebt von links herein, nach rechts hinaus) ----------
export function banner(b, text, opt = {}) {
  const { von = -1e9, bis = 1e9, y = H - 330, groesse = 62, farbe = 0xd5252b, textFarbe = '#ffffff', mitte = 495, maxBreite = 700 } = opt;
  const gruppe = new THREE.Group(), st = b.stil, kern = new THREE.Object3D();
  const schrift = schriftMesh(text, { groesse, farbe: textFarbe, konturBreite: 0.1, maxBreite, sperrung: 1 });
  schrift.renderOrder = 2;
  const w = schrift.userData.breite / 2 + 46, h = groesse * 0.78, k = 26;
  kern.add(form(st, [[-w - k, h], [w + k, h], [w, 0], [w + k, -h], [-w - k, -h], [-w, 0]], farbe, { ordnung: 0 }));
  kern.add(flaeche(st, [[-w + 6, -h + 9], [w - 6, -h + 9], [w - 6, -h + 15], [-w + 6, -h + 15]], 0x0b0a0c, { ordnung: 1, alpha: 0.28 }));
  kern.add(schrift);
  schrift.position.y = 2;
  gruppe.add(kern);
  haenge(b, gruppe, opt, 95, true);
  const weg = B / 2 + w + k + 40;
  return { gruppe, zeichne(t) {
    const an = t >= von && t < bis;
    gruppe.visible = an;
    if (!an) return;
    const rein = easeRuck(anteil(t, von, von + 0.35), 1.2), raus = easeEin(anteil(t, bis - 0.28, bis));
    kern.position.set(mitte - (1 - rein) * (mitte + weg) + raus * (B - mitte + weg), y, 0);
    kern.rotation.z = -0.02;
  } };
}

// ---------- Blutspritzer (dezent): wenige Tropfen fliegen im Bogen und schrumpfen weg ----------
export function blut(b, opt = {}) {
  const { x = 540, y = 960, t0 = 0, winkel = 0.7, anzahl = 6, seed = 1, staerke = 1, farbe = 0xa01c1c, groesse = 15, dauer = 0.6 } = opt;
  const gruppe = new THREE.Group();
  const P = teilchen(gruppe, b.stil, anzahl, ellipse(0, 0, 1.5, 0.8, 0, 12), farbe, { rand: 0.16 });
  haenge(b, gruppe, opt, 91);
  return { gruppe, zeichne(t) {
    P.forEach((o, i) => {
      const leben = dauer * (0.6 + 0.4 * zufall(seed, i * 4)), u = (t - t0) / leben;
      o.visible = u >= 0 && u < 1;
      if (!o.visible) return;
      const a = winkel + (zufall(seed, i * 4 + 1) - 0.5) * 0.9, v = (240 + 300 * zufall(seed, i * 4 + 2)) * staerke;
      const vx = Math.cos(a) * v, vy = Math.sin(a) * v, tt = u * leben;
      o.position.set(x + vx * tt, y + vy * tt - 900 * tt * tt, 0);
      o.rotation.z = Math.atan2(vy - 1800 * tt, vx);
      o.scale.setScalar(groesse * (0.5 + 0.8 * zufall(seed, i * 4 + 3)) * Math.min(1, u * 10) * (1 - u * u));
    });
  } };
}

// ---------- Regen: schräge helle Striche, laufen endlos durch ----------
export function regen(b, opt = {}) {
  const { anzahl = 70, seed = 1, winkel = 0.16, tempo = 2500, laenge = 110, breite = 4.5, farbe = 0xdfe9f3, alpha = 0.75 } = opt;
  const gruppe = new THREE.Group(), st = b.stil;
  const g = geo([[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]), m = material(farbe, st, { alpha });
  const L = Array.from({ length: anzahl }, (_, i) => { const o = new THREE.Mesh(g, m); o.renderOrder = i * 0.01; o.frustumCulled = false; gruppe.add(o); return o; });
  haenge(b, gruppe, opt, 88, true);
  const hoch = H + 400;
  return { gruppe, zeichne(t) {
    L.forEach((o, i) => {
      const v = tempo * (0.8 + 0.4 * zufall(seed, i * 3)), fall = mod(t * v + zufall(seed, i * 3 + 1) * hoch, hoch);
      const x0 = ((i + zufall(seed, i * 3 + 2)) / anzahl) * (B + 700) - 100;
      o.position.set(x0 - Math.tan(winkel) * fall, H + 200 - fall, 0);
      o.rotation.z = -winkel; o.scale.set(breite, laenge * (0.7 + 0.6 * zufall(seed, i * 3)), 1);
    });
  } };
}

// ---------- Blätter (oder Blüten): treiben schaukelnd durchs Bild, endlos ----------
export function blaetter(b, opt = {}) {
  const { anzahl = 12, seed = 1, farbe = 0x58a84a, groesse = 40, tempo = 1, wind = 110, bereich = [-100, -100, B + 100, H + 100] } = opt;
  const gruppe = new THREE.Group();
  const blatt = chaikin([[-1.15, 0], [-1.15, 0], [-0.3, 0.44], [0.5, 0.36], [1.1, 0], [1.1, 0], [0.5, -0.36], [-0.3, -0.44]], 2);
  const P = teilchen(gruppe, b.stil, anzahl, blatt, farbe, { rand: 0.1 });
  haenge(b, gruppe, opt, 89, true);
  const [bx0, by0, bx1, by1] = bereich, bw = bx1 - bx0, bh = by1 - by0;
  return { gruppe, zeichne(t) {
    P.forEach((o, i) => {
      o.visible = true;
      const z = (k) => zufall(seed, i * 5 + k), fall = (120 + 130 * z(0)) * tempo;
      const yy = by1 - mod(t * fall + z(1) * bh, bh), xx = bx0 + mod(z(2) * bw + t * wind * (0.6 + 0.8 * z(3)) + Math.sin(t * 1.7 + z(4) * TAU) * 60, bw);
      o.position.set(xx, yy, 0);
      o.rotation.z = Math.sin(t * 2.1 + z(4) * TAU) * 0.9 + t * (z(3) - 0.5) * 2;
      const g = groesse * (0.7 + 0.6 * z(1));
      o.scale.set(g, g * (0.55 + 0.45 * Math.abs(Math.cos(t * 2.6 + z(0) * TAU))), 1);
    });
  } };
}

// ---------- Nebel: flache helle Schwaden ziehen langsam ----------
export function nebel(b, opt = {}) {
  const { anzahl = 5, seed = 1, y = 420, hoehe = 520, farbe = 0xe8eef2, alpha = 0.42, tempo = 22, breite = B } = opt;
  const gruppe = new THREE.Group(), st = b.stil, S = [];
  for (let i = 0; i < anzahl; i++) {
    const rx = 420 + 380 * zufall(seed, i * 4), ry = 60 + 70 * zufall(seed, i * 4 + 1);
    const pts = chaikin(Array.from({ length: 18 }, (_, k) => { const a = (k / 18) * TAU, r = 0.82 + 0.3 * zufall(seed + i * 17, k); return [Math.cos(a) * rx * r, Math.sin(a) * ry * r]; }), 3);
    const m = flaeche(st, pts, farbe, { ordnung: i, alpha });
    m.userData.rx = rx; gruppe.add(m); S.push(m);
  }
  haenge(b, gruppe, opt, 85);
  return { gruppe, zeichne(t) {
    S.forEach((m, i) => {
      const rx = m.userData.rx, lauf = breite + 2 * rx + 200, ri = i % 2 ? -1 : 1;
      m.position.set(-rx - 100 + mod(((i + zufall(seed, i * 4 + 2)) / anzahl) * lauf + ri * t * tempo * (0.6 + 0.8 * zufall(seed, i * 4 + 3)), lauf),
        y + (i / Math.max(1, anzahl - 1) - 0.5) * hoehe + Math.sin(t * 0.4 + i) * 14, 0);
      m.scale.y = 1 + 0.08 * Math.sin(t * 0.5 + i * 2.1);
    });
  } };
}

// ---------- Blasen: steigen schaukelnd auf, endlos ----------
export function blasen(b, opt = {}) {
  const { anzahl = 12, seed = 1, x0 = 0, x1 = B, y0 = -100, y1 = H + 100, groesse = 30, tempo = 170, farbe = 0xd6f1ff, alpha = 0.45 } = opt;
  const gruppe = new THREE.Group(), st = b.stil, kw = 5;
  const gR = geo(ellipse(0, 0, 1, 1, 0, 28)), gG = geo(ellipse(-0.35, 0.38, 0.22, 0.13, 0.7, 12));
  const mK = material(st.konturFarbe, st, {}), mF = material(farbe, st, { alpha }), mW = material(0xffffff, st, {});
  const P = Array.from({ length: anzahl }, (_, i) => {
    const o = new THREE.Object3D(), ring = new THREE.Mesh(gR, mK), innen = new THREE.Mesh(gR, mF), glanz = new THREE.Mesh(gG, mW);
    [ring, innen, glanz].forEach((m, k) => { m.renderOrder = i * 0.01 + k * 0.002; m.frustumCulled = false; o.add(m); });
    o.userData = { ring, innen };
    gruppe.add(o); return o;
  });
  haenge(b, gruppe, opt, 86);
  const hoch = y1 - y0;
  return { gruppe, zeichne(t) {
    P.forEach((o, i) => {
      const z = (k) => zufall(seed, i * 4 + k), r = groesse * (0.45 + 0.9 * z(0));
      const yy = y0 + mod(t * tempo * (0.7 + 0.6 * z(1)) + z(2) * hoch, hoch);
      o.position.set(x0 + z(3) * (x1 - x0) + Math.sin(t * 1.3 + i * 1.9) * 26, yy, 0);
      o.scale.setScalar(r);
      o.userData.innen.scale.setScalar(Math.max(0.1, 1 - kw / r));          // Ring bleibt gleich dick
    });
  } };
}

// ---------- Zahl-Zähler: z. B. 2000 → 2001 ----------
export function zahlZaehler(b, opt = {}) {
  const { von = 0, bis = 1, t0 = 0, dauer = 1, x = 495, y = 1100, groesse = 170, farbe = '#ffffff', vor = '', nach = '', tausender = false } = opt;
  const gruppe = new THREE.Group(), kern = new THREE.Object3D();
  gruppe.add(kern); gruppe.position.set(x, y, 0);
  haenge(b, gruppe, opt, 95, true);
  const n = Math.abs(bis - von), ri = Math.sign(bis - von);
  let gezeigt = null, mesh = null;
  const text = (v) => vor + (tausender ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : String(v)) + nach;
  return { gruppe, zeichne(t) {
    const u = anteil(t, t0, t0 + dauer);
    let wert, seitWechsel;
    if (n <= 20) {                                                    // wenige Schritte: jeder Schritt einzeln mit Ruck
      const schritt = Math.min(n, Math.floor(u * n + 1e-9));
      wert = von + ri * schritt; seitWechsel = schritt > 0 ? t - (t0 + (dauer * schritt) / n) : 9;
    } else { wert = Math.round(mische(von, bis, ease(u))); seitWechsel = u >= 1 ? t - (t0 + dauer) : 9; }
    if (wert !== gezeigt) {
      if (mesh) { kern.remove(mesh); mesh.geometry.dispose(); mesh.material.map.dispose(); mesh.material.dispose(); }
      mesh = schriftMesh(text(wert), { groesse, farbe, konturBreite: 0.1, schatten: [groesse * 0.045, -groesse * 0.045], maxBreite: 800 });
      kern.add(mesh); gezeigt = wert;
    }
    kern.scale.setScalar(1 + 0.22 * (1 - easeAus(klemme(seitWechsel / 0.18))));
  } };
}

