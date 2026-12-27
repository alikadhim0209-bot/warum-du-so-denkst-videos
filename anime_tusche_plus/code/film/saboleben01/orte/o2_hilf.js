// o2_hilf.js – gemeinsame Bausteine für die Orte von Agent o2 (orange_stadt, syrup_kueste, baratie, kokos_arlongpark, trommel_schnee,
// wueste (neue Teile), lamb_deck, wolkeninsel). Alles malt über bau_ort.js (Maler) und bewegt sich nur aus t.
//   giebelHaus  Haus aus Teilen (Sockel, Wand mit Putz/Stein, Fenster mit Läden, Tür, Dach mit Ziegeln, Kamin)
//   zelt        gestreiftes Zirkuszelt mit Saum, Fahne           wimpelKette  Leine mit Wimpeln (wiegen)
//   windrad     drehendes Windrad (Knoten)                        fackel       Fackel mit flackernder Flamme
//   flocken     Schnee/Sandkörner in einer Schicht, endlos        tanne        Tanne mit Schnee
//   schaf, huhn Tiere, die sich bewegen                           leute        kleine Leute (maennchen) mit Rolle
//   uneben      unebene Oberkante für Boden/Hügel                 laterne      pendelnde Laterne
import * as THREE from 'three';
import { mische, dunkler, heller, zufall, R, klemme, klumpen, fahne, wind, maennchen, drehe, schiebe, blattForm, bueschel, stein } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export const mod = (a, n) => ((a % n) + n) % n;
export { mische, dunkler, heller, zufall, R, klemme, klumpen, fahne, wind, maennchen, drehe, schiebe };

/** Unebene Oberkante: fn(x) = y0 + Summe aus Sinus-Wellen (amp, Perioden), fest. */
export function uneben(y0, amp = 20, seed = 1, p = 1) {
  const r = zufall(seed), a = [1, 2, 3].map(() => [r() * 6.28, (0.004 + r() * 0.012) / p, 0.3 + r() * 0.7]);
  return (x) => y0 + amp * a.reduce((s, [ph, f, w]) => s + w * Math.sin(x * f + ph), 0) / 1.6;
}

/** Haus aus Teilen. (x, y) = Mitte der Bodenkante. o: wand, dach, laeden (null = keine), holz, licht, tuer (−1…1 | null), tuerFarbe, fenster [Lagen], stock,
 *  stein (Mauerwerk), kamin (−1…1), dachH, blumen [Farben], vordach, seed, sockel, balkon, kontur. Gibt { tuer, dach, kamin } zurück. */
