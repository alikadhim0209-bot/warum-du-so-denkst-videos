// Folge 10, Kapitel 01 hook (Teil A). Du haengst am Marktplatz zwischen drei Versprechen, und alle nutzen es praktisch.
module.exports = (S, T) => { const H = require('./_h')(S, T, 1), { Z, A } = H, INK = T.INK, { P, shape, line, rr, ell, smooth, col, clamp } = T;
  // ---------- Welt ----------
  const DU = [-3.6, 1.6, .2], BR = [-19, 8.2, 1.1], OS = [5.2, -8.2, 1.2], BUS = [14, 2.6, 1.3], MA = [-4.6, 1.0], lerp = (a, b, u) => a + (b - a) * u;
  // DU haengt. o.s: Schnuere ueberschreiben
  const haeng = (k, o = {}) => { const { s = {}, z = 0, ...q } = o, ru = q.ruck === undefined ? t => .22 * Math.sin(t * 1.7) : q.ruck, rw = clamp(typeof ru === 'function' ? ru(k.t) : Array.isArray(ru) ? T.kf(ru, k.t) : ru, -1, 1); return H.haengt(k, 'du12', [DU[0], DU[1], DU[2] + z], { emo: 'tired', dx: rw * .2 * k.p3(...DU).ppm, ...q, ruck: rw, schnuere: { brandt: { nach: BR, zug: 1 }, oskar: { nach: OS, zug: 1 }, bus: { nach: BUS, zug: 1 }, brot: { nach: [-10, -.9, .8], zug: .3, enden: ['knoten', 'leer'] }, ...s } }); };
  const AUS = { nach: ['links', 520], randz: 9, zug: 1 }; // in der Totale links aus dem Bild
  const laeufer = (k, n, a, b, o = {}) => H.gang(k, n, a, b, 0, k.d + 2, { emo: 'neutral', ...o });
  const KLAMMERN = { L: [.02, .12, 'grip', 0, 'front', undefined, .92], R: [.02, .2, 'grip', 0, 'front', undefined, .8] };
  const HAUCH = [['6.Sie', 0], ['6.Sie+.4', .5]]; // der Faden wird kurz Paketschnur, nur ein Hauch Gruen
  const lenk = (k, du, name, o) => { const e = k._du.find(q => q.fig === du); e.o = { ...e.o, [name]: { ...(e.o[name] || {}), ...o } }; };

  // 1 Was waere, wenn: DU in der Luft
  Z('1', 'MA.t_mitte', k => { const d = k.d; k.sfx('streng', .15, .25); k.sfx('creak', .42 * d, .2); haeng(k, { ruck: [[0, 0], [.15, 0], [.16 * d, -1, 'out'], [.36 * d, -.6], [.5 * d, 1, 'out'], [.72 * d, .55], [.9 * d, -.35], [d, -.3]], emo: [[0, 'tired'], [.16 * d, 'strain'], [.62 * d, 'tired']], look: [[0, -.5, 0], [.4 * d, -.5, 0], [.5 * d, .5, 0], [.8 * d, 0, 0]] }); }, { mood: 'spannung' });
  // 2 Handgelenk, zwei rote Knoten
  Z('1.Schnur', 'MA.t_nahr', k => { k.sfx('creak', .1, .2); haeng(k, { ruck: t => .3 + .3 * Math.sin(t * 5), noblink: true }); }, { weg: .5, cam: [1130, 560, 1.2] });
  // 3 Totale von oben, unten gehen Leute zur Arbeit
  Z('2', 'MA.t_hoch', k => { laeufer(k, 'm3', [-1.2, 4.4], [-5.6, 4.0]); haeng(k, { s: { brandt: AUS } }); laeufer(k, 'm8', [-6.9, .6], [-4.6, .1]); laeufer(k, 'leser', [1.0, 1.0], [-1.5, .5]); });
  // 4 Uhr
  H.bild('2.Marktplatz', k => { k.sfx('tick', .15, .35); k.sfx('tick', Math.min(1, .8 * k.d), .3); H.uhr(k, 7, 59, { rahmen: 'turm', zittert: 1 }); });
  // 5 zaehlt: links, rechts
  Z('2.drei', 'MA.t_nahr', k => { const d = k.d; haeng(k, { kopf: [[0, -30], [.3 * d, -30], [.55 * d, 32], [d, 32]], look: [[0, -.8, .1], [.3 * d, -.8, .1], [.5 * d, .8, .1]], emo: 'awkward' }); }, { weg: .5 });
  // 6 Der Hund
  Z('2.acht#2', 'MA.t_mitte', k => { const d = k.d; haeng(k, { look: [0, .9], kopf: 0 }); k.prop('dog', { welt: [[0, -4.6, .7], [.42 * d, -3.7, .75, 'out'], [.72 * d, -3.7, .75], [d + .3, -2.4, .7, 'in']], s: .8, mode: k.t > .4 * d && k.t < .74 * d ? 'stand' : 'run', rot: k.kf([[.4 * d, 0], [.5 * d, -20, 'out'], [.68 * d, -20], [.76 * d, 0]]), breit: .3 }); }, { weg: [.3, .6, 'lin'] });
  // 7 Drei Himmelsrichtungen
  Z('3', 'MA.t_hoch', k => { k.sfx('streng', .3, .2); laeufer(k, 'm12', [-6.8, 3.6], [-3.8, 4.6]); haeng(k, { s: { brandt: AUS, bus: { nach: [9, 6, 1.2], zug: 1 } } }); }, { weg: [.35, .75, 'lin'] });
  // 8 Zwanzig Zentimeter
  Z('4', 'MA.t_e10a_schuh', k => { const a = .3 * k.d, x = k.kf([[a, -6.2], [.8 * k.d, -1.6, 'lin']]); haeng(k, { ruck: t => .3 * Math.sin(t * 1.9) }); k.prop('ball', { welt: [x, 1.55], s: .55, rot: (x + 6) * 230 }); }, { weg: .5 });
  // 9, 10 links, rechts
  Z('4.Links', 'MA.t_nahl', k => { const a = Math.max(.12, k.at('4.ziehen') - .1); k.sfx('creak', a, .3); haeng(k, { ruck: [[0, .3], [a, .3], [a + .2, -1, 'out'], [a + .42, -.6], [k.d, -.9]], emo: [[0, 'tired'], [a, 'strain'], [a + .55, 'deadpan']], noblink: true }); }, { weg: .2 });
  Z('4.rechts', 'MA.t_nahr', k => { const a = Math.max(.12, k.at('4.ziehen#2') - .1); k.sfx('creak', a, .3); haeng(k, { ruck: [[0, -.6], [a, -.6], [a + .22, 1, 'out'], [a + .5, .5], [k.d, .75]], emo: [[0, 'deadpan'], [a, 'strain'], [a + .6, 'tired']] }); }, { weg: .5 });
  // 11 Frau Becker klammert
  const becker = (k, o = {}) => A(k, 'becker', [-4.75, 1.15], 20, { emo: 'neutral', ...o }), korb = (k, w = [-5.35, .75]) => k.prop('e10_waeschekorb', { welt: w, s: .85 });
  Z('4.Becker', 'MA.t_mitte', k => { const w = .3 * k.d; k.sfx('click', w, .35); haeng(k, { waesche: 2, look: [-.7, .1], ruck: [[0, .1], [w, .1], [w + .12, -.35, 'out'], [k.d, 0]] }); korb(k); becker(k, { arms: [[0, KLAMMERN], [w + .25, 'down']] }); });
  // 12 Socken
  Z('4.Wäsche', 'MA.t_mitte', k => { k.sfx('click', .1, .3); haeng(k, { waesche: 2, kopf: [[0, 0], [.2 * k.d, 0], [.5 * k.d, 38]], look: [[0, 0, 0], [.2 * k.d, 0, 0], [.4 * k.d, .7, .3]] }); becker(k, { arms: 'down' }); }, { cam: [1010, 500, 1.15], weg: [.3, .7, 'lin'] });
  // 13 Der Zipfel
  Z('5', 'MA.t_e10a_boden', k => { haeng(k, { waesche: 2, ruck: t => .8 * Math.sin(t * 2.2) }); becker(k); }, { weg: .5 });
  // 14 Laken schleift
  Z('5.Laken', 'MA.t_mitte', k => { const e = k.at('5$'); k.sfx('streng', e + .1, .25); haeng(k, { waesche: 2, z: k.kf([[0, 0], [e + .12, 0], [e + .34, .1, 'out']]), look: [-.6, .2], kopf: -20, noblink: k.t > e }); korb(k); becker(k, { arms: 'hips', tilt: -6 }); });
  // 15, 16 Mama kommt aus dem Rathaus
  Z('6', 'MA.t_rat', k => { k.sfx('door', Math.max(.1, k.d - .15), .4); }, { mood: 'neugierig', weg: [0, .2, 'lin'] });
  Z('6.noch', 'MA.t_ratauf', k => { const d = k.d; H.mama(k, [[0, -12.7, -1.4, .75], [.35 * d, -11.1, -1.6, .75, 'lin'], [d + .1, -9.0, -2.0, 0, 'lin']], -12, { legs: 'walk', arms: { L: [.1, 1, 'relax', 0, 'mid'], R: KISSEN }, extra: { knopf: 'offen' } }); }, { weg: [.2, .6, 'lin'] });
  // 17 stellt sich vor die Hand, Kinn hoch
  const KISSEN = [.12, .6, 'relax', 0, 'front', undefined, .9]; // linker Arm vor dem Bauch, damit man das Nadelkissen sieht
  const mama = (k, o = {}) => H.mama(k, o.w || MA, o.b === undefined ? -8 : o.b, { ...o, w: undefined, b: undefined, extra: { knopf: 'offen', ...(o.extra || {}) } });
  Z('6.Sie', 'MA.t_nahl', k => { const v = k.at('6.vor'), h = k.at('6.hebt'), du = haeng(k, { waesche: 2, look: [-.8, .1], kopf: [[0, 0], [v, 0], [v + .5, -30]], emo: 'neutral' }), m = mama(k, { w: [[0, -6.4, .9], [v + .2, ...MA, 'out']], legs: [[0, 'walk'], [v + .2, 'stand']], arms: { L: [.1, 1, 'relax', 0, 'mid'], R: KISSEN }, pitch: [[0, 0], [h, 0], [h + .5, -1.3, 'io']], lean: [[0, 0], [h, 0], [h + .5, -4, 'io']], look: [[0, .3, 0], [h, .3, 0], [h + .4, .2, -1]] }); H.faden(k, du, m, { dick: HAUCH, vorn: 1 }); });
  // 18 Drei Finger
  H.bild('6.Drei', k => { k.sfx('click', .2, .2); H.handgelenk(k, { seite: 'rechts', finger: 'klemm', ort: 'markt', nah: 1.12, schnuere: [{ name: 'faden', farbe: 'gruen', dick: .5 }, { name: 'brandt', farbe: 'rot', dick: 2, zug: 1 }] }); k.draw(c => H.strang(c, [[668, 588], [664, 630], [670, 680], [690, 742]], { farbe: 'rot', dick: 2, w: 46 }), true); });
  // 19 Knopf
  H.bild('6.Damit', k => { const a = k.at('6.ihr'), b = k.at('6.obersten+.2'); k.sfx('plopp', b, .35); const ZU = [[0, 0], [a, .1], [b, 1]], FERN = [[0, .25], [.4 * a, 0], [b + .05, 0], [k.d, .12]]; H.knopf(k, { ort: 'markt', wer: 'mama', finger: 'du', loch2: 0, zu: ZU, fern: FERN });
    k.draw(c => { const q = clamp(k.kf(ZU)), z = q * q * (3 - 2 * q), w = k.kf(FERN), x = 960 + lerp((1 - z) * 150 + 10, 26, z) + w * 900 + 330, y = 540 + 24 + w * 700 + 307, W2 = Math.sin(k.t * 2.4) * 8; // Gelenk wie greif() in _e10_bild.js
      H.strang(c, [[x - 10, y + 10], [x - 120, y + 72], [x - 240, y + 112], [x - 400, y + 138], [x - 600, y + 152], [-200, y + 165]], { farbe: 'rot', dick: 2, w: 46 }); H.strang(c, [[x - 30, y + 70], [x - 60 + W2 * .4, y + 170], [x - 40 + W2, y + 300], [x - 70, 1300]], { farbe: 'gruen', dick: .5, w: 13 });
      c.save(); c.translate(x, y); c.rotate(133 * Math.PI / 180); H.kringel(c, 'band', 'gruen', .5, 9, 208, { y: 44 }); H.kringel(c, 'knoten', 'rot', 2, 46, 208, {}); c.restore(); }, true); });
  // 20 Kinn runter, Faden wird duenn, Brot
  Z('6.zu', 'MA.t_nahl', k => { const e = k.at('7'), du = haeng(k, { waesche: 2, look: [-.8, .1], kopf: -30, emo: 'neutral' }), m = mama(k, { arms: { L: [.1, 1, 'relax', 0, 'mid'], R: KISSEN }, extra: { knopf: 'zu' }, pitch: [[0, -1.3], [.4, 0, 'io']], lean: [[0, -4], [.4, 0]], b: [[0, -14], [e + .4, -14], [k.d, -55]] }); H.faden(k, du, m, { dick: [[0, .5], [.15, .5], [.55, 0]], vorn: 1 }); }, { weg: [.5, .85, 'lin'], cam: [860, 500, 1.12] });
  // 22 Klar! Versprochen!
  Z('8', 'MA.t_nahr', k => { haeng(k, { waesche: 2, kopf: -28, look: [-.6, 0], emo: [[0, 'neutral'], ['8.Versprochen', 'proud']], noblink: true }); }, { weg: .5 });
  // 23 Zupp
  Z('9', 'MA.t_nahl', k => { H.zupp(k, '9.Zupp'); const g = k.at('9.Noch'), du = haeng(k, { waesche: 2, look: [-.8, .1], kopf: -30, emo: 'neutral' }), m = mama(k, { extra: { knopf: 'zu' }, w: [[0, ...MA], [g, ...MA], [g + 1.6, -6.6, .6, 'lin']], b: [[0, -40], [g - .1, -40], [g + .3, -155]], legs: [[0, 'stand'], [g, 'walk']], arms: [[0, 'down'], [g, 'walk']] }); H.faden(k, du, m); lenk(k, du, 'brot', { nach: [m, 'links'] }); }, { weg: .3 });
  // 24 Acht Uhr
  H.bild('10', k => { const a = Math.max(.15, k.at('10.schlägt')); k.sfx('tick', a, .4); k.sfx('bell', a + .15, .45); k.sfx('bell', a + .75, .4); H.uhr(k, k.t < a ? 7 : 8, k.t < a ? 59 : 0, { rahmen: 'turm', zittert: k.t < a ? 1 : 0 }); }, { mood: 'froehlich', cam: [[0, 960, 540, 1.0009], [4, 960, 540, 1.1]] });
  // 25 Brandt
  Z('10.Links', 'SP.hoo2', k => { k.sfx('whistle', .3, .3); const b = A(k, 'brandt', [[0, 1.4, 1.1], [.3 * k.d, 1.4, 1.1], [.55 * k.d, 1.62, 1.1, 'out'], [k.d, 1.75, 1.1]], -20, { lean: [[0, -14], [.3 * k.d, -14], [.5 * k.d, -26, 'out'], [k.d, -22]], legs: 'wide', emo: 'determined', look: [.4, .7], arms: { L: [.02, .12, 'fist', 0, 'front', undefined, .95], R: [.05, .5, 'grip', 0, 'front', undefined, .6] }, hold: { R: H.halt('brandt', 'e10_stoppuhr') } }); H.schnur(k, 'rechts', [b, 'rechts'], { farbe: 'rot', dick: 2, zug: 1 }); }, { weg: [.45, .75, 'lin'], cam: [980, 570, 1.16] });
  // 26 Oskar
  Z('10.Rechts', 'KG.t_oskar', k => { k.sfx('squeak', .4, .25); const x = k.kf([[0, -1.7], [k.d, -2.1, 'in']]), r = (-1.7 - x) * 8; const o = A(k, 'oskar', [x, .62, .3], -100, { legs: 'sit', emo: 'neutral', arms: { L: [.9, 0, 'open', 0, 'front'], R: [.1, .5, 'fist', 0, 'front'] } }); k.prop('e10_bollerwagen', { welt: [x, .5, 0], blick: 0, rad: -r }); H.schnur(k, 'links', [o, 'rechts'], { farbe: 'rot', dick: 2, zug: 1 }); });
  // 27 Jule im Bus
  H.bild('10.Jule', k => { k.sfx('engine', .1, .2); H.voll(k, 'e10_bus', { teil: 'hinten' }); const j = A(k, 'jule12', undefined, undefined, { at: [1090, 1300, 700], dreh: -28, dy: 3 * Math.sin(k.t * 27), emo: 'neutral', look: [[0, -.5, 0], [.35 * k.d, -.5, 0], [.5 * k.d, .5, .9]], pitch: [[0, 0], [.35 * k.d, 0], [.55 * k.d, .4]], blinz: .3, arms: { L: [1.0, -.98, 'open', 0, 'front'], R: [-.1, .3, 'relax', 0, 'front', undefined, .7] } }); H.voll(k, 'e10_bus', { teil: 'vorn', spalt: 1 }); H.schnur(k, 'links', [j, 'rechts'], { farbe: 'rot', dick: 2, zug: 1 }); });
  // 28 DU, drei Richtungen
  Z('10.sitzt', 'MA.t_mitte', k => { k.sfx('streng', .2, .35); haeng(k, { waesche: 2, ruck: t => .5 * Math.sin(t * 9), emo: [[0, 'awkward'], [.4 * k.d, 'strain'], [.8 * k.d, 'tired']] }); }, { weg: [.2, .5, 'lin'] });
  // ---------- Flug: Bus, DU, Waesche, Oskar, Herr Brandt an einer Linie, alles nach rechts ----------
  P.reg('a_hook_buxe', (c, o, t) => { const w = Math.sin(t * 9) * 10; shape(c, T.poly([[-62, -4], [62, -4], [74 + w, 92], [18 + w * .6, 100], [0 + w * .4, 58], [-18 + w * .6, 100], [-74 + w, 92]]), '#ffe1e6', { lw: 7, shW: 14 }); line(c, [[-60, 8], [60, 8]], 7, '#e8829a'); for (const [x, y] of [[-34, 40], [30, 34], [44, 70], [-46, 74]]) { c.beginPath(); c.arc(x + w * y / 100, y, 6, 0, 7); c.fillStyle = col('#e8829a'); c.fill(); } for (const x of [-44, 44]) { c.save(); c.translate(x, 0); P.draw(c, 'e10_klammer', {}, t); c.restore(); } });
  P.reg('a_hook_bus', (c, o, t) => { P.draw(c, 'bus', {}, t); const f = rr(-560, -520, 184, 190, 20); c.save(); c.beginPath(); f(c); c.clip(); c.fillStyle = col('#c9efff'); c.fillRect(-600, -540, 260, 230); H.kopfzu(c, 'jule12', -462, -418, 62, { dreh: -40, emo: 'deadpan', noblink: true }, t); c.restore(); c.beginPath(); f(c); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); });
  P.reg('a_hook_hand', (c, o, t) => { shape(c, rr(-30, -8, 50, 46, 12), '#6fd0c4', { lw: 9, shW: 8 }); shape(c, ell(-4, -20, 30, 26), '#8a5636', { lw: 9, shW: 10 }); for (const x of [-20, -5, 10]) line(c, [[x, -34], [x - 1, -18]], 4, INK); c.save(); c.translate(-6, 10); H.kringel(c, 'schlaufe', 'rot', 2, 13, 44, {}); c.restore(); }); // Faust auf der Fensterkante
  P.reg('a_hook_socken', (c, o, t) => { for (const d of [-1, 1]) { c.save(); c.translate(d * (22 + 30 * (o.auf || 0)), 0); c.rotate(-d * .55 * (o.auf || 0)); P.draw(c, 'e10_socke', { ph: d, flatter: -.2 }, t); P.draw(c, 'e10_klammer', { f: d > 0 ? '#4db4ff' : '#f2c14a' }, t); c.restore(); } });
  P.reg('a_hook_pfeife', (c, o, t) => { const w = Math.sin(t * 13) * 7; c.beginPath(); c.moveTo(60, 6); c.quadraticCurveTo(0, -14 + w, -64, 4 - w); for (const [q, f] of [[12, INK], [6, '#e8453c']]) { c.lineWidth = q; c.strokeStyle = col(f); c.stroke(); } c.save(); c.translate(-78, 4 - w); c.rotate(-.25 + w * .02); P.draw(c, 'e10_pfeife', {}, t); c.restore(); }); 
  // x = Haende von DU; ab = Abstaende hinter DU
  const zug = (k, x, o = {}) => { const { y = .4, wag = 4.4, br = 7.2, bus = 6.4, beine, wa = 1, z = 1.75 } = o, t = k.wt, w = q => .05 * Math.sin(t * 6 + q), L = beine ? { legs: beine } : {};
    if (bus) k.prop('a_hook_bus', { tiefe: o.bt || 0, welt: [x + bus, y + .5], s: o.bs || 2, weit: 5, gross: 4 });
    const b = br && H.fliegt(k, 'brandt', [x - br, y, z + .05 + w(3)], { koerper: 'links', arm: 'einer', phase: 3, emo: 'neutral', schatten: .5, tilt: -44, arms: { L: [-.015, -1.0, 'fist', 0, 'back', undefined, .04], R: [.1, .3, 'relax', 0, 'back', undefined, .1] }, ...L, ...(o.brandt || {}), extra: { stoppuhr: 0 } });
    const o1 = wag && H.fliegt(k, 'oskar', [x - wag, y, z - .02 + w(2)], { koerper: 'links', arm: 'einer', phase: 2, emo: 'joy', tilt: -44, arms: { L: [-.015, -1.0, 'fist', 0, 'back', undefined, .04], R: [.1, .3, 'relax', 0, 'back', undefined, .1] }, ...L, ...(o.oskar || {}) });
    if (wag) k.prop('e10_bollerwagen', { welt: [x - wag - (o.wx || 1.72), y - .03], hoch: z - .12 + w(2.3), rot: 82 + 4 * Math.sin(t * 5), s: .95, rad: t * 9, tiefe: o.wt || -.1, weit: 3, gross: 3, unten: 2 });
    const d = H.fliegt(k, 'du12', [x, y, z + w(0)], { koerper: 'links', arm: 'einer', emo: 'awkward', tilt: -48, arms: { L: [.2, .66, 'open', 0, 'mid', undefined, .1], R: [-.3, -.98, 'fist', 0, 'back', undefined, .05] }, ...L, ...(o.du || {}), schnuere: false });
    for (const [f, q] of [[b, 'L'], [o1, 'L'], [d, 'R']]) if (f && f.gel) f.gel[q].eb = 'vorn'; // Schlaufe trotz Arm hinter dem Kopf malen
    if (o.cape !== 0) H.schicht(k, [{ x: d.handL[0], y: d.handL[1], r: 1.4 * d.ppm, z: (d.z || 1) + 1.1 }], c => { c.translate(d.handL[0], d.handL[1]); c.rotate((106 + 7 * Math.sin(t * 9)) * Math.PI / 180); const q = d.ppm / 400 * .8; c.scale(q, q); P.draw(c, 'e10_laken', { flatter: .5 * Math.sin(t * 13) }, t); }); // hinter den Schnueren
    const S1 = H.duSchnuere(k, d, { bus: { nach: bus ? [x + bus - 1.31 * (o.bs || 2), y + .4, .88 * (o.bs || 2)] : 'rechts', zug: 1 }, oskar: { nach: o1 ? [o1, 'rechts'] : [x - 7, y + .5, z - .1], ueber: [[x - .04, y + .5, z], [x - 1, y + .5, z - .06], [x - 1.9, y + .3, z - .08]], zug: .97 }, brandt: { nach: b ? [b, 'rechts'] : 'links', ueber: wag && b ? [[x - wag + .2, y + .4, z + .12], [x - wag - 2, y + .35, z + .1]] : [], zug: .97 }, brot: { nach: o.brotEnde || [x - 16, y + .4, 1.2], zug: .85, enden: ['knoten', 'leer'] } });
    if (wa && S1.oskar) [['a_hook_socken', .5, { auf: o.socken === undefined ? .6 : o.socken }], ['a_hook_buxe', .63, {}], ['e10_socke', .74, { f: '#ff8a5a', flatter: -1 }], ['e10_klammer', .81, {}]].forEach(([p, u, q], i) => H.anSchnur(k, S1.oskar, Math.min(.95, u + (o.wu || 0)), p, { rot: 24 + 6 * Math.sin(t * 8 + i), vorn: 1, ...q }));
    // Laken weht vom hinteren Arm wie ein Umhang
    if (bus) k.prop('a_hook_hand', { welt: [x + bus - 1.31 * (o.bs || 2), y + .4 - .1], hoch: .9 * (o.bs || 2), s: .85 * (o.bs || 2), schatten: 0 });
    return { d, b, o1, S1 }; };
  const mitte = (k, a, b) => -1.05 + 8 * (a + (b - a) * clamp(k.t / k.d)); // Bildmitte der Fahrt t_flug bei y .4
  Z('11', 'MA.t_flug', k => { const r = k.d - .36; k.sfx('engine', 0, .4); k.sfx('whoosh', r, .5); const b = k.kf([[0, .9], [.6 * k.d, 13, 'in'], [k.d, 24, 'lin']]); k.prop('a_hook_bus', { welt: [b, .55], s: 2, weit: 5, gross: 4 }); const x = k.kf([[0, 0], [r, 0], [k.d - .03, 13, 'in']]); H.haengt(k, 'du12', [DU[0] + x, DU[1], DU[2] + Math.min(.7, x * .4)], { waesche: 2, ruck: [[0, 0], [.5 * k.d, 0], [.62 * k.d, 1, 'out']], emo: 'deadpan', look: [[0, .6, 0], [.5 * k.d, .8, 0]], noblink: true, schnuere: { brandt: { nach: BR, zug: 1 }, brot: { nach: [-10, -.9, .8], zug: .3, enden: ['knoten', 'leer'] }, oskar: { nach: OS, zug: 1 }, bus: { nach: [Math.min(b, 24) - 2.62, .45, 1.76], zug: [[0, .6], [.55 * k.d, 1]] } } }); k.prop('a_hook_hand', { welt: [b - 2.62, .35], hoch: 1.8, s: 1.7, schatten: 0 }); }, { weg: [0, .05, 'lin'] });
  // Die Kamera laeuft in 12 und 13 in einem Zug nach rechts; der Zug faellt an ihr vorbei zurueck: DU, Waesche, Oskar, Herr Brandt
  const F1 = [.05, .3], F2 = [.3, .42], F3 = [.42, .62], F4 = [.62, .74], F5 = [.74, .84], F6 = [.8, .94];
  Z('12', 'MA.t_flug', k => { k.sfx('whoosh2', 0, .5); zug(k, mitte(k, ...F1) + k.kf([[0, -2.6], [.3 * k.d, .5, 'out'], [k.d, 1.3, 'lin']]), { br: 0, bus: 0, y: -1.0 }); }, { weg: [...F1, 'lin'], cam: [960, 500, 1.15] });
  Z('12.Wäsche', 'MA.t_flug', k => { k.sfx('flap', .05, .4); k.sfx('flap', .4 * k.d, .3); zug(k, mitte(k, ...F2) + k.kf([[0, 2.7], [k.d, 3.3, 'lin']]), { br: 0, bus: 0, y: -1.7 }); }, { weg: [...F2, 'lin'], cam: [960, 480, 1.2] });
  Z('12.Oskar', 'MA.t_flug', k => { k.sfx('slide_up', .05, .3); zug(k, mitte(k, ...F3) + k.kf([[0, 3.9], [.35 * k.d, 5.1, 'out'], [k.d, 5.4, 'lin']]), { br: 8.6, bus: 0, y: -.4, oskar: { noblink: true } }); }, { weg: [...F3, 'lin'], cam: [960, 520, 1.12] });
  Z('12.ganz', 'MA.t_hoch', k => { zug(k, k.kf([[0, -5.0], [k.d, -.4, 'lin']]), { y: 1.6, bus: 5.0, bs: 1.7, wag: 4.0, br: 6.8, brandt: { legs: 'lunge' }, brotEnde: 'links', wx: 1.72, wt: -1.2, bt: 1.1, wu: .14 }); }, { weg: .5 });
  Z('12.Waagerecht', 'MA.t_flug', k => { k.sfx('whoosh', 0, .4); zug(k, mitte(k, ...F4) + 9.2 + k.kf([[0, -1.4], [.3 * k.d, 0, 'out'], [k.d, .25, 'lin']]), { br: 8, bus: 0, y: -.6, brandt: { emo: 'deadpan', noblink: true, legs: 'lunge' } }); }, { weg: [...F4, 'lin'], cam: [960, 520, 1.1] });
  Z('13', 'MA.t_flug', k => { const r = zug(k, mitte(k, ...F5) + 8.75 + k.kf([[0, 0], [k.d, .2, 'lin']]), { br: 8, bus: 0, y: -1.6, brandt: { emo: 'angry', legs: 'lunge' } }); const h = r.b.handL, at = (x, y) => [h[0] + x * r.b.ppm, h[1] + y * r.b.ppm, r.b.ppm]; k.prop('a_hook_pfeife', { at: at(-1.2, .3), s: 1, schatten: 0 }); }, { weg: [...F5, 'lin'], cam: [960, 520, 1.2] });
  Z('13.Alle', 'MA.t_flug', k => { const a = Math.min(.55, .36 * k.d); k.sfx('click', a, .4); k.sfx('click', a + .04, .3); zug(k, mitte(k, ...F6) + 4.75 + k.kf([[0, -.2], [k.d, .15, 'lin']]), { y: 1.5, bus: 0, wag: 3.3, br: 6.1, wx: 1.72, wt: -1.2, socken: k.kf([[0, 1], [a, 1], [a + .1, 0, 'out']]), beine: [[0, 'lunge'], [a, 'fliegt']], du: { noblink: true }, brandt: { noblink: true, emo: 'deadpan' } }); }, { weg: [...F6, 'lin'], cam: [960, 520, 1.0] });
};
