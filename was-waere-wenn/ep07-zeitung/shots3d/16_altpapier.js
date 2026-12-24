// Kapitel 16 - altpapier (Do Abend, Fr 5:58, Fr 6:20). Keiner traegt aus. Hier faellt zum ersten Mal auf, wer fehlt.
// Welt: Druckerei wie sets/fahrten/e7_druckerei.py (Jules Hocker [2.35, .75], Paket auf der Theke z .95), DUs Fenster im Tor [-1.1, 7.95, 2.75].
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 16), { Z, A } = H, { P, shape, line, rr, ell, poly, smooth, INK } = T;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), es = u => { u = cl(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const FRUEH = '#dfe4ff';

  // ---------- Wiederkehrendes ----------
  const uhr = k => H.uhr(k, [.32, 2.84, 2.42], 6, 20, .215, { art: 'wand' });           // deckt die gebaute Wanduhr (7:32) ab
  const blei = (k, o = {}) => { const { welt = [-.5, 1.25, .3], blick = -78, ...r } = o; return A(k, 'blei', welt, blick, r); };
  const buendel = (k, welt, o = {}) => k.prop('e7_stapel', { welt, art: 'schnur', n: 40, s: 1.25, ...o });
  // Vor dem Haus: dieselben Plaetze wie in 14_fleck.js. Tasche, Rad und Fleck liegen noch da
  const draussen = (k, o = {}) => { k.prop('e7_klappe', { welt: [.55, 4.58, 1.21], schatten: 0 }); H.fleck(k, [.15, 3.88, .14], { richtung: 168, a: .45 }); k.prop('e7_rad', { welt: [-1.45, 4.55, .14], blick: 0, staender: 1, schloesser: 2 }); k.prop('e7_tasche', { welt: [.1, 4.35, .14], art: 'liegt', offen: 1 }); };
  const oben = (k, o = {}) => H.fenster(k, 'du14p', [-1.1, 7.95, 3.86], -90, { noblink: true, behind: (c, i) => { c.beginPath(); c.rect(-900, i.hip[1] - 1500, 1800, 1500); c.clip(); }, ...o });   // unterhalb der Huefte abgeschnitten, sonst schauen die Fuesse unter dem Blumenkasten heraus
  const amFenster = (k, o = {}) => H.du(k, [1.02, 1.22, 0], 58, { n: 'du14p', arms: SIMS, ...o });
  const SIMS = { L: [.02, .5, 'relax', 0, 'front', undefined, .7], R: [.02, .5, 'relax', 0, 'front', undefined, .7] };
  // Jules Platz an der Maschine: Kuhle im Kissen (Mitte 2.35, .75, z .53), darueber ihr heller Umriss, sitzend
  const kuhle = k => k.draw(c => { const M = k.p3(2.35, .74, .535), R = k.p3(2.5, .74, .535), V = k.p3(2.35, .6, .535), a = Math.hypot(R.x - M.x, R.y - M.y), b = Math.abs(V.y - M.y), g = c.createRadialGradient(0, -a * .3, a * .1, 0, 0, a); g.addColorStop(0, 'rgba(84,6,20,.95)'); g.addColorStop(.6, 'rgba(118,14,26,.85)'); g.addColorStop(1, 'rgba(150,24,30,.55)');
    shape(c, ell(M.x, M.y + b * .52, a * 1.76, b * 1.85), '#c23028', { lw: 4, ink: '#e0a52e', sh: false });   // Kissen noch einmal deckend ueber dem hellen Umriss
    c.save(); c.translate(M.x, M.y); c.scale(1, b / a); c.fillStyle = g; c.beginPath(); c.arc(0, 0, a, 0, 7); c.fill(); c.restore(); c.save(); c.translate(M.x, M.y); c.strokeStyle = 'rgba(255,176,160,.8)'; c.lineWidth = a * .08; c.lineCap = 'round'; c.beginPath(); c.ellipse(0, b * .06, a, b, 0, .4, 2.75); c.stroke(); c.restore(); });
  const platz = (k, a = .5) => { H.fleck(k, [2.27, .52, 0], { lage: 'sitzt', blick: -110, a, rand: 3, seat: H.sitzhoehe('jule14z', .5) }); kuhle(k); };
  // Buendel in den Armen: liegt auf den Unterarmen vor dem Bauch, die Finger greifen unten herum; geht mit den Haenden mit
  const TRAEGT = { L: [.14, .74, 'grip', 0, 'front', undefined, .5], R: [.14, .74, 'grip', 0, 'front', undefined, .5] }, UN = { L: [.14, .98, 'grip', 0, 'front', undefined, .3], R: [.14, .98, 'grip', 0, 'front', undefined, .3] };
  const imArm = (c, i) => { const z = H.mass('du14n').U * 1.25, x = (i.aL.h[0] + i.aR.h[0]) / 2, y = (i.aL.h[1] + i.aR.h[1]) / 2 + 26; c.save(); c.translate(x, y); c.scale(z, z); P.draw(c, 'e7_stapel', { art: 'schnur', n: 40 }); for (const d of [-1, 1]) for (let j = 0; j < 3; j++) shape(c, ell(d * (62 - j * 15), -9 - (j === 0 ? 3 : 0), 9, 13, d * .2), H.F.HAUTDU, { lw: 5, shW: 5 }); c.restore(); };
  const frueh = (o = {}) => ({ tint: FRUEH, ...o });

  // 1 Abends an der Theke. Neben DU ist Platz fuer eine Person; DU guckt kurz hin, sagt nichts
  Z(1, 'DR.ueberblei', k => { k.sfx('engine', 0, .12);
    H.du(k, [-.9, -.35, 0], 80, { kopf: [[0, 0], [.7, 0], [1.3, -52], [2.1, -52], [2.6, -8]], look: [[0, 0, 0], [.7, 0, 0], [1.1, -.5, .3], [2.1, -.5, .3], [2.4, 0, 0]], noblink: true });
    blei(k, { welt: [-1.05, 1.25, .3], blick: -90, weich: 3 }); }, { weg: [0, .8, 'lin'], mood: 'spannung' });
  // 2 Diesmal mit Kopf
  const TIPP = d => ({ L: [.2, .9, 'relax'], R: [.4 + d, -.64, 'point', 0, 'front', undefined, .2] });
  Z([1, 'Diesmal'], 'DR.nah', k => { H.du(k, [-.85, -.75, 0], 74, { arms: [[0, TIPP(.12)], [.2, TIPP(.12)], [.6, TIPP(-.02)], [1.0, TIPP(.1)]], look: [.2, -.2], emo: 'smug', noblink: true }); }, { weg: .5 });
  // 3 Zettel
  Z(2, 'DR.block', k => { H.satz(k, 2, { doppelt: [7, 8] }); }, { weg: .5 });
  // 4 Wecker 5:58
  Z(3, 'KZ.e2b6', k => { k.prop('e7_uhr', { welt: [-.36, 2.1, .635], art: 'wecker', h: 5, m: 58, s: .48, schatten: 0 }); for (let i = 0; i < 3; i++) k.sfx('tick', .3 + i * .6, .35); }, { weg: .5, cam: [[0, 800, 500, 1.1], [2, 800, 500, 1.18, 'lin']] });
  // 5 DU wach am Fenster
  Z([3, 'wach'], 'KZ.cs4', k => { amFenster(k); }, { weg: [0, .35, 'lin'] });
  // 6 Von draussen: Kasten, oben klein DU
  Z([3, 'wartest'], 'TO.d_tot', k => { k.sfx('tock', .4, .35); draussen(k); oben(k); }, { weg: [0, .4, 'lin'] });
  // 7 Turmuhr 5:58, dann sechs
  Z(4, 'ST.d_turm', k => { const w = k.w('sechs'); H.uhr(k, [62.1, -1.5, 14.18], 5, k.kf([[0, 58], [w - .08, 58], [w + .04, 60, 'lin']]), 1.42, { art: 'zeiger' }); k.sfx('bell', w, .5); k.sfx('bell', w + .62, .5); }, { weg: .5 });
  // 8 Kein Klapp
  Z([4, 'Kein'], 'TO.d_nah', k => { draussen(k); }, { weg: .5 });
  // 9 Der Kopf geht langsam nach unten, zum Zaun
  Z(5, 'KZ.cs4', k => { amFenster(k, { pitch: [[0, 0], [.2, 0], [.9, .5]], kopf: [[0, 0], [.2, 0], [.9, -64]], look: [[0, 0, 0], [.7, 0, .9]], noblink: true }); }, { weg: .8, cam: [1060, 480, 1.16], mood: 'pause' });
  // 10 Wer die Zeitung austraegt: Rad, Tasche, niemand
  Z([5, 'wer'], 'TO.d_tot', k => { draussen(k); }, { weg: .6, cam: [800, 640, 1.22] });
  // 11 Freitag, 6:20. DU platzt herein
  Z(6, 'DR.tot', k => { k.sfx('door', .05, .5); uhr(k); blei(k, { look: [-.4, 0] }); buendel(k, [0, .55, .95]); H.gang(k, 'du14n', [-1.1, -1.75], [-.1, -.5], 0, .85, { lauf: 'run' }); }, frueh({ weg: [0, .4, 'lin'] }));
  // 12 Vierzig Stueck, verschnuert
  Z([6, 'noch'], 'DR.zwischen', k => { uhr(k); blei(k, { look: [.4, .6], noblink: true }); buendel(k, [.1, .5, .95]); }, frueh({ weg: [.2, 1, 'lin'], cam: [1030, 500, 1.08] }));
  // 13 DU packt das Buendel
  Z(7, 'DR.nah', k => { k.sfx('paper', .1, .4); H.du(k, [-1.0, -1.15, 0], 74, { n: 'du14n', arms: [[0, UN], [.2, TRAEGT]], front: imArm }); }, { off: .2, weg: .5 });
  // 14 Blei zeigt auf die Uhr
  Z(8, 'DR.blei', k => { k.sfx('engine', 0, .2); const O = { L: [.2, .75, 'relax'], R: [.62, -.38, 'point', 0, 'front', undefined, .1] }; blei(k, { emo: 'angry', arms: [[0, { L: O.L, R: [.2, .75, 'relax'] }], [.18, O]], noblink: true }); }, frueh({ weg: [0, .4, 'lin'] }));
  // 15 Das Buendel sackt auf die Schuhe. DU haelt die Haende noch so
  Z([8, 'Altpapier'], 'DR.tot', k => { const ab = .28, f = .48, u = cl((k.t - ab) / (f - ab)), W = [.3, -.12, 0], b = -118 * Math.PI / 180; k.sfx('thud', f - .03, .6); uhr(k); blei(k);
    H.du(k, W, -118, { n: 'du14n', arms: TRAEGT, front: k.t < ab ? imArm : undefined, emo: 'deadpan', noblink: true, look: [[0, 0, 0], [f + .08, 0, 0], [f + .2, 0, 1]], pitch: [[0, 0], [f + .08, 0], [f + .3, .35]] });
    if (k.t >= ab) buendel(k, [W[0] + Math.cos(b) * .16, W[1] + Math.sin(b) * .16, 0], { hoch: mix(.42, .17, u * u), tiefe: -.1, schatten: .5 }); }, frueh({ off: -.2, weg: .5, cam: [1060, 600, 1.12] }));
  // 16 Jules Hocker, leer
  Z(9, 'DR.hocker', k => { platz(k); }, frueh({ weg: [0, .8, 'lin'], cam: [1000, 560, 1.05], mood: 'ruhig' }));
  // 17 Er bruellt immer noch, aber das Gesicht ist weich
  Z(10, 'DR.blei', k => { blei(k, { emo: 'sad', noblink: true, look: [.35, .3], tilt: 4 }); }, frueh({ weg: .7, cam: [940, 480, 1.18] }));
  // 18 Hand auf die Kuhle
  Z([10, 'Halb'], 'DR.hocker', k => { platz(k); const V = { L: [.02, .75, 'relax', 0, 'front', undefined, .3], R: [.1, .8, 'relax'] }, N = { L: [.02, .33, 'relax', 0, 'front', undefined, .84], R: [.1, .8, 'relax'] };
    H.du(k, [1.68, .55, 0], -14, { n: 'du14n', crouch: .4, arms: [[0, V], [.45, N]], pitch: .35, look: [.3, .9], noblink: true }); }, frueh({ weg: .9 }));
};
