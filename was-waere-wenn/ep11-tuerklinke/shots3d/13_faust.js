// Kapitel 13 faust (Teil C). Freitagabend, Flur mit Kartons (ak) und der Schnitt durch die Wand (s).
// Aufbau: erst sieht man nur DU vor der Tuer (Leitbild Faust). Die zweite Faust kommt erst bei „So still": die Kamera faehrt durch die Wand.
// Seiten: DU schaut nach -x, die eigene rechte Hand (L, bunter Aermel) liegt zur Kamera. Nils schaut zur Tuer und halb von uns weg: sein Gesicht sieht man bis Kapitel 19 nicht. Er traegt noch die Arbeitssachen, die Kluft haengt im Flur.
module.exports = (S, T) => {
  const H = require('./_h')(T), C = require('./_teil_c')(T, H), { A } = H, { P, clamp, rnd } = T;
  const FL = { fahrt: 'e11_flur_ak_c_ueber' }, f = (n, o) => ({ fahrt: 'e11_flur_' + n, ...o });
  const TX = -.03, HZ = .98;                                             // Tuerflaeche zum Flur, Hoehe der Knoechel
  const du = (k, welt, o) => H.du(k, 13, welt, o), nils = (k, welt, o) => A(k, 'nilsa', welt, { blick: -56, sp: { haende: 3 }, ...o });
  P.reg('c11_topf2', (c, o) => { if (!o.leer) { c.save(); c.translate(0, -30); c.scale(.86, .86); P.draw(c, 'c11_topf', { farbe: '#4f86b8' }); c.restore(); } c.save(); c.scale(1.14, 1.14); c.beginPath(); c.rect(-90, -53, 180, 70); c.clip(); P.draw(c, 'c11_topf', { farbe: '#e0a83e' }); c.restore(); c.strokeStyle = '#2a1a5e'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -66, 52, 10, 0, 0, Math.PI); c.stroke(); });   // gelber Topf, darin der blaue
  const HANDY = { p: 'handy', schirm: '#cfeaff' };
  const HANDYN = { ...HANDY, seite: 'schirm', rot: -14 };                   // Nils sitzt mit dem Ruecken zu uns: wir sehen auf seinen Bildschirm
  const NRUHE = { L: [.4, .62, 'relax', 0, 'front', undefined, .4], R: [.3, .62, 'relax', 0, 'front', undefined, .4] }, NTIPP = { L: [.42, .3, 'handy', 0, 'front', undefined, .5], R: [.2, .4, 'relax', 0, 'front', undefined, .5] }, NLIEGT = { L: [.42, .6, 'handy', 0, 'front', undefined, .55], R: NRUHE.R };
  const TIPP = { L: [.16, .42, 'handy', 0, 'front', undefined, .5], R: [.14, .46, 'relax', .03, 'front', undefined, .46] };   // Handy vor der Brust, der andere Daumen tippt
  const staub = (k, n = 26) => H.staub(k, [.2, 1.9], [-3.4, .2], [.4, 2.2], n);
  // Toepfe liegen ab Einstellung 8 bis zum Schluss an denselben Stellen
  const TOPF = [[.36, -.4, 1, undefined], [.6, -.52, .86, '#4f86b8'], [.92, -.62, 1.14, '#e0a83e']], toepfe = k => { for (const [x, y, q, farbe] of TOPF) k.prop('c11_topf', { welt: [x, y], s: q, farbe, breit: .2 }); };
  // Radio auf dem Hocker: steht in jeder Schnitt-Einstellung, an ab „Musik". 400 Einheiten = 1 m
  P.reg('c11_radio', (c, o, t) => { const { shape, line, ell, rr } = T, a = o.an ? Math.abs(Math.sin(t * 7.8)) : 0; for (const d of [-1, 1]) { line(c, [[d * 40, -172], [d * 54, 0]], 24); line(c, [[d * 40, -172], [d * 54, 0]], 12, '#b9783f'); } shape(c, rr(-66, -188, 132, 22, 6), '#c98746', { lw: 7, shW: 8 });
    c.translate(0, -188); c.scale(1 + a * .03, 1 - a * .04); line(c, [[34, -92], [66, -168]], 9); line(c, [[34, -92], [66, -168]], 4, '#c9ced9'); shape(c, rr(-62, -96, 124, 96, 12), '#3f8f86', { lw: 8, shW: 16 }); shape(c, ell(-26, -44, 26 + a * 3, 26 + a * 3), '#f3e6cc', { lw: 6, sh: false }); shape(c, ell(-26, -44, 9 + a * 4, 9 + a * 4), '#5b5468', { lw: 4, sh: false }); shape(c, rr(12, -80, 40, 20, 3), o.an ? '#ffe08a' : '#8d8794', { lw: 5, sh: false }); for (const x of [20, 42]) shape(c, ell(x, -32, 8), '#f0b92e', { lw: 4, sh: false });
    if (o.an) for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; c.save(); c.globalAlpha *= Math.sin(Math.PI * u); c.translate(-10 + i * 26 + Math.sin(t * 3 + i) * 10, -110 - u * 120); shape(c, ell(0, 0, 11, 8, -.3), '#3a3150', { lw: 3, sh: false }); line(c, [[9, -2], [9, -34], [22, -28]], 5, '#3a3150'); c.restore(); } });
  const STAPEL = [1.86, -1.32, .27];                                        // Topfstapel wartet auf dem Karton
  const stapel = k => { k.prop('c11_topf2', { welt: STAPEL, breit: .2 }); k.prop('c11_topf', { welt: [STAPEL[0], STAPEL[1], STAPEL[2] + .24], s: .8 }); };
  // Nils' Faust an der Tuer: q = 0 Hand haengt, 1 Faust vor dem Blatt. Die Hand laeuft auf einem Weg in der Welt, sonst klappt der Arm unterwegs um
  const nfaust = (k, q, zu = .05) => { const g = T.clamp(q), m = (a, b) => a + (b - a) * g; return { arms: 'klopfen_anR', klopfen: [], abstand: 0, greif: { R: { welt: [m(-.56, -.072 - zu), m(-.3, 0), m(.66, HZ + .1) + Math.sin(g * Math.PI) * .02], k: 1 } } }; };
  const radio = (k, an) => { tuerkante(k); k.prop('c11_radio', { welt: [-1.78, -.3], an, breit: .22 }); };
  // Die Zimmerseite des Tuerblatts ist in der Schnittkulisse stellenweise tiefschwarz (kein Licht): nur diese Bildpunkte bekommen das dunkle Gruen des Blatts. Vor den Figuren aufrufen
  const tuerkante = k => { const c = k.ctx; if (c.canvas.width < 100) return; const m = c.getTransform(), L = [[-.072, .02], [-.1, .02], [-.072, -.92], [-.1, -.92]].map(([x, y]) => { const q = k.p3(x, y, 1); return q.x * m.a + m.e; }).filter(isFinite), x0 = Math.max(0, Math.floor(Math.min(...L)) - 12), x1 = Math.min(c.canvas.width, Math.ceil(Math.max(...L)) + 12); if (x1 - x0 < 2) return;
    const d = c.getImageData(x0, 0, x1 - x0, c.canvas.height), a = d.data; for (let i = 0; i < a.length; i += 4) { const h = Math.max(a[i], a[i + 1], a[i + 2]); if (h < 46) { const u = 1 - h / 46; a[i] += (74 - a[i]) * u; a[i + 1] += (96 - a[i + 1]) * u; a[i + 2] += (58 - a[i + 2]) * u; } } c.putImageData(d, x0, 0); };
  // Handy gross in DUs rechter Hand: Finger liegen links um den Rand, der Daumen kommt von rechts unten ueber den Schirm und tippt zu den Zeiten tipp
  const chat = (k, liste, o = {}) => { const c = k.ctx, { tipp = [], ...r } = o, Z = 1.42, HAUT = '#e8b28a', q = Math.max(0, ...tipp.map(t => Math.max(0, 1 - Math.abs(k.t - t) / .09))); c.save(); c.translate(960, 20 + Math.sin(k.t * 1.7) * 3); c.scale(Z, Z); c.translate(-960, -170); H.chat(k, liste, r);
    k.draw(g => { g.translate(960, 540); g.rotate((r.kipp || 0) * Math.PI / 180); g.translate(-960, -540); g.lineCap = g.lineJoin = 'round'; const strang = (P, w, f) => { for (const [b, col] of [[w + 13, '#2a1a5e'], [w, f]]) { g.beginPath(); g.moveTo(...P[0]); g.quadraticCurveTo(...P[1], ...P[2]); g.lineWidth = b; g.strokeStyle = col; g.stroke(); } };
      for (const y of [560, 640, 718]) strang([[520, y + 26], [556, y + 4], [590, y + 2]], 58, HAUT);
      const x = 1236 - q * 14, y = 762 - q * 16; strang([[1500, 1010], [1370, 850], [x, y]], 92, HAUT); g.beginPath(); g.ellipse(x - 8, y - 8, 30, 21, .75, 0, 7); g.fillStyle = '#f7d3b4'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#b57a58'; g.stroke(); }); c.restore(); };
  const schnittstaub = k => H.staub(k, [-2.6, 1.9], [-1.4, -.2], [.4, 2.2], 34);
  const sitzDU = (k, o) => du(k, [.4, -.76], { blick: 0, legs: 'sitfloor', ...o }), sitzNILS = (k, o) => nils(k, [-.52, -.76], { blick: 224, legs: 'sitfloor', ...o });

  // 1 DU von hinten vor der Tuer · Arme haengen, rechte Hand hebt sich bei „hebst" · Kopf auf Hoehe des Schilds · neu: die Hand · Raumklang Flur, Uhr, eine Diele · Holzmaserung, Lichtspalt mit Staub
  S(1, 'e11_flur_ak', FL, k => {
    k.weg([0, .9, 'sanft']); k.hand(3, .8); k.schaerfe(3.4, 3); k.mood('keine'); k.sfx('hall', 0, 1, { was: 'flur' }); k.sfx('raum', 0, .8, { was: 'r_flur' }); k.sfx('r_uhr', 0, .4, { dist: 5 }); k.sfx('diele', .35, .5);
    const h = k.w('hebst'), t = C.nilstuer(k);
    t.figur('du', { welt: [[0, .86, -.42], [.7, .62, -.42, 'sanft']], blick: 180, ruhig: true, sp: { aermel: 3 }, legs: [[0, 'walk'], [.7, 'stand']], arms: [[0, 'down'], [h - .1, 'klopfen_anL']], klopfen: [], greif: { L: { welt: [TX, .06, HZ + .04], k: [[h - .1, 0], [h + .3, 1]] } }, abstand: [[h, 0], [h + .3, 10], [h + .7, 6]], emo: 'neutral', look: [0, -.2] }); t.davor(); C.karton(k); C.kluft(k); staub(k);
  });

  // 2 LEITBILD Faust: Tuerblatt rechts, Faust von links, Luecke in der Mitte · DUs Auge unscharf links oben · die Faust kommt naeher, bleibt stehen, ein Finger zuckt · Stille, Atem
  S([1, 'Hand'], 'e11_flur_ak', f('ak_c_faust'), k => {
    const z = k.w('Zwei'); k.weg([0, 1, 'lin']); k.hand(2.5, .7); k.sfx('atem', z + 1.3, .5, { dist: 1.5 }); k.sfx('stoff', .05, .4);
    const t = C.nilstuer(k, { spalt: 0 });
    t.figur('du', { welt: [.6, .04], blick: 180, ruhig: true, sp: { aermel: 3 }, arms: 'klopfen_anL', klopfen: [], greif: { L: [TX + .14, .1, HZ + .04] }, abstand: [[0, 11], [z - .1, 4.5, 'sanft'], [z + .35, 2], [k.d - 1.1, 2], [k.d - .6, 1.5], [k.d, 2.1]], emo: [[0, 'neutral'], [z + .5, 'worried']], look: [[0, .1, 0], [z + 1.2, .1, 0], [z + 1.35, -.1, .25], [z + 2.1, .1, 0]] }); t.davor();
  });

  // 3 DU uebt lautlos, die bunte Faust bleibt die ganze Zeit vor der Tuer · nur Gesicht, Schultern und die freie Hand reden: Kinn hoch, Handflaeche, bei „Hallo" kleines Winken, dann sinkt alles zusammen · Mund bleibt zu · Flur in der Tiefe
  S(2, 'e11_flur_ak', f('ak_c_gesicht'), k => {
    const n = k.w('nach'), h = k.w('Hallo'), F = [.3, .3, 'klopfen', 0, 'front', undefined, .8]; k.weg([0, 1, 'sanft']); k.hand(3, .8); k.schaerfe(1.5, 5); k.sfx('stoff', .5, .3); k.sfx('stoff', h, .35); C.nilstuer(k).davor(); stapel(k);
    du(k, [.7, -.08], { blick: 158, kopf: -12, talk: false, klopfen: { L: [] }, abstand: 3, greif: { L: [TX + .04, .02, HZ] }, arms: [[0, { L: F, R: [.2, .92, 'relax'] }], [.4, { L: F, R: [.5, .42, 'palm', 0, 'front'] }], [n, { L: F, R: [.62, .3, 'palm', 0, 'front'] }], [h - .12, { L: F, R: [.66, -.02, 'open', .07, 'front'] }], [h + .6, { L: F, R: [.2, .92, 'relax'] }]], emo: [[0, 'neutral'], [.4, 'think'], [n, 'confused'], [h - .05, 'smile'], [h + .45, 'deadpan'], [h + .8, 'sad']], tilt: [[0, 0], [.5, 5], [n + .2, -6], [h, 4], [h + .7, 0]], lean: [[0, 0], [.5, -3], [n, 2], [h + .45, 0], [h + .9, 5]], look: [[0, 0, 0], [n, 0, 0], [n + .15, .5, .3], [h - .1, 0, 0], [h + .45, 0, .5]] }); staub(k);
  });

  // 4 SCHNITT: Kamera faehrt durch die Wand zu Nils · beide stehen gleich · er in Kluft, von halb hinten, hebt bei „Hand" langsam die Faust · neu: die ganze andere Seite · Raum wird anders, Uhr weiter
  S(3, 'e11_flur_s', f('s_zuihm'), k => {
    const h = k.w('Hand'); k.weg([[0, 0], [.9, .05, 'lin'], [k.w('=So') + .3, .9, 'sanft'], [k.d, 1, 'lin']]); k.hand(2.5, .7); k.sfx('stoff', h - .1, .4, { dist: 2.5 });
    radio(k, 0); stapel(k); du(k, [.6, -.3], { blick: 180, arms: 'klopfen_anL', klopfen: [], greif: { L: [-.028, 0, HZ] }, abstand: [[0, 2], [1.6, 2], [1.8, 2.8], [2.1, 1.7], [k.d, 2.2]], emo: 'worried', look: [[0, 0, 0], [1.9, 0, 0], [2.05, -.2, .4], [2.9, 0, 0]] });
    nils(k, [-.68, -.3], { blick: [[0, -84], [1.2, -84], [2.4, -56]], ...nfaust(k, k.kf([[0, 0], [h - .75, 0], [h + .15, 1]])), emo: [[0, 'neutral'], [h - 1.1, 'worried']], look: [[0, 0, .4], [h - .8, 0, .4], [h - .55, 0, 0]] }); schnittstaub(k);
  });

  // 5 Ganz nah auf das Tuerblatt im Schnitt: zwei Faeuste, links die kleine mit bunten Streifen, rechts die grosse mit bunten Fingern, je zwei Zentimeter · beide zittern leicht · Stille
  S([3, 'Hand'], 'e11_flur_s', f('s_c_faeuste', { off: .42 }), k => {
    k.weg([0, .9, 'lin']); k.hand(2, .6); k.sfx('stille', 0, 1, { dauer: k.d }); k.sfx('atem', .7, .4, { dist: 1.5 });
    du(k, [.5, -.3], { blick: 180, arms: 'klopfen_anL', klopfen: [], greif: { L: [-.028, 0, HZ] }, abstand: [[0, 1], [.8, 1.4], [1.5, .8]], emo: 'worried' });
    nils(k, [-.68, -.3], { arms: 'klopfen_anR', klopfen: [], greif: { R: [-.072, 0, HZ + .1] }, abstand: [[0, 5], [.55, 3], [1.4, 3.3]], emo: 'worried' });
  });

  // 6 Beide lassen die Hand im selben Moment sinken, keiner weiss es · Schultern fallen, Blick zu Boden, einmal ausatmen · Stoff
  S(4, 'e11_flur_s', f('s_nah'), k => {
    const w = k.w('nimmst') - .05, e = k.w('runter') + .35; k.weg([.95, .2, 'sanft']); k.hand(2.5, .7); k.sfx('stoff', w + .1, .4); k.sfx('atem', e, .4, { dist: 2.5 });
    const arm = () => [[0, 'klopfen_anL'], [w + .45, 'down']], g = (S, z) => ({ [S]: { welt: [S === 'L' ? -.028 : -.072, 0, z], k: [[w + .1, 1], [w + 1, 0]] } });
    radio(k, 0); stapel(k); du(k, [.6, -.3], { blick: 180, arms: arm('L'), klopfen: [], greif: g('L', HZ), abstand: [[w - .05, 2], [w + .3, 5], [w + .8, 0]], emo: [[0, 'worried'], [e, 'sad']], look: [[0, 0, 0], [w + .3, 0, 0], [w + .5, 0, .7]], lean: [[w, 0], [e, 4]], pitch: [[w + .2, 0], [e, .35]] });
    nils(k, [-.68, -.3], { ...nfaust(k, k.kf([[0, 1], [w + .35, 1], [w + 1.05, 0]]), .03), emo: [[0, 'worried'], [e, 'sad']], look: [[0, 0, 0], [w + .35, 0, 0], [w + .55, 0, .7]], lean: [[w, 0], [e + .1, 4]], pitch: [[w + .25, 0], [e + .1, .35]] }); schnittstaub(k);
  });

  // 7 DU raeuspert sich: Faust vor den Mund, zu laut, horcht mit schiefem Kopf · Blick zur Tuer · Flur
  S(5, 'e11_flur_ak', f('ak_c_gesicht'), k => {
    const r = k.w('räusperst') + .1; k.weg([.2, .7, 'lin']); k.hand(3.5, 1); k.schaerfe(1.5, 5); k.sfx('raeuspern', r, 1, { dist: 1.5 }); C.nilstuer(k).davor(); stapel(k);
    du(k, [.72, -.1], { zu: [-.05, .3], talk: false, arms: [[0, 'down'], [.12, { L: [.02, -.36, 'fist', 0, 'front', undefined, .6], R: [.2, .92, 'relax'] }], [r + 1.0, 'down']], emo: [[0, 'determined'], [r + .85, 'curious']], look: [[0, 0, 0], [r + 1.35, 0, 0], [r + 1.5, -.9, .6]], tilt: [[r + .8, 0], [r + 1.15, 12]], lean: [[0, 0], [r - .1, -4], [r + .1, 5], [r + .35, 0], [r + .5, 5], [r + .75, 0], [r + 1.1, 6]], squash: [[r - .02, 0], [r + .08, .04], [r + .25, 0], [r + .48, .04], [r + .7, 0]] }); staub(k);
  });

  // 8 Toepfe: DU haelt drei Toepfe, laesst den ersten mit Blick zur Tuer los, wartet, dann die beiden anderen · unbewegtes Gesicht · echte Fallzeit aus der Hoehe der Haende (40 bis 50 cm), kippeln aus · Metall auf Holz
  S([5, 'lässt'], 'e11_flur_ak', f('ak_c_topf'), k => {
    const g = 9.81, H1 = .41, F = Math.sqrt(2 * H1 / g), a = k.w('fallen') - .12, b = k.w('noch') - .05, c2 = k.w('zwei') + .02; k.weg([0, .8, 'lin']); k.hand(3, .9);
    for (const [q, v] of [[a, 1], [b, .85], [c2, .95]]) { k.sfx('topf', q + F, v, { dist: 2, halbton: q === b ? 3 : q === c2 ? -2 : 0 }); k.shake(q + F, .22, 6); }
    const t = C.nilstuer(k); C.kluft(k); const X = .62, Y = -.2;
    const griff = { griff: 'kraft', bei: [0, 18], lage: 'steht' }, hold = {}; if (k.t < a) hold.L = { p: 'c11_topf', an: [-58, -38], ...griff }; if (k.t < c2) hold.R = { p: 'c11_topf2', an: [-66, -44], leer: k.t >= b, ...griff };
    t.figur('du', { welt: [X, Y], blick: [[0, 200], [a + .2, 200]], kopf: [[0, 0], [a + .5, 0], [a + .75, -14], [c2 + .5, -14]], ruhig: true, talk: false, sp: { aermel: 3 }, arms: [[0, { L: [.3, .02, 'griff', 0, 'front', undefined, .8], R: [.46, .06, 'griff', 0, 'front', undefined, .3] }], [a - .09, { L: [.3, .0, 'open', 0, 'front', undefined, .8], R: [.46, .06, 'griff', 0, 'front', undefined, .3] }], [b + .02, { L: [.4, .7, 'relax'], R: [.46, .06, 'griff', 0, 'front', undefined, .3] }], [c2 - .09, { L: [.4, .7, 'relax'], R: [.5, .02, 'open', 0, 'front', undefined, .3] }], [c2 + .6, 'down']], hold, emo: 'deadpan', look: [[0, 0, 0], [a + F + .25, 0, 0]], noblink: 1 }); t.davor();
    if (k.t >= a) C.topf(k, [[a, .4, -.22], [a + F, .36, -.4, 'lin']], a, H1, { s: 1, dreh: 34, liegt: 0 }); if (k.t >= b) C.topf(k, [[b, .46, -.3], [b + F, .6, -.52, 'lin']], b, H1 + .06, { s: .86, farbe: '#4f86b8', dreh: -26 }); if (k.t >= c2) C.topf(k, [[c2, .46, -.3], [c2 + F, .92, -.62, 'lin']], c2, H1 - .03, { s: 1.14, farbe: '#e0a83e', dreh: 18, kipp: 20 }); staub(k);
  });

  // 9 Totale im Schnitt: links DU zwischen drei Toepfen, horcht · rechts drueckt Nils im selben Moment aufs Radio, Noten steigen auf · Licht und Lichterkette wackeln im Takt · Musik dumpf
  S([5, 'Drinnen'], 'e11_flur_s', f('s_tot'), k => {
    const m = k.w('Musik') - .05; k.weg([.1, .75, 'lin']); k.hand(2.5, .8); k.sfx('m_verspielt2', m, .55, { dumpf: .7, dauer: 1.6 }); k.sfx('plopp', m - .04, .3, { dumpf: .5 });
    radio(k, k.t > m); toepfe(k);
    du(k, [.62, -.2], { blick: 180, arms: 'hipsL', emo: [[0, 'curious'], [m + .25, 'annoyed']], lean: [[0, 4], [m + .15, 4], [m + .45, -2]], look: [0, 0] });
    nils(k, [-1.2, -.38], { blick: 216, arms: [[0, { L: [.2, .9, 'relax'], R: [.2, .9, 'relax'] }], [m - .35, { L: [.5, .4, 'point', 0, 'front', undefined, .5], R: [.2, .9, 'relax'] }], [m + .5, { L: [.2, .9, 'relax'], R: [.2, .9, 'relax'] }]], greif: { L: { welt: [-1.68, -.3, .68], k: [[m - .3, 0], [m - .02, 1], [m + .3, 1], [m + .6, 0]] } }, lean: [[m - .3, 0], [m, 7], [m + .6, 0]] });
    const tk = k.t - m; if (tk > 0) C.warm(k, .3 + .34 * Math.abs(Math.sin(tk * 7.8)), 1430, 200, 760); schnittstaub(k);
  });

  // 10 Ruecken an Ruecken an derselben Wand · DU tippt, Nils' Handy liegt neben ihm auf dem Boden, leuchtet und brummt, er greift danach · Tippen, Brummen
  S(6, 'e11_flur_s', f('s_c_boden'), k => {
    const h = k.w('Hi'), nimm = h + .62; k.weg([.98, .62, 'lin']); k.hand(2.5, .7); k.sfx('tippen', .25, .5); k.sfx('vibriert', h + .3, .5, { dumpf: .5, dist: 2.5 }); radio(k, 0);
    sitzDU(k, { arms: TIPP, hold: { L: HANDY }, emo: [[0, 'neutral'], [h, 'think']], look: [0, .6], pitch: .3 }); toepfe(k);
    const zi = k.t > h + .3 && k.t < nimm ? Math.sin(k.t * 90) * .003 : 0;
    sitzNILS(k, { arms: [[0, NRUHE], [h + .34, { L: [.5, .7, 'relax', 0, 'front', undefined, .5], R: NRUHE.R }], [nimm + .1, NTIPP]], greif: { L: { welt: [-.8, -.62, .05], k: [[h + .34, 0], [nimm, 1], [nimm + .1, 1], [nimm + .5, 0]] } }, hold: k.t >= nimm ? { L: { ...HANDYN, s: k.kf([[nimm, .74], [nimm + .45, 1]]), rot: k.kf([[nimm, 10], [nimm + .45, -14]]) } } : {}, lean: [[h + .3, 0], [nimm, 5], [nimm + .5, 0]], emo: 'sad', kopf: [[0, 0], [h + .3, 0], [h + .5, -16]], pitch: [[h + .3, .1], [h + .5, .35]] });
    if (k.t < nimm) k.prop('handy', { welt: [-.8 + zi, -.62], rot: 82, seite: 'schirm', schirm: k.t > h + .3 ? '#cfeaff' : '#39405c', breit: .1, zeigt: k.t > h + .3 ? undefined : c => { c.fillStyle = '#39405c'; c.fillRect(0, 0, 40, 80); } }); schnittstaub(k);
  });

  // 11 Handybild: Hi. steht da, die drei Punkte kommen · Display atmet leicht
  S(7, 'e11_flur_ak', f('ak_c_sitz'), k => { k.weg([0, .3, 'lin']); k.hand(4, .8); k.schaerfe(.1, 14); k.sfx('plopp', k.w('Drei') - .02, .4); k.sfx('tippen', .1, .3, { dumpf: .8 });
    C.nilstuer(k).davor(); C.kluft(k); chat(k, [{ von: 'du', t: -1, text: 'Hi.' }], { kipp: -3 + Math.sin(k.t * .8) * .6, tippt: [[k.w('Drei') - .05, 9]], tipp: [.12] });
  });

  // 12 Nils nah am Boden, halb von hinten: tippt, haelt inne, loescht, tippt wieder, laesst den Kopf an die Wand fallen · Daumen schnell, dann Pause · Tippen
  S([7, 'Nils', 2], 'e11_flur_s', f('s_c_nils'), k => {
    k.weg([0, 1, 'lin']); k.hand(3, .8); k.sfx('tippen', .1, .55, { dist: 1.5 }); k.sfx('tippen', .85, .5, { dist: 1.5 });
    radio(k, 0); sitzNILS(k, { blick: 226, arms: { L: [.42, .26, 'handy', 0, 'front', undefined, .5], R: NTIPP.R }, kopf: [[0, -14], [.55, -14], [.68, 0], [.9, -14]], hold: { L: { ...HANDYN, rot: -6, s: 1.25, zeigt: (c, w, h) => { const l = k.kf([[0, 3], [.55, 19, 'lin'], [.62, 19], [.86, 0, 'lin'], [.95, 0], [1.4, 13, 'lin']]); c.fillStyle = '#eef0f6'; c.fillRect(0, 0, w, h); c.fillStyle = '#4db4ff'; c.fillRect(w - 13, 4, 10, 6); c.fillStyle = '#ffffff'; c.fillRect(2, 13, w - 4, 10); c.fillStyle = '#2a2540'; c.fillRect(4, 16, l, 3.6); if (k.t % .5 < .28) c.fillRect(5 + l, 14.4, 1.6, 7); const tp = k.t > .55 && k.t < .66 || k.t > .86 && k.t < .95 ? 0 : Math.abs(Math.sin(k.t * 17)) * 5; c.fillStyle = '#e7b083'; c.strokeStyle = '#8a5a4a'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(w - 3, 34 - tp, 5.5, 10, -.5, 0, 7); c.fill(); c.stroke(); } } }, emo: [[0, 'determined'], [.6, 'worried'], [1.0, 'determined']], look: [[0, 0, .7], [.55, 0, .7], [.68, .3, -.3], [.85, 0, .7]], pitch: [[0, .35], [.55, .35], [.7, -.1], [.95, .35]] }); schnittstaub(k);
  });

  // 13 DU am Boden neben der Tuer: starrt aufs Handy, setzt sich auf, haelt es mit beiden Haenden naeher ans Gesicht · Lichtspalt neben ihm · neu: der Koerper richtet sich auf
  S([7, 'sehr'], 'e11_flur_ak', f('ak_c_sitz'), k => {
    k.weg([.1, .8, 'sanft']); k.hand(3, .8); const t = C.nilstuer(k); t.davor(); C.kluft(k); toepfe(k); const nah = { L: [.12, .12, 'handy', 0, 'front', undefined, .5], R: [.3, .62, 'relax', 0, 'front', undefined, .4] };
    du(k, [.31, -.76], { blick: -12, legs: 'sitfloor', arms: [[0, TIPP], [.45, nah]], hold: { L: HANDY }, emo: [[0, 'neutral'], [.4, 'curious'], [1.1, 'happy']], look: [0, .5], lean: [[0, -5], [.35, -5], [.8, 4]], squash: [[0, .05], [.35, .05], [.75, -.02]], pitch: [[0, .3], [.8, .12]] }); staub(k);
  });

  // 14 Handybild: Punkte, dann „Was." mit Brummen
  S(8, 'e11_flur_ak', f('ak_c_sitz'), k => { const w = k.w('Was') - .04; k.weg([.3, .5, 'lin']); k.hand(4, .8); k.schaerfe(.1, 14); k.sfx('vibriert', w, .6, { dist: 1.5 }); k.sfx('plopp', w, .4);
    C.nilstuer(k).davor(); C.kluft(k); chat(k, [{ von: 'du', t: -1, text: 'Hi.' }, { von: 'nils', t: w, text: 'Was.' }], { kipp: -3 + Math.sin(k.t * .8) * .6, tippt: [[-1, w - .12]] });
  });

  // 15 DUs Gesicht: die Freude geht langsam weg, erst die Augen, dann der Mund
  S([8, 'Was'], 'e11_flur_ak', f('ak_c_sitz', { off: .62 }), k => {
    k.weg([.8, 1, 'lin']); k.cam([[0, 960, 500, 1.12], [k.d, 960, 495, 1.18]]); k.hand(2.5, .7); const t = C.nilstuer(k); t.davor(); C.kluft(k); toepfe(k);
    du(k, [.31, -.76], { blick: -12, legs: 'sitfloor', talk: false, arms: { L: [.12, .2, 'handy', 0, 'front', undefined, .5], R: [.3, .62, 'relax', 0, 'front', undefined, .4] }, hold: { L: HANDY }, emo: [[0, 'happy'], [.3, 'neutral'], [.75, 'sad']], look: [[0, 0, .5], [.5, 0, .5], [.62, .55, .1]], lean: [[0, 4], [.5, 4], [1, -2]], pitch: .12 }); staub(k);
  });

  // 16 Handybild: DU schreibt Nix. · gesendet
  S(9, 'e11_flur_ak', f('ak_c_sitz'), k => { const w = k.w('Nix') - .04; k.weg([.5, .7, 'lin']); k.hand(4, .8); k.schaerfe(.1, 14); k.sfx('tippen', .1, .5, { dist: 1.5 }); k.sfx('plopp', w, .4);
    C.nilstuer(k).davor(); C.kluft(k); chat(k, [{ von: 'du', t: -1, text: 'Hi.' }, { von: 'nils', t: -1, text: 'Was.' }, { von: 'du', t: w, text: 'Nix.' }], { tipp: [w - .62, w - .44, w - .26, w - .04], kipp: -3 + Math.sin(k.t * .8) * .6 });
  });

  // 17 Beide an derselben Wand: DUs Handy sinkt, bei Nils leuchtet es, seins sinkt auch, beide Koepfe lehnen sich zurueck an dieselbe Stelle · Kamera zieht langsam weg · am Ende nur die Uhr
  S([9, 'Nix'], 'e11_flur_s', f('s_c_boden', { off: .58 }), k => {
    const s = .3; k.weg([.75, .1, 'sanft']); k.hand(2, .6); k.sfx('vibriert', .05, .4, { dumpf: .5, dist: 2.5 }); k.sfx('stoff', s, .3); k.sfx('stille', .3, 1, { dauer: 1.6 }); k.sfx('r_uhr', .1, .5, { dist: 4 }); radio(k, 0);
    sitzDU(k, { arms: [[0, TIPP], [s, { L: [.3, .6, 'handy', 0, 'front', undefined, .5], R: [.3, .62, 'relax', 0, 'front', undefined, .4] }]], hold: { L: HANDY }, emo: [[0, 'deadpan'], [s, 'sad']], look: [[0, 0, .7], [s, 0, .7], [s + .35, 0, -.3]], pitch: [[0, .3], [s + .1, .3], [s + .75, -.5]], lean: [[s, 2], [s + .75, -7]] }); toepfe(k);
    sitzNILS(k, { arms: [[0, NTIPP], [s + .45, NLIEGT]], hold: { L: HANDYN }, emo: 'sad', kopf: [[0, -16], [s + .4, -16], [s + .9, 0]], pitch: [[0, .35], [s + .45, .35], [s + 1.05, -.5]], lean: [[s + .4, 2], [s + 1.05, -7]] }); schnittstaub(k);
  });
};
