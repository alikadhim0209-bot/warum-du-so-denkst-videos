// gefaengnis.js – Impel Down (ruffyleben01, o3): Unterwasser-Gefängnis, Stockwerke rot/grün/blau, Nacht/Dunkelheit. boden = 400.
// opt.teil: tor | gang | zelle | schacht | tor_gerechtigkeit      opt.stock: rot | gruen | blau (Farbstimmung, Standard je teil)
//   tor              – Außentor auf der Insel: schwarzer Fels, Suchlichter, Nebel, Gittertor mit Wachtürmen, Fackeln. opt.torAuf=[t0,t1]. Anker: tor, tor_mitte, mitte, wache
//   gang             – langer Gefängnisgang: Zellengitter beidseitig, Fackeln, Ketten, Wasser tropft, Gefangene hinter Gittern, Wache. Anker: gang_mitte, gang_ende, zelle_tuer, mitte
//   zelle            – einzelne Zelle (Pritsche, Eimer, Ketten, Fenstergitter mit Lichtstrahl). Anker: zelle_mitte, pritsche, gitter, mitte
//   schacht          – Schacht / Fahrstuhlschacht ins Meer: runder Schacht mit Rohren, Seilen, Wasser unten, Fledermäuse. Anker: plattform, schacht_mitte, mitte
//   tor_gerechtigkeit– Tor der Gerechtigkeit (Riesentor mit Brücke), Meer, Nebel. opt.torAuf. Anker: tor, bruecke, mitte
// Bewegt: Suchlichter, Fackeln, Nebel, Wassertropfen, Wellen, Ketten schwingen, Gefangene, Wache, Fledermäuse, Dampf.
// Zusatz für aceleben01 (H01), nur teil 'zelle'. Ohne diese Optionen bleibt das Bild wie bisher:
//   opt.gefangener: false   ohne den gemalten Gefangenen bei x = 1050 (die Zelle gehört Ace und Jinbe allein; dort ist dann Platz für Garp vor dem Zellengitter).
//   opt.staub: true         Staubkörner schweben im Lichtstrahl aus dem Fenster (Ebene 41).
//   Neue Anker der Zelle (immer da): fenster [700, 1390] (Mitte des Gitterfensters), licht [630, 400] (Mitte des Lichtflecks am Boden),
//     fackel_l [200, 978], fackel_r [1300, 978] (Flammen), zellengitter [1400, 400] (= gitter: das große Gitter rechts, die Zelle reicht von x 0 bis 1400).
import { Ort, himmel, wellen, rauch, treiben, berge, huegel, sterne, dunkler, heller, mische, R, zufall, stein, fass, kiste } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { fackel, suchlicht, nebel, fledermaeuse, maennchen, wasserfall, mod } from './o3_helfer.js';
import { staubImLicht } from './ace_zusatz.js';

