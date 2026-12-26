// stadt_am_berg.js – N1 „Stadt am Berg“ für aceleben01 (A01 und I07): die Randstadt unter dem Berg Corvo. Eine Kneipengasse am Abend.
// Hier stellt Ace seine Frage. Das erste und das letzte Bild des Films spielen hier.
// Alles frei aus Formen gezeichnet (kein Bild, kein Logo). Baukasten: bau_ort.js + o1_teile.js (mann).
//
// AUFRUF     import { baue as baueStadt } from '../orte/stadt_am_berg.js';
//            const ort = legeOrt(b, baueStadt, { teil: 'gasse' });      je Bild: ort.zeichne(t)
//
// OPTIONEN   teil: 'gasse' (Standard) – Gasse von vorn. Links die Kneipe, rechts das Giebelhaus mit Markise, hinten steigt die Gasse über eine Treppe zum Berg an.
//                  'unten'            – dieselbe Gasse von unten gesehen (für „U Männer“): die Hausfronten stehen doppelt so groß da und kippen nach innen,
//                                       Dach, Giebel, Schild und Laterne ragen hoch, der Himmel ist ein schmaler Streifen. Ohne Katze, Leute und Vordergrund.
//                                       Nur für die Bildmitte gebaut: Kamera x 400 … 700. Weiter links oder rechts verzerren Tür und Fenster stark.
//            zeit: 'abend' (Standard, einzige Tageszeit: warmes Orange, Laterne an, Fenster leuchten). Andere Werte werden wie 'abend' gebaut.
//            leute: false        = ohne Hintergrund-Leute (Trinker am Fenster, Zecher an der Tür, Frau mit Besen, Träger). Nur 'gasse'.
//                                  Die Leute sind halb so groß wie Filmfiguren. Steht eine Filmfigur direkt neben ihnen (z. B. „HT Staubwolke“ bei den Kisten): leute: false.
//            katze: 'sims' (Standard) = Katze sitzt auf dem Fenstersims rechts (x 1330). In „GK alle“ ist sie dann NICHT im Bild.
//                   'fass'            = Katze sitzt auf dem Fass mit dem Zeichen und schaut zu den Figuren. In „GK alle“ im Bild (für Startbild und Loop).
//                   false             = keine Katze. Nur 'gasse'.
//            katzeFlieht: t0     = ab dieser Zeit (dieselbe Zeit, die ort.zeichne bekommt) duckt sich die Katze, springt und rennt weg (Satz 5).
//                                  Vom Sims: nach rechts über die Kisten. Vom Fass: nach links an der Kneipentür vorbei. Ohne Angabe bleibt sie sitzen.
//            kistenStoss: t0     = ab dieser Zeit wackelt der Kistenstapel, die obere Kiste hüpft und bleibt schief auf den beiden unteren liegen (Satz 5).
//            kegel: false        = ohne den Lichtkegel der Laterne (Schicht 34).
//            vordergrund: false  = ohne die Vordergrund-Schicht 84 (Kiste und Fässer unten, Wimpelleine oben). Für Zoom unter 0,9 ausschalten:
//                                  sonst stehen Kiste und Fässer frei im Pflaster, und die Wimpelleine hängt mitten im Bild.
//                                  Die Wimpelleine (y 1782 … 1850) läuft quer über die ganze Breite. Bei Zoom 1 und Kamera y bis 990 ist sie nur ein Streifen am oberen Rand.
//
// MASSE      breite 3000 (x −960 … 2040), hoehe 3000, y0 −400 (y −400 … 2600), boden 400. Rückgabe: ort.bereich = [−960, −400, 2040, 2600].
//            Der Abend-Farbton [0xe87a4c, 0.2] ist fest eingebaut (es gibt kein ort.ton und kein ort.y0, wie bei allen Orten aus bau_ort.js).
//            Figuren: Füße auf y 390 … 425 (weiter vorn = kleineres y und höhere Ebene).
//            „GK alle“ (Startbild, am Bild geprüft): Ace als Kind Maßstab 0,6 · Männer 0,5 · Kamera x 540, y 930, Zoom 1.
//            Dann sind Fass mit Zeichen, Ace, drei Männer, Schild und Laterne im Bild (Bild zeigt x 0 … 1080, y −30 … 1890).
//            In 'unten': Männer 0,56, Kamera x 540, y 960, Zoom 1.
//            Die Türen und die Hintergrund-Leute sind für halbe Figurengröße gebaut (Tür 380 hoch, Leute 300). Darum: keine Filmfigur an eine Tür stellen.
//
// ANKER 'gasse'
//   mitte [540,400] · ace [380,390] (Startbild) · fremde_1 [615,400] · fremde_2 [765,425] · fremde_3 [900,395]
//   fass [120,400] (Fass 200 breit, Oberkante y 640) · zeichen [120,522] (Mitte des Markenzeichens, eingebrannt) · kneipe_ecke [210,400]
//   kneipe_tuer [−260,400] und haus_tuer [1740,400]: nur Lage der Türen, KEIN Standplatz für Filmfiguren (Türen sind nur 380 hoch)
//   schild [302,1223] (Mitte des Kneipenschilds) · laterne [928,1338] (Haken am Wandarm) · laterne_licht [928,1250] (Mitte des Glases) · waesche [610,1490]
//   katze [1330,868] (Fenstersims rechts; mit katze: 'fass' ist es [62,640]; ohne Katze fehlt der Anker)
//   kisten [1500,400] · kisten_oben [1505,676] (Oberkante der oberen Kiste in Ruhe; nach kistenStoss liegt ihre Mitte bei [1553,607], Drehung −0,2)
//   staub [1350,520] · haus_ecke [1010,400] · gasse_hinten [620,610] (Fuß der Treppe) · treppe_oben [620,900] · berg [660,1712] (Kuppe) · sonne [350,1640]
// ANKER 'unten' (ace, katze, kneipe_tuer, haus_tuer, staub, kisten_oben, gasse_hinten, treppe_oben gibt es hier nicht)
//   mitte [540,400] · fremde_1 [350,400] · fremde_2 [620,420] · fremde_3 [850,400] · fass [120,400] · zeichen [120,522] · kneipe_ecke [210,400] · haus_ecke [1010,400]
//   schild [__SCHILD_U__] (Mitte) · laterne [751,1507] (Haken) · laterne_licht [751,1401] · waesche [610,1660] · himmel [610,1760] · berg [660,1512] · sonne [575,1700] · kisten [1500,400]
//
// EBENEN (Nummer · Parallaxe · Inhalt)
//    0 · 0,06 · Abendhimmel (Violett oben, Orange unten), tiefe Sonne
//    3 · 0,12 · Wolkenbänder, Vögel
//    6 · 0,2  · Berg Corvo als Schattenriss, dünne Rauchfahne vom Müllberg
//   10 · 0,3  · obere Stadt: hohe Mauer mit Zinnen, Dächer, Türme mit Wimpeln
//   14 · 0,55 · hintere Häuserreihe, Treppe mit Torbogen, Schornsteinrauch
//   22 · 0,8  · mittlere Häuser, Boden der Gasse, hintere Wäscheleine, Schornsteinrauch
//   26 · 1,0  · Hausfronten: Kneipe links (Tür, Fenster, Schild), Giebelhaus rechts (Schaufenster, Markise, Laterne am Wandarm)
//   27 · 1,0  · vordere Wäscheleine quer über die Gasse, Rauch vom Kneipendach
//   30 · 1,0  · Pflaster, Rinnstein, Pfütze          31 · 1,0 · Lichtflecken am Boden
//   32 · 1,0  · Fass mit Markenzeichen, Hocker, Bank, Kistenstapel
//   34 · 1,0  · Lichtkegel der Laterne (höchstens 15 % Deckung). Liegt mit Absicht UNTER den Figuren: Er hellt nur Wand und Boden auf.
//               Über den Figuren (früher Ebene 88) bleichte er die schwarzen Tuschelinien braun, weil der Motor Deckung in linearen Farben mischt.
//   36 · 1,0  · Hintergrund-Leute, Katze (nur 'gasse')
//   84 · 1,12 · Vordergrund (nur 'gasse'): Kiste und Fässer unten (nur y < 230), Wimpelleine oben (y 1782 … 1850)
//   86 · 1,1  · treibender Staub, Laub
// Figuren stehen auf Ebene 50–71.
//
// BEWEGT 'gasse' (alles nur aus t): Laterne schwingt und flackert, ihr Lichtkegel und der Lichtfleck wandern mit · vordere und hintere Wäsche weht ·
//   Kneipenschild pendelt · Katze zuckt mit dem Schwanz (und flieht mit katzeFlieht) · Fensterlicht flackert · Trinker hebt hinter dem Fenster den Krug ·
//   Rauch aus drei Schornsteinen und vom Müllberg · Wolken ziehen · Vögel · Wimpel auf den Türmen · Markise zittert · Wimpelleine weht · Pfütze glitzert ·
//   Staub und Laub treiben · Leute.
// BEWEGT 'unten': Laterne schwingt und flackert (mit Lichtkegel) · Wäsche weht · Schild pendelt · Wolken ziehen · Vögel · Fensterlicht flackert · Rauch · Laub.
//
// MEHR (Rückgabe)  ort.kisten = Knoten des Kistenstapels, ort.kisteOben = Knoten der oberen Kiste. Der Ort setzt beide in jedem Bild neu;
//   wer sie selbst bewegen will, tut das NACH ort.zeichne(t). ort.zeigeVordergrund(an) schaltet Schicht 84 um.
//   ort.zeitName = 'abend', ort.teil = 'gasse' | 'unten', ort.fassGroesse = [200, 244].
// LOOP: Der Ort hängt nur von der Zeit ab, die ort.zeichne(u) bekommt. Gleiches u = gleiches Bild (für I07: dieselbe Zeit wie im Startbild geben).
import { Ort, himmel, wolkenZug, voegel, rauch, treiben, staub, fass, kiste, fahne, schrift, dunkler, heller, mische, R, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { mann, mod, sm } from './o1_teile.js';
import { zeichen } from '../motor/markenzeichen2d.js';

// Farben: je Material Grundton, Schatten (über dunkler()), Rücklicht, Linie (Tinte), Glanz
const F = {
  himmel: [0xf8bd70, 0xf2a25c, 0xde8668, 0xa26b86, 0x5a4a7a], sonne: 0xffd27a, dunst: 0xf0ae8a, wolke: 0xffd9b4, wolkeS: 0xd98c84,
  berg: 0x4a3d5e, bergFern: 0x86647e, bergLicht: 0xc4806c, mauer: 0x8a6a6a,
  wand: 0xe6cfa6, wandOG: 0xead7b2, wand2: 0xe2c6a4, holz: 0x5a3a26, tuer: 0x6e4a2e, dach: 0xb5553a, schiefer: 0x6f7088, stein: 0x8f887e, eckstein: 0xbfae98,
  pflaster: 0x8d8378, fuge: 0x5f574f, licht: 0xffc35a, lampe: 0xffb648, glas: 0x65708c, eisen: 0x2e2a32,
  fass: 0x9a6a3c, weiss: 0xf1ece0, rot: 0xc4473a, blau: 0x5f95b4, katze: 0x4f4656, laden: 0x3f6a5a, laden2: 0x7a4a3a,
};
const TON = [0xe87a4c, 0.2];

// ---------------------------------------------------------------------------------------------------------------- Bausteine
/** Fenster: malt das Glas in m. Rückgabe: fn(m2) malt Läden, Rahmen, Sprossen und Bank (später, damit Dinge hinter dem Glas davor liegen können). */
function fenster(m, cx, y, w, h, o = {}) {
  const an = !!o.an, glas = an ? (o.licht ?? F.licht) : (o.dunkel ?? F.glas), kw = o.kontur ?? m.kontur, p = o.rahmen ?? Math.max(6, w * 0.07), holz = o.holz ?? F.holz;
  m.rechteck(cx - w / 2 - p, y - p, w + 2 * p, h + 2 * p, holz, { kontur: kw });
  m.rechteck(cx - w / 2, y, w, h, glas, { kontur: 0 });
  if (an) m.flach(R(cx - w / 2, y, cx + w / 2, y + h * 0.36), mische(glas, 0xe07a30, 0.32));
  else m.flach([[cx - w / 2, y + h * 0.45], [cx + w * 0.15, y + h], [cx - w / 2, y + h]], 0xffffff, { alpha: 0.16 });
  return (m2 = m) => {
    if (o.laden) for (const s of [-1, 1]) {
      const lw = w * 0.42, lx = cx + s * (w / 2 + p + lw / 2 + 2);
      m2.rechteck(lx - lw / 2, y - p * 0.5, lw, h + p, o.laden, { kontur: kw * 0.8, schatten: 3, schraffur: false });
      for (let i = 1; i < 6; i++) m2.linie([[lx - lw * 0.36, y + (h * i) / 6], [lx + lw * 0.36, y + (h * i) / 6]], kw * 0.4, dunkler(o.laden, 0.4));
    }
    for (const [a, b, c, d] of [[-w / 2 - p, -p, p, h + 2 * p], [w / 2, -p, p, h + 2 * p], [-w / 2, h, w, p], [-w / 2, -p, w, p]]) m2.rechteck(cx + a, y + b, c, d, holz, { kontur: 0 });
    const nv = o.teilV ?? 1, nh = o.teilH ?? 1;
    for (let i = 1; i <= nv; i++) m2.linie([[cx - w / 2 + (w * i) / (nv + 1), y], [cx - w / 2 + (w * i) / (nv + 1), y + h]], Math.max(3, p * 0.55), holz);
    for (let i = 1; i <= nh; i++) m2.linie([[cx - w / 2, y + (h * i) / (nh + 1)], [cx + w / 2, y + (h * i) / (nh + 1)]], Math.max(3, p * 0.55), holz);
    if (o.bank !== false) m2.rechteck(cx - w / 2 - p * 2, y - p - p * 1.3, w + 4 * p, p * 1.3, o.bankFarbe ?? F.stein, { kontur: kw * 0.7 });
    if (o.blumen) { const by = y - p - p * 1.3; m2.rechteck(cx - w / 2 - p, by - p * 2.2, w + 2 * p, p * 2.2, 0x7a5236, { kontur: kw * 0.6 }); for (let i = 0; i < 5; i++) m2.kreis(cx - w * 0.42 + i * w * 0.21, by + p * 0.3, p * 1.2, i % 2 ? o.blumen : 0xf2e8a0, { kontur: kw * 0.4, n: 8 }); }
  };
}

/** Dach von der Traufseite: Trapez mit Ziegelreihen. x0 … x1 = Hauswand, y = Traufe, h = Höhe. o: ueber, ein (Einzug oben je Seite), reihe, ziegel */
function dach(m, x0, x1, y, h, hex, o = {}) {
  const kw = o.kontur ?? m.kontur, ue = o.ueber ?? 34, ein = o.ein ?? h * 0.42, a = x0 - ue, b = x1 + ue, c = (a + b) / 2, dk = dunkler(hex, 0.45);
  m.teil([[a, y], [b, y], [b - ein, y + h], [a + ein, y + h]], hex, { kontur: kw, schatten: o.schatten ?? 9, schraffur: o.schraffur ?? 30 });
  const n = Math.max(3, Math.round(h / (o.reihe ?? 30))), hw = (u) => (b - a) / 2 - ein * u;
  for (let i = 1; i <= n; i++) {
    const u = i / n, yy = y + h * u, w = hw(u), w0 = hw(u - 1 / n);
    if (i < n) m.linie([[c - w, yy], [c + w, yy]], kw * 0.4, dk);
    const nn = Math.max(3, Math.round((2 * w) / (o.ziegel ?? 46)));
    for (let j = 0; j < nn; j++) { const q = ((j + (i % 2) * 0.5 + 0.25) / nn) * 2 - 1; m.linie([[c + q * w, yy], [c + q * w0, yy - h / n]], kw * 0.3, dk); }
  }
  m.rechteck(a + ein - 6, y + h - 5, b - a - 2 * ein + 12, 14, dunkler(hex, 0.35), { kontur: kw });
  m.rechteck(a - 4, y - 9, b - a + 8, 17, dunkler(hex, 0.3), { kontur: kw });
}

/** Einfaches Haus (Traufseite): Wand, Schatten unter der Traufe, Fenster [[cx, y, w, h, an, laden]], Tür [cx, w, h], Kamin (x), Dach. Rückgabe { kamin } */
function haus(m, x0, x1, yB, yW, o = {}) {
  const kw = m.kontur, wand = o.wand ?? F.wand, dh = o.dachH ?? 150, erg = {};
  if (o.sockel) m.rechteck(x0 - 5, yB, x1 - x0 + 10, o.sockel, F.stein, { kontur: kw });
  const y0 = yB + (o.sockel ?? 0);
  m.rechteck(x0, y0, x1 - x0, yW - y0, wand, { kontur: kw, schatten: o.schatten ?? 8, schraffur: o.schraffur ?? 26 });
  m.flach(R(x0, yW - 40, x1, yW), dunkler(wand, 0.22)); m.flach(R(x0, yW - 74, x1, yW - 40), dunkler(wand, 0.3), { art: 2 });
  const sp = (o.fenster ?? []).map((f) => fenster(m, f[0], f[1], f[2], f[3], { an: f[4], laden: f[5], kontur: kw * 0.8 }));
  for (const fn of sp) fn(m);
  if (o.tuer) { const [tx, tw, th] = o.tuer; m.rechteck(tx - tw / 2 - 8, y0, tw + 16, th + 8, F.holz, { kontur: kw }); m.rechteck(tx - tw / 2, y0, tw, th, F.tuer, { kontur: kw * 0.5, schatten: 3, schraffur: false }); for (let i = 1; i < 4; i++) m.linie([[tx - tw / 2 + (tw * i) / 4, y0 + 4], [tx - tw / 2 + (tw * i) / 4, y0 + th - 4]], kw * 0.4, dunkler(F.tuer, 0.5)); m.kreis(tx + tw * 0.3, y0 + th * 0.48, 5, 0xe8c45a, { kontur: kw * 0.4, n: 8 }); }
  if (o.kamin != null) { m.rechteck(o.kamin - 20, yW + dh * 0.35, 40, dh * 0.95, 0xa8806a, { kontur: kw, schatten: 3, schraffur: false }); m.rechteck(o.kamin - 26, yW + dh * 1.3, 52, 12, F.stein, { kontur: kw }); erg.kamin = [o.kamin, yW + dh * 1.3 + 14]; }
  dach(m, x0, x1, yW, dh, o.dach ?? F.dach, { kontur: kw, ueber: o.ueber ?? 22, reihe: o.reihe, ziegel: o.ziegel, schatten: 6, schraffur: 20 });
  return erg;
}

/** Pflaster in Flucht: Reihen werden nach vorn höher, Fugen laufen auf den Fluchtpunkt zu. yO = Hinterkante, yU = Unterkante. */
function pflaster(m, x0, x1, yO, yU, hex, fuge, o = {}) {
  const VX = o.vx ?? 620, VY = o.vy ?? 640, r = zufall(o.seed ?? 5), hf = o.hf ?? 0.078, wf = o.wf ?? 0.27, zeilen = [];
  m.rechteck(x0, yU, x1 - x0, yO - yU, hex, { kontur: o.kontur ?? m.kontur });
  let y = yO, i = 0;
  while (y > yU + 1) { const yn = Math.max(yU, y - Math.max(o.hMin ?? 6, hf * (VY - y))); zeilen.push([y, yn, i++]); y = yn; }
  for (const [ya, yb, k] of zeilen) {                                                   // einzelne Steine etwas heller oder dunkler
    const wa = wf * (VY - ya), wb = wf * (VY - yb), off = (k % 2) * 0.5;
    if (wa < 16) continue;
    for (let j = Math.floor((x0 - VX) / wa) - 1; j <= Math.ceil((x1 - VX) / wa) + 1; j++) if (r() < 0.2) {
      const a = j + off, q = [[VX + a * wa, ya], [VX + (a + 1) * wa, ya], [VX + (a + 1) * wb, yb], [VX + a * wb, yb]];
      if (q[0][0] > x0 && q[1][0] < x1 && q[3][0] > x0 && q[2][0] < x1) m.flach(q, mische(hex, r() > 0.5 ? 0xffffff : 0x1c1830, 0.06 + r() * 0.07));
    }
  }
  for (const [ya, yb, k] of zeilen) {
    const wa = wf * (VY - ya), wb = wf * (VY - yb), off = (k % 2) * 0.5, lw = Math.min(4.5, 1.2 + (VY - ya) * 0.004);
    if (k > 0) m.linie([[x0, ya], [x1, ya]], lw, fuge);
    if (wa < 16) continue;
    for (let j = Math.floor((x0 - VX) / wa) - 1; j <= Math.ceil((x1 - VX) / wa) + 1; j++) { const a = j + off, xa = VX + a * wa, xb = VX + a * wb; if (xa > x0 + 2 && xa < x1 - 2 && xb > x0 + 2 && xb < x1 - 2) m.linie([[xa, ya], [xb, yb]], lw * 0.8, fuge); }
  }
}

/** Wäscheleine von a nach b mit Hemd, Hose, Tüchern. Alles weht (Wiegen im Shader). o: stuecke [[art, u, farbe]], groesse, durchhang, amp, freq, kontur, dunst */
function waesche(s, a, b, o = {}) {
  const m = s.maler({ kontur: o.kontur ?? 3, dunst: o.dunst }), g = o.groesse ?? 1, sag = o.durchhang ?? 34, amp = o.amp ?? 20, kw = o.kontur ?? 3;
  const P = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * Math.sin(Math.PI * u)];
  const pl = []; for (let i = 0; i <= 20; i++) pl.push(P(i / 20));
  m.linie(pl, 3 * g + 1, 0x3a2e28);
  const FORM = {
    hemd: [[-30, 0], [30, 0], [60, -30], [46, -48], [30, -34], [32, -92], [-32, -92], [-30, -34], [-46, -48], [-60, -30]],
    hose: [[-30, 0], [30, 0], [36, -108], [8, -108], [0, -42], [-8, -108], [-36, -108]],
    tuch: [[-36, 0], [36, 0], [38, -78], [14, -84], [-12, -76], [-38, -82]],
    laken: [[-78, 0], [78, 0], [80, -112], [40, -120], [0, -110], [-40, -120], [-80, -112]],
    socke: [[-10, 0], [10, 0], [11, -38], [28, -44], [26, -58], [-12, -58]],
  };
  const stuecke = o.stuecke ?? [['hemd', 0.13, F.weiss], ['hose', 0.29, F.blau], ['tuch', 0.43, F.rot], ['laken', 0.61, F.weiss], ['socke', 0.75, F.rot], ['hemd', 0.87, F.blau]];
  stuecke.forEach(([art, u, farbe], i) => {
    const [px, py] = P(u), H = 120 * g;
    m.wiege((x, y) => { const k = (py - y) / H; return k > 0.02 ? [amp * g * (0.25 + k), 3 * g * k, px * 0.021 + i * 1.7 + (o.phase ?? 0), o.freq ?? 2.6] : null; });
    m.teil(FORM[art].map(([x, y]) => [px + x * g, py + y * g + 3]), farbe, { kontur: kw, schatten: 4 * g, schraffur: 12 * g });
    if (art === 'hemd') m.linie([[px, py - 4 * g], [px, py - 30 * g]], kw * 0.5, dunkler(farbe, 0.4));
    if (art === 'laken') for (const q of [-0.45, 0.4]) m.linie([[px + q * 78 * g, py - 8 * g], [px + q * 80 * g, py - 100 * g]], kw * 0.5, dunkler(farbe, 0.25));
    m.wiege(null);
    for (const q of art === 'laken' ? [-60, 60] : art === 'socke' ? [0] : [-22, 22]) m.rechteck(px + q * g - 3 * g, py - 6 * g, 6 * g, 16 * g, 0xb48a5a, { kontur: kw * 0.5 });
  });
}

