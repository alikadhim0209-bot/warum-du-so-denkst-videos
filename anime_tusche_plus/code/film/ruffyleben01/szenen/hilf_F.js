// hilf_F.js – Hilfsbausteine für Abschnitt F (ruffyleben01, Paket 4): Blitzstrich, fünf Füße auf dem Fass, Mörser, Schlitten,
// Robins Blütenhände, Haken-Blinken, Regenband, Kartenwirbel. Alles aus t, nichts mit Zufall ohne Seed. Dünne Striche, nie Vollbild-Weiß.
import * as THREE from 'three';
import { ellipse, strich, kapsel } from '../flach2d/form2d.js';
import { form } from '../motor/effekte2d.js';
import { klemme, mische, anteil, ease, easeAus, zufall } from '../motor/zeit.js';
import { gruppe } from './hilf_plus.js';

const T = Math.PI * 2;

/** Blitzstrich (dünn, heller Kern + blasser Schein): n Formen vorgebaut; setze(x1, y1, x2, y2, an, variante). */
export function blitzStrich(b, ebene = 74, n = 4, { schein = 15, kern = 5 } = {}) {
  const g = gruppe(b, ebene), vs = [];
  for (let v = 0; v < n; v++) {
    const pts = [[0, 0]], k = 10;
    for (let i = 1; i < k; i++) pts.push([(i / k) * 1000 + (zufall(70 + v, i) - 0.5) * 40, (zufall(80 + v, i) - 0.5) * 120]);
    pts.push([1000, 0]);
    const o = new THREE.Object3D();
    o.add(form(b.stil, strich(pts, schein, 6), 0xbfe0ff, { kontur: 0, ordnung: 0, alpha: 0.5 }), form(b.stil, strich(pts, kern, 4), 0xfffbe0, { kontur: 0, ordnung: 1 }));
    g.add(o); vs.push(o);
  }
  return { gruppe: g, setze(x1, y1, x2, y2, an = true, v = 0) {
    vs.forEach((o, i) => { o.visible = an && i === ((v % n) + n) % n; });
    if (!an) return;
    const o = vs[((v % n) + n) % n], dx = x2 - x1, dy = y2 - y1;
    o.position.set(x1, y1, 0); o.rotation.z = Math.atan2(dy, dx); o.scale.setScalar(Math.hypot(dx, dy) / 1000);
  } };
}

/** Fünf Füße auf einem Fass (Schwur) von oben. Eigenes Bild weit außerhalb der Bühne: ort = [x, y]. zeichne(t, t0): Füße treten nacheinander auf (je 0,2 s),
 *  jedes Bein mit Knie-Knick und eigenem Schuh; das Fass ruckt bei jedem Tritt, danach wippen die Füße weiter. */
export function fassFuesse(b, [ox, oy] = [4200, 700], ebene = 93) {
  const g = gruppe(b, ebene); g.position.set(ox, oy, 0);
  const add = (pts, farbe, o = {}) => { const m = form(b.stil, pts, farbe, { kontur: o.k ?? 1, ordnung: o.o ?? 0, alpha: o.a ?? 1 }); (o.in ?? g).add(m); return m; };
  add([[-900, -1200], [900, -1200], [900, 1200], [-900, 1200]], 0x8a5e32, { k: 0, o: 0 });                                                    // Deck
  for (let i = -4; i <= 4; i++) add([[i * 220 - 4, -1200], [i * 220 + 4, -1200], [i * 220 + 4, 1200], [i * 220 - 4, 1200]], 0x5e3e1e, { k: 0, o: 1 });
  const fass = new THREE.Object3D(); g.add(fass);
  add(ellipse(24, -36, 380, 350, 0, 40), 0x4a2e16, { k: 0, o: 2, a: 0.4, in: fass });                                                          // Schatten des Fasses
  add(ellipse(0, 0, 360, 336, 0, 40), 0x9a6a34, { k: 1.4, o: 3, in: fass });                                                                 // Fassseite
  add(ellipse(0, 18, 336, 312, 0, 40), 0xd2a460, { k: 1, o: 4, in: fass });                                                                    // Deckel
  for (let i = -3; i <= 3; i++) add([[i * 90 - 3, -270], [i * 90 + 3, -270], [i * 90 + 3, 300], [i * 90 - 3, 300]], 0x9a6a34, { k: 0, o: 6, a: 0.7, in: fass });
  add(strich(ellipse(0, 18, 300, 278, 0, 40).concat([[300, 18]]), 10, 4), 0x6a6e78, { k: 0, o: 6.5, in: fass });                              // Eisenreif
  // fünf Beine (Winkel von oben): Ruffy, Zoro, Nami, Lysop, Sanji – Oberschenkel, Knie, Unterschenkel, Schuh
  const beine = [
    { w: 100, hose: 0x3f76c6, bein: 0xf3c69c, fuss: 0xc8975a, kn: 0xe3ecf6, art: 'sandale', haut: 0xf3c69c },     // Ruffy: blaue Hose mit Fellsaum, Sandale
    { w: 28, hose: 0x26272f, bein: 0x26272f, fuss: 0x1d1d22, kn: 0x3a3c46, art: 'stiefel', kappe: 0x44464f },      // Zoro: schwarze Hose und Stiefel
    { w: 172, hose: 0xf39a1f, bein: 0xf7d0ac, fuss: 0x8a5230, kn: 0xf39a1f, art: 'sandale', haut: 0xf7d0ac },      // Nami: oranger Rock, Sandale
    { w: 244, hose: 0x7a5a30, bein: 0x7a5a30, fuss: 0x4a3420, kn: 0x5e4424, art: 'stiefel', kappe: 0x6a4c2c },     // Lysop: braune Hose, Stiefel
    { w: 316, hose: 0x16161e, bein: 0x16161e, fuss: 0x0c0c12, kn: 0x16161e, art: 'lack', kappe: 0x34343e },        // Sanji: schwarzer Anzug, Lackschuh
  ].map((d, i) => {
    const a = (d.w / 360) * T, ux = Math.cos(a), uy = Math.sin(a), n = [-uy, ux], k = new THREE.Object3D(); g.add(k);
    const P = (r, q = 0) => [ux * r + n[0] * q, uy * r + n[1] * q], kq = i % 2 ? 46 : -46;
    const teile = [
      form(b.stil, kapsel(P(1050), P(640, kq), 84, 70), d.hose, { kontur: 1, ordnung: 10 }),               // Oberschenkel
      form(b.stil, ellipse(...P(640, kq), 44, 40, a, 16), d.kn, { kontur: 0.9, ordnung: 11.2 }),             // Knie
      form(b.stil, kapsel(P(640, kq), P(330), 60, 46), d.bein, { kontur: 1, ordnung: 11 }),                  // Unterschenkel
    ];
    if (d.art === 'sandale') {
      teile.push(form(b.stil, kapsel(P(330), P(140), 62, 54), d.fuss, { kontur: 1, ordnung: 12 }));          // Sohle
      teile.push(form(b.stil, kapsel(P(320), P(160), 46, 44), d.haut, { kontur: 0.8, ordnung: 12.2 }));      // Fuß
      for (let z = -2; z <= 2; z++) teile.push(form(b.stil, ellipse(...P(132 - Math.abs(z) * 5, z * 11), 9, 8, a, 8), d.haut, { kontur: 0.7, ordnung: 12.3 }));   // Zehen
      teile.push(form(b.stil, strich([P(250, -30), P(232, 0), P(250, 30)], 9, 3), d.fuss, { kontur: 0, ordnung: 12.5 }));
      teile.push(form(b.stil, strich([P(200, -27), P(178, 0), P(200, 27)], 8, 3), d.fuss, { kontur: 0, ordnung: 12.5 }));
    } else {
      teile.push(form(b.stil, kapsel(P(360), P(150), 66, 56), d.fuss, { kontur: 1, ordnung: 12 }));          // Schuh/Stiefel
      teile.push(form(b.stil, ellipse(...P(158), 30, 26, a, 14), d.kappe, { kontur: 0.7, ordnung: 12.3 }));   // Kappe
      teile.push(form(b.stil, strich([P(330, -30), P(322, 0), P(330, 30)], 8, 3), d.kappe, { kontur: 0, ordnung: 12.4 }));   // Schaftkante
      if (d.art === 'lack') teile.push(form(b.stil, ellipse(...P(215, -12), 34, 7, a, 10), 0x9a9aa8, { kontur: 0, ordnung: 12.6, alpha: 0.7 }));
      else for (const r of [262, 228]) teile.push(form(b.stil, strich([P(r, -16), P(r, 16)], 5, 2), 0xb8a070, { kontur: 0, ordnung: 12.6 }));   // Schnürung
    }
    if (d.kn === 0xe3ecf6) teile.push(form(b.stil, kapsel(P(660, kq), P(616, kq), 70, 66), d.kn, { kontur: 0.8, ordnung: 11.5 }));             // Ruffys Fellsaum
    for (const m of teile) k.add(m);
    return { k, a, ux, uy };
  });
  const D = 0.2;
  return { gruppe: g, mitte: [ox, oy], zeichne(t, t0, an = true) {
    g.visible = an; if (!an) return;
    let ruck = 0;
    beine.forEach((d, i) => {
      const ta = t0 + i * D, u = anteil(t, ta, ta + 0.2), e = easeAus(u), nach = t - (ta + 0.2);
      d.k.visible = u > 0;
      const wack = nach > 0 ? Math.exp(-nach * 5) * Math.sin(nach * 26) : 0, r = (1 - e) * 260 - 12 * wack;
      d.k.position.set(d.ux * r, d.uy * r, 0);
      d.k.rotation.z = 0.035 * wack + 0.012 * Math.sin(t * 5 + i * 1.7) * klemme(nach * 2);
      d.k.scale.setScalar(1 + 0.14 * (1 - e));
      if (nach > 0) ruck += Math.exp(-nach * 7) * Math.sin(nach * 30);
    });
    fass.position.set(5 * ruck, -7 * Math.abs(ruck), 0); fass.scale.setScalar(1 + 0.012 * ruck);
  } };
}

