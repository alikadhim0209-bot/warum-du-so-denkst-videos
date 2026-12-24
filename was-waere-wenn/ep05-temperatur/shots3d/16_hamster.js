// Kapitel 16 "hamster": Jule vor ihrer Haustuer, leeres Hamsterrad. Ernst gespielt, fast ohne Geraeusche.
// Atem: Jule ja (eigene Wolke), DU nie (-40, so kalt wie die Luft). DU steht im Bild immer links, Jule rechts.
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), { P, rnd, ell, shape, line } = T, D = Math.PI / 180;
  // Hamsterrad schraeg von vorn: zwei Ringe hintereinander, Laufsprossen dazwischen, Mitte offen (der Hintergrund scheint durch), A-Bock mit Fuss hinter dem Rad. Drehpunkt vorn (-20, -104), rad in Grad
  P.reg('e5c_hamster_rad', (c, o) => {
    const a = (o.rad || 0) * D, V = [-20, -104, 90], B = [28, -120, 82], n = 14, stab = (p, b, f) => { line(c, p, b + 9); line(c, p, b, f); };
    const ring = ([x, y, r], b, f, hell) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = b + 9; c.strokeStyle = T.INK; c.stroke(); c.lineWidth = b; c.strokeStyle = T.col(f); c.stroke(); if (hell) { c.beginPath(); c.arc(x, y, r + b * .2, 3.5, 5.2); c.lineWidth = b * .28; c.strokeStyle = T.col(hell); c.stroke(); } };
    stab([[B[0] - 40, -8], [B[0] + 4, B[1]]], 11, '#8f86b8'); stab([[B[0] + 52, -8], [B[0] + 4, B[1]]], 11, '#8f86b8'); shape(c, T.rr(-34, -14, 136, 15, 7), '#a79fce', { lw: 6, sh: false });
    ring(B, 9, '#b8386f'); for (let i = 0; i < 3; i++) { const w = a + i * Math.PI / 3, x = Math.cos(w) * B[2], y = Math.sin(w) * B[2]; line(c, [[B[0] - x, B[1] - y], [B[0] + x, B[1] + y]], 5, '#b8386f'); }
    shape(c, ell(B[0], B[1], 11), '#a79fce', { lw: 5, sh: false });
    for (let i = 0; i < n; i++) { const w = a + i / n * Math.PI * 2; stab([[V[0] + Math.cos(w) * V[2], V[1] + Math.sin(w) * V[2]], [B[0] + Math.cos(w) * B[2], B[1] + Math.sin(w) * B[2]]], 7, '#ffe3b0'); }
    ring(V, 12, '#ee5f98', '#ffb3cf');
  });
  const STUFE = [1.35, -3.72, -.065], RAD = [1.806, -4.196, -.02], RAD2 = [2.06, -4.04, -.03];
  const schoss = (rad, g = .74) => (c, i) => { const s = Math.sin(i.dreh * D), z = Math.cos(i.dreh * D); c.save(); c.translate(i.hip[0] + s * 88, i.hip[1] + 50); c.scale(g * Math.max(.86, Math.abs(z)), g); P.draw(c, 'e5c_hamster_rad', { rad }, 0); c.restore(); };
  const RADARM = { L: [-.05, .6, 'grip', 0, 'front', undefined, .62], R: [.1, .32, 'point', 0, 'front', undefined, .72] };
  const OFFEN = (h = .12) => ({ L: [.72, h, 'open', 0, 'front', undefined, .42], R: [.72, h, 'open', 0, 'front', undefined, .42] });
  const SEITLICH = { L: RADARM.L, R: [.1, .44, 'point', 0, 'front', undefined, .46] }; // im Profil: Finger auf dem vorderen Ring
  const VORN = { L: [.4, -.02, 'open', 0, 'front', undefined, .85], R: [.3, .3, 'open', 0, 'front', undefined, .85] }; // im Profil: beide Arme lang nach vorn, uebereinander sichtbar
  const WEIT = (h = 0) => ({ L: [.86, h, 'open', 0, 'front', undefined, .2], R: [.9, h, 'open', 0, 'front', undefined, .1] }); // von vorn: weit offen
  const sitzt = (k, ort, blick, rad, o = {}) => H.sitzt(k, 'julew', ort, blick, .235, { arms: RADARM, nah: schoss(rad), look: [0, .8], pitch: .5, ...o });
  const du = (k, ort, blick, o = {}) => H.A(k, 'du13w', ort, blick, { wert: -40, emo: 'deadpan', ...o });
  const jule = (k, ort, blick, o = {}) => H.A(k, 'julew', ort, blick, { emo: 'neutral', ...o });
  // Atemwolke vom Mund weg, zieht in Blickrichtung und steigt
  const atem = (k, f, t0 = .1, takt = 2.4) => { const u = (((k.t - t0) % takt) + takt) % takt / 1.5; if (u >= 1 || k.t < t0) return; const s = Math.sin(f.dreh * D), r0 = f.r, d = s >= 0 ? 1 : -1;
    const q = Math.abs(s), x = f.head[0] + d * r0 * (.72 + q * .2), y = f.head[1] + r0 * (.86 - q * .26); k.draw(c => { for (let i = 0; i < 7; i++) { const w = u * (.7 + rnd(i) * .5), r = r0 * (.15 + w * .34), X = x + d * w * r0 * (.7 + rnd(i + 3) * 1.1), Y = y - w * r0 * (.05 + rnd(i + 8) * .55), g = c.createRadialGradient(X, Y, 0, X, Y, r); c.globalAlpha = Math.sin(Math.min(1, u) * Math.PI) * .72; g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.5, 'rgba(250,252,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(X - r, Y - r, 2 * r, 2 * r); } }); };
  const rad = (k, welt, o = {}) => k.prop('e5c_hamster_rad', { welt, s: .79, rad: 40, ...o });

  // 1 Jule sitzt, der Finger dreht das Rad weiter
  H.S(1, 'haus.j2', k => {
    k.sfx('creak', .5, .15); k.sfx('creak', 2.0, .12); atem(k, sitzt(k, STUFE, -108, k.t * 26, { arms: SEITLICH }), .3);
  }, { weg: [0, .62, 'lin'], mood: 'traurig' });
  // 2 ueber DU: DU kommt dazu und bleibt stehen
  H.S([1, 'Auf'], 'haus.j3', k => {
    atem(k, sitzt(k, STUFE, -120, 70 + k.t * 26), .5);
    H.gang(k, 'du13w', [-.95, -4.75], [-.55, -4.32], 0, .7, { wert: -40, emo: 'deadpan', blick: 10 }); k.sfx('snow', .15, .25); k.sfx('snow', .55, .2);
  }, { weg: .5 });
  // 3 das Rad nah, leer
  H.S([1, 'Da'], 'haus.j2', k => {
    k.sfx('creak', .15, .15); sitzt(k, [2.23, -5.72, .56], -84, 140 + k.t * 24, { schatten: 0 });
  }, { weg: .62, scharf: [1.9, 6], cam: [[0, 960, 540, 1.12], [1.7, 960, 540, 1.17]] });
  // 4 ueber Jule: DU hoert zu
  H.S(2, 'haus.j4', k => {
    du(k, [-.4, -5.4], undefined, { zu: [1.35, -3.9], look: [[0, .1, .5], [.7, .1, .15]], pitch: .15 }); sitzt(k, [1.62, -3.5, 0], 205, 0);
  }, { weg: .5 });
  // 5 "Das sind hundert, in Hamster."
  H.S([2, 'Das'], 'haus.j2', k => {
    const a = k.w('hundert') - .15, h = k.w('Hamster');
    atem(k, sitzt(k, [1.85, -4.95, -.06], -100, 20 + Math.min(k.t, a) * 26, { arms: SEITLICH, look: [[0, 0, .8], [a, -.5, 0], [h + .8, -.5, 0]], pitch: [[0, .5], [a + .3, 0]], noblink: true }), h + .1, 3);
  }, { weg: .62, scharf: [2.6, 5], cam: [[0, 960, 540, 1], [2.4, 960, 540, 1.05]] });
  // 6 sie stellt das Rad ab und steht auf
  H.S(3, 'haus.j3', k => {
    const a = .5, b = 1.0; k.sfx('snow', a, .25); k.sfx('creak', a, .1);
    if (k.t >= a) rad(k, RAD, { s: .75, rad: 52 }); // vorher haengt das Rad an der rechten Hand, RAD ist genau der Punkt darunter
    const G = (x, u, v) => ({ L: [.1, .6, 'relax', 0, 'front', undefined, .55], R: [x, u, 'grip', 0, 'front', undefined, v] });
    const j = jule(k, [[a + .1, ...STUFE], [b + .2, 1.12, -3.95, -.06]], [[0, -120], [b, -150]], { legs: [[0, 'sit'], [a + .15, 'stand']], seat: 60, lean: [[0, 2], [a, 8], [b, 0]], look: [[0, .5, .8], [a + .1, .5, .8], [a + .3, -.5, 0]], pitch: [[0, .4], [a, .4], [b, 0]],
      hold: [[0, { R: { p: 'e5c_hamster_rad', s: .74, y: 137, rad: 52 } }], [a, null]], arms: [[0, G(.15, .1, .75)], [.06, G(.85, .22, .4)], [a + .08, 'down']], noblink: true });
    atem(k, j, .8);
    du(k, [-.55, -4.32], 10);
  }, { weg: .5, lead: .32 });
  // 7 Arme auf
  H.S([3, 'macht'], 'haus.j2', k => {
    k.sfx('snow', .2, .2); rad(k, RAD2);
    atem(k, jule(k, [[0, 1.14, -4.0, -.06], [.55, 1.02, -4.32, -.03, 'lin']], -118, { arms: [[0, 'down'], [k.w('Arme') - .25, VORN]], look: [-.3, 0], legs: [[0, 'walk'], [.55, 'stand']], noblink: true }), .3);
  }, { weg: [.3, .55, 'lin'] });
  // 8 DU geht einen Schritt zurueck (wie Papa in 01), Blick bleibt bei ihr
  H.S(4, 'haus.j4', k => {
    const a = k.w('Schritt') - .2, b = a + .5; k.sfx('thud', b - .05, .15); k.sfx('snow', a + .1, .2);
    du(k, [[a, -.2, -5.32], [b, -.62, -5.62, 'io']], undefined, { zu: [1.45, -3.8], legs: [[0, 'stand'], [a, 'walk'], [b, 'stand']], noblink: true });
    jule(k, [1.02, -3.54], 205, { arms: OFFEN(.02) });
  }, { weg: .5, cam: [900, 540, 1.06] });
  // 9 "Geht nicht. Ich hab": die Hand kommt hoch, die Zahl erst in 10
  H.S(5, 'haus.j4', k => {
    du(k, [.85, -4.5], undefined, { zu: [2.4, -3.0], look: [[0, .2, 0]], arms: [[0, 'down'], [k.w('nicht') + .05, { L: [.18, .93, 'relax'], R: [.46, -.12, 'open', 0, 'front', undefined, .4] }]] });
  }, { weg: .5, scharf: [2.6, 5], cam: [[0, 1010, 560, 1.26], [1.04, 1020, 560, 1.3]] });
  // 10 -40
  H.S([5, 'minus'], 'haus.j4', k => {
    k.sfx('freeze', .02, .2); H.handruecken(k, { wer: 'du', wert: -40, seite: 'R', x: 960, y: [[0, 640], [.25, 600, 'out']], rot: [[0, 3], [1.1, -2, 'lin']], hoch: 780, reif: 1, aermel: '#3f4f8c' });
  }, { weg: .5, scharf: [.5, 9] });
  // 11 die Arme bleiben oben, sinken ein wenig
  H.S(6, 'haus.j3', k => {
    const a = k.w('bisschen'); rad(k, [2.34, -4.14, -.01], { rad: 52 });
    atem(k, jule(k, [1.16, -4.05, -.055], -165, { arms: [[0, WEIT(-.06)], [a - .1, WEIT(.05)]], look: [[0, -.4, 0], [a + .4, -.4, .3]], noblink: true }), .5);
    du(k, [-.92, -4.5], 5);
  }, { weg: .5, cam: [[0, 1000, 540, 1.04], [2.5, 1000, 540, 1.1]] });
  // 12 Daumen hoch: Papas Pose aus 02. DU merkt es an der eigenen Hand
  H.S([6, 'Du'], 'haus.j4', k => {
    const h = k.w('Daumen') - .1; du(k, [.25, -4.8], 66, { arms: [[0, 'down'], [h, H.DAUMEN]], look: [[0, 0, 0], [h + .36, 0, 0], [h + .48, .55, 1.5]], pitch: [[h + .36, 0], [h + .66, .38]], tilt: [[h + .36, 0], [h + .7, 5]], noblink: true });
  }, { weg: .5, scharf: [3.2, 4], cam: [[0, 930, 575, 1.1], [.8, 930, 575, 1.12], [1.25, 930, 590, 1.36]] });
  // 13 "Was soll ich denn damit?"
  H.S(7, 'haus.j3', k => {
    const a = k.w('ich'); rad(k, RAD, { s: .75, rad: 52 }); atem(k, jule(k, [.3, -4.75], -150, { look: [[0, -.5, .5], [a, -.5, 0]], pitch: [[0, .3], [a + .3, 0]], noblink: true }), k.w('damit') + .3, 3);
  }, { weg: .5, scharf: [2.8, 5] });
  // 14 beide auf Abstand, vorn das Rad: noch einmal, dann still
  H.S([7, 'damit'], 'haus.j2', k => {
    k.sfx('creak', .35, .1); atem(k, jule(k, [1.58, -3.95, -.06], -150, { look: [-.4, .3], noblink: true }), .8);
    du(k, [.1, -4.12, -.04], 0, { arms: H.DAUMEN, look: [.55, 1.5], pitch: .38, tilt: 5, noblink: true });
    rad(k, RAD2, { rad: [[.3, 52], [1.3, 92, 'out']] });
  }, { weg: [.45, .75, 'lin'], off: .62 });
};
