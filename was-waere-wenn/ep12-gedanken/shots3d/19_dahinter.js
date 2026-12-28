// 19 dahinter (Teil C). Der Baer kippt weg, dahinter steht das, was DU versteckt hat: Papa, 20 m hoch, und er guckt nicht. Ab Zeile 1 ist es still.
// ANSCHLUSS an 17: DU auf dem Hocker (0, 1.7, 1), Haende auf den Knien; JULE (-1.2, 1.3, 1), Mikro in L; Maedchen (1.3, -3.6). Der Baer winkt nicht mehr (zeit STOPP).
// ANSCHLUSS fuer 20/21: Papabild steht auf dem Buehnendach (welt [0, 9], heb 7.0, h 9.9), der Baer ist weg, alle Gesichter weiss angeleuchtet, DU hat sich nicht umgedreht.
module.exports = (S, X) => {
  const H = require('./_h')(X), FE = require('./_fest')(X, H), { rnd, clamp } = X, { gl, mix } = H, { BUILDS, unitsTall } = require('../../engine/rig.js'), C = require('../cast.js');
  const FA = n => ({ fahrt: 'festplatz_' + n, amb: [.95, .95, .96] }), STOPP = .1, PAPA = { welt: [0, 9], heb: 7.0, h: 9.9 }, BAER = { welt: [0, 7.1], zeit: STOPP };
  const sitz = n => { const B = { ...BUILDS[C[n].build || 'teen'], ...(C[n].dims || {}) }; return .46 * unitsTall(B) / (C[n].h || B.h); }, SITZ = sitz('du'), KIND = (x, y, p) => p.nr === 1 && p.seite === 1 && p.i === 0;
  const KNIE = [-.02, .62, 'relax', 0, 'front', undefined, .55], KNIEE = { L: KNIE, R: KNIE }, TIEF = { L: [.3, .55, 'grip', 0, 'front', undefined, .4], R: [.24, .92, 'relax'] };
  const du = (k, o = {}) => H.A(k, 'du', [0, 1.7, 1], { blick: -90, legs: 'sitzbank', seat: SITZ, kipp: .2, tiefe: -.3, beine: { L: { vor: .4, aus: 1.15 }, R: { vor: .5, aus: 1.3 } }, arms: KNIEE, emo: 'awkward', ...o });
  const jule = (k, o = {}) => H.A(k, 'jule', [-1.2, 1.3, 1], { blick: -64, hold: { L: 'fest_mikro' }, arms: TIEF, emo: 'worried', ...o });
  const maedchen = (k, o = {}) => H.A(k, 'maedchen', [1.3, -3.6], { schlag: 0, blick: 90, sp: FE.STIEFEL, legs: 'sitzbank', seat: sitz('maedchen'), kipp: .2, tiefe: -.3, beine: { L: { vor: .4, aus: 1.05 }, R: { vor: .46, aus: 1.1 } }, arms: KNIEE, emo: 'curious', ...o });
  // Nachthimmel hinter dem Bild: Sterne funkeln, Staub treibt im weissen Licht
  const himmel = (k, x, y) => k.draw(c => { const g = c.createLinearGradient(0, -100, 0, 1180); g.addColorStop(0, '#0d1033'); g.addColorStop(1, '#25306e'); c.fillStyle = g; c.fillRect(-200, -200, 2320, 1480);
    for (let i = 0; i < 120; i++) { const a = .3 + .45 * rnd(i + 3) + .25 * Math.sin(k.wt * (1.2 + 2 * rnd(i)) + i); c.fillStyle = `rgba(226,234,255,${clamp(a)})`; c.beginPath(); c.arc(rnd(i + 40) * 2200 - 140 - k.t * 5, rnd(i + 90) * 1300 - 110, 1.2 + 2.2 * rnd(i + 7) ** 3, 0, 7); c.fill(); }
    H.schein(c, x, y, 1150, '205,226,255', .5); });
  const staub = (k, n = 34) => k.draw(c => { for (let i = 0; i < n; i++) { const t = k.wt * (.25 + .3 * rnd(i)) + rnd(i + 5) * 60, x = (rnd(i + 11) * 2100 + 50 * Math.sin(t + i)) - 90, y = 1100 - ((rnd(i + 21) * 1200 + k.wt * (14 + 22 * rnd(i + 2))) % 1200); c.fillStyle = `rgba(232,242,255,${.2 + .3 * Math.abs(Math.sin(t * 2 + i))})`; c.beginPath(); c.arc(x, y, 1.8 + 3 * rnd(i + 31), 0, 7); c.fill(); } });
  // Papabild mit ausgestreckten Armen: laengere Kinderarme zu Papa hin, Blatt sitzt etwas vor den Haenden, damit das Gesicht frei bleibt (arm 0 = Brusthoehe, 1 = hoch vor Papa)
  const hin = (k, o, malen) => { const alt = k.actor, z0 = FE.zeichnung, a = H.wert(k, o.arm, 0); k.actor = (n, q) => alt.call(k, n, n !== 'du4' ? q : { ...q, sp: { dims: { ...BUILDS.toddler, arm: BUILDS.toddler.arm.map(v => v * 2) } }, arms: { L: [-.98, .34 - .72 * a, 'pinz', 0, 'front', undefined, .5], R: [1.1, .28 - .76 * a, 'pinz', 0, 'front', undefined, .3] } });
    FE.zeichnung = (c, s) => { c.translate(9 * s, 0); z0(c, s); }; try { return malen({ kindx: -.7, ...o }); } finally { k.actor = alt; FE.zeichnung = z0; } };
  const still = (k, v = .5) => k.sfx('r_grillen', 0, v, { dauer: k.d });

  // ===== Z1 =====
  // 1 Koerper: DU sitzt starr, Jule dreht sich zum Publikum weg vom Spass · Haende: ihr Mikro sinkt vom Kinn zur Huefte, DUs Haende auf den Knien · Gesicht: DUs Laecheln bleibt stehen, Jules faellt
  //   neu: der Baer ueber DU ist mitten im Winken stehen geblieben · Geraeusche: nur Grillen, Stoff
  S(1, 'festplatz_a', FA('a_du'), k => { k.weg([.1, .55, 'lin']); k.hand(2); still(k); k.sfx('stoff', .4, .3);
    jule(k, { blick: [[.2, -40], [.9, -70]], emo: [[0, 'neutral'], [.6, 'worried']], arms: [[0, { L: [.1, -.1, 'grip', 0, 'front', undefined, .5], R: [.24, .92, 'relax'] }], [.35, TIEF]] });
    const a = du(k, { emo: 'happy', look: [0, .1] }); H.denk(k, a, { p: 'denkbaer', breit: .97, hoch: .12, mal: (c, w, h) => { c.translate(0, h / 2); c.scale(h / 1000, h / 1000); X.P.draw(c, 'denkbaer', {}, STOPP); } }); FE.lichter(k, 16); });
  // 2 Koerper: DU sinkt ein Stueck zusammen · Gesicht: das Laecheln haelt noch, dann fallen die Mundwinkel, Augen wandern links, rechts, schlucken
  //   neu: das weisse Licht von oben wird staerker · Geraeusche: Grillen, ein Schlucken
  S([1, 'gefragt'], 'festplatz_a', FA('a_dunah'), k => { k.weg([0, .5, 'lin']); k.hand(2); still(k); k.sfx('schlucken', .85, .5);
    du(k, { noblink: true, emo: [[0, 'happy'], [.55, 'worried']], look: [[0, 0, .1], [.2, 0, .1], [.36, -.75, .15], [.7, -.75, .15], [.88, .7, .1], [1.3, .7, .1]], kopf: [[.3, 0], [.6, -7], [.75, -7], [1.1, 6]], squash: [[.5, 0], [1.1, .025]] });
    FE.weiss(k, [[0, .14], [k.d, .34]], { von: [960, -240] }); FE.lichter(k, 14); });

  // ===== Z2 =====
  // 3 Koerper: der Baer schiebt sich hinter der Buehne hoch, 7 m, federt; dann noch einmal, 20 m. Die Kamera muss zurueck, damit er ins Bild passt. DU und Jule winzig, nur Jule dreht sich um
  //   Gesicht: Baer mit Finger vor dem Mund, unveraendert freundlich · neu: zwei Stufen auf den beiden "gross" · Geraeusche: Leuchten zweimal, das zweite groesser, Grillen
  S(2, 'festplatz_a', FA('a_riese'), k => { const g = k.w('groß'), d = k.w('Dann'), q = k.w('groß', 2); k.weg([.3, .75, 'lin']); k.cam([[0, 960, 640, 1.22], [d, 960, 636, 1.21], [q + .35, 960, 540, 1.0], [k.d, 960, 540, 1.0]]); k.hand(3); still(k, .35);
    k.sfx('leuchten', g - .55, .5); k.sfx('leuchten', q - .5, .9); k.shake(q + .1, .35, 6);
    FE.baer(k, { ...BAER, h: [[0, 3.4], [g - .5, 3.4], [g + .1, 7.4], [g + .4, 6.8], [q - .4, 7], [q + .25, 10.8], [q + .55, 10.2], [q + .85, 10.4]], heb: [[0, .3], [g - .5, .3], [g + .1, 6.55], [g + .4, 6.3], [q, 6.35]] });
    du(k); jule(k, { blick: [[g, -60], [g + .9, 62]], emo: 'surprised' }); FE.menge(k, { hoch: [[g - .3, .3], [g + .4, .7], [q + .3, 1]] }); FE.weiss(k, [[g - .5, 0], [g, .16], [q - .3, .18], [q + .3, .36]], { von: [960, 260] }); FE.lichter(k, 20); });
  // 4 Koerper: 300 Koepfe wandern hoch, Klatschen bleibt stehen · Gesicht: das Lachen faellt aus einem nach dem anderen, weiss angeleuchtet · neu: niemand lacht · Geraeusche: Dorf erschrickt leise, dann nichts
  S([2, 'Keiner'], 'festplatz_b', FA('b_saal'), k => { k.weg([.2, .9, 'lin']); k.hand(2.5); still(k, .35); k.sfx('dorf_lacht', 0, .16, { dauer: .8 }); k.sfx('dorf_erschrickt', .45, .5);
    FE.menge(k, { hoch: [[0, .35], [1.2, 1]], ohne: KIND, emo: p => [[0, p.q > .5 ? 'happy' : 'smile'], [.15 + .75 * p.q2, p.q3 > .5 ? 'surprised' : 'neutral'], [.75 + .75 * p.q2, p.q > .6 ? 'worried' : 'surprised']] }); maedchen(k, { pitch: -.6, look: [0, -.8] });
    FE.weiss(k, [[0, .25], [.9, .55]], { von: [960, -260], r: 1700 }); FE.lichter(k, 18); });

  // ===== Z3 =====
  // 5 Koerper: der Baer ruckt an, steht noch, kippt dann starr zur Seite wie eine Pappwand, wird immer schneller und rutscht hinter dem Dach weg · Gesicht: seines bleibt freundlich
  //   neu: hinter ihm stand die ganze Zeit Papa. Kein Schnitt, die Stille danach gehoert ihm · Geraeusche: Knarren, langes Wusch, Raunen, Stille
  S(3, 'festplatz_a', FA('a_riese'), k => { const r = k.w('rutscht'), e = r + 1.55; k.weg([.75, .94, 'lin']); k.hand(2.5); still(k, .3); k.sfx('tuer_knarrt', r - .35, .45, { dauer: 1.2 }); k.sfx('wusch_sanft', r + .7, .9); k.sfx('dorf_erschrickt', e - .1, .45);
    FE.weiss(k, [[0, .36], [r + .7, .2], [e, .36]], { von: [960, 260] }); hin(k, { ...PAPA, arm: 0, rand: [[r, 0], [r + .5, 1]], kindx: [[r, -.5], [e + .2, -.7]], h: [[r, 7.3], [e + .2, 9.9]], heb: [[r, 7.8], [e + .2, 7.0]] }, o => FE.papabild(k, o));
    FE.baer(k, { ...BAER, h: 10.4, kipp: [[0, 0], [r - .35, 0], [r - .05, -1.6], [r + .2, 1.5], [e, 97, 'fall']], heb: [[0, 6.35], [r + .75, 6.35], [e + .35, -9, 'fall']], schein: [[r, .42], [r + .9, 0]] });
    du(k); jule(k, { blick: 62 }); FE.menge(k, { hoch: 1 }); staub(k, 20); });

  // ===== Z4 =====
  // 6 Koerper: Papa haengt mit schweren Armen da, atmet, sonst nichts · Haende: offen, leer · Gesicht: Schirm tief, Pflaster, Blick auf die eigenen Schuhe
  //   neu: Kamera faehrt an ihm hoch bis zur Muetze · Geraeusche: Grillen, ein Klavierton
  S(4, 'festplatz_a', FA('a_riese'), k => { const m = k.w('Mütze'); k.weg([.94, 1, 'lin']); k.cam([[0, 960, 700, 1.38], [1.4, 960, 640, 1.4], [m + .3, 965, 330, 1.62], [k.d, 965, 318, 1.68, 'lin']]); k.hand(2); still(k, .4); k.sfx('klavier', .15, .4);
    FE.weiss(k, .36, { von: [960, 260] }); hin(k, { ...PAPA, arm: 0 }, o => FE.papabild(k, o)); du(k); jule(k, { blick: 62 }); FE.menge(k, { hoch: 1 }); staub(k, 24); });
  // 7 Koerper: das echte DU auf dem Hocker, Schultern hoch · Gesicht: sieht nur die Gesichter unten, versteht nicht, Laecheln ist weg; dreht sich NICHT um
  //   neu: weisses Licht im Haar · Geraeusche: Atem
  S([4, 'Davor'], 'festplatz_a', FA('a_dunah'), k => { k.weg([.55, 1, 'lin']); k.hand(2); still(k, .4); k.sfx('atem', .2, .4);
    du(k, { noblink: true, emo: [[0, 'worried'], [.6, 'confused']], look: [[0, -.6, .5], [.45, -.6, .5], [.65, .6, .55], [1.2, .6, .55]], kopf: [[.4, -8], [.9, 7]], squash: [[0, .03], [1, .015]] }); FE.weiss(k, .24, { von: [960, -240] }); staub(k, 16); });
  // 8 Koerper: im Bild steht DU mit vier neben Papas Knie, auf Zehenspitzen · Haende: beide am Blatt, heben es hoch · Gesicht: schaut hoch, strahlt, wartet
  //   neu: die Zeichnung (Mann mit gruener Muetze und riesigen Schuhen, kommt in 26 wieder) · Geraeusche: Papier
  S([4, 'ganz'], 'festplatz_a', {}, k => { const h = k.w('hältst'); k.hand(2); still(k, .3); k.sfx('papier', h, .5); himmel(k, 920, 500); k.cam([[0, 960, 540, 1.0], [k.d, 935, 520, 1.09, 'lin']]);
    hin(k, { arm: [[0, .05], [h - .45, .05], [h + .3, .92]] }, o => FE.papabildBei(k, 1540, 975, 1240, o)); staub(k); });
  // 9 Koerper: Papa ruehrt sich nicht, nur der Atem; das Kind reckt sich noch ein Stueck · Haende: Blatt zittert, hoeher geht es nicht · Gesicht: Papas Schirm riesig, darunter Pflaster und Mund; er guckt auf die Schuhe
  //   neu: nichts mehr. Lange halten, Kamera ganz langsam heran · Geraeusche: Grillen, Papier zittert
  S([4, 'Zeichnung'], 'festplatz_a', {}, k => { const g = k.l(5); k.hand(1.5); still(k, .35); k.sfx('papier', .5, .25); himmel(k, 1020, 420); k.cam([[0, 960, 540, 1.0], [k.d, 970, 548, 1.06, 'lin']]);
    hin(k, { arm: [[0, .92], [g + .3, .92], [g + 1.3, 1.12]] }, o => FE.papabildBei(k, 1060, 1040, 510, o)); staub(k); });
};
