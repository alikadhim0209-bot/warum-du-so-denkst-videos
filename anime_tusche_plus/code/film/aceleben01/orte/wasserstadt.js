// wasserstadt.js – Water Seven (ruffyleben01, o3): Stadt auf Kanälen, Sandsteinhäuser, rote Kräne, Werft. boden = 400.
// opt.zeit: tag | nacht | morgen (Standard je teil).   opt.teil: dock | kap | gasse | halle
//   dock  – Trockendock tagsüber: Schiffsrumpf auf Stützen mit Riss im Kiel und geflickten Blechen, Gerüst, Kran, Werftarbeiter. Anker: kiel, riss, huelle_bug, hammer, kai
//   kap   – Kap bei Nacht (Wind): Straße am Klippenrand, Laternen, Mond, Schiff vor dem Kap. Anker: kante, laterne, schiff, mitte
//   gasse – Gasse am Kanal, Nacht, Wind, steigende Wellen: Steinbrücke (Deck y 640), ferne Brücke, beleuchtete Fenster, Wäsche, Zug-Lichter. Anker: bruecke_mitte, bruecke_fern, fenster, bruecke_links/rechts
//   halle – Werft-Halle am Kap, sonniger Morgen: Hallentor frontal (Doppeltor, Markenzeichen „ani.verse · Dock 22“ aufgemalt, teilt sich mit dem Tor),
//           Kai, Slip ins Wasser. opt.torAuf = [t0, t1]: Tor fährt auf. Anker: tor, tor_mitte, kai, slip_oben, wasser
// Bewegt (je Ansicht ≥ 4): Kanalwasser, Wolken, Möwen, Kräne schwenken, Werftarbeiter, Laternen/Flackern, Wäsche, Rauch, Wind-Laub, Boote, Zug.
import { Ort, himmel, wolkenZug, voegel, wellen, grasKante, bueschel, fass, kiste, stein, fahne, rauch, treiben, sterne, berge, huegel, klumpen, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { zeichen } from '../motor/markenzeichen2d.js';
import { stadthaus, laterne, nebel, kran, waescheleine, boot, schiffSilhouette, maennchen, mod } from './o3_helfer.js';

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'dock';
  const zeit = opt.zeit ?? (teil === 'kap' || teil === 'gasse' ? 'nacht' : teil === 'halle' ? 'morgen' : 'tag');
  const nacht = zeit === 'nacht', morgen = zeit === 'morgen';
  const ort = new Ort(b, { breite: 3400, hoehe: 2600, boden: 400, ton: nacht ? [0x1c2a5c, 0.4] : morgen ? [0xffe0a8, 0.09] : null });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, rz = zufall(teil.length * 7 + 3), HY = 1000;
  const DU = nacht ? 0x2c3c6e : morgen ? 0xfbe8c8 : 0xcfe4ee;
  const STEIN = 0x9a9488, SAND = [0xe0d0aa, 0xd8c498, 0xe8dcba, 0xd2bf94, 0xe4d2a4], DACH = [0xb5573a, 0xa8553c, 0xc2663f, 0x9c5238], LADEN = [0x4f7a8a, 0x5a8a6c, 0x8a5a4a, 0x6a7a9a];
  const wasserF = nacht ? 0x3a5a92 : morgen ? 0x78bcd4 : 0x4faacb, wasserD = nacht ? 0x2c4678 : morgen ? 0x5aa6c4 : 0x3a92b8;
  // ---------------------------------------------------------------- Himmel
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 200, X1 + 200, 700, 2700, nacht ? [0x4a5c92, 0x3f5086, 0x34447a, 0x2a3866, 0x212d54] : morgen ? [0xfdf0cc, 0xf8e6c4, 0xdde6e2, 0xbcdcea, 0xa0cdea] : [0xe6f2f6, 0xcce6f0, 0xb0daee, 0x98ccea, 0x80bae2]);
  if (nacht) { sterne(m0, X0, 1300, X1, 2600, 110, { seed: 7 }); m0.flach(ellipse(1500, 1780, 170, 170, 0, 40), 0xfdf6d4, { alpha: 0.14 }); m0.flach(ellipse(1500, 1780, 112, 112, 0, 40), 0xfdf6d4, { alpha: 0.22 }); m0.flach(ellipse(1500, 1780, 78, 78, 0, 40), 0xfbf2cc); m0.flach(ellipse(1478, 1796, 16, 14, 0, 12), 0xe0d8b4); m0.flach(ellipse(1524, 1760, 11, 10, 0, 12), 0xe0d8b4); }
  else { const so = morgen ? [200, 1280, 90] : [1700, 1900, 80]; m0.flach(ellipse(so[0], so[1], so[2] * 2.2, so[2] * 2.2, 0, 40), 0xffffff, { alpha: 0.16 }); m0.flach(ellipse(so[0], so[1], so[2], so[2], 0, 40), morgen ? 0xfff0c0 : 0xfffbe6); }
  const sw = ort.schicht(3, 0.12);
  wolkenZug(ort, sw, [{ x: -900, y: 1850, b: 460, h: 120, v: nacht ? 30 : 15, seed: 2 }, { x: 100, y: 1520, b: 520, h: 130, v: nacht ? 38 : 19, seed: 5 }, { x: 900, y: 2000, b: 400, h: 100, v: nacht ? 26 : 12, seed: 7 }, { x: 1500, y: 1380, b: 340, h: 80, v: nacht ? 42 : 22, seed: 9 }, { x: 2100, y: 1760, b: 460, h: 110, v: nacht ? 32 : 17, seed: 3 }], { farbe: nacht ? 0x56679c : morgen ? 0xfff2dc : 0xffffff, schattenFarbe: nacht ? 0x3a4a80 : morgen ? 0xe8bca0 : undefined, kontur: 2.5 });
  if (!nacht) voegel(ort, sw, { n: 6, y0: 1250, y1: 1900, groesse: 26, v: 66, kontur: 2, seed: 12 });
  // ---------------------------------------------------------------- Ferne: Meer, Stadt am Hang
  const s1 = ort.schicht(10, 0.25), m1 = s1.maler({ kontur: 2.5, dunst: [DU, 0.35] });
  m1.rechteck(X0, 260, X1 - X0, HY - 260, wasserF, { kontur: 0 });
  m1.wiege((x) => [14, 0, x * 0.03, 1.6]);
  for (let i = 0; i < 90; i++) { const x = X0 + rz() * (X1 - X0), y = 420 + rz() * (HY - 470), w = 20 + rz() * 80; m1.linie([[x, y], [x + w, y]], 3, i % 3 ? mische(wasserF, 0xffffff, nacht ? 0.25 : 0.7) : wasserD); }
  m1.wiege(null);
  berge(m1, 1500, 2380, HY - 4, 120, mische(0x86b0a8, DU, 0.2), { seed: 5, n: 2, tief: 2, kontur: 2 });
  schiffSilhouette(ort, s1, 1000, HY - 80, 300, { dunst: [DU, 0.45], flagge: 0xc0402c, phase: 1 });
  schiffSilhouette(ort, s1, -260, HY - 130, 220, { dunst: [DU, 0.5], maste: 1, phase: 3, rumpf: 0x6a5a4a });
  const s2 = ort.schicht(14, 0.4), m2 = s2.maler({ kontur: 2.8, dunst: [DU, 0.2] });
  const hf = (x) => 640 + 400 * Math.exp(-(((x - 1250) / 780) ** 2)) + 20 * Math.sin(x * 0.006);
  huegel(m2, hf, X0, X1, 300, mische(nacht ? 0x6a7a90 : 0xa8b49a, DU, 0.2), { kontur: 3 });
  for (let i = 0, x = X0 + 30; x < X1 - 60; i++) {
    const w = 90 + rz() * 70, hh = 100 + rz() * 130, base = hf(x) - 18 - rz() * 60;
    stadthaus(m2, x + w / 2, base, w, hh, { wand: SAND[i % 5], dach: DACH[(i * 3) % 4], laden: LADEN[i % 4], kontur: 2.4, nacht, seed: i + 5, kamin: i % 3 === 0, tuer: i % 2 ? null : 0 });
    x += w * (0.75 + rz() * 0.4);
  }
  const tw = 1460;                                                                         // Glockenturm mit Uhr
  m2.teil([[tw - 60, hf(tw) - 20], [tw + 60, hf(tw) - 20], [tw + 52, hf(tw) + 400], [tw - 52, hf(tw) + 400]], 0xd8c8a0, { kontur: 3, schatten: 10 });
  m2.kreis(tw, hf(tw) + 320, 30, 0xf4efe0, { kontur: 3 }); m2.linie([[tw, hf(tw) + 320], [tw, hf(tw) + 344]], 3, 0x2a2420); m2.linie([[tw, hf(tw) + 320], [tw + 16, hf(tw) + 314]], 3, 0x2a2420);
  m2.teil([[tw - 70, hf(tw) + 400], [tw + 70, hf(tw) + 400], [tw, hf(tw) + 560]], 0x4f7a8a, { kontur: 3, schatten: 8 });
  rauch(ort, s2, 760, hf(760) + 220, { groesse: 0.8, hoehe: 260, drift: 55, dauer: 7, n: 5, dunst: [DU, 0.2], farbe: nacht ? 0xb8bcd0 : 0xe8e4dc });
  rauch(ort, s2, 1980, hf(1980) + 200, { groesse: 0.7, hoehe: 240, drift: 50, dauer: 8, n: 5, dunst: [DU, 0.2], farbe: nacht ? 0xb8bcd0 : 0xe8e4dc });
  // ---------------------------------------------------------------- Mitte: Häuserzeile am Kanal (Parallaxe 0,7)
  const s3 = ort.schicht(20, 0.7), m3 = s3.maler({ kontur: 3, dunst: [DU, 0.1] });
  const zeile = (x0, x1, base, hmin, hmax, seed) => { const r = zufall(seed); let x = x0; for (let i = 0; x < x1; i++) { const w = 170 + r() * 110, h = hmin + r() * (hmax - hmin); stadthaus(m3, x + w / 2, base, w, h, { wand: SAND[(i + seed) % 5], dach: DACH[(i * 3 + seed) % 4], laden: LADEN[(i + seed) % 4], nacht, seed: seed * 10 + i, balkon: i % 4 === 1, tuer: i % 3 === 0 ? null : (r() - 0.5) }); x += w + 6 + r() * 22; } };
  const anker = { mitte: [540, 400] };
  // ---------------------------------------------------------------- Teile
  if (teil === 'dock') {
    zeile(X0, X1, 600, 300, 520, 3);
    const sk = ort.schicht(24, 1), k = sk.maler({ kontur: 3.5, dunst: [DU, 0.05] });                      // Kanal + Gegenufer
    k.rechteck(X0, 400, X1 - X0, 200, wasserF, { kontur: 0 }); wellen(sk.maler({ kontur: 2.5 }), X0, X1, 470, wasserD, { amp: 8, len: 160, yU: 400, freq: 1.6, seed: 4 });
    k.rechteck(X0, 520, X1 - X0, 80, STEIN, { kontur: 3 }); for (let x = X0; x < X1; x += 90) k.linie([[x, 520], [x, 600]], 2, dunkler(STEIN, 0.3));
    boot(ort, sk, -380, 452, 200, { segel: 0xf2ecdc, phase: 1 }); boot(ort, sk, 1950, 452, 170, { ruder: true, phase: 4, holz: 0x7a5a42 });
    // Rumpf auf Stützen (Trockendock)
    const sh = ort.schicht(28, 1), h = sh.maler({ kontur: 5 }), holz = 0xcfae7c, KY = 480;
    for (let x = -80; x < 1500; x += 230) { h.rechteck(x - 36, 400, 72, 84, 0x7a5a3c, { kontur: 3.5, schatten: 6 }); h.rechteck(x - 52, 396, 104, 14, 0x5a4230, { kontur: 3 }); }
    const rumpf = [[-150, KY + 60], [0, KY + 18], [300, KY], [900, KY], [1300, KY + 34], [1560, KY + 190], [1690, KY + 400], [1700, 1060], [-80, 1060], [-230, 940], [-250, 700]];
    h.teil(rumpf, holz, { kontur: 5, glatt: 1, schatten: 22 });
    for (let i = 0; i < 9; i++) { const y = KY + 60 + i * 66; h.linie([[-150 + i * 8, y], [300, y - 4 + i], [900, y - 2 + i], [1300 + i * 34, y + 12 + i * 5], [1650 + i * 3, y + 30 + i * 6]].filter(([, yy]) => yy < 1050), 3, dunkler(holz, 0.4)); }
    h.teil([[-130, KY + 56], [0, KY + 16], [1290, KY + 30], [1500, KY + 140], [1500, KY + 96], [1280, KY + 6], [0, KY - 8], [-140, KY + 20]], 0x5a4234, { kontur: 3.5 });   // Kiel
    for (const [x, y, w, hh, f] of [[240, 700, 150, 90, 0xb48a5a], [520, 820, 130, 100, 0x8f7a68], [1040, 640, 170, 80, 0xa0663f], [1230, 770, 120, 110, 0xc9ac80], [60, 560, 130, 70, 0x8a8e96]]) {                // geflickte Bleche/Bretter
      h.rechteck(x, y, w, hh, f, { kontur: 3, schatten: 4 });
      for (const [dx, dy] of [[8, 8], [w - 8, 8], [8, hh - 8], [w - 8, hh - 8]]) h.kreis(x + dx, y + dy, 3.4, 0x3a3432, { kontur: 0, n: 8 });
    }
    h.teil([[860, KY - 4], [905, KY + 70], [880, KY + 120], [940, KY + 190], [900, KY + 260], [962, KY + 320], [986, KY + 250], [948, KY + 170], [980, KY + 100], [930, KY + 40], [948, KY - 4]], 0x2a2420, { kontur: 3 });   // Riss im Kiel
    h.linie([[905, KY + 70], [880, KY + 120], [940, KY + 190]], 3, 0xe8d6b0);
    h.rechteck(-100, 1030, 1800, 36, 0x7a5a3c, { kontur: 4 }); for (let x = -80; x < 1700; x += 70) h.rechteck(x, 1066, 14, 70, 0x9a7048, { kontur: 3 }); h.linie([[-100, 1136], [1700, 1136]], 12, 0x2a2420); h.linie([[-100, 1136], [1700, 1136]], 7, 0x8a6a48);
    for (const [x, y, rr] of [[1470, 940, 26], [1300, 1000, 22]]) h.kreis(x, y, rr, 0x6a5a48, { kontur: 3, n: 14 });
    const sg = ort.schicht(32, 1), g = sg.maler({ kontur: 3.5 });                                                // Gerüst vor dem Rumpf
    for (const x of [380, 760, 1130, 1480]) { g.linie([[x, 400], [x + 8, 1120]], 12, 0x2a2420); g.linie([[x, 400], [x + 8, 1120]], 7, 0xa07a50); }
    for (const [y, x0, x1] of [[700, 340, 800], [900, 1090, 1520]]) { g.rechteck(x0, y, x1 - x0, 20, 0xb89060, { kontur: 3.5, schatten: 4 }); g.linie([[x0 + 40, y], [x0 + 140, y - 110]], 5, 0x7a5a38); }
    for (let i = 0; i < 11; i++) g.linie([[760 + 4, 420 + i * 60], [1130, 480 + i * 60]], 4, 0x7a5a38);
    leute(ort, sg, [{ x: 520, y: 720, h: 320, tun: 'hacken', werkzeug: 0x6a4a34, phase: 0.4 }, { x: 1330, y: 920, h: 320, tun: 'hacken', werkzeug: 0x6a4a34, phase: 2.1 }, { x: 960, y: 920, h: 320, tun: 'fegen', werkzeug: 0x6a4a34, phase: 1 }]);
    const sv = ort.schicht(36, 1), v = sv.maler({ kontur: 3.5 });                                                  // Vorrat auf dem Kai
    kiste(v, -560, 396, 110, 90, {}); kiste(v, -440, 396, 90, 74, {}); kiste(v, -500, 470, 80, 66, {}); fass(v, -700, 396, 74, 92, {}); fass(v, 1850, 396, 70, 88, {}); kiste(v, 1980, 396, 100, 84, {});
    v.rechteck(-880, 396, 260, 22, 0xc8a672, { kontur: 3 }); v.rechteck(-880, 418, 240, 22, 0xb8935f, { kontur: 3 });           // Bretterstapel
    kran(ort, sv, 1780, 396, 1180, { phase: 0.6, tempo: 0.2 }); kran(ort, s3, -420, 600, 900, { phase: 3.4, tempo: 0.17 });
    laterne(ort, sv, 1650, 396, 330, { arm: 34 }); laterne(ort, sv, -230, 396, 330, { arm: 34 });
    maennchen(ort, sv, 1250, 340, 120, { tun: 'gehen', weg: 300, hemd: 0xc88a6a, hose: 0x40505a, phase: 1 });
    Object.assign(anker, { kiel: [600, KY + 10], riss: [905, KY + 150], huelle_bug: [1690, 700], hammer: [700, 400], kai: [540, 400], schiff: [800, 800] });
    ort.boden = 400;
    const gb = ort.schicht(34, 1), gf = gb.maler({ kontur: 4 });                                                      // Pflaster ganz vorn
    gf.teil([[X0, -400], [X0, 400], [X1, 400], [X1, -400]], STEIN, { schatten: 14 });
    for (let y = 340; y > -300; y -= 76) { gf.linie([[X0, y], [X1, y]], 3, dunkler(STEIN, 0.28)); for (let x = X0 + ((y / 76) % 2) * 60; x < X1; x += 120) gf.linie([[x, y], [x, y + 76]], 3, dunkler(STEIN, 0.28)); }
    gf.rechteck(X0, 380, X1 - X0, 20, heller(STEIN, 0.15), { kontur: 3 });
  } else if (teil === 'kap') {
    zeile(X0, 1050, 560, 260, 460, 5);
    // Wasser vor dem Kap, Klippe, Straße
    const sw2 = ort.schicht(24, 1), w = sw2.maler({ kontur: 3 });
    w.rechteck(1380, -400, X1 - 1380, 700, wasserF, { kontur: 0 });
    wellen(sw2.maler({ kontur: 3 }), 1380, X1, 250, wasserD, { amp: 16, len: 200, yU: -300, freq: 1.4, seed: 7 }); wellen(sw2.maler({ kontur: 3.5 }), 1380, X1, 60, mische(wasserD, 0x000000, 0.12), { amp: 24, len: 280, yU: -400, freq: 1.1, versatz: 100, seed: 9 });
    const sg = ort.schicht(30, 1), g = sg.maler({ kontur: 4 }), rd = 0x8e8a82;
    g.teil([[X0, -400], [X0, 400], [1440, 404], [1500, 392], [1486, 330], [1530, 220], [1500, 90], [1536, -40], [1500, -400]], rd, { schatten: 14 });
    for (let y = 340; y > -300; y -= 74) for (let x = X0 + ((y / 74) % 2) * 55; x < 1450; x += 110) g.linie([[x, y], [x, y + 74]], 3, dunkler(rd, 0.3));
    for (let y = 340; y > -300; y -= 74) g.linie([[X0, y], [1480 - Math.max(0, 340 - y) * 0.08, y]], 3, dunkler(rd, 0.3));
    grasKante(g, (x) => 402 + 4 * Math.sin(x * 0.02), 900, 1480, 0x5a8a6a, { h: 40, schritt: 14, tief: 18, kontur: 2, amp: 20, seed: 4 });
    for (const [x, y] of [[1000, 420], [1200, 424], [1380, 420], [-400, 418], [60, 420]]) bueschel(g, x, y, 60, 0x5a8a6a, { kontur: 2, amp: 24 });
    g.rechteck(X0, 404, 1500 - X0, 14, heller(rd, 0.2), { kontur: 3 });                                                       // Bordstein
    kiste(g, -540, 396, 110, 90, {}); fass(g, -420, 396, 74, 92, {}); kiste(g, -420, 488, 80, 66, {});
    for (const [x, st] of [[-200, 0], [420, 0], [1100, 0]]) laterne(ort, sg, x, 410, 340, { an: true, arm: 30 });
    const sm = ort.schicht(26, 1), mm = sm.maler({ kontur: 3.5 });                                                          // Mauer + Pfosten + Fahne im Wind
    mm.rechteck(X0, 420, 1420 - X0, 120, STEIN, { kontur: 3.5, schatten: 8 }); for (let x = X0 + 40; x < 1400; x += 130) mm.linie([[x, 430], [x, 520]], 2.5, dunkler(STEIN, 0.3));
    for (const x of [1180, 1290]) mm.rechteck(x - 12, 420, 24, 220, 0x6a5040, { kontur: 3 });
    fahne(mm, 1186, 636, 150, 80, 0xe8e2d0, { kontur: 3, amp: 22 });
    schiffSilhouette(ort, ort.schicht(25, 0.9), 1820, 330, 440, { kontur: 3, maste: 3, flagge: 0xc0402c, phase: 2 });
    treiben(ort, ort.schicht(86, 1.1), { n: 10, bereich: [ort.x0, 300, ort.x1, 1700], farben: [0x8a8f6a, 0xb8a47a, 0x6a7a5a], groesse: 22, v: 330, fall: 20, seed: 6 });
    Object.assign(anker, { kante: [1480, 400], laterne: [420, 400], schiff: [1820, 330], mitte: [540, 400], mauer: [700, 540] });
  } else if (teil === 'gasse') {
    zeile(X0, 330, 640, 300, 560, 8); zeile(1120, X1, 640, 300, 560, 9);
    // Kanal (Wasser steigt/wogt), Kanalwände
    const sk = ort.schicht(18, 0.9);
    zug(ort, sk, nacht, DU);
    const sw2 = ort.schicht(26, 1), wk = sw2.knoten(); sw2.haengeAn(wk);
    const w = sw2.maler({ kontur: 0 }); w.rechteck(X0, -600, X1 - X0, 960, wasserF);
    wellen(sw2.maler({ kontur: 3 }), X0, X1, 330, wasserD, { amp: 14, len: 150, yU: 100, freq: 1.8, seed: 3 }); wellen(sw2.maler({ kontur: 3 }), X0, X1, 190, mische(wasserD, 0x000000, 0.1), { amp: 18, len: 220, yU: -400, freq: 1.4, versatz: 80, seed: 5 });
    sw2.haengeAn(null);
    ort.jeBild((t) => { wk.position.y = 10 * Math.sin(t * 0.7) + 6 * Math.sin(t * 1.9) + 4 * Math.min(t, 60) * 0.0; });
    const sb = ort.schicht(28, 1), br = sb.maler({ kontur: 4 }), qm = 0x8f8a80;
    for (const [x0, x1] of [[X0, 250], [1150, X1]]) {                                                                        // Kaimauern + Straße
      br.rechteck(x0, 330, x1 - x0, 310, qm, { kontur: 4, schatten: 10 }); for (let y = 345; y < 630; y += 52) for (let x = x0 + ((y / 52) % 2) * 40; x < x1; x += 80) br.linie([[x, y], [x, y + 52]], 2.5, dunkler(qm, 0.3));
      br.rechteck(x0, 625, x1 - x0, 15, heller(qm, 0.2), { kontur: 3 });
    }
    br.rechteck(250, 330, 900, 310, qm, { kontur: 4, schatten: 10 });
    const bogen = []; for (let i = 0; i <= 26; i++) { const a = (Math.PI * i) / 26; bogen.push([700 + Math.cos(a) * 370, 330 + Math.sin(a) * 250]); }
    br.teil([[1070, 326], ...bogen, [330, 326]], nacht ? 0x1c2850 : 0x5a8aa8, { kontur: 4 });
    for (let i = 1; i < 26; i++) { const a = (Math.PI * i) / 26; br.linie([[700 + Math.cos(a) * 372, 330 + Math.sin(a) * 252], [700 + Math.cos(a) * 420, 330 + Math.sin(a) * 292]], 3, dunkler(qm, 0.35)); }
    br.rechteck(250, 625, 900, 15, heller(qm, 0.2), { kontur: 3 });
    for (let x = 270; x <= 1130; x += 92) { br.rechteck(x - 8, 640, 16, 74, 0x8f8a80, { kontur: 3 }); } br.rechteck(250, 700, 900, 18, 0x9a948a, { kontur: 3.5 });
    for (const x of [250, 1150]) laterne(ort, sb, x, 700, 270, { an: nacht, arm: x < 600 ? 28 : -28 });
    for (const [x, y] of [[-300, 650], [1500, 650], [1850, 650]]) laterne(ort, sb, x, y, 300, { an: nacht, arm: 30 });
    // ferne Brücke (Ruffy läuft klein darüber) – Parallaxe 1, kleiner gezeichnet
    const sf = ort.schicht(22, 1), f = sf.maler({ kontur: 2.6, dunst: [DU, 0.3] });
    for (let x = 1700; x <= 2200; x += 125) f.rechteck(x - 15, 640, 30, 104, 0x8a857c, { kontur: 2.6, schatten: 4 });
    f.rechteck(1660, 736, 600, 26, 0x9a948a, { kontur: 3, schatten: 4 });
    for (let x = 1670; x < 2260; x += 60) f.rechteck(x - 4, 762, 8, 38, 0x6a655c, { kontur: 2 });
    f.linie([[1660, 802], [2260, 802]], 3.4, 0x2e2c34);
    // Häuser/Fenster der Crew: Haus hinten rechts mit beleuchtetem Fenster, Wäsche über der Gasse
    const wh = s3.maler({ kontur: 3, dunst: [DU, 0.08] });
    stadthaus(wh, 1500, 640, 330, 560, { wand: 0xe0d0aa, dach: 0xb5573a, laden: 0x4f7a8a, nacht: false, seed: 77, stock: 3, tuer: 0 });
    for (const [x, y] of [[1440, 1020], [1560, 1020], [1440, 860]]) { wh.rechteck(x - 22, y, 44, 66, 0xffd77a, { kontur: 3 }); wh.linie([[x, y], [x, y + 66]], 2.2, 0x6b4a34); wh.linie([[x - 22, y + 33], [x + 22, y + 33]], 2.2, 0x6b4a34); }
    waescheleine(ort, sf, -300, 1000, 150, 940, { amp: 26, freq: 3.8, seed: 3 }); waescheleine(ort, sf, 1250, 1010, 1380, 960, { amp: 26, freq: 4.4, seed: 6 });
    treiben(ort, ort.schicht(86, 1.1), { n: 12, bereich: [ort.x0, 300, ort.x1, 1700], farben: [0xb8a47a, 0xd8d0b8, 0x8a8f6a], groesse: 24, v: 420, fall: 10, seed: 6 });
    maennchen(ort, sf, -100, 654, 110, { tun: 'gehen', weg: 200, hemd: 0x9bb0c4, phase: 2 });
    Object.assign(anker, { bruecke_mitte: [700, 640], bruecke_links: [330, 640], bruecke_rechts: [1070, 640], bruecke_fern: [1950, 762], fenster: [1500, 1050], wasser: [700, 330], mitte: [700, 640] });
    ort.boden = 640;
  } else {                                                                                                                  // halle
    zeile(X0, -100, 600, 280, 480, 12); zeile(1500, X1, 600, 280, 480, 13);
    const sk = ort.schicht(18, 0.9), kz = sk.maler({ kontur: 3, dunst: [DU, 0.15] });
    kz.rechteck(X0, 400, X1 - X0, 220, wasserF, { kontur: 0 }); wellen(sk.maler({ kontur: 2.5 }), X0, X1, 520, wasserD, { amp: 10, len: 170, yU: 400, freq: 1.5, seed: 5 });
    const sh = ort.schicht(26, 1), h = sh.maler({ kontur: 5 }), wand = 0xe2d2a8, rot = 0xa84a34;
    const HX = 640, HB = 1100, HH = 880;                                                                                  // Halle
    h.rechteck(HX - HB / 2 - 14, 400, HB + 28, 30, 0x8d887c, { kontur: 4 });
    h.rechteck(HX - HB / 2, 430, HB, HH - 30, wand, { kontur: 5, schatten: 18 });
    for (let y = 460; y < HH + 380; y += 54) h.linie([[HX - HB / 2, y], [HX + HB / 2, y]], 2.2, dunkler(wand, 0.16));
    h.flach(R(HX + HB * 0.32, 430, HX + HB / 2, HH + 400), dunkler(wand, 0.2), { art: 2 });
    for (const sx of [-1, 1]) { h.rechteck(HX + sx * (HB / 2 - 70) - 55, 430, 110, HH - 30, rot, { kontur: 4, schatten: 8 }); for (let y = 480; y < HH + 300; y += 120) h.rechteck(HX + sx * (HB / 2 - 70) - 20, y, 40, 70, 0xd8e4ea, { kontur: 3 }); }
    h.teil([[HX - HB / 2 - 24, HH + 400], [HX + HB / 2 + 24, HH + 400], [HX + HB * 0.3, HH + 600], [HX - HB * 0.3, HH + 600]], 0xb5573a, { kontur: 5, schatten: 12 });
    for (let i = 1; i < 6; i++) { const u = i / 6, ww = HB / 2 + 24 - (HB / 2 + 24 - HB * 0.3) * u; h.linie([[HX - ww, HH + 400 + 200 * u], [HX + ww, HH + 400 + 200 * u]], 3, 0x7a3a28); }
    h.rechteck(HX - 60, HH + 600, 120, 60, rot, { kontur: 4 }); h.linie([[HX, HH + 660], [HX, HH + 800]], 7, 0x5a4a40); fahne(h, HX, HH + 800, 130, 70, 0xf0ece0, { kontur: 3, amp: 18 });
    h.rechteck(HX - 340, HH + 190, 680, 100, 0xe9dcc0, { kontur: 4 }); h.rechteck(HX - 326, HH + 202, 652, 76, 0xd8c8a0, { kontur: 0 });                            // Schildband über dem Tor
    // Tor: Rahmen, Innenraum (dunkel), zwei Flügel
    const TW = 560, TH = 640, TY = 430;
    h.rechteck(HX - TW / 2 - 26, TY, TW + 52, TH + 30, 0x6a5040, { kontur: 5 });
    h.rechteck(HX - TW / 2, TY, TW, TH, 0x2a221e, { kontur: 0 });
    h.rechteck(HX - TW / 2, TY + TH - 90, TW, 90, 0x3a2e28, { kontur: 0 });
    for (const [x, y, rr] of [[HX - 170, TY + 520, 16], [HX + 40, TY + 560, 14], [HX + 190, TY + 500, 18]]) { h.flach(ellipse(x, y, rr * 2.6, rr * 2.6, 0, 18), 0xffd070, { alpha: 0.1 }); h.kreis(x, y, rr, 0xffe08a, { kontur: 2.5, n: 14 }); }
    h.linie([[HX - TW / 2, TY + 120], [HX + TW / 2, TY + 120]], 8, 0x4a3a30); h.linie([[HX - TW / 2, TY + 20], [HX + TW / 2, TY + 20]], 6, 0x6a5a50);       // Schienen/Slip im Inneren
    const auf = typeof opt.torAuf === 'string' ? opt.torAuf.split(',').map(Number) : (opt.torAuf ?? null), blatt = (sx) => {
      const kn = sh.knoten(), mk = sh.maler({ eltern: kn, kontur: 4 }), bw = TW / 2, holz = 0xa8855a;
      const x0 = sx < 0 ? 0 : -bw;
      mk.rechteck(x0, 0, bw, TH, holz, { kontur: 4.5, schatten: 10 });
      for (let i = 1; i < 5; i++) mk.linie([[x0 + (bw * i) / 5, 8], [x0 + (bw * i) / 5, TH - 8]], 2.6, dunkler(holz, 0.4));
      for (const yy of [60, TH / 2, TH - 80]) { mk.rechteck(x0, yy, bw, 22, 0x4a3a30, { kontur: 3 }); for (let i = 0; i < 6; i++) mk.kreis(x0 + 20 + i * (bw - 40) / 5, yy + 11, 3.4, 0x2a2420, { kontur: 0, n: 8 }); }
      mk.linie([[x0 + 8, 8], [x0 + bw - 8, TH - 8]], 7, 0x6a4a34); mk.linie([[x0 + bw - 8, 8], [x0 + 8, TH - 8]], 7, 0x6a4a34);
      mk.rechteck(sx < 0 ? bw - 16 : -bw, TH / 2 - 40, 16, 80, 0x3a3a42, { kontur: 3 });
      return { kn, bw };
    };
    const tl = blatt(-1), tr = blatt(1);
    const zt = zeichen(b, { art: 'gemalt', x: 128, y: TH * 0.58, breite: 230, ordnung: 5000, farbe: 0xf4ecd6, licht: null, grund: 0xa8855a, dreh: -0.015 }); tl.kn.add(zt);
    ort.jeBild((t) => {
      const k = auf ? Math.max(0, Math.min(1, (t - auf[0]) / (auf[1] - auf[0]))) : 0, e = k * k * (3 - 2 * k);
      tl.kn.position.set(HX - TW / 2 - e * (TW / 2 + 40), TY, 0); tr.kn.position.set(HX + TW / 2 + e * (TW / 2 + 40), TY, 0);
    });
    kran(ort, ort.schicht(27, 1), -330, 400, 1100, { phase: 0.9, tempo: 0.2 });
    // Kai (Boden bei 400), Slip ins Wasser, Wasser vorn
    const sg = ort.schicht(32, 1), g = sg.maler({ kontur: 4 });
    g.teil([[X0, -400], [X0, 400], [1260, 400], [1500, 352], [1760, 268], [1900, 220], [1960, -400]], STEIN, { schatten: 14 });
    for (let y = 340; y > -300; y -= 76) g.linie([[X0, y], [1300 + (y > 280 ? 0 : -200), y]], 3, dunkler(STEIN, 0.28));
    g.linie([[1260, 396], [1500, 348], [1760, 264], [1900, 216]], 8, 0x4a3a30); g.linie([[1260, 372], [1500, 324], [1760, 240], [1900, 192]], 8, 0x4a3a30);
    for (let i = 0; i < 12; i++) { const u = i / 11, x = 1280 + u * 600, y = 392 - u * 180; g.linie([[x, y + 4], [x - 6, y - 26]], 7, 0x6a5040); }
    const swv = ort.schicht(34, 1), wv = swv.maler({ kontur: 0 });
    wv.rechteck(1880, -400, X1 - 1880, 640, wasserF); wellen(swv.maler({ kontur: 3 }), 1880, X1, 200, wasserD, { amp: 14, len: 200, yU: -400, freq: 1.5, seed: 4 }); wellen(swv.maler({ kontur: 3.5 }), 1880, X1, 20, mische(wasserD, 0, 0.1), { amp: 22, len: 270, yU: -400, freq: 1.2, versatz: 90, seed: 6 });
    const sv = ort.schicht(36, 1), v = sv.maler({ kontur: 3.5 });
    kiste(v, -640, 396, 110, 90, {}); kiste(v, -520, 396, 90, 74, {}); fass(v, -780, 396, 74, 92, {}); fass(v, -430, 396, 70, 88, {}); v.rechteck(-1000, 396, 240, 22, 0xc8a672, { kontur: 3 });
    // Werftarbeiter (mit Mützen), die nach dem Auffahren werfen
    const MH = 420, volk = [[60, 0.5], [180, 1.2], [1180, 2.2], [1300, 0.9], [-150, 1.8]].map(([x, ph], i) => { const w = maennchen(ort, sv, x, 360 + (i % 2) * 20, MH, { tun: 'stehen', hemd: [0xc88a6a, 0x9bb0c4, 0xd8cf9a, 0x8fa88a, 0xe8e2d0][i], phase: ph }); return { x, ph, y: 360 + (i % 2) * 20, h: MH }; });
    const muetzen = volk.map((q, i) => { const k = sv.knoten(), m = sv.maler({ eltern: k, kontur: 2.5 }); m.teil([[-22, 0], [22, 0], [18, 14], [0, 20], [-18, 14]], [0x3d4a7a, 0x8a3a2a, 0x3a6a4a, 0x7a6a3a, 0x4a4a52][i], { kontur: 2.5 }); m.teil([[0, 2], [28, 2], [28, 8], [0, 8]], 0x2a2420, { kontur: 2 }); return { k, q }; });
    ort.jeBild((t) => muetzen.forEach(({ k, q }, i) => {
      const te = auf ? auf[1] : 1e9, u = mod((t - te) / 2.3 + i * 0.21, 1), fl = t > te - 0.0001 && u > 0.55 ? (u - 0.55) / 0.45 : -1, hoehe = fl >= 0 ? 420 * 4 * fl * (1 - fl) : 0;
      k.scale.setScalar(q.h / 120); k.position.set(q.x + 1 + (fl >= 0 ? 40 * Math.sin(fl * 3.1) : 0), q.y + q.h * 0.93 + hoehe + 3 * Math.sin(t * 1.3 + q.ph), 0); k.rotation.z = fl >= 0 ? fl * 6.28 * (i % 2 ? 1 : -1) : 0.04 * Math.sin(t + q.ph);
    }));
    laterne(ort, sv, 1100, 396, 320, { arm: -30 }); laterne(ort, sv, -240, 396, 320, { arm: 30 });
    Object.assign(anker, { tor: [HX, 430], tor_mitte: [HX, 430], tor_breite: TW, tor_hoehe: TH, kai: [800, 400], slip_oben: [1260, 400], wasser: [1990, 220], halle: [HX, 430] });
    ort.boden = 400;
  }
  // ---------------------------------------------------------------- überall: Möwen und Vordergrund-Dunst
  if (!nacht) voegel(ort, ort.schicht(40, 0.8), { n: 4, y0: 850, y1: 1500, groesse: 30, v: 80, seed: 21, kontur: 2.2 });
  if (nacht) nebel(ort, ort.schicht(88, 1.05), 90, 160, 0x9fb0d8, 0.10, 14, 4, { n: 4, P: 1500 });
  return ort.fertig(anker);
}