/** Mörser mit Stößel (Chopper rührt Medizin). setze(x, y, t, an, s): Stößel kreist. */
export function moerser(b, ebene = 66) {
  const g = gruppe(b, ebene), sch = new THREE.Object3D(), st = new THREE.Object3D();
  g.add(sch, st);
  sch.add(form(b.stil, [[-70, 8], [-62, -30], [-36, -56], [36, -56], [62, -30], [70, 8]], 0x8a8e98, { kontur: 1, ordnung: 1 }));
  sch.add(form(b.stil, ellipse(0, 12, 76, 18, 0, 24), 0x6a6e78, { kontur: 1, ordnung: 2 }));
  sch.add(form(b.stil, ellipse(0, 8, 56, 11, 0, 20), 0x5ea850, { kontur: 0.4, ordnung: 3 }));
  st.add(form(b.stil, kapsel([0, 0], [0, 110], 12, 17), 0xb8864e, { kontur: 1, ordnung: 4 }));
  return { gruppe: g, griff: [0, 60], setze(x, y, t, an = true, s = 1) {
    g.visible = an; g.position.set(x, y, 0); g.scale.setScalar(s);
    const w = Math.sin(t * 7.5), v = Math.cos(t * 7.5);
    st.position.set(14 * w, 34 + 4 * v, 0); st.rotation.z = -0.28 * w;
    return [x + (14 * w + 0) * s, y + (34 + 60) * s];
  } };
}

/** Kleiner Hund-Schlitten: Brett mit zwei gebogenen Kufen. setze(x, y, s). Ursprung = Mitte der Kufen am Boden. */
export function schlittenTeile(b, ebene = 61) {
  const g = gruppe(b, ebene);
  for (const dx of [-170, 170]) g.add(form(b.stil, strich([[dx - 60, 40], [dx - 20, 0], [dx + 20, 0], [dx + 60, 12], [dx + 90, 50]], 12, 8), 0x4a3424, { kontur: 0.8, ordnung: 1 }));
  g.add(form(b.stil, [[-210, 30], [210, 30], [200, 70], [-200, 70]], 0x9a5a34, { kontur: 1, ordnung: 2 }));
  return { gruppe: g, setze(x, y, s = 1) { g.position.set(x, y, 0); g.scale.setScalar(s); } };
}

/** Robins gewachsene Hand (Handfläche + 5 Finger + Blüte am Handgelenk). setze(x, y, s, an, rot, griff 0…1). Ursprung = Handgelenk, Finger nach +y. */
export function blueteHand(b, ebene = 69, haut = 0xf2cba6) {
  const g = gruppe(b, ebene), o = new THREE.Object3D(); g.add(o);
  const fing = [], dk = 0x96543a;
  o.add(form(b.stil, ellipse(0, 52, 30, 44, 0, 20), haut, { kontur: 1, ordnung: 2 }));
  const bl = new THREE.Object3D(); o.add(bl);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * T; bl.add(form(b.stil, ellipse(Math.cos(a) * 22, Math.sin(a) * 22 - 6, 17, 12, a, 12), i % 2 ? 0xf26a9c : 0xff9ac0, { kontur: 0.5, ordnung: 5 })); }
  bl.add(form(b.stil, ellipse(0, -6, 11, 11, 0, 12), 0xf8e08a, { kontur: 0.4, ordnung: 6 }));
  [[-22, 80, -0.3, 40], [-8, 90, -0.1, 50], [8, 90, 0.1, 48], [22, 82, 0.28, 40], [-32, 52, -1.1, 34]].forEach(([x, y, r, l], i) => {
    const f = new THREE.Object3D(); f.position.set(x, y, 0); f.rotation.z = r; o.add(f);
    f.add(form(b.stil, kapsel([0, 0], [0, l], 8, 6.5), haut, { kontur: 0.8, ordnung: 3 }));
    fing.push(f);
  });
  return { gruppe: g, setze(x, y, s = 1, an = true, rot = 0, griff = 0) {
    g.visible = an; if (!an) return;
    o.position.set(x, y, 0); o.scale.setScalar(s); o.rotation.z = rot;
    fing.forEach((f, i) => { f.scale.y = 1 - 0.55 * griff; });
    bl.scale.setScalar(0.4 + 0.6 * klemme(s * 2));
  } };
}

