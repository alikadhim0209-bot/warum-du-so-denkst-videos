// hilf_O2.js – kleine Zeichen-Hilfen für Paket 8b (Abschnitt O ab Satz 183 und Abschnitt P): Zählwerk, Blitz-Speer, Riesenfaust, Sternchen,
// Gummi-Boden, Sonnen-Gott-Silhouette, Zeitungs-Schlagzeile. Alles nur aus t. Nutzt nur Formen aus effekte2d (kein Glühen, nie überstrahlt).
import * as THREE from 'three';
import { form, flaeche } from '../motor/effekte2d.js';
import { schriftMesh } from '../motor/buehne2d.js';
import { ellipse, chaikin } from '../flach2d/form2d.js';
import { klemme, mische, ease, zufall, anteil } from '../motor/zeit.js';
import { gruppe } from './hilf_plus.js';

/** Innere Gruppen brauchen dieselbe Zeichen-Ebene wie die äußere (sonst liegen sie ganz unten). */
const nest = (g, ebene) => g.traverse((o) => { if (!o.isMesh) o.renderOrder = ebene; });
/** Alle Gruppen einer Baufunktion merken (um sie ein- und auszuschalten, z. B. Merkbilder mit eigenem Hintergrund). */
export function fange(b, fn) {
  const halter = () => [...(b.halter ? b.halter.values() : b.sicht0.halter.values()), b.hud];
  const kinder = () => { const s = new Set(); for (const h of halter()) for (const c of h.children) s.add(c); return s; };
  const vor = kinder(), r = fn(), neu = [...kinder()].filter((c) => !vor.has(c));
  return { r, zeige(an) { for (const g of neu) g.visible = !!an; } };
}
/** Figur samt Bodenschatten ein-/ausblenden. */
export const aus = (f, an) => { f.wurzel.visible = !!an; if (f.schatten) f.schatten.visible = !!an; };

// ------------------------------------------------------------------------------------------------ Zählwerk (Kopfgeld)
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
/**
 * Zählwerk „3.000.000.000“ aus Sieben-Segment-Ziffern auf dunkler Platte (rattert von links nach rechts hoch und rastet ein).
 *   const zw = zaehlwerk(b, 82);   zw.zeichne(t, k, [x, y], skala)   k 0…1: Anteil, bis zu dem die Stellen eingerastet sind
 */
export function zaehlwerk(b, ebene = 82, { farbe = 0xf2d064, grund = 0x24202a } = {}) {
  const g = gruppe(b, ebene), N = 10, W = 54, HH = 108, ab = 92, pkt = [1, 4, 7], bar = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const fullW = N * ab + 3 * 40 + 40;
  g.add(form(b.stil, bar(-fullW / 2, -HH - 40, fullW / 2, HH + 40), grund, { kontur: 1.4, ordnung: 0 }));
  g.add(form(b.stil, bar(-fullW / 2 + 12, -HH - 28, fullW / 2 - 12, HH + 28), 0x38323f, { kontur: 0, ordnung: 1 }));
  const stellen = [];
  for (let i = 0; i < N; i++) {
    const extra = pkt.filter((p) => p <= i).length * 40, cx = -fullW / 2 + 60 + i * ab + extra, d = {};
    const s = 8, h = HH - 6;
    const P = { a: bar(cx - W / 2 + s, h - s, cx + W / 2 - s, h + s), d: bar(cx - W / 2 + s, -h - s, cx + W / 2 - s, -h + s), g: bar(cx - W / 2 + s, -s, cx + W / 2 - s, s),
      b: bar(cx + W / 2 - s, 4, cx + W / 2 + s, h - 4), c: bar(cx + W / 2 - s, -h + 4, cx + W / 2 + s, -4), f: bar(cx - W / 2 - s, 4, cx - W / 2 + s, h - 4), e: bar(cx - W / 2 - s, -h + 4, cx - W / 2 + s, -4) };
    for (const k of 'abcdefg') { d[k] = form(b.stil, P[k], farbe, { kontur: 0.3, ordnung: 3 }); g.add(d[k]); }
    stellen.push(d);
    if (pkt.includes(i) && i > 0) g.add(form(b.stil, ellipse(cx - ab / 2 - 20, -HH + 6, 8, 8, 0, 10), farbe, { kontur: 0.3, ordnung: 3 }));
  }
  g.visible = false;
  return { gruppe: g, zeichne(t, k, p = [540, 900], sk = 1) {
    g.visible = k > 0.001 || t < 0; g.position.set(p[0], p[1], 0); g.scale.setScalar(sk);
    stellen.forEach((d, i) => {
      const fest = k * (N + 1) > i + 1, z = fest ? (i === 0 ? 3 : 0) : Math.floor(zufall(i + 3, Math.floor(t * 16)) * 10), an = SEG[z];
      for (const s of 'abcdefg') d[s].visible = an.includes(s);
    });
  } };
}

// ------------------------------------------------------------------------------------------------ Blitz-Speer (Ding mit Griff im Ursprung, Spitze nach −y)
/** Blitz als Speer: Gruppe, Griff im Ursprung, Zacken nach −y (Länge L). Mit halten(fig, 'R', speer.gruppe, { winkel }) in die Faust. */
export function blitzSpeer(b, ebene = 63, L = 560) {
  const g = gruppe(b, ebene), z = [[0, 0], [30, -L * 0.18], [-14, -L * 0.3], [38, -L * 0.52], [-22, -L * 0.66], [20, -L * 0.82], [0, -L]];
  const aussen = [...z.map(([x, y]) => [x + 22, y + 0]), ...z.slice().reverse().map(([x, y]) => [x - 22, y])];
  g.add(form(b.stil, aussen, 0xe6dcff, { kontur: 1, ordnung: 0, konturFarbe: 0x6a4cc0 }));
  g.add(form(b.stil, [...z.map(([x, y]) => [x + 8, y]), ...z.slice().reverse().map(([x, y]) => [x - 8, y])], 0xffffff, { kontur: 0, ordnung: 1 }));
  g.visible = false;
  return { gruppe: g };
}

