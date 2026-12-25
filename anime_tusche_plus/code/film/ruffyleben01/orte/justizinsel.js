// justizinsel.js – Enies Lobby (ruffyleben01, o3): weiße Justizinsel auf Felssockel, Wasserfälle in den Abgrund, immer Tag. boden = 400.
// opt.teil: weit | tor | dach | bruecke
//   weit    – Gesamtansicht: Felsinsel, Justizturm mit Uhr, Wasserfälle, Wolken, Möwen. Anker: mitte, turm, tor_ferne
//   tor     – Riesentor der Justizinsel (zweiflügelig, ~3× Figurenhöhe) auf Plattform. opt.torAuf = [t0,t1] (Zahlen oder "t0,t1"). Anker: tor, tor_mitte, plattform
//   dach    – Dachplattform links (y 400), Abgrund, rechts Turm mit Balkon (y≈640), Weltregierungs-Flagge (opt.flaggeBrand=[t0,t1] brennt ein Loch). Anker: plattform, balkon, dach_rand, flagge, mitte
//   bruecke – Steinbrücke über den Abgrund, Kriegsschiffe mit Mündungsfeuer/Rauch/Fontänen (opt.feuer=0 schaltet aus). Anker: bruecke_mitte, bruecke_links, bruecke_rechts, schiff
// Bewegt: Wasserfälle, Wolken, Möwen, Wind in Flaggen, Wasser/Gischt, Schiffe schaukeln, Mündungsfeuer, Rauch, Blätter, Torflügel.
import { Ort, himmel, wolkenZug, voegel, wellen, bueschel, rauch, treiben, berge, huegel, fahne, dunkler, heller, mische, R, zufall, klumpen } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { wasserfall, schiffSilhouette, stadthaus, nebel, mod } from './o3_helfer.js';

