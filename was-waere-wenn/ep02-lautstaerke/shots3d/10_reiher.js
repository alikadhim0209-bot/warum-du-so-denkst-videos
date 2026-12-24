// Kapitel 10 reiher: Sonntag am See. Vom Voegelgucken. Morgen, ja?
// Kulisse e2d_see (Teil D), Ansicht ruhe. Fahrten b1..b10 in sets/fahrten/e2d_see_b.py. Achse: DU rechts, Irmi links; b1 von hinten.
// Versteckte Spur (nie betonen): Irmis Fernglas zeigt geradeaus ueber den See (Blick 94), der Reiher steht links (130). Sie hoert die Schritte nicht und schaut DU beim Reden auf den Mund.
module.exports = (S, L) => {
  const { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK } = L;
  const { fig, knall, txt } = require('./_ep2.js')(L), B = require('./_b');
  const See = require('../e2d_see')({ P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
  const V = 'e2d_see_ruhe', f = (n) => ({ fahrt: 'e2d_see_' + n }), O = See.O;
  const DU = [-.95, 7.9], IR = [0, 8.5], ZU_IRMI = 32, ZU_DU = 212, SEE = 94, KISTE = [-.62, 9.02];
  const SCH = { L: [.1, .72, 'relax', 0, 'front', 0, .42], R: [.1, .72, 'relax', 0, 'front', 0, .42] };          // Haende im Schoss
  const { ARMS } = require('../../engine/rig'), { A3 } = require('../../engine/rig2');
  ARMS.reiher_glas = { L: [.1, -.6, 'fist', 0, 'front'], R: [.1, -.6, 'fist', 0, 'front'] }; A3.reiher_glas = { k: [126, 24] };          // Faeuste seitlich an den Rohren, Mund frei
  const BRUST = { L: [-.12, .5, 'fist', 0, 'front', 0, .42], R: [-.12, .5, 'fist', 0, 'front', 0, .42] };        // beide Haende halten etwas vor dem Bauch

  const GLASH = { L: [.06, .46, 'fist', 0, 'front', 0, .42], R: [.06, .46, 'fist', 0, 'front', 0, .42] };
  // ---------- Requisiten ----------
  P.reg('reiher_kiste', (c) => { // .44 breit, .34 hoch, als Tischchen
    shape(c, poly([[-88, -118], [-74, -140], [74, -140], [88, -118]]), '#e2ab6a', { lw: 7, sh: false }); shape(c, rr(-88, -120, 176, 120, 5), '#c98746', { lw: 8, shW: 20 });
    for (const y of [-82, -42]) line(c, [[-84, y], [84, y]], 5, '#8a5428'); for (const x of [-70, 70]) line(c, [[x, -112], [x, -8]], 5, '#8a5428'); });
  const RING = '#f2662e', band = (c, a, b) => { shape(c, poly([a[0], a[1], b[1], b[0]]), RING, { lw: 5, sh: false }); }; // beide Becher tragen denselben Ring, damit man den zweiten auf der Kanne wiedererkennt
  P.reg('reiher_kanne', (c, o, t) => { P.draw(c, 'e2_kanne', o, t); const n = o.becher === undefined ? 2 : o.becher; if (n > 1) band(c, [[-28.5, -219], [28.5, -219]], [[-27.4, -229], [27.4, -229]]); if (n === 1) band(c, [[-30.4, -194], [30.4, -194]], [[-29.2, -205], [29.2, -205]]); });
  P.reg('reiher_becher', (c, o, t) => { c.translate(0, 26); c.scale(1.14, 1.14); P.draw(c, 'e2_becher', o, t); band(c, [[-25.2, -34], [25.2, -34]], [[-24, -25], [24, -25]]); }); // Ursprung Mitte, so gross wie die Becher auf der Kanne
  P.reg('reiher_libelle', (c, o, t) => { const w = o.sitzt ? 0 : Math.sin(t * 70) * .35; for (const d of [-1, 1]) for (const a of [-.5, .12]) { c.save(); c.rotate(a * d + (d < 0 ? Math.PI : 0) + w * d); c.globalAlpha *= .8; shape(c, ell(24, 0, 23, 6), '#dff4ff', { lw: 3, sh: false }); c.restore(); } line(c, [[0, -9], [0, 40]], 10); line(c, [[0, -7], [0, 38]], 5, '#2f9fd0'); c.fillStyle = col(INK); c.beginPath(); c.arc(0, -13, 7, 0, 7); c.fill(); });
  const ZEILEN = [['Flohmarkt ansagen', '20 €'], ['Hund rufen', '15 €'], ['Opa wecken', '10 €']];
  P.reg('reiher_handy', (c, o, t) => { // gross von vorn, 300 x 560 Einheiten, o.n = Zeilen (Kommazahl: rutscht herein)
    shape(c, rr(-150, -280, 300, 560, 44), '#2c2f4a', { lw: 11, shW: 18 }); c.save(); c.beginPath(); rr(-128, -244, 256, 488, 22)(c); c.clip(); c.fillStyle = col('#d9f0ff'); c.fillRect(-128, -244, 256, 488);
    c.fillStyle = col('#f2662e'); c.fillRect(-128, -244, 256, 84); txt(c, 'Pelin', 0, -200, 46, '#ffffff');
    ZEILEN.forEach((z, i) => { const u = clamp((o.n || 0) - i); if (!u) return; c.save(); c.translate(0, (1 - EASE.io(u)) * 70); c.globalAlpha *= u; const y = -140 + i * 104; shape(c, rr(-114, y, 228, 90, 16), '#ffffff', { lw: 5, sh: false }); txt(c, z[0], -100, y + 28, 25, '#2a1468', { align: 'left' }); txt(c, z[1], -100, y + 63, 33, '#2f8f5a', { align: 'left' }); c.restore(); }); c.restore(); });

  const KANNE = (n = 2, o = {}) => ({ L: { p: 'reiher_kanne', s: .74, becher: n, x: 34, y: 62, under: true, ...o } });
  const KANNE_R = (n = 2, o = {}) => ({ R: { ...KANNE(n).L, x: -34, ...o } });
  // ---------- Figuren ----------
  // Irmi: k0 = Blick des Kopfes in der Welt (Zahl oder Keyframes), Koerper bleibt um 100..130
  // glas: 1 = Fernglas oben; ab = Sekunde, ab der sie es in den Schoss senkt (-9: liegt schon dort); seite = Hand, an der es haengt
  const irmi = (k, o = {}) => { const { kopfzu = SEE, blick = 100, glas, ab, seite = 'L', ...r } = o, B0 = Array.isArray(blick) ? k.kf(blick) : blick, kz = (Array.isArray(kopfzu) ? k.kf(kopfzu) : kopfzu) - B0; let g = {};
    if (glas && !(k.t > ab + .05)) g = { ...B.fernglasAugen({ kopf: kz, farbe: '#3b4a5c' }), arms: ab === undefined ? 'reiher_glas' : [[0, 'reiher_glas'], [ab, GLASH]] };
    else if (ab !== undefined) { const u = clamp((k.t - ab) / .38), e = u < .22 ? 0 : 1 - Math.pow(1 - (u - .22) / .78, 2.6), d = seite === 'L' ? -1 : 1, h = { p: 'e2b_fernglas', griff: 1, farbe: '#3b4a5c', under: true };
      g = { arms: [[0, 'reiher_glas'], [ab, GLASH]], hold: { [seite]: h }, behind: (c, i) => { const w = (i.dreh + SEE + 6 - B0) * Math.PI / 180, ks = i.B.hr / 150, q = d * 48 * Math.PI / 180; h.dreh = i.dreh + SEE + 6 - B0; h.x = (1 - e) * (118 * Math.sin(w) - 160 * Math.sin(q + w)) * ks + e * (-d * 48 * Math.cos(w) + 6 * Math.sin(w)); h.y = -14 * (1 - e) - 6 * e; h.s = (1 - e) * ks / .58 + e * 1.3; } }; }
    return fig(k, 'irmi', ...IR, B0, { h: .43, kopf: kz, emo: 'neutral', arms: SCH, ...g, ...r }); };
  const du = (k, o = {}) => { const { x = DU[0], y = DU[1], blick = ZU_IRMI, ...r } = o; return fig(k, 'du13', x, y, blick, r); };
  const kiste = (k, n = 2, o = {}) => { k.prop('reiher_kiste', { welt: [...KISTE, 0] }); if (n !== null) k.prop('reiher_kanne', { welt: [KISTE[0] + .06, KISTE[1], .34], s: .74, becher: n, schatten: 0, tiefe: -.05, ...o }); };
  const reiher = (k, o = {}) => { k.prop('e2d_reiher', { welt: O.reiher, schatten: 0, still: 1, ...o });
    k.draw(c => { const p = k.p3(...O.reiher), e = p.ppm / 400; if (e < .3) return; c.save(); c.lineCap = 'round'; for (const x of [-9, 12]) { const X = p.x + x * e; c.strokeStyle = 'rgba(42,60,90,.35)'; c.lineWidth = 9 * e; c.beginPath(); c.moveTo(X, p.y + 3 * e); c.lineTo(X + 2 * e, p.y + 46 * e); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3.4 * e; c.beginPath(); c.ellipse(X, p.y, 17 * e, 4.6 * e, 0, 0, 7); c.stroke(); } c.restore(); }); };  // Beine stehen im Wasser: Ring und kurze Spiegelung
  const paar = (k, o = {}) => { // winzig am anderen Ufer: sie reden, beilaeufig
    fig(k, 'sommer', O.sommer[0] - .5, O.sommer[1], 10, { z: O.sommer[2], talk: 1, emo: 'sad', arms: [[0, 'down'], [.5, 'up'], [1.15, 'front'], [1.9, 'shrug']], schatten: 0, ...(o.a || {}) });
    fig(k, 'post', O.post[0] + .25, O.post[1], 190, { z: O.post[2], talk: k.t % 1.3 > .8 ? 1 : 0, emo: 'neutral', arms: [[0, 'down'], [1.0, 'cheeks']], schatten: 0, ...(o.b || {}) }); };
  let maskeC = null;
  const maske = (k) => k.screen(c => { if (!maskeC) { maskeC = new c.canvas.constructor(2000, 1160); const x = maskeC.getContext('2d'); x.fillStyle = '#140c30'; x.fillRect(0, 0, 2000, 1160); x.globalCompositeOperation = 'destination-out'; for (const X of [760, 1240]) { const g = x.createRadialGradient(X, 580, 455, X, 580, 490); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(X, 580, 490, 0, 7); x.fill(); } } c.drawImage(maskeC, -40 + Math.sin(k.t * 2.1) * 3, -40 + Math.cos(k.t * 1.7) * 3); });
  const schritt = (k, x, y, t) => { knall(k, x, y, .03, 60, [t], { weit: .8, flach: .32, r: .1, dauer: .7 }); k.sfx('creak', t, .22); k.sfx('tock', t, .2); };

  // Schwarzer Spalt im Steg (Kulisse, y um 7.05): mit der Farbe der Nachbarbohle zudecken; Verdeckung aus der Tiefe
  const spalt = k => k.draw(c => { const q = k.q3; if (!q.roh || !q.tiefe) return; q.tiefe(); const N = 90, px = (x, y) => { const p = k.p3(x, y, 0); return [p.x, p.y, p.z]; };
    for (let i = 0; i < N; i++) { const x0 = -.97 + i / N * 1.94, x1 = x0 + 1.94 / N + .004, m = px((x0 + x1) / 2, 7.05), n = px((x0 + x1) / 2, 6.8), X = m[0] | 0, Y = m[1] | 0; if (m[2] < .3 || X < 0 || Y < 0 || X > 1919 || Y > 1079 || q.z[Y * 1920 + X] < m[2] - .15) continue;
      const U = clamp(n[0] | 0, 0, 1919), W = clamp(n[1] | 0, 0, 1079), j = (W * 1920 + U) * 4; if (q.z[W * 1920 + U] < n[2] - .15) continue; const e = [px(x0, 6.95), px(x1, 6.95), px(x1, 7.13), px(x0, 7.13)]; c.beginPath(); e.forEach((p, a) => a ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = `rgb(${q.roh[j]},${q.roh[j + 1]},${q.roh[j + 2]})`; c.fill(); } });

  // ================= Der Reiher =================
  S(1, V, f('b1'), k => { spalt(k); k.mood('ruhig'); k.weg([0, .5, 'lin']); reiher(k); paar(k); irmi(k, { glas: 1, kopfzu: 112 }); kiste(k); k.sfx('chirp', .4, .4); });
  S([1, 'Tante'], V, f('b3'), k => { spalt(k); k.weg([.35, .7, 'lin']); k.schaerfe(3.2, 4); irmi(k, { glas: 1, emo: 'neutral', kopfzu: 104 }); k.sfx('tick', .9, .15); });
  S([1, 'auf'], V, f('b5'), k => { k.weg(0); reiher(k); maske(k); });
  // DU kommt von hinten ueber den Steg und tippt sie an. Sie hoert die Bohlen nicht.
  S([1, 'Wie'], V, f('b9'), k => { spalt(k); k.weg([0, .45, 'lin']); const T = .95, a = k.w('tippst') + .02, b = k.w('an') + .02;
    const p = k.kf([[a - .3, 0], [a, 1, 'io'], [a + .16, .55, 'io'], [b, 1, 'io'], [b + .2, .5, 'io']]), st = k.kf([[a - .06, 0], [a, 1], [a + .14, 0], [b - .06, 0], [b, 1], [b + .16, 0]]);
    irmi(k, { glas: 1, lean: -1.6 * st }); kiste(k);
    du(k, { welt: [[0, -.6, 6.3], [T, -.77, 8.0, 'lin']], blick: [[0, 98], [T - .25, 98], [T + .15, ZU_IRMI, 'io']], legs: [[0, 'walk'], [T, 'stand']], arms: [[0, 'walk'], [T - .02, { L: [.2, .95, 'relax'], R: [0, .06, 'point', 0, 'front', 0, .62 + .38 * p] }]], lean: -8 * p, emo: 'neutral', noblink: true, tiefe: k.t > T - .1 ? -.75 : 0 });
    schritt(k, -.65, 6.6, .12); schritt(k, -.75, 7.3, .5); schritt(k, -.86, 7.9, .9); k.sfx('tick', a, .15); k.sfx('tick', b, .15); });
  S([2, 'Sie', 2], V, f('b3'), k => { spalt(k); k.weg([.1, .55, 'sanft']); k.schaerfe(3.2, 4); const s = k.w('ab') - .22, g = k.w('guckt');
    irmi(k, { glas: 1, ab: s, seite: 'R', blick: [[0, 100], [g, 100], [g + .6, 124, 'io']], kopfzu: [[0, 100], [g - .1, 100], [g + .55, ZU_DU - 6, 'io']], emo: [[0, 'neutral'], [g + .15, 'smile']], look: [0, .12] }); du(k, { x: -1.0, y: 7.76, weich: 3.5 }); k.sfx('swish', s, .15); });
  S(3, V, f('b4'), k => { k.weg([0, .5, 'lin']); k.schaerfe(3.4, 4); const e = k.w('er') + .3; du(k, { x: -1.06, look: [[0, 0, 0], [e, 0, 0], [e + .12, .8, 0]], kopf: 0, emo: 'neutral', db: 60 }); irmi(k, { blick: 128, kopfzu: ZU_DU - 4, weich: 3 }); });
  S(4, V, f('b3'), k => { spalt(k); k.weg(.9); k.schaerfe(3, 4); irmi(k, { blick: 128, kopfzu: ZU_DU - 6, emo: 'deadpan', noblink: true, ab: -9, seite: 'R' }); });
  S([4, 'Wie'], V, f('b5'), k => { k.weg(0); reiher(k); const u = k.t / 1.5, p = k.p3(-14, 25, .3); k.prop('reiher_libelle', { at: [p.x - 900 + 1900 * u, p.y - 120 + Math.sin(k.t * 5) * 50, p.ppm], rot: 70 }); });

  // ================= Vom Voegelgucken =================
  S(5, V, { ...f('b9'), off: -.2 }, k => { spalt(k); k.weg([.45, .8, 'lin']); const a = k.w('ihren') + .1, m = k.w('Mann');  // Spur: sie spricht mit dem Fernglas vor den Augen, geradeaus uebers Wasser
    du(k, { blick: 40, kopf: [[0, 96], [m + .2, 96], [m + .7, 0, 'io']], emo: 'neutral', noblink: true }); kiste(k);
    irmi(k, { glas: 1, ab: a, blick: 100, kopfzu: [[0, SEE], [a + .3, SEE], [a + .9, ZU_DU - 22, 'io']], emo: 'neutral', noblink: true }); });
  S(6, V, f('b4'), k => { k.weg(.7); k.schaerfe(3.4, 4); du(k, { x: -1.06, emo: 'neutral', db: 60, arms: [[0, 'down'], [k.w('das') - .1, { L: [.2, .95, 'relax'], R: [.45, .42, 'open', 0, 'front', 0, .4] }]] }); irmi(k, { blick: 128, kopfzu: ZU_DU - 4, weich: 3 }); });
  S(7, V, f('b10'), k => { spalt(k); k.weg(0); k.schaerfe(3, 4); irmi(k, { blick: 150, kopfzu: ZU_DU - 8, emo: 'deadpan', noblink: true, arms: { L: [.02, .32, 'fist', 0, 'front', 0, .46], R: [.02, .32, 'fist', 0, 'front', 0, .46] }, ab: -9 }); });
  S([7, 'Vögelgucken'], V, { ...f('b5'), off: 1.4 }, k => { k.weg(0); k.mood('keine'); reiher(k); const p = k.p3(-14 + .43, 25, -.4 + 1.05); k.prop('reiher_libelle', { at: [p.x, p.y, p.ppm], sitzt: 1, rot: 52 }); });
  S([8, 'Frau'], V, f('b6'), k => { k.weg(0); k.mood('ruhig'); paar(k); });
  S([8, '=So'], V, f('b1'), k => { spalt(k); k.weg([.5, 1, 'lin']); reiher(k); paar(k); du(k, { blick: 97, kopf: [[0, 0], [1.2, 0], [1.7, -60, 'io']], arms: [[0, 'salute'], [1.35, 'down']], lean: 4 }); irmi(k, { kopfzu: SEE }); kiste(k); });

  // ================= Morgen, ja? =================
  S(9, V, f('b3'), k => { spalt(k); k.weg([.3, .55, 'sanft']); k.schaerfe(3.2, 4); const s = k.w('Schwan'), z = { L: [.02, .16, 'point', 0, 'front', 0, .98], R: BRUST.R };       // eine Hand haelt die Kanne, die andere zeigt kurz uebers Wasser; ihr Blick bleibt bei DU
    irmi(k, { blick: 124, kopfzu: ZU_DU - 6, look: [[0, 0, 0], [s - .35, 0, 0], [s - .25, -.9, 0], [s - .02, -.9, 0], [s + .06, 0, 0]], emo: 'smile', arms: [[0, BRUST], [s - .42, z]], hold: KANNE_R() }); du(k, { x: -1.0, y: 7.76, weich: 3.5 }); k.sfx('metal', .1, .12); });
  const HANDY = { L: [.2, .95, 'relax'], R: [-.1, .34, 'grip', 0, 'front', 0, .5] }, TASCHE = { L: [.2, .95, 'relax'], R: [-.02, .74, 'grip', 0, 'front', 0, .3] };
  S(10, V, f('b9'), k => { spalt(k); k.weg([.55, .8, 'lin']); const b = k.w('brummt'), a = b - .05; irmi(k, { blick: 118, kopfzu: ZU_DU - 22, emo: 'smile', arms: BRUST, hold: KANNE() }); kiste(k, null);
    knall(k, -.88, 8.02, .5, 60, [b - .1, b + .25], { weit: .2, r: .1, dauer: .5, m: 2.4 });  // Ringe an der Tasche, bleiben unter dem Kinn
    du(k, { blick: [[0, ZU_IRMI], [a, ZU_IRMI], [a + .7, 60, 'io']], pitch: [[0, 0], [a, 0], [a + .5, .9, 'io']], look: [0, k.t > a + .1 ? .8 : 0], arms: [[0, TASCHE], [a + .12, HANDY]], hold: { R: { p: 'e2_handy', s: .7, x: -8, y: -20, brummt: k.t < b + .5 } } }); for (const q of [0, .35]) k.sfx('rumble', b - .1 + q, .25); });
  S([10, 'Pelin'], V, f('b8'), k => { k.weg(0); k.schaerfe(1, 5); irmi(k, { blick: 130, kopfzu: ZU_DU, emo: 'smile', weich: 5, arms: BRUST, hold: KANNE() });
    const z = ['drei', 'neue', 'Aufträge'].map(w => k.w(w)); const n = z.reduce((s, q) => s + clamp((k.t - q) / .22), 0); for (const q of z) k.sfx('pop', q, .2);
    k.screen(c => { c.save(); c.translate(560, 640); c.rotate(-.05); c.scale(1.45, 1.45); const H = '#e9b48a'; tube(c, [40, 520], [90, 380], [70, 250], 150, H); for (let i = 0; i < 4; i++) tube(c, [-190, 40 + i * 62], [-176, 44 + i * 62], [-130, 46 + i * 62], 54, H); P.draw(c, 'reiher_handy', { n }); const d = Math.sin(k.t * 2) * 5; tube(c, [190, 330], [190, 220], [92 + d, 168 + d], 62, H); c.restore(); }); });
  S(11, V, f('b9'), k => { spalt(k); k.weg(.84); k.mood('keine'); du(k, { blick: 60, pitch: 1.2, look: [-.1, 1], db: 60, arms: HANDY, hold: { R: { p: 'e2_handy', s: .7, x: -8, y: -20 } } }); kiste(k, null);
    irmi(k, { blick: 118, kopfzu: ZU_DU - 22, emo: 'smile', noblink: true, arms: BRUST, hold: KANNE() }); });
  // Von hinten: DU geht tippend weg, an der Kamera vorbei. Sie schaut ihm nach, dann wieder nach vorn.
  S([11, 'ja'], V, { ...f('b1'), off: .6 }, k => { spalt(k); k.weg([.5, .7, 'lin']); reiher(k); irmi(k, { blick: 108, kopfzu: [[0, 190], [.35, 190], [.85, 104, 'io']], arms: BRUST }); kiste(k, null);
    du(k, { welt: [[0, -.62, 7.7], [1.2, -.42, 6.3, 'lin']], blick: -80, legs: 'walk', arms: { L: [-.12, .4, 'grip', 0, 'front', 0, .46], R: [-.1, .34, 'grip', 0, 'front', 0, .5] }, hold: { R: { p: 'e2_handy', s: .7, x: -2, y: -30 } }, pitch: 1.1, look: [0, 1] }); schritt(k, -.58, 7.4, .15); schritt(k, -.5, 6.8, .6); });
  // Sie schraubt auf (zwei Drehungen), hebt den oberen Becher ab und behaelt ihn. Die Kanne mit dem zweiten stellt sie weg.
  S([12, 'Thermoskanne'], V, f('b3'), k => { spalt(k); k.weg([.35, .7, 'lin']); k.schaerfe(3.2, 4); const h = k.w('auf') + .2, n = k.t > h, w = h + .5;
    const tw = k.kf([[.05, -1], [.35, 1, 'io'], [.5, -1, 'io'], [.85, 1, 'io']]), hoch = k.kf([[h - .02, 0], [h + .3, 1, 'io']]), hin = k.kf([[h + .3, 0], [h + .75, 1, 'io']]), weg = k.kf([[w, 0], [w + .5, 1, 'io']]), mi = (a, b, u) => a + (b - a) * u;
    irmi(k, { blick: 118, kopfzu: [[0, 128], [w, 128], [w + .5, 112, 'io']], pitch: [[0, 1.2], [w, 1.2], [w + .5, .5, 'io']], look: [-.2, 1], emo: 'neutral', arms: { L: [-.12, mi(.62, 1.1, weg), 'fist', 0, 'front', 0, mi(.42, .75, weg)], R: [mi(-.1 + .05 * tw, -.1, hin), mi(.2 - .2 * hoch, .3, hin), 'fist', 0, 'front', 0, mi(.6, .5, hin)] },
      hold: { ...KANNE(n ? 1 : 2, { x: 10, y: 62, rot: n ? 0 : 1.5 * tw }), ...(n ? { R: { p: 'reiher_becher', s: 1, voll: false, rot: 180 - 180 * hin, under: true, x: -4, y: 14 - 36 * hin } } : {}) } }); for (const q of [.1, .5]) k.sfx('squeak', q, .12); k.sfx('tock', h, .18); });
  S([12, 'Den'], V, f('b7'), k => { k.weg(0); kiste(k, 1, { welt: [KISTE[0], KISTE[1], .34] }); irmi(k, { blick: 100, emo: 'neutral', arms: { L: SCH.L, R: [.42, .67, 'fist', 0, 'front', 0, .57] }, hold: { R: { p: 'reiher_becher', s: .84, dampf: 1, under: true, x: -4, y: -20 } } }); k.sfx('tock', .04, .15); k.sfx('wind', .1, .08); });
};
