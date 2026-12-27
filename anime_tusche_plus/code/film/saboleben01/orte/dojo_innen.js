// dojo_innen.js – Trainingshalle von innen: Holzdielen, Matten, offene Schiebetür mit Blick in den Garten, Shoji-Wände,
// Schriftrolle, Schwertständer mit Holzschwertern über einer Truhe, Bilderrahmen (Markenzeichen) an der Wand.
// Anker: mitte, tuer, rahmen (+ rahmenGroesse), staender, rolle, matte_links, matte_rechts
// Bewegung: Wolken ziehen und Vögel fliegen im Garten, Bambus und Baum wiegen, zwei Schüler üben draußen Schwerthiebe,
// Türvorhang (Noren) und Schriftrolle wehen, Windspiel pendelt, Räucherrauch steigt, Staub tanzt im Lichtstrahl, Blätter treiben herein.
import { Ort, himmel, wolkenZug, voegel, huegel, grasKante, bambus, baum, rauch, treiben, figurUebt, stein, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 380 });
  const X0 = ort.x0 - 100, X1 = ort.x1 + 100, WY = 520, DY = 1800, HOLZ = 0x7a543a, DUNKEL = 0x5a3c2a, PAPIER = 0xf3ecd8, PUTZ = 0xe8dec6;
  const T0 = 300, T1 = 700, TH = 1380;                                   // Türöffnung
  const rz = zufall(5);

  // ---- Garten hinter der Tür ----
  const sg = ort.schicht(4, 0.6), mg = sg.maler({ kontur: 0 });
  himmel(mg, -200, 1300, 700, 1700, [0xe2f1f4, 0xc8e6f2, 0xaedaf0, 0x96caea], { fuss: 0 });
  wolkenZug(ort, sg, [{ x: 300, y: 1180, b: 260, h: 70, v: 16, seed: 3 }, { x: 900, y: 1060, b: 200, h: 54, v: 12, seed: 6 }, { x: -300, y: 1250, b: 220, h: 60, v: 20, seed: 8 }, { x: 1500, y: 1120, b: 240, h: 60, v: 14, seed: 4 }], { kontur: 2.5 });
  voegel(ort, sg, { n: 4, y0: 1000, y1: 1300, groesse: 13, v: 60, kontur: 1.6, seed: 5 });
  const mg2 = sg.maler({ kontur: 3 });
  huegel(mg2, (x) => 860 + 60 * Math.sin(x * 0.006 + 1), -200, 1300, 400, 0x9ccb8c, { kontur: 2.5 });
  for (let i = 0; i < 7; i++) bambus(mg2, 250 + i * 34 + rz() * 14, 700 + (i % 2) * 20, 520 + rz() * 200, i % 2 ? 0x86b86a : 0x78aa62, { dicke: 12, seg: 80, kontur: 2, seed: i + 1, amp: 18 });
  baum(mg2, 720, 690, 520, 0x74b470, { seed: 3, kontur: 3 });
  huegel(mg2, (x) => 668 + 10 * Math.sin(x * 0.01), -200, 1300, 400, 0xa6d486, { kontur: 2.5 });
  grasKante(mg2, (x) => 668 + 10 * Math.sin(x * 0.01), -200, 1300, 0x8cc070, { h: 20, schritt: 13, tief: 8, kontur: 1.6 });
  stein(mg2, 420, 600, 60, 30, 0xb4b0a6, { kontur: 2.5 });
  figurUebt(ort, ort.figur('schueler_a', 5, 0.6, { x: 462, y: 612, massstab: 0.105 }), { seed: 2, schatten: sg });
  figurUebt(ort, ort.figur('schueler_c', 6, 0.6, { x: 610, y: 634, massstab: 0.1 }), { seed: 7, phase: 0.45, tempo: 0.46, schatten: sg });

  // ---- Rückwand und Boden ----
  const sw = ort.schicht(20, 1), m = sw.maler({ kontur: 4 });
  // Boden: Dielen laufen auf den Fluchtpunkt zu
  const FP = [540, 900], px = (x, y) => FP[0] + (x - FP[0]) * (FP[1] - y) / (FP[1] - WY);
  m.flach(R(X0, ort.y0 - 100, X1, WY), 0xc79a66);
  for (let i = -14; i <= 26; i++) {
    const xa = i * 78, f = [[xa, WY], [xa + 78, WY], [px(xa + 78, -400), -400], [px(xa, -400), -400]];
    m.flach(f, (i & 1) ? 0xc79a66 : 0xbd9160);
    m.linie([[xa, WY], [px(xa, -400), -400]], [2, 5], 0x7a5a3a);
    for (let k = 0; k < 2; k++) { const y = WY - 60 - rz() * 780, w = (FP[1] - y) / (FP[1] - WY); m.linie([[px(xa, y), y], [px(xa + 78, y), y]], 2 * w, 0x8a6844); }
  }
  // Lichtfeld von der Tür
  // Trainingsmatten (Tatami) in Perspektive
  const matte = (xa, xb, ya, yb) => {
    const q = [[px(xa, ya), ya], [px(xb, ya), ya], [px(xb, yb), yb], [px(xa, yb), yb]];
    m.teil(q, 0x4f6240, { kontur: 3.5 });
    const e = 14, q2 = [[px(xa + e, ya), ya + e * 0.5], [px(xb - e, ya), ya + e * 0.5], [px(xb - e, yb), yb - e * 0.4], [px(xa + e, yb), yb - e * 0.4]];
    m.flach(q2, 0xc2cc96);
    for (let i = 1; i < 14; i++) { const u = xa + e + ((xb - xa - 2 * e) * i) / 14; m.linie([[px(u, ya), ya + e * 0.5], [px(u, yb), yb - e * 0.4]], 1.6, 0xa4b07a); }
    m.flach([[px(xa + (xb - xa) * 0.6, ya), ya + e * 0.5], [px(xb - e, ya), ya + e * 0.5], [px(xb - e, yb), yb - e * 0.4], [px(xa + (xb - xa) * 0.72, yb), yb - e * 0.4]], 0x8a9862, { art: 2 });
  };
  matte(60, 530, 150, 480); matte(550, 1020, 150, 480); matte(-430, 40, 150, 480); matte(1040, 1510, 150, 480);
  // Wand: Putz oben, Holz/Shoji unten (um die Türöffnung herum gebaut)
  m.rechteck(X0, TH, X1 - X0, DY - TH, PUTZ, { kontur: 0 });
  m.flach(R(X0, DY - 70, X1, DY), 0xc4b494); m.flach(R(X0, DY - 150, X1, DY - 70), 0xb4a482, { art: 2 });
  const wandStueck = (xa, xb) => { m.rechteck(xa, WY, xb - xa, TH - WY, 0xd9c8a4, { kontur: 0 }); m.rechteck(xa, WY, xb - xa, 190, 0xb08a62, { kontur: 3 }); for (let x = xa + 44; x < xb; x += 44) m.linie([[x, WY], [x, WY + 190]], 2, 0x8a6844); m.flach(R(xb - 60, WY + 190, xb, TH), 0xb8a47c, { art: 2 }); };
  const shoji = (xa, xb) => {
    const n = Math.round((xb - xa) / 200), w = (xb - xa) / n;
    for (let i = 0; i < n; i++) {
      const x = xa + i * w;
      m.rechteck(x, WY, w, TH - WY, HOLZ, { kontur: 3 });
      m.rechteck(x + 12, WY + 12, w - 24, 150, 0xb08a62, { kontur: 2 });
      m.rechteck(x + 12, WY + 174, w - 24, TH - WY - 186, PAPIER, { kontur: 2 });
      for (let j = 1; j < 3; j++) m.linie([[x + 12 + ((w - 24) * j) / 3, WY + 174], [x + 12 + ((w - 24) * j) / 3, TH - 12]], 3, HOLZ);
      for (let j = 1; j < 6; j++) m.linie([[x + 12, WY + 174 + ((TH - WY - 186) * j) / 6], [x + w - 12, WY + 174 + ((TH - WY - 186) * j) / 6]], 3, HOLZ);
      m.flach(R(x + w * 0.62, WY + 174, x + w - 12, TH - 12), 0xd8cfb4, { art: 2 });
    }
  };
  wandStueck(40, T0 - 40); wandStueck(T1 + 40, 1060); shoji(-500, 0); shoji(1100, 1700);
  const pfosten = (x, w = 44) => { m.rechteck(x - w / 2, WY, w, DY - WY, DUNKEL, { kontur: 4 }); m.flach(R(x + w * 0.1, WY, x + w / 2, DY), dunkler(DUNKEL, 0.35)); m.linie([[x - w * 0.25, WY + 20], [x - w * 0.25, DY - 20]], 3, heller(DUNKEL, 0.2)); };
  for (const x of [-520, 20, T0 - 20, T1 + 20, 1080, 1720]) pfosten(x);
  m.rechteck(X0, TH, X1 - X0, 46, DUNKEL, { kontur: 4 }); m.linie([[X0, TH + 32], [X1, TH + 32]], 3, heller(DUNKEL, 0.2));
  m.rechteck(T0, WY - 14, T1 - T0, 26, 0x9a7450, { kontur: 3 });                                   // Türschwelle
  // offene Schiebetür-Flügel, zur Seite geschoben (schmal sichtbar)
  for (const [xa, xb] of [[T0, T0 + 46], [T1 - 46, T1]]) { m.rechteck(xa, WY + 12, xb - xa, TH - WY - 12, HOLZ, { kontur: 3 }); m.rechteck(xa + 9, WY + 180, xb - xa - 18, TH - WY - 200, PAPIER, { kontur: 2 }); for (let j = 1; j < 6; j++) m.linie([[xa + 9, WY + 180 + ((TH - WY - 200) * j) / 6], [xb - 9, WY + 180 + ((TH - WY - 200) * j) / 6]], 3, HOLZ); }
  // Decke
  m.rechteck(X0, DY, X1 - X0, 60, DUNKEL, { kontur: 4 });
  m.flach(R(X0, DY + 60, X1, ort.y1 + 100), 0x8a6444);
  for (let i = -8; i <= 20; i++) { const xa = i * 120; m.linie([[xa, DY + 60], [540 + (xa - 540) * 2.4, ort.y1 + 100]], [8, 22], DUNKEL); }
  for (const y of [DY + 200, DY + 400]) m.linie([[X0, y], [X1, y]], 4, 0x6a4a34);
  m.flach(R(X0, DY + 60, X1, DY + 120), 0x5a3c2a, { art: 2 });

  // Bilderrahmen (Inhalt setzt der Motor)
  const RA = [900, 1265], RG = [250, 170];
  m.linie([[RA[0] - 60, RA[1] + RG[1] / 2 + 14], [RA[0], RA[1] + RG[1] / 2 + 60], [RA[0] + 60, RA[1] + RG[1] / 2 + 14]], 3, 0x3a3230);
  m.kreis(RA[0], RA[1] + RG[1] / 2 + 60, 6, 0x6a6e78, { kontur: 2, n: 8 });
  m.rechteck(RA[0] - RG[0] / 2 - 18, RA[1] - RG[1] / 2 - 18, RG[0] + 36, RG[1] + 36, 0x5a3c2a, { kontur: 4, schatten: 5, gleich: true });
  m.rechteck(RA[0] - RG[0] / 2 - 6, RA[1] - RG[1] / 2 - 6, RG[0] + 12, RG[1] + 12, 0xc8a45a, { kontur: 2 });
  m.rechteck(RA[0] - RG[0] / 2, RA[1] - RG[1] / 2, RG[0], RG[1], 0xf6f0de, { kontur: 2 });
  // Truhe mit Schwertständer darüber
  const SX = 900;
  m.rechteck(SX - 150, WY - 26, 300, 190, 0x8a5f40, { kontur: 4, schatten: 6, gleich: true });
  for (const y of [WY + 22, WY + 96]) { m.rechteck(SX - 136, y - 34, 272, 62, 0x9a6f48, { kontur: 2.5 }); for (const dx of [-70, 70]) m.rechteck(SX + dx - 20, y - 8, 40, 9, 0x3a3230, { kontur: 1.5 }); }
  m.rechteck(SX - 160, WY + 164, 320, 14, 0x6a4630, { kontur: 3 });
  for (const s of [-1, 1]) {                                                                        // Ständer-Wangen
    m.teil([[SX + s * 128 - 16, WY + 178], [SX + s * 128 + 16, WY + 178], [SX + s * 128 + 11, WY + 560], [SX + s * 128 - 11, WY + 560]], DUNKEL, { kontur: 3.5 });
    for (const y of [WY + 260, WY + 370, WY + 480]) m.teil([[SX + s * 128 - 22, y - 16], [SX + s * 128 + 22, y - 16], [SX + s * 128 + 22, y + 4], [SX + s * 128 + 12, y - 4], [SX + s * 128 - 12, y - 4], [SX + s * 128 - 22, y + 4]], 0x6a4630, { kontur: 2.5 });
  }
  [WY + 260, WY + 370, WY + 480].forEach((y, i) => {                                                  // Holzschwerter (Bokken)
    const f = [0xb8875a, 0xa87a50, 0xc29262][i], pl = [];
    for (let k = 0; k <= 10; k++) { const u = k / 10; pl.push([SX - 160 + u * 320, y - 2 + 18 * Math.sin(Math.PI * u) * 0.35 - (u > 0.98 ? 3 : 0)]); }
    m.linie(pl, [22, 13], 0x15121a); m.linie(pl, [15, 7], f);
    m.linie(pl.slice(0, 4), [15, 13], dunkler(f, 0.3));
    for (let k = 0; k < 6; k++) m.linie([[SX - 156 + k * 14, y - 9], [SX - 149 + k * 14, y + 6]], 2, 0x3a2a20);
    m.rechteck(SX - 66, y - 12, 7, 24, 0x3a3230, { kontur: 1.5 });
  });
  // Räuchergefäß auf der Truhe
  m.teil([[SX - 60, WY + 178], [SX - 20, WY + 178], [SX - 14, WY + 200], [SX - 66, WY + 200]], 0x6f8490, { kontur: 3, glatt: 1 });
  m.linie([[SX - 40, WY + 200], [SX - 36, WY + 236]], 2.5, 0x8a5f40);
  rauch(ort, sw, SX - 36, WY + 240, { groesse: 0.32, hoehe: 240, drift: 30, dauer: 6, n: 6, kontur: 1.8, farbe: 0xf2efe6 });
  // Schriftrolle (weht leicht, oben fest)
  const mr = sw.maler({ kontur: 3.5 }), KX = 150, KO = 1310, KU = 760;
  mr.wiege((x, y) => { const k = (KO - y) / (KO - KU); return k > 0 ? [9 * k * k, 0, 0.4, 1.1] : null; });
  mr.linie([[KX - 50, KO], [KX, KO + 44], [KX + 50, KO]], 2.5, 0x3a3230);
  mr.rechteck(KX - 66, KU, 132, KO - KU, 0x7f9a8a, {}); mr.rechteck(KX - 50, KU + 50, 100, KO - KU - 100, 0xf6f0de, { kontur: 2 });
  for (let g = 0; g < 3; g++) {                                                                      // Pinselzeichen
    const y = KO - 110 - g * 140, sch = [[[-26, 30], [26, 34]], [[0, 46], [-4, -30]], [[-28, -6], [-6, 8], [28, -2]], [[-22, -34], [-8, -16]], [[10, -14], [26, -36]]];
    sch.forEach((pl, i) => { if ((i + g) % 5 !== 4) mr.linie(pl.map(([a, c]) => [KX + a * (1 - g * 0.06), y + c]), [9, 4], 0x1c1820); });
  }
  mr.rechteck(KX - 78, KO - 8, 156, 16, DUNKEL, {}); mr.rechteck(KX - 78, KU - 8, 156, 16, DUNKEL, {});
  // Türvorhang (Noren) weht
  const mn = sw.maler({ kontur: 3.5 });
  mn.wiege((x, y) => { const k = (TH - y) / 170; return k > 0 ? [13 * k, 3 * k, x * 0.02, 1.9] : null; });
  for (let i = 0; i < 4; i++) {
    const xa = T0 + 50 + i * 76, pts = [];
    for (let k = 0; k <= 5; k++) pts.push([xa + 2, TH - k * 34]); for (let k = 5; k >= 0; k--) pts.push([xa + 72, TH - k * 34]);
    mn.teil(pts, 0x3f5f8a, {}); mn.kreis(xa + 37, TH - 90, 20, 0xf4f1e8, { kontur: 0, n: 16 }); mn.kreis(xa + 37, TH - 90, 11, 0x3f5f8a, { kontur: 0, n: 12 });
  }
  // Windspiel pendelt
  const kn = sw.knoten(); kn.position.set(T1 - 80, TH, 0);
  const mw = sw.maler({ kontur: 2.5, eltern: kn });
  mw.linie([[0, 0], [0, -70]], 2, 0x3a3230);
  mw.teil([[-22, -110], [-22, -86], [-12, -70], [12, -70], [22, -86], [22, -110]], 0xbfe4ea, { glatt: 1 });
  mw.linie([[0, -110], [0, -150]], 2, 0x3a3230);
  const kp = sw.knoten(kn); kp.position.set(0, -150, 0);
  const mp = sw.maler({ kontur: 2.5, eltern: kp }); mp.rechteck(-13, -92, 26, 92, 0xf2a0a0, {}); mp.linie([[0, -14], [0, -76]], 3, 0xfdf6ea);
  // Lichtfeld von der Tür auf dem Boden (wandert leicht, wie Sonne hinter ziehenden Wolken und wiegendem Bambus)
  const mli = sw.maler({ kontur: 0 });
  mli.wiege((x, y) => (y < WY - 10 ? [46 * (WY - y) / 900, 0, 0, 0.9] : null));
  mli.flach([[T0, WY], [T1, WY], [px(T1 + 80, -400) + 150, -400], [px(T0 - 20, -400) + 150, -400]], 0xfff6d2, { alpha: 0.2 });
  mli.wiege((x, y) => (y < WY - 10 ? [70 * (WY - y) / 900, 0, 1.4, 1.5] : null));
  for (const [a, c] of [[0.12, 0.3], [0.44, 0.58], [0.74, 0.9]]) mli.flach([[T0 + (T1 - T0) * a, WY], [T0 + (T1 - T0) * c, WY], [px(T0 + (T1 - T0) * c + 30, -400) + 150, -400], [px(T0 + (T1 - T0) * a + 30, -400) + 150, -400]], 0xfffbe6, { alpha: 0.12 });
  // Papierlaterne an der Decke pendelt, ihr Schein pulsiert
  const kla = sw.knoten(); kla.position.set(150, DY, 0);
  const mla = sw.maler({ kontur: 3.5, eltern: kla });
  mla.linie([[0, 0], [0, -150]], 3, 0x2a201c);
  mla.rechteck(-30, -166, 60, 16, 0x2a201c, {}); mla.teil([[-34, -166], [34, -166], [44, -220], [34, -280], [-34, -280], [-44, -220]], 0xffe9a6, { glatt: 1 }); mla.rechteck(-30, -296, 60, 16, 0x2a201c, {});
  for (const y of [-196, -222, -250]) mla.linie([[-40, y], [40, y]], 2, 0xd8b45a);
  const mls = sw.maler({ kontur: 0, eltern: kla }); mls.flach(ellipse(0, 0, 120, 120, 0, 30), 0xffdc78, { alpha: 0.13 }); mls.flach(ellipse(0, 0, 80, 80, 0, 26), 0xffdc78, { alpha: 0.16 }); mls.mesh.position.set(0, -224, 0);
  ort.jeBild((t) => { kla.rotation.z = Math.sin(t * 1.3 + 0.5) * 0.09; const p = 1 + 0.1 * Math.sin(t * 6.1) * Math.sin(t * 2.3); mls.mesh.scale.set(p, p, 1); });
  // Staub im Licht
  const st = [];
  for (let i = 0; i < 16; i++) { const md = sw.maler({ kontur: 0 }); md.flach(ellipse(0, 0, 4.5, 4.5, 0, 8), 0xfffbe6, { alpha: 0.85 }); st.push({ mesh: md.mesh, u: rz(), v: rz(), ph: rz() * 6.28, g: 0.6 + rz() }); }
  ort.jeBild((t) => {
    kn.rotation.z = Math.sin(t * 1.7) * 0.16; kp.rotation.z = Math.sin(t * 1.7 - 0.9) * 0.45;
    for (const q of st) {
      const v = (q.v + t * 0.035 * q.g) % 1, y = WY + 760 - v * 1100, w = (FP[1] - Math.min(y, WY)) / (FP[1] - WY);
      q.mesh.position.set(T0 + 30 + q.u * (T1 - T0 - 60) + (y < WY ? (WY - y) * 0.16 : 0) + Math.sin(t * 0.9 + q.ph) * 26, y + Math.sin(t * 1.3 + q.ph) * 14, 0);
      const g = q.g * (0.75 + 0.25 * Math.sin(t * 2.2 + q.ph)); q.mesh.scale.set(g, g, 1);
    }
  });
  treiben(ort, sw, { n: 4, bereich: [T0 + 20, WY - 250, T1 + 260, WY + 500], farben: [0xa9c86a, 0xf6c0cc], groesse: 18, v: 45, fall: 26, seed: 3 });

  return ort.fertig({ mitte: [540, 380], tuer: [(T0 + T1) / 2, WY], rahmen: RA, staender: [SX, WY + 370], rolle: [KX, 1040], matte_links: [300, 320], matte_rechts: [780, 320] },
    { rahmenGroesse: RG });
}