// ------------------------------------------------------------------------------------------------ Riesenfaust (Inselfaust)
/**
 * Riesenfaust (schwarz mit violettem Blitz-Kranz, Haki-Look). zeichne(p, s, rot): Mitte p, Größe s (1 = ca. 330 px breit), rot in rad.
 * Der Handrücken zeigt zur Kamera: vier Knöchel oben, Daumen seitlich.
 */
export function riesenFaust(b, ebene = 66) {
  const g = gruppe(b, ebene), k = new THREE.Group(); g.add(k);
  const D = 0x2b2a3c, D2 = 0x3c3b52, L = 0x6a688a, K = (pts, f, o = {}) => { const m = form(b.stil, pts, f, { kontur: 1.2, ordnung: 0, ...o }); k.add(m); return m; };
  // Arm (Gummi, wird nach oben schmaler; Haki-schwarz), reicht weit nach oben aus dem Bild
  K(chaikin([[-150, 150], [150, 150], [120, 700], [80, 1500], [60, 3200], [-60, 3200], [-80, 1500], [-120, 700]], 2), D, { ordnung: 0 });
  K([[-100, 300], [-80, 300], [-50, 3000], [-62, 3000]], L, { kontur: 0, ordnung: 1, alpha: 0.5 });                                        // Glanzstreifen am Arm
  K(chaikin([[-175, 120], [175, 120], [185, 215], [-185, 215]], 2), D2, { ordnung: 2 });                                                     // Handgelenk-Wulst
  // Handrücken (Faust von vorn-oben: Knöchel zeigen nach unten zur Insel)
  K(chaikin([[-215, 160], [215, 160], [250, 20], [235, -120], [-235, -120], [-250, 20]], 2), D, { ordnung: 3 });
  // vier Finger: je zwei Glieder (oberes Glied am Handrücken, eingerolltes Glied darunter), Knöchel als Kuppen
  for (let i = 0; i < 4; i++) {
    const x = -165 + i * 110, w = 52 - (i === 3 ? 6 : 0), dy = i === 0 || i === 3 ? 14 : 0;
    K(chaikin([[x - w, -70 + dy], [x + w, -70 + dy], [x + w + 4, -200 + dy], [x + w - 8, -262 + dy], [x - w + 8, -262 + dy], [x - w - 4, -200 + dy]], 2), D2, { ordnung: 4 });           // Fingerglied
    K(ellipse(x, -76 + dy, w + 2, 40, 0, 18), D2, { ordnung: 5 });                                                                           // Knöchel-Kuppe
    K(ellipse(x - 12, -62 + dy, w * 0.45, 12, 0.2, 12), L, { kontur: 0, ordnung: 6, alpha: 0.75 });                                          // Haki-Glanz auf dem Knöchel
    K([[x - w + 6, -206 + dy], [x + w - 6, -206 + dy], [x + w - 8, -198 + dy], [x - w + 8, -198 + dy]], 0x15141e, { kontur: 0, ordnung: 6 });   // Gelenkfalte
  }
  // Daumen quer über den Fingern
  K(chaikin([[-262, 40], [-205, 70], [-150, -30], [-40, -150], [40, -170], [50, -218], [-50, -232], [-190, -150], [-285, -60]], 2), D, { ordnung: 7 });
  K(ellipse(-10, -198, 44, 20, 0.12, 12), L, { kontur: 0.5, ordnung: 8, alpha: 0.8 });                                                       // Daumennagel
  K([[-230, 60], [-205, 66], [-120, -70], [-140, -80]], L, { kontur: 0, ordnung: 8, alpha: 0.45 });
  const blitze = [];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.3, o = new THREE.Group(); o.position.set(Math.cos(a) * 300, -40 + Math.sin(a) * 250, 0); o.rotation.z = a - Math.PI / 2;
    const m = form(b.stil, [[0, 0], [16, 50], [-10, 90], [20, 160], [0, 220], [-22, 160], [8, 90], [-18, 50]], i % 2 ? 0x8f72d8 : 0xc4b4f0, { kontur: 0.4, ordnung: 9 }); o.add(m); k.add(o); blitze.push(o); }
  nest(g, ebene); g.visible = false;
  return { gruppe: g, zeichne(p, s = 1, rot = 0, t = 0, an = true) {
    g.visible = an; if (!an) return;
    g.position.set(p[0], p[1], 0); g.scale.setScalar(s); g.rotation.z = rot;
    blitze.forEach((o, i) => { o.visible = Math.sin(t * 17 + i * 2.3) > -0.2; o.scale.setScalar(0.7 + 0.4 * Math.abs(Math.sin(t * 9 + i))); });
  } };
}

