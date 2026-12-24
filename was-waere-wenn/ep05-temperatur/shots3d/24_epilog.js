// Kapitel 24 epilog: neun Uhr frueh (Schulhof, Klasse), Januar (Scheibe, Rollen getauscht), Juli (Buffet, Punkt, letzter Schritt, "Es zieht.").
// Saetze 1-4 hof m1 m2, 5-9 klasse m1 m4, 10 kueche s5 s6 s7, 11-21 garten g1-g6.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), D = require('./_d')(H), { P } = T, RIG = require('../../engine/rig'), Look = RIG.Look, F3 = require('../../engine/fahrt');
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, io = u => { u = cl(u); return u * u * (3 - 2 * u); };
  const PROP = (k, f, n, x, y, g, o = {}, a = 1) => a > 0 && k.draw((c, t) => { const s = f.ppm / 400, m = Look.strich; Look.strich = F3.strich(s); c.globalAlpha *= a; c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale(s * g, s * g); P.draw(c, n, o, t); Look.strich = m; }); // Requisite in der Naehe einer Figur

  // Punkt mit dem Kopf im Faeustling: Muetze ueber dem Kopf, nur der Schnabel guckt vor (e5_huhn mit kopfImSack liest sich nicht als Huhn)
  P.reg('c24_huhn', (c, o, t) => { P.draw(c, 'e5_huhn', { schlaeft: 1 }, t); c.save(); c.translate(76, -114); c.rotate(Math.PI + .1 + Math.sin(t * 1.8) * .03); c.scale(1.45, 1.42 + Math.sin(t * 1.8) * .04); P.draw(c, 'e5_faeustling', {}, t); c.restore(); });

  // Laken um DUs Schultern (REGIE 2.9): haengt hinter dem Koerper bis in die Kniekehlen, vorn nur zwei Zipfel und ein Knoten. Als Optionen fuer H.A, also immer richtig verdeckt
  const LAK = '#fbf7ec', STR = '#7fb2dd', DR = Math.PI / 180;
  const cape = (c, i) => { const s = Math.sin(i.dreh * DR), z = Math.cos(i.dreh * DR), w = i.B.tw / 2, [nx, ny] = i.neck, L = i.B.th + i.B.leg * .5, x = nx - s * w * .5, a = w * (.82 + .16 * Math.abs(z)), b = w * (1.12 + .3 * Math.abs(z)), xu = x - s * w * .35, y1 = ny + L;
    const p = k => { k.moveTo(x - a, ny + 22); k.quadraticCurveTo(x, ny - 26, x + a, ny + 22); k.bezierCurveTo(x + a * 1.2, ny + L * .4, xu + b, ny + L * .7, xu + b, y1); k.quadraticCurveTo(xu + b * .5, y1 + 22, xu, y1 + 4); k.quadraticCurveTo(xu - b * .5, y1 + 24, xu - b, y1); k.bezierCurveTo(xu - b, ny + L * .7, x - a * 1.2, ny + L * .4, x - a, ny + 22); k.closePath(); };
    T.shape(c, p, LAK, { lw: 8, shW: 22 }); c.save(); c.beginPath(); p(c); c.clip(); for (const d of [34, 56]) T.line(c, [[xu - b, y1 - d], [xu, y1 - d + 16], [xu + b, y1 - d]], 12, STR); for (const q of [-.5, .1, .6]) T.line(c, [[x + a * q, ny + 40], [xu + b * q, y1]], 8, 'rgba(110,110,160,.2)'); if (z < -.2) { c.translate(xu + b * .3, ny + L * .55); c.scale(.8, .8); P.draw(c, 'e5_abdruck', {}, 0); } c.restore(); };
  const zipfel = (c, i) => { const s = Math.sin(i.dreh * DR), z = Math.cos(i.dreh * DR), w = i.B.tw / 2, [nx, ny] = i.neck; if (z < -.2) return cape(c, i); const kx = nx + s * w * .62, ky = ny + 60, br = Math.max(.45, z);
    for (const d of [-1, 1]) { const sx = nx - s * w * .25 + d * w * .98 * br; T.shape(c, k => { k.moveTo(sx, ny + 8); k.quadraticCurveTo((sx + kx) / 2, ny + 26, kx, ky - 14); k.lineTo(kx, ky + 14); k.quadraticCurveTo((sx + kx) / 2, ny + 78, sx - d * 2, ny + 62); k.closePath(); }, LAK, { lw: 7, shW: 10 }); T.shape(c, k => { k.moveTo(kx, ky); k.lineTo(kx + d * 34, ky + 62); k.lineTo(kx + d * 4, ky + 56); k.closePath(); }, LAK, { lw: 7, shW: 8 }); }
    T.shape(c, T.ell(kx, ky, 17, 15), LAK, { lw: 7, shW: 8 }); };
  const CAPE = { behind: (c, i) => { if (Math.cos(i.dreh * DR) >= -.2) cape(c, i); }, mid: zipfel }, SCHAL = { e5: { schals: ['#ff8fb0', '#ff8fb0'] } };

  // ---------- Schulhof, neun Uhr ----------
  const SCHIPP = (k, n, welt, blick, ph, o = {}) => { const u = (k.t / 1.5 + ph) % 1, h = u < .45 ? io(u / .45) : 1 - io((u - .45) / .4); // schieben, heben, abwerfen
    return H.A(k, n, welt, blick, { lean: 9 - 12 * h, tilt: 4 - 6 * h, crouch: .22 * (1 - h), look: [0, .5 - .6 * h], arms: { L: [-.05, .62 - .3 * h, 'grip', 0, 'front', undefined, .72], R: [.0, .45 - .3 * h, 'grip', 0, 'front', undefined, .5] }, hold: { L: { p: 'e5_schaufel', schnee: h > .15 && u < .6 ? 1 : 0, s: .95, y: 250, x: 0 } }, ...o }); };
  const JD = { R: [.18, .93, 'relax'], L: [.42, .28, 'thumb', 0, 'front', undefined, .6] };
  const faust = (k, f) => H.faeustling(k, { an: f, kueken: 1, trocken: 1 });

  H.S(1, 'hof.m1', k => { const f = k.w('frei');
    H.A(k, 'brandtk', [.05, -.5, .3], -80, { emo: 'tired', look: [[0, 0, .2], [f + .1, .3, -.2]], arms: 'down', alpha: 1 });
    SCHIPP(k, 'fw1', [-.75, -2.2], 40, 0); SCHIPP(k, 'mann', [-.55, -3.9], 60, .7);
    k.sfx('snow', .3, .35); k.sfx('snow', 1.2, .3); k.sfx('door', f, .35); }, { weg: [0, .55, 'lin'], mood: 'froehlich', trans: ['dissolve', .4] });
  H.S([1, 'Draußen'], 'hof.m1', k => { const j = H.A(k, 'julew5', 'jule_m', 95, { emo: 'worried', look: [0, -.1], arms: 'down' }); H.atem(k, j); }, { weg: .85, cam: [900, 560, 1.18] });
  H.S([1, 'vorsichtshalber'], 'hof.m2', k => { const d = k.w('Daumen'); const j = H.A(k, 'julew5', [.35, -2.75], 168, { emo: 'neutral', look: [0, 0], arms: [[0, 'down'], [d - .1, JD]], noblink: true }); H.atem(k, j); }, { weg: .5 });
  // DU geht am Daumen vorbei
  const HUG = [.1, -3.1, 0], ACHSE = 132;
  H.S(2, 'hof.m1', k => { const t1 = k.d + .1; const j = H.A(k, 'julew5', 'jule_m', 78, { emo: 'neutral', look: [0, 0], arms: JD, noblink: true });
    const f = H.gang(k, 'du13', [0, -1.5], [-.05, -3.7], 0, t1, { ...CAPE, emo: 'smile', look: [0, 0] }); faust(k, f); H.atem(k, j); k.sfx('snow', .3, .2); k.sfx('snow', .9, .2); }, { weg: [.4, .8, 'lin'], cam: [900, 560, 1.12] });
  // Jule rechts, DU links; ihr vorderer Arm liegt ueber seinem Ruecken, der Daumen steht dort noch in der Luft und klappt in #6 ein
  const JARM = h => ({ R: [.04, h === 'thumb' ? .42 : .6, h, 0, 'front', undefined, 1], L: [.05, .5, 'relax', 0, 'front', undefined, .7] });
  const jh = (k, o = {}, du = {}) => D.umarmung(k, { n: 'julew5', arms: JARM('thumb'), kopf: 48, tilt: 6, ...o }, { n: 'du13', arms: { L: [.08, .42, 'open', 0, 'front', undefined, .98], R: [0, .5, 'relax', 0, 'front', undefined, .12] }, crouch: .34, tilt: -10, kopf: -34, ...CAPE, ...du }, { mitte: HUG, achse: ACHSE, um: 1, laken: 0, zu: .5 });
  H.S([2, 'nimmst'], 'hof.m2', k => { jh(k, { emo: 'surprised', noblink: true }); k.sfx('flap', .1, .1); }, { weg: .5 });
  H.S(3, 'hof.m2', k => { jh(k, { emo: [[0, 'neutral'], [1.15, 'calm']], arms: [[0, JARM('thumb')], [.95, JARM('open')]] }); }, { weg: .5, cam: [900, 600, 1.22] });
  H.S(4, 'hof.m2', k => { const z = k.w('zieht'), u = .98, o = k.t < u, a = z + .1;
    const d = H.A(k, 'du13', [-.12, -2.42], -58, { ...CAPE, emo: [[0, 'neutral'], [u + .1, 'smile']], look: [0, .1], ...(o ? {} : SCHAL) });
    const j = H.A(k, k.t < a ? 'julew5' : 'julew4', [.5, -2.98], 150, { emo: 'neutral', look: [0, .1], arms: [[0, { L: [.1, .1, 'grip', 0, 'front', undefined, .4], R: [.1, .1, 'grip', 0, 'front', undefined, .4] }], [.55, { L: [.05, -.02, 'grip', 0, 'front', undefined, .92], R: [.05, .05, 'grip', 0, 'front', undefined, .92] }], [u + .3, 'down']] });
    if (k.t > a && o) k.draw((c, t) => { const g = j.ppm / 400, [x, y] = j.handR, p = []; for (let i = 0; i <= 12; i++) p.push([x + (Math.sin(t * 6 + i * .5) * 3 * i / 4 - 4) * g, y + (i * 15 - 14) * g]); T.line(c, p, 40 * g); T.line(c, p, 31 * g, '#ff8fb0'); }); k.sfx('swish', z, .4); }, { weg: .5 });

  // ---------- Klasse am Morgen ----------
  const DUK = (k, w, b, o = {}) => { const f = H.A(k, 'du13', w, b, { ...CAPE, ...SCHAL, emo: 'calm', ...o }); faust(k, f); return f; };
  H.S(5, 'klasse.m1', k => { H.tafel(k, 'voll', { ort: [-.45, 3.385, 1.7] });
    H.A(k, 'mama', [-.35, 2.5], 88, { arms: 'hips', look: [0, -.4], tilt: -3 }); H.A(k, 'papast', [-1.75, 2.75], 20, { look: [.2, 0] }); H.A(k, 'brandtk', [-2.85, 1.15], 40, {}); DUK(k, [-1.25, .7], 70, { hold: { R: { p: 'e5_thermo', s: .35, wert: 37 } } }); }, { weg: [0, .35, 'lin'], off: -.2, trans: ['dissolve', .25] });
  H.S([5, 'zweimal'], 'klasse.m4', k => { H.tafel(k, 'voll', { ort: [-.45, 3.385, 1.7] }); const u = k.t / k.d, x = -.9 + 1.7 * ((u * 2) % 1);
    H.A(k, 'mama', [-.05, 2.0], 48, { look: [x, -.35], kopf: 6 * x, talk: .16 + .13 * Math.sin(k.t * 17) + .08 * Math.sin(k.t * 29), arms: 'hipL', noblink: true }); }, { weg: [.1, .5, 'lin'], cam: [960, 500, 1.1] });
  H.S([5, 'Dann'], 'klasse.m1', k => { H.tafel(k, 'voll', { ort: [-.45, 3.385, 1.7] }); const t = k.w('Thermometer'), v = k.t < t;
    H.A(k, 'brandtk', [1.35, 1.5], 170, {}); H.A(k, 'papast', [-2.55, 1.35], -10, {});
    const G = { L: [.18, .93, 'relax'], R: [.05, .32, 'grip', 0, 'front', undefined, .9] }, G2 = { R: [.18, .93, 'relax'], L: [.05, .32, 'grip', 0, 'front', undefined, .9] }, TH = { p: 'e5_thermo', s: .38, wert: 37, y: -10 };
    H.A(k, 'mama', [.28, .75], 180, { look: [0, .3], emo: 'neutral', arms: [[0, 'down'], [t - .55, G], [t + .45, H.HALTEN('R', .5)]], hold: v ? null : { R: TH } });
    DUK(k, [-.62, .75], 0, { emo: [[0, 'calm'], [t + .1, 'awkward']], arms: [[0, G2], [t + .3, 'down']], hold: v ? { L: TH } : null }); k.sfx('swish', t, .3); }, { weg: [.45, .95, 'lin'], cam: [940, 620, 1.2] });
  const stopf = (n, k) => ({ dims: { tw: mix(300, 372, n / 4), th: 268 } });
  H.S([5, 'steckt'], 'klasse.m4', k => { H.tafel(k, 'voll', { ort: [-.45, 3.385, 1.7] }); const T4 = [.35, .8, 1.2, 1.6], n = T4.filter(t => k.t > t).length, L = T4.filter(t => k.t > t).pop(), p = L === undefined ? 0 : Math.max(0, 1 - (k.t - L) / .25);
    const b = H.A(k, 'brandtk', [.12, 2.05], -42, { sp: stopf(n), emo: 'deadpan', look: [-.4, .5], arms: 'behind', dy: 0, lean: -2 * p });
    const m = H.A(k, 'mama', [-.72, 1.85], 6, { look: [.3, .5], arms: H.BEIDE(.5 - .12 * p, .62 + .25 * p, 'palm') });
    const x = (m.handL[0] + m.handR[0]) / 2, y = (m.handL[1] + m.handR[1]) / 2; if (n < 4) PROP(k, m, 'e5_waermstapel', x, y, .95, { n: 4 - n }); T4.forEach((t, i) => k.sfx(i % 2 ? 'squeak' : 'chirp', t, .25)); }, { weg: .4 });
  H.S([5, 'Küken'], 'klasse.m4', k => { H.tafel(k, 'voll', { ort: [-.45, 3.385, 1.7] }); H.A(k, 'brandtkw', [-.45, 2.5], -22, { emo: 'deadpan', noblink: true, look: [[0, 0, .6], [.6, 0, 0]], arms: { L: [.75, .55, 'relax'], R: [.75, .55, 'relax'] } }); k.sfx('chirp', .5, .3); }, { weg: [.5, .8, 'lin'] });
  H.S(6, 'klasse.m4', k => { H.tafel(k, 'voll', { ort: [-.45, 3.385, 1.7] }); const i = k.w('ich');
    H.A(k, 'papast', [-1.35, 2.75], -20, { emo: [[0, 'neutral'], [i + .25, 'calm']], look: [.1, .9], pitch: .4 });
    const TIPP = v => ({ L: [.18, .93, 'relax'], R: [-.34, .36, 'open', 0, 'front', undefined, v] }); H.A(k, 'mama', [-.1, 2.6], -28, { emo: 'smile', look: [.1, 0], arms: [[0, 'down'], [i - .3, TIPP(.5)], [i, TIPP(.22)], [i + .2, TIPP(.5)], [i + .4, TIPP(.22)]] }); k.sfx('thud', i, .12); k.sfx('thud', i + .4, .1); }, { weg: [.2, .6, 'lin'] });
  H.S(7, 'klasse.m4', k => { H.tafel(k, 'voll', { ort: [-.45, 3.385, 1.7] }); H.A(k, 'brandtkw', [-.55, 2.2], 62, { emo: 'deadpan', look: [.4, -.3], kopf: -14, tilt: [[0, 0], [.7, 0], [1.1, 5]], arms: 'behind' }); }, { weg: .15 });
  H.S(8, 'klasse.m4', k => { H.tafel(k, 'voll', { ort: [-.45, 3.385, 1.7] }); H.A(k, 'brandtkw', [.1, 2.0], -18, { emo: 'deadpan', arms: 'behind', look: [.2, 0], noblink: true }); k.sfx('whistle', 1.15, .12); }, { weg: .75, cam: [960, 470, 1.12] });
  H.S(9, 'klasse.m4', k => { H.tafel(k, 'voll', { ort: [-.45, 3.385, 1.7] }); H.A(k, 'brandtkw', [-1.15, 2.75], 70, { look: [.3, 0] }); DUK(k, [.8, 2.55], -62, { emo: 'deadpan', look: [0, 0], noblink: true }); }, { weg: .6 });
  // Tafel beim Wischen: wie e5_tafelbild 'gewischt', aber der Schwamm bleibt in Reichweite von Brandts Hand (dort schwingt er 0,3 m ueber sie hinaus)
  P.reg('c24_wischen', (c, o, t) => { const u = o.u, x = -632 + u * 1100, y = -60 + Math.sin(u * 30) * 130, B = [x - 52, y - 12, 120, 84], teil = (rects, z, r) => { c.save(); c.beginPath(); for (const q of rects) c.rect(...q); c.clip(r); P.draw(c, 'e5_tafelbild', z, t); c.restore(); };
    teil([[-700, -320, 1400, 640], B], { zustand: 'gewischt', u }, 'evenodd'); teil([[x, B[1], B[0] + B[2] - x, B[3]]], { zustand: 'voll' }, 'nonzero'); T.shape(c, k => k.roundRect(x - 40, Math.sin(u * 30) * 70 - 30, 96, 60, 14), '#e8b84a', { lw: 7, shW: 12 }); });
  H.S([9, 'Grad'], 'klasse.m1', k => { const v = cl((k.t - .04) / .74), u = .8 * v, sy = Math.sin(u * 30); const p = (k.q3.F.anker || {}).tafel || [-.45, 3.47, 1.7]; if (v < 1 && u > 0) H.wandbild(k, p, [p[0] + 1, p[1], p[2]], [p[0], p[1], p[2] + 1], (c, t) => P.draw(c, 'c24_wischen', { u }, t)); else H.tafel(k, 'gewischt', { ort: [-.45, 3.385, 1.7], u: v < 1 ? 0 : 1 }); // Schwamm haelt vor der Rechnung an
    H.A(k, 'brandtkw', [-2.75 + 2.75 * u + (v < 1 ? .08 * (1 - sy) : 0), 2.95], 90, { arms: { R: [.18, .93, 'relax'], L: v < 1 ? [.62, -1 + sy * .6, 'grip', 0, 'mid', undefined, .52 - sy * .22] : [.18, .93, 'relax'] } });
    H.A(k, 'mama', [-2.2, 1.5], 40, { arms: 'hips' }); H.A(k, 'du13', [2.12, 1.05], 128, { ...CAPE, ...SCHAL, noblink: true }); k.sfx('swish', .1, .3); k.sfx('swish', .45, .25); }, { weg: .3, off: .64, cam: [1150, 470, 1.25] });

  // ---------- Januar: diesmal DU draussen ----------
  H.S(10, 'kueche.s7', k => { const p = H.A(k, 'papablau', [.42, 1.9], 82, { wert: 8, emo: 'neutral', look: [.3, 0] }); const d = H.A(k, 'du13w', [-.1, 3.3], -78, { wert: 37, weich: 2 }); H.schnee(k, { staerke: .7, n: 60 }); }, { weg: .5, off: .42, mood: 'ruhig', trans: ['dissolve', .3] });
  H.S([10, 'Du', 2], 'kueche.s6', k => { const a = k.w('acht'); H.A(k, 'du13w', [.62, 3.05, .3], -90, { zu: [.0, 1.2], wert: [[0, 37], [a, 8, .3]], emo: 'neutral', look: [-.1, .7], pitch: .3, arms: H.BEIDE(.42, .6) });
    H.thermo(k, { hoch: 500, y: 540, rad: [[a - .1, 0], [a, -150, 'lin']], wert: [[0, 37], [a, 37], [a + .001, 8]], wackel: [[a - .03, 0], [a + .04, 6, 'lin'], [a + .12, -4, 'lin'], [a + .22, 0, 'lin']] }); k.sfx('click', a - .04, .6); }, { weg: .3, cam: [1180, 500, 1.2] });
  const NEB = { haut: '#cfb6b4', aermel: '#3f4f8c' };
  H.S([10, 'Hand'], 'kueche.s5', k => { const w = k.w('weg'); H.A(k, 'du13w', [.62, 3.35, .22], -90, { zu: [.5, 1.3], wert: 8, emo: 'neutral', look: [-.35, 0], weich: 1.5, arms: 'down' }); H.nebelhand(k, { drauf: k.w('drauf') - .05, weg: w, ...NEB }); }, { weg: .5 });
  H.S([10, 'Papa', 2], 'kueche.s6', k => { const p = k.w('Punkt'); H.nebelhand(k, { drauf: -2, weg: -1, punkt: p, finger: false, hand: false });
    H.A(k, 'du13w', [-.02, 3.5, .25], -80, { zu: [.6, 1.6], wert: 8, emo: 'smile', look: [.2, 0] }); H.A(k, 'papablau', [.74, 1.93], 140, { wert: 8, emo: [[0, 'neutral'], [p + .15, 'smile']], look: [0, 0], arms: { R: [.1, -.72, 'point', 0, 'front', undefined, 1], L: [.18, .93, 'relax'] } }); }, { weg: [.2, .6, 'lin'] });

  // ---------- Juli ----------
  const RAUCH = k => { for (let i = 0; i < 2; i++) k.prop('e5_rauch', { welt: [-2.1, .1, .98], schatten: 0, gross: 3.2, weit: 4, ho: 900 }); };
  const TEILE = [['e5_melone', 'r', -2, -12, .74], ['e5_melone', 'r', -74, -6, .66], ['e5_melone', 'r', -34, -76, .6], ['e5_butter', 'l', 52, -10, 1.1], ['e5_limo', 'l', -8, -12, 1], ['e5_rollbraten', 'r', -22, -126, .8, { art: 'rosa' }]];
  const stapel = (k, f, T6 = [], o = {}) => { const s = f.ppm / 400, [l, r] = f.handL[0] < f.handR[0] ? [f.handL, f.handR] : [f.handR, f.handL]; TEILE.forEach(([n, w, x, y, g, e], i) => { if (i === 5 && !o.braten) return; const t = T6[i], u = t === undefined ? 1 : cl((k.t - t + .16) / .16), q = w === 'l' ? l : r; PROP(k, f, n, q[0] + x * s, q[1] + (y - (1 - u * u) * 90) * s, g, e, cl(u * 4)); if (t !== undefined) k.sfx('thud', t, .2); }); };
  const PJ = (k, w, b, o = {}) => H.A(k, 'papajuli', w, b, { wert: 8, arms: H.TRAEGT, ...o });
  H.S(11, 'garten.g1', k => { RAUCH(k); H.A(k, 'mamas', [-1.2, -.82], 208, { emo: 'sleep', tilt: 9, lean: 4 }); const p = PJ(k, [-.78, -.57], -12, { arms: 'down', emo: 'deadpan' }); H.A(k, 'du13s', [.9, -.9], 165, { emo: 'calm' }); k.sfx('chirp', .4, .3); }, { weg: [0, .5, 'lin'], mood: 'gemuetlich', trans: ['dissolve', .3] });
  H.S([11, 'keine'], 'garten.g2', k => { PJ(k, [-.55, -.95], -30, { arms: [[0, 'down'], [.12, H.TRAEGT]], emo: 'deadpan', look: [[0, 0, .7], [1, 0, .1]] }); }, { weg: [0, .3, 'lin'], cam: [1000, 535, 1.05] });
  H.S([11, 'Auf'], 'garten.g2', k => { const b = k.w('Butter'), m = k.w('drei'), l = k.w('Limo'); RAUCH(k);
    const p = PJ(k, [-1.05, -.55], -44, { emo: 'deadpan', look: [[0, .5, .3], [m, -.4, .3], [l, .5, .3]] }); stapel(k, p, [m, m + .24, m + .48, b, l]);
    H.A(k, 'du13s', [.02, -.35], 200, { emo: 'neutral', look: [0, .2], arms: H.BEIDE(.42, .8, 'palm') }); }, { weg: [.2, .75, 'lin'] });
  H.S([11, 'Frau'], 'garten.g2', k => { const o = k.w('obendrauf'), v = k.t < o; RAUCH(k); H.A(k, 'mamas', [-1.62, -.74], 206, { emo: 'sleep', tilt: 10, lean: 4 });
    const p = PJ(k, [-1.2, -.52], -48, { emo: 'deadpan', look: [.5, .1] }); stapel(k, p, [], { braten: k.t >= o });
    const f = H.A(k, 'becker', [.12, -.3], 192, { emo: 'neutral', look: [0, .1], arms: [[0, H.BEIDE(.42, .6, 'palm')], [o - .55, H.BEIDE(-.12, .92, 'palm')], [o + .35, 'down']] }); if (v) { const sp = p.ppm / 400, u = io((k.t - o + .24) / .24), h = p.handL[0] < p.handR[0] ? p.handR : p.handL, x0 = (f.handL[0] + f.handR[0]) / 2, y0 = (f.handL[1] + f.handR[1]) / 2 - 6; // wandert im Bogen von ihren Haenden auf den Stapel
      PROP(k, p, 'e5_rollbraten', mix(x0, h[0] - 22 * sp, u), mix(y0, h[1] - 126 * sp, u) - Math.sin(u * Math.PI) * 40 * sp, mix(.8 * f.ppm / p.ppm, .8, u), { art: 'rosa' }); } k.sfx('thud', o, .2); }, { weg: .85 });
  H.S(12, 'garten.g2', k => { H.A(k, 'becker', [-.42, -1.0], -112, { emo: 'neutral', look: [0, 0], arms: 'hips' }); }, { weg: [.1, .35, 'lin'] });
  H.S(13, 'garten.g2', k => { const p = PJ(k, [-.68, -.9], -40, { emo: 'deadpan', look: [[0, 0, .5], [.8, 0, 0]] }); stapel(k, p, [], { braten: 1 }); }, { weg: .3 });
  H.S([13, 'Nicht'], 'garten.g1', k => { RAUCH(k); H.A(k, 'mamas', [-1.22, -.85], 208, { emo: 'sleep', tilt: 10, lean: 4 }); const p = PJ(k, [-.8, -.6], -50, { emo: 'deadpan', noblink: true }); stapel(k, p, [], { braten: 1 }); H.A(k, 'becker', [.22, .0], 200, { emo: 'deadpan', noblink: true }); H.A(k, 'du13s', [.98, .42], 205, { emo: 'deadpan', noblink: true }); k.sfx('snore', .5, .15); }, { weg: .9, cam: [880, 600, 1.15] });
  // Punkt
  // erst nur der Faeustling, dann das Huhn dazu, dann nah. NAH = Requisite dicht vor der Kamera, mit Schatten im Gras
  const HNAH = (k, x, y, s1) => { k.draw(c => { c.globalAlpha *= .3; c.filter = 'blur(14px)'; c.fillStyle = '#123a1c'; c.beginPath(); c.ellipse(x + 20 * s1, y + 8 * s1, 170 * s1, 20 * s1, 0, 0, 7); c.fill(); c.filter = 'none'; }, true); H.gross(k, 'c24_huhn', { x, y, s: s1 }); };
  H.S(14, 'garten.g4', k => { HNAH(k, 480, 1800, 6); k.sfx('snore', .7, .2); }, { weg: .5, cam: [900, 760, 1.2], scharf: [1, 9] });
  H.S([14, 'ist'], 'garten.g4', k => { H.A(k, 'du13s', [-1.42, -.86], -8, { emo: 'neutral', look: [.5, .9], pitch: .4, arms: 'down' }); k.prop('c24_huhn', { welt: [-1.05, .05], s: 1.3, breit: .35 }); k.sfx('thud', .05, .15); }, { weg: .5 });
  H.S([14, 'schläft'], 'garten.g3', k => { HNAH(k, 860, 1000, 2.7); k.fx('zzz', { x: 1240, y: 330 }); k.sfx('snore', .5, .25); }, { weg: .5, cam: [900, 640, 1.2], scharf: [1, 9] });
  // Sonntag
  H.S(15, 'garten.g6', k => { const a = k.w('sechsundsechzig'), r = H.ritsch(k, a, { von: 37, auf: 66 }); H.A(k, 'du13s', [.42, -.62], -78, { wert: [[0, 37], [a + .08, 66, .4]], zahl: true, emo: [[0, 'neutral'], [a + .4, 'calm']], look: [[0, .1, .6], [a + .35, 0, 0]], arms: { L: [.05, .34, 'grip', 0, 'front', undefined, .6], R: [.42, .3, 'open', 0, 'front', undefined, .5] } }); H.thermo(k, { ...r.thermo, hoch: 340, y: 560 }); }, { weg: .5, mood: 'gemuetlich' });
  const ECKEN = { L: [.42, .5, 'grip', 0, 'front', undefined, .68], R: [.42, .5, 'grip', 0, 'front', undefined, .68] }; // haelt zwei Laken-Ecken, Ellbogen fast gestreckt
  const LEINE = [.55, 1.38, 1.8];
  H.S([15, 'Papa'], 'garten.g1', k => { const h = k.w('Laken') + .05, ab = k.t > h + .36; RAUCH(k); if (!ab) H.haengt(k, 'e5_laken', LEINE, { art: 'haengt', abdruck: 1, br: 520, ho: 440, wind: .06 });
    H.A(k, 'papajuli', [.0, .98], [[0, 70], [h + .1, 70], [h + .6, -60]], { wert: 8, arms: [[0, 'up'], [h + .25, ECKEN]], front: ab ? haelt : undefined });
    H.A(k, 'du13s', [1.85, .0], 150, { wert: 66 }); k.sfx('flap', h, .35); }, { weg: [.1, .5, 'lin'], cam: [980, 560, 1.15] });
  // Pose 2.5 ("Fasst du mal mit an?"): Laken vor den Armen, Haende im echten Handwinkel darueber (H.bitteFalten zeichnet hier doppelte Haende)
  const haelt = (c, i) => { const A = [i.aL, i.aR].map(a => [a.h[0] + Math.cos(a.ang) * 16, a.h[1] + Math.sin(a.ang) * 16, a]), x = (A[0][0] + A[1][0]) / 2, y = (A[0][1] + A[1][1]) / 2, b = Math.max(110, Math.abs(A[0][0] - A[1][0]) + 40); c.save(); c.translate(x, y + 2); P.draw(c, 'e5_laken', { art: 'haelt', br: b, ho: 250, abdruck: 1 }, 0); c.restore();
    for (const [hx, hy, a] of A) RIG.hand(c, 'grip', hx, hy, a.ang, a.d, i.B.aw / 54 * 1.42, '#a9c9ee'); };
  H.S(16, 'garten.g4', k => { H.A(k, 'papajuli', [-.72, -.72], -34, { wert: 8, tilt: 6, look: [.7, 0], noblink: true, emo: 'neutral', arms: ECKEN, front: haelt }); H.A(k, 'du13s', [.98, -.3], 193, { wert: 66, weich: 3 }); }, { weg: .5 });
  const MI = { mitte: [.4, -.7, 0], achse: 0, abdruck: 1 };
  H.S(17, 'garten.g3', k => { const e = k.w('Einer'), h = D.haltung(e), KURZ = H.HALT(.36, .3); RAUCH(k); // vor dem letzten Schritt Arme kuerzer und tiefer, sonst knuellt sich das Laken vor DUs Gesicht
    const DUA = { R: [.08, .3, 'open', 0, 'front', undefined, .98], L: [.0, .5, 'relax', 0, 'front', undefined, .12] }, arm = z => [[0, H.HALT()], [e - .55, KURZ], [e - .06, z]];
     H.falten(k, [k.w('Vier'), k.w('Drei'), k.w('Zwei'), undefined, e], { zu: .72, wertPapa: 8, wertDu: 66, ...MI, papa: { n: 'papajuli', zahl: true, emo: [[0, 'neutral'], [e + .3, 'calm']], ...h.papa, arms: arm(D.ARM) }, du: { n: 'du13s', zahl: true, emo: [[0, 'neutral'], [e + .3, 'calm']], ...h.du, arms: arm(DUA) } }); }, { weg: .5, off: -.02 });
  const JH = (k, p = {}, d = {}, o = {}) => D.umarmung(k, { n: 'papajuli', wert: 37, ...p }, { n: 'du13s', wert: 37, ...d }, { ...MI, laken: 1, ...o });
  H.S(18, 'garten.g6', k => { k.mood('ende'); JH(k, { noblink: true }, { noblink: true }); }, { weg: .5 });
  const HUT = (k, u) => c => { c.save(); c.translate(26 * u, 14 * u); c.rotate(.2 * u); T.shape(c, p => { p.ellipse(0, -72, 250, 58, 0, 0, 7); }, '#f3dfa0', { lw: 9, shW: 24 }); T.shape(c, p => { p.moveTo(-146, -78); p.bezierCurveTo(-150, -224, 150, -224, 146, -78); p.quadraticCurveTo(0, -44, -146, -78); p.closePath(); }, '#f3dfa0', { lw: 9, shW: 26 }); T.line(c, [[-143, -96], [0, -62], [143, -96]], 26, '#a56bd6'); c.restore(); }; // Beckers Sonnenhut, u = wie weit er rutscht
  const BK = (k, w, b, o = {}) => { const { arms = H.BEIDE(.5, .55, 'palm'), ...r } = o, f = H.A(k, 'becker', w, b, { arms, ...r }); return f; };
  H.S(19, 'garten.g5', k => { const f = BK(k, [2.12, -.42], 165, { emo: 'surprised', noblink: true }); PROP(k, f, 'e5_rollbraten', (f.handL[0] + f.handR[0]) / 2, (f.handL[1] + f.handR[1]) / 2, .8, { art: 'rosa' }); JH(k, {}, {}, { um: 1, mitte: [.24, -.92, 0] }); }, { weg: .5 });
  H.S([19, 'Im'], 'garten.g2', k => { const j = k.w('Juli'), f = BK(k, [-.42, -1.05], -30, { emo: 'surprised', noblink: true, tilt: [[0, 0], [j, 0], [j + .2, 4]], e5: { sonnenhut: null }, overHead: HUT(k, io((k.t - j) / .22)) }); k.sfx('swish', j + .02, .15); PROP(k, f, 'e5_rollbraten', (f.handL[0] + f.handR[0]) / 2, (f.handL[1] + f.handR[1]) / 2, .8, { art: 'rosa' }); }, { weg: .3 });
  H.S(20, 'garten.g6', k => { const l = k.w('Luft'); JH(k, { emo: [[0, 'calm'], [l - .3, 'neutral']], talk: [[0, 0], [l - .1, 0], [l + .25, .7]], noblink: true }, {}); }, { weg: .5 });
  H.S([20, 'Aber'], 'garten.g6', k => { const s = k.w('schneller'); JH(k, { emo: 'neutral', talk: [[0, .7], [s, .7], [s + .3, .1]], noblink: true }, { emo: [[0, 'calm'], [.35, 'deadpan']], noblink: true }); }, { weg: .5, cam: [960, 430, 1.3] });
  H.S(21, 'garten.g6', k => { JH(k, { emo: 'deadpan', noblink: true }, { emo: 'deadpan', noblink: true }); }, { weg: .5, cam: [1010, 460, 1.55], mood: 'keine' });
  // Letztes Bild: Rauch steigt kerzengerade. Becker hebt den Finger, ueberlegt, nimmt ihn runter
  const HB = require('../cast').becker.skin;
  H.S([21, 'zieht'], 'garten.g1', k => { RAUCH(k); JH(k, {}, {}, { mitte: [.1, -.62, 0] }); const RB = [-.1, .5, 'palm', 0, 'front', undefined, .5], zu = { R: RB, L: [.18, .93, 'relax'] };
    const f = H.A(k, 'becker', [2.02, -1.72], 190, { emo: [[0, 'neutral'], [1.45, 'deadpan']], look: [[0, -.2, 0], [.7, -.2, 0], [.8, .5, -.7], [1.3, .5, -.7], [1.42, 0, .2]], noblink: true, arms: [[0, zu], [.2, { R: RB, L: [.35, -.06, 'fist', 0, 'front', undefined, .82] }], [1.4, zu]], front: (c, i) => { const a = i.aL; if (a.type === 'fist') RIG.hand(c, 'pointup', a.h[0] + Math.cos(a.ang) * 16, a.h[1] + Math.sin(a.ang) * 16 - 6, -Math.PI / 2 - .06, 1, i.B.aw / 54 * 1.4, i.sp && i.sp.skin || HB); } /* Finger senkrecht, unabhaengig vom Unterarm */ }); PROP(k, f, 'e5_rollbraten', f.handR[0], f.handR[1], .7, { art: 'rosa' }); k.sfx('chirp', 1.1, .3); }, { weg: .8, off: .56, cam: [960, 560, 1.03] });
};
