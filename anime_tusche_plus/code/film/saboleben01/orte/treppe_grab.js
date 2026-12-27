// treppe_grab.js – zwei Orte: opt.teil = 'treppe' (steile Holztreppe im Dojo von unten, leer, Licht von oben)
//                             opt.teil = 'grab'   (Grabstein unter einem großen Baum auf dem Hügel; opt.regen = 1 für Regen)
// Anker treppe: treppe_unten, treppe_oben, mitte.   Anker grab: grab, vor_grab, baum, mitte
// Bewegung treppe: Staub tanzt im Lichtkegel, Lichtkegel atmet, Hängelampe pendelt, Tuch am Durchgang weht, Motte kreist am Licht.
// Bewegung grab: Wolken ziehen, Baumkrone und Gras wiegen, Blätter fallen, Blumen nicken, Räucherrauch steigt,
//                Vögel fliegen (ohne Regen), Segelboot fährt fern; mit Regen: Regen fällt, Tropfen-Ringe auf dem Stein.
// Zusatz für aceleben01 (I06), nur teil 'grab'. Ohne diese Optionen bleibt das Bild wie bisher:
//   opt.ace: true      Aces Hut (D8) sitzt oben auf dem Stein, sein Dolch hängt daran, zwei rote Sake-Schalen stehen im Gras davor.
//   opt.schalen: 0…3   wie viele Schalen von Anfang an stehen (Standard 2).   opt.schale3: Sekunde, ab der die dritte Schale steht (Sabo stellt sie ab).
//   opt.massstab: Maßstab der Figuren im Bild (Standard 0.46; der Hut ist dann so groß wie auf Aces Kopf).   opt.staub: 0…1 Staub auf dem Hut.
//   opt.hut / opt.dolch: false = weglassen.   Dinge liegen auf Ebene 28 (über dem Grab, unter den Figuren).
//   Neue Anker (nur mit opt.ace): hut, dolch, schale_1, schale_2, schale_3 (Standpunkte der Schalen, Unterkante Mitte), schalen (Mitte der drei).
//   Immer neu: stein_oben [300, 1026].   mehr.setzeSchale3(true | false | null): dritte Schale von Hand ein- und ausschalten (null = wieder nach opt.schale3).
import { Ort, himmel, wolkenZug, voegel, huegel, grasKante, bueschel, baum, rauch, treiben, regen, blume, stein, berge, hausJP, gluehwuermchen, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { grabBeigaben } from './ace_zusatz.js';

export function baue(b, opt = {}) { return opt.teil === 'grab' ? grab(b, opt) : treppe(b, opt); }

function treppe(b, opt) {
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 300 });
  const X0 = ort.x0 - 100, X1 = ort.x1 + 100, rz = zufall(3);
  const N = 14, YU = 330, YO = 1430, W0 = 640, W1 = 175, e = (i) => 1 - (1 - i / N) ** 1.55;
  const sy = (i) => YU + (YO - YU) * e(i), sw = (i) => W0 + (W1 - W0) * e(i);
  const s = ort.schicht(20, 1), m = s.maler({ kontur: 4 });
  // Raum oben (heller Durchgang) und Decke
  m.flach(R(X0, ort.y0 - 100, X1, ort.y1 + 100), 0x3a2a22);
  m.rechteck(540 - W1 - 30, YO, 2 * W1 + 60, 560, 0xfff0c2, { kontur: 0 });
  m.flach(R(540 - W1 - 30, YO + 330, 540 + W1 + 30, YO + 560), 0xf6dc9c); m.flach(R(540 - W1 - 30, YO + 300, 540 + W1 + 30, YO + 332), 0xf6dc9c, { art: 4.4 });
  m.rechteck(540 - W1 - 30, YO + 470, 2 * W1 + 60, 46, 0x6a4a34, { kontur: 3 });                       // Balken oben im Durchgang
  for (const sx of [-1, 1]) m.rechteck(540 + sx * (W1 + 30) - (sx > 0 ? 0 : 44), YO, 44, 540, 0x7a5a40, { kontur: 3.5, schatten: 6, gleich: true });
  m.rechteck(540 - W1 - 62, YO + 516, 2 * W1 + 124, 40, 0x7a5a40, { kontur: 3.5, schatten: 5, gleich: true });   // Türsturz
  // Seitenwände (Bretter laufen nach oben zusammen)
  for (const sx of [-1, 1]) {
    const f = sx < 0 ? 0x5a4030 : 0x46302a;
    m.teil([[540 + sx * 1300, ort.y0 - 100], [540 + sx * W0, YU], [540 + sx * W1, YO], [540 + sx * W1, ort.y1 + 100], [540 + sx * 1300, ort.y1 + 100]], f, { kontur: 4 });
    for (let k = 0; k < 9; k++) m.linie([[540 + sx * 1300, -200 + k * 330], [540 + sx * (W1 + (k === 0 ? 30 : 0)), YO + 60 + k * 105]], [5, 2], dunkler(f, 0.4));
    if (sx > 0) m.flach([[540 + W0, YU], [540 + 1300, ort.y0 - 100], [540 + 1300, ort.y1], [540 + W1, ort.y1], [540 + W1, YO]], 0x2a1c18, { art: 2 });
    // Handlauf mit Stützen
    const hl = []; for (let i = 0; i <= N; i++) hl.push([540 + sx * (sw(i) + 34 * (1 - e(i)) + 8), sy(i) + 250 * (1 - e(i) * 0.72)]);
    // Wange (schräges Seitenbrett der Treppe) mit Kante
    const wg = []; for (let i = 0; i <= N; i++) wg.push([540 + sx * (sw(i) + 22 * (1 - e(i) * 0.75)), sy(i) + 26 * (1 - e(i) * 0.7)]);
    m.linie(wg, [84, 22], 0x1a1210); m.linie(wg, [72, 16], sx < 0 ? 0x7a563c : 0x5e4030); m.linie(wg.map(([x, y]) => [x, y + 22]), [5, 1.5], sx < 0 ? 0xa87a52 : 0x7a563c);
    // Geländerstäbe an jeder Stufe (gedrechselt: dünn, in der Mitte ein Wulst)
    for (let i = 0; i <= N; i++) {
      const k = 1 - e(i) * 0.7, a = [540 + sx * (sw(i) + 20 * (1 - e(i)) + 6), sy(i) + 20 * k], c = hl[i], mi = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
      m.linie([a, c], 15 * k, 0x1a1210); m.linie([a, c], 8 * k, 0x8a6444);
      m.kreis(mi[0], mi[1], 9 * k, 0x9a7450, { ry: 15 * k, kontur: 3 * k, n: 10 });
    }
    m.linie(hl, [34, 12], 0x1a1210); m.linie(hl, [24, 6], 0x9a7450); m.linie(hl.map(([x, y]) => [x, y + 4]), [6, 2], 0xc49a6a);
    // Antrittspfosten unten mit Kappe und Kugel
    { const px = hl[0][0] + sx * 4, py = sy(0) - 40, ph = hl[0][1] - py + 50;
      m.rechteck(px - 34, py, 68, ph, 0x8a6444, { kontur: 4.5, schatten: 9, gleich: true });
      m.linien([[[px - 12, py + 30], [px - 11, py + ph - 30]], [[px + 12, py + 60], [px + 11, py + ph - 20]]], 2.5, 0x6a4a34);
      m.rechteck(px - 44, py + ph, 88, 22, 0x9a7450, { kontur: 4 }); m.rechteck(px - 42, py - 4, 84, 26, 0x7a563c, { kontur: 4 });
      m.kreis(px, py + ph + 52, 32, 0x9a7450, { kontur: 4, n: 20, schatten: 6, schraffur: false }); }
    // Wandbretter: Brettstöße und Nägel
    for (let k = 0; k < 8; k++) for (let q = 0; q < 5; q++) {
      const u = (q + ((k * 0.37) % 1)) / 5, xa = 540 + sx * 1300, ya = -200 + k * 330, xb = 540 + sx * W1, yb = YO + 60 + k * 105;
      const x = xa + (xb - xa) * u, y = ya + (yb - ya) * u, dy = (330 + (105 - 330) * u) * 0.92;
      m.linie([[x, y], [x + sx * 6 * (1 - u), y + dy]], 2.5 * (1 - u * 0.6), dunkler(f, 0.4));
      for (const v of [0.2, 0.8]) m.flach(ellipse(x - sx * 14 * (1 - u * 0.6), y + dy * v, 3.5 * (1 - u * 0.5), 3.5 * (1 - u * 0.5), 0, 6), dunkler(f, 0.55));
    }
  }
  // Boden unten
  m.rechteck(X0, ort.y0 - 100, X1 - X0, YU - ort.y0 + 100, 0x7a5a40, { kontur: 0 });
  for (let i = 0; i < 9; i++) { const y = YU - 30 - i * i * 9 - i * 22; m.linie([[X0, y], [X1, y]], 3 + i * 0.5, 0x4a3426); }
  for (let i = -12; i <= 12; i++) m.linie([[540 + i * 130, YU - 10], [540 + i * 300, ort.y0 - 100]], [2, 5], 0x5a4030);
  // Stufen (von unten nach oben; jede: Setzstufe + helle Trittkante)
  for (let i = 0; i < N; i++) {
    const ya = sy(i), yb = sy(i + 1), wa = sw(i), wb = sw(i + 1), u = i / (N - 1);
    const f = mische(0x6e4c36, 0xdcae74, u ** 1.3);
    m.teil([[540 - wa, ya], [540 + wa, ya], [540 + wb, yb], [540 - wb, yb]], f, { kontur: 3.5 * (1 - u * 0.5) });
    m.flach([[540 - wb, yb], [540 + wb, yb], [540 + wb - 2, yb - (yb - ya) * 0.3], [540 - wb + 2, yb - (yb - ya) * 0.3]], dunkler(f, 0.35));
    m.flach([[540 + wb * 0.1, yb], [540 + wb, yb], [540 + wa, ya], [540 + wa * 0.4, ya]], dunkler(f, 0.45), { art: 2 });
    for (let k = 0; k < 4; k++) { const x = 540 + (rz() - 0.5) * wa * 1.5, y = ya + (yb - ya) * (0.2 + rz() * 0.3); m.linie([[x, y], [x + wa * 0.25, y + 1]], 2, dunkler(f, 0.3)); }
    const kh = Math.max(5, (yb - ya) * 0.12);
    m.rechteck(540 - wb - kh, yb - kh * 0.4, 2 * wb + 2 * kh, kh * 1.5, mische(f, 0xffe6b0, 0.45), { kontur: 3 * (1 - u * 0.5) });
    m.linie([[540 - wb - kh + 6, yb + kh * 0.75], [540 + wb * 0.3, yb + kh * 0.75]], Math.max(1.5, kh * 0.18), mische(f, 0xfff6d8, 0.75));   // Lichtkante vorn auf der Trittstufe
    m.flach([[540 - wb, yb - kh * 0.4], [540 + wb, yb - kh * 0.4], [540 + wb, yb - kh * 0.4 - (yb - ya) * 0.12], [540 - wb, yb - kh * 0.4 - (yb - ya) * 0.12]], 0x1a1210, { alpha: 0.28 });   // Schlagschatten der Stufenkante
  }
  // Lichtkegel von oben (zwei Stufen, atmet)
  const ml = s.maler({ kontur: 0 });
  ml.wiege((x, y) => (y < YO - 50 ? [70 * (YO - y) / 1500, 0, x > 540 ? 0.8 : 0, 0.9] : null));
  ml.flach([[540 - W1 + 10, YO + 30], [540 + W1 - 10, YO + 30], [540 + 700, ort.y0 - 100], [540 - 520, ort.y0 - 100]], 0xfff0c2, { alpha: 0.1 });
  ml.flach([[540 - W1 + 60, YO + 30], [540 + W1 - 60, YO + 30], [540 + 420, ort.y0 - 100], [540 - 260, ort.y0 - 100]], 0xfff0c2, { alpha: 0.1 });
  // Tuch am Durchgang weht
  const mt = s.maler({ kontur: 3 });
  mt.wiege((x, y) => { const k = (YO + 470 - y) / 200; return k > 0 ? [10 * k, 2 * k, x * 0.03, 1.6] : null; });
  for (let i = 0; i < 3; i++) { const xa = 540 - W1 + 6 + i * ((2 * W1 - 12) / 3), w = (2 * W1 - 12) / 3 - 6, pts = []; for (let k = 0; k <= 4; k++) pts.push([xa, YO + 470 - k * 42]); for (let k = 4; k >= 0; k--) pts.push([xa + w, YO + 470 - k * 42]); mt.teil(pts, 0x8a4a48, {}); mt.linie([[xa + w / 2, YO + 450], [xa + w / 2, YO + 330]], 4, 0xa86460); }
  // Hängelampe pendelt
  const kn = s.knoten(); kn.position.set(540 - 250, 2060, 0);
  const mh = s.maler({ kontur: 3.5, eltern: kn });
  mh.linie([[0, 0], [0, -300]], 3, 0x1a1210);
  const mhs = s.maler({ kontur: 0, eltern: kn }); mhs.flach(ellipse(0, 0, 120, 120, 0, 30), 0xffdc78, { alpha: 0.12 }); mhs.flach(ellipse(0, 0, 78, 78, 0, 26), 0xffdc78, { alpha: 0.18 }); mhs.mesh.position.set(0, -370, 0);
  mh.rechteck(-34, -312, 68, 14, 0x2a201c, {}); mh.teil([[-30, -312], [30, -312], [38, -420], [-38, -420]], 0xffe9a6, { glatt: 1 }); mh.rechteck(-34, -432, 68, 14, 0x2a201c, {});
  for (const x of [-14, 14]) mh.linie([[x, -314], [x * 1.25, -420]], 2.5, 0x8a6a3a);
  // Staub und Motte
  const st = [];
  for (let i = 0; i < 22; i++) { const md = s.maler({ kontur: 0 }); md.flach(ellipse(0, 0, 5, 5, 0, 8), 0xfff6d8, { alpha: 0.85 }); st.push({ mesh: md.mesh, u: rz(), v: rz(), ph: rz() * 6.28, g: 0.5 + rz() * 1.1 }); }
  const mm = s.maler({ kontur: 2 }); mm.teil([[0, 0], [-16, 12], [-13, -6]], 0xe8dcc0); const mm2 = s.maler({ kontur: 2 }); mm2.teil([[0, 0], [16, 12], [13, -6]], 0xe8dcc0);
  ort.jeBild((t) => {
    kn.rotation.z = Math.sin(t * 1.25) * 0.11; { const p = 1 + 0.12 * Math.sin(t * 6.7) * Math.sin(t * 2.1); mhs.mesh.scale.set(p, p, 1); }
    for (const q of st) {
      const v = (q.v + t * 0.03 * q.g) % 1, y = YO + 200 - v * 1700, br = 150 + (YO - y) * 0.3;
      q.mesh.position.set(540 + (q.u - 0.5) * 2 * br + (YO - y) * 0.06 + Math.sin(t * 0.8 + q.ph) * 30, y + Math.sin(t * 1.2 + q.ph) * 16, 0);
      const g = q.g * (0.75 + 0.25 * Math.sin(t * 2.4 + q.ph)); q.mesh.scale.set(g, g, 1);
    }
    const mx = 290 + Math.sin(t * 2.1) * 90 + Math.sin(t * 5.3) * 14, my = 1690 + Math.sin(t * 2.9 + 1) * 60, fl = Math.sin(t * 34);
    mm.mesh.position.set(mx, my, 0); mm2.mesh.position.set(mx, my, 0); mm.mesh.scale.x = 0.35 + 0.65 * Math.abs(fl); mm2.mesh.scale.x = 0.35 + 0.65 * Math.abs(fl);
  });
  return ort.fertig({ mitte: [540, 300], treppe_unten: [540, YU], treppe_oben: [540, YO], lampe: [290, 1690] });
}

