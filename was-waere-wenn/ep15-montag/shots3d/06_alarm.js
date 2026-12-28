// 06 alarm: Donnerstag 16:00, die Vier leuchtet rot, DU dreht das Los um. Wache Ansicht do.
// LEITBEWEGUNG "Los umdrehen" (kehrt in 11 wieder, dort in .25 s): Karte vor der Brust, Daumen unten, sie kippt um die senkrechte Mitte von rechts nach links, e15_los dreh 0 -> 180.
//   Hier .9 s in zwei Stufen: 0 -> 70 zoegernd ('io', .45 s), kurzer Halt, 70 -> 180 ('io', .45 s). Funktion LOSDREH(t0, dauer) unten; in 11 nur mit dauer .25 und ohne Halt.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A, C } = H, W = require('./_teil_e')(T), { P, rnd, clamp, shape, line, rr, ell, poly, INK } = T, FB = C.FARBEN.FWBLAU, D = Math.PI / 180;
  const M = 'e15_wache_do', F = (n, o) => ({ fahrt: 'e15_wache_' + n, ...o });
  const LOSDREH = (t0, d = .9) => [[t0, 0], [t0 + d * .45, 70, 'io'], [t0 + d * .55, 72, 'lin'], [t0 + d, 180, 'io']];
  // Rueckseite des Loses wie in 01: gleiche Zeilen, "bei Rot" rot. Einheiten = Los (90 x 60), Zeile 3 steht unter der Falte.
  // z(i) = 0..1 Betonung des i-ten Wortes, nass = 0..1 Tropfen auf "weg."
  const RUECK = [['Wenn', 'das', 'Wasser'], ['bei', 'Rot', 'ist,', 'Klappe', 'auf.'], ['Sonst', 'ist', 'die', 'Stadt', 'weg.']], RY = [-13, -6.4, 7.6], WEG = {};
  const rueck = (c, z = () => 0, nass = 0, fleck) => { c.save(); c.font = 'bold 5px Baloo'; c.textAlign = 'center'; c.textBaseline = 'middle'; const lu = 1.55 * (c.measureText('n n').width - 2 * c.measureText('n').width); let n = 0;
    for (const l of [0, 1, 2]) { const ges = RUECK[l].reduce((a, w) => a + c.measureText(w).width, 0) + lu * (RUECK[l].length - 1); c.save(); c.filter = 'blur(6px)'; c.globalAlpha = .85; c.fillStyle = '#f4e6bd'; c.fillRect(-ges / 2 - .5, RY[l] - 2.2, ges + 1, 4.4); c.restore(); if (l === 2) { WEG.x = ges / 2 - c.measureText('weg.').width / 2; WEG.y = RY[2]; } } if (fleck) fleck();
    RUECK.forEach((L, l) => { const B = L.map(w => c.measureText(w).width), ges = B.reduce((a, b) => a + b, 0) + lu * (L.length - 1); let x = -ges / 2;
      L.forEach((w, j) => { const q = z(n++), rot = l === 1 && j < 2, m = x + B[j] / 2, weg = l === 2 && j === 4; c.save(); c.translate(m, RY[l]); const g = 1 + .075 * q; c.scale(g, g); c.fillStyle = rot ? '#d3261c' : q > .02 ? `rgb(${74 - 48 * q | 0},${53 - 43 * q | 0},${96 - 48 * q | 0})` : '#4a3560';
        if (weg && nass > 0) { for (let d = 1; d <= 5; d++) { c.save(); c.globalAlpha = .26 * nass * (1 - d / 7); c.filter = `blur(${1 + d * 1.2}px)`; c.fillText(w, .14 * d * nass, d * .62 * nass); c.restore(); } c.globalAlpha = 1 - .28 * nass; }
        c.fillText(w, 0, 0); c.restore(); x += B[j] + lu; }); }); c.restore(); };
  const losHinten = (c, d, t) => { P.draw(c, 'e15_los', { dreh: d, weich: .85, lw: 3, hinten: [] }, t); const q = -Math.cos(d * D); if (q > .03) { c.save(); c.scale(q, 1); rueck(c); c.restore(); } };
  const du = (k, w, o) => H.du(k, 6, w, o), quast = (k, w, o) => A(k, 'quast', w, o);
  const raum = (k, v = .3) => { k.sfx('raum', 0, v, { was: 'r_regen', dumpf: .5 }); };
  const wasser = k => W.wasser(k, { z: -.03, form: (x, y) => clamp((-3.6 - y) / .3), ...W.WETTER.sturm, welle: .015, klar: .12, schaum: .15, stroemt: [.5, 0] });
  const regen = k => H.regen(k, 4, { nur: p => p[1] < -.05 });
  // drehendes Alarmlicht: Punkt der Leuchte und ein Schein, der durch den Raum streicht
  const alarm = (k, a = 1) => { const w = k.T * 5.2, v = Math.max(0, Math.cos(w)) ** 3; k.draw(c => { c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,60,40,${.13 * a * v})`; c.fillRect(0, 0, 1920, 1080); const p = k.p3(.12, 9.0, 2.86); if (p.z > .3) { const r = p.ppm * (.5 + .7 * v), g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, `rgba(255,120,90,${.8 * a})`); g.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); } }); };
  const LX = [2.05, 2.55, 3.05, 3.55];
  const lampe = (k, i, a) => { const p = k.p3(LX[i], 9.05, 1.88); if (p.z < .2 || a <= 0) return; const rot = i === 3, r = p.ppm * .5; k.draw(c => { c.globalCompositeOperation = 'screen'; c.globalAlpha = a; const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, rot ? 'rgba(255,90,60,.95)' : 'rgba(140,255,150,.85)'); g.addColorStop(.26, rot ? 'rgba(255,60,40,.5)' : 'rgba(110,240,130,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); }); };
  const zahl = (k, n, t0, t1) => k.text(String(n), { at: [1560, 250], size: 230, color: '#ffd23e', t0, t1, rot: 4 });
  P.reg('e06_kiste', (c, o, t) => { const w = o.wackel || 0; for (let i = 0; i < 6; i++) { c.save(); c.translate(-88 + i * 35, -78 - 10 * (i % 2) + w * Math.sin(t * 38 + i * 2) * 5); P.draw(c, 'e15_birne', { farbe: ['#b9544a', '#c96a5a', '#a94840'][i % 3], kipp: i * 40 }, t); c.restore(); } shape(c, rr(-120, -72, 240, 104, 6), '#c99a63', { lw: 9, shW: 24 }); line(c, [[-112, -36], [112, -36]], 5, 'rgba(110,70,35,.55)'); shape(c, rr(-62, -26, 124, 44, 5), '#fff3d6', { lw: 5, sh: false }); c.fillStyle = '#4a3350'; c.font = '34px Lilita'; c.textAlign = 'center'; c.fillText('KAPUTT', 0, 8); });

  // 1  Uhr 16:00 und Glocke. Auf "Alarm" schlaegt der Hammer: Glocke bebt, Licht dreht sich · neu: Kamerastoss · alarmglocke
  S(1, M, F('e_glocke'), k => {
    const a = k.w('Alarm') - .05; k.weg([0, .85, 'lin']); k.hand(2); raum(k); k.mood('m_ukulele'); k.sfx('alarmglocke', a, .8, { dauer: k.d - a }); if (k.t > a) alarm(k); du(k, [1.0, 8.0], { zu: [1.5, 6.4], kopf: [[a, 0], [a + .3, -52]], look: [[0, .2, .2], [1.0, -.2, .3], [a, 0, 0], [a + .12, -.6, -.8]], arms: [[0, 'down'], [a + .15, 'up']], emo: [[0, 'deadpan'], [a + .1, 'joy']], sp: { helm: 0, serviette: 0 }, squash: [[a, 0], [a + .1, -.05], [a + .4, 0]] });
    if (k.t > a) { const p = k.p3(.55, 9.0, 2.85), q = Math.sin(k.t * 90) * 5; k.draw(c => { c.lineCap = 'round'; for (let i = 0; i < 10; i++) { const w = i / 10 * 6.28 + .3, r = p.ppm * (.25 + .05 * ((k.t * 9 + i) % 1)); c.globalAlpha = .85; line(c, [[p.x + q + Math.cos(w) * r, p.y + Math.sin(w) * r], [p.x + q + Math.cos(w) * (r + p.ppm * .07), p.y + Math.sin(w) * (r + p.ppm * .07)]], 9, '#fff2b0'); } }); k.shake(a, .4, 7); }
  });
  // 2  "Endlich." DU strahlt, setzt den Helm mit beiden Haenden auf; hinten springen zwei auf und rennen · Augen leuchten · Schritte
  S([1, 'Endlich'], M, F('d_stange2_do'), k => {
    const h = k.w('Helm'); k.weg([.1, .6, 'lin']); k.hand(4); raum(k); k.sfx('alarmglocke', 0, .45, { von: 1, dauer: k.d }); k.sfx('stoff', h, .5); k.sfx('plopp', h + .55, .4);
    A(k, 'fw2', [[0, 2.6, 2.9], [k.d, -.4, 4.2, 'lin']], { blick: 152, legs: 'run', arms: 'run', emo: 'surprised' }); A(k, 'fw3', [[.25, 3.4, 2.2], [k.d + .4, .6, 1.6, 'lin']], { blick: 190, legs: 'run', arms: 'run', emo: 'shocked' });
    const auf = h + .38, f = du(k, [2.12, 6.15], { zu: [3.9, 8.3], arms: [[0, { L: [.5, .42, 'grip', 0, 'front'], R: [.5, .42, 'grip', 0, 'front'] }], [h - .1, { L: [.5, .42, 'grip', 0, 'front'], R: [.5, .42, 'grip', 0, 'front'] }], [auf, { L: [.5, -.75, 'grip', 0, 'front'], R: [.5, -.75, 'grip', 0, 'front'] }]], emo: [[0, 'joy'], [auf, 'determined']], squash: [[auf - .02, 0], [auf + .08, .07], [auf + .3, 0]], sp: { helm: k.t > auf ? 1 : 0, serviette: k.t > auf ? 1 : 0 } });
    const s = f.ppm / 400; if (k.t <= auf) { const u = T.EASE.io(clamp((k.t - h + .1) / (auf - h + .1))), hy = (f.handL[1] + f.handR[1]) / 2 - f.head[1]; k.draw(c => { c.translate(f.head[0], f.head[1] + W.mix(hy + 62 * s, 0, u * u)); c.scale(s, s); C.TEILE.HELM(c, true, { sp: { helm: 1, serviette: 1, snass: .6, rutsch: 0 }, s: 0, z: 1, w: 0, dreh: 0, t: k.t, st: {} }); }); }
    if (k.t <= auf + .35) for (const [p, d] of [[f.handL, -1], [f.handR, 1]]) k.draw(c => { c.translate(p[0], p[1]); c.scale(s, s); for (let i = 0; i < 4; i++) shape(c, rr(-20, -34 + i * 15, 34, 15, 7), C.du.skin, { lw: 5, sh: false }); }); alarm(k);
  });
  // 3  Stange. Beide Haende aussen herum, Knie umschlingen sie, zuegig gebremst, Landung in den Knien · Zaehler 37 springt auf 38 genau auf "achtunddreissig" · stange, landung
  S([1, 'Stange'], M, F('d_stange_do'), k => {
    const z8 = k.w('achtunddreißig'), la = Math.min(z8 + .35, 1.0); k.weg([.1, .7, 'lin']); k.hand(3); k.cam([[0, 980, 440, 1.12], [1.0, 980, 600, 1.2]]); raum(k); k.sfx('stange', 0, .8, { dauer: la }); k.sfx('landung', la, .7); k.shake(la, .25, 9); k.sfx('ding', z8, .35);
    zahl(k, 37, .02, z8); zahl(k, 38, z8, 9);
    const z = k.kf([[0, 3.1], [la, .045, 'an']]), zu = k.t < la + .1; // DU haengt HINTER der Stange: sie laeuft vor der Brust, die Finger liegen davor
    const f = du(k, [[0, 1.93, 6.42, 3.1], [la, 1.93, 6.42, .045, "an"], [9, 1.93, 6.42, .045]], { blick: -90, legs: [[0, 'klettern2'], [la - .1, 'jump'], [la, 'landen'], [la + .35, 'stand']], arms: [[0, 'ruetteln'], [la + .3, 'down']], greif: zu ? { L: [1.6, 6.22, z + .66], R: [1.6, 6.22, z + .47] } : undefined, emo: [[0, 'joy'], [la, 'joy'], [la + .4, 'proud']], schatten: z > .5 ? .3 : 1 });
    if (zu) for (const h of [.66, .47]) { const p = k.p3(1.6, 6.2, z + h), q = p.ppm / 400; k.draw(c => { c.translate(p.x, p.y); c.scale(q, q); for (let i = 0; i < 4; i++) shape(c, rr(-24, -32 + i * 16, 48, 16, 8), C.du.skin, { lw: 6, sh: false }); }); }
    alarm(k);
  });
  // 3b  Alle vier Lampen auf einmal: DU kommt angerannt, von hinten, die Tafel daneben frei
  S(2, M, F('e_paar'), k => { k.weg([0, .7, 'lin']); k.hand(2); raum(k, .26); k.sfx('raum', 0, .2, { was: 'r_uhr' }); const f = Math.sin(k.t * 3.2) * .1; [0, 1, 2].forEach(i => lampe(k, i, .6)); lampe(k, 3, .8 + f); du(k, [[0, -.1, 6.4], [1.0, .55, 7.35, 'out']], { blick: 60, legs: [[0, 'run'], [.95, 'stand']], arms: [[0, 'run'], [1.0, 'down']] }); });
  // 4  Tafel: Lampe eins, zwei, drei. Kamera haelt bei jeder, gruener Schein wandert ueber den Helm am unteren Rand · ding leise
  S([2, 'Klappe'], M, F('d_lampen'), k => {
    const w = [k.w('eins'), k.w('Zwei'), k.w('Drei')], g = [0, 1, 2].map(i => k.w('grün', i + 1)); k.weg([[0, 0], [w[1] - .45, .03, 'lin'], [w[1] + .15, .36, 'io'], [w[2] - .45, .38, 'lin'], [w[2] + .1, .68, 'io'], [k.d, .7, 'lin']]); k.hand(1.8); raum(k, .24); k.sfx('raum', 0, .2, { was: 'r_uhr' }); g.forEach(t => k.sfx('ding', t, .22)); g.forEach((t, i) => lampe(k, i, clamp((k.t - t + .15) * 6) * (.75 + .1 * Math.sin(k.t * 3))));
    lampe(k, 3, .5);
  });
  // 5  "Vier ist rot." Profil im roten Schein, langsames Pulsieren. Musik weg. 0,5 s
  S(3, M, F('d_lampen'), k => { k.weg([[0, .72], [.5, .95, 'io'], [k.d, .98, 'lin']]); k.hand(1.2); k.mood('keine'); raum(k, .18); const q = .7 + .3 * Math.sin(k.T * 3.2); lampe(k, 3, 1.1 * q); });
  S([3, 'rot'], M, F('e_du', { off: .12 }), k => { k.weg([.2, .5, 'lin']); k.hand(1.2); raum(k, .16); const q = .7 + .3 * Math.sin(k.T * 3.2); lampe(k, 3, 1.1 * q); du(k, [1.05, 7.35], { zu: [3.5, 8.7], kopf: -14, arms: 'down', emo: [[0, 'neutral'], [.3, 'worried']], look: [.5, -.35], licht: [.03, 0, '#ff6a4a', .85 * q], noblink: true }); k.draw(c => { c.globalCompositeOperation = 'screen'; c.fillStyle = `rgba(255,40,30,${.13 * q})`; c.fillRect(0, 0, 1920, 1080); }); });
  // 6  Quast mit der Kiste kaputter Birnen; haelt eine hoch, schuettelt sie am Ohr, nickt zufrieden · birnen_klirren
  S(4, M, F('e_quast'), k => {
    const z = k.w('zweimal') - .1; k.weg([0, .7, 'lin']); k.hand(2.2); raum(k, .24); k.sfx('birnen_klirren', .5, .6); k.sfx('birnen_klirren', z + .5, .35, { dauer: .4 }); lampe(k, 3, .8 + .2 * Math.sin(k.t * 3.2));
    const f = quast(k, [1.86, 8.5], { blick: -98, kopf: [[0, 0], [z, 0], [z + .4, 12]], arms: [[0, { L: [.22, .42, 'grip', 0, 'front'], R: [.22, .42, 'grip', 0, 'front'] }], [z, { L: [.55, -.62, 'grip', 7, 'front'], R: [.22, .42, 'grip', 0, 'front'] }]], hold: k.t > z + .1 ? { L: { p: 'e15_birne', s: 1.3, y: -20 } } : undefined, emo: [[0, 'smug'], [z + .4, 'proud']], look: [[0, -.3, .1], [z, -.6, -.1], [z + 1, 0, 0]], sp: {} });
    const s = f.ppm / 400; k.draw(c => { const a = k.t < z + .05 ? 1 : 0, X = f.handR[0] - 116 * s, Y = f.handR[1]; c.translate(X, Y + 22 * s); c.scale(s, s); P.draw(c, 'e06_kiste', { wackel: clamp((k.t - .45) * 5) * clamp((1.3 - k.t) * 4) }, k.t); for (const d of a ? [-1, 1] : [1]) for (let i = 0; i < 4; i++) shape(c, rr(d * 118 - 13, -52 + i * 17, 27, 17, 8), '#f0c4a4', { lw: 5, sh: false }); });
  });
  // 7  "Wer hat denn die Vier?" Quast in die Runde, Blick wandert von einem zum naechsten
  S(5, M, F('e_quast'), k => { k.weg([.75, 1, 'lin']); k.hand(2); raum(k, .22); lampe(k, 3, .8 + .2 * Math.sin(k.t * 3.2)); quast(k, [1.8, 8.4], { blick: -98, kopf: [[0, -28], [.5, -10], [1.1, 26], [k.d, 30]], look: [[0, -.6, 0], [.5, -.2, 0], [.95, .6, .1]], arms: [[0, 'down'], [.12, 'shrug'], [1.35, 'down']], emo: 'curious' }); });
  // 8  Niemand. Fuenf Gesichter, jedes sieht zum naechsten; am Ende DU, Blick auf die eigenen Schuhe. Nur ein Tropfen · Stille
  S(6, M, F('d_runde'), k => {
    k.weg([[0, .02], [k.d * .72, .93, 'io'], [k.d, 1, 'lin']]); k.hand(1.4); k.sfx('tropfen', k.d - .45, .7); regen(k); const L = ['fw1', 'fw2', 'fw3', 'fw4', 'quast']; const X = [-.90, -.26, .38, 1.02, 1.66];
    L.forEach((n, i) => { const t = .02 + i * .17; A(k, n, [X[i], 4.95 + .12 * (i % 2)], { blick: -86, kopf: [[t, -6], [t + .3, 52]], look: [[t, 0, 0], [t + .15, .8, .05]], arms: 'down', emo: ['neutral', 'worried', 'deadpan', 'awkward', 'curious'][i] }); });
    const f = du(k, [2.42, 4.95], { blick: -100, arms: 'down', emo: 'awkward', look: [[0, -.3, 0], [k.d * .55, -.3, 0], [k.d * .68, .15, 1]], pitch: [[k.d * .55, 0], [k.d * .75, .5]] }); H.triefe(k, f, 1);
  });
  // 9  Erst DU: Hand geht zur Tasche. Dann Tasche nah: Finger ziehen das Los heraus. Es haengt durch wie Stoff · herz setzt ein
  S(7, M, F('e_du'), k => { k.weg([.5, .8, 'lin']); k.hand(1.8); raum(k, .16); du(k, [.55, 7.45], { zu: [2.3, 6.6], arms: [[0, 'down'], [.45, { L: [.05, .62, 'flach', 0, 'front'], R: [.12, .9, 'relax'] }]], emo: 'awkward', look: [[0, .3, 0], [.35, .3, 0], [.5, -.3, 1]], pitch: [[.35, 0], [.75, .35]] }); });
  S([7, 'inzwischen'], M, F('d_haken'), k => {
    const h = k.w('holst') - .75; k.weg([.2, .5, 'lin']); k.hand(1.6); raum(k, .16); k.sfx('raum', .4, .5, { was: 'herz' }); k.sfx('stoff', h, .5); k.sfx('papier', h + .2, .35);
    const u = T.EASE.io(clamp((k.t - h + .15) / .75)); H.taschNah(k, { los: .85, nass: .2, farbe: FB, s: [[0, 6.6], [h, 7.4]], y: [[h, 640], [h + .8, 760]] });
    if (k.t > h - .35) H.losNah(k, { dreh: 0, weich: .85, s: 7.2, aermel: FB, hand: 'L', x: 960, y: W.mix(1330, 410, u) + (k.t < h ? 0 : 0), rot: W.mix(8, -5, u) + 2.5 * Math.sin(k.t * 7) * Math.exp(-3 * Math.max(0, k.t - h - .6)) });
  });
  // 10  UMDREHEN (Leitbewegung). DU halbnah, Karte vor der Brust in beiden Haenden, Blick faellt darauf · atem
  S([7, 'Und'], M, F('e_du'), k => {
    const t0 = k.w('drehst') - .1, d = k.kf(LOSDREH(t0, .95)); k.weg([.1, .8, 'lin']); k.hand(1.5); raum(k, .14); k.sfx('raum', 0, .6, { was: 'herz' }); k.sfx('atem', .2, .4); k.sfx('papier', t0 + .1, .5);
    const q = Math.abs(Math.cos(d * D)), a = .10 + .20 * q, f = du(k, [.45, 7.55], { zu: [2.6, 6.3], arms: { L: [a - .2, .36, 'platte', 0, 'front'], R: [a - .2, .36, 'platte', 0, 'front'] }, emo: [[0, 'worried'], [t0 + .8, 'curious']], look: [0, .8], pitch: .3, sp: { los: 0 }, noblink: k.t > t0 });
    const s = f.ppm / 400, m = [(f.handL[0] + f.handR[0]) / 2, (f.handL[1] + f.handR[1]) / 2 - 26 * s], b = Math.abs(f.handL[0] - f.handR[0]) / 2; k.draw(c => { c.translate(...m); c.scale(1.9 * s, 1.9 * s); losHinten(c, d, k.t); }); for (const h of [f.handL, f.handR]) k.draw(c => { c.translate(h[0], h[1] - 16 * s); c.scale(s, s); shape(c, rr(-11, -20, 22, 38, 11), C.du.skin, { lw: 6, sh: false }); });
  });
  // 11  Rueckseite: erst die ganze Karte, dann gleitet die Kamera an jedem Wort entlang und bleibt auf "weg" stehen
  S(8, M, F('e_du'), k => {
    const w = (q, n) => k.w(q, n), a = w('Wenn'), kl = w('Klappe'), so = w('Sonst'), s0 = 15, s1 = 28;
    const X = 960, SS = [[0, s0], [a - .35, s0 + 1.5, 'lin'], [a + .1, s1, 'io'], [so - .1, s1 + .6, 'lin'], [k.d, s1 + 2, 'lin']], FY = [[0, 0], [a - .35, 0], [a + .1, -8, 'io'], [kl - .1, -7, 'lin'], [so - .1, -4, 'io'], [so + .3, .2, 'io'], [k.d, .6, 'lin']], sk = k.kf(SS), Yk = 520 - k.kf(FY) * sk;
    // jedes vorgelesene Wort waechst kurz und wird dunkler
    const Z = ['Wenn', 'das', 'Wasser', 'bei', 'Rot', 'ist', 'Klappe', 'auf', 'Sonst', ['ist', 2], 'die', 'Stadt', 'weg'].map(q => Array.isArray(q) ? w(...q) : w(q)), z = i => { const t = k.t - Z[i] + .06; return t < 0 ? 0 : Math.min(1, t / .09) * (1 - .999 * W.gl(clamp((t - .28) / .3))); };
    const auf = w('ist', 2) - .05, nass = W.gl(clamp((k.t - auf) / .75));
    k.weg([.8, .9, 'lin']); k.hand(1.4); raum(k, .12); k.sfx('raum', 0, .7, { was: 'herz' }); k.sfx('tropfen', auf, .7); H.losNah(k, { dreh: 180, weich: .85, hinten: [], aermel: FB, hand: 'L', x: X, y: Yk, s: sk, rot: 0 });
    k.draw(c => { c.translate(X + Math.sin(k.t * .9) * 4, Yk + Math.sin(k.t * 1.7) * 3); c.rotate(Math.sin(k.t * 1.3) * .7 * D); c.scale(sk, sk);
      rueck(c, z, nass, () => { if (nass > 0) { const x = WEG.x, y = 7.6 + .8, g = c.createRadialGradient(x, y, 0, x, y, 6.5 * (.5 + .5 * nass)); g.addColorStop(0, `rgba(150,118,70,${.34 * Math.min(1, nass * 3)})`); g.addColorStop(.8, `rgba(150,118,70,${.26 * Math.min(1, nass * 3)})`); g.addColorStop(.93, `rgba(120,90,50,${.42 * Math.min(1, nass * 3)})`); g.addColorStop(1, 'rgba(120,90,50,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 6.6, 6.2, 0, 0, 7); c.fill(); } }); const x = WEG.x, y = WEG.y, f = (k.t - auf + .22) / .22, u = k.t - auf;
      if (f > 0 && f < 1) { c.save(); c.translate(x + 1, y - 34 * (1 - f * f)); shape(c, q => { q.moveTo(0, -3.4); q.quadraticCurveTo(2.2, -.4, 1.7, 1.1); q.quadraticCurveTo(0, 3, -1.7, 1.1); q.quadraticCurveTo(-2.2, -.4, 0, -3.4); q.closePath(); }, '#bfe3f2', { lw: .35, sh: false }); shape(c, ell(-.6, .5, .4, .7), '#ffffff', { lw: 0, sh: false }); c.restore(); }
      if (u > 0 && u < .35) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3, d = 2.6 + u * 30 * (.6 + .4 * rnd(i)); c.globalAlpha = 1 - u / .35; shape(c, ell(x + Math.cos(a) * d, y + Math.sin(a) * d * .7 - 10 * u + 40 * u * u, .5, .5), '#bfe3f2', { lw: .2, sh: false }); } c.globalAlpha = 1; });
  });
  // 12  DUs Augen sehr nah, Helmrand, ein Tropfen haengt und faellt · 0,8 s · Herz schneller
  S([8, 'weg'], M, F('e_du', { off: .3 }), k => { k.weg([.95, 1, 'lin']); k.hand(1.6); k.sfx('raum', 0, .8, { was: 'herz_schnell' }); k.sfx('tropfen', .55, .6); const f = du(k, [1.9, 6.72], { zu: [2.6, 6.33], arms: 'down', emo: [[0, 'worried'], [.12, 'shocked']], look: [[0, 0, .8], [.35, .1, .6], [.6, 0, 0]], noblink: true, weich: 0 }); H.triefe(k, f, 1, { breit: 160, ab: -60 }); });
  // 13  "Warum steht das denn hinten?" DU hebt den Kopf, haelt das Los vorwurfsvoll hoch
  S(9, M, F('e_du'), k => { k.weg([.2, .6, 'lin']); k.hand(2); raum(k, .22); const f = du(k, [.5, 7.5], { zu: [2.4, 6.9], kopf: 0, arms: [[0, { L: [.1, .1, 'platte', 0, 'front'], R: [.12, .9, 'relax'] }], [.35, { L: [.98, .02, 'platte', 0, 'front'], R: [.12, .9, 'relax'] }]], emo: [[0, 'shocked'], [.3, 'annoyed']], look: [.3, -.4], pitch: [[0, .2], [.3, -.1]], sp: { los: 0 } }); const s = f.ppm / 400; k.draw(c => { c.translate(f.handL[0] - 6 * s, f.handL[1] - 62 * s); c.rotate(-.12); c.scale(2.2 * s, 2.2 * s); losHinten(c, 180, k.t); }); k.draw(c => { c.translate(f.handL[0] - 6 * s, f.handL[1] - 14 * s); c.scale(s, s); shape(c, rr(-11, -20, 22, 38, 11), C.du.skin, { lw: 6, sh: false }); }); });
  // 14  Quast, sehr freundlich, beugt sich vor. Gegenschuss ueber DUs Helm
  S(10, M, F('e_paar'), k => { k.weg([.1, .45, 'lin']); k.hand(1.8); raum(k, .22); lampe(k, 3, .8); quast(k, [1.95, 7.55], { zu: [1.2, 6.2], lean: [[0, 0], [.4, -9]], arms: [[0, 'down'], [.1, 'hips']], emo: 'curious', look: [-.2, .5], tilt: [[0, 0], [.4, 8]] }); du(k, [.42, 6.55], { zu: [1.95, 7.6], arms: 'down', emo: 'worried', weich: 2.5 }); });
  // 15  Derselbe Blick, der Platz ist leer: nur nasse Fusspuren. Quasts Augen wandern hinterher
  S([10, 'was'], M, F('e_paar', { off: .55 }), k => {
    k.weg([.45, .6, 'lin']); k.hand(1.4); raum(k, .24); k.sfx('schritte_flur', 0, .5, { dauer: .5 }); lampe(k, 3, .8); for (let i = 0; i < 5; i++) { const x = 1.2 - .27 * i, y = 7.5 - .2 * i, p = k.p3(x + (i % 2 ? .1 : -.1), y, .004); if (p.z > .4) k.draw(c => { c.globalAlpha = .55; c.fillStyle = '#2b3550'; c.beginPath(); c.ellipse(p.x, p.y, p.ppm * .11, p.ppm * .035, .5, 0, 7); c.fill(); c.globalAlpha = .6; c.fillStyle = '#c9dcec'; c.beginPath(); c.ellipse(p.x - 3, p.y - 2, p.ppm * .05, p.ppm * .01, .5, 0, 7); c.fill(); }); }
    quast(k, [1.95, 7.55], { zu: [1.2, 6.2], lean: -9, arms: 'hips', emo: [[0, 'curious'], [.5, 'confused']], look: [[0, -.2, .5], [.35, -.2, .5], [.5, -1, .3]], kopf: [[.45, 0], [.85, -38]], tilt: 8 });
  });
  // 16  Leerer Helmhaken schaukelt aus
  S(11, M, F('d_haken'), k => { k.weg([.3, .7, 'lin']); k.hand(1.4); raum(k, .22); k.sfx('klinke_leerdreh', 0, .3, { dauer: .4 }); const p = k.p3(6.3, 6.1, 1.98), s = p.ppm / 400, w = 26 * Math.exp(-1.1 * k.t) * Math.cos(k.t * 9.5); k.draw(c => { c.translate(p.x, p.y); c.rotate(w * D); c.scale(s, s); line(c, [[0, 0], [0, 48], [-10, 62], [-28, 60], [-32, 44]], 19, INK); line(c, [[0, 0], [0, 48], [-10, 62], [-28, 60], [-32, 44]], 10, '#c9a24a'); shape(c, ell(0, 0, 11, 11), '#8d7a4a', { lw: 5, sh: false }); }); });
  // 17  Draussen: DU rennt durch das Wasser davon (Profil), zwei Feuerwehrleute stehen mit dem Boot da und sehen nach · waten, spritzwasser
  S([11, 'schon'], M, F('d_aussen', { off: .25 }), k => { k.weg([.3, .7, 'lin']); k.hand(3.5); k.sfx('raum', 0, .5, { was: 'r_regen' }); k.sfx('waten', 0, .8); H.regen(k, 4, { tiefe: 'hinten' }); A(k, 'fw1', [-2.55, -6.5, -.15], { blick: [[0, 0], [.3, 0], [.7, 14]], arms: { L: [.2, .5, 'grip', 0, 'front'], R: [-.1, .5, 'grip', 0, 'front'] }, emo: 'surprised' }); A(k, 'fw2', [-.35, -5.55, -.13], { blick: [[0, -90], [.35, -90], [.75, -12]], arms: 'down', emo: 'surprised' }); du(k, [[0, .6, -5.0, -.12], [k.d + .1, 4.4, -5.0, -.12, 'lin']], { blick: 0, kopf: 34, legs: 'run', arms: 'run', lean: 10, emo: 'determined' }); wasser(k); H.regen(k, 4, { tiefe: 'vorn' }); });
};
