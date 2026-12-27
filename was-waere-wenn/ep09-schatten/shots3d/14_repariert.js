// Kapitel 14 - Repariert (Do 10:00 Schulhof, 16:05 Bushaltestelle, abends Flur und Kueche; Fr Fruehstueck). Fahrten: e9_schulhof t_aboden, t_banknah, t_bank; e9_bushalt prof, hinten; e7_flur reihe; flur n1; kueche e2k1, e2k3, e2k7, e2k8.
// Bank und Bushaltestelle sind die Bilder aus 01 und 07, nur ohne Wiebke: gleiche Fahrt, DU auf H.PL.HO.DU / H.PL.BU.DU, der Platz davor bleibt leer.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 14), { Z, F, PL } = H, C = require('./_teil_c')(H), TA = require('./_teil_a')(H, T), { P, shape, line, rr, ell, poly, smooth, kf, rnd } = T, EMO = require('../../engine/rig').EMO, D = Math.PI / 180;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  EMO.boden14 = { eyes: 'open', brow: [2, 12], mouth: 'flat' };               // Wiebke guckt auf den Boden: offen, sonst sieht man die Pupillen unten nicht
  EMO.zu14 = { eyes: 'squint', brow: [8, 20], mouth: 'wavy' };
  const HAUT = require('../cast.js').du.skin;
  const RUHE = [.18, .93, 'relax'], HEMD = { outfit: 'tshirt', top: '#f6e7c6', cuff: '#e6d2a4', badge: undefined, sleeve: undefined }; // der Pulli haengt am Haken

  // ---------- Requisiten ----------
  const spritz = (c, b, y0, y1, n, s) => { for (let i = 0; i < n; i++) c.beginPath(), c.ellipse(-b + rnd(i + s) * 2 * b, y0 + rnd(i + s + 5) * (y1 - y0), 5 + rnd(i + s + 9) * 9, 4 + rnd(i + s + 3) * 7, rnd(i) * 3, 0, 7), c.fillStyle = '#7a5230', c.fill(); };
  const abdruck = (c, f, f2) => { const x = 4, y = 122, e = (a, b, q, g) => { c.beginPath(); c.arc(a, b, q, 0, 7); c.fillStyle = g; c.fill(); }; e(x, y, 36, f); c.fillStyle = f2; c.beginPath(); poly([0, 1, 2, 3, 4].map(i => [x + Math.sin(i * 72 * D) * 13, y - Math.cos(i * 72 * D) * 13]))(c); c.fill(); for (let i = 0; i < 5; i++) { const w = i * 72 * D; line(c, [[x + Math.sin(w) * 12, y - Math.cos(w) * 12], [x + Math.sin(w) * 23, y - Math.cos(w) * 23]], 4, f2); e(x + Math.sin(w) * 27, y - Math.cos(w) * 27, 6, f2); } };
  P.reg('e9c_pulli', (c, o, t) => { P.draw(c, 'e9_pulli', { ...o, fleck: 0 }, t); abdruck(c, '#0f5f57', '#1f9d8f'); spritz(c, 50, 172, 208, 24, 3); });
  P.reg('e9c_jacke', (c, o, t) => { P.draw(c, 'e9_jacke', { ...o, flecken: 0 }, t); line(c, [[-92, 96], [-98, 200]], 14, '#6f9a4a'); abdruck(c, '#5f8f7c', '#8fd6b4'); spritz(c, 50, 172, 208, 24, 3); });
  P.reg('e9c_wanduhr', (c, o, t) => { shape(c, ell(0, 0, 104), '#d84a3c', { lw: 9, shW: 14 }); shape(c, ell(0, 0, 84), '#fffdf4', { lw: 6, sh: false }); for (let i = 0; i < 12; i++) { const a = i * 30 * D; line(c, [[Math.sin(a) * 74, -Math.cos(a) * 74], [Math.sin(a) * 62, -Math.cos(a) * 62]], i % 3 ? 4 : 7); } c.save(); c.scale(.8, .8); P.draw(c, 'e9_zeiger', { h: 7, m: 15 }, t); c.restore(); const s = Math.floor(t * 2 + 6) * 6 * D; line(c, [[0, 0], [Math.sin(s) * 70, -Math.cos(s) * 70]], 4, '#e2483d'); });
  P.reg('e9c_lasterfront', (c, o, t) => { c.translate(0, Math.sin(t * 31) * 4); for (const d of [-1, 1]) shape(c, rr(d * 330 - 65, -230, 130, 232, 30), '#2b2a4a', { lw: 11, sh: false }); shape(c, rr(-460, -1340, 920, 1080, 24), '#fff3dc', { lw: 14, shW: 60 }); shape(c, rr(-420, -1120, 840, 900, 60), '#3f8f88', { lw: 14, shW: 50 }); shape(c, rr(-350, -1030, 700, 380, 46), '#cfeaf6', { lw: 12, sh: false }); line(c, [[-250, -690], [-60, -980]], 26, 'rgba(255,255,255,.5)'); for (let i = 0; i < 4; i++) line(c, [[-190, -520 + i * 44], [190, -520 + i * 44]], 14, '#2f6f6a'); for (const d of [-1, 1]) { shape(c, ell(d * 310, -420, 62), '#fff3b8', { lw: 11, shW: 10 }); shape(c, rr(d * 480 - 34, -1010, 68, 190, 16), '#33344e', { lw: 9, sh: false }); } shape(c, rr(-450, -300, 900, 96, 24), '#dfe4ee', { lw: 12, shW: 14 }); });
  // Rueckenkratzer flach auf dem Tisch: m = Mitte, quer = Laengsachse in Weltgrad, s = Groesse
  const TZ = .752, kratzerflach = (k, m, quer, s = .85, o = {}) => { const a = quer * D, u = [Math.cos(a), Math.sin(a)], v = [u[1], -u[0]], w = .9 * s, h = .34 * s, e = (x, y) => [m[0] + u[0] * x + v[0] * y, m[1] + u[1] * x + v[1] * y, TZ + (o.hoch || 0)];
    H.inwelt(k, [e(-w / 2, -h / 2), e(w / 2, -h / 2), e(-w / 2, h / 2)], w, h, c => { c.scale(s / 400, s / 400); c.translate(200, 68); c.save(); c.globalAlpha = .28; c.fillStyle = '#5a2a14'; c.beginPath(); c.ellipse(-18, 12, 150, 13, 0, 0, 7); c.fill(); c.restore(); c.rotate(-90 * D); c.translate(0, 60); P.draw(c, 'e9_kratzer', { schild: 0 }, 0); c.translate(0, -60); c.rotate(90 * D); line(c, [[-10, 6], [30, 30]], 4); c.save(); c.translate(66, 38); shape(c, poly([[-44, 0], [-28, -24], [46, -24], [46, 24], [-28, 24]]), '#fffdf4', { lw: 6, shW: 7 }); H.tx(c, '3 €', 10, 1, 38, '#e2483d'); c.restore(); }, { spiel: .03 }); };

  // Ballabdruck auf DUs RUECKEN (der Schalter ballfleck in cast.js malt ihn auf die Brust)
  const G = D;
  const BALLFLECK = (c, q) => { const f = '#13695f', d = '#083f3b', y0 = 6, R0 = 58, p5 = (x, y, r, w) => q.poly([0, 1, 2, 3, 4].map(j => [x + Math.sin(j * 72 * G + w) * r, y - Math.cos(j * 72 * G + w) * r])), o = { lw: 0, sh: false };
    q.shape(c, q.ell(0, y0, R0, R0), f, o); q.shape(c, p5(0, y0, R0 * .34, 0), d, o); for (let j = 0; j < 5; j++) { const a = j * 72 * G, x = Math.sin(a), y = -Math.cos(a); q.line(c, [[x * R0 * .34, y0 + y * R0 * .34], [x * R0 * .64, y0 + y * R0 * .64]], 6, d); q.shape(c, p5(x * R0 * .78, y0 + y * R0 * .78, R0 * .2, a), d, o); }
    q.line(c, [[14, y0 + 50], [14, y0 + 84]], 8, f); q.shape(c, q.ell(14, y0 + 88, 7, 10), f, o); };
  const FLECK = { ruecken: BALLFLECK }, SPRITZ = (c, q) => { BALLFLECK(c, q); for (let i = 0; i < 26; i++) q.shape(c, q.ell(-74 + rnd(i + 3) * 148, 66 + rnd(i + 8) * 52, 6 + rnd(i + 12) * 9, 5 + rnd(i + 6) * 7, rnd(i) * 3), '#7a5230', { lw: 0, sh: false }); };   // Spritzer: untere Haelfte des Rueckens
  // an der Bank vorbei aufs freie Pflaster gedreht, auf Sitz und Lehne zerfaellt er in Stuecke
  const bankschatten = (k, d) => H.schatten(k, d, { sonne: [-.75, .55, -.62], karte: false, dreh: 20, legs: 'stand', arms: { L: [.42, .75, 'open'], R: [.42, .75, 'open'] } });
  const hofuhr = (k, h) => H.zeiger(k, 'uhr', h, 0, .34);
  // ---------- Schulhof ----------
  // 1 Der Schatten holt schon aus und macht einen Satz nach vorn, DU steht nur da. Platz, Licht und Schild wie auf dem Hof in 01 (Teil A)
  const SATZ = { arms: { L: F(.25, -.25, .9, 'open'), R: F(.25, .1, .9, 'open') } }, HOLT = { L: F(.5, .1, -.95, 'open'), R: F(.5, -.3, -.95, 'open') }, WEITARM = { L: F(.3, -.55, .85, 'open'), R: F(.3, .05, 1, 'open') };
  Z(1, 'HO.t_aboden', k => { const s = Math.min(.5, k.d * .3), l = s + .5; k.sfx('swish', s, .2); const d = H.du(k, TA.HOF.DU, 60, { look: [.4, .6], pitch: .3, noblink: true });
    TA.hof(k, d, { uhr: ['10:00', .1], uhrbei: [.5, -3.7, 0], dreh: 80, extra: TA.lang(1.5, 1.6), legs: [[0, 'lunge'], [s, 'run'], [l, 'lunge']], freq: .01, arms: [[0, HOLT], [s, WEITARM], [l + .1, SATZ.arms]], lean: [[0, 20], [s, 20], [s + .15, 26], [l, 26], [l + .3, 10]], dy: [[0, 0], [s, 0], [s + .22, -120, 'out'], [l, 0, 'in']] }); }, { weg: [.2, .5, 'lin'], mood: 'gemuetlich' });
  // 2 Daumen hoch, DU huepft einmal nach
  const HO = PL.HO.DU.welt;
  Z([1, 'Wackelkontakt'], 'HO.t_banknah', k => { const h = k.d * .55; k.sfx('hop', h, .25); hofuhr(k, 9); H.du(k, HO, -130, { emo: [[0, 'smile'], [.5, 'smug']], arms: { L: RUHE, R: F(.12, .16, .6, 'thumb') }, look: [[0, .1, .5], [h, 0, .1]], pitch: .15, noblink: true, dy: [[0, 0], [h, 0], [h + .16, -60, 'out'], [h + .34, 0, 'in']] }); }, { weg: .5 });
  // 3 Meister vor vollendetem Werk
  Z(2, 'HO.t_banknah', k => { const e = k.le(2); hofuhr(k, 9); H.du(k, HO, [[0, -130], [e, -130], [e + .5, -100]], { emo: [[0, 'neutral'], [e, 'proud']], arms: 'hips', look: [0, .35], pitch: [[0, .2], [e, .2], [e + .3, -.05]], noblink: true }); }, { weg: .5, cam: [960, 470, 1.16] });
  // 4 Genau das Bild von 01, nur ohne Wiebke
  Z(3, 'HO.t_bank', k => { hofuhr(k, 10); const d = H.du(k, PL.HO.DU, 180, { noblink: true, look: [[0, .1, .55], [.7, .1, .55], [1.0, .1, .1]], pitch: .15 }); bankschatten(k, d); }, { weg: [0, .35, 'lin'], mood: 'keine' });
  // 5 Schulterblick, Ball, Satz nach vorn
  const hz = (u, z0, v = 0) => { let z = z0 - .115; for (let i = 0; i < 4; i++) { const T = (v + Math.sqrt(v * v + 19.6 * z)) / 9.8; if (u < T) return .115 + z + v * u - 4.9 * u * u; u -= T; v = (9.8 * T - v) * .42; z = 0; } return .115; }, rollt = (u, v, tau) => v * tau * (1 - Math.exp(-u / tau));   // Ball: freier Fall mit Huepfern (Hoehe in m nach u s), Weg in m mit Auslaufen
  Z([3, 'Ball'], 'HO.t_bank', k => { const p = k.w('Pock'), A = [...HO], B = [.86, -.28]; k.sfx('whoosh', Math.max(0, p - .4), .15); H.pock(k, p); hofuhr(k, 10);
    const hin = [[0, ...A], [p, ...A], [p + .3, ...B, 'out']], da = k.wt >= p, u = k.wt - p;
    if (!da) H.ball(k, [-3.4, .5, 1.5], [.52, .5, 1.05], p - .42, p, { schatten: 0 });
    const d = H.du(k, hin, [[0, -28], [p, -28]], { kopf: [[0, 0], [.2, 0], [.55, -75], [p, -75], [p + .2, 0]], look: [0, .2], pitch: [[0, .1], [p, .1], [p + .1, .3], [p + .8, .2]], lean: [[0, 0], [p, 0], [p + .1, 24, 'out'], [p + .42, 16], [p + .8, 0]], legs: [[0, 'stand'], [p, 'jump'], [p + .34, 'stand']], arms: [[0, 'down'], [p, SATZ.arms], [p + .5, 'down']], emo: [[0, 'neutral'], [.4, 'curious'], [p, 'surprised'], [p + .5, 'neutral']], dy: [[0, 0], [p, 0], [p + .15, -50, 'out'], [p + .3, 0, 'in']], noblink: true, extra: da ? FLECK : {} });
    bankschatten(k, d);
    if (da) { const u = cl((k.wt - p) / .55), s = rollt(k.wt - p, 3.2, .75), W = [.5 - s, .42 - s * .37, hz(k.wt - p, 1.0, 1.2)], q = k.p3(W[0], W[1], 0); k.draw(c => { c.save(); c.globalAlpha = lerp(.2, .5, u); c.filter = 'blur(4px)'; c.fillStyle = 'rgb(40,24,58)'; c.beginPath(); c.ellipse(q.x + 4, q.y, q.ppm * .11, q.ppm * .035, 0, 0, 7); c.fill(); c.restore(); }); H.ball(k, [.5, .42, 1.0], [-.9, -.1, .115], p, p + .55, { welt: W, rot: -s * 300, schatten: 0 }); } }, { weg: [.35, .6, 'lin'] });

  // ---------- Bushaltestelle ----------
  const ruhig = (k, d) => H.schatten(k, d, { sonne: /prof/.test(k.shot.opt.fahrt) ? [.9, -.03, -.58] : [-.5, .75, -.6], karte: false, dreh: 20, legs: 'stand', arms: { L: [.42, .75, 'open'], R: [.42, .75, 'open'] } });   // tadellos da, ohne Wackler; in prof auf den freien Gehweg gedreht, sonst liegt er unter dem Bildrand
  const NASS = { ruecken: SPRITZ };
  const tropfen = (k, d, n = 9) => k.draw(c => { for (let i = 0; i < n; i++) { const u = (k.t * 1.5 + rnd(i)) % 1, x = d.head[0] + (rnd(i + 4) - .5) * d.r * 2.6, y = d.head[1] + d.r * (.2 + rnd(i + 8) * 2.4) + u * u * d.ppm * .5; c.save(); c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(x, y, d.ppm * .009, d.ppm * .018, 0, 0, 7); c.fillStyle = i % 3 ? '#8a6238' : '#a98253'; c.fill(); c.restore(); } });
  Z([3, 'Bushaltestelle'], 'BU.prof', k => { k.sfx('engine', .1, .3); ruhig(k, H.du(k, PL.BU.DU, -90, { noblink: true, look: [[0, 0, .55], [k.d * .6, 0, .55], [k.d * .75, .3, .1]], pitch: .2, extra: FLECK }));
    k.prop('e9c_lasterfront', { welt: [[0, 19, -2.7, -.12], [k.d, 5.2, -2.7, -.12, 'lin']], breit: 1, schlag: 0, weit: 1.6, gross: 3.8 }); }, { weg: [0, .4, 'lin'] });
  Z([3, 'Laster'], 'BU.hinten', k => { k.sfx('horn', 0, .12); const t0 = .22; ruhig(k, H.du(k, PL.BU.DU, [[0, -90], [.34, 40]], { emo: [[0, 'neutral'], [t0 + .1, 'zu14']], look: [0, .4], noblink: true, extra: k.wt < t0 + .4 ? FLECK : NASS })); H.pfuetze(k, t0, { hoehe: 1.15 });
    k.prop('e9_laster', { welt: [[0, 2.6, -2.6, -.12], [.42, -6.5, -2.6, -.12, 'lin']], blick: 180, fahr: 1, schlag: 0, weit: 4.2, gross: 3.8 }); }, { off: .2, weg: .5 });
  Z([3, 'sehr'], 'BU.prof', k => { k.sfx('drip', .1, .3); k.sfx('flap', .25, .3); const sch = k.t > .15 && k.t < .7 ? Math.sin(k.t * 46) : 0; const d = H.du(k, PL.BU.DU, -8, { kopf: -58, emo: [[0, 'zu14'], [.6, 'deadpan']], arms: { L: [.34, .72, 'open'], R: [.34, .72, 'open'] }, rot: sch * 4, look: [sch * .5, .3], pitch: .15, noblink: true, extra: NASS }); k.draw(c => { for (const [x, y, r] of [[-.42, .3, .06], [-.2, .5, .05]]) { c.beginPath(); c.ellipse(d.head[0] + x * d.r, d.head[1] + y * d.r, r * d.r, r * d.r * .8, x, 0, 7); c.fillStyle = '#8a6238'; c.fill(); } }); ruhig(k, d); tropfen(k, d, 14); k.sfx('drip', .8, .3); }, { weg: .5, cam: [960, 560, 1.12] });

  // ---------- Flur ----------
  const JH = [-.92, 1.18, 1.6], PH = [-.33, 1.18, 1.6], haengt = (k, n, p, o = {}) => k.prop(n, { welt: [p[0], p[1], 0], hoch: p[2], tiefe: -.15, s: 1.08, unten: 1, gross: 1, schatten: 0, wand: [.03, .02, .35], ...o });
  const haken = k => k.prop('e9c_haken', { welt: [PH[0], PH[1] + .02, 0], hoch: PH[2] + .02, schatten: 0, unten: .3, gross: .5 });
  // 9 Der Pulli kommt an den Haken neben Wiebkes Jacke
  Z(4, 'FL.reihe', k => { const h = k.w('Jacke') - .2, an = k.wt >= h; k.sfx('click', h, .3); haken(k); haengt(k, 'e9c_jacke', JH);
    if (an) haengt(k, 'e9c_pulli', PH, { rot: [[h, 7], [h + .2, -4], [h + .4, 2], [h + .6, 0]] });
    const d = H.du(k, [[0, 1.05, .5], [h - .15, .22, .72]], [[0, 170], [h - .2, 170], [h, 140], [h + .4, 140], [h + 1, 200]], { extra: HEMD, arms: [[0, { L: F(.05, .3, .75), R: F(.05, .3, .75) }], [h - .5, { L: F(.05, -.35, .85), R: F(.05, -.35, .85) }], [h + .25, 'down']], look: [0, 0], pitch: 0 });
    if (!an) H.an(k, d, 'R', 'e9c_pulli', { liegt: 1, dx: 0, dy: -30 }); }, { weg: [.36, .46, 'lin'] });
  // 10, 11 Beide Ruecken nah: gleicher Fleck, gleiche Spritzer (Ausschnitt gross, Hintergrund darf weich sein)
  P.reg('e9c_haken', c => { shape(c, rr(-20, -34, 40, 66, 9), '#b5703a', { lw: 7, shW: 8 }); shape(c, ell(0, -10, 13), '#e0b04a', { lw: 6, sh: false }); });
  const beide = k => { haken(k); haengt(k, 'e9c_jacke', JH); haengt(k, 'e9c_pulli', PH); };
  Z([4, 'runder'], 'FL.reihe', beide, { weg: .42, cam: [[0, 700, 440, 2.0], [3, 700, 440, 2.12, 'lin']] });
  Z([4, 'Auf'], 'FL.reihe', beide, { off: -.45, weg: .42, cam: [[0, 700, 520, 2.8], [1.2, 700, 520, 2.86, 'lin']] });
  // 12 Riecht daran
  Z(5, 'FL.n1', k => { const e = k.le(5), v = Math.max(.25, k.l(5) - .3); k.sfx('swish', .05, .08); haken(k); k.prop('e9c_jacke', { welt: [-.75, 1.18, 0], hoch: 1.6, tiefe: -.15, unten: 1, gross: 1, schatten: 0 }); const d = H.du(k, [-.1, .15], -80, { extra: HEMD, talk: true, emo: 'confused', arms: [[0, { L: F(-.14, -.42, .66), R: F(-.14, -.42, .66) }], [v, { L: F(-.12, .34, .7), R: F(-.12, .34, .7) }]], look: [[0, .1, .5], [k.d * .4, .1, .5], [k.d * .6, .3, 0]], pitch: [[0, .2], [e, .1], [e + .4, .32]] });
    k.draw(c => { const x = (d.handL[0] + d.handR[0]) / 2, y = (d.handL[1] + d.handR[1]) / 2, z = d.ppm / 400 * .95; c.save(); c.translate(x, y); c.scale(z, z); P.draw(c, 'e9c_pulli', { liegt: 1 }, 0); c.restore(); for (const h of [d.handL, d.handR]) { c.beginPath(); c.arc(h[0], h[1], d.ppm * .035, 0, 7); c.fillStyle = HAUT; c.fill(); c.lineWidth = 5; c.strokeStyle = T.INK; c.stroke(); } }); }, { off: -.55, weg: [.2, .5, 'lin'] });

  // ---------- Kueche ----------
  // Tisch: Rueckenkratzer erst vorn in der Mitte (KV), dann an Wiebkes Platz (KW); Teller, Eieruhr, Marmelade nur am Freitag
  const KV = [1.76, .24], KW = [2.06, .25], TELLER = [2.3, .56], KG = .56;
  P.reg('e9c_marmelade', c => { shape(c, rr(-34, -78, 68, 78, 14), '#c8324a', { lw: 7, shW: 14 }); shape(c, rr(-26, -56, 52, 34, 5), '#fffdf4', { lw: 5, sh: false }); shape(c, rr(-37, -94, 74, 22, 7), '#fff3dc', { lw: 7, shW: 6 }); });
  const teller = (k, kalt = 0) => { const a = -36 * D, u = [Math.cos(a), Math.sin(a)], v = [u[1], -u[0]], e = (x, y) => [TELLER[0] + u[0] * x + v[0] * y, TELLER[1] + u[1] * x + v[1] * y, TZ + .004], b = .42;
    H.inwelt(k, [e(-b / 2, -b / 2), e(b / 2, -b / 2), e(-b / 2, b / 2)], b, b, c => { c.scale(1 / 400, 1 / 400); c.translate(84, 84); shape(c, ell(0, 0, 76), '#ffffff', { lw: 6, shW: 8 }); shape(c, ell(0, 0, 54), '#eef0f4', { lw: 2, sh: false }); shape(c, rr(-40, -38, 80, 76, 16), '#c98a4a', { lw: 5, sh: false }); shape(c, rr(-32, -30, 64, 60, 12), '#f0c98a', { lw: 0, sh: false }); const q = 1 - kalt; shape(c, rr(-17 - 7 * q, -15 - 6 * q, 34 + 14 * q, 30 + 12 * q, 6 + 9 * q), kalt > .5 ? '#f6e08a' : '#ffd84a', { lw: 4, sh: false }); if (q > .3) { c.globalAlpha = q; c.fillStyle = '#fff6c0'; c.beginPath(); c.ellipse(-6, -7, 10, 5, -.4, 0, 7); c.fill(); } }, { spiel: .03 });
    if (kalt < .98) k.draw(c => { const p = k.p3(TELLER[0], TELLER[1], TZ + .04), g = p.ppm / 400; for (let i = 0; i < 3; i++) { const w = (k.wt * .5 + i / 3) % 1; c.save(); c.globalAlpha = .6 * Math.sin(w * Math.PI) * (1 - kalt); c.lineCap = 'round'; c.lineWidth = 13 * g; c.strokeStyle = '#ffffff'; c.beginPath(); for (let j = 0; j <= 10; j++) { const y = -w * 90 - j * 7, x = (i - 1) * 24 + Math.sin(j * .8 + k.wt * 3 + i) * 8; j ? c.lineTo(p.x + x * g, p.y + y * g) : c.moveTo(p.x + x * g, p.y + y * g); } c.stroke(); c.restore(); } }); };
  const MARM = [2.33, .27], EI = [1.55, .54], fruehstueck = (k, kalt, ohne) => { teller(k, kalt); kratzerflach(k, KW, -36, KG); if (!ohne) k.prop('e9c_marmelade', { welt: [...MARM, TZ], s: .62, schatten: 0 }); k.prop('e9_eieruhr', { welt: [...EI, TZ + .045], s2: 1.2, rest: 0, schatten: 0 }); };
  // 13 Der Rueckenkratzer, 3 Euro
  Z(6, 'KU.e2k8', k => { kratzerflach(k, KV, -36, .72); }, { weg: .5, mood: 'ruhig', cam: [[0, 1000, 640, 1.06], [3.2, 1000, 660, 1.16, 'lin']] });
  // 14 Auf Wiebkes Platz geschoben, geradegerueckt, dann in die Hand genommen und ueber die Schulter vorgemacht
  Z([6, 'Drei'], 'KU.e2k1', k => { const u = T.EASE.io(cl((k.wt - .15) / .75)), n = 1.45, da = k.wt < n, w = k.wt > 1.0 && k.wt < 1.3 ? Math.sin((k.wt - 1.0) / .3 * Math.PI) * 6 : 0; k.sfx('swish', .2, .12);
    if (da) kratzerflach(k, [lerp(1.78, 2.12, u), .14], -8 + w, .72);
    const L = RUHE, AB = v => ({ L, R: F(.02, .02, v, 'open') }), O1 = { L, R: F(.3, -.42, -.12) }, O2 = { L, R: F(.3, -.16, -.2) }, q = n + .55;
    H.du(k, [2.52, .02], [[0, 180], [n, 180], [n + .5, 206]], { extra: HEMD, noblink: true, emo: [[0, 'neutral'], [n + .3, 'smile'], [q + .7, 'smug']], look: [[0, .1, .6], [n, .1, .6], [n + .3, .1, .05]], pitch: [[0, .25], [n, .25], [n + .3, 0]], hold: da ? undefined : { R: H.halt('du', 'e9_kratzer', { schild: 0, s: .85, rot: [[n, -90], [n + .1, -90], [n + .42, -220, 'io'], [q + .4, -204], [q + .8, -222], [q + 1.2, -204], [q + 1.6, -222]] }) },
      arms: k.wt < n - .1 ? AB(lerp(.98, .62, u)) : [[0, AB(.62)], [n + .1, { L, R: F(.12, .3, .5) }], [n + .48, O1], [q + .4, O2], [q + .8, O1], [q + 1.2, O2], [q + 1.6, O1]] }); }, { weg: [0, .55, 'lin'], cam: [1060, 560, 1.12] });
  // 15 Freitag. Der Kratzer liegt unberuehrt neben dem Teller
  const stuhlschatten = (k, wo = [.9, .3, 0], so = [-1, 0, -.58]) => H.schatten(k, wo, { sonne: so, karte: false, dreh: 12, legs: 'wide', arms: { L: [.5, .7, 'open'], R: [.5, .7, 'open'] } });
  const uhrKU = k => k.prop('e9c_wanduhr', { welt: [1.89, 2.42, 2.47], s: .56, schatten: 0 });
  Z(7, 'KU.e2k7', k => { const g = Math.max(.5, k.w('Wiebke') - .35); /* Blick geht dem Wort voraus: sie guckt gut eine Sekunde lang auf den Schatten */ uhrKU(k); for (let i = 0; i < 4; i++) k.sfx('tick', .15 + i * .5, .2); H.sitz(k, 'wiebke', PL.KU.WIEBKE, { noblink: true, look: [[0, -.1, .3], [g, -.1, .3], [g + .3, -.6, 2.1]], pitch: [[0, 0], [g + .05, 0], [g + .4, .5]], emo: [[0, 'neutral'], [g + .1, 'boden14']] }); stuhlschatten(k, [.7, .4, 0], [-1, .4, -1.15]); fruehstueck(k, 0); H.sitz(k, 'du', PL.KU.DU, { arms: { L: F(-.02, .5, .6, 'relax'), R: F(.0, .3, .7) }, toast: 1 }); }, { weg: [0, .4, 'lin'] });
  // 16 Neben DUs Stuhl: der Schatten, ganz ruhig
  Z([7, 'Boden'], 'KU.e2k3', k => { const d = H.sitz(k, 'du', PL.KU.DU, { arms: { L: F(-.02, .5, .6, 'relax'), R: F(0, .22, .7) }, toast: 1 }); stuhlschatten(k); fruehstueck(k, .4); H.schulter(k, 'wiebke', 1, { look: [-.4, .5], dist: 1.12, weit: .66 }); }, { weg: .5 });
  // 17 Der Toast wird kalt. DU greift daran vorbei zur Marmelade
  Z([7, 'bis'], 'KU.e2k8', k => { const e = k.le(7), kalt = cl(k.wt / Math.max(.6, e)), g = .15, x = kf([[0, 0], [g, 0], [g + .45, 1, 'out'], [g + .65, 1], [g + 1.15, 0, 'in']], k.wt), hat = k.wt > g + .55; H.sitz(k, 'wiebke', PL.KU.WIEBKE, { noblink: true, look: [-.5, 1], pitch: .3 }); fruehstueck(k, kalt, hat); if (x < .01) return;
    const m = k.p3(MARM[0], MARM[1], TZ + .07), X = lerp(-260, m.x - 60, x), Y = lerp(1000, m.y + 8, x), w = Math.atan2(-420, 900), z = m.ppm / 400 * .62;
    k.draw(c => { if (hat) { c.save(); c.translate(X + 60, Y - 8 + .07 * m.ppm); c.scale(z, z); P.draw(c, 'e9c_marmelade', {}, 0); c.restore(); } T.tube(c, [X - 2100, Y + 1150], [X - 900, Y + 420], [X, Y], 104, '#1f9d8f'); c.save(); c.translate(X, Y); c.rotate(w); shape(c, rr(-12, -58, 36, 116, 12), '#187f74', { lw: 8, shW: 10 }); c.restore(); T.hand(c, 'grip', X + 46, Y - 10, w, 1, 2.3, HAUT); }); }, { weg: .5, cam: [1130, 620, 1.18] });
};
