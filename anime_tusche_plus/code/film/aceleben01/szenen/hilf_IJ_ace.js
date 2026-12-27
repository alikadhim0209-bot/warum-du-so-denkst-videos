// hilf_IJ_ace.js – (Kopie aus ruffyleben01/szenen/hilf_IJ.js für I03/I04, ohne hilf_AB) – kleine Zeichen-Hilfen für Abschnitt I und J (Pfotenabdruck, Staubwolke, Lichtstreifen, Staubring, Perlen, Wälzer …).
// Alles hängt nur von t ab. Aufruf immer je Bild; vor/nach der Zeit ist alles unsichtbar.
import * as THREE from 'three';
import { ellipse } from '../flach2d/form2d.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { zuWelt, lesePose, setzePose, setzeBein, mitGewicht, masse } from '../motor/bewegung_plus.js';
import { figur } from './hilf_plus.js';
import { gruppe } from './hilf_plus.js';
import { klemme, anteil, zufall, ease } from '../motor/zeit.js';
import { huelle, satz as farbSatz } from '/flach2d/wesen_plus.js';
import { kurve, TINTE } from '/flach2d/tusche_plus.js';
import { schrift } from '/flach2d/hilf_mensch_plus.js';


const rotp = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

/** Pfotenabdruck (Kuma): Ballen + vier Zehen, flach auf dem Boden. p = Mitte, s = Größe. ab t0 sichtbar (wächst in 0,12 s ein). */
export function pfote(b, ebene = 41, farbe = 0x3f6a34) {
  const g = gruppe(b, ebene), teile = [];
  const add = (pts, f, o) => { const m = form(b.stil, pts, f, { kontur: 0.6, ordnung: o }); g.add(m); teile.push(m); };
  add(ellipse(0, 0, 150, 96, 0, 20), farbe, 0);
  for (const [x, y] of [[-150, 130], [-52, 168], [52, 168], [150, 130]]) add(ellipse(x, y, 46, 58, 0, 14), farbe, 1);
  g.visible = false;
  return { gruppe: g, zeichne(t, t0, p, s = 1) { g.visible = t >= t0; g.position.set(p[0], p[1], 0); g.scale.set(s * (0.6 + 0.4 * ease(klemme((t - t0) / 0.12))), s * 0.45, 1); } };
}

/** Staubwolke (n Bällchen) um p ab t0, dauer s. farbe hell. */
export function wolke(b, ebene = 70, n = 9, farbe = 0xe8e2d4) {
  const g = gruppe(b, ebene), ms = [];
  for (let i = 0; i < n; i++) { const m = form(b.stil, ellipse(0, 0, 40, 32, 0, 12), farbe, { kontur: 0.4, ordnung: i }); g.add(m); ms.push(m); }
  return { gruppe: g, zeichne(t, t0, p, { dauer = 0.9, radius = 120, hoch = 60, groesse = 1 } = {}) {
    const u = (t - t0) / dauer, an = u > 0 && u < 1; g.visible = an; if (!an) return;
    ms.forEach((m, i) => { const a = (i / n) * Math.PI * 2 + zufall(3, i), r = radius * (0.35 + 0.65 * Math.sqrt(u)) * (0.7 + 0.5 * zufall(4, i));
      m.position.set(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.5 + hoch * u * (0.5 + zufall(5, i)), 0); m.scale.setScalar(groesse * (0.7 + 1.1 * u) * (0.6 + 0.6 * zufall(6, i))); m.rotation.z = a; });
  } };
}

/** Staubring (Druckwelle): heller, durchscheinender Ring OHNE schwarzen Rand, läuft ab t0 flach nach außen und verblasst (Ringbreite wird dünner). */
export function ring(b, ebene = 69, farbe = 0xf1ece0) {
  const g = gruppe(b, ebene), ms = [];
  for (const [r0, r1, a] of [[86, 100, 0.5], [60, 72, 0.3]]) { const m = flaeche(b.stil, [[0, 0], [1, 0], [0, 1]], farbe, { alpha: a, ordnung: ms.length }); m.geometry = new THREE.RingGeometry(r0, r1, 56); g.add(m); ms.push([m, a]); }
  g.visible = false;
  return { gruppe: g, zeichne(t, t0, p, { dauer = 1.1, weite = 1500 } = {}) {
    const u = (t - t0) / dauer, an = u > 0 && u < 1; g.visible = an; if (!an) return;
    g.position.set(p[0], p[1], 0); g.scale.set(0.2 + weite / 100 * ease(u), 0.2 + weite / 100 * 0.28 * ease(u), 1);
    for (const [m, a] of ms) { const v = a * (1 - u) * (1 - u); if (m.material.uniforms?.alpha) m.material.uniforms.alpha.value = v; else m.material.opacity = v; }
  } };
}