export function giebelHaus(m, x, y, b, h, o = {}) {
  const kw = o.kontur ?? m.kontur, rz = zufall(o.seed ?? Math.round(x) + 7), erg = {};
  const wand = o.wand ?? 0xe9dcc0, dach = o.dach ?? 0xc2693f, holz = o.holz ?? 0x7a5a42, laden = o.laeden === undefined ? 0x4f7a6a : o.laeden, licht = o.licht ?? 0xf3e2ae;
  const sock = h * 0.07, y0 = y + sock, wh = h - sock;
  m.rechteck(x - b / 2 - 3, y, b + 6, sock, o.sockel ?? 0x9a948a, { kontur: kw });
  m.rechteck(x - b / 2, y0, b, wh, wand, { kontur: kw });
  if (o.stein) {                                                                   // Mauerwerk aus einzelnen Steinen
    const z = Math.max(24, h * 0.09), dk = dunkler(wand, 0.2);
    for (let yy = y0 + z; yy < y0 + wh - 4; yy += z) m.linie([[x - b / 2 + 2, yy], [x + b / 2 - 2, yy]], 1.6, dk);
    for (let j = 0, yy = y0; yy < y0 + wh - z; yy += z, j++) for (let xx = x - b / 2 + 6 + (j % 2) * z * 0.9; xx < x + b / 2 - 4; xx += z * 1.8) m.linie([[xx, yy], [xx, yy + z]], 1.6, dk);
  } else for (let i = 0; i < Math.round(b / 36); i++) {                           // Putz mit Flecken
    const px = x - b / 2 + 14 + rz() * (b - 28), py = y0 + 8 + rz() * wh * 0.75, w = 12 + rz() * 30;
    m.flach(ellipse(px, py, w, w * 0.38, 0, 10), dunkler(wand, 0.1 + rz() * 0.1), { alpha: 0.55 });
  }
  m.flach(R(x - b / 2, y0 + wh * 0.86, x + b / 2, y0 + wh), dunkler(wand, 0.3));                          // Schatten unter der Traufe
  m.flach(R(x - b / 2, y0 + wh * 0.72, x + b / 2, y0 + wh * 0.86), dunkler(wand, 0.42), { art: 2 });
  m.flach(R(x + b * 0.36, y0, x + b / 2, y0 + wh * 0.86), dunkler(wand, 0.28), { art: 2 });             // Schattenseite
  const stock = o.stock ?? 1, fhh = (wh * 0.84) / stock, fw = Math.min(b * 0.16, 58), fh = fw * 1.45;
  const tuerU = o.tuer ?? null;
  for (let s = 0; s < stock; s++) for (const u of o.fenster ?? [-0.55, 0.55]) {
    if (s === 0 && tuerU != null && Math.abs(u - tuerU) < 0.4) continue;
    const fx = x + u * (b / 2 - fw * 1.7), fy = y0 + s * fhh + fhh * (stock === 1 ? 0.38 : 0.3);
    if (laden) for (const sd of [-1, 1]) {                                                                // Läden
      const lw = fw * 0.44, lx = fx + sd * (fw / 2 + 5 + lw / 2);
      m.rechteck(lx - lw / 2, fy - 4, lw, fh + 8, laden, { kontur: kw * 0.7 });
      for (let q = 1; q < 6; q++) m.linie([[lx - lw / 2 + 2, fy - 4 + (q * (fh + 8)) / 6], [lx + lw / 2 - 2, fy - 4 + (q * (fh + 8)) / 6]], 1.4, dunkler(laden, 0.35));
    }
    m.rechteck(fx - fw / 2 - 5, fy - 5, fw + 10, fh + 10, holz, { kontur: kw * 0.8 });
    m.rechteck(fx - fw / 2, fy, fw, fh, licht, { kontur: kw * 0.5 });
    m.flach([[fx - fw / 2, fy + fh * 0.5], [fx - fw / 2 + fw * 0.42, fy + fh * 0.5], [fx - fw / 2 + fw * 0.12, fy + fh]], heller(licht, 0.4), { alpha: 0.5 });
    m.linie([[fx, fy], [fx, fy + fh]], 3, holz); m.linie([[fx - fw / 2, fy + fh * 0.5], [fx + fw / 2, fy + fh * 0.5]], 3, holz);
    m.rechteck(fx - fw / 2 - 10, fy - 13, fw + 20, 9, 0xb8aa92, { kontur: kw * 0.6 });
    if (o.blumen && s === 0) {
      m.rechteck(fx - fw / 2 - 6, fy - 30, fw + 12, 20, 0x8a5a3a, { kontur: kw * 0.7 });
      for (let q = 0; q < 6; q++) m.kreis(fx - fw / 2 + 2 + q * ((fw - 4) / 5), fy - 28 + (q % 2) * 5, 6, o.blumen[q % o.blumen.length], { kontur: 1.2, n: 8 });
    }
  }
  if (tuerU != null) {
    const tw = Math.min(b * 0.2, 74), th = Math.min(wh * 0.62, 190), tx = x + tuerU * (b / 2 - tw * 1.4);
    m.rechteck(tx - tw / 2 - 7, y0, tw + 14, th + 9, o.tuerRahmen ?? 0xb8aa92, { kontur: kw });
    m.rechteck(tx - tw / 2, y0, tw, th, o.tuerFarbe ?? dunkler(holz, 0.1), { kontur: kw * 0.7 });
    for (let q = 1; q < 4; q++) m.linie([[tx - tw / 2 + (tw * q) / 4, y0 + 3], [tx - tw / 2 + (tw * q) / 4, y0 + th - 3]], 1.8, dunkler(holz, 0.5));
    m.kreis(tx + tw * 0.3, y0 + th * 0.46, 4.5, 0xe0b94a, { kontur: 1.5, n: 8 });
    m.rechteck(tx - tw / 2 - 12, y - 1, tw + 24, 12, 0x9a948a, { kontur: kw * 0.8 });
    erg.tuer = [tx, y0 + 6];
  }
  if (o.balkon) { const bx = x + o.balkon * b * 0.25, bw = fw * 2.2, by = y0 + fhh * 0.9; m.rechteck(bx - bw / 2, by, bw, 12, holz, { kontur: kw * 0.8 }); for (let q = 0; q <= 6; q++) m.linie([[bx - bw / 2 + 4 + (q * (bw - 8)) / 6, by + 12], [bx - bw / 2 + 4 + (q * (bw - 8)) / 6, by + 46]], 2.4, holz); m.linie([[bx - bw / 2, by + 46], [bx + bw / 2, by + 46]], 4, holz); }
  const dh = o.dachH ?? Math.min(h * 0.5, b * 0.34), ov = b * 0.07, yr = y + h, ob = b * 0.34;
  if (o.kamin != null) {
    const kx = x + o.kamin * b * 0.28, kb = 32, kh = dh * 0.85 + 34, ky = yr - 6;
    m.rechteck(kx - kb / 2, ky, kb, kh, dunkler(wand, 0.18), { kontur: kw });
    m.rechteck(kx - kb / 2 - 5, ky + kh - 2, kb + 10, 12, dunkler(wand, 0.4), { kontur: kw * 0.8 });
    erg.kamin = [kx, ky + kh + 10];
  }
  m.teil([[x - b / 2 - ov, yr - 6], [x + b / 2 + ov, yr - 6], [x + ob, yr + dh], [x - ob, yr + dh]], dach, { kontur: kw, schatten: dh * 0.09, schraffur: dh * 0.25 });
  const rows = Math.max(3, Math.round(dh / 22)), dk = dunkler(dach, 0.4), hw = (u) => b / 2 + ov - (b / 2 + ov - ob) * u;
  for (let i = 1; i < rows; i++) { const u = i / rows, yy = yr - 6 + (dh + 6) * u; m.linie([[x - hw(u), yy], [x + hw(u), yy]], 1.8, dk); }
  for (let i = 0; i < rows; i++) {
    const ua = i / rows, ub = (i + 1) / rows, nn = Math.max(5, Math.round(hw(ua) / 14));
    for (let j = 1; j < nn; j++) { const q = ((j + (i % 2) * 0.5) / nn) * 2 - 1; if (Math.abs(q) < 0.96) m.linie([[x + q * hw(ua), yr - 6 + (dh + 6) * ua], [x + q * hw(ub), yr - 6 + (dh + 6) * ub]], 1.3, dk); }
  }
  for (let i = 0; i < 7; i++) { const u = 0.1 + rz() * 0.8, yy = yr - 6 + (dh + 6) * u, px = x + (rz() - 0.5) * 2 * hw(u) * 0.9; m.rechteck(px - 9, yy, 18, (dh / rows) * 0.9, i % 2 ? heller(dach, 0.14) : dunkler(dach, 0.2), { kontur: 0 }); }
  m.rechteck(x - ob - 8, yr + dh - 5, 2 * ob + 16, 13, dunkler(dach, 0.25), { kontur: kw });
  m.linie([[x - b / 2 - ov, yr - 6], [x + b / 2 + ov, yr - 6]], 5, dunkler(dach, 0.55));
  if (o.vordach) { const vc = o.vordach, vx = o.vordachX ?? x, vb = o.vordachB ?? b * 0.6, vy = y0 + wh * 0.58; for (let i = 0; i < 8; i++) m.teil([[vx - vb / 2 + (i * vb) / 8, vy + 26], [vx - vb / 2 + ((i + 1) * vb) / 8, vy + 26], [vx - vb / 2 + ((i + 1) * vb) / 8 + 4, vy + 64], [vx - vb / 2 + (i * vb) / 8 + 4, vy + 64]], i % 2 ? vc : 0xf6efe0, { kontur: kw * 0.7 }); }
  erg.dach = [x, yr + dh];
  return erg;
}

