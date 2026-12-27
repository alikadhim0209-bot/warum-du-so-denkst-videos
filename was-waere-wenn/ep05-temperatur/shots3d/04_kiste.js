// Kapitel 4 – Die Kiste: brauner Faeustling, darin das Thermometer. Raedchen auf acht, zum Spass auf zweihundert. Schneebaelle machen Zisch.
// Kulissen: flur n1 cs1 (steht nach vorn offen), e5_schneehaus t1 (quer), t2 (von links auf DU), t3 (von rechts auf Jule).
// Seiten: Jule links, DU rechts. Mama am Flurtelefon rechts. Thermometer nah = Requisite vor unscharfem Flur, gleiche Hand darunter.
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), { P, shape, line, rr, ell, poly, smooth, col, INK, Look, rnd, kf } = T;
  const mix = (a, b, u) => a + (b - a) * u, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  // ---------- Requisiten ----------
  // Thermometer wie e5_thermo, eingestellte Zahl unter 30 blau (Fenster 132 x 92, Mitte y -106)
  P.reg('kiste_thermo', (c, o, t) => { const vorn = o.seite !== 'hinten', weg = ['−50', 'Arzt', 'rufen'], ft = c.fillText; // drei Beschriftungen selbst setzen: "-50" lief ueber den Rand, "rufen" in den Strich
    if (vorn) c.fillText = function (x, ...r) { if (!weg.includes(x)) ft.call(this, x, ...r); }; try { P.draw(c, 'e5_thermo', o, t); } finally { if (vorn) delete c.fillText; }
    if (vorn) { H.tx(c, '−50', 31, 139, 17, INK, 'Lilita', 'left'); H.tx(c, 'Arzt', -50, 21, 15.5, '#7a4a2b', 'Baloo'); H.tx(c, 'rufen', -50, 35, 15.5, '#7a4a2b', 'Baloo'); }
    const v = typeof o.wert === 'number' ? o.wert : kf(o.wert, t); if (v >= 30 || o.seite === 'hinten') return;
    c.save(); shape(c, rr(-66, -152, 132, 92, 16), '#fff8e2', { lw: 8, shW: 10 }); H.tx(c, String(Math.round(v)), 0, -103, 78, '#2f7fe0'); c.restore(); });
  P.reg('kiste_paar', (c, o) => { for (const d of [1, -1]) { c.save(); c.scale(d, 1); c.translate(-14, 0); c.rotate(-.18); P.draw(c, 'e5_handschuh', {}); c.restore(); } });
  // Leere Kiste von vorn (Hoehe 108), dahinter offen
  P.reg('kiste_leer', c => { shape(c, poly([[-150, -108], [-128, -128], [128, -128], [150, -108]]), '#8f6236', { lw: 8, sh: false }); shape(c, poly([[-150, -108], [150, -108], [140, 0], [-140, 0]]), '#d6a468', { lw: 9, shW: 26 }); for (const d of [-1, 1]) shape(c, poly([[d * 150, -108], [d * 196, -70], [d * 186, -58], [d * 144, -92]]), '#e4b880', { lw: 8, shW: 8 }); shape(c, rr(-62, -70, 124, 42, 6), '#fff8ea', { lw: 6, sh: false }); c.save(); c.translate(-14, -49); c.rotate(-1.57); c.scale(.42, .42); P.draw(c, 'e5_handschuh', {}); c.restore(); });
  // Blick in die Kiste von oben (Bildmitte = Ursprung)
  P.reg('kiste_innen', c => { const A = [[-1100, -640], [1100, -640], [1100, 640], [-1100, 640]], B = [[-620, -330], [620, -330], [620, 360], [-620, 360]], F = ['#c08d52', '#a87741', '#d0a064', '#b5834a'];
    for (let i = 0; i < 4; i++) shape(c, poly([A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]]), F[i], { lw: 9, sh: false }); shape(c, poly(B), '#dcae74', { lw: 9, sh: false }); line(c, [[0, -330], [0, 360]], 10, '#c4935a'); for (let i = 0; i < 9; i++) line(c, [[-560 + i * 128, -300 + rnd(i) * 500], [-520 + i * 128, -296 + rnd(i) * 500]], 6, '#c4935a'); });
  P.reg('kiste_straehne', (c, o, t) => { const h = o.h || 0, p = [[0, 0], [22 + h * 10, 40 - h * 60], [16 + h * 34, 96 - h * 150]]; line(c, p, 22); line(c, p, 12, '#8a4a26'); });

  // Kapuze, von der Hand aufgezogen: Beutel zwischen Nacken a und Faust b (Bildpunkte)
  const kapuze = (k, a, b, r) => k.draw(c => { const v = (u, d) => [mix(a[0], b[0], u), mix(a[1], b[1], u) + d * r]; shape(c, smooth([v(-.12, -.05), v(.3, -.1), v(1.02, -.12), v(1.04, .1), v(.8, .34), v(.4, .62), v(-.1, .7)]), '#1f9d8f', { lw: 9, shW: 20 }); shape(c, smooth([v(.02, .02), v(.45, -.06), v(.97, -.03), v(.7, .15), v(.3, .17)]), '#0f5a55', { lw: 7, sh: false }); }, true);

  // ---------- Haende gross ----------
  // offene linke Hand, das Thermometer liegt darauf (gleicher Massstab: 1 Einheit Hand = 1 Einheit Thermometer)
  const liegt = (k, x, y, s, wert, o = {}, dazwischen) => { H.gross(k, 'e5_handruecken', { wer: 'du', seite: 'L', dreh: -1, wert: 37, zahl: false, x: x - 8 * s, y: y - 36 * s, s, spreiz: .75, lang: 520, ...o }); if (dazwischen) dazwischen(); H.gross(k, 'kiste_thermo', { x, y, s, wert, ...(o.thermo || {}) }); };
  // rechte Hand von rechts, Zeigefingerkuppe bei x, y (auch Keyframes)
  const zeigt = (k, x, y, s, o = {}) => { const v = q => Array.isArray(q) ? kf(q, k.t) : q, r = (o.rot === undefined ? -78 : o.rot), a = r * Math.PI / 180, px = -118, py = -282; H.gross(k, 'e5_handruecken', { wer: 'du', seite: 'R', dreh: 1, wert: 37, zahl: false, beug: [.55, 0, .95, 1, 1], lang: 900, ...o, s, rot: r, x: v(x) - s * (px * Math.cos(a) - py * Math.sin(a)), y: v(y) - s * (px * Math.sin(a) + py * Math.cos(a)) }); };
  const nah = [.2, 14]; // Schaerfe fuer den Hintergrund der Nahaufnahmen

  // ---------- Schneeball ----------
  const wurf = (k, a, b, t0, t1, hoch, s0, s1) => { const u = (k.t - t0) / (t1 - t0); if (u <= 0 || u >= 1) return; H.gross(k, 'e5_schneeball', { x: mix(a[0], b[0], u), y: mix(a[1], b[1], u) - hoch * 4 * u * (1 - u), s: mix(s0, s1, u) }); };
  const RUHE = [.2, .92, 'relax'], HOLT = { L: [.25, -.35, 'grip', 0, 'front', undefined, -.65], R: [.25, .5, 'open', 0, 'front', undefined, .5] }, WIRFT = { L: [.05, .02, 'open', 0, 'front', undefined, .97], R: [.2, .8, 'relax', 0, 'front', undefined, -.2] }, FORMT = { L: [-.12, .42, 'grip', 0, 'front', undefined, .55], R: [-.12, .42, 'grip', 0, 'front', undefined, .55] };
  const FAENGT = { L: RUHE, R: [.08, .3, 'palm', 0, 'front', undefined, 1] }, SCHAUT = { L: [.6, .06, 'open', 0, 'front', undefined, .3], R: RUHE };
  const DUT = [1.6, -5.0], JULET = [-2.4, -5.0];
  const kreis = (k, p, r) => H.aufBoden(k, 'e5_taukreis', [p[0], p[1], .06], { r: r * 400, flach: 1 });
  const TELEFON = { arms: 'call', hold: { R: { p: 'e5_hoerer', s: .8, rot: 70 } } };

  // ================= Schnee und Kiste =================
  // 1 Vor dem Haus: es schneit, blosse Haende
  H.S(1, 'haus.t1', k => {
    H.schnee(k, { n: 120 });
    H.A(k, 'du13w', [.45, -6.7], undefined, { dreh: -48, look: [[0, -.3, -.9], [1.1, -.3, -.9], [1.3, -.3, .8]], pitch: [[0, -.35], [1.1, -.35], [1.4, .35, 'io']], emo: 'neutral', noblink: true, arms: [[0, 'down'], [.9, H.BITTE]] });
  }, { weg: [0, .55, 'lin'], mood: 'neugierig', scharf: [5, 3] });
  // 2 Flur: DU zieht die Kiste hervor
  H.S([1, 'brauchst'], 'flur.n1', k => {
    const x = [[0, -1.25, .95], [1.0, -.5, .55, 'io']], a = k.t < 1.0;
    H.A(k, 'du13', [[0, -.75, .8], [1.0, 0, .45, 'io']], 200, { legs: 'crouch', arms: H.HALT(.75, .45), look: [-.3, .7], pitch: .3, emo: 'neutral' });
    k.prop('e5_kiste', { welt: x, s: 1.15, breit: .4 }); if (a) k.sfx('creak', .1, .35);
  }, { weg: [.1, .4, 'lin'] });
  // 3 Draufsicht: alles grau, alles gleich
  H.S([1, 'Papa'], 'flur.cs1', k => {
    H.gross(k, 'kiste_innen', { x: 960, y: 540, s: 1 });
    for (let i = 0; i < 30; i++) { const z = Math.floor(i / 6); H.gross(k, 'kiste_paar', { x: 330 + (i % 6) * 250 + (z % 2) * 110 + rnd(i) * 60 - 30, y: 200 + z * 175 + rnd(i + 9) * 50, s: 2.7, rot: (rnd(i + 3) - .5) * 150 }); }
    for (const d of [-1, 1]) H.gross(k, 'e5_handruecken', { wer: 'du', seite: d < 0 ? 'R' : 'L', wert: 37, zahl: false, rot: 180 - d * 14, s: 1.05, x: [[0, 960 + d * 230], [.35, 960 + d * 230], [.75, 960 + d * 330, 'io']], y: [[0, -330], [.3, 110, 'out'], [.75, 130]], beug: [.35, .35, .35, .35, .35], lang: 900 });
    k.sfx('flap', .3, .3);
  }, { weg: .5 });
  // 4 Von hinten: Paar um Paar fliegt ueber die Schulter auf uns zu
  H.S(2, 'flur.n1', k => {
    const N = 6, d = .22, D = [-.15, -.1], hin = i => [-.75 + rnd(i) * 1.5, -.75 + rnd(i + 7) * .35];
    k.prop('e5_kiste', { welt: [-.62, .35], s: 1.15, breit: .4, n: Math.max(3, 14 - Math.floor(k.t * 8)) });
    const m = Math.floor(k.t / d) % 2, f = H.A(k, 'du13', D, undefined, { dreh: -152, legs: 'crouch', emo: 'deadpan', noblink: true, look: [-.4, .6], arms: Array.from({ length: 4 }, (_, i) => [i * .42, i % 2 ? { L: [.55, -.6, 'open', 0, 'front', undefined, -.3], R: [.2, .6, 'grip', 0, 'front', undefined, .7] } : { L: [.2, .6, 'grip', 0, 'front', undefined, .7], R: [.55, -.6, 'open', 0, 'front', undefined, -.3] }]) });
    for (let i = 0; i < N; i++) { const t0 = .05 + i * d, u = (k.t - t0) / .6, q = i % 2 ? 1 : -1; if (i % 2 === 0) k.sfx('flap', t0, .3); if (u > 0 && u < 1) H.gross(k, 'kiste_paar', { x: f.neck[0] + q * (235 + u * 455), y: f.neck[1] - 60 - 1250 * u * (1 - u) + 560 * u * u, s: .45 + .75 * u + 2.7 * u * u, rot: q * u * 260 }); }
  }, { weg: .62, scharf: [2.6, 5] });
  // 5 Ganz unten
  H.S([2, 'liegt'], 'flur.cs1', k => {
    H.gross(k, 'kiste_innen', { x: 960, y: 540, s: [[0, 1], [2, 1.12, 'lin']] }); const g = k.w('brauner') + .2;
    H.gross(k, 'kiste_paar', { x: 480, y: 330, s: 3, rot: -50 }); H.gross(k, 'kiste_paar', { x: 1480, y: 760, s: 3, rot: 130 });
    const y = [[g, 480], [g + .5, 330, 'io']]; H.gross(k, 'e5_faeustling', { x: 960, y, s: 4.6, rot: [[0, 12], [g, 12], [g + .5, 4]], schnur: 60 });
    H.gross(k, 'e5_handruecken', { wer: 'du', seite: 'R', wert: 37, zahl: false, rot: 180, s: 1.15, x: 985, y: [[0, -420], [.12, -420], [g - .05, 215, 'out'], [g, 215], [g + .5, 65, 'io']], beug: [[0], [0], [0], [0], [0]].map(() => k.t > g - .1 ? .5 : 0), lang: 900 });
  }, { weg: .5 });
  // 6 An der Schnur hochgehalten
  H.S([2, 'an'], 'flur.n1', k => {
    const f = H.A(k, 'du13', [-.75, -.35], undefined, { dreh: 42, look: [.5, .1], emo: 'deadpan', noblink: true, arms: { L: RUHE, R: [.7, -.42, 'grip', 0, 'front', undefined, .3] } });
    k.prop('kiste_leer', { welt: [1.0, .7], s: 1.15, breit: .4 });
    const h = f.handR, w = Math.sin(k.t * 7) * 10 * Math.exp(-k.t * 1.2); H.gross(k, 'e5_faeustling', { x: h[0], y: h[1] + 92 * f.ppm / 400 * 1.15, s: f.ppm / 400 * 1.15, schnur: 92, rot: w });
    k.sfx('tick', .25, .4); k.sfx('tick', .5, .3);
  }, { weg: [.3, .55, 'lin'], scharf: [2.6, 5] });
  // 7 Es steckt etwas darin: das Thermometer rutscht heraus
  H.S([2, 'Darin'], 'flur.cs1', k => {
    const a = k.w('steckt'), b = k.w('Fieberthermometer'), sy = [[0, 350], [a, 350], [a + .25, 520, 'out'], [b, 540], [b + .26, 645, 'in']];
    H.gross(k, 'e5_handruecken', { wer: 'du', seite: 'L', dreh: -1, wert: 37, zahl: false, x: 954, y: 690, s: .92, spreiz: .8, lang: 700 });
    H.gross(k, 'kiste_thermo', { x: 960, y: sy, s: .92, rot: [[0, 180], [b + .06, 180], [b + .36, 360, 'lin'], [b + .46, 355], [b + .56, 360]], wert: 8 });
    const sch = [[0, 0], [a - .3, 0], [a - .2, 9], [a - .1, -9], [a, 6], [a + .1, 0], [b, 0]], my = [[0, 480], [b - .12, 480], [b + .24, 200, 'io']];
    H.gross(k, 'e5_faeustling', { x: 960, y: my, s: 5, rot: kf(sch, k.t) + 180 });
    H.gross(k, 'e5_handruecken', { wer: 'du', seite: 'R', wert: 37, zahl: false, rot: 180, s: .92, x: 975, y: [[0, -165], [b - .12, -165], [b + .24, -445, 'io']], beug: [.3, .3, .3, .3, .3], lang: 700 });
    k.sfx('flap', a - .3, .3); k.sfx('tick', b + .2, .6);
  }, { weg: .5, scharf: nah });
  // 8 Ganz: Fenster, Skala, Raedchen
  H.S([2, 'mit'], 'flur.cs1', k => {
    const r = k.w('Rädchen'), d = k.w('Drehen'); liegt(k, 900, 560, 2.05, 8, { thermo: { wackel: [[d, 0], [d + .1, 1.5], [d + .22, 0]], rad: [[d, 0], [d + .15, 24], [d + .3, 0]] } });
    zeigt(k, [[0, 1750], [r - .1, 1750], [r + .25, 1165, 'out']], [[0, 560], [r + .25, 452, 'out'], [d, 452], [d + .15, 440], [d + .3, 452]], 1.5); k.sfx('tick', d + .05, .5);
  }, { weg: .5, scharf: nah });
  // 9 Die Skala: von minus fuenfzig bis tausend, dazwischen "Arzt rufen"
  const SKALA = [880, 318, 4.0];
  H.S([2, 'Von'], 'flur.cs1', k => {
    const a = k.w('fünfzig'), b = k.w('tausend'); liegt(k, ...SKALA, 8);
    zeigt(k, SKALA[0] + 100 * 4, [[0, 940], [a + .25, 934], [b + .2, 182, 'io'], [b + .42, 182], [b + .54, 168], [b + .66, 182], [b + .8, 182], [b + .92, 168], [b + 1.04, 182]], 1.9, { rot: -84 }); for (let i = 0; i < 5; i++) k.sfx('tick', a + .3 + i * .17, .3);
  }, { weg: .5, scharf: nah, cam: [[0, 960, 540, 1], [2.8, 960, 520, 1.05, 'lin']] });
  // 10 So krank war noch keiner
  H.S([3, 'krank'], 'flur.n1', k => {
    H.A(k, 'du13', [-.85, -.75], undefined, { zu: [-1.35, -2.5], look: [[0, .1, .9], [.55, .1, .9], [.7, 0, 0]], pitch: [[0, .3], [.55, .3], [.8, 0, 'io']], emo: 'deadpan', noblink: true, arms: { L: [.06, .29, 'grip', 0, 'front', undefined, .6], R: RUHE }, hold: { L: { p: 'kiste_thermo', s: .34, wert: 8, y: -52, under: true } } });
  }, { weg: [.3, .55, 'lin'], scharf: [2.2, 7] });
  // 11 Das Raedchen steht auf acht
  const FENSTER = [860, 900, 3.5];
  H.S(4, 'flur.cs1', k => { liegt(k, ...FENSTER, 8); }, { weg: .5, scharf: nah, cam: [[0, 960, 540, 1], [2, 960, 520, 1.05, 'lin']] });
  // 12 Du drehst (Halbprofil, andere Seite)
  H.S([4, 'Du'], 'flur.cs1', k => {
    const L = [.05, .46, 'grip', 0, 'front', undefined, .6];
    H.A(k, 'du13', [-.32, 1.0], undefined, { dreh: 52, look: [.1, .8], pitch: .22, noblink: true, emo: [[0, 'deadpan'], [.25, 'smug']], arms: [[0, { L, R: RUHE }], [.05, { L, R: [-.28, .08, 'grip', 0, 'front', undefined, .72] }]], hold: { L: { p: 'kiste_thermo', s: .34, wert: 8, y: -52, under: true } } });
  }, { weg: .15, scharf: [2.6, 6] });
  // 13 Es rattert bis zweihundert und steht. Das Orange kriecht in die Hand
  H.S([4, 'Spaß'], 'flur.cs1', k => {
    const e = k.w('zweihundert') + .12, z = [[0, 8], [.06, 8], [e, 200, 'in']], v = Math.round(kf(z, k.t)), g = [[0, 37], [e + .06, 200, .4]];
    liegt(k, ...FENSTER, v, { wert: g, thermo: { rad: [[.1, 0], [e, 900, 'lin']], wackel: [[e, 0], [e + .05, 2.5, 'lin'], [e + .13, -1.5, 'lin'], [e + .2, 0, 'lin']] } }, () => zeigt(k, FENSTER[0] + 128 * 3.5, k.t < e ? 690 + Math.sin(k.t * 26) * 46 : 650, 1.9, { wert: g, rot: -72 })); for (let i = 0; i < 6; i++) k.sfx('tick', .12 + i * (e - .12) / 6, .4); k.sfx('click', e, .8);
  }, { weg: .5, scharf: nah });

  // ================= Schneebaelle =================
  // 14 Jule wirft
  H.S(5, 'haus.t1', k => {
    const w = k.w('wirft'), l = k.w('Schneeball') + .18; k.mood('froehlich'); kreis(k, DUT, .5);
    const j = H.A(k, 'julew', JULET, 0, { arms: [[0, FORMT], [w, HOLT], [l - .12, WIRFT]], lean: [[w, 0], [w + .4, -6], [l - .1, -6], [l + .1, 9]], hold: k.t < l ? { L: { p: 'e5_schneeball', s: 1.3, y: -18, under: false } } : null }); H.atem(k, j);
    const d = H.A(k, 'du13w', DUT, 180, { wert: 200, look: [.3, 0], emo: 'deadpan' }); H.atem(k, d);
    wurf(k, j.handL, d.handR, l, l + 1.1, 400, j.ppm / 400 * 1.3, d.ppm / 400 * 1.3); k.sfx('whoosh', l - .05, .5); H.schnee(k, { n: 60 });
  }, { weg: [0, .8, 'lin'] });
  // 15 Ueber DUs Schulter: der Ball kommt
  H.S([5, 'Du'], 'haus.t3', k => {
    const z = k.w('Zisch'); const j = H.A(k, 'julew', JULET, 0, { arms: [[0, WIRFT], [.3, 'down']], lean: [[0, 9], [.7, 2]], emo: 'neutral', noblink: true });
    const d = H.A(k, 'du13w', [1.25, -4.85], 180, { wert: 200, arms: [[0, 'down'], [k.w('fängst') - .05, { ...FAENGT, R: [.08, .06, 'palm', 0, 'front', undefined, .92] }]], look: [0, -.1], weich: 1.5 });
    wurf(k, [890, 640], [1186, 952], -.35, z - .02, 330, .8, 2.6); H.schnee(k, { n: 60 });
  }, { weg: .5 });
  // 16 Zisch: leere Hand
  H.S([5, 'Zisch'], 'haus.t2', k => {
    const d = H.A(k, 'du13w', [-1.38, -5.14], undefined, { dreh: -46, wert: 200, zahl: false, arms: { L: RUHE, R: [-.45, .2, 'palm', 0, 'front', undefined, 1] }, look: [[0, 0, 0], [.35, 0, 0], [.45, -.2, .8]], emo: 'deadpan', noblink: true });
    H.zisch(k, .05, { x: d.handR[0] - 150, y: d.handR[1] - 10, ppm: d.ppm }, { gross: 1 }); H.schnee(k, { n: 60 });
  }, { weg: .5, cam: [960, 540, 1.08] });
  // 17 Der naechste
  H.S([5, 'Sie'], 'haus.t1', k => {
    const z = k.w('Zisch'), l = z - .72; kreis(k, [1.0, -6.0], .65);
    const j = H.A(k, 'julew', [-1.95, -6.0], 0, { arms: [[0, HOLT], [l - .1, WIRFT]], lean: [[0, -6], [l - .1, -6], [l + .1, 9]], hold: k.t < l ? { L: { p: 'e5_schneeball', s: 1.3, y: -18, under: false } } : null });
    const d = H.A(k, 'du13w', [1.0, -6.0], 180, { wert: 200, arms: [[0, 'down'], [z - .5, FAENGT]], emo: 'deadpan', noblink: true });
    wurf(k, j.handL, d.handR, l, z, 230, j.ppm / 400 * 1.3, d.ppm / 400 * 1.3); k.sfx('whoosh', l - .05, .4); H.zisch(k, z, { x: d.handR[0] - 60, y: d.handR[1], ppm: d.ppm }, { gross: .95 }); H.schnee(k, { n: 60 });
  }, { weg: [.9, .6, 'lin'] });
  // 18 Sechs in anderthalb Sekunden, der gruene Kreis waechst
  H.S(6, 'haus.t1', k => {
    const n = 6, d = .2, HAND = [572, 655]; kreis(k, [.95, -5.6], [[0, .75]].map(() => .75 + .35 * cl(k.t / 1.3))[0]);
    const aus = .5 - .5 * Math.cos((k.t + .12) / d * 2 * Math.PI), w = (a, b) => mix(a, b, aus * .8), j = H.A(k, 'julew', [-1.9, -5.6], 0, { arms: { L: [w(.05, .25), w(.02, -.35), aus > .5 ? 'grip' : 'open', 0, 'front', undefined, w(.97, -.65)], R: WIRFT.R }, emo: 'determined', noblink: true, lean: w(9, -1) }); 
    const f = H.A(k, 'du13w', [.95, -5.6], 180, { wert: 200, arms: FAENGT, emo: 'deadpan', noblink: true });
    for (let i = 0; i < n; i++) { const a = -.12 + i * d; wurf(k, HAND, f.handR, a, a + .3, 50 + 20 * (i % 3), j.ppm / 400 * 1.3, f.ppm / 400 * 1.3); H.zisch(k, a + .3, { x: f.handR[0] - 55, y: f.handR[1] + 10, ppm: f.ppm }, { gross: .7, dauer: .7, laut: .3 }); } H.schnee(k, { n: 60 });
  }, { weg: [.1, .35, 'lin'], cam: [960, 560, 1.1] });
  // 19 Von hinten auf DU: Jule kommt herum und guckt hinter den Ruecken
  H.S([6, 'guckt'], 'haus.t3', k => {
    kreis(k, [.34, -4.96], 1.05);
    H.A(k, 'du13w', [.34, -4.96], undefined, { dreh: 172, wert: 200, emo: 'deadpan', noblink: true });
    H.A(k, 'julew', [[0, .2, -6.55], [.75, .53, -5.98, 'io']], undefined, { dreh: 78, legs: [[0, 'walk'], [.75, 'stand']], arms: 'behind', lean: [[.6, 0], [.95, 10]], look: [.2, .5], pitch: .2, emo: 'curious', noblink: true }); H.schnee(k, { n: 60 });
  }, { weg: .5 });
  // 20 Und in der Kapuze
  H.S(7, 'haus.t2', k => {
    kreis(k, [-1.45, -5.15], 1.05);
    kapuze(k, [800, 835], [1172, 800], 230); // vor den Figuren gezeichnet: Nacken und Faust liegen darueber
    H.A(k, 'du13w', [-1.5, -5.05], undefined, { dreh: -50, wert: 200, look: [[0, 0, 0], [.5, .5, -.1]], emo: 'deadpan', noblink: true });
    H.A(k, 'julew', [-1.1, -5.98], undefined, { dreh: -72, look: [[0, 0, .8], [.95, 0, .8], [1.15, 0, 0]], pitch: [[0, .3], [.95, .3], [1.2, .05]], lean: 6, emo: [[0, 'curious'], [1.1, 'deadpan']], arms: { L: RUHE, R: [.05, .02, 'grip', 0, 'front', undefined, .8] }, noblink: true }); H.schnee(k, { n: 60 });
  }, { weg: .5, cam: [960, 520, 1.04] });

  // ================= Zweihundert =================
  // 21 Beide sehen auf die Hand
  H.S(8, 'haus.t1', k => {
    const h = k.w('Hand'); kreis(k, [.35, -6.7], 1.05);
    const j = H.A(k, 'julew', [-.75, -6.7], undefined, { zu: [.1, -7.3], look: [.4, .6], pitch: .2, emo: [[0, 'neutral'], [h + .4, 'curious']], noblink: true }); H.atem(k, j);
    H.A(k, 'du13w', [.35, -6.7], undefined, { dreh: -36, wert: 200, arms: [[0, 'down'], [h - .1, SCHAUT]], look: [[0, 0, 0], [h, 0, 0], [h + .2, -.4, .6]], pitch: [[h, 0], [h + .25, .2]], emo: 'deadpan', noblink: true }); H.schnee(k, { n: 60 });
  }, { weg: [.2, .5, 'lin'] });
  // 22 Auf dem Handruecken steht es
  H.S([8, 'Auf'], 'haus.t1', k => {
    H.handruecken(k, { wer: 'du', wert: 200, x: 960, y: 640, hoch: 860, seite: 'R', aermel: '#3f4f8c', dreh: kf([[0, -1], [.15, -1], [.6, 1, 'io']], k.t) }); H.schnee(k, { n: 40 });
  }, { weg: .5, scharf: nah });
  // 23 Und du?
  H.S(9, 'haus.t2', k => {
    const d = k.w('du') - .08; H.A(k, 'du13w', [-1.75, -5.2], undefined, { zu: [-3.75, -5.85], wert: 200, look: [0, 0], tilt: [[d, 0], [d + .3, 5]], emo: [[0, 'neutral'], [d, 'smug']], noblink: true }); H.schnee(k, { n: 60 });
  }, { weg: .5, cam: [[0, 960, 520, 1], [1.4, 960, 510, 1.08, 'lin']] });
  // 24 DU will, Jule weicht aus, ohne hinzusehen
  H.S([9, 'Leg'], 'haus.t1', k => {
    const n = k.w('Nacken') - .1; kreis(k, [.55, -6.6], 1.05);
    H.A(k, 'julew', [[0, -.35, -6.6], [n, -.35, -6.6], [n + .35, -.85, -6.7, 'io']], 185, { legs: [[0, 'stand'], [n, 'walk'], [n + .2, 'stand']], arms: FORMT, look: [0, .7], pitch: .2, emo: 'deadpan', noblink: true, hold: { R: { p: 'e5_schneeball', s: 1.2, y: -14, under: false } } });
    H.A(k, 'du13w', [.72, -6.6], 180, { wert: 200, arms: [[0, 'down'], [.35, { L: RUHE, R: [.05, -.12, 'open', 0, 'front', undefined, .95] }]], lean: [[.3, 0], [n, 5, 'io']], look: [0, .1], emo: [[0, 'smug'], [n + .4, 'deadpan']], noblink: true }); H.schnee(k, { n: 60 });
  }, { weg: [.6, .3, 'lin'] });

  // ================= Ohne Vorwarnung =================
  const MA = [.3, 0], JU = [.92, -.2], ZEUGE = [-.42, 1.0];
  const GREIFT = { L: RUHE, R: [.05, -.54, 'open', 0, 'front', undefined, 1] }, STARR = { L: [.16, 1, 'open'], R: [.16, 1, 'open'] };
  const zeuge = k => H.A(k, 'du13w', ZEUGE, undefined, { zu: MA, wert: 200, look: [.3, 0], emo: 'deadpan', noblink: true });
  // 25 Jule legt Mama die eiskalte Hand in den Nacken
  H.S([9, 'Ohne'], 'flur.n1', k => {
    const v = k.w('Vorwarnung') + .45, vor = k.t < v; k.mood('pause'); zeuge(k);
    if (!vor) k.prop('e5_hoerer', { welt: [[v, .3, -.2], [v + .48, .1, -.3, 'lin']], hoch: [[v, 1.2], [v + .48, .05, 'fall'], [v + .56, .11, 'steig'], [v + .64, .05, 'fall']], s: .8, rot: [[v, 70], [v + .48, 165, 'lin'], [v + .56, 188, 'lin'], [v + .64, 180, 'lin']] });
    H.A(k, 'mama', MA, undefined, { dreh: [[v, -68], [v + .14, -60, 'out']], ...(vor ? TELEFON : { arms: STARR }), squash: [[0, .02], [v, .02], [v + .1, -.08, 'out'], [v + .5, -.05]], emo: vor ? 'smile' : 'shocked', look: [0, 0], noblink: true });
    H.A(k, 'julew', [[0, 1.4, -.47], [v - .05, ...JU, 'io']], undefined, { dreh: -78, legs: [[0, 'walk'], [v - .1, 'stand']], arms: [[0, 'down'], [v - .42, GREIFT]], emo: 'deadpan', noblink: true });
    k.sfx('gasp', v, .5); k.sfx('shiver', v + .1, .4);
  }, { weg: [.4, .55, 'lin'] });
  // 26 Starr. Eine Straehne. Kommentare
  H.S(10, 'flur.n1', k => {
    zeuge(k); k.prop('e5_hoerer', { welt: [.1, -.3], hoch: .05, s: .8, rot: 180 });
    const m = H.A(k, 'mama', MA, undefined, { dreh: -60, arms: STARR, squash: -.05, emo: 'shocked', noblink: true }), u = ((k.t + .1) % 1.3) / .6;
    H.gross(k, 'kiste_straehne', { x: m.head[0] - m.r * .74, y: m.head[1] - m.r * .8, s: m.r / 150, h: u < 1 ? Math.sin(u * Math.PI) : 0 });
    H.A(k, 'julew', JU, undefined, { dreh: -78, arms: GREIFT, look: [0, 0], emo: 'deadpan', noblink: true });
    const t0 = k.w('Kommentare') - .05; if (k.t > t0) H.kommentare(k, t0, { x: 1645, y: 165, s: .85 }); k.sfx('pop', t0, .3);
  }, { weg: [.55, .75, 'lin'] });
};
