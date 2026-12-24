// Kapitel 22 auswerfen: Irmi bruellt, 64 Schnuere, der Schwan jagt, der Schuh bleibt. Fahrten: e2d_see_e.py (el*, ei*, ea*), eigene e2d_see_e22.py (e22*).
// Bildrichtungen quer zum Steg (el3, e22f, ea4): Ufer links, See rechts.
const R1 = require('../../engine/rig');
module.exports = (S, H) => {
  const E = require('./_teil_e')(S, H), { P, EASE, rnd, shape, line, ell, smooth, shade } = H, { See, WZ } = E;
  const DU = 'du13', IRMI = 'irmimantel', NASS = 'irminass', QUAST = 'quastangel', PELIN = 'pelin', MAMA = 'mama';
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), LEER = 'e2d_see_leer', M3 = 'e2d_see_m3', M4 = 'e2d_see_m4', F = (n, off) => ({ fahrt: 'e2d_see_' + n, ...(off ? { off } : {}) });
  const TROPFEN = ['#eafaff', '#a9dcf2', '#ffffff'];

  // ---------- Bausteine ----------
  // Irmis Bruellen: Ringe aus _ep2.js (gelb, mittlere Dicke). a = Figur (Ring beginnt ausserhalb des Kopfs) oder x, y, r0 im Bild; n Ringe, je Abstand s
  const RINGE = require('./_ep2.js')(H).ringe;
  function ring(k, { a, x, y, r0, t0 = 0, n = 3, je = .3, ...o }) { if (a) { x = a.head[0]; y = a.head[1] + a.r * .25; r0 = a.r * 1.42; } const al = []; for (let i = 0; i < n; i++) al.push(k.t - t0 - i * je); RINGE(k, x, y, r0, 100, al, { dauer: 1, m: 1.5, ...o }); }
  // Pose: Haende schuetzend auf dem Kopf
  const R2 = require('../../engine/rig2'); if (!R1.ARMS.e22_schutz) { R1.ARMS.e22_schutz = { L: [.2, -.9, 'open', 0, 'front'], R: [.2, -.9, 'open', 0, 'front'] }; R2.A3.e22_schutz = { k: [74, -104] }; }
  P.reg('e22_hut', (c, o) => { c.save(); c.translate(0, 110); R1.intern.hat(c, { hat: o.hut, hatC: o.farbe }, 0, 0); c.restore(); });
  const hut = (k, a, sp, u, vx, vy) => { if (u < 0) return; const s = a.r / 150; k.draw(c => { c.translate(a.head[0] + vx * u, a.head[1] - 110 * s - vy * u + 700 * u * u); c.rotate(u * (vx < 0 ? -3.2 : 3.2)); c.scale(s, s); P.draw(c, 'e22_hut', { hut: sp.hat, farbe: sp.hatC }, 0); }); };
  // Schnur durch die Welt: A -> B (Meter), h = Bogenhoehe, u = schon geflogen; Haken an der Spitze
  const wurf = (k, A, B, h, u, o = {}) => { if (u <= 0) return; u = Math.min(1, u); const Q = t => k.p3(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t + 4 * h * t * (1 - t));
    k.draw(c => { c.beginPath(); let auf = 0; for (let i = 0; i <= 26; i++) { const q = Q(i / 26 * u); if (q.z < .35) { auf = 0; continue; } auf ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); auf = 1; } c.strokeStyle = o.farbe || 'rgba(255,255,255,.9)'; c.lineWidth = o.breit || 2.6; c.stroke();
      const q = Q(u); if (o.haken !== 0 && q.z > .5) { c.translate(q.x, q.y); c.rotate(o.rot || 0); const s = cl(q.ppm / 400 * (o.gross || 2.2), .28, 1.7); c.scale(s, s); P.draw(c, 'e_haken', {}, 0); } }); };
  const haken = (k, x, y, s, rot = 0) => k.draw(c => { c.translate(x, y); c.rotate(rot); c.scale(s, s); P.draw(c, 'e_haken', {}, 0); });
  const strich = (k, L, w = 4) => k.draw(c => { c.beginPath(); c.moveTo(...L[0]); L.length > 2 ? c.quadraticCurveTo(...L[1], ...L[2]) : c.lineTo(...L[1]); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = w; c.stroke(); });
  const irmiSteht = (k, o = {}) => k.actor(IRMI, { welt: [0, 9.0, 0], blick: -90, ruhig: true, legs: 'stand', arms: 'down', ...o });
  const FAEUSTE = { L: [.5, .7, 'fist'], R: [.5, .7, 'fist'] };
  const quast = (k, o = {}) => k.actor(QUAST, { welt: [-1.5, -1.7, .26], blick: 82, ruhig: true, emo: 'deadpan', ...o });
  // Spritzer rund um einen Weltpunkt (Bugwelle)
  const gischt = (k, x, y, br, o = {}) => { const p = k.p3(x, y, WZ); k.draw(c => { for (let i = 0; i < (o.n || 26); i++) { const T = .5 + rnd(i) * .35, u = ((k.t + rnd(i + 40) * T) % T) / T, d = i % 2 ? 1 : -1, X = p.x + d * p.ppm * br * (.35 + u * (.5 + rnd(i + 5))) + (o.zug || 0) * u * p.ppm, Y = p.y - p.ppm * (o.hoch || .9) * (.4 + rnd(i + 9)) * 3.2 * u * (1 - u), r = p.ppm * (o.gross || 1) * (.035 + .05 * rnd(i + 3)) * (1 - u * .5); shape(c, ell(X, Y, r), i % 3 ? '#eafaff' : '#a9dcf2', { lw: 4, sh: false }); } }); };
  const tempo = (k, y0, y1, n, dir = 1, a = .8) => k.draw(c => { for (let i = 0; i < n; i++) { const L = 260 + rnd(i) * 520, x = ((rnd(i + 9) * 2600 + dir * k.t * (3200 + rnd(i + 4) * 1800)) % 2600 + 2600) % 2600 - 400, y = y0 + rnd(i + 20) * (y1 - y0); c.globalAlpha = a * (.5 + .5 * rnd(i + 2)); line(c, [[x, y], [x + L, y]], 5 + rnd(i + 6) * 6, '#ffffff'); } });
  const boot3 = E.boot('m3'), boot4 = E.boot('m4'), DU4 = boot4(-.76, .34, .45), DU3 = boot3(-.76, .34, .45);
  const du4 = (k, o = {}) => { const a = E.duBoot(k, 'm4', { emo: 'worried', pitch: -.5, ...o }); E.saum(k, DU4[0], DU4[1], .2); return a; };
  const du3 = (k, o = {}) => { const a = E.duBoot(k, 'm3', o); E.saum(k, DU3[0], DU3[1], .17); return a; };
  const HALS = u => [1.64 - .12 * u, (rnd(u * 91) - .5) * .24, .85 + u * 1.15]; // Schwanenhals in Bootkoordinaten, u 0 unten .. 1 oben
  // Schwan in voller Fahrt; unter der Wasserlinie (Punkt naechst der Kamera: kx, ky) wird abgeschnitten
  const jagd = (k, x, y, du, kx = 0, ky = 0) => { const q = k.p3(x + kx, y + ky, WZ), c = k.ctx; k.nass = 1; c.save(); c.beginPath(); c.rect(-200, -200, 2400, q.y + 200); c.clip(); const a = See.schwan(k, { welt: [x, y], kurs: -90, zustand: 'tief', figur: DU, wippen: 3, du: { noblink: true, emo: 'scared', ...du } }); c.restore(); return a; };

  // ---------- Z1-2 Aufstehen, Luft holen, Bruellen ----------
  S(1, LEER, F('e22i'), k => { k.mood('spannung'); k.weg([0, 1, 'lin']);
    k.actor(IRMI, { welt: [[0, 0, 8.52, 0], [.55, 0, 8.52, 0], [1.05, 0, 8.98, 0, 'io']], blick: 90, legs: [[0, 'sit'], [.6, 'stand']], seat: E.sitzE(k, IRMI, .43), arms: [[0, 'lap'], [.6, 'down']], crouch: [[0, 0], [.6, .3], [1.1, 0]], emo: [[0, 'neutral'], [.7, 'determined']], look: [0, .1], ruhig: true, tiefe: -.1 }); k.sfx('creak', .5, .5); });
  S([1, 'holt'], LEER, F('e22a'), k => { k.cam([[0, 960, 540, 1.02], [2.4, 960, 600, 1.2]]); k.weg([.2, 1, 'lin']); const t = k.w('Luft');
    irmiSteht(k, { blick: [[0, 40], [.65, -86]], emo: [[0, 'determined'], [t + .2, 'strain']], pitch: [[t, 0], [t + 1.4, -1]], lean: [[t, 0], [t + 1.5, -5]], s: [[t, 1], [t + 1.5, 1.05]], arms: [[0, 'down'], [t + .1, 'hips']], talk: [[t, 0], [t + .15, .55], [t + 1.4, .75]], noblink: true }); k.sfx('gasp', t, .8); });
  S([1, 'Beim'], LEER, F('el5'), k => { k.weg([.2, .5, 'lin']); E.angler(k, {}); irmiSteht(k, { arms: 'hips' }); quast(k, { arms: 'behind' }); });
  S(2, LEER, F('e22b'), k => { k.weg(.5); k.shake(0, .9, 14);
    const a = irmiSteht(k, { emo: 'angry', noblink: true, pitch: -.15, arms: FAEUSTE, talk: [[0, .1], [.12, 1], [.55, .95], [.68, .25], [.82, 1], [1.4, .9]] }); ring(k, { a, n: 5, je: .3, weit: 760, dauer: 1.3 }); k.sfx('horn', 0, .35); k.sfx('bass_drop', 0, .5); });
  S([2, 'Das'], LEER, F('el6'), k => { k.weg([.35, .75, 'lin']); k.shake(.15, .6, 8); const irm = k.p3(0, 9, 1.35), T0 = a => .05 + Math.hypot(a.x, a.y - 9) / 22, da = a => k.t > T0(a);
    ring(k, { x: irm.x, y: irm.y, r0: 120, n: 5, je: .2, flach: .72, weit: 1300, m: 2.2 }); // hinter den Figuren, Gesichter bleiben frei
    const L = E.angler(k, { emo: a => da(a) ? 'shocked' : 'neutral', arms: a => da(a) ? { L: [.62, -.35, 'open'], R: [.62, -.35, 'open'] } : E.RUTE, mehr: a => { const u = cl((k.t - T0(a)) / .22); return { rot: (a.x < 0 ? -14 : 14) * u, pitch: -u, noblink: true, sp: u > .05 ? { hat: undefined } : {} }; } });
    for (const i in L) { const sp = k.E.cast['e2d_a' + (i * 7 % 16)]; if (sp.hat) hut(k, L[i], sp, k.t - T0(E.A[i]), (E.A[i].x < 0 ? -1 : 1) * (60 + rnd(+i) * 120), 330 + rnd(+i + 3) * 160); } irmiSteht(k, { arms: FAEUSTE }); k.sfx('whoosh2', .1, .8); });
  S([2, 'der'], LEER, F('e22m'), k => { k.weg(.5); const t = .62, da = k.t >= t; ring(k, { x: 960, y: -700, r0: 500, n: 4, je: .26, weit: 1900, m: 1.6 });
    const m = k.actor(MAMA, { welt: [3.4, -3.3, .393], blick: 78, legs: 'sit', seat: E.sitzE(k, MAMA, .43), arms: 'lap', emo: 'sleep', ruhig: true, tilt: [[t, 6], [t + .1, 10], [t + .35, 6]], tiefe: -.12, noblink: true, sp: da ? { hat: 'straw', hatC: '#e6cf8f' } : {} });
    k.actor(PELIN, { welt: [4.75, -3.0, .365], blick: 100, arms: 'cheeks', emo: 'strain', lean: 6, ruhig: true, noblink: true });
    if (!da) k.draw(c => { const u = k.t / t, s = m.r / 150, X = m.head[0], Y = m.head[1] - 110 * s; c.translate(X - 900 * (1 - u), Y - 420 * (1 - u) * (.3 + u)); c.rotate(-12.566 * (1 - u) * .5); c.scale(s, s); P.draw(c, 'e22_hut', { hut: 'straw', farbe: '#e6cf8f' }, 0); }); k.sfx('plopp', t, .6); });

  // ---------- Z3-7 Herr Quast, sehr leise ----------
  S(3, LEER, F('e22j'), k => { const M = R1.ARMS.mouth.R, h0 = M[2]; M[2] = 'pointup'; // Finger statt flacher Hand, nur fuer diese Figur
    k.mood('schleich'); k.weg([0, .7, 'lin']); const t = k.w('Finger');
    quast(k, { arms: [[0, 'behind'], [t - .25, 'mouth']], tilt: [[0, -9], [.7, 0]], look: [0, .05], noblink: true }); M[2] = h0; });
  S(4, LEER, F('e22k'), k => { k.weg(.5); const t = k.w('keiner'); quast(k, { arms: 'behind', noblink: true, tilt: [[t - .1, 0], [t + .5, -4]] }); });
  S(5, LEER, F('e22b'), k => { k.mood('spannung'); k.weg(.5); k.shake(0, .5, 10); const a = irmiSteht(k, { emo: 'angry', noblink: true, arms: FAEUSTE, pitch: -.15, talk: [[0, 1], [.25, .9], [.36, .2], [.5, 1], [.8, .5], [.95, 1], [1.2, .5], [1.35, 1], [1.7, .2]] }); ring(k, { a, n: 5, je: .34, weit: 760, dauer: 1.3 }); });
  S([5, 'Jetzt'], LEER, F('e22o'), k => { k.weg(.5); const a = irmiSteht(k, { welt: [0, 8.98, 0], blick: -80, emo: 'annoyed', noblink: true, arms: [[0, 'down'], [.15, { L: [.24, .95, 'relax'], R: [.05, -.08, 'point', 0, 'front', undefined, -.98] }]] }); ring(k, { a, n: 3, je: .4 }); });
  S(6, LEER, F('e22k'), k => { k.mood('schleich'); k.weg(.5); quast(k, { blick: [[0, 74], [.35, 74], [1.25, 98]], look: [[0, .2, .1], [.3, -.6, -.05]], arms: 'behind', noblink: true }); });
  S([6, 'hin'], M3, F('e22g', .12), k => { k.weg(.5); k.cam([990, 590, 1.2]); k.nass = 1; See.sitzt(k, DU, 'm3', 'du', { arms: 'wave', emo: 'worried' }); k.sfx('bubbles', .3, .3); });
  S([7, 'klappt'], LEER, F('e22j', .1), k => { k.weg(1); const t = k.w('zu') + .05;
    quast(k, { arms: { L: [-.1, .42, 'grip', 0, 'front', undefined, .5], R: [-.2, .5, 'open', 0, 'front', undefined, .5] }, hold: { L: { p: 'e_heft', auf: k.t < t - .3 ? 1 : k.t > t ? 0 : 1 - (k.t - t + .3) / .3, s: 1.5, x: -30, y: 40, under: false } }, look: [[0, -.2, -.05], [.35, .1, .7], [t, .1, .7], [t + .1, 0, 0]], emo: [[0, 'deadpan'], [t, 'determined']], noblink: true }); k.sfx('knock', t, .7); });
  S(8, LEER, F('e22n'), k => { k.mood('gross'); k.weg([0, 1, 'aus']); k.shake(0, .3, 8); const t = k.w('Alle'); quast(k, { emo: 'determined', noblink: true, lean: 3, arms: [[0, FAEUSTE], [t, { L: [.1, .75, 'fist'], R: [.55, -.55, 'point'] }]] }); k.sfx('whoosh', t, .5); });

  // ---------- Z9 Vierundsechzig Haken ----------
  S(9, LEER, F('e22h'), k => { k.weg([0, .8, 'lin']); const t = .42; E.angler(k, { emo: 'determined', arms: () => k.t > t ? { L: [.16, -.1, 'grip', 0, 'front', undefined, .7], R: [.05, 0, 'grip', 0, 'front', undefined, .7] } : { L: [.3, -.8, 'grip'], R: [.2, -.85, 'grip'] }, mehr: () => ({ pitch: -.3 }) });
    E.A.forEach((a, i) => wurf(k, [a.x, a.y + 1.6, 2.3], [a.x * .5 + 1, 22, 2], 3.4 + rnd(i + 4) * 1.6, (k.t - t - rnd(i) * .15) / 1.9, { gross: 3 })); irmiSteht(k, { blick: 80, arms: 'hips' }); k.sfx('whoosh', t, .9); });
  S([9, 'in'], LEER, F('el11'), k => { k.weg([0, .5, 'lin']); E.angler(k, { emo: 'determined' }); quast(k, { arms: 'pointL' }); irmiSteht(k, { blick: 80, arms: 'hips' });
    E.A.forEach((a, i) => wurf(k, [a.x, a.y + 2.4, 2.1], [a.x * .5 + (rnd(i) - .5) * 3, 19, 2 + rnd(i + 70) * 4], 2.5 + rnd(i + 8) * 2.5, .16 + (k.t - rnd(i + 5) * .25) / 1.5, { gross: 4.2, rot: -.5 + rnd(i) })); k.sfx('swish', .2, .7); k.sfx('swish', .6, .7); });
  S([9, 'Du'], M3, F('ei2'), k => { k.weg(.4); const z = [[-.5, -.4], [-.35, .95], [-1.6, -.5], [-1.9, 1.3], [-1.1, 1.25], [-.15, .62], [-2.5, .1], [-2.7, 1.5], [-1.3, -.8], [-.2, -.1], [-2.1, -.9]].map((q, i) => [.12 + i * .075, boot3(q[0], q[1], 0)]);
    const fern = k.p3(...DU3).z, platsch = h => { for (const [t0, p] of z) if (k.t > t0 && (k.p3(...p).z > fern) === h) { const q = k.p3(p[0], p[1], WZ); k.fx('burst', { x: q.x, y: q.y, t0, n: 6, v: 330, up: 1, shape: 'drop', colors: TROPFEN, dur: .5 }); See.wellen(k, p[0], p[1], { t0, r0: .05, r1: .5, n: 2, tempo: .8 }); } };
    for (const [t0, p] of z) wurf(k, [p[0], p[1] - 9, 7], [p[0], p[1], WZ], 0, (k.t - t0 + .16) / .16, { haken: k.t < t0 ? 1 : 0 });
    platsch(true); du3(k, { emo: [[0, 'worried'], [.2, 'strain']], arms: [[0, 'lap'], [.12, 'e22_schutz']], dy: [[.1, 0], [.4, 45]], pitch: [[.1, 0], [.4, .9]], tilt: 4 });
    platsch(false); for (const t of [.2, .45, .7]) k.sfx('plopp', t, .6); });
  S([9, 'Fünfzig'], M3, F('ei1'), k => { k.weg([.1, .7, 'lin']); const L = []; for (let i = 0; i < 42; i++) L.push([.1 + i * .03, boot3(...HALS((i * .618) % 1)), i]);
    for (const [t0, p, i] of L) wurf(k, [p[0] - 6 + rnd(i) * 12, p[1] - 40, 4 + rnd(i + 3) * 6], p, 1.5, 1, { haken: 0, breit: 2.4, farbe: `rgba(255,255,255,${.85 * cl((k.t - t0 + .1) / .1)})` });
    du3(k, { emo: 'shocked', look: [-.2, -.5], pitch: -.4, arms: 'cheeks', noblink: true });
    for (const [t0, p, i] of L) if (k.t > t0) { const q = k.p3(...p); haken(k, q.x, q.y, .85, Math.sin((k.t - t0) * 40) * Math.exp(-(k.t - t0) * 7) * .8 + (rnd(i) - .5) * 1.2); k.fx('impact', { x: q.x, y: q.y, t0, s: .22, dur: .2 }); }
    for (let i = 0; i < 6; i++) k.sfx('thud', .12 + i * .2, .45); });
  S([9, 'Dreizehn'], LEER, F('el4'), k => { k.weg(.2); const M = k.p3(.35, 22, 2.7), t = .75, z = Math.max(0, k.t - t), Y = M.y + 260 * z * z;
    for (let i = 0; i < 13; i++) { const l = i % 2, x0 = l ? 2000 : -80, y0 = 1000 - (i * 71) % 620, u = cl((k.t - .02 * i) / (t - .2)), X = x0 + (M.x + (rnd(i) - .5) * 120 - x0) * u, yy = y0 + (Y + (rnd(i + 5) - .5) * 100 - y0) * u - 660 * u * (1 - u); strich(k, [[x0, y0], [(x0 + X) / 2, Math.min(y0, yy) - 120], [X, yy]]); haken(k, X, yy, 2.1, (rnd(i + 2) - .5) * 5 + (k.t > t ? Math.sin(k.t * 9 + i) * .1 : 0)); }
    if (k.t > t) k.draw(c => { for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(M.x, Y, 62 + i * 9, 40 + i * 7, i * .8, 0, 7); c.lineWidth = 4; c.strokeStyle = '#ffffff'; c.stroke(); } });
    k.fx('impact', { x: M.x, y: M.y, t0: t, s: 1.1, dur: .35 }); k.sfx('metal', t, .7); });
  const PAAR = [34, 36];
  S([9, 'sich'], LEER, F('e22c'), k => { k.weg([0, .6, 'lin']); const t = .3, u = cl((k.t - t) / .16), li = i => i === PAAR[0] ? 1 : -1;
    const L = E.angler(k, { emo: (a, i) => PAAR.includes(i) ? k.t < t ? 'determined' : 'deadpan' : 'neutral', blick: (a, i) => i === PAAR[0] ? [[0, 92], [t + .3, 92], [t + .75, 42]] : i === PAAR[1] ? [[0, 93], [t + .3, 93], [t + .75, 142]] : a.blick, mehr: (a, i) => PAAR.includes(i) ? { noblink: true, dx: li(i) * -34 * u, tilt: li(i) * -7 * u } : {} });
    const a = L[PAAR[0]], b = L[PAAR[1]]; if (a && b) for (const [p, q, d] of [[a, b, 1], [b, a, -1]]) { const x = q.neck[0] + (q.x < p.x ? 1 : -1) * q.r * .45, y = q.neck[1] + q.r * .25, h = p.handR; strich(k, [h, [(h[0] + x) / 2, (h[1] + y) / 2 - 150 * (1 - u) + 60 * u * d], [x, y]]); haken(k, x, y, 1.5, d * .9); } k.sfx('zip', .05, .5); k.sfx('streng', t, .5); });
  S([9, 'Einer'], LEER, F('e22n', -.1), k => { k.mood('schleich'); k.weg(0); const t = k.w('Hut'), ab = k.t > t;
    const a = quast(k, { arms: 'behind', noblink: true, look: [[t + .5, 0, 0], [t + .75, 0, -.9]], kopf: 0, sp: ab ? { hat: undefined } : {} }), s = a.r / 150, x = a.head[0] + 6, y = a.head[1] - a.r * 1.4;
    const u = ab ? 1 : cl((k.t - t + .35) / .35), h = ab ? EASE.io(cl((k.t - t - .05) / .55)) * a.r * .72 : 0, X = x + 160 * (1 - u), Y = -60 + (y + 60) * u - h; if (u > 0) strich(k, [[x + 160, -60], [X, Y]]);
    if (ab) k.draw(c => { c.translate(a.head[0], a.head[1] - 110 * s - h); c.rotate(h ? .12 + Math.sin(k.t * 5) * .05 : 0); c.scale(s, s); P.draw(c, 'e22_hut', { hut: k.E.cast[QUAST].hat, farbe: k.E.cast[QUAST].hatC }, 0); }); if (u > 0) haken(k, X, Y, 1.5); k.sfx('plopp', t, .7); });
  S(10, LEER, F('e22k', -.12), k => { k.mood('gross'); k.weg(.5); k.shake(.12, .3, 9); quast(k, { emo: 'determined', arms: { L: [.1, .75, 'fist'], R: [.5, -.5, 'fist'] }, noblink: true, sp: { hat: undefined } }); });

  // ---------- Z11-12 Der Schwan ----------
  S(11, LEER, F('el10', -.05), k => { k.weg(.6); const u = EASE.out(cl(k.t / .3)); E.angler(k, { emo: 'strain', arms: { L: [0, .3, 'grip', 0, 'front', undefined, .5], R: [-.1, .36, 'grip', 0, 'front', undefined, .55] }, mehr: () => ({ rot: 17 * u, noblink: true }) });
    E.A.forEach(a => a.x < -3 && a.reihe === 0 && wurf(k, [a.x, a.y + 2.6, 1.9], [1, 60, 2], 0, 1, { haken: 0, breit: 3 })); k.sfx('streng', 0, .8); });
  S([11, 'schießt'], LEER, F('e22f', .1), k => { k.weg([0, 1, 'lin']); const y = 50 - 21 * Math.pow(cl(k.t / (k.d + .15)), 1.5), x = 4; for (let i = 0; i < 9; i++) wurf(k, [x - 4 + i, y - 40, 3], [x, y - 1.2, 1.3 + i * .08], -.2, 1, { haken: 0 });
    tempo(k, 560, 900, 16, 1, .5); See.spur(k, x, y, -90, { laenge: 16, a: .9 }); jagd(k, x, y, { arms: 'up' }, .38); gischt(k, x, y - 1.3, .9, { n: 34, zug: 1.4, hoch: .8 }); k.sfx('engine', 0, .4); k.sfx('splash', .1, .9); k.sfx('whoosh', .3, .9); });
  const backen = k => c => { const hell = k.E.cast[DU].skin || '#f3c6a0'; for (const d of [-1, 1]) { const w = d < 0 ? Math.sin(k.t * 47) : Math.sin(k.t * 39 + 1), A = [[d * 128, 24], [d * (172 + w * 14), 30 + w * 14], [d * (192 + w * 16), 66 + w * 18], [d * (160 + w * 10), 106 + w * 12], [d * 104, 112]]; c.beginPath(); smooth([[d * 70, 50], ...A, [d * 74, 100]])(c); c.fillStyle = H.col(hell); c.fill(); line(c, A, 9); line(c, [[d * 118, 52], [d * (146 + w * 8), 60 + w * 8]], 5); } };
  S([11, 'So'], M3, F('ei2'), k => { k.weg(1); k.shake(0, k.d + 1, 7); tempo(k, 60, 1040, 20, -1, .35); du3(k, { emo: 'strain', pitch: -.2, arms: 'armrest', noblink: true, talk: [[0, .8], [.2, 1], [.4, .75], [.6, 1], [.8, .8], [1, 1], [1.2, .75], [1.4, 1], [1.8, .8]], overHead: backen(k) }); k.fx('speed', { x: 960, y: 470, r: 640, a: .8 }); gischt(k, DU3[0], DU3[1] - .5, .55, { n: 26, hoch: .35, gross: .4 }); k.sfx('wind', 0, .8); });
  S(12, M4, F('ea2'), k => { k.weg(.5); k.mood('spannung'); du4(k, { hoeher: .11, pitch: -.7, look: [[0, 0, .9], [.7, 0, .9], [.95, 0, 0]], dy: [[0, 0], [1.6, 8]], noblink: true }); k.sfx('bubbles', .2, .6); });
  S([12, 'Noch'], LEER, F('e22e', -.08), k => { k.weg(0); const y = k.q3.kam[1] - 5.6 - k.t * 4, x = k.q3.kam[0] - 1.1; for (let i = 0; i < 12; i++) wurf(k, [x * .3 + (i - 5.5) * 2.6, 3, 1.6], [x, y - 1.3, 1.4 + i * .06], 0, 1, { haken: 0, breit: 2.2 }); See.spur(k, x, y, -90, { laenge: 5, a: .9 }); jagd(k, x, y, { arms: 'armrest' }, 0, .35); gischt(k, x, y - 1, 1.1, { n: 30, hoch: .7 }); k.sfx('splash', 0, .6); k.sfx('wind', 0, .6); });
  S([12, 'Noch', 2], LEER, F('el4', -.08), k => { k.weg(.3); const y = 33 - 12 * cl(k.t / (k.d + .02)), x = 1.7; for (let i = 0; i < 10; i++) wurf(k, [(i - 4.5) * 3, 4, 2.4], [x, y - 1.3, 1.4 + i * .06], 0, 1, { haken: 0, breit: 2.4 }); See.spur(k, x, y, -90, { laenge: 14, a: .9 }); jagd(k, x, y, { arms: 'up' }, 0, -1.2); gischt(k, x, y - 1.2, 1.1, { n: 30, hoch: .8 }); irmiSteht(k, { welt: [0, 8.95, 0], blick: 88, arms: 'hips' }); k.sfx('whoosh2', .2, .8); });
  S([12, 'steckt'], M4, F('ea5', -.12), k => { k.mood('keine'); k.weg(1); k.shake(0, .5, 22); const s = E.O.schwan.m4, q = k.p3(...boot4(1.7, 0, .9)); du4(k, { emo: 'dizzy', noblink: true, tilt: [[0, 22], [.25, -8], [.5, 0]] }); See.wellen(k, s.x, s.y, { t0: 0, r0: .8, r1: 5, n: 4, tempo: .4, a: .7 }); k.fx('burst', { x: q.x, y: q.y + 60, t0: -.05, n: 46, v: 760, up: 1, shape: 'drop', colors: ['#7a5a3a', '#5d4329', '#94714c'], dur: 1.3 }); k.sfx('splat', 0, 1); k.sfx('bigthud', 0, .8); });
  P.reg('e22_matsch', c => { for (const [x, y, a, b] of [[-70, -88, 44, 24], [104, 66, 24, 18], [-96, 60, 22, 18], [30, -120, 20, 14]]) shape(c, smooth([[x - a, y], [x - a * .4, y - b], [x + a * .7, y - b * .8], [x + a, y + b * .2], [x + a * .3, y + b], [x - a * .1, y + b * 1.7], [x - a * .5, y + b * .8]]), '#6d4f31', { lw: 6, shW: 8 }); });
  S([12, 'Schlamm'], M4, F('ea2', -.1), k => { k.weg(.5); du4(k, { hoeher: .11, emo: 'deadpan', pitch: -.7, look: [[0, 0, 0], [.55, 0, 0], [.7, .7, -.1]], noblink: true, overHead: c => P.draw(c, 'e22_matsch', {}, 0) }); });

  // ---------- Z13-14 Irmi holt dich ----------
  // DU nass, ein Schuh, ein gezeichneter Socken: gleich wie nassDu in 23_ufer.js (dort erklaert), damit der Anschluss stimmt
  const D = Math.PI / 180, nassDu = cast => { const id = DU + '_nass'; if (cast[id]) return id; const b = cast.dusocke;
    const z = { n: 0, c: null, w: 0 }, f = b.socke || '#f4efe2', sp = { ...b, socke: undefined, hairC: shade(b.hairC, -.28), top: shade(b.top, -.2), pants: shade(b.pants, -.22) }, schuh = b.shoes || '#ffffff';
    const fuss = () => { const s = Math.sin(z.w * D), nah = s >= 0 ? -1 : 1, r = Math.abs(s) < .12 ? [-1, 1] : [-nah, nah]; return r[Math.max(0, Math.min(1, Math.ceil(z.n / 2) - 1))]; };
    Object.defineProperties(sp, { shoes: { enumerable: true, get() { z.n++; return fuss() > 0 ? f : schuh; } },
      shoeC2: { enumerable: true, get() { if (fuss() < 0 || !z.c) return b.shoeC2; const w = z.w * D, q = Math.abs(Math.sin(w) + .45 * Math.abs(Math.cos(w)) * (Math.cos(w) < 0 ? -1 : 1)), L = q < .45 ? .3 + .32 * q / .45 : .62 + .38 * Math.min(1, (q - .45) / .5), c = z.c;
        shape(c, smooth([[-31, -62], [24 * L + 4, -62], [34 * L, -30], [70 * L, -20], [92 * L, 0], [78 * L, 18], [-18, 18], [-38, 4]]), f, { shW: 16, lw: 9 }); shape(c, smooth([[66 * L, -20], [92 * L, -2], [80 * L, 17], [60 * L, 17]]), '#e8553c', { lw: 6, sh: false }); line(c, [[-28, -48], [26 * L, -48]], 8, '#e8553c'); return undefined; } } });
    sp.merke = (c, i) => { z.n = 0; z.c = c; z.w = i.dreh; }; cast[id] = sp; return id; };
  const duNass = (k, o) => { const id = nassDu(k.E.cast); return k.actor(id, { ruhig: true, schatten: 0, noblink: true, ...o, behind: k.E.cast[id].merke }); };
  const wat = (k, w, o = {}) => { k.nass = 1; return k.actor(NASS, { welt: w, ruhig: true, schatten: 0, legs: 'walk', emo: 'determined', arms: { L: [.62, .28, 'fist'], R: [.62, .28, 'fist'] }, noblink: true, ...o }); };
  const geht = (k, p0, p1, blick, z0, z1) => { const u = k.t / k.d, x = p0[0] + (p1[0] - p0[0]) * u, y = p0[1] + (p1[1] - p0[1]) * u; wat(k, [[0, ...p0, z0], [k.d, ...p1, z1, 'lin']], { blick, tilt: 3 * Math.sin(k.t * 7) }); E.saum(k, x, y, .3); return [x, y]; };
  const bei = [...boot4(-1.75, .5, 0).slice(0, 2), -1.02], zuDu = { blick: undefined, zu: DU4.slice(0, 2) }, zuIrmi = { blick: undefined, zu: bei.slice(0, 2) };
  S(13, M4, F('e22w'), k => { k.mood('gross'); k.weg(0); k.cam([850, 700, 1.2]); const p = geht(k, [3.2, 11.6], [2.7, 15.6], 95, -1.5, -1.12); See.wellen(k, ...p, { r0: .4, r1: 1.6, n: 3 }); k.sfx('splash', .1, .5); k.sfx('splash', .8, .5); });
  S([13, 'im'], M4, F('e22w'), k => { k.weg(0); k.cam([1000, 640, 1.2]); geht(k, [2.7, 16.2], [2.75, 17.5], 92, -1.05, -.98); k.sfx('splash', .2, .5); });
  S([13, 'greift'], M4, F('e22x'), k => { k.weg(.5); du4(k, zuIrmi); const t = k.w('tief'); wat(k, bei, { ...zuDu, legs: 'stand', arms: [[0, 'down'], [t - .2, { L: [-.2, 1, 'fist', 0, 'front'], R: [-.2, 1, 'fist', 0, 'front'] }]], lean: [[t - .2, -9], [t + .4, 14]], dy: [[t - .2, 0], [t + .4, 150]], pitch: [[t, 0], [t + .4, -.3]], emo: [[0, 'determined'], [t + .3, 'strain']] }); E.saum(k, bei[0], bei[1], .3); k.sfx('bubbles', t, .8); });
  S([13, 'zieht'], M4, F('e22x'), k => { k.weg(.5); const t = .75, vor = k.t < t, u = EASE.out(cl((k.t - t) / .3)), z = vor ? Math.sin(k.t * 26) * 5 : 0;
    if (vor) du4(k, { ...zuIrmi, emo: 'strain', dx: z, dy: -14 * cl(k.t / t) }); else duNass(k, { welt: [DU4[0], DU4[1], DU4[2] - .1], ...zuIrmi, legs: 'fly', arms: 'up', emo: 'shocked', ruhig: true, schatten: 0, dx: -75 * u, dy: -330 * u, noblink: true, tiefe: -.1 });
    wat(k, bei, { ...zuDu, legs: 'stand', arms: vor ? { L: [-.2, .85, 'fist', 0, 'front'], R: [-.2, .85, 'fist', 0, 'front'] } : { L: [-.3, .05, 'grip', 0, 'front'], R: [-.3, .1, 'grip', 0, 'front'] }, lean: vor ? 14 : -8, dy: vor ? 150 : 150 * (1 - u), dx: z, emo: 'strain' }); E.saum(k, bei[0], bei[1], .3); const q = k.p3(DU4[0], DU4[1], WZ); k.fx('burst', { x: q.x, y: q.y, t0: t, n: 40, v: 900, up: 1, shape: 'drop', colors: TROPFEN, dur: 1.2 }); k.sfx('streng', 0, .6); k.sfx('plopp', t, 1); k.sfx('splash', t, .7); });
  S(14, 'e2d_see_m1', { ...F('e22s'), tint: '#a6d6ee' }, k => { k.mood('ruhig'); k.cam([960, 600, 1.2]); k.weg([.3, 1, 'lin']); const p = See.im('m1', 'loch');
    k.prop('e_schuh', { welt: [p[0], p[1], p[2] + .03], s: 1.2, rot: [[0, -14], [.4, -10]], schatten: .5, farbe: '#ff7a3d' }); k.draw((c, t) => { for (let i = 0; i < 7; i++) { const u = (t * .35 + i / 7) % 1; c.globalAlpha = .8 * (1 - u); c.beginPath(); c.arc(850 + rnd(i) * 260 + Math.sin(t * 3 + i) * 12, 700 - u * 700, 9 + rnd(i + 4) * 13, 0, 7); c.lineWidth = 4; c.strokeStyle = '#eafaff'; c.stroke(); } }); k.sfx('bubbles', .1, .5); });
  S([14, 'Du'], M4, F('e22y', -.05), k => { k.weg(.5); const h = boot4(-.95, .5, 0), z = WZ + .1, sw = Math.sin(k.t * 2.6) * 3 * Math.exp(-k.t * .5);
    wat(k, [bei[0], bei[1], -.9], { ...zuDu, zu: [h[0] + 1.6, h[1]], legs: 'stand', kopf: 0, arms: { L: [.75, -.62, 'grip', 0, 'front'], R: [.24, .95, 'relax'] }, emo: 'deadpan' }); E.saum(k, bei[0], bei[1], .3);
    duNass(k, { welt: [h[0], h[1], z], dreh: 14, tiefe: -.2, legs: 'stand', arms: 'down', emo: 'deadpan', look: [[0, 0, .7], [.7, 0, .7], [.9, 0, 0]], pitch: [[0, .4], [.7, .4], [.9, 0]], rot: sw, schatten: 0, ruhig: true, noblink: true });
    See.wellen(k, h[0], h[1], { r0: .1, r1: .7, n: 3 }); k.sfx('drip', .5, .6); k.sfx('drip', 1.2, .6); });
};
