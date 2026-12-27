// schwerter.js – Einzelschwerter im Comic-Stil (flach 2D), je mit und ohne Scheide.
//   erstelleSchwert(stil, typ, { x, y, massstab, dreh, scheide }) → { wurzel, griff:[x,y], spitze:[x,y], knochen, drehe, aktualisiere, bruch(k) }
//   zeichneSchwert(b, eltern, typ, { bei:[x,y], L, scheide, name, winkel }) → baut das Schwert in eine vorhandene Figur (z. B. in eine Hand)
// typ: wado | kitetsu | yubashiri | shusui | enma | bokken | messer_mihawk | yoru | zerbrochen
// Längen (Fassung 2): KAT.lang = Klingenlänge × Faktor (kitetsu 1.1), KAT.gr = Gesamtgröße (enma 1.15: Flammen-Hamon, Blüten-Stichblatt, Muster-Scheide).
// scheide: false = blanke Klinge · true = Schwert steckt in der Scheide · 'leer' = nur die leere Scheide
// Schwert-Koordinaten: Griffmitte = Nullpunkt (Griffpunkt für die Hand), Klinge zeigt nach oben (+y), Schneide rechts.
import { kapsel, ellipse, strich } from '../flach2d/form2d.js';
import { Bau2D, lage, objekt, mische, zuf, schneide, rechteck, bogen } from './sonder_hilfe.js';

export const SCHWERT_TYPEN = ['wado', 'kitetsu', 'yubashiri', 'shusui', 'enma', 'bokken', 'messer_mihawk', 'yoru', 'zerbrochen'];

const GOLD = 0xc9a23a, GOLD_D = 0x8c6e22, METALL = 0xb9bcc4, DUNKEL = 0x34343c, STAHL = 0xdfe3ec, STAHL_D = 0xaab0be;
const KAT = {
  wado:      { scheide: 0xf2efe8, ito: 0xf6f4ee, same: 0xcfc9b8, tsuba: [0, 0, GOLD, GOLD_D], klinge: [STAHL, 0xffffff, 'welle'], kappe: 0x2a2a2e, deko: 'linie' },
  kitetsu:   { lang: 1.1, scheide: 0x8e1b22, ito: 0x7d1a20, same: 0x26181a, tsuba: [4, 0.16, GOLD, 0x5e4a1e], klinge: [STAHL, 0xffffff, 'zacken'], kappe: 0x241416, deko: 'baender' },
  yubashiri: { scheide: 0x1b1b20, ito: 0x1c1c22, same: 0xb89a4a, tsuba: [0, 0, 0x2c2c30, GOLD], klinge: [STAHL, 0xffffff, 'gerade'], kappe: GOLD_D, deko: 'ringe' },
  shusui:    { scheide: 0x1a1a1f, ito: 0x8a1c24, same: 0x141418, tsuba: [5, 0.26, GOLD, 0x6e5518], klinge: [0x1c1c22, 0xb3202a, 'welle'], kappe: GOLD_D, deko: 'blueten' },
  enma:      { gr: 1.15, lang: 1.04, breit: [12, 10], tsubaR: [41, 22], scheide: 0x1d1830, ito: 0x7a4fc0, same: 0x15121c, tsuba: [5, 0.3, GOLD, 0x6e5518], klinge: [STAHL, 0x8f6ad0, 'flamme'], kappe: GOLD_D, deko: 'enma' },
  zerbrochen:{ scheide: 0x3a3530, ito: 0x3b3f4a, same: 0xa9a08a, tsuba: [0, 0, METALL, 0x6a6c74], klinge: [STAHL, 0xffffff, 'gerade'], kappe: DUNKEL, deko: 'linie' },
};
const BL0 = 500, Y0 = 97, KR = 30;                      // Klingenlänge, Klingenanfang über der Griffmitte, Krümmung
let BL = BL0;                                           // je Typ: BL0 × KAT.lang (nur während zeichneSchwert gesetzt). KAT.gr = Gesamtgröße (alles, auch Griff)
const cx = (d) => -KR * (BL / BL0) * (d / BL) ** 2;                   // Krümmung zum Klingenrücken (links)