/** Funkelstern (z. B. am Haken). zeichne(t, x, y, k 0…1, s). */
export function funkel(b, ebene = 80, farbe = 0xffffff) {
  const g = gruppe(b, ebene), o = form(b.stil, [[0, 70], [10, 10], [70, 0], [10, -10], [0, -70], [-10, -10], [-70, 0], [-10, 10]], farbe, { kontur: 0.3, ordnung: 1 });
  g.add(o);
  return { gruppe: g, zeichne(t, x, y, k = 1, s = 1) { g.visible = k > 0.02; g.position.set(x, y, 0); g.rotation.z = 0.4 * Math.sin(t * 8); g.scale.setScalar(s * k * (0.9 + 0.2 * Math.sin(t * 20))); } };
}

/** Schwert-Ding: Griff im Ursprung, Klinge nach −y (für halten()). */
export function schwertDing(b, ebene = 61, laenge = 520) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, [[-9, 110], [9, 110], [9, 0], [-9, 0]], 0xf8f6ef, { kontur: 1, ordnung: 1 }));
  g.add(form(b.stil, ellipse(0, -2, 32, 10, 0, 16), 0xe3b23c, { kontur: 1, ordnung: 2 }));
  g.add(form(b.stil, [[-12, -8], [12, -8], [10, -laenge * 0.92], [0, -laenge], [-10, -laenge * 0.92]], 0xe4eaf2, { kontur: 1, ordnung: 0 }));
  return g;
}

/** Tablett mit Kelchen (Sanji). Griff = Mitte unten. */
export function tablettDing(b, ebene = 61) {
  const g = gruppe(b, ebene);
  g.add(form(b.stil, ellipse(0, -30, 120, 20, 0, 24), 0xc8ced8, { kontur: 1, ordnung: 1 }));
  for (const x of [-60, 0, 60]) { g.add(form(b.stil, [[x - 14, -30], [x + 14, -30], [x + 10, -78], [x - 10, -78]], 0xdfeaf6, { kontur: 0.7, ordnung: 2 })); g.add(form(b.stil, ellipse(x, -62, 10, 8, 0, 10), 0xd23a4a, { kontur: 0.3, ordnung: 3 })); }
  return g;
}

/** Wirbelnde Karten (Arlong-ähnlich nicht nötig) – hier: Kartenwirbel für Sand/Papier. Teilchen kreisen um einen Punkt. zeichne(t, x, y, k). */
export function kreiselTeile(b, ebene = 79, n = 14, farbe = 0xe8c88a, groesse = 16, seed = 5) {
  const g = gruppe(b, ebene), ms = [];
  for (let i = 0; i < n; i++) { const m = form(b.stil, ellipse(0, 0, groesse * (0.7 + 0.6 * zufall(seed, i)), groesse * 0.5, 0, 8), farbe, { kontur: 0.3, ordnung: i }); g.add(m); ms.push(m); }
  return { gruppe: g, zeichne(t, x, y, k = 1, rx = 140, ry = 60) {
    g.visible = k > 0.02;
    ms.forEach((m, i) => { const a = t * (2 + zufall(seed, i + 40)) + (i / n) * T; m.position.set(x + Math.cos(a) * rx * (0.5 + zufall(seed, i + 20)), y + Math.sin(a) * ry + 120 * zufall(seed, i + 60) * k, 0); m.scale.setScalar(k * (0.6 + 0.8 * zufall(seed, i + 80))); m.rotation.z = a; });
  } };
}

/** Steinblock/Mauerstück (Oberseite sichtbar), Figur steht oben: y = boden + hoehe + tiefe*0.4. */
export function mauerBlock(b, { x = 540, boden = 400, breite = 420, hoehe = 130, tiefe = 40, farbe = 0x9aa0ac, ebene = 55 } = {}) {
  const g = gruppe(b, ebene), h = breite / 2, y1 = boden + hoehe, hell = 0xc4c9d2, dunkel = 0x7a808c;
  g.add(form(b.stil, [[x - h + 10, y1], [x + h - 10, y1], [x + h - 24, y1 + tiefe], [x - h + 24, y1 + tiefe]], hell, { ordnung: 0 }));
  g.add(form(b.stil, [[x - h, boden], [x + h, boden], [x + h, y1], [x - h, y1]], farbe, { ordnung: 1 }));
  for (let j = 1; j < 3; j++) g.add(form(b.stil, [[x - h, boden + (hoehe / 3) * j - 2], [x + h, boden + (hoehe / 3) * j - 2], [x + h, boden + (hoehe / 3) * j + 2], [x - h, boden + (hoehe / 3) * j + 2]], dunkel, { ordnung: 2, kontur: 0 }));
  for (let j = 0; j < 3; j++) for (let i = 1; i < 4; i++) g.add(form(b.stil, [[x - h + (breite / 4) * i + (j % 2) * 40 - 2, boden + (hoehe / 3) * j], [x - h + (breite / 4) * i + (j % 2) * 40 + 2, boden + (hoehe / 3) * j], [x - h + (breite / 4) * i + (j % 2) * 40 + 2, boden + (hoehe / 3) * (j + 1)], [x - h + (breite / 4) * i + (j % 2) * 40 - 2, boden + (hoehe / 3) * (j + 1)]], dunkel, { ordnung: 2, kontur: 0 }));
  return { gruppe: g, standY: y1 + tiefe * 0.3 };
}


/** Nahbild „nasser Sand wird fest“: Sandhand (Crocodile) auf dunklem Stein, ein Wassertropfen fällt, der Fleck dunkelt und wird hart (Risse). Eigenes Bild weit außerhalb der Bühne.
 *  zeichne(t, tTropfen, an): Tropfen trifft bei tTropfen + 0.35. */