// ------------------------------------------------------------------------------------------------ Sternchen (Schwindel) und Wackel-Boden
/** n Sternchen kreisen um einen Punkt (benommen). zeichne(t, p, an, r). */
export function schwindel(b, ebene = 75, n = 5) {
  const g = gruppe(b, ebene), ms = [], st = [];
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 8 : 24; st.push([Math.cos(a) * r, Math.sin(a) * r]); }
  for (let i = 0; i < n; i++) { const m = form(b.stil, st, 0xf6d84a, { kontur: 0.7, ordnung: i }); g.add(m); ms.push(m); }
  g.visible = false;
  return { gruppe: g, zeichne(t, p, an = 1, r = 130, s = 1.4) {
    g.visible = an > 0.02; if (!g.visible) return;
    ms.forEach((m, i) => { const a = t * 3.6 + (i / n) * Math.PI * 2; m.position.set(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.32, 0); m.scale.setScalar(s * an * (0.8 + 0.3 * Math.sin(t * 7 + i))); m.rotation.z = t * 3 + i; });
  } };
}
/** Gummi-Boden: ein weicher Buckel (Ellipse mit Schatten), wächst und wabbelt. zeichne(t, p, k, breite). */
export function gummiBoden(b, ebene = 47, farbe = 0x8a8aa8) {
  const g = gruppe(b, ebene), hü = form(b.stil, ellipse(0, 0, 100, 60, 0, 28), farbe, { kontur: 1.2, ordnung: 0 }), gl = form(b.stil, ellipse(-24, 16, 50, 20, 0.2, 18), 0xd0d0e8, { kontur: 0, ordnung: 1, alpha: 0.6 });
  g.add(hü, gl); g.visible = false;
  return { gruppe: g, zeichne(t, p, k = 1, breite = 260) {
    g.visible = k > 0.02; if (!g.visible) return;
    const w = 1 + 0.07 * Math.sin(t * 9) * k;
    g.position.set(p[0], p[1], 0); g.scale.set((breite / 100) * ease(k) * w, (breite / 100) * 0.9 * ease(k) * (2 - w), 1);
  } };
}

// ------------------------------------------------------------------------------------------------ Sonnen-Gott-Silhouette (Nika) im Mond
/** Tanzende Gestalt mit Flammenkranz (dunkle Silhouette vor hellem Kreis). zeichne(t, p, k, s). */
export function sonnenGott(b, ebene = 12) {
  const g = gruppe(b, ebene), S = (pts, f, o = {}) => { const m = form(b.stil, pts, f, { kontur: 0, ordnung: 0, ...o }); g.add(m); return m; };
  const hell = S(ellipse(0, 0, 330, 330, 0, 40), 0xf6e2b4, { alpha: 0.4 }), hell2 = S(ellipse(0, 0, 250, 250, 0, 40), 0xf8ecd0, { alpha: 0.55, ordnung: 1 });
  const flammen = [];
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, o = new THREE.Group(); o.position.set(Math.cos(a) * 205, Math.sin(a) * 205, 0); o.rotation.z = a - Math.PI / 2;
    o.add(form(b.stil, chaikin([[-24, 0], [-10, 60], [0, 120], [12, 60], [24, 0]], 1), i % 2 ? 0xf2b64a : 0xe8943a, { kontur: 0, ordnung: 2, alpha: 0.85 })); g.add(o); flammen.push(o); }
  // tanzende Gestalt: Rumpf, Kopf mit flammendem Haar, Arme und Beine mit Ellbogen/Knie (je zwei Glieder), Tuch um die Schultern
  const gestalt = new THREE.Group(); g.add(gestalt); const D = 0x2c2234;
  const glied = (l, w0, w1) => form(b.stil, chaikin([[-w0, 0], [w0, 0], [w1, -l], [-w1, -l]], 1), D, { kontur: 0, ordnung: 5 });
  const kette = (x, y, l1, l2, w) => { const o = new THREE.Group(), u = new THREE.Group(); o.position.set(x, y, 0); o.add(glied(l1, w, w * 0.8)); u.position.set(0, -l1, 0); u.add(glied(l2, w * 0.8, w * 0.6)); u.add(form(b.stil, ellipse(0, -l2, w * 0.95, w * 0.8, 0, 10), D, { kontur: 0, ordnung: 5 })); o.add(u); gestalt.add(o); return { o, u }; };
  gestalt.add(form(b.stil, chaikin([[-34, 58], [34, 58], [42, 0], [30, -62], [-30, -62], [-42, 0]], 2), D, { kontur: 0, ordnung: 5 }));
  gestalt.add(form(b.stil, ellipse(0, 98, 34, 38, 0, 18), D, { kontur: 0, ordnung: 5 }));
  for (let i = 0; i < 7; i++) { const a = 0.35 + (i / 6) * (Math.PI - 0.7); gestalt.add(form(b.stil, [[Math.cos(a) * 26 - 9, 98 + Math.sin(a) * 26], [Math.cos(a) * 62, 98 + Math.sin(a) * 62 + 6], [Math.cos(a) * 26 + 9, 98 + Math.sin(a) * 26]], D, { kontur: 0, ordnung: 5 })); }
  const tuch = form(b.stil, chaikin([[-40, 62], [0, 50], [40, 62], [110, 96], [150, 70], [100, 60], [44, 44], [-44, 44], [-100, 60], [-150, 70], [-110, 96]], 2), 0x4a3a52, { kontur: 0, ordnung: 4 }); gestalt.add(tuch);
  const aL = kette(-34, 48, 62, 58, 13), aR = kette(34, 48, 62, 58, 13), bL = kette(-18, -56, 78, 76, 16), bR = kette(18, -56, 78, 76, 16);
  nest(g, ebene); g.visible = false;
  return { gruppe: g, zeichne(t, p, k = 1, s = 1) {
    g.visible = k > 0.02; if (!g.visible) return;
    g.position.set(p[0], p[1], 0); g.scale.setScalar(s * (0.6 + 0.4 * ease(k)));
    hell.scale.setScalar(0.6 + 0.4 * k); hell2.scale.setScalar(0.6 + 0.4 * k);
    flammen.forEach((o, i) => { o.scale.set(1, 0.7 + 0.5 * Math.abs(Math.sin(t * 8 + i * 1.7)), 1); });
    const d = Math.sin(t * 5.2), c = Math.cos(t * 5.2), hop = Math.abs(d);
    gestalt.position.set(14 * d, -10 + 26 * hop, 0); gestalt.rotation.z = 0.16 * d; tuch.scale.set(1 + 0.08 * c, 1, 1);
    aL.o.rotation.z = -2.2 - 0.5 * d; aL.u.rotation.z = -0.7 - 0.4 * c; aR.o.rotation.z = 2.2 - 0.5 * d; aR.u.rotation.z = 0.7 - 0.4 * c;
    bL.o.rotation.z = -0.25 - 0.55 * Math.max(0, d); bL.u.rotation.z = 0.9 * Math.max(0, d); bR.o.rotation.z = 0.25 + 0.55 * Math.max(0, -d); bR.u.rotation.z = -0.9 * Math.max(0, -d);
  } };
}