/** Gestreiftes Zirkuszelt. (x, y) = Mitte Bodenkante, b = Breite, h = Gesamthöhe. c1/c2 = Streifenfarben. o: bahnen, phase, fahne (Farbe), kontur */
export function zelt(m, x, y, b, h, c1, c2, o = {}) {
  const kw = o.kontur ?? m.kontur, wh = h * 0.4, n = o.bahnen ?? 8, topY = y + wh, bw = b / n, alt = m.wFn;
  const dach = h - wh, ex = b * 0.56;
  m.teil([[x - b / 2, y + 14], [x + b / 2, y + 14], [x + b / 2, topY], [x - b / 2, topY]], c1, { kontur: kw });
  m.wiege((px, py) => { const k = Math.max(0, (y + wh * 0.5 - py) / (wh * 0.5)); return k > 0 ? [3.2 * k, 0, px * 0.03 + (o.phase ?? 0), 1.6] : null; });
  for (let i = 0; i < n; i++) {
    const xa = x - b / 2 + i * bw, c = i % 2 ? c2 : c1;
    m.flach([[xa, y + 14], [xa + bw, y + 14], [xa + bw, topY], [xa, topY]], c);
    m.flach(ellipse(xa + bw / 2, y + 14, bw / 2, 16, 0, 12), c);
    const arc = []; for (let q = 0; q <= 8; q++) { const a = Math.PI + (q / 8) * Math.PI; arc.push([xa + bw / 2 + Math.cos(a) * (bw / 2), y + 14 + Math.sin(a) * 16]); }
    m.linie(arc, kw * 0.9, 0x1b1418);
  }
  m.flach(R(x - b / 2, y + wh * 0.55, x - b / 2 + 8, topY), dunkler(c1, 0.4), { alpha: 0.2 });
  m.flach(R(x + b * 0.2, y + 14, x + b / 2, topY), 0x1c1830, { alpha: 0.13 });
  m.wiege(alt);
  const kegel = [[x - ex, topY - 6], [x - ex * 0.55, topY + dach * 0.38], [x - ex * 0.16, topY + dach * 0.8], [x, y + h], [x + ex * 0.16, topY + dach * 0.8], [x + ex * 0.55, topY + dach * 0.38], [x + ex, topY - 6]];
  m.teil(kegel, c1, { kontur: kw, schatten: b * 0.03, schraffur: false });
  for (let i = 0; i < n; i++) {
    const xa = x - ex + (i * 2 * ex) / n, xb = x - ex + ((i + 1) * 2 * ex) / n, c = i % 2 ? c2 : c1;
    m.flach([[xa, topY - 6], [xb, topY - 6], [x, y + h]], c);
    m.linie([[xa, topY - 6], [x, y + h]], 1.4, dunkler(c1, 0.45));
  }
  m.linie(kegel, kw, 0x1b1418);
  m.rechteck(x - ex - 4, topY - 12, 2 * ex + 8, 12, dunkler(c1, 0.3), { kontur: kw * 0.8 });
  m.linie([[x, y + h], [x, y + h + 56]], 5, 0x3a2e28);
  fahne(m, x + 2, y + h + 64, o.fahneB ?? 78, 40, o.fahne ?? 0xb8453c, { kontur: kw * 0.8, amp: 9, phase: o.phase ?? 0 });
  return { tuer: [x, y + 14], spitze: [x, y + h] };
}

