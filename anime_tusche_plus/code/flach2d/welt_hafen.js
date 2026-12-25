// welt_hafen.js – lebendiger Hintergrund „Hafenstadt“ im Stil Tusche Plus (24.12.2026). Alles hängt nur an der Zeit t.
// Perspektive: Horizont bei y = HZ. Ein Ding mit Maßstab s steht mit den Füßen auf boden(s); s = 1 ist die Hauptfigur (1465 hoch).
import { TuschePlus, rohr, kurve, ellipse, kapsel, TINTE } from './tusche_plus.js';

const HZ = 850, VORN = 230, B = 1080, H = 1920;
export const boden = (s) => HZ - (HZ - VORN) * s;
const zufall = (k) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const mix = (a, b, q) => a + (b - a) * q;
const farbe = (a, b, q) => { let r = 0; for (const k of [16, 8, 0]) r |= Math.round(mix((a >> k) & 255, (b >> k) & 255, q)) << k; return r; };
const satz = (h) => ({ h, s: farbe(h, 0x2a2350, 0.34), r: farbe(h, 0xffffff, 0.14), l: farbe(h, 0x1a1430, 0.68), g: farbe(h, 0xffffff, 0.5) });
const LUFT = 0xcfe4ee, fern = (h, q) => satz(farbe(h, LUFT, q));                                  // weiter weg = heller und blauer

