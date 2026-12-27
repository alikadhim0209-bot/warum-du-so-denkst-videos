// hilf_AB.js – kleine gemeinsame Helfer für die Abschnitte A und B (ruffyleben01). Nur diese beiden Abschnitte nutzen sie.
//   zeigeOrt(ort, an)         Ort ein-/ausblenden (mehrere Orte in einer Szene = harter Kameraschnitt zwischen Orten)
//   fallDing(...)             einfache Wurf-/Rollbahn für ein Ding (Krug fällt und rollt)
import * as THREE from 'three';
import { klemme, anteil, weich } from '../motor/zeit.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse, chaikin } from '../flach2d/form2d.js';
import { zufall } from '../motor/zeit.js';
import { greifen, punktWelt } from '../motor/bewegung_plus.js';
import { gruppe, kamera, setzeEbene } from './hilf_plus.js';

/** Alle Schichten eines Orts (und seine Hintergrundleute) ein- oder ausblenden. */
export function zeigeOrt(ort, an) { for (const s of ort.schichten) if (s.gruppe) s.gruppe.visible = !!an; }

/** Gruppe an Weltpunkt setzen (mit Drehung). */
export function platz(g, x, y, rot = 0, s = 1) { g.position.set(x, y, 0); g.rotation.z = rot; g.scale.setScalar(s); return g; }

/** Fallbahn: ab t0 fällt etwas von (x0,y0) mit Anfangsgeschwindigkeit (vx,vy) auf die Bodenhöhe yB, springt einmal kurz und rollt aus.
 *  Rückgabe { x, y, rot, da } für die Zeit t (da = false vor t0). */
export function fallBahn(t, t0, { x0, y0, vx = 160, vy = 0, yB, g = 2600, roll = 260, drehung = 9 } = {}) {
  if (t < t0) return { x: x0, y: y0, rot: 0, da: false, boden: false };
  const u = t - t0;
  const tFall = (vy + Math.sqrt(vy * vy + 2 * g * (y0 - yB))) / g;             // bis zum Boden
  if (u < tFall) return { x: x0 + vx * u, y: y0 + vy * u - 0.5 * g * u * u, rot: -drehung * u * 0.5, da: true, boden: false };
  const xA = x0 + vx * tFall, v = u - tFall, hop = 0.18, hh = 36;
  const y = v < hop ? yB + hh * Math.sin((v / hop) * Math.PI) : yB;
  const r = Math.min(1, Math.max(0, v)) , xr = xA + roll * (1 - Math.exp(-v * 2.2)) / 2.2;
  return { x: xr, y, rot: -drehung * tFall * 0.5 - (roll / 120) * (1 - Math.exp(-v * 2.2)) / 2.2 * 3.2 * r, da: true, boden: true };
}
/** Tuch (weißes Stofftuch, ein Zipfel hängt) als Ding: Mitte im Ursprung, für halten()/greifen(); s = Größe, fleck = dezenter rötlicher Fleck (0…1). */
export function tuchDing(b, { ebene = 67, s = 1, fleck = 0.5 } = {}) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, ellipse(0, 0, 50 * s, 38 * s, 0.2, 18), 0xf6f2e6, { ordnung: 0, kontur: 0.9 }));
  g.add(form(b.stil, [[-30 * s, -20 * s], [-4 * s, -52 * s], [22 * s, -26 * s], [6 * s, -8 * s]], 0xe6dfcf, { ordnung: 1, kontur: 0.7 }));
  g.add(form(b.stil, [[16 * s, -22 * s], [46 * s, -54 * s], [52 * s, -30 * s], [30 * s, -10 * s]], 0xfaf6ec, { ordnung: 1, kontur: 0.7 }));
  if (fleck > 0) g.add(form(b.stil, ellipse(-8 * s, 6 * s, 15 * s, 11 * s, 0, 12), 0xc86a62, { ordnung: 2, kontur: 0, alpha: fleck }));
  return g;
}

