// 22 abgemacht (Teil C). Trocken: Becker zeigt nach oben, Papa sieht auf ihre Schuhe. Danach still: Er haelt sich an etwas, das nur DU und er wissen.
// ANSCHLUSS fuer 21 (wird danach gebaut) und 25:
//   PAPA steht bei (-7.7, -7.4), Theke im Ruecken, Koerper zu BECKER (-7.55, -5.9). Schirm tief 1.12 im Profil, .98 von vorn (nie Augen), Pflaster auf der Nase, Kopf gesenkt, Blick auf Schuhe.
//   LIDER gesenkt: emo 'papa_still' (hier angelegt: Augen zu, Mund gerade) oder 'calm' (Laecheln), dann sieht man auch beim Reden kein Auge unter dem Schirm, und das Pflaster bleibt frei.
//   BROETCHEN fest_brot mit biss: 1 in hold.L = im Bild links, wenn er zu uns schaut = seine rechte Hand, vor der Brust (BROT). Es bleibt bis zum Ende in dieser Hand.
//   ARMBANDUHR am anderen Handgelenk (R), zeigt neun Uhr wie die Kirchturmuhr. Der andere Arm haengt sonst locker.
//   BAER (3 m, ohne Schnur) treibt ueber dem Mais nach links (zur Maschine hin): Zeile 3 bei (-6.3, 17), Kapitelende (-9.5, 18), Fuesse 3.1 m hoch (FE.baer); Papa sieht ihn nie. Die Leute sitzen und tuscheln.
module.exports = (S, X) => {
  const H = require('./_h')(X), FE = require('./_fest')(X, H), { P, shape, line, ell, rr, smooth, rnd, clamp } = X, { gl, mix } = H, { BUILDS } = require('../../engine/rig.js'), C = require('../cast.js');
  const FA = n => ({ fahrt: 'festplatz_' + n, amb: [1, .94, .86] }), PA = [-7.7, -7.4], BE = [-7.55, -5.9], TIEF = 1.12;
  const BROT = [.16, .36, 'grip', 0, 'front', undefined, .62], LOCKER = [.22, .92, 'relax'], HAELT = { L: BROT, R: LOCKER }, HOCH = [.16, .22, 'grip', 0, 'front', undefined, .66];
  X.EMO.papa_still = { eyes: 'closed', brow: [0, 0], mouth: 'flat' }; // Lider gesenkt, Mund gerade
  const papa = (k, o = {}) => { const { kipp = 0, ...r } = o; return FE.papa(k, { welt: PA, zu: r.blick === undefined ? BE : undefined, tief: TIEF, hold: { L: { p: 'fest_brot', biss: 1, kipp: H.wert(k, kipp) } }, arms: HAELT, pitch: .7, look: [0, 1], emo: 'papa_still', ...r }); };
  const BA = BUILDS[C.becker.build].arm, becker = (k, o = {}) => { const { lang = 0, ...r } = o, l = 1 + .4 * H.wert(k, lang); return H.A(k, 'becker', BE, { zu: r.blick === undefined ? PA : undefined, emo: 'curious', sp: { dims: { arm: BA.map(q => q * l) } }, ...r }); }; // lang 0..1: Arm streckt sich beim Zeigen
  const baer = (k, o = {}) => FE.baer(k, { welt: [-6.3 - .28 * k.t, 17], h: 3, heb: 3.1 + .12 * Math.sin(k.t * 1.3), kipp: 4 * Math.sin(k.t * .9), ...o });
  // Die Leute: immer zwei stecken die Koepfe zusammen, der Rest sieht zum Baeren
  const leute = (k, o = {}) => FE.menge(k, { schau: [-7, 17], hoch: .25, emo: p => p.q > .6 ? 'curious' : p.q2 > .5 ? 'neutral' : 'worried', extra: (p, t) => { if (p.q3 > .55) return {}; const d = p.i % 2 ? -1 : 1; return { kopf: d * (52 + 8 * Math.sin(t * 1.3 + p.q * 6)), lean: d * (7 + 2 * Math.sin(t * 1.7 + p.q2 * 6)), pitch: -.1 * Math.sin(t * 4 + p.q * 5), ...(p.q2 > .6 ? { arms: 'mouth' } : {}) }; }, ...o });
  const platz = (k, laut = .16) => { k.sfx('r_menge', 0, laut, { dauer: k.d }); k.sfx('r_grillen', 0, .35, { dauer: k.d }); };

  // ===== Z1 =====
  // 1 Koerper: Becker kommt die letzten Schritte angelaufen, bleibt stehen, dreht sich halb zum Mais; Papa kaut, dreht sich nicht · Haende: ihr Arm schiesst schraeg nach oben hinten; seine haelt das Broetchen · Gesicht: sie fassungslos, er Schirm, Blick auf ihre Schuhe
  //   neu: Fingerzeig · Geraeusche: Schritte im Gras, Kauen, Stoff
  S(1, 'festplatz_c', FA('c_zwei'), k => { const h = k.w('Haben'), d = k.w('oben') - .22; k.weg([0, 1, 'lin']); k.hand(3); platz(k); k.sfx('tuscheln', 0, .35, { dauer: k.d }); k.sfx('schritte_gras', 0, .55, { dauer: 1.0 }); k.sfx('munch', .1, .35, { dauer: .9 }); k.sfx('stoff', d - .15, .4);
    leute(k); papa(k, { squash: k.t < 1.5 ? .012 * Math.sin(k.t * 13) : 0, kipp: 3 * Math.sin(k.t * 1.6), pitch: [[0, .6], [1.0, .6], [1.5, .85]] });
    becker(k, { welt: [[0, -7.35, -4.85], [.95, ...BE, 'aus']], blick: [[d - .4, -92], [d + .3, 2]], kopf: [[d - .4, 0], [d + .15, 34], [d + .3, 34], [d + .68, -56]], lang: [[d - .2, 0], [d + .15, 1]], legs: [[0, 'walk'], [.95, 'stand']], emo: [[0, 'surprised'], [d + .3, 'curious']], lean: [[h, 4], [d, -4]], arms: [[0, 'walk'], [.95, { L: [.42, .52, 'palm'], R: [.42, .55, 'palm'] }], [d - .15, { L: [.34, .5, 'palm'], R: [.72, -.66, 'point'] }]] }); FE.weiss(k, .1, { von: [2100, -100], r: 1500 }); FE.lichter(k, 24); });
  // ===== Z2 =====
  // 2 Koerper: Papa ueber Beckers Schulter, ruehrt sich kaum · Haende: Broetchen vor der Brust · Gesicht: Mund spricht zu ihren Schuhen · neu: hinten stecken die Leute die Koepfe zusammen · Geraeusche: Tuscheln
  S(2, 'festplatz_c', FA('c_papag'), k => { k.weg([0, .7, 'lin']); k.hand(3); platz(k, .22);
    leute(k); papa(k, { tief: .98, blick: 62, tilt: [[0, 0], [.6, 4]], kipp: [[.3, 0], [.8, -10]] }); becker(k, { welt: [-7.95, -5.8], emo: 'surprised', arms: { L: LOCKER, R: LOCKER }, weich: 3.5 }); FE.lichter(k, 20); });
  // ===== Z3 =====
  // 3 Koerper: Becker reisst beide Arme hoch, wippt auf den Zehen · Haende: beide zeigen zum Baeren · Gesicht: empoert, Mund gross · neu: man sieht, wohin alle gucken: der Baer treibt winkend ueber dem Mais · Geraeusche: Stoff, Leuchten leise
  S(3, 'festplatz_c', FA('c_becker'), k => { const d = k.w('da'); k.weg([0, .8, 'lin']); k.hand(4); platz(k); k.sfx('stoff', .05, .45); k.sfx('leuchten', 0, .14, { dauer: k.d });
    baer(k); becker(k, { emo: 'shocked', lang: [[0, .5], [d, 1]], blick: [[d - .1, -80], [d + .5, -50]], squash: [[0, .03], [.25, -.03], [.8, 0]], lean: [[0, -3], [d, 5]], arms: [[0, { L: [.7, -.3, 'palm'], R: [.7, -.3, 'palm'] }], [d - .1, { L: [.62, -.5, 'palm'], R: [.74, -.7, 'point'] }]] }); papa(k, { blick: 98, weich: 3.5 }); FE.lichter(k, 20); });
  // ===== Z4 =====
  // 4 Koerper: Papa richtet sich ein kleines Stueck auf, atmet aus · Haende: Broetchen still vor der Brust, ein kleiner Ruck auf "abgemacht" · Gesicht: ganz ruhig, danach fast ein Laecheln, Kinn bleibt unten · Geraeusche: Grillen
  S(4, 'festplatz_c', FA('c_papa'), k => { const a = k.w('abgemacht'); k.weg([.35, 1, 'lin']); k.hand(2); platz(k, .1); leute(k);
    papa(k, { tief: .98, blick: 25, squash: [[.3, 0], [a, -.022], [a + .8, -.01]], emo: [[0, 'papa_still'], [a + .7, 'calm']], tilt: [[a - .1, 0], [a + .15, 5], [a + .7, 1]], kipp: [[a - .1, 0], [a + .12, -12], [a + .6, 0]] }); FE.lichter(k, 18); });
  // ===== Z5 =====
  // 5 Koerper: Becker laesst die Arme sinken, beugt sich vor · Haende: eine am Kragen · Gesicht: Empoerung weg, neugierig, leise · neu: der Baer treibt weiter, sie sieht nicht mehr hin · Geraeusche: Stoff
  S(5, 'festplatz_c', { ...FA('c_becker'), lead: .42 }, k => { const m = k.w('Mit'); k.weg([.8, 1, 'lin']); k.hand(2); platz(k, .1); k.sfx('stoff', .05, .25);
    baer(k, { welt: [-10.9 - .2 * k.t, 17] }); becker(k, { emo: [[0, 'surprised'], [m - .1, 'curious']], lean: [[0, 0], [m, 7]], tilt: [[0, 0], [m + .2, -7]], arms: { L: LOCKER, R: [-.1, .3, 'relax', 0, 'front', undefined, .5] } }); papa(k, { blick: 98, weich: 3.5 }); FE.lichter(k, 16); });
  // 6 Koerper: Papa steht, Schultern sinken; dann kommt der andere Arm hoch zur Uhr · Haende: er dreht das Broetchen, einmal hin, einmal her · Gesicht: das Laecheln geht weg, der Mund bleibt zu (die Antwort waere: mit DU) · Geraeusche: nur Grillen, Stoff
  S(6, 'festplatz_c', { ...FA('c_papa'), lead: 1.05 }, k => { const g = k.w('guckt'); k.weg([.25, .6, 'lin']); k.hand(1.6); platz(k, .05); k.cam([[0, 960, 590, 1.12], [k.d, 960, 592, 1.17, 'lin']]); k.sfx('stoff', g - .4, .3); leute(k);
    papa(k, { tief: .98, blick: 22, emo: [[0, 'calm'], [.4, 'papa_still']], squash: [[0, -.01], [.9, .02]], kipp: [[0, 0], [.4, 26], [.62, 26], [1.0, -8]], arms: [[0, { L: HOCH, R: LOCKER }], [g - .45, { L: HOCH, R: [.09, .2, 'fist', 0, 'front', undefined, .7] }]] }); FE.lichter(k, 14); });
  // ===== Z6 =====
  // 7 Koerper: Papas Blick nach unten, so sieht seine Welt aus: oben der eigene Schirm, unten Gras und die eigenen Schuhe · Haende: linker Arm quer vor dem Bauch, Manschette zurueckgerutscht, Faust locker, ein Finger klopft
  //   neu: der Sekundenzeiger springt auf neun Uhr, dann schlaegt die Turmuhr · Geraeusche: Ticken, Stoff
  S([6, 'auf'], 'festplatz_c', { ...FA('c_papag') }, k => { const Z = 4.4, mx = 246, my = 905; k.weg([0, .25, 'lin']); k.schaerfe(.1, 5); k.hand(1.2); platz(k, .05); k.sfx('stoff', 0, .3); k.sfx('tick', 0, .6, { dauer: k.d }); k.cam([[0, mx, my, Z], [k.d, mx + 5, my - 3, Z, 'lin']]);
    const t = k.wt, u = gl(k.t, 0, .45), at = 5 * Math.sin(t * 1.7), HAUT = '#dca37a', F = '#fff0cf';
    k.draw(c => { c.translate(mx, my); c.scale(1 / Z, 1 / Z); c.translate(-960, -540);
      // Schuhe weit unten, unscharf
      c.save(); c.filter = 'blur(5px)'; for (const [x, w] of [[770, -.1], [1130, .12]]) { c.save(); c.translate(x, 905 + at * .3); c.rotate(w); shape(c, smooth([[-105, 260], [-118, 60], [-96, -70], [0, -112], [96, -70], [118, 60], [105, 260]]), '#6b4630', { lw: 13, shW: 30 }); line(c, [[-78, -26], [0, -52], [78, -26]], 8); for (const y of [60, 110, 160]) line(c, [[-44, y], [44, y - 14]], 13, '#d8b98a'); c.restore(); } c.restore();
      // Arm quer im Bild: Aermel, Handgelenk, Uhr, Faust. Ursprung Mitte der Uhr
      c.save(); c.translate(900 - 70 * (1 - u), 545 + 330 * (1 - u) + at); c.rotate((-6 + 10 * (1 - u)) * Math.PI / 180);
      shape(c, smooth([[-420, -128], [-150, -120], [120, -116], [250, -138], [250, 140], [120, 118], [-150, 124], [-420, 134]]), HAUT, { lw: 15, shW: 46 });
      // Faust von oben, Daumen zum Koerper hin (unten)
      for (let i = 3; i >= 0; i--) { const y = -118 + i * 74, tip = i === 1 ? 7 * Math.max(0, Math.sin(k.t * 9)) : 0; shape(c, rr(400 - (i === 3 ? 26 : i === 0 ? 14 : 0) - tip, y - 34, 148, 78, 36), HAUT, { lw: 14, shW: 18 }); }
      shape(c, smooth([[215, -140], [330, -168], [430, -160], [474, -96], [480, 0], [472, 108], [420, 164], [320, 160], [215, 142]]), HAUT, { lw: 15, shW: 40 }); for (let i = 0; i < 4; i++) c.save(), c.beginPath(), c.arc(438, -112 + i * 74, 22, -1.1, 1.1), c.lineWidth = 7, c.strokeStyle = X.col('#a86e4c'), c.stroke(), c.restore();
      shape(c, smooth([[230, 92], [330, 112], [430, 118], [500, 124], [528, 158], [500, 196], [410, 204], [310, 196], [220, 150]]), HAUT, { lw: 14, shW: 20 }); shape(c, rr(478, 140, 42, 40, 16), '#f0c4a0', { lw: 7, sh: false });
      for (const [x, y, w, l] of [[300, -70, .3, 46], [352, 40, -.4, 34]]) line(c, [[x, y], [x + l * Math.cos(w), y + l * Math.sin(w)]], 11, 'rgba(70,50,60,.35)'); // Oel vom Schrauben
      // Aermel mit Manschette
      shape(c, smooth([[-1300, -190], [-700, -196], [-330, -178], [-280, -168], [-280, 176], [-330, 188], [-700, 214], [-1300, 220]]), F, { lw: 16, shW: 70 }); c.save(); c.beginPath(); c.rect(-1300, -160, 1040, 330); c.clip(); for (let i = 0; i < 9; i++) line(c, [[-330 - i * 110, -190], [-342 - i * 110, 214]], 30, 'rgba(150,120,110,.20)'); for (const y of [-90, 20, 130]) line(c, [[-1300, y], [-250, y]], 30, 'rgba(150,120,110,.16)'); c.restore(); shape(c, rr(-318, -192, 118, 388, 26), F, { lw: 15, shW: 34 }); shape(c, ell(-258, 60, 17), '#c9b690', { lw: 7, sh: false });
      for (const [a, b] of [[-420, -60], [-520, 70], [-640, -30]]) line(c, [[a, b - 60], [a - 24, b], [a - 6, b + 56]], 8, 'rgba(120,90,90,.45)');
      // Uhr: Lederband quer zum Arm, Stahlgehaeuse, Striche statt Ziffern
      for (const d of [-1, 1]) { shape(c, g => { g.moveTo(-78, d * 90); g.lineTo(78, d * 90); g.lineTo(66, d * 142); g.quadraticCurveTo(0, d * 158, -66, d * 142); g.closePath(); }, '#6b3f28', { lw: 14, shW: 16 }); for (const x of [-50, 50]) line(c, [[x, d * 108], [x * .9, d * 140]], 5, '#d8a878'); }
      shape(c, rr(118, -20, 34, 40, 9), '#b4bccb', { lw: 10, sh: false }); shape(c, ell(0, 0, 134, 134), '#c3cbd8', { lw: 15, shW: 26 }); shape(c, ell(0, 0, 108, 108), '#fffdf2', { lw: 9, sh: false }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = i % 3 ? 88 : 78; line(c, [[Math.sin(a) * q, -Math.cos(a) * q], [Math.sin(a) * 98, -Math.cos(a) * 98]], i % 3 ? 6 : 11); }
      const q = k.t - (k.d - .3) + 5, rest = q - Math.floor(q), sek = 60 + Math.floor(q) - 5 - 1 + Math.min(1, rest / .07) + .25 * Math.sin(Math.min(1, rest / .16) * Math.PI), min = 59 + sek / 60, z = (w, l, b, f, h = 0) => line(c, [[-Math.sin(w) * h, Math.cos(w) * h], [Math.sin(w) * l, -Math.cos(w) * l]], b, f);
      z((8 + min / 60) / 12 * 2 * Math.PI, 54, 17); z(min / 60 * 2 * Math.PI, 82, 12); z(sek / 60 * 2 * Math.PI, 90, 5, '#e8453c', 24); shape(c, ell(0, 0, 11), '#e8453c', { lw: 5, sh: false }); c.save(); c.beginPath(); c.arc(0, 0, 104, 0, 7); c.clip(); c.rotate(-.7); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-50 + 10 * Math.sin(t), -120, 34, 240); c.fillRect(-6 + 10 * Math.sin(t), -120, 12, 240); c.restore(); c.restore();
      // Schirm von unten, ganz nah und weich: weiter hoch sieht er nicht
      c.save(); c.filter = 'blur(7px)'; shape(c, g => { g.moveTo(-120, -160); g.lineTo(2040, -160); g.lineTo(2040, 330); g.bezierCurveTo(1560, 120, 360, 120, -120, 330); g.closePath(); }, '#2c6238', { lw: 26, shW: 60 }); for (const d of [0, 38]) { c.beginPath(); c.moveTo(-120, 262 - d); c.bezierCurveTo(360, 56 - d, 1560, 56 - d, 2040, 262 - d); c.setLineDash([26, 16]); c.lineWidth = 6; c.strokeStyle = 'rgba(160,205,150,.6)'; c.stroke(); } c.restore(); }); });
  // 8 Koerper: keiner · Ort: die Turmuhr zeigt dasselbe, neun Uhr · neu: Wolken schieben sich vor die Sterne, weit weg Wetterleuchten · Geraeusche: ein Glockenschlag, ferner Donner, Wind
  S([6, 'noch'], 'festplatz_b', FA('b_kirche'), k => { k.weg([0, 1, 'lin']); k.hand(3); k.sfx('kirchenglocke', .05, .4); k.sfx('donner', .75, .14); k.sfx('r_grillen', 0, .25, { dauer: k.d });
    const blitz = Math.max(0, 1 - Math.abs(k.t - .55) / .1) * .45 + Math.max(0, 1 - Math.abs(k.t - .8) / .22) * .8;
    FE.inWelt(k, [-32, -70], c => { const m = 400; if (blitz > .01) { c.globalCompositeOperation = 'screen'; H.schein(c, 18 * m, -9 * m, 30 * m, '190,200,255', .4 * blitz); c.globalCompositeOperation = 'source-over'; }
      for (let i = 0; i < 70; i++) { const b = Math.floor(rnd(i) * 5), x = ((b * 15 + (rnd(i + 3) - .5) * 17 + k.wt * 1.1) - 34) * m, y = (-[14, 27, 18, 33, 22][b] + (rnd(i + 9) - .5) * 8) * m, r = (3.5 + 4 * rnd(i + 5)) * m; c.save(); c.translate(x, y); c.scale(1.7, .75); const g = c.createRadialGradient(0, 0, 0, 0, 0, r), f = blitz > .01 ? `${46 + 34 * blitz | 0},${50 + 36 * blitz | 0},${92 + 46 * blitz | 0}` : '46,50,92'; g.addColorStop(0, `rgba(${f},.5)`); g.addColorStop(.6, `rgba(${f},.28)`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); } }); });
  // 9 Koerper: Papa geht zur Maschine, bleibt stehen, Kopf halb zum Mais (nie nach oben), geht weiter; Becker sieht ihm nach · Haende: das angebissene Broetchen nimmt er mit · neu: er bleibt eine Sekunde stehen · Geraeusche: Schritte, Stille, Schritte
  S([6, 'Danach'], 'festplatz_c', FA('c_weg'), k => { k.weg([0, .5, 'lin']); k.hand(2.5); platz(k, .06); const h = .75, w = 1.72; k.sfx('schritte_gras', 0, .5, { dauer: h }); k.sfx('schritte_gras', w, .4, { dauer: k.d - w });
    baer(k, { welt: [-9.1 - .15 * k.t, 18] }); papa(k, { welt: [[0, -7.6, -3.75], [h, -8.05, -2.95, 'lin'], [w, -8.05, -2.95], [k.d, -8.5, -2.15, 'lin']], blick: 118, kopf: [[h - .2, 0], [h + .3, -48], [w - .35, -48], [w + .1, 0]], legs: [[0, 'walk'], [h, 'stand'], [w, 'walk']], arms: { L: [.46, .42, 'grip', 0, 'front', undefined, .5], R: LOCKER } });
    becker(k, { blick: 95, emo: 'curious', arms: { L: LOCKER, R: LOCKER } }); FE.lichter(k, 20); });
};
