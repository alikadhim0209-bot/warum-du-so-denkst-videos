// o1_schiff.js – die Red Force (Shanks' Schiff) als Zeichenbausteine für ruffyleben01: Drachenkopf am Bug, Rumpf von der Seite (Außenansicht im Hafen),
// Flagge. Dunkles Holzbraun, Segel-Creme, Rot (Drachenkopf, Flagge), Meer-Türkis. Wird von redforce_deck.js und fuschia_hafen.js (opt.schiff) benutzt.
import { mische, dunkler, heller, R, zufall, ellipse, mod } from './o1_teile.js';
import { baum, schrift, fahne, wellen, fass } from './bau_ort.js';
import { mann, seil } from './o1_teile.js';

export const FARBE = { holz: 0x8a5a3a, holzD: 0x5a3a24, holzH: 0xb07a4c, rot: 0xc0392f, gold: 0xe0b84a, segel: 0xf4ecd8, segelS: 0xcfc4a4, schwarz: 0x15121a };

/** Drachenkopf (Galionsfigur), Blick nach rechts. (x, y) = Hals-Ansatz am Bug; s = Maßstab (1 ≈ 330 px hoch). */
export function drachenKopf(m, x, y, s = 1, o = {}) {
  const rot = o.rot ?? FARBE.rot, kw = o.kontur ?? 4, P = (pts) => pts.map(([a, b]) => [x + a * s, y + b * s]);
  // Hals (gebogen)
  m.teil(P([[-40, 0], [40, 0], [70, 80], [88, 160], [120, 220], [96, 252], [30, 224], [-6, 160], [-30, 80]]), rot, { kontur: kw, schatten: 10 * s, schraffur: 30 * s, glatt: 2 });
  for (let i = 0; i < 6; i++) { const yy = 20 + i * 38; m.linie(P([[-20 + i * 8, yy], [30 + i * 9, yy + 8]]), 3 * s, dunkler(rot, 0.4)); }
  // Mähne / Rückenflossen (Gold)
  for (let i = 0; i < 5; i++) { const q = i / 4; m.teil(P([[-34 + q * 12, 30 + q * 150], [-90 + q * 36, 70 + q * 160], [-30 + q * 26, 110 + q * 160]]), FARBE.gold, { kontur: kw * 0.8, schatten: 3, schraffur: false }); }
  // Kopf: Oberkiefer, Unterkiefer (Maul offen), Zähne, Horn, Auge
  m.teil(P([[30, 224], [96, 252], [176, 262], [262, 238], [286, 214], [232, 212], [150, 206], [70, 190]]), rot, { kontur: kw, schatten: 8 * s, schraffur: 24 * s, glatt: 1 });
  m.teil(P([[70, 190], [150, 206], [232, 212], [262, 190], [220, 150], [140, 150], [92, 168]]), dunkler(rot, 0.2), { kontur: kw, glatt: 1 });
  m.teil(P([[104, 188], [230, 192], [250, 190], [226, 176], [110, 172]]), 0x4a1a1a, { kontur: kw * 0.6 });                    // Maul innen
  for (let i = 0; i < 5; i++) { const u = 110 + i * 26; m.teil(P([[u, 190], [u + 12, 190], [u + 6, 172]]), 0xfdfaf2, { kontur: kw * 0.4 }); m.teil(P([[u + 4, 174], [u + 16, 174], [u + 10, 190]]), 0xfdfaf2, { kontur: kw * 0.4 }); }
  m.teil(P([[104, 252], [60, 330], [88, 344], [140, 268]]), FARBE.gold, { kontur: kw, schatten: 3, schraffur: false });        // Horn
  m.teil(P([[146, 256], [126, 316], [148, 322], [176, 264]]), FARBE.gold, { kontur: kw * 0.8 });
  m.kreis(x + 182 * s, y + 236 * s, 17 * s, 0xfff3b8, { kontur: kw * 0.8, n: 14 }); m.flach(ellipse(x + 188 * s, y + 235 * s, 7 * s, 11 * s, 0, 10), 0x15121a);   // Auge
  m.linie(P([[160, 262], [208, 256]]), 6 * s, dunkler(rot, 0.5));                                                              // Braue
  m.flach(ellipse(x + 270 * s, y + 224 * s, 5 * s, 4 * s, 0, 8), 0x15121a);                                                     // Nüster
}

