// o3_helfer.js – gemeinsame Bausteine für die Orte von Agent o3 (wasserstadt, justizinsel, fraueninsel, gefaengnis, marineford,
// Ergänzungen in geisterschiff/archipel). Alles im Muster von bau_ort.js (Ort → Schicht → Maler), alles nur aus t.
//   laufband    – seitlich endlos laufende Wiederholung (Nebel, Rauchbänder, Wellenfetzen)
//   nebel       – ziehende Nebel-/Dunstbänke (Alpha-Ellipsen)
//   laterne / fackel / suchlicht – Lichtquellen mit Flackern bzw. Drehen
//   wasserfall  – fließende Streifen (kein Ein-/Ausblenden: Streifen werden an den Kanten geschnitten)
//   blasen      – Seifenblasen (steigen, wachsen, schaukeln)
//   fledermaeuse, glanzpunkte (Bajonett-Blinken), asche (fallende Aschepartikel)
//   stadthaus   – Haus mit Putz, Läden, Tür, Giebeldach (Mittelmeer-Stil)
//   kran        – Hafenkran, dessen Ausleger schwenkt
//   waescheleine, boot, schiffSilhouette
import { klumpen, dunkler, heller, mische, R, zufall, klemme, blattForm, fahne, stein } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

const mod = (a, n) => ((a % n) + n) % n;
export { mod };

/** Wiederholung mit Periode P, die mit v px/s seitlich läuft. malen(m, xOff) malt EINE Periode ab xOff. */
export function laufband(ort, s, P, v, malen, o = {}) {
  const m = s.maler({ kontur: o.kontur ?? 0, dunst: o.dunst, ohneTon: o.ohneTon });
  const n = Math.ceil((ort.breite + 700) / P) + 2;
  for (let k = 0; k < n; k++) malen(m, ort.x0 - 350 - P + k * P);
  ort.jeBild((t) => { m.mesh.position.x = mod(v * t, P); });
  return m;
}

/** Nebel-/Dunstbank: weiche Alpha-Ellipsen auf Höhe y, zieht mit v px/s. */
export function nebel(ort, s, y, h, farbe, alpha, v, seed = 1, o = {}) {
  const r = zufall(seed), P = o.P ?? 1200, bl = [];
  for (let i = 0; i < (o.n ?? 5); i++) bl.push([r() * P, (r() - 0.5) * h * 0.45, 170 + r() * 260, h * (0.34 + 0.4 * r())]);
  return laufband(ort, s, P, v, (m, off) => {
    for (const [x, yy, rx, ry] of bl) for (const [f, a] of [[1, 0.5], [0.72, 0.5], [0.46, 0.6]]) m.flach(ellipse(off + x, y + yy, rx * f, ry * f, 0, 22), farbe, { alpha: alpha * a });
  }, { ohneTon: o.ohneTon, dunst: o.dunst });
}

/** Straßenlaterne (Eisen) mit Glas; an = Licht an (Glühen flackert leicht, ohne Überstrahlen). */
export function laterne(ort, s, x, y, h, o = {}) {
  const eisen = o.eisen ?? 0x34323c, m = s.maler({ kontur: o.kontur ?? 3 }), an = o.an ?? false;
  m.teil([[x - 14, y], [x + 14, y], [x + 9, y + 26], [x - 9, y + 26]], eisen, { glatt: 1, schatten: 3 });
  m.teil([[x - 5, y + 24], [x + 5, y + 24], [x + 3, y + h], [x - 3, y + h]], eisen, { schatten: 2 });
  const arm = o.arm ?? 0;
  if (arm) m.linie([[x, y + h - 12], [x + arm * 0.5, y + h + 18], [x + arm, y + h - 4]], 7, eisen);
  const lx = x + arm, ly = y + h;
  m.teil([[lx - 17, ly - 4], [lx + 17, ly - 4], [lx + 22, ly + 38], [lx - 22, ly + 38]], eisen, { kontur: 3 });
  m.teil([[lx - 14, ly], [lx + 14, ly], [lx + 17, ly + 34], [lx - 17, ly + 34]], an ? 0xffe28a : 0xdde8ea, { kontur: 2 });
  m.teil([[lx - 26, ly + 36], [lx + 26, ly + 36], [lx + 3, ly + 62], [lx - 3, ly + 62]], eisen, { kontur: 3 });
  if (an) {
    const g = s.maler({ kontur: 0, ohneTon: true });
    g.flach(ellipse(0, 0, 130, 130, 0, 26), 0xffd878, { alpha: 0.10 }); g.flach(ellipse(0, 0, 80, 80, 0, 24), 0xffd878, { alpha: 0.13 }); g.flach(ellipse(0, 0, 38, 38, 0, 18), 0xffe9a8, { alpha: 0.2 });
    const ph = (x * 0.013) % 6.28;
    ort.jeBild((t) => { const k = 1 + 0.06 * Math.sin(t * 7 + ph) + 0.03 * Math.sin(t * 17 + ph * 2); g.mesh.position.set(lx, ly + 19, 0); g.mesh.scale.set(k, k, 1); });
  }
}