/** Hängende Laterne: Knoten am Haken (x, y), schwingt und flackert. g = Größe. Rückgabe { knoten, winkel(t) } */
function laterne(ort, s, x, y, g = 1, o = {}) {
  const k = s.knoten(); k.position.set(x, y, 0);
  const gk = s.knoten(k); gk.position.set(0, -63 * g, 0);
  const gl = s.maler({ kontur: 0, ohneTon: true, eltern: gk });
  gl.flach(ellipse(0, 0, 150 * g, 150 * g, 0, 30), F.lampe, { alpha: 0.08 }); gl.flach(ellipse(0, 0, 96 * g, 96 * g, 0, 26), F.lampe, { alpha: 0.11 }); gl.flach(ellipse(0, 0, 50 * g, 50 * g, 0, 20), 0xffd27a, { alpha: 0.16 });
  const m = s.maler({ kontur: (o.kontur ?? 3), eltern: k, ohneTon: true }), P = (pts) => pts.map(([a, b]) => [a * g, b * g]);
  m.linie(P([[0, 4], [0, -20]]), 5 * g, F.eisen);
  m.teil(P([[-10, -18], [10, -18], [27, -34], [-27, -34]]), F.eisen, {});
  m.teil(P([[-22, -34], [22, -34], [16, -92], [-16, -92]]), 0xffdc8c, {});
  m.flach(P([[-22, -34], [22, -34], [20, -52], [-20, -52]]), 0xffc35a);
  m.flach(ellipse(0, -70 * g, 7 * g, 13 * g, 0, 12), 0xf08a30); m.flach(ellipse(0, -73 * g, 4 * g, 7 * g, 0, 10), 0xffd060);
  for (const sx of [-1, 1]) m.linie(P([[sx * 22, -34], [sx * 16, -92]]), 3.5 * g, F.eisen);
  m.teil(P([[-19, -92], [19, -92], [9, -105], [-9, -105]]), F.eisen, {});
  m.kreis(0, -110 * g, 5 * g, F.eisen, { n: 10 });
  const ph = o.phase ?? 0, winkel = (t) => (o.amp ?? 0.07) * Math.sin(t * 1.15 + ph) + 0.025 * Math.sin(t * 2.7 + 1 + ph);
  ort.jeBild((t) => { k.rotation.z = winkel(t); const f = 1 + 0.07 * Math.sin(t * 7.3 + ph) + 0.04 * Math.sin(t * 17.1 + 2 * ph); gk.scale.set(f, f, 1); });
  return { knoten: k, winkel };
}

