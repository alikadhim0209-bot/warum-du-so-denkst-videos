// Kapitel 11 null: Null Dezibel. Ruelpsen in der Buecherei, eingesperrt im Kartenraum, Norwegen als Decke, am Ende der Zettel.
// Kulissen: e2c_buecherei, e2c_kartenraum (a zu, b Schnittbild, c Tuer offen), e2b_garten (nacht), flur. Bei Null gibt es keinerlei Schallringe.
module.exports = (S, L) => {
  const { P, shape, line, rr, ell, poly, smooth, rnd } = L, { fig, nachtlicht, txt } = require('./_ep2.js')(L);
  const KR = 'e2c_kartenraum_', BU = 'e2c_buecherei_a', F = n => ({ fahrt: 'e2c_kartenraum_e2c_null' + n }), B = n => ({ fahrt: 'e2c_buecherei_e2c_buch' + n });
  // ---------- eigene Requisiten ----------
  P.reg('e2c_null_rolle', c => { // gerollte Landkarte mit Schildchen
    shape(c, rr(-26, -190, 52, 380, 14), '#f4e6c2', { shW: 14 }); for (const y of [-204, 176]) shape(c, rr(-13, y, 26, 28, 6), '#8a4b24', { lw: 6, sh: false });
    shape(c, rr(-29, -30, 58, 60, 4), '#3f7fd1', { lw: 6, sh: false }); txt(c, 'N', 0, 1, 40, '#ffffff');
  });
  const LAND = [[-120, 190], [-150, 90], [-96, 20], [-40, -70], [30, -170], [120, -220], [150, -190], [70, -120], [10, -20], [-30, 80], [-50, 190]];
  const land = c => { shape(c, smooth(LAND), '#8cc46a', { lw: 8, shW: 16 }); c.beginPath(); c.arc(-60, 120, 13, 0, 7); c.fillStyle = '#e2263c'; c.fill(); };
  P.reg('e2c_null_karte', c => { shape(c, rr(-190, -260, 380, 500, 8), '#a8dcea', { shW: 26 }); land(c); txt(c, 'NORWEGEN', 60, 205, 44, '#2a1468'); for (const y of [-276, 226]) shape(c, rr(-206, y, 412, 28, 10), '#a5642f', { lw: 8, shW: 8 }); });
  // Norwegen als Umhang um die Schultern (Haken front, Figureneinheiten)
  P.reg('e2c_null_decke', c => { shape(c, smooth([[-150, 40], [-126, -60], [-70, -112], [70, -112], [126, -60], [150, 40], [172, 210], [60, 228], [-60, 228], [-172, 210]]), '#a8dcea', { shW: 30 }); c.save(); c.translate(4, 36); c.scale(.56, .56); land(c); c.restore(); txt(c, 'NORWEGEN', 0, 176, 38, '#2a1468'); line(c, [[0, -108], [0, -64]], 8, '#6fa9bd'); });
  P.reg('e2c_null_zelt', c => { // Kartenzelt von vorn: zwei Bahnen, dunkle Oeffnung
    line(c, [[-20, -560], [34, -600]], 22, '#a5642f'); shape(c, poly([[0, -570], [330, 0], [-330, 0]]), '#4a2f3a', { lw: 9, shW: 10 });
    shape(c, poly([[0, -580], [-90, -330], [-170, 0], [-390, 0]]), '#f0d9a0', { shW: 22 }); shape(c, poly([[0, -580], [90, -330], [170, 0], [390, 0]]), '#a8dcea', { shW: 22 });
    shape(c, smooth([[-190, -190], [-150, -240], [-128, -150], [-196, -70], [-262, -60]]), '#f29a5a', { lw: 6, sh: false }); shape(c, smooth([[150, -220], [186, -170], [250, -60], [212, -50], [170, -120]]), '#8cc46a', { lw: 6, sh: false });
  });
  // Kehrbesen: Ursprung = Griff, o.unten = Laenge bis zu den Borstenspitzen, o.oben = Stiel darueber, o.kopf = Drehung des Besenkopfs (bleibt flach am Boden)
  P.reg('e2c_null_besen', (c, o) => {
    const u = o.unten, q = [[0, -(o.oben || 120)], [0, u - 62]]; line(c, q, 23); line(c, q, 13, '#c98746');
    c.save(); c.translate(0, u - 58); c.rotate((o.kopf || 0) * Math.PI / 180); shape(c, poly([[-68, 8], [68, 8], [80, 58], [-80, 58]]), '#e2ab3c', { lw: 8, shW: 12 }); for (const x of [-42, -14, 14, 42]) line(c, [[x, 18], [x * 1.12, 50]], 4, '#a5642f'); shape(c, rr(-74, -12, 148, 26, 8), '#a5642f', { lw: 8, shW: 8 }); c.restore();
  });
  // Hand am Knopf
  const greif = (c, a) => { c.save(); c.rotate(a); shape(c, rr(70, 120, 120, 420, 50), '#1f9a92', { lw: 14, shW: 24 }); shape(c, smooth([[60, 60], [150, 40], [206, 110], [190, 220], [70, 220], [40, 130]]), '#f4cba8', { lw: 13, shW: 22 }); for (const x of [84, 122, 160]) line(c, [[x, 62], [x - 4, 122]], 7, '#c98f6c'); c.restore(); };

  // ================= Null waehlen =================
  S(1, 'kinderzimmer_a', { fahrt: 'kinderzimmer_e2a6' }, k => {
    k.mood('neugierig'); k.trans('fade', .25); k.weg(0); const e = k.w('Null'), z = k.kf([[0, 60], [e - .75, 60], [e + .12, 0, 'io']]);
    k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.06, 'lin']]);
    k.screen(c => { c.save(); c.translate(960, 520); c.scale(1.5, 1.5); P.draw(c, 'e2_knopf', { zahl: z }); const g = k.kf([[0, 260], [e - 1.1, 260], [e - .8, 0, 'out'], [e + .35, 0], [e + .7, 280, 'in']]); c.translate(g * .6, g); greif(c, -.15 + (z - 30) / 60 * .7); c.restore(); });
    for (let i = 0; i < 7; i++) k.sfx('click', e - .6 + i * .1, .4);
  });
  S(2, 'kinderzimmer_a', { fahrt: 'kinderzimmer_e2a3' }, k => { // ruft ins Zimmer, sucht die Ringe
    k.mood('froehlich'); k.weg([0, .8, 'lin']); const r = k.w('Keine');
    fig(k, 'du13', .15, 1.0, -112, { emo: [[0, 'joy'], [r, 'curious'], [r + .75, 'smug']], talk: k.t < r - .05 ? 1 : 0, arms: [[0, 'cheer'], [r, 'down'], [r + .7, 'hips']], kopf: k.kf([[0, 0], [r, 0], [r + .3, -42, 'io'], [r + .55, -42], [r + .85, 34, 'io']]) });
  });
  // ================= Buecherei =================
  const lesen = { L: [.12, .42, 'open', 0, 'front', 0, .5], R: [.12, .42, 'open', 0, 'front', 0, .5] };
  const leser = (k, o = {}) => { // alle am Tisch, keiner schaut auf
    const q = (n, x, y, b, r = {}) => fig(k, n, x, y, b, { h: .45, emo: 'neutral', pitch: .7, look: [0, 1], arms: lesen, ...r });
    if (o.hinten !== false) { q('jule14', -1.15, 1.14, -90); q('mimi', 1.17, 1.16, -102, { pitch: 1.1, arms: { L: lesen.L, R: [-.5, -.02, 'fist', 0, 'front'] } }); }
    if (o.vorn !== false) q('m11', .62, -.26, 90);
  };
  S([2, 'Du'], BU, B(3), k => { // Vortrag direkt neben einer Leserin
    k.weg([0, .7, 'lin']); leser(k, { hinten: false }); const a = k.w('sonst');
    fig(k, 'du13', -.78, -.72, 58, { tiefe: -.3, emo: [[0, 'joy'], [a + .1, 'smug']], talk: k.t < a ? 1 : 0, arms: [[0, 'shrug'], [a, 'hips']], tilt: k.t < a ? Math.sin(k.t * 6) * 5 : 0, kopf: k.kf([[0, 0], [a, 0], [a + .3, 40, 'io']]) }); k.sfx('paper', a + .2, .4);
  });
  const RUELPS = (k, w) => ({ h: .45, emo: [[0, 'neutral'], [w - .35, 'calm'], [w, 'laugh'], [w + .5, 'proud']], talk: k.t > w && k.t < w + .5 ? 1 : 0, pitch: k.kf([[0, 0], [w - .3, .2, 'io'], [w, -.35, 'out'], [w + .5, -.1, 'io']]), arms: [[0, 'down'], [w - .5, { L: [.24, .95, 'relax'], R: [-.4, .45, 'fist', 0, 'front'] }]] });
  S([2, 'Du', 2], BU, B(2), k => { k.mood('pause'); k.weg([0, 1, 'lin']); leser(k, { vorn: false }); const w = k.w('rülpst') + .1; fig(k, 'du13', 0, 1.16, -84, RUELPS(k, w)); });
  S([2, '=Keiner'], BU, B(1), k => { k.weg(.35); leser(k); fig(k, 'du13', 0, 1.16, -100, { h: .45, emo: 'smug', arms: 'crossed', noblink: true }); k.sfx('paper', .45, .5); k.sfx('tick', .9, .4); });

  // ================= Kartenraum =================
  const ROLLE = { L: { p: 'e2c_null_rolle', s: .85, rot: 62 } }, trag = { L: [.3, .42, 'grip', 0, 'front', 0, .45], R: [.05, .5, 'grip', 0, 'front', 0, .45] };
  const faust = (k, f = 15, a = .12) => ({ L: [.42, -.2 + a * Math.sin(k.t * f), 'fist', 0, 'front', 0, .72], R: [.42, -.2 - a * Math.sin(k.t * f), 'fist', 0, 'front', 0, .72] });
  S(3, KR + 'a', F(3), k => { // kommt herein, von der Tuer aus gesehen
    k.mood('gemuetlich'); k.weg([0, .6, 'lin']); fig(k, 'du13', 0, 0, 0, { welt: [[0, -.95, .5], [2.0, -1.95, 1.05, 'lin']], blick: [[0, 150], [1.8, 150], [2.3, 40, 'io']], legs: [[0, 'walk'], [2.0, 'stand']], arms: trag, hold: ROLLE, emo: 'neutral' });
  });
  S([3, 'in'], KR + 'a', F(4), k => { // legt sie auf den Schrank
    k.weg([0, .4, 'lin']); const w = .75; fig(k, 'du13', -1.85, .85, 78, { arms: [[0, trag], [w - .4, { L: [.3, -.32, 'grip', 0, 'front', 0, .85], R: [.24, .95, 'relax'] }], [w + .2, 'down']], hold: k.t < w ? { L: { ...ROLLE.L, rot: k.kf([[0, 62], [w - .4, 62], [w, 88, 'io']]) } } : undefined, emo: 'neutral' }); if (k.t > w) k.prop('e2c_null_rolle', { welt: [-1.5, 1.75, 1.0], s: .8, rot: 88, schatten: 0 }); k.sfx('paper', w, .5);
  });
  S([3, '=Die'], KR + 'a', F(3), k => { // Lichtstreifen von der Tuer wird schmal, dann rumms
    k.weg(.75); const z = k.w('zu'), b = k.kf([[0, 1], [z, 0, 'in']]);
    fig(k, 'du13', -1.95, .85, 28, { noblink: true, arms: { L: [.5, .5, 'open', 0, 'front', 0, .5], R: [.24, .95, 'relax'] }, emo: [[0, 'neutral'], [z + .05, 'surprised'], [z + .35, 'deadpan']], dy: k.kf([[0, 0], [z, 0], [z + .07, -16, 'out'], [z + .18, 0, 'in']]), kopf: k.kf([[0, 20], [z + .25, 20], [z + .6, -28, 'io']]) });
    k.screen(c => { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#5b5590'; c.globalAlpha = .3 * (1 - b); c.fillRect(-60, -60, 2040, 1200); c.restore(); });
    k.sfx('creak', 0, .4); k.sfx('door', z, 1); k.shake(z, .18, 8);
  });
  S([3, '=Die', 2], KR + 'a', F(1), k => { // die Blechplatte
    k.weg([.7, 1, 'lin']); k.cam([[0, 1130, 480, 1.18], [k.d, 1160, 480, 1.24, 'lin']]); k.mood('pause'); fig(k, 'du13', -.72, .5, -32, { noblink: true, emo: [[0, 'neutral'], [.6, 'worried']], arms: [[0, 'down'], [.15, { L: [.5, .3, 'open', 0, 'front', 0, .75], R: [.24, .95, 'relax'] }]], kopf: k.kf([[0, 0], [.6, 0], [.95, -34, 'io']]) });
  });
  S([3, 'außen'], KR + 'a', F(9), k => { // Flur: Klinke, Bord, Handy
    k.weg([0, 1, 'lin']); const n = k.w('Handy'); k.prop('e2_handy', { welt: [.21, 1.27, 1.215], s: .68, rot: 6, n: 2, brummt: k.t > n && k.t < n + .5, schatten: 0 }); k.sfx('rumble', n, .4);
  });
  S(4, KR + 'a', F(1), k => { k.weg([0, .8, 'lin']); fig(k, 'du13', -.62, .3, 20, { emo: 'worried', talk: 1, arms: { L: [.1, -.35, 'open', 0, 'front', 0, .4], R: [.24, .95, 'relax'] }, kopf: k.kf([[0, -30], [.5, -30], [.85, -62, 'io']]) }); });
  S(5, KR + 'a', F(2), k => { k.weg([.7, 1, 'lin']); fig(k, 'du13', -.62, .35, 8, { emo: 'strain', arms: faust(k) }); });
  // Vier Lieder, vier Posen
  const noten = (k, a, n = 3) => k.fx('notes', { x: a.head[0] + a.r * 1.3, y: a.head[1] - a.r, n });
  S([5, 'Du', 2], KR + 'a', F(3), k => { k.mood('froehlich'); k.weg(.3); noten(k, fig(k, 'du13', -1.45, .75, 12, { emo: 'joy', talk: 1, arms: 'overhead', tilt: Math.sin(k.t * 8) * 9 })); });
  S([5, 'alle'], KR + 'a', F(4), k => { k.weg(.2); noten(k, fig(k, 'du13', -1.75, .8, -50, { emo: 'strain', talk: 1, legs: 'wide', arms: { L: [.5, .15, 'fist', 0, 'front', 0, .4], R: [-.1, .55 + .1 * Math.sin(k.t * 22), 'fist', 0, 'front', 0, .4] }, hold: { R: { p: 'e2c_null_rolle', s: .8, rot: 66 } }, tilt: Math.sin(k.t * 14) * 5 })); });
  S([5, 'Lieder'], KR + 'a', F(2), k => { k.weg(.2); noten(k, fig(k, 'du13', -.95, .4, -80, { emo: 'proud', talk: 1, arms: { L: [-.3, .35, 'open', 0, 'front'], R: [.85, -.35, 'open'] } })); });
  S([5, '=du'], KR + 'a', F(3), k => { k.weg(.95); fig(k, 'du13', -1.4, .75, 8, { legs: 'sitfloor', emo: [[0, 'sad'], [.42, 'tired']], talk: k.t < .4 ? 1 : 0, arms: 'lap', tilt: 9 }); });
  // ================= Schnittbild =================
  const rufer = (k, o = {}) => fig(k, 'du13', -.5, .45, 0, { talk: 1, emo: 'shocked', arms: faust(k, 21, .16), lean: 4, ...o });
  const feger = (k, x, y) => { // beide Faeuste am Stiel, Borsten am Boden: erst unsichtbar zeichnen (liefert die Haende), dann mit passendem Besen
    const w = Math.sin(k.t * 4.2), o = { sp: { kranzEng: 1 }, emo: 'calm', tilt: Math.sin(k.t * 2.1) * 3, lean: 3, arms: { L: [-.5, .1, 'fist', 0, 'front', 0, .5], R: [-.1 + .24 * w, .65, 'fist', 0, 'front', 0, .55] } };
    const a = fig(k, 'hausmeister', x, y, -62, { ...o, alpha: 0, schatten: 0 }), [lx, ly] = a.handL, [hx, hy] = a.handR, n = Math.hypot(hx - lx, hy - ly), cs = (hy - ly) / n, rot = -Math.atan2(hx - lx, hy - ly) * 180 / Math.PI;
    return fig(k, 'hausmeister', x, y, -62, { ...o, hold: { R: { p: 'e2c_null_besen', unten: (a.y + .03 * a.ppm - hy) / cs / a.s, oben: n / a.s + 75, rot, kopf: -rot } } }); };
  S(6, KR + 'b', F(6), k => {
    k.mood('gemuetlich'); k.weg([[0, .0], [.35, 0], [1.75, 1, 'io']]); rufer(k); const a = feger(k, .92, .8); k.fx('notes', { x: a.head[0] + a.r * 1.4, y: a.head[1] - a.r, n: 3 }); for (const t of [.2, .95, 1.7]) k.sfx('swish', t, .5);
  });
  // Flur ohne Lampenlicht: Fensterscheiben bleiben hell (Bildpunkte der stehenden Fahrt null5)
  const flurAus = k => k.screen(c => {
    const weg = (...q) => { q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#4a5c9e'; c.globalAlpha = .62; c.beginPath(); weg([1088, -60], [1990, -60], [1990, 1058], [1088, 1031]);
    weg([1207, 335], [1207, 554], [1444, 554], [1444, 335]); weg([1525, 320], [1526, 556], [1533, 556], [1535, 398], [1577, 392], [1577, 335], [1593, 330], [1593, 300]); weg([1733, 250], [1733, 585], [1990, 616], [1990, 148]); c.fill('evenodd');
    c.globalAlpha = .55; c.fillStyle = '#7f88a8'; for (const [x, y, a, b] of [[1443, 127, 76, 21], [1345, 228, 55, 13]]) { c.beginPath(); c.ellipse(x, y, a, b, -.03, 0, 7); c.fill(); } c.restore();
  });
  S([6, 'Einen'], KR + 'b', F(5), k => { // Totale: ein Meter, dann Feierabend, Licht aus, wenn er ganz draussen ist
    k.weg(0); const g = k.w('weiter') + .32, aus = k.d - .52, still = aus + .18; rufer(k, { talk: k.t < still ? 1 : 0, emo: [[0, 'shocked'], [still, 'deadpan']], noblink: true, arms: k.t < still ? faust(k, 21, .16) : 'down', lean: 0 });
    if (k.t < g) feger(k, .92, .8);
    else if (k.t < aus) fig(k, 'hausmeister', 0, 0, 0, { sp: { kranzEng: 1 }, welt: [[g, .92, .8], [aus - .12, 3.7, .3, 'lin']], tiefe: -1.6, blick: 0, legs: 'walk', emo: 'happy', arms: { R: [.1, .3, 'fist', 0, 'front', 0, .45], L: [.12, .92, 'relax'] }, hold: { R: { p: 'e2c_null_besen', unten: 500, oben: 80, rot: 138 } } });
    k.sfx('swish', .3, .5); k.sfx('click', aus, .8); if (k.t >= aus) flurAus(k);
  });
  // ================= Sechs Stunden =================
  const DECKE = { front: c => { c.save(); P.draw(c, 'e2c_null_decke', {}); c.restore(); } };
  S(7, KR + 'a', F(4), k => { k.mood('ruhig'); k.trans('dissolve', .35); k.weg([0, .6, 'lin']); nachtlicht(k, .45); k.prop('e2c_null_zelt', { welt: [-1.5, 1.2], s: 1.12 }); fig(k, 'du13', -1.95, .72, -58, { legs: 'sitfloor', emo: 'tired', arms: 'lap' }); });
  const WX = -.38, WY = .52;
  S([7, 'geht'], KR + 'c', F(7), k => { // Tuer auf
    k.mood('pause'); k.flash(0, .5); k.weg([0, .5, 'lin']); fig(k, 'wittkamp', 0, 0, 0, { welt: [[0, .75, .5], [.7, .12, .5, 'out']], blick: 188, legs: [[0, 'walk'], [.7, 'stand']], emo: [[0, 'neutral'], [1.1, 'surprised']] }); k.sfx('door', 0, .8);
  });
  const zelt = k => k.prop('e2c_null_zelt', { welt: [-2.55, 1.15], s: .95 });
  const sitzer = (k, o = {}) => fig(k, 'du13', -2.35, .45, 4, { legs: 'sitfloor', emo: 'deadpan', ...DECKE, ...o });
  S([7, 'Frau'], KR + 'c', F(8), k => { k.weg([0, .8, 'lin']); fig(k, 'wittkamp', .5, .02, 168, { emo: 'neutral', weich: 3.5 }); zelt(k); sitzer(k, { noblink: true, kopf: k.kf([[0, 0], [k.w('Norwegen') + .15, 0], [k.w('Norwegen') + .45, 0]]), pitch: k.kf([[0, 0], [k.w('Norwegen') + .1, 0], [k.w('Norwegen') + .4, .7, 'io'], [k.w('Norwegen') + .85, .7], [k.w('Norwegen') + 1.05, 0, 'io']]) }); });
  const witt = (k, o = {}) => fig(k, 'wittkamp', WX, WY, 186, { emo: 'annoyed', ...o });
  S(8, KR + 'c', F(7), k => { k.weg(.9); k.cam([[0, 1010, 470, 1.12], [k.d, 1010, 465, 1.18, 'lin']]); witt(k, { arms: [[0, 'down'], [.75, 'shrug']] }); });
  // ================= Eine Minute Erklaerung, ohne Ton =================
  S(9, KR + 'c', F(7), k => { k.weg([.5, .8, 'lin']); witt(k, { arms: 'crossed', emo: 'deadpan' }); fig(k, 'du13', -1.75, .55, -4, { emo: 'angry', talk: 1, arms: [[0, 'point'], [.65, 'shrug']] }); });
  S([9, 'Eine'], KR + 'c', F(8), k => { // Zeitraffer: Tuer zu, keine Klinke, klopfen, singen, fegen, leer
    k.weg(.85); zelt(k); const T = .3, i = Math.min(5, Math.floor(k.t / T)), z = k.t;
    const X = [{ arms: { L: [.7, .1, 'open', 0, 'front', 0, .5], R: [.7, .1, 'open', 0, 'front', 0, .5] }, emo: 'angry', dreh: 30 }, { arms: 'shrug', emo: 'shocked', dreh: -20 }, { arms: faust(k, 24, .15), emo: 'strain', dreh: 50 }, { arms: 'overhead', emo: 'joy', dreh: 0, tilt: 8 }, { arms: { L: [.15, .25, 'fist', 0, 'front', 0, .5], R: [.3 + .2 * Math.sin(z * 12), .6, 'fist', 0, 'front', 0, .5] }, emo: 'calm', dreh: -45, hold: { R: { p: 'e2_besen', s: .7, y: -40, rot: 12, alpha: 0 } } }, { arms: 'down', emo: 'tired', dreh: 0 }][i];
    delete X.hold; k.actor('du13', { welt: [-1.35 + [0, .06, -.05, .02, -.07, 0][i], .5], ruhig: true, talk: i < 5 ? 1 : 0, ...X }); for (let j = 1; j < 6; j++) k.sfx('swish', j * T, .25);
  });
  S(10, KR + 'c', F(7), k => { // nimmt Norwegen mit
    k.weg([.4, .75, 'lin']); const g = k.w('nicht') + .45; const a = k.kf([[0, 0], [g, 0], [g + 1.0, 1.25, 'in']]);
    fig(k, 'du13', -1.8, .6, -6, { emo: 'deadpan', arms: 'down', noblink: true });
    fig(k, 'wittkamp', 0, 0, 0, { welt: [WX + a, WY], blick: [[0, 190], [g - .1, 190], [g + .4, 360, 'io']], legs: k.t > g + .1 ? 'walk' : 'stand', freq: 1.8, emo: 'annoyed', arms: trag, hold: { L: { p: 'e2c_null_rolle', s: .8, rot: 62 } } }); k.sfx('paper', .1, .5);
  });
  // ================= Nacht: ernst =================
  S(11, 'e2b_garten_nacht', { fahrt: 'e2b_garten_e2c_nullg1' }, k => {
    k.mood('traurig'); k.trans('dissolve', .4); k.weg([0, 1, 'lin']); nachtlicht(k, .5); const h = 1.15; fig(k, 'du13', 0, 0, 0, { welt: [[0, 1.05, -.95], [h, .22, -.4, 'lin']], blick: [[0, 146], [h, 146], [h + .5, 130, 'io']], legs: [[0, 'walk'], [h, 'stand']], arms: [[0, 'walk'], [h, 'down']], emo: 'tired' });
  });
  const ZET = o => ({ welt: [.75, 1.755, 1.38], s: .8, schatten: 0, ...o });
  S([11, 'An'], 'flur_a', { fahrt: 'flur_e2c_nullf1' }, k => { k.weg([0, 1, 'lin']); nachtlicht(k, .62); k.prop('e2_zettel', ZET()); fig(k, 'du13', 0, 0, 0, { welt: [[0, 1.55, .35], [.55, 1.2, .55, 'out']], blick: [[0, 150], [.5, 150], [.95, 112, 'io']], legs: [[0, 'walk'], [.55, 'stand']], arms: [[0, 'walk'], [.55, 'down']], emo: 'neutral' }); });
  S(12, 'flur_a', { fahrt: 'flur_e2c_nullf2' }, k => { k.weg([[0, 0], [1.3, 1, 'out']]); nachtlicht(k, .5); k.prop('e2_zettel', ZET()); });
};
