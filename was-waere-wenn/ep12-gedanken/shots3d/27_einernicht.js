// 27 einernicht: dieselbe Szene wie 03, jetzt von Papas Seite. Bevor er den Schirm runterzieht, sieht man kurz seine Augen.
// Danach naechster Tag: DU rennt lachend vorbei, Papa haelt sein Wort und laeuft gegen die Laterne.
module.exports = (S, X) => { const B = require('./_b_garten')(X), { H, fa } = B, { gl } = H, { shape, line, ell, smooth } = X, G = 'garten_a', K0 = [-9, -9, -9, -9, -9];
  const KN = [.42, -.14], T = [-.04, -.2, .5], AB = 'down';   // Papa kniet hier, T = Treffpunkt der Haende
  const knie = (k, o) => H.papa(k, { welt: KN, blick: -158, legs: 'kneel', crouch: .3, tief: 1.12, pitch: .5, look: [-.3, 1], emo: 'calm', arms: { L: [.1, .75, 'relax', 0, 'mid'], R: [.12, .6, 'relax', 0, 'front'] }, ...o });
  const leute = (k, o = {}) => B.nachbarn(k, { je: i => ({ emo: ['smile', 'curious', 'happy'][i % 3] }), ...o });
  // Z1: derselbe Schrei, von der anderen Seite
  S(1, G, fa('re'), k => { k.weg([0, .9, 'lin']); k.hand(4); k.schaerfe(4, 3); const g = k.w('gucken'); k.shake(g, .3, 7); k.sfx('leuchten', 0, .25); B.falter(k, -2.2, 1.6, 1.2, '#ffd23e');
    const A = [-9, 1.05, 1.15, 1.3, 1.45, 1.55]; B.nachbarn(k, { auf: i => A[i] === undefined ? 99 : A[i] });
    const d = B.du(k, { dreh: [[0, 20], [g, 4]], emo: 'scared', laute: B.schrei(k.w('Nicht'), g), look: [0, .05], aufDemKopf: 1, lean: [[0, -4], [g, 5]], traenen: [[0, .1], [k.d, .4]] }); B.kuchen(k, d); B.leben(k); });
  // Z2: am Zaun entlang, ein Gesicht nach dem anderen, alle nach oben
  S([2, 'Alle'], G, { ...fa('koepfe'), off: -.12 }, k => { k.weg([0, .93, 'lin']); k.hand(3); k.sfx('dorf_erschrickt', .1, .35); k.sfx('holz', .3, .3); k.sfx('holz', 1.1, .25); const A = [-9, .05, .5, -9, .75, .3, .15, 1.0, -9, 1.3, -9, 1.5, 1.65, 1.8, 1.9, 2]; B.nachbarn(k, { auf: i => A[i] }); B.leben(k); });
  // Z3 · 3a: Einer nicht. Papa guckt DU an, nur kurz, und man sieht seine Augen
  S(3, G, fa('papa'), k => { k.weg([0, .42, 'lin']); k.hand(3); k.schaerfe(3, 5); leute(k); B.falter(k, 3.3, 1.6, 1.8, '#ffffff'); const n = k.w('nicht');
    B.papa(k, { look: [[0, -.2, -.35], [n - .1, -.25, -.3], [n + .3, -.35, .3]], pitch: [[0, -.15], [n, -.1], [n + .4, .22]], emo: [[0, 'surprised'], [n, 'worried'], [n + .55, 'touched']], tilt: [[n, 0], [n + .6, 4]], noblink: 1 }); B.leben(k); });
  // 3b: Hand an den Schirm, runter damit. Gleiche Bewegung wie in 03
  S([3, 'Einer', 2], G, fa('papa'), k => { k.weg([.42, 1, 'lin']); k.hand(3); k.schaerfe(2.7, 5); leute(k); const n = k.w('nimmt') - .15, z = k.w('zieht'), r = k.w('runter') - .15; k.sfx('stoff', n + .2, .35); k.sfx('stoff', z, .5);
    B.papa(k, { t0: n, zeit: { da: .55, zieh: z - n, unten: r + .15 - n, los: r + .4 - n, ab: r + .95 - n }, emo: [[0, 'touched'], [r, 'calm']], tilt: [[0, 4], [r, 0]] }); B.leben(k); });
  // 3c: sein Blick unter dem Schirm: DU wird abgeschnitten, bis nur noch die Schuhe da sind
  S([3, 'bis'], G, fa('schuhe'), k => { k.weg([0, 1, 'sanft']); k.hand(3); const s = k.w('Schuhe'), t = k.t, u = k.kf([[0, 0], [.35, .25], [s - .25, .86], [s + .2, 1]]);
    B.du(k, { dreh: -6, emo: 'cry', traenen: 1, arms: [[0, AB], [1.05, 'behind']], aufDemKopf: [[0, 1], [.45, 1], [1.1, 0]], legs: 'stand', lean: 2 * Math.sin(t * 2.1) });
    k.sfx('stoff', .1, .3); k.sfx('schnueffeln', .7, .5); k.sfx('schritte_gras', s + .35, .45, { dist: 2 });
    k.draw(c => { const y = -170 + 730 * u + 4 * Math.sin(t * 1.4), f = (dy, col) => { c.beginPath(); c.moveTo(-60, -300); c.lineTo(-60, y - 150 + dy); c.bezierCurveTo(420, y + 60 + dy, 1500, y + 60 + dy, 1980, y - 150 + dy); c.lineTo(1980, -300); c.closePath(); c.fillStyle = col; c.fill(); }; c.filter = 'blur(7px)'; f(16, 'rgba(20,30,40,.35)'); f(0, '#1f4a2c'); f(-26, '#2f6b3d'); c.filter = 'blur(3px)'; c.lineWidth = 5; c.strokeStyle = 'rgba(190,230,170,.4)'; c.setLineDash([26, 16]); c.beginPath(); c.moveTo(-60, y - 205); c.bezierCurveTo(420, y + 5, 1500, y + 5, 1980, y - 205); c.stroke(); }); });
  // Z4: er kniet. Ich gucke erst, wenn du sagst, ich darf
  S(4, G, { ...fa('knie'), off: -.45 }, k => { k.weg([0, .85, 'sanft']); k.hand(3); k.schaerfe(3.6, 4); leute(k); B.falter(k, -1.6, 1.2, 1.4, '#ffffff'); k.sfx('stoff', .15, .45); k.sfx('schuh_gras', .3, .4); k.sfx('schnueffeln', 1.7, .4); const w = k.w('du');
    knie(k, { legs: [[0, 'crouch'], [.15, 'kneel']], lean: [[0, 10], [.6, 3], [w, 6]], tilt: [[w - .1, 0], [w + .4, -5]], arms: [[0, { L: [.1, .62, 'relax', 0, 'mid'], R: [.12, .6, 'relax', 0, 'front'] }], [w - .2, { L: [.1, .75, 'relax', 0, 'mid'], R: [-.2, .42, 'open', 0, 'front'] }], [w + 1.1, { L: [.1, .75, 'relax', 0, 'mid'], R: [.12, .6, 'relax', 0, 'front'] }]] });
    const d = B.du(k, { dreh: [[0, 20], [.7, 48]], kopf: [[0, 0], [.8, 6]], emo: [[0, 'cry'], [.9, 'sad'], [w + .4, 'curious']], look: [[0, 0, .3], [.7, .7, 0]], traenen: [[0, .9], [1.6, .45], [k.d, .3]], arms: AB, lean: 1.5 * Math.max(0, Math.sin(k.t * 6)) * (1 - gl(k.t, .8, 2)) });
    B.kuchen(k, d, { aus: K0, breit: [[0, 1.15], [k.d, .5]], hell: .12 }); B.leben(k); });
  // Z5: Abgemacht? Die Hand kommt, sehr ernst
  S(5, G, { ...fa('abg'), off: -.1 }, k => { k.weg([0, 1, 'lin']); k.hand(3); k.schaerfe(2.6, 4); leute(k); k.sfx('stoff', .3, .3);
    const d = B.treffe(k, (kk, g) => B.du(kk, { dreh: 24, emo: [[0, 'curious'], [.45, 'worried']], look: [[0, .5, -.05]], traenen: [[0, .3], [k.d, .2]], arms: { L: [.1, .5, 'open', 0, 'front'], R: [.1, .9, 'relax', 0, 'mid'] }, sp: B.lang(.35), greif: g }), 'L', [-.1, -.22, .5], gl(k.t, .08, .6));
    B.kuchen(k, d, { aus: K0, breit: [[0, .47], [k.d, .42]], hell: .12 }); knie(k, { weich: 2.5 }); });
  // Z6: Abgemacht. Handschlag genau auf dem Wort
  S(6, G, { ...fa('hand'), off: -.18 }, k => { k.weg([0, 1, 'lin']); k.hand(3); k.schaerfe(2.7, 4); leute(k); const a = k.w('Abgemacht'), z = .035 * Math.sin((k.t - a - .1) * 13) * gl(k.t, a + .1, a + .2) * (1 - gl(k.t, a + .85, a + 1.05)), W = [T[0], T[1], T[2] + z]; k.sfx('klatsch', a, .3); k.sfx('stoff', a + .15, .3);
    B.treffe(k, (kk, g) => knie(kk, { lean: 5, arms: { L: [-.3, .35, 'grip', 0, 'front'], R: [.12, .6, 'relax', 0, 'front'] }, greif: g }), 'L', [W[0] + .012, W[1], W[2]], .3 + .7 * gl(k.t, 0, a));
    const d = B.treffe(k, (kk, g) => B.du(kk, { dreh: 44, emo: [[0, 'worried'], [a + .25, 'touched'], [a + .85, 'happy']], look: [.7, 0], traenen: [[0, .2], [a + .6, .12]], arms: { L: [.1, .5, 'open', 0, 'front'], R: [.1, .9, 'relax', 0, 'mid'] }, sp: B.lang(.35), greif: g, crouch: Math.abs(z) * 2 }), 'L', [W[0] - .012, W[1], W[2]]);
    B.kuchen(k, d, { aus: K0, breit: [[0, .4], [k.d, .3]], hell: .12 }); B.leben(k); });
  // Z7: naechster Tag. DU rennt lachend vorbei, ueber dem Kopf ein roter Ballon. Papa kommt hinterher, Blick auf die Schuhe
  const ballon = c => { shape(c, smooth([[0, -95], [66, -70], [78, -5], [40, 58], [0, 80], [-40, 58], [-78, -5], [-66, -70]]), '#e8463c', { lw: 9, shW: 24 }); shape(c, ell(-26, -40, 13, 22), 'rgba(255,255,255,.6)', { lw: 0, sh: false }); line(c, [[0, 80], [8, 104], [-4, 128]], 5, '#ffffff'); };
  const P7 = -7.9, V7 = 1.0;
  S(7, 'strasse_a', { fahrt: 'strasse_b27_lauf', off: -.2 }, k => { k.weg([0, 1, 'lin']); k.hand(4); k.schaerfe(6, 3); k.sfx('schritte_stein', 0, .5, { dist: 6 }); k.sfx('kinder_lachen', .2, .5); k.sfx('r_strasse', 0, .12, { dauer: k.d });
    H.papa(k, { welt: [[0, [P7, 3.45, .14]], [k.d, [P7 + V7 * k.d, 3.45, .14], 'lin']], blick: 0, legs: 'walk', arms: 'walk', tief: 1.1, pitch: .55, look: [.3, 1], emo: 'calm', sp: { top: '#cfe0f5' } });
    const d = k.actor('du4', { ruhig: true, welt: [[0, [-8.35, 3.12, .14]], [k.d, [-8.35 + 2.6 * k.d, 3.12, .14], 'lin']], blick: -12, legs: 'run', arms: 'run', emo: 'laugh', look: [.4, 0], sp: { top: '#ff8a3c', cord: '#fff3d6', top2: '#ffe08a' } });
    H.denk(k, d, { breit: .42, hoehe: 1.25, hoch: .14, hell: .2, mal: (c, b) => { c.scale(b / 175, b / 175); c.translate(0, -10); ballon(c); } }); });
  // Z8: Er nicht. Bong
  S(8, 'strasse_a', { fahrt: 'strasse_b27_lampe', off: -.3 }, k => { const n = k.w('nicht'), b = n + .62, x1 = -4.8, x0 = x1 - 1.0 * b, t = k.t, an = gl(t, b + .75, b + 1.1); k.weg([[0, 0], [b, .75, 'lin'], [k.d, 1]]); k.hand(2.5); k.schaerfe(4.2, 3); k.shake(b, .28, 8);
    k.sfx('schritte_stein', 0, .45, { dist: 1.2 }); k.sfx('laterne_bong', b, .8); k.sfx('stoff', b + .8, .35); k.sfx('r_strasse', 0, .12, { dauer: k.d });
    B.anKopf(k, (kk, g) => H.papa(kk, { welt: [[0, [x0, 3.35, .14]], [b, [x1, 3.35, .14], 'lin'], [b + .22, [x1 - .27, 3.35, .14], 'out']], blick: 0, legs: [[0, 'walk'], [b, 'stand']], arms: [[0, 'walk'], [b, { L: [.35, .5, 'open', 0, 'front'], R: [.35, .5, 'open', 0, 'front'] }], [b + .55, { L: [.02, -.35, 'pinz', 0, 'front'], R: [.12, .92, 'relax', 0, 'mid'] }]], pitch: [[0, .55], [b, .5], [b + .1, -.05], [b + .7, .5]], look: [.3, 1], tief: [[0, 1.12], [b, 1.12], [b + .07, .98], [b + .85, .98], [b + 1.15, 1.14]], lean: [[0, 3], [b, 4], [b + .1, -9, 'out'], [b + .6, 0]], emo: 'calm', sp: { top: '#cfe0f5' }, greif: g }), { L: [138, 34, an] });
    if (t > b && t < b + .9) k.fx('impact', { x: k.p3(-4.55, 3.3, 1.5).x, y: k.p3(-4.55, 3.3, 1.5).y, t0: b, s: .55 }); });
};
