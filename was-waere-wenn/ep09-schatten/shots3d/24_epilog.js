// Kapitel 24 - Epilog: alles wie im Hook, nur mit getauschten Rollen.
// Klasse (KS): Ente klopft, geht durch die Reihe, sitzt auf Jules altem Platz neben DU (Jule sitzt am Fenster). Wandschatten: DU in einer Stunde, auf der Kiste, Ellenbogen auf Wiebke.
// Hof (HO): Wiebke sitzt tief in der Bank (WB), DU steht auf der Kiste. Sonne von links, also liegt ihr Gesicht im Schatten von DU.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 24), D = require('./_teil_d')(H, T), R2 = require('../../engine/rig2'), { createCanvas } = require('@napi-rs/canvas'), { Z, F, PL } = H, { P, line, kf, clamp } = T, G = Math.PI / 180;
  const AB = [.18, .93, 'relax'], KIDS = [['mit2', [1.95, 2.37]], ['mit6', [-.2, 2.6]]], SITZT = { legs: 'sit', seat: 150, arms: { L: F(-.02, .5, .72, 'relax'), R: F(-.02, .5, .72, 'relax') } };

  // ---------- Klasse ----------
  const uhr = (k, h, m) => { const fahrt = k.shot.opt.fahrt, w = /tuer/.test(fahrt) ? [2.95, 3.38, 2.68] : /wand|du$/.test(fahrt) ? [2.95, 3.38, 2.3] : [-2.1, 3.38, 2.32]; H.zeiger(k, w, h, m, .25, { breit2: /tuer/.test(fahrt) ? .9 : /fenster/.test(fahrt) ? .86 : .94 }); };
  const kinder = (k, o = {}) => { for (const [n, w] of KIDS) H.A(k, n, w, -90, { ...SITZT, ...o }); };
  const jule = (k, o = {}) => H.sitz(k, 'jule', PL.KS.JULE24, { ...SITZT, stift: 1, ...o, extra: { sonnenbrille: 1, ...(o.extra || {}) } });

  const SCHREIBT = k => F(-.02 + Math.sin(k.t * 9) * .035, .14 + Math.cos(k.t * 13) * .02, 1.05);

  // Unterseite des Tuersturzes ist in der Kulisse unbeleuchtet (schwarzer Streifen ueber der offenen Tuer): in der Farbe der Flurwand abdecken. VOR den Figuren aufrufen
  const sturz = k => H.inwelt(k, [[2.49, 3.74, 2.049], [3.41, 3.74, 2.049], [2.49, 3.47, 2.049]], .92, .27, c => { const g = c.createLinearGradient(0, 0, .92, 0); g.addColorStop(.1, '#ffd67d'); g.addColorStop(.4, '#faaf5e'); g.addColorStop(.8, '#e9984f'); c.fillStyle = g; c.fillRect(0, 0, 1, 1); const v = c.createLinearGradient(0, .27, 0, .05); v.addColorStop(0, 'rgba(120,60,20,.35)'); v.addColorStop(1, 'rgba(120,60,20,0)'); c.fillStyle = v; c.fillRect(0, 0, 1, 1); }, { spiel: .12 });

  // ---------- Hof ----------
  const WB = { ...PL.HO.WIEBKE24, z: .2 }, KX = .45;
  // DUs Schatten auf Wiebke und der Bank. Die Schattenrechnung der Engine trifft nur die Kulisse, nicht die Figuren: Umriss von DU (ruhig, aufrecht, macht nichts nach) als Bild, auf Wiebkes Umriss beschnitten, auf der Bank ueber die Tiefenkarte
  let RISS = null, BM = null; const BLAU = '#2146bd', SCHAU = { emo: 'neutral', ruhig: true, noblink: true, noidle: true, legs: 'stand', arms: 'down', dreh: 78 };
  const riss = (k, rechts, z, tief = 0) => { if (!RISS) RISS = createCanvas(1920, 1080); const c = RISS.getContext('2d'), K = k.q3.kam, W0 = k.wiebkeort || WB.welt, L = Math.hypot(K[3], K[4]) || 1, p = k.p3(W0[0] + K[3] / L * rechts, W0[1] + K[4] / L * rechts + tief, (W0[2] || 0) + z), { B, sp } = H.mass('du'), g = p.ppm * (sp.h || B.h) / T.unitsTall(B);
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 1920, 1080); c.save(); c.translate(p.x, p.y); c.scale(g, g); R2.drawChar(c, { ...sp }, { ...SCHAU }, 0); c.restore(); c.globalCompositeOperation = 'source-in'; c.fillStyle = BLAU; c.fillRect(0, 0, 1920, 1080); return RISS; };
  const RX = -.13, RZ = -.2; // Lage des Umrisses zu Wiebke: m nach rechts im Bild, m ueber ihrem Boden
  const aufwiebke = (k, u) => (c, i) => { const b = riss(k, k.wiebkeort ? .03 : RX, RZ - (1 - u) * 1.3); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const r = b.getContext('2d'); r.setTransform(1, 0, 0, 1, 0, 0); r.globalCompositeOperation = 'destination-in'; r.drawImage(c.canvas, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = '#8c9ce0'; r.fillRect(0, 0, 1920, 1080); r.globalCompositeOperation = 'source-over'; c.globalCompositeOperation = 'multiply'; c.drawImage(b, 0, 0); c.restore(); };   // multiplizieren: Haut, Haare, Jacke werden dunkler, die Linien bleiben dunkel
  const aufbank = (k, u = 1) => { if (!k.q3.tiefe || u < .02) return; k.q3.tiefe(); const d = riss(k, .36, -.64 - (1 - u) * 1.3).getContext('2d').getImageData(0, 0, 1920, 1080).data, K = k.q3.kam, Z0 = k.q3.z, ZB = k.zb || Z0, SO = k.q3.s, f = 1 / K[12], ec = [.7, 1.75].flatMap(x => [-.25, 1.35].flatMap(y => [.3, 1.1].map(z => k.p3(x, y, z)))), kl = (v, m) => Math.max(0, Math.min(m, Math.round(v))), x0 = kl(Math.min(...ec.map(p => p.x)), 1919), x1 = kl(Math.max(...ec.map(p => p.x)), 1919), y0 = kl(Math.min(...ec.map(p => p.y)), 1079), y1 = kl(Math.max(...ec.map(p => p.y)), 1079), w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return;
    if (!BM) BM = createCanvas(1920, 1080); const e = BM.getContext('2d'), im = e.createImageData(w, h), a = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + x0, Y = y + y0, j = Y * 1920 + X, n = (y * w + x) * 4, al = d[j * 4 + 3], z = Z0[j]; if (!al || ZB[j] < z - .02) continue; const vx = (X + .5 - 960) * f, vy = (Y + .5 - 540) * f, P0 = [0, 1, 2].map(i => K[i] + z * (K[3 + i] * vx + K[6 + i] * vy + K[9 + i])); if (P0[0] < .7 || P0[0] > 1.75 || P0[1] < -.25 || P0[1] > 1.35 || P0[2] < .34 || P0[2] > 1.1) continue; a[n] = 22; a[n + 1] = 40; a[n + 2] = 122; a[n + 3] = al * .52 * (SO ? .35 + .65 * SO[j] / 3 : 1); }
    e.clearRect(0, 0, 1920, 1080); e.putImageData(im, x0, y0); k.draw(c => c.drawImage(BM, 0, 0)); };
  const BROT = H.halt('wiebke', 'e9_brot', { y: -4, s: 1.25 }), ISST = (t = -.12, v = .62) => ({ L: F(-.02, .74, .5, 'relax'), R: F(-.12, t, v) });
  const wieb = (k, o = {}) => { const { schatten01 = 0, platz, ...q } = o; k.wiebkeort = platz; const w = H.sitz(k, 'wiebke', o.platz ? { ...WB, welt: o.platz } : WB, { lean: 8, emo: 'calm', talk: false, look: [0, 0], arms: ISST(.2), hold: { R: BROT }, ...(schatten01 > .01 ? { front: aufwiebke(k, schatten01) } : {}), ...q }); if (schatten01 > .01 && !o.platz) aufbank(k, schatten01); return w; };
  const kiste = (k, x = KX, y = .5, z = 0, tiefe = -.05) => k.prop('e9_kiste', { welt: [x, y, z], blick: 0, dick: z ? .1 : .3, ...(z ? { kontakt: 0, tiefe } : {}) });
  const TRAGT = { L: F(.02, .8, .62, 'grip'), R: F(.02, .8, .62, 'grip') };
  const becker = (k, o = {}) => H.A(k, 'becker', [6.3, 9.8, -.12], -125, { hold: { R: H.halt('becker', 'e9_waffel', { s: 1.4, y: -10 }) }, arms: { L: AB, R: F(.62, -.12, .4) }, ...o });
  const hofuhr = k => { const F0 = k.q3.F.anker || {}, u = F0.uhr || [1.9, 8.0, 3.05]; H.zeiger(k, u, 9, 50, .42); };
  // DU lehnt halb zur Kamera gedreht (Gesicht frei): Ellenbogen des hinteren Arms auf Wiebkes Scheitel, Unterarm liegt darueber. Dieselbe Haltung hat der Wandschatten.
  const SCHRAEG = -40, LEHNE = (() => { const { B, sp } = H.mass('du'), E = (sp.h || B.h) / T.unitsTall(B), arm = [.54 / E, .28 / E], L = arm[0] + arm[1], auf = .25 / E / L, quer = .68 / E / L; return { auf, quer, kurz: .93 * (B.arm[0] + B.arm[1]) / L, dims: { ...(sp.dims || {}), arm } }; })();
  // Hand liegt in Weltrichtung +x (zu Wiebke), egal wie DU gedreht ist: seitlich -sin(blick), nach vorn cos(blick). Seitlich hoechstens .44, darueber macht rig2 daraus eine Zeigegeste.
  const arm = (u, b = SCHRAEG) => { const e = (a, z) => a + (z - a) * u, { auf, quer, kurz } = LEHNE, a = Math.min(.44, -Math.sin(b * G) * quer), v = (quer + a * Math.sin(b * G)) / Math.cos(b * G); return { L: [.16, e(.93, kurz), 'relax'], R: [e(.18, a), e(.93, -auf) - Math.sin(Math.PI * u) * .35, 'relax', 0, 'mid', u > .85 ? 'oben' : undefined, .0 + v * u * u] }; };
  const oben = (k, o = {}) => { const { ab = -1, platz = [KX + .03, .5, .33], blick = SCHRAEG, extra, lean = 6 * clamp((k.t - ab) / .3), ...q } = o, u = T.EASE.out(clamp((k.t - ab) / .3)), d = H.du(k, platz, blick, { arms: arm(u, typeof blick === 'number' ? blick : SCHRAEG), kopf: 12, lean, ...q, extra: { dims: { ...LEHNE.dims, arm: LEHNE.dims.arm.map((v, i) => H.mass('du').B.arm[i] * (1 - u) + v * u) }, ...(extra || {}) } }); H.schatten(k, d, { ...H.POSE.ruhig, hoch: .33 }); return d; };

  // Nasser Ballabdruck auf DUs Ruecken: ballfleck aus cast.js liegt vorn auf der Brust, hier hinten (Ursprung Rueckenmitte). Ein Tropfen laeuft immer wieder herunter (Zeit t). Masse und Muster wie TA.fleck in _teil_a.js (Wiebkes Ruecken in 01), Farben fuer den petrolfarbenen Pulli
  const BALLFLECK = t => (c, q) => { const f = '#0b5a58', d = '#042a33', y0 = 16, R0 = 56, o = { lw: 0, sh: false }, p5 = (x, y, r, w) => q.poly([0, 1, 2, 3, 4].map(j => [x + Math.sin(j * 72 * G + w) * r, y - Math.cos(j * 72 * G + w) * r])), u = (t / 1.9 + .25) % 1, ty = y0 + 52 + 46 * u * u;
    q.shape(c, q.ell(16, y0 + 60, 8, 20), f, o); q.shape(c, q.ell(16, ty, 7, 11), f, o);
    q.shape(c, q.ell(0, y0, R0, R0), f, o); c.save(); c.beginPath(); c.arc(0, y0, R0 - 1, 0, 7); c.clip(); q.shape(c, p5(0, y0, 21, 0), d, o); for (let j = 0; j < 5; j++) { const a = j * 72 * G, x = Math.sin(a), y = -Math.cos(a); q.line(c, [[x * 20, y0 + y * 20], [x * 40, y0 + y * 40]], 6, d); q.shape(c, p5(x * 54, y0 + y * 54, 21, a + Math.PI), d, o); } c.restore(); };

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
  Z(2, 'KS.tuerauf', k => { sturz(k); uhr(k, 8, 45); k.sfx('door', .02, .3); const s = k.w('Hinsetzen'), auf = { L: F(.05, .32, .95, 'point'), R: [.02, .45, 'relax', 0, 'mid', undefined, .05] };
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
  // eine Einstellung bis Z7: Kamera geht langsam auf den Schatten zu, der Ruck kommt auf "schubst"
  Z([6, 'steht'], 'KS.wand', k => { uhr(k, 8, 50); const s = k.w('schubst'); k.sfx('plopp', s + .03, .18);
    wand(k, { uhr: '9:50', uhrab: .2, uhrbei: [3.78, .1, 1.72], kopf: [[0, 30], [1.4, 30], [1.8, 42], [s, 42], [s + .3, 30]], lean: [[0, 0], [s, 0], [s + .1, 16, 'out'], [s + .5, -3], [s + .78, 1.6], [s + 1.03, 0]] });
    reihe(k, 62, { kopf: kf([[0, 0], [s + .48, 0], [s + .83, ENTE_DU]], k.t) }); }, { weg: [.4, .85, 'lin'], cam: [[0, 1040, 560, 1.12], [3.0, 1085, 555, 1.24, 'sanft'], [9, 1085, 555, 1.24]] });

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
  Z([8, 'klingelt'], 'HO.t_tot', k => { hofuhr(k); becker(k); wieb(k); H.eieruhr(k, .1, 'ding'); { const u = clamp((k.t + .2) / (k.d + .5)), q = 1 / Math.hypot(1, 1.7); kiste(k, -2.6 + u + .3 * q, 3.6 - 1.7 * u - .3 * 1.7 * q, .3, .35); }
    const d = H.gang(k, 'du', [-2.6, 3.6], [-1.6, 1.9], -.2, k.d + .3, { arms: TRAGT, extra: { tasche: 1 } }); H.schatten(k, d, H.POSE.geht); 
    k.draw(c => { if (k.t < .1 || k.t > .75) return; const q = .5 + .5 * Math.sin(k.t * 40), P0 = d.ppm; for (const e of [-1]) for (const a of [-24, 0, 24]) { const x = d.hip[0] + e * .24 * P0, y = d.hip[1] - .1 * P0, w = a * G, l = (.09 + .05 * q) * P0; line(c, [[x + e * Math.cos(w) * .05 * P0, y + Math.sin(w) * .2 * P0], [x + e * (Math.cos(w) * .05 * P0 + l), y + Math.sin(w) * (.2 * P0 + l)]], 6, '#fff3cf'); } }); }, { weg: [.35, .55, 'lin'], cam: [960, 560, 1.15] });

  // 9 Kiste
  // DU traegt die Kiste herein und setzt sie auf "vor" ab
  const DX = KX - .74;
  Z(9, 'HO.t_bank', k => { hofuhr(k); becker(k); wieb(k); const t1 = Math.min(k.w('vor'), k.d - .5), t0 = t1 - .4, x = kf([[0, -1.75], [t0, DX, 'lin']], k.t); k.sfx('knock', t1 - .02, .3);
    kiste(k, k.t < t0 ? x + .4 : kf([[t0, DX + .4], [t1, KX]], k.t), .5, k.t < t0 ? .3 + Math.sin(k.t * 11) * .008 : kf([[t0, .3], [t1, 0, 'in']], k.t));
    const ab = { L: F(.06, .72, .9, 'grip'), R: F(.06, .72, .9, 'grip') }, d = H.du(k, [[0, -1.75, .5], [t0, DX, .5, 'lin']], 0, { legs: [[0, 'walk'], [t0, 'stand']], lean: [[0, 4], [t0, 4], [t1, 30], [t1 + .08, 30], [t1 + .45, 0]], arms: [[0, TRAGT], [t0, ab], [t1 + .1, 'down']], extra: { tasche: 1 } }); H.schatten(k, d, H.POSE.ruhig);
  }, { weg: [0, .5, 'lin'] });
  Z([9, 'steigst'], 'HO.t_bank', k => { hofuhr(k); becker(k); wieb(k, { schatten01: kf([[0, 0], [.2, 0], [.55, 1, 'out']], k.t) }); kiste(k);
    const d = H.du(k, [[0, DX, .5, 0], [.1, DX, .5, 0], [.32, KX - .2, .5, .38, 'out'], [.5, KX, .5, .33, 'in']], 0, { legs: [[0, 'high'], [.17, 'stand']], extra: { tasche: 1 } }); H.schatten(k, d, H.POSE.ruhig);
  }, { weg: [.5, .7, 'lin'] });

  // 10 bis 13 Ellenbogen, Licht, Pock, Ich weiss
  Z(10, 'HO.t_banknah', k => { const t = k.w('Ellenbogen'), a = t + .24; k.sfx('knock', a, .18); wieb(k, { schatten01: 1, dy: H.eingesunken(k, a) }); kiste(k);
    const d = oben(k, { ab: t, blick: [[0, 0], [.15, 0], [t - .1, SCHRAEG]], extra: { tasche: 1 }, look: [0, .3], pitch: .1 }); H.einrasten(k, d, a + .05); }, { weg: .5 });
  Z(11, 'HO.t_banknah', k => { wieb(k, { schatten01: 1, dy: 10, talk: true, noblink: true, arms: ISST(-.02) }); kiste(k); oben(k, { look: [.3, 0], pitch: 0, extra: { tasche: 1 }, emo: 'deadpan', noblink: true }); }, { weg: .5, cam: [1000, 575, 1.15], mood: 'keine' });
  const hz = (u, z0, v = 0) => { let z = z0 - .115; for (let i = 0; i < 4; i++) { const T = (v + Math.sqrt(v * v + 19.6 * z)) / 9.8; if (u < T) return .115 + z + v * u - 4.9 * u * u; u -= T; v = (9.8 * T - v) * .42; z = 0; } return .115; }, rollt = (u, v, tau) => v * tau * (1 - Math.exp(-u / tau));   // Ball: freier Fall mit Huepfern (Hoehe in m nach u s), Weg in m mit Auslaufen
  Z(12, 'HO.t_banknah', k => { const t = D.at(k, 12, 'Pock') + .02; H.pock(k, t); wieb(k, { schatten01: 1, dy: 10, noblink: true, arms: ISST(.05) }); kiste(k);
    const r = kf([[0, 0], [t, 0], [t + .06, .03, 'out'], [t + .4, 0]], k.t);
    oben(k, { platz: [KX + .03 + r, .5, .33], look: [.3, 0], pitch: 0, extra: { tasche: 1 }, emo: 'deadpan', noblink: true });
    const TR = [KX - .3, .42, 1.05]; if (k.t <= t) H.ball(k, [-1.45, .42, 1.2], TR, t - .2, t, { vorher: 0 }); if (k.t > t) { const u = Math.max(0, k.wt - t), s = rollt(u, 1.1, .8); H.ball(k, TR, [KX - .75, .3, .115], t, t + .5, { welt: [TR[0] - s, TR[1] - s * .27, hz(u, TR[2])], rot: -s * 300 }); }
  }, { weg: .5, off: -.22 });
  Z(13, 'HO.t_banknah', k => { wieb(k, { schatten01: 1, dy: 10, noblink: true, arms: ISST(.05) }); kiste(k); oben(k, { look: [.4, -.1], pitch: 0, extra: { tasche: 1 }, emo: 'smug', noblink: true }); }, { weg: .5, cam: [960, 480, 1.15] });
  // Schlussbild: beginnt nach dem Halten, laeuft bis zum Folgenende (Kauen und Tropfen wiederholen sich, Kamera verteilt ihren Weg auf k.d), ohne Schwarzblende.
  // Beide stehen 1,25 m naeher an der Kamera als sonst, mit gleichem Abstand zueinander: grosser Ruecken, Bank dahinter statt vor Wiebke
  Z(13, 'HO.t_ruecken', k => { const zu = [-1.07, -.64, .06], biss = [[0, ISST(.05)]]; for (let t = .5; t < k.d + 2; t += 2.4) biss.push([t, ISST(-.3, .42)], [t + 1.2, ISST(.05)]);
    wieb(k, { schatten01: 1, platz: [WB.welt[0] + zu[0], WB.welt[1] + zu[1], zu[2]], dy: 10, schatten: 0, arms: biss });
    oben(k, { platz: [KX - .05 + zu[0], .62 + zu[1], .33 + zu[2]], blick: 30, lean: Math.sin(k.t * 1.5) * .5, arms: { L: [.5, -.36, 'relax', 0, 'front', 'oben', .45], R: [.16, .6, 'relax', 0, undefined, 1] }, kopf: 0, look: [.3, 0], pitch: 0, extra: { ruecken: BALLFLECK(k.t) }, noblink: true }); }, { off: 1.42, weg: [0, .5, 'lin'], mood: 'ende' });
};
