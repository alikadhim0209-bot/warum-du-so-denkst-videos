// kerker.js – Kellerzelle in der Germa-Burg: grobe Steinwand mit Fugen, Moos und Rissen, kleines vergittertes Fensterloch oben
// links mit kaltem Lichtstrahl (Staub darin), Fackel an der Wand (rechts, zweite weiter rechts außen), Holzpritsche an Ketten mit
// Decke und Strohsack, Stroh am Boden, Ketten mit Schellen an der Wand, Strichliste, Kiste als Ablage (Anker buch), Blechnapf,
// Eimer unter einem Wassertropfen, Mauseloch mit Maus hinter dem Strohhaufen. Vorn die Gitterstäbe mit Tür (eigene Schicht).
// Farbidee: warmes Fackel-Orange gegen kaltes Blau-Violett; dunkel, aber alles erkennbar.
// Optionen: gitter: 'zu' (Standard) | 'offen' (Tür aufgeschwenkt, Durchgang frei) · offenGrad: 0…1 (eigener Öffnungsgrad, 1 = ganz offen)
//           · ohneGitter: 1 (keine Gitter-Schicht, Blick von innen)
// Empfohlener Figuren-Maßstab: 0.6 (Erwachsener 960 px, Kind kleiner), boden = 330.
// Ebenen: 12 Zelle (alles hinter den Figuren) · 84 Gitter (VOR den Figuren).
// Anker: mitte, buch (auf der Kiste: Platz für Kochbuch und Topf), buch_boden (am Boden links neben der Kiste), kiste (Fuß der Kiste),
//        pritsche_sitz (Sitzfläche), tuer (Mitte der Gittertür am Boden), tuer_schloss, fackel (Flamme), fenster, eimer, maus (Mauseloch), napf
// Bewegt: Fackelflammen flackern, Lichthöfe pulsieren, Funken steigen, Staub schwebt im Lichtstrahl, Lichtstrahl atmet leicht,
//         Wassertropfen fällt in den Eimer (Spritzer), Ketten pendeln sacht, Maus läuft zum Krümel, schnuppert und läuft zurück.
import { Zeichnung, Schwarm, schicht, flammenForm, flacker, ellipse, chaikin, rechteck, kapsel, zuf, dunkel, hell, mixHex, bruch, klemme, weich, XA, XB, YA, YB } from './bau_ort2.js';

