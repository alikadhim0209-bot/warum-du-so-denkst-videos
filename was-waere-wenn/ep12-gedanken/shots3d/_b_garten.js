// Papas Geburtstag im Garten, DU ist 4. Gemeinsamer Aufbau fuer 03 vierjahre und 27 einernicht: gleiche Orte, Leute, Kleidung, gleicher Kuchen, gleicher Moment (Nicht gucken! -> Koepfe -> Muetze).
// Fahrten: sets/fahrten/garten_ep12b_vierjahre.py (b03_*). const B = require('./_b_garten')(X)
// B.nachbarn(k, { auf, ... })  Koepfe hinter dem Zaun; auf = i => Zeit des Auftauchens (-9 = schon da)
// B.du(k, { ... })             DU mit 4, aufDemKopf: 0..1 = beide Haende auf dem Kopf
// B.kuchen(k, a, { breit, aus: [Zeiten, wann jede Kerze ausgeht] })
// B.papa(k, { t0, ... })       Papa an der Tafel; ab t0 greift er zum Schirm und zieht ihn runter (Zeiten in B.ZUG)
const { createCanvas } = require('@napi-rs/canvas');
module.exports = X => {
  const H = require('./_h')(X), { P, shape, line, ell, rr, smooth, rnd, clamp } = X, B = { H }, gl = H.gl, wert = H.wert;
  B.DU = [-.5, -.2]; B.PAPA = [2.1, .85]; const ZY = 4.24, ZAUN = 3.8;
  const fa = B.fa = n => ({ fahrt: 'garten_b03_' + n });

  // erst messen (unsichtbar), dann mit Haenden an Punkten des eigenen Kopfes zeichnen. pk: { L: [x, y, k], R: ... } in Kopfeinheiten (Radius 150)
  const probe = createCanvas(8, 8);
  const anKopf = B.anKopf = (k, malen, pk) => { const kk = Object.create(k); kk.ctx = probe.getContext('2d'); if (k.q3) kk.q3 = Object.create(k.q3, { tiefe: { value: null } }); kk.rec = null; const a = malen(kk, {}), q = a.r / 150, g = {}; for (const S of ['L', 'R']) if (pk[S] && pk[S][2] > .001) g[S] = { px: [a.head[0] + pk[S][0] * q, a.head[1] + pk[S][1] * q], k: pk[S][2] }; return malen(k, g); };

  // Hand trifft einen Weltpunkt genau: Mitte zwischen Handwurzel und Fingerspitzen liegt auf w (messen, nachstellen). k01 = Anteil, S = 'L'|'R'
  B.treffe = (k, malen, S, w, k01 = 1) => { const kk = Object.create(k); kk.ctx = probe.getContext('2d'); kk.q3 = Object.create(k.q3, { tiefe: { value: null } }); kk.rec = null; const z = k.p3(...w), p = [z.x, z.y]; for (let i = 0; i < 6; i++) { const a = malen(kk, { [S]: { px: p } }), h = a['hand' + S], f = a['spitze' + S]; p[0] += (z.x - (h[0] + f[0]) / 2) * .8; p[1] += (z.y - (h[1] + f[1]) / 2) * .8; } return malen(k, { [S]: { px: p, k: k01 } }); };

  // ---------- Nachbarn ----------
  const LEUTE = B.LEUTE = [[-1.2, 'becker', .17], [-2.0, 'm18', .05], [.2, 'm17'], [-3.3, 'm13', .06], [.95, 'm4', .08], [-.5, 'm15', .12], [-2.68, 'm20', .1], [1.62, 'm1'], [-4.9, 'm19'], [2.35, 'm14'], [-5.8, 'm6'], [3.05, 'm9'], [3.75, 'm10'], [4.5, 'm5', .12], [5.3, 'm22'], [6.2, 'm21']];
  const MIEN = ['surprised', 'curious', 'happy', 'surprised', 'smile', 'curious', 'love', 'surprised'];
  B.nachbar = (k, i, o = {}) => { const [x, wer, z = 0] = LEUTE[i], { t0 = -9, ab = 1e6, ruhend, ...r } = o, q = rnd(i + 3), hand = i % 3 !== 1 ? 1 : 0, zeig = i % 5 === 3 && !ruhend, da = [[t0 + .3, 0], [t0 + .7, 1], ...(ab < 1e5 ? [[ab, 1], [ab + .2, 0]] : [])], w = k.wt + q * 7;
    if (k.t < t0 - .02 || k.t > ab + .55) return null;
    return k.actor(wer, { ruhig: true, shadow: false, welt: [[t0, x, ZY, z - .85], [t0 + .42, x, ZY, z, 'back'], ...(ab < 1e5 ? [[ab, x, ZY, z], [ab + .55, x, ZY, z - .95, 'sanft']] : [])], blick: -96 + (x + .5) * 6 + (q - .5) * 16, pitch: -.38, look: [clamp((-.5 - x) * .22, -.7, .7), -.62], tilt: (q - .5) * 9 + 2.5 * Math.sin(w * .8), lean: 2 * Math.sin(w * .6), emo: MIEN[i % MIEN.length], phase: q * 6, talk: i ? 0 : undefined,
      arms: zeig ? { L: [.05, .5, 'grip', 0, 'front'], R: [-.15, -.62, 'point', 0, 'front'] } : { L: [.05, .5, 'grip', 0, 'front'], R: [.05, .5, 'grip', 0, 'front'] }, greif: { ...(hand || z < .1 ? { L: { welt: [x - .25, ZAUN + .02, 1.16], k: da } } : {}), ...(zeig ? {} : { R: { welt: [x + .25, ZAUN + .02, 1.16], k: da } }) }, ...r }); };
  B.nachbarn = (k, o = {}) => { const { auf = () => -9, ohne = [], bis = 16, je = () => ({}) } = o; for (let i = bis - 1; i >= 0; i--) if (!ohne.includes(i)) B.nachbar(k, i, { t0: auf(i), ...je(i) }); };

  // ---------- DU ----------
  B.schrei = (a, b) => [[0, 'zu'], [a, 'i', 1], [a + .2, 'e', .9], [b - .05, 'o', 1.1], [b + .1, 'o', 1.25], [b + .3, 'a', 1.3], [b + .55, 'a', 1.15], [b + .85, 'e', .6], [b + 1, 'pause', 0]];   // Nicht gucken! mit weit offenem Mund
  const ARM = require('../../engine/rig.js').BUILDS.toddler.arm, lang = B.lang = u => u > .001 ? { dims: { arm: ARM.map(v => v * (1 + .95 * u)) } } : {};   // grosser Kopf, kurze Arme: zum Kopf hin werden sie laenger
  B.du = (k, o = {}) => { const { aufDemKopf = 0, sp, ...r } = o, u = wert(k, aufDemKopf); return anKopf(k, (kk, g) => kk.actor('du4', { ruhig: true, welt: B.DU, dreh: 0, arms: 'down', ...r, sp: { ...lang(u), ...(sp || {}) }, greif: { ...g, ...(r.greif || {}) } }), { L: [-136, -92, u], R: [136, -92, u] }); };

  // ---------- Gedanken-Kuchen: jede Kerze einzeln ----------
  const FARB = ['#ff7fa8', '#7fd0ff', '#ffe066'];
  B.kuchen = (k, a, o = {}) => { const { aus = [], ...r } = o; return H.denk(k, a, { breit: 1.72, hoch: .16, hoehe: .6, hell: .4, ...r, mal: (c, b, hh) => { c.translate(0, hh / 2); c.scale(b / 1000, b / 1000); P.draw(c, 'denkkuchen', { kerzen: 0 }, k.t);
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 92, y = -372 - 14 * Math.cos(i - 2), t = k.t, ta = aus[i] === undefined ? 1e9 : aus[i], u = t - ta, f = 1 + .12 * Math.sin(t * 9 + i * 2.1), m = u < 0 ? 1 - .45 * gl(t, ta - .22, ta) * (1 + .4 * Math.sin(t * 40)) : 1 - gl(u, 0, .12);
      shape(c, rr(x - 13, y - 110, 26, 116, 6), FARB[i % 3], { lw: 9, sh: false }); line(c, [[x, y - 110], [x + 2, y - 126]], 6, '#3a2230');
      if (m > .02) { c.save(); c.translate(x + 3 * Math.sin(t * 7 + i), y - 122); c.scale(m, f * m); shape(c, smooth([[0, -62], [20, -22], [0, 2], [-20, -22]]), '#ffb52e', { lw: 7, sh: false }); shape(c, ell(0, -18, 8, 14), '#fff3b8', { lw: 0, sh: false }); c.restore(); }
      if (u > 0 && u < 1.8) { c.save(); c.globalAlpha = .75 * Math.min(1, u * 8) * (1 - u / 1.8); c.strokeStyle = '#eef0f7'; c.lineWidth = 9 + 12 * u; c.lineCap = 'round'; c.beginPath(); for (let j = 0; j <= 14; j++) { const v = j / 14, h = Math.min(150, 190 * u) * v, X1 = x + Math.sin(v * 6 - t * 5 + i) * 13 * v; j ? c.lineTo(X1, y - 128 - h - 45 * u * v) : c.moveTo(X1, y - 128 - h); } c.stroke(); c.restore(); } } } }); };

  // ---------- Papa ----------
  require('../../engine/rig.js').EMO.besorgt = { eyes: 'open', brow: [10, 28], mouth: 'flat' };   // besorgt, aber nie streng
  // wie H.papa, aber die Muetze dreht mit Koerper und Kopf mit (H.papa bekommt die Drehung aus blick nicht mit)
  B.vater = (k, o = {}) => { const { tief, ...r } = o, t = wert(k, tief, .95), kp = wert(k, r.kopf, 0); let d = 0; return k.actor('papa', { ruhig: true, ...r, sp: { hat: undefined, ...(r.sp || {}) }, behind: (c, i) => { d = i.dreh; }, overHead: c => { const w = d + kp, m = 120 * Math.sin(w * Math.PI / 180), b = 150 - Math.abs(m) * .2; if (Math.abs(m) > 40) { c.fillStyle = '#28553a'; const x0 = Math.max(-156, m - b + 8), x1 = Math.min(156, m + b - 8); c.fillRect(x0, -70 + 62 * t, x1 - x0, 30); } H.kappe(c, w, t); } }); };   // Spalt zwischen Kappe und Schirm zu
  // zieht den Schirm runter
  B.ZUG = { an: 0, da: .5, zieh: .75, unten: 1.45, los: 1.6, ab: 2.05 };
  B.papa = (k, o = {}) => { const { t0 = 1e6, zeit = {}, ...r } = o, Z = { ...B.ZUG, ...zeit }, t = k.t - t0, tief = -.36 + 1.38 * gl(t, Z.zieh, Z.unten), hand = gl(t, Z.an, Z.da) * (1 - gl(t, Z.los, Z.ab));
    return anKopf(k, (kk, g) => B.vater(kk, { welt: B.PAPA, blick: -146, kopf: 0, tief, pitch: .1 + .5 * gl(t, Z.zieh, Z.unten), look: [-.15, .15 + .85 * gl(t, Z.zieh, Z.unten + .2)], emo: [[-9, 'besorgt'], [t0 + Z.unten, 'touched']], lean: 2.5 * gl(t, Z.zieh, Z.unten), arms: { L: [.12, .9, 'relax', 0, 'mid'], R: [.75, -.1, 'pinz', 0, 'front'] }, ...(hand < .02 ? { arms: 'down' } : {}), ...r, greif: { ...g, ...(r.greif || {}) } }), { R: [66 + 95 * (1 - hand), -34 + 62 * tief, hand] }); };

  // Leben im Bild: Bluetenstaub und zwei Schmetterlinge
  B.leben = k => k.draw(c => { for (let i = 0; i < 16; i++) { const x = ((rnd(i) * 1920 + k.T * (14 + 12 * rnd(i + 5))) % 1980) - 30, y = 160 + rnd(i + 9) * 640 + 22 * Math.sin(k.T * .8 + i); c.fillStyle = `rgba(255,250,225,${.35 + .3 * rnd(i + 2)})`; c.beginPath(); c.arc(x, y, 2 + 3 * rnd(i + 7), 0, 7); c.fill(); } });
  B.falter = (k, x, y, z, f = '#ffffff', s = 1) => { const t = k.T, p = k.p3(x + .5 * Math.sin(t * .9), y, z + .16 * Math.sin(t * 2.3) + .1 * Math.sin(t * 5.1)); k.draw(c => { const q = p.ppm / 400 * s, w = Math.abs(Math.sin(t * 17)); c.translate(p.x, p.y); c.rotate(.3 * Math.cos(t * .9)); for (const d of [-1, 1]) { c.save(); c.scale(d * (.25 + .75 * w), 1); shape(c, ell(11 * q, -6 * q, 11 * q, 9 * q), f, { lw: 2.4 * q, sh: false }); shape(c, ell(8 * q, 6 * q, 7 * q, 6 * q), f, { lw: 2.4 * q, sh: false }); c.restore(); } line(c, [[0, -9 * q], [0, 9 * q]], 3.4 * q); }); };
  return B;
};
