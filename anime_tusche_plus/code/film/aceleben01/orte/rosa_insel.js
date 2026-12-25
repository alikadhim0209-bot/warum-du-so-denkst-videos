// rosa_insel.js – Kamabakka, die rosa Insel: türkiser Himmel mit Herz-Wolken, Meer am Rand (links in der Bucht und am Horizont),
// in der Ferne das rosa Schloss mit Herz-Türmchen und Fahnen, rosa Hügel und Wiesen mit herzförmigen Bäumen, grüne Büsche als
// Kontrast, vorn ein breiter heller Weg (Standfläche, 3000 px breit für Lauf-Schwenks), dahinter ein zweiter Weg, auf dem
// kräftige Gestalten in Rüschenkleidern quer durchs Bild rennen (als würden sie jemanden jagen); weitere tanzen und winken.
// Optionen: arena: 1 → runde Steinplatte mit Herz-Mosaik vorn (Kampfplatz für die Duelle), mit Herz-Pfosten und Seil dahinter.
// Figuren-Maßstab: 0,5 (Figur 800 px; große Herzbäume ca. 1000–1150 px, Jäger im Hintergrund 330–350 px).
// Anker: mitte, links, rechts (Standplätze auf dem Weg), lauf_start, lauf_ende (Enden des Wegs für Lauf-Schwenk), arena (Mitte der
//   Platte), gegner (rechter Platz auf der Platte), hinterweg (Weg der Jäger), schloss (Tor, ferne Schicht), baum_links, baum_rechts.
// Bewegung: Herz-Wolken und Wolken ziehen, Möwen fliegen, Meer wogt, Fahnen am Schloss flattern, Herzkronen/Gras/Blumen wiegen im
//   Wind, Jägerinnen rennen (zwei Bahnen, beide Richtungen), Tänzerinnen hüpfen und winken, Blütenblätter treiben, Schlossfenster flackern.
import { Ort, himmel, wolkenZug, voegel, wellen, fahne, huegel, grasKante, bueschel, blume, klumpen, weg, treiben, schattenEllipse, stein, wind, dunkler, heller, mische, zufall, drehe, schiebe } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

const mod = (a, n) => ((a % n) + n) % n;
const gauss = (u) => Math.exp(-u * u);

/** Herz als Punktliste: (cx, cy) Mitte, r = halbe Breite, sy staucht die Höhe (Mosaik am Boden). */
export function herz(cx, cy, r, rot = 0, n = 36, sy = 1) {
  const p = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; p.push([Math.sin(a) ** 3 * r, ((13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5) / 16) * r * sy]); }
  return schiebe(drehe(p, rot), cx, cy);
}

/** Baum mit Herzkrone: (x, y) Fuß, h Gesamthöhe. o: stamm, boden (Schattenfarbe), amp, neig, kontur */
function herzBaum(m, x, y, h, farbe, o = {}) {
  const kw = o.kontur ?? m.kontur, st = o.stamm ?? 0x9a5a52, sw = h * 0.034, r = h * 0.3, n = o.neig ?? 0, cy = y + h * 0.7, alt = m.wFn;
  if (o.boden) schattenEllipse(m, x + h * 0.1, y, h * 0.24, h * 0.026, o.boden);
  m.wiege(wind(y + h * 0.12, h * 0.85, o.amp ?? h * 0.018, { phase: x * 0.01, freq: 1.1, pot: 1.4 }));
  m.teil([[x - sw * 2.3, y], [x - sw, y + h * 0.1], [x - sw * 0.8 + n * 0.5, y + h * 0.4], [x + n - sw * 0.6, cy - r * 0.2], [x + n + sw * 0.6, cy - r * 0.2], [x + sw * 0.9 + n * 0.5, y + h * 0.4], [x + sw * 1.1, y + h * 0.1], [x + sw * 2.5, y]], st, { kontur: kw, glatt: 1, schatten: sw * 0.5, schraffur: false });
  m.teil(herz(x + n, cy, r, o.rot ?? 0, 40), farbe, { kontur: kw, schatten: r * 0.09, schraffur: r * 0.26 });
  m.flach(ellipse(x + n - r * 0.5, cy + r * 0.4, r * 0.2, r * 0.1, 0.6, 14), heller(farbe, 0.5));
  for (const [dx, dy, rw] of [[0.25, 0.3, 0.3], [-0.2, -0.15, -0.2], [0.35, -0.2, 0.1], [-0.05, 0.28, 0.2], [0.05, -0.5, -0.1]]) m.flach(herz(x + n + dx * r, cy + dy * r, r * 0.085, rw, 14), dunkler(farbe, 0.2));
  m.wiege(alt);
}

/**
 * Kräftige Gestalt im Rüschenkleid (einfache Gelenkfigur: 2 Beine, Rumpf mit Rock, Kopf mit Lockenhaar, 2 Arme).
 * (x, y) Füße, h Körperhöhe. o: kleid, haar, haut, tun: 'rennen' | 'tanzen' | 'winken', v, start, richtung, phase, tempo, dunst
 */
