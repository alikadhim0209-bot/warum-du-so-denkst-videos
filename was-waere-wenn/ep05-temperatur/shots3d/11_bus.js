// Kapitel 11 - Bus. Haltestelle Marktweg, minus acht Grad, DU auf 45. Fahrten: sets/fahrten/e5_bushalt.py b1-b4.
// Alle rutschen wortlos an DU heran, bis eine Traube steht. Orte in Q(seite, tiefe): Meter rechts / hinter DU, gesehen von der Strasse (b1, b2, b4 blicken fast gleich).
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), { P, shape, line, rr, ell, smooth, tube, shade, INK } = T, R = require('../../engine/rig');
  const DU = [.4, .3], Q = (s, d, z = 0) => [DU[0] + .8 * s + .6 * d, DU[1] - .6 * s + .8 * d, z];
  const FAUST = '#ff8fb0', WEICH = [3.1, 5];

  // ---------- Requisiten ----------
  const hundekopf = (c, f, d, zu) => {
    shape(c, ell(0, 0, 56, 50), f, { shW: 20 }); shape(c, smooth([[-14, -4], [-58, -2], [-76, 16], [-60, 36], [-12, 36]]), '#fff1dc', { lw: 8, shW: 10 }); shape(c, ell(-72, 8, 13, 10), INK, { lw: 0, sh: false });
    shape(c, smooth([[22, -44], [54, -30], [58, 26], [36, 38], [16, -8]]), d, { lw: 8, shW: 12 });
    if (zu > .5) { c.beginPath(); c.arc(-22, -14, 11, .25, 2.9); c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); } else { c.beginPath(); c.arc(-22, -13, 8, 0, 7); c.fillStyle = INK; c.fill(); }
    line(c, [[-60, 24], [-44, 28], [-28, 22]], 5); };
  // Hund im Sitzen, lehnt nach links; zu 0..1 Augen, waerme 0..1 (Schwanz)
  P.reg('bus_hund', (c, o, t) => { const f = '#e0a25a', d = shade(f, -.3), zu = o.zu || 0, w = Math.sin(t * 5) * .22 * zu; c.save(); c.rotate((o.lehn || 0) * Math.PI / 180);
    c.save(); c.translate(66, -20); c.rotate(w); tube(c, [0, 0], [40, 2], [62, -24], 20, f); c.restore();
    shape(c, smooth([[-34, -150], [10, -158], [46, -110], [76, -46], [66, -4], [10, 0], [-34, -6], [-46, -70]]), f, { shW: 26 }); shape(c, smooth([[18, -58], [56, -66], [80, -30], [62, 0], [14, 0]]), f, { lw: 7, shW: 14 });
    for (const x of [-34, -6]) { tube(c, [x, -84], [x - 2, -44], [x - 4, -12], 25, f); shape(c, rr(x - 24, -20, 38, 20, 10), f, { lw: 7, shW: 8 }); }
    shape(c, smooth([[-44, -146], [-4, -140], [36, -148], [40, -122], [0, -112], [-44, -120]]), '#e2263c', { lw: 7, shW: 8 });
    c.translate(-10, -186 + (o.kopf || 0) * 4); c.rotate((o.kopf || 0) * Math.PI / 180); hundekopf(c, f, d, zu); c.restore(); });
  // derselbe Hund auf vier Beinen, geht nach links; geht 0..1
  P.reg('bus_hund_geht', (c, o, t) => { const f = '#e0a25a', d = shade(f, -.3), g = o.geht === undefined ? 1 : o.geht, ph = t * 11, bein = (x, p, far) => { const a = Math.sin(ph + p) * 24 * g, h = Math.max(0, Math.cos(ph + p)) * 9 * g; tube(c, [x, -84], [x + a * .4 + 3, -48], [x + a, -14 - h], 25, far ? d : f); shape(c, rr(x + a - 22, -20 - h, 38, 20, 10), far ? d : f, { lw: 7, shW: 8 }); };
    c.translate(0, -Math.abs(Math.sin(ph)) * 4 * g); c.save(); c.translate(112, -112); c.rotate(Math.sin(t * 9) * .18); tube(c, [0, 0], [32, -14], [40, -50], 20, f); c.restore();
    bein(-20, Math.PI, 1); bein(98, 0, 1); shape(c, smooth([[-58, -146], [-10, -142], [60, -134], [116, -128], [128, -92], [108, -62], [20, -54], [-44, -62], [-64, -100]]), f, { shW: 24 }); bein(-40, 0); bein(80, Math.PI);
    c.save(); c.translate(-48, -4); c.rotate(-.12); shape(c, smooth([[-44, -146], [-4, -140], [36, -148], [40, -122], [0, -112], [-44, -120]]), '#e2263c', { lw: 7, shW: 8 }); c.restore();
    c.translate(-62, -188); hundekopf(c, f, d, 0); });
  // Jules Handschuh, zeigt nach links
  P.reg('bus_zeig', (c, o) => { shape(c, rr(150, -78, 620, 160, 26), '#2f8fb0', { lw: 12, shW: 34 }); shape(c, rr(112, -88, 74, 180, 26), '#bfe6e2', { lw: 12, shW: 20 });
    shape(c, smooth([[-190, -46], [-176, -70], [-60, -72], [10, -82], [110, -72], [124, 0], [110, 74], [20, 84], [-46, 62], [-60, -14], [-176, -22]]), FAUST, { lw: 12, shW: 30 });
    for (const y of [2, 34]) line(c, [[-52, y], [-12, y - 4], [6, y + 6]], 8, shade(FAUST, -.35)); shape(c, smooth([[-34, -20], [20, -34], [56, -14], [40, 12], [-20, 8]]), FAUST, { lw: 10, shW: 12 }); });
  // Faust haelt das Thermometer unten
  P.reg('bus_faust', (c, o) => { shape(c, rr(-86, 120, 172, 320, 26), '#3f4f8c', { lw: 12, shW: 30 }); shape(c, rr(-96, 104, 192, 56, 18), '#34427a', { lw: 12, shW: 16 }); shape(c, smooth([[-88, -84], [0, -96], [84, -84], [98, 20], [78, 110], [-78, 110], [-100, 20]]), o.f, { lw: 12, shW: 30 });
    for (const [y, b] of [[-72, 172], [-26, 184], [20, 176], [64, 156]]) shape(c, rr(-92, y - 24, b, 50, 25), o.f, { lw: 10, shW: 12 }); });
  // Bus mit Fahrer am Steuer (Koordinaten wie e5_bus); er sieht zur offenen Tuer, wenn guck 1
  P.reg('bus_wagen', (c, o, t) => { P.draw(c, 'e5_bus', o, t); const g = o.guck || 0; c.save(); c.beginPath(); c.moveTo(1136, -1004); c.lineTo(1326, -1004); c.lineTo(1393, -566); c.lineTo(1136, -566); c.closePath(); c.clip();
    c.fillStyle = '#6f7fa8'; c.fillRect(1130, -1010, 280, 460); c.translate(1250, -410); c.scale(.69, .69);
    R.drawChar(c, require('../cast').busfahrer, { v2: 1, ruhig: true, dreh: 70 - 105 * g, kopf: 0, legs: 'stand', arms: { L: [-.1, .5, 'grip', 0, 'front'], R: [-.1, .5, 'grip', 0, 'front'] }, emo: 'tired', look: [0, 0] }, t); c.restore();
    c.save(); c.globalAlpha = .5; line(c, [[1330, -960], [1366, -700]], 20, 'rgba(255,255,255,.6)'); c.restore(); });

  // ---------- Leute ----------
  const zittern = (k, i, a = 1) => Math.sin(k.t * 34 + i * 2) * .9 * a;
  const du = (k, o = {}, w = DU) => H.A(k, 'du13w', w, o.zu ? undefined : -100, { wert: 45, zahl: true, emo: 'deadpan', noblink: true, ...o });
  const jule = (k, w, o = {}) => H.A(k, 'julew', w, o.zu ? undefined : -100, { emo: 'tired', sp: { handschuh: FAUST, handS: .8 }, ...o });
  const leute = (k, n, w, o = {}) => H.A(k, n, w, o.zu ? undefined : -100, { emo: 'neutral', ...o });
  const hund = (k, w, o = {}) => k.prop('bus_hund', { welt: w, s: .92, ...o });
  const hauch = (k, f, gr = 1, takt) => H.atem(k, gr === 1 ? f : { ...f, r: f.r * gr }, takt ? { takt } : {});
  // Arme: wer links von DU steht, greift mit der rechten Bildhand seinen Aermel; wer rechts steht, umgekehrt
  const GL = { R: [.62, .62, 'grip', 0, 'front', undefined, .35], L: [-.45, .62, 'grip', 0, 'front'] }, GR = { L: GL.R, R: GL.L };
  // Schal bis unter die Nase (Kopfmasse, Radius 150); ab 0..1 = heruntergezogen
  const hoch = (k, ab = 0) => c => { c.save(); c.translate(0, ab * 122); c.scale(1 - .58 * ab, 1 - .5 * ab); for (const [y, f, b] of [[142, '#6a5bd0', 128], [108, '#ffcf4a', 150], [72, '#e2453a', 158]]) { shape(c, p => { p.moveTo(-b, y - 24); p.quadraticCurveTo(0, y + 12, b, y - 24); p.quadraticCurveTo(b + 16, y + 4, b - 6, y + 26); p.quadraticCurveTo(0, y + 62, -b + 6, y + 26); p.quadraticCurveTo(-b - 16, y + 4, -b, y - 24); p.closePath(); }, f, { lw: 8, shW: 14 }); for (const x of [-.62, -.2, .25, .66]) line(c, [[x * b - 5, y + 4 + 16 * (1 - x * x)], [x * b + 5, y + 20 + 16 * (1 - x * x)]], 5, shade(f, -.28)); } c.restore(); };
  // Traube von vorn, je Abstand Kopf an Kopf
  const traube = (k, wer, o = {}) => { const z = {}; if (wer.includes('f')) z.f = leute(k, 'frau', Q(.62, .2), { blick: -145, arms: GR, emo: 'sleep', tilt: -7, ...o.f }); if (wer.includes('m')) z.m = leute(k, 'mann', Q(1.28, .12), { blick: -150, arms: GR, emo: 'sleep', ...o.m }); z.j = jule(k, Q(-.62, -.05), { blick: -96, tiefe: -.25, arms: GL, tilt: 11, emo: 'sleep', overHead: hoch(k), ...o.j }); z.d = du(k, o.d); return z; };

  // 1 Drei Schals, zwei Augen, eine Nase
  H.S(1, 'bus.b2', k => { k.trans('fade', .25);
    H.A(k, 'du13w', Q(.42, -.7), -150, { wert: 37, emo: 'deadpan', look: [[0, 0, 0], [k.w('drei'), 0, 0], [k.w('drei') + .15, -.9, .1]] });
    const j = jule(k, Q(-.38, -.8), { blick: -94, arms: 'crossed', lean: zittern(k, 1, .5), overHead: hoch(k) }); hauch(k, { ...j, dreh: 0 }, .8); k.sfx('shiver', .3, .35);
  }, { weg: [0, .5, 'lin'], scharf: WEICH, mood: 'gemuetlich' });
  // 2 Jule zieht den Schal herunter und redet, nah
  H.S(2, 'bus.b2', k => { const n = k.w('Normales');
    jule(k, Q(-.08, -1.2), { blick: [[0, -95], [n - .2, -95], [n + .25, -70, 'io']], arms: [[0, { L: [.24, .95, 'relax'], R: [-.3, .1, 'grip', 0, 'front'] }], [n - .1, { L: [.24, .95, 'relax'], R: [.5, .34, 'palm', 0, 'front'] }]], tilt: [[0, 0], [n, 6, 'io']], overHead: k.t < .26 ? hoch(k, k.p01(0, .26, 'io')) : undefined });
  }, { weg: .9, scharf: [2.2, 8] });
  // 3 Raedchen: 45, auch auf der Hand
  H.S([2, 'Fünfundvierzig'], 'bus.b2', k => { const t0 = .28; k.sfx('tick', t0, .8);
    H.handruecken(k, { x: 520, y: 640, hoch: 720, wert: [[0, 37], [t0 + .05, 45, .15]], aermel: '#3f4f8c' });
    H.gross(k, 'e5_thermo', { x: 1130, y: 470, s: 1.85, rot: 4, wert: [[0, 37], [t0, 37], [t0 + .1, 45, 'lin']], rad: [[t0, 0], [t0 + .1, 120, 'lin']], wackel: [[t0 + .06, 0], [t0 + .13, 6, 'lin'], [t0 + .22, -4, 'lin'], [t0 + .34, 0, 'lin']] });
    H.gross(k, 'bus_faust', { x: 1104, y: 880, s: 1, f: k.t < t0 + .1 ? '#e9b48a' : '#ecaa84' });
    H.gross(k, 'bus_zeig', { x: [[0, 1630], [.25, 1520, 'out']], y: 490, s: .95 });
  }, { weg: .2, scharf: [.5, 10] });

  // 4 Totale: jeder friert fuer sich
  H.S(3, 'bus.b1', k => { k.sfx('wind', 0, .2);
    const m = leute(k, 'mann', Q(2.15, .5), { blick: -115, arms: 'crossed', emo: 'tired', lean: zittern(k, 3, .6) }), f = leute(k, 'frau', Q(1.2, .3), { arms: 'crossed', emo: 'tired', lean: zittern(k, 2, .6) }), j = jule(k, Q(-.85, .1), { arms: 'crossed', lean: zittern(k, 1, .6), overHead: hoch(k) });
    hund(k, Q(1.75, .05)); du(k, { zahl: 'L', blick: -92 }); [j, f, m].forEach(x => hauch(k, x, 1.25, 1.7));
  }, { weg: [0, .55, 'lin'] });
  // 5 minus acht: Hundehoehe
  H.S([3, 'minus'], 'bus.b4', k => { k.sfx('shiver', .1, .5);
    leute(k, 'mann', Q(.98, -.47), { lean: zittern(k, 3), hof: false }); hund(k, Q(.2, -.3), { rot: zittern(k, 5, 1.6) });
    const n = k.p3(...Q(.2, -.3, .46)); H.atem(k, { name: 'hund', head: [n.x - .1 * n.ppm, n.y], r: .13 * n.ppm, dreh: -90 }, { takt: 1.5 });
  }, { weg: .5 });
  // 6 Jule haelt sich fest
  H.S([3, 'Jule'], 'bus.b2', k => { const g = k.w('hält');
    const j = jule(k, [[g - .35, ...Q(-.76, -.92)], [g + .1, ...Q(-.35, -.92), 'io']], { blick: -96, tiefe: -.25, legs: [[0, 'stand'], [g - .35, 'walk'], [g + .1, 'stand']], arms: [[0, 'crossed'], [g - .1, GL]], emo: [[0, 'tired'], [k.w('fest'), 'sleep']], tilt: [[g, 0], [g + .5, 13, 'io']], overHead: hoch(k) });
    du(k, { look: [[0, 0, 0], [g + .2, 0, 0], [g + .35, -.8, .1], [k.w('fest'), -.8, .1], [k.w('fest') + .15, 0, 0]] }, Q(.28, -.85)); hauch(k, { ...j, dreh: 0 }, .6);
  }, { weg: [.3, 1, 'lin'], scharf: WEICH });
  // 7 eine Frau
  H.S([3, 'Dann'], 'bus.b2', k => { const g = k.w('Frau');
    leute(k, 'frau', [[0, ...Q(1.35, .2)], [g + .1, ...Q(.62, .2), 'io']], { blick: [[0, 200], [g, 200], [g + .3, 215, 'io']], legs: [[0, 'walk'], [g + .1, 'stand']], arms: [[0, 'crossed'], [g, GR]], tilt: [[g, 0], [g + .4, -7, 'io']] }); traube(k, '');
  }, { weg: 0, cam: [1040, 500, 1.12], scharf: [3.6, 5] });
  // 8 ein Mann mit Hund
  H.S([3, 'Dann', 2], 'bus.b1', k => { const g = k.w('Hund');
    leute(k, 'mann', [[0, ...Q(1.85, .3)], [g + .1, ...Q(1.28, .12), 'lin']], { blick: [[0, 190], [g, 190], [g + .4, 210, 'io']], legs: [[0, 'walk'], [g + .1, 'stand']], arms: [[0, 'walk'], [g + .1, GR]] }); traube(k, 'f', { d: { zahl: 'L', blick: -92 } });
    k.prop('bus_hund_geht', { welt: [[0, ...Q(2.42, .02)], [g + .1, ...Q(1.94, -.02), 'lin']], s: .92, geht: k.kf([[0, 1], [g + .1, 1], [g + .25, 0]]) });
  }, { weg: [.4, .9, 'lin'], cam: [1000, 590, 1.18] });
  // 9 der Hund
  H.S([3, 'Dann', 3], 'bus.b4', k => { const g = k.w('Hund');
    leute(k, 'frau', Q(.62, -.12), { blick: -145, arms: GR, hof: false }); leute(k, 'mann', Q(1.22, -.42), { blick: -120, arms: GR }); jule(k, Q(-.6, -.42), { blick: -112 }); du(k, { hof: false }, Q(0, -.42));
    hund(k, Q(.45, -.36), { lehn: [[0, 0], [g, 0], [g + .35, -8, 'io']], kopf: [[g, 0], [g + .35, -6, 'io']], zu: k.t > g + .3 ? 1 : 0 });
  }, { weg: .5, cam: [880, 640, 1.3] });

  // 10 Der Bus. Von hinten ueber die Traube, eine einzige ruhige Einstellung
  H.S(4, 'bus.b3', k => { const an = k.w('kommt'), auf = k.w('auf') - .25, zu = k.w('zu') - .3, ab = k.w('fährt') - .15, halt = an + .75, V = .7;
    k.sfx('brake', an + .2, .35); k.sfx('door', auf, .6); k.sfx('door', zu, .6); k.sfx('engine', ab, .5);
    const L = [[0, 8 + V], [halt, V, 'out'], [ab, V], [k.d + .5, V - 8, 'in']];
    k.prop('bus_wagen', { welt: L.map(([t, m, e]) => [t, 1.54 + m, -2, -.12, e || 'io']), dreh: L.map(([t, m, e]) => [t, -m * 160, e || 'io']), weit: 4.2, gross: 3.4, unten: .7, tuer: [[auf, 0], [auf + .4, 1, 'io'], [zu, 1], [zu + .4, 0, 'io']], guck: k.kf([[auf + .1, 0], [auf + .5, 1, 'io'], [zu + .2, 1], [zu + .6, 0, 'io']]) });
    const M = (s, d) => [.2 - .92 * s + .4 * d, .13 - .4 * s - .92 * d];
    leute(k, 'frau', M(-1.0, .3), { zu: M(0, 0), arms: GL, emo: 'sleep' }); leute(k, 'mann', M(-.55, .12), { zu: M(.3, .5), arms: GL });
    const d = du(k, { blick: -75, zahl: false }, M(0, 0)), j = jule(k, M(.6, .02), { zu: M(-.15, .6), tiefe: -.2, arms: GR, tilt: -9, emo: 'sleep' });
    // ihr Arm liegt quer ueber DUs Ruecken und haelt die Jacke fest
    H.imBild(k, j.welt, c => { const g = j.s, a = [(j.neck[0] - 62 * g) / g, j.neck[1] / g + 46], e = [d.neck[0] / g + 8, d.neck[1] / g + 142], m = [(a[0] + e[0]) / 2 + 26, Math.max(a[1], e[1]) + 34]; c.scale(g, g); tube(c, a, m, e, j.B.aw, '#2f8fb0'); R.hand(c, 'grip', e[0] - 12, e[1] - 4, Math.PI - .1, -1, .8, FAUST); }, { tiefe: -.6 });
  }, { weg: .5 });
  // 11 Jule: den naechsten. Augen bleiben zu
  H.S(5, 'bus.b2', k => { leute(k, 'mann', Q(1.5, -.3), { blick: -150, arms: GR, emo: 'sleep' }); leute(k, 'frau', Q(.95, -.45), { blick: -145, arms: GR, emo: 'sleep' });
    jule(k, Q(-.38, -1.08), { blick: -92, tiefe: -.25, arms: GL, tilt: 13, emo: 'sleep' }); du(k, {}, Q(.27, -1.02));
  }, { weg: .7, scharf: [2.8, 6] });
  // 12 Fuenfzehn Leute, und einer kommt noch
  H.S(6, 'bus.b1', k => { const v = k.w('vierte');
    [['m1', -1.55, .55], ['m2', -.95, .75], ['m4', -.32, .8], ['m5', .32, .85], ['m7', .95, .8], ['m10', 1.6, .7], ['m3', 2.2, .55], ['m8', 1.9, .1], ['m6', -1.25, .12]].sort((a, b) => b[2] - a[2]).forEach(([n, s, d]) => leute(k, n, Q(s, d, n === 'm6' ? .09 : 0), { blick: -127 + (s > 0 ? -25 : 25), arms: s > 0 ? GR : GL, emo: 'sleep' }));
    const p = leute(k, 'postbote', [[0, ...Q(-2.75, -.1, .1)], [v, ...Q(-1.75, -.1, .1), 'lin']], { blick: [[0, -38], [v, -38], [v + .3, -80, 'io']], legs: [[0, 'walk'], [v, 'stand']], arms: [[0, 'walk'], [v, GL]] });
    traube(k, 'fm', { d: { zahl: 'L', emo: [[0, 'deadpan'], [v + .2, 'smile']] } }); hund(k, Q(.42, -.2), { zu: 1, lehn: -8, kopf: -6 }); if (k.t > v + .3) H.atem(Object.create(k, { t: { value: k.t - v - .3 + 28 - (require('../cast').postbote.seed * .37) % 1.4 } }), { ...p, head: [p.head[0] + p.r * .1, p.head[1] + p.r * .42], r: p.r * .5 }, { takt: 1.4 }); // Atem erst im Stehen
  }, { weg: .6, cam: [960, 610, 1.28] });
};
