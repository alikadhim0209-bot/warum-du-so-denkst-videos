// 22 ortsschild: Abendsonne tief von vorn rechts, Wind weht nach +x (weg vom Dorf). Nils geht auf y .6 nach +x davon und dreht sich nie um. 1 Welt-Meter ist echt, Fallzeiten sind echt (9,81).
module.exports = (S, T) => {
  const H = require('./_h')(T), Q = require('./_teil_d')(T, H), { A } = H, { P, rnd, clamp, shape, line, ell, rr, smooth } = T;
  const W = 'e11_schild_a', F = (n, o) => ({ fahrt: 'e11_schild_a_' + n, ...o });
  const ORT = { du: [-1.0, 1.55], mama: [-1.9, .75], becker: [-2.5, -.35], brandt: [-1.7, -1.35] }, SITZ = [0, 2.75, 2.34];
  const st = (v, a, b) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, ho = x => x < 15 ? 0 : st(x, 2, 30) * (.03 * (x - 15) + .00012 * (x - 15) ** 2); // Strasse steigt an
  const nils = (k, w, o = {}) => A(k, 'nilsw', w, o);
  // Luft: Muecken im Gegenlicht, Pollen, alles zieht mit demselben Wind
  const luft = (k, x = [-6, 6], n = 46) => { H.staub(k, x, [-2.5, 3.4], [.3, 2.6], n, { farbe: '#fff0b8', r: .007, wind: .5 }); const t = k.wt; k.draw(c => { for (let i = 0; i < 16; i++) { const q = k.p3(1.6 + Math.sin(t * 2.1 + i * 2.4) * .35 + Math.sin(i) * .3, 1.2 + Math.cos(t * 1.7 + i * 1.9) * .3, 2.3 + Math.sin(t * 2.9 + i * 1.3) * .28); if (q.z < .8) continue; c.globalAlpha = .75; c.beginPath(); c.arc(q.x, q.y, Math.max(1.2, q.ppm * .006), 0, 7); c.fillStyle = '#fff6cf'; c.fill(); } }); };
  const leute = { mama: (k, o) => A(k, 'mamam', ORT.mama, { blick: 15, arms: 'lap', emo: 'touched', ...o }), becker: (k, o) => A(k, 'becker', ORT.becker, { blick: 25, arms: { L: [.12, .9, 'relax'], R: [.3, .3, 'grip', 0, 'front'] }, hold: { R: 'd_croissant' }, emo: 'smile', ...o }), brandt: (k, o) => A(k, 'brandt', ORT.brandt, { blick: 35, arms: 'down', emo: 'neutral', ...o }), du: (k, o) => H.du(k, 22, ORT.du, { blick: 12, emo: 'neutral', arms: 'down', ...o }) };
  const alle = (k, o = {}) => { leute.becker(k, o.becker); leute.brandt(k, o.brandt); leute.mama(k, o.mama); if (o.du !== false) leute.du(k, o.du); };

  // 1  Totale: alle vier von hinten, vor ihnen Schild und lange Strasse. Nils geht mit Buendel zwischen ihnen hindurch auf das Schild zu · Schritte auf Pflaster, Abendvoegel · Technik: lange Schatten, Halme und Kluft im Wind
  S(1, W, F('tot', { lead: .24 }), k => {
    k.weg([0, .55, 'lin']); k.hand(3); k.mood('m_abschied'); k.sfx('raum', 0, .4, { was: 'r_garten' }); k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('schritte_stein', .2, .6, { dauer: 3.4 });
    nils(k, [[0, -3.5, 2.0], [3.6, -.42, 2.7, 'lin']], { blick: [[3.4, 12], [3.9, 0]], legs: [[0, 'walk'], [3.6, 'stand']], arms: [[0, 'walk'], [3.6, 'down']], emo: 'neutral' });
    alle(k, { du: { kopf: [[0, 30], [3.4, 6]] }, mama: { kopf: [[0, 40], [3.4, 16]] }, becker: { kopf: [[0, 40], [3.4, 10]] }, brandt: { kopf: [[0, 40], [3.4, 6]] } }); luft(k);
  });
  // 2  Klettern: Hand ueber Hand an Tafel und Balken, die Fuesse auf den zwei Trittstangen (.42 und .84), der Hut bleibt drauf · Metall, Stoff
  S([1, 'klettert'], W, F('d_klettern', { off: -.12 }), k => {
    k.weg([.0, 1, 'lin']); k.hand(4); for (const t of [.15, .6, 1.05]) k.sfx('stoff', t, .6); k.sfx('klopfen_schild', .3, .25, { dauer: .4 });
    nils(k, [[0, -.42, 2.75, .12], [.34, -.42, 2.75, .42], [.62, -.42, 2.75, .42], [.96, -.42, 2.75, .84], [1.2, -.42, 2.75, .84], [1.65, -.4, 2.75, 1.3]], { blick: 4, legs: [[0, 'klettern'], [.26, 'stand'], [.62, 'klettern'], [.9, 'stand'], [1.2, 'klettern']], arms: 'd_steig', greif: { L: { welt: [[0, -.05, 2.36, 1.85], [.4, -.05, 2.36, 1.85], [.62, -.05, 2.36, 2.3], [3, -.05, 2.36, 2.3]] }, R: { welt: [[0, -.05, 3.14, 1.85], [.75, -.05, 3.14, 1.85], [.97, -.05, 3.14, 2.3], [3, -.05, 3.14, 2.3]] } }, emo: 'determined', lean: [[0, 3], [.4, -3], [.9, 3], [1.4, 0]], look: [0, -.6], schatten: 0 });
  });
  // 3  Oben, von unten gegen den Himmel. Er sitzt, die Beine baumeln, atmet einmal aus, sieht herunter
  S([1, 'bleibt'], W, F('oben', { off: -.05 }), k => {
    k.weg([.0, .8, 'lin']); k.hand(3); k.sfx('stoff', .1, .5); nils(k, SITZ, { blick: 184, legs: 'sit', seat: 16, dangle: 'tief', swing: .16, arms: 'stuetzen', schatten: 0, emo: [[0, 'neutral'], [1.1, 'smile']], look: [[0, 0, 0], [.9, 0, .6]], pitch: [[.8, 0], [1.3, .3]], squash: [[.1, .04], [.5, 0]] }); luft(k);
  });
  // 4  Sein Blick: fuenf kleine Schatten? Vier. Alle sehen hoch. Dahinter das Dorf mit Rauch
  S([1, 'euch'], W, F('blick'), k => {
    k.weg([.0, .42, 'lin']); k.hand(4); alle(k, { mama: { zu: [0, 2.6], pitch: -.4, look: [0, -.6] }, becker: { zu: [0, 2.6], pitch: -.4, look: [0, -.6] }, brandt: { zu: [0, 2.6], pitch: -.4, look: [0, -.6] }, du: { zu: [0, 2.6], pitch: -.4, look: [0, -.6] } });
  });
  // 5  Je Name ein Gesicht, ein Schwenk: Mama haelt sich an der Schuerze fest, Frau Becker winkt mit dem Croissant, Herr Brandt nimmt die Muetze ab
  S([1, 'Mama'], W, F('d_reihe', { off: -.04 }), k => {
    const b = k.w('Becker') - .35, r = k.w('Herrn') - .1; k.weg([[0, 0], [b - .15, .06, 'lin'], [b + .3, .5, 'io'], [r - .1, .54, 'lin'], [r + .4, .96, 'io'], [k.d, 1, 'lin']]); k.hand(3); const hoch = { look: [.25, -.55], pitch: -.22 };
    leute.becker(k, { blick: 12, ...hoch, arms: [[0, { L: [.12, .9, 'relax'], R: [.3, .3, 'grip', 0, 'front'] }], [b + .1, { L: [.12, .9, 'relax'], R: [.5, -.45, 'grip', 12, 'front'] }]], emo: [[0, 'smile'], [b, 'happy']] });
    leute.brandt(k, { blick: 40, ...hoch, sp: k.t > r + .42 ? { hat: undefined } : {}, hold: k.t > r + .42 ? { R: { p: 'd_kappe', s: 1.9, x: [[r + .42, -16], [r + .75, 0]], y: [[r + .42, -26], [r + .8, 0]] } } : undefined, arms: [[0, 'down'], [r - .08, { L: [.12, .9, 'relax'], R: [.3, -.78, 'grip', 0, 'front'] }], [r + .56, { L: [.12, .9, 'relax'], R: [.74, .1, 'grip', 0, 'front'] }]], emo: [[0, 'neutral'], [r + .5, 'touched']], pitch: [[0, -.2], [r + .6, -.2], [r + 1, .1]], look: [[0, .2, -.5], [r + .9, 0, .3]] });
    leute.mama(k, { blick: -14, ...hoch, emo: [[0, 'touched'], [.5, 'tearsmile']], traenen: .33 });
  });
  // 6  Dich. DU sieht hoch, blinzelt nicht, hebt die Hand halb
  S([1, 'Dich'], W, F('d_du', { off: -.04 }), k => { k.weg([.1, .7, 'lin']); k.hand(2.5); leute.mama(k, { weich: 3 }); leute.du(k, { noblink: true, zu: [0, 2.6], kopf: -22, look: [.2, -.7], pitch: -.2, emo: [[0, 'neutral'], [.5, 'touched']], arms: [[0, 'down'], [.45, { L: [.34, .1, 'open', 0, 'front'], R: [.12, .9, 'relax'] }]] }); luft(k); });
  // 7  Sprung auf der anderen Seite: Ausholen, frei fallen (2,34 m plus kleiner Absprung), harte Landung, Knie, Staub. Er richtet sich auf, Ruecken zum Dorf
  S(2, W, F('d_sprung'), k => {
    const a = k.w('springt') + .35, sp = k.sprung(a, SITZ, [1.1, 2.6, 0], .1); k.weg([[0, 0], [a, .12, 'lin'], [sp.t1, .55, 'io'], [k.d, .8, 'lin']]); k.hand(4); k.sfx('stoff', a - .3, .5); k.sfx('sprung', a, .7); k.sfx('landung', sp.t1, 1); k.shake(sp.t1, .25, 8); Q.staubwolke(k, [1.1, 2.5, 0], sp.t1);
    leute.du(k, { zu: [.6, 2.6], emo: [[0, 'neutral'], [a, 'd_gross'], [sp.t1 + .4, 'neutral']], look: [[0, .3, -.8], [a + .1, .4, -.8], [sp.t1, .5, .1]], pitch: [[0, -.3], [a + .1, -.3], [sp.t1, 0]] }); nils(k, sp.welt, { blick: 0, legs: [[0, 'sit'], [a - .02, 'absprung'], [a + .2, 'jump'], [sp.t1 - .02, 'landen'], [sp.t1 + .55, 'stand']], seat: 16, dangle: 'tief', arms: [[0, 'stuetzen'], [a, 'balance'], [sp.t1 + .3, 'down']], lean: [[0, 0], [a - .4, -7], [a - .08, 26], [a + .15, 12], [sp.t1, 6], [sp.t1 + .15, 18], [sp.t1 + .8, 0]], squash: [[a - .4, 0], [a - .1, .07], [a + .06, -.03], [a + .2, 0], [sp.t1 - .02, 0], [sp.t1 + .08, .1], [sp.t1 + .3, -.02], [sp.t1 + .5, 0]], emo: 'determined', schatten: k.t < a ? 0 : 1 }); luft(k);
  });
  // 8  Von der Seite, tief. Er rueckt das Buendel zurecht, der Kopf will zur Seite, haelt an, bleibt vorn
  S([2, 'Ab'], W, F('d_sprung', { off: -.05 }), k => {
    const u = k.w('umdrehen'); k.weg([.8, 1, 'lin']); k.cam([[0, 960, 540, 1.1], [k.d, 975, 520, 1.2]]); k.hand(2.5); k.sfx('stoff', .5, .5); leute.du(k, { zu: [.8, 2.6], emo: 'sad' }); nils(k, [1.1, 2.6, 0], { blick: [[0, -4], [.6, -8]], arms: [[0, 'down'], [.4, { L: [.12, .9, 'relax'], R: [.04, .26, 'grip', 0, 'front'] }], [1.3, 'down']], kopf: [[u - .4, 0], [u - .1, 32], [u + .15, 32], [u + .5, 0]], emo: 'sad' }); luft(k);
  });
  // 9  Er geht. Erste Schritte vom Bankett auf die Strasse · Schritte Kies, dann Asphalt
  S([2, 'umdrehen'], W, F('weg', { off: .42 }), k => { k.weg([.0, .09, 'lin']); k.hand(2.5); k.sfx('schritt_kies', .0, .7); k.sfx('schritte_stein', .6, .5, { dauer: 1 }); leute.du(k); nils(k, [[0, 2.0, 1.62, 0], [2, 3.55, .85, 0, 'lin']], { blick: [[0, -26], [1.6, -12]], legs: 'walk', arms: 'walk' }); luft(k); });
  // 10  Zwanzig Schritte: Kamera geht ueber die Grenze, DU bleibt am Rand zurueck
  S([3, 'Zwanzig'], W, F('weg', { off: -.03 }), k => { k.weg([.45, .66, 'lin']); k.hand(2.5); k.sfx('schritte_stein', 0, .3, { dauer: 1.6, dist: 12 }); leute.du(k); nils(k, [[0, 12.1, .6, 0], [2, 13.9, .6, 0, 'lin']], { blick: 0, legs: 'walk', arms: 'walk' }); luft(k, [-2, 14]); });
  // 11  Fuenfzig
  S([3, 'Fünfzig'], W, F('weg', { off: -.03 }), k => { k.weg([.68, .84, 'lin']); k.hand(2); const x = t => 31 + .87 * t; nils(k, [[0, x(0), .6, ho(x(0))], [2, x(2), .6, ho(x(2)), 'lin']], { blick: 0, legs: 'walk', arms: 'walk' }); luft(k, [0, 20]); });
  // 12  Die Kamera steht. Der Hut wird mit jedem Schritt kleiner. Nichts sagen
  S([3, 'Der'], W, F('weg', { off: -.05 }), k => { k.weg([.84, .84, 'lin']); k.hand(1.6); k.cam([985, 500, 1.22]); const x = t => 40 + 3 * t; nils(k, [[0, x(0), .6, ho(x(0))], [3, x(3), .6, ho(x(3)), 'lin']], { blick: 0, legs: 'walk', arms: 'walk' }); luft(k, [10, 40], 40); });
  // 13  DU geht einen Schritt vor bis ans Schild, holt Luft
  S(4, W, F('klopf'), k => { k.weg([.0, .4, 'lin']); k.hand(3); k.sfx('schritte_stein', .1, .5, { dauer: .7 }); k.sfx('atem', .9, .5); H.du(k, 22, [[0, -1.35, 1.75], [.9, -.5, 2.3, 'lin']], { blick: [[0, 33], [.8, 20], [1.2, -14]], legs: [[0, 'walk'], [.9, 'stand']], arms: [[0, 'walk'], [.9, 'down']], emo: [[0, 'sad'], [.9, 'determined']], squash: [[.9, 0], [1.25, -.03]] }); luft(k); });
  // 14  Nah: Mund auf. Kein Wort. Mund zu. Schluckt
  S([4, 'Aber'], W, F('d_du', { off: -.1 }), k => { const w = k.w('was'); k.weg([.6, 1, 'lin']); k.hand(2); leute.du(k, { blick: -4, laute: [[0, 'a', .7], [w + .1, 'a', .6], [w + .3, 'zu'], [9, 'zu']], emo: [[0, 'worried'], [w + .3, 'sad']], look: [[0, .3, -.1], [w + .4, 0, .5]], pitch: [[w + .3, 0], [w + .6, .18]], traenen: .28 }); luft(k); });
  // 15  Knoechel am Blech, drei Schlaege wie in 19. Danach nichts: 1,4 s Wind, die Halme, DU haelt die Hand oben
  S(5, W, F('d_klopf'), k => {
    const e = k.le(5), K = [e + .02, e + .34, e + .66]; k.weg([.1, .9, 'lin']); k.hand(2); k.mood('keine'); K.forEach(t => k.sfx('klopfen_schild', t, .95, { dauer: .8 })); const z = k.p3(-.03, 2.0, 1.52), aus = K.reduce((m, t) => Math.max(m, k.t < t - .17 || k.t > t + .12 ? 0 : k.t < t - .05 ? Math.sin((k.t - t + .17) / .12 * Math.PI / 2) : k.t < t ? 1 - ((k.t - t + .05) / .05) ** 2 : .18 * Math.sin((k.t - t) / .12 * Math.PI)), 0) * 62; // Ausholen vor jedem Schlag
    H.du(k, 22, [-.8, 2.32, .16], { blick: -14, kopf: -22, arms: [[0, 'down'], [k.w('klopfst') - .1, 'd_klopfS']], greif: { R: { px: [z.x - aus, z.y + aus * .45], hinten: 1, k: [[k.w('klopfst') - .1, 0], [k.w('klopfst') + .5, 1]] } }, klopfen: { R: K }, hold: k.t > k.w('klopfst') - .1 ? { R: Q.faust(k, K) } : undefined, abstand: 2, emo: [[0, 'sad'], [k.w('klopfst'), 'determined'], [e + 1, 'worried']], look: [[0, 0, .5], [k.w('klopfst'), .3, 0], [e + .9, .6, -.1]] }); luft(k);
  });
  // 16  Tele: noch ein halber Schritt, dann steht er. Der Hut ruehrt sich nicht. Er dreht sich nicht um
  S(6, W, F('fern'), k => { k.weg([.55, .95, 'lin']); k.hand(1.8); nils(k, [[0, 38.0, .6, ho(38.0)], [.45, 38.3, .6, ho(38.3), 'out']], { blick: 0, legs: [[0, 'walk'], [.45, 'stand']], arms: [[0, 'walk'], [.45, 'down']], squash: [[1.4, 0], [1.9, -.02], [2.6, 0]] }); luft(k, [12, 44], 40); });
  // 17  Naeher, von hinten: die Hand geht in die Westentasche, etwas ist darin
  S([6, 'Dann'], W, F('d_tele', { off: -.05 }), k => { k.weg([0, .8, 'lin']); k.hand(2.5); k.sfx('stoff', .4, .6, { dist: 3 }); const f = k.w('fallen') - .1, f0 = .92; const hand = { R: [.12, .9, 'relax'], L: [.3, .74, 'grip', 0, 'mid'] };
    nils(k, [38.3, .6, ho(38.3)], { blick: 0, arms: [[0, 'down'], [.35, { R: [.12, .9, 'relax'], L: [-.04, .5, 'grip', 0, 'front'] }], [1.0, hand]], hold: k.t > 1.08 && k.t < f ? { L: { p: 'holzkeil', s: 1.05 } } : undefined, lean: [[.4, 0], [.9, 3], [1.4, 0]] }); luft(k, [34, 42], 30); });
  // 18  Tief am Asphalt: der Keil faellt (0,9 m in 0,43 s), springt, kippelt, bleibt mit dem Dreieck nach oben liegen. Schuhe gehen an der Kamera vorbei. Hinten klein: DU am Schild
  S([6, 'lässt'], W, F('d_keil', { off: .12 }), k => {
    const X = 38.05, z0 = ho(X), g = 9.81, a = .12, t1 = a + Math.sqrt(2 * .9 / g), v2 = 1.5, d2 = 2 * v2 / g, v3 = .6, d3 = 2 * v3 / g, t = k.t; let z = .9, rot = 0; if (t < a) z = .9; else if (t < t1) { z = .9 - g * (t - a) ** 2 / 2; rot = (t - a) * 260; } else if (t < t1 + d2) { const u = t - t1; z = v2 * u - g * u * u / 2; rot = 112 + u * 780; } else if (t < t1 + d2 + d3) { const u = t - t1 - d2; z = v3 * u - g * u * u / 2; rot = 350 + u * 80; } else { const u = t - t1 - d2 - d3; z = 0; rot = 360 + 9 * Math.exp(-7 * u) * Math.cos(38 * u); }
    k.weg([[0, 0], [k.l(7), .5, 'lin'], [k.d, 1, 'lin']]); k.hand(2.2); k.sfx('keil_faellt', t1, 1); k.sfx('schritte_stein', 1.0, .6, { dauer: 1.8 }); 
    leute.brandt(k); leute.becker(k); leute.mama(k); H.du(k, 22, [-.5, 2.3], { blick: 0, arms: 'down', emo: 'neutral' });
    if (t < 3) nils(k, [[.9, 38.12, .92, ho(38.12)], [2.9, 39.86, 1.12, ho(39.86), 'lin']], { blick: 8, legs: [[0, 'stand'], [.9, 'walk']], arms: 'walk', weich: 2 });
    const u = t - t1, dreh = 208 - 150 * Math.exp(-4.2 * Math.max(0, u)) * Math.max(0, 1 - Math.max(0, u) / .75); const kipp = (t < t1 ? -70 * (1 - (t - a) / (t1 - a)) - 14 : t < t1 + d2 ? -14 * Math.cos((t - t1) / d2 * Math.PI * 1.5) : t < t1 + d2 + d3 ? 5 * Math.sin((t - t1 - d2) / d3 * Math.PI) : rot - 360) * Math.PI / 180, cx = X, cz = z0 + Math.max(0, z) + .02, kk = Object.create(k); // kippt um die eigene Mitte, vom Fall bis zum Liegen derselbe Keil
    kk.p3 = (x, y, h) => { const u = x - cx, w = h - cz; return k.p3(cx + u * Math.cos(kipp) - w * Math.sin(kipp), y, cz + u * Math.sin(kipp) + w * Math.cos(kipp)); }; H.keil(kk, [X, .5, z0 + Math.max(0, z)], dreh, { g: 1.15 }); luft(k, [34, 40], 24);
  });
  // 19  Mama: sieht der Strasse nach, zaehlt es sich selbst vor. Haende halten einander
  S(8, W, F('d_reihe', { lead: .25 }), k => {
    k.weg([[0, .0], [k.d, .1, 'lin']]); k.hand(2.5); k.mood('m_abschied'); leute.becker(k, { weich: 3 }); leute.mama(k, { blick: -10, look: [.3, -.05], emo: [[0, 'touched'], [k.w('Tag') + .2, 'sad']], traenen: [[0, .3], [2, .45]], pitch: [[0, 0], [k.w('Tag'), .12], [k.w('Tag') + .7, 0]] });
  });
  // 20  Alle zusammen im Bogen, Mama erklaert die Regel, DU steht einen halben Schritt vor allen
  S([8, 'Und', 2], W, F('kreis', { off: -.05 }), k => {
    k.weg([.25, .55, 'lin']); k.hand(3.5); leute.becker(k, { emo: 'touched' }); leute.brandt(k, { emo: 'touched' }); leute.mama(k, { zu: [[0, [3, .7]], [.6, [-1.0, 1.55]]], arms: [[0, 'lap'], [1.6, { L: [.12, .9, 'relax'], R: [.42, .5, 'palm', 0, 'front'] }]], emo: 'worried' }); leute.du(k, { arms: { L: [.2, .78, 'grip', 0, 'front'], R: [.12, .9, 'relax'] }, hold: { L: 'klinke' }, look: [[0, 0, 0], [1.6, 0, .7]] }); luft(k);
  });
  // 21  "Er nicht." Blick auf die Klinke, dann hoch, ein Mundwinkel. 0,9 s · m_verspielt kurz
  S(9, W, F('d_du', { lead: .3 }), k => {
    const e = k.le(9); k.weg([.2, .9, 'lin']); k.hand(2); k.mood('m_verspielt'); k.sfx('klinke', e + .35, .3); leute.mama(k, { weich: 3, emo: [[0, 'worried'], [e + .6, 'surprised']], zu: ORT.du });
    leute.du(k, { noblink: k.t > e, blick: -20, arms: { L: [.83, .02, 'grip', 0, 'front'], R: [.12, .9, 'relax'] }, hold: { L: { p: 'klinke', rot: [[e + .2, 0], [e + .5, 22], [e + .9, 0]] } }, emo: [[0, 'think'], [e - .1, 'smug'], [e + .7, 'smile']], look: [[0, .7, .7], [e - .05, .7, .7], [e + .15, .2, -.05]], pitch: [[0, .25], [e - .1, .25], [e + .3, 0]], tilt: [[e, 0], [e + .5, 6]] }); luft(k);
  });
};
