// fraueninsel.js – Amazon Lily (ruffyleben01, o3): tropische Insel der Kriegerinnen, rotes Schloss mit Schlangen, Palmen, Papageien. boden = 400.
// opt.zeit: tag | abend      opt.teil: strand | krater | terrasse | lichtung
//   strand   – Strand mit Palmen, Treibholz, Krabben, Wellen, Papageien; Schloss fern am Hang. Anker: strand, mitte, wasserkante, palme
//   krater   – Blick von unten in den Krater: Felswände ringsum, Kreis aus Himmel oben, Wasserfall, Lianen. Anker: krater_boden, mitte, rand, teich
//   terrasse – Terrasse vorm roten Schloss mit Schlangenstatuen, Fackeln, Kriegerinnen-Wache. Anker: terrasse, tor, thron, mitte
//   lichtung – Dschungellichtung unter freiem Himmel (Wiese, Blüten, Schmetterlinge, Lichtstrahlen). Anker: mitte, lichtung, baum
// Bewegt: Palmwedel, Wellen, Papageien, Krabben, Schmetterlinge, Fackelflackern, Schlangen (Kopf pendelt), Wasserfall, Lichtstrahlen, Wolken.
import { Ort, himmel, wolkenZug, voegel, wellen, bueschel, rauch, treiben, berge, huegel, baum, blume, dunkler, mische, R, zufall, schattenEllipse, stein } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { fackel, wasserfall, maennchen, mod } from './o3_helfer.js';

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'strand', zeit = opt.zeit ?? 'tag', abend = zeit === 'abend';
  const ort = new Ort(b, { breite: 3400, hoehe: 2700, boden: 400, ton: abend ? [0xff9a50, 0.16] : null });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, rz = zufall(71), DU = abend ? 0xf2b890 : 0xcfe8e0;
  const GRUEN = abend ? 0x3f7a58 : 0x4f9a62, GRUEND = 0x2f6a4c, ROT = 0xb83a3a, SAND = 0xe8d6a4, GOLD = 0xd9b84a;
  // ---- Himmel
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 200, X1 + 200, 500, 2800, abend ? [0xffd8a0, 0xf8b888, 0xe898a0, 0xb888b0, 0x7e78b0] : [0xe6f6f4, 0xcfecf0, 0xb4e0ee, 0x9ad2ea, 0x7fc2e4]);
  const so = abend ? [2300, 760] : [1700, 2000];
  m0.flach(ellipse(so[0], so[1], 190, 190, 0, 40), 0xffffff, { alpha: 0.16 }); m0.flach(ellipse(so[0], so[1], 84, 84, 0, 40), abend ? 0xffd070 : 0xfffbe6);
  const sw = ort.schicht(3, 0.12);
  wolkenZug(ort, sw, [{ x: -800, y: 1700, b: 460, h: 120, v: 15, seed: 2 }, { x: 200, y: 1400, b: 520, h: 130, v: 19, seed: 5 }, { x: 1100, y: 2000, b: 400, h: 100, v: 12, seed: 7 }, { x: 1900, y: 1600, b: 480, h: 120, v: 22, seed: 9 }], { farbe: abend ? 0xffd8c0 : 0xffffff, schattenFarbe: abend ? 0xd89a98 : undefined, kontur: 2.5 });
  voegel(ort, sw, { n: 5, y0: 1000, y1: 1700, groesse: 26, v: 60, kontur: 2, seed: 12 });
  // Papageien (bunt) fliegen quer
  const sp = ort.schicht(42, 0.8);
  for (let i = 0; i < 4; i++) {
    const k = sp.knoten(), f1 = [0xd83a3a, 0x2f8ad0, 0xe8c030, 0x3aa860][i], f2 = [0xf0c030, 0xe8c030, 0xd83a3a, 0xe8c030][i], g = 26 + i * 4;
    const mk = sp.maler({ eltern: k, kontur: 2.4 });
    mk.teil([[-g, 0], [g * 0.5, g * 0.3], [g * 0.9, g * 0.15], [g * 0.5, -g * 0.25]], f1, { kontur: 2.4 });
    mk.kreis(g * 0.85, g * 0.28, g * 0.3, f1, { kontur: 2.4 }); mk.teil([[g * 1.1, g * 0.3], [g * 1.5, g * 0.22], [g * 1.2, g * 0.12]], 0xf4f0e0, { kontur: 1.8 });
    const fl = []; for (let q = 0; q < 2; q++) { const mw = sp.maler({ eltern: k, kontur: 2.4 }); mw.teil([[0, 0], [-g * 0.2, g * 1.0], [g * 0.5, g * 0.8], [g * 0.7, 0]], f2, { kontur: 2.4 }); fl.push(mw.mesh); }
    const lauf = ort.breite + 600, x0 = rz() * lauf, y = 1000 + rz() * 600, v = (70 + 20 * i) * (i % 2 ? -1 : 1), ph = rz() * 6;
    ort.jeBild((t) => { k.position.set(ort.x0 - 300 + mod(x0 + v * t, lauf), y + Math.sin(t * 1.7 + ph) * 40, 0); k.scale.x = v < 0 ? -1 : 1; fl[0].rotation.z = 0.5 * Math.sin(t * 12 + ph); fl[1].rotation.z = -0.5 * Math.sin(t * 12 + ph + 1); });
  }
  // ---- ferne Berge / Dschungelhang + rotes Schloss in der Ferne
  const s1 = ort.schicht(12, 0.25), m1 = s1.maler({ kontur: 2.6, dunst: [DU, 0.4] });
  berge(m1, X0, X1, 700, 520, mische(0x6aa88a, DU, 0.2), { seed: 4, n: 3, tief: 2, kontur: 2.4 });
  const s2 = ort.schicht(16, 0.4), m2 = s2.maler({ kontur: 3, dunst: [DU, 0.22] });
  huegel(m2, (x) => 640 + 220 * Math.sin(x * 0.0021 + 1) + 120 * Math.sin(x * 0.006), X0, X1, 300, GRUEND, { kontur: 3 });
  for (let i = 0; i < 18; i++) baum(m2, X0 + 200 + i * 220 + rz() * 80, 760 + rz() * 80, 130 + rz() * 70, i % 2 ? GRUEN : GRUEND, { kontur: 2.6 });
  const schloss = (m, x, y, sk, kon) => {
    const wand = 0xefd7bd;
    m.teil([[x - 300 * sk, y], [x + 300 * sk, y], [x + 300 * sk, y + 300 * sk], [x - 300 * sk, y + 300 * sk]], wand, { kontur: kon, schatten: 14 * sk });
    for (const [dx, bw, h] of [[-300, 150, 520], [-130, 160, 640], [60, 170, 760], [240, 150, 560]]) {
      const cx = x + dx * sk, w = bw * sk;
      m.teil([[cx - w / 2, y], [cx + w / 2, y], [cx + w / 2, y + h * sk], [cx - w / 2, y + h * sk]], wand, { kontur: kon, schatten: 10 * sk });
      m.teil([[cx - w * 0.62, y + h * sk], [cx + w * 0.62, y + h * sk], [cx + w * 0.3, y + (h + 120) * sk], [cx, y + (h + 260) * sk], [cx - w * 0.3, y + (h + 120) * sk]], ROT, { kontur: kon, schatten: 8 * sk });
      m.linie([[cx, y + (h + 250) * sk], [cx, y + (h + 340) * sk]], 5 * sk, GOLD); m.kreis(cx, y + (h + 350) * sk, 10 * sk, GOLD, { kontur: 2 });
      for (let k = 1; k < 4; k++) m.rechteck(cx - 16 * sk, y + (h * k / 4) * sk, 32 * sk, 56 * sk, 0x3a2a44, { kontur: kon * 0.6 });
    }
    m.teil([[x - 60 * sk, y], [x + 60 * sk, y], [x + 60 * sk, y + 150 * sk], [x, y + 200 * sk], [x - 60 * sk, y + 150 * sk]], 0x6a2a2a, { kontur: kon });
  };
  schloss(m2, 1500, 780, 0.55, 3);
  rauch(ort, s2, 1300, 1230, { groesse: 0.6, hoehe: 220, drift: 40, dauer: 8, n: 4, dunst: [DU, 0.25], farbe: 0xe8e4dc });
  const anker = { mitte: [540, 400] };
  const palme = (m, x, y, h, kon) => {
    m.teil([[x - 18, y], [x + 18, y], [x + 10, y + h * 0.5], [x + 22, y + h], [x + 6, y + h], [x - 2, y + h * 0.5]], 0x8a6a44, { kontur: kon, schatten: 6, glatt: 1 });
    for (let i = 1; i < 9; i++) m.linie([[x - 14 + i, y + h * i / 9 * 0.9], [x + 14, y + h * i / 9 * 0.9 + 6]], 2.4, 0x5a4230);
    return [x + 14, y + h];
  };
  const wedel = (s, x, y, n, len, ph, farbe, kon) => {
    const kn = s.knoten(), m = s.maler({ eltern: kn, kontur: kon });
    for (let i = 0; i < n; i++) {
      const a = -0.3 + (i / (n - 1)) * 3.74, l = len * (0.8 + 0.25 * Math.sin(i * 2.1)), dx = Math.cos(a), dy = Math.sin(a);
      m.teil([[0, 0], [dx * l * 0.5 - dy * 24, dy * l * 0.5 + dx * 24 + 20], [dx * l, dy * l - 36], [dx * l * 0.5 + dy * 24, dy * l * 0.5 - dx * 24 + 6]], farbe, { kontur: kon, schatten: 4, glatt: 1 });
    }
    ort.jeBild((t) => { kn.position.set(x, y, 0); kn.rotation.z = 0.05 * Math.sin(t * 1.3 + ph); kn.scale.set(1 + 0.03 * Math.sin(t * 2 + ph), 1 - 0.03 * Math.sin(t * 2 + ph), 1); });
  };
  if (teil === 'strand') {
    const sw2 = ort.schicht(24, 0.9), w = sw2.maler({ kontur: 0 });
    w.rechteck(X0, 340, X1 - X0, 360, abend ? 0x6a9ac0 : 0x58c0d8);
    wellen(sw2.maler({ kontur: 3 }), X0, X1, 520, abend ? 0x5a88b0 : 0x44a8c8, { amp: 12, len: 190, yU: 340, freq: 1.4, seed: 3 });
    const sg = ort.schicht(30, 1), g = sg.maler({ kontur: 4 });
    g.teil([[X0, -400], [X0, 380], [300, 410], [900, 404], [1500, 398], [2300, 410], [X1, 380], [X1, -400]], SAND, { schatten: 14 });
    for (let i = 0; i < 70; i++) { const x = X0 + rz() * (X1 - X0), y = -300 + rz() * 650; g.kreis(x, y, 4 + rz() * 6, dunkler(SAND, 0.14), { kontur: 0, n: 8 }); }
    for (let i = 0; i < 24; i++) { const x = X0 + rz() * (X1 - X0), y = -250 + rz() * 560; g.linie([[x, y], [x + 40 + rz() * 70, y + 4]], 2.6, dunkler(SAND, 0.18)); }
    wellen(sg.maler({ kontur: 3.5 }), X0, X1, 338, 0xf4fbfc, { amp: 10, len: 130, yU: 330, freq: 2.1, seed: 5 });
    const sh = ort.schicht(36, 1), p = sh.maler({ kontur: 4 });
    for (const [x, h, ph] of [[-300, 760, 0], [250, 600, 1.4], [1180, 820, 0.6], [1640, 640, 2.4], [2200, 700, 3.3]]) {
      const [tx, ty] = palme(p, x, 400, h, 4); wedel(sh, tx, ty, 9, 380, ph, GRUEN, 3.6); wedel(sh, tx - 20, ty - 20, 7, 300, ph + 1, GRUEND, 3.2);
      for (let k = 0; k < 3; k++) p.kreis(tx - 6 + k * 14, ty - 24 + (k % 2) * 10, 16, 0x6a4a30, { kontur: 3, n: 10 });
      schattenEllipse(p, x, 398, 54, 9, 0x8a7a50);
    }
    for (const x of [100, 900, 1450, 2000]) bueschel(p, x, 410, 80, GRUEN, { kontur: 3, amp: 18 });
    stein(p, 720, 400, 120, 70, 0x8a8478, { kontur: 3.5 }); stein(p, 780, 400, 80, 52, 0x9a9488, { kontur: 3.5 }); stein(p, 1780, 400, 130, 78, 0x8a8478, { kontur: 3.5 });
    p.teil([[300, 404], [560, 410], [640, 430], [520, 440], [320, 432]], 0xb8a07a, { kontur: 3, schatten: 4 }); p.linie([[330, 424], [610, 424]], 5, 0x8a7254);
    for (let i = 0; i < 3; i++) {
      const k = sh.knoten(), m = sh.maler({ eltern: k, kontur: 2.4 }), x0 = 620 + i * 500, ph = rz() * 6;
      m.teil([[-18, 0], [18, 0], [14, 14], [-14, 14]], 0xd8503a, { kontur: 2.4 });
      for (const sx of [-1, 1]) { m.kreis(sx * 26, 14, 8, 0xd8503a, { kontur: 2.2, n: 8 }); m.linie([[sx * 18, 4], [sx * 30, -4]], 3, 0xd8503a); m.linie([[sx * 14, 2], [sx * 24, -8]], 3, 0xd8503a); }
      ort.jeBild((t) => { k.position.set(x0 + 70 * Math.sin(t * 0.6 + ph), 392 - 30 * i + 6 * Math.abs(Math.sin(t * 9 + ph)), 0); });
    }
    Object.assign(anker, { strand: [540, 400], wasserkante: [540, 340], palme: [1180, 400], mitte: [700, 400] });
  } else if (teil === 'krater') {
    const sk = ort.schicht(26, 1), k = sk.maler({ kontur: 5 });
    const wL = [[X0, -400], [X0, 2800], [300, 2800], [420, 2300], [300, 1800], [380, 1300], [320, 800], [380, 400], [460, -400]];
    const wR = [[X1, -400], [X1, 2800], [1800, 2800], [1700, 2300], [1820, 1800], [1740, 1300], [1790, 800], [1720, 400], [1660, -400]];
    k.teil(wL, 0x8a7a68, { kontur: 5, schatten: 22 }); k.teil(wR, 0x8a7a68, { kontur: 5, schatten: 22 });
    k.teil([[300, 2800], [1800, 2800], [1700, 2420], [1560, 2500], [1400, 2380], [1200, 2520], [1000, 2400], [800, 2500], [600, 2380], [420, 2440]], 0x6a5a48, { kontur: 5, schatten: 14 });
    for (let i = 0; i < 40; i++) { const x = rz() < 0.5 ? X0 + rz() * 500 : 1700 + rz() * 400, y = rz() * 2600; k.linie([[x, y], [x + 40 + rz() * 80, y - 20 - rz() * 40]], 3.4, dunkler(0x8a7a68, 0.34)); }
    for (let i = 0; i < 14; i++) { const lx = rz() < 0.5 ? 380 + rz() * 80 : 1700 - rz() * 80, top = 2300 - rz() * 400; k.linie([[lx, top], [lx + (rz() - 0.5) * 30, top - 300 - rz() * 400], [lx + (rz() - 0.5) * 60, top - 800 - rz() * 400]], 6, GRUEND); }
    wasserfall(ort, ort.schicht(28, 1), 1200, 1300, 2400, 400, { seed: 7, v: 420, dunkel: 0xa0d0e4 });
    const sb = ort.schicht(32, 1), g = sb.maler({ kontur: 4 });
    g.teil([[300, -400], [300, 400], [1000, 380], [1500, 400], [1800, 380], [1800, -400]], 0x6aaa62, { schatten: 12 });
    for (let x = 340; x < 1780; x += 70) bueschel(g, x + rz() * 30, 396 - rz() * 10, 50 + rz() * 40, mische(GRUEN, GRUEND, (x % 140) / 140), { kontur: 2.6, amp: 14 });
    g.teil([[900, 380], [1300, 380], [1380, 420], [820, 420]], 0x58b6d0, { kontur: 3 });
    for (const x of [500, 1600]) { const [tx, ty] = palme(g, x, 400, 560, 4); wedel(sb, tx, ty, 8, 320, x * 0.01, GRUEN, 3.4); }
    const lk = ort.schicht(60, 1).maler({ kontur: 0, ohneTon: true });
    lk.flach([[700, 2800], [1100, 2800], [1000, 400], [500, 400]], 0xfff2c0, { alpha: 0.10 }); lk.flach([[1100, 2800], [1300, 2800], [1500, 400], [1180, 400]], 0xfff2c0, { alpha: 0.08 });
    ort.jeBild((t) => { lk.mesh.position.x = 20 * Math.sin(t * 0.4); });
    Object.assign(anker, { krater_boden: [1050, 400], rand: [450, 400], mitte: [1050, 400], teich: [1100, 400] });
  } else if (teil === 'terrasse') {
    const sg = ort.schicht(26, 1), g = sg.maler({ kontur: 5 }), ST = 0xe9d3b4;
    g.rechteck(X0, 400, X1 - X0, 1000, 0xefd7bd, { kontur: 5, schatten: 20 });
    for (let y = 440; y < 1380; y += 80) g.linie([[X0, y], [X1, y]], 2.8, dunkler(ST, 0.16));
    for (const x of [-120, 1200, 1860]) { g.rechteck(x - 100, 520, 200, 380, 0x3a2a44, { kontur: 5 }); g.teil([[x - 100, 900], [x + 100, 900], [x + 60, 1010], [x, 1050], [x - 60, 1010]], 0x3a2a44, { kontur: 5 }); g.rechteck(x - 120, 500, 240, 30, ROT, { kontur: 4 }); }
    g.teil([[X0 - 20, 1400], [X1 + 20, 1400], [X1 - 100, 1620], [X0 + 100, 1620]], ROT, { kontur: 5, schatten: 16 });
    for (let x = X0 + 40; x < X1; x += 90) g.linie([[x, 1400], [x + 30, 1610]], 3, dunkler(ROT, 0.3));
    g.teil([[300, 400], [800, 400], [800, 840], [550, 980], [300, 840]], 0x6a2a2a, { kontur: 5, schatten: 14 }); g.linie([[550, 400], [550, 980]], 4, dunkler(0x6a2a2a, 0.4));
    g.kreis(550, 870, 50, GOLD, { kontur: 4 });
    const sb = ort.schicht(32, 1), t = sb.maler({ kontur: 4.5 });
    t.teil([[X0, -400], [X0, 400], [X1, 400], [X1, -400]], 0xd6bd96, { schatten: 14 });
    for (let y = 340; y > -300; y -= 70) { t.linie([[X0, y], [X1, y]], 3, dunkler(0xd6bd96, 0.22)); for (let x = X0 + ((y / 70) % 2) * 60; x < X1; x += 120) t.linie([[x, y], [x, y + 70]], 3, dunkler(0xd6bd96, 0.22)); }
    t.rechteck(X0, 396, X1 - X0, 14, mische(0xd6bd96, 0xffffff, 0.3), { kontur: 3 });
    t.teil([[-50, 410], [1150, 410], [1150, 450], [-50, 450]], ROT, { kontur: 4 });
    for (const [x, sd] of [[60, 1], [1000, -1], [1560, 1], [-380, -1]]) {
      const kn = sb.knoten(), m = sb.maler({ eltern: kn, kontur: 4 }), col = 0x4f8a5a;
      m.teil([[-70, 0], [70, 0], [60, 40], [-60, 40]], 0x8a8478, { kontur: 4 });
      const spi = []; for (let i = 0; i <= 14; i++) spi.push([Math.sin(i * 0.9) * 50, 40 + i * 28]);
      m.linie(spi, [74, 46], col);
      for (let i = 0; i < 7; i++) m.kreis(spi[i * 2][0], spi[i * 2][1], 10, mische(col, 0xffffff, 0.2), { kontur: 0, n: 8 });
      const kop = sb.knoten(kn), mk = sb.maler({ eltern: kop, kontur: 4 });
      mk.teil([[-40, 0], [60, -6], [100, 10], [60, 36], [-30, 40]], col, { kontur: 4, schatten: 6 }); mk.kreis(20, 20, 10, 0xffe060, { kontur: 2.6, n: 10 }); mk.kreis(22, 20, 4, 0x1a1a1a, { kontur: 0, n: 6 }); mk.linie([[98, 14], [130, 14], [140, 22]], 3, 0xd83a3a);
      const ph = x * 0.01;
      ort.jeBild((tt) => { kn.position.set(x, 410, 0); kn.scale.x = sd; kop.position.set(spi[14][0], spi[14][1], 0); kop.rotation.z = 0.2 * Math.sin(tt * 1.2 + ph); });
    }
    for (const x of [-160, 330, 760, 1300]) fackel(ort, sb, x, 410, 380, {});
    for (const [x, ph] of [[420, 0.4], [700, 1.4], [1250, 2.1]]) maennchen(ort, sb, x, 430, 150, { tun: 'stehen', hemd: 0xc84a4a, hose: 0x3a2a44, phase: ph, werkzeug: 0x6a4a34 });
    const th = sb.maler({ kontur: 4.5 });
    th.teil([[1280, 410], [1560, 410], [1540, 520], [1300, 520]], GOLD, { kontur: 4.5, schatten: 8 }); th.teil([[1330, 520], [1510, 520], [1500, 900], [1340, 900]], ROT, { kontur: 4.5, schatten: 8 }); th.kreis(1420, 960, 70, GOLD, { kontur: 4 });
    treiben(ort, ort.schicht(86, 1.1), { n: 10, bereich: [ort.x0, 300, ort.x1, 1700], farben: [0xe87a3a, 0xf0c030, 0xd83a3a], groesse: 14, v: 160, fall: 80, seed: 6 });
    Object.assign(anker, { terrasse: [540, 410], tor: [550, 400], thron: [1420, 520], mitte: [700, 410] });
  } else {
    const sg = ort.schicht(30, 1), g = sg.maler({ kontur: 4 });
    g.teil([[X0, -400], [X0, 380], [300, 410], [900, 392], [1500, 406], [2300, 394], [X1, 380], [X1, -400]], 0x6ab05a, { schatten: 14 });
    for (let i = 0; i < 90; i++) { const x = X0 + rz() * (X1 - X0), y = -250 + rz() * 620; bueschel(g, x, y, 24 + rz() * 28, mische(GRUEN, 0x9ad07a, rz()), { kontur: 2.2, amp: 10 }); }
    const sh = ort.schicht(36, 1), h = sh.maler({ kontur: 4 });
    for (const [x, hh, f] of [[-300, 1300, GRUEND], [140, 1100, GRUEN], [1500, 1200, GRUEND], [1950, 1400, GRUEN], [2400, 1000, GRUEND]]) baum(h, x, 400, hh, f, { kontur: 4 });
    for (let i = 0; i < 24; i++) blume(h, X0 + rz() * (X1 - X0), 400 + rz() * 40, 40 + rz() * 30, [0xe8607a, 0xf0c030, 0xe8e8f0, 0xa070d0][i % 4], { kontur: 2.4 });
    stein(h, 700, 400, 200, 110, 0x8a8478, { kontur: 4 });
    for (let i = 0; i < 6; i++) {
      const k = sh.knoten(), c = [0xf0c030, 0xe8607a, 0x60a8e8][i % 3], m = sh.maler({ eltern: k, kontur: 2 }), fl = [];
      for (const sx of [-1, 1]) { const mw = sh.maler({ eltern: k, kontur: 2 }); mw.teil([[0, 0], [sx * 18, 16], [sx * 26, 0], [sx * 16, -10]], c, { kontur: 2 }); fl.push(mw.mesh); }
      m.linie([[0, 6], [0, -8]], 3, 0x2a2420);
      const x0 = 200 + rz() * 1800, y0 = 600 + rz() * 500, ph = rz() * 6;
      ort.jeBild((t) => { k.position.set(x0 + 150 * Math.sin(t * 0.5 + ph), y0 + 60 * Math.sin(t * 0.9 + ph * 2), 0); fl[0].scale.x = Math.cos(t * 14 + ph); fl[1].scale.x = Math.cos(t * 14 + ph); });
    }
    const lk = ort.schicht(60, 1).maler({ kontur: 0, ohneTon: true });
    for (const [a, bb, c, d] of [[300, 600, 1000, 400], [900, 1200, 1700, 700], [1600, 1900, 2300, 900]]) lk.flach([[a, 2500], [bb, 2500], [c, 400], [d - 200, 400]], 0xfff2c0, { alpha: 0.09 });
    ort.jeBild((t) => { lk.mesh.position.x = 25 * Math.sin(t * 0.35); });
    Object.assign(anker, { mitte: [700, 400], lichtung: [800, 400], baum: [140, 400] });
  }
  ort.boden = 400;
  return ort.fertig(anker);
}