/** Kleiner Funkelstern (Blinken an Klinge/Säbelgriff). Rückgabe { gruppe, zeichne(x, y, k, t) }. */
export function blinker(b, ebene = 68, r = 40) {
  const g = gruppe(b, ebene), p = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, rr = i % 2 ? r * 0.2 : r; p.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  g.add(form(b.stil, p, 0xffffff, { kontur: 0.35, konturFarbe: 0x9fc4e6 }));
  return { gruppe: g, zeichne(x, y, k = 1, t = 0) { g.visible = k > 0.05; g.position.set(x, y, 0); g.scale.setScalar(k * (0.7 + 0.3 * Math.sin(t * 6))); g.rotation.z = 0.4 * Math.sin(t * 2.1); } };
}
/** Nicht-menschliches Wesen/Boot (wesen_plus, schiffe_plus) in eine Ebene stellen. */
export function stelle(b, erstelle, { x = 540, y = 400, massstab = 0.3, ebene = 40, zustand = {}, ...mehr } = {}) {
  const s = erstelle(b.stil, { x, y, massstab, ...mehr });
  b.ebene(s.wurzel, ebene); setzeEbene(s, ebene); Object.assign(s.zustand, zustand); s.aktualisiere(); s.ebene = ebene;
  return s;
}
/** Wasserband VOR den Figuren (Ebene hoch): Figuren dahinter stehen „im Wasser“. zeichne(t, y) setzt die Wasserlinie. */
export function wasserVorn(b, ebene = 72, { farbe = 0x4a94c8, alpha = 0.88 } = {}) {
  const g = gruppe(b, ebene);
  const flaeche0 = form(b.stil, [[-800, -400], [2800, -400], [2800, 0], [-800, 0]], farbe, { kontur: 0, alpha, ordnung: 0 });
  const kamm = []; for (let i = 0; i < 9; i++) { const k = form(b.stil, ellipse(0, 0, 150, 16, 0, 14), 0xeaf6fa, { kontur: 0.3, ordnung: 1 + i * 0.01, alpha: 0.9 }); g.add(k); kamm.push(k); }
  g.add(flaeche0);
  return { gruppe: g, zeichne(t, y, an = true) {
    g.visible = an; if (!an) return;
    flaeche0.position.set(0, y, 0);
    kamm.forEach((k, i) => k.position.set(-500 + i * 400 + 40 * Math.sin(t * 1.1 + i), y + 6 + 6 * Math.sin(t * 1.7 + i * 2), 0));
  } };
}
/** Figuren und ihre Schatten ein-/ausblenden. */
export function zeig(figs, an) { for (const f of figs) { f.wurzel.visible = !!an; if (f.schatten) f.schatten.visible = !!an; } }
/** kamera() mit größeren Figuren (Lehren Paket 5: Figuren 45–65 % der Bildhöhe): Zoom je Einstellung × faktor (Standard 1,4), `auf` darf bis 2,0 zoomen.
 *  Einstellung mit g: 1 bleibt unverändert (bewusste Totale); punch bleibt wie angegeben. */
export function kam(b, t, liste, faktor = 1.4) {
  const L = liste.map((e) => {
    const f = e.g ?? faktor;
    if (e.punch || f === 1) return e;
    if (e.auf) return { ...e, zoom: e.zoom ? Math.min(e.zoom * f, 2.2) : undefined, zoomMax: 2.0 * (f / 1.4), oben: 130, unten: 150 };
    return { ...e, zoom: Math.min((e.zoom ?? 1) * f, 2.2) };
  });
  return kamera(b, t, L);
}

// ===================================================================================================== Runde 3: Wasser, Platscher, Gummi-Wange, Tropfen
const farbMix = (a, b2, k) => new THREE.Color(a).lerp(new THREE.Color(b2), k).getHex();
/** Formen, die je Bild neu gebaut werden (Geometrie hängt von t ab): d.leer(); d.dazu(form(...)); */
export function dyn(b, ebene) {
  const g = gruppe(b, ebene); let teile = [];
  return { gruppe: g, leer() { for (const o of teile) { g.remove(o); o.traverse((m) => m.geometry?.dispose()); } teile = []; }, dazu(o) { teile.push(o); g.add(o); return o; } };
}
/** DECKENDES Wasser vor den Figuren (zwischen x0 und x1, gewellte Oberkante mit Kontur, Glanzstreifen): Figuren dahinter stecken wirklich im Wasser.
 *  zeichne(t, y, an): y = Wasserlinie. Für den Hafen: x0/x1 = Stegbereich, Farbe des Hafenwassers. */
