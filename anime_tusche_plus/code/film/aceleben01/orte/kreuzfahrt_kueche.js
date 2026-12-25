// kreuzfahrt_kueche.js – Kreuzfahrtschiff „Orbit“: Schiffsküche (innen) und Deck im Sturm (außen, Nacht).
// Optionen: teil: 'kueche' (Standard) | 'sturm'.   Empfohlener Figuren-Maßstab: Küche 0,6 (Kind ca. 0,33), Sturm 0,55.
//
// teil 'kueche' (boden 450): warme Schiffsküche (Kupfer, Holz, Creme): großer Herd mit Flammen, dampfenden Töpfen und Kupferhaube,
//   Bullauge mit türkisem Meer, Kistenstapel (obere Kiste trägt das Markenzeichen) und Fass, Wandschrank mit Spüle und Hahn,
//   Stange mit hängenden Pfannen/Kellen, zwei Regale mit Geschirr und Gewürzen, Schiffstür links, Deckenlampe, Holzboden.
//   Ebene 72: freistehender Arbeitstresen (Messerblock, Schneidbrett, Gemüse) – ein Kind (Ebene 50–69) steht dahinter. Ebene 84: Fass/Sack vorn.
//   Anker: frei (freie Standfläche), herd (vor dem Herd), hinter_tresen, vor_tresen (Figur auf Ebene ≥ 73), tuer, bullauge, kiste, spuele, lampe
//   Bewegt: Horizont im Bullauge schaukelt, Wellen wogen, Pfannen/Kellen und Zwiebelzopf pendeln mit dem Seegang, Lampe pendelt mit
//   Lichtkegel, Flammen und Ofenglut flackern, Dampf steigt aus Topf und Kessel, Wasserhahn tropft, Geschirrtuch schwingt.
//
// teil 'sturm' (boden 440): nasses, leicht schräges Holzdeck bei Nacht (Tiefblau/Petrol + warmes Laternenlicht): Reling, Mast mit
//   gerefftem Segel, Wanten und Tauen, Kajütenwand mit erleuchtetem Fenster und Tür links, Fass, Tau, Kiste, Rettungsring.
//   Anker: deck (Figur an Deck), deck_links, reling (Standpunkt direkt an der Reling), ueber_bord (Oberkante der Reling, dort schlägt die
//   große Welle über), mast, laterne, kajuete_tuer, blitz.   blitzZeit(t) im Ergebnis: 0…1 (Stärke des Blitzes zur Zeit t).
//   Bewegt: Meer und Horizont kippen und heben sich (Seegang), vier Wellenebenen wogen stark, große Welle schlägt alle 7 s bei
//   „ueber_bord“ über die Reling, Gischt fliegt, schwere Wolken ziehen, Regen vorn und hinten, Regenspritzer auf dem Deck, Blitz
//   zuckt etwa alle 6,5 s (Bild wird nie weiß), Laterne schwingt mit Lichthof, Segelzipfel und Taue flattern, Block schwingt vorn.
import { Ort, himmel, wolkenZug, wellen, rauch, regen, fass, kiste, klumpen, dunkler, heller, mische, R, zufall, schiebe, drehe } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { aufdruck } from '../motor/markenzeichen2d.js';

const mod = (a, n) => ((a % n) + n) % n;
const KUPFER = 0xc8743a, HOLZ = 0x9a6238, HOLZ_D = 0x6e4226, CREME = 0xf2e2c0, EISEN = 0x3e3c48, MESSING = 0xdca43c, STAHL = 0xb8c0c8;

export function baue(b, opt = {}) { return opt.teil === 'sturm' ? sturm(b, opt) : kueche(b, opt); }

/** Flamme (Tropfenform, außen orange, innen gelb) als eigenes Mesh; flackert über jeBild. */
function flamme(ort, s, x, y, g, ph, eltern) {
  const m = s.maler({ kontur: 2.5, eltern });
  m.teil([[-0.5, 0], [-0.62, 0.45], [-0.25, 1.0], [0.05, 1.7], [0.3, 1.0], [0.62, 0.5], [0.5, 0]].map(([a, c]) => [a * g, c * g]), 0xff8a2a, { glatt: 1, konturFarbe: 0xa8401c });
  m.flach([[-0.26, 0], [-0.3, 0.35], [0, 1.0], [0.3, 0.38], [0.26, 0]].map(([a, c]) => [a * g, c * g]), 0xffe066);
  m.mesh.position.set(x, y, 0);
  ort.jeBild((t) => { m.mesh.scale.set(0.9 + 0.14 * Math.sin(t * 17 + ph * 3), 0.8 + 0.22 * Math.sin(t * 13 + ph) + 0.1 * Math.sin(t * 29 + ph * 2), 1); m.mesh.rotation.z = 0.1 * Math.sin(t * 9 + ph); });
}

