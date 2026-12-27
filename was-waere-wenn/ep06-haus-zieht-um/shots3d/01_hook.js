// Folge 6, Kapitel 1 - Hook. Dienstag 7:41, Kreisverkehr. Regie: REGIE.md, 01 hook. Helfer: _h.js
// Verkehr: zwei Spuren um (0,6; 10), innen Radius 16,5, aussen 19,5, gegen den Uhrzeiger (vor dem Haus von links nach rechts). Das rote Auto faehrt aussen.
module.exports = (S, T) => {
  const { P, shape, line, rr, ell, col, INK, rnd } = T, H = require('./_h')(S, T), { Z, A, gang } = H;
  const DU = 'du13sr', VORN = -90;

  // ---------- eigene Requisiten ----------
  const reifen = (c, x, w) => { shape(c, ell(x, -146, 146), '#33344e', { lw: 10, shW: 36 }); shape(c, ell(x, -146, 82), '#dfe4ee', { lw: 7, shW: 10 }); for (let i = 0; i < 5; i++) { const a = w + i * 1.2566; c.beginPath(); c.arc(x + Math.cos(a) * 50, -146 + Math.sin(a) * 50, 11.7, 0, 7); c.fillStyle = col(INK); c.fill(); } }; // Raeder wie in e6_auto: bleiben beim Bremsnicken auf der Strasse, nur die Karosserie neigt sich
  P.reg('e6a_hook_auto', (c, o, t) => { c.scale(o.q || 1, 1); for (const [w, h, d] of [[900, 62, .22], [820, 34, .34]]) { c.beginPath(); c.ellipse(0, -4, w, h, 0, 0, 7); c.fillStyle = `rgba(24,20,60,${d})`; c.fill(); } if (o.fest) { for (const [x, y, w, h, d] of [[0, -14, 660, 40, .5], [-520, -2, 150, 17, .75], [520, -2, 150, 17, .75]]) { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.fillStyle = `rgba(20,14,48,${d})`; c.fill(); } } if (!o.nick) return P.draw(c, 'e6_auto', o, t); c.save(); c.beginPath(); c.rect(-1500, -2000, 3000, 1895); c.clip(); c.translate(0, -200); c.rotate(o.nick * Math.PI / 180); c.translate(0, 200); P.draw(c, 'e6_auto', o, t); for (const x of [-520, 520]) { c.beginPath(); c.arc(x, -150, 170, Math.PI, 0); c.lineTo(x + 170, -147); c.lineTo(x - 170, -147); c.fillStyle = col('#33344e'); c.fill(); } c.restore(); for (const x of [-520, 520]) reifen(c, x, o.rad || 0); }); // q = Verkuerzung in der Kurve, negativ = faehrt nach links
  P.reg('e6a_hook_uhr', c => { shape(c, rr(-15, -34, 30, 68, 8), '#33344e', { lw: 6, sh: false }); shape(c, ell(0, 0, 27), '#fffdf4', { lw: 7, sh: false }); line(c, [[0, 0], [-10, 9]], 7); line(c, [[0, 0], [-19, 8]], 5, '#e2453a'); });

  P.reg('e6a_hook_schatten', (c, o) => { const w = o.w || 60; for (const [q, a] of [[1, .25], [.8, .4]]) { c.beginPath(); c.ellipse(0, 0, w * q, (o.h || 14) * q, 0, 0, 7); c.fillStyle = `rgba(24,16,50,${a})`; c.fill(); } }); // Kontaktschatten direkt an der Sohle
  const sohle = (k, welt, w, o = {}) => k.prop('e6a_hook_schatten', { welt, w, tiefe: .04, schatten: 0, weit: 2, ...o });
  // Moewe segelt durch: x0 -> x1 in Bildpunkten
  const moewe = (k, x0, x1, y, s) => k.draw(c => { const u = k.t / k.d, f = Math.sin(k.t * 13) * 16; c.translate(x0 + (x1 - x0) * u, y - 40 * u); c.scale(s, s); for (const d of [-1, 1]) for (const [w, q] of [[17, INK], [8, '#ffffff']]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(d * 30, -34 - f, d * 74, -8 + f * .8); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = col(q); c.stroke(); } shape(c, ell(0, 4, 21, 12), '#ffffff', { lw: 6, sh: false }); shape(c, ell(19, -3, 9), '#ffffff', { lw: 5, sh: false }); line(c, [[27, -2], [38, 1]], 7, '#ff9a2e'); });
  // Sandschleier zieht flach ueber den Boden
  const sand = k => k.draw(c => { c.lineCap = 'round'; for (let i = 0; i < 46; i++) { const l = 60 + rnd(i) * 190, y = 905 + rnd(i + 60) * 165, v = 900 + rnd(i + 9) * 700, x = (rnd(i + 30) * 2400 + k.t * v) % 2400 - 240; c.strokeStyle = `rgba(255,240,205,${.35 + rnd(i + 4) * .4})`; c.lineWidth = 3 + rnd(i + 8) * 5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 14, x + l, y - 2); c.stroke(); } });
  // Rasensprenger: Wasserbogen schwenkt hin und her
  const sprenger = (k, x, y, r, ph) => k.draw(c => { shape(c, rr(x - 12, y - 26, 24, 28, 6), '#33344e', { lw: 6, sh: false }); const a = Math.sin(k.t * 3.4 + ph); for (let i = 0; i < 90; i++) { const u = (rnd(i) + k.t * 1.5) % 1, d = a + (rnd(i + 7) - .5) * .5, X = x + d * r * u, Y = y - 24 - r * (1.25 - .35 * Math.abs(d)) * 4 * u * (1 - u) * .62 + 14 * u; c.beginPath(); c.arc(X, Y, 2.5 + 4 * u * rnd(i + 3) + 1.5, 0, 7); c.fillStyle = `rgba(240,252,255,${.95 - .4 * u})`; c.fill(); } });

  // ---------- Verkehr ----------
  const RI = 16.5, RA = 19.5, CX = .6, CY = 10, NI = 24, NA = 28, G = .82, V = 5.2;
  const FAHR = ['fahrer1', 'fahrer2', 'fahrer3', 'fahrer4', 'fahrer5', 'fahrer6'], F = H.AUTOF.filter(f => f !== '#e2453a');
  const ort = (s, R) => [CX + R * Math.sin(s / R), CY - R * Math.cos(s / R)];
  const NICK = t => [[0, 0], [t, 0], [t + .2, 1.8, 'out'], [t + .48, 1.8], [t + .68, -.5, 'io'], [t + .9, 0, 'io']]; // Bremsnicken: taucht ein, solange gebremst wird, federt beim Stehen zurueck
  const weg = (t, v, stop) => { if (stop === undefined || t < stop) return v * t; const d = .5, u = Math.min(d, t - stop); return v * stop + v * (u - u * u / (2 * d)); };
  const auto = (k, s, R, o = {}) => {
    const f = s / R; if (f < -1.9 || f > 2.1) return; const p = ort(s, R), z = k.p3(p[0], p[1], .8); if (z.z < 1.3 || z.x < -3 * z.ppm || z.x > 1920 + 3 * z.ppm) return;
    // Verkuerzung: Fahrtrichtung gegen Blickrichtung
    const a = k.p3(p[0] - .1 * Math.cos(f), p[1] - .1 * Math.sin(f), 0), b = k.p3(p[0] + .1 * Math.cos(f), p[1] + .1 * Math.sin(f), 0), r = (b.x - a.x) / (.2 * z.ppm), q = Math.sign(r || 1) * Math.max(.45, Math.min(1, Math.abs(r)));
    return k.prop('e6a_hook_auto', { welt: p, q, s: G, weit: 2.5, gross: 3, breit: 1.9 * G * Math.abs(q), dick: .4, kontakt: .4, ...o });
  };
  // rot: Bogenmeter des roten Autos bei t = 0 (0 = genau vor der Haustuer), v: m/s, stop: Bremszeitpunkt, innen/aussen: Versatz oder null (leer), ohne: (Spur, s) => true laesst weg
  const verkehr = (k, o = {}) => {
    const { rot = 60, v = V, stop, innen = 1.7, aussen = 1, ohne = () => false, roto = {}, je = () => ({}), nick, fest } = o, d = weg(k.t, v, stop), roll = { rad: d * 2.2, ...(fest ? { fest } : {}), ...(stop !== undefined && k.t > stop ? { bremst: 1 } : {}) }; // fest: dunkler Kontaktschatten unter den Raedern
    const spur = (n, R, s0, wer) => { const U = 2 * Math.PI * R, sp = U / n; for (let i = 0; i < n; i++) { if (wer && !i) continue; let s = s0 + i * sp + (rnd(i + (wer ? 40 : 0)) - .5) * .5; s = ((s + U / 2) % U + U) % U - U / 2; if (ohne(R, s)) continue; s += d; if (s > U / 2) s -= U;
      const t0 = nick !== undefined ? nick + (i % 3) * .05 + (wer ? .04 : 0) : 0;
      auto(k, s, R, { f: F[(i * 3 + (wer ? 1 : 0)) % F.length], fahrer: FAHR[(i * 5 + (wer ? 2 : 0)) % 6], ...roll, ...(nick !== undefined ? { nick: NICK(t0) } : {}), ...je(R, s, i) }); } };
    if (innen !== null) spur(NI, RI, innen, 0); if (aussen !== null) spur(NA, RA, rot, 1);
    return rot === null ? null : auto(k, rot + d, RA, { f: '#e2453a', fahrer: 'schirip', ...roll, ...roto });
  };

  // ---------- Figuren an festen Plaetzen ----------
  const du = (k, o = {}) => A(k, DU, 'tuer', VORN, { noblink: true, ...o });
  // Mama mit Schuessel im Arm (L) und Besen (R); ruehrt mit f Hz
  const mama = (k, o = {}) => { const { ruehr = 1.3, arm, besen = 1, zeig, ...q } = o, w = k.t * ruehr * 6.283, R = arm || { x: -.1 + .035 * Math.cos(w), y: .2 + .02 * Math.sin(w) };
    return A(k, 'mama', 'kueche', VORN, { emo: 'deadpan', arms: Array.isArray(arm) ? arm : { L: [-.14, .52, 'grip', 0, 'front', undefined, .8], R: [R.x, R.y, 'grip', 0, 'front', undefined, .8] }, hold: { L: { p: 'e6_schuessel', y: 46, x: 6, s: .95, under: false }, ...(besen ? { R: { p: 'e6_besen', y: o.zeig ? -14 : 10, rot: o.zeig ? 205 : 0, s: .95, under: false } } : {}) }, ...q }); };
  const matti = (k, o = {}) => A(k, 'matti', 'mattifenster', VORN, { emo: 'neutral', ...o });

  // ==================== 1-2: Dasselbe Haus, dieselbe Kamera, anderer Boden ====================
  // Bild 1: DU gross in der Haustuer, bibbert, schaut vom Eis auf in die Kamera; bei "waere" die Totale
  const kalt = { L: [-.3, .3, 'fist', 0, 'front', undefined, .8], R: [-.3, .42, 'fist', 0, 'front', undefined, .8] };
  Z(1, 'eis_t_tuer', k => { k.sfx('wind', 0, .3); const z = Math.sin(k.t * 46);
    const d = du(k, { emo: 'scared', arms: kalt, lean: 1.2 * z, tilt: 1.6 * z, pitch: [[0, .12], [.3, 0, 'out']], look: [[0, 0, .5], [.12, 0, .5], [.26, 0, 0, 'out']] });
    k.draw(c => { const u = (k.t + .12) / .7; if (u > 1) return; for (const [x, y, q] of [[-.5, .1, .7], [0, -.15, 1], [.55, .1, .6]]) { const r = d.r * (.14 + .2 * u); c.beginPath(); c.arc(d.head[0] + d.r * (1.0 + .8 * u) + x * r, d.head[1] + d.r * (.55 - .2 * u) + y * r, r * q, 0, 7); c.fillStyle = `rgba(255,255,255,${.85 * (1 - u * u)})`; c.fill(); } }); // Atem
    H.schnee(k, 60); }, { mood: 'neugierig', cam: [960, 520, 1.18] });
  Z([1, 'wäre'], 'eis_t_tot', k => { k.prop('e6_robbe', { welt: [6.7, -2.2], flip: true, zu: k.t > .7 && k.t < .82 ? 1 : 0, look: [Math.sin(k.t * .9), 0] }); /* wie Kapitel 12 */ du(k); H.schnee(k, 110); });
  Z([1, 'dein'], 'strand_t_tot', k => { k.sfx('whoosh', 0, .3); du(k); sand(k); moewe(k, 1330, 1760, 330, 1.1); });
  Z([1, 'Nacht'], 'stadion_m_tot', k => { k.sfx('whoosh', 0, .3); sprenger(k, 330, 960, 260, 0); sprenger(k, 1610, 930, 230, 1.6); du(k, { kopf: [[0, 0], [.12, 0], [.5, 68]], look: [[0, 0, 0], [.1, .8, 0]] }); });
  Z(2, 'kreisel_t_tot', k => { k.sfx('engine', 0, .5); du(k, { kopf: 0 }); verkehr(k, { rot: 45, innen: 2.6, aussen: 1 }); });
  Z([2, 'Kreisverkehr'], 'kreisel_t_halb', k => { du(k, { kopf: [[0, -30], [.32, 45], [.48, -30], [.85, 45]], look: [[0, -.6, 0], [.32, .7, 0], [.48, -.6, 0], [.85, .7, 0]] }); verkehr(k, { rot: 52, ohne: (R, s) => R === RI && s < -1 && s > -20 }); });

  // ==================== 3: 31 Kilometer ====================
  Z(3, 'kreisel_t_tuer', k => { H.uhr(k, '7:41', .1);
    gang(k, 'mama', [-.6, 1.4, .3], [.2, 1.4, .3], 0, 2.1, { arms: H.BEIDE(.45), hold: { R: { p: 'e6_schuessel', x: 26, y: 40, s: .9, besen: 1, under: false } } });
    A(k, DU, [.62, -.5, .3], -112, { noblink: true, kopf: -14, tilt: -5, look: [-.5, 1.3], pitch: .9, arms: { R: [.18, .93, 'relax'], L: [-.02, .12, 'fist', 0, 'front', undefined, .7] }, hold: { L: { p: 'e6a_hook_uhr', x: -20, y: 2, s: 1.75, under: false } } }); });
  Z([3, 'einunddreißig'], 'kreisel_t_halb', k => { H.km(k, 31, .05, { d: 1.76 }); du(k, { emo: 'neutral', kopf: [[0, 5], [.5, 22], [.75, 5], [1.25, 22]], look: [[0, -.1, -.8], [.5, .6, -.8], [.75, -.1, -.8], [1.25, .6, -.8]] }); verkehr(k, { rot: 60, innen: 3, ohne: (R, s) => R === RI && s < 4 && s > -20 }); });
  Z([3, 'Vor'], 'kreisel_t_raus', k => { k.sfx('engine', 0, .6); verkehr(k, { rot: -45 });
    const p = H.vor(k, 1.95, .8), v = H.vor(k, 2.75, .74), z = H.vor(k, 1.75, .84), kf = [[0, p], [.9, p], [1.45, v, 'io'], [1.7, v], [1.98, z, 'out'], [2.5, p, 'io']];
    A(k, DU, kf, -76, { weich: 2, lean: [[0, 0], [.9, 0], [1.4, 17], [1.7, 17], [1.95, -11, 'out'], [2.5, 0]], kopf: [[0, 40], [.7, -30], [1.5, 35], [2.2, 35], [3, -30]] }); });
  Z([3, 'keins'], 'kreisel_t_quer', k => { k.sfx('honk', .25, .4); du(k, { emo: 'smile', arms: 'wave' });
    verkehr(k, { rot: null, aussen: null, innen: 1.45, ohne: (R, s) => s > -6.2 && s < 1.4, v: 3 }); const a = (s, f, w, o) => auto(k, s + 3.4 * k.t, RA, { f, fahrer: w, rad: k.t * 8, ...o }); // Luecke nur so gross, dass man DU ueber die Motorhauben sieht
    a(-10.6, '#ffc93a', 'fahrer1'); a(-6.3, '#5cc08a', 'fahrer5'); a(3.6, '#a56bd6', 'fahrer3'); a(7.9, '#f4ecd8', 'fahrer6');
    a(-.6, '#4db4ff', 'fahrer2', { fw: 45, fpose: { emo: 'smile', arms: { R: [.1, .28, 'grip', 0, 'front', undefined, .72], L: [.5, -.5 + .08 * Math.sin(k.t * 14), 'open', 0, 'front', undefined, .4] } } }); }, { weg: .5 });

  // ==================== 4-10: Das Ei ====================
  Z(4, 'kreisel_t_kfen', k => { k.sfx('creak', 0, .4); mama(k, { noblink: true, kopf: [[0, -35], [.8, 30], [1.0, -30], [1.88, 25]] }); });
  Z(5, 'kreisel_t_kfen', k => { mama(k, { zeig: 1, noblink: true, emo: 'neutral', kopf: [[0, -20], [1.6, 0]], arm: [[0, { L: [-.14, .52, 'grip', 0, 'front', undefined, .8], R: [.5, -.05, 'grip', 0, 'front', undefined, .5] }]] }); }, { weg: .5, cam: [1000, 520, 1.15] });
  Z([5, 'vielleicht'], 'kreisel_t_halb', k => { k.sfx('engine', 0, .5); du(k, { kopf: 20 }); mama(k, { emo: 'neutral', kopf: [[0, -25], [1.1, 5]] }); verkehr(k, { rot: 60, innen: null });
    auto(k, -7.6 + 3.2 * k.t, RI, { f: '#e2453a', fahrer: 'schirip', rad: k.t * 8, fw: [[0, 85], [.35, 85], [.9, 128]] }); });
  Z(6, 'kreisel_t_quer', k => { mama(k, { arm: [[0, { L: [-.14, .52, 'grip', 0, 'front', undefined, .8], R: [-.1, .2, 'grip', 0, 'front', undefined, .8] }], [.7, { L: [-.14, .52, 'grip', 0, 'front', undefined, .8], R: [.75, -.1, 'grip', 0, 'front', undefined, .5] }]], kopf: [[0, 0], [1.6, 45]] });
    du(k, { kopf: [[0, 0], [1.4, 45]] }); verkehr(k, { fest: 1, rot: -.6, v: 3.6, innen: null, ohne: (R, s) => s < 0 && s > -12, roto: { fw: 100 } }); });
  Z([6, 'Nach'], 'kreisel_t_tot', k => { k.sfx('engine', 0, .4); du(k); mama(k); verkehr(k, { rot: -7.5, innen: null, v: 4.6 }); });
  Z(7, 'kreisel_t_quer', k => { du(k); mama(k); verkehr(k, { fest: 1, rot: -1.2, v: 1.1, innen: null, roto: { fw: 48, fpose: { emo: 'deadpan', noblink: true, talk: H.stimme(k, 'SCHIRI') } } }); }, { weg: .5, cam: [960, 560, 1.15] });
  Z(8, 'kreisel_t_kfen', k => { mama(k, { noblink: true, kopf: [[0, 5], [1.08, 58]], look: [[0, 0, 0], [1, .8, 0]] }); });
  Z(9, 'kreisel_t_halb', k => { k.sfx('engine', 0, .5); du(k, { kopf: 20 }); mama(k, { emo: 'neutral', kopf: -20 }); verkehr(k, { rot: 60, innen: null }); auto(k, -7.8 + 3.4 * k.t, RI, { f: '#e2453a', fahrer: 'schirip', rad: k.t * 8, fw: 125 }); });
  Z(10, 'kreisel_t_quer', k => { k.sfx('brake', .55, .7); du(k, { kopf: 15 }); mama(k); verkehr(k, { rot: -4.4, v: 4.2, stop: .75, innen: null, fest: 1, roto: { fw: 70, nick: NICK(.77), fpose: { emo: 'deadpan', noblink: true } } }); }, { weg: .5 });
  Z([10, 'Sechzig'], 'kreisel_t_tot', k => { k.sfx('brake', 0, .5); k.sfx('skid', .15, .3); du(k); mama(k, { ruehr: 0, arm: { x: -.12, y: [[0, .2]] && .16 + .06 * Math.sin(Math.min(1, k.t / 1.4) * 9) } }); verkehr(k, { rot: 1.2, v: 3, stop: 0, nick: 0, fest: 1, roto: { nick: NICK(0) } }); });
  Z([10, 'Das'], 'kreisel_t_kfen', k => { k.sfx('swish', 0, .5); const m = mama(k, { ruehr: 0, arm: { x: .3, y: .5 }, kopf: 40, look: [.8, 0], noblink: true }), t1 = .8, u = k.t / t1; k.sfx('plopp', t1, .5);
    const X = 951, Y = 812, q = 1.25, x = -60 + (X + 60) * u, y = 760 + (Y + 45 - 760) * u - 4 * 420 * u * (1 - u); // X, Y = Mitte der Schuesseloeffnung im Bild (Kamera steht)
    if (u < 1) k.draw(c => { if (u > .6) { c.beginPath(); c.rect(-200, -400, 3000, Y + 400); c.ellipse(X, Y, 78, 15, 0, 0, 7); c.clip(); } const s = q * (2.1 - .85 * u); c.translate(x, y); c.scale(s, s); P.draw(c, 'e6_ei', { spin: 500 * u }, 0); }); // ab dem Rand hinter der Vorderwand
    const p = (k.t - t1) / .38; if (p > 0 && p < 1) k.draw(c => { for (const [w, h, g] of [[-34, 95, 1.1], [-9, 150, .7], [16, 70, .85], [41, 120, .6]]) { const q = g * (1 - .3 * p); shape(c, ell(X + w * (1 + 1.6 * p), Y - 1.7 * h * p * (1 - p), 10 * q, 12 * q), '#ffe9a8', { lw: 4, sh: false }); } }); }, { weg: .15 });
  Z([10, 'und'], 'kreisel_t_quer', k => { mama(k, { ruehr: 0 }); verkehr(k, { fest: 1, rot: 5.2, v: 0, stop: 0, innen: 2.9, ohne: (R, s) => s > -3 && s < 1.2 });
    A(k, DU, [[0, [-.35, -7.7]], [1.8, [-.62, -10.2], 'lin']], -97, { legs: 'walk', emo: 'smile', arms: [[0, 'walk'], [.45, { L: [.18, .93, 'relax'], R: [.5, -.62, 'open', 0, 'front', undefined, .3] }]] }); });
  Z([10, 'In'], 'kreisel_t_boden', k => { k.sfx('thud', .1, .5); k.sfx('thud', .6, .5); sohle(k, [[0, -.62, -9.15], [.75, -.1, -9.5, 'lin']], 125, { h: 26 }); A(k, DU, [[0, [-.62, -9.15]], [.75, [-.1, -9.5], 'lin']], -36, { legs: [[0, 'walk'], [.75, 'stand']], arms: 'down', breit: .42 }); }, { cam: [1000, 630, 1.2] });

  // ==================== 11: Die Tuer ist mitgekommen ====================
  const schuhe = k => { sohle(k, [.13, -.58, .035], 86, { h: 13 }); k.prop('e6_turnschuhe', { welt: [.1, -.58, .03], s: 1.15, schatten: 0 }); };
  // Blatt weht ueber das leere Viereck
  const blatt = (k, x0, x1, y, s) => k.draw(c => { const u = k.t / k.d; c.translate(x0 + (x1 - x0) * u, y - Math.abs(Math.sin(u * 7)) * 70 * s); c.rotate(u * 9); c.scale(s, s); shape(c, q => { q.moveTo(-34, 0); q.quadraticCurveTo(0, -30, 34, 0); q.quadraticCurveTo(0, 30, -34, 0); q.closePath(); }, '#e2a03c', { lw: 6, sh: false }); line(c, [[-48, 0], [26, 0]], 5); });
  Z(11, 'linde_l_matte', k => { schuhe(k); blatt(k, 1500, 1050, 420, 1.9); }, { mood: 'schleich', cam: [[0, 960, 540, 1], [2, 960, 560, 1.08, 'lin']] });
  Z([11, 'vor'], 'linde_l_tot', k => { schuhe(k); blatt(k, 1250, 900, 880, .7); });
  Z([11, 'Die'], 'kreisel_t_tuer', k => { du(k, { emo: 'deadpan', look: [[0, 0, 0], [.35, 0, 1], [1.0, 0, 1], [1.25, 0, 0]], pitch: [[0, 0], [.35, .5], [1.0, .5], [1.25, 0]] }); });

  // ==================== 12-13: Knapp ====================
  const nase = (k, o = {}) => A(k, 'matti', [2.88, .3, 2.85], -70, { dy: -.32 * k.p3(2.88, .3, 3.4).ppm, ...o }), AUF = { L: [-.4, .1, 'relax', 0, 'front', undefined, .6], R: [-.4, .16, 'relax', 0, 'front', undefined, .6] };
  Z(12, 'kreisel_t_e6anase', k => { nase(k, { arms: AUF, tilt: 3, noblink: true, kopf: [[0, 0], [1.3, 0], [1.8, 40]], look: [[0, 0, 0], [1.3, 0, 0], [1.55, .7, 0]] }); }, { weg: .5 });
  // Eine Handbreit Gras vor der Wand: Der gebaute Erdwulst stoesst an die Mauer, deshalb liegt Gras aus demselben Bild darueber. Gleiche Loesung und Zahlen wie Kap. 17 (Bildpunkte dort: Ausschnitt [1120, 560, 1.2])
  const handbreit = k => { const Y = 512, Y2 = 602; if (!k.q3 || !k.q3.bild) return; k.draw(c => { c.translate(1120, 560); c.scale(1 / 1.2, 1 / 1.2); c.translate(-960, -540);
    for (const [x, b, q] of [[1096, 330, 600], [172, 268, 560]]) { c.drawImage(k.q3.bild, (q - 960) / 1.2 + 1120, (Y + 2 - 540) / 1.2 + 560, b / 1.2, (Y2 - Y) / 1.2, x, Y + 1, b, Y2 - Y); c.lineCap = 'round'; for (const [w, f, d] of [[22, '#7d4a30', 0], [9, '#a86a45', -5]]) { c.beginPath(); c.moveTo(x + 22, Y2 + d); c.quadraticCurveTo(x + b / 2, Y2 + 9 + d, x + b - 8, Y2 + d); c.lineWidth = w; c.strokeStyle = f; c.stroke(); } } }); };
  Z([12, 'Unten'], 'kreisel_t_spur', k => { k.cam([[0, 960, 540, 1], [k.d, 960, 600, 1.18, 'lin']]); handbreit(k); });
  Z([12, '=ein'], 'kreisel_t_halb', k => { matti(k, { arms: AUF, kopf: 30 }); verkehr(k, { rot: 60, innen: 3, ohne: (R, s) => R === RI && s < 4 && s > -20 }); }, { cam: [1120, 460, 1.2] }); // das Denkmal gross
  Z([12, 'Zwischen'], 'kreisel_t_e6anase', k => { k.sfx('squeak', .9, .3); k.cam([[0, 975, 540, 1.02], [k.d, 1030, 520, 1.12, 'lin']]); nase(k, { arms: AUF, noblink: true, kopf: [[0, 0], [.25, 0], [.85, 55], [2.1, 55], [2.6, 20]], look: [[0, .1, .1], [.2, .8, 0], [2.0, .8, 0], [2.35, .5, 1]] }); }, { weg: .5 });
  // Finger vor dem Auge, nicht an der Schlaefe
  const AUGE = { ...H.KNAPP.arms, L: [.12, -1.02, 'fist', 0, 'front', undefined, .45] }, KN = { ...H.KNAPP, arms: AUGE, look: [.25, 1], pitch: .35, blick: -80 };
  Z([12, 'Matti', 2], 'kreisel_t_mfen', k => { matti(k, { ...KN, arms: [[0, AUF], [.35, AUGE]] }); });
  Z(13, 'kreisel_t_mfen', k => { matti(k, KN); }, { cam: [800, 520, 1.2] });
};