/** Totenkopf-Flagge der Red Force (frei nachgebaut: Schädel mit drei Narben über dem linken Auge). Fahne an (x, y) Mastspitze. */
export function flagge(m, x, y, b = 150, h = 90, o = {}) {
  const w = fahne(m, x, y, b, h, FARBE.rot, { kontur: 3.5, amp: 12, freq: 3.2 });
  m.wiege(w);
  const cx = x + b * 0.44, cy = y - h * 0.52, g = h * 0.011;
  m.flach(ellipse(cx, cy + 4 * g, 20 * g, 22 * g, 0, 18), 0xfdfaf2); m.flach([[cx - 11 * g, cy - 10 * g], [cx + 11 * g, cy - 10 * g], [cx + 8 * g, cy - 26 * g], [cx - 8 * g, cy - 26 * g]], 0xfdfaf2);
  for (const dx of [-8, 8]) m.flach(ellipse(cx + dx * g, cy + 6 * g, 5.5 * g, 6.5 * g, 0, 10), 0x15121a);
  for (const dx of [-5, 0, 5]) m.linie([[cx + dx * g, cy - 15 * g], [cx + dx * g, cy - 22 * g]], 1.6 * g, 0x15121a);
  for (const d of [-4, 0, 4]) m.linie([[cx - 15 * g + d * g, cy + 24 * g], [cx - 7 * g + d * g, cy - 6 * g]], 1.6 * g, 0xc0392f);               // drei Narben
  m.wiege(null);
}

/**
 * Rumpf der Red Force von der Seite (Außenansicht), Bug rechts. Alles hängt an einem Knoten, der leicht schaukelt.
 * (cx, wl) = Mitte, Wasserlinie.  Rückgabe { bug: [x, y] (Bugspitze, Deck), deck: [x, y] (Deckhöhe Mitte), reling: y, mast: [x, y] }
 */
