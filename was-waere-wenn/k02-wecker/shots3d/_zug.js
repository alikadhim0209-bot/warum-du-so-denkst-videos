// Fuehrerstand (fester Koerper, faehrt mit der Kamera) und Einstellungen, die zweimal genau gleich vorkommen
module.exports = (T, H) => {
  const { KO, A } = H, Z = {}, W1 = '#7f8fae', W2 = '#4f5c7c', DK = '#262b45', hell = .035;
  const knopf = (x, y, z, f, an = 1) => ({ m: [x, y, z], g: [.07, .05, .05], farbe: f, hell: an ? .8 : 0, kante: .01 });
  // Blick nach vorn durch die Scheibe. zeit = Uhr im Pult
  Z.vorn = (k, o = {}) => { const y = k.q3.kam[1], t = [
    { m: [0, -2.98, 1.4], g: [3.4, .1, .82], farbe: W2, hell }, { m: [0, -2.98, 3.62], g: [3.4, .1, 1.5], farbe: W1, hell }, ...[-1, 1].map(s => ({ m: [s * 1.42, -2.98, 2.22], g: [.34, .1, 1.4], farbe: W2, hell })), { m: [-.16, -2.94, 3.44], g: [1.9, .05, .22], farbe: '#d8a04a', hell: .02, kante: .02 },
    { m: [0, -2.62, 1.4], g: [2.8, .7, .78], farbe: DK, hell: .02, kante: .06 }, { m: [0, -2.33, 1.9], g: [2.2, .1, .3], farbe: '#39405f', hell: .02, kante: .03 }, { m: [.0, -1.5, 4.6], g: [3, 3.1, .1], farbe: '#5d6a8a', hell: .02 },
    knopf(.42, -2.27, 2.08, '#ffcf5a'), knopf(.3, -2.27, 2.08, '#6fe08a'), knopf(.18, -2.27, 2.08, '#ff5a4a', o.rot), { m: [-.02, -2.5, 2.18], g: [.08, .1, .2], farbe: '#d8392f', kante: .02 }, { m: [.36, -2.62, 2.18], g: [.11, .11, .13], farbe: '#f3ead6', kante: .02 }];
    KO.malen(k, t, { welt: [0, y, 0], schatten: 0, px: 4 });
    H.flaeche(k, [-.32, y - 2.27, 2.05], [-1, 0, 0], [0, 0, -1], c => { c.fillStyle = '#141527'; c.beginPath(); c.roundRect(-190, -92, 380, 184, 26); c.fill(); c.shadowColor = '#7fffb0'; c.shadowBlur = 16; H.ziffern(c, o.zeit, -128, -58, 62, 116, '#8dffb8', 17); });
    return A(k, 'lok', [-1.3, y - 2.1, 1.2], { blick: -90, schatten: 0, legs: 'stand', arms: { L: [.2, .5, 'grip', 0, 'front'], R: [.2, .5, 'grip', 0, 'front'] }, ton: '#aab6e2', ...(o.lok || {}) }); };
  // Gesicht des Lokfuehrers, Rueckwand und Seitenfenster
  Z.gesicht = (k, o = {}) => { const y = k.q3.kam[1], t = [
    { m: [0, 2.95, 1.4], g: [3, .1, 2.6], farbe: W1, hell }, { m: [.25, 2.88, 1.4], g: [.8, .06, 2.0], farbe: W2, hell, kante: .02 }, { m: [-1.48, 1.2, 1.4], g: [.08, 3.6, .95], farbe: W2, hell }, { m: [-1.48, 1.2, 3.3], g: [.08, 3.6, .6], farbe: W1, hell }, { m: [-1.48, -.1, 2.35], g: [.08, .5, .95], farbe: W2, hell }, { m: [-1.48, 2.62, 2.35], g: [.08, .66, .95], farbe: W2, hell },
    { m: [-.62, 2.12, 1.4], g: [.66, .14, 1.2], farbe: '#8a4b3c', kante: .06 }, { m: [0, .9, 1.3], g: [3, 4.2, .1], farbe: '#3a3f58', hell: .02 }, { m: [1.5, 1.6, 1.4], g: [.08, 2.8, 2.6], farbe: W1, hell }, { m: [0, 1.2, 3.86], g: [3, 3.6, .1], farbe: '#5d6a8a', hell: .02 }, { m: [-.75, .98, 1.4], g: [1.5, .42, .86], farbe: DK, hell: .02, kante: .05 }, knopf(-.35, .82, 2.27, '#6fe08a'), knopf(-.5, .82, 2.27, '#ffcf5a')];
    KO.malen(k, t, { welt: [0, y, 0], schatten: 0, px: 4 });
    const f = A(k, 'lok', [-.6, y + 1.78, 1.3], { blick: -72, schatten: 0, legs: 'stand', arms: { L: [.2, .55, 'grip', 0, 'front'], R: [.2, .55, 'grip', 0, 'front'] }, ton: '#c9d2f6', licht: [.03, .02, '#8dffb8', .35], ...(o.lok || {}) }); return f; };
  // DIE Einstellung: genau gleich in beiden Naechten. an = Laterne da
  Z.blick = (k, an, o = {}) => { k.weg([.32, .32 + .58 * Math.min(1, k.d / 2.1), 'lin']); k.hand(4, 1.6); if (an) { const f = A(k, 'opaj', H.OPA, { blick: 90, arms: { L: [.14, .9, 'relax'], R: [.5, -.62, 'grip', 0, 'front'] }, hold: { R: 'k_laterne' }, schatten: 0 }); const [x, y] = H.laternenlicht(k, f, 'R', 1); H.schein(k, x, y, 250, '255,150,40', .8); H.schein(k, x, y, 70, '255,205,120', .8); } return Z.vorn(k, o); };
  return Z;
};
