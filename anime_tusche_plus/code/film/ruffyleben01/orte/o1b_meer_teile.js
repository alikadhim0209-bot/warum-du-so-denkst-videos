// o1b_meer_teile.js – Zusätze zu meer.js (ruffyleben01, Agent o1b): Hafenstadt am Horizont (Goa), Strudel, Wassersäule, Rauch-Insel (vor der Justizinsel), Fontäne, Ruderboot,
// Glitzern; dazu die zwei eigenen Ansichten Unterwasser (zeit 'unter') und von oben (sicht 'oben'). Alles nur aus t gerechnet.
import { Ort, himmel, wellen, berge, rauch, treiben, dunkler, heller, mische, zufall } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';
import { giebelhaus, segelboot, mod, sm } from './o1_teile.js';

// ============================================================================================================ Extras auf dem Meer
export function meerExtras(ort, { opt, zeit, C, HY, rz, X0, X1, hell }) {
  const anker = {}, mehr = {};
  // ---------------- Glitzern auf dem fernen Wasser (Funken blinken)
  if (zeit !== 'sturm' && zeit !== 'rauch') {
    const sg = ort.schicht(11, 0.3), n = 16, gl = [];
    for (let i = 0; i < n; i++) { const m = sg.maler({ kontur: 0, ohneTon: true }); const g = 10 + rz() * 8; m.flach([[0, g], [g * 0.26, g * 0.26], [g, 0], [g * 0.26, -g * 0.26], [0, -g], [-g * 0.26, -g * 0.26], [-g, 0], [-g * 0.26, g * 0.26]], zeit === 'nacht' ? 0xcfdcf6 : 0xffffff, { alpha: 0.9 }); gl.push([m, X0 + rz() * (X1 - X0), HY - 40 - rz() * 230, rz() * 6.28]); }
    ort.jeBild((t) => { for (const [m, x, y, ph] of gl) { const p = Math.max(0, Math.sin(t * 2.2 + ph)); m.mesh.position.set(x, y, 0); m.mesh.scale.setScalar(p * p); } });
  }
  // ---------------- Hafenstadt am Horizont (Goa)
  if (opt.stadt) {
    const s = ort.schicht(11.5, 0.28), m = s.maler({ kontur: 2.2, dunst: [C.du, 0.32] });
    const X = opt.stadt_x ?? 140;
    m.teil([[X - 40, HY - 6], [X + 840, HY - 6], [X + 840, HY + 30], [X + 700, HY + 34], [X - 40, HY + 30]], mische(0xb8b0a0, C.du, 0.2), { kontur: 2.4, schatten: 3, schraffur: false });   // Kaimauer
    const HZ = [[0, 84, 70, 0xe8dcc0, 0xb4553f], [90, 66, 54, 0xf0e6d0, 0x9a4a3a], [170, 96, 84, 0xe0d4b4, 0xc06a44], [270, 70, 62, 0xeee0c4, 0x8a4a3a], [350, 100, 92, 0xe6dabc, 0xb4553f], [460, 74, 60, 0xf2e8d0, 0xa64e3c], [550, 90, 78, 0xe4d8b8, 0xc06a44], [650, 70, 58, 0xeee0c4, 0x9a4a3a], [730, 84, 66, 0xe8dcc0, 0xb4553f]];
    for (const [dx, bb, hh, wand, dach] of HZ) giebelhaus(m, X + dx + 40, HY + 14 - 2, bb * 0.9, hh * 0.9, { wand, dach, holz: 0x6a4628, kontur: 2, tuer: (dx % 3) - 1 || null, fenster: [-0.5, 0.5], dachH: hh * 0.6, kamin: dx % 2 === 0, licht: 0xffe6a0 });
    m.teil([[X + 400, HY + 100], [X + 436, HY + 100], [X + 432, HY + 230], [X + 404, HY + 230]], 0xe6dabc, { kontur: 2.2, schatten: 3, schraffur: false });   // Turm hinter den Häusern
    m.teil([[X + 396, HY + 230], [X + 440, HY + 230], [X + 418, HY + 290]], 0x9a4a3a, { kontur: 2.2 });
    m.teil(ellipse(X + 250, HY + 150, 46, 40, 0, 20), 0x5f8a7a, { kontur: 2.2 });                        // Kuppel
    for (const bx of [X + 20, X + 360, X + 640]) { m.linie([[bx, HY + 6], [bx, HY + 120]], 3, 0x3a2e28); m.teil([[bx + 2, HY + 112], [bx + 40, HY + 100], [bx + 2, HY + 60]], 0xf2ece0, { kontur: 1.8 }); }   // Masten im Hafen
    m.linie([[X + 418, HY + 290], [X + 418, HY + 330]], 2.5, 0x3a2e28); m.teil([[X + 418, HY + 330], [X + 470, HY + 320], [X + 418, HY + 304]], 0xc8322c, { kontur: 1.6 });                // Flagge am Turm
    for (const cx of [X + 130, X + 560]) rauch(ort, s, cx, HY + 180, { groesse: 0.28, hoehe: 110, drift: 30, dauer: 6, n: 4, kontur: 1.6, dunst: [C.du, 0.3] });
    const bt = segelboot(s, { groesse: 0.8, dunst: [C.du, 0.3], rumpf: 0x6a5a4a });
    ort.jeBild((t) => { bt.position.set(X + 300 + ((t * 6) % 700), HY - 14 + Math.sin(t * 1.2) * 2.2, 0); bt.rotation.z = Math.sin(t * 1.2) * 0.04; });
    anker.stadt = [X + 400, HY];
  }
  // ---------------- Wassersäule (sturm): Haupt-Säule steigt vom Horizont in die Wolken
  if (opt.saeule) {
    const s = ort.schicht(12, 0.3), SX = opt.saeule_x ?? 720, br = (y) => 60 + (y - HY) * 0.13;
    const m = s.maler({ kontur: 3, dunst: [C.du, 0.18] });
    m.wiege((x, y) => [16 + (y - HY) * 0.012, 0, y * 0.012, 1.9]);
    const L = [], Rr = [];
    for (let i = 0; i <= 26; i++) { const y = HY - 10 + i * 55; L.push([SX - br(y) + 26 * Math.sin(i * 0.35), y]); Rr.push([SX + br(y) + 26 * Math.sin(i * 0.35), y]); }
    m.teil([...L, ...Rr.reverse()], mische(C.see[1], 0xaec4c8, 0.55), { kontur: 3, schatten: 18, schraffur: false });
    const m2 = s.maler({ kontur: 0, dunst: [C.du, 0.18] }); m2.wiege((x, y) => [16 + (y - HY) * 0.012, 0, y * 0.012, 1.9]);
    for (let i = 0; i < 24; i++) { const y = HY + i * 58; m2.linie([[SX - br(y) * 0.8 + 26 * Math.sin(i * 0.35), y + 20], [SX + 26 * Math.sin(i * 0.35), y + 4], [SX + br(y) * 0.8 + 26 * Math.sin(i * 0.35), y + 24]], 4, i % 2 ? 0xe8f0f0 : mische(C.see[0], 0x5a7080, 0.5)); }
    const mb = s.maler({ kontur: 0 }); const bd = [];
    for (let i = 0; i < 6; i++) { const k = s.knoten(); const mm = s.maler({ kontur: 0, eltern: k, dunst: [C.du, 0.1] }); mm.linie([[-70, 0], [0, -14], [70, 0]], 6, 0xffffff); bd.push(k); }
    ort.jeBild((t) => { bd.forEach((k, i) => { const u = mod(t * 0.17 + i / 6, 1), y = HY + u * 1350; k.position.set(SX + 26 * Math.sin((y - HY) / 55 * 0.35), y, 0); k.scale.set(br(y) / 70 * 0.95, 1, 1); }); });
    m.flach(ellipse(SX, HY - 6, 230, 34, 0, 28), 0xeaf2f2, { alpha: 0.85 });                                // Gischtring am Fuß
    m.flach(ellipse(SX, HY - 4, 160, 22, 0, 24), 0xffffff, { alpha: 0.9 });
    anker.saeule = [SX, HY];
  }
  // ---------------- Rauch-Insel vor der Justizinsel (schwarze Säulen, Asche)
  if (zeit === 'rauch') {
    const s = ort.schicht(11.5, 0.3), m = s.maler({ kontur: 3, dunst: [C.du, 0.4] });
    berge(m, 120, 960, HY, 120, 0x3e3a3c, { seed: 11, n: 4, tief: 4, kontur: 3 });
    m.teil([[470, HY + 60], [520, HY + 60], [514, HY + 250], [476, HY + 250]], 0x2e2a2c, { kontur: 3 }); m.teil([[460, HY + 250], [530, HY + 250], [495, HY + 320]], 0x2e2a2c, { kontur: 3 });   // Turm
    for (const [x, g] of [[300, 1.6], [560, 2.1], [820, 1.5]]) rauch(ort, s, x, HY + 70, { groesse: g, hoehe: 900, drift: 140, dauer: 9, n: 7, farbe: 0x4a4648, dunst: [C.du, 0.15] });
    for (const x of [330, 600]) { const f = s.maler({ kontur: 0 }); f.flach([[x - 16, HY + 40], [x + 16, HY + 40], [x + 4, HY + 90], [x - 4, HY + 110]], 0xe8721c); f.flach([[x - 8, HY + 40], [x + 8, HY + 40], [x, HY + 70]], 0xf6c23a); ort.jeBild((t) => { f.mesh.scale.y = 1 + 0.2 * Math.sin(t * 11 + x); }); }
    treiben(ort, ort.schicht(86, 1.1), { n: 18, bereich: [ort.x0, 100, ort.x1, 1800], farben: [0x4a4646, 0x6a6464, 0x8a8280], groesse: 12, v: 60, fall: 40, seed: 5 });
  }
  // ---------------- Strudel: dunkle Mitte, drehende Spiralarme, Trümmer
  if (opt.strudel) {
    const s = ort.schicht(45, 0.9), out = s.knoten(), inn = s.knoten(out), SX = 540, SY = 470;
    out.position.set(SX, SY, 0); out.scale.set(1, 0.3, 1);
    const hole = s.maler({ kontur: 3, eltern: out });
    hole.teil(ellipse(0, 0, 520, 520, 0, 40), C.see[2], { kontur: 3 }); hole.teil(ellipse(0, 0, 380, 380, 0, 36), dunkler(C.see[2], 0.25), { kontur: 0 }); hole.teil(ellipse(0, 0, 250, 250, 0, 32), dunkler(C.see[3], 0.45), { kontur: 0 }); hole.teil(ellipse(0, 0, 120, 120, 0, 28), 0x0f1c2e, { kontur: 0 });
    const am = s.maler({ kontur: 0, eltern: inn });
    for (let a = 0; a < 4; a++) {
      const pl = []; for (let i = 0; i <= 40; i++) { const r = 70 + i * 11.5, th = a * Math.PI / 2 + i * 0.145; pl.push([Math.cos(th) * r, Math.sin(th) * r]); }
      am.linie(pl, [24, 7], 0xffffff); am.linie(pl.map(([x, y]) => [x * 0.96, y * 0.96]), [10, 3], mische(C.see[0], 0x2a4a6a, 0.5));
    }
    const tr = []; for (let i = 0; i < 6; i++) { const k = s.knoten(out); const mm = s.maler({ kontur: 2.5, eltern: k }); mm.rechteck(-50 + (i % 2) * 20, -9, 100 - (i % 2) * 40, 18, i % 2 ? 0x8a5f40 : 0x6a4a34, { kontur: 2.5 }); tr.push([k, 150 + i * 62, i * 1.7, 1.1 - i * 0.1]); }
    ort.jeBild((t) => { inn.rotation.z = -t * 0.75; tr.forEach(([k, r, ph, v]) => { const a = ph - t * v * (400 / r); k.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); k.rotation.z = a * 1.3; }); });
    anker.strudel = [SX, SY];
  }
  // ---------------- Fontäne (Aufschlag) bei Filmzeit opt.fontaene
  if (typeof opt.fontaene === 'number') {
    const s = ort.schicht(84, 1.1), fx = opt.fontaene_x ?? 540, t0 = opt.fontaene, kn = s.knoten(); kn.position.set(fx, 320, 0);
    const mf = s.maler({ kontur: 3, eltern: kn }); mf.teil([[-70, 0], [70, 0], [48, 0.5], [30, 0.9], [8, 1.0], [-8, 1.0], [-30, 0.9], [-48, 0.5]].map(([x, y]) => [x * 1, y * 900]), 0xf2fbfd, { kontur: 3, schatten: 10, schraffur: false, glatt: 1 });
    const ring = s.maler({ kontur: 0, eltern: kn }); ring.linie([[-150, 0], [-60, -14], [60, -14], [150, 0]], 8, 0xffffff);
    const dr = []; for (let i = 0; i < 12; i++) { const k = s.knoten(kn); const mm = s.maler({ kontur: 2, eltern: k }); mm.kreis(0, 0, 10, 0xeaf6fa, { n: 10 }); dr.push([k, (i - 5.5) * 38, 0.6 + (i % 4) * 0.1]); }
    ort.jeBild((t) => {
      const u = t - t0, an = u > 0 && u < 2.6; kn.visible = an; if (!an) return;
      const h = Math.sin(Math.PI * Math.min(1, u / 1.4)) ** 0.7; mf.mesh.scale.set(1 - 0.5 * Math.min(1, u / 2) , Math.max(0.001, h) * (u < 1.4 ? 1 : 1 - (u - 1.4) / 1.4), 1);
      ring.mesh.scale.set(1 + u * 1.1, 1, 1); ring.mesh.position.y = 0;
      dr.forEach(([k, vx, g]) => { const q = u * 1.1; k.position.set(vx * q * 1.3, Math.max(0, 900 * g * q - 900 * 0.9 * q * q * 0.9), 0); k.visible = q < 1.2; });
    });
    anker.fontaene = [fx, 330];
  }
  // ---------------- Ruderboot (opt.boot): Rumpf in zwei Ebenen (Innenwand hinter, Außenwand vor den Figuren), Ruder schlagen, wippt auf den Wellen
  if (opt.boot) {
    const bx = opt.boot_x ?? 540, by = 352, hi = ort.schicht(56, 1.0), vo = ort.schicht(70, 1.0);
    const kh = hi.knoten(), kv = vo.knoten();
    const mi = hi.maler({ kontur: 3.5, eltern: kh }), mo = vo.maler({ kontur: 4, eltern: kv });
    mi.teil([[-282, 62], [-150, 40], [0, 34], [150, 40], [282, 62], [250, 20], [-250, 20]], 0x6a4a30, { kontur: 3.5 });                       // Innenwand hinten
    for (let x = -240; x < 250; x += 52) mi.linie([[x, 24], [x + 6, 50]], 2.5, 0x4a3220);
    mo.teil([[-300, 70], [-150, 36], [0, 28], [150, 36], [300, 70], [230, -62], [-230, -62]], 0x9a6a3a, { kontur: 4, schatten: 7, schraffur: false });   // Außenwand
    for (const y of [-6, -32]) mo.linie([[-260 + Math.abs(y) * 0.6, y + 24 - (Math.abs(y) < 10 ? 0 : 6)], [260 - Math.abs(y) * 0.6, y + 24 - (Math.abs(y) < 10 ? 0 : 6)]], 3, dunkler(0x9a6a3a, 0.4));
    mo.teil([[-300, 70], [-150, 36], [0, 28], [150, 36], [300, 70], [292, 56], [150, 24], [0, 16], [-150, 24], [-292, 56]], 0xc8975c, { kontur: 3 });    // Reling-Leiste
    mo.kreis(-285, 50, 8, 0x3a3432, { kontur: 0, n: 8 }); mo.kreis(285, 50, 8, 0x3a3432, { kontur: 0, n: 8 });
    const ru = [-1, 1].map((sd) => { const k = vo.knoten(kv); k.position.set(sd * 95, 52, 0); const mm = vo.maler({ kontur: 3, eltern: k }); mm.linie([[0, 0], [sd * 150, -90], [sd * 330, -160]], 9, 0x8a5f38); mm.teil(ellipse(sd * 355, -170, 40, 15, sd * 0.4, 14), 0x7a5230, { kontur: 3 }); mm.linie([[0, 0], [-sd * 40, 16]], 8, 0x8a5f38); mm.kreis(0, 0, 9, 0x3a3432, { kontur: 0, n: 8 }); return k; });
    const Y = (t) => Math.sin(t * 1.3) * 7, ROT = (t) => Math.sin(t * 1.1 + 0.5) * 0.035;
    ort.jeBild((t) => { for (const k of [kh, kv]) { k.position.set(bx, by + Y(t), 0); k.rotation.z = ROT(t); } ru.forEach((k, i) => { k.rotation.z = Math.sin(t * 2.0 + i * 0.4) * 0.28; }); });
    mehr.bootY = Y; mehr.bootRot = ROT; anker.boot_sitz = [bx, 400]; anker.boot_ruder = [bx, 400];
  }
  return { anker, mehr };
}

