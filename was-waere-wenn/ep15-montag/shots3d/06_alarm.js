// 06 alarm: Donnerstag 16:00, die Vier leuchtet rot, DU dreht das Los um. Wache Ansicht do.
// LEITBEWEGUNG "Los umdrehen" (kehrt in 11 wieder, dort in .25 s): Karte vor der Brust, Daumen unten, sie kippt um die senkrechte Mitte von rechts nach links, e15_los dreh 0 -> 180.
//   Hier .9 s in zwei Stufen: 0 -> 70 zoegernd ('io', .45 s), kurzer Halt, 70 -> 180 ('io', .45 s). Funktion LOSDREH(t0, dauer) unten; in 11 nur mit dauer .25 und ohne Halt.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A, C } = H, W = require('./_teil_e')(T), { P, rnd, clamp, shape, line, rr, ell, poly, INK } = T, FB = C.FARBEN.FWBLAU, D = Math.PI / 180;
  const M = 'e15_wache_do', F = (n, o) => ({ fahrt: 'e15_wache_' + n, ...o });
  const LOSDREH = (t0, d = .9) => [[t0, 0], [t0 + d * .45, 70, 'io'], [t0 + d * .55, 72, 'lin'], [t0 + d, 180, 'io']];
  const HINTEN = ['Wenn das Wasser bei Rot ist,', 'Klappe auf.', 'Sonst ist die Stadt weg.'];
  const du = (k, w, o) => H.du(k, 6, w, o), quast = (k, w, o) => A(k, 'quast', w, o);
  const raum = (k, v = .3) => { k.sfx('raum', 0, v, { was: 'r_regen', dumpf: .5 }); };
  const wasser = k => W.wasser(k, { z: -.03, form: (x, y) => clamp((-3.6 - y) / .3), ...W.WETTER.sturm, welle: .015, klar: .12, schaum: .15, stroemt: [.5, 0] });
  const regen = k => H.regen(k, 4, { nur: p => p[1] < -.05 });
  // drehendes Alarmlicht: Punkt der Leuchte und ein Schein, der durch den Raum streicht
  const alarm = (k, a = 1) => { const w = k.T * 5.2, v = Math.max(0, Math.cos(w)) ** 3; k.draw(c => { c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,60,40,${.13 * a * v})`; c.fillRect(0, 0, 1920, 1080); const p = k.p3(.12, 9.0, 2.86); if (p.z > .3) { const r = p.ppm * (.5 + .7 * v), g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, `rgba(255,120,90,${.8 * a})`); g.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); } }); };
  const LX = [2.05, 2.55, 3.05, 3.55];
  const lampe = (k, i, a) => { const p = k.p3(LX[i], 9.05, 1.88); if (p.z < .2 || a <= 0) return; const rot = i === 3, r = p.ppm * .5; k.draw(c => { c.globalCompositeOperation = 'screen'; c.globalAlpha = a; const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, rot ? 'rgba(255,90,60,.95)' : 'rgba(140,255,150,.85)'); g.addColorStop(.26, rot ? 'rgba(255,60,40,.5)' : 'rgba(110,240,130,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); }); };
  const zahl = (k, n, t0, t1) => k.text(String(n), { at: [1560, 250], size: 230, color: '#ffd23e', t0, t1, rot: 4 });
  const KISTE = () => 0; P.reg('e06_kiste', (c, o, t) => { const w = o.wackel || 0; for (let i = 0; i < 6; i++) { c.save(); c.translate(-88 + i * 35, -78 - 10 * (i % 2) + w * Math.sin(t * 38 + i * 2) * 5); P.draw(c, 'e15_birne', { farbe: ['#b9544a', '#c96a5a', '#a94840'][i % 3], kipp: i * 40 }, t); c.restore(); } shape(c, rr(-120, -72, 240, 104, 6), '#c99a63', { lw: 9, shW: 24 }); line(c, [[-112, -36], [112, -36]], 5, 'rgba(110,70,35,.55)'); shape(c, rr(-62, -26, 124, 44, 5), '#fff3d6', { lw: 5, sh: false }); c.fillStyle = '#4a3350'; c.font = '34px Lilita'; c.textAlign = 'center'; c.fillText('KAPUTT', 0, 8); });

  // 1  Uhr 16:00 und Glocke. Auf "Alarm" schlaegt der Hammer: Glocke bebt, Licht dreht sich · neu: Kamerastoss · alarmglocke
  S(1, M, F('d_glocke'), k => {
    const a = k.w('Alarm') - .05; k.weg([0, .85, 'lin']); k.hand(2); raum(k); k.mood('m_ukulele'); k.sfx('alarmglocke', a, .8, { dauer: k.d - a }); if (k.t > a) alarm(k);
    if (k.t > a) { const p = k.p3(.55, 9.0, 2.85), q = Math.sin(k.t * 90) * 5; k.draw(c => { c.lineCap = 'round'; for (let i = 0; i < 10; i++) { const w = i / 10 * 6.28 + .3, r = p.ppm * (.25 + .05 * ((k.t * 9 + i) % 1)); c.globalAlpha = .85; line(c, [[p.x + q + Math.cos(w) * r, p.y + Math.sin(w) * r], [p.x + q + Math.cos(w) * (r + p.ppm * .07), p.y + Math.sin(w) * (r + p.ppm * .07)]], 9, '#fff2b0'); } }); k.shake(a, .4, 7); }
  });
  // 2  "Endlich." DU strahlt, setzt den Helm mit beiden Haenden auf; hinten springen zwei auf und rennen · Augen leuchten · Schritte
  S([1, 'Endlich'], M, F('d_stange2_do'), k => {
    const h = k.w('Helm'); k.weg([.1, .6, 'lin']); k.hand(4); raum(k); k.sfx('alarmglocke', 0, .45, { von: 1, dauer: k.d }); k.sfx('stoff', h, .5); k.sfx('plopp', h + .55, .4);
    A(k, 'fw2', [[0, 2.6, 2.9], [k.d, -.4, 4.2, 'lin']], { blick: 152, legs: 'run', arms: 'run', emo: 'surprised' }); A(k, 'fw3', [[.25, 3.4, 2.2], [k.d + .4, .6, 1.6, 'lin']], { blick: 190, legs: 'run', arms: 'run', emo: 'shocked' });
    const auf = h + .38, f = du(k, [2.45, 6.55], { zu: [3.9, 8.3], arms: [[0, { L: [.35, -.15, 'grip', 0, 'front'], R: [.35, -.15, 'grip', 0, 'front'] }], [h - .1, { L: [.42, -.95, 'grip', 0, 'front'], R: [.42, -.95, 'grip', 0, 'front'] }], [auf + .05, { L: [.42, -.62, 'grip', 0, 'front'], R: [.42, -.62, 'grip', 0, 'front'] }], [auf + .5, 'cheer']], emo: [[0, 'joy'], [auf, 'determined']], squash: [[auf - .02, 0], [auf + .08, .07], [auf + .3, 0]], sp: { helm: k.t > auf ? 1 : 0, serviette: k.t > auf ? 1 : 0 } });
    if (k.t <= auf) { const y = k.kf([[0, 30], [h - .1, -330], [auf, -150, 'fall']]), s = (f.ppm || f.s * 400) / 400; k.draw(c => { c.translate(f.head[0], f.head[1] + (y - 0) * s); c.scale(s, s); C.TEILE.HELM(c, true, { sp: { helm: 1, serviette: 1, snass: .6, rutsch: 0 }, s: 0, z: 1, w: 0, dreh: 0, t: k.t, st: {} }); }); } alarm(k);
  });
  // 3  Stange. Beide Haende aussen herum, Knie umschlingen sie, zuegig gebremst, Landung in den Knien · Zaehler 37 springt auf 38 genau auf "achtunddreissig" · stange, landung
  S([1, 'Stange'], M, F('d_stange_do'), k => {
    const z8 = k.w('achtunddreißig'), la = Math.min(z8 + .35, 1.0); k.weg([.1, .7, 'lin']); k.hand(3); raum(k); k.sfx('stange', 0, .8, { dauer: la }); k.sfx('landung', la, .7); k.shake(la, .25, 9); k.sfx('ding', z8, .35);
    zahl(k, 37, .02, z8); zahl(k, 38, z8, 9);
    const z = k.kf([[0, 3.1], [la, .045, 'an']]), h = k.p3(1.6, 6.2, z + .95), h2 = k.p3(1.6, 6.2, z + .72);
    du(k, [[0, 1.6, 5.98, 3.1], [la, 1.6, 5.98, .045, 'an'], [9, 1.6, 5.98, .045]], { blick: -62, kopf: -14, legs: [[0, 'klettern2'], [la - .1, 'jump'], [la, 'landen'], [la + .35, 'stand']], arms: [[0, 'ruetteln'], [la + .3, 'down']], greif: k.t < la + .1 ? { L: [1.6, 6.14, z + .98], R: [1.6, 6.14, z + .74] } : undefined, emo: [[0, 'joy'], [la, 'joy'], [la + .4, 'proud']], schatten: z > .5 ? .3 : 1 }); alarm(k);
  });
  // 4  Tafel: Lampe eins, zwei, drei. Kamera haelt bei jeder, gruener Schein wandert ueber den Helm am unteren Rand · ding leise
  S(2, M, F('d_lampen'), k => {
    const w = [k.w('eins'), k.w('Zwei'), k.w('Drei')], g = [0, 1, 2].map(i => k.w('grün', i + 1)); k.weg([[0, 0], [w[1] - .45, .03, 'lin'], [w[1] + .15, .36, 'io'], [w[2] - .45, .38, 'lin'], [w[2] + .1, .68, 'io'], [k.d, .7, 'lin']]); k.hand(1.8); raum(k, .24); k.sfx('raum', 0, .2, { was: 'r_uhr' }); g.forEach(t => k.sfx('ding', t, .22)); if (k.t < w[0]) for (const i of [0, 1, 2, 3]) lampe(k, i, .45 * clamp((k.t - .8 - i * .12) * 4)); g.forEach((t, i) => lampe(k, i, clamp((k.t - t + .15) * 6) * (.75 + .1 * Math.sin(k.t * 3))));
    const x = k.kf([[0, 1.75], [w[1] - .4, 1.8], [w[1] + .25, 2.32], [w[2] - .4, 2.35], [w[2] + .2, 2.82], [k.d, 2.85]]); const f = du(k, [x, 8.62], { blick: 86, kopf: 10, legs: 'stand', arms: 'down', emo: 'neutral', licht: [.02, -.03, '#8dff9a', .55] });
  });
  // 5  "Vier ist rot." Profil im roten Schein, langsames Pulsieren. Musik weg. 0,5 s
  S(3, M, F('d_lampen'), k => { k.weg([[0, .72], [.5, .93, 'io'], [k.d, .97, 'lin']]); k.hand(1.2); k.mood('keine'); raum(k, .18); const q = .7 + .3 * Math.sin(k.t * 3.2); lampe(k, 3, 1.1 * q); k.draw(c => { c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,40,30,${.12 * q})`; c.fillRect(0, 0, 1920, 1080); }); du(k, [3.05, 8.55], { blick: 48, kopf: 20, arms: 'down', emo: [[0, 'neutral'], [.7, 'worried']], look: [.4, -.35], licht: [.03, 0, '#ff6a4a', .85 * q], noblink: true }); });
  // 6  Quast mit der Kiste kaputter Birnen; haelt eine hoch, schuettelt sie am Ohr, nickt zufrieden · birnen_klirren
  S(4, M, F('e_quast'), k => {
    const z = k.w('zweimal') - .1; k.weg([0, .7, 'lin']); k.hand(2.2); raum(k, .24); k.sfx('birnen_klirren', .5, .6); k.sfx('birnen_klirren', z + .5, .35, { dauer: .4 }); lampe(k, 3, .8 + .2 * Math.sin(k.t * 3.2));
    const f = quast(k, [2.25, 8.0], { blick: -98, kopf: [[0, 0], [z, 0], [z + .4, 12]], arms: [[0, { L: [.12, .42, 'grip', 0, 'front'], R: [.12, .42, 'grip', 0, 'front'] }], [z, { L: [.55, -.62, 'grip', 7, 'front'], R: [-.05, .42, 'grip', 0, 'front'] }]], hold: k.t > z + .1 ? { L: { p: 'e15_birne', s: 1.3, y: -20 } } : undefined, emo: [[0, 'smug'], [z + .4, 'proud']], look: [[0, -.3, .1], [z, -.6, -.1], [z + 1, 0, 0]], sp: {} });
    const s = f.ppm / 400; k.draw(c => { const hx = (f.handL[0] + f.handR[0]) / 2, a = k.t < z ? 1 : 0; const X = a ? hx : f.handR[0], Y = Math.max(f.handR[1], a ? f.handL[1] : 0); c.translate(X, Y + 22 * s); c.scale(s, s); P.draw(c, 'e06_kiste', { wackel: clamp((k.t - .45) * 5) * clamp((1.3 - k.t) * 4) }, k.t); for (const d of a ? [-1, 1] : [1]) for (let i = 0; i < 4; i++) shape(c, rr(d * 118 - 13, -52 + i * 17, 27, 17, 8), '#f0c4a4', { lw: 5, sh: false }); });
  });
  // 7  "Wer hat denn die Vier?" Quast in die Runde, Blick wandert von einem zum naechsten
  S(5, M, F('e_quast'), k => { k.weg([.75, 1, 'lin']); k.hand(2); raum(k, .22); lampe(k, 3, .8 + .2 * Math.sin(k.t * 3.2)); quast(k, [2.0, 7.55], { blick: -98, kopf: [[0, -28], [.5, -10], [1.1, 26], [k.d, 30]], look: [[0, -.6, 0], [.5, -.2, 0], [.95, .6, .1]], arms: [[0, 'down'], [.12, 'shrug'], [1.35, 'down']], emo: 'curious' }); });
  // 8  Niemand. Fuenf Gesichter, jedes sieht zum naechsten; am Ende DU, Blick auf die eigenen Schuhe. Nur ein Tropfen · Stille
  S(6, M, F('d_runde'), k => {
    k.weg([[0, .02], [k.d * .72, .93, 'io'], [k.d, 1, 'lin']]); k.hand(1.4); k.sfx('tropfen', k.d - .45, .7); regen(k); const L = ['fw1', 'fw2', 'fw3', 'fw4', 'quast']; const X = [-.90, -.26, .38, 1.02, 1.66];
    L.forEach((n, i) => { const t = .02 + i * .17; A(k, n, [X[i], 4.95 + .12 * (i % 2)], { blick: -86, kopf: [[t, -6], [t + .3, 52]], look: [[t, 0, 0], [t + .15, .8, .05]], arms: 'down', emo: ['neutral', 'worried', 'deadpan', 'awkward', 'curious'][i] }); });
    const f = du(k, [2.42, 4.95], { blick: -100, arms: 'down', emo: 'awkward', look: [[0, -.3, 0], [k.d * .55, -.3, 0], [k.d * .68, .15, 1]], pitch: [[k.d * .55, 0], [k.d * .75, .5]] }); H.triefe(k, f, 1);
  });
  // 9  Tasche nah: Finger ziehen das Los heraus. Es haengt durch wie Stoff · herz setzt ein
  S(7, M, F('d_haken'), k => {
    const h = k.w('holst'); k.weg([.2, .5, 'lin']); k.hand(1.6); raum(k, .16); k.sfx('raum', 1.0, .5, { was: 'herz' }); k.sfx('stoff', h, .5); k.sfx('papier', h + .2, .35);
    const u = T.EASE.io(clamp((k.t - h + .15) / .75)); H.taschNah(k, { los: .85, nass: .75, farbe: FB, s: [[0, 6.6], [h, 7.4]], y: [[h, 640], [h + .8, 760]] });
    if (k.t > h - .35) H.losNah(k, { dreh: 0, weich: .85, s: 7.2, aermel: FB, hand: 'L', x: 960, y: W.mix(1330, 410, u) + (k.t < h ? 0 : 0), rot: W.mix(8, -5, u) + 2.5 * Math.sin(k.t * 7) * Math.exp(-3 * Math.max(0, k.t - h - .6)) });
  });
  // 10  UMDREHEN (Leitbewegung). DU halbnah, Karte vor der Brust in beiden Haenden, Blick faellt darauf · atem
  S([7, 'Und'], M, F('e_du'), k => {
    const t0 = k.w('drehst') - .1, d = k.kf(LOSDREH(t0, .95)); k.weg([.1, .8, 'lin']); k.hand(1.5); raum(k, .14); k.sfx('raum', 0, .6, { was: 'herz' }); k.sfx('atem', .2, .4); k.sfx('papier', t0 + .1, .5);
    const q = Math.abs(Math.cos(d * D)), a = .10 + .20 * q, f = du(k, [.45, 7.55], { zu: [2.6, 6.3], arms: { L: [a - .2, .16, 'platte', 0, 'front'], R: [a - .2, .16, 'platte', 0, 'front'] }, emo: [[0, 'worried'], [t0 + .8, 'curious']], look: [0, .8], pitch: .3, sp: { los: 0 }, noblink: k.t > t0 });
    const s = f.ppm / 400, m = [(f.handL[0] + f.handR[0]) / 2, (f.handL[1] + f.handR[1]) / 2 - 26 * s], b = Math.abs(f.handL[0] - f.handR[0]) / 2; k.draw(c => { c.translate(...m); c.scale(1.9 * s, 1.9 * s); P.draw(c, 'e15_los', { dreh: d, weich: .85, lw: 3, hinten: HINTEN }, k.t); }); for (const h of [f.handL, f.handR]) k.draw(c => { c.translate(h[0], h[1] - 16 * s); c.scale(s, s); shape(c, rr(-11, -20, 22, 38, 11), C.du.skin, { lw: 6, sh: false }); });
  });
  // 11  Rueckseite: erst die ganze Karte, dann gleitet die Kamera an jedem Wort entlang und bleibt auf "weg" stehen
  S(8, M, F('e_du'), k => {
    const w = (q, n) => k.w(q, n), a = w('Wenn'), r = w('Rot'), kl = w('Klappe'), auf = w('auf'), so = w('Sonst'), we = w('weg'), s0 = 15, s1 = 44, Z = 5.85; const O = (x, i, s) => [960 - x * s, 520 - (i - 1) * Z * s];
    const X = [], Y = [], SS = [[0, s0], [a - .35, s0 + 1.5, 'lin'], [a + .1, s1, 'io']]; const put = (t, x, i, s = s1) => { const [p, q] = O(x, i, s); X.push([t, p, X.length ? 'io' : 'lin']); Y.push([t, q, 'io']); }; put(0, 0, 1, s0); put(a - .35, 0, 1, s0); put(a + .1, -12, 0); put(r + .1, 13, 0); put(kl - .1, -3, 1); put(auf + .2, 4, 1); put(so - .05, -9, 2); put(we, 12, 2); put(k.d, 12.6, 2);
    k.weg([.8, .9, 'lin']); k.hand(1.4); raum(k, .12); k.sfx('raum', 0, .7, { was: 'herz' }); H.losNah(k, { dreh: 180, weich: .85, hinten: HINTEN, aermel: FB, hand: 'L', x: X, y: Y, s: SS, rot: 0 });
  });
  // 12  DUs Augen sehr nah, Helmrand, ein Tropfen haengt und faellt · 0,8 s · Herz schneller
  S([8, 'weg'], M, F('e_du', { off: .3 }), k => { k.weg([.95, 1, 'lin']); k.hand(1.6); k.sfx('raum', 0, .8, { was: 'herz_schnell' }); k.sfx('tropfen', .55, .6); const f = du(k, [1.9, 6.72], { zu: [2.6, 6.33], arms: 'down', emo: [[0, 'worried'], [.12, 'shocked']], look: [[0, 0, .8], [.35, .1, .6], [.6, 0, 0]], noblink: true, weich: 0 }); H.triefe(k, f, 1, { breit: 160, ab: -60 }); });
  // 13  "Warum steht das denn hinten?" DU hebt den Kopf, haelt das Los vorwurfsvoll hoch
  S(9, M, F('e_du'), k => { k.weg([.2, .6, 'lin']); k.hand(2); raum(k, .22); const f = du(k, [.5, 7.5], { zu: [2.4, 6.9], kopf: 0, arms: [[0, { L: [.1, .1, 'platte', 0, 'front'], R: [.12, .9, 'relax'] }], [.35, { L: [.5, -.3, 'platte', 0, 'front'], R: [.12, .9, 'relax'] }]], emo: [[0, 'shocked'], [.3, 'annoyed']], look: [.3, -.4], pitch: [[0, .2], [.3, -.1]], sp: { los: 0 } }); const s = f.ppm / 400; k.draw(c => { c.translate(f.handL[0], f.handL[1] - 44 * s); c.rotate(-.12); c.scale(1.5 * s, 1.5 * s); P.draw(c, 'e15_los', { dreh: 180, weich: .85, lw: 3, hinten: HINTEN }, k.t); }); k.draw(c => { c.translate(f.handL[0] - 6 * s, f.handL[1] - 14 * s); c.scale(s, s); shape(c, rr(-11, -20, 22, 38, 11), C.du.skin, { lw: 6, sh: false }); }); });
  // 14  Quast, sehr freundlich, beugt sich vor. Gegenschuss ueber DUs Helm
  S(10, M, F('e_paar'), k => { k.weg([.1, .45, 'lin']); k.hand(1.8); raum(k, .22); lampe(k, 3, .8); quast(k, [1.95, 7.55], { zu: [1.2, 6.2], lean: [[0, 0], [.4, -9]], arms: [[0, 'down'], [.1, 'hips']], emo: 'curious', look: [-.2, .5], tilt: [[0, 0], [.4, 8]] }); du(k, [.98, 6.35], { zu: [1.95, 7.6], arms: 'down', emo: 'worried', weich: 2.5 }); });
  // 15  Derselbe Blick, der Platz ist leer: nur nasse Fusspuren. Quasts Augen wandern hinterher
  S(11, M, F('e_paar'), k => {
    k.weg([.45, .6, 'lin']); k.hand(1.4); raum(k, .24); k.sfx('schritte_flur', 0, .5, { dauer: .5 }); lampe(k, 3, .8); for (let i = 0; i < 5; i++) { const x = .98 - .33 * i, y = 6.3 - .42 * i, p = k.p3(x + (i % 2 ? .1 : -.1), y, .004); if (p.z > .4) k.draw(c => { c.globalAlpha = .55; c.fillStyle = '#2b3550'; c.beginPath(); c.ellipse(p.x, p.y, p.ppm * .11, p.ppm * .035, .5, 0, 7); c.fill(); c.globalAlpha = .6; c.fillStyle = '#c9dcec'; c.beginPath(); c.ellipse(p.x - 3, p.y - 2, p.ppm * .05, p.ppm * .01, .5, 0, 7); c.fill(); }); }
    quast(k, [1.95, 7.55], { zu: [1.2, 6.2], lean: -9, arms: 'hips', emo: [[0, 'curious'], [.5, 'confused']], look: [[0, -.2, .5], [.35, -.2, .5], [.5, -1, .3]], kopf: [[.45, 0], [.85, -38]], tilt: 8 });
  });
  // 16  Leerer Helmhaken schaukelt aus
  S([11, 'rennst'], M, F('d_haken', { off: .2 }), k => { k.weg([.3, .7, 'lin']); k.hand(1.4); raum(k, .22); k.sfx('klinke_leerdreh', 0, .3, { dauer: .4 }); const p = k.p3(6.3, 6.1, 1.98), s = p.ppm / 400, w = 26 * Math.exp(-1.1 * k.t) * Math.cos(k.t * 9.5); k.draw(c => { c.translate(p.x, p.y); c.rotate(w * D); c.scale(s, s); line(c, [[0, 0], [0, 48], [-10, 62], [-28, 60], [-32, 44]], 19, INK); line(c, [[0, 0], [0, 48], [-10, 62], [-28, 60], [-32, 44]], 10, '#c9a24a'); shape(c, ell(0, 0, 11, 11), '#8d7a4a', { lw: 5, sh: false }); }); });
  // 17  Draussen: DU rennt durch das Wasser davon (Profil), zwei Feuerwehrleute stehen mit dem Boot da und sehen nach · waten, spritzwasser
  S([11, 'schon'], M, F('d_aussen', { off: .25 }), k => { k.weg([.3, .7, 'lin']); k.hand(3.5); k.sfx('raum', 0, .5, { was: 'r_regen' }); k.sfx('waten', 0, .8); H.regen(k, 4, { tiefe: 'hinten' }); A(k, 'fw1', [-2.55, -6.5, -.15], { blick: [[0, 0], [.3, 0], [.7, 14]], arms: { L: [.2, .5, 'grip', 0, 'front'], R: [-.1, .5, 'grip', 0, 'front'] }, emo: 'surprised' }); du(k, [[0, .6, -5.0, -.12], [k.d + .1, 4.4, -5.0, -.12, 'lin']], { blick: 0, legs: 'run', arms: 'run', lean: 10, emo: 'determined' }); wasser(k); H.regen(k, 4, { tiefe: 'vorn' }); });
};
