// kneipe_fuschia.js – Partys Bar in Fuschia (ruffyleben01, Agent o1b): Holzwände mit Balken, Eingangstür mit Hafenblick, vier Bullaugen zum Meer (Wellen, Segel), Vorhänge,
// Theke mit Flaschenregal + geschnitztem Markenschild, Wirtin, Gäste an Tischen, Kellner mit Fass, Hocker, Schatzkiste mit Teufelsfrucht (Ecke), Fässer, Kerzen, Laternen.
// boden = 400, Breite 3600 (x −1260 … 2340). Figuren (Ebene 60+) stehen bei y ≈ 350. Vordergrund Ebene 84 (Fässer/Kiste unten, nur y < 230).
// opt.tuer: 'offen' (Standard) | 'zu' | Zahl t0 = Tür kracht bei Filmzeit t0 auf (davor zu).   opt.leute: false = ohne Hintergrund-Leute.
// Anker: mitte [540,400], tisch [380,400], tisch2 [-800,400], theke [1500,400], tuer [-340,400] (Mitte der Türöffnung), tuer_innen [-200,380], fass [800,400],
//   hocker1 [1180,350] / hocker2 [1360,350] (Sitzfläche y = hocker_y 470), kiste [2050,365] (Schatzkiste), frucht [2060,615], fenster [300,1150], schild [1510,1655] (Markenschild),
//   fenster_tuer [-340,1150], ecke [2050,400].
// Bewegung: Laternen pendeln + flackern, Kerzenflammen, Meer + Segel im Bullauge, Vorhänge wehen, Windmühle vor der Tür dreht, Staub im Lichtstrahl, Wirtin trinkt,
//   Gäste zechen, Kellner trägt Fass, Kistendeckel wippt, Funkeln auf dem Gold, Tür schwingt auf.
import { Ort, fass, kiste, dunkler, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { zeichen } from '../motor/markenzeichen2d.js';
import { mann, mod } from './o1_teile.js';

export function baue(b, opt = {}) {
  const ort = new Ort(b, { breite: 3600, hoehe: 2600, boden: 400 });
  const X0 = ort.x0, X1 = ort.x1, rz = zufall(61), HOLZ = 0xc8975c, HD = 0x8a5f38, BO = 400, tz = opt.tuer ?? 'offen';
  const TX = 380, TX2 = -800, TH0 = -440, TH1 = -240;                       // Tisch 1, Tisch 2, Türöffnung
  // ---------------------------------------------------------------- Wand (hinten)
  const s1 = ort.schicht(8, 0.85), m1 = s1.maler({ kontur: 0 });
  m1.rechteck(X0 - 200, BO, X1 - X0 + 400, 2400, HOLZ, { kontur: 0 });
  for (let x = X0 - 200; x < X1 + 200; x += 96) { m1.linie([[x, BO], [x, 2800]], 4, dunkler(HOLZ, 0.3)); m1.linie([[x + 48, BO + 200 * rz()], [x + 48, BO + 700 + 800 * rz()]], 2, dunkler(HOLZ, 0.18)); }
  m1.rechteck(X0 - 200, BO, X1 - X0 + 400, 120, HD, { kontur: 3 });                                        // Sockelleiste
  for (const y of [980, 1560]) m1.rechteck(X0 - 200, y, X1 - X0 + 400, 38, HD, { kontur: 3, schatten: 4 }); // Querbalken
  for (const x of [-1150, -560, 640, 1990, 2290]) m1.rechteck(x - 26, BO, 52, 2100, 0x6a4628, { kontur: 3, schatten: 5 });   // Stützbalken
  // ---------------------------------------------------------------- Tür-Ausblick (Hafen, sonnig) – hinter dem Türblatt
  m1.rechteck(TH0 - 26, BO, TH1 - TH0 + 52, 790, 0x5a3c22, { kontur: 4 });                                  // Türrahmen
  m1.rechteck(TH0, BO, TH1 - TH0, 760, 0xbfe4f4, { kontur: 0 });                                            // Himmel
  m1.rechteck(TH0, BO, TH1 - TH0, 220, 0xeed9a4, { kontur: 0 });                                            // Sand/Platz
  m1.rechteck(TH0, BO + 220, TH1 - TH0, 56, 0x5fa8d2, { kontur: 0 });                                       // Meer
  m1.linie([[TH0 + 6, BO + 290], [TH0 + 70, BO + 290]], 3, 0xffffff); m1.linie([[TH0 + 120, BO + 250], [TH1 - 8, BO + 250]], 3, 0xffffff);
  m1.rechteck(TH0 - 40, BO + 790, TH1 - TH0 + 80, 36, 0x6a4628, { kontur: 3 }); m1.rechteck(TH0 - 32, BO - 10, TH1 - TH0 + 64, 22, 0x7a6a58, { kontur: 3 });   // Sturz, Schwelle
  const wk = s1.knoten(); wk.position.set(TH0 + 140, BO + 440, 0);                                          // Mini-Windmühle vor der Tür (Flügel drehen)
  const wm = s1.maler({ kontur: 2 }); wm.teil([[TH0 + 122, BO + 275], [TH0 + 158, BO + 275], [TH0 + 150, BO + 440], [TH0 + 130, BO + 440]], 0xf2eee4, { kontur: 2, schatten: 3, schraffur: false });
  wm.teil([[TH0 + 126, BO + 440], [TH0 + 154, BO + 440], [TH0 + 140, BO + 470]], 0xb4553f, { kontur: 2 });
  const wf = s1.maler({ kontur: 1.6, eltern: wk }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; wf.teil([[0, 0], [Math.cos(a) * 50 - Math.sin(a) * 7, Math.sin(a) * 50 + Math.cos(a) * 7], [Math.cos(a) * 50 + Math.sin(a) * 7, Math.sin(a) * 50 - Math.cos(a) * 7]], 0xfdfaf0, { kontur: 1.6 }); }
  ort.jeBild((t) => { wk.rotation.z = -t * 0.9; });
  // ---------------------------------------------------------------- Bullaugen mit Meer (Wellen, Segelboot), Vorhänge
  const FEN = [[-950, 1150], [300, 1150], [980, 1150], [2200, 1250]];
  FEN.forEach(([cx, cy], i) => {
    m1.kreis(cx, cy, 128, 0x5a3c22, { kontur: 4 });
    m1.kreis(cx, cy, 108, 0x8ccbe8, { kontur: 3 });
    m1.flach([[cx - 108, cy], [cx + 108, cy], [cx + 90, cy - 70], [cx - 90, cy - 70]], 0x5fa8d2, { alpha: 1 });
    const wl = s1.maler({ kontur: 0 });                                                                      // Wellenlinien wogen (kürzer als die Sehne, bleiben im Glas)
    wl.wiege((x, y) => [5, 3.5, y * 0.05 + i, 1.3]);
    for (const dy of [-8, -26, -44, -62]) { const half = Math.sqrt(108 * 108 - (dy + 6) * (dy + 6)) - 16; wl.linie([[cx - half, cy + dy], [cx + half * 0.2, cy + dy]], 3, 0xffffff); wl.linie([[cx + half * 0.5, cy + dy - 4], [cx + half, cy + dy - 4]], 3, 0x3c82b8); }
    const sg = s1.maler({ kontur: 1.4 }); sg.wiege(() => [16, 0, i * 2, 0.4]);                               // Segel gleitet langsam
    sg.teil([[cx - 6, cy - 6], [cx + 22, cy - 6], [cx + 2, cy + 40]], 0xfdfaf0, { kontur: 1.4 }); sg.linie([[cx - 8, cy - 8], [cx + 26, cy - 8]], 3, 0x3a2e28);
    m1.linie([[cx, cy - 108], [cx, cy + 108]], 7, 0x5a3c22); m1.linie([[cx - 108, cy], [cx + 108, cy]], 7, 0x5a3c22);   // Fensterkreuz
    m1.flach(ellipse(cx - 40, cy + 50, 20, 12, 0, 12), 0xffffff, { alpha: 0.7 });
    const vh = s1.maler({ kontur: 2.5 }); vh.wiege((x, y) => { const k = Math.max(0, (cy + 190 - y) / 290); return [9 * (1 - k) * (1 - k), 0, x * 0.01 + i, 1.2]; });   // Vorhänge wehen unten
    const vc = i % 2 ? 0xb83c3c : 0x3f6a9a;
    for (const sd of [-1, 1]) { const x = cx + sd * 150; vh.teil([[x - sd * 18, cy + 190], [x + sd * 50, cy + 190], [x + sd * 58, cy - 100], [x - sd * 8, cy - 100]], vc, { kontur: 2.5, schatten: 6, schraffur: false });
      vh.linie([[x + sd * 10, cy + 180], [x + sd * 16, cy - 96]], 2.5, dunkler(vc, 0.3)); }
    m1.linie([[cx - 210, cy + 205], [cx + 210, cy + 205]], 7, 0x3a2a1c);
    m1.kreis(cx - 214, cy + 205, 9, 0xd9b24a, { kontur: 2 }); m1.kreis(cx + 214, cy + 205, 9, 0xd9b24a, { kontur: 2 });
  });
  // ---------------------------------------------------------------- Regale, Karte, Steckbriefe, Markenschild
  const FL = [0x3f8a5a, 0xc8322c, 0xe8c25a, 0x5a8fd2, 0x8a5aa8];
  for (const y of [1010, 1290]) {
    m1.rechteck(1110, y, 800, 22, 0x5a3c22, { kontur: 3, schatten: 3 });
    for (let k = 0; k < 2; k++) m1.teil([[1130 + k * 740, y], [1170 + k * 740, y], [1170 + k * 740, y - 40], [1130 + k * 740, y - 50]], 0x5a3c22, { kontur: 2 });
    for (let i = 0; i < 12; i++) { const x = 1150 + i * 62, h = 90 + 40 * rz(), c = FL[(i + (y > 1100 ? 2 : 0)) % 5]; m1.teil([[x - 14, y + 22], [x + 14, y + 22], [x + 14, y + 22 + h * 0.55], [x + 5, y + 22 + h * 0.75], [x + 5, y + 22 + h], [x - 5, y + 22 + h], [x - 5, y + 22 + h * 0.75], [x - 14, y + 22 + h * 0.55]], c, { kontur: 2.5, schatten: 2, schraffur: false }); m1.rechteck(x - 10, y + 22 + h * 0.2, 20, 22, 0xf3ead2, { kontur: 1.2 }); }
  }
  for (const [x, y, c] of [[-640, 1400, 0xf3ead2], [-520, 1300, 0xeadcb8], [560, 1400, 0xf3ead2], [700, 1300, 0xeadcb8], [820, 1420, 0xf3ead2], [2000, 1700, 0xeadcb8]]) { m1.rechteck(x - 60, y - 80, 120, 160, c, { kontur: 2.5 }); m1.rechteck(x - 40, y - 8, 80, 62, 0xc9b890, { kontur: 1.5 }); m1.kreis(x, y + 30, 12, 0x6a5a40, { kontur: 1 }); m1.linie([[x - 40, y + 60], [x + 40, y + 60]], 3, 0x6a5a40); m1.kreis(x, y + 74, 5, 0x6a5a40, { kontur: 0, n: 6 }); }
  m1.rechteck(-1010, 1500, 260, 180, 0xe8d8a8, { kontur: 3, schatten: 4 });                                      // Seekarte mit Küstenlinie
  m1.teil([[-990, 1540], [-940, 1600], [-900, 1570], [-850, 1630], [-800, 1560], [-790, 1520], [-860, 1520], [-930, 1520]], 0xb8a46a, { kontur: 1.5 });
  m1.linie([[-980, 1670], [-960, 1620], [-900, 1640]], 2.5, 0xc8322c); m1.linie([[-990, 1520], [-780, 1530]], 1.5, 0x8a7a50);
  m1.rechteck(1300, 1570, 420, 190, 0x7a5230, { kontur: 4, schatten: 6 });                                       // Holzbrett fürs Markenschild
  for (const x of [1318, 1702]) m1.kreis(x, 1588, 6, 0x3a3432, { kontur: 0, n: 8 });
  s1.gruppe.add(zeichen(b, { art: 'geschnitzt', x: 1510, y: 1668, breite: 380, ordnung: 5000, licht: 0xf2d6a0 }));
  // ---------------------------------------------------------------- Laternen (pendeln, flackern) + Kerzen
  const lm = [];
  for (const x of [-1100, -300, 110, 620, 1180, 1760, 2100]) { const k = s1.knoten(); k.position.set(x, 1980, 0); const m = s1.maler({ eltern: k, kontur: 3 }); m.linie([[0, 0], [0, -170]], 3, 0x2a2a32); m.teil([[-28, -170], [28, -170], [34, -250], [-34, -250]], 0xe8b84a, { kontur: 3 }); m.flach(ellipse(0, -214, 62, 62, 0, 20), 0xffe6a0, { alpha: 0.22 }); m.flach([[-14, -196], [14, -196], [8, -232], [-8, -232]], 0xfff2c0); m.rechteck(-18, -262, 36, 12, 0x2a2a32, { kontur: 2 }); lm.push([k, x]); }
  ort.jeBild((t) => { lm.forEach(([k, x], i) => { k.rotation.z = Math.sin(t * 1.2 + x * 0.01) * 0.04; k.scale.setScalar(1 + 0.02 * Math.sin(t * 7 + i) + 0.01 * Math.sin(t * 13.1 + x)); }); });
  const kerz = [];
  for (const [x, y] of [[TX - 60, 660], [TX2 + 40, 660], [1450, 826], [2150, 700]]) {                          // Kerzen auf Tisch/Theke/Fass
    const m = s1.maler({ kontur: 2 }); m.teil([[x - 8, y], [x + 8, y], [x + 7, y + 38], [x - 7, y + 38]], 0xf3ead2, { kontur: 2 });
    const fk = s1.knoten(); fk.position.set(x, y + 38, 0); const fm = s1.maler({ kontur: 1.4, eltern: fk }); fm.flach(ellipse(0, 14, 22, 22, 0, 14), 0xffe6a0, { alpha: 0.16 }); fm.teil([[-6, 0], [6, 0], [3, 24], [0, 34], [-4, 20]], 0xf6a23a, { kontur: 1.4 }); fm.flach([[-3, 2], [3, 2], [0, 18]], 0xfff2c0); kerz.push(fk);
  }
  ort.jeBild((t) => { kerz.forEach((k, i) => { k.scale.set(1 + 0.08 * Math.sin(t * 11 + i * 2), 1 + 0.18 * Math.sin(t * 9.3 + i) + 0.07 * Math.sin(t * 17), 1); k.rotation.z = 0.05 * Math.sin(t * 5 + i); }); });
  const sl = ort.schicht(21, 1);
  // ---------------------------------------------------------------- Türblatt (schwingt auf)
  const s1b = ort.schicht(12, 0.85);
  const lf = s1b.knoten(); lf.position.set(TH0, 0, 0);
  const dm = s1b.maler({ kontur: 4, eltern: lf }), W = TH1 - TH0;
  dm.rechteck(0, BO, W, 760, 0x8a5f38, { kontur: 4, schatten: 8 });
  for (let x = 40; x < W; x += 40) dm.linie([[x, BO + 6], [x, BO + 750]], 2.5, dunkler(0x8a5f38, 0.3));
  for (const y of [BO + 120, BO + 620]) { dm.rechteck(0, y, W, 28, 0x3a3a42, { kontur: 2.5 }); for (const x of [14, W - 14]) dm.kreis(x, y + 14, 4, 0x8a8e96, { kontur: 0, n: 6 }); }
  dm.kreis(W / 2, BO + 520, 40, 0x3a2a1c, { kontur: 3 }); dm.kreis(W / 2, BO + 520, 28, 0x8ccbe8, { kontur: 2 });               // Fensterchen im Blatt
  dm.rechteck(W - 54, BO + 360, 12, 56, 0x2a2a32, { kontur: 2 }); dm.kreis(W - 48, BO + 360, 10, 0xd9b24a, { kontur: 2.5 });  // Klinke
  ort.jeBild((t) => {
    let u = 0.13;
    if (tz === 'zu') u = 1;
    else if (typeof tz === 'number') { const q = t - tz; u = q < 0 ? 1 : 0.13 + 0.87 * Math.pow(Math.max(0, 1 - q / 0.14), 2) + (q > 0.14 ? 0.08 * Math.exp(-(q - 0.14) * 7) * Math.sin(q * 26) : 0); }
    lf.scale.x = Math.max(0.08, u); sl.gruppe.visible = u < 0.6;
  });
  // ---------------------------------------------------------------- Boden
  const s2 = ort.schicht(20, 1), m2 = s2.maler({ kontur: 3 });
  m2.rechteck(X0 - 300, -400, X1 - X0 + 600, 800, 0xa8784a, { kontur: 3 });
  for (let y = BO - 60; y > -400; y -= 110) m2.linie([[X0 - 300, y], [X1 + 300, y]], 3, dunkler(0xa8784a, 0.35));
  for (let i = 0; i < 64; i++) { const y = BO - 50 - rz() * 380, x = X0 + rz() * (X1 - X0); m2.linie([[x, y], [x, y - 110]], 2.5, dunkler(0xa8784a, 0.3)); }
  m2.linie([[X0 - 300, BO + 2], [X1 + 300, BO + 2]], 5, dunkler(0xa8784a, 0.5));
  m2.teil(ellipse(760, 120, 360, 70, 0, 28), 0x9a3a3a, { kontur: 3, schatten: 5, schraffur: false });             // Läufer
  m2.teil(ellipse(760, 120, 300, 52, 0, 28), 0xd9b24a, { kontur: 0 }); m2.teil(ellipse(760, 120, 260, 40, 0, 28), 0x9a3a3a, { kontur: 0 });
  m2.teil(ellipse(-800, 110, 300, 60, 0, 28), 0x5a7a9a, { kontur: 3, schatten: 5, schraffur: false });
  // Lichtfleck aus der Tür + Staub im Strahl (über dem Boden)
  const ml = sl.maler({ kontur: 0 });
  ml.flach([[TH0, BO], [TH1, BO], [330, -170], [-110, -170]], 0xfff2c0, { alpha: 0.2 });
  ml.flach([[TH0 + 30, BO], [TH1 - 30, BO], [200, -40], [-30, -40]], 0xfff2c0, { alpha: 0.12 });
  const kn = [];
  for (let i = 0; i < 18; i++) { const m = sl.maler({ kontur: 0, ohneTon: true }); const g = 2.4 + rz() * 2.4; m.flach(ellipse(0, 0, g, g, 0, 8), 0xfff6d8, { alpha: 0.85 }); kn.push({ m, x: -420 + rz() * 400, y: 100 + rz() * 700, ph: rz() * 6.28, v: 0.3 + rz() * 0.5 }); }
  ort.jeBild((t) => { for (const q of kn) { const u = mod(q.y + t * 16 * q.v, 760); q.m.mesh.position.set(q.x + (u / 760) * 260 + Math.sin(t * q.v + q.ph) * 14, 380 - u * 0.5 + Math.sin(t * 0.7 + q.ph) * 20, 0); q.m.mesh.scale.setScalar(0.5 + 0.8 * Math.sin(t * 1.7 + q.ph) ** 2); } });
  // ---------------------------------------------------------------- Hintergrund-Leute (hinter Theke/Tischen), Ebene 28
  const sp = ort.schicht(28, 1);
  if (opt.leute !== false) {
    mann(ort, sp, 1700, 545, 450, { tun: 'zechen', frau: true, haar: 0x7a3a1a, rock: 0x6a4a8a, hemd: 0xf4ead6, phase: 1.5, kontur: 3 });                // Wirtin hinter der Theke
    mann(ort, sp, TX2 - 80, 445, 380, { tun: 'zechen', hemd: 0xd8c8a0, hose: 0x4a4a52, haar: 0x2a1a10, phase: 0.2, kontur: 3 });
    mann(ort, sp, TX2 + 90, 445, 380, { tun: 'zechen', hemd: 0x8a3a3a, hose: 0x3a3a42, haar: 0x8a6a3a, hut: 0x5a4a38, phase: 2.6, kontur: 3, spiegel: true });
    mann(ort, sp, 700, 412, 370, { tun: 'tragen', last: 'fass', weg: 560, hemd: 0xe8e0c8, hose: 0x4a5a6a, haar: 0x3a2a1a, tempo: 0.9, kontur: 3 });   // Kellner trägt Fässer zur Theke
    mann(ort, sp, 2260, 440, 360, { tun: 'zechen', hemd: 0x4a6a5a, hose: 0x3a3a42, haar: 0x1a1410, phase: 3.3, kontur: 3, spiegel: true });
  }
  // ---------------------------------------------------------------- Theke hinten rechts (Figuren davor)
  const s3 = ort.schicht(30, 1), m3 = s3.maler({ kontur: 4 });
  m3.teil([[1090, BO], [1950, BO], [1950, 780], [1090, 780]], 0x8a5f38, { kontur: 4, schatten: 8 });
  for (let x = 1120; x < 1950; x += 120) { m3.rechteck(x, BO + 30, 96, 300, 0x734d2c, { kontur: 3 }); m3.kreis(x + 48, BO + 180, 10, 0xd9b24a, { kontur: 2 }); }
  m3.rechteck(1070, 780, 900, 44, 0xb48a5a, { kontur: 4, schatten: 4 });
  for (const x of [1250, 1520, 1780]) { m3.teil([[x - 24, 824], [x + 24, 824], [x + 20, 900], [x - 20, 900]], 0xe0c27a, { kontur: 2.5 }); m3.rechteck(x - 22, 880, 44, 18, 0xf4f1ea, { kontur: 1.5 }); }
  m3.teil([[1640, 824], [1670, 824], [1668, 880], [1642, 880]], 0xc8322c, { kontur: 2 }); m3.rechteck(1646, 880, 20, 20, 0x3a2a1c, { kontur: 1.5 });
  // ---------------------------------------------------------------- Tische, Hocker (Ebene 40)
  const s4 = ort.schicht(40, 1), m4 = s4.maler({ kontur: 4 });
  const tisch = (cx, tc) => {
    m4.teil([[cx - 180, 640], [cx + 180, 640], [cx + 180, 610], [cx - 180, 610]], 0xc8975c, { kontur: 4, schatten: 4 });
    for (const s of [-1, 1]) m4.rechteck(cx + s * 140 - 14, BO + 10, 28, 200, 0x8a5f38, { kontur: 3 });
    m4.rechteck(cx - 160, 560, 320, 24, 0x8a5f38, { kontur: 3 });
    for (const [x, c] of [[cx - 90, 0xe0c27a], [cx + 20, 0xe0c27a], [cx + 100, tc]]) { m4.teil([[x - 20, 640], [x + 20, 640], [x + 17, 720], [x - 17, 720]], c, { kontur: 2.5 }); m4.rechteck(x - 18, 700, 36, 16, 0xf4f1ea, { kontur: 1.5 }); }
  };
  tisch(TX, 0xd9b24a); tisch(TX2, 0xc8d8e0);
  for (const x of [1180, 1360]) { m4.teil(ellipse(x, 462, 62, 16, 0, 18), 0x8a5f38, { kontur: 4, schatten: 3, schraffur: false }); m4.rechteck(x - 8, 330, 16, 128, 0x5a3c22, { kontur: 3 }); m4.linie([[x - 40, 330], [x, 392], [x + 40, 330]], 6, 0x5a3c22); }
  // ---------------------------------------------------------------- Ecke: Schatzkiste mit Teufelsfrucht, Regal mit Kartenrollen, Sack, Fässer
  const s6 = ort.schicht(42, 1), m6 = s6.maler({ kontur: 4 }), KX = 2050, KY = 365;
  fass(m6, 2250, BO - 20, 170, 220, { kontur: 4 }); fass(m6, 2150, BO - 70, 160, 200, { kontur: 4 });
  m6.teil([[1960, BO - 10], [2030, BO - 10], [2020, BO + 120], [1990, BO + 150], [1965, BO + 110]], 0xd8c898, { kontur: 3, schatten: 4, schraffur: false });   // Sack
  m6.linie([[1975, BO + 112], [2005, BO + 122]], 4, 0x8a7448);
  const kd = s6.knoten(); kd.position.set(KX - 150, KY + 156, 0);                                            // Deckel (wippt) – hinten aufgeklappt
  const dk = s6.maler({ kontur: 4, eltern: kd });
  dk.teil([[0, 0], [300, 0], [290, 130], [10, 130]], 0x7a5230, { kontur: 4, schatten: 6, schraffur: false }); dk.rechteck(14, 8, 272, 14, 0x3a3a42, { kontur: 2 }); dk.rechteck(140, 40, 20, 60, 0xd9b24a, { kontur: 2 });
  const kk = s6.maler({ kontur: 4 });
  kk.teil([[KX - 150, KY], [KX + 150, KY], [KX + 140, KY + 150], [KX - 140, KY + 150]], 0x9a6a3a, { kontur: 4, schatten: 8 });
  for (let x = KX - 120; x < KX + 130; x += 60) kk.linie([[x, KY + 4], [x, KY + 146]], 2.5, dunkler(0x9a6a3a, 0.3));
  for (const y of [KY + 20, KY + 110]) kk.rechteck(KX - 148, y, 296, 20, 0x3a3a42, { kontur: 2.5 });
  kk.rechteck(KX - 24, KY + 52, 48, 56, 0xd9b24a, { kontur: 3 }); kk.kreis(KX, KY + 84, 8, 0x3a2a1c, { kontur: 1.5 });  // Schloss
  const gm = s6.maler({ kontur: 3 });                                                                          // Gold-Haufen + Perlen in der offenen Kiste
  gm.teil([[KX - 135, KY + 150], [KX + 135, KY + 150], [KX + 100, KY + 196], [KX + 40, KY + 214], [KX - 30, KY + 204], [KX - 100, KY + 190]], 0xe8c24a, { kontur: 3, glatt: 1, schatten: 5, schraffur: false });
  for (const [x, y] of [[-90, 170], [-50, 196], [-10, 186], [60, 200], [100, 176], [-70, 150], [30, 150]]) gm.kreis(KX + x, KY + y, 9, 0xf6dd7a, { kontur: 1.6, n: 10 });
  for (const [x, y, c] of [[-100, 172, 0xc8322c], [75, 192, 0x3f8a5a], [-20, 204, 0x5a8fd2]]) gm.kreis(KX + x, KY + y, 10, c, { kontur: 1.8, n: 10 });
  const FX = KX + 10, FY = KY + 250;                                                                           // Teufelsfrucht (lila, Spiralmuster) auf dem Gold
  const fm = s6.maler({ kontur: 3.5 });
  fm.teil(ellipse(FX, FY, 54, 62, 0, 28), 0x8a4fc8, { kontur: 3.5, schatten: 8, schraffur: false });
  const sp1 = []; for (let i = 0; i <= 44; i++) { const a = i * 0.34, r = 4 + i * 1.05; sp1.push([FX + Math.cos(a) * r * 0.95, FY + 2 + Math.sin(a) * r * 1.05]); } fm.linie(sp1, 3.4, 0x4a2a78);
  fm.teil([[FX - 4, FY + 60], [FX + 6, FY + 60], [FX + 10, FY + 82], [FX - 2, FY + 80]], 0x4f8a4a, { kontur: 2.5 }); fm.teil([[FX + 4, FY + 74], [FX + 40, FY + 90], [FX + 22, FY + 66]], 0x5f9a55, { kontur: 2 });
  fm.flach(ellipse(FX - 22, FY + 24, 9, 14, 0.5, 10), 0xd8b8ff, { alpha: 0.8 });
  const fk2 = []; for (let i = 0; i < 7; i++) { const m = s6.maler({ kontur: 0 }); const g = 9 + (i % 3) * 3; m.flach([[0, g], [g * 0.28, g * 0.28], [g, 0], [g * 0.28, -g * 0.28], [0, -g], [-g * 0.28, -g * 0.28], [-g, 0], [-g * 0.28, g * 0.28]], 0xffffff, { alpha: 0.9 }); fk2.push([m, [KX - 110, KX - 40, KX + 70, KX + 105, KX + 20, KX - 80, KX + 60][i], [KY + 180, KY + 205, KY + 195, KY + 172, KY + 262, KY + 190, KY + 296][i]]); }
  ort.jeBild((t) => {
    kd.rotation.z = Math.sin(t * 1.3) * 0.012; kd.position.y = KY + 156 + Math.sin(t * 1.3) * 3;
    fk2.forEach(([m, x, y], i) => { const p = Math.max(0, Math.sin(t * 2.6 + i * 1.9)); m.mesh.position.set(x, y, 0); m.mesh.scale.setScalar(p * p); m.mesh.rotation.z = t * 0.6 + i; });
    fm.mesh.position.y = Math.sin(t * 1.6) * 1.6;
  });
  m1.rechteck(1960, 900, 380, 22, 0x5a3c22, { kontur: 3 }); for (let i = 0; i < 5; i++) { const x = 1990 + i * 62; m1.teil([[x - 14, 922], [x + 14, 922], [x + 14, 1040 + 20 * (i % 2)], [x - 14, 1040 + 20 * (i % 2)]], [0xe8d8a8, 0xd8c898, 0xc8b078][i % 3], { kontur: 2.2 }); m1.linie([[x - 14, 940], [x + 14, 940]], 2, 0x8a7448); }
  // ---------------------------------------------------------------- Vordergrund: Fässer, Kisten (unten, Ebene 84)
  const s5 = ort.schicht(84, 1.08), m5 = s5.maler({ kontur: 5 });
  fass(m5, -1000, -60, 190, 230, { kontur: 5 }); fass(m5, -820, -100, 170, 200, { kontur: 5 }); fass(m5, 40, -40, 190, 230, { kontur: 5 }); fass(m5, 240, -80, 170, 200, { kontur: 5 }); kiste(m5, 1090, -60, 190, 150, { kontur: 5 });
  fass(m5, 1280, -30, 180, 220, { kontur: 5 }); fass(m5, 2080, -80, 190, 220, { kontur: 5 }); kiste(m5, 2280, -70, 170, 130, { kontur: 5 });
  return ort.fertig({ mitte: [540, BO], tisch: [TX, BO], tisch2: [TX2, BO], theke: [1500, BO], tuer: [(TH0 + TH1) / 2, BO], tuer_innen: [-200, 380], fass: [800, BO], hocker1: [1180, 350], hocker2: [1360, 350], hocker_y: 470, kiste: [KX, KY], frucht: [FX, FY], ecke: [KX, BO], fenster: [300, 1150], fenster_tuer: [(TH0 + TH1) / 2, 1150], schild: [1510, 1668], rahmen: [1510, 1668] });
}