export function sandFleck(b, [ox, oy] = [4200, 700], ebene = 93) {
  const g = gruppe(b, ebene); g.position.set(ox, oy, 0);
  const add = (pts, farbe, o = {}) => { const m = form(b.stil, pts, farbe, { kontur: o.k ?? 1, ordnung: o.o ?? 0, alpha: o.a ?? 1 }); g.add(m); return m; };
  add([[-900, -1200], [900, -1200], [900, 1200], [-900, 1200]], 0x4e4640, { k: 0, o: 0 });
  for (let j = -3; j <= 3; j++) add([[-900, j * 330 - 5], [900, j * 330 - 5], [900, j * 330 + 5], [-900, j * 330 + 5]], 0x38312c, { k: 0, o: 1 });
  add(ellipse(0, -60, 400, 300, 0, 40), 0xdcbc7c, { k: 2, o: 2 });                                            // Faust (Sand): Rücken
  [[-270, 150], [-90, 215], [90, 215], [270, 150]].forEach(([x, y], i) => add(ellipse(x, y, 100, 96, 0, 24), i % 2 ? 0xd4b070 : 0xdcbc7c, { k: 2, o: 3 }));   // vier Knöchel
  [[-190, 120], [0, 175], [190, 120]].forEach(([x, y]) => add([[x - 8, y - 70], [x + 8, y - 70], [x + 8, y + 40], [x - 8, y + 40]], 0xa8844c, { k: 0, o: 4 }));
  add(ellipse(-380, -40, 90, 150, 0.5, 24), 0xd4b070, { k: 2, o: 3 });                                          // Daumen
  const fleck = new THREE.Object3D(), dunkel = form(b.stil, ellipse(0, 0, 100, 80, 0, 28), 0x6a4a28, { kontur: 0.8, ordnung: 5 }), glanz = form(b.stil, ellipse(-26, 20, 30, 14, 0.3, 12), 0xb89868, { kontur: 0, ordnung: 6, alpha: 0.8 });
  fleck.add(dunkel, glanz);
  const risse = [[[-70, 10], [-20, 28], [20, 4], [66, 26]], [[-30, -50], [0, -14], [40, -40]], [[-60, -22], [-24, -34]]].map((pl) => form(b.stil, strich(pl, 5, 3), 0x2a1c0c, { kontur: 0, ordnung: 7 }));
  risse.forEach((r) => fleck.add(r)); g.add(fleck); fleck.position.set(10, 20, 0);
  const tropf = form(b.stil, [[0, 54], [22, 6], [14, -20], [0, -26], [-14, -20], [-22, 6]], 0x4aa0e0, { kontur: 0.8, ordnung: 9 }); g.add(tropf);
  const ring = form(b.stil, ellipse(0, 0, 100, 38, 0, 28), 0x8ac4f0, { kontur: 0.4, ordnung: 8, alpha: 0.6 }); g.add(ring);
  const koerner = []; for (let i = 0; i < 12; i++) { const m = form(b.stil, ellipse(0, 0, 9, 6, 0, 8), 0xdcbc7c, { kontur: 0.3, ordnung: 4 }); g.add(m); koerner.push(m); }
  return { gruppe: g, mitte: [ox, oy], zeichne(t, t0, an = true) {
    g.visible = an; if (!an) return;
    const u = (t - t0) / 0.35, fall = klemme(u), hit = (t - t0 - 0.35);
    tropf.visible = u > 0 && hit < 0.05; tropf.position.set(10, 20 + 900 * (1 - fall * fall), 0); tropf.scale.set(1, 1 + 0.5 * (1 - fall), 1);
    const k = ease(klemme(hit / 0.9));
    fleck.visible = hit > 0; fleck.scale.set(0.25 + 1.6 * k, 0.25 + 1.6 * k, 1);
    dunkel.visible = hit > 0;
    risse.forEach((r, i) => { r.visible = hit > 0.7 + i * 0.12; });
    ring.visible = hit > 0 && hit < 0.5; ring.position.set(10, 20, 0); ring.scale.setScalar(0.3 + 3 * klemme(hit / 0.5)); ring.material && 0;
    koerner.forEach((m, i) => { const q = (t * 0.7 + zufall(5, i)) % 1; m.position.set(-300 + 600 * zufall(6, i), 300 - 700 * q * (hit > 0.3 ? 0.2 : 1), 0); m.visible = hit < 0.3 || i < 3; m.scale.setScalar(1 + 0.4 * zufall(7, i)); });
  } };
}

// =====================================================================================================================
//  Runde 3: neue Bausteine
// =====================================================================================================================
const RE = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const FLAMME = [[0, -22], [20, 0], [16, 26], [6, 40], [10, 62], [0, 84], [-8, 58], [-4, 40], [-16, 26], [-20, 0]];

/** Hintergrund-Leute eines Orts ausschalten (liegen als eigene Schicht im Ort). Danach ortAn() nutzen, das s.__aus beachtet. */
export function ohneLeute(ort, ebenen = [36]) { for (const s of ort.schichten) if (ebenen.includes(s.ebene)) { s.__aus = true; s.gruppe.visible = false; } return ort; }
/** Ort ein/aus (ausgeschaltete Schichten bleiben aus). */
export function ortAn(ort, an) { for (const s of ort.schichten) s.gruppe.visible = an && !s.__aus; }

/** Arten für Wüsten-Heere (Alabasta): 'garde' = weiße Gewänder, Turban, türkise Schärpe; 'rebell' = braune Umhänge, rotes Kopftuch. Für erstelleMenge(stil, o, art). */
export function heerArt(sorte) {
  const HAUT = [0xc38a5e, 0xa56a44, 0xd9a878, 0x8a5634, 0xe0ad82, 0xb87a50], HAAR = [0x15141a, 0x2a1d14, 0x0e0d12, 0x3a2a1a, 0x15141a, 0x5a3a22];
  const garde = (nr) => ({ haut: HAUT[nr % 6], haar: HAAR[nr % 6], top: [0xf4ead0, 0xece0c0, 0xf8f2e0][nr % 3], hose: 0xd8c8a0, schuh: 0x6a4a30, kopf: 'tuch', kopfFarbe: nr % 2 ? 0xf8f2e0 : 0xe8dcc0, band: 0x40b8c0, waffe: nr % 3 ? 'schwert' : 'gewehr', rock: 0xf0e4c4, rockLang: true, guertel: 0x40b8c0, schnalle: 0xe2b23c, ermel: 0xf4ead0, breit: 0.96 + (nr % 3) * 0.05, hoehe: 0.97 + (nr % 4) * 0.025 });
  const rebell = (nr) => ({ haut: HAUT[(nr + 2) % 6], haar: HAAR[(nr + 3) % 6], top: [0x8a5a3a, 0x6a4a30, 0x9a6a44][nr % 3], hose: 0x4a3a30, schuh: 0x2a1d14, kopf: nr % 3 === 2 ? 'haar' : 'tuch', kopfFarbe: nr % 2 ? 0xb8482e : 0x8a2e22, band: 0x2a1d14, waffe: 'schwert', top2: 0xd8b060, guertel: 0x2a1d14, schnalle: 0xb8a070, breit: 1.0 + (nr % 3) * 0.05, hoehe: 0.96 + (nr % 4) * 0.03 });
  return { name: 'wueste_' + sorte, anzahlVarianten: 6, variante: sorte === 'garde' ? garde : rebell };
}