/** Fackel an einem Stab: Flamme flackert (zwei Lagen), Funken steigen. */
export function fackel(ort, s, x, y, h, o = {}) {
  const m = s.maler({ kontur: o.kontur ?? 3 }), holz = o.holz ?? 0x6a4a34;
  m.teil([[x - 6, y], [x + 6, y], [x + 5, y + h], [x - 5, y + h]], holz, { schatten: 2 });
  m.teil([[x - 13, y + h - 6], [x + 13, y + h - 6], [x + 9, y + h + 22], [x - 9, y + h + 22]], 0x3a3a42, { kontur: 3 });
  const f = s.maler({ kontur: 0, ohneTon: true }), g = o.gr ?? 1, ph = (x * 0.021) % 6.28;
  f.flach([[-17, 0], [-10, 30], [-6, 56], [0, 84], [6, 54], [11, 30], [17, 0], [0, -10]], 0xe9741f);
  f.flach([[-11, 0], [-5, 24], [0, 56], [6, 24], [11, 0], [0, -6]], 0xffb838);
  f.flach([[-5, 0], [0, 28], [5, 0]], 0xfff0b0);
  const gl = s.maler({ kontur: 0, ohneTon: true }); gl.flach(ellipse(0, 36, 74, 74, 0, 20), 0xff9a38, { alpha: 0.09 }); gl.flach(ellipse(0, 36, 40, 44, 0, 18), 0xffb050, { alpha: 0.11 });
  ort.jeBild((t) => {
    const a = 1 + 0.12 * Math.sin(t * 11 + ph) + 0.08 * Math.sin(t * 23 + ph * 3), c = 1 + 0.1 * Math.sin(t * 9 + ph * 2);
    f.mesh.position.set(x, y + h + 18, 0); f.mesh.scale.set(g * (2 - a), g * a, 1); f.mesh.rotation.z = 0.12 * Math.sin(t * 6 + ph);
    gl.mesh.position.set(x, y + h + 18, 0); gl.mesh.scale.set(g * c, g * c, 1);
  });
}

/** Suchlicht: Gehäuse auf Mast, Lichtkegel schwenkt hin und her (halbtransparent). */
export function suchlicht(ort, s, x, y, h, o = {}) {
  const m = s.maler({ kontur: 3 }), eisen = o.eisen ?? 0x3b3d46;
  m.teil([[x - 22, y], [x + 22, y], [x + 12, y + h], [x - 12, y + h]], eisen, { schatten: 4 });
  m.teil([[x - 34, y + h], [x + 34, y + h], [x + 30, y + h + 40], [x - 30, y + h + 40]], eisen, { kontur: 3 });
  m.kreis(x + 10, y + h + 20, 20, 0xfff4c4, { kontur: 2.5, n: 16 });
  const k = s.maler({ kontur: 0, ohneTon: true }), L = o.laenge ?? 1500, w = o.breite ?? 150;
  k.flach([[0, 0], [L, -w], [L, w]], o.farbe ?? 0xfff2b8, { alpha: 0.14 }); k.flach([[0, 0], [L, -w * 0.45], [L, w * 0.45]], o.farbe ?? 0xfff2b8, { alpha: 0.12 });
  const a0 = o.winkel ?? -0.5, am = o.schwenk ?? 0.35, f = o.tempo ?? 0.5, ph = o.phase ?? 0;
  ort.jeBild((t) => { k.mesh.position.set(x + 10, y + h + 20, 0); k.mesh.rotation.z = a0 + am * Math.sin(t * f + ph); });
}