/** Lichtstreifen (Kometen mit Schweif, Kopf voraus) fliegen ab t0 von q in n Richtungen nach außen. */
export function lichtStreifen(b, ebene = 75, n = 8, farbe = 0xfff2b8) {
  const g = gruppe(b, ebene), ms = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Group(); m.add(flaeche(b.stil, [[-520, 0], [-40, 30], [40, 0], [-40, -30]], farbe, { ordnung: i, alpha: 0.6 })); m.add(flaeche(b.stil, ellipse(0, 0, 40, 34, 0, 16), 0xfffbe8, { ordnung: i + 0.5, alpha: 0.95 })); g.add(m); ms.push(m); }
  return { gruppe: g, zeichne(t, t0, q, { dauer = 1.4, weite = 1800, stufe = 0.07, y0 = 0.35 } = {}) {
    ms.forEach((m, i) => { const u = (t - t0 - i * stufe) / dauer, an = u > 0 && u < 1; m.visible = an; if (!an) return;
      const a = (i / n) * Math.PI * 2 + 0.3, d = weite * ease(u) + 60;
      m.position.set(q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d * y0 + 60, 0); m.rotation.z = Math.atan2(Math.sin(a) * y0, Math.cos(a)); m.scale.set(1.2 - 0.6 * u, 1.2 - 0.7 * u, 1); }); } };
}

/** Kometen-Lichter mit Schweif (ohne schwarzen Rand), eines je Farbe. setze(i, [x, y], winkel der Flugrichtung, groesse, an) */
export function schweife(b, ebene, farben) {
  const g = gruppe(b, ebene), ms = farben.map((f, i) => { const k = new THREE.Group();
    k.add(flaeche(b.stil, [[-460, 0], [-70, 24], [10, 30], [44, 0], [10, -30], [-70, -24]], f, { alpha: 0.5, ordnung: i }));
    k.add(flaeche(b.stil, ellipse(0, 0, 36, 34, 0, 16), f, { alpha: 1, ordnung: i + 0.3 }));
    k.add(flaeche(b.stil, ellipse(4, 0, 18, 17, 0, 12), 0xffffff, { alpha: 0.85, ordnung: i + 0.6 }));
    g.add(k); k.visible = false; return k; });
  return { gruppe: g, setze(i, p, winkel = 0, s = 1, an = true) { const k = ms[i]; k.visible = !!an; if (!an) return; k.position.set(p[0], p[1], 0); k.rotation.z = winkel; k.scale.setScalar(s); } };
}

/** Bogenstück (dicker Kreisbogen) als Punktliste: Radius r0…r1, Winkel a0…a1. */
export function bogen(r0, r1, a0, a1, n = 20, sy = 1) {
  const o = [], i = [];
  for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; o.push([Math.cos(a) * r1, Math.sin(a) * r1 * sy]); i.unshift([Math.cos(a) * r0, Math.sin(a) * r0 * sy]); }
  return [...o, ...i];
}
/** Kette aus n Gliedern zwischen zwei Punkten (hängt durch). zeichne(p0, p1, durchhang) */
export function kette(b, ebene = 60, n = 10, farbe = 0x7d828c) {
  const g = gruppe(b, ebene), ms = [];
  for (let i = 0; i < n; i++) { const m = form(b.stil, bogen(7, 13, 0, Math.PI * 2, 14, 0.62), i % 2 ? farbe : 0x9aa0aa, { kontur: 0.45, ordnung: i }); g.add(m); ms.push(m); }
  const pt = (p0, p1, hang, u) => [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u - hang * 4 * u * (1 - u)];
  return { gruppe: g, zeichne(p0, p1, hang = 30) {
    const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + hang;
    ms.forEach((m, i) => { const u = (i + 0.5) / n, p = pt(p0, p1, hang, u), q = pt(p0, p1, hang, u + 0.02); m.position.set(p[0], p[1], 0); m.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]); const s = Math.max(0.5, (L / n) * 1.45 / 26); m.scale.set(s, Math.min(s, 1.3) * (i % 2 ? 1 : 0.55), 1); });
  } };
}
/** Offene Handschelle (Seestein): Bügel mit Lücke + Schloss. Gruppe mit Mitte im Ursprung, Radius ca. 30. */
export function schelle(b, ebene = 66, farbe = 0x8d929c) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, bogen(19, 30, 0.5, Math.PI * 2 - 0.25, 22), farbe, { kontur: 0.6, ordnung: 0 }));
  g.add(form(b.stil, [[14, -30], [36, -30], [36, -8], [14, -8]], 0x6a6e78, { kontur: 0.5, ordnung: 1 }));
  return g;
}
/** Schlüssel (golden): Ringkopf, Schaft, Bart. Griff im Ursprung, Schaft zeigt nach +x, Länge ca. 70. */
export function schluessel(b, ebene = 67, farbe = 0xe0b94a) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, bogen(7, 15, 0, Math.PI * 2, 16), farbe, { kontur: 0.5, ordnung: 0 }));
  g.add(form(b.stil, [[13, -4], [70, -4], [70, 4], [13, 4]], farbe, { kontur: 0.5, ordnung: 1 }));
  g.add(form(b.stil, [[52, -4], [58, -4], [58, -16], [52, -16]], farbe, { kontur: 0.4, ordnung: 2 })); g.add(form(b.stil, [[62, -4], [68, -4], [68, -13], [62, -13]], farbe, { kontur: 0.4, ordnung: 2 }));
  return g;
}