/** Rivers Mountain: roter Berg, an dem ein Strom bergauf fließt (für F01). setze(t). Flanke von (x0, y0) nach (x1, y1). */
export function roterBerg(b, { x0 = 60, y0 = 330, x1 = 1500, y1 = 2300, ebene = 14 } = {}) {
  const g = gruppe(b, ebene), dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), u = [dx / L, dy / L], n = [-u[1], u[0]];
  const P = (r, q) => [x0 + u[0] * r + n[0] * q, y0 + u[1] * r + n[1] * q];
  g.add(form(b.stil, [[x0 - 900, y0 - 60], [x0 - 300, y0 + 500], P(L * 0.45, 420), P(L, 300), [x1 + 900, y1 + 200], [x1 + 1300, y0 - 60]], 0xa8443a, { kontur: 1.4, ordnung: 0 }));
  g.add(form(b.stil, [P(0, -90), P(L, -90), [x1 + 1300, y1 + 100], [x1 + 1300, y0 - 60], [x0 + 200, y0 - 60]], 0x8a3430, { kontur: 0, ordnung: 1 }));          // Schattenseite
  for (let i = 0; i < 9; i++) g.add(form(b.stil, strich([P(120 + i * L / 9, 150 + (i % 3) * 60), P(240 + i * L / 9, 330 + (i % 2) * 70)], 9, 3), 0x7a2c2a, { kontur: 0, ordnung: 2, alpha: 0.7 }));   // Felsrisse
  g.add(form(b.stil, [P(-200, 120), P(L + 200, 96), P(L + 200, -96), P(-200, -120)], 0x4f86ac, { kontur: 1.2, ordnung: 3 }));                                   // Strom (Kanal)
  g.add(form(b.stil, [P(-200, 62), P(L + 200, 50), P(L + 200, -50), P(-200, -62)], 0x8fc0dc, { kontur: 0, ordnung: 4 }));
  const str = []; for (let i = 0; i < 14; i++) { const m = form(b.stil, RE(-70, -5, 70, 5), 0xf2f8fc, { kontur: 0, ordnung: 5, alpha: 0.9 }); m.rotation.z = Math.atan2(u[1], u[0]); g.add(m); str.push(m); }
  return { gruppe: g, zeichne(t) { str.forEach((m, i) => { const r = ((t * 900 + i * 173) % (L + 300)) - 150, p = P(r, -78 + (i * 37) % 156); m.position.set(p[0], p[1], 0); }); } };
}

/** Nahbild „nasser Sand wird fest“: Crocodiles Sandhand (Handfläche, vier Finger, Daumen, Mantelärmel mit Pelzsaum) vor der Gruftmauer mit Fackel.
 *  Sand rieselt; ein Tropfen fällt auf den Handrücken, der Fleck wird dunkel und rissig. zeichne(t, tTropfen, an): Tropfen trifft bei tTropfen + 0.3. */
export function sandHandBild(b, [ox, oy] = [4200, 700], ebene = 93) {
  const g = gruppe(b, ebene); g.position.set(ox, oy, 0);
  const add = (pts, farbe, o = {}) => { const m = form(b.stil, pts, farbe, { kontur: o.k ?? 1, ordnung: o.o ?? 0, alpha: o.a ?? 1 }); (o.in ?? g).add(m); return m; };
  add(RE(-900, -1300, 900, 1300), 0x4e4640, { k: 0, o: 0 });                                                             // Mauer
  for (let j = -4; j <= 4; j++) { add(RE(-900, j * 300 - 5, 900, j * 300 + 5), 0x38312c, { k: 0, o: 1 }); for (let i = -3; i <= 3; i++) add(RE(i * 300 + (j % 2 ? 150 : 0) - 5, j * 300, i * 300 + (j % 2 ? 150 : 0) + 5, j * 300 + 300), 0x38312c, { k: 0, o: 1 }); }
  // Fackel links oben: Halter, Stiel, Flamme (flackert), Lichtschein
  add(ellipse(-560, 560, 330, 330, 0, 30), 0xff9a40, { k: 0, o: 2, a: 0.1 }); add(ellipse(-560, 560, 190, 190, 0, 24), 0xffc060, { k: 0, o: 2, a: 0.12 });
  add(RE(-600, 250, -520, 280), 0x2a2622, { k: 1, o: 3 }); add([[-585, 270], [-535, 270], [-520, 480], [-600, 480]], 0x6a4a2a, { k: 1, o: 3 });
  const fl = [add(FLAMME.map(([x, y]) => [x * 5.4, y * 3.4]), 0xff7a1a, { k: 0.8, o: 4 }), add(FLAMME.map(([x, y]) => [x * 3, y * 2.1]), 0xffd24a, { k: 0, o: 5 })];
  // Hand: Unterarm kommt von rechts unten, Finger zeigen nach links
  const hand = new THREE.Object3D(); g.add(hand); hand.rotation.z = 0.2; const S = 0xdcbc7c, S2 = 0xc8a460, S3 = 0xa8844c;
  add([[330, -250], [1100, -360], [1100, 260], [330, 180]], 0x2e3a2e, { k: 1.6, o: 6, in: hand });                         // Mantelärmel
  add(kapsel([330, -290], [330, 220], 70, 70), 0xe8e0d0, { k: 1.4, o: 7, in: hand });                                      // Pelzsaum
  for (let i = 0; i < 6; i++) add(strich([[300, -260 + i * 86], [362, -230 + i * 86]], 6, 2), 0xb8b0a0, { k: 0, o: 7.5, in: hand });
  add(kapsel([300, -40], [120, -30], 150, 170), S, { k: 1.6, o: 8, in: hand });                                            // Handgelenk
  add(ellipse(-40, -30, 250, 215, 0, 36), S, { k: 1.8, o: 9, in: hand });                                                   // Handrücken
  [[-200, 150, 2.86, 330], [-250, 50, 3.05, 380], [-250, -70, 3.22, 360], [-200, -180, 3.42, 290]].forEach(([x, y, w, l], i) => {  // vier Finger, je drei Glieder
    const c = Math.cos(w), s = Math.sin(w), q = (r) => [x + c * r, y + s * r];
    add(kapsel(q(-40), q(l * 0.42), 58, 54), S, { k: 1.6, o: 10, in: hand }); add(kapsel(q(l * 0.4), q(l * 0.74), 52, 48), i % 2 ? S2 : S, { k: 1.6, o: 10.2, in: hand }); add(kapsel(q(l * 0.72), q(l), 46, 38), S, { k: 1.6, o: 10.4, in: hand });
    for (const r of [0.41, 0.73]) add(strich([[x + c * l * r - s * 34, y + s * l * r + c * 34], [x + c * l * r + s * 34, y + s * l * r - c * 34]], 6, 2), S3, { k: 0, o: 10.6, in: hand });
    add(ellipse(...q(l - 22), 26, 20, w, 12), 0xeedaa8, { k: 0.6, o: 10.7, in: hand });                                      // Nagel
  });
  add(kapsel([40, 150], [-70, 300], 76, 64), S, { k: 1.6, o: 8.5, in: hand }); add(kapsel([-70, 300], [-190, 350], 60, 46), S2, { k: 1.6, o: 8.6, in: hand });   // Daumen
  for (const [x, y] of [[-190, 120], [-225, 20], [-225, -70], [-185, -160]]) add(ellipse(x, y, 40, 34, 0, 14), S2, { k: 0.8, o: 11, in: hand });                 // Knöchel
  const ring = add(ellipse(-232, -70, 44, 60, 0.1, 16), 0xe2b23c, { k: 1, o: 11.2, in: hand }); void ring;                // Goldring
  const fleck = new THREE.Object3D(); hand.add(fleck); fleck.position.set(-20, -20, 0);
  fleck.add(form(b.stil, ellipse(0, 0, 100, 84, 0, 28), 0x6a4a28, { kontur: 0.8, ordnung: 12 }), form(b.stil, ellipse(-26, 20, 30, 14, 0.3, 12), 0xb89868, { kontur: 0, ordnung: 13, alpha: 0.8 }));
  const risse = [[[-70, 10], [-20, 28], [20, 4], [66, 26]], [[-30, -50], [0, -14], [40, -40]], [[-60, -22], [-24, -34]], [[10, 40], [44, 62]]].map((pl) => form(b.stil, strich(pl, 6, 3), 0x2a1c0c, { kontur: 0, ordnung: 14 }));
  risse.forEach((r) => fleck.add(r));
  const tropf = add([[0, 60], [24, 6], [16, -22], [0, -28], [-16, -22], [-24, 6]], 0x4aa0e0, { k: 0.8, o: 16 });
  const rg = add(ellipse(0, 0, 100, 40, 0, 28), 0x8ac4f0, { k: 0.4, o: 15, a: 0.6 });
  const koerner = []; for (let i = 0; i < 16; i++) koerner.push(add(ellipse(0, 0, 10, 7, 0, 8), i % 3 ? S : S2, { k: 0.3, o: 12 }));
  return { gruppe: g, mitte: [ox, oy], zeichne(t, t0, an = true) {
    g.visible = an; if (!an) return;
    const TX = -30, TY = 10, u = (t - t0) / 0.3, fall = klemme(u), hit = t - t0 - 0.3;
    fl.forEach((m, i) => { m.position.set(-560, 500, 0); m.scale.set(1 + 0.08 * Math.sin(t * 17 + i), 1 + 0.14 * Math.sin(t * 13 + i * 2), 1); m.rotation.z = 0.06 * Math.sin(t * 9 + i); });
    hand.position.set(60 + 8 * Math.sin(t * 2.2), -60 + 6 * Math.sin(t * 3.1) - (hit > 0 ? 14 * Math.exp(-hit * 6) * Math.sin(hit * 30) : 0), 0);
    tropf.visible = u > 0 && hit < 0.04; tropf.position.set(TX, TY + 1000 * (1 - fall * fall), 0); tropf.scale.set(1, 1 + 0.5 * (1 - fall), 1);
    const k = ease(klemme(hit / 0.7));
    fleck.visible = hit > 0; fleck.scale.setScalar(0.3 + 1.7 * k);
    risse.forEach((r, i) => { r.visible = hit > 0.45 + i * 0.1; });
    rg.visible = hit > 0 && hit < 0.4; rg.position.set(TX, TY, 0); rg.scale.setScalar(0.3 + 3 * klemme(hit / 0.4));
    koerner.forEach((m, i) => { const q = (t * 0.8 + zufall(5, i)) % 1, still = hit > 0.5; m.visible = !still || i < 4; m.position.set(-380 + 760 * zufall(6, i) + 60, 130 - 700 * q - 220 * zufall(8, i), 0); m.scale.setScalar(1 + 0.5 * zufall(7, i)); });
  } };
}