export function wasserBand(b, ebene = 72, { x0 = -4000, x1 = 6000, farbe = 0x5aa2cc, tief = 2600, n = 22, sx0 = null, sx1 = null } = {}) {
  const g = gruppe(b, ebene), oben = [], N = Math.ceil((x1 - x0) / 45);
  for (let i = 0; i <= N; i++) { const x = x0 + ((x1 - x0) * i) / N; oben.push([x, 9 * Math.sin(x * 0.035) + 5 * Math.sin(x * 0.011 + 1)]); }
  g.add(form(b.stil, [...oben, [x1, -70], [x0, -70]], farbe, { kontur: 0.55, ordnung: 0 }));
  g.add(flaeche(b.stil, [[x0, -34], [x1, -34], [x1, -tief], [x0, -tief]], farbe, { ordnung: 1 }));
  const str = [], a = sx0 ?? x0, c = sx1 ?? x1;
  for (let i = 0; i < n; i++) { const w = 40 + 90 * zufall(71, i), o = flaeche(b.stil, ellipse(0, 0, w, 4.5, 0, 10), i % 3 ? farbMix(farbe, 0xffffff, 0.45) : farbMix(farbe, 0x103a60, 0.3), { ordnung: 2 }); g.add(o); str.push({ o, x: a + (c - a) * zufall(72, i), y: -30 - 620 * zufall(73, i) ** 1.4, ph: zufall(74, i) * 6 }); }
  return { gruppe: g, zeichne(t, y, an = true) { g.visible = an; if (!an) return; g.position.set(0, y + 5 * Math.sin(t * 1.6), 0); for (const s of str) s.o.position.set(s.x + 26 * Math.sin(t * 0.9 + s.ph), s.y + 3 * Math.sin(t * 1.3 + s.ph), 0); } };
}
/** Glanz-/Wellenstreifen auf einer einfarbigen Wasserfläche (z. B. vordere Welle des Orts „meer“), damit unten nicht alles ein Blau ist. */
export function wasserGlanz(b, ebene = 83, { x0 = -400, x1 = 1500, y0 = -560, y1 = 240, n = 34, farbe = 0x3c82b8 } = {}) {
  const g = gruppe(b, ebene), str = [];
  for (let i = 0; i < n; i++) { const w = 50 + 110 * zufall(61, i), o = flaeche(b.stil, ellipse(0, 0, w, 5, 0, 10), i % 3 ? farbMix(farbe, 0xffffff, 0.4) : farbMix(farbe, 0x0c2c4e, 0.28), { ordnung: i * 0.01 }); g.add(o); str.push({ o, x: x0 + (x1 - x0) * zufall(62, i), y: y0 + (y1 - y0) * zufall(63, i), ph: zufall(64, i) * 6 }); }
  return { gruppe: g, zeichne(t, an = true) { g.visible = an; if (!an) return; for (const s of str) s.o.position.set(s.x + 34 * Math.sin(t * 0.8 + s.ph), s.y + 5 * Math.sin(t * 1.4 + s.ph), 0); } };
}
/** Platscher/Spritzer: Tropfen fliegen ab t0 aus Punkt p nach oben auseinander, dazu ein Ring auf dem Wasser. k = Größe, breit = Streuung. */
export function platsch(b, ebene = 73, { n = 14, farbe = 0xffffff, rand = 0x3c82b8, ring: mitRing = true } = {}) {
  const g = gruppe(b, ebene), ts = [];
  for (let i = 0; i < n; i++) { const o = form(b.stil, ellipse(0, 0, 9, 14, 0, 10), farbe, { kontur: 0.35, konturFarbe: rand, ordnung: i }); g.add(o); ts.push(o); }
  const ring = form(b.stil, ellipse(0, 0, 100, 15, 0, 20), farbe, { kontur: 0.35, konturFarbe: rand, ordnung: -1 }); g.add(ring);
  return { gruppe: g, zeichne(t, t0, p, k = 1, dauer = 0.9, breit = 1) {
    const u = t - t0, an = u > 0 && u < dauer; g.visible = an; if (!an) return;
    ts.forEach((o, i) => { const a = (zufall(81, i) - 0.5) * 1.7 * breit, v = (520 + 440 * zufall(82, i)) * k, y = p[1] + Math.cos(a) * v * u - 1500 * u * u; o.visible = y > p[1] - 12; o.position.set(p[0] + Math.sin(a) * v * u * 0.6, y, 0); o.rotation.z = -a; o.scale.setScalar((0.8 + 0.8 * zufall(83, i)) * k); });
    const r = u / dauer; ring.visible = mitRing && r < 0.6; ring.position.set(p[0], p[1] + 4, 0); ring.scale.set((0.5 + 1.4 * r) * Math.min(k, 1.5), (1 - 0.8 * r) * Math.min(k, 1.5), 1);
  } };
}
/** Tropfen, die ab t0 aus Punkt p nach unten fallen (Bier von der Krempe, Wasser aus den Haaren). Wiederholt sich alle `takt` s, solange an. */
export function tropfen(b, ebene = 68, { n = 6, farbe = 0xe8b840, rand = null } = {}) {
  const g = gruppe(b, ebene), ts = [];
  for (let i = 0; i < n; i++) { const o = form(b.stil, ellipse(0, 0, 6, 10, 0, 10), farbe, { kontur: 0.4, konturFarbe: rand, ordnung: i }); g.add(o); ts.push(o); }
  return { gruppe: g, zeichne(t, an, p, { breite = 120, takt = 0.5, fall = 260 } = {}) {
    g.visible = !!an; if (!an) return;
    ts.forEach((o, i) => { const u = (((t / takt + zufall(91, i)) % 1) + 1) % 1; o.position.set(p[0] + (zufall(92, i) - 0.5) * breite, p[1] - fall * u * u, 0); o.scale.setScalar(0.7 + 0.6 * zufall(93, i)); o.visible = u < 0.92; });
  } };
}
/** Gummi-Wange: weiche, gebogene Hautlasche von der Wange a zum Griffpunkt z (hängt leicht durch, breite Basis, rundes Ende, Spannfalten). In d = dyn(...) bauen. */
export function lasche(b, d, a, z, { b0 = 46, b1 = 22, hang = 0.12, farbe = 0xf3c69c, linie = 0x8a4a34 } = {}) {
  const dx = z[0] - a[0], dy = z[1] - a[1], L = Math.hypot(dx, dy) || 1; let n = [-dy / L, dx / L]; if (n[1] < 0) n = [-n[0], -n[1]];
  const M = (u) => [a[0] + dx * u, a[1] + dy * u - hang * L * Math.sin(Math.PI * Math.min(1, u))];
  const br = (u) => b0 + (b1 - b0) * Math.pow(Math.min(1, u), 0.55), P = (u, q) => { const m = M(u); return [m[0] + n[0] * q * br(u), m[1] + n[1] * q * br(u)]; };
  const us = [0, 0.12, 0.3, 0.5, 0.7, 0.88, 1];
  d.dazu(form(b.stil, chaikin([...us.map((u) => P(u, 1)), P(1.05, 0.5), P(1.07, 0), P(1.05, -0.5), ...us.slice().reverse().map((u) => P(u, -1))], 2), farbe, { kontur: 0.85, ordnung: 0 }));
  d.dazu(flaeche(b.stil, ellipse(a[0] - dx / L * b0 * 0.15, a[1] - dy / L * b0 * 0.15, b0 * 0.42, b0 * 0.9, Math.atan2(dy, dx), 14), farbe, { ordnung: 1 }));                          // Ansatz: keine Kante im Gesicht
  for (const q of [0.45, -0.4]) { const p0 = P(0.22, q), p1 = P(0.86, q); d.dazu(flaeche(b.stil, [[p0[0], p0[1] + 2], [p1[0], p1[1] + 1.5], [p1[0], p1[1] - 1.5], [p0[0], p0[1] - 2]], linie, { ordnung: 2, alpha: 0.5 })); }
}
/** Arme rudern/zappeln (Fallen, im Wasser um sich schlagen). Nach der Grundhaltung aufrufen. */
export function fuchteln(fig, t, k = 1, { tempo = 12, hoch = 1 } = {}) {
  const m = Math.abs(fig.wurzel.scale.y) / 0.45;
  for (const X of ['L', 'R']) { const s = X === 'L' ? 1 : -1, ph = X === 'L' ? 0 : 1.9, sch = punktWelt(fig, 'oberarm_' + X, [0, 0]);
    greifen(fig, X, [sch[0] + s * (95 + 45 * Math.sin(t * tempo + ph)) * m, sch[1] + (120 * hoch + 60 * Math.cos(t * tempo + ph)) * m], k, { hand: 'offen' }); if (k > 0.3) fig.zustand.arm[X] = 'vor'; }
}
export { klemme, anteil, weich, THREE };