/** Leine mit Wimpeln zwischen zwei Punkten, hängt durch, Wimpel wiegen. */
export function wimpelKette(m, x0, y0, x1, y1, n, farben, o = {}) {
  const sag = o.sag ?? Math.abs(x1 - x0) * 0.07, pt = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - 4 * sag * u * (1 - u)];
  const pl = []; for (let i = 0; i <= 24; i++) pl.push(pt(i / 24));
  m.linie(pl, o.dick ?? 3, 0x3a2e28);
  const g = o.groesse ?? 26, alt = m.wFn;
  for (let i = 0; i < n; i++) {
    const [px, py] = pt((i + 0.5) / n);
    m.wiege((xx, yy) => [5 * Math.max(0, (py - yy) / g), 0, i * 1.3 + (o.phase ?? 0), 2.3]);
    m.teil([[px - g * 0.42, py - 2], [px + g * 0.42, py - 2], [px, py - g * 1.15]], farben[i % farben.length], { kontur: 1.6 });
  }
  m.wiege(alt);
}

/** Drehendes Windrad. (x, y) = Nabe, r = Länge der Blätter. o: blaetter, v (Umdrehung rad/s), pfahl (Länge nach unten), farben, phase */
export function windrad(ort, s, x, y, r, o = {}) {
  const kw = o.kontur ?? 2.5, nb = o.blaetter ?? 6, cols = o.farben ?? [0xf2efe4, 0xd9a63c];
  if (o.pfahl) { const mp = s.maler({ kontur: kw, dunst: o.dunst }); mp.teil([[x - r * 0.05, y - o.pfahl], [x + r * 0.05, y - o.pfahl], [x + r * 0.03, y], [x - r * 0.03, y]], 0x6a5040, { schatten: r * 0.02 }); }
  const k = s.knoten(); k.position.set(x, y, 0);
  const m = s.maler({ kontur: kw, eltern: k, dunst: o.dunst });
  for (let i = 0; i < nb; i++) m.teil(drehe([[0, 0], [r * 0.2, r * 0.08], [r, r * 0.17], [r * 0.96, -r * 0.05], [r * 0.2, -r * 0.09]], (i / nb) * Math.PI * 2), cols[i % cols.length], { kontur: kw });
  m.kreis(0, 0, r * 0.11, 0x4a4036, { kontur: kw, n: 12 });
  ort.jeBild((t) => { k.rotation.z = -(o.phase ?? 0) - t * (o.v ?? 1.2); });
  return k;
}

