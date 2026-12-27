// muellberg_schuppen.js – Der Schuppen am Müllberg (Gray Terminal) für ruffyleben01, Szene C04 (Ruffy hängt am Seil, Ace + Sabo brechen die Wand).
// Innenansicht von vorn: Rückwand aus schiefen Brettern mit Ritzen (Abendlicht fällt in Strahlen auf den Boden), Giebeldach, Querbalken mit Seil, pendelnde Öllampe,
// links/rechts Müllhaufen (Reifen, Fässer, Fernseher, Stuhl, Fahrradrad, Flaschen), Lehmboden mit Müll, Pfütze. Palette: Rostbraun, Graugrün, schmutziges Gelb, Lichtgold.
// opt.teil: 'innen' (Standard) | 'schatten' (Nahe Schattenwand: helle Bretterwand mit Lampenlicht, Schatten einer ausholenden Faust + des hängenden Jungen)
// Zusatz für aceleben01 (B05), nur teil 'schatten':  opt.schatten: 'faust' (Standard = wie bisher: ausholende Faust und hängender Junge) |
//   'ruhig' (drei große, ruhige Schatten von Männern an der Wand, sie wiegen nur leicht; kein Schlag, kein Kind; opt.schattenX: Mitte, 555; opt.schattenGroesse: 0.64; opt.schattenAbstand: 300) | 'leer' (nur die helle Wand, für eigene Schatten der Szene).
// opt.bruch: Sekunde (Szenenzeit), in der die drei mittleren Bretter nach vorn auf den Boden kippen und Staub aufstiebt (ohne opt.bruch bleibt die Wand heil).
// Anker: seil_ende [560,1130] (Hand-/Fesselpunkt am Seil), balken [560,1400], wand [640,900] (Mitte der Bruchstelle), lampe, boden, tuer, schattenwand [540,980], ratte, haufen_l, haufen_r
// Bewegung: Staub im Licht schwebt, Ratte huscht von Haufen zu Haufen, Lampe pendelt und flackert, Seil schwingt, Bretter knarren (wackeln), Müllrauch + Krähen draußen durch die Ritzen,
//   Lichtstrahlen wandern, Papierfetzen wehen über den Boden, Fliegen kreisen um den Müll.
import { Ort, klumpen, himmel, voegel, rauch, wolkenZug, fass, kiste, stein, schrift, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { mod, sm, rot, planken } from './o1_teile.js';
import { schattenLeute } from './ace_zusatz.js';

const ROST = 0x8a5a3c, GRAU = 0x7c8a74, GELB = 0xcdb866, BRAUN = 0x6e4a32, LICHT = 0xffd890;
const SKY = [0xffe0a8, 0xfbbd88, 0xea9a84, 0xbb88a2, 0x8a76a6];

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'innen';
  const ort = new Ort(b, { breite: 3000, hoehe: 2800, boden: 400 });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, WY = 520, rz = zufall(61), SW = 1750;
  const gable = (x) => SW + 520 * Math.max(0, 1 - Math.abs(x - 540) / 1700);

  // ---------------------------------------------------------------- draußen (hinter der Wand, nur durch die Ritzen zu sehen)
  const s0 = ort.schicht(0, 0.35), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, -1700, 3800, SKY);
  m0.flach(ellipse(1500, 1250, 170, 170, 0, 36), 0xfff0c0, { alpha: 0.5 }); m0.flach(ellipse(1500, 1250, 100, 100, 0, 36), 0xfffae0);   // tiefe Sonne
  const mh = s0.maler({ kontur: 3, dunst: [0xe8b090, 0.35] });
  const grat = []; for (let x = X0 - 100; x <= X1 + 100; x += 60) grat.push([x, 560 + 190 * Math.abs(Math.sin(x * 0.0042 + 1)) + 90 * Math.sin(x * 0.019) ** 2 + rz() * 25]);
  mh.teil([[X0 - 100, 300], ...grat, [X1 + 100, 300]], 0x6a5058, { kontur: 3, schatten: 10, schraffur: false });
  for (let i = 0; i < 36; i++) { const x = X0 + rz() * (X1 - X0), y = 560 + rz() * 150, w = 30 + rz() * 70; mh.linie([[x, y], [x + w, y + (rz() - 0.5) * 20]], 3, i % 2 ? 0x84646a : 0x4a3a44); }
  for (const x of [200, 900, 1700]) { mh.rechteck(x, 640, 36, 330, 0x4a3a44, { kontur: 2.5 }); }      // Schornsteine/Rohre
  rauch(ort, s0, 218, 960, { n: 5, hoehe: 520, drift: 110, groesse: 1.4, farbe: 0x8a7478, dauer: 9, weich: true });
  rauch(ort, s0, 918, 970, { n: 5, hoehe: 480, drift: 90, groesse: 1.2, farbe: 0x7a666c, dauer: 8, weich: true });
  rauch(ort, s0, 1718, 960, { n: 5, hoehe: 520, drift: 130, groesse: 1.4, farbe: 0x8a7478, dauer: 10, weich: true });
  voegel(ort, s0, { n: 7, y0: 900, y1: 1500, groesse: 26, v: 55, farbe: 0x2a2228, spitze: 0x2a2228, schnabel: 0x2a2228, kontur: 1.6, seed: 4 });
  wolkenZug(ort, s0, [{ x: 0, y: 1700, b: 460, h: 100, v: 10, seed: 2, farbe: 0xf6c0a0 }, { x: 1300, y: 1500, b: 420, h: 90, v: 13, seed: 6, farbe: 0xf0b0a0 }], { kontur: 2.5, schattenFarbe: 0xc08a92 });

  // ---------------------------------------------------------------- Rückwand (Bretter mit Ritzen, Giebel)
  const s1 = ort.schicht(10, 0.9), m1 = s1.maler({ kontur: 2.5 }), wand = [];          // wand: Bretter mit Ritzen
  const luecken = [];                                                                      // für die Lichtstrahlen: [x, y, breite]
  const bruchX = [588, 672, 756];                                                          // drei Bretter, die brechen
  const brett = (m, x, w, top, farbe, id) => {
    const f = [ROST, GRAU, GELB, BRAUN, mische(ROST, GRAU, 0.5)][Math.floor(rz() * 5)];
    const c = farbe ?? mische(f, 0x2a2018, 0.12 + 0.18 * rz());
    const kw = [[x, WY], [x + w, WY], [x + w + (rz() - 0.5) * 4, top], [x + (rz() - 0.5) * 4, top - 12 * rz()]];
    m.teil(kw, c, { kontur: 2.6, schatten: w * 0.18, schraffur: false });
    for (let j = 0; j < 3; j++) { const y = WY + 80 + rz() * (top - WY - 160); m.linie([[x + 6, y], [x + w - 8, y + (rz() - 0.5) * 14]], 2, dunkler(c, 0.35)); }
    if (rz() > 0.5) m.kreis(x + w / 2, WY + 150 + rz() * (top - WY - 300), 6 + rz() * 5, dunkler(c, 0.5), { kontur: 1.5, n: 8 });    // Astloch (dunkel)
    for (const y of [WY + 90, top - 120]) m.kreis(x + w / 2, y, 3.6, 0x2a2628, { kontur: 0, n: 6 });                                     // Nägel
    return kw;
  };
  m1.wiege((xx) => [2.4, 0, xx * 0.05, 1.7]);
  let x = X0, id = 0;
  while (x < X1) {
    const w = 64 + rz() * 40, gap = 9 + rz() * 8, top = Math.min(gable(x + w / 2) + 6, 2300) - 6;
    const bruch = opt.bruch != null && bruchX.some((bx) => Math.abs(x - bx) < 44);
    if (rz() < 0.04 && !bruch) { luecken.push([x + w * 0.1, 1050 + rz() * 400, w * 0.9]); x += w * 1.5; continue; }   // fehlendes Brett (breite Öffnung)
    if (bruch) { wand.push({ x, w, top }); } else brett(m1, x, w, top, null, id);
    luecken.push([x + w, 700 + rz() * 900, gap]);
    x += w + gap; id++;
  }
  m1.wiege(null);
  // Querlatten + Streben (halten die Bretter), Fußleiste
  m1.rechteck(X0, WY + 150, X1 - X0, 44, mische(BRAUN, ROST, 0.4), { kontur: 3.5, schatten: 6, schraffur: false });
  m1.rechteck(X0, 1180, X1 - X0, 44, mische(BRAUN, ROST, 0.4), { kontur: 3.5, schatten: 6, schraffur: false });
  m1.teil([[1040, WY + 194], [1100, WY + 194], [1560, 1180], [1500, 1180]], BRAUN, { kontur: 3.5, schatten: 5, schraffur: false });
  m1.teil([[-20, WY + 194], [40, WY + 194], [-380, 1180], [-440, 1180]], BRAUN, { kontur: 3.5, schatten: 5, schraffur: false });
  // Bruchbretter als eigene Knoten (kippen nach vorn auf den Boden)
  const Tb = opt.bruch ?? 1e9, brk = [];
  for (const [i, bw] of wand.entries()) {
    const k = s1.knoten(); k.position.set(bw.x + bw.w / 2, WY, 0);
    const mb = s1.maler({ eltern: k, kontur: 2.6 });
    const c = [ROST, GRAU, mische(ROST, GRAU, 0.5)][i % 3], hh = bw.top - WY;
    mb.teil([[-bw.w / 2, 0], [bw.w / 2, 0], [bw.w / 2, hh], [-bw.w / 2, hh - 10]], mische(c, 0x2a2018, 0.2), { kontur: 2.6, schatten: 8, schraffur: false });
    mb.linie([[-bw.w / 2 + 6, hh * 0.4], [bw.w / 2 - 8, hh * 0.4 + 6]], 2, dunkler(c, 0.4)); mb.kreis(0, hh - 90, 3.6, 0x2a2628, { kontur: 0, n: 6 });
    // splitterndes Ende oben
    mb.teil([[-bw.w / 2, hh - 10], [-bw.w / 6, hh - 60], [bw.w / 6, hh - 20], [bw.w / 2, hh]], mische(c, 0xe8d8a8, 0.25), { kontur: 2.2 });
    brk.push({ k, bw, hh, ph: i * 0.09 });
  }
  // Giebel-Dachbalken (Sparren), First, Firstpfette
  const sd = ort.schicht(12, 0.88), md = sd.maler({ kontur: 3.5 });
  for (const sg of [-1, 1]) {
    const up = []; for (let u = 0; u <= 1.0001; u += 0.1) up.push([540 + sg * 1700 * u, SW + 520 * (1 - u)]);
    md.teil([...up, ...up.map(([a, c]) => [a, c + 420]).reverse()], 0x4a3c34, { kontur: 3, schatten: 10, schraffur: false });            // Dachblech von innen
    for (let i = 1; i < 30; i++) { const u = i / 30; md.linie([[540 + sg * 1700 * u, SW + 520 * (1 - u) + 6], [540 + sg * 1700 * u, SW + 520 * (1 - u) + 414]], 4, i % 2 ? 0x5e4c42 : 0x3a2e28); }
    for (let i = 0; i < 9; i++) { const u = 0.08 + i * 0.11, hx = 540 + sg * 1700 * u + 14, hy = SW + 520 * (1 - u) + 120 + (i % 3) * 90; md.flach(ellipse(hx, hy, 15, 11, 0, 8), 0xfbbd88); md.linie([[hx - 14, hy - 12], [hx + 14, hy + 12]], 2, 0x15121a); }   // Rostlöcher mit Himmel
    const pts = []; for (let u = 0; u <= 1; u += 0.1) pts.push([540 + sg * 1700 * u, SW + 520 * (1 - u)]);
    md.linie(pts, 34, 0x15121a); md.linie(pts, 24, mische(BRAUN, ROST, 0.3));
    for (let i = 1; i <= 7; i++) { const u = i / 8, y0 = SW + 520 * (1 - u) - 6; md.linie([[540 + sg * 1700 * u, y0], [540 + sg * 1700 * u * 0.96, y0 - 150 * (1 - u * 0.4)]], 14, mische(BRAUN, 0x2a2018, 0.3)); }
  }
  md.rechteck(-1000, 1460, 3080, 24, 0x15121a, { kontur: 0 });
  // Querbalken (dick) mit Seilhaken + Kopfband
  const BY = 1400, bx0 = -900, bx1 = 1980;
  md.rechteck(bx0, BY, bx1 - bx0, 70, mische(BRAUN, ROST, 0.35), { kontur: 4, schatten: 12, schraffur: 36 });
  for (let i = 0; i < 18; i++) { const xx = bx0 + 80 + i * 160 + rz() * 40; md.linie([[xx, BY + 14], [xx + 60 + rz() * 60, BY + 14 + rz() * 8]], 2.4, dunkler(BRAUN, 0.45)); }
  for (const xx of [-300, 1500]) { md.teil([[xx - 40, BY], [xx + 40, BY], [xx + 40, BY - 140], [xx - 40, BY - 140]], mische(BRAUN, 0x2a2018, 0.25), { kontur: 3.5, schatten: 8, schraffur: false }); }
  md.rechteck(520, BY - 8, 80, 18, 0x4a4e58, { kontur: 3 });                                      // Eisenband
  md.kreis(560, BY - 6, 14, 0x5b5f68, { kontur: 3.5, n: 14 }); md.kreis(560, BY - 6, 6, 0x15121a, { kontur: 0, n: 10 });    // Ring

  // ---------------------------------------------------------------- Lichtstrahlen (eine Ebene vor der Wand, hinter den Figuren)
  const sl = ort.schicht(25, 0.95), strahlen = [];
  const wahl = luecken.filter((l, i) => i % 3 === 1 && l[0] > -700 && l[0] < 1800).slice(0, 18);
  const lk = sl.knoten(); sl.haengeAn(lk);
  for (const [i, [lx, ly, lw]] of wahl.entries()) {
    const m = sl.maler({ kontur: 0, ohneTon: true }), ww = 16 + lw * 1.4, dx = -(ly - 400) * 0.42 - 60, br = ww * 2.6;
    m.flach([[lx - ww * 0.3, ly], [lx + ww * 0.3, ly], [lx + dx + br, 400], [lx + dx - 0.6 * br, 400]], LICHT, { alpha: 0.13 });
    m.flach([[lx - ww * 0.12, ly], [lx + ww * 0.12, ly], [lx + dx + br * 0.5, 400], [lx + dx - 0.2 * br, 400]], 0xfff0c0, { alpha: 0.09 });
    m.flach(ellipse(lx + dx + br * 0.2, 400, br * 0.8, 20, 0, 24), 0xffe8b0, { alpha: 0.08 }); m.flach(ellipse(lx + dx + br * 0.2, 400, br * 0.45, 12, 0, 24), 0xffe8b0, { alpha: 0.08 });            // heller Fleck auf dem Boden
    strahlen.push({ lx, ly, dx, br, ph: i * 0.9 });
  }
  sl.haengeAn(null);
  ort.jeBild((t) => { lk.position.x = Math.sin(t * 0.15) * 14; });
  // Staubkörner in den Strahlen
  const sst = ort.schicht(26, 0.95);
  for (let i = 0; i < 46; i++) {
    const S = strahlen[i % strahlen.length]; if (!S) break;
    const m = sst.maler({ kontur: 0, ohneTon: true }); m.flach(ellipse(0, 0, 3.4 + rz() * 2, 3.4, 0, 8), 0xfff2cc, { alpha: 0.75 });
    const ph = rz(), v = 0.05 + rz() * 0.05, wx = rz();
    ort.jeBild((t) => {
      const u = mod(ph + t * v, 1), y = S.ly - (S.ly - 380) * u, k = (S.ly - y) / (S.ly - 400);
      const cx = S.lx + (S.dx + S.br * 0.2) * k, hb = (S.br * 0.5 * k + 20);
      m.mesh.position.set(cx + Math.sin(t * 0.8 + wx * 9) * hb * 0.7, y + Math.sin(t * 1.3 + wx * 5) * 14, 0);
      m.mesh.scale.setScalar(0.8 + 0.4 * Math.sin(t * 2 + wx * 7));
    });
  }

  // ---------------------------------------------------------------- Boden (Lehm, Müll, Pfütze)
  const s3 = ort.schicht(9, 1), mb = s3.maler({ kontur: 3.5 });
  mb.rechteck(X0, -2200, X1 - X0, WY + 2200, 0x7a5c40, { kontur: 0 });
  mb.flach(R(X0, WY - 60, X1, WY), 0x4a3426, { art: 2 }); mb.flach(R(X0, WY - 24, X1, WY), 0x4a3426, { alpha: 0.7 });
  mb.linie([[X0, WY], [X1, WY]], 5, 0x15121a);
  for (let i = 0; i < 120; i++) { const xx = X0 + rz() * (X1 - X0), yy = WY - 40 - rz() * 780, sc = 0.5 + (WY - yy) / 900; mb.linie([[xx, yy], [xx + (24 + rz() * 60) * sc, yy + (rz() - 0.5) * 6]], 3 * sc, i % 3 ? 0x866846 : 0x634632); }
  for (const [px, py, pw] of [[1300, 250, 300], [-620, 150, 240]]) {                                                // Pfützen
    mb.flach(ellipse(px, py, pw, 46, 0, 32), 0x5a6a60); mb.teil(ellipse(px, py, pw * 0.92, 38, 0, 32), 0x7a9a96, { kontur: 3 });
    mb.linie([[px - pw * 0.5, py + 8], [px - pw * 0.15, py + 12]], 3, 0xe8f2e8); mb.linie([[px + pw * 0.1, py - 6], [px + pw * 0.5, py - 2]], 3, 0xe8f2e8);
  }
  // Müll auf dem Boden: Dosen, Flaschen, Papier, Gräten, Strohbüschel
  for (let i = 0; i < 34; i++) {
    const xx = X0 + 60 + rz() * (X1 - X0 - 120), yy = 60 + rz() * 400, sc = 0.7 + (WY - yy) / 800, r = rz();
    if (xx > 80 && xx < 1000 && yy > 20 && yy < 340) continue;
    if (r < 0.28) { mb.rechteck(xx, yy, 24 * sc, 34 * sc, [0xb8c0c8, 0xc89a58, 0x8a9a8a][i % 3], { kontur: 2.6, schatten: 3, schraffur: false }); mb.rechteck(xx, yy + 34 * sc, 24 * sc, 5 * sc, 0xe8e8e0, { kontur: 1.6 }); }
    else if (r < 0.5) { mb.teil([[xx, yy], [xx + 22 * sc, yy], [xx + 22 * sc, yy + 40 * sc], [xx + 10 * sc, yy + 56 * sc], [xx + 6 * sc, yy + 40 * sc]], [0x5a8a52, 0x7a5a32][i % 2], { kontur: 2.4 }); mb.linie([[xx + 3 * sc, yy + 8 * sc], [xx + 3 * sc, yy + 34 * sc]], 2, 0xe8f4e0); }
    else if (r < 0.75) mb.teil(ellipse(xx, yy, 34 * sc, 11 * sc, (rz() - 0.5) * 0.6, 10), [0xe8e0c8, 0xd8d0b0][i % 2], { kontur: 2.2 });
    else { for (let j = 0; j < 7; j++) mb.linie([[xx + j * 5, yy], [xx + j * 5 + (rz() - 0.5) * 20, yy + 22 * sc]], 2.4, 0xd0b060); }
  }
  // Fischgräten + Knochen vor dem Podest
  mb.linie([[1100, 190], [1160, 196]], 4, 0xf0ecd8); for (let j = 0; j < 4; j++) mb.linie([[1110 + j * 14, 190], [1114 + j * 14, 208]], 2.4, 0xf0ecd8);

  // ---------------------------------------------------------------- Müllhaufen links + rechts (vor der Wand, hinter den Figuren)
  const s2 = ort.schicht(22, 1), mp = s2.maler({ kontur: 3.5 });
  const haufen = (aus, inn, seed) => {
    const r = zufall(seed), X = (p) => aus + (inn - aus) * p, H = (p) => 1090 - 400 * p ** 1.1;
    const top = []; for (let i = 0; i <= 12; i++) { const p = i / 12; top.push([X(p), H(p) + (r() - 0.5) * 50]); }
    const dir = Math.sign(inn - aus); mp.teil([[aus, 300], ...top, [inn + dir * 190, 350], [inn + dir * 190, 300]], 0x6a5a4a, { kontur: 3.5, schatten: 16, schraffur: false });
    for (let i = 0; i < 24; i++) { const p = r(), yy = 340 + r() * Math.max(60, H(p) - 380), xx = X(p); mp.linie([[xx, yy], [xx + 30 + r() * 80, yy + (r() - 0.5) * 20]], 3, [0x4a3a30, 0x8a7a64, 0x5a6a58][i % 3]); }
    for (const [p, ry, rr] of [[0.25, 380, 100], [0.6, 400, 80], [0.42, 530, 70]]) { const rx = X(p); mp.kreis(rx, ry + rr, rr, 0x2a2a30, { kontur: 3.5, n: 22 }); mp.kreis(rx, ry + rr, rr * 0.55, 0x6a6a72, { kontur: 3, n: 16 }); mp.kreis(rx, ry + rr, rr * 0.22, 0x15121a, { kontur: 0, n: 10 }); }
    fass(mp, X(0.82), 380, 120, 160, { kontur: 3.5, holz: 0x8a5a48 }); kiste(mp, X(0.1), 360, 110, 100, { kontur: 3.5, holz: 0x9a7a52 });
    const tx = X(0.5), ty = 640;                                                                                       // kaputter Fernseher
    mp.rechteck(tx - 62, ty, 124, 96, 0x6a6258, { kontur: 3.5, schatten: 6, schraffur: false }); mp.rechteck(tx - 48, ty + 12, 78, 66, 0x8a9a96, { kontur: 3 });
    mp.linie([[tx - 40, ty + 20], [tx - 10, ty + 62]], 2.4, 0xe0e8e4); mp.linie([[tx - 20, ty + 58], [tx + 14, ty + 30]], 2.4, 0x5a4a50); mp.kreis(tx + 46, ty + 62, 6, 0xb8b0a0, { kontur: 2, n: 8 });
    mp.linie([[tx - 10, ty + 96], [tx - 40, ty + 160]], 3, 0x15121a); mp.linie([[tx + 10, ty + 96], [tx + 60, ty + 150]], 3, 0x15121a);
    const cx = X(0.22), cy = 690;                                                                                      // Stuhl ohne Sitzfläche
    mp.linie([[cx, cy], [cx, cy + 120]], 8, 0x6a4a32); mp.linie([[cx + 70, cy], [cx + 70, cy + 120]], 8, 0x6a4a32); mp.linie([[cx - 4, cy + 120], [cx + 74, cy + 120]], 8, 0x6a4a32); mp.linie([[cx, cy + 56], [cx + 70, cy + 56]], 8, 0x6a4a32);
    const wx = X(0.74), wy = 720;                                                                                      // Fahrradrad
    mp.kreis(wx, wy, 78, 0x15121a, { kontur: 0, n: 24 }); mp.kreis(wx, wy, 70, 0x8a7a64, { kontur: 3, n: 24 }); mp.kreis(wx, wy, 60, 0x6a5a4a, { kontur: 0, n: 24 });
    for (let j = 0; j < 8; j++) { const a = j * Math.PI / 8; mp.linie([[wx - Math.cos(a) * 62, wy - Math.sin(a) * 62], [wx + Math.cos(a) * 62, wy + Math.sin(a) * 62]], 2, 0xb8b0a0); }
    for (let j = 0; j < 4; j++) { const bx = X(0.3 + j * 0.1), by = 560 + r() * 60; mp.teil([[bx, by], [bx + 24, by], [bx + 24, by + 50], [bx + 10, by + 80], [bx + 6, by + 50]], [0x5a8a52, 0x7a9a6a, 0x8a5a32, 0xaabfd0][j], { kontur: 2.4 }); }
    mp.linie([[X(0.05), 880], [X(0.3), 1010]], 8, 0x9a6a3a);
  };
  haufen(-1060, -240, 5); haufen(2160, 1480, 9);
  // Fliegen kreisen über den Haufen
  for (let i = 0; i < 6; i++) {
    const m = s2.maler({ kontur: 0, ohneTon: true }); m.flach(ellipse(0, 0, 3, 2.2, 0, 8), 0x15121a); m.flach(ellipse(-3, 3, 4, 2, 0.5, 8), 0xe8f4f8, { alpha: 0.6 });
    const cx = i < 3 ? -620 + i * 120 : 1800 + (i - 3) * 100, cy = 1050 + (i % 3) * 40, ph = i * 1.7;
    ort.jeBild((t) => m.mesh.position.set(cx + Math.cos(t * 3.2 + ph) * 60 + Math.sin(t * 7 + ph) * 8, cy + Math.sin(t * 2.4 + ph) * 38, 0));
  }

  // ---------------------------------------------------------------- Ratte (huscht von rechts nach links hinter den Haufen)
  const sr = ort.schicht(21, 1), kr = sr.knoten(), mr = sr.maler({ eltern: kr, kontur: 2.6 });
  mr.teil(ellipse(0, 22, 46, 20, 0, 18), 0x6a6258, { kontur: 2.6, schatten: 5, schraffur: false });
  mr.teil([[40, 24], [72, 18], [78, 26], [64, 34], [42, 38]], 0x7a7268, { kontur: 2.4 });                  // Kopf (Blick nach rechts)
  mr.teil([[46, 36], [54, 52], [60, 36]], 0xd8a8a0, { kontur: 2 }); mr.kreis(66, 28, 3, 0x15121a, { kontur: 0, n: 6 }); mr.kreis(78, 24, 3.4, 0xd89090, { kontur: 1.4, n: 6 });
  mr.linie([[-44, 20], [-70, 28], [-96, 20], [-122, 30]], 4, 0xd8a8a0);                                      // Schwanz
  mr.linie([[70, 20], [95, 16]], 1.6, 0xe8e4d8); mr.linie([[70, 24], [98, 26]], 1.6, 0xe8e4d8);              // Schnurrhaare
  const beine = [-1, 1].map((sd2) => { const k = sr.knoten(kr), m = sr.maler({ eltern: k, kontur: 2.2 }); k.position.set(sd2 * 22, 10, 0); m.linie([[0, 0], [0, -12]], 7, 0x4a4238); return k; });
  ort.jeBild((t) => {
    const P = 15, u = mod(t + 3, P) / P, lauf = 0.3;                                                         // 4,5 s Lauf, Rest versteckt
    const q = Math.min(1, u / lauf), tl = u < lauf, x = 1760 - q * 2300;
    kr.position.set(x, 345 + Math.abs(Math.sin(t * 22)) * 6, 0); kr.scale.x = -1; kr.rotation.z = Math.sin(t * 22) * 0.04;
    kr.visible = tl; kr.scale.x = -1;
    beine.forEach((k, i) => { k.rotation.z = Math.sin(t * 26 + i * 3) * 0.8; });
  });

  // ---------------------------------------------------------------- Lampe (pendelt, flackert) und Seil (schwingt)
  const sy = ort.schicht(32, 1), kl = sy.knoten(), ml = sy.maler({ eltern: kl, kontur: 3 });
  kl.position.set(1010, 1400, 0);
  ml.linie([[0, 0], [0, -150]], 4, 0x15121a); ml.linie([[0, 0], [0, -150]], 2.2, 0x9a8a6a);
  ml.teil([[-30, -150], [30, -150], [20, -176], [-20, -176]], 0x3a3a42, { kontur: 3 });                              // Fassung
  ml.teil([[-34, -150], [34, -150], [40, -240], [-40, -240]], 0xffe28a, { kontur: 3.4 });                           // Glas
  ml.flach([[-22, -164], [-8, -164], [-6, -228], [-24, -222]], 0xfff6c8, { alpha: 0.8 });
  ml.teil([[-46, -240], [46, -240], [24, -270], [-24, -270]], 0x4a4e58, { kontur: 3 });                              // Schirm
  const mh2 = sy.maler({ eltern: kl, kontur: 0, ohneTon: true });
  for (const [rr, al] of [[230, 0.03], [190, 0.04], [150, 0.05], [110, 0.06], [70, 0.07]]) mh2.flach(ellipse(0, -200, rr, rr, 0, 36), 0xffe0a0, { alpha: al });
  const kseil = sy.knoten(); kseil.position.set(560, 1394, 0);
  const ms = sy.maler({ eltern: kseil, kontur: 0 });
  ms.linie([[0, 0], [2, -130], [-1, -264]], 14, 0x15121a); ms.linie([[0, 0], [2, -130], [-1, -264]], 9, 0xc8b078);
  for (let i = 0; i < 12; i++) ms.linie([[-5, -i * 22 - 4], [5, -i * 22 - 14]], 2, 0x8a7448);
  ms.kreis(-1, -276, 13, 0x15121a, { kontur: 0, n: 12 }); ms.kreis(-1, -276, 9, 0xc8b078, { kontur: 0, n: 12 });          // Fesselschlinge oben am Ende
  ort.jeBild((t) => {
    kl.rotation.z = Math.sin(t * 1.15) * 0.075 + Math.sin(t * 2.7) * 0.01; const f = 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 11); mh2.mesh.scale.set(f, f, 1);
    kseil.rotation.z = Math.sin(t * 0.85 + 0.7) * 0.035; kseil.visible = true;
  });

  // Bruch: Bretter kippen nach vorn, bleiben liegen; Staub steigt
  const stb = [];
  if (opt.bruch != null) for (let i = 0; i < 14; i++) {
    const m = sy.maler({ kontur: 2 }); klumpen(m, [[0, 0, 36, 26], [28, 8, 24, 20], [-26, 6, 22, 18], [4, 20, 22, 16]], [0xe6d8b4, 0xd8c8a0][i % 2], { schatten: 3, schraffur: false, schattenFarbe: 0xb09a74, n: 14 });
    stb.push({ m, a: rz() * 6.28, v: 120 + rz() * 220, up: 90 + rz() * 220, s: 0.6 + rz() * 0.9 });
  }
  ort.jeBild((t) => {
    const zielR = [-0.35, 0.2, 0.5];
    for (const [i, { k, ph }] of brk.entries()) {
      const tt = t - Tb - ph, fall = tt <= 0 ? 0 : Math.min(1, (tt / 0.5) ** 2), pr = tt > 0.5 ? Math.exp(-(tt - 0.5) * 7) * Math.sin((tt - 0.5) * 24) * 0.05 : 0;
      k.scale.y = 1 - 0.86 * fall + pr; k.scale.x = 1 + 0.12 * fall; k.position.y = WY - 120 * fall; k.rotation.z = (zielR[i % 3]) * fall + (tt <= 0 ? Math.sin(t * 4 + ph * 20) * 0.003 : 0);
    }
    for (const [i, s] of stb.entries()) {
      const tt = t - Tb - 0.3, u = Math.max(0, tt), g = u === 0 ? 0 : Math.sin(Math.PI * Math.min(1, u / 2.6)) ** 0.8 * s.s;
      s.m.mesh.position.set(672 + Math.cos(s.a) * s.v * (1 - Math.exp(-u * 1.6)) * 0.9, 410 + Math.abs(Math.sin(s.a * 2)) * 40 + s.up * (1 - Math.exp(-u * 1.2)), 0);
      s.m.mesh.scale.set(g, g, 1);
    }
  });

  // ---------------------------------------------------------------- Schattenwand (Nahansicht): helle Bretter mit Lampenlicht + Faust-Schatten
  if (teil === 'schatten') {
    const ss = ort.schicht(11, 0.92), sm2 = ss.maler({ kontur: 0, ohneTon: true });
    sm2.rechteck(-100, 480, 1480, 1000, 0xf2c878, { kontur: 0 });
    for (const [rr, al] of [[560, 0.08], [470, 0.08], [380, 0.09], [290, 0.1], [200, 0.1]]) sm2.flach(ellipse(300, 1000, rr, rr * 0.8, 0, 40), 0xfff2c0, { alpha: al });
    const mbk = ss.maler({ kontur: 2.6, ohneTon: true });
    for (let xx = -90; xx < 1400; xx += 98) { mbk.linie([[xx, 480], [xx, 1480]], 11, 0x7a5030); mbk.linie([[xx + 10, 480], [xx + 10, 1480]], 3, 0xb88a50); if (rz() > 0.5) mbk.linie([[xx + 20, 700 + rz() * 400], [xx + 80, 720 + rz() * 400]], 2.4, 0xa87a40); }
    mbk.rechteck(-100, 800, 1500, 40, 0x6a4a30, { kontur: 3.5 });
    if (opt.schatten === 'ruhig') schattenLeute(ort, ss, { x: opt.schattenX ?? 555, y: 470, farbe: 0x3a2418, k: opt.schattenGroesse ?? 0.64, abstand: opt.schattenAbstand ?? 300, lampe: [1010, 1180] });   // aceleben01: ruhige Schatten
    if (opt.schatten == null || opt.schatten === 'faust') {
    // Schattenfiguren (dunkel, weich): Schläger links mit Arm + Faust, Junge hängend rechts
    const sh = ss.knoten(), msh = ss.maler({ eltern: sh, kontur: 0, ohneTon: true });
    const SC = 0x3a2418;
    msh.flach([[-170, 420], [170, 420], [230, 700], [150, 780], [-150, 780], [-230, 700]], SC);          // Rumpf+Kopf des Schlägers
    msh.flach(ellipse(0, 930, 120, 150, 0, 18), SC); msh.flach([[-40, 760], [40, 760], [34, 820], [-34, 820]], SC);
    sh.position.set(130, 100, 0); sh.scale.set(1.05, 1.0, 1);
    const arm = ss.knoten(sh), ma = ss.maler({ eltern: arm, kontur: 0, ohneTon: true }); arm.position.set(150, 560, 0);
    ma.flach([[0, -50], [330, -30], [330, 40], [0, 70]], SC); ma.flach(ellipse(360, 5, 62, 60, 0, 16), SC);
    const hang = ss.knoten(), mhg = ss.maler({ eltern: hang, kontur: 0, ohneTon: true }); hang.position.set(900, 1396, 0); hang.scale.set(1.15, 1.15, 1);
    mhg.flach([[-4, 0], [4, 0], [4, -180], [-4, -180]], SC); mhg.flach(ellipse(0, -232, 52, 60, 0, 16), SC); mhg.flach(ellipse(0, -226, 76, 14, 0, 12), SC);
    mhg.flach([[-52, -290], [52, -290], [60, -520], [-60, -520]], SC); mhg.flach([[-40, -520], [-8, -520], [-10, -700], [-36, -700]], SC); mhg.flach([[8, -520], [40, -520], [36, -700], [10, -700]], SC);
    mhg.flach([[-40, -300], [-62, -250], [-12, -150], [-2, -180]], SC); mhg.flach([[40, -300], [62, -250], [12, -150], [2, -180]], SC);
    ort.jeBild((t) => {
      const p = mod(t, 1.7) / 1.7, hol = sm(Math.min(1, p / 0.55)) * (1 - sm((p - 0.62) / 0.12)), sto = p > 0.55 && p < 0.72 ? 1 : 0;
      arm.rotation.z = 0.5 * hol - 0.55 * (sto ? sm((p - 0.55) / 0.12) : 0) - 0.12;
      sh.position.x = 130 + 60 * hol - 30 * sto; sh.rotation.z = -0.07 * hol + 0.08 * sto;
      hang.rotation.z = 0.04 * Math.sin(t * 0.9) + (p > 0.62 ? 0.07 * Math.exp(-(p - 0.62) * 5) * Math.sin((p - 0.62) * 22) : 0);
    });
    }
  }
  // dunkle Vordergrund-Kanten (Tiefe), weit außen, verdecken keine Figur
  const sv = ort.schicht(84, 1.12), mv = sv.maler({ kontur: 3.5, ohneTon: true });
  mv.teil([[-1100, -300], [-760, -300], [-800, 150], [-900, 260], [-1100, 300]], 0x2a2018, { kontur: 3.5 }); mv.teil([[2000, -300], [2200, -300], [2200, 280], [2060, 200]], 0x2a2018, { kontur: 3.5 });
  return ort.fertig({ seil_ende: [560, 1128], balken: [560, BY], wand: [672, 900], lampe: [1010, 1180], boden: [540, 400], tuer: [-300, 400], schattenwand: [540, 980], ratte: [1000, 350], haufen_l: [-650, 700], haufen_r: [1800, 700] });
}
