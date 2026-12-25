// figur_brook_plus.js – Brook (One Piece, Fan-Figur) im „Stil 3 Tusche Plus“ (24.12.2026), Fassung vor dem Zeitsprung.
// Gleicher Zeichner und Pixel-Maßstab wie figur_ruffy_plus.js (850 px je Meter): Brook 2,66 m = rund 2260 px bis zur Hutspitze (Ruffy 1,74 m = 1479).
// EIGENES Skelett: sehr lange dünne Glieder (Oberarm 330, Unterarm 320, Oberschenkel 500, Unterschenkel 460 px), schmale Schultern; Hände aus Fingerknochen.
// Export: erstelleBrook(stil, { x, y, massstab, stock, nach2 }). stock = Gehstock (violett mit goldenem Knauf) in der rechten Hand (Bild links), Z.stock; die Geige gehört zur Pose „geige“ (Z.geige).
// nach2 (nach den zwei Jahren, nur Gruppenbild-Moment): Afro kürzer und glatter, heller Anzug mit Weste statt Frack, Hut ohne Band. Empfohlener Film-Maßstab neben Ruffy im Hochformat: 0,8.
// Merkmale (FIGUREN_REFERENZ.md/opwiki): Skelett mit Elfenbein-Schädel, Riss an der RECHTEN Stirnseite (Bild links), großer schwarzer Afro, schwarzer Zylinder mit violettem Band,
// schwarzer Anzug mit Frackschößen, ORANGES Hemd, BLAUES Halstuch mit violetten Kristallen, schwarze spitze Schuhe, VIOLETTER Spazierstock, Geige mit Bogen.
// Eigenes Gesicht: Schädel mit großen schwarzen Augenhöhlen, umgekehrt herzförmige Nasenöffnung, Zahnreihen (oben/unten, Unterkiefer klappt), Wangenknochen, Riss.
// FARBEN: Knochen 0xeee8d2 · Afro 0x16121c · Anzug 0x1c1a24 · Hemd 0xf08a2a · Halstuch 0x2a6ad0 · Kristalle 0xa05ae0 · Stock 0x7a3ab8 · Geige 0xa85a2a.
// Posen: stehen, geige (spielt), verbeugen, lachen. Gesichter: grinsen (Standard), neutral, ernst, wut, traurig, schreck, lachen. Mund: fig.mund(0..1) klappt den Unterkiefer, fig.lider() wirkt auf die Höhlen.
import { TuschePlus as Tusche, rohr, kurve, TINTE, ellipse, kapsel, geruest, machFig, entlang, dreh, sanft, handZeichnen, HAND } from './hilf_crew2_plus.js';

