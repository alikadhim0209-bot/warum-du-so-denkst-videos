// Kapitel 18 - rueckseite. DU dreht die siebzehn Zeitungen um und versteht: Jule hat jede Berichtigung geschrieben und jeden Schaden weggeraeumt.
// Zaehlerstand der Zeitungen (H.siebzehn, 0 = alle Vorderseiten oben): ein Stand fuer alle Shots, siehe tisch()/stufen().
// Rueckblenden: Tint NACHT, Jule allein; nur die Matten-Bilder um sieben Uhr frueh in FRUEH. Pflaster und Augenringe wie im damaligen Kapitel (DAMALS).
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 18), { Z } = H, { P, shape, line, rr, ell, poly, smooth, shade, rnd } = T, F = H.F;
  const NACHT = '#8f9ad8', FRUEH = '#dfe0fa', BUSCH = '#a9b4e6', TUCH = '#cc9fa6', D = Math.PI / 180, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), es = u => { u = cl(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const DAMALS = { matten: { pflaster: 1, ringe: .4 }, kohle: { pflaster: 1, ringe: .5 }, rathaus: { pflaster: 2, ringe: .8 }, hocker: { pflaster: 3, ringe: 1 } };
  const jule = (k, wann, welt, blick, o = {}) => H.jule(k, welt, blick, { ...o, extra: { ...DAMALS[wann], ...(o.extra || {}) } });

  // ---------- Requisiten ----------
  // Zwoelf Matten uebereinander, jede einzeln zu zaehlen; kippeln oben mehr als unten. Ursprung = Gepaecktraeger
  P.reg('e7c_rueckseite_turm', (c, o) => { const n = 12, h = 74, w = o.schwank || 0; for (let i = 0; i < n; i++) { c.save(); c.translate(Math.pow(i / 11, 1.5) * w * 70 + (rnd(i * 3 + 1) - .5) * 26, -i * h); c.rotate(w * i * .009 + (rnd(i + 4) - .5) * .035); shape(c, rr(-205, -h + 3, 410, h - 3, 15), i % 2 ? '#3f7fd1' : '#5a9aea', { lw: 9, shW: 14 }); for (const x of [-120, 120]) line(c, [[x - 20, -h / 2], [x + 20, -h / 2]], 9, '#cfe0f8'); c.restore(); } });
  // Die zwei Reihen aus 01; die zwoelfte Matte liegt noch schief (u 0) und wird gerade gezogen (u 1)
  P.reg('e7c_rueckseite_reihen', (c, o) => { P.draw(c, 'e7_matte', { art: 'reihen', n: 11 }); const u = 1 - (o.u || 0); c.save(); c.translate(555 + 70 * u, 26 * u); c.rotate(.1 * u); c.translate(-555, 0); c.beginPath(); c.rect(441, -84, 260, 110); c.clip(); P.draw(c, 'e7_matte', { art: 'reihen', n: 12 }); c.restore(); });
  // Bleistift in der Hand, Spitze unten links
  P.reg('e7c_rueckseite_stift', c => { c.rotate(.7); line(c, [[0, -52], [0, 22]], 26); line(c, [[0, -52], [0, 22]], 14, '#f0a92e'); line(c, [[0, 24], [0, 36]], 13, '#f6dcae'); line(c, [[0, 37], [0, 41]], 8, '#3a3546'); line(c, [[0, -54], [0, -44]], 15, '#f08a96'); });

  // ---------- Jule auf dem Rad ----------
  // Rad, Matten und Beine werden im Mass der Figur gezeichnet, damit Hintern, Haende und Fuesse wirklich am Rad sitzen. a = Kurbelwinkel, w = Schwanken -1..1
  const { U } = H.mass('jule14z'), RS = .8, SITZ = 372 * RS * U, HOSE = '#7a5fa8';
  const radlerin = (k, welt, blick, a, w, o = {}) => {
    const sp = k.E.cast.jule14z, hose = sp.pants || HOSE, B = H.mass('jule14z').B, pu = (i, x, y) => { const s = Math.sin(i.dreh * D), m = (s < 0 ? -1 : 1) * Math.max(.34, Math.abs(s)); return [(x + 100) * RS * U * m, y * RS * U]; };
    const bein = (c, i, q, vorn) => { const pe = pu(i, -24 + Math.cos(q) * 46, -122 + Math.sin(q) * 46), hu = [i.hip[0] + (vorn ? 6 : -4), i.hip[1] + 2], dx = pe[0] - hu[0], dy = pe[1] - 34 - hu[1], L = Math.hypot(dx, dy), l = 122, hh = Math.sqrt(Math.max(0, l * l - L * L / 4)), s = dx * 0 + (Math.sin(i.dreh * D) < 0 ? -1 : 1), kn = [hu[0] + dx / 2 + dy / L * hh * s, hu[1] + dy / 2 - dx / L * hh * s], fu = [pe[0] - 6 * s, pe[1] - 30], f = vorn ? hose : shade(hose, -.14);
      for (const [b, g] of [[B.lw + 9, undefined], [B.lw - 6, f]]) { c.lineCap = c.lineJoin = 'round'; line(c, [hu, kn, fu], b, g); }
      c.save(); c.translate(fu[0], fu[1]); c.scale(s, 1); shape(c, k2 => { k2.moveTo(-30, -20); k2.lineTo(20, -20); k2.quadraticCurveTo(36, -6, 62, 0); k2.quadraticCurveTo(74, 8, 70, 20); k2.lineTo(-32, 20); k2.closePath(); }, sp.shoes || '#ffffff', { lw: 8, shW: 12 }); line(c, [[-30, 21], [70, 21]], 7, '#ffffff'); c.restore(); };
    const rad = (c, i, teil) => { c.save(); c.scale(RS * U, RS * U); const m = Math.sin(i.dreh * D) < 0 ? -1 : 1; c.translate(100 * m * Math.max(.34, Math.abs(Math.sin(i.dreh * D))), 0); if (!teil) { c.save(); c.scale(m, 1); c.translate(-338, -296); P.draw(c, 'e7c_rueckseite_turm', { schwank: w }); c.restore(); } P.draw(c, 'e7_rad', { wheel: a, dreh: i.dreh, teil }); c.restore(); };
    return jule(k, 'matten', welt, blick, { legs: 'sit', seat: SITZ, lean: 13, arms: { L: [-.1, .62, 'grip', 0, 'front', undefined, .74], R: [-.1, .62, 'grip', 0, 'front', undefined, .74] }, emo: 'tired', noblink: true, noidle: true, ...o,
      behind: (c, i) => { bein(c, i, a + Math.PI, false); rad(c, i); c.save(); c.beginPath(); c.rect(-900, -2400, 1800, 2400 + i.hip[1] + 16); c.clip(); }, mid: (c, i) => { c.restore(); rad(c, i, 'vorn'); bein(c, i, a, true); } }); };

  // ---------- Die siebzehn Zeitungen: ein Zaehlerstand fuer das ganze Kapitel ----------
  // Nr. 0 = die vom ersten Tag (ohne Knick), Nr. 16 = die letzte (glatt). DU dreht zuerst vorn um, Reihe fuer Reihe nach hinten, Nr. 0 als sechzehnte, Nr. 16 ganz am Ende.
  const FOLGE = [13, 14, 15, 8, 9, 10, 11, 12, 3, 4, 5, 6, 7, 2, 1, 0, 16], RANG = FOLGE.map((_, i) => FOLGE.indexOf(i)); // RANG[Nr.] = als wievielte wird sie umgedreht
  const tisch = (k, g) => { for (let i = 0; i < 17; i++) H.siebzehn(k, { nur: [i], umgedreht: i + cl(g - RANG[i]) }); };
  // von a bis b Stueck in der Zeit t0..t1; jedes Blatt dreht sich in 80 % seiner Zeit und liegt dann
  const stufen = (t, a, b, t0, t1) => { const u = cl((t - t0) / (t1 - t0)) * (b - a), n = Math.floor(u); return Math.min(b, a + n + es((u - n) / .8)); };
  const ORT = [[.4, 3], [.133, 5], [-.133, 5], [-.4, 4]].flatMap(([y, n]) => Array.from({ length: n }, (_, i) => [1.98 + (i - (n - 1) / 2) * .212, .62 + y])), NR = r => FOLGE[Math.max(0, Math.min(16, r))];
  // Hand von DU, das links am Tisch sitzt: Unterarm von links unten bis zum Bildpunkt m
  const arm = (k, m, von = [-160, 900], s = m.ppm / 1500, art = 'halt') => k.draw(c => { const dx = von[0] - m.x, dy = von[1] - m.y, w = Math.atan2(dy, dx), L = Math.hypot(dx, dy), b = 240 * s, a = (art === 'halt' ? 350 : 435) * s;
    c.save(); c.translate(m.x, m.y); c.rotate(w - (art === 'halt' ? 135 : 150) * D); c.scale(-s, s); P.draw(c, 'e7_hand', { wer: 'du14p', art }); c.restore();
    c.save(); c.translate(m.x, m.y); c.rotate(w); if (L > a) { shape(c, poly([[a, -b * .5], [Math.max(L, a + 800 * s), -b * .64], [Math.max(L, a + 800 * s), b * .64], [a, b * .5]]), '#8a7fd6', { lw: 9, shW: 20 }); for (let x = a + 60 * s; x < L; x += 92 * s) line(c, [[x, -b * .42], [x, b * .42]], 20 * s, '#aaa0ea'); } c.restore(); });
  // ... an der Kante des Blattes, das gerade gedreht wird (Stand g, Ende b)
  const hand = (k, g, b) => { const q = Math.min(Math.floor(g + .0001), b - 1), u = cl(g - q), [x, y] = ORT[NR(q)], n = ORT[NR(Math.min(q + 1, b - 1))], v = es((u - .7) / .3), X = mix(x - .095 * Math.cos(u * Math.PI), n[0] - .095, v), Y = mix(y, n[1], v) - .03; arm(k, k.p3(X, Y, .76 + Math.sin(u * Math.PI) * .09)); };
  const ruhe = k => { const m = k.p3(1.53, .37, .75); arm(k, m, [-200, m.y + 130], m.ppm / 1900, 'flach'); };

  // ---------- DU am Kuechentisch ----------
  const RUHT = { L: [-.05, .56, 'relax', 0, 'front', undefined, .66], R: [-.05, .56, 'relax', 0, 'front', undefined, .66] };
  const du = (k, o = {}) => H.sitz(k, 'du14p', H.PL.KN.DU, { arms: RUHT, look: [.2, .7], ...o });
  const nah = (at, g, fn, o = {}) => Z(at, 'KN.du', k => { du(k, { blick: -38, ...fn(k) }); tisch(k, g); }, { scharf: [2, 6], ...o });

  // 1 Nachts, Kueche
  Z(1, 'KN.tot', k => { du(k, { blick: -22 }); tisch(k, 0); }, { mood: 'ruhig', weg: [0, .6, 'lin'] });
  // 2 Siebzehn Zeitungen, alle Vorderseiten oben
  Z([1, 'siebzehn'], 'KN.tisch', k => { tisch(k, 0); ruhe(k); k.sfx('paper', .1, .25); }, { weg: .5, cam: [[0, 960, 600, 1.06], [2, 960, 620, 1.12, 'lin']] });
  // 3 Wegen der Vorderseite
  nah([1, 'Wegen'], 0, k => ({ emo: 'neutral', tilt: [[0, 0], [.35, 0], [.85, 5]], look: [[0, .3, .6], [.4, .3, .6], [.7, -.5, .5]] }), { weg: [0, .3, 'lin'] });
  // 4 Fuenfzehn Knicke
  Z(2, 'KN.tisch', k => { tisch(k, 0); ruhe(k); H.einblend(k, '15', .03, 1.2, { at: [960, 130] }); k.sfx('click', .1, .3); }, { weg: .5, cam: [960, 600, 1.16] });
  // 5 Eine Ecke nah: zigmal glatt gestrichen, der Knick ist noch da
  H.bild([2, 'unten'], k => { H.voll(k, 'e7_zeitung', { x: 480, y: -140, s: 9.4, rot: -3, fein: 1, seite: 'v', glatt: 1 }); H.voll(k, 'e7_hand', { wer: 'du14p', art: 'flach', x: [[0, 800], [.2, 800], [.75, 1120]], y: [[0, 640], [.2, 640], [.75, 800]], s: .95 }); k.sfx('swish', .3, .12); }, { grund: TUCH, off: .12 });
  // 6 Der Schulzettel aus Kapitel 06
  H.bild(3, k => { H.voll(k, 'e7_schulzettel', { seite: 'v', ecke: 1, x: 960, y: 540, s: [[0, 1.2], [1.3, 1.26, 'lin']], rot: -4 }); }, { grund: 'creme' });
  // 7 Dreh um. DU nah, Halten
  nah([3, 'Dreh'], 0, k => ({ emo: 'neutral', look: [[0, .2, .8], [.4, .2, .8], [.75, .3, .35]], noblink: true }), { weg: .4, cam: [900, 500, 1.18] });
  // 8 Die erste geknickte wird umgedreht
  Z(4, 'KN.ueber', k => { const g = es((k.t - .3) / .75); tisch(k, g); ueber(k, g); k.sfx('paper', .35, .4); }, { weg: [0, .3, 'lin'], cam: [1120, 600, 1.2] });
  // 9 Rueckseite, Blick wandert nach unten
  H.bild([4, 'Ganz'], k => { H.voll(k, 'e7_rueckseite', { alt: 'aus', neu: 'leicht', ecke: 1, y: 520, rot: -2, schwenk: [[0, 900], [.25, 900], [1.7, 0]] }); }, { grund: TUCH });
  // 10 aus -> leicht, nur Bleistift auf Papier
  H.bild([4, 'Berichtigung'], k => { const a = 1.43, b = 1.78; H.voll(k, 'e7_rueckseite', { alt: 'aus', neu: 'leicht', ecke: 1, y: 520, s: [[0, 1], [3, 1.05, 'lin']], rot: -2, strich: [[0, 0], [a, 0], [a + .3, 1, 'lin']], rein: [[0, 0], [b, 0], [b + .25, 1, 'lin']] }); k.sfx('swish', a, .15); }, { grund: TUCH });
  // 11 DUs Lippen lesen mit
  nah([4, 'leicht'], 1, k => ({ look: [.25, .75], talk: [[0, 0], [.12, .45], [.24, .1], [.36, .35], [.5, 0]], noblink: true }), { off: .22, weg: [.3, .6, 'lin'], cam: [900, 500, 1.1] });
  // 12 Dieselbe Schrift
  H.bild(5, k => { H.voll(k, 'e7_rueckseite', { alt: 'aus', neu: 'leicht', strich: 1, rein: 1, stift: 0, x: 960, y: 760, s: .86, rot: 1.5 }); H.voll(k, 'e7_schulzettel', { seite: 'v', ecke: 1, x: [[0, 1500], [.15, 1500], [.75, 960, 'out']], y: [[0, -200], [.15, -200], [.75, 262, 'out']], s: .84, rot: [[0, 9], [.75, -3]] }); k.sfx('paper', .2, .3); }, { grund: TUCH });
  // 13 Zeitung um Zeitung
  Z(6, 'KN.tisch', k => { const g = stufen(k.t, 1, 5, .1, k.d); tisch(k, g); hand(k, g, 5); for (let i = 0; i < 4; i++) k.sfx('paper', .12 + i * (k.d - .1) / 4, .22); }, { weg: .5, mood: 'neugierig', cam: [960, 590, 1.04] });
  // 14 schneller, DU liest mit
  Z([6, 'Spät'], 'KN.du', k => { const g = stufen(k.t, 5, 8, 0, k.d), q = Math.sin((g % 1) * Math.PI); du(k, { blick: -30, look: [[0, .3, .8], [.8, .3, .8], [1.1, .55, .7]], arms: { L: [-.05, .56, 'relax', 0, 'front', undefined, .66], R: [.12, .5 - .16 * q, 'grip', 0, 'front', undefined, .85] }, emo: 'neutral', noblink: true }); tisch(k, g); k.sfx('paper', .1, .25); k.sfx('paper', .9, .25); }, { scharf: [2, 6], weg: [.2, .5, 'lin'], cam: [980, 540, 1.02] });
  // 15 Zwei Reihen liegen schon
  Z([6, 'Weg'], 'KN.tisch', k => { const g = stufen(k.t, 8, 11, 0, k.d); tisch(k, g); hand(k, g, 11); k.sfx('paper', .1, .22); k.sfx('paper', .7, .22); }, { off: -.35, weg: .5, cam: [960, 660, 1.16] });
  // 16 drauf -> gelaunt: beide Woerter stehen je 1,2 s frei
  H.bild([6, 'Drauf'], k => { H.voll(k, 'e7_rueckseite', { alt: 'drauf', neu: 'gelaunt', ecke: 1, y: 520, rot: 2, strich: [[0, 0], [1.2, 0], [1.4, 1, 'lin']], rein: [[0, 0], [1.4, 0], [1.6, 1, 'lin']], stift: 0 }); k.sfx('paper', .05, .3); }, { grund: TUCH, off: -.85 });
  // 17 Sechzehn Rueckseiten liegen da
  Z([6, 'Sechzehn'], 'KN.tisch', k => { tisch(k, 16); ruhe(k); H.einblend(k, '16', .03, 1.2, { at: [960, 130] }); }, { off: .2, weg: .5, cam: [960, 600, 1.1] });

  // ---------- Was Jule getan hat ----------
  // 18 Zwoelf Matten auf einem Fahrrad, sie kommt schraeg auf uns zu
  const fahren = (k, t, x0, y0, ab = 0, o = {}) => { H.uhr(k, [62.1, -1.5, 14.18], 7, 0, 1.42, { art: 'zeiger' }); return radlerin(k, [x0 - t * .55, y0 - t * .56, 0], -122, (ab + t) * 3.4, Math.sin((ab + t) * 2.6), o); }; // Turmuhr sieben
  Z(7, 'ST.d_lang', k => { fahren(k, k.t, 1.7, 2.7); k.sfx('squeak', .3, .14); k.sfx('squeak', 1.35, .12); }, { tint: FRUEH, mood: 'traurig', weg: 0, cam: [[0, 1040, 520, 1.12], [2.2, 1180, 540, 1.12, 'lin']] });
  // 19 Die letzte Matte gerade ruecken, glatt klopfen
  Z([7, 'Zwölf'], 'K7.busch', k => { const a = .85, b = 1.45, u = es((k.t - .15) / .55), auf = [.42, .5, 'open', 0, 'front', undefined, .72], ab = [.42, .74, 'open', 0, 'front', undefined, .72], R = [.2, .8, 'relax', 0, 'front', undefined, .4];
    k.prop('e7c_rueckseite_reihen', { welt: [-.25, .75, 0], u, schatten: 0 }); jule(k, 'matten', [1.72, .3, 0], 200, { legs: 'crouch', tiefe: -.5, emo: 'tired', lean: 8, look: [.2, .8], arms: [[0, { L: ab, R }], [a - .42, { L: auf, R }], [a, { L: ab, R }], [b - .3, { L: auf, R }], [b, { L: ab, R }]] }); k.sfx('thud', a, .15); k.sfx('thud', b, .12); }, { tint: BUSCH, weg: [0, .5, 'lin'], cam: [1090, 640, 1.2] });
  // 20 Das Bild aus 01: Jule gaehnt
  const GAEHNT = v => ({ mundteil: c => { if (v > .05) { shape(c, ell(0, 6 + 14 * v, 15 + 15 * v, 8 + 32 * v), '#6d1036', { lw: 8, sh: false }); H.fl(c, ell(0, 10 + 32 * v, 13 + 6 * v, 9 * v), '#ff6f91'); } } });
  const gaehn = (t, t0) => es((t - t0) / .45) * (1 - es((t - t0 - 1.6) / .5));
  const klasse = (k, v) => { H.uhr(k, [-2.1, 3.42, 2.32], 7, 59, .29, { art: 'wand' }); H.sitz(k, 'du14', { ...H.PL.KL.DU, welt: [-.62, .62, 0] }, { blick: -150, kopf: -35, look: [-.6, -.1] }); return jule(k, 'matten', [.56, .62, 0], -90, { legs: 'sit', seat: 150, emo: 'sleep', sp: GAEHNT(v), noblink: true, tilt: -5 * v, arms: { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [.34, .02, 'fist', 0, 'front', undefined, .55] }, extra: { fussel: 1 } }); };
  Z([7, '=Eine'], 'KL.e2k6', k => { klasse(k, gaehn(k.t, .9)); }, { tint: NACHT, weg: .5, cam: [990, 520, 1.01] });
  // 21 Weiter gefasst: DU guckt aus dem Fenster
  Z([7, 'gähnt'], 'KL.e2k1', k => { klasse(k, gaehn(k.t, -.8)); }, { tint: NACHT, weg: [.45, .7, 'lin'], cam: [960, 520, 1.01] });
  // 22 Der elfte Sack Kohle kommt durchs Fenster, zehn stehen schon draussen
  const SACK = 1.2, haufen = k => { for (const z of [.72, .36]) for (let i = 0; i < 5; i++) k.prop('e7_kohlensack', { welt: [-1.86 + i * .4 + (z > .5 ? .14 : 0), 6.95 - (z > .5 ? 0 : .25), z], s: SACK, schatten: 0 }); }; // zwei Reihen zu fuenf, der Zaun verdeckt ihren Fuss
  Z(8, 'TO.d_stube', k => { const u = es((k.t - .2) / 1.1), x = -.78, y = 7.75 - .4 * u; jule(k, 'kohle', [-1.6 + .12 * u, 7.95, .3], -72, { emo: 'strain', lean: 10, noblink: true, arms: { L: [.1, .4, 'open', 0, 'front', undefined, .9], R: [.1, .4, 'open', 0, 'front', undefined, .9] }, look: [.5, .5], extra: { kohle: 1 } }); k.prop('e7_kohlensack', { welt: [x, y, 1.06], s: SACK, rot: 7 * Math.sin(u * 9) * (1 - u) + 5 * u, schatten: 0 }); haufen(k); k.sfx('creak', .2, .35); }, { tint: NACHT, weg: [0, .4, 'lin'], cam: [880, 560, 1.04] });
  // 23 Alle elf draussen, sie setzt sich kurz darauf
  Z([8, 'Wohnzimmerfenster'], 'TO.d_stube', k => { haufen(k); k.prop('e7_kohlensack', { welt: [-.18, 6.85, 1.06], s: SACK, schatten: 0 }); jule(k, 'kohle', [-.75, 6.7, 0], -80, { legs: 'sit', seat: H.sitzhoehe('jule14z', 1.1), dangle: true, emo: 'tired', lean: 4, look: [[0, 0, .3], [.3, 0, .3], [.8, 0, .9]], arms: { L: [.02, .66, 'relax', 0, 'front', undefined, .5], R: [.02, .66, 'relax', 0, 'front', undefined, .5] }, extra: { kohle: 1 } }); k.sfx('thud', .1, .2); }, { tint: NACHT, weg: [.6, .9, 'lin'], cam: [990, 545, 1.06] });
  // 24 Rathausdach: Opa schaut in die Sterne, Jule schlaeft an seiner Schulter, jeder unter einer Decke
  Z([8, 'Zwei'], 'MA.a_dach', k => {
    k.draw(c => { for (let i = 0; i < 46; i++) { const x = rnd(i + 3) * 1920, y = rnd(i * 3 + 8) * 430, g = 2 + rnd(i + 40) * 3.2; c.globalAlpha = .55 + .35 * Math.sin(k.t * 1.3 + i); c.fillStyle = '#f2f4ff'; c.beginPath(); c.arc(x, y, g, 0, 7); c.fill(); } });
    const decke = (y, f) => k.prop('e7_decke', { welt: [-16.02, y, 8.6], tiefe: -.7, art: 'ueber', f, s: .82, schatten: 0 });
    H.A(k, 'opasteht', [-16.2, -1.95, 8.62], -46, { legs: 'sit', seat: H.sitzhoehe('opasteht', .2), emo: 'smile', look: [0, -.5], arms: H.BEIDE(.6, .4) }); jule(k, 'rathaus', [-16.2, -1.16, 8.62], -52, { legs: 'sit', seat: H.sitzhoehe('jule14z', .12), tiefe: -.6, emo: 'sleep', tilt: -20, noblink: true, arms: H.BEIDE(.6, .4) });
    decke(-2.02, '#c9553a'); decke(-1.08, '#3f6fae'); k.sfx('wind', .1, .3); }, { tint: NACHT, weg: [.3, .8, 'lin'], cam: [960, 640, 1.2] });
  // 25 Mitten in der Fahrt bleibt das Bild stehen: Rad, Matten, Jule und Kamera halten im selben Moment an
  Z(9, 'ST.d_lang', k => { const st = .95; fahren(k, Math.min(k.t, st), .75, 2.7, 2.07); k.sfx('squeak', .2, .14); }, { off: -.55, tint: FRUEH, weg: 0, cam: [[0, 1080, 560, 1.17], [.95, 1140, 560, 1.17, 'lin']] });
  // 26 DU hoert sich selbst zu
  nah(9, 16, k => ({ emo: [[0, 'neutral'], [.35, 'sad']], look: [[0, .2, .5], [.5, .1, .15]], noblink: true }), { off: 1.55, weg: .5, cam: [900, 500, 1.18] });

  // ---------- Die letzte ----------
  Z(10, 'KN.tisch', k => { tisch(k, 16); ruhe(k); }, { weg: .5, mood: 'pause', cam: [[0, 1040, 660, 1.1], [1.9, 1090, 700, 1.2, 'lin']] });
  // 28 Vorne steht der Satz mit Jule
  const SATZ = ['Jule', 'kann', 'mir', 'ab', 'heute', 'wirklich', 'gestohlen', 'bleiben'];
  H.bild([10, 'Vorne'], k => { H.voll(k, 'e7_zeitung', { fein: 1, seite: 'v', satz: SATZ, hand: 'DU', fest: 1, x: 1090, y: [[0, -285], [1.7, -302, 'lin']], s: 11, rot: -1.5 }); }, { grund: TUCH });
  // 29 DU zoegert, dreht um: die Hand kommt von vorn unten und fasst nur die untere Kante, damit man das Blatt drehen sieht
  Z([10, 'Du'], 'KN.tisch', k => { const u = es((k.t - .48) / .42), h = es((k.t - .05) / .25), [x, y] = ORT[16]; tisch(k, 16 + u); const m = k.p3(x - .085 * Math.cos(u * Math.PI), y - .1 - .07 * (1 - h), .76 + Math.sin(u * Math.PI) * .09); arm(k, m, [m.x - 560, 1330], m.ppm / 1900); k.sfx('paper', .5, .35); }, { off: -.15, weg: .5, cam: [1130, 730, 1.2] });
  // 30 hinter -> zu: "zu" steht 1,3 s frei
  H.bild(11, k => { H.voll(k, 'e7_rueckseite', { alt: 'hinter', neu: 'zu', y: 520, rot: -2, strich: [[0, 0], [.35, 0], [.65, 1, 'lin']], rein: [[0, 0], [.65, 0], [.88, 1, 'lin']] }); k.sfx('swish', .35, .15); }, { grund: TUCH, off: -.29 });
  // 31 DU nah
  nah([11, 'zu'], 17, k => ({ emo: 'sad', look: [.25, .6], noblink: true }), { off: .25, weg: .6, cam: [890, 490, 1.2] });
  // 32 Jule nachts auf dem Hocker: die Zeitung mit dem Satz auf den Knien, der Stapel daneben. 33 Bleistift, sie faengt trotzdem an
  const hocker = (k, hinten, o = {}, spur = 0) => { k.prop('e7_stapel', { welt: [.98, .3, .95], s: .8, n: 40, schatten: .5 }); const m = H.mass('jule14z').U;
    return H.sitz(k, 'jule14z', H.PL.DR.HOCKER, { blick: -122, ...o, extra: { ...DAMALS.hocker, ...(o.extra || {}) }, nah: (c, i) => { c.save(); c.translate(i.hip[0] - 26, i.hip[1] + (hinten ? 44 : 24)); c.rotate(-.05); c.scale(1.6 * m, .85 * m); c.rotate(Math.PI); P.draw(c, 'e7_zeitung', { seite: hinten ? 'h' : 'v', ecke: 0, berichtigt: hinten ? false : undefined }); if (hinten) { const p = []; for (let x = 12; x > mix(4, -39, spur); x -= 1.5) p.push([-x, 66 + 3.2 * Math.sin(x * 1.7)]); if (p.length > 1) line(c, p, 3, F.BLEI); } c.restore(); } }); };
  const HAELT = { L: [.26, .74, 'relax', 0, 'front', undefined, .55], R: [.2, .74, 'relax', 0, 'front', undefined, .55] };
  Z(12, 'DR.hocker', k => { hocker(k, 0, { emo: 'tired', arms: HAELT, look: [[0, -.1, .8], [1.8, .1, .8, 'lin']], noblink: true }); }, { tint: NACHT, weg: [.1, .5, 'lin'] });
  Z([12, 'Satz'], 'DR.hocker', k => { const q = cl(k.t / 1.36); hocker(k, 1, { emo: 'tired', pitch: .1, tilt: -4, arms: { L: [mix(-.3, .1, q), .52 + .014 * Math.sin(k.t * 26), 'grip', 0, 'front', undefined, .66], R: HAELT.R }, hold: { L: H.halt('jule14z', 'e7c_rueckseite_stift', { under: false, s: 1.3 }) }, look: [-.7, 1.7], noblink: true, extra: { stift: 0 } }, q); k.sfx('zip', .4, .1); }, { tint: NACHT, weg: .6, cam: [1180, 600, 1.2] });
  // 34 Schlussbild: DU klein unter der Lampe
  Z([12, 'Vierzigmal'], 'KN.tot', k => { du(k, { noblink: true, look: [.2, .8] }); tisch(k, 17); }, { weg: .15 });

  // DU ueber die Schulter gesehen; der nahe Arm greift nach dem vordersten Blatt (Nr. 13)
  function ueber(k, u) { const v = es((k.t - .05) / .3); du(k, { blick: 6, weich: 2.5, lean: 10, noblink: true, look: [.1, .8], sp: { dims: { arm: [122, 114] } }, arms: { L: [.05, .2, 'relax', 0, 'front', undefined, .5], R: [mix(.02, .1, v), mix(.42, .3, v) - .1 * Math.sin(u * Math.PI), 'grip', 0, 'front', undefined, mix(.7, .93, v)] } }); }
};