// =====================================================================================================================
function kueche(b, opt) {
  const ort = new Ort(b, { breite: 2400, hoehe: 2900, y0: -450, boden: 450 });
  const X0 = ort.x0 - 120, X1 = ort.x1 + 120, WB = 600, DE = 2010, rz = zufall(31), BX = 664, BY = 1300, BR = 128;
  const see = (t) => Math.sin(t * 0.7);                                             // Seegang (alle Pendel hängen daran)

  // ---------- Blick durchs Bullauge: Himmel, türkises Meer, Horizont schaukelt ----------
  const sB = ort.schicht(4, 1), kB = sB.knoten(), mB = sB.maler({ kontur: 2.5, eltern: kB });
  mB.flach(R(-420, -40, 420, 420), 0x9fe0f0); mB.flach(R(-420, 120, 420, 420), 0x6fcdea);
  mB.teil(ellipse(-150, 70, 66, 20, 0, 18), 0xffffff, { kontur: 2 }); mB.teil(ellipse(-110, 84, 40, 18, 0, 14), 0xffffff, { kontur: 0 }); mB.teil(ellipse(90, 120, 70, 18, 0, 18), 0xffffff, { kontur: 2 });
  wellen(mB, -440, 440, -6, 0x2fc4c8, { amp: 9, len: 120, yU: -420, kontur: 2.5, freq: 1.8, seed: 2 });
  wellen(mB, -440, 440, -60, 0x1fa8b8, { amp: 14, len: 170, yU: -420, kontur: 2.5, freq: 1.5, versatz: 60, phase: 2, seed: 3 });
  wellen(mB, -440, 440, -130, 0x148aa4, { amp: 18, len: 230, yU: -420, kontur: 2.5, freq: 1.2, versatz: 110, phase: 4, seed: 4 });
  ort.jeBild((t) => { kB.position.set(BX, BY - 14 + Math.sin(t * 0.7 + 1.1) * 24, 0); kB.rotation.z = see(t) * 0.085; });

  // ---------- Boden, Wand (mit Bullauge-Öffnung), Decke ----------
  const sW = ort.schicht(12, 1), mW = sW.maler({ kontur: 4 });
  const VX = 540, VY = 1100, px = (x, y) => VX + (x - VX) * (VY - y) / (VY - WB);
  mW.flach(R(X0, ort.y0 - 100, X1, WB), 0xb8804a);
  for (let c = -40; c < 40; c++) {
    const a = c * 96, d = a + 96;
    if (c % 2) mW.flach([[px(a, WB), WB], [px(d, WB), WB], [px(d, -560), -560], [px(a, -560), -560]], 0xa9733f);
    mW.flach([[px(a, WB) - 1.6, WB], [px(a, WB) + 1.6, WB], [px(a, -560) + 4, -560], [px(a, -560) - 4, -560]], 0x74482a);
    for (let k = 0; k < 3; k++) { const y = WB - 30 - rz() * 900, w = (VY - y) / (VY - WB); mW.linie([[px(a, y) + 2, y], [px(d, y) - 2, y]], 2 + w, 0x74482a); for (const u of [0.2, 0.8]) mW.flach(ellipse(px(a + 96 * u, y - 14 * w), y - 14 * w, 2.4 * w, 1.8 * w, 0, 6), 0x5a3620); }
  }
  mW.flach(R(X0, WB - 70, X1, WB), 0x8a5a34, { art: 2 });                                      // Schatten an der Wand entlang
  // Wand: Holzsockel + cremefarbene Planken, links/rechts um das Bullauge herum
  const bog = (a0, a1) => { const p = []; for (let i = 0; i <= 28; i++) { const a = a0 + (a1 - a0) * (i / 28); p.push([BX + BR * Math.cos(a), BY + BR * Math.sin(a)]); } return p; };
  mW.flach([[X0, 900], [BX, 900], ...bog(-Math.PI / 2, -1.5 * Math.PI), [BX, DE], [X0, DE]], CREME);
  mW.flach([[BX, 900], [X1, 900], [X1, DE], [BX, DE], ...bog(Math.PI / 2, -Math.PI / 2)], CREME);
  for (let x = X0 + 20; x < X1; x += 132) if (Math.abs(x - BX) > BR + 6) mW.linie([[x, 900], [x, DE]], 3, 0xdcc49a); else { mW.linie([[x, 900], [x, BY - BR - 8]], 3, 0xdcc49a); mW.linie([[x, BY + BR + 8], [x, DE]], 3, 0xdcc49a); }
  mW.flach(R(X0, DE - 150, X1, DE), 0xd4b98c, { art: 2 }); mW.flach(R(X0, DE - 60, X1, DE), 0xd4b98c);
  mW.rechteck(X0, WB, X1 - X0, 300, HOLZ, { kontur: 4 });
  for (let x = X0 + 40; x < X1; x += 150) { mW.rechteck(x + 18, WB + 56, 114, 196, mische(HOLZ, 0xc88a50, 0.45), { kontur: 3, schatten: 5, gleich: true, schraffur: false }); }
  mW.rechteck(X0, WB + 290, X1 - X0, 26, HOLZ_D, { kontur: 3.5 }); mW.rechteck(X0, WB, X1 - X0, 34, HOLZ_D, { kontur: 3.5 });
  // Decke mit Balken und Nieten
  mW.rechteck(X0, DE, X1 - X0, 900, 0x7a4a2c, { kontur: 4 });
  for (let x = X0 + 60; x < X1; x += 380) { mW.rechteck(x, DE - 46, 64, 60, HOLZ_D, { kontur: 4, schatten: 6, gleich: true }); }
  mW.rechteck(X0, DE - 12, X1 - X0, 26, 0x5a3620, { kontur: 3.5 });
  // Bullauge: Messingring mit Schrauben, Riegel, Glasglanz
  const ring = (r, w, hex) => { const e = ellipse(BX, BY, r, r, 0, 48); mW.linie([...e, e[0], e[1]], w, hex); };
  mW.flach(bog(0.5, 2.2).concat(bog(2.1, 0.6).map(([x, y]) => [BX + (x - BX) * 0.86, BY + (y - BY) * 0.86])), 0xffffff, { alpha: 0.3 });
  mW.flach([[BX - 96, BY - 60], [BX - 60, BY - 96], [BX - 30, BY - 96], [BX - 96, BY - 30]], 0xffffff, { alpha: 0.22 });
  ring(BR + 16, 48, 0x15121a); ring(BR + 16, 38, MESSING); ring(BR + 27, 6, heller(MESSING, 0.45)); ring(BR + 3, 6, dunkler(MESSING, 0.35));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + 0.3; mW.kreis(BX + Math.cos(a) * (BR + 16), BY + Math.sin(a) * (BR + 16), 7, dunkler(MESSING, 0.3), { kontur: 2, n: 10 }); }
  mW.rechteck(BX - BR - 58, BY - 22, 34, 44, dunkler(MESSING, 0.2), { kontur: 3 }); mW.rechteck(BX + BR + 22, BY - 14, 44, 28, dunkler(MESSING, 0.2), { kontur: 3 }); mW.kreis(BX + BR + 66, BY, 13, MESSING, { kontur: 3, n: 12 });

  // ---------- Schiffstür links ----------
  const TX = -430;
  mW.rechteck(TX - 150, WB, 300, 1230, HOLZ_D, { kontur: 5 });
  mW.teil([[TX - 122, WB + 36], [TX + 122, WB + 36], [TX + 122, WB + 1140], [TX + 70, WB + 1200], [TX - 70, WB + 1200], [TX - 122, WB + 1140]], 0xb87a42, { kontur: 4, glatt: 1, schatten: 9, gleich: true });
  mW.rechteck(TX - 92, WB + 80, 184, 420, 0xa66a36, { kontur: 3 }); mW.rechteck(TX - 92, WB + 560, 184, 180, 0xa66a36, { kontur: 3 });
  mW.kreis(TX, WB + 930, 74, MESSING, { kontur: 4, n: 28 }); mW.kreis(TX, WB + 930, 54, 0x8fd8ea, { kontur: 3, n: 24 }); mW.flach([[TX - 34, WB + 950], [TX - 4, WB + 978], [TX + 14, WB + 972], [TX - 26, WB + 934]], 0xffffff, { alpha: 0.5 });
  mW.kreis(TX + 84, WB + 520, 19, MESSING, { kontur: 3.5, n: 14 }); mW.rechteck(TX + 46, WB + 512, 44, 16, MESSING, { kontur: 3 });
  for (const y of [WB + 160, WB + 1040]) mW.rechteck(TX - 142, y, 40, 70, EISEN, { kontur: 3 });
  mW.rechteck(TX - 150, WB, 300, 40, 0x5a3620, { kontur: 4 });

  // ---------- Herd mit Spritzschutz, Haube und Rohr ----------
  const sH = ort.schicht(32, 1), mH = sH.maler({ kontur: 4 }), HX0 = -70, HX1 = 420, HT = 1000;
  mH.rechteck(HX0 - 10, HT, HX1 - HX0 + 20, 520, 0xe4c49a, { kontur: 4 });                    // Fliesen-Spritzschutz
  for (let x = HX0 + 60; x < HX1; x += 70) mH.linie([[x, HT], [x, HT + 520]], 2.5, 0xc09a6a); for (let y = HT + 70; y < HT + 520; y += 70) mH.linie([[HX0 - 10, y], [HX1 + 10, y]], 2.5, 0xc09a6a);
  for (const [i, j] of [[1, 2], [4, 5], [2, 4], [5, 1], [0, 6], [6, 3]]) mH.flach(R(HX0 - 8 + i * 70, HT + j * 70 + 2, HX0 + 60 + i * 70, HT + j * 70 + 68), 0xd89a5a);
  mH.rechteck(150, 1760, 64, DE - 1760, dunkler(KUPFER, 0.15), { kontur: 4, schatten: 7, gleich: true }); for (const y of [1820, 1930]) mH.rechteck(144, y, 76, 16, dunkler(KUPFER, 0.3), { kontur: 3 });
  mH.teil([[HX0 - 40, 1560], [HX1 + 40, 1560], [HX1 - 60, 1770], [HX0 + 60, 1770]], KUPFER, { kontur: 4, schatten: 12, gleich: true });
  mH.flach([[HX0 + 10, 1580], [HX0 + 60, 1580], [HX0 + 120, 1750], [HX0 + 86, 1750]], heller(KUPFER, 0.4));
  mH.rechteck(HX0 - 50, 1530, HX1 - HX0 + 100, 44, dunkler(KUPFER, 0.2), { kontur: 4 }); for (let x = HX0 - 30; x < HX1 + 40; x += 60) mH.kreis(x, 1552, 6, heller(KUPFER, 0.4), { kontur: 2, n: 8 });
  for (const x of [HX0, HX1 - 26]) for (const y of [WB - 14]) mH.rechteck(x, y, 26, 50, 0x22202a, { kontur: 3.5 });
  mH.rechteck(HX0 - 16, WB + 30, HX1 - HX0 + 32, HT - WB - 30, EISEN, { kontur: 4.5, schatten: 12, gleich: true });
  mH.rechteck(HX0 - 30, HT, HX1 - HX0 + 60, 30, 0x24222c, { kontur: 4 }); mH.linie([[HX0 - 24, HT + 22], [HX1 + 24, HT + 22]], 4, 0x5a5866);
  mH.rechteck(HX0 - 16, WB + 30, HX1 - HX0 + 32, 26, KUPFER, { kontur: 3 }); mH.rechteck(HX0 - 16, HT - 96, HX1 - HX0 + 32, 16, KUPFER, { kontur: 3 });
  for (let i = 0; i < 5; i++) { const x = HX0 + 40 + i * 100; mH.kreis(x, HT - 44, 22, 0x24222c, { kontur: 3, n: 16 }); mH.kreis(x, HT - 44, 12, MESSING, { kontur: 2.5, n: 12 }); mH.linie([[x, HT - 44], [x + (i % 2 ? 8 : -6), HT - 32]], 4, 0x24222c); }
  mH.rechteck(HX0 + 14, WB + 84, 270, 240, 0x2c2a34, { kontur: 4 });                          // Backofentür mit Fenster und Griffstange
  const mGlut = sH.maler({ kontur: 3 }); mGlut.rechteck(HX0 + 54, WB + 130, 190, 130, 0xff9a3c, {}); mGlut.flach(R(HX0 + 64, WB + 138, HX0 + 234, WB + 190), 0xffd060); for (const x of [HX0 + 100, HX0 + 150, HX0 + 200]) mGlut.linie([[x, WB + 132], [x, WB + 258]], 5, 0x2c2a34);
  mH.rechteck(HX0 + 30, WB + 286, 238, 16, MESSING, { kontur: 3 }); for (const x of [HX0 + 44, HX0 + 244]) mH.rechteck(x, WB + 270, 14, 20, dunkler(MESSING, 0.3), { kontur: 2.5 });
  mH.rechteck(HX0 + 310, WB + 84, 164, 150, 0x2c2a34, { kontur: 4 }); for (let i = 0; i < 5; i++) mH.rechteck(HX0 + 326 + i * 28, WB + 100, 14, 118, 0xff7a2a, { kontur: 2.5 });
  mH.rechteck(HX0 + 310, WB + 250, 164, 74, 0x2c2a34, { kontur: 4 }); mH.rechteck(HX0 + 360, WB + 278, 64, 14, MESSING, { kontur: 2.5 });
  ort.jeBild((t) => { const f = 0.9 + 0.1 * Math.sin(t * 7) * Math.sin(t * 2.3); mGlut.mesh.scale.set(1, f, 1); mGlut.mesh.position.y = (WB + 130) * (1 - f); });
  // Geschirrtuch an der Griffstange (schwingt)
  const kT = sH.knoten(); kT.position.set(HX0 + 200, WB + 290, 0); const mT = sH.maler({ kontur: 3, eltern: kT });
  mT.teil([[-34, 6], [34, 6], [38, -150], [-30, -156]], 0xf6f0e4, {}); for (const y of [-40, -70, -100]) mT.linie([[-32, y], [36, y + 2]], 9, 0xd8483c);
  ort.jeBild((t) => { kT.rotation.z = see(t - 0.3) * 0.07; });
  // Brenner, Flammen, Töpfe, Pfanne, Kessel
  const TY = HT + 30;
  for (const x of [40, 200, 350]) { mH.rechteck(x - 62, TY, 124, 12, 0x15131a, { kontur: 2.5 }); for (let i = 0; i < 5; i++) flamme(ort, sH, x - 44 + i * 22, TY + 10, 20 + (i % 2) * 6, x + i * 1.7); }
  const mP = sH.maler({ kontur: 4 });
  for (const sx of [-1, 1]) mP.teil([[40 + sx * 84, TY + 104], [40 + sx * 124, TY + 104], [40 + sx * 124, TY + 80], [40 + sx * 84, TY + 80]], MESSING, { glatt: 1, kontur: 3.5 });
  mP.teil([[-50, TY + 30], [130, TY + 30], [136, TY + 160], [-56, TY + 160]], KUPFER, { glatt: 1, schatten: 10 }); mP.flach(R(-36, TY + 44, -18, TY + 146), heller(KUPFER, 0.45)); mP.rechteck(-62, TY + 154, 204, 16, dunkler(KUPFER, 0.2), { kontur: 3 });
  mP.teil([[-52, TY + 170], [132, TY + 170], [96, TY + 196], [-16, TY + 196]], heller(KUPFER, 0.15), { glatt: 1, kontur: 3.5 }); mP.kreis(40, TY + 206, 13, 0x24222c, { kontur: 3, n: 12 });
  mP.rechteck(150, TY + 30, 104, 34, 0x2a2832, { kontur: 3.5 }); mP.rechteck(250, TY + 44, 110, 14, 0x2a2832, { kontur: 3 }); mP.kreis(184, TY + 66, 22, 0xfff6dc, { ry: 9, kontur: 2.5, n: 14 }); mP.kreis(186, TY + 68, 9, 0xffc23c, { ry: 5, kontur: 2, n: 10 }); mP.kreis(226, TY + 64, 16, 0xfff6dc, { ry: 7, kontur: 2.5, n: 12 });
  mP.teil([[304, TY + 30], [396, TY + 30], [384, TY + 120], [316, TY + 120]], STAHL, { glatt: 1, schatten: 7 }); mP.teil([[396, TY + 90], [440, TY + 122], [430, TY + 134], [392, TY + 108]], STAHL, { kontur: 3 }); mP.linie([[316, TY + 124], [330, TY + 168], [370, TY + 168], [384, TY + 124]], 10, 0x15121a); mP.linie([[316, TY + 124], [330, TY + 168], [370, TY + 168], [384, TY + 124]], 5, 0x4a4652); mP.kreis(350, TY + 126, 10, 0x24222c, { kontur: 2.5, n: 10 });
  rauch(ort, sH, 40, TY + 214, { n: 5, hoehe: 300, drift: 26, dauer: 4.2, groesse: 0.95, farbe: 0xfaf6ee });
  rauch(ort, sH, 440, TY + 134, { n: 4, hoehe: 220, drift: 60, dauer: 3.1, groesse: 0.55, farbe: 0xfaf6ee });
  rauch(ort, sH, 200, TY + 76, { n: 3, hoehe: 200, drift: -20, dauer: 3.6, groesse: 0.5, farbe: 0xf2ece0 });
  // Zwiebel-/Knoblauchzopf an der Haube (pendelt)
  const kZ = sH.knoten(); kZ.position.set(HX1 + 28, 1532, 0); const mZ = sH.maler({ kontur: 3, eltern: kZ });
  mZ.linie([[0, 0], [0, -210]], 7, 0xb89a5a); for (let i = 0; i < 6; i++) mZ.kreis((i % 2 ? 17 : -17), -40 - i * 34, 22, i % 3 ? 0xf4ead8 : 0xc0503c, { kontur: 3, n: 14 });
  ort.jeBild((t) => { kZ.rotation.z = see(t - 0.4) * 0.09; });

  // ---------- Kistenstapel (Markenzeichen) und Fass unter dem Bullauge ----------
  const sK = ort.schicht(34, 1), mK = sK.maler({ kontur: 4 });
  kiste(mK, 540, WB - 14, 210, 196, { holz: 0xb88a56 }); for (const y of [50, 100, 146]) mK.linie([[456, WB - 14 + y], [624, WB - 14 + y]], 2.5, 0x8a6238);
  kiste(mK, 528, WB + 182, 170, 156, { holz: 0xcaa068 });
  fass(mK, 712, WB - 16, 140, 226, { holz: 0x9a6a40 });
  sK.gruppe.add(aufdruck(b, { x: 528, y: WB + 260, breite: 108, ordnung: 500 }));

  // ---------- Wandschrank mit Arbeitsplatte, Spüle und Hahn ----------
  const sS = ort.schicht(36, 1), mS = sS.maler({ kontur: 4 }), SX0 = 800, SX1 = 1640, ST = 980;
  mS.rechteck(SX0, WB - 10, SX1 - SX0, ST - WB + 10, 0xa8703c, { kontur: 4.5, schatten: 10, gleich: true });
  mS.rechteck(SX0, WB - 10, SX1 - SX0, 40, 0x5a3620, { kontur: 3.5 });
  for (let x = SX0 + 14; x < SX1 - 100; x += 208) { mS.rechteck(x, WB + 50, 194, 250, 0xbc8448, { kontur: 3.5 }); mS.rechteck(x + 22, WB + 74, 150, 202, 0xa8703c, { kontur: 2.5 }); mS.kreis(x + 170, WB + 180, 10, MESSING, { kontur: 2.5, n: 10 }); mS.rechteck(x, WB + 316, 194, 64, 0xbc8448, { kontur: 3.5 }); mS.rechteck(x + 70, WB + 340, 54, 12, MESSING, { kontur: 2.5 }); }
  mS.rechteck(SX0 - 16, ST, SX1 - SX0 + 32, 32, 0xf0e4cc, { kontur: 4 }); mS.linie([[SX0 - 10, ST + 8], [SX1 + 10, ST + 8]], 3, 0xcdb894);
  mS.rechteck(1016, ST - 100, 236, 134, 0xfaf8f2, { kontur: 4, schatten: 7, gleich: true }); mS.rechteck(1004, ST + 22, 260, 18, 0xe4e0d8, { kontur: 3 });
  mS.rechteck(1118, ST + 34, 32, 30, MESSING, { kontur: 3 }); mS.linie([[1134, ST + 60], [1134, ST + 190], [1160, ST + 222], [1200, ST + 222], [1222, ST + 196], [1222, ST + 160]], 26, 0x15121a); mS.linie([[1134, ST + 60], [1134, ST + 190], [1160, ST + 222], [1200, ST + 222], [1222, ST + 196], [1222, ST + 164]], 17, MESSING); mS.rechteck(1208, ST + 148, 28, 18, dunkler(MESSING, 0.25), { kontur: 2.5 });
  for (const x of [1066, 1290]) { mS.rechteck(x - 8, ST + 34, 16, 34, MESSING, { kontur: 2.5 }); mS.rechteck(x - 26, ST + 66, 52, 12, x < 1100 ? 0xd8483c : 0x3c7ac8, { kontur: 2.5 }); }
  const mTr = sS.maler({ kontur: 2 }); mTr.teil([[0, 12], [7, -2], [0, -10], [-7, -2]], 0x8fd8ea, { glatt: 1 });
  ort.jeBild((t) => { const u = mod(t * 0.9, 1), f = u < 0.3 ? u / 0.3 : 1; mTr.mesh.position.set(1222, ST + 142 - (u < 0.3 ? 0 : ((u - 0.3) / 0.7) ** 2 * 100), 0); mTr.mesh.scale.set(f, f, 1); });
  // auf der Platte: Tellerstapel, Obstschale, Ölflaschen, Brett, großes Glas
  for (let i = 0; i < 7; i++) mS.rechteck(846 - 52, ST + 32 + i * 9, 104, 9, 0xfdfbf4, { kontur: 2.5 }); mS.linie([[846 - 50, ST + 96], [846 + 50, ST + 96]], 3, 0x3c7ac8);
  mS.teil([[900, ST + 76], [1000, ST + 76], [982, ST + 34], [918, ST + 34]], 0x3c7ac8, { glatt: 1, kontur: 3.5 }); for (const [x, y, f] of [[926, 86, 0xe8b83c], [954, 94, 0xd8483c], [978, 84, 0xe8873c]]) mS.kreis(x, ST + y, 18, f, { kontur: 3, n: 14 });
  for (const [x, h, f] of [[1330, 130, 0x6a9a3c], [1376, 100, 0xe8c23c], [1420, 150, 0x7a3a2a]]) { mS.rechteck(x - 18, ST + 32, 36, h * 0.66, f, { kontur: 3 }); mS.rechteck(x - 8, ST + 32 + h * 0.66, 16, h * 0.34, f, { kontur: 3 }); mS.rechteck(x - 10, ST + 28 + h, 20, 10, 0x8a5a34, { kontur: 2.5 }); mS.rechteck(x - 14, ST + 52, 28, 30, 0xf6f0e0, { kontur: 2 }); }
  mS.teil([[1470, ST + 32], [1580, ST + 32], [1590, ST + 200], [1480, ST + 206]], 0xc89a5a, { kontur: 3.5, schatten: 6 }); mS.kreis(1534, ST + 180, 9, 0x5a3620, { kontur: 0, n: 10 });
  // Stange mit hängenden Pfannen, Kellen, Schneebesen (pendeln mit dem Seegang)
  const RY = 1352; mS.rechteck(SX0 + 4, RY - 7, 640, 14, STAHL, { kontur: 3.5 }); for (const x of [SX0 + 30, SX0 + 330, SX0 + 620]) { mS.rechteck(x - 8, RY - 6, 16, 50, EISEN, { kontur: 3 }); }
  const haenge = [];
  const haken = (x, fn, len) => { const k = sS.knoten(); k.position.set(x, RY - 4, 0); const m = sS.maler({ kontur: 3.5, eltern: k }); m.linie([[0, 6], [0, -14]], 9, 0x15121a); m.linie([[0, 6], [0, -14]], 4, STAHL); fn(m); haenge.push({ k, len, ph: x * 0.013 }); };
  const pfanne = (r, f, innen) => (m) => { m.rechteck(-8, -120, 16, 110, 0x2a2832, { kontur: 3 }); m.kreis(0, -120 - r, r, f, { n: 28, schatten: r * 0.12 }); m.kreis(0, -120 - r, r * 0.72, innen, { kontur: 2.5, n: 24 }); m.flach(ellipse(-r * 0.3, -120 - r * 0.7, r * 0.2, r * 0.1, 0.6, 10), 0xffffff, { alpha: 0.4 }); };
  const kelle = (f) => (m) => { m.rechteck(-6, -170, 12, 160, f, { kontur: 3 }); m.teil(ellipse(0, -192, 30, 26, 0, 18), f, { kontur: 3.5 }); m.flach(ellipse(0, -186, 20, 13, 0, 14), dunkler(f, 0.3)); };
  haken(886, pfanne(56, KUPFER, 0xa85a2a), 190); haken(972, kelle(STAHL), 200); haken(1056, pfanne(50, 0x34323c, 0x24222c), 170);
  haken(1140, (m) => { m.rechteck(-6, -90, 12, 80, 0x8a5a34, { kontur: 3 }); for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) m.linie([[0, -90], [a * 60, -150], [a * 30, -200], [0, -208]], 3.5, 0x5a5866); }, 200);
  haken(1222, kelle(MESSING), 200); haken(1320, pfanne(58, KUPFER, 0xa85a2a), 180);
  haken(1400, (m) => { m.rechteck(-34, -130, 68, 110, 0xe8e2d4, { kontur: 3 }); for (const y of [-50, -75, -100]) m.linie([[-32, y], [32, y]], 7, 0x3c7ac8); }, 130);
  ort.jeBild((t) => { for (const q of haenge) q.k.rotation.z = see(t - 0.25) * 0.085 + Math.sin(t * 2.1 + q.ph * 9) * 0.02; });
  // zwei Regale mit Geschirr und Gewürzen
  const FARB = [0xd8483c, 0x5a9a5a, 0xe8b83c, 0x3c7ac8, 0xf2ead8, 0xc8743a, 0x8a5aa0];
  for (const [y, art] of [[1470, 0], [1690, 1]]) {
    mS.rechteck(SX0 - 6, y, 660, 22, HOLZ, { kontur: 3.5 }); mS.flach(R(SX0 - 6, y - 26, SX0 + 654, y), 0xd4b98c, { art: 2 });
    for (const x of [SX0 + 40, SX0 + 610]) mS.teil([[x - 8, y], [x + 8, y], [x + 8, y - 70], [x - 8, y - 40]], HOLZ_D, { kontur: 3 });
    mS.rechteck(SX0 - 6, y + 22, 660, 12, 0xd8483c, { kontur: 0 });                                                   // Reling des Regals (Seegang)
    mS.linie([[SX0, y + 64], [SX0 + 648, y + 64]], 8, 0x15121a); mS.linie([[SX0, y + 64], [SX0 + 648, y + 64]], 4, MESSING);
    let x = SX0 + 24;
    while (x < SX0 + 620) {
      const typ = Math.floor(rz() * (art ? 3 : 4)), f = FARB[Math.floor(rz() * FARB.length)];
      if (typ === 0) { const w = 44 + rz() * 20, h = 70 + rz() * 50; mS.rechteck(x, y + 22, w, h, f, { kontur: 3 }); mS.rechteck(x - 3, y + 22 + h, w + 6, 14, 0x5a3620, { kontur: 2.5 }); mS.rechteck(x + 8, y + 40, w - 16, 26, 0xfaf4e4, { kontur: 2 }); x += w + 16; }
      else if (typ === 1) { const w = 56, h = 54 + rz() * 20; mS.teil([[x, y + 22], [x + w, y + 22], [x + w + 6, y + 22 + h], [x - 6, y + 22 + h]], 0xfdfbf4, { kontur: 3, glatt: 1 }); mS.linie([[x - 2, y + 14 + h], [x + w + 2, y + 14 + h]], 4, f); mS.linie([[x + w + 4, y + 30 + h * 0.6], [x + w + 22, y + 22 + h * 0.5], [x + w + 4, y + 26 + h * 0.2]], 5, 0x15121a); x += w + 40; }
      else if (typ === 2) { const w = 34 + rz() * 12, h = 110 + rz() * 40; mS.rechteck(x, y + 22, w, h * 0.6, f, { kontur: 3 }); mS.rechteck(x + w * 0.3, y + 22 + h * 0.6, w * 0.4, h * 0.4, f, { kontur: 3 }); mS.rechteck(x + 4, y + 36, w - 8, 30, 0xfaf4e4, { kontur: 2 }); x += w + 18; }
      else { for (let i = 0; i < 6; i++) mS.teil(ellipse(x + 30 + i * 12, y + 76, 9, 54, 0, 14), 0xfdfbf4, { kontur: 2.5 }); mS.linie([[x + 26, y + 30], [x + 100, y + 30]], 3, 0x3c7ac8); x += 122; }
    }
  }

  // ---------- Deckenlampe mit Lichtkegel (pendelt) ----------
  const sL = ort.schicht(46, 1), kL = sL.knoten(); kL.position.set(520, DE - 20, 0);
  const mL = sL.maler({ kontur: 4, eltern: kL });
  mL.flach([[-96, -470], [96, -470], [560, -1640], [-560, -1640]], 0xffe2a0, { alpha: 0.085 }); mL.flach([[-70, -470], [70, -470], [330, -1640], [-330, -1640]], 0xffe8b0, { alpha: 0.075 });
  for (const [r, a] of [[230, 0.1], [150, 0.14], [90, 0.22]]) mL.flach(ellipse(0, -468, r, r * 0.8, 0, 30), 0xffd884, { alpha: a });
  for (let i = 0; i < 12; i++) mL.kreis(0, -10 - i * 28, 9, i % 2 ? 0x5a5866 : 0x3a3844, { ry: 14, kontur: 2.5, n: 10 });
  mL.rechteck(-18, 0, 36, 20, EISEN, { kontur: 3 });
  mL.kreis(0, -474, 40, 0xfff2c0, { ry: 30, kontur: 3, n: 20 });
  mL.rechteck(-26, -372, 52, 30, dunkler(KUPFER, 0.25), { kontur: 3.5 });
  mL.teil([[-40, -372], [40, -372], [128, -462], [-128, -462]], KUPFER, { kontur: 4, schatten: 9, glatt: 1 }); mL.flach([[-30, -380], [-10, -380], [-70, -454], [-104, -454]], heller(KUPFER, 0.45)); mL.rechteck(-134, -474, 268, 16, dunkler(KUPFER, 0.2), { kontur: 3.5 });
  ort.jeBild((t) => { kL.rotation.z = see(t - 0.35) * 0.075; });

  // ---------- Arbeitstresen vorn (Ebene 72): Kind steht dahinter ----------
  const sT = ort.schicht(72, 1), mT2 = sT.maler({ kontur: 4.5 }), CX0 = 566, CX1 = 1150, CB = 330, CT = 770;
  mT2.flach(ellipse((CX0 + CX1) / 2, CB + 4, 330, 34, 0, 30), 0x6e4226, { alpha: 0.45 });
  mT2.rechteck(CX0 + 14, CB, CX1 - CX0 - 28, 30, 0x4a2e1c, { kontur: 4 });
  mT2.rechteck(CX0, CB + 30, CX1 - CX0, CT - CB - 60, 0xb07a40, { kontur: 4.5, schatten: 12, gleich: true });
  for (let i = 0; i < 3; i++) { const x = CX0 + 18 + i * 186; mT2.rechteck(x, CB + 56, 174, 228, 0xc48c4c, { kontur: 3.5 }); mT2.rechteck(x + 20, CB + 76, 134, 188, 0xb07a40, { kontur: 2.5 }); mT2.kreis(x + 150, CB + 250, 10, MESSING, { kontur: 2.5, n: 10 }); mT2.rechteck(x, CB + 300, 174, 66, 0xc48c4c, { kontur: 3.5 }); mT2.rechteck(x + 58, CB + 326, 58, 13, MESSING, { kontur: 2.5 }); }
  mT2.rechteck(CX0, CB + 30, CX1 - CX0, 16, KUPFER, { kontur: 3 });
  mT2.teil([[CX0 - 20, CT - 30], [CX1 + 20, CT - 30], [CX1, CT + 30], [CX0, CT + 30]], 0xeacf9a, { kontur: 4.5 });
  for (let i = 1; i < 9; i++) { const u = i / 9; mT2.linie([[CX0 - 20 + (CX1 - CX0 + 40) * u, CT - 30], [CX0 + (CX1 - CX0) * u, CT + 30]], 2.5, 0xc8a468); }
  mT2.rechteck(CX0 - 20, CT - 62, CX1 - CX0 + 40, 34, 0xd8b678, { kontur: 4.5 }); mT2.linie([[CX0 - 14, CT - 40], [CX1 + 14, CT - 40]], 3, 0xb08a50);
  // links: Messerblock und Schneidbrett mit Möhre und Messer
  mT2.teil([[592, CT - 4], [668, CT - 4], [690, CT + 120], [626, CT + 136]], 0x8a5a34, { kontur: 4, schatten: 7 });
  for (const [x, h] of [[636, 62], [654, 74], [672, 54]]) { mT2.rechteck(x - 7, CT + 124, 14, h, 0x24222c, { kontur: 3 }); mT2.kreis(x, CT + 124 + h * 0.5, 2.6, MESSING, { kontur: 0, n: 6 }); }
  mT2.teil([[700, CT - 14], [846, CT - 14], [834, CT + 14], [712, CT + 14]], 0xc89a5a, { kontur: 3.5 }); mT2.rechteck(700, CT - 24, 146, 12, 0xa87a44, { kontur: 3 });
  mT2.teil([[726, CT + 2], [790, CT + 12], [790, CT - 6]], 0xf08a2c, { kontur: 3, glatt: 1 }); for (const x of [744, 760, 776]) mT2.linie([[x, CT - 2], [x, CT + 9]], 2, 0xb85a1c); mT2.teil([[790, CT + 4], [812, CT + 22], [806, CT + 2], [816, CT - 8]], 0x5a9a3c, { kontur: 2.5 });
  mT2.teil([[716, CT - 10], [770, CT - 12], [776, CT - 4], [718, CT - 4]], 0xe4e8ee, { kontur: 2.5 }); mT2.rechteck(690, CT - 12, 30, 9, 0x24222c, { kontur: 2.5 });
  // rechts: Schale mit Tomaten, Lauch, Kohl, Zitrone
  mT2.teil([[986, CT + 2], [1040, CT + 62], [1052, CT + 54], [1002, CT - 4]], 0xfaf6e6, { kontur: 3, glatt: 1 }); mT2.teil([[1040, CT + 62], [1076, CT + 112], [1052, CT + 78], [1094, CT + 96], [1056, CT + 56]], 0x4f9a3c, { kontur: 3 });
  mT2.kreis(1100, CT + 34, 44, 0x8ac85a, { kontur: 4, n: 22, schatten: 6 }); mT2.linien([[[1100, CT - 6], [1096, CT + 40], [1076, CT + 66]], [[1098, CT + 30], [1128, CT + 58]]], 3, 0x4f8a34);
  mT2.teil([[900, CT + 44], [1000, CT + 44], [980, CT - 2], [920, CT - 2]], 0xfaf8f2, { glatt: 1, kontur: 3.5 }); mT2.linie([[906, CT + 34], [994, CT + 34]], 4, 0x3c7ac8);
  for (const [x, y] of [[926, 56], [956, 64], [984, 54]]) { mT2.kreis(x, CT + y, 19, 0xe2402c, { kontur: 3, n: 14 }); mT2.flach(ellipse(x - 6, CT + y + 7, 5, 3, 0.5, 8), 0xffb0a0); mT2.linie([[x - 6, CT + y + 17], [x, CT + y + 22], [x + 6, CT + y + 17]], 3, 0x3a7a2c); }
  mT2.teil(ellipse(870, CT + 8, 22, 15, 0.2, 14), 0xf4d43c, { kontur: 3 });

  // ---------- Vordergrund links unten: Fass und Mehlsack ----------
  const sV = ort.schicht(84, 1.12), mV = sV.maler({ kontur: 5 });
  fass(mV, -40, -60, 300, 420, { holz: 0x8a5a36, kontur: 5 });
  mV.teil([[140, -70], [330, -70], [350, 90], [300, 180], [270, 150], [240, 190], [200, 150], [160, 176], [124, 80]], 0xe8dcc0, { glatt: 1, kontur: 5, schatten: 10 }); mV.linie([[196, 150], [286, 152]], 8, 0x8a6a40);

  return ort.fertig({ frei: [300, 450], herd: [180, 450], hinter_tresen: [850, 470], vor_tresen: [850, 300], tuer: [TX, 450], bullauge: [BX, BY], kiste: [528, WB + 260], spuele: [1134, 450], lampe: [520, DE - 480] }, { massstab: 0.6 });
}

