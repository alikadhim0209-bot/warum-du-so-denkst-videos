// Kapitel 21, irmi – DU begreift: Irmi hoert gar nichts, sie liest von den Lippen. Also Licht aufs Gesicht.
// See: Ansicht m3 (DU im Schwan 7, 80 m vor dem Steg) und leer (Irmi am Steg). Irmi schaut zum Reiher = im Bild von vorn nach rechts, zu uns = nach links zurueck.
// Knopf auf Null: DU hat nie Ringe. DU schaut zum Steg, die Sonne steht dabei in DUs Ruecken (dunkles Gesicht bis Zeile 16).
module.exports = (S, H) => {
  const E = require('./_teil_e')(S, H), { P, shape, line, rr, ell, poly, Look } = H, E2 = require('./_ep2.js')(H), { fig, nachtlicht } = E2;
  const DU = 'du13', IRMI = 'irmi', NASS = 'irminass', QUAST = 'quastnacht'; // am See kommt Irmi aus E.irmi (irmimantel)
  const ZUM_REIHER = 130;

  // ---------- RUECKBLICKE: echte Orte der frueheren Kapitel ----------
  const RT = '#fbeeda'; // leichter warmer Ton fuer die Erinnerungen bei Tag
  const TA = { L: [.55, .4, 'relax', 0, 'front', 0, .4], R: [.45, .45, 'relax', 0, 'front', 0, .4] }; // Arme auf dem Tisch (Kap. 05)
  const amTisch = (k, o = {}) => fig(k, DU, 1.12, .62, 4, { h: .5, arms: TA, noblink: true, ...o });
  const tante = (k, o = {}) => fig(k, IRMI, 2.84, .62, 176, { h: .5, arms: TA, noblink: true, ...o });
  const lampe = (k, o = {}) => k.prop('e2_lampe', { welt: [2.32, .95, .75], s: .62, an: 1, kopf: -78, weit: 520, schatten: 0, ...o });
  const essen = k => { k.prop('e2_teller', { welt: [1.62, .55, .77], s: .5, schatten: 0, dampf: 1 }); k.prop('e2_teller', { welt: [2.34, .5, .77], s: .5, schatten: 0 }); };
  const hell = (k, a, u = 1) => k.draw(c => { const g = c.createRadialGradient(a.head[0] + a.r * .5, a.head[1], a.r * .1, a.head[0], a.head[1], a.r * 1.5); g.addColorStop(0, `rgba(255,244,190,${.42 * u})`); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.beginPath(); c.arc(a.head[0], a.head[1], a.r * 1.5, 0, 7); c.fill(); });
  const bruellt = (k, a, o = {}) => E2.laut(k, a, 100, { sp: 'IRMI', takt: .34, r: 1.45, ...o }); // Irmi: gelb, mittlere Dicke

  // Lesender Blick: Augen offen, Mund gerade (kein Laecheln wie bei 'curious')
  require('../../engine/rig').EMO.e21_liest = { eyes: 'open', brow: [4, 2], mouth: 'flat' };
  // Dieselbe Kanne, deutlich als blankes Metall: dunkle Kanten, harte helle Streifen, Himmel in der Mitte
  P.reg('e21_silber', (c, o, t) => { P.draw(c, 'e_kanne', {}, t); const f = (x, y, w, h) => { const g = c.createLinearGradient(x, 0, x + w, 0); for (const [u, q] of [[0, '#5d6b80'], [.16, '#8e9db1'], [.2, '#ffffff'], [.38, '#ffffff'], [.42, '#7fa3c4'], [.62, '#a9c4da'], [.68, '#e9f1f8'], [.8, '#8795a9'], [1, '#4f5c72']]) g.addColorStop(u, q); c.fillStyle = g; c.globalAlpha = .85; c.beginPath(); rr(x, y, w, h, 6)(c); c.fill(); c.globalAlpha = 1; }; f(-23, -100, 46, 74); f(-21, -142, 42, 22); if (o.glanz) { c.globalAlpha = 1; P.draw(c, 'e21_stern', { g: o.glanz }, t); } });
  P.reg('e21_stern', (c, o, t) => { c.translate(-10, -80); c.rotate((t || 0) * .25); c.fillStyle = '#fffdf0'; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(-8 * o.g, 0); c.lineTo(0, -200 * o.g * (i % 2 ? .62 : 1)); c.lineTo(8 * o.g, 0); c.fill(); } });

  // ---------- Helfer ----------
  // Figur bildfuellend auf Bildpunkte gesetzt: Kopfmitte (cx, cy), Kopfradius rad in px (ohne Welt, nur fuer Rueckblick-Nahaufnahmen)
  const gross = (k, name, cx, cy, rad, o = {}) => { const alt = Look.amb; Look.amb = [.99, .94, .86]; const q = { ruhig: true, noblink: true, legs: 'sit', arms: 'lap', emo: 'neutral', shadow: false, ...o }, a = k.actor(name, { ...q, at: [-9000, 0, 400] }), f = rad / a.r, px = 9 * a.s * f; Look.strich = (4.5 + (px - 4.5) * .2) / px; const r = k.actor(name, { ...q, at: [cx - (a.head[0] + 9000) * f, cy - a.head[1] * f, 400 * f] }); Look.amb = alt; Look.strich = 1; return r; };
  const mix = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u)), DUNKEL = [.5, .5, .74];
  const heckXY = E.boot('m3')(-.76, .34, .45), saum = k => E.saum(k, heckXY[0], heckXY[1], .23);
  const TIEF = k => k.T < 49.4 ? .32 : k.T < 69.7 ? .12 : 0; // Wasser erst am Bauch, dann an der Brust, am Ende an den Schultern
  const mitAmb = (a, f) => { const alt = Look.amb; Look.amb = a; const r = f(); Look.amb = alt; return r; };
  // DU im Schwan. dunkel 0..1 = Gegenlicht (Gesicht im Schatten, heller Rand von hinten)
  const du = (k, o = {}, dunkel = 0) => { const r = mitAmb(dunkel ? DUNKEL.map(v => mix(1, v, dunkel)) : null, () => E.duBoot(k, 'm3', { hoeher: TIEF(k), ...(dunkel > .3 ? { licht: [.02, o.rand || 0, '#fff2c4', .95 * dunkel] } : {}), ...o })); saum(k); return r; };
  // Echtes Gegenlicht (24, 25, 28 bis 30): Figur auf eigener Ebene, stark abgedunkelt (auch Augen und Mund), heller Rand rundum
  const EB = []; const eb = (i, W, H0) => { if (!EB[i] || EB[i].width !== W || EB[i].height !== H0) EB[i] = require('@napi-rs/canvas').createCanvas(W, H0); const c = EB[i].getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.filter = 'none'; c.clearRect(0, 0, W, H0); return c; };
  const schatten = (k, o = {}, u = 1) => {
    const z = k.ctx, W = z.canvas.width, H0 = z.canvas.height, T = z.getTransform(), A = eb(0, W, H0), B = eb(1, W, H0), C = eb(2, W, H0); let r;
    A.setTransform(T); k.ctx = A; try { r = mitAmb([.72, .7, .9], () => E.duBoot(k, 'm3', { hoeher: TIEF(k), ...o })); } finally { k.ctx = z; }
    A.setTransform(1, 0, 0, 1, 0, 0); A.globalCompositeOperation = 'source-atop'; A.fillStyle = `rgba(30,24,82,${.62 * u})`; A.fillRect(0, 0, W, H0);
    if (o.hold) { const D = eb(3, W, H0), q = o.hold.L.rot || 0, w = r.r; D.setTransform(T); k.ctx = D; try { E.duBoot(k, 'm3', { hoeher: TIEF(k), ...o }); } finally { k.ctx = z; } A.globalCompositeOperation = 'source-over'; A.save(); A.setTransform(T); A.translate(r.handL[0], r.handL[1]); A.rotate(q * Math.PI / 180); A.beginPath(); rr(-w * .21, -w * .62, w * (.42 + Math.max(0, Math.min(1, q / 14)) * .2), w * 1.1, w * .08)(A); A.clip(); A.setTransform(1, 0, 0, 1, 0, 0); A.drawImage(D.canvas, 0, 0); A.restore(); } // Silber leuchtet
    const px = Math.max(2, r.r * .06 * T.a); B.filter = `blur(${px}px)`; B.drawImage(A.canvas, 0, 0); B.filter = 'none';
    C.drawImage(A.canvas, 0, 0); C.globalCompositeOperation = 'source-in'; C.fillStyle = '#fff0b8'; C.fillRect(0, 0, W, H0); C.globalCompositeOperation = 'destination-out'; C.drawImage(B.canvas, 0, 0); C.drawImage(B.canvas, 0, 0);
    B.globalCompositeOperation = 'source-in'; B.fillStyle = '#fff3c0'; B.fillRect(0, 0, W, H0);
    z.save(); z.setTransform(1, 0, 0, 1, 0, 0); z.globalAlpha = u; z.drawImage(B.canvas, 0, 0); z.globalAlpha = 1; z.drawImage(A.canvas, 0, 0); z.globalAlpha = u; z.drawImage(C.canvas, 0, 0); z.drawImage(C.canvas, 0, 0); z.restore(); saum(k); return r;
  };
  // Glanz auf der Kanne in der Hand: erst NACH dem Saum zeichnen, sonst schneidet das Wasser ihn waagerecht ab
  const glanz = (k, r, g) => k.draw((c, t) => { const R = r.r * 1.1 * g; if (R < 2) return; c.translate(r.handL[0], r.handL[1] - r.r * .12); c.globalCompositeOperation = 'screen'; const q = c.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, 'rgba(255,255,240,1)'); q.addColorStop(.2, 'rgba(255,248,200,.8)'); q.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.rotate(t * .25); c.fillStyle = '#fffdf0'; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(-R * .05, 0); c.lineTo(0, -R * (i % 2 ? .8 : 1.25)); c.lineTo(R * .05, 0); c.fill(); } });
  // DU im Gegenlicht, dazu ein heller Fleck von der Kanne: u = 0 noch auf dem Wasser unter dem Kinn, 1 = auf dem Gesicht. gr = Groesse in Kopfradien
  const licht = (k, o, u, gr = 1.02) => {
    const r = du(k, o, 1), [hx, hy] = r.head, z = (k.t * 1.3), x = hx + Math.sin(z * 2.1) * r.r * .035 + mix(-.9, 0, u) * r.r, y = hy + r.r * (mix(2.9, .1, u) + Math.sin(z * 1.7) * .025);
    if (u > .01) for (let i = 0; i < 5; i++) { const c = k.ctx, q = r.r * gr * (1.13 - i * .055); c.save(); c.beginPath(); c.ellipse(x, y, q * 1.05, q, 0, 0, 7); c.clip(); mitAmb([1.06, 1.03, .96], () => E.duBoot(k, 'm3', { ...o, alpha: .5, schatten: 0 })); c.restore(); }
    saum(k); E.fleck(k, x, y, r.r * gr * 1.25, .2 * Math.min(1, u * 4)); return r;
  };
  const KANNE_HOCH = { L: [.62, -.2, 'grip', 0, 'front', undefined, .35], R: [.2, .8, 'relax', 0, 'front'] };
  const kanne = (glanz, rot = 0, q = {}) => ({ L: { p: 'e_kanne', y: 58, x: 0, rot, glanz, s: 1.1, ...q } });
  // Irmi mit Fernglas; o.blitz
  const irmi = (k, o = {}) => { const { blitz, ohne, ...q } = o; return E.irmi(k, ohne ? { arms: 'lap', ...q } : { arms: 'glas', overHead: E.glas({ blitz }), noblink: true, ...q }); };
  const leute = (k, o = {}) => E.angler(k, { arms: E.RUTE, ...o });
  // Blick durchs Fernglas: zwei Kreise, Rest schwarz, weicher Rand
  let MASKE = null; const maske = k => k.screen(c => { if (!MASKE) { MASKE = require('@napi-rs/canvas').createCanvas(2000, 1160); const m = MASKE.getContext('2d'); m.fillStyle = '#0d0a1c'; m.fillRect(0, 0, 2000, 1160); m.globalCompositeOperation = 'destination-out'; for (const [r, a] of [[545, .25], [536, .35], [527, .5], [518, 1]]) { m.fillStyle = `rgba(0,0,0,${a})`; m.beginPath(); for (const x of [730, 1270]) { m.moveTo(x + r, 580); m.arc(x, 580, r, 0, 7); } m.fill('nonzero'); } }
    c.drawImage(MASKE, -40 + Math.sin(k.t * 1.1) * 7, -40 + Math.sin(k.t * 1.7) * 6); });
  // Sonne hinter DU
  const sonne = (k, x, y, r = 120) => k.draw((c, t) => { c.translate(x, y); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 6); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(.16, 'rgba(255,244,190,.95)'); g.addColorStop(.3, 'rgba(255,232,150,.45)'); g.addColorStop(1, 'rgba(255,220,130,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 6, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; c.rotate(t * .04); for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillStyle = 'rgba(255,248,210,.33)'; c.beginPath(); c.moveTo(-r * .16, r * 1.2); c.lineTo(0, r * (i % 2 ? 2.6 : 3.6)); c.lineTo(r * .16, r * 1.2); c.fill(); } c.fillStyle = '#fffbe6'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); });

  // ================= Z1 =================
  // 1 Ueber DUs Schulter: der See, der Hals, ganz hinten der Steg
  S(1, 'e2d_see_m3', { fahrt: 'e2d_see_e21a' }, k => {
    k.mood('ruhig'); k.weg([0, .5, 'lin']); leute(k, { weit: 110 }); irmi(k, { blick: ZUM_REIHER });
    du(k, { emo: 'worried' }); k.sfx('drip', .5, .3);
  });
  // 2 Tele: Tante Irmi, klein am Steg, schaut zum Reiher
  S([1, 'Tante'], 'e2d_see_leer', { fahrt: 'e2d_see_e21b', off: -.05 }, k => {
    k.weg([0, .4, 'lin']); leute(k, { weit: 80 }); irmi(k, { blick: ZUM_REIHER });
  });
  // 3 DU: der Satz faellt ihm ein
  S([1, 'Auf'], 'e2d_see_m3', { fahrt: 'e2d_see_ei2', off: -.05 }, k => {
    const f = k.w('fällt'); k.weg([0, .7, 'lin']);
    du(k, { emo: [[0, 'worried'], [f, 'neutral'], [k.w('Satz') + .2, 'worried']], look: [[0, .1, 0], [f, .6, -.55]], pitch: [[0, 0], [f, 0], [f + .5, -.12]], noblink: true });
  });
  // 4 RUECKBLICK Kueche, gestern Abend (Kap. 16): der Mantel tropft, sie schaut auf und sagt den Satz
  S(2, 'kueche_a', { fahrt: 'kueche_e2k4', off: -.05 }, k => {
    const g = k.w('nicht') - .1; k.trans('fade', .25); k.mood('traurig'); k.weg(0); nachtlicht(k, .34);
    const a = fig(k, NASS, 2.84, .62, 176, { h: .5, arms: TA, noblink: true, emo: 'sad', look: [[0, -.5, .8], [g, -.5, .8], [g + .15, -.7, .1]], pitch: [[0, .4], [g, .4], [g + .5, .05, 'io']] }); bruellt(k, a);
    k.draw(c => { for (let i = 0; i < 4; i++) { const u = (k.t * .8 + i * .27) % 1, x = a.hip[0] + (i - 1.5) * a.r * .32, y = a.hip[1] + u * u * a.r * 1.6; c.beginPath(); c.ellipse(x, y, a.r * .03, a.r * .06, 0, 0, 7); c.fillStyle = `rgba(150,210,255,${1 - u * .5})`; c.fill(); } }); k.sfx('drip', .3, .5); k.sfx('drip', 1.2, .4);
  });
  // ================= Z3 =================
  // 5 "Hingeguckt." DU gross, die Stirn arbeitet
  S(3, 'e2d_see_m3', { fahrt: 'e2d_see_ei3', off: -.1 }, k => {
    k.trans('fade', .25); k.mood('neugierig'); k.weg(0); du(k, { kopf: -50, emo: [[0, 'neutral'], [.45, 'determined']], look: [.35, .35], tilt: [[0, 0], [.5, 0], [1.0, 4, 'io']], noblink: true });
  });
  // 6 Halbprofil, er redet mit sich
  S([3, 'Wer'], 'e2d_see_m3', { fahrt: 'e2d_see_e21h', off: -.05 }, k => {
    k.weg([0, 1, 'lin']); du(k, { emo: 'neutral', look: [[0, .2, -.2], [.9, .2, -.2], [1.05, .2, .3]], tilt: [[0, 0], [.4, -5, 'io']], arms: { L: [.2, .8, 'relax', 0, 'front'], R: [-.5, -.02, 'fist', 0, 'front'] } });
  });
  // ================= Z4 bis Z6: schnelle Rueckblicke =================
  // 7 RUECKBLICK Kinderzimmer (Kap. 02): der Radiowecker rasselt auf dem Nachttisch
  S(4, 'kinderzimmer_a', { fahrt: 'kinderzimmer_e2a6', tint: RT, off: -.05 }, k => {
    k.trans('fade', .2); k.weg(0); k.prop('e2_wecker', { welt: [-.36, 2.09, .5], zahl: 60, s: .5, laut: 1 }); for (let i = 0; i < 4; i++) k.sfx('bell', i * .3, .32);
  });
  // 7b ... und Irmi haelt ihn in der Hand und merkt nichts
  S([4, 'bei'], 'kinderzimmer_a', { fahrt: 'kinderzimmer_e2a4', tint: RT, off: -.05 }, k => {
    k.weg(0); fig(k, IRMI, .62, 1.2, -160, { emo: 'calm', noblink: true, look: [-.5, .1], arms: { L: [.45, .3, 'open', 0, 'front', 0, .45], R: [.3, .3, 'open', 0, 'front', 0, .45] }, hold: { L: { p: 'e2_wecker', s: .85, x: 104, y: 36, zahl: 60, laut: 1 } } }); for (let i = 0; i < 5; i++) k.sfx('bell', i * .3, .3);
  });
  // 8 RUECKBLICK Quasts Fenster (Kap. 08): Kissen auf beiden Ohren
  S([4, 'Und'], 'e2b_garten_nacht', { fahrt: 'e2b_garten_e2b_n2', off: -.06 }, k => {
    k.weg(1); k.cam([1000, 470, 1.2]); const z = Math.sin(k.t * 46) * 2;
    fig(k, QUAST, 4.6, 6.5, -108, { z: 2.5, dx: z, noblink: true, emo: 'tired', look: [0, .1], arms: { L: [.62, -.42, 'fist', 0, 'front'], R: [.62, -.42, 'fist', 0, 'front'] }, front: (c, i) => { for (const d of [-1, 1]) { c.save(); c.translate(i.head[0] + d * 158, i.head[1] + 6); c.rotate(d * .08); shape(c, rr(-52, -118, 104, 236, 46), '#fffaf0', { shW: 34 }); line(c, [[d * 14, -70], [d * 24, 0], [d * 10, 74]], 5, '#cdd6ea'); c.restore(); } } });
    for (let i = 0; i < 7; i++) k.sfx('bell', i * .32, .14);
  });
  // Park (Kap. 01): Irmi auf der Bank
  const bank = (k, o) => fig(k, IRMI, -5.15, -6.12, 112, { h: .47, noblink: true, ...o });
  const streut = (k, ab = 0) => { const u = ((k.t - ab) % 1.05 + 1.05) % 1.05; return { L: [.5, .6, 'relax', 0, 'front', 0, .3], R: [.34 + .22 * Math.sin(Math.min(1, u / .5) * Math.PI), .42, 'open', 0, 'front', undefined, .5] }; };
  const kruemel = (k, r) => k.draw((c, t) => { for (let i = 0; i < 9; i++) { const u = (t / 1.05 + i * .045) % 1; if (u < .22 || u > .85) continue; const q = (u - .22) / .63, x = r.handR[0] + (30 + i * 13) * q * r.s * 2.6, y = r.handR[1] + (q * q * 300 - q * 30) * r.s * 1.6; c.fillStyle = '#c98f4a'; c.beginPath(); c.arc(x, y, 7 * r.s * 1.6, 0, 7); c.fill(); } });
  const schwarm = (k, u, s) => k.draw(c => { c.save(); c.translate(960, 760); P.draw(c, 'e2_tauben', { u, n: 200, breit: 2000, s2: s }, k.t); c.restore(); });
  // vorn nur an den Raendern: ihr ungeruehrtes Gesicht bleibt frei
  const tauben = (k, n, t0) => k.draw((c, t) => { for (let i = 0; i < n; i++) { const w = H.rnd(i * 3 + 1), v = H.rnd(i * 7 + 2), g = H.rnd(i * 5 + 3), d = i % 2 ? 1 : -1, u = t - t0 - w * .35, f = Math.max(0, u), x = 960 + d * (560 + v * 420 + 300 * f), y = 1010 + g * 130 - f * (820 + 620 * w) - f * f * 160, s = .5 + g * .4; if (u < -.6 || y < -120) continue; c.save(); c.translate(x, y); c.scale(d * s, s); c.rotate(-.35 * Math.min(1, f * 4)); P.draw(c, 'pigeon', { fly: u > 0 ? 1 : 0, seed: i }, t); c.restore(); } });
  // 9 RUECKBLICK Zweihundert Tauben gehen hoch, sie streut Kruemel
  S(5, 'seetag_a', { fahrt: 'seetag_a6', tint: RT, off: -.05 }, k => {
    k.weg(0); schwarm(k, k.t * .62 + .1, .8); const r = bank(k, { arms: streut(k), look: [0, .5] }); kruemel(k, r); tauben(k, 9, .12); k.sfx('flap', .1, 1); k.sfx('flap', .4, .9); k.sfx('flap', .8, .6);
  });  // 10 RUECKBLICK ... und sie streut weiter. Eine Feder
  S([5, 'und'], 'seetag_a', { fahrt: 'seetag_a6', tint: RT, off: -.04 }, k => {
    k.weg(1); const r = bank(k, { arms: streut(k, .1), look: [0, .5], emo: 'smile' }); kruemel(k, r);
    k.draw((c, t) => { for (const [x, y0, p] of [[520, 60, 0], [1420, -120, 1.5]]) { const y = y0 + t * 210; c.save(); c.translate(x + Math.sin(t * 2.6 + p) * 70, y); c.rotate(Math.sin(t * 2.6 + p + 1.2) * .7); shape(c, ell(0, 0, 46, 12), '#dfe4f2', { lw: 6, sh: false }); line(c, [[-56, 0], [40, 0]], 4); c.restore(); } });
  });
  // 11 RUECKBLICK Vierzig Nachbarn mit Augenringen vor eurer Tuer (Kap. 08)
  const N = ['m1', 'm2', 'm3', 'm4', 'm6', 'm7', 'm8', 'm9', 'm11', 'm12', 'm13', 'm14', 'm16', 'm17', 'm18', 'm19', 'm21', 'm22', 'm23', 'm24'];
  S(6, 'e2b_strasse_morgen', { fahrt: 'e2b_strasse_e2b_m3', off: -.05 }, k => {
    k.weg([.2, .6, 'lin']); for (let r = 4; r >= 0; r--) for (let i = 0; i < 8; i++) { const j = r * 8 + i, x = (i - 3.5) * .86 + (r % 2 ? .43 : 0), y = 4.3 - r * .85; fig(k, N[(j * 7 + r) % 20], x, y, 90 + x * 3, { noblink: true, emo: ['tired', 'deadpan', 'tired'][j % 3], arms: ['down', 'crossed', 'down', 'down', 'hips'][j % 5], tilt: (H.rnd(j) - .5) * 9, sp: { bags: 1 } }); }
  });
  // 12 RUECKBLICK Irmi kommt aus dem Gartenhaus und streckt sich
  S([6, 'und'], 'e2b_garten_morgen', { fahrt: 'e2b_garten_e2b_m1', off: -.04 }, k => {
    k.weg([.3, 1, 'lin']); const a = .2, e = k.w('herrlich') + .3;
    fig(k, IRMI, -2.75, 1.45, -52, { noblink: true, emo: [[0, 'calm'], [a, 'calm'], [e + .3, 'smile']], arms: [[0, 'down'], [a, 'up'], [e + .15, 'hips']], lean: [[0, 0], [a, 0], [a + .45, -5, 'io'], [e, -5], [e + .35, 0, 'io']] }); k.sfx('chirp', .3, .4);
  });
  // ================= Z7 =================
  // 13 DU versteht. Nichts bewegt sich ausser den Augen
  S(7, 'e2d_see_m3', { fahrt: 'e2d_see_ei3', off: -.08 }, k => {
    k.trans('fade', .25); k.mood('keine'); k.weg(0); const n = k.w('nicht'); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.06, 'lin']]);
    du(k, { emo: [[0, 'neutral'], [n + .1, 'surprised']], look: [[0, .35, .3], [n, 0, 0]], noblink: true });
  });
  // 14 Sie hoert gar nichts. Irmi, Stille. Stehen lassen
  S([7, 'Sie'], 'e2d_see_leer', { fahrt: 'e2d_see_el2', off: -.06 }, k => {
    k.weg([0, .5, 'lin']); k.schaerfe(2.4, 6); leute(k, { weit: 30 }); irmi(k, { ohne: 1, blick: 100, kopf: 8, look: [.35, 0], emo: 'neutral', noblink: true });
  });
  // ================= Z8 bis Z10 =================
  // 15 RUECKBLICK Abendbrot (Kap. 05): Irmi schaut auf DUs Mund
  S(8, 'kueche_a', { fahrt: 'kueche_e2k4', tint: RT, off: -.06 }, k => {
    k.trans('fade', .25); k.mood('neugierig'); k.weg(0); tante(k, { look: [-.65, .3], emo: [[0, 'neutral'], [k.w('verstanden'), 'smile']] });
  });
  // 16 RUECKBLICK Beide am Tisch, genau gegenueber: DU redet leise, sie liest
  S([8, 'Bei'], 'kueche_a', { fahrt: 'kueche_e2k1', tint: RT, off: -.06 }, k => {
    const g = k.w('Lampe') - .5; k.weg([0, .35, 'lin']); essen(k); tante(k, { look: [-.65, .25] }); lampe(k, { kopf: k.kf([[0, -20], [g, -20], [g + .4, -78, 'io']]) });
    const a = amTisch(k, { talk: k.t < 1.1 ? .35 + .35 * Math.sin(k.t * 17) : 0 }); hell(k, a, k.kf([[0, .1], [g, .1], [g + .4, .9, 'io']])); k.sfx('squeak', g, .4);
  });
  // DU am Tisch, Lampe voll im Gesicht, im Halbprofil (gleicher Ausschnitt in Zeile 8 und 16)
  const lampenlicht = (k, a, u = 1) => u > .01 && k.draw(c => { c.globalCompositeOperation = 'color-dodge'; const x = a.head[0] + a.r * .35, y = a.head[1], R = a.r * 1.35, g = c.createRadialGradient(x, y, a.r * .2, x, y, R); g.addColorStop(0, `rgba(${[118, 104, 96].map(v => Math.round(v * u))},1)`); g.addColorStop(.55, `rgba(${[74, 62, 52].map(v => Math.round(v * u))},1)`); g.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); });
  const lampengesicht = (k, o = {}) => { k.weg(0); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.04, 'lin']]); const a = amTisch(k, o); lampenlicht(k, a, 1); lampe(k, { an: .22, welt: [1.9, .5, .75], s: .75 }); return a; };
  // 17 RUECKBLICK Lampe in DUs Gesicht. Wie bei der Polizei
  S([8, 'Lampe'], 'kueche_a', { fahrt: 'kueche_e2k5', tint: RT, off: -.02 }, k => { lampengesicht(k, { emo: [[0, 'worried'], [.7, 'deadpan']] }); k.sfx('click', .02, .6); });
  // 18 RUECKBLICK Kinderzimmer (Kap. 02): DU dreht am Radiowecker, Irmi wartet, dass er hochschaut
  S(9, 'kinderzimmer_a', { fahrt: 'kinderzimmer_e2a3', tint: RT, off: -.12 }, k => {
    k.weg(.5); k.cam([[0, 990, 520, 1.16], [k.d, 990, 520, 1.19, 'lin']]); k.prop('e2_wecker', { welt: [-.36, 2.09, .5], zahl: 60, s: .5 });
    fig(k, DU, -.75, 1.5, 70, { noblink: true, legs: 'kneel', lean: 14, pitch: .3, arms: { L: [.5, .5, 'open', 0, 'front', 0, .5], R: [.6, .3, 'open', 0, 'front', 0, .5] } });
    const a = fig(k, IRMI, .4, 1.1, -170, { noblink: true, emo: 'determined', look: [-.7, .3], arms: [[0, 'down'], [.35, 'hips']] }); bruellt(k, a, { r: 1.4, weit: a.r * .6 });
  });
  // 19 RUECKBLICK Irmi gross: erst DUs Augen, dann deutlich hinunter auf den Mund
  S(10, 'kueche_a', { fahrt: 'kueche_e2k4', tint: RT, off: -.12 }, k => {
    k.weg(0); k.schaerfe(1.3, 7); const a = k.w('liest') - .02;
    gross(k, IRMI, 960, 560, 400, { dreh: -16, emo: 'e21_liest', look: [[0, -.3, -.9], [a, -.3, -.9], [a + .16, -.2, 1, 'io']], pitch: [[0, -.1], [a, -.1], [a + .4, .4, 'io']] });
  });
  // 20 RUECKBLICK DUs Mund formt "Oslo". Eine Sekunde stehen
  S([10, 'Mund'], 'kueche_a', { fahrt: 'kueche_e2k5', tint: RT, off: -.1 }, k => {
    k.weg(0); k.schaerfe(1.2, 8); const o = .5; gross(k, DU, 960, 250, 860, { dreh: 14, talk: [[0, 0], [o, 0], [o + .16, .62, 'io'], [o + .36, .3, 'io'], [o + .52, .12, 'io'], [o + .7, .7, 'io'], [o + .98, 0, 'io']] }); E.fleck(k, 1500, 260, 900, .3);
  });
  // ================= Z11 =================
  // 21 Wasser am Bauch
  S(11, 'e2d_see_m3', { fahrt: 'e2d_see_e21d', off: -.05 }, k => {
    k.trans('fade', .25); k.mood('spannung'); k.weg([0, .2, 'lin']); du(k, { emo: 'worried', look: [[0, 0, .9], [k.w('Bauch') + .15, 0, 0]], arms: { L: [.7, .08, 'open'], R: [.7, .08, 'open'] } }); k.sfx('bubbles', .3, .6);
  });
  const paddel = k => { const p = k.t * 7.5, a = s => .52 + .24 * Math.sin(p + s), v = s => .35 + .4 * Math.cos(p + s); return { L: [.5, a(0), 'open', 0, 'front', undefined, v(0)], R: [.5, a(Math.PI), 'open', 0, 'front', undefined, v(Math.PI)] }; };
  const spritz = (k, r) => k.draw((c, t) => { for (const [h, s] of [[r.handL, 0], [r.handR, Math.PI]]) { const u = ((t * 7.5 + s - 1.2) / 6.2832 % 1 + 1) % 1; if (u > .55) continue; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .33, q = u * 2.0, R0 = r.r * (.6 + (i % 3) * .18) * q; shape(c, ell(h[0] + Math.cos(a) * R0, h[1] + 14 + Math.sin(a) * R0 * 1.1 + q * q * r.r * .4, r.r * .055 * (1.3 - q)), '#d9f3ff', { lw: 3, sh: false }); } } });
  // 22 Paddeln mit beiden Haenden
  S([11, 'Du'], 'e2d_see_m3', { fahrt: 'e2d_see_ei2', off: -.06 }, k => {
    k.weg([.2, .9, 'lin']); const r = du(k, { emo: 'determined', arms: paddel(k), lean: Math.sin(k.t * 7.5) * 3, noblink: true }); spritz(k, r); k.sfx('splash', .2, .5); k.sfx('splash', .62, .45); k.sfx('splash', 1.04, .5); k.sfx('splash', 1.46, .4);
  });
  // 23 Der Schwan dreht: die Kamera schwingt mit herum, bis Irmi genau vorn liegt
  S([11, 'drehst'], 'e2d_see_m3', { fahrt: 'e2d_see_e21c', off: -.06 }, k => {
    const e = k.w('genau'); k.weg([[0, 0], [e + .35, .97, 'io'], [k.d, 1, 'lin']]); if (k.t > e - .6) { leute(k, { weit: 110 }); irmi(k, { blick: ZUM_REIHER }); }
    const r = du(k, { emo: 'determined', arms: k.t < e - .1 ? paddel(k) : 'lap', lean: k.t < e ? Math.sin(k.t * 7.5) * 3 : 0 }); if (k.t < e - .1) spritz(k, r); k.sfx('splash', .15, .5); k.sfx('splash', .6, .45); k.sfx('splash', 1.05, .4); k.sfx('creak', .5, .4);
  });
  // ================= Z12: Gegenlicht =================
  // 24 Tief von vorn, die Sonne genau hinter ihm
  S(12, 'e2d_see_m3', { fahrt: 'e2d_see_e21i', off: -.05 }, k => {
    const s = k.w('Sonne') - .1; k.weg([0, .8, 'lin']); const p = k.p3(...E.boot('m3')(-3.2, 1.35, 2.35)); sonne(k, p.x, p.y, 74);
    schatten(k, { emo: [[0, 'neutral'], [s + .3, 'worried']], blick: E.O.schwan.m3.kurs, look: [[0, 0, 0], [s, -.7, -.6], [k.w('Rücken') + .3, 0, 0]] }); E.fleck(k, p.x, p.y, 520, .28);
  });
  // 25 Dein Gesicht ist dunkel. Der Mund geht, man sieht ihn kaum
  S([12, 'Dein'], 'e2d_see_m3', { fahrt: 'e2d_see_ei3', off: -.05 }, k => {
    k.weg(0); E.fleck(k, 1100, 330, 900, .8); schatten(k, { emo: 'worried', talk: [[0, 0], [.15, .5], [.4, .1], [.65, .6], [.95, 0]], noblink: true });
  });
  // 26 Und Irmi guckt auf den Reiher
  S([12, 'Und'], 'e2d_see_leer', { fahrt: 'e2d_see_el1', off: -.05 }, k => { k.weg([0, .6, 'lin']); k.schaerfe(3.4, 5); leute(k, { weit: 30 }); irmi(k, { blick: ZUM_REIHER }); });
  // 27 Der Reiher. Er macht nichts. Wie jeden Sonntag
  S([12, 'Reiher'], 'e2d_see_leer', { fahrt: 'e2d_see_e21r', off: -.12 }, k => { k.weg(0); k.prop('e2d_reiher', { welt: [E.ort.reiher[0], E.ort.reiher[1], E.ort.reiher[2] + .02], s: 1.25 }); maske(k); });
  // ================= Z13: die Kanne =================
  const kannePos = (k, a, b) => { const u = k.kf([[0, 0], [k.d, 1, 'lin']]), q = E.boot('m3')(mix(a[0], b[0], u), mix(a[1], b[1], u), 0); return [q[0], q[1], E.WZ - .1 + Math.sin(k.t * 2.6) * .012]; };
  // 28 Da schwimmt sie vorbei, DU schaut hinterher
  S(13, 'e2d_see_m3', { fahrt: 'e2d_see_e21j', off: -.05 }, k => {
    k.weg([0, .6, 'lin']); k.mood('neugierig'); const w = kannePos(k, [-.05, -.2], [-.62, -.42]), p = k.p3(w[0], w[1], E.WZ);
    schatten(k, { look: [k.kf([[0, .7], [k.d, -.15, 'lin']]), .5], kopf: k.kf([[0, 25], [k.d, -5, 'lin']]), emo: [[0, 'neutral'], [k.w('Thermoskanne') + .1, 'curious']], noblink: true }, .8);
    k.draw((c, t) => { for (let i = 0; i < 3; i++) { const u = (t * .4 + i / 3) % 1; c.beginPath(); c.ellipse(p.x, p.y, p.ppm * (.1 + u * .22), p.ppm * (.04 + u * .09), 0, 0, 7); c.strokeStyle = `rgba(235,250,255,${.8 * (1 - u)})`; c.lineWidth = 5; c.stroke(); } });
    k.prop('e21_silber', { welt: w, rot: 16 + Math.sin(k.t * 2.1) * 6, s: 1.25, schatten: 0, glanz: k.kf([[0, 0], [1.2, 0], [1.6, .4, 'io'], [k.d, .15]]), weit: 3 }); k.sfx('drip', .2, .5);
  });
  // 29 Silber. Blitzblank: er haelt sie vor sich, das Licht laeuft ueber den Bauch
  S([13, 'Silber'], 'e2d_see_m3', { fahrt: 'e2d_see_ei2', off: -.1 }, k => {
    const b = k.w('Blitzblank'); k.weg([.3, .8, 'lin']); const r = schatten(k, { emo: [[0, 'curious'], [b + .5, 'smug']], look: [[0, -.6, .35], [b + .35, -.6, .35], [b + .5, 0, 0]], kopf: [[0, -14], [b + .35, -14], [b + .85, 0, 'io']], noblink: true, arms: { L: [.75, -.12, 'grip', 0, 'front', undefined, .35], R: [.2, .8, 'relax', 0, 'front'] }, hold: kanne(0, -8) }, .85); glanz(k, r, k.kf([[0, .12], [b, .12], [b + .2, .7, 'out'], [b + .6, .4, 'io']])); k.sfx('ding', b + .05, .5);
  });
  // ================= Z14: der Fleck =================
  // 30 Kanne in die Sonne
  S(14, 'e2d_see_m3', { fahrt: 'e2d_see_e21h', off: -.05 }, k => {
    const h = k.w('hältst'), s = k.w('Sonne'); k.weg([0, .5, 'lin']); const r = schatten(k, { emo: 'determined', noblink: true, look: [[0, .2, -.1], [s, .5, 0]], arms: [[0, { L: [.2, .2, 'grip', 0, 'front', undefined, .8], R: [.2, .8, 'relax', 0, 'front'] }], [h, { L: [.0, -.14, 'grip', 0, 'front', undefined, 1.25], R: [.2, .8, 'relax', 0, 'front'] }]], hold: kanne(0, k.kf([[0, 0], [s - .1, 0], [s + .2, 14, 'io']])) }, .85); glanz(k, r, k.kf([[0, .15], [s - .05, .15], [s + .15, .55, 'out'], [k.d, .5]])); k.sfx('ding', s, .5);
  });
  // 31 Der Fleck springt uebers Wasser
  S([14, 'Ein'], 'e2d_see_m3', { fahrt: 'e2d_see_e21a', off: -.05 }, k => {
    const a = k.w('Fleck') - .1, b = k.we('Wasser') + .1; k.weg([.5, 1, 'lin']); leute(k, { weit: 110 }); irmi(k, { blick: ZUM_REIHER });
    const V = [[4.5, -1.6], [9, -1.5], [17, -1.0], [34, -.6], [79.2, .2]].map(q => { const w = E.boot('m3')(q[0], q[1], 0); return k.p3(w[0], w[1], E.WZ); }); V[4].y -= V[4].ppm * 1.2;
    const u = Math.max(0, Math.min(3.999, k.kf([[a, 0], [b, 4, 'lin']]))), i = Math.floor(u), q = u - i, A = V[i], B = V[i + 1], x = mix(A.x, B.x, q), y = mix(A.y, B.y, q) - Math.sin(q * Math.PI) * [230, 150, 90, 50][i], gr = mix(A.ppm, B.ppm, q), rad = Math.max(36, gr * .3), fl = 1 - .7 * Math.pow(Math.abs(q - .5) * 2, 6);
    if (k.t > a) { k.draw(c => { for (let j = 0; j <= i; j++) { const p = V[j], z = (k.t - a) - j * (b - a) / 4; if (z < 0 || z > .7 || j > 3) continue; c.save(); c.translate(p.x, p.y); c.scale(1, .22); c.beginPath(); c.arc(0, 0, p.ppm * (.25 + z * .8), 0, 7); c.strokeStyle = `rgba(255,252,220,${.9 * (1 - z / .7)})`; c.lineWidth = Math.max(3, p.ppm * .06); c.stroke(); c.restore(); } }); E.fleck(k, x, y, rad * 2.6, .8, fl); E.fleck(k, x, y, rad, 1, fl); }
    du(k, { emo: 'determined', arms: { L: [1.0, -.1, 'grip', 0, 'front', undefined, .3], R: [.2, .8, 'relax', 0, 'front'] }, hold: kanne(k.kf([[0, .7], [a, .8], [a + .3, .4]]), 14) }); for (let j = 0; j < 4; j++) k.sfx('plopp', a + j * (b - a) / 4, .45);
  });
  // 32 Genau in ihr Fernglas
  S([14, 'Genau'], 'e2d_see_leer', { fahrt: 'e2d_see_el1', off: -.05 }, k => {
    const f = k.w('Fernglas'); k.weg([.6, 1, 'lin']); k.schaerfe(3.4, 5); leute(k, { weit: 30 });
    const r = irmi(k, { blick: ZUM_REIHER, blitz: k.kf([[0, 0], [f, 0], [f + .1, 1.3, 'out'], [f + .5, .6, 'io'], [k.d, .7]]) }); if (k.t < f) { const u = Math.max(0, k.t - f + .55) / .55; if (u > 0) E.fleck(k, mix(1700, r.head[0] + r.r * .8, u), mix(980, r.head[1], u), 110, .95); } k.sfx('ding', f, .7);
  });
  // ================= Z15 =================
  // 33 Das Fernglas zuckt. Es dreht sich. Zu dir
  S(15, 'e2d_see_leer', { fahrt: 'e2d_see_el2', off: -.05 }, k => {
    const z = k.w('zuckt'), d = k.w('dreht'), e = k.w('Zu', 2) - .35; k.mood('spannung'); k.weg([0, 1, 'lin']); k.schaerfe(2.4, 6); leute(k, { weit: 30 });
    irmi(k, { blick: [[0, ZUM_REIHER], [d - .1, ZUM_REIHER], [e, 82, 'io']], kopf: [[0, 0], [z, 0], [z + .08, -7, 'out'], [z + .28, 0, 'io'], [z + .38, -4, 'out'], [z + .55, 0, 'io']], blitz: k.kf([[0, .7], [z + .3, .7], [z + .5, 0], [e - .1, 0], [e + .1, .7, 'out'], [k.d, .25, 'io']]) }); k.sfx('squeak', d, .3);
  });
  // ================= Z16: das Licht auf DUs Gesicht =================
  // 34 DU kippt die Kanne. Der Fleck wandert vom Wasser hoch, ueber das Kinn, aufs Gesicht
  S(16, 'e2d_see_m3', { fahrt: 'e2d_see_e21d', off: -.05 }, k => {
    const g = k.w('kippst'), a = k.w('Jetzt') - .1, e = k.w('Gesicht') + .1; k.mood('gross'); k.weg([[0, 0], [a, .12, 'lin'], [e + .3, .95, 'io'], [k.d, 1, 'lin']]);
    const r = licht(k, { noblink: true, emo: [[0, 'determined'], [e - .1, 'neutral']], look: [[0, -.4, .4], [a + .2, -.2, .5], [e - .1, 0, 0]], arms: { L: [.42, .2, 'grip', 0, 'front', undefined, .5], R: [.2, .8, 'relax', 0, 'front'] }, hold: kanne(0, k.kf([[0, 14], [g, 14], [a + .3, -26, 'io']])) }, k.kf([[0, 0], [a, .06], [e, 1, 'io']])); glanz(k, r, k.kf([[0, .7], [g, .7], [g + .5, .45, 'io']])); k.sfx('shiver', a, .25);
  });
  // 35 RUECKBLICK Wie die Lampe in der Kueche (gleicher Ausschnitt wie 17)
  S([16, 'Wie'], 'kueche_a', { fahrt: 'kueche_e2k5', tint: RT, off: -.05 }, k => { lampengesicht(k, { emo: 'neutral' }); });
  // ================= Z17 bis Z19: DU spricht, Irmi liest =================
  // 36 "Irmi."
  S(17, 'e2d_see_m3', { fahrt: 'e2d_see_ei3', off: -.42 }, k => { k.weg(0); licht(k, { emo: 'neutral', noblink: true }, 1); });
  // 37 Durchs Fernglas: "Mein Fuss klemmt."
  S(18, 'e2d_see_m3', { fahrt: 'e2d_see_e21f', off: -.12 }, k => { k.weg(0); licht(k, { emo: 'worried', noblink: true }, 1, 1.1); maske(k); });
  // 38 "Der Schwan geht unter." Halbprofil, das Wasser am Bauch
  S([18, 'Der'], 'e2d_see_m3', { fahrt: 'e2d_see_e21h', off: -.06 }, k => { k.weg([0, .7, 'lin']); licht(k, { emo: 'worried', noblink: true }, 1); });
  // 39 "Hilf mir." Ganz gross
  S(19, 'e2d_see_m3', { fahrt: 'e2d_see_ei3', off: -.3 }, k => { k.weg(0); k.cam([[0, 960, 560, 1.1], [k.d, 960, 560, 1.18, 'lin']]); licht(k, { emo: 'sad', noblink: true }, 1); });
  // 40 Irmi nimmt das Fernglas herunter. Ihre Lippen gehen mit: Hilf mir.
  S(19, 'e2d_see_leer', { fahrt: 'e2d_see_e21n', off: .82 }, k => {
    const r = .12; k.weg([0, .3, 'lin']); k.schaerfe(2.4, 6); leute(k, { weit: 30 }); const v = k.kf([[0, 0], [r, 0], [r + .8, 1, 'io']]);
    irmi(k, { ohne: 1, blick: 84, noblink: true, emo: 'neutral', look: [0, .15], talk: [[0, 0], [r + .8, 0], [r + .9, .3], [r + 1.03, .07], [r + 1.14, .26], [r + 1.28, 0]], arms: { L: [mix(.02, -.12, v), mix(-.5, .52, v), 'grip', 0, 'front', undefined, .45], R: [mix(.02, -.12, v), mix(-.5, .52, v), 'grip', 0, 'front', undefined, .45] }, front: (c, i) => { c.save(); c.translate((i.aL.h[0] + i.aR.h[0]) / 2, (i.aL.h[1] + i.aR.h[1]) / 2 - 6); P.draw(c, 'e_glas', { lose: 1, w: 0 }, 0); c.restore(); } });
  });
  // ================= Z20 =================
  // 41 Achtzig Meter, null Dezibel: weit hinter DU, der Steg winzig, alles still
  S([20, 'Meter'], 'e2d_see_m3', { fahrt: 'e2d_see_e21k', off: .02 }, k => { k.mood('keine'); k.weg([0, .8, 'lin']); leute(k, { weit: 200 }); irmi(k, { ohne: 1, blick: 90 }); du(k, {}); k.sfx('wind', .1, .3); });
  // ================= Z21, Z22 =================
  // 43 Tante Irmi nickt. Einmal, langsam. Dann steht das Bild
  S(21, 'e2d_see_leer', { fahrt: 'e2d_see_e21n', off: -.1 }, k => {
    const n = k.w('nickt') - .1; k.mood('gross'); k.weg([[0, .3], [k.d, 1, 'lin']]); k.schaerfe(2.4, 6); leute(k, { weit: 30 });
    irmi(k, { ohne: 1, blick: 84, noblink: true, emo: 'neutral', look: [0, .15], pitch: [[0, 0], [n, 0], [n + .65, 1.5, 'io'], [n + .85, 1.5], [n + 1.6, 0, 'io']], tilt: 0, arms: { L: [-.12, .52, 'grip', 0, 'front', undefined, .45], R: [-.12, .52, 'grip', 0, 'front', undefined, .45] }, front: (c, i) => { c.save(); c.translate((i.aL.h[0] + i.aR.h[0]) / 2, (i.aL.h[1] + i.aR.h[1]) / 2 - 6); P.draw(c, 'e_glas', { lose: 1, w: 0 }, 0); c.restore(); } });
  });
};