/** Perlen einer Kette, fallen ab t0 aus Punkt p (n Stück) und bleiben auf Bodenhöhe yB liegen. */
export function perlen(b, ebene = 72, n = 10) {
  const g = gruppe(b, ebene), ms = [];
  for (let i = 0; i < n; i++) { const m = form(b.stil, ellipse(0, 0, 11, 11, 0, 10), i % 3 ? 0xece6d2 : 0xc8b890, { kontur: 0.6, ordnung: i }); g.add(m); ms.push(m); }
  return { gruppe: g, zeichne(t, t0, p, yB) {
    ms.forEach((m, i) => { const u = t - t0 - i * 0.03; m.visible = u > 0; if (u <= 0) return;
      const vx = (zufall(7, i) - 0.5) * 380, vy = 160 + 160 * zufall(8, i), g2 = 2400;
      let y = p[1] + vy * u - 0.5 * g2 * u * u; const tl = (vy + Math.sqrt(vy * vy + 2 * g2 * (p[1] - yB))) / g2;
      if (u > tl) { const v = u - tl, hup = Math.abs(Math.sin(v * 9)) * 40 * Math.exp(-v * 5); y = yB + hup; }
      m.position.set(p[0] + vx * Math.min(u, tl + 0.5), Math.max(y, yB), 0); }); } };
}

/** Funken/Glut-Partikel (n Stück), steigen ab t0 von Punkt p, dauer s. */
export function glut(b, ebene = 74, n = 14, farbe = 0xff8a20) {
  const g = gruppe(b, ebene), ms = [];
  for (let i = 0; i < n; i++) { const m = form(b.stil, [[0, 10], [6, 0], [0, -10], [-6, 0]], i % 2 ? 0xffb030 : farbe, { kontur: 0.3, ordnung: i }); g.add(m); ms.push(m); }
  return { gruppe: g, zeichne(t, t0, p, { dauer = 1.6, breit = 200, hoch = 360, dauerhaft = false } = {}) {
    ms.forEach((m, i) => { let u = (t - t0 - i * 0.05); if (dauerhaft) u = ((t - t0) * 0.6 + zufall(9, i)) % 1 * dauer; const v = u / dauer, an = u > 0 && v < 1; m.visible = an; if (!an) return;
      m.position.set(p[0] + (zufall(10, i) - 0.5) * breit + 30 * Math.sin(u * 7 + i), p[1] + hoch * v, 0); m.scale.setScalar(1 - 0.7 * v); m.rotation.z = u * 4; }); } };
}

