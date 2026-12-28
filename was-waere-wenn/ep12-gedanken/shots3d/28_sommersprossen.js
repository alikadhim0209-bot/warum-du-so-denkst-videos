// 28 sommersprossen (Teil E): Papa setzt sich in den Dreck und sieht DU an. Das Bild am Himmel schrumpft und geht aus: das Licht nimmt in Stufen ab.
module.exports = (S, X) => { const E = require('./_teil_e')(X), { createCanvas } = require('@napi-rs/canvas'), { fa, H } = E, { P, shape, line, ell, rnd, clamp, col } = X, M = 'maisnacht_a', AUF = -.55;   // Schirm oben wie am Ende von 26
  const atem = (k, v = 1.5, a = 1, p = 0) => a * Math.sin(k.T * v + p);
  // Haltungen: gleich in jeder Einstellung
  const DUARM = { L: [.60, -.16, 'stuetz', 0, 'back', undefined, undefined, [.3, .2, -.6]], R: [.12, .40, 'relax', 0, 'front', undefined, .46, [.8, .5, -.2]] };
  const du = (k, o = {}) => E.du(k, { blick: -72, lean: -3 + atem(k, 1.5, .7), arms: DUARM, emo: 'neutral', ...o });
  const probe = k => { const kk = Object.create(k); kk.ctx = createCanvas(8, 8).getContext('2d'); kk.q3 = Object.create(k.q3, { tiefe: { value: null } }); kk.rec = null; return kk; };
  const mitSchirm = (k, f, o) => f(k, { ...o, mdreh: f(probe(k), o).dreh + H.wert(k, o.kopf, 0) });   // der Schirm dreht mit dem Kopf
  const pa = (k, o = {}) => mitSchirm(k, E.sitzt, { tief: AUF, blick: -100, lean: 2 + atem(k, 1.25, .8, 2), pitch: 0, emo: 'touched', ...o });
  const HAUS = .72, TISCH = .42, APFEL = .20;                         // Helligkeit je Groesse des Bildes
  // Das Bild direkt ueber DU, sobald es klein genug ist: m = Hoehe in Metern
  const klein = (k, m, o = {}) => { const h = k.kf(m); return h > .02 ? E.himmelbild(k, { m: h, welt: [-1.0, -2.75, 1.62 + .10 * h], ...o }) : null; };
  const tropfen = (k, t0, n, o = {}) => { const K = k.q3.kam; k.draw(c => { c.strokeStyle = '#dcebff'; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const tb = t0 + (o.dauer || 2.6) * Math.sqrt(rnd(i + 2)) , u = k.t - tb; if (u < 0) continue; const d = 1.6 + 5.5 * rnd(i + 7), s = (rnd(i + 17) - .5) * d * 1.1, x = K[0] + K[9] * d + K[3] * s, y = K[1] + K[10] * d + K[4] * s, z = 5.6 - 7.5 * u; if (z < 0) { const q = u - 5.6 / 7.5; if (q < .28) { const p = k.p3(x, y, .02); if (p.z > .5 && E.frei(k, p)) { const r = p.ppm * .10 * Math.sqrt(q / .28); c.globalAlpha = .6 * (1 - q / .28); c.lineWidth = 2; c.beginPath(); c.ellipse(p.x, p.y, r, r * .35, 0, 0, 7); c.stroke(); } } continue; } const p = k.p3(x, y, z), q = k.p3(x + .01, y, z + .22); if (p.z < .5 || !E.frei(k, p)) continue; c.globalAlpha = .8; c.lineWidth = clamp(p.ppm * .011, 2, 6); c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(p.x, p.y); c.stroke(); } }); };

  // Der allererste Tropfen: einer, dick, genau auf DUs Nase (t0 = Aufschlag)
  const erster = (k, d, t0) => k.draw(c => { const u = k.t - t0, x = d.head[0] + d.r * .62, y = d.head[1] + d.r * .16, g = d.r / 150; c.lineCap = 'round'; c.strokeStyle = '#e4f2ff'; c.fillStyle = '#e4f2ff';
    if (u < 0) { if (u < -.5) return; const q = y + u * 2100 * g; c.lineWidth = 11 * g; c.beginPath(); c.moveTo(x - 4 * g, q - 58 * g); c.lineTo(x, q); c.stroke(); return; }
    if (u < .45) for (let i = 0; i < 7; i++) { const w = -Math.PI * (.12 + .76 * i / 6), v = (170 + 90 * rnd(i)) * g, px = x + Math.cos(w) * v * u * 1.6, py = y + Math.sin(w) * v * u * 1.9 + 620 * g * u * u; c.globalAlpha = 1 - u / .45; c.beginPath(); c.arc(px, py, (7 - 8 * u) * g, 0, 7); c.fill(); } });

  // Z1 "Das weiss ich gar nicht mehr."
  S(1, M, fa('dunah'), k => { k.weg([.15, .8, 'lin']); k.hand(2.5); E.hinten(k, 1);
    const d = E.du(k, { traenen: [[0, .24], [2, .1]], blinz: 99, kopf: [[0, -14], [1.2, -8]], lean: -4 + atem(k, 1.6, .7), tilt: [[0, 0], [.5, -3], [1.5, 2]], emo: [[0, 'surprised'], [.45, 'worried'], [1.55, 'sad']], look: [[0, .7, -.1], [.5, .2, .5], [1.15, .85, -.15]] }); E.schein(k, d, .13); E.vorn(k); });
  // Z2 "Ich schon."
  S([2, 'Ich'], M, fa('papanah', { off: -.2 }), k => { k.weg([.3, .85, 'lin']); k.hand(2.5); E.hinten(k, 1); E.du(k, { emo: 'worried' });
    const p = mitSchirm(k, E.kniet, { tief: AUF, pitch: 0, dy: 70, kopf: [[0, 6], [1.2, 12], [1.7, 4]], lean: 1.5 + atem(k, 1.3, .9), tilt: [[0, 0], [1.1, 3]], emo: 'touched', look: [[0, -.7, .1], [.95, -.35, .75], [1.55, -.75, .05]] }); E.schein(k, p, .13); E.vorn(k); k.sfx('atem', .95, .35); });
  // Z3 "Er setzt sich zu dir in den Dreck."
  S([3, 'Er'], M, fa('zwei', { off: -.12 }), k => { k.weg([0, .34, 'lin']); k.hand(3); E.hinten(k, 1); const t1 = 1.25;
    du(k, { zu: [[0, [.35, -3.3]], [1.4, [-.2, -6]]], blick: undefined, kopf: [[.2, 0], [1.5, 22]], emo: [[0, 'worried'], [1.0, 'surprised'], [1.7, 'curious']], look: [[0, .8, -.3], [1.2, .8, 0]], lean: [[0, -3], [t1, -3], [t1 + .15, -7], [t1 + .6, -3]] });
    pa(k, { welt: [[0, .35, -2.65], [.25, .35, -2.65], [t1, -.12, -2.95, 'io']], dy: [[0, 0], [.3, 0], [.75, -26], [t1, 0, 'in']], blick: [[0, 200], [.3, 200], [1.15, 262]], legs: [[0, 'kneel'], [.55, 'crouch'], [.95, 'sitboden']], arms: [[0, { L: [.10, .62, 'relax', 0, 'front', undefined, .4], R: [.16, .80, 'relax'] }], [.85, { L: [.10, .52, 'relax', 0, 'front', undefined, .46], R: [.55, -.16, 'stuetz', 0, 'back', undefined, undefined, [.3, .2, -.6]] }]], lean: [[0, 1], [.7, 9], [t1 + .1, -4], [t1 + .7, 2]], emo: [[0, 'touched'], [.55, 'strain'], [t1 + .1, 'touched']], look: [[0, -.5, .3], [.6, 0, .9], [1.7, 0, .3]] });
    k.draw(c => { const u = (k.t - t1) / .8; if (u <= 0 || u >= 1) return; const p = k.p3(-.12, -3.0, .03); for (let i = 0; i < 14; i++) { const d = i % 2 ? 1 : -1, r = p.ppm * (.22 + (.25 + .35 * rnd(i)) * Math.sqrt(u)), g = p.ppm * (.05 + .07 * rnd(i + 4)) * (1 + u); H.schein(c, p.x + d * r, p.y - p.ppm * .10 * u * rnd(i + 8), g, '190,160,120', .5 * (1 - u)); } }); k.shake(t1, .22, 5); E.vorn(k); k.sfx('stoff', .3, .7); k.sfx('landung', t1, .5); k.sfx('stoehnen', .75, .35); });
  // "Und jetzt guckt er. Nicht nach oben."
  S([3, 'Und'], M, fa('zpapa', { off: -.1 }), k => { k.weg([0, .42, 'lin']); k.hand(2.5); E.hinten(k, 1); const a = k.w('Nicht');
    du(k, { emo: 'curious', look: [.4, .3], blick: -60 }); const p = pa(k, { noblink: true, dy: 80, kopf: [[.2, 6], [.95, -26], [a - .1, -26], [a + .4, -24], [a + .95, -30]], tilt: [[0, 0], [1, 2], [a + .3, 0], [a + 1, 4]], look: [[0, .1, .3], [.35, -.8, .1], [a - .1, -.8, .1], [a + .12, -.1, -.95], [a + .55, -.1, -.95], [a + .85, -.85, .1]], emo: 'touched' }); E.schein(k, p, .13); E.vorn(k); });
  // "Er guckt dahin, wo dein Gesicht ist."
  S([3, 'Er', 3], M, fa('zdu', { off: -.15 }), k => { k.weg([0, .75, 'lin']); k.hand(2); E.hinten(k, 1);
    const d = du(k, { blick: -62, kopf: [[0, -22], [1.2, -8], [1.6, -18], [2.3, -4]], tilt: [[0, 0], [1.7, 3]], look: [[0, .1, .55], [1.0, .75, .1], [1.55, .2, .45], [2.1, .8, 0]], emo: [[0, 'curious'], [.95, 'surprised'], [1.45, 'touched']], lean: [[0, -3], [2.4, 0]] });
    pa(k, { kopf: -34, look: [-.85, .1], lean: [[0, -1], [2.6, -5]], tilt: 4, weich: 2.5 }); E.schein(k, d, .13); E.vorn(k); k.sfx('schlucken', 1.6, .25); });
  // Z4 "Seit wann hast du Sommersprossen?"
  S(4, M, fa('zpapa', { off: -.12 }), k => { k.weg([.42, .85, 'lin']); k.hand(2.5); E.hinten(k, 1); du(k, { blick: -50, look: [.7, 0], emo: 'touched' });
    const p = pa(k, { dy: 110, kopf: [[0, -30], [.7, -36]], lean: [[0, -3], [.8, -8], [1.9, -5]], tilt: [[0, 4], [.8, -3], [1.8, 2]], look: [[0, -.8, 0], [.5, -.75, .25], [.9, -.9, .2], [1.3, -.75, .15]], emo: [[0, 'curious'], [1.5, 'touched']] }); E.schein(k, p, .13); E.vorn(k); });
  // Z5 "Seit der zweiten Klasse."
  S(5, M, fa('zdu', { off: -.1 }), k => { k.weg([.75, 1, 'lin']); k.hand(2); E.hinten(k, 1);
    const d = du(k, { blick: -62, kopf: [[0, -4], [1.3, -2], [1.8, -14]], tilt: [[0, 2], [1.4, -3]], look: [[0, .8, 0], [1.45, .1, .2], [1.8, .8, 0]], emo: [[0, 'touched'], [.3, 'deadpan'], [1.35, 'happy']] }); pa(k, { kopf: -34, look: [-.85, .1], lean: -5, tilt: 3, weich: 2.5 }); E.schein(k, d, .13); E.vorn(k); });
  // Z6 "Stehen dir."  Schulter an Schulter, er stupst DU an
  S(6, M, fa('zweinah', { off: -.15 }), k => { k.weg([.1, .8, 'lin']); k.hand(2.5); E.hinten(k, 1); const s = 1.0;
    const d = du(k, { blick: -62, kopf: [[0, 2], [s + .3, -8]], look: [[0, .8, 0], [s + .1, .3, .45], [1.6, .75, 0]], emo: [[0, 'touched'], [s, 'happy']], lean: [[0, -2], [s, -2], [s + .16, -8, 'out'], [s + .7, -2]] });
    const p = pa(k, { kopf: [[0, -32], [s - .2, -28], [s + .5, -20]], look: [[0, -.8, .1], [s + .4, -.7, .1]], emo: [[0, 'touched'], [.6, 'happy']], lean: [[0, 2], [s - .25, 4], [s, -5, 'in'], [s + .6, 1]], tilt: [[0, 2], [s, -3]] }); E.schein(k, d, .13); E.schein(k, p, .13); E.vorn(k); k.sfx('stoff', s, .45); });
  // Z7 "Das Bild ueber dir wird kleiner. Wie ein Haus."
  S(7, M, fa('himmel', { off: -.1 }), k => { k.weg([[0, 1], [1.3, .97, 'lin'], [3.4, .66, 'io']]); k.hand(3); E.hinten(k, [[0, 1], [1.0, 1], [2.5, HAUS]]);
    E.himmelbild(k, { davor: 1, ...{ m: k.kf([[0, 14.6], [.9, 15.1], [1.35, 14.4], [2.7, 6.2, 'io']]), welt: (() => { const u = H.gl(k.t, 1.1, 2.8); return [H.mix(-1.2, -2.9, u), H.mix(20, 8, u), H.mix(14.3, 4.9, u)]; })() }, papa: { tief: k.kf([[0, 1.12], [1.2, 1.12], [2.3, -.15]]), look: [-.6, .4], emo: [[0, 'neutral'], [1.6, 'touched']] } });
    du(k, { kopf: 14, look: [.8, 0], emo: 'happy' }); pa(k, { kopf: -24, look: [-.8, .1], emo: 'happy' }); E.vorn(k); k.sfx('wusch_sanft', 1.2, .5); });
  // "Wie ein Tisch. Wie ein Apfel. Dann geht es aus."
  S([7, 'Wie', 2], M, fa('totale', { off: -.25 }), k => { k.weg([.16, .8, 'lin']); k.hand(3); const a = k.w('Apfel') - .25, b = k.w('aus.'); E.hinten(k, [[0, HAUS], [.55, TISCH], [a - .1, TISCH], [a + .5, APFEL], [b - .05, APFEL], [b + .35, 0, 'out']]);
    du(k, { kopf: [[0, 14], [2, 20]], look: [[0, .8, 0], [1.7, .5, .3], [2.2, .8, 0]], emo: 'happy' }); pa(k, { kopf: [[0, -24], [2.2, -30]], look: [-.8, .1], emo: 'happy' });
    klein(k, [[0, 1.0], [.5, .74, 'back'], [a - .1, .74], [a + .42, .27, 'back'], [b - .08, .27], [b + .02, .33], [b + .16, 0]], { welt: [-1.0, -2.75, k.kf([[0, 1.74], [a, 1.70], [a + .4, 1.74]])], papa: { tief: -.15, emo: 'touched' } });
    const q = k.t - b; if (q > .05 && q < .7) k.draw(c => { const p = k.p3(-1.0, -2.75, 1.85); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 9; i++) { const w = i * .698, r = p.ppm * (.10 + .30 * Math.sqrt(q)); c.globalAlpha = .9 * (1 - q / .7); c.fillStyle = '#eaf3ff'; c.beginPath(); c.arc(p.x + Math.cos(w) * r, p.y + Math.sin(w) * r * .8 + 30 * q * q, 4 * (1 - q), 0, 7); c.fill(); } });
    E.vorn(k); k.sfx('plopp', .4, .3); k.sfx('plopp', a + .35, .3); k.sfx('lichtschalter', b + .1, .35); });
  // Z8 "Was ist da jetzt?"  dunkel, nur noch die Lampen
  S(8, M, fa('zdu', { off: -.35 }), k => { k.weg([.1, .6, 'lin']); k.hand(2.5); E.hinten(k, 0);
    du(k, { blick: -62, kopf: [[0, -14], [.7, -2]], tilt: [[0, 0], [.7, -4]], look: [[0, .1, .2], [.35, .8, -.05]], emo: 'curious' }); pa(k, { kopf: -30, look: [-.8, .1], weich: 2.5 }); E.vorn(k); });
  // Z9 "Nix."
  S(9, M, fa('zpapa', { off: -.75 }), k => { k.weg([.3, .85, 'lin']); k.hand(2.5); E.hinten(k, 0); const n = k.w('Nix.');
    du(k, { blick: -50, look: [.7, 0], emo: 'curious' }); pa(k, { dy: 110, kopf: [[0, -28], [.2, -12], [n - .12, -14], [n + .1, -30]], tilt: [[0, 0], [.3, 4], [n + .2, 0]], look: [[0, -.8, 0], [.12, -.5, -.95], [n - .3, -.35, -.95], [n - .1, -.85, 0]], emo: [[0, 'curious'], [n + .1, 'happy']] }); E.vorn(k); });
  // Z10 "Und diesmal stimmt es."  beide muessen grinsen, erster Tropfen, Kran hoch
  S(10, M, fa('kran', { off: -.3 }), k => { k.weg([[0, 0], [.9, .06, 'lin'], [k.d, 1, 'io']]); k.hand(3); E.hinten(k, 0); const t0 = 1.15;
    const d = du(k, { noblink: true, kopf: [[0, 16], [.9, 12], [t0 + .15, 0], [t0 + .8, 14]], look: [[0, .8, 0], [.7, .3, .3], [t0 + .1, 0, -.2], [t0 + .8, .7, 0]], emo: [[0, 'curious'], [.35, 'happy'], [.8, 'happy'], [t0 + .08, 'surprised'], [t0 + .7, 'happy']], lean: [[0, -2], [.8, 2], [1.4, -2]] });
    pa(k, { kopf: [[0, -28], [1.6, -22]], look: [[0, -.8, 0], [t0 + .3, -.7, -.1]], emo: 'happy', lean: [[0, 1], [.9, -3], [1.6, 1]] });
    erster(k, d, t0); tropfen(k, t0 + .15, 150, { dauer: 2 }); E.vorn(k); k.sfx('tropfen', t0, .6); k.sfx('tropfen', t0 + .7, .4); k.sfx('lachen_1', .55, .22); });
};