const zahlen = (v, d = null) => (typeof v === 'string' ? v.split(',').map(Number) : (v ?? d));

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'weit';
  const ort = new Ort(b, { breite: 3400, hoehe: 2800, boden: 400, ton: null });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, rz = zufall(41), DU = 0xcfe4f0;
  const WEISS = 0xf1ede2, SCHATT = 0xc7c9d0, BLAU = 0x3f6f9c, GOLD = 0xd9b84a, FELS = 0x9a8f86, MARM = 0xe6e2d8;
  // ---- Himmel (hell, weite Wolken)
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 200, X1 + 200, 500, 2900, [0xeef6f8, 0xd5eaf2, 0xb9dcee, 0xa0cdea, 0x86bde2]);
  m0.flach(ellipse(1900, 2000, 190, 190, 0, 40), 0xffffff, { alpha: 0.18 }); m0.flach(ellipse(1900, 2000, 86, 86, 0, 40), 0xfffbe6);
  const sw = ort.schicht(3, 0.12);
  wolkenZug(ort, sw, [{ x: -900, y: 1900, b: 480, h: 130, v: 16, seed: 2 }, { x: 100, y: 1500, b: 560, h: 140, v: 21, seed: 5 }, { x: 1000, y: 2200, b: 420, h: 110, v: 13, seed: 7 }, { x: 1700, y: 1700, b: 520, h: 130, v: 24, seed: 9 }, { x: 2300, y: 2050, b: 440, h: 110, v: 18, seed: 3 }], { kontur: 2.5 });
  voegel(ort, sw, { n: 7, y0: 1000, y1: 1900, groesse: 28, v: 70, kontur: 2, seed: 12 });
  // ---- ferne Wolkenbank + Meer unten (der Abgrund endet im Dunst)
  const s1 = ort.schicht(8, 0.2), m1 = s1.maler({ kontur: 0, ohneTon: true });
  m1.rechteck(X0, -400, X1 - X0, 760, 0xcfe6f2, { kontur: 0 });
  for (let i = 0; i < 18; i++) m1.flach(ellipse(X0 + i * 240 + rz() * 80, 300 + rz() * 120, 220 + rz() * 120, 50 + rz() * 30, 0, 26), 0xffffff, { alpha: 0.7 });
  nebel(ort, ort.schicht(9, 0.22), 160, 260, 0xffffff, 0.7, 12, 3, { n: 6, P: 1500, ohneTon: true });
  // ---- Inselsockel (Fels) und weiße Stadt der Justiz (fern)
  const s2 = ort.schicht(14, 0.45), m2 = s2.maler({ kontur: 3, dunst: [DU, 0.25] });
  m2.teil([[X0, 100], [X0, 840], [300, 880], [700, 850], [1100, 900], [1500, 870], [1900, 910], [2300, 860], [X1, 840], [X1, 100]], FELS, { kontur: 3.5, schatten: 16 });
  for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = 160 + rz() * 560; m2.linie([[x, y], [x + 20 + rz() * 50, y - 8 - rz() * 22]], 3, dunkler(FELS, 0.3)); }
  for (let i = 0, x = 120; x < 2400; i++) {
    const w = 120 + rz() * 100, h = 180 + rz() * 260;
    stadthaus(m2, x + w / 2, 900 + 20 * Math.sin(x * 0.006), w, h, { wand: WEISS, dach: i % 3 ? BLAU : 0x2f5a82, laden: 0x6a8aa8, kontur: 2.6, seed: 60 + i, kamin: false, tuer: null });
    x += w + 20 + rz() * 40;
  }
  // Justizturm mit großer Uhr (Zentrum der Stadt)
  const tx = 1260, ty = 900;
  m2.teil([[tx - 120, ty], [tx + 120, ty], [tx + 100, ty + 700], [tx - 100, ty + 700]], MARM, { kontur: 3.5, schatten: 16 });
  for (let i = 0; i < 6; i++) m2.linie([[tx - 112 + i * 8, ty + 40 + i * 110], [tx + 112 - i * 8, ty + 40 + i * 110]], 3, SCHATT);
  m2.teil([[tx - 130, ty + 700], [tx + 130, ty + 700], [tx + 130, ty + 760], [tx - 130, ty + 760]], BLAU, { kontur: 3.5 });
  m2.kreis(tx, ty + 570, 62, 0xfaf6e8, { kontur: 4 }); m2.kreis(tx, ty + 570, 52, 0xffffff, { kontur: 2 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; m2.linie([[tx + Math.cos(a) * 42, ty + 570 + Math.sin(a) * 42], [tx + Math.cos(a) * 49, ty + 570 + Math.sin(a) * 49]], 2.4, 0x2a2420); }
  m2.teil([[tx - 100, ty + 760], [tx + 100, ty + 760], [tx + 50, ty + 960], [tx - 50, ty + 960]], BLAU, { kontur: 3.5, schatten: 10 });
  m2.teil([[tx - 24, ty + 960], [tx + 24, ty + 960], [tx, ty + 1060]], GOLD, { kontur: 3 });
  const zg = s2.maler({ kontur: 2.6, dunst: [DU, 0.25] }), zz = s2.knoten();
  zg.kreis(0, 0, 4, 0x2a2420, { kontur: 0 });
  const zA = s2.maler({ eltern: zz, kontur: 0 }); zA.flach([[-2.5, 0], [2.5, 0], [1.6, 38], [-1.6, 38]], 0x2a2420); const zB = s2.knoten(zz), zb = s2.maler({ eltern: zB, kontur: 0 }); zb.flach([[-2, 0], [2, 0], [1.6, 28], [-1.6, 28]], 0x2a2420);
  ort.jeBild((t) => { zz.position.set(tx, ty + 570, 0); zz.rotation.z = -t * 0.105; zB.rotation.z = -t * 0.0087; });
  for (const x of [tx - 700, tx + 760]) rauch(ort, s2, x, 940, { groesse: 0.6, hoehe: 220, drift: 40, dauer: 8, n: 4, dunst: [DU, 0.25], farbe: 0xf4f4f4 });
  // ---- Wasserfälle: fallen vom Inselrand in den Abgrund
  const sf = ort.schicht(18, 0.6);
  for (const [a, bb, top, bot, sd] of [[-50, 80, 850, -400, 5], [900, 1010, 850, -400, 8], [1750, 1900, 880, -400, 11], [2300, 2420, 850, -400, 14]]) wasserfall(ort, sf, a, bb, top, bot, { seed: sd, dunst: [DU, 0.18], v: 430 });
  if (teil === 'weit' || teil === 'tor') {
    const sg = ort.schicht(30, 1), g = sg.maler({ kontur: 4 });
    g.teil([[X0, -400], [X0, 400], [X1, 400], [X1, -400]], MARM, { schatten: 14 });
    for (let y = 340; y > -300; y -= 80) { g.linie([[X0, y], [X1, y]], 3, SCHATT); for (let x = X0 + ((y / 80) % 2) * 70; x < X1; x += 140) g.linie([[x, y], [x, y + 80]], 3, SCHATT); }
    g.rechteck(X0, 396, X1 - X0, 16, mische(MARM, 0xffffff, 0.4), { kontur: 3 });
    for (let x = X0 + 60; x < X1; x += 320) { g.rechteck(x - 14, 408, 28, 110, MARM, { kontur: 3.5, schatten: 5 }); g.rechteck(x - 22, 518, 44, 18, MARM, { kontur: 3 }); g.rechteck(x - 20, 404, 40, 10, SCHATT, { kontur: 2.5 }); }
    for (let x = X0 + 60; x < X1; x += 320) { const u = sg.maler({ kontur: 2.5 }); }
    for (const x of [-300, 1800]) { const sv = ort.schicht(36, 1.0), v = sv.maler({ kontur: 3.5 }); v.teil([[x - 70, 396], [x + 70, 396], [x + 54, 560], [x - 54, 560]], MARM, { kontur: 3.5, schatten: 8 }); }
  }
  const anker = { mitte: [540, 400], turm: [1260, 1500], tor_ferne: [1260, 900] };
  if (teil === 'tor') {
    const s3 = ort.schicht(26, 1), h = s3.maler({ kontur: 5 }), HX = 640, TW = 640, TH = 1500;
    h.rechteck(HX - 760, 400, 1520, 900, MARM, { kontur: 5, schatten: 20 });
    for (let y = 440; y < 1260; y += 72) h.linie([[HX - 760, y], [HX + 760, y]], 3, SCHATT);
    h.rechteck(HX - TW / 2 - 60, 400, TW + 120, TH + 80, MARM, { kontur: 5, schatten: 14 }); h.rechteck(HX - TW / 2 - 26, 400, TW + 52, TH + 30, 0x7a6a50, { kontur: 5 });
    h.rechteck(HX - TW / 2, 400, TW, TH, 0x2a2430, { kontur: 0 });
    for (const sx of [-1, 1]) { h.rechteck(HX + sx * (TW / 2 + 160) - 55, 400, 110, 1150, WEISS, { kontur: 4.5, schatten: 10 }); h.rechteck(HX + sx * (TW / 2 + 160) - 70, 1550, 140, 40, GOLD, { kontur: 4 }); }
    h.teil([[HX - TW / 2 - 100, 1920], [HX + TW / 2 + 100, 1920], [HX + 80, 2120], [HX - 80, 2120]], BLAU, { kontur: 5, schatten: 14 }); h.kreis(HX, 2000, 46, GOLD, { kontur: 4 });
    const auf = zahlen(opt.torAuf), blatt = (sx) => {
      const kn = s3.knoten(), mk = s3.maler({ eltern: kn, kontur: 4.5 }), bw = TW / 2, x0 = sx < 0 ? 0 : -bw, hz = 0x4f6a8a;
      mk.rechteck(x0, 0, bw, TH, hz, { kontur: 4.5, schatten: 12 });
      for (let i = 1; i < 4; i++) mk.linie([[x0 + (bw * i) / 4, 10], [x0 + (bw * i) / 4, TH - 10]], 3, dunkler(hz, 0.35));
      for (let y = 160; y < TH - 100; y += 300) { mk.rechteck(x0 + 20, y, bw - 40, 200, mische(hz, 0xffffff, 0.12), { kontur: 3.5, schatten: 5 }); mk.kreis(x0 + bw / 2, y + 100, 34, GOLD, { kontur: 3.5 }); }
      mk.rechteck(sx < 0 ? bw - 24 : -bw, TH * 0.4, 24, 140, GOLD, { kontur: 3.5 });
      return kn;
    }, tl = blatt(-1), tr = blatt(1);
    ort.jeBild((t) => { const k = auf ? Math.max(0, Math.min(1, (t - auf[0]) / (auf[1] - auf[0]))) : 0, e = k * k * (3 - 2 * k); tl.position.set(HX - TW / 2 - e * (TW / 2 + 20), 400, 0); tr.position.set(HX + TW / 2 + e * (TW / 2 + 20), 400, 0); });
    Object.assign(anker, { tor: [HX, 400], tor_mitte: [HX, 400], plattform: [540, 400], mitte: [HX, 400] });
  } else if (teil === 'dach') {
    const sa = ort.schicht(26, 1), a = sa.maler({ kontur: 5 });
    a.teil([[X0, -500], [X0, 400], [900, 400], [900, 340], [1020, 300], [1060, -500]], MARM, { schatten: 16 });                       // linke Dachplattform
    for (let y = 340; y > -400; y -= 80) a.linie([[X0, y], [960, y]], 3, SCHATT);
    a.rechteck(X0, 396, 900 - X0, 16, mische(MARM, 0xffffff, 0.4), { kontur: 3.5 });
    for (let x = -300; x <= 840; x += 220) { a.rechteck(x - 12, 410, 24, 100, MARM, { kontur: 3.5 }); } a.rechteck(-320, 500, 1200, 22, MARM, { kontur: 4, schatten: 5 });
    a.teil([[1480, -500], [1500, 640], [2300, 640], [2300, 700], [X1, 700], [X1, -500]], WEISS, { kontur: 5, schatten: 18 });          // rechts Turm
    for (let y = 600; y > -400; y -= 90) a.linie([[1500, y], [X1, y]], 3, SCHATT);
    const sb = ort.schicht(28, 1), t2 = sb.maler({ kontur: 5 });
    t2.rechteck(1500, 640, 840, 26, MARM, { kontur: 4.5 }); for (let x = 1500; x <= 2340; x += 70) t2.rechteck(x - 8, 666, 16, 90, MARM, { kontur: 3 }); t2.rechteck(1490, 756, 860, 22, MARM, { kontur: 4 });
    t2.rechteck(1700, 778, 500, 1220, WEISS, { kontur: 5, schatten: 14 });
    for (let y = 900; y < 1900; y += 220) for (const x of [1780, 1960, 2100]) { t2.rechteck(x - 20, y, 54, 110, 0x9ec4de, { kontur: 3.5 }); t2.linie([[x + 7, y], [x + 7, y + 110]], 2.4, 0x2a3a50); }
    t2.teil([[1660, 1998], [2240, 1998], [2060, 2300], [1840, 2300]], BLAU, { kontur: 5, schatten: 12 });
    // Flagge der Weltregierung an Mast, wehend
    const fx = 2260, fy = 2300;
    t2.linie([[fx, 640], [fx, fy + 240]], 8, 0x5a5048); t2.kreis(fx, fy + 246, 12, GOLD, { kontur: 3 });
    const sfl = ort.schicht(60, 1), fm = sfl.maler({ kontur: 4 });
    fm.wiege((x, y) => { const k = (x - fx) / 340; return k > 0 ? [18 * k, 3 * k, k * 2, 3] : null; });
    fm.teil([[fx, fy + 200], [fx + 330, fy + 200], [fx + 330, fy + 20], [fx, fy + 20]], 0xf6f2e6, { kontur: 4, schatten: 6 });
    fm.kreis(fx + 165, fy + 110, 58, 0x3f6f9c, { kontur: 3.5 }); for (let i = 0; i < 8; i++) { const w = i / 8 * 6.283; fm.linie([[fx + 165 + Math.cos(w) * 30, fy + 110 + Math.sin(w) * 30], [fx + 165 + Math.cos(w) * 52, fy + 110 + Math.sin(w) * 52]], 5, 0xf6f2e6); } fm.kreis(fx + 165, fy + 110, 22, 0xf6f2e6, { kontur: 2.5 });
    fm.wiege(null);
    const br = zahlen(opt.flaggeBrand), lo = sfl.maler({ kontur: 0, ohneTon: true }), glut = sfl.maler({ kontur: 0, ohneTon: true });
    lo.flach(ellipse(0, 0, 90, 62, 0, 22), 0xa8d4ee); glut.flach(ellipse(0, 0, 100, 70, 0, 22), 0xffa840, { alpha: 0.6 });
    const loch = sfl.knoten(); loch.add(lo.mesh, glut.mesh);
    ort.jeBild((t) => { const k = br ? Math.max(0, Math.min(1, (t - br[0]) / (br[1] - br[0]))) : 0; loch.visible = k > 0; loch.position.set(fx + 168, fy + 112, 0); loch.scale.set(Math.max(0.01, k), Math.max(0.01, k), 1); glut.mesh.visible = k < 1; });
    // Abgrund-Gischt und Wind
    treiben(ort, ort.schicht(86, 1.1), { n: 14, bereich: [ort.x0, 100, ort.x1, 1800], farben: [0xffffff, 0xeaf4f8], groesse: 18, v: 300, fall: 40, seed: 6 });
    Object.assign(anker, { plattform: [540, 400], dach_rand: [900, 400], balkon: [1750, 640], flagge: [fx + 165, fy + 110], mitte: [1200, 640] });
    ort.boden = 400;
  } else if (teil === 'bruecke') {
    const sb = ort.schicht(26, 1), br = sb.maler({ kontur: 5 });
    br.teil([[X0, -300], [X0, 400], [260, 400], [260, 300], [100, -300]], MARM, { schatten: 14 });
    br.teil([[X1, -300], [X1, 400], [2330, 400], [2330, 300], [2480, -300]], MARM, { schatten: 14 });
    br.rechteck(240, 340, 2110, 60, MARM, { kontur: 5, schatten: 8 });                                                              // Brückenplatte
    for (let x = 240; x < 2350; x += 110) { br.linie([[x, 340], [x, 400]], 3, SCHATT); }
    for (let x = 400; x <= 2200; x += 360) { br.teil([[x - 80, 340], [x + 80, 340], [x + 60, -300], [x - 60, -300]], mische(MARM, 0x9a8f86, 0.3), { kontur: 4.5, schatten: 10 }); }
    for (let x = 240; x <= 2350; x += 70) br.rechteck(x - 8, 400, 16, 76, MARM, { kontur: 3 }); br.rechteck(230, 476, 2130, 22, MARM, { kontur: 4 });
    // Schiffe im Abgrund (Kriegsschiffe, schaukeln, feuern)
    const ss = ort.schicht(20, 0.7);
    const feuer = opt.feuer === undefined ? 1 : Number(opt.feuer);
    for (const [x, g, ph] of [[600, 520, 0], [1500, 600, 2], [2300, 460, 4]]) {
      schiffSilhouette(ort, ss, x, 180, g, { dunst: [DU, 0.1], flagge: 0xf6f2e6, maste: 3, phase: ph, rumpf: 0x5a5a66, segel: 0xf6f2e6 });
      if (feuer) {
        const mf = ss.maler({ kontur: 0, ohneTon: true }), rk = ss.maler({ kontur: 0, ohneTon: true }), fo = ss.maler({ kontur: 3.5 });
        mf.flach([[0, 0], [60, 24], [150, 0], [60, -24]], 0xffe28a); mf.flach([[0, 0], [38, 12], [90, 0], [38, -12]], 0xffffff);
        rk.flach(ellipse(0, 0, 60, 50, 0, 18), 0xe8e8ee, { alpha: 0.8 }); fo.flach(R(-14, 0, 14, 120), 0xe9f4fa); fo.flach(ellipse(0, 120, 40, 34, 0, 16), 0xf7fcff);
        ort.jeBild((t) => { const u = mod(t * 0.5 + ph * 0.17, 1), blitz = u < 0.12 ? 1 : 0; mf.mesh.visible = blitz > 0; mf.mesh.position.set(x + g * 0.42, 240, 0); rk.mesh.position.set(x + g * 0.42 + 90 + u * 170, 250 + u * 40, 0); rk.mesh.scale.setScalar(0.4 + u * 1.5); rk.mesh.visible = u < 0.9; const w = mod(t * 0.5 + ph * 0.17 + 0.5, 1); fo.mesh.position.set(x - g * 0.8 + w * 80, 60 - 100 * Math.abs(Math.sin(w * Math.PI)) * 0, 0); fo.mesh.visible = w < 0.4; fo.mesh.scale.set(1, Math.sin(w / 0.4 * Math.PI), 1); });
      }
    }
    wellen(ort.schicht(24, 0.9).maler({ kontur: 3 }), X0, X1, 90, 0x9ccfe6, { amp: 14, len: 220, yU: -300, freq: 1.2, seed: 4 });
    treiben(ort, ort.schicht(86, 1.1), { n: 12, bereich: [ort.x0, 100, ort.x1, 1700], farben: [0xffffff, 0xeaf4f8], groesse: 18, v: 260, fall: 40, seed: 6 });
    Object.assign(anker, { bruecke_mitte: [1300, 400], bruecke_links: [500, 400], bruecke_rechts: [2100, 400], schiff: [1500, 180], mitte: [1300, 400] });
    ort.boden = 400;
  } else {
    treiben(ort, ort.schicht(86, 1.1), { n: 10, bereich: [ort.x0, 300, ort.x1, 1800], farben: [0xffffff, 0xeaf4f8], groesse: 16, v: 220, fall: 20, seed: 6 });
  }
  return ort.fertig(anker);
}
