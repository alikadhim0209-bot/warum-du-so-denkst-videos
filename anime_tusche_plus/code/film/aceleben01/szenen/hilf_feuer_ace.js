// hilf_feuer_ace.js – Feuer und Wasser für Ace und Jinbe (aceleben01, Szenen D01–D04). Alles hängt nur an t.
import * as THREE from 'three';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse } from '../flach2d/form2d.js';
import { zufall, mische } from '../motor/zeit.js';
import { gruppe } from './hilf_plus.js';

export const FEUER = [0xe8501c, 0xf78f28, 0xffd45a], WASSER = [0x2f78b8, 0x6fb6e4, 0xe4f5ff];
/** Umriss einer Flammenzunge: Fuß bei y 0, Spitze bei y h, biegt sich zur Seite. */
function zunge(w, h, bieg) {
  const l = [], r = []; for (let i = 0; i <= 10; i++) { const u = i / 10, b = w * Math.pow(1 - u, 0.75) * (0.82 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.5))), x = bieg * w * Math.sin(u * 2.6); l.push([x - b, u * h]); if (i < 10) r.unshift([x + b, u * h]); }
  const u = []; for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8; u.push([w * 0.82 * Math.cos(a), -w * 0.55 * Math.sin(a)]); } return [...l, ...r, ...u];                    // unten rund, damit eine einzelne Flamme nicht abgeschnitten wirkt
}
/** Reihe aus Flammen (Feuerwand, Lagerfeuer, kleine Flamme an einer Hand). breite und hoehe in Weltpixeln bei k = 1. */
export function flammen(b, ebene, { n = 9, breite = 400, hoehe = 500, seed = 1, farben = FEUER } = {}) {
  const g = gruppe(b, ebene), teile = [];
  farben.forEach((f, s) => { for (let i = 0; i < n; i++) { const w = breite / n * (1.15 - 0.28 * s), h = hoehe * (0.62 + 0.38 * zufall(seed, i, s)) * [1, 0.72, 0.42][s], m = form(b.stil, zunge(w, h, (zufall(seed + 5, i, s) - 0.5) * 0.9), f, { kontur: s ? 0 : 0.7, ordnung: s }); m.position.x = -breite / 2 + breite * (i + 0.5) / n; g.add(m); teile.push({ m, ph: 6.3 * zufall(seed + 9, i, s), v: 8 + 5 * zufall(seed + 3, i, s) }); } });
  return { gruppe: g, zeichne(t, p, k = 1, winkel = 0) { g.visible = k > 0.01; g.position.set(p[0], p[1], 0); g.rotation.z = winkel; g.scale.setScalar(Math.max(0.01, k)); for (const q of teile) { q.m.scale.set(1 + 0.08 * Math.sin(t * q.v * 0.7 + q.ph), 0.82 + 0.26 * Math.sin(t * q.v + q.ph), 1); q.m.rotation.z = 0.09 * Math.sin(t * q.v * 0.55 + q.ph); } } };
}
/** Strahl von p0 nach p1 aus rollenden Ballen, wird nach vorn dicker (Feuerfaust, Wasserfaust). d0, d1 = halbe Dicke am Anfang und Ende. */
export function strahl(b, ebene, { n = 15, d0 = 40, d1 = 130, farben = FEUER, seed = 2 } = {}) {
  const g = gruppe(b, ebene), teile = [];
  farben.forEach((f, s) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, r = mische(d0, d1, u) * [1, 0.72, 0.42][s], k = new THREE.Group(); k.renderOrder = ebene; k.add(s ? flaeche(b.stil, ellipse(0, 0, r * 1.25, r, 0, 22), f, { ordnung: s }) : form(b.stil, ellipse(0, 0, r * 1.25, r, 0, 22), f, { kontur: 0.8, ordnung: 0 })); g.add(k); teile.push({ k, u, s, r, ph: 6.3 * zufall(seed, i, s) }); } });
  return { gruppe: g, zeichne(t, p0, p1, k = 1) { g.visible = k > 0.01; const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx); for (const q of teile) { const v = q.u * k, w = 0.22 * q.r * Math.sin(t * 17 + q.ph); q.k.position.set(p0[0] + dx * v - dy / l * w, p0[1] + dy * v + dx / l * w, 0); q.k.rotation.z = a; q.k.scale.setScalar((0.35 + 0.65 * k) * (1 + 0.12 * Math.sin(t * 13 + q.ph))); } } };
}
/** Druckwelle: weiße Ringe laufen vom Punkt aus. */
export function druckwelle(b, ebene, { n = 3, farbe = 0xffffff } = {}) {
  const g = gruppe(b, ebene), ms = []; for (let i = 0; i < n; i++) { const ra = 200, ri = 200 - 26 + 6 * i, a = ellipse(0, 0, ra, ra * 0.8, 0, 60), c = ellipse(0, 0, ri, ri * 0.8, 0, 60), m = new THREE.Group(); m.renderOrder = ebene; for (let j = 0; j < 60; j++) { const j2 = (j + 1) % 60; m.add(flaeche(b.stil, [a[j], a[j2], c[j2], c[j]], farbe, { ordnung: 0, alpha: 0.75 })); } g.add(m); ms.push(m); }
  return { gruppe: g, zeichne(t, t0, p, gr = 5) { g.position.set(p[0], p[1], 0); g.visible = t >= t0 && t < t0 + 1.1; ms.forEach((m, i) => { const u = (t - t0 - i * 0.13) / 0.8; m.visible = u > 0 && u < 1; m.scale.setScalar(0.2 + gr * Math.max(0, u)); }); } };
}
