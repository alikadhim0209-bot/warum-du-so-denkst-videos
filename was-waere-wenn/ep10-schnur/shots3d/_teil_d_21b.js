// Kapitel 21 schlitz, Haelfte b: Zeilen 13 bis 23. DU haengt weiter an der Klinke, die Gruene geht durch den Schlitz. Rueckblick 15 bis 17 in der Garderobe.
// DU liegt waagerecht: im Gesicht ist look [0, -1] = zur Tuer (Bild rechts), [0, 1] = weg von ihr, [1, 0] = nach unten.
module.exports = (H, D, T, S) => {
  const { Z } = H, { clamp, poly, shape, line, rr, ell, smooth, shade } = T, cast = require('../cast.js'), WARM = '#ffe9c9';
  const RUHT = { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [-.02, .74, 'relax', 0, 'front', undefined, .5] };
  // ---------- Tuer ----------
  // leise sprechen: Mund geht nur ein Stueck auf
  const leise = (k, n, f = .55) => { const l = k.E.active, t = k.shot.t0 + k.t; return l && l.sp === cast[n].voice ? (l.env[Math.floor((t - l.t0) * k.E.tl.fps_env)] || 0) * f : 0; };
  // Mama: beide Aermel hoch (wie in 22). o.nach(k, m) malt etwas ueber die Schnur
  const paar = (k, o = {}) => {
    k.prop('e10_hocker', { welt: D.HOCKER });
    const { hoch = 0, ...q } = o.du || {}, { sp, extra, ...qm } = o.mama || {};
    const d = H.klinke(k, { noblink: true, look: [0, -.7], neigung: hoch, schatten: .3, schnuere: { pferd: { schatten: 0 }, leine: { schatten: 0 }, jule: { schatten: 0 } }, talk: leise(k, 'du12s'), ...q });
    const m = H.sitz(k, 'mama10s', H.PL.TU.MAMA, { noblink: true, arms: RUHT, look: [-.4, 0], talk: leise(k, 'mama10s', .6), ...qm, sp: { short: 1, ...sp }, extra: { aermel: 0, ...extra } });
    H.faden(k, d, m, { schatten: 0 });
    if (o.nach) { H.duSchnuere(k, d, k._du.find(e => e.fig === d).o); o.nach(k, m); } return { d, m }; }; // Schnuere sonst am Ende des Shots von selbst

  Z('13', 'TU.s_schlitz', k => { paar(k, { du: { hoch: 5, emo: [[0, 'worried'], ['13.mir', 'neutral']], look: [[.1, -.3, -1], ['13.du', 0, -.8]] }, mama: { emo: 'neutral', look: [['13.mir', -.4, 0], ['13.doch', -.2, 1], ['13.nach', -.2, 1], ['13.nach+.35', -.4, 0]], pitch: [['13.mir', 0], ['13.doch', .4], ['13.nach', .4], ['13.nach+.35', 0]].map(([a, v]) => [k.at(a), v]) } }); }, { weg: [.08, 0, 'lin'], cam: [924, 519, 1.04] });
  Z('14', 'TU.s_rechts', k => { const hoch = { L: [.06, .62, 'open', 0, 'front', undefined, .55], R: [.06, .62, 'open', 0, 'front', undefined, .55] }; // kleines Schulterzucken
    paar(k, { mama: { emo: [[0, 'neutral'], ['14.dich', 'smile']], arms: [[0, RUHT], ['14.schleichst', hoch], ['14.auch', RUHT]], dy: [['14.schleichst', 0], ['14.schleichst+.25', -9], ['14.auch', -9], ['14.auch+.3', 0]] } }); }, { weg: [.2, .6, 'lin'] });
  Z('14.nicht', 'TU.s_schlitz', k => { paar(k, { du: { emo: 'neutral', look: [[.7, 0, -.7], [1, .6, -.1]] }, mama: { emo: 'neutral', look: [[.4, -.4, 0], [.7, -.3, .6]] } }); }, { weg: [0, .25, 'lin'] });

  // ---------- Rueckblick: ihr erster Tag ----------
  const farbe = (k, f = 'rgba(255,233,201,.18)') => k.screen(c => { c.fillStyle = f; c.fillRect(0, 0, 1920, 1080); }); // warm und blass
  const G = (at, fn, o = {}) => Z(at, 'GA.t_erst', k => { fn(k); farbe(k, 'rgba(255,233,201,.1)'); }, { tint: WARM, ...o });
  const KRAGEN = { L: [-.3, .1, 'grip', .03, 'front', undefined, .36], R: [-.3, .02, 'grip', .03, 'front', undefined, .36] };  // beide Haende am eigenen Kragen
  const jung = (k, w, b, o = {}) => H.mama(k, w, b, { n: 'mamaj', talk: false, noblink: true, emo: 'worried', ...o });
  // vier Jahre alt, gelbe Ringelaermel wie im Knopfbild. Noch kein Faden am Gelenk
  const vier = (k, w, b, o = {}) => H.du(k, w, b, { n: 'du4', schnuere: false, talk: false, noblink: true, ...o, sp: { top: '#ffd23e', top2: '#f2a52e', pattern: 'stripes' } });
  // drei Leute warten und gucken hoeflich weg
  const WARTE = [['m3', [1.29, .02], -60, { look: [.6, -.7], pitch: -.3 }], ['m8', [2.06, -.27], -95, { look: [.3, .9], pitch: .35 }], ['m14', [2.77, -.53], -40, { look: [.8, -.2] }]];
  const warte = (k, ab = 0) => WARTE.slice(ab).reverse().map(([n, w, b, q]) => H.A(k, n, w, b, { noblink: true, talk: false, ...q }));
  // dunkle Klappe vorn in der Theke, aus der DU mit vier kommt
  const klappe = k => k.draw(c => { const p = (x, z) => { const q = k.p3(x, TY, z); return [q.x, q.y]; }; shape(c, poly([p(.32, .05), p(.32, .76), p(1.02, .76), p(1.02, .05)]), '#4a2b1c', { lw: 7, sh: false }); });
  const TY = .2;

  // Ihr Mantel haengt auf einem Buegel an einem Kleiderstaender vor der Theke, in allen Bildern an derselben Stelle. heb 0..1 = samt Buegel vom Haken gehoben
  const MX = -.9, STOFF = '#5a7fa8', HOLZD = '#7a4526', MESSING = '#e0ab3f';
  const mantel = (k, heb = 0) => { const V = TY - .06, o = k.p3(MX, V, .96), z = o.z - .22, st = [1.32, 1.1, .85, .6, .35, .1].map(h => { const p = k.p3(MX, V, h); return { x: p.x, y: p.y, r: .36 * o.ppm, z }; }); H.schicht(k, st, c => { const a = k.p3(MX + .1, V, .96), b = k.p3(MX, V, .86), h = heb * 16, U = 10; c.transform((a.x - o.x) / U, (a.y - o.y) / U, (b.x - o.x) / U, (b.y - o.y) / U, o.x, o.y); // Zentimeter, Ursprung in Hoehe der Thekenplatte
    const lw = 7 / (o.ppm / 100), stab = (p, w, f) => { line(c, p, w + lw * 1.9); line(c, p, w, f); };
    // Staender: Fuss, Stange, Knauf, zwei Haken zur Seite, einer nach vorn
    for (const d of [-1, 1]) stab([[0, 84], [d * 17, 95]], 3, HOLZD); stab([[0, 92], [0, -36]], 3.6, HOLZD); shape(c, ell(0, -39, 3.8), HOLZD, { lw, sh: false });
    for (const d of [-1, 1]) { stab([[0, -25], [d * 7, -24], [d * 11, -27], [d * 12, -32]], 1.7, MESSING); shape(c, ell(d * 12, -33, 1.9), MESSING, { lw: lw * .7, sh: false }); }
    shape(c, ell(0, -23, 2.7), MESSING, { lw: lw * .8, sh: false });
    // Buegel und Mantel
    c.translate(0, -h); c.rotate(-.09 * heb);
    c.beginPath(); c.moveTo(0, -9); c.lineTo(0, -16); c.bezierCurveTo(5, -18, 5, -26, 0, -26); c.bezierCurveTo(-3.6, -26, -4, -23, -3.6, -21); c.lineCap = 'round'; for (const [w, f] of [[1.5 + lw * 1.6, T.INK], [1.5, '#c9ced8']]) { c.lineWidth = w; c.strokeStyle = T.col(f); c.stroke(); }
    stab([[-17, -2], [0, -10], [17, -2]], 2.4, '#d9a45a');
    for (const d of [-1, 1]) { shape(c, smooth([[d * 13, -5], [d * 21, 0], [d * 26, 18], [d * 26, 41], [d * 17, 42], [d * 15, 20]]), shade(STOFF, d < 0 ? .1 : -.1), { lw, shW: 4 }); shape(c, rr(d * 21.5 - 6, 38, 12, 6, 1.5), shade(STOFF, -.3), { lw: lw * .8, sh: false }); }
    shape(c, smooth([[-5, -8], [-17, -3], [-20, 4], [-19, 24], [-21, 43], [-8, 45], [4, 43], [21, 44], [19, 24], [20, 4], [17, -3], [5, -8], [0, -4]]), STOFF, { lw, shW: 9 });
    line(c, [[1, 8], [2, 43]], lw * .7, shade(STOFF, -.35)); for (let i = 0; i < 3; i++) shape(c, ell(-3, 14 + i * 9, 1.8), '#fff0c8', { lw: lw * .6, sh: false });
    for (const d of [-1, 1]) shape(c, poly([[0, 9], [d * 4.5, -9], [d * 11, -4], [d * 9, 3]]), shade(STOFF, -.34), { lw: lw * .8, sh: false }); }); };
  // Zwei Kinderbeine von vier Jahren: eins im Schuh, eins nur in der Socke (Farben von du4)
  const beine = k => H.voll(k, 'e21b_beine', { tt: k.t });
  T.P.reg('e21b_beine', (c, o, t) => { const HO = cast.du4.pants, SCH = cast.du4.shoes, hebt = 1.5 * Math.max(0, Math.sin((t - .35) * 9)) * (t > .35 && t < 1.75 ? 1 : 0);
    c.fillStyle = T.col('#c98a52'); c.fillRect(-1000, -600, 2000, 1200); c.fillStyle = T.col('#b97842'); c.fillRect(-1000, -600, 2000, 500); for (const x of [-620, 60, 700]) line(c, [[x, -600], [x, -130]], 7, 'rgba(80,40,20,.3)'); c.fillStyle = T.col('#8a5430'); c.fillRect(-1000, -130, 2000, 46); for (let i = 0; i < 4; i++) line(c, [[-1000, 60 + i * 145], [1000, 40 + i * 145]], 7, 'rgba(90,45,15,.26)'); // Theke, Sockel, Dielen
    c.fillStyle = 'rgba(80,40,40,.28)'; for (const [x, w] of [[-330, 300], [270, 290]]) { c.beginPath(); c.ellipse(x, 338, w, 38, 0, 0, 7); c.fill(); }
    const bein = (x, y) => { shape(c, poly([[x - 118, -640], [x + 118, -640], [x + 112, y], [x - 112, y]]), HO, { lw: 13, shW: 60 }); shape(c, rr(x - 126, y - 44, 252, 62, 18), shade(HO, .14), { lw: 12, shW: 16 }); };
    // links: Schuh
    shape(c, rr(-330, 20, 156, 120, 20), '#ffffff', { lw: 12, sh: false });
    shape(c, smooth([[-160, 110], [-150, 230], [-150, 300], [-560, 300], [-590, 236], [-540, 180], [-430, 150], [-350, 96]]), SCH, { lw: 13, shW: 46 }); shape(c, rr(-606, 282, 470, 56, 27), '#ffffff', { lw: 13, shW: 14 });
    for (let i = 0; i < 3; i++) { line(c, [[-392 + i * 44, 178 - i * 28], [-350 + i * 44, 214 - i * 26]], 30); line(c, [[-392 + i * 44, 178 - i * 28], [-350 + i * 44, 214 - i * 26]], 17, '#ffffff'); }
    bein(-250, 40);
    // rechts: nur Socke, die Zehen wackeln
    const so = smooth([[420, 20], [430, 170], [448, 290], [400, 330], [120, 330], [40, 318 - hebt * 34], [14, 268 - hebt * 52], [60, 226 - hebt * 40], [170, 206 - hebt * 8], [262, 150], [270, 20]]); shape(c, so, '#ffffff', { lw: 13, shW: 40 });
    c.save(); c.beginPath(); so(c); c.clip(); for (const [y, f] of [[84, '#e8453c'], [130, '#e8453c'], [176, '#e8453c']]) line(c, [[220, y], [470, y + 6]], 24, f); c.restore(); c.beginPath(); so(c); c.lineWidth = 13; c.lineJoin = 'round'; c.strokeStyle = T.col(T.INK); c.stroke();
    for (let i = 0; i < 3; i++) line(c, [[58 + i * 34, 238 - hebt * (40 - i * 9)], [66 + i * 34, 264 - hebt * (40 - i * 9)]], 7, 'rgba(60,40,90,.45)');
    bein(345, 40); });
  const GREIF = { L: [.05, .92, 'relax'], R: [-.1, .36, 'grip', 0, 'front', undefined, .93] }, GREIFH = { L: GREIF.L, R: [-.1, .1, 'grip', 0, 'front', undefined, .93] };

  G('15', k => { mantel(k); jung(k, [-.45, -.2], -85, { arms: KRAGEN, look: [[.3, .1, .8], [.8, .7, -.1]], emo: 'worried' }); }, { mood: 'neugierig', weg: [0, .4, 'lin'] });
  H.bild('15.Meine', k => { H.knopf(k, { ort: 'garderobe', wer: 'mamaj', finger: 'mama', sitz: 'schief', zu: 0, zittern: 1.3, daneben: [['15.haben', .1], ['15.gezittert', .8], ['15.hab', .15], ['15.Knopf', 1]] }); farbe(k); k.sfx('shiver', .1, .2); }); // sitz schief: zwei Knopfloecher wie in 16
  G('15.Knopf', k => { mantel(k); warte(k); jung(k, [-.75, -.35], -85, { arms: KRAGEN, look: [[.2, .1, .8], ['15.nicht', .9, 0]] }); }, { weg: [0, .3, 'lin'] });
  G('15.ich#2', k => { const g = k.at('15.schon'), a = k.at('15.absagen'), heb = [[0, 0], [a, 0], [a + .4, 1]]; warte(k); mantel(k, T.kf(heb, k.t)); jung(k, [-.75, -.35], [[.1, -85], [.65, -188]], { emo: 'worried', look: [[.1, .3, .4], [.4, -.6, .8]], arms: [[0, KRAGEN], [g - .1, GREIF], [a, GREIFH]] }); }, { weg: [.4, .8, 'lin'], cam: [800, 520, 1.2] });
  G('16', k => { const w = k.at('16.kommst'); klappe(k); warte(k); mantel(k, T.kf([[w, 1], [w + .35, 0]], k.t)); jung(k, [-.66, -.12], [[w - .1, -188], [w + .4, -88]], { tiefe: -.35, crouch: .16, emo: [[0, 'worried'], ['16.kommst', 'surprised']], look: [.4, .9], arms: [[0, GREIFH], [w, 'down']] }); vier(k, [[.1, .66, .08], [.8, .2, -.5]], 180, { legs: 'crouch', emo: 'neutral', tiefe: -.4 }); k.sfx('pop', .12, .2); }, { weg: [0, .12, 'lin'] });
  H.bild('16.Vier', k => { beine(k); farbe(k); }, { cam: [[0, 960, 540, 1.01], [2.5, 960, 550, 1.06]] });
  H.bild('16.Machst', k => { H.knopf(k, { ort: 'garderobe', wer: 'mamaj', finger: 'klein', sitz: 'schief', zu: [['16.Knopf', 0], ['16.falsche', .5], ['16.Loch', 1]], fern: [[0, .5], ['16.den', 0]] }); farbe(k); k.sfx('plopp', k.at('16.Loch'), .35); });
  G('16.Den#2', k => { k.schaerfe(2.6, 5); mantel(k); warte(k); jung(k, [-.75, -.35], -98, { kopf: 30, extra: { knopf: 'schief' }, legs: 'kneel', emo: 'touched', look: [.5, .2] }); vier(k, [.35, -.62], 150, { emo: 'determined', look: [-.6, -.3] });
  }, { weg: [.4, .9, 'lin'] });
  H.bild('16$', k => { const z = H.zupp(k, '17.Zupp'); H.handgelenk(k, { wer: 'klein', seite: 'rechts', ort: 'garderobe', nah: 1.2, schnuere: k.t < z.t0 ? [] : [{ farbe: 'gruen', ende: 'knoten', t0: z.t0, dick: [['17.Zupp+.28', 2], ['17.Zupp+.52', 0]] }] }); });

  // ---------- wieder an der Tuer ----------
  Z('18', 'TU.s_links', k => { paar(k, { du: { hoch: 8, emo: 'deadpan', look: [[.2, 0, -.2], ['18.einem', 0, -.8]] } }); }, { mood: 'pause', weg: [.1, .4, 'lin'] });
  Z('19', 'TU.s_rechts', k => { paar(k, { mama: { emo: 'neutral', look: [-.5, 0] } }); }, { weg: .8, cam: [880, 500, 1.14] });
  Z('20', 'TU.s_tot', k => { paar(k, { du: { emo: [[0, 'neutral'], ['20.wolltest', 'annoyed']] }, mama: { emo: [[0, 'neutral'], ['20.mir', 'smile']] } }); }, { weg: [.5, .9, 'lin'], cam: [900, 520, 1.18] });
  Z('21', 'TU.s_rechts', k => { paar(k, { mama: { emo: 'smile' } }); }, { weg: [.2, .4, 'lin'] });
  Z('22', 'TU.s_rechts', k => { // streicht die Gruene glatt: die Hand liegt auf der Schnur und gleitet zweimal an ihr entlang
    const st = (u, v) => ({ L: [-.12, u, 'grip', 0, 'front', undefined, v], R: RUHT.R }), nah = st(.32, .55), fern = st(.07, .87);
    paar(k, { mama: { emo: [[0, 'neutral'], ['22.Versprechen', 'smile']], look: [[.1, -.4, 0], [.5, -.3, .8], ['22.dass', -.3, .8], ['22.Versprechen', -.5, 0]], arms: [[0, RUHT], ['22.hättest', nah], ['22.gewusst', nah], ['22.dass', fern], ['22.Versprechen', nah], ['22.ist', fern]] },
      nach: (k, m) => {
        if (k.t < k.at('22.hättest') + .2) return; const g = m.gel.L, z = m.s; k.draw(c => { c.translate(g.hx + Math.cos(g.ang) * 16 * z, g.hy + Math.sin(g.ang) * 16 * z); c.scale(z, z); const L = T.Look.strich; T.Look.strich = clamp(4.5 / (8 * z), .3, 1); T.hand(c, 'grip', 0, 0, g.ang, -1, H.mass('mama10s').B.aw / 54, cast.mama10s.skin); T.Look.strich = L; }); } }); }, { weg: [.4, .8, 'lin'] });
  Z('23', 'TU.s_rechts', k => { paar(k, { mama: { emo: [[0, 'deadpan'], ['23.vergisst', 'smug']] } }); }, { weg: [.7, 1, 'lin'], cam: [880, 500, 1.14] });
  Z('23$', 'TU.s_schlitz', k => { paar(k, { du: { emo: [[0, 'neutral'], [.35, 'smile']] }, mama: { emo: [[0, 'smug'], [.2, 'smile']], look: [[.3, -.4, 0], [.6, -.3, .6]] } }); }, { weg: [0, .25, 'lin'] });
};
