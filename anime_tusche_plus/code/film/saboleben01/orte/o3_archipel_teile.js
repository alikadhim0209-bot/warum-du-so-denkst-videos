// o3_archipel_teile.js – Teile "auktion" und "ufer" des Orts archipel.js (Sabaody). Gleiche Rückgabe wie die anderen Orte (bau_ort.js-System).
//   auktion – Auktionssaal (innen): Empore, Bühne mit Vorhang, Treppe, Sitzreihen mit Publikum, Kronleuchter, hohe Fenster mit Seifenblasen davor. Anker: bruehne, buehne_mitte, treppe, sitz, fenster, mitte, kronleuchter
//   ufer    – Strand am Archipel: Meer, Anlegestelle, Schiff in einer Seifenblase, Mangrovenwurzeln, Blasen steigen. Anker: strand, steg, schiff, blase, mitte
import { Ort, himmel, wolkenZug, voegel, wellen, bueschel, treiben, huegel, berge, kiste, fass, stein, dunkler, heller, mische, R, zufall, schattenEllipse } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { blasen, schiffSilhouette, maennchen, boot, mod } from './o3_helfer.js';

export function baueTeil(b, opt = {}) {
  const teil = opt.teil, ort = new Ort(b, { breite: 3400, hoehe: 2700, boden: 400, ton: null });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, rz = zufall(31), anker = { mitte: [540, 400] };
  const GRAS = 0x9fd47e, STAMM = 0xbfe0ad, STAMMD = 0x93c795;
  if (teil === 'auktion') {
    const s0 = ort.schicht(0, 0.1), m0 = s0.maler({ kontur: 0, ohneTon: true });
    m0.rechteck(X0 - 200, -600, X1 - X0 + 400, 3800, 0x6a2a44);
    const sw = ort.schicht(12, 0.7), w = sw.maler({ kontur: 4 });
    w.rechteck(X0, 400, X1 - X0, 2100, 0x8a3a58, { kontur: 0 });
    for (let x = X0; x < X1; x += 140) w.rechteck(x, 400, 70, 2100, 0x96445f, { kontur: 0 });
    // hohe Fenster mit Himmel und Blasen
    for (const x of [100, 760, 1420, 2080]) { w.teil([[x, 800], [x + 300, 800], [x + 300, 1700], [x + 150, 1900], [x, 1700]], 0x7a4a2a, { kontur: 5, schatten: 10 }); w.teil([[x + 26, 830], [x + 274, 830], [x + 274, 1680], [x + 150, 1850], [x + 26, 1680]], 0xbfe6f4, { kontur: 3.5 }); w.linie([[x + 150, 830], [x + 150, 1850]], 5, 0x7a4a2a); w.linie([[x + 26, 1250], [x + 274, 1250]], 5, 0x7a4a2a); }
    blasen(ort, ort.schicht(14, 0.7), { n: 14, bereich: [X0, 800, X1, 1850], v: 0.04, g: 38, seed: 3 });
    // Decke + Kronleuchter
    w.rechteck(X0, 2300, X1 - X0, 200, 0x5a2238, { kontur: 5, schatten: 10 });
    const kr = ort.schicht(20, 0.9), kn = kr.knoten(), kk = kr.maler({ eltern: kn, kontur: 4 });
    kk.linie([[0, 0], [0, 260]], 6, 0xd9b84a); kk.teil([[-200, 260], [200, 260], [150, 180], [-150, 180]], 0xd9b84a, { kontur: 4, schatten: 6 }); kk.teil([[-130, 180], [130, 180], [90, 100], [-90, 100]], 0xe8c860, { kontur: 4 });
    const flam = kr.maler({ eltern: kn, kontur: 0, ohneTon: true }); for (let i = -4; i <= 4; i++) { kk.rechteck(i * 44 - 5, 258, 10, 36, 0xf4ecd0, { kontur: 2.5 }); flam.flach([[i * 44, 300], [i * 44 - 6, 290], [i * 44, 316], [i * 44 + 6, 290]], 0xffd070); }
    flam.flach(ellipse(0, 290, 260, 70, 0, 26), 0xffd878, { alpha: 0.08 });
    ort.jeBild((t) => { kn.position.set(1000, 2300 - 260, 0); kn.rotation.z = 0.03 * Math.sin(t * 0.8); flam.mesh.scale.y = 1 + 0.05 * Math.sin(t * 9); });
    // Boden Parkett, Bühne mit Vorhang, Treppe
    const sg = ort.schicht(26, 1), g = sg.maler({ kontur: 5 });
    g.teil([[X0, -500], [X0, 400], [X1, 400], [X1, -500]], 0x7a4a30, { schatten: 14 });
    for (let y = 340; y > -300; y -= 70) { g.linie([[X0, y], [X1, y]], 3, 0x5a3220); for (let x = X0 + ((y / 70) % 2) * 100; x < X1; x += 200) g.linie([[x, y], [x, y + 70]], 3, 0x5a3220); }
    g.rechteck(X0, 396, X1 - X0, 14, 0x5a3220, { kontur: 3 });
    const sb = ort.schicht(22, 1), bu = sb.maler({ kontur: 5 });
    bu.rechteck(1400, 400, 1000, 240, 0x6a3a22, { kontur: 5, schatten: 10 }); bu.rechteck(1380, 630, 1040, 24, 0xd9b84a, { kontur: 4.5 });
    bu.teil([[1400, 640], [2400, 640], [2400, 1900], [1400, 1900]], 0x3a1a2a, { kontur: 0 });
    const vh = ort.schicht(24, 1), v = vh.maler({ kontur: 5 });
    for (const sx of [0, 1]) { const x0 = sx ? 2150 : 1400; v.teil([[x0, 640], [x0 + 250, 640], [x0 + 210, 1900], [x0 + 10, 1900]], 0xb83a4a, { kontur: 5, schatten: 14 }); for (let i = 1; i < 5; i++) v.linie([[x0 + i * 50, 640], [x0 + i * 46, 1900]], 3, 0x8a2838); }
    v.rechteck(1400, 1860, 1000, 60, 0xd9b84a, { kontur: 5 });
    bu.rechteck(1770, 640, 260, 150, 0x6a3a22, { kontur: 4.5, schatten: 6 }); bu.teil([[1740, 790], [2060, 790], [2040, 830], [1760, 830]], 0xd9b84a, { kontur: 4 });                // Rednerpult
    bu.teil([[1000, 400], [1400, 640], [1400, 400]], 0x5a3220, { kontur: 5, schatten: 8 });                                                                                             // Treppe (Rampe mit Stufen)
    for (let i = 0; i < 5; i++) bu.linie([[1000 + i * 80, 400 + i * 48], [1400, 400 + i * 48]], 4, 0x3a2010);
    // Sitzreihen vorn mit Publikum (kleine Figuren mit Atmen/Winken)
    const sp = ort.schicht(34, 1), ps = sp.maler({ kontur: 4.5 });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const x = -100 + k * 220 + r * 60, y = 410 - r * 60; ps.rechteck(x, y, 120, 70, 0x8a2a44, { kontur: 4, schatten: 5 }); ps.rechteck(x + 6, y + 66, 108, 70, 0x9a3450, { kontur: 4, schatten: 5 }); ps.rechteck(x - 8, y, 14, 90, 0x5a3220, { kontur: 3.5 }); ps.rechteck(x + 114, y, 14, 90, 0x5a3220, { kontur: 3.5 }); }
    for (let k = 0; k < 8; k++) maennchen(ort, ort.schicht(35, 1), 40 + k * 190 + (k % 2) * 60, 470 - (k % 3) * 50, 380, { tun: k % 3 === 0 ? 'ueben' : 'stehen', hemd: [0xd8a85a, 0x6a8ac0, 0xd86a6a, 0x8ac06a, 0xc8a0d8][k % 5], hose: 0x3a3a4a, phase: k * 0.7 });
    const sv = ort.schicht(38, 1), vv = sv.maler({ kontur: 4.5 });
    for (const x of [-200, 900]) { vv.rechteck(x, 396, 100, 20, 0x5a3220, { kontur: 3.5 }); vv.rechteck(x + 20, 416, 60, 240, 0xd9b84a, { kontur: 4, schatten: 6 }); vv.kreis(x + 50, 690, 50, 0xf4e8d0, { kontur: 4 }); }
    treiben(ort, ort.schicht(86, 1.1), { n: 10, bereich: [ort.x0, 300, ort.x1, 2000], farben: [0xffe8a0, 0xfff4cc], groesse: 8, v: 30, fall: 20, seed: 5 });
    Object.assign(anker, { buehne_mitte: [1900, 640], bruehne: [1900, 640], treppe: [1200, 520], sitz: [300, 410], fenster: [910, 1200], kronleuchter: [1000, 2040], mitte: [1000, 400] });
  } else {                                                                                                                  // ufer
    const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0, ohneTon: true });
    himmel(m0, X0 - 200, X1 + 200, 400, 2800, [0xe2f6ee, 0xcfecf0, 0xbfe6f0, 0xa4d8ee, 0x86cdea]);
    m0.flach(ellipse(1800, 2000, 180, 180, 0, 40), 0xffffff, { alpha: 0.16 }); m0.flach(ellipse(1800, 2000, 80, 80, 0, 40), 0xfffbe6);
    const sw = ort.schicht(3, 0.12); wolkenZug(ort, sw, [{ x: -800, y: 1700, b: 460, h: 120, v: 15, seed: 2 }, { x: 300, y: 1400, b: 520, h: 130, v: 20, seed: 5 }, { x: 1200, y: 2000, b: 400, h: 100, v: 12, seed: 7 }, { x: 1900, y: 1600, b: 480, h: 120, v: 22, seed: 9 }], { kontur: 2.5 });
    voegel(ort, sw, { n: 5, y0: 1000, y1: 1700, groesse: 26, v: 60, kontur: 2, seed: 12 });
    const s1 = ort.schicht(10, 0.25), m1 = s1.maler({ kontur: 2.6, dunst: [0xd4eef0, 0.5] });
    for (let i = 0; i < 6; i++) { const x = X0 + 150 + i * 560 + rz() * 120, w = 150 + rz() * 70; m1.teil([[x - w / 2, 640], [x + w / 2, 640], [x + w * 0.46, 1500], [x - w * 0.46, 1500]], STAMM, { kontur: 2.6, schatten: 8 }); m1.flach(ellipse(x, 1580, 300, 120, 0, 24), 0x7fba7c); }
    const sm = ort.schicht(16, 0.5), mm = sm.maler({ kontur: 0 });
    mm.rechteck(X0, 340, X1 - X0, 330, 0x58c0d8); wellen(sm.maler({ kontur: 3 }), X0, X1, 560, 0x44a8c8, { amp: 12, len: 200, yU: 340, freq: 1.4, seed: 3 }); wellen(sm.maler({ kontur: 3 }), X0, X1, 460, 0x3a98b8, { amp: 16, len: 260, yU: 340, freq: 1.1, versatz: 100, seed: 5 });
    // Schiff in einer Seifenblase (treibt/schaukelt)
    const bk = sm.knoten(), bb = sm.maler({ eltern: bk, kontur: 0, ohneTon: true }), R0 = 330;
    bb.flach(ellipse(0, 0, R0, R0, 0, 36), 0xd8f4ff, { alpha: 0.2 }); const ring = []; for (let k = 0; k <= 36; k++) ring.push([Math.cos(k / 36 * 6.283) * R0 * 0.985, Math.sin(k / 36 * 6.283) * R0 * 0.985]); bb.linie(ring, 9, 0xf4fdff, { alpha: 0.85 });
    bb.linie([[-R0 * 0.7, R0 * 0.4], [-R0 * 0.55, R0 * 0.66], [-R0 * 0.3, R0 * 0.86]], 12, 0xffffff, { alpha: 0.9 }); bb.linie([[R0 * 0.55, -R0 * 0.6], [R0 * 0.38, -R0 * 0.78]], 8, 0xffd8f0, { alpha: 0.7 });
    const schiffK = sm.knoten(bk), sh = sm.maler({ eltern: schiffK, kontur: 3.5 });
    sh.teil([[-170, -90], [170, -90], [210, -30], [150, -150], [-150, -150], [-200, -20]], 0x8a5f40, { glatt: 1, schatten: 7 }); sh.linie([[0, -130], [0, 150]], 7, 0x4a3a2c); sh.teil([[6, -100], [6, 130], [130, -80]], 0xf2ecdc, { kontur: 3.5, schatten: 6 }); sh.teil([[-6, -90], [-6, 70], [-110, -70]], 0xf2ecdc, { kontur: 3.5 });
    ort.jeBild((t) => { bk.position.set(1250 + 25 * Math.sin(t * 0.3), 770 + 22 * Math.sin(t * 0.8), 0); bk.rotation.z = 0.025 * Math.sin(t * 0.6); schiffK.position.set(0, -60 + 6 * Math.sin(t * 1.3), 0); schiffK.rotation.z = 0.05 * Math.sin(t * 1.1); });
    const sg = ort.schicht(30, 1), g = sg.maler({ kontur: 4 });
    g.teil([[X0, -400], [X0, 380], [300, 410], [800, 400], [1400, 396], [1700, 380], [1700, 330], [X1, 330], [X1, -400]], 0xe8d6a4, { schatten: 14 });
    for (let i = 0; i < 60; i++) { const x = X0 + rz() * (1850 - X0), y = -300 + rz() * 650; g.kreis(x, y, 4 + rz() * 6, dunkler(0xe8d6a4, 0.14), { kontur: 0, n: 8 }); }
    wellen(sg.maler({ kontur: 3.5 }), 1700, X1, 330, 0xf4fbfc, { amp: 10, len: 130, yU: 320, freq: 2.1, seed: 5 });
    // Anlegestelle
    const sh2 = ort.schicht(32, 1), st = sh2.maler({ kontur: 4.5 });
    st.rechteck(1300, 380, 1100, 30, 0xa8855a, { kontur: 4.5, schatten: 6 }); for (let x = 1330; x < 2400; x += 90) { st.rechteck(x, 300, 24, 90, 0x6a4a34, { kontur: 3.5 }); st.linie([[x + 12, 380], [x + 12, 410]], 2, 0x3a2a18); }
    boot(ort, sh2, 2200, 330, 240, { phase: 2 });
    // Mangroven-Wurzeln vorn links
    const mg = ort.schicht(36, 1), ma = mg.maler({ kontur: 4.5 });
    for (const [x, w] of [[-200, 360], [150, 260]]) { ma.teil([[x - w / 2, 400], [x + w / 2, 400], [x + w * 0.44, 1800], [x - w * 0.44, 1800]], STAMM, { kontur: 4.5, schatten: w * 0.04 }); for (let i = 0; i < 4; i++) { const a = x - w / 2 + w * (0.13 + i * 0.25); ma.teil([[a, 410], [a + w * 0.11, 410], [a + w * 0.1, 1790], [a + w * 0.005, 1790]], STAMMD, { kontur: 0 }); } for (const sx of [-1, 1]) ma.teil([[x + sx * w * 0.4, 400], [x + sx * w * 0.9, 400], [x + sx * w * 0.5, 600]], STAMM, { kontur: 4, schatten: 5 }); }
    for (const x of [500, 900, 1250]) bueschel(ma, x, 400, 80, GRAS, { kontur: 3, amp: 18 });
    stein(ma, 700, 400, 120, 70, 0x8a9488, { kontur: 3.5 });
    blasen(ort, ort.schicht(40, 0.9), { n: 12, bereich: [X0, 400, X1, 2200], v: 0.05, g: 60, seed: 4 }); blasen(ort, ort.schicht(44, 1.1), { n: 5, bereich: [X0, 300, X1, 2200], v: 0.04, g: 110, seed: 9 });
    Object.assign(anker, { strand: [700, 400], steg: [1700, 410], schiff: [1250, 770], blase: [1250, 770], mitte: [700, 400] });
  }
  return ort.fertig(anker);
}