// kleine Hilfen --------------------------------------------------------------------------------------------------------
/** Seezug (Puffing Tom) in der Ferne: langer Zug mit beleuchteten Fenstern, fährt über das Wasser. */
function zug(ort, s, nacht, DU) {
  const k = s.knoten(), m = s.maler({ eltern: k, kontur: 2.4, dunst: [DU, 0.25] }), L = 620;
  m.teil([[-L / 2, 0], [L / 2, 0], [L / 2 + 40, 20], [L / 2 + 40, 56], [L / 2, 70], [-L / 2, 70]], 0x3f6a5a, { kontur: 2.4, schatten: 5 });
  m.rechteck(L / 2 - 80, 70, 80, 36, 0x3a3a42, { kontur: 2.4 }); m.rechteck(L / 2 - 30, 106, 18, 34, 0x3a3a42, { kontur: 2 });
  for (let i = 0; i < 12; i++) m.rechteck(-L / 2 + 22 + i * 46, 24, 26, 26, nacht ? 0xffd77a : 0xd6e4ea, { kontur: 1.8 });
  const w = s.maler({ eltern: k, kontur: 0, ohneTon: true }); if (nacht) for (let i = 0; i < 12; i++) w.flach(ellipse(-L / 2 + 35 + i * 46, 37, 22, 22, 0, 10), 0xffd77a, { alpha: 0.10 });
  const lauf = ort.breite + 1600;
  ort.jeBild((t) => k.position.set(ort.x0 - 800 + mod(900 + 70 * t, lauf), 540 + Math.sin(t * 0.8) * 4, 0));
}
function leute(ort, s, liste) { liste.forEach((q, i) => maennchen(ort, s, q.x, q.y, 120, { hemd: [0xc88a6a, 0x9bb0c4, 0xd8cf9a][i % 3], hose: 0x3d4660, ...q })); }
