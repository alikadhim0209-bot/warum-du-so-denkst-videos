// o1b-Optionen: zeit tag|abend|sturm|nacht|strudel|rauch|unter; stadt:true (Hafenstadt Goa); saeule:true (Wassersäule); strudel:true; fontaene:t0 (Aufschlag-Fontäne); boot:true (Ruderboot mit Rudern, mehr.bootY/bootRot);
//   unter: teil 'steg'|'schiff', uboot [t0,t1], nacht; sicht:'oben' (Aufsicht auf Wasser). Teile in o1b_meer_teile.js.
// Zusatz für aceleben01 (F04, G01). Ohne diese Optionen bleibt das Bild wie bisher:
//   gewitter: true      dunkle Wolkenbank über dem Horizont (Ebene 8, hängt wie das ferne Meer an Parallaxe 0,25), zieht langsam. Farbe passt zur Zeit, oder gewitterFarbe: 0x…
//   blitz: [t, …]       Sekunden (Szenenzeit) mit einem dünnen Blitz aus der Wolkenbank zum Horizont (0,35 s, flackert, nie Vollbild). Baut die Wolkenbank mit. blitz_x: Mitte (760), blitz_streu (260).
//   breite: Zahl        Breite des Orts (Standard 2000). Für eine lange Kamerafahrt z. B. 6000; die Wolken werden dann aufgefüllt.
//   tief: true          die vorderste Welle reicht weiter nach unten (bis y −1900 statt −700): kein heller Streifen am unteren Bildrand bei Zoom unter 0,6.
//   Neuer Anker (nur mit gewitter/blitz): blitz (Fußpunkt des ersten Blitzes am Horizont, sonst [blitz_x, 1000]).
// meer.js – offenes Meer mit Wellen in 3 Schichten, Wolken, Horizont. opt.zeit: tag | abend | nacht | sturm
// Anker: boot (Platz für ein Boot zwischen 2. und 3. Welle), horizont, moewen (freier Himmel), gestirn (Sonne/Mond)
// Bewegung: alle Wellenbänder wogen und wandern gegeneinander, Glitzern/Spiegelung flimmert, Wolken ziehen,
// Möwen fliegen und schlagen mit den Flügeln, fernes Segelschiff fährt und schaukelt, Sterne funkeln (nacht),
// Regen fällt und Gischt fliegt (sturm), Fisch springt (tag/abend).
import { Ort, himmel, wolkenZug, voegel, wellen, regen, sterne, berge, rauch, treiben, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { giebelhaus, mod, sm } from './o1_teile.js';
import { meerExtras, baueUnter, baueOben } from './o1b_meer_teile.js';
import { gewitter } from './ace_zusatz.js';

const Z = {
  tag: { h: [0xe4f2f4, 0xc8e6f2, 0xaedaf0, 0x96caea, 0x80bae2], see: [0x6fb8de, 0x5aa6d4, 0x4a94c8, 0x3c82b8], wolke: 0xffffff, ws: undefined, k: 1, du: 0xd2e4ee },
  abend: { h: [0xfde4a4, 0xfbc486, 0xf2a07c, 0xd48a94, 0xa480ae], see: [0xe8a48a, 0xcf8a86, 0xa8708a, 0x805c84], wolke: 0xffe2cc, ws: 0xe09a90, k: 1, du: 0xf2b494 },
  nacht: { h: [0x34508a, 0x2a4078, 0x223466, 0x1b2a54, 0x152044], see: [0x2f4f86, 0x284476, 0x213a68, 0x1a2f58], wolke: 0x5a70a8, ws: 0x3a4c80, k: 1, du: 0x243868 },
  sturm: { h: [0x8a98a6, 0x74828f, 0x606e7e, 0x4e5a6c, 0x3e485a], see: [0x5a7f86, 0x4a6e78, 0x3c5c68, 0x2f4a58], wolke: 0x6c7888, ws: 0x464f60, k: 2.1, du: 0x6c7a88 },
  rauch: { h: [0xb0a498, 0x9a8e88, 0x827874, 0x6a6466, 0x565256], see: [0x6a7c78, 0x5a6c6a, 0x4a5c5c, 0x3a4c4e], wolke: 0x8a8484, ws: 0x5c5a5c, k: 1.4, du: 0x8c8480 },
};

export function baue(b, opt = {}) {
  if (opt.zeit === 'unter') return baueUnter(b, opt);
  if (opt.sicht === 'oben') return baueOben(b, opt);
  const zeit = Z[opt.zeit] ? opt.zeit : opt.strudel ? 'abend' : 'tag', C = Z[zeit], k = C.k;
  const ort = new Ort(b, { breite: Number(opt.breite) > 2000 ? Number(opt.breite) : 2000, hoehe: 2600, boden: 330 });
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, HY = 1000, rz = zufall(29);
  const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, HY - 200, 2600, C.h);
  const G = zeit === 'abend' ? [540, HY + 40, 170] : zeit === 'nacht' ? [760, 1560, 130] : [250, 1720, 80];
  if (zeit === 'nacht') sterne(m0, X0, HY + 60, X1, 2400, 90, { seed: 4 });
  if (zeit !== 'sturm') {
    const gf = zeit === 'nacht' ? 0xcfe0ff : 0xffffff;
    m0.flach(ellipse(G[0], G[1], G[2] * 1.9, G[2] * 1.9, 0, 48), gf, { alpha: 0.14 }); m0.flach(ellipse(G[0], G[1], G[2] * 1.4, G[2] * 1.4, 0, 48), gf, { alpha: 0.2 });
    if (zeit === 'nacht') { m0.teil(ellipse(G[0], G[1], G[2], G[2], 0, 48), 0xfdf6d4, { kontur: 3, konturFarbe: 0x1a2040, schatten: 10, schraffur: 36, schattenFarbe: 0xd8cc9c }); for (const [dx, dy, r] of [[-40, 30, 24], [30, 50, 14], [44, -24, 28], [-26, -46, 16]]) m0.flach(ellipse(G[0] + dx, G[1] + dy, r, r * 0.9, 0, 16), 0xe6dcb0); }
    else m0.flach(ellipse(G[0], G[1], G[2], G[2], 0, 48), zeit === 'abend' ? 0xfff0c0 : 0xfffbe6);
  }
  const wl = zeit === 'sturm'
    ? [{ x: -300, y: 1500, b: 900, h: 230, v: 46, seed: 2 }, { x: 500, y: 1750, b: 1000, h: 260, v: 38, seed: 5 }, { x: 1200, y: 1400, b: 800, h: 200, v: 54, seed: 7 }, { x: 100, y: 2000, b: 1100, h: 250, v: 34, seed: 9 }, { x: 900, y: 1200, b: 700, h: 150, v: 60, seed: 3 }, { x: -100, y: 1180, b: 600, h: 130, v: 66, seed: 6 }]
    : [{ x: -250, y: 1850, b: 480, h: 125, v: 15, seed: 2 }, { x: 480, y: 1540, b: 580, h: 145, v: 19, seed: 5 }, { x: 1180, y: 1950, b: 420, h: 105, v: 12, seed: 7 }, { x: 60, y: 1300, b: 340, h: 78, v: 23, seed: 9 }, { x: 1000, y: 1220, b: 300, h: 66, v: 17, seed: 11 }, { x: 1500, y: 1600, b: 440, h: 105, v: 21, seed: 4 }, { x: 700, y: 1100, b: 240, h: 44, v: 10, seed: 8 }];
  for (let q = 1, n0 = wl.length; q * 2000 < ort.breite; q++) for (let i = 0; i < n0; i++) wl.push({ ...wl[i], x: wl[i].x + q * 2000 + (i % 3) * 140, seed: wl[i].seed + q * 13 });   // aceleben01: breiter Ort, Wolken auffüllen
  wolkenZug(ort, ort.schicht(3, 0.12), wl, { farbe: C.wolke, schattenFarbe: C.ws, kontur: 2.5 });
  let gw = null;                                                                                        // aceleben01: Gewitter am Horizont
  if (opt.gewitter || opt.blitz != null) {
    const bz = typeof opt.blitz === 'string' ? opt.blitz.split(',').map(Number) : opt.blitz;
    gw = gewitter(ort, ort.schicht(8, 0.25), { x0: X0, x1: X1, y: HY, farbe: opt.gewitterFarbe ?? { abend: 0x6c5a7c, sturm: 0x49525f, nacht: 0x27325a, rauch: 0x545052 }[zeit] ?? 0x76828f,
      hell: zeit === 'abend' ? 0xf0a890 : undefined, blitz: bz, blitzX: Number(opt.blitz_x ?? 760), streu: Number(opt.blitz_streu ?? 260), v: 7 * k });
  }
  if (zeit !== 'nacht') voegel(ort, ort.schicht(6, 0.2), { n: zeit === 'sturm' ? 3 : 6, y0: 1150, y1: 1750, groesse: 32, v: zeit === 'sturm' ? 130 : 70, kontur: 2, seed: 8 });

  // fernes Meer
  const s1 = ort.schicht(10, 0.25), m1 = s1.maler({ kontur: 2.5, dunst: [C.du, 0.25] });
  m1.rechteck(X0, 500, X1 - X0, HY - 500, C.see[0], { kontur: 2.5 });
  berge(m1, -500, -80, HY, 90, mische(C.see[1], 0x86a890, 0.5), { seed: 3, n: 2, tief: 2, kontur: 2 });
  berge(m1, 1150, 1650, HY, 70, mische(C.see[1], 0x86a890, 0.5), { seed: 6, n: 2, tief: 2, kontur: 2 });
  const hell = zeit === 'nacht' ? 0xcfdcf6 : zeit === 'abend' ? 0xfff0c4 : zeit === 'sturm' ? 0xb8c8cc : 0xffffff;
  m1.wiege((x) => [16, 0, x * 0.03, 1.8]);
  for (let i = 0; i < 70; i++) { const y = HY - 14 - rz() * rz() * 330, x = X0 + rz() * (X1 - X0), w = (18 + rz() * 60) * (1 + (HY - y) / 300); m1.linie([[x, y], [x + w, y]], 2 + (HY - y) / 110, i % 3 ? hell : dunkler(C.see[0], 0.2)); }
  if (zeit === 'abend' || zeit === 'nacht') for (let i = 0; i < 26; i++) { const y = HY - 10 - i * 15, w = (zeit === 'abend' ? 150 : 90) * (0.5 + rz() * 0.9) * (1 + i * 0.03); m1.linie([[G[0] - w / 2 + (rz() - 0.5) * 40, y], [G[0] + w / 2 + (rz() - 0.5) * 40, y]], 4 + i * 0.25, hell); }
  m1.wiege(null);
  const sch = s1.maler({ kontur: 2, dunst: [C.du, 0.3] });                                             // fernes Segelschiff
  sch.teil([[-46, 0], [50, 0], [38, -20], [-36, -20]], 0x7a5440); sch.linien([[[-10, 0], [-10, 86]], [[22, 0], [22, 66]]], 3, 0x3a2e28);
  sch.teil([[-44, 12], [-14, 12], [-14, 80], [-38, 70]], 0xfdfaf0, { glatt: 1 }); sch.teil([[-6, 10], [18, 10], [18, 60], [-6, 76]], 0xf2ece0); sch.teil([[26, 8], [48, 8], [26, 60]], 0xf2ece0);
  ort.jeBild((t) => { sch.mesh.position.set(ort.x0 + ((700 + t * 11) % (ort.breite + 200)) - 100, HY - 6 + Math.sin(t * 1.3) * 3 * k, 0); sch.mesh.rotation.z = Math.sin(t * 1.3) * 0.05 * k; });
  wellen(s1.maler({ kontur: 2.5, dunst: [C.du, 0.15] }), X0, X1, 900, C.see[0], { amp: 9 * k, len: 120, yU: 400, schaum: hell, freq: 1.5, seed: 2 });
  // drei Wellenschichten
  const w1 = ort.schicht(20, 0.5); wellen(w1.maler({ kontur: 3, dunst: [C.du, 0.08] }), X0, X1, 790, C.see[1], { amp: 17 * k, len: 190, yU: 200, schaum: hell, versatz: 60, freq: 1.3, phase: 1, seed: 3 });
  const w2 = ort.schicht(40, 0.8); wellen(w2.maler({ kontur: 3.5 }), X0, X1, 580, C.see[2], { amp: 26 * k, len: 280, yU: -100, schaum: hell, versatz: 130, freq: 1.1, phase: 2.5, seed: 4 });
  const w3 = ort.schicht(82, 1.1); wellen(w3.maler({ kontur: 4.5 }), X0 - 100, X1 + 100, 300, C.see[3], { amp: 36 * k, len: 380, yU: opt.tief ? -1900 : -700, schaum: hell, versatz: 40, freq: 0.95, phase: 4, seed: 5 });
  // springender Fisch (taucht aus der 2. Welle auf und wieder ein – Bogenbahn, nie plötzlich im Bild)
  if (zeit === 'tag' || zeit === 'abend') {
    const kf = w1.knoten(), mf = w1.maler({ kontur: 2.5, eltern: kf });
    mf.teil(ellipse(0, 0, 30, 12, 0, 16), 0xa8c0d0, { schatten: 3, schraffur: false }); mf.teil([[-26, 0], [-46, 14], [-42, 0], [-46, -14]], 0x8aa6ba, {}); mf.flach(ellipse(18, 3, 2.6, 2.6, 0, 8), 0x15121a);
    ort.jeBild((t) => { const u = (t / 5.5) % 1, q = Math.min(1, u / 0.3), x = 250 + Math.floor(t / 5.5) % 3 * 260 + q * 170, y = 730 + Math.sin(Math.PI * q) * 150 - (u > 0.3 ? 200 : 0); kf.position.set(x, y, 0); kf.rotation.z = Math.cos(Math.PI * q) * 1.0; });
  }
  if (zeit === 'sturm') {
    regen(ort, ort.schicht(88, 1), { dichte: 1.6, v: 1900, neig: -0.38, laenge: 90 });
    const gs = ort.schicht(83, 1.1), sp = [];
    for (let i = 0; i < 14; i++) { const mg = gs.maler({ kontur: 2 }); mg.kreis(0, 0, 9, 0xe8f0f0, { n: 10 }); sp.push({ mesh: mg.mesh, x: X0 + rz() * (X1 - X0), ph: rz(), g: 0.5 + rz() }); }
    ort.jeBild((t) => { for (const q of sp) { const u = (t * 0.8 + q.ph) % 1; q.mesh.position.set(q.x + u * 160, 330 + Math.sin(Math.PI * u) * 220 * q.g, 0); const g = q.g * Math.sin(Math.PI * u); q.mesh.scale.set(g, g, 1); } });
  }
  const ex = meerExtras(ort, { opt, zeit, C, HY, rz, X0, X1, hell });
  return ort.fertig({ boot: [540, 330], horizont: [540, HY], moewen: [760, 1500], gestirn: [G[0], G[1]], stadt: [380, HY], strudel: [540, 470], saeule: [720, HY], fontaene: [opt.fontaene_x ?? 540, 330], ...(gw ? { blitz: gw.blitzPunkte[0] ?? [Number(opt.blitz_x ?? 760), HY] } : {}), ...ex.anker }, ex.mehr);
}
