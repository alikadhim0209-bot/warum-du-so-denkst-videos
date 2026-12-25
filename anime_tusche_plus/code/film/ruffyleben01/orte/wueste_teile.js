// wueste_teile.js – neue Teile des Ortes wueste.js (Alabasta): 'sturm', 'stadt', 'gruft', 'oase'. (Teil 'duene' = alter Code in wueste.js.)
// Aufruf über wueste.js: baue(b, { teil: 'stadt' }) → hier baueTeil(b, opt). Alles mit bau_ort.js (gleiche Zeichenweise wie die anderen Orte).
// opt.teil 'sturm'  Dünenkamm von unten, dahinter eine riesige Sandsturmwand (rollt heran), Treibsand-Trichter; Anker: kamm, treibsand, wand, mitte
//           'stadt'  Rainbase von oben: weiße Dächer/Kuppeln mit Türkis, Gassen, Karawane, Geier; opt.regen = Filmzeit, ab der es zu regnen beginnt
//                    (Himmel dunkelt, Regenstriche, Pfützen). Anker: palast, gasse, dach, mitte
//           'gruft'  Gruft von der Seite: Steinhalle mit Säulen, Fackeln, Sarkophag, Loch in der Decke mit Lichtschacht, rieselnder Sand; opt.sandStart
//                    (Filmzeit) = ab dann rieselt es und der Haufen wächst. Anker: mitte, loch, haufen, sarkophag, fackel
//           'oase'   Oase am Fels am Abend: Palmen, Teich, Lagerfeuer (Flammen flackern, Funken), Sterne, Karawane ruht. Anker: feuer, fels, teich, mitte
import { Ort, himmel, wolkenZug, voegel, rauch, wellen, baum, berge, huegel, regen, sterne, fass, kiste, stein, klumpen, fahne, zufall, bueschel } from './bau_ort.js';
import { giebelHaus, uneben, leute, kontakt, fackel, wehen, flocken, wimpelKette, mod, mische, dunkler, heller, R, drehe, schiebe } from './o2_hilf.js';
import { ellipse } from '../flach2d/form2d.js';

const SAND = 0xe8c88a, SAND_S = 0xc8a064, SAND_D = 0xb08848, WEISS = 0xf8f2e0, TUERKIS = 0x40b8c0, STEIN = 0x8a8478;
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

/** Palme (Stamm gebogen, Wedel wiegen). */
function palme(m, x, y, h, sd, neig = 0.1) {
  const pts = []; for (let i = 0; i <= 8; i++) pts.push([x + Math.sin((i / 8) * 1.3) * h * neig * 3 * (i / 8), y + (h * i) / 8]);
  m.linie(pts, [h * 0.075, h * 0.04], 0x15121a); m.linie(pts, [h * 0.055, h * 0.028], 0x8a6a44);
  for (let i = 1; i < 8; i++) m.linie([[pts[i][0] - h * 0.03, pts[i][1]], [pts[i][0] + h * 0.03, pts[i][1]]], 2, 0x5a4030);
  const [tx, ty] = pts[8], alt = m.wFn;
  m.wiege((px, py) => { const k = Math.max(0, (py - (ty - h * 0.1)) / (h * 0.5)); return k > 0 ? [h * 0.05 * k, h * 0.02 * k, px * 0.01 + sd, 1.8] : null; });
  for (let i = 0; i < 8; i++) { const a = -0.4 + (i / 7) * 3.9 + 0.2; const L = h * (0.5 + 0.1 * (i % 2)); m.teil([[tx, ty], [tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.5 + h * 0.1], [tx + Math.cos(a) * L, ty + Math.sin(a) * L - h * 0.1 * (Math.cos(a) > 0 ? 1 : 1)], [tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.5 - h * 0.02]], i % 2 ? 0x4f8a4a : 0x5fa85a, { kontur: 3, glatt: 1, schatten: 2, schraffur: false }); }
  m.kreis(tx, ty - 4, h * 0.06, 0x6a4a2a, { kontur: 2.6, n: 10 });
  m.wiege(alt);
}

