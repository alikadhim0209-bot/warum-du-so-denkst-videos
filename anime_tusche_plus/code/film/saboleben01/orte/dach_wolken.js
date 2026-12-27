// dach_wolken.js – Onigashima: riesiges Schädel-Dach mit zwei Hörnern, darüber Nachthimmel mit Gewitterwolken und Blitzen,
// Vollmond, Wolkenmeer darunter. Viel freier Himmel für den Drachen (anker `drache`), Kampfplatz = anker `dach_mitte`.
// Bewegt: Gewitterwolken ziehen, Blitze zucken (mit Wolkenleuchten), Wolkenmeer in 3 Tiefen, Mondhof, Wolkenfetzen jagen
// über das Dach, zerrissene Banner flattern, Staub/Splitter wehen, Fackeln flackern.
import { Zeichnung, Schwarm, schicht, himmel, gelaende, nebelBand, fels, sterne, flammenForm, flacker, ellipse, chaikin, rechteck, kapsel, strich, zuf, wuerfel, dunkel, hell, mixHex, bruch, klemme, XA, XB, YA } from './bau_ort2.js';

/** Wolkenbank: Buckelreihe von x0 bis x1 auf Höhe y, darunter gefüllt. */
export function wolkenbank(z, x0, x1, y, h, seed, hex, licht, o = {}) {
  const L = [], W = wuerfel(seed);
  for (let x = x0; x <= x1; x += h * 1.1) L.push(ellipse(x + W(-0.3, 0.3) * h, y + W(-0.25, 0.3) * h, h * W(0.9, 1.5), h * W(0.6, 1.0), 0, 20));
  z.union(L, hex, { k: o.k }); z.fre(x0 - h * 2, y - (o.tief ?? 3000), x1 - x0 + h * 4, (o.tief ?? 3000) - h * 0.2, hex, o.hex2 ? { hex2: o.hex2, v0: y, v1: y - (o.tiefV ?? 500) } : {});
  if (licht != null) for (const e of L) { const c = [(e[0][0] + e[10][0]) / 2, (e[0][1] + e[10][1]) / 2], rx = (e[0][0] - e[10][0]) / 2, ry = Math.abs(e[5][1] - e[15][1]) / 2; z.f(ellipse(c[0] - rx * 0.2, c[1] + ry * 0.36, rx * 0.62, ry * 0.42, 0, 16), licht, { a: o.la ?? 1 }); }
  return z;
}
function blitz(seed, len) {
  const z = new Zeichnung({ k: 0 }), W = wuerfel(seed), pl = [[0, 0]];
  let x = 0, y = 0; while (y > -len) { x += W(-70, 70); y -= W(50, 110); pl.push([x, y]); }
  const ast = pl.slice(2, 5).map(([px, py], i) => [px + (i + 1) * W(30, 60), py - i * 30]);
  z.f(strich(pl, 54, 2), 0xcfc8ff, { a: 0.3 }); z.f(strich(ast, 30, 2), 0xcfc8ff, { a: 0.3 });
  z.f(strich(pl, 16, 2), 0xfffbe8); z.f(strich(ast, 9, 2), 0xfffbe8);
  return z;
}

