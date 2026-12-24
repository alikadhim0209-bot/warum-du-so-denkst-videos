// Kapitel 2 "schuhe": Sonntagabend, Lindenstrasse. Papa zaehlt Schuhe, Klack, die Schnur, "Weckst du mich, wenn Papa faehrt?"
// Matti: barfuss bis Klack (rote Stiefel stehen im Regal), ab Zeile 6 hat er sie an und sie fehlen im Regal.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A } = H, { P, shape, line, rr, poly, smooth, tube, INK, hand, col } = T, C = H.C;

  // ---------- eigene Requisiten ----------
  P.reg('e6a_schuhe_papa', c => { // Papas braune Halbstiefel, Seitenansicht, Ursprung Boden Mitte
    for (const [x, y] of [[28, -8], [-28, 0]]) { c.save(); c.translate(x, y);
      shape(c, q => { q.moveTo(-44, -8); q.lineTo(-46, -74); q.lineTo(6, -74); q.quadraticCurveTo(10, -44, 44, -38); q.quadraticCurveTo(68, -32, 68, -8); q.closePath(); }, '#8a5a34', { lw: 8, shW: 14 });
      shape(c, rr(-50, -14, 122, 16, 6), '#3a2a20', { lw: 6, sh: false }); shape(c, rr(-50, -84, 60, 16, 8), '#e0b98a', { lw: 6, sh: false });
      for (const [a, b] of [[4, -58], [14, -46]]) line(c, [[a - 12, b - 2], [a + 6, b + 4]], 6, '#ffe28a'); c.restore(); } });
  P.reg('e6a_schuhe_arm', c => { // Papas Arm mit Zeigefinger von oben ins Bild, Ursprung = Fingerspitze, zeigt nach unten
    tube(c, [150, -900], [90, -420], [4, -120], 78, '#a8442f', { lw: 9 }); c.save(); c.translate(4, -112); c.rotate(.25); shape(c, rr(-46, -26, 92, 40, 12), '#c25a42', { lw: 8, sh: false }); c.restore();
    hand(c, 'point', 0, -72, Math.PI / 2, 1, 1.15, C.papa.skin); });
  P.reg('e6a_schuhe_daumen', c => { // Papas Faust mit Daumen, poliert
    tube(c, [330, 420], [190, 250], [70, 96], 92, '#a8442f', { lw: 10 }); hand(c, 'fist', 40, 54, -2.2, 1, 1.7, C.papa.skin);
    c.save(); c.translate(-2, 6); c.rotate(-.5); shape(c, rr(-19, -40, 38, 84, 19), C.papa.skin, { lw: 9, sh: false }); shape(c, rr(-11, -33, 22, 26, 10), '#ffe9dc', { lw: 5, sh: false }); c.restore(); });
  P.reg('e6a_schuhe_taube', (c, o) => { // kleine Taube, Seitenansicht nach rechts, pickt: 0..1
    for (const x of [-6, 10]) line(c, [[x, -26], [x + 2, 0], [x + 12, 0]], 5, '#ff8a5a'); shape(c, smooth([[-78, -44], [-30, -70], [18, -72], [36, -44], [10, -22], [-30, -26]]), '#9aa7cf', { lw: 7, shW: 12 }); shape(c, smooth([[-52, -52], [-14, -62], [8, -48], [-16, -34]]), '#7b88b4', { lw: 5, sh: false });
    c.save(); c.translate(24, -62); c.rotate((o.pickt || 0) * 1.5); shape(c, smooth([[-14, 10], [-8, -34], [14, -40], [24, -22], [12, 14]]), '#7fb8a8', { lw: 7, sh: false }); shape(c, poly([[22, -28], [42, -20], [22, -16]]), '#ffb04a', { lw: 4, sh: false }); c.beginPath(); c.arc(11, -26, 4, 0, 7); c.fillStyle = col(INK); c.fill(); c.restore(); });

  P.reg('e6a_schuhe_kreisel', (c, o) => { // Karte, an deren Ende der kleine Laster Runde um Runde faehrt. rund: 0..3
    P.draw(c, 'e6_karte', { orte: 0, route: .667 + .333 * o.rund / 3, auto: 0 }, 0); const a = o.rund * 6.2832, mx = 134, my = -20; shape(c, q => { q.ellipse(mx, my, 12, 8, 0, 0, 7); }, '#5db04a', { lw: 3, sh: false });
    let w = Math.atan2(-Math.cos(a) * 17, Math.sin(a) * 22); const li = Math.sin(a) < 0; c.save(); c.translate(mx - Math.cos(a) * 22, my - Math.sin(a) * 17); if (li) { c.scale(-1, 1); w = Math.PI - w; } c.rotate(w); c.scale(.2, .2); c.translate(0, 22); P.draw(c, 'e6_holzlaster', {}, 0); c.restore(); });

  // ---------- wiederkehrend ----------
  const mix = (a, b, u) => a + (b - a) * u, weich = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const RX = [-2.27, -2.0, -1.72, -1.44, -1.17], SCH = ['e6a_schuhe_papa', 'e6_schuhe_mama', 'e6_turnschuhe', 'e6_stiefel', 'e6_schuhe_jule'], GR = [.5, .54, .5, .5, .5];
  const regal = (k, o = {}) => { SCH.forEach((n, i) => { if ((i === 4 && !o.jule) || (i === 3 && o.stiefel === 0)) return; k.prop(n, { welt: [RX[i], .92, .13], s: GR[i], breit: .1, dick: .05 }); });
    if (o.kabel !== 0) k.prop('e6_ladekabel', { welt: 'steckdose', s: .5, schatten: 0, ende: [150, 60] });
    if (o.schloss) k.prop('e6_schloss', { welt: 'schloss', s: .42, schatten: 0, zu: o.stiefel === 0 ? 1 : 0 }); };
  const RUHE = { noblink: true };
  // Matti sitzt auf der dritten Stufe (Huefte .54), Fuesse auf der ersten (.18), an der Wandseite: so steht der Pfosten nie vor ihm. vorn: 1 fuer die eigenen Fahrten e6aauf und e6anah
  const matti = (k, o = {}, wer = 'matti') => { const { blick = o.vorn ? 142 : 200, vorn, ...q } = o; return H.sitzt(k, wer, [-.48, o.vorn ? .66 : .86], blick, { z: .36, boden: .18, ...q }); };
  // SCHNUR: Faust neben dem Haar, zieht senkrecht. Handziel in Figureneinheiten ab Schulter [im Bild nach rechts, hoch], fuer 45 Grad nach links gedreht. Mattis Arm (108) reicht nur bis zur Nase: Der hebende Arm wird deshalb laenger (LEN) gezeichnet, der echte liegt hinter dem Ruecken, die andere Hand ruht normal auf dem Knie.
  const OBEN = [150, -262], UNTEN = [154, -158], SCHOSS = [-22, 86], LEN0 = 108, LEN1 = 300;
  const schnur = (hoch, zug) => { const h = weich(hoch), x = mix(SCHOSS[0], mix(OBEN[0], UNTEN[0], zug), h) + Math.sin(h * Math.PI) * 60, y = mix(SCHOSS[1], mix(OBEN[1], UNTEN[1], zug), h), L = mix(LEN0, LEN1, h);
    const aussen = T.ik([0, 0], [x, y], L * .52, L * .48, 1), eb = [aussen, T.ik([0, 0], [x, y], L * .52, L * .48, -1)].map(q => q.k || q[0] || q).sort((a, b) => b[0] - a[0])[0];
    return { arms: { L: [-.12, .78, 'relax', 0, 'front', undefined, .5], R: [-.6, .78, 'fist', 0, 'back', undefined, -.12] },
      front: (c, i) => { const a = i.aR.s, e = [a[0] + eb[0], a[1] + eb[1]], f = [a[0] + x, a[1] + y], w = Math.atan2(f[1] - e[1], f[0] - e[0]); tube(c, a, e, f, 48, C.matti.top); c.save(); c.translate(...f); c.rotate(w); shape(c, rr(-6, -26, 18, 52, 7), T.shade(C.matti.top, -.12), { lw: 7, shW: 8 }); c.restore(); hand(c, 'fist', f[0] + Math.cos(w) * 16, f[1] + Math.sin(w) * 16, w, -1, .92, C.matti.skin); } }; };

  const papaT = (k, o = {}) => A(k, 'papa', [-2.45, .6], -60, o);

  // 1 Regelbild
  Z(1, 'linde_t_tot', k => { k.prop('e6a_schuhe_taube', { welt: [[0, [-1.6, -3.95, .14]], [1.4, [-1.6, -3.95, .14]], [2.7, [-.7, -3.95, .14], 'lin'], [9, [-.7, -3.95, .14]]], s: 2, breit: .2, pickt: [[0, 0], [.3, 0], [.45, 1], [.6, 0], [.8, 1], [.95, 0], [2.8, 0], [2.95, 1], [3.1, 0]] }); k.sfx('chirp', .7, .4); }, { mood: 'gemuetlich' });
  // 2 Klingelschild: Daumen poliert, am Ende steht der Name frei
  Z([1, 'Auf'], 'linde_t_klingel', k => { const weg = k.kf([[0, 0], [k.d - .85, 0], [k.d - .5, 1, 'in']]); k.prop('e6a_schuhe_daumen', { welt: [.9, -.03, 1.4], dx: Math.sin(k.t * 9) * 60 + 20 + weg * 900, dy: Math.cos(k.t * 9) * 14 + weg * 500, s: .48, schatten: 0 }); k.sfx('squeak', .3, .3); k.sfx('squeak', 1.0, .3); });
  // 3 Papa klopft dem Laster auf die Haube
  Z(2, 'linde_t_tot', k => { const kl = k.kf([[0, 0], [.4, 0], [.52, 1], [.7, 0], [.86, 1], [1.05, 0]]); A(k, 'papa', [-2.62, -6.1], 165, { emo: 'proud', arms: { L: [.2, .9, 'relax'], R: [.9, -.62 + kl * .34, 'open', 0, 'front'] } }); k.sfx('metal', .52, .3); k.sfx('metal', .86, .3); }, { cam: [700, 640, 1.2] });
  // 4, 5 Karte
  Z([2, 'findet'], 'flur_a_tot', k => { H.gross(k, 'e6_karte', { s: 2.85, grund: '#e9a94f', orte: 0, route: [[0, 0], [.12, .02], [1.22, .667, 'lin'], [9, .667]] }); k.sfx('zip', .1, .5); });
  Z([2, 'Nur'], 'flur_a_tot', k => { H.gross(k, 'e6a_schuhe_kreisel', { s: 6, x: 210, y: 660, grund: '#e9a94f', rund: [[0, 0], [1.52, 2.6, 'lin']] }); k.sfx('slide_down', .1, .3); });
  // 6 Reisetasche: Zahnbuerste taucht hinter der Taschenkante ein
  Z(3, 'flur_a_tuer', k => { regal(k, { jule: 1, kabel: 0, schloss: 1 }); const a = q => ({ L: [.2, .9, 'relax'], R: [...q, 'grip', 0, 'front', undefined, .35] });
    A(k, 'papa', [-2.72, .6], -8, { arms: [[0, a([.72, .3])], [.7, a([.98, .2])], [1.5, a([.98, .2])], [2.1, a([.86, .66])], [3.4, a([.86, .66])]], hold: k.t < 2.42 ? { R: { p: 'e6_zahnbuerste', s: .8, rot: 0 } } : {}, kopf: 8, look: [.7, .8] });
    k.prop('e6_reisetasche', { welt: [-2.2, .95, .475], s: .85, breit: .25, tiefe: -.7 }); k.sfx('zip', 2.3, .4); });
  // 7 Matti hoert zu
  Z([3, 'quer'], 'flur_a_treppe', k => { regal(k, { jule: 1 }); matti(k, { look: [-.5, .1], arms: { L: [.05, .45, 'grip', 0, 'front', undefined, .6], R: [.1, .5, 'relax', 0, 'front', undefined, .6] }, hold: { L: { p: 'e6_holzlaster', s: .9 } } }, 'mattib'); });
  // 8 Kontrolleur
  Z(4, 'flur_a_tot', k => { regal(k, { jule: 1, schloss: 1 }); A(k, 'papa', [-1.75, .05], [[0, -20], [1.5, -20], [2.3, 70]], { arms: 'behind', emo: 'deadpan' }); const u = k.w('zehn'); k.text('22:00', { at: [300, 200], size: 165, t0: u, t1: u + 1.5, color: '#ffe28a', style: 'pop' }); k.sfx('tick', u, .5); });
  // 9, 10 Zaehlen
  const tipp = L => { const X = [], Y = [[0, .2]]; for (const [t, i] of L) { if (X.length) X.push([t - .34, X[X.length - 1][1]]); X.push([Math.max(0, t - .1), RX[i]]); Y.push([Math.max(.01, t - .16), .2], [t, .07], [t + .12, .07], [t + .26, .2]); } return { X, Y }; };
  const finger = (k, X, Y) => k.prop('e6a_schuhe_arm', { welt: [k.kf(X), .72, .13], hoch: k.kf(Y), s: .55, schatten: 0, gross: 6 });
  Z([4, 'zählt'], 'flur_a_schuhe', k => { regal(k, { jule: 1 }); const L = [[.45, 0], [1.2, 1], [1.95, 2], [2.7, 3]], q = tipp(L); finger(k, q.X, q.Y); L.forEach(([t]) => k.sfx('tock', t, .4)); });
  Z([4, 'Fünf'], 'flur_a_schuhe', k => { regal(k, { jule: 1 }); finger(k, [[0, RX[3]], [.1, RX[3]], [.45, RX[4]], [9, RX[4]]], [[0, .2], [.4, .2], [.55, .07], [1.0, .07], [1.12, .12], [1.24, .07], [1.36, .12], [1.48, .07], [9, .07]]); k.sfx('tock', .55, .5); }, { cam: [[0, 1080, 590, 1.14], [2.1, 1100, 594, 1.2, 'lin']] });
  // 11 Jule: die Schuhe gleiten von Hand zu Hand
  Z([4, 'Jule'], 'flur_a_tuer', k => { regal(k, { schloss: 1 }); const L = q => ({ L: q, R: [.2, .9, 'relax'] }), R = q => ({ R: q, L: [.2, .9, 'relax'] });
    const p = A(k, 'papa', [-1.95, .45], 180, { emo: 'deadpan', arms: [[0, L([.15, .34, 'grip', 0, 'front', undefined, .74])], [.65, L([.15, .34, 'grip', 0, 'front', undefined, .74])], [1.05, 'down']] });
    const j = A(k, 'juleo', [[0, [-2.85, .45]], [.8, [-2.85, .45]], [1.6, [-3.3, 0], 'lin']], [[0, 5], [.75, 5], [1.15, -125]], { ...RUHE, legs: [[0, 'stand'], [.8, 'walk']], arms: R([.15, .24, 'grip', 0, 'front', undefined, .78]) });
    const u = weich((k.t - .4) / .22), a = p.handL, b = j.handR; k.prop('e6_schuhe_jule', { at: [mix(a[0], b[0], u), mix(a[1], b[1], u) + 14, j.ppm || 700], s: .62, shadow: 0 }); k.sfx('door', 1.1, .4); });
  // 12, 13 Abschliessen, Klack
  Z(5, 'flur_a_tuer', k => { regal(k, { schloss: 1 }); A(k, 'papa', [-2.12, .55], 130, { arms: { R: [.36, .04, 'grip', 0, 'front', undefined, .5], L: [.2, .9, 'relax'] } }); const q = k.p3(-2.835, 1.0, .985); k.prop('e6_schluessel', { at: [q.x, q.y, q.ppm], s: .8, steckt: 1, rot: k.kf([[0, 0], [.5, 0], [.8, 28], [1.05, 0], [1.3, 24]]), shadow: 0 }); });
  Z([5, 'Klack'], 'flur_a_schloss', k => { H.klack(k, .1, { schluessel: 1 }); });
  // 14, 15 Matti auf der Treppe
  Z([6, 'sitzt'], 'flur_a_treppe', k => { regal(k, { stiefel: 0 }); matti(k, { look: [-.4, -.3] }); A(k, 'papa', H.vor(k, 1.25, -.78), 60, { weich: 3.5 }); }, { mood: 'ruhig' });
  Z([6, 'redet'], 'flur_a_e6aauf', k => { matti(k, { vorn: 1, kopf: 28, emo: 'deadpan', look: [.1, -.3], ...RUHE }); }, { cam: [860, 500, 1.15], weg: [.1, .6, 'lin'] });
  // 16 die Schnur: Faust hoch, zweimal senkrecht ziehen, oben halten
  Z([6, 'hebt'], 'flur_a_e6anah', k => { const z = k.w('zieht'), hoch = k.kf([[0, 0], [.12, 0], [.55, 1, 'lin']]), zug = k.kf([[0, 0], [z, 0], [z + .2, 1], [z + .3, 1], [z + .52, 0], [z + .74, 0], [z + .94, 1], [z + 1.04, 1], [z + 1.28, 0]]); matti(k, { vorn: 1, kopf: 28, ...schnur(hoch, zug), look: [.1, -.25], ...RUHE }); });
  // 17, 18 Papa hupt
  Z([6, '=Und'], 'flur_a_tuer', k => { regal(k, { stiefel: 0, schloss: 1 }); papaT(k, { crouch: [[0, .35], [.7, 0]], lean: [[.8, 0], [1.6, -4]], arms: [[0, 'down'], [k.d - .62, H.LENKER]] }); });
  Z(7, 'flur_a_tuer', k => { regal(k, { stiefel: 0, schloss: 1 }); papaT(k, { emo: 'deadpan', arms: H.LENKER, ...RUHE }); }, { cam: [900, 500, 1.15], weg: .5 });
  // 19 Matti nickt, einmal und deutlich
  Z(8, 'flur_a_e6aauf', k => { const n = k.kf([[0, 0], [1.2, 0], [1.5, 1], [1.62, 1], [1.92, 0]]); matti(k, { vorn: 1, kopf: 28, look: [.1, -.2 + n * .9], pitch: n * 1.5, sp: { dims: { ...C.matti.dims, th: 122 - n * 34 } }, ...RUHE }); }, { weg: [.1, .9, 'lin'] });
  // 20 Papa hockt sich vor DU und zeigt auf Matti (rechts aus dem Bild)
  Z(9, 'flur_a_tuer', k => { regal(k, { stiefel: 0, schloss: 1 }); A(k, 'papa', [-2.42, .5], 205, { legs: 'crouch', arms: [[0, 'down'], [.5, { L: [.2, .9, 'relax'], R: [.4, -.05, 'point', 0, 'front', undefined, -.9] }]] }); A(k, 'du13o', [-3.4, .3], 10); });
  // 21 Moep?
  Z(10, 'flur_a_treppe', k => { regal(k, { stiefel: 0 }); matti(k, { blick: 215, emo: [[0, 'neutral'], [.45, 'sleep']] }); A(k, 'du13o', [-.5, -.4], 200, { emo: 'awkward', ...RUHE }); });
  // 22 Tiefer
  Z(11, 'flur_a_tuer', k => { regal(k, { stiefel: 0, schloss: 1 }); A(k, 'papa', [-2.28, .5], 235, { legs: 'crouch', emo: 'deadpan', kopf: [[0, 0], [.22, -34], [.48, 30], [.74, -30], [.96, 0]], ...RUHE }); });
  // 23 Weckst du mich: Blick hoch zu DU, die Faust haengt noch an der Schnur
  Z(12, 'flur_a_e6anah', k => { matti(k, { vorn: 1, kopf: 36, ...schnur(1, k.kf([[0, 0], [1.9, .3, 'lin']])), pitch: -.8, look: [.5, -1], ...RUHE }); }, { weg: .5 });
  // 24 Klar.
  Z(13, 'flur_a_treppe', k => { regal(k, { stiefel: 0 }); matti(k, { blick: 225, tiefe: -.25, kopf: 40, look: [.8, -.6], ...RUHE }); A(k, 'du13o', [[0, [-.14, .3, .02]], [1.4, [.1, .3, .12], 'lin']], 25, { legs: 'walk', arms: 'walk', tiefe: .4 }); }, { weg: .5 });
};