// =====================================================================================================================
function sturm(b, opt) {
  const ort = new Ort(b, { breite: 2800, hoehe: 3100, y0: -550, boden: 440 });
  const X0 = ort.x0 - 300, X1 = ort.x1 + 300, rz = zufall(53), HY = 1130;
  const SEE = [0x245a70, 0x1d4c66, 0x173f5a, 0x11334e], SCHAUM = 0xcfe4ec, NASS = 0x565468, DHOLZ = 0x6a5450, WARM = 0xffc060;
  const blitzZeit = (t) => { const u = mod(t - 2.2, 6.5); return u < 0.07 ? 1 : u > 0.13 && u < 0.3 ? 0.8 : u > 0.36 && u < 0.42 ? 0.5 : 0; };
  const blitzNr = (t) => mod(Math.floor((t - 2.2) / 6.5), 3);

  // ---------- Himmel, Blitz, Wolken ----------
  const s0 = ort.schicht(0, 0.1), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0, X1, 800, 2700, [0x2a4a62, 0x223c56, 0x1b3048, 0x15263c, 0x101c30]);
  const sBl = ort.schicht(6, 0.24), blitze = [];
  for (const [bx, sd] of [[700, 3], [260, 8], [1000, 13]]) {
    const k = sBl.knoten(), m = sBl.maler({ kontur: 0, eltern: k }), r = zufall(sd), pl = [[bx, 2500]];
    while (pl.at(-1)[1] > HY + 60) { const l = pl.at(-1); pl.push([l[0] + (r() - 0.5) * 170, l[1] - 70 - r() * 110]); }
    for (const [rad, a] of [[520, 0.1], [330, 0.14], [190, 0.18]]) m.flach(ellipse(bx, 1750, rad, rad * 1.5, 0, 30), 0x9ec4f0, { alpha: a });
    m.linie(pl, [30, 12], 0x8fb8ee, { alpha: 0.6 }); m.linie(pl, [14, 5], 0xf2f8ff);
    for (const i of [3, 6]) if (pl[i]) { const z = [pl[i]]; for (let j = 0; j < 4; j++) z.push([z[j][0] + (i === 3 ? 60 : -70) + (r() - 0.5) * 50, z[j][1] - 60 - r() * 50]); m.linie(z, [8, 2], 0xe4f0ff); }
    blitze.push(k);
  }
  wolkenZug(ort, ort.schicht(3, 0.16), Array.from({ length: 9 }, (_, i) => ({ x: X0 + rz() * (X1 - X0), y: 1500 + rz() * 900, b: 700 + rz() * 500, h: 190 + rz() * 110, v: 38 + rz() * 26, seed: i + 3 })), { kontur: 3, farbe: 0x3d5068, schattenFarbe: 0x263448 });
  wolkenZug(ort, ort.schicht(5, 0.22), Array.from({ length: 8 }, (_, i) => ({ x: X0 + rz() * (X1 - X0), y: 1260 + rz() * 1000, b: 600 + rz() * 500, h: 170 + rz() * 100, v: 62 + rz() * 30, seed: i + 23 })), { kontur: 3, farbe: 0x53667e, schattenFarbe: 0x34455c });

  // ---------- Meer: vier Ebenen, kippen und heben sich gemeinsam (Seegang) ----------
  const seeKn = [];
  const seeSchicht = (ebene, par, k) => { const s = ort.schicht(ebene, par), kn = s.knoten(); s.haengeAn(kn); seeKn.push([kn, k]); return s; };
  const sM0 = seeSchicht(8, 0.5, 0.5), mM0 = sM0.maler({ kontur: 3 });
  mM0.rechteck(X0 - 400, -900, X1 - X0 + 800, HY + 900, SEE[0], { kontur: 3 });
  for (let i = 0; i < 70; i++) { const y = HY - 12 - rz() * rz() * 200, x = X0 + rz() * (X1 - X0), w = 20 + rz() * 80; mM0.linie([[x, y], [x + w, y]], 3, i % 3 ? SCHAUM : 0x143a50); }
  wellen(mM0, X0 - 400, X1 + 400, HY - 90, SEE[0], { amp: 34, len: 330, yU: -900, kontur: 3, hub: 20, freq: 1.9, seed: 3, schaum: SCHAUM });
  const sM1 = seeSchicht(14, 0.7, 0.7); wellen(sM1.maler({ kontur: 3.5 }), X0 - 400, X1 + 400, HY - 220, SEE[1], { amp: 66, len: 540, yU: -900, hub: 44, schub: 30, freq: 1.6, versatz: 140, phase: 1.4, seed: 4, schaum: SCHAUM });
  const sM2 = seeSchicht(18, 0.85, 0.85); wellen(sM2.maler({ kontur: 4 }), X0 - 400, X1 + 400, HY - 370, SEE[2], { amp: 96, len: 780, yU: -900, hub: 64, schub: 44, freq: 1.35, versatz: 380, phase: 3.1, seed: 5, schaum: SCHAUM });
  const sM3 = seeSchicht(22, 1, 1); wellen(sM3.maler({ kontur: 4.5 }), X0 - 400, X1 + 400, HY - 540, SEE[3], { amp: 120, len: 1020, yU: -900, hub: 84, schub: 56, freq: 1.15, versatz: 610, phase: 4.6, seed: 6, schaum: SCHAUM });
  ort.jeBild((t) => { for (const [kn, k] of seeKn) { const a = (-0.045 + Math.sin(t * 0.62) * 0.06) * k, c = Math.cos(a), s = Math.sin(a), px = 540, py = 900; kn.rotation.z = a; kn.position.set(px - (px * c - py * s), py - (px * s + py * c) + Math.sin(t * 0.62 + 1.2) * 46 * k, 0); } });
  // große Welle, die bei „ueber_bord“ über die Reling schlägt (alle 7 s), und Gischt
  const UX = 830, sG = ort.schicht(24, 1), kWe = sG.knoten(), mWe = sG.maler({ kontur: 5, eltern: kWe });
  mWe.teil([[-420, -700], [-400, 80], [-300, 300], [-150, 470], [20, 560], [170, 540], [250, 440], [210, 330], [120, 380], [40, 330], [60, 200], [200, 60], [380, -80], [470, -700]], SEE[2], { glatt: 2, schatten: 16 });
  klumpen(mWe, [[-110, 500, 70, 54], [0, 566, 80, 60], [110, 570, 76, 56], [210, 510, 64, 50], [250, 420, 50, 44], [-200, 420, 60, 46], [170, 390, 44, 36]], SCHAUM, { kontur: 5, schatten: 9, schattenFarbe: 0x8fb4c8, n: 20 });
  mWe.linien([[[-300, 100], [-200, 300], [-80, 420]], [[-200, 0], [-100, 220], [0, 330]], [[-60, -100], [60, 100]]], 7, 0x2a6a84);
  ort.jeBild((t) => { const u = mod(t - 1.0, 7) / 7, h = u > 0.5 && u < 0.92 ? Math.sin(Math.PI * (u - 0.5) / 0.42) ** 0.7 : 0; kWe.position.set(UX + 40 - h * 60, 80 + h * 640, 0); kWe.rotation.z = -0.1 + h * 0.22; });
  const gi = [];
  for (let i = 0; i < 16; i++) { const m = sG.maler({ kontur: 3.5 }); klumpen(m, [[0, 0, 22, 20], [18, 10, 14, 13], [-16, 8, 13, 12]], SCHAUM, { schatten: 4, schattenFarbe: 0x8fb4c8, schraffur: false, n: 12 }); gi.push({ mesh: m.mesh, x: -500 + rz() * 2000, ph: rz(), g: 0.6 + rz() * 1.1, tp: 0.5 + rz() * 0.3 }); }
  ort.jeBild((t) => { for (const q of gi) { const u = mod(t * q.tp + q.ph, 1), g = q.g * Math.sin(Math.PI * u) + 0.001; q.mesh.position.set(q.x + u * 260, 900 + Math.sin(Math.PI * u) * (160 + q.g * 190), 0); q.mesh.scale.set(g, g, 1); q.mesh.rotation.z = u * 3; } });
  regen(ort, ort.schicht(26, 1), { dichte: 1.7, neig: -0.5, laenge: 80, alpha: 0.45, farbe: 0xa8cade, v: 1700, seed: 51 });

  // ---------- Deck (leicht schräg, nass), Reling, Kajüte, Mast ----------
  const DW = -0.028, dk = (x, y) => { const c = Math.cos(DW), s = Math.sin(DW), dx = x - 540, dy = y - 440; return [540 + dx * c - dy * s, 440 + dx * s + dy * c]; };
  const sD = ort.schicht(30, 1), kD = sD.knoten(); kD.rotation.z = DW; kD.position.set(540 - (540 * Math.cos(DW) - 440 * Math.sin(DW)), 440 - (540 * Math.sin(DW) + 440 * Math.cos(DW)), 0); sD.haengeAn(kD);
  const mD = sD.maler({ kontur: 4.5 }), DK = 620, RT = 960;
  // Reling (hinter dem Deckrand): Pfosten, Handlauf, zwei Durchzüge
  for (let x = X0; x < X1; x += 172) { mD.rechteck(x - 15, DK - 10, 30, RT - DK + 10, DHOLZ, { kontur: 4, schatten: 5, gleich: true, schraffur: false }); mD.teil([[x - 22, DK + 30], [x + 22, DK + 30], [x + 15, DK + 70], [x - 15, DK + 70]], dunkler(DHOLZ, 0.2), { kontur: 3 }); }
  for (const y of [DK + 120, DK + 220]) { mD.linie([[X0, y], [X1, y]], 18, 0x15121a); mD.linie([[X0, y], [X1, y]], 10, 0x8a7460); }
  mD.rechteck(X0, RT - 6, X1 - X0, 40, 0x7a6058, { kontur: 4.5 }); mD.linie([[X0, RT + 24], [X1, RT + 24]], 4, 0xa8a0b0);
  // Rettungsring und Belegnägel an der Reling
  mD.kreis(640, DK + 190, 78, 0xe8e4dc, { kontur: 4.5, n: 30 }); for (const a of [0.4, 1.97, 3.54, 5.11]) mD.flach([0, 1, 2, 3, 4].map((i) => [640 + Math.cos(a + i * 0.15) * 78, DK + 190 + Math.sin(a + i * 0.15) * 78]).concat([4, 3, 2, 1, 0].map((i) => [640 + Math.cos(a + i * 0.15) * 44, DK + 190 + Math.sin(a + i * 0.15) * 44])), 0xc83c34);
  mD.kreis(640, DK + 190, 42, 0x15121a, { kontur: 0, n: 26 }); mD.kreis(640, DK + 190, 38, 0x4a5a6e, { kontur: 0, n: 26 }); mD.linie([[640, DK + 268], [640, RT]], 6, 0x8a7460);
  for (let i = 0; i < 5; i++) { mD.rechteck(1010 + i * 34, RT + 30, 12, 34, 0xa88a60, { kontur: 3 }); mD.kreis(1016 + i * 34, RT + 70, 9, 0xa88a60, { kontur: 3, n: 10 }); }
  // Deckplanken (nass): Längsplanken, Stöße, Glanz, Pfützen
  mD.rechteck(X0, -800, X1 - X0, DK + 800, NASS, { kontur: 4.5 });
  const reihen = [DK, 572, 512, 438, 346, 232, 90, -86, -300, -560, -800];
  for (let r = 0; r < reihen.length - 1; r++) { const ya = reihen[r], yb = reihen[r + 1]; if (r % 2) mD.flach(R(X0, yb, X1, ya), 0x4c4a5e); mD.linie([[X0, ya], [X1, ya]], 3 + r * 0.5, 0x2e2c3c); for (let x = X0 + ((r * 211) % 300); x < X1; x += 330 + (r % 3) * 60) { mD.linie([[x, ya], [x, yb]], 3 + r * 0.4, 0x2e2c3c); for (const d of [-14, 14]) mD.flach(ellipse(x + d, (ya + yb) / 2, 3 + r * 0.3, 3 + r * 0.3, 0, 6), 0x24222e); } }
  mD.rechteck(X0, DK - 14, X1 - X0, 32, 0x6a5a60, { kontur: 4 });
  const mPf = sD.maler({ kontur: 0 });
  mPf.wiege((x, y) => [12, 2, x * 0.02 + y * 0.03, 2.2]);
  for (let i = 0; i < 46; i++) { const y = 560 - rz() * 900, x = X0 + rz() * (X1 - X0), w = (40 + rz() * 130) * (1 + (560 - y) / 700); mPf.flach([[x - w, y], [x, y + 5], [x + w, y], [x, y - 5]], i % 4 ? 0x7c8aa6 : 0xa8bcd4, { alpha: 0.6 }); }
  for (const [x, y, w] of [[240, 300, 190], [900, 380, 150], [640, 140, 230], [-200, 420, 160], [1300, 260, 200]]) { mPf.flach(ellipse(x, y, w, w * 0.16, 0, 24), 0x3a5a74, { alpha: 0.75 }); mPf.flach(ellipse(x - w * 0.2, y + w * 0.03, w * 0.5, w * 0.04, 0, 16), 0x9ab8d0, { alpha: 0.7 }); }
  mPf.wiege(null);
  // Kajüte links: Wand mit erleuchtetem Bullauge, Tür mit Griff, Dachkante
  const KR = 170;
  mD.rechteck(X0, 470, KR - X0, 1100, 0x5e4a4e, { kontur: 5, schatten: 14, gleich: true });
  for (let y = 560; y < 1560; y += 92) mD.linie([[X0, y], [KR - 4, y]], 3, 0x45343a);
  mD.rechteck(X0, 1540, KR - X0 + 50, 60, 0x45343a, { kontur: 5 }); mD.rechteck(X0, 470, KR - X0, 30, 0x45343a, { kontur: 4 });
  for (const [r, a] of [[190, 0.1], [130, 0.15]]) mD.flach(ellipse(50, 1150, r, r, 0, 30), WARM, { alpha: a });
  mD.kreis(50, 1150, 84, 0x8a6a3c, { kontur: 4.5, n: 30 }); mD.kreis(50, 1150, 64, 0xffd67a, { kontur: 3.5, n: 26 }); mD.linie([[50, 1088], [50, 1212]], 6, 0x8a6a3c); mD.linie([[-12, 1150], [112, 1150]], 6, 0x8a6a3c);
  mD.rechteck(-420, 500, 270, 960, 0x45343a, { kontur: 4.5 }); mD.rechteck(-398, 500, 226, 930, 0x7a5a4a, { kontur: 4, schatten: 8, gleich: true }); mD.rechteck(-372, 560, 174, 330, 0x6a4c40, { kontur: 3 }); mD.rechteck(-372, 950, 174, 420, 0x6a4c40, { kontur: 3 });
  mD.kreis(-206, 930, 17, 0xc8a04a, { kontur: 3.5, n: 14 }); mD.rechteck(-246, 922, 40, 15, 0xc8a04a, { kontur: 3 });
  mD.flach([[KR, 470], [KR + 150, 470], [KR + 40, 440], [KR, 440]], 0x2e2c3c, { alpha: 0.5 });
  // Fass (festgezurrt) an der Kajüte, Kiste an der Reling
  fass(mD, 70, 490, 150, 236, { holz: 0x7a5a48 }); mD.linie([[-6, 630], [146, 630]], 9, 0x15121a); mD.linie([[-6, 630], [146, 630]], 5, 0xb8a070);
  kiste(mD, 1150, 520, 220, 190, { holz: 0x7e6452 }); mD.linie([[1040, 640], [1260, 640]], 6, 0xb8a070);

  // Mast, Rah, gerefftes Segel, Wanten und Taue
  const MX = 330, mMa = sD.maler({ kontur: 5 });
  const tau = sD.maler({ kontur: 0 });
  tau.wiege((x, y) => [Math.sin((y - 900) / 1400 * Math.PI) * 14, 0, y * 0.004, 2.3]);
  for (const [xu, xo] of [[-80, MX - 26], [60, MX - 20], [760, MX + 20], [930, MX + 26]]) { tau.linie([[xu, RT + 10], [xo, 2500]], 14, 0x15121a); tau.linie([[xu, RT + 10], [xo, 2500]], 7, 0x9a8460); }
  for (let y = 1120; y < 2400; y += 100) { const u = (y - RT - 10) / (2500 - RT - 10); for (const [a, c, d, e] of [[-80, MX - 26, 60, MX - 20], [760, MX + 20, 930, MX + 26]]) tau.linie([[a + (c - a) * u, y], [d + (e - d) * u, y]], 5, 0x9a8460); }
  tau.linie([[1130, RT + 30], [900, 1640]], 6, 0x9a8460); tau.linie([[1060, RT + 30], [-150, 1640]], 5, 0x8a7458);
  tau.wiege(null);
  mMa.teil([[MX - 56, 470], [MX + 56, 470], [MX + 44, 540], [MX - 44, 540]], 0x4a3a3c, { kontur: 4.5 });
  mMa.rechteck(MX - 40, 520, 80, 2300, 0x7a5a4a, { kontur: 5, schatten: 13, gleich: true }); mMa.flach(R(MX - 30, 540, MX - 16, 2800), 0x9a7a66);
  for (const y of [760, 1180, 1500, 1900, 2300]) mMa.rechteck(MX - 46, y, 92, 34, 0x3a3844, { kontur: 3.5 });
  mMa.flach([[MX + 6, 1100], [MX + 40, 1100], [MX + 40, 1420], [MX + 6, 1420]], WARM, { alpha: 0.3 });                          // Laternenschein am Mast
  mMa.teil(drehe(R(-330, 1640, 1130, 1684), 0.02, MX, 1660), 0x6a4c40, { kontur: 5, schatten: 8, gleich: true });
  const seg = []; for (let x = -290; x < 1100; x += 78) seg.push([x, 1602 + Math.sin(x * 0.05) * 8 + (x - MX) * 0.02, 58, 46 + Math.sin(x * 0.11) * 8]);
  klumpen(mMa, seg, 0xb9bcc0, { kontur: 5, schatten: 12, schattenFarbe: 0x6e7888, n: 22 });
  for (let x = -250; x < 1100; x += 156) { mMa.linie([[x, 1556 + (x - MX) * 0.02], [x + 6, 1700 + (x - MX) * 0.02]], 12, 0x15121a); mMa.linie([[x, 1556 + (x - MX) * 0.02], [x + 6, 1700 + (x - MX) * 0.02]], 6, 0x9a8460); }
  const mZi = sD.maler({ kontur: 4.5 });
  mZi.wiege((x, y) => { const k = Math.max(0, (1580 - y) / 240); return [44 * k, 16 * k, x * 0.02, 5.5]; });
  mZi.teil([[940, 1590], [1090, 1596], [1120, 1470], [1060, 1380], [1040, 1450], [990, 1350], [960, 1470]], 0xa8acb2, { schatten: 9, schattenFarbe: 0x6e7888 });
  mZi.teil([[-250, 1580], [-140, 1584], [-150, 1470], [-200, 1410], [-230, 1480]], 0xa8acb2, { schatten: 8, schattenFarbe: 0x6e7888 });
  mZi.wiege(null);
  // Tauwerk am Mastfuß
  for (let i = 0; i < 5; i++) { mMa.kreis(MX + 150, 500 + i * 13, 74 - i * 5, i % 2 ? 0xb8a070 : 0xa08a5c, { ry: 20, kontur: 3.5, n: 22 }); }
  mMa.kreis(MX + 150, 566, 36, 0x4a4456, { ry: 9, kontur: 3, n: 16 });
  // Laterne am Mastarm (schwingt, warmer Lichthof), Lichtfleck auf dem Deck
  mMa.linie([[MX + 30, 1400], [MX + 150, 1400]], 16, 0x15121a); mMa.linie([[MX + 30, 1400], [MX + 150, 1400]], 9, 0x3a3844); mMa.linie([[MX + 36, 1320], [MX + 130, 1396]], 7, 0x3a3844);
  const mLi = sD.maler({ kontur: 0 }); for (const [r, a] of [[420, 0.1], [280, 0.12], [150, 0.14]]) mLi.flach(ellipse(0, 0, r, r * 0.2, 0, 30), WARM, { alpha: a });
  const kLa = sD.knoten(); kLa.position.set(MX + 144, 1394, 0); const mLa = sD.maler({ kontur: 4, eltern: kLa });
  for (const [r, a] of [[300, 0.05], [210, 0.08], [140, 0.12], [84, 0.2]]) mLa.flach(ellipse(0, -110, r, r, 0, 34), WARM, { alpha: a });
  mLa.linie([[0, 0], [0, -46]], 9, 0x15121a); mLa.linie([[0, 0], [0, -46]], 4, 0x6a6878); mLa.kreis(0, -4, 11, 0x3a3844, { kontur: 3, n: 10 });
  mLa.teil([[-30, -46], [30, -46], [40, -66], [-40, -66]], 0x3a3844, { kontur: 3.5 }); mLa.teil([[-34, -66], [34, -66], [42, -160], [-42, -160]], 0xffd67a, { kontur: 3.5 }); mLa.flach([[-12, -80], [12, -80], [8, -140], [0, -152], [-8, -140]], 0xfff6d0);
  for (const x of [-24, 24]) mLa.linie([[x * 1.1, -66], [x * 1.4, -160]], 5, 0x3a3844); mLa.rechteck(-48, -176, 96, 18, 0x3a3844, { kontur: 3.5 });
  ort.jeBild((t) => { const a = Math.sin(t * 1.9) * 0.36 + Math.sin(t * 0.62) * 0.1; kLa.rotation.z = a; mLi.mesh.position.set(MX + 150 + a * 520, 420, 0); const f = 1 + 0.06 * Math.sin(t * 11) * Math.sin(t * 3.1); mLi.mesh.scale.set(f, f, 1); });
  // Regenspritzer auf dem Deck
  const spr = [];
  for (let i = 0; i < 34; i++) { const m = sD.maler({ kontur: 0 }); m.linien([[[-13, 0], [-20, 16]], [[0, 2], [0, 24]], [[13, 0], [20, 16]]], 3.5, 0xcfe4ec); m.flach(ellipse(0, 0, 20, 4, 0, 10), 0x9ab8d0, { alpha: 0.6 }); spr.push({ mesh: m.mesh, x: -300 + rz() * 1700, y: 560 - rz() * rz() * 700, ph: rz(), tp: 2.2 + rz() * 1.5 }); }
  ort.jeBild((t) => { for (const q of spr) { const u = mod(t * q.tp + q.ph, 1), g = (1 + (560 - q.y) / 500) * Math.sin(Math.PI * Math.min(1, u * 2.4)); q.mesh.position.set(q.x + Math.floor(t * q.tp + q.ph) % 5 * 67 % 300, q.y, 0); q.mesh.scale.set(g + 0.001, g * (0.6 + u) + 0.001, 1); } });

  // ---------- Vordergrund: Regen, fliegende Gischt, schwingender Block, Blitzschein ----------
  const sV = ort.schicht(84, 1.1), kBl = sV.knoten(); kBl.position.set(980, 2500, 0);
  const mBl = sV.maler({ kontur: 5, eltern: kBl });
  mBl.linie([[0, 0], [0, -700]], 16, 0x15121a); mBl.linie([[0, 0], [0, -700]], 8, 0x7a6a50);
  mBl.teil(ellipse(0, -770, 54, 78, 0, 22), 0x5a4640, { kontur: 5, schatten: 9 }); mBl.kreis(0, -770, 22, 0x2e2c3c, { kontur: 3.5, n: 14 }); mBl.linie([[0, -848], [0, -940]], 12, 0x15121a); mBl.linie([[0, -848], [0, -940], [-16, -960]], 6, 0x7a6a50);
  ort.jeBild((t) => { kBl.rotation.z = Math.sin(t * 1.3) * 0.12 + Math.sin(t * 0.62) * 0.05; });
  regen(ort, ort.schicht(86, 1.15), { dichte: 1.5, neig: -0.5, laenge: 120, alpha: 0.7, farbe: 0xd4e6f2, v: 2200, seed: 77 });
  const sF = ort.schicht(87, 1.2), fg = [];
  for (let i = 0; i < 9; i++) { const m = sF.maler({ kontur: 3 }); klumpen(m, [[0, 0, 12, 10], [10, 5, 8, 7]], SCHAUM, { schatten: 0, schraffur: false, n: 10 }); fg.push({ mesh: m.mesh, y: 300 + rz() * 1300, ph: rz(), v: 700 + rz() * 500, g: 0.7 + rz() }); }
  ort.jeBild((t) => { for (const q of fg) { const u = mod(t * q.v / 2400 + q.ph, 1); q.mesh.position.set(-700 + u * 2500, q.y + Math.sin(u * 5 + q.ph * 6) * 90 - u * 260, 0); q.mesh.scale.set(q.g, q.g, 1); q.mesh.rotation.z = t * 3 + q.ph * 6; } });
  const sS = ort.schicht(88, 0), mS = sS.maler({ kontur: 0 }); mS.flach(R(-3000, -3000, 4000, 5000), 0xbcd6ff, { alpha: 0.13 });
  ort.jeBild((t) => { const k = blitzZeit(t), nr = blitzNr(t); blitze.forEach((kn, i) => kn.scale.set(k > 0 && i === nr ? 1 : 0.0001, k > 0 && i === nr ? 1 : 0.0001, 1)); const an = k > 0.6 ? 1 : 0.0001; mS.mesh.scale.set(an, an, 1); });

  const A = (x, y) => dk(x, y).map((v) => Math.round(v));
  return ort.fertig({ deck: A(660, 440), deck_links: A(240, 440), reling: A(UX, 520), ueber_bord: A(UX, RT + 34), mast: A(MX, 520), laterne: A(MX + 144, 1290), kajuete_tuer: A(-285, 500), blitz: [700, 1900] }, { massstab: 0.55, blitzZeit });
}
