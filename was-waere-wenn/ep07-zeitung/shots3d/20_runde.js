// Kapitel 20 „runde“: DU traegt allein aus (du14n + Jules Tasche). Kinn, Knie, Zaehne; Herr Kranz versteht „Klappe halten“ falsch; siebzehn uebrig; die letzte muss in Nummer vierzig.
// Eigene Requisiten: runde_flaeche (echte 3D-Flaechen: Klappe, Kasten, Zeitung im Schlitz), runde_rolle (gefaltete Zeitung laengs, fuer Hand und Mund)
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 20), { A } = H, { P, shape, line, rr, ell, poly, shade, clamp, kf } = T, D = Math.PI / 180, T_SCHUH = require('../cast.js').du14n.shoes || '#ff8a3c';
  // ---------- Licht: wird im Lauf des Kapitels heller (#aab4e6 -> #dfe0fa) ----------
  let nr = 0; const N = 29, licht = () => { const u = clamp(nr++ / (N - 1)), m = (a, b) => Math.round(a + (b - a) * u).toString(16).padStart(2, '0'); return '#' + m(0xaa, 0xdf) + m(0xb4, 0xe0) + m(0xe6, 0xfa); };
  const Z = (at, f, fn, o = {}) => H.Z(at, f, fn, { tint: licht(), ...o });

  // ---------- Requisiten ----------
  P.reg('runde_flaeche', (c, o) => { for (const q of o.teile(o)) { if (q.linie) line(c, q.p, q.b || 5, q.f); else shape(c, poly(q.p), q.f, { lw: q.lw === undefined ? 6 : q.lw, sh: false }); } });
  P.reg('runde_rolle', (c, o) => { // gefaltete Zeitung, 34 x 9 cm, Ursprung Mitte
    shape(c, rr(-70, -19, 140, 38, 7), '#fbf3df', { lw: 7, shW: 9 }); line(c, [[-52, -8], [-6, -8]], 7, '#2a2140'); for (const y of [2, 10]) line(c, [[-54, y], [18, y]], 3, 'rgba(70,60,110,.45)'); shape(c, rr(28, -12, 30, 24, 3), '#ffd84a', { lw: 3.5, sh: false }); line(c, [[-70, 13], [66, 13]], 2.5, 'rgba(70,60,110,.35)');
    if (o.daumen) for (const d of [-1, 1]) shape(c, ell(d * 44, 14, 9, 13, d * .5), '#f3c6a0', { lw: 6, sh: false });
    if (o.zahn) for (const x of [-16, 0, 16]) shape(c, rr(x - 8, -25, 16, 15, 4), '#ffffff', { lw: 4, sh: false }); });
  P.reg('runde_arm', c => { // Jules Stapel auf dem Arm, unten die Vierzig (Ursprung = Unterkante Mitte)
    shape(c, rr(-92, -34, 184, 34, 5), '#fff8e6', { lw: 6, shW: 8 }); H.schrift(c, 'JULE', '40', 58, -6, 36, { bogen: false, f: '#3a3546' }); for (let i = 0; i < 6; i++) shape(c, rr(-84 + (i * 37 % 7 - 3) * 2, -46 - i * 13, 168, 14, 4), i % 2 ? '#fbf3df' : '#ebe0c8', { lw: 5, sh: false }); });
  // Stapel gross (wie e7_stapelnah), aber: raus zieht die Vierzig ganz aus dem Bild, sack 0..1 setzt den Rest satt auf den Tisch, Finger auf der Kante
  P.reg('runde_stapelnah', (c, o) => { const n = 17, d = 38, y0 = 300, x = (o.raus || 0) * 1800, sk = o.sack || 0, PA = '#f7f0e0', FALL = 80;
    shape(c, rr(-1100, y0 + d, 2200, 600, 0), '#cfc4ba', { lw: 9, sh: false });
    { const y = y0 - 42; shape(c, poly([[x - 640, y - 6], [x + 640, y - 6], [x + 654, y + d + 40], [x - 654, y + d + 40]]), '#fff8e6', { lw: 9, shW: 16 }); line(c, [[x - 620, y + 48], [x + 350, y + 48]], 4, 'rgba(90,60,120,.3)'); H.schrift(c, 'JULE', '40', x + 500, y + 68, 86, { bogen: false, f: '#3a3546' }); }
    const u = i => clamp(sk * 1.35 - i * .02), fall = i => u(i) * u(i) * FALL;
    for (let i = 1; i < n; i++) { const y = y0 - 44 - i * d + fall(i), X = (T.rnd(i + 2) - .5) * 26 + u(i) * (T.rnd(i + 9) - .5) * 70; shape(c, poly([[X - 620, y], [X + 620, y], [X + 632, y + d], [X - 632, y + d]]), i % 3 ? PA : '#ebe0c8', { lw: 8, shW: 12 }); line(c, [[X - 610, y + d * .5], [X + 616, y + d * .5]], 4, 'rgba(90,60,120,.3)'); }
    { const y = y0 - 18 - (n - 1) * d + fall(n); shape(c, poly([[-616, y], [620, y], [560, y - 92], [-548, y - 92]]), PA, { lw: 8, shW: 18 }); c.save(); c.font = '60px Lilita'; c.textAlign = 'center'; c.fillStyle = T.col('#2a2140'); c.fillText('MORGENBLATT', 0, y - 38); c.restore(); line(c, [[-470, y - 20], [480, y - 20]], 12, '#2a2140'); }
    if (o.hand) { c.save(); c.translate(x + 640 + (1 - (o.griff === undefined ? 1 : o.griff)) * 420, y0 - 38); P.draw(c, 'e7_hand', { art: 'halt', wer: o.hand }); c.restore(); } });
  P.reg('runde_rest', c => { for (let i = 0; i < 15; i++) { const x = (T.rnd(i + 5) - .5) * 26 + (i > 8 ? (i - 8) * 3.5 : 0); shape(c, rr(x - 72, -9 - i * 6, 144, 10, 3), i % 3 ? '#f7f0e0' : '#e8dcc2', { lw: 4, sh: false }); } c.save(); c.translate(24, -94); shape(c, poly([[-68, 0], [70, 0], [58, -28], [-54, -28]]), '#f7f0e0', { lw: 6, shW: 9 }); line(c, [[-40, -22], [44, -22]], 6, '#2a2140'); line(c, [[-46, -11], [50, -11]], 2.5, 'rgba(70,60,110,.4)'); c.restore(); });
  // Flaechen aus Weltpunkten; welt = Bezugspunkt fuer Tiefe und Verdeckung
  const flaechen = (k, welt, liste, o = {}) => k.prop('runde_flaeche', { welt, schatten: 0, dick: .3, ...o, teile: () => { const p0 = k.p3(...welt), s = p0.ppm / 400; return liste.map(q => ({ ...q, p: q.p.map(w => { const a = k.p3(...w); return [(a.x - p0.x) / s, (a.y - p0.y) / s]; }) })); } });
  const YF = 4.575, KL = .23; // Vorderseite der Kaesten, Laenge der Klappe
  const klappe = (k, x, grad, o = {}) => { const { h = 0, f = '#8e9dba', L = KL, b = .165, z = 1.235, tiefe = -.25 } = o, a = (typeof grad === 'object' ? kf(grad, k.t) : grad) * D, y1 = YF - .012 - L * Math.sin(a), z1 = z + h - L * .72 * Math.cos(a) + (a > Math.PI / 2 ? 0 : 0), zu = a < .12;
    flaechen(k, [x, YF, z + h], [...(zu ? [] : [{ p: [[x - b, YF, z + h], [x + b, YF, z + h], [x + b, YF, z + h - .13], [x - b, YF, z + h - .13]], f: '#2a2140', lw: 4 }]), { p: [[x - b, YF - .012, z + h], [x + b, YF - .012, z + h], [x + b, y1, z1], [x - b, y1, z1]], f: zu ? f : '#c6d1e6' }, { p: [[x - b, y1, z1], [x + b, y1, z1]], linie: 1, b: 9, f: '#2a2140' }, { p: [[x - b * .96, y1, z1], [x + b * .96, y1, z1]], linie: 1, b: 4, f: '#e3eaf5' }], { tiefe }); return { y1, z1 }; };
  // Zeitung, die im Schlitz steckt: von der Hand (y0, z0) bis in den Kasten; raus 1..0
  const steckt = (k, x, y0, z0, raus = 1, o = {}) => { const { h = 0, b = .11, tiefe = -.2, dx = 0 } = o, xa = x + dx * raus, ys = YF, zs = 1.165 + h, ya = ys + (y0 - ys) * raus, za = zs + (z0 - zs) * raus, d = .034; if (raus < .04) return;
    flaechen(k, [x, YF - .05, zs], [{ p: [[xa - b, ya, za + d], [xa + b, ya, za + d], [x + b, ys, zs + d], [x - b, ys, zs + d]], f: '#fffaf0' }, { p: [[xa + b, ya, za - d], [x + b, ys, zs - d * .8], [x + b, ys, zs + d * .8], [xa + b, ya, za + d]], f: '#f6ecd4' }, { p: [[xa + b, ya, za], [x + b, ys, zs]], linie: 1, b: 3, f: '#8a80a8' }, { p: [[xa + b, ya, za + d * .5], [x + b, ys, zs + d * .4]], linie: 1, b: 3, f: '#8a80a8' }, { p: [[x + b, ya + (ys - ya) * .12, za + d * .05 + (zs - za) * .12], [x + b, ya + (ys - ya) * .45, za + d * .05 + (zs - za) * .45]], linie: 1, b: 9, f: '#ffd84a' }], { tiefe }); };
  // ganzer grauer Kasten an freier Stelle, h = tiefer/hoeher als die anderen (Ansicht von rechts: d_rueck)
  const kasten = (k, x, h) => { const y0 = 4.585, y1 = 4.855, a = x - .2, b = x + .2, u = .85 + h, o = 1.325 + h, g = '#66769a', dk = '#4f5f86', r = [[y0 - .03, o], [y1 + .03, o], [y1 + .03, o + .03], [4.85, o + .115], [4.59, o + .115], [y0 - .03, o + .03]];
    flaechen(k, [x, 4.7, .14], [{ p: [[x + .05, 4.7, .14], [x + .05, 4.8, .14], [x + .05, 4.8, u + .02], [x + .05, 4.7, u + .02]], f: '#5f5a6e' }, { p: [[a, y0, u], [b, y0, u], [b, y0, o], [a, y0, o]], f: shade(g, -.12) }, { p: [[b, y0, u], [b, y1, u], [b, y1, o], [b, y0, o]], f: g }, { p: [[a - .03, y0 - .03, o], [b + .03, y0 - .03, o], [b + .03, 4.59, o + .115], [a - .03, 4.59, o + .115]], f: shade(dk, -.1) }, { p: r.map(([y, z]) => [b + .03, y, z]), f: dk }], { tiefe: -.1 }); };
  const nummer = (k, n, welt, s = 1.25) => k.prop('e7_nummer', { welt, n, s, schatten: 0, tiefe: -.2, dick: .3 });
  const turm = (k, h, m) => H.uhr(k, [62.22, -1.5, 14.18], h, m, 1.43, { art: 'zeiger' });
  const vierzig = k => klappe(k, .55, 0, { f: '#f2b632', tiefe: -.1 });
  const du = (k, w, b, o = {}) => H.du(k, w, b, { n: 'du14n', ...o, extra: { tasche: 1, voll: 1, ...(o.extra || {}) } });
  const an = (l, r) => ({ L: l, R: r });
  const KNIE = -88, VOR = (t = -.06, v = .8, s = -.12, h = 'grip') => an([s, t, h, 0, 'front', undefined, v], [s, t, h, 0, 'front', undefined, v]);
  const rolle = (o = {}) => H.halt('du14n', 'runde_rolle', { s: 1.25, ...o });

  // angezogenes Bein beim Storch, vor dem Rumpf (die Beine der Figur sind zu kurz, das Knie muss die Klappe tragen)
  const storch = u => function (c, i) { if (u <= 0) return; const e = u * u * (3 - 2 * u), m = (a, b) => a + (b - a) * e, h = [i.hip[0] + 8, i.hip[1] + 8], n = [i.hip[0] + m(12, 88), i.hip[1] + m(66, KNIE)], f = [i.hip[0] + m(8, 74), i.hip[1] + m(120, 40)]; T.tube(c, h, n, f, 56, '#8a7fd6');
    c.save(); c.translate(f[0], f[1] + 14); c.rotate(m(0, .32)); shape(c, k => { k.moveTo(-30, -22); k.lineTo(24, -22); k.quadraticCurveTo(38, -8, 64, -3); k.quadraticCurveTo(76, 4, 72, 14); k.lineTo(-32, 14); k.closePath(); }, T_SCHUH, { lw: 8, shW: 12 }); shape(c, rr(-34, 10, 112, 13, 7), '#ffffff', { lw: 7, sh: false }); line(c, [[6, -15], [22, 4]], 7, '#ffffff'); c.restore(); };

  // ---------- 1: Zwei Haende fuer die Zeitung, eine fuer die Klappe ----------
  Z(1, 'ST.d_drueb', k => { k.sfx('wind', 0, .12);
    du(k, [[0, 2.1, -4.4], [1.1, 1.15, -4.4, .14, 'lin']], 180, { legs: [[0, 'walk'], [1.1, 'stand']], arms: { L: [.18, .93, 'relax'], R: [-.05, .5, 'grip', 0, 'front', undefined, .6] }, hold: { R: rolle({ rot: 20 }) } });
  }, { mood: 'spannung', weg: [0, .35, 'lin'], cam: [1000, 560, 1.2] });
  Z([1, 'Zwei'], 'ST.d_kasten', k => { k.sfx('paper', .1, .35); klappe(k, 9, 0); nummer(k, 1, [9, 4.55, .985]);
    const e = k.w('eine'), kl = k.w('Klappe'); du(k, [8.15, 4.25], -48, { arms: VOR(.36, .62, -.08), look: [[0, .1, .9], [e, .1, .9], [e + .2, .9, .1], [kl, .9, .1], [kl + .25, -.9, .2]], pitch: [[0, .35], [e, .35], [e + .3, 0]], noblink: true, front(c, i) { const a = i.aL.h, b = i.aR.h, z = H.mass('du14n').U * 1.3; c.save(); c.translate((a[0] + b[0]) / 2 + 8, (a[1] + b[1]) / 2 - 4); c.rotate(-.05 + Math.sin(k.t * 2.4) * .02); c.scale(z, z); P.draw(c, 'runde_rolle', { daumen: 1 }); c.restore(); } });
  }, { weg: [0, .3, 'lin'], scharf: [3.2, 4] });
  // Kinn
  Z([1, 'Du'], 'ST.d_rueck', k => { const t1 = k.w('Kinn'), z = [[0, 10], [t1 - .25, 10], [t1, 62]]; k.sfx('flap', t1 - .05, .4); nummer(k, 3, [9.215, 4.72, 1.03]);
    klappe(k, 9, z); steckt(k, 9, 4.38, .95, kf([[0, 1.2], [t1, 1.15], [t1 + .3, .85]], k.t));
    du(k, [9, 4.06], 90, { tilt: [[0, 4], [t1 - .25, 4], [t1, -18]], arms: VOR(.12, .74), pitch: [[0, .5], [t1 - .25, .5], [t1, -.5]], lean: [[0, 0], [t1 - .25, 0], [t1, 5]], look: [.4, .8], noblink: true });
  }, { weg: [.2, .3, 'lin'], cam: [1240, 590, 1.2] });
  // Knie: Storch
  Z([1, 'Du', 2], 'ST.d_rueck', k => { const t1 = k.w('Knie'); k.sfx('squeak', t1 - .02, .25); kasten(k, 7.9, -.36); nummer(k, 6, [8.135, 4.72, .67]);
    klappe(k, 7.9, [[0, 8], [t1 - .1, 8], [t1 + .1, 80]], { h: -.36, tiefe: -.5, L: .29, z: 1.25 });
    du(k, [7.9, 4.2], 90, { hold: { L: rolle({ rot: -20 }) }, legs: [[0, 'stand'], [t1 - .2, 'high']], arms: VOR(-.16, .74), lean: [[0, 4], [t1 - .2, 4], [t1 + .1, -12]], look: [.5, 1], pitch: .3, noblink: true, front: storch(clamp((k.t - t1 + .2) / .28)) });
  }, { weg: .5, cam: [1120, 660, 1.2] });
  // Zaehne
  Z([1, 'Ab'], 'ST.d_rueck', k => { const t1 = k.w('Zähne'); k.sfx('metal', t1, .3); nummer(k, 9, [9.215, 4.72, 1.03]);
    klappe(k, 9, [[0, 0], [t1 - .2, 0], [t1, 88]]); steckt(k, 9, 4.38, .94, kf([[0, 1.25], [t1, 1.15], [t1 + .3, .9]], k.t));
    du(k, [9, 4.0], 90, { emo: [[0, 'neutral'], [t1 - .12, 'strain']], arms: VOR(.05, .74), lean: [[0, 0], [t1 - .25, 0], [t1, 4]], look: [.5, .2], noblink: true });
  }, { weg: .42, cam: [1180, 600, 1.12] });

  // ---------- 2: zehn vor sechs ----------
  Z(2, 'ST.d_turm', k => { k.sfx('tick', .35, .5); turm(k, 5, kf([[0, 49], [.35, 49], [.45, 50, 'back']], k.t)); }, { weg: .5, cam: [[0, 960, 540, 1.02], [1.3, 960, 540, 1.06, 'lin']] });
  Z([2, 'noch'], 'ST.d_e7d_lang', k => { k.sfx('tick', .2, .3); turm(k, 5, 50); vierzig(k); du(k, [[0, 3.4, -.2, 0], [k.d, 3.6, 1.8, 0, 'lin']], 84, { legs: 'walk', arms: 'walk' }); }, { weg: [0, .3, 'lin'], cam: [1080, 560, 1.12] });

  // ---------- 3 bis 7: Herr Kranz ----------
  const kranz = (k, w, b, hw, o = {}, ho = {}) => { const hu = () => H.hund(k, hw, b, ho); const z = p => k.p3(...(Array.isArray(p[0]) ? kf(p, k.t) : p)).z; const vorn = z(hw) < z(w); if (!vorn) hu(); const r = A(k, 'kranz', w, b, o); if (vorn) hu(); return r; };
  Z(3, 'ST.d_e7d_lang', k => { turm(k, 5, 51); vierzig(k); kranz(k, [[0, 2.7, 4.05, .14], [k.d, 1.6, 4.05, .14, 'lin']], 180, [[0, 4.7, 3.4, .14], [k.d, 3.6, 3.4, .14, 'lin']], { legs: 'walk', arms: an([.18, .93, 'relax'], [.12, .66, 'grip', 0, 'front', undefined, .3]) }); }, { weg: [.3, .6, 'lin'], cam: [980, 560, 1.08] });
  Z(4, 'ST.d_e7d_lang', k => { const w2 = k.w('Strolch', 2); k.sfx('bark', k.d - .75, .18); turm(k, 5, 51); vierzig(k);
    kranz(k, [[0, .35, 4.0, .14], [.5, 0, 4.0, .14, 'aus']], 180, [[0, 2.3, 3.2, .14], [.5, 1.95, 3.2, .14, 'aus']], { legs: [[0, 'walk'], [.5, 'stand']], arms: [[0, an([.18, .93, 'relax'], [.12, .66, 'grip', 0, 'front', undefined, .3])], [w2 - .15, an([.18, .93, 'relax'], [.3, .22, 'grip', 0, 'front', undefined, .5])]], look: [[0, -.3, 0], [w2 - .2, .5, -.1]], emo: 'worried', noblink: true });
  }, { weg: [.6, .85, 'lin'] });
  Z(5, 'ST.d_kasten', k => { k.sfx('paper', .1, .2); const f = k.w('Können') - .1, HAND = [-.05, .3, 'grip', 0, 'front', undefined, .72]; klappe(k, 9, 0); nummer(k, 20, [9, 4.55, .985]);
    du(k, [9.75, 4.2], 200, { arms: [[0, 'eat'], [.28, an([.18, .93, 'relax'], HAND)], [f, an([.35, .1, 'palm', -.12, 'front', undefined, .7], HAND)], [k.w('Klappe') - .1, an([.6, .06, 'point', 0, 'front', undefined, .72], HAND)]], hold: { R: rolle({ rot: -8, y: kf([[0, -46], [.28, -46], [.55, 0]], k.t), zahn: k.t < .36 }) }, look: [[0, -.6, 0], [1, -.6, 0], [k.w('Klappe') - .15, -.9, .7], [k.w('halten') - .1, -.7, 0]], noblink: true });
  }, { off: -.33, weg: .5 });
  // Kranz: zwei Finger senkrecht vor dem geschlossenen Mund (eigener Arm vor dem Koerper, der echte ist dahinter versteckt)
  const R2 = require('../../engine/rig2.js'), pst = (u, pitch) => function (c, i) { const e = u * u * (3 - 2 * u), m = (a, b) => a.map((v, q) => v + (b[q] - v) * e), W = (this.dreh || 0) + (this.kopf || 0), ks = i.B.hr / 150, p = R2.kugel(R2.gesicht(W), 156)(0, 74), sh = i.aL.s, mu = [i.head[0] + p[0] * ks, i.head[1] + (p[1] + pitch * 20) * ks], h = m([sh[0] - 12, sh[1] + 216], [mu[0] - 18, mu[1] + 72]), el = m([sh[0] - 22, sh[1] + 112], [sh[0] + 4, sh[1] + 116]), a = Math.atan2(h[1] - el[1], h[0] - el[0]);
    T.tube(c, sh, el, h, 46, '#d9a321'); c.save(); c.translate(h[0], h[1]); c.rotate(a); shape(c, rr(-6, -25, 18, 50, 7), '#b98516', { lw: 7, sh: false }); c.restore(); T.hand(c, e > .5 ? 'peace' : 'relax', h[0] + Math.cos(a) * 14, h[1] + Math.sin(a) * 14, e > .5 ? -Math.PI / 2 : a, 1, .88, '#ecc3a0'); };
  Z(6, 'ST.d_e7d_renn', k => { const tz = k.w('zu'), tn = k.w('nickt'); k.sfx('click', tz + .05, .35);
    du(k, [10.75, 3.95], 195, { arms: { L: [.18, .93, 'relax'], R: [-.05, .45, 'grip', 0, 'front', undefined, .6] }, hold: { R: rolle({ rot: -8 }) }, look: [-.6, -.2] });
    const pi = [[0, 0], [tn - .05, 0], [tn + .17, 1.25], [tn + .4, 0], [tn + .55, .7], [tn + .72, 0]];
    A(k, 'kranz', [9.55, 3.5], -32, { emo: [[0, 'surprised'], [tz, 'neutral']], arms: an([-.12, .99, 'relax', 0, 'back', undefined, -.05], [.12, .7, 'grip', 0, 'front', undefined, .3]), pitch: pi, lean: [[0, 0], [tn - .05, 0], [tn + .17, 5], [tn + .4, 0]], look: [.6, 0], noblink: true, front: pst(clamp((k.t - tz - .12) / .32), kf(pi, k.t)) });
  }, { weg: .5, cam: [900, 520, 1.12] });
  Z([6, 'Und'], 'ST.d_rueck', k => { vierzig(k); const te = k.d - .75;
    A(k, 'kranz', [[0, 7.0, 3.55, .14], [k.d, 5.2, 3.6, .14, 'lin']], 180, { legs: 'walk', arms: an([.18, .93, 'relax'], [.12, .66, 'grip', 0, 'front', undefined, .3]) });
    H.hund(k, [[0, 8.7, 3.1, .14], [te, 7.6, 3.15, .14, 'lin']], [[0, 180], [te - .05, 180], [te + .3, 258]], { mode: k.t < te ? 'lauf' : 'stand', kopf: [[0, 0], [te, 0], [te + .35, 62]] });
  }, { weg: [0, .15, 'lin'], cam: [900, 620, 1.12] });
  Z(7, 'ST.d_kasten', k => { const e = k.we('Briefkasten'); klappe(k, 9, 0); nummer(k, 20, [9, 4.55, .985]);
    du(k, [9.7, 4.12], 190, { arms: [[0, an([.45, .4, 'palm', 0, 'front', undefined, .7], [-.05, .5, 'grip', 0, 'front', undefined, .6])], [e - .05, 'down']], hold: { R: rolle({ rot: -8 }) }, look: [[0, -.7, -.1], [e - .05, -.7, -.1], [e + .2, -.2, .8]], lean: [[0, -4], [e, -4], [e + .35, 3]], crouch: [[0, 0], [e, 0], [e + .35, .14]], emo: [[0, 'neutral'], [e + .15, 'tired']], noblink: true });
  }, { weg: .15 });

  // ---------- 8 bis 10: drei schnell, dann der Stapel ----------
  const nr23 = k => { klappe(k, 9, 0); nummer(k, 23, [9, 4.55, .985]); };
  const schnell = (at, n, x, u, art) => Z(at, n === 23 ? 'ST.d_kasten' : 'ST.d_e7d_renn', k => { const t1 = .42; k.sfx('flap', t1 + .3, .4); nummer(k, n, [x, 4.55, .985]); klappe(k, x, [[0, 0], [.12, 0], [t1 - .1, 75], [t1 + .3, 75], [t1 + .38, 0, 'lin']]);
    const los = k.d - .42, ab = n === 23 ? .68 : .85; du(k, [[0, x + 1.3, 4.0], [.3, x + ab, 4.15, 'aus'], [los, x + ab, 4.15], [k.d, x - .3, 3.7, 'an']], n === 22 ? undefined : 170, { ...(n === 22 ? { dreh: -76 } : {}), legs: [[0, 'run'], [.3, 'stand'], [los, 'run']], arms: [[0, VOR(-.02, .7)], [t1 - .05, VOR(-.12, .92)], [t1 + .32, 'down'], [los, 'run']], hold: k.t < t1 + .12 ? { R: rolle({ rot: 6 }) } : undefined, emo: art }); if (k.t >= t1 + .12) steckt(k, x, 4.22, 1.08, kf([[0, 1], [t1 + .12, 1], [t1 + .28, 0, 'lin']], k.t), { dx: .24, b: n === 23 ? -.09 : .09, tiefe: -.7 });
  }, { weg: u, ...(n === 23 ? {} : { cam: [880, 500, 1.15] }) });
  schnell(8, 21, 15.4, .04, 'neutral'); schnell([8, 'Zweiundzwanzig'], 22, 9, .5, 'determined'); schnell([8, 'Dreiundzwanzig'], 23, 9, .5, 'determined');
  const faecher = (k, x, y, weg, o = {}) => k.prop('e7_stapel', { welt: [x, y, .14], art: 'faecher', n: 17, weg, breit: .5, ...o });
  Z([8, 'Dann'], 'ST.d_e7d_renn', k => { const t1 = k.w('rutscht'); nr23(k); k.sfx('slide_down', t1, .3); for (const i of [0, 1, 2]) k.sfx('paper', t1 + .25 + i * .16, .3);
    const tv = t1 + .15, weg = [[0, 10.34, 3.45], [t1 + .14, 10.3, 3.45], [t1 + .4, 9.98, 3.42], [t1 + .85, 9.75, 3.35, 'aus']], hoch = [[0, .41], [t1, .41], [t1 + .16, .6, 'aus'], [t1 + .38, 0, 'in']], gr = [[0, .8], [t1 + .1, .8], [t1 + .3, 1]]; // erst hinter der Tasche (mid), dann davor
    const innen = c => { if (k.t < t1 || k.t >= tv) return; const p0 = k.p3(10.25, 3.75, .14), z = p0.ppm / 400 / H.mass('du14n').U, [x, y] = kf(weg, k.t), p = k.p3(x, y, .14 + kf(hoch, k.t)); c.save(); c.translate((p.x - p0.x) / z, (p.y - p0.y) / z); c.scale(p.ppm / 400 / z * .8, p.ppm / 400 / z * .8); P.draw(c, 'e7_stapel', { art: 'faecher', n: 17, weg: 0 }); c.restore(); };
    du(k, [10.25, 3.75], 190, { mid: innen, extra: { voll: k.t < t1 + .06 ? 1 : 0 }, arms: [[0, 'down'], [t1 + .12, an([.6, .5, 'open', 0, 'front', undefined, .4], [.6, .5, 'open', 0, 'front', undefined, .4])]], look: [[0, -.3, 0], [t1 + .1, -.3, .9]], lean: [[0, 0], [t1 + .2, 7]], emo: [[0, 'neutral'], [t1 + .1, 'worried']], noblink: true });
    if (k.t >= tv) k.prop('e7_stapel', { welt: weg.map(([t, x, y, ...e]) => [t, x, y, .14, ...e]), s: gr, rot: [[0, 0], [tv, 0], [t1 + .27, -16], [t1 + .38, 0]], hoch, art: 'faecher', n: 17, weg: [[0, 0], [t1 + .34, .05], [t1 + .85, 1, 'out']], breit: .5 });
  }, { weg: .5, cam: [900, 590, 1.1] });
  Z(9, 'ST.d_e7d_renn', k => { const w = k.w('siebzehn'); nr23(k); faecher(k, 9.75, 3.35, 1); H.einblend(k, '17', w, 1, { at: [430, 250], size: 190 });
    du(k, [10.35, 3.7], 200, { extra: { voll: 0 }, legs: 'kneel', arms: an([.05, .62, 'open', 0, 'front', undefined, .55], [.05, .62, 'open', 0, 'front', undefined, .55]), look: [[0, -.5, .8], [w, -.5, .8], [w + .4, .3, .9]], pitch: .5 });
  }, { mood: 'pause', weg: .5, cam: [980, 700, 1.2] });
  Z([9, 'Noch', 2], 'ST.d_turm', k => { k.sfx('tick', .12, .5); k.sfx('tock', .62, .4); turm(k, 5, 58); }, { weg: .5, cam: [[0, 930, 530, 1.08], [1.3, 890, 515, 1.2, 'lin']] });
  Z(10, 'ST.d_rueck', k => { vierzig(k); const st = k.w('stehen');
    k.prop('e7_stapel', { welt: [8.0, 4.15, .14], art: 'stapel', n: 17, s: 1.5, breit: .3 });
    du(k, [8.05, 3.6], 78, { extra: { voll: 0 }, legs: 'kneel', arms: an([.0, .7, 'open', 0, 'front', undefined, .75], [.0, .7, 'open', 0, 'front', undefined, .75]), look: [[0, .3, .9], [st, .3, .9], [st + .25, -.3, -.1]], pitch: [[0, .5], [st, .5], [st + .3, 0]], noblink: true });
  }, { weg: [0, .1, 'lin'], cam: [[0, 1030, 670, 1.1], [1.4, 1050, 690, 1.18, 'lin']] });

  // ---------- 11: Jules Satz ----------
  H.Z(11, 'TO.a_prof', k => { klappe(k, .55, 0, { f: '#f2b632', tiefe: -.1 });
    const r = H.jule(k, [-.35, 4.0], -52, { extra: { pflaster: 1, ringe: .2 }, arms: an([-.06, .52, 'open', 0, 'front', undefined, .6], [-.06, .52, 'open', 0, 'front', undefined, .6]), look: [.1, .1] });
    k.draw(c => { const z = r.ppm / 400; c.save(); c.translate((r.handL[0] + r.handR[0]) / 2, (r.handL[1] + r.handR[1]) / 2 + 6); c.scale(z, z); P.draw(c, 'runde_arm'); c.restore(); });
    k.screen(c => { const g = c.createRadialGradient(960, 520, 420, 960, 540, 1150); g.addColorStop(0, 'rgba(255,240,222,.24)'); g.addColorStop(1, 'rgba(255,244,232,.95)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
  }, { weg: .5, tint: null });
  Z([11, 'liegt'], 'ST.d_e7d_renn', k => { nr23(k); k.prop('e7_stapel', { welt: [9.5, 3.55, .14], art: 'stapel', n: 17, s: 1.5, breit: .3 });
    du(k, [10.3, 3.45], 205, { extra: { voll: 0 }, legs: 'kneel', arms: an([.05, .62, 'open', 0, 'front', undefined, .7], [.2, .8, 'relax']), look: [[0, .2, -.2], [.5, .2, -.2], [.9, -.6, .9]], pitch: [[0, 0], [.5, 0], [1, .4]] });
  }, { weg: .5, cam: [960, 640, 1.14] });
  Z(12, 'ST.d_rueck', k => { vierzig(k); k.prop('e7_stapel', { welt: [8.8, 4.15, .14], art: 'stapel', n: 17, s: 1.5, breit: .3 });
    du(k, [8.85, 3.6], 60, { extra: { voll: 0 }, legs: 'kneel', arms: an([.0, .7, 'open', 0, 'front', undefined, .75], [.0, .7, 'open', 0, 'front', undefined, .75]), look: [.2, .9], pitch: .4, noblink: true });
  }, { weg: [0, .03, 'lin'], cam: [[0, 1100, 760, 1.17], [1.1, 1100, 760, 1.2, 'lin']] });
  H.bild(13, k => { H.voll(k, 'runde_stapelnah', { y: 560, s: 1.05 }); }, { grund: '#aeb4dc', cam: [[0, 960, 540, 1.0], [1.4, 985, 560, 1.05, 'lin']] }); licht();
  H.bild(14, k => { const t1 = k.w('ziehst') + .1, t2 = k.w('raus'), ab = t2 + .5; k.sfx('swish', t2, .35); k.sfx('paper', t1, .25); k.sfx('thud', ab + .06, .25);
    H.voll(k, 'runde_stapelnah', { y: 560, s: 1.05, hand: 'du', griff: [[0, 0], [t1, 1, 'aus']], raus: [[0, 0], [t1 + .1, 0], [t2, .09], [ab, 1, 'in']], sack: [[0, 0], [ab - .1, 0], [ab + .12, 1, 'lin']] });
  }, { grund: '#aeb4dc', mood: 'gross', cam: [[0, 985, 560, 1.05], [2.75, 960, 590, 1.12, 'lin']] }); licht();

  // ---------- 14: rennen ----------
  Z([14, 'Den'], 'ST.d_rueck', k => { const lo = .55; k.sfx('whoosh', k.w('rennst'), .3); vierzig(k); k.prop('runde_rest', { welt: [6.75, 4.0, .14], s: 1.4, breit: .3 });
    du(k, [[0, 6.6, 3.4], [lo, 6.6, 3.4], [k.d + .34, 10.6, 2.4, 'an']], [[0, 60], [.1, 60], [.6, 0]], { extra: { voll: 0 }, legs: [[0, 'kneel'], [.15, 'stand'], [lo, 'run']], arms: [[0, 'down'], [lo, 'run']], hold: { L: rolle({ rot: 10 }) }, emo: 'determined', noblink: true });
  }, { weg: [0, .1, 'lin'], cam: [860, 560, 1.05] });
  Z([14, 'Vorbei'], 'ST.d_e7d_renn', k => { k.sfx('whoosh2', .1, .3); du(k, [[0, 12.8, 3.6], [k.d, 9.0, 3.6, .14, 'lin']], undefined, { dreh: -84, extra: { voll: 0 }, legs: 'run', arms: 'run', hold: { R: rolle({ rot: 10 }) }, emo: 'determined' }); }, { weg: [.3, .62, 'lin'], cam: [960, 470, 1.15] });
  Z([14, 'leeren'], 'ST.d_e7d_renn', k => { du(k, [[0, 6.9, 3.1], [k.d, 5.0, 3.1, .14, 'lin']], undefined, { dreh: -80, extra: { voll: 0 }, legs: 'run', arms: 'run', hold: { R: rolle({ rot: 10 }) }, emo: 'determined' }); }, { weg: [.8, .95, 'lin'], cam: [900, 450, 1.2] });
  Z(15, 'ST.d_turm', k => { turm(k, 5, kf([[0, 59], [.2, 59], [.32, 60, 'back']], k.t)); k.sfx('tock', .22, .4); H.schlag(k, 1, k.w('Eins')); }, { weg: .5, cam: [[0, 960, 540, 1.02], [2.5, 960, 540, 1.1, 'lin']] });
};