/** Asche/Perlen-Flecken: weiche graue Flocken, die von p wegfliegen (Aufsicht und Himmel). */
export function flocken(b, ebene = 74, n = 18, farbe = 0x4a4440) {
  const g = gruppe(b, ebene), ms = [];
  for (let i = 0; i < n; i++) { const m = form(b.stil, ellipse(0, 0, 9 + 11 * zufall(11, i), 5 + 5 * zufall(12, i), zufall(13, i) * 3, 8), i % 3 ? farbe : 0x7a7068, { kontur: 0.2, ordnung: i }); g.add(m); ms.push(m); }
  return { gruppe: g, zeichne(t, t0, p, { dauer = 3, weite = 420, hoch = 260, fall = false } = {}) {
    // fall: Asche schwebt verteilt im ganzen Bild und sinkt langsam und pendelnd (rund 0,35 m/s), statt als Haufen in der Luft zu stehen
    if (fall) { ms.forEach((m, i) => { const H = 1500, y = ((zufall(15, i) * H - t * (110 + 70 * zufall(16, i))) % H + H) % H, w = t * (1.6 + zufall(17, i)) + i; m.visible = true; m.position.set(p[0] + (zufall(14, i) - 0.5) * 1500 + 38 * Math.sin(w), p[1] - 400 + y, 0); m.rotation.z = 0.9 * Math.cos(w) + i; m.scale.setScalar(0.42 * Math.min(1, y / 60)); }); return; }
    ms.forEach((m, i) => { const u = (t - t0 - i * 0.06) / dauer, an = u > 0 && u < 1; m.visible = an; if (!an) return;
      m.position.set(p[0] + weite * u * (0.4 + zufall(14, i)) + 30 * Math.sin(u * 9 + i), p[1] + hoch * u * (0.3 + zufall(15, i)) + 20 * Math.sin(u * 5 + i), 0); m.rotation.z = u * 5 + i; m.scale.setScalar(1 - 0.5 * u); }); } };
}

/** Lava-Faust-Glut: pulsierender Glutkranz um einen Punkt (Akainus Arm) – nur Ellipsen, gedeckt (kein Überstrahlen). */
export function glutKranz(b, ebene = 73) {
  const g = gruppe(b, ebene), m1 = form(b.stil, ellipse(0, 0, 150, 150, 0, 24), 0xd8501c, { kontur: 0, ordnung: 0, alpha: 0.35 }), m2 = form(b.stil, ellipse(0, 0, 90, 90, 0, 20), 0xf08a30, { kontur: 0, ordnung: 1, alpha: 0.5 });
  g.add(m1, m2); g.visible = false;
  return { gruppe: g, zeichne(t, an, p) { g.visible = an > 0.02; if (!g.visible) return; g.position.set(p[0], p[1], 0); const s = an * (1 + 0.06 * Math.sin(t * 17)); g.scale.setScalar(s); } };
}

export { rotp, anteil };

/** Kamera mit Takt: Weitbilder (zoom < 1,3) höchstens 1,5 s, längere Strecken werden mit harten Schnitten auf b.__kf (Figuren) gefüllt (alle ≈ 2 s, nah). */
import { kamera } from './hilf_plus.js';
export function kam(b, t, list, opt) {
  const figs = (b.__kf ?? []).filter(Boolean), z = b.__kz ?? 1, out = [];
  for (let i = 0; i < list.length; i++) {
    const e = list[i], n = list[i + 1], ende = n ? n.t : e.t + 4, d = ende - e.t;
    out.push(e);
    const weit = !e.punch && !e.auf && (e.zoom ?? 1) < 1.3, maxd = weit ? 1.5 : 2.6;
    if (d > maxd + 0.6 && figs.length) { let k = 0; for (let tt = e.t + maxd; tt < ende - 0.5; tt += 2.0, k++) out.push({ t: tt, punch: figs[(i + k) % figs.length], zoom: (1.5 + 0.2 * (k % 2)) * z, tiefer: [0.6, 0.9, 0.4][k % 3] }); }
  }
  return kamera(b, t, out, opt);
}


/** Zeitung „ACE GEFANGEN“ (Strichschrift, lesbar) mit leerem Fotorahmen; Figuren kommen als eigene Figuren davor. Maße wie dinge_plus Zeitung (520 × 680, Mitte = 0,0). */
export function erstelleZeitungAce(stil, o = {}) {
  const Z = {}, PA = farbSatz(0xe0d6bc, { s: 0xa89e84, l: 0x5a5444, g: 0xf6f0dc });
  return huelle(stil, 'zeitung_ace', o, Z, (T, Z, fig) => {
    const bl = T.form([kurve([[-260, -340, 1], [260, -340, 1], [260, 340, 1], [-260, 340, 1]])], PA, { kontur: 5, d: 8 });
    schrift(T, 'ACE GEFANGEN', ([u, v]) => [-235 + u * 470, 262 + v * 62], { w: 6, ref: bl, abstand: 0.16, farbe: 0xa81e1e });
    schrift(T, 'FEUERFAUST', ([u, v]) => [-170 + u * 340, 200 + v * 36], { w: 3.6, ref: bl, abstand: 0.16, farbe: 0x2a1e12 });
    T.form([kurve([[-400, -245, 1], [330, -245, 1], [330, 175, 1], [-400, 175, 1]])], farbSatz(0xb8b4a8, { s: 0x8a8678, l: 0x4a463c }), { kontur: 5, d: 3, schraff: false });
    for (let i = 0; i < 5; i++) T.linie([[-230, -275 - i * 12], [230 - (i % 3) * 60, -275 - i * 12]], 2, 0x6a6454, { ref: bl, a: 1, e: 1 });
    fig.pt = { griff: { p: [0, 0], a: 0 } };
  });
}

