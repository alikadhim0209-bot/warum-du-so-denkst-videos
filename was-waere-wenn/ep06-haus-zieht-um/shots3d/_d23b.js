// Kapitel 23 lage, zweite Haelfte (ab Zeile 17): Pizza auf der Stufe, Papas Anruf, Ole winkt, abends vier Paar Schuhe, Klack.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A } = H, { P, shape, line, rr, ell, col, shade } = T, hand = require('../../engine/rig').hand;
  const PA = H.C.papa, STUECK = { p: 'e6_pizzastueck', s: .9, y: 6, under: false };

  // ---------- Requisiten ----------
  P.reg('d23b_ausweis', c => { // Papas Lieferantenausweis; Mitte
    shape(c, rr(-62, -42, 124, 84, 10), '#fffdf6', { lw: 7, shW: 10 }); c.fillStyle = col('#ff9a2e'); c.fillRect(-58, -38, 116, 20); shape(c, rr(-48, -10, 36, 42, 4), '#a8dcff', { lw: 5, sh: false }); shape(c, ell(-30, 6, 10), PA.skin, { lw: 4, sh: false });
    for (const y of [0, 14, 28]) line(c, [[2, y], [46, y]], 6, '#8a90a6'); });
  P.reg('d23b_hand', (c, o) => { // Papas Hand mit Aermel; Ursprung = Fingerspitze (zeigt nach unten) bzw. Griff
    c.save(); c.rotate((o.w || 0) * Math.PI / 180); const g = o.griff, y = g ? 0 : -60; shape(c, rr(-40, y - 640, 80, 620, 22), PA.sleeve, { lw: 9, shW: 24 }); shape(c, rr(-44, y - 62, 88, 46, 12), PA.cuff, { lw: 8, sh: false }); hand(c, g ? 'grip' : 'point', 0, y - 6, Math.PI / 2, 1, 1.05, PA.skin); c.restore(); });

  // ---------- Fuenf auf der Stufe ----------
  const isst = (t = 0, s = 'R') => { const u = [.18, .8, 'relax', 0, 'front', undefined, .4], runter = [-.05, .56, 'grip', 0, 'front', undefined, .7], hoch = [-.2, .1, 'grip', 0, 'front', undefined, .6], q = a => s === 'R' ? { L: u, R: a } : { L: a, R: u }; return t === null ? q(runter) : [[0, q(runter)], [t + .01, q(runter)], [t + .45, q(hoch)], [t + 1.05, q(hoch)], [t + 1.5, q(runter)]]; };
  const sitzt = (k, n, x, dreh, kopf, o = {}) => H.sitzt(k, n, [x, -1.12], undefined, { z: .3, dreh, kopf, arms: isst(null), hold: { R: STUECK }, ...o });
  const mama = (k, o = {}) => sitzt(k, 'mamam', -1.45, 38, -14, { ...o }), du = (k, o = {}) => sitzt(k, 'du13o', -.75, 34, -10, o), papa = (k, o = {}) => sitzt(k, 'papa', .04, 28, -14, o), matti = (k, o = {}) => sitzt(k, 'mattiz', .87, -34, 10, o), ole = (k, o = {}) => sitzt(k, 'ole3', 1.64, -36, 12, { emo: 'smile', ...o });
  Z(17, 'rast_h_stufe', k => { k.sfx('munch', .5, .4);
    ole(k, { arms: isst(.9), phase: 2 }); matti(k, { arms: isst(.1), look: [0, .4] }); papa(k, { arms: isst(.6) }); du(k, { arms: isst(1.2) }); mama(k, { arms: isst(.35) }); });
  Z(18, 'rast_h_stufe', k => {
    ole(k); matti(k, { look: [-.6, -.2] }); papa(k, { arms: { L: [.18, .8, 'relax', 0, 'front', undefined, .4], R: [-.05, .4, 'grip', 0, 'front', undefined, .7] }, kopf: 0, look: [.25, 1], pitch: .8, noblink: true }); du(k, { look: [.5, 0] }); mama(k, { look: [.6, 0] }); }, { cam: [960, 520, 1.18], weg: [.5, .85, 'lin'], mood: 'ruhig' });
  Z(19, 'rast_h_stufe', k => {
    ole(k, { look: [-.4, 0] }); matti(k, { dx: [[0, 0], [.35, 0], [1.0, -30, 'io']], kopf: -8, look: [-.7, -.4] }); papa(k, { kopf: [[0, -14], [.8, -14], [1.4, 14]], look: [[0, .1, .7], [.8, .1, .7], [1.2, .6, .4]] }); du(k); mama(k); });
  Z([19, 'Mit'], 'rast_h_stufe', k => {
    ole(k, { look: [-.3, 0] }); papa(k, { kopf: 14, look: [.7, .3], emo: 'smile', noblink: true }); matti(k, { dx: -34, dreh: -12, kopf: 6, ...H.KNAPP }); du(k); mama(k); }, { cam: [1110, 560, 1.2], weg: .5 });

  // ---------- Anruf ----------
  const HANDY = { p: 'e6_handy', s: .8, y: -14, rot: 12, hinten: 1, under: false }, ANRUF = { L: [.16, .94, 'relax'], R: [.5, -.02, 'grip', 0, 'front', undefined, .25] };
  // Papa geht nach links (Handyhand zur Kamera), dreht um
  Z(20, 'rast_h_halb', k => { H.uhr(k, '9:00', .1); k.prop('e6_schranke', { welt: 'schranke', auf: 0 });
    A(k, 'papa', [[0, -1.7, -2.2], [2.3, -4.1, -2.2, 'lin'], [2.95, -4.1, -2.2], [k.d + .6, -2.9, -2.2, 'lin']], [[0, -180], [2.3, -180], [2.95, 0]], { legs: [[0, 'walk'], [2.3, 'stand'], [2.9, 'walk']], arms: ANRUF, hold: { R: HANDY } }); }, { mood: 'gemuetlich' });
  const amTelefon = (k, o = {}) => A(k, 'papa', [-2.92, -.5], -112, { arms: ANRUF, hold: { R: HANDY }, ...o });
  Z(21, 'rast_h_stoss', k => { const t = k.w('Haus'); for (const q of [t - .1, t + .2]) k.sfx('knock', q, .4);
    const u = [.16, .94, 'relax'], w = [.8, .1, 'fist', 0, 'front', undefined, .1], v = [.92, .12, 'fist', 0, 'front', undefined, .1], R = ANRUF.R; amTelefon(k, { arms: [[0, { L: u, R }], [t - .75, { L: u, R }], [t - .3, { L: w, R }], [t - .1, { L: v, R }], [t + .05, { L: w, R }], [t + .2, { L: v, R }], [t + .4, { L: v, R }]] }); });
  Z(22, 'rast_h_stoss', k => { amTelefon(k, { kopf: [[0, 0], [.65, 0], [1.0, -22]], look: [[0, 0, 0], [.65, 0, 0], [.8, -.7, -.4]], noblink: true }); }, { cam: [1100, 480, 1.18], weg: .5 });
  Z(23, 'rast_h_stoss', k => { amTelefon(k, { dreh: -25, kopf: 10, arms: { ...ANRUF, L: [.5, .42, 'palm', 0, 'front', undefined, .6] } }); });
  P.reg('d23b_karton', (c, o, t) => { c.save(); c.beginPath(); c.rect(-300, -64, 600, 100); c.clip(); P.draw(c, 'e6_pizza', { offen: 1, stuecke: o.stuecke }, t); c.restore(); line(c, [[-92, -58], [92, -58]], 7); }); // offener Karton ohne Deckel, sonst sieht er aus wie ein Laptop
  const karton = (k, n) => k.prop('d23b_karton', { welt: [.62, -1.66, 0], s: 1.15, stuecke: n });
  Z(24, 'rast_h_stufe', k => { k.sfx('click', .25, .3); karton(k, k.t < .6 ? 2 : 1);
    const u = [.18, .8, 'relax', 0, 'front', undefined, .4], q = R => ({ L: u, R });
    matti(k, { arms: isst(.2) }); du(k); papa(k, { noblink: true, look: [[0, .3, .6], [.9, 0, .1]], arms: [[0, q([.25, .5, 'grip', 0, 'front', undefined, .6])], [.25, q([.25, .5, 'grip', 0, 'front', undefined, .6])], [.62, q([.3, .92, 'grip', 0, 'front', undefined, .6])], [1.05, q([-.05, .45, 'grip', 0, 'front', undefined, .7])]], hold: { R: k.t < .6 ? { ...HANDY, hinten: 0, tot: 0 } : STUECK } }); });

  // ---------- Hintereinfahrt ----------
  const OLE = [-17.35, -6.15], KELLE = { p: 'e6_kelle', y: -44, under: false }, ZETTEL = { p: 'e6_lieferschein', s: .62, y: -20, under: false };
  const einfahrt = k => k.prop('e6_schranke', { welt: 'schranke2', auf: 1 });
  const front = (k, wer, welt, o = {}) => k.prop('e6_lasterfront', { welt, fahrer: wer, ...o });
  Z([24, 'An'], 'rast_h_liefer', k => { k.sfx('engine', .1, .5); einfahrt(k); const z = [.18, .93, 'relax'], a = [.62, -.5, 'grip', 0, 'front', undefined, .2], b = [.95, -.12, 'grip', 0, 'front', undefined, .1];
    front(k, 'laster2', [[0, -18.0, .6], [3.2, -16.6, -2.4, 'lin']]); front(k, 'laster1', [[0, -16.9, -1.9], [2.2, -12.0, -5.6, 'lin']]);
    A(k, 'ole3w', OLE, undefined, { dreh: 40, kopf: 8, arms: [[0, { L: z, R: a }], [.35, { L: z, R: a }], [.8, { L: z, R: b }], [1.3, { L: z, R: a }], [1.75, { L: z, R: b }], [2.25, { L: z, R: a }], [2.7, { L: z, R: b }]], hold: { R: KELLE } }); });
  const frage = (k, wer, o = {}) => { einfahrt(k); front(k, wer, [-16.5, -2.6], { fw: -40, fpose: { emo: 'neutral' } }); A(k, 'ole3w', OLE, undefined, { dreh: 48, kopf: 12, look: [.6, -.5], arms: { R: [.18, .86, 'grip'], L: [-.05, .4, 'grip', 0, 'front', undefined, .7] }, hold: { R: { ...KELLE, rot: 170, y: 40 }, L: ZETTEL }, noblink: true, ...o }); };
  Z(25, 'rast_h_liefer', k => frage(k, 'laster2'));
  Z(26, 'rast_h_liefer', k => { k.sfx('engine', .1, .4); frage(k, 'laster3', { noblink: false }); });
  Z([26, 'Nur'], 'rast_h_stufe', k => { karton(k, 0); matti(k); papa(k, { noblink: true, kopf: [[0, -14], [.25, -14], [.8, -62]], look: [[0, 0, 0], [.2, -.6, 0]], arms: { L: [.18, .8, 'relax', 0, 'front', undefined, .4], R: [.02, .42, 'grip', 0, 'front', undefined, .75] }, hold: { R: { p: 'd23b_ausweis', y: -34, under: false } } }); du(k); });
  Z(27, 'rast_h_stufe', k => { karton(k, 0); matti(k); papa(k, { kopf: 22, noblink: true, look: [.7, -.1] }); du(k); }, { cam: [960, 520, 1.18] });
  Z(28, 'rast_h_tuern', k => { A(k, 'mamam', [-.01, .8, .3], undefined, { dreh: -28, kopf: 14, look: [-.3, .2] }); }, { weg: .5, cam: [960, 540, 1] });
  Z(29, 'rast_h_stufe', k => { karton(k, 0); matti(k); du(k); const u = [.18, .8, 'relax', 0, 'front', undefined, .4], t1 = .95;
    for (const [x, d] of [[-.04, 0], [.1, 1]]) k.prop('e6_hausschuhe', { welt: d ? [[0, .24, -1.62], [.35, .24, -1.62], [t1, x, -1.62]] : [x, -1.62], vorn: 1, einzeln: 1 });
    sitzt(k, 'papas', .04, 28, -14, { hold: {}, noblink: true, lean: [[0, .1], [t1, .1], [t1 + .4, 0]], look: [[0, .2, 1], [t1 + .1, .2, 1], [t1 + .35, 0, 0]], arms: [[0, { L: u, R: [.35, .98, 'relax', 0, 'front', undefined, .7] }], [t1, { L: u, R: [.1, .98, 'relax', 0, 'front', undefined, .7] }], [t1 + .45, 'lap']] }); });

  // ---------- Abends im Flur ----------
  const PAARE = [['e6_hausschuhe', -2.24], ['e6_schuhe_mama', -1.89], ['e6_turnschuhe', -1.555], ['e6_stiefel', -1.175]], regal = k => PAARE.forEach(([p, x]) => k.prop(p, { welt: [x, .96, .13], vorn: 1 }));
  const finger = (k, l) => { const f = .874; k.prop('d23b_hand', { welt: l.map(([t, x], i) => [t, -1.82 + (x + 1.82) * f, .72, 'io']), hoch: l.map(([t, , z]) => [t, .8 - (.9 - z) * f]), schatten: 0, gross: 3.5 }); }; // l: [t, x, z] der Fingerspitze am Regal
  Z(30, 'flur_a_tot', k => { H.uhr(k, '21:59', .1); regal(k); A(k, 'papas', [-2.42, .2], undefined, { dreh: 58, kopf: [[0, 0], [.7, 0], [2.2, 16]], look: [.4, .9], pitch: .4, arms: 'behind', noblink: true }); }, { mood: 'ruhig' });
  Z([30, 'Vier'], 'flur_a_schuhe', k => { regal(k); for (const t of [.12, .5]) k.sfx('tock', t, .4); finger(k, [[0, -2.24, .42], [.1, -2.24, .33], [.2, -1.89, .43], [.3, -1.89, .34], [.42, -1.54, .43], [.52, -1.54, .34], [.7, -1.3, .52], [.9, -1.17, .54]]); });
  Z([30, 'Sogar'], 'flur_a_schuhe', k => { regal(k); k.sfx('tock', .35, .4); A(k, 'mattizb', [-.88, .86], undefined, { dreh: -40, pitch: -.5 }); finger(k, [[0, -1.17, .54], [.2, -1.17, .54], [.35, -1.17, .42], [.6, -1.17, .46]]); }, { cam: [1120, 630, 1.2] });
  Z(31, 'flur_a_tuer', k => { regal(k); k.prop('e6_schloss', { welt: 'schloss', s: .5, schatten: 0, zu: 0, schluessel: 0 }); A(k, 'papas', [-2.25, .72], undefined, { dreh: -72, kopf: [[0, 10], [.15, 10], [.6, 52]], arms: { L: [.18, .93, 'relax'], R: [.12, .2, 'grip', 0, 'front', undefined, .95] }, noblink: true }); });
  Z(32, 'flur_a_treppe', k => { regal(k); const z = [.18, .93, 'relax'], auf = [.3, -.95, 'grip', 0, 'front', undefined, -.1], raus = k.t > .5; const T1 = k.q3.F.anker.stufe1, T3 = k.q3.F.anker.stufe3; H.sitzt(k, 'mama', [T1[0], T1[1]], undefined, { boden: T1[2], z: T3[2] - T1[2], dreh: -32, kopf: 6, noblink: true, arms: [[0, { L: z, R: auf }], [.45, { L: z, R: auf }], [1.0, { L: z, R: [.1, .3, 'grip', 0, 'front', undefined, .6] }]], ...(raus ? { sp: { kopfteil: undefined }, hold: { R: { p: 'e6_bleistift', y: 0, under: false } } } : {}) }); });
  P.reg('d23b_schlosshand', (c, o) => { c.translate(-15, 42); c.rotate(o.a * Math.PI / 180); c.translate(0, 58); c.rotate(-o.a * Math.PI / 180); c.scale(1.9, 1.9); P.draw(c, 'd23b_hand', { griff: 1, w: 196 }, 0); });
  Z(33, 'flur_a_schloss', k => { const t = Math.max(.05, k.w('Klack')); H.uhr(k, '22:00', t + .02, 'rechts'); H.klack(k, t, { schluessel: 1 }); k.prop('d23b_schlosshand', { welt: 'schloss', s: .5, schatten: 0, unten: 3, a: 90 * Math.min(1, Math.max(0, (k.t - t + .12) / .16)) }); }, { off: -.2, cam: [[0, 960, 540, 1], [1.9, 940, 540, 1.05, 'lin']] });
};