/** Warmer Lichtschein hinter einem beleuchteten Fenster: weiche Ellipse, pulsiert leicht (Fensterlicht flackert). */
function flackern(ort, s, cx, cy, rx, ry, seed = 1, eltern = null) {
  const m = s.maler({ kontur: 0, ohneTon: true, eltern });
  m.flach(ellipse(0, 0, rx, ry, 0, 20), 0xffe9a8, { alpha: 0.3 }); m.flach(ellipse(0, 0, rx * 0.6, ry * 0.6, 0, 16), 0xfff2c4, { alpha: 0.25 });
  ort.jeBild((t) => { const f = 0.84 + 0.1 * Math.sin(t * 5.1 + seed * 2.3) + 0.06 * Math.sin(t * 12.7 + seed) + 0.04 * Math.sin(t * 23 + seed * 5); m.mesh.position.set(cx, cy, 0); m.mesh.scale.set(f, f, 1); });
}

// ---------------------------------------------------------------------------------------------------------------- Ansichten
// Eine Ansicht bildet die „geraden“ Maße der Gasse auf das Bild ab. W(m) = Maler, der jeden Punkt abbildet. P(x, y) = Punkt. S(x, y) = Größe an der Stelle.
const GERADE = { W: (m) => m, P: (x, y) => [x, y], S: () => 1 };
function huelle(m, U, I, S) {
  const p = Object.create(m);
  p.flach = (pts, hex, o) => { m.flach(pts.map(([x, y]) => U(x, y)), hex, o); return p; };
  p.linie = (pl, w, hex, o) => { const c = pl[Math.floor(pl.length / 2)], k = S(c[0], c[1]); m.linie(pl.map(([x, y]) => U(x, y)), Array.isArray(w) ? w.map((v) => v * k) : w * k, hex, o); return p; };
  p.wiege = (fn) => { m.wiege(fn ? (x, y) => fn(...I(x, y)) : null); return p; };
  p._punkte = (pts, hex, alpha, art) => m._punkte(pts.map(([x, y]) => U(x, y)), hex, alpha, art);          // für kante() (Schattenband)
  return p;
}
/** Alles um dy nach unten schieben (Hintergrund im Blick von unten: der Horizont liegt tiefer). */
function schieben(dy) { const U = (x, y) => [x, y - dy], I = (x, y) => [x, y + dy], S = () => 1; return { W: (m) => huelle(m, U, I, S), P: U, S }; }
/** Hauswand von unten gesehen: um die Hausecke (cx, YB) K-fach größer (wir stehen nah davor), nach oben kippt sie zur Mitte VX und wird kleiner. */
function kippen(cx, YB, VX, K, D) {
  const U = (x, y) => { const h = (y - YB) * K, s = D / (D + h); return [VX + (cx + (x - cx) * K - VX) * s, YB + D * h / (D + h)]; };
  const I = (x, y) => { const q = Math.min(y - YB, D * 0.9), h = (D * q) / (D - q), s = D / (D + h); return [cx + (VX + (x - VX) / s - cx) / K, YB + h / K]; };
  const S = (x, y) => (K * D) / (D + (y - YB) * K);
  return { W: (m) => huelle(m, U, I, S), P: U, S };
}

// ---------------------------------------------------------------------------------------------------------------- Ort

function himmelUndBerg(ort, X0, X1, o = {}) {
  const DU = F.dunst;
  const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0, ohneTon: true });
  himmel(m0, X0 - 400, X1 + 400, o.himmelY ?? 1100, o.himmelY1 ?? 2900, F.himmel);
  const so = o.sonne ?? [350, 1640, 80];
  { m0.flach(ellipse(so[0], so[1], so[2] * 2.3, so[2] * 2.3, 0, 40), 0xffe6a8, { alpha: 0.14 }); m0.flach(ellipse(so[0], so[1], so[2] * 1.5, so[2] * 1.5, 0, 40), 0xffe6a8, { alpha: 0.18 }); m0.flach(ellipse(so[0], so[1], so[2], so[2], 0, 40), F.sonne); }
  const s3 = ort.schicht(3, 0.12);
  wolkenZug(ort, s3, o.wolken ?? [
    { x: -700, y: 1830, b: 620, h: 70, v: 12, seed: 2 }, { x: 150, y: 2010, b: 760, h: 86, v: 9, seed: 5 }, { x: 900, y: 1760, b: 520, h: 60, v: 15, seed: 7 },
    { x: 1500, y: 2180, b: 700, h: 90, v: 11, seed: 9 }, { x: -300, y: 2330, b: 560, h: 76, v: 14, seed: 13 }, { x: 2000, y: 1900, b: 600, h: 70, v: 10, seed: 3 }, { x: 600, y: 2450, b: 660, h: 80, v: 8, seed: 8 },
  ], { farbe: F.wolke, schattenFarbe: F.wolkeS, kontur: 2.2 });
  voegel(ort, s3, { n: 5, y0: o.vogelY ?? 1720, y1: (o.vogelY ?? 1720) + 420, groesse: 20, v: 58, kontur: 1.8, seed: 12, farbe: 0x4a3d58, spitze: 0x2a2434, schnabel: 0x4a3d58 });
  return { s0, s3, DU };
}