function klingenForm(r0, r1, len = BL, n = 16, spitz = true) {
  const A = [], B = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, d = len * k, r = mische(r0, r1, k);
    const e = spitz && k > 0.86 ? r - 2 * r * ((k - 0.86) / 0.14) ** 2 : r;
    A.push([cx(d) - r, Y0 + d]); B.push([cx(d) + e, Y0 + d]);
  }
  return [...A, ...B.reverse()];
}
function scheidenForm(r, len = BL + 22) {
  const A = [], B = [], n = 14;
  for (let i = 0; i <= n; i++) { const d = 4 + (len - 4) * (i / n); A.push([cx(d) - r, Y0 + d]); B.push([cx(d) + r, Y0 + d]); }
  const kap = bogen(cx(len), Y0 + len, r, Math.PI, 0, 8).slice(1, -1);
  return [...A, ...kap, ...B.reverse()];
}
function tsubaForm(c, rx, ry, lappen, tiefe, n = 56) {
  const p = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = 1 - tiefe * (0.5 - 0.5 * Math.cos(lappen * (a - Math.PI / 2))); p.push([c[0] + rx * r * Math.cos(a), c[1] + ry * r * Math.sin(a)]); }
  return p;
}

/** Schwert in eine vorhandene Figur bauen. Liefert { knochen, griff, spitze } in Ruhe-Koordinaten der Figur. */
export function zeichneSchwert(b, eltern, typ, opt = {}) {
  const O = opt.bei ?? (eltern?.userData.rest ?? [0, 0]), L = opt.L ?? 20, sch = opt.scheide ?? false;
  const kn = b.knochen(opt.name ?? 'schwert', eltern, O);
  const S0 = KAT[typ], g = S0?.gr ?? 1;
  BL = BL0 * (S0?.lang ?? 1);
  const w = (x, y) => [O[0] + x * g, O[1] + y * g], W = (pts) => pts.map(([x, y]) => w(x, y));
  const P = (d, q = 0) => w(cx(d) + q, Y0 + d);
  let spitze = w(cx(BL) - 9, Y0 + BL), teile = null;
  if (typ === 'bokken') spitze = bokken(b, kn, w, W, L);
  else if (typ === 'messer_mihawk') spitze = messer(b, kn, w, W, L, sch);
  else if (typ === 'yoru') spitze = yoru(b, kn, w, W, L);
  else {
    const S = KAT[typ] ?? KAT.wado, [kf, hf, hart] = S.klinge, dunkel = typ === 'shusui';
    // ----- Klinge (blank) oder Scheide -----
    if (sch === false) {
      if (typ === 'zerbrochen') teile = splitter(b, kn, W, P, L, kf);
      else {
        const kl = b.teil(kn, W(klingenForm(...(S.breit ?? [10, 8.5]))), { farbe: kf, L, kontur: 0.75, schatten: true, kante: 2.4 });
        klingenDeko(b, kl, P, hf, hart, dunkel, g);
      }
      b.teil(kn, W(rechteck(-11.5, Y0 - 3, 11.5, Y0 + 17)), { farbe: GOLD, L: L + 0.1, kontur: 0.6 });                 // Habaki (Klingenzwinge)
    } else {
      const sc = b.teil(kn, W(scheidenForm(13.5)), { farbe: S.scheide, L, kontur: 0.9, schatten: true, kante: 3 });
      scheidenDeko(b, kn, sc, P, W, S, L, g);
    }
    if (sch !== 'leer') {
      // ----- Griff: Rochenleder, gekreuzte Wicklung (Rauten), Zwinge, Knauf -----
      const gr = b.teil(kn, kapsel(w(0, -82), w(0, 84), 12 * g, 12.6 * g), { farbe: S.same, L: L + 0.3, kontur: 0.9, schatten: true, kante: 2.6 });
      for (let y = 76; y > -80; y -= 19) {
        b.clip(gr, strich([w(-15, y), w(15, y - 19)], 7.4 * g), S.ito);
        b.clip(gr, strich([w(15, y), w(-15, y - 19)], 7.4 * g), S.ito);
      }
      b.teil(kn, W(rechteck(-13.5, 72, 13.5, 86)), { farbe: typ === 'wado' ? 0xe9e4d6 : METALL, L: L + 0.32, kontur: 0.6 });   // Fuchi
      const ka = b.teil(kn, kapsel(w(0, -80), w(0, -92), 13 * g, 11 * g), { farbe: S.kappe, L: L + 0.32, kontur: 0.8 });       // Kashira
      b.clip(ka, strich([w(-12, -84), w(12, -84)], 2.4), typ === 'wado' ? 0x8a8a90 : GOLD);
      // ----- Stichblatt (Tsuba), leicht von oben gesehen, damit die Form zu erkennen ist -----
      const [lap, tief, tf, ti] = S.tsuba;
      const [trx, tryy] = S.tsubaR ?? [33, lap ? 15 : 12.5], tq = trx / 33, tqy = tryy / (lap ? 15 : 12.5);
      const ts = b.teil(kn, W(tsubaForm([0, 90], trx, tryy, lap, tief)), { farbe: tf, L: L + 0.4, kontur: 0.85, schatten: true, kante: 2.2 });
      b.clip(ts, W(tsubaForm([0, 91], 25 * tq, 7.6 * tqy, lap, tief * 0.8)), ti);
      b.clip(ts, W(tsubaForm([0, 91.5], 20 * tq, 5.2 * tqy, lap, tief * 0.6)), tf);
      if (S.tsubaR) for (let k = 0; k < lap; k++) {            // Blütenblätter: je eine Ader und ein kleines Loch
        const a = Math.PI / 2 + (k / lap) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
        b.clip(ts, strich([w(c * trx * 0.38, 90 + sn * tryy * 0.38), w(c * trx * 0.9, 90 + sn * tryy * 0.9)], 1.6 * g), ti);
        b.clip(ts, W(ellipse(c * trx * 0.7, 90 + sn * tryy * 0.7, 3.4, 2.2, 0, 8)), 0x1a1a1e);
      }
      b.clip(ts, W(rechteck(-9, 88, 9, 95)), 0x1a1a1e);
    } else {
      b.teil(kn, W(ellipse(0, Y0 + 5, 13.5, 4.2)), { farbe: 0x0e0d10, L: L + 0.05, kontur: 0.7 });                       // offene Mündung der leeren Scheide
    }
  }
  if (opt.winkel != null) kn.rotation.z = opt.winkel;
  BL = BL0;
  return { knochen: kn, griff: O, spitze, teile, typ, bruch: teile ? (k) => bruchSetze(teile, Math.max(0, Math.min(1, k)), O) : null };
}

