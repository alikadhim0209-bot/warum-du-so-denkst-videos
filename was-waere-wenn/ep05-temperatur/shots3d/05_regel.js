// Kapitel 5 – Abendbrot. Hinten auf dem Thermometer steht die Regel: Deine Haut hat die Temperatur, die du einstellst, bis du einschlaefst.
// Kueche am Abend (e5_kueche a1 a2 a3 a4 a6; a_e5a3, a_e5a4 = a3, a4 mit kurzer echter Fahrt nach links bzw. rechts). Sitzordnung: DU links, Papa hinten, Mama rechts. a2 = von vorn, a3 = Blick von DU auf Papa und Mama, a4 = Gegenrichtung auf DU, a6 = Fenster, a1 = Totale.
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), { P, shape, line, rr, ell, poly, smooth, tube, col, INK, rnd, clamp, kf } = T, D = Math.PI / 180, Z = .752;
  const q = (c, p, f, lw = 6, w = 12) => shape(c, p, f, { lw, shW: w }), fl = (c, p, f, lw = 5) => shape(c, p, f, { lw, sh: false }), oh = (c, p, f) => shape(c, p, f, { lw: 0, sh: false });
  const num = (v, t, d) => v === undefined ? d : Array.isArray(v) ? kf(v, t) : v;
  const mische = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u).toString(16).padStart(2, '0')).join('');

  // ---------- Requisiten ----------
  const STUFEN = ['#f9e8c2', '#eebf74', '#c47a34', '#7a4320', '#2b2026'], braun = v => { const i = clamp(v, 0, 4), a = Math.min(3, Math.floor(i)); return mische(STUFEN[a], STUFEN[a + 1], i - a); };
  P.reg('regel_toast', (c, o, t) => { // Scheibe Brot, Ursprung unten Mitte (dort haelt die Hand). stufe 0..4, wird von der Hand her in Streifen braun
    const v = num(o.stufe, t, 0), p = k => { k.moveTo(-34, 6); k.lineTo(-34, -48); k.bezierCurveTo(-54, -58, -46, -92, -18, -88); k.lineTo(18, -88); k.bezierCurveTo(46, -92, 54, -58, 34, -48); k.lineTo(34, 6); k.closePath(); };
    q(c, p, braun(v + .9), 6, 5); c.save(); c.beginPath(); p(c); c.clip(); c.translate(0, -4); c.scale(.86, .88);
    for (let i = 0; i < 7; i++) { c.fillStyle = col(braun(v * 1.5 - i * .28)); c.fillRect(-60, 4 - (i + 1) * 15, 120, 15.6); }
    if (v > .4 && v < 3.6) for (let i = 0; i < 4; i++) line(c, [[-34, -8 - i * 22], [34, -8 - i * 22]], 4.5, braun(clamp(v * 1.5 - i * .5, 0, 3) + .8)); c.restore();
    if (v > 1) for (let i = 0; i < 4; i++) { const u = (t * .55 + i / 4) % 1; c.save(); c.globalAlpha *= Math.sin(u * Math.PI) * Math.min(.75, v * .18); oh(c, ell(Math.sin(u * 5 + i) * 13, -92 - u * 110, 9 + u * 17), v > 3 ? '#6d6570' : '#efe9e6'); c.restore(); } });
  P.reg('regel_brotkorb', c => { for (const [x, r] of [[-44, -.35], [-10, -.1], [26, .15], [52, .4]]) { c.save(); c.translate(x, -34); c.rotate(r); q(c, rr(-26, -36, 52, 54, 16), '#f3d79a', 5, 8); line(c, [[-26, -14], [-26, -22]], 4); c.restore(); } q(c, k => { k.moveTo(-88, -40); k.quadraticCurveTo(0, -24, 88, -40); k.lineTo(68, 0); k.quadraticCurveTo(0, 12, -68, 0); k.closePath(); }, '#c98a4a', 6, 12); for (let i = -3; i < 4; i++) line(c, [[i * 22, -30], [i * 18, 2]], 3.5, '#8f5c2c'); line(c, [[-80, -20], [0, -8], [80, -20]], 3.5, '#8f5c2c'); });
  P.reg('regel_teller', (c, o) => { q(c, ell(0, 0, 58, 17), '#ffffff', 5, 7); fl(c, ell(0, -2, 38, 10), '#eaf1f7', 3); if (o.brot) { q(c, smooth([[-28, -4], [-24, -14], [0, -18], [24, -14], [28, -4], [0, 4]]), '#d99a52', 4, 5); fl(c, smooth([[-22, -10], [0, -17], [22, -10], [0, -5]]), o.brot === 1 ? '#ffd23e' : '#f29aa0', 3); } });
  P.reg('regel_kaese', c => { q(c, ell(0, 0, 84, 22), '#d9945a', 6, 8); q(c, poly([[-56, -6], [18, -14], [18, -44], [-56, -20]]), '#ffd23e', 5, 6); fl(c, ell(-18, -20, 7, 5), '#e0a81a', 3); fl(c, ell(4, -30, 6, 5), '#e0a81a', 3); for (const [x, y] of [[40, -4], [56, -8], [48, -14]]) fl(c, ell(x, y, 11, 10), '#e2453a', 4); });
  P.reg('regel_becher', (c, o) => { q(c, poly([[-22, -56], [22, -56], [18, 0], [-18, 0]]), o.f || '#5fb0d8', 5, 9); fl(c, ell(0, -56, 22, 5), '#fff3dc', 4); });
  P.reg('regel_eisglas', (c, o, t) => { oh(c, poly([[-25, -66], [25, -66], [21, 0], [-21, 0]]), '#a9dcf2'); for (const [x, y, r] of [[-10, -64, .2], [11, -70, -.3], [2, -46, .5]]) { c.save(); c.translate(x, y); c.rotate(r + Math.sin(t * 2 + x) * .05); fl(c, rr(-10, -10, 20, 20, 5), '#eefaff', 4); c.restore(); } c.beginPath(); poly([[-28, -84], [28, -84], [22, 0], [-22, 0]])(c); c.lineWidth = 6; c.strokeStyle = col(INK); c.lineJoin = 'round'; c.stroke(); });
  P.reg('regel_uhr', (c, o, t) => { // Wanduhr nah; min = Minuten (Keyframes)
    const m = num(o.min, t, 0), z = (a, l, b, f) => { const w = a * D; line(c, [[-Math.sin(w) * l * .18, Math.cos(w) * l * .18], [Math.sin(w) * l, -Math.cos(w) * l]], b, f); }; q(c, ell(0, 0, 210), '#f0604d', 12, 40); fl(c, ell(0, 0, 172), '#fff6e4', 9);
    for (let i = 0; i < 60; i++) { const a = i * 6 * D, r = i % 5 ? 158 : 146; line(c, [[Math.sin(a) * r, -Math.cos(a) * r], [Math.sin(a) * 164, -Math.cos(a) * 164]], i % 5 ? 3 : 9); } z(240 + m * .5, 84, 17, INK); z(m * 6, 132, 11, INK); z(num(o.sek, t, 0), 140, 5, '#e8432f'); fl(c, ell(0, 0, 13), '#f0604d', 6); });
  P.reg('regel_schneefall', (c, o, t) => { for (let i = 0; i < 46; i++) { const u = (t * (.16 + rnd(i) * .1) + rnd(i + 200)) % 1; c.beginPath(); c.arc((rnd(i + 40) - .5) * 640 + Math.sin(t * .8 + i) * 22, -1150 + u * 1150, 5 + rnd(i + 90) * 6, 0, 7); c.fillStyle = col('#f4f8ff'); c.fill(); } });
  P.reg('regel_schneehand', (c, o, t) => { const s = 1 - .75 * num(o.weg, t, 0); c.scale(s, s); q(c, smooth([[-44, 6], [-40, -20], [-16, -38], [14, -40], [38, -22], [46, 6], [0, 14]]), '#ffffff', 6, 16); });
  P.reg('regel_pizza', (c, o, t) => { q(c, poly(o.biss ? [[-34, -78], [34, -78], [15, -12], [8, -20], [0, -13], [-8, -20], [-15, -12]] : [[-34, -78], [34, -78], [4, 24], [-4, 24]]), '#f2b53a', 6, 8); q(c, rr(-42, -94, 84, 24, 12), '#c98542', 6, 6); for (const [x, y] of [[-12, -52], [12, -40], [0, -16]].slice(0, o.biss ? 2 : 3)) fl(c, ell(x, y, 9, 8), '#c0392b', 3); for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; c.save(); c.globalAlpha *= Math.sin(u * Math.PI) * .35; oh(c, ell(-14 + i * 14 + Math.sin(u * 5) * 8, 30 + u * 46, 7 + u * 9), '#ffffff'); c.restore(); } });

  // ---------- Bausteine ----------
  const O = { du: [1.2, .35], papa: [2.05, 1.35], mama: [2.76, .58] }, LAMPE = { hell: .9 };
  const TISCHHAND = { L: [-.05, .5, 'relax', 0, 'front', undefined, .6], R: [-.05, .5, 'relax', 0, 'front', undefined, .6] };
  const h1 = (s, seite, runter, hand, vor, rest = [-.05, .5, 'relax', 0, 'front', undefined, .6]) => ({ L: rest, R: rest, [s]: [seite, runter, hand, 0, 'front', undefined, vor] });
  const PR = [-.05, .34, 'relax', 0, 'front', undefined, .5], PT = { L: PR, R: PR };
  const sohle = (k, ort, blick, vor) => { if (!/a[12]$/.test(k.shot.opt.fahrt)) return; const a = blick * D; H.aufBoden(k, c => { c.scale(1.35, .8); const g = c.createRadialGradient(0, 0, 0, 0, 0, 76); g.addColorStop(0, 'rgba(58,22,34,.62)'); g.addColorStop(.55, 'rgba(58,22,34,.38)'); g.addColorStop(1, 'rgba(58,22,34,0)'); c.fillStyle = g; c.fillRect(-80, -80, 160, 160); }, [ort[0] + Math.cos(a) * vor, ort[1] + Math.sin(a) * vor, .012], { dreh: blick }); };
  const ruhe = k => ({ noblink: k.d < 2.4 });
  const du = (k, o = {}) => (o.alpha === 0 || sohle(k, [O.du[0], O.du[1] - .2], 10, .49), H.sitzt(k, 'du13', O.du, o.blick === undefined ? 24 : o.blick, .46, { ...ruhe(k), kontakt: 0, wert: 200, emo: 'deadpan', arms: TISCHHAND, ...o, blick: o.blick === undefined ? 24 : o.blick }));
  const papa = (k, o = {}) => H.sitzt(k, 'papa', O.papa, -112, .46, { ...ruhe(k), emo: 'neutral', arms: TISCHHAND, ...o });
  const mama = (k, o = {}) => (sohle(k, [O.mama[0], O.mama[1] - .12], 188, .3), H.sitzt(k, 'mama', O.mama, 188, .46, { ...ruhe(k), kontakt: 0, emo: 'neutral', arms: TISCHHAND, ...o }));
  const steht = (k, o = {}) => H.A(k, 'mama', /a2$/.test(k.shot.opt.fahrt) ? [.33, .81] : [.5, .82], -36, { emo: 'smile', ...o });
  const ding = (k, n, x, y, o = {}) => k.prop(n, { welt: [x, y, Z], schatten: .35, breit: .08, dick: .04, tiefe: -.03, ...o });
  const tisch = (k, o = {}) => { // gedeckt; aus = weglassen
    const aus = o.aus || '';
    if (!aus.includes('t')) H.aufBoden(k, 'e5_thermo', o.thermo || [1.66, .62, Z], { dreh: o.dreh === undefined ? -65 : o.dreh, s: .38, wert: 200, seite: o.seite });
    ding(k, 'regel_brotkorb', 2.12, .72, { s: .95 }); ding(k, 'regel_kaese', 1.98, .42, { s: .8 });
    ding(k, 'regel_teller', 2.02, 1.02, { brot: 1 }); ding(k, 'regel_teller', 2.38, .66, { brot: 2 }); if (!aus.includes('d')) ding(k, 'regel_teller', 1.6, .42, {});
    ding(k, 'regel_becher', 2.25, 1.0, { f: '#5fae8a' }); ding(k, 'regel_becher', 2.36, .42, { f: '#e2557a' });
    if (!aus.includes('s')) ding(k, 'e5_saft', 1.72, .24, { kocht: 0, s: .95 }); };
  const draussen = k => k.prop('regel_schneefall', { welt: [.1, 3.35, 0], hoch: 0, schatten: 0, weit: 4, gross: 4, dick: .02 });
  const alle = (k, d = {}, p = {}, m = {}, t = {}) => { draussen(k); tisch(k, t); const r = [papa(k, p), mama(k, m), du(k, d)]; return r; };
  // Nah: Thermometer gross vor der unscharfen Kueche. Grosse Haende: Zeigefinger zeigt (x, y = Fingerspitze)
  const NAH = { weg: .5, scharf: [.4, 13] };
  const finger = (k, x, y, o = {}) => { const s = o.s || 1.15, r = (o.rot === undefined ? -40 : o.rot) * D, tx0 = -52 * (o.seite === 'L' ? -1 : 1) * s, ty0 = -262 * s, X = Array.isArray(x) ? kf(x, k.t) : x, Y = Array.isArray(y) ? kf(y, k.t) : y; // Spitze des Zeigefingers liegt bei (x, y)
    H.gross(k, 'e5_handruecken', { x: X - (Math.cos(r) * tx0 - Math.sin(r) * ty0), y: Y - (Math.sin(r) * tx0 + Math.cos(r) * ty0), s, lang: 1000, rot: r / D, beug: [.75, 0, 1.15, 1.15, 1.1], ...o, rot: r / D, s }); };
  const PH = { wer: 'papa', handschuh: 1, aermel: '#a8442f' }, DH = { wer: 'du', wert: 200 };
  P.reg('regel_thermo', (c, o, t) => { P.draw(c, 'e5_thermo', o, t); if (o.seite !== 'hinten') return; const f = '#8a6a3c', auge = (x, y, r) => { c.beginPath(); c.arc(x - r * .62, y - r * .12, r * .2, .2, 2.9); c.lineWidth = r * .1; c.lineCap = 'round'; c.strokeStyle = col(f); c.stroke(); };
    auge(50, -92, 19); auge(-26, 66, 26); for (const [x, y, g] of [[52, -122, 9], [42, -138, 12], [28, -157, 15]]) line(c, [[x - g / 2, y - g / 2], [x + g / 2, y - g / 2], [x - g / 2, y + g / 2], [x + g / 2, y + g / 2]], 3.4, f); });
  const gThermo = (k, o) => H.gross(k, 'regel_thermo', { x: 960, y: 560, s: 2.2, wert: 200, ...o });

  // ===== 1 Toast in der Hand =====
  H.S(1, 'kueche.a2', k => {
    k.sfx('hiss', .9, .2);
    alle(k, { arms: h1('L', .1, .2, 'grip', .62), hold: { L: { p: 'regel_toast', s: 1.15, y: -14, stufe: [[0, 0], [1.9, 1.1, 'lin']] } }, look: [.2, .3], zahl: false }, { arms: { L: [-.1, .42, 'relax', 0, 'front', undefined, .6], R: [-.12, .2, 'grip', 0, 'front', undefined, .6] }, hold: { R: { p: 'e5_gabel', glut: 0, s: 1.1, y: -20 } }, look: [0, .6] }, { arms: [[0, h1('R', -.3, .02, 'grip', .5)], [1, TISCHHAND]], look: [0, .4] });
  }, { mood: 'gemuetlich', weg: [0, .35, 'lin'] });
  H.S([1, 'das'], 'kueche.a_e5a4', k => {
    tisch(k, { aus: 'd' }); k.sfx('swish', .72, .25);
    du(k, { blick: 66, arms: h1('R', .4, .26, 'grip', .5), zahl: 'R', hold: { R: { p: 'regel_toast', s: 1.35, y: -14, stufe: [[0, .9], [1.3, 2, 'lin']], rot: [[0, 0], [.7, 0], [.95, -14], [1.2, 0]] } }, look: [-.1, .4], tilt: 4 });
  }, { weg: [.1, .7, 'lin'] });
  H.S([1, 'Papa'], 'kueche.a_e5a3', k => { const ab = k.w('hin') - .1; k.sfx('metal', ab + .1, .15);
    tisch(k); mama(k, { look: [-.4, .1] });
    papa(k, { arms: [[0, h1('R', .1, .12, 'grip', .55, PR)], [ab - .5, h1('R', .1, .12, 'grip', .55, PR)], [ab + .1, h1('R', .18, .36, 'grip', .62, PR)]], hold: { R: { p: 'e5_gabel', glut: 0, s: 1.15, y: -20, rot: [[0, 0], [ab - .5, 0], [ab + .1, 62]] } }, look: [[0, -.1, .1], [ab, .2, .5]], noblink: true });
  }, { weg: [.1, .7, 'lin'] });
  // ===== 2 Das geht doch gar nicht mehr =====
  H.S(2, 'kueche.a2', k => {
    alle(k, { arms: h1('L', .1, .2, 'grip', .62), hold: { L: { p: 'regel_toast', s: 1.15, y: -14, stufe: 2 } }, look: [.3, 0] }, { look: [-.45, .7], tilt: -3 }, { look: [.2, .3] });
  }, { weg: [.55, .85, 'lin'], cam: [1000, 470, 1.4] });
  // ===== 3 umdrehen =====
  H.S(3, 'kueche.a3', k => { const u = k.w('um') - .15, w = k.kf([[0, 1], [u - .35, 1], [u + .2, -1, 'io']]), b = Math.max(.05, Math.abs(w)), dy = 10 - 16 * k.t; k.sfx('swish', u - .3, .3); k.sfx('click', u + .2, .5);
    tisch(k, { aus: 't' }); mama(k, { look: [-.4, .1] }); papa(k, { look: [.1, .5] });
    k.draw(c => { c.translate(960, 560 + dy); c.scale(b, 1); c.scale(2.1, 2.1); P.draw(c, 'regel_thermo', { wert: 200, seite: w < 0 ? 'hinten' : 'vorn' }, k.t); }, true);
    H.gross(k, 'e5_handruecken', { ...PH, seite: 'L', x: 960 - 200 - 130 * b, y: 760 + dy, s: 1.15, rot: 38, beug: [.2, .55, .6, .65, .6] }); H.gross(k, 'e5_handruecken', { ...PH, x: 960 + 200 + 130 * b, y: 760 + dy, s: 1.15, rot: -38, beug: [.2, .55, .6, .65, .6] });
  }, NAH);
  // ===== 4 Anleitung =====
  H.S(4, 'kueche.a_e5a3', k => { const a = k.w('erst') - .1;
    tisch(k, { seite: 'hinten', aus: 'd' }); mama(k, { look: [-.5, 0] });
    papa(k, { arms: [[0, PT], [a - .3, PT], [a + .1, { L: [.66, -.66, 'pointup', 0, 'front', undefined, .1], R: PR }]], emo: 'proud', look: [-.2, -.05], tilt: 3 });
  }, { weg: [.85, .2, 'lin'] });
  // ===== 5 Hinten ist eingeritzt =====
  H.S(5, 'kueche.a3', k => { tisch(k, { aus: 't' }); mama(k, { look: [-.4, .1] });
    const y = [[0, 40], [.35, 0, 'out'], [1.5, -14, 'lin']]; H.gross(k, 'e5_handruecken', { ...PH, x: 905, y: [[0, 1060], [.35, 1020, 'out'], [1.5, 1006, 'lin']], s: 1.35, rot: 8, beug: [0, .5, .55, .55, .5] });
    gThermo(k, { seite: 'hinten', s: 2.15, y: y.map(([t, v, e]) => [t, v + 485, e]), rot: -3 });
  }, NAH);
  H.S([5, 'Deine'], 'kueche.a4', k => { tisch(k);
    du(k, { blick: -8, arms: h1('R', .05, -.06, 'open', .45), zahl: 'R', zahlG: 1.25, look: [-.3, .15], tilt: 3 });
  }, { weg: .5, cam: [[0, 960, 470, 1.26], [1.7, 960, 470, 1.34, 'lin']] });
  H.S([5, 'die', 2], 'kueche.a3', k => { const e = k.w('einstellst'); k.sfx('tick', e, .4); tisch(k, { aus: 't' }); mama(k, { look: [-.4, .1] });
    H.gross(k, 'e5_thermo', { x: 1330, y: 560, s: [[0, 2.2], [e, 2.2], [e + .12, 2.36, 'out'], [e + .32, 2.25]], wert: 200 }); H.gross(k, 'e5_handruecken', { ...DH, x: 600, y: [[0, 760], [.3, 600, 'out']], s: [[0, 1.35], [e, 1.35], [e + .12, 1.42, 'out'], [e + .32, 1.35]], rot: -4 });
  }, NAH);
  H.S([5, 'bis'], 'kueche.a3', k => { const m = k.w('einschläfst'); tisch(k, { aus: 't' }); mama(k, { look: [-.4, .1] });
    gThermo(k, { seite: 'hinten', s: [[0, 5], [1.2, 5.3, 'lin']], x: 770, y: 1010 }); finger(k, [[0, 1330], [m - .25, 1290], [m, 1075, 'out']], [[0, 860], [m - .25, 830], [m, 610, 'out']], { ...PH, s: 1.5, rot: -30 });
  }, NAH);
  // ===== 6 Und darunter =====
  H.S(6, 'kueche.a_e5a3', k => { tisch(k, { seite: 'hinten', aus: 'd', thermo: [1.78, .72, Z] }); mama(k, { look: [-.5, .3] });
    papa(k, { arms: h1('R', .08, .41, 'point', .7, PR), look: [-.1, .8], pitch: .3 });
  }, { weg: [.7, .95, 'lin'] });
  H.S([6, 'Wer'], 'kueche.a3', k => { const n = k.w('nicht'), s = k.w('bleibt'); k.sfx('click', s, .4); tisch(k, { aus: 't' }); mama(k, { look: [-.4, .1] });
    gThermo(k, { seite: 'hinten', s: [[0, 3.7], [2.25, 3.84, 'lin']], x: 940, y: [[0, 330], [.4, 300]], wackel: [[s - .02, 0], [s + .06, 1.2], [s + .2, 0]] });
    finger(k, [[0, 1000], [n - .1, 760, 'io'], [n + .5, 1000, 'io'], [s - .15, 1000], [s, 1125, 'out']], [[0, 900], [n - .1, 700, 'io'], [n + .5, 470, 'io'], [s - .15, 470], [s, 610, 'out']], { ...PH, s: 1.4, rot: -34 });
  }, NAH);
  // ===== 7, 8 Ist das schon mal einem passiert? =====
  H.S(7, 'kueche.a_e5a4', k => { tisch(k, { aus: 'd', seite: 'hinten' }); k.sfx('munch', .05, .25);
    du(k, { blick: 68, arms: h1('R', .4, .28, 'grip', .5), hold: { R: { p: 'regel_toast', s: 1.35, y: -14, stufe: 2.9 } }, look: [.1, -.05], zahl: 'R' });
  }, { weg: [.9, .4, 'lin'], cam: [960, 520, 1.08] });
  H.S(8, 'kueche.a2', k => { const a = k.w('auf') + .1; k.mood('spannung');
    alle(k, { arms: h1('L', .1, .2, 'grip', .62), hold: { L: { p: 'regel_toast', s: 1.15, y: -14, stufe: [[0, 3], [2, 3.4]] } }, look: [.4, 0], noblink: true }, { look: [-.35, .75], noblink: true, tilt: -2 }, { look: [[0, 0, .5], [a, 0, .5], [a + .2, .5, 0]], kopf: [[0, 0], [a, 0], [a + .35, 24]], noblink: true, talk: k.t < a ? .35 : 0 }, { seite: 'hinten' });
  }, { weg: [.2, .75, 'lin'] });
  // ===== 9 Dein Brot brennt an =====
  H.S(9, 'kueche.a4', k => { const p = k.w('an') + .15; k.sfx('hiss', .05, .4); k.sfx('wind', p, .25); tisch(k, { aus: 'd', seite: 'hinten' });
    const r = du(k, { blick: 64, arms: h1('R', .3, .3, 'grip', .55), hold: { R: { p: 'regel_toast', s: 1.35, y: -14, stufe: [[0, 3.5], [.5, 4]] } }, look: [[0, .2, -.05], [.7, .2, -.05], [.95, .1, .5]], emo: [[0, 'deadpan'], [p, 'neutral']], zahl: 'R', noblink: true });
    k.draw((c, t) => { for (let i = 0; i < 11; i++) { const u = (t * .5 + i / 11) % 1, b = t > p ? (t - p) * 260 * u : 0; c.globalAlpha = Math.sin(u * Math.PI) * .62; oh(c, ell(r.handR[0] + Math.sin(u * 4 + i) * 40 * u - b, r.handR[1] - 110 - u * 420, 26 + u * 62), '#7d7680'); } c.globalAlpha = 1; });
    H.sitzt(k, 'papa', [1.56, 1.54], -110, .46, { arms: 'down', weich: 3.5, schatten: 0 });
  }, { weg: .5 });
  // ===== 10 behalten, schlafen =====
  H.S(10, 'kueche.a_e5a3', k => { const b = k.w('behalten') - .2; k.sfx('swish', b, .15); const g = k.p01(b, b + .45);
    tisch(k, { thermo: [1.92 - .16 * g, .92 - .16 * g, Z] }); mama(k, { look: [-.4, .1] }); papa(k, { arms: [[0, h1('R', .05, .37, 'point', .5, PR)], [b, h1('R', .05, .42, 'point', .84, PR)]], look: [[0, -.1, .7], [b + .5, -.2, .1]] });
  }, { weg: [.3, .9, 'lin'] });
  H.S([10, 'Aber'], 'kueche.a_e5a3', k => { tisch(k, { thermo: [1.76, .76, Z] }); mama(k, { look: [-.4, .1] }); papa(k, { arms: h1('R', .05, .42, 'point', .9, PR), look: [-.2, 0], tilt: [[0, 0], [k.w('Jede'), 0], [k.w('Jede') + .3, 5]] });
  }, { weg: [.25, 0, 'lin'], cam: [920, 450, 1.28] });
  H.S([10, 'Bevor'], 'kueche.a2', k => { alle(k, { look: [.3, 0] }, { arms: TISCHHAND, kopf: [[0, 0], [.08, 0], [.45, -55]], look: [[0, 0, 0], [.1, -.8, -.1]] }, { look: [0, 0] });
  }, { weg: .5, cam: [700, 430, 1.36] });
  // ===== 11 Raedchen sitzt fest, alles nimmt die Temperatur an =====
  H.S(11, 'kueche.a4', k => { k.mood('neugierig'); tisch(k, { aus: 't' });
    du(k, { blick: -4, arms: { L: [-.08, .4, 'grip', 0, 'front', undefined, .55], R: [-.1, .3, 'grip', 0, 'front', undefined, .55] }, hold: { L: { p: 'e5_thermo', s: .36, wert: 200, y: -36 } }, look: [0, .75], pitch: .2 });
  }, { weg: .5, cam: [960, 520, 1.2] });
  H.S([11, 'sitzt'], 'kueche.a3', k => { k.sfx('streng', .1, .4); k.sfx('click', k.w('fest'), .5); tisch(k, { aus: 't' }); mama(k, { look: [-.4, .1] }); const z = Math.sin(k.t * 34) * (k.t < k.w('fest') + .1 ? 1 : 0), y = 400 + z * 5;
    H.gross(k, 'e5_handruecken', { ...DH, seite: 'L', x: 560, y: 800, s: 1.35, rot: 46, beug: [.1, .3, .35, .4, .4] });
    gThermo(k, { x: 900, y: 560, s: 2.5, wackel: z * .7, rad: z * 5 }); finger(k, 1215 , y + 60, { ...DH, s: 1.35, rot: -58, beug: [.25, 0, .9, 1, 1] });
  }, NAH);
  H.S([11, 'Und'], 'kueche.a2', k => { const g = k.w('anfasst') - .15; k.sfx('metal', g, .2); k.sfx('hiss', g + .05, .2);
    alle(k, { arms: [[0, TISCHHAND], [g - .4, h1('L', .05, .42, 'grip', .8)], [g + .15, h1('L', .05, .12, 'grip', .62)]], hold: { L: { p: 'e5_gabel', s: 1.3, y: -24, glut: [[0, 0], [g, 0], [g + .25, 1]] } }, look: [.1, .3] }, { look: [-.4, .1] }, { look: [.1, .2] });
  }, { weg: [.3, .6, 'lin'], cam: [800, 520, 1.4] });
  H.S([11, 'hat', 1], 'kueche.a_e5a4', k => { const b = k.w('deine') - .25; k.sfx('bubbles', b, .5); tisch(k, { aus: 's' });
    du(k, { blick: 72, arms: h1('R', .06, .1, 'grip', .55), hold: { R: { p: 'e5_saft', s: 1.35, y: 30, kocht: k.t > b ? 1 : 0, under: true } }, look: [-.2, .3], zahl: 'R', noblink: true });
  }, { weg: [.2, .8, 'lin'], cam: [960, 540, 1.28] });
  H.S([11, 'Nur'], 'kueche.a2', k => { const z = k.w('anhast') - .1, u = clamp((k.t - z) / .12) * clamp((z + .75 - k.t) / .12) * (.8 + .2 * Math.sin(k.t * 22)); k.sfx('flap', z, .25);
    const [, , f] = alle(k, { arms: [[0, h1('L', -.22, .5, 'grip', .34)], [z, h1('L', -.22, .5, 'grip', .34)], [z + .14, h1('L', .05, .5, 'grip', .74)], [z + .7, h1('L', .05, .5, 'grip', .74)], [z + .85, h1('L', -.22, .5, 'grip', .34)]], look: [.15, .95], pitch: .35 }, { look: [-.35, .4] }, { look: [-.1, .4] });
    if (u > .05) H.imBild(k, O.du, c => { const m = f.s, x = f.neck[0] + (f.hip[0] - f.neck[0]) * .55 + 62 * m, y = f.neck[1] + (f.hip[1] - f.neck[1]) * .62, hx = f.handL[0] - 16 * m, hy = f.handL[1]; q(c, k2 => { k2.moveTo(x, y - 46 * m); k2.quadraticCurveTo((x + hx) / 2, hy - 16 * m, hx, hy - 12 * m); k2.lineTo(hx, hy + 12 * m); k2.quadraticCurveTo((x + hx) / 2, hy + 16 * m, x, y + 52 * m); }, '#1f9d8f', 7, 10); }, { tiefe: -.4 });
  }, { weg: [.2, .6, 'lin'], cam: [760, 560, 1.4] });
  // ===== 12 lauwarm =====
  H.S(12, 'kueche.a4', k => { const a = k.w('alles') - .1, L1 = [.3, .34, 'grip', 0, 'front', undefined, .5], L2 = [-.28, .02, 'grip', 0, 'front', undefined, .5]; k.sfx('sip', .4, .4); k.sfx('sip', a + .1, .4);
    tisch(k, { aus: 's' }); du(k, { arms: [[0, { L: L2, R: L1 }], [a - .45, { L: L2, R: L1 }], [a - .02, { L: L1, R: L2 }], [a + .75, { L: L1, R: L2 }], [a + 1.15, { L: L1, R: L1 }]], hold: { L: { p: 'regel_eisglas', s: 1.15, y: 26, under: true }, R: { p: 'e5_tasse', art: 'kocht', s: .95, y: 20, under: true } }, look: [0, .1], noblink: true });
  }, { weg: .5, cam: [[0, 960, 520, 1.06], [2.6, 960, 520, 1.16, 'lin']] });
  H.S([12, 'Sogar'], 'kueche.a6', k => { const s = k.w('Schnee') + .1; k.sfx('hiss', s + .1, .25); draussen(k);
    const r = H.A(k, 'du13', [.62, 1.62], 172, { wert: 200, emo: 'deadpan', arms: { L: [.2, .9, 'relax'], R: [.1, .06, 'palm', 0, 'front', undefined, .85] }, hold: { R: { p: 'regel_schneehand', s: 1.1, y: -10, under: false, weg: [[0, 0], [s, 0], [s + .5, 1]] } }, look: [-.2, .35], tilt: [[0, 0], [s + .25, 0], [s + .5, -5]], noblink: true });
    H.zisch(k, s + .1, { x: r.handR[0] - 60, y: r.handR[1] - 20, ppm: r.ppm * .6 }, { ton: false });
  }, { weg: [0, .5, 'lin'] });
  H.S([12, 'Sogar', 2], 'kueche.a4', k => { const b = k.w('Pizza') - .05; k.sfx('munch', b, .5); tisch(k, { aus: 'd' });
    du(k, { blick: -6, arms: [[0, h1('R', .2, .36, 'grip', .55)], [b - .12, h1('R', -.2, -.02, 'grip', .5)], [b + .3, h1('R', -.2, -.02, 'grip', .5)], [b + .55, h1('R', .1, .34, 'grip', .55)]], hold: { R: { p: 'regel_pizza', s: 1.1, y: -72, rot: 180, biss: k.t > b + .2 ? 1 : 0 } }, look: [0, .1], talk: k.t > b + .3 ? .4 : 0 });
  }, { weg: .5, cam: [960, 500, 1.2] });
  // ===== 13 umarmen =====
  H.S(13, 'kueche.a1', k => { const b = .95, V = (s, r, h, v) => [s, r, h, 0, 'front', undefined, v], OFFEN = { L: V(.62, .02, 'open', .8), R: V(.62, .02, 'open', .8) }, HOCH = { L: V(.3, -.12, 'palm', .34), R: V(.3, -.12, 'palm', .34) }; draussen(k); tisch(k, { aus: 't' }); k.sfx('skid', b - .08, .2);
    const m = H.gang(k, 'mama', [-.75, 1.36], [.4, .87], -.35, b, { blick: [[.7, -24], [1.1, -32]], emo: [[0, 'smile'], [b, 'shocked'], [b + .75, 'awkward']], look: [.2, .25], lean: [[0, 7], [b - .1, 9], [b + .14, -13, 'out'], [b + .7, -13], [b + 1, -4]], noblink: true, arms: [[0, OFFEN], [b, OFFEN], [b + .16, HOCH], [b + .75, HOCH], [b + 1.05, { L: V(.16, .5, 'relax', .3), R: V(.16, .5, 'relax', .3) }]] });
    du(k, { kopf: 48, look: [.2, 0], tiefe: .12, noblink: true });
    H.zisch(k, b + .05, { x: m.handR[0] + 75, y: m.handR[1] + 25, ppm: m.ppm * .36 }, { ton: true });
  }, { weg: [.6, 1, 'lin'], cam: [940, 560, 1.4] });
  H.S([13, 'Das'], 'kueche.a_e5a3', k => { const z = k.w('siebenunddreißig'); k.sfx('tick', z, .4); tisch(k, { aus: 't' });
    gThermo(k, { x: 900, y: 420, s: 3.3, marke: k.t > z - .1 ? 37 : undefined }); finger(k, [[0, 1420], [z - .1, 1185, 'out']], [[0, 640], [z - .1, 505, 'out']], { ...DH, haut: '#edbd95', wert: 37, zahl: false, aermel: '#e2557a', s: 1.35, rot: -64 });
  }, { ...NAH, weg: [.2, .8, 'lin'] });
  // ===== 14, 15, 16 Topflappen =====
  const qualm = (k, x, y, m, zug = 0) => k.draw((c, t) => { for (let i = 0; i < 14; i++) { const u = (t * .42 + i / 14) % 1; c.globalAlpha = Math.sin(u * Math.PI) * .85; oh(c, ell(x + (Math.sin(u * 5 + i) * 26 + zug * u) * m, y - u * (zug ? 70 : 230) * m, (13 + u * 30) * m), '#8d8690'); } c.globalAlpha = 1; }, true);
  const lappen = (k, qualmt, d = {}, m = {}) => { // Mama steht hinter DU und streichelt mit dem Lappen das Haar: Arm hinter DU, Hand und Lappen davor
    const w = Math.sin(k.t * 3.6), sg = k.shot.opt.fahrt.endsWith('a4') ? 1 : -1, weg = [.02, .74, 'fist', 0, 'back', 1];
    const ma = steht(k, { arms: { L: [.24, .9, 'relax'], R: [.24, .9, 'relax'], [sg > 0 ? 'L' : 'R']: weg }, look: [.2, .45], ...m }), kopf = du(k, { ...d, schatten: 0, alpha: 0, hof: false });
    const hx = kopf.head[0] + sg * .5 * kopf.r + w * .13 * kopf.r, hy = kopf.head[1] - 1.12 * kopf.r, S1 = [ma.neck[0] - sg * .42 * ma.r, ma.neck[1] + .3 * ma.r], E1 = [(S1[0] + hx) / 2 + sg * .1 * ma.r, Math.max(S1[1], hy) - .12 * Math.abs(S1[1] - hy) + .1 * ma.r];
    H.imBild(k, ma.welt, c => tube(c, S1, E1, [hx + sg * 10, hy + 6], ma.B.aw * ma.s, '#e2557a'), { tiefe: -.12 });
    const r2 = du(k, d);
    H.imBild(k, O.du, c => { const s = r2.ppm / 400 * 1.15; c.translate(hx, hy); c.rotate(sg * .3 + w * .08); c.scale(s, s); P.draw(c, 'e5_topflappen', { qualmt }, k.t); q(c, rr(sg > 0 ? 6 : -44, -46, 38, 34, 15), '#edbd95', 6, 8); for (let i = 0; i < 4; i++) q(c, rr(-22 + i * 12 - (sg > 0 ? 4 : 2), -34, 13, 34, 6.5), '#edbd95', 5, 5); }, { tiefe: -.5 }); if (qualmt) qualm(k, hx - sg * 34, hy + 6, r2.ppm / 560, -sg * 330); return r2; };
  H.S(14, 'kueche.a2', k => { k.mood('ruhig'); draussen(k); tisch(k); papa(k, { look: [-.4, 0] }); lappen(k, 0, { look: [.1, .1], emo: 'calm' }); }, { weg: [.4, .8, 'lin'] });
  H.S([14, 'Mit'], 'kueche.a4', k => { tisch(k); lappen(k, 0, { emo: 'calm', tilt: [[0, 0], [.7, 6]] }); }, { weg: .5, cam: [[0, 1010, 440, 1.1], [2, 1010, 440, 1.17, 'lin']] });
  H.S(15, 'kueche.a2', k => { const m = k.w('Minute'); k.sfx('tick', m, .6); k.draw(c => { c.fillStyle = col('#eab765'); c.fillRect(0, 0, 1920, 1080); }, true); H.gross(k, 'regel_uhr', { x: 960, y: 540, s: 2.1, min: [[0, 59], [m, 59], [m + .1, 60]], sek: [[0, 0], [m, 360, 'lin']] }); }, { weg: .5 });
  H.S([15, 'kommt'], 'kueche.a2', k => { draussen(k); tisch(k); papa(k, { look: [-.4, 0] }); lappen(k, 1, { emo: 'calm' }); }, { weg: [.6, .85, 'lin'], cam: [650, 480, 1.36] });
  H.S([15, 'Der'], 'kueche.a_e5a4', k => { k.sfx('hiss', .1, .3); tisch(k); lappen(k, 1, { blick: 0, emo: [[0, 'calm'], [1, 'deadpan']], tilt: 5, look: [.2, -.7], noblink: true }); }, { weg: [.6, 1, 'lin'] });
  H.S(16, 'kueche.a2', k => { draussen(k); tisch(k); const g = k.w('Kuchen');
    papa(k, { arms: [[0, TISCHHAND], [g, TISCHHAND], [g + .4, { L: [-.1, .3, 'open', 0, 'front', undefined, .6], R: [-.1, .3, 'open', 0, 'front', undefined, .6] }]], look: [[0, -.4, 0], [g, 0, .8]], noblink: true });
    const ma = steht(k, { emo: 'neutral', arms: { R: [.2, .9, 'relax'], L: [.62, .06, 'grip', 0, 'front', undefined, .45] }, hold: { L: { p: 'e5_topflappen', s: 1.25, y: 46, qualmt: 1, under: true } }, look: [-.4, .1], noblink: true }); qualm(k, ma.handL[0], ma.handL[1] + 20, .8); du(k, { look: [-.2, -.2], kopf: -20, noblink: true });
  }, { weg: .5, cam: [800, 500, 1.12] });
};
