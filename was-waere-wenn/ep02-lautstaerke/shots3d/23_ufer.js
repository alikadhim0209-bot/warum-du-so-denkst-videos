// Kapitel 23 ufer: das ruhige Gespraech. DU auf der Parkbank (ein Schuh, ein Socken, Decke), Irmi gegenueber auf ihrem mitgebrachten Klappstuhl.
// Kamera immer auf der Seite -x: Irmi links, DU rechts. Fahrten: sets/fahrten/e2d_see_e23.py
const DU = 'du13', IRMI = 'irminass', QUAST = 'quastangel', PELIN = 'pelin', MAMA = 'mama';
module.exports = (S, H) => {
  const E = require('./_teil_e')(S, H), { P, rnd, shape, line, rr, ell, poly, smooth, shade } = H, R = require('../../engine/rig');
  const D = Math.PI / 180, U = (ab, f, g, o = {}) => S(ab, 'e2d_see_leer', { fahrt: 'e2d_see_' + f, ...o }, g);
  // ---------- Orte ----------
  const BANK = [-6.35, -5.17, .566], STUHL = [-6.25, -3.6, .445], QP = [-4.25, -4.95, .54], PP = [-4.75, -4.18, .48], MP = [3.4, -3.3, .393], MITTE = [-6.3, -4.4];
  // ---------- Requisiten ----------
  const reg = (n, f) => { if (!P.names().includes(n)) P.reg(n, f); };
  const DECKE = '#5fb0d8';
  // eine Decke fuer zwei auf der Bank; o.u 0..1 = schon herumgelegt (von links nach rechts)
  reg('ufer_decke2', (c, o) => { const u = o.u === undefined ? 1 : o.u; c.save(); c.beginPath(); c.rect(-460, -420, 920 * u, 460); c.clip();
    shape(c, smooth([[-395, -285], [-330, -345], [-150, -352], [-20, -312], [120, -326], [300, -322], [372, -262], [392, -90], [360, 10], [180, -14], [0, 14], [-190, -10], [-370, 14], [-402, -100]]), DECKE, { shW: 40 });
    for (const y of [-235, -125]) line(c, [[-392, y - 10], [-200, y + 14], [0, y - 6], [200, y + 12], [388, y - 4]], 14, shade(DECKE, .45)); for (const x of [-150, 60, 210]) line(c, [[x, -300], [x + 14, -160], [x - 4, 0]], 6, shade(DECKE, -.3)); c.restore(); });
  reg('ufer_fisch', (c, o, t) => { const w = Math.sin((t || 0) * 13) * .22; shape(c, poly([[34, 0], [66, -24 + w * 40], [60, w * 40], [66, 22 + w * 40]]), '#8fb6c9', { shW: 8, lw: 7 }); shape(c, ell(0, 0, 44, 21), '#a9cddd', { shW: 12, lw: 8 }); shape(c, ell(-26, -5, 7), '#ffffff', { lw: 4, sh: false }); shape(c, ell(-27, -5, 2.5), '#2a1468', { lw: 1, sh: false }); line(c, [[-10, -9], [-6, 0], [-10, 9]], 4); });
  reg('ufer_stoepsel', c => { shape(c, rr(-11, -17, 22, 34, 10), '#ffb13d', { lw: 6, shW: 7 }); });
  reg('ufer_stuhlzu', c => { for (const x of [-52, 52]) { line(c, [[x, -190], [x * .8, 190]], 17); line(c, [[x, -190], [x * .8, 190]], 8, '#9aa5b3'); } shape(c, rr(-60, -180, 120, 150, 10), '#d9527a', { shW: 16 }); shape(c, rr(-54, -10, 108, 120, 10), '#d9527a', { shW: 16 }); });
  // ---------- Nass, ein Schuh, ein Socken ----------
  // Nasse (dunklere) Fassung von dusocke bzw. DU mit vier Jahren (trocken, beide Schuhe).
  // Der Socken der Engine hat Schuhform mit Sohle und liest sich in der Nahaufnahme als weisser Schuh. Darum hier ein echter Socken in derselben Farbe:
  // rig2 fragt je Fuss zweimal nach shoes und zuletzt, schon im Koordinatensystem des Fusses, nach shoeC2; dort wird er darueber gezeichnet. merke = behind-Haken.
  const nassDu = (cast, klein) => { const id = DU + (klein ? '_vier' : '_nass'); if (cast[id]) return id; const b = cast[klein ? DU : 'dusocke']; if (klein) { cast[id] = { ...b, build: 'toddler', h: 1.02 }; return id; }
    const z = { n: 0, c: null, w: 0 }, f = b.socke || '#f4efe2', sp = { ...b, socke: undefined, hairC: shade(b.hairC, -.28), top: shade(b.top, -.2), pants: shade(b.pants, -.22) }, schuh = b.shoes || '#ffffff';
    const fuss = () => { const s = Math.sin(z.w * D), nah = s >= 0 ? -1 : 1, r = Math.abs(s) < .12 ? [-1, 1] : [-nah, nah]; return r[Math.max(0, Math.min(1, Math.ceil(z.n / 2) - 1))]; };
    Object.defineProperties(sp, { shoes: { enumerable: true, get() { z.n++; return fuss() > 0 ? f : schuh; } },
      shoeC2: { enumerable: true, get() { if (fuss() < 0 || !z.c) return b.shoeC2; const w = z.w * D, q = Math.abs(Math.sin(w) + .45 * Math.abs(Math.cos(w)) * (Math.cos(w) < 0 ? -1 : 1)), L = q < .45 ? .3 + .32 * q / .45 : .62 + .38 * Math.min(1, (q - .45) / .5), c = z.c;
        shape(c, smooth([[-31, -62], [24 * L + 4, -62], [34 * L, -30], [70 * L, -20], [92 * L, 0], [78 * L, 18], [-18, 18], [-38, 4]]), f, { shW: 16, lw: 9 }); shape(c, smooth([[66 * L, -20], [92 * L, -2], [80 * L, 17], [60 * L, 17]]), '#e8553c', { lw: 6, sh: false }); line(c, [[-28, -48], [26 * L, -48]], 8, '#e8553c'); return undefined; } } });
    sp.merke = (c, i) => { z.n = 0; z.c = c; z.w = i.dreh; }; cast[id] = sp; return id; };
  // Tropfen aus Haar und Kinn, Kopfkoordinaten (Radius 150)
  const tropfen = (k, m = 1) => c => { if (!m) return; for (let i = 0; i < 4; i++) { const T = 1.9 + rnd(i + 3) * 1.1, u = ((k.t + rnd(i + 20) * T) % T) / T, x = [-128, 118, -40, 74][i], y0 = [50, 30, 128, 118][i], g = Math.min(1, u / .45), f = Math.max(0, u - .45) / .55, y = y0 + f * f * 620, r = 11 * g; if (f > .75 || r < 1) continue; c.beginPath(); c.moveTo(x, y - r * 1.8); c.quadraticCurveTo(x + r * 1.1, y - r * .1, x + r * .8, y + r * .35); c.arc(x, y + r * .35, r * .8, 0, Math.PI); c.quadraticCurveTo(x - r * 1.1, y - r * .1, x, y - r * 1.8); c.fillStyle = '#c4ecff'; c.fill(); c.strokeStyle = '#4b7fb5'; c.lineWidth = 4; c.stroke(); } };
  // Decke um eine sitzende Figur, richtet sich nach Drehung und Bauform
  const decke = (c, i) => { const s = Math.sin(i.dreh * D), z = Math.cos(i.dreh * D), B = i.B, w = B.tw * (.74 * Math.abs(z) + .62 * Math.abs(s)), h = B.th, v = s * B.leg * .34; c.save(); c.translate(i.hip[0], i.hip[1]);
    shape(c, smooth([[-w * .8, -h * .9], [-w * .3, -h * 1.06], [w * .3, -h * 1.06], [w * .8, -h * .9], [w * 1.02 + Math.max(0, v), -h * .3], [w * 1.04 + Math.max(0, v * 1.5), 26], [v, 44], [-w * 1.04 + Math.min(0, v * 1.5), 26], [-w * 1.02 + Math.min(0, v), -h * .3]]), DECKE, { shW: 30 });
    for (const y of [-h * .62, -h * .2]) line(c, [[-w * .96 + Math.min(0, v * .7), y], [v * .4, y + 8], [w * .96 + Math.max(0, v * .7), y]], 11, shade(DECKE, .45)); if (z > -.2) line(c, [[s * w * .7, -h * .98], [s * w * .78 + v * .3 + 5, -h * .4], [v * .9, 38]], 7, shade(DECKE, -.35)); c.restore(); };
  // ---------- Figuren ----------
  const du = (k, o = {}) => { const { klein, ohneDecke, tropf, ...r } = o, id = nassDu(k.E.cast, klein), sp = k.E.cast[id];
    return k.actor(id, { welt: BANK, blick: 90, legs: 'sit', seat: E.sitzE(k, id, .49), dangle: !!klein, ruhig: true, emo: 'neutral', arms: 'lap', look: [0, 0], tiefe: -.14, schatten: .6, ...r, behind: sp.merke, nah: ohneDecke ? undefined : decke, overHead: tropfen(k, tropf === undefined ? 1 : tropf) }); };
  const stuhl = (k, teil) => (c, i) => { const q = R.unitsTall(i.B) / (k.E.cast[IRMI].h || i.B.h) / 400; c.save(); c.scale(q, q); P.draw(c, 'e_klappstuhl', { dreh: i.dreh, teil }, 0); c.restore(); };
  const irmi = (k, o = {}) => k.actor(IRMI, { welt: STUHL, blick: -90, legs: 'sit', seat: E.sitzE(k, IRMI, .45), ruhig: true, emo: 'neutral', arms: 'lap', look: [0, .15], behind: stuhl(k, 'hinten'), nah: stuhl(k, 'vorn'), ...o });
  const aufBank = { welt: [-5.55, -5.17, .566], blick: 90, behind: undefined, nah: undefined, tiefe: -.14 };
  const quast = (k, o = {}) => k.actor(QUAST, { welt: QP, zu: MITTE, ruhig: true, emo: 'neutral', arms: 'down', ...o });
  const pelin = (k, o = {}) => k.actor(PELIN, { welt: PP, zu: MITTE, ruhig: true, emo: 'neutral', arms: 'down', ...o });
  const mama = (k, o = {}) => k.actor(MAMA, { welt: MP, blick: 114, legs: 'sit', seat: E.sitzE(k, MAMA, .43), ruhig: true, emo: 'sleep', arms: 'lap', tiefe: -.1, ...o });
  // Angler sitzen wieder da; her = alle schauen her
  const leute = (k, her) => E.angler(k, her ? { weit: 40, arms: () => 'lap', blick: a => Math.atan2(MITTE[1] - a.y, MITTE[0] - a.x) / D, emo: (a, i) => ['neutral', 'calm', 'tired', 'neutral'][i % 4] } : { weit: 40, nur: a => a.x < -8.2 || a.x > -2.6 });
  const hinten = (k, o = {}) => { mama(k); quast(k, o.q); pelin(k, o.p); };
  const C = { du: { welt: [-6.18, -5.17, .566] }, irmi: { welt: [-6.42, -3.6, .445] } }; // Ueber-Schulter: etwas auseinander, damit kein Kopf den anderen schneidet
  const Q2 = [-4.25, -4.95, .54], P2 = [-4.55, -3.95, .47];

  // ===== Ankunft: eine Decke fuer zwei =====
  U(1, 'e23m', k => { k.mood('gemuetlich'); k.weg([0, .7, 'lin']); k.sfx('swish', .5, .5); k.sfx('drip', 1.7, .5);
    irmi(k, { ...aufBank, seat: E.sitzE(k, IRMI, .49), emo: 'calm', overHead: tropfen(k), look: [0, .1] });
    du(k, { ohneDecke: 1, emo: 'tired' });
    k.prop('ufer_decke2', { welt: [-5.95, -4.7, .66], u: [[.1, .2], [1.35, 1, 'io']], schatten: 0 });
    pelin(k, { welt: [-4.72, -4.75, .54], zu: [-5.9, -5.1], arms: 'reach2', emo: 'determined' }); });
  U([1, 'suchst'], 'e23n', k => { k.weg(.5); k.sfx('squeak', .5, .25); k.sfx('splat', 1.62, .4); k.sfx('drip', 2.2, .5);
    du(k, { emo: [[0, 'think'], [1.75, 'deadpan']], pitch: [[0, .4], [1.4, .5], [1.75, .2]], look: [[0, 0, .7], [1.5, 0, .7], [1.75, -.1, .6]], noblink: true, arms: [[0, { L: [-.1, .7, 'relax', 0, 'mid'], R: [.12, .86, 'fist', .05, 'front', undefined, .1] }], [1.4, { L: [-.1, .7, 'relax', 0, 'mid'], R: [.1, .3, 'grip', 0, 'front', undefined, .62] }]], hold: [[0, null], [1.45, { R: { p: 'ufer_fisch', s: 1.7, y: -30 } }]] }); });
  U(2, 'e23h', k => { k.weg(.8); k.schaerfe(4, 5); leute(k); pelin(k, { welt: [-4.75, -4.45, .5], zu: [-6.6, -4.75], emo: [[0, 'deadpan'], [.75, 'smile']], arms: { L: [.24, .95, 'relax'], R: [.1, .5, 'palm', 0, 'front', undefined, .5] } }); });
  // ===== Mama =====
  const raus = { L: [-.2, .8, 'relax', 0, 'front'], R: [.42, -.05, 'grip', 0, 'front', undefined, .35] }, stp = { R: { p: 'ufer_stoepsel', s: 1.9, y: -34 } };
  U(3, 'e23i', k => { k.weg([0, .5, 'lin']); k.schaerfe(4, 5); k.sfx('plopp', .98, .8);
    mama(k, { emo: [[0, 'sleep'], [1.1, 'tired']], arms: [[0, 'lap'], [.3, 'call'], [1.05, raus]], hold: [[0, null], [.92, stp]] }); });
  U(4, 'e23i', k => { k.weg(.75); k.schaerfe(4, 5); mama(k, { emo: 'tired', kopf: [[0, 0], [.4, -14]], arms: raus, hold: stp }); });
  U([4, 'was'], 'e23m', k => { k.weg(.85); k.sfx('drip', .35, .7); k.sfx('drip', .8, .5); // Antwort ohne Worte: drei Gesichter, zwei tropfen
    irmi(k, { ...aufBank, seat: E.sitzE(k, IRMI, .49), emo: 'deadpan', noblink: true, overHead: tropfen(k), look: [0, 0] });
    du(k, { ohneDecke: 1, emo: 'deadpan', noblink: true }); k.prop('ufer_decke2', { welt: [-5.95, -4.7, .66], schatten: 0 });
    pelin(k, { welt: [-4.72, -4.75, .54], blick: 100, emo: 'deadpan', noblink: true }); }, { off: .62 });
  U([5, 'steckt'], 'e23i', k => { k.weg(.75); k.schaerfe(4, 5); k.sfx('plopp', .5, .7);
    mama(k, { emo: [[0, 'tired'], [.75, 'sleep']], tilt: [[.8, 0], [1.4, 7]], arms: [[0, 'call'], [.85, 'lap']], hold: [[0, stp], [.45, null]] }); });
  // ===== gegenueber =====
  U(6, 'e23a', k => { k.mood('ruhig'); k.weg([0, .3, 'lin']); leute(k); hinten(k); du(k, { emo: 'tired', look: [0, .3] });
    irmi(k, { welt: [[0, [-6.25, -2.15, .3]], [1.1, [-6.25, -3.2, .41], 'lin']], legs: [[0, 'walk'], [1.1, 'stand']], seat: undefined, behind: undefined, arms: 'front', nah: undefined, overHead: tropfen(k), front: (c, i) => { c.save(); c.translate(i.aR.h[0] - 6, i.aR.h[1] + 30); c.rotate(.12); P.draw(c, 'ufer_stuhlzu', {}, 0); c.restore(); } }); });
  U([6, 'dir'], 'e23b', k => { k.weg([0, .4, 'lin']); k.sfx('creak', .75, .5); leute(k); hinten(k); du(k, { pitch: .1 });
    irmi(k, { legs: [[0, 'stand'], [.55, 'sit']], arms: [[0, 'down'], [.8, 'lap']], pitch: [[0, .2], [.9, .05]] }); });
  U([6, 'Natürlich'], 'e23e', k => { k.weg([0, .3, 'lin']); k.schaerfe(4.5, 5); leute(k); irmi(k, { emo: 'smug', noblink: true }); });
  // ===== Fragen =====
  U(7, 'e23f', k => { k.weg([0, .4, 'lin']); k.schaerfe(4, 4); du(k, { emo: 'sad', look: [0, .05] }); });
  U(8, 'e23e', k => { k.weg([.3, .7, 'lin']); k.schaerfe(4.5, 5); leute(k); irmi(k, { look: [[0, 0, .15], [1.0, .2, .5], [1.6, 0, .15]] }); });
  U([8, 'Gar'], 'e23b', k => { k.weg(.6); leute(k); hinten(k); du(k, { emo: 'sad' }); irmi(k); });
  U(9, 'e23d', k => { k.weg(.5); k.schaerfe(4.8, 4); irmi(k, { weich: 3.5 }); du(k, { emo: 'neutral', tilt: [[0, 0], [.4, 5]], arms: [[0, 'lap'], [.1, 'call']] }); });
  U(10, 'e23c', k => { k.weg([0, .6, 'lin']); leute(k); du(k, { ...C.du, weich: 3 }); irmi(k, { ...C.irmi, emo: 'deadpan', arms: [[0, 'lap'], [.25, { L: [.2, .1, 'palm', 0, 'front', undefined, .5], R: [-.2, .8, 'relax', 0, 'front'] }], [1.4, 'lap']] }); });
  U([10, 'Aber'], 'e23e', k => { k.weg([.7, 1, 'lin']); k.schaerfe(4.5, 5); leute(k); irmi(k, { emo: 'deadpan', noblink: true, tilt: [[.6, 0], [1.2, -4]] }); });
  U(11, 'e23h', k => { k.weg(.4); k.schaerfe(4, 5); leute(k); mama(k);
    quast(k, { welt: Q2, emo: 'confused', lean: [[0, 0], [.5, -5]], arms: { L: [.24, .95, 'relax'], R: [.05, .35, 'palm', 0, 'front', undefined, .5] } });
    pelin(k, { welt: P2 }); });
  U(12, 'e23h', k => { k.weg(1); k.schaerfe(4, 5); k.sfx('hiss', .02, .12); leute(k); mama(k);
    quast(k, { welt: Q2, emo: [[0, 'confused'], [.35, 'awkward']], noblink: true, look: [[0, 0, 0], [.4, -.6, .3]] });
    pelin(k, { welt: P2, zu: Q2.slice(0, 2), emo: 'annoyed', arms: { L: [.24, .95, 'relax'], R: [-.42, -.18, 'pointup', 0, 'front', undefined, .3] } }); });
  U(13, 'e23f', k => { k.weg([.3, .6, 'lin']); k.schaerfe(4, 4); du(k, { look: [0, .05] }); });
  U(14, 'e23c', k => { k.weg(.8); leute(k); du(k, { ...C.du, weich: 3 }); irmi(k, { ...C.irmi, look: [[0, 0, .15], [1.15, .5, .4]], kopf: [[1.1, 0], [1.6, 16]] }); });
  // ===== das Bekenntnis =====
  U(15, 'e23e', k => { k.mood('traurig'); k.weg([.4, .9, 'lin']); k.schaerfe(4.5, 5); leute(k); irmi(k, { look: [[0, .4, .5], [.9, 0, .15]] }); });
  U([15, 'Und'], 'e23k', k => { k.weg([0, .35, 'lin']); k.schaerfe(3, 5); irmi(k, { emo: [[0, 'neutral'], [1.05, 'angry'], [2.05, 'neutral']], noblink: true }); });
  U([15, 'Gesicht'], 'e23h', k => { k.weg(.9); k.schaerfe(4, 5); leute(k); quast(k, { welt: [-4.35, -4.6, .52], emo: [[0, 'neutral'], [.35, 'sad']], noblink: true, look: [[0, 0, 0], [.4, 0, .5]], pitch: [[.35, 0], [.8, .35]] }); }, { off: .55 });
  U(16, 'e23k', k => { k.weg([.35, .9, 'lin']); k.schaerfe(3, 5); irmi(k, { emo: 'sad', noblink: true, look: [[0, 0, .2], [1.35, 0, .2], [1.7, .6, 0]], kopf: [[1.3, 0], [2.0, 26]] }); });
  U([16, 'Gesichter'], 'e23h', k => { k.weg([.3, .7, 'lin']); leute(k, true); mama(k); // reihum die Gesichter
    quast(k, { welt: Q2, zu: [-6.9, -4.3], emo: 'smile', noblink: true }); pelin(k, { welt: P2, zu: [-6.9, -4.3], emo: 'smile', noblink: true }); }, { off: 1.05 });
  U(17, 'e23g', k => { k.mood('ruhig'); k.weg([0, .8, 'lin']); k.sfx('drip', .75, .9); k.sfx('drip', 1.9, .6); du(k, { welt: [-6.58, -4.95, .556], emo: 'sad', pitch: .6 }); });
  U([17, 'und'], 'e23d', k => { k.weg(.4); k.schaerfe(4.8, 4); irmi(k, { weich: 3.5 }); du(k, { emo: 'sad', pitch: 1, look: [0, 1], talk: [[.2, 0], [.35, .3], [.5, .05], [.65, .35], [.8, .05], [.95, .25], [1.1, 0]] }); });
  U(18, 'e23e', k => { k.weg([.7, 1, 'lin']); k.schaerfe(4.5, 5); leute(k); irmi(k, { emo: [[0, 'neutral'], [2.1, 'smile']], noblink: true, tilt: [[.2, 0], [.8, 5]], look: [[0, 0, .4], [2, 0, .2]] }); });
  U(19, 'e23l', k => { k.weg([0, .5, 'lin']); k.schaerfe(3, 4); du(k, { emo: [[0, 'sad'], [.75, 'sad']], pitch: [[.1, .95], [.85, 0]], look: [[0, 0, 1], [.5, 0, .1]], tropf: 0 }); });
  U(20, 'e23d', k => { k.weg([.5, 1, 'lin']); k.schaerfe(4.8, 4); irmi(k, { weich: 3.5 }); du(k, { emo: 'sad', look: [0, .05] }); });
  // DU macht es vor: Ruecken zu ihr
  U([20, 'Mit'], 'e23b', k => { k.weg(.5); leute(k); hinten(k); irmi(k); du(k, { blick: [[.05, 90], [.75, -48]], noblink: true }); });
  U(21, 'e23c', k => { k.weg(.6); leute(k); irmi(k, { ...C.irmi, emo: 'deadpan', noblink: true, look: [0, 0] }); du(k, { ...C.du, blick: -90, emo: [[0, 'neutral'], [2.0, 'awkward']], look: [[0, 0, 0], [1.7, 0, 0], [1.95, .7, 0]], noblink: true }); });
  U(22, 'e23l', k => { k.weg([.3, .8, 'lin']); k.schaerfe(3, 4); du(k, { emo: 'sad', look: [0, .1], tropf: 0 }); });
  U(23, 'e23e', k => { k.weg([.8, 1, 'lin']); k.schaerfe(4.5, 5); leute(k); irmi(k, { emo: [[0, 'neutral'], [1.75, 'smile']], tilt: [[1.6, 0], [2.1, -4]], noblink: true }); });
  // ===== Entschuldigung =====
  U([23, 'gebraucht'], 'e23f', k => { k.weg([.7, 1, 'lin']); k.schaerfe(4, 4); du(k, { emo: 'sad', look: [[0, 0, .6], [.45, 0, .05]], pitch: [[0, .4], [.5, 0]], noblink: true }); }, { off: .85 });
  U(25, 'e23d', k => { k.weg(.8); k.schaerfe(4.8, 4); irmi(k, { weich: 3.5 }); du(k, { emo: 'sad', arms: [[0, 'lap'], [.35, { L: [.12, .5, 'palm', 0, 'front', undefined, .5], R: [.12, .5, 'palm', 0, 'front', undefined, .5] }]], look: [0, .05] }); });
  U(26, 'e23b', k => { k.mood('ruhig'); k.weg([.4, 1, 'lin']); leute(k); hinten(k, { p: { emo: 'smile' } }); du(k, { emo: 'sad' }); irmi(k, { noblink: true }); });
  U([26, 'Dann'], 'e23k', k => { k.weg([.4, 1, 'lin']); k.schaerfe(3, 5); const w = k.w('Wort') - .1; irmi(k, { emo: [[0, 'neutral'], [w + 1.1, 'smile']], noblink: true, talk: E.lippen(w, 2, .5) }); });
  U([26, 'Wie'], 'e23l', k => { k.weg([.3, .6, 'lin']); k.schaerfe(3, 4); du(k, { emo: [[0, 'sad'], [.6, 'touched']], noblink: true, tropf: 0 }); });
  U([26, 'als'], 'e23n', k => { k.weg(.5); k.schaerfe(4, 4); k.trans('dissolve', .3); du(k, { klein: 1, tropf: 0, ohneDecke: 1, emo: [[0, 'curious'], [.8, 'happy']], noblink: true }); });
  U(27, 'e23f', k => { k.weg([.6, .9, 'lin']); k.schaerfe(4, 4); k.trans('dissolve', .25); du(k, { emo: 'tearsmile', noblink: true, tropf: 0, arms: [[0, 'lap'], [.55, { L: [-.1, .7, 'relax', 0, 'mid'], R: [.62, -.3, 'peace', 0, 'front', undefined, .3] }]] }); }, { off: -.4 });
  U([27, 'Nachtisch'], 'e23p', k => { k.weg([0, .5, 'lin']); leute(k); hinten(k, { q: { welt: [-3.0, -4.6, .5] }, p: { welt: [-3.7, -4.2, .47] } }); irmi(k, { emo: 'smile' }); du(k, { emo: 'smile' }); }, { off: 1.05 });
};