export function baueTeil(b, opt = {}) {
  const teil = opt.teil, rz = zufall(131);
  const ort = new Ort(b, { breite: 3300, hoehe: 2800, boden: 400, ton: teil === 'oase' ? [0xe8603c, 0.12] : [0xf8e0a0, 0.04] });
  const X0 = ort.x0 - 250, X1 = ort.x1 + 250, A = { mitte: [540, 400] };
  const DU = teil === 'oase' ? 0xe8a070 : 0xf8e8c0;

  // ============================================================================================ STURM
  if (teil === 'sturm') {
    const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0, ohneTon: true });
    himmel(m0, X0 - 300, X1 + 300, 700, 3000, [0xf8e8c0, 0xf0dcb0, 0xd8d8c0, 0xb4d0e0, 0x8cc0e8, 0x74b0e4]);
    m0.flach(ellipse(300, 1500, 170, 170, 0, 40), 0xfffbe6, { alpha: 0.2 }); m0.flach(ellipse(300, 1500, 90, 90, 0, 40), 0xfffcea);
    wolkenZug(ort, ort.schicht(3, 0.12), [{ x: 0, y: 1900, b: 500, h: 110, v: 28, seed: 2 }, { x: 1200, y: 1600, b: 540, h: 120, v: 34, seed: 5 }, { x: 2200, y: 2000, b: 440, h: 100, v: 30, seed: 7 }], { farbe: 0xf8ecd0, schattenFarbe: 0xd8b888, kontur: 2.5 });
    voegel(ort, ort.schicht(6, 0.2), { n: 5, y0: 1100, y1: 1600, groesse: 30, v: 80, kontur: 2, seed: 3, farbe: 0x3a2a2a });
    // ferne Dünen
    const sf = ort.schicht(8, 0.2), mf = sf.maler({ kontur: 2.5, dunst: [DU, 0.5] });
    huegel(mf, uneben(760, 80, 3, 0.8), X0, X1, 400, mische(SAND, 0xf8e8c0, 0.4), { kontur: 2.5 });
    // Sandsturmwand: große, wallende Sandwolke mit Walzenkante (wandert langsam nach links→rechts, wächst)
    const sw = ort.schicht(11, 0.3), kW = sw.knoten(); kW.position.set(0, 0, 0);
    const mw = sw.maler({ kontur: 3.5, eltern: kW, dunst: [DU, 0.1] });
    const WX = 1500, rollen = [];
    const top = (x) => 1250 + 150 * Math.sin(x * 0.004) + 90 * Math.sin(x * 0.011 + 1);
    const wp = [[X0 - 200, 700]]; for (let x = X0 - 200; x <= X1 + 200; x += 60) wp.push([x, top(x)]); wp.push([X1 + 200, 700]);
    mw.teil(wp, 0xc89458, { kontur: 3.5, schatten: 0 });
    mw.flach(R(X0 - 200, 700, X1 + 200, 1000), 0xb08040, { alpha: 0.5 });
    for (let x = X0; x < X1; x += 210) { const y = top(x) - 10 + 40 * Math.sin(x * 0.07), r = 90 + 50 * Math.abs(Math.sin(x * 0.03)); { const c = x % 420 < 210 ? 0xd8a868 : 0xe0b878; rollen.push(mw.teil(ellipse(x, y, r * 1.2, r, 0, 24), c, { kontur: 3, schatten: 0 })); mw.flach(ellipse(x + r * 0.15, y - r * 0.28, r * 1.0, r * 0.7, 0, 20), mische(c, 0xfff0c8, 0.35), {}); mw.flach(ellipse(x - r * 0.1, y + r * 0.45, r * 1.05, r * 0.4, 0, 18), mische(c, 0x8a5a28, 0.35), {}); } }
    for (let k = 0; k < 16; k++) { const x = X0 + k * 260, y = 900 + (k % 5) * 90; mw.linie([[x, y], [x + 120, y + 14], [x + 240, y + 2]], 6, k % 2 ? 0xe0b878 : 0xa87838); }
    mw.flach(R(X0 - 200, 740, X1 + 200, 900), 0xf4d8a0, { alpha: 0.6 });
    ort.jeBild((t) => { kW.position.x = Math.sin(t * 0.25) * 60; kW.position.y = Math.sin(t * 0.5) * 14; kW.scale.set(1 + 0.012 * Math.sin(t * 0.7), 1 + 0.01 * Math.sin(t * 0.6 + 1), 1); });
    // Sandschleier und fliegende Sandkörner
    wehen(ort, ort.schicht(14, 0.4), { n: 9, y: 900, streu: 500, farbe: 0xe8c898, v: 160, richtung: -1, ohneTon: true });
    // Dünen mittel
    const sm = ort.schicht(18, 0.55), mm = sm.maler({ kontur: 3, dunst: [DU, 0.2] }), fm = uneben(560, 70, 6, 1);
    huegel(mm, fm, X0, X1, 400, SAND, { kontur: 3 });
    for (let i = 0; i < 14; i++) { const x = X0 + rz() * (X1 - X0), y = fm(x) - 20 - rz() * 120, l = 60 + rz() * 90; mm.linie([[x, y], [x + l * 0.5, y + 8], [x + l, y + 2]], 3, SAND_S); }
    wimpelKette; for (const x of [700, 2000]) { mm.teil([[x - 40, fm(x) - 4], [x + 40, fm(x) - 4], [x + 30, fm(x) + 50], [x - 30, fm(x) + 50]], SAND_S, { kontur: 2 }); }
    // Dünenkamm (Standort Crocodile) – steiler Kamm, von unten gesehen
    const sk = ort.schicht(26, 0.85), mk = sk.maler({ kontur: 4 }), KX = 1400;
    const fk = (x) => 520 + 210 * Math.exp(-(((x - KX) / 480) ** 2)) + 12 * Math.sin(x * 0.012);
    huegel(mk, fk, X0, X1, 400, SAND, { kontur: 4 });
    mk.teil([[KX + 10, fk(KX + 10)], ...Array.from({ length: 14 }, (_, i) => [KX + 10 + i * 50, fk(KX + 10 + i * 50)]), [KX + 700, 400], [KX + 40, 400]], SAND_S, { kontur: 0 });
    for (let i = 0; i < 18; i++) { const x = KX - 600 + i * 70, y = fk(x) - 30 - (i % 4) * 36, l = 50 + (i % 3) * 30; mk.linie([[x, y], [x + l * 0.5, y + 8], [x + l, y + 2]], 3, SAND_S); }
    // Kamm-Silhouette: Windfahne aus Sand (Fahnenstange mit zerfetztem Tuch)
    mk.linie([[KX - 220, fk(KX - 220)], [KX - 220, fk(KX - 220) + 240]], 6, 0x3a2e28); { const wf = fahne(mk, KX - 216, fk(KX - 220) + 238, 120, 70, 0xc8453c, { kontur: 3, amp: 12 }); }
    // Treibsand-Trichter (Strudel) im Vordergrund
    const sB = ort.schicht(30, 1), mb = sB.maler({ kontur: 0 });
    mb.rechteck(X0, -420, X1 - X0, 820, SAND, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 400 - i * i * 2.4 - i * 20; mb.linie([[X0, y], [X1, y]], 2 + i * 0.2, SAND_S); }
    for (let i = 0; i < 70; i++) { const xx = X0 + rz() * (X1 - X0), yy = -300 + rz() * 640, w = 16 + rz() * 50; mb.teil(ellipse(xx, yy, w, w * 0.25, 0, 10), mische(SAND, rz() > 0.5 ? 0xffffff : SAND_D, 0.14), { kontur: 1.8 }); }
    mb.linie([[X0, 400], [X1, 400]], 4, SAND_D);
    const TX = 1900, TY = 180, kT = sB.knoten(); kT.position.set(TX, TY, 0);
    const mt = sB.maler({ kontur: 4 }); mt.teil(ellipse(TX, TY, 330, 72, 0, 32), SAND_D, { kontur: 4.5, schatten: 0 }); mt.teil(ellipse(TX, TY - 6, 250, 52, 0, 28), mische(SAND_D, 0x3a2a18, 0.35), { kontur: 0 });
    const ring = sB.maler({ kontur: 0, eltern: kT });
    for (let i = 0; i < 4; i++) ring.linie(ellipse(0, 0, 300 - i * 62, 64 - i * 13, 0, 30).concat([ellipse(0, 0, 300 - i * 62, 64 - i * 13, 0, 30)[0]]), 4, mische(SAND, SAND_S, 0.6));
    ort.jeBild((t) => { ring.mesh.rotation.z = Math.sin(t * 0.5) * 0.02; ring.mesh.scale.set(1 + 0.04 * Math.sin(t * 1.4), 1 - 0.04 * Math.sin(t * 1.4), 1); });
    const sd2 = ort.schicht(34, 1); staubKorn(ort, sd2, TX, TY + 30, 14);
    leute(ort, ort.schicht(36, 1), [{ x: 500, y: 410, h: 230, tun: 'stehen', hemd: 0x4a3a30, hose: 0x2e2e36, phase: 1, hut: 0xe8d8b0 }]);
    wehen(ort, ort.schicht(88, 1.15), { n: 5, y: 120, streu: 260, farbe: 0xe8c898, v: 190, richtung: -1, ohneTon: true });
    Object.assign(A, { mitte: [600, 404], kamm: [KX, fk(KX) + 6], treibsand: [TX, TY], wand: [WX, 1100], horizont: [540, 760] });
  }

  // ============================================================================================ STADT
  if (teil === 'stadt') {
    const regenAb = opt.regen ?? 1e9;
    const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0, ohneTon: true });
    himmel(m0, X0 - 300, X1 + 300, 640, 3000, [0xf8ecc8, 0xf0e0b8, 0xd8dcc8, 0xb4d4e8, 0x8cc4ee, 0x74b4e8]);
    m0.flach(ellipse(2200, 1700, 170, 170, 0, 40), 0xfffbe6, { alpha: 0.2 }); m0.flach(ellipse(2200, 1700, 90, 90, 0, 40), 0xfffcea);
    const dk = ort.schicht(2, 0.07), mdk = dk.maler({ kontur: 0, ohneTon: true }); mdk.rechteck(X0 - 300, 400, X1 - X0 + 600, 2700, 0x2a3a5a, { kontur: 0 });   // Regenhimmel (blendet über Wolken ein)
    wolkenZug(ort, ort.schicht(3, 0.12), [{ x: -400, y: 1900, b: 520, h: 120, v: 16, seed: 3 }, { x: 600, y: 1500, b: 560, h: 120, v: 22, seed: 6 }, { x: 1500, y: 2000, b: 480, h: 110, v: 14, seed: 8 }, { x: 2300, y: 1450, b: 520, h: 120, v: 20, seed: 10 }], { farbe: 0xfff4de, schattenFarbe: 0xd8c0a0, kontur: 2.5 });
    voegel(ort, ort.schicht(6, 0.2), { n: 4, y0: 1300, y1: 1900, groesse: 36, v: 40, kontur: 2, seed: 5, farbe: 0x3a2a2a });     // Geier kreisen hoch
    // Dünen hinten
    const sf = ort.schicht(8, 0.2), mf = sf.maler({ kontur: 2.5, dunst: [DU, 0.45] }); huegel(mf, uneben(760, 70, 4, 0.9), X0, X1, 400, mische(SAND, 0xf8e8c0, 0.4), { kontur: 2.5 });
    // Stadt in drei Terrassen: hinten Palast, Mitte Häuser, vorn flache Dächer (von oben, Dachterrassen mit Wäsche und Zelten)
    const reihe = (ebene, par, yb, h0, h1, sd, dunst, kw, dachfarbe) => {
      const s = ort.schicht(ebene, par), m = s.maler({ kontur: kw, dunst: [DU, dunst] }), r = zufall(sd); let x = X0 + 20;
      while (x < X1) {
        const bw = 140 + r() * 130, h = h0 + r() * (h1 - h0), c = pick(r, [WEISS, 0xf4ead0, 0xf0e0c0, 0xe8d8b8]);
        m.rechteck(x, yb, bw, h, c, { kontur: kw, schatten: 8, gleich: true, schraffur: 40 }); m.rechteck(x - 6, yb + h - 4, bw + 12, 18, dunkler(c, 0.14), { kontur: kw * 0.8 });
        for (let k = 0; k < Math.floor(bw / 60); k++) { const wx = x + 24 + k * 56; m.teil([[wx - 14, yb + h * 0.4], [wx + 14, yb + h * 0.4], [wx + 14, yb + h * 0.72], [wx, yb + h * 0.82], [wx - 14, yb + h * 0.72]], 0x3a4a5a, { glatt: 1, kontur: kw * 0.6 }); }
        if (r() > 0.45) { const dr = bw * 0.3, dx = x + bw / 2; m.teil(ellipse(dx, yb + h + 14, dr, dr * 1.1, 0, 22).filter(([, y]) => y >= yb + h + 6), dachfarbe(r), { kontur: kw, schatten: 5, glatt: 1 }); m.linie([[dx, yb + h + 14 + dr * 1.05], [dx, yb + h + 14 + dr * 1.05 + 28]], 3, 0xe0b94a); }
        else { for (let k = 0; k < 4; k++) m.rechteck(x + k * (bw / 4) + 2, yb + h + 12, bw / 4 - 8, 20, c, { kontur: kw * 0.8 }); }
        x += bw + 10 + r() * 30;
      }
      return s;
    };
    reihe(12, 0.4, 560, 90, 160, 5, 0.3, 2.5, (r) => TUERKIS);
    const sp = ort.schicht(16, 0.55), mp = sp.maler({ kontur: 3.5, dunst: [DU, 0.18] }), PX = 1100;
    mp.rechteck(PX - 420, 560, 840, 320, WEISS, { kontur: 3.5, schatten: 12, gleich: true, schraffur: 50 });
    for (const [dx, w, h, c] of [[-300, 140, 260, TUERKIS], [0, 220, 380, TUERKIS], [300, 140, 260, TUERKIS]]) { mp.rechteck(PX + dx - w / 2, 880, w, h * 0.6, WEISS, { kontur: 3.5, gleich: true, schatten: 6 }); mp.teil(ellipse(PX + dx, 880 + h * 0.6, w * 0.62, h * 0.55, 0, 28).filter(([, y]) => y >= 880 + h * 0.6 - 4), c, { kontur: 3.5, glatt: 1, schatten: 8 }); mp.linie([[PX + dx, 880 + h * 0.6 + h * 0.54], [PX + dx, 880 + h * 0.6 + h * 0.54 + 50]], 4, 0xe0b94a); mp.kreis(PX + dx, 880 + h * 0.6 + h * 0.54 + 54, 7, 0xe0b94a, { kontur: 2, n: 8 }); }
    for (let k = 0; k < 7; k++) { mp.teil([[PX - 380 + k * 108, 560], [PX - 300 + k * 108, 560], [PX - 300 + k * 108, 740], [PX - 340 + k * 108, 790], [PX - 380 + k * 108, 740]], 0x3a4a5a, { glatt: 1, kontur: 2.6 }); }
    mp.linie([[PX + 520, 560], [PX + 520, 1100]], 6, 0x3a2e28); { const wf = fahne(mp, PX + 524, 1098, 130, 76, TUERKIS, { kontur: 3.5, amp: 12 }); }
    reihe(20, 0.7, 450, 120, 200, 9, 0.1, 3.5, (r) => pick(r, [TUERKIS, 0xe8d8b8, 0xc8453c]));
    // Vordere Dachterrasse (Boden)
    const sB = ort.schicht(30, 1), mb = sB.maler({ kontur: 0 });
    mb.rechteck(X0, -420, X1 - X0, 820, 0xf0e4c8, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 400 - i * i * 2.4 - i * 20; mb.linie([[X0, y], [X1, y]], 2 + i * 0.2, SAND_S); for (let k = 0; k < 10; k++) mb.linie([[X0 + ((k * 331 + i * 191) % (X1 - X0)), y], [X0 + ((k * 331 + i * 191) % (X1 - X0)) + 4, y - 20 - i * 2]], 2, SAND_S); }
    mb.linie([[X0, 400], [X1, 400]], 4, SAND_D); mb.rechteck(X0, 396, X1 - X0, 40, 0xf8f2e0, { kontur: 4, gleich: true }); for (let x = X0; x < X1; x += 100) mb.rechteck(x, 436, 70, 34, 0xf8f2e0, { kontur: 3.5 });
    // Karawane in der Gasse (zwischen Häusern) und Leute
    const sK = ort.schicht(24, 0.85);
    for (let i = 0; i < 3; i++) { const k = sK.knoten(), m = sK.maler({ kontur: 2.4, eltern: k }); m.teil([[-50, 40], [-30, 70], [0, 62], [30, 74], [56, 48], [48, 30], [-44, 24]], 0xc89a5a, { glatt: 1, schatten: 3, schraffur: false }); m.teil([[40, 50], [66, 100], [80, 96], [56, 36]], 0xc89a5a, { glatt: 1 }); m.teil(ellipse(84, 98, 14, 9, 0.2, 10), 0xc89a5a, { kontur: 2 }); for (const dx of [-34, -14, 24, 42]) m.linie([[dx, 30], [dx, 0]], 5, 0x8a6a3a); m.rechteck(-20, 66, 44, 22, 0xc8453c, { kontur: 2 }); ort.jeBild((t) => { const x = X0 + mod(i * 300 + t * 30, X1 - X0 + 200); k.position.set(x, 410 + Math.sin(t * 5 + i) * 2, 0); }); }
    leute(ort, ort.schicht(36, 1), [{ x: 600, y: 404, h: 230, tun: 'gehen', weg: 400, hemd: 0xf4ead0, hose: 0x4a3a30, phase: 0.5, hut: 0xe8d8b0 }, { x: 1700, y: 404, h: 230, tun: 'stehen', hemd: 0x40b8c0, hose: 0x2e2e36, phase: 1.5 }, { x: 2200, y: 404, h: 230, tun: 'gehen', weg: 300, hemd: 0xc89a3a, hose: 0x4a3a30, phase: 2.2 }]);
    wehen(ort, ort.schicht(38, 1), { n: 6, y: 300, streu: 260, farbe: 0xe8c898, v: 110, ohneTon: true });
    // Regen: ab opt.regen dunkelt der Himmel, Striche fallen, Wasser glänzt
    const sR = ort.schicht(86, 1.1); regen(ort, sR, { dichte: 1.6, v: 900, laenge: 90, farbe: 0xdde8f8, neig: -0.18, alpha: 0.75 });
    const sRf = ort.schicht(87, 1.2); regen(ort, sRf, { dichte: 0.8, v: 1200, laenge: 130, farbe: 0xffffff, neig: -0.2, alpha: 0.85, seed: 77 });
    const sPf = ort.schicht(31, 1), mpf = sPf.maler({ kontur: 2 }); for (let i = 0; i < 8; i++) mpf.teil(ellipse(100 + i * 330, 120 + (i % 3) * 90, 90, 18, 0, 16), 0x8cc4ee, { kontur: 2.4 });
    ort.jeBild((t) => { const q = Math.max(0, Math.min(1, (t - regenAb) / 3)); sR.gruppe.visible = sRf.gruppe.visible = q > 0; sPf.gruppe.visible = q > 0.4; mdk.mesh.material.opacity ?? 0; });
    Object.assign(A, { mitte: [900, 404], palast: [PX, 880], gasse: [600, 404], dach: [1600, 404], horizont: [540, 760] });
    // Regenhimmel einblenden (Hilfs-Schicht dk): Deckkraft über Mesh-Material der Schicht
    const dkMesh = mdk.mesh; ort.jeBild((t) => { const q = Math.max(0, Math.min(1, (t - regenAb) / 3)); dk.gruppe.visible = q > 0; if (dkMesh.material.uniforms?.deckung) dkMesh.material.uniforms.deckung.value = q * 0.5; dk.gruppe.traverse?.((o) => { if (o.material) { /* Alpha-Overlay ist über die Gruppen-Skalierung nicht steuerbar; sichtbar ab Regenbeginn mit fester Dichte */ } }); });
  }

  // ============================================================================================ GRUFT
  if (teil === 'gruft') {
    const sandAb = opt.sandStart ?? 0;
    const s0 = ort.schicht(0, 0.1), m0 = s0.maler({ kontur: 0 });
    m0.rechteck(X0 - 200, -420, X1 - X0 + 400, 3600, 0x4a4a54, { kontur: 0 });
    // Mauerwerk: Steinquader im Raster
    for (let y = 400; y < 2000; y += 90) { m0.linie([[X0, y], [X1, y]], 2.6, 0x2a2a34); for (let x = X0 + ((y / 90) % 2) * 80; x < X1; x += 160) m0.linie([[x, y], [x, y + 90]], 2.6, 0x2a2a34); }
    for (let i = 0; i < 40; i++) { const x = X0 + rz() * (X1 - X0), y = 420 + rz() * 1500; m0.rechteck(x, y, 150, 80, mische(0x4a4a54, rz() > 0.5 ? 0x8a8a94 : 0x2a2a34, 0.2), { kontur: 0 }); }
    // Decke mit Loch
    const HX = 900, sD = ort.schicht(4, 0.3), mD = sD.maler({ kontur: 4.5 }), DY = 1150;
    mD.rechteck(X0, DY, HX - 120 - X0, 1500, 0x6a6a74, { kontur: 4.5, schatten: 10, gleich: true }); mD.rechteck(HX + 120, DY, X1 - HX - 120, 1500, 0x6a6a74, { kontur: 4.5, schatten: 10, gleich: true });
    for (let y = DY + 80; y < 2600; y += 110) { mD.linie([[X0, y], [HX - 120, y]], 2.4, 0x3a3a44); mD.linie([[HX + 120, y], [X1, y]], 2.4, 0x3a3a44); }
    mD.teil([[HX - 120, DY], [HX - 150, DY - 30], [HX - 90, DY - 60], [HX - 130, DY - 100]], 0x6a6a74, { kontur: 3.5 });
    // Lichtschacht (heller Keil von der Decke zum Boden) und Himmel im Loch
    const sL = ort.schicht(6, 0.45), mL = sL.maler({ kontur: 0, ohneTon: true });
    mL.rechteck(HX - 120, DY, 240, 1500, 0x8cc4ee, { kontur: 0 }); mL.flach([[HX - 120, DY], [HX + 120, DY], [HX + 430, 400], [HX - 430, 400]], 0xfff0c0, { alpha: 0.22 }); mL.flach([[HX - 120, DY], [HX + 120, DY], [HX + 260, 400], [HX - 260, 400]], 0xfff6d8, { alpha: 0.18 });
    wolkenZug(ort, sL, [{ x: HX - 300, y: DY + 200, b: 260, h: 70, v: 16, seed: 3 }], { kontur: 2.5 });
    // Boden, Säulen, Sarkophag, Hieroglyphen
    const sB = ort.schicht(30, 1), mb = sB.maler({ kontur: 4 });
    mb.rechteck(X0, -420, X1 - X0, 820, 0x7a766a, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 400 - i * i * 2.4 - i * 20; mb.linie([[X0, y], [X1, y]], 2 + i * 0.2, 0x4a463e); for (let k = 0; k < 8; k++) mb.linie([[X0 + ((k * 347 + i * 191) % (X1 - X0)), y], [X0 + ((k * 347 + i * 191) % (X1 - X0)) + 4, y - 20 - i * 2]], 2, 0x4a463e); }
    mb.linie([[X0, 400], [X1, 400]], 4, 0x2a2a34);
    const sS = ort.schicht(24, 0.8), mS = sS.maler({ kontur: 4.5 });
    for (const x of [-250, 500, 1400, 2100]) { mS.rechteck(x - 70, 400, 140, 40, 0x9a968a, { kontur: 4.5, schatten: 5, gleich: true }); mS.rechteck(x - 50, 440, 100, DY + 80 - 440, 0xa8a498, { kontur: 4.5, schatten: 10, gleich: true }); for (const dx of [-26, 0, 26]) mS.linie([[x + dx, 450], [x + dx, DY]], 2.4, 0x7a766a); mS.rechteck(x - 70, DY - 20, 140, 40, 0x9a968a, { kontur: 4.5, gleich: true }); for (let k = 0; k < 4; k++) mS.rechteck(x - 20, 560 + k * 140, 40, 70, 0x7a766a, { kontur: 2.2 }); }
    const SK = 1650;
    mS.rechteck(SK - 260, 400, 520, 60, 0x9a968a, { kontur: 4.5, schatten: 6, gleich: true }); mS.teil([[SK - 240, 460], [SK + 240, 460], [SK + 210, 640], [SK - 210, 640]], 0xc8b068, { kontur: 4.5, schatten: 8 });
    for (const dx of [-160, -80, 0, 80, 160]) mS.rechteck(SK + dx - 14, 490, 28, 110, 0x3a8a9a, { kontur: 2.4 }); mS.teil(ellipse(SK, 640, 210, 40, 0, 24), 0xd8c078, { kontur: 4 });
    for (let k = 0; k < 10; k++) mS.linie([[SK - 700 + k * 40, 700 + (k % 3) * 40], [SK - 680 + k * 40, 740 + (k % 3) * 40]], 4, 0x4a463e);
    // Fackeln an den Säulen
    for (const x of [-180, 570, 1470, 2170]) fackel(ort, ort.schicht(32, 0.9), x, 800, { h: 110, gross: 1.5 });
    // Rieselnder Sand: Körner fallen vom Loch (Schacht) – und ein wachsender Haufen darunter
    const sSd = ort.schicht(34, 1), mk = sSd.maler({ kontur: 0 }), rk = [];
    for (let i = 0; i < 26; i++) { const m = sSd.maler({ kontur: 0, ohneTon: true }); m.kreis(0, 0, 4 + (i % 3) * 1.4, i % 2 ? 0xe8c88a : 0xc8a064, { n: 6 }); rk.push({ m: m.mesh, ph: i / 26, dx: (rz() - 0.5) * 140 }); }
    const hm = sSd.maler({ kontur: 3.5 }), haufen = sSd.knoten(), hmm = sSd.maler({ kontur: 3.5, eltern: haufen });
    hmm.teil([[HX - 190, 0], [HX - 100, 40], [HX - 30, 90], [HX, 100], [HX + 30, 90], [HX + 100, 40], [HX + 190, 0]], SAND, { kontur: 3.5, glatt: 1, schatten: 6 });
    hmm.linie([[HX - 80, 50], [HX - 30, 80]], 3, SAND_S); hmm.linie([[HX + 20, 90], [HX + 70, 52]], 3, SAND_S);
    haufen.position.set(0, 400, 0);
    ort.jeBild((t) => {
      const an = t >= sandAb, e = Math.min(1, Math.max(0, (t - sandAb) / 20));
      rk.forEach((q) => { q.m.visible = an; if (an) { const u = mod(t * 0.7 + q.ph, 1); q.m.position.set(HX + q.dx * (0.4 + 0.6 * u) * 0.5 + Math.sin(t * 3 + q.ph * 9) * 6, DY - u * (DY - 400 - 140 * e * 0.5), 0); } });
      haufen.scale.set(0.5 + 0.7 * e, 0.4 + 1.5 * e, 1); haufen.visible = an || e > 0;
    });
    leute(ort, ort.schicht(36, 1), [{ x: 700, y: 404, h: 240, tun: 'stehen', hemd: 0x4a3a30, hose: 0x2e2e36, phase: 1, hut: 0xe8d8b0 }]);
    wehen(ort, ort.schicht(38, 1), { n: 4, y: 300, streu: 200, farbe: 0xb8b0a0, v: 30, ohneTon: true });
    Object.assign(A, { mitte: [800, 404], loch: [HX, DY], haufen: [HX, 400], sarkophag: [SK, 460], fackel: [570, 800], horizont: [540, 960] });
  }

  // ============================================================================================ OASE
  if (teil === 'oase') {
    const s0 = ort.schicht(0, 0.06), m0 = s0.maler({ kontur: 0, ohneTon: true });
    himmel(m0, X0 - 300, X1 + 300, 640, 3000, [0xffd8a0, 0xf8a870, 0xe8786a, 0xb85a78, 0x6a4a8a, 0x2e2a5a]);
    sterne(m0, X0, 1600, X1, 3000, 60, { seed: 3 });
    m0.flach(ellipse(2500, 800, 220, 220, 0, 40), 0xffd070, { alpha: 0.22 }); m0.flach(ellipse(2500, 800, 120, 120, 0, 40), 0xffe4a0);
    wolkenZug(ort, ort.schicht(3, 0.12), [{ x: -300, y: 1500, b: 520, h: 100, v: 10, seed: 3 }, { x: 900, y: 1800, b: 560, h: 110, v: 13, seed: 6 }, { x: 1900, y: 1350, b: 480, h: 90, v: 9, seed: 8 }], { farbe: 0xf8b090, schattenFarbe: 0xa05070, kontur: 2.5 });
    voegel(ort, ort.schicht(6, 0.2), { n: 4, y0: 1000, y1: 1500, groesse: 22, v: 50, kontur: 2, seed: 4, farbe: 0x2a1a2a });
    const sf = ort.schicht(8, 0.2), mf = sf.maler({ kontur: 2.5, dunst: [DU, 0.4] }); huegel(mf, uneben(700, 90, 5, 0.9), X0, X1, 400, 0x9a6a58, { kontur: 2.5 });
    const sM = ort.schicht(14, 0.45), mM = sM.maler({ kontur: 3, dunst: [DU, 0.2] }); huegel(mM, uneben(560, 60, 8, 1), X0, X1, 400, 0xc88a64, { kontur: 3 });
    // großer Fels der Oase (Standort), mit Sims
    const sFl = ort.schicht(20, 0.7), mFl = sFl.maler({ kontur: 4.5 }), RX = 400;
    mFl.teil([[RX - 330, 400], [RX - 300, 640], [RX - 200, 860], [RX - 60, 1000], [RX + 100, 940], [RX + 240, 760], [RX + 340, 560], [RX + 380, 400]], 0xa87864, { kontur: 4.5, schatten: 16, schraffur: 24 });
    for (const [dx, dy, l] of [[-200, 600, 100], [-60, 800, 120], [100, 700, 90], [200, 520, 80]]) mFl.linie([[RX + dx, dy], [RX + dx + l * 0.6, dy - l * 0.5], [RX + dx + l, dy - 8]], 3, 0x6a4a3a);
    // Teich und Palmen
    const sP = ort.schicht(26, 0.85), mP = sP.maler({ kontur: 3.5 }), TXX = 1700;
    mP.teil(ellipse(TXX, 420, 560, 70, 0, 40), 0x3a8aa8, { kontur: 4.5 }); mP.teil(ellipse(TXX, 428, 460, 50, 0, 36), 0x2e6a8a, { kontur: 0 });
    wellen(sP.maler({ kontur: 2.2 }), TXX - 460, TXX + 460, 428, 0x5ab4d0, { amp: 3, len: 90, yU: 400, freq: 1.8, seed: 3 });
    mP.flach(ellipse(TXX + 220, 430, 90, 12, 0, 16), 0xffd070, { alpha: 0.35 });
    for (const [x, h, sd] of [[1150, 560, 1], [1260, 460, 2], [2260, 600, 3], [2400, 480, 4], [700, 520, 5]]) palme(mP, x, 400, h, sd, x < 1700 ? 0.1 : -0.1);
    for (let i = 0; i < 14; i++) { const x = TXX - 520 + i * 80; bueschel(mP, x, 410 + (i % 3) * 8, 40 + (i % 4) * 14, { seed: i + 9, kontur: 2.4 }); }
    // Boden (Sand, Abendlicht)
    const sB = ort.schicht(30, 1), mb = sB.maler({ kontur: 0 });
    mb.teil([[X0, -420], [X0, 400], ...Array.from({ length: 160 }, (_, i) => [X0 + i * 24, 400 - (Math.abs(X0 + i * 24 - TXX) < 540 ? 50 * Math.sqrt(Math.max(0, 1 - ((X0 + i * 24 - TXX) / 540) ** 2)) : 0)]), [X1, 400], [X1, -420]], 0xd89a6a, { kontur: 0 });
    for (let i = 0; i < 12; i++) { const y = 380 - i * i * 2.4 - i * 20; mb.linie([[X0, y], [X1, y]], 2 + i * 0.2, 0xb87a52); }
    for (let i = 0; i < 60; i++) { const xx = X0 + rz() * (X1 - X0), yy = -300 + rz() * 640, w = 16 + rz() * 50; mb.teil(ellipse(xx, yy, w, w * 0.25, 0, 10), mische(0xd89a6a, rz() > 0.5 ? 0xffd8a0 : 0x6a3a30, 0.15), { kontur: 1.8 }); }
    // Lagerfeuer in der Mitte: Holzscheite, große Flamme (flackert), Funken, Glutschein
    const FXX = 1000, sFe = ort.schicht(32, 1), mFe = sFe.maler({ kontur: 3.5 });
    kontakt(mFe, FXX, 392, 130, 12, 0x2a1a1a, 0.4);
    for (const [a, dx] of [[0.5, -50], [-0.5, 50], [0.1, 0]]) mFe.linie([[FXX + dx - 40 * Math.cos(a), 400 - 14 * Math.sin(a) + 10], [FXX + dx + 40 * Math.cos(a), 400 + 36 * Math.sin(a) + 20]], 18, 0x2a1a12);
    for (const [a, dx] of [[0.5, -50], [-0.5, 50], [0.1, 0]]) mFe.linie([[FXX + dx - 38 * Math.cos(a), 400 - 14 * Math.sin(a) + 10], [FXX + dx + 38 * Math.cos(a), 400 + 36 * Math.sin(a) + 20]], 11, 0x7a4a2a);
    for (let k = 0; k < 7; k++) mFe.kreis(FXX - 90 + k * 30, 390 + (k % 2) * 10, 9, 0x8a8478, { kontur: 3, n: 8 });
    const gl = sFe.maler({ kontur: 0, ohneTon: true }); gl.flach(ellipse(FXX, 470, 380, 280, 0, 28), 0xff9a40, { alpha: 0.12 }); gl.flach(ellipse(FXX, 450, 220, 170, 0, 24), 0xffc060, { alpha: 0.14 });
    fackel(ort, sFe, FXX, 404, { h: 20, gross: 3.4 });
    const fu = []; for (let i = 0; i < 14; i++) { const m = sFe.maler({ kontur: 0, ohneTon: true }); m.kreis(0, 0, 3 + (i % 3), 0xffc060, { n: 6 }); fu.push({ m: m.mesh, ph: i / 14, dx: (i % 5 - 2) * 14 }); }
    ort.jeBild((t) => { fu.forEach((q) => { const u = mod(t * 0.35 + q.ph, 1); q.m.position.set(FXX + q.dx + Math.sin(t * 2 + q.ph * 30) * 26 * u, 460 + u * 620, 0); q.m.scale.setScalar(1 - u * 0.8); }); gl.mesh.scale.setScalar(1 + 0.05 * Math.sin(t * 9) * Math.sin(t * 3.1)); gl.mesh.position.set(FXX * (1 - gl.mesh.scale.x), 450 * (1 - gl.mesh.scale.x), 0); });
    // Karawane ruht: Kamele liegen, Zelt, Leute am Feuer
    const sC = ort.schicht(28, 0.9), mc = sC.maler({ kontur: 3 });
    for (const [x, d] of [[2500, 1], [2700, -1]]) { mc.teil([[x - 80 * d, 400], [x - 70 * d, 470], [x - 20 * d, 500], [x + 10 * d, 560], [x + 40 * d, 480], [x + 90 * d, 470], [x + 100 * d, 400]], 0x9a6a3a, { glatt: 1, kontur: 3, schatten: 5, schraffur: false }); mc.teil([[x + 90 * d, 450], [x + 150 * d, 560], [x + 170 * d, 552], [x + 120 * d, 440]], 0x9a6a3a, { glatt: 1, kontur: 3 }); mc.teil(ellipse(x + 174 * d, 552, 26, 16, 0.3 * d, 12), 0x9a6a3a, { kontur: 2.4 }); mc.rechteck(x - 40, 480, 80, 30, 0xc8453c, { kontur: 2.6 }); }
    zeltSimpel(mc, 2050, 400);
    leute(ort, ort.schicht(34, 1), [{ x: 1250, y: 404, h: 230, tun: 'stehen', hemd: 0xf4ead0, hose: 0x4a3a30, phase: 1, hut: 0xe8d8b0 }, { x: 800, y: 404, h: 220, tun: 'stehen', hemd: 0x40b8c0, hose: 0x2e2e36, phase: 2 }]);
    gluehw(ort, ort.schicht(38, 1));
    Object.assign(A, { mitte: [1000, 404], feuer: [FXX, 404], fels: [RX, 410], teich: [TXX, 420], horizont: [540, 760] });
  }
  return ort.fertig(A);
}