function klingenDeko(b, kl, P, hf, hart, dunkel, g = 1) {
  const rand = [], n = hart === 'flamme' ? 170 : 60;
  const flam = (d) => { const x = (d / 40) % 1; return x < 0.7 ? (x / 0.7) ** 1.7 : ((1 - x) / 0.3) ** 0.8; };   // Flammenzunge: steigt langsam, fällt steil
  for (let i = 0; i <= n; i++) {
    const d = (BL * 0.93 * i) / n;
    const q = hart === 'welle' ? 2.6 + 2.4 * Math.sin(d / 11) : hart === 'flamme' ? 7.5 - 12.5 * flam(d) - 2.2 * flam(d * 2.3 + 11) : hart === 'zacken' ? 3 + 3.4 * (Math.abs(((d / 20) % 1) - 0.5) * 2 - 0.5) : 3.2;
    rand.push(P(d, q));
  }
  b.clip(kl, [...rand, P(BL * 0.93, 14), P(0, 16)], hf);                                                              // Härtelinie (Hamon) an der Schneide
  if (hart === 'flamme') { b.clip(kl, strich(rand, 1.7 * g), 0x4a2f86); b.clip(kl, strich([P(6, 9.2), P(BL * 0.9, 7.6)], 1.5 * g), 0xd9ccf4); }   // Flammenrand dunkel-violett, heller Schliff an der Schneide
  b.clip(kl, strich([P(4, -3.4), P(BL * 0.9, -3.2)], 1.5), dunkel ? 0x55555f : STAHL_D);                               // Grat
  if (!dunkel) b.clip(kl, strich([P(30, -7), P(BL * 0.55, -7)], 1.6), 0xffffff);                                       // Glanz am Rücken
}