/** Wasserfall zwischen x0 und x1, von yTop nach yBot (yBot < yTop): fließende helle Streifen, Gischt unten. */
export function wasserfall(ort, s, x0, x1, yTop, yBot, o = {}) {
  const r = zufall(o.seed ?? 5), n = o.n ?? Math.round((x1 - x0) / 22), H = yTop - yBot, hell = o.farbe ?? 0xf2fbff, dk = o.dunkel ?? 0x9cc8e0;
  const m0 = s.maler({ kontur: o.kontur ?? 3, dunst: o.dunst });
  m0.teil([[x0, yBot], [x1, yBot], [x1 + 4, yTop], [x0 - 4, yTop]], o.grund ?? 0xcfe8f4, { kontur: o.kontur ?? 3 });
  const st = [];
  for (let i = 0; i < n; i++) {
    const m = s.maler({ kontur: 0, dunst: o.dunst }), L = H * (0.18 + 0.3 * r()), w = 5 + r() * 9, xx = x0 + 6 + r() * (x1 - x0 - 12);
    m.flach(R(-w / 2, 0, w / 2, L), i % 3 ? hell : dk);
    st.push({ m, L, xx, v: (o.v ?? 380) * (0.7 + 0.6 * r()), ph: r() });
  }
  const gi = s.maler({ kontur: 0, dunst: o.dunst }), bl = [];
  for (let i = 0; i < 7; i++) { const g = s.maler({ kontur: 2.5, dunst: o.dunst }); klumpen(g, [[0, 0, 40, 26], [30, 6, 28, 20], [-30, 4, 26, 18]], 0xf4fafc, { schatten: 3, schraffur: false, schattenFarbe: 0xb8d6e6, n: 14 }); bl.push(g); }
  ort.jeBild((t) => {
    for (const q of st) {
      const u = mod(t * q.v / (H + q.L) + q.ph, 1), head = yTop - u * (H + q.L), tail = head + q.L;
      const a = Math.max(head, yBot), c = Math.min(tail, yTop);
      q.m.mesh.visible = c > a + 1;
      q.m.mesh.position.set(q.xx, a, 0); q.m.mesh.scale.y = Math.max(0.001, (c - a) / q.L);
    }
    bl.forEach((g, i) => {
      const u = mod(t * 0.45 + i / bl.length, 1), k = 0.5 + 0.8 * Math.sin(Math.PI * u) ** 0.8;
      g.mesh.position.set(x0 + (i + 0.5) * (x1 - x0) / bl.length + 14 * Math.sin(t + i), yBot + 8 + 26 * u, 0); g.mesh.scale.set(k * (x1 - x0) / bl.length / 62, k * 0.9, 1);
    });
  });
}

/** Seifenblasen: wachsen am Boden, steigen mit Schaukeln, zerplatzen nicht (klein beginnen/enden). o: n, bereich [x0,y0,x1,y1], v, g, seed, farben */
export function blasen(ort, s, o = {}) {
  const r = zufall(o.seed ?? 3), n = o.n ?? 16, [ax, ay, bx, by] = o.bereich ?? [ort.x0, ort.boden, ort.x1, ort.boden + 1500];
  const fb = o.farben ?? [0xd8f0ff, 0xffd8f0, 0xe4ffd8, 0xfff0c0];
  for (let i = 0; i < n; i++) {
    const m = s.maler({ kontur: 0, ohneTon: true }), g = (o.g ?? 60) * (0.55 + 0.9 * r()), f = fb[i % fb.length];
    m.flach(ellipse(0, 0, g, g, 0, 24), f, { alpha: 0.13 });
    const ring = []; for (let k = 0; k <= 28; k++) ring.push([Math.cos(k / 28 * 6.283) * g * 0.96, Math.sin(k / 28 * 6.283) * g * 0.96]);
    m.linie(ring, Math.max(2.4, g * 0.06), mische(f, 0xffffff, 0.5), { alpha: 0.6 });
    m.linie([[-g * 0.62, g * 0.34], [-g * 0.5, g * 0.58], [-g * 0.26, g * 0.74]], Math.max(2.5, g * 0.075), 0xffffff, { alpha: 0.85 });
    m.linie([[g * 0.5, -g * 0.48], [g * 0.36, -g * 0.64]], Math.max(2, g * 0.05), 0xffffff, { alpha: 0.45 });
    const x0 = r() * (bx - ax), v = (o.v ?? 0.05) * (0.7 + 0.6 * r()), ph = r() * 6.28, ph2 = r();
    ort.jeBild((t) => {
      const u = mod(t * v + ph2, 1), k = Math.min(1, u * 8) * Math.min(1, (1 - u) * 10) ** 0.5;
      m.mesh.position.set(ax + mod(x0 + 40 * Math.sin(u * 9 + ph) + u * 60, bx - ax), ay + u * (by - ay), 0);
      m.mesh.scale.set(k * (1 + 0.05 * Math.sin(t * 3 + ph)), k * (1 - 0.05 * Math.sin(t * 3 + ph)), 1);
    });
  }
}

