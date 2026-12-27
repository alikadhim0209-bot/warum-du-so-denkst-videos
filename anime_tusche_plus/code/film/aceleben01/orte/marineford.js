// marineford.js – Marineford (ruffyleben01, o3): Marine-Hauptquartier, Schlachtfeld auf Eis, Hinrichtungsgerüst. boden = 400.
// opt.teil: platz | geruest | bucht | ruinen      opt.kalt = [t0,t1]: graublauer Frostschleier zieht über die Welt (Ebene ~48), Eisschollen/Rauch
//   platz   – Hauptplatz: Marinegebäude, Flaggen, Soldatenreihen mit Bajonett-Blinken, Rauch, Asche. Anker: platz, mitte, front, flagge
//   geruest – Hinrichtungsgerüst (hohe Holz/Steinplattform, Treppe, Pfahl, Henker-Podest). Anker: geruest_boden, geruest_oben (y≈780), pfahl, treppe, mitte
//   bucht   – Bucht mit Kriegsschiffen, Eisschollen, Wasser. Anker: kai, bucht, schiff, mitte
//   ruinen  – zerstörter Platz: Krater, Glut-Risse, Trümmer, Glocke im Turm, Rauch, Asche. Anker: ruinen_mitte, glocke, krater, mitte
// Zusatz für aceleben01 (H03, I01), nur teil 'bucht':  opt.schiffe: false   ohne die drei ortseigenen Schiffs-Schattenrisse (Platz für Whitebeards Schiff S1 und das Kriegsschiff S4 der Szene).
//   Neue Anker der Bucht (immer da): wasser [1200, 600] (freie Wasserfläche hinter der Kaimauer, dort stehen Schiffe der Szene und die Fontäne), kai_rand [1200, 400] (Oberkante der Mauer).
// Bewegt: Flaggen, Wolken, Rauch, Asche, Bajonett-Blinken, Eisschollen schaukeln, Wellen, Soldaten (marschieren/stehen), Glut flackert, Glocke pendelt, Frost.
import { Ort, himmel, wolkenZug, voegel, wellen, rauch, treiben, berge, fahne, dunkler, heller, mische, R, zufall, stein, fass, kiste, klumpen } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { glanzpunkte, asche, schiffSilhouette, nebel, maennchen, mod } from './o3_helfer.js';