export const F = {
  bein: 0xeee8d2, beinS: 0xb8ae92, beinL: 0x6a6048, beinH: 0xfffdf2, zahn: 0xfffbec, hoehle: 0x0c0a12,
  afro: 0x16121c, afroS: 0x08060c, afroL: 0x4a4a78, afroH: 0x5a5a9a,
  anzug: 0x1c1a24, anzugS: 0x0a0910, anzugL: 0x5a5878, anzugH: 0x6a6a96, hemd: 0xf08a2a, hemdS: 0xb4561a, hemdL: 0x70300c, hemdH: 0xffc070,
  tuch: 0x2a6ad0, tuchS: 0x1a3e90, tuchL: 0x0c1e58, tuchH: 0x7aa8f0, kristall: 0xa05ae0, kristallH: 0xe0b8ff, band: 0x7a3ab8, bandS: 0x4a1a80,
  stock: 0x7a3ab8, stockS: 0x4a1a80, gold: 0xe8b73a, goldS: 0xa8761c, holz: 0xa85a2a, holzS: 0x6a3414, holzH: 0xe0904a, bogen: 0x5a3418, haar: 0xf4f0e0, weiss: 0xf6f4ec, weissS: 0xb9bccd,
  schuh: 0x14121a, traene: 0xbfe4fb, hell: 0xe8e0d0, hellS: 0xa89c88,
};
const C = {
  bein: { h: F.bein, s: F.beinS, r: 0xd8d0b4, l: F.beinL, g: F.beinH }, afro: { h: F.afro, s: F.afroS, r: 0x2a2438, l: F.afroL, g: F.afroH },
  anzug: { h: F.anzug, s: F.anzugS, r: 0x302d40, l: F.anzugL, g: F.anzugH }, hemd: { h: F.hemd, s: F.hemdS, r: 0xd0701e, l: F.hemdL, g: F.hemdH },
  tuch: { h: F.tuch, s: F.tuchS, r: 0x2254b4, l: F.tuchL, g: F.tuchH }, kristall: { h: F.kristall, s: 0x6a2eb0, r: 0x8840c8, l: 0x34106a, g: F.kristallH },
  stock: { h: F.stock, s: F.stockS, r: 0x6a2aa4, l: 0x2a0a50, g: 0xc090f0 }, gold: { h: F.gold, s: F.goldS, r: 0xd9a82c, l: 0x6e4a10, g: 0xfff0a0 },
  holz: { h: F.holz, s: F.holzS, r: 0x8e4a20, l: 0x3a1c08, g: F.holzH }, schuh: { h: F.schuh, s: 0x08060c, r: 0x24222e, l: 0x5a5878, g: 0x6a6a96 },
  weiss: { h: F.weiss, s: F.weissS, r: 0xdcdde8, l: 0x7a8098, g: 0xffffff }, band: { h: F.band, s: F.bandS, r: 0x6a2aa4, l: 0x2a0a50, g: 0xc090f0 },
  hell: { h: F.hell, s: F.hellS, r: 0xd0c8b4, l: 0x6a5e48, g: 0xffffff },
};
export const GRENZEN = { bauch: 0.4, brust: 0.45, hals: 0.4, kopf: 0.55, oberarm: 3.1, unterarm: 2.6, hand: 1.2, oberschenkel: 1.9, unterschenkel: 2.5, fuss: 0.9 };
export const MASSE = { oberarm: 330, unterarm: 320, oberschenkel: 500, unterschenkel: 460 };
const GES = {
  grinsen: { zahn: 1, hoch: 0.2, zorn: 0, hoehle: 1, kiefer: 0 }, neutral: { zahn: 1, hoch: 0, zorn: 0, hoehle: 1, kiefer: 0 }, ernst: { zahn: 1, hoch: -0.2, zorn: 0.7, hoehle: 0.9, kiefer: 0 },
  wut: { zahn: 1, hoch: -0.4, zorn: 1.3, hoehle: 0.9, kiefer: 6 }, traurig: { zahn: 1, hoch: 0.5, zorn: -1, hoehle: 1, kiefer: 0, traenen: 0.8 },
  schreck: { zahn: 1, hoch: 1, zorn: -0.3, hoehle: 1.25, kiefer: 34 }, lachen: { zahn: 1, hoch: 0.7, zorn: 0, hoehle: 'bogen', kiefer: 40 },
};

