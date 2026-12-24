// Kapitel 12, Version 2 – Stadtfest: vom bunten Fest bis zum letzten Moment vor dem Laster.
// Echte Kamera (sets/fahrten/markt.py a1-a17). Unten: Platz, DU und Jule vorn. Oben: Opa am Brunnen, Laster dahinter.
const M3 = require('./_markt3');
module.exports = (S, { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK }) => {
  M3.init({ P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
  const { auf, H, buehne } = M3, TS = 1.9, JUBEL = { L: [.95, -.5, 'open'], R: [.95, -.5, 'open'] };
  // ---------- eigene Requisiten (aus shots/12_stadtfest.js) ----------
  P.reg('stadtfest_kiste', (c) => { shape(c, rr(-62, -66, 124, 66, 8), '#ffd23e', { lw: 8, shW: 16 }); for (let i = 0; i < 4; i++) { shape(c, rr(-50 + i * 27, -100, 18, 42, 7), ['#3fae6a', '#ff8a3a'][i % 2], { lw: 6, sh: false }); shape(c, rr(-47 + i * 27, -110, 12, 12, 3), '#e8453c', { lw: 5, sh: false }); } shape(c, rr(-62, -66, 124, 66, 8), '#ffd23e', { lw: 8, shW: 16 }); shape(c, rr(-24, -50, 48, 16, 8), '#8a5a1a', { lw: 6, sh: false }); });
  P.reg('stadtfest_heck', (c, o) => { // Laster von hinten; Ursprung Boden Mitte, Masse wie truckfront; o.offen = Klappe auf
    for (const x of [-190, 190]) shape(c, rr(x - 52, -122, 104, 126, 22), '#2b2a4a', { shW: 18 }); shape(c, rr(-270, -640, 540, 540, 26), '#3fae6a', { shW: 60 });
    if (o.offen) { shape(c, rr(-228, -590, 456, 440, 12), '#2b3a55', { lw: 9, shW: 40, hi: false }); for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { if (r === 2 && i >= (o.kisten === undefined ? 3 : o.kisten)) continue; c.save(); c.translate(-140 + i * 140, -158 - r * 122); P.draw(c, 'stadtfest_kiste', {}, 0); c.restore(); } for (const d of [-1, 1]) shape(c, poly([[d * 270, -632], [d * 345, -600], [d * 345, -120], [d * 270, -104]]), '#59c283', { shW: 24 }); }
    else { shape(c, rr(-226, -590, 222, 440, 10), '#59c283', { lw: 9, shW: 26 }); shape(c, rr(4, -590, 222, 440, 10), '#59c283', { lw: 9, shW: 26 }); for (const d of [-1, 1]) line(c, [[d * 26, -420], [d * 26, -320]], 14, '#dfe4ee'); if (!o.leer) { c.font = '86px Lilita'; c.textAlign = 'center'; c.lineWidth = 15; c.strokeStyle = col(INK); c.strokeText('LIMO', 0, -470); c.fillStyle = col('#ffe14d'); c.fillText('LIMO', 0, -470); } }
    shape(c, rr(-280, -146, 560, 42, 12), '#dfe4ee', { lw: 9, shW: 14 }); for (const x of [-232, 232]) shape(c, rr(x - 24, -138, 48, 26, 6), '#ff4a4a', { lw: 6, sh: false }); shape(c, rr(-62, -146, 124, 40, 6), '#fffaf0', { lw: 7, sh: false }); c.font = '27px Lilita'; c.textAlign = 'center'; c.fillStyle = col(INK); c.fillText('LI MO 11', 0, -117); });
  P.reg('stadtfest_schild', (c, o) => { line(c, [[0, 0], [0, -190]], 26); line(c, [[0, 0], [0, -190]], 13, '#c98a3a'); c.save(); c.translate(0, -250); c.rotate(o.a || 0); shape(c, rr(-150, -76, 300, 152, 18), '#fff6e0', { shW: 26 }); c.textAlign = 'center'; c.fillStyle = col('#e2263c'); c.font = '46px Lilita'; c.fillText('GEÖFFNET', 0, -18); c.fillStyle = col(INK); c.font = '58px Lilita'; c.fillText('ab 15 Uhr', 0, 44); c.restore(); });
  P.reg('stadtfest_dose', (c, o) => { const q = o.platt || 0; c.save(); c.scale(1 + q * .5, 1 - q * .8); shape(c, rr(-26, -78, 52, 78, 10), '#ff8a3a', { lw: 8, shW: 12 }); shape(c, rr(-26, -56, 52, 26, 0), '#fff6e0', { lw: 6, sh: false }); c.restore(); });
  P.reg('stadtfest_seil', (c) => { for (let x = -640; x < 630; x += 320) line(c, [[x, -120], [x + 160, -62], [x + 320, -120]], 17); for (let x = -640; x < 630; x += 320) line(c, [[x, -120], [x + 160, -62], [x + 320, -120]], 8, '#ff5d73'); for (let x = -640; x <= 640; x += 320) { shape(c, rr(x - 9, -140, 18, 140, 6), '#ffd23e', { lw: 7, shW: 8 }); shape(c, ell(x, -146, 15), '#ffe9a0', { lw: 6, sh: false }); } });
  // ---------- Bausteine ----------
  const WATTE = { p: 'markt_zuckerwatte', y: -34, s: 1.1, rot: 14 };
  const du = (k, o) => k.actor('du14', { ruhig: true, free: k.frozen || undefined, ...o });
  const jule = (k, o) => k.actor('jule14', { ruhig: true, emo: 'happy', arms: { L: [.24, .95, 'relax'], R: [.45, .25, 'grip', 0, 'front'] }, hold: { R: WATTE }, ...o });
  const fest = (k, o = {}) => { if (o.laster !== undefined) M3.laster(k, o.laster, o.lst); M3.band(k); M3.karussell(k); M3.leute(k, o); k.fx('notes', { x: k.p3(-7, 3.4, 2.6).x, y: k.p3(-7, 3.4, 2.6).y, n: 5 }); };
  const O = [-.15, 38.2, H(38.2)]; // Opa am Brunnen, schaut vom Fest weg zur Kirche
  const opa = (k, o = {}) => k.actor('opa', { welt: O, blick: 82, crutches: true, ruhig: true, free: false, emo: 'deadpan', arms: 'armrest', ...o });
  const OA = [-.62, 38.0, H(38)]; // fuer die Einstellungen mit rollendem Laster (Ausschnitt weiter rechts)
  const zzz = (k, o, dx = 90) => k.fx('zzz', { x: o.head[0] + dx, y: o.head[1] - o.r * .9 });
  const schlaf = (k, o = {}) => { const q = opa(k, { emo: 'sleep', tilt: 8, ...o }); zzz(k, q); return q; };
  const TANZ = k => ({ L: [.45, .15, 'fist', 0, 'front'], R: [.4, .1 + Math.sin(k.t * 9) * .1, 'fist', 0, 'front'] });
  const fahrer = (k, o = {}) => { const a = k.actor('fahrer', { ruhig: true, free: false, emo: 'joy', tilt: Math.sin(k.t * 9) * 6, arms: TANZ(k), ...o }); k.fx('notes', { x: a.head[0] + a.r * 1.1, y: a.head[1] - a.r, n: 3 }); return a; };
  const STAPEL = [-2.35, 34.9], stapel = (k, n) => { for (let i = 0; i < n; i++) k.prop('stadtfest_kiste', { welt: auf(...STAPEL), hoch: i * .3, s: 1.8, schatten: i ? 0 : 1, tiefe: -.01 * i }); };
  const heck = (k, y, o = {}) => k.prop('stadtfest_heck', { welt: auf(-.55, y), s: TS, offen: 1, kisten: 2, breit: 1.1, ...o });

  // ================= Das Fest =================
  // 1 Kapelle, tief und schraeg
  S(1, 'markt_a', { fahrt: 'markt_a2' }, k => {
    k.trans('fade', .25); k.mood('kapelle'); k.weg([0, .55, 'lin']); k.cam([960, 500, 1.15]); M3.band(k); k.fx('notes', { x: 700, y: 330, n: 6 }); k.fx('burst', { x: 1000, y: 260, t0: .05, n: 60, v: 520, dur: 2 }); k.sfx('tada', .05, .7);
  });
  // 2 Totale
  S([2, 'Samstag'], 'markt_a', { fahrt: 'markt_a1' }, k => {
    k.weg([0, .75, 'lin']); fest(k); jule(k, { welt: [1.0, -8.0], blick: 125, emo: 'laugh' }); du(k, { welt: [-.35, -8.3], blick: 75, emo: 'joy', arms: 'hips' }); k.fx('confetti', { n: 40 }); k.sfx('applause', .1, .5); k.sfx('laugh', .8, .4);
    k.prop('pigeon', { welt: [[0, [-4, 0, 4.4]], [k.d, [5, 2, 5], 'lin']], fly: 1, shadow: false });
  });
  // 3 Bergstrasse: der Ball kullert herunter
  S([2, 'Die'], 'markt_a', { fahrt: 'markt_a10' }, k => {
    k.weg([0, .7, 'lin']);
    k.actor('m9', { welt: [[0, auf(2.0, 17)], [k.d, auf(1.9, 18.6), 'lin']], blick: 92, ruhig: true, legs: 'walk', arms: 'walk', lean: 8 }); k.actor('m6', { welt: [[0, auf(-1.9, 21)], [k.d, auf(-1.8, 22.4), 'lin']], blick: 90, ruhig: true, legs: 'walk', arms: 'walk', lean: 8 });
    const q = Math.pow(clamp((k.t + .15) / (k.d + .1)), 1.5), y = 31 - q * 26.5, b = Math.abs(Math.sin(k.t * 9)); k.prop('ball', { welt: auf(-.2 + Math.sin(q * 5) * .35, y), hoch: b * (.25 + .5 * q), rot: k.t * 700, s: 1.3 });
    [.5, .85, 1.2, 1.55].forEach((t, i) => k.sfx('boing', t, .2 + i * .12));
  });
  // 4 Unten: Taenzer von hinten vor der Buehne
  S([2, 'unten'], 'markt_a', { fahrt: 'markt_a2' }, k => {
    k.weg([.3, 1, 'lin']); M3.band(k); k.fx('notes', { x: 760, y: 330, n: 5 }); k.fx('notes', { x: 1300, y: 330, n: 4, color: '#ff9ec2' });
    [['m4', -7.8, .9], ['m14', -3.55, 2.1]].forEach(([n, x, y], i) => k.actor(n, { welt: [x, y], zu: buehne(0, 0), ruhig: true, dy: -Math.abs(Math.sin(k.t * 5.2 + i)) * 20, arms: i % 2 ? 'cheer' : 'wave', tilt: Math.sin(k.t * 5.2 + i) * 7 }));
  });
  // 5 Karussell, Kamera zieht vorbei
  S([2, 'daneben'], 'markt_a', { fahrt: 'markt_a3' }, k => {
    k.weg([0, 1, 'lin']); M3.karussell(k, k.t + 1); k.actor('karussell', { welt: [8.2, -.4], zu: [4, -3], ruhig: true, emo: 'happy', arms: 'wave' }); k.sfx('ding', .3, .4); k.sfx('laugh', .8, .45); k.sfx('bell', 1.5, .3);
  });
  // 6 Huepfburg: noch zu
  S([2, 'Die', 2], 'markt_a', { fahrt: 'markt_a5' }, k => {
    const d = k.w('drei'), z1 = [4.1, -11.6], z2 = [4.95, -11.2]; k.weg([[0, 0], [k.d, 1, 'lin']]);
    k.prop('markt_huepfburg', { welt: [6.6, -15.6], s: 1.75, wob: .4, breit: 2.6 }); k.prop('stadtfest_seil', { welt: [5.7, -13.0], s: 1.5 });
    k.prop('stadtfest_schild', { welt: [3.9, -13.0], a: k.kf([[0, 0], [d - .15, 0], [d, .16], [d + .2, -.12], [d + .4, .08], [d + .6, 0]]), s: 1.8 });
    const hu = i => k.t < d + i * .15 ? -Math.abs(Math.sin(k.t * 7 + i)) * 26 : 0;
    k.actor('zwilling1', { welt: z1, blick: [[0, -50], [d + .1, -50], [d + .75, 60, 'io']], ruhig: true, emo: [[0, 'star'], [d, 'sad']], arms: [[0, JUBEL], [d, 'down']], dy: hu(0), crouch: [[d, 0], [d + .4, .15]] }); k.actor('zwilling2', { welt: z2, blick: [[0, -75], [d + .3, -75], [d + .9, 110, 'io']], ruhig: true, emo: [[0, 'star'], [d + .15, 'annoyed']], arms: [[0, JUBEL], [d + .15, 'crossed']], dy: hu(1) });
    k.sfx('boing', .3, .4); k.sfx('boing', .9, .4); k.sfx('creak', d, .5); k.sfx('aww', d + .2, .5);
  });
  // 7 Jule vorne mit Zuckerwatte
  S([2, 'Jule'], 'markt_a', { fahrt: 'markt_a4' }, k => {
    const i = k.w('isst'), A = (x, y) => ({ L: [.2, .95, 'relax'], R: [x, y, 'grip', 0, 'front', undefined, .6] }); k.weg([.0, .8, 'lin']); k.schaerfe(4, 4); M3.leute(k, { ohne: ['m11', 'm5', 'm20'] }); M3.band(k); M3.karussell(k);
    du(k, { welt: [-.95, -7.0], zu: [.3, -7.4], emo: [[0, 'neutral'], [i + .5, 'smile']], arms: 'hips', look: [.5, .1] });
    jule(k, { welt: [.42, -7.4], blick: -112, emo: [[0, 'smile'], [i, 'joy'], [i + .5, 'happy']], noblink: true, arms: [[0, A(.5, .2)], [i - .05, A(.02, .02)], [i + .55, A(.5, .2)]], hold: { R: { p: 'markt_zuckerwatte', s: 1.1, y: -34, rot: 8 } }, overHead: c => { if (k.t > i + .5) for (const [x, y, r] of [[-22, 84, 14], [4, 92, 16], [28, 82, 12]]) shape(c, ell(x, y, r), '#ff9ed0', { lw: 5, sh: false }); } });
    k.sfx('munch', i + .1, .7); k.sfx('munch', i + .5, .4);
  });

  // ================= Opa am Brunnen =================
  // 8 Er parkt; hinter ihm der Laster
  S(3, 'markt_a', { fahrt: 'markt_a6' }, k => {
    const p = k.w('Brunnen') + .1; k.weg([0, .6, 'lin']); k.schaerfe(9, 3);
    fahrer(k, { welt: auf(-1.5, 34.7), zu: [-.5, 33], arms: 'hips' }); stapel(k, 1);
    opa(k, { welt: [[0, [-2.9, 38.6, O[2]]], [p, O, 'out']], blick: [[0, 0], [p - .5, 0], [p + .4, 82, 'io']], wheel: [[0, 0], [p, 9, 'out']], arms: [[0, { L: [.1, .72, 'grip', 0, 'front'], R: [.1, .72, 'grip', 0, 'front'] }], [p + .1, 'armrest']], emo: [[0, 'neutral'], [p + .5, 'calm']], lean: [[0, 5], [p, 0]] });
    k.sfx('squeak', .2, .35); k.sfx('squeak', .7, .3); k.sfx('click', p + .1, .7); k.sfx('drip', p + .6, .3);
  });
  // 9 Er mag die Kapelle nicht: eine Note fliegt vorbei
  S([3, 'Er'], 'markt_a', { fahrt: 'markt_a7' }, k => {
    const n = k.w('Kapelle'); k.weg([0, .4, 'lin']); k.schaerfe(4, 4);
    opa(k, { emo: [[0, 'deadpan'], [n, 'annoyed']], look: [[0, 0, 0], [.35, -.9, -.2], [n + .5, -.9, -.2], [n + .6, 0, 0]], kopf: [[0, 0], [.4, -28, 'io']], noblink: true });
    for (let i = 0; i < 3; i++) { const u = clamp((k.t - .05 - i * .28) / 1.2); if (u > 0 && u < 1) k.draw(c => { c.translate(360 + u * 420, 330 + i * 60 + Math.sin(u * 9 + i) * 36); c.scale(1.7, 1.7); c.globalAlpha = Math.min(1, (1 - u) * 5); shape(c, ell(0, 0, 17, 13, -.4), '#ffd23e', { lw: 6, sh: false }); line(c, [[15, -4], [15, -58], [38, -46]], 9); }); } k.sfx('honk', .5, .2);
  });
  // 10 "Ich hoer sie von hier schon zu gut." Augen zu
  S(4, 'markt_a', { fahrt: 'markt_a7' }, k => {
    const g = k.we('gut'), z = k.w('Augen') - .1; k.weg([.45, 1, 'lin']); k.cam([[0, 960, 500, 1.12], [k.d, 960, 480, 1.2]]); k.schaerfe(4, 5);
    const o = opa(k, { blick: 72, emo: [[0, 'deadpan'], [z, 'tired'], [z + .35, 'sleep']], look: [[0, 0, 0], [g, 0, 0], [g + .1, .3, .2]], tilt: [[0, 0], [z + .1, 0], [z + .6, 9]], noblink: k.t > g - .3 }); if (k.t > z + .4) zzz(k, o, 130); k.sfx('snore', z + .35, .5);
  });
  // 11 Von hinten: die Kruecken am Stuhl
  S(6, 'markt_a', { fahrt: 'markt_a8' }, k => {
    const r = k.w('Krücken'); k.weg([0, 1, 'lin']); const wk = k.t > r - .1 && k.t < r + .35 ? Math.sin(k.t * 40) * .02 : 0; // zwei Kruecken im Gurt, rechts neben dem Kopf
    const o = opa(k, { tilt: -7, emo: 'sleep', crutches: false, front: c => { for (const [x, a] of [[128, .1], [186, .16]]) { c.save(); c.translate(x, -400); c.rotate(a + wk); c.scale(1.15, 1.15); P.draw(c, 'crutch', { worn: 1 }, 0); c.restore(); } shape(c, rr(30, -300, 190, 30, 10), '#e8553c', { lw: 7, shW: 8 }); shape(c, rr(100, -306, 34, 42, 7), '#ffd23e', { lw: 6, shW: 6 }); } }); zzz(k, o, -230);
    k.sfx('ding', r, .5); k.sfx('tock', r - .1, .4); k.sfx('snore', .3, .3);
  });
  // 12 "Zum Angucken, sagt er." Ein Auge auf, wieder zu
  S([6, 'Die', 2], 'markt_a', { fahrt: 'markt_a7' }, k => {
    const a = k.w('Angucken') - .15, s = k.w('sagt', 1) + .2, im = k.w('immer') - .1; k.weg([[0, .15], [k.d, .75, 'lin']]); k.schaerfe(4, 5); const tipp = v => ({ L: [.3, .7, 'relax', 0, 'front'], R: [.72, v, 'palm', 0, 'back'] });
    const o = opa(k, { kopf: [[0, 0], [a, 0], [a + .4, 34, 'io'], [s, 34], [s + .5, 0, 'io']], emo: [[0, 'sleep'], [a - .1, 'deadpan'], [s + .15, 'sleep']], look: [[0, 0, 0], [a, .8, .1], [s, .8, .1]], tilt: [[0, 7], [a, 0], [s, 0], [s + .5, 9]], arms: [[0, 'armrest'], [im - .2, tipp(-.02)], [im + .16, tipp(.1)], [im + .5, tipp(-.02)], [im + 1.0, 'armrest']] }); if (k.t < a - .1 || k.t > s + .5) zzz(k, o, 120);
    k.sfx('tock', im, .5); k.sfx('tock', im + .3, .5); k.sfx('squeak', a, .25);
  });

  // ================= Der Laster =================
  // 13 Schwenk vom schlafenden Opa auf den Laster
  S(7, 'markt_a', { fahrt: 'markt_a6' }, k => {
    const g = k.w('Getränkelaster'); k.weg([[0, 1], [k.d, .35, 'lin']]); k.cam([[0, 860, 600, 1.2], [g - .2, 860, 600, 1.2], [g + .5, 1010, 520, 1.14, 'io']]); schlaf(k); stapel(k, 1); k.sfx('whoosh', g - .2, .4); k.sfx('honk', g + .1, .25);
  });
  // 14 Elf Tonnen: tief am Heck
  S([7, 'Elf'], 'markt_a', { fahrt: 'markt_a13' }, k => {
    k.weg(0); k.shake(.24, .4, 20); k.fx('dust', { x: k.p3(-1.5, 33, H(33)).x, y: k.p3(-1.5, 33, H(33)).y, t0: .24, s: 1.6 }); k.text('11 t', { at: [1500, 330], size: 330, t0: .12, color: '#ffd23e', rot: -5, style: 'drop' }); k.sfx('bigthud', .24, .9); k.sfx('creak', .5, .5);
  });
  // 15 Der Fahrer laedt Kisten ab, Opa schnarcht
  S([7, 'Der'], 'markt_a', { fahrt: 'markt_a6' }, k => {
    const b = k.w('ab') + .05, g = .35, HALT = { L: [.0, .45, 'grip', 0, 'front', undefined, .8], R: [.0, .45, 'grip', 0, 'front', undefined, .8] }; k.weg([.35, .85, 'lin']); k.cam([960, 590, 1.12]);
    const drin = k.t > .58 && k.t < b; stapel(k, k.t >= b ? 2 : 1);
    fahrer(k, { welt: [[0, auf(-1.05, 34.5)], [.5, auf(-1.05, 34.5)], [b - .3, auf(-1.75, 34.8), 'lin']], blick: [[0, -100], [.35, -100], [.75, -190, 'io'], [k.d, -190]], legs: [[0, 'stand'], [.5, 'walk'], [b - .3, 'stand']], lean: [[0, 6], [.5, 0], [b - .2, 0], [b, 12], [b + .4, 0]], tilt: 0, arms: [[0, 'up'], [g, HALT], [b + .1, 'hips']], front: drin ? (c, i) => { c.save(); c.translate(i.neck[0] + Math.sin(i.dreh * Math.PI / 180) * 110, i.neck[1] + 190); c.scale(1.5, 1.5); P.draw(c, 'stadtfest_kiste', {}, 0); c.restore(); } : undefined });
    schlaf(k); k.sfx('metal', .35, .35); k.sfx('thud', b + .05, .7); k.sfx('crack', b + .06, .2);
  });
  // 16 Er merkt nichts: Kopfhoerer, tanzt
  S([7, 'Er'], 'markt_a', { fahrt: 'markt_a14' }, k => {
    k.weg([0, 1, 'lin']); k.schaerfe(4, 4); stapel(k, 2); const a = fahrer(k, { welt: auf(-1.75, 34.9), zu: [-3.0, 38.6], emo: 'joy' }); k.fx('notes', { x: a.head[0] - a.r * 1.6, y: a.head[1] - a.r * .6, n: 4, color: '#8fe0c0' });
  });
  // 17 Klacken: Handbremse im Fahrerhaus (gezeichnet, draussen das Fest)
  S([7, 'Klacken'], 'markt_a', { fahrt: 'markt_a15', off: -.16 }, k => {
    k.weg(0); const t1 = .12, t2 = .38, t3 = .66; k.cam([[0, 960, 600, 1.04], [t3, 1010, 640, 1.14], [k.d, 1020, 650, 1.2]]); k.shake(t1, .15, 9); k.shake(t2, .15, 9); k.shake(t3, .25, 16);
    const a = k.kf([[0, -58], [t1, -58], [t1 + .06, -44, 'out'], [t2, -44], [t2 + .06, -30, 'out'], [t3 - .08, -34], [t3 + .1, 4, 'in'], [t3 + .2, -2]]);
    k.draw(c => { // Armaturenbrett, Fenster, Lenkrad, Hebel
      const T = k.t; c.beginPath(); c.rect(-120, -120, 2160, 1400); rr(120, -40, 1680, 560, 60)(c); c.fillStyle = col('#4a5478'); c.fill('evenodd'); c.beginPath(); rr(120, -40, 1680, 560, 60)(c); c.strokeStyle = col(INK); c.lineWidth = 16; c.stroke();
      shape(c, smooth([[-160, 560], [300, 470], [960, 450], [1620, 470], [2100, 560], [2100, 1300], [-160, 1300]]), '#5d6a94', { shW: 60, lw: 14 }); shape(c, rr(822, 556, 330, 150, 24), '#2b2a4a', { lw: 10, shW: 20 }); c.font = '78px Lilita'; c.textAlign = 'center'; c.fillStyle = '#7dff8a'; c.fillText('14:29', 987, 660);
      c.save(); c.translate(960, -20); c.rotate(Math.sin(T * 5) * .12 + (T > t3 ? .16 : 0)); line(c, [[0, 0], [0, 190]], 9); shape(c, poly([[0, 170], [64, 262], [30, 262], [80, 350], [-80, 350], [-30, 262], [-64, 262]]), '#7ee08a', { shW: 18 }); c.restore();
      c.save(); c.translate(420, 800); c.beginPath(); c.ellipse(0, 0, 340, 300, 0, 0, 7); c.strokeStyle = col(INK); c.lineWidth = 74; c.stroke(); c.strokeStyle = col('#2f2c55'); c.lineWidth = 50; c.stroke(); shape(c, ell(0, 20, 96, 84), '#3f3c6b', { shW: 24 }); for (const d of [-1, 1]) { line(c, [[d * 90, 20], [d * 310, -20]], 62); line(c, [[d * 90, 20], [d * 310, -20]], 40, '#3f3c6b'); } c.restore();
      shape(c, rr(960, 900, 300, 260, 40), '#2b2a4a', { shW: 30 }); c.save(); c.translate(1080, 960); c.rotate(a * Math.PI / 180); line(c, [[0, 0], [330, 0]], 84); line(c, [[0, 0], [330, 0]], 56, '#8b93ad'); shape(c, rr(240, -58, 270, 116, 52), '#e8453c', { shW: 34, lw: 13 }); for (let i = 0; i < 3; i++) line(c, [[320 + i * 46, -30], [320 + i * 46, 30]], 9, 'rgba(60,10,40,.45)'); shape(c, ell(512, 0, 26, 34), '#dfe4ee', { lw: 10, shW: 10 }); c.restore(); shape(c, rr(940, 960, 340, 200, 30), '#3b3f63', { shW: 30 }); c.save(); c.translate(1110, 1045); shape(c, ell(0, 0, 46), '#ffd23e', { lw: 9, shW: 12 }); c.font = '62px Lilita'; c.textAlign = 'center'; c.fillStyle = col(INK); c.fillText('P', 0, 22); c.restore(); });
    [[t1, 'KLACK', [1330, 150], 110], [t2, 'KLACK', [1600, 260], 130], [t3, 'KLACK!', [1400, 330], 230]].forEach(([t, s, at, z], i) => { k.text(s, { at, size: z, t0: t, t1: i < 2 ? t + .28 : undefined, color: i < 2 ? '#ffffff' : '#ff5d5d', rot: [-8, 6, -6][i] }); k.sfx('click', t, .8 + i * .1); }); k.sfx('metal', t3, .7); 
  });
  // 18 Der Laster ruckt
  S([7, 'Handbremse'], 'markt_a', { fahrt: 'markt_a12', off: .12 }, k => {
    const j = .55; k.weg([0, .5, 'lin']); k.cam([1000, 570, 1.12]); const y = k.kf([[0, 33.5], [j, 33.5], [j + .14, 32.9, 'in'], [j + .3, 33.05, 'out'], [k.d, 32.95]]);
    heck(k, y, { rot: k.kf([[j, 0], [j + .1, 1.4], [j + .25, -1], [j + .42, .4], [j + .6, 0]]) }); if (k.t > j) k.fx('dust', { x: k.p3(-1.4, 33, H(33)).x, y: k.p3(-1.4, 33, H(33)).y, t0: j + .08, s: 1 }); stapel(k, 3);
    fahrer(k, { welt: auf(-1.75, 35.0), blick: 150 }); schlaf(k, { welt: OA }); k.sfx('creak', j, .9); k.sfx('tock', j + .14, .5);
  });
  // 19 Das Rad kriecht los
  S(8, 'markt_a', { fahrt: 'markt_a9', lead: .1 }, k => {
    k.mood('spannung'); const r = k.w('rollt') - .1, w = k.kf([[0, 0], [r, 0], [k.d, .75, 'in']]), y = 21.6 - w; k.weg(0); k.cam([[0, 960, 600, 1.1], [k.d, 1010, 620, 1.2]]);
    k.prop('truck', { welt: [.25, y, H(y)], s: 2.2, rot: 15.1, wheel: w / .5, breit: 3, weit: 6, dick: .3 }); const D = 19.45; k.prop('stadtfest_dose', { welt: [-.1, D, H(D)], rot: 15, s: 1.2, platt: k.kf([[k.d - .22, 0], [k.d - .05, 1]]) });
    if (k.t > r) k.fx('dust', { x: 900, y: k.p3(.25, 20.2, H(20.2)).y, t0: r, s: 1.2 }); k.sfx('creak', r, .8); k.sfx('rumble', r + .1, .45); k.sfx('crack', k.d - .12, .5);
  });
  // 20 Erst ganz langsam: die Taube ist schneller
  S([8, 'Erst'], 'markt_a', { fahrt: 'markt_a12' }, k => {
    k.weg(.5); const y = 32.6 - k.t * .75; heck(k, y); stapel(k, 3); fahrer(k, { welt: auf(-1.75, 35.0), blick: 150 });
    k.prop('pigeon', { welt: [[0, [1.0, 36.4, H(36.4)]], [k.d, auf(-1.0, 33.0), 'lin']], flip: true, dy: -14 - Math.abs(Math.sin(k.t * 11)) * 8, rot: Math.sin(k.t * 11) * 6, s: 1.2, tiefe: -.2 }); schlaf(k, { welt: OA });
    for (let t = .2; t < k.d; t += .28) k.sfx('tick', t, .3); k.sfx('rumble', .1, .4); k.sfx('snore', .5, .3);
  });
  // 21 Dann nicht mehr
  S([8, 'Dann'], 'markt_a', { fahrt: 'markt_a10' }, k => {
    k.weg(.8); k.cam([960, 480, 1.2]); k.shake(0, k.d, 10); M3.laster(k, k.kf([[0, 33], [k.d, 21, 'in']])); k.fx('speed', { a: .4, r: 620 }); k.sfx('rumble', 0, 1); k.sfx('whoosh2', .3, .7); k.sfx('metal', .5, .5);
  });

  // ================= DU sieht ihn =================
  const D = [-.3, -8.2];
  // 22 Gegenrichtung: DU von vorn, der Keks faellt
  S(9, 'markt_a', { fahrt: 'markt_a16' }, k => {
    const s = k.w('siehst') + .05; k.weg([[0, 0], [s, .2, 'lin'], [s + .5, 1, 'aus']]); k.schaerfe(4.2, 5); k.actor('m3', { welt: [1.2, -10.8], blick: 120, ruhig: true, emo: 'happy', arms: 'hips' }); k.actor('m9', { welt: [-2.2, -11.2], blick: 80, ruhig: true, emo: 'joy', arms: 'wave' });
    const kk = { R: { p: 'cookie', s: 1.1, y: -10 } };
    const h = du(k, { welt: D, blick: [[0, 128], [s - .05, 128], [s + .4, 84, 'io']], emo: [[0, 'smile'], [s, 'surprised'], [s + .35, 'shocked']], look: [[0, -.3, 0], [s - .1, -.3, 0], [s, .1, -.35]], noblink: true, arms: [[0, { L: [.24, .95, 'relax'], R: [.12, .15, 'grip', 0, 'front'] }], [s + .2, { L: [.25, .7, 'open'], R: [.25, .6, 'open'] }]], hold: [[0, kk], [s + .22, null]] });
    if (k.t > s + .22) k.prop('cookie', { at: [h.neck[0] + 20, h.neck[1] + 90, h.ppm], dy: [[s + .22, 0], [s + .65, 600, 'in']], rot: k.t * 400, s: 1.1 }); k.sfx('gasp', s + .05, .8); k.sfx('suspense_hit', s + .2, .8);
  });
  // 23 Du siehst die Kapelle ... und oben den Laster
  S([9, 'Du', 2], 'markt_a', { fahrt: 'markt_a1' }, k => { k.weg([.5, .75, 'lin']); k.cam([[0, 800, 460, 1.2], [k.d, 850, 460, 1.2]]); fest(k, { laster: k.kf([[0, 32], [k.d, 27, 'lin']]) }); k.sfx('rumble', 0, .5); });
  // 24 Karussell
  S([9, 'Karussell'], 'markt_a', { fahrt: 'markt_a3' }, k => { k.weg(.9); M3.karussell(k, k.t + 3.1); k.sfx('laugh', 0, .6); });
  // 25 Jule lacht, hinter ihr kommt er
  S([9, 'Jule'], 'markt_a', { fahrt: 'markt_a4' }, k => {
    k.weg([.4, 1, 'lin']); k.schaerfe(12, 3); M3.laster(k, k.kf([[0, 26], [k.d, 20, 'lin']])); jule(k, { welt: [-.2, -7.3], blick: -112, emo: 'laugh', tilt: Math.sin(k.t * 6) * 3 }); k.sfx('laugh', .1, .5); k.sfx('rumble', 0, .7); k.sfx('heart', .5, .7);
  });
  // 26 Keiner hoert was
  const VIER = (k, o = {}) => [['brandt', -1.2, 5.7, -60, 'laugh', 'hips'], ['m15', 2.75, 6.0, -120, 'joy', JUBEL], ['m22', 1.75, 5.7, -130, 'laugh', 'hips']].forEach(([n, x, y, b, e, a], i) => k.actor(n, { welt: [x, y], blick: b, ruhig: true, emo: e, arms: a, dy: -Math.abs(Math.sin(k.wt * 5.2 + i)) * 12, tilt: Math.sin(k.wt * 6 + i) * 4, ...o }));
  S([9, 'Keiner'], 'markt_a', { fahrt: 'markt_a10' }, k => { k.weg([.2, 1, 'lin']); k.shake(0, k.d, 4); M3.laster(k, k.kf([[0, 20], [k.d, 16.5, 'lin']])); VIER(k); k.sfx('laugh', 0, .8); k.sfx('rumble', 0, .6); });
  // 27 Das Akkordeon ist lauter
  S([9, 'das', 2], 'markt_a', { fahrt: 'markt_a17' }, k => {
    k.mood('kapelle'); const l = k.w('lauter'), q = Math.sin(k.t * 9), B = buehne(.1, -1.05); k.weg(0); k.shake(l, .4, 14); const p = k.p3(B[0], B[1], B[2] + 1); 
    M3.band(k, { nur: ['akkordeon'], st: { blick: -58 }, akk: { tilt: q * 6, dy: -Math.abs(q) * 12 } }); k.draw(c => { for (let i = 0; i < 4; i++) { const u = (k.t * 1.8 + i / 4) % 1; c.globalAlpha = (1 - u) * .55; c.beginPath(); c.ellipse(p.x, p.y, 420 + u * 800, 260 + u * 500, 0, 0, 7); c.strokeStyle = col('#ffe14d'); c.lineWidth = 14; c.stroke(); } });
    k.fx('notes', { x: 420, y: 420, n: 5 }); k.fx('notes', { x: 1500, y: 420, n: 5, color: '#ff9ec2' });
  });
  // 28 Dreiundvierzig Menschen
  S(10, 'markt_a', { fahrt: 'markt_a1' }, k => {
    k.mood('spannung'); const m = k.w('Menschen'); k.weg([.0, .9, 'lin']); fest(k, { laster: k.kf([[0, 17], [k.d, 13, 'lin']]) }); jule(k, { welt: [1.0, -8.0], blick: 125, emo: 'laugh' }); du(k, { welt: [-.35, -8.3], blick: 86, emo: 'shocked', arms: { L: [.3, .6, 'open'], R: [.3, .6, 'open'] } });
    const n = Math.round(k.kf([[0, 1], [m, 43, 'out']])); k.text(String(n), { at: [1330, 200], size: 300, color: '#ffd23e', style: 'none' }); for (let i = 0; i < 9; i++) k.sfx('tick', i * m / 9, .5); k.sfx('drum', m, .8); k.sfx('rumble', 0, .6);
  });
  // 29 Acht Meter
  S([10, 'Acht'], 'markt_a', { fahrt: 'markt_a10' }, k => {
    k.weg(.7); k.shake(0, k.d, 9); const y = k.kf([[0, 12.6], [k.d, 11.4, 'lin']]); M3.laster(k, y); VIER(k);
    k.draw(c => { const q = EASE.out(clamp(k.t / .22)), y1 = y - .3 - (y - .3 - 4.7) * q, a = k.p3(0, y - .3), b = k.p3(0, y1); for (const [w, f] of [[34, INK], [17, '#ffd23e']]) { line(c, [[a.x, a.y], [b.x, b.y]], w, f); line(c, [[a.x - .5 * a.ppm, a.y], [a.x + .5 * a.ppm, a.y]], w * .7, f); line(c, [[b.x - .5 * b.ppm, b.y], [b.x + .5 * b.ppm, b.y]], w, f); } });
    k.text('8 Meter', { at: [960, 130], size: 165, t0: .02, color: '#ff5d5d', rot: -3 }); k.sfx('drum', .02, 1); k.sfx('rumble', 0, .9);
  });

  // ================= Die Entscheidung =================
  const SCHUH = [-.55, -8.15], steinchen = (k, a) => { for (let i = 0; i < 14; i++) { const x = -1.3 + i * .15 + rnd(i) * .1, y = -8.65 + rnd(i + 5) * 1.0, p = k.p3(x, y); k.draw(c => { const h = Math.abs(Math.sin(k.t * 19 + i * 1.7)) * a * (.01 + rnd(i + 9) * .03) * p.ppm; shape(c, ell(p.x, p.y - h, 7 + rnd(i + 2) * 6, 6 + rnd(i + 2) * 4), ['#b9a99a', '#d6c8b4', '#9a8f9c'][i % 3], { lw: 5, sh: false }); }); } };
  // 30 Schuhe, der Boden zittert, hinten kommt er
  S(11, 'markt_a', { fahrt: 'markt_a11' }, k => {
    k.mood('keine'); k.weg([0, .8, 'lin']); k.cam([960, 700, 1.2]); k.shake(0, k.d, 5); M3.laster(k, k.kf([[0, 13.5], [k.d, 12.4, 'lin']])); du(k, { welt: SCHUH, blick: 88, free: false, arms: 'down', dx: Math.sin(k.t * 43) * 2, crouch: .03 }); steinchen(k, 1); for (let t = .05; t < k.d; t += .55) k.sfx('heart', t, .9); k.sfx('rumble', 0, .5);
  });
  // 31 "... nie wieder machst": DU von vorn, Blick wandert zum Fuss
  S([11, 'nie'], 'markt_a', { fahrt: 'markt_a16' }, k => {
    const m = k.w('machst'); k.weg([.4, 1, 'lin']); k.cam([[0, 960, 480, 1.05], [k.d, 960, 450, 1.2]]); k.schaerfe(4.2, 6); k.shake(0, k.d, 4);
    du(k, { welt: D, blick: 84, emo: [[0, 'worried'], [m, 'neutral'], [m + .45, 'determined']], look: [[0, .1, -.3], [m - .05, .1, -.3], [m + .05, 0, 1], [m + .45, 0, 1], [m + .5, .1, -.2]], pitch: [[m, 0], [m + .2, .8], [m + .45, .8], [m + .6, 0]], noblink: true, arms: { L: [.15, .8, 'fist'], R: [.15, .8, 'fist'] } }); for (let t = .1; t < k.d; t += .42) k.sfx('heart', t, 1); k.sfx('rumble', 0, .35);
  });
  // 32 Du hebst den Fuss
  S(12, 'markt_a', { fahrt: 'markt_a11' }, k => {
    const f = k.w('hebst') + .1; k.weg([.8, 1, 'lin']); k.cam([960, 700, 1.2]); M3.laster(k, 11.6); du(k, { welt: SCHUH, blick: 88, free: false, arms: 'down', legs: [[0, 'stand'], [f, 'oneleg']] }); steinchen(k, .5); k.sfx('heart', .05, 1); k.sfx('squeak', f, .5); k.sfx('swish', f, .6);
  });
  // 33 Die Welt bleibt stehen
  S([12, 'Fuß'], 'markt_a', { fahrt: 'markt_a1', off: .2 }, k => {
    const f = .1; k.weg([[0, .3], [k.d, 1, 'lin']]); const q = k.p3(-.35, -8.3); k.freeze([[f, 99]], { from: [q.x, q.y] }); k.shake(0, f + .1, 10); fest(k, { laster: 11.1 - Math.min(k.wt, .1) * 5, lst: { ruhig: k.t > f } });
    jule(k, { welt: [1.0, -8.0], blick: 125, emo: 'laugh' }); du(k, { welt: [-.35, -8.3], blick: 70, legs: 'high', arms: 'balance', emo: 'strain', free: true }); k.sfx('bass_drop', f, .6);
  });
  // 34 Stoszstange in der Luft der Stille
  S([12, 'Fuß'], 'markt_a', { fahrt: 'markt_a10', off: 1.12 }, k => {
    k.freeze(true); k.weg([.1, .8, 'lin']); M3.laster(k, 10.6, { ruhig: 1 }); for (const x of [-1, 1]) k.prop('sparks', { welt: [x, 10.5], s: 2, flip: x > 0 }); VIER(k);
    du(k, { welt: [-.45, 5.2], blick: 78, legs: 'high', arms: 'balance', emo: 'scared', free: true });
  });
};