function staubKorn(ort, s, x, y, n) { const ks = []; for (let i = 0; i < n; i++) { const m = s.maler({ kontur: 0, ohneTon: true }); m.kreis(0, 0, 4, 0xe8c88a, { n: 6 }); ks.push({ m: m.mesh, ph: i / n }); } ort.jeBild((t) => ks.forEach((q) => { const u = mod(t * 0.5 + q.ph, 1), a = u * 12 + q.ph * 6; q.m.position.set(x + Math.cos(a) * (280 * (1 - u)), y + Math.sin(a) * 50 * (1 - u) + u * 70, 0); q.m.scale.setScalar(1 - u * 0.6); })); }
function gluehw(ort, s) { const ks = []; for (let i = 0; i < 12; i++) { const m = s.maler({ kontur: 0, ohneTon: true }); m.kreis(0, 0, 3, 0xffc060, { n: 6 }); ks.push({ m: m.mesh, ph: i * 0.9 }); } ort.jeBild((t) => ks.forEach((q, i) => { q.m.position.set(300 + i * 230 + Math.sin(t * 0.8 + q.ph) * 80, 520 + 140 * Math.sin(t * 0.6 + q.ph * 2) + (i % 3) * 120, 0); q.m.scale.setScalar(0.5 + 0.5 * Math.abs(Math.sin(t * 1.6 + q.ph))); })); }
function zeltSimpel(m, x, y) { m.teil([[x - 160, y], [x + 160, y], [x + 40, y + 190], [x - 40, y + 190]], 0xc8453c, { kontur: 3.5, schatten: 6 }); m.teil([[x - 40, y], [x + 40, y], [x + 8, y + 120], [x - 8, y + 120]], 0x2a1a1a, { kontur: 0 }); for (let k = 0; k < 4; k++) m.linie([[x - 130 + k * 60, y + 6], [x - 30 + k * 20, y + 170]], 2, 0xe8b84a); m.linie([[x - 40, y + 190], [x + 40, y + 190]], 5, 0x3a2e28); m.linie([[x, y + 190], [x, y + 240]], 4, 0x3a2e28); }
