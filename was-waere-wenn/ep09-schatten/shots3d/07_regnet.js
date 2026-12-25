// Kapitel 07 regnet: Bei strahlender Sonne ist Wiebke tropfnass und sagt das Wetter an. DU sieht alles, nur nicht das.
// Schulhof HO.t_ (15:10), Bushaltestelle BU (16:10). mastfrei = Mast ohne Schilder, die Schilder (H, Linie, Fahrplan) schaukeln hier als gezeichnete Tafeln in der Welt.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 7), { Z, F } = H, { P, shape, line, rr, ell, poly, smooth, rnd, INK, clamp, kf } = T, D = Math.PI / 180;
  const lerp = (a, b, u) => a + (b - a) * u, RUHE = [.18, .93, 'relax'], SUCHT = { legs: 'stand', lean: 70, dreh: 90, pitch: .1, arms: { L: F(0, .3, .74, 'open'), R: F(0, .5, .66, 'open') } }, AKIMBO = { L: [.6, .42, 'fist'], R: [.6, .42, 'fist'] };

  // ---------- Schulhof ----------
  const hofuhr = k => H.zeiger(k, [1.735, 8.05, 3.05], 15, 10, .26, { breit2: .95 });
  const SO = [.95, .06, -.56], HOF = [-.42, -.72], HOF2 = [-1.25, 3.1];
  // ---------- Bushaltestelle ----------
  const DU = [.32, .5], WV = [.7, -.36], WAB = [-.3, -.46], WM = [-.51, .5], WMJ = [-.31, .46], FR = [-1.72, .22];
  const FAUST = { L: F(.0, .12, 1, 'grip'), R: F(.0, -.14, 1, 'grip') }, BLAU = '#1f6f8f', DUM = [1.75, 1.0];
  // DUs Schatten an der Haltestelle (16:10) zeigt 17:10: DU geht nach Hause. Licht je Kamera von Hand, damit der Umriss ganz und lesbar neben DU liegt
  const GEHT = k => { const q = .62 * Math.cos(k.t * 1.5 * Math.PI); return { legs: 'walk', freq: 1.5, arms: { L: F(0, .72, .1 + q, 'relax'), R: F(0, .72, .1 - q, 'relax') } }; };
  // Schild als Tafel am Mast: gier (Grad um den Mast), roll (Grad in der Tafelebene)
  const tafel = (k, z, w, h, gier, roll, male, rueck) => { const a = gier * D, r = roll * D, n = [Math.sin(a), -Math.cos(a)], u = [Math.cos(a), Math.sin(a)], ecken = (v, m) => { const C = [-.9 + n[0] * v, .35 + n[1] * v, z], e = (x, y) => { const X = x * Math.cos(r) - y * Math.sin(r), Y = x * Math.sin(r) + y * Math.cos(r); return [C[0] + u[0] * X, C[1] + u[1] * X, C[2] + Y]; }; return [e(-w / 2 - m, h / 2 + m), e(w / 2 + m, h / 2 + m), e(-w / 2 - m, -h / 2 - m)]; };
    H.inwelt(k, ecken(.05, 0), w, h, rueck, { spiel: .12 }); H.inwelt(k, ecken(.075, 0), w, h, rueck, { spiel: .12 }); H.inwelt(k, ecken(.1, 0), w, h, male, { spiel: .12 }); };
  const rund = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); }, kreis = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); };
  const schrift = (c, s, x, y, px, f) => { c.save(); c.translate(x, y); c.scale(px / 100, px / 100); c.font = '100px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(s, 0, 4); c.restore(); };
  const schilder = (k, a) => { // a: Ausschlag -1..1, halb: H ganz verdreht
    const { h = 0, l = 0, f = 0 } = a;
    tafel(k, 2.2, .62, .62, h, h * .22, c => { c.scale(.62 / .74, .62 / .74); kreis(c, .37, .37, .365, '#2f9f4c'); kreis(c, .37, .37, .31, '#ffd52e'); schrift(c, 'H', .37, .37, .5, '#2f9f4c'); }, c => kreis(c, .31, .31, .306, '#227a39'));
    tafel(k, 1.765, .62, .24, l, l * .3, c => { rund(c, 0, 0, .62, .24, .04, '#ffffff'); schrift(c, 'Linie 7', .31, .12, .16, BLAU); }, c => rund(c, 0, 0, .62, .24, .04, '#c4c8d8'));
    tafel(k, 1.33, .4, .62, f, f * .45, c => { rund(c, 0, 0, .4, .62, .03, '#2b7f9f'); rund(c, .035, .04, .33, .54, .012, '#fff8e6'); for (let i = 0; i < 6; i++) rund(c, .075, .09 + i * .078, .25, .027, .008, i ? '#3b4a6b' : '#e8553c'); }, c => rund(c, 0, 0, .4, .62, .03, '#17556e')); };
  const schubb = (t, f = 1.25) => Math.sin(t * 2 * Math.PI * f);
  // Tropfen: fallen von einem Punkt (Bild) herunter; alle p Sekunden einer
  const tropfen = (k, x, y, ppm, o = {}) => k.draw((c, t) => { const { p = .55, ab = 0, fall = 1, gr = 1, haengt = 1 } = o; if (t < ab) return; const u = ((t - ab) % p) / p, r = ppm * .016 * gr, form = (X, Y, z) => shape(c, smooth([[X, Y - r * 2.1 * z], [X + r * z, Y + r * .1], [X + r * .62 * z, Y + r * z], [X - r * .62 * z, Y + r * z], [X - r * z, Y + r * .1]]), '#bfeafc', { lw: Math.max(3, r * .3), sh: false });
    if (u < .5) { if (haengt) form(x, y + r * u * 2, .35 + u * 1.3); } else { const v = (u - .5) * p, Y = 4.9 * v * v * ppm; if (Y < fall * ppm) form(x, y + r + Y, 1); } });
  const nassglanz = (k, w, n, saat = 0) => { for (let i = 0; i < n; i++) { const s = rnd(saat + i) - .5; tropfen(k, w.x + s * w.ppm * .24, w.y - w.ppm * (.82 - .1 * rnd(i + 3)), w.ppm, { p: .5 + rnd(i + 5) * .5, ab: rnd(i + 7) * .3, gr: 1.3, fall: .85 }); } };

  // 1 Der Schatten steht wartend da
  Z(1, 'HO.t_boden', k => {
    const du = H.du(k, HOF, -28, { look: [.4, .6] }); H.schatten(k, du, { uhr: '16:10', uhrbei: [1.0, -1.35, 0], sonne: SO, karte: true, legs: 'stand', arms: AKIMBO, dreh: 8, tilt: [[0, 0], [.7, 0], [1.05, 12], [1.7, 12], [2.1, -10]] });
  }, { mood: 'gemuetlich', weg: .5, cam: [960, 540, 1.0] });
  // 2 flackert, weg
  Z([1, 'flackert'], 'HO.t_boden', k => {
    // Wiebkes Hand in der Jackentasche: kleiner und tiefer angeschnitten als in H.tasche
    const tu = k.t - .17, e = Math.max(0, Math.min(1, tu / .14, (.7 - tu) / .14)), ee = e * e * (3 - 2 * e); if (e > 0) k.screen(c => { c.translate(1950, 1080 + lerp(330, 62, ee)); c.scale(.64, .64); P.draw(c, 'e9_tasche', { dreh: tu }, k.t); });
    const an = H.wackelkontakt(k, .22), du = H.du(k, HOF, -28, { look: [.4, .6], emo: [[0, 'neutral'], [.75, 'curious']], tilt: [[0, 0], [.75, 0], [1.1, 7]] });
    H.schatten(k, du, { an, sonne: SO, karte: true, legs: 'stand', arms: AKIMBO, dreh: 8, tilt: -10 });
  }, { weg: .5, cam: [960, 540, 1.0] });
  // 3 Einmal um die leere Stelle herum, zaehlt an den Fingern
  Z([1, 'Nach', 2], 'HO.t_tot', k => {
    hofuhr(k);
    const n = 14, w = [], b = []; for (let i = 0; i <= n; i++) { const a = (-150 + i * 17) * D; w.push([i / n * k.d * 1.02, -.9 + Math.cos(a) * 1.05, -.9 + Math.sin(a) * .95, 'lin']); b.push([i / n * k.d * 1.02, -150 + i * 17 + 90, 'lin']); }
    H.du(k, w, b, { legs: 'walk', freq: undefined, arms: { L: F(-.1, .42, .62, 'open'), R: F(-.16, .34 + .06 * Math.sin(k.t * 11), .66, 'pointup') }, look: [0, .5], pitch: .3 });
  }, { weg: [.5, .75, 'lin'], cam: [860, 640, 1.2] });
  // 4 Schatten wieder da: vorgebeugt, Kopf hin und her, sucht auch etwas
  Z([1, 'ist', 2], 'HO.t_boden', k => {
    k.sfx('spark', .1, .08); const du = H.du(k, [-.55, -.1], -28, { look: [.4, .7], pitch: .3 });
    H.schatten(k, du, { an: H.wackel(.08, { an: 1 }), sonne: SO, karte: true, ...SUCHT, tilt: 13 * Math.sin(k.t * 7) });
  }, { weg: .5, cam: [960, 540, 1.0] });
  // 5 Wackelkontakt: klopft mit dem Schuh auf den Boden wie auf ein altes Radio
  Z(2, 'HO.t_banknah', k => {
    hofuhr(k); const a = .42, du = H.du(k, HOF2, -50, { arms: 'hips', legs: [[0, 'oneleg'], [a, 'stand'], [a + .4, 'oneleg'], [a + .75, 'stand']], look: [.3, .8], pitch: .4 }); H.schatten(k, du, { sonne: SO, legs: 'stand', arms: AKIMBO, dreh: 8 });
    k.sfx('knock', a + .1, .22); k.sfx('knock', a + .85, .22);
  }, { weg: .5, scharf: [8, 2], cam: [760, 565, 1.14] });

  // 6 Bushaltestelle
  Z(3, 'BU.tot', k => {
    const du = H.du(k, [2.1, -.4], 200, {}); H.schatten(k, du, { ...GEHT(k), sonne: [-.52, .5, -.56] }); const s = schubb(k.t);
    H.A(k, 'frau', FR, -14, { arms: 'front' }); H.wiebke(k, [-.38, .4], -30, { crouch: .3 + .3 * s, emo: 'calm', arms: 'down', noblink: true });
    const p = k.p3(-2.3, -.94, .28); tropfen(k, p.x, p.y, p.ppm, { p: .7, fall: .26, gr: 1.5 }); k.sfx('drip', .4, .2); k.sfx('drip', 1.5, .2);
  }, { weg: [0, .8, 'lin'] });

  const amMast = (k, o = {}) => { // Wiebke schubbert, Schilder schaukeln
    const { hub = 1, frau = {}, wi = {}, du = {}, stopp = 1e9, halb = 0, mit = 0 } = o, t = k.t, st = clamp((t - stopp) / .55), am = (1 - st) * hub, s = schubb(t + (o.ph || 0)), nach = schubb(t + (o.ph || 0) - .09), g = { h: 13 * nach * am + 27 * halb, l: 9 * nach * am - 14 * halb, f: (o.fest === undefined ? 1 : o.fest) * 20 * nach * am };
    if (o.davor) schilder(k, g);
    const w = H.wiebke(k, o.wm || WM, -52, { crouch: .26 + .3 * s * am + .25 * halb, dx: 5 * nach * am, emo: 'calm', arms: 'down', noblink: true, ...wi, extra: { zopf: 0 } });
    if (!o.davor) schilder(k, g);
    if (o.mitdu !== 0) H.schatten(k, H.du(k, DUM, 168, { look: [0, 1], pitch: .6, ...du }), { ...GEHT(k), sonne: [-.72, .5, -.92] });
    const kipp = 9 * nach * am; if (o.mitfrau !== 0) H.A(k, 'frau', FR, -14, { lean: 10, tilt: kipp * (1 - mit * .4), dx: mit * 16 * nach * am, arms: 'behind', look: [.35, .1 + nach * am * .3], ...frau });
    return { w, g, nach }; };
  // 7 Wiebke schubbert
  Z([3, 'Wiebke'], 'BU.mastfrei', k => { amMast(k); for (let i = 0; i < 3; i++) { k.sfx('creak', .1 + i * .8, .14); k.sfx('squeak', .45 + i * .8, .08); } }, { weg: [0, .8, 'lin'], scharf: [5, 3] });
  // 8 wie ein Baer
  Z([3, '=wie'], 'BU.mastfrei', k => { const e = k.p01(.1, .6, 'io'); amMast(k, { halb: e, hub: 1.25, ph: .3, wi: { tilt: [[0, 0], [.2, 0], [.6, -7]] } }); k.sfx('creak', .15, .2); }, { weg: .8, scharf: [5, 3], cam: [1120, 450, 1.2] });
  // 9 Eine Frau will den Fahrplan lesen
  Z([3, 'Eine'], 'BU.mastfrei', k => { amMast(k, { ph: .1, frau: { lean: [[0, 2], [.2, 2], [.7, 14]] } }); k.sfx('creak', .5, .1); k.sfx('creak', 1.3, .1); }, { weg: [.5, 1, 'lin'], scharf: [5, 3] });
  // 10 Sie haelt ihn fest und schaukelt mit
  Z([3, 'Fahrplan'], 'BU.mastfrei', k => { const m = k.p01(.12, .42, 'io'), g = FAUST; amMast(k, { ph: .2, mit: m, frau: { lean: 14, arms: [[0, 'behind'], [.1, g]], emo: [[0, 'neutral'], [.4, 'deadpan']] } }); k.sfx('squeak', .5, .1); }, { weg: 1, scharf: [5, 3], cam: [800, 450, 1.2] });
  // 11 Jetzt? Gleich.
  Z(4, 'BU.mastfrei', k => {
    const g = k.l(5); amMast(k, { hub: .25, ph: .1, wm: [[0, ...WM], [.25, ...WMJ]], frau: { lean: 14, arms: FAUST }, mit: 1, wi: { emo: 'smug', look: [.5, .1], arms: { L: [.84, -.06, 'thumb', 0, 'front', undefined, .05], R: RUHE } }, du: { arms: H.abwinken(Math.max(.2, g - .12)) } });
  }, { weg: .85, scharf: [5, 3], cam: [1180, 470, 1.15] });
  // 12 Es klingelt
  Z(6, 'BU.mastfrei', k => {
    const t0 = Math.min(.5, k.d * .3); H.eieruhr(k, t0, 'ding');
    const kl = clamp((k.t - t0) / .06) * clamp((t0 + .75 - k.t) / .15), { w } = amMast(k, { hub: .8, ph: .1, stopp: t0, wm: [[0, ...WMJ], [.35, ...WM]], wi: { emo: [[0, 'calm'], [t0 + .15, 'neutral']], pitch: [[0, 0], [t0 + .15, 0], [t0 + .5, .35]], look: [[0, 0, 0], [t0 + .1, 0, 0], [t0 + .25, .1, .7]] }, frau: { arms: [[0, FAUST], [t0 + .5, 'down']], lean: [[0, 14], [t0 + .5, 14], [t0 + .95, 3]], emo: [[0, 'neutral'], [t0 + .5, 'calm']] } });
    if (kl > .01) k.draw(c => { const g = w.ppm, z = Math.sin(k.t * 70) * g * .008, X = w.hip[0] + g * .1 + z, Y = w.hip[1] - g * .1; c.save(); c.globalAlpha *= kl; shape(c, smooth([[X - g * .06, Y - g * .05], [X, Y - g * .075], [X + g * .06, Y - g * .05], [X + g * .062, Y + g * .05], [X, Y + g * .075], [X - g * .062, Y + g * .05]]), '#8fd6b4', { lw: 6, shW: 10 }); c.lineCap = 'round'; for (const a of [-70, -35, 0, 35]) { const q = a * D, r0 = g * (.13 + .02 * Math.sin(k.t * 40)), r1 = r0 + g * .075; c.beginPath(); c.moveTo(X + Math.cos(q) * r0, Y + Math.sin(q) * r0); c.lineTo(X + Math.cos(q) * r1, Y + Math.sin(q) * r1); c.lineWidth = g * .026; c.strokeStyle = INK; c.stroke(); c.lineWidth = g * .013; c.strokeStyle = '#ffd23e'; c.stroke(); } c.restore(); });
  }, { weg: .7, scharf: [5, 3] });

  // ---------- Profil ----------
  // Ab dem Aufprall: Jacke dunkel vor Naesse, Ruecken im Profil klatschnass mit braunen Spritzern (vom Ruecken her), Spritzer auch auf der Hose
  const seite = (c, i) => { const sn = Math.sin(i.dreh * D); if (Math.abs(sn) < .5) return; const W = i.B.tw / 2, h = i.B.th, a2 = sn * sn, q = -Math.sign(sn), m = (v, p) => lerp(v, v * p, a2), nk = m(W * .42, .92), sc = m(W * 1.02, .76), mi = m(W * 1.02, .82), un = m(W * .94, .84), bau = sn * W * .05, br = sn * W * .06;
    const jacke = k => { k.beginPath(); k.moveTo(-nk, -h - 4); k.quadraticCurveTo(-sc * .96, -h + 2, -sc, -h * .74); k.bezierCurveTo(-mi + bau, -h * .4, -un + bau, -h * .2, -un, 10); k.quadraticCurveTo(0, 22, un, 10); k.bezierCurveTo(un + bau, -h * .2, mi + bau, -h * .4, sc + br, -h * .74); k.quadraticCurveTo(sc * .96 + br, -h + 2, nk, -h - 4); k.closePath(); };
    const X = v => q * W * v, Y = u => -h + (h + 14) * u, punkt = (x, y, r) => { c.beginPath(); ell(x, y, r * .86, r * 1.15)(c); c.fillStyle = '#8a6238'; c.fill(); }; c.save(); c.translate(i.hip[0], i.hip[1]); c.rotate(Math.atan2(i.neck[0] - i.hip[0], i.hip[1] - i.neck[1]));
    for (const [a, b, g] of [[-.02, 1.3, 9], [.12, 1.52, 8], [-.05, 1.72, 6]]) punkt(X(a), Y(b), g);
    c.save(); jacke(c); c.clip(); c.beginPath(); smooth([[X(1.2), Y(-.05)], [X(1.25), Y(.5)], [X(1.2), Y(1.15)], [X(.3), Y(1.15)], [X(-.34), Y(1.1)], [X(-.16), Y(.86)], [X(.14), Y(.7)], [X(-.1), Y(.52)], [X(.22), Y(.34)], [X(.42), Y(.06)]])(c); c.fillStyle = '#4b8872'; c.fill();
    for (const [a, b, g] of [[.5, .92, 17], [.1, .95, 11], [.66, .74, 12], [-.02, .82, 9], [.38, .62, 9], [.6, .46, 8], [-.2, .96, 8], [.26, .8, 6], [.52, .28, 6]]) punkt(X(a), Y(b), g); c.restore();
    c.save(); c.beginPath(); c.rect(q > 0 ? X(.1) : X(3), -h - 30, W * 2.9, h + 80); c.clip(); jacke(c); c.lineWidth = 11 * (T.Look && T.Look.strich || 1); c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); c.restore(); c.restore(); };
  const wNass = { flecken: 2, nass: 1, nah: seite, extra: { top: '#6fb396', cuff: '#7fc2a5', hairC: '#b96f2a' } };
  const zopfTropf = (k, w) => { tropfen(k, w.head[0] + w.ppm * .5, w.head[1] + w.ppm * .56, w.ppm, { p: .5, ab: .12, gr: 1.9 }); tropfen(k, w.head[0] + w.ppm * .5, w.head[1] + w.ppm * .56, w.ppm, { p: .83, ab: .3, gr: 1.5 }); };
  const SP = [.38, .8, -.68]; // Profil: Schatten quer zur Kamera nach links
  const duP = (k, { blick = -90, wo = DU, ...o } = {}) => H.du(k, wo, blick, { imschatten: 1, look: [.1, .62], pitch: .3, noblink: true, ...o });
  // 13 Dein Ei ist fertig
  Z(7, 'BU.prof', k => {
    H.schatten(k, duP(k, { imschatten: 0 }), { ...GEHT(k), dreh: 62, sonne: SP }); H.wiebke(k, WAB, 100, { arms: H.TASCHEN, look: [0, .6], pitch: .3 });
  }, { weg: 0 });
  // 14 Sie seufzt, macht einen Schritt, stellt sich davor
  Z(8, 'BU.prof', k => {
    const a = k.w('macht'), b = Math.max(a + .7, Math.min(k.w('stellt') + .45, k.d - .7)), an = [[0, 0], [lerp(a, b, .55), 0], [b, 1]];
    const w = H.wiebke(k, [[0, ...WAB], [a, ...WAB], [b, ...WV]], [[0, 100], [a, 100], [a + .3, 12], [b - .25, 12], [b + .3, 90]], { legs: [[0, 'stand'], [a, 'walk'], [b, 'stand']], arms: H.TASCHEN, dy: [[0, 0], [.2, -9], [.55, -9], [Math.max(.7, a - .1), 5], [a + .15, 0]], emo: [[0, 'neutral'], [.2, 'tired'], [a, 'neutral']], pitch: .1 });
    const d14 = duP(k, { imschatten: an }), weg = lerp(a, b, .62); H.schatten(k, d14, { ...GEHT(k), dreh: 62, sonne: SP, an: [[0, 1], [weg, 1], [weg + .22, 0]] }); k.sfx('thud', b, .15);
  }, { weg: 0, mood: 'keine', cam: undefined });
  // 15 Du stehst mir im Licht!
  Z(9, 'BU.prof', k => { duP(k, { emo: 'angry', lean: [[0, 0], [.15, 0], [.4, 5]], arms: { L: [.3, .8, 'fist'], R: [.3, .8, 'fist'] } }); H.wiebke(k, WV, 90, { arms: H.TASCHEN, look: [0, -.1], noblink: true }); }, { weg: .3, cam: [900, 500, 1.14] });
  // 16 Ich weiss
  Z(10, 'BU.prof', k => { duP(k, { emo: 'angry' }); H.wiebke(k, WV, 90, { arms: H.TASCHEN, emo: 'deadpan', look: [0, -.15], noblink: true }); }, { weg: .3, cam: [1010, 440, 1.2] });

  const spritz = (c, x, y, r, w, f) => { c.save(); c.translate(x, y); c.rotate(w); c.beginPath(); c.moveTo(r * 1.7, 0); c.bezierCurveTo(r * .9, -r * .5, r * .6, -r, 0, -r); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, true); c.bezierCurveTo(r * .6, r, r * .9, r * .5, r * 1.7, 0); c.fillStyle = f; c.fill(); c.lineWidth = Math.max(1.5, r * .16); c.strokeStyle = 'rgba(70,40,18,.55)'; c.stroke(); c.rotate(-w); c.beginPath(); c.arc(-r * .3, -r * .34, r * .3, 0, 7); c.fillStyle = 'rgba(255,250,236,.92)'; c.fill(); c.restore(); };
  const BRAUN = ['#8a6238', '#97703f', '#a07a4a', '#b08a58'];
  // Von der Strasse gesehen: die Pfuetze steht als braune Wand auf
  const wasserwand = (k, t0) => k.draw(c => { const u = (k.t - t0) / .35; if (u <= 0) return; const v = Math.min(1, u), hh = 1 - (1 - v) * (1 - v), P0 = k.p3(.2, -1.5, -.11), g = P0.ppm, n = 22, p = [], kr = []; for (let i = 0; i <= n; i++) { const a = i / n * 2 - 1, z = hh * (1.2 * Math.pow(1 - a * a, .55) * (.86 + .22 * rnd(i * 7 + 2)) + .05 * Math.sin(k.t * 23 + i)); const q = [P0.x + a * g * 1.75, P0.y - z * g]; p.push(q); kr.push(q); } const weg = [...p, [P0.x + g * 1.8, P0.y + 30], [P0.x - g * 1.8, P0.y + 30]];
    const f = c.createLinearGradient(0, P0.y - 1.7 * g, 0, P0.y); f.addColorStop(0, '#c09864'); f.addColorStop(1, '#7d5630'); c.save(); c.globalAlpha *= .93; c.beginPath(); smooth(weg)(c); c.fillStyle = f; c.fill(); c.restore(); c.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = -.75 + i * .3, q = kr[Math.round((a + 1) / 2 * n)]; c.beginPath(); c.moveTo(q[0], q[1] + g * .14); c.quadraticCurveTo(q[0] + a * g * .2, lerp(q[1], P0.y, .4), q[0] + a * g * .5, lerp(q[1], P0.y, .75)); c.lineWidth = g * (.03 + .03 * rnd(i + 2)); c.strokeStyle = 'rgba(226,240,246,.32)'; c.stroke(); }
    for (let i = 0; i < 40; i++) { const u = i / 39 * (n - 2) + 1, j = Math.floor(u), e = u - j, A = kr[j], B = kr[Math.min(n, j + 1)]; c.beginPath(); c.arc(lerp(A[0], B[0], e), lerp(A[1], B[1], e) + g * .02, g * (.035 + .045 * rnd(i + 5)) * (.4 + .6 * v), 0, 7); c.fillStyle = i % 3 ? '#f3ead8' : '#dccaa8'; c.fill(); }
    for (let i = 0; i < 60; i++) { const a = rnd(i) * 2 - 1, q = kr[Math.round((a + 1) / 2 * n)], h = g * (.05 + .5 * rnd(i + 9)) * v; spritz(c, q[0] + a * h * .7, q[1] - h, g * (.012 + .024 * rnd(i + 3)), Math.PI / 2 + a * -.8, BRAUN[i % 4]); } });
  // 17 Laster
  Z(11, 'BU.hinten', k => {
    const t0 = .1, t1 = k.d - .2;
    H.A(k, 'frau', [-1.62, .5], -20, { arms: 'front', noblink: true }); duP(k); H.wiebke(k, WV, 90, { arms: H.TASCHEN, noblink: true });
    k.prop('e9_laster', { welt: [[0, 7, -2.6, -.12, 'lin'], [t0, 6.5, -2.6, -.12, 'lin'], [t1, -5.5, -2.6, -.12, 'lin']], links: 1, fahr: 1, weit: 4.6, gross: 3.8, schatten: .5 });
    wasserwand(k, k.d * .6); k.shake(.4, Math.max(.3, k.d - .6), 4); k.sfx('engine', .1, .35); k.sfx('horn', t0, .15);
  }, { mood: 'ruhig', weg: .5 });
  // Welle im Profil: trifft Wiebkes Ruecken und fliegt links und rechts an ihr vorbei, hinter ihr bleibt es trocken. vorn: auf der Kameraseite (tief, nie vor den Gesichtern)
  // Hinter Wiebke (von der Kamera weg) fliegt es ueber beide Koepfe hinaus, auf der Kameraseite faellt es neben ihr herunter; vor DU fliegt nichts
  const welle = (k, t0, w, vorn) => k.draw(c => { const t = k.t - t0; if (t < 0 || t > 1.1) return; const g = w.ppm, X = w.x + g * .3;
    for (let i = 0; i < 80; i++) { const v = vorn ? -.9 + 1.5 * rnd(i + 11) : 2.4 + 2.4 * rnd(i + 11), z0 = vorn ? .2 + 1.1 * rnd(i + 5) : 1.0 + 1.1 * rnd(i + 5), t2 = t - rnd(i + 17) * .3; if (t2 < 0) continue; const vz = vorn ? .8 + 1.6 * rnd(i + 23) : 1.3 + rnd(i + 23), x = X + (vorn ? g * .1 : 0) - g * v * t2, z = z0 + vz * t2 - 4.9 * t2 * t2; if (z < 0 || vorn && x < w.x - g * .12) continue; const r = g * (.012 + .024 * rnd(i * 3)); spritz(c, x, w.y - z * g + (vorn ? g * .1 : 0), r, Math.atan2(vz - 9.8 * t2, v), BRAUN[i % 4]); } });
  // Brecher von der Strasse: rollt bis h heran, schlaegt auf den Ruecken, laeuft ab
  const wand = (k, h, w) => k.draw(c => { const t = k.t - h; if (t > .6) return; const g = w.ppm, an = lerp(.8, 1, clamp((t + .32) / .32)), weg = clamp(t / .6), hh = (.6 + .45 * an * an) * Math.pow(1 - weg, .7), x0 = w.x + g * lerp(2.3, .16, an * an), HO = 1.8 * hh * g, y0 = w.y + g * .1, P2 = (a, b) => [x0 + g * a, y0 - HO * b], kl = 1 - weg;
    const p = [P2(3.2, 0), P2(2.4, .36), P2(1.7, .66), P2(1.15, .93), P2(.7, 1.06), P2(.25, 1.07), P2(-.12 * kl, .97), P2(-.26 * kl, .82), P2(-.2 * kl, .72), P2(.0, .8), P2(.2, .74), P2(.32, .55), P2(.26, .28), P2(.08, 0)];
    const f = c.createLinearGradient(0, y0 - HO * 1.08, 0, y0); f.addColorStop(0, '#b08a5a'); f.addColorStop(.5, '#8f673c'); f.addColorStop(1, '#6f4b28'); c.save(); c.beginPath(); smooth(p)(c); c.fillStyle = f; c.fill(); c.lineWidth = 8; c.strokeStyle = 'rgba(62,36,16,.85)'; c.stroke(); c.clip();
    c.lineCap = 'round'; for (const [q, br, al] of [[0, .1, .5], [.3, .05, .35], [.62, .07, .3]]) { const l = [P2(.02 + q * .5, .88 - q * .06), P2(.42 + q * .8, .9 - q * .12), P2(.62 + q * 1.2, .5 - q * .1), P2(.55 + q * 1.4, .05)]; c.beginPath(); c.moveTo(...l[0]); c.bezierCurveTo(...l[1], ...l[2], ...l[3]); c.lineWidth = g * br; c.strokeStyle = `rgba(226,240,246,${al})`; c.stroke(); } c.restore();
    for (let i = 0; i < 16; i++) { const u = i / 15, a = u < .5 ? P2(lerp(-.24, .5, u * 2) * (u < .2 ? kl : 1), lerp(.84, 1.08, Math.sin(u * Math.PI))) : P2(lerp(.5, 2.0, u * 2 - 1), lerp(1.08, .55, u * 2 - 1)); c.beginPath(); c.arc(a[0], a[1], g * (.045 + .035 * rnd(i + 2)), 0, 7); c.fillStyle = i % 3 ? '#f3ead8' : '#dccaa8'; c.fill(); }
    for (let i = 0; i < 22; i++) spritz(c, x0 + g * (-.35 + 1.9 * rnd(i)), y0 - HO * (1.08 - .3 * rnd(i)) - g * .3 * rnd(i + 4), g * (.014 + .02 * rnd(i + 7)), -.5 + rnd(i + 9), BRAUN[i % 4]); });
  // Zopf klappt beim Aufprall ueber die Schulter nach vorn (der eigene ist so lange aus)
  const zopfVorn = (k, h, w) => k.draw(c => { const t = k.t - h, g = w.ppm, a = lerp(82, 152, k.kf([[h, 0], [h + .13, 1, 'out'], [h + .3, 1], [h + .7, .06, 'io']])) * D; let x = w.head[0] + g * .3, y = w.head[1] + g * .1; for (let i = 0; i < 6; i++) { const b = a + (i - 2) * .07, r = g * (.078 - i * .005); x += Math.cos(b) * g * .085; y += Math.sin(b) * g * .085; c.save(); c.translate(x, y); c.rotate(b + (i % 2 ? .5 : -.5)); shape(c, ell(0, 0, r, r * .74), t > 0 ? '#b96f2a' : '#d98a3c', { lw: 7, shW: 8 }); c.restore(); } x += Math.cos(a) * g * .07; y += Math.sin(a) * g * .07; shape(c, ell(x, y, g * .045, g * .045), '#ff8a3c', { lw: 6, sh: false }); x += Math.cos(a) * g * .09; y += Math.sin(a) * g * .09; c.save(); c.translate(x, y); c.rotate(a); shape(c, ell(0, 0, g * .1, g * .055), t > 0 ? '#b96f2a' : '#d98a3c', { lw: 7, shW: 8 }); c.restore(); });
  // 18 Die Welle trifft Wiebkes Ruecken, genau auf "Pfuetze"
  Z([11, 'eine'], 'BU.prof', k => {
    const h = k.w('Pfütze') + .06, leer = k.p3(WV[0], WV[1], 0), q = { x: leer.x, y: leer.y, ppm: leer.ppm }, nach = k.t >= h, vz = k.t > h - .02 && k.t < h + .72;
    nasserBoden(k, clamp((k.t - h - .06) / .2)); welle(k, h, q, false); duP(k); wand(k, h, q);
    const w = H.wiebke(k, WV, 90, { arms: H.TASCHEN, emo: 'deadpan', noblink: true, ...(nach ? wNass : {}), extra: { ...(nach ? wNass.extra : {}), ...(vz ? { zopf: 0 } : {}) }, lean: [[0, 0], [h, 0], [h + .1, 6, 'out'], [h + .6, 0]], pitch: [[0, 0], [h, 0], [h + .1, .25, 'out'], [h + .6, 0]] });
    if (vz) zopfVorn(k, h, w); welle(k, h, q, true); k.sfx('splash', h, .5); k.shake(h, .25, 5);
  }, { weg: .3, cam: [1010, 520, 1.1] });
  // Gehweg klatschnass, darin trocken DUs Umriss: Fuesse an DUs Schuhen, der Kopf zeigt von der Strasse weg. Liegt fest in der Welt, nur auf dem Pflaster (y -.88 bis 2.6). an 0..1
  const { createCanvas } = require('@napi-rs/canvas'), R2 = require('../../engine/rig2');
  const nasserBoden = (k, an = 1) => { if (an < .01) return; const x0 = -2.1, x1 = 3.4, y0 = -.88, y1 = 2.6, w = x1 - x0, h = y1 - y0, { B, sp } = H.mass('du'), s = 1.48 / T.unitsTall(B), X = x => x - x0, Y = y => y1 - y;
    H.inwelt(k, [[x0, y1, .006], [x1, y1, .006], [x0, y0, .006]], w, h, c => { const v = createCanvas(Math.ceil(w * 230), Math.ceil(h * 230)), x = v.getContext('2d'); x.scale(230, 230); x.translate(X(DU[0]), Y(DU[1])); x.scale(s, s); R2.drawChar(x, { ...sp }, { dreh: 0, arms: { L: [.62, .5, 'open'], R: [.62, .5, 'open'] }, legs: 'stand', emo: 'neutral', ruhig: true, noidle: true }, 0);
      const rand = [[-1.95, -.88], [-1.75, -.2], [-1.9, .5], [-1.5, 1.15], [-1.25, 1.75], [-.7, 2.1], [-.1, 2.4], [.6, 2.42], [1.2, 2.2], [1.75, 2.25], [2.2, 1.7], [2.7, 1.3], [2.75, .6], [3.15, 0], [3.1, -.88]]; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.beginPath(); smooth([...rand, [2.9, -1.4], [-1.7, -1.4]].map(([a, b]) => [X(a), Y(b)]))(c); for (let i = 0; i < 22; i++) { const a = rand[i % rand.length], q = .04 + .07 * rnd(i + 3), px = X(a[0] * 1.07 + (rnd(i) - .5) * .4), py = Y(a[1] * 1.05 + .15 * rnd(i + 8)); c.moveTo(px + q, py); c.arc(px, py, q, 0, 7); } c.fillStyle = 'rgba(44,38,66,.5)'; c.fill(); c.globalCompositeOperation = 'source-atop';
      for (const [a, b, l, d] of [[-1.2, .1, .34, .15], [-.6, -.5, .4, .16], [1.5, .2, .36, .15], [1.3, 1.5, .34, .13], [2.2, -.4, .34, .14]]) { const g = c.createLinearGradient(X(a) - l, 0, X(a) + l, 0); g.addColorStop(0, 'rgba(168,214,246,0)'); g.addColorStop(.5, 'rgba(168,214,246,.26)'); g.addColorStop(1, 'rgba(168,214,246,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(X(a), Y(b), l, d, -.12, 0, 7); c.fill(); }
      c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) c.drawImage(v, 0, 0, w, h); c.restore(); }, { spiel: .06, alpha: an }); };
  // 19 DU sucht hinter dem eigenen Schuh, erst links, dann rechts. Daneben liegt der trockene Umriss, keiner sieht hin
  Z([11, 'suchst'], 'BU.boden', k => {
    nasserBoden(k); const m = k.d * .5, q = k.t * 5, w = H.wiebke(k, WV, 90, { arms: 'down', ...wNass, noblink: true, schlag: .1 }); for (const [p2, ab] of [[.5, 0], [.74, .2]]) tropfen(k, w.handR[0], w.handR[1], w.ppm, { p: p2, ab, fall: .62, gr: 1.9 });
    duP(k, { blick: [[0, 150], [m, 150], [m + .55, 262]], wo: [-.1, -.02], legs: 'crouch', crouch: .3, lean: [[0, 26], [.15, 26], [.55, 54], [m, 54], [m + .28, 34], [m + .6, 50]], tilt: [[0, -6], [.15, -6], [.55, -17], [m, -17], [m + .55, 12]], arms: { L: F(.1 + .16 * Math.sin(q), .75, .5 + .12 * Math.cos(q), 'open'), R: F(.1 + .14 * Math.sin(q + 2), .8, .4, 'open') }, pitch: .7, look: [0, 1] }); k.sfx('drip', .3, .15); k.sfx('drip', 1.3, .15);
  }, { weg: .5 });
  // 20 Warum bist du denn nass? Blick auf den tropfenden Aermel
  Z(12, 'BU.prof', k => {
    nasserBoden(k); duP(k, { emo: 'curious', look: [.6, .15], pitch: .1 }); const w = H.wiebke(k, WV, 90, { arms: 'down', emo: 'deadpan', ...wNass, noblink: true }); tropfen(k, w.handR[0], w.handR[1], w.ppm, { p: .45, fall: .7, gr: 1.9 }); tropfen(k, w.handL[0], w.handL[1], w.ppm, { p: .6, ab: .2, fall: .7, gr: 1.6 }); zopfTropf(k, w); nassglanz(k, w, 5); k.sfx('drip', .3, .25); k.sfx('drip', .9, .2);
  }, { weg: .3, cam: [900, 500, 1.14] });
  // 21 Regnet.
  Z(13, 'BU.prof', k => {
    nasserBoden(k); duP(k, { emo: 'neutral', look: [.5, .4] }); const w = H.wiebke(k, WV, 90, { emo: 'deadpan', ...wNass, look: [0, -.05], noblink: true }); tropfen(k, w.head[0] - w.ppm * .385, w.head[1] + w.ppm * .15, w.ppm, { p: .62, ab: .1, fall: 1, gr: 2.1 }); tropfen(k, w.handR[0], w.handR[1], w.ppm, { p: .5, fall: .7, gr: 1.8 }); zopfTropf(k, w); nassglanz(k, w, 5); k.sfx('drip', .55, .25); k.sfx('drip', 1.15, .2);
  }, { weg: .3, cam: [1010, 440, 1.2] });
};
