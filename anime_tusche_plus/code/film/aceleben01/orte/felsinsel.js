// felsinsel.js – Ort N6 „Flache Felsinsel im Meer“ (aceleben01, Szenen D03 und D04). Baukasten: bau_ort.js (+ blendMat aus o4_bau.js).
// Eine flache, breite Felsplatte knapp über dem Wasser. Rundum nur Meer, Horizont und Himmel. Hier kämpft Ace fünf Tage gegen Jinbe (D03),
// hier findet ihn Whitebeard (D04). Grauvioletter Fels (kühl, damit Haut, Orange und Feuer davor gut stehen). Meer- und Himmelsfarben wie orte/meer.js.
//
// AUFRUF
//   import { baue as baueFelsinsel } from '../orte/felsinsel.js';
//   const ort = legeOrt(b, baueFelsinsel, { zeit: 'tag', zyklus: [t0, 0.8], naechte: 5, ende: 'abend', dampf: [tA, tB] });   // D03
//   const ort = legeOrt(b, baueFelsinsel, { zeit: 'abend' });                                                                // D04
//   je Bild: ort.zeichne(t)   (t = dieselbe Zeit, in der t0, tA, tB angegeben sind – am einfachsten die Filmzeit)
//
// OPTIONEN
//   teil:   'platte' (einzige Ansicht; die Totale ist nur Kamera, siehe mehr.totale)
//   zeit:   'tag' (Standard) | 'abend' (Sonne halb im Meer, rechts der Mitte) | 'nacht' (Mond, Sterne, keine Möwen)
//   zyklus: [t0, dauer] – Zeitraffer ab t0: Tag → Nacht → Tag → Nacht … Jede Nacht und jeder Tag dauert „dauer“ Sekunden (Standard 0,8).
//           Sonne und Mond wandern im Bogen (Sonne geht rechts unter und links auf), der Himmel wird orange, dann blau, die Sterne kommen,
//           die Wolken ziehen schneller. Vor t0 steht alles wie bei „zeit“. Ohne zyklus bleibt die Tageszeit fest.
//   naechte: Zahl der Nächte im Zeitraffer (Standard 2, wie kuchen_insel.js; für „fünf Tage“: 5).
//   ende:   'tag' (Standard) | 'abend' | 'nacht' – so bleibt der Himmel nach dem Zeitraffer stehen ('abend' passt zum Anschluss an D04).
//   dampf:  Dampfschwaden über der Platte (Feuer trifft Wasser). Zahl 0…1 = fest · [t0, t1] = nur in dieser Zeit (wächst 0,5 s, vergeht 0,9 s)
//           · Funktion (t) => 0…1. Ohne Angabe: kein Dampf. Die Wölkchen steigen hinter den Figuren bis über die Köpfe (Ebene 46),
//           ein paar kleine ziehen vor den Beinen (Ebene 86,8). Im Zeitraffer nehmen sie die Farbe der Tageszeit an.
//   dampfOrt: [x, y] Fußpunkt der Dampfsäulen (Standard [560, 420] = zwischen den Ankern ace und jinbe).
//   gestirn: [x, y] – Platz von Sonne bzw. Mond für die gewählte „zeit“ (in Schicht-Koordinaten, siehe „Sonne und Kamera“).
//   figurenLicht: 0 = kein Farbschleier über den Figuren. Standard an: Abend 8 % Orange, Nacht 16 % Dunkelblau auf Ebene 87 (fest am Bild).
//           Feuer und Effekte der Szene, die leuchten sollen, auf Ebene 88 oder höher legen.
//
// MASSE: breite 3600 (x −1260 … 2340), hoehe 3200, y0 −500 (y −500 … 2700), boden = 400. Gemalt ist mehr: x −1900 … 2980, y −1700 … 5000.
//   Platte: Oberseite von y 300 (vordere Kante) bis y 560 (hintere Kante), x −1900 … 1840. Das rechte Ende (x 1840) ist rund und im Bild.
//   Nach links läuft die Platte aus dem Ort hinaus (dort flieht die Crew). Unter der vorderen Kante: Stirnseite, nasser Fuß, Wasser ab y ≈ 220.
//   Frei und eben (keine Steine, keine Pfützen, nur feine Risse): x −250 … 1510 bei y 335 … 530.
//   Liegeplatz für Ace: x 40 … 800 auf der Linie y 345 (vorn, damit der Liegende vor den Stehenden liegt). liegen() kippt über die Füße:
//   Mit richtung −1 die Figur auf den Anker liege_fuss stellen, dann liegt der Kopf links bei liege_kopf. Mit richtung +1 umgekehrt.
//   Figuren: Maßstab 0,40–0,50 auf y 340 … 470 (boden = 400). Weiter vorn = kleineres y und höhere Ebene.
//   Horizont: y 740 bei Kamera (540, 960). Das ist Hüfthöhe einer stehenden Figur. Stehende Köpfe sind im Himmel, Kniende und Liegende vor Meer und Fels.
//
// EBENEN (Nr. · Parallaxe). Mit zyklus liegt jede Schicht dreimal übereinander: Tag auf Nr., Abend auf Nr. + 0,3, Nacht auf Nr. + 0,6.
//   0 · 0,06 Himmel (0,9: Sterne) · 1 · 0,3 Sonne und Mond · 3 · 0,12 Wolken · 4 · 0,14 Möwen hoch · 6 · 0,3 Horizont, fernes Meer, drei ferne Klippen
//   (Platz für ein fernes Schiff: eigene Gruppe auf Ebene 7 bis 9 mit Parallaxe 0,3 am Anker schiff_fern) · 10 · 0,42 zwei Wellenbänder
//   · 14 · 0,62 zwei Wellenbänder, drei Felszacken mit Schaum · 16,9 · 0,62 Möwen tief über dem Wasser · 24 · 1 Wasser und Brandung an der hinteren Kante
//   · 26 · 1 Felsplatte (Oberseite, Stirnseite, nasser Fuß) · 30 · 1 Risse, Schichtlinien, Pfützen, Tang, Muscheln, Kiesel · 32 · 1 Felsbrocken an den Rändern
//   · 46 · 1 Dampf hinter den Figuren · [Figuren 50–71] · 82 · 1 Wasser und Schaum vor der Stirnseite · 84 · 1,12 Vordergrund: Welle, dunkle Felsspitzen
//   (nur y < 240) · 85 · 1,2 und 85,4 · 1,3 zwei große dunkle Wellen ganz vorn (y < −100, für die Totale) · 86 · 1,1 Gischt vorn
//   · 86,8 · 1 dünner Dampf vor den Beinen (bleibt unter der Hüfte) · 87 und 87,1 · 0 Farbschleier (figurenLicht).
//
// ANKER: mitte [540,400] · ace [300,400] · jinbe [820,405] · kampf [560,400] (Mitte zwischen beiden) · liege [420,345] (Mitte des Liegeplatzes)
//   · liege_fuss [770,345] und liege_kopf [80,345] (die beiden Enden des Liegeplatzes)
//   · whitebeard [1250,410] · feuerwand [−120,400] (Fußlinie der Feuerwand, links hinter Ace) · flucht_start [−300,440] · flucht_ende [−1100,440]
//   · kante_r [1840,400] (rechtes Ende der Platte) · kante_l [−1260,400] (linker Rand des Orts, die Platte geht dort weiter) · kante_vorn [540,300]
//   · kante_hinten [540,560] · horizont [540,740] · gestirn [x,y] (Sonne bzw. Mond der gewählten zeit) · schiff_fern [1500,740] · brocken_l [−640,546]
//   · brocken_r [1700,544].
// MEHR (am Ort): y0, teil, zeit, ton (Farbton des Felsens je Zeit), totale { x, y, zoom } (Vorschlag für die weite Einstellung), horizontY,
//   platte { x0, x1, yVorn, yHinten }, liege { x0, x1, y }, tau(t) (Tageslauf: 0 Mittag, 0,5 Sonnenuntergang, 1 Mitternacht, 2 nächster Mittag),
//   abend(t) und nacht(t) (0…1, wie stark Abend bzw. Nacht gerade ist), dampfK(t), gestirnWelt(kx, ky, t) → { sonne: [x, y], mond: [x, y] }.
//
// SONNE UND KAMERA: Sonne und Mond hängen mit Parallaxe 0,3 am Horizont. In Weltpunkten stehen sie bei [gx + 0,7 · (kx − 540), gy + 0,7 · (ky − 960)]
//   (kx, ky = Kameramitte). ort.gestirnWelt(kx, ky, t) rechnet das aus. Am Abend steht die Sonne bei gx 730: Blickt die Kamera auf Whitebeard
//   (kx ≈ 1100), steht sie hinter ihm (Welt-x ≈ 1120 … 1250).
//
// BEWEGT (nur aus t): alle Wellenbänder wogen · Glitzern und Lichtbahn flimmern · Wolken ziehen · Möwen fliegen hoch und tief (nicht nachts)
//   · Brandung spritzt an der hinteren Kante · Schaum wogt und Gischt spritzt vorn · Schaum an den Felszacken · Tang wiegt · Pfützen glitzern
//   · Sterne funkeln (nachts) · Dampf steigt (mit dampf) · mit zyklus wandern Sonne und Mond, der Himmel wechselt.
import { Ort, himmel, wolke, voegel, wellen, sterne, stein, klumpen, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { blendMat, bildSchleier, sm, k01, mod } from './o4_bau.js';
import { ellipse } from '../flach2d/form2d.js';

// Himmel und Meer je Zeit wie orte/meer.js. ton = Farbton für Fels und Dinge. Je Material 5 Töne: Grundton, Schatten, Rücklicht, Linie, Glanz.
const ZEITEN = {
  tag: {
    himmel: [0xe4f2f4, 0xc8e6f2, 0xaedaf0, 0x96caea, 0x80bae2], see: [0x6fb8de, 0x5aa6d4, 0x4a94c8, 0x3c82b8], dunst: 0xd2e4ee,
    schaum: 0xffffff, schaumS: 0xd3e5f3, glanz: 0xffffff, wolke: 0xffffff, wolkeS: 0xa9c4e2, pfuetze: 0x9fd0ea, pfuetzeH: 0xffffff, ton: null,
  },
  abend: {
    himmel: [0xfde4a4, 0xfbc486, 0xf2a07c, 0xd48a94, 0xa480ae], see: [0xe8a48a, 0xcf8a86, 0xa8708a, 0x805c84], dunst: 0xf2b494,
    schaum: 0xfff0dc, schaumS: 0xf2c4b4, glanz: 0xfff0c4, wolke: 0xffe2cc, wolkeS: 0xe09a90, pfuetze: 0xe6b4a6, pfuetzeH: 0xfff0c4, ton: [0xe87a4c, 0.2],
  },
  nacht: {
    himmel: [0x34508a, 0x2a4078, 0x223466, 0x1b2a54, 0x152044], see: [0x2f4f86, 0x284476, 0x213a68, 0x1a2f58], dunst: 0x243868,
    schaum: 0xcfdcf6, schaumS: 0x8296c8, glanz: 0xcfdcf6, wolke: 0x5a70a8, wolkeS: 0x3a4c80, pfuetze: 0x4a66a4, pfuetzeH: 0xcfdcf6, ton: [0x1c2a5c, 0.4],
  },
};
// Fels: Oberseite (Grundton), Schatten, Rücklicht (helle Kante), Linie (Risse), Glanz (nasse Lichter). Dazu Stirnseite und nasser Fuß.
const FELS = { oben: 0x9d98a8, schatten: 0x7b7688, hell: 0xbdb8c6, riss: 0x35313f, glanz: 0xdcd8e6, stirn: 0x6e6a78, stirnS: 0x4a4656, nass: 0x3d3a4a };
const TANG = { grund: 0x4a6a4a, schatten: 0x34503a, hell: 0x6a8a5a, linie: 0x243828, glanz: 0x9ab87a };
// Dampf je Zeit: Grundton, Schatten, Linie
const DAMPF = { tag: [0xfafcfe, 0xc3d0e2, 0x8394b0], abend: [0xfff1e2, 0xe6b8a8, 0xb07a70], nacht: [0xa9b9de, 0x6f84b4, 0x3c4c7c] };
const TAU = { tag: 0, abend: 0.5, nacht: 1 };
const HY = 740, VORN = 300, HINTEN = 560, ENDE_R = 1840;

export function baue(b, opt = {}) {
  const zeit = ZEITEN[opt.zeit] ? opt.zeit : 'tag';
  const zyk = Array.isArray(opt.zyklus) ? opt.zyklus : null;
  const ort = new Ort(b, { breite: 3600, hoehe: 3200, y0: -500, boden: 400 });
  const X0 = ort.x0 - 640, X1 = ort.x1 + 640, YU = -1700;

  // ================================================================ Tageslauf (nur aus t)
  // tau: 0 = Mittag, 0,5 = Sonnenuntergang, 1 = Mitternacht, 1,5 = Sonnenaufgang, 2 = Mittag …
  const tau0 = TAU[zeit];
  let tauE = tau0, T0 = 0, DAU = 0.8;
  if (zyk) {
    T0 = Number(zyk[0]) || 0; DAU = Math.max(0.15, Number(zyk[1] ?? 0.8));
    const n = Math.max(1, Math.round(opt.naechte ?? 2)), erste = tau0 < 1 ? 1 : 3, letzte = erste + 2 * (n - 1);
    tauE = letzte + ({ tag: 1, abend: 1.5, nacht: 0 }[opt.ende] ?? 1);
  }
  const SPANNE = tauE - tau0, RAMPE = SPANNE > 0 ? Math.min(0.5, 0.3 / SPANNE) : 0.5;
  const lauf = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u < RAMPE ? (u * u) / (2 * RAMPE * (1 - RAMPE)) : u > 1 - RAMPE ? 1 - ((1 - u) * (1 - u)) / (2 * RAMPE * (1 - RAMPE)) : (u - RAMPE / 2) / (1 - RAMPE));
  const tau = (t) => (zyk && SPANNE > 0 ? tau0 + SPANNE * lauf((t - T0) / (DAU * SPANNE)) : tau0);
  const hoch = (t) => Math.cos(Math.PI * tau(t));                       // 1 = Sonne oben, 0 = am Horizont, −1 = Mitternacht
  const nachtK = (t) => sm(-0.05, -0.8, hoch(t));
  const abendK = (t) => sm(0.75, 0.05, hoch(t));

  // Sonne und Mond (Schicht-Koordinaten bei Parallaxe 0,3)
  let SX = 300, SY = 1640, SA = 430, SU = 34, MX = 760, MY = 1560;
  const MA = 420;
  if (Array.isArray(opt.gestirn)) {
    if (zeit === 'tag') { SX = opt.gestirn[0]; SY = opt.gestirn[1]; }
    else if (zeit === 'abend') { SA = opt.gestirn[0] - SX; SU = opt.gestirn[1] - HY; }
    else { MX = opt.gestirn[0]; MY = opt.gestirn[1]; }
  }
  const sonneP = (t) => { const w = Math.PI * tau(t); return [SX + SA * Math.sin(w), HY + SU + (SY - HY - SU) * Math.cos(w)]; };
  const mondP = (t) => { const w = Math.PI * tau(t); return [MX - MA * Math.sin(w), HY + SU - (MY - HY - SU) * Math.cos(w)]; };

  // ================================================================ Die Welt einmal je Tageszeit malen
  // bm = Mischmaterial (Deckkraft aus t) für Abend und Nacht im Zeitraffer; null = fest.
  const male = (P, dv) => {
    const eigene = [], rz = zufall(77), rb = zufall(91);        // rb nur für die Lichtbahn: so bleibt rz in allen drei Durchgängen gleich
    const sch = (e, p) => { const s = ort.schicht(e + dv, p); eigene.push(s); return s; };
    const SEE = P.see;
    ort.ton = P.ton;

    // ---------------- 0 Himmel
    const m0 = sch(0, 0.06).maler({ kontur: 0, ohneTon: true });
    himmel(m0, X0 - 400, X1 + 400, HY - 140, 2960, P.himmel);
    m0.flach(R(X0 - 400, 2950, X1 + 400, 5600), P.himmel[4]);

    // ---------------- 3 Wolken (ziehen; im Zeitraffer schneller)
    const s3 = sch(3, 0.12), bahn = ort.breite + 900;
    const WOLKEN = [
      { x: -900, y: 800, b: 520, h: 56, v: 6, seed: 2 }, { x: 150, y: 846, b: 380, h: 46, v: 5, seed: 5 }, { x: 1250, y: 792, b: 600, h: 60, v: 7, seed: 7 }, { x: 2300, y: 830, b: 420, h: 48, v: 5.5, seed: 9 },
      { x: -520, y: 1610, b: 560, h: 140, v: 15, seed: 11 }, { x: 640, y: 1730, b: 540, h: 135, v: 19, seed: 4 }, { x: 1700, y: 1570, b: 480, h: 120, v: 13, seed: 8 }, { x: 2800, y: 1760, b: 600, h: 150, v: 17, seed: 3 },
      { x: 150, y: 2330, b: 760, h: 180, v: 22, seed: 6 }, { x: 1500, y: 2480, b: 700, h: 170, v: 20, seed: 12 },
    ];
    for (const w of WOLKEN) {
      const m = s3.maler({ kontur: w.h < 70 ? 2 : 3, ohneTon: true, dunst: w.h < 70 ? [P.dunst, 0.35] : null });
      wolke(m, 0, 0, w.b, w.h, { seed: w.seed, farbe: P.wolke, schattenFarbe: P.wolkeS, kontur: w.h < 70 ? 2 : 3 });
      m.mesh.position.y = w.y;
      ort.jeBild((t) => { m.mesh.position.x = ort.x0 - 450 + mod(w.x - ort.x0 + 450 + w.v * t + w.v * 26 * (tau(t) - tau0), bahn); });
    }

    // ---------------- 6 Horizont, fernes Meer, drei ferne Klippen, Glitzern, Lichtbahn
    const s6 = sch(6, 0.3), m6 = s6.maler({ kontur: 2.5, ohneTon: true, dunst: [P.dunst, 0.2] });
    m6.flach(R(X0, YU, X1, HY), SEE[0]);
    m6.linie([[X0, HY], [X1, HY]], 4, dunkler(SEE[0], 0.28));
    for (const [x, w, h, sd] of [[-470, 170, 44, 3], [-330, 90, 26, 5], [1420, 130, 36, 8]]) stein(m6, x, HY - 3, w, h, mische(SEE[1], mische(FELS.stirn, P.ton?.[0] ?? FELS.stirn, P.ton?.[1] ?? 0), 0.55), { kontur: 2, seed: sd });
    m6.wiege((x) => [16, 0, x * 0.03, 1.8]);
    for (let i = 0; i < 90; i++) { const y = HY - 10 - rz() * rz() * 150, x = X0 + rz() * (X1 - X0), w = (18 + rz() * 60) * (1 + (HY - y) / 200); m6.linie([[x, y], [x + w, y]], 2 + (HY - y) / 90, i % 3 ? P.glanz : dunkler(SEE[0], 0.2)); }
    const bahnX = P === ZEITEN.abend ? SX + SA : P === ZEITEN.nacht ? MX : null;
    if (bahnX !== null) for (let i = 0; i < 18; i++) { const y = HY - 9 - i * 8, w = (P === ZEITEN.abend ? 150 : 96) * (0.5 + rb() * 0.9) * (1 + i * 0.04); m6.linie([[bahnX - w / 2 + (rb() - 0.5) * 40, y], [bahnX + w / 2 + (rb() - 0.5) * 40, y]], 3.5 + i * 0.3, P.glanz); }
    m6.wiege(null);
    wellen(s6.maler({ kontur: 2.5, ohneTon: true, dunst: [P.dunst, 0.12] }), X0, X1, HY - 56, SEE[0], { amp: 8, len: 120, yU: YU, schaum: P.glanz, freq: 1.5, seed: 2 });

    // ---------------- 10 zwei Wellenbänder
    const s10 = sch(10, 0.42);
    wellen(s10.maler({ kontur: 3, ohneTon: true, dunst: [P.dunst, 0.08] }), X0, X1, 652, SEE[1], { amp: 12, len: 170, yU: YU, schaum: P.glanz, versatz: 60, freq: 1.35, phase: 1, seed: 3 });
    const m10 = s10.maler({ kontur: 3, ohneTon: true });
    wellen(m10, X0, X1, 616, mische(SEE[1], SEE[2], 0.5), { amp: 15, len: 230, yU: YU, schaum: P.glanz, versatz: 150, freq: 1.2, phase: 2.2, seed: 4 });
    if (bahnX !== null) { m10.wiege((x) => [14, 0, x * 0.04, 2.2]); for (let i = 0; i < 12; i++) { const y = 650 - rb() * 110, w = 26 + rb() * 50, x = bahnX + (rb() + rb() - 1) * 190; m10.flach([[x - w, y], [x, y + 4], [x + w, y], [x, y - 4]], P.glanz, { alpha: 0.9 }); } m10.wiege(null); }

    // ---------------- 14 zwei Wellenbänder, dazwischen drei Felszacken mit Schaum
    const s14 = sch(14, 0.62);
    wellen(s14.maler({ kontur: 3.5, ohneTon: true }), X0, X1, 582, SEE[2], { amp: 18, len: 290, yU: YU, schaum: P.glanz, versatz: 130, freq: 1.1, phase: 2.5, seed: 5 });
    const mz = s14.maler({ kontur: 4, dunst: [P.dunst, 0.1] });
    const zacke = (x, y, w, h, seed) => {
      const r = zufall(seed), L = [], Rr = [], n = 6;
      for (let i = 0; i <= n; i++) { const u = i / n, br = w * (0.5 - 0.36 * Math.pow(u, 0.8)); L.push([x - br + (r() - 0.5) * w * 0.1 - w * 0.06 * u, y + h * u]); Rr.push([x + br * 0.9 + (r() - 0.5) * w * 0.1 - w * 0.06 * u, y + h * u * (0.96 - 0.1 * r())]); }
      const spitze = [x - w * 0.1, y + h * 1.06], poly = [[x - w * 0.56, y - 30], ...L, spitze, ...Rr.slice().reverse(), [x + w * 0.52, y - 30]];
      mz.teil(poly, FELS.stirn, {});
      mz.flach([spitze, ...Rr.slice().reverse(), [x + w * 0.52, y - 30], [x + w * 0.12, y - 30], ...Rr.map(([px, py], i) => [px - (px - L[i][0]) * (0.34 + 0.06 * Math.sin(i * 2.1)), py])], FELS.stirnS);
      mz.flach([...L, spitze, ...L.slice().reverse().map(([px, py]) => [px + w * 0.07, py])], FELS.hell);
      for (let i = 1; i < n; i += 2) mz.linie([[L[i][0] + w * 0.1, L[i][1]], [x - w * 0.02, L[i][1] - h * 0.05], [Rr[i][0] - w * 0.14, Rr[i][1] - h * 0.02]], [3.5, 1.5], FELS.riss);
    };
    zacke(-190, 548, 190, 300, 11); zacke(-50, 544, 110, 150, 12); zacke(1390, 550, 170, 230, 13);
    const mf = s14.maler({ kontur: 3, ohneTon: true });
    mf.wiege((x, y) => [8, 6, x * 0.02, 2.0]);
    for (const [x, w] of [[-190, 150], [-50, 90], [1390, 130]]) klumpen(mf, [[x - w * 0.6, 556, w * 0.36, 17], [x, 548, w * 0.5, 21], [x + w * 0.6, 555, w * 0.36, 16]], P.schaum, { kontur: 3, schatten: 5, schattenFarbe: P.schaumS, schraffur: false, n: 18 });
    mf.wiege(null);
    wellen(s14.maler({ kontur: 3.5, ohneTon: true }), X0, X1, 544, mische(SEE[2], SEE[3], 0.5), { amp: 20, len: 340, yU: YU, schaum: P.glanz, versatz: 40, freq: 1.0, phase: 4, seed: 6 });

    // ---------------- 24 Wasser und Brandung an der hinteren Kante der Platte
    const s24 = sch(24, 1);
    wellen(s24.maler({ kontur: 3.5, ohneTon: true }), X0, X1 + 200, HINTEN + 18, mische(SEE[2], SEE[3], 0.8), { amp: 13, len: 250, yU: 200, schaum: P.glanz, versatz: 190, freq: 1.25, phase: 0.6, seed: 8 });
    const mb = s24.maler({ kontur: 3, ohneTon: true });
    mb.wiege((x, y) => [10, 7, x * 0.012, 2.1]);
    const bk = []; for (let x = X0; x < ENDE_R + 140; x += 96) { if (rz() < 0.72) bk.push([x + rz() * 30, HINTEN + 4 + rz() * 8, 44 + rz() * 34, 13 + rz() * 9]); }
    klumpen(mb, bk, P.schaum, { kontur: 3, schatten: 5, schattenFarbe: P.schaumS, schraffur: false, n: 16 });
    mb.wiege(null);
    // Gischt: Spritzkrone mit Tropfen. Sie entsteht klein, steigt, streckt sich und fällt klein zusammen (kein Ein- und Ausblenden).
    const spritzer = (s, liste, kontur) => {
      for (const q of liste) {
        const mq = s.maler({ kontur, ohneTon: true });
        mq.teil([[-25, 0], [-31, 15], [-19, 12], [-21, 35], [-9, 22], [-3, 47], [6, 24], [16, 39], [14, 14], [29, 19], [23, 0]], P.schaum, { glatt: 1 });
        mq.flach([[4, 2], [22, 2], [26, 16], [15, 12], [14, 32], [8, 20]], P.schaumS);
        for (const [x, y, r] of [[-27, 46, 4.5], [10, 58, 5.5], [27, 42, 4], [-7, 68, 3.5]]) mq.teil(ellipse(x, y, r, r * 1.25, 0, 10), P.schaum, { kontur: kontur * 0.7 });
        q.mesh = mq.mesh;
      }
      ort.jeBild((t) => { for (const q of liste) { const u = mod(t * q.tp + q.ph, 1), a = Math.sin(Math.PI * u), g = q.g * Math.pow(a, 0.6) + 0.001; q.mesh.position.set(q.x + q.dx * u * 40, q.y + a * q.hoch * 0.35, 0); q.mesh.scale.set(g * (1.1 - 0.25 * a), g * (0.45 + 0.85 * a), 1); q.mesh.rotation.z = q.dx * 0.25; } });
    };
    const hi = []; for (let i = 0; i < 22; i++) hi.push({ x: -1750 + (i / 21) * 3650 + (rz() - 0.5) * 70, y: HINTEN - 2, hoch: 26 + rz() * 52, tp: 0.38 + rz() * 0.22, ph: rz(), g: 0.55 + rz() * 0.6, dx: rz() - 0.5 });
    spritzer(s24, hi, 3);

    // ---------------- 26 Felsplatte: Stirnseite, nasser Fuß, Oberseite
    const s26 = sch(26, 1), m26 = s26.maler({ kontur: 5 });
    const vorn = [], hinten = [];
    for (let x = X0 - 120; x < ENDE_R - 60; x += 130) vorn.push([x, VORN + 5 * Math.sin(x * 0.011) + (rz() - 0.5) * 5]);
    vorn.push([ENDE_R, VORN]);
    for (let x = X0 - 120; x < ENDE_R - 90; x += 140) hinten.push([x, HINTEN + 6 * Math.sin(x * 0.009 + 1) + (rz() - 0.5) * 6]);
    hinten.push([ENDE_R - 24, HINTEN]);
    const kappe = [[ENDE_R + 58, VORN + 20], [ENDE_R + 92, VORN + 70], [ENDE_R + 76, VORN + 128], [ENDE_R + 34, VORN + 205]];
    const yV = (x) => { for (let i = 0; i < vorn.length - 1; i++) if (x >= vorn[i][0] && x <= vorn[i + 1][0]) { const u = (x - vorn[i][0]) / (vorn[i + 1][0] - vorn[i][0]); return vorn[i][1] + (vorn[i + 1][1] - vorn[i][1]) * u; } return VORN; };
    // Stirnseite bis knapp unter die Welle von Ebene 82 (tiefer schiene sie im Zeitraffer durch), mit Seitenfläche am rechten Ende
    const FUSS = 172;
    m26.teil([[X0 - 120, FUSS], ...vorn, kappe[0], kappe[1], [ENDE_R + 100, 250], [ENDE_R + 94, FUSS]], FELS.stirn, {});
    m26.flach([[ENDE_R, VORN], kappe[0], kappe[1], [ENDE_R + 100, 250], [ENDE_R + 94, FUSS], [ENDE_R - 14, FUSS]], FELS.stirnS);
    m26.flach([[ENDE_R - 60, VORN - 44], [ENDE_R - 4, VORN - 2], [ENDE_R - 14, FUSS], [ENDE_R - 90, FUSS]], FELS.stirnS, { art: 2 });
    // dicke Platte: helleres Band unter der vorderen Kante (Plattenrand), darunter die dunklere Wand
    const rand = vorn.map(([x, y], i) => [x, y - 44 - 5 * Math.sin(i * 1.7)]);
    m26.flach([...vorn, ...rand.slice().reverse()], mische(FELS.oben, FELS.stirn, 0.45));
    m26.linie(rand, [3.5, 3.5], FELS.riss);
    for (let x = X0; x < ENDE_R - 40; x += 150 + rz() * 210) m26.linie([[x, yV(x) - 3], [x + (rz() - 0.5) * 14, yV(x) - 24], [x + (rz() - 0.5) * 18, yV(x) - 45]], [3.5, 1.5], FELS.riss);
    for (let x = X0 + 60; x < ENDE_R - 80; x += 260 + rz() * 300) { const w = 70 + rz() * 90; m26.flach([[x, yV(x) - 6], [x + w, yV(x + w) - 6], [x + w - 12, yV(x + w) - 40], [x + 14, yV(x) - 40]], FELS.stirnS, { art: 2 }); }
    // nasser Fuß mit Algenrand
    const nass = []; for (let x = X0 - 120; x <= ENDE_R + 100; x += 60) nass.push([x, 246 + (rz() - 0.5) * 14]);
    m26.flach([[X0 - 120, FUSS], ...nass, [ENDE_R + 100, FUSS]], FELS.nass);
    m26.linie(nass, 9, TANG.grund); m26.linie(nass.map(([x, y]) => [x, y - 6]), 3.5, TANG.schatten);
    // Oberseite
    const oben = [...vorn, ...kappe, ...hinten.slice().reverse()];
    m26.teil(oben, FELS.oben, {});
    m26.flach([[ENDE_R - 190, VORN + 4], [ENDE_R, VORN], ...kappe, [ENDE_R - 24, HINTEN], [ENDE_R - 120, HINTEN - 30], [ENDE_R - 60, VORN + 90]], FELS.schatten, { art: 2 });   // rechte Rundung im Schatten
    m26.flach([...hinten, ...hinten.slice().reverse().map(([x, y]) => [x, y - 13])], FELS.hell);                                                                     // helle hintere Kante (Rücklicht)
    m26.flach([...vorn, ...vorn.slice().reverse().map(([x, y]) => [x, y + 7])], FELS.glanz, { alpha: 0.55 });                                                         // Lichtkante vorn
    // flache dunklere Felder (Unebenheiten), nur an den Rändern der freien Fläche kräftig
    for (let i = 0; i < 20; i++) {
      const x = X0 + 120 + rz() * (ENDE_R - X0 - 300), y = 318 + rz() * 150, w = 150 + rz() * 260, h = 14 + rz() * 20, frei = x > -330 && x + w < 1600;
      const p = [[x, y], [x + w * 0.3, y + h * 0.5], [x + w * 0.7, y + h * 0.4], [x + w, y], [x + w * 0.62, y - h * 0.45], [x + w * 0.24, y - h * 0.4]];
      m26.flach(p, FELS.schatten, { alpha: frei ? 0.22 : 0.5 });
      if (!frei) m26.flach(p.map(([px, py]) => [px + 10, py - 5]), FELS.schatten, { art: 2 });
    }

    // ---------------- 30 Schichtlinien, Risse, Pfützen, Tang, Muscheln, Kiesel
    const s30 = sch(30, 1), m30 = s30.maler({ kontur: 3 });
    const fuge = mische(FELS.oben, FELS.riss, 0.42);
    for (const y0 of [340, 392, 446, 506]) for (let x = X0; x < ENDE_R - 80; ) { const len = 180 + rz() * 420, pl = []; for (let u = 0; u <= 1.001; u += 0.25) pl.push([x + len * u, y0 + 5 * Math.sin((x + len * u) * 0.007 + y0) + (rz() - 0.5) * 4]); m30.linie(pl, [2.6, 1.2], fuge); x += len + 90 + rz() * 260; }
    for (let i = 0; i < 20; i++) {
      const x = X0 + 80 + rz() * (ENDE_R - X0 - 200), ab = rz() > 0.5, n = 3 + Math.floor(rz() * 3), pl = [[x, ab ? HINTEN - 6 : 306]];
      for (let j = 1; j <= n; j++) pl.push([pl[j - 1][0] + (rz() - 0.35) * 110, pl[j - 1][1] + (ab ? -1 : 1) * (20 + rz() * 30)]);
      m30.linie(pl, [3.8, 1.2], FELS.riss);
      if (rz() > 0.5) { const [qx, qy] = pl[Math.min(2, pl.length - 1)]; m30.linie([[qx, qy], [qx + 40 + rz() * 50, qy + (rz() - 0.5) * 22]], [3, 1], FELS.riss); }
    }
    // Pfützen: flach, spiegeln den Himmel, nur außerhalb der freien Fläche und ganz hinten
    const PF = [[-560, 356, 150, 17], [-930, 386, 120, 13], [-1480, 352, 170, 18], [1690, 356, 96, 13], [-240, 318, 84, 8], [1330, 317, 100, 8], [-190, 546, 110, 7], [1010, 547, 130, 7]];
    for (const [x, y, rx, ry] of PF) {
      m30.flach(ellipse(x, y, rx + 5, ry + 3.5, 0, 30), FELS.riss);
      m30.flach(ellipse(x, y - 1.5, rx, ry, 0, 30), P.pfuetze);
      m30.flach(ellipse(x - rx * 0.2, y + ry * 0.2, rx * 0.62, ry * 0.5, 0, 24), heller(P.pfuetze, 0.35), { alpha: 0.8 });
    }
    const mg = s30.maler({ kontur: 0, ohneTon: true });
    for (const [x, y, rx, ry] of PF) for (let j = 0; j < 3; j++) {
      const gx = x + (rz() - 0.5) * rx * 1.2, gy = y + (rz() - 0.5) * ry * 0.8, g = 5 + rz() * 6, ph = rz() * 6.28, fq = 2 + rz() * 2.5;
      mg.wiege((px, py) => [(px - gx) * 0.6, (py - gy) * 0.6, ph, fq]);
      mg.flach([[gx - g * 2.2, gy], [gx, gy + g * 0.5], [gx + g * 2.2, gy], [gx, gy - g * 0.5]], P.pfuetzeH);
    }
    mg.wiege(null);
    // Tang hängt über die vordere Kante und wiegt
    const mt = s30.maler({ kontur: 2.5 });
    for (const x of [-1620, -1180, -700, -380, 60, 470, 880, 1210, 1540, 1760]) {
      const xx = x + (rz() - 0.5) * 60, yy = yV(xx);
      mt.teil([[xx - 34, yy + 5], [xx - 14, yy + 13], [xx + 16, yy + 12], [xx + 36, yy + 4], [xx + 20, yy - 4], [xx - 22, yy - 4]], TANG.grund, { kontur: 2.5, glatt: 1 });
      mt.wiege((px, py) => { const k = (yy - py) / 44; return k > 0 ? [7 * k, 0, xx * 0.05, 1.6] : null; });
      for (let j = -2; j <= 2; j++) { const lx = xx + j * 13 + (rz() - 0.5) * 6, len = 22 + rz() * 26; mt.teil([[lx - 5, yy + 2], [lx + 5, yy + 2], [lx + 3 + (rz() - 0.5) * 8, yy - len * 0.6], [lx + (rz() - 0.5) * 10, yy - len]], j % 2 ? TANG.grund : TANG.schatten, { kontur: 2.2 }); }
      mt.wiege(null);
      mt.flach(ellipse(xx - 8, yy + 8, 9, 3, 0, 10), TANG.hell);
    }
    // Muscheln, ein Seestern, Kiesel (nur Ränder)
    for (const [x, y] of [[-470, 322], [-820, 540], [1580, 330], [1630, 534], [-1250, 330]]) { m30.teil([[x - 11, y], [x - 8, y + 9], [x, y + 13], [x + 8, y + 9], [x + 11, y], [x, y - 3]], 0xf0e2d0, { kontur: 2.2, glatt: 1 }); m30.linien([[[x, y - 1], [x, y + 11]], [[x, y - 1], [x - 6, y + 9]], [[x, y - 1], [x + 6, y + 9]]], 1.4, 0xb89a8a); }
    { const [x, y] = [1610, 372], st = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + 0.3, r = i % 2 ? 7 : 19; st.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.62]); } m30.teil(st, 0xe8804a, { kontur: 2.2 }); m30.flach(ellipse(x, y, 4, 2.6, 0, 8), 0xf7b27c); }
    for (let i = 0; i < 46; i++) {
      const x = X0 + 60 + rz() * (ENDE_R - X0 - 160), randStreifen = rz() > 0.5, y = randStreifen ? 306 + rz() * 22 : HINTEN - 26 + rz() * 20, w = 12 + rz() * 18;
      if (!randStreifen && x > -100 && x < 870) continue;                    // Liegeplatz bleibt frei
      stein(m30, x, y, w, w * 0.55, i % 3 ? FELS.stirn : FELS.hell, { kontur: 2.4, seed: i + 5 });
    }

    // ---------------- 32 Felsbrocken an den Rändern (keine in der Mitte)
    const s32 = sch(32, 1), m32 = s32.maler({ kontur: 4.5 });
    const brocken = (x, y, w, h, seed) => {
      m32.flach(ellipse(x + w * 0.1, y - 2, w * 0.62, 11, 0, 24), FELS.riss, { alpha: 0.3 });
      stein(m32, x, y, w, h, FELS.stirn, { kontur: 4.5, seed });
      m32.flach([[x - w * 0.34, y + h * 0.42], [x - w * 0.12, y + h * 0.86], [x + w * 0.1, y + h * 0.9], [x - w * 0.02, y + h * 0.5]], FELS.hell);
      m32.linie([[x - w * 0.02, y + h * 0.5], [x + w * 0.1, y + h * 0.9]], [3, 1.5], FELS.riss);
      m32.linie([[x + w * 0.16, y + h * 0.18], [x + w * 0.05, y + h * 0.44], [x + w * 0.2, y + h * 0.62]], [3.5, 1.5], FELS.riss);
    };
    brocken(-1330, 543, 310, 200, 21); brocken(-1130, 538, 120, 74, 22);
    brocken(-640, 546, 250, 168, 23); brocken(-500, 538, 124, 78, 24); brocken(-430, 310, 92, 44, 25);
    brocken(1700, 544, 232, 150, 26); brocken(1585, 538, 108, 70, 27); brocken(1760, 322, 84, 40, 28);

    // ---------------- 82 Wasser und Schaum vor der Stirnseite, Gischt
    const s82 = sch(82, 1), mvs = s82.maler({ kontur: 3.5, ohneTon: true });
    mvs.wiege((x, y) => [11, 6, x * 0.011, 1.9]);
    const vk = []; for (let x = X0; x < X1; x += 104) vk.push([x + rz() * 30, 226 + rz() * 12, 52 + rz() * 34, 14 + rz() * 8]);
    klumpen(mvs, vk, P.schaum, { kontur: 3.5, schatten: 6, schattenFarbe: P.schaumS, schraffur: false, n: 18 });
    mvs.wiege(null);
    wellen(s82.maler({ kontur: 4, ohneTon: true }), X0 - 100, X1 + 100, 204, SEE[3], { amp: 16, len: 300, yU: YU, schaum: P.schaum, versatz: 70, freq: 1.05, phase: 3.1, seed: 7 });
    const vg = []; for (let i = 0; i < 16; i++) vg.push({ x: -1650 + (i / 15) * 3600 + (rz() - 0.5) * 90, y: 224, hoch: 24 + rz() * 40, tp: 0.4 + rz() * 0.2, ph: rz(), g: 0.45 + rz() * 0.45, dx: rz() - 0.5 });
    spritzer(s82, vg, 3.5);

    // ---------------- 84 Vordergrund: dunkle Felsspitzen und große Welle (nur y < 240)
    const s84 = sch(84, 1.12), m84 = s84.maler({ kontur: 5.5 });
    const SPITZEN = [[-1560, 300, 150], [-840, 240, 120], [-150, 330, 172], [1010, 280, 150], [1730, 320, 165], [2470, 260, 130]];
    // Sockel endet hinter dem Schaum (y 80 bis 125). Tiefer schiene er im Zeitraffer als Rechteck durch die Welle.
    const SOCKEL = 82;
    for (const [x, w, h] of SPITZEN) {
      const r = zufall(x + 9), p = [[x - w * 0.51, SOCKEL], [x - w * 0.5, Math.max(SOCKEL, 40 + h * 0.3)], [x - w * 0.3 + r() * 20, 40 + h * 0.74], [x - w * 0.06, 40 + h], [x + w * 0.14, 40 + h * 0.82 + r() * 14], [x + w * 0.36, 40 + h * 0.5], [x + w * 0.52, Math.max(SOCKEL, 40 + h * 0.16)], [x + w * 0.54, SOCKEL]];
      m84.teil(p, FELS.stirnS, {});
      m84.flach([p[1], p[2], p[3], [x - w * 0.1, 40 + h * 0.7], [x - w * 0.28, 40 + h * 0.42], [x - w * 0.36, Math.max(SOCKEL, 40 + h * 0.1)]], FELS.stirn);
      m84.flach([p[2], p[3], [x - w * 0.12, 40 + h * 0.86], [x - w * 0.26, 40 + h * 0.66]], FELS.hell, { alpha: 0.8 });
      m84.flach([p[3], p[4], p[5], p[6], [x + w * 0.3, Math.max(SOCKEL, 40 + h * 0.16)], [x + w * 0.1, 40 + h * 0.5]], FELS.nass, { art: 2 });
      m84.linie([[x + w * 0.02, 40 + h * 0.86], [x + w * 0.1, 40 + h * 0.52], [x + w * 0.02, Math.max(SOCKEL, 40 + h * 0.26)]], [4, 1.5], FELS.riss);
    }
    const mvf = s84.maler({ kontur: 4, ohneTon: true });
    mvf.wiege((x, y) => [12, 8, x * 0.01, 1.7]);
    for (const [x, w] of SPITZEN) klumpen(mvf, [[x - w * 0.5, 104, w * 0.3, 20], [x, 96, w * 0.44, 24], [x + w * 0.52, 102, w * 0.3, 19]], P.schaum, { kontur: 4, schatten: 7, schattenFarbe: P.schaumS, schraffur: false, n: 20 });
    mvf.wiege(null);
    wellen(s84.maler({ kontur: 5, ohneTon: true }), X0 - 200, X1 + 200, 84, dunkler(SEE[3], 0.14), { amp: 28, len: 430, yU: YU, schaum: P.schaum, versatz: 40, freq: 0.95, phase: 4.6, seed: 9 });

    // ---------------- 85 zwei große, dunklere Wellen ganz vorn (für die Totale und für Kamerablicke nach unten)
    wellen(sch(85, 1.2).maler({ kontur: 5.5, ohneTon: true }), X0 - 300, X1 + 300, -150, dunkler(SEE[3], 0.24), { amp: 34, len: 520, yU: YU - 400, schaum: P.schaum, versatz: 210, freq: 0.9, phase: 1.3, seed: 10 });
    wellen(sch(85.4, 1.3).maler({ kontur: 6, ohneTon: true }), X0 - 400, X1 + 400, -440, dunkler(SEE[3], 0.34), { amp: 40, len: 640, yU: YU - 400, schaum: P.schaum, versatz: 90, freq: 0.85, phase: 5.2, seed: 11 });

    // ---------------- 86 Gischt vorn an den Felsspitzen
    const s86 = sch(86, 1.1), fg = [];
    SPITZEN.forEach(([x, w, h], i) => { for (let j = 0; j < 2; j++) fg.push({ x: x + (j ? w * 0.44 : -w * 0.46), y: 96, hoch: 50 + rz() * 60, tp: 0.34 + rz() * 0.18, ph: rz(), g: 0.9 + rz() * 0.7, dx: j ? 0.6 : -0.6 }); });
    spritzer(s86, fg, 4);

    ort.ton = null;
    return eigene;
  };

  const abendSicht = (t) => (nachtK(t) > 0.997 ? 0 : abendK(t));
  if (zyk) {
    male(ZEITEN.tag, 0);
    const bmA = blendMat(ort, abendSicht); for (const s of male(ZEITEN.abend, 0.3)) bmA.schicht(s);
    const bmN = blendMat(ort, nachtK); for (const s of male(ZEITEN.nacht, 0.6)) bmN.schicht(s);
  } else male(ZEITEN[zeit], 0);

  // ================================================================ 0,9 Sterne (nachts)
  if (zyk || zeit === 'nacht') {
    const ms = ort.schicht(0.9, 0.06).maler({ kontur: 0, ohneTon: true });
    sterne(ms, X0, HY + 70, X1, 3300, 300, { seed: 5 });
    if (zyk) blendMat(ort, (t) => sm(0.35, 1, nachtK(t))).maler(ms);
  }

  // ================================================================ 1 Sonne und Mond (Parallaxe wie der Horizont)
  const s1 = ort.schicht(1, 0.3);
  const ring = (m, r, f, liste) => { for (const [k, a] of liste) m.flach(ellipse(0, 0, r * k, r * k, 0, 48), f, { alpha: a }); };
  let kSonne = null, kMond = null;
  if (zyk || zeit !== 'nacht') {
    kSonne = s1.knoten();
    if (zyk || zeit === 'tag') {
      const m = s1.maler({ kontur: 0, ohneTon: true, eltern: kSonne });
      ring(m, 78, 0xffffff, [[3.4, 0.08], [2.4, 0.12], [1.6, 0.18], [1.22, 0.3]]);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283, l = i % 2 ? 2.0 : 2.5; m.flach([[Math.cos(a - 0.05) * 105, Math.sin(a - 0.05) * 105], [Math.cos(a) * 78 * l, Math.sin(a) * 78 * l], [Math.cos(a + 0.05) * 105, Math.sin(a + 0.05) * 105]], 0xffffff, { alpha: 0.5 }); }
      m.flach(ellipse(0, 0, 82, 82, 0, 48), 0xe8c890); m.flach(ellipse(0, 0, 78, 78, 0, 48), 0xfffbe0);
      if (zyk) blendMat(ort, (t) => 1 - abendK(t)).maler(m);
    }
    if (zyk || zeit === 'abend') {
      const m = s1.maler({ kontur: 0, ohneTon: true, eltern: kSonne });
      for (const [k, a] of [[7.5, 0.1], [5, 0.12]]) m.flach(ellipse(0, 0, 78 * k, 78 * k * 0.42, 0, 48), 0xffe9a0, { alpha: a });
      ring(m, 78, 0xffe08a, [[2.6, 0.1], [1.9, 0.14], [1.4, 0.2]]);
      m.flach(ellipse(0, 0, 82, 82, 0, 48), 0xe8a860); m.flach(ellipse(0, 0, 78, 78, 0, 48), 0xfff0b0);
      if (zyk) blendMat(ort, abendK).maler(m);
    }
  }
  if (zyk || zeit === 'nacht') {
    kMond = s1.knoten();
    const m = s1.maler({ kontur: 0, ohneTon: true, eltern: kMond });
    ring(m, 92, 0xbfd0ff, [[3.2, 0.07], [2.3, 0.1], [1.6, 0.15], [1.22, 0.26]]);
    m.flach(ellipse(0, 0, 92, 92, 0, 48), 0xf4f2e0);
    for (const [dx, dy, r] of [[-30, 22, 20], [26, -14, 14], [-6, -40, 10], [38, 34, 9], [-44, -18, 8]]) m.flach(ellipse(dx, dy, r, r * 0.9, 0, 16), 0xd6d4c6);
    if (zyk) blendMat(ort, (t) => sm(0.05, 0.6, nachtK(t))).maler(m);
  }
  ort.jeBild((t) => {
    if (kSonne) { const [x, y] = sonneP(t), g = 1 + 0.9 * abendK(t); kSonne.position.set(x, y, 0); kSonne.scale.set(g, g, 1); kSonne.rotation.z = zyk ? 0 : Math.sin(t * 0.25) * 0.05; }
    if (kMond) { const [x, y] = mondP(t); kMond.position.set(x, y, 0); }
  });

  // ================================================================ 4 und 16 Möwen (nicht nachts)
  if (zyk || zeit !== 'nacht') {
    const s4 = ort.schicht(4, 0.14), s16 = ort.schicht(16.9, 0.62);
    voegel(ort, s4, { n: 6, y0: 1250, y1: 1900, groesse: 26, v: 64, kontur: 2, seed: 14 });
    voegel(ort, s16, { n: 3, y0: 640, y1: 740, groesse: 34, v: 84, kontur: 2.4, seed: 23, richtung: -1 });
    if (zyk) blendMat(ort, (t) => 1 - nachtK(t)).schicht(s4).schicht(s16);
  }

  // ================================================================ 46 und 86,8 Dampf (Feuer trifft Wasser)
  let dampfK = () => 0;
  if (opt.dampf !== undefined && opt.dampf !== null && opt.dampf !== false && opt.dampf !== 0) {
    const d = opt.dampf;
    dampfK = typeof d === 'function' ? (t) => k01(d(t)) : Array.isArray(d) ? (t) => sm(d[0], d[0] + 0.5, t) * (1 - sm(d[1], d[1] + 0.9, t)) : () => k01(Number(d));
    const [dx, dy] = opt.dampfOrt ?? [560, 420];
    // Im Zeitraffer liegen drei Sätze Wölkchen genau übereinander (Tag, Abend, Nacht) und mischen sich wie der Rest des Orts.
    const saetze = zyk ? [['tag', () => 1], ['abend', abendSicht], ['nacht', nachtK]] : [[zeit, () => 1]];
    const wolken = (ebene, n, o) => saetze.forEach(([name, fn], j) => {
      const s = ort.schicht(ebene + j * 0.03, 1), rd = zufall(o.seed), [f, fs, fl] = DAMPF[name];
      const bm = blendMat(ort, (t) => (dampfK(t) > 0.01 ? o.alpha * fn(t) : 0));
      for (let i = 0; i < n; i++) {
        const m = s.maler({ kontur: o.kontur, konturFarbe: fl, ohneTon: true });
        klumpen(m, [[0, 0, 34, 26], [28, 10, 24, 20], [-27, 9, 23, 19], [4, 26, 24, 18], [-14, -16, 22, 15], [18, -14, 20, 14]], f, { kontur: o.kontur, schatten: 5, schattenFarbe: fs, schraffur: false, n: 18 });
        bm.maler(m);
        const sx = (rd() + rd() + rd()) / 3 - 0.5 + ((i % o.spalten) / Math.max(1, o.spalten - 1) - 0.5) * 0.5, dauer = o.dauer * (0.85 + rd() * 0.4), ph = rd(), drift = (0.3 + rd() * 0.7) * o.drift, gr0 = 0.8 + rd() * 0.5;
        ort.jeBild((t) => {
          const k = dampfK(t), u = mod(t / dauer + ph + i / n, 1), gr = Math.pow(k, 0.6) * gr0 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1)), 0.7) * (o.g0 + (o.g1 - o.g0) * u);
          m.mesh.position.set(dx + sx * o.breite + drift * u * u + Math.sin(u * 7 + i) * 14, dy + o.hub0 + o.hoehe * Math.pow(u, 1.35), 0);
          m.mesh.scale.set(gr + 0.001, gr + 0.001, 1); m.mesh.rotation.z = u * 0.8 + i;
        });
      }
    });
    wolken(46, 34, { seed: 41, alpha: 0.92, kontur: 2.5, spalten: 6, breite: 1300, hoehe: 780, hub0: 30, dauer: 3.6, drift: 150, g0: 0.75, g1: 2.5 });   // hinter den Figuren, steigt bis über die Köpfe
    wolken(86.8, 9, { seed: 43, alpha: 0.85, kontur: 2.2, spalten: 9, breite: 1500, hoehe: 210, hub0: -75, dauer: 2.8, drift: 80, g0: 0.5, g1: 1.25 });      // vor den Beinen, bleibt unter der Hüfte
  }

  // ================================================================ 87 Farbschleier über allem (fest am Bild), damit die Figuren im Licht des Orts stehen
  if (opt.figurenLicht !== 0 && opt.figurenLicht !== false) {
    if (zyk || zeit === 'abend') bildSchleier(ort, 0xe87a4c, zyk ? (t) => abendK(t) * (1 - nachtK(t)) : () => 1, { alpha: 0.08, ebene: 87 });
    if (zyk || zeit === 'nacht') bildSchleier(ort, 0x1c2a5c, zyk ? nachtK : () => 1, { alpha: 0.16, ebene: 87.1 });
  }

  const gestirn = zeit === 'nacht' ? [MX, MY] : zeit === 'abend' ? [SX + SA, HY + SU] : [SX, SY];
  const gestirnWelt = (kx = 540, ky = 960, t = 0) => { const v = ([x, y]) => [x + 0.7 * (kx - 540), y + 0.7 * (ky - 960)]; return { sonne: v(sonneP(t)), mond: v(mondP(t)) }; };
  return ort.fertig({
    mitte: [540, 400], ace: [300, 400], jinbe: [820, 405], kampf: [560, 400], liege: [420, 345], liege_fuss: [770, 345], liege_kopf: [80, 345], whitebeard: [1250, 410],
    feuerwand: [-120, 400], flucht_start: [-300, 440], flucht_ende: [-1100, 440],
    kante_r: [ENDE_R, 400], kante_l: [ort.x0, 400], kante_vorn: [540, VORN], kante_hinten: [540, HINTEN],
    horizont: [540, HY], gestirn, schiff_fern: [1500, HY], brocken_l: [-640, 546], brocken_r: [1700, 544],
  }, {
    y0: -500, teil: 'platte', zeit, ton: ZEITEN[zeit].ton, totale: { x: 620, y: 1180, zoom: 0.62 }, horizontY: HY,
    platte: { x0: X0, x1: ENDE_R, yVorn: VORN, yHinten: HINTEN }, liege: { x0: 40, x1: 800, y: 345 },
    tau, abend: abendK, nacht: nachtK, dampfK, gestirnWelt,
  });
}
