// Kapitel 20 "minuten": Sturmnacht im Klassenzimmer. DU (66 Grad, einzige Lampe) haelt Ei neun warm, ohne es anzufassen. Kulisse e5_klasse, Zustand n.
// Wind kommt immer durchs kaputte Fenster (-x) und blaest nach +x: in allen Fahrten von links nach rechts im Bild.
const _h = require('./_h');
module.exports = (S, T) => {
  const Look = require('../../engine/rig').Look, F3 = require('../../engine/fahrt');
  const H = _h(S, T), { P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, rnd, EASE } = T;
  // Das Tafelbild aus Kapitel 07 steht noch da: in allen Blicken auf die Tafel hinter den Figuren zeichnen
  { const S0 = H.S; H.S = (at, fahrt, fn, o) => S0(at, fahrt, k => { if (/^klasse\.n(1|10|11)$/.test(fahrt)) H.tafel(k, 'eimer', { ort: [-.45, 3.385, 1.7] }); return fn(k); }, o); }
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, io = u => { u = cl(u); return u * u * (3 - 2 * u); };
  const NEST = [-3.055, -.87, .945], VOR = [-2.35, -.45], TUERPLATZ = [2.55, -.2];

  // ---------- Wetter und Licht ----------
  const wehen = (k, st = 1, n = 110) => { H.schnee(k, { waagrecht: 1, richtung: -1, staerke: .75 * st, n }); k.screen((c, t) => { for (let i = 0; i < 6; i++) { const u = (t * (1 + rnd(i) * .6) + rnd(i + 7)) % 1, x = -300 + u * 2500, y = 90 + rnd(i + 3) * 850, L = 220 + rnd(i + 5) * 260; c.globalAlpha = Math.sin(u * Math.PI) * .4 * st; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - L * .3, y - 16, x - L * .6, y + 16, x - L, y - 6); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = '#ffffff'; c.stroke(); } }); };
  // Haare im Wind: kurze Straehnen hinter dem Kopf, nach +x geweht
  const straehnen = k => (c, i) => { const r = i.B.hr, K = i.neck[1] - r * .8; for (let j = 0; j < 5; j++) { const x = i.neck[0] + r * (.42 + .1 * rnd(j)), y = K - r * (.95 - j * .2), L = r * (1.0 - .1 * j + .25 * rnd(j + 3)), w = Math.sin(k.t * 12 + j * 1.6) * r * .11, h = r * .15; shape(c, p => { p.moveTo(x - r * .3, y - h); p.quadraticCurveTo(x + L * .5, y - h * 1.6 + w, x + L, y + w * 1.5 - r * .04); p.quadraticCurveTo(x + L * .5, y + h * .9 + w, x - r * .3, y + h * 1.4); p.closePath(); }, '#7a3b1e', { lw: 8, shW: 8 }); } };
  const du = (k, w, blick, o = {}) => H.A(k, 'du13', w, blick, { wert: 66, zahl: true, emo: 'deadpan', ...(o.still ? {} : { behind: straehnen(k) }), ...o });
  const WEG = { L: [-.55, .35, 'fist', 0, 'back', undefined, 0], R: [-.55, .35, 'fist', 0, 'back', undefined, 0] }; // eigene Arme hinter dem Rumpf versteckt, armFrei zeichnet neue
  // Aermel mit Hand von Hand gezeichnet (Bildpunkte): Schulter a, Ellbogen m, Handgelenk b; art und Winkel der Hand, m1 = Massstab der Figur
  const armFrei = (k, a, m, b, m1, art, ang, seite = 1, o = {}) => H.mitLicht(k, .85, () => k.draw(c => { const st = Look.strich; Look.strich = F3.strich(m1); tube(c, a, m, b, 54 * m1, '#1f9d8f'); if (art) k.R.hand(c, art, b[0], b[1], ang, seite, m1 * 1.12 * (o.gross || 1), H.glut(66).haut); if (o.zahl) H.txr(c, '66', b[0] + (o.zx || 0) * m1, b[1] + (o.zy || 0) * m1, 43 * m1, '#fff3c0', '#7a3a1c', .2); Look.strich = st; }, true));
  // Waerme, die der Wind mitnimmt: helle Baender ab [x, y] waagrecht nach rechts, L lang
  const waerme = (k, orte, L, b = 12) => H.mitLicht(k, 1, () => k.draw((c, t) => orte.forEach(([x, y, dy = 0, l = 1], i) => { for (let j = 0; j < 2; j++) { const u = (t * 1.15 + j / 2 + i * .23) % 1, a = Math.max(0, u * 1.5 - .5) * L * l, e = Math.min(1, u * 1.5) * L * l, p = []; if (e - a < 12) continue; for (let m = 0; m <= 14; m++) { const X = mix(a, e, m / 14), v = X / (L * l); p.push([x + X, y + dy * v + Math.sin(X / 46 - t * 9 + i) * 13 * Math.min(1, v * 4)]); } c.save(); c.globalAlpha *= Math.min(1, (1 - u) * 3); c.lineCap = 'round'; line(c, p, b + 9, '#d9601c'); line(c, p, b, '#ffe07a'); c.restore(); } }), true));
  P.reg('e5c_minuten_nestrand', c => { for (let i = 0; i < 9; i++) { const x = -13 + i * 3.3, y = -3.5 + 4 * Math.sin((i + .5) / 9 * Math.PI); line(c, [[x - 5, y - 1.5 + 2.4 * rnd(i)], [x, y + 1.2], [x + 5, y - 1.5 + 2.4 * rnd(i + 9)]], 3.4, '#6f5a22'); line(c, [[x - 5, y - 1.5 + 2.4 * rnd(i)], [x, y + 1.2], [x + 5, y - 1.5 + 2.4 * rnd(i + 9)]], 2.2, i % 2 ? '#c9b45e' : '#b39c48'); } });
  const ei = (k, o = {}) => { k.prop('e5_ei', { welt: NEST, nr: 9, s: 1.5, riss: 1, schlag: .2, ...o }); k.prop('e5c_minuten_nestrand', { welt: NEST, s: 1.35, schatten: 0, tiefe: -.06 }); };
  // Faeustling mit der Oeffnung nach unten (Ursprung = Oeffnung). nass 0..1 macht die Wolle dunkel; Tropfen fallen aus dem Bund
  P.reg('e5c_minuten_faust', (c, o, t) => { const n = o.nass || 0, f = H.misch('#7b4a2a', '#4e2c18', n), wd = o.wind || 0; c.transform(1, 0, Math.sin(t * 19) * .05 * wd, 1, 0, 0);
    const p = k => { k.moveTo(26, -8); k.bezierCurveTo(32, -40, 34, -70, 26, -88); k.bezierCurveTo(16, -104, -16, -104, -26, -88); k.bezierCurveTo(-30, -80, -31, -66, -30, -58); k.bezierCurveTo(-42, -64, -54, -50, -47, -40); k.bezierCurveTo(-42, -32, -33, -30, -29, -30); k.lineTo(-26, -8); k.closePath(); }; shape(c, p, f, { lw: 6, shW: 16 });
    c.save(); c.beginPath(); p(c); c.clip(); for (let i = 0; i < 5; i++) for (let j = -3; j < 3; j++) line(c, [[j * 14 + 2, -24 - i * 14], [j * 14 + 7, -29 - i * 14], [j * 14 + 12, -24 - i * 14]], 2.6, shade(f, .16)); if (n > .3) for (let i = 0; i < 9; i++) { const u = (t * .35 + rnd(i)) % 1; c.beginPath(); c.ellipse((rnd(i + 4) - .5) * 46, -92 + u * 84, 2, 3.2, 0, 0, 7); c.fillStyle = 'rgba(200,232,255,.9)'; c.fill(); } c.restore();
    shape(c, rr(-31, -14, 62, 20, 8), shade(f, .16), { lw: 5, shW: 8 }); for (let i = -3; i < 4; i++) line(c, [[i * 8, -9], [i * 8, 1]], 2.6, shade(f, -.2)); });
  // Nah am Fach (n3): hoch = Meter ueber dem Nest, seit = Meter daneben, kipp = Grad (alles auch Keyframes)
  const wertT = (v, t) => v === undefined ? 0 : typeof v === 'number' ? v : T.kf(v, t);
  const faust = (k, o = {}) => { const p = k.p3(...NEST), q = p.ppm / 400 * .92, x = p.x + wertT(o.seit, k.t) * p.ppm, y = p.y + 8 * q - wertT(o.hoch, k.t) * p.ppm;
    H.mitLicht(k, o.hell === undefined ? .6 : o.hell, () => H.gross(k, 'e5c_minuten_faust', { x, y, s: q, rot: wertT(o.kipp, k.t), nass: o.nass, wind: o.wind })); return { x, y, q, oben: y - 100 * q }; };
  const faustKlein = (k, o = {}) => k.prop('e5c_minuten_faust', { welt: [NEST[0] + .02, NEST[1], NEST[2]], s: .92, schatten: 0, tiefe: -.1, ...o });
  // DUs grosse Hand mit aufrechter 66; Ursprung = Handmitte, Finger zeigen in Richtung rot (0 = oben)
  const hand = (k, x, y, rot, s, o = {}) => H.mitLicht(k, 1, () => { H.gross(k, 'e5_handruecken', { wer: 'du', wert: 66, x, y, rot, s, zahl: false, lang: 1500, ...o }); k.draw(c => H.txr(c, '66', x + (o.zx || 0), y + (o.zy || 0), 150 * s, '#fff3c0', '#9a4412', .15), true); });
  const tropfen = (k, x, y, q, n = 4) => k.draw((c, t) => { for (let i = 0; i < n; i++) { const u = (t * 1.5 + i / n) % 1, X = x + (-24 + i * 48 / (n - 1)) * q, Y = y + (-2 + u * u * 26) * q; c.save(); c.globalAlpha *= 1 - u * .6; shape(c, ell(X, Y, 3 * q, 4.6 * q), '#9fdcff', { lw: 5, sh: false }); c.restore(); } }, true);
  const qualm = (k, x, y, q, st) => st > 0 && k.draw((c, t) => { for (let i = 0; i < 7; i++) { const u = (t * .7 + i / 7) % 1, X = x + (rnd(i) - .5) * 60 * q + u * u * 120 * q, Y = y - u * 90 * q, r = (9 + u * 24) * q, g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = Math.sin(u * Math.PI) * st; c.fillStyle = g; c.fillRect(X - r, Y - r, 2 * r, 2 * r); } }, true);
  // Thermometer an der Schnur, gross am rechten Rand
  const mess = (k, w, o = {}) => H.messen(k, w, { x: 1690, y: 470, hoch: 480, schnur: 420, sx: 10 + 5 * Math.sin(k.t * 1.7), wackel: 2.4 * Math.sin(k.t * 2.3), marke: 28, ...o });
  const flocken = (k, st = .35, n = 30) => H.schnee(k, { waagrecht: 1, richtung: -1, staerke: st, n });

  // ---------- Flurtuer (nur solange sie noch zuschlaegt) ----------
  const tuerblatt = (k, th) => { // th = Oeffnung in Grad. Angel hinten rechts (y -1.05), Griff bei y -.15
    if (th < .5) return; const Y0 = -1.06, X0 = 3.76, B = .92, Hh = 2.08, a = th * Math.PI / 180, q = (u, z) => k.p3(X0 - Math.sin(a) * B * u, Y0 + Math.cos(a) * B * u, z), g = (u, z) => k.p3(X0, Y0 + B * u, z);
    const flaeche = (c, f, F, u0, u1, z0, z1, lw) => { const p = [f(u0, z0), f(u1, z0), f(u1, z1), f(u0, z1)]; c.beginPath(); p.forEach((e, i) => i ? c.lineTo(e.x, e.y) : c.moveTo(e.x, e.y)); c.closePath(); c.fillStyle = col(F); c.fill(); if (lw) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = col(INK); c.stroke(); } };
    k.draw(c => { flaeche(c, g, '#141a3c', 0, 1, 0, Hh); flaeche(c, g, '#1d2650', 0, 1, 0, .12); flaeche(c, q, '#2f57a8', 0, 1, .01, Hh, 5); for (const [z0, z1] of [[.16, .92], [1.02, 1.32]]) flaeche(c, q, '#3a63b6', .16, .86, z0, z1, 0); flaeche(c, q, '#1c2c66', .26, .74, 1.45, 1.86, 0); for (const u of [.42, .58]) { const a1 = q(u, 1.45), b1 = q(u, 1.86); line(c, [[a1.x, a1.y], [b1.x, b1.y]], 5, '#2f57a8'); } { const a1 = q(.26, 1.655), b1 = q(.74, 1.655); line(c, [[a1.x, a1.y], [b1.x, b1.y]], 5, '#2f57a8'); } const h = q(.92, 1.02), h2 = q(.8, 1.02); line(c, [[h.x, h.y], [h2.x, h2.y]], 13); line(c, [[h.x, h.y], [h2.x, h2.y]], 8, '#cfd8e8'); });
  };

  // =====================================================================================================================
  // 1 Es schneit im Klassenzimmer
  // =====================================================================================================================
  H.S(1, 'klasse.n1', k => {
    k.sfx('wind', 0, .8); k.sfx('wind', 1.6, .6);
    const f = du(k, [1.15, -.25], 152, { emo: 'neutral', arms: 'down', look: [-.2, 0] }); wehen(k);
  }, { weg: [0, .5, 'lin'], mood: 'spannung' });
  H.S([1, 'Ein'], 'klasse.n8', k => { k.sfx('glass', k.w('eingeschlagen'), .3); k.sfx('creak', .3, .25); ei(k, { riss: .3 }); wehen(k, 1.15); }, { weg: [0, .8, 'lin'] });
  H.S([1, 'und'], 'klasse.n2', k => { k.sfx('metal', k.w('mit'), .25); ei(k, { riss: .3 }); wehen(k, .9); }, { weg: [1, .45, 'lin'] });

  // =====================================================================================================================
  // 2 Die Tuer
  // =====================================================================================================================
  H.S(2, 'klasse.n5', k => {
    const zu = k.w('zu.'), th = k.t < zu - .6 ? 104 + 5 * Math.sin(k.t * 5) : (104 + 5 * Math.sin((zu - .6) * 5)) * (1 - Math.pow(cl((k.t - zu + .6) / .6), 2.2)); k.sfx('creak', .3, .3); k.sfx('wind', zu - .8, .6); k.sfx('door', zu - .02, 1); k.sfx('bigthud', zu, .4); k.shake(zu, .35, 16);
    tuerblatt(k, th);
    const f = du(k, [2.6, .02], undefined, { zu: [[0, [-2, -.4]], [zu + .02, [-2, -.4]], [zu + .4, [3.7, -.3], 'io']], emo: [[0, 'neutral'], [zu, 'surprised'], [zu + .5, 'deadpan']], arms: 'down', noblink: true }); wehen(k, .8, 70);
  }, { weg: .5, cam: [900, 560, 1] });
  H.S([2, 'Du'], 'klasse.n5', k => {
    const r = Math.sin(k.t * 15) * .6; k.sfx('streng', .15, .5);
    du(k, [3.49, .02], 0, { tiefe: -.1, emo: 'strain', rot: -17 + r, kopf: -52, legs: 'wide', arms: { L: [.1, -.36, 'grip', 0, 'front', undefined, .95], R: [.1, -.32, 'grip', 0, 'front', undefined, .95] }, noblink: true }); wehen(k, .8, 60);
  }, { weg: .5, cam: [900, 480, 1.3] });
  H.S([2, 'Er'], 'klasse.n5', k => {
    const r = Math.sin(k.t * 21) * .8; k.sfx('creak', .1, .35); k.sfx('streng', .5, .45);
    du(k, [3.68, .06, .62], 0, { kopf: -45, schatten: .4, emo: 'strain', rot: -68 + r, legs: 'crouch', arms: { L: [.1, .8, 'grip', 0, 'front', undefined, .45], R: [.1, .8, 'grip', 0, 'front', undefined, .45] }, noblink: true }); wehen(k, .8, 70);
  }, { weg: .5 });

  // =====================================================================================================================
  // 3, 4 Nummer neun klopft, 33 Grad
  // =====================================================================================================================
  H.S(3, 'klasse.n2', k => { ei(k, { riss: .3 }); const f = du(k, VOR, undefined, { zu: NEST, arms: 'down', emo: 'neutral', look: [0, .5], pitch: .4, lean: 6 }); wehen(k, .8, 80); }, { weg: [.4, .75, 'lin'] });
  H.S([3, 'Und'], 'klasse.n3', k => {
    const K = [k.w('klopft') + .02, k.w('klopft') + .3, k.w('klopft') + .56], kl = K.reduce((m, t) => Math.max(m, k.t >= t && k.t < t + .2 ? 1 - (k.t - t) / .2 : 0), 0); for (const t of K) k.sfx('knock', t, .4);
    ei(k, { klopf: kl, riss: k.t < K[1] ? .3 : k.t < K[2] ? .6 : 1 }); flocken(k, .3, 26);
  }, { weg: .5, cam: [1330, 700, 1.25] });
  const NAH = [-2.55, -.52], ZUM_EI = { zu: NEST, look: [0, .5], pitch: .4 };
  const SCHNURHAND = { R: [.18, .93, 'relax'], L: [.05, -.62, 'grip', 0, 'back', undefined, .8] };
  H.S(4, 'klasse.n2', k => {
    ei(k); du(k, [-2.46, -.5], undefined, { ...ZUM_EI, sp: { dims: { arm: [116, 112] } }, arms: SCHNURHAND, hold: { L: { p: 'e5_thermo', s: .26, messen: 1, wert: 34, schnur: 70, y: 80, wackel: 3 * Math.sin(k.t * 3) } } }); wehen(k, .8, 70);
  }, { weg: .8, cam: [[0, 1060, 560, 1.22], [2.4, 1040, 575, 1.3, 'lin']] });
  H.S([4, 'Dreiunddreißig'], 'klasse.n3', k => { k.sfx('tick', .06, .8); ei(k); mess(k, H.messwert([[0, 34], [.06, 33]])); flocken(k); }, { weg: .5 });
  H.S([4, 'Bei'], 'klasse.n3', k => {
    k.sfx('tick', k.w('achtundzwanzig'), .4); ei(k); const p = k.t > k.w('achtundzwanzig') ? 1 : 0; mess(k, 33, { wackel: 0, x: 1240, y: 560, hoch: 940, schnur: 300, marke: p && !(k.t > k.w('achtundzwanzig') + .16 && k.t < k.w('achtundzwanzig') + .28) ? 28 : undefined }); if (p) k.screen(c => H.tx(c, '28', 1240 - 48 * 2.136, 560 + 62.5 * 2.136, 54, '#d8362a')); flocken(k, .4, 26);
  }, { weg: .5, cam: [[0, 960, 640, 1.42], [1.8, 990, 660, 1.5, 'lin']] });

  // =====================================================================================================================
  // 5 Kein Strom, zehn Minuten, vier Minuten, nicht anfassen
  // =====================================================================================================================
  H.S(5, 'klasse.n5', k => {
    const a = k.w('keiner.'), K = [a - .55, a - .05, a + .22]; K.forEach(t => k.sfx('click', t, .7)); const dr = K.some(t => k.t > t - .05 && k.t < t + .1) ? .05 : 0;
    du(k, [3.02, .3], 0, { kopf: [[0, -40], [a + .3, -40], [a + .55, -75]], arms: { L: [.05, -.38, 'point', 0, 'front', undefined, .86 + dr], R: [.18, .93, 'relax'] }, look: [[0, 0, 0], [a + .4, 0, -1]].length ? [0, k.t > a + .35 ? -.9 : 0] : 0, noblink: true }); wehen(k, .6, 50);
  }, { weg: .5, cam: [760, 470, 1.32] });
  H.S([5, 'Nach'], 'klasse.n1', k => { // rechnet an den Fingern: eine Hand offen vor der Brust, der Zeigefinger der anderen tippt sie ab
    const z = [k.w('Hause'), k.w('sind') + .05, k.w('zehn') - .08, k.w('Minuten,') - .02]; let n = 0, tip = 0; for (const t of z) { if (k.t > t - .1) n++; tip = Math.max(tip, 1 - Math.abs(k.t - t) / .13); } ei(k);
    const f = du(k, [1.05, -.8], undefined, { zu: [.45, -2.9], look: [-.1, .9], pitch: .5, noblink: true, arms: { L: 'down', R: [-.3 + .03 * n, .02 - .02 * n - .1 * (1 - tip), 'point', 0, 'front', undefined, .62 + .06 * tip] }, zahl: false }), m = f.s;
    const b = [f.neck[0] - 178 * m, f.neck[1] + 78 * m]; armFrei(k, [f.neck[0] - 40 * m, f.neck[1] + 62 * m], [f.neck[0] - 130 * m, f.neck[1] + 190 * m], b, m, 'open', -Math.PI / 2 - .1, 1, { gross: 1.1 }); wehen(k, 1, 80);
  }, { weg: [.35, .5, 'lin'], cam: [980, 620, 1.35] });
  H.S([5, 'das'], 'klasse.n3', k => {
    const t0 = k.w('vier'), kl = [t0, t0 + .28].reduce((m, t) => Math.max(m, k.t >= t && k.t < t + .2 ? 1 - (k.t - t) / .2 : 0), 0); k.sfx('knock', t0, .3); k.sfx('knock', t0 + .28, .3); ei(k, { klopf: kl }); flocken(k, .4, 34);
  }, { weg: .5, cam: [[0, 1152, 640, 1.35], [1.4, 1190, 660, 1.5, 'lin']] });
  H.S([5, 'Und'], 'klasse.n2', k => { // Hand will zum Ei, die andere packt sie am Handgelenk und zieht sie zurueck
    const pk = .62, u = io((k.t - .05) / .5), g = io((k.t - pk + .22) / .22), z = io((k.t - pk) / .7), zi = Math.sin(k.t * 21) * .012 * (k.t > pk ? 1 : 0); ei(k); k.sfx('thud', pk, .25);
    const f = du(k, NAH, undefined, { ...ZUM_EI, look: [0, k.t > 1.25 ? 0 : .5], noblink: true, lean: -5 * z, arms: { R: [mix(.18, .02, u), mix(.93, .1, u) + zi, 'open', 0, 'front', undefined, mix(.1, .95, u) - .3 * z + zi], L: [.18, .93, 'relax'] } });
    if (g > 0) { const m = f.s, w = [f.handR[0] + 46 * m, f.handR[1] + 8 * m], a = [f.neck[0] - 30 * m, f.neck[1] + 150 * m], b = [mix(a[0], w[0], g), mix(a[1] + 30 * m, w[1] + 44 * m, g)]; armFrei(k, a, [mix(a[0], b[0], .5), Math.max(a[1], b[1]) + 34 * m], b, m, 'grip', -Math.PI / 2 + .1, 1, { gross: 1.15 }); }
    wehen(k, .8, 70);
  }, { weg: .15, cam: [960, 600, 1.42] });
  H.S([5, 'Siehe'], 'klasse.n2', k => { ei(k); flocken(k, .7, 40); }, { weg: .5, cam: [[0, 380, 800, 1.75], [1.2, 390, 810, 1.9, 'lin']] });

  // =====================================================================================================================
  // 6 Der Faeustling
  // =====================================================================================================================
  H.S(6, 'klasse.n2', k => { // Hand daneben: die Waerme wird als helle Schlieren weggeblasen
    ei(k); const f = du(k, NAH, undefined, { ...ZUM_EI, arms: { R: [.02, -.08, 'open', 0, 'front', undefined, .92], L: [.18, .93, 'relax'] } });
    const h = f.handR, q = f.s; waerme(k, [[h[0] - 44 * q, h[1] + 22 * q, 60, 1.1], [h[0] - 30 * q, h[1] + 40 * q, 100, 1.2], [h[0] - 12 * q, h[1] + 52 * q, 150, 1.05]], 620, 11); wehen(k, 1.1, 90);
  }, { weg: [.55, .8, 'lin'], cam: [1010, 620, 1.3] });
  H.S([6, 'der'], 'klasse.n3', k => { // Hand von oben neben dem Ei, die Waerme geht waagrecht mit dem Wind weg
    k.sfx('wind', .1, .7); ei(k); const p = k.p3(...NEST), x = p.x + 168 + 5 * Math.sin(k.t * 2), y = p.y - 330;
    hand(k, x, y, 176, .5, { zy: -8 }); waerme(k, [[x - 48, y + 104, -10], [x - 6, y + 158, 6], [x + 30, y + 130, 0], [x + 50, y + 76, -8], [x + 60, y + 22, -14]], 560, 15); flocken(k, .9, 70);
  }, { weg: .5, cam: [960, 540, 1] });
  H.S([6, 'Also'], 'klasse.n2', k => { // aus der Tasche, Oeffnung nach unten
    const u = io(k.t / .5); ei(k); du(k, NAH, undefined, { ...ZUM_EI, arms: { R: [.02, mix(.8, .1, u), 'grip', 0, 'front', undefined, .7], L: [.18, .93, 'relax'] }, hold: { R: { p: 'e5_faeustling', s: 1.3, rot: 180, y: 95, under: true } } }); wehen(k, .8, 60);
  }, { weg: .9, cam: [1090, 560, 1.36] });
  // DUs Hand kommt von oben: ab = Bildpunkte ueber dem Faeustling
  const drauf = (k, f, ab = 0, o = {}) => hand(k, f.x - 12 * f.q, f.oben - 50 - ab, 174 + (o.dreh || 0), .8, { beug: o.greift ? [.1, .55, .6, .6, .5] : [.35, .25, .2, .25, .35], zy: -10 });
  const RAND = { x: 1790, y: 330, hoch: 430, schnur: 300 };
  H.S([6, 'braunen'], 'klasse.n3', k => {
    const a = k.w('über') - .05, e = k.w('Ei.') + .05; ei(k); const f = faust(k, { hoch: [[0, .17], [a, .15], [e, 0, 'io']], wind: .5 }); k.sfx('flap', e - .1, .3); drauf(k, f, -46, { greift: 1 }); mess(k, 33, RAND); flocken(k, .5, 40);
  }, { weg: .5 });
  H.S([6, 'Hand'], 'klasse.n3', k => {
    const d = k.w('drauf.') + .1, w = k.w('Siebenunddreißig!'), ab = 230 * (1 - io((k.t + .1) / (d + .1))); k.sfx('thud', d, .2); k.sfx('ding', w, .3); ei(k); const f = faust(k, { wind: .5 * (1 - io((k.t - d) / .2)) });
    const g = io((k.t - d) / .7); if (g > 0) k.draw(c => { c.globalCompositeOperation = 'lighter'; const y = f.oben + 90, R = 420, G = c.createRadialGradient(f.x, y, 0, f.x, y, R); G.addColorStop(0, `rgba(255,160,74,${.34 * g})`); G.addColorStop(1, 'rgba(255,160,74,0)'); c.fillStyle = G; c.fillRect(f.x - R, y - R, 2 * R, 2 * R); }); drauf(k, f, ab); mess(k, H.messwert([[0, 33], [w, 37]]), RAND); flocken(k, .5, 34);
  }, { weg: .5, cam: [[0, 1150, 560, 1.32], [2.2, 1165, 575, 1.4, 'lin']] });
  const AUFLEGEN = { R: [-.02, -.36, 'open', 0, 'front', undefined, .95], L: [.18, .93, 'relax'] }, DICHT = [-2.52, -.47];
  H.S([6, 'Nach'], 'klasse.n2', k => { ei(k); faustKlein(k); du(k, DICHT, undefined, { zu: NEST, arms: AUFLEGEN, emo: [[0, 'neutral'], [.5, 'sleep'], [1.35, 'neutral']], pitch: .2, crouch: [[0, 0], [.5, .12], [1.7, .12]] }); wehen(k, .7, 60); }, { weg: .85, cam: [1040, 540, 1.3] });
  H.S([6, 'Zweiundvierzig!'], 'klasse.n3', k => {
    k.sfx('ding', .06, .3); k.sfx('hiss', .1, .5); ei(k); const f = faust(k, {}), g = Math.sin(k.t * 40) * 3; drauf(k, { ...f, x: f.x + g }); qualm(k, f.x, f.y - 60, f.q, io(k.t / .3)); mess(k, H.messwert([[0, 37], [.06, 42]]), { ...RAND, x: 1765, y: 380, hoch: 560 }); flocken(k, .5, 26);
  }, { weg: .5, cam: [1190, 620, 1.36] });
  H.S([6, 'Hand', 2], 'klasse.n8', k => { // von schraeg vorn, Faeustling im Vordergrund
    const u = 1 - Math.pow(1 - cl((k.t - .12) / .2), 3); k.sfx('swish', .1, .5); ei(k); faustKlein(k, { wind: 1 }); const p = k.p3(NEST[0], NEST[1], NEST[2] + .2); qualm(k, p.x, p.y, p.ppm / 400, 1 - k.t);
    du(k, [-2.7, -.3], undefined, { zu: [-3.1, -1.2], emo: 'shocked', noblink: true, lean: -6 * u, arms: { R: [mix(-.1, .5, u), mix(-.32, .16, u), 'open', 0, 'front', undefined, mix(.95, .4, u)], L: [.18, .93, 'relax'] } }); wehen(k, 1, 80);
  }, { weg: .55, cam: [760, 600, 1.22] });
  H.S([6, 'Der', 2], 'klasse.n3', k => {
    const b = k.w('bläst') - .1, w = k.w('Neunundzwanzig.'); k.sfx('wind', .1, .9); k.sfx('flap', b, .4); ei(k); faust(k, { wind: 1.6, hell: .1, kipp: [[b, 0], [b + .3, -13, 'out'], [b + .55, -8], [b + .85, -24, 'out'], [w + .6, -21]], hoch: [[b, 0], [b + .3, .045, 'out'], [b + .55, .03], [b + .85, .115, 'out'], [w + .6, .11]], seit: [[b, 0], [b + .85, .07], [w + .6, .065]] });
    k.sfx('tick', w, .6); mess(k, k.t >= w ? 29 : Math.round(mix(42, 31, cl((k.t - b) / (w - b)))), RAND); flocken(k, 1.1, 90);
  }, { weg: .5, cam: [[0, 1000, 560, 1.06], [2.6, 1060, 600, 1.16, 'lin']] });

  // =====================================================================================================================
  // 7, 8 Noch mal, mit nasser Wolle
  // =====================================================================================================================
  H.S(7, 'klasse.n2', k => { ei(k); const u = io(k.t / .4), auf = io((k.t - .4) / .3); faustKlein(k, { nass: .9, rot: -24 * (1 - auf), hoch: .1 * (1 - auf) }); du(k, [-2.57, -.49], undefined, { zu: NEST, emo: 'determined', arms: { R: [-.02, mix(.6, -.36, u) - .2 * u * (1 - auf), 'open', 0, 'front', undefined, mix(.4, .95, u)], L: [.18, .93, 'relax'] } }); wehen(k, .9, 70); }, { weg: .95, cam: [850, 580, 1.95] });
  H.S([7, 'Aber'], 'klasse.n3', k => {
    for (const t of [.35, .95, 1.6]) k.sfx('drip', t, .5); ei(k); const f = faust(k, { nass: 1, hell: .3 }); drauf(k, f, 170 * (1 - io(k.t / .4)) + 0); tropfen(k, f.x, f.y + 4 * f.q, f.q); mess(k, 29, RAND); flocken(k, .6, 40);
  }, { weg: .5, cam: [[0, 960, 540, 1], [2.3, 1000, 560, 1.06, 'lin']] });
  H.S([7, 'Nach'], 'klasse.n3', k => {
    const w = k.w('zweiundvierzig!'); k.sfx('hiss', .35, .4); k.sfx('hiss', w, .7); k.sfx('ding', w, .3); ei(k); const f = faust(k, { nass: 1 }), z = k.t > w ? Math.sin(k.t * 42) * 4 : 0; drauf(k, { ...f, x: f.x + z }); tropfen(k, f.x, f.y + 4 * f.q, f.q, 5); qualm(k, f.x, f.y - 50, f.q, .4 * io((k.t - .3) / .6) + .6 * io((k.t - w) / .2)); mess(k, H.messwert([[0, 29], [w, 42]]), { ...RAND, x: 1765, y: 380, hoch: 560 }); flocken(k, .5, 26);
  }, { weg: .5, cam: [1190, 640, 1.42] });
  H.S([7, 'Hand'], 'klasse.n2', k => {
    const u = 1 - Math.pow(1 - cl((k.t - .08) / .16), 3); k.sfx('swish', .06, .5); ei(k); faustKlein(k, { nass: 1 }); const p = k.p3(NEST[0], NEST[1], NEST[2] + .2); qualm(k, p.x, p.y, p.ppm / 400 * 1.2, 1 - k.t);
    du(k, DICHT, undefined, { zu: NEST, emo: 'strain', noblink: true, lean: -9 * u, arms: { R: [mix(-.02, .2, u), mix(-.36, .1, u), 'fist', 0, 'front', undefined, mix(.95, .3, u)], L: [.18, .93, 'relax'] } }); wehen(k, 1, 80);
  }, { weg: .1, cam: [1130, 470, 1.8] });
  H.S(8, 'klasse.n2', k => { ei(k); faustKlein(k, { nass: 1 }); const f = du(k, [-2.2, -.2], undefined, { zu: [-2.3, -2.6], kopf: -30, arms: WEG, emo: [[0, 'worried'], [1.1, 'deadpan']], look: [k.t < 1.1 ? -.9 : k.t < 1.75 ? .3 : -.9, .25], zahl: false }), m = f.s, n = f.neck, hub = Math.sin(k.t * 2.4) * 2.5, A = (a, e, b, ...r) => armFrei(k, ...[a, e, b].map(([x, y]) => [n[0] + (x + 6) * m, n[1] + (y + hub) * m]), m, ...r); // verschraenkt, die Haende stecken unter den Achseln
    A([-52, 48], [-92, 138], [46, 104], 'relax', -.35, 1); A([58, 48], [98, 142], [-40, 112], 'relax', Math.PI + .35, -1); A([-52, 48], [-66, 80], [-80, 112]); wehen(k, 1, 80); }, { weg: [.2, .4, 'lin'], cam: [1080, 580, 1.28] });

  // =====================================================================================================================
  // 9 bis 11 Der Lehrertisch
  // =====================================================================================================================
  const TISCH = .84, tuchPfad = (N, E, t) => { // Laken ueber dem Liegenden, von der Brust N bis hinter die Fuesse E (Bildpunkte), faellt vorn ueber die Tischkante
    const L = Math.hypot(E[0] - N[0], E[1] - N[1]), ux = (E[0] - N[0]) / L, uy = (E[1] - N[1]) / L, at = (u, v) => [N[0] + ux * L * u, N[1] + uy * L * u + v * L]; return { L, at, oben: [[0, -.04], [.08, -.2], [.25, -.24], [.45, -.2], [.62, -.27], [.8, -.25], [.95, -.12], [1.06, .02]], unten: [[1.08, .3], [.9, .38], [.72, .33], [.52, .4], [.33, .35], [.14, .39], [-.02, .3]] }; };
  const LAGE = [2.36, 2.36, TISCH - .2], liegt = (k, o = {}) => { // DU liegt auf dem Ruecken, Kopf links, Gesicht zur Decke; Kissen = zerknuelltes Laken mit dem braunen Abdruck
    const rot = o.rot === undefined ? -96 : o.rot, a = rot * Math.PI / 180, p = k.p3(...LAGE), pm = p.ppm, m = pm / 400, sit = o.auf || 0;
    const f = du(k, LAGE, undefined, { still: 1, dreh: 80, rot, tiefe: -1.45, schatten: 0, legs: 'stand', sp: { dims: { leg: 80 } }, noblink: true, arms: 'down', zahl: false, ...o.fig });
    const um = q => { const x = q[0] - f.hip[0], y = q[1] - f.hip[1]; return [f.hip[0] + x * Math.cos(a) - y * Math.sin(a), f.hip[1] + x * Math.sin(a) + y * Math.cos(a)]; }, nk = um(f.neck), hd = um(f.head), tu = o.tuch === undefined ? .1 : o.tuch, N = [mix(nk[0], f.hip[0], tu), mix(nk[1], f.hip[1], tu)], E = [f.hip[0] + .43 * pm, f.hip[1] - .02 * pm], T1 = tuchPfad(N, E, k.t);
    H.imBild(k, LAGE, c => { const g = (x, y, z) => { const q = k.p3(x, y, z); return [q.x, q.y + (z < TISCH - .02 ? Math.sin(k.t * 3 + x * 9) * 4 : 0)]; }, xe = 2.36, pf = smooth([g(1.32, 2.66, TISCH), g(1.7, 2.8, TISCH), g(xe, 2.5, TISCH), g(xe, 1.97, TISCH), g(xe - .05, 1.93, TISCH - .2), g(xe - .3, 1.93, TISCH - .27), g(1.75, 1.93, TISCH - .22), g(1.5, 1.93, TISCH - .31), g(1.28, 1.93, TISCH - .27), g(1.18, 1.98, TISCH - .12), g(1.2, 2.32, TISCH - .02)]); shape(c, pf, '#fbf7ec', { lw: 8 * m, shW: 24 * m }); c.save(); c.beginPath(); pf(c); c.clip(); for (const d of [.0, .035]) line(c, [1.0, 1.28, 1.5, 1.75, 2.06, 2.4].map((x, i) => g(x, 1.93, TISCH - .2 + d - [0, .02, .055, 0, .03, 0][i])), 8 * m, '#7fb2dd'); c.restore();
      const h = g(1.52, 1.93, TISCH - .1), hq = 1.0 * k.p3(1.5, 1.93, TISCH).ppm / 400; c.save(); c.translate(...h); c.rotate(1.35); c.scale(hq * .85, hq * .85); P.draw(c, 'e5_abdruck', {}, k.t); c.restore(); }, { tiefe: -1.15 });
    H.imBild(k, LAGE, c => { const V = 1.0 * pm / T1.L * .74, at = ([u, v]) => { const q = T1.at(u, v * V); return [q[0], q[1] + Math.sin(k.t * 3 + u * 7) * (v > .2 ? 5 : 1.5)]; }, pf = smooth([...T1.oben, ...T1.unten].map(at)); shape(c, pf, '#fbf7ec', { lw: 8 * m, shW: 30 * m }); c.save(); c.beginPath(); pf(c); c.clip(); for (const d of [.0, .05]) line(c, T1.unten.map(([u, v]) => at([u, v - .09 - d])), 9 * m, '#7fb2dd'); for (const u of [.2, .42, .68, .88]) line(c, [at([u, -.2]), at([u + .03, .05]), at([u - .02, .34])], 8 * m, 'rgba(110,110,160,.22)'); c.restore();
      const h = [N[0] + .02 * pm, N[1] - .06 * pm]; H.mitLicht(k, .85, () => k.R.hand(c, 'grip', h[0], h[1], -.5 + Math.PI, -1, f.s * 1.02, H.glut(66).haut)); }, { tiefe: -1.6 });
    return { f, m, pm, hd, nase: [hd[0] + f.r * .22, hd[1] - f.r * .93] }; };
  H.S(9, 'klasse.n1', k => { ei(k); faustKlein(k, { nass: 1 }); H.gang(k, 'du13', [-1.55, .1], [.95, 1.35], .35, 2.7, { wert: 66, zahl: true, emo: 'deadpan', behind: straehnen(k) }); wehen(k, 1); }, { weg: [.2, .9, 'lin'], mood: 'keine' });
  // Schneehaufen: unregelmaessig, hell, duenner Umriss
  P.reg('e5c_minuten_haufen', (c, o) => { const B = [[-120, -12, 34], [-78, -34, 40], [-30, -46, 44], [22, -36, 42], [66, -44, 36], [104, -18, 32], [-50, -8, 40], [10, -8, 44], [66, -8, 40]], f = (d, x) => { c.beginPath(); for (const [a, b, r] of B) { c.moveTo(a + r + d, b); c.ellipse(a, b, r + d, r * .86 + d, 0, 0, 7); } c.fillStyle = col(x); c.fill(); }; f(3.5, '#6a72c0'); f(0, '#d9e0ff'); c.save(); c.translate(-6, -9); c.scale(.93, .86); f(-3, '#ffffff'); c.restore(); });
  H.S([9, 'Also'], 'klasse.n6', k => { // geht hinter dem Tisch nach rechts und schiebt den Schnee mit beiden Unterarmen ueber die Kante
    const u = io((k.t - .1) / 1.15), X = mix(1.5, 1.86, u); k.sfx('snow', .15, .6); k.sfx('snow', .7, .5);
    const f = du(k, [X, 3.2], -62, { tiefe: -.35, emo: 'deadpan', lean: 9, crouch: .4, pitch: .9, kopf: 8, look: [.35, 1], arms: WEG, noblink: true, zahl: false }), m = f.s, hx = mix(1.72, 2.62, u), hy = 2.5, fall = cl((k.t - .72) / .7), ab = Math.max(0, fall - .42), hp = k.p3(hx, hy, TISCH), sp = k.p3(hx + .3, hy - .02, TISCH), mm = sp.ppm / 400;
    if (fall < 1) H.mitLicht(k, .5, () => k.draw(c => { c.save(); c.translate(sp.x + fall * 330 * mm, sp.y + 42 * mm - fall * 30 * mm + ab * ab * 2300 * mm); c.rotate(-.1 + ab * 1.3); c.scale(mm * .95 * (1 - .12 * Math.sin(k.t * 14) * .3), mm * (.95 + .1 * u)); P.draw(c, 'e5c_minuten_haufen', {}, k.t); c.restore(); }, true));
    const s1 = [f.neck[0] - 48 * m, f.neck[1] + 44 * m], s2 = [f.neck[0] + 40 * m, f.neck[1] + 48 * m], h1 = [hp.x - 34 * m, hp.y + 16 * m], h2 = [hp.x + 6 * m, hp.y - 26 * m];
    armFrei(k, s2, [mix(s2[0], h2[0], .45) + 14 * m, mix(s2[1], h2[1], .5) + 22 * m], h2, m, 'palm', .1, 1); armFrei(k, s1, [mix(s1[0], h1[0], .4), Math.max(s1[1], h1[1]) + 6 * m], h1, m, 'palm', .05, 1, { zahl: 1, zx: 8, zy: 4 });
    k.draw((c, t) => { for (let i = 0; i < 16; i++) { const t0 = .2 + rnd(i) * .85, v = t - t0; if (v < 0 || v > .8) continue; const q = k.p3(mix(1.72, 2.62, io((t0 - .1) / 1.15)) + .42, 2.4, TISCH), x = q.x + (rnd(i + 3) - .4) * 120 * mm + v * 230 * mm, y = q.y - 30 * mm - v * 170 * mm + v * v * 900 * mm, r = (4 + rnd(i + 6) * 7) * mm; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col('#f4f7ff'); c.fill(); } }, true); flocken(k, .7, 50);
  }, { weg: .5, cam: [920, 520, 1.03] });
  H.S([9, 'den', 2], 'klasse.n6', k => { k.sfx('flap', .15, .35); const u = io((k.t - .1) / .7); liegt(k, { tuch: mix(.95, .12, u), fig: { emo: [[0, 'neutral'], [.9, 'sleep']] } }); flocken(k, .7, 50); }, { weg: [0, .5, 'lin'] });
  H.S(10, 'klasse.n6', k => { liegt(k, { fig: { emo: 'sleep', kopf: [[0, 0], [.4, -14], [1, -10]] } }); flocken(k, .6, 36); }, { weg: .5, cam: [[0, 740, 540, 1.32], [1.2, 730, 540, 1.38, 'lin']] });
  H.S([10, 'Vor'], 'klasse.n6', k => { const b = k.w('Bitte.'); liegt(k, { fig: { emo: 'sleep', kopf: [[0, -10], [.5, 4], [b - .1, 4], [b + .15, -16]] } }); flocken(k, .5, 30); }, { weg: .75, cam: [[0, 520, 470, 1.95], [2.4, 540, 460, 2.2, 'lin']] });
  H.S(11, 'klasse.n6', k => { // Augen auf. Eine Flocke landet auf der Nase und verdampft
    const l = liegt(k, { fig: { emo: [[0, 'sleep'], [.28, 'surprised']], look: [0, 0] } }), t0 = 1.05, [x, y] = l.nase; k.sfx('hiss', t0, .12);
    const u = k.t / t0; if (u < 1) k.draw(c => { const X = x - 130 * (1 - u) + Math.sin(k.t * 6) * 16 * (1 - u), Y = y - 330 * (1 - u); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + k.t; line(c, [[X - Math.cos(a) * 15, Y - Math.sin(a) * 15], [X + Math.cos(a) * 15, Y + Math.sin(a) * 15]], 5, '#ffffff'); } }, true);
    else k.draw(c => { const v = k.t - t0; for (let i = 0; i < 6; i++) { const w = v * 1.5 - i * .1; if (w < 0 || w > 1) continue; const X = x + Math.sin(w * 6 + i) * 9 * w, Y = y - 6 - w * 120, R = 9 + w * 22, g = c.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.save(); c.globalAlpha *= Math.min(1, w * 6) * (1 - w); c.fillStyle = g; c.fillRect(X - R, Y - R, 2 * R, 2 * R); c.restore(); } }, true); flocken(k, .35, 20);
  }, { weg: .5, cam: [690, 500, 1.55] });

  // =====================================================================================================================
  // 12 bis 15 Die Hand im Eis
  // =====================================================================================================================
  const EIS = [-3.8, 2.05, 1.8], eisBild = (k, fn) => H.wandbild(k, EIS, [EIS[0], EIS[1] + 1, EIS[2]], [EIS[0], EIS[1], EIS[2] + 1], fn);
  // Loch im dicken Eis, Finger und Handteller einzeln: f = [Daumen, 4 Finger] 0..1, teller 0..1, fleck = dunkle Stelle davor
  P.reg('e5c_minuten_eis', (c, o, t) => {
    const f = o.f || [0, 0, 0, 0, 0], h = o.teller || 0, fl = o.fleck || 0;
    if (fl > 0) { const g = c.createRadialGradient(-22, 14, 0, -22, 14, 46 * fl); g.addColorStop(0, `rgba(24,42,96,${.6 * fl})`); g.addColorStop(.5, `rgba(24,42,96,${.34 * fl})`); g.addColorStop(1, 'rgba(24,42,96,0)'); c.fillStyle = g; c.fillRect(-80, -50, 120, 120); }
    const F = f.map(v => v < .1 ? 0 : v); if (!F.some(v => v) && !h) return; const m = { finger: F, teller: h };
    const ff = (plus, F1, al, bl) => { c.save(); c.globalAlpha *= al; if (bl) c.filter = `blur(${bl}px)`; c.beginPath(); H.handform(c, { ...m, plus }); c.fillStyle = col(F1); c.fill(); c.restore(); };
    ff(7, '#1b3a6e', .3, 12); ff(3.6, '#eaf8ff', .95, 2); ff(1.9, '#8fc3ea', 1, 1); ff(0, '#15275a', 1, 0);
    c.save(); c.beginPath(); H.handform(c, m); c.clip(); const g = c.createLinearGradient(0, -48, 0, 50); g.addColorStop(0, '#0d1a3e'); g.addColorStop(1, '#2a4c8a'); c.fillStyle = g; c.fillRect(-60, -60, 120, 120);
    if (o.handDa) { c.globalAlpha = .34 * o.handDa; c.beginPath(); H.handform(c, { ...m, plus: -2.6 }); c.fillStyle = col('#9db4d8'); c.fill(); c.globalAlpha = 1; }
    for (let i = 0; i < 10; i++) { const u = (t * (1.3 + rnd(i)) + rnd(i + 4)) % 1; c.beginPath(); c.arc(-50 + u * 100, -44 + rnd(i + 9) * 92 + u * 6, .9, 0, 7); c.fillStyle = 'rgba(255,255,255,.7)'; c.fill(); } c.restore();
    for (const [x, y0, v, ph, n] of [[-40, 6, .5, .1, F[0]], [-16, 40, .42, .3, h], [3, 47, .36, .5, h], [15, 42, .55, .8, h]]) { if (n < .6) continue; const w = (t * v + ph) % 1; line(c, [[x, y0], [x, y0 + w * 20]], 1.3, 'rgba(215,238,255,.6)'); shape(c, ell(x, y0 + w * 20, 1.7, 2.7), '#d7f0ff', { lw: .5, sh: false }); }
    if (o.punkt) { const r1 = 8.6 * o.punkt; c.save(); c.translate(0, 21); shape(c, ell(0, 0, r1 + 2.4), '#eaf8ff', { lw: .8, sh: false }); c.beginPath(); c.arc(0, 0, r1, 0, 7); c.clip(); c.fillStyle = col('#0f1836'); c.fillRect(-20, -20, 40, 40);
      if (o.auge) { const a = o.auge, dx = (1 - a) * 16; c.translate(dx, 0); c.fillStyle = col('#c39a80'); c.fillRect(-20, -20, 40, 40); c.fillStyle = 'rgba(120,70,80,.25)'; c.beginPath(); c.ellipse(0, 4.6, 7.4, 3, 0, 0, 7); c.fill(); const zu = o.lid || 0; c.beginPath(); c.ellipse(0, .8, 6.7, Math.max(.35, 4.1 * (1 - zu)), 0, 0, 7); c.fillStyle = col('#ffffff'); c.fill(); c.lineWidth = .9; c.strokeStyle = col(INK); c.stroke();
        if (zu < .7) { c.save(); c.clip(); const bx = (o.blick || 0) * 2.4; c.beginPath(); c.arc(bx, .9, 3.3, 0, 7); c.fillStyle = col('#6b4a2c'); c.fill(); c.beginPath(); c.arc(bx, .9, 1.7, 0, 7); c.fillStyle = col(INK); c.fill(); c.beginPath(); c.arc(bx + 1, -.3, .8, 0, 7); c.fillStyle = '#ffffff'; c.fill(); c.fillStyle = col('#b0866e'); c.fillRect(-9, -6, 18, 5.2); line(c, [[-7, -.8], [7, -.8]], .9); c.restore(); } line(c, [[-7.5, -5.6], [0, -7.4], [7.5, -5.4]], 2.3, '#5a3320'); } c.restore(); }
  });
  // Umriss draussen hinter dem dicken Eis: Kopf, Schultern, der Arm fuehrt zur Hand (0, 24). dx schiebt nur den Koerper, arm 0..1 blendet den Arm ein
  const umriss = (k, a, dx = 0, arm = 1) => a > 0 && eisBild(k, (c, t) => { const s = Math.sin(t * 1.3) * 2, X = 118 + dx + s, F = al => `rgba(20,30,82,${al})`, L = c.getTransform(), q = Math.hypot(L.a, L.b); c.save(); c.globalAlpha *= a; for (const [bl, al] of [[13, .55], [5, .42]]) { c.filter = `blur(${bl * q}px)`; c.fillStyle = F(al); c.strokeStyle = F(al); c.beginPath(); c.ellipse(X, -62, 47, 54, 0, 0, 7); c.rect(X - 17, -20, 34, 40); c.moveTo(X - 88, 250); c.bezierCurveTo(X - 92, 60, X - 84, 22, X - 30, 12); c.lineTo(X + 30, 12); c.bezierCurveTo(X + 84, 22, X + 92, 60, X + 96, 250); c.closePath(); c.fill(); if (arm > 0) { c.globalAlpha *= arm; c.lineWidth = 36; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(X - 62, 48); c.lineTo(6 + (X - 118) * .1, 128); c.lineTo(0, 52); c.stroke(); c.globalAlpha /= arm; } } c.filter = 'none'; c.restore(); });
  const eis = (k, o) => eisBild(k, (c, t) => P.draw(c, 'e5c_minuten_eis', o, t));
  const GANZ = { f: [1, 1, 1, 1, 1], teller: 1, handDa: 1 };
  H.S(12, 'klasse.n8', k => { ei(k); faustKlein(k, { nass: 1 }); eis(k, { fleck: .35 * io(k.t / 2.2) }); wehen(k, .9, 80); }, { mood: 'ruhig', weg: [.1, .5, 'lin'], cam: [[0, 1330, 470, 1.25], [2.3, 1440, 430, 1.6, 'io']] });
  H.S([12, 'Und'], 'klasse.n7', k => { k.sfx('crack', k.w('taut'), .3); umriss(k, .16 * io((k.t - 1.2) / 1), 30, 0); eis(k, { fleck: .35 + .65 * io((k.t - .3) / 1.4) }); flocken(k, .3, 16); }, { weg: .5 });
  H.S(13, 'klasse.n7', k => {
    const d = k.w('Daumen.'), v = k.w('Vier'), h = k.w('Hand.'), an = (t, l = .22) => io((k.t - t + .04) / l); k.sfx('drip', d, .5); [0, .16, .32, .48].forEach(q => k.sfx('plopp', v + q, .16)); k.sfx('drip', h, .5); k.sfx('wind', .2, .35);
    umriss(k, .16 + .3 * io((k.t - d) / 1.2) + .34 * an(h - .2, .6), 30 * (1 - io((k.t - v) / 1)), io((k.t - v) / 1.2)); eis(k, { fleck: 1 - .7 * an(h, .5), f: [an(d), an(v), an(v + .16), an(v + .32), an(v + .48)], teller: an(h - .06, .4), handDa: an(h + .1, .5) }); flocken(k, .3, 16);
  }, { weg: .5, cam: [990, 560, 1.12] });
  H.S(14, 'klasse.n6', k => {
    const u = io(k.t / .6); k.sfx('flap', .05, .25); // richtet sich halb auf und schaut zum Fenster (links von der Kamera)
    liegt(k, { rot: mix(-96, -74, u), tuch: mix(.1, .75, u), fig: { emo: [[0, 'surprised'], [.95, 'touched']], kopf: [[0, 0], [.15, 0], [.75, -88, 'io']], look: [k.t > .5 ? -.8 : 0, 0] } }); flocken(k, .6, 36);
  }, { weg: [.4, .8, 'lin'] });
  H.S([14, 'Bin'], 'klasse.n6', k => { // naeher: das Gesicht erkennt die Hand
    liegt(k, { rot: -74 + 3 * io(k.t / .8), tuch: .75, fig: { emo: [[0, 'touched']], kopf: [[0, -88], [.35, -88], [.8, -80, 'io']], look: [-.8, 0] } }); flocken(k, .5, 30);
  }, { weg: .8, cam: [[0, 640, 380, 1.62], [1.1, 645, 380, 1.74, 'lin']] });
  // DUs Zeigefinger tippt von innen in die Mitte des Handtellers: Kuppe = (0, 21) im Bild der Hand
  const finger = (k, u) => { if (u <= 0) return; H.mitLicht(k, 1, () => eisBild(k, (c, t) => { const s = .185, d = 1 - u; c.save(); c.translate(0 + d * 60, 21 + d * 90); c.rotate(-.42); c.scale(s, s); const mm = 3; c.translate(98, 262); c.lineWidth = mm; P.draw(c, 'e5_handruecken', { wer: 'du', wert: 66, zahl: false, lang: 1500, beug: [.7, 0, .85, .9, .9] }, t); c.save(); c.rotate(.42); H.txr(c, '66', 0, 55, 160, '#fff3c0', '#9a4412', .15); c.restore(); c.restore(); })); };
  H.S(15, 'klasse.n7', k => {
    const a = k.w('Punkt'), b = k.w('Mitte.'); k.sfx('plopp', a, .4); k.sfx('hiss', a + .05, .45); umriss(k, .8, -70 * io((k.t - .6) / 1.1)); eis(k, { ...GANZ, punkt: io((k.t - a) / (b - a)) }); finger(k, k.t < b + .06 ? io((k.t - .1) / (a - .1)) : 1 - io((k.t - b - .06) / .24)); if (k.t > a) { const p = k.p3(EIS[0], EIS[1], EIS[2] - .05); H.zisch(k, a + .05, { x: p.x, y: p.y - 10, ppm: 230 }, { ton: false, dauer: .8 }); } flocken(k, .3, 14);
  }, { weg: .5, cam: [[0, 930, 570, 1.25], [1.6, 930, 580, 1.42, 'lin']] });
  H.S([15, 'Mitte'], 'klasse.n7', k => { const x = k.t; umriss(k, .8, -112); eis(k, { ...GANZ, punkt: 1, auge: 1, blick: -.05, lid: 1 - io((x - .14) / .16) }); flocken(k, .3, 10); }, { weg: .5, off: .32, cam: [[0, 930, 600, 2.75], [1.3, 930, 602, 2.95, 'lin']] });
};
