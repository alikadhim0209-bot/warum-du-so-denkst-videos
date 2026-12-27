// Kapitel 02 "regel": wie die Schnur funktioniert. Nur Alltag, kein Rechnen. Kulissen SR (Ladenstrasse) und KG (Kindergarten).
// Orte meist als Q(k, tiefe, seite): Meter vor der Kamera und nach rechts. bl(k, w): 0 = schaut zu uns, 90 = nach rechts im Bild, -90 = nach links.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 2), { Z, A } = H, { P, shape, line, rr, ell, poly, smooth, shade, INK, clamp, kf } = T, D = Math.PI / 180;
  const Q = (k, d, s = 0, z) => H.vor(k, d, s, z), bl = (k, w) => { const a = H.vor(k, 0), b = H.vor(k, 1); return Math.atan2(b[1] - a[1], b[0] - a[0]) / D + 180 + w; };
  const weich = u => { u = clamp(u); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u;
  const ENDLOS = [[-2000, 0], [-1999, 0]];
  const vorn = (fig, ...S) => { for (const x of S) if (fig.gel) fig.gel[x].eb = 'vorn'; return fig; }; // Knoten und Schlaufe auch malen, wenn das Rig den Arm hinter dem Koerper fuehrt
  const GRAU = { farbe: ['#83808e', '#5d5a6a'] }; // der Faden vor hellem Pflaster

  // ==================== Requisiten ====================
  // Heck des Schulbusses (Ursprung: Hinterkante am Boden, faehrt nach rechts). Jule sitzt am letzten Fenster, Spalt offen
  P.reg('a_regel_bus', (c, o, t) => {
    shape(c, rr(0, -1230, 3200, 1050, 110), '#ffc93a', { lw: 12, shW: 80 }); c.save(); c.beginPath(); rr(6, -1224, 3190, 1036, 104)(c); c.clip(); c.fillStyle = T.col('#33344e'); c.fillRect(0, -560, 3200, 40); c.restore();
    for (const x of [110, 690]) { const f = rr(x, -1120, 500, 470, 34); shape(c, f, '#7fa3b8', { lw: 11, sh: false }); if (x === 110) { c.save(); c.beginPath(); f(c); c.clip(); H.figur(c, 'jule12', x + 265, -330, 430, { dreh: -38, emo: o.emo || 'neutral', look: [-.4, .3], arms: { L: [.72, -.42, 'open', 0, 'front', undefined, .3], R: [.2, .9, 'relax'] }, front: (c2, i) => { if (!o.schlaufe) return; const a = i.aL; c2.save(); c2.translate(a.h[0] - Math.cos(a.ang) * 13, a.h[1] - Math.sin(a.ang) * 13); c2.rotate(a.ang - Math.PI / 2); H.kringel(c2, 'schlaufe', 'rot', 2, 22, 48, {}); c2.restore(); } }, t); c.restore(); } line(c, [[x + 330, -690], [x + 450, -1060]], 24, 'rgba(255,255,255,.35)'); shape(c, rr(x - 6, -1040, 512, 26, 6), '#dfe4ee', { lw: 8, sh: false }); c.beginPath(); f(c); c.lineWidth = 11; c.strokeStyle = T.col(INK); c.stroke(); }
    shape(c, rr(-8, -420, 40, 90, 10), '#e8453c', { lw: 8, sh: false }); shape(c, rr(-30, -230, 3260, 60, 26), '#dfe4ee', { lw: 9, sh: false });
    shape(c, q => { q.arc(660, -190, 220, Math.PI, 0); q.closePath(); }, '#33344e', { lw: 8, sh: false }); shape(c, ell(660, -185, 180), '#3b3d58', { lw: 10, shW: 20 }); shape(c, ell(660, -185, 92), '#dfe4ee', { lw: 9, sh: false }); });
  // Haltestelle: Mast mit rundem Schild, nur ein Bus als Zeichen
  P.reg('a_regel_halt', c => { line(c, [[0, 0], [0, -880]], 34); line(c, [[0, -4], [0, -880]], 20, '#8a90a6'); shape(c, ell(0, -930, 112), '#ffd23e', { lw: 11, shW: 24 }); shape(c, rr(-62, -978, 124, 78, 14), '#3f4f8c', { lw: 6, sh: false }); for (const x of [-46, -8, 30]) shape(c, rr(x, -966, 24, 26, 4), '#ffffff', { lw: 3, sh: false }); for (const x of [-34, 34]) shape(c, ell(x, -896, 13), '#33344e', { lw: 4, sh: false }); shape(c, ell(0, 0, 60, 14), '#6b7290', { lw: 7, sh: false }); });
  // Zwei Handgelenke, links wer, rechts wer2 (zwei Leute). Schnur mit eigenem Verlauf darunter: t0 = Zupp
  P.reg('a_regel_paar', (c, o, t) => { const t0 = o.an === undefined ? -9 : o.an, f = o.farbe || 'orange', d = o.dick || 1; for (const s of [-1, 1]) { c.save(); c.beginPath(); c.rect(s < 0 ? -1000 : 0, -600, 1000, 1200); c.clip(); const q = e => [{ farbe: f, dick: d, ende: e, pfad: ENDLOS, t0: s < 0 ? t0 : t0 + 3 / 30 }]; P.draw(c, 'e10_gelenk', { wer: s < 0 ? o.wer : o.wer2, beide: { L: q('knoten'), R: q('schlaufe') }, ort: o.ort || 'kita', tt: t }, t); c.restore(); }
    const u = clamp((t - t0) / (5 / 30)); if (t < t0 || u <= 0) return; const tw = t - t0 - .1, w = tw > 0 && tw < .9 ? Math.exp(-tw * 5) * Math.sin(tw * 38) * 80 : 0, p = []; for (let i = 0; i <= 48 * Math.max(.06, u); i++) { const v = i / 48; p.push([-572 + 1144 * v, 74 + 4 * v * (1 - v) * (250 + w + (o.atmet ? Math.sin(t * 2.6) * 22 : 0))]); } H.strang(c, p, { farbe: f, dick: d, w: 40 * (o.stark || 1) });
    if (o.uhr) { c.save(); c.translate(560, -30); c.scale(-1.02, 1.02); shape(c, rr(-168, -100, 64, 200, 12), '#6b3b22', { lw: 9, shW: 12 }); shape(c, ell(-136, 0, 58), '#e6e9f2', { lw: 9, sh: false }); shape(c, ell(-136, 0, 42), '#fffaf0', { lw: 5, sh: false }); line(c, [[-136, 0], [-136, -28]], 7); const a = t * 2; line(c, [[-136, 0], [-136 - Math.sin(a) * 30, -Math.cos(a) * 30]], 6, '#e8453c'); c.restore(); } });
  // Blumenstrauss-Berg fuer den Mann mit den vierzehn Knoten
  P.reg('a_regel_blumenberg', (c, o, t) => { for (const [x, y, r, n] of [[-70, -60, -.45, 7], [74, -58, .45, 7], [0, -86, 0, 8], [-36, 0, -.2, 6], [40, 4, .22, 6]]) { c.save(); c.translate(x, y); c.rotate(r); P.draw(c, 'e10_blumen', { n }, t); c.restore(); } });

  // Dackel sitzt, schaut nach links zu dem, der "gleich" gesagt hat. auge 0..1 = Blick zu uns, wedel
  P.reg('a_regel_dackel', (c, o, t) => { const f = '#8a4f2c', d = shade(f, -.25), w = Math.sin(t * 6) * .5 * (o.wedel || 0); c.save(); c.translate(150, -26); c.rotate(-.35 + w); line(c, [[0, 0], [96, 4]], 34); line(c, [[0, 0], [96, 4]], 21, f); c.restore();
    shape(c, smooth([[-62, -214], [2, -226], [62, -160], [132, -84], [160, -22], [120, 2], [10, 2], [-46, -20], [-70, -110]]), f, { lw: 9, shW: 24 }); shape(c, smooth([[52, -76], [118, -84], [150, -30], [118, 2], [48, 2], [34, -34]]), f, { lw: 8, shW: 16 }); shape(c, rr(28, -24, 84, 26, 13), f, { lw: 8, sh: false });
    for (const x of [-22, -54]) { line(c, [[x + 4, -120], [x, -14]], 46); line(c, [[x + 4, -120], [x, -14]], 31, x < -30 ? f : d); shape(c, rr(x - 32, -26, 54, 28, 14), x < -30 ? f : d, { lw: 8, sh: false }); }
    c.save(); c.translate(-26, -252); c.rotate((o.kopf || 0) * D); shape(c, smooth([[40, -62], [-34, -70], [-78, -34], [-168, -16], [-184, 8], [-160, 32], [-60, 44], [30, 50], [66, 4]]), f, { lw: 9, shW: 22 }); shape(c, ell(-178, -4, 19, 15), INK, { lw: 5, sh: false }); line(c, [[-150, 22], [-104, 26]], 6);
    shape(c, ell(-54, -24, 19, 21), '#fffaf0', { lw: 6, sh: false }); c.beginPath(); c.arc(-62 + (o.auge || 0) * 10, -19, 10, 0, 7); c.fillStyle = T.col(INK); c.fill(); c.save(); c.beginPath(); c.rect(-80, -52, 52, 24 + (o.lid || 0) * 40); c.clip(); shape(c, ell(-54, -24, 19, 21), d, { lw: 6, sh: false }); c.restore(); line(c, [[-74, -29 + (o.lid || 0) * 14], [-34, -29 + (o.lid || 0) * 14]], 6);
    shape(c, smooth([[14, -58], [48, -56], [72, 10], [66, 84], [30, 92], [8, 50], [4, -10]]), d, { lw: 9, shW: 16 }); c.restore(); line(c, [[-70, -190], [58, -178]], 34); line(c, [[-70, -190], [58, -178]], 20, '#3f8fe0'); });

  // Ladentuer in der leeren Oeffnung von t_tuer1 (Oeffnung 1.04 x 2.16 bei y 3), perspektivisch richtig. drin = Ruck der Buerste
  const tuer = (k, X = 0, f = '#c8453f') => { const y = 3.1, p = (u, v) => { const q = k.p3(X - .53 + 1.06 * u, y, 2.17 * v); return [q.x, q.y]; }, V = (a, b, c_, d) => poly([p(a, b), p(c_, b), p(c_, d), p(a, d)]), m = k.p3(X, y, 1).ppm / 400;
    k.draw(c => { shape(c, V(0, 0, 1, 1), f, { lw: 9 * m, shW: 30 * m }); shape(c, V(.16, .56, .84, .92), '#cfe6ee', { lw: 9 * m, sh: false }); line(c, [p(.3, .6), p(.5, .88)], 22 * m, 'rgba(255,255,255,.6)'); line(c, [p(.16, .74), p(.84, .74)], 10 * m, shade(f, .2)); shape(c, V(.16, .07, .84, .34), shade(f, .1), { lw: 7 * m, sh: false });
      shape(c, V(.2, .4, .8, .48), '#d9a441', { lw: 9 * m, shW: 6 * m }); shape(c, V(.25, .418, .75, .462), '#2a2438', { lw: 5 * m, sh: false }); for (let i = 0; i < 17; i++) { const u = .26 + i * .03; line(c, [p(u, .462), p(u + .004, .425)], 5 * m, i % 2 ? '#5a5068' : '#3f3850'); }
      shape(c, ell(...p(.9, .5), 15 * m), '#d9a441', { lw: 7 * m, sh: false }); }); };
  // das Stueck Buerste, hinter dem die Schnur im Schlitz verschwindet (nach der Schnur malen)
  const buerste = k => { const p = (u, v) => { const q = k.p3(-.53 + 1.06 * u, 3.1, 2.17 * v); return [q.x, q.y]; }, m = k.p3(0, 3.1, 1).ppm / 400; k.draw(c => { c.save(); c.beginPath(); poly([p(.46, .4195), p(.66, .4195), p(.66, .4605), p(.46, .4605)])(c); c.fillStyle = T.col('#2a2438'); c.fill(); c.restore(); for (let i = 0; i < 8; i++) { const u = .47 + i * .026; line(c, [p(u, .459), p(u + .004, .422)], 6 * m, i % 2 ? '#5a5068' : '#3f3850'); } }, true); };
  // Schirmstaender neben der Haustuer (deckt den schwarzen Spalt neben dem offenen Tuerblatt)
  P.reg('a_regel_staender', c => { for (const [x, f, a] of [[-26, '#e8553c', -.1], [24, '#4d8fd8', .1]]) { c.save(); c.translate(x, -150); c.rotate(a); line(c, [[0, 0], [0, -200]], 17); line(c, [[0, 0], [0, -200]], 8, '#c9a06a'); shape(c, poly([[-30, 40], [30, 40], [12, -110], [-12, -110]]), f, { lw: 8, shW: 12 }); c.beginPath(); c.arc(15, -204, 15, Math.PI, 7.2); for (const [w, g] of [[19, INK], [9, '#8a5a34']]) { c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = T.col(g); c.stroke(); } c.restore(); } shape(c, poly([[-70, -170], [70, -170], [56, 0], [-56, 0]]), '#d9a441', { lw: 9, shW: 24 }); line(c, [[-66, -132], [66, -132]], 7, '#a8741a'); line(c, [[-58, -34], [58, -34]], 7, '#a8741a'); });
  const staender = k => k.prop('a_regel_staender', { welt: [9.12, 2.8, 0], s: 1 });
  const SCHLITZ = [0, 3.02, .955];

  const LX = (u, d) => -24 + 22 * u + .26 * d; // Bildmitte von t_lang bei Weganteil u, Tiefe d
  // Herr Rohrbach und seine sieben: drei links, vier rechts im Bild
  const STRAFF = { L: [.93, .1, 'fist', 0, 'mid', undefined, .1], R: [.93, .1, 'fist', 0, 'mid', undefined, .1] };
  const rohrbach = (k, welt, o = {}) => vorn(A(k, 'rohrbach', welt, bl(k, o.w || 0), { emo: 'deadpan', arms: STRAFF, lean: 3, ...o, w: undefined }), 'L', 'R');
  const sieben = (k, r, o = {}) => { const y0 = o.y0 || 0; for (let i = 0; i < 3; i++) H.schnur(k, [r, 'rechts'], o.links ? [o.links[i], 'rechts'] : ['links', r.gel ? r.gel.L.y + y0 + (i - 1) * (o.weit || 60) : 500], { farbe: 'gelb', dick: o.dick || 1.55, zug: 1, nr: i, schatten: 0, randz: o.links ? undefined : 4.2, vorn: !o.links }); if (o.ohneRechts) return; for (let i = 0; i < 4; i++) H.schnur(k, [r, 'links'], o.rechts ? [o.rechts[i], 'rechts'] : ['rechts', r.gel ? r.gel.R.y + y0 + (i - 1.5) * (o.weit || 60) : 500], { farbe: 'gelb', dick: o.dick || 1.55, zug: 1, nr: i, schatten: 0, randz: o.links ? undefined : 4.2, vorn: !o.links }); };

  // ==================== 1 Der Bus haelt, alle landen in der Waescheleine, dreimal saust Rot ein ====================
  const BUSHAND = k => Q(k, 4.6, 1.89, 1.71);
  Z('1', 'SR.t_hof', k => {
    const d = k.d, r = .2 * d, z1 = .34 * d, z2 = .5 * d, z3 = .66 * d; k.sfx('skid', 0, .4); k.sfx('crack', r, .3); k.sfx('thud', r + .16, .35);
    const fall = h => [[0, -h * 330], [r - .16, -h * 326], [r + .18, 0, 'fall'], [r + .25, -h * 14, 'steig'], [r + .32, 0, 'fall']], von = x => [[0, x - .55], [r * .9, x, 'out']], ort = (tiefe, s) => { const v = von(s); return v.map(([t, x, e]) => [t, ...Q(k, tiefe, x), 0, e || 'lin']); };
    k.prop('a_regel_bus', { welt: [[0, ...Q(k, 4.7, 1.42), 0, 'lin'], [.22 * d, ...Q(k, 4.7, 1.62), 0, 'out']], weit: 9, gross: 4, schlaufe: k.t < z2 + .2 ? 1 : 0 });
    k.prop('e10_waeschekorb', { welt: Q(k, 5.0, -2.1), s: 1 });
    const lp = [15.4, 1.55, 1.9], rp = [18.8, 1.55, 1.9];
    const brandt = A(k, 'brandt', ort(4.3, -1.58), bl(k, 42), { legs: 'sitfloor', emo: [[0, 'surprised'], [r + .2, 'deadpan']], arms: { L: [.55, .25, 'open', 0, 'front', undefined, .5], R: [.62, .5, 'open', 0, 'front', undefined, .35] }, dy: fall(.55), noblink: true });
    const oskar = A(k, 'oskar', ort(3.9, 1.27), bl(k, -35), { legs: 'sitfloor', emo: [[0, 'joy'], [z1, 'happy']], arms: { L: [.6, .1, 'open', 0, 'front', undefined, .4], R: [.5, .4, 'open'] }, dy: fall(.6), noblink: true });
    const du = H.du(k, ort(3.8, -.08), bl(k, 6), { legs: 'sitfloor', emo: [[0, 'surprised'], [r + .2, 'confused'], [z3 + .25, 'deadpan']], look: [[0, 0, 0], [z1, .8, .1], [z3 - .05, .8, .1], [z3 + .1, -.8, .3]], arms: { L: [.86, .1, 'open', 0, 'mid', undefined, .15], R: [.86, .1, 'open', 0, 'mid', undefined, .15] }, dy: fall(.6), noblink: true,
      schnuere: { oskar: { nach: [oskar, 'rechts'], ab: z1, zug: 1 }, bus: { nach: BUSHAND(k), ab: z2, zug: 1, enden: ['knoten', 'leer'] }, brandt: { nach: [brandt, 'rechts'], ab: z3, zug: 1 }, faden: { ...GRAU, dick: .39, nach: [...Q(k, 2.5, -.12), .012], ueber: [[...Q(k, 3.6, -.5), .012]], hang: .3, boden: 0 }, brot: { nach: [...Q(k, 2.5, -.75), .012], ueber: [[...Q(k, 3.65, -.72), .012]], hang: .3, enden: ['knoten', 'leer'], boden: 0 } } });
    for (const z of [z1, z2, z3]) H.flutsch(k, z);
    // die Leine: erst mitgezogen, dann gerissen, die Enden fallen herunter
    const u = weich((k.t - r) / .3), m = Q(k, 4.05, -.08, .95), ende = (p, s) => [lerp(m[0], p[0] + s * .35, u), lerp(m[1], p[1] - .25, u), lerp(m[2], .06, u * u)], seil = { farbe: 'seil', dick: .95, enden: ['leer', 'leer'], zug: k.t < r ? 1 : .5, schatten: 0 };
    const a = H.schnur(k, lp, ende(lp, -.4), seil), b = H.schnur(k, rp, ende(rp, -1), seil);
    H.anSchnur(k, a, .3, 'e10_sockenpaar', { f: '#ff8a5a', gross: .5 }); H.anSchnur(k, a, .62, 'e10_hemdchen', { f: '#ffffff', gross: .8 }); H.anSchnur(k, b, .3, 'e10_hemdchen', { f: '#cfe0f5', gross: .8 }); H.anSchnur(k, b, .6, 'e10_sockenpaar', { f: '#5f8fd8', gross: .5 });
  }, { mood: 'gemuetlich', weg: .5, cam: [[0, 985, 600, 1.1], [1.6, 1000, 618, 1.14]] });

  // ==================== 2 bis 4 Zwei Kinder, ein Versprechen, eine Schnur ====================
  const KIND = { a: [3.0, -.52], b: [3.0, .5] };
  Z('1.Sobald', 'KG.t_becker', k => {
    const j = k.at('1.jemand'), nick = .62 * k.d;
    A(k, 'nk4', Q(k, ...KIND.b), bl(k, -62), { emo: [[0, 'curious'], [nick, 'happy']], arms: 'down', pitch: [[0, 0], [nick, 0], [nick + .14, .9], [nick + .3, 0]], look: [-.5, 0] });
    A(k, 'nk2', Q(k, 2.9, -.36), bl(k, 66), { emo: 'smile', lean: 7, arms: 'mouthF', look: [.7, 0], tilt: [[0, 0], [.3, 4], [.7, 0]] });
  }, { cam: [960, 600, 1.2], weg: .5 });
  H.bild('1.Versprechen', k => { const g = k.at('1.glaubt'); H.zupp(k, g); H.voll(k, 'a_regel_paar', { wer: 'nk2', wer2: 'nk4', an: g - 2 / 30 }); }, { grund: 'creme' });
  Z('1.hängt', 'KG.t_becker', k => {
    const h = .3, v = [[0, 0], [.55 * k.d, .5], [.8 * k.d, 0]];
    const ob = (s) => ({ [s]: [.6, -.42, 'open', 0, 'front', undefined, .3], [s === 'L' ? 'R' : 'L']: [.2, .93, 'relax'] });
    const halb = s => ({ [s]: [.5, .2, 'open', 0, 'front', undefined, .35], [s === 'L' ? 'R' : 'L']: [.2, .93, 'relax'] });
    const a = A(k, 'nk2', Q(k, 3.1, -.72), bl(k, 24), { emo: [[0, 'curious'], [.5 * k.d, 'smile']], arms: [[0, halb('R')], [.1, ob('R')]], kopf: 20, look: [[0, .5, 0], [.45, .6, -.6], [.5 * k.d, .9, -.1]] });
    const b = A(k, 'nk4', Q(k, 3.1, .72), bl(k, -24), { emo: [[0, 'curious'], [.62 * k.d, 'happy']], arms: [[0, halb('L')], [.18, ob('L')]], kopf: -20, look: [[0, -.5, 0], [.5, -.6, -.6], [.6 * k.d, -.9, -.1]] });
    H.schnur(k, [a, 'links'], [b, 'rechts'], { farbe: 'orange', dick: 1.25, hang: .8 });
  }, { cam: [960, 580, 1.15], weg: [0, .5] });

  // ==================== 5 bis 7 Sie laeuft nach: Strasse, Ecke, Schlitz ====================
  Z('2', 'SR.t_lang', k => {
    const v = 1.25, y1 = 1.1, X0 = LX(.6, 5);
    H.liegend(k, [[X0 - 9, 2.55], [X0 - 2, 2.5], [X0 + 1, 2.58], [X0 + 9, 2.5]], { farbe: 'blau', dick: .8 }); H.liegend(k, [[X0 - 9, 2.35], [X0 - .6, 2.38], [X0 + 2, 2.3], [X0 + 9, 2.34]], { farbe: 'gelb', dick: .7 });
    const p = H.gang(k, 'm6', [X0 - .75, y1], [X0 - .75 + v * k.d, y1], 0, k.d, { emo: 'smile' });
    const g = [p.P[0], p.P[1]]; H.schnur(k, [p, 'links'], [X0 - 9, y1 + .1, .01], { farbe: 'rot', dick: 1.2, ueber: [[g[0] - .55, y1 + .02, .012], [g[0] - 1.6, y1 + .1, .012], [g[0] - 2.6, y1 + .02, .012]], enden: ['knoten', 'leer'], hang: .3 });
  }, { weg: [.6, .64, 'lin'] });
  Z('2.jede', 'SR.t_ecke', k => {
    const d = k.d, p = vorn(H.gang(k, 'm8', [4.5, 3.75], [4.6, 5.25], 0, d, { emo: 'neutral' }), 'R', 'L');
    const heb = weich((k.t - .15) / .4), rx = 6.35 - .55 * k.t / d * 1.2, GR = [.1, .5, 'grip', 0, 'front', undefined, .85];
    const r = vorn(A(k, 'm11', [rx, 1.2, 0], bl(k, -62), { legs: 'walk', emo: [[0, 'neutral'], [.6 * d, 'deadpan']], arms: [[0, { L: GR, R: GR }], [.1, { L: GR, R: [.42, .0, 'grip', 0, 'front', undefined, .95] }]], look: [[0, -.5, .3], [.7 * d, -.5, -.1]] }), 'R');
    k.prop('e10_rad', { welt: [rx - .3, 1.75, 0], blick: bl(k, -90), weg: 6.35 - rx });
    const tief = [rx - .6, 1.3, .6], h = r.handR && k.q3 ? H.SN.zurueck(k.q3.kam, r.handR[0], r.handR[1], r.z - .12) : tief;
    H.schnur(k, [p, 'rechts'], [17, 2.2, .6], { farbe: 'rot', dick: 1.5, zug: .85, ueber: [[4.88, 3.25, .55], [4.9, 2.86, .55], [5.1, 2.72, .55], tief.map((v, i) => lerp(v, h[i], heb))], enden: ['knoten', 'leer'], boden: null, hang: .3 });
    k.sfx('bell', .3, .15);
  }, { weg: .5, cam: [1100, 560, 1.2] });
  Z('2.Schlitz', 'SR.t_tuer1', k => {
    tuer(k); const lauf = k.t * 260; H.schnur(k, ['links', 700], SCHLITZ, { farbe: 'rot', dick: 1.5, zug: .55, lauf: -lauf % 60, ueber: [[-.55, 2.55, .72]], enden: ['leer', 'leer'], boden: null, hang: .6, schatten: 0 }); buerste(k); k.sfx('swish', .05, .2);
  }, { weg: .5, cam: [[0, 1110, 560, 1.19], [1.2, 1115, 580, 1.21]] });

  // ==================== 8 bis 11 Hundert Meter, duenn, dicker ====================
  H.bild('3', k => { const z = k.at('3.zieht'); H.voll(k, 'e10_karte', { art: 'hundert', zug: [[0, 0], [z - .15, .25], [z + .15, 1, 'out']], weit: [[0, .72], [z, 1]], farbe: 'rot' }); k.sfx('creak', z, .3); H.einblend(k, '100 m', '3.hundert'); }, { cam: [960, 540, 1.02] });
  Z('3.Eine', 'SR.t_lang', k => {
    const X0 = LX(.36, 3.4), y = -.2, v = 1.15, x = X0 - .35 + v * k.t;
    H.du(k, [x, y, 0], bl(k, 74), { legs: 'walk', arms: 'walk', emo: 'smile', kopf: -10, look: [.4, -.2], freq: 1.8, schnuere: { faden: { ...GRAU, nach: [x - 4.6, y + 1.5, .01], ueber: [[x - .45, y + .25, .012], [x - 1.3, y + .72, .012], [x - 2.2, y + .85, .012], [x - 3.4, y + 1.3, .012]], dick: .39, verliert: .05, boden: 0, hang: .3 }, brot: { nach: [x - .95, y - 2.1, .012], ueber: [[x - .22, y - .1, .012]], hang: .3, enden: ['knoten', 'leer'], boden: 0 } } });
  }, { weg: [.36, .4, 'lin'], cam: [960, 583, 1.2] });
  const UHR = { L: [-.12, .2, 'fist', 0, 'front', undefined, .7], R: [.2, .93, 'relax'] };
  Z('3.Aber', 'SR.t_quer', k => {
    const m = k.at('3.wartet'); k.prop('a_regel_halt', { welt: Q(k, 4.0, 1.15) });
    const f = A(k, 'haltestelle', Q(k, 3.3, .25), bl(k, -30), { emo: [[0, 'neutral'], [m, 'annoyed']], arms: UHR, pitch: [[0, .6], [m, .6], [m + .3, 0]], look: [[0, -.3, .8], [m, -.3, .8], [m + .2, -.9, .1]] });
    H.schnur(k, ['links', 760], [f, 'rechts'], { farbe: 'rot', dick: [[0, .5], ['3.mehr', .6], [m + .15, 1.25]], zug: [[0, 0], [m, .3], [m + .3, .8]], enden: ['leer', 'schlaufe'] }); k.sfx('tick', .15, .3); k.sfx('tick', .65, .3); k.sfx('tick', 1.15, .3);
  }, { weg: .5, cam: [960, 520, 1.15] });
  Z('3.dicker', 'SR.t_quer', k => {
    const g = .12 * k.d; k.prop('a_regel_halt', { welt: Q(k, 4.6, 2.05) });
    const f = A(k, 'haltestelle', Q(k, 4.0, 1.25), bl(k, -48), { emo: 'annoyed', arms: [[0, UHR], [.12, 'crossed']], look: [-.6, 0], noblink: true });
    const s = weich((k.t - g) / (.6 * k.d)), p = Q(k, 4.0, lerp(-2.7, -.85, s)), m = A(k, 'm2', p, bl(k, -78), { emo: 'surprised', legs: 'wide', lean: 14, arms: { R: [.2, .3, 'open', 0, 'front', undefined, .6], L: [-.55, .25, 'fist', 0, 'mid', undefined, -.7] }, noblink: true }); vorn(m, 'L'); vorn(f, 'L');
    H.schnur(k, [m, 'rechts'], [f, 'rechts'], { farbe: 'rot', dick: [[0, 1.25], [.35 * k.d, 2.1]], zug: 1 }); k.sfx('creak', .05, .35); k.sfx('skid', g, .35);
  }, { weg: .5 });

  // ==================== 12, 13 Der Dackel ====================
  Z('4', 'SR.t_lang', k => {
    const X0 = LX(.5, 4.6), x = X0 - 1.3 + 1.7 * k.t, m = A(k, 'leser', [x, .8, 0], bl(k, 40), { emo: 'neutral', legs: 'stand', lean: -11, arms: { L: [.12, .24, 'grip', 0, 'front', undefined, .75], R: [.98, .12, 'fist', 0, 'mid', undefined, 0] }, look: [-.5, .5], pitch: .5 });
    vorn(m, 'R'); H.schnur(k, [m, 'links'], ['rechts', 640], { farbe: 'rot', dick: 2.45, zug: 1, boden: 0 }); H.an(k, m, 'rechts', 'e10_zeitung', { gross: 1.25, dx: 112, dy: -34 }); H.schicht(k, [{ x: m.handL[0], y: m.handL[1], r: .3 * m.ppm, z: m.z - .25 }], c => T.hand(c, 'fist', m.handL[0] + .01 * m.ppm, m.handL[1], m.gel.L.ang, 1, m.gel.L.aw / 48, '#f0c9a8')); k.sfx('skid', 0, .3);
  }, { weg: [.5, .56, 'lin'], cam: [960, 542, 1.1] });
  Z('4.niemals', 'SR.t_tuer1', k => {
    tuer(k); const w = Q(k, 3.3, .36), pf = k.p3(w[0], w[1], .1), g = k.at('4.gleich'), z = 1.35;
    k.prop('a_regel_dackel', { welt: w, s: z, weit: 2, kopf: [[0, 0], [g + .3, 0], [g + .6, -7]], auge: [[0, 0], [g + .3, 0], [g + .5, 1]], lid: .2 });
    const x = pf.x - 52 * z * pf.ppm / 400, y = k.p3(w[0], w[1], 0).y - 84 * z * pf.ppm / 400, m = k.q3 ? H.SN.zurueck(k.q3.kam, x, y, pf.z - .06) : w;
    H.schnur(k, Q(k, 2.7, -2.6, .75), m, { farbe: 'rot', dick: 2.4, zug: .97, enden: ['leer', 'leer'], boden: null, schatten: 0 });
    H.schicht(k, [{ x, y, r: 260, z: pf.z - .3 }], c => { c.translate(x, y); H.kringel(c, 'schlaufe', 'rot', 2, 26, 50, {}); }); k.sfx('bark', g, .2);
  }, { weg: .5, cam: [1118, 625, 1.2] });

  // ==================== 14 bis 16 Loswerden: halten oder erlassen ====================
  Z('5', 'SR.t_quer', k => {
    const h = k.at('5.hältst'), v = k.at('5.wenn');
    const f = A(k, 'kuchenfrau', Q(k, 3.5, -.62), bl(k, 52), { emo: [[0, 'smile'], [h, 'happy']], arms: [[0, H.BEIDE(.42, .7)], [v, { L: [-.05, .3, 'grip', 0, 'front', undefined, .98], R: [-.05, .3, 'grip', 0, 'front', undefined, .98] }], [h + .35, 'down']] });
    const m = A(k, 'm9', Q(k, 3.5, .72), bl(k, -50), { emo: [[0, 'curious'], [h - .2, 'joy']], arms: [[0, 'down'], [v + .1, H.BEIDE(.34, .85)]] });
    const u = weich((k.t - v) / Math.max(.3, h - v - .15)), a = [(f.handL[0] + f.handR[0]) / 2, (f.handL[1] + f.handR[1]) / 2], b = [(m.handL[0] + m.handR[0]) / 2, (m.handL[1] + m.handR[1]) / 2];
    k.draw(c => { c.save(); c.translate(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 26); c.scale(1.25, 1.25); P.draw(c, 'e10_kuchen', {}, k.t); c.restore(); }, true);
    vorn(f, 'L'); vorn(m, 'L'); H.schnur(k, [f, 'rechts'], [m, 'rechts'], { farbe: 'gelb', dick: 1.4, ...H.flutsch(k, h) });
  }, { weg: [0, .5], cam: [960, 540, 1.08] });
  const tonne = (k, x, r = 0) => k.prop('e10_tonne', { welt: x, rot: r, s: 1.05 });
  Z('5.Oder', 'SR.t_quer', k => {
    const s0 = -1.5, s = s0 + .75 * k.t; tonne(k, Q(k, 3.75, s - .62), 14);
    const a = A(k, 'nachbar1', Q(k, 3.6, s), bl(k, 70), { legs: 'walk', freq: 1.7, emo: 'strain', lean: 6, arms: { L: [.2, .8, 'relax'], R: [-.4, .62, 'grip', 0, 'back', undefined, -.7] } });
    const b = A(k, 'nachbar2', Q(k, 4.0, 1.5), bl(k, -45), { emo: 'neutral', arms: 'down', look: [-.6, 0] });
    vorn(a, 'L'); vorn(b, 'L'); H.schnur(k, [a, 'rechts'], [b, 'rechts'], { farbe: 'gelb', dick: 1.4 });
  }, { weg: .5 });
  Z('5.brauchst', 'SR.t_quer', k => {
    const n = k.at('5.nicht') - .1, los = n + .3, s = .0;
    tonne(k, Q(k, 3.6, -.95), [[0, 12], [los, 12], [los + .12, 0, 'in']].reduce((v, q, i, L) => kf(L, k.t), 0));
    const w = k.t < los ? s : s - .0, a = A(k, 'nachbar1', [[0, ...Q(k, 3.5, -.2), 0, 'lin'], [los, ...Q(k, 3.5, -.2), 0, 'lin'], [los + 2, ...Q(k, 2.9, -2.6), 0, 'lin']], [[0, bl(k, 62)], [los - .1, bl(k, 62)], [los + .3, bl(k, -70)]], { legs: [[0, 'stand'], [los + .1, 'walk']], emo: [[0, 'curious'], [n + .05, 'happy']], arms: [[0, { L: [.2, .8, 'relax'], R: [-.4, .62, 'grip', 0, 'back', undefined, -.7] }], [los, 'walk']] });
    const b = A(k, 'nachbar2', Q(k, 3.7, 1.2), bl(k, -45), { emo: 'smile', arms: [[0, 'down'], [.08, { L: [.6, -.15, 'open', .12, 'front', undefined, .4], R: [.2, .93, 'relax'] }]], look: [-.6, 0] });
    vorn(a, 'L'); vorn(b, 'L'); H.schnur(k, [a, 'rechts'], [b, 'rechts'], { farbe: 'gelb', dick: 1.4, ...H.flutsch(k, n) }); k.sfx('thud', los + .12, .25);
  }, { weg: .5, cam: [960, 540, 1.12] });

  // ==================== 17, 18 Die Schublade ====================
  H.bild('6', k => { const s = k.at('6.Schublade'); H.voll(k, 'e10_schublade', { auf: [[0, .08], [s + .05, 1]] }); k.sfx('creak', .05, .15); k.sfx('metal', Math.max(.1, s - .4), .35); }, { grund: 'holz' });
  H.bild('6.kaputter', k => { const z = .62 * k.d; H.voll(k, 'e10_schublade', { auf: [[0, 1], [z, 1], [z + .22, .72, 'in']], dazu: [[0, 0], [.45 * k.d, 1]], klemmt: [[0, 0], [z + .2, 0], [z + .21, 1]] }); const h = .45 * k.d, u = (k.t - h) / .2; if (u >= 0 && u < 1) k.draw(c => { const v = u * u * .6 + u * .4; c.save(); c.translate(960 + 100 + 900 * v, 540 - 30 - 640 * v); c.scale(1.25, -1.25); H.zeige(c, 'rohrbach'); c.restore(); }, true); /* Hand zieht sich zurueck */ k.sfx('metal', .42 * k.d, .3); k.sfx('knock', z + .2, .35); }, { grund: 'holz' });

  // ==================== 19, 20 Knoten, Schlaufe ====================
  const PAAR = { wer: 'neutral', wer2: 'haltestelle', farbe: 'orange', dick: 1.2, ort: 'strasse', uhr: 1, atmet: 1, s: 1.36 };
  H.bild('7', k => { const w = k.at('7.Knoten'); k.sfx('click', w, .3); H.voll(k, 'a_regel_paar', { ...PAAR, x: [[0, 1490], [w - .1, 1490], [w + .3, 1550]], s: [[0, 1.5], [w - .1, 1.5], [w + .3, 1.56]] }); }, { grund: 'creme' });
  H.bild('7.wartet', k => { const w = k.at('7.Schlaufe'); k.sfx('click', w, .3); H.voll(k, 'a_regel_paar', { ...PAAR, x: [[0, 1420], [Math.max(.3, w - .1), 430], [w + .3, 370]], s: [[0, 1.5], [w, 1.5], [w + .3, 1.56]] }); }, { grund: 'creme' });

  // ==================== 21 bis 27 Herr Rohrbach ====================
  Z('8', 'SR.t_haus', k => {
    staender(k); const w = Q(k, 4.7, -.25); k.prop('e10_werkzeug', { welt: Q(k, 4.5, .85), s: 1 });
    const r = rohrbach(k, w, { emo: 'deadpan', look: [[0, 0, 0], [.55 * k.d, 0, 0], [.6 * k.d, -.7, 0], [.85 * k.d, .7, 0]], w: -8 }); sieben(k, r, { weit: 46 });
  }, { weg: [0, .5], mood: 'neugierig', cam: [960, 540, 1.1] });
  H.bild('8.Sieben', k => { const K = k.at('8.Knoten'); k.sfx('click', .05, .3); const q = i => { const X = -26 - i * 65; return { farbe: 'gelb', dick: 1.3, zug: 1, ende: 'knoten', pfad: [[X, 40], [X - 26, 150], [X - 70, 205 + i * 6], [X - 160, 238 + i * 4], [-1500, 560 - i * 95]] }; }; H.voll(k, 'e10_gelenk', { wer: 'rohrbach', beide: { L: [0, 1, 2].map(q), R: [0, 1, 2, 3].map(q) }, ort: 'strasse', s: [[0, 1], [k.d, 1.05, 'lin']], tt: k.t }); }, { grund: 'creme' });
  Z('8.Links', 'SR.t_quer', k => {
    const re = k.at('8.rechts'), zieh = [[0, 0], [.25, -5], [re - .1, -5], [re + .2, 6]], x = [[0, -.32], [.3, -.42], [re, -.42], [re + .35, -.27]].reduce((v, q, i, L) => kf(L, k.t), 0);
    const K = (n, d, s, w) => A(k, n, Q(k, d, s), bl(k, w), { arms: 'crossed', emo: 'annoyed', phase: d });
    const R4 = [['ku5', 4.2, 2.21, -50], ['ku6', 5.0, 1.55, -48], ['ku7', 4.6, 1.93, -50], ['ku4', 5.1, .99, -46]].map(q => K(...q)), L3 = [['ku3', 4.8, -1.27, 46], ['ku2', 4.3, -1.68, 50], ['ku1', 3.8, -2.0, 50]].map(q => K(...q));
    const r = rohrbach(k, Q(k, 4.5, x), { arms: { L: [.8, .14, 'fist', 0, 'mid', undefined, .1], R: [.8, .14, 'fist', 0, 'mid', undefined, .1] }, lean: zieh, noblink: true, look: [[0, -.8, 0], [re - .1, -.8, 0], [re + .1, .8, 0]] }); sieben(k, r, { links: L3, rechts: R4, dick: 1.4 }); k.sfx('streng', .1, .2); k.sfx('streng', re, .2);
  }, { weg: .5 });
  const BROT = (k, d, s) => ({ brot: { nach: [...Q(k, d + .1, s - 4.5), .01], ueber: [[...Q(k, d + .05, s - .35), .012], [...Q(k, d + .16, s - 1.4), .012]], enden: ['knoten', 'leer'], boden: 0 } });
  // rutscht: x-Verlauf in der Welt
  const spur = (k, w, von, y0 = w[1]) => k.draw(c => { for (const s of [-.12, .12]) { const a = k.p3(von, y0 - .02 + s * .9, 0), b = k.p3(w[0] + s * .4, w[1] - .02 + s * .9, 0); c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(70,52,60,.42)'; c.lineWidth = .05 * b.ppm; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); c.restore(); } });
  Z('8.rutscht', 'SR.t_haus', k => {
    const x = lerp(7.35, 8.6, clamp(k.t / k.d)), w = [x, 1.3, 0]; 
    staender(k); spur(k, w, 6.4); k.prop('e10_werkzeug', { welt: Q(k, 4.5, .85), s: 1 }); const r = rohrbach(k, w, { lean: -11, look: [[0, 0, 0], [.6 * k.d, 0, 0], [.65 * k.d, .5, .5]], noblink: true }); sieben(k, r, { weit: 46 }); k.sfx('creak', .05, .35);
    const b = vorn(A(k, 'blumenmann', Q(k, 5.3, -2.0), bl(k, 25), { emo: 'worried', arms: H.BEIDE(.42, .7) }), 'L', 'R'); for (let i = 0; i < 7; i++) for (const s of ['links', 'rechts']) H.schnur(k, [b, s], ['links', b.gel.L.y + (i - 3) * 13 + 40 + (s === 'links' ? 6 : 0)], { farbe: ['rot', 'gelb', 'blau', 'orange'][(i + (s === 'links' ? 2 : 0)) % 4], dick: .7, zug: .4, nr: i * .6, schatten: 0, vorn: 1, randz: 4 }); H.an(k, b, 'links', 'a_regel_blumenberg', { s: .85, dx: 50, dy: 20, gross: .9 });
  }, { weg: .5, cam: [960, 550, 1.12] });
  Z('9', 'SR.t_quer', k => {
    const s = lerp(-.25, .12, clamp(k.t / k.d)), v = k.at('9.vielleicht');
    const r = rohrbach(k, Q(k, 2.75, s), { emo: [[0, 'annoyed'], [v, 'sad']], w: -20, lean: 4, tilt: [[0, 0], [v, 0], [v + .3, 5]], look: [-.2, 0], arms: { L: [.55, .35, 'fist', 0, 'front', undefined, .45], R: [.55, .35, 'fist', 0, 'front', undefined, .45] } }); sieben(k, r, { weit: 70 });
  }, { weg: .5, cam: [960, 420, 1.12] });
  Z('10', 'SR.t_quer', k => {
    const v = .42, s = -.15 + v * k.t; const r = rohrbach(k, Q(k, 4.3, s + .75), { emo: 'sad', look: [-.6, .3], w: -10 }); sieben(k, r, { weit: 60 });
    H.du(k, Q(k, 3.3, s - .75), bl(k, 48), { legs: 'walk', freq: 1.1, emo: 'deadpan', arms: 'down', look: [.6, -.4], kopf: 0, schnuere: BROT(k, 3.3, s - .75) });
  }, { weg: .5, cam: [960, 520, 1.06] });
  Z('10.Schnur', 'SR.t_haus', k => {
    const weg = Math.max(.7, k.d - .65), sp = Math.min(4, 1.2 + 1.85 * k.t / weg), w = [...Q(k, 5.6, sp), 0], v0 = Q(k, 5.6, .5); // gleitet hinaus, die letzten .6 s ist DU allein
    staender(k); spur(k, w, v0[0], v0[1]); k.prop('e10_werkzeug', { welt: Q(k, 4.5, .85), s: 1 }); // der Kasten bleibt allein zurueck
    { const r = rohrbach(k, w, { emo: 'deadpan', noblink: true, lean: -11 }); sieben(k, r, { weit: 46, ohneRechts: r.gel.R.x > 1900 }); }
    H.du(k, Q(k, 4.3, -.55), bl(k, 58), { emo: 'deadpan', noblink: true, look: [.5, 0], schnuere: BROT(k, 4.3, -.55) }); k.sfx('creak', .1, .2);
  }, { weg: .5, cam: [860, 550, 1.14] });
};