function dame(ort, s, x, y, h, o = {}) {
  const kw = o.kontur ?? 2.5, haut = o.haut ?? 0xe9b08c, kleid = o.kleid ?? 0xff5fa8, haar = o.haar ?? 0x7a3fb0, mo = { kontur: kw, dunst: o.dunst }, ph = o.phase ?? 0;
  const k = s.knoten(), rumpf = s.knoten(k), bl = h * 0.4, al = h * 0.33, schuh = o.schuh ?? 0xc2185b;
  const glied = (eltern, px, py, len, w, hex, zus) => {
    const g = s.knoten(eltern); g.position.set(px, py, 0);
    const m = s.maler({ ...mo, eltern: g });
    m.teil([[-w / 2, 0], [w / 2, 0], [w * 0.38, -len], [-w * 0.38, -len]], hex, { glatt: 1 });
    zus(m, len); return g;
  };
  const fuss = (m, l) => m.teil([[-h * 0.045, -l + h * 0.012], [h * 0.1, -l - h * 0.004], [h * 0.1, -l - h * 0.04], [-h * 0.045, -l - h * 0.04]], schuh, { kontur: kw * 0.7 });
  const hand = (m, l) => m.kreis(0, -l, h * 0.05, haut, { kontur: kw * 0.7, n: 8 });
  const beinH = glied(k, h * 0.07, bl, bl, h * 0.1, dunkler(haut, 0.14), fuss), beinV = glied(k, -h * 0.07, bl, bl, h * 0.1, haut, fuss);
  rumpf.position.set(0, bl, 0);
  const armH = glied(rumpf, h * 0.17, h * 0.37, al, h * 0.1, dunkler(haut, 0.14), hand);
  const mr = s.maler({ ...mo, eltern: rumpf }), rue = heller(kleid, 0.6);
  mr.teil([[-h * 0.14, h * 0.12], [h * 0.14, h * 0.12], [h * 0.31, -h * 0.15], [-h * 0.31, -h * 0.15]], kleid, { schatten: h * 0.022, schraffur: false });   // Rock
  for (let i = 0; i < 6; i++) mr.kreis(-h * 0.26 + i * h * 0.104, -h * 0.15, h * 0.056, rue, { kontur: kw * 0.7, n: 10 });                                  // Rüschensaum
  mr.linie([[-h * 0.215, -h * 0.02], [h * 0.215, -h * 0.02]], h * 0.028, rue);
  mr.teil([[-h * 0.15, h * 0.1], [h * 0.15, h * 0.1], [h * 0.21, h * 0.4], [-h * 0.21, h * 0.4]], kleid, { glatt: 1, schatten: h * 0.022, schraffur: false });   // Oberteil (breite Schultern)
  mr.rechteck(-h * 0.15, h * 0.09, h * 0.3, h * 0.035, rue, { kontur: kw * 0.6 });
  for (const sx of [-1, 1]) mr.kreis(sx * h * 0.19, h * 0.375, h * 0.075, heller(kleid, 0.35), { n: 12, kontur: kw * 0.8 });                               // Puffärmel
  mr.kreis(0, h * 0.52, h * 0.105, haut, { n: 16 });
  mr.flach(ellipse(0.01 * h, h * 0.465, h * 0.085, h * 0.045, 0, 12), mische(haut, 0x5a7a9a, 0.3));                                                        // Bartschatten
  for (const ex of [0.03, 0.078]) mr.flach(ellipse(h * ex, h * 0.54, h * 0.013, h * 0.02, 0, 6), 0x1a1420);
  mr.flach(ellipse(h * 0.058, h * 0.475, h * 0.03, h * 0.015, 0, 8), 0xd81b3c);                                                                           // Lippenstift
  klumpen(mr, [[-h * 0.03, h * 0.62, h * 0.1, h * 0.07], [-h * 0.105, h * 0.56, h * 0.06, h * 0.07], [h * 0.06, h * 0.635, h * 0.06, h * 0.05], [-h * 0.115, h * 0.47, h * 0.045, h * 0.06]], haar, { kontur: kw * 0.8, schatten: h * 0.012, schraffur: false, n: 14 });
  mr.teil(herz(h * 0.03, h * 0.7, h * 0.036, 0, 14), 0xfff06a, { kontur: kw * 0.6 });
  const armV = glied(rumpf, -h * 0.17, h * 0.37, al, h * 0.1, haut, hand);
  const tun = o.tun ?? 'winken', lauf = ort.breite + 900;
  ort.jeBild((t) => {
    const a = t * (o.tempo ?? 1) + ph; let px = x, py = y;
    if (tun === 'rennen') {
      const d = o.richtung ?? 1, u = mod((o.start ?? 0) + (o.v ?? 260) * t, lauf), w = u / (h * 0.2), sw = Math.sin(w);
      px = d > 0 ? ort.x0 - 450 + u : ort.x1 + 450 - u; k.scale.x = d;
      beinV.rotation.z = sw * 0.95; beinH.rotation.z = -sw * 0.95; rumpf.rotation.z = -0.22 + Math.sin(w * 2) * 0.03;
      armV.rotation.z = 1.55 + Math.sin(w * 2) * 0.18; armH.rotation.z = 1.25 - Math.sin(w * 2) * 0.18;
      py = y + Math.abs(Math.cos(w)) * h * 0.05;
    } else if (tun === 'tanzen') {
      const sw = Math.sin(a * 3.2);
      py = y + Math.abs(sw) * h * 0.07; rumpf.rotation.z = sw * 0.14;
      armV.rotation.z = -2.5 + Math.sin(a * 6.4) * 0.3; armH.rotation.z = 2.5 - Math.sin(a * 6.4 + 1) * 0.3;
      beinV.rotation.z = -Math.max(0, sw) * 0.5; beinH.rotation.z = Math.max(0, -sw) * 0.5;
    } else {
      rumpf.rotation.z = Math.sin(a * 1.2) * 0.05; armV.rotation.z = -2.75 + Math.sin(a * 7) * 0.35; armH.rotation.z = 0.25 + Math.sin(a * 1.2) * 0.06;
      beinV.rotation.z = -0.07; beinH.rotation.z = 0.07;
    }
    k.position.set(px, py, 0);
  });
  return k;
}

