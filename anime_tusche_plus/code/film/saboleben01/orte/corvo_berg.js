// corvo_berg.js – Berg Corvo hinter Fuschia (ruffyleben01, Agent o1b), abgeleitet von banditen_wald.js. Ein Ort, sechs Ansichten über opt.teil:
//   'huette'   Dadans Hütte (große Tür mit Klinke, Fenster, Dachziegel), Lagerfeuer, Wäscheleine, Holzstapel, Fässer, Räuber bei der Arbeit, Pfad bergauf (Garp!).
//   'wald'     Waldlauf: 6400 px breit, dichter Wald in 3 Tiefen, Weg mit Wurzeln, Lichtstrahlen, Affen in den Ästen, Nebel, Laub, Vögel (lang, für Mitfahrt-Kamera).
//   'schlucht' Schlucht mit Seilbrücke (Planken y = 500, Handseile, Brücke schwankt), Felswände, Wasserfall, Fluss unten, Nebel.
//   'fluss'    Ufer mit Fluss davor (Strömung), Trittsteine, Schilf, Libellen.     'dornen'  Dornengestrüpp am Weg (spitze Ranken).
//   'baumhaus' Schatzbaum mit Baumhaus, Strickleiter, Ast, Baumloch mit funkelnden Münzen; Müllberg-Rauch hinten, Krähen.
//   'lichtung' Lichtung mit Baumstumpf (Fläche oben y = 560), Lichtflecken, Libelle, Meer zwischen den Stämmen.
//   'klippe'   Klippenrand von hinten (Abendhimmel, Sonne, Brandung unten, Möwen, Rauch am Horizont), Rand bei y = 400.
// opt.zeit: 'tag' (Standard) | 'nachmittag' | 'abend' (klippe: abend).  opt.leute: false = ohne Hintergrund-Leute.
// boden = 400 (huette: Pfad steigt nach rechts, mehr.bodenY(x) liefert die Höhe; schlucht: Brücke 500).
// Anker je Teil: huette: huette_tuer, feuer, mitte, hang, pfad_unten [-200,400], pfad_oben, wasche; wald: mitte, weg_anfang, weg_ende; schlucht: bruecke_links/mitte/rechts, fluss, wasserfall;
//   fluss: ufer, wasser; baumhaus: ast, baumloch, plattform, leiter, stamm; lichtung: stumpf (Fuß), stumpf_oben [540,560], mitte; klippe: rand [540,400], sonne, horizont.
// Zusatz für aceleben01. Ohne diese Optionen bleibt jedes Bild wie bisher:
//   huette:  opt.schild: true        Holzschild mit dem Markenzeichen (geschnitzt) über Dadans Tür (B01). Neuer Anker: schild.
//   klippe:  opt.sonne: [t0, t1]     Die Sonne sinkt von t0 bis t1 (B02). Sie steht vorher opt.sonneHub (Standard 240) px höher und endet genau in der alten Lage.
//            opt.marine: true        Marine-Schiffe (Schiff S4, variante 'fern') als Schattenrisse am Horizont, Suchlichter schwenken (A02). Ebene 11, Parallaxe 0,25.
//                                    Auch eine Sekunde (ab dann zu sehen) oder { ab, licht, farbe, schiffe: [{ x, massstab, richtung }] }. Neuer Anker: marine (mittleres Schiff).
//            opt.zusatz: true        Baut NUR diese Zusätze, nicht die Klippe: für eine Szene, die die Klippe schon gelegt hat (Faden klippeAce aus hilf_ace_faeden.js reicht keine Optionen durch).
//                                    const z = legeOrt(b, baueCorvo, { teil: 'klippe', zusatz: true, sonne: [t0, t1], marine: true });  je Bild: z.zeichne(t).
//                                    Die sinkende Sonne liegt dann mit einem eigenen Stück Himmel auf Ebene 1 über der gemalten Sonne (unter den Wolken, Ebene 3).
import { Ort, himmel, wolkenZug, voegel, huegel, grasKante, bueschel, baum, hausJP, rauch, treiben, stein, fass, kiste, wellen, weg, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { mann, mod, sm } from './o1_teile.js';
import { zeichen } from '../motor/markenzeichen2d.js';
import { sonneSinkt, marineFern } from './ace_zusatz.js';

const ZEITEN = {
  tag: { h: [0xe6f0e0, 0xcfe6d6, 0xb4dcd8, 0x9acdd8, 0x86bed4], gras: 0x7ab062, fern: 0x7ea890, mitte: 0x5f9a6a, laub: [0x4f8a5a, 0x5a9a60, 0x6aa866], du: 0xc8dccc, wolke: 0xffffff, ws: undefined, ton: null },
  nachmittag: { h: [0xf6ecc8, 0xe6e4c4, 0xc8dcc8, 0xa6cdd2, 0x8ebfd4], gras: 0x86b062, fern: 0x86a68a, mitte: 0x62986a, laub: [0x52885a, 0x609a5c, 0x74a85e], du: 0xe0dcc0, wolke: 0xfff6e2, ws: 0xe8c8a0, ton: [0xf6d8a0, 0.1] },
  abend: { h: [0xfde2a8, 0xf9c08e, 0xef9f88, 0xcc8ea4, 0x9d84b4], gras: 0x7a9c58, fern: 0x8a8aa0, mitte: 0x5a8060, laub: [0x4a7a54, 0x5a8a56, 0x6a9658], du: 0xf2b494, wolke: 0xffe6d2, ws: 0xe6a298, ton: [0xe87a4c, 0.18] },
};

export function baue(b, opt = {}) {
  const teil = opt.teil ?? 'huette', zeit = ZEITEN[opt.zeit] ? opt.zeit : teil === 'klippe' ? 'abend' : 'tag', Z = ZEITEN[zeit];
  const breite = teil === 'wald' ? 6400 : 3400;
  const ort = new Ort(b, { breite, hoehe: 2800, boden: 400, ton: Z.ton });
  const X0 = ort.x0 - 100, X1 = ort.x1 + 100, DU = Z.du, rz = zufall(53 + teil.length), BO = 400, leute = opt.leute !== false;
  const sonneZeit = teil === 'klippe' && Array.isArray(opt.sonne) && opt.sonne.length === 2 ? opt.sonne.map(Number) : null;                          // aceleben01: Sonne sinkt
  const marine = (anker) => {                                                                                                                         // aceleben01: Marine-Schiffe am Horizont (HY = 980)
    if (teil !== 'klippe' || opt.marine == null || opt.marine === false) return;
    const mo = typeof opt.marine === 'object' ? opt.marine : typeof opt.marine === 'number' ? { ab: opt.marine } : {};
    const fl = marineFern(ort, b, { y: 980, ebene: 11, parallaxe: 0.25, farbe: mische(0x3a3a58, DU, 0.2), ...mo });
    anker.marine = [fl.schiffe.length > 1 ? (mo.schiffe?.[1]?.x ?? 600) : (mo.schiffe?.[0]?.x ?? 600), 980];
  };
  if (teil === 'klippe' && opt.zusatz) {                                                                                                               // nur die Zusätze (liegen über einer schon gelegten Klippe)
    const anker = { rand: [540, BO], sonne: [640, 880], horizont: [540, 980], mitte: [540, BO] };
    if (sonneZeit) { const sz = ort.schicht(1, 0.08); himmel(sz.maler({ kontur: 0, ohneTon: true }), X0 - 200, X1 + 200, 800, 2800, Z.h); sonneSinkt(ort, sz, { x: 640, y: 880, r: 150, zeit: sonneZeit, hub: opt.sonneHub ?? 240, farbe: zeit === 'abend' ? 0xfff0c0 : 0xfffbe6 }); }
    marine(anker);
    return ort.fertig(anker, {});
  }
  // ---------------------------------------------------------------- Himmel, Wolken, Vögel (alle Teile)
  const s0 = ort.schicht(0, 0.08), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 200, X1 + 200, 800, 2800, Z.h);
  const sonneX = teil === 'klippe' ? 640 : 2400, sonneY = teil === 'klippe' ? 880 : 2000, sr = teil === 'klippe' ? 150 : 80;
  if (sonneZeit) sonneSinkt(ort, s0, { x: sonneX, y: sonneY, r: sr, zeit: sonneZeit, hub: opt.sonneHub ?? 240, farbe: zeit === 'abend' ? 0xfff0c0 : 0xfffbe6 });
  else { m0.flach(ellipse(sonneX, sonneY, sr * 1.9, sr * 1.9, 0, 40), 0xffffff, { alpha: 0.14 }); m0.flach(ellipse(sonneX, sonneY, sr, sr, 0, 40), zeit === 'abend' ? 0xfff0c0 : 0xfffbe6); }
  wolkenZug(ort, ort.schicht(3, 0.14), [{ x: -100, y: 2000, b: 420, h: 100, v: 12, seed: 2 }, { x: 900, y: 1800, b: 480, h: 120, v: 16, seed: 5 }, { x: 1700, y: 2150, b: 380, h: 90, v: 11, seed: 7 }, { x: 2500, y: 1700, b: 440, h: 100, v: 14, seed: 9 }, { x: 3200, y: 2050, b: 360, h: 80, v: 18, seed: 3 }], { farbe: Z.wolke, schattenFarbe: Z.ws, kontur: 2.5 });
  voegel(ort, ort.schicht(6, 0.2), { n: 6, y0: 1500, y1: 1950, groesse: 24, v: 55, kontur: 2, seed: 12 });
  const anker = {}, mehr = {};
  // gemeinsame Bausteine
  const fernHuegel = (par = 0.3, h0 = 1100) => { const s = ort.schicht(10, par), m = s.maler({ kontur: 2.5, dunst: [DU, 0.45] }); huegel(m, (x) => h0 + 260 * Math.sin(x * 0.0021 + 1) + 100 * Math.sin(x * 0.006), X0, X1, 400, Z.fern); return s; };
  const waldReihe = (ebene, par, y0, hmin, hv, dunst, n, farbe, k0 = 0) => {
    const s = ort.schicht(ebene, par), m = s.maler({ kontur: 3, dunst: [DU, dunst] });
    for (let i = 0; i < n; i++) { const x = X0 + 60 + (i + 0.5) * ((X1 - X0 - 120) / n) + (rz() - 0.5) * 60; baum(m, x, y0 + 40 * Math.sin(x * 0.004 + k0), hmin + hv * rz(), Z.laub[i % 3], { seed: i + k0 + 3, kontur: 3, dick: 0.07 }); }
    return s;
  };
  const nebel = (ebene, y, n, a = 0.38) => { const s = ort.schicht(ebene, 0.9), nb = [];
    for (let i = 0; i < n; i++) { const m = s.maler({ kontur: 0, ohneTon: true }); m.flach(ellipse(0, 0, 340 + rz() * 220, 54 + rz() * 30, 0, 24), 0xffffff, { alpha: a * 0.5 }); m.flach(ellipse(0, 8, 240 + rz() * 140, 34 + rz() * 16, 0, 22), 0xffffff, { alpha: a * 0.5 }); nb.push([m, rz() * ort.breite, y + (rz() - 0.5) * 120, 10 + rz() * 14]); }
    ort.jeBild((t) => { for (const [m, x0, yy, v] of nb) m.mesh.position.set(ort.x0 - 300 + mod(x0 + v * t, ort.breite + 600), yy + Math.sin(t * 0.3 + x0) * 10, 0); }); };
  const vordergrundGras = (yfn, farbe = Z.gras) => { const s = ort.schicht(84, 1.12), m = s.maler({ kontur: 5 }); grasKante(m, yfn, X0, X1, dunkler(farbe, 0.1), { h: 130, schritt: 36, tief: 500, amp: 24, kontur: 4 }); return s; };
  const laub = (n = 10) => treiben(ort, ort.schicht(86, 1.1), { n, bereich: [ort.x0, 200, ort.x1, 1700], farben: [0x86b86a, 0xa9c86a, 0xd8b45a], groesse: 20, v: 80, fall: 45, seed: 9 });
  const affe = (s, x, y, h, phase) => {                                                                 // Affe hängt mit einer Hand am Ast und schwingt wie ein Pendel
    const piv = s.knoten(); piv.position.set(x, y, 0); const m = s.maler({ kontur: 2.2, eltern: piv });
    m.linie([[0, 0], [-h * 0.04, -h * 0.5]], 9, 0x5a3a24);                                                                  // Arm
    m.linie([[h * 0.08, -h * 1.0], [h * 0.34, -h * 1.12], [h * 0.44, -h * 0.9], [h * 0.3, -h * 0.74]], 7, 0x5a3a24);         // Schwanz
    m.linie([[-h * 0.08, -h * 1.05], [-h * 0.12, -h * 1.45]], 8, 0x5a3a24); m.linie([[h * 0.06, -h * 1.05], [h * 0.1, -h * 1.42]], 8, 0x5a3a24);   // Beine
    m.teil(ellipse(0, -h * 0.82, h * 0.2, h * 0.3, 0, 14), 0x7a4a2a, { kontur: 2.2, schatten: 3, schraffur: false });
    m.teil(ellipse(0, -h * 0.5, h * 0.17, h * 0.15, 0, 14), 0x8a5a34, { kontur: 2.2 }); m.teil(ellipse(0, -h * 0.47, h * 0.1, h * 0.085, 0, 12), 0xe8b48a, { kontur: 1.5 });
    m.kreis(-h * 0.05, -h * 0.53, 2.4, 0x15121a, { kontur: 0, n: 6 }); m.kreis(h * 0.05, -h * 0.53, 2.4, 0x15121a, { kontur: 0, n: 6 });
    ort.jeBild((t) => { piv.rotation.z = Math.sin(t * 1.3 + phase) * 0.34; });
  };
  const libelle = (s, cx, cy, ph) => { const k = s.knoten(), m = s.maler({ kontur: 1.6, eltern: k, ohneTon: true }); m.linie([[-18, 0], [18, 0]], 4, 0x3a8ac8); const fl = [];
    for (const sx of [-1, 1]) { const f = s.maler({ kontur: 1.2, eltern: k, ohneTon: true }); f.teil(ellipse(sx * 10, 6, 14, 5, sx * 0.4, 10), 0xdff4ff, { kontur: 1.2 }); fl.push(f.mesh); }
    ort.jeBild((t) => { const a = t * 0.8 + ph; k.position.set(cx + Math.sin(a) * 160 + Math.sin(a * 2.3) * 40, cy + Math.sin(a * 1.7) * 70, 0); k.rotation.z = Math.cos(a) * 0.3; fl[0].rotation.z = Math.sin(t * 34 + ph) * 0.5; fl[1].rotation.z = -Math.sin(t * 34 + ph) * 0.5; }); };
  const lichtstrahlen = (x, y, n = 4, br = 150) => { const s = ort.schicht(22, 0.9), ks = []; for (let i = 0; i < n; i++) { const k = s.knoten(); k.position.set(x + i * 340, y, 0); const m = s.maler({ kontur: 0, ohneTon: true, eltern: k }); m.flach([[-30, 0], [30, 0], [br, -1500], [br - 120, -1500]], 0xfff6d0, { alpha: 0.09 }); ks.push([k, i]); }
    ort.jeBild((t) => { for (const [k, i] of ks) { k.rotation.z = Math.sin(t * 0.3 + i) * 0.035; k.scale.x = 1 + 0.2 * Math.sin(t * 0.5 + i * 2); } }); };

  if (teil === 'huette') {
    fernHuegel(); waldReihe(14, 0.5, 700, 300, 120, 0.25, 22, Z.laub[0]); nebel(18, 520, 5);
    const s3 = ort.schicht(30, 1), m3 = s3.maler({ kontur: 4 });
    const gf = (x) => BO + Math.max(0, Math.min(90, (x - 300) * 0.05)) + 12 * Math.sin(x * 0.004) + 6 * Math.sin(x * 0.013);
    huegel(m3, gf, X0, X1, -500, Z.gras, { kontur: 3.5 }); mehr.bodenY = gf;
    weg(m3, [[-500, gf(-500) - 60], [200, gf(200) - 50], [900, gf(900) - 70], [1500, gf(1500) - 90], [2300, gf(2300) - 40]], 140, 90, mische(0xc8a870, 0xe8d8a8, 0.3), { kontur: 0 });   // Pfad
    const HX = 1750, HB = 760, HH = 760;
    m3.flach(ellipse(HX, gf(HX) - 8, HB * 0.58, 26, 0, 30), mische(Z.gras, 0x3a6a3a, 0.3));
    const hut = hausJP(m3, HX, gf(HX) + 6, HB, HH, { tuer: 0.0, fenster: [-0.72, 0.72], wand: 0xb68a58, holz: 0x6a4628, dach: 0x6a4a3a, dachH: 330, kontur: 4, licht: 0xffdc78, vorhang: null });
    const TUX = hut.tuer[0], TUY = hut.tuer[1];
    m3.teil([[TUX - 36, TUY + 380], [TUX + 36, TUY + 380], [TUX + 30, TUY + 470], [TUX - 30, TUY + 470]], 0x3a2a1c, { kontur: 3 });                // Türloch-Dunkel oben (Oberlicht)
    m3.kreis(TUX + 100, TUY + 380, 12, 0xd9b24a, { kontur: 3 }); m3.rechteck(TUX + 90, TUY + 330, 20, 50, 0x2a2a32, { kontur: 2.5 });                  // Klinke und Beschlag
    m3.rechteck(TUX - 150, gf(HX) - 2, 300, 22, 0x8a6a48, { kontur: 3 });                                                                               // Stufe
    if (opt.schild) {                                                                                                                                   // aceleben01 (B01): Holzschild mit Markenzeichen über der Tür
      const SY = TUY + 612, SW = 330, SH = 124, HZ = 0xa8763e;
      m3.linien([[[TUX - SW * 0.36, SY + SH / 2], [TUX - SW * 0.36, SY + SH / 2 + 34]], [[TUX + SW * 0.36, SY + SH / 2], [TUX + SW * 0.36, SY + SH / 2 + 34]]], 6, 0x3a2a1c);   // zwei Haken am Balken
      m3.teil([[TUX - SW / 2, SY - SH / 2 + 6], [TUX - SW / 2 + 10, SY + SH / 2], [TUX + SW / 2 - 6, SY + SH / 2 - 4], [TUX + SW / 2, SY - SH / 2], [TUX, SY - SH / 2 - 5]], HZ, { kontur: 4, schatten: 7, gleich: true });
      for (const dy of [-34, 6, 40]) m3.linie([[TUX - SW / 2 + 14, SY + dy], [TUX + SW / 2 - 14, SY + dy + 3]], 2, dunkler(HZ, 0.28));
      for (const sx of [-1, 1]) m3.kreis(TUX + sx * (SW / 2 - 20), SY, 5, 0x3a3a42, { kontur: 0, n: 8 });
      s3.gruppe.add(zeichen(b, { art: 'geschnitzt', x: TUX, y: SY + 2, breite: 190, ordnung: 5000, dreh: -0.012 }));
      anker.schild = [TUX, SY];
    }
    for (const [bx, w] of [[HX - HB / 2 - 70, 70], [HX + HB / 2 + 70, 70]]) { m3.rechteck(bx - w / 2, gf(bx) - 4, w, 300, 0x8a6a48, { kontur: 3, schatten: 5, schraffur: false }); }
    // Holzstapel + Fässer + Kiste
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) m3.kreis(2480 + i * 52 + r * 26, gf(2600) + 22 + r * 44, 24, r % 2 ? 0xb88a54 : 0xc89a64, { kontur: 3, n: 12 });
    m3.rechteck(2430, gf(2600) - 6, 360, 10, 0x6a4628, { kontur: 0 });
    fass(m3, 1050, gf(1050) + 4, 120, 146, { kontur: 3 }); fass(m3, 1170, gf(1170) + 4, 110, 130, { kontur: 3 }); kiste(m3, 2380, gf(2380) + 4, 120, 96, { kontur: 3 });
    // Wäscheleine (Wäsche weht)
    const WX0 = 760, WX1 = 1060, WY = gf(900) + 420;
    m3.rechteck(WX0 - 8, gf(WX0) - 4, 16, 440, 0x6a4628, { kontur: 3 }); m3.rechteck(WX1 - 8, gf(WX1) - 4, 16, 440, 0x6a4628, { kontur: 3 }); m3.linie([[WX0, WY], [(WX0 + WX1) / 2, WY - 36], [WX1, WY]], 4, 0xc8b078);
    const wm = s3.maler({ kontur: 2.5 }); wm.wiege((x, y) => [9, 0, x * 0.04, 1.5]);
    [[820, 0xf2efe6], [880, 0xc8322c], [940, 0xf2efe6], [1000, 0x5a8fd2]].forEach(([x, c]) => wm.teil([[x - 24, WY - 28], [x + 24, WY - 28], [x + 28, WY - 140], [x - 28, WY - 140]], c, { kontur: 2.5, schatten: 5, schraffur: false }));
    // Lagerfeuer
    const FX = 1380, FY = gf(FX), fm = s3.maler({ kontur: 3 });
    for (const a of [-50, 50]) fm.linie([[FX + a, FY + 2], [FX + a * 0.1, FY + 30]], 14, 0x6a4628);
    stein(fm, FX - 74, FY, 40, 28, 0x8a867c, { kontur: 3 }); stein(fm, FX + 74, FY, 40, 28, 0x8a867c, { kontur: 3 });
    const f1 = s3.maler({ kontur: 3 }), f2 = s3.maler({ kontur: 0 });
    f1.teil([[-40, 0], [40, 0], [28, 70], [10, 120], [-4, 60], [-18, 100], [-34, 50]], 0xe85a1c, { kontur: 3, glatt: 1 }); f2.flach([[-24, 0], [24, 0], [14, 56], [0, 84], [-12, 40]], 0xf6c23a);
    const fk = s3.knoten(); fk.position.set(FX, FY + 4, 0); f1.mesh.parent?.remove(f1.mesh); f2.mesh.parent?.remove(f2.mesh); fk.add(f1.mesh); fk.add(f2.mesh);
    const gl = s3.maler({ kontur: 0, ohneTon: true }); gl.flach(ellipse(0, 40, 120, 90, 0, 24), 0xffc060, { alpha: 0.1 }); gl.mesh.parent?.remove(gl.mesh); fk.add(gl.mesh);
    ort.jeBild((t) => { const k = 1 + 0.1 * Math.sin(t * 13) + 0.05 * Math.sin(t * 7.3); fk.scale.set(1 + 0.04 * Math.sin(t * 9), k, 1); });
    rauch(ort, s3, FX + 10, FY + 130, { groesse: 0.5, hoehe: 420, drift: 60, dauer: 5, n: 5, farbe: 0xd8d4cc });
    rauch(ort, s3, hut.dach[0] + 280, hut.dach[1] - 40, { groesse: 0.6, hoehe: 380, drift: 80, dauer: 6, n: 5, farbe: 0xe0dcd4 });
    if (leute) {
      mann(ort, s3, 910, gf(910) + 6, 340, { tun: 'waesche', hemd: 0x8a3a3a, hose: 0x4a4a52, haar: 0x2a1a10, phase: 0.4, kontur: 3 });
      mann(ort, s3, 2300, gf(2300) + 6, 360, { tun: 'hammer', hemd: 0x5a6a4a, hose: 0x4a3a2a, haar: 0x3a2a1a, hut: 0x6a5238, phase: 1.1, kontur: 3 });
      mann(ort, s3, 1560, gf(1560) + 8, 350, { tun: 'fegen', hemd: 0xc8b078, hose: 0x3d4660, haar: 0x1a1410, phase: 2.2, kontur: 3 });
      mann(ort, s3, 600, gf(600) + 6, 340, { tun: 'tragen', last: 'sack', weg: 300, hemd: 0x6a3a3a, hose: 0x4a4a52, haar: 0x5a3a1a, tempo: 0.8, kontur: 3 });
    }
    const s5 = vordergrundGras((x) => -20 + 26 * Math.sin(x * 0.009)); const m5 = s5.maler({ kontur: 5 });
    for (const [x, w] of [[-260, 140], [3400, 160]]) { m5.teil([[x - w, -400], [x + w, -400], [x + w * 0.7, 2200], [x - w * 0.7, 2200]], 0x6a4a30, { kontur: 5, schatten: 14 }); for (let k = 0; k < 6; k++) m5.linie([[x - w * 0.5 + k * w / 4, -300], [x - w * 0.4 + k * w / 4, 2100]], 3, dunkler(0x6a4a30, 0.35)); }
    laub(); Object.assign(anker, { huette_tuer: [TUX, TUY], huette: [HX, gf(HX)], feuer: [FX, FY], mitte: [540, BO], hang: [-200, BO], pfad_unten: [-200, gf(-200)], pfad_oben: [1450, gf(1450)], wasche: [910, gf(910)], tuer_hoehe: [TUX, TUY + 735] });
  }

  else if (teil === 'wald') {
    fernHuegel(0.3, 1000); waldReihe(12, 0.35, 760, 520, 160, 0.4, 44, Z.laub[0]); waldReihe(14, 0.55, 640, 700, 200, 0.28, 36, Z.laub[1], 5);
    lichtstrahlen(-1500, 2200, 12, 200); nebel(18, 560, 9);
    const sa = ort.schicht(24, 0.8);
    for (let i = 0; i < 10; i++) { const x = ort.x0 + 300 + i * 600 + rz() * 200; const m = sa.maler({ kontur: 3.5 }); const yb = 1260 + 160 * rz(); const sg = i % 2 ? 1 : -1;
      m.teil([[x - 60, yb - 40], [x + sg * 360, yb + 40], [x + sg * 380, yb + 70], [x - 60, yb + 30]], 0x5a3e28, { kontur: 3.5, schatten: 4, schraffur: false }); m.teil([[x - 60, -200], [x + 60, -200], [x + 50, 2600], [x - 50, 2600]], 0x6a4a30, { kontur: 4, schatten: 12 });
      if (i % 3 === 0) affe(sa, x + sg * 300, yb + 40, 170, i * 1.7); }
    const s3 = ort.schicht(30, 1), m3 = s3.maler({ kontur: 4 });
    const gf = (x) => BO + 20 * Math.sin(x * 0.003) + 10 * Math.sin(x * 0.011) - 20; mehr.bodenY = gf;
    huegel(m3, gf, X0, X1, -500, mische(Z.gras, 0x3a6a3a, 0.25), { kontur: 3.5 });
    weg(m3, Array.from({ length: 24 }, (_, i) => [ort.x0 - 100 + i * 290, gf(ort.x0 + i * 290) - 60 + 30 * Math.sin(i * 0.8)]), 200, 150, mische(0xc8a870, 0xe8d8a8, 0.25), { kontur: 0 });
    for (let x = ort.x0; x < ort.x1; x += 260 + rz() * 200) { const y = gf(x); for (const sg of [-1, 1]) m3.linie([[x, y - 30], [x + sg * 80, y - 54], [x + sg * 150, y - 40]], 14, 0x6a4a30); }          // Wurzeln auf dem Weg
    for (let x = ort.x0 + 80; x < ort.x1; x += 150 + rz() * 160) { bueschel(m3, x, gf(x) - 90 - rz() * 100, 50 + rz() * 70, mische(Z.gras, 0x2a6a3a, 0.4), { n: 4, kontur: 2 }); if (rz() < 0.3) { m3.kreis(x + 40, gf(x) - 50 - rz() * 50, 14, 0xc8322c, { kontur: 2, n: 10 }); m3.rechteck(x + 36, gf(x) - 86, 8, 36, 0xf2e8d0, { kontur: 1.5 }); } }
    for (let x = ort.x0 + 200; x < ort.x1; x += 520) { const h = 2300 + 300 * rz(), tx = x + rz() * 120; m3.teil([[tx - 90, gf(tx) - 50], [tx + 90, gf(tx) - 50], [tx + 60, gf(tx) + h], [tx - 60, gf(tx) + h]], 0x6a4a30, { kontur: 4, schatten: 14 }); for (let k = 0; k < 4; k++) m3.linie([[tx - 50 + k * 30, gf(tx)], [tx - 40 + k * 30, gf(tx) + h * 0.9]], 3, dunkler(0x6a4a30, 0.4)); m3.flach(ellipse(tx, gf(tx) + h + 40, 260, 160, 0, 24), Z.laub[(x / 520) % 3 | 0], { alpha: 0.0 }); }
    laub(24); vordergrundGras((x) => -30 + 30 * Math.sin(x * 0.01));
    for (const [x, y] of [[-600, 1500], [1600, 1620], [3800, 1560], [-2400, 1580]]) libelle(ort.schicht(40, 1), x, y, x * 0.01);
    Object.assign(anker, { mitte: [540, BO], weg_anfang: [ort.x0 + 400, BO], weg_ende: [ort.x1 - 400, BO] });
  }

  else if (teil === 'schlucht') {
    fernHuegel(0.3, 1150); nebel(12, 700, 6, 0.5);
    const sw = ort.schicht(14, 0.5), mw = sw.maler({ kontur: 3.5, dunst: [DU, 0.35] });
    mw.teil([[X0, -300], [X1, -300], [X1, 700], [1800, 640], [1500, 560], [1300, 500], [700, 460], [300, 500], [-100, 560], [X0, 700]], mische(0x7a7a80, DU, 0.35), { kontur: 3.5 });   // ferne Felsen
    const s3 = ort.schicht(30, 1), m3 = s3.maler({ kontur: 4 });
    const FEL = 0x8a8078, FELD = 0x6a6258;
    const links = [[X0, -500], [260, -500], [300, 120], [330, 300], [350, 500], [330, 700], [X0, 760]], rechts = [[X1, -500], [1180, -500], [1160, 140], [1140, 330], [1120, 500], [1140, 700], [X1, 760]];
    m3.teil(links, FEL, { kontur: 4, schatten: 14, glatt: 1 }); m3.teil(rechts, FEL, { kontur: 4, schatten: 14, glatt: 1 });
    for (const [x, y] of [[180, 100], [120, 320], [-300, 200], [1340, 150], [1500, 360], [1700, 220]]) { m3.linie([[x, y], [x + 40, y + 60], [x + 10, y + 120]], 4, FELD); }
    huegel(m3, (x) => x < 700 ? 500 + 40 * Math.sin(x * 0.01) : 500 + 40 * Math.sin(x * 0.01), X0, 260, 360, Z.gras); huegel(m3, (x) => 500 + 30 * Math.sin(x * 0.012), 1140, X1, 360, Z.gras);
    grasKante(m3, () => 500, X0, 300, dunkler(Z.gras, 0.1), { h: 40, kontur: 3 }); grasKante(m3, () => 500, 1120, X1, dunkler(Z.gras, 0.1), { h: 40, kontur: 3 });
    for (const [x, h] of [[-100, 700], [-520, 820], [1500, 760], [1920, 840]]) { baum(m3, x, 500, h, Z.laub[(x / 7) & 1], { seed: x, kontur: 3.5 }); }
    // Fluss in der Tiefe + Wasserfall rechts
    const sf = ort.schicht(26, 0.9), mf = sf.maler({ kontur: 3 });
    mf.teil([[380, -200], [1100, -200], [1100, 70], [380, 70]], 0x5aa0c8, { kontur: 3 }); mf.wiege((x, y) => [14, 0, x * 0.03, 1.5]);
    for (let i = 0; i < 16; i++) { const x = 400 + rz() * 650, y = -150 + rz() * 200, w = 40 + rz() * 60; mf.linie([[x, y], [x + w, y]], 3, i % 2 ? 0xffffff : 0x3c82b8); } mf.wiege(null);
    const wf = ort.schicht(28, 0.95), mfw = wf.maler({ kontur: 0 }); mfw.rechteck(1150, 80, 80, 800, 0xcfeaf2, { kontur: 0 }); mfw.wiege((x, y) => [0, 40, y * 0.03, 3.2]);
    for (let i = 0; i < 22; i++) mfw.linie([[1160 + rz() * 60, 100 + rz() * 760], [1160 + rz() * 60, 140 + rz() * 760]], 3, 0xffffff); mfw.wiege(null); mfw.flach(ellipse(1190, 80, 120, 36, 0, 24), 0xffffff, { alpha: 0.8 });
    // Seilbrücke: Planken y = 500, Handseile bei y = 800, hängt leicht durch, schwankt
    const sb = ort.schicht(40, 1), mb = sb.maler({ kontur: 3.5 }), BR0 = 300, BR1 = 1140, BY = 500, durch = (x) => -26 * Math.sin(Math.PI * (x - BR0) / (BR1 - BR0));
    mb.wiege((x, y) => [0, 5, x * 0.006, 0.9]);
    const pl = []; for (let x = BR0; x <= BR1; x += 20) pl.push([x, BY + durch(x)]);
    for (let x = BR0 + 6; x < BR1 - 20; x += 46) { const y = BY + durch(x); mb.teil([[x, y - 12], [x + 40, y - 12 + durch(x + 40) - durch(x)], [x + 40, y - 36 + durch(x + 40) - durch(x)], [x, y - 36]], x % 92 < 46 ? 0xb48a5a : 0xa07848, { kontur: 3, schatten: 3, schraffur: false }); }
    mb.linie(pl.map(([x, y]) => [x, y - 24]), 9, 0x7a5a38); mb.linie(pl.map(([x, y]) => [x, y + 300 + 40 * Math.sin(Math.PI * (x - BR0) / (BR1 - BR0)) * 0]), 7, 0x7a5a38);
    for (let x = BR0 + 60; x < BR1; x += 120) { const y = BY + durch(x); mb.linie([[x, y - 20], [x, y + 300]], 5, 0xc8b078); }
    mb.linie(pl.map(([x, y]) => [x, y + 300]), 8, 0xc8b078); mb.wiege(null);
    for (const x of [BR0 - 10, BR1 + 10]) mb.rechteck(x - 24, BY - 10, 48, 360, 0x6a4a30, { kontur: 4, schatten: 6, schraffur: false });
    const sv = ort.schicht(84, 1.12), mv = sv.maler({ kontur: 5 }); mv.teil([[X0, -400], [X0 + 700, -400], [X0 + 560, 700], [X0, 760]], 0x6a625a, { kontur: 5, schatten: 16 }); mv.teil([[X1, -400], [X1 - 760, -400], [X1 - 620, 700], [X1, 800]], 0x6a625a, { kontur: 5, schatten: 16 });
    voegel(ort, ort.schicht(35, 0.7), { n: 4, y0: 300, y1: 800, groesse: 26, v: 90, kontur: 2, seed: 4 }); laub(8);
    Object.assign(anker, { bruecke_links: [BR0, BY], bruecke_mitte: [720, BY], bruecke_rechts: [BR1, BY], fluss: [740, 70], wasserfall: [1190, 480], mitte: [720, BY] }); mehr.bodenY = (x) => (x > BR0 && x < BR1 ? BY + durch(x) : 500);
  }

  else if (teil === 'fluss' || teil === 'dornen') {
    fernHuegel(); waldReihe(14, 0.5, 680, 520, 160, 0.3, 26, Z.laub[0]); nebel(18, 560, 5);
    const s3 = ort.schicht(30, 1), m3 = s3.maler({ kontur: 4 });
    huegel(m3, (x) => BO + 14 * Math.sin(x * 0.005), X0, X1, -300, Z.gras, { kontur: 3.5 });
    for (let x = X0 + 100; x < X1; x += 230) bueschel(m3, x, BO - 40 - rz() * 60, 50 + rz() * 40, mische(Z.gras, 0x2a6a3a, 0.35), { n: 4, kontur: 2 });
    if (teil === 'fluss') {
      const sw = ort.schicht(36, 1), mw = sw.maler({ kontur: 3.5 });
      mw.teil([[X0, 330], [X1, 330], [X1, -300], [X0, -300]], 0x5aa0c8, { kontur: 3.5 });
      mw.wiege((x, y) => [26, 0, y * 0.02 + x * 0.004, 1.6]);
      for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = -250 + rz() * 560, w = 60 + rz() * 120; mw.linie([[x, y], [x + w, y]], 3.5, i % 2 ? 0xffffff : 0x3c82b8); } mw.wiege(null);
      for (const x of [300, 700, 1100, 1500]) stein(mw, x, 150 + 30 * Math.sin(x), 120, 70, 0x8a867c, { kontur: 3.5 });
      mw.linie([[X0, 336], [X1, 336]], 6, dunkler(Z.gras, 0.3));
      for (let x = X0 + 60; x < X1; x += 120) { const sc = s3.maler({ kontur: 2.5 }); sc.wiege((xx, y) => [8, 0, xx * 0.02, 1.4]); sc.linie([[x, 340], [x + 6, 480 + 80 * rz()]], 5, 0x7a9a4a); sc.linie([[x + 20, 340], [x + 14, 440 + 80 * rz()]], 5, 0x6a8a3a); sc.teil(ellipse(x + 6, 520, 6, 22, 0, 8), 0x6a4a30, { kontur: 1.5 }); }
      for (const [x, y] of [[300, 600], [1500, 520]]) libelle(ort.schicht(40, 1), x, y, x * 0.01);
      Object.assign(anker, { ufer: [540, BO], wasser: [540, 200] });
    } else {
      const sd = ort.schicht(38, 1), md = sd.maler({ kontur: 4 });
      for (const [x, w] of [[300, 520], [1100, 640], [1900, 520]]) { const k = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI; k.push([x - w / 2 + (i / 18) * w, BO - 30 + Math.sin(a) * (180 + 60 * rz()) + (i % 2 ? 36 : 0)]); } md.teil([[x - w / 2, BO - 40], ...k, [x + w / 2, BO - 40]], 0x4a5a3a, { kontur: 4, schatten: 10, schraffur: false });
        for (let i = 0; i < 22; i++) { const px = x - w / 2 + rz() * w, py = BO + 10 + rz() * 160, a = rz() * 6.28; md.linie([[px, py], [px + Math.cos(a) * 46, py + Math.sin(a) * 46]], 4.5, 0x2a2018); md.linie([[px + Math.cos(a) * 30, py + Math.sin(a) * 30], [px + Math.cos(a + 0.5) * 50, py + Math.sin(a + 0.5) * 50]], 3, 0x2a2018); } }
      Object.assign(anker, { mitte: [540, BO] });
    }
    laub(10); vordergrundGras((x) => -20 + 26 * Math.sin(x * 0.009));
  }

  else if (teil === 'baumhaus') {
    fernHuegel(); waldReihe(14, 0.45, 700, 420, 140, 0.3, 20, Z.laub[0]);
    const sh = ort.schicht(18, 0.6), mh = sh.maler({ kontur: 3, dunst: [DU, 0.3] });                           // Müllberg im Hintergrund (rechts) mit Rauch
    mh.teil([[1700, 400], [1900, 560], [2100, 660], [2300, 600], [2500, 700], [2750, 560], [2900, 400]], 0x7a746a, { kontur: 3, glatt: 1, schatten: 8, schraffur: false });
    for (const [x, y, w, c] of [[1950, 600, 60, 0xb4553f], [2200, 640, 80, 0x5a8fd2], [2420, 690, 70, 0xd9b24a], [2650, 640, 90, 0x8a8e96], [2050, 590, 50, 0x3f8a5a]]) mh.rechteck(x - w / 2, y, w, w * 0.7, c, { kontur: 2.5 });
    rauch(ort, sh, 2100, 640, { groesse: 0.9, hoehe: 700, drift: 120, dauer: 8, n: 6, farbe: 0xb8b0a8, dunst: [DU, 0.2] }); rauch(ort, sh, 2620, 700, { groesse: 0.8, hoehe: 640, drift: 90, dauer: 7, n: 5, farbe: 0xb8b0a8, dunst: [DU, 0.2] });
    const kr = ort.schicht(20, 0.7); voegel(ort, kr, { n: 5, y0: 800, y1: 1400, groesse: 26, farbe: 0x2a2a32, spitze: 0x15121a, schnabel: 0x3a3a42, v: 70, kontur: 2, seed: 33 });
    nebel(22, 520, 4, 0.3);
    const s3 = ort.schicht(30, 1), m3 = s3.maler({ kontur: 4 });
    huegel(m3, (x) => BO + 16 * Math.sin(x * 0.004) + 8 * Math.sin(x * 0.014), X0, X1, -400, Z.gras, { kontur: 3.5 });
    const TXs = 800;                                                                                                        // Schatzbaum
    m3.teil([[TXs - 260, BO - 30], [TXs - 200, BO + 200], [TXs - 170, BO + 900], [TXs - 190, 1700], [TXs + 190, 1700], [TXs + 170, BO + 900], [TXs + 210, BO + 200], [TXs + 280, BO - 30]], 0x7a5a42, { kontur: 4.5, schatten: 30, glatt: 1 });
    for (let k = 0; k < 9; k++) m3.linie([[TXs - 150 + k * 38, BO], [TXs - 130 + k * 36 + 10 * Math.sin(k), 1660]], 3.5, dunkler(0x7a5a42, 0.38));
    m3.teil([[TXs + 160, 1040], [TXs + 160, 1120], [1700, 1190], [1760, 1130], [1600, 1060]], 0x7a5a42, { kontur: 4.5, schatten: 10, schraffur: false, glatt: 1 });      // Ast rechts
    m3.teil([[TXs - 160, 1000], [TXs - 160, 1070], [TXs - 600, 1160], [TXs - 640, 1100], [TXs - 480, 1030]], 0x7a5a42, { kontur: 4.5, schatten: 10, schraffur: false, glatt: 1 });  // Ast links (Baumhaus)
    // Baumloch mit Münzen
    m3.teil(ellipse(TXs, 600, 100, 130, 0, 28), 0x2a1c12, { kontur: 5 }); m3.teil(ellipse(TXs + 10, 570, 66, 90, 0, 24), 0x120c08, { kontur: 0 });
    const mz = s3.maler({ kontur: 2.5 }); for (const [x, y] of [[-30, 520], [10, 500], [34, 540], [-6, 556], [26, 580], [-40, 570]]) mz.kreis(TXs + x, y, 12, 0xe8c24a, { kontur: 2.2, n: 10 });
    const fz = []; for (let i = 0; i < 6; i++) { const m = s3.maler({ kontur: 0, ohneTon: true }); const g = 9 + (i % 3) * 3; m.flach([[0, g], [g * 0.28, g * 0.28], [g, 0], [g * 0.28, -g * 0.28], [0, -g], [-g * 0.28, -g * 0.28], [-g, 0], [-g * 0.28, g * 0.28]], 0xffffff, { alpha: 0.95 }); fz.push([m, TXs + [-30, 10, 34, -6, 26, -40][i], [520, 500, 540, 556, 580, 570][i], i * 1.9]); }
    ort.jeBild((t) => { for (const [m, x, y, ph] of fz) { const p = Math.max(0, Math.sin(t * 2.6 + ph)); m.mesh.position.set(x, y, 0); m.mesh.scale.setScalar(p * p); } });
    // Baumhaus (links in der Krone) + Strickleiter
    const HXh = TXs - 520, HYh = 1160, hm = s3.maler({ kontur: 4 });
    hm.teil([[HXh - 200, HYh], [HXh + 200, HYh], [HXh + 200, HYh + 22], [HXh - 200, HYh + 22]], 0x8a5f38, { kontur: 4 });
    hausJP(hm, HXh, HYh + 22, 360, 260, { tuer: 0.2, fenster: [-0.55], wand: 0xb68a58, holz: 0x6a4628, dach: 0x5a7a4a, dachH: 150, kontur: 3.5, licht: 0xffdc78 });
    hm.linie([[HXh + 180, HYh + 22], [HXh + 300, HYh - 10]], 5, 0x6a4628);
    const lei = s3.maler({ kontur: 2.5 }); lei.wiege((x, y) => [10, 0, y * 0.006, 1.1]);
    lei.linie([[HXh + 180, HYh], [HXh + 190, BO + 40]], 5, 0xc8b078); lei.linie([[HXh + 250, HYh], [HXh + 260, BO + 40]], 5, 0xc8b078); for (let y = BO + 90; y < HYh; y += 70) lei.linie([[HXh + 184, y], [HXh + 256, y]], 6, 0x8a6a48);
    const kronen = ort.schicht(32, 1), mk = kronen.maler({ kontur: 4 });
    for (const [x, y, r] of [[TXs, 1900, 540], [TXs + 520, 1760, 360], [TXs - 560, 1700, 400], [TXs + 160, 2200, 420]]) mk.teil(ellipse(x, y, r, r * 0.62, 0, 40), Z.laub[1], { kontur: 4, schatten: 22 });
    treiben(ort, kronen, { n: 8, bereich: [TXs - 600, 800, TXs + 700, 1800], farben: [0x86b86a, 0xa9c86a], groesse: 22, v: 40, fall: 50, seed: 3 });
    for (let x = X0 + 200; x < X1; x += 260) bueschel(m3, x, BO - 40 - rz() * 50, 50 + rz() * 40, mische(Z.gras, 0x2a6a3a, 0.35), { n: 4, kontur: 2 });
    if (leute) { mann(ort, s3, 1500, BO + 4, 330, { tun: 'ducken', hemd: 0x6a3a3a, hose: 0x4a4a52, haar: 0x3a2a1a, phase: 0.8, kontur: 3 }); }
    laub(8); vordergrundGras((x) => -20 + 26 * Math.sin(x * 0.009));
    Object.assign(anker, { stamm: [TXs, BO], baumloch: [TXs, 600], ast: [1100, 1130], ast_links: [TXs - 400, 1090], plattform: [HXh, HYh + 22], leiter: [HXh + 220, BO], mitte: [540, BO] });
  }

  else if (teil === 'lichtung') {
    fernHuegel(0.3, 900);
    const sm0 = ort.schicht(11, 0.3), mm0 = sm0.maler({ kontur: 2, dunst: [DU, 0.2] });                                  // Meer zwischen den Stämmen
    mm0.rechteck(X0, 760, X1 - X0, 260, 0x5fa8d2, { kontur: 0 }); mm0.wiege((x, y) => [10, 0, x * 0.03, 1.4]); for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = 780 + rz() * 220; mm0.linie([[x, y], [x + 30 + rz() * 60, y]], 3, i % 2 ? 0xffffff : 0x3c82b8); }
    const gt = []; for (let i = 0; i < 12; i++) { const m = sm0.maler({ kontur: 0, ohneTon: true }); const g = 11 + rz() * 8; m.flach([[0, g], [g * 0.26, g * 0.26], [g, 0], [g * 0.26, -g * 0.26], [0, -g], [-g * 0.26, -g * 0.26], [-g, 0], [-g * 0.26, g * 0.26]], 0xffffff, { alpha: 0.9 }); gt.push([m, X0 + rz() * (X1 - X0), 790 + rz() * 200, rz() * 6.28]); }
    ort.jeBild((t) => { for (const [m, x, y, ph] of gt) { const p = Math.max(0, Math.sin(t * 2.4 + ph)); m.mesh.position.set(x, y, 0); m.mesh.scale.setScalar(p * p); } });
    waldReihe(14, 0.5, 640, 700, 200, 0.22, 30, Z.laub[0]);
    lichtstrahlen(-300, 2300, 6, 220); nebel(18, 520, 4, 0.25);
    const s3 = ort.schicht(30, 1), m3 = s3.maler({ kontur: 4 });
    huegel(m3, (x) => BO + 12 * Math.sin(x * 0.004) + 6 * Math.sin(x * 0.015), X0, X1, -400, Z.gras, { kontur: 3.5 });
    m3.flach(ellipse(540, BO - 30, 900, 90, 0, 40), heller(Z.gras, 0.14));                                              // helle Lichtung
    for (let x = X0 + 100; x < X1; x += 200 + rz() * 140) if (x < -300 || x > 1400) bueschel(m3, x, BO - 36 - rz() * 60, 54 + rz() * 40, mische(Z.gras, 0x2a6a3a, 0.35), { n: 4, kontur: 2 });
    const SX = 540, ST = 560, sm1 = s3.maler({ kontur: 4.5 });                                                             // Baumstumpf (Fläche oben y = 560)
    sm1.teil([[SX - 260, BO - 40], [SX - 170, BO + 60], [SX - 190, ST - 30], [SX + 190, ST - 30], [SX + 170, BO + 60], [SX + 270, BO - 40]], 0x7a5a42, { kontur: 4.5, schatten: 24, glatt: 1 });
    for (let k = 0; k < 6; k++) sm1.linie([[SX - 150 + k * 60, BO], [SX - 140 + k * 58, ST - 40]], 3.5, dunkler(0x7a5a42, 0.4));
    sm1.teil(ellipse(SX, ST, 200, 58, 0, 36), 0xd8b078, { kontur: 4.5, schatten: 6, schraffur: false });
    for (const [rx, ry] of [[150, 42], [100, 28], [50, 14]]) sm1.linie(Array.from({ length: 25 }, (_, i) => [SX + Math.cos(i / 24 * 6.283) * rx, ST + Math.sin(i / 24 * 6.283) * ry]), 3, 0xa8804c);
    for (const sg of [-1, 1]) sm1.linie([[SX + sg * 200, BO + 20], [SX + sg * 340, BO - 40], [SX + sg * 470, BO - 28]], 22, 0x6a4a30);
    for (const [x, y] of [[300, 200], [820, 260], [1100, 160], [-100, 220]]) libelle(ort.schicht(40, 1), x, y + 500, x * 0.02);
    const sfl = ort.schicht(26, 1), lf = []; for (let i = 0; i < 9; i++) { const m = sfl.maler({ kontur: 0, ohneTon: true }); m.flach(ellipse(0, 0, 110 + rz() * 90, 24 + rz() * 12, 0, 18), 0xfff6c8, { alpha: 0.2 }); lf.push([m, -800 + rz() * 2400, BO - 120 + rz() * 100, rz() * 6.28]); }
    ort.jeBild((t) => { for (const [m, x, y, ph] of lf) { m.mesh.position.set(x + Math.sin(t * 0.25 + ph) * 80, y + Math.sin(t * 0.4 + ph) * 10, 0); m.mesh.scale.setScalar(0.85 + 0.25 * Math.sin(t * 0.6 + ph)); } });
    laub(14); const s5 = vordergrundGras((x) => -20 + 26 * Math.sin(x * 0.009)); const m5 = s5.maler({ kontur: 5 });
    for (const [x, w] of [[-420, 130], [1560, 150]]) { m5.teil([[x - w, -400], [x + w, -400], [x + w * 0.7, 2200], [x - w * 0.7, 2200]], 0x6a4a30, { kontur: 5, schatten: 14 }); }
    Object.assign(anker, { stumpf: [SX, BO], stumpf_oben: [SX, ST], mitte: [SX, BO] });
  }

  else if (teil === 'klippe') {
    const HY = 980, C = { see: [0xe8a48a, 0xcf8a86, 0xa8708a, 0x805c84] };
    const s1 = ort.schicht(10, 0.25), m1 = s1.maler({ kontur: 2.5, dunst: [DU, 0.25] });
    m1.rechteck(X0, 480, X1 - X0, HY - 480, C.see[0], { kontur: 2.5 }); m1.wiege((x) => [16, 0, x * 0.03, 1.8]);
    for (let i = 0; i < 90; i++) { const y = HY - 12 - rz() * rz() * 460, x = X0 + rz() * (X1 - X0), w = (18 + rz() * 60) * (1 + (HY - y) / 300); m1.linie([[x, y], [x + w, y]], 2 + (HY - y) / 110, i % 3 ? 0xfff0c4 : dunkler(C.see[0], 0.2)); }
    for (let i = 0; i < 26; i++) { const y = HY - 10 - i * 14, w = 170 * (0.5 + rz() * 0.9) * (1 + i * 0.04); m1.linie([[sonneX - w / 2 + (rz() - 0.5) * 40, y], [sonneX + w / 2 + (rz() - 0.5) * 40, y]], 4 + i * 0.25, 0xfff0c4); } m1.wiege(null);
    const sch = s1.maler({ kontur: 2, dunst: [DU, 0.4] }); sch.teil([[-40, 0], [44, 0], [34, -16], [-30, -16]], 0x6a4a40); sch.linien([[[-8, 0], [-8, 60]], [[18, 0], [18, 46]]], 3, 0x3a2e28); sch.teil([[-34, 8], [-10, 8], [-10, 56], [-30, 48]], 0xf8ecd8, { glatt: 1 }); sch.teil([[-2, 8], [14, 8], [14, 42], [-2, 52]], 0xeedcc4);
    ort.jeBild((t) => { sch.mesh.position.set(ort.x0 + ((900 + t * 9) % (ort.breite + 200)) - 100, HY - 4 + Math.sin(t * 1.2) * 3, 0); sch.mesh.rotation.z = Math.sin(t * 1.2) * 0.05; });
    rauch(ort, s1, 1500, HY + 4, { groesse: 0.9, hoehe: 520, drift: 100, dauer: 9, n: 6, farbe: 0xc8b8b0, dunst: [DU, 0.3] });                // ferner Rauch am Horizont
    wellen(ort.schicht(14, 0.4).maler({ kontur: 3, dunst: [DU, 0.12] }), X0, X1, 700, C.see[1], { amp: 14, len: 200, yU: 300, schaum: 0xfff0c4, freq: 1.3, seed: 3 });
    const sk = ort.schicht(20, 0.7), mk = sk.maler({ kontur: 3.5 });                                                           // Brandung unten an den Klippenfüßen
    wellen(mk, X0, X1, 560, C.see[2], { amp: 24, len: 260, yU: 380, schaum: 0xffffff, freq: 1.1, seed: 5, versatz: 100 });
    for (const [x, w, h] of [[-500, 280, 250], [200, 220, 200], [1300, 300, 260], [1900, 240, 210]]) stein(mk, x, 520, w, h, mische(0x6a5a60, DU, 0.2), { kontur: 3.5 });
    voegel(ort, ort.schicht(24, 0.6), { n: 6, y0: 700, y1: 1300, groesse: 30, v: 80, kontur: 2, seed: 15 });
    const s3 = ort.schicht(30, 1), m3 = s3.maler({ kontur: 4 }), rand = (x) => BO + 10 * Math.sin(x * 0.01);                // Plateau + Rand bei y = 400
    m3.teil([[X0, -500], [X1, -500], [X1, rand(X1)], ...Array.from({ length: 60 }, (_, i) => [X1 - (i + 1) * ((X1 - X0) / 60), rand(X1 - (i + 1) * ((X1 - X0) / 60)) + 8 * ((i * 7) % 5 - 2)])], mische(Z.gras, 0x6a5a3a, 0.15), { kontur: 4, schatten: 12, schraffur: false });
    for (let i = 0; i < 30; i++) { const x = X0 + 40 + i * ((X1 - X0 - 80) / 30) + rz() * 40; m3.teil([[x - 40, rand(x) + 2], [x + 40, rand(x) + 2], [x + 28, rand(x) - 70 - 40 * rz()], [x - 20, rand(x) - 60 - 40 * rz()]], 0x7a6a58, { kontur: 3, schatten: 5, schraffur: false }); }   // Felskante
    grasKante(m3, rand, X0, X1, Z.gras, { h: 44, schritt: 16, tief: 60, kontur: 3 });
    for (let x = X0 + 120; x < X1; x += 220 + rz() * 160) bueschel(m3, x, rand(x) - 120 - rz() * 160, 56 + rz() * 40, dunkler(Z.gras, 0.1), { n: 4, kontur: 2 });
    const s5 = vordergrundGras((x) => -40 + 26 * Math.sin(x * 0.009), dunkler(Z.gras, 0.12));
    treiben(ort, ort.schicht(86, 1.1), { n: 8, bereich: [ort.x0, 100, ort.x1, 1200], farben: [0xd8b45a, 0xe89a5a, 0xa9c86a], groesse: 18, v: 70, fall: 25, seed: 4 });
    Object.assign(anker, { rand: [540, BO], sonne: [sonneX, sonneY], horizont: [540, HY], mitte: [540, BO] }); mehr.bodenY = rand;
    marine(anker);
  }
  return ort.fertig(anker, mehr);
}