function scheidenDeko(b, kn, sc, P, W, S, L, g = 1) {
  const hell = S.scheide === 0xf2efe8, len = BL + 22;
  if (hell) b.clip(sc, strich([P(26, 6.8), P(len - 40, 6.8)], 3), 0xb9b9b4);
  else if (S.deko !== 'enma') b.clip(sc, strich([P(26, -7), P(len - 60, -7)], 3.4), 0x6d6d78);
  b.clip(sc, [P(2, -17), P(17, -17), P(17, 17), P(2, 17)], hell ? 0x2a2a2e : DUNKEL);                                 // Koiguchi (Mündung)
  if (S.deko === 'baender') for (const d of [120, 132, 300, 312]) b.clip(sc, strich([P(d, -16), P(d, 16)], 5), 0x4a0e14);
  if (S.deko === 'ringe') for (const d of [110, 250, 390]) { b.clip(sc, strich([P(d, -16), P(d, 16)], 7), GOLD); b.clip(sc, strich([P(d + 6, -16), P(d + 6, 16)], 1.6), GOLD_D); }
  if (S.deko === 'blueten') for (let d = 120, i = 0; d < len - 50; d += 74, i++) {                                    // rote Blüten auf Schwarz
    const c = P(d, i % 2 ? 3 : -3);
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 + 0.3; b.clip(sc, ellipse(c[0] + Math.cos(a) * 5, c[1] + Math.sin(a) * 5, 3.4, 3.4, 0, 10), 0xa81e28); }
    b.clip(sc, ellipse(c[0], c[1], 2.2, 2.2, 0, 8), GOLD);
  }
  if (S.deko === 'enma') {                                                                                            // Enma: dunkle Scheide, violette Blüten mit Goldkern, Wolkenkringel, goldene Bänder
    for (let d = 118, i = 0; d < len - 46; d += 50, i++) {
      const c = P(d, i % 2 ? 4.5 : -4.5);
      if (i % 2 === 0) { for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 + 0.3 + i; b.clip(sc, ellipse(c[0] + Math.cos(a) * 5.2 * g, c[1] + Math.sin(a) * 5.2 * g, 3.5 * g, 3.5 * g, 0, 10), 0x9a78e0); } b.clip(sc, ellipse(c[0], c[1], 2.3 * g, 2.3 * g, 0, 8), GOLD); }
      else { b.clip(sc, strich(bogen(c[0], c[1], 6 * g, 0.3, 5.4, 10), 2.2 * g), 0x6d58a8); b.clip(sc, strich(bogen(c[0] + 7 * g, c[1] - 7 * g, 3.6 * g, 2.6, 7, 8), 2 * g), 0x6d58a8); }
    }
    for (const d of [96, len - 34]) { b.clip(sc, strich([P(d, -16), P(d, 16)], 6 * g), GOLD); b.clip(sc, strich([P(d + 5, -16), P(d + 5, 16)], 1.5 * g), GOLD_D); }
    b.clip(sc, strich([P(26, -8.5), P(len - 60, -8.5)], 2.4 * g), 0x4a3f6e);
  }
  if (S.deko === 'wolken') for (let d = 110, i = 0; d < len - 50; d += 62, i++) {                                     // helle Wolkenkringel auf Lila
    const c = P(d, i % 2 ? 4 : -4);
    b.clip(sc, strich(bogen(c[0], c[1], 6.5, 0.3, 5.2, 10), 2.4), 0x9a86cc);
    b.clip(sc, strich(bogen(c[0] + 8, c[1] - 7, 4, 2.6, 7, 8), 2.2), 0x9a86cc);
  }
  for (const d of [58, 76]) b.clip(sc, strich([P(d, -16), P(d, 16)], 3.2), hell ? 0x9a9aa0 : METALL);                  // Ringe der Kordelöse
  b.teil(kn, ellipse(...P(67, -16), 6.5 * g, 5.5 * g), { farbe: hell ? 0xd8d4c8 : METALL, L: L + 0.02, kontur: 0.5 });          // Kurikata (Kordelöse)
  b.teil(kn, [P(len - 30, -14.5), P(len - 30, 14.5), ...bogen(P(len)[0], P(len)[1], 14.5 * g, 0, Math.PI, 8)],
    { farbe: S.kappe === 0x2a2a2e ? 0x2a2a2e : S.kappe, L: L + 0.02, kontur: 0.8 });                                   // Endkappe (Kojiri)
}

