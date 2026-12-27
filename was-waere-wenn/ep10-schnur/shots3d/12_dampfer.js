// Kapitel 12 - Dampfer. DU kommt zwei Minuten zu spaet; die Schnur zu Herrn Brandt zieht den ganzen Dampfer an Land. Teil B.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 12), { Z, A } = H, { P, shape, line, rr, ell, smooth, col, clamp, rnd } = T, lerp = (a, b, u) => a + (b - a) * u;
  const SD = [6.9, 5.8, .05], SR = [7.35, 5.8, .05], WEITW = [-5.9, 31], KL = H.KLASSE;
  const fl = (c, p, f) => { c.beginPath(); p(c); c.fillStyle = col(f); c.fill(); };
  // Dampfer, quer 0..1 = wie breit man ihn sieht (dreht sich im Wind)
  // Herr Brandt steht vorn am Bug und haelt die Schnur: Hand bei 2,95 m vor der Mitte, 2,25 m ueber dem Wasser
  P.reg('e10b_dampfer', (c, o, t) => { c.save(); const sp = o.dreh !== undefined && Math.sin(o.dreh * Math.PI / 180) < 0 ? -1 : 1; c.scale((o.quer === undefined ? 1 : o.quer) * sp, 1); const q = { rauch: 0, ...o, dreh: undefined };
    c.save(); c.translate(0, Math.sin(t * 1.1) * 9); c.rotate(((o.schief || 0) + Math.sin(t * .8) * .4) * Math.PI / 180); H.kopfzu(c, 'brandt', 1010, -940, 104, { dreh: 55, emo: 'determined', noblink: true, arms: { L: [.5, .12, 'fist', 0, 'front', undefined, .5], R: [.4, .2, 'fist', 0, 'front', undefined, .6] } }, 0); c.restore();
    P.draw(c, 'e10_dampfer', q, t); c.restore(); });
  const schiff = (k, x, y, o = {}) => k.prop('e10b_dampfer', { welt: [x, y, -.3], schatten: 0, weit: 10, gross: 9, unten: 1.5, ...o });
  // Rauch aus dem Schornstein, der letzte Ballen kommt bei t1
  const rauch = (k, x, y, t1 = 99, s = 1) => k.draw(c => { for (let i = 0; i < 40; i++) { const b = -3 + i * .3; if (b > t1 || b > k.t) continue; const a = k.t - b; if (a > 3) continue; const p = k.p3(x - .4 - a * .55, y, 3.6 + a * .55), r = (.18 + a * .2) * p.ppm * s; c.save(); c.globalAlpha *= .9 * clamp(1 - a / 3); fl(c, ell(p.x, p.y, r), '#f2f0f4'); c.restore(); } });
  const fels = (k, x, y, s = 1, o = {}) => k.prop('e10_felsen', { welt: [x, y, -.3], s, schatten: 0, ...o });
  const steguhr = (k, m) => H.uhr(k, 9, m, { welt: [5.14, -.79, 2.62], r: .33 });
  const TEL = { R: [.42, -.42, 'phone', 0, 'front', undefined, .12], L: [.18, .93, 'relax'] };
  // Schnur zum Schiff
  // Duenne Schnuere laufen den Weg zurueck, den DU gegangen ist, bis ueber den Bildrand; der Faden verschwindet hinter dem Ruecken
  const WEG3 = f => Object.fromEntries(['runden', 'pferd', 'leine'].map((n, i) => [n, { verliert: 0, hang: .3, ...f(i) }]));
  const STEG = p => ({ ...WEG3(i => ({ ueber: [[p[0] + .05 + i * .07, p[1] - .5, .075], [6.72 + i * .12, p[1] - 1.7, .075]], nach: [6.6 + i * .12, -1.5, .075], boden: .06 })), faden: { nach: [p[0] + .19, p[1] + .23, .8], hang: .2, boden: null, verliert: 0, enden: ['leer', 'leer'] } });
  const xvon = (k, w) => Array.isArray(w[0]) ? k.kf(w.map(([t, x, y, e]) => [t, x, e])) : w[0];
  const WIESE = (k, w) => { const x = xvon(k, w), y = Array.isArray(w[0]) ? w[0][2] : w[1]; return WEG3(i => ({ ueber: [[x + .5, y + .1 - i * .12, .012], [x + 3, y + .5 - i * .6, .012]], nach: [x + 26, y + .7 - i * .75, .012], boden: 0 })); };
  const ZUM = (P1, o = {}) => ({ runden: { nach: P1, zug: .9, boden: null, enden: ['knoten', 'leer'], ...o } });

  Z('1', 'SE.h_steg', k => {
    k.sfx('horn', .2, .35); steguhr(k, 0); schiff(k, 8.6, 12.5, { rauch: 1 });
    A(k, 'kl3', [[0, 7.05, -1.0, .05], [2.2, 7.05, .9, .05, 'lin']], 90, { schlag: 0, tiefe: -.15, legs: 'walk', arms: 'walk', extra: { rucksack: 1 } });
  }, { mood: 'gemuetlich' });
  H.bild('1.neun', k => { k.sfx('tick', .15, .3); H.uhr(k, 9, 0, { rahmen: 'steg', s: [[0, 1], [2, 1.05, 'lin']] }); }, { grund: 'blau' });
  Z('1.ab+.25', 'SE.h_steg', k => {
    steguhr(k, 2); schiff(k, 11, 46, { quer: .6 });
    H.du(k, [[0, 6.75, -2.2, .05], [1.6, 6.75, 3.4, .05, 'lin']], 90, { schlag: 0, tiefe: -.15, schnuere: WEG3(i => { const y = k.kf([[0, -2.2], [1.6, 3.4, 'lin']]); return { ueber: [[6.7 + i * .08, y - .5, .08]], nach: [6.0 + i * .28, -7.5, .04], boden: .04 }; }), legs: 'run', arms: { R: [.3, .35, 'fist', 0, 'mid', undefined, .3], L: [.85, -.05, 'grip', 0, 'mid', undefined, 0] }, hold: { L: H.halt('du12', 'e10_eis', { tropft: 1, s: 2, y: -20 }) } });
  }, { weg: .8 });
  Z('1.bist', 'SE.h_ruecken', k => {
    k.sfx('horn', .3, .14); schiff(k, WEITW[0], 33, { quer: .75 }); rauch(k, WEITW[0], 33); H.du(k, SR, 105, { arms: { R: [.3, .7, 'relax'], L: [.85, -.12, 'grip', 0, 'mid', undefined, 0] }, schnuere: STEG(SR), hold: { L: H.halt('du12', 'e10_eis', { s: 2, y: -20 }) }, noblink: true });
  }, { weg: .5 });

  Z('2.auf', 'SE.h_see', k => {
    k.sfx('engine', 0, .25); k.sfx('fail', '2.aus' && k.at('2.aus'), .16); const x = k.kf([[0, 3.2], [k.at('2.aus'), 4.2, 'lin'], [k.d + 1, 4.5, 'out']]); schiff(k, x, 27, { quer: .72 }); rauch(k, x, 27, k.at('2.Motor'));
  }, { mood: 'spannung' });
  Z('2.Der#2', 'SE.h_see', k => {
    k.sfx('wind', 0, .35); schiff(k, k.kf([[0, 3.4], [2, 5, 'lin']]), 24, { quer: [[0, .72], [1.3, 1]], schief: [[0, 0], [.8, 4], [1.8, 2]] });
    k.draw(c => { for (let i = 0; i < 6; i++) { const x = ((k.t * 900 + i * 430) % 2700) - 400, y = 210 + rnd(i) * 420; line(c, [[x, y], [x + 190, y - 6]], 5, 'rgba(255,255,255,.55)'); } });
  }, { cam: [1000, 520, 1.15] });
  Z('2.auf#2', 'SE.h_fels', k => { schiff(k, k.kf([[0, -1.6], [2, -.4, 'lin']]), 17, { schief: [[0, 2], [1, -2]] }); fels(k, 3.3, 12.5, 1.1, { moewe: 0 }); fels(k, 2.6, 8.5, 1.05); fels(k, 5.6, 9.2, .9, { moewe: 0 }); });

  const an = (k, n, x, ppm, y, o = {}) => A(k, n, undefined, undefined, { at: [x, y, ppm], shadow: 0, dreh: 0, ...o });
  H.bild('2.siebenundzwanzig', k => {
    k.sfx('whistle', .1, .2); H.voll(k, 'e10_reling', { teil: 'hinten' });
    ['kl1', 'kl2', 'kl3', 'kl4', 'kl7', 'kl10'].forEach((n, i) => an(k, n, [90, 370, 640, 1290, 1560, 1830][i], 400, 800, { dreh: (i % 3 - 1) * 28, emo: ['happy', 'smile', 'curious'][i % 3], phase: i * .4 }));
    const x = k.kf([[0, -45], [2, 45, 'lin']]); const b = an(k, 'brandt', 960, 440, 1010, { kopf: x, emo: 'determined', arms: { L: [.2, .8, 'relax'], R: [.8, k.kf([[0, -.42], [2, -.42]]) + .09 * Math.sin(k.t * 9), 'point', 0, 'front', undefined, .1] } });
    ['kl6', 'kl8', 'kl5', 'kl9'].forEach((n, i) => an(k, n, [230, 560, 1610, 1870][i], 440, [960, 960, 1075, 1050][i], { dreh: (i % 3 - 1) * -30, emo: ['smile', 'neutral', 'happy'][i % 3], phase: i * .7 }));
    H.schnur(k, ['links', 880], [b, 'rechts'], { farbe: 'orange', dick: 1, zug: .5, ppm: 440 }); H.voll(k, 'e10_reling', { teil: 'vorn' });
  }, { cam: [[0, 930, 540, 1.04], [2, 990, 540, 1.04, 'lin']] });
  Z('2.Dein', 'SE.h_du', k => { k.sfx('bell', .1, .25); H.du(k, SD, 185, { kopf: [[0, -20], [.35, 0]], look: [[0, 0, 0], [.35, 0, .8]], pitch: [[0, 0], [.4, .4]], emo: 'neutral', arms: [[0, 'down'], [.2, { L: [0, .3, 'phone', 0, 'front', undefined, .75], R: [.18, .93, 'relax'] }]], hold: { L: H.halt('du12', 'e10_handyklein', { s: 2, y: -14, hinten: 1 }) }, schnuere: STEG(SD) }); }, { weg: [0, .3, 'lin'] });

  const jule = (k, o = {}, f = 0) => { H.voll(k, 'e10_reling', { teil: 'hinten', fels: f }); an(k, 'kl5', 330, 520, 1010, { dreh: 50, emo: 'smile' }); const j = an(k, 'jule12', 960, 700, 1130, { dreh: -28, emo: 'deadpan', arms: TEL, hold: { R: H.halt('jule12', 'e10_handyklein', { s: 2, y: -14, hinten: 1 }) }, extra: { rucksack: '#ffd23e' }, ...o }); H.voll(k, 'e10_reling', { teil: 'vorn' }); return j; };
  H.bild('3', k => { jule(k); }, { cam: [[0, 960, 540, 1.02], [2, 960, 530, 1.06, 'lin']] });
  Z('4', 'SE.h_du', k => { H.du(k, SD, 160, { schnuere: STEG(SD), emo: 'smile', arms: { R: [.3, -.42, 'phone', 0, 'front', undefined, -.05], L: [.5, -.5, 'open', 1, 'front', undefined, .75] }, hold: { R: H.halt('du12', 'e10_handyklein', { s: 2, y: -14, hinten: 1 }) } }); }, { weg: [.3, .7, 'lin'], cam: [980, 520, 1.12] });
  H.bild('5', k => { k.sfx('creak', .5, .3); jule(k, { kopf: [[0, 0], [.15, 0], [.75, 72]], look: [[0, 0, 0], [.3, .9, 0]], arms: [[0, TEL], [.2, { ...TEL, R: [.95, -.36, 'phone', 0, 'front', undefined, .12] }]], noblink: true }, [[0, 0], [Math.max(.9, k.d * .75), .95, 'out']]); }, { cam: [1000, 540, 1.02] });

  // Die Schnur schwingt von unten nach rechts und strafft sich dabei
  const SCHWUNG = k => { const u = T.EASE.io(clamp((k.t - k.at('6.Schnur') + .1) / .7)), v = T.EASE.io(clamp((k.t - k.at('6.Schnur') - .05) / .7)), g = Math.PI / 180, zi = u > .95 ? Math.sin(k.t * 88) * 3 : 0, X = -16, P0 = [[X, lerp(60, 40, u)], [X + lerp(-10, 60, u), lerp(190, 165, u)], [X + Math.sin(lerp(-7, 63, v) * g) * lerp(340, 450, v), Math.cos(lerp(-7, 63, v) * g) * lerp(340, 450, v) + zi], [X + Math.sin(lerp(-7, 78, u) * g) * 1300, Math.cos(lerp(-7, 78, u) * g) * 1300]];
    return Array.from({ length: 31 }, (_, i) => { const t = i / 30, m = 1 - t; return [0, 1].map(d => m * m * m * P0[0][d] + 3 * m * m * t * P0[1][d] + 3 * m * t * t * P0[2][d] + t * t * t * P0[3][d]); }); };
  H.bild('6', k => { k.cam([[0, 960, 540, 1.01], [3, 940, 560, 1.12, 'lin']]); k.sfx('creak', '6.sehr', .3); k.sfx('streng', '6.dick', .22); H.handgelenk(k, { ort: 'see', schnuere: H.buch(12, 5).filter(q => q.hand === 'links').map(q => q.name === 'runden' ? { ...q, pfad: SCHWUNG(k), dick: [[0, 1], ['6.Arm', 1.15], ['6.wird', 1.4], ['6.Schnur', 1.75], ['6.sehr', 2.1], ['6.dick', 2.25], ['6.dick+.3', 2.6]] } : q) }); });
  Z('6.So', 'SE.h_du', k => { k; H.du(k, SD, 168, { look: [0, .3], emo: 'touched', arms: [[0, { L: [0, .35, 'phone', 0, 'front', undefined, .85], R: [.3, .75, 'relax'] }], [.2, { L: [0, .35, 'phone', 0, 'front', undefined, .85], R: [.5, .12, 'fist', 0, 'mid', undefined, .5] }]], hold: { L: H.halt('du12', 'e10_handyklein', { s: 2, y: -14, hinten: 1 }) }, lean: [[0, 0], [.6, 5]], schnuere: { ...STEG(SD), ...ZUM([-6, 30, .9], { vorn: 1 }) } }); }, { weg: .6 });
  Z('6.gewartet', 'SE.h_ruecken', k => { schiff(k, ...WEITW); H.du(k, SR, 105, { arms: { L: [.2, .5, 'relax', 0, 'front'], R: [.7, .08, 'fist', 0, 'mid', undefined, .4] }, noblink: true, schnuere: { ...STEG(SR), ...ZUM([-3.05, 30.7, 1.6]) } }); }, { weg: .5 });
  H.bild('7', k => { jule(k, { dreh: -22, emo: 'smile', kopf: [[0, 0], [.6, -6]] }, .95); }, { cam: [[0, 960, 520, 1.08], [2, 960, 515, 1.12, 'lin']] });
  Z('7.Du', 'SE.h_fels', k => { k.sfx('creak', .35, .35); const x = k.kf([[0, -1.5], [.6, -.8, 'out'], [3, -.72]]); fels(k, 6.9, 13.8, .9, { moewe: 0 }); fels(k, 5.35, 12.4, 1.15); schiff(k, x, 12.6, { schief: [[0, 1], [.7, -1.5]] }); H.schnur(k, [-1.57, 4.3, -.4], [x + 3.02, 12.3, 1.72], { farbe: 'orange', dick: 2.4, zug: [[0, .85], [.6, 1]], enden: ['leer', 'leer'], boden: null }); }, { weg: .7 });

  Z('8', 'SE.h_ruecken', k => { schiff(k, ...WEITW); H.du(k, SR, 105, { arms: { L: [.2, .5, 'relax', 0, 'front'], R: [.62, .2, 'relax', 0, 'mid', undefined, .4] }, kopf: [[0, 0], [1.2, 6]], noblink: true, schnuere: { ...STEG(SR), ...ZUM([-3.05, 30.7, 1.6], { zug: .8 }) } }); }, { weg: .5, mood: 'pause' });

  const BLUME = { L: H.halt('du12', 'e10b_bluemchen', { s: 1.4 }) }, HAND = { R: [.2, .5, 'fist', 0, 'front', undefined, .2], L: [.1, .42, 'grip', 0, 'front', undefined, .95] };
  // Totale: DU auf der Wiese, der Dampfer kommt mit. xs = Bug (links)
  const wiese = (k, d, xs, o = {}) => { const y = o.y === undefined ? 9 : o.y; steguhr(k, 5); schiff(k, xs + 4.3, y, { dreh: -90, ...(o.s || {}) }); return H.du(k, d, o.blick === undefined ? 180 : o.blick, { schnuere: { ...WIESE(k, d), ...ZUM([xs + 1.5, y - .15, 1.55], { zug: o.zug === undefined ? .9 : o.zug, boden: 0, schatten: 0 }) }, ...(o.d || {}) }); };
  Z('9', 'SE.h_wiese', k => { fels(k, 21.5, 24.5, 1.1); wiese(k, [[0, 2.6, -4], [.45, 2.6, -4], [k.d + .1, 1.7, -4, 'lin']], 11, { y: 24, zug: .55, blick: [[0, 90], [.5, 178]], d: { legs: [[0, 'stand'], [.45, 'walk']], arms: [[0, 'down'], [.45, 'walk']] } }); }, { weg: .06 });
  Z('9.Hause+.25', 'SE.h_wiese', k => { k.sfx('creak', .4, .2); const u = k.kf([[0, 11], [.4, 11], [.85, 8.6, 'out'], [3, 7.6, 'lin']]), v = k.kf([[0, 24], [.4, 24], [.85, 17.5, 'out'], [3, 14.5, 'lin']]); fels(k, 21.5, 24.5, 1.1); wiese(k, [[0, 1.6, -4], [.3, 1.4, -4], [.6, 1.4, -4], [2.2, -.1, -4, 'lin']], u, { y: v, zug: [[0, .6], [.35, 1]], s: { schief: [[0, 0], [.45, 0], [.7, 3], [1.4, 0]] }, d: { legs: [[0, 'walk'], [.3, 'stand'], [.62, 'walk']], arms: [[0, 'walk'], [.25, { L: [.2, .9, 'relax'], R: [-.1, .35, 'fist', 0, 'front', undefined, .7] }], [.8, 'walk']], lean: [[0, 0], [.35, -7], [.7, -11]] } }); }, { weg: .06 });
  Z('10', 'SE.h_wiese', k => { const t = k.at('10.läuft+.05'); k.cam([[0, 1170, 690, 1.9], [t, 1000, 690, 1.9, 'lin'], [t + 3, 960, 690, 1.95, 'lin']]); wiese(k, [[0, -2.2, -5.4], [t, -4.4, -5.4, 'lin'], [t + .55, -4.4, -5.4], [t + 3, -6, -5.4, 'lin']], 13, { d: { legs: [[0, 'walk'], [t, 'stand']], arms: [[0, { ...HAND, L: [.15, .8, 'relax', .4] }], [t - .1, { R: [.2, .5, 'fist', 0, 'front', undefined, .2], L: [.1, .95, 'grip', 0, 'front', undefined, .7] }], [t + .55, { R: [.2, .5, 'fist', 0, 'front', undefined, .2], L: [.1, .42, 'grip', 0, 'front', undefined, .95] }]], lean: [[0, -11], [t - .1, -11], [t + .25, -34], [t + .6, -4], [t + .9, -11]], crouch: [[0, 0], [t - .1, 0], [t + .25, .8], [t + .6, 0]], hold: k.t > t + .3 ? BLUME : {} } }); }, { weg: .85, mood: 'gross' });
  P.reg('e10b_bluemchen', c => { line(c, [[0, 30], [4, -60]], 9, '#5f8f6a'); for (let i = 0; i < 6; i++) { const a = i * 1.047; shape(c, ell(4 + Math.cos(a) * 24, -78 + Math.sin(a) * 24, 17), '#ffffff', { lw: 5, sh: false }); } shape(c, ell(4, -78, 15), '#ffc62e', { lw: 5, sh: false }); });
  Z('10.hinter', 'SE.h_wiese', k => { k.sfx('horn', .5, .2); const v = .75; wiese(k, [[0, -6.2, -4], [4, -6.2 - 4 * v, -4, 'lin']], 1.5 - k.t * v, { d: { lean: -11, legs: 'walk', arms: HAND, hold: BLUME } }); }, { weg: [[0, 1], [Math.max(1.2, 1.4), .6, 'io'], [4, .62]] });
  Z('10.Dampfer', 'SE.h_see', k => { k.sfx('splash', .1, .2); const x = 7.4 - k.t * .5; schiff(k, x, 17, { dreh: -90 }); 
    k.draw(c => { const p = k.p3(x - 3.7, 16.8, -.25), s = p.ppm; for (const d of [0, 1, 2]) { c.beginPath(); c.moveTo(p.x + s * (.9 + d * .3), p.y + s * (.1 + d * .1)); c.quadraticCurveTo(p.x - s * (.3 + d * .25), p.y + s * (.02 + d * .1) - Math.sin(k.t * 5 + d) * 3, p.x - s * (.7 + d * .3), p.y + s * (.28 + d * .12)); c.lineWidth = Math.max(4, s * .07); c.lineCap = 'round'; c.strokeStyle = '#ffffff'; c.stroke(); } });
    k.prop('e10_schwan', { welt: [[0, 4.3, 13.2, -.25], [2, 3.5, 12.2, -.25, 'lin']], dreh: -90, s: 1.3, schatten: 0 }); H.schnur(k, ['links', 640], [x - 2.8, 16.85, 1.55], { farbe: 'orange', dick: 2.4, zug: .85, enden: ['leer', 'leer'], boden: null }); }, { weg: .5 });
  Z('11', 'SE.h_wiese', k => { k.sfx('chirp', .15, .3); k.prop('e10_wiesenpferd', { welt: [-10.7, -5.6, 0], dreh: 90, frisst: [[0, 1], [.15, 1], [.7, 0]] }); const v = .8; wiese(k, [[0, -7.6, -4.6], [4, -7.6 + 4 * -.8, -4.6, 'lin']], 1.2 - k.t * v, { d: { lean: -11, legs: 'walk', arms: HAND, hold: BLUME } }); }, { weg: 1, cam: [610, 640, 1.6] });
  Z('11.gemacht', 'SE.h_ufer', k => { k.sfx('thud', .05, .3); schiff(k, -3.4, 4.6, { dreh: -90 });
    const zehn = { L: [.86, -.3, 'open', 0, 'front', undefined, .1], R: [.86, -.3, 'open', 0, 'front', undefined, .1] };
    const b = A(k, 'brandt', [-7.95, -1.35, 0], -75, { emo: 'deadpan', noblink: true, arms: [[0, { L: [.3, .5, 'relax'], R: [.3, .5, 'relax'] }], [.3, zehn]], dy: [[-.13, -45], [.05, 0, 'fall'], [.1, -5, 'steig'], [.15, 0, 'fall']] });
    H.du(k, [-7.12, -3.3, 0], 105, { emo: 'neutral', noblink: true, arms: { L: [.2, .9, 'relax'], R: [.6, .25, 'relax', 0, 'mid'] }, schnuere: { runden: { nach: [b, 'rechts'], zug: .1, dick: 1 } } }); }, { weg: .5 });
};