// ============================================================================================================ Unterwasser (zeit 'unter')
// opt.teil: 'steg' (Pfähle + Steg-Unterseite, B03) | 'schiff' (Rumpf + Bugwelle-Blasen, P02) | leer.   opt.uboot: [t0, t1] gelber Rumpf schiebt sich ins Bild (O05).
// Anker: oberflaeche [540,1560], sinken_start [540,1500], sinken_ende [540,700], tiefe [540,400], steg_kante [720,1560]
export function baueUnter(b, opt = {}) {
  const ort = new Ort(b, { breite: 2000, hoehe: 2600, boden: 330 }), X0 = ort.x0 - 250, X1 = ort.x1 + 250, rz = zufall(77), SY = 1560, nacht = opt.nacht === true;
  const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0 });
  himmel(m0, X0 - 200, X1 + 200, -200, 2100, nacht ? [0x050f24, 0x08183a, 0x0c2450, 0x143868, 0x1f5486, 0x3a7ca8] : [0x0c2448, 0x113560, 0x1a4c7c, 0x2a6c9c, 0x4a9cc0, 0x7ccadc]);
  // Lichtbalken (schwanken)
  const sl = ort.schicht(6, 0.18), bal = [];
  for (let i = 0; i < 6; i++) { const k = sl.knoten(); k.position.set(X0 + 200 + i * 380 + rz() * 80, SY, 0); const m = sl.maler({ kontur: 0, ohneTon: true, eltern: k }); const w0 = 70 + rz() * 60; m.flach([[-w0 / 2, 0], [w0 / 2, 0], [w0 * 1.7, -1900], [-w0 * 0.2, -1900]], 0xe8fbff, { alpha: 0.09 }); m.flach([[-w0 / 5, 0], [w0 / 5, 0], [w0 * 0.9, -1500], [w0 * 0.1, -1500]], 0xffffff, { alpha: 0.07 }); bal.push([k, rz() * 6.28, 0.35 + rz() * 0.3]); }
  ort.jeBild((t) => { for (const [k, ph, v] of bal) { k.rotation.z = Math.sin(t * v + ph) * 0.05; k.scale.x = 1 + 0.18 * Math.sin(t * v * 1.7 + ph); } });
  // Oberfläche von unten (heller Spiegel, wogende Unterkante)
  const s1 = ort.schicht(10, 0.3), m1 = s1.maler({ kontur: 2.5 });
  const kante = []; for (let x = X0; x <= X1; x += 40) kante.push([x, SY + 12 * Math.sin(x * 0.012) + 7 * Math.sin(x * 0.031)]);
  m1.wiege((x, y) => [14, 5, x * 0.02, 1.3]);
  m1.teil([...kante, [X1, 2500], [X0, 2500]], 0xcdf2f6, { kontur: 3, konturFarbe: 0xffffff });
  for (let i = 0; i < 44; i++) { const x = X0 + rz() * (X1 - X0), y = SY - 8 - rz() * 70, w = 50 + rz() * 120; m1.linie([[x, y], [x + w * 0.5, y + 4], [x + w, y]], 3.5, i % 3 ? 0xf4ffff : 0x8cd2e4); }
  m1.wiege(null);
  const m1b = s1.maler({ kontur: 0 }); m1b.wiege((x, y) => [10, 4, x * 0.03, 1.7]);
  for (let i = 0; i < 16; i++) { const x = X0 + rz() * (X1 - X0), y = SY - 90 - rz() * 120, w = 40 + rz() * 90; m1b.linie([[x, y], [x + w, y]], 3, 0x6ab8d4, { alpha: 0.5 }); }
  const anker = { oberflaeche: [540, SY], sinken_start: [540, 1500], sinken_ende: [540, 700], tiefe: [540, 400] };
  // Steg / Schiff von unten
  if (opt.teil === 'steg') {
    const s = ort.schicht(14, 0.5), m = s.maler({ kontur: 3.5, dunst: [0x2a6c9c, 0.18] });
    m.teil([[-120, SY + 14], [760, SY + 14], [760, SY + 150], [-120, SY + 150]], 0x5a3c22, { kontur: 3.5, schatten: 5, schraffur: false });             // Steg-Unterseite (dunkel)
    for (let x = -100; x < 760; x += 70) m.linie([[x, SY + 16], [x, SY + 148]], 3, 0x3a2614);
    for (const x of [-60, 300, 700]) { m.teil([[x - 34, SY + 20], [x + 34, SY + 20], [x + 30, 560], [x - 30, 560]], 0x3a2e28, { kontur: 3.5, schatten: 8, schraffur: false }); for (let i = 0; i < 9; i++) m.kreis(x - 18 + (i % 3) * 18, SY - 100 - i * 90, 6, 0x8a8e86, { kontur: 1.4, n: 8 }); }   // Pfähle mit Muscheln
    m.teil([[1180, SY + 12], [1620, SY + 12], [1520, SY - 90], [1280, SY - 90]], 0x2a2018, { kontur: 3.5 });                                              // Boot-Bauch am Poller
    anker.steg_kante = [720, SY];
  } else if (opt.teil === 'schiff') {
    const s = ort.schicht(14, 0.5), m = s.maler({ kontur: 4, dunst: [0x2a6c9c, 0.15] });
    m.teil([[-300, SY + 8], [1500, SY + 8], [1380, SY - 120], [1100, SY - 220], [700, SY - 250], [200, SY - 200], [-120, SY - 110]], 0x7a5230, { kontur: 4, schatten: 12, schraffur: false });
    for (let i = 0; i < 6; i++) m.linie([[-250 + i * 60, SY - 40 - i * 4], [1350 - i * 60, SY - 40 - i * 4]], 3, 0x4a3220);
    m.teil([[1500, SY + 8], [1620, SY + 8], [1540, SY - 90]], 0x9a6a3a, { kontur: 3.5 });
    anker.rumpf = [600, SY - 110];
  }
  // gelbes U-Boot (O05)
  if (Array.isArray(opt.uboot)) {
    const s = ort.schicht(16, 0.6), k = s.knoten(), m = s.maler({ kontur: 4, eltern: k });
    m.teil(ellipse(0, 0, 360, 80, 0, 34), 0xf0c828, { kontur: 4, schatten: 10, schraffur: false }); m.rechteck(-60, 70, 120, 70, 0xf0c828, { kontur: 4 }); m.rechteck(-14, 130, 8, 50, 0x6a6a72, { kontur: 3 });
    for (const x of [-190, -90, 10, 110, 210]) m.kreis(x, 6, 14, 0x8ccbe8, { kontur: 3 }); m.rechteck(300, 20, 24, 8, 0x6a6a72, { kontur: 0 });
    const pr = s.knoten(k); pr.position.set(-340, 0, 0); const mp = s.maler({ kontur: 3, eltern: pr }); mp.teil([[0, 0], [-80, 30], [-80, -30]], 0x6a6a72, { kontur: 3 });
    ort.jeBild((t) => { const [t0, t1] = opt.uboot, u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))); k.position.set(2200 - sm(u) * 1500, 330 + Math.sin(t * 1.3) * 6, 0); pr.rotation.z = t * 6; k.visible = t > t0 - 0.4; });
    anker.uboot = [700, 330];
  }
  // Fische (dunkle Schwärme ziehen) + Blasen (steigen)
  const s2 = ort.schicht(20, 0.55), fische = [];
  for (const [y0, n, sz, v, dir] of [[900, 10, 1, 60, 1], [1250, 8, 0.8, 45, -1], [520, 5, 1.7, 30, 1]]) {
    for (let i = 0; i < n; i++) { const k = s2.knoten(), m = s2.maler({ kontur: 2.2, dunst: [0x2a6c9c, 0.28], eltern: k }); m.teil(ellipse(0, 0, 26 * sz, 10 * sz, 0, 14), 0x153e66, { kontur: 2.2 }); m.teil([[-22 * sz, 0], [-42 * sz, 12 * sz], [-38 * sz, 0], [-42 * sz, -12 * sz]], 0x153e66, { kontur: 2 }); m.flach(ellipse(14 * sz, 2 * sz, 2.4 * sz, 2.4 * sz, 0, 8), 0xdff4ff); fische.push([k, y0 + (rz() - 0.5) * 120, rz() * 800, v * (0.85 + 0.3 * rz()), dir, rz() * 6.28, i]); }
  }
  ort.jeBild((t) => { for (const [k, y, ph, v, dir, w, i] of fische) { const lauf = ort.breite + 500; k.position.set(dir > 0 ? X0 - 200 + mod(ph + t * v, lauf) : X1 + 200 - mod(ph + t * v, lauf), y + Math.sin(t * 1.2 + w) * 22, 0); k.scale.x = dir; k.rotation.z = Math.cos(t * 1.2 + w) * 0.12 * dir; } });
  const s3 = ort.schicht(60, 1), bl = [];
  for (let i = 0; i < 30; i++) { const m = s3.maler({ kontur: 2, ohneTon: true }); const g = 7 + rz() * 14; m.kreis(0, 0, g, 0xdff4ff, { kontur: 2, konturFarbe: 0xffffff, n: 12 }); m.flach(ellipse(-g * 0.3, g * 0.3, g * 0.25, g * 0.25, 0, 6), 0xffffff); bl.push([m, X0 + 200 + rz() * (X1 - X0 - 400), rz() * 1900, 70 + rz() * 90, rz() * 6.28, g]); }
  ort.jeBild((t) => { for (const [m, x, ph, v, w] of bl) { const u = mod(ph + t * v, 1900); m.mesh.position.set(x + Math.sin(t * 1.5 + w) * 24, 40 + u, 0); m.mesh.scale.setScalar(0.6 + u / 1900 * 0.7); } });
  return ort.fertig(anker);
}