const zahlen = (v, d = null) => (typeof v === 'string' ? v.split(',').map(Number) : (v ?? d));

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'gang';
  const stock = opt.stock ?? ({ tor: 'blau', schacht: 'blau', tor_gerechtigkeit: 'blau', zelle: 'rot' }[teil] ?? 'rot');
  const PAL = { rot: { w: 0x6a3a40, d: 0x3a1a24, l: 0xe86a3a, boden: 0x5a2c34, g: 0x2a1a22 }, gruen: { w: 0x3c5a48, d: 0x1c2e28, l: 0xc8e87a, boden: 0x2c4638, g: 0x16241e }, blau: { w: 0x3c4a74, d: 0x1c2444, l: 0x9ac8ff, boden: 0x2c3858, g: 0x141a30 } }[stock];
  const ort = new Ort(b, { breite: 3400, hoehe: 2600, boden: 400, ton: [PAL.d, 0.28] });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, rz = zufall(55);
  const EISEN = 0x4a4a54, ROST = 0x8a5a3a;
  const anker = { mitte: [540, 400] };
  const gitter = (m, x, y, w, h, kon = 3.5, abstand = 34) => { m.rechteck(x - 4, y - 4, w + 8, 10, EISEN, { kontur: kon }); m.rechteck(x - 4, y + h - 6, w + 8, 10, EISEN, { kontur: kon }); for (let xx = x + abstand / 2; xx < x + w; xx += abstand) m.rechteck(xx - 5, y, 10, h, EISEN, { kontur: kon * 0.7, schatten: 2 }); m.rechteck(x - 4, y + h * 0.5, w + 8, 8, EISEN, { kontur: kon * 0.7 }); };
  const kette = (s, x, y, n, ph, farbe = 0x6a6a74) => {
    const kn = s.knoten(), m = s.maler({ eltern: kn, kontur: 2.2 });
    for (let i = 0; i < n; i++) m.kreis(0, -i * 20, i % 2 ? 6 : 9, farbe, { kontur: 2.2, ry: i % 2 ? 9 : 5, n: 10 });
    ort.jeBild((t) => { kn.position.set(x, y, 0); kn.rotation.z = 0.08 * Math.sin(t * 1.1 + ph); });
  };
  const tropfen = (s, x, y0, y1, ph, f = 0x8ac8e8) => {
    const m = s.maler({ kontur: 0, ohneTon: true }); m.flach([[0, 10], [-4, 0], [0, -6], [4, 0]], f);
    ort.jeBild((t) => { const u = mod(t * 0.7 + ph, 1); m.mesh.position.set(x, y0 - (y0 - y1) * u * u, 0); m.mesh.visible = u < 0.95; });
  };
  const gefangener = (s, x, y, ph, farbe) => maennchen(ort, s, x, y, 520, { tun: 'stehen', hemd: farbe, hose: 0x5a5a64, phase: ph });
  if (teil === 'tor' || teil === 'tor_gerechtigkeit') {
    const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0, ohneTon: true });
    himmel(m0, X0 - 200, X1 + 200, 500, 2800, [0x2a3a62, 0x242f52, 0x1c2644, 0x161e38, 0x10162a]); sterne(m0, X0, 1200, X1, 2700, 90, { seed: 3 });
    m0.flach(ellipse(2100, 1900, 150, 150, 0, 40), 0xdfe8ff, { alpha: 0.12 }); m0.flach(ellipse(2100, 1900, 70, 70, 0, 40), 0xeaf0ff);
    nebel(ort, ort.schicht(6, 0.15), 1100, 400, 0x8a9ac0, 0.35, 10, 2, { n: 6, P: 1600, ohneTon: true });
    const s1 = ort.schicht(14, 0.4), m1 = s1.maler({ kontur: 3, dunst: [0x1c2444, 0.3] });
    berge(m1, X0, X1, 600, 560, 0x2a3250, { seed: 8, n: 3, tief: 2, kontur: 2.6 });
    const sw = ort.schicht(22, 0.9), w = sw.maler({ kontur: 0 });
    w.rechteck(X0, -400, X1 - X0, 740, 0x1c3058); wellen(sw.maler({ kontur: 3 }), X0, X1, 300, 0x2a4474, { amp: 12, len: 200, yU: -300, freq: 1.3, seed: 6 });
    const sg = ort.schicht(30, 1), g = sg.maler({ kontur: 5 });
    g.teil([[X0, -400], [X0, 400], [X1, 400], [X1, -400]], 0x3c3a48, { schatten: 14 });
    for (let y = 340; y > -300; y -= 76) { g.linie([[X0, y], [X1, y]], 3, 0x2a2834); for (let x = X0 + ((y / 76) % 2) * 60; x < X1; x += 120) g.linie([[x, y], [x, y + 76]], 3, 0x2a2834); }
    // Gefängnismauer mit Zinnen + Wachtürme
    const mauer = (m, x0, x1, y0, h) => { m.rechteck(x0, y0, x1 - x0, h, 0x4a4a58, { kontur: 5, schatten: 16 }); for (let y = y0 + 50; y < y0 + h; y += 70) m.linie([[x0, y], [x1, y]], 3, 0x363644); for (let x = x0; x < x1 - 40; x += 90) m.rechteck(x, y0 + h, 56, 70, 0x4a4a58, { kontur: 4.5, schatten: 8 }); };
    mauer(g, X0, 100, 400, 700); mauer(g, 1180, X1, 400, 700);
    const turm = (m, x) => { m.rechteck(x - 130, 400, 260, 1300, 0x4a4a58, { kontur: 5, schatten: 18 }); for (let y = 460; y < 1600; y += 90) m.linie([[x - 130, y], [x + 130, y]], 3, 0x363644); m.rechteck(x - 170, 1700, 340, 80, 0x363644, { kontur: 5 }); m.teil([[x - 190, 1780], [x + 190, 1780], [x, 2000]], 0x2a2a38, { kontur: 5, schatten: 10 }); m.rechteck(x - 60, 1360, 120, 150, 0xffd77a, { kontur: 4 }); m.linie([[x, 1360], [x, 1510]], 3, 0x2a2420); };
    turm(g, 300); turm(g, 900);
    suchlicht(ort, ort.schicht(34, 1), 300, 1780, 0, { laenge: 1600, breite: 170, winkel: -0.4, schwenk: 0.4, tempo: 0.6 }); suchlicht(ort, ort.schicht(34, 1), 900, 1780, 0, { laenge: 1600, breite: 170, winkel: -0.8, schwenk: 0.4, tempo: 0.5, phase: 2 });
    for (const x of [-100, 600, 1250, 1500]) fackel(ort, ort.schicht(36, 1), x, 410, 300, {});
    const torAuf = zahlen(opt.torAuf);
    const gt = ort.schicht(32, 1), tm = gt.maler({ kontur: 5 }), TW = 520, TH = 560, HX = 640;
    tm.rechteck(HX - TW / 2 - 70, 400, TW + 140, TH + 190, 0x4a4a58, { kontur: 5, schatten: 14 }); tm.rechteck(HX - TW / 2, 400, TW, TH, 0x14101c, { kontur: 0 });
    const blatt = (sx) => { const kn = gt.knoten(), mk = gt.maler({ eltern: kn, kontur: 4.5 }), bw = TW / 2, x0 = sx < 0 ? 0 : -bw; gitter(mk, x0, 0, bw, TH, 4.5, 40); mk.rechteck(x0, TH * 0.2, bw, 14, ROST, { kontur: 3 }); return kn; }, tl = blatt(-1), tr = blatt(1);
    ort.jeBild((t) => { const k = torAuf ? Math.max(0, Math.min(1, (t - torAuf[0]) / (torAuf[1] - torAuf[0]))) : 0, e = k * k * (3 - 2 * k); tl.position.set(HX - TW / 2 - e * (TW / 2 + 10), 400, 0); tr.position.set(HX + TW / 2 + e * (TW / 2 + 10), 400, 0); });
    if (teil === 'tor_gerechtigkeit') {                                                                                    // Brücke + Riesentor dahinter
      const sb = ort.schicht(28, 1), br = sb.maler({ kontur: 5 });
      br.rechteck(1100, 340, 1500, 60, 0x4a4a58, { kontur: 5, schatten: 10 }); for (let x = 1100; x < 2600; x += 120) br.rechteck(x, 280, 18, 60, EISEN, { kontur: 3 });
      br.teil([[2200, 400], [3000, 400], [3000, 1900], [2880, 1900], [2880, 700], [2420, 700], [2420, 1900], [2300, 1900]], 0xefe9dc, { kontur: 5, schatten: 16 });
      Object.assign(anker, { bruecke: [1700, 400] });
    }
    treiben(ort, ort.schicht(86, 1.1), { n: 12, bereich: [ort.x0, 100, ort.x1, 1500], farben: [0xc8d4f0, 0x8a9ac0], groesse: 16, v: 200, fall: 10, seed: 6 });
    nebel(ort, ort.schicht(88, 1.05), 130, 200, 0x8a9ac0, 0.2, 18, 4, { n: 4, P: 1500, ohneTon: true });
    fledermaeuse(ort, ort.schicht(40, 0.9), { n: 4, y0: 1500, y1: 2300, seed: 3 });
    Object.assign(anker, { tor: [HX, 400], tor_mitte: [HX, 400], wache: [1400, 400], mitte: [HX, 400] });
  } else if (teil === 'gang') {
    const s0 = ort.schicht(0, 0.1), m0 = s0.maler({ kontur: 0 });
    m0.rechteck(X0 - 200, -600, X1 - X0 + 400, 3600, PAL.g);
    const sw = ort.schicht(14, 0.5), m1 = sw.maler({ kontur: 3.5, dunst: [PAL.g, 0.4] });                                  // Rückwand des Gangs mit Fluchtgitter in der Ferne
    m1.rechteck(X0, 400, X1 - X0, 1500, PAL.w, { kontur: 0 }); for (let y = 440; y < 1880; y += 62) { m1.linie([[X0, y], [X1, y]], 2.4, dunkler(PAL.w, 0.3)); for (let x = X0 + ((y / 62) % 2) * 45; x < X1; x += 90) m1.linie([[x, y], [x, y + 62]], 2.4, dunkler(PAL.w, 0.3)); }
    for (let x = 100; x < 2400; x += 420) { m1.rechteck(x, 640, 170, 760, PAL.g, { kontur: 4 }); gitter(m1, x, 640, 170, 760, 3.5, 30); }
    const sg = ort.schicht(26, 1), g = sg.maler({ kontur: 5 });
    g.teil([[X0, -500], [X0, 400], [X1, 400], [X1, -500]], PAL.boden, { schatten: 12 });
    for (let y = 340; y > -300; y -= 70) { g.linie([[X0, y], [X1, y]], 3, dunkler(PAL.boden, 0.35)); for (let x = X0 + ((y / 70) % 2) * 60; x < X1; x += 120) g.linie([[x, y], [x, y + 70]], 3, dunkler(PAL.boden, 0.35)); }
    for (let i = 0; i < 7; i++) { const x = X0 + 150 + i * 520 + rz() * 80; g.flach(ellipse(x, 120 + rz() * 160, 110, 18, 0, 20), 0x3a6a8a, { alpha: 0.6 }); }          // Pfützen
    g.rechteck(X0, 396, X1 - X0, 14, dunkler(PAL.boden, 0.4), { kontur: 3 });
    // Zellen vorn (beide Seiten): Gitter mit Gefangenen dahinter
    const sz = ort.schicht(32, 1), z = sz.maler({ kontur: 4.5 });
    for (let k = 0; k < 6; k++) {
      const x = -300 + k * 600; z.rechteck(x, 410, 500, 940, PAL.g, { kontur: 5 }); z.rechteck(x - 24, 410, 24, 940, PAL.w, { kontur: 4.5, schatten: 6 });
      if (k % 2 === 0) gefangener(sz, x + 250 - 60 * (k % 3), 430, k, [0xd8a85a, 0x9a9aa8, 0xc86a6a][k % 3]);
      const sk = ort.schicht(33, 1); gitter(sk.maler({ kontur: 4.5 }), x, 410, 500, 940, 4.5, 44);
      kette(sz, x + 80, 1330, 8, k); tropfen(sz, x + 420, 1330, 420, k * 0.37);
    }
    z.rechteck(X0, 1350, X1 - X0, 160, PAL.w, { kontur: 5, schatten: 10 }); for (let x = X0; x < X1; x += 130) z.linie([[x, 1350], [x, 1510]], 3, dunkler(PAL.w, 0.35));
    z.rechteck(X0, 1510, X1 - X0, 40, EISEN, { kontur: 4.5 });
    for (const x of [-120, 480, 1080, 1680, 2280]) fackel(ort, ort.schicht(38, 1), x, 1000, 160, {});
    maennchen(ort, ort.schicht(38, 1), 1500, 430, 600, { tun: 'gehen', weg: 600, hemd: 0x2a2a44, hose: 0x2a2a44, phase: 0.8, werkzeug: 0x4a4a54 });
    nebel(ort, ort.schicht(88, 1.05), 90, 200, PAL.l, 0.07, 12, 5, { n: 4, P: 1500, ohneTon: true });
    Object.assign(anker, { gang_mitte: [1000, 400], gang_ende: [2300, 400], zelle_tuer: [300, 410], mitte: [1000, 400] });
  } else if (teil === 'zelle') {
    const s0 = ort.schicht(0, 0.1), m0 = s0.maler({ kontur: 0 }); m0.rechteck(X0 - 200, -600, X1 - X0 + 400, 3600, PAL.g);
    const sw = ort.schicht(14, 0.8), w = sw.maler({ kontur: 5 });
    w.rechteck(0, 400, 1400, 1500, PAL.w, { kontur: 5, schatten: 18 }); for (let y = 440; y < 1880; y += 70) { w.linie([[0, y], [1400, y]], 2.6, dunkler(PAL.w, 0.32)); for (let x = ((y / 70) % 2) * 50; x < 1400; x += 100) w.linie([[x, y], [x, y + 70]], 2.6, dunkler(PAL.w, 0.32)); }
    w.rechteck(540, 1280, 320, 220, 0x0a0a12, { kontur: 5 }); gitter(w, 540, 1280, 320, 220, 4, 40);
    const lk = ort.schicht(40, 1).maler({ kontur: 0, ohneTon: true }); lk.flach([[560, 1500], [840, 1500], [900, 400], [360, 400]], PAL.l, { alpha: 0.10 });
    const sg = ort.schicht(26, 1), g = sg.maler({ kontur: 5 });
    g.teil([[X0, -500], [X0, 400], [X1, 400], [X1, -500]], PAL.boden, { schatten: 12 }); g.rechteck(X0, 396, X1 - X0, 14, dunkler(PAL.boden, 0.4), { kontur: 3 });
    g.teil([[1400, 400], [2800, 400], [2800, 1900], [1400, 1900]], PAL.g, { kontur: 0 });
    const sp = ort.schicht(32, 1), p = sp.maler({ kontur: 4.5 });
    p.rechteck(100, 440, 520, 90, 0x7a5a3c, { kontur: 4.5, schatten: 6 }); p.rechteck(110, 400, 20, 40, EISEN, { kontur: 3 }); p.rechteck(590, 400, 20, 40, EISEN, { kontur: 3 }); p.rechteck(130, 530, 480, 40, 0xa8a090, { kontur: 3.5 });
    p.rechteck(900, 400, 90, 100, 0x6a6a74, { kontur: 4 }); p.teil([[890, 500], [1000, 500], [990, 520], [900, 520]], 0x4a4a54, { kontur: 3 });
    kette(sp, 300, 1500, 9, 0.7); kette(sp, 1000, 1500, 7, 2); tropfen(sp, 700, 1500, 410, 0.2); tropfen(sp, 1100, 1500, 410, 0.55);
    if (opt.gefangener !== false) gefangener(sp, 1050, 420, 1.1, 0xd8a85a);
    if (opt.staub) staubImLicht(ort, ort.schicht(41, 1), { kegel: [[560, 1500], [840, 1500], [900, 400], [360, 400]], farbe: mische(PAL.l, 0xffffff, 0.5), n: 28 });
    const sg2 = ort.schicht(36, 1); gitter(sg2.maler({ kontur: 5 }), 1400, 400, 1300, 1500, 5, 56);
    for (const x of [200, 1300]) fackel(ort, ort.schicht(38, 1), x, 800, 160, {});
    Object.assign(anker, { zelle_mitte: [700, 400], pritsche: [360, 530], gitter: [1400, 400], mitte: [700, 400], fenster: [700, 1390], licht: [630, 400], fackel_l: [200, 978], fackel_r: [1300, 978], zellengitter: [1400, 400] });
  } else {                                                                                                                  // schacht
    const s0 = ort.schicht(0, 0.1), m0 = s0.maler({ kontur: 0 }); m0.rechteck(X0 - 200, -600, X1 - X0 + 400, 3600, PAL.g);
    const sw = ort.schicht(14, 0.7), w = sw.maler({ kontur: 5 });
    w.rechteck(X0, 400, X1 - X0, 2000, PAL.w, { kontur: 0 }); for (let y = 440; y < 2380; y += 70) { w.linie([[X0, y], [X1, y]], 2.6, dunkler(PAL.w, 0.32)); for (let x = X0 + ((y / 70) % 2) * 50; x < X1; x += 100) w.linie([[x, y], [x, y + 70]], 2.6, dunkler(PAL.w, 0.32)); }
    for (const x of [-100, 1300]) { w.rechteck(x, 400, 60, 2000, EISEN, { kontur: 4, schatten: 6 }); for (let y = 500; y < 2300; y += 220) w.rechteck(x - 10, y, 80, 24, ROST, { kontur: 3 }); }
    const sk = ort.schicht(22, 1), wa = sk.maler({ kontur: 0 }); wa.rechteck(X0, -600, X1 - X0, 860, 0x1c3a62); wellen(sk.maler({ kontur: 3 }), X0, X1, 240, 0x2a5a8a, { amp: 14, len: 190, yU: -600, freq: 1.4, seed: 5 });
    const sg = ort.schicht(30, 1), g = sg.maler({ kontur: 5 });
    g.teil([[300, 330], [1100, 330], [1100, 400], [300, 400]], EISEN, { kontur: 5, schatten: 6 }); g.rechteck(300, 396, 800, 14, ROST, { kontur: 3 });
    for (let x = 300; x <= 1100; x += 80) g.rechteck(x - 6, 410, 12, 100, EISEN, { kontur: 3 }); g.rechteck(290, 510, 820, 14, EISEN, { kontur: 3.5 });
    for (const x of [500, 900]) { g.linie([[x, 400], [x, 2300]], 6, 0x2a2420); g.rechteck(x - 12, 400, 24, 30, EISEN, { kontur: 3 }); }
    g.rechteck(380, 1000, 100, 14, EISEN, { kontur: 3 }); kette(ort.schicht(32, 1), 1180, 2100, 20, 1.3);
    wasserfall(ort, ort.schicht(28, 1), 1480, 1540, 2300, 260, { seed: 4, v: 300, grund: 0x8ac0e0, dunkel: 0x6aa8d0 });
    for (const x of [200, 1000, 1200]) fackel(ort, ort.schicht(38, 1), x, 410, 220, {});
    fledermaeuse(ort, ort.schicht(40, 0.9), { n: 6, y0: 900, y1: 2200, seed: 7 });
    nebel(ort, ort.schicht(88, 1.05), 300, 220, 0x9ac8ff, 0.1, 12, 3, { n: 3, P: 1400, ohneTon: true });
    treiben(ort, ort.schicht(86, 1.1), { n: 10, bereich: [ort.x0, 300, ort.x1, 2200], farben: [0x9ac8ff, 0x6aa8d0], groesse: 12, v: 60, fall: 60, seed: 6 });
    Object.assign(anker, { plattform: [700, 400], schacht_mitte: [700, 400], mitte: [700, 400] });
  }
  return ort.fertig(anker);
}