/** Fledermäuse (dunkel) flattern quer durchs Bild. */
export function fledermaeuse(ort, s, o = {}) {
  const r = zufall(o.seed ?? 17), n = o.n ?? 6, lauf = ort.breite + 700;
  for (let i = 0; i < n; i++) {
    const g = (o.groesse ?? 42) * (0.7 + 0.7 * r()), x0 = r() * lauf, y = (o.y0 ?? 1000) + r() * ((o.y1 ?? 1700) - (o.y0 ?? 1000)), v = (o.v ?? 120) * (0.7 + 0.6 * r()) * (i % 2 ? 1 : -1), ph = r() * 6.28, fq = 9 + r() * 4;
    const k = s.knoten(), fl = [], f = o.farbe ?? 0x1e1a2c;
    for (const sx of [-1, 1]) {
      const m = s.maler({ eltern: k, kontur: 0 });
      m.flach([[0, 0], [sx * g * 0.5, g * 0.34], [sx * g * 0.9, g * 0.2], [sx * g * 0.74, -g * 0.02], [sx * g * 0.62, -g * 0.22], [sx * g * 0.38, -g * 0.08], [sx * g * 0.18, -g * 0.2]], f);
      fl.push(m.mesh);
    }
    const mk = s.maler({ eltern: k, kontur: 0 });
    mk.flach(ellipse(0, 0, g * 0.14, g * 0.2, 0, 10), f); mk.flach([[-g * 0.1, g * 0.1], [-g * 0.06, g * 0.3], [-g * 0.01, g * 0.14]], f); mk.flach([[g * 0.1, g * 0.1], [g * 0.06, g * 0.3], [g * 0.01, g * 0.14]], f);
    ort.jeBild((t) => {
      k.position.set(ort.x0 - 350 + mod(x0 + v * t, lauf), y + Math.sin(t * 1.3 + ph) * g * 1.8 + Math.sin(t * 4 + ph) * g * 0.3, 0);
      const a = Math.sin(t * fq + ph); fl[0].rotation.z = -a * 0.7; fl[1].rotation.z = a * 0.7; k.rotation.z = Math.cos(t * 1.3 + ph) * 0.12;
    });
  }
}

/** Blinkende Lichtpunkte (Bajonette, Glitzer): n Sterne, die je nach Zeit auf- und abschwellen. bereich [x0,y0,x1,y1] */
export function glanzpunkte(ort, s, o = {}) {
  const r = zufall(o.seed ?? 9), n = o.n ?? 40, [ax, ay, bx, by] = o.bereich ?? [ort.x0, 500, ort.x1, 900], f = o.farbe ?? 0xfffbe8;
  for (let i = 0; i < n; i++) {
    const m = s.maler({ kontur: 0, ohneTon: true }), g = (o.groesse ?? 14) * (0.6 + 0.8 * r());
    m.flach([[0, g * 1.9], [g * 0.22, g * 0.22], [g * 1.9, 0], [g * 0.22, -g * 0.22], [0, -g * 1.9], [-g * 0.22, -g * 0.22], [-g * 1.9, 0], [-g * 0.22, g * 0.22]], f);
    const x = ax + r() * (bx - ax), y = ay + r() * (by - ay), ph = r() * 6.28, fq = 1.2 + r() * 2.4;
    ort.jeBild((t) => { const k = Math.max(0, Math.sin(t * fq + ph)) ** 3; m.mesh.position.set(x, y, 0); m.mesh.scale.set(k, k, 1); m.mesh.rotation.z = 0.2 * Math.sin(t + ph); });
  }
}