// Zerbrochene Klinge: Stumpf bleibt am Griff, der Rest sind Splitter mit eigenen Knochen.
function splitter(b, kn, W, P, L, kf) {
  const ganz = W(klingenForm(10, 8.5)), N = 9, teile = [];
  const schnitt = (i) => { const f = i === 0 ? 0 : i === N + 1 ? 1.02 : 0.2 + (0.8 * (i - 1)) / N + (zuf(i, 5) - 0.5) * 0.04; const a = (zuf(i, 9) - 0.5) * 1.1; return { p: P(BL * f), n: [-Math.sin(a), Math.cos(a)] }; };
  for (let i = 0; i <= N; i++) {
    const u = schnitt(i), o = schnitt(i + 1);
    let pts = ganz;
    if (i > 0) pts = schneide(pts, u.p, u.n);
    if (i < N) pts = schneide(pts, o.p, [-o.n[0], -o.n[1]]);
    if (pts.length < 3) continue;
    const c = pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]);
    const kb = i === 0 ? kn : b.knochen('splitter_' + i, kn, c);
    const t = b.teil(kb, pts, { farbe: kf, L: L + i * 0.001, konturL: L - 1, kontur: 0.7 });
    b.clip(t, [P(0, 3.2), P(BL, 3.2), P(BL, 14), P(0, 14)], 0xffffff);
    b.clip(t, strich([P(4, -3.4), P(BL * 0.95, -3.2)], 1.5), STAHL_D);
    if (i > 0) teile.push({ kn: kb, c, i });
  }
  // kleine Bruchstücke an den Bruchstellen
  for (let j = 0; j < 8; j++) {
    const d = BL * (0.22 + 0.7 * zuf(j, 21)), c = P(d, (zuf(j, 22) - 0.5) * 8), r = 4 + 5 * zuf(j, 23), a = zuf(j, 24) * 6.28;
    const kb = b.knochen('korn_' + j, kn, c);
    b.teil(kb, [0, 2.2, 4.1].map((q) => [c[0] + Math.cos(a + q) * r, c[1] + Math.sin(a + q) * r * 0.7]), { farbe: 0xffffff, L: L - 0.01, kontur: 0.45 });
    kb.scale.setScalar(0.001);
    teile.push({ kn: kb, c, i: 20 + j, korn: true });
  }
  return teile;
}

/** Splitter fliegen: k = 0 ganz, k = 1 weit auseinander (Bogen mit Schwerkraft, drehen sich). */
function bruchSetze(teile, k, O) {
  const mitte = [O[0] + cx(BL0 * 0.55), O[1] + Y0 + BL0 * 0.55];
  for (const { kn, c, i, korn } of teile) {
    const r = kn.userData.rest, pr = kn.parent.userData.rest;
    const a = Math.atan2(c[1] - mitte[1], c[0] - mitte[0]) + (zuf(i, 31) - 0.5) * 1.6 + (c[1] > mitte[1] ? 0 : 0.6);
    const v = (korn ? 520 : 330) * (0.6 + 0.8 * zuf(i, 32)), f = 1 - (1 - k) ** 2;
    const seit = (zuf(i, 35) - 0.5) * 500;
    kn.position.set(r[0] - pr[0] + (Math.cos(a) * v + seit) * f, r[1] - pr[1] + Math.sin(a) * v * f - 520 * k * k, 0);
    kn.rotation.z = (zuf(i, 33) - 0.5) * 9 * k;
    if (korn) kn.scale.setScalar(Math.max(0.001, Math.min(1, k * 8)));
  }
}