export function redForceRumpf(ort, s, cx, wl, o = {}) {
  const k = s.knoten(); k.position.set(cx, wl, 0); s.haengeAn(k);
  const F = FARBE, m = s.maler({ kontur: 4 }), rz = zufall(77);
  const DECK = 270;                                                                                       // Deckhöhe über der Wasserlinie
  // Rumpf
  const hull = [[-640, -60], [560, -60], [640, 40], [690, 180], [720, 300], [640, DECK + 30], [-340, DECK], [-520, DECK + 20], [-660, DECK + 110], [-690, 150], [-660, 40]];
  m.teil(hull, F.holz, { kontur: 5, schatten: 14, schraffur: 44, glatt: 2 });
  for (let i = 0; i < 7; i++) { const y = -30 + i * 42; m.linie([[-650 + i * 6, y], [-30, y - 4], [620 + i * 10, y + (i > 3 ? 12 : 0)]], 3, F.holzD); }
  for (let i = 0; i < 22; i++) { const y = -40 + rz() * (DECK + 20), x = -600 + rz() * 1200; m.linie([[x, y], [x, y + 36]], 2.4, mische(F.holz, F.holzD, 0.7)); }
  m.rechteck(-650, 150, 1300, 20, F.rot, { kontur: 3.5 }); m.linie([[-650, 176], [700, 176]], 4, F.gold);                      // Zierleiste rot + gold
  for (let i = 0; i < 5; i++) { const x = -420 + i * 200; m.rechteck(x - 36, 70, 72, 58, F.holzD, { kontur: 3.5 }); m.rechteck(x - 30, 128, 60, 10, F.holz, { kontur: 3 }); m.kreis(x, 98, 11, F.schwarz, { kontur: 0, n: 10 }); }  // Kanonenluken
  schrift(m, 'RED FORCE', -300, 190, 50, F.segel, { w: 7 });
  m.teil([[-690, 150], [-640, 330], [-520, 380], [-440, 300], [-460, 240], [-660, 200]], mische(F.holz, 0x3a2418, 0.2), { kontur: 4.5, schatten: 8, schraffur: 20 });        // Achterkastell
  for (const x of [-620, -560, -500]) m.rechteck(x - 18, 240, 36, 36, 0xaedaf0, { kontur: 3.5 }), m.linie([[x, 240], [x, 276]], 3, F.holzD);   // Heckfenster
  // Algen, Seepocken, Muscheln an der Wasserlinie
  const alg = s.maler({ kontur: 1.5 });
  for (let i = 0; i < 34; i++) { const x = -600 + i * 36 + rz() * 20; alg.linie([[x, 46], [x - 4, 30], [x + 3, 14], [x - 2, -2]], 5, i % 3 ? 0x4a7a4a : 0x6a9a58); }
  for (let i = 0; i < 40; i++) alg.kreis(-620 + rz() * 1240, 0 + rz() * 50, 3 + rz() * 3.2, 0xe8e2d0, { kontur: 1.2, n: 7 });
  // Reling
  const rl = s.maler({ kontur: 3.5 });
  for (let x = -300; x <= 600; x += 70) rl.rechteck(x - 8, DECK, 16, 54, F.holzD, { kontur: 2.8 });
  rl.rechteck(-330, DECK + 48, 960, 16, F.holz, { kontur: 3.5 });
  // Drachenkopf am Bug
  drachenKopf(rl, 650, DECK - 70, 1.15);
  // Masten, Segel (blähen sich), Flagge
  const mm = s.maler({ kontur: 4 });
  for (const [mx, mh, br, sh] of [[-90, 1000, 360, 600], [330, 760, 270, 430]]) {
    mm.teil([[mx - 20, DECK - 20], [mx + 20, DECK - 20], [mx + 12, DECK + mh], [mx - 12, DECK + mh]], F.holzH, { kontur: 4.5, schatten: 7, schraffur: false });
    const y1 = DECK + mh - 60, y0 = y1 - sh;
    mm.wiege((x, y) => { const v = (y - y0) / sh, u = (x - mx) / br; return [14 * (1 - v) * (1 - u * u * 0.4), 6 * v, u * 1.1 + mx * 0.01, 1.2]; });
    const sp = []; for (let i = 0; i <= 10; i++) sp.push([mx - br + (2 * br * i) / 10, y1]);
    for (let i = 10; i >= 0; i--) sp.push([mx - br + 30 * Math.sin(Math.PI * i / 10) * 0 + (2 * br * i) / 10 + (i - 5) * 4, y0 - 36 * Math.sin(Math.PI * i / 10)]);
    mm.teil(sp, F.segel, { kontur: 4, schatten: 14, schraffur: 44, schattenFarbe: F.segelS });
    for (const u of [-0.55, -0.15, 0.25, 0.62]) mm.linie([[mx + u * br, y1 - 6], [mx + u * br + 8, y0 + 10]], 2.6, 0xd8ceb0);
    mm.wiege(null);
    mm.rechteck(mx - br - 30, y1 - 10, 2 * br + 60, 22, F.holz, { kontur: 3.5 }); mm.rechteck(mx - br - 30, y0 + 8, 2 * br + 60, 20, F.holz, { kontur: 3.5 });
    mm.linie([[mx, DECK + mh], [mx, DECK + mh + 70]], 6, F.holzD);
  }
  flagge(mm, -86, DECK + 1070, 170, 100);
  // Wanten zur Reling
  for (const [mx, mh] of [[-90, 1000], [330, 760]]) for (const dx of [-200, -120, 140, 220]) mm.linie([[mx + dx, DECK + 54], [mx, DECK + mh * 0.6]], 3, 0x3a2e28);
  // Ankertau und Anker am Bug
  m.kreis(560, DECK - 40, 30, 0x3a3a42, { kontur: 3.5, n: 18 }); m.kreis(560, DECK - 40, 18, 0x15121a, { kontur: 0, n: 14 });
  m.linie([[560, DECK - 70], [556, DECK - 160], [570, DECK - 220]], 8, 0x4a4a52);
  // Leute an Deck (klein) – hängen am Rumpf-Knoten
  const L = [];
  if (o.leute !== false) {
    L.push(mann(ort, s, -240, DECK, 120, { tun: 'spaehen', hemd: 0xc8584a, haar: 0x2a2420, hut: 0xd8c070 }));
    L.push(mann(ort, s, 120, DECK, 120, { tun: 'tragen', last: 'fass', weg: 260, tempo: 0.8, hemd: 0x6a8aa8, haar: 0x6a4a2a }));
    L.push(mann(ort, s, 440, DECK, 118, { tun: 'winken', hemd: 0xe8d8b0, haar: 0xc8a070 }));
    L.push(mann(ort, s, -20, DECK, 122, { tun: 'zechen', hemd: 0x8ab0c8, haar: 0x3a2a1a }));
  }
  s.haengeAn(null);
  ort.jeBild((t) => { k.rotation.z = Math.sin(t * 0.9) * 0.01; k.position.set(cx, wl + Math.sin(t * 1.1 + 0.8) * 5, 0); });
  return { bug: [cx + 690, wl + DECK + 20], deck: [cx, wl + DECK], reling: wl + DECK + 64, mast: [cx - 90, wl + DECK] };
}