/** Fallende Asche/Funken: graue (oder glühende) Flocken sinken langsam und treiben. */
export function asche(ort, s, o = {}) {
  const r = zufall(o.seed ?? 23), n = o.n ?? 20, [ax, ay, bx, by] = o.bereich ?? [ort.x0, ort.boden - 200, ort.x1, 1900];
  const farben = o.farben ?? [0x4a4a52, 0x6a6a74, 0xe8742c];
  for (let i = 0; i < n; i++) {
    const g = (o.groesse ?? 9) * (0.6 + 0.9 * r()), m = s.maler({ kontur: 0, ohneTon: o.leuchten && i % 3 === 2 });
    m.flach(blattForm(-g, 0, g * 2, g * 0.7, 0, 4), farben[i % farben.length]);
    const x0 = r() * (bx - ax), y0 = r() * (by - ay), v = (o.v ?? 24) * (0.5 + r()), fall = (o.fall ?? 70) * (0.5 + r()), ph = r() * 6.28;
    ort.jeBild((t) => {
      m.mesh.position.set(ax + mod(x0 + v * t + Math.sin(t * 0.8 + ph) * 50, bx - ax), ay + mod(y0 - fall * t, by - ay), 0);
      m.mesh.rotation.z = t * (1 + (i % 3) * 0.5) + ph; m.mesh.scale.y = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + ph));
    });
  }
}

/**
 * Stadthaus (Mittelmeer-Stil, Vorderansicht): Sockel, Putzwand mit Schatten, Fenster mit Läden und Rahmen, Tür, Giebeldach mit Ziegeln, Kamin.
 * (x, y) = Mitte der Bodenkante. o: wand, dach, laden, holz, stock, nacht (Fenster leuchten warm, je nach Hausnummer), kontur, tuer (−1…1 | null), balkon, vorhang
 */
