// archipel.js – Sabaody: riesige Mangroven-Stämme mit Nummern, Wurzelbögen, Gras, überall aufsteigende Seifenblasen; heller Tag.
// opt.teil: hain (Standard, dieser Code) | auktion (Saal) | ufer (Strand mit Schiff in Blase) – die zwei letzten in o3_archipel_teile.js.
// opt.nr: Nummer des mittleren Stamms im Hain (Standard 24; z. B. 12 oder 42).  Anker: ... stamm_nr
// Bewegt: Seifenblasen in 3 Tiefen (wachsen am Boden, steigen, schaukeln), Wolken, Riesenrad dreht sich, Spaziergänger,
// fallende Blätter, Grasbüschel wiegen sich, Schmetterlinge.
import { statist } from './bau_ort2.js';
import { baueTeil } from './o3_archipel_teile.js';
import { Zeichnung, Schwarm, Laeufer, schicht, himmel, gelaende, wolke, grasKante, ziffern, ellipse, chaikin, rechteck, kapsel, zuf, wuerfel, dunkel, hell, mixHex, bruch, klemme, TAU, XA, XB, YA, YB } from './bau_ort2.js';

/** Mangrove: Stamm mit Streifen, Wurzelbeinen (Bögen dazwischen) und Nummer. x = Mitte, y = Boden. */
function mangrove(z, x, y, w, nummer, o = {}) {
  const h1 = o.wurzel ?? w * 0.9, top = o.top ?? YB, f1 = o.f1 ?? 0xbfe0ad, f2 = o.f2 ?? 0x93c795, n = o.beine ?? 3;
  // Wurzelbeine (hinten zuerst), Bögen bleiben frei
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0.5 : i / (n - 1), a = x - w / 2 + u * w * 0.72, bw = w * 0.28, sp = (u - 0.5) * w * 1.15;
    z.k_(chaikin([[a, y + h1 + 20], [a + bw, y + h1 + 20], [a + bw + sp * 0.5, y + h1 * 0.5], [a + bw + sp + bw * 0.25, y - 10], [a + sp - bw * 0.25, y - 10], [a + sp * 0.5, y + h1 * 0.5]], 2), f1, { s: w * 0.035 });
    z.linie([[a + bw * 0.5, y + h1], [a + bw * 0.5 + sp * 0.55, y + h1 * 0.45], [a + bw * 0.5 + sp, y]], w * 0.05, f2);
  }
  // Stamm
  z.k_([[x - w / 2, y + h1], [x + w / 2, y + h1], [x + w * 0.46, top], [x - w * 0.46, top]], f1);
  for (let i = 0; i < 4; i++) { const a = x - w / 2 + w * (0.13 + i * 0.25); z.f([[a, y + h1 + 4], [a + w * 0.11, y + h1 + 4], [a + w * 0.1, top], [a + w * 0.005, top]], f2); }
  z.f([[x + w * 0.24, y + h1 + 4], [x + w / 2 - 2, y + h1 + 4], [x + w * 0.46 - 2, top], [x + w * 0.23, top]], 0x2f5a44, { a: 0.2 });
  z.f([[x + w * 0.12, y + h1 + 4], [x + w * 0.24, y + h1 + 4], [x + w * 0.23, top], [x + w * 0.12, top]], 0x2f5a44, { m: 1, a: 0.5 });
  for (let yy = y + h1 + w * 0.5; yy < top; yy += w * 1.3) z.linie([[x - w * 0.47, yy], [x - w * 0.2, yy + w * 0.05], [x + w * 0.1, yy - w * 0.03], [x + w * 0.47, yy + w * 0.04]], Math.max(2, w * 0.012), 0x5f9a78);
  if (nummer != null) { const hh = w * (o.nrH ?? 0.46), br = String(nummer).length * hh * 0.78; ziffern(z, nummer, x - br / 2 - w * 0.04 + (o.nrX ?? 0), y + h1 + (o.nrY ?? w * 0.9), hh, o.nrF ?? 0x2f5a44, hh * 0.17); }
}
function blasenForm(r) {
  const z = new Zeichnung({ k: 0 });
  z.kreis(0, 0, r, r, 0xd8f4ff, { k: 0, a: 0.22, n: 30 });
  z.linie([...ellipse(0, 0, r, r, 0, 30), [r, 0]], r * 0.07 + 1.5, 0xf4fdff, { a: 0.85 });
  const bog = []; for (let a = 2.0; a <= 2.9; a += 0.1) bog.push([Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74]);
  z.linie(bog, r * 0.11, 0xffffff, { a: 0.9 }); z.kreis(r * 0.42, -r * 0.5, r * 0.09, r * 0.09, 0xffffff, { k: 0, a: 0.8, n: 10 });
  z.linie([[Math.cos(5.3) * r * 0.8, Math.sin(5.3) * r * 0.8], [Math.cos(5.6) * r * 0.83, Math.sin(5.6) * r * 0.83], [Math.cos(5.9) * r * 0.8, Math.sin(5.9) * r * 0.8]], r * 0.05, 0xffd8f0, { a: 0.7 });
  return z;
}

