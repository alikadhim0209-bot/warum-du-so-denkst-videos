// 26 hochgucken, Abschnitt a (Z1 bis Z4): Vollbremsung, Schuh und Messer, Motor aus, Leiter, Papa steht und kniet vor DU, "Du bist es."
module.exports = (S, X, E) => {
  const { fa, H } = E, { shape, line, poly, smooth, rnd, clamp, INK } = X, { mix, gl } = H, fs = require('fs'), path = require('path'), { Image } = require('@napi-rs/canvas'), MN = 'maisnacht_a';
  const atem = (k, n, st = 1, p = 0) => st * Math.sin((k.T + p) * 6.283 * n);   // n Atemzuege je Sekunde
  const LAUB = ['#d8b25a', '#c79a45', '#a9a24a', '#e3c878'], ERDE = ['#4a3226', '#5b3d2c', '#38261f'];
  const blatt = (c, x, y, s, rot, kipp, f) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s * (.5 + .7 * Math.abs(kipp))); shape(c, smooth([[-60, 2], [-22, -15], [26, -12], [62, 3], [20, 15], [-26, 13]]), f, { lw: 4, sh: false }); line(c, [[-46, 2], [44, 2]], 3, '#8d6a2c'); c.restore(); };
  const klumpen = (c, x, y, r, rot, f, i) => { const L = []; for (let j = 0; j < 7; j++) { const a = j / 7 * 6.283 + rot, q = r * (.7 + .5 * rnd(i * 7 + j)); L.push([x + Math.cos(a) * q, y + Math.sin(a) * q * .85]); } shape(c, poly(L), f, { lw: clamp(r * .22, 1.5, 6), sh: false }); };
  const wolke = (c, x, y, r, a, f = '196,164,122') => { if (a < .004 || r < 1) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${f},${a})`); g.addColorStop(.5, `rgba(${f},${a * .5})`); g.addColorStop(1, `rgba(${f},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  // Staubwolke in der Welt: steigt, breitet sich aus, verweht. ort [x, y, z], t0 = Start
  const staub = (k, ort, t0, o = {}) => { const u = k.t - t0; if (u < 0) return; k.draw(c => { for (let i = 0; i < (o.n || 16); i++) { const e = 1 - Math.exp(-u * 2.4), a = rnd(i + 2) * 6.283, w = (o.weit || .8) * (.3 + rnd(i + 12)) * e, p = k.p3(ort[0] + Math.cos(a) * w + (o.wind || 0) * u, ort[1] + Math.sin(a) * w * .4, ort[2] + (o.hoch || .5) * rnd(i + 22) * e + .06 * u), l = clamp(1 - u / (o.dauer || 2.6)); if (p.z > .4 && (o.vorn || E.frei(k, p))) wolke(c, p.x, p.y, p.ppm * (.1 + .32 * e) * (.6 + .7 * rnd(i + 32)), (o.a || .3) * l * l * clamp(u * 9)); } }); };
  // Blattstuecke, die durch die Luft wehen (Bildraum, vor den Figuren)
  const wehen = (k, n, st, o = {}) => k.draw(c => { for (let i = 0; i < n; i++) { const t0 = (o.t0 || -.6) + (o.streu || 1.1) * rnd(i + 3), u = k.t - t0, v = 900 + 900 * rnd(i + 5); if (u < 0) continue; const x = 2080 - (v * (1 - Math.exp(-1.25 * u)) / 1.25) * st - 300 * rnd(i + 7), y = -80 + 760 * rnd(i + 9) + 190 * u + 60 * u * u + 26 * Math.sin(u * 7 + i); if (x < -90 || y > 1200) continue; const r = rnd(i + 11); blatt(c, x, y, r > .45 ? .5 + .7 * rnd(i + 13) : .28, i + u * (3 + 4 * r), Math.sin(u * 9 + i), LAUB[i % 4]); } });
  const dampf = (k, ort, st = 1, t0 = 0) => k.draw(c => { for (let i = 0; i < 9; i++) { const u = ((k.t - t0) * .42 + i / 9) % 1; if (k.t - t0 < u / .42 * .5) continue; const p = k.p3(ort[0] + .18 * Math.sin(u * 5 + i * 2) + .25 * u, ort[1], ort[2] + 1.15 * u); if (E.frei(k, p)) wolke(c, p.x, p.y, p.ppm * (.07 + .30 * u), .26 * st * Math.sin(u * 3.14), '214,224,240'); } });
  const nurUeber = (k, y, f) => { const c = k.ctx; c.save(); c.beginPath(); c.rect(-100, -100, 2120, y + 100); c.clip(); const a = f(); c.restore(); return a; };   // Figur nur oberhalb einer Kante zeigen
  const schein = (k, a, st = .13) => E.schein(k, a, st);

  // ===== Z1: Vollbremsung aus Einzelbildern =====
  const ORD = path.join(__dirname, '../../build/maisfahrt'), LAG = new Map(); let BAHN = null;
  const bild = f => { let i = LAG.get(f); if (!i) { i = new Image(); i.src = fs.readFileSync(path.join(ORD, `f${String(f).padStart(4, '0')}.jpg`)); LAG.set(f, i); if (LAG.size > 8) LAG.delete(LAG.keys().next().value); } return i; };
  const T1 = .72, T2 = 1.32, F1 = 479, F0 = F1 - 60 * T1 - 30 * T2, HALT = T1 + T2;   // volles Tempo bis T1, dann gleichmaessig gebremst
  const lauf = t => t < T1 ? F0 + 60 * t : t < HALT ? F0 + 60 * T1 + 60 * (t - T1) - 30 * (t - T1) ** 2 / T2 : F1, tempo = t => t < T1 ? 1 : t < HALT ? 1 - (t - T1) / T2 : 0;
  S(1, MN, k => { const t = k.t, f = lauf(t), fa0 = Math.floor(f), u = f - fa0; BAHN = BAHN || JSON.parse(fs.readFileSync(path.join(ORD, 'bahn.json'))).bilder;
    k.hand(3); k.cam([960, 540, 1.02]); k.shake(0, 1.2, 5); k.shake(HALT - .03, .55, 15); k.sfx('r_drescher', 0, .7, { dauer: k.d }); k.sfx('bremsen', T1 - .1, .9); k.sfx('mais_brechen', 0, .45); k.sfx('luftbremse', HALT - .05, .5); k.sfx('sand_schuettet', T1 + .2, .7); k.sfx('birnen_klirren', HALT, .3);
    const v = Math.max(0, t - HALT), nick = t < HALT ? gl(t, T1, T1 + .5) : Math.cos(v * 13) * Math.exp(-v * 4.2), z = mix(1.0, 1.13, gl(t, 0, HALT)) + .012 * nick, mx = 930, my = 545, dy = 15 * nick, W = p => [960 + (p[0] - mx) * z, 540 + (p[1] - my) * z + dy, (p[2] || 100) * z];
    k.draw(c => { c.imageSmoothingQuality = 'high'; c.translate(960, 540 + dy); c.scale(z, z); c.translate(-mx, -my); c.drawImage(bild(fa0), 0, 0, 1920, 1080); if (u > .004 && fa0 < F1) { c.globalAlpha = u; c.drawImage(bild(fa0 + 1), 0, 0, 1920, 1080); } });
    const A = BAHN[fa0], B = BAHN[Math.min(479, fa0 + 1)], l = (p, q) => p.map((w, i) => mix(w, q[i], u)), L = A.lampen.map((p, i) => W(l(p, B.lampen[i]))), g = L[0][2] / 100;
    H.kegel(k, L.map(([x, y], i) => { const s = i < 4 ? [-1, -.55, .55, 1][i] : i === 4 ? -1 : 1, q = i < 4; return [x, y, x + s * (q ? 330 : 260) * g * (i === 1 || i === 2 ? .45 : 1), y + (q ? 560 : 330) * g, (q ? 150 : 110) * g, 1]; }), .30, 62 * g + 14);
    // Erde und Blaetter fliegen nach vorn. Ort in Metern: x, Abstand zur Kamera d, Hoehe h
    const O = (x, d, h) => { const p = 955 / Math.max(.5, d); return W([960 + x * p, 568 + (1.35 - h) * p, p]); };
    const teil = (c, von, bis) => { for (let i = 0; i < 75; i++) { const tb = -.5 + (HALT + .5) * rnd(i + 1), q = t - tb; if (q < 0) continue; const wucht = .45 + .8 * gl(tb, T1 - .2, HALT), leicht = rnd(i + 2) > .5, x0 = (rnd(i + 3) - .5) * 5.4, vx = (rnd(i + 4) - .5) * 1.2, vd = (.9 + 2.3 * rnd(i + 5)) * wucht, vh = (1.6 + 2.6 * rnd(i + 6)) * wucht, G = leicht ? 5 : 9.81, tl = 2 * vh / G, s = Math.min(q, tl), d = 5.1 - vd * s, h = vh * s - G * s * s / 2; if (d < von || d >= bis || d < .8) continue; const [x, y, p] = O(x0 + vx * s, d, h + .03); if (leicht) blatt(c, x, y, p / 400 * (.7 + .9 * rnd(i + 7)), i + s * 5, q > tl ? .4 : Math.sin(s * 8 + i), LAUB[i % 4]); else klumpen(c, x, y, p * (.018 + .04 * rnd(i + 7)), i + s * 6, ERDE[i % 3], i); }
      for (let i = 0; i < 26; i++) { const tb = -.4 + (HALT + .5) * rnd(i + 60), q = t - tb; if (q < 0) continue; const e = 1 - Math.exp(-q * 1.6), d = 5 - 2.1 * e * (.4 + rnd(i + 61)); if (d < von || d >= bis) continue; const [x, y, p] = O((rnd(i + 62) - .5) * 6, d, .12 + .7 * e * rnd(i + 63)); wolke(c, x, y, p * (.22 + .75 * e), .20 * clamp(q * 4) * clamp(1.5 - q * .55) * (.5 + .5 * gl(tb, 0, HALT))); } };
    k.draw(c => teil(c, 2.9, 99));
    const D = W(l(A.du, B.du)), zit = Math.sin(t * 44) * 1.2, a = k.actor('du', { at: [D[0], D[1] - 105, D[2] * 1.04], ruhig: true, dreh: 34, kopf: -4, legs: 'sitboden', lean: [[0, -9], [T1, -13], [HALT, -17], [HALT + .3, -13]], tilt: [[0, -4], [HALT, -9]], emo: 'strain', look: [.2, 0], pitch: .1, arms: { L: [.40 + zit * .012, -.80, 'open', 0, 'front', undefined, .4, [.8, .5, 0]], R: [.34, -.52 + zit * .015, 'open', 0, 'front', undefined, .55, [.8, .5, 0]] } });
    schein(k, a, .1); k.draw(c => teil(c, 0, 2.9));
  });
  // DU duckt sich weg, Staub weht vorbei. Ein Auge geht vorsichtig auf, dann das andere
  S([1, 'bremsen'], MN, { ...fa('dunah'), off: 1.12 }, k => { const t = k.t; k.weg([0, .35, 'lin']); k.hand(3); k.shake(0, .5, 6); E.hinten(k, 1); k.sfx('r_drescher', 0, .4, { dauer: k.d }); k.sfx('mais_rascheln', 0, .4); k.sfx('atem', .75, .5);
    const auf = gl(t, .62, .86), o = { lean: [[0, -12], [.3, -15], [1.3, -9]], tilt: [[0, -11], [.5, -12], [1.3, -4]], kopf: -14, pitch: [[0, .22], [.6, .2], [1.2, 0]], emo: 'strain', look: [.9, -.05], noblink: 1, dy: atem(k, 1.6, 3), arms: { L: [.60, -.16, 'stuetz', 0, 'back', undefined, undefined, [.3, .2, -.6]], R: [.28, k.kf([[0, -.30], [.55, -.28], [1.15, .22]]), 'open', 0, 'front', undefined, .62, [.8, .6, 0]] } };
    const zwei = t > 1.12, a = E.du(k, zwei ? { ...o, emo: 'scared' } : o);
    if (!zwei && auf > 0) { const c = k.ctx, r = a.r; c.save(); c.beginPath(); c.ellipse(a.head[0] + r * .05, a.head[1] - r * .02, r * .33, r * .42, 0, 0, 7); c.clip(); E.du(k, { ...o, emo: auf < .5 ? 'tired' : 'sad' }); c.restore(); }
    schein(k, a); staub(k, [-.3, -3.4, .5], -.25, { n: 26, weit: 1.3, hoch: 1.1, a: .42, wind: -.5, dauer: 2.1, vorn: 1 }); wehen(k, 22, 1); E.vorn(k); });

  // ===== Z2: ein Meter vierzig =====
  S([2, 'Ein'], MN, { ...fa('schuh'), off: .85 }, k => { const t = k.t, m = k.w('vierzig'); k.weg([0, .9, 'lin']); k.hand(2.5); k.shake(0, 9, 1.6); E.hinten(k, 1); k.sfx('r_drescher', 0, .3, { dauer: k.d }); k.sfx('massband', m, .7); k.sfx('flap', k.d - 1.5, .2);
    const bl = k.we('bleiben'), a = E.du(k, { zu: undefined, blick: 78, kopf: -34, lean: [[0, -10], [m + .4, -7], [bl, -10]], emo: [[0, 'scared'], [bl + .3, 'worried']], look: [[0, .9, .5], [m, .8, .75], [m + .5, 1, .3], [bl, .9, .6]], pitch: .2, dy: atem(k, 1.5, 2), arms: { L: [.60, -.16, 'stuetz', 0, 'back', undefined, undefined, [.3, .2, -.6]], R: [.5, -.2, 'stuetz', 0, 'back', undefined, undefined, [.3, .2, -.6]] } }); schein(k, a);
    const X0 = -.62, Y0 = -2.45, Y1 = -1.05, z = .035, p = gl(t, m, m + .55), q0 = k.p3(X0, Y0, z), q1 = k.p3(X0, mix(Y0, Y1, p), z);
    if (t > m) k.draw(c => { c.lineCap = 'round'; const strich = (b, f) => { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.moveTo(q0.x, q0.y); c.lineTo(q1.x, q1.y); for (const q of [q0, q1]) { c.moveTo(q.x, q.y - 24); c.lineTo(q.x, q.y + 24); } c.stroke(); }; strich(17, INK); strich(8, '#ffe14d'); });
    const zm = k.p3(X0, (Y0 + Y1) / 2, z); k.text('1,40 m', { at: [zm.x, zm.y - 74], size: 92, color: '#ffe14d', t0: m + .3, style: 'pop' });
    // ein Blatt segelt herunter und legt sich vor den Schuh
    const L0 = bl - .5, L1 = k.d - .55, s = clamp((t - L0) / (L1 - L0)); if (s > 0) { const sw = 1 - s, P = k.p3(-.45 + .34 * Math.sin(s * 11) * sw, -2.22 + .3 * Math.cos(s * 9) * sw, .03 + 1.7 * sw); k.draw(c => blatt(c, P.x, P.y, P.ppm / 400 * 1.25, .25 + .9 * Math.sin(s * 11 + 1.4) * sw, s < 1 ? .45 + .4 * Math.sin(s * 14) * sw : .45, '#e3c878')); }
    E.vorn(k); });

  // ===== Z3 =====
  // Motor aus: das Zittern hoert auf, Dampf steigt, DU atmet aus
  S([3, 'Der'], MN, { ...fa('totale'), off: -.05 }, k => { const w = k.w('aus'); k.weg([0, .22, 'lin']); k.hand(2); k.shake(0, w + .35, 4.5); E.hinten(k, 1); k.sfx('motor_aus', 0, .9); k.sfx('zisch', w + .1, .25); nurUeber(k, k.p3(0, .46, 1.97).y, () => H.papa(k, { welt: [0, 1.62, 1.62], blick: -90, legs: 'sit', tief: E.ZU, pitch: .3, look: [0, 1], schatten: 0, arms: { L: [.05, .3, 'grip', 0, 'front', undefined, .5], R: [.05, .3, 'grip', 0, 'front', undefined, .5] }, lean: [[0, 4], [w, 5], [w + .4, 9]], emo: 'worried' }));
    dampf(k, [-.55, .5, 1.2], 1); dampf(k, [.85, .5, 1.1], .8, -.6);
    schein(k, E.du(k, { emo: [[0, 'scared'], [w + .2, 'worried']], kopf: -12, lean: [[0, -9], [w + .1, -10], [w + .7, -4]], look: [[0, .9, -.2], [w, .9, -.5]], dy: atem(k, 1.3, 1.5) })); E.vorn(k); });
  // Papa die Leiter hinunter: rueckwaerts, drei Stufen auf einmal, letzte verfehlt, weg. Dann taucht nur die Muetze wieder auf
  S([3, 'Papa'], MN, fa('leiter'), k => { const t = k.t, d = k.w('drei') + .05, weg = k.w('letzte') + .1, R = [1.36, 1.0], KANTE = k.p3(1.2, .59, 1.262).y, sp = k.sprung(d, [...R, 1.32], [...R, .5], .14), fall = k.sprung(weg, [...R, .5], [1.32, 1.0, -1.3], .03), rums = weg + .36, auf = rums + .22;
    k.weg([.12, .5, 'lin']); k.hand(3.5); k.shake(sp.t1, .2, 5); k.shake(rums, .35, 13); E.hinten(k, 1); dampf(k, [-.3, .5, 1.2], .7);
    k.sfx('kabinentuer', 0, .5); k.sfx('stange', .3, .35); k.sfx('landung', sp.t1, .6); k.sfx('rad_quietscht', weg, .25); k.sfx('hall_schlag', rums, .45); k.sfx('topf', rums + .05, .5); k.sfx('stoff', auf + .25, .4);
    if (t < rums + .22) { const a = nurUeber(k, KANTE, () => E.steht(k, { tiefe: -1.6, welt: t < d - .1 ? [R[0], R[1], 1.32 + k.kf([[0, .26], [.25, .13], [.45, .13], [.75, 0]])] : t < weg ? sp.welt : fall.welt, zu: undefined, blick: [[weg, 100], [weg + .3, 60]], kopf: [[0, 0], [sp.t1 + .2, 0], [sp.t1 + .5, 26]], pitch: .3, look: [0, .8], schatten: 0, legs: [[0, 'klettern'], [d - .22, 'landen'], [d + .06, 'jump'], [sp.t1, 'landen'], [sp.t1 + .4, 'stand'], [weg, 'jump']], lean: [[0, 6], [d, 8], [sp.t1, 10], [sp.t1 + .4, 0], [weg - .1, 3], [weg + .25, -26]], arms: { L: [k.kf([[d - .1, .42], [d + .1, .95], [sp.t1 + .1, .75], [sp.t1 + .5, .5], [weg, .6], [weg + .15, 1.0]]), k.kf([[d - .1, .2], [d + .1, -.25], [sp.t1 + .1, -.1], [sp.t1 + .5, .3], [weg, .1], [weg + .15, -.75]]), 'open', 0, 'front'], R: [k.kf([[weg, .5], [weg + .15, .9]]), k.kf([[weg, -.2], [weg + .15, -.85]]), 'open', 0, 'front'] },
      greif: t < weg + .12 ? { R: { welt: [[0, 1.15, .8, 2.25], [d, 1.15, .8, 2.15], [sp.t1, 1.15, .8, 1.93]], k: [[d - .02, 1], [d + .1, 0], [sp.t1 - .08, 0], [sp.t1 + .08, 1], [weg, 1], [weg + .12, 0]] } } : undefined })); schein(k, a, .1); }
    else { const h = k.kf([[auf, -1.3], [auf + .36, -.03, 'back']]), g = auf + .34, o = { tiefe: -.25, welt: [1.25, 1.02, h], zu: undefined, dreh: -8, kopf: [[auf + .3, 0], [auf + .75, -16]], schatten: 0, tief: [[g + .12, 1.0], [g + .36, 1.22]], tilt: [[auf, 12], [g + .1, 9], [g + .4, 0]], arms: { L: [.2, .5, 'relax'], R: [.3, .4, 'pinz', 0, 'front'] } }, a = E.steht(k, { ...o, alpha: 0 });
      schein(k, nurUeber(k, KANTE, () => E.steht(k, { ...o, greif: { R: { px: [a.head[0] + a.r * .62, a.head[1] - a.r * k.kf([[g, .0], [g + .12, .06], [g + .36, -.06]])], k: [[g - .22, 0], [g + .05, 1], [g + .5, 1], [g + .8, 0]] } } })), .1); }
    nurUeber(k, KANTE, () => staub(k, [1.25, 1.0, 1.0], rums, { n: 24, weit: .9, hoch: .8, a: .42, dauer: 1.9, vorn: 1 })); /* hinter dem Schneidwerk */ E.vorn(k); });
  // Dann steht er da: kommt von rechts, bleibt stehen, ausser Atem, Kopf zu den Schuhen
  S([3, 'steht'], MN, fa('steht'), k => { const an = .85, n = k.t > an ? 1 : 0, at = atem(k, 1.25); k.weg([0, .4, 'lin']); k.hand(3); E.hinten(k, 1); k.sfx('schritte_gras', 0, .6, { dauer: an }); k.sfx('atem', an + .15, .6);
    const a = E.mitSchirm(k, E.steht, { welt: [[0, 2.1, -2.35], [an, .35, -2.65, 'aus']], zu: undefined, blick: [[an - .35, 190], [an + .15, 208]], kopf: [[0, 12], [an, 8]], legs: [[0, 'walk'], [an - .05, 'stand']], arms: [[0, 'walk'], [an, 'down']], lean: k.kf([[0, 9], [an - .1, 7], [an + .3, 1]]) + n * at * 2.2, squash: n * at * .018, dy: n * at * -5, pitch: [[0, .1], [an + .2, .24]], look: [-.3, 1], tief: E.ZU, emo: 'worried' }); schein(k, a); E.vorn(k); });

  // ===== Z4 =====
  const KNIE = { L: [.10, .62, 'relax', 0, 'front', undefined, .4], R: [.16, .80, 'relax'] };
  // Er geht in die Knie und redet mit dem Schuh
  S([3, 'Gesicht'], MN, { ...fa('papa'), off: .75 }, k => { const t = k.t, at = atem(k, 1.05); k.weg([0, .3, 'lin']); k.hand(3); E.hinten(k, 1); k.sfx('stoff', .1, .6); k.sfx('schuh_gras', .5, .5);
    schein(k, E.mitSchirm(k, E.kniet, { legs: [[0, 'stand'], [.08, 'kneel']], arms: [[0, 'down'], [.12, KNIE]], lean: k.kf([[0, 2], [.35, 11], [.8, 3]]) + at * 1.6, squash: at * .012, tief: E.ZU, kopf: 14, pitch: .2, look: [-.6, 1], tilt: [[.7, 0], [1.2, -6]], emo: 'worried' })); staub(k, [.35, -2.7, .05], .42, { n: 10, weit: .5, hoch: .15, a: .22, dauer: 1.3 }); E.vorn(k); });
  // Gegenschuss: der Schuh
  S([4, 'neununddreißig'], MN, fa('blick'), k => { k.weg([0, .07, 'lin']); k.hand(2.5); E.hinten(k, 1); E.du(k, { dy: atem(k, 1.1, 1.5), beine: { R: { neig: k.kf([[.35, 0], [.55, 16], [.8, 0]]) } } }); E.vorn(k); });
  // "Du bist es."
  S([4, 'Du'], MN, fa('papanah'), k => { const e = k.we('es'); k.weg([0, .3, 'lin']); k.hand(2); E.hinten(k, 1); k.sfx('atem', e + .1, .35);
    schein(k, E.mitSchirm(k, E.kniet, { arms: KNIE, lean: k.kf([[0, 4], [e, 0], [e + .4, 3]]) + atem(k, .9, 1.2), squash: k.kf([[e - .2, 0], [e + .35, .035]]) + atem(k, .9, .01), dy: k.kf([[e - .2, 0], [e + .35, 12]]), tief: E.ZU, kopf: 14, pitch: .2, look: [-.6, 1], tilt: [[0, -2], [e + .3, -7]], emo: [[0, 'worried'], [.5, 'touched']] })); E.vorn(k); });
  // DU: Erleichterung, fast ein Lachen
  S([4, 'es'], MN, { ...fa('du'), off: .5 }, k => { k.weg([.35, .55, 'lin']); k.hand(2.5); E.hinten(k, 1); k.sfx('stoff', .15, .3);
    const a = E.du(k, { emo: [[0, 'touched'], [.4, 'happy']], kopf: -10, lean: [[0, -7], [.25, -9], [.7, -2]], tilt: [[.1, 0], [.7, 6]], dy: k.kf([[.2, 0], [.6, 7]]) + atem(k, 1.4, 1.5), look: [.8, -.15], traenen: .25 }); schein(k, a); E.vorn(k); });
};