/** Flammen entlang einer Strecke (Arm aus Feuer): setze(p0, p1, k 0…1, t). Viele Zungen, senkrecht zur Strecke züngelnd, heller Kern. */
export function flammenKette(b, ebene = 66, n = 9) {
  const g = gruppe(b, ebene), fs = [];
  for (let i = 0; i < n; i++) { const o = new THREE.Object3D(); o.add(form(b.stil, FLAMME, 0xff6a14, { kontur: 0.7, ordnung: i * 2 }), form(b.stil, FLAMME.map(([x, y]) => [x * 0.55, y * 0.62 + 2]), 0xffd24a, { kontur: 0, ordnung: i * 2 + 1 })); g.add(o); fs.push(o); }
  return { gruppe: g, setze(p0, p1, k, t, gr = 1) {
    g.visible = k > 0.03; if (!g.visible) return;
    fs.forEach((o, i) => { const u = i / (n - 1), fl = 0.5 + 0.5 * Math.sin(t * 15 + i * 2.1); o.position.set(mische(p0[0], p1[0], u) + 8 * Math.sin(t * 11 + i), mische(p0[1], p1[1], u) - 26 * gr, 0); o.scale.set(gr * k * (1.5 + 0.3 * fl), gr * k * (1.5 + 0.9 * fl + 0.6 * u), 1); o.rotation.z = 0.25 * Math.sin(t * 8 + i * 1.3) - 0.2 * (u - 0.5); });
  } };
}

/** Buch (Robin): setze(x, y, s, offen 0…1, an). offen = 1 aufgeschlagen (zwei Seiten), 0 zugeklappt. Ursprung = Buchrücken unten. */
export function buchDing(b, ebene = 65) {
  const g = gruppe(b, ebene), o = new THREE.Object3D(); g.add(o);
  const L = new THREE.Object3D(), R = new THREE.Object3D(); o.add(L, R);
  for (const [k, d] of [[L, -1], [R, 1]]) {
    k.add(form(b.stil, [[0, -8], [d * 132, 2], [d * 132, 168], [0, 158]], 0x5a2e3a, { kontur: 1, ordnung: 1 }));
    k.add(form(b.stil, [[0, 2], [d * 120, 12], [d * 120, 158], [0, 150]], 0xf4ead4, { kontur: 0.6, ordnung: 2 }));
    for (let i = 0; i < 5; i++) k.add(form(b.stil, strich([[d * 16, 130 - i * 24], [d * 104, 138 - i * 24]], 4, 2), 0x8a8478, { kontur: 0, ordnung: 3 }));
  }
  const zu = form(b.stil, [[-70, 0], [70, 0], [70, 172], [-70, 172]], 0x5a2e3a, { kontur: 1, ordnung: 4 }), zier = form(b.stil, [[-44, 60], [44, 60], [44, 112], [-44, 112]], 0xe2b23c, { kontur: 0.5, ordnung: 5 });
  o.add(zu, zier);
  return { gruppe: g, setze(x, y, s = 1, offen = 1, an = true, rot = 0) {
    g.visible = an; if (!an) return;
    o.position.set(x, y, 0); o.scale.setScalar(s); o.rotation.z = rot;
    const k = klemme(offen); L.visible = R.visible = k > 0.08; zu.visible = zier.visible = k <= 0.08;
    L.scale.x = R.scale.x = Math.max(0.1, k);
  } };
}

