// Kapitel 2 - Wohnzimmer, Version 2. Fahrten: sets/fahrten/wohnzimmer.py woh1-woh15 (Ansicht a).
// Welt: Sofa hinten links (Vorderkante y 1.27), Fenster hinten rechts mit Opa, niedriger Tisch rechts vorn, Teppich in der Mitte.
module.exports = (S, { P, EASE, kf, shape, line, rr, ell, smooth, col, INK }) => {
  // ---------- Requisiten ----------
  P.reg('woh_kanne', (c, o) => P.draw(c, 'jug', o)); // Ursprung = Boden der Kanne
  P.reg('woh_tropfen', (c, o) => { const n = o.n || 4; for (let i = 0; i < n; i++) { const a = i * 2.4 + (o.seed || 0), r = i ? 40 + (i * 37 % 60) : 0, q = 30 - i * 3.4; shape(c, ell(Math.cos(a) * r, Math.sin(a) * r, q, q * (1 + .16 * (i % 3))), '#ffffff', { lw: 7, shW: 10 }); } });
  P.reg('woh_klotz', (c, o) => { shape(c, rr(-30, -60, 60, 60, 9), o.color || '#ff5d73', { lw: 8, shW: 14 }); shape(c, rr(-15, -45, 30, 30, 6), 'rgba(255,255,255,.75)', { lw: 5, sh: false }); });
  // Milch auf dem Kopf: Haube und Bahnen, die langsam laufen (o.u 0..1)
  P.reg('woh_milchkopf', (c, o) => { const u = o.u === undefined ? 1 : o.u; shape(c, smooth([[-104, -18], [-96, -62], [-40, -92], [30, -94], [92, -64], [106, -16], [84, 30 + 52 * u], [66, 24 + 10 * u], [38, 2], [14, 24 + 84 * u], [-8, 18], [-40, 4], [-62, 26 + 66 * u], [-84, 22]]), '#ffffff', { lw: 8, shW: 20 }); });

  // ---------- Stellung ----------
  const ruhig = true, SITZ = [-.55, .15], SOFA = [-.95, 1.0], MA = [-1.95, .15], M2 = [-1.62, -.28], PA = [.25, .6], P2 = [.55, .45], PB = [.2, .22], OPA = [2.0, 1.55], TZ = .46, KE = [.52, -.38];
  const KEKS = { p: 'cookie', s: 1.25, y: -14 };
  const BAL = { L: [.72, .42, 'relax'], R: [.72, .36, 'relax'] };
  const TASSE = { L: { p: 'cup' } }, SCHOSS = { L: [-.12, .5, 'grip', 0, 'front'], R: [.3, .62, 'relax', 0, 'front'] };
  const opa = (k, o = {}) => { k.actor('opa', { welt: OPA, blick: 232, ruhig, free: false, emo: 'deadpan', look: [0, .3], hold: TASSE, arms: SCHOSS, ...o }); };
  // Easter Egg: in der Pause dampft nur Opas Kaffee weiter
  const dampf = (k, o = {}) => k.prop('steam', { welt: [OPA[0] - .2, OPA[1] - .12], hoch: .78, s: 1.0, free: true, schatten: 0, ...o });
  const tisch = (k, o = {}) => { k.prop('cake', { welt: [1.52, -.46], hoch: TZ, s: .62, squash: o.squash || 0, schatten: 0 }); k.prop('cookies', { welt: [1.14, -.6], hoch: TZ, s: .72, n: o.n === undefined ? 5 : o.n, schatten: 0 }); };
  const gabel = { R: { p: 'fork', y: -40, s: 1.25 } }, GABEL = { R: [-.02, .12, 'grip', 0, 'front'], L: [.2, .8, 'relax'] };
  const kanne = (o = {}) => c => { c.save(); c.translate(o.x || 0, o.y === undefined ? -168 : o.y); c.rotate((o.rot || 0) * Math.PI / 180); c.translate(0, -58); P.draw(c, 'jug', {}); c.restore(); };
  const mama = (k, o = {}) => { const w = Math.sin(k.t * 2.1) * 4; return k.actor('mama', { welt: MA, blick: -62, ruhig, emo: 'neutral', look: [0, -.7], arms: { L: [.55, .5, 'open'], R: [.55, .46, 'open'] }, tilt: -w * .5, overHead: kanne({ rot: w }), ...o }); };
  const papa = (k, o = {}) => k.actor('papa', { welt: PA, blick: 205, ruhig, emo: 'neutral', arms: GABEL, hold: gabel, look: [0, .2], ...o });
  const kind = (k, o = {}) => k.actor('du1', { welt: SOFA, ruhig, emo: 'neutral', arms: BAL, legs: 'oneleg', rot: Math.sin(k.t * 2.7) * 2, lean: Math.sin(k.t * 2 + 1) * 3, ...o });
  const huepf = (k, L) => { let w = L[0][2], y = 0, c = 0; for (const [a, d, v, n, h] of L) { const u = (k.t - a) / d; if (u >= 0) { const q = Math.min(1, u); w = [v[0] + (n[0] - v[0]) * q, v[1] + (n[1] - v[1]) * q]; if (u < 1) y = 4 * h * q * (1 - q); } c = Math.max(c, kf([[a - .14, 0], [a - .02, .8], [a + .05, 0], [a + d, 0], [a + d + .07, .6, 'out'], [a + d + .24, 0]], k.t)); } return { welt: w, crouch: c, dy: -y * k.p3(w).ppm }; };
  // Was in der Luft haengt. f = 1: Endlage der Pause; f < 1: Flug dorthin
  const luft = (k, f = 1, nurHund) => {
    if (!nurHund) {
    k.prop('jug', { welt: [-1.62 + .95 * f, -.28 + .35 * f], hoch: 1.62 + .3 * Math.sin(f * 2.2), rot: 20 + 88 * f, s: 1.1, breit: .16 });
    k.prop('milk', { welt: [-1.3 + .95 * f, -.24 + .35 * f], hoch: 1.62 + .34 * Math.sin(f * 2.2), dir: 1, len: 250, k: Math.max(.05, f), s: 1, breit: .2 });
    k.prop('woh_tropfen', { welt: [-1.0 + 1.1 * f, -.1 + .25 * f], hoch: 1.5 + .45 * f, n: 5, s: .55, schatten: 0 }); }
    k.prop('dog', { welt: [.62 + .88 * f, -.62 + .12 * f], hoch: .1 + .7 * f, s: .85, mode: 'jump', breit: .3 });
  };
  const erschreckt = (k, o = {}) => { k.actor('mama', { welt: M2, zu: SOFA, ruhig, emo: 'joy', lean: -4, arms: { L: [.75, -.35, 'open'], R: [.6, -.5, 'point'] }, talk: 0, ...o.mama }); papa(k, { welt: P2, zu: SOFA, emo: 'neutral', ...o.papa }); };
  const mass = (k, a, b, u, h) => k.draw(c => { const e = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], n = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, q = p => [[p[0] + Math.cos(n) * h, p[1] + Math.sin(n) * h], [p[0] - Math.cos(n) * h, p[1] - Math.sin(n) * h]]; for (const [w, f] of [[15, INK], [7, '#ffd23e']]) { line(c, [a, e], w, f); line(c, q(a), w, f); line(c, q(e), w, f); } }, true);

  // 1 Lange Fahrt am Spielzeug vorbei zum Kind. Es haelt den eigenen Fuss fuer einen Fremden.
  S(1, 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh1' }, k => {
    const e = k.w('eins') - .1; k.trans('iris', .5); k.mood('gemuetlich'); k.weg([0, .82, 'aus']); k.schaerfe(2.7, 6); k.sfx('pop', e, .7);
    k.actor('du1', { welt: SITZ, zu: [-1.3, -1.6], ruhig, legs: 'sitfloor', arms: 'lap', emo: [[0, 'curious'], [2.2, 'neutral']], look: [[0, .3, .9], [1.7, .3, .9], [1.85, 0, 0]], pitch: [[0, 1.2], [1.7, 1.2], [2.1, 0, 'io']] });
    k.prop('woh_klotz', { welt: [-.92, -.08], s: .5, color: '#4db4ff' }); k.prop('woh_klotz', { welt: [-.2, -.2], s: .5, color: '#ffd23e' });
    k.text('1 Jahr alt', { at: [1330, 300], size: 92, t0: e, t1: e + 1.2, color: '#ffd23e', rot: -2 });
  });
  // 2 Nah, still. "mit vierzehn"
  S([1, 'Was'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh1' }, k => {
    const v = k.w('vierzehn'); k.weg(1); k.schaerfe(1.8, 9);
    k.actor('du1', { welt: SITZ, blick: [[0, 196], [k.w('kostet') - .1, 196], [k.w('kostet') + .3, 222, 'io']], ruhig, legs: 'sitfloor', arms: 'lap', emo: [[0, 'neutral'], [v + .05, 'deadpan']], look: [[0, -.5, .1], [.35, -.5, .1], [.45, 0, 0]], tilt: [[0, 0], [k.w('kostet') - .1, 0], [k.w('kostet') + .25, 9, 'io']], noblink: k.t > v });
  });
  // 3 Totale: Sonntag
  S(2, 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh2' }, k => {
    k.weg([0, .6, 'lin']); k.sfx('door', 0, 0); opa(k); mama(k); papa(k); tisch(k);
    k.actor('du1', { welt: SITZ, blick: -60, ruhig, legs: 'sitfloor', arms: 'lap', look: [.4, 0] });
    k.prop('dog', { welt: [[0, .1, -1.35], [k.d, .75, -1.2, 'lin']], s: .8, mode: 'run', sp: .3, breit: .3 });
  });
  // 4 Mama. Die Kanne steht auf ihrem Kopf, und sie ist sehr zufrieden damit.
  S([2, 'Mama'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh3' }, k => {
    const w = k.kf([[0, -3], [.45, 5, 'io'], [1.0, -7, 'io'], [1.5, 3, 'io']]); k.weg(0); k.schaerfe(2.2, 6); k.sfx('creak', .4, .3);
    mama(k, { blick: -18, tilt: -w * .7, overHead: kanne({ rot: w * 1.3 }), look: [[0, 0, -1], [1.1, 0, -1], [1.2, 0, 0]], noblink: true });
  });
  // 5 Papa und eine viel zu volle Gabel
  S([2, 'Papa'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh4' }, k => {
    const z = k.w('zu'), v = k.w('volle'); k.weg([0, 1, 'lin']); k.schaerfe(1.9, 7); k.sfx('plopp', v + .45, .5);
    papa(k, { blick: 188, noblink: k.t < .9, arms: { R: [-.02, k.kf([[0, .42], [.7, .12, 'io']]), 'grip', 0, 'front'], L: [.2, .8, 'relax'] }, look: [[0, .3, .5], [z + .1, .3, .3]], emo: [[0, 'neutral'], [v + .5, 'deadpan']] });
    const b = v + .15; if (k.t > b) k.prop('woh_brocken', { welt: [PA[0] - .2, PA[1] - .28], hoch: Math.max(.03, .98 - 4.9 * (k.t - b) ** 2), s: .5 });
  });
  P.reg('woh_brocken', c => shape(c, smooth([[-26, 4], [-14, -30], [18, -34], [32, -4], [8, 12]]), '#f2b35a', { lw: 7, shW: 12 }));
  // 6 An der Lampe vorbei zu Opa
  S([2, 'und'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh5' }, k => {
    const f = k.w('Fenster'); k.weg([0, .85, 'sanft']); k.schaerfe(2.0, 6); k.sfx('sip', k.w('Kaffee'), .3);
    opa(k, { blick: 258, hold: { L: { p: 'cup', steam: 1 } }, kopf: [[0, 0], [f - .1, 0], [f + .35, 14, 'io']], look: [[0, 0, .6], [f - .2, 0, .6], [f - .1, -.6, 0]] });
  });
  // 7 Das Sofa: erst die Haende, dann der Rest
  S(3, 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh6' }, k => {
    k.weg([0, .45, 'lin']); k.schaerfe(1.9, 6); k.sfx('streng', .5, .5); k.sfx('creak', 1.0, .3);
    k.actor('du1', { welt: SOFA, blick: 118, ruhig, legs: [[0, 'kneel'], [.75, 'crouch'], [1.45, 'stand']], arms: { L: [.25, -.5, 'grip', 0, 'front'], R: [.3, -.45, 'grip', 0, 'front'] }, lean: [[0, -8], [.8, -14], [1.5, -2, 'io']], emo: 'strain', pitch: -.4 });
  });
  // 8 "Du stehst." Totale: niemand hat es gesehen
  S([3, 'Du', 2], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh2' }, k => {
    k.weg(1); opa(k); mama(k, { look: [0, -.8] }); papa(k); tisch(k); k.sfx('ding', k.w('stehst'), .5);
    kind(k, { legs: 'stand', blick: -58, rot: 0, lean: Math.sin(k.t * 3.4) * 4 }); k.prop('dog', { welt: [.62, -1.05], s: .8, mode: 'sit', breit: .3 });
  });
  // 9 "Zum allerersten Mal."
  S([3, 'Zum'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh6' }, k => {
    k.weg([.5, 1, 'lin']); k.schaerfe(1.5, 8);
    kind(k, { legs: 'stand', blick: -18, rot: 0, lean: Math.sin(k.t * 3) * 3, look: [[0, -.4, .9], [.55, -.4, .9], [.65, 0, 0]], pitch: [[0, 1.2], [.55, 1.2], [.85, 0, 'io']], emo: [[0, 'neutral'], [.85, 'smug']], noblink: k.t > .6 });
  });
  // 10 Mama ruft; die Kanne bleibt nicht unbeteiligt
  S(4, 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh3' }, k => {
    const w = k.kf([[0, 0], [.35, -10, 'io'], [.8, 9, 'io'], [1.45, -13, 'io']]); k.weg([.3, 1, 'lin']); k.schaerfe(2.2, 6); k.sfx('creak', .3, .4);
    mama(k, { blick: [[0, -30], [.12, -30], [.45, 12, 'io']], look: [0, .2], emo: 'joy', tilt: -w * .4, overHead: kanne({ rot: w }), arms: { L: [.55, .4, 'open'], R: [.75, -.1, 'point'] } });
  });
  // 11 Vom Sofa aus: jetzt gucken alle
  S([4, 'Guckt'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh7' }, k => {
    const w = k.kf([[0, -10], [.5, 12, 'io'], [1.1, -16, 'io'], [1.8, 20, 'in']]), v = (a, d) => [[0, a], [d, a], [d + .35, SOFA, 'io']]; k.weg([0, .45, 'lin']); k.schaerfe(2.4, 4); tisch(k); k.sfx('swish', .35, .5);
    k.actor('mama', { welt: M2, zu: SOFA, ruhig, emo: 'joy', overHead: kanne({ rot: w }), tilt: -w * .3, arms: { L: [.6, .4, 'open'], R: [.72, -.2, 'point'] } });
    papa(k, { welt: PB, noblink: true, zu: v([-.4, -1.4], .3), look: [0, .2] }); k.prop('dog', { welt: [.72, -1.2], s: .8, mode: 'sit', breit: .3 });
    kind(k, { legs: 'stand', arms: 'down', rot: 0, blick: -72, lean: Math.sin(k.t * 3) * 3 });
  });
  // 12 Stolz, soweit das bei diesem Gesicht zu erkennen ist
  S(5, 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh6' }, k => {
    const s = k.w('stolz'); k.weg(1); k.schaerfe(1.5, 8);
    kind(k, { legs: 'stand', blick: -108, rot: 0, lean: [[0, 0], [s, 0], [s + .3, 5, 'io']], arms: [[0, BAL], [s - .1, 'hips']], emo: [[0, 'neutral'], [s, 'smug']], pitch: [[0, 0], [s, 0], [s + .3, -.7, 'io']], noblink: k.t > s - .2 });
  });
  // 13 Totale: das Bein geht hoch, die Kanne auch, der Hund auch. Pause.
  const WL = [960, 540], welle = (k, w) => { const p = k.p3(w); WL[0] = p.x; WL[1] = p.y; return WL; };
  S([5, 'du', 2], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh2', off: .05 }, k => {
    const h = k.w('hebst') + .16, f = Math.min(1, k.t / h); k.freeze([[h, 99]], { from: welle(k, SOFA) }); k.weg([0, .7, 'lin']); k.sfx('whoosh', .05, .6); k.sfx('bark', 0, .4);
    opa(k); if (k.t > h) dampf(k); tisch(k); erschreckt(k); luft(k, f);
    kind(k, { blick: -55, legs: [[0, 'stand'], [h - .2, 'oneleg']], rot: k.t > h ? Math.sin(k.t * 2.7) * 2 : 0 });
  });
  // 14 Lange Fahrt durch die stehende Welt, an der Milch vorbei
  S(6, 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh8' }, k => {
    k.freeze(true); k.weg([[0, 0], [k.d, 1, 'lin']]); opa(k); dampf(k); tisch(k); erschreckt(k); luft(k);
    k.prop('woh_tropfen', { welt: [-1.35, -1.35], hoch: 1.42, n: 4, s: .5, schatten: 0 }); k.prop('woh_tropfen', { welt: [-.62, -1.2], hoch: 1.6, n: 5, s: .5, seed: 2, schatten: 0 }); k.prop('woh_tropfen', { welt: [.1, -1.3], hoch: 1.3, n: 3, s: .5, seed: 4, schatten: 0 });
    kind(k, { blick: [[0, -55], [1.2, -55], [1.7, -84, 'io']], look: [[0, 0, 0], [.5, 0, 0], [.6, .3, -.9], [2.0, .3, -.9], [2.1, .6, -.3]], pitch: [[0, 0], [.55, 0], [.9, -1, 'io']] });
  });
  // 15 Der Hund auch
  S([7, 'Der', 2], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh9' }, k => { k.freeze(true); k.weg([0, .3, 'lin']); k.schaerfe(1.9, 6); tisch(k); luft(k, 1, true); opa(k); dampf(k); });
  // 16 Quer durchs Zimmer, die Kamera faehrt tief mit
  const WEG = [SOFA, [-.85, .35], [-.55, -.35], [-.1, -.62], [.3, -.6], KE];
  S([7, 'Du'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh10' }, k => {
    const n = .36, a = .1; k.freeze(true); k.weg([[0, 0], [k.d, 1, 'lin']]); erschreckt(k); luft(k); tisch(k); opa(k); dampf(k);
    for (let i = 0; i < 5; i++) k.sfx('hop', a + i * n, .7);
    const q = Math.max(0, Math.min(4, Math.floor((k.t - a) / n))), v = WEG[q], z = WEG[q + 1];
    kind(k, { ...huepf(k, WEG.slice(1).map((p, i) => [a + i * n, n, WEG[i], p, .13])), blick: Math.max(-70, Math.min(40, Math.atan2(z[1] - v[1], z[0] - v[0]) * 180 / Math.PI)), look: [.4, 0], rot: 0 });
  });
  // 17 Keksteller
  S([7, 'bis'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh9', off: .1 }, k => {
    const g = .5; k.freeze(true); k.weg([.4, .8, 'lin']); k.schaerfe(1.7, 6); tisch(k, { n: k.t > g ? 4 : 5 }); luft(k, 1, true); opa(k); dampf(k); k.sfx('plopp', g, .5);
    kind(k, { welt: KE, blick: 0, look: [.4, 0], arms: [[0, BAL], [g - .25, { L: [.95, .1, 'grip', 0, 'front'], R: [.6, .4, 'relax'] }], [g + .35, { L: [.3, .2, 'grip', 0, 'front'], R: [.6, .4, 'relax'] }]], hold: k.t > g ? { L: KEKS } : undefined, noblink: true });
  });
  // 18 "und setzt dich auf den Hintern" - und die Welt geht weiter
  S([7, 'setzt'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh15', off: -.02 }, k => {
    const z = k.w('Hintern') + .1; k.freeze([[-9, z]], { from: welle(k, KE) }); k.weg(0); k.schaerfe(1.0, 8); k.sfx('thud', z, .7); k.shake(z, .15, 4);
    kind(k, { welt: KE, blick: 58, legs: [[0, 'oneleg'], [z - .22, 'sitfloor']], rot: k.t < z - .2 ? Math.sin(k.t * 2.7) * 2 : 0, lean: 0, arms: [[0, BAL], [z, 'eat']], hold: { R: KEKS }, noblink: true, look: [[0, 0, .6], [z + .1, 0, .6], [z + .2, 0, 0]], crouch: k.kf([[z - .02, 0], [z + .05, .6, 'out'], [z + .3, 0]]) });
  });
  // 19 Die Milch landet auf Papa. Die Gabel bleibt, wo sie ist.
  S(8, 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh4' }, k => {
    const a = k.w('Papa') + .05, u = k.p01(a, a + 1.0, 'out'); k.weg(.7); k.schaerfe(1.8, 6); k.shake(a, .25, 9); k.sfx('splat', a, .9); k.sfx('whoosh', a - .45, .5); k.sfx('plopp', a + .8, .3);
    papa(k, { welt: PA, blick: 276, look: [[0, .2, .2], [a - .4, .2, .2], [a - .3, 0, -1], [a + .1, 0, 0]], emo: [[0, 'neutral'], [a, 'deadpan']], noblink: true, crouch: k.kf([[a, 0], [a + .06, .5, 'out'], [a + .3, 0]]), overHead: k.t > a ? c => { c.translate(0, -78); P.draw(c, 'woh_milchkopf', { u }); } : undefined });
    if (k.t < a && k.t > a - .62) { const f = EASE.in(Math.max(0, Math.min(1, (k.t - a + .6) / .6))); k.prop('milk', { welt: [PA[0] - .75 + .7 * f, PA[1] - .1], hoch: 2.25 - .55 * f, dir: 1, len: 260, k: 1, s: 1, schatten: 0 }); }
    const p = k.p3(PA[0], PA[1], 1.72); k.fx('burst', { x: p.x, y: p.y, t0: a, n: 22, shape: 'drop', colors: ['#ffffff', '#eef4ff'], v: 620 });
  });
  // 20 Der Hund landet auf der Torte. Das Kind kaut.
  const kindSitzt = (k, o = {}) => k.actor('du1', { welt: KE, blick: -50, ruhig, legs: 'sitfloor', arms: 'eat', hold: { R: KEKS }, emo: 'neutral', ...o });
  S([8, 'Der'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh9' }, k => {
    const b = k.w('Torte') + .06, u = Math.max(0, Math.min(1, (k.t - b + .5) / .5)); k.weg([.3, 1, 'lin']); k.schaerfe(1.8, 6); k.shake(b, .3, 12); k.sfx('splat', b, 1); k.sfx('bark', b + .35, .4);
    opa(k); tisch(k, { squash: k.t > b ? .66 : 0, n: 4 });
    k.prop('dog', { welt: [.72 + .78 * Math.min(1, k.t / b), -.5], hoch: k.t < b ? .22 + .3 * k.t / b + .5 * Math.sin(k.t / b * 3.1) : .52 - .02 * k.p01(b, b + .15), s: .85, mode: k.t < b ? 'jump' : 'sit', breit: .3 });
    kindSitzt(k, { blick: [[0, -50], [b + .1, -50], [b + .45, 12, 'io']], look: [[0, 0, 0], [b, 0, 0], [b + .08, .6, -.3]], noblink: k.t > b - .2 });
    const p = k.p3(1.5, -.5, .6); k.fx('burst', { x: p.x, y: p.y, t0: b, n: 24, shape: 'drop', colors: ['#ff8fb1', '#f7c98a', '#ffffff'], v: 720 });
  });
  // 21 Papa stellt eine berechtigte Frage
  S(9, 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh11' }, k => {
    const d = k.w('drüben') - .1; k.weg([0, 1, 'lin']); k.schaerfe(2.1, 6);
    papa(k, { welt: PA, blick: [[0, -38], [d - .3, -38], [d + .1, -142, 'io']], emo: 'deadpan', look: [[0, 0, .5], [d - .4, 0, .5], [d - .3, -.6, 0]], arms: [[0, GABEL], [d - .15, { R: [.12, .3, 'grip', 0, 'front'], L: [.98, -.05, 'point'] }]], overHead: c => { c.translate(0, -78); P.draw(c, 'woh_milchkopf', { u: 1 }); } });
  });
  // die Lage danach
  const danach = (k, o = {}) => { papa(k, { welt: PA, zu: [-.95, 1.0], emo: 'deadpan', overHead: c => { c.translate(0, -78); P.draw(c, 'woh_milchkopf', { u: 1 }); }, ...o.papa }); k.actor('mama', { welt: M2, zu: KE, ruhig, emo: 'neutral', arms: 'hips', look: [0, .2], ...o.mama }); tisch(k, { squash: .66, n: 4 }); k.prop('dog', { welt: [1.5, -.5], hoch: .5, s: .85, mode: 'sit', breit: .3 }); k.prop('jug', { welt: [-1.0, -.55], hoch: .13, rot: 96, s: 1.1, breit: .2 }); };
  // 22 Durchs Durcheinander zu Opa
  S(10, 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh12' }, k => {
    k.weg([[0, 0], [k.d, .92, 'sanft']]); danach(k); kindSitzt(k, { blick: 60 }); opa(k, { hold: { L: { p: 'cup', steam: 1 } }, zu: KE, look: [0, .3], noblink: true });
  });
  // 23 Er hebt die Tasse
  const HOCH = (k, h) => { const y = k.kf([[0, .5], [h, .5], [h + .5, .445, 'io']]); return { L: [-.12, y, 'grip', 0, 'front'], R: [.3, .62, 'relax', 0, 'front'] }; };
  S([10, 'Er'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh12' }, k => {
    const h = k.w('hebt') + .25; k.weg(1); k.schaerfe(2.4, 5); opa(k, { hold: { L: { p: 'cup', steam: 1 } }, blick: 196, look: [0, .3], arms: HOCH(k, h), noblink: true });
  });
  // 24 Zwei Zentimeter
  S([10, 'Zwei'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh13' }, k => {
    const z = k.w('Zwei'); const h = z + .1; k.weg(0); k.sfx('tick', h, .8);
    opa(k, { hold: { L: { p: 'cup', steam: 1 } }, zu: KE, look: [0, .3], arms: HOCH(k, h), noblink: true });
    const p = k.p3(OPA[0], OPA[1], .74), X = p.x + 300; mass(k, [X, p.y + 34], [X, p.y - 20], k.p01(h, h + .5, 'io'), 30); k.text('2 cm', { at: [X + 150, p.y + 8], size: 84, t0: h + .3, color: '#ffd23e' });
  });
  // 25 "Nur fuer dich." Das Kind hebt den Keks. Zwei Zentimeter. Und will wieder aufstehen.
  S([10, 'Nur', 2], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh15' }, k => {
    const y = k.kf([[0, .3], [.3, .3], [.6, .22, 'io']]); k.weg([.0, .3, 'lin']); k.schaerfe(1.0, 8);
    kindSitzt(k, { blick: 58, look: [.2, -.4], pitch: -.4, arms: { L: [.3, .7, 'relax'], R: [.1, y, 'grip', 0, 'front'] }, noblink: true });
  });
  // 26 Opa spricht
  S(11, 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh5', off: -.02 }, k => {
    k.weg([.85, 1, 'lin']); k.schaerfe(2.2, 7); opa(k, { hold: { L: { p: 'cup', steam: 1 } }, zu: [.4, -.2], look: [0, .3], arms: SCHOSS, noblink: k.t < 1.2 });
  });
  // 27 Ueber seine Schulter: Das Kind war schon wieder halb oben. Es setzt sich.
  S([11, 'Kind'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh14', off: .42 }, k => {
    const p = .62; k.weg([0, .7, 'lin']); k.schaerfe(2.9, 5); k.sfx('thud', p + .1, .6);
    danach(k); k.actor('du1', { welt: KE, zu: OPA, ruhig, legs: [[0, 'crouch'], [p, 'sitfloor']], arms: [[0, BAL], [p + .1, 'eat']], hold: { R: KEKS }, emo: 'neutral', look: [0, -.4], noblink: true, crouch: k.kf([[p + .02, 0], [p + .1, .6, 'out'], [p + .35, 0]]) });
    opa(k, { zu: KE, hold: TASSE, weich: 2 });
  });
  // 28 "Das ist das Erste, was er je zu dir sagt." Alle schweigen darueber.
  S(12, 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh2' }, k => {
    const v = k.w('sagt') - .2; k.weg([.2, .8, 'lin']); danach(k, { papa: { zu: [[0, KE], [v, KE], [v + .45, OPA, 'io']] }, mama: { zu: [[0, KE], [v + .15, KE], [v + .55, OPA, 'io']] } });
    opa(k, { hold: { L: { p: 'cup', steam: 1 } }, zu: KE, noblink: true }); kindSitzt(k, { zu: OPA, look: [0, -.3] });
  });
  // 29 "Ab jetzt sagt er es jeden Tag."
  S([12, 'Ab'], 'wohnzimmer_a', { fahrt: 'wohnzimmer_woh15' }, k => {
    const j = k.w('jeden'); k.weg([.4, 1, 'lin']); k.schaerfe(1.0, 9);
    kindSitzt(k, { blick: 58, emo: [[0, 'neutral'], [j, 'deadpan']], look: [[0, .4, -.5], [j - .1, .4, -.5], [j, 0, 0]], pitch: [[0, -.4], [j, -.4], [j + .3, 0, 'io']], noblink: k.t > j - .3 });
  });
};
