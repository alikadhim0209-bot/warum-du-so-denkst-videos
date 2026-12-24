// Kapitel 9 katzen: drei Matratzen im Keller, ein einziger Ruf, 41 Katzen, Mimi Schroeder und ein Sonderangebot.
// Buehne Strasse (m): DU auf dem Handwagen (-8.95, .5), Pelin (-7.5, .5), Frau Sommer (-6.2, .1), Laterne mit Suchzettel (-5.2, -1.05).
module.exports = (S, L) => {
  const { P, shape, line, rr, ell, poly, smooth, col } = L, { fig, knall, laut, txt } = require('./_ep2.js')(L), B = require('./_b');
  const T = 'e2b_strasse_tag', K = 'e2b_keller_nacht', f = id => ({ fahrt: 'e2b_strasse_e2b_' + id }), DU = [-8.95, .5], PE = [-7.5, .5], FS = [-6.05, .1], MS = [-12.0, 1.75], H = B.sitzhoehe(0);
  const { ARMS } = require('../../engine/rig'), { A3 } = require('../../engine/rig2'); ARMS.katzen_finger = { L: [.1, -.5, 'point', 0, 'front'], R: [.1, -.5, 'point', 0, 'front'] }; A3.katzen_finger = { k: [168, 34], aus: 1 }; // Zeigefinger in den Ohren, Ellbogen aussen
  const FINGER = 'katzen_finger', AUS = -11, RUF = 'katzen_ruf', RUFH = { L: { p: 'katzen_hand', s: 1, d: -1, under: false }, R: { p: 'katzen_hand', s: 1, d: 1, under: false } }; // Trichter: geschlossene Haende links und rechts neben dem Mund
  ARMS.katzen_ruf = { L: [.1, -.3, 'fist', 0, 'front'], R: [.1, -.3, 'fist', 0, 'front'] }; A3.katzen_ruf = { k: [106, 118], aus: 1 };

  // ---------- Requisiten ----------
  P.reg('katzen_kissen', (c, o) => { shape(c, smooth([[-112, -8], [-120, -46], [-60, -64], [0, -58], [60, -64], [120, -46], [112, -8], [60, 2], [0, -2], [-60, 2]]), '#fff6e4', { lw: 8, shW: 20 }); if (o.delle) line(c, [[-40, -48], [0, -38], [40, -48]], 5, '#d9c8e8'); });
  const zettel = (c, s = 1, rand = 0) => { c.save(); c.scale(s, s); shape(c, rr(-84, -112 - rand, 168, 224 + rand, 4), '#fffdf2', { lw: 7, sh: false }); txt(c, 'VERMISST', 0, -84, 34, '#d9402f'); for (const d of [-1, 1]) shape(c, poly([[d * 42, -8], [d * 36, -58], [d * 6, -34]]), '#f29a3c', { lw: 0, sh: false }); shape(c, ell(0, 0, 44, 42), '#f29a3c', { lw: 0, sh: false }); for (const d of [-1, 1]) { c.beginPath(); c.arc(d * 15, -4, 5, 0, 7); c.fillStyle = col('#2a2f4a'); c.fill(); } txt(c, 'MIMI', 0, 78, 42, '#2a2f4a'); c.restore(); };
  // Rufhand: Finger zusammen, Handflaeche zum Mund gewoelbt (Ursprung = Handteller; o.d = Seite)
  P.reg('katzen_hand', (c, o) => { const f = '#e9b48a'; c.save(); c.scale(o.d || 1, 1); c.rotate(-.2);
    if (o.x) shape(c, ell(-16, 0, 35, 36), f, { lw: 8, sh: false, hi: false }); // Daumenballen ueber der Faust darunter
    shape(c, smooth([[-22, 26], [-29, 0], [-31, -30], [-27, -60], [-14, -71], [2, -69], [16, -58], [25, -34], [28, -4], [22, 24], [0, 34]]), f, { lw: 8, shW: 12, shC: 'rgba(130,40,80,.18)', hi: false });
    line(c, [[-12, -62], [-14, -24]], 5); line(c, [[5, -60], [1, -22]], 5); c.restore(); });
  P.reg('katzen_zettel', (c, o) => { c.translate(0, o.griff ? 162 : 0); zettel(c, o.g || 1, o.griff ? 58 : 0); /* oben freier Rand fuer die Hand */ });
  // Katzenklappe: Ursprung = Unterkante der Oeffnung; o.auf 0..1, o.kopf 0..1 schiebt den Kopf heraus, o.augen 0..1 weitere Augenpaare im Dunkeln
  const MIMI = { farben: { k: '#f29a3c', d: '#cf7424', e: '#f29a3c', m: 'glatt', bauch: '#ffd9a8', a: '#9ad24a' }, band: '#ff5f8a', seed: 3 };
  P.reg('katzen_klappe', (c, o, t) => {
    const bog = (w, q) => { const p = [[-w, 0], [w, 0], [w, -q]]; for (let i = 1; i < 12; i++) p.push([Math.cos(i / 12 * Math.PI) * w, -q - Math.sin(i / 12 * Math.PI) * w * .7]); p.push([-w, -q]); return poly(p); }, u = o.auf || 0;
    shape(c, bog(71, 108), '#1f2140', { lw: 7, sh: false }); c.save(); c.beginPath(); bog(71, 108)(c); c.clip();
    for (const [i, x, y] of [[0, -44, -112], [1, 42, -122]]) { const a = Math.max(0, Math.min(1, (o.augen || 0) * 2 - i * .8)); if (a) for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * 11, y, 7, 7 * a, 0, 0, 7); c.fillStyle = col(i ? '#ffd23e' : '#b8f06a'); c.fill(); c.beginPath(); c.ellipse(x + d * 11, y, 2.2, 6 * a, 0, 0, 7); c.fillStyle = '#1e1038'; c.fill(); } }
    c.restore();
    if (o.kopf) { c.save(); c.beginPath(); c.rect(-200, -400, 400, 400); c.clip(); c.beginPath(); bog(69, 106)(c); c.clip(); c.beginPath(); c.rect(-90, -220, 128, 230); c.clip(); /* Schwanz bleibt drinnen */ c.translate(-4, 118 * (1 - o.kopf) + 30); c.scale(.8, .8); P.draw(c, 'e2b_katze', { ...MIMI, pose: 'sitz', dreh: 0, auge: 'halb' }, t); c.restore(); }
    // Klappe haengt oben und schwingt nach vorn: wird kuerzer und breiter
    if (u < 1) { const h = 1 - u * .8; c.save(); c.translate(0, -156); c.scale(1 + u * .12, h); c.translate(0, 156); shape(c, bog(66, 104), '#ff8a5c', { lw: 7, shW: 14 }); for (const [x, y, r] of [[0, -58, 19], [-25, -84, 9], [-9, -94, 9], [9, -94, 9], [25, -84, 9]]) shape(c, ell(x, y, r, r * .9), '#fff6e2', { lw: 0, sh: false }); c.restore(); }
    else { c.save(); c.translate(0, -156); shape(c, poly([[-66, 0], [66, 0], [74, 24], [-74, 24]]), '#e8703f', { lw: 7, sh: false }); c.restore(); }
  });

  // ---------- 41 Katzen: [Ziel x, y, z, Start (Lauf von) x, y | null = sitzt schon, Ankunft s, fell, Zusatz] ----------
  const KATZEN = [
    [-5.4, .5, 0, -9.0, 6.6, .95, 0, MIMI],                                                                                      // 1 die echte Mimi
    [-11.6, 6.5, .15, null], [-9.55, 6.45, .15, null], [-11.5, 5.7, 0, -11.0, 6.6, .4], [-13.2, 5.2, 0, -13.2, 7.0, .5], [-9.4, 5.8, 0, -8.0, 7.0, .6],        // 5 Tuer
    [-11.45, 6.72, 2.58, null], [-10.7, 6.72, 2.58, null], [-9.9, 6.72, 2.58, null],                                                    // 3 Markise
    [-12.95, 7.12, 1.0, null], [-8.6, 7.12, 1.0, null], [-10.75, 7.12, 3.35, null], [-8.3, 7.12, 3.35, null],                             // 4 Fenster
    [-12.22, 6.95, 1.14, null],                                                                                                    // 1 Kratzbaum
    [-6.35, 6.95, 1.01, null], [-7.0, 6.95, 1.01, null],                                                                              // 2 Tonnen
    [-13.6, 1.75, 0, -17, 3.0, .75], [-12.75, 1.9, 0, -16.6, 4.4, .85], [-11.35, 1.85, 0, -14.2, 6.0, .8], [-10.75, 1.7, 0, -13.2, 6.6, .9], [-10.2, 1.95, 0, -12.6, 6.8, 1.0], // 5 vordere Reihe, Luecke bei -12.0
    [-14.3, 3.1, 0, -17, 6.0, .7], [-12.9, 3.6, 0, -14.6, 7.0, .65], [-11.4, 3.0, 0, -13.6, 7.0, .7], [-10.6, 3.2, 0, -11.2, 6.8, .75], [-9.8, 3.05, 0, -9.0, 7.0, .8],         // 5 zweite Reihe
    [-9.35, 2.9, 0, -8.2, 7.0, .85], [-8.3, 1.9, 0, -7.6, 7.0, .9], [-7.0, 4.2, 0, -6.4, 6.6, .75], [-6.75, 2.4, 0, -5.0, 6.4, .9], [-6.85, .3, 0, -2.0, -1.2, 1.05, 2],               // 5 hinter den dreien
    [-13.3, -.1, 0, -18, -.2, .8], [-12.1, -.85, 0, -17, -1.0, .9], [-10.7, -.6, 0, -15.5, -.9, 1.0], [-9.4, -1.05, 0, -15, -1.3, 1.1], [-7.7, -1.0, 0, -3.0, -1.1, 1.0],    // 5 vorn am Bordstein
    [-14.3, 1.0, 0, -18, 1.0, .8], [-4.85, 1.9, 0, -1.0, 2.6, .85], [-8.4, 4.4, 0, -7.6, 7.0, .7],                                          // 3 rechts
    [-10.35, .55, 0, -14.5, .4, 1.0], [-8.75, -.32, 0, -8.9, .1, 1.25],                                                                 // hinterm Wagen, unterm Wagen hervor
  ];
  const FE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 3, 1, 8, 2, 6];
  // o.lauf: S10, sonst sitzen alle; o.weg = Nummern, die fehlen; o.zu = Blickziel
  const katzen = (k, o = {}) => B.katzen(k, KATZEN.map((q, i) => {
    const [x, y, z, sx, sy, an, fl, extra] = q, zu = o.zu || DU, sitz = { welt: [x, y, z], pose: 'sitz', zu, still: o.still && i !== 33 ? 1 : 0, s: (i === 0 ? 1.15 : .98) + (i * 5 % 7) * .035, fell: fl === undefined ? FE[(i * 7 + (i >> 3)) % 16] : fl, seed: i * 1.31 + 1, ...(extra || {}), ...((o.nr || {})[i] || {}) };
    if (o.weg && o.weg.includes(i)) return { ...sitz, welt: [40, 40, 0] };
    if (!o.lauf || sx === null) return sitz; const v = -.12; if (k.t >= an) return sitz;
    return { ...sitz, zu: undefined, blick: Math.atan2(y - sy, x - sx) * 180 / Math.PI, pose: 'renn', welt: [[v, sx, sy, z], [an, x, y, z, i % 2 ? 'lin' : 'out']], still: 0 };
  }), { st: { auge: 'halb' }, fein: o.fein });
  // DU steht wie geladen auf dem Wagen; Zug und Pelin gehen ueber wx(k)
  const ZA = { L: [.24, .95, 'relax'], R: [.26, .74, 'grip', 0, 'front', undefined, .1] }, ZH = { R: { p: 'katzen_zettel', s: .8, griff: 1, under: true } }; // Frau Sommers zweiter Zettel, immer in derselben Hand
  const wagen = (k, st = {}, o = {}) => B.handwagen(k, { welt: DU, blick: 0, figur: 'du13', ...o, st: { arms: 'down', legs: 'stand', emo: 'deadpan', noblink: true, ...st } });
  const pelin = (k, o = {}) => fig(k, 'pelin', ...PE, 0, { emo: 'deadpan', ...o }), sommer = (k, o = {}) => fig(k, 'sommer', ...FS, -152, { emo: 'calm', arms: ZA, hold: ZH, ...o });

  // ---------- Keller ----------
  S(1, K, { fahrt: 'e2b_keller_e2b_c2' }, k => { k.mood('gemuetlich'); k.weg(0); const e = 1.05;
    fig(k, 'du13', 0, 0, 0, { welt: [[0, 2.15, -.45], [e, 1.35, -.75, 'lin']], blick: [[0, 200], [e, 200], [e + .3, 165]], legs: [[0, 'walk'], [e, 'stand']], emo: 'deadpan', arms: { L: [.05, .42, 'relax', 0, 'front', 0, .3], R: [.05, .42, 'relax', 0, 'front', 0, .3] }, hold: { R: { p: 'katzen_kissen', s: .95, x: -20, y: 10, under: true } } });
    knall(k, 1.75, -.6, .05, 60, [.3, .75], { weit: .8, flach: .3 }); k.sfx('thud', .3, .5); k.sfx('thud', .75, .5); k.sfx('glass', .82, .12); });
  S([1, 'jetzt'], K, { fahrt: 'e2b_keller_e2b_kat2' }, k => { const u = k.w('Unter'); k.weg([[0, 0], [u - .55, .04, 'lin'], [u + .75, 1, 'sanft'], [k.d, 1]]);
    k.actor('du13', { welt: [-.64, .24, -.05], tiefe: .22, rot: -90, dreh: 15, ruhig: true, noblink: true, emo: [[0, 'tired'], [.75, 'sleep']], schatten: 0, weit: 3 });
    k.prop('katzen_kissen', { welt: [-.35, .4, .97], s: 1, schatten: 0 }); k.prop('e2_wecker', { welt: [.35, .4, .97], s: .5, zahl: 120, zeit: '23:14', schatten: 0 });
    k.sfx('snore', u + .5, .3); });

  // ---------- Strasse vor dem Ruf ----------
  S(2, T, f('kata'), k => { k.mood('froehlich'); k.weg([0, 1, 'lin']); const e = 1.15, von = 1.5;
    const p = fig(k, 'pelin', 0, 0, 0, { welt: [[0, PE[0] - von, PE[1]], [e, ...PE, 'aus']], legs: [[0, 'walk'], [e, 'stand']], arms: { L: [.1, .6, 'grip', 0, 'front', undefined, -.55], R: [.24, .95, 'relax'] }, emo: 'smug' });
    wagen(k, {}, { welt: [[0, DU[0] - von, DU[1]], [e, ...DU, 'aus']], hand: p.handL }); sommer(k, { emo: 'worried' }); k.sfx('squeak', .2, .25); k.sfx('chirp', .7, .3); });
  S([2, 'vermisst'], T, f('katz'), k => { k.weg(0); fig(k, 'sommer', -5.68, -.1, -38, { emo: 'sad', kopf: 12, look: [.8, .1], arms: 'down', hold: ZH }); k.sfx('paper', .15, .3); });
  const drei = (k, o = {}) => { wagen(k, o.du, { prop: { deichsel: AUS } }); pelin(k, o.pe); sommer(k, o.fs); };
  S([2, 'Hundertzwanzig'], T, f('katv'), k => { k.weg(0); drei(k, { pe: { blick: [[0, -10], [.5, -62]], arms: [[0, 'down'], [.45, FINGER]], noblink: true }, fs: { emo: 'smile' } }); k.sfx('plopp', .75, .2); });
  S([2, 'einmal'], T, f('katd'), k => { k.weg([0, 1, 'sanft']); const r = k.l(3), h = k.w('fertig');
    const w = wagen(k, { blick: [[0, 0], [h - .3, 0], [h + .2, -34]], arms: [[0, 'down'], [h - .25, RUF]], hold: k.t > h - .1 ? { ...RUFH, R: { ...RUFH.R, x: 16, y: 2 } } : undefined, emo: 'deadpan', tilt: 0, pitch: [[0, 0], [h, 0], [r - .1, -.18], [r, -.05]], dy: [[0, 0], [h + .1, 0], [r - .1, -7], [r + .1, 0]] }, { prop: { deichsel: AUS } });
    if (k.t >= r) knall(k, DU[0] - .03, DU[1], 1.55, 120, [r], RING(4)); k.shake(r, .35, 10); k.sfx('bass_drop', r, .4); });
  const RING = m => ({ r: .5, weit: 4.6, dauer: 1.8, m });
  const stumm = (k, o = {}) => { drei(k, { du: { blick: -34, arms: RUF, hold: RUFH }, pe: { blick: -62, arms: FINGER, noblink: true, emo: 'deadpan' }, fs: { emo: 'smile', noblink: true, tilt: 5 }, ...o }); };
  S(3, T, { ...f('katt'), off: .54 }, k => { k.weg(0); k.mood('keine'); stumm(k); knall(k, DU[0] - .03, DU[1], 1.55, 120, [k.l(3)], RING(5)); });

  // ---------- Die Katzen ----------
  S(4, T, f('katk'), k => { k.weg(0); const a = k.kf([[0, 0], [.1, 0], [.26, 1, 'out']]); k.prop('katzen_klappe', { welt: [-10.6, 7.22, .27], auf: a, kopf: k.kf([[0, 0], [.16, 0], [.42, 1, 'out']]), schatten: 0, dick: .02, tiefe: -.1 }); k.sfx('tock', .12, .6); });
  S([4, 'einundvierzig'], T, { ...f('katt'), off: .35 }, k => { k.weg(0); katzen(k, { lauf: 1 }); stumm(k); for (let i = 0; i < 16; i++) k.sfx('tick', .1 + i * .055, .1); });
  S([4, 'Mimi'], T, { ...f('katr'), off: -.2 }, k => { const s = k.w('Schröder'); k.weg([[0, 0], [s + .5, 1, 'sanft'], [k.d, 1]]); katzen(k, { fein: 1, weg: [32, 33, 34, 39, 40] });
    fig(k, 'mimi', 0, 0, 0, { welt: [[0, -14.7, 2.45], [s + .1, -12.45, 2.45, 'lin'], [s + .5, ...MS, 'aus']], blick: [[0, 0], [s + .1, 0], [s + .45, -20]], legs: [[0, 'walk'], [s + .5, 'stand']], arms: [[0, 'walk'], [s + .5, 'down']], emo: 'deadpan', noblink: true }); k.sfx('tock', s + .1, .2); k.sfx('tock', s + .45, .25); });
  S([4, 'Parallelklasse'], T, { ...f('katd'), off: .6 }, k => { k.weg(1); k.schaerfe(2.8, 3.5); katzen(k, { weg: [27, 33, 34, 35, 39, 40] }); fig(k, 'mimi', ...MS, -20, { emo: 'deadpan', noblink: true }); wagen(k, { arms: 'down', emo: 'deadpan', blick: [[.05, 0], [.5, -80]], kopf: [[0, 0], [.42, -58]] }, { prop: { deichsel: AUS } }); });

  // ---------- Der Verkauf ----------
  S(5, T, f('katv'), k => { k.weg(1); k.cam([1046, 545, 1.1]); k.mood('gemuetlich'); katzen(k, { weg: [34, 35] }); drei(k, { pe: { arms: { L: [.6, .3, 'open', 0, 'front'], R: [.45, .8, 'relax'] } }, fs: { emo: 'think', arms: 'front', hold: { R: { p: 'katzen_zettel', s: .8, griff: 1 } }, look: k.t < .75 ? [.1, .9] : k.t < 1.45 ? [-.9, .8] : [.1, .9], pitch: .45 } }); });
  S([5, 'Macht'], T, f('katt'), k => { k.weg(0); katzen(k); drei(k, { pe: { arms: { L: [.7, .1, 'open', 0, 'front'], R: [.45, .8, 'relax'] } }, fs: { emo: 'think', noblink: true, arms: 'front', hold: { R: { p: 'katzen_zettel', s: .8, griff: 1 } }, look: [-.6, .8], pitch: .4 } }); const z = k.w('zwanzig') + .05; k.sfx('tock', z + .3, .25); fig(k, 'mimi', 0, 0, 0, { welt: [[z, ...MS], [z + .5, -12.65, .95, 'aus']], blick: [[0, 0], [z, -10], [z + .3, -60]], legs: [[0, 'stand'], [z, 'walk'], [z + .5, 'stand']], emo: 'deadpan', noblink: true }); });
};