function bokken(b, kn, w, W, L) {
  const A = [], B = [], n = 18, len = 610, y0 = -85;
  for (let i = 0; i <= n; i++) {
    const k = i / n, d = len * k, c = -34 * Math.max(0, (d - 150) / (len - 150)) ** 2, r = k < 0.27 ? 12 : mische(12.5, 9.5, (k - 0.27) / 0.73);
    const e = k > 0.93 ? r - 2 * r * ((k - 0.93) / 0.07) ** 1.6 : r;
    A.push([c - r, y0 + d]); B.push([c + e, y0 + d]);
  }
  const t = b.teil(kn, W([...bogen(0, y0, 12, Math.PI, 2 * Math.PI, 6), ...B.slice(1), ...A.reverse().slice(0, -1)]), { farbe: 0xb8864c, L, kontur: 0.9, schatten: true, kante: 3 });
  for (const [x, y1, y2] of [[-4, -60, 120], [3, 60, 300], [-5, 200, 420], [0, 330, 500], [5, -70, 20]])
    b.clip(t, strich([w(x - 34 * Math.max(0, (y1 + 85 - 150) / 460) ** 2, y1), w(x - 34 * Math.max(0, (y2 + 85 - 150) / 460) ** 2, y2)], 1.6), 0x8a5f30);   // Maserung
  b.clip(t, strich([w(-14, 82), w(14, 82)], 2.6), 0x7a5228);                                                           // Absatz Griff/Klinge
  b.clip(t, strich([w(-6, 100), w(-22, 440)], 2), 0xdcb27a);                                                           // Glanz
  return w(-34 - 9, y0 + len);
}

function messer(b, kn, w, W, L, sch) {
  // winziges Kreuz-Messer (Mihawks Anhänger): Griff unten mit Kugel, goldene Kreuz-Parierstange, kurze spitze Klinge
  if (sch) {
    const s = b.teil(kn, W([[-7, 14], [7, 14], [6, 74], [0, 88], [-6, 74]]), { farbe: GOLD, L, kontur: 0.6, schatten: true, kante: 2 });
    b.clip(s, strich([w(-8, 30), w(8, 30)], 3), GOLD_D); b.clip(s, strich([w(-8, 60), w(8, 60)], 3), GOLD_D);
    b.clip(s, ellipse(...w(0, 45), 2.6, 4), 0xa81e28);
  } else {
    const k = b.teil(kn, W([[-6.5, 14], [6.5, 14], [5, 66], [0, 86], [-5, 66]]), { farbe: STAHL, L, kontur: 0.6, schatten: true, kante: 1.8 });
    b.clip(k, strich([w(0, 16), w(0, 80)], 1.3), STAHL_D);
  }
  const p = b.teil(kn, kapsel(w(-22, 11), w(22, 11), 4.6, 4.6), { farbe: GOLD, L: L + 0.02, kontur: 0.6 });               // Parierstange
  b.clip(p, ellipse(...w(0, 11), 3, 3), 0xa81e28);
  for (const s of [-1, 1]) b.teil(kn, ellipse(...w(s * 25, 11), 5.2, 5.2), { farbe: GOLD, L: L + 0.03, kontur: 0.5 });
  const g = b.teil(kn, kapsel(w(0, 8), w(0, -18), 4.6, 4.2), { farbe: 0x2a2a30, L: L + 0.01, kontur: 0.6 });
  for (const y of [2, -5, -12]) b.clip(g, strich([w(-6, y), w(6, y - 3)], 1.6), GOLD);
  b.teil(kn, ellipse(...w(0, -23), 6, 6), { farbe: GOLD, L: L + 0.03, kontur: 0.5 });                                    // Knauf-Kugel
  return w(0, 86);
}

