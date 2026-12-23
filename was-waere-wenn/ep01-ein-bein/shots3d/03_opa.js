// Kapitel 3, Version 2 – Opa: ein Bein, Rollstuhl, Prothese in Folie, "Ich bin sechsundfuenfzig."
// Echte Kamera (fahrt: sets/fahrten/opazimmer.py o1-o12, garten.py p1-p5), Figuren in der Welt, ruhiges Spiel.
// Zimmer: Opa sitzt auf dem Teppich, DU steht links von ihm. Garten: Opa abseits vorn links, Tafel hinten rechts.
module.exports = (S, { P, shape, line, rr, ell, poly, smooth, col, INK, Look }) => {
  // ---------- Requisiten (unveraendert aus shots/03_opa.js) ----------
  // Prothese, Ursprung = Sohle; o.folie, o.glanz 0..1 wandernder Glanz, o.quetsch
  P.reg('opa_prothese', (c, o, t) => {
    shape(c, smooth([[-34, -4], [-36, -40], [-16, -58], [16, -52], [40, -30], [84, -22], [92, -4]]), '#8a5a33', { shW: 14 }); line(c, [[-34, -8], [90, -8]], 9, '#4a2f22'); for (const x of [18, 32]) line(c, [[x, -40], [x + 10, -26]], 6, '#ffffff');
    line(c, [[0, -56], [0, -170]], 17 + 15 * Look.strich); line(c, [[0, -56], [0, -170]], 17, '#c3c9da'); line(c, [[-3, -60], [-3, -165]], 5, '#ffffff');
    shape(c, ell(0, -172, 29), '#8b93ad', { shW: 12 }); shape(c, ell(0, -172, 10), '#ffd23e', { lw: 6, sh: false });
    shape(c, smooth([[-28, -190], [-54, -262], [-58, -338], [0, -352], [58, -338], [54, -262], [28, -190]]), '#efc3a2', { shW: 26 }); shape(c, ell(0, -340, 56, 15), '#fff3d6', { lw: 7, shW: 8 });
    line(c, [[-55, -290], [0, -278], [55, -290]], 17); line(c, [[-55, -290], [0, -278], [55, -290]], 7, '#7a4a2b'); shape(c, rr(-13, -294, 26, 24, 5), '#ffd23e', { lw: 6, sh: false });
    if (o.folie) { const q = o.quetsch || 0, w = 88 - q * 14, f = smooth([[-w, 8], [-w - 8, -150], [-w + 6, -320], [-26, -384], [26, -384], [w - 6, -320], [w + 20, -150], [w + 22, 8]]);
      c.save(); c.beginPath(); f(c); c.fillStyle = col('rgba(205,238,255,.24)'); c.fill(); c.clip(); const g = o.glanz === undefined ? .2 : o.glanz, gx = -260 + g * 520; c.fillStyle = col('rgba(255,255,255,.6)'); c.beginPath(); poly([[gx, 20], [gx + 34, 20], [gx + 154, -400], [gx + 120, -400]])(c); c.fill(); c.beginPath(); poly([[gx + 50, 20], [gx + 62, 20], [gx + 182, -400], [gx + 170, -400]])(c); c.fill(); c.restore();
      for (const p of [[[-66, -300], [-56, -220], [-70, -150]], [[74, -250], [62, -180], [78, -110]], [[-70, -80], [-56, -40]], [[40, -330], [60, -300]]]) line(c, p, 6, 'rgba(255,255,255,.95)');
      c.beginPath(); f(c); c.strokeStyle = col(INK); c.lineWidth = 7 * Look.strich; c.stroke();
      shape(c, smooth([[-14, -386], [-46, -432], [-18, -446], [0, -428], [20, -448], [46, -430], [14, -386]]), '#dff3ff', { lw: 7, shW: 10 }); for (const d of [-1, 1]) shape(c, smooth([[0, -388], [d * 40, -410], [d * 44, -372]]), '#e8334f', { lw: 6, sh: false }); shape(c, ell(0, -388, 11), '#e8334f', { lw: 6, sh: false }); }
    if (o.tag) { c.save(); c.translate(26, -380); c.rotate(.25 + Math.sin(t * 2.4) * .09); line(c, [[0, 0], [16, 44]], 5); shape(c, rr(-34, 42, 104, 54, 10), '#ffd23e', { lw: 7, shW: 10 }); c.font = '40px Lilita'; c.textAlign = 'center'; c.fillStyle = col('#e2263c'); c.fillText('NEU', 18, 84); c.restore(); } });
  P.reg('opa_schuh', (c, o) => { shape(c, smooth([[-52, 4], [-58, -26], [-30, -46], [0, -30], [36, -24], [58, -8], [54, 8]]), o.color || '#3f7fd1', { shW: 14 }); shape(c, ell(-26, -34, 26, 11), '#fff1d6', { lw: 6, sh: false }); });
  P.reg('opa_muffin', (c, o, t) => { shape(c, poly([[-44, -46], [44, -46], [32, 10], [-32, 10]]), '#e2557a', { lw: 8, shW: 14 }); for (const x of [-22, 0, 22]) line(c, [[x, -40], [x * .8, 4]], 5, 'rgba(42,20,104,.5)'); shape(c, smooth([[-54, -46], [-48, -80], [0, -98], [48, -80], [54, -46], [0, -36]]), '#fff1d6', { lw: 8, shW: 16 }); for (const [x, y, q] of [[-26, -66, '#4db4ff'], [20, -72, '#ff5d73'], [30, -54, '#7ee08a'], [-6, -58, '#ffd23e']]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fillStyle = col(q); c.fill(); }
    shape(c, rr(-8, -150, 16, 58, 5), '#4db4ff', { lw: 6, sh: false }); line(c, [[0, -150], [0, -162]], 6); const f = o.f === undefined ? 1 : o.f; if (o.rauch) { c.save(); c.translate(0, -160); P.draw(c, 'opa_rauch', { u: o.rauch }); c.restore(); } if (f > 0) { const w = Math.sin(t * 13) * 5, r = f * (1 + Math.sin(t * 17) * .08); c.save(); c.translate(0, -160); c.scale(r, r); c.rotate((o.wind || 0) + w * .012); shape(c, smooth([[0, -58], [17, -24], [0, 2], [-17, -24]]), '#ffb31a', { lw: 7, sh: false }); shape(c, smooth([[0, -34], [8, -16], [0, -4], [-8, -16]]), '#fff3b0', { lw: 0, sh: false }); c.restore(); } });
  // Rauch: ein duenner Faden, der am Docht (Ursprung) haengt und nach oben breiter und blasser wird
  P.reg('opa_rauch', (c, o) => { const u = o.u || 0; if (u <= 0) return; const L = Math.min(1, u * 1.6) * 190, n = 22, x = q => Math.sin(q * 5.2 - u * 6) * 15 * q * q + 10 * q * q, a = Math.max(0, 1 - Math.max(0, u - .55) * 1.1); c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const q = i / n, q2 = (i + 1) / n; c.beginPath(); c.moveTo(x(q), -q * L); c.lineTo(x(q2), -q2 * L); c.strokeStyle = `rgba(250,250,255,${(.85 * a * (1 - q * .85)).toFixed(3)})`; c.lineWidth = 5 + q * 15; c.stroke(); } });
  // Achselkruecke zum Drehen, Ursprung = Gummifuss; am Fuss Erde, Gras und ein Gaensebluemchen (benutzt er also doch)
  P.reg('opa_kruecke', (c, o) => {
    if (o.von && c.canvas.width === 1920) { // weicher Uebergang aus dem Schrank in die Hand: Lage im Bild ueberblenden, nicht umschalten
      const M = c.getTransform(), v = o.von, b = v.b, w1 = Math.atan2(M.b, M.a), s1 = Math.hypot(M.a, M.b), dw = Math.atan2(Math.sin(w1 - v.w), Math.cos(w1 - v.w)), w = v.w + dw * b, q = v.s + (s1 - v.s) * b; c.setTransform(q * Math.cos(w), q * Math.sin(w), -q * Math.sin(w), q * Math.cos(w), v.x + (M.e - v.x) * b, v.y + (M.f - v.y) * b); }
    c.save(); c.translate(0, -262); P.draw(c, 'crutch', {}); c.restore(); shape(c, rr(-19, -30, 38, 34, 9), '#3b3f55', { lw: 7, shW: 8 }); shape(c, smooth([[-22, -8], [-10, -16], [6, -9], [22, -14], [23, 6], [0, 12], [-23, 6]]), '#8a5a33', { lw: 6, sh: false });
    if (o.gras) { shape(c, smooth([[12, -10], [34, -40], [30, -8]]), '#6abb42', { lw: 5, sh: false }); for (let i = 0; i < 5; i++) { const a = i * 1.257; shape(c, ell(-14 + Math.cos(a) * 13, -4 + Math.sin(a) * 13, 9), '#ffffff', { lw: 5, sh: false }); } shape(c, ell(-14, -4, 8), '#ffd23e', { lw: 4, sh: false }); } });

  // ---------- Stellung ----------
  const TELLER = (x = 34, y = -112) => c => { c.save(); c.translate(x, y); P.draw(c, 'cookies', { n: 5 }); c.restore(); };
  const O = [.6, .4], D = [-.5, .1];
  const PARTY = { hat: 'party', hatC: '#c58bff' }, HUT = c => ({ hat: 'party', hatC: c });
  const TASSE = { L: { p: 'cup' } }, SCHOSS = { L: [-.12, .5, 'grip', 0, 'front'], R: [.3, .62, 'relax', 0, 'front'] }, TRINKT = { L: [-.42, .1, 'grip', 0, 'front'], R: [.3, .62, 'relax', 0, 'front'] };
  const opa = (k, o) => k.actor('opa', { welt: O, ruhig: true, emo: 'deadpan', arms: 'armrest', ...o });
  const du = (k, o) => k.actor('du5', { welt: D, ruhig: true, emo: 'neutral', arms: 'down', ...o });

  // 1 Lange Fahrt an der Pflanze vorbei: DU und Opa. Bei "nur" senkt DU den Blick auf das Bein.
  S(1, 'opazimmer_a', { fahrt: 'opazimmer_o1' }, k => {
    const b = k.w('nur') - .12; k.trans('dissolve', .3); k.mood('gemuetlich'); k.weg([.0, 1, 'aus']); k.schaerfe(4.4, 4);
    opa(k, { zu: [-1.2, -1.0], look: [[0, -.2, .3], [.7, -.2, .3], [.8, -.5, .5]], hold: TASSE, arms: SCHOSS });
    du(k, { zu: O, look: [[0, .6, -.6], [b, .6, -.6], [b + .1, .6, 1]], pitch: [[0, -.25], [b, -.25], [b + .22, .9, 'io']], tilt: [[0, -3], [b, -3], [b + .25, 10, 'io']], noblink: k.t > .9, arms: 'behind' });
  });
  // 2 Nah auf die Fussstuetzen: eine besetzt, eine leer. DU schaut vom Bildrand herein.
  S([1, 'Bein'], 'opazimmer_a', { fahrt: 'opazimmer_o2', off: -.06 }, k => {
    k.weg(.5); k.schaerfe(1.9, 11);
    opa(k, { zu: [-.55, -1.3], sp: { pants: '#8d7a66' } });
    du(k, { welt: [[0, -.62, .3, -.2], [.4, -.47, .3, -.2, 'out']], blick: -38, rot: 22, look: [[0, .5, .2], [.45, .5, .2], [.55, .85, .2]], emo: 'neutral', noblink: true, arms: 'down', schatten: 0 });
  });
  // 3 Ueber Opas Schulter: "verloren" nimmt DU woertlich und sucht den Boden ab
  S([1, 'Das'], 'opazimmer_a', { fahrt: 'opazimmer_o3', off: -.02 }, k => {
    const v = k.w('verloren'); k.weg([.0, .8, 'lin']); k.schaerfe(2.3, 10);
    du(k, { zu: O, look: [[0, .3, -.5], [v - .04, .3, -.5], [v + .06, .6, 1], [v + .28, .6, 1], [v + .42, -.7, 1]], pitch: [[0, -.25], [v, -.25], [v + .24, 1.6, 'io']], emo: 'neutral', kopf: [[0, 0], [v + .26, 0], [v + .54, -38, 'io']], noblink: true, arms: 'behind' });
    opa(k, { zu: D, kopf: -34, hold: TASSE, arms: SCHOSS, weich: 2.5 });
  });
  // 4 Von oben: DU sucht hinter dem Rollstuhl
  S(2, 'opazimmer_a', { fahrt: 'opazimmer_o4', off: -.08 }, k => {
    k.weg(.4);
    opa(k, { zu: [-1.0, -.6], look: [-.2, .4], hold: TASSE, arms: SCHOSS });
    du(k, { welt: [1.62, .06], zu: [.6, .3], legs: 'crouch', crouch: .3, lean: -10, look: [-.6, .8], pitch: .5, emo: 'neutral', arms: { L: [.5, .85, 'palm'], R: [.3, .9, 'relax'] } });
    k.sfx('swish', 0, .4);
  });
  // 5 Opa nah und trocken; hinten raeumt DU den Schrank aus. Erst wenn Opa fertig ist, dreht er sich mit dem falschen Schuh um.
  S(3, 'opazimmer_a', { fahrt: 'opazimmer_o5', off: -.06 }, k => {
    const ja = k.w('ja'), f = k.we('wieder') - .12; k.weg([.0, .7, 'sanft']); k.schaerfe(3.2, 3);
    const w = Math.sin(k.t * 7) * .12 * (k.t < f - .1 ? 1 : 0);
    du(k, { welt: [-1.5, 1.0], blick: [[0, 82], [f - .1, 82], [f + .32, -38, 'io']], look: [[0, 0, .2], [f, 0, .2], [f + .1, .3, 0]], noblink: k.t > f - .3, arms: [[0, { L: [.35, .1 + w, 'grip', 0, 'front'], R: [.35, .1 - w, 'grip', 0, 'front'] }], [f - .3, { L: [.2, .9, 'relax'], R: [.15, .3, 'grip', 0, 'front'] }], [f + .2, { L: [.2, .9, 'relax'], R: [1.0, -.12, 'grip', 0, 'front', undefined, .1] }]], hold: k.t < f - .1 ? null : { R: { p: 'opa_schuh', y: -30, x: 14, s: 1.25 } }, emo: 'neutral' });
    opa(k, { zu: [.35, -1.9], look: [[0, -.3, .7], [.45, -.3, .7], [.6, 0, 0], [f + .72, 0, 0], [f + .78, -1, 0]], kopf: [[0, -8], [.5, -8], [.9, 0]], emo: [[0, 'deadpan'], [ja + .1, 'smug'], [f - .1, 'deadpan']], noblink: k.t > f - .3, hold: TASSE, arms: SCHOSS });
    k.sfx('zip', .3, .15); k.sfx('swish', 1.2, .25);
  });
  // 6 "... Rollstuhl." Von hinten, Kamera zieht seitlich vorbei
  const fenster = (k, o) => opa(k, { welt: [.75, .25], zu: [1.75, 1.95], ...o });
  S([4, 'Rollstuhl'], 'opazimmer_a', { fahrt: 'opazimmer_o6', off: -.05 }, k => {
    k.weg([.0, .8, 'lin']); k.schaerfe(4, 4); fenster(k, { arms: 'armrest', kopf: [[0, 0], [.4, 0], [1.0, -14]] });
  });
  // 7 "Immer." Derselbe Blick, nachts, Kamera steht
  S([4, 'Immer'], 'opazimmer_a', { fahrt: 'opazimmer_o6', off: -.04, tint: '#5f6fb4' }, k => {
    k.weg(.8); k.schaerfe(4, 4); fenster(k, { emo: 'sleep', tilt: 9, arms: 'lap', licht: [.045, .04, '#a9c4ff', .6], sp: { hat: 'beanie', hatC: '#b7a48c', outfit: 'shirt', pattern: 'stripes', top: '#c2b49c', top2: '#9c8f7c', pants: '#b0a28c' } });
    k.sfx('snore', .1, .35); k.sfx('drip', .75, .12);
  });
  // Schrankinhalt: beide Kruecken stehen auf derselben Linie hinter der Bodenkante und werfen Schatten auf die Rueckwand
  const KR = [-.72, 1.72, .165], schrank = (k, o = {}) => {
    const W = [.045, .012, .42]; if (!o.nur1) k.prop('opa_kruecke', { welt: KR, rot: -3, dick: .03, s: .92, wand: W }); k.prop('opa_kruecke', { welt: [-.83, 1.72, .165], rot: k.kf(o.fall || [[0, 3]]), s: .92, dick: .03, wand: W });
    k.prop('opa_prothese', { welt: [o.px || -1.22, 1.84, .165], folie: 1, tag: 1, s: o.ps || .92, glanz: o.glanz === undefined ? .25 : o.glanz, quetsch: o.quetsch || 0, rot: o.rot || 0, dick: .03, wand: W });
  };
  // 8 Auf den Schrank zu: Prothese in Folie; DU tippt sie an
  S([4, 'Im', 3], 'opazimmer_a', { fahrt: 'opazimmer_o7', off: -.08 }, k => {
    const f = k.w('Folie') - .04; k.weg([.12, .72, 'lin']); k.schaerfe(3, 2);
    schrank(k, { glanz: k.kf([[0, 0], [.7, 0], [1.7, .9, 'io']]), quetsch: k.kf([[0, 0], [f, 0], [f + .14, 1, 'out'], [f + .5, 1], [f + .75, 0]]), rot: k.kf([[0, 0], [f, 0], [f + .14, 1.6, 'out'], [f + .5, 1.6], [f + .8, 0]]) });
    du(k, { welt: [-1.52, 1.22], zu: [-1.17, 1.8], look: [.4, .1], arms: [[0, 'down'], [f - .4, { L: [.2, .9, 'relax'], R: [.1, -.12, 'point', 0, 'front', undefined, 1.25] }]] });
    k.sfx('creak', .1, .35); k.sfx('paper', f, .7);
  });
  // 9 "Die drueckt." Blick aus dem Schrank: DU von vorn, Opa ganz hinten dreht sich nicht um
  S(5, 'opazimmer_a', { fahrt: 'opazimmer_o8', off: -.06 }, k => {
    const e = k.we('drückt'); k.weg(.5);
    opa(k, { welt: [1.0, -1.3], blick: 172, look: [-.2, .1], hold: TASSE, arms: SCHOSS });
    du(k, { welt: [-1.12, .2], zu: [-1.3, 1.6], look: [[0, -.25, .55], [.42, -.25, .55], [.5, 1, 0], [e + .02, 1, 0], [e + .08, 0, .05]], emo: 'neutral', noblink: true, arms: 'down' });
  });
  // 10 Zwei Kruecken. DU im Halbprofil: Prothese, Kruecken, Griff, der Fuss ist erdig (benutzt er also doch)
  S(6, 'opazimmer_a', { fahrt: 'opazimmer_o9', off: -.08 }, k => {
    const z = k.w('Krücken'), n = z + .42, m = k.w('benutzt') - .2; k.weg([.1, .55, 'sanft']); k.schaerfe(3, 3);
    schrank(k, { nur1: k.t > n, px: -1.07, ps: .8 }); // weiter rechts: die Folie darf nicht durch die Trennwand stechen
    const a = k.p3(KR), b = k.p3(KR[0], KR[1], KR[2] + 1), von = { x: a.x, y: a.y, w: Math.atan2(b.x - a.x, a.y - b.y) - 3 * Math.PI / 180, s: Math.hypot(b.x - a.x, b.y - a.y) / 400 * .92, b: k.p01(n, n + .3) };
    const kr = k.kf([[n, -2], [n + .3, 6], [m, 6], [m + .5, 158, 'io']]), kl = k.kf([[n, 205], [m, 205], [m + .5, 70, 'io']]), kw = kr * Math.PI / 180;
    du(k, { welt: [-.56, 1.16], blick: [[0, 166], [m + .55, 166], [m + 1.0, 190, 'io']], look: [[0, -1, .1], [z - .05, -1, .1], [z + .03, -.45, .2], [m, -.45, .2], [m + .15, -.7, .5], [m + .75, -.7, .5], [m + .82, .5, 0]], emo: [[0, 'neutral'], [m + .35, 'think']], noblink: true,
      arms: [[0, 'down'], [n - .34, { R: [.2, .12, 'grip', 0, 'front', undefined, 1.15], L: [.2, .9, 'relax'] }], [m, { R: [.12, .28, 'grip', 0, 'front', undefined, .8], L: [.1, .5, 'palm', 0, 'front', undefined, .7] }]],
      hold: k.t > n ? { R: { p: 'opa_kruecke', gras: kr > 40 ? 1 : 0, von, rot: kr, y: kl * Math.cos(kw), x: -kl * Math.sin(kw) - 47 * kr / 172, s: .8 } } : null });
    k.sfx('tock', n + .28, .4);
  });
  // 11 "... sagt er." Opa sieht den Gummifuss, dann das Fenster
  S([6, 'nicht'], 'opazimmer_a', { fahrt: 'opazimmer_o10', off: -.04 }, k => {
    const s = k.w('sagt') - .1; k.weg(.6); k.schaerfe(2.6, 6);
    opa(k, { welt: [.75, .5], zu: [-.5, -.1], hold: TASSE, look: [[0, -.5, -.1], [s, -.5, -.1], [s + .1, .95, -.3]], kopf: [[0, 0], [s + .12, 0], [s + .55, 56, 'io']], arms: [[0, SCHOSS], [s + .4, TRINKT]], noblink: k.t > s + .4, emo: 'deadpan' });
    du(k, { welt: [-.4, .74], zu: [.75, .5], look: [.4, -.4], arms: { R: [.2, .9, 'relax'], L: [.2, .2, 'grip', 0, 'front', undefined, 1] }, hold: { L: { p: 'opa_kruecke', gras: 1, rot: 186, x: 62, y: -190, s: .85 } } });
    k.sfx('sip', s + .7, .5);
  });
  // 12 Familie wartet. Von oben, alle Blicke auf Opa
  S([6, 'Keiner'], 'opazimmer_a', { fahrt: 'opazimmer_o11', off: -.38 }, k => {
    k.weg([.0, .5, 'lin']);
    k.actor('papa', { welt: [-1.3, .95], zu: [1.1, .4], ruhig: true, emo: 'neutral', look: [.3, .2] });
    k.actor('mama', { welt: [-.62, .92], zu: [1.1, .4], ruhig: true, emo: 'neutral', arms: 'front', look: [.3, .2] });
    du(k, { welt: [.02, .72], zu: [1.1, .4], look: [.4, -.3], arms: { L: [.1, .25, 'palm', 0, 'front', undefined, .9], R: [.1, .25, 'palm', 0, 'front', undefined, .9] }, front: TELLER(112, -140) });
    opa(k, { welt: [1.15, .35], zu: [-.6, .3], look: [0, .3] });
  });
  // 13 "... jemals stehen sehen." Beide Haende auf die Lehnen, er kommt hoch, alle halten die Luft an. Er wollte nur einen Keks.
  S([6, 'Familie'], 'opazimmer_a', { fahrt: 'opazimmer_o12', off: -.08 }, k => {
    const h = .2, g = 1.02, z = 1.42, b = 1.72; k.weg(.5); k.schaerfe(3.2, 3); // hoch, Griff, zurueck, Biss
    const fam = (v, e) => ({ ruhig: true, noblink: true, emo: [[0, 'neutral'], [h + v, 'surprised'], [z + .18 + v, e]], lean: [[0, 0], [h + v, 0], [h + .4 + v, 7, 'io'], [z + .12 + v, 7], [z + .5 + v, -1, 'io']], look: [[0, .4, 0], [h + v, .4, 0], [h + .1 + v, .4, -.3], [z + v, .4, -.3], [z + .1 + v, .4, .1]] });
    k.actor('papa', { welt: [-1.6, .95], zu: [1.0, .3], ...fam(.16, 'neutral') });
    k.actor('mama', { welt: [-.6, .75], zu: [1.0, .3], arms: 'front', ...fam(.03, 'annoyed') });
    opa(k, { welt: [1.16, .3], zu: [-.6, .1], noblink: true, seat: k.kf([[0, 168], [h, 168], [h + .34, 204, 'io'], [z, 204], [z + .34, 168, 'io']]), lean: [[0, 0], [h - .1, 0], [h + .34, -15, 'io'], [z, -15], [z + .4, 1, 'io']], look: [[0, 0, .1], [g - .25, 0, .1], [g - .15, .1, .9], [b, .1, .9], [b + .1, 0, 0]],
      arms: [[0, 'armrest'], [h - .12, { L: [.25, .8, 'fist', 0, 'front', undefined, .3], R: [.25, .8, 'fist', 0, 'front', undefined, .3] }], [g, { R: [.2, .5, 'grip', 0, 'front', undefined, 1.0], L: [.25, .8, 'fist', 0, 'front', undefined, .3] }], [z + .04, 'eatN']], hold: k.t > z ? { R: { p: 'cookie', s: .95, y: -10, x: -16, under: false } } : null });
    du(k, { welt: [.22, .5], zu: [1.0, .3], noblink: true, emo: [[0, 'neutral'], [h + .1, 'curious'], [z + .3, 'neutral']], arms: { L: [.1, .25, 'palm', 0, 'front', undefined, .9], R: [.1, .25, 'palm', 0, 'front', undefined, .9] }, front: TELLER(118, -150), look: [.4, -.4] });
    k.sfx('creak', h, .5); k.sfx('munch', b + .12, .5);
  });
  // ================= Garten =================
  const GO = [-.25, -.65]; // Opa im Garten
  // 14 Von oben ueber Opas Schulter: das Fest ist drueben
  S(7, 'garten_a', { fahrt: 'garten_p1', off: .16 }, k => {
    const g = k.w('fünften'); k.weg([.0, .8, 'lin']); k.schaerfe(9, 3); k.mood('froehlich');
    k.actor('kiga1', { welt: [.22, 2.25], zu: [1.6, 2.9], ruhig: true, sp: HUT('#7ee08a'), emo: 'happy', arms: 'down' });
    k.actor('kiga2', { welt: [2.75, 1.6], zu: [1.4, 1.6], ruhig: true, sp: HUT('#4db4ff'), emo: 'happy', arms: 'front' });
    k.actor('kiga3', { welt: [2.15, 2.3], zu: [1.2, 1.5], ruhig: true, sp: HUT('#ffd23e'), emo: 'joy', arms: 'down' });
    du(k, { welt: [1.1, 1.35], blick: [[0, 40], [g - .1, 40], [g + .42, -112, 'io']], legs: [[0, 'stand'], [g + .08, 'walk'], [g + .42, 'stand']], freq: 2, sp: HUT('#ff5d73'), emo: 'smile', arms: [[0, 'down'], [g + .4, 'waveF']] });
    opa(k, { welt: [-1.0, -.7], zu: [.9, 1.5], sp: PARTY });
    k.sfx('applause', 0, .3);
  });
  // 15 Tief, Kamera steht: die Nachbarin kommt mit drei Schritten ins Bild und beugt sich im letzten herunter
  S([7, 'beugt'], 'garten_a', { fahrt: 'garten_p2', off: .02 }, k => {
    const n = k.w('ihm') + .1, r = n - .18, x = t => 1.02 + 1.0 * Math.max(0, 1 - t / n), sch = Math.abs(Math.sin(k.t / n * 3 * Math.PI)); k.weg(.4); k.schaerfe(4, 3);
    k.actor('becker', { welt: [[0, x(0) + .14, -.35], [n, 1.16, -.5, 'lin']], dy: k.t < n ? -sch * 7 : 0, zu: GO, ruhig: true, legs: [[0, 'walk'], [n, 'stand']], arms: [[0, 'walk'], [r, 'front']], emo: 'happy', tilt: k.t < n ? Math.sin(k.t / n * 3 * Math.PI) * 3 : 0, lean: [[0, -3], [r, -3], [r + .55, -30, 'io']], look: [.4, .3] });
    opa(k, { welt: GO, zu: [1.2, -.5], sp: PARTY, look: [[0, .3, 0], [r, .3, 0], [r + .3, .3, -.6]], lean: [[0, 0], [r + .1, 0], [r + .6, 5, 'io']], hold: { L: { p: 'opa_muffin', s: .62, y: -10 } }, arms: SCHOSS });
    k.sfx('creak', r + .1, .4);
  });
  // 16 "Und Sie sind bestimmt der Uropa!" Ueber Opas Schulter
  S(8, 'garten_a', { fahrt: 'garten_p3', off: -.06 }, k => {
    const b = k.w('bestimmt'), u = k.w('Uropa'); k.weg([.0, .8, 'lin']); k.schaerfe(3, 6);
    k.actor('becker', { welt: [.7, -.4], zu: [-.65, -.7], ruhig: true, lean: [[0, -12], [b, -12], [b + .5, -18]], emo: [[0, 'smile'], [b, 'happy']], tilt: [[0, 0], [b, 0], [b + .4, -8]], look: [-.2, .4], arms: [[0, 'front'], [u - .2, { L: [.4, .1, 'open', 0, 'front'], R: [-.3, .5, 'open', 0, 'front'] }]] });
    opa(k, { welt: [-.93, -.95], blick: 52, sp: PARTY, weich: 3.5 });
  });
  // 17 "Ich bin sechsundfuenfzig." Stille. Kerze geht aus. Noch mehr Stille.
  S(9, 'garten_a', { fahrt: 'garten_p4', off: -.14 }, k => {
    const e = k.we('sechsundfünfzig') + .22; k.weg([[0, 0], [1.3, 1, 'aus']]); k.schaerfe(2.8, 6); k.mood('keine');
    opa(k, { welt: [.05, -.2], zu: [1.7, -.7], sp: PARTY, look: [[0, .3, -.4]], noblink: k.t > .8, hold: { L: { p: 'opa_muffin', y: -18, s: .8, f: k.kf([[0, 1], [e, 1], [e + .06, 1.2], [e + .22, 0, 'in']]), wind: k.kf([[0, 0], [e, 0], [e + .2, .7]]), rauch: Math.max(0, k.t - e - .2) } }, arms: { L: [.12, .44, 'grip', 0, 'front'], R: [.3, .62, 'relax', 0, 'front'] } });
    k.sfx('hiss', e + .05, .6);
  });
  // 18 "Sie lacht." Schwenk. "Opa nicht."
  S([10, 'lacht'], 'garten_a', { fahrt: 'garten_p5', off: .1 }, k => {
    const o = k.w('Opa'); k.weg([[0, 0], [o - .2, .02, 'lin'], [o + .4, 1, 'io']]); k.schaerfe(3.2, 5);
    k.actor('becker', { welt: [1.0, .05], zu: GO, ruhig: true, emo: 'laugh', lean: [[0, -6], [.25, 6, 'io'], [.5, -1], [.75, 5], [1.0, 0], [1.3, 4], [1.6, 0]], arms: { L: [-.25, .6, 'open', 0, 'front'], R: [-.25, .55, 'open', 0, 'front'] } });
    opa(k, { welt: GO, blick: -72, sp: PARTY, noblink: true, look: [[0, .9, -.3], [o + .55, .9, -.3], [o + .63, 0, .05]], hold: { L: { p: 'opa_muffin', s: .62, y: -10, f: 0 } }, arms: SCHOSS });
    k.sfx('laugh', .1, .8);
  });
};
