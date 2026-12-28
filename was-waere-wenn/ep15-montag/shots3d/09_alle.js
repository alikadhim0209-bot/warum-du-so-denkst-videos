// 09 alle: Jeder Helfer ist groesser im Bild als der davor, der Busfahrer mit dem Bohrer ist der Hoehepunkt. Donnerstag, 1 cm bis Rot, 5 cm Wasser im Zimmer.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A } = H, W = require('./_teil_e')(T), { rnd, clamp, P, shape, line, ell, poly, rr, smooth } = T, IN = W.IN, D = Math.PI / 180;
  const I = (n, o) => ({ fahrt: 'e15_klappe_d_' + n, ...o }), KL = 'e15_klappe_d', draussen = p => p[0] < -2.12 || p[0] > 2.12 || p[1] < -.12;
  const aussen = (k, o = {}) => { W.fern(k, IN.eins); W.scheibe(k, IN.eins, { welle: .012, schwall: .012, ...o }); H.regen(k, 4, { nur: draussen }); };
  const raum = (k, v = .36) => { k.sfx('raum', 0, v, { was: 'r_regen', dumpf: .5 }); k.sfx('raum', 0, v, { was: 'r_flut', dumpf: .6 }); };
  const du = (k, w, o) => H.du(k, 9, w, o), opa = (k, w, o = {}) => A(k, 'opa', w, { ...o, sp: { snass: 1, ...(o.sp || {}) } }), nassB = (k, h = .05) => W.boden(k, h);
  const tuer = (k, o = {}) => k.tuer({ welt: [-.6, 0, 0], freistehend: false, farbe: 'gruen', raum: true, oeffnet: 'aussen', klinke: 1, klinke2: 1, auf: .9, ...o });
  const lecks = (k, kr = 1) => [0, 1, 2].forEach(i => W.leck(k, i, { kraft: kr, boden: .05 }));
  const SCH = { schief: 0, dreh: 14, naht: 1 }, KIPP = 9;                                        // schief angeschweisst: Mitte versetzt, Kranz gekippt
  const SR = { ...SCH, mitte: [.03, 3.55, 1.17], schief: 20, gier: -20 };
  // Teigklumpen auf der Ziegelwand (x 2): platt, mit Fingerdellen
  const klecks = (k, i, t0) => { const u = k.t - t0; if (u < 0) return; const L = W.LECK[i], s = 1 + .35 * Math.exp(-u * 9) * Math.cos(u * 30), pt = (a, r) => { const p = k.p3(1.955, L[1] + Math.cos(a) * r, L[2] + Math.sin(a) * r * .9); return [p.x, p.y]; }, m = k.p3(1.95, L[1], L[2]).ppm; k.draw(c => { const Q = Array.from({ length: 14 }, (_, j) => pt(j / 14 * 6.283, (.15 + .035 * rnd(i * 20 + j)) * s)); shape(c, smooth(Q), '#f0dcb0', { lw: m * .02, shW: m * .06 }); for (let j = 0; j < 5; j++) { const a = j * 1.3 + i, q = pt(a, .07); c.beginPath(); c.ellipse(q[0], q[1], m * .022, m * .017, a, 0, 7); c.fillStyle = 'rgba(176,136,84,.6)'; c.fill(); } }); };

  // 1  Becker in der Tuer, klein, Regen dahinter, Ranzen auf dem Ruecken (Kopf 1/6 des Bildes) · steht wie zur Einschulung · Blick ins Zimmer · neu: Brille · tuer_auf
  S(1, KL, I('ruecken'), k => {
    k.weg([.0, .45, 'lin']); k.hand(2.4); raum(k); k.mood('m_verspielt2'); k.sfx('tuer_auf', .15, .8); const t = tuer(k, { auf: k.kf([[.1, 0], [.7, .92, 'out']]) }); H.regen(k, 4, { nur: draussen }); nassB(k);
    t.figur('becker', { welt: [[0, -.6, -.75], [1.1, -.6, -.75], [1.8, -.6, .2]], blick: 82, ruhig: true, legs: [[0, 'stand'], [1.1, 'walk'], [1.8, 'stand']], arms: { L: [.1, .1, 'grip', 0, 'front'], R: [.1, .1, 'grip', 0, 'front'] }, emo: 'deadpan', look: [0, .1], sp: { ranzen: 1, brille: 0 } }); t.davor();
  });
  // 2  Sie zieht die Schutzbrille heraus, sie ploppt auf die Stirn · plopp
  S([1, 'Sie'], KL, I('tuer'), k => {
    const r = k.w('raus') + .1; k.weg([0, .12, 'lin']); k.hand(1.8); raum(k); k.sfx('stoff', .3, .4); k.sfx('plopp', r, .7); const t = tuer(k); H.regen(k, 4, { nur: draussen }); nassB(k);
    A(k, 'becker', [-.6, .12], { blick: 86, arms: [[0, { L: [.1, .1, 'grip', 0, 'front'], R: [.1, .1, 'grip', 0, 'front'] }], [.35, { L: [.05, .6, 'grip', 0, 'front'], R: [.1, .1, 'grip', 0, 'front'] }], [r - .35, { L: [-.12, -.62, 'grip', 0, 'front'], R: [.1, .1, 'grip', 0, 'front'] }], [r + .4, 'down']], emo: 'deadpan', look: [[0, -.2, .5], [.8, 0, .1]], squash: [[r, 0], [r + .06, .06], [r + .3, 0]], sp: { ranzen: 1, brille: k.t >= r ? 'stirn' : 0 } }); t.davor();
  });
  // 3  "Ich war im Maerz Schweisserin. Eine Woche." Stolz, Kinn hoch
  S(2, KL, I('tuer'), k => { k.weg([.12, .25, 'lin']); k.hand(1.6); raum(k, .28); const t = tuer(k); H.regen(k, 4, { nur: draussen }); nassB(k); A(k, 'becker', [-.6, .12], { blick: 88, arms: [[0, 'down'], [.2, 'hips']], emo: [[0, 'neutral'], [1.7, 'smug']], pitch: [[1.7, 0], [2, -.12]], sp: { ranzen: 1, brille: 'stirn' } }); t.davor(); });
  // 4  "Waren Sie gut?" DU ueber das Rad hinweg, haelt es noch fest
  S(3, KL, I('kreis'), k => { k.weg([.36, .42, 'lin']); k.hand(1.6); raum(k, .28); aussen(k); W.stumpf(k, { bruch: 1 }); nassB(k); const X = { mitte: [-.2, 2.2, .38], dreh: 58 + k.t * 2 }, r = W.radort(X); du(k, [-.2, 2.5], { zu: [-.6, 0], kopf: 0, arms: 'ruetteln', greif: { L: r.punkt(150), R: r.punkt(30) }, emo: 'worried', look: [0, -.05] }); W.rad(k, X); });
  // 5  "Nein." 0,4 s. Sie klappt die Brille herunter · plopp
  S(4, KL, I('tuer'), k => { const e = k.le(4); k.weg([.25, .32, 'lin']); k.hand(1.2); raum(k, .24); k.sfx('plopp', e + .22, .5); const t = tuer(k); H.regen(k, 4, { nur: draussen }); nassB(k); A(k, 'becker', [-.6, .12], { blick: 88, arms: [[0, 'hips'], [e - .15, { L: [-.12, -.66, 'pinz', 0, 'front'], R: [.45, .45, 'fist', 0, 'mid'] }]], emo: 'deadpan', look: [0, 0], noblink: true, sp: { ranzen: 1, brille: k.t >= e + .22 ? 'augen' : 'stirn' } }); t.davor(); });
  // 6  Schweissen: Funkenlicht zuckt ueber alle Waende, Opa haelt den Regenschirm vor DU · schweissen · Funken mit Schwerkraft, Lichtschein
  P.reg('e15e_schirm', c => { shape(c, k => { k.moveTo(-190, 0); k.bezierCurveTo(-180, -140, -70, -180, 0, -182); k.bezierCurveTo(70, -180, 180, -140, 190, 0); for (let i = 0; i < 4; i++) k.quadraticCurveTo(190 - i * 95 - 47, -34, 95 - i * 95, 0); k.closePath(); }, '#3f6fa8', { lw: 9, shW: 30 }); for (const x of [-95, 0, 95]) line(c, [[0, -181], [x * .8, -90], [x, -3]], 4, '#2b4f7e'); line(c, [[0, -182], [0, -204]], 11); });
  S(5, KL, I('rad'), k => {
    const e = k.we ? k.w('dran') + .3 : 1.6; k.weg([.0, .3, 'lin']); k.hand(2.2); raum(k, .28); k.sfx('schweissen', .1, .85, { dauer: e - .1 }); aussen(k); W.achse && W.stumpf(k); nassB(k); lecks(k); W.rad(k, { ...SR, glut: clamp(.4 + .6 * Math.sin(k.T * 40) ** 2), naht: 1 });
    A(k, 'becker', [-.42, 2.95], { blick: 70, arms: 'ruetteln', greif: { L: [-.08 + .02 * Math.sin(k.t * 3), 3.5, 1.16], R: [-.3, 3.5, .95] }, emo: 'determined', legs: 'wide', lean: 6, sp: { ranzen: 1, brille: 'augen' }, licht: [-.03, .02, '#cfe8ff', .5 + .4 * Math.sin(k.T * 47)] });
    if (k.t < e) W.funken(k, [-.02, 3.48, 1.17], -.4, e, { n: 90 });
    du(k, [-1.18, 2.12], { blick: 40, arms: 'cheeks', emo: 'scared' }); const f = opa(k, [-1.25, 2.85], { blick: 30, arms: 'ruetteln', greif: { B: [-.88, 2.78, .95] }, emo: 'deadpan' }); k.draw(c => { const a = k.p3(-.9, 2.76, .84), b = k.p3(-.72, 2.86, 1.2); line(c, [[a.x, a.y], [b.x, b.y]], a.ppm * .03 + 7, '#211b30'); line(c, [[a.x, a.y], [b.x, b.y]], a.ppm * .03, '#c9a24a'); }); k.prop('e15e_schirm', { welt: [-.86, 2.72, 1.0], s: .85, tiefe: -.7, rot: 62 + 3 * Math.sin(k.t * 2), schatten: 0 });
  });
  // 7  "Es sitzt schief." Durch das Rad gesehen: Becker, Opa, DU legen alle den Kopf schief, gleich schief wie das Rad · 0,4 s
  S([5, 'Es'], KL, I('gesichter'), k => {
    const s = k.w('schief'), a = k.w('Aber'); k.weg([.4, .6, 'lin']); k.hand(1.4); raum(k, .24); nassB(k); const kopf = i => [[s + i * .14, 0], [s + .45 + i * .14, 24, 'io'], [a + .2 + i * .08, 24], [a + .6 + i * .08, 3]];
    opa(k, [-.78, 2.55], { blick: 88, arms: 'down', emo: 'deadpan', tilt: kopf(1), look: [.3, .1] }); du(k, [1.02, 2.6], { blick: 92, arms: 'down', emo: [[0, 'worried'], [a + .6, 'neutral']], tilt: kopf(2), look: [-.3, -.1] });
    A(k, 'becker', [.26, 2.2], { blick: 90, arms: [[0, 'down'], [a + .3, 'hips']], emo: [[0, 'deadpan'], [a + .4, 'smug']], tilt: kopf(0), sp: { ranzen: 1, brille: 'stirn' } }); W.rad(k, { ...SR, mitte: [.07, 3.55, 1.13], schief: -20, gier: 20 }); W.achse(k); k.sfx('knack', a + .5, .3);
  });
  // 8  Brandt schleppt den Teig herein: Ruecklage, kurze schwere Schritte, Bauch vor · Pfeife huepft · neu: der Berg Teig · schritte_flur schwer, waten
  S(6, KL, I('stuhl'), k => {
    k.weg([0, .3, 'lin']); k.hand(3); raum(k, .34); for (let t = .2; t < k.d; t += .55) { k.sfx('waten', t, .5, { dauer: .4 }); k.shake(t, .12, 3); } aussen(k); nassB(k); lecks(k);
    A(k, 'brandt', [[0, -.25, 1.45], [k.d, .85, 2.35, 'lin']], { blick: 28, kopf: -8, legs: 'walk', arms: 'ruetteln', hold: { B: { p: 'e15_teig', s: 2.1 } }, lean: -11 + 2 * Math.sin(k.t * 11), emo: 'strain', squash: .04 + .03 * Math.sin(k.t * 11) });
  });
  // 9  Klatsch, klatsch, klatsch: Teig auf Loch 1, 2, 3, jeder Strahl stirbt sofort · teig
  S([6, 'den'], KL, I('leckalle'), k => {
    const t1 = k.w('stopft') + .1, t2 = k.w('in') + .12, t3 = k.w('Löcher') + .15, Q = [t1, t2, t3]; k.weg([0, .3, 'lin']); k.hand(2.8); raum(k, .3); Q.forEach(t => { k.sfx('teig', t, .9, { dauer: .4 }); k.shake(t, .14, 6); }); aussen(k); nassB(k); [2, 1, 0].forEach((l, i) => { if (k.t < Q[i]) W.leck(k, l, { kraft: 1, boden: .05 }); });
    const F = [2, 1, 0], n = k.t < t1 + .15 ? 0 : k.t < t2 + .12 ? 1 : 2, y = k.kf([[t1 + .1, 3.55], [t2, 2.68, 'io'], [t2 + .1, 2.68], [t3, 1.5, 'io']]), schlag = Math.max(...Q.map(t => Math.exp(-(((k.t - t) / .09) ** 2)))), L = W.LECK[F[n]]; Q.forEach((t, i) => klecks(k, F[i], t));
    A(k, 'brandt', [1.46, y], { blick: -52, legs: 'wide', arms: 'ruetteln', greif: { B: [W.mix(1.6, 1.93, schlag), W.mix(y - .3, L[1] + .02, schlag), W.mix(.95, L[2] + .03, schlag)] }, hold: Q.some(t => k.t > t - .02 && k.t < t + .14) || k.t > t3 ? {} : { B: { p: 'e15_teig', s: 1.25 - n * .25 } }, lean: 14 * schlag, emo: 'determined' });
  });
  // 10  "Der war damals schon zu fest!" Er klopft darauf: Beton · Pfeife huepft · teig_hart
  S(7, KL, I('leckalle'), k => {
    const e = k.le(7); k.weg([.1, .55, 'lin']); k.hand(1.8); raum(k, .26); k.sfx('teig_hart', .55, .9, { dauer: .3 }); k.sfx('teig_hart', e + .08, 1); k.shake(e + .08, .1, 3); aussen(k); nassB(k); [0, 1, 2].forEach(i => klecks(k, i, -5));
    A(k, 'brandt', [1.42, 2.66], { blick: -62, kopf: [[0, 12], [e, 12], [e + .3, -20]], legs: 'crouch', arms: 'klopfen_an', greif: { L: [1.93, 2.12, .5] }, klopfen: [.55, .8, e + .08, e + .3], abstand: 3, lean: 8, emo: [[0, 'neutral'], [e, 'neutral'], [e + .1, 'smug']], look: [-.2, .1] });
  });
  // 11  Ein Lichtkegel wandert durchs Zimmer, Schatten kreisen, Becher klirren, alle ducken sich · flugzeug
  const flugzeug = (k, p, s, o = {}) => { k.draw(c => { c.translate(p.x, p.y); c.rotate((o.roll || 0) * D); c.scale(s, s); const w = '#f4f1e6', r = '#d8483c', L = () => 9;
      for (const d of [-1, 1]) { shape(c, poly([[d * 120, 40], [d * 760, -6], [d * 770, 16], [d * 140, 108]]), w, { lw: L(), shW: 24 }); shape(c, poly([[d * 640, 4], [d * 760, -6], [d * 770, 16], [d * 646, 34]]), r, { lw: L(), sh: false }); shape(c, ell(d * 400, 62, 66, 66), '#cfd4de', { lw: L(), shW: 18 }); shape(c, ell(d * 400, 62, 22, 22), r, { lw: 7, sh: false }); c.save(); c.globalAlpha *= .4; shape(c, ell(d * 400, 62, 158, 158), '#e6ecf4', { lw: 0, sh: false }); c.restore(); for (let i = 0; i < 3; i++) { const a = k.T * 47 * d + i * 2.094; line(c, [[d * 400, 62], [d * 400 + Math.cos(a) * 155, 62 + Math.sin(a) * 155]], 12, 'rgba(60,62,80,.55)'); } }
      shape(c, poly([[-14, -190], [14, -190], [22, -330], [-6, -330]]), r, { lw: L(), sh: false }); shape(c, ell(0, 0, 200, 205), w, { lw: 11, shW: 50 }); shape(c, k2 => { k2.moveTo(-200, 40); k2.quadraticCurveTo(0, 96, 200, 40); k2.quadraticCurveTo(180, 100, 160, 126); k2.quadraticCurveTo(0, 176, -160, 126); k2.quadraticCurveTo(-182, 98, -200, 40); }, r, { lw: 8, sh: false });
      c.beginPath(); rr(-158, -152, 316, 172, 62)(c); c.fillStyle = '#26304e'; c.fill(); c.save(); c.clip(); if (o.innen) o.innen(c); c.restore(); c.beginPath(); rr(-158, -152, 316, 172, 62)(c); c.lineWidth = 13; c.strokeStyle = '#211b30'; c.stroke(); c.globalAlpha *= .22; for (const x of [-110, 40]) shape(c, poly([[x, -150], [x + 44, -150], [x + 4, 20], [x - 40, 20]]), '#ffffff', { lw: 0, sh: false }); c.globalAlpha = 1; for (const d of [-1, 1]) shape(c, ell(d * 250, 104, 26, 26), '#fffbe0', { lw: 7, sh: false }); });
    for (const d of [-1, 1]) k.fx('glow', { x: p.x + d * 250 * s, y: p.y + 104 * s, r: 420 * s + 90, a: .34, rgb: '255,250,220' }); };
  S(8, KL, I('tot'), k => {
    k.weg([.2, .6, 'lin']); k.hand(3); raum(k, .3); k.sfx('flugzeug', 0, .9); k.shake(.5, 1.2, 4); aussen(k); W.stumpf(k); W.rad(k, SR); [0, 1, 2].forEach(i => klecks(k, i, -5)); nassB(k); const u = clamp(k.t / k.d), x = W.mix(-1.5, 1.5, u);
    opa(k, [.55, 2.7], { blick: [[0, 120], [.5, 175]], arms: [[.3, 'down'], [.6, 'face']], emo: 'surprised', legs: [[0, 'stand'], [.7, 'crouch']] }); A(k, 'becker', [-.98, 2.5], { blick: [[0, 60], [.5, 170]], emo: 'surprised', arms: [[.4, 'down'], [.7, 'mouth']], sp: { ranzen: 1, brille: 'stirn' } }); A(k, 'brandt', [1.25, 2.3], { blick: [[0, 100], [.5, 175]], emo: 'surprised', legs: [[0, 'stand'], [.8, 'crouch']] }); du(k, [-.2, 2.85], { blick: [[0, 100], [.5, 172]], emo: 'surprised', legs: [[0, 'stand'], [.8, 'crouch']] });
    k.draw(c => { const a = k.p3(-2, 1.9, 1.5), b = k.p3(x + .9, 2.2, .1), r = b.ppm * 1.2, g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, r * 1.6), al = Math.sin(Math.PI * clamp(u * 1.1)); c.globalCompositeOperation = 'screen'; c.filter = 'blur(16px)'; g.addColorStop(0, `rgba(255,248,214,${.42 * al})`); g.addColorStop(1, 'rgba(255,244,200,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(b.x, b.y, r * 1.6, r * .6, 0, 0, 7); c.fill(); const h = c.createLinearGradient(a.x, a.y, b.x, b.y); h.addColorStop(0, `rgba(255,250,224,${.3 * al})`); h.addColorStop(1, `rgba(255,246,206,${.05 * al})`); c.fillStyle = h; c.beginPath(); c.moveTo(a.x, a.y - a.ppm * .35); c.lineTo(b.x + r, b.y); c.lineTo(b.x - r, b.y); c.lineTo(a.x, a.y + a.ppm * .3); c.closePath(); c.fill(); });
  });
  // 12  Vor dem Fenster, riesig: das Flugzeug kommt die Strasse herunter, der Friseur im Cockpit kaemmt sich, winkt mit dem Kamm (Kopf 1/3 des Bildes) · neu: es zieht hoch
  S([8, 'Er'], KL, I('stadtnah'), k => {
    const g = k.w('Flugzeug'); k.weg([.75, 1, 'lin']); k.hand(4); raum(k, .3); k.sfx('flugzeug', 0, 1); k.shake(.7, 1.6, 6); H.regen(k, 4, { nur: draussen, tiefe: 'hinten' }); const u = k.kf([[0, 0], [1.0, .78, 'out'], [g + .3, 1, 'lin'], [k.d + .3, 1.35, 'in']]), s = W.mix(.16, 1.5, clamp(u)) + Math.max(0, u - 1) * 1.2, p = { x: 960 + Math.sin(k.t * 1.9) * 26, y: W.mix(400, 560, clamp(u)) - Math.max(0, u - 1) * 1700 + Math.sin(k.t * 2.7) * 14 };
    flugzeug(k, p, s, { roll: 3 * Math.sin(k.t * 1.6) });
    // Friseur im Cockpit: Kopf und Hand mit Kamm, von der Scheibe beschnitten
    k.draw(c => { c.beginPath(); const R3 = 3 * Math.sin(k.t * 1.6) * D; c.translate(p.x, p.y); c.rotate(R3); c.scale(s, s); rr(-151, -146, 302, 160, 57)(c); c.setTransform(c.getTransform()); c.clip(); c.rotate(-R3); c.scale(1 / s, 1 / s); c.translate(-p.x, -p.y); const alt = k.ctx; A(k, 'friseur', undefined, { welt: undefined, at: [p.x, p.y + 373 * s, 300 * s], dreh: 0, leben: .6, arms: [[0, { L: [.12, -.42, 'pinz', 0, 'front'], R: [.2, .3, 'grip', 0, 'front'] }], [1.0, { L: [.42, -.42, 'pinz', 6, 'front'], R: [.2, .3, 'grip', 0, 'front'] }]], hold: { L: 'e15_kamm' }, emo: [[0, 'deadpan'], [1.0, 'smug']], look: [0, .1], schatten: 0 }); });
    H.regen(k, 4, { nur: draussen, tiefe: 'vorn' });
  });
  // 13  Ein Zentimeter: Wasser zittert knapp unter dem roten Strich · herz
  S(9, KL, I('flussfenster'), k => { k.weg([.45, 1, 'lin']); k.hand(1.6); k.cam([[0, 1010, 470, 1.05], [k.d, 1060, 420, 1.2]]); raum(k, .36); k.mood('keine'); k.sfx('herz', .2, .6); k.sfx('welle', .5, .4, { dumpf: .6 }); W.fern(k, IN.eins); W.scheibe(k, IN.eins, { welle: .007 }); H.regen(k, 4, { nur: draussen }); klecks(k, 1, -5); });
  // 14  Alle haengen am Rad: sieben Gesichter durch die Speichen, es ruehrt sich nicht (0 Grad) · atem, stoff · neu: einer nach dem anderen gibt auf
  S([9, 'Alle'], KL, I('gesichter'), k => {
    const n = k.w('nicht') - .1; k.weg([.15, .85, 'lin']); k.hand(3.2); raum(k, .34); k.sfx('herz', 0, .6); k.sfx('stoff', .2, .6); k.sfx('atem', .7, .5); k.sfx('rad_quietscht', .9, .25, { dauer: .5 }); nassB(k); const R = { ...SR, schief: -16, gier: 9 }, r = W.radort(R), z = i => 5 * Math.sin(k.t * 9 + i) * clamp(k.t * 2) * (1 - clamp((k.t - n) * 2)), E = [[0, 'strain'], [n, 'deadpan']], G = (i, o) => ({ blick: 90, arms: 'ruetteln', emo: E, tilt: z(i), squash: [[0, 0], [.5, .05], [n, .05], [n + .3, 0]], ...o });
    A(k, 'brandt', [1.72, 1.95], G(1, { greif: { L: [.62, 2.6, 1.0] } })); A(k, 'richter', [-1.75, 1.95], G(2, { greif: { R: [-.6, 2.6, 1.0] } })); A(k, 'quast', [.02, 2.15], G(3, {})); A(k, 'mama', [-1.2, 2.45], G(4, { greif: { L: r.punkt(160), R: r.punkt(196) } })); A(k, 'becker', [1.22, 2.5], G(5, { greif: { L: r.punkt(6), R: r.punkt(30) }, sp: { ranzen: 1, brille: 'stirn' } }));
    opa(k, [-.62, 2.86], G(6, { greif: { L: r.punkt(262), R: r.punkt(214) } })); du(k, [.64, 2.98], G(7, { greif: { L: r.punkt(-34), R: r.punkt(284) } })); W.rad(k, R); W.achse(k);
  });
  // 15  Der Bolzen: Kamera faehrt in das Loch hinein, Rohrwand gleitet vorbei, ganz hinten Rost · herz dumpf, Tropfen hallen
  S([9, 'Der'], KL, I('loch'), k => {
    const f = k.w('festgerostet'), h = k.w('hinten'), l = k.w('Loch'); k.weg([[0, 0], [f, .34, 'io'], [h + .1, .5, 'lin'], [l, .97, 'io'], [k.d, 1, 'lin']]); k.hand(k.t > h ? .6 : 2); raum(k, .3); k.sfx('herz', 0, .7); k.sfx('tropfen', h + .5, .4); k.sfx('tropfen', l - .3, .5);
    const u = clamp((k.t - h) / .8); if (u > 0) k.draw(c => { const g = c.createRadialGradient(960, 540, 160, 960, 540, 900); g.addColorStop(0, `rgba(255,214,150,${.16 * u})`); g.addColorStop(1, `rgba(6,4,14,${.45 * u})`); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
  });
  // 16  "Da kommt keiner ran." Gesichter: Becker, Brandt, Opa · jeder misst mit dem Finger, zu dick · Blick wandert zu DU
  S(10, KL, I('kreis'), k => { const b = k.w('ran'); k.weg([.25, .42, 'lin']); k.hand(2); raum(k, .24); k.sfx('herz', 0, .5); aussen(k); W.stumpf(k); W.rad(k, SR); nassB(k); A(k, 'becker', [.62, 2.75], { zu: [-.35, 2.2], arms: 'down', emo: 'think', look: [[0, 0, .6], [b, -.5, 0]], sp: { ranzen: 1, brille: 'stirn' } }); A(k, 'brandt', [-.55, 2.6], { zu: [.4, 1.2], arms: [[0, { L: [.2, .15, 'pointup', 0, 'front'], R: [.12, .9, 'relax'] }], [b - .1, 'down']], emo: [[0, 'confused'], [b, 'deadpan']], look: [[0, -.4, .5], [b, .3, 0]] }); });
  // 17  Mama, Opa: einer nach dem anderen sieht DU an
  S([10, 'Da', 2], KL, I('kreis'), k => { k.weg([.62, .74, 'lin']); k.hand(1.8); raum(k, .22); k.sfx('herz', 0, .5); aussen(k); W.stumpf(k); W.rad(k, SR); nassB(k); A(k, 'mama', [.55, 2.85], { zu: [[0, [1.0, 1.4]], [.55, [1.0, 1.4]], [1.0, [-.9, 1.3]]], arms: 'crossed', emo: 'think', look: [[0, .3, .2], [.5, .3, .2], [.65, -.5, .1]] }); opa(k, [-.42, 2.7], { zu: [[0, [.6, 1.0]], [.9, [.6, 1.0]], [1.35, [-1.2, 1.5]]], arms: 'down', emo: 'neutral', look: [[0, .2, .3], [.9, .2, .3], [1.0, -.5, .1]] }); });
  // 18  "sehr langen Bohrer." DU faehrt mit der Zunge ueber den Zahn hinten links, die Augen werden gross · 0,7 s
  S([10, 'kleinen'], KL, I('kreis'), k => {
    const b = k.w('Bohrer'); k.weg([.48, .56, 'lin']); k.hand(1.4); raum(k, .2); k.sfx('herz_schnell', 0, .55); aussen(k); W.stumpf(k); W.rad(k, SR); nassB(k); const f = du(k, [-.05, 2.1], { zu: [-.1, .6], kopf: 0, arms: 'down', emo: [[0, 'deadpan'], [b, 'think'], [b + .45, 'surprised']], look: [[0, .5, -.4], [b, -.3, -.5], [b + .5, 0, 0]], laute: [[0, 'zu']], noblink: k.t > b - .1, sp: { rutsch: 0 } });
    const u = k.kf([[.45, 0], [.8, 1, 'io'], [b + .3, 1], [b + .5, 0]]); if (u > .02 && f.head) k.draw(c => { const s = (f.ppm || 500) / 400, x = f.head[0] + (62 + 10 * Math.sin(k.t * 5)) * s, y = f.head[1] + (74 + 7 * Math.cos(k.t * 5)) * s, r = 30 * s * u, g = c.createRadialGradient(x - r * .3, y - r * .4, 0, x, y, r); g.addColorStop(0, 'rgba(255,214,176,.95)'); g.addColorStop(.7, 'rgba(240,184,138,.75)'); g.addColorStop(1, 'rgba(206,138,98,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(120,64,60,.7)'; c.lineWidth = 4 * s; c.beginPath(); c.arc(x, y, r * .85, .5, 2.4); c.stroke(); });
  });
  // 19  Hinter euch geht die Tuer auf: Gegenlicht, Regen, nur ein Umriss mit Muetze, der Kittel weht · tuer_knarrt, tuer_auf
  const gegen = (k, a) => k.draw(c => { const p = k.p3(-.6, -.3, 1.15), r = p.ppm * 1.9, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, `rgba(226,238,255,${.75 * a})`); g.addColorStop(.35, `rgba(190,212,250,${.38 * a})`); g.addColorStop(1, 'rgba(160,190,240,0)'); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); });
  S(11, KL, I('tuer'), k => {
    const t0 = k.w('geht') - .1, auf = k.kf([[t0, 0], [t0 + 1.1, .95, 'io']]), a = clamp(auf * 1.4); k.weg([.0, .7, 'lin']); k.hand(1.6); raum(k, .22 + .25 * 1); k.sfx('tuer_knarrt', t0, .7); k.sfx('herz_schnell', 0, .5); const t = tuer(k, { auf }); H.regen(k, 4, { nur: draussen });
    gegen(k, a * .8); t.figur('fahrer', { welt: [-.6, -.62], blick: 88, ruhig: true, arms: { L: [.3, .12, 'kraft', 0, 'front'], R: [.2, .85, 'relax'] }, hold: { L: 'e15_bohrer' }, emo: 'deadpan', ton: '#20263a', licht: [.02, .02, '#e6f0ff', .9], schatten: 0 }); t.davor(); nassB(k);
  });
  // 20  HOEHEPUNKT: der Busfahrer bildfuellend von unten, Kittel ueber der Uniform, hebt den Bohrer wie einen Revolver, er surrt kurz an. "Naechster Halt: hinten links." 0,8 s stehen lassen · bohrer
  S(12, KL, I('held'), k => {
    const e = k.le(12); k.weg([0, .7, 'lin']); k.cam([[0, 960, 540, 1], [k.d, 930, 500, 1.18]]); k.hand(1.4); raum(k, .16); k.sfx('bohrer', .1, .5, { dauer: .35 }); k.sfx('bohrer', e + .12, .8, { dauer: .45 }); const an = (k.t > .1 && k.t < .45) || (k.t > e + .12 && k.t < e + .57) ? 1 : 0, t = tuer(k, { auf: .95 }); H.regen(k, 4, { nur: draussen }); gegen(k, .5);
    A(k, 'fahrer', [-.6, .16], { blick: 80, kopf: 4, arms: [[0, { L: [.34, .15, 'kraft', 0, 'front'], R: [.2, .85, 'relax'] }], [.1, { L: [.42, -.3, 'kraft', 0, 'front'], R: [.2, .85, 'relax'] }]], hold: { L: { p: 'e15_bohrer', an, s: 1.5 } }, emo: [[0, 'deadpan'], [e, 'smug']], look: [0, .05], noblink: k.t > e - .1, licht: [.025, .02, '#e6f0ff', .7] }); t.davor();
  });
};