/** Lava-Faust: glühende Brocken + aufsteigender Rauch über einer Hand. zeichne(t, p, k 0..1, groesse). */
export function lavaFaust(b, ebene = 75) {
  const g = gruppe(b, ebene), gl = [], rauch = [];
  const kern = form(b.stil, ellipse(0, 0, 150, 130, 0, 24), 0xd8300c, { kontur: 1.4, ordnung: 0, alpha: 0.95 }), hell = form(b.stil, ellipse(0, 0, 96, 84, 0, 20), 0xff9a28, { kontur: 0, ordnung: 1, alpha: 0.95 }), glanz = form(b.stil, ellipse(0, 0, 230, 210, 0, 24), 0xff5a14, { kontur: 0, ordnung: -1, alpha: 0.35 });
  g.add(glanz, kern, hell);
  for (let i = 0; i < 7; i++) { const m = form(b.stil, ellipse(0, 0, 26 + 8 * (i % 3), 22, 0, 10), i % 2 ? 0xffc040 : 0xe84a14, { kontur: 0.6, ordnung: 2 + i }); g.add(m); gl.push(m); }
  for (let i = 0; i < 8; i++) { const m = form(b.stil, ellipse(0, 0, 70, 60, 0, 14), 0x2c2826, { kontur: 0, ordnung: 12 + i, alpha: 0.55 }); g.add(m); rauch.push(m); }
  return { gruppe: g, zeichne(t, p, k = 1, gr = 1) {
    g.visible = k > 0.02; if (!g.visible) return;
    g.position.set(p[0], p[1], 0); g.scale.setScalar(gr * (0.5 + 0.5 * k));
    const pul = 1 + 0.06 * Math.sin(t * 17); kern.scale.setScalar(pul); hell.scale.setScalar(1 + 0.1 * Math.sin(t * 23 + 1)); glanz.scale.setScalar(1 + 0.12 * Math.sin(t * 9));
    gl.forEach((m, i) => { const a = t * (2 + i * 0.3) + i * 1.7, u = ((t * 1.6 + i * 0.37) % 1); m.position.set(Math.cos(a) * 150, Math.sin(a) * 140 + 60 * u, 0); m.scale.setScalar(1 - 0.6 * u); });
    rauch.forEach((m, i) => { const u = ((t * 0.55 + i / 8) % 1); m.position.set(Math.sin(t * 1.3 + i * 2) * (60 + 140 * u), 100 + 520 * u, 0); m.scale.setScalar(0.7 + 1.9 * u); });
  } };
}

/** Figur dunkler machen (Schattenlook): multipliziert alle Materialfarben; k 0..1 = Anteil Abdunklung. Nach fertig() je Bild aufrufen. */
export function abdunkeln(fig, k = 0.4) {
  fig.wurzel.traverse((o) => {
    const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of ms) if (m.color) { if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).multiplyScalar(1 - k); }
  });
}

// =====================================================================================================================
//  J07/J08 (Aces Tod), Fassung 3: Schattenfigur, Glut-Gegenlicht, Rauch, Schichten-Geister für die Umarmung, Aces Hut als Ding
// =====================================================================================================================
/** Figur in den Schatten legen (Gegenlicht): alle Farben k-weit zum dunklen Ton. hell = Farben, die (fast) leuchten bleiben (Lava, Augenweiß).
 *  Je Bild NACH fertig(fig) aufrufen (Materialien entstehen beim Zeichnen). k = 0 stellt die Farben zurück. */
export function schattenFigur(fig, k = 0.6, { ton = 0x160a0e, hell = [], hellK = 0.12 } = {}) {
  const mat = fig.zeichner?.mat; if (!mat) return;
  const tc = new THREE.Color(ton);
  for (const [key, m] of mat) {
    const u = m.uniforms?.farbe; if (!u) continue;
    if (!m.userData.c0) m.userData.c0 = u.value.clone();
    const hex = Number(key.split('|')[0]);
    u.value.copy(m.userData.c0).lerp(tc, hell.includes(hex) ? k * hellK : k);
  }
}
export const LAVA_HELL = [0xf0561a, 0xb02a0c, 0x8a1c08, 0xffd060, 0xffb43a, 0xfffcf4, 0xfffdf8];