/** Fackel mit flackernder Flamme. (x, y) = Fuß, o.h = Länge des Stiels. */
export function fackel(ort, s, x, y, o = {}) {
  const h = o.h ?? 70, m0 = s.maler({ kontur: 2.5, dunst: o.dunst });
  m0.teil([[x - 4, y], [x + 4, y], [x + 3, y + h], [x - 3, y + h]], 0x5a4030, {});
  m0.teil([[x - 11, y + h + 12], [x + 11, y + h + 12], [x + 5, y + h - 2], [x - 5, y + h - 2]], 0x3a3432, {});
  const k = s.knoten(); k.position.set(x, y + h + 10, 0);
  const mf = s.maler({ kontur: 2, eltern: k, ohneTon: true });
  const g = o.gross ?? 1;
  mf.flach(ellipse(0, 22 * g, 46 * g, 54 * g, 0, 18), 0xffc060, { alpha: 0.1 });
  mf.teil([[-12 * g, 0], [12 * g, 0], [9 * g, 20 * g], [0, 46 * g], [-9 * g, 22 * g]], 0xe8732c, { glatt: 1 });
  mf.flach([[-6 * g, 2], [6 * g, 2], [4 * g, 16 * g], [0, 30 * g], [-4 * g, 16 * g]], 0xf8cc58);
  ort.jeBild((t) => { const f = 1 + 0.16 * Math.sin(t * 13 + x) + 0.08 * Math.sin(t * 22 + x * 0.3); k.scale.set(1.05 - 0.07 * f, f, 1); k.rotation.z = 0.09 * Math.sin(t * 7 + x * 0.1); });
}