export function baue(b, opt = {}) {
  const unten = opt.teil === 'unten', leute = opt.leute !== false && !unten;
  const ort = new Ort(b, { breite: 3000, hoehe: 3000, y0: -400, boden: 400, ton: TON });
  const X0 = ort.x0 - 150, X1 = ort.x1 + 150, BO = 400, rz = zufall(77);
  const KL = -900, KR = 210, RL = 1010, RR = 1900, GC = (RL + RR) / 2;                       // Kneipe links / Giebelhaus rechts
  const DY = 200, VX = 610;                                                                  // Blick von unten: Hintergrund 200 tiefer, Wände kippen zur Gassenmitte
  const H = unten ? schieben(DY) : GERADE, VL = unten ? kippen(KR, 455, VX, 2, 2600) : GERADE, VR = unten ? kippen(RL, 455, VX, 2, 2600) : GERADE;
  const { DU } = himmelUndBerg(ort, X0, X1, unten ? { himmelY: 900, himmelY1: 2500, sonne: [575, 1700, 62], vogelY: 1560,
    wolken: [{ x: 250, y: 1640, b: 420, h: 54, v: 12, seed: 2 }, { x: 700, y: 1790, b: 520, h: 64, v: 9, seed: 5 }, { x: -300, y: 1870, b: 480, h: 60, v: 14, seed: 7 }, { x: 1300, y: 1700, b: 500, h: 60, v: 11, seed: 9 }] } : {});

  // ---------------------------------------------------------------- 6 · Berg Corvo (Schattenriss), Rauchfahne vom Müllberg
  const s6 = ort.schicht(6, 0.2);
  { const mf = H.W(s6.maler({ kontur: 2, dunst: [DU, 0.34] }));
    mf.teil([[X0 - 500, 700], [X0 - 500, 1320], [-900, 1400], [-500, 1380], [-200, 1470], [150, 1420], [900, 1400], [1250, 1500], [1500, 1560], [1800, 1480], [2100, 1520], [X1 + 500, 1440], [X1 + 500, 700]], F.bergFern, { glatt: 2 });
    rauch(ort, s6, ...H.P(1130, 1500), { groesse: 0.5, hoehe: 400, drift: 170, dauer: 12, n: 7, farbe: 0x8a7482, kontur: 1.6, dunst: [DU, 0.2] });
    const mb = H.W(s6.maler({ kontur: 2.6 }));
    const flanke = [[-700, 1190], [-350, 1290], [-60, 1370], [180, 1470], [330, 1570], [470, 1650], [580, 1700], [660, 1712], [750, 1690], [860, 1610], [980, 1540], [1120, 1500], [1300, 1440], [1500, 1400], [1750, 1320], [2050, 1260]];
    mb.teil([[X0 - 500, 600], [X0 - 500, 1130], ...flanke, [X1 + 500, 1210], [X1 + 500, 600]], F.berg, { glatt: 2 });
    mb.linie(flanke.slice(1, 8).map(([x, y]) => [x + 16, y - 20]), 7, F.bergLicht);                                   // Rücklicht der tiefen Sonne an der linken Flanke
    for (const [x, y, w] of [[820, 1500, 150], [1000, 1420, 190], [1250, 1340, 200], [620, 1560, 120], [1500, 1280, 220]]) mb.flach([[x, y], [x + w, y - 30], [x + w * 0.9, y - 90], [x + w * 0.2, y - 70]], dunkler(F.berg, 0.35), { art: 2 });
    for (let i = 0; i < 16; i++) { const x = -500 + i * 150 + rz() * 60; mb.linie([[x, 1160 + rz() * 60], [x + 30, 1210 + rz() * 60]], 3, dunkler(F.berg, 0.3)); } }

  // ---------------------------------------------------------------- 10 · obere Stadt: Dächer, zwei Türme, hohe Mauer mit Zinnen
  const s10 = ort.schicht(10, 0.3), m10 = H.W(s10.maler({ kontur: 2.2, dunst: [DU, 0.36] }));
  const MY = 1360;
  for (let x = X0 - 400, i = 0; x < X1 + 400; i++) {
    const w = 130 + rz() * 90, h = 50 + rz() * 70, f = [0xa07a72, 0x94706e, 0xb08a7a, 0x8a6468][i % 4];
    m10.teil([[x, MY - 30], [x + w, MY - 30], [x + w, MY + h], [x + w / 2, MY + h + 46 + rz() * 30], [x, MY + h]], f, { kontur: 2 });
    if (rz() < 0.5) m10.rechteck(x + w / 2 - 8, MY + h * 0.4, 16, 20, F.licht, { kontur: 1.4 });
    x += w - 8;
  }
  const turm = (x, w, yO, hD) => {
    m10.rechteck(x - w / 2, MY - 100, w, yO - MY + 100, 0x9a7672, { kontur: 2.2, schatten: 5, schraffur: 16 });
    m10.rechteck(x - w / 2 - 8, yO - 16, w + 16, 16, 0x86625e, { kontur: 2.2 });
    m10.teil([[x - w / 2 - 12, yO], [x + w / 2 + 12, yO], [x, yO + hD]], 0x7a4a5a, { kontur: 2.2, schatten: 4, schraffur: 12 });
    for (const yy of [yO - 60, yO - 150]) m10.rechteck(x - 7, yy, 14, 30, F.licht, { kontur: 1.4 });
    m10.linie([[x, yO + hD], [x, yO + hD + 56]], 3, 0x3a2e38); fahne(m10, x + 2, yO + hD + 54, 50, 26, F.rot, { kontur: 1.6, amp: 7, freq: 3.4, phase: x * 0.01 });
  };
  turm(330, 104, 1520, 92); turm(770, 124, 1470, 96); turm(1680, 110, 1500, 90); turm(-520, 110, 1490, 90);
  m10.rechteck(X0 - 400, 500, X1 - X0 + 800, MY - 500, F.mauer, { kontur: 2.4, schatten: 6, schraffur: false });
  for (let x = X0 - 400; x < X1 + 400; x += 72) m10.rechteck(x, MY, 42, 26, F.mauer, { kontur: 2.2 });
  for (let j = 0; j < 8; j++) { const yy = MY - 60 - j * 86; m10.linie([[X0 - 400, yy], [X1 + 400, yy]], 1.6, dunkler(F.mauer, 0.22)); for (let x = X0 - 400 + (j % 2) * 90; x < X1 + 400; x += 180) m10.linie([[x, yy], [x, yy + 86]], 1.4, dunkler(F.mauer, 0.22)); }
  for (let x = -760; x < X1 + 300; x += 560) m10.rechteck(x, 500, 76, MY - 500 - 34, heller(F.mauer, 0.08), { kontur: 2.2, schatten: 5, schraffur: 14 });
  m10.flach(R(X0 - 400, MY - 30, X1 + 400, MY), dunkler(F.mauer, 0.16));

  // ---------------------------------------------------------------- 14 · hintere Häuserreihe, Treppe mit Torbogen
  const s14 = ort.schicht(14, 0.55), m14 = H.W(s14.maler({ kontur: 2.6, dunst: [DU, 0.26] }));
  const TX0 = 470, TX1 = 770, TY0 = 560, TY1 = 900;                                           // Treppe
  m14.rechteck(X0 - 300, 250, X1 - X0 + 600, 370, mische(F.pflaster, 0xffffff, 0.1), { kontur: 2.6 });
  const WAENDE = [0xe0c8a0, 0xd4b896, 0xe6d2b0, 0xcfb09a, 0xdcc49c], DAECHER = [0xb5553a, 0xa04c38, 0x8a5a4c, 0x7a6a78, 0xb86244];
  const kamine = [];
  const reihe = (xa, richtung, seed) => {
    const r = zufall(seed); let x = xa, i = 0;
    while (richtung > 0 ? x < X1 + 320 : x > X0 - 320) {
      const w = 250 + r() * 130, hW = 420 + r() * 230, x0 = richtung > 0 ? x : x - w, x1 = x0 + w, yW = 560 + hW, fen = [];
      for (const q of [0.28, 0.72]) for (const yy of [760, 760 + 190]) if (yy + 130 < yW - 50) fen.push([x0 + q * w, yy, 70, 100, r() < 0.45, r() < 0.5 ? [0x4f6f6a, 0x7a4a3a, 0x4a5a7a][i % 3] : null]);
      const e = haus(m14, x0, x1, 540, yW, { wand: WAENDE[(i + seed) % 5], dach: DAECHER[(i * 2 + seed) % 5], dachH: 120 + r() * 50, fenster: fen, kamin: i % 2 === 0 ? x0 + w * 0.7 : null, ueber: 14, reihe: 28, ziegel: 40 });
      if (e.kamin) kamine.push(e.kamin);
      x += richtung * (w - 6); i++;
    }
  };
  reihe(TX1, 1, 3); reihe(TX0, -1, 4);
  // Treppe: Stufen, Wangen, Torbogen oben
  { const n = 17, sh = (TY1 - TY0) / n;
    for (let i = 0; i < n; i++) { const y = TY0 + i * sh, f = mische(0xa59a8c, 0xd8cbb8, i / n); m14.rechteck(TX0, y, TX1 - TX0, sh, f, { kontur: 0 }); m14.flach(R(TX0, y + sh * 0.62, TX1, y + sh), heller(f, 0.2)); m14.linie([[TX0, y + sh], [TX1, y + sh]], 2, dunkler(f, 0.45)); }
    m14.rechteck(TX0, TY1, TX1 - TX0, 16, 0xcabda8, { kontur: 2.4 });
    m14.linie([[(TX0 + TX1) / 2, TY0 + 30], [(TX0 + TX1) / 2, TY1 + 46]], 6, 0x3a2e28); m14.linie([[(TX0 + TX1) / 2, TY0 + 30], [(TX0 + TX1) / 2, TY1 + 46]], 3, 0x8a6a4a);                 // Handlauf
    const bg = []; for (let i = 0; i <= 18; i++) { const a = (Math.PI * i) / 18; bg.push([620 + Math.cos(a) * 128, 1100 + Math.sin(a) * 96]); }
    for (const sx of [-1, 1]) m14.rechteck(620 + sx * 128 - 24, TY1, 48, 200, 0xb8a894, { kontur: 2.6, schatten: 4, schraffur: 12 });
    m14.linie(bg, 54, 0x15121a); m14.linie(bg, 48, 0xb8a894);
    for (let i = 1; i < 18; i += 2) { const a = (Math.PI * i) / 18; m14.linie([[620 + Math.cos(a) * 106, 1100 + Math.sin(a) * 76], [620 + Math.cos(a) * 150, 1100 + Math.sin(a) * 116]], 1.8, dunkler(0xb8a894, 0.4)); } }
  const rk = kamine.find(([x]) => x > 860 && x < 1400) ?? [980, 1220];
  rauch(ort, s14, ...H.P(rk[0], rk[1]), { groesse: 0.85, hoehe: 280, drift: 80, dauer: 7.5, n: 5, farbe: 0xeedccc, kontur: 1.8, dunst: [DU, 0.3] });

  // ---------------------------------------------------------------- 22 · mittlere Häuser, Boden der Gasse, hintere Wäscheleine
  const s22 = ort.schicht(22, 0.8), m22 = H.W(s22.maler({ kontur: 3.2, dunst: [DU, 0.12] }));
  pflaster(m22, X0 - 200, X1 + 200, 604, 240, mische(F.pflaster, 0xffffff, 0.07), F.fuge, { kontur: 3, seed: 9, hMin: 9 });
  const hl = haus(m22, -330, 440, 500, 1330, { sockel: 44, wand: 0xdcc292, dach: 0xa9503a, dachH: 150, kamin: 335, fenster: [[330, 1050, 104, 150, true, 0x4f6f6a], [120, 1050, 104, 150, false, 0x4f6f6a], [120, 770, 104, 150, true, 0x4f6f6a]] });
  haus(m22, 800, 1560, 500, 1150, { sockel: 44, wand: 0xcbb3a2, dach: F.schiefer, dachH: 160, fenster: [[905, 890, 104, 140, true, F.laden2], [1150, 890, 104, 140, false, F.laden2]], tuer: [905, 110, 250] });
  flackern(ort, s22, ...H.P(330, 1125), 40, 60, 3); flackern(ort, s22, ...H.P(905, 960), 40, 56, 5);
  rauch(ort, s22, ...H.P(hl.kamin[0], hl.kamin[1]), { groesse: 1.1, hoehe: 300, drift: 90, dauer: 7, n: 5, farbe: 0xf2e6d8, kontur: 2, dunst: [DU, 0.16] });
  m22.linie([[826, 1150], [826, 1306]], 9, 0x15121a); m22.linie([[826, 1150], [826, 1304]], 5, 0x7a5a42);                                  // Wäschestange auf dem Dach
  waesche(s22, H.P(440, 1300), H.P(826, 1296), { groesse: 0.78, durchhang: 26, amp: 16, kontur: 2.6, dunst: [DU, 0.12], phase: 2, stuecke: [['tuch', 0.2, F.blau], ['hemd', 0.45, F.weiss], ['socke', 0.63, F.weiss], ['tuch', 0.8, F.rot]] });

  // ---------------------------------------------------------------- 26 · Hausfronten: Kneipe links, Giebelhaus rechts
  const s26 = ort.schicht(26, 1), mA0 = s26.maler({ kontur: 4 }), spaeterL = [], spaeterR = [];
  let mA = VL.W(mA0), spaeter = spaeterL;
  // Nachbarhäuser am Rand
  haus(VR.W(mA0), RR - 10, X1 + 60, 455, 1300, { sockel: 70, wand: 0xd9c0a0, dach: F.schiefer, dachH: 220, fenster: [[2050, 760, 150, 200, true, null], [2050, 1050, 140, 170, false, F.laden]], ueber: 30 });
  haus(mA, X0 - 60, KL + 10, 455, 1380, { sockel: 70, wand: 0xd6b79a, dach: 0x8a5a4c, dachH: 230, fenster: [[-1010, 770, 130, 190, true, null], [-1010, 1100, 130, 180, false, 0x4a5a7a]], ueber: 30 });
  // --- Kneipe: Steinsockel, Putz, Fachwerk im Obergeschoss
  mA.rechteck(KL, 455, KR - KL, 86, F.stein, { schatten: 6, schraffur: false });
  for (let x = KL + 70; x < KR; x += 96) mA.linie([[x, 459], [x, 537]], 2, dunkler(F.stein, 0.35));
  mA.linie([[KL, 498], [KR, 498]], 2, dunkler(F.stein, 0.35));
  mA.rechteck(KL, 541, KR - KL, 530, F.wand, { schatten: 14, schraffur: 46 });
  for (const [x, y, w] of [[-760, 640, 70], [-480, 1010, 90], [-140, 600, 60], [130, 1020, 50], [-640, 1030, 60]]) mA.linie([[x, y], [x + w, y + 3]], 2.4, dunkler(F.wand, 0.25));      // Putzrisse
  mA.rechteck(KR - 26, 541, 26, 530, F.holz, { kontur: 3, schatten: 4, schraffur: false });                                                                  // Eckpfosten
  mA.rechteck(KL - 8, 1070, KR - KL + 24, 36, F.holz, { schatten: 5, schraffur: false });
  for (let x = KL + 40; x < KR; x += 110) mA.rechteck(x, 1060, 26, 14, dunkler(F.holz, 0.2), { kontur: 2.5 });                                                 // Balkenköpfe
  mA.rechteck(KL - 4, 1106, KR - KL + 18, 454, F.wandOG, { schatten: 14, schraffur: 46 });
  mA.flach(R(KL - 4, 1500, KR + 14, 1560), dunkler(F.wandOG, 0.24)); mA.flach(R(KL - 4, 1456, KR + 14, 1500), dunkler(F.wandOG, 0.32), { art: 2 });
  const PF = [KL - 4, -770, -430, -90, KR - 10];
  mA.rechteck(KL - 4, 1196, KR - KL + 18, 20, F.holz, { kontur: 3 });
  for (let i = 0; i < PF.length - 1; i++) { const a = PF[i] + 24, c = PF[i + 1]; mA.linie([[a, 1108], [a + 84, 1196]], 16, F.holz); mA.linie([[c, 1108], [c - 84, 1196]], 16, F.holz); }
  for (const x of PF) mA.rechteck(x, 1106, 24, 454, F.holz, { kontur: 3, schatten: 3, schraffur: false });
  // Fenster der Kneipe (Glas jetzt, Rahmen später)
  spaeter.push(fenster(mA, 85, 730, 180, 230, { an: true, rahmen: 12, teilV: 1, teilH: 1 }));                       // W1 über dem Fass (Trinker dahinter)
  spaeter.push(fenster(mA, -600, 730, 200, 230, { an: true, rahmen: 12, teilV: 2, teilH: 1 }));
  spaeter.push(fenster(mA, -815, 760, 120, 190, { an: false, rahmen: 10 }));
  spaeter.push(fenster(mA, 62, 1250, 140, 200, { an: false, rahmen: 10, laden: F.laden, bankFarbe: F.holz }));
  spaeter.push(fenster(mA, -260, 1250, 150, 200, { an: true, rahmen: 10, laden: F.laden, bankFarbe: F.holz, blumen: 0xd8587a }));
  spaeter.push(fenster(mA, -600, 1250, 150, 200, { an: false, rahmen: 10, laden: F.laden, bankFarbe: F.holz }));
  // Tür der Kneipe mit Lichtfenster, Stufe, Schild „KNEIPE“
  { const tx = -260;
    mA.rechteck(tx - 130, 455, 260, 26, heller(F.stein, 0.12), { kontur: 3.5 });
    mA.rechteck(tx - 106, 481, 212, 396, F.holz, {});
    mA.rechteck(tx - 90, 481, 180, 376, F.tuer, { kontur: 2.5, schatten: 5, schraffur: false });
    for (let i = 1; i < 4; i++) mA.linie([[tx - 90 + i * 45, 486], [tx - 90 + i * 45, 852]], 2, dunkler(F.tuer, 0.5));
    for (const yy of [540, 800]) mA.rechteck(tx - 90, yy, 180, 14, F.eisen, { kontur: 0 });
    mA.rechteck(tx - 44, 690, 88, 84, F.licht, { kontur: 3 }); mA.linie([[tx, 690], [tx, 774]], 4, F.holz); mA.linie([[tx - 44, 732], [tx + 44, 732]], 4, F.holz);
    mA.kreis(tx + 62, 650, 9, 0xe8c45a, { kontur: 2.5, n: 12 });
    mA.rechteck(tx - 150, 912, 300, 92, 0x6e4a2c, { schatten: 5, schraffur: false }); mA.rechteck(tx - 138, 924, 276, 68, 0x4e3220, { kontur: 0 });
    schrift(mA, 'KNEIPE', tx, 936, 44, 0xf2d27a, { w: 7 });
    for (const sx of [-1, 1]) mA.linie([[tx + sx * 120, 1004], [tx + sx * 120, 1070]], 5, F.eisen); }
  mA.rechteck(-130, 720, 96, 130, 0x3a3432, { kontur: 3 }); for (let i = 0; i < 5; i++) mA.linie([[-118, 826 - i * 20], [-118 + 40 + ((i * 37) % 30), 826 - i * 20]], 3, 0xe8e0d0);   // Tafel mit Kreidestrichen
  // --- Giebelhaus rechts: Sockel, Wand, Ecksteine, Giebel
  mA = VR.W(mA0); spaeter = spaeterR;
  mA.rechteck(RL, 455, RR - RL, 82, F.stein, { schatten: 6, schraffur: false });
  for (let x = RL + 60; x < RR; x += 96) mA.linie([[x, 459], [x, 533]], 2, dunkler(F.stein, 0.35));
  mA.rechteck(RL, 537, RR - RL, 1022, F.wand2, { schatten: 14, schraffur: 46 });
  for (const [x, y, w] of [[1560, 700, 70], [1290, 1210, 60], [1800, 1100, 60], [1500, 1390, 80]]) mA.linie([[x, y], [x + w, y + 3]], 2.4, dunkler(F.wand2, 0.25));
  for (let y = 537, i = 0; y < 1500; y += 78, i++) mA.rechteck(RL - 6, y, i % 2 ? 74 : 50, 62, F.eckstein, { kontur: 2.6, schatten: 3, schraffur: false });
  mA.rechteck(RL - 12, 1180, RR - RL + 24, 22, F.eckstein, { kontur: 3 });
  mA.teil([[RL - 86, 1536], [RR + 86, 1536], [GC, 2046]], F.dach, { schatten: 10, schraffur: 30 });
  mA.teil([[RL - 14, 1556], [RR + 14, 1556], [GC, 1984]], F.wand2, { kontur: 3, schatten: 12, schraffur: 40 });
  mA.rechteck(RL - 40, 1538, RR - RL + 80, 28, F.holz, { schatten: 4, schraffur: false });
  mA.kreis(GC, 1710, 56, F.holz, { n: 26 }); mA.kreis(GC, 1710, 42, F.glas, { kontur: 0, n: 24 }); mA.linie([[GC - 42, 1710], [GC + 42, 1710]], 5, F.holz); mA.linie([[GC, 1668], [GC, 1752]], 5, F.holz);
  // Schaufenster mit Waren, Obergeschoss-Fenster, Tür
  const SF = [1340, 890, 320, 206];
  { const fn = fenster(mA, SF[0], SF[1], SF[2], SF[3], { an: true, rahmen: 13, teilV: 2, teilH: 0, bank: false });
    const sil = mische(F.licht, 0x5a3a26, 0.55);
    for (const [x, w, h] of [[1206, 26, 44], [1244, 18, 70], [1272, 30, 36], [1322, 20, 62], [1352, 34, 40], [1398, 18, 74], [1430, 26, 46], [1470, 22, 58]]) { mA.rechteck(x, SF[1], w, h, sil, { kontur: 0 }); if (h > 55) mA.rechteck(x + w * 0.3, SF[1] + h, w * 0.4, 16, sil, { kontur: 0 }); }
    spaeter.push(fn); }
  spaeter.push(fenster(mA, 1230, 1262, 160, 208, { an: true, rahmen: 10, laden: F.laden2 }));
  spaeter.push(fenster(mA, 1640, 1262, 160, 208, { an: false, rahmen: 10, laden: F.laden2 }));
  { const tx = 1740;
    mA.rechteck(tx - 124, 455, 248, 24, heller(F.stein, 0.12), { kontur: 3.5 });
    mA.rechteck(tx - 100, 479, 200, 404, F.holz, {});
    mA.rechteck(tx - 85, 479, 170, 386, 0x7a5236, { kontur: 2.5, schatten: 5, schraffur: false });
    for (let i = 1; i < 4; i++) mA.linie([[tx - 85 + i * 42.5, 484], [tx - 85 + i * 42.5, 860]], 2, dunkler(0x7a5236, 0.5));
    mA.rechteck(tx - 85, 680, 170, 12, dunkler(0x7a5236, 0.35), { kontur: 0 });
    mA.kreis(tx - 58, 660, 9, 0xe8c45a, { kontur: 2.5, n: 12 });
    mA.teil([[tx - 130, 900], [tx + 130, 900], [tx + 110, 946], [tx - 110, 946]], F.schiefer, { kontur: 3.5, schatten: 4, schraffur: false }); }
  // --- hinter dem Glas: Lichtschein und der Trinker (Schattenriss)
  const fl = (V, x, y, rx, ry, seed) => flackern(ort, s26, ...V.P(x, y), rx * V.S(x, y), ry * V.S(x, y), seed);
  fl(VL, 85, 850, 70, 92, 1); fl(VL, -600, 850, 78, 92, 2); fl(VL, -260, 1352, 56, 78, 4); fl(VL, -260, 732, 30, 32, 8);
  fl(VR, SF[0], SF[1] + 120, 130, 80, 6); fl(VR, 1230, 1368, 60, 82, 7);
  if (leute) {
    const sil = mische(F.licht, 0x4a2a1a, 0.62), kd = s26.knoten(); kd.position.set(...VL.P(110, 730), 0); kd.scale.setScalar(VL.S(110, 730));
    const md = s26.maler({ kontur: 0, eltern: kd });
    md.flach([[-58, 0], [-54, 62], [-26, 92], [26, 92], [54, 62], [58, 0]], sil); md.flach(ellipse(0, 126, 32, 36, 0, 18), sil); md.flach([[-40, 150], [0, 176], [40, 150], [26, 140], [-26, 140]], sil);
    const ka = s26.knoten(kd); ka.position.set(-40, 70, 0); const ma = s26.maler({ kontur: 0, eltern: ka });
    ma.flach([[-13, 6], [13, 6], [11, -62], [-11, -62]], sil); ma.flach([[-20, -56], [16, -56], [14, -98], [-18, -98]], sil); ma.flach([[-30, -66], [-20, -66], [-20, -90], [-30, -90]], sil);
    ort.jeBild((t) => { const q = mod(t / 4.6 + 0.12, 1), u = sm(q / 0.12) * (1 - sm((q - 0.5) / 0.12)); ka.rotation.z = -0.15 - 2.2 * u; kd.rotation.z = 0.03 * Math.sin(t * 0.9) - 0.05 * u; });
  }
  // --- vor dem Glas: Rahmen, Sprossen, Läden; Dächer; Markise; Arme für Schild und Laterne
  const mB0 = s26.maler({ kontur: 4 });
  let mB = VR.W(mB0);
  for (const fn of spaeterR) fn(mB);
  mB.rechteck(SF[0] - SF[2] / 2 - 26, 846, SF[2] + 52, 22, F.eckstein, { kontur: 3.5, schatten: 3, schraffur: false });                   // breiter Sims (Platz der Katze)
  // Markise über dem Schaufenster (gestreift, Zipfel zittern)
  { const ax0 = 1150, ax1 = 1530, yT = 1176, yU = 1106, n = 9;
    mB.linie([[ax0 + 8, yT - 4], [ax0 - 10, yU + 6]], 5, F.eisen); mB.linie([[ax1 - 8, yT - 4], [ax1 + 10, yU + 6]], 5, F.eisen);
    mB.teil([[ax0, yT], [ax1, yT], [ax1 + 26, yU], [ax0 - 26, yU]], F.weiss, { schatten: 6, schraffur: false });
    for (let i = 0; i < n; i += 2) { const u0 = i / n, u1 = (i + 1) / n; mB.flach([[ax0 + (ax1 - ax0) * u0, yT], [ax0 + (ax1 - ax0) * u1, yT], [ax0 - 26 + (ax1 - ax0 + 52) * u1, yU], [ax0 - 26 + (ax1 - ax0 + 52) * u0, yU]], F.rot); }
    const mz = VR.W(s26.maler({ kontur: 3.5 })); mz.wiege((x, y) => { const k = (yU - y) / 38; return k > 0.05 ? [5 * k, 2 * k, x * 0.03, 3.1] : null; });
    for (let i = 0; i < n; i++) { const xa = ax0 - 26 + ((ax1 - ax0 + 52) * i) / n, xb = ax0 - 26 + ((ax1 - ax0 + 52) * (i + 1)) / n; mz.teil([[xa, yU + 2], [xb, yU + 2], [xb, yU - 22], [(xa + xb) / 2, yU - 38], [xa, yU - 22]], i % 2 ? F.weiss : F.rot, { kontur: 3 }); }
    mz.wiege(null); }
  // Wandarm der Laterne
  mB.rechteck(RL - 6, 1276, 14, 96, F.eisen, { kontur: 2.5 }); mB.linie([[RL, 1288], [RL - 62, 1345]], 7, F.eisen); mB.linie([[RL, 1345], [RL - 98, 1345]], 10, F.eisen); mB.kreis(RL - 102, 1345, 9, F.eisen, { n: 12 });
  // Kneipe: Rahmen, Schornstein, Dach
  mB = VL.W(mB0);
  for (const fn of spaeterL) fn(mB);
  mB.rechteck(-340, 1650, 80, 290, 0xa8806a, { schatten: 4, schraffur: false }); mB.rechteck(-350, 1930, 100, 18, F.stein, {});              // Schornstein der Kneipe
  dach(mB, KL - 6, KR + 14, 1556, 284, F.dach, { ueber: 46, ein: 124 });
  // Arm und Kneipenschild (pendelt): Krug mit Schaum
  const SY = 1306, SP = VL.P(KR + 92, SY - 4), SS = VL.S(KR + 92, SY - 4);                                 // Höhe des Arms, Aufhängepunkt und Größe des Schilds
  mB.linie([[KR - 2, SY - 66], [KR + 74, SY]], 7, F.eisen); mB.linie([[KR - 4, SY], [KR + 150, SY]], 10, F.eisen); mB.kreis(KR + 154, SY, 9, F.eisen, { n: 12 });
  { const ks = s26.knoten(); ks.position.set(...SP, 0); ks.scale.setScalar(SS); const ms = s26.maler({ kontur: 3.5, eltern: ks });
    for (const sx of [-1, 1]) ms.linie([[sx * 40, 2], [sx * 40, -18]], 4, F.eisen);
    ms.teil([[-58, -16], [58, -16], [58, -124], [0, -142], [-58, -124]], 0x7a4e2c, { schatten: 5, schraffur: false }); ms.teil([[-46, -28], [46, -28], [46, -116], [0, -130], [-46, -116]], 0xd9b97a, { kontur: 2 });
    ms.linie([[14, -52], [34, -58], [34, -92], [14, -98]], 12, 0x15121a); ms.linie([[14, -52], [34, -58], [34, -92], [14, -98]], 6, 0xe8e0d0);
    ms.teil([[-24, -110], [14, -110], [16, -46], [-26, -46]], 0xf0b848, { kontur: 3 }); for (const xx of [-12, 2]) ms.linie([[xx, -104], [xx, -58]], 2, 0xb8802a);
    ms.teil(ellipse(-5, -44, 24, 10, 0, 16), F.weiss, { kontur: 3 }); ms.teil(ellipse(-14, -38, 9, 7, 0, 10), F.weiss, { kontur: 2 });
    ort.jeBild((t) => { ks.rotation.z = 0.085 * Math.sin(t * 1.35 + 0.6) + 0.02 * Math.sin(t * 3.1); }); }
  // Wandarm und Laterne (schwingt, flackert)
  const [LX, LY] = VR.P(RL - 82, 1338), LG = 1.3 * VR.S(RL - 82, 1338);
  const lat = laterne(ort, s26, LX, LY, LG);

  // ---------------------------------------------------------------- 27 · vordere Wäscheleine quer über die Gasse
  const s27 = ort.schicht(27, 1);
  if (unten) waesche(s27, VL.P(KR + 8, 1540), VR.P(RL - 4, 1500), { groesse: 0.8, durchhang: 30, amp: 18, kontur: 3, stuecke: [['hemd', 0.16, F.weiss], ['hose', 0.36, F.blau], ['tuch', 0.56, F.rot], ['socke', 0.73, F.weiss]] });
  else waesche(s27, [KR + 6, 1540], [RL + 2, 1500], { durchhang: 40, amp: 22, kontur: 3.2 });
  rauch(ort, s27, ...VL.P(-300, 1954), { groesse: 1.9 * VL.S(-300, 1954), hoehe: 460, drift: 130, dauer: 8, n: 6, farbe: 0xf2e6d8, kontur: 2.2 });

  // ---------------------------------------------------------------- 30 · Pflaster, Rinnstein, Pfütze
  const s30 = ort.schicht(30, 1), m30 = s30.maler({ kontur: 4 });
  pflaster(m30, X0 - 150, X1 + 150, 470, -780, F.pflaster, F.fuge, unten ? { seed: 5, vy: 548, hf: 0.115, wf: 0.5 } : { seed: 5 });
  for (const [xa, xb] of [[X0 - 150, KR + 16], [RL - 16, X1 + 150]]) { m30.flach(R(xa, 440, xb, 470), dunkler(F.pflaster, 0.22)); m30.linie([[xa, 440], [xb, 440]], 3, heller(F.pflaster, 0.25)); m30.linie([[xa, 452], [xb, 452]], 2, dunkler(F.pflaster, 0.45)); }
  m30.rechteck(KR - 100, 444, 70, 20, 0x3a3640, { kontur: 2.5 }); for (let i = 1; i < 6; i++) m30.linie([[KR - 100 + i * 11.6, 446], [KR - 100 + i * 11.6, 462]], 2, 0x6a6672);    // Gully
  { const px = 770, py = 262, mp = s30.maler({ kontur: 2.5, konturFarbe: dunkler(F.pflaster, 0.45), ohneTon: true });
    mp.teil([[-150, 0], [-100, 30], [-20, 38], [80, 30], [156, 6], [120, -24], [30, -36], [-80, -30]].map(([x, y]) => [px + x, py + y]), 0xd98a66, { glatt: 2 });
    mp.flach([[-90, 14], [-20, 26], [60, 20], [100, 6], [40, 2], [-40, 4]].map(([x, y]) => [px + x, py + y]), 0xf0b078);
    mp.wiege((x) => [7, 0, x * 0.05, 1.9]);
    for (const [x, y, w] of [[-70, -8], [10, -16], [60, 12], [-20, 14], [90, -6]].map(([x, y], i) => [x, y, 34 + i * 6])) mp.linie([[px + x, py + y], [px + x + w, py + y]], 3, 0xffe0b0);
    mp.wiege(null); }

  // ---------------------------------------------------------------- 31 · Lichtflecken am Boden (unter Fenstern und Laterne)
  const s31 = ort.schicht(31, 1), m31 = s31.maler({ kontur: 0, ohneTon: true });
  m31.flach(ellipse(VL.P(85, 455)[0], 420, 160, 30, 0, 24), F.licht, { alpha: 0.13 }); m31.flach(ellipse(VR.P(SF[0], 455)[0], 418, 240, 34, 0, 24), F.licht, { alpha: 0.13 }); m31.flach(ellipse(VL.P(-260, 455)[0], 420, 150, 26, 0, 24), F.licht, { alpha: 0.12 });
  const mlf = s31.maler({ kontur: 0, ohneTon: true });
  mlf.flach(ellipse(0, 0, 340, 58, 0, 30), F.lampe, { alpha: 0.11 }); mlf.flach(ellipse(0, 0, 210, 36, 0, 26), F.lampe, { alpha: 0.1 });
  ort.jeBild((t) => { mlf.mesh.position.set(LX + Math.sin(lat.winkel(t)) * (LY - 370), 370, 0); });

  // ---------------------------------------------------------------- 32 · Fass mit Markenzeichen, Hocker, Bank, Kistenstapel
  const s32 = ort.schicht(32, 1), m32 = s32.maler({ kontur: 4 });
  const schattenAmBoden = (x, y, rx) => m32.flach(ellipse(x, y, rx, rx * 0.13, 0, 22), 0x2a2030, { alpha: 0.28 });
  schattenAmBoden(126, 398, 128);
  fass(m32, 120, 396, 200, 244, { holz: F.fass });
  const fz = zeichen(b, { art: 'gebrannt', x: 120, y: 522, breite: 150, ordnung: 5000, farbe: 0x2e1a0c }); fz.scale.x = 0.9; s32.gruppe.add(fz);
  schattenAmBoden(-66, 400, 64); m32.rechteck(-116, 506, 100, 18, 0x9a7048, { schatten: 3, schraffur: false }); for (const sx of [-1, 1]) m32.teil([[-66 + sx * 34 - 7, 506], [-66 + sx * 34 + 7, 506], [-66 + sx * 44 + 7, 398], [-66 + sx * 44 - 7, 398]], 0x7a5236, { kontur: 3 });
  schattenAmBoden(-600, 400, 130); m32.rechteck(-710, 498, 220, 20, 0x9a7048, { schatten: 3, schraffur: false }); for (const sx of [-1, 1]) m32.rechteck(-600 + sx * 88 - 8, 398, 16, 100, 0x7a5236, { kontur: 3 });
  schattenAmBoden(1520, 398, 200);
  const kk = s32.knoten(), mk = s32.maler({ kontur: 4, eltern: kk });
  kiste(mk, 1440, 396, 170, 150, {}); kiste(mk, 1600, 396, 150, 132, { holz: 0xa07848 });
  for (const [x, y, w] of [[1440, 396, 170], [1600, 396, 150]]) mk.linie([[x - w * 0.36, y + 22], [x + w * 0.36, y + (w > 160 ? 128 : 110)]], 5, dunkler(0xb48a5a, 0.3));
  const kt = s32.knoten(kk); kt.position.set(1505, 546 + 65, 0); const mt = s32.maler({ kontur: 4, eltern: kt }); kiste(mt, 0, -65, 150, 130, { holz: 0xc09866 }); mt.linie([[-52, -43], [52, 43]], 5, dunkler(0xc09866, 0.3));
  const tS = opt.kistenStoss ?? null;
  ort.jeBild((t) => {
    const q = tS == null ? -1 : t - tS;
    if (q < 0) { kk.position.set(0, 0, 0); kt.position.set(1505, 611, 0); kt.rotation.z = 0; return; }
    kk.position.set(9 * Math.exp(-q * 5) * Math.sin(q * 38), 0, 0);
    // Endlage: Drehung −0,2, Mitte (1553, 606,6). Dann liegt die rechte untere Ecke auf der rechten Kiste (y 528) und die Unterkante auf der Ecke der linken Kiste (1525, 546).
    const u = sm(q / 0.34); kt.position.set(1505 + 48 * u, 611 + 60 * Math.sin(Math.PI * Math.min(1, q / 0.34)) - 4.4 * u + 5 * Math.exp(-Math.max(0, q - 0.34) * 7) * Math.abs(Math.sin((q - 0.34) * 20)), 0); kt.rotation.z = -0.2 * u;
  });

  // ---------------------------------------------------------------- 36 · Hintergrund-Leute, Katze
  const s36 = ort.schicht(36, 1);
  if (leute) {
    mann(ort, s36, -430, 430, 316, { tun: 'zechen', hemd: 0x8a9ab8, haar: 0x3a2a1a, hose: 0x4a3c34, weste: 0x6a3a2a, phase: 1.4 });
    mann(ort, s36, 1965, 438, 300, { tun: 'fegen', hemd: 0xb0587a, haar: 0x4a2a1a, frau: true, rock: 0x6a4a5a, tempo: 0.9 });
    mann(ort, s36, -852, 428, 300, { tun: 'tragen', last: 'sack', weg: 170, tempo: 0.8, hemd: 0x6f8aa6, hose: 0x4a3c34, hut: 0x6a4a34 });      // geht links von der Bank (x −937 … −767), Bank ab x −710
  }
  // Katze: sitzt, Schwanz zuckt; flieht ab opt.katzeFlieht. 'sims' = Fenstersims rechts (schaut nach links, flieht nach rechts über die Kisten).
  // 'fass' = auf dem Fass mit dem Zeichen (schaut nach rechts zu den Figuren, flieht nach links an der Kneipentür vorbei). Dann ist sie in „GK alle“ im Bild.
  const katzeWo = unten || opt.katze === false ? null : opt.katze === 'fass' ? 'fass' : 'sims';
  const KATZE = katzeWo === 'fass' ? [62, 640, -1, 400] : [1330, 868, 1, 490];                          // x, y (Pfoten), Fluchtrichtung, Sprungweite
  if (katzeWo) { const [KX, KY, DIR, WEIT] = KATZE, YL = 416, fell = F.katze, kz = s36.knoten(), ks = s36.knoten(kz), kl = s36.knoten(kz);
    const schw = s36.knoten(ks); schw.position.set(28, 8, 0);
    const msw = s36.maler({ kontur: 0, eltern: schw }); const sp = [[0, 0], [16, -8], [24, -30], [18, -56], [24, -72]]; msw.linie(sp, 17, 0x15121a); msw.linie(sp, 11, fell);
    const ms = s36.maler({ kontur: 3, eltern: ks });
    ms.teil([[-26, 0], [30, 0], [36, 28], [28, 62], [8, 86], [-12, 86], [-26, 60], [-32, 26]], fell, { glatt: 1, schatten: 4, schraffur: false });
    ms.teil([[-36, 112], [-33, 140], [-19, 122]], fell, { kontur: 2.5 }); ms.teil([[-8, 124], [3, 142], [9, 116]], fell, { kontur: 2.5 });
    ms.kreis(-14, 102, 25, fell, { n: 18, ry: 22 });
    ms.flach(ellipse(-25, 104, 4.5, 5.5, 0, 8), 0xf2d060); ms.flach(ellipse(-7, 104, 4.5, 5.5, 0, 8), 0xf2d060); ms.flach(ellipse(-25, 104, 1.8, 4.5, 0, 6), 0x15121a); ms.flach(ellipse(-7, 104, 1.8, 4.5, 0, 6), 0x15121a);
    ms.linie([[-18, 18], [-18, 2]], 3, dunkler(fell, 0.5)); ms.linie([[4, 18], [4, 2]], 3, dunkler(fell, 0.5));
    // gestreckte Katze im Sprung und im Lauf (schaut nach +x; für die Flucht nach links gespiegelt). Beinpaare als eigene Knoten: sie greifen beim Rennen aus und ziehen an.
    kl.scale.x = DIR;
    const beine = (px, py, pls) => { const kb = s36.knoten(kl); kb.position.set(px, py, 0); const mb = s36.maler({ kontur: 0, eltern: kb });
      for (const pl of pls) { const q = pl.map(([x, y]) => [x - px, y - py]); mb.linie(q, 15, 0x15121a); mb.linie(q, 9, fell); } return kb; };
    const bv = beine(28, -5, [[[30, -4], [50, -14], [70, -12]], [[22, -8], [40, -22], [58, -24]]]);
    const bh = beine(-28, -5, [[[-30, -4], [-52, -16], [-72, -14]], [[-24, -8], [-42, -24], [-60, -26]]]);
    const ml = s36.maler({ kontur: 3, eltern: kl });
    const tl = [[-42, 6], [-70, 24], [-96, 20]]; ml.linie(tl, 16, 0x15121a); ml.linie(tl, 10, fell);
    ml.teil(ellipse(0, 0, 48, 18, 0, 20), fell, { schatten: 3, schraffur: false });
    ml.kreis(46, 12, 19, fell, { n: 16, ry: 17 }); ml.teil([[36, 26], [38, 46], [48, 30]], fell, { kontur: 2.5 }); ml.teil([[52, 28], [60, 44], [64, 24]], fell, { kontur: 2.5 }); ml.flach(ellipse(54, 14, 4, 4.5, 0, 8), 0xf2d060);
    const tF = opt.katzeFlieht ?? null;
    const bogen = (u) => KY + 20 + (YL - KY - 20) * u * u + 210 * 4 * u * (1 - u) * (1 - u * 0.5);       // Mitte der Katze im Sprung: Start über dem Sitzplatz, Ende auf Laufhöhe
    ort.jeBild((t) => {
      const q = tF == null ? -1 : t - tF;
      schw.rotation.z = 0.22 * Math.sin(t * 1.1) + 0.5 * Math.max(0, Math.sin(t * 0.83 + 1)) ** 8 * Math.sin(t * 13);
      if (q < 0.1) {                                                                                   // sitzt (kurz vor dem Sprung duckt sie sich)
        ks.visible = true; kl.visible = false; kz.position.set(KX, KY, 0); kz.rotation.z = 0;
        const d = q < 0 ? 0 : sm(q / 0.1); ks.scale.set(DIR * (1 + 0.12 * d), 1 - 0.2 * d + 0.012 * Math.sin(t * 1.7), 1);
      } else if (q < 0.7) {                                                                            // Sprung im Bogen (rechts über die Kisten, links über den Hocker)
        const u = (q - 0.1) / 0.6, y = bogen(u);
        ks.visible = false; kl.visible = true; kz.position.set(KX + DIR * WEIT * u, y, 0); kz.rotation.z = DIR * Math.atan2(bogen(u + 0.02) - y, WEIT * 0.02);
        const g = sm((u - 0.8) / 0.2); bv.rotation.z = -0.9 * g; bh.rotation.z = 0.5 * g;             // vor dem Aufsetzen gehen die Vorderpfoten nach unten
      } else {                                                                                         // rennt aus dem Bild: Beine greifen aus (oben) und ziehen an (am Boden)
        const w = q - 0.7, x = KX + DIR * (WEIT + 820 * w), h = Math.abs(Math.sin(w * 15)), g = 1 - h;
        ks.visible = false; kl.visible = true;
        kz.position.set(DIR > 0 ? Math.min(x, X1 + 400) : Math.max(x, X0 - 400), YL + 26 * h, 0); kz.rotation.z = DIR * 0.16 * Math.cos(w * 15);
        bv.rotation.z = -1.5 * g; bh.rotation.z = 1.5 * g;
      }
    }); }

  // ---------------------------------------------------------------- 84 · Vordergrund: Kiste und Fässer unten, Wimpelleine oben
  const s84 = ort.schicht(84, 1.12), m84 = s84.maler({ kontur: 5.5 });
  kiste(m84, 1130, -470, 460, 660, { holz: 0x7e5a3a }); m84.linie([[960, -400], [1300, 120]], 12, dunkler(0x7e5a3a, 0.3));
  fass(m84, 1640, -420, 320, 560, { holz: 0x74502e });
  fass(m84, -560, -430, 330, 590, { holz: 0x7a5432 });
  { const ax0 = X0 - 400, ax1 = X1 + 400, yS = 1846, zw = 75, n = Math.round((ax1 - ax0) / zw);     // Wimpelleine quer über die Gasse (läuft links und rechts aus dem Bild, nichts darüber)
    const mz = s84.maler({ kontur: 5 }); mz.wiege((x, y) => { const k = (yS - y) / 64; return k > 0.05 ? [9 * k, 3 * k, x * 0.02, 2.4] : null; });
    for (let i = 0; i < n; i++) { const xa = ax0 + ((ax1 - ax0) * i) / n, xb = ax0 + ((ax1 - ax0) * (i + 1)) / n; mz.teil([[xa, yS + 4], [xb, yS + 4], [xb, yS - 36], [(xa + xb) / 2, yS - 64], [xa, yS - 36]], i % 2 ? F.weiss : F.rot, { kontur: 4.5 }); }
    mz.wiege(null);
    const ms = s84.maler({ kontur: 0 }); ms.linie([[ax0, yS + 4], [ax1, yS + 4]], 15, 0x15121a); ms.linie([[ax0, yS + 4], [ax1, yS + 4]], 8, 0x9a7a52); }
  s84.gruppe.visible = opt.vordergrund !== false && !unten;

  // ---------------------------------------------------------------- 86 · Staub und Laub treiben
  const s86 = ort.schicht(86, 1.1);
  treiben(ort, s86, { n: 8, bereich: [ort.x0, 180, ort.x1, 1500], farben: [0xc8843a, 0xa85a2a, 0xd8b45a, 0x8a6a3a], groesse: 22, v: 120, fall: 26, seed: 6 });
  staub(ort, s86, { n: 3, y: 150, streu: 150, farbe: 0xdcc8aa, v: 54, seed: 4 });

  // ---------------------------------------------------------------- 34 · Lichtkegel der Laterne (wandert mit der Laterne)
  // Liegt UNTER den Figuren (Ebene 50–71): Er hellt nur Wand, Boden, Fass und Kisten auf. Über den Figuren würde er die schwarzen Tuschelinien braun bleichen.
  const s34 = ort.schicht(34, 1), kl34 = s34.knoten(); kl34.position.set(LX, LY, 0);
  { const ml = s34.maler({ kontur: 0, ohneTon: true, eltern: kl34 }), y0 = -100 * LG, y1 = 372 - LY;
    ml.flach([[-30, y0], [30, y0], [340, y1], [-340, y1]], F.lampe, { alpha: 0.05 }); ml.flach([[-24, y0], [24, y0], [262, y1], [-262, y1]], F.lampe, { alpha: 0.05 }); ml.flach([[-16, y0], [16, y0], [180, y1], [-180, y1]], F.lampe, { alpha: 0.05 }); }
  s34.gruppe.visible = opt.kegel !== false;
  ort.jeBild((t) => { kl34.rotation.z = lat.winkel(t); });

  const rund = ([x, y]) => [Math.round(x), Math.round(y)];
  const anker = unten ? {
    mitte: [540, BO], fremde_1: [350, 400], fremde_2: [620, 420], fremde_3: [850, 400],
    fass: [120, BO], zeichen: [120, 522], kneipe_ecke: [KR, BO], haus_ecke: [RL, BO], schild: rund([SP[0], SP[1] - 79 * SS]),
    laterne: rund([LX, LY]), laterne_licht: rund([LX, LY - 68 * LG]), waesche: [610, 1660], himmel: [610, 1760], berg: rund(H.P(660, 1712)), sonne: [575, 1700], kisten: [1500, BO],
  } : {
    mitte: [540, BO], ace: [380, 390], fremde_1: [615, 400], fremde_2: [765, 425], fremde_3: [900, 395],
    fass: [120, BO], zeichen: [120, 522], kneipe_tuer: [-260, BO], kneipe_ecke: [KR, BO], schild: rund([SP[0], SP[1] - 79 * SS]),
    laterne: [LX, LY], laterne_licht: rund([LX, LY - 68 * LG]), waesche: [610, 1490], ...(katzeWo ? { katze: [KATZE[0], KATZE[1]] } : {}), kisten: [1500, BO], kisten_oben: [1505, 676], staub: [1350, 520],
    haus_ecke: [RL, BO], haus_tuer: [1740, BO], gasse_hinten: [620, 610], treppe_oben: [620, TY1], berg: [660, 1712], sonne: [350, 1640],
  };
  const erg = ort.fertig(anker, { teil: unten ? 'unten' : 'gasse', zeitName: 'abend', kisten: kk, kisteOben: kt, fassGroesse: [200, 244] });
  erg.zeigeVordergrund = (an) => { s84.gruppe.visible = !!an && !unten; };
  return erg;
}
