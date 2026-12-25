// fischmenscheninsel.js – Fischmenscheninsel (L02/L03): Unterwasser, Tiefblau, Korallenrosa, gedämpftes Regenbogenlicht. Grundlage unterwasser.js, neu gemalt.
// Eine Welt, 3400 breit (x −1160 … 2240) und 5400 hoch: oben die Wasseroberfläche (y 4500), unten der Meeresboden (boden = 400).
//   Abstieg (MF senkrecht): Riesen-Wurzelstamm bei x ≈ 1300 (anker abstieg0 [850, 4300] → abstieg1 [850, 700], Sunny sinkt links neben dem Stamm).
//   Stadt weit: Korallenstadt mit Kuppelhäusern und Türmen (Schicht hinter dem Platz).   Platz: Pflasterplatz in der großen Luftblase (Kuppelrand über dem Platz), Podest links.
//   Wald: Waldrand mit Wurzeln, Seetang, Riesenkorallen rechts (x 1000 … 2240), Wurzelsitz für Jinbe.
// Optionen: menge: true = Fischpiraten-Masse auf dem Platz (3 Reihen + fernes Heer, Waffen hoch, sie johlen und wippen)
//           kippen: t0 (Filmzeit) = die vordere Masse kippt ab t0 als Welle um (nur mit menge), die hintere weicht einen Schritt zurück
//           hody: true (mit menge, Standard) = dunkle Hody-Silhouette auf dem Podest · tiefe: 0…1 (nur Farbton: 0 hell = Oberfläche … 1 dunkel; Standard 1)
// Anker: mitte [540,400], platz [540,400], platzVorn [540,330], links [160,400], rechts [930,400], podest [−330,540] (Oberseite), wurzelsitz [1760,490], wurzel [1760,400],
//   wald [1900,400], stamm [1300,400], abstieg0 [850,4300], abstieg1 [850,700], oberflaeche [850,4500], stadt [540,800], tor [540,1100]
// Bewegung: Lichtstrahlen schwenken, 4 Fischschwärme in 3 Tiefen, Wal und Rochen ziehen fern, Quallen pulsieren, Blasen steigen, Seetang und Korallen wiegen,
//   Schwebeteilchen treiben, Wasseroberfläche wogt, Stadtlichter glimmen, Kuppelrand schimmert, Masse wippt/schwenkt Waffen, Wurzelstamm trägt Muscheln und Fische.
import { Ort, himmel, klumpen, huegel, stein, dunkler, heller, mische, zufall, R, wind, blattForm } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { blendMat, schleier, flocken, fische, blasen, lichtStrahlen, leute, mod, k01, sm } from './o4_bau.js';

const ROSA = 0xd68a9c, LILA = 0x9a82c0, TUERK = 0x4eb4b6, PFIRSICH = 0xe6a484, GELB = 0xe4c878, KORALLE = 0xe0705e;