export function erstelleBrook(stil, { x = 540, y = 230, massstab = 1, stock = false, nach2 = false } = {}) {
  const R = geruest('brook', { x, y, massstab }, [
    ['becken', null, [0, 1070]], ['bauch', 'becken', [0, 1200]], ['brust', 'bauch', [0, 1400]], ['hals', 'brust', [0, 1640]], ['kopf', 'hals', [0, 1672]],
    ...[-1, 1].flatMap((s) => { const X = s > 0 ? 'L' : 'R'; return [
      ['oberarm_' + X, 'brust', [s * 112, 1610]], ['unterarm_' + X, 'oberarm_' + X, [s * 112, 1610 - MASSE.oberarm]], ['hand_' + X, 'unterarm_' + X, [s * 112, 1610 - MASSE.oberarm - MASSE.unterarm]],
      ['oberschenkel_' + X, 'becken', [s * 40, 1050]], ['unterschenkel_' + X, 'oberschenkel_' + X, [s * 40, 550]], ['fuss_' + X, 'unterschenkel_' + X, [s * 40, 90]]]; }),
  ]);
  const { K } = R, W = R.W_, an = R.an, T = new Tusche(stil, R.haut);
  const Z = {
    lid: 1, mundAuf: 0, blick: [0, 0], dreh: 0, wind: 0, windY: 0, braue: { hoch: 0.2, zorn: 0 }, hoehle: 1, kiefer: 0, traenen: 0, nach2,
    hand: { L: 'locker', R: 'locker' }, daumen: { L: 1, R: 1 }, arm: { L: 'hinter', R: 'hinter' }, bein: { L: 0, R: 0 }, fuss: { L: 1, R: 1 }, atem: 0, stock, geige: 0, hutWinkel: 0,
  };
  const rumpf = (p) => {
    const t = Math.min(1, Math.max(0, (p[1] - 1150) / 230)), a = an('becken', p), b = an('bauch', p), c = an('brust', p);
    const w1 = Math.max(0, 1 - 2 * t), w3 = Math.max(0, 2 * t - 1), w2 = 1 - w1 - w3;
    return [a[0] * w1 + b[0] * w2 + c[0] * w3, a[1] * w1 + b[1] * w2 + c[1] * w3, p[2]];
  };
  const Rr = (l) => l.map(rumpf), sp = (l, s) => l.map(([u, v, e]) => [s * u, v, e]);
  const anz = () => (Z.nach2 ? { h: 0xd8d2c0, s: 0xa8a090, r: 0xc2bca8, l: 0x6a6450, g: 0xffffff } : C.anzug);

  // ---------- Bein: dünne Hose, spitzer Schuh ----------
  function bein(s) {
    const X = s > 0 ? 'L' : 'R', h = W['oberschenkel_' + X].p, k = W['unterschenkel_' + X].p, f = W['fuss_' + X], bl = Z.fuss[X];
    const fp = ([u, v, e]) => { const q = dreh([u * s * bl, v], f.a); return [f.p[0] + q[0], f.p[1] + q[1], e]; };
    const bn = rohr([h, k, f.p], [[0, 46], [0.3, 36], [0.5, 31], [0.55, 30], [0.62, 33], [0.85, 24], [1, 21]], 30, 0.2);
    const sh = T.form([kurve([[-24, 12], [24, 12], [30, -14], [60, -30], [120, -44], [150, -62], [140, -88], [90, -92], [-24, -88], [-28, -50]].map(fp))], C.schuh, { d: 8, kontur: 6, schraff: false });
    T.linie([[-26, -84], [60, -88], [140, -86]].map(fp), 5, 0x040306, { ref: sh }); T.linie([[30, -14], [70, -34], [126, -48]].map(fp), 3, F.anzugL, { ref: sh }); T.linie([[60, -36], [118, -58]].map(fp), 6, F.anzugH, { ref: sh, a: 0.5, e: 0.5 });
    const r = T.form(bn.polys, anz(), { d: 14 });
    const Q = entlang(k, f.p, s), O = entlang(h, k, s);
    T.linie([Q(0.04, -20), Q(0.08, 0), Q(0.05, 20)], 3, anz().l, { ref: r, a: 0.5, e: 0.5 }); T.falte(r, [O(0.5, 26), O(0.7, 16), O(0.9, 20)], 12, anz()); T.falte(r, [Q(0.3, -18), Q(0.5, -10), Q(0.7, -16)], 10, anz());
    T.linie([O(0.1, -s * 36), O(0.5, -s * 30), O(0.95, -s * 26)], 3, anz().l, { ref: r, a: 0.6, e: 0.6 });               // Bügelfalte
    T.linie([O(0.2, s * 34), O(0.6, s * 28)], 5, anz().g, { ref: r, a: 0.5, e: 0.5 });
    T.linie([Q(0.97, 20), Q(1.0, 0), Q(0.97, -20)], 3, 0x6a6048, { ref: r, a: 1, e: 1 });                              // Hosensaum, darunter schaut ein Stück Knochen
  }

  // ---------- Hände aus Knochen ----------
  function hand(X) {
    const s = X === 'L' ? 1 : -1;
    const hz = handZeichnen(T, { w: W['hand_' + X], s, g: 0.98, art: Z.hand[X], daumen: Z.daumen[X], arm: [], C: C.bein, hautL: F.beinL, nagel: F.beinH, haut: F.bein, FR: [3.9, 4.1, 3.9, 3.5] });
    // Knochenfinger: Gelenkknöpfe an jedem Fingerglied, Mittelhandknochen, Daumenknochen
    const H = HAND[Z.hand[X]] ?? HAND.locker, { P } = hz, kn = (q, r = 5.4) => { const p = P(q); T.form([ellipse(p[0], p[1], r, r)], C.bein, { d: 1.4, kontur: 3, schraff: false }); };
    for (const f of H.f) for (let j = 0; j < f.length; j++) kn(f[j], j === 0 ? 6.4 : 5.2);
    for (const q of H.d) kn(q, 6);
    for (const f of H.f) T.linie([[f[0][0] * 0.6, 8], [f[0][0], f[0][1] - 4]].map(P), 2.6, F.beinL, { a: 0.9, e: 0.9 });
  }
  function arm(X) {
    const s = X === 'L' ? 1 : -1, a = W['oberarm_' + X].p, e = W['unterarm_' + X].p, h = W['hand_' + X].p, O = entlang(a, e, s), U = entlang(e, h, s);
    hand(X);
    const wr = T.form([kapsel(U(0.9, 0), h, 10, 9)], C.bein, { d: 3, kontur: 3.6, schraff: false });                    // Handgelenkknochen
    T.linie([U(0.9, -3), U(0.98, 3)], 2, F.beinL, { ref: wr });
    const r = T.form(rohr([a, e, U(0.93, 0)], [[0, 38], [0.12, 40], [0.4, 29], [0.5, 31], [0.75, 25], [1, 22]], 30, 0.3).polys, anz(), { d: 12 });
    T.falte(r, [O(0.5, 24), O(0.6, 14), O(0.72, 18)], 9, anz()); T.falte(r, [U(0.3, -18), U(0.5, -14), U(0.7, -20)], 8, anz()); T.linie([O(0.1, s * 36), O(0.4, s * 28)], 5, anz().g, { ref: r, a: 0.5, e: 0.5 });
    const m = T.form([kurve([U(0.88, 26, 1), U(0.95, 0), U(0.88, -26, 1), U(0.985, -23, 1), U(1.02, 0), U(0.985, 23, 1)])], C.weiss, { d: 3, kontur: 3.6, schraff: false });   // weiße Manschette
    T.linie([U(0.93, 18), U(0.95, 0), U(0.93, -18)], 2, F.weissS, { ref: m });
  }

  // ---------- Rumpf: Frack, oranges Hemd, Halstuch mit Kristallen ----------
  function rumpfZeichnen() {
    const at = Z.atem * 4, hb = [[26, 1700], [58, 1688], [112, 1662], [122, 1580], [108 + at, 1440], [96, 1320], [92, 1210], [104, 1100], [100, 1050]];
    const r = T.form([kurve(Rr([...hb, ...sp(hb, -1).reverse()]))], anz(), { d: 18 });
    const hm = T.form([kurve(Rr([[-34, 1704, 1], [34, 1704, 1], [48, 1560], [34, 1380], [14, 1260], [0, 1200], [-14, 1260], [-34, 1380], [-48, 1560]]))], Z.nach2 ? C.weiss : C.hemd, { d: 8, kontur: 4.6, schraff: false });
    for (const v of [1580, 1480, 1380, 1290]) T.form([ellipse(...rumpf([0, v]).slice(0, 2), 4.6, 4.6)], Z.nach2 ? C.hell : C.gold, { d: 1, kontur: 2, schraff: false });
    T.linie(Rr([[0, 1700], [0, 1200]]), 2.6, Z.nach2 ? F.weissS : F.hemdL, { ref: hm, a: 0.6, e: 0.6 });
    for (const s of [-1, 1]) {
      const rev = T.form([kurve(Rr([[s * 36, 1710, 1], [s * 112, 1670], [s * 122, 1582], [s * 108, 1440], [s * 96, 1320], [s * 92, 1220], [s * 98, 1098], [s * 56, 1100, 1], [s * 24, 1210], [s * 16, 1290], [s * 40, 1386], [s * 52, 1560]]))], anz(), { d: 15, kontur: 5.4 });
      T.linie(Rr([[s * 38, 1708], [s * 52, 1560], [s * 40, 1388], [s * 16, 1292], [s * 24, 1210]]), 3.6, TINTE, { ref: rev, a: 1, e: 1 });
      T.linie(Rr([[s * 42, 1650], [s * 100, 1620]]), 3, anz().l, { ref: rev }); T.falte(rev, Rr([[s * 100, 1500], [s * 90, 1400], [s * 84, 1300]]), 13, anz()); T.falte(rev, Rr([[s * 94, 1210], [s * 80, 1130]]), 10, anz());
      T.linie(Rr([[s * 56, 1610], [s * 70, 1540], [s * 62, 1460]]), 5, anz().g, { ref: rev, a: 0.5, e: 0.5 });
      // Frackschoß: tiefe Kante unten
      T.linie(Rr([[s * 98, 1096], [s * 80, 1080], [s * 58, 1100]]), 2.6, anz().l, { ref: rev });
    }
    return r;
  }
  function halstuch() {
    const k = W.kopf, b = W.brust, p = an('brust', [0, 1672]);
    const t = T.form([kurve([[p[0] - 44, p[1] + 22, 1], [p[0] + 44, p[1] + 22, 1], [p[0] + 30, p[1] - 46], [p[0] + 20, p[1] - 150], [p[0], p[1] - 176], [p[0] - 20, p[1] - 150], [p[0] - 30, p[1] - 46]])], C.tuch, { d: 7, kontur: 4.6, schraff: false });
    T.falte(t, [[p[0] - 24, p[1] + 8], [p[0] - 10, p[1] - 60], [p[0] - 8, p[1] - 130]], 7, C.tuch); T.falte(t, [[p[0] + 24, p[1] + 8], [p[0] + 12, p[1] - 70]], 6, C.tuch);
    const kn = T.form([ellipse(p[0], p[1] - 30, 26, 22)], C.tuch, { d: 5, kontur: 4.4, schraff: false });
    for (const [dx, dy, r] of [[0, -26, 9], [-16, -42, 6], [16, -40, 6]]) { const c = T.form([kurve([[p[0] + dx, p[1] + dy + r * 1.4], [p[0] + dx + r, p[1] + dy], [p[0] + dx, p[1] + dy - r * 1.4], [p[0] + dx - r, p[1] + dy]])], C.kristall, { d: 2, kontur: 2.6, schraff: false }); T.linie([[p[0] + dx - 2, p[1] + dy + 4], [p[0] + dx + 1, p[1] + dy - 2]], 2, 0xffffff, { ref: c }); }
    void kn; void k; void b;
  }

  // ---------- Kopf ----------
  const KG = 1.0;
  let P, G, H, si;
  function kopfLage() {
    const w = W.kopf, co = Math.cos(Z.dreh); si = Math.sin(Z.dreh);
    P = ([u, v, e]) => { const q = dreh([u * KG, v * KG], w.a); return [w.p[0] + q[0], w.p[1] + q[1], e]; };
    G = ([u, v, e], vor = 0) => P([u * co + (Math.sqrt(Math.max(0, 1 - (u / 100) ** 2)) * 80 + vor) * si * 0.9, v, e]);
    H = ([u, v, e]) => P([u + si * 14, v, e]);
  }
  function afro(r = 210, cy = 285) {                                                                   // Wolke mit Locken-Buckeln
    const a = Z.nach2 ? 0.7 : 1, rr = r * a, n = 36, pts = [];
    for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, rad = rr * (1 + 0.045 * Math.sin(t * 7) + 0.03 * Math.sin(t * 13 + 1)); pts.push([Math.cos(t) * rad * 1.02, cy * (Z.nach2 ? 0.8 : 1) + Math.sin(t) * rad]); }
    return pts;
  }
  function kopfHinten() {
    const pts = afro().map(([u, v]) => H([u - si * 30, v])), rf = T.form([kurve(pts)], C.afro, { kontur: 7, d: 16, schraff: false });
    for (const [c, rad, a0, a1] of [[[0, 285], 168, 0.3, 1.4], [[0, 285], 168, 1.7, 2.8], [[0, 285], 120, 0.5, 1.2], [[0, 285], 140, 3.4, 4.3], [[0, 285], 140, 5.2, 6]]) {
      const l = Array.from({ length: 8 }, (_, i) => { const t = a0 + (a1 - a0) * i / 7; return H([Math.cos(t) * rad, c[1] + Math.sin(t) * rad * 0.96]); }); T.linie(l, 6, F.afroL, { ref: rf, a: 0.2, e: 0.2 });
    }
    for (const [u, v] of [[-120, 360], [130, 330], [-60, 450], [90, 440], [0, 480]]) T.linie([H([u, v]), H([u + 22, v + 8]), H([u + 30, v - 10]), H([u + 12, v - 18])], 4.4, F.afroH, { ref: rf, a: 0.5, e: 0.5 });
    // Halswirbel
    for (let i = 0; i < 3; i++) { const p = P([0, -20 + i * 22 - 30]); T.form([ellipse(p[0], p[1], 20 - i * 2, 11)], C.bein, { d: 2, kontur: 3.4, schraff: false }); }
  }
  function hoehle(s) {
    const cx = s * 40, cy = 130, hz = Z.hoehle, { zorn, hoch } = Z.braue, g = (q) => q.map((p) => G(p));
    if (hz === 'bogen') { T.linie(g([[cx - 28, cy - 6], [cx - 12, cy + 18], [cx, cy + 22], [cx + 12, cy + 18], [cx + 28, cy - 6]]), 9, F.hoehle, { a: 0.4, e: 0.4 }); return; }   // lachend: Höhle zu einem Bogen zusammengekniffen
    const rx = 27 * (0.9 + 0.1 * hz), ry = 32 * hz * Math.max(0.15, Math.min(1.1, Z.lid)) + 2, inn = -s;
    const ps = []; for (let i = 0; i < 32; i++) { const t = i / 32 * Math.PI * 2, u = cx + rx * Math.cos(t), v = cy + ry * Math.sin(t), innen = (cx - u) * s / rx; const lid = zorn > 0 ? v - Math.max(0, Math.sin(t)) * zorn * (3 + 9 * innen) : v + (zorn < 0 ? Math.max(0, Math.sin(t)) * zorn * 5 * (innen < 0 ? 1 : -0.4) : 0); ps.push([u, t < Math.PI ? lid : v]); }
    void inn; void hoch;
    const r = T.flaeche([g(ps)], { farbe: F.hoehle, kontur: 4.2 });
    T.clip(r, g(ellipse(cx - s * 5, cy + ry * 0.35, 6, 7)), 0x2a2a44, { alpha: 0.9 }); T.clip(r, g(ellipse(cx - s * 7, cy + ry * 0.5, 2.6, 3)), 0xffffff);
    if (Z.traenen > 0) { const n = Z.traenen, t = T.flaeche([kurve(g([[cx - 8, cy - ry], [cx + 8, cy - ry], [cx + 10, cy - 60 * n], [cx + 6, cy - 100 * n], [cx - 6, cy - 100 * n], [cx - 10, cy - 60 * n]]))], { farbe: F.traene, kontur: 2.6 }); T.linie(g([[cx - 3, cy - ry - 8], [cx - 4, cy - 90 * n]]), 3, 0xffffff, { ref: t }); }
  }
  function schaedel() {
    const kf = Z.mundAuf * 40 + Z.kiefer;
    const sch = [[0, 244], [52, 236], [88, 204], [98, 152], [92, 112], [80, 90], [70, 72], [58, 62], [-58, 62], [-70, 72], [-80, 90], [-92, 112], [-98, 152], [-88, 204], [-52, 236]];
    const r = T.form([kurve(sch.map((p) => P([p[0] + si * 16, p[1]])))], C.bein, { d: 15 });
    const l = (q, b, f = TINTE, o = {}) => T.linie(q.map((p) => G(p)), b, f, { ref: r, ...o });
    for (const s of [-1, 1]) {                                                                          // Wangenknochen und Schläfe
      l([[s * 94, 108], [s * 84, 84], [s * 66, 68]], 3.4, F.beinL, { a: 0.4, e: 0.4 }); l([[s * 64, 96], [s * 56, 76]], 3, F.beinS, { a: 0.4, e: 0.4 });
      l([[s * 70, 190], [s * 88, 160]], 5, F.beinH, { a: 0.3, e: 0.3 });
    }
    l([[-46, 214], [-34, 196], [-42, 182], [-26, 166], [-34, 150]], 3.6, TINTE, { a: 0.9, e: 0.4 });     // Riss an der RECHTEN Stirnseite (Bild links)
    l([[-30, 190], [-18, 198]], 2.2, F.beinL, { a: 0.9, e: 0.9 });
    hoehle(-1); hoehle(1);
    T.flaeche([kurve([[0, 82], [-12, 100], [-12, 114, 1], [0, 106], [12, 114, 1], [12, 100]].map((p) => G(p, 6)))], { farbe: F.hoehle, kontur: 3 });      // Nasenöffnung, umgekehrtes Herz
    // Zähne oben (fest) – ein weißes Band mit 10 Zähnen
    const oz = T.flaeche([kurve([[-54, 62, 1], [54, 62, 1], [52, 40], [-52, 40]].map((p) => G(p)))], { farbe: F.zahn, kontur: 4 });
    for (let i = -4; i <= 4; i++) T.linie([G([i * 11 + 5.5, 62]), G([i * 11 + 5.5, 40])], 2.2, F.beinL, { ref: oz, a: 0.8, e: 0.8 });
    T.linie([G([-52, 62]), G([0, 63]), G([52, 62])], 3, F.beinL, { ref: oz, a: 0.5, e: 0.5 });
    // Unterkiefer (klappt nach unten)
    const kj = T.form([kurve([[-56, 66, 1], [-52, 22 - kf * 0.2], [-34, -8 - kf], [0, -18 - kf, 1], [34, -8 - kf], [52, 22 - kf * 0.2], [56, 66, 1]].map((p) => P([p[0] + si * 14, p[1] - (p[1] < 40 ? 0 : 0) * 0, p[2]])))], C.bein, { d: 9, kontur: 5, schraff: false });
    const uz = T.flaeche([kurve([[-50, 42 - kf * 0.5, 1], [50, 42 - kf * 0.5, 1], [46, 20 - kf * 0.6], [-46, 20 - kf * 0.6]].map((p) => G(p)))], { farbe: F.zahn, kontur: 3.6 });
    for (let i = -3; i <= 3; i++) T.linie([G([i * 13, 42 - kf * 0.5]), G([i * 13, 20 - kf * 0.6])], 2.2, F.beinL, { ref: uz, a: 0.8, e: 0.8 });
    if (kf > 6) T.flaeche([kurve([[-48, 40 - kf * 0.5, 1], [48, 40 - kf * 0.5, 1], [44, 22], [0, 18], [-44, 22]].map((p) => G(p)))], { farbe: F.hoehle, kontur: 0 });   // dunkler Mundraum zwischen den Zahnreihen
    void kj;
    // Stirnfransen des Afros liegen über der Schädeldecke
    const af = T.form([kurve([[-112, 190, 1], [-104, 250], [-60, 292], [0, 300], [60, 292], [104, 250], [112, 190, 1], [92, 214], [58, 222], [30, 212], [0, 224], [-30, 212], [-58, 222], [-92, 214]].map((p) => H([p[0] + si * 10, p[1], p[2]])))], C.afro, { kontur: 5, d: 9, schraff: false });
    T.linie([[-70, 250], [-40, 230]].map(H), 3.6, F.afroH, { ref: af, a: 0.4, e: 0.4 });
  }
  function hut() {
    const N = ([u, v, e]) => { const q = dreh([u, v - 440], Z.hutWinkel); return H([q[0], q[1] + 440, e]); }, n = (q) => q.map(N);
    const kr = T.form([kurve(n([[-124, 446, 1], [-110, 466], [-50, 476], [0, 478], [50, 476], [110, 466], [124, 446, 1], [100, 430], [0, 424], [-100, 430]]))], C.anzug, { d: 9, kontur: 5.6 });
    T.linie(n([[-112, 446], [-70, 436], [-20, 432]]), 4, F.anzugH, { ref: kr, a: 0.6, e: 0.6 });
    const kp = T.form([kurve(n([[-82, 446, 1], [-86, 520], [-90, 608, 1], [-50, 616], [0, 618], [50, 616], [90, 608, 1], [86, 520], [82, 446, 1], [40, 432], [0, 428], [-40, 432]]))], C.anzug, { d: 15, kontur: 5.6 });
    T.linie(n([[-74, 596], [-72, 520], [-72, 460]]), 6, F.anzugH, { ref: kp, a: 0.5, e: 0.5 }); T.linie(n([[-90, 602], [0, 614], [90, 602]]), 3, F.anzugL, { ref: kp, a: 0.8, e: 0.8 });
    if (!Z.nach2) { const bd = T.form([kurve(n([[-83, 446, 1], [-84, 486, 1], [-40, 480], [0, 478], [40, 480], [84, 486, 1], [83, 446, 1], [40, 432], [0, 428], [-40, 432]]))], C.band, { d: 5, kontur: 4.4, schraff: false }); T.linie(n([[-76, 476], [-40, 472], [0, 470]]), 3, 0xc090f0, { ref: bd }); }
  }

  // ---------- Geige, Bogen, Stock ----------
  function geige() {
    const c = an('brust', [64, 1640]), s = W.hand_L.p;                                                    // Geigenkörper unter dem Kinn, Hals zur linken Hand
    const ang = Math.atan2(s[1] + 20 - c[1], s[0] + 50 - c[0]), P2 = ([u, v]) => { const q = dreh([u, v], ang); return [c[0] + q[0], c[1] + q[1]]; };
    const kv = T.form([kapsel(P2([40, 0]), P2([300, 0]), 14, 12)], C.holz, { d: 4, kontur: 5, schraff: false });                  // Hals
    T.form([ellipse(...P2([320, 0]), 22, 17, ang)], C.holz, { d: 3, kontur: 4.6, schraff: false });                              // Schnecke
    const kb = T.form([kurve([[-86, 0], [-76, 36], [-56, 44], [-44, 26], [-40, 16], [-42, 12], [-48, -24], [-62, -44], [-86, -36], [-100, -10]].map(P2).reverse().concat([]))], C.holz, { d: 9, kontur: 5.4, schraff: false });
    T.form([kurve([[-92, 0, 1], [-86, 40], [-56, 54], [-36, 30], [-26, 10], [-34, -10], [-50, -34], [-60, -52], [-92, -44], [-104, -14]].map(P2))], C.holz, { d: 10, kontur: 5.4, schraff: false });
    for (const q of [[-60, 18], [-60, -14]]) T.linie([P2([q[0] - 16, q[1]]), P2([q[0] + 14, q[1] - 2])], 2.2, 0x3a1c08, { a: 1, e: 1 });                  // f-Löcher
    T.linie([P2([-70, 0]), P2([320, 0])], 2, 0xe8e0d0, { a: 1, e: 1 }); T.linie([P2([-70, 6]), P2([320, 6])], 1.8, 0xe8e0d0, { a: 1, e: 1 });
    void kv; void kb;
    // Bogen: vom Frosch in der rechten Hand über die Saiten
    const h = W.hand_R.p, tip = P2([-24, 0]), B0 = [h[0] - 30, h[1] + 10];
    T.linie([B0, tip], 11, TINTE, { a: 1, e: 1 }); T.linie([B0, tip], 6, F.bogen, { a: 1, e: 1 }); T.linie([[B0[0] + 6, B0[1] - 9], [tip[0] + 2, tip[1] - 8]], 3, F.haar, { a: 1, e: 1 });
  }
  function stockZeichnen() {
    const h = W.hand_R.p, a = W.hand_R.a, t = [h[0] + Math.sin(-a) * -80, 0];
    const kopf = [h[0] + dreh([0, 70], a)[0], h[1] + dreh([0, 70], a)[1]], fuss = [kopf[0] + 30, 92];
    void t;
    const sh = T.form([kapsel(fuss, kopf, 8, 9)], C.stock, { d: 3, kontur: 4.4, schraff: false });
    T.linie([[fuss[0] + 4, fuss[1] + 40], [kopf[0] + 3, kopf[1] - 20]], 3, 0xc090f0, { ref: sh, a: 0.5, e: 0.5 });
    const kn = T.form([ellipse(kopf[0], kopf[1] + 16, 22, 22)], C.gold, { d: 4, kontur: 4.4, schraff: false }); T.linie([[kopf[0] - 12, kopf[1] + 24], [kopf[0] - 6, kopf[1] + 32]], 3, 0xfff0a0, { ref: kn });
    T.form([kapsel(fuss, [fuss[0] - 1, 98], 9, 7)], C.gold, { d: 1, kontur: 3, schraff: false });
  }

  // ---------- Zusammensetzen ----------
  function zeichne() {
    kopfLage(); T.beginne();
    const lage = (o) => ['R', 'L'].filter((X) => Z.arm[X] === o);
    kopfHinten();
    for (const X of lage('ganz_hinten')) arm(X);
    for (const s of Z.bein.L >= Z.bein.R ? [-1, 1] : [1, -1]) bein(s);
    rumpfZeichnen(); halstuch();
    if (Z.stock && !Z.geige) stockZeichnen();
    for (const X of lage('hinter')) arm(X);
    schaedel(); hut();
    if (Z.geige) geige();
    for (const X of lage('vor')) arm(X);
    T.ende();
  }
  const nullen = (Z0, K0) => {
    for (const n in K0) K0[n].rotation.z = 0; K0.becken.position.set(0, 1070, 0);
    Object.assign(Z0, { arm: { L: 'hinter', R: 'hinter' }, fuss: { L: 1, R: 1 }, hand: { L: 'locker', R: 'locker' }, daumen: { L: 1, R: 1 }, bein: { L: 0, R: 0 }, geige: 0, hutWinkel: 0 });
  };
  const fig = machFig(R, Z, {
    name: 'brook_plus', GES, POSEN, MASSE, GRENZEN, zeichne, T, F, nullen,
    setzeGesicht: (g) => Object.assign(Z, { braue: { hoch: g.hoch, zorn: g.zorn }, hoehle: g.hoehle, kiefer: g.kiefer, traenen: g.traenen ?? 0 }),
  });
  fig.fussY = 90; fig.hoehePx = 2260; fig.filmMassstab = 0.8;
  return fig;
}

