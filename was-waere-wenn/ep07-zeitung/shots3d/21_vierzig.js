// Kapitel 21 vierzig: der Hoehepunkt. DU rechts vom Kasten, Jule links; so auch im Kastennah: DUs linke Hand und die Zeitung von rechts/unten, Jules rechte Hand (drei Pflaster) von links.
// Die Klappe hat in 2D und 3D denselben Winkel: 0 bis zum Biss, dann W0 (liegt auf dem Finger), beim Schieben W1, danach wieder W0 bis zum Schluss.
const { createCanvas } = require('@napi-rs/canvas');
module.exports = (S, T) => { const H = require('./_h')(S, T, 21), { Z, F, finger, aermel, blatt, tx, fl, zeilen, WER, lerp, gl } = H, { P, shape, line, rr, ell, poly, smooth, shade, clamp } = T, R2 = require('../../engine/rig2'), D = Math.PI / 180, cast = require('../cast.js');
  require('../../engine/rig').EMO.v21_biss = { eyes: 'squint', brow: [-5, -12], mouth: 'flat' }; // Augen fest zu, Mund zu
  const W0 = 14, W1 = 36;

  // ---------- Kasten von nahem mit den Haenden dieses Kapitels (BILD). Grundbild, Klappe und Feder kommen aus e7_kastennah ----------
  // klappe, zitter, zt, nacht wie dort; du 0..1 (Zeigefinger unter der Klappe, 0 = noch rechts daneben), platt 0..1; jule 0 | 1; z 0..1 Zeitung (.72 klemmt), kipp Grad, ecke 0..1, hand 0..1 (schiebt von unten), daumen 0..1
  P.reg('vierzig_kasten', (c, o, t) => { const a = clamp(o.klappe || 0, 0, 80) * D, y0 = -120, yb = y0 + 236 * Math.cos(a), v = 1 + .13 * Math.sin(a), HW = 430, B = createCanvas(c.canvas.width, c.canvas.height), b = B.getContext('2d'), basis = () => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(B, 0, 0); c.restore(); }; b.setTransform(c.getTransform()); P.draw(b, 'e7_kastennah', { klappe: o.klappe, zitter: o.zitter, zt: o.zt, nacht: o.nacht === 1 }, t); if (o.nacht > 0 && o.nacht < 1) { const N = createCanvas(B.width, B.height), q = N.getContext('2d'); q.setTransform(c.getTransform()); P.draw(q, 'e7_kastennah', { klappe: o.klappe, zitter: o.zitter, zt: o.zt, nacht: 1 }, t); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = o.nacht; b.drawImage(N, 0, 0); b.globalAlpha = 1; } // nacht zwischen 0 und 1 = Morgengrauen; einmal malen, zweimal auflegen
    const du = WER.du, ju = WER.jule; basis();
    if (o.z !== undefined && o.z < 1) { const w = 640, h = 720, z = o.z, unten = z < .72 ? lerp(1500, 330, z / .72) : lerp(330, 30, (z - .72) / .28); const hy = lerp(900, unten - 40, gl(o.hand || 0)), halb = o.hand > .01; if (halb) { aermel(c, -130, hy + 150, 86, 900, 200, du.stoff); shape(c, ell(-125, hy + 62, 104, 122, .05), du.haut, { lw: 11, shW: 34, hi: false }); }
      c.save(); c.beginPath(); c.rect(-1100, y0 + 62, 2200, 1500); c.clip(); c.translate(230, unten); c.rotate((o.kipp || 0) * D); c.translate(-w / 2, -h / 2);
      blatt(c, w, h, clamp(o.ecke || 0) * .62, 1, F.PAPIER, 6, () => { tx(c, 'MORGENBLATT', 0, -h * .4, 78); fl(c, rr(-290, -h * .33, 580, 14, 0), F.TINTE); zeilen(c, -290, -h * .27, 270, 10, 24, 6); zeilen(c, 20, -h * .27, 270, 10, 24, 6); shape(c, rr(-296, h * .13, 592, h * .3, 8), F.GELB, { lw: 6, ink: F.GELBR, sh: false }); for (let i = 0; i < 8; i++) shape(c, rr(-280 + (i % 4) * 142, h * .155 + (i > 3 ? 98 : 0), 132, 86, 6), F.KAST, { lw: 4, ink: F.KASTR, sh: false }); }); c.restore();
      if (halb) { finger(c, -78, hy + 62, -108, 128, 66, du.haut, { nagel: 1 }); } }
    if (o.jule) { c.save(); c.translate(-150, yb + 6); // rechte Hand von links: drei Finger unter der Klappe, Unterarm kommt fast waagerecht
      aermel(c, -290, 250, 160, 800, 200, ju.stoff); for (let i = 2; i >= 0; i--) finger(c, -196 + i * 78, 196 + i * 12, -62 + i * 2, [262, 268, 236][i], 68, ju.haut, { pflaster: 1, pu: .5 }); shape(c, ell(-190, 236, 138, 104, .15), ju.haut, { lw: 11, shW: 38, hi: false }); finger(c, -170, 288, 8, 150, 66, ju.haut, { nagel: 1 }); c.restore(); }
    if (o.du) { const q = gl(o.du), p = clamp(o.platt || 0); c.save(); c.translate(lerp(800, 300, q), yb + 12 + lerp(150, 0, q)); // linke Hand von rechts: Zeigefinger unter der Klappe
      aermel(c, 300, 236, 14, 900, 200, du.stoff); for (let i = 2; i >= 0; i--) finger(c, 150 - i * 8, 232 + i * 42, 186 - i * 4, 96, 64, du.haut, { nagel: 0 }); shape(c, ell(212, 212, 126, 106, .45), du.haut, { lw: 11, shW: 38, hi: false });
      finger(c, 150, 158, 222, 262, 74, du.haut, {}); if (p > .01) { const f = 1 + .5 * p; c.save(); c.translate(150, 158); c.rotate(222 * D); // vorne breit gequetscht, ohne Naht zum Finger
        shape(c, smooth([[120, -37], [175, -38 * (1 + .1 * p)], [222, -39 * f], [262, -37 * f], [284, 0], [262, 37 * f], [222, 39 * f], [175, 38 * (1 + .1 * p)], [120, 37]]), du.haut, { lw: 11, shW: 16, shC: 'rgba(130,40,80,.18)', hi: false }); fl(c, rr(92, -31, 60, 62, 4), du.haut); fl(c, ell(236, 0, 34, 30 * f), `rgba(226,80,80,${.24 * p})`); c.restore(); }
      finger(c, 196, 140, 244, 108, 66, du.haut, { nagel: 1 }); c.restore(); }
    // Klappe und Feder noch einmal darueber
    c.save(); c.beginPath(); const dn = 16 + 12 * Math.sin(a) + 7; poly([[-HW - 48, y0 - 90], [HW + 48, y0 - 90], [HW + 48, y0 + 18], [HW * v + 6, yb - 2], [HW * v + 2, yb + dn], [-HW * v - 2, yb + dn], [-HW * v - 6, yb - 2], [-HW - 48, y0 + 18]])(c); c.clip(); basis(); c.restore();
    if (o.daumen > .01) { const q = gl(o.daumen), e = clamp(o.ecke || 0); c.save(); c.translate(lerp(400, 240 - 70 * e, q), lerp(900, 352 - 70 * e, q)); c.rotate(48 * D); c.translate(20, -2); // Ursprung = Daumenspitze an der Ecke unten rechts
      aermel(c, 280, 170, 32, 800, 200, du.stoff); for (let i = 2; i >= 0; i--) finger(c, 150 + i * 12, 150 + i * 46, 176, 108, 66, du.haut, {}); shape(c, ell(214, 150, 122, 110, .5), du.haut, { lw: 11, shW: 38, hi: false }); finger(c, 160, 90, 206, 200, 78, du.haut, { nagel: 1 }); c.restore(); } });
  const nah = (at, cam, o, fn) => H.bild(at, k => { H.voll(k, 'vierzig_kasten', { nacht: 1, zt: [[0, 0], [60, 60, 'lin']], ...(typeof o === 'function' ? o(k) : o) }); if (fn) fn(k); }, { cam, vig: .3 });

  // ---------- Welt ----------
  const DW = [1.12, 4.36, .14], DB = 165, JW = [0, 4.32, .14], JB = 15, LANG = { dims: { arm: [100, 94] } }; // Arme eine Spur laenger, sonst reicht keiner bis unter die Klappe
  const zum = (n, welt, blick, p, S1, hand, lang = LANG) => { const { B, sp } = H.mass({ ...cast[n], ...lang }), mu = sp.h / T.unitsTall(B), L = (B.arm[0] + B.arm[1]) * mu, d = S1 === 'L' ? -1 : 1, b = blick * D, f = [Math.cos(b), Math.sin(b)], l = [-Math.sin(b), Math.cos(b)], q = [p[0] - welt[0], p[1] - welt[1]], sh = .14 + (B.leg + B.th - B.aw * .62) * mu, lat = q[0] * l[0] + q[1] * l[1] - d * (B.tw * .5 - B.aw * .22) * mu; return [d * lat / L, (sh - p[2]) / L, hand, 0, 'front', undefined, (q[0] * f[0] + q[1] * f[1]) / L]; };
  const RUHE = [.18, .93, 'relax'], TRAG = [.12, .84, 'grip', 0, 'front', undefined, .3];
  const DUH = zum('du14n', DW, DB, [.7, 4.53, 1.07], 'R', 'point'), JUH = zum('jule14z', JW, JB, [.43, 4.53, 1.03], 'L', 'drei');
  const JW2 = [-.2, 4.36, .14], LANG2 = { dims: { arm: [122, 114] } }, JUH2 = zum('jule14z', JW2, JB, [.43, 4.53, 1.03], 'L', 'drei', LANG2); // nur 10c: Kopf weiter links, damit die Klappe frei steht
  const grund = k => { H.fleck(k, [.02, 4.24, .14], { richtung: 168, a: .88 }); k.prop('e7_rad', { welt: [-1.45, 4.55, .14], blick: 0, schloesser: 2, staender: 1 }); };
  const klappe = (k, w = W0) => k.prop('e7_klappe', { welt: [.55, 4.58, 1.21], blick: -90, winkel: w, tiefe: -.4, schatten: 0 });
  const blattHand = { L: H.halt('du14n', 'e7_zeitung', { gefaltet: 1, y: 34, rot: 6, s: .8 }) };
  const du = (k, o = {}) => { const { zeitung, welt = DW, blick = DB, ...q } = o; return H.du(k, welt, blick, { n: 'du14n', sp: LANG, extra: { tasche: 1 }, noblink: true, arms: { L: zeitung ? TRAG : RUHE, R: DUH }, hold: zeitung ? blattHand : null, ...q }); };
  const jule = (k, { welt = JW, ...o } = {}) => H.jule(k, welt, JB, { sp: LANG, noblink: true, arms: { L: JUH, R: RUHE }, ...o });
  // Jule bis zur Hoehe h (m) wirklich da, darueber noch der helle Umriss in genau derselben Haltung (REGIE 2.6, von unten nach oben)
  const EINH = T.unitsTall(H.mass('jule14z').B) / cast.jule14z.h;
  const weg = (c, form, f) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = f; c.beginPath(); form(c); c.fill('evenodd'); c.restore(); }; // wegradieren statt clip: sonst bleiben Haarlinien an der Kante
  const werdend = (k, h) => { const u = h * EINH; if (h < 1.7) { const r = jule(k, { alpha: .55, schatten: 0, weich: 4, extra: { pflaster: 0 }, front: c => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff6df'; c.fillRect(-50, -50, 4000, 4000); c.restore(); } }), x = (r.handL[0] - r.x) / r.s, y = (r.handL[1] - r.y) / r.s;
      jule(k, { schatten: 0, tiefe: -.02, front: c => { weg(c, q => { q.rect(-3000, -3000, 6000, 6000); poly([[x - 90, y - 10], [x - 34, y - 27], [x + 4, y - 45], [x + 110, y - 45], [x + 110, y + 85], [x - 90, y + 85]])(q); }, '#000'); const g = c.createLinearGradient(x - 80, 0, x - 30, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); weg(c, q => q.rect(-3000, -3000, 6000, 6000), g); } }); } // die Hand war zuerst da
    if (h > .005) { const p = k.p3(JW[0] + .03, JW[1] - .03, JW[2]); k.draw(c => { c.filter = `blur(${(.018 * p.ppm).toFixed(1)}px)`; c.fillStyle = `rgba(24,16,48,${.55 * clamp(h / .1)})`; c.beginPath(); c.ellipse(p.x - .02 * p.ppm, p.y - .045 * p.ppm, .2 * p.ppm, .045 * p.ppm, .06, 0, 7); c.fill(); c.filter = 'none'; }); } // Schatten dicht an den Sohlen
    if (h > .005) jule(k, { emo: 'sleep', schatten: clamp(h / .1), breit: .2, tiefe: -.01, front: c => weg(c, q => q.rect(-3000, -3000, 6000, 3000 - u), '#000') }); };
  // Nur ein Auge auf: ueber dem anderen liegt noch das Lid (Seite d in der Vorderansicht)
  const lid = d => function (c) { const w = R2.gesicht((this.dreh || 0) + (this.kopf || 0)), g = new R2.Wickel(c, R2.kugel(w, 150)), y = 2 + (this.pitch || 0) * 26; fl(g, ell(d * 54, y - 4, 43, 40), cast.jule14z.skin); line(g, [[d * 54 - 33, y - 2], [d * 54 - 16, y + 8], [d * 54, y + 11], [d * 54 + 16, y + 8], [d * 54 + 33, y - 2]], 9); };

  // 1 DU rutscht von rechts vor den Kasten
  Z(1, 'TO.d_prof', k => { grund(k); k.sfx('skid', .1, .4); klappe(k, 0);
    du(k, { zeitung: 1, welt: [[0, 3.35, 4.2, .14], [1.0, ...DW, 'out']], blick: [[0, 178], [.8, 178], [1.3, DB]], legs: [[0, 'lunge'], [1.0, 'stand']], lean: [[0, 10], [.6, 14], [1.05, -5], [1.35, 0]], arms: [[0, { L: TRAG, R: [.75, .1, 'open', 0, 'front', undefined, .2] }], [1.0, { L: TRAG, R: [.3, .7, 'relax', 0, 'front', undefined, .35] }]], look: [0, .15] });
  }, { weg: [0, .5, 'lin'], mood: 'gross' });
  // 1b Zwei
  Z([1, 'Euer', 2], 'TO.d_nah', k => { grund(k); klappe(k, 0); const z = k.w('Zwei');
    du(k, { zeitung: 1, crouch: .14, look: [0, .3], arms: { L: TRAG, R: [.3, .7, 'relax', 0, 'front', undefined, .35] }, lean: k.kf([[0, 2], [z - .2, -1]]) }); H.schlag(k, 2, z, { x: 470 });
  }, { weg: .5, cam: [[0, 960, 540, 1], [2.1, 990, 540, 1.05, 'lin']] });
  // 2 Finger unter die Klappe
  nah(2, [[0, 1010, 560, 1.06], [2.4, 1090, 600, 1.22, 'lin']], k => { const f = k.w('Finger'), u = k.w('unter'); k.sfx('creak', f - .1, .3); return { klappe: [[0, 0], [f - .15, 0], [u + .25, 44, 'io']], du: [[0, .25], [.2, .3], [u + .3, 1, 'io']] }; });
  // 2b Schnapp
  nah([2, 'beißt'], [[0, 1120, 610, 1.32]], k => { const t = .16; k.sfx('click', t + .07, .5); k.sfx('metal', t + .08, .3); return { ...H.schnapp(t, 44), klappe: [[0, 44], [t, 44], [t + .083, 5, 'lin'], [t + .3, W0, 'out']], du: 1, platt: [[0, 0], [t + .06, 0], [t + .1, 1, 'lin']] }; });
  // 3 Au.
  Z(3, 'TO.d_prof', k => { grund(k); du(k, { zeitung: 1, emo: [[0, 'neutral'], [.22, 'deadpan']], look: [.1, .55], pitch: -.12, dy: k.kf([[0, 0], [.18, 0], [.32, 9, 'out'], [.8, 5]]) }); klappe(k); }, { weg: 1, cam: [[0, 1010, 460, 1.2], [9, 1010, 460, 1.2]] });
  // 4 Drei
  Z(4, 'TO.d_nah', k => { grund(k); du(k, { zeitung: 1, emo: 'deadpan', look: [.05, .4], pitch: -.25, lean: k.kf([[0, 0], [1, 1.5]]) }); klappe(k); H.schlag(k, 3, k.w('Drei'), { x: 440 }); }, { weg: .5, cam: [[0, 960, 540, 1], [1.1, 970, 540, 1.02, 'lin']] });
  // 4b Der Finger bleibt
  nah([4, 'lässt'], [[0, 1150, 620, 1.4]], { klappe: W0, du: 1, platt: 1 });
  // 5 Die andere Hand schiebt die Zeitung hinein
  nah(5, [[0, 960, 610, 1.04], [2.8, 960, 640, 1.1, 'lin']], k => { const a = k.w('schiebst') - .25, e = k.w('rein') + .2; k.sfx('paper', a + .3, .35); return { klappe: [[0, W0], [a + .1, W0], [a + .7, W1, 'io']], du: 1, platt: [[0, 1], [a + .7, .3]], z: [[0, .06], [.15, .06], [a, .16], [e, .66, 'io'], [k.d, .69, 'lin']], hand: 1 }; });
  // 5b Klemmt
  nah([5, 'klemmt'], [[0, 1010, 690, 1.18], [2.9, 1040, 715, 1.26, 'lin']], k => { const s = [.15, .75, 1.45]; k.sfx('squeak', .2, .3); const st = k.t, r = s.reduce((q, a) => q + (st > a && st < a + .34 ? Math.sin((st - a) / .34 * Math.PI) : 0), 0); return { klappe: W1 + r * 2.5, du: 1, platt: .3, z: .69 + .03 * clamp(st / .15), kipp: 3.4 * gl(st / .3) + r * 1.5, hand: 1 }; }, k => H.schlag(k, 4, k.w('Vier')));
  // 6 Acht Finger, und zum ersten Mal der Daumen (rechte Hand, mit der er schiebt)
  H.bild(6, k => { const e = k.w('Daumen'), g = k.w('gebraucht') - .1; k.sfx('click', g + .06, .4);
    for (const [seite, x] of [['links', 630], ['rechts', 1290]]) H.voll(k, 'e7_zaehlhand', { nur: seite, wer: 'du', x, y: 560, s: 1.02, n: [[0, 0], [.2, 0], [e, 8, 'lin']], daumen: seite === 'links' ? [[0, 0], [g, 0], [g + .2, 1, 'back']] : 0 }); }, { grund: 'nacht', cam: [[0, 960, 540, 1], [1.9, 960, 540, 1], [2.6, 900, 550, 1.08, 'io']] });
  // 6b Der Daumen knickt die Ecke um
  nah([6, 'Jetzt'], [[0, 1050, 700, 1.24], [2.5, 1070, 710, 1.3, 'lin']], k => { const a = k.w('knickt'), u = k.w('um') - .02; k.sfx('swish', a + .35, .3); return { klappe: W1, du: 1, platt: .3, z: .72, kipp: [[0, 3.4], [u, 3.4], [u + .25, 0, 'io']], daumen: [[0, 0], [.08, .1], [a + .22, 1, 'io']], ecke: [[0, 0], [a + .22, 0], [u + .12, 1, 'io']] }; }, k => H.schlag(k, 5, k.w('Fünf')));
  // 7 Sie rutscht durch und faellt
  nah(7, [[0, 1020, 640, 1.14], [1.7, 1020, 630, 1.14]], k => { const f = k.w('fällt'); k.sfx('flap', f + .22, .5); return { ...H.schnapp(0, W1), klappe: [[0, W1], [f + .16, W1], [f + .27, W0 - 5, 'lin'], [f + .4, W0, 'out']], zitter: [[0, 0], [f + .25, 0], [f + .27, .6], [f + .7, 0, 'lin']], du: 1, platt: [[0, .3], [f + .2, .3], [f + .27, 1]], z: [[0, .72], [.3, .72], [f, .84, 'in'], [f + .2, 1, 'in']], ecke: 1, daumen: [[0, 1], [.12, 1], [.55, 0, 'io']] }; });
  // 8 Sechs
  Z(8, 'TO.d_tot', k => { grund(k); du(k, { look: [0, .3] }); klappe(k); const t = k.w('Sechs'); H.schlag(k, 6, t, { ton: 0, dauer: .85 }); k.sfx('bell', t, .95); H.welle(k, t + .12, { klapp: 0 }); }, { weg: .3, mood: 'keine', cam: [[0, 860, 560, 1.12], [9, 860, 560, 1.12]] });
  // 8b Nachhall
  Z(8, 'TO.d_tot', k => { grund(k); du(k, { look: [0, .3], noidle: true }); klappe(k); }, { off: 1.0, weg: .3, cam: [[0, 1034, 634, 1.17], [1.15, 1040, 640, 1.2, 'lin']] });
  // 9 Neben DUs Finger: noch eine Hand. Sie ist einfach da
  nah(9, [[0, 1120, 620, 1.5], [.45, 1120, 620, 1.5], [1.9, 900, 640, 1.42, 'io'], [9, 900, 640, 1.42]], { klappe: W0, du: 1, platt: 1, jule: 1 });
  // 9b Beide Haende unter einer Klappe
  nah([9, 'Mit'], [[0, 960, 590, 1.02], [2.2, 960, 592, 1.055, 'lin']], { klappe: W0, du: 1, platt: 1, jule: 1 });
  // 10 Zwei Schuhe auf dem Fleck
  Z(10, 'TO.d_boden', k => { grund(k); const z = k.w('zwei'), s = k.w('Schuhe'), d = k.w('Darüber'); werdend(k, k.kf([[0, 0], [z - .1, 0], [s + .15, .17, 'io'], [d, .2, 'lin'], [k.d, .44, 'io']])); du(k, {}); klappe(k); }, { weg: .5, mood: 'ruhig', tint: null, cam: [[0, 1040, 645, 1.14], [1.8, 1060, 630, 1.2, 'lin'], [3.4, 1080, 450, 1.2, 'io']] });
  // 10b Tuerkise Jacke
  Z([10, 'türkise'], 'TO.d_nah', k => { grund(k); const j = k.w('Jacke'), d = k.w('Darüber'), h = k.w('Jule'); du(k, { crouch: .1, pitch: -.25, look: [0, .35] }); werdend(k, k.kf([[0, .46], [j + .35, .86, 'io'], [d, .88, 'lin'], [h, 1.75, 'io']])); klappe(k); }, { weg: .5, tint: null, cam: [[0, 860, 620, 1.2], [.9, 850, 600, 1.2], [1.9, 850, 470, 1.2, 'io']] });
  // 10c DU guckt sie an. Zum ersten Mal
  Z([10, 'Jule'], 'TO.d_prof', k => { grund(k); du(k, { emo: 'neutral', kopf: k.kf([[0, -6], [.12, -6], [.45, 5, 'io']]), look: [[0, .1, .75], [.1, .1, .75], [.34, -.7, 0]] }); jule(k, { welt: JW2, front: (c, i) => { i.aL.eb = 'vorn'; }, emo: 'sleep', sp: LANG2, arms: { L: JUH2, R: RUHE } }); klappe(k); }, { off: .32, weg: 0, tint: null, cam: [[0, 960, 510, 1.1], [9, 960, 510, 1.1]] });
  // 11 Sie zieht den Kopf ein
  Z(11, 'TO.d_profr', k => { grund(k); const a = k.w('zieht'); jule(k, { emo: [[0, 'sleep'], [a + .1, 'v21_biss']], pitch: k.kf([[0, 0], [a, 0], [a + .4, .12, 'io']]), crouch: k.kf([[0, 0], [a, 0], [a + .4, .16, 'io']]), arms: [[0, { L: JUH, R: RUHE }], [a, { L: JUH, R: [.3, .5, 'fist', 0, 'front', undefined, .3] }]] }); du(k, { look: [0, 0] }); klappe(k); }, { weg: [.4, .6, 'lin'], tint: null, cam: [[0, 860, 500, 1.18], [9, 860, 500, 1.18]] });
  // 11b wartet
  Z([11, 'wartet'], 'TO.d_nah', k => { grund(k); du(k, { crouch: .1, pitch: -.25, look: [0, 0] }); jule(k, { emo: 'v21_biss', pitch: .12, crouch: .16, arms: { L: JUH, R: [.3, .5, 'fist', 0, 'front', undefined, .3] } }); klappe(k); }, { weg: .5, tint: null, cam: [[0, 830, 520, 1.2], [9, 830, 520, 1.2]] });
  // 12 Ein Auge geht auf
  Z(12, 'TO.d_profr', k => { grund(k); const a = k.w('Biss') + .12; jule(k, { emo: [[0, 'v21_biss'], [a, 'deadpan']], pitch: .12, crouch: .16, look: [.2, .3], overHead: k.t > a + .1 ? lid(1) : undefined, arms: { L: JUH, R: [.3, .5, 'fist', 0, 'front', undefined, .3] } }); du(k, { look: [0, 0] }); klappe(k); }, { weg: .8, tint: null, cam: [[0, 800, 480, 1.2], [9, 800, 480, 1.2]] });
  // 12b Ihre Finger, heil
  nah([12, 'Sie'], [[0, 800, 620, 1.5], [1.4, 770, 620, 1.5, 'lin']], { nacht: .6, klappe: W0, du: 1, platt: 1, jule: 1 });
  // 12c DUs Finger, etwas flach
  nah([12, 'Dann'], [[0, 1130, 618, 1.5], [1.7, 1165, 620, 1.57, 'lin']], k => { const f = k.w('Finger'); k.sfx('tick', f, .3); return { nacht: .6, klappe: [[0, W0], [f, W0], [f + .09, W0 + 2.5], [f + .24, W0, 'io']], du: 1, platt: [[0, 1], [f, 1], [f + .09, .7], [f + .24, 1, 'io']], jule: 1 }; });
  // 13 Du haeltst ja die Klappe
  Z(13, 'TO.d_profr', k => { grund(k); jule(k, { emo: 'tired', pitch: -.3, look: [0, 0] }); du(k, { look: [0, 0] }); klappe(k); }, { weg: [.3, .5, 'lin'], tint: null, cam: [[0, 840, 490, 1.15], [9, 840, 490, 1.15]] });
  // 13b Halten
  Z(13, 'TO.d_nah', k => { grund(k); du(k, { crouch: .1, pitch: -.25, look: [0, 0] }); jule(k, { emo: 'smile', look: [0, 0], arms: { L: zum('jule14z', JW, JB, [.43, 4.53, .99], 'L', 'drei'), R: RUHE } }); klappe(k); }, { off: 1.6, weg: .5, tint: null, cam: [[0, 960, 540, 1], [9, 960, 540, 1]] });
};