const zahlen = (v, d = null) => (typeof v === 'string' ? v.split(',').map(Number) : (v ?? d));

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'platz', kalt = zahlen(opt.kalt);
  const ort = new Ort(b, { breite: 3400, hoehe: 2700, boden: 400, ton: [0x8a7a90, 0.12] });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, rz = zufall(88), DU = 0xb8b0c0;
  const STEIN = 0xb8b0a4, STEIN2 = 0x948c84, WEISS = 0xe8e4dc, BLAU = 0x3a5a8a, ROT = 0xb83a3a;
  // ---- Himmel (Kriegsstimmung: bleich, orange am Horizont, Rauchwolken)
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 200, X1 + 200, 400, 2800, teil === 'ruinen' ? [0xe8a070, 0xc88a74, 0x9a7a80, 0x76667a, 0x58506c] : [0xeee4d4, 0xd8d4d0, 0xbcc4d0, 0xa0b0c8, 0x8498bc]);
  const sw = ort.schicht(3, 0.12);
  wolkenZug(ort, sw, [{ x: -900, y: 1800, b: 520, h: 140, v: 22, seed: 2 }, { x: 100, y: 1500, b: 560, h: 150, v: 28, seed: 5 }, { x: 1000, y: 2100, b: 480, h: 120, v: 18, seed: 7 }, { x: 1800, y: 1700, b: 540, h: 140, v: 30, seed: 9 }], { farbe: 0x9a98a8, schattenFarbe: 0x6a6a80, kontur: 2.5 });
  voegel(ort, sw, { n: 4, y0: 1100, y1: 1800, groesse: 26, v: 90, kontur: 2, seed: 12 });
  // ---- Ferne: Berge, Marineflaggen-Türme
  const s1 = ort.schicht(10, 0.25), m1 = s1.maler({ kontur: 2.6, dunst: [DU, 0.4] });
  berge(m1, X0, X1, 600, 520, mische(0x6a7a96, DU, 0.2), { seed: 3, n: 3, tief: 2, kontur: 2.4 });
  rauch(ort, s1, 400, 900, { groesse: 1.4, hoehe: 520, drift: 90, dauer: 9, n: 6, dunst: [DU, 0.3], farbe: 0x5a5660, weich: true });
  rauch(ort, s1, 1700, 880, { groesse: 1.2, hoehe: 480, drift: 90, dauer: 10, n: 6, dunst: [DU, 0.3], farbe: 0x5a5660, weich: true });
  // ---- Marinegebäude (mittlere Ebene): große weiße Gebäude mit blauen Dächern, Marinezeichen (neutrales Möwen-Symbol, kein echtes Logo)
  const s2 = ort.schicht(18, 0.6), m2 = s2.maler({ kontur: 3.5, dunst: [DU, 0.12] });
  const gebaeude = (m, x, y, w, h, f) => {
    m.teil(R(x - w / 2, y, x + w / 2, y + h), WEISS, { kontur: 3.5, schatten: w * 0.04 });
    for (let yy = y + 90; yy < y + h - 40; yy += 100) for (let xx = x - w / 2 + 40; xx < x + w / 2 - 50; xx += 76) { m.rechteck(xx, yy, 34, 56, 0x8aa6c0, { kontur: 3 }); m.linie([[xx + 17, yy], [xx + 17, yy + 56]], 2, 0x3a4a60); }
    m.teil([[x - w / 2 - 20, y + h], [x + w / 2 + 20, y + h], [x + w / 2 - 20, y + h + 80], [x - w / 2 + 20, y + h + 80]], f ?? BLAU, { kontur: 3.5, schatten: 8 });
  };
  gebaeude(m2, 100, 400, 520, 560); gebaeude(m2, 760, 400, 440, 760); gebaeude(m2, 1480, 400, 560, 640, 0x2f4a78); gebaeude(m2, 2200, 400, 480, 520);
  // großes Hauptgebäude mit Torbogen
  m2.teil(R(1000, 400, 1260, 1200), 0xd8d0c4, { kontur: 4, schatten: 14 }); m2.teil([[960, 1200], [1300, 1200], [1130, 1420]], BLAU, { kontur: 4, schatten: 10 });
  m2.kreis(1130, 1020, 50, 0xfaf6e8, { kontur: 4 }); m2.linie([[1130, 1020], [1130, 1052]], 3, 0x2a2420); m2.linie([[1130, 1020], [1152, 1010]], 3, 0x2a2420);
  // Flaggen (wehen im Wind)
  const sf = ort.schicht(34, 1), f = sf.maler({ kontur: 4 });
  for (const [x, hh, fb] of [[-300, 1250, WEISS], [260, 1100, WEISS], [1900, 1200, WEISS], [2500, 1060, WEISS]]) {
    f.linie([[x, 400], [x, 400 + hh]], 9, 0x5a5048); f.kreis(x, 400 + hh + 8, 10, 0xd9b84a, { kontur: 3 });
    const ff = sf.maler({ kontur: 4 }); ff.wiege((px, py) => { const k = (px - x) / 260; return k > 0 ? [16 * k, 3 * k, k * 2 + x * 0.01, 3] : null; });
    ff.teil(R(x, 400 + hh - 190, x + 260, 400 + hh - 10), fb, { kontur: 4, schatten: 6 });
    ff.linie([[x + 20, 400 + hh - 40], [x + 240, 400 + hh - 40]], 18, BLAU); ff.kreis(x + 130, 400 + hh - 120, 44, BLAU, { kontur: 3 }); ff.kreis(x + 130, 400 + hh - 120, 26, WEISS, { kontur: 2.6 }); ff.wiege(null);
  }
  const anker = { mitte: [540, 400], flagge: [260, 1500] };
  // ---- Boden: Platz (Pflaster), gesprengte Stellen
  const sg = ort.schicht(30, 1), g = sg.maler({ kontur: 4.5 });
  const BO = teil === 'bucht' ? 0x7a8a9a : 0xa8a094;
  g.teil([[X0, -400], [X0, 400], [X1, 400], [X1, -400]], BO, { schatten: 14 });
  for (let y = 340; y > -300; y -= 76) { g.linie([[X0, y], [X1, y]], 3, dunkler(BO, 0.25)); for (let x = X0 + ((y / 76) % 2) * 60; x < X1; x += 120) g.linie([[x, y], [x, y + 76]], 3, dunkler(BO, 0.25)); }
  g.rechteck(X0, 396, X1 - X0, 16, heller(BO, 0.2), { kontur: 3 });
  const soldaten = (s, x0, n, y, abst, ph0, tun) => {
    for (let i = 0; i < n; i++) maennchen(ort, s, x0 + i * abst, y - (i % 2) * 14, 230, { tun, weg: 60, hemd: WEISS, hose: 0x2a3a5a, phase: ph0 + i * 0.37, werkzeug: 0x4a4a54, hut: 0x2a3a5a });
  };
  if (teil === 'platz') {
    const sv = ort.schicht(36, 1);
    soldaten(sv, -400, 8, 440, 140, 0, 'stehen'); soldaten(sv, 1300, 8, 440, 140, 3, 'stehen');
    soldaten(ort.schicht(37, 1), -200, 6, 360, 160, 1, 'gehen');
    glanzpunkte(ort, ort.schicht(60, 1), { n: 24, bereich: [-400, 560, 1000, 640], groesse: 12, seed: 4 }); glanzpunkte(ort, ort.schicht(60, 1), { n: 24, bereich: [1300, 560, 2500, 640], groesse: 12, seed: 8 });
    const sk = ort.schicht(38, 1), k = sk.maler({ kontur: 4 }); kiste(k, 2000, 396, 110, 90, {}); fass(k, 2120, 396, 74, 92, {}); kiste(k, 2200, 396, 100, 84, {});
    for (const x of [-60, 1200]) { stein(k, x, 400, 110, 66, 0x7a746c, { kontur: 3.5 }); stein(k, x + 90, 400, 70, 44, 0x8a847c, { kontur: 3.5 }); }
    asche(ort, ort.schicht(70, 1.05), { n: 24, groesse: 8, v: 30, fall: 50, seed: 3 }); asche(ort, ort.schicht(71, 1.05), { n: 10, groesse: 7, v: 36, fall: 70, seed: 5, leuchten: true });
    Object.assign(anker, { platz: [700, 400], front: [540, 440], flagge: [260, 1500], mitte: [700, 400] });
  } else if (teil === 'geruest') {
    const sg2 = ort.schicht(32, 1), p = sg2.maler({ kontur: 5 });
    p.rechteck(300, 400, 1500, 380, STEIN, { kontur: 5, schatten: 20 }); for (let y = 440; y < 780; y += 62) { p.linie([[300, y], [1800, y]], 3, STEIN2); for (let x = 300 + ((y / 62) % 2) * 60; x < 1800; x += 120) p.linie([[x, y], [x, y + 62]], 3, STEIN2); }
    p.rechteck(280, 770, 1540, 30, 0x8a7a68, { kontur: 5, schatten: 6 });
    for (let x = 300; x <= 1800; x += 100) p.rechteck(x - 8, 800, 16, 70, 0x8a7a68, { kontur: 3 }); p.rechteck(290, 870, 1520, 16, 0x8a7a68, { kontur: 4 });
    p.teil([[0, 400], [300, 780], [300, 400]], 0x8a8478, { kontur: 5, schatten: 8 }); for (let i = 0; i < 7; i++) p.linie([[40 + i * 40, 410 + i * 54], [300, 410 + i * 54]], 3, 0x6a645c);
    const pf = ort.schicht(34, 1), q = pf.maler({ kontur: 4.5 }); q.rechteck(1500, 800, 18, 700, 0x6a5040, { kontur: 4, schatten: 4 }); q.rechteck(1460, 1500, 100, 24, 0x4a4a54, { kontur: 3.5 });
    q.teil([[1000, 800], [1200, 800], [1200, 880], [1000, 880]], 0x4a3a30, { kontur: 4 }); q.linie([[1100, 880], [1100, 1000]], 6, 0x4a3a30);
    q.teil([[900, 790], [1000, 790], [980, 1260], [920, 1260]], 0x6a5040, { kontur: 4, schatten: 4 });
    const sv = ort.schicht(36, 1); soldaten(sv, -600, 8, 440, 120, 0, 'stehen'); soldaten(sv, 1900, 8, 440, 120, 2, 'stehen'); soldaten(ort.schicht(31, 1), 440, 6, 800, 220, 1, 'stehen');
    glanzpunkte(ort, ort.schicht(60, 1), { n: 30, bereich: [-600, 560, 600, 640], groesse: 12, seed: 4 }); glanzpunkte(ort, ort.schicht(60, 1), { n: 30, bereich: [1900, 560, 2900, 640], groesse: 12, seed: 8 });
    asche(ort, ort.schicht(70, 1.05), { n: 20, groesse: 8, v: 30, fall: 50, seed: 3 });
    Object.assign(anker, { geruest_boden: [540, 400], geruest_oben: [1050, 800], pfahl: [1509, 800], treppe: [150, 590], mitte: [1050, 400] });
  } else if (teil === 'bucht') {
    const sw2 = ort.schicht(24, 0.9), w = sw2.maler({ kontur: 0 }); w.rechteck(X0, -400, X1 - X0, 1100, 0x6a8aa8);
    wellen(sw2.maler({ kontur: 3 }), X0, X1, 640, 0x5a7a9a, { amp: 12, len: 200, yU: -300, freq: 1.4, seed: 3 }); wellen(sw2.maler({ kontur: 3 }), X0, X1, 480, 0x4a6a8a, { amp: 16, len: 260, yU: -300, freq: 1.2, versatz: 90, seed: 5 });
    if (opt.schiffe !== false) { schiffSilhouette(ort, sw2, 400, 700, 560, { kontur: 3, maste: 3, flagge: WEISS, phase: 0, rumpf: 0x4a4a5a, segel: WEISS }); schiffSilhouette(ort, sw2, 1500, 740, 640, { kontur: 3, maste: 3, flagge: WEISS, phase: 2, rumpf: 0x4a4a5a, segel: WEISS }); schiffSilhouette(ort, sw2, 2300, 690, 480, { kontur: 3, maste: 2, flagge: WEISS, phase: 4, rumpf: 0x4a4a5a, segel: WEISS }); }
    // Eisschollen (treiben und schaukeln)
    for (let i = 0; i < 9; i++) {
      const k = sw2.knoten(), m = sw2.maler({ eltern: k, kontur: 3 }), ww = 120 + rz() * 160, x0 = X0 + rz() * (X1 - X0), y0 = 420 + rz() * 230, ph = rz() * 6;
      m.teil([[-ww / 2, 0], [-ww * 0.3, 26], [ww * 0.3, 30], [ww / 2, 4], [ww * 0.2, -16], [-ww * 0.25, -12]], 0xe4f2fa, { kontur: 3, schatten: 5 }); m.linie([[-ww * 0.2, 6], [ww * 0.1, 10]], 2.4, 0xa8c8dc);
      ort.jeBild((t) => { k.position.set(x0 + 30 * Math.sin(t * 0.3 + ph), y0 + 5 * Math.sin(t * 0.9 + ph), 0); k.rotation.z = 0.04 * Math.sin(t * 0.8 + ph); });
    }
    const sk = ort.schicht(32, 1), k = sk.maler({ kontur: 4.5 });
    k.teil([[X0, -400], [X0, 400], [X1, 400], [X1, -400]], 0x7a8a9a, { schatten: 14 }); for (let y = 340; y > -300; y -= 76) k.linie([[X0, y], [X1, y]], 3, 0x5a6a7a);
    for (let x = X0; x < X1; x += 160) { k.rechteck(x, 400, 30, 150, 0x5a4a40, { kontur: 3.5 }); } k.rechteck(X0, 540, X1 - X0, 20, 0x5a4a40, { kontur: 4 });
    for (const x of [200, 1300, 2100]) { k.rechteck(x - 18, 400, 36, 90, 0x3a3a44, { kontur: 4 }); k.kreis(x, 495, 22, 0x4a4a54, { kontur: 3.5 }); }
    soldaten(ort.schicht(36, 1), -300, 6, 440, 130, 0, 'stehen');
    Object.assign(anker, { kai: [700, 400], bucht: [1200, 500], schiff: [1500, 740], mitte: [700, 400], wasser: [1200, 600], kai_rand: [1200, 400] });
  } else {                                                                                                                  // ruinen
    const sg2 = ort.schicht(32, 1), r = sg2.maler({ kontur: 5 });
    r.teil([[X0, -400], [X0, 420], [500, 380], [900, 460], [1100, 150], [1700, 150], [1900, 440], [2300, 390], [X1, 420], [X1, -400]], dunkler(BO, 0.2), { schatten: 14 });     // Krater in der Mitte
    r.teil([[900, 460], [1100, 150], [1700, 150], [1900, 440], [1600, 120], [1200, 120]], 0x2a2420, { kontur: 4.5 });
    const glut = [[[1000, 300], [1200, 250], [1250, 160]], [[1800, 300], [1550, 230], [1500, 150]], [[500, 380], [700, 300], [800, 260]], [[2300, 390], [2100, 320], [1950, 300]]];
    glut.forEach((pl, i) => { const gm = ort.schicht(33, 1).maler({ kontur: 0, ohneTon: true }); gm.linie(pl, 14, 0xe8602a); gm.linie(pl, 5, 0xffd070); ort.jeBild((t) => { gm.mesh.scale.y = 1 + 0.08 * Math.sin(t * 5 + i); gm.mesh.visible = true; }); });
    // zerstörter Turm mit Glocke
    const sk = ort.schicht(26, 1), t = sk.maler({ kontur: 5 });
    t.teil([[1200, 400], [1700, 400], [1660, 1400], [1620, 1480], [1580, 1380], [1520, 1560], [1440, 1420], [1380, 1520], [1300, 1360], [1240, 1440]], 0xc8c0b4, { kontur: 5, schatten: 16 });
    for (let y = 440; y < 1300; y += 80) t.linie([[1220, y], [1680, y]], 3, 0x948c84);
    t.rechteck(1380, 900, 140, 320, 0x1a1418, { kontur: 5 });
    const gk = sk.knoten(), gm2 = sk.maler({ eltern: gk, kontur: 4 }); gm2.teil([[-50, 0], [50, 0], [38, -40], [26, -110], [-26, -110], [-38, -40]], 0xd9b84a, { kontur: 4, schatten: 6, glatt: 1 }); gm2.rechteck(-12, -128, 24, 24, 0x6a5a30, { kontur: 3 }); gm2.kreis(0, 6, 12, 0x3a3020, { kontur: 3 });
    const gsh = sk.maler({ kontur: 4 }); gsh.rechteck(1360, 1200, 180, 18, 0x5a4a38, { kontur: 3.5 });
    ort.jeBild((tt) => { gk.position.set(1450, 1190, 0); gk.rotation.z = 0.35 * Math.sin(tt * 1.4) * Math.exp(-0.0 * tt); });
    // Trümmer und umgefallene Säulen
    const tr = ort.schicht(36, 1), c = tr.maler({ kontur: 4 });
    for (const [x, w, h] of [[200, 160, 90], [420, 110, 60], [2050, 200, 110], [2350, 130, 70], [-200, 180, 100], [800, 100, 60]]) stein(c, x, 400, w, h, 0x8a847c, { kontur: 3.6 });
    c.teil([[-100, 400], [520, 400], [540, 470], [-80, 470]], 0xd0c8bc, { kontur: 4.5, schatten: 6 }); for (let i = 0; i < 5; i++) c.linie([[-60 + i * 110, 400], [-70 + i * 110, 470]], 3, 0x948c84);
    for (const x of [1050, 1950]) { c.teil([[x - 40, 400], [x + 40, 400], [x + 26, 640], [x - 30, 620]], 0xd0c8bc, { kontur: 4.5, schatten: 5 }); }
    rauch(ort, tr, 1400, 160, { groesse: 2.2, hoehe: 900, drift: 120, dauer: 9, n: 7, farbe: 0x4a4650, weich: true }); rauch(ort, tr, 700, 280, { groesse: 1.5, hoehe: 700, drift: 100, dauer: 8, n: 6, farbe: 0x4a4650, weich: true }); rauch(ort, tr, 2150, 330, { groesse: 1.5, hoehe: 700, drift: 100, dauer: 8, n: 6, farbe: 0x4a4650, weich: true });
    asche(ort, ort.schicht(70, 1.05), { n: 30, groesse: 8, v: 30, fall: 50, seed: 3 }); asche(ort, ort.schicht(71, 1.05), { n: 14, groesse: 7, v: 36, fall: 80, seed: 5, leuchten: true });
    Object.assign(anker, { ruinen_mitte: [1400, 400], glocke: [1450, 1190], krater: [1400, 140], mitte: [800, 400] });
  }
  // ---- Frostschleier (opt.kalt): bläuliches Grau legt sich über die Welt, Eisflocken
  if (kalt) {
    // Stufen-Überblendung: 8 dünne Schichten (je 6 % Deckkraft) werden nacheinander sichtbar, so wirkt es wie ein weiches Einblenden
    const sc = ort.schicht(48, 1), lagen = [];
    for (let i = 0; i < 8; i++) { const fm = sc.maler({ kontur: 0, ohneTon: true }); fm.flach(R(X0 - 300, -500, X1 + 300, 3000), i % 2 ? 0xaec8e0 : 0xb8d0e8, { alpha: 0.06 }); fm.mesh.visible = false; lagen.push(fm.mesh); }
    const sm = ort.schicht(49, 1.02); nebel(ort, sm, 200, 340, 0xdcecf8, 0.45, 22, 9, { n: 5, P: 1400, ohneTon: true });
    treiben(ort, ort.schicht(87, 1.1), { n: 24, bereich: [ort.x0, 100, ort.x1, 1900], farben: [0xffffff, 0xdcecf8], groesse: 10, v: 140, fall: 90, seed: 9 });
    ort.jeBild((t) => { const k = Math.max(0, Math.min(1, (t - kalt[0]) / (kalt[1] - kalt[0]))); lagen.forEach((m, i) => { m.visible = k > (i + 0.5) / 8; }); sm.gruppe.visible = k > 0.2; });
  }
  ort.boden = 400;
  return ort.fertig(anker);
}