/** verzweigte Koralle aus dicken Linien; wiegt leicht. */
function koralle(m, x, y, h, f, seed, o = {}) {
  const r = zufall(seed), kw = o.kontur ?? m.kontur, alt = m.wFn;
  m.wiege(wind(y, h, h * 0.03, { phase: x * 0.01, freq: 0.8, pot: 1.4 }));
  const ast = (px, py, ang, len, w, tiefe) => {
    const qx = px + Math.sin(ang) * len, qy = py + Math.cos(ang) * len, mx = (px + qx) / 2 + (r() - 0.5) * len * 0.2;
    const pl = [[px, py], [mx, (py + qy) / 2], [qx, qy]];
    m.linie(pl, [w + kw * 1.6, w * 0.7 + kw * 1.6], m.kf); m.linie(pl, [w, w * 0.7], tiefe % 2 ? heller(f, 0.1) : f);
    if (w > 5 && tiefe < 4) { const n = 2 + (r() > 0.55 ? 1 : 0); for (let i = 0; i < n; i++) ast(qx, qy, ang + (i - (n - 1) / 2) * (0.7 + r() * 0.3) + (r() - 0.5) * 0.3, len * (0.68 + r() * 0.12), w * 0.68, tiefe + 1); }
    else m.kreis(qx, qy, Math.max(3, w * 0.7), heller(f, 0.35), { kontur: kw * 0.6, n: 8 });
  };
  const n = o.aeste ?? 3;
  for (let i = 0; i < n; i++) ast(x + (i - (n - 1) / 2) * h * 0.1, y, (i - (n - 1) / 2) * 0.5 + (r() - 0.5) * 0.2, h * 0.34, h * 0.09, 0);
  m.wiege(alt);
}
/** Hirnkoralle / Kugel mit Rillen */
function hirn(m, x, y, r, f, kw) { m.teil([[x - r, y], ...ellipse(x, y, r, r * 0.8, 0, 22).filter(([, yy]) => yy >= y), [x + r, y]], f, { kontur: kw, schatten: r * 0.1, schraffur: false }); for (let i = 0; i < 4; i++) m.linie([[x - r * 0.7 + i * r * 0.45, y + 3], [x - r * 0.55 + i * r * 0.4, y + r * 0.6]], 3, dunkler(f, 0.3)); }
/** Seetang-Strang */
function tang(m, x, y, h, f, seed, kw, amp = 22) {
  const r = zufall(seed), alt = m.wFn; m.wiege((px, py) => { const k = (py - y) / h; return k > 0.05 ? [amp * k * k, 0, px * 0.01 + seed, 0.9 + k * 0.3] : null; });
  const n = 7, L = [], R2 = [];
  for (let i = 0; i <= n; i++) { const u = i / n, w = 16 * (1 - u * 0.65) * (0.8 + 0.4 * r()); L.push([x - w + Math.sin(u * 5 + seed) * 10, y + h * u]); R2.push([x + w + Math.sin(u * 5 + seed) * 10, y + h * u]); }
  m.teil([...L, ...R2.reverse()], f, { kontur: kw, glatt: 1, schatten: 4, schraffur: false }); m.wiege(alt);
}
/** Kuppelhaus: Halbkugel, runde Fenster mit Licht, Tür, Rippen, Zierkuppel. */
function kuppelhaus(m, x, y, w, h, f, o = {}) {
  const kw = o.kontur ?? m.kontur, hf = ellipse(x, y, w / 2, h, 0, 28).filter(([, yy]) => yy >= y - 1);
  m.teil([[x - w / 2, y], ...hf, [x + w / 2, y]], f, { kontur: kw, schatten: w * 0.06, schraffur: false });
  for (let i = -1; i <= 1; i++) m.linie([[x + i * w * 0.2, y + 2], [x + i * w * 0.16, y + h * 0.9]], kw * 0.5, dunkler(f, 0.25));
  const li = o.licht ?? 0xffe8b0;
  for (const [dx, dy, rr] of [[-0.24, 0.5, 0.07], [0.24, 0.5, 0.07], [0, 0.72, 0.055]]) { m.kreis(x + dx * w, y + dy * h, rr * w + 5, dunkler(f, 0.35), { kontur: kw * 0.7, n: 12 }); m.kreis(x + dx * w, y + dy * h, rr * w, li, { kontur: 0, n: 12 }); }
  m.teil([[x - w * 0.09, y], [x + w * 0.09, y], [x + w * 0.09, y + h * 0.22], [x, y + h * 0.3], [x - w * 0.09, y + h * 0.22]], dunkler(f, 0.45), { kontur: kw * 0.7 });
  if (o.spitze) { m.linie([[x, y + h], [x, y + h * 1.25]], kw * 1.2, dunkler(f, 0.3)); m.kreis(x, y + h * 1.28, w * 0.04, o.spitze, { kontur: kw * 0.7, n: 8 }); }
}
function turm(m, x, y, w, h, f, o = {}) {
  const kw = o.kontur ?? m.kontur;
  m.teil([[x - w / 2, y], [x + w / 2, y], [x + w * 0.34, y + h * 0.6], [x + w * 0.2, y + h * 0.88], [x, y + h], [x - w * 0.2, y + h * 0.88], [x - w * 0.34, y + h * 0.6]], f, { kontur: kw, glatt: 1, schatten: w * 0.07, schraffur: false });
  for (let i = 1; i < 5; i++) m.linie([[x - w * (0.46 - i * 0.025), y + h * i * 0.15], [x + w * (0.46 - i * 0.025), y + h * (i * 0.15 + 0.05)]], kw * 0.5, dunkler(f, 0.25));
  for (const yy of [0.3, 0.55]) m.kreis(x, y + h * yy, w * 0.08, o.licht ?? 0xffe8b0, { kontur: kw * 0.6, n: 10 });
}

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 3400, hoehe: 5400, boden: 400 }), rz = zufall(25);
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, BO = 400, OB = 4500, stammX = 1300;
  const tiefe = opt.tiefe ?? 1;
  // ---------- Wasser: Farbverlauf von der Oberfläche (hell) bis zum Grund (Tiefblau) ----------
  const s0 = ort.schicht(0, 0.04), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 400, X1 + 400, 200, 5200, [0x12386e, 0x174882, 0x1e5c98, 0x2874ac, 0x3a90bc, 0x5ab0c8, 0x84d0d8].map((c) => mische(c, 0x7ac8e0, (1 - tiefe) * 0.5)), { fuss: 800 });
  // Wasseroberfläche (von unten gesehen): helles Band mit wogender Unterkante + Sonnenglitzern
  const sOb = ort.schicht(1, 0.06), mOb = sOb.maler({ kontur: 0, ohneTon: true });
  mOb.wiege((x) => [10, 6, x * 0.012, 0.9]);
  { const pts = [[X0 - 400, OB + 900]]; for (let x = X0 - 400; x <= X1 + 400; x += 40) pts.push([x, OB + 40 * Math.sin(x * 0.006) + 18 * Math.sin(x * 0.019 + 1)]); pts.push([X1 + 400, OB + 900]); mOb.flach(pts, 0xe0f8f4); }
  for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = OB + 4 + rz() * 60; mOb.linie([[x, y], [x + 50 + rz() * 80, y + 3]], 5, 0xffffff, { alpha: 0.85 }); }
  const sOb2 = ort.schicht(2, 0.07), mOb2 = sOb2.maler({ kontur: 0, ohneTon: true });
  mOb2.flach(R(X0 - 400, OB - 500, X1 + 400, OB), 0xdff6f2, { alpha: 0.18 }); mOb2.flach(R(X0 - 400, OB - 220, X1 + 400, OB), 0xdff6f2, { alpha: 0.18 });
  // Lichtstrahlen (Regenbogen gedeckt)
  lichtStrahlen(ort, ort.schicht(3, 0.12), { n: 8, yOben: OB, yUnten: 100, farbe: 0xe6fbff, alpha: 0.1, breite: 110, neig: 0.22, seed: 3 });
  lichtStrahlen(ort, ort.schicht(4, 0.16), { n: 3, yOben: OB, yUnten: 100, farbe: 0xffc8e4, alpha: 0.07, breite: 120, neig: 0.25, seed: 8 });
  lichtStrahlen(ort, ort.schicht(4, 0.17), { n: 3, yOben: OB, yUnten: 100, farbe: 0xc8e8ff, alpha: 0.07, breite: 130, neig: 0.2, seed: 11 });
  lichtStrahlen(ort, ort.schicht(5, 0.2), { n: 2, yOben: OB, yUnten: 100, farbe: 0xffeeb0, alpha: 0.06, breite: 100, neig: 0.3, seed: 15 });
  // Wal und Rochen in der Ferne
  const sW = ort.schicht(6, 0.15), wal = sW.knoten(), mw = sW.maler({ kontur: 0, eltern: wal, dunst: [0x1e5c98, 0.55] });
  mw.teil([[-420, 0], [-280, 70], [60, 80], [330, 30], [430, 10], [330, -30], [90, -90], [-250, -80]], 0x3a5a86, { glatt: 2, kontur: 0, schatten: 24, schraffur: false });
  mw.teil([[-420, 0], [-520, 80], [-600, 70], [-560, 10], [-620, -50], [-520, -50]], 0x2e4a74, { glatt: 1, kontur: 0 });
  mw.teil([[40, -80], [120, -170], [210, -90]], 0x2e4a74, { glatt: 1, kontur: 0 });
  const walT = sW.knoten(wal); walT.position.set(-420, 0, 0);
  ort.jeBild((t) => { wal.position.set(X0 + mod(t * 26 + 900, X1 - X0 + 1400) - 600, 2750 + Math.sin(t * 0.25) * 40, 0); wal.scale.x = -1; walT.rotation.z = Math.sin(t * 0.9) * 0.07; });
  fische(ort, ort.schicht(7, 0.2), { n: 14, x: 600, y: 3200, breite: 3600, streu: 700, groesse: 26, farben: [0x8ad0e8, 0xf0b0c8, 0xf0e0a0], v: 38, seed: 3, dunst: [0x1e5c98, 0.4], kontur: 1.8 });

  // ---------- Stadt weit (Korallenstadt, Kuppelhäuser, Türme) ----------
  const DU = [0x1a4a7a, 0.45];
  const sS = ort.schicht(14, 0.35), mS = sS.maler({ kontur: 3, dunst: DU });
  huegel(mS, (x) => 600 + 70 * Math.sin(x * 0.005) + 40 * Math.sin(x * 0.013), X0, X1, 300, 0x4a6a96, { kontur: 3 });
  for (let i = 0; i < 20; i++) { const x = X0 + 80 + i * 175 + rz() * 70, y = 560 + 60 * Math.sin(x * 0.005), c = [ROSA, LILA, TUERK, PFIRSICH, 0xb8a0d8][i % 5];
    if (i % 3 === 0) turm(mS, x, y, 150 + rz() * 60, 520 + rz() * 360, c); else if (i % 3 === 1) kuppelhaus(mS, x, y, 260 + rz() * 100, 190 + rz() * 100, c, { spitze: GELB }); else { koralle(mS, x, y, 460 + rz() * 200, [KORALLE, ROSA, PFIRSICH][i % 3], i + 40, { kontur: 3 }); } }
  // große Stadtmitte: hoher Torbogen (Tor der Stadt) und Kuppel-Palast
  const sS2 = ort.schicht(16, 0.5), mS2 = sS2.maler({ kontur: 3.5, dunst: [0x1a4a7a, 0.3] });
  huegel(mS2, (x) => 470 + 36 * Math.sin(x * 0.007 + 1), X0, X1, 300, 0x56789a, { kontur: 3.5 });
  for (let i = 0; i < 13; i++) { const x = X0 + 100 + i * 290 + rz() * 90, y = 440 + 36 * Math.sin(x * 0.007 + 1), c = [PFIRSICH, LILA, ROSA, TUERK, 0xd0b0e0][i % 5];
    if (Math.abs(x - 540) < 330) continue;
    if (i % 2) kuppelhaus(mS2, x, y, 300 + rz() * 140, 230 + rz() * 90, c, { spitze: KORALLE }); else turm(mS2, x, y, 170, 560 + rz() * 240, c); }
  { const x = 540, y = 430;                                                                                                      // Tor (Regenbogen-Bogen) hinter dem Platz
    for (const sx of [-1, 1]) turm(mS2, x + sx * 330, y, 220, 760, sx < 0 ? LILA : ROSA);
    mS2.linie([[x - 330, y + 300], [x - 220, y + 780], [x, y + 940], [x + 220, y + 780], [x + 330, y + 300]], 54, m0.kf); mS2.linie([[x - 330, y + 300], [x - 220, y + 780], [x, y + 940], [x + 220, y + 780], [x + 330, y + 300]], 44, PFIRSICH);
    for (const [c, k] of [[0xe88aa0, 0], [0xf0d080, 1], [0x70c8c0, 2]]) mS2.linie([[x - 330 + 8 * k, y + 300], [x - 220 + 8 * k, y + 780 - 6 * k], [x, y + 940 - 12 * k], [x + 220 - 8 * k, y + 780 - 6 * k], [x + 330 - 8 * k, y + 300]], 11, c);
    kuppelhaus(mS2, x, y + 20, 360, 280, 0x9a82c0, { spitze: GELB }); }
  // Stadtlichter glimmen: warme Fensterpunkte, die pulsieren
  { const sL = ort.schicht(17, 0.5), bmL = blendMat(ort, (t) => 0.75 + 0.25 * Math.sin(t * 1.3)), ml = sL.maler({ kontur: 0, ohneTon: true }); bmL.maler(ml);
    for (let i = 0; i < 90; i++) { const x = X0 + rz() * (X1 - X0), y = 480 + rz() * 560; ml.flach(ellipse(x, y, 12, 12, 0, 8), 0xffe8b0, { alpha: 0.18 }); } }

  // ---------- Heer und Podest (Platz) ----------
  const hatMenge = !!opt.menge, tK = opt.kippen;
  const sPod = ort.schicht(30, 1), mP = sPod.maler({ kontur: 4 }), PX = -330;
  mP.rechteck(PX - 170, BO - 20, 340, 130, 0x8a7a9a, { kontur: 4, schatten: 12, gleich: true });
  for (let i = 0; i < 3; i++) mP.rechteck(PX - 170 + i * 6, BO - 20 + i * 38, 340 - i * 12, 36, [0x7a6a8c, 0x9a8aaa, 0xb0a0bc][i], { kontur: 3 });
  mP.rechteck(PX - 200, BO + 108, 400, 26, 0xc0b0cc, { kontur: 4, schatten: 6 });
  for (const sx of [-1, 1]) { mP.rechteck(PX + sx * 180 - 22, BO + 134, 44, 330, 0xb8a8c8, { kontur: 3.5, schatten: 8 }); mP.kreis(PX + sx * 180, BO + 470, 40, PFIRSICH, { kontur: 3.5, n: 14 }); }
  if (opt.hody ?? hatMenge) {                                                                                                     // Hody: breite dunkle Silhouette
    const mh = sPod.maler({ kontur: 0, ohneTon: true });
    mh.teil([[PX - 80, BO + 134], [PX - 96, BO + 330], [PX - 70, BO + 480], [PX - 30, BO + 560], [PX + 30, BO + 560], [PX + 70, BO + 480], [PX + 96, BO + 330], [PX + 80, BO + 134]], 0x1a2036, { glatt: 1, kontur: 0 });
    mh.teil([[PX - 24, BO + 560], [PX, BO + 640], [PX + 24, BO + 560]], 0x1a2036, { kontur: 0 });                                  // Rückenflosse
    mh.flach(ellipse(PX - 10, BO + 520, 5, 5, 0, 6), 0xff5050); mh.flach(ellipse(PX + 20, BO + 520, 5, 5, 0, 6), 0xff5050);
  }
  // fernes Heer: dunkle Silhouetten mit Waffen (ein Maler, wiegt)
  { const sH = ort.schicht(24, 0.8), mH = sH.maler({ kontur: 0, dunst: [0x1a4a7a, 0.5] });
    for (let i = 0; i < 70; i++) { const x = X0 + 120 + (i / 70) * (X1 - X0 - 240) + rz() * 20, y = 410 + rz() * 70, h = 150 + rz() * 40, c = [0x3a5a7a, 0x4a6a8a, 0x35607a][i % 3];
      mH.wiege((px, py) => (py > y + h * 0.6 ? [(rz.length, 4), 0, x * 0.3, 2 + (i % 3)] : null));
      mH.teil([[x - h * 0.15, y], [x + h * 0.15, y], [x + h * 0.17, y + h * 0.65], [x - h * 0.17, y + h * 0.65]], c, { kontur: 0 });
      mH.teil(ellipse(x, y + h * 0.78, h * 0.13, h * 0.17, 0, 10), c, { kontur: 0 });
      mH.linie([[x + h * 0.2, y + h * 0.4], [x + h * 0.3, y + h * 1.0]], 4, 0x8aa0b8); mH.wiege(null); } }
  if (hatMenge) {
    const sM = ort.schicht(54, 1), reihen = [{ y: 405, h: 330, n: 6, c: 0x6ab0b8 }, { y: 360, h: 340, n: 6, c: 0xd8987c }, { y: 318, h: 360, n: 5, c: 0x8a7ac0 }], figs = [];
    reihen.forEach((rr, ri) => { for (let i = 0; i < rr.n; i++) {
      const x = 90 + (i + (ri % 2) * 0.5) * (900 / rr.n) + rz() * 20 - 40, hemd = [0x6a3a4a, 0x2f4a6a, 0x5a4a2a, 0x3a5a4a][(i + ri) % 4];
      const k = leute(ort, sM, x, x, rr.y, rr.h, { kopf: 'fisch', fischfarbe: [rr.c, 0xe0905a, 0x7ab870, 0xb870a0][(i + ri) % 4], hemd, hose: 0x2a3550, tragen: 'speer', steht: true, tempo: 1.3, phase: rz() * 6 });
      figs.push({ k, x, ri, ph: rz() * 6.28 });
    } });
    ort.jeBild((t) => {
      for (const f of figs) {
        const fq = 2.2 + f.ri * 0.4, hub = Math.abs(Math.sin(t * fq + f.ph)) * 8;
        let ang = 0, y = hub;
        if (tK != null) {                                                       // Domino-Welle: vorderste Reihe zuerst, dann nach außen; hintere Reihe weicht zurück
          const wartet = (f.ri === 0 ? 0 : f.ri === 1 ? 0.55 : 99) + Math.abs(f.x - 540) / 520 * 0.7, u = k01((t - tK - wartet) / 0.55);
          if (f.ri < 2 && t >= tK) { ang = (f.x < 540 ? 1 : -1) * 1.5 * u * u; y = hub * (1 - u); }
        }
        f.k.rotation.z = ang; f.k.position.y += y - 0; if (ang) f.k.position.y -= hub * 0;
        if (tK != null && f.ri === 2 && t >= tK) f.k.position.x = f.x + sm(tK + 0.5, tK + 1.2, t) * (f.x < 540 ? -34 : 34);
      }
    });
  }

  // ---------- Boden und Platz ----------
  const s4 = ort.schicht(32, 1), m4 = s4.maler({ kontur: 3.5 });
  const kante = (x) => BO + 8 * Math.sin(x * 0.008) + 5 * Math.sin(x * 0.023 + 1);
  { const bod = [[X0, -1200]]; for (let x = X0; x <= X1; x += 40) bod.push([x, kante(x)]); bod.push([X1, -1200]); m4.teil(bod, 0x8c9cb0, { kontur: 3.5, schatten: 18 }); }
  m4.rechteck(X0, -1200, X1 - X0, 1100, 0x6a7a94, { kontur: 0 });
  // Pflasterplatz (Perspektive): Reihen von Platten, ein Mosaikkreis in der Mitte
  for (let j = 0; j < 8; j++) { const y = 392 - j * j * 4.2 - j * 14, h = 14 + j * 5; m4.linie([[X0, y], [X1, y]], 2.5, 0x5a6a84);
    for (let x = X0 + ((j * 97) % 130); x < X1; x += 120 + j * 26) m4.linie([[x, y], [x + (x - 540) * 0.04, y - h]], 2.2, 0x5a6a84); }
  m4.kreis(540, 190, 380, 0xa6a2c2, { ry: 70, kontur: 3, n: 40 }); m4.kreis(540, 190, 300, 0xd89aa8, { ry: 54, kontur: 2.5, n: 40 }); m4.kreis(540, 190, 200, 0x7ab4c0, { ry: 36, kontur: 2.5, n: 40 }); m4.kreis(540, 190, 90, 0xf0d890, { ry: 16, kontur: 2.5, n: 30 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; m4.linie([[540 + Math.cos(a) * 90, 190 + Math.sin(a) * 16], [540 + Math.cos(a) * 380, 190 + Math.sin(a) * 70]], 2, 0x6a6a90); }
  for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = -100 + rz() * 480; m4.flach(ellipse(x, y, 20 + rz() * 40, 4 + rz() * 6, 0, 10), i % 2 ? 0x7a8aa4 : 0xa4b2c4, { art: 2 }); }
  // Seesterne, Muscheln, Steine, Seeigel
  for (let i = 0; i < 18; i++) { const x = X0 + rz() * (X1 - X0), y = 40 + rz() * 330, g = 14 + rz() * 18, c = [KORALLE, PFIRSICH, GELB][i % 3], p = [];
    if (i % 3 === 0) { for (let j = 0; j < 10; j++) { const a = j / 10 * 6.283 + 0.4, rr = j % 2 ? g * 0.45 : g * 1.3; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.6]); } m4.teil(p, c, { kontur: 2.5 }); }
    else if (i % 3 === 1) { m4.teil([[x - g, y], ...ellipse(x, y, g, g * 0.8, 0, 14).filter(([, yy]) => yy >= y), [x + g, y]], 0xf4ece0, { kontur: 2.5, schatten: 3, schraffur: false }); for (let j = -2; j <= 2; j++) m4.linie([[x + j * g * 0.3, y + 2], [x + j * g * 0.18, y + g * 0.75]], 2, 0xc8b8a8); }
    else stein(m4, x, y, g * 2.2, g * 1.3, 0x7a869c, { kontur: 2.5 }); }
  // Säulen links vom Platz, Pavillon
  for (const x of [-620, 1190]) { const sx = ort.schicht(33, 1), mc = sx.maler({ kontur: 4 }); mc.rechteck(x - 36, BO - 10, 72, 540, 0xcfc4dc, { kontur: 4, schatten: 12 }); mc.rechteck(x - 56, BO + 520, 112, 36, 0xb0a0c4, { kontur: 4 }); mc.rechteck(x - 50, BO - 22, 100, 30, 0xb0a0c4, { kontur: 4 }); for (let k = 0; k < 4; k++) mc.linie([[x - 18 + k * 12, BO + 10], [x - 18 + k * 12, BO + 510]], 2, 0xa898bc); mc.kreis(x, BO + 590, 46, ROSA, { kontur: 4, n: 16 }); }
  // große Luftblase (Kuppelrand über dem Platz): zarter Regenbogenring + Glanz
  { const sB = ort.schicht(36, 1), mB2 = sB.maler({ kontur: 0, ohneTon: true });
    const bogen = (rx, ry, w, c, al) => { const p = ellipse(540, 330, rx, ry, 0, 70).filter(([, yy]) => yy >= 330); mB2.linie(p, w, c, { alpha: al }); };
    bogen(1500, 1900, 26, 0xffb0d0, 0.3); bogen(1496, 1896, 20, 0xfff0a0, 0.3); bogen(1492, 1892, 16, 0xa0e8e0, 0.3); bogen(1488, 1888, 12, 0xb0c0ff, 0.3);
    mB2.flach([...ellipse(540, 330, 1480, 1880, 0, 70).filter(([x, y]) => y >= 330 && x < 540 - 300)].slice(0, 30), 0xffffff, { alpha: 0.0 }); }
  // ---------- Wald (rechts): Riesen-Wurzelstamm, Wurzeln, Riesenkorallen, Tang ----------
  const sF = ort.schicht(34, 1), mF = sF.maler({ kontur: 4.5 }), RT = 0x6a5a56;
  const stamm = [[stammX - 300, BO - 14]]; for (let y = BO; y <= OB + 300; y += 120) stamm.push([stammX - 220 - 18 * Math.sin(y * 0.004) - Math.max(0, (700 - (y - BO)) * 0.2), y]);
  const stamR = []; for (let y = OB + 300; y >= BO; y -= 120) stamR.push([stammX + 230 + 18 * Math.sin(y * 0.0037 + 1) + Math.max(0, (700 - (y - BO)) * 0.2), y]);
  mF.teil([...stamm, ...stamR, [stammX + 360, BO - 14]], RT, { kontur: 4.5, schatten: 40, glatt: 1 });
  for (let i = 0; i < 26; i++) { const x = stammX - 190 + rz() * 380, y = BO + 200 + rz() * (OB - 300); mF.linie([[x, y], [x + 8, y + 90 + rz() * 160]], 3.5, 0x4a3c3a); mF.linie([[x + 10, y + 20], [x + 14, y + 100 + rz() * 80]], 2, 0x8a7a74); }
  // Muscheln, Seepocken, Seeanemonen am Stamm
  for (let i = 0; i < 60; i++) { const y = BO + 120 + rz() * (OB - 200), x = stammX + (rz() - 0.5) * (360 - Math.max(0, (700 - (y - BO)) * 0.3)) + (rz() > 0.5 ? 0 : 0), g = 11 + rz() * 20, c = [0xf4ece0, PFIRSICH, ROSA, 0xb0a0d8][i % 4];
    if (i % 2) mF.teil([[x - g, y], [x + g, y], [x + g * 0.7, y + g * 1.3], [x, y + g * 1.6], [x - g * 0.7, y + g * 1.3]], c, { kontur: 2.5 }); else { mF.kreis(x, y, g * 0.7, c, { kontur: 2.5, n: 10 }); mF.linien([[[x - g * 0.3, y], [x - g * 0.3, y + g * 0.5]], [[x + g * 0.3, y], [x + g * 0.3, y + g * 0.5]]], 2, dunkler(c, 0.35)); } }
  // Wurzeln am Fuß (breit ausgreifend, rechts bis zum Waldrand): Jinbe-Sitz auf der Wurzel bei x ≈ 1760
  const wurzel = (x0, y0, x1, y1, w) => { const pl = [[x0, y0], [(x0 + x1) / 2 + 30, y0 + (y1 - y0) * 0.1 + 80], [x1, y1]]; mF.linie(pl, [w + 9, w * 0.45 + 9], m0.kf); mF.linie(pl, [w, w * 0.45], RT); mF.linie(pl.map(([a, c]) => [a - 2, c + w * 0.2]), [w * 0.32, w * 0.12], heller(RT, 0.2)); };
  wurzel(stammX + 200, BO + 220, stammX + 700, BO - 6, 130); wurzel(stammX + 150, BO + 120, stammX + 1000, BO + 10, 90); wurzel(stammX - 200, BO + 230, stammX - 760, BO - 4, 120); wurzel(stammX - 140, BO + 120, stammX - 450, BO + 4, 80);
  const WS = 1760;
  mF.teil([[WS - 230, BO - 8], [WS - 200, BO + 70], [WS - 120, BO + 112], [WS + 120, BO + 112], [WS + 210, BO + 60], [WS + 250, BO - 8]], RT, { kontur: 4.5, glatt: 1, schatten: 16, schraffur: false });   // querliegende Sitzwurzel
  mF.linie([[WS - 150, BO + 100], [WS + 150, BO + 104]], 6, heller(RT, 0.25));
  // Riesenkorallen und Tang (Mittelgrund, Wald)
  const sK = ort.schicht(38, 1), mK = sK.maler({ kontur: 4 });
  for (let i = 0; i < 16; i++) { const x = 980 + i * 82 + rz() * 40; if (Math.abs(x - WS) < 260 || Math.abs(x - stammX) < 330) continue; koralle(mK, x, BO + 6 - rz() * 50, 330 + rz() * 360, [KORALLE, ROSA, PFIRSICH, LILA][i % 4], i + 90, { kontur: 4, aeste: 3 }); }
  for (let i = 0; i < 22; i++) { const x = 900 + rz() * 1500; if (Math.abs(x - WS) < 240) continue; tang(mK, x, BO - rz() * 60, 340 + rz() * 560, [0x3a8a6a, 0x4aa07a, 0x2e7a6a][i % 3], i + 5, 3.5, 30); }
  for (let i = 0; i < 6; i++) hirn(mK, 1000 + i * 260 + rz() * 60, BO - 30 - rz() * 40, 70 + rz() * 60, [ROSA, PFIRSICH, 0xc09ad0][i % 3], 4);
  // links: Korallenbänke und Tang am Rand des Platzes
  const sK2 = ort.schicht(35, 1), mK2 = sK2.maler({ kontur: 4 });
  for (let i = 0; i < 9; i++) { const x = X0 + 60 + i * 150 + rz() * 60; if (x > -650 && x < 1250) continue; koralle(mK2, x, BO - rz() * 40, 300 + rz() * 280, [KORALLE, LILA, PFIRSICH, ROSA][i % 4], i + 140, { kontur: 4 }); }
  for (let i = 0; i < 12; i++) { const x = X0 + rz() * 700; tang(mK2, x, BO - rz() * 50, 300 + rz() * 400, 0x3a8a6a, i + 60, 3.5, 26); }

  // ---------- Leben: Fische, Quallen, Blasen, Schwebeteilchen ----------
  fische(ort, ort.schicht(29, 0.7), { n: 22, x: 540, y: 900, breite: 3400, streu: 560, groesse: 18, farben: [0xf0a050, 0x70c8e8, 0xf0d870, 0xe880a8], v: 55, seed: 6, dunst: [0x1a4a7a, 0.3], kontur: 1.8 });
  fische(ort, ort.schicht(40, 1.0), { n: 7, x: 540, y: 1000, breite: 3600, streu: 700, groesse: 40, farben: [0xe8884a, 0x58b0d8, 0xe8d060], v: -70, richtung: 1, seed: 8, kontur: 2.6 });
  fische(ort, ort.schicht(85, 1.2), { n: 3, x: 540, y: 600, breite: 3800, streu: 900, groesse: 86, farben: [0x2a4a7a, 0xd8704a, 0x3a8aa8], v: 120, seed: 15, kontur: 3.5 });
  for (let i = 0; i < 9; i++) {                                                                                                    // Quallen pulsieren
    const s = ort.schicht(28, 0.65), k = s.knoten(), g = 40 + rz() * 40, m = s.maler({ kontur: 2.2, eltern: k, dunst: [0x1a4a7a, 0.25] }), c = [0xe8a0d0, 0xa0c8f0, 0xf0d0a0][i % 3];
    m.teil([[-g, 0], ...ellipse(0, 0, g, g * 0.75, 0, 20).filter(([, y]) => y >= 0), [g, 0]], c, { kontur: 2.2, schatten: 4, schraffur: false, alpha: 0.92 });
    for (let j = -2; j <= 2; j++) m.linie([[j * g * 0.35, 0], [j * g * 0.38, -g * 0.7], [j * g * 0.3, -g * 1.3]], 3, heller(c, 0.2));
    const x0 = X0 + rz() * (X1 - X0), y0 = 500 + rz() * 2600, ph = rz() * 6.28;
    ort.jeBild((t) => { const p = Math.sin(t * 1.5 + ph); k.position.set(x0 + Math.sin(t * 0.2 + ph) * 60, y0 + mod(t * 14 + ph * 80, 700) - 350 + p * 14, 0); k.scale.set(1 + p * 0.1, 1 - p * 0.12, 1); });
  }
  blasen(ort, ort.schicht(31, 0.8), { n: 40, groesse: 10, v: 80, bereich: [X0, 200, X1, 4600], seed: 2 });
  blasen(ort, ort.schicht(45, 1), { n: 24, groesse: 18, v: 110, bereich: [X0, 0, X1, 4700], seed: 4 });
  blasen(ort, ort.schicht(86, 1.2), { n: 10, groesse: 34, v: 150, bereich: [X0, 0, X1, 4700], seed: 6, dunst: null });
  flocken(ort, ort.schicht(37, 0.9), { n: 90, bereich: [X0, 100, X1, 4500], v: 14, fall: -9, groesse: 3.2, farbe: 0xcfe8f4, seed: 31, schwank: 18 });
  flocken(ort, ort.schicht(84, 1.15), { n: 36, bereich: [X0, 0, X1, 4500], v: 22, fall: -14, groesse: 5, farbe: 0xdff2fa, seed: 32, schwank: 30 });
  // Vordergrund: Tang und Korallen am unteren Rand
  const s84 = ort.schicht(83, 1.12), m84 = s84.maler({ kontur: 5 });
  for (let i = 0; i < 8; i++) tang(m84, X0 + rz() * (X1 - X0), -150 - rz() * 40, 330 + rz() * 200, 0x2a6a5a, i + 200, 5, 30);
  for (let i = 0; i < 5; i++) hirn(m84, X0 + 150 + i * 700 + rz() * 100, -190, 90 + rz() * 50, [ROSA, PFIRSICH][i % 2], 5);

  return ort.fertig({
    mitte: [540, BO], platz: [540, BO], platzVorn: [540, 330], links: [160, BO], rechts: [930, BO], podest: [PX, BO + 134],
    wurzelsitz: [WS, BO + 112], wurzel: [WS, BO], wald: [1900, BO], stamm: [stammX, BO],
    abstieg0: [850, 4300], abstieg1: [850, 700], oberflaeche: [850, OB], stadt: [540, 800], tor: [540, 1100],
  });
}
