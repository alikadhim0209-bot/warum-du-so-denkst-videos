// Kapitel 1 - Hook: Schwimmbad. DU steht mit 300 Grad auf dem Startblock. Fahrten: sets/fahrten/e5_hallenbad.py v1 v2 v3 v4 v6 (voll), l4 l5 l6 l7 l8 l9 (leer).
// Welt: Block (0,-.45), Becken nach hinten (+y), Klasse an der Rueckwand (y -6.2), Brandt links neben dem Block, Automat rechts (4.95,-1.8).
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), { P, shape, line, rr, ell, poly, smooth, col, rnd, INK, shade, clamp } = T;
  const BLOCK = [0, -.45, .62], BR = [-1.9, -.7], BN = [-2.62, -.22], PA = [4.35, -1.62], DP = [3.1, -2.2], cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), GLUEH = 300;
  // ---------- Requisiten ----------
  P.reg('hook_pizza', (c, o, t) => { // verkohltes Pizzastueck, einmal abgebissen; Ursprung = Griff am Rand
    P.draw(c, 'steam', {}, t); shape(c, p => { p.moveTo(-46, 0); p.lineTo(-16, -92); p.quadraticCurveTo(-8, -84, -2, -92); p.quadraticCurveTo(6, -84, 14, -94); p.lineTo(46, 0); p.closePath(); }, '#3a2a28', { lw: 6, shW: 10 });
    for (const [x, y, r] of [[-12, -34, 13], [15, -52, 11], [18, -16, 10]]) shape(c, ell(x, y, r, r * .9), '#8e2f24', { lw: 4, sh: false }); shape(c, rr(-54, -8, 108, 26, 13), '#1d1518', { lw: 6, shW: 8 }); for (const x of [-30, 0, 28]) line(c, [[x, -1], [x + 9, 8]], 4, '#5a4038'); });
  P.reg('hook_vier', c => { for (const [x, y, X, Y] of [[-19, 14, -54, 72], [-8, 18, -20, 90], [5, 18, 16, 91], [16, 14, 49, 74]]) { line(c, [[x, y], [X, Y]], 32); line(c, [[x, y], [X, Y]], 19, '#e8a582'); } }); // vier Finger hinter der Faust
  P.reg('hook_brett', (c, o) => { shape(c, p => { p.moveTo(-58, 80); p.lineTo(-58, -40); p.bezierCurveTo(-58, -112, 58, -112, 58, -40); p.lineTo(58, 80); p.closePath(); }, o.f || '#ff9a2e', { lw: 7, shW: 14 }); line(c, [[-34, 46], [34, 46]], 7, '#ffffff'); });
  P.reg('hook_schraube', c => { line(c, [[0, 0], [0, 26]], 13); line(c, [[0, 0], [0, 26]], 6, '#cfd6e4'); shape(c, rr(-10, -8, 20, 10, 4), '#cfd6e4', { lw: 4, sh: false }); });
  // Gluehender Schluessel; der Hof (hof 0..1) ist getrennt, damit er Papas grauen Handschuh nicht rosa faerbt
  P.reg('hook_flug', (c, o, t) => { if (o.hof > 0) { c.save(); c.globalCompositeOperation = 'lighter'; wolke(c, 0, 0, 92, .5 * o.hof, '255,130,40'); c.restore(); }
    c.save(); c.beginPath(); c.rect(-8, -16, 16, 67); c.rect(8, 23, 14, 14); c.rect(8, 37, 10, 13); c.moveTo(23.5, -34); c.arc(0, -34, 23.5, 0, 6.2832); c.moveTo(7, -34); c.arc(0, -34, 7, 0, 6.2832, true); c.moveTo(-14, -52); c.arc(-30, -52, 16, 0, 7); c.clip(); P.draw(c, 'e5_schluessel', { glut: 1 }, t); c.restore(); });
  // Papas Handschuh gross: faust 1..0, loch 0/1, finger 0..1 (wie weit die Kuppe herausschaut), krumm = Fingerspitze nickt
  P.reg('hook_wolle', (c, o, t) => { const f = o.faust || 0;
    P.draw(c, 'e5_handruecken', { wer: 'papa', handschuh: 1, dreh: o.dreh === undefined ? -1 : o.dreh, seite: 'R', beug: [f * .9, f * 1.35, f * 1.35, f * 1.35, f * 1.3], loch: o.loch, kuppe: '#33283f', aermel: '#a8442f', lang: 900 }, t);
    if (o.loch) { c.save(); c.scale(-1, 1); c.beginPath(); c.ellipse(118, -246, 30, 35, 0, 0, 7); c.fillStyle = col('#33283f'); c.fill(); c.restore(); }
    if (o.loch && o.finger > 0) { const s = (o.dreh === undefined ? -1 : o.dreh), L = 104 * o.finger, n = shade('#d9b49c', .02); c.save(); c.translate(-118 * s, -246); c.rotate(-.18 * s); c.beginPath(); c.rect(-90, -200, 180, 200); c.moveTo(28, 0); c.ellipse(0, 0, 28, 33, 0, 0, 7); c.clip(); c.rotate((o.krumm || 0) * .5); shape(c, rr(-32, -L, 64, 130, 31), n, { lw: 9, shW: 10 }); if (s < 0) line(c, [[-16, -L + 52], [0, -L + 56], [16, -L + 52]], 5, shade(n, -.2)); else shape(c, rr(-16, -L + 8, 32, 32, 12), '#f3dccb', { lw: 4, sh: false }); c.restore(); } });
  // ---------- Helfer ----------
  const du = (k, welt, blick, o = {}) => H.A(k, 'du13b', welt, blick, { wert: GLUEH, emo: 'deadpan', ...o });
  const brandt = (k, blick, o = {}) => H.A(k, o.n || 'brandt', o.welt || BR, blick, { emo: 'deadpan', ...o });
  const FINGER = n => ({ L: [.98, -.3, { 5: 'open', 4: 'fist', 3: 'drei', 2: 'peace', 1: 'pointup', 0: 'fist' }[n], 0, 'front', undefined, -.12], R: [.02, .36, 'grip', 0, 'front', undefined, .62] }); // zaehlt mit der einen, stoppt mit der andern
  const UHR = { p: 'e5_stoppuhr', s: 1.5, y: -14, under: false }, uhr = (vier) => ({ R: UHR, ...(vier ? { L: { p: 'hook_vier', follow: true, s: 1.25, under: true } } : {}) });
  const brille = c => { for (const d of [-1, 1]) { shape(c, ell(d * 58, 4, 50, 42), '#8fd6ff', { lw: 14, sh: false }); line(c, [[d * 70, -14], [d * 84, -2]], 8, '#ffffff'); } line(c, [[-150, -10], [-108, 0]], 16); line(c, [[150, -10], [108, 0]], 16); };
  // feste Plaetze [x, y] je Kind (0..9), 7 = Jule, 8 = Taucherbrille: beide vorn und frei
  const reihe = (k, art, PL, fuer) => PL.map((p, i) => [p, i]).sort((a, b) => a[0][1] - b[0][1]).forEach(([p, i]) => H.A(k, i === 7 ? (art === 'l' ? 'julebl' : 'juleb') : art + (i + 1), p, undefined, { zu: art === 'l' ? [-3, -2.2] : [0, 0], ...fuer(i) }));
  const PB = [[-2.75, -5.85], [-2.05, -5.8], [-2.4, -6.55], [.75, -5.8], [1.15, -6.55], [1.5, -5.75], [1.95, -6.55], [2.3, -5.65], [3.2, -5.6], [-3.1, -6.5]];
  const wolke = (c, x, y, r, a, f = '255,255,255') => { if (r <= 0 || a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${f},${a})`); g.addColorStop(.55, `rgba(${f},${a * .7})`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
  // weisse Wand ueber das ganze Bild, a 0..1; quillt nach oben
  const wand = (k, a, t) => { if (a <= 0) return; k.screen(c => { c.globalAlpha = cl(a * 1.15); c.fillStyle = '#eef4fa'; c.fillRect(0, 0, 1920, 1080); for (let i = 0; i < 34; i++) { const v = 90 + rnd(i) * 170, y = 1300 - ((rnd(i + 40) * 1700 + t * v) % 1700), x = rnd(i + 80) * 2000 - 40 + Math.sin(t * .8 + i) * 40, r = 190 + rnd(i + 20) * 230; wolke(c, x + 26, y + 46, r, .5, '196,212,230'); wolke(c, x, y, r * .92, .95); } }); };
  // duenne Schwaden an Weltpunkten, ziehen nach oben
  const schwaden = (k, L, a = .5, r = .55, zeit = 0, hub = 1.1) => { const Q = L.map(p => k.p3(...p)); k.draw(c => Q.forEach((q, i) => { if (q.z < .5) return; for (let j = 0; j < 3; j++) { const u = ((k.t + zeit) * .28 + rnd(i * 3 + j)) % 1; wolke(c, q.x + (Math.sin(u * 5 + i + j) * .22 + (rnd(i + j * 7) - .5) * .7) * Math.min(1, hub + .1) * q.ppm, q.y - u * hub * q.ppm, r * q.ppm * (.5 + u * .8), a * Math.sin(u * Math.PI)); } }), true); };
  const fuesse = (k, a = .75) => schwaden(k, [[-.16, -.3, .64], [.16, -.3, .64], [0, -.25, .62]], a, .15, 0, .38);
  const RUHE = { L: [.2, .92, 'relax'], R: [.2, .92, 'relax'] };

  // ================= Voll: vor dem Sprung =================
  // 1 Erstes Bild: DU glueht auf dem Startblock
  H.S(1, 'bad.v3', k => {
    k.sfx('tick', .1, .25); k.sfx('hiss', .05, .15);
    schwaden(k, [[-.5, -.7, 1.3], [.5, -.7, 1.3], [0, -.7, 1.9]], .5, .3, 3); du(k, BLOCK, 84, { noblink: true, arms: { R: RUHE.R, L: [.75, .12, 'grip', 0, 'front', undefined, .55] }, hold: { L: { p: 'e5_thermo', s: .52, wert: GLUEH, y: -62, rot: 5, under: true } }, look: [[0, -.35, .75], [.72, -.35, .75], [.86, 0, 0]], emo: [[0, 'surprised'], [.78, 'deadpan']], tilt: [[0, -6], [.7, -6], [.9, 0]] }); for (const [t0, x] of [[-.3, -.42], [.35, .4], [1, -.3]]) H.zisch(k, t0, [x, -.7, .75], { gross: .8, dauer: .9, ton: false });
  }, { weg: .5, scharf: [2.8, 5], mood: 'schleich', cam: [[0, 960, 556, 1.02], [2.2, 960, 540, 1.1, 'lin']] });
  // 2 Thermometer nah: Raedchen klickt einmal, springt zurueck
  H.S([1, 'deine'], 'bad.v3', k => {
    const r = k.w('einstellen'); k.sfx('tick', r, .8); k.sfx('streng', r + .12, .3);
    const rad = [[r - .04, 0], [r + .08, 34, 'lin'], [r + .34, 38, 'lin'], [r + .42, 0, 'back']], wa = [[r + .34, 0], [r + .42, 4, 'lin'], [r + .52, -2.5, 'lin'], [r + .62, 0, 'lin']];
    H.handruecken(k, { wert: GLUEH, dreh: -1, seite: 'L', x: 830, y: 700, hoch: 1060, rot: -4, spreiz: .5, nackt: 800, beug: [.35, .2, .15, .2, .25] });
    H.gross(k, 'e5_thermo', { x: 850, y: 560, s: 2.05, rot: 5, wert: GLUEH, rad, wackel: wa });
    const u = k.kf([[0, 1], [r - .25, 0, 'out'], [r + .36, 0], [r + .7, .5, 'io']]), dy = k.kf([[r - .04, 0], [r + .08, 34, 'lin'], [r + .34, 38, 'lin'], [r + .42, 0, 'out']]);
    H.handruecken(k, { wert: GLUEH, zahl: false, seite: 'R', x: 1500 + u * 330, y: 545 + dy + u * 120, hoch: 860, rot: -62, spreiz: .4, nackt: 900, beug: [1.1, 0, 1.25, 1.3, 1.2] });
  }, { weg: .5, scharf: [.4, 13] });
  // 3 Profil: Zehen an der Kante, Dampf unter den Fuessen, Brandt daneben
  H.S(2, 'bad.v2', k => {
    k.sfx('hiss', .3, .2);
    du(k, BLOCK, 112, { arms: RUHE }); fuesse(k);
  }, { weg: [0, 1, 'lin'], scharf: [6, 4], cam: [960, 500, 1.25] });
  // 4 Handruecken: 300. Ein Tropfen verzischt darauf
  H.S([2, 'Deine'], 'bad.v2', k => {
    const z = k.w('dreihundert'); H.handruecken(k, { wert: GLUEH, x: 960, y: 640, hoch: 940, rot: [[0, -5], [k.d, -2, 'lin']], nackt: 800 });
    const u = (k.t - z + .3) / .3; if (u > 0 && u < 1) k.draw(c => { c.translate(1010, -60 + u * u * 560); shape(c, p => { p.moveTo(0, -46); p.quadraticCurveTo(30, 0, 0, 24); p.quadraticCurveTo(-30, 0, 0, -46); p.closePath(); }, '#8fdcff', { lw: 7, shW: 8 }); });
    H.zisch(k, z, { x: 1010, y: 500, ppm: 720 }, { laut: .35, dauer: 1.2 });
  }, { weg: .5, scharf: [.4, 13] });
  // 5 Die Pizza
  H.S(3, 'bad.v3', k => {
    const p = k.w('Pizza'); du(k, BLOCK, 84, { noblink: true, look: [[0, -.35, .95], [p - .5, -.35, .95], [p - .28, 0, 0]], pitch: [[0, .45], [p - .5, .45], [p - .25, 0]], arms: { R: RUHE.R, L: [.75, .2, 'grip', 0, 'front', undefined, .55] }, hold: { L: { p: 'hook_pizza', s: 1.15, y: -12, rot: -14 } } });
  }, { weg: .5, scharf: [2.8, 5], cam: [900, 560, 1.06] });
  // 6 Totale vom Wasser: ganz hinten die Klasse
  const BRETT = { 0: '#ff9a2e', 3: '#5fb86a', 5: '#3f8fdc' }, bretter = i => BRETT[i] ? { arms: { L: [-.1, .2, 'grip', 0, 'front', undefined, .5], R: [-.1, .2, 'grip', 0, 'front', undefined, .5] }, hold: { R: { p: 'hook_brett', f: BRETT[i], s: 1.3, x: -40, y: 0, under: false } } } : {};
  const hinten = (k, o = () => ({})) => reihe(k, 'b', PB, i => ({ emo: i % 3 ? 'neutral' : 'worried', arms: i % 2 ? 'down' : 'hips', ...bretter(i), ...(i === 8 ? { overHead: brille } : {}), ...o(i) }));
  H.S(4, 'bad.v1', k => {
    hinten(k); brandt(k, 20, { arms: { L: RUHE.L, R: FINGER(5).R }, hold: uhr(), pitch: .4, look: [0, .7] }); du(k, BLOCK, 90, { arms: RUHE }); fuesse(k);
  }, { weg: [0, .55, 'lin'], scharf: [16, 2] });
  // 7 Naeher an der Rueckwand: einer mit Taucherbrille winkt zaghaft
  H.S([4, 'sehr'], 'bad.v1', k => {
    hinten(k, i => i === 8 ? { arms: [[0, 'down'], [.35, { R: RUHE.R, L: [.62, -.5, 'open', .1] }]], tilt: 5 } : {}); du(k, BLOCK, 90, { arms: RUHE });
  }, { weg: [.7, 1, 'lin'], cam: [[0, 760, 500, 1.32], [1.5, 740, 495, 1.4, 'lin']] });
  // 8 Brandt zaehlt
  const zaehlt = (k, L, o = {}) => { let i = 0; while (i + 1 < L.length && k.t >= L[i + 1][0]) i++; for (const [t] of L) if (t > 0) k.sfx('tick', t, .5); return brandt(k, o.blick || -4, { arms: FINGER(L[i][1]), hold: uhr(L[i][1] === 4), look: [.1, .75], pitch: .45, ...o }); };
  H.S([4, 'Und'], 'bad.v4', k => { const h = k.w('zählt') - .1; brandt(k, -4, { welt: BN, arms: [[0, { L: RUHE.L, R: FINGER(5).R }], [h, FINGER(5)]], hold: uhr(), look: [.1, .75], pitch: .45 }); k.sfx('tick', h + .2, .5); }, { weg: .5, scharf: [2.8, 5], cam: [960, 540, 1.0] });
  // 9 Fuenf! Vier!
  H.S(5, 'bad.v4', k => { k.sfx('whistle', 0, .25); zaehlt(k, [[0, 5], [k.w('Vier'), 4]], { welt: BN, noblink: true }); }, { weg: .5, scharf: [2.8, 5], cam: [[0, 850, 480, 1.27], [1.7, 850, 480, 1.33, 'lin']] });
  // 10 DU zeigt ihm hoeflich den Handruecken
  H.S(6, 'bad.v3', k => {
    const h = k.w('dreihundert') - .15; du(k, BLOCK, [[0, 90], [.1, 90], [.8, 128, 'io']], { noblink: true, look: [.3, 0], arms: [[0, RUHE], [h, { L: RUHE.L, R: [.8, -.12, 'open', 0, 'front', undefined, .4] }]], zahl: 'R', zahlG: 1.25 });
  }, { weg: .5, scharf: [2.8, 5], cam: [1010, 560, 1.05] });
  // 11 Dann stell's runter! Drei!
  H.S(7, 'bad.v4', k => zaehlt(k, [[0, 4], [k.w('Drei'), 3]], { tilt: 3, welt: BN, noblink: true }), { weg: .5, scharf: [2.8, 5], cam: [900, 520, 1.12] });
  // 12 Zieht am Raedchen: sitzt fest
  H.S(8, 'bad.v2', k => {
    const z = k.w('wenn'); k.sfx('streng', z, .3); const q = k.t > z && k.t < z + .7 ? Math.sin(k.t * 40) * 1.2 : 0;
    du(k, BLOCK, 125, { rot: q, look: [[0, 0, .6], [z + .8, 0, 0]], pitch: [[0, .3], [z + .8, 0]], arms: { L: [-.06, .3, 'grip', 0, 'front', undefined, .7], R: [-.1, .3, 'grip', 0, 'front', undefined, .7] }, hold: { L: { p: 'e5_thermo', s: .36, wert: GLUEH, y: -40, under: false } } }); fuesse(k);
  }, { weg: .85, cam: [900, 460, 1.4], scharf: [6, 4] });
  // 13 Geschlafen wird in Mathe
  H.S(9, 'bad.v4', k => zaehlt(k, [[0, 3]], { welt: BN, noblink: true, look: [[0, .1, .75], [k.w('Mathe') + .1, .3, .1]] }), { weg: .5, scharf: [2.8, 5], cam: [[0, 800, 465, 1.35], [1.8, 800, 465, 1.4, 'lin']] });
  // 14 Zwei, Eins: die Klasse duckt sich hinter die Schwimmbretter
  H.S([9, 'Zwei'], 'bad.v1', k => {
    const e = k.w('Eins'); hinten(k, i => ({ legs: [[0, 'stand'], [e - .1 + rnd(i) * .3, 'crouch']], emo: 'worried', ...(BRETT[i] || i === 7 ? { arms: [[0, BRETT[i] ? bretter(i).arms : 'down'], [e + rnd(i) * .2, 'ohren']] } : {}) }));
    zaehlt(k, [[0, 2], [e, 1]], { blick: 60, noblink: true, arms: { ...FINGER(k.t < e ? 2 : 1), L: [.72, -.85, k.t < e ? 'peace' : 'pointup', 0, 'front', undefined, -.12] } }); du(k, BLOCK, 90, { arms: RUHE, look: [0, .2] }); fuesse(k);
  }, { weg: [.6, 1, 'lin'], scharf: [16, 2], cam: [930, 520, 1.15] });
  const AUF = { L: [.55, -.8, 'open', 0, 'mid', undefined, .2], R: [.55, -.8, 'open', 0, 'mid', undefined, .2] };
  // 15 Absprung, Zisch: weisse Wand
  H.S(10, 'bad.v6', k => {
    const a = k.w('springst') - .02, z = k.w('Zisch') + .02, u = cl((k.t - a) / (z - a)), S0 = [0, -.45, .62], ort = [0, S0[1] + u * 2.5, S0[2] * (1 - u) - .5 * u + 2.0 * u * (1 - u)];
    k.sfx('hop', a, .6); k.sfx('hiss', z, 1); k.sfx('splash', z, .5); if (k.t > z - .1) k.mood('keine');
    if (k.t < z + .1) du(k, ort, 90, { legs: [[0, 'stand'], [.08, 'crouch'], [a, 'jump']], arms: [[0, RUHE], [a - .28, AUF]], lean: 0, schatten: u > 0 ? 0 : undefined }); if (!u) fuesse(k, .6);
    const v = k.t - z + .1; if (v > 0) { const q = k.p3(0, 2.05, 0); k.draw(c => { for (let i = 0; i < 44; i++) { const w = cl((v - rnd(i) * .12) / .55), an = rnd(i + 50) * 6.283, d = w * (.3 + rnd(i + 9) * 1.3) * 1500; wolke(c, q.x + Math.cos(an) * d, q.y - Math.abs(Math.sin(an)) * d * .9 + 60, w * (240 + rnd(i + 5) * 320), .95); } for (let i = 0; i < 16; i++) { const w = cl((v - (i >> 2) * .018) / .12); wolke(c, q.x + (i % 4 - 1.5) * 95, q.y + 50 - (i >> 2) * 125 * w, w * (200 + rnd(i + 60) * 60), 1); } }); wand(k, cl((v - .22) / .35), v); }
  }, { weg: [0, .8, 'lin'], scharf: [9, 3] });

  // ================= Leer =================
  const TAUCH = { L: [.02, .02, 'palm', 0, 'front', undefined, .97], R: [.02, -.04, 'palm', 0, 'front', undefined, .97] }, RANDDAMPF = [[-3.8, 2, 0], [-3.8, 5, 0], [3.8, 3, 0], [3.8, 6, 0], [-1.5, 6, -1.6], [1.8, 8, -1.6], [0, 11, -1.4], [-2.5, 9, -1.5]];
  // 16 Dampf reisst auf: Becken leer, DU steht unten
  H.S(11, 'bad.l6', k => {
    k.sfx('drip', 1.0, .5); du(k, [.1, 3.5, -1.7], 90, { arms: AUF, noblink: true }); schwaden(k, RANDDAMPF, .5, .8); wand(k, 1 - T.EASE.io(cl((k.t - .1) / 1.0)), k.t + 1.4);
  }, { weg: [0, .7, 'lin'] });
  // 17 Unten auf den Kacheln, Arme noch in Tauchhaltung
  H.S([11, 'auch'], 'bad.l7', k => {
    const w = k.w('weg'); k.sfx('drip', .15, .6); k.sfx('drip', .9, .4); schwaden(k, RANDDAMPF.slice(5), .3, .8, 2);
    du(k, [-.95, 4.35, -1.7], -52, { arms: TAUCH, noblink: true, look: [[0, 0, 0], [w, 0, 0], [w + .15, .7, .3]] });
  }, { weg: .5, scharf: [4, 4] });
  const PL = [[-.75, -5.9], [.55, -6.4], [-.1, -6.5], [.75, -5.6], [1.35, -6.4], [1.6, -5.5], [2.1, -6.3], [0, -5.6], [2.5, -5.3], [3.1, -6.1]];
  // 18 Die ganze Klasse hat Locken
  H.S([11, 'Und'], 'bad.l5', k => {
    const L = k.w('Locken'); k.sfx('boing', L, .2); reihe(k, 'l', PL, i => ({ noblink: k.t > L - .3, emo: 'neutral', arms: i % 3 === 0 ? 'hips' : 'down', ...(i === 8 ? { overHead: brille } : {}), ...(i === 0 ? { arms: { R: RUHE.R, L: [.6, -.52, 'pointup', .1, 'front'] }, look: [.7, -.3] } : {}) }));
    brandt(k, 60, { n: 'brandtl', welt: [-2.35, -5.2], arms: { L: RUHE.L, R: FINGER(5).R }, hold: uhr(), look: [0, .5] });
  }, { weg: [0, 1, 'lin'] });
  // 19 Zu Fuss auf die andere Seite
  H.S(12, 'bad.l7', k => {
    const n = 1.05; for (let i = 0; i < 4; i++) k.sfx('squeak', .2 + i * .52, .3); schwaden(k, RANDDAMPF.slice(4), .35, .8, 4);
    H.gang(k, 'du13b', [-.95, 3.7, -1.7], [-.4, 5.3, -1.7], 0, k.d + .1, { wert: GLUEH, emo: 'deadpan', legs: 'walk', arms: 'walk' });
  }, { weg: .5, scharf: [6, 3] });
  // 20 Brandt oben: Stoppuhr, lockiger Schnauzer
  H.S([12, 'Herr'], 'bad.l4', k => { k.sfx('tick', .5, .4); k.sfx('tick', 1.0, .4); brandt(k, -22, { n: 'brandtl', welt: BN, arms: { L: RUHE.L, R: [.42, .06, 'grip', 0, 'front', undefined, .7] }, hold: uhr(), look: [.5, .75], noblink: true }); }, { weg: .5, scharf: [2.8, 5], cam: [[0, 900, 470, 1.25], [1.7, 900, 470, 1.32, 'lin']], mood: 'neugierig' });
  // 21 Und die Wende?
  H.S(13, 'bad.l6', k => {
    const w = k.we('Wende'); schwaden(k, RANDDAMPF, .3, .7, 6);
    H.gang(k, 'du13b', [.1, 8.0, -1.7], [.15, 9.0, -1.7], 0, w, { wert: GLUEH, emo: 'deadpan' });
    brandt(k, 30, { n: 'brandtl', welt: [-.6, -.2], arms: { L: RUHE.L, R: FINGER(5).R }, hold: uhr() });
  }, { weg: [.6, 1, 'lin'] });

  // ================= Papa =================
  const papa = (k, n, welt, blick, o = {}) => H.A(k, n, welt, blick, { emo: 'neutral', ...o }), KOFFER = k => k.prop('e5_koffer', { welt: [3.72, -1.2], offen: 1, s: .95, breit: .25 });
  const WERK = { L: [.2, .42, 'grip', 0, 'front', undefined, .75], R: [.1, .52, 'grip', 0, 'front', undefined, .85] }, DREHER = { L: { p: 'e5_schraubenzieher', s: 1.1, rot: -80, under: false } };
  // 22 Papa kniet am Automaten, DU kommt dazu
  H.S(14, 'bad.l8', k => {
    k.sfx('metal', .5, .3); k.sfx('metal', 1.7, .25); KOFFER(k);
    H.gang(k, 'du13b', [1.95, -2.05], DP, 0, 1.15, { wert: GLUEH, emo: 'deadpan', arms: { L: RUHE.L, R: [.1, .36, 'grip', 0, 'front', undefined, .85] }, hold: { R: { p: 'e5_schluessel', s: 1.6, glut: 1, y: 0, under: false } } });
    papa(k, 'papa', PA, -14, { legs: 'kneel', arms: WERK, hold: DREHER, look: [.2, .5], pitch: .3, rot: Math.sin(k.t * 5) * .6 });
  }, { weg: [0, .7, 'lin'], mood: 'neugierig' });
  // 23 In Wollhandschuhen
  H.S([14, 'In'], 'bad.l9', k => {
    papa(k, 'papa', [4.3, -1.45, -.22], -62, { legs: 'kneel', noblink: true, look: [.5, .4], pitch: .1, arms: { L: [.0, -.12, 'grip', 0, 'front', undefined, .95], R: [.35, -.22, 'grip', 0, 'front', undefined, .85] }, hold: { L: { p: 'e5_schraubenzieher', s: 1.3, rot: -150, under: false }, R: { p: 'hook_schraube', s: 1.4, y: -40, under: false } } });
  }, { weg: .5, scharf: [2.2, 5] });
  // 24 Der gluehende Schluessel rutscht
  H.S(15, 'bad.l9', k => {
    const r = k.w('rutscht'), u = T.EASE.in(cl((k.t - r) / 1.5)); H.handruecken(k, { wert: GLUEH, dreh: -1, x: 900, y: 660, hoch: 960, rot: [[0, 4], [k.d, 22, 'io']], nackt: 800 }); H.gross(k, 'e5_schluessel', { x: 900 + u * 330, y: 690 - u * 40, s: 4.2, rot: 60 + u * 40 + Math.sin(k.t * 9) * 2, glut: 1 });
  }, { weg: .5, scharf: [.4, 13], mood: 'ruhig' });
  // 25 Er fliegt, Papa faengt ihn mit einer Hand, ohne hinzusehen
  H.S([15, 'aus'], 'bad.l8', k => {
    const b = k.w('fängt') + .12, a = b - .68; k.sfx('metal', a, .3); k.sfx('swish', a + .1, .3); k.sfx('punch', b, .3); KOFFER(k);
    const p = papa(k, 'papa', PA, -14, { legs: 'kneel', noblink: true, look: [.2, .5], pitch: .3, arms: [[0, WERK], [a - .38, { L: WERK.L, R: [.1, .0, 'open', 0, 'back', undefined, -.6] }], [b - .19, { L: WERK.L, R: [.1, .04, 'fist', 0, 'back', undefined, -.6] }]], hold: DREHER });
    const d = du(k, [2.98, -2.2], -10, { noblink: true, hof: false, arms: [[0, { L: RUHE.L, R: [.1, .36, 'open', 0, 'front', undefined, .85] }], [a + .3, { L: RUHE.L, R: [.1, .3, 'open', 0, 'front', undefined, .9] }]], look: [[0, .3, .4], [a + .2, .5, -.3], [b, .6, .1]], emo: [[0, 'deadpan'], [a, 'surprised'], [b + .3, 'deadpan']] });
    const u = cl((k.t - a) / (b - a)); if (u < 1) H.mitLicht(k, 1, () => k.draw(c => { const A = d.handR, B = p.handR, x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u - 4 * 190 * u * (1 - u), s = 2; c.translate(x, y - (1 - u) * 20); c.rotate(u * 12.566 + .6); c.scale(s, s); P.draw(c, 'hook_flug', { hof: cl(1 - u * 5) }, k.t); }));
    if (k.t > b) H.zisch(k, b, { x: p.handR[0], y: p.handR[1], ppm: 300 }, { laut: .25 });
  }, { weg: [.4, .8, 'lin'] });
  // 26 Faust qualmt, Hand auf: Schluessel grau
  H.S(16, 'bad.l9', k => {
    const o = k.w('aufmacht'), u = 1 - T.EASE.io(cl((k.t - o) / .4)); k.sfx('hiss', .05, .4);
    H.mitLicht(k, 1, () => H.gross(k, 'hook_wolle', { x: 960, y: 690, s: 1.75, rot: 6, faust: 0 + u, loch: 0 }));
    if (u < .75) H.gross(k, 'e5_schluessel', { x: 960, y: 700, s: 4.2 * (1 - u * .3), rot: 70, glut: 0, reif: .7, alpha: cl((.75 - u) * 5) });
    const Q = cl(1 - (k.t - o - .3) / .8); if (Q > 0) k.draw((c, t) => { for (let i = 0; i < 7; i++) { const v = (t * .7 + i / 7) % 1; wolke(c, 960 + Math.sin(v * 5 + i) * 60 + (rnd(i) - .5) * 240, 520 - v * 420, 90 + v * 130, .6 * Q * Math.sin(v * Math.PI)); } });
  }, { weg: .5, scharf: [.4, 13], cam: [[0, 960, 540, 1], [2.6, 960, 570, 1.07, 'lin']] });
  const OFFEN = { L: RUHE.L, R: [.34, .16, 'palm', 0, 'front', undefined, .6] };
  // 27 Beide schauen: DU auf den Schluessel
  H.S([16, 'Aber'], 'bad.l8', k => {
    du(k, DP, -12, { noblink: true, look: [.4, .5], pitch: .3, arms: RUHE });
    KOFFER(k); papa(k, 'papa', [4.2, -1.75], 195, { noblink: true, look: [0, .7], pitch: .4, arms: OFFEN, hold: { R: { p: 'e5_schluessel', s: .95, x: -34, y: -14, rot: 70, under: false } } });
  }, { weg: [.7, 1, 'lin'], cam: [930, 420, 1.35], scharf: [4, 4] });
  // 28 Loch. Ein Finger guckt raus
  H.S([16, 'ein'], 'bad.l9', k => {
    const g = k.w('guckt'), f = k.kf([[g, 0], [g + .14, 1, 'back']]), kr = k.kf([[g + .32, 0], [g + .42, 1, 'io'], [g + .55, 0, 'io']]); k.sfx('plopp', g + .03, .3);
    H.mitLicht(k, 1, () => H.gross(k, 'hook_wolle', { x: 900, y: 730, s: 1.75, rot: [[0, -10], [.5, -4, 'out']], dreh: 1, loch: 1, finger: f, krumm: kr }));
  }, { weg: .5, scharf: [.4, 13], cam: [[0, 960, 540, 1], [2.2, 900, 510, 1.09, 'lin']] });
  // 29 Jetzt zieht's
  H.S(17, 'bad.l9', k => {
    k.sfx('wind', .1, .15); papa(k, 'papal', [4.25, -1.4, -.3], 222, { noblink: true, look: [1.2, .3], kopf: 24, arms: { L: RUHE.L, R: [.86, -.22, 'pointup', 0, 'front', undefined, .3] } });
  }, { weg: .5, scharf: [2.2, 5] });
  // 30 Ein Schritt zurueck. DU schaut auf die eigenen Haende
  H.S(18, 'bad.l8', k => {
    const s = k.w('Schritt'), e = k.we('zurück'); k.sfx('thud', s + .3, .15); KOFFER(k);
    du(k, DP, -8, { noblink: k.t > s, zahl: true, look: [[0, .3, 0], [e - .1, .3, 0], [e + .15, .1, .9]], pitch: [[0, 0], [e - .1, 0], [e + .2, .45]], arms: [[0, RUHE], [e - .15, { L: [.1, .3, 'open', 0, 'front', undefined, .6], R: [.2, .3, 'open', 0, 'front', undefined, .6] }]] });
    papa(k, 'papal', [[s - .1, 4.0, -1.85], [s + .45, 4.42, -1.6, 'io']], 200, { legs: [[0, 'stand'], [s - .1, 'walk'], [s + .45, 'stand']], look: [0, .1], noblink: k.t > s });
  }, { weg: [1, .7, 'lin'] });
};