export function baue(b, opt = {}) {
  if (opt.teil === 'auktion' || opt.teil === 'ufer') return baueTeil(b, opt);
  const dunst = 0xd4eef0, kf = 0x23402f, gras = 0x9fd47e, grasD = 0x6fb268;
  const sH = schicht(0, 0), zH = new Zeichnung({ k: 0 });
  himmel(zH, [[500, 0xe2f6ee], [1000, 0xbfe6f0], [1920, 0x86cdea]]); sH.plus(zH);
  const sW = schicht(2, 0.08);
  const wolken = [0, 1, 2].map((i) => { const z = new Zeichnung({ k: 3, kf: 0x9fc4d6 }); wolke(z, 0, 0, 380 - i * 60, 130 - i * 20, 0xffffff, 5 + i, { sf: 0xdcecf2 }); const m = sW.plus(z); m.position.y = 1640 - i * 230; return m; });

  // ---- Fern: blasse Mangroven, Riesenrad
  const sF = schicht(10, 0.25), zF = new Zeichnung({ k: 3, kf: mixHex(kf, dunst, 0.5), dunst, dk: 0.55 });
  zF.k_(chaikin([[XA, 700], [200, 730], [700, 690], [1200, 740], [1700, 700], [XB, 720], [XB, 300], [XA, 300]], 2), 0x9fd0a0);
  for (const [x, w, nr] of [[90, 150, 7], [470, 190, 32], [820, 130, null], [1130, 210, 60], [1560, 160, 18]]) mangrove(zF, x, 690, w, nr, { top: 1500 + (x % 300) });
  for (const [x, y, rx] of [[90, 1700, 300], [470, 1830, 340], [820, 1650, 260], [1130, 1900, 380], [1560, 1760, 320]]) zF.union([ellipse(x, y, rx, 110), ellipse(x - rx * 0.5, y - 40, rx * 0.5, 80), ellipse(x + rx * 0.5, y - 30, rx * 0.55, 90), ellipse(x + rx * 0.1, y + 60, rx * 0.6, 90)], 0x7fba7c);
  // Riesenrad-Stützen
  const RX = 660, RY = 1000, RR = 170;
  zF.linie([[RX, RY], [RX - 90, 700]], 9, 0xc98aa0); zF.linie([[RX, RY], [RX + 90, 700]], 9, 0xc98aa0);
  sF.plus(zF);
  const radZ = new Zeichnung({ k: 0, dunst, dk: 0.45 });
  radZ.linie([...ellipse(0, 0, RR, RR, 0, 40), [RR, 0]], 9, 0xd88aa6); radZ.linie([...ellipse(0, 0, RR * 0.7, RR * 0.7, 0, 30), [RR * 0.7, 0]], 4, 0xd88aa6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; radZ.linie([[0, 0], [Math.cos(a) * RR, Math.sin(a) * RR]], 4, 0xd88aa6); }
  radZ.kreis(0, 0, 18, 18, 0xf2c14e, { k: 0 });
  const rad = sF.plus(radZ); rad.position.set(RX, RY, 0);
  const gondeln = new Schwarm(new Zeichnung({ k: 2.5, kf: mixHex(kf, dunst, 0.5), dunst, dk: 0.4 }).k_(chaikin([[-16, 0], [16, 0], [18, -24], [0, -34], [-18, -24]], 1), 0xf2c14e).fre(-9, -18, 18, 9, 0xe8f6ff), 12); sF.plus(gondeln);
  const blasenF = new Schwarm(blasenForm(26), 26); sF.plus(blasenF);

  // ---- Mittelgrund: zwei große Mangroven, Kuppelhäuschen, Spaziergänger
  const sM = schicht(22, 0.55), zM = new Zeichnung({ k: 4.5, kf: mixHex(kf, dunst, 0.2), dunst, dk: 0.25 });
  const fnM = (x) => 560 + 30 * Math.sin(x * 0.005 + 2) + 14 * Math.sin(x * 0.013);
  mangrove(zM, 430, 560, 330, opt.nr ?? 24, { wurzel: 300 }); mangrove(zM, 1150, 580, 280, 13, { wurzel: 260 });
  zM.k_(gelaende(XA, XB, YA, fnM, 40), mixHex(gras, grasD, 0.35));
  zM.f(grasKante(XA, XB, 0, 14, 4, 22).map(([x, y]) => [x, y + fnM(x)]), mixHex(gras, grasD, 0.35));
  for (const [x, w, hex] of [[640, 170, 0xf4b8c8], [850, 130, 0xbfe0f4], [1500, 180, 0xf6dc9a]]) {                               // Blasen-Läden mit Tür, Fenster, Schild
    const y = fnM(x) - 12;
    zM.re(x - w / 2, y, w, w * 0.55, 0xf6efe0, { s: 6 }); zM.k_(chaikin([[x - w * 0.62, y + w * 0.55], [x - w * 0.5, y + w * 0.95], [x, y + w * 1.15], [x + w * 0.5, y + w * 0.95], [x + w * 0.62, y + w * 0.55]], 2), hex, { s: 8 });
    zM.f(ellipse(x - w * 0.2, y + w * 0.9, w * 0.14, w * 0.07, 0.5), 0xffffff, { a: 0.6 });
    zM.re(x - w * 0.12, y, w * 0.24, w * 0.38, 0x8a6a50, { k: 3 }); zM.kreis(x + w * 0.07, y + w * 0.18, 3.5, 3.5, 0xf2c14e, { k: 0 }); zM.re(x + w * 0.2, y + w * 0.18, w * 0.2, w * 0.2, 0x9ad0e8, { k: 3 }); zM.re(x - w * 0.4, y + w * 0.18, w * 0.2, w * 0.2, 0x9ad0e8, { k: 3 });
    zM.re(x - w * 0.3, y + w * 0.42, w * 0.6, w * 0.12, 0xfff6e0, { k: 2.5 }); zM.fre(x - w * 0.22, y + w * 0.47, w * 0.44, 3, 0x8a6a50);
  }
  sM.plus(zM);
  const leute = [
    statist(b.stil, 'dorf_b', { massstab: 0.075, ebene: 23, parallaxe: 0.55, seed: 1, aendern: { oben: { art: 'kleid', farbe: 0x5a8ac0, kragen: 0xe8e2d0, saum: 0xe8e2d0, rock: { bis: 330, weit: 204, farbe: 0x5a8ac0, schuerze: 0xe8e2d0 } }, unten: { art: 'rock', farbe: 0x5a8ac0, bis: 330, weit: 204, schuerze: 0xe8e2d0 } } }),
    statist(b.stil, 'dorf_a', { massstab: 0.075, ebene: 23, parallaxe: 0.55, seed: 2, aendern: { oben: { art: 'hemd', farbe: 0xd86a5a, knoepfe: 0x7a2c24, aermel: 'kurz' }, unten: { art: 'lang', farbe: 0x4a5a6a } } }),
  ];
  const blasenM = new Schwarm(blasenForm(50), 16); sM.plus(blasenM);

  // ---- Nah: riesige Stämme links/rechts + Blätterdach
  const sN = schicht(36, 0.9), zN = new Zeichnung({ k: 6, kf });
  mangrove(zN, 20, 430, 420, 41, { wurzel: 420, nrY: 520, nrX: 95, nrH: 0.3 }); mangrove(zN, 1560, 440, 460, 8, { wurzel: 440, nrY: 400 });
  sN.plus(zN);
  const zD = new Zeichnung({ k: 6, kf }), Wd = wuerfel(12), bl = [];
  for (let i = 0; i < 26; i++) bl.push(ellipse(XA + 300 + i * 95 + Wd(-30, 30), 2080 + Wd(-50, 240) + 170 * Math.cos(i * 0.42), Wd(120, 190), Wd(80, 120), Wd(-0.3, 0.3), 18));
  zD.union(bl, 0x5fa06a); for (let i = 0; i < 26; i += 2) { const e = bl[i]; zD.f(e.map(([x, y]) => [x * 0.9 + (XA + 300 + i * 95) * 0.1 - 16, y * 0.6 + 0.4 * (e[4][1]) + 22]), 0x86c07e); }
  zD.fre(XA, 2300, XB - XA, 900, 0x5fa06a);
  const dach = sN.plus(zD);
  const blaetter = new Schwarm(new Zeichnung({ k: 2.5, kf }).k_(chaikin([[-16, 0], [0, 9], [18, 0], [0, -9]], 1), 0x86c07e).fre(-12, -1, 24, 2, 0x4a8a5a), 12); sN.plus(blaetter);

  // ---- Boden
  const sB = schicht(40, 1), zB = new Zeichnung({ k: 6, kf });
  const fnB = (x) => 440 + 12 * Math.sin(x * 0.006) + 6 * Math.sin(x * 0.021 + 1);
  zB.k_(gelaende(XA, XB, YA, fnB, 30), gras); zB.f(grasKante(XA, XB, 0, 20, 9, 26).map(([x, y]) => [x, y + fnB(x) - 2]), gras);
  zB.fre(XA, YA, XB - XA, 160 - YA, gras, { hex2: grasD, v0: 160, v1: -200 });
  const Wb = wuerfel(3);
  for (let i = 0; i < 30; i++) { const x = XA + i * 95 + Wb(-30, 30), y = Wb(40, 400); zB.f(ellipse(x, y, Wb(50, 120), Wb(8, 16)), grasD, { a: 0.55 }); }
  for (let i = 0; i < 34; i++) { const x = XA + 100 + i * 82 + Wb(-30, 30), y = Wb(30, 410); zB.f([[x - 9, y], [x - 4, y + 18], [x, y + 3], [x + 5, y + 22], [x + 9, y]], dunkel(grasD, 0.85)); if (i % 3 === 0) { for (let k = 0; k < 5; k++) zB.kreis(x + 22 + Math.cos(k * 1.257) * 7, y + 8 + Math.sin(k * 1.257) * 7, 5, 5, [0xffffff, 0xffd6e8, 0xfff0a0][i % 9 / 3 | 0], { k: 0, n: 8 }); zB.kreis(x + 22, y + 8, 4, 4, 0xf2c14e, { k: 0, n: 8 }); } }
  sB.plus(zB);
  const sBl = schicht(44, 1); const blasenN = new Schwarm(blasenForm(80), 9); sBl.plus(blasenN);
  const falter = new Schwarm(new Zeichnung({ k: 2, kf }).k_([[0, 0], [-14, 12], [-16, -6]], 0xffe07a).k_([[0, 0], [14, 12], [16, -6]], 0xffe07a), 4); sBl.plus(falter);

  // ---- Vordergrund: Grasbüschel + große Blasen
  const sV = schicht(84, 1.2);
  const hz = new Zeichnung({ k: 5, kf }); for (let i = -2; i <= 2; i++) hz.k_(chaikin([[i * 14 - 8, 0], [i * 14 + 8, 0], [i * 34 + 4, 120 - Math.abs(i) * 22], [i * 30, 80 - Math.abs(i) * 12]], 1), i % 2 ? 0x6fb268 : 0x86c878);
  const halme = new Schwarm(hz, 13); sV.plus(halme);
  const zV = new Zeichnung({ k: 6, kf }); zV.fre(XA, YA, XB - XA, 30 - YA, 0x6fb268); sV.plus(zV);
  const blasenV = new Schwarm(blasenForm(150), 3); sV.plus(blasenV);

  const blase = (sw, t, i, o) => {                       // o: x0,x1,y0,H,v,seed
    const u = bruch(t * o.v * (0.7 + 0.6 * zuf(i, o.seed)) + zuf(i, o.seed + 1)), g = 0.45 + 0.75 * zuf(i, o.seed + 2);
    return { x: o.x0 + zuf(i, o.seed + 3) * (o.x1 - o.x0) + 38 * g * Math.sin(u * 9 + i * 2), y: o.y0 + u * o.H, s: g * klemme(u * 7, 0.08, 1), sx: 1 + 0.05 * Math.sin(t * 3.1 + i), sy: 1 - 0.05 * Math.sin(t * 3.1 + i), a: klemme((1 - u) * 12) };
  };
  return {
    schichten: [sH, sW, sF, sM, ...leute.map((l) => l.schicht), sN, sB, sBl, sV], boden: 400, breite: 1700, hoehe: 2500,
    anker: { boden_mitte: [540, 400], stamm_links: [20, 430], stamm_rechts: [1560, 440], stamm_24: [430, 560], stamm_nr: [430, 560], riesenrad: [RX, RY], laden: [640, 548] },
    zeichne(t) {
      wolken.forEach((m, i) => { m.position.x = -300 + bruch(t * (0.012 + i * 0.006) + i * 0.37) * 2300; });
      rad.rotation.z = t * 0.25;
      gondeln.setze((i) => { const a = t * 0.25 + i / 12 * TAU; return { x: RX + Math.cos(a) * RR, y: RY + Math.sin(a) * RR, r: 0.1 * Math.sin(t * 1.5 + i) }; });
      blasenF.setze((i) => blase(blasenF, t, i, { x0: -200, x1: 1900, y0: 690, H: 1500, v: 0.05, seed: 3 }));
      blasenM.setze((i) => blase(blasenM, t, i, { x0: -100, x1: 1800, y0: 560, H: 1900, v: 0.055, seed: 13 }));
      blasenN.setze((i) => blase(blasenN, t, i, { x0: 60, x1: 1600, y0: 380, H: 2300, v: 0.06, seed: 23 }));
      blasenV.setze((i) => blase(blasenV, t, i, { x0: -100, x1: 1500, y0: -150, H: 2900, v: 0.05, seed: 37 }));
      leute[0].pendel(t, { x0: 1050, x1: 760, y: (x) => fnM(x) - 30, pause: 3, pose: 'zeigen' }); leute[1].pendel(t, { x0: 120, x1: 520, y: (x) => fnM(x) - 34, pause: 2.2, phase: 0.3 });
      dach.position.y = 6 * Math.sin(t * 0.9); dach.position.x = 8 * Math.sin(t * 0.6);
      blaetter.setze((i) => { const u = bruch(t * (0.05 + 0.03 * zuf(i, 1)) + zuf(i, 2)); return { x: 1700 * zuf(i, 3) + 120 * Math.sin(u * 7 + i) - u * 150, y: 2000 - u * 1700, r: u * 12 + i, sy: 0.4 + 0.6 * Math.abs(Math.sin(u * 20 + i)), a: klemme((1 - u) * 8) }; });
      falter.setze((i) => { const a = t * 0.5 + i * 1.7; return { x: 300 + i * 330 + 120 * Math.sin(a), y: 520 + 90 * Math.sin(a * 1.6 + i) + i * 30, sx: 0.25 + 0.75 * Math.abs(Math.sin(t * 11 + i)), r: 0.3 * Math.cos(a) }; });
      halme.setze((i) => ({ x: -80 + i * 150 + 40 * zuf(i, 4), y: 10, s: 0.8 + 0.5 * zuf(i, 6), r: 0.1 * Math.sin(t * 1.6 + i * 0.8) + 0.03 * Math.sin(t * 4 + i) }));
    },
  };
}