/** Wolkenballen: weiche weiße Wolke mit grauem Bauch. setze(x, y, s, an). Ursprung = Mitte der Oberkante. vorn = true: nur die vordere Wulst (verdeckt Füße). */
export function wolkenBall(b, ebene = 61, { vorn = false, farbe = 0xffffff, schatten = 0xc4d4e8 } = {}) {
  const g = gruppe(b, ebene), o = new THREE.Object3D(); g.add(o);
  const teile = vorn ? [[-250, -110, 170, 80], [-60, -130, 200, 90], [170, -120, 190, 84], [340, -100, 130, 66], [-390, -96, 120, 60]]
    : [[-330, -90, 210, 120], [-90, -70, 250, 150], [200, -80, 240, 140], [430, -110, 170, 100], [-520, -120, 150, 90], [40, -190, 420, 130]];
  teile.forEach(([x, y, rx, ry], i) => { o.add(form(b.stil, ellipse(x, y - ry * 0.25, rx, ry * 0.9, 0, 26), schatten, { kontur: 1, ordnung: i * 2 })); o.add(form(b.stil, ellipse(x, y + ry * 0.12, rx * 0.96, ry * 0.78, 0, 26), farbe, { kontur: 0, ordnung: i * 2 + 1 })); });
  return { gruppe: g, setze(x, y, s = 1, an = true, t = 0) { g.visible = an; o.position.set(x, y + 6 * Math.sin(t * 1.3), 0); o.scale.setScalar(s); } };
}

/** Sandhügel vorn (Treibsand): verdeckt alles, was darin versinkt. setze(x, y, s, an, t). Ursprung = Mitte der Oberkante. */
export function sandGrube(b, ebene = 66, farbe = 0xe8c88a) {
  const g = gruppe(b, ebene), o = new THREE.Object3D(); g.add(o);
  const ob = []; for (let i = 0; i <= 20; i++) { const x = -560 + i * 56; ob.push([x, 14 * Math.sin(i * 1.1) - 0.00016 * x * x * 1.2]); }
  o.add(form(b.stil, [[-620, -700], ...ob, [620, -700]], farbe, { kontur: 1.2, ordnung: 0 }));
  const ringe = [0, 1, 2].map((i) => { const m = form(b.stil, strich(ellipse(0, -30, 150, 30, 0, 28).concat([[150, -30]]), 7, 3), 0xb08848, { kontur: 0, ordnung: 1 + i }); o.add(m); return m; });
  for (let i = 0; i < 9; i++) o.add(form(b.stil, strich([[-500 + i * 120, -120 - (i % 3) * 90], [-440 + i * 120, -112 - (i % 3) * 90], [-390 + i * 120, -124 - (i % 3) * 90]], 5, 2), 0xc8a064, { kontur: 0, ordnung: 5 }));
  return { gruppe: g, setze(x, y, s = 1, an = true, t = 0, wirbel = 0) { g.visible = an; o.position.set(x, y, 0); o.scale.setScalar(s); ringe.forEach((m, i) => { const q = ((t * 0.9 + i / 3) % 1); m.visible = wirbel > 0.02; m.scale.set(0.5 + 2.2 * q, 0.5 + 1.6 * q, 1); m.position.y = -20 - 30 * q; }); } };
}

/** Papierblatt (weiß, Kante ausgefranst nach dem Abreißen). setze(x, y, s, an, rot, ab 0|1). Ursprung = Mitte. */
export function papierBlatt(b, ebene = 65) {
  const g = gruppe(b, ebene), o = new THREE.Object3D(); g.add(o);
  const ganz = form(b.stil, [[-150, -105], [150, -105], [150, 105], [-150, 105]], 0xf4f0e0, { kontur: 1, ordnung: 0 });
  const riss = form(b.stil, [[150, -105], [-150, -105], [-150, 20], [-124, 34], [-104, 16], [-84, 44], [-60, 30], [-44, 62], [-20, 105], [150, 105]], 0xf4f0e0, { kontur: 1, ordnung: 0 });
  o.add(ganz, riss); for (let i = 0; i < 3; i++) o.add(form(b.stil, strich([[-110, 50 - i * 46], [20 + i * 26, 56 - i * 46]], 5, 2), 0x8a8478, { kontur: 0, ordnung: 1 }));
  return { gruppe: g, setze(x, y, s = 1, an = true, rot = 0, ab = 0) { g.visible = an; o.position.set(x, y, 0); o.scale.setScalar(s); o.rotation.z = rot; ganz.visible = !ab; riss.visible = !!ab; } };
}

/** Aufstieg auf der Wassersäule (Knock-up-Stream), eigenes Bild weit außerhalb der Bühne. Das Schiff steht in der Mitte (0, 0), die Welt rauscht nach unten:
 *  Meer bleibt zurück, Säule mit Gischt, dunkle Wolken ziehen vorbei, bei tDurch stößt das Schiff durch die Wolkendecke, danach heller Himmel.
 *  zeichne(t, t0, tDurch, an). kopf = [x, y] (lokal): oberes Ende der Säule (Heck des Schiffs). */