// ===================================================================================================== Naht A02/A03: Messer steckt in Shanks' Schärpe
/** Das Messer steckt schräg in der Schärpe (linke Hüfte, Bild rechts): Griff über der Schärpe, die Klinge läuft dahinter durch (roter Stoffstreifen deckt sie),
 *  die Spitze schaut unten heraus. griff() = Weltpunkt des Griffs, winkel = Drehung des Messer-Halters. zeichne(halter, k) NACH fertig(fig) aufrufen:
 *  k = 0 … 1 schiebt den Halter von seiner jetzigen Lage (in der Faust) in die Schärpe; der Stoffstreifen erscheint, sobald die Klinge dahinter ist (k ≥ 0.6). */
export function messerImGurt(b, fig, { ebene = 68, farbe = 0xc9242a } = {}) {
  const d = dyn(b, ebene), W = -Math.PI / 2 - 0.35, P = [[2, 13], [60, 15], [104, 19], [104, 88], [60, 83], [2, 81]];
  const griff = () => punktWelt(fig, 'becken', [70, 160]);
  return { griff, winkel: W, zeichne(halter, k = 1) {
    d.leer(); if (k <= 0) return;
    const g = griff(), q = Math.min(1, k);
    halter.position.set(halter.position.x + (g[0] - halter.position.x) * q, halter.position.y + (g[1] - halter.position.y) * q, 0);
    halter.rotation.z += (W - halter.rotation.z) * q;
    if (k >= 0.6) d.dazu(flaeche(b.stil, P.map((p) => punktWelt(fig, 'becken', p)), farbe, { ordnung: 0 }));
  } };
}