// ============================================================================================================ von oben (sicht 'oben')
// Wasser in Aufsicht: Wellenkämme (wandern), Schaum, Glitzer. opt.zeit: tag (Standard) | abend.   Anker: mitte [540,960], boot [540,960]
export function baueOben(b, opt = {}) {
  const ort = new Ort(b, { breite: 2400, hoehe: 3000, boden: 330, y0: -500 }), X0 = ort.x0, X1 = ort.x1, rz = zufall(88), ab = opt.zeit === 'abend';
  const c0 = ab ? 0xb8708a : 0x4a94c8, c1 = ab ? 0xd48a86 : 0x5aa6d4, c2 = ab ? 0x9a5a84 : 0x3c82b8, hellc = ab ? 0xffe0b0 : 0xffffff;
  const s0 = ort.schicht(0, 0.5), m0 = s0.maler({ kontur: 0 });
  m0.rechteck(X0 - 300, -600, X1 - X0 + 600, 3800, c0, { kontur: 0 });
  const blob = s0.maler({ kontur: 0 }); blob.wiege((x, y) => [20, 12, x * 0.01 + y * 0.012, 0.6]);
  for (let i = 0; i < 60; i++) blob.flach(ellipse(X0 + rz() * (X1 - X0), -400 + rz() * 3200, 90 + rz() * 160, 40 + rz() * 60, rz() * 3, 18), i % 2 ? c1 : c2, { alpha: 0.55 });
  const kamm = (ebene, par, n, w, farbe, schaum, ph) => {
    const s = ort.schicht(ebene, par), m = s.maler({ kontur: 0 }); m.wiege((x, y) => [26, 14, x * 0.006 + y * 0.004 + ph, 0.9]);
    for (let i = 0; i < n; i++) { const x = X0 + rz() * (X1 - X0), y = -400 + rz() * 3200, L = 160 + rz() * 280, pl = []; for (let j = 0; j <= 10; j++) pl.push([x + (j / 10) * L, y + Math.sin(j / 10 * Math.PI) * (36 + rz() * 12)]); m.linie(pl, [3, w, 3], farbe); if (schaum && i % 2 === 0) m.linie(pl.map(([px, py]) => [px, py + 6]), [1.5, 5, 1.5], hellc); }
  };
  kamm(10, 0.6, 60, 13, dunkler(c0, 0.22), false, 0); kamm(20, 0.8, 50, 17, heller(c1, 0.35), true, 2); kamm(30, 1, 40, 22, heller(c1, 0.5), true, 4);
  const sg = ort.schicht(40, 1), gl = [];
  for (let i = 0; i < 40; i++) { const m = sg.maler({ kontur: 0, ohneTon: true }); const g = 9 + rz() * 8; m.flach([[0, g], [g * 0.26, g * 0.26], [g, 0], [g * 0.26, -g * 0.26], [0, -g], [-g * 0.26, -g * 0.26], [-g, 0], [-g * 0.26, g * 0.26]], hellc, { alpha: 0.9 }); gl.push([m, X0 + rz() * (X1 - X0), -300 + rz() * 2800, rz() * 6.28]); }
  ort.jeBild((t) => { for (const [m, x, y, ph] of gl) { const p = Math.max(0, Math.sin(t * 2.4 + ph)); m.mesh.position.set(x, y, 0); m.mesh.scale.setScalar(p * p); } });
  return ort.fertig({ mitte: [540, 960], boot: [540, 960] });
}