function yoru(b, kn, w, W, L) {
  // Yoru: riesiges schwarzes Schwert in Kreuzform. Griff −170…+170, Parierstange bei +185, Klinge bis +1250.
  const y0 = 205, len = 1050, A = [], B = [], n = 22;
  for (let i = 0; i <= n; i++) {
    const k = i / n, d = len * k, c = -46 * k * k, r = mische(58, 50, k);
    const e = k > 0.84 ? r - 2 * r * ((k - 0.84) / 0.16) ** 1.5 : r + 8 * Math.sin(k * Math.PI) ;
    A.push([c - r * 0.8, y0 + d]); B.push([c + e, y0 + d]);
  }
  const P = (k, q) => w(-46 * k * k + q, y0 + len * k);
  const kl = b.teil(kn, W([...A, ...B.reverse()]), { farbe: 0x17171c, L, kontur: 1, schatten: true, rand: true });
  const rand = []; for (let i = 0; i <= 50; i++) { const k = (i / 50) * 0.93; rand.push(P(k, 30 + 8 * Math.sin(k * Math.PI) + 5 * Math.sin(k * 60))); }
  b.clip(kl, [...rand, P(0.93, 90), P(0, 90)], 0x4a4658);                                                               // helle Schneide mit Wellen-Härtelinie
  b.clip(kl, strich(rand, 3), 0x8d86a8);
  b.clip(kl, strich([P(0.02, -18), P(0.9, -16)], 3), 0x3a3846);                                                        // Hohlkehle
  for (let i = 0; i < 6; i++) b.clip(kl, strich(bogen(...P(0.1 + i * 0.13, -2), 13, 0.4, 5.2, 10), 2.4), 0x39374a);     // Ziermuster auf der Klinge
  // Parierstange: goldenes Kreuz mit geschwungenen Enden und Edelsteinen
  const st = b.teil(kn, W([[-200, 176], [-150, 168], [-40, 170], [40, 170], [150, 168], [200, 176], [210, 196], [150, 204], [40, 200], [-40, 200], [-150, 204], [-210, 196]]),
    { farbe: GOLD, L: L + 0.2, glatt: 1, kontur: 0.95, schatten: true });
  for (const s of [-1, 1]) {
    b.teil(kn, ellipse(...w(s * 214, 187), 17, 17), { farbe: GOLD, L: L + 0.21, kontur: 0.8, schatten: true });
    b.teil(kn, ellipse(...w(s * 214, 187), 7.5, 7.5), { farbe: s < 0 ? 0xa81e28 : 0x2a5fb0, L: L + 0.22, kontur: 0.45 });
    b.clip(st, strich([w(s * 60, 172), w(s * 190, 180)], 3), GOLD_D);
    for (const x of [90, 130]) b.clip(st, ellipse(...w(s * x, 188), 6, 6), 0x1f7a4a);
  }
  const mi = b.teil(kn, ellipse(...w(0, 187), 34, 30), { farbe: GOLD, L: L + 0.23, kontur: 0.85, schatten: true });        // Mittelstück
  b.clip(mi, ellipse(...w(0, 187), 22, 19), GOLD_D); b.clip(mi, ellipse(...w(0, 187), 12, 11), 0xa81e28);
  // Griff: dunkle Wicklung mit Goldbändern, Knauf mit Kugel
  const g = b.teil(kn, kapsel(w(0, -160), w(0, 166), 21, 23), { farbe: 0x1d1d24, L: L + 0.1, kontur: 0.95, schatten: true, rand: true });
  for (let y = 150; y > -150; y -= 34) { b.clip(g, strich([w(-26, y), w(26, y - 34)], 9), 0x3b3350); b.clip(g, strich([w(26, y), w(-26, y - 34)], 9), 0x3b3350); }
  for (const y of [-120, 0, 120]) b.clip(g, strich([w(-26, y), w(26, y)], 8), GOLD);
  b.teil(kn, W([[-26, -178], [26, -178], [20, -150], [-20, -150]]), { farbe: GOLD, L: L + 0.12, kontur: 0.8, schatten: true });
  b.teil(kn, ellipse(...w(0, -198), 22, 22), { farbe: GOLD, L: L + 0.13, kontur: 0.85, schatten: true });
  b.teil(kn, ellipse(...w(0, -198), 9, 9), { farbe: 0x2a5fb0, L: L + 0.14, kontur: 0.45 });
  return w(-46 - 40, y0 + len);
}

/** Einzelschwert als eigenes Objekt. griff/spitze in Koordinaten der wurzel (vor Lage/Maßstab der Szene). */
export function erstelleSchwert(stil, typ = 'wado', opt = {}) {
  const b = new Bau2D(stil);
  const s = zeichneSchwert(b, null, typ, { bei: [0, 0], L: 20, scheide: opt.scheide ?? false, name: 'schwert' });
  lage(b.wurzel, opt);
  const o = objekt(b, {
    typ, griff: [0, 0], spitze: s.spitze, scheide: opt.scheide ?? false,
    /** nur typ 'zerbrochen' (ohne Scheide): 0 = ganz, 1 = Splitter weit geflogen */
    bruch(k) { if (s.teile) bruchSetze(s.teile, Math.max(0, Math.min(1, k)), [0, 0]); b.aktualisiere(); return o; },
  });
  o.aktualisiere();
  return o;
}
