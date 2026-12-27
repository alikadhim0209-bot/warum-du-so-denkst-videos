// Kapitel 13, Strand: Taucherbrille zur Sicherheit, Meer im Kuechenfenster, Erste Reihe, Wandertag auf dem Dach, zwei Ziegel.
// SITZORDNUNG (gilt auch fuer Kapitel 14): hinten sitzt SITZ[i] auf 'dach<i+1>'. Vorn k1b..k14b mit Luecke vor DU: x -3.42..0.18 (k1b..k7b, Schritt .6) und 1.98..4.98 (k8b..k14b, Schritt .5), siehe VORN; hinten dach15..20 = k15b..k20b,
//   dach21 = juleb, dach22 = du13t (Skischuhe), dach23..28 = k21b..k26b. Fuer die Fahrt t_dach (Kap. 14) nur dach23..25 (k21b, k22b, k23b) weglassen.
const SITZ = [...Array.from({ length: 20 }, (_, i) => `k${i + 1}b`), 'juleb', 'du13t', ...Array.from({ length: 6 }, (_, i) => `k${i + 21}b`)];
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, gang } = H, { P, INK, clamp, rnd, col, line, shape, rr, ell, smooth, shade } = T, shade_ = f => shade(f, -.2);

  // ---------- Dach ----------
  // Vordere Reihe rueckt je sieben nach links und rechts zusammen: durch die Luecke sieht man DU und Jule ganz, mit Fuessen.
  const VORN = i => { const x = i < 7 ? -3.42 + i * .6 : 4.98 - (13 - i) * .5, u = (x + 3.2) / .6, a = clamp(Math.floor(u), 0, 12); return `dach${a + 1}>dach${a + 2}@${clamp(u - a).toFixed(3)}`; };
  const HALT = ['lap', 'armrest', 'lap', 'hug', 'lap', 'lap', 'armrest', 'lap'], KAP = { tiefe: -.2, arms: 'hips', emo: 'smug', look: [0, -.1], pitch: -.12 };
  const dach = (k, alle = () => ({}), je = {}) => { const r = {}; for (const i of [...Array(28).keys()].sort((a, b) => (b > 13) - (a > 13) || a - b)) { const n = SITZ[i], du = n === 'du13t', t0 = rnd(i + 31) * 1.6, l = (rnd(i) - .5) * .8;
    r[n] = H.sitzt(k, n, i < 14 ? VORN(i) : 'dach' + (i + 1), -90 + (du || n === 'juleb' ? 0 : i === 7 ? -34 : i === 8 ? -24 : (rnd(i + 3) - .5) * 24), { arms: HALT[(i * 5) % 8], emo: ['happy', 'neutral', 'smile', 'neutral', 'joy'][(i * 3) % 5], look: [[t0, l, 0], [t0 + .15, -l, .1]], swing: i % 3 ? 0 : .5, phase: rnd(i + 20) * 6, ...{ boden: i < 14 ? 6.75 : 7.83 }, blinz: rnd(i + 9) * 3, ...(du ? KAP : {}), ...alle(i, n), ...(je[n] || {}) }); } return r; };

  // ---------- Requisiten ----------
  // Wandertag-Zettel gross: oben der Titel, beim Treffpunkt Radierspuren; strich 0..1 zieht den langen Strich
  P.reg('strand_zettel', (c, o) => { shape(c, rr(-250, -170, 500, 340, 10), '#fffdf6', { lw: 9, shW: 26 }); H.tx(c, 'Wandertag', 0, -112, 66, '#3f9f98'); line(c, [[-200, -66], [200, -66]], 5, 'rgba(42,20,104,.25)');
    H.tx(c, 'Treffpunkt:', -112, -14, 44); for (const [x, y, a, b, q] of [[-120, 66, 90, 30, .5], [10, 58, 100, 34, .42], [130, 72, 82, 28, .5], [60, 84, 110, 20, .35]]) { c.beginPath(); c.ellipse(x, y, a, b, -.08, 0, 7); c.fillStyle = `rgba(150,150,178,${q})`; c.fill(); }
    c.lineWidth = 5; c.strokeStyle = 'rgba(110,110,150,.45)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-190 + i * 42, 46 + (i % 3) * 6); c.lineTo(-166 + i * 42, 82 - (i % 2) * 10); c.stroke(); }
    for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(-190 + rnd(i) * 390, 100 + rnd(i + 5) * 34, 9, 4, rnd(i + 8) * 3, 0, 7); c.fillStyle = '#ff8fb0'; c.fill(); }
    if (o.strich > 0) line(c, [[-196, 66], [-196 + 392 * clamp(o.strich), 62]], 13); });

  // Frau Stolls Klemmbrett: Wandertag-Liste, unten ihre Striche; striche 0..2 (gezogen)
  P.reg('strand_klemm', (c, o) => { shape(c, rr(-72, -98, 144, 196, 10), '#a8703c', { lw: 8, shW: 18 }); shape(c, rr(-58, -78, 116, 164, 4), '#fffdf6', { lw: 5, sh: false }); for (const y of [-52, -34, -16]) line(c, [[-42, y], [y === -16 ? 14 : 42, y]], 6, 'rgba(42,20,104,.35)'); for (let i = 0; i < 2; i++) { const u = clamp((o.striche || 0) - i); if (u > 0) line(c, [[-20 + i * 36, 6], [-24 + i * 36, 6 + 60 * u]], 13, '#e2263c'); } shape(c, rr(-30, -112, 60, 26, 7), '#aeb6c6', { lw: 6, sh: false }); });
  // Strandkorb in Folie, wie in der Kulisse gebaut: 1,25 x 1,65 m; knister 0..1 laesst die Glanzstreifen zittern
  P.reg('strand_korb', (c, o, t) => { const fl = '#e2b878', st = o.f || '#3f7fd1', z = (o.knister || 0) * 9, w = i => Math.sin(t * 23 + i * 2.1) * z;
    shape(c, rr(-232, -510, 464, 500, 16), fl, { lw: 9, shW: 40 }); for (let y = -480; y < -20; y += 26) line(c, [[-222, y], [222, y]], 3, shade_(fl)); shape(c, rr(-188, -470, 376, 290, 10), st, { lw: 8, shW: 30 }); for (const x of [-120, 0, 120]) { c.fillStyle = col('#fff6e4'); c.fillRect(x - 18, -464, 36, 278); } shape(c, rr(-196, -196, 392, 44, 12), st, { lw: 8, shW: 12 }); shape(c, rr(-206, -150, 412, 134, 8), fl, { lw: 8, shW: 24 }); for (let y = -128; y < -24; y += 24) line(c, [[-196, y], [196, y]], 3, shade_(fl));
    shape(c, q => { q.moveTo(-238, -478); q.lineTo(-222, -600); q.quadraticCurveTo(0, -634, 222, -600); q.lineTo(238, -478); q.closePath(); }, fl, { lw: 9, shW: 30 }); for (let i = 0; i < 8; i++) shape(c, rr(-236 + i * 59, -484, 59, 40, 8), i % 2 ? '#fff6e4' : st, { lw: 5, sh: false });
    const F = q => { q.moveTo(-272 + w(1), 4); q.quadraticCurveTo(-296 + w(2), -300, -262 + w(3), -590); q.quadraticCurveTo(-190, -652, -24, -668); q.lineTo(24, -668); q.quadraticCurveTo(190, -652, 262 + w(4), -590); q.quadraticCurveTo(294 + w(5), -300, 272 + w(6), 4); q.quadraticCurveTo(140, -14, 0, 4); q.quadraticCurveTo(-140, 18, -272 + w(1), 4); q.closePath(); };
    c.beginPath(); F(c); c.fillStyle = 'rgba(232,246,255,.42)'; c.fill(); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); shape(c, smooth([[-20, -668], [-44, -712], [0, -702], [46, -714], [20, -668]]), '#e4f4ff', { lw: 7, sh: false }); line(c, [[-26, -670], [26, -670]], 18); line(c, [[-26, -670], [26, -670]], 9, '#ff6f5a');
    for (const [i, x, y0, y1, b] of [[7, -222, -540, -170, 26], [8, -176, -440, -260, 12], [9, 150, -230, -40, 20], [10, 206, -560, -400, 16]]) line(c, [[x + w(i), y0], [x - 12 + w(i + 3), (y0 + y1) / 2 + w(i + 1)], [x + 4 + w(i + 5), y1]], b, 'rgba(255,255,255,.85)');
    for (let i = 0; i < 7; i++) line(c, [[-14 + i * 5, -664], [(i - 3) * 46 + w(i), -612], [(i - 3) * 58, -572 + w(i + 2)]], 4, 'rgba(255,255,255,.8)'); });

  // DU im Bett mit Taucherbrille: bu = 0 auf der Stirn, 1 vor den Augen (gleitet, deshalb hier und nicht ueber sp.brille)
  let bu = 0; const TA = H.C.TEILE.TAUCH, BRILLE = { kopfteil: (c, vorn, i) => { c.save(); c.translate(0, -88 * (1 - bu)); TA(c, vorn, { ...i, sp: {} }); c.restore(); } };
  if (!H.C.strand_du) Object.defineProperty(H.C, 'strand_du', { enumerable: false, value: { ...H.C.du13p, ...BRILLE } }); else H.C.strand_du.kopfteil = BRILLE.kopfteil;
  const mischArm = (a, b, u) => ({ L: a.L.map((v, i) => typeof v === 'number' ? v + (b.L[i] - v) * u : v), R: a.R.map((v, i) => typeof v === 'number' ? v + (b.R[i] - v) * u : v) });

  // ---------- Kuechenfenster von aussen: Figur dx m neben der Mitte, hub m hoeher (Hocker, Matti taucht auf) ----------
  const imFenster = (k, n, dx, hub, o = {}) => { const w = [2.88 + dx, .1, .3], q = k.p3(w[0], w[1], w[2] + .8).ppm; return A(k, n, w, -90, { dy: (Array.isArray(hub) ? hub.map(([t, h, e]) => [t, -(.25 + h) * q, e]) : -(.25 + hub) * q), schatten: 0, ...o }); };
  const KLEMM = { L: { p: 'strand_klemm', rot: -8, y: -30, under: false }, R: { p: 'e6_bleistift', rot: 200, y: 6, under: false } };
  const SCHREIBT = { L: [-.05, .5, 'grip', 0, 'front', undefined, .7], R: [-.02, .42, 'grip', 0, 'front', undefined, .85] };
  const busrot = (k, x) => { const a = k.p3(x, -3, 0), b = k.p3(x, -3, 1.5); return -Math.atan2(b.x - a.x, a.y - b.y) * 180 / Math.PI; }; // Tafel weit neben der Bildmitte: Schraeglage aufheben
  const bus = (k, x, o = {}) => k.prop('e6_schulbus', { welt: Array.isArray(x) ? x.map(([t, a, e]) => e ? [t, a, -3, e] : [t, a, -3]) : [x, -3], rot: busrot(k, Array.isArray(x) ? k.kf(x) : x), fahrer: 'busfahrer', ...o });

  // ================= Dienstagabend =================
  const bett = (k, u, o) => { bu = u; const r = H.schlaeft(k, 'strand_du', { f: '#6f8fe0', mund: 0, ...o }); return r; };
  const FAUST = { L: [.5, -.5, 'fist', 0, 'front', undefined, .3], R: [.5, -.5, 'fist', 0, 'front', undefined, .3] }, GREIF = { L: [.16, -.86, 'fist', 0, 'front', undefined, .55], R: [.16, -.86, 'fist', 0, 'front', undefined, .55] }, ZIEH = { L: [.16, -.55, 'fist', 0, 'front', undefined, .55], R: [.16, -.55, 'fist', 0, 'front', undefined, .55] };
  Z(1, 'zimmer_da_bett', k => { const r = bett(k, 0, { emo: 'strain', arms: FAUST }); H.denk(k, 'palme', r, { t0: .25, at: [r.head[0] + r.r * 1.15 + 330, r.head[1] + 70, r.ppm * 1.55] }); k.sfx('pop', .3, .3); }, { mood: 'gemuetlich' });
  Z([1, 'Zur'], 'zimmer_da_bett', k => { const z = k.p01(.55, .95), g = k.p01(.1, .45); bett(k, z, { emo: 'strain', arms: z > 0 ? mischArm(GREIF, ZIEH, z) : mischArm(FAUST, GREIF, g) }); k.sfx('squeak', .6, .5); }, { cam: [860, 500, 1.2], weg: .5 });

  const KLOPF = { R: [-.77, .1, 'relax', .06, 'front', undefined, .35], L: [.18, .93, 'relax'] };
  const ZUG = { L: [.75, .05, 'grip', 0, 'front', undefined, .6], R: [.18, .93, 'relax'] };
  // ================= Mittwoch, 6 Uhr =================
  const kueche = (k, auf, du = {}, muschel, blick = 38) => { k.prop('e6_vorhang', { welt: 'vorhang', auf, schatten: 0, tiefe: -.25 }); if (muschel) k.prop('e6_muschel', { at: [1572, 118, 400], s: .8, shadow: false, ...muschel }); return A(k, 'du13tb', [-.72, 1.25], blick, { sp: { brille: 'oben' }, ...du }); };
  Z(2, 'kueche_me_fen', k => { kueche(k, 0, { look: [[0, .1, .1], [.3, .5, 0]], pitch: [[0, .12], [.6, -.06]] }, {}); k.text('6:00', { at: [330, 130], size: 170, t0: .06, t1: 1.5, color: '#ffe28a', style: 'pop' }); k.sfx('tick', .06, .4); });
  Z([2, 'Rums'], 'kueche_me_fen', k => { H.rums(k, 0); kueche(k, 0, { dy: [[0, 0], [.1, -26, 'out'], [.24, 0, 'in']], arms: [[0, 'down'], [.14, 'balance'], [.42, ZUG]], pitch: -.06, look: [.5, 0] }, { dy: [[0, 0], [.1, -30, 'out'], [.2, -20], [.62, 1050, 'in']], dx: [[0, 0], [.62, 40, 'lin']], rot: [[0, 0], [.62, 240, 'lin']] }); });
  Z([2, 'Meer'], 'kueche_me_fen', k => { kueche(k, [[0, 0], [.32, 1, 'out']], { arms: [[0, ZUG], [.4, KLOPF]], emo: 'smug', noblink: true }, undefined, [[.15, 38], [.5, -42]]); k.sfx('swish', 0, .4); k.sfx('thud', .62, .2); k.sfx('thud', .84, .2); });
  Z([2, 'holt'], 'strand_t_kfen', k => { imFenster(k, 'mama', -.4, -.2, { tiefe: .2, emo: [[0, 'happy'], [.35, 'surprised']], lean: [[0, 0], [.7, 7]], pitch: [[0, 0], [.7, -.25]], arms: [[0, 'down'], [.02, H.EXPOSE]], noblink: true }); k.sfx('gasp', .1, .3); });
  Z(3, 'strand_t_kfen', k => { imFenster(k, 'mattiz', .36, [[0, -.7], [.02, -.7], [.22, .26, 'out']], { emo: 'neutral', noblink: true }); imFenster(k, 'mama', -.4, -.2, { tiefe: .2, emo: 'surprised', lean: 7, pitch: [[0, -.25], [.3, 0]], arms: H.EXPOSE, look: [[.1, 0, 0], [.35, .8, .4]], kopf: [[.15, 0], [.5, 24]], noblink: true }); k.sfx('pop', .03, .3); });
  Z(4, 'strand_t_kfen', k => { imFenster(k, 'mattiz', .36, .26, { noblink: true, look: [-.2, 0] }); imFenster(k, 'mama', -.4, -.2, { tiefe: .2, emo: [[0, 'surprised'], [.35, 'deadpan']], lean: [[.1, 7], [.8, 0]], arms: [[0, H.EXPOSE], [.5, 'down']], look: [[.3, .8, .4], [.6, -.2, 0]], kopf: [[.3, 24], [.75, 0]], noblink: true }); }, { cam: [1000, 560, 1.16] });

  // ================= Wandertag =================
  Z(5, 'strand_t_tot', k => {
    bus(k, [[0, -11], [.8, -9.9, 'out']]); A(k, 'du13t', 'tuer', -90, { emo: 'happy' });
    const los = [[-.9, -4.3], [-2.3, -3.7], [-2.9, -4.7], [-3.9, -3.9], [-4.5, -4.8], [-5.3, -4.1]];
    ['stolls', 'juleb', 'k3b', 'k6b', 'k9b', 'k12b'].forEach((n, i) => gang(k, n, [los[i][0] - .75, los[i][1]], [los[i][0] + .6, los[i][1]], 0, 1.9, { phase: i * .8, ...(i ? {} : { hold: KLEMM, arms: SCHREIBT }) }));
    k.sfx('engine', 0, .4);
  }, { mood: 'froehlich' });
  Z([5, 'Auf'], 'strand_t_halb', k => {
    A(k, 'stolls', 'stoll', -70, { hold: KLEMM, arms: SCHREIBT, pitch: .5, look: [0, .8] });
    const t0 = 2.4, u = clamp((k.t - t0) / .7); H.gross(k, 'strand_zettel', { x: 1370, y: 520, s: 1.9, strich: u });
    const r = k.t < 2; H.gross(k, r ? 'e6_radiergummi' : 'e6_bleistift', { x: r ? 1370 + Math.sin(k.t * 9) * 190 : 1370 + (-196 + 392 * u) * 1.9 + 58, y: r ? 640 + Math.cos(k.t * 18) * 14 : 520 + 64 * 1.9 - 100, s: r ? 2.6 : 2.4, rot: r ? -14 : 30, pop: 0 });
    k.sfx('paper', 0, .4);
  });
  Z(6, 'strand_t_halb', k => {
    const an = clamp((k.t - .75) / .15) * clamp((2.5 - k.t) / .4);
    k.prop('strand_korb', { welt: [-4.05, -4.9], knister: an, weit: 1.2, gross: 2.2, breit: .5, dick: .3 });
    A(k, 'k5b', [-2.8, -4.8], [[0, 170], [2.6, 170], [3.1, -60]], { emo: [[0, 'curious'], [2.6, 'deadpan']], arms: [[0, 'down'], [.45, 'pointN'], [2.5, 'down']], look: [-.2, .1], noblink: true });
    A(k, 'k8b', [.1, -3.0], [[0, 20], [1.4, 20], [1.9, 60]], { arms: 'hips', look: [.4, 0] });
    k.sfx('paper', .8, .3); k.sfx('paper', 1.9, .3);
  }, { weg: 0 });
  const unten = (k, o = {}, striche = 0) => A(k, 'stolls', 'stoll', -90, { hold: { ...KLEMM, L: { ...KLEMM.L, striche } }, arms: SCHREIBT, ...o });
  // Ziegel: rutscht vom Dach (t0), faellt ueber die Traufe (t0 + .9, 5,7 m in .9 s) und steckt ab t0 + 1.8 schief im Sand. ort = Landeplatz
  const ziegel = (k, i, t0, ort) => { const t = k.t - t0, x = ort[0], y0 = .75, tr = -.62, zt = 5.86; let w, hoch, rot = 0; if (t < 0) return; if (t < .9) { const y = y0 + (tr - y0) * (t / .9) ** 1.6; w = [x, y - .05]; hoch = 5.75 + (y + .55) * .741 + .1; rot = 4; } else { const u = clamp((t - .9) / .9); w = [x, tr - .05 + (ort[1] - tr + .05) * u]; hoch = zt - (zt - .16) * (.285 * u + .715 * u * u); rot = (i ? -1 : 1) * 205 * u; } k.prop('e6_ziegel', { welt: [w[0], w[1], 0], hoch, rot, s: 1.7, schatten: t < .9 ? 0 : 1, unten: 1, gross: 8 }); if (t > 1.8) { k.prop('strand_haufen', { welt: [x, ort[1] - .1], schatten: 0 }); H.staub(k, [ort[0] - .4, ort[1] - .15], t0 + 1.8, { s: .8 }); } };
  P.reg('strand_haufen', c => shape(c, smooth([[-78, 8], [-46, -22], [-8, -12], [30, -26], [80, 8], [0, 18]]), '#ecca90', { lw: 6, shW: 8 }));
  const LA = [.45, -2.0], LB = [1.1, -2.5];
  Z([6, 'Die'], 'strand_t_tot', k => { bus(k, -9.9); dach(k); unten(k, { pitch: [[.8, 0], [1.3, -.4]], look: [[.8, 0, .5], [1.1, .5, -.8]], blick: [[.7, -90], [1.3, -30]] }); });
  Z([6, 'Mitte'], 'strand_t_dachv', k => { dach(k); });
  // Fuesse gross: dieselben Nachbarn wie auf dem Dach (dach19..dach25), naeher an der Kamera gezeichnet; Kinne liegen ueber dem Bildrand
  Z([6, '=In'], 'strand_t_dachv', k => {
    const N = [18, 19, 20, 21, 22, 23, 24], X = i => 960 + (i - 21) * 468, Y = 645;
    k.draw(c => { c.fillStyle = 'rgba(60,14,40,.38)'; for (const i of N) { c.beginPath(); c.ellipse(X(i) + 26, Y + 8, 222, 46, 0, 0, 7); c.fill(); } });
    for (const i of N) { const n = SITZ[i], du = i === 21; A(k, n, null, 0, { at: [X(i), Y, 860], dreh: du ? 14 : (rnd(i + 3) - .5) * 30, legs: 'sit', seat: H.sitz(n, .3), arms: du ? 'hips' : ['armrest', 'lap', 'hug'][i % 3], swing: 0, phase: i, noblink: true, shadow: false }); }
    k.sfx('thud', 0, .3);
  }, { cam: [[0, 960, 560, 1.06], [.95, 960, 565, 1.1]], weg: .5 });
  Z(7, 'strand_t_dachv', k => { dach(k, (i, n) => n === 'du13t' ? {} : {}, { juleb: { emo: 'curious', arms: 'lap', lean: [[0, 0], [.5, 3]], blick: [[0, -90], [.45, -62]], look: [.7, 0] } }); }, {});
  const TIPP = q => ({ L: [.18, .93, 'relax'], R: [.33 + q, -.66, 'point', 0, 'front', undefined, .62] });
  Z(8, 'strand_t_dachv', k => { dach(k, () => ({}), { juleb: { emo: 'neutral', arms: 'lap', lean: 3, blick: -62, look: [.7, 0], noblink: true }, du13t: { noblink: true, look: [0, 0], emo: 'smug', arms: [[0, 'hips'], [.75, TIPP(0)], [1.2, TIPP(.1)], [1.6, TIPP(0)]] } }); }, { cam: [1060, 452, 1.2], weg: .5 });
  Z(9, 'strand_t_tot', k => { bus(k, -9.9); const an = i => .04 + rnd(i + 60) * .22; dach(k, i => ({ arms: [[0, 'lap'], [an(i), 'cheer']], emo: [[0, 'happy'], [an(i), i % 3 ? 'laugh' : 'joy']] })); unten(k); ziegel(k, 0, .17, LA); ziegel(k, 1, .69, LB); k.sfx('applause', 0, .6); });
  Z([9, 'dass'], 'strand_t_halb', k => {
    const s1 = clamp((k.t - 1.4) / .16), s2 = clamp((k.t - 1.82) / .16);
    ziegel(k, 0, -1.37, LA); ziegel(k, 1, -.85, LB);
    unten(k, { blick: [[.45, -70], [.75, 10], [1.1, 10], [1.4, -60]], pitch: [[1.1, .1], [1.4, .45]], look: [[.45, 0, .6], [.6, .6, .5], [1.1, .6, .5], [1.3, 0, .9]], noblink: true, emo: 'deadpan' }, s1 + s2);
    k.sfx('crack', 0, .5); k.sfx('thud', .43, .4); k.sfx('thud', .95, .4);
  }, { weg: .8 });
};
