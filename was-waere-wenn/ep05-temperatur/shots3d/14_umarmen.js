// Kapitel 14 "umarmen": die ganze Stadt drueckt DU, nur Papa nicht. Ab Satz 5 kein Gag mehr.
// Wohnzimmer: Achse y -.9, Papa links, DU rechts. Papa bleibt bei x -1.3 stehen, DU kommt bis -.2 (1,1 m).
const F3 = require('../../engine/fahrt'), RIG = require('../../engine/rig');
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { P, shape, line, rr, ell, poly, smooth, rnd, kf, col, shade } = T, D = Math.PI / 180;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, st = u => { u = cl(u); return u * u * (3 - 2 * u); };

  // Arm oder Hand einer schon gezeichneten Figur (mit arme: f.mer) noch einmal genau an derselben Stelle zeichnen, damit sie VOR einer Sache liegt. was: 'arm' | 'hand'; malt in den Bildpunkten von H.imBild
  const MIT = (k, n, welt, blick, o = {}) => { const mer = [], f = H.A(k, n, welt, blick, { ...o, arme: mer }); f.mer = mer; return f; };
  const drueber = (c, f, seiten, was, t) => { const x = f.mer && f.mer[0]; if (!x) return; const alt = c.getTransform(), st0 = RIG.Look.strich, { i, sp } = x, e = sp.e5 || {}, aw = i.B.aw, haut = sp.handschuh || sp.skin; c.setTransform(x.m); RIG.Look.strich = F3.strich(f.s);
    for (const S1 of seiten) { const a = S1 === 'L' ? i.aL : i.aR, si = Math.sin(i.dreh * D), hd = Math.abs(si) > .5 ? Math.sign(si) : a.d * (Math.cos(i.dreh * D) < 0 ? -1 : 1), g = aw / 54 * (sp.handS || 1) * 1.02 * (sp.handschuh ? 1.42 : 1), X = a.h[0] + Math.cos(a.ang) * 16, Y = a.h[1] + Math.sin(a.ang) * 16, F = sp.sleeve || sp.top;
      if (was === 'arm') T.tube(c, a.s, a.k, a.h, aw, F); c.save(); c.translate(X, Y); c.rotate(a.ang - Math.PI / 2); if (was === 'arm' && sp.outfit === 'track') { c.restore(); line(c, [a.s, a.k, a.h], 7, '#ffffff'); c.save(); c.translate(X, Y); c.rotate(a.ang - Math.PI / 2); }
      if (e.bund) P.draw(c, 'e5_arm', { aw, bundF: e.bund }, t); else if (was === 'arm') shape(c, rr(-aw * .54, -22, aw * 1.08, 18, 7), sp.cuff || shade(F, -.12), { lw: 7, shW: 8 }); c.restore();
      RIG.hand(c, a.type, X, Y, a.ang, hd, g, haut);
      if (e.loch && S1 === 'R') { const [x1, y1] = { grip: [14, 26], open: [-5, 56], relax: [3, 42] }[a.type] || [3, 42]; c.save(); c.translate(X, Y); c.rotate(a.ang - Math.PI / 2); c.scale(hd * g, g); c.translate(x1, y1); shape(c, ell(0, -3, 13, 9), shade(haut, -.22), { lw: 0, sh: false }); shape(c, ell(0, 4, 8.5, 10), '#d9b49c', { lw: 4, sh: false }); line(c, [[-3, 8], [3, 8]], 2.4, '#f3dccb'); for (const d of [-1, 1]) line(c, [[d * 11, -4], [d * 14, 3]], 3, shade(haut, -.3)); c.restore(); } }
    RIG.Look.strich = st0; c.setTransform(alt); };

  // ===== Markt =====
  // Schlange von vorn nach hinten in einem weichen S bis zur Baeckerei, damit man die Koepfe einzeln sieht
  const GASSE = [[.1, -4.5], [1.15, -3.4], [1.7, -1.9], [.9, -.2], [-1.5, .6], [-4.0, 1.4], [-5.9, 3.6], [-6.6, 6.2], [-6.1, 8.9]];
  const BOGEN = [[2.3, -5.6], [3.7, -4.9], [5.2, -3.6], [5.9, -1.8], [5.2, -.2], [3.4, .8], [1, 1.6], [-3, 3], [-6, 6]]; // in c2 schwingt sie nach rechts aus, sonst stuende sie hinter den Umarmenden
  // Hoehe des Schnees unter jedem Platz (aus der Tiefe der Fahrten gemessen), sonst stecken die Schuhe im Schnee
  const SCHNEE = new Map([[GASSE, [0, 0, .07, .27, .37, .38, .43, .43, .04, .03, .05, .37, .37, .29, .42]], [BOGEN, [0, .01, .19, .42, .39, .39, .37, .38, .45, .43, .40, .37, .41, .41, .53]]]);
  const auf = (d, G) => { for (let i = 1; i < G.length; i++) { const [a, b] = [G[i - 1], G[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l || i === G.length - 1) return [mix(a[0], b[0], d / l), mix(a[1], b[1], d / l)]; d -= l; } };
  const LEUTE = ['m4', 'verkaeufer', 'm12', 'beckerw', 'polizist', 'm7', 'postbote', 'm16', 'm3', 'm5', 'm14', 'm1', 'm9', 'm10', 'm6'];
  const schlange = (k, o = {}) => { const L = o.leute || LEUTE, G = o.linie || GASSE; // hinten zuerst; alle schauen zum Vordermann, einzelne lehnen sich heraus und zaehlen durch
    for (let i = L.length - 1; i >= (o.ab || 0); i--) { const d = i * 1.1, p = auf(d, G), v = i ? auf(d - 1.1, G) : [-.6, -5.2], s = (rnd(i + 3) - .5) * .24, neu = i % 4 === 2, raus = neu ? (.5 + .5 * Math.sin(k.t * 1.7 + i)) : 0;
      const f = H.A(k, L[i], [p[0] + s, p[1], SCHNEE.get(G)[i]], Math.atan2(v[1] - p[1], v[0] - p[0]) / D, { arms: i % 5 === 1 ? H.ACHSEL : i % 7 === 5 ? 'hips' : 'down', look: neu ? [.7, 0] : [0, 0], lean: raus * 7 + Math.sin(k.t * 1.6 + i * 2.1) * 1.6, tilt: neu ? raus * 6 : 0 }); if (i < 7) H.atem(k, f); } };
  const reihe = (k, o = {}) => schlange(k, { linie: BOGEN, ...o });
  const OFFEN = { L: [.06, .42, 'open', 0, 'front', undefined, .85], R: [.06, .42, 'open', 0, 'front', undefined, .85] };
  // Umarmung: a = wer drueckt. seite 1 = DU rechts im Bild, -1 = DU links
  const druck = (k, a, b = {}, o = {}) => H.umarmung(k, { emo: 'happy', ...a }, { n: 'du13', wert: 37, emo: 'deadpan', noblink: true, ...b }, o.u === undefined ? [[0, .82], [.26, 1, 'out']] : o.u, { mitte: [-.1, -5.5, 0], achse: o.seite === -1 ? 140 : -40, vorher: OFFEN, ...o });
  const plopp = k => k.sfx('pop', .02, .2);
  const anHand = (k, f, seite, name, o = {}) => H.imBild(k, f.mitte || f.welt, c => { const h = f['hand' + seite], s = f.ppm / 400 * (o.s || 1); c.translate(h[0] + (o.dx || 0) * s, h[1] + (o.dy || 0) * s); c.rotate((o.rot || 0) * D); c.scale(s, s); P.draw(c, name, o, k.t); }, { tiefe: o.tiefe === undefined ? -.55 : o.tiefe });

  H.S(1, 'markt.c1', k => { schlange(k); druck(k, { n: 'mann' }, {}, { mitte: [-1.0, -5.0, 0], achse: 45 }); }, { weg: [0, .5, 'lin'], mood: 'froehlich' });
  const quer = (m, d, w = -40) => [m[0] + Math.cos(w * D) * d, m[1] + Math.sin(w * D) * d, 0];
  H.S([1, 'ganze'], 'markt.c2', k => { plopp(k); reihe(k); const M = [-.22, -4.78, 0], um = { L: [-.5, .4, 'relax', 0, 'front', undefined, .64], R: [.3, .4, 'relax', 0, 'front', undefined, .76] }; // hebt ihn an den Beinen hoch, DU laesst alles haengen
    const a = MIT(k, 'brandt', quer(M, -.4), -58, { emo: 'proud', arms: um, noblink: true, look: [0, 0], lean: [[0, 4], [.3, -5, 'out']] }), hoch = [[0, -30], [.3, -200, 'back']];
    H.A(k, 'du13', quer(M, .3), 170, { wert: 37, emo: 'deadpan', noblink: true, arms: 'down', tilt: 4, dy: hoch, tiefe: -.12 }); H.imBild(k, M, c => drueber(c, a, [a.nah], 'arm', k.t), { tiefe: -.5 }); }, { weg: .5 });
  H.S([1, 'dich'], 'markt.c2', k => { plopp(k); reihe(k); const M = [-.55, -6.2, 0], mer = []; // sie misst dabei: Spitze an DUs Lippen, Faust um das Gehaeuse
    const p = H.umarmung(k, { n: 'aerztin', emo: 'neutral', arme: mer, arms: { L: [.05, .5, 'relax', 0, 'front', undefined, .7], R: [.1, .2, 'grip', 0, 'front', undefined, .6] }, look: [0, .3], tilt: 4, lean: 2 }, { n: 'du13', wert: 37, emo: 'deadpan', noblink: true, look: [.2, .7] }, 1, { mitte: M, achse: 140, zu: .8 }), f = p.a; f.mer = mer;
    H.imBild(k, M, c => { const h = f.handR, m = [p.b.head[0] + .5 * p.b.r, p.b.head[1] + .56 * p.b.r], w = Math.atan2(m[1] - h[1], m[0] - h[0]), s = f.ppm / 400 * .3; c.save(); c.translate(m[0] - Math.cos(w) * 228 * s, m[1] - Math.sin(w) * 228 * s); c.rotate(w - Math.PI / 2); c.scale(s, s); P.draw(c, 'e5_thermo', { messen: 1, wert: 37 }, k.t); c.restore(); drueber(c, f, ['R'], 'hand', k.t); }, { tiefe: -.6 }); }, { weg: .15 });
  const TH = { p: 'e5_thermo', s: .36, wert: 37 };
  H.S([1, 'Also'], 'markt.c2', k => { // Raedchen steht auf 37, das Geraet wandert in die Bauchtasche. Hinten geht der Busfahrer einfach weiter
    reihe(k); H.gang(k, 'busfahrer', [.35, -5.6], [1.7, -5.2], 0, 1.5, { emo: 'tired', arms: 'down', legs: 'walk' });
    H.A(k, 'du13', [-.72, -6.3, 0], -112, { wert: 37, noblink: true, emo: 'deadpan', look: [[0, .1, .8], [.75, .1, .8], [.95, 0, 0]], arms: [[0, H.HALTEN('R', .3)], [.55, { L: [.18, .93, 'relax'], R: [-.12, .74, 'fist', 0, 'front', undefined, .4] }]], hold: [[0, { R: TH }], [.85, {}]] }); }, { weg: .5, scharf: [3.2, 4] });
  H.S([1, 'gar'], 'markt.c2', k => { k.sfx('pop', .42, .2); reihe(k); druck(k, { n: 'busfahrer', emo: 'tired' }, {}, { seite: -1, u: [[0, -.3], [.42, 1, 'out']], zu: .56, mitte: [-.2, -5.6, 0] }); }, { weg: .85 });
  H.S([1, 'Siebenunddreißig'], 'markt.c2', k => { H.handruecken(k, { wer: 'du', wert: 37, x: 980, y: [[0, 760], [.3, 620, 'out'], [1.4, 606, 'lin']], rot: [[0, 4], [.3, 0, 'out'], [1.4, -1.5, 'lin']], hoch: 760, seite: 'R' }); }, { weg: .5, scharf: [.5, 9] });
  H.S([1, 'Die', 2], 'markt.c1', k => { schlange(k); druck(k, { n: 'postbote' }, {}, { mitte: [-1.0, -5.0, 0], achse: 45 }); }, { weg: [1, .55, 'lin'], cam: [[0, 960, 540, 1.02], [2.0, 1000, 520, 1.18, 'io']] });
  const EIS = (k, n, o) => { plopp(k); reihe(k, { leute: LEUTE.map(x => x === 'verkaeufer' ? 'm8' : x) }); druck(k, { n, emo: 'joy', ...o }, {}, { seite: -1, zu: .58, mitte: [-.5, -6.3, 0] }); };
  H.S([1, 'Der'], 'markt.c2', k => EIS(k, 'verkaeufer'), { weg: .3 });
  H.S([1, 'stellt'], 'markt.c2', k => { plopp(k); reihe(k); const O = [-.35, -4.5, 0]; H.A(k, 'frau', [.95, -4.35, 0], 192, { emo: 'happy', lean: 8, arms: { L: [.3, .4, 'open', 0, 'front', undefined, .6], R: [.3, .4, 'open', 0, 'front', undefined, .6] } });
    const f = MIT(k, 'du13', O, -40, { wert: 37, legs: 'kneel', emo: 'deadpan', noblink: true, look: [-.2, 0], arms: H.BEIDE(.42, .92, 'open'), tiefe: 0 });
    k.prop('dog', { welt: quer(O, .3), mode: 'jump', flip: true, s: 1.1, rot: [[0, 54], [.54, 60]], dy: -70, tiefe: -.2 }); H.imBild(k, O, c => drueber(c, f, [f.nah], 'arm', k.t), { tiefe: -.6 }); }, { weg: .5 });
  H.S([1, 'zweimal'], 'markt.c2', k => EIS(k, 'verkaeuferb', { emo: 'smug', kopf: 42, look: [[0, -.6, .2], [.3, -.6, .2], [.42, .3, 0]], noblink: true }), { weg: .3 });

  // ===== Wohnzimmer =====
  const Y = -.9, PX = -1.3, DX = -.2;
  const NAH = { L: [.12, .52, 'grip', 0, 'front', undefined, .36], R: [.12, .52, 'grip', 0, 'front', undefined, .36] }; // Haende tief vor dem Bauch, damit zwischen Papas Fingerkuppe und DUs Gesicht Luft bleibt
  const papa = (k, x, o = {}) => MIT(k, 'papal', [x, Y, 0], 0, { arms: NAH, look: [0, .35], emo: 'neutral', ...o });
  const du = (k, x, o = {}) => MIT(k, 'du13', Array.isArray(x) ? x.map(([t, v, e]) => [t, v, Y, 0, e || 'io']) : [x, Y, 0], 180, { wert: 37, arms: H.HALT(.62, .3), look: [0, .3], emo: 'neutral', tiefe: -.12, ...o });
  // DUs hintere Lakenecke endet an seiner vorderen Faust, sonst laeuft ein weisser Keil ueber seinen Unterarm; der Arm liegt ganz ueber dem Tuch
  const tuch = (k, a, b, stufe = 1.1, o = {}) => { const n = b.nah || 'R', h = b['hand' + n]; H.laken(k, a, { ...b, [n === 'L' ? 'handR' : 'handL']: [h[0] - 4 * b.s, h[1] - .07 * b.ppm] }, stufe, { abdruck: 1, ...o }); H.imBild(k, b.welt, c => drueber(c, b, [n], 'arm', k.t), { tiefe: -.5 }); };

  const RAND_P = [PX - .02, -.8, 0], RAND_D = [-.06, -.66, 0], VORN = { L: [.2, .4, 'grip', 0, 'front', undefined, .55], R: [.2, .4, 'grip', 0, 'front', undefined, .55] };
  const VORN_D = { L: [.2, .62, 'grip', 0, 'front', undefined, .55], R: [.2, .62, 'grip', 0, 'front', undefined, .55] }; // DU von vorn: Unterarme tiefer, sonst knickt der Ellbogen zu einer Kerbe
  const stueck = (k, f, seiten, o = {}) => H.imBild(k, f.welt, c => { const s = f.ppm / 400, L = seiten.map(n => f['hand' + n]), x = L.reduce((q, h) => q + h[0], 0) / L.length, y = L.reduce((q, h) => q + h[1], 0) / L.length, b = L.length > 1 ? Math.max(150, Math.abs(L[0][0] - L[1][0]) / s + 96) : 118; c.save(); c.translate(x, y - 6 * s); c.scale(s, s); P.draw(c, 'e5_laken', { art: 'haelt', br: b, ho: 290, abdruck: o.abdruck, druckS: .9 }, k.t); c.restore(); drueber(c, f, seiten, 'hand', k.t); }, { tiefe: -.4 });

  H.S(2, 'wohn.a1', k => { H.gang(k, 'papal', [-3.7, -.42], [-2.95, -.45], .1, 1.5); H.haengt(k, 'e5_laken', [-2.55, -1.98, 1.0], { br: 400, ho: 320, abdruck: 1, druckS: 1 }); H.A(k, 'du13', [.75, -.75, 0], 212, { wert: 37, arms: 'down', look: [0, 0] }); }, { weg: [.4, 0, 'lin'], mood: 'ruhig' });
  H.S([2, 'Auf'], 'wohn.a4', k => { H.A(k, 'papal', [-3.1, -.42, 0], -58, { look: [-.35, .8], tilt: 3 }); H.haengt(k, 'e5_laken', [-2.15, -1.8, 1.1], { br: 380, ho: 330, abdruck: 1, druckS: 1.05 }); }, { weg: .5, cam: [[0, 900, 560, 1.05], [1.9, 850, 575, 1.12, 'lin']] });
  H.S(3, 'wohn.a4', k => { const f = MIT(k, 'papal', [-1.95, -.95, 0], -22, { arms: H.FASST, tilt: 6, look: [0, .7], noblink: true }); stueck(k, f, ['L', 'R'], { abdruck: 1 }); }, { weg: .5 });
  H.S(4, 'wohn.a7', k => { du(k, [[0, .95], [.75, .95], [1.3, .55]], { zahl: 'R', emo: [[0, 'neutral'], [.35, 'happy']], legs: [[0, 'stand'], [.75, 'walk']], look: [[0, -.1, .7], [.5, -.1, .7], [.68, 0, 0]], arms: [[0, { L: [.18, .93, 'relax'], R: [.1, .22, 'open', 0, 'front', undefined, .5] }], [.72, H.HALT(.55, .3)]] }); }, { weg: .5, cam: [900, 560, 1.15] }); // schaut auf seine 37 und geht los
  H.S([4, 'Vier'], 'wohn.a5', k => { H.falten(k, [k.w('Vier'), k.w('Drei'), k.w('Zwei')], { bis: 2, mitte: [-.4, Y, 0], papa: { n: 'papal' }, du: { n: 'du13', wert: 37, emo: 'happy' } }); }, { weg: .5 });
  H.S(5, 'wohn.a6', k => { k.sfx('thud', .5, .12); const a = papa(k, PX, { noblink: true, look: [[0, 0, .35], [.5, 0, .35], [.7, 0, .9]] }), b = du(k, [[0, .5], [.12, .5], [.5, DX]], { noblink: true, blick: [[0, 180], [.25, 180], [.5, 172]], kopf: [[0, 0], [.2, 0], [.45, 28]], legs: [[0, 'walk'], [.5, 'stand']], emo: [[0, 'happy'], [.9, 'neutral']] }); tuch(k, a, b, kf([[0, 2], [.12, 2], [.5, 1.1]], k.t)); }, { weg: [0, .5, 'lin'] });
  // Schulterblicke: Der Hintere haelt sein Ende vor sich, das gefaltete Tuch haengt an seinen Haenden herunter. Der Vordere steht am Bildrand (0,2 m versetzt, damit das Gesicht frei bleibt)
  const aufDu = (k, od = {}, op = {}) => { const eineH = od.eine, { eine: _, ...r } = od, b = du(k, DX, { arms: VORN_D, ...r }); stueck(k, b, eineH ? ['L'] : ['L', 'R'], { abdruck: 1 }); const a = H.A(k, 'papal', RAND_P, 0, { arms: VORN, look: [0, 0], weich: 2.5, ...op }); return [a, b]; };
  const aufPapa = (k, op = {}, od = {}) => { const eineH = op.eine, { eine: _, ...r } = op, a = papa(k, PX, { arms: VORN, ...r }); stueck(k, a, eineH ? ['L'] : ['L', 'R']); if (od === null) return [a]; const b = H.A(k, 'du13', od.welt || RAND_D, 180, { wert: 37, arms: VORN, look: [0, .1], weich: 2.5, ...od }); return [a, b]; };
  // Zange: haengt erst an der Huefte, geht mit "streckt" nach vorn, schnappt auf "Grillzange" einmal
  const HUEFT = { L: [.3, .52, 'grip', 0, 'front', undefined, .45], R: [.1, .8, 'grip', 0, 'front', undefined, .3] }, MITZ = { L: [.3, .52, 'grip', 0, 'front', undefined, .45], R: [-.05, .5, 'grip', 0, 'front', undefined, .8] };
  H.S([5, 'streckt'], 'wohn.a8', k => { const z = k.w('Grillzange'), rot = [[0, -8], [.12, -8], [z, -74, 'out']], auf = kf([[0, .12], [.2, .12], [z, .36], [z + .1, .08], [z + .3, .3]], k.t); k.sfx('click', z + .08, .3); aufPapa(k, { eine: 1, look: [[0, .2, .8], [z, .2, .5], [z + .35, .1, 0]], arms: [[0, HUEFT], [.12, MITZ]], hold: { R: { p: 'e5_zange', s: 1.45, rot, auf, x: 4, y: 34 } }, noblink: true }, { arms: 'down', welt: [.03, -.5, 0] }); }, { weg: .5, cam: [850, 560, 1.12] });
  const ZEIGT = { L: [.14, .44, 'grip', 0, 'front', undefined, .5], R: [.62, -.12, 'open', 0, 'front', undefined, .35] };
  H.S(6, 'wohn.a7', k => { aufDu(k, { eine: 1, zahl: 'R', look: [[0, 0, .2], [.4, 0, 0]], arms: [[0, VORN_D], [.05, ZEIGT]] }); }, { weg: .5, cam: [930, 530, 1.12] });
  H.S(7, 'wohn.a8', k => { aufPapa(k, { noblink: true, look: [[0, .3, .5], [.75, .3, .5], [.95, .1, .9]] }, { arms: { L: [.2, .4, 'grip', 0, 'front', undefined, .55], R: [.1, -.02, 'open', 0, 'front', undefined, .8] }, zahl: 'R', weich: 1 }); }, { weg: .5, cam: [850, 540, 1.16] });
  H.S(8, 'wohn.a6', k => { const a = papa(k, PX, { look: [0, .5] }), b = du(k, DX, { look: [0, .7], blick: 172, kopf: 28 }); tuch(k, a, b, 1.1); }, { weg: [.5, 1, 'lin'] });
  H.S([8, 'Sogar'], 'wohn.a7', k => { const t = k.w('Du'); aufDu(k, { emo: [[0, 'neutral'], [t, 'sad']], noblink: true, look: [[0, 0, .8], [t - .1, 0, .8], [t + .1, 0, 0]] }); }, { weg: .5, cam: [[0, 860, 480, 1.3], [1.9, 860, 470, 1.4, 'lin']] });
  H.S(9, 'wohn.a8', k => { aufPapa(k, { look: [.1, 0], noblink: true }, null); }, { weg: .5, cam: [[0, 980, 410, 1.72], [1.1, 980, 404, 1.78, 'lin']] }); // ganz nah, ohne DU im Anschnitt
  H.S(10, 'wohn.a7', k => { aufDu(k, { emo: 'neutral', noblink: true, look: [0, 0], tilt: [[0, 0], [.5, 4]] }); }, { weg: .5, cam: [900, 500, 1.18] });
  H.S(11, 'wohn.a8', k => { aufPapa(k, { look: [[0, .1, .2], [.12, .1, .2], [.35, 0, 1.9]], pitch: [[.12, 0], [.45, .9]], tilt: [[.12, 0], [.45, 5]], noblink: true }); }, { weg: .5, cam: [[0, 930, 545, 1.0], [1.6, 925, 545, 1.04, 'lin']], mood: 'keine' });
  // seine Hand: Handschuh, Loch, er dreht sie einmal um
  H.S([11, 'Wort'], 'wohn.a6', k => { H.handruecken(k, { wer: 'papa', handschuh: 1, loch: 1, seite: 'R', aermel: '#a8442f', x: 1130, y: [[0, 650], [1.9, 625, 'lin']], rot: [[0, 9], [1.9, 5, 'lin']], hoch: 740, dreh: kf([[0, 1], [.5, 1], [1.15, -1]], k.t), zahl: false }); }, { weg: .5, scharf: [.5, 8] });
  // dasselbe wie in Kapitel 02, naeher: Das Baby schaut an Mama vorbei auf die drei Jacken. Papa steht zurueckgelehnt links ausserhalb: nur Jacke, Aermel und ein Handschuh ragen herein, der Kopf nie
  H.S(12, 'alt.st2', k => { const J = { L: [0, .3, 'relax', 0, 'front', undefined, .9], R: [.1, .93, 'relax'] }; H.A(k, 'papa3b', [[0, .48, .05], [.4, .47, .08], [1.2, .43, .2], [2.4, .43, .2]], -20, { lean: -24, tilt: -62, arms: J, noblink: true }); H.imSitz(k, 'e5_hochstuhl', 'du1h', [1.62, -.12], [[0, 208], [2, 212]], { look: [-.3, -.1], emo: 'curious' }); H.A(k, 'mama0', [2.32, -.02, 0], 190, { emo: [[0, 'joy'], [k.w('Kalt') + .2, 'neutral']], lean: 8, arms: H.BITTE }); }, { weg: [0, .6, 'lin'], tint: '#fff0d2', trans: ['dissolve', .3], cam: [960, 530, 1.04] });
  H.S([12, 'Kalt'], 'wohn.a7', k => { aufDu(k, { emo: 'sad', noblink: true, look: [[0, 0, 0], [.35, 0, 0], [.6, 0, .9]] }); }, { weg: .5, off: .72, cam: [860, 470, 1.42] });
  // Das Laken faellt auf DUs Seite: haengt danach von Papas Haenden und liegt vor DUs Fuessen
  const fallTuch = (k, a, b, u) => H.imBild(k, [(PX + DX) / 2, Y, 0], (c, p) => {
    const m = (a.ppm + b.ppm) / 2, U = m / 400, bo = Math.max(a.y, b.y), A = a.handL, A2 = [a.handR[0], Math.min(a.handR[1], A[1] - .06 * m)], B0 = b.handR, n = 20, E = [mix(B0[0], b.x - .34 * m, st(u)), mix(B0[1], bo - .02 * m, u * u)], naht = [], saum = [], fern = [];
    const C = [mix((A[0] + B0[0]) / 2, A[0] + .02 * m, st(u)), mix((A[1] + B0[1]) / 2 + .24 * m, bo + .12 * m, st(u))], bz = (P0, P1, P2, v) => (1 - v) * (1 - v) * P0 + 2 * v * (1 - v) * P1 + v * v * P2, dr = .5 * m;
    for (let i = 0; i <= n; i++) { const v = i / n, x = bz(A[0] + 10 * U, C[0], E[0], v), y = Math.min(bo - .015 * m, bz(A[1], C[1], E[1], v)), y1 = y + dr * (.72 + .28 * Math.sin(v * 3.1)), lie = Math.max(0, y1 - bo) / dr; naht.push([x, y + Math.sin(k.t * 1.7 + v * 7) * .006 * m * (1 - v)]); saum.push([x + (lie * .1 - .02 + Math.sin(v * 15) * .012) * m, Math.min(y1, bo + .02 * m + lie * .11 * m)]); fern.push([x + mix(A2[0] - A[0], .02 * m, v), y - mix(A[1] - A2[1], .05 * m, v)]); }
    const LK = '#fbf7ec', SB = '#7fb2dd', tuchF = poly([...naht, ...saum.slice().reverse()]);
    shape(c, poly([...fern, ...naht.slice().reverse()]), shade(LK, -.07), { lw: 8 * U, shW: 12 * U }); shape(c, tuchF, LK, { lw: 8 * U, shW: 26 * U });
    c.save(); c.beginPath(); tuchF(c); c.clip(); for (const v of [.8, .9]) line(c, naht.map((q, i) => [mix(q[0], saum[i][0], v), mix(q[1], saum[i][1], v)]), 12 * U, SB); for (const i of [4, 8, 12, 16]) line(c, [naht[i], saum[i]], 8 * U, 'rgba(110,115,160,.2)');
    const i = 15; c.translate(mix(naht[i][0], saum[i][0], .45), mix(naht[i][1], saum[i][1], .45)); c.rotate(.3 + u * .7); c.scale(1.05 * U, 1.05 * U * mix(1, .5, u)); P.draw(c, 'e5_abdruck', {}, 0); c.restore();
    drueber(c, a, ['R', 'L'], 'hand', k.t); }, { tiefe: -.45 });
  H.S(13, 'wohn.a5', k => { const t = k.w('los'); k.sfx('flap', t + .5, .15); 
    const a = papa(k, PX, { look: [[0, 0, .1], [t + .7, 0, .1], [t + 1.0, 0, .8]], noblink: true }), b = du(k, DX, { emo: 'sad', look: [0, .5], noblink: true, arms: [[0, H.HALT(.62, .3)], [t, { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] }]] });
    if (k.t < t) tuch(k, a, b, 1.1); else fallTuch(k, a, { ...b, handR: b0(b) }, cl((k.t - t) / .85)); }, { weg: .5, cam: [900, 560, 1.12] });
  const b0 = b => [b.x - .38 * b.ppm, b.y - .64 * b.ppm];
};