/** Pendelnde Laterne an einem Haken: (x, y) = Aufhängung. */
export function laterne(ort, s, x, y, o = {}) {
  const k = s.knoten(); k.position.set(x, y, 0);
  const m = s.maler({ kontur: 2.5, eltern: k });
  const L = o.laenge ?? 24;
  m.linie([[0, 0], [0, -L]], 2.5, 0x3a2e28); m.rechteck(-14, -L - 10, 28, 9, 0x3a3432, {});
  m.teil([[-12, -L - 10], [12, -L - 10], [15, -L - 56], [-15, -L - 56]], o.licht ?? 0xf8dc86, {}); m.rechteck(-16, -L - 64, 32, 8, 0x3a3432, {});
  m.linie([[0, -L - 12], [0, -L - 54]], 2, 0x8a6a3a);
  const mg = s.maler({ kontur: 0, eltern: k, ohneTon: true }); mg.flach(ellipse(0, -L - 34, 52, 52, 0, 18), o.licht ?? 0xf8dc86, { alpha: 0.1 });
  ort.jeBild((t) => { k.rotation.z = Math.sin(t * (o.v ?? 1.3) + (o.phase ?? 0) + x) * (o.amp ?? 0.16); });
}

/** Endlos fallende kleine Flocken (oder Körner) in EINER Schicht. o: n, v (px/s), neig (Seitwärts je px Fall), groesse, farbe, alpha, seed, sway */
export function flocken(ort, s, o = {}) {
  const r = zufall(o.seed ?? 5), n = o.n ?? 90, P = o.periode ?? 1100, neig = o.neig ?? -0.18, m = s.maler({ kontur: 0, ohneTon: true });
  const kop = Math.ceil(ort.hoehe / P) + 2, g0 = o.groesse ?? 5;
  for (let i = 0; i < n; i++) {
    const x = ort.x0 - 400 + r() * (ort.breite + 800), y = r() * P, g = g0 * (0.6 + 0.8 * r());
    for (let k = 0; k < kop; k++) m.flach(ellipse(x - neig * k * P, ort.y0 + y + k * P, g, g * (o.flach ?? 1), 0, o.ecken ?? 7), o.farbe ?? 0xffffff, { alpha: o.alpha ?? 0.9 });
  }
  const v = o.v ?? 120, sw = o.sway ?? 22;
  ort.jeBild((t) => { const d = mod(t * v, P); m.mesh.position.set(neig * d + Math.sin(t * 0.8 + (o.seed ?? 5)) * sw, -d, 0); });
  return m;
}

/** Tanne mit Schnee. (x, y) = Fuß. o: gruen, schnee (Farbe|null), stufen, kontur, seed */
export function tanne(m, x, y, h, o = {}) {
  const kw = o.kontur ?? m.kontur, gr = o.gruen ?? 0x2f5a46, sn = o.schnee === undefined ? 0xf4f8fb : o.schnee, w = h * 0.3, st = o.stufen ?? 5, alt = m.wFn;
  m.rechteck(x - h * 0.03, y, h * 0.06, h * 0.2, 0x5a4030, { kontur: kw });
  m.wiege(wind(y + h * 0.25, h * 0.75, h * 0.014, { phase: x * 0.01, pot: 1.3, freq: 0.9 }));
  for (let i = 0; i < st; i++) {
    const u = i / st, yb = y + h * 0.13 + u * h * 0.68, wd = w * (1 - u * 0.78), ht = h * 0.3, c = i % 2 ? gr : dunkler(gr, 0.1);
    m.teil([[x - wd, yb], [x - wd * 0.5, yb + ht * 0.1], [x - wd * 0.1, yb - ht * 0.03], [x + wd * 0.35, yb + ht * 0.1], [x + wd, yb], [x, yb + ht]], c, { kontur: kw, schatten: wd * 0.12, schraffur: false });
    if (sn) m.flach([[x - wd * 0.7, yb + ht * 0.3], [x - wd * 0.3, yb + ht * 0.22], [x, yb + ht * 0.34], [x + wd * 0.32, yb + ht * 0.22], [x + wd * 0.7, yb + ht * 0.3], [x, yb + ht * 0.96]], sn);
  }
  m.wiege(alt);
}

