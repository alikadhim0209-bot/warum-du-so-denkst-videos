// 03 vierjahre: Papas Geburtstag im Garten, DU ist 4 und kann ein Geheimnis nicht behalten. Der Kuchen steht im Schrank, also nirgends in echt.
// Hinten rechts, unscharf und ohne Ton: Papas Hand zieht den Muetzenschirm runter (5a). In 27 dieselbe Szene von vorn.
module.exports = (S, X) => { const B = require('./_b_garten')(X), { H, fa } = B, { gl } = H, G = 'garten_a', ZU = { L: [-.1, .3, 'flach', 0, 'front'], R: [-.1, .3, 'flach', 0, 'front'] };
  // Z1 · 1a: Garten. Papa stellt Becher hin, DU steht vorn und weiss etwas
  S(1, G, fa('tot'), k => { k.weg([0, .7, 'lin']); k.hand(3); k.schaerfe(6.5, 3); B.falter(k, -1.6, 2, 1.3, '#ffd23e'); k.sfx('ablegen', 1.0, .3); k.sfx('stoff', .7, .2);
    B.papa(k, { welt: [1.75, 1.35], blick: [[0, 75], [1.2, 60]], pitch: .5, look: [0, .7], lean: [[0, 4], [.8, 9], [1.5, 4]], arms: { L: [.1, .55, 'grip', 0, 'front'], R: [.1, .55, 'grip', 0, 'front'] } });
    B.du(k, { noblink: 1, dreh: [[0, 40], [1.1, 40], [1.7, -8]], emo: [[0, 'happy'], [1.15, 'curious']], look: [[0, .5, 0], [.45, -.7, 0], [.95, .8, 0], [1.4, 0, 0]], arms: 'behind', lean: [[0, 0], [.6, -3], [1.2, 2]] }); B.leben(k); });
  // 1b: beide Haende vor den Mund, damit nichts rauskommt. Es kommt oben raus
  S([1, 'Im'], G, fa('du'), k => { k.weg([0, .8, 'lin']); k.hand(3); k.schaerfe(3.6, 4); const a0 = k.w('Kuchen'), w = k.w('keiner'); B.falter(k, .9, 1.4, 1.1, '#ffffff'); k.sfx('stoff', .3, .25); k.sfx('plopp', a0, .6); k.sfx('wusch_sanft', w, .3);
    B.papa(k, { welt: [1.75, 1.35], blick: 70, pitch: .5, lean: 5, arms: { L: [.1, .55, 'grip', 0, 'front'], R: [.1, .55, 'grip', 0, 'front'] } });
    const d = B.anKopf(k, (kk, g) => kk.actor('du4', { ruhig: true, sp: B.lang(.8 * gl(k.t, .1, .6)), welt: B.DU, dreh: [[0, -8], [w, -2]], emo: [[0, 'curious'], [.5, 'worried'], [w + .6, 'surprised']], look: [[0, 0, 0], [.6, .8, 0], [1.3, -.8, 0], [w, .8, 0], [w + .7, 0, 0]], tilt: [[0, 0], [1, 5], [w, -4]], arms: ZU, greif: g }), { L: [-24, 70, gl(k.t, .15, .55)], R: [30, 76, gl(k.t, .2, .6)] });
    B.kuchen(k, d, { breit: [[a0, .28], [w, .42], [w + .6, .86, 'back']], an: [[a0 - .1, 0], [a0 + .3, 1, 'back']] }); B.leben(k); });
  // Z2 · 2a: Traktorreifen. DU greift sich an den Kopf, viel zu spaet
  S(2, G, fa('tief'), k => { k.weg([0, .45, 'lin']); k.hand(3); k.schaerfe(4.6, 3); const g = k.w('groß'), w = k.w('Traktorreifen'); B.falter(k, 2.6, 1.2, 1.0, '#ffd23e'); k.sfx('leuchten', g - .1, .5); k.sfx('boing', w, .4);
    B.papa(k, { welt: [1.75, 1.35], blick: [[0, 70], [w + .3, 70], [w + 1, -146]], pitch: .3, look: [0, .4] });
    const d = B.du(k, { dreh: 4, emo: [[0, 'curious'], [w + .1, 'surprised'], [w + .7, 'worried']], look: [[0, 0, 0], [.4, -.7, 0], [1.1, .7, 0], [w + .1, 0, 0], [w + .6, .7, 0], [w + 1.1, -.7, 0]], aufDemKopf: [[w + .35, 0], [w + .8, 1]], arms: [[0, 'behind'], [w + .2, 'down']], crouch: [[w, 0], [w + .3, .18], [w + .9, .05]] });
    B.kuchen(k, d, { breit: [[0, .86], [g - .1, .9], [g + .35, 1.3, 'back'], [w, 1.34], [w + .35, 1.72, 'back']] }); B.leben(k); });
  // 2b: Frau Becker taucht hinter dem Zaun auf
  S([2, 'Frau'], G, fa('zaun'), k => { k.weg([0, .55, 'lin']); k.hand(3); const t0 = k.w('nebenan') - .25; B.falter(k, -1.9, 3.3, 1.5, '#ffffff'); k.sfx('stoff', t0, .4); k.sfx('holz', t0 + .55, .3);
    B.nachbar(k, 0, { t0, blick: -100, emo: [[0, 'neutral'], [t0 + .7, 'surprised']], look: [[0, 0, 0], [t0 + .5, .5, 0], [t0 + .8, .55, -.6]], pitch: [[t0 + .5, 0], [t0 + .9, -.35]] }); RAND(k, .1 * k.t); B.leben(k); });
  // vorn rechts, ganz unscharf, der Rand des Kuchens: dahin guckt und zeigt Becker. Sein Licht liegt auf ihrem Gesicht
  const RAND = (k, u) => k.draw(c => { c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(1700, 150, 60, 1700, 150, 950); g.addColorStop(0, 'rgba(255,226,150,.42)'); g.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); c.restore(); c.filter = 'blur(13px)'; c.translate(1905 - 30 * u, 372 + 5 * Math.sin(k.T * 1.1)); c.scale(.92, .92); X.P.draw(c, 'denkkuchen', {}, k.t); });
  // Z3 · 3a: sie liest den Kuchen wie eine Speisekarte, Augen schmal, der Finger faehrt die Zeilen entlang
  S(3, G, fa('zaun'), k => { k.weg([.55, 1, 'lin']); k.hand(3); const s = k.w('Schokolade'), F = [[0, [-.95, 3.82, 1.16]], [.12, [-.95, 3.82, 1.16]], [.4, [-.6, 3.72, 1.34]], [s - .35, [-.68, 3.7, 1.5]], [s, [-.72, 3.7, 1.52]], [s + .6, [-.56, 3.7, 1.52]], [s + .9, [-.72, 3.7, 1.44]], [s + 1.5, [-.56, 3.7, 1.44]]]; B.falter(k, -.4, 3.4, 1.7, '#ffd23e'); k.sfx('stoff', s - .7, .25);
    B.nachbar(k, 0, { blick: -100, emo: [[0, 'surprised'], [s - .75, 'annoyed'], [k.d - .5, 'happy']], look: [[0, .55, -.6], [s, .4, -.6], [s + .6, .85, -.6], [s + .9, .4, -.45], [s + 1.5, .85, -.45]], pitch: -.35, lean: [[0, 0], [s - .8, 0], [s - .2, 7]], tilt: [[s - .6, 0], [s, -5], [s + 1.2, 4]], arms: [[0, { L: [.05, .5, 'grip', 0, 'front'], R: [.05, .5, 'grip', 0, 'front'] }], [.15, { L: [.05, .5, 'grip', 0, 'front'], R: [.3, .1, 'point', 0, 'front'] }]], greif: { L: { welt: [-1.47, 3.82, 1.16] }, R: { welt: F } } }); RAND(k, .22 + .1 * k.t); B.leben(k); });
  // 3b: Mit Gummibaerchen. Unter dem Kuchen begreift DU, wer da liest
  S([3, 'Mit'], G, fa('heul'), k => { k.weg([0, .14, 'lin']); k.hand(3); k.schaerfe(4.2, 3); const g = k.w('Gummibärchen'); B.nachbar(k, 0, { blick: -100, emo: 'happy', arms: { L: [.05, .5, 'grip', 0, 'front'], R: [.2, -.7, 'point', 0, 'front'] }, greif: { L: { welt: [-1.47, 3.82, 1.16] }, R: { welt: [-.62, 3.78, 1.55] } } });
    const d = B.du(k, { dreh: [[0, 6], [g, 6], [g + .5, -6]], emo: [[0, 'worried'], [g + .25, 'shocked']], look: [[0, .5, .1], [g, -.8, 0], [g + .7, -.3, 0]], aufDemKopf: 1, crouch: [[g + .1, .05], [g + .35, .2], [g + .7, .05]] }); B.kuchen(k, d); B.leben(k); });
  // Z4: Nicht gucken!
  S(4, G, fa('nah'), k => { k.weg([0, 1, 'aus']); k.hand(5); k.schaerfe(2.6, 5); const g = k.w('gucken'); k.shake(g, .3, 7); k.sfx('stoff', 0, .3); B.nachbar(k, 0, { blick: -100, emo: 'surprised' });
    const d = B.du(k, { noblink: 1, dreh: [[0, -14], [g, 4]], emo: 'scared', laute: B.schrei(k.w('Nicht'), g), look: [0, .05], aufDemKopf: 1, lean: [[0, -4], [g, 5]], traenen: [[0, .1], [k.d, .4]] }); B.kuchen(k, d); });
  // Z5 · 5a: Alle gucken. Kopf fuer Kopf. Hinten rechts nimmt Papa den Schirm und zieht ihn runter, keiner merkt es
  S(5, G, fa('tief'), k => { k.weg([.3, .75, 'lin']); k.hand(3); k.schaerfe(4.8, 3); const T = [-9, .1, .22, .42, .6, .72, .95, 1.1, 1.25, 1.3, 1.5, 1.6, 1.75, 1.9, 2.05, 2.2], w = k.w('Die'); T.slice(1, 11).forEach((t, i) => k.sfx(i % 2 ? 'plopp' : 'holz', t + .2, .26)); k.sfx('dorf_erschrickt', .35, .3);
    B.nachbarn(k, { auf: i => T[i] }); B.papa(k, { t0: w - .1, weich: 3.2 });
    const d = B.du(k, { dreh: 4, emo: [[0, 'scared'], [1.2, 'sad']], look: [[0, 0, 0], [.7, -.8, 0], [1.4, .7, 0], [2.1, 0, .5]], aufDemKopf: 1, crouch: [[0, 0], [1.4, .2]], traenen: .45 }); B.kuchen(k, d); B.leben(k); });
  // 5b: Du heulst, bis die Kerzen aus sind
  S([5, 'Du'], G, fa('heul'), k => { k.weg([[0, .08], [1.5, .22], [k.d, .97]]); k.hand(3); k.schaerfe(3.8, 4); const e = k.w('aus'), A = [.35, .72, 1.05, 1.36, e]; A.forEach((t, i) => k.sfx('zisch', t, .32)); k.sfx('schnueffeln', .15, .5); k.sfx('schnueffeln', e + .6, .6);
    B.nachbarn(k); const u = t => Math.max(0, Math.sin(t * 7.5));
    const d = B.du(k, { dreh: 2, emo: 'cry', look: [0, .35], aufDemKopf: [[e + .1, 1], [e + .8, .8]], traenen: 1, pitch: .15, crouch: [[0, .1], [k.d, .2]], lean: 2 * u(k.t), tilt: 3 * Math.sin(k.t * 3.7) }); B.kuchen(k, d, { breit: [[e - .2, 1.72], [k.d, 1.3]], aus: [A[1], A[3], A[4], A[0], A[2]], hell: [[0, .4], [e, .25], [e + .4, .08]] }); });
};
