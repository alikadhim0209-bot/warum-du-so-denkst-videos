// dunkle_insel.js – Kuraigana: zerstörtes Königreich, Ruinen, kahle Bäume, Kreuze, Schwert-Gräber, düsteres Schloss auf dem Hügel,
// Nebel, roter Abendhimmel.
// Bewegt: Wolkenbänder, Nebel in 3 Tiefen, Krähen (Schwarm + Kreisen ums Schloss), Schlossfenster gehen an/aus, Fahne,
// Ascheflocken treiben, Sonnenglut pulsiert, Stofffetzen an Schwertern flattern.
import { Zeichnung, Schwarm, schicht, himmel, gelaende, nebelBand, kahlerBaum, kreuz, fels, fugen, ellipse, chaikin, rechteck, kapsel, zuf, wuerfel, dunkel, hell, mixHex, bruch, klemme, XA, XB, YA } from './bau_ort2.js';

export function baue(b, opt = {}) {
  const dunst = 0xd98a70, stein = 0x8d7684, steinD = 0x624e60, kf = 0x21161f, erde = 0x86686c, erdeD = 0x5e4650;
  const sH = schicht(0, 0), zH = new Zeichnung({ k: 0 });
  himmel(zH, [[480, 0xf6c494], [800, 0xe88e68], [1300, 0xb44a58], [1920, 0x5c2a4c]]); sH.plus(zH);
  const sS = schicht(2, 0.06), zS = new Zeichnung({ k: 0 });
  zS.kreis(330, 800, 150, 150, 0xffe2a8, { k: 0, n: 48 }); sS.plus(zS);
  const glut = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); z.kreis(0, 0, 210 + i * 90, 210 + i * 90, 0xffd890, { k: 0, a: 0.2 - i * 0.08, n: 48 }); const m = sS.plus(z); m.position.set(330, 800, 0); return m; });
  const wolken = [0, 1, 2].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 1150 + i * 250, 70 + i * 20, [0x8a3a52, 0x6a2c4c, 0x4a2244][i], 0.85, 4 + i * 3, 1500, { unten: 0.5, aU: 0.3 }); return sS.plus(z); });

  // ---- Fern: Berge + Schloss auf dem Hügel
  const sF = schicht(10, 0.2), zF = new Zeichnung({ k: 3.5, kf: mixHex(kf, dunst, 0.35), dunst, dk: 0.4 });
  const zack = (x0, x1, y, h, seed, n = 14) => { const p = [[x1, 200], [x0, 200]]; for (let i = 0; i <= n; i++) p.push([x0 + (x1 - x0) * i / n, y + h * (i % 2 ? 0.4 + 0.6 * zuf(i, seed) : 0.1 * zuf(i, seed + 1))]); return p; };
  zF.k_(zack(XA, XB, 760, 330, 3), 0x8a5468, { s: 8 });
  zF.k_(chaikin([[XA, 640], [200, 700], [480, 900], [640, 1060], [800, 1090], [960, 1040], [1180, 820], [1500, 690], [XB, 640], [XB, 200], [XA, 200]], 2), 0x6e4a60, { s: 10 });
  const fenster = [];
  const turm = (x, y, w, h, o = {}) => {
    zF.k_([[x - w / 2, y], [x + w / 2, y], [x + w * 0.46, y + h], [x - w * 0.46, y + h]], 0x57425c); zF.f([[x + w * 0.14, y], [x + w / 2, y], [x + w * 0.46, y + h], [x + w * 0.14, y + h]], 0x3f3048); zF.f([[x, y], [x + w * 0.14, y], [x + w * 0.14, y + h], [x, y + h]], 0x3f3048, { m: 1 });
    zF.re(x - w * 0.58, y + h, w * 1.16, w * 0.2, 0x57425c, { s: 4 }); for (let i = -2; i <= 2; i++) zF.re(x + i * w * 0.24 - w * 0.08, y + h + w * 0.2, w * 0.16, w * 0.16, 0x57425c, { k: 2.5 });
    if (o.dach !== false) zF.k_(chaikin([[x - w * 0.5, y + h + w * 0.3], [x + w * 0.5, y + h + w * 0.3], [x + w * 0.14, y + h + w * 1.1], [x, y + h + w * 2.3], [x, y + h + w * 2.3], [x - w * 0.14, y + h + w * 1.1]], 1), 0x3a2a44, { s: w * 0.06 });
    const n = Math.max(1, Math.floor(h / (w * 1.4)));
    for (let i = 0; i < n; i++) { const fy = y + h * 0.2 + i * h * 0.7 / n, fx = x - w * 0.12 + (i % 2 ? -1 : 1) * w * 0.1; zF.k_(chaikin([[fx, fy], [fx, fy + w * 0.3], [fx + w * 0.11, fy + w * 0.44], [fx + w * 0.22, fy + w * 0.3], [fx + w * 0.22, fy]], 1), 0x2a1e30, { k: 2.2 }); fenster.push([fx + w * 0.11, fy + w * 0.2, w]); }
  };
  const BX = 800, BY = 1070;
  zF.re(BX - 250, BY, 500, 170, 0x57425c, { s: 8 }); for (let x = BX - 244; x < BX + 240; x += 44) zF.re(x, BY + 170, 26, 22, 0x57425c, { k: 2.5 });
  zF.k_(chaikin([[BX - 36, BY], [BX - 36, BY + 80], [BX, BY + 118], [BX + 36, BY + 80], [BX + 36, BY]], 1), 0x2a1e30, { k: 3 }); for (let i = -1; i <= 1; i++) zF.fre(BX + i * 18 - 2, BY, 4, 100, 0x57425c);
  turm(BX - 250, BY - 20, 90, 330); turm(BX + 250, BY - 20, 90, 300); turm(BX - 110, BY + 100, 80, 360); turm(BX + 120, BY + 100, 84, 330);
  zF.re(BX - 80, BY + 170, 160, 250, 0x57425c, { s: 7 }); turm(BX, BY + 300, 120, 400);
  sF.plus(zF);
  const lichtF = new Schwarm(new Zeichnung({ k: 0 }).f(chaikin([[-0.1, -0.2], [-0.1, 0.1], [0, 0.22], [0.1, 0.1], [0.1, -0.2]], 1), 0xffd070), fenster.length); sF.plus(lichtF);
  const zFa = new Zeichnung({ k: 2.5, kf: mixHex(kf, dunst, 0.3), dunst, dk: 0.3 }); zFa.fre(-2, -6, 4, 70, 0x2a1e30); zFa.k_(chaikin([[2, 62], [70, 54], [50, 44], [76, 30], [2, 30]], 1), 0x7a2030);
  const fahne = sF.plus(zFa); fahne.position.set(BX, BY + 300 + 400 + 120 * 2.3, 0);
  const kraehe = new Zeichnung({ k: 0 }); kraehe.f(chaikin([[0, 5], [14, 12], [40, 14], [54, 0], [36, 2], [16, -4], [6, -10], [0, -4], [-6, -10], [-16, -4], [-36, 2], [-54, 0], [-40, 14], [-14, 12]], 1), 0x24161f); kraehe.f([[-4, 4], [0, 16], [4, 4]], 0x24161f);
  const kreis = new Schwarm(kraehe, 6); sF.plus(kreis);
  const nebel1 = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 720 + i * 250, 80, 0xf2c4a8, 0.36, 8 + i, 1500); return sF.plus(z); });

  // ---- Mittelgrund: Ruinen des Königreichs
  const sM = schicht(24, 0.5), zM = new Zeichnung({ k: 4.5, kf: mixHex(kf, dunst, 0.15), dunst, dk: 0.22 });
  const fnM = (x) => 560 + 50 * Math.sin(x * 0.0035 + 2) + 24 * Math.sin(x * 0.012);
  const bogen = (x, y, w, h, kaputt) => {
    zM.re(x - w / 2 - 40, y - 10, 80, h, stein, { s: 7 }); if (!kaputt) zM.re(x + w / 2 - 40, y - 10, 80, h, stein, { s: 7 }); else zM.k_([[x + w / 2 - 40, y - 10], [x + w / 2 + 40, y - 10], [x + w / 2 + 40, y + h * 0.4], [x + w / 2 + 10, y + h * 0.55], [x + w / 2 - 10, y + h * 0.38], [x + w / 2 - 40, y + h * 0.5]], stein, { s: 7 });
    const arc = []; for (let a = Math.PI; a >= (kaputt ? 1.15 : 0); a -= 0.14) arc.push([x + Math.cos(a) * (w / 2), y + h + Math.sin(a) * w * 0.45]);
    const out = arc.map(([px, py]) => [x + (px - x) * 1.34, y + h + (py - y - h) * 1.5]).reverse();
    zM.k_([...arc, ...out], stein, { s: 6 }); fugen(zM, x - w / 2 - 36, y, 72, h - 14, 40, 44, steinD, 3);
  };
  bogen(260, fnM(260), 240, 380, true); bogen(1380, fnM(1380), 280, 440, false);
  for (const [x, h, r] of [[620, 420, 0.04], [760, 250, -0.06], [960, 520, 0.02], [1750, 380, -0.03], [-140, 460, 0.05]]) zM.bei(x, fnM(x) - 10, { r }, (q) => { q.re(-34, 0, 68, h, stein, { s: 6 }); q.re(-46, 0, 92, 26, stein, { s: 4 }); q.k_([[-34, h], [34, h], [34, h + 30], [10, h + 8], [-6, h + 40], [-34, h + 16]], stein); for (const u of [-0.3, 0.1]) q.fre(u * 68, 30, 3, h - 30, steinD); });
  zM.k_([[1020, fnM(1020) - 10], [1250, fnM(1250) - 10], [1250, fnM(1250) + 130], [1200, fnM(1250) + 170], [1150, fnM(1250) + 120], [1090, fnM(1250) + 210], [1020, fnM(1020) + 150]], stein, { s: 8 }); fugen(zM, 1026, fnM(1020), 220, 120, 70, 40, steinD, 3);
  for (let i = 0; i < 3; i++) kahlerBaum(zM, [470, 1130, 1640][i], fnM([470, 1130, 1640][i]) - 6, [420, 360, 480][i], 50 + i, 0x3c2a3a);
  zM.k_(gelaende(XA, XB, YA, fnM, 40), 0x7a5a66);
  const W = wuerfel(5);
  for (let i = 0; i < 12; i++) { const x = -200 + i * 180 + W(-50, 50), y = fnM(x) - W(20, 110), h = W(90, 150); kreuz(zM, x, y, h, 0x9a8690, W(-0.14, 0.14)); zM.f(ellipse(x + h * 0.25, y + 2, h * 0.4, 8), 0x4a3444, { m: 1 }); }
  sM.plus(zM);
  const sK = schicht(28, 0.6); const schwarm = new Schwarm(kraehe, 8); sK.plus(schwarm);
  const nebel2 = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 520 + i * 220, 60, 0xf6d2b8, 0.34, 12 + i, 1600); return sK.plus(z); });

  // ---- Nah: Mauerrest links, großer Baum rechts
  const sN = schicht(36, 0.85), zN = new Zeichnung({ k: 5.5, kf, dunst, dk: 0.05 });
  zN.k_([[-260, 400], [210, 400], [210, 760], [170, 840], [120, 780], [60, 980], [-20, 900], [-80, 1180], [-160, 1120], [-260, 1300]], stein, { s: 12 }); fugen(zN, -250, 410, 450, 380, 120, 64, steinD, 3.5);
  zN.k_(chaikin([[-120, 560], [-120, 760], [-50, 850], [20, 760], [20, 560]], 2), mixHex(0xe88e68, 0xb44a58, 0.5), { k: 5 }); zN.fre(-54, 560, 8, 280, kf);
  kahlerBaum(zN, 1540, 420, 1300, 9, 0x35242f, { neig: -0.12 });
  sN.plus(zN);

  // ---- Boden mit Schwert-Gräbern
  const sB = schicht(40, 1), zB = new Zeichnung({ k: 6, kf });
  const fnB = (x) => 440 + 12 * Math.sin(x * 0.008) + 7 * Math.sin(x * 0.03);
  zB.k_(gelaende(XA, XB, YA, fnB, 30), erde); zB.fre(XA, YA, XB - XA, 150 - YA, erde, { hex2: erdeD, v0: 150, v1: -200 });
  for (let i = 0; i < 26; i++) { const x = XA + i * 110 + 50 * zuf(i, 3), y = 50 + 340 * zuf(i, 5); zB.linie([[x, y], [x + 44, y - 12], [x + 80, y + 8], [x + 130, y - 6]], 3, erdeD); zB.f(ellipse(x + 200 * zuf(i, 8), y + 40, 40 + 50 * zuf(i, 2), 9), erdeD, { a: 0.4 }); }
  const fetzenPos = [];
  const grabSchwert = (x, y, h, r, tuch) => { zB.f(ellipse(x + h * 0.2, y, h * 0.3, 8), erdeD, { m: 1 }); zB.k_(ellipse(x, y, 28, 9), erdeD, { k: 3.5 }); zB.bei(x, y, { r }, (q) => { q.k_([[-7, -6], [7, -6], [7, h * 0.72], [0, h * 0.72 + 6], [-7, h * 0.72]], 0xb8b4c0, { k: 4 }); q.fre(1, 0, 3, h * 0.7, 0x8a8696); q.re(-26, h * 0.72, 52, 10, 0x4a3a30, { k: 3.5 }); q.re(-6, h * 0.72 + 10, 12, h * 0.24, 0x3a2c30, { k: 3.5 }); q.kreis(0, h + 2, 9, 9, 0x4a3a30, { k: 3 }); }); if (tuch) fetzenPos.push([x - Math.sin(r) * h * 0.76, y + Math.cos(r) * h * 0.76]); };
  grabSchwert(170, 330, 230, 0.12, true); grabSchwert(900, 400, 190, -0.1, true); grabSchwert(1260, 300, 250, 0.06, true); grabSchwert(1640, 380, 200, -0.14, false); grabSchwert(-160, 260, 220, 0.1, false);
  fels(zB, 760, 430, 160, 70, 3, stein); fels(zB, 1460, 436, 200, 90, 7, steinD); fels(zB, 380, 150, 120, 46, 9, stein);
  kreuz(zB, 1040, 250, 170, 0xa8949c, 0.1); kreuz(zB, 60, 430, 150, 0xa8949c, -0.08);
  sB.plus(zB);
  const fetzen = new Schwarm(new Zeichnung({ k: 3.5, kf }).k_(chaikin([[0, 4], [50, 8], [96, -4], [70, -10], [100, -26], [40, -14], [0, -8]], 1), 0x8a2a38), fetzenPos.length); sB.plus(fetzen);
  const asche = new Schwarm(new Zeichnung({ k: 0 }).f([[-5, 0], [0, 4], [6, 0], [0, -4]], 0xffe0c0, { a: 0.85 }), 34); sB.plus(asche);
  const sV = schicht(82, 1.15);
  const nebel3 = [0, 1].map((i) => { const z = new Zeichnung({ k: 0 }); nebelBand(z, 70 + i * 170, 60, 0xfbe0cc, 0.26, 21 + i, 1700, { unten: 1 }); return sV.plus(z); });

  return {
    schichten: [sH, sS, sF, sM, sK, sN, sB, sV], boden: 400, breite: 1700, hoehe: 2500,
    anker: { boden_mitte: [540, 400], schloss: [BX, BY], schloss_tor: [BX, BY], schwert_grab: [900, 400], kreuz: [1040, 250], bogen: [1380, fnM(1380)], sonne: [330, 800] },
    zeichne(t) {
      glut.forEach((m, i) => { const s = 1 + 0.07 * Math.sin(t * 1.2 + i * 2); m.scale.set(s, s, 1); });
      wolken.forEach((m, i) => { m.position.x = -bruch(t * (0.018 + i * 0.01)) * 1500; });
      lichtF.setze((i) => { const a = klemme(Math.sin(t * (0.5 + 0.4 * zuf(i, 4)) + zuf(i, 9) * 6.28) * 4 + (i % 3 ? 0.3 : 2)) * (0.85 + 0.15 * Math.sin(t * 8 + i)); return a > 0.02 ? { x: fenster[i][0], y: fenster[i][1], s: fenster[i][2] * 0.95, a } : null; });
      fahne.scale.x = 1 + 0.2 * Math.sin(t * 6); fahne.rotation.z = 0.06 * Math.sin(t * 4);
      kreis.setze((i) => { const a = t * (0.5 + 0.07 * i) + i * 1.05; return { x: BX + (170 + i * 30) * Math.cos(a), y: BY + 560 + 60 * Math.sin(a) + i * 26, s: 0.42 * (1 + 0.25 * Math.sin(a)), sy: 0.25 + Math.abs(Math.sin(t * 7 + i * 2)), sx: Math.sin(a) > 0 ? -1 : 1 }; });
      schwarm.setze((i) => { const u = bruch(t * (0.06 + 0.03 * zuf(i, 1)) + zuf(i, 2)), x = 1950 - u * 2200; return { x, y: 1050 + 600 * zuf(i, 3) + 70 * Math.sin(u * 12 + i), s: 0.6 + 0.6 * zuf(i, 4), sy: 0.25 + Math.abs(Math.sin(t * 8 + i * 1.9)) }; });
      nebel1.forEach((m, i) => { m.position.x = -bruch(t * (0.02 + i * 0.012)) * 1500; m.position.y = 14 * Math.sin(t * 0.5 + i); });
      nebel2.forEach((m, i) => { m.position.x = -1600 + bruch(t * (0.03 + i * 0.015)) * 1600; m.position.y = 12 * Math.sin(t * 0.6 + i * 2); });
      nebel3.forEach((m, i) => { m.position.x = -bruch(t * (0.045 + i * 0.02)) * 1700; m.position.y = 14 * Math.sin(t * 0.7 + i * 2); });
      fetzen.setze((i) => ({ x: fetzenPos[i][0], y: fetzenPos[i][1], sx: 1 + 0.18 * Math.sin(t * 6 + i * 2), r: -0.2 + 0.3 * Math.sin(t * 3.2 + i * 1.4) + 0.1 * Math.sin(t * 8 + i) }));
      asche.setze((i) => { const u = bruch(t * (0.05 + 0.04 * zuf(i, 1)) + zuf(i, 2)); return { x: -200 + 2100 * zuf(i, 3) + u * 380 + 40 * Math.sin(u * 10 + i), y: 150 + 1500 * zuf(i, 4) + u * 260 + 30 * Math.sin(u * 7 + i * 2), s: 0.6 + 1.0 * zuf(i, 5), r: u * 9, a: Math.sin(u * Math.PI) }; });
    },
  };
}