/** Schaf, das langsam hin und her geht und grast. (x, y) = Fuß, g = Körperlänge. o: weg, phase, wolle, kopf */
export function schaf(ort, s, x, y, g, o = {}) {
  const k = s.knoten(), kopf = s.knoten(k), kw = o.kontur ?? 2, mb = { kontur: kw, eltern: k, dunst: o.dunst };
  const bein = [-0.28, -0.14, 0.2, 0.34].map((dx) => { const n = s.knoten(k); n.position.set(g * dx, g * 0.34, 0); const mm = s.maler({ ...mb, eltern: n }); mm.teil([[-g * 0.035, 0], [g * 0.035, 0], [g * 0.03, -g * 0.34], [-g * 0.03, -g * 0.34]], 0x3a3230, {}); return n; });
  const m = s.maler(mb), wol = o.wolle ?? 0xf6f2e6;
  klumpen(m, [[0, g * 0.52, g * 0.5, g * 0.3], [-g * 0.28, g * 0.58, g * 0.26, g * 0.26], [g * 0.24, g * 0.6, g * 0.28, g * 0.27], [0, g * 0.7, g * 0.3, g * 0.2]], wol, { schatten: 3, kontur: kw, n: 16 });
  kopf.position.set(g * 0.5, g * 0.58, 0);
  const mk = s.maler({ ...mb, eltern: kopf });
  mk.teil([[0, 0], [g * 0.3, -g * 0.02], [g * 0.32, -g * 0.12], [g * 0.04, -g * 0.17], [-g * 0.04, -g * 0.07]], o.kopf ?? 0x3e3532, { glatt: 1 });
  mk.teil([[-g * 0.02, g * 0.0], [-g * 0.12, g * 0.04], [-g * 0.04, -g * 0.05]], 0x3e3532, {});
  mk.flach(ellipse(g * 0.17, -g * 0.03, 2.2, 2.2, 0, 6), 0xf6f2e6);
  const w = o.weg ?? 140, ph = o.phase ?? 0;
  ort.jeBild((t) => {
    const u = Math.sin(t * 0.13 + ph), dir = Math.cos(t * 0.13 + ph) >= 0 ? 1 : -1, geht = Math.abs(Math.cos(t * 0.13 + ph)) > 0.25;
    k.position.set(x + u * w, y + (geht ? Math.abs(Math.sin(t * 5 + ph)) * 2 : 0), 0); k.scale.x = dir;
    kopf.rotation.z = geht ? 0.08 * Math.sin(t * 5 + ph) : -0.55 - 0.18 * Math.sin(t * 2.4 + ph);
    bein.forEach((n, i) => { n.rotation.z = geht ? 0.4 * Math.sin(t * 5 + ph + (i % 2) * Math.PI + i * 0.5) : 0; });
  });
  return k;
}

/** Huhn: pickt, läuft ein Stück. (x, y) = Fuß, g = Höhe. o: weg, phase, farbe, flieht (t0: ab da flattert es nach links weg) */
export function huhn(ort, s, x, y, g, o = {}) {
  const k = s.knoten(), kw = o.kontur ?? 2, mb = { kontur: kw, eltern: k, dunst: o.dunst }, f = o.farbe ?? 0xf4efe2;
  const kop = s.knoten(k); kop.position.set(g * 0.38, g * 0.66, 0);
  const mm = s.maler(mb);
  mm.linie([[-g * 0.04, g * 0.3], [-g * 0.04, 0]], 2, 0xd89a3c); mm.linie([[g * 0.08, g * 0.3], [g * 0.08, 0]], 2, 0xd89a3c);
  mm.teil([[-g * 0.4, g * 0.52], [-g * 0.3, g * 0.78], [-g * 0.1, g * 0.62], [g * 0.2, g * 0.74], [g * 0.36, g * 0.5], [g * 0.15, g * 0.32], [-g * 0.18, g * 0.3]], f, { glatt: 1, schatten: 2, schraffur: false });
  mm.linie([[-g * 0.12, g * 0.5], [g * 0.16, g * 0.48]], 1.5, dunkler(f, 0.3));
  const mk = s.maler({ ...mb, eltern: kop });
  mk.teil(ellipse(0, 0, g * 0.12, g * 0.1, 0, 10), f, {}); mk.teil([[g * 0.1, g * 0.02], [g * 0.22, -g * 0.01], [g * 0.1, -g * 0.04]], 0xe8a23a, { kontur: kw * 0.7 });
  mk.teil([[-g * 0.04, g * 0.08], [0, g * 0.17], [g * 0.04, g * 0.08]], 0xc8453c, { kontur: kw * 0.7 }); mk.flach(ellipse(g * 0.05, g * 0.02, 1.8, 1.8, 0, 6), 0x15121a);
  const w = o.weg ?? 70, ph = o.phase ?? 0;
  ort.jeBild((t) => {
    const u = Math.sin(t * 0.3 + ph), dir = Math.cos(t * 0.3 + ph) >= 0 ? 1 : -1, pick = Math.max(0, Math.sin(t * 3.1 + ph * 2));
    let px = x + u * w, py = y; k.scale.x = dir; k.rotation.z = 0;
    if (o.flieht != null && t > o.flieht) { const q = Math.min(1, (t - o.flieht) / 1.6); px = x - q * 520; py = y + Math.sin(Math.PI * Math.min(1, q * 1.4)) * 80 + q * 40; k.scale.x = -1; k.rotation.z = 0.5 * Math.sin(t * 24) * (1 - q * 0.5); }
    k.position.set(px, py, 0); kop.rotation.z = -pick * 1.05;
  });
}