// ------------------------------------------------------------------------------------------------ Zeitungs-Schlagzeile mit vier Feldern (O11)
/** Titelseite: „DIE VIER KAISER“ mit vier Foto-Feldern; im vierten Feld Ruffys lachendes Gesicht (einfach gezeichnet). zeichne(p, s, rot, an). */
export function schlagzeile(b, ebene = 52) {
  const g = gruppe(b, ebene), k = new THREE.Group(); g.add(k);
  const K = (pts, f, o = {}) => { const m = form(b.stil, pts, f, { kontur: 1.2, ordnung: 0, ...o }); k.add(m); return m; };
  const TX = (text, x, y, gr, o = {}) => { const m = schriftMesh(text, { groesse: gr, farbe: '#241c14', kontur: null, konturBreite: 0, sperrung: 1, ...o }); m.position.set(x, y, 0); m.renderOrder = 8; k.add(m); return m; };
  K([[-330, -470], [330, -470], [330, 470], [-330, 470]], 0xe6dcc0);
  TX('NEWS COO', 0, 432, 34); K([[-300, 404], [300, 404], [300, 408], [-300, 408]], 0x4a4234, { kontur: 0, ordnung: 1 });
  TX('DIE VIER KAISER', 0, 356, 58, { maxBreite: 590 }); TX('DER MEERE', 0, 298, 34);
  K([[-300, 268], [300, 268], [300, 272], [-300, 272]], 0x4a4234, { kontur: 0, ordnung: 1 });
  const feld = [[-150, 140], [150, 140], [-150, -130], [150, -130]];
  // drei fremde Kaiser als dunkle Schattenrisse (verschiedene Umrisse), viertes Feld bleibt frei für das echte Foto (Figur der Szene)
  const umriss = [
    [[-70, -105], [70, -105], [56, -30], [34, 0], [40, 50], [70, 56], [40, 70], [20, 100], [-20, 100], [-40, 70], [-70, 56], [-40, 50], [-34, 0], [-56, -30]],            // Hut mit Krempe
    [[-92, -105], [92, -105], [84, -10], [50, 20], [56, 70], [30, 100], [-30, 100], [-56, 70], [-50, 20], [-84, -10]],                                                    // breite Schultern, Umhang
    [[-64, -105], [64, -105], [50, -24], [30, 0], [44, 40], [86, 96], [40, 70], [18, 102], [-18, 102], [-40, 70], [-86, 96], [-44, 40], [-30, 0], [-50, -24]],             // Hörner
  ];
  feld.forEach(([x, y], i) => {
    K([[x - 125, y - 115], [x + 125, y - 115], [x + 125, y + 115], [x - 125, y + 115]], i === 3 ? 0xf2e6c8 : 0xb9b3a2, { ordnung: 2 });
    if (i < 3) K(chaikin(umriss[i].map(([u, v]) => [x + u, y + v]), 1), 0x55535c, { ordnung: 3, kontur: 0.6 });
  });
  for (let i = 0; i < 5; i++) K([[-300, -290 - i * 30], [300 - (i % 2) * 110, -290 - i * 30], [300 - (i % 2) * 110, -298 - i * 30], [-300, -298 - i * 30]], 0x8a8474, { ordnung: 2, kontur: 0 });
  nest(g, ebene); g.visible = false;
  /** feld4(p, s, rot) → Welt-Mitte und Größe des vierten Foto-Feldes (für die echte Figur). */
  return { gruppe: g, feld4(p, s = 1, rot = 0) { const c = Math.cos(rot), n = Math.sin(rot), u = 150 * s, v = -130 * s; return { x: p[0] + u * c - v * n, y: p[1] + u * n + v * c, b: 250 * s, h: 230 * s }; },
    zeichne(p, s = 1, rot = 0, an = true) { g.visible = an; g.position.set(p[0], p[1], 0); g.scale.setScalar(s); g.rotation.z = rot; } };
}

export { klemme, mische, ease, anteil };

// ------------------------------------------------------------------------------------------------ Hut als loses Ding (Strohhut-Maßstab passend zur Figur)
import { erstelleStrohhut } from '/flach2d/dinge_plus.js';
import { ding } from './hilf_faeden.js';
import { masse } from '../motor/bewegung_plus.js';
/** Loser Strohhut: Mitte der Krempe im Ursprung des Halters. hut.lege(x, y, rot, an). */
export function hutLos(b, fig, { ebene = 66, variante = 'normal', faktor = 1 } = {}) {
  const ms = (masse(fig).kopfB / 420) * Math.abs(fig.wurzel.scale.y) * faktor;
  const h = ding(b, erstelleStrohhut, { massstab: ms, ebene, punkt: 'kopf', variante });
  h.halter.visible = false;
  h.lege = (x, y, rot = 0, an = true) => { h.halter.visible = !!an; h.halter.position.set(x, y, 0); h.halter.rotation.z = rot; };
  return h;
}
/** Beginn der Schläge: Zeiten der Herzschläge (Takt per, ab t0 bis t1; Takt kann sich ändern: per = (t) => s). */
export function schlagZeiten(t0, t1, per) { const a = []; let t = t0; while (t < t1) { a.push(t); t += typeof per === 'function' ? per(t) : per; } return a; }
/** Letzter Schlag ≤ t (Index, −1 = keiner). */
export const letzter = (a, t) => { let i = -1; for (let k = 0; k < a.length; k++) if (a[k] <= t) i = k; return i; };