/** Glut-Gegenlicht: gedeckte rot-orange Scheiben (nie Weiß, nie deckend). zeichne(t, [x, y], k 0…1, groesse). */
export function glutSchein(b, ebene = 55, stufen = [[560, 0x6a160a, 0.3], [430, 0xa82c0e, 0.3], [310, 0xd24c16, 0.32], [200, 0xee7a26, 0.34], [110, 0xf6a23c, 0.34]]) {
  const g = gruppe(b, ebene), ms = stufen.map(([r, f, a], i) => { const m = flaeche(b.stil, ellipse(0, 0, r, r * 0.92, 0, 36), f, { alpha: a, ordnung: i }); g.add(m); return m; });
  g.visible = false;
  return { gruppe: g, zeichne(t, p, k = 1, gr = 1) {
    g.visible = k > 0.02; if (!g.visible) return;
    g.position.set(p[0], p[1], 0);
    ms.forEach((m, i) => m.scale.setScalar(gr * (0.5 + 0.5 * k) * (1 + 0.035 * Math.sin(t * (9 + i * 2.3) + i))));
  } };
}
/** Dunkler Schleier über der Welt (hinter den Figuren): macht den Hintergrund düster, damit die Glut wirkt. zeichne(k 0…1). */
export function schleier(b, ebene = 52, farbe = 0x14080a, max = 0.5) {
  const g = gruppe(b, ebene), m = flaeche(b.stil, [[-6000, -4000], [8000, -4000], [8000, 6000], [-6000, 6000]], farbe, { alpha: max, ordnung: 0 }); g.add(m); g.visible = false;
  return { gruppe: g, zeichne(k) { g.visible = k > 0.02; if (m.material.uniforms?.alpha) m.material.uniforms.alpha.value = max * klemme(k); } };
}
/** Rauch: dunkle Schwaden steigen dauernd von einer Linie um p auf. zeichne(t, [x, y], { breit, hoch, k, tempo, groesse }). */
export function rauchWolken(b, ebene = 57, n = 10, farbe = 0x2a2426, alpha = 0.5) {
  const g = gruppe(b, ebene), ms = [];
  for (let i = 0; i < n; i++) { const m = flaeche(b.stil, ellipse(0, 0, 90, 74, 0, 18), i % 3 ? farbe : 0x3c3436, { alpha, ordnung: i }); g.add(m); ms.push(m); }
  g.visible = false;
  return { gruppe: g, zeichne(t, p, { breit = 500, hoch = 900, k = 1, tempo = 0.2, groesse = 1 } = {}) {
    g.visible = k > 0.02; if (!g.visible) return;
    ms.forEach((m, i) => {
      const u = (t * tempo * (0.7 + 0.6 * zufall(21, i)) + zufall(22, i)) % 1;
      m.position.set(p[0] + (zufall(23, i) - 0.5) * breit + 60 * Math.sin(t * 0.7 + i * 1.9) * u + 0.3 * breit * u * (zufall(24, i) - 0.3), p[1] + hoch * u, 0);
      m.scale.setScalar(groesse * k * (0.6 + 1.7 * u) * (0.7 + 0.6 * zufall(25, i)) * Math.min(1, u * 6) * Math.min(1, (1 - u) * 4));
    });
  } };
}
/** Figur um einen Punkt (Figur-Koordinaten) kippen: der Punkt bleibt in der Welt stehen (z. B. Knie am Boden). */
export function kippe(fig, winkel, punkt) {
  const w = fig.wurzel, vor = zuWelt(fig, punkt);
  w.rotation.z = winkel;
  const nach = zuWelt(fig, punkt);
  w.position.x += vor[0] - nach[0]; w.position.y += vor[1] - nach[1];
  return fig;
}
/**
 * Schichten-Geist: zweite, deckungsgleiche Figur auf einer höheren Ebene, von der nur TEILE sichtbar sind – damit bei einer Umarmung
 * die Arme des einen VOR dem Körper des anderen liegen und dessen Kopf wieder DAVOR (eine Figur ist sonst nur eine Ebene).
 *   teile 'arme' = nur Arme mit zustand.arm 'vor' (und ihr Schulterstück) · 'kopf' = Kopf von vorn (Gesicht, Haar) + Arme 'vor'
 * Je Bild: gleiche(geist, vorbild) NACH allen Haltungen des Vorbilds, dann fertig(geist). Erkennt die Teile am Namen der Zeichenfunktion
 * (arm, schulterStueck, kopfVorn) der Plus-Figuren.
 */
