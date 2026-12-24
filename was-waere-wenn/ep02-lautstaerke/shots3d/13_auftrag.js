// Kapitel 13 auftrag: Der traurige Sprengmeister, Pelin hat was auf Lager, und das Broetchen.
// Kulisse e2c_ziegelei a (Schornstein steht als 3D-Teil), Fahrten a1 bis a7. Standorte je Einstellung leicht versetzt. Achse: Sprengmeister links (schaut nach rechts), Pelin und Held rechts (schauen nach links), Fahrten a4, a5, a6. Einzige Gegenrichtung ist 'Samstag' (a7).
module.exports = (S, L) => {
  const { P, shape, line, rr, ell, poly, tube, col, INK, Look, rnd } = L, { fig, laut } = require('./_ep2.js')(L);
  // ---------- Requisiten ----------
  // Zuendkasten mit Hebel, Ursprung unten Mitte; das Kabel haengt an nichts
  P.reg('e2c_auftrag_kasten', (c, o) => {
    const K = [[60, -30], [120, -6], [180, -22], [236, -4], [300, -10], [330, -34]]; line(c, K, 15); line(c, K, 6, '#ffcf3a'); line(c, [[330, -34], [346, -52]], 9); line(c, [[330, -34], [350, -30]], 9);
    line(c, [[0, -150], [0, -226]], 22); line(c, [[0, -150], [0, -226]], 11, '#aeb8cb'); line(c, [[-52, -228], [52, -228]], 30); line(c, [[-52, -228], [52, -228]], 17, '#3b3f55');
    shape(c, rr(-70, -150, 140, 150, 12), '#d8433a', { shW: 24 }); shape(c, rr(-48, -122, 96, 62, 8), '#ffd84f', { lw: 6, sh: false }); shape(c, poly([[-17, -72], [17, -72], [0, -108]]), '#2c3352', { lw: 0, sh: false }); shape(c, rr(-78, -158, 156, 20, 7), '#a8302c', { lw: 7, sh: false });
  });
  // Auftragsblock auf Klemmbrett
  P.reg('e2c_auftrag_block', c => { shape(c, rr(-56, -78, 112, 150, 10), '#b9793f', { lw: 8, shW: 14 }); shape(c, rr(-44, -58, 88, 118, 4), '#fff9ea', { lw: 5, sh: false }); shape(c, rr(-24, -90, 48, 26, 7), '#aeb8cb', { lw: 6, sh: false }); for (let i = 0; i < 4; i++) line(c, [[-32, -34 + i * 22], [i % 2 ? 14 : 30, -34 + i * 22]], 6, '#8a97b8'); });
  // Radiofront formatfuellend, Ursprung = Mitte des Knopfs
  const knopf = (k, z, x, y, s, o = {}) => k.screen(c => {
    c.fillStyle = '#f6e3bb'; c.fillRect(-20, -20, 1960, 1120); c.save(); c.translate(x, y); c.scale(s, s);
    for (let i = 0; i < 9; i++) for (const d of [-1, 1]) { const X = d < 0 ? -1160 : 390; line(c, [[X, -250 + i * 62], [X + 770, -250 + i * 62]], 20, '#d9b980'); line(c, [[X, -254 + i * 62], [X + 770, -254 + i * 62]], 8, '#a97c48'); }
    c.translate(o.ruck || 0, 0); P.draw(c, 'e2_knopf', { zahl: z, klemm: o.klemm }); c.restore();
    const g = c.createRadialGradient(960, 520, 420, 960, 540, 1180); g.addColorStop(0, 'rgba(60,20,40,0)'); g.addColorStop(1, `rgba(60,20,40,${o.dunkel || .4})`); c.fillStyle = g; c.fillRect(-20, -20, 1960, 1120);
  });
  // ---------- Figuren ----------
  const HAENGT = { L: [.1, .97, 'relax'], R: [.1, .97, 'relax'] }, SP = [-35, 92.4], PE = [-32.7, 92.6], DU = [-31.4, 91.2], PN = [-33.75, 91.55], DN = [-32.6, 90.25];
  const spreng = (k, p, blick, o = {}) => fig(k, 'sprengmeister', p[0], p[1], blick, { emo: 'sad', arms: HAENGT, sp: { hunch: 9 }, look: [0, .4], tilt: 4, ...o });
  const pelin = (k, p, blick, o = {}) => fig(k, 'pelin', p[0], p[1], blick, { emo: 'deadpan', arms: { L: [-.1, .5, 'grip', 0, 'front'], R: [.2, .9, 'relax'] }, hold: { L: { p: 'e2c_auftrag_block', s: .62 } }, ...o });
  // Kauen: ruhig, 2,6 Bisse je Sekunde; bis = ab da Stille
  const kau = (k, bis = 99, von = 0) => k.t < von || k.t > bis ? 0 : .32 * Math.max(0, Math.sin((k.t - von) * 16));
  // Volle Backe auf der sichtbaren Seite, wandert beim Kauen (nur Nahaufnahmen im Halbprofil nach links)
  const backe = (k, bis = 99) => c => { const m = k.t < bis ? Math.sin(k.t * 16) : .4, x = -8 + m * 3, y = 66 + m * 6, q = 35 + m * 3; c.beginPath(); c.arc(x, y, q, -.75, 1.75); c.lineWidth = 7 * Look.strich; c.strokeStyle = col(INK); c.lineCap = 'round'; c.stroke(); c.beginPath(); c.arc(x - 3, y - 4, q * .62, 0, 7); c.fillStyle = col('rgba(255,140,110,.28)'); c.fill(); };
  const du = (k, p, blick, o = {}) => { const { bis, ring, ...r } = o, a = fig(k, 'du13', p[0], p[1], blick, { emo: 'deadpan', arms: { L: [.12, .95, 'relax'], R: [-.1, .1, 'grip', 0, 'front', 0, .62] }, hold: { R: { p: 'e2_brot', s: .72, y: -26 } }, talk: kau(k, bis), ...(ring ? { overHead: backe(k, bis) } : {}), ...r }); if (ring) laut(k, a, 60, { zeiten: ring, r: 1.12, dy: .1, m: .55, weit: 70 }); return a; };
  const kasten = k => k.prop('e2c_auftrag_kasten', { welt: [-34.75, 91.55], s: .72 });
  const mampf = (k, z, v = .5) => z.forEach(t => k.sfx('munch', t, v));

  // 1 Riesiger Schornstein, winziger Mann
  S(1, 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a1' }, k => { k.mood('traurig'); k.weg([0, .7, 'lin']); spreng(k, [-21.4, 60.5], -60, { strich: 1.2 }); k.prop('e2c_auftrag_kasten', { welt: [-20.5, 60.3], s: 1 }); k.sfx('wind', .1, .3); });
  S([1, 'dem'], 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a2' }, k => { k.weg([0, .75, 'lin']); spreng(k, [-32.6, 87.6], 118, { emo: 'sad', look: [0, -.5] }); k.prop('e2c_auftrag_kasten', { welt: [-31.7, 87.4], s: .9 }); });
  S([1, 'trauriger'], 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a5' }, k => { k.weg([0, .5, 'lin']); spreng(k, SP, -22, { look: [[0, 0, .2], [.7, 0, 1]], pitch: [[0, 0], [.4, 0], [1, .5]], rot: 0 }); });
  // 2
  S(2, 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a2' }, k => { k.weg([0, .4, 'lin']); spreng(k, [-32.65, 86.4], -20, { look: [[0, 0, 0], [.3, 0, -1]], pitch: [[0, 0], [.2, 0], [.6, -.5]], arms: [[0, HAENGT], [.3, 'pointupF'], [1.55, HAENGT]] }); pelin(k, [-31.46, 86.8], 175, { look: [[0, 0, 0], [.45, 0, -1]], pitch: [[0, 0], [.4, 0], [.85, -1.1]] }); du(k, [-30.4, 86.9], 175, { look: [[0, 0, 0], [.6, 0, -1]], pitch: [[0, 0], [.55, 0], [1, -1.1]] }); mampf(k, [.4, 1.2], .3); });
  S([2, 'Samstag'], 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a7' }, k => { k.weg([0, .8, 'lin']); { const a = k.w('er'), b = k.w('umfallen'); spreng(k, SP, -10, { arms: [[0, HAENGT], [a - .5, { L: [.1, .97, 'relax'], R: [.35, -.75, 'palm'] }], [b + .1, { L: [.1, .97, 'relax'], R: [1, .15, 'palm'] }]] }); } pelin(k, PE, 185, { emo: 'neutral' }); du(k, DU, 160, {}); mampf(k, [.5, 1.3, 2], .3); });
  S([2, 'Aber'], 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a5' }, k => { k.weg([.5, 1, 'lin']); spreng(k, SP, -22, { arms: [[0, HAENGT], [.2, 'shrug']], look: [0, 0] }); });
  S([2, 'erst'], 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a4' }, k => { k.weg([0, .4, 'lin']); spreng(k, SP, -14, {}); kasten(k); pelin(k, PE, 200, {}); du(k, [-34.5, 89.65], 142, { ring: [.1, .5, .9] }); mampf(k, [.1, .5, .9], .5); });
  // 3 Pelin
  S(3, 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a6' }, k => { k.weg([.2, .8, 'lin']); k.mood('schleich'); pelin(k, [-31.45, 91.25], 192, { emo: [[0, 'neutral'], [.8, 'smug']], look: [0, -.2] }); });
  // 4 Sie zeigt auf dich
  S(4, 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a4' }, k => { k.weg([0, .5, 'lin']); spreng(k, SP, -20, { emo: 'curious', look: [[0, 0, 0], [.6, .3, .2]] }); pelin(k, PN, 215, { emo: 'smug', look: [-.4, 0], arms: [[0, { L: [-.1, .5, 'grip', 0, 'front'], R: [.2, .9, 'relax'] }], [.15, { L: [-.1, .5, 'grip', 0, 'front'], R: [1, -.34, 'point'] }]] }); kasten(k); du(k, DN, 168, {}); mampf(k, [.5, .9], .4); });
  S([4, 'Du'], 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a6' }, k => { k.weg([.5, 1, 'lin']); du(k, DU, 188, { ring: [.05, .45, .85, 1.25], look: [[0, 0, 0], [1, -.7, 0]] }); mampf(k, [.05, .45, .85, 1.25], .7); });
  // 5
  S(5, 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a5' }, k => { k.weg(.6); spreng(k, SP, -26, { emo: 'worried', look: [.2, .3] }); });
  // 6 Nur beim Kauen
  S(6, 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a4' }, k => { k.weg(.7); k.mood('pause'); const w = k.w('Kauen'); spreng(k, SP, -14, { emo: 'worried', noblink: true, look: [[0, 0, 0], [w, 0, .9]] }); pelin(k, PN, 215, { look: [[0, -.4, 0], [w - .2, 1, .7]], noblink: true, kopf: [[0, 0], [w - .25, 0], [w + .1, 50]] }); kasten(k); du(k, DN, 168, {}); mampf(k, [.1, .5], .5); });
  S([6, 'Kauen'], 'e2c_ziegelei_a', { off: .35, fahrt: 'e2c_ziegelei_a6' }, k => { k.weg(.8); du(k, DU, 188, { noblink: true, bis: .28, ring: [.05], look: [[0, 0, 0], [.2, -.2, 1]], pitch: [[0, 0], [.2, 0], [.45, .6]] }); mampf(k, [.05], .6); });
  // 7 Der Knopf
  S(7, 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a1' }, k => { k.weg(0); k.mood('spannung'); knopf(k, k.kf([[0, 60], [.1, 60], [1.0, 200, 'io']]), 840, 590, 2.05, { dunkel: .5 }); for (let i = 0; i < 7; i++) k.sfx('click', .15 + i * .12, .5); });
  S([7, 'Mehr'], 'e2c_ziegelei_a', { fahrt: 'e2c_ziegelei_a1' }, k => { k.weg(0); const z = 1.45 + .08 * Math.min(1, k.t / k.d); knopf(k, 200, 960, 545, z, { klemm: true, dunkel: .5, ruck: k.t < .3 ? Math.sin(k.t * 60) * 5 * (1 - k.t / .3) : 0 }); k.sfx('drum', 0, .7); });
};