export function stadthaus(m, x, y, b, h, o = {}) {
  const kw = o.kontur ?? m.kontur, wand = o.wand ?? 0xe0d0aa, dach = o.dach ?? 0xb5573a, holz = o.holz ?? 0x6b4a34, laden = o.laden ?? 0x4f7a8a;
  const stock = o.stock ?? Math.max(1, Math.round(h / 170)), nacht = !!o.nacht, r = zufall(o.seed ?? Math.round(x * 0.31 + b));
  const sh = h * 0.07, hw = h - sh, dh = o.dachH ?? b * 0.42;
  m.rechteck(x - b / 2 - 5, y, b + 10, sh, 0x8d887c, { kontur: kw });
  m.rechteck(x - b / 2, y + sh, b, hw, wand, { kontur: kw, schatten: b * 0.045, gleich: true });
  m.flach(R(x + b * 0.34, y + sh, x + b / 2, y + h), dunkler(wand, 0.2), { art: 2 });
  m.flach(R(x - b / 2, y + h - hw * 0.07, x + b / 2, y + h), dunkler(wand, 0.28));
  for (let i = 0; i < Math.round(hw / 46); i++) { const yy = y + sh + 14 + i * 46 + r() * 10, xx = x - b / 2 + r() * b * 0.8; m.linie([[xx, yy], [xx + 22 + r() * 40, yy + 1]], kw * 0.35, dunkler(wand, 0.22)); }     // Putz-Risse/Fugen
  const sh1 = (hw - sh) / stock, nF = Math.max(1, Math.round(b / 120)), fw = Math.min(b * 0.17, 54), fh = Math.min(sh1 * 0.5, 84), erg = { dach: [x, y + h + dh] };
  const tx = o.tuer === null ? null : x + (o.tuer ?? 0) * b * 0.3;
  for (let st = 0; st < stock; st++) for (let i = 0; i < nF; i++) {
    const fx = x - b / 2 + ((i + 0.5) * b) / nF, fy = y + sh + (st === 0 && tx !== null ? sh1 * 0.52 : sh1 * 0.28) + st * sh1;
    if (st === 0 && tx !== null && Math.abs(fx - tx) < fw * 1.3) continue;
    const an = nacht && r() > 0.38;
    for (const sx of [-1, 1]) m.teil([[fx + sx * fw * 0.5, fy], [fx + sx * (fw * 0.5 + fw * 0.42), fy], [fx + sx * (fw * 0.5 + fw * 0.42), fy + fh], [fx + sx * fw * 0.5, fy + fh]], laden, { kontur: kw * 0.7 });
    m.rechteck(fx - fw / 2 - 3, fy - 3, fw + 6, fh + 6, holz, { kontur: kw * 0.8 });
    m.rechteck(fx - fw / 2, fy, fw, fh, an ? 0xffd77a : (o.licht ?? 0xc8dde6), { kontur: kw * 0.4 });
    m.linie([[fx, fy], [fx, fy + fh]], kw * 0.4, holz); m.linie([[fx - fw / 2, fy + fh * 0.5], [fx + fw / 2, fy + fh * 0.5]], kw * 0.4, holz);
    m.rechteck(fx - fw / 2 - 6, fy - 8, fw + 12, 8, mische(wand, 0xffffff, 0.3), { kontur: kw * 0.6 });
  }
  if (tx !== null) {
    const tw = Math.min(b * 0.24, 70), th = Math.min(sh1 * 0.72, 130);
    m.teil([[tx - tw / 2 - 4, y + sh], [tx + tw / 2 + 4, y + sh], [tx + tw / 2 + 4, y + sh + th * 0.7], [tx + tw * 0.3, y + sh + th * 0.95], [tx, y + sh + th * 1.02], [tx - tw * 0.3, y + sh + th * 0.95], [tx - tw / 2 - 4, y + sh + th * 0.7]], 0x8d887c, { kontur: kw });
    m.teil([[tx - tw / 2, y + sh], [tx + tw / 2, y + sh], [tx + tw / 2, y + sh + th * 0.68], [tx + tw * 0.28, y + sh + th * 0.92], [tx, y + sh + th * 0.98], [tx - tw * 0.28, y + sh + th * 0.92], [tx - tw / 2, y + sh + th * 0.68]], holz, { kontur: kw * 0.7 });
    m.linie([[tx, y + sh], [tx, y + sh + th * 0.98]], kw * 0.4, dunkler(holz, 0.5)); m.kreis(tx + tw * 0.16, y + sh + th * 0.42, 3.5, 0xd9b84a, { kontur: 1.4, n: 8 });
    erg.tuer = [tx, y + sh];
  }
  if (o.balkon) { const by = y + sh + sh1 * 1.02; m.rechteck(x - b * 0.3, by, b * 0.6, 12, 0x8d887c, { kontur: kw }); for (let i = 0; i <= 6; i++) m.linie([[x - b * 0.3 + (b * 0.6 * i) / 6, by + 12], [x - b * 0.3 + (b * 0.6 * i) / 6, by + 46]], kw * 0.5, 0x2e2c34); m.linie([[x - b * 0.3, by + 46], [x + b * 0.3, by + 46]], kw * 0.8, 0x2e2c34); }
  // Giebeldach mit Ziegelreihen, Traufkante, Kamin
  const dx = b / 2 + 10, ya = y + h;
  m.teil([[x - dx, ya], [x + dx, ya], [x + b * 0.06, ya + dh], [x - b * 0.06, ya + dh]], dach, { kontur: kw, schatten: b * 0.04, gleich: true });
  for (let i = 1; i < 5; i++) { const u = i / 5, w2 = dx * (1 - u) + b * 0.06 * u; m.linie([[x - w2, ya + dh * u], [x + w2, ya + dh * u]], kw * 0.4, dunkler(dach, 0.4)); }
  m.rechteck(x - dx - 3, ya - 8, 2 * dx + 6, 13, dunkler(dach, 0.25), { kontur: kw * 0.8 });
  if (o.kamin !== false) { const kx = x + b * (0.18 + 0.2 * (r() - 0.5)); m.rechteck(kx - 11, ya + dh * 0.5, 22, dh * 0.5 + 18, 0xb8a58a, { kontur: kw * 0.8 }); m.rechteck(kx - 15, ya + dh * 0.5 + dh * 0.5 + 14, 30, 9, 0x8d887c, { kontur: kw * 0.7 }); erg.kamin = [kx, ya + dh + 24]; }
  return erg;
}