export function baue(b, opt = {}) {
  const kf = 0x16121f, FUGE = 0x343056, S = [0x5e5886, 0x68629a, 0x544e7c, 0x6a5e8e], HOLZ = 0x7c543a, HOLZD = 0x573828, EISEN = 0x474c64, EISENH = 0x7a809c, STROH = 0xd9b44c, KALT = 0xa8c8ff;
  const sW = schicht(12, 1), z = new Zeichnung({ k: 5, kf });
  // ---- Steinwand: Fugenfarbe als Grund, jeder Stein einzeln
  z.fre(XA, 540, XB - XA, YB - 540, FUGE);
  for (let r = 0, y = 562; y < YB; y += 118, r++) for (let c = 0, x = XA - (r % 2) * 105; x < XB; x += 210, c++) {
    const k = zuf(r * 57 + c, 3), w = 202 + (zuf(r * 13 + c, 5) - 0.5) * 8, t = S[Math.floor(k * 3.99)];
    z.f([[x + 12, y + 4], [x + w - 8, y + 4], [x + w, y + 12], [x + w, y + 106], [x + w - 8, y + 114], [x + 12, y + 114], [x + 4, y + 106], [x + 4, y + 12]], t, { hex2: mixHex(t, 0x2a2648, 0.55), v0: 1500, v1: 2700 });
    if (k > 0.45) z.linie([[x + 16, y + 104], [x + w - 30, y + 104]], 3, hell(t, 0.16));
    if (k < 0.3) z.f([[x + w - 60, y + 6], [x + w - 4, y + 6], [x + w - 4, y + 60]], dunkel(t, 0.8), { m: 1 });
    if (zuf(r * 7 + c, 9) > 0.86) z.linie([[x + 50, y + 100], [x + 70, y + 66], [x + 58, y + 44], [x + 84, y + 12]], 3, FUGE);                       // Riss
    if (y < 900 && zuf(r * 5 + c, 11) > 0.6) z.f(chaikin([[x + 10, y + 6], [x + 120, y + 6], [x + 100, y + 30], [x + 60, y + 22], [x + 30, y + 40]], 2), 0x3f7a6c, { a: 0.85 });   // Moos
  }
  // Strebepfeiler außen
  for (const x of [-420, 1370]) { z.re(x, 540, 170, YB, 0x4c4672, { s: 12 }); for (let y = 640; y < 2700; y += 180) z.fre(x + 4, y, 162, 4, FUGE); z.re(x - 16, 540, 202, 70, 0x565080, { k: 4 }); }
  // Deckenbalken
  z.fre(XA, 2230, XB - XA, YB, 0x241f3a); z.re(XA, 2150, XB - XA, 96, HOLZD, { k: 5 }); for (let x = XA + 60; x < XB; x += 330) { z.linie([[x, 2172], [x + 190, 2180]], 3, 0x3a2620); z.re(x + 240, 2130, 60, 130, 0x4a3024, { k: 4 }); }
  // ---- Fensterloch mit Gitter, kaltes Licht
  const FX = 250, FY = 1580, FW = 190, FH = 200;
  z.k_([[FX - FW / 2 - 40, FY - FH / 2 - 40], [FX + FW / 2 + 40, FY - FH / 2 - 40], [FX + FW / 2 + 40, FY + FH / 2 + 30], [FX - FW / 2 - 40, FY + FH / 2 + 30]], 0x7a74a6, { s: 8, ohneS: true });
  z.re(FX - FW / 2, FY - FH / 2, FW, FH, 0x9cc0f0, { k: 5, hex2: 0xe2f0ff, v0: FY - FH / 2, v1: FY + FH / 2 });
  z.f([[FX - FW / 2, FY - FH / 2], [FX + FW / 2, FY - FH / 2], [FX + FW / 2 - 26, FY - FH / 2 + 30], [FX - FW / 2 + 26, FY - FH / 2 + 30]], 0x4a4672);    // schräge Laibung unten
  z.f([[FX - FW / 2, FY - FH / 2], [FX - FW / 2 + 26, FY - FH / 2 + 30], [FX - FW / 2 + 26, FY + FH / 2], [FX - FW / 2, FY + FH / 2]], 0x3c3862);
  z.k_(chaikin([[FX - 60, FY + 40], [FX - 20, FY + 62], [FX + 30, FY + 50], [FX + 66, FY + 68], [FX + 40, FY + 36], [FX, FY + 30]], 1), 0xf4f8ff, { k: 0 });   // Wolke draußen
  for (const dx of [-48, 0, 48]) { z.fre(FX + dx - 9, FY - FH / 2, 18, FH, kf); z.fre(FX + dx - 4, FY - FH / 2, 8, FH, EISENH); }
  z.fre(FX - FW / 2, FY - 8, FW, 16, kf); z.fre(FX - FW / 2, FY - 3, FW, 7, EISENH);
  for (const [dx, l] of [[-70, 150], [-20, 240], [50, 120]]) z.f([[FX + dx, FY - FH / 2 - 40], [FX + dx + 14, FY - FH / 2 - 40], [FX + dx + 9, FY - FH / 2 - 40 - l], [FX + dx + 4, FY - FH / 2 - 40 - l]], 0x2f2c50, { a: 0.6 });   // Wasserspuren
  // Strichliste
  for (let g = 0; g < 7; g++) { const x = 600 + (g % 4) * 86, y = 1500 - Math.floor(g / 4) * 110; for (let i = 0; i < (g === 6 ? 3 : 4); i++) z.linie([[x + i * 15, y], [x + i * 15 + 3, y + 62]], 4, 0x9a94c0); if (g < 6) z.linie([[x - 10, y + 12], [x + 58, y + 50]], 4, 0x9a94c0); }
  // ---- Boden: Steinplatten in Perspektive
  const VX = 540, VY = 1050, reihen = [560, 512, 452, 376, 280, 160, 10, -180, -420];
  const px = (x0, y) => VX + (x0 - VX) * (VY - y) / (VY - 560);
  z.fre(XA, YA, XB - XA, 560 - YA, 0x4e4a72, { hex2: 0x3a3660, v0: 560, v1: -300 });
  for (let r = 0; r < reihen.length - 1; r++) for (let c = -12; c < 18; c++) { if ((r + c) % 2 && zuf(r * 9 + c, 2) > 0.3) continue; const a = c * 190 + (r % 2) * 95, y0 = reihen[r], y1 = reihen[r + 1]; z.f([[px(a, y0), y0], [px(a + 190, y0), y0], [px(a + 190, y1), y1], [px(a, y1), y1]], 0x5a5682, { a: 0.75 }); }
  for (const y of reihen) z.fre(XA, y - 2, XB - XA, 4, 0x2c2848);
  for (let r = 0; r < reihen.length - 1; r++) for (let c = -12; c < 18; c++) { const a = c * 190 + (r % 2) * 95, y0 = reihen[r], y1 = reihen[r + 1]; z.f([[px(a, y0) - 2, y0], [px(a, y0) + 2, y0], [px(a, y1) + 2, y1], [px(a, y1) - 2, y1]], 0x2c2848); }
  z.fre(XA, 520, XB - XA, 44, 0x1e1a36, { a: 0.5 });                                                                 // Schatten am Wandfuß
  // ---- Fackeln (Halter, Schaft, Kopf); Flammen und Lichthof als eigene Teile
  const FA = [[870, 1140], [1620, 1140], [-640, 1140]];
  for (const [x, y] of FA) {
    z.f(ellipse(x, y + 250, 34, 150, 0, 18), 0x1c1830, { a: 0.4 });                                                  // Ruß an der Wand
    z.re(x - 34, y - 70, 68, 100, EISEN, { k: 4.5, s: 5, ohneS: true }); for (const [dx, dy] of [[-22, -58], [22, -58], [-22, 18], [22, 18]]) z.kreis(x + dx, y + dy, 5, 5, EISENH, { k: 0, n: 8 });
    z.k_([[x - 12, y - 50], [x + 12, y - 50], [x + 18, y + 70], [x - 18, y + 70]], HOLZ, { k: 4.5, s: 4, ohneS: true });
    z.re(x - 30, y - 12, 60, 18, EISEN, { k: 4 });
    z.k_(chaikin([[x - 24, y + 60], [x + 24, y + 60], [x + 30, y + 104], [x - 30, y + 104]], 1), 0x3a2a26, { k: 4.5 }); for (const d of [72, 86]) z.linie([[x - 26, y + d], [x + 26, y + d + 6]], 4, 0x6a4a38);
  }
  // ---- Ketten-Ringe in der Wand (Ketten pendeln als eigene Teile)
  const KE = [[600, 1330, 9], [700, 1330, 7]];
  for (const [x, y] of KE) { z.re(x - 26, y - 6, 52, 40, EISEN, { k: 4 }); z.kreis(x, y + 14, 9, 9, EISENH, { k: 0, n: 10 }); }
  // ---- Pritsche: an zwei Wandketten, Bretter, Beine, Strohsack, Decke
  const PX0 = 10, PX1 = 520, PT = 650;
  z.f(ellipse((PX0 + PX1) / 2, 470, 300, 22, 0, 24), 0x1e1a36, { a: 0.45 });
  const kette = (q, a, bb, n, w = 9) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = a[0] + (bb[0] - a[0]) * u, y = a[1] + (bb[1] - a[1]) * u, wi = Math.atan2(bb[1] - a[1], bb[0] - a[0]) + Math.PI / 2; const e = ellipse(x, y, i % 2 ? w * 0.5 : w, Math.hypot(bb[0] - a[0], bb[1] - a[1]) / n * 0.72, wi + Math.PI / 2 - Math.PI / 2, 12); q.linie([...e, e[0]], 9, kf); q.linie([...e, e[0]], 4, EISENH); } };
  for (const x of [PX0 + 20, PX1 - 20]) { z.re(x - 20, 1010, 40, 34, EISEN, { k: 4 }); kette(z, [x, 1010], [x + (x < 200 ? -10 : 10), PT - 20], 9); }
  for (const x of [PX0 + 10, PX1 - 36]) z.re(x, 470, 28, 150, HOLZD, { k: 4.5, s: 4, ohneS: true });
  z.k_([[PX0 - 8, PT], [PX1 + 8, PT], [PX1 + 34, PT - 46], [PX0 - 34, PT - 46]], HOLZ, { k: 5 });
  for (const u of [0.33, 0.66]) z.linie([[PX0 - 8 - 26 * u, PT - 46 * u], [PX1 + 8 + 26 * u, PT - 46 * u]], 3, HOLZD);
  z.re(PX0 - 34, PT - 80, PX1 - PX0 + 68, 36, dunkel(HOLZ, 0.8), { k: 5 }); for (let x = PX0; x < PX1; x += 130) z.kreis(x + 20, PT - 62, 5, 5, EISENH, { k: 0, n: 8 });
  z.k_(chaikin([[PX0 + 4, PT - 20], [PX0 + 150, PT - 24], [PX0 + 160, PT + 26], [PX0 + 90, PT + 40], [PX0 + 6, PT + 30]], 2), 0xc9b47c, { s: 6, ohneS: true });                          // Strohsack
  z.linie([[PX0 + 30, PT + 22], [PX0 + 60, PT - 6]], 3, 0x8a7448); z.re(PX0 + 96, PT - 6, 34, 26, 0xa8905c, { k: 2.5 }); for (const [dx, dy] of [[6, 16], [28, 6]]) z.linie([[PX0 + 96 + dx - 5, PT + dy - 4], [PX0 + 96 + dx + 5, PT + dy + 4]], 2.5, 0x5a4830);
  z.k_(chaikin([[PX0 + 170, PT - 26], [PX1 + 20, PT - 30], [PX1 + 40, PT - 60], [PX1 + 30, PT - 150], [PX1 - 40, PT - 120], [PX1 - 110, PT - 160], [PX1 - 190, PT - 110], [PX0 + 230, PT - 70], [PX0 + 160, PT - 44]], 2), 0x8a4650, { s: 8, ohneS: true });   // Decke hängt über die Kante
  z.k_(chaikin([[PX0 + 180, PT - 30], [PX1 + 10, PT - 34], [PX1 + 6, PT + 8], [PX1 - 120, PT + 22], [PX0 + 260, PT + 6], [PX0 + 190, PT + 10]], 2), 0x9a525c, { k: 4.5 });
  z.linie([[PX0 + 250, PT - 2], [PX1 - 130, PT + 12], [PX1 - 10, PT - 4]], 3, 0x6a3440); z.re(PX1 - 150, PT - 120, 46, 40, 0x6a7a92, { k: 2.5 }); for (const [dx, dy] of [[0, 0], [46, 0], [0, 40], [46, 40]]) z.linie([[PX1 - 150 + dx - 6, PT - 120 + dy], [PX1 - 150 + dx + 6, PT - 120 + dy]], 2.5, 0xe8e0d0);
  // ---- Stroh
  const stroh = (q, x, y, w, h, seed) => {
    const p = [[x - w / 2, y]]; for (let i = 0; i <= 8; i++) { const a = Math.PI - (Math.PI * i) / 8; p.push([x + Math.cos(a) * w / 2 * (0.9 + 0.2 * zuf(i, seed)), y + Math.sin(a) * h * (0.75 + 0.4 * zuf(i, seed + 1))]); } p.push([x + w / 2, y]);
    q.k_(chaikin(p, 1), STROH, { k: 4, s: 6, ohneS: true });
    for (let i = 0; i < w / 9; i++) { const sx = x + (zuf(i, seed + 2) - 0.5) * w * 0.9, sy = y + zuf(i, seed + 3) * h * 0.6, a = (zuf(i, seed + 4) - 0.5) * 2.4, l = 30 + 40 * zuf(i, seed + 5); q.linie([[sx, sy], [sx + Math.sin(a) * l, sy + Math.abs(Math.cos(a)) * l * 0.6 + 4]], 3, i % 3 ? 0xa8842c : 0xf4dc84); }
    for (let i = 0; i < 6; i++) { const sx = x + (zuf(i, seed + 6) - 0.5) * w * 1.3, a = (zuf(i, seed + 7) - 0.5) * 2; q.linie([[sx, y - 6 + zuf(i, seed + 8) * 10], [sx + Math.cos(a) * 46, y - 4 + Math.sin(a) * 8]], 4, i % 2 ? STROH : 0xa8842c); }
  };
  stroh(z, 250, 474, 380, 90, 3); stroh(z, -330, 480, 300, 80, 5); stroh(z, 1560, 470, 330, 90, 8);
  for (let i = 0; i < 26; i++) { const x = -200 + zuf(i, 21) * 1500, y = 250 + zuf(i, 22) * 230, a = zuf(i, 23) * 3; z.linie([[x, y], [x + Math.cos(a) * 40, y + Math.sin(a) * 9]], 4, i % 2 ? STROH : 0xa8842c); }
  // ---- Kiste als Ablage (Anker buch), Blechnapf mit Löffel
  const KX = 770, KY = 452, KW = 190, KH = 124;
  z.f(ellipse(KX + 10, KY, 130, 18, 0, 20), 0x1e1a36, { a: 0.45 });
  z.k_([[KX - KW / 2, KY + KH], [KX + KW / 2, KY + KH], [KX + KW / 2 - 22, KY + KH + 34], [KX - KW / 2 + 22, KY + KH + 34]], hell(HOLZ, 0.16), { k: 5 });
  z.re(KX - KW / 2, KY, KW, KH, HOLZ, { k: 5, s: 7 }); for (const [a, bq, c, d] of [[0, 0, KW, 20], [0, KH - 20, KW, 20], [0, 0, 20, KH], [KW - 20, 0, 20, KH]]) z.re(KX - KW / 2 + a, KY + bq, c, d, dunkel(HOLZ, 0.84), { k: 2.5 });
  z.linie([[KX - KW / 2 + 22, KY + 22], [KX + KW / 2 - 22, KY + KH - 22]], 14, kf); z.linie([[KX - KW / 2 + 22, KY + 22], [KX + KW / 2 - 22, KY + KH - 22]], 8, dunkel(HOLZ, 0.84));
  for (const [dx, dy] of [[10, 10], [KW - 10, 10], [10, KH - 10], [KW - 10, KH - 10]]) z.kreis(KX - KW / 2 + dx, KY + dy, 4, 4, 0x2a2430, { k: 0, n: 8 });
  const NX = 590, NY = 430;
  z.f(ellipse(NX, NY - 4, 66, 10, 0, 16), 0x1e1a36, { a: 0.4 }); z.k_(chaikin([[NX - 54, NY + 34], [NX + 54, NY + 34], [NX + 38, NY - 4], [NX - 38, NY - 4]], 1), 0x8e94a8, { k: 4, s: 4, ohneS: true }); z.kreis(NX, NY + 34, 54, 10, 0x6a7086, { k: 4, n: 20 }); z.f(ellipse(NX, NY + 33, 40, 6, 0, 16), 0xc8b88a);
  z.linie([[NX + 20, NY + 36], [NX + 84, NY + 62]], 9, kf); z.linie([[NX + 20, NY + 36], [NX + 84, NY + 62]], 4, 0xb8bccc);
  // ---- Mauseloch, Krümel
  const MX = 1150, MY = 560;
  z.k_(chaikin([[MX - 40, MY - 22], [MX - 40, MY + 30], [MX - 22, MY + 56], [MX + 22, MY + 56], [MX + 40, MY + 30], [MX + 40, MY - 22]], 2), 0x0e0b16, { k: 4 });
  z.fre(MX - 60, MY - 40, 120, 22, 0x1e1a36); z.k_(chaikin([[872, 470], [888, 480], [904, 472], [892, 462]], 1), 0xe8c878, { k: 3 }); z.kreis(858, 464, 4, 4, 0xe8c878, { k: 2, n: 8 });
  // ---- Eimer (Rückseite), Tropfstelle an der Decke
  const EX = 1010, EY = 440;
  z.f(ellipse(EX, EY - 2, 96, 16, 0, 20), 0x1e1a36, { a: 0.45 }); z.kreis(EX, EY + 128, 74, 16, 0x3a2a24, { k: 4.5, n: 24 }); z.f(ellipse(EX, EY + 122, 62, 10, 0, 20), 0x6f8ec0); z.f(ellipse(EX - 14, EY + 124, 22, 4, 0, 12), 0xb8d0f0);
  z.k_(chaikin([[EX - 30, 2150], [EX + 30, 2150], [EX + 12, 2110], [EX, 2086], [EX - 12, 2110]], 1), 0x4a4672, { k: 4 }); z.f(ellipse(EX, 2092, 7, 10, 0, 10), 0xb8d0f0);
  // ---- Lichtstrahl vom Fenster und Lichtfleck am Boden (liegt über Wand und Dingen)
  sW.plus(z);
  const zs = new Zeichnung({ k: 0 });
  zs.f([[FX - FW / 2 + 10, FY + FH / 2 - 10], [FX + FW / 2 - 6, FY + FH / 2 - 10], [930, 430], [470, 300]], KALT, { a: 0.26, a2: 0.07, v0: FY + 80, v1: 300 });
  zs.f([[FX - FW / 2 + 40, FY + FH / 2 - 10], [FX + 20, FY + FH / 2 - 10], [740, 400], [560, 330]], 0xe2efff, { a: 0.16, a2: 0.03, v0: FY + 80, v1: 300 });
  zs.f(chaikin([[470, 300], [930, 430], [820, 470], [420, 350]], 1), KALT, { a: 0.24 });
  const strahl = sW.plus(zs);
  const staub = new Schwarm(new Zeichnung({ k: 0 }).kreis(0, 0, 3.5, 3.5, 0xf0f6ff, { k: 0, n: 8 }), 26); sW.plus(staub);
  // Ketten mit Schellen (pendeln)
  const ketten = KE.map(([x, y, n], i) => { const q = new Zeichnung({ k: 4, kf }); kette(q, [0, 0], [0, -n * 38], n, 10); const e = ellipse(0, -n * 38 - 34, 30, 34, 0, 20); q.linie([...e, e[0]], 20, kf); q.linie([...e, e[0]], 11, EISEN); q.linie(e.slice(2, 8), 4, EISENH); q.re(-10, -n * 38 - 10, 20, 16, EISEN, { k: 3 }); const m = sW.plus(q); m.position.set(x, y + 8, 0); return m; });
  // Fackel-Lichthöfe, Flammen, Funken
  const hz = new Zeichnung({ k: 0 }); hz.kreis(0, 0, 1, 1, 0xff9440, { k: 0, a: 0.12, n: 40 }); hz.kreis(0, 0, 0.66, 0.66, 0xffb050, { k: 0, a: 0.14, n: 36 }); hz.kreis(0, 0, 0.36, 0.36, 0xffd070, { k: 0, a: 0.18, n: 30 });
  const hoefe = new Schwarm(hz, FA.length); sW.plus(hoefe);
  const zb = new Zeichnung({ k: 0 }); for (const [x] of FA) zb.f(ellipse(x, 440, 330, 60, 0, 30), 0xffa048, { a: 0.2 }); sW.plus(zb);
  const flammen = new Schwarm(flammenForm(), FA.length * 3); sW.plus(flammen);
  const funken = new Schwarm(new Zeichnung({ k: 0 }).f([[-4, 0], [0, 6], [4, 0], [0, -6]], 0xffd070), 14); sW.plus(funken);
  // Tropfen, Spritzer, Eimer-Vorderseite, Maus, Strohhaufen vor dem Mauseloch
  const tropf = new Schwarm(new Zeichnung({ k: 0 }).f(chaikin([[0, 16], [6, 0], [0, -8], [-6, 0]], 2), 0xcfe2ff), 1); sW.plus(tropf);
  const spritz = new Schwarm(new Zeichnung({ k: 0 }).kreis(0, 0, 4, 4, 0xcfe2ff, { k: 0, n: 8 }), 4); sW.plus(spritz);
  const ze = new Zeichnung({ k: 5, kf });
  ze.k_(chaikin([[EX - 60, EY], [EX + 60, EY], [EX + 76, EY + 126], [EX - 76, EY + 126]], 1), HOLZ, { k: 5, s: 7, ohneS: true });
  for (const dx of [-36, -10, 16, 42]) ze.linie([[EX + dx, EY + 4], [EX + dx * 1.2, EY + 122]], 3, HOLZD);
  for (const [y, w] of [[EY + 24, 64], [EY + 96, 73]]) ze.re(EX - w, y, 2 * w, 16, EISEN, { k: 3.5 });
  ze.linie(chaikin([[EX - 74, EY + 120], [EX - 96, EY + 170], [EX, EY + 214], [EX + 96, EY + 170], [EX + 74, EY + 120]], 2), 12, kf); ze.linie(chaikin([[EX - 74, EY + 120], [EX - 96, EY + 170], [EX, EY + 214], [EX + 96, EY + 170], [EX + 74, EY + 120]], 2), 5, EISENH);
  sW.plus(ze);
  const zm = new Zeichnung({ k: 3, kf });                                                                             // Maus schaut nach links (−x)
  zm.linie(chaikin([[30, 10], [56, 6], [74, 18], [92, 12]], 2), 7, kf); zm.linie(chaikin([[30, 10], [56, 6], [74, 18], [92, 12]], 2), 3, 0xd8a0a8);
  for (const dx of [-14, 16]) zm.kreis(dx, 0, 6, 4, 0xd8a0a8, { k: 2.5, n: 8 });
  zm.k_(chaikin([[-40, 10], [-22, 30], [10, 36], [34, 24], [36, 4], [-20, 2]], 2), 0x9a94a8, { k: 3 }); zm.kreis(-14, 34, 9, 10, 0xb8a8b8, { k: 3, n: 12 }); zm.kreis(-14, 33, 5, 6, 0xe8b8c0, { k: 0, n: 10 });
  zm.kreis(-27, 19, 3, 3, 0x12101a, { k: 0, n: 8 }); zm.kreis(-41, 11, 3.5, 3.5, 0xe88a9a, { k: 0, n: 8 }); zm.linie([[-38, 12], [-54, 18]], 1.6, kf); zm.linie([[-38, 10], [-54, 6]], 1.6, kf);
  const maus = sW.plus(zm);
  const zh = new Zeichnung({ k: 5, kf }); stroh(zh, 1300, 476, 300, 150, 12); sW.plus(zh);

  // ---- Gitter (vor den Figuren): feste Stäbe links/rechts/oben, Tür dazwischen
  const schichten = [sW];
  const TL = 300, TR = 780, TU = 196, TO = 2040, k0 = klemme(opt.offenGrad ?? (opt.gitter === 'offen' ? 1 : 0));
  if (!opt.ohneGitter) {
    const sG = schicht(84, 1), g = new Zeichnung({ k: 6, kf }), ST = 0x3c4158, STH = 0x6c7290, STD = 0x2a2e42;
    const stab = (q, x, y0, y1, w = 26) => { q.re(x - w / 2, y0, w, y1 - y0, ST, { k: 5 }); q.fre(x - w / 2 + 3, y0, w * 0.22, y1 - y0, STH); q.fre(x + w * 0.16, y0, w * 0.34, y1 - y0, STD); };
    const riegel = (q, x0, x1, y, h = 34) => { q.re(x0, y - h / 2, x1 - x0, h, ST, { k: 5 }); q.fre(x0, y + h / 2 - 8, x1 - x0, 5, STH); q.fre(x0, y - h / 2, x1 - x0, 9, STD); for (let x = x0 + 30; x < x1 - 10; x += 120) q.kreis(x, y, 5, 5, STH, { k: 0, n: 8 }); };
    for (let x = TL - 150; x > XA; x -= 150) stab(g, x, TU - 20, YB, 24);
    for (let x = TR + 150; x < XB; x += 150) stab(g, x, TU - 20, YB, 24);
    for (let x = TL + 140; x < TR - 60; x += 112) stab(g, x, TO, YB, 20);
    for (const y of [250, 900]) { riegel(g, XA, TL - 10, y); riegel(g, TR + 10, XB, y); }
    riegel(g, XA, XB, 2230, 40);
    g.re(XA, TU - 60, TL - XA - 14, 60, 0x4a4672, { k: 5 }); g.re(TR + 14, TU - 60, XB, 60, 0x4a4672, { k: 5 });                      // Steinschwelle unter den festen Stäben
    g.re(TL - 22, TU - 60, 44, YB, ST, { k: 6 }); g.fre(TL - 16, TU - 60, 9, YB, STH); g.fre(TL + 6, TU - 60, 14, YB, STD);            // Türpfosten
    g.re(TR - 22, TU - 60, 44, YB, ST, { k: 6 }); g.fre(TR - 16, TU - 60, 9, YB, STH); g.fre(TR + 6, TU - 60, 14, YB, STD);
    riegel(g, TL - 22, TR + 22, TO + 26, 52);
    g.re(TR - 6, 825, 40, 150, STD, { k: 4 });                                                                                   // Schließblech am Pfosten
    for (const y of [520, 1120, 1720]) { g.re(TL - 34, y, 40, 90, STD, { k: 4 }); g.kreis(TL - 14, y + 45, 7, 7, STH, { k: 0, n: 8 }); }   // Türbänder
    sG.plus(g);
    // Tür: Ursprung am Türband (x = TL), wird beim Öffnen in x gestaucht (schwenkt zum Betrachter)
    const d = new Zeichnung({ k: 6, kf }), TB = TR - TL - 26;
    for (let x = 128; x < TB - 60; x += 112) stab(d, x, TU + 20, TO - 20, 20);
    stab(d, 26, TU, TO, 34); stab(d, TB - 14, TU, TO, 34);
    for (const y of [TU + 20, 900, TO - 20]) riegel(d, 10, TB, y, 40);
    d.re(TB - 100, 805, 112, 190, ST, { k: 5, s: 6, ohneS: true }); d.fre(TB - 94, 975, 100, 8, STH); for (const [dx, dy] of [[-88, 819], [0, 819], [-88, 981], [0, 981]]) d.kreis(TB + dx, dy, 5, 5, STH, { k: 0, n: 8 });
    d.kreis(TB - 44, 915, 16, 16, 0x0e0b16, { k: 3, n: 14 }); d.f([[TB - 50, 911], [TB - 38, 911], [TB - 34, 861], [TB - 54, 861]], 0x0e0b16);
    const tuer = sG.plus(d); tuer.position.set(TL + 12, 0, 0); tuer.scale.x = 1 - 0.8 * k0;
    if (k0 > 0.02) tuer.material.uniforms.hellig.value = 1 - 0.14 * k0;
    schichten.push(sG);
  }

  const mausX = (t) => { const P = 11, u = ((t % P) + P) % P; return u < 2.2 ? [weich(u / 2.2), -1, 1] : u < 5.4 ? [1, u < 5 ? -1 : -1 + 2 * weich((u - 5) / 0.4), 0] : u < 7.4 ? [1 - weich((u - 5.4) / 2), 1, 1] : [0, 1, 0]; };   // [Weg 0…1, Blickrichtung, läuft]
  return {
    schichten, boden: 330, breite: 1900, hoehe: 2600,
    anker: { mitte: [540, 330], buch: [KX, KY + KH + 18], buch_boden: [NX - 130, 400], kiste: [KX, KY], pritsche_sitz: [300, PT - 20], tuer: [(TL + TR) / 2, 330], tuer_schloss: [TR - 58, 915], fackel: [FA[0][0], FA[0][1] + 150], fenster: [FX, FY], eimer: [EX, EY], maus: [MX, MY], napf: [NX, NY + 34] },
    zeichne(t) {
      strahl.material.uniforms.alpha.value = 0.88 + 0.12 * Math.sin(t * 0.7) + 0.04 * Math.sin(t * 2.9);
      staub.setze((i) => { const u = bruch(t * (0.02 + 0.025 * zuf(i, 1)) + zuf(i, 2)), v = zuf(i, 3), y = FY - 60 - u * 1150, k = (FY + 90 - y) / 1300; return { x: FX - 70 + v * 150 + k * (300 + v * 330) + 12 * Math.sin(t * 0.8 + i), y, s: (0.5 + zuf(i, 5)) * Math.sin(u * Math.PI) }; });
      ketten.forEach((m, i) => { m.rotation.z = 0.035 * Math.sin(t * 1.1 + i * 2.2) + 0.012 * Math.sin(t * 2.7 + i); });
      hoefe.setze((i) => ({ x: FA[i][0], y: FA[i][1] + 170, s: 430 * (1 + 0.07 * Math.sin(t * 9 + i * 2) + 0.05 * Math.sin(t * 21 + i) + 0.04 * Math.sin(t * 3.3 + i)) }));
      flammen.setze((j) => { const i = Math.floor(j / 3), k = j % 3; return flacker(t * 1.1, j, FA[i][0] + (k - 1) * 18, FA[i][1] + 98 + (k === 1 ? 0 : -6), k === 1 ? 150 : 96); });
      funken.setze((j) => { const i = j % 2 ? 1 : 0, u = bruch(t * (0.45 + 0.3 * zuf(j, 1)) + zuf(j, 2)); return { x: FA[i][0] - 30 + 60 * zuf(j, 3) + 24 * Math.sin(u * 8 + j), y: FA[i][1] + 200 + u * 300, s: (0.5 + zuf(j, 5)) * (1 - u) }; });
      const P = 2.6, u = bruch(t / P), yT = 2080, yB = EY + 128;
      tropf.setze(() => (u < 0.3 ? { x: EX, y: yT, s: 0.3 + 2.3 * u } : u < 0.62 ? { x: EX, y: yT - ((u - 0.3) / 0.32) ** 2 * (yT - yB), sy: 1.3 } : null));
      spritz.setze((i) => { if (u < 0.62 || u > 0.86) return null; const v = (u - 0.62) / 0.24, dx = (i - 1.5) * 26; return { x: EX + dx * v, y: yB + 8 + Math.sin(Math.PI * v) * (50 + i * 9), s: Math.sin(Math.PI * v) }; });
      const [mk, ri, laeuft] = mausX(t), mx = 1260 - mk * 320;
      maus.position.set(mx, 466 + (laeuft ? Math.abs(Math.sin(t * 22)) * 4 : 2 * Math.sin(t * 9) * (mk > 0.5 ? 1 : 0)), 0); maus.scale.x = -ri; maus.rotation.z = laeuft ? 0.04 * Math.sin(t * 22) : (mk > 0.5 ? 0.07 * Math.sin(t * 5) : 0);
    },
  };
}
