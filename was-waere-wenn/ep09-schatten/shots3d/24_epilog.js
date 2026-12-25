// Kapitel 24 - Epilog: alles wie im Hook, nur mit getauschten Rollen.
// Klasse (KS): Ente klopft, geht durch die Reihe, sitzt auf Jules altem Platz neben DU (Jule sitzt am Fenster). Wandschatten: DU in einer Stunde, auf der Kiste, Ellenbogen auf Wiebke.
// Hof (HO): Wiebke sitzt tief in der Bank (WB), DU steht auf der Kiste. Sonne von links, also liegt ihr Gesicht im Schatten von DU.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 24), D = require('./_teil_d')(H, T), { Z, F, PL } = H, { P, line, kf, clamp } = T, G = Math.PI / 180;
  const AB = [.18, .93, 'relax'], KIDS = [['mit2', [1.95, 2.37]], ['mit6', [-.2, 2.6]]], SITZT = { legs: 'sit', seat: 150, arms: { L: F(-.02, .5, .72, 'relax'), R: F(-.02, .5, .72, 'relax') } };

  // ---------- Klasse ----------
  const uhr = (k, h, m) => { const fahrt = k.shot.opt.fahrt, w = /tuer/.test(fahrt) ? [2.95, 3.38, 2.68] : /wand|du$/.test(fahrt) ? [2.95, 3.38, 2.3] : [-2.1, 3.38, 2.32]; H.zeiger(k, w, h, m, .25, { breit2: /tuer/.test(fahrt) ? .9 : /fenster/.test(fahrt) ? .86 : .94 }); };
  const kinder = (k, o = {}) => { for (const [n, w] of KIDS) H.A(k, n, w, -90, { ...SITZT, ...o }); };
  const jule = (k, o = {}) => H.sitz(k, 'jule', PL.KS.JULE24, { ...SITZT, stift: 1, ...o, extra: { sonnenbrille: 1, ...(o.extra || {}) } });

  const SCHREIBT = k => F(-.02 + Math.sin(k.t * 9) * .035, .14 + Math.cos(k.t * 13) * .02, 1.05);

  // ---------- Hof ----------
  const WB = { ...PL.HO.WIEBKE24, z: .2 }, KX = .45;
  const kuehl = u => { const m = .55 * u, x = v => Math.round(255 + (v - 255) * m); return `rgb(${x(185)},${x(196)},${x(234)})`; };
  const BROT = H.halt('wiebke', 'e9_brot', { y: -4, s: 1.25 }), ISST = (t = -.12, v = .62) => ({ L: F(-.02, .74, .5, 'relax'), R: F(-.12, t, v) });
  const wieb = (k, o = {}) => { const { schatten01 = 0, ...q } = o; return H.sitz(k, 'wiebke', WB, { lean: 8, emo: 'calm', talk: false, look: [0, 0], arms: ISST(.2), hold: { R: BROT }, ...(schatten01 > .01 ? { ton: kuehl(schatten01) } : {}), ...q }); };
  const kiste = (k, x = KX, y = .5) => k.prop('e9_kiste', { welt: [x, y, 0], blick: 0, dick: .3 });
  const becker = (k, o = {}) => H.A(k, 'becker', [6.3, 9.8, -.12], -125, { hold: { R: H.halt('becker', 'e9_waffel', { s: 1.4, y: -10 }) }, arms: { L: AB, R: F(.62, -.12, .4) }, ...o });
  const hofuhr = k => { const F0 = k.q3.F.anker || {}, u = F0.uhr || [1.9, 8.0, 3.05]; H.zeiger(k, u, 9, 50, .42); };
  // DU lehnt halb zur Kamera gedreht (Gesicht frei): Ellenbogen des hinteren Arms auf Wiebkes Scheitel, Unterarm liegt darueber. Dieselbe Haltung hat der Wandschatten.
  const SCHRAEG = -40, LEHNE = (() => { const { B, sp } = H.mass('du'), E = (sp.h || B.h) / T.unitsTall(B), arm = [.54 / E, .28 / E], L = arm[0] + arm[1], auf = .25 / E / L, quer = .68 / E / L; return { auf, quer, kurz: .93 * (B.arm[0] + B.arm[1]) / L, dims: { ...(sp.dims || {}), arm } }; })();
  // Hand liegt in Weltrichtung +x (zu Wiebke), egal wie DU gedreht ist: seitlich -sin(blick), nach vorn cos(blick). Seitlich hoechstens .44, darueber macht rig2 daraus eine Zeigegeste.
  const arm = (u, b = SCHRAEG) => { const e = (a, z) => a + (z - a) * u, { auf, quer, kurz } = LEHNE, a = Math.min(.44, -Math.sin(b * G) * quer), v = (quer + a * Math.sin(b * G)) / Math.cos(b * G); return { L: [.16, e(.93, kurz), 'relax'], R: [e(.18, a), e(.93, -auf) - Math.sin(Math.PI * u) * .35, 'relax', 0, 'mid', u > .85 ? 'oben' : undefined, .0 + v * u * u] }; };
  const oben = (k, o = {}) => { const { ab = -1, platz = [KX + .03, .5, .33], blick = SCHRAEG, extra, lean = 6 * clamp((k.t - ab) / .3), ...q } = o, u = T.EASE.out(clamp((k.t - ab) / .3)), d = H.du(k, platz, blick, { arms: arm(u, typeof blick === 'number' ? blick : SCHRAEG), kopf: 12, lean, ...q, extra: { dims: { ...LEHNE.dims, arm: LEHNE.dims.arm.map((v, i) => H.mass('du').B.arm[i] * (1 - u) + v * u) }, ...(extra || {}) } }); H.schatten(k, d, { ...H.POSE.ruhig, hoch: .33 }); return d; };

  // Nasser Ballabdruck auf DUs Ruecken: ballfleck aus cast.js liegt vorn auf der Brust, hier hinten (Ursprung Rueckenmitte)
  const BALLFLECK = (c, q) => { const f = '#13695f', d = '#083f3b', y0 = 6, R0 = 58, p5 = (x, y, r, w) => q.poly([0, 1, 2, 3, 4].map(j => [x + Math.sin(j * 72 * G + w) * r, y - Math.cos(j * 72 * G + w) * r])), o = { lw: 0, sh: false };
    q.shape(c, q.ell(0, y0, R0, R0), f, o); q.shape(c, p5(0, y0, R0 * .34, 0), d, o); for (let j = 0; j < 5; j++) { const a = j * 72 * G, x = Math.sin(a), y = -Math.cos(a); q.line(c, [[x * R0 * .34, y0 + y * R0 * .34], [x * R0 * .64, y0 + y * R0 * .64]], 6, d); q.shape(c, p5(x * R0 * .78, y0 + y * R0 * .78, R0 * .2, a), d, o); }
    q.line(c, [[14, y0 + 50], [14, y0 + 84]], 8, f); q.shape(c, q.ell(14, y0 + 88, 7, 10), f, o); };

  // 1 Es klopft
  const vorn = (k, o = {}) => { H.A(k, 'mit6', [.49, 1.6], 80, { ...SITZT, ...o, kopf: o.k1 }); H.A(k, 'mit2', [2.6, .36], 100, { ...SITZT, ...o, kopf: o.k2 }); };
  Z(1, 'KS.tuer', k => { uhr(k, 8, 45);
    H.A(k, 'brandt', [1.3, 2.85], [[0, -95], [.45, -95], [1.15, -5]], { kopf: [[0, 0], [.3, 0], [.8, 25]] });
    vorn(k, { k1: [[0, 25], [.4, 25], [.95, -38]], k2: [[0, 40], [.55, 40], [1.1, 0]] });
  }, { weg: .5, mood: 'froehlich' });
  Z([1, 'Ganz'], 'KS.tuer', k => { uhr(k, 8, 45); const t = [k.w('unten') - .05, k.w('unten') + .22]; for (const x of t) k.sfx('knock', x, .32);
    k.draw(c => { for (const x of t) { const u = (k.t - x) / .3; if (u < 0 || u > 1) continue; const p = k.p3(2.86, 3.42, .2); c.save(); c.globalAlpha *= 1 - u; for (const a of [-150, -115, -65, -30]) { const r0 = (.1 + .1 * u) * p.ppm, r1 = r0 + .09 * p.ppm; line(c, [[p.x + Math.cos(a * G) * r0, p.y + Math.sin(a * G) * r0], [p.x + Math.cos(a * G) * r1, p.y + Math.sin(a * G) * r1]], 8, '#fff3cf'); } c.restore(); } });
    H.A(k, 'brandt', [1.3, 2.85], -5, { kopf: 25, look: [[0, .3, 0], [t[0] + .15, .4, 0], [t[0] + .45, .5, .9]], pitch: [[0, 0], [t[0] + .2, 0], [t[0] + .6, .35]], noblink: true });
    vorn(k, { k1: -38, k2: 0 });
  }, { weg: .5, cam: [[0, 960, 580, 1.04], [2, 940, 600, 1.12, 'sanft']] });

  // 2 Die Ente ist zu spaet
  Z(2, 'KS.tuerauf', k => { uhr(k, 8, 45); k.sfx('door', .02, .3); const s = k.w('Hinsetzen'), auf = { L: F(.05, .32, .95, 'point'), R: [.02, .45, 'relax', 0, 'mid', undefined, .05] };
    H.ente(k, [2.86, 3.15], [[0, -112], [s + .3, -112], [s + .7, -70]]);
    H.A(k, 'brandt', [1.3, 2.85], [[0, -5], [s - .1, -5], [s + .45, -65]], { kopf: [[0, 0], [s, 0], [s + .4, 25]], look: [[0, .5, .8], [s, .5, .8], [s + .3, .4, .4]], pitch: .2,
      arms: [[0, auf], [s - .1, auf], [s + .45, { L: F(-.4, .2, .9, 'point'), R: [.02, .45, 'relax', 0, 'mid', undefined, .05] }]] });
    vorn(k, { k1: -38, k2: 0 });
  }, { weg: .5, cam: [990, 590, 1.13] });

  // 3 Durch die ganze Reihe
  Z(3, 'KS.klasse', k => { uhr(k, 8, 46); const s = D.at(k, 3, 'setzt') + .1, t1 = s, t2 = s + .3, folgt = a => ({ zu: undefined, kopf: a });
    for (let i = 0; i < 5; i++) k.sfx('hop', .1 + i * (t1 - .1) / 5, .07); k.sfx('hop', t2, .14);
    H.A(k, 'mit6', [-.2, 2.6], -90, { ...SITZT, kopf: [[0, 55], [t1, 17]] }); H.A(k, 'mit2', [1.95, 2.37], -90, { ...SITZT, kopf: [[0, 20], [t1, -41]] });
    jule(k, { kopf: 0 });
    H.sitz(k, 'du', PL.KS.DU, { ...SITZT, look: [0, 0], pitch: 0, kopf: [[0, 78], [t1, 74], [t2 + .1, 58]] });
    const hopp = u => .46 * u + Math.sin(Math.PI * u) * .22, w = [[0, 2.5, .86, 0], [t1, 1.0, .72, 0, 'lin']]; for (let i = 1; i <= 6; i++) w.push([t1 + .3 * i / 6, 1.0 - .58 * i / 6, .72 - .1 * i / 6, hopp(i / 6), 'lin']);
    H.ente(k, w, [[0, 184], [t2, 184], [t2 + .25, 270]], { mode: k.t < t1 ? 'geht' : k.t < t2 ? 'fluegel' : 'sitzt', schatten: k.t > t1 ? 0 : 1 });
  }, { off: -.3, weg: [0, .5, 'lin'] });

  // 4, 5 Jule am Fenster (Ausschnitt so, dass DUs leerer Stuhl unten aus dem Bild ist)
  Z(4, 'KS.fenster', k => { uhr(k, 8, 48); H.A(k, 'mit6', [-.2, 2.6], -90, SITZT); jule(k, { pitch: .3, arms: { L: F(-.1, .5, .7, 'relax'), R: SCHREIBT(k) } }); }, { weg: [0, .4, 'lin'], cam: [800, 426, 1.27] });
  Z(5, 'KS.fenster', k => { uhr(k, 8, 48); H.A(k, 'mit6', [-.2, 2.6], -90, SITZT); jule(k, { pitch: .15, emo: 'smug', noblink: true, arms: { L: F(-.1, .5, .7, 'relax'), R: SCHREIBT(k) } }); }, { weg: [.4, .7, 'lin'], cam: [960, 470, 1.4] });

  // 6 Der Schatten haengt zu hoch
  const wand = (k, o = {}) => H.schatten(k, [3.66, 1.0, .5], { sonne: [1, 0, -.02], kraft: .82, weit: .8, legs: 'wide', arms: { ...arm(1), L: [.02, .36, 'relax', 0, 'mid', 'oben', .08] }, extra: { dims: LEHNE.dims }, kopf: 30, blick: -90 + SCHRAEG, ...o });
  const ENTE_DU = -45;
  const sitzente = (k, o = {}) => H.ente(k, [.42, .62, .46], -90, { mode: 'sitzt', schatten: .8, ...o }), reihe = (k, kopf, ente) => { kinder(k, { schatten: .7 }); sitzente(k, ente); H.sitz(k, 'du', PL.KS.DU, { ...SITZT, kopf, look: [.2, -.1], pitch: 0 }); };
  Z(6, 'KS.wand', k => { uhr(k, 8, 50); for (let i = 0; i < 3; i++) k.sfx('tick', .1 + i * .5, .14); wand(k); reihe(k, [[0, 0], [k.w('Schatten') - .1, 0], [k.w('Schatten') + .4, 62]]); }, { weg: [0, .4, 'lin'], mood: 'neugierig' });
  Z([6, 'steht'], 'KS.wand', k => { uhr(k, 8, 50); wand(k, { uhr: '9:50', uhrab: .2, uhrbei: [3.78, .1, 1.72], kopf: [[0, 30], [1.4, 30], [1.8, 42]] }); reihe(k, 62); }, { weg: [.4, .75, 'lin'], cam: [1040, 560, 1.15] });
  Z([6, 'schubst'], 'KS.wand', k => { uhr(k, 8, 50); k.sfx('plopp', .25, .18); wand(k, { lean: [[0, 0], [.22, 0], [.32, 16, 'out'], [.72, -3], [1.0, 1.6], [1.25, 0]] }); reihe(k, 62, { kopf: kf([[0, 0], [.7, 0], [1.05, ENTE_DU]], k.t) }); }, { weg: .8, cam: [1070, 565, 1.2] });

  // 7 Nur, wann
  Z(7, 'KS.du', k => { uhr(k, 8, 50); H.A(k, 'mit2', [1.95, 2.37], -90, { ...SITZT, weich: 3 }); H.A(k, 'mit6', [-.2, 2.6], -90, { ...SITZT, weich: 3 });
    sitzente(k, { welt: [.24, .72, .48], weich: 2, kopf: ENTE_DU });
    H.sitz(k, 'du', PL.KS.DU, { ...SITZT, kopf: [[0, 50], [.45, 50], [1.1, 0]], look: [[0, .4, -.1], [.45, .4, -.1], [.8, 0, .2]], pitch: 0, emo: 'think' }); }, { weg: .5 });
  Z([7, 'wann'], 'KS.du', k => { uhr(k, 8, 50); H.A(k, 'mit2', [1.95, 2.37], -90, { ...SITZT, weich: 3 }); H.A(k, 'mit6', [-.2, 2.6], -90, { ...SITZT, weich: 3 });
    sitzente(k, { welt: [.24, .72, .48], weich: 2, kopf: ENTE_DU }); k.sfx('creak', .15, .14); k.sfx('tick', .62, .14);
    H.sitz(k, 'du', PL.KS.DU, { ...SITZT, look: [0, .7], pitch: .2, emo: 'smile', noblink: true, arms: { L: F(-.12, .2, .7), R: F(-.24, .3, .78) }, hold: { R: H.halt('du', 'e9_eieruhr', { s: 2.2, y: -52, rot: [[.1, -18], [.55, 18]] }) } }); }, { weg: .5, cam: [960, 610, 1.12] });

  // 8 Pause
  Z(8, 'HO.t_tot', k => { hofuhr(k); becker(k); wieb(k); }, { weg: [0, .35, 'lin'], mood: 'ruhig' });
  Z([8, 'Wiebke'], 'HO.t_bank', k => { const b = k.w('isst'); k.sfx('munch', b + .3, .18); hofuhr(k); becker(k);
    wieb(k, { arms: [[0, ISST(.2)], [b - .1, ISST(.2)], [b + .3, ISST(-.3, .42)], [b + .9, ISST(-.3, .42)], [b + 1.3, ISST(.2)]], look: [0, -.3] }); }, { weg: [0, .5, 'lin'] });
  Z([8, 'klingelt'], 'HO.t_tot', k => { hofuhr(k); becker(k); wieb(k); H.eieruhr(k, .1, 'ding');
    const d = H.gang(k, 'du', [-2.6, 3.6], [-1.6, 1.9], -.2, k.d + .3, { extra: { tasche: 1 } }); H.schatten(k, d, H.POSE.liest);
    k.draw(c => { if (k.t < .1 || k.t > .75) return; const q = .5 + .5 * Math.sin(k.t * 40), P0 = d.ppm; for (const e of [-1, 1]) for (const a of [-24, 0, 24]) { const x = d.hip[0] + e * .24 * P0, y = d.hip[1] - .1 * P0, w = a * G, l = (.09 + .05 * q) * P0; line(c, [[x + e * Math.cos(w) * .05 * P0, y + Math.sin(w) * .2 * P0], [x + e * (Math.cos(w) * .05 * P0 + l), y + Math.sin(w) * (.2 * P0 + l)]], 6, '#fff3cf'); } }); }, { weg: [.35, .55, 'lin'], cam: [960, 560, 1.15] });

  // 9 Kiste
  Z(9, 'HO.t_bank', k => { hofuhr(k); becker(k); wieb(k); const t1 = Math.min(k.w('vor'), k.d - .5), x = kf([[0, -1.7], [t1, KX, 'out']], k.t); k.sfx('knock', t1 - .08, .3); kiste(k, x);
    const d = H.du(k, [[0, -2.35, .5], [t1, KX - .62, .5, 'out'], [t1 + .3, KX - .62, .5]], 0, { legs: [[0, 'walk'], [t1, 'stand']], lean: [[0, 26], [t1, 26], [t1 + .4, 0]], arms: [[0, { L: F(.1, .72, .8, 'palm'), R: F(.1, .72, .8, 'palm') }], [t1, { L: F(.1, .72, .8, 'palm'), R: F(.1, .72, .8, 'palm') }], [t1 + .4, 'down']], extra: { tasche: 1 } }); H.schatten(k, d, H.POSE.ruhig);
  }, { weg: [0, .5, 'lin'] });
  Z([9, 'steigst'], 'HO.t_bank', k => { hofuhr(k); becker(k); wieb(k, { schatten01: kf([[0, 0], [.35, 0], [.6, 1]], k.t) }); kiste(k);
    const d = H.du(k, [[0, KX - .62, .5, 0], [.1, KX - .62, .5, 0], [.32, KX - .14, .5, .38, 'out'], [.5, KX, .5, .33, 'in']], 0, { legs: [[0, 'high'], [.17, 'stand']], extra: { tasche: 1 } }); H.schatten(k, d, H.POSE.ruhig);
  }, { weg: [.5, .7, 'lin'] });

  // 10 bis 13 Ellenbogen, Licht, Pock, Ich weiss
  Z(10, 'HO.t_banknah', k => { const t = k.w('Ellenbogen'), a = t + .24; k.sfx('knock', a, .18); wieb(k, { schatten01: 1, dy: H.eingesunken(k, a) }); kiste(k);
    const d = oben(k, { ab: t, blick: [[0, 0], [.15, 0], [t - .1, SCHRAEG]], extra: { tasche: 1 }, look: [0, .3], pitch: .1 }); H.einrasten(k, d, a + .05); }, { weg: .5 });
  Z(11, 'HO.t_banknah', k => { wieb(k, { schatten01: 1, dy: 10, talk: true, noblink: true, arms: ISST(-.02) }); kiste(k); oben(k, { look: [.3, 0], pitch: 0, extra: { tasche: 1 }, emo: 'deadpan', noblink: true }); }, { weg: .5, cam: [1000, 575, 1.15], mood: 'keine' });
  Z(12, 'HO.t_banknah', k => { const t = D.at(k, 12, 'Pock') + .02; H.pock(k, t); wieb(k, { schatten01: 1, dy: 10, noblink: true, arms: ISST(.05) }); kiste(k);
    const r = kf([[0, 0], [t, 0], [t + .06, .03, 'out'], [t + .4, 0]], k.t);
    oben(k, { platz: [KX + .03 + r, .5, .33], look: [.3, 0], pitch: 0, extra: { tasche: 1 }, emo: 'deadpan', noblink: true });
    const TR = [KX - .3, .42, 1.05]; if (k.t <= t) H.ball(k, [-1.45, .42, 1.2], TR, t - .2, t, { vorher: 0 }); if (k.t > t) H.ball(k, TR, [KX - .75, .3, .115], t, t + .5, { bogen: .1 });
  }, { weg: .5, off: -.22 });
  Z(13, 'HO.t_banknah', k => { wieb(k, { schatten01: 1, dy: 10, noblink: true, arms: ISST(.05) }); kiste(k); oben(k, { look: [.4, -.1], pitch: 0, extra: { tasche: 1 }, emo: 'smug', noblink: true }); }, { weg: .5, cam: [960, 480, 1.15] });
  // Schlussbild: beginnt nach dem Halten, laeuft bis zum Folgenende und wird dort schwarz
  Z(13, 'HO.t_ruecken', k => { const b = .35; wieb(k, { schatten01: 1, dy: 10, arms: [[0, ISST(.05)], [b, ISST(-.3, .42)]] }); kiste(k, KX, .62); oben(k, { platz: [KX - .05, .62, .33], blick: 20, lean: 0, arms: { L: [.5, -.36, 'relax', 0, 'front', 'oben', .45], R: [.16, .6, 'relax', 0, undefined, 1] }, kopf: 0, look: [.3, 0], pitch: 0, extra: { ruecken: BALLFLECK }, noblink: true });
    k.screen(c => { const a = clamp((k.t - (k.d - .4)) / .36); if (a > 0) { c.globalAlpha = a; c.fillStyle = '#000000'; c.fillRect(-20, -20, 1960, 1120); } }); }, { off: 1.42, weg: [0, .5, 'lin'], cam: [930, 550, 1.09], mood: 'ende' });
};