export function aufstiegBild(b, [ox, oy] = [6000, 3000], ebene = 30, { kopf = [-60, -330] } = {}) {
  const g = gruppe(b, ebene); g.position.set(ox, oy, 0);
  const add = (pts, farbe, o = {}) => { const m = form(b.stil, pts, farbe, { kontur: o.k ?? 0, ordnung: o.o ?? 0, alpha: o.a ?? 1 }); (o.in ?? g).add(m); return m; };
  const dunkel = add(RE(-1700, -3600, 1700, 3600), 0x5a6c90, { o: 0 }), dunkel2 = add(RE(-1700, 200, 1700, 3600), 0x6c80a4, { o: 0.5 });
  const hell = add(RE(-1700, -3600, 1700, 3600), 0x86c4f2, { o: 1 }), hell2 = add(RE(-1700, 300, 1700, 3600), 0x6ab0ea, { o: 1.5 });
  const sonne = add(ellipse(620, 1100, 150, 150, 0, 30), 0xfffbe6, { o: 2 }), schein = add(ellipse(620, 1100, 300, 300, 0, 30), 0xfffbe6, { o: 1.8, a: 0.22 });
  const see = new THREE.Object3D(); g.add(see);
  add(RE(-1700, -2600, 1700, 0), 0x2e4a6e, { o: 3, in: see }); add(RE(-1700, -30, 1700, 0), 0x9cc0d8, { o: 3.2, in: see });
  for (let i = 0; i < 12; i++) add(strich([[-1500 + i * 260, -90 - (i % 4) * 110], [-1400 + i * 260, -70 - (i % 4) * 110], [-1300 + i * 260, -92 - (i % 4) * 110]], 9, 3), 0x5f86a8, { o: 3.4, in: see });
  add(ellipse(kopf[0], -40, 520, 120, 0, 30), 0xe9f2f8, { o: 3.6, k: 1, in: see });                                           // Gischtring am Fuß der Säule
  const sl = new THREE.Object3D(); g.add(sl); sl.position.set(kopf[0], kopf[1], 0);
  add([[-330, -4200], [330, -4200], [250, 0], [-250, 0]], 0x4f86ac, { o: 4, k: 1.2, in: sl });
  add([[-190, -4200], [190, -4200], [130, 0], [-130, 0]], 0x8fc0dc, { o: 5, in: sl });
  const str = []; for (let i = 0; i < 12; i++) str.push(add(RE(-7, -150, 7, 150), 0xf2f8fc, { o: 6, a: 0.9, in: sl }));
  const gischt = []; for (let i = 0; i < 9; i++) gischt.push(add(ellipse(0, 0, 120, 84, 0, 18), i % 2 ? 0xffffff : 0xe2eef6, { o: 7 + i * 0.1, k: 0.9, in: sl }));
  const mk = (farbe, sch, o) => { const k = new THREE.Object3D(); g.add(k); for (const [x, y, rx, ry] of [[-190, 0, 200, 96], [40, 30, 250, 124], [260, -6, 190, 90], [60, -50, 330, 80]]) { add(ellipse(x, y - 22, rx, ry, 0, 22), sch, { o, k: 1, in: k }); add(ellipse(x, y + 12, rx * 0.96, ry * 0.8, 0, 22), farbe, { o: o + 0.1, in: k }); } return k; };
  const grau = [0, 1, 2, 3, 4, 5].map((i) => mk(0x8a94ac, 0x6a7690, 2.2 + i * 0.01)), weiss = [0, 1, 2, 3].map((i) => mk(0xffffff, 0xc8dcf0, 2.4 + i * 0.01));
  const deck = new THREE.Object3D(); g.add(deck);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const x = -1600 + i * 400 + (j % 2) * 200, y = j * 210; add(ellipse(x, y - 30, 300, 170, 0, 24), j === 0 ? 0x8a98b4 : 0xc4d4e8, { o: 9 + j, k: 1, in: deck }); add(ellipse(x, y + 20, 286, 140, 0, 24), j === 0 ? 0xb8c4d8 : 0xf4f8fc, { o: 9.1 + j, in: deck }); }
  return { gruppe: g, mitte: [ox, oy], zeichne(t, t0, tDurch, an = true) {
    g.visible = an; if (!an) return;
    const oben = t > tDurch;
    dunkel.visible = dunkel2.visible = !oben; hell.visible = hell2.visible = sonne.visible = schein.visible = oben;
    see.visible = t < t0 + 1.4; see.position.set(0, -700 - 2300 * easeEinL(anteil(t, t0 - 0.3, t0 + 1.4)), 0);
    str.forEach((m, i) => { m.position.set(-200 + ((i * 97) % 400), -(((t * 3000 + i * 371) % 3600)) - 100, 0); });
    gischt.forEach((m, i) => { const a = i / 9 * T; m.position.set(Math.cos(a) * 250 + 14 * Math.sin(t * 9 + i), -30 + Math.sin(a) * 50 + 22 * Math.sin(t * 12 + i * 1.7), 0); m.scale.setScalar(0.8 + 0.25 * Math.sin(t * 7 + i * 2)); });
    grau.forEach((k, i) => { k.visible = !oben; k.position.set(-1100 + ((i * 613) % 2200), 2700 - ((t * 1900 + i * 930) % 5600), 0); k.scale.setScalar(1.2 + (i % 3) * 0.35); });
    weiss.forEach((k, i) => { k.visible = oben; k.position.set(-1000 + ((i * 777) % 2000) + (i % 2 ? 300 : -300), 1500 - ((t * 420 + i * 1500) % 5200), 0); k.scale.setScalar(1 + (i % 2) * 0.5); });
    const du = anteil(t, tDurch - 0.5, tDurch + 0.45);
    deck.visible = du > 0 && du < 1; deck.position.set(0, mische(2700, -3300, du), 0);
  } };
}
const easeEinL = (u) => u * (0.4 + 0.6 * u);

/** Endfix: Blut an einer Faust (Knöchel rot, zwei Rinnsale zum Handgelenk). setze(fig, 'L' | 'R', an): sitzt fest auf der Hand (Lage und Drehung aus dem Handknochen). */
export function faustBlut(b, ebene = 63) {
  const g = gruppe(b, ebene), hs = {};
  for (const X of ['L', 'R']) {
    const o = new THREE.Object3D(), s = X === 'L' ? 1 : -1; g.add(o); hs[X] = o;
    o.add(form(b.stil, [[-29, -34], [-24, -26], [-15, -31], [-9, -20], [-1, -29], [8, -24], [15, -33], [22, -27], [29, -36], [31, -48], [24, -58], [9, -62], [-8, -61], [-24, -57], [-32, -46]].map(([x, y]) => [x * s, y]), 0xb21c1c, { kontur: 0.3, ordnung: 0 }));
    o.add(form(b.stil, strich([[-17 * s, -30], [-19 * s, -8]], 6, 2), 0xb21c1c, { kontur: 0, ordnung: 1 }), form(b.stil, strich([[10 * s, -26], [12 * s, 8]], 5, 2), 0xb21c1c, { kontur: 0, ordnung: 1 }), form(b.stil, strich([[22 * s, -30], [23 * s, -17]], 5, 2), 0xb21c1c, { kontur: 0, ordnung: 1 }));
    o.add(form(b.stil, strich([[-24 * s, -50], [-10 * s, -56], [8 * s, -57], [22 * s, -52]], 5, 3), 0x86141a, { kontur: 0, ordnung: 2 }));
    for (const [x, y, r] of [[-3, -8, 4], [26, -6, 3], [-27, -14, 3]]) o.add(form(b.stil, ellipse(x * s, y, r, r, 0, 8), 0xb21c1c, { kontur: 0, ordnung: 1 }));
    o.visible = false;
  }
  return { gruppe: g, setze(fig, X, an = true) {
    const o = hs[X]; o.visible = !!an && fig.wurzel.visible; if (!o.visible) return;
    const W = fig.punkte()['hand_' + X], f = fig.wurzel.scale.y, w = fig.wurzel, c = Math.cos(w.rotation.z), n = Math.sin(w.rotation.z), x = W.p[0] * w.scale.x, y = W.p[1] * w.scale.y;
    o.position.set(w.position.x + x * c - y * n, w.position.y + x * n + y * c, 0); o.rotation.z = W.a + w.rotation.z; o.scale.setScalar(f);
  } };
}

/** Endfix: schlichte Bodenfläche (ohne Kontur) unter/neben einem Ort, damit in weiten Einstellungen keine Weltkante zu sehen ist. */
export function bodenFlick(b, ebene, rechtecke, farbe) {
  const g = gruppe(b, ebene);
  rechtecke.forEach(([x0, y0, x1, y1], i) => g.add(form(b.stil, RE(x0, y0, x1, y1), farbe, { kontur: 0, ordnung: i })));
  return g;
}

export { T, mische, ease };
