// felsen.js – nackter, hoher, steiler Felsen mitten im Meer (kein Baum, kein Wasser, kein Weg nach unten). Oben eine kleine
// flache Platte für zwei Figuren (Kind links, Mann rechts). Rundum nur Horizont, Meer und Himmel (Einsamkeit).
// Der Ort ist sehr groß (3800 × 6600, y von −3800 bis 2800), alle Schichten haben Parallaxe 1, damit er in zwei Größen passt:
//   nah:  Kamera kx 540, ky 960, zoom 1    (Platte füllt das Bild, Figuren Maßstab 0,5–0,6)
//   weit: Kamera kx 540, ky −700, zoom 0,34 (ganzer Felsen klein im riesigen Meer, Horizont oben)
// Optionen: zeit: 'tag' (Standard, grelles Blau) | 'abend' (Sonnenuntergang, Sonne am Horizont, Lichtbahn) | 'nacht' (Sterne,
//   Mond, Mondbahn);  schiff: 1 = fernes Segelschiff am Horizont (fährt langsam nach links).
//   grat: 1 = hoher Felsgrat mitten auf der Platte (x 440–650, bis y ≈ 1005, Ebene 55: Figuren davor), trennt Kind- und Jeff-Seite.
//   breit: 1 = Felsen und Platte um den Faktor 1,26 breiter (Platte x ≈ −77 … 1162). Beide Standard AUS (dann Bild für Bild wie bisher).
// Anker: kind, jeff (Standpunkte auf der Platte), platte_mitte, kante (rechte Kante der Platte), kante_links, fuss (Felsfuß
//   an der Wasserlinie), horizont, gestirn (Sonne/Mond), schiff.
// Bewegung: alle Wellenbänder wogen, Lichtbahn glitzert, Gischt spritzt am Felsfuß, Schaum wogt, Wolken ziehen, Möwen fliegen
//   (nicht nachts), Sterne funkeln (nachts), Schiff fährt und schaukelt.
import { Ort, himmel, wolkenZug, voegel, wellen, sterne, stein, klumpen, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

const ZEITEN = {
  tag: {
    himmel: [0xc4ecf8, 0x92dbf7, 0x5cc2f3, 0x30a4ec, 0x1c88e0, 0x1574d0], see: [0x45b8e4, 0x0e5cae], schaum: 0xffffff, glanz: 0xffffff, glanzN: 0.5,
    gestirn: [880, 1640, 78], scheibe: 0xfffbe0, schein: 0xffffff, wolke: 0xffffff, wolkeS: 0x9fc0e4, ton: null,
  },
  abend: {
    himmel: [0xffd67c, 0xffab5e, 0xf57f68, 0xcc5e90, 0x86509e, 0x4c448e], see: [0xe08a7e, 0x2c3878], schaum: 0xffe6d4, glanz: 0xffd060, glanzN: 1.6,
    gestirn: [540, 905, 150], scheibe: 0xfff0a8, schein: 0xffe08a, wolke: 0xffb89a, wolkeS: 0xc0628c, ton: [0xc8503c, 0.22],
  },
  nacht: {
    himmel: [0x2a4484, 0x1f3470, 0x18285c, 0x111d48, 0x0c1538, 0x090f2c], see: [0x2c4e90, 0x0c1a44], schaum: 0xc4d4f0, glanz: 0xe4ecff, glanzN: 1.3,
    gestirn: [560, 1500, 92], scheibe: 0xf4f2e0, schein: 0xbfd0ff, wolke: 0x34467c, wolkeS: 0x1c2854, ton: [0x16286a, 0.46],
  },
};

export function baue(b, opt = {}) {
  const zeit = ZEITEN[opt.zeit] ? opt.zeit : 'tag', Z = ZEITEN[zeit];
  const ort = new Ort(b, { breite: 3800, hoehe: 6600, y0: -3800, boden: 575 });
  const X0 = ort.x0 - 100, X1 = ort.x1 + 100, HY = 900, YU = -3950, FUSS = -2440, rz = zufall(77);
  const F = (hex) => (Z.ton ? mische(hex, Z.ton[0], Z.ton[1]) : hex);
  const [gx, gy, gr] = Z.gestirn;

  // ---------- Himmel, Sterne, Sonne/Mond ----------
  const s0 = ort.schicht(0, 1), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0, X1, HY - 60, 2900, Z.himmel);
  if (zeit === 'nacht') { sterne(m0, X0, HY + 40, X1, 2850, 420, { seed: 5 }); sterne(m0, -200, 1000, 1300, 1900, 60, { seed: 9 }); }
  for (const [k, a] of [[3.4, 0.08], [2.4, 0.12], [1.6, 0.18], [1.22, 0.3]]) m0.flach(ellipse(gx, gy, gr * k, gr * k, 0, 48), Z.schein, { alpha: a });
  if (zeit === 'abend') for (const [k, a] of [[9, 0.1], [6, 0.12]]) m0.flach(ellipse(gx, gy, gr * k, gr * k * 0.42, 0, 48), 0xffe9a0, { alpha: a });
  m0.flach(ellipse(gx, gy, gr + 4, gr + 4, 0, 48), mische(Z.scheibe, 0xd08a40, zeit === 'nacht' ? 0.0 : 0.5));
  m0.flach(ellipse(gx, gy, gr, gr, 0, 48), Z.scheibe);
  if (zeit === 'nacht') for (const [dx, dy, r] of [[-30, 22, 20], [26, -14, 14], [-6, -40, 10], [38, 34, 9], [-44, -18, 8]]) m0.flach(ellipse(gx + dx, gy + dy, r, r * 0.9, 0, 16), 0xd2d2c8);
  if (zeit === 'tag') for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; m0.flach([[gx + Math.cos(a - 0.05) * gr * 1.35, gy + Math.sin(a - 0.05) * gr * 1.35], [gx + Math.cos(a) * gr * (i % 2 ? 2.0 : 2.5), gy + Math.sin(a) * gr * (i % 2 ? 2.0 : 2.5)], [gx + Math.cos(a + 0.05) * gr * 1.35, gy + Math.sin(a + 0.05) * gr * 1.35]], 0xffffff, { alpha: 0.5 }); }

  // ---------- ferne Wolken (ziehen), Möwen ----------
  const wl = [];
  for (let i = 0; i < 16; i++) { const fern = i < 9; wl.push({ x: X0 + rz() * (X1 - X0), y: fern ? HY + (zeit === 'abend' ? 190 : 20) + rz() * 130 : 1250 + rz() * 1300, b: fern ? 260 + rz() * 360 : 420 + rz() * 420, h: fern ? 50 + rz() * 50 : 110 + rz() * 80, v: fern ? 5 + rz() * 5 : 10 + rz() * 10, seed: i + 2 }); }
  wolkenZug(ort, ort.schicht(3, 1), wl, { kontur: 2.5, farbe: Z.wolke, schattenFarbe: Z.wolkeS });
  if (zeit !== 'nacht') {
    voegel(ort, ort.schicht(6, 1), { n: 12, y0: 1000, y1: 1800, groesse: 24, v: 66, kontur: 2, seed: 14, farbe: F(0xffffff) });
    voegel(ort, ort.schicht(7, 1), { n: 9, y0: -1900, y1: 500, groesse: 46, v: 90, kontur: 3, seed: 23, farbe: F(0xffffff), richtung: -1 });
  }

  // ---------- Meer hinter dem Felsen: Wellenbänder, nach vorn immer größer ----------
  const s1 = ort.schicht(10, 1), m1 = s1.maler({ kontur: 2 });
  m1.flach(R(X0, YU, X1, HY), Z.see[0]);
  m1.linie([[X0, HY], [X1, HY]], 4, dunkler(Z.see[0], 0.28));
  const baender = [];
  for (let i = 0, d = 14, y = HY - 12; y > FUSS + 200; i++, d *= 1.32, y -= d) baender.push({ y, d, i });
  const nB = baender.length;
  for (const q of baender) {
    const k = Math.pow(q.i / (nB - 1), 0.75), amp = Math.min(62, 2 + q.d * 0.11), len = Math.min(820, 56 + q.d * 1.15);
    wellen(m1, X0, X1, q.y, mische(Z.see[0], Z.see[1], k * 0.82), { amp, len, yU: YU, kontur: Math.min(4.5, 1.2 + q.d * 0.012), versatz: q.i * 137, phase: q.i * 1.7, freq: 1.5 - k * 0.5, seed: q.i + 3, schaum: Z.schaum, schaumB: Math.max(2, amp * 0.16) });
  }
  // Lichtbahn von Sonne/Mond (glitzert)
  const mg = s1.maler({ kontur: 0 });
  mg.wiege((x, y) => [14, 0, x * 0.045 + y * 0.02, 2.6]);
  for (const q of baender) {
    const n = Math.round((3 + q.i * 0.8) * Z.glanzN), tief = HY - q.y;
    for (let j = 0; j < n; j++) {
      const br = (zeit === 'tag' ? 240 : 90) + tief * 0.3, x = gx + (rz() + rz() - 1) * br, y = q.y - rz() * q.d * 0.9, w = 16 + q.d * 0.22 * (0.5 + rz()), th = 2.5 + q.d * 0.02;
      mg.flach([[x - w, y], [x, y + th], [x + w, y], [x, y - th]], Z.glanz, { alpha: zeit === 'tag' ? 0.75 : 0.9 });
    }
  }
  mg.wiege(null);

  // ---------- fernes Schiff (Rettung) ----------
  if (opt.schiff) {
    const ss = ort.schicht(12, 1), ks = ss.knoten(), ms = ss.maler({ kontur: 2.5, eltern: ks });
    ms.teil([[-78, 0], [70, 0], [96, 30], [58, 26], [-60, 26], [-90, 40]], F(0x7a4a34), { glatt: 1 });
    ms.linie([[-80, 22], [86, 22]], 5, F(0xe8c45a));
    for (const [x, h] of [[-34, 150], [26, 124]]) { ms.rechteck(x - 3, 26, 6, h, F(0x5a3a2a), { kontur: 2 }); ms.teil([[x - 36, 50], [x + 40, 50], [x + 32, 26 + h * 0.52], [x - 28, 26 + h * 0.52]], F(0xfaf2de), { glatt: 1 }); ms.teil([[x - 26, 34 + h * 0.56], [x + 30, 34 + h * 0.56], [x + 22, 20 + h], [x - 18, 20 + h]], F(0xfaf2de), { glatt: 1 }); }
    ms.teil([[-31, 178], [-31, 196], [-70, 188]], F(0xd83c34), { kontur: 2 });
    const mb = ss.maler({ kontur: 0 }); mb.flach(R(-140, -40, 140, 2), Z.see[0]); mb.linie([[-120, 2], [-60, 6], [0, 2], [60, 6], [120, 2]], 4, Z.schaum);
    ort.jeBild((t) => { const x = 990 - 7 * t; ks.position.set(x, HY - 4 + Math.sin(t * 0.9) * 3, 0); ks.rotation.z = Math.sin(t * 0.7) * 0.03; mb.mesh.position.set(x, HY - 8, 0); });
  }

  // ---------- Felsen ----------
  const s3 = ort.schicht(30, 1), m3 = s3.maler({ kontur: 6 });
  const prof = [[545, 62, 1022], [500, 52, 1030], [440, 98, 988], [340, 116, 968], [120, 86, 1004], [-300, 40, 1062], [-800, -18, 1128], [-1300, -88, 1205], [-1750, -168, 1296], [-2100, -260, 1392], [-2330, -378, 1500], [-2700, -480, 1600]];
  const L = [], Rr = [];
  for (let i = 0; i < prof.length - 1; i++) {
    const [ya, la, ra] = prof[i], [yb, lb, rb] = prof[i + 1], n = Math.max(1, Math.round((ya - yb) / 95));
    for (let j = 0; j < n; j++) { const u = j / n, jit = i < 3 ? 6 : 46; L.push([la + (lb - la) * u + (j ? (rz() - 0.5) * jit : 0), ya + (yb - ya) * u]); Rr.push([ra + (rb - ra) * u + (j ? (rz() - 0.5) * jit : 0), ya + (yb - ya) * u]); }
  }
  L.push([prof.at(-1)[1], prof.at(-1)[0]]); Rr.push([prof.at(-1)[2], prof.at(-1)[0]]);
  const inter = (A, y) => { for (let i = 0; i < A.length - 1; i++) if (y <= A[i][1] && y >= A[i + 1][1]) { const u = (A[i][1] - y) / (A[i][1] - A[i + 1][1] || 1); return A[i][0] + (A[i + 1][0] - A[i][0]) * u; } return y > A[0][1] ? A[0][0] : A.at(-1)[0]; };
  const xl = (y) => inter(L, y), xr = (y) => inter(Rr, y);
  const FELS = F(0xb8805a), FELS_D = F(0x8a5644), FELS_H = F(0xdcae80), RISS = F(0x5e3a30);
  m3.teil([...L, ...Rr.slice().reverse()], FELS, {});
  // Schattenseite rechts (gezackte Grenze) und helle Lichtkante links
  const mitte = [], hellK = [];
  for (let y = 470; y >= -2700; y -= 110) { const w = xr(y) - xl(y); mitte.push([xl(y) + w * (0.6 + 0.05 * Math.sin(y / 170)) + (rz() - 0.5) * 50, y]); hellK.push([xl(y) + w * (0.1 + 0.03 * Math.sin(y / 120)) + (rz() - 0.5) * 26, y]); }
  const rechtsR = []; for (let y = -2700; y <= 470; y += 55) rechtsR.push([xr(y) - 3, y]);
  const linksR = []; for (let y = -2700; y <= 470; y += 55) linksR.push([xl(y) + 3, y]);
  m3.flach([...mitte.map(([x, y]) => [x - 52, y]), ...mitte.slice().reverse()], FELS_D, { art: 2 });
  m3.flach([...mitte, ...rechtsR], FELS_D);
  m3.flach([...hellK, ...linksR], FELS_H);
  // Schichtfugen, Risse, Vorsprünge
  for (let y = 300; y > -2300; y -= 110 + rz() * 150) {
    const a = xl(y) + 14, c = xr(y) - 14, u0 = rz() * 0.35, u1 = 0.6 + rz() * 0.4, n = 7, pl = [], nei = (rz() - 0.5) * 60;
    for (let j = 0; j <= n; j++) { const u = u0 + (u1 - u0) * (j / n); pl.push([a + (c - a) * u, y + nei * u + (rz() - 0.5) * 30]); }
    m3.linie(pl, [5, 2.5], RISS);
    if (rz() > 0.6) { const u = u0 + (u1 - u0) * (0.1 + rz() * 0.7), x = a + (c - a) * u, w = 60 + rz() * 110, yy = y + nei * u, hh = 14 + rz() * 16; m3.teil([[x, yy], [x + w * 0.4, yy + 12], [x + w, yy + 4], [x + w - 22, yy + hh + 10], [x + w * 0.5, yy + hh + 22], [x + 16, yy + hh]], mische(FELS, FELS_H, 0.45), { kontur: 3 }); m3.flach([[x + 6, yy - 2], [x + w, yy + 8], [x + w - 30, yy - 46], [x + 40, yy - 30]], FELS_D, { art: 3 }); }
  }
  for (let i = 0; i < 20; i++) {
    const y = 380 - rz() * 2500, x = xl(y) + 40 + rz() * (xr(y) - xl(y) - 80), n = 4 + Math.floor(rz() * 3), pl = [[x, y]];
    for (let j = 1; j <= n; j++) pl.push([pl[j - 1][0] + (rz() - 0.5) * 60, pl[j - 1][1] - 40 - rz() * 70]);
    m3.linie(pl, [6, 1.5], RISS);
  }
  for (let i = 0; i < 26; i++) { const y = 300 - rz() * 2500, x = xl(y) + 60 + rz() * (xr(y) - xl(y) - 160), w = 30 + rz() * 60; m3.teil([[x, y], [x + w, y + 6], [x + w * 0.8, y - w * 0.5], [x + w * 0.2, y - w * 0.42]], x > xl(y) + (xr(y) - xl(y)) * 0.6 ? F(0x744838) : F(0xa06e50), { kontur: 3 }); }
  // nasser Fuß mit Algenrand
  const nassL = [], nassR = [];
  for (let y = FUSS + 210; y >= -2700; y -= 50) { nassL.push([xl(y) + 3, y + (y > FUSS + 180 ? (rz() - 0.5) * 50 : 0)]); nassR.push([xr(y) - 3, y + (y > FUSS + 180 ? (rz() - 0.5) * 50 : 0)]); }
  const zack = []; for (let x = xl(FUSS + 200) + 20; x < xr(FUSS + 200) - 20; x += 46) zack.push([x, FUSS + 200 + (rz() - 0.3) * 70]);
  m3.flach([...nassL, ...nassR.reverse(), ...zack.slice().reverse()], F(0x5c4048));
  m3.linie([[xl(FUSS + 205) + 6, FUSS + 205], ...zack, [xr(FUSS + 205) - 6, FUSS + 205]], 16, F(0x4c8a5e));
  m3.linie([[xl(FUSS + 205) + 6, FUSS + 190], ...zack.map(([x, y]) => [x, y - 14]), [xr(FUSS + 205) - 6, FUSS + 190]], 5, F(0x356a48));
  // Platte oben: Stirnkante + Oberseite mit Rissen und kleinen Steinen
  const vorn = [[50, 548], [200, 538], [420, 544], [640, 536], [860, 544], [1034, 550]], hinten = [[985, 650], [760, 664], [520, 656], [300, 666], [108, 650]];
  m3.teil([...vorn, [1026, 498], [840, 486], [600, 494], [380, 484], [180, 492], [58, 500]], F(0xc8946a), { kontur: 5 });
  m3.flach([[640, 536], [860, 544], [1034, 550], [1026, 498], [840, 486], [620, 493]], FELS_D, { art: 2 });
  for (const x of [150, 330, 500, 720, 910]) m3.linie([[x, 540], [x + (rz() - 0.5) * 20, 512], [x + (rz() - 0.5) * 26, 490]], [4, 2], RISS);
  m3.teil([...vorn, ...hinten], F(0xe6be8e), { kontur: 5 });
  m3.flach([[700, 542], [860, 544], [1034, 550], [985, 650], [800, 662], [760, 600]], F(0xc89a72), { art: 2 });
  m3.flach([[108, 650], [300, 666], [520, 656], [760, 664], [985, 650], [960, 636], [760, 648], [520, 641], [300, 650], [130, 637]], F(0xf4d6a8));
  m3.linien([[[180, 560], [250, 584], [330, 580], [400, 612], [470, 606]], [[330, 580], [350, 548]], [[560, 640], [600, 610], [680, 600], [730, 570], [800, 574]], [[680, 600], [700, 636]], [[860, 620], [900, 596], [960, 600]], [[110, 620], [170, 610], [210, 628]], [[470, 560], [520, 572], [560, 558]]], 3.5, RISS);
  stein(m3, 150, 640, 84, 46, F(0xc09068), { kontur: 4, seed: 3 }); stein(m3, 916, 634, 104, 56, F(0xa87858), { kontur: 4, seed: 5 }); stein(m3, 560, 652, 56, 28, F(0xc89a72), { kontur: 3.5, seed: 8 });
  for (const [x, y, w] of [[250, 546, 22], [430, 552, 16], [640, 600, 18], [820, 556, 24], [366, 630, 20], [88, 560, 18], [1000, 566, 16], [720, 640, 14]]) stein(m3, x, y, w, w * 0.55, F(0xb08462), { kontur: 2.5, seed: x });

  // ---------- Optionen (Standard aus): breitere Platte, Felsgrat in der Mitte ----------
  if (opt.breit) { m3.mesh.scale.x = 1.26; m3.mesh.position.x = 540 * (1 - 1.26); }
  if (opt.grat) {
    const sg = ort.schicht(55, 1), mgr = sg.maler({ kontur: 6 }), zg = zufall(311);
    mgr.flach(ellipse(552, 590, 150, 18, 0, 28), RISS, { alpha: 0.3 });                                   // Kontaktschatten auf der Platte
    mgr.flach([[640, 600], [820, 588], [800, 572], [640, 580]], RISS, { alpha: 0.16 });                   // Schlagschatten nach rechts
    mgr.teil([[440, 596], [452, 700], [470, 790], [463, 870], [492, 950], [520, 1005], [548, 975], [572, 1000], [600, 930], [612, 840], [632, 760], [628, 680], [650, 598], [600, 584], [540, 580], [480, 586]], FELS, {});
    mgr.flach([[548, 973], [571, 996], [597, 930], [609, 840], [629, 760], [625, 680], [646, 600], [600, 587], [562, 585], [578, 700], [560, 800], [570, 900]], FELS_D, { art: 2 });
    mgr.flach([[583, 700], [625, 680], [646, 600], [600, 587], [575, 590]], FELS_D);
    mgr.flach([[444, 598], [455, 700], [473, 790], [466, 870], [494, 948], [519, 1000], [513, 940], [488, 870], [494, 790], [476, 700], [468, 602]], FELS_H);
    mgr.linien([[[500, 940], [520, 900], [512, 850], [536, 800]], [[470, 760], [510, 742], [548, 752], [590, 730]], [[480, 660], [520, 676], [570, 660], [612, 668]], [[536, 800], [560, 770]], [[505, 640], [498, 606]], [[590, 730], [600, 700]]], 3.5, RISS);
    mgr.teil([[524, 838], [566, 846], [556, 820], [532, 816]], mische(FELS, FELS_H, 0.45), { kontur: 3 });
    for (const [x, y, w] of [[428, 590, 34], [664, 592, 30], [610, 578, 20], [470, 580, 18]]) stein(mgr, x, y, w, w * 0.6, F(0xb08462), { kontur: 3, seed: Math.round(x + zg() * 9) });
  }

  // ---------- Schaum und Gischt am Felsfuß ----------
  const s4 = ort.schicht(34, 1), m4 = s4.maler({ kontur: 4 });
  if (opt.breit) { m4.mesh.scale.x = 1.26; m4.mesh.position.x = 540 * (1 - 1.26); }
  m4.wiege((x, y) => [10, 16, x * 0.012, 2.1]);
  const ks = []; for (let x = -470; x < 1600; x += 84) ks.push([x, FUSS + 66 + rz() * 44, 66 + rz() * 44, 40 + rz() * 34]);
  klumpen(m4, ks, Z.schaum, { kontur: 4, schatten: 7, schattenFarbe: mische(Z.schaum, Z.see[1], 0.35), n: 20 });
  m4.wiege(null);
  const gi = [];
  for (let i = 0; i < 18; i++) { const mq = s4.maler({ kontur: 3.5 }); klumpen(mq, [[0, 0, 26, 24], [20, 12, 16, 15], [-18, 10, 15, 14]], Z.schaum, { schatten: 4, schattenFarbe: mische(Z.schaum, Z.see[1], 0.3), schraffur: false, n: 14 }); gi.push({ mesh: mq.mesh, x: -400 + (i / 17) * 1900 + (rz() - 0.5) * 60, ph: rz(), g: 0.7 + rz() * 1.1, dx: rz() - 0.5, tp: 0.42 + rz() * 0.2 }); }
  ort.jeBild((t) => { for (const q of gi) { const u = (t * q.tp + q.ph) % 1, g = q.g * Math.sin(Math.PI * u) + 0.001; q.mesh.position.set(q.x + q.dx * u * 150, FUSS + 70 + Math.sin(Math.PI * u) * (130 + q.g * 210), 0); q.mesh.scale.set(g, g, 1); q.mesh.rotation.z = u * 2 + q.ph * 6; } });

  // ---------- Meer vor dem Felsfuß (Vordergrund der Weitaufnahme) ----------
  const s8 = ort.schicht(82, 1), m8 = s8.maler({ kontur: 5 });
  [[FUSS + 26, 58, 640], [FUSS - 300, 72, 820], [FUSS - 700, 88, 1020], [FUSS - 1160, 100, 1240]].forEach(([y, amp, len], i) => {
    wellen(m8, X0, X1, y, mische(Z.see[0], Z.see[1], 0.84 + i * 0.05), { amp, len, yU: YU, kontur: 5, versatz: i * 260 + 90, phase: i * 2.3 + 1, freq: 0.95 - i * 0.05, seed: 40 + i, schaum: Z.schaum, schaumB: amp * 0.15 });
  });

  return ort.fertig({
    kind: [300, 575], jeff: [790, 575], platte_mitte: [540, 575], kante: [1020, 550], kante_links: [62, 548], fuss: [540, FUSS],
    horizont: [540, HY], gestirn: [gx, gy], schiff: [990, HY], ...(opt.grat ? { grat: [545, 575] } : {}),
  }, { kamera: { nah: { kx: 540, ky: 960, zoom: 1 }, weit: { kx: 540, ky: -700, zoom: 0.34 } } });
}