/** Herzschlag-Ring: dünner, heller Ring flach am Boden (Ellipse), läuft vom Körper nach außen und verblasst. Ebene HINTER der Figur wählen.
 *  zeichne(t, t0, p, { dauer, weite }). Besteht aus drei festen Ringen (Stärke bleibt dünn, egal wie groß der Ring wird). */
export function herzRing(b, ebene = 52, farbe = 0xf2e8cc) {
  const g = gruppe(b, ebene), N = 56, stufen = [];
  for (const [r, a] of [[0.34, 0.7], [0.67, 0.5], [1, 0.3]]) {
    const aussen = [], innen = [], d = 0.8 / r;                                                // d: Ringstärke so, dass sie nach dem Skalieren gleich dünn bleibt
    for (let i = 0; i <= N; i++) { const w = (i / N) * Math.PI * 2; aussen.push([Math.cos(w) * 100, Math.sin(w) * 26]); innen.push([Math.cos(w) * (100 - d), Math.sin(w) * (26 - d * 0.5)]); }
    const m = flaeche(b.stil, [...aussen, ...innen.reverse()], farbe, { ordnung: 0, alpha: a }); m.visible = false; g.add(m); stufen.push({ m, r });
  }
  g.visible = false;
  return { gruppe: g, zeichne(t, t0, p, { dauer = 1.2, weite = 1000 } = {}) {
    const u = (t - t0) / dauer, an = u > 0 && u < 1; g.visible = an; if (!an) return;
    const i = Math.min(2, Math.floor(u * 3)), s = (0.1 + 0.9 * ease(u)) * (weite / 100) / 1;
    stufen.forEach((q, j) => { q.m.visible = j === i; });
    g.position.set(p[0], p[1], 0); g.scale.set(s, s, 1);
  } };
}

// ------------------------------------------------------------------------------------------------ Thousand Sunny: Bug von vorn (P01–P04)
/**
 * Die Sunny von vorn, Blick leicht von oben: Löwenkopf (Galionsfigur, geschnitzt) mit flacher Oberseite zum Sitzen, dahinter Rasen-Deck mit Reling,
 * Deckhaus, Mast und Segel; Abendhimmel, Sonne, Meer bis zum Horizont, Bugwelle. Nichts überstrahlt (nur Flächenfarben).
 *   const bug = sunnyBug(b);                       // in baue(b)
 *   bug.zeichne(t, { sonne });                     // je Bild; sonne 0…1 = Sonne sinkt zum Horizont
 * bug.sitz = [x, y] (Sitzkante oben auf dem Löwenkopf), bug.oben = y der Standfläche auf dem Kopf, bug.deck(u, v) → [x, y] auf dem Rasen
 * (u 0…1 quer, v 0…1 nach hinten), bug.HZ = Horizont, bug.zeige(an). Bewegung: Wolken, Wellen, Glitzern, Möwen, Segel, Flagge, Bugwelle.
 * Ebenen: Himmel 4–9, Schiff 30–34, Löwenkopf 40, Bugwelle 45/46. Crew auf Ebene 36–39 stellen, Ruffy ≥ 60.
 */
