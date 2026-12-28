// 07 klappe: Schnittbild, Opa in der Tuer, "Bis dahin." (stillster Moment der Folge). Donnerstag, 10 cm bis Rot. Boden noch trocken.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A } = H, W = require('./_teil_e')(T), { rnd, clamp } = T, IN = W.IN, AU = W.AU;
  const I = (n, o) => ({ fahrt: 'e15_klappe_d_' + n, ...o }), D_ = (n, o) => ({ fahrt: 'e15_damm_' + n, ...o }), KL = 'e15_klappe_d', DA = 'e15_damm_d';
  const draussen = p => p[0] < -2.12 || p[0] > 2.12 || p[1] < -.12;
  const aussen = (k, o = {}) => { W.fern(k, IN.zehn, { schaum: .3 }); W.scheibe(k, IN.zehn, { welle: .016, ...o }); H.regen(k, 4, { nur: draussen }); };
  const raum = (k, v = .32) => { k.sfx('raum', 0, v, { was: 'r_regen', dumpf: .6 }); k.sfx('raum', 0, v * .55, { was: 'r_flut', dumpf: .85 }); };
  const wetter = (k, v = .55) => { k.sfx('raum', 0, v, { was: 'r_regen' }); k.sfx('raum', 0, v * .6, { was: 'r_sturm' }); };
  const du = (k, w, o) => H.du(k, 7, w, o), opa = (k, w, o = {}) => A(k, 'opa', w, { ...o, sp: { snass: 1, ...(o.sp || {}) } });
  const tuer = (k, o = {}) => k.tuer({ welt: [-.6, 0, 0], freistehend: false, farbe: 'gruen', raum: true, oeffnet: 'aussen', klinke: 1, klinke2: 1, auf: .9, ...o });
  const staub = (k, n = 40) => H.staub ? H.staub(k, [-1.8, 1.8], [.3, 3.8], [.3, 2.2], n) : 0;

  // 1  Koerper: rennt die Treppe hoch, lehnt sich in den Wind · Haende: eine haelt den Helm · Gesicht: aufs Haus · neu: Haus kommt ins Bild · schritte_stein, Sturm · Regen in Schichten, IK-Fuesse auf den Stufen
  S(1, DA, D_('d_hoch'), k => {
    k.weg([.16, .95, 'io']); k.hand(5); wetter(k); k.mood('m_spannung2'); H.regen(k, 4, { tiefe: 'hinten' });
    for (let t = .1; t < k.d; t += .28) k.sfx('schritte_stein', t, .5, { von: 0, dauer: .25 });
    du(k, [[0, -2.0, -8.3, -3.05], [k.d + .1, -2.0, -2.6, -1.3, 'lin']], { blick: 90, legs: 'run', arms: { L: [.1, -.75, 'grip', 0, 'front'], R: [.5, .3, 'fist', 2, 'mid'] }, lean: 9, emo: 'determined' }); H.regen(k, 4, { tiefe: 'vorn' });
  });
  // 2  Tuer fliegt auf, DU platzt herein, bremst · Haende noch an der Klinke, dann locker · Augen gehen Stuhl, Fenster, Rad ab · neu: je Wort ein Ding · tuer_auf · Staub, Licht von draussen
  S([1, 'Ein', 2], KL, I('tot'), k => {
    const s = k.w('Stuhl'), f = k.w('Fenster'), r = k.w('Rad'); k.weg([0, .8, 'lin']); k.hand(3); raum(k); k.sfx('tuer_auf', 0, .8); k.sfx('landung', .5, .4);
    aussen(k); W.stumpf(k); W.rad(k, { dreh: 14 });
    du(k, [[0, -.6, .1], [.75, -.35, 1.5, 'out']], { blick: [[0, 90], [s, 70], [s + .35, 10], [f + .1, 5], [r - .25, 10], [r + .2, 84]], legs: [[0, 'run'], [.7, 'stand']], arms: [[0, 'run'], [.8, 'down']], emo: [[0, 'determined'], [s, 'curious'], [r, 'surprised']], lean: [[0, 8], [.7, -4], [1.1, 0]] }); staub(k);
  });
  // 3  SCHNITTBILD. Keine Figur. "Stadt": Fenster links gehen an. "Fluss": Wasser rechts wogt. "hoeher": Linie wandert vom Spiegel nach links ueber die Strasse · r_flut · Schnitt durch Erde und Wasser
  S(2, 'e15_damm_s', D_('s_schnitt'), k => {
    const a = k.w('Stadt') - .1, b = k.w('Fluss') - .1, h = k.w('höher') - .75; k.weg([0, .7, 'lin']); k.hand(1.5); k.sfx('raum', 0, .4, { was: 'r_flut', dumpf: .4 }); k.sfx('raum', 0, .3, { was: 'r_regen' });
    W.fluss(k, AU.zehn); H.regen(k, 3, { tiefe: 'hinten' }); W.schnitt(k, -11.62, 1.18, 27, -5, AU.zehn, { welle: .07 + .06 * clamp((k.t - b) * 2) * clamp(1.4 - (k.t - b) * .5) });
    const licht = clamp((k.t - a) / .4), l2 = clamp((k.t - b) / .4) * (1 - clamp((k.t - h) / .5)); k.draw(c => { const m = k.p3(1.1, -11.62, 0); if (licht > 0) { c.fillStyle = `rgba(16,20,44,${.42 * licht * (1 - clamp((k.t - b) / .3))})`; c.fillRect(m.x, 0, 1920 - m.x, 1080); } if (l2 > 0) { c.fillStyle = `rgba(16,20,44,${.42 * l2})`; c.fillRect(0, 0, m.x - 4, 1080); } });
    const u = T.EASE.io(clamp((k.t - h) / .8)); if (u > 0) k.draw(c => { const z = AU.zehn, p = k.p3(1.2, -11.62, z), q = k.p3(W.mix(1.2, -11.2, u), -11.62, z); c.setLineDash([26, 18]); c.lineCap = 'round'; c.lineWidth = 13; c.strokeStyle = 'rgba(33,27,60,.75)'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); c.lineWidth = 7; c.strokeStyle = '#dff6ff'; c.stroke(); c.setLineDash([]); if (u > .95) { const v = clamp((k.t - h - .8) / .35), o = k.p3(-9.2, -11.62, z), s = k.p3(-9.2, -11.62, W.mix(z, AU.strasse, v)); for (const [w, f] of [[15, 'rgba(33,27,60,.75)'], [8, '#ffd23e']]) { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(s.x, s.y); if (v > .5) { c.moveTo(s.x - 20, s.y - 24); c.lineTo(s.x, s.y); c.lineTo(s.x + 20, s.y - 24); } c.stroke(); } } });
  });
  // 4  Hand misst den Abstand: flache Hand unter dem roten Strich, Wasser schwappt an die Fingerspitzen · DU halb im Bild, Blick auf das Wasser · neu: Schwappen fast bis Rot · Scheibe mit Tropfen
  S(3, KL, I('pegel'), k => {
    k.weg([.1, .75, 'lin']); k.hand(2.5); raum(k, .36); k.sfx('welle', 1.1, .4, { dumpf: .6 }); aussen(k, { schwall: .035 });
    du(k, [1.62, 2.98], { blick: -50, kopf: 4, arms: [[0, 'down'], [.35, { L: [.3, .3, 'open', 0, 'front'], R: [.5, .1, 'open', 0, 'front'] }]], greif: { L: { welt: [1.95, 2.42, .93], k: [[.3, 0], [.8, 1]] } }, look: [.6, .4], emo: 'worried' });
  });
  // 5  DU packt das Rad oben und zieht mit dem ganzen Gewicht, Fersen in den Boden · beide Haende am Kranz · Zaehne zusammen · Rad: 0 Grad · atem, stoff
  S([3, 'hängst'], KL, I('gesichter'), k => {
    const n = k.w('nicht'); k.weg([.3, .7, 'lin']); k.hand(3); raum(k); k.sfx('stoff', .1, .5); k.sfx('atem', .5, .5); aussen(k); const R = { dreh: 14 }, r = W.radort(R), z = Math.sin(k.t * 13) * .008 * clamp(k.t * 2);
    du(k, [[0, .27, 3.12], [.7, .27, 3.0], [k.d, .27, 2.97]], { blick: 90, greif: { L: r.punkt(-28 + z * 60), R: r.punkt(258 + z * 60) }, arms: 'ruetteln', legs: 'wide', tilt: [[0, 0], [.6, 5], [1.3, -4], [1.8, 6], [n + .3, 0]], squash: [[.3, 0], [.6, .06], [1.2, .02], [1.6, .07], [n + .3, 0]], look: [[n, 0, .2], [n + .3, .5, .3]], emo: [[0, 'determined'], [.4, 'strain'], [n + .3, 'deadpan']] }); W.rad(k, R); W.achse(k);
  });
  // 6  DU haengt wie ein Faultier am Rad: Haende oben, Fuesse auf dem Kranz, Helm rutscht ueber die Augen · 0,5 s stehen lassen · stoff, plopp vom Helm
  S([3, 'hängst', 2], KL, I('haengt'), k => {
    const e = k.le(3); k.weg([0, .4, 'lin']); k.hand(2); raum(k); k.sfx('sprung', .05, .4); k.sfx('plopp', e, .35); aussen(k); W.stumpf(k); const r = W.rad(k, { dreh: 14 }), sch = Math.sin(k.t * 3.4) * 3 * Math.exp(-k.t * .5);
    du(k, [[0, .1, 3.0, 0], [.36, .1, 3.2, .5, 'steig'], [k.d, .1, 3.19, .47]], { blick: 90, legs: [[0, 'absprung'], [.28, 'sit']], arms: 'ruetteln', greif: { L: r.punkt(172), R: r.punkt(8) }, rot: sch, schatten: .5, emo: [[0, 'strain'], [e, 'deadpan']], sp: { rutsch: k.kf([[e - .2, 0], [e + .08, .75, 'fall']]) } });
  });
  // 7  "Links rum." Stimme von hinten. DU vorn, noch am Rad, friert ein; erst Augen, dann Kopf. Hinten in der Tuer nur ein Umriss gegen den Regen · Musik weg
  S(4, KL, I('ruecken'), k => {
    k.weg([.2, .4, 'lin']); k.hand(1.8); raum(k, .4); k.mood('keine'); const t = tuer(k); H.regen(k, 4, { nur: draussen }); opa(k, [-.6, .28], { blick: 80, arms: 'down', emo: 'neutral', ton: '#4b5470', licht: [.02, .02, '#cfe0ff', .5] }); t.davor();
    du(k, [-.5, 2.45], { blick: [[0, 60], [.95, 60], [1.2, 30]], kopf: [[.35, 0], [.95, -60]], look: [[0, 0, 0], [.22, 0, 0], [.34, -1, 0]], emo: [[0, 'deadpan'], [.2, 'surprised']], noblink: true, arms: { L: [.2, .1, 'grip', 0, 'front'], R: [.2, .1, 'grip', 0, 'front'] }, weich: 2 });
  });
  // 8  Opa steht in der Tuer; Kamera faehrt an ihm hinunter bis zu den Stiefeln, Wasser laeuft ab, Pfuetze waechst · Haende haengen schwer · neu: nasse Stiefel · tropfen
  S(5, KL, I('stiefel'), k => {
    const g = k.w('Gummistiefeln'); k.weg([[0, 0], [g - .5, .15], [g + .7, .82, 'io'], [k.d, 1, 'lin']]); k.hand(2); raum(k); for (const t of [.6, 1.3, 1.9, 2.6, 3.1, 3.7, 4.2]) k.sfx('tropfen', t, .4); const t = tuer(k); H.regen(k, 4, { nur: draussen });
    W.wasser(k, { z: .012, form: (x, y) => clamp((.18 + .09 * k.t - Math.hypot(x + .6, (y - .24) * 1.4) + .12 * (W.rauschen(x * 6, y * 6) - .5)) / .04), ...W.WETTER.sturm, welle: .003, klar: .05, schaum: 0, regen: 0, himmel: [206, 172, 128] });
    const f = opa(k, [-.6, .3], { blick: 78, arms: [[0, 'down']], emo: 'neutral', look: [0, .1], sp: { snass: 1 } }); H.triefe(k, f, 3); t.davor();
  });
  // 9  Opas Blick geht hoch zum Helm und bleibt einen Tick zu lang. Der Mund wird schmal
  S(6, KL, I('tuer'), k => {
    k.weg([.4, .9, 'lin']); k.hand(1.6); raum(k, .26); const t = tuer(k); H.regen(k, 4, { nur: draussen }); opa(k, [-.6, .42], { blick: 88, arms: 'down', look: [[0, 0, .15], [.35, 0, .15], [.5, .05, .5]], pitch: [[.3, 0], [.7, .18]], emo: [[0, 'neutral'], [1.1, 'think']] }); t.davor();
  });
  // 10  Gegenschuss: Serviette, ein Tropfen laeuft durch die Schrift und zieht Tinte mit
  S([6, 'Er', 2], KL, I('ruecken'), k => {
    k.weg([.5, .6, 'lin']); k.hand(1.2); raum(k, .22); H.serviNah(k, { n: 8, nass: k.kf([[0, .66], [k.d, .82]]), stift: 0, s: 6.2 }); k.draw(c => { const u = clamp((k.t - .25) / 1.5), y = W.mix(250, 830, u * u * .6 + u * .4), x = 1120 + Math.sin(u * 7) * 14; const g = c.createLinearGradient(0, 250, 0, y); g.addColorStop(0, 'rgba(40,60,130,0)'); g.addColorStop(1, 'rgba(40,60,130,.34)'); c.strokeStyle = g; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); for (let j = 0; j <= 20; j++) { const v = u * j / 20, yy = W.mix(250, 830, v * v * .6 + v * .4), xx = 1120 + Math.sin(v * 7) * 14; j ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); c.fillStyle = 'rgba(150,190,235,.85)'; c.beginPath(); c.ellipse(x, y, 13, 19, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x - 4, y - 6, 3.5, 6, .3, 0, 7); c.fill(); });
  });
  // 11  DU, noch eine Hand am Rad
  S(7, KL, I('kreis'), k => {
    k.weg([.55, .7, 'lin']); k.hand(2.4); raum(k, .28); k.mood('m_teppich'); aussen(k); W.stumpf(k); W.rad(k, { dreh: 14 }); du(k, [-.42, 2.85], { zu: [.9, 1.0], kopf: 8, arms: 'down', emo: 'curious', look: [.2, -.2] });
  });
  // 12  Opa legt beide Haende auf das Rad wie auf ein altes Pferd, spricht zum Rad · DU schaut zu ihm hoch · neu: Haende streichen
  S(8, KL, I('seitel'), k => {
    k.weg([.2, .75, 'lin']); k.hand(2); raum(k, .26); k.sfx('streichen', 1.0, .3, { dauer: 1.6 }); aussen(k); W.stumpf(k); const r = W.rad(k, { dreh: 14 }), s = 6 * Math.sin(k.t * 1.3);
    du(k, [1.55, 2.05], { zu: [.35, 2.85], kopf: 6, arms: 'down', emo: 'curious', look: [-.4, -.55] }); opa(k, [[0, .75, 2.35], [1.0, .38, 2.82]], { blick: [[0, 130], [1, 104]], legs: [[0, 'walk'], [1, 'stand']], arms: 'ruetteln', greif: { L: { welt: r.punkt(152 + s), k: [[.7, 0], [1.3, 1]] }, R: { welt: r.punkt(12 + s), k: [[.8, 0], [1.4, 1]] } }, kopf: [[1.2, 0], [1.8, -28]], look: [0, .3], emo: 'touched' });
  });
  // 13  "Immer. Zwanzig Jahre lang." Nah auf die Haende: Sie kennen jede Kerbe
  S([8, 'Immer'], KL, I('gesichter'), k => {
    k.weg([.35, .65, 'lin']); k.hand(1.6); k.cam([960, 500, 1.16]); raum(k, .24); k.sfx('streichen', .2, .3, { dauer: 1.5 }); const R = { dreh: 14 }, r = W.radort(R), s = 9 * Math.sin(k.t * 1.5); opa(k, [.3, 2.98], { blick: 90, arms: 'ruetteln', greif: { L: r.punkt(4 + s), R: r.punkt(222 + s * .7) }, kopf: 6, look: [0, .7], pitch: .2, emo: 'neutral' }); W.rad(k, R); W.achse(k);
  });
  // 14  "Ausser mir konnte das niemand." Gesicht im Halbprofil, stolz und gleich danach nicht mehr
  S([8, 'Außer'], KL, I('kreis'), k => {
    const e = k.le(8); k.weg([.72, .82, 'lin']); k.hand(1.6); raum(k, .24); aussen(k); W.stumpf(k); const r = W.rad(k, { dreh: 14 }); opa(k, [.3, 2.95], { zu: [-.8, 1.2], kopf: -12, arms: 'down', greif: { L: r.punkt(70) }, emo: [[0, 'neutral'], [e - .2, 'neutral'], [e + .3, 'sad']], look: [[0, .1, -.1], [e, 0, .5]] });
  });
  // 15  Fieber. Die Hand geht an die Schlaefe. Leiser, Blick faellt, Haende bleiben liegen. 0,8 s
  S(9, KL, I('fieber'), k => {
    const e = k.le(9); k.weg([0, .9, 'sanft']); k.hand(1.2); k.mood('keine'); raum(k, .18); aussen(k); W.stumpf(k); const r = W.rad(k, { dreh: 14 }); opa(k, [.3, 2.95], { zu: [1.5, 1.6], kopf: 4, arms: 'down', greif: { R: r.punkt(20) }, emo: 'sad', look: [[0, 0, .5], [e - .9, 0, .5], [e + .1, -.6, .2]], pitch: [[0, .1], [e, .22]], lean: [[0, 0], [e, 4]] });
  });
  // 16  Opas Arm hebt sich, der Finger zeigt hinaus; DU auf Zehenspitzen · neu: Kamera geht an der Hand vorbei zum Fenster
  S(10, KL, I('stadtfenster'), k => {
    k.weg([[0, 0], [.5, .1], [k.d, .8, 'io']]); k.hand(1.8); raum(k, .2); H.regen(k, 4, { nur: draussen });
    opa(k, [-1.32, 2.72], { blick: 200, arms: [[0, 'down'], [.2, 'pointN']], emo: 'sad', look: [.2, .1] }); du(k, [[0, -.9, 1.1], [.6, -1.3, 1.2]], { blick: 165, legs: [[0, 'walk'], [.6, 'zehen']], arms: 'down', emo: 'curious' });
  });
  // 17  Hinaus: die Haeuser, an jedem der blaue Strich
  S([10, 'Häuser'], 'e15_stadt_do', { fahrt: 'e15_stadt_d_flutlang_do' }, k => { k.weg([.05, .62, 'lin']); k.hand(1.4); k.sfx('raum', 0, .3, { was: 'r_regen' }); H.regen(k, 4); });
  // 18  BIS DAHIN. Dieselbe Strasse, die Nacht damals, Wasser genau am Strich. 0,9 s ohne jeden Ton
  S(11, 'e15_stadt_flut', { fahrt: 'e15_stadt_d_flutlang' }, k => {
    k.trans('dissolve', .3); k.mood('keine'); k.weg([.62, .72, 'lin']); W.flut(k, AU.strich, { welle: .025, schaum: .05, regen: 0, stroemt: [.03, .12] });
    // was treibt: Stuhl, Tuerblatt, eine Laterne spiegelt sich
    const wieg = i => Math.sin(k.T * 1.1 + i) * .02; for (const [x, y, i] of [[-12.5, 1.1, 1], [-17, 3.2, 2]]) { const p = k.p3(x + .1 * k.t, y, AU.strich + wieg(i)); k.draw(c => { c.translate(p.x, p.y); c.rotate(wieg(i + 1) * 3); const m = p.ppm; if (i === 1) { T.shape(c, T.poly([[-.2 * m, 0], [-.24 * m, -.5 * m], [-.19 * m, -.51 * m], [-.14 * m, 0]]), '#8a5a34', { lw: 1.6, sh: false }); T.shape(c, T.poly([[.14 * m, 0], [.1 * m, -.52 * m], [.15 * m, -.53 * m], [.2 * m, 0]]), '#8a5a34', { lw: 1.6, sh: false }); for (const h of [.42, .26]) T.shape(c, T.rr(-.22 * m, -h * m, .36 * m, .07 * m, 3), '#a66f42', { lw: 1.6, sh: false }); } else T.shape(c, T.poly([[-.9 * m, 0], [-.7 * m, -.16 * m], [.95 * m, -.13 * m], [.8 * m, .03 * m]]), '#3f7a56', { lw: 1.6, sh: false }); }); }
  });
  // 19  Opa sieht DU an, warm und muede · langsam heran
  S(12, KL, I('kreis'), k => { k.weg([.62, .72, 'lin']); k.hand(1.4); raum(k, .2); k.mood('m_teppich'); aussen(k); W.stumpf(k); W.rad(k, { dreh: 14 }); du(k, [-.72, 2.75], { zu: [.4, 2.7], kopf: 4, arms: 'down', emo: 'touched', look: [.4, -.5] }); opa(k, [.52, 2.85], { zu: [-.5, 2.5], kopf: 10, arms: 'down', emo: 'touched', look: [-.4, .45] }); });
  // 20  "Damit es nie wieder nur einer kann." DU sieht auf die eigene Tasche. Ecke vom Los. 0,8 s
  S([12, 'Damit'], KL, I('kreis'), k => { const e = k.le(12); k.weg([.3, .4, 'lin']); k.hand(1.2); raum(k, .2); aussen(k); W.stumpf(k); W.rad(k, { dreh: 14 }); du(k, [-.2, 2.55], { zu: [-.6, .9], kopf: 0, arms: [[0, 'down'], [e - .7, { L: [.05, .72, 'flach', 0, 'front'], R: [.12, .9, 'relax'] }]], emo: [[0, 'touched'], [e - .8, 'worried']], look: [[0, .3, -.4], [e - 1, .3, -.4], [e - .8, -.4, 1]], pitch: [[e - 1, 0], [e - .5, .4]] }); });
  // 21  Die Tasche: Ecke vom Los, weich vom Regen. Der Rest der 0,8 s
  S([12, 'kann'], KL, I('kreis', { off: .42 }), k => { k.weg([.4, .45, 'lin']); k.hand(1.6); raum(k, .2); H.taschNah(k, { los: .85, nass: .8, farbe: '#2f3a5e' }); });
};
