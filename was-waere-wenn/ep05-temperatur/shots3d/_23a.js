// Kapitel 23 nacht, erste Haelfte: Saetze 1 bis 22. Sitzhaltungen aus _23.js. Rueckblende: junger Papa (papa0 warm, papa0b blaue Hand), DU als Baby.
const _h = require('./_h'), _s = require('./_23'), _d = require('./_d');
const R = require('../../engine/rig'), CAST = require('./../cast');
module.exports = (S, T) => {
  const H = _h(S, T), D = _d(H), Q = _s(H, T), GRAU = [.86, .88, 1], TAG = [1, .98, .94];
  D.mitTafel(H); // volles Tafelbild hinter den Figuren
  const sitz = (at, f, o, m = {}, extra) => H.S(at, 'klasse.' + f, k => { const r = Q.sitzen(k, f, typeof o === 'function' ? o(k) : o); if (extra) extra(k, r); }, { weg: .5, ...m });
  const FAHR = [0, 1, 'lin']; // echte Fahrt auf n14_e5d, n14q_e5d, n15_e5d, n16_e5d
  const STURM = k => H.schnee(k, { waagrecht: 1, n: 34, staerke: .8, richtung: 1 });
  const gross = (k, o) => H.mitLicht(k, .75, () => H.gross(k, 'e5_thermo', { x: 960, y: 540, s: 1.95, ...o }));
  // ---------- Rueckblende ----------
  const STUMM = { talk: 0, sp: { shoes: '#4a2f22', sole: '#3d261b' } }; // er erzaehlt aus dem Off, der junge Papa bewegt den Mund nicht
  const morgen = (k, u, a = .5) => k.draw(c => { u = Math.max(0, Math.min(1, u)); if (!u) return; const A = c.globalAlpha, f = (art, st, al) => { c.globalCompositeOperation = art; const g = c.createLinearGradient(0, 0, 0, 1080); st.forEach((x, i) => g.addColorStop(i / (st.length - 1), x)); c.globalAlpha = A * u * al; c.fillStyle = g; c.fillRect(-200, -200, 2320, 1480); }; // hellt auf, ohne den Kontrast wegzuwaschen
    f('color-dodge', ['#a08a68', '#8f7050', '#7a5c44'], a * 1.6); f('screen', ['#ffcf94', '#c98a5c', '#4a2c24'], a * .7); });
  const flocken = k => { const e = [[-.56, 1.16], [.76, 1.16], [.76, 2.2], [-.56, 2.2]].map(([x, z]) => k.p3(x, 2.55, z)); k.draw((c, t) => { c.beginPath(); e.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.clip(); c.fillStyle = '#ffffff'; const X = e[0].x, B = e[1].x - X, Y = e[3].y, HO = e[0].y - Y; for (let i = 0; i < 46; i++) { c.globalAlpha = .8; c.beginPath(); c.arc(X + ((T.rnd(i) * 1.2 - t * .35 * (1 + T.rnd(i + 9))) % 1 + 1) % 1 * B, Y + (T.rnd(i + 30) + t * .25) % 1 * HO, 3 + 4 * T.rnd(i + 60), 0, 7); c.fill(); } }); };
  const stand = (k, n, o = {}) => H.A(k, n, [.3, 1.98], -112, { hell: .75, ...STUMM, look: [-.1, .8], ...o }); // hinter dem Gitterbett
  const liegt = (k, n, o = {}) => H.A(k, n, [.0, 1.6, .74], -90, { rot: 82, legs: 'sitfloor', arms: 'down', schatten: 0, hell: .75, emo: 'sleep', tiefe: .16, ...o, sp: KLEIN }); // Kopf rechts auf dem Kissen
  const KLEIN = { dims: { h: .6 } }; // passt samt Kopf ins Gitterbett
  const HAND = { L: [.18, .93, 'relax'], R: [.12, .42, 'relax', 0, 'front', undefined, .75] };
  const stirn = (k, n, o = {}) => { H.mitLicht(k, o.hell === undefined ? .6 : o.hell, () => { // liegt: Kopf rechts auf dem Kissen, Decke bis zum Hals
    k.actor(n, { at: [470, 760, 1000], ruhig: true, dreh: 0, kopf: 0, rot: 74, legs: 'sitfloor', arms: 'down', schatten: 0, shadow: 0, emo: 'sleep', ...o });
    k.draw(c => { c.translate(-78, 0); const p = q => { q.moveTo(-160, 660); q.bezierCurveTo(160, 520, 420, 470, 640, 520); q.bezierCurveTo(735, 560, 760, 720, 720, 900); q.lineTo(700, 1200); q.lineTo(-160, 1200); q.closePath(); }; T.shape(c, p, '#8fb6d8', { lw: 9, shW: 40 }); c.save(); c.beginPath(); p(c); c.clip(); for (const x of [90, 300, 510]) T.line(c, [[x, 480], [x - 30, 760], [x - 20, 1200]], 10, 'rgba(50,60,120,.2)'); T.line(c, [[600, 500], [690, 600], [672, 800], [640, 1200]], 60, '#f4f0e2'); c.restore(); }); }); };
  const blau = (k, zeiten, o = {}) => { // Papas blaue Hand auf der Stirn: zeiten = [[drauf, weg], ...]
    let u = 0; for (const [a, b] of zeiten) u = Math.max(u, Math.min(1, Math.max(0, (k.t - a + .22) / .22)) * (1 - Math.min(1, Math.max(0, (k.t - b) / .28)))); u = u * u * (3 - 2 * u);
    H.handruecken(k, { wer: 'papa', wert: 8, hell: .5, hoch: 430, x: 1125 + (1 - u) * 860, y: 575 - (1 - u) * 640, rot: -62 - (1 - u) * 14, aermel: '#c9573d', lang: 1700, ...o }); };

  // ========== 1: Ihr rutscht an der Tafel runter ==========
  sitz(1, 'n17', k => { const a = k.w('runter'), b = k.w('sitzt'), l = { legs: [[0, 'stand'], [b - .15, 'sitfloor']], crouch: [[0, 0], [k.w('rutscht') + .1, 0], [b - .15, 1.5, 'lin'], [b + .2, 0, 'lin']] }; return { papa: l, du: l, faeust: { ei: 1 } }; }, { weg: [0, .5, 'lin'], mood: 'gemuetlich', trans: ['dissolve', .3] }, k => { const b = k.w('sitzt'), p = k.p3(-.7, 2.95, 0); STURM(k); k.sfx('wind', 0, .4); k.sfx('swish', k.w('Tafel'), .15); k.sfx('thud', b, .18); k.fx('dust', { x: p.x, y: p.y, t0: b }); });
  sitz([1, 'Solange'], 'n13', { papa: { look: [-.5, 0] }, du: { emo: 'tired' } }, { weg: [0, .4, 'lin'] });
  sitz([1, 'nicht'], 'n16', k => ({ du: { emo: [[0, 'sleep'], [k.w('einschlafen') + .25, 'surprised'], [k.w('einschlafen') + .8, 'deadpan']], pitch: [[0, .35], [k.w('einschlafen') + .2, .35], [k.w('einschlafen') + .4, 0]] } }));
  sitz([1, 'Nach'], 'n14_e5d', { papa: { look: [.6, .7] }, du: { look: [-.5, .7] } }, { weg: FAHR });
  sitz([1, 'loslassen'], 'n14', {}, { cam: [860, 845, 2.3] });
  sitz([1, 'frierst'], 'n13', { du: { look: [0, .9] } }, { weg: .4, cam: [1060, 900, 2.3] }, k => k.sfx('shiver', k.w('Ei'), .15));
  sitz([1, 'Aber'], 'n18', { du: { ort: [-.62, 3.12] } }, { weg: .5 }, k => STURM(k));
  sitz([1, 'musst'], 'n16_e5d', k => ({ du: { emo: [[0, 'tired'], [k.w('Sonst'), 'deadpan']], look: [[0, .1, .3], [k.w('Sonst'), .1, .3], [k.w('Sonst') + .25, -.8, .1]] } }), { weg: FAHR });

  // ========== 2 bis 5 ==========
  sitz(2, 'n15_e5d', { papa: { emo: 'calm', look: [0, 0] } }, { weg: FAHR });
  sitz(3, 'n16', k => ({ du: { emo: [[0, 'shocked'], [k.w('Da') + .1, 'deadpan']], look: [-.7, 0] } }), {}, k => k.sfx('gasp', .05, .2));
  sitz(4, 'n14', { papa: { emo: 'smug', look: [0, 0], noblink: true }, du: { look: [-.8, -.1], noblink: true } });
  sitz(5, 'n13', { papa: { look: [.2, .8] }, du: { look: [-.7, 0] } }, { weg: [.4, .9, 'lin'] });

  // ========== 6: vier Monate, einundvierzig Fieber ==========
  sitz(6, 'n15', { papa: { look: [-.4, .1] } }, { mood: 'ruhig', cam: [860, 500, 1.1] });
  H.S([6, 'Monate'], 'kueche.r1', k => { stand(k, 'papa0', { arms: HAND }); liegt(k, 'du1f'); }, { weg: [0, .4, 'lin'], cam: [860, 560, 1.2], trans: ['dissolve', .3] });
  H.S([6, 'Einundvierzig'], 'kueche.r5', k => { stirn(k, 'du1f', { emo: 'sad' }); H.thermo(k, { wert: 41, rad: 0, t0: .05, hoch: 520, y: 430, x: 1640 }); }, { weg: .5 });
  H.S([6, 'Schnee'], 'kueche.r6', k => { flocken(k); const t = k.w('Arzt'); H.A(k, 'papa0', [.3, 1.98], [[0, 60], [t, 60], [t + .75, -108]], { hell: .75, ...STUMM, emo: 'worried', look: [0, .4] }); }, { weg: [0, .5, 'lin'] });

  // ========== 7, 8: das Ding aus dem Kuehlschrank ==========
  const ding = (k, o = {}) => { const f = stand(k, 'papa0', { look: [.2, .7], arms: H.HALTEN('R', .3), hold: { R: { p: 'e5_thermo', s: .34, wert: 37, y: -20 } }, ...o }); return f; };
  H.S(7, 'kueche.r6', k => ding(k), { weg: [.3, .8, 'lin'] });
  H.S([7, 'aus'], 'kueche.r6', k => ding(k, { look: [.8, .2] }), { weg: .8, cam: [1500, 560, 1.5] });
  H.S([7, 'dreh'], 'kueche.r6', k => { const a = k.w('dran'); gross(k, { wert: [[0, 37], [a + .05, 37], [a + .051, 8]], rad: [[0, 0], [a, 0], [a + .12, 150, 'lin']], wackel: [[a, 0], [a + .1, 5, 'lin'], [a + .2, -3, 'lin'], [a + .3, 0, 'lin']] }); k.sfx('click', a, .5); }, { weg: .5, scharf: [.2, 9] });
  H.S([7, 'meine'], 'kueche.r6', k => { const a = k.w('Hand') + .1; H.handruecken(k, { wer: 'papa', wert: [[0, 37], [a, 8, .5]], hell: .6, zahl: k.t > a + .25, aermel: '#c9573d', x: 960, y: 600, hoch: 760 }); k.sfx('freeze', a, .3); }, { weg: .5, scharf: [.2, 9] });
  H.S(8, 'kueche.r6', k => { stand(k, 'papa0b', { look: [.9, .1], arms: { L: [.18, .93, 'relax'], R: [.1, .3, 'relax', 0, 'front', undefined, .7] } }); }, { weg: .9, cam: [1560, 480, 1.7] });
  sitz([8, '=Ich'], 'n15', { papa: { noblink: true, look: [0, 0] } });

  // ========== 9 bis 11 ==========
  sitz(9, 'n16_e5d', { du: { emo: 'annoyed', look: [-.7, 0] } }, { weg: FAHR });
  sitz(10, 'n14_e5d', { papa: { look: [0, .2] }, du: { look: [-.8, 0] } }, { weg: FAHR });
  H.S([10, 'Du'], 'kueche.r1', k => { const t = k.w('mal'); H.A(k, 'papa0b', [-.2, 2.02], -75, { hell: .75, ...STUMM, look: [.8, .6], arms: HAND }); H.A(k, 'du1f', [[0, [.12, 1.6, .67]], [t, [.12, 1.6, .67]], [t + .35, [.0, 1.6, .74], 'in']], -90, { sp: KLEIN, legs: 'sitfloor', arms: 'down', schatten: 0, hell: .75, emo: 'neutral', tiefe: .16, noblink: true, rot: [[0, 0], [.25, 0], [t + .35, 78, 'in']] }); k.sfx('plopp', t + .35, .3); }, { weg: .5, cam: [900, 560, 1.75] });
  H.S(11, 'kueche.r5', k => { stirn(k, 'du1f', { emo: [[0, 'sad'], [k.w('Hand') + .5, 'sleep']] }); blau(k, [[k.w('drauf'), k.w('weg')]]); }, { weg: .5, mood: 'ruhig' });
  H.S([11, 'Die'], 'kueche.r1', k => { stand(k, 'papa0b', { emo: 'tired', arms: { L: [.18, .93, 'relax'], R: [.3, .55, 'open', 0, 'front', undefined, .8] } }); liegt(k, 'du1f'); }, { weg: [.4, .9, 'lin'], cam: [860, 540, 1.3] });
  H.S([11, 'Ich'], 'kueche.r6', k => { const t = k.w('einschlafen'); stand(k, 'papa0b', { emo: [[0, 'sleep'], [t, 'shocked'], [t + .5, 'tired']], look: [0, .2], pitch: [[0, .6], [t - .05, .6], [t + .15, 0]] }); }, { weg: .5, cam: [1150, 460, 1.3], amb: GRAU });

  // ========== 12, 13: dann wurde es hell ==========
  H.S(12, 'kueche.r5', k => { morgen(k, (k.t - k.w('hell') + .4) / .9, .55); stirn(k, 'du1f', { emo: 'sleep', hell: 1, sp: { skin: '#e9b48a', blush: .5 }, e5: { fieber: 0 } }); H.messen(k, 37, { t0: k.w('siebenunddreißig') - .06, hoch: 520, y: 430, x: 1640 }); }, { weg: .5, amb: TAG, tint: '#ffe2c0', trans: ['dissolve', .35] });
  H.S(13, 'kueche.r6', k => { morgen(k, 1, .36); gross(k, { x: 600, y: 560, s: 1.6, wert: 37, rad: [[0, 0], [.15, 0], [.3, 150, 'lin']], wackel: [[.15, 0], [.25, 5, 'lin'], [.35, -3, 'lin'], [.45, 0, 'lin']] }); k.sfx('click', .2, .35); H.handruecken(k, { wer: 'papa', wert: 8, hell: 1, aermel: '#c9573d', x: 1200 + Math.sin(k.t * 41) * 1.6, y: 600 + Math.sin(k.t * 33 + 1) * 1.1, rot: Math.sin(k.t * 37) * .35, hoch: 720 }); }, { weg: .5, cam: [[0, 960, 540, 1], [1.8, 985, 550, 1.06, 'lin']], scharf: [.2, 9], amb: TAG, tint: '#ffe2c0' });

  // ========== 14 bis 16 ==========
  sitz(14, 'n13', { papa: { look: [.2, .8] }, du: { look: [-.6, .5] } }, { weg: [.5, .8, 'lin'] });
  sitz([14, 'drehen'], 'n15', { papa: { alpha: 0 }, laken: 0, faeust: 0, du: { alpha: 0 } }, { scharf: [.2, 9] }, k => { const W = [37, 200, 1000, -50, 300, 8]; gross(k, { wert: W.flatMap((v, i) => i ? [[.12 + i * .16, W[i - 1]], [.121 + i * .16, v]] : [[0, v]]), rad: [[0, 0], [.2, 0], [1, 900, 'lin']] }); for (let i = 1; i < 6; i++) k.sfx('tick', .12 + i * .16, .3); });
  sitz(15, 'n16_e5d', { du: { emo: 'surprised', look: [-.7, 0] } }, { weg: FAHR });
  sitz(16, 'n15', k => ({ papa: { look: [[0, 0, 0], [k.w('Am') - .1, 0, 0], [k.w('Am') + .2, -.45, .25]], noblink: true } }), { cam: [860, 480, 1.12] });

  // ========== 17, 18: das erste Wort ==========
  sitz(17, 'n14q_e5d', { papa: { look: [0, .3] }, du: { look: [-.8, 0] } }, { weg: FAHR });
  const kalt = (k, emo) => { H.A(k, 'mama0', [2.35, .6], -125, { emo: 'joy', look: [-.8, .2] });
    H.A(k, 'papa3b', [.67, 1.25], -92, { talk: 0, emo: 'happy', look: [.1, .9], arms: { L: [-.05, .93, 'grip', 0, 'front', undefined, .5], R: [-.05, .93, 'grip', 0, 'front', undefined, .5] }, front: (c, i) => { // haelt es mit gestreckten Fingern unter den Achseln vor den Bauch
      const [x, y] = i.neck; if (!i.aL) return;
      c.save(); c.translate(x, y + 318); c.scale(.58, .58); R.drawChar(c, CAST.du1, { v2: 1, ruhig: true, dreh: 0, kopf: 0, legs: 'sit', arms: { L: [.5, .5, 'relax', 0, 'front'], R: [.5, .5, 'relax', 0, 'front'] }, emo, noblink: true }, k.t); c.restore();
      for (const a of [i.aL, i.aR]) R.hand(c, 'grip', a.h[0] + Math.cos(a.ang) * 16, a.h[1] + Math.sin(a.ang) * 16, a.ang, a.d, i.B.aw / 54 * 1.02, CAST.papa3b.handschuh); // Haende liegen vor dem Baby
    } }); };
  H.S(18, 'alt.st2', k => kalt(k, 'neutral'), { weg: [0, .6, 'lin'], trans: ['dissolve', .3] });
  H.S([18, 'Nach'], 'alt.st2', k => kalt(k, k.t < k.w("kam's") ? 'neutral' : 'sad'), { weg: .6, cam: [600, 440, 1.35] });

  // ========== 19 bis 22 ==========
  sitz(19, 'n16_e5d', { du: { look: [-.8, 0] } }, { weg: FAHR });
  sitz(20, 'n15', { papa: { emo: 'tired', look: [0, .6], noblink: true } });
  sitz(21, 'n13', { papa: { look: [-.2, .6] }, du: { look: [.3, .5] } }, { weg: [.2, .6, 'lin'] });
  sitz([21, 'Ich'], 'n16_e5d', { du: { emo: 'worried', look: [.2, .7], noblink: true } }, { weg: FAHR });
  sitz(22, 'n15_e5d', { papa: { look: [.7, .1], noblink: true } }, { weg: FAHR });
};
