// Kapitel 22 "nicht" (Teil D): am roten Kasten, Sa 6:00, TO b ohne Tint. Jule links (Pflaster 3), DU rechts (Pflaster erst ab Zeile 15, linker Zeigefinger = Arm R).
// DU steckt bis Zeile 7 mit dem Finger unter der Klappe und traegt Jules Tasche; in Zeile 15 haelt er sie ihr hin, danach traegt Jule sie wieder.
// profr = Jule von vorn, prof = DU von vorn, gegen = aus dem Garten, nah = Kasten in der Mitte.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 22), { Z } = H, { P, shape, line, rr, ell, poly, smooth, clamp } = T, D = Math.PI / 180, cast = require('../cast.js');
  // Standorte, Armlaenge, Klappenwinkel und zum() wie in 21_vierzig.js (Anschluss)
  const DW = [1.12, 4.36, .14], JW = [0, 4.32, .14], JS = [-.32, 4.26, .14], AB = 'relax', W0 = 14, LANG = { dims: { arm: [100, 94] } }; // JS = Jule nach dem Schritt vom Fleck
  const zum = (n, welt, blick, p, S1, hand) => { const { B, sp } = H.mass({ ...cast[n], ...LANG }), mu = sp.h / T.unitsTall(B), L = (B.arm[0] + B.arm[1]) * mu, d = S1 === 'L' ? -1 : 1, b = blick * D, f = [Math.cos(b), Math.sin(b)], l = [-Math.sin(b), Math.cos(b)], q = [p[0] - welt[0], p[1] - welt[1]], sh = .14 + (B.leg + B.th - B.aw * .62) * mu, lat = q[0] * l[0] + q[1] * l[1] - d * (B.tw * .5 - B.aw * .22) * mu; return [d * lat / L, (sh - p[2]) / L, hand, 0, 'front', undefined, (q[0] * f[0] + q[1] * f[1]) / L]; };
  const duZu = (p, hand, S1 = 'R') => zum('du14n', DW, 165, p, S1, hand), juZu = (w, p, hand, S1 = 'L') => zum('jule14z', w, 15, p, S1, hand);
  const FEST = duZu([.7, 4.53, 1.07], 'point'), JFEST = juZu(JW, [.43, 4.53, 1.07], 'drei'), HAENGT = [.16, .95, AB];
  const KLEMMT = { L: HAENGT, R: FEST };

  // ---------- Requisiten ----------
  // Kastendach nah, zwei Haende nebeneinander: Jule drei Pflaster, DU eins
  P.reg('nicht_dach', (c, o) => { const u = o.u === undefined ? 1 : o.u;
    shape(c, rr(-560, 60, 1120, 900, 20), '#d8432f', { lw: 14, shW: 110 }); shape(c, poly([[-700, 150], [700, 150], [560, -120], [-560, -120]]), '#a8301f', { lw: 14, shW: 50 });
    line(c, [[-650, 118], [650, 118]], 8, 'rgba(60,5,20,.4)');
    c.save(); c.translate(-20, -40 + 14 * (1 - u)); c.scale(-1.12, 1.12); P.draw(c, 'e7_hand', { art: 'flach', wer: 'jule', pflaster: 3, rot: -6 }); c.restore();
    c.save(); c.translate(lerp(150, 36, u), -40); c.scale(1.12, 1.12); P.draw(c, 'e7_hand', { art: 'flach', wer: 'du', pflaster: 1, rot: -6 }); c.restore(); });
  const lerp = (a, b, u) => a + (b - a) * u;
  // Offene Kastentuer genau vor der gemalten Tuer der Kulisse (30 x 16 cm, links angeschlagen, mit 40 und steckendem Schluessel); Ursprung = Ecke unten links
  P.reg('nicht_tuer', (c, o) => { const w = 120 * Math.cos((o.auf || 0) * 112 * D), v = w >= 0; shape(c, rr(0, -64, 120, 64, 3), '#2b1420', { lw: 5, sh: false }); if (o.zeitung) { shape(c, rr(12, -38, 98, 30, 3), '#d9cfba', { lw: 4, sh: false }); line(c, [[20, -22], [100, -22]], 3, 'rgba(70,60,110,.4)'); }
    const h = 7 * (1 - Math.abs(w) / 120); shape(c, poly([[0, -64], [w, -64 - h], [w, h], [0, 0]]), v ? TUER : TUERI, { lw: 5, shW: 7 }); if (v && w > 14) { c.save(); c.scale(w / 120, 1); H.tx(c, '40', 46, -31, 42, '#7a5e26', { strich: 3 }); c.restore(); } if (Math.abs(w) > 8) { c.save(); c.translate(w * .86, -30); c.scale(Math.max(.4, Math.abs(w) / 120), 1); shape(c, ell(0, 0, 6), '#c99a38', { lw: 4, sh: false }); if (o.schluessel) { line(c, [[0, 2], [0, 12]], 8); shape(c, ell(0, 19, 9, 10), '#e2ab3c', { lw: 4, sh: false }); } c.restore(); } });
  const TUER = '#7c2328', TUERI = '#5a1a22';
  P.reg('nicht_rueck', c => { shape(c, rr(-80, -190, 160, 190, 6), '#6a1a1e', { lw: 2, ink: '#5a141a', shW: 8 }); }); // Rueckwand des Kastens (nur gegen)
  // Jules Tasche offen, teil 'hinten' (Riemen, Innenseite, was herausschaut) | 'vorn' (Vorderwand, liegt ueber Jules Hand); Ursprung = Hand am Riemen; w = Wuehlen
  P.reg('nicht_tasche', (c, o) => { const w = o.w || 0; if (o.teil !== 'vorn') { for (const d of [-1, 1]) { line(c, [[0, 0], [d * 64, 78]], 15); line(c, [[0, 0], [d * 64, 78]], 7, '#8a4a22'); }
      shape(c, poly([[-70, 74], [70, 74], [80, 34], [-80, 34]]), '#e08a4c', { lw: 8, shW: 10 }); shape(c, ell(0, 80, 72, 17), '#5a2f1c', { lw: 7, sh: false });
      c.save(); c.translate(38, 78 - Math.abs(w) * 9); c.rotate(.18 + w * .12); shape(c, rr(-20, -40, 38, 70, 4), '#6fb6e0', { lw: 6, shW: 8 }); line(c, [[-14, -26], [12, -26]], 5, '#ffffff'); c.restore(); c.save(); c.translate(6, 78 + w * 6); c.rotate(-.12 - w * .1); shape(c, rr(-14, -30, 30, 60, 3), '#f4ead2', { lw: 6, shW: 6 }); c.restore(); return; }
    shape(c, smooth([[-73, 80], [-30, 94], [30, 94], [73, 80], [70, 150], [54, 170], [-54, 170], [-70, 150]]), '#c9713a', { lw: 8, shW: 20 }); shape(c, rr(-10, 104, 20, 24, 4), '#e2ab3c', { lw: 5, sh: false }); });

  // ---------- Bausteine ----------
  const klappe = (k, winkel = 0) => k.prop('e7_klappe', { welt: [.55, 4.58, 1.21], blick: -90, winkel, tiefe: winkel ? -.4 : 0, schatten: 0 });
  const rad = k => k.prop('e7_rad', { welt: [-1.45, 4.55, .14], blick: 0, schloesser: 2, staender: 1 }), fleck = (k, a = .88) => H.fleck(k, [.02, 4.24, .14], { richtung: 168, a });
  const rueckwand = k => k.prop('nicht_rueck', { welt: [.55, 4.87, .85], schatten: 0 });
  // look darf hier Stuetzen haben: [[t, [x, y]], ...] (die Engine kann das nur fuer Zahlen)
  const blickl = (k, l) => Array.isArray(l) && Array.isArray(l[0]) ? [0, 1].map(i => k.kf(l.map(q => [q[0], q[1][i]]))) : l;
  const jule = (k, { welt = JS, blick = 15, look = [.6, 0], ...o } = {}) => H.jule(k, welt, blick, { sp: LANG, noblink: true, ...o, look: blickl(k, look) });
  const du = (k, { fest, welt = DW, blick = 165, look = [-.7, 0], extra, ...o } = {}) => H.du(k, welt, blick, { n: 'du14n', sp: LANG, noblink: true, ...(fest ? { arms: KLEMMT } : {}), ...o, look: blickl(k, look), extra: { tasche: 1, ...extra } });
  // Zeitung in beiden Haenden vor der Brust; phi 0 = wir sehen die Rueckseite (sie liest vorn), 180 = umgedreht
  const LIEST = { L: [.0, .5, 'grip', 0, 'front', undefined, .7], R: [.0, .5, 'grip', 0, 'front', undefined, .7] };
  const zeitung = (phi, falt = 0) => ({ arms: LIEST, nah(c, i) { const { U } = H.mass('jule14z'), w = Math.cos(phi * Math.PI / 180), si = Math.sin(i.dreh * Math.PI / 180), br = Math.max(.62, Math.abs(Math.cos(i.dreh * Math.PI / 180))), x = i.neck[0] + si * 128, y = i.neck[1] + 40 + 100 * U, b = Math.max(.05, Math.abs(w)) * br;
    c.save(); c.translate(x, y - Math.sin(phi * Math.PI / 180) * 14); c.scale(U * b, U * (1 - .5 * falt)); P.draw(c, 'e7_zeitung', { seite: w >= 0 ? 'h' : 'v', ecke: 1 }); c.restore(); } });
  const nahbild = (at, fn, o = {}) => Z(at, 'TO.d_nah', k => { rad(k); klappe(k); k.schaerfe(.4, 9); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.04, 'lin']]); fn(k); }, { weg: .5, ...o });
  // bildfuellende Requisite mit langsamem Zoom ueber die ganze Einstellung (1 -> 1.04)
  const voll = (k, n, o = {}) => { const z = 1 + .04 * clamp(k.t / k.d), { x = 960, y = 540, s = 1, ...q } = o, w = v => Array.isArray(v) ? k.kf(v) : v; H.voll(k, n, { ...q, x: 960 + (w(x) - 960) * z, y: 540 + (w(y) - 540) * z, s: w(s) * z }); };

  // 1 Jule guckt DU an: Hoodie, Schlafanzughose, offene Schuhe
  Z(1, 'TO.d_profr', k => { fleck(k); rad(k); jule(k, { welt: JW, arms: [[0, { L: JFEST, R: HAENGT }], [.3, 'down']], look: [[0, [.6, 0]], [.5, [.6, .1]], [1.1, [.6, 1]], [1.8, [.6, .9]], [2.2, [.6, 0]]], pitch: [[.5, 0], [1.1, .4], [1.8, .4], [2.2, 0]] }); du(k, { fest: 1 }); klappe(k, W0); }, { weg: [0, .3, 'lin'], mood: 'gemuetlich' });
  // 2 DU
  Z(2, 'TO.d_prof', k => { fleck(k); rad(k); du(k, { fest: 1, look: [-.7, 0], pitch: [[.1, 0], [.4, .18], [.8, 0]] }); klappe(k, W0); jule(k, { welt: JW, tiefe: -.7 }); }, { weg: [.2, .4, 'lin'], cam: [1060, 520, 1.12] });
  // 3 Jule auf dem hellen Fleck, tritt zur Seite, er ist weg
  Z(3, 'TO.d_profr', k => { fleck(k, .88 * (1 - clamp((k.t - .5) / .3))); rad(k);
    jule(k, { welt: [[0, ...JW], [.35, ...JW], [.8, ...JS]], look: [[0, [.3, 1]], [1.1, [.1, 1]]], pitch: .55, legs: [[0, 'stand'], [.35, 'walk'], [.8, 'stand']], freq: 1.6 }); du(k, { fest: 1 }); klappe(k, W0); }, { weg: .5 });
  // 4 DU
  Z(4, 'TO.d_prof', k => { rad(k); jule(k); du(k, { fest: 1, look: [[0, [-.7, 0]], [.3, [-.7, .5]], [.7, [-.7, .1]]] }); klappe(k, W0); }, { weg: [.6, .8, 'lin'], cam: [1090, 500, 1.2] });
  // 5 Jule zieht die Stirn kraus
  Z(5, 'TO.d_profr', k => { rad(k); jule(k, { emo: [[0, 'neutral'], [.25, 'annoyed']], look: [.6, 0], tilt: [[.2, 0], [.6, 4]] }); du(k, { fest: 1 }); klappe(k, W0); }, { weg: [.7, 1, 'lin'], cam: [800, 500, 1.18] });
  // 6 DU nah, guckt sie an. Halten
  Z(6, 'TO.d_gegen', k => { rueckwand(k); jule(k); du(k, { fest: 1, emo: 'neutral', look: [.7, 0], pitch: [[.55, 0], [.95, .12]] }); }, { weg: 1, cam: [935, 490, 1.1], mood: 'pause' });
  // 7 Schluessel ins Schloss, die Tuer geht auf, die Klappe hebt sich, der Finger kommt frei; die Schluesselhand ist da schon weg
  Z(7, 'TO.d_nah', k => { const a = .5, f = .72; k.sfx('click', .26, .35); k.sfx('creak', a, .3); rad(k);
    const auf = k.kf([[0, 0], [a, 0], [a + .5, 1, 'io']]); if (k.t > .3) k.prop('nicht_tuer', { welt: [.4, 4.56, .865], auf, schluessel: 1, zeitung: 1, schatten: 0 });
    jule(k, { look: [.5, .5] }); const L0 = duZu([.68, 4.5, .93], 'grip', 'L');
    du(k, { look: [[0, [-.5, .6]], [f + .25, [-.5, .6]], [f + .5, [-.4, .3]]], arms: [[0, { L: L0, R: FEST }], [.36, { L: HAENGT, R: FEST }], [f, { L: HAENGT, R: duZu([.88, 3.96, .88], 'point') }]], hold: k.t < .32 ? { L: H.halt('du14n', 'e7_schluessel', { x: -4, y: 24, rot: 180, s: 1.1 }) } : null });
    klappe(k, k.kf([[0, W0], [a, W0], [f, 62, 'io'], [k.d, 62]])); }, { weg: .5 });
  // 7b DU haelt ihr die Zeitung hin
  Z([7, 'hältst'], 'TO.d_prof', k => { k.sfx('paper', .2, .35); rad(k); klappe(k, k.kf([[0, 62], [.35, 0]])); const auf = k.kf([[.1, 1], [.62, 0]]); if (auf > .01) k.prop('nicht_tuer', { welt: [.4, 4.56, .865], auf, schluessel: 1, schatten: 0 });
    du(k, { look: [-.7, .1], arms: [[0, { L: HAENGT, R: [.05, .62, 'grip', 0, 'front', undefined, .4] }], [.25, { L: HAENGT, R: duZu([.56, 4.15, .78], 'grip') }]], hold: { R: H.halt('du14n', 'e7_zeitung', { gefaltet: 1, ecke: 1, s: .95, x: 0, y: 40 }) } });
    jule(k, { welt: [-.12, 4.24, .14], look: [.6, .5], arms: [[0, 'down'], [.65, { L: juZu([-.12, 4.24, .14], [.38, 4.13, .7], 'open'), R: HAENGT }]] }); }, { weg: [0, .3, 'lin'] });
  // 7c unten rechts das Eselsohr
  nahbild([7, 'Unten'], k => { voll(k, 'e7_zeitung', { fein: 1, seite: 'v', ecke: 1, x: 900, y: [[0, 330], [.75, 130]], s: [[0, 5.4], [.75, 6.6]], rot: -4 }); voll(k, 'e7_hand', { art: 'halt', wer: 'du', x: 612, y: [[0, 760], [.75, 660]], s: 1, rot: 78 }); });
  // 8 Jule: Ecke, DU, dann dreht sie um
  Z(8, 'TO.d_profr', k => { k.sfx('paper', .78, .4); rad(k); klappe(k); const phi = k.kf([[0, 0], [.75, 0], [1.2, 180]]); jule(k, { ...zeitung(phi), look: [[0, [.2, 1]], [.3, [.2, 1]], [.42, [.7, -.05]], [.72, [.7, -.05]], [.85, [.2, .9]]], pitch: [[.28, .35], [.45, 0], [.72, 0], [.9, .35]] }); du(k); }, { weg: [0, .3, 'lin'], cam: [800, 520, 1.18] });
  // 9 Berichtigung wirklich -> nicht, DUs Druckbuchstaben, Welle rueckwaerts
  nahbild(9, k => { H.berichtigung(k, 'wirklich', 'nicht', { t0: k.w('wirklich') - .14, hand: 'DU', welle: true, ecke: 1, schwenk: [[0, 420], [.75, 0]], s: [[0, 1], [k.d, 1.04, 'lin']] }); });
  // 9b DU wartet
  Z([9, 'nicht', 2], 'TO.d_gegen', k => { rueckwand(k); jule(k, { ...zeitung(180), look: [-.2, 1], pitch: .3 }); du(k, { look: [.7, .1], arms: { L: HAENGT, R: [.1, .8, AB, 0, 'front', undefined, .3] } }); }, { weg: [.3, .55, 'lin'], cam: [900, 490, 1.12], off: .32 });
  // 10 Lehrerinnenblick; dann steckt sie die Zeitung in ihre Tasche, die DU traegt (ab hier voll)
  const J10 = [.06, 4.2, .14], J10B = [.2, 4.2, .14];
  Z(10, 'TO.d_profr', k => { rad(k); klappe(k); const t = 1.38, zu = k.p01(t, t + .14), offen = k.t < t + .14, rein = k.t > 2.1, UJ = H.mass('jule14z').U, sx = k.kf([[0, 12], [t + .2, 12], [1.84, 12 + 88 * UJ, 'io'], [2.0, 12 + 122 * UJ, 'io']]), sy = k.kf([[0, 14], [1.84, 14], [2.08, 14 + 78 * UJ, 'in']]); k.sfx('paper', t, .2); k.sfx('paper', 1.9, .22);
    const vor = { L: juZu(J10B, [.72, 4.14, .72], 'grip'), R: HAENGT }, drin = { L: juZu(J10B, [.86, 4.14, .56], 'grip'), R: HAENGT };
    jule(k, { welt: [[0, ...J10], [t + .08, ...J10], [t + .42, ...J10B]], legs: [[0, 'stand'], [t + .08, 'walk'], [t + .42, 'stand']], freq: 1.5, ...(offen ? zeitung(180, zu) : { hold: rein ? null : { L: H.halt('jule14z', 'e7_zeitung', { gefaltet: 1, ecke: 1, s: .8, y: sy, x: sx }) } }),
      arms: [[0, LIEST], [t + .14, vor], [t + .5, drin]], lean: [[t + .3, 0], [t + .65, 5]], emo: 'deadpan', look: [[0, [.2, .9]], [.3, [.7, 0]], [t, [.7, 0]], [t + .25, [.6, .8]]], pitch: [[.1, .3], [.4, .1]], tilt: [[.4, 0], [.9, -3]] });
    du(k, { tiefe: -.3, extra: { voll: rein ? 1 : 0 } }); }, { weg: [.6, .9, 'lin'], cam: [800, 500, 1.2] });
  // 11, 12 Zaehlhand mit drei Pflastern
  nahbild(11, k => { voll(k, 'e7_zaehlhand', { wer: 'jule', pflaster: 3, y: [[0, 1250], [.4, 570]], s: .92, n: [[0, 8], [1.15, 8], [1.6, 0]], daumen: 0 }); });
  const WORTE = ['Jule', 'kann', 'mir', 'ab', 'heute'];
  nahbild(12, k => { const n = [[0, 0]]; WORTE.forEach((w, i) => { const t = Math.max(.02, k.w(w)); k.sfx('click', t, .3); n.push([t, i], [t + .13, i + 1]); }); voll(k, 'e7_zaehlhand', { wer: 'jule', pflaster: 3, y: 600, s: 1.06, n, daumen: 0 }); });
  // 12b der sechste Finger bleibt auf halbem Weg stehen; Zaehlhaende ganz, Aermel kommen von unten vor Jule ins Bild
  const VORN = { L: [-.1, .99, 'fist', 0, 'back', undefined, -.02], R: [-.1, .99, 'fist', 0, 'back', undefined, -.02] }; // echte Arme hinter dem Rumpf, sonst waeren es vier Haende
  const NAH = [.57, 3.38, .14]; // Jule nah an der Kamera (nur 12b und 13)
  const haende = (k, n, o = {}) => voll(k, 'e7_zaehlhand', { wer: 'jule', pflaster: 3, daumen: 0, s: .42, x: 830, y: 850, n, ...o });
  Z(12, 'TO.d_profr', k => { rad(k); klappe(k); jule(k, { welt: NAH, arms: VORN, look: [[0, [.3, 1]], [.25, [.3, 1]], [.45, [.7, 0]]], pitch: [[.2, .35], [.5, 0]] }); du(k, { extra: { voll: 1 } }); haende(k, [[0, 5], [.05, 5], [.2, 5.62]]); }, { off: 2.1, weg: 1, cam: [820, 540, 1.1] });
  // 13 leise, die letzten drei Finger
  Z(13, 'TO.d_profr', k => { rad(k); klappe(k); const n = [[0, 5.62]]; ['nicht', 'gestohlen', 'bleiben'].forEach((q, i) => { const t = Math.max(.04, k.w(q)); k.sfx('click', t, .14); n.push([t, i ? 5 + i : 5.62], [t + .15, 6 + i]); }); jule(k, { welt: NAH, arms: VORN, look: [.7, .05], tilt: [[.2, 0], [1, 3]] }); du(k, { extra: { voll: 1 } }); haende(k, n, { x: 840, y: 868, s: .45 }); }, { weg: 1, cam: [830, 530, 1.18] });
  const ACHT = { L: [.4, .3, 'open', 0, 'front', undefined, .5], R: [.4, .3, 'open', 0, 'front', undefined, .5] };
  // 13b DU nah. Halten
  Z(13, 'TO.d_gegen', k => { rueckwand(k); jule(k, { arms: ACHT }); du(k, { extra: { voll: 1 }, look: [[0, [.7, 0]], [.2, [.7, 0]], [.4, [.7, .35]]], pitch: [[.2, 0], [.5, .15]] }); }, { off: 1.6, weg: 1, cam: [935, 490, 1.1] });
  // 14 acht Finger, Daumen eingeklappt
  nahbild(14, k => { voll(k, 'e7_zaehlhand', { wer: 'jule', pflaster: 3, y: [[0, 590], [.3, 570]], s: 1.02, n: 8, daumen: 0 }); });
  // 15 Jule wuehlt in ihrer offenen Tasche, DU haelt sie ihr hin
  const J15 = [.12, 4.2, .14], J15A = [.0, 4.2, .14], D15 = [1.2, 4.28, .14], TA = [.62, 4.12, .74];
  Z(15, 'TO.d_prof', k => { rad(k); klappe(k); const w = Math.sin(k.t * 12), q = { welt: TA, schatten: 0, w, rot: w * 1.5, s: .95 };
    k.prop('nicht_tasche', { ...q, teil: 'hinten' }); jule(k, { welt: J15A, look: [.5, 1], pitch: .4, lean: 10, crouch: .14, arms: { L: juZu(J15A, [.55 + .035 * w, 4.12, .47 + .03 * Math.cos(k.t * 9)], 'fist'), R: HAENGT } });
    k.prop('nicht_tasche', { ...q, teil: 'vorn', tiefe: -.9 }); du(k, { welt: D15, extra: { tasche: 0 }, look: [-.7, .3], arms: { L: HAENGT, R: zum('du14n', D15, 165, TA, 'R', 'grip') } }); }, { weg: [.4, .7, 'lin'], mood: 'gemuetlich' });
  // 15b das Pflaster kommt auf DUs Finger; im Augenblick des Wechsels liegt Jules Hand darueber
  Z([15, 'Tasche'], 'TO.d_nah', k => { const t = k.w('dich') - .2, PF = [.66, 4.08, .84]; k.sfx('plopp', t, .2); rad(k); klappe(k); du(k, { extra: { tasche: 0, pflaster: k.t > t ? 1 : 0 }, look: [[0, [-.4, .7]], [t + .3, [-.4, .7]], [t + .45, [-.8, 0]]], arms: { L: HAENGT, R: duZu(PF, 'point') } });
    jule(k, { welt: J15, tiefe: -.3, extra: { tasche: 1 }, look: [.5, .8], pitch: .25, arms: [[0, { L: [.05, .55, 'grip', 0, 'front', undefined, .5], R: HAENGT }], [Math.max(.1, t - .5), { L: juZu(J15, [.53, 4.06, .85], 'grip'), R: HAENGT }], [t + .14, { L: [.05, .55, 'relax', 0, 'front', undefined, .5], R: HAENGT }]] }); }, { weg: .5 });
  // 16 Jule sachlich, dann beide Haende auf dem Kastendach
  Z(16, 'TO.d_profr', k => { rad(k); klappe(k); jule(k, { extra: { tasche: 1 }, look: [.7, 0], tilt: [[.3, 0], [.7, 2]] }); du(k, { extra: { tasche: 0, pflaster: 1 }, arms: { L: HAENGT, R: [.05, .4, 'point', 0, 'front', undefined, .6] } }); }, { weg: [0, .25, 'lin'], cam: [820, 510, 1.15] });
  nahbild(16, k => { voll(k, 'nicht_dach', { y: 395, u: [[0, 0], [.3, 1]] }); }, { off: .85 });
};