export function baue(b, opt = {}) {
  const kf = 0x16142a, knochen = 0xb4aec8, knochenD = 0x7e789a, dunst = 0x5a5a96;
  const sH = schicht(0, 0), zH = new Zeichnung({ k: 0 });
  himmel(zH, [[420, 0x5e5e9c], [900, 0x44447e], [1500, 0x2e2e64], [1920, 0x22224e]]); sterne(zH, 90, 900, 1920, 6); sH.plus(zH);
  const sM = schicht(2, 0.05), zM = new Zeichnung({ k: 0 });
  zM.kreis(790, 1480, 185, 185, 0xfdf6d8, { k: 0, n: 56 }); for (const [x, y, r] of [[730, 1540, 40], [840, 1420, 26], [860, 1550, 18], [720, 1410, 16], [800, 1500, 12]]) zM.kreis(x, y, r, r, 0xe8dfb8, { k: 0 });
  sM.plus(zM);
  const hof = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); z.kreis(0, 0, 240 + i * 90, 240 + i * 90, 0xfdf6d8, { k: 0, a: 0.14 - i * 0.05, n: 48 }); const m = sM.plus(z); m.position.set(790, 1480, 0); return m; });

  // ---- Gewitterwolken (oben und seitlich), Blitze dahinter
  const sG = schicht(6, 0.15);
  const blitze = [[240, 1560, 11, 900], [1010, 1380, 23, 760], [560, 1760, 37, 1000], [1500, 1500, 41, 900]].map(([x, y, seed, len]) => { const m = sG.plus(blitz(seed, len)); m.position.set(x, y, 0); return m; });
  const wolkG = [0, 1, 2].map((i) => {
    const z = new Zeichnung({ k: 4, kf: 0x1c1a38 }), h = [0x4a4680, 0x3c3870, 0x55508c][i], l = [0x6e6aa8, 0x5a5694, 0x7a76b4][i];
    const W = wuerfel(50 + i);
    for (let k = 0; k < 7; k++) { const cx = -600 + k * 520 + W(-80, 80), cy = [1820, 1620, 1260][i] + W(-60, 60) + (i === 2 ? (k % 2 ? 0 : 400) : 0), w = W(420, 640), hh = W(130, 190); if (i === 2 && Math.abs(cx - 700) < 420) continue; const L = [kapsel([cx - w * 0.4, cy], [cx + w * 0.4, cy], hh * 0.3)]; for (let q = 0; q < 6; q++) { const u = q / 5, r = hh * (0.4 + 0.4 * W()) * (0.6 + 0.7 * Math.sin(u * Math.PI)); L.push(ellipse(cx + (u - 0.5) * w * 0.8, cy + r * 0.4, r * 1.35, r, 0, 20)); } z.union(L, h); for (let q = 1; q < L.length; q += 2) { const e = L[q]; z.f(ellipse((e[0][0] + e[10][0]) / 2 - 20, (e[5][1] + e[15][1]) / 2 + 18, (e[0][0] - e[10][0]) * 0.3, Math.abs(e[5][1] - e[15][1]) * 0.2, 0, 14), l); } z.f(kapsel([cx - w * 0.36, cy - hh * 0.16], [cx + w * 0.38, cy - hh * 0.16], hh * 0.1), dunkel(h, 0.7)); }
    return sG.plus(z);
  });
  const leuchten = (() => { const z = new Zeichnung({ k: 0 }); z.fre(XA, 700, XB - XA, 1600, 0xcfc8ff, { a: 0, a2: 0.5, v0: 700, v1: 2000 }); return sG.plus(z); })();

  // ---- Wolkenmeer (fern → nah)
  const meerDef = [[10, 0.25, 760, 70, 0x7a78b4, 0xa6a4d6, 0.5], [14, 0.4, 660, 90, 0x6a68a6, 0x9896cc, 0.3], [18, 0.6, 560, 110, 0x5c5a98, 0x8a88c0, 0.12]];
  const meer = meerDef.map(([eb, p, y, h, hex, li, dk], i) => { const s = schicht(eb, p), z = new Zeichnung({ k: 4, kf: mixHex(kf, dunst, dk + 0.2), dunst, dk }); wolkenbank(z, XA - 1400, XB + 100, y, h, 60 + i, hex, li, { hex2: dunkel(hex, 0.75), tiefV: 400 }); const m = s.plus(z); return { s, m }; });

  // ---- Hörner
  const sHo = schicht(30, 0.8), zHo = new Zeichnung({ k: 6, kf });
  const horn = (x, y, w, h, bieg) => {
    const N = 16, li = [], re = [];
    for (let i = 0; i <= N; i++) { const u = i / N, cx = x + bieg * Math.sin(u * 2.7) * h * 0.17, cy = y + h * u, r = w / 2 * (1 - u) ** 0.75 + 3; li.push([cx - r, cy]); re.unshift([cx + r, cy]); }
    zHo.k_([...li, ...re], knochen);
    const sh = []; for (let i = 0; i <= N; i++) { const u = i / N, cx = x + bieg * Math.sin(u * 2.7) * h * 0.17, r = w / 2 * (1 - u) ** 0.75 + 3; sh.push([cx + r * 0.25, y + h * u]); }
    zHo.f([...sh, ...re], knochenD); zHo.f([...sh.map(([px, py]) => [px - w * 0.1 * (1 - (py - y) / h), py]), ...sh.slice().reverse()], knochenD, { m: 1 });
    for (let i = 1; i < 9; i++) { const u = i / 10, cx = x + bieg * Math.sin(u * 2.7) * h * 0.17, r = w / 2 * (1 - u) ** 0.75; zHo.linie([[cx - r, y + h * u + 10], [cx, y + h * u - 6], [cx + r, y + h * u + 10]], 5, knochenD); }
    zHo.k_(ellipse(x, y, w * 0.62, w * 0.14), knochenD, { k: 6 });
  };
  horn(130, 430, 320, 1280, -1); horn(950, 430, 320, 1280, 1);
  sHo.plus(zHo);

  // ---- Dach (Schädelkuppel)
  const sD = schicht(40, 1), zD = new Zeichnung({ k: 6.5, kf });
  const fnD = (x) => 478 - ((x - 540) / 1150) ** 2 * 300;
  zD.k_(gelaende(XA, XB, YA, fnD, 30), knochen); zD.fre(XA, YA, XB - XA, 180 - YA, knochen, { hex2: knochenD, v0: 180, v1: -260 });
  // Schädelnähte (Zickzack) + Platten + Risse
  const naht = (pts, amp) => { const pl = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 6; k++) { const u = k / 6, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u; pl.push([x + (k % 2 ? amp : -amp), y + (k % 2 ? amp * 0.4 : -amp * 0.4)]); } pl.push(pts[pts.length - 1]); zD.linie(pl, 5, knochenD); };
  naht([[540, 470], [520, 300], [560, 120], [530, -60]], 14); naht([[-200, 330], [120, 300], [520, 300]], 12); naht([[560, 250], [900, 270], [1300, 220], [1700, 250]], 12);
  const W = wuerfel(9);
  for (let i = 0; i < 28; i++) { const x = XA + 100 + i * 96 + W(-30, 30), y = W(30, 420); if (y > fnD(x) - 40) continue; zD.linie([[x, y], [x + W(30, 60), y + W(-16, 16)], [x + W(70, 110), y + W(-10, 10)]], 3, knochenD); if (i % 4 === 0) zD.f(ellipse(x + 60, y + 30, W(60, 110), W(10, 18)), knochenD, { a: 0.35 }); }
  for (const [x, y, w, h, s] of [[170, 400, 150, 80, 3], [930, 410, 120, 60, 7], [1330, 360, 200, 110, 5], [-170, 330, 160, 80, 2], [760, 150, 110, 44, 4]]) fels(zD, x, y, w, h, s, 0x9a94b4);
  // zerbrochene Mauer mit Stacheln + Fackelständer
  zD.k_([[1420, 420], [1700, 400], [1700, 640], [1640, 700], [1590, 620], [1530, 720], [1470, 600], [1420, 660]], 0x8a84a8, { s: 9 });
  for (const x of [1450, 1530, 1620]) zD.k_([[x - 14, 640], [x + 14, 640], [x, 760]], 0x55506e, { k: 4 });
  const fackeln = [[330, fnD(330) - 30], [760, fnD(760) - 30]];
  for (const [x, y] of fackeln) { zD.f(ellipse(x + 30, y, 60, 10), knochenD, { m: 1 }); zD.re(x - 24, y - 4, 48, 14, 0x4a4660, { k: 4 }); zD.re(x - 6, y + 10, 12, 190, 0x4a4660, { k: 4 }); zD.k_([[x - 26, y + 200], [x + 26, y + 200], [x + 18, y + 236], [x - 18, y + 236]], 0x3a364e, { k: 4 }); }
  // Bannerstangen
  const stangen = [[90, fnD(90) - 60, 620], [1180, fnD(1180) - 50, 560]];
  for (const [x, y, h] of stangen) { zD.re(x - 7, y, 14, h, 0x4a4050, { k: 4 }); zD.re(x - 60, y + h - 30, 120, 12, 0x4a4050, { k: 3.5 }); zD.kreis(x, y + h + 8, 12, 12, 0xc9a24a, { k: 3.5 }); }
  sD.plus(zD);
  const bannerZ = new Zeichnung({ k: 5, kf }); bannerZ.k_(chaikin([[-52, 0], [52, 0], [56, -200], [30, -330], [12, -260], [-10, -350], [-30, -280], [-54, -310]], 1), 0x6a2a4a, { s: 7 }); bannerZ.kreis(0, -110, 30, 30, 0xe8dcc0, { k: 0 }); for (const s of [-1, 1]) { bannerZ.k_([[s * 22, -86], [s * 54, -50], [s * 30, -100]], 0xe8dcc0, { k: 0 }); bannerZ.kreis(s * 12, -108, 7, 9, 0x6a2a4a, { k: 0, n: 10 }); }
  const banner = new Schwarm(bannerZ, 2); sD.plus(banner);
  const feuer = new Schwarm(flammenForm(), 2); sD.plus(feuer);
  const feuerHof = new Schwarm(new Zeichnung({ k: 0 }).kreis(0, 0, 110, 110, 0xffb060, { k: 0, a: 0.2, n: 24 }), 2); sD.plus(feuerHof);
  const staub = new Schwarm(new Zeichnung({ k: 0 }).f([[-9, 0], [0, 5], [12, 0], [0, -5]], 0xe8e2f8, { a: 0.9 }), 36); sD.plus(staub);
  const fetzen = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 540 + i * 380, 50, 0xb8b6e6, 0.4, 31 + i, 1700, { unten: 0.8 }); return sD.plus(z); });
  // ---- Vordergrund: Wolkenfetzen unten
  const sV = schicht(84, 1.25);
  const vorn = [0].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 40, 60, 0xc8c6f0, 0.32, 44, 1800, { unten: 1 }); return sV.plus(z); });

  const zeiten = [[2.9, 0.0], [4.3, 0.35], [3.7, 0.62], [5.1, 0.8]];
  const blitzAn = (i, t) => { const u = bruch(t / zeiten[i][0] + zeiten[i][1]) * zeiten[i][0]; return u < 0.34 ? (u < 0.1 ? 1 : u < 0.16 ? 0.25 : u < 0.26 ? 0.9 : 0.4) : 0; };
  return {
    schichten: [sH, sM, sG, ...meer.map((m) => m.s), sHo, sD, sV], boden: 380, breite: 1700, hoehe: 2500,
    anker: { dach_mitte: [540, 380], boden_mitte: [540, 380], horn_links: [130, 430], horn_rechts: [950, 430], horn_links_spitze: [130 - 1280 * 0.17 * Math.sin(2.7), 1710], horn_rechts_spitze: [950 + 1280 * 0.17 * Math.sin(2.7), 1710], mond: [790, 1480], drache: [540, 1250], fackel_links: [330, fnD(330) + 206] },
    zeichne(t) {
      hof.forEach((m, i) => { const s = 1 + 0.05 * Math.sin(t * 1.1 + i * 2); m.scale.set(s, s, 1); });
      let hellste = 0;
      blitze.forEach((m, i) => { const a = blitzAn(i, t); m.visible = a > 0; m.material.uniforms.alpha.value = a; m.scale.x = Math.floor(t / zeiten[i][0] + zeiten[i][1]) % 2 ? -1 : 1; hellste = Math.max(hellste, a); });
      leuchten.visible = hellste > 0; leuchten.material.uniforms.alpha.value = hellste * 0.8;
      wolkG.forEach((m, i) => { m.position.x = -520 + bruch(t * (0.008 + i * 0.006) + i * 0.3) * 520; m.material.uniforms.hellig.value = 1 + hellste * 0.5; });
      meer.forEach(({ m }, i) => { m.position.x = bruch(t * (0.01 + i * 0.008)) * 1400 * 0.5; m.position.y = 8 * Math.sin(t * 0.5 + i * 2); });
      banner.setze((i) => ({ x: stangen[i][0] + (i ? -1 : 1) * 0, y: stangen[i][1] + stangen[i][2] - 30, sx: 1 + 0.12 * Math.sin(t * 5 + i * 2), r: 0.16 * Math.sin(t * 3.1 + i * 1.7) + 0.06 * Math.sin(t * 7.3 + i) + 0.1 }));
      feuer.setze((i) => { const f = flacker(t, i, fackeln[i][0], fackeln[i][1] + 232, 110); f.r += 0.2; return f; });
      feuerHof.setze((i) => ({ x: fackeln[i][0], y: fackeln[i][1] + 280, s: 1 + 0.15 * Math.sin(t * 9 + i * 2) + 0.08 * Math.sin(t * 21 + i) }));
      staub.setze((i) => { const u = bruch(t * (0.22 + 0.2 * zuf(i, 1)) + zuf(i, 2)); return { x: -300 + u * 2300, y: 120 + 900 * zuf(i, 3) ** 2 + 50 * Math.sin(u * 12 + i), r: u * 20 + i, s: 0.5 + 0.9 * zuf(i, 4), a: Math.sin(u * Math.PI) }; });
      fetzen.forEach((m, i) => { m.position.x = -1700 + bruch(t * (0.09 + i * 0.05)) * 1700; m.position.y = 14 * Math.sin(t * 0.9 + i * 2); });
      vorn.forEach((m) => { m.position.x = -bruch(t * 0.12) * 1800; });
    },
  };
}