export function geist(b, erstelle, { teile = 'arme', ebene = 66, ...opt } = {}) {
  const g = figur(b, erstelle, { ...opt, ebene, schatten: false });
  for (const l of [b.__figs, b.__plus]) { const i = l ? l.indexOf(g) : -1; if (i >= 0) l.splice(i, 1); }   // zählt nicht für Kamera-Schutz und Messung
  const T = g.zeichner, poly0 = T._poly.bind(T), beg0 = T.beginne.bind(T);
  let kopfDa = false;
  T.beginne = () => { kopfDa = false; beg0(); };
  T._poly = (pts, farbe, o) => {
    const m = poly0(pts, farbe, o), alt = Error.stackTraceLimit; Error.stackTraceLimit = 24;
    const st = new Error().stack || ''; Error.stackTraceLimit = alt;
    const imKopf = /at kopfVorn \(/.test(st), imArm = /at (arm|schulterStueck) \(/.test(st);
    if (imKopf) kopfDa = true;
    m.userData.zeig = (teile === 'kopf' && imKopf) || (kopfDa && imArm && !imKopf);
    return m;
  };
  (g.__nach ??= []).unshift(() => { for (let i = 0; i < T.i; i++) if (!T.pool[i].userData.zeig) T.pool[i].visible = false; });
  g.istGeist = true;
  return g;
}
/** Geist deckungsgleich auf das Vorbild legen (Haltung, Zustand, Ort, Drehung, Größe). an = false blendet ihn aus (harte Schaltung). */
export function gleiche(g, vorbild, an = true) {
  const a = g.wurzel, v = vorbild.wurzel;
  a.visible = !!an && v.visible; if (!a.visible) return g;
  setzePose(g, lesePose(vorbild));
  a.position.copy(v.position); a.rotation.z = v.rotation.z; a.scale.copy(v.scale);
  return g;
}

/** Aces oranger Cowboyhut als eigenes Ding (liegt am Boden): Krempe, Krone mit Delle, Band, rote Perlen, lachender + trauriger Smiley, Kinnriemen. Mitte = Krempe unten. */
export function erstelleAceHut(stil, o = {}) {
  const Z = { rot: 0 };
  const HUT = farbSatz(0xf0892b, { s: 0xb85f14, r: 0xd67a22, l: 0x6a3a0c, g: 0xfcc47a }), BAND = farbSatz(0x7a1a16, { s: 0x4a0e0c, r: 0x601410, l: 0x300808, g: 0xc9524a });
  const PERLE = farbSatz(0xc9222b, { s: 0x7a1018, r: 0xa81b25, l: 0x560b12, g: 0xf0726a }), GELB = farbSatz(0xffe08a, { s: 0xc8a850, r: 0xf0cc70, l: 0x6a5420, g: 0xfff6c8 }), BEIN = farbSatz(0xeae3d0, { s: 0xb4ac98, r: 0xd4ccb8, l: 0x5a5444, g: 0xffffff });
  return huelle(stil, 'ace_hut', o, Z, (T, Z, fig) => {
    const N = ([u, v, e]) => { const q = rotp([u, v - 176], Z.rot); return [q[0], q[1], e]; }, n = (q) => q.map(N);
    const unten = [[-206, 218], [-150, 176], [-78, 154], [0, 148], [78, 154], [150, 176], [206, 218]];
    T.linie(n([[-92, 160], [-150, 96], [-60, 60], [30, 86], [70, 150]]), 5, 0x4a2c18, { a: 0.9, e: 0.9 });                                                      // Kinnriemen liegt lose
    const sk = N([-58, 62]), ss = T.form([ellipse(sk[0], sk[1], 15, 13)], BEIN, { d: 3, kontur: 3, schraff: false });
    for (const e of [-6, 6]) T.clip(ss, ellipse(sk[0] + e, sk[1] + 2, 3.4, 4.2), TINTE);
    T.flaeche([kurve(n([...unten.map(([u, v]) => [u * 0.985, v - 6]), [124, 204], [0, 210], [-124, 204]]))], { farbe: 0x7a410d, kontur: 6.5 });                  // Unterseite der Krempe
    const r = T.form([kurve(n([...unten.map(([u, v]) => [u, v + 5]), [190, 234], [124, 226], [0, 236], [-124, 226], [-190, 234]]))], HUT, { d: 10, kontur: 5 });
    T.linie(n([[-190, 214], [-134, 184], [-80, 168]]), 6, 0xfcc47a, { ref: r });
    for (const [a, c] of [[[-110, 180], [-150, 196]], [[110, 180], [150, 196]]]) T.linie(n([a, c]), 2.4, 0xa85a14, { ref: r, a: 0.8, e: 0.8 });
    const c = T.form([kurve(n([[-100, 186, 1], [-104, 240], [-97, 300], [-72, 340], [-34, 330], [0, 314], [34, 330], [72, 340], [97, 300], [104, 240], [100, 186, 1], [54, 172], [0, 167], [-54, 172]]))], HUT, { d: 20 });
    T.linie(n([[-34, 332], [0, 316], [34, 332]]), 3.4, 0xa85a14, { ref: c });
    T.linie(n([[-72, 338], [-60, 300], [-62, 250]]), 8, 0xfcc47a, { ref: c });
    for (const u of [-1, 1]) T.linie(n([[u * 62, 336], [u * 66, 290], [u * 70, 220]]), 2.4, 0xa85a14, { ref: c, a: 0.7, e: 0.7 });
    const br = T.form([kurve(n([[-101, 186, 1], [-104, 226, 1], [-56, 214], [0, 209], [56, 214], [104, 226, 1], [101, 186, 1], [54, 172], [0, 167], [-54, 172]]))], BAND, { d: 14, kontur: 5 });
    T.linie(n([[-90, 208], [-50, 198], [-14, 195]]), 5, 0xc9524a, { ref: br });
    for (let i = 0; i <= 10; i++) { const t = -0.94 + 1.88 * i / 10, p = N([t * 100, 220 - (1 - t * t) * 12]); T.form([ellipse(p[0], p[1], 6.6, 6.6)], PERLE, { d: 2, kontur: 2.4, schraff: false }); T.clip(0, ellipse(p[0] - 2, p[1] + 2, 1.8, 1.8), 0xffb0a8); }
    for (const [cx, trauer] of [[-44, false], [46, true]]) {
      const m = N([cx, 268]), sm = T.form([ellipse(m[0], m[1], 22, 22)], GELB, { d: 3, kontur: 3.4, schraff: false });
      for (const e of [-8, 8]) { const q = N([cx + e, 276]); T.clip(sm, ellipse(q[0], q[1], 2.9, 3.6), TINTE); }
      T.linie(n(trauer ? [[cx - 11, 253], [cx, 262], [cx + 11, 253]] : [[cx - 11, 260], [cx, 251], [cx + 11, 260]]), 2.8, TINTE, { ref: sm });
      if (trauer) { const q = N([cx - 9, 266]); T.clip(sm, ellipse(q[0], q[1] - 9, 2.2, 4.4), 0x6cc0f0); }
    }
    fig.pt = { mitte: { p: [0, 0], a: 0 }, griff: { p: N([-180, 210]), a: Z.rot } };
  });
}

/**
 * Knien von vorn, klar lesbar: Knie vorn am Boden, Oberschenkel senkrecht (hoch = sichtbarer Anteil: 1 aufrecht, 0,75 Gesäß Richtung Fersen),
 * Unterschenkel liegen verkürzt nach hinten-außen flach am Boden, Füße/Stiefel hinter den Knien sichtbar. k = 0…1 (mit Gewicht aus der bisherigen Haltung).
 */
export function knieSitz(fig, k = 1, { hoch = 0.85, weit = 84, fuss = [56, 50], knieY = -30 } = {}) {
  return mitGewicht(fig, k, () => {
    const M = masse(fig), K = fig.knochen, f = M.f, ky = knieY * f;
    K.becken.position.x = M.becken[0]; K.becken.position.y = ky + 0.86 * hoch * M.OS + (M.becken[1] - M.hueft.L[1]); K.becken.rotation.z = 0;
    for (const [X, q] of [['L', 1], ['R', -1]]) { const knie = [q * weit * f, ky]; setzeBein(fig, X, knie, [knie[0] + q * fuss[0] * f, ky + fuss[1] * f], q * 0.8); }
    if (fig.zustand && 'knien' in fig.zustand) fig.zustand.knien = 0;
  }, { fuesse: false });
}

/** Striche/Flächen bestimmter Farben einer Figur ausblenden (z. B. Narbe/Kratzer an einer Kind-Figur). Je Bild NACH fertig(fig) aufrufen. */
export function ohneFarbe(fig, farben) {
  const T = fig?.zeichner; if (!T?.mat) return;
  const weg = new Set(); for (const [key, m] of T.mat) if (farben.includes(Number(String(key).split('|')[0]))) weg.add(m);
  if (weg.size) for (let i = 0; i < T.i; i++) if (weg.has(T.pool[i].material)) T.pool[i].visible = false;
}
