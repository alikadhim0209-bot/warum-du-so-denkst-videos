// dorf.js – Dorf Shimotsuki (East Blue): Reisterrassen, Bambushain, Häuser, Weg zum Dojo auf dem Hügel, Berge, Meer.
// opt.zeit: tag | abend.  Anker: weg_start, weg_mitte, dojo_tor, dojo_tuer, haus_links, haus_rechts, feld
// Bewegung: Wolken ziehen, Vögel fliegen, Segelboot fährt, Bambus/Bäume/Gras/Reis wiegen, Wasser glitzert, Fahne am Dojo
// flattert, Rauch steigt aus zwei Häusern, Bauer hackt im Reisfeld, zweiter Bauer geht den Feldrand entlang, Blätter treiben.
import { Ort, himmel, wolkenZug, voegel, berge, huegel, grasKante, bueschel, bambus, baum, hausJP, dojoHaus, rauch, treiben, figurHackt, figurGeht,
  blume, stein, weg, fahne, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export function baue(b, opt = {}) {
  const abend = opt.zeit === 'abend';
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 400, ton: abend ? [0xe87a4c, 0.2] : null });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, DU = abend ? 0xf2b494 : 0xd2e4ee;
  const licht = abend ? 0xffdc78 : 0xf4eeda;

  // ---- Himmel, Sonne ----
  const s0 = ort.schicht(0, 0.08), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 200, X1 + 200, 900, 2600, abend ? [0xfde2a8, 0xf9c08e, 0xef9f88, 0xcc8ea4, 0x9d84b4] : [0xe2f1f4, 0xc8e6f2, 0xaedaf0, 0x96caea, 0x80bae2]);
  const so = abend ? [300, 1400, 120] : [170, 1790, 74];
  m0.flach(ellipse(so[0], so[1], so[2] * 1.9, so[2] * 1.9, 0, 40), 0xffffff, { alpha: 0.18 });
  m0.flach(ellipse(so[0], so[1], so[2] * 1.4, so[2] * 1.4, 0, 40), 0xffffff, { alpha: 0.25 });
  m0.flach(ellipse(so[0], so[1], so[2], so[2], 0, 40), abend ? 0xfff0c4 : 0xfffbe6);
  wolkenZug(ort, ort.schicht(3, 0.14), [
    { x: -200, y: 1960, b: 420, h: 110, v: 13, seed: 2 }, { x: 520, y: 1720, b: 520, h: 130, v: 17, seed: 5 },
    { x: 1150, y: 2060, b: 380, h: 100, v: 11, seed: 7 }, { x: 80, y: 1520, b: 300, h: 70, v: 21, seed: 9 },
    { x: 900, y: 1450, b: 260, h: 60, v: 15, seed: 11 }, { x: 1500, y: 1650, b: 440, h: 110, v: 19, seed: 13 },
  ], { farbe: abend ? 0xffe6d2 : 0xffffff, schattenFarbe: abend ? 0xe6a298 : undefined, kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.22), { n: 5, y0: 1480, y1: 1880, groesse: 15, v: 58, kontur: 1.8, seed: 12 });

  // ---- Meer und Berge ----
  const s2 = ort.schicht(10, 0.3), m2 = s2.maler({ kontur: 2.5, dunst: [DU, 0.45] });
  m2.rechteck(X0, 1000, X1 - X0, 300, 0x5fa8d2, {});
  const rz = zufall(17);
  m2.wiege((x) => [14, 0, x * 0.03, 1.6]);
  for (let i = 0; i < 46; i++) { const x = X0 + rz() * (X1 - X0), y = 1120 + rz() * 170, w = 20 + rz() * 60; m2.linie([[x, y], [x + w, y]], 3, 0xffffff); }
  m2.wiege(null);
  const boot = s2.maler({ kontur: 2, dunst: [DU, 0.4] });
  boot.teil([[-26, 0], [26, 0], [20, -12], [-20, -12]], 0x8a5f40); boot.linie([[0, 0], [0, 46]], 3, 0x3a2e28);
  boot.teil([[3, 6], [3, 44], [26, 8]], 0xfdfaf0); boot.teil([[-3, 8], [-3, 38], [-20, 9]], 0xf2ece0);
  ort.jeBild((t) => { boot.mesh.position.set(380 + ((t * 9) % 500), 1262 + Math.sin(t * 1.4) * 2.5, 0); boot.mesh.rotation.z = Math.sin(t * 1.4) * 0.05; });
  const m2b = s2.maler({ kontur: 2.5, dunst: [DU, 0.42] });
  berge(m2b, X0, 330, 1235, 430, 0x7d9cae, { seed: 3, n: 3, schnee: 0xf6f8fa });
  berge(m2b, 800, X1, 1235, 540, 0x84a2a6, { seed: 9, n: 3, schnee: 0xf6f8fa });
  const m2c = s2.maler({ kontur: 2.5, dunst: [DU, 0.28] });
  huegel(m2c, (x) => 1180 + 70 * Math.sin(x * 0.0042 + 2) + (x > 330 && x < 800 ? -90 * Math.sin(((x - 330) / 470) * Math.PI) : 0), X0, X1, 700, 0x8fbc8a);
  for (let i = 0; i < 16; i++) { const x = X0 + 100 + i * 150 + rz() * 60; if (x > 300 && x < 830) continue; m2c.kreis(x, 1215 + 60 * Math.sin(x * 0.0042 + 2), 26 + rz() * 14, 0x74a878, { kontur: 2, schatten: 3, n: 14 }); }

  // ---- Hügel mit Dojo ----
  const s3 = ort.schicht(14, 0.5), m3 = s3.maler({ kontur: 3, dunst: [DU, 0.16] });
  const hf = (x) => 885 + 330 * Math.exp(-(((x - 700) / 500) ** 2)) + 26 * Math.sin(x * 0.006);
  huegel(m3, hf, X0, X1, 500, 0x8cc47c);
  const fl = [[1000, hf(1000) - 14]]; for (let x = 1000; x <= 1500; x += 50) fl.push([x, hf(x) - 14]); for (let x = 1500; x >= 1050; x -= 50) fl.push([x - 120, hf(x) - 160 - (1500 - x) * 0.1]);
  m3.flach(fl, 0x6da862, { art: 2 });
  for (let i = 0; i < 9; i++) { const x = 760 + i * 95 + rz() * 30, y = hf(x) - 60 - rz() * 190; bueschel(m3, x, y, 26, 0x6fae62, { n: 3, kontur: 1.6 }); }
  for (let i = 0; i < 17; i++) {                                                              // Bambushain links
    const x = -520 + i * 52 + rz() * 26, y = hf(x) - 30 - (i % 3) * 22;
    bambus(m3, x, y, 330 + rz() * 190, i % 2 ? 0x86b86a : 0x78aa62, { dicke: 11, seg: 70, kontur: 2, seed: i + 2, amp: 16 });
  }
  baum(m3, 1030, hf(1030) - 6, 270, 0x6fae6a, { seed: 4, kontur: 3 });
  baum(m3, 1190, hf(1190) - 6, 220, 0x7ab870, { seed: 6, kontur: 3 });
  baum(m3, 400, hf(400) - 6, 250, abend ? 0xe8a0a8 : 0xf0b4c0, { seed: 8, kontur: 3 });          // Kirschbaum
  const DJ = [700, hf(700) - 14];
  // Fahnenmast am Dojo
  m3.rechteck(908, hf(915) - 10, 8, 330, 0x6a5040, { kontur: 2.5 });
  fahne(m3, 916, hf(915) + 316, 96, 60, 0xf4f1e8, { kontur: 2.5, amp: 10 });
  const dj = dojoHaus(m3, DJ[0], DJ[1], 380, 150, { kontur: 3, licht });
  // Weg den Hügel hinauf mit Tor
  const wp = weg(m3, [[600, 800], [600, 950], [668, 1000], [640, 1060], [700, 1120], [700, DJ[1] - 6]], 70, 44, 0xdccaa2, { kontur: 2.5 });
  for (let i = 4; i < wp.length - 2; i += 3) { const w = 70 - 26 * (i / wp.length); m3.linie([[wp[i][0] - w * 0.42, wp[i][1]], [wp[i][0] + w * 0.42, wp[i][1]]], 2, 0xa8946c); }
  const TOR = [668, 990];
  for (const s of [-1, 1]) m3.teil([[TOR[0] + s * 62 - 7, TOR[1] - 30], [TOR[0] + s * 62 + 7, TOR[1] - 30], [TOR[0] + s * 56 + 6, TOR[1] + 120], [TOR[0] + s * 56 - 6, TOR[1] + 120]], 0xb4553f, { kontur: 3, schatten: 2.5, schraffur: false });
  m3.rechteck(TOR[0] - 66, TOR[1] + 82, 132, 11, 0xb4553f, { kontur: 3 });
  m3.teil([[TOR[0] - 92, TOR[1] + 132], [TOR[0] - 84, TOR[1] + 116], [TOR[0] + 84, TOR[1] + 116], [TOR[0] + 92, TOR[1] + 132], [TOR[0] + 80, TOR[1] + 136], [TOR[0] - 80, TOR[1] + 136]], 0x3a3236, { kontur: 3 });

  // ---- Reisterrassen ----
  const s4 = ort.schicht(20, 0.72), m4 = s4.maler({ kontur: 3, dunst: [DU, 0.07] });
  const YT = [925, 842, 756, 668], FELD = [0xa8d8c6, 0x9ed07e, 0xb4dccc, 0xa6d486];
  const cf = (i) => (x) => YT[i] + 20 * Math.sin(x * 0.0036 + i * 1.7) + 12 * Math.sin(x * 0.011 + i);
  for (let i = 0; i < 4; i++) {
    const c = cf(i);
    huegel(m4, (x) => c(x) + 20, X0, X1, 300, 0x6f9c5c, { kontur: 3 });
    huegel(m4, c, X0, X1, 300, FELD[i], { kontur: 2 });
    const yU = i < 3 ? YT[i + 1] + 46 : 600, wasser = i % 2 === 0;
    m4.wiege((x) => [wasser ? 9 : 3.5, 0, x * 0.031 + i, wasser ? 1.7 : 2.4]);
    for (let k = 0; k < 3; k++) for (let x = X0 + (k % 2) * 14; x < X1; x += 28) {
      const y = c(x) - 14 - k * ((c(x) - yU) / 3.2);
      if (y < yU) continue;
      m4.linie([[x - 5, y + 9], [x, y], [x + 5, y + 10]], 2.4, wasser ? 0x5f9a62 : 0x5a964e);
      if (wasser && (Math.floor(x / 28) + k) % 4 === 0) m4.linie([[x + 8, y - 6], [x + 26, y - 6]], 2.2, 0xffffff);
    }
    m4.wiege(null);
  }
  // Häuser im Mittelgrund (auf kleinen Erdflecken)
  const hm = (x, y, bb, hh, o) => { m4.flach(ellipse(x, y + 2, bb * 0.85, 13, 0, 24), 0x7fb068); return hausJP(m4, x, y, bb, hh, { kontur: 2.6, licht, ...o }); };
  hm(240, 800, 190, 112, { tuer: -0.4, fenster: [0.55], dach: 0x7a6a5a });
  const h2 = hm(905, 716, 210, 120, { tuer: 0.35, fenster: [-0.55], dach: 0x6f8490 });
  hm(-250, 742, 200, 118, { tuer: 0.2, fenster: [-0.6, 0.75], dach: 0x8a6e5c });
  const h4 = hm(1330, 800, 190, 112, { tuer: -0.3, fenster: [0.6], dach: 0x70808f });
  rauch(ort, s4, 905 + 30, 716 + 195, { groesse: 0.7, hoehe: 250, drift: 45, dauer: 7, n: 7, dunst: [DU, 0.07] });
  rauch(ort, s4, -250 + 40, 742 + 190, { groesse: 0.5, hoehe: 200, drift: 80, dauer: 8, n: 5, dunst: [DU, 0.07] });
  weg(m4, [[575, 560], [600, 640], [500, 735], [590, 830], [600, 945]], 150, 72, 0xdccaa2, { kontur: 3 });
  figurHackt(ort, s4, ort.figur('dorf_a', 21, 0.72, { x: 730, y: 792, massstab: 0.06, aendern: { hut: { art: 'strohhut', farbe: 0xe6cf88, band: 0x8a6a3a } } }), { seed: 3, schatten: s4 });            // Bauer hackt im Reisfeld
  figurGeht(ort, ort.figur('dorf_b', 22, 0.72, { x: 300, y: 706, massstab: 0.058 }), { x0: 300, x1: 480, y: 706, dauer: 7, pause: 2, seed: 5, schatten: s4 });   // Bäuerin geht den Feldrain entlang

  // ---- Vordergrund-Boden mit zwei Häusern ----
  const s5 = ort.schicht(30, 1), m5 = s5.maler({ kontur: 4 });
  const gf = (x) => 590 + 16 * Math.sin(x * 0.005 + 1);
  huegel(m5, gf, X0, X1, -500, 0x9ccb7c, { kontur: 3.5 });
  grasKante(m5, gf, X0, 486, 0x8cc070, { h: 26, schritt: 15, tief: 14, kontur: 2 }); grasKante(m5, gf, 672, X1, 0x8cc070, { h: 26, schritt: 15, tief: 14, kontur: 2, seed: 9 });
  weg(m5, [[540, -340], [540, 120], [515, 330], [565, 500], [578, 606], [580, 650]], 620, 150, 0xe0cea6, { kontur: 3.5 });
  for (let i = 0; i < 26; i++) { const y = -250 + rz() * 800, w = 560 - (y + 300) * 0.42, x = 540 + (rz() - 0.5) * w * 0.8; m5.linie([[x, y], [x + 16 + rz() * 26, y + 2]], 3, 0xbfa97e); if (i % 3 === 0) stein(m5, x + 50, y + 20, 22 + rz() * 16, 10 + rz() * 6, 0xb8b2a6, { kontur: 2.5 }); }
  const hl = hausJP(m5, 30, 566, 350, 215, { tuer: 0.42, fenster: [-0.5], vorhang: 0x9a4a48, licht, dach: 0x6f8490 });
  const hr = hausJP(m5, 1075, 572, 320, 200, { tuer: -0.45, fenster: [0.45], vorhang: 0x3f5f8a, licht, dach: 0x7a6a5a });
  hausJP(m5, -640, 570, 330, 205, { tuer: 0.1, fenster: [-0.7, 0.7], licht, dach: 0x70808f });
  hausJP(m5, 1640, 574, 320, 200, { tuer: 0, fenster: [-0.7, 0.7], licht });
  // Zaun, Steinlaterne, Büsche, Blumen
  const zaun = (xa, xb, y) => { for (let x = xa; x <= xb; x += 46) m5.teil([[x - 6, y], [x + 6, y], [x + 6, y + 62], [x, y + 70], [x - 6, y + 62]], 0xa8845a, { kontur: 3, schatten: 2, schraffur: false }); for (const v of [22, 46]) m5.rechteck(xa - 12, y + v, xb - xa + 24, 9, 0xb8946a, { kontur: 2.5 }); };
  zaun(250, 388, 520); zaun(760, 900, 524);
  const LX = 742, LY = 430;                                                                  // Steinlaterne
  m5.flach(ellipse(LX + 8, LY, 52, 10, 0, 20), 0x6f9c5c);
  m5.rechteck(LX - 30, LY, 60, 14, 0xa8a49a, { kontur: 3 }); m5.rechteck(LX - 11, LY + 14, 22, 70, 0xb4b0a6, { kontur: 3, schatten: 3, gleich: true });
  m5.rechteck(LX - 26, LY + 84, 52, 10, 0xa8a49a, { kontur: 3 }); m5.rechteck(LX - 19, LY + 94, 38, 34, 0xb4b0a6, { kontur: 3 });
  m5.rechteck(LX - 10, LY + 100, 20, 22, abend ? 0xffdc78 : 0x4a4640, { kontur: 2 });
  m5.teil([[LX - 40, LY + 128], [LX + 40, LY + 128], [LX + 10, LY + 158], [LX - 10, LY + 158]], 0x9a968c, { kontur: 3, schatten: 3 });
  m5.kreis(LX, LY + 164, 8, 0xa8a49a, { kontur: 2.5, n: 10 });
  for (const [x, y, g] of [[330, 470, 1], [215, 400, 1.2], [880, 440, 1.1], [985, 380, 1.3], [-120, 430, 1.4], [1290, 450, 1.3], [1500, 380, 1.2], [-380, 380, 1.2]]) bueschel(m5, x, y, 44 * g, 0x7ab868, { kontur: 2.4 });
  for (const [x, y, f] of [[300, 430, 0xf2a0b0], [190, 470, 0xfff2f0], [940, 470, 0xf6d860], [1020, 440, 0xf2a0b0], [-200, 470, 0xfff2f0], [1400, 430, 0xf6d860]]) blume(m5, x, y, 40, f);

  // ---- ganz vorn: hohes Gras und Bambus am Rand ----
  const s6 = ort.schicht(84, 1.12), m6 = s6.maler({ kontur: 4.5 });
  bambus(m6, -70, -340, 2500, 0x6fa45a, { dicke: 46, seg: 300, kontur: 4.5, neig: 0.03, amp: 26, seed: 3, blattMass: 0.5, blattAb: 0.62 });
  bambus(m6, -230, -340, 2300, 0x7ab062, { dicke: 40, seg: 270, kontur: 4.5, neig: -0.02, amp: 22, seed: 5, blattMass: 0.5, blattAb: 0.6 });
  bambus(m6, 1230, -340, 2400, 0x74aa5e, { dicke: 42, seg: 280, kontur: 4.5, neig: -0.03, amp: 24, seed: 7, blattMass: 0.5, blattAb: 0.62 });
  grasKante(m6, (x) => 40 + 30 * Math.sin(x * 0.008) + (Math.abs(x - 540) < 330 ? -90 : 0), X0 - 200, X1 + 200, 0x6aa456, { h: 120, schritt: 32, tief: 600, amp: 24, kontur: 4 });
  treiben(ort, s6, { n: 7, bereich: [ort.x0, 300, ort.x1, 1700], farben: abend ? [0xf2b0b8, 0xf6c8c8] : [0xf6c0cc, 0xfbe0e4, 0xa9c86a], groesse: 22, v: 110, fall: 40 });

  return ort.fertig({ weg_start: [540, 400], weg_mitte: [560, 520], feld: [720, 792], dojo_tor: TOR, dojo_tuer: dj.tuer, dojo: [DJ[0], DJ[1]],
    haus_links: hl.tuer, haus_rechts: hr.tuer });
}