/** Hafenkran (rot, Gittermast): Ausleger schwenkt (Drehung von der Seite: Breite folgt cos), Haken hängt am Seil. (x, y) = Fuß, h = Masthöhe. */
export function kran(ort, s, x, y, h, o = {}) {
  const m = s.maler({ kontur: o.kontur ?? 3 }), rot = o.farbe ?? 0xb8452f, eisen = 0x3d3a42;
  m.teil([[x - 40, y], [x + 40, y], [x + 22, y + h], [x - 22, y + h]], rot, { schatten: 6, gleich: true });
  for (let i = 0; i < h / 70; i++) { const yy = y + 12 + i * 70, w1 = 40 - 18 * (i * 70 / h), w2 = 40 - 18 * ((i + 1) * 70 / h); m.linie([[x - w1, yy], [x + w2, yy + 70]], 4, dunkler(rot, 0.4)); m.linie([[x + w1, yy], [x - w2, yy + 70]], 4, dunkler(rot, 0.4)); }
  m.teil([[x - 54, y], [x + 54, y], [x + 44, y + 28], [x - 44, y + 28]], eisen, { kontur: 3 });
  const dr = s.knoten(), a = s.maler({ eltern: dr, kontur: o.kontur ?? 3 }), L = o.ausleger ?? h * 0.8;
  a.teil([[-L * 0.35, 0], [L, 0], [L, 26], [0, 46], [-L * 0.35, 26]], rot, { schatten: 4 });
  for (let i = 0; i < 8; i++) { const u = i / 8; a.linie([[L * (u * 1.0), 0], [L * ((i + 1) / 8), 26 - 18 * u]], 3.5, dunkler(rot, 0.4)); }
  a.rechteck(-L * 0.35, 0, 90, 46, eisen, { kontur: 3 });
  a.rechteck(-L * 0.35 - 24, 4, 34, 36, 0x59555e, { kontur: 3 });
  const hk = s.knoten(dr), mh = s.maler({ eltern: hk, kontur: 2.5 });
  mh.linie([[0, 0], [0, -(o.seil ?? h * 0.34)]], 4, 0x2a2420);
  mh.teil([[-18, -(o.seil ?? h * 0.34)], [18, -(o.seil ?? h * 0.34)], [18, -(o.seil ?? h * 0.34) - 26], [-18, -(o.seil ?? h * 0.34) - 26]], 0x8a8e96, { kontur: 2.5 });
  const kistenH = o.last !== false ? s.maler({ eltern: hk, kontur: 3 }) : null;
  if (kistenH) { const sl = o.seil ?? h * 0.34; kistenH.rechteck(-44, -sl - 94, 88, 68, 0xb48a5a, { kontur: 3 }); kistenH.linie([[-44, -sl - 94], [44, -sl - 26]], 4, 0x7a5a38); }
  const ph = o.phase ?? 0, f = o.tempo ?? 0.22;
  ort.jeBild((t) => {
    dr.position.set(x, y + h, 0);
    const w = t * f + ph; dr.scale.x = Math.cos(w) >= 0 ? Math.max(0.12, Math.cos(w)) : Math.min(-0.12, Math.cos(w));
    hk.position.set(L * 0.82, 0, 0); hk.scale.x = 1 / dr.scale.x;                 // Haken bleibt breit, auch wenn der Ausleger „wegdreht“
    hk.rotation.z = 0.05 * Math.sin(t * 1.1 + ph);
  });
  return { spitze: [x, y + h] };
}

/** Wäscheleine zwischen zwei Punkten mit Tüchern, die im Wind schlagen. o: n, amp (Wind), farben */
export function waescheleine(ort, s, x0, y0, x1, y1, o = {}) {
  const m = s.maler({ kontur: o.kontur ?? 2 }), r = zufall(o.seed ?? 4), n = o.n ?? 5, farben = o.farben ?? [0xf2efe4, 0x9bb7cf, 0xd88a7a, 0xe8d68a, 0xc9d6a4];
  const durch = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - 26 * Math.sin(Math.PI * u)];
  const pl = []; for (let i = 0; i <= 16; i++) pl.push(durch(i / 16));
  m.linie(pl, 3, 0x4a4036);
  const alt = m.wFn;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.7) / (n + 0.4), [px, py] = durch(u), w = 34 + 22 * r(), hh = 40 + 34 * r(), f = farben[i % farben.length];
    m.wiege((xx, yy) => { const k = (py - yy) / hh; return k > 0 ? [(o.amp ?? 16) * (0.3 + k), 2 * k, px * 0.02 + i, o.freq ?? 3] : null; });
    m.teil([[px - w / 2, py], [px + w / 2, py], [px + w / 2 + 3, py - hh], [px - w / 2 - 3, py - hh]], f, { kontur: 2, schatten: 3 });
  }
  m.wiege(alt);
}