/** Kleine Leute mit Rolle: [{ x, y, h, tun, weg, hemd, hose, haar, hut, werkzeug, phase }] (bau_ort.maennchen) */
export function leute(ort, s, liste, o = {}) {
  return liste.map((q, i) => maennchen(ort, s, q.x, q.y, q.h ?? 90, { kontur: 1.8, dunst: o.dunst, phase: i * 1.7, tempo: 0.9, ...q }));
}

/** Staubwolken/Körner, die flach über den Boden wehen (eine Schicht, wenige Meshes) – wie bau_ort.staub, aber mit Farbe/Richtung. */
export function wehen(ort, s, o = {}) {
  const r = zufall(o.seed ?? 31), n = o.n ?? 6, f = o.farbe ?? 0xe6d6b4, lauf = ort.breite + 400, dir = o.richtung ?? 1;
  for (let i = 0; i < n; i++) {
    const m = s.maler({ kontur: 0, ohneTon: o.ohneTon });
    klumpen(m, [[0, 0, 40, 12], [30, 5, 22, 10], [-28, 4, 20, 9]], f, { schatten: 0, kontur: 0, n: 12 });
    const x0 = r() * lauf, y = (o.y ?? ort.boden) + (r() - 0.5) * (o.streu ?? 120), v = (o.v ?? 70) * (0.6 + 0.8 * r()) * dir, ph = r() * 6.28, g = 0.7 + r() * 0.9;
    ort.jeBild((t) => { m.mesh.position.set(ort.x0 - 200 + mod(x0 + v * t, lauf), y + Math.sin(t * 1.1 + ph) * 8, 0); m.mesh.scale.set(g * (0.8 + 0.2 * Math.sin(t * 0.9 + ph)), g * (0.8 + 0.2 * Math.cos(t * 1.4 + ph)), 1); });
  }
}

/** Zeichnet eine Reihe Steine/Pflaster als Flecken auf den Boden (uneben). */
export function pflaster(m, x0, x1, yA, yB, hex, seed = 3, n = 60) {
  const r = zufall(seed);
  for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = yA + r() * (yB - yA), w = 16 + r() * 40; m.teil(ellipse(x, y, w, w * 0.34, 0, 10), mische(hex, r() > 0.5 ? 0xffffff : 0x1c1830, 0.1 + r() * 0.1), { kontur: 1.8 }); }
}

/** Kontaktschatten unter einem Ding. */
export function kontakt(m, cx, cy, rx, ry = rx * 0.12, hex = 0x2a2030, alpha = 0.3) { m.flach(ellipse(cx, cy, rx, ry, 0, 20), hex, { alpha }); }

/** Möwen/Tauben-Farben für bau_ort.voegel */
export const TAUBE = { farbe: 0xe9e7ee, spitze: 0x8a8896, schnabel: 0xd8a85a };