/** Rosa Schloss mit Herz-Türmchen. (cx, y) Mitte der Bodenkante, S Maßstab (1 = 640 px breit). fen = Maler für die leuchtenden Fenster. */
function schloss(m, fen, cx, y, S) {
  const P = (x, yy) => [cx + x * S, y + yy * S], q = (pts) => pts.map(([a, b]) => P(a, b));
  const W1 = 0xffc8de, W2 = 0xffa6ca, DA = 0xe0287e, DA2 = 0xa827a0, LI = 0xfff2a0, DK = 0x8a1458, WS = 0xfff4f8;
  const turm = (x, y0, w, h, wand, dach, dh, spitze) => {
    m.teil(q([[x - w / 2, y0], [x + w / 2, y0], [x + w / 2, y0 + h], [x - w / 2, y0 + h]]), wand, { schatten: 7 * S, gleich: true, schraffur: 18 * S });
    for (let i = 1; i < 4; i++) m.linie(q([[x - w / 2, y0 + (h * i) / 4], [x + w / 2, y0 + (h * i) / 4]]), 2, mische(wand, DA, 0.4));
    m.teil(q([[x - w * 0.72, y0 + h], [x + w * 0.72, y0 + h], [x, y0 + h + dh]]), dach, { schatten: 8 * S, schraffur: 20 * S });
    m.teil(q([[x - w * 0.62, y0 + h - 7], [x + w * 0.62, y0 + h - 7], [x + w * 0.62, y0 + h + 7], [x - w * 0.62, y0 + h + 7]]), WS, { kontur: 2.5 });
    fen.teil(herz(...P(x, y0 + h * 0.62), w * 0.2 * S, 0, 20), LI, { kontur: 2.5 });
    const top = y0 + h + dh;
    if (spitze === 'fahne') {
      m.linie([P(x, top - 6), P(x, top + 92)], 5, 0x2a1a2a); m.linie([P(x, top - 6), P(x, top + 92)], 2.5, 0xffe27a);
      const [fx, fy] = P(x, top + 90); fahne(m, fx, fy, 74 * S, 42 * S, x < 0 ? 0xff3c8c : 0xfff06a, { kontur: 2.5, phase: x * 0.02 });
    } else { m.linie([P(x, top - 6), P(x, top + 24)], 4, 0x2a1a2a); m.teil(herz(...P(x, top + 42), 22 * S, 0, 20), 0xff3c8c, { kontur: 2.5 }); }
  };
  turm(0, 200, 150, 250, W1, DA2, 170, 'fahne');                                                          // hoher Mittelturm
  turm(-150, 220, 78, 130, W1, DA, 110, 'herz'); turm(150, 220, 78, 130, W1, DA, 110, 'herz');           // Ecktürmchen
  m.teil(q([[-215, 0], [215, 0], [215, 232], [-215, 232]]), W2, { schatten: 9 * S, gleich: true, schraffur: 24 * S });    // Hauptbau
  for (let i = 0; i < 9; i++) m.teil(q([[-215 + i * 50, 232], [-185 + i * 50, 232], [-185 + i * 50, 258], [-215 + i * 50, 258]]), W2, { kontur: 2.5 });
  m.linie(q([[-215, 150], [215, 150]]), 9 * S, WS); m.linie(q([[-215, 144], [215, 144]]), 2, DA); m.linie(q([[-215, 156], [215, 156]]), 2, DA);
  m.teil(herz(...P(0, 66), 66 * S, 0, 30), WS, { kontur: 3 }); m.teil(herz(...P(0, 64), 52 * S, 0, 30), DK, { kontur: 2.5 });   // Herz-Tor
  m.linie([P(0, 16), P(0, 100)], 2.5, 0xc23a86);
  for (const x of [-150, -90, 90, 150]) fen.teil(herz(...P(x, 196), 17 * S, 0, 18), LI, { kontur: 2.5 });
  for (const x of [-150, 150]) { m.teil(q([[x - 22, 30], [x + 22, 30], [x + 22, 86], [x, 108], [x - 22, 86]]), DK, { kontur: 2.5, glatt: 1 }); fen.teil(q([[x - 15, 36], [x + 15, 36], [x + 15, 82], [x, 98], [x - 15, 82]]), LI, { kontur: 0, glatt: 1 }); }
  turm(-262, 0, 104, 330, W1, DA, 150, 'fahne'); turm(262, 0, 104, 330, W1, DA, 150, 'fahne');           // Seitentürme
  for (const sx of [-1, 1]) m.teil(q([[sx * 330, 0], [sx * 420, 0], [sx * 420, 70], [sx * 330, 110]]), W2, { kontur: 3, schatten: 5 * S, gleich: true });   // Mauerflügel
}

