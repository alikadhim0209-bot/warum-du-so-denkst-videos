// t4_dressrosa.js – Dressrosa (Spielzeug-Insel): bunte Häuser mit Rundfenstern, riesige Bauklötze mit Buchstaben, Spielzeugsoldat,
// Aufziehschlüssel auf dem Dach, Kolosseum in der Ferne, Ballons, rosa Marionettenfäden von oben, Pflasterplatz. (ruffygeboren01, T4)
// boden = 420.  Anker: mitte [540,420], links [220,420], rechts [860,420], kolosseum [1500,760], faeden [540,2300]
// Optionen: faeden: 1 (Standard) = Fäden von oben zu den Marionetten-Passanten im Hintergrund; zeit: 'tag' (Standard)
// Bewegt: Wolken, Vögel, Fäden schwingen, Marionetten-Passanten gehen ruckelig an Fäden, Ballons schweben, Fahnen wehen, Konfetti fällt, Schlüssel dreht sich.
import { Ort, himmel, wolkenZug, voegel, huegel, rauch, treiben, fahne, stein, schrift, maennchen, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

const PASTELL = [0xf08a9c, 0xf6c25a, 0x6ac4c0, 0xa88ad8, 0xf09a5a, 0x7ab8e8, 0xf4e08a, 0x8ad08a];
const mod = (a, n) => ((a % n) + n) % n;

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 2400, hoehe: 2800, boden: 420, y0: -300 });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, DU = 0xf8d6c0, rz = zufall(124);
  // ---- Himmel ----
  const s0 = ort.schicht(0, 0.08), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 200, X1 + 200, 800, 2800, [0xfde8c0, 0xfbd2aa, 0xf6b8a6, 0xe0a0c0, 0xb0a0dc, 0x8a8ad0]);
  m0.flach(ellipse(1750, 1500, 210, 210, 0, 40), 0xffffff, { alpha: 0.2 }); m0.flach(ellipse(1750, 1500, 110, 110, 0, 40), 0xfff2c8);
  wolkenZug(ort, ort.schicht(3, 0.14), [
    { x: -200, y: 1900, b: 460, h: 120, v: 13, seed: 2 }, { x: 700, y: 1640, b: 520, h: 130, v: 17, seed: 5 }, { x: 1300, y: 2100, b: 420, h: 110, v: 11, seed: 7 },
    { x: 1900, y: 1760, b: 480, h: 120, v: 15, seed: 13 }, { x: 300, y: 2300, b: 380, h: 90, v: 19, seed: 3 },
  ], { farbe: 0xfff0ea, schattenFarbe: 0xe8a8b8, kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.22), { n: 5, y0: 1500, y1: 2000, groesse: 24, v: 60, kontur: 2, seed: 8 });
  // ---- Kolosseum und ferne Türme (Parallaxe 0,3) ----
  const s2 = ort.schicht(10, 0.3), m2 = s2.maler({ kontur: 2.5, dunst: [DU, 0.45] });
  huegel(m2, (x) => 560 + 90 * Math.sin(x * 0.004 + 1), X0, X1, 300, 0xb8a0a8);
  const KX = 1500, KY = 640;
  m2.teil([[KX - 420, KY], [KX + 420, KY], [KX + 390, KY + 230], [KX - 390, KY + 230]], 0xe6c4a4, { kontur: 3, schatten: 10 });
  m2.teil(ellipse(KX, KY + 230, 390, 52, 0, 40), 0xc8a284, { kontur: 3 });
  for (let i = 0; i < 9; i++) { const x = KX - 340 + i * 85; m2.teil([[x - 24, KY + 10], [x + 24, KY + 10], [x + 24, KY + 120], [x + 12, KY + 150], [x - 12, KY + 150], [x - 24, KY + 120]], 0x6a4a5a, { kontur: 2 }); }
  for (let i = 0; i < 9; i++) { const x = KX - 340 + i * 85; m2.teil([[x - 20, KY + 140], [x + 20, KY + 140], [x + 20, KY + 215], [x - 20, KY + 215]], 0xf0d4b4, { kontur: 1.8 }); }
  for (const x of [KX - 400, KX - 130, KX + 130, KX + 400]) { m2.rechteck(x - 8, KY + 230, 16, 150, 0x8a6a64, { kontur: 2.5 }); m2.teil([[x + 4, KY + 380], [x + 4, KY + 300], [x + 70, KY + 340]], [0xf08a9c, 0xf6c25a][(x | 0) & 1], { kontur: 2 }); }
  for (const [x, h, c] of [[300, 480, 0xf09a5a], [700, 360, 0x7ab8e8], [980, 540, 0xa88ad8]]) {                                 // ferne Türme mit Zwiebeldach
    m2.rechteck(x - 50, 520, 100, h, mische(c, 0xe8d0d4, 0.45), { kontur: 2.5 }); m2.teil([[x - 64, 520 + h], [x + 64, 520 + h], [x + 40, 520 + h + 90], [x, 520 + h + 190], [x - 40, 520 + h + 90]], c, { kontur: 2.5, glatt: 1 });
  }
  // ---- Häuserreihe (Parallaxe 0,55) ----
  const s3 = ort.schicht(14, 0.55), m3 = s3.maler({ kontur: 3, dunst: [DU, 0.12] });
  const GY = 470;
  const haus = (m, x, w, h, c, dach, i) => {
    m.rechteck(x - w / 2, GY, w, h, c, { kontur: 3, schatten: 10 });
    m.flach(R(x - w / 2, GY + h * 0.7, x + w / 2, GY + h), dunkler(c, 0.2), { art: 2 });
    const rows = Math.max(1, Math.floor(h / 160)), cols = w > 190 ? 2 : 1;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const fx = x + (cols === 1 ? 0 : (q - 0.5) * w * 0.5), fy = GY + 110 + r * 150;
      if (r === 0 && q === 0 && i % 2) { m.rechteck(fx - 24, GY, 48, 96, dunkler(c, 0.5), { kontur: 2.5 }); m.teil(ellipse(fx, GY + 96, 24, 20, 0, 14), dunkler(c, 0.5), { kontur: 2.5 }); continue; }
      m.rechteck(fx - 22, fy, 44, 56, 0xfdf3c8, { kontur: 2.5 }); m.teil(ellipse(fx, fy + 56, 22, 18, 0, 14), 0xfdf3c8, { kontur: 2.5 });
      m.linie([[fx, fy], [fx, fy + 74]], 2, dunkler(c, 0.5)); m.linie([[fx - 22, fy + 30], [fx + 22, fy + 30]], 2, dunkler(c, 0.5));
    }
    m.teil([[x - w / 2 - 14, GY + h], [x + w / 2 + 14, GY + h], [x + w * 0.3, GY + h + w * 0.34], [x, GY + h + w * 0.42], [x - w * 0.3, GY + h + w * 0.34]], dach, { kontur: 3, schatten: 10, glatt: 1 });
    m.rechteck(x + w * 0.2, GY + h + w * 0.18, 26, 64, dunkler(dach, 0.25), { kontur: 2.5 });
  };
  const xs = [-100, 140, 420, 700, 980, 1280, 1560, 1840, 2120];
  xs.forEach((x, i) => haus(m3, x, 190 + (i % 3) * 36, 300 + ((i * 97) % 5) * 60, PASTELL[i % PASTELL.length], PASTELL[(i + 3) % PASTELL.length], i));
  // Spielzeug auf den Dächern: Aufziehschlüssel (dreht sich), Soldat-Statue
  const sk = s3.maler({ kontur: 3, dunst: [DU, 0.12] });
  sk.rechteck(-6, 0, 12, 110, 0xd9a63e, { kontur: 3 });
  sk.teil(ellipse(-52, 120, 46, 30, 0, 18), 0xd9a63e, { kontur: 3 }); sk.teil(ellipse(52, 120, 46, 30, 0, 18), 0xd9a63e, { kontur: 3 });
  sk.flach(ellipse(-52, 120, 22, 12, 0, 14), 0xf6d56a); sk.flach(ellipse(52, 120, 22, 12, 0, 14), 0xf6d56a);
  ort.jeBild((t) => { sk.mesh.position.set(700, 905, 0); sk.mesh.scale.x = Math.cos(t * 1.4); });
  // ---- Bauklötze, Soldat, Kreisel (Mitte vorn hinten, Parallaxe 0,8) ----
  const s4 = ort.schicht(24, 0.8), m4 = s4.maler({ kontur: 3.5 });
  const klotz = (x, y, w, c, z) => { m4.rechteck(x, y, w, w, c, { kontur: 3.5, schatten: 10 }); m4.flach(R(x, y + w * 0.78, x + w, y + w), dunkler(c, 0.25), { art: 2 }); schrift(m4, z, x + w / 2, y + w * 0.25, w * 0.5, 0xffffff, { w: w * 0.08 }); };
  klotz(-120, 440, 150, 0xf08a9c, 'A'); klotz(40, 440, 150, 0x6ac4c0, 'B'); klotz(-40, 590, 150, 0xf6c25a, 'H');
  klotz(1990, 440, 170, 0xa88ad8, 'D'); klotz(2170, 440, 150, 0xf09a5a, 'E');
  m4.teil([[1250, 440], [1250, 760], [1330, 760], [1330, 440]], 0x2f4fa8, { kontur: 3.5, schatten: 8 });                     // Spielzeugsoldat
  m4.rechteck(1236, 640, 108, 24, 0xd9b24a, { kontur: 3 }); m4.teil(ellipse(1290, 820, 46, 46, 0, 20), 0xf2c7a0, { kontur: 3.5 });
  m4.teil([[1244, 840], [1336, 840], [1326, 960], [1254, 960]], 0x1c1c26, { kontur: 3.5 }); m4.rechteck(1250, 852, 80, 14, 0xd9b24a, { kontur: 2 });
  m4.teil(ellipse(1290, 818, 8, 6, 0, 8), 0x15131a);
  // ---- Platz (Pflaster, Boden vorn) ----
  const s5 = ort.schicht(30, 1), m5 = s5.maler({ kontur: 4 });
  const gf = (x) => 440 + 14 * Math.sin(x * 0.005) + 8 * Math.sin(x * 0.019);
  huegel(m5, gf, X0, X1, -500, 0xe6b890, { kontur: 3.5 });
  m5.flach([[X0, gf(X0) - 90], [X1, gf(X1) - 90], [X1, gf(X1) - 40], [X0, gf(X0) - 40]], 0xd4a07c, { art: 2 });
  for (let r = 0; r < 6; r++) for (let q = 0; q < 46; q++) { const x = X0 + q * 62 + (r % 2) * 31, y = 400 - r * 120; if (y < 0 && r > 3) continue; m5.teil([[x, y], [x + 54, y], [x + 54, y - 40], [x, y - 40]], mische(0xe6b890, [0xf0cfa4, 0xd49e78, 0xe8a894][(q + r) % 3], 0.5), { kontur: 1.6 }); }
  for (const [x, y, w] of [[200, 120, 70], [900, 180, 56], [1600, 140, 80]]) stein(m5, x, y, w, w * 0.6, 0xc89a78, { kontur: 2.5 });
  // ---- Marionetten-Passanten an Fäden ----
  const sf = ort.schicht(36, 0.85), mf = sf.maler({ kontur: 2 });
  const fadenFarbe = 0xffe6f0;
  if (opt.faeden !== 0) {
    const PUP = [[-40, 0xf08a9c], [330, 0x6ac4c0], [640, 0xf6c25a], [1180, 0xa88ad8], [1480, 0xf09a5a], [1760, 0x7ab8e8], [2060, 0x8ad08a]];
    PUP.forEach(([x, c], i) => {
      maennchen(ort, sf, x, GY - 10, 360, { hemd: c, hose: dunkler(c, 0.3), hut: i % 2 ? 0xf6c25a : null, tun: i % 3 === 0 ? 'stehen' : 'gehen', weg: 180, tempo: 0.8 + (i % 3) * 0.1, phase: i * 1.7, kontur: 2.2, dunst: [DU, 0.1] });
    });
    const fm = sf.maler({ kontur: 0 });
    fm.wiege((x, y) => [Math.max(0, (y - 900) / 1500) * 16, 0, x * 0.01, 1.4]);
    for (const [x] of PUP) { for (const dx of [-30, 0, 30]) fm.linie([[x + dx * 0.4, GY + 360], [x + dx * 3, 2800]], 2.2, fadenFarbe, { alpha: 0.85 }); }
    for (let i = 0; i < 10; i++) { const x = X0 + rz() * (X1 - X0); fm.linie([[x, 800], [x + 80 * (rz() - 0.5), 2800]], 1.8, fadenFarbe, { alpha: 0.5 }); }
  }
  // ---- Ballons, Fahnen, Konfetti ----
  const sb = ort.schicht(38, 0.9);
  [[260, 1150, 0xf08a9c], [330, 1240, 0xf6c25a], [1650, 1100, 0x6ac4c0], [1730, 1220, 0xa88ad8], [980, 1300, 0xf09a5a]].forEach(([x, y, c], i) => {
    const k = sb.knoten(), mb = sb.maler({ eltern: k, kontur: 2.5 });
    mb.teil(ellipse(0, 0, 42, 52, 0, 22), c, { kontur: 3, schatten: 8 }); mb.flach(ellipse(-14, 16, 8, 12, 0, 10), 0xffffff, { alpha: 0.7 }); mb.flach([[-8, -50], [8, -50], [0, -62]], dunkler(c, 0.2));
    mb.linie([[0, -52], [4, -180], [-2, -300]], 2, 0xffffff);
    ort.jeBild((t) => k.position.set(x + Math.sin(t * 0.5 + i) * 14, y + Math.sin(t * 0.7 + i * 2) * 20, 0));
  });
  treiben(ort, ort.schicht(86, 1.1), { n: 14, bereich: [ort.x0, 300, ort.x1, 1800], farben: [0xf08a9c, 0xf6c25a, 0x6ac4c0, 0xa88ad8], groesse: 16, v: 80, fall: 50, seed: 6 });
  rauch(ort, s3, 440, 1110, { groesse: 0.7, hoehe: 260, drift: 50, dauer: 7, n: 4, dunst: [DU, 0.12] });
  // ---- Vordergrund: Bunte Blumenkästen unten ----
  const sv = ort.schicht(84, 1.12), mv = sv.maler({ kontur: 4.5 });
  for (let i = 0; i < 6; i++) { const x = X0 + 100 + i * 460, c = PASTELL[i % PASTELL.length]; mv.teil([[x, -60], [x + 120, -60], [x + 108, 40], [x + 12, 40]], dunkler(c, 0.1), { kontur: 4.5, schatten: 8 }); for (let q = 0; q < 4; q++) mv.teil(ellipse(x + 20 + q * 28, 58, 18, 18, 0, 10), PASTELL[(i + q + 2) % PASTELL.length], { kontur: 3 }); }
  return ort.fertig({ mitte: [540, 420], links: [220, 420], rechts: [860, 420], kolosseum: [KX, KY], faeden: [540, 2300] });
}
void heller;
