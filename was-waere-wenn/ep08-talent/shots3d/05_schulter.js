// Kapitel 5 "schulter": Bushaltestelle, der nervoese Mann mit der Aktentasche schlaeft an DUs Schulter ein und kippt um.
const KIPP = { lean: 48, tilt: 46 }; // Endhaltung des Mannes auf der Bank (nach DUs Seite), Kapitel 24 greift sie auf
const f = (S, T) => {
  const H = require('./_h')(S, T, 5), { Z, A, RE, LI, PL } = H, { kf, rnd, shape, rr, clamp } = T, B = PL.BU;
  const RUHT = [.18, .93, 'relax'], MANNP = { ...B.MANN, welt: [1.15, 1.64, 0], dick: .4 }, DUP = { ...B.DU, welt: [2.32, 1.7, 0], dick: .4 }, // etwas rechts, damit DUs Augen neben dem Kopf frei bleiben
    KISSEN = { L: [-.5, .6, 'relax', 0, 'front', undefined, .4], R: [.2, -.3, 'relax', 0, 'back', undefined, .1] }; // eine Hand auf der Tasche, eine unter der Wange
  // Tasche steht auf den Knien
  const tasche = (k, o = {}) => { const { blatt, ...q } = o; k.prop('e8_aktentasche', { welt: [1.13, 1.24, 0], hoch: .83, schatten: 0, ...q }); if (blatt) k.prop('e8_laub', { art: 'blatt', welt: [((o.welt || [1.13])[0]) + .03, 1.16, 0], hoch: (o.hoch || .83) + .01, rot: 8, schatten: 0, weit: 1 }); };
  const GRIFF = { L: [-.12, .62, 'grip', 0, 'front', undefined, .72], R: [-.12, .62, 'grip', 0, 'front', undefined, .72] }, UHR = { ...GRIFF, [LI]: [.3, .1, 'fist', 0, 'front', undefined, .62] };
  const mann = (k, o = {}) => H.sitz(k, 'mann', MANNP, { emo: 'worried', arms: GRIFF, ...o });
  // nervoeser Fuss: tippt sichtbar (Schuh hebt ab), Tasche auf dem Knie wippt mit; o = 0 steht still
  const tipp = (k, an = 1) => an ? Math.max(0, Math.sin(k.t * 19)) : 0;
  const SCHUH = v => (c, i) => { const L = i.L; if (i.d > 0) { c.translate(0, -34 * v); c.rotate(-.16 * v * L); } shape(c, k => { k.moveTo(-30, -34); k.lineTo(24 * L, -34); k.quadraticCurveTo(38 * L, -18, 66 * L, -12); k.quadraticCurveTo(78 * L, -4, 74 * L, 8); k.lineTo(-32, 8); k.closePath(); }, i.sp.shoes || '#3a2a20', { shW: 16, lw: 8 }); shape(c, rr(-36, 2, 36 + 80 * L, 14, 7), i.sp.sole || '#ffffff', { lw: 7, sh: false }); };
  const WIPP = (k, an) => { const v = tipp(k, an); return { sp: { schuh: SCHUH(v) }, squash: -.012 * v }; }, WT = (k, an) => ({ hoch: .83 + .03 * tipp(k, an), rot: -3 * tipp(k, an) });
  const frau = k => H.ruhe(k, [{ n: 'm14', welt: [-.7, 1.0, 0], blick: -60, emo: 'annoyed', arms: 'crossed', look: [[0, .6, 0], [1.2, -.4, .2]], squash: .018 * Math.max(0, Math.sin(k.t * 13)) }], H.MITTE.BUDU);
  const du = (k, o = {}) => H.sitz(k, 'du14', DUP, { emo: 'doest', ...o });
  const SCHLAF = { emo: 'sleep', lean: 37, tilt: 28, noblink: true, schlag: .16 };

  Z(1, 'BU.t_tot', k => { mann(k, { look: [[0, .5, 0], [.5, -.3, .7]], ...WIPP(k) }); tasche(k, WT(k)); frau(k); }, { mood: 'gemuetlich', cam: [1080, 560, 1.15] });
  Z([1, 'Ein'], 'BU.t_bank', k => { const n = [0, .38, .76].map(u => u * k.d + .15), d = Math.max(.5, k.d * .2);
    n.forEach(t => k.sfx('tick', t + .15, .3));
    const ar = [[0, GRIFF]], lo = [[0, .7, -.1]], pi = [[0, 0]], em = [[0, 'worried']];
    n.forEach((t, i) => { ar.push([t, UHR], [t + d, GRIFF]); lo.push([t, .7, -.1], [t + .14, .75, .45], [t + d, .75, .45], [t + d + .16, i % 2 ? -.8 : .8, -.1]); pi.push([t, 0], [t + .2, .3], [t + d, .3], [t + d + .2, 0]); em.push([t, 'annoyed'], [t + d, 'worried']); });
    mann(k, { arms: ar, look: lo, pitch: pi, emo: em, noblink: true, ...WIPP(k) }); tasche(k, WT(k)); }, { cam: [900, 540, 1.1] });
  Z(2, 'BU.t_bank', k => { const an = Math.min(.75, k.d * .45), da = an + .4;
    H.sitz(k, 'du14', DUP, { welt: [[0, 3.5, 1.3, 0], [an, 2.38, 1.35, 0, 'lin'], [da, ...DUP.welt, 'io']], blick: [[an - .1, 185], [da, 270]], legs: [[0, 'walk'], [an, 'sit']], arms: [[0, 'walk'], [an + .1, H.SCHOSS]], emo: 'smile', look: [[0, 0, 0], [da, 0, 0], [da + .3, .5, 0]] });
    const an2 = k.t < da - .05; mann(k, { ...WIPP(k, an2), noblink: true, look: [[0, .6, 0], [.4, .8, 0], [da + .3, .8, 0], [da + .5, 0, .1]], emo: [[0, 'worried'], [da + .2, 'doest']] }); tasche(k, WT(k, an2)); });
  Z(3, 'BU.t_banknah', k => { const t = k.w('lehnt') - .1, e = Math.max(t + 1, k.w('Schulter') + .25);
    du(k, { look: [[0, .3, 0], [e, .3, 0], [e + .25, -.7, .1]], squash: [[e - .05, 0], [e + .08, .03], [e + .3, 0]] });
    mann(k, { schlag: .16, emo: [[0, 'doest'], [t + .4, 'sleep']], lean: [[t, 0], [e, SCHLAF.lean, 'io']], tilt: [[t, 0], [e, SCHLAF.tilt, 'io']], pitch: [[t, 0], [t + .4, .3], [e, .1]], arms: [[0, GRIFF]] }); tasche(k); k.sfx('snore', k.w('schnarcht'), .4); }, { cam: [1000, 520, 1.05] });
  Z(4, 'BU.t_banknah', k => { du(k, { look: [[0, -.7, .2], [.55, -.7, .2], [.95, .7, -.1]], pitch: [[0, .05], [.6, .05], [1, -.05]], emo: [[0, 'neutral'], [.9, 'doest']] });
    mann(k, { ...SCHLAF, lean: 37 + .6 * Math.sin(k.t * 2), arms: GRIFF }); tasche(k); k.sfx('snore', .25, .3); }, { cam: [1000, 500, 1.18] });
  Z([4, 'Du'], 'BU.t_bank', k => { du(k, { look: [[0, .6, -.1], [1.1, .6, -.1], [1.35, -.4, .7]], noblink: true }); mann(k, { ...SCHLAF, lean: 37 + .6 * Math.sin(k.t * 2), arms: GRIFF }); tasche(k);
    const e = Math.min(1.25, k.d - .45), u = Math.min(1, k.t / e), q = 1 - u; k.prop('e8_laub', { art: 'blatt', welt: [1.16 + Math.sin(u * 9) * .22 * q, 1.16, 0], hoch: .84 + 1.15 * q, rot: [[0, -70], [e * .5, 40], [e, 8]], schatten: 0, weit: 1 }); }, { weg: [.6, .75, 'lin'], cam: [930, 560, 1.18] });
  Z(5, 'BU.t_tot', k => { frau(k); du(k, { look: [-.8, 0], emo: 'neutral' }); mann(k, { ...SCHLAF, arms: GRIFF }); tasche(k, { blatt: 1 }); k.sfx('engine', 0, .4); k.sfx('brake', .45, .3);
    k.prop('e8_bus', { welt: [[0, -11, -.9, 0], [Math.max(.8, k.d - .05), -5.2, -.9, 0, 'out']], fahrer: 'busfahrer', leute: ['m2', 'm6', 'm11', 'm13', 'm18'], v: 4 }); }, { weg: .4 });
  Z([5, 'du'], 'BU.t_bank', k => { const g = Math.min(.42, k.d * .42);
    H.sitz(k, 'du14', DUP, { welt: [[0, ...DUP.welt], [.05, ...DUP.welt], [g, 2.65, 1.4, 0, 'io'], [Math.max(g + .5, k.d + .15), 4.4, 1.35, 0, 'lin']], blick: [[.05, -90], [g + .15, -5]], legs: [[0, 'sit'], [.1, 'stand'], [g, 'walk']], arms: [[0, H.SCHOSS], [.15, 'walk']], emo: 'neutral', look: [.4, 0] }); mann(k, { ...SCHLAF, arms: GRIFF }); tasche(k, { blatt: 1 }); }, { weg: [.3, .5, 'lin'] });
  Z([5, 'der', 2], 'BU.t_bank', k => { const t = Math.max(.15, k.w('kippt') - .35), e = t + .85;
    const at = k.t > e + .3 ? .7 * Math.sin((k.t - e - .3) * 2.4) : 0;
    mann(k, { emo: 'sleep', noblink: true, schatten: [[0, 1], [t, 1], [e, .45]], arms: [[0, GRIFF], [t + .25, KISSEN]], lean: [[0, SCHLAF.lean], [t, SCHLAF.lean + 1], [e, KIPP.lean, 'in'], [e + .12, KIPP.lean - 3], [e + .25, KIPP.lean]].map(q => [q[0], q[1] + at, ...q.slice(2)]), tilt: [[t, SCHLAF.tilt], [e, KIPP.tilt]] }); { const u = T.EASE.io(clamp((k.t - t) / (e - t))); tasche(k, { blatt: 1, welt: [1.13 + .09 * u, 1.24, 0], hoch: .83 - .03 * u, rot: 4 * u }); } k.sfx('thud', e, .25); }, { mood: 'pause', weg: .5, cam: [820, 610, 1.2] });
};
f.KIPP = KIPP; module.exports = f;