export class Hafenstadt {
  constructor(stil, gruppe) { this.T = new TuschePlus(stil, gruppe);
    const m = this.T._mat.bind(this.T); this.T._mat = (...a) => { const r = m(...a); r.transparent = true; return r; };   // eine gemeinsame Zeichenliste, sonst liegen halbdurchsichtige Linien über allem
  }
  poly(p, f, a = 1) { this.T._poly(p, f, { alpha: a }); }
  recht(x0, y0, x1, y1, f, a) { this.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], f, a); }
  kasten(x0, y0, x1, y1, f, o = {}) { return this.T.form([[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], f, { kontur: 2.6, d: 5, schraff: false, ...o }); }

  zeichne(t) { this.T.beginne(); this.himmel(t); this.meer(t); this.platz(t); this.haeuser(t); this.leben(t); this.vorn(t); this.T.ende(); }

  himmel(t) {
    for (let i = 0; i < 16; i++) this.recht(-20, HZ + (H - HZ) * i / 16 - 2, B + 20, HZ + (H - HZ) * (i + 1) / 16, farbe(0xfbe9cf, 0x6fb4d8, Math.min(1, i / 12)));
    this.poly(ellipse(250, 1780, 92, 92), 0xfff6da, 0.35); this.poly(ellipse(250, 1780, 62, 62), 0xfffbee);
    for (let i = 0; i < 5; i++) {                                                                 // Wolken ziehen verschieden schnell
      const br = 1600, x = ((zufall(i) * br + t * (9 + 9 * zufall(i + 7))) % br) - 260, y = 1430 + 100 * i + 40 * zufall(i + 3), g = 34 + 30 * zufall(i + 5);
      const c = [[-1.9, 0, 0.7], [-0.9, 0.4, 1], [0.3, 0.7, 1.2], [1.4, 0.3, 0.9], [2.3, 0, 0.6]];
      for (const [f, d] of [[0xc4dbe8, -0.24], [0xffffff, 0]]) for (const [u, v, q] of c) this.poly(ellipse(x + u * g, y + (v + d) * g, q * g, q * g * 0.7), f);
    }
    for (let i = 0; i < 6; i++) {                                                                 // Möwen: Flügelschlag und Gleiten wechseln
      const x = ((zufall(i + 20) * 1500 + t * (70 + 30 * zufall(i))) % 1500) - 200, y = 1500 + 55 * i + 16 * Math.sin(t * 1.3 + i), g = 15 + 9 * zufall(i + 4), gleit = Math.sin(t * 0.9 + i * 2) > 0.35, a = gleit ? 0.25 : Math.sin(t * 9 + i * 1.7);
      this.T.linie([[x - 2 * g, y + g * a], [x - g, y + g * (0.45 + 0.4 * a)], [x, y], [x + g, y + g * (0.45 + 0.4 * a)], [x + 2 * g, y + g * a]], 4.5, 0x46566a, { a: 0.1, e: 0.1 }); this.poly(ellipse(x, y - 1, g * 0.55, 3.4), 0x46566a);
    }
  }

  meer(t) {
    this.recht(300, 690, 800, HZ, 0x6fb0c4); for (let i = 0; i < 26; i++) { const q = zufall(i), y = 700 + 148 * q, x = 320 + 440 * zufall(i + 40) + 10 * Math.sin(t * 1.4 + i), l = (12 + 30 * (1 - q)) * (0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.9)); if (l > 3) this.recht(x - l, y, x + l, y + 2.6, i % 3 ? 0xbfe3ea : 0xffffff, 0.85); }
    this.poly(kurve([[610, 846, 1], [640, 884], [700, 902], [790, 910, 1], [800, 846, 1]]), 0x93b3a2);
    const w = fern(0xf2efe6, 0.15), r = fern(0xc4473a, 0.2);                                      // Leuchtturm auf der Klippe
    this.T.form([[[655, 890], [693, 890], [686, 1080], [662, 1080]]], w, { kontur: 2.4, d: 6, schraff: false }); for (const y of [930, 1010]) this.poly([[657.5 + (y - 890) * 0.02, y], [690.5 - (y - 890) * 0.02, y], [689.5 - (y - 890) * 0.025, y + 36], [658.5 + (y - 890) * 0.03, y + 36]], r.h);
    this.kasten(656, 1080, 692, 1086, satz(0x5a5f68), { d: 2 }); this.kasten(664, 1086, 684, 1112, satz(0xffe9a3), { d: 3 }); this.T.form([[[658, 1112], [690, 1112], [674, 1134]]], r, { kontur: 2.4, d: 4, schraff: false });
    const x = 330 + ((t * 9 + 90) % 420), a = 0.05 * Math.sin(t * 1.5), y = 800 + 3 * Math.sin(t * 1.9), D = ([u, v, e]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a), e];   // Segelboot schaukelt
    this.T.linie([[0, 6], [0, 100]].map(D), 3, TINTE, { a: 1, e: 1 }); this.T.form([kurve([[4, 96, 1], [30 + 4 * Math.sin(t * 2), 56], [42, 18, 1], [4, 16, 1]].map(D))], satz(0xfdf6e6), { kontur: 2.2, d: 5, schraff: false }); this.T.form([kurve([[-4, 84, 1], [-20, 48], [-28, 18, 1], [-4, 16, 1]].map(D))], satz(0xe07a4f), { kontur: 2.2, d: 4, schraff: false });
    this.T.form([kurve([[-40, 10, 1], [48, 10, 1], [34, -8], [-28, -8]].map(D))], satz(0x3c5f82), { kontur: 2.4, d: 4, schraff: false });
  }

  platz(t) {
    const g = satz(0xc9b79d); this.recht(-20, -20, B + 20, 722, g.h); this.recht(300, 700, 800, 724, satz(0x9b8d7c).h); this.recht(300, 720, 800, 724, TINTE);
    for (let i = 0; i < 17; i++) { const s = 0.21 * 1.13 ** i, y = boden(s); if (y < -20) break; this.recht(-20, y, B + 20, y + 1 + 3 * s, g.s, 0.55); const w = 300 * s, v = (i % 2) * w / 2; for (let k = -Math.ceil(540 / w) - 1; k * w < 560; k++) { const s2 = s * 1.13, x = 540 + k * w + v, x2 = 540 + (k * w + v) * 1.13; this.T.linie([[x, y], [x2, boden(s2)]], 1 + 3 * s, g.s, { a: 1, e: 1, n: 1, alpha: 0.55 }); } }
    for (let i = 0; i < 3; i++) { const x = ((i * 700 + t * 26) % 2100) - 400; this.poly(ellipse(x, 470 - 130 * i, 330, 40), 0x2a2350, 0.10); }           // Wolkenschatten wandern
    void t;
  }

  haus(x0, x1, hoch, f, dach, o, t) {
    const y0 = boden(0.22), y1 = y0 + hoch, w = x1 - x0, m = fern(f, 0.14), d = fern(dach, 0.12), weiss = fern(0xfbf4e4, 0.1), n = o.fenster ?? 2;
    this.kasten(x0, y0, x1, y1, m, { d: 12, kontur: 3 }); this.kasten(x0, y0, x1, y0 + 26, fern(0x8b8078, 0.1), { d: 4 });
    for (let i = 0; i < 16; i++) { const a = x0 + 10 + (w - 46) * zufall(i + x0), b = y0 + 40 + (hoch - 60) * zufall(i * 3 + x1); this.recht(a, b, a + 20, b + 3, m.s, 0.45); this.recht(a + 8, b + 7, a + 28, b + 10, m.s, 0.3); }
    if (o.giebel) this.T.form([[[x0 - 14, y1 - 4], [x1 + 14, y1 - 4], [(x0 + x1) / 2, y1 + 170]]], d, { kontur: 3, d: 9 }); else this.T.form([[[x0 - 12, y1 - 4], [x1 + 12, y1 - 4], [x1 - 14, y1 + 96], [x0 + 14, y1 + 96]]], d, { kontur: 3, d: 9 });
    for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { const y = y1 + 10 + r * 21, e = o.giebel ? (r + 1) * w * 0.075 : (r + 1) * 5, a = x0 + e + (w - 2 * e) * (k + 0.15 + (r % 2) * 0.35) / 7.6; this.T.linie([[a, y + 8], [a + 9, y], [a + 18, y + 8]], 2.4, d.l, { a: 0.4, e: 0.4 }); }
    const sx = mix(x0, x1, o.kamin ?? 0.75), sy = y1 + (o.giebel ? 90 : 84); this.kasten(sx - 15, sy, sx + 15, sy + 66, fern(0x9c5a48, 0.1), { d: 5 });
    for (let i = 0; i < 7; i++) { const q = ((t * 0.32 + i / 7) % 1), wx = sx + 60 * q * q + 9 * Math.sin(q * 7 + t), wy = sy + 72 + 150 * q; this.poly(ellipse(wx, wy, 9 + 24 * q, 8 + 19 * q), 0xf3f0ec, 0.6 * (1 - q)); }        // Rauch im Wind
    let nr = 0;
    for (let e = 0; e < (o.stock ?? 2); e++) for (let i = 0; i < n; i++) {
      const cx = x0 + w * (i + 0.5) / n, y = y0 + 440 + e * 235, fw = Math.min(40, w / n * 0.3), offen = o.offen === nr, an = zufall(nr + x0) > 0.6; nr++;
      this.kasten(cx - fw - 7, y - 7, cx + fw + 7, y + 137, weiss, { d: 4 }); this.recht(cx - fw, y, cx + fw, y + 130, offen ? 0x3a3550 : an ? 0xffdf94 : 0x86b3c6);
      if (!offen) { this.poly([[cx - fw, y + 60], [cx - fw + 34, y + 130], [cx - fw + 14, y + 130], [cx - fw, y + 100]], 0xffffff, 0.35); const v = 5 * Math.sin(t * 1.6 + nr); for (const s of [-1, 1]) this.poly([[cx + s * fw, y + 130], [cx + s * fw * 0.35, y + 130], [cx + s * (fw * 0.72) + v, y + 40], [cx + s * fw, y + 10]], 0xf6ead2, 0.85); }
      else this.nachbarin(cx, y, t);
      if (!offen) this.recht(cx - 2, y, cx + 2, y + 130, weiss.h); if (!offen) this.recht(cx - fw, y + 74, cx + fw, y + 78, weiss.h);
      const l = fern(o.laden, 0.1); for (const s of [-1, 1]) { const a = cx + s * (fw + 9), b = a + s * 20; this.kasten(Math.min(a, b), y - 4, Math.max(a, b), y + 134, l, { d: 3 }); for (let k = 0; k < 7; k++) this.recht(Math.min(a, b) + 4, y + 10 + k * 17, Math.max(a, b) - 4, y + 13 + k * 17, l.s); }
      this.kasten(cx - fw - 4, y - 32, cx + fw + 4, y - 10, fern(0x9b6240, 0.1), { d: 3 }); for (let k = 0; k < 6; k++) { const bx = cx - fw + k * fw * 0.4, wi = 3 * Math.sin(t * 2.4 + k + nr); this.poly(ellipse(bx, y - 8, 9, 8), 0x5f9a5c); this.poly(ellipse(bx + wi, y + 3, 6, 6), [0xe4574f, 0xf5c84c, 0xf2f0ea][(k + nr) % 3]); }
    }
    if (o.katze != null) this.katze(x0 + w * (o.katze + 0.5) / n + 6, y0 + 440 - 8, t);
  }
  nachbarin(cx, y, t) {                                                                           // Frau am offenen Fenster winkt
    const h = satz(0xdfa27c), a = Math.sin(t * 6) * 0.35, haar = satz(0x3b2a2c); this.T.form([kapsel([cx, y + 74], [cx, y + 40], 24, 25, 10)], haar, { kontur: 2, d: 3, schraff: false });
    this.T.form([kurve([[cx - 30, y - 2, 1], [cx - 24, y + 36], [cx, y + 44], [cx + 24, y + 36], [cx + 30, y - 2, 1]])], satz(0xd9694f), { kontur: 2, d: 4, schraff: false }); this.T.form([ellipse(cx, y + 70, 18, 21)], h, { kontur: 2, d: 3, schraff: false });
    this.poly(kurve([[cx - 20, y + 70, 1], [cx - 18, y + 94], [cx, y + 99], [cx + 18, y + 94], [cx + 20, y + 70, 1], [cx + 9, y + 84], [cx - 8, y + 84]]), haar.h); for (const s of [-7, 7]) this.poly(ellipse(cx + s, y + 70, 2.2, t % 3.1 < 0.12 ? 0.6 : 3), TINTE); this.T.linie([[cx - 6, y + 60], [cx, y + 57], [cx + 6, y + 60]], 2.2, h.l);
    const e = [cx + 34, y + 30], ha = [e[0] + 42 * Math.sin(a + 0.1), e[1] + 42 * Math.cos(a)]; this.T.form(rohr([[cx + 20, y + 32], e, ha], [[0, 8], [1, 6]], 10).polys, h, { kontur: 2, d: 2, schraff: false }); this.T.form([ellipse(ha[0], ha[1] + 7, 7, 9)], h, { kontur: 2, d: 2, schraff: false });
  }
  katze(x, y, t) {                                                                                // Katze: Schwanz, Atem, Ohrzucken, Blinzeln
    const f = satz(0xe39a4e), a = 1.5 * Math.sin(t * 1.8), s = 12 * Math.sin(t * 1.5), z = Math.sin(t * 0.9) > 0.93 ? 4 : 0; this.T.linie([[x + 20, y + 5], [x + 32, y - 14], [x + 30 + s * 0.6, y - 34], [x + 38 + s, y - 46]], 8, TINTE, { a: 1, e: 0.6 }); this.T.linie([[x + 20, y + 5], [x + 32, y - 14], [x + 30 + s * 0.6, y - 34], [x + 38 + s, y - 46]], 4.4, f.h, { a: 1, e: 0.6 });
    this.T.form([kurve([[x - 22, y, 1], [x - 16, y + 24 + a], [x + 6, y + 28 + a], [x + 24, y + 14], [x + 26, y, 1]])], f, { kontur: 2.2, d: 3, schraff: false }); this.T.form([ellipse(x - 16, y + 32 + a, 14, 12), [[x - 28, y + 38], [x - 25 - z, y + 54], [x - 16, y + 43]], [[x - 15, y + 43], [x - 7, y + 54], [x - 4, y + 37]]], f, { kontur: 2.2, d: 2, schraff: false });
    for (const u of [-21, -11]) if (t % 2.7 > 0.15) this.poly(ellipse(x + u, y + 33 + a, 1.8, 2.8), TINTE); for (const u of [-4, 4, 12]) this.T.linie([[x + u, y + 26], [x + u + 2, y + 15]], 2.6, f.s);
  }

  haeuser(t) {
    const y0 = boden(0.22);
    this.haus(-70, 128, 890, 0xe9b06f, 0xa84f3c, { laden: 0x3f7f7a, giebel: true, offen: 3, kamin: 0.8 }, t);
    this.haus(128, 372, 650, 0x8fb6a0, 0x5d5f78, { stock: 1, laden: 0xd9d2b8, katze: 0, kamin: 0.3 }, t);
    this.haus(806, 1000, 870, 0xd98876, 0x7a4a46, { laden: 0x4b6a92, giebel: true, kamin: 0.25 }, t);
    this.haus(1000, 1190, 960, 0xe8d79a, 0x9c5a3f, { laden: 0x7d4f62, kamin: 0.35 }, t);
    // Bäckerei links: Tür, Schaufenster mit Broten, gestreifte Markise im Wind, schwingendes Schild
    const tuer = (x, f) => { const m = fern(f, 0.08); this.kasten(x - 48, y0, x + 48, y0 + 330, fern(0xfbf4e4, 0.1), { d: 4 }); this.kasten(x - 40, y0, x + 40, y0 + 322, m, { d: 6 }); this.recht(x - 26, y0 + 170, x + 26, y0 + 300, 0xffdf94); this.recht(x - 2, y0 + 170, x + 2, y0 + 300, m.h); for (const v of [30, 96]) this.recht(x - 26, y0 + v, x + 26, y0 + v + 48, m.s); this.poly(ellipse(x + 30, y0 + 156, 5, 5), 0xf2cf62); this.kasten(x - 56, y0 - 10, x + 56, y0 + 6, fern(0xa39a90, 0.1), { d: 3 }); };
    tuer(312, 0x7d4a35); tuer(40, 0x2f6f73); tuer(860, 0x3f5c86); tuer(1064, 0x8a3f3a);
    this.kasten(144, y0 + 90, 252, y0 + 300, fern(0x7d4a35, 0.08), { d: 5 }); this.recht(152, y0 + 98, 244, y0 + 292, 0xffe3a1); for (let r = 0; r < 3; r++) { this.recht(152, y0 + 112 + r * 58, 244, y0 + 117 + r * 58, 0x9b6240); for (let k = 0; k < 3; k++) this.T.form([ellipse(168 + k * 30, y0 + 129 + r * 58, 13, 10 + r)], satz([0xc98343, 0xe0a55a, 0xb56a35][(k + r) % 3]), { kontur: 1.8, d: 3, schraff: false }); }
    const falte = (x0, x1, y, f) => { const n = 7; for (let i = 0; i < n; i++) { const a = mix(x0, x1, i / n), b = mix(x0, x1, (i + 1) / n), w = 4 * Math.sin(t * 3 + i * 0.9); this.T.form([kurve([[a + 6, y + 58, 1], [b + 2, y + 58, 1], [b, y + w, 1], [(a + b) / 2, y - 12 + w], [a, y + w, 1]])], satz(i % 2 ? 0xfbf1dd : f), { kontur: 2, d: 3, schraff: false }); } };
    falte(134, 366, y0 + 342, 0xcf4f42); falte(996, 1130, y0 + 342, 0x3f7f7a);
    const a = 0.16 * Math.sin(t * 2.1), Q = [388, y0 + 470], S = ([u, v]) => [Q[0] + u * Math.cos(a) - v * Math.sin(a), Q[1] + u * Math.sin(a) + v * Math.cos(a)]; this.T.linie([[366, Q[1] + 4], [416, Q[1] + 4]], 5, TINTE, { a: 1, e: 1 }); this.T.form([[[-24, -8], [24, -8], [24, -58], [-24, -58]].map(S)], satz(0x9b6240), { kontur: 2.4, d: 3, schraff: false }); this.T.linie([[-14, -36], [-6, -24], [6, -24], [14, -36]].map(S), 9, 0xf3c777, { a: 0.4, e: 0.4 });
    // Wäscheleine zwischen den Häusern rechts und Laterne
    this.laterne(772, 0.27, t); this.laterne(420, 0.27, t);
  }
  laterne(x, s, t) { const y = boden(s), m = satz(0x2f3a44), k = 1465 * s; this.T.form([[[x - 9, y], [x + 9, y], [x + 4, y + 40], [x + 3.5, y + k * 1.5], [x - 3.5, y + k * 1.5], [x - 4, y + 40]]], m, { kontur: 2, d: 2, schraff: false }); const z = y + k * 1.5; this.T.form([[[x - 11, z], [x + 11, z], [x + 17, z + 44], [x - 17, z + 44]]], satz(0xf6ecc0), { kontur: 2.6, d: 4, schraff: false }); this.T.form([[[x - 22, z + 44], [x + 22, z + 44], [x, z + 64]]], m, { kontur: 2, d: 3, schraff: false }); this.poly(ellipse(x, y, 30, 5), 0x2a2350, 0.25); void t; }

  /** Mensch von der Seite mit Skelett. Füße sind an den Weg gekoppelt: Standfuß bleibt fest liegen. */
  mensch(x, s, r, m, t, rad = null) {
    const y = boden(s), X = ([u, v, e]) => [x + r * u * s, y + v * s, e], k = Math.max(2, 6.5 * s), o = { kontur: k, d: 16 * s, schraff: false }, W = (l) => l.map(([a, b]) => [a, b * s]), S = m.schritt ?? 480, weg = r * x / s;
    const ik = (h, z, A, L, seite) => { const dx = z[0] - h[0], dy = z[1] - h[1], d = Math.min(A + L - 1, Math.hypot(dx, dy)), c = Math.acos(Math.max(-1, Math.min(1, (A * A + d * d - L * L) / (2 * A * d)))), w = Math.atan2(dy, dx) + seite * c; return [h[0] + A * Math.cos(w), h[1] + A * Math.sin(w)]; };
    const ph = (((weg / (2 * S)) % 1) + 1) % 1, wipp = rad ? 0 : 14 * Math.cos(4 * Math.PI * ph), hu = rad ? [-150, 860] : [0, 770 + wipp], br = rad ? [70, 1190] : [26, 1140 + wipp];
    const fuss = (v) => { if (rad) { const a = -weg / 150 + v * Math.PI * 2; return [40 + 95 * Math.cos(a), 290 + 95 * Math.sin(a), 0]; } const p = (ph + v) % 1; if (p < 0.5) return [S * (0.5 - 2 * p), 66 + 60 * Math.max(0, p - 0.38) / 0.12 * 0.8, p > 0.38 ? -(p - 0.38) * 5 : 0]; const q = (p - 0.5) * 2, e = q * q * (3 - 2 * q); return [S * (e - 0.5), 66 + 130 * Math.sin(Math.PI * q) + 48 * (1 - e), -0.6 * (1 - e) + 0.25 * Math.sin(Math.PI * q)]; };
    const bein = (v, f) => { const z = fuss(v), kn = ik(hu, z, 372, 356, 1), D = ([u, w, e]) => X([z[0] + u * Math.cos(z[2]) - w * Math.sin(z[2]), z[1] + u * Math.sin(z[2]) + w * Math.cos(z[2]), e]); this.T.form([kurve([[-40, 26, 1], [34, 26, 1], [60, -16], [118, -36], [118, -66, 1], [-46, -66, 1]].map(D))], satz(m.schuh), o); this.T.form(rohr([hu, kn, z].map(X), W([[0, 76], [0.5, 50], [1, 34]]), 14, 0.25).polys, f, o); };
    const arm = (v, f) => { const a = m.tasche && v ? 0.12 : 0.55 * Math.sin(2 * Math.PI * (ph + (v ? 0 : 0.5)) + Math.PI / 2), sch = [br[0] - 6, br[1] - 20], ha = rad ? [300, 1010] : [sch[0] + 390 * Math.sin(a + 0.16), sch[1] - 385 * Math.cos(a + 0.08)], el = ik(sch, ha, 206, 200, -1); this.T.form([ellipse(...X(ha).slice(0, 2), 30 * s, 34 * s)], satz(m.haut), o); this.T.form(rohr([sch, el, ha].map(X), W([[0, 50], [0.5, 38], [1, 28]]), 12, 0.3).polys, f, o); return ha; };
    const hose = satz(m.hose), ob = satz(m.oben), dun = (h) => satz(farbe(h, 0x2a2350, 0.28));
    if (!rad) this.poly(ellipse(x, y, 230 * s, 26 * s), 0x2a2350, 0.24);
    arm(1, dun(m.oben)); bein(0.5, dun(m.hose)); if (rad) rad(X, s, weg);
    const N = [br[0] + 22, br[1] + 78], K = [br[0] + 40, br[1] + 205 + (rad ? -10 : 0)], haar = satz(m.haar), w = 26 * Math.sin(t * 3.1 + s * 40);
    if (m.lang) this.T.form([kurve([[K[0] - 10, K[1] + 90], [K[0] - 100, K[1] + 40], [K[0] - 130 - w, K[1] - 130], [K[0] - 150 - w * 1.6, K[1] - 260, 1], [K[0] - 60 - w * 0.5, K[1] - 210], [K[0] - 30, K[1] - 90]].map(X))], haar, o);
    this.T.form([kapsel(X(br).slice(0, 2), X(N).slice(0, 2), 40 * s, 36 * s, 8)], satz(m.haut), o); bein(0, hose);
    const wi = m.rock ? 20 * Math.sin(t * 4 + s * 9) : 0, ru = [[br[0] - 82, br[1] + 24], [br[0] + 50, br[1] + 50], [br[0] + 92, br[1] - 60], [hu[0] + 78, hu[1] + 40, 1], ...(m.rock ? [[hu[0] + 150 + wi, hu[1] - 250, 1], [hu[0] - 150 + wi, hu[1] - 250, 1]] : [[hu[0] + 84, hu[1] - 50, 1], [hu[0] - 84, hu[1] - 50, 1]]), [hu[0] - 78, hu[1] + 40], [br[0] - 100, br[1] - 100]]; this.T.form([kurve(ru.map(X))], ob, o);
    const ko = this.T.form([kurve([[-86, 40], [-60, 104], [10, 122], [76, 84], [84, 30], [104, 0], [82, -18], [78, -62], [40, -96], [-20, -76], [-70, -30]].map(([u, v]) => X([K[0] + u, K[1] + v])))], satz(m.haut), o);
    this.T.form([kurve((m.muetze ? [[-98, 40, 1], [-80, 116], [0, 146], [74, 112], [92, 56, 1], [150, 44, 1], [148, 34, 1]] : [[-92, -40, 1], [-110, 50], [-58, 134], [36, 138], [96, 82, 1], [54, 90], [16, 58], [-4, 4], [-26, -40, 1]]).map(([u, v, e]) => X([K[0] + u, K[1] + v, e])))], m.muetze ? satz(m.muetze) : haar, o);
    if ((t + s * 7) % 2.9 > 0.13) this.poly(ellipse(...X([K[0] + 58, K[1] + 18]).slice(0, 2), 7 * s, 12 * s), TINTE); this.T.linie([[38, -46], [58, -52], [78, -44]].map(([u, v]) => X([K[0] + u, K[1] + v])), 8 * s, satz(m.haut).l, { ref: ko });
    const ha = arm(0, ob);
    if (m.tasche) { const p = X(ha), sw = 0.12 * Math.sin(4 * Math.PI * ph), D = ([u, v]) => [p[0] + (u * Math.cos(sw) - v * Math.sin(sw)) * s, p[1] + (u * Math.sin(sw) + v * Math.cos(sw)) * s]; for (const u of [-40, 40]) this.T.linie([[u * 0.3, 0], [u, -90]].map(D), 9 * s, TINTE, { a: 1, e: 1 }); this.T.form([[[-90, -80], [90, -80], [74, -270], [-74, -270]].map(D)], satz(m.tasche), o); for (const [u, f] of [[-40, 0x6aa35a], [10, 0xe0a55a], [50, 0xd9543f]]) this.T.form([ellipse(...D([u, -74]), 32 * s, 40 * s)], satz(f), { ...o, kontur: k * 0.7 }); }
    return { hand: X(ha) };
  }
  fahrrad(X, s, weg) {                                                                            // Räder drehen passend zum Weg
    const z = [[-330, 300], [400, 300]], l = (a, w = 20, f = 0x2f8f8a) => { this.T.linie(a.map(X), (w + 12) * s, TINTE, { a: 1, e: 1, n: 1 }); this.T.linie(a.map(X), w * s, f, { a: 1, e: 1, n: 1 }); };
    for (const [u, v] of z) { const c = X([u, v]); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, b = (i + 1) / 40 * Math.PI * 2, R = 300 * s, q = 268 * s; this.poly([[c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)], [c[0] + R * Math.cos(b), c[1] + R * Math.sin(b)], [c[0] + q * Math.cos(b), c[1] + q * Math.sin(b)], [c[0] + q * Math.cos(a), c[1] + q * Math.sin(a)]], TINTE); } for (let i = 0; i < 8; i++) { const a = -weg / 300 + i * Math.PI / 4; this.T.linie([[u, v], [u + 275 * Math.cos(a), v + 275 * Math.sin(a)]].map(X), 7 * s, 0x7c8790, { a: 1, e: 1, n: 1 }); } }
    l([[-330, 300], [40, 290], [-130, 740], [-330, 300]]); l([[-130, 700], [310, 760], [40, 290]]); l([[400, 300], [290, 900], [330, 1000]]); l([[-230, 800], [-70, 810]], 34, 0x5a3a2c); this.poly(ellipse(...X([40, 290]).slice(0, 2), 60 * s, 60 * s), 0x59606c);
  }
  hund(x, s, r, t) {
    const y = boden(s), X = ([u, v, e]) => [x + r * u * s, y + v * s, e], f = satz(0xb9814f), d = satz(0x8a5c3a), o = { kontur: Math.max(2, 6 * s), d: 12 * s, schraff: false }, ph = r * x / s / 420, w = 10 * Math.cos(ph * 4 * Math.PI), z = 70 * Math.sin(t * 13);
    this.poly(ellipse(x, y, 260 * s, 22 * s), 0x2a2350, 0.22); const bein = (u, v, g) => { const p = (((ph + v) % 1) + 1) % 1, st = p < 0.5, q = (p - 0.5) * 2, fx = u + (st ? 210 * (0.5 - 2 * p) : 210 * (q - 0.5)), fy = st ? 22 : 22 + 70 * Math.sin(Math.PI * q); this.T.form(rohr([[u, 330 + w], [(u + fx) / 2 + (u < 0 ? -30 : 24), 180], [fx, fy]].map(X), [[0, 52 * s], [0.5, 30 * s], [1, 24 * s]], 10).polys, g, o); };
    bein(170, 0.5, d); bein(-170, 0, d); this.T.linie([[-230, 400 + w], [-300, 470], [-330 + z * 0.4, 560]].map(X), 60 * s, TINTE, { a: 1, e: 0.5 }); this.T.linie([[-230, 400 + w], [-300, 470], [-330 + z * 0.4, 560]].map(X), 38 * s, f.h, { a: 1, e: 0.5 });
    this.T.form([kurve([[-250, 390], [-120, 450], [120, 450], [250, 430], [260, 320], [120, 250], [-120, 270], [-240, 290]].map(([u, v]) => X([u, v + w])))], f, o); bein(190, 0, f); bein(-150, 0.5, f);
    this.T.form([kapsel(X([210, 390 + w]).slice(0, 2), X([300, 520 + w]).slice(0, 2), 74 * s, 60 * s, 8)], f, o); this.T.form([kurve([[230, 540], [270, 630], [360, 630], [400, 570], [490, 545], [490, 500], [380, 480], [270, 480]].map(([u, v]) => X([u, v + w])))], f, o); this.poly(ellipse(...X([488, 532 + w]).slice(0, 2), 20 * s, 17 * s), TINTE); this.poly(ellipse(...X([372, 578 + w]).slice(0, 2), 10 * s, 13 * s), TINTE);
    this.T.form([kurve([[270, 620], [320, 620], [310, 510 + 20 * Math.sin(ph * 12)], [262, 480], [240, 540]].map(([u, v]) => X([u, v + w])))], d, o); this.T.linie([[250, 480 + w], [330, 450 + w]].map(X), 26 * s, 0xd9543f, { a: 1, e: 1 }); return X([270, 480 + w]);
  }

  leben(t) {
    const weg = (von, tempo, l = 2600) => ((((von + t * tempo) % l) + l) % l) - 310;                // läuft außerhalb des Bildes herum und kommt wieder
    this.mensch(weg(520, 209), 0.25, 1, { oben: 0x4b6a92, hose: 0x4a4038, schuh: 0x2f2a2a, haut: 0xd9a07a, haar: 0x9a948c, muetze: 0x6b5a48 }, t);
    this.mensch(B - weg(330, 234), 0.28, -1, { oben: 0xc8574a, hose: 0x8a5a4a, schuh: 0x3a2a30, haut: 0x9c6844, haar: 0x2a1f22, lang: true, rock: true, tasche: 0xe6d2a4 }, t);
    const x = B - weg(2000, 650, 3000); this.poly(ellipse(x, boden(0.31), 640 * 0.31, 14), 0x2a2350, 0.24); this.mensch(x, 0.31, -1, { oben: 0xe3b23f, hose: 0x3c4a66, schuh: 0xf2ece0, haut: 0xe9b88e, haar: 0x6a3f2c, muetze: 0x2f8f8a }, t, (X, s, w) => this.fahrrad(X, s, w));
    const px = weg(120, 318), m = this.mensch(px, 0.38, 1, { oben: 0x5d8f63, hose: 0x3d4258, schuh: 0xa5633f, haut: 0xf0c6a0, haar: 0xc98a45, lang: true }, t), h = this.hund(px + 235, 0.34, 1, t);
    this.T.linie([m.hand, [(m.hand[0] + h[0]) / 2, Math.min(m.hand[1], h[1]) - 26 - 6 * Math.sin(t * 4)], h], 4, 0xb23a35, { a: 1, e: 1 });      // Leine hängt durch
    for (let i = 0; i < 4; i++) this.taube([150, 226, 905, 985][i], [0.62, 0.72, 0.66, 0.55][i], i % 2 ? -1 : 1, t + i * 1.3);
  }
  taube(x, s, r, t) {                                                                             // pickt, schaut auf, trippelt
    const y = boden(s), p = t % 2.6, pick = p < 1.1 ? Math.max(0, Math.sin(p * 11.4)) : 0, X = ([u, v, e]) => [x + r * (u + 26 * Math.sin(t * 0.8)) * s, y + v * s, e], f = satz(0x8d99ab), o = { kontur: 3, d: 6 * s, schraff: false }, K = [66 + 30 * pick, 118 - 92 * pick];
    this.poly(ellipse(X([0, 0])[0], y, 78 * s, 10 * s), 0x2a2350, 0.25); for (const u of [-8, 14]) this.T.linie([[u, 40], [u + 4, 2], [u + 20, 0]].map(X), 7 * s, 0xd9694f, { a: 1, e: 0.6 });
    this.T.form([kurve([[-120, 62, 1], [-60, 96], [10, 104], [58, 80], [48, 40], [0, 26], [-60, 40]].map(X))], f, o); this.T.form([kapsel(X([36, 78]).slice(0, 2), X(K).slice(0, 2), 25 * s, 18 * s, 8)], satz(0x5f7a8c), o); this.poly([[K[0] + 14, K[1] + 6], [K[0] + 42, K[1] - 6], [K[0] + 14, K[1] - 8]].map(X), 0xe0a13f); this.poly(ellipse(...X([K[0] + 4, K[1] + 4]).slice(0, 2), 4 * s, 4 * s), TINTE); this.T.linie([[-80, 66], [-20, 58], [30, 66]].map(X), 7 * s, f.l);
  }

  vorn(t) {
    const y = (x) => 1845 - 150 * Math.sin(Math.PI * (x + 40) / 1160) + 8 * Math.sin(t * 1.4 + x * 0.004);           // Wimpelkette oben im Wind
    this.T.linie(Array.from({ length: 13 }, (_, i) => [-40 + i * 97, y(-40 + i * 97)]), 5, TINTE, { a: 1, e: 1 }); for (let i = 0; i < 11; i++) { const x = 8 + i * 100, w = 14 * Math.sin(t * 3.4 + i * 1.1); this.T.form([[[x, y(x)], [x + 56, y(x + 56)], [x + 28 + w, y(x + 28) - 78]]], satz([0xd9543f, 0xf2c14e, 0x3f8f8a, 0xf6eeda][i % 4]), { kontur: 3.5, d: 7, schraff: false }); }
    for (let i = 0; i < 12; i++) { const q = (t * (0.09 + 0.05 * zufall(i)) + zufall(i + 8)) % 1, x = -80 + 1300 * ((zufall(i + 2) + q * 0.6) % 1) + 34 * Math.sin(t * 1.7 + i), yy = 1700 - 1560 * q, a = t * 2.2 + i, g = 12 + 9 * zufall(i + 5), D = ([u, v]) => [x + g * (u * Math.cos(a) - v * Math.sin(a) * Math.cos(t * 3 + i)), yy + g * (u * Math.sin(a) + v * Math.cos(a) * Math.cos(t * 3 + i))]; this.T.form([kurve([[-1.3, 0, 1], [0, 0.62], [1.3, 0, 1], [0, -0.62]].map(([u, v, e]) => [...D([u, v]), e]))], satz([0xe08a3c, 0xd9543f, 0xe6b84a][i % 3]), { kontur: 2.4, d: 2, schraff: false }); }     // Blätter
    this.poly(ellipse(548, 228, 230, 24), 0x2a2350, 0.32);
  }
}