function grab(b, opt) {
  const nass = !!opt.regen;
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 400, ton: nass ? [0x5c6c84, 0.3] : null });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, DU = nass ? 0xa4b0c0 : 0xd2e4ee, rz = zufall(13);
  const s0 = ort.schicht(0, 0.08), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 200, X1 + 200, 800, 2600, nass ? [0xb8c2cc, 0xa4b0bf, 0x909eb2, 0x7e8ca4, 0x6c7a96] : [0xf6ecd4, 0xdcecec, 0xc0e0ee, 0xa6d2ec, 0x90c4e6]);
  wolkenZug(ort, ort.schicht(3, 0.14), [{ x: -200, y: 1500, b: 520, h: 130, v: 16, seed: 2 }, { x: 560, y: 1290, b: 420, h: 100, v: 12, seed: 5 }, { x: 1200, y: 1640, b: 480, h: 120, v: 20, seed: 7 }, { x: 100, y: 1180, b: 300, h: 70, v: 24, seed: 9 }, { x: 900, y: 1960, b: 560, h: 140, v: 14, seed: 4 }],
    { farbe: nass ? 0xc8ced8 : 0xffffff, schattenFarbe: nass ? 0x7c88a0 : undefined, kontur: 2.5 });
  if (!nass) voegel(ort, ort.schicht(6, 0.22), { n: 4, y0: 1150, y1: 1500, groesse: 15, v: 60, kontur: 1.8, seed: 3 });
  // Ferne: Meer, Inseln, Dorf unten
  const s2 = ort.schicht(10, 0.3), m2 = s2.maler({ kontur: 2.5, dunst: [DU, 0.45] });
  m2.rechteck(X0, 700, X1 - X0, 330, 0x5fa8d2, {});
  m2.wiege((x) => [14, 0, x * 0.03, 1.6]);
  for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = 840 + rz() * 180, w = 20 + rz() * 60; m2.linie([[x, y], [x + w, y]], 3, 0xffffff); }
  m2.wiege(null);
  berge(m2, -700, 160, 1028, 260, 0x7d9cae, { seed: 4, n: 2, tief: 2 }); berge(m2, 1050, 1700, 1028, 220, 0x84a2a6, { seed: 8, n: 2, tief: 2 });
  const boot = s2.maler({ kontur: 2, dunst: [DU, 0.4] });
  boot.teil([[-26, 0], [26, 0], [20, -12], [-20, -12]], 0x8a5f40); boot.linie([[0, 0], [0, 46]], 3, 0x3a2e28); boot.teil([[3, 6], [3, 44], [26, 8]], 0xfdfaf0);
  ort.jeBild((t) => { boot.mesh.position.set(250 + ((t * 9) % 600), 962 + Math.sin(t * 1.4) * 2.5, 0); boot.mesh.rotation.z = Math.sin(t * 1.4) * 0.05; });
  const m2b = s2.maler({ kontur: 2.5, dunst: [DU, 0.25] });
  huegel(m2b, (x) => 760 + 70 * Math.sin(x * 0.004 + 1), X0, X1, opt.ace ? -900 : 300, 0x8fbc8a);   // mit opt.ace tiefer gefüllt: beim nahen Blick auf Hut und Dolch (Zoom 2) bleibt unten kein Himmelsstreifen
  for (const [x, y, w] of [[120, 770, 90], [250, 742, 80], [700, 700, 86], [840, 716, 90]]) hausJP(m2b, x, y, w, w * 0.55, { kontur: 2, tuer: 0.3, fenster: [-0.5] });
  rauch(ort, s2, 250, 742 + 80, { groesse: 0.35, hoehe: 150, drift: 60, dauer: 8, n: 5, kontur: 1.6, dunst: [DU, 0.25] });
  // Hügelkuppe mit Baum
  const s3 = ort.schicht(26, 1); let m3 = s3.maler({ kontur: 4 });
  const gf = (x) => 470 + 70 * Math.cos((x - 600) / 620) - 60;
  huegel(m3, gf, X0, X1, -500, nass ? 0x86b87a : 0x94c880, { kontur: 4 });
  grasKante(m3, gf, X0, X1, 0x86be74, { h: 34, schritt: 15, tief: 12, kontur: 2.2, amp: 12 });
  const BX = 930, BY = gf(930) - 20;
  baum(m3, BX, BY, 1500, nass ? 0x6aa26c : 0x76b672, { seed: 5, kontur: 4.5, dick: 0.06, kroneB: 0.36, n: 10, amp: 16, stamm: 0x7a5a42 });
  for (let i = 0; i < 9; i++) { const y = 380 - i * 70, pl = []; for (let x = X0; x <= X1; x += 90) pl.push([x, y - ((x - 600) / 620) ** 2 * 26 + rz() * 6]); m3.linie(pl, 3, 0x7ab06c, { art: i % 2 ? 2 : 0 }); }
  // Grab
  const GX = 300, GY = 438, ST = 0xb8b4aa, GM = 1.5;
  const kG = s3.knoten(); kG.scale.set(GM, GM, 1); kG.position.set(GX * (1 - GM), GY * (1 - GM), 0);   // Grabstein in echter Größe (knapp mannshoch mit Sockel)
  const m3Alt = m3; m3 = s3.maler({ kontur: 2.8, eltern: kG });
  m3.flach(ellipse(GX + 30, GY - 6, 190, 22, 0, 26), 0x6f9c62); m3.flach(ellipse(GX + 30, GY - 6, 215, 27, 0, 26), 0x6f9c62, { art: 2 });
  m3.rechteck(GX - 130, GY, 260, 40, dunkler(ST, 0.1), { schatten: 6, gleich: true });
  m3.rechteck(GX - 96, GY + 40, 192, 44, ST, { schatten: 6, gleich: true });
  m3.teil([[GX - 52, GY + 84], [GX + 52, GY + 84], [GX + 52, GY + 370], [GX + 36, GY + 392], [GX - 36, GY + 392], [GX - 52, GY + 370]], heller(ST, 0.12), { schatten: 8, gleich: true });
  for (let g = 0; g < 4; g++) { const y = GY + 340 - g * 62; m3.linien([[[GX - 20, y], [GX + 20, y + 3]], [[GX, y + 16], [GX - 2, y - 26]], [[GX - 18, y - 10], [GX - 4, y - 2], [GX + 18, y - 12]]].filter((_, i) => (i + g) % 4 !== 3), 5, 0x6a665e); }
  m3.rechteck(GX - 26, GY + 84, 52, 18, 0x8a8880, { kontur: 3 });                                         // Wasserschale
  for (const sx of [-1, 1]) { m3.teil([[GX + sx * 82 - 13, GY + 84], [GX + sx * 82 + 13, GY + 84], [GX + sx * 82 + 10, GY + 128], [GX + sx * 82 - 10, GY + 128]], 0x8a8880, { kontur: 3 }); for (const [dx, f] of [[-9, 0xfff2f0], [0, 0xf6d860], [9, 0xf2a0b0]]) blume(m3, GX + sx * 82 + dx, GY + 124, 50 + Math.abs(dx) * 1.2, f, { kontur: 2 }); }
  m3.teil([[GX - 16, GY + 40], [GX + 16, GY + 40], [GX + 12, GY + 56], [GX - 12, GY + 56]], 0x7f8f9a, { kontur: 2.5 }); for (const dx of [-5, 0, 5]) m3.linie([[GX + dx, GY + 56], [GX + dx * 1.4, GY + 84]], 2, 0x7a5a42);
  m3 = m3Alt;
  rauch(ort, s3, GX, GY + 96 * GM, { groesse: 0.36, hoehe: 340, drift: 60, dauer: 7, n: 7, kontur: 1.8, farbe: 0xf2efe6 });
  for (const [x, y, g] of [[80, 380, 1.1], [opt.ace ? 880 : 520, 300, 1.2], [700, 420, 1], [-200, 330, 1.3], [1250, 360, 1.3], [1100, 250, 1.2], [420, 150, 1.4], [760, 120, 1.4]]) bueschel(m3, x, y, 46 * g, 0x74b068, { kontur: 2.6 });
  for (const [x, y, f] of [[140, 300, 0xfff2f0], [600, 380, 0xf6d860], [760, 300, 0xfff2f0], [-80, 400, 0xf2a0b0], [1180, 420, 0xfff2f0], [60, 180, 0xf6d860]]) blume(m3, x, y, 42, f);
  stein(m3, 660, 430, 70, 34, 0xb0aca2); stein(m3, 120, 420, 46, 22, 0xa8a49a);
  // vorn
  const s5 = ort.schicht(84, 1.12), m5 = s5.maler({ kontur: 4.5 });
  grasKante(m5, (x) => 30 + 30 * Math.sin(x * 0.008) + (Math.abs(x - 540) < 320 ? -100 : 0), X0 - 200, X1 + 200, 0x62a052, { h: 130, schritt: 32, tief: 600, amp: 28, kontur: 4 });
  treiben(ort, s5, { n: 10, bereich: [ort.x0, 250, ort.x1, 1700], farben: [0x86b86a, 0xa9c86a, 0xd8c060], groesse: 24, v: nass ? 150 : 80, fall: nass ? 120 : 60, seed: 5 });
  if (nass) {
    regen(ort, ort.schicht(88, 1), { dichte: 1.3, v: 1700 });
    const tr = [];
    for (let i = 0; i < 12; i++) { const mr = s3.maler({ kontur: 0 }); mr.linie(ellipse(0, 0, 20, 6, 0, 14).concat([[20, 0]]), 2.5, 0xeef4fa); tr.push({ mesh: mr.mesh, x: X0 + 200 + rz() * (X1 - X0 - 400), y: 60 + rz() * 380, ph: rz() }); }
    ort.jeBild((t) => { for (const q of tr) { const u = (t * 1.3 + q.ph) % 1, g = 0.15 + u * 1.2 * (1 - u * 0.35); q.mesh.position.set(q.x, q.y, 0); q.mesh.scale.set(u > 0.92 ? 0.001 : g, u > 0.92 ? 0.001 : g, 1); } });
  }
  const anker = { mitte: [540, 400], grab: [GX, GY], vor_grab: [600, 400], baum: [BX, BY], stein_oben: [GX, GY + 392 * GM] }, mehr = {};
  if (opt.ace) {                                                                                            // aceleben01, I06: Hut, Dolch und Schalen am Grab
    const bg = grabBeigaben(ort, b, s3, { x: GX, oben: GY + 392 * GM, fuss: GY, massstab: opt.massstab ?? 0.46, schalen: opt.schalen ?? 2, schale3: opt.schale3 ?? null, hut: opt.hut, dolch: opt.dolch, staub: opt.staub });
    Object.assign(anker, bg.anker); mehr.setzeSchale3 = bg.setzeSchale3;
  }
  return ort.fertig(anker, mehr);
}