/** Boot (Ruderboot/Fischerboot) schaukelt auf dem Wasser. (x, y) = Wasserlinie Mitte. */
export function boot(ort, s, x, y, w, o = {}) {
  const k = s.knoten(), m = s.maler({ eltern: k, kontur: o.kontur ?? 3.5 }), holz = o.holz ?? 0x8a5f40, h = w * 0.2;
  m.teil([[-w / 2, h], [w / 2, h], [w * 0.4, -h * 0.5], [w * 0.15, -h * 0.8], [-w * 0.15, -h * 0.8], [-w * 0.4, -h * 0.5]], holz, { glatt: 1, schatten: w * 0.02 });
  m.rechteck(-w / 2 - 4, h - 7, w + 8, 9, dunkler(holz, 0.25), { kontur: 2.5 });
  m.linie([[-w * 0.3, h - 6], [-w * 0.3, -h * 0.5]], 4, dunkler(holz, 0.4));
  if (o.segel) { m.linie([[0, h], [0, h + w * 0.75]], 5, 0x4a3a2c); m.teil([[4, h + 8], [4, h + w * 0.7], [w * 0.36, h + 10]], o.segel, { kontur: 3 }); }
  if (o.ruder) { m.linie([[w * 0.1, h], [w * 0.55, -h]], 4, 0x4a3a2c); }
  const ph = o.phase ?? x * 0.01;
  ort.jeBild((t) => { k.position.set(x + (o.drift ?? 0) * Math.sin(t * 0.3 + ph), y + Math.sin(t * 1.1 + ph) * 5 + h * 0.2, 0); k.rotation.z = 0.04 * Math.sin(t * 1.1 + ph + 1); });
  return k;
}

/** Segelschiff-Silhouette (fern, mit Dunst): (x, y) Wasserlinie, g = Länge, Flaggenstreifen, schaukelt. */
export function schiffSilhouette(ort, s, x, y, g, o = {}) {
  const k = s.knoten(), m = s.maler({ eltern: k, kontur: o.kontur ?? 2.5, dunst: o.dunst }), rumpf = o.rumpf ?? 0x5a4a44, segel = o.segel ?? 0xece6d6;
  m.teil([[-g * 0.5, 0], [g * 0.5, 0], [g * 0.58, g * 0.1], [g * 0.4, -g * 0.08], [-g * 0.4, -g * 0.08], [-g * 0.54, g * 0.12]], rumpf, { glatt: 1 });
  const mastN = o.maste ?? 2;
  for (let i = 0; i < mastN; i++) {
    const mx = (i - (mastN - 1) / 2) * g * 0.34, mh = g * (0.62 - 0.06 * i);
    m.linie([[mx, 0], [mx, mh]], Math.max(2.5, g * 0.02), 0x3a2e28);
    m.teil([[mx - g * 0.15, mh * 0.3], [mx + g * 0.15, mh * 0.3], [mx + g * 0.12, mh * 0.82], [mx - g * 0.12, mh * 0.82]], segel, { kontur: o.kontur ?? 2.5 });
    if (o.flagge) m.teil([[mx, mh], [mx + g * 0.16, mh - g * 0.03], [mx, mh - g * 0.07]], o.flagge, { kontur: 1.6 });
  }
  const ph = o.phase ?? x * 0.01;
  ort.jeBild((t) => { k.position.set(x + (o.fahrt ?? 0) * t, y + Math.sin(t * 0.9 + ph) * g * 0.012, 0); k.rotation.z = 0.025 * Math.sin(t * 0.9 + ph + 1); });
  return k;
}

/** Hintergrundleute mit Rolle: Liste von { x, y, h, tun, weg, hemd, hose, hut, werkzeug, phase }. */
export function leute(ort, s, liste, o = {}) {
  const r = zufall(o.seed ?? 8);
  const HEMD = [0xe8e2d0, 0x9bb0c4, 0xc88a6a, 0xd8cf9a, 0x8fa88a], HOSE = [0x3d4660, 0x5a4a3a, 0x40505a, 0x6a5a44];
  return liste.map((q, i) => maennchen2(ort, s, q.x, q.y, q.h ?? 120, { hemd: HEMD[i % HEMD.length], hose: HOSE[(i * 3) % HOSE.length], ...o, ...q, phase: q.phase ?? r() * 6 }));
}
import { maennchen as maennchen2 } from './bau_ort.js';
export { maennchen2 as maennchen };
export { stein, fahne };