export function sunnyBug(b) {
  const st = b.stil, RE = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], HZ = 1180, gs = [];
  const G = (ebene) => { const g = gruppe(b, ebene); gs.push(g); return g; };
  const F = (g, pts, f, o = {}) => { const m = flaeche(st, pts, f, o); g.add(m); return m; }, K = (g, pts, f, o = {}) => { const m = form(st, pts, f, { kontur: 0.9, ...o }); g.add(m); return m; };
  // ---------- Himmel, Sonne, Wolken
  const hi = G(4);
  [[HZ, 0xf2c48e], [HZ + 80, 0xeeaa74], [HZ + 230, 0xdd8e78], [HZ + 470, 0xb47c94], [HZ + 800, 0x80709c], [HZ + 1250, 0x565c90]].forEach(([y, c], i) => F(hi, RE(-1400, y, 2500, 3600), c, { ordnung: i }));
  const so = G(5), sonneG = new THREE.Group(); so.add(sonneG);
  sonneG.add(flaeche(st, ellipse(0, 0, 190, 190, 0, 40), 0xf6d49a, { alpha: 0.28 })); sonneG.add(flaeche(st, ellipse(0, 0, 118, 118, 0, 40), 0xf8dc9c, { ordnung: 1 }));
  const wo = G(6), wolken = [];
  for (let i = 0; i < 7; i++) { const w = 220 + 260 * zufall(81, i), h = 34 + 30 * zufall(82, i), o = new THREE.Group();
    o.add(flaeche(st, chaikin([[-w, 0], [-w * 0.6, h], [-w * 0.1, h * 0.7], [w * 0.3, h * 1.2], [w * 0.8, h * 0.5], [w, 0], [w * 0.5, -h * 0.5], [-w * 0.4, -h * 0.4]], 2), i % 2 ? 0xe9a68c : 0x9a7a9c, { alpha: 0.9 }));
    o.add(flaeche(st, chaikin([[-w * 0.8, -h * 0.1], [w * 0.8, -h * 0.1], [w * 0.4, -h * 0.5], [-w * 0.4, -h * 0.4]], 2), i % 2 ? 0xc47e7c : 0x7a628a, { alpha: 0.9, ordnung: 1 }));
    wo.add(o); wolken.push({ o, x: -700 + 2700 * zufall(83, i), y: HZ + 150 + 1500 * zufall(84, i), v: 5 + 9 * zufall(85, i) }); }
  // ---------- Meer
  const me = G(8);
  F(me, RE(-1400, -1200, 2500, HZ), 0x356a8c); F(me, RE(-1400, HZ - 190, 2500, HZ), 0x4b7d99, { ordnung: 1 }); F(me, RE(-1400, HZ - 62, 2500, HZ), 0x7397a8, { ordnung: 2 });
  F(me, RE(-1400, HZ - 5, 2500, HZ + 3), 0xdfc79a, { ordnung: 3, alpha: 0.8 });
  const glitzer = []; for (let i = 0; i < 12; i++) { const m = F(me, ellipse(0, 0, 60 - i * 3, 5, 0, 10), 0xf4cf98, { ordnung: 4, alpha: 0.7 }); glitzer.push(m); }
  const wellen = []; for (let i = 0; i < 40; i++) { const m = F(me, chaikin([[-90, 0], [-30, 9], [30, 8], [90, 0], [30, -4], [-30, -3]], 1), i % 3 ? 0x8fb6c6 : 0xcfe2e6, { ordnung: 5, alpha: 0.6 }); wellen.push(m); }
  const mo = G(9), moewen = [];
  for (let i = 0; i < 3; i++) { const o = new THREE.Group(), f1 = flaeche(st, [[0, 0], [-34, 16], [-64, 6], [-30, 4]], 0xf2eee6), f2 = flaeche(st, [[0, 0], [34, 16], [64, 6], [30, 4]], 0xf2eee6); o.add(f1, f2, flaeche(st, ellipse(0, -2, 9, 5, 0, 8), 0xdcd6cc, { ordnung: 1 })); mo.add(o); moewen.push({ o, f1, f2 }); }
  // ---------- Mast, Segel, Flagge
  const sg0 = G(30);
  K(sg0, RE(523, 1040, 557, 2350), 0x8a5a34); K(sg0, RE(232, 2090, 848, 2112), 0x7a4e2c, { ordnung: 1 }); K(sg0, RE(486, 2330, 594, 2382), 0x9a6238, { ordnung: 2 });
  const segel = new THREE.Group(); segel.position.set(540, 1760, 0); sg0.add(segel);
  segel.add(form(st, chaikin([[-292, 334], [292, 334], [282, 60], [262, -330], [0, -352], [-262, -330], [-282, 60]], 2), 0xf0e4c8, { kontur: 0.9, ordnung: 3 }));
  segel.add(flaeche(st, chaikin([[-262, -330], [0, -352], [262, -330], [266, -250], [0, -276], [-266, -250]], 1), 0xd9c6a2, { ordnung: 4, alpha: 0.8 }));
  for (const x of [-150, 0, 150]) segel.add(flaeche(st, [[x - 2, 330], [x + 2, 330], [x + 2, -340], [x - 2, -340]], 0xd9c6a2, { ordnung: 4, alpha: 0.6 }));
  // Strohhut-Totenkopf auf dem Segel
  for (const r of [0.6, -0.6]) { const kn = flaeche(st, RE(-150, -11, 150, 11), 0x4a443c, { ordnung: 5 }); kn.rotation.z = r; kn.position.set(0, 96, 0); segel.add(kn); }
  segel.add(form(st, ellipse(0, 110, 84, 76, 0, 28), 0x4a443c, { kontur: 0, ordnung: 6 })); segel.add(flaeche(st, RE(-44, 22, 44, 70), 0x4a443c, { ordnung: 6 }));
  segel.add(flaeche(st, ellipse(-30, 104, 20, 22, 0, 14), 0xf0e4c8, { ordnung: 7 })); segel.add(flaeche(st, ellipse(30, 104, 20, 22, 0, 14), 0xf0e4c8, { ordnung: 7 }));
  for (const x of [-22, 0, 22]) segel.add(flaeche(st, RE(x - 2, 26, x + 2, 54), 0xf0e4c8, { ordnung: 7 }));
  segel.add(form(st, ellipse(0, 168, 132, 24, 0, 24), 0xe2bc5a, { kontur: 0.7, ordnung: 8 })); segel.add(form(st, chaikin([[-76, 170], [76, 170], [62, 236], [-62, 236]], 2), 0xe2bc5a, { kontur: 0.7, ordnung: 9 })); segel.add(flaeche(st, RE(-74, 176, 74, 194), 0xc23a30, { ordnung: 10 }));
  // Markenzeichen: in die Segelecke gestickt (Faden-Farbe, Stiche darunter), bewegt sich mit dem Segel
  { const z1 = schriftMesh('ani.verse', { groesse: 30, farbe: '#b08e5c', kontur: null, konturBreite: 0, sperrung: 1 }); z1.position.set(178, -246, 0); z1.rotation.z = -0.04; z1.renderOrder = 11; segel.add(z1);
    const z2 = schriftMesh('22', { groesse: 30, farbe: '#b9483c', kontur: null, konturBreite: 0 }); z2.position.set(178, -282, 0); z2.rotation.z = -0.04; z2.renderOrder = 11; segel.add(z2);
    for (let i = 0; i < 9; i++) segel.add(flaeche(st, RE(106 + i * 17, -306, 116 + i * 17, -303), 0xb08e5c, { ordnung: 11 })); }
  const flagge = new THREE.Group(); flagge.position.set(557, 2440, 0); sg0.add(flagge); K(sg0, RE(534, 2380, 546, 2470), 0x8a5a34, { ordnung: 2 });
  flagge.add(form(st, chaikin([[0, 0], [70, 10], [140, -8], [136, -70], [70, -56], [0, -66]], 1), 0x2a2630, { kontur: 0.7, ordnung: 3 })); flagge.add(flaeche(st, ellipse(66, -32, 17, 16, 0, 12), 0xf0e4c8, { ordnung: 4 })); flagge.add(flaeche(st, ellipse(66, -20, 26, 6, 0, 10), 0xe2bc5a, { ordnung: 5 }));
  // ---------- Deckhaus, Rasen, Reling
  const ha = G(31);
  K(ha, RE(300, 1058, 780, 1270), 0xf0dfba); K(ha, [[278, 1270], [802, 1270], [760, 1344], [320, 1344]], 0xd8743c, { ordnung: 1 });
  for (let i = 0; i < 7; i++) F(ha, RE(310 + i * 70, 1272, 314 + i * 70, 1340), 0xb85a2c, { ordnung: 2, alpha: 0.6 });
  K(ha, RE(596, 1058, 664, 1196), 0x9a6238, { ordnung: 2 }); F(ha, ellipse(650, 1124, 5, 5, 0, 8), 0xe8c050, { ordnung: 3 });
  for (const x of [372, 462, 726]) { K(ha, ellipse(x, 1176, 27, 27, 0, 20), 0xa9d4e0, { ordnung: 2 }); F(ha, [[x - 16, 1186], [x - 4, 1196], [x + 6, 1186], [x - 6, 1176]], 0xe6f4f6, { ordnung: 3, alpha: 0.8 }); }
  const de = G(32);
  K(de, [[150, 800], [930, 800], [830, 1060], [250, 1060]], 0x76aa54);
  for (let i = 0; i < 5; i++) { const v0 = i * 0.2 + 0.02, v1 = v0 + 0.09; F(de, [[150 + 100 * v0, 800 + 260 * v0], [930 - 100 * v0, 800 + 260 * v0], [930 - 100 * v1, 800 + 260 * v1], [150 + 100 * v1, 800 + 260 * v1]], 0x88ba64, { ordnung: 1, alpha: 0.7 }); }
  for (let i = 0; i < 26; i++) { const v = zufall(86, i), u = zufall(87, i), x = 170 + 100 * v + (740 - 200 * v) * u, y = 806 + 250 * v; F(de, [[x - 3, y], [x, y + 13], [x + 3, y]], i % 4 ? 0x5c9042 : 0xf4f0d8, { ordnung: 2 }); }
  const re = G(33);
  for (const s of [-1, 1]) {
    const P = (v) => [540 + s * (390 - 100 * v), 800 + 260 * v], hh = (v) => 74 - 20 * v;
    for (let i = 0; i <= 7; i++) { const v = i / 7, [x, y] = P(v); K(re, RE(x - 6, y, x + 6, y + hh(v)), 0xf4eee0, { ordnung: 1, kontur: 0.6 }); }
    const a = P(0), c = P(1); K(re, [[a[0] - s * 2, a[1] + hh(0) - 7], [c[0] - s * 2, c[1] + hh(1) - 6], [c[0] - s * 2, c[1] + hh(1) + 6], [a[0] - s * 2, a[1] + hh(0) + 9]], 0xc8402c, { ordnung: 2, kontur: 0.7 });
    K(re, [[a[0], a[1] + 30], [c[0], c[1] + 22], [c[0], c[1] + 28], [a[0], a[1] + 37]], 0xf4eee0, { ordnung: 0, kontur: 0.5 });
  }
  // ---------- Rumpf (Bug) und Löwenkopf
  const ru = G(34);
  K(ru, chaikin([[146, 804], [934, 804], [912, 640], [820, 450], [690, 300], [540, 236], [390, 300], [260, 450], [168, 640]], 1), 0xe6ae4c);
  K(ru, [[146, 804], [934, 804], [928, 760], [152, 760]], 0xc8402c, { ordnung: 1, kontur: 0.7 }); F(ru, [[152, 760], [928, 760], [925, 742], [155, 742]], 0xf4eee0, { ordnung: 2 });
  for (let i = 0; i < 6; i++) { const y = 700 - i * 78, w = 372 - i * 52; F(ru, RE(540 - w, y, 540 + w, y + 4), 0xb9822e, { ordnung: 2, alpha: 0.7 }); }
  for (const s of [-1, 1]) F(ru, chaikin([[540 + s * 392, 740], [540 + s * 372, 640], [540 + s * 280, 450], [540 + s * 150, 300], [540 + s * 110, 320], [540 + s * 230, 470], [540 + s * 320, 650], [540 + s * 340, 740]], 1), 0xc98f36, { ordnung: 3, alpha: 0.55 });
  const lo = G(40), C = [540, 570];
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.22; K(lo, ellipse(C[0] + Math.cos(a) * 236, C[1] + Math.sin(a) * 236, 96, 62, a, 18), i % 2 ? 0xf0ac2e : 0xf4b83a, { ordnung: 0 }); }
  F(lo, ellipse(C[0], C[1], 250, 250, 0, 40), 0xf2b234, { ordnung: 1 }); K(lo, ellipse(C[0], C[1], 206, 206, 0, 40), 0xf8c84e, { ordnung: 2, kontur: 0.7 });
  for (const s of [-1, 1]) K(lo, ellipse(C[0] + s * 150, C[1] + 138, 40, 34, s * 0.5, 14), 0xf8c84e, { ordnung: 3, kontur: 0.8 });
  K(lo, chaikin([[C[0] - 160, C[1] + 30], [C[0] - 120, C[1] + 130], [C[0], C[1] + 160], [C[0] + 120, C[1] + 130], [C[0] + 160, C[1] + 30], [C[0] + 130, C[1] - 110], [C[0], C[1] - 170], [C[0] - 130, C[1] - 110]], 2), 0xfde8a6, { ordnung: 4 });
  F(lo, chaikin([[C[0] - 120, C[1] - 96], [C[0], C[1] - 150], [C[0] + 120, C[1] - 96], [C[0] + 60, C[1] - 60], [C[0], C[1] - 44], [C[0] - 60, C[1] - 60]], 2), 0xfff6d4, { ordnung: 5 });      // Schnauze (hell)
  // geschnitztes Gesicht einer Holzfigur: geschlossene Augenkerben, Nase, Schnauzenlinie (keine Zähne, keine Brauen)
  for (const s of [-1, 1]) F(lo, chaikin([[C[0] + s * 96, C[1] + 34], [C[0] + s * 66, C[1] + 22], [C[0] + s * 36, C[1] + 34], [C[0] + s * 66, C[1] + 30]], 1), 0x7a4e24, { ordnung: 6 });
  K(lo, chaikin([[C[0] - 26, C[1] - 36], [C[0] + 26, C[1] - 36], [C[0], C[1] - 66]], 1), 0x8a5a34, { ordnung: 6, kontur: 0.5 });
  F(lo, RE(C[0] - 2, C[1] - 104, C[0] + 2, C[1] - 64), 0x8a5a34, { ordnung: 6 }); for (const s of [-1, 1]) F(lo, chaikin([[C[0], C[1] - 106], [C[0] + s * 30, C[1] - 116], [C[0] + s * 52, C[1] - 100], [C[0] + s * 30, C[1] - 110]], 1), 0x8a5a34, { ordnung: 6 });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) F(lo, ellipse(C[0] + s * (64 + i * 16), C[1] - 76 - (i % 2) * 12, 3.5, 3.5, 0, 8), 0x8a5a34, { ordnung: 6 });
  K(lo, ellipse(540, 816, 218, 46, 0, 36), 0xfad670, { ordnung: 8 }); F(lo, ellipse(540, 822, 180, 30, 0, 30), 0xfde89c, { ordnung: 9, alpha: 0.8 });                                      // flache Oberseite (Sitz)
  const kontakt = F(lo, ellipse(540, 806, 130, 20, 0, 24), 0x5a3a10, { ordnung: 10, alpha: 0.28 });
  // ---------- Bugwelle vorn
  const wa = G(45); F(wa, RE(-1400, -1200, 2500, 268), 0x2f6286); F(wa, RE(-1400, 262, 2500, 270), 0x4b7d99, { ordnung: 1 });
  const sch = G(46), schaum = [];
  for (let i = 0; i < 18; i++) { const m = form(st, ellipse(0, 0, 46 + 30 * zufall(88, i), 20 + 12 * zufall(89, i), 0, 14), i % 3 ? 0xf2f6f6 : 0xcfe2e6, { kontur: 0.4, ordnung: i }); sch.add(m); schaum.push(m); }
  for (const g of gs) nest(g, g.renderOrder ?? 0);
  return { HZ, sitz: [540, 800], oben: 814, boden: 800, kontakt, schichten: gs.map((g) => ({ gruppe: g })),
    deck: (u, v) => [150 + 100 * v + (780 - 200 * v) * u, 800 + 260 * v],
    zeige(an) { for (const g of gs) g.visible = !!an; },
    zeichne(t, { sonne = 0 } = {}) {
      sonneG.position.set(880, HZ + 250 - 215 * sonne, 0);
      for (const w of wolken) w.o.position.set(((w.x + t * w.v + 1400) % 3900) - 1400, w.y, 0);
      glitzer.forEach((m, i) => { m.position.set(880 + 14 * Math.sin(t * 2.1 + i * 1.9), HZ - 14 - i * 26, 0); m.scale.set((0.6 + 0.5 * Math.abs(Math.sin(t * 3 + i * 2.4))) * (1 + i * 0.12), 1 + i * 0.1, 1); });
      wellen.forEach((m, i) => { const u = (zufall(90, i) + t * (0.035 + 0.02 * zufall(91, i))) % 1, q = u * u; m.position.set(-900 + 2900 * zufall(92, i) + (zufall(92, i) - 0.5) * 500 * q, HZ - 20 - 1250 * q, 0); m.scale.set(0.35 + 1.5 * q, 0.5 + 1.2 * q, 1); });
      moewen.forEach((mw, i) => { const u = ((t * (0.035 + 0.01 * i) + i * 0.37) % 1); mw.o.position.set(-300 + 1700 * u, HZ + 420 + i * 230 + 40 * Math.sin(t * 0.9 + i), 0); mw.o.scale.setScalar(0.8 + 0.25 * i); const fl = 0.5 * Math.sin(t * 9 + i * 2); mw.f1.rotation.z = -fl; mw.f2.rotation.z = fl; });
      segel.scale.set(1 + 0.012 * Math.sin(t * 1.3), 1 + 0.008 * Math.sin(t * 1.7 + 1), 1);
      flagge.rotation.z = 0.1 * Math.sin(t * 5.2); flagge.scale.set(1 + 0.08 * Math.sin(t * 7.1), 1, 1);
      schaum.forEach((m, i) => { const s = i % 2 ? 1 : -1, u = ((i >> 1) / 9 + t * 0.12) % 1, x = 540 + s * (30 + 430 * u), y = 262 + 150 * u * u + 12 * Math.sin(t * 4 + i); m.position.set(x, y, 0); m.scale.setScalar((0.5 + 0.9 * u) * (0.85 + 0.15 * Math.sin(t * 6 + i))); m.visible = u < 0.96; });
    } };
}