export function baue(b, opt = {}) {
  const arena = !!opt.arena && opt.arena !== '0';
  const ort = new Ort(b, { breite: 3000, hoehe: 2900, boden: 420 });
  const X0 = ort.x0 - 700, X1 = ort.x1 + 700, HY = 1040, rz = zufall(77);
  const PINK = 0xff5fa8, MAG = 0xd81b78, GRUEN = 0x2fb45e, DGRUEN = 0x1f8f4c, CREME = 0xffedb8;
  const KRONEN = [0xff3c8c, 0xff7ab6, 0xd81b78, 0xff5fa8, 0xe83aa8, 0xff94c4, 0xc2185b];
  const bucht = (x) => gauss((x + 80) / 330) + gauss((x - 2150) / 380);

  // ---- Himmel, Sonne, Herz-Wolken ----
  const s0 = ort.schicht(0, 0.05), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 300, X1 + 300, HY - 250, 2850, [0xc8f6ec, 0x9aeee6, 0x66dede, 0x3ccada, 0x22b4d2]);
  m0.flach(ellipse(200, 1560, 230, 230, 0, 40), 0xffffff, { alpha: 0.14 }); m0.flach(ellipse(200, 1560, 160, 160, 0, 40), 0xffffff, { alpha: 0.2 }); m0.flach(ellipse(200, 1560, 96, 96, 0, 40), 0xfff8d8);
  const sw = ort.schicht(3, 0.12), lauf = ort.breite + 900;
  wolkenZug(ort, sw, [{ x: -700, y: 1900, b: 520, h: 130, v: 13, seed: 2 }, { x: 420, y: 2060, b: 600, h: 150, v: 17, seed: 5 }, { x: 1500, y: 1820, b: 460, h: 110, v: 11, seed: 7 }, { x: 900, y: 1330, b: 300, h: 66, v: 20, seed: 9 }, { x: -200, y: 1250, b: 260, h: 56, v: 15, seed: 4 }], { kontur: 3 });
  for (const [x, y, r, v, f] of [[430, 1700, 105, 16, 0xffffff], [960, 1500, 72, 21, 0xffd6e6], [-300, 1560, 84, 13, 0xffffff], [1500, 1640, 96, 18, 0xffc2da], [2200, 1480, 70, 15, 0xffffff], [80, 1880, 60, 24, 0xffd6e6], [1250, 1960, 110, 12, 0xffffff]]) {
    const m = sw.maler({ kontur: 3 });
    klumpen(m, [[-r * 0.46, r * 0.3, r * 0.56, r * 0.5], [r * 0.46, r * 0.3, r * 0.56, r * 0.5], [0, -r * 0.05, r * 0.62, r * 0.5], [0, -r * 0.5, r * 0.34, r * 0.34], [-r * 0.5, -r * 0.05, r * 0.36, r * 0.3], [r * 0.5, -r * 0.05, r * 0.36, r * 0.3]], f, { kontur: 3, schatten: r * 0.08, schattenFarbe: mische(f, 0xe07aa8, 0.45), n: 26 });
    m.mesh.position.y = y;
    ort.jeBild((t) => { m.mesh.position.x = ort.x0 - 450 + mod(x - ort.x0 + 450 + v * t, lauf); m.mesh.rotation.z = Math.sin(t * 0.4 + x) * 0.06; });
  }
  voegel(ort, ort.schicht(6, 0.2), { n: 5, y0: 1300, y1: 1750, groesse: 24, v: 70, kontur: 2, seed: 15 });

  // ---- Meer (Horizont und Bucht links) ----
  const s1 = ort.schicht(10, 0.25), m1 = s1.maler({ kontur: 2.5 });
  m1.rechteck(X0, 300, X1 - X0, HY - 300, 0x19a8c8, { kontur: 2.5 });
  m1.flach([[X0, HY - 60], [X1, HY - 60], [X1, HY], [X0, HY]], 0x4cc8dc);
  m1.wiege((x) => [14, 0, x * 0.03, 1.7]);
  for (let i = 0; i < 90; i++) { const y = HY - 14 - rz() * rz() * 330, x = X0 + rz() * (X1 - X0), w = 18 + rz() * 70; m1.linie([[x, y], [x + w, y]], 2.5, i % 3 ? 0xffffff : 0x0f8cb0); }
  m1.wiege(null);
  for (const [x, w, h, f] of [[-520, 420, 150, 0xe884c0], [1840, 520, 190, 0xd872b4], [1240, 260, 90, 0xe884c0]]) { huegel(m1, (xx) => HY - 6 + h * Math.max(0, 1 - ((xx - x) / (w / 2)) ** 2), x - w / 2, x + w / 2, HY - 12, f, { kontur: 2.5, schritt: 14 }); herzBaum(m1, x, HY + h - 8, h * 0.9, 0xff5fa8, { kontur: 2, amp: 1.5 }); }
  const wl = ort.schicht(11, 0.3); wellen(wl.maler({ kontur: 2.5 }), X0, X1, 860, 0x2cb8d2, { amp: 12, len: 170, yU: 300, freq: 1.3, seed: 3 });
  wellen(wl.maler({ kontur: 3 }), X0, X1, 720, 0x46c8dc, { amp: 16, len: 230, yU: 300, versatz: 80, freq: 1.1, phase: 2, seed: 5 });

  // ---- Schlosshügel mit Schloss (fern) ----
  const s14 = ort.schicht(14, 0.4), m14 = s14.maler({ kontur: 3, dunst: [0xb8ece8, 0.1] }), SX = 600;
  const f14 = (x) => 985 + 180 * gauss((x - SX) / 560) + 26 * Math.sin(x * 0.004) + 110 * gauss((x - 2300) / 500) - 260 * bucht(x);
  huegel(m14, f14, X0, X1, 400, 0xd964b0, { kontur: 3 });
  for (let i = 0; i < 26; i++) { const x = X0 + 150 + i * 136 + rz() * 60; if (Math.abs(x - SX) < 380 || bucht(x) > 0.25) continue; herzBaum(m14, x, f14(x) - 6, 150 + rz() * 90, KRONEN[i % 7], { kontur: 2.5, amp: 2.5 }); }
  weg(m14, [[SX, f14(SX) - 4], [SX - 50, 1090], [SX + 70, 1010], [SX - 30, 930], [SX + 60, 840]], 34, 90, CREME, { kontur: 2.5 });
  const fen = s14.maler({ kontur: 2.5, dunst: [0xb8ece8, 0.04] });
  schloss(m14, fen, SX, f14(SX) - 6, 0.86);
  ort.jeBild((t) => { const f = 1 + 0.015 * Math.sin(t * 8) * Math.sin(t * 3.1); fen.mesh.scale.set(1, f, 1); fen.mesh.position.y = 1300 * (1 - f); });

  // ---- ferne rosa Hügel mit kleinen Herzbäumen und Tänzerinnen ----
  const s20 = ort.schicht(20, 0.55), m20 = s20.maler({ kontur: 3.5, dunst: [0xb8ece8, 0.04] });
  const f20 = (x) => 900 + 80 * Math.sin(x * 0.0031 + 1) + 46 * Math.sin(x * 0.0077) - 330 * bucht(x);
  huegel(m20, f20, X0, X1, 300, 0xff82b8, { kontur: 3.5 });
  for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = f20(x) - 40 - rz() * 180, w = 50 + rz() * 90; m20.linie([[x, y], [x + w * 0.5, y + 7], [x + w, y]], 4, 0xff9cc8); }
  for (let i = 0; i < 20; i++) {
    const x = X0 + 120 + i * 180 + rz() * 80; if (bucht(x) > 0.3) continue;
    if (i % 3 === 1) klumpen(m20, [[x, f20(x) + 8, 60, 40], [x + 50, f20(x), 40, 30], [x - 46, f20(x), 36, 28]], i % 2 ? GRUEN : DGRUEN, { kontur: 3, schatten: 5 });
    else herzBaum(m20, x, f20(x) - 8, 250 + rz() * 110, KRONEN[(i * 3) % 7], { kontur: 3, amp: 4 });
  }
  const s22 = ort.schicht(22, 0.55);
  [[330, 'tanzen', 0xfff06a, 0x2f8fd8], [470, 'winken', 0x7ad8f0, 0xff8a2a], [1180, 'tanzen', 0xb46cff, 0xffd23c], [1620, 'winken', 0xfff06a, 0xd81b78], [-420, 'tanzen', 0x7ad8f0, 0x7a3fb0], [1320, 'winken', 0xff5fa8, 0x2a2420]].forEach(([x, tun, kleid, haar], i) => dame(ort, s22, x, f20(x) - 14, 150, { tun, kleid, haar, phase: i * 1.7, kontur: 2, dunst: [0xb8ece8, 0.04] }));

  // ---- mittlere Wiese: Herzbäume, grüne Büsche, Tänzerinnen ----
  const s36 = ort.schicht(36, 0.85), m36 = s36.maler({ kontur: 4 });
  const f36 = (x) => 800 + 40 * Math.sin(x * 0.0042 + 2) + 22 * Math.sin(x * 0.011) - 220 * bucht(x);
  huegel(m36, f36, X0, X1, 200, 0xffb0d0, { kontur: 4 });
  grasKante(m36, f36, X0, X1, 0xff86ba, { h: 26, schritt: 16, tief: 14, seed: 3, kontur: 2.5 });
  for (let i = 0; i < 50; i++) { const x = X0 + rz() * (X1 - X0), y = f36(x) - 30 - rz() * 150, w = 60 + rz() * 110; m36.linie([[x, y], [x + w * 0.5, y + 8], [x + w, y]], 5, i % 2 ? 0xffc6de : 0xff9cc6); }
  for (let i = 0; i < 16; i++) {
    const x = X0 + 160 + i * 222 + (rz() - 0.5) * 90; if (bucht(x) > 0.35) continue;
    if (i % 4 === 2) { klumpen(m36, [[x, f36(x) + 16, 96, 62], [x + 84, f36(x) + 4, 60, 46], [x - 78, f36(x) + 2, 56, 42]], GRUEN, { kontur: 3.5, schatten: 7 }); for (let j = 0; j < 7; j++) m36.teil(herz(x - 90 + j * 30 + rz() * 10, f36(x) + 10 + rz() * 50, 9, 0, 12), j % 2 ? 0xffffff : 0xff3c8c, { kontur: 2 }); }
    else herzBaum(m36, x, f36(x) - 14, 480 + rz() * 150, KRONEN[(i * 5 + 1) % 7], { kontur: 3.5, boden: 0xe888b4, neig: (rz() - 0.5) * 40 });
  }
  for (let i = 0; i < 26; i++) { const x = X0 + rz() * (X1 - X0); if (bucht(x) > 0.4) continue; blume(m36, x, f36(x) - 20 - rz() * 70, 44 + rz() * 20, [0xffffff, 0xfff06a, 0xb46cff, 0x7ad8f0][i % 4], { kontur: 2 }); }
  const s38 = ort.schicht(38, 0.85);
  [[560, 'tanzen', 0x7ad8f0, 0xffd23c], [700, 'tanzen', 0xfff06a, 0x7a3fb0], [1700, 'winken', 0xb46cff, 0xff8a2a], [-560, 'winken', 0xff5fa8, 0x2f8fd8], [2250, 'tanzen', 0x7ad8f0, 0xd81b78]].forEach(([x, tun, kleid, haar], i) => dame(ort, s38, x, f36(x) - 26, 230, { tun, kleid, haar, phase: i * 2.3 + 1, kontur: 2.5 }));

  // ---- vordere Wiese mit Hinterweg, großem Weg (Standfläche), großen Herzbäumen ----
  const s46 = ort.schicht(46, 1), m46 = s46.maler({ kontur: 4.5 }), WIESE = 0xff92c2;
  const f46 = (x) => 700 + 22 * Math.sin(x * 0.005 + 0.6) + 12 * Math.sin(x * 0.013) - 60 * bucht(x);
  huegel(m46, f46, X0, X1, -1000, WIESE, { kontur: 4.5 });
  grasKante(m46, f46, X0, X1, 0xff6fae, { h: 34, schritt: 18, tief: 16, seed: 5 });
  for (let i = 0; i < 70; i++) { const x = X0 + rz() * (X1 - X0), y = -250 + rz() * 900, w = 70 + rz() * 120; if (y > 270 && y < 660) continue; m46.linie([[x, y], [x + w * 0.5, y + 8], [x + w, y]], 5, i % 2 ? 0xffb2d4 : 0xff78b2); }
  // Hinterweg (Bahn der Jägerinnen)
  const wRand = (ya, yb, f, seed) => { const r = zufall(seed), o = [], u = []; for (let x = X0; x <= X1; x += 60) { o.push([x, yb + (r() - 0.5) * 10]); u.push([x, ya + (r() - 0.5) * 10]); } return [...u, ...o.reverse()]; };
  m46.teil(wRand(545, 632, CREME, 3), 0xffe2a6, { kontur: 3.5 });
  for (let i = 0; i < 60; i++) { const x = X0 + rz() * (X1 - X0), y = 556 + rz() * 64; m46.linie([[x, y], [x + 26 + rz() * 30, y]], 3, 0xf0c486); }
  // großer Weg
  const WU = 286, WO = 486;
  m46.teil(wRand(WU, WO, CREME, 9), CREME, { kontur: 4.5 });
  m46.flach(wRand(WU, WU + 34, CREME, 9), 0xf6d79a, {}); m46.flach(wRand(WU + 30, WU + 52, CREME, 9), 0xf6d79a, { art: 2 });
  for (let i = 0; i < 90; i++) { const x = X0 + rz() * (X1 - X0), y = WU + 20 + rz() * (WO - WU - 40); if (i % 3) m46.linie([[x, y], [x + 30 + rz() * 50, y]], 3.5, 0xf0c486); else m46.kreis(x, y, 9 + rz() * 8, 0xfff8e4, { ry: 5 + rz() * 3, kontur: 2.5, n: 10 }); }
  for (let x = X0 + 40; x < X1; x += 150) { const y = (Math.round(x / 150) % 2 ? WO + 6 : WU - 8); m46.teil(herz(x + rz() * 30, y, 24, (rz() - 0.5) * 0.5, 18, 0.62), [0xffffff, 0xff3c8c, 0xb46cff][Math.round(x / 150) % 3], { kontur: 3 }); }   // Herzsteine am Wegrand
  // Arena
  if (arena) {
    const AX = 540, AY = 395, RX = 600, RY = 118, ST = 0xe8dcea;
    m46.flach(ellipse(AX + 16, AY - 34, RX + 14, RY + 8, 0, 60), 0xd9a86a);                                 // Schlagschatten
    m46.teil(ellipse(AX, AY - 26, RX, RY, 0, 64), 0xb8a6c4, { kontur: 5 });                                 // Plattenrand
    m46.teil(ellipse(AX, AY, RX, RY, 0, 64), ST, { kontur: 4.5 });
    m46.teil(ellipse(AX, AY, RX * 0.86, RY * 0.86, 0, 64), 0xff9cc6, { kontur: 3 }); m46.teil(ellipse(AX, AY, RX * 0.8, RY * 0.8, 0, 64), ST, { kontur: 3 });
    for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832; m46.linie([[AX + Math.cos(a) * RX * 0.8, AY + Math.sin(a) * RY * 0.8], [AX + Math.cos(a) * RX * 0.5, AY + Math.sin(a) * RY * 0.5]], 2.5, 0xb8a6c4); m46.linie([[AX + Math.cos(a + 0.13) * RX * 0.99, AY + Math.sin(a + 0.13) * RY * 0.99], [AX + Math.cos(a + 0.13) * RX * 0.87, AY + Math.sin(a + 0.13) * RY * 0.87]], 2.5, 0xb8a6c4); }
    m46.teil(ellipse(AX, AY, RX * 0.5, RY * 0.5, 0, 48), 0xfff4f8, { kontur: 3 });
    m46.teil(herz(AX, AY + 2, RX * 0.3, 0, 40, 0.34), 0xd81b78, { kontur: 3.5 }); m46.teil(herz(AX, AY + 2, RX * 0.21, 0, 40, 0.34), 0xff5fa8, { kontur: 2.5 }); m46.teil(herz(AX, AY + 3, RX * 0.1, 0, 30, 0.34), 0xfff06a, { kontur: 2.5 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832 + 0.26; m46.teil(herz(AX + Math.cos(a) * RX * 0.65, AY + Math.sin(a) * RY * 0.65, 26, 0, 16, 0.4), i % 2 ? 0xff5fa8 : 0xb46cff, { kontur: 2.5 }); }
    m46.flach(ellipse(AX - RX * 0.45, AY + RY * 0.55, RX * 0.22, RY * 0.07, 0, 20), 0xffffff, { alpha: 0.6 });
  }
  // große Herzbäume und Büsche hinten auf der vorderen Wiese
  const m47 = s46.maler({ kontur: 5 });
  [[-760, 940, 0], [-380, 1080, 4], [-40, 960, 2], [1250, 1040, 0], [1600, 960, 3], [1950, 1120, 6], [2330, 980, 1]].forEach(([x, h, f]) => herzBaum(m47, x, f46(x) - 34, h, KRONEN[f], { kontur: 5, boden: 0xe070a4, neig: (x % 7 - 3) * 10, amp: h * 0.014 }));
  for (const x of [-560, 330, 860, 1380, 1760, 2160, -900]) {
    const y = f46(x) - 30;
    klumpen(m47, [[x, y + 30, 120, 76], [x + 104, y + 14, 74, 56], [x - 98, y + 12, 70, 52], [x + 20, y + 76, 70, 50]], x % 3 ? GRUEN : DGRUEN, { kontur: 4.5, schatten: 9 });
    for (let j = 0; j < 8; j++) m47.teil(herz(x - 110 + j * 32 + rz() * 12, y + 20 + rz() * 80, 12, (rz() - 0.5) * 0.6, 12), j % 3 ? 0xffffff : j % 2 ? 0xff3c8c : 0xfff06a, { kontur: 2.5 });
  }
  for (let i = 0; i < 34; i++) { const x = X0 + rz() * (X1 - X0), y = 645 + rz() * 30; blume(m47, x, y, 56 + rz() * 26, [0xffffff, 0xfff06a, 0xb46cff, 0x7ad8f0, 0xff3c8c][i % 5], { kontur: 2.5 }); }
  for (let i = 0; i < 30; i++) { const x = X0 + rz() * (X1 - X0); bueschel(m47, x, (i % 2 ? WO + 14 : 520) + rz() * 14, 38 + rz() * 20, i % 3 ? GRUEN : DGRUEN, { kontur: 2.5 }); }
  for (let i = 0; i < 22; i++) { const x = X0 + rz() * (X1 - X0), y = 90 + rz() * 170; if (i % 2) blume(m47, x, y, 70 + rz() * 30, [0xffffff, 0xfff06a, 0xb46cff][i % 3], { kontur: 2.5 }); else bueschel(m47, x, y, 50 + rz() * 24, GRUEN, { kontur: 2.5 }); }
  for (const [x, w] of [[-240, 90], [760, 70], [1490, 100], [2100, 80]]) stein(m47, x, 508, w, w * 0.5, 0xe8dcea, { kontur: 3.5 });
  if (arena) {
    // Herz-Pfosten mit Seil hinter der Platte
    const AY = 395, RY = 118, pf = [-40, 250, 830, 1120], py = AY + RY + 6, m46 = s46.maler({ kontur: 4.5 });
    for (let i = 0; i < 3; i++) { const sl = []; for (let j = 0; j <= 10; j++) { const u = j / 10; sl.push([pf[i] + (pf[i + 1] - pf[i]) * u, py + 150 - 46 * Math.sin(Math.PI * u)]); } m46.linie(sl, 11, 0x2a1a2a); m46.linie(sl, 6, 0xff3c8c); }
    for (const x of pf) { schattenEllipse(m46, x + 22, py, 40, 8, 0xe07aa8); m46.rechteck(x - 14, py, 28, 150, 0xfff4f8, { schatten: 5, gleich: true, schraffur: false }); m46.rechteck(x - 22, py - 4, 44, 16, 0xb8a6c4, { kontur: 3 }); m46.teil(herz(x, py + 186, 40, 0, 26), 0xff3c8c, { kontur: 4, schatten: 5, schraffur: false }); m46.flach(ellipse(x - 18, py + 202, 9, 5, 0.6, 8), 0xffc2da); }
  }
  // Jägerinnen: zwei Bahnen, hintere nach rechts, vordere nach links
  const s47 = ort.schicht(47, 1), s48 = ort.schicht(48, 1);
  [[1500, 0xff3c8c, 0xffd23c], [1250, 0x7ad8f0, 0x7a3fb0], [1040, 0xfff06a, 0xd81b78], [3300, 0xb46cff, 0xff8a2a], [3080, 0xff3c8c, 0x2f8fd8]].forEach(([start, kleid, haar], i) => dame(ort, s47, 0, 598 + (i % 2) * 8, 330, { tun: 'rennen', v: 270, start, kleid, haar, richtung: 1 }));
  [[500, 0xff5fa8, 0x2a2420], [240, 0x7ad8f0, 0xffd23c], [2500, 0xfff06a, 0x7a3fb0], [2240, 0xb46cff, 0xd81b78]].forEach(([start, kleid, haar], i) => dame(ort, s48, 0, 556 + (i % 2) * 6, 352, { tun: 'rennen', v: 235, start, kleid, haar, richtung: -1, kontur: 3 }));
  treiben(ort, ort.schicht(49, 1), { n: 12, farben: [0xff5fa8, 0xffffff, 0xffc2da, 0xd81b78], bereich: [X0, 420, X1, 1900], v: 70, fall: 40, groesse: 22, seed: 8 });

  // ---- Vordergrund: Büsche, Herzblumen, Blütenblätter ----
  const s84 = ort.schicht(84, 1.12), m84 = s84.maler({ kontur: 5.5 });
  for (let x = X0 - 100; x < X1 + 200; x += 560) {
    const xx = x + rz() * 160, y = -40 + rz() * 60;
    klumpen(m84, [[xx, y, 190, 130], [xx + 170, y - 20, 120, 100], [xx - 160, y - 30, 120, 96], [xx + 40, y + 90, 110, 80]], DGRUEN, { kontur: 5.5, schatten: 12 });
    for (let j = 0; j < 9; j++) m84.teil(herz(xx - 190 + j * 46 + rz() * 16, y + 10 + rz() * 130, 18, (rz() - 0.5) * 0.6, 14), j % 3 ? 0xff5fa8 : j % 2 ? 0xffffff : 0xfff06a, { kontur: 3 });
  }
  for (let i = 0; i < 16; i++) { const x = X0 + rz() * (X1 - X0 + 300); blume(m84, x, -60 + rz() * 60, 170 + rz() * 80, [0xffffff, 0xfff06a, 0xff3c8c, 0xb46cff][i % 4], { kontur: 3.5 }); }
  treiben(ort, ort.schicht(86, 1.15), { n: 12, farben: [0xff3c8c, 0xffffff, 0xffa6ca, 0xff5fa8], bereich: [X0, 0, X1 + 300, 1900], v: 110, fall: 55, groesse: 34, seed: 12, kontur: 2.5 });

  return ort.fertig({
    mitte: [540, 420], links: [180, 420], rechts: [900, 420], lauf_start: [ort.x0 + 250, 420], lauf_ende: [ort.x1 - 250, 420],
    arena: [540, 420], gegner: [860, 420], hinterweg: [540, 600], schloss: [SX, f14(SX)], baum_links: [-40, f46(-40) - 34], baum_rechts: [1250, f46(1250) - 34],
  });
}