export const POSEN = {
  stehen(fig, Z, K) { K.kopf.rotation.z = 0.03; fig.stelle('L', [78, 90]).stelle('R', [-78, 90]).greife('L', [150, 1000], 0.1).greife('R', [-150, 1000], -0.1); if (Z.stock) { fig.greife('R', [-170, 1000], -0.1); } },
  geige(fig, Z, K) {                                                    // spielt: Geige unter dem Kinn, linke Hand am Hals, rechter Arm streicht den Bogen, Kopf auf der Geige
    Z.geige = 1; K.brust.rotation.z = -0.05; K.hals.rotation.z = 0.08; K.kopf.rotation.z = 0.16; fig.stelle('L', [96, 90]).stelle('R', [-96, 90]);
    fig.greife('L', [300, 1500], 1.6, { knick: -1 }); Z.hand.L = 'faust'; Z.arm.L = 'vor'; fig.greife('R', [-130, 1360], -0.4, { knick: 1 }); Z.arm.R = 'vor'; Z.hand.R = 'faust';
  },
  verbeugen(fig, Z, K) {                                                // elegante Verbeugung: Oberkörper kippt zur Seite, Kopf tief, rechter Arm vor dem Bauch, linker zurück
    K.bauch.rotation.z = 0.1; K.brust.rotation.z = 0.22; K.hals.rotation.z = 0.1; K.kopf.rotation.z = 0.2; Z.hutWinkel = 0.08; fig.stelle('L', [78, 90]).stelle('R', [-78, 90]);
    fig.greife('R', [-10, 1230], -1.4, { knick: 1 }); Z.arm.R = 'vor'; Z.hand.R = 'offen'; fig.greife('L', [200, 1000], 0.2, { knick: 1 });
  },
  lachen(fig, Z, K) {                                                   // „Yohohoho“: Kopf in den Nacken, Hand am Hut, andere Hand am Bauch, Knie leicht gebeugt
    K.brust.rotation.z = -0.06; K.hals.rotation.z = -0.1; K.kopf.rotation.z = -0.2; fig.stelle('L', [96, 90]).stelle('R', [-96, 90]);
    fig.greife('R', [-120, 1220], -1.2, { knick: 1 }); Z.arm.R = 'vor'; Z.hand.R = 'faust'; fig.greife('L', [250, 1300], 1.0, { knick: -1 }); Z.arm.L = 'vor'; Z.hand.L = 'offen'; sanft(K, 'L');
  },
};
