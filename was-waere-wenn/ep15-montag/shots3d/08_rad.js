// 08 rad: Das Rad geht ab. Donnerstag, 5 cm bis Rot. Am Ende stehen 2 cm Wasser im Zimmer.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A } = H, W = require('./_teil_e')(T), { rnd, clamp, P, shape, line, ell, rr } = T, IN = W.IN;
  const I = (n, o) => ({ fahrt: 'e15_klappe_d_' + n, ...o }), KL = 'e15_klappe_d', draussen = p => p[0] < -2.12 || p[0] > 2.12 || p[1] < -.12;
  const aussen = (k, o = {}) => { W.fern(k, IN.fuenf); W.scheibe(k, IN.fuenf, { welle: .016, schwall: .02, ...o }); H.regen(k, 4, { nur: draussen }); };
  const raum = (k, v = .3) => { k.sfx('raum', 0, v, { was: 'r_regen', dumpf: .6 }); k.sfx('raum', 0, v * .7, { was: 'r_flut', dumpf: .75 }); };
  const strahl = (k, t0, v = .5) => k.sfx('wasserstrahl', Math.max(0, t0), v, { dauer: Math.max(.3, k.d - Math.max(0, t0)) });
  const du = (k, w, o) => H.du(k, 8, w, o), opa = (k, w, o = {}) => A(k, 'opa', w, { ...o, sp: { snass: 1, ...(o.sp || {}) } });
  const lehnt = k => W.rad(k, { mitte: [.95, 3.78, .56], schief: 12, dreh: 40 });                       // das abgerissene Rad lehnt an der Rueckwand
  const TEL = [-1.38, 2.75], hoerer = (o = {}) => ({ p: 'e15_hoerer', griff: 'kraft', bei: [0, 18], an: [-2, 0], lage: 'steht', s: 1.25, ...o }), ohr = { L: [TEL[0] - .235, TEL[1] - .1, 1.0] };

  // 1  Beide am Rad, Gesichter durch die Speichen, erster Druck · vier Haende am Kranz · Opa ruhig, DU verbissen · neu: Rad gibt nach · rad_quietscht
  S(1, KL, I('gesichter'), k => {
    const q = k.w('Links'); k.weg([.2, .6, 'lin']); k.hand(2.5); raum(k); k.mood('m_spannung'); k.sfx('stoff', .3, .4); k.sfx('atem', 1.1, .45); const R = { dreh: k.kf([[q, 14], [q + .9, 20, 'io']]) }, w = R.dreh - 14, r = W.radort(R);
    opa(k, [-.42, 3.0], { blick: 86, arms: 'ruetteln', greif: { L: r.punkt(258 + w), R: r.punkt(206 + w) }, look: [.4, .2], emo: [[0, 'neutral'], [q, 'determined']] });
    du(k, [.42, 3.0], { blick: 94, arms: 'ruetteln', greif: { L: r.punkt(-34 + w), R: r.punkt(282 + w) }, look: [-.3, -.2], tilt: [[q, 0], [q + .5, 6]], emo: [[0, 'determined'], [q, 'strain']] }); W.rad(k, R); W.achse(k);
  });
  // 2  Es quietscht, es ruckt: Koerper rutschen nach · Rad 20 -> 34 Grad in Stoessen · neu: Ruck
  S([1, 'Es'], KL, I('kreis'), k => {
    const a = k.w('quietscht'), b = k.w('ruckt'); k.weg([.47, .56, 'lin']); k.hand(3.5); raum(k); aussen(k); W.stumpf(k); k.sfx('rad_quietscht', a - .05, .8); k.sfx('hammer', b, .5, { dauer: .3 }); k.shake(b, .3, 9);
    const dreh = k.kf([[0, 20], [a, 21], [b, 27, 'io'], [b + .1, 36, 'out'], [k.d, 38, 'lin']]), w = dreh - 20, r = W.rad(k, { dreh });
    du(k, [-.62, 3.0], { zu: [.9, 2.75], kopf: 0, arms: 'ruetteln', greif: { L: r.punkt(218 + w * .4), R: r.punkt(240 + w * .4) }, legs: 'wide', emo: 'strain', lean: [[0, -8], [b, -14], [b + .12, 6], [b + .5, -6]] });
    opa(k, [.78, 3.0], { zu: [-.9, 2.75], kopf: 0, arms: 'ruetteln', greif: { L: r.punkt(-62 + w * .4), R: r.punkt(-40 + w * .4) }, legs: 'wide', emo: 'strain', lean: [[0, -6], [b, -10], [b + .12, 5], [b + .5, -5]] });
  });
  // 3  "Und dann": ab. Beide stolpern zurueck, das Rad in vier Haenden, Achsstumpf blank. 0,6 s starr · Koerper: Ruecklage, zwei Schritte, Stand · k.shake, donner leise + hammer
  S([1, 'dann'], KL, I('tot'), k => {
    const e = k.le(1); k.weg([.5, .9, 'lin']); k.hand(3); raum(k); k.mood('keine'); k.sfx('hammer', .06, .9, { dauer: .4 }); k.sfx('donner', .06, .35, { dauer: 1.2 }); k.sfx('landung', .5, .6); k.shake(.06, .4, 15); aussen(k); W.stumpf(k, { bruch: 1 });
    const u = k.kf([[.05, 0], [.6, 1, 'out']]), m = [0, W.mix(3.5, 2.35, u), W.mix(1.2, .98, u) + .1 * Math.sin(Math.PI * u)], X = { mitte: m, dreh: W.mix(38, 58, u), schief: 6 * Math.sin(k.t * 9) * Math.exp(-k.t * 2.4) }, r = W.radort(X), y = m[1] + .03;
    k.draw(c => { for (let i = 0; i < 16; i++) { const s = k.t - .06; if (s < 0 || s > 1) break; const p = k.p3((rnd(i) - .5) * 1.6 * s, 3.7 - rnd(i + 3) * 1.4 * s, Math.max(.01, 1.2 + (rnd(i + 5) * 2.4) * s - 4.9 * s * s)); c.fillStyle = i % 2 ? '#a85f35' : '#6b4a40'; c.globalAlpha = clamp(3 - s * 3); c.beginPath(); c.arc(p.x, p.y, p.ppm * .012 * (1 + rnd(i + 8)), 0, 7); c.fill(); } });
    const G = { arms: 'ruetteln', legs: [[0, 'wide'], [.12, 'walk'], [.62, 'wide'], [1.1, 'stand']], emo: [[0, 'strain'], [.12, 'shocked'], [e - .5, 'deadpan']] };
    du(k, [[0, -.72, 3.0], [.6, -.88, y, 'out']], { ...G, blick: [[0, 50], [.5, 4]], freq: 3, lean: [[0, 0], [.15, 12], [.7, -4], [1.1, 0]], greif: { L: r.punkt(168), R: r.punkt(204) }, look: [[e - .4, .3, .2], [e - .2, .3, .2]] });
    W.rad(k, X); opa(k, [[0, .75, 2.9], [.6, .95, y - .02, 'out']], { ...G, blick: [[0, 130], [.5, 176]], freq: 3, lean: [[0, 0], [.15, -12], [.7, 4], [1.1, 0]], greif: { L: r.punkt(-24), R: r.punkt(12) }, look: [-.3, .2] });
  });
  // 4  "Das ist jetzt nicht gut, oder?" Beide halten das Rad wie ein Tablett. DU sieht zu Opa hoch, Opa aufs Rad · neu: ein Tropfen Rost faellt
  const halten = (k, o = {}) => { aussen(k); W.stumpf(k, { bruch: 1 }); const X = { mitte: [0, 2.35, .72 + .006 * Math.sin(k.t * 2.4)], dreh: 58, schief: 78 }, pt = (g, y = 0) => { const a = g * Math.PI / 180, s = 78 * Math.PI / 180; return [Math.cos(a) * .55, 2.35 - Math.sin(a) * .55 * Math.sin(s), X.mitte[2] + Math.sin(a) * .55 * Math.cos(s)]; }; W.rad(k, X); return pt; };
  S(2, KL, I('kreis'), k => {
    k.weg([.44, .52, 'lin']); k.hand(1.8); raum(k, .26); const r = halten(k); k.sfx('tropfen', .9, .35);
    opa(k, [.78, 2.62], { blick: 205, arms: 'ruetteln', greif: { L: r(28), R: r(-10) }, emo: 'deadpan', look: [-.2, .8] }); du(k, [-.72, 2.6], { blick: -28, kopf: [[0, 0], [.35, 0], [.75, 22]], arms: 'ruetteln', greif: { L: r(190), R: r(214) }, emo: [[0, 'deadpan'], [1.2, 'worried']], look: [[0, .2, .7], [.45, .2, .7], [.65, .5, -.4]] });
  });
  // 5  "Nein." Opa allein, trocken. Danach nur ein Blinzeln
  S(3, KL, I('kreis', { lead: .08 }), k => { k.weg([.66, .7, 'lin']); k.hand(1.2); k.cam([1010, 500, 1.14]); raum(k, .24); const r = halten(k); opa(k, [.62, 2.6], { zu: [-.7, 2.0], kopf: 8, arms: 'ruetteln', greif: { L: r(28), R: r(-10) }, emo: 'deadpan', look: [[0, 0, .6], [.3, -.3, .3], [.75, -.3, .3], [.95, .1, .75]] }); });
  // 6  Fuenf Finger passen genau zwischen Wasser und Rot · Hand quer unter den Strich · neu: Wasser beruehrt den kleinen Finger · welle
  S(4, KL, I('pegel'), k => {
    k.weg([.35, .85, 'lin']); k.hand(2.2); raum(k, .36); k.sfx('welle', .7, .45, { dumpf: .6 }); aussen(k, { schwall: .03 });
    du(k, [1.62, 2.94], { blick: -50, kopf: 4, arms: [[0, 'down'], [.1, { L: [.3, .1, 'flach', 0, 'front'], R: [.12, .9, 'relax'] }]], greif: { L: { welt: [1.98, 2.36, 1.1], k: [[0, 0], [.45, 1]] } }, look: [.6, .3], emo: [[0, 'worried'], [1.0, 'scared']] });
  });
  // 7  Die Wand: erst ein duenner Strahl, DU haelt ihn mit der Handflaeche zu, sofort kommen zwei neue · Boden wird nass · wasserstrahl
  S([4, 'Unter'], KL, I('leckalle'), k => {
    const a = k.w('erst') - .35, d = k.w('drei') - .15, z = a + 1.15; k.weg([.05, .85, 'lin']); k.hand(2.6); raum(k, .34); strahl(k, a, .5); strahl(k, d, .75); k.shake(d, .2, 5); aussen(k); const zu = [[0, 0], [z, 0], [z + .05, 1, 'lin']];
    W.boden(k, .004 + .006 * clamp((k.t - a) / 3)); W.leck(k, 1, { t0: a, kraft: .35, zu: k.t > z + .05 ? 1 : 0 }); W.leck(k, 0, { t0: d, kraft: 1 }); W.leck(k, 2, { t0: d + .22, kraft: .9 });
    du(k, [[0, .75, 3.05], [a + .1, .75, 3.05], [a + .8, 1.6, 2.58]], { blick: [[0, -30], [a, -30], [d, -42], [d + .5, -70]], legs: [[0, 'stand'], [a + .1, 'walk'], [a + .8, 'crouch']], arms: [[0, 'down'], [a + .5, { L: [.4, .1, 'flach', 0, 'front'], R: [.2, .5, 'open', 0, 'front'] }]], greif: { L: { welt: [1.96, 2.14, .43], k: [[a + .55, 0], [z, 1]] } }, emo: [[0, 'neutral'], [a, 'surprised'], [z, 'proud'], [d + .12, 'shocked']], look: [[0, .6, 0], [z, .5, .3], [d + .15, .8, .2]] });
  });
  // 8  Telefon: DU reisst den Hoerer ans Ohr, waehlt, wartet · hinten laufen die Strahlen · telefon
  S(5, KL, I('telefon'), k => {
    k.weg([0, .35, 'lin']); k.hand(2.4); raum(k, .3); strahl(k, 0, .4); k.sfx('waehlscheibe', .35, .4, { dauer: .8 }); aussen(k); W.stumpf(k, { bruch: 1 }); lehnt(k); W.boden(k, .012); [0, 1, 2].forEach(i => W.leck(k, i, { kraft: .9 }));
    du(k, [[0, -1.0, 2.35], [.3, ...TEL]], { blick: [[0, 150], [.35, 150], [.9, 40]], legs: [[0, 'run'], [.32, 'stand']], arms: [[0, 'down'], [.25, 'phoneL']], greif: { L: { welt: [TEL[0] - .02, TEL[1] - .24, 1.0], k: [[.3, 0], [.75, 1]] } }, hold: { L: hoerer({ kabel: [-150, 40] }) }, emo: [[0, 'scared'], [.9, 'worried']], look: [[0, 0, 0], [.9, .4, -.2]] });
  });
  // 9  Leere Wache: Das Telefon klingelt, huepft auf der Ablage, darueber leuchtet rot die Vier. Keiner da · telefon_alt
  S([5, 'Feuerwehr'], 'e15_wache_do', { fahrt: 'e15_wache_d_telefon' }, k => {
    k.weg([.1, .8, 'lin']); k.hand(1.6); k.sfx('telefon_alt', 0, .9, { dauer: 1.5 }); k.sfx('raum', 0, .2, { was: 'r_regen', dumpf: .7 }); const p = k.p3(1.42, 8.86, 1.0), an = Math.sin(k.t * 40) * clamp(Math.sin(k.t * 4.2 + .6) * 4);
    k.draw(c => { c.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const r = p.ppm * (.2 + .07 * i) + an * 3, a0 = s > 0 ? -.55 : Math.PI - .55; c.globalAlpha = (.9 - i * .22) * clamp(Math.sin(k.t * 4.2 + .6) * 4); for (const [w, f] of [[13, '#211b30'], [6, '#fff3cf']]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.arc(p.x, p.y, r, a0, a0 + 1.1); c.stroke(); } } });
    k.draw(c => { const q = k.p3(3.55, 9.05, 1.88), r = q.ppm * .7, g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); g.addColorStop(0, `rgba(255,60,40,${.4 + .2 * Math.sin(k.T * 3)})`); g.addColorStop(1, 'rgba(255,40,30,0)'); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.fill(); });
  });
  // 10  Quast draussen im Regen, leuchtet mit der Taschenlampe unter einen Blumentopf. Da ist die Vier nicht · Knie gebeugt, Topf hoch · neu: Strahl wandert zu uns
  P.reg('e15e_topf', c => { shape(c, k => { k.moveTo(-34, -52); k.lineTo(34, -52); k.lineTo(25, 0); k.lineTo(-25, 0); k.closePath(); }, '#c9683f', { lw: 7, shW: 12 }); shape(c, rr(-40, -64, 80, 18, 5), '#d97a4d', { lw: 7, sh: false }); for (const [x, y, f] of [[-20, -92, '#d8483c'], [2, -104, '#ffd23e'], [22, -90, '#d8483c']]) { line(c, [[x * .5, -62], [x, y]], 6, '#4f9a52'); shape(c, ell(x, y, 13, 12), f, { lw: 5, sh: false }); } });
  P.reg('e15e_lampe', c => { shape(c, rr(-34, -10, 46, 20, 5), '#3a3f52', { lw: 6, sh: false }); shape(c, rr(10, -16, 18, 32, 5), '#ffd23e', { lw: 6, sh: false }); });
  S([5, 'sucht'], 'e15_stadt_do', { fahrt: 'e15_stadt_d_kreis_do' }, k => {
    k.weg([.42, .58, 'lin']); k.hand(2); k.sfx('raum', 0, .5, { was: 'r_regen' }); H.regen(k, 4, { tiefe: 'hinten' }); const X = 43.75, b = k.kf([[0, 24], [.55, 30], [.95, -30, 'io'], [k.d, -36]]), l = [X + .55 * Math.cos(b * Math.PI / 180), 1.35, k.kf([[0, .85], [.6, .82], [1, 1.0]])];
    k.prop('e15e_topf', { welt: [X + .62, 1.7, k.kf([[0, .0], [.3, .42, 'io'], [.85, .42], [1.05, .3]])], s: 1.15 });
    A(k, 'quastf', [X, 1.6], { blick: [[0, -20], [.6, -20], [1.05, -80]], legs: 'crouch', arms: 'ruetteln', lean: [[0, 14], [.9, 12], [1.2, 2]], greif: { R: [X + .56, 1.6, k.kf([[0, .3], [.3, .7], [.85, .7], [1.05, .58]])], L: l }, emo: [[0, 'curious'], [.8, 'confused']], look: [[0, .5, .9], [.7, .5, .9], [1, 0, 0]] });
    k.draw(c => { const p = k.p3(...l), w = (k.kf([[0, 62], [.6, 58], [1.05, 100]])) * Math.PI / 180, L = p.ppm * 1.5, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, L); g.addColorStop(0, 'rgba(255,244,196,.85)'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.beginPath(); c.moveTo(p.x, p.y); c.arc(p.x, p.y, L, w - .24, w + .24); c.closePath(); c.fill(); }); k.prop('e15e_lampe', { welt: [l[0], l[1] - .1, l[2]], schatten: 0, rot: k.kf([[0, 62], [.6, 58], [1.05, 100]]), s: 1 }); H.regen(k, 4, { tiefe: 'vorn' });
  });
  // 11  "Also dich." DU mit Hoerer, Kopf langsam zur Kamera, zieht den Helm tiefer. 0,6 s
  S(6, KL, I('telefon', { lead: .1 }), k => {
    const e = k.le(6); k.weg([.8, 1, 'lin']); k.hand(1.3); k.cam([620, 500, 1.2]); raum(k, .22); aussen(k); W.stumpf(k, { bruch: 1 }); lehnt(k); W.boden(k, .013); [0, 1, 2].forEach(i => W.leck(k, i, { kraft: .9 }));
    du(k, TEL, { zu: [-.2, 1.4], kopf: [[0, 20], [.35, 20], [1.0, -8]], arms: 'phoneL', greif: ohr, hold: { L: hoerer({ kabel: [-150, 40] }) }, emo: 'deadpan', look: [[0, .5, 0], [.3, .5, 0], [.45, -.3, 0], [1.1, 0, 0]], sp: { rutsch: k.kf([[e, 0], [e + .35, .45, 'io']]) } });
  });
  // 12  Waehlscheibe bildfuellend: Finger dreht, sie schnurrt zurueck · waehlscheibe
  S(7, KL, I('telefon', { off: -.1 }), k => {
    k.weg([.9, 1, 'lin']); k.hand(1.6); raum(k, .2); k.sfx('waehlscheibe', .05, .9); const d = k.kf([[.05, 0], [.5, 165, 'io'], [k.d, 40, 'lin']]), a = (-60 + Math.min(165, d)) * Math.PI / 180; k.draw(c => { c.fillStyle = 'rgba(26,20,36,.55)'; c.fillRect(0, 0, 1920, 1080); });
    k.draw(c => { c.translate(960, 560); c.scale(4.7, 4.7); P.draw(c, 'e15_wahl', { dreh: d }, k.t); if (k.t < .55) { const x = Math.cos(a) * 63, y = Math.sin(a) * 63; c.translate(x, y); c.rotate(.5); shape(c, k2 => { k2.moveTo(-11, 4); k2.quadraticCurveTo(-13, -12, 0, -13); k2.quadraticCurveTo(13, -12, 12, 4); k2.lineTo(15, 78); k2.lineTo(-15, 78); k2.closePath(); }, '#efb98a', { lw: 4, shW: 8 }); shape(c, k2 => { k2.moveTo(-6, -2); k2.quadraticCurveTo(0, -13, 7, -2); k2.quadraticCurveTo(0, 4, -6, -2); }, '#fbdcc0', { lw: 2.5, sh: false }); shape(c, T.smooth([[-20, 66], [22, 62], [58, 74], [66, 112], [48, 146], [-6, 150], [-28, 118]]), '#efb98a', { lw: 4, shW: 9 }); for (const [x0, y0] of [[26, 70], [42, 78], [54, 92]]) line(c, [[x0, y0], [x0 - 14, y0 + 30]], 3, 'rgba(120,64,40,.7)'); shape(c, T.smooth([[-26, 96], [-10, 82], [14, 92], [12, 108], [-14, 116]]), '#efb98a', { lw: 4, sh: false }); shape(c, T.poly([[-4, 146], [56, 134], [130, 330], [40, 340]]), '#2f3a5e', { lw: 4, shW: 10 }); line(c, [[2, 160], [62, 148]], 10, '#e9f0b8'); } });
  });
  // 13  Die Stadt: ein Fenster nach dem anderen geht an, ueberall klingelt es
  S([7, 'alle'], 'e15_damm_d', { fahrt: 'e15_damm_d_lichter' }, k => {
    k.weg([.1, .8, 'lin']); k.hand(1.8); k.sfx('raum', 0, .35, { was: 'r_regen' }); k.sfx('telefon_alt', 0, .5, { dauer: .5 }); k.sfx('telefon_alt', .4, .35, { dauer: .8, dist: 6 }); k.shake(0, .1, 2);
    const F = Object.entries(k.q3.F ? k.q3.F.anker || {} : {}).filter(([n]) => /^f\d+_/.test(n)).map(([n, p], i) => ({ p, wand: n.split('_')[1], q: k.p3(...p), t: rnd(i * 3 + 1) * .85 })).filter(f => f.q.z > .5 && f.q.x > -60 && f.q.x < 1980 && f.q.y > -60 && f.q.y < 1140 && W.sicht(k, f.q, .95));
    // Jede Scheibe liegt genau im gerechneten Fenster (1,0 x 1,35 m, Giebel .8 x .9), Sprossen darueber; warmes Licht wie bei den schon hellen Fenstern
    for (const f of F) { const u = clamp((k.t - f.t) / .06); if (u <= .01) continue; const gross = Math.abs(f.p[2] - 1.18) < .02, w = gross ? .47 : .37, h = gross ? .64 : .42, T_ = { s: [1, 0], n: [-1, 0], o: [0, 1], w: [0, -1] }[f.wand], e = (a, b) => { const q = k.p3(f.p[0] + T_[0] * a * w, f.p[1] + T_[1] * a * w, f.p[2] + b * h); return [q.x, q.y]; }, frei = (a, b) => W.sicht(k, k.p3(f.p[0] + T_[0] * a * w, f.p[1] + T_[1] * a * w, f.p[2] + b * h), .987);
      const oben = [-1, -.75, -.5, -.25, 0, .25, .5, .75, 1].map(a => { let b = 1; while (b > -.2 && !frei(a * .96, b)) b -= .02; return e(a, b); });   // die Dachtraufe verdeckt manche Scheibe oben
      const m = f.q.ppm, hell = 1 + .35 * Math.exp(-Math.max(0, k.t - f.t) * 9); k.draw(c => { c.globalAlpha = u; const a = e(0, 1), b = e(0, -1), g = c.createLinearGradient(...a, ...b); g.addColorStop(0, '#ffb45a'); g.addColorStop(.55, '#ffd587'); g.addColorStop(1, '#ffc06a'); c.fillStyle = g; c.beginPath(); for (const [x, y] of [...oben, e(1, -1), e(-1, -1)]) c.lineTo(x, y); c.closePath(); c.fill(); c.save(); c.clip(); line(c, [e(0, 1), e(0, -1)], Math.max(1, m * .055), '#8a6a4c'); line(c, [e(-1, .28), e(1, .28)], Math.max(1, m * .045), '#8a6a4c'); c.restore();
        c.globalCompositeOperation = 'screen'; c.globalAlpha = Math.min(1, u * .55 * hell); const r = m * 1.5, q = c.createRadialGradient(f.q.x, f.q.y, 0, f.q.x, f.q.y, r); q.addColorStop(0, 'rgba(255,190,100,.6)'); q.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = q; c.beginPath(); c.arc(f.q.x, f.q.y, r, 0, 7); c.fill(); }); }
    H.regen(k, 3);
  });
  // 14  DU sagt nichts, sieht uns an und wartet, Hoerer am Ohr; hinten stopft Opa den Strahl mit dem Stiefel, der naechste trifft ihn im Gesicht
  S(8, KL, I('telefon'), k => {
    k.weg([.2, .75, 'lin']); k.hand(1.8); raum(k, .26); strahl(k, 0, .4); k.mood('m_spannung'); aussen(k); W.stumpf(k, { bruch: 1 }); lehnt(k); const s = 1.0, g = 1.9; W.boden(k, .016); W.leck(k, 0, { kraft: .9 }); W.leck(k, 1, { kraft: .9 }); W.leck(k, 2, { kraft: 1, zu: k.t > s ? 1 : 0 });
    opa(k, [1.46, 2.98], { blick: 4, kopf: [[g + .5, 0], [g + .9, -50]], legs: [[0, 'stand'], [s - .4, 'high'], [g + .5, 'high'], [g + .9, 'stand']], arms: [[0, 'down'], [s - .3, 'balance'], [g + .1, 'face']], lean: [[s - .4, 0], [s, -10], [g, -10], [g + .15, -18], [g + .6, -8]], emo: [[0, 'determined'], [s, 'proud'], [g, 'shocked'], [g + .5, 'deadpan']] });
    if (k.t > g) W.leck(k, 0, { ort: [2, 2.86, 1.44], t0: g - .1, kraft: .5, boden: 1.2 }); if (k.t > g) k.draw(c => { for (let i = 0; i < 18; i++) { const u = ((k.t - g) * 2.6 + rnd(i)) % 1, p = k.p3(1.44 - .5 * u * (rnd(i + 2) - .2), 2.86, 1.36 + .5 * u * (rnd(i + 4) - .3) - 1.2 * u * u); c.globalAlpha = .85 * (1 - u) * clamp(1.6 - (k.t - g) * .8); c.fillStyle = '#d8f1f8'; c.beginPath(); c.arc(p.x, p.y, p.ppm * .012, 0, 7); c.fill(); } });
    du(k, TEL, { zu: [-.2, -.6], kopf: 0, arms: 'phoneL', greif: ohr, hold: { L: hoerer({ kabel: [-150, 40] }) }, emo: [[0, 'deadpan'], [1.6, 'neutral'], [2.3, 'worried']], look: [[0, 0, 0], [g + .1, 0, 0], [g + .3, .9, 0], [g + .8, 0, 0]] });
  });
  // 15  "Schreib den Beruf in die Kommentare." DU haelt uns den Hoerer hin
  S([8, 'Schreib'], KL, I('kreis'), k => {
    k.weg([.22, .32, 'lin']); k.hand(1.6); raum(k, .22); aussen(k); W.stumpf(k, { bruch: 1 }); W.boden(k, .018); const u = k.kf([[.1, 0], [.6, 1, 'io']]);
    du(k, [-.35, 2.35], { zu: [-1.35, .9], kopf: 0, arms: [[0, 'phoneL'], [.1, { L: [.12, -.2, 'kraft', 0, 'front', undefined, .85], R: [.12, .9, 'relax'] }]], greif: { L: { welt: [-.88, 2.12, .93], k: [[.1, 0], [.6, 1]] } }, hold: { L: hoerer({ s: 1.25 + .5 * u, kabel: [-190, 150] }) }, emo: [[0, 'neutral'], [.5, 'curious']], tilt: [[.4, 0], [.8, -5]], look: [0, 0] });
  });
  // 16  "Vielleicht braucht ihn gleich jemand." Unten auf der Strasse: Taschenlampen, viele, kommen naeher
  S([8, 'Vielleicht'], KL, I('stadtnah'), k => {
    k.weg([.3, 1, 'lin']); k.hand(1.8); raum(k, .3); H.regen(k, 4, { nur: draussen }); const L = [[-21, 3.4], [-19, .6], [-17, 2.6], [-14.6, .7], [-13.4, 3.2], [-11.6, 1.7]]; L.forEach(([x0, y], i) => { const v = 1.7 + .2 * rnd(i), x = x0 + v * k.t; A(k, H.C.LEUTE[i], [[0, x0, y, -2.25], [4, x0 + v * 4, y, -2.25, 'lin']], { blick: 0, legs: 'walk', arms: { L: [.3, .1, 'fist', 0, 'front'], R: [.12, .9, 'relax'] }, emo: 'determined' }); W.licht(k, [x + .3, y - .2, -1.35], clamp((k.t - i * .12) / .15), { b: .1, h: .1, r: 8, sicht: 0 }); });
  });
};
