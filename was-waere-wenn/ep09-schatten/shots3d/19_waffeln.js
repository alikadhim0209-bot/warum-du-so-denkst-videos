// Kapitel 19 "waffeln" (Sa 14:45, Festwiese): Wiebke ist weg, Frau Becker haelt DU fuer eine Figur. Neben DU liegt kein Schatten, neben allen anderen schon. Teil C.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 19), { Z, F } = H, C = require('./_teil_c')(H), { P, shape, line, smooth, shade, kf } = T, cast = require('../cast.js');
  const RAND = '#2b1569', rd = () => 14 * T.Look.strich;   // Kontur als eigene Farbe: line() macht INK-Linien in Fahrten duenner, als Rand unter einer farbigen Linie verschwaenden sie
  const PL = H.PL.FW, U0 = 15, PETROL = '#1f9d8f', TZ = 1.186;
  const DUW = [-5.95, 5.1], TISCH = [-5.65, 6.95], NEBEN = [-6.93, 5.83], NEBENW = [-7.0, 6.0], EURO = [-6.38, 5.52, .4];   // DU etwas naeher am Tisch als PL.FW.DU19, damit Fuesse und Muenze im Bild sind; Becker hinter dem Tisch / neben DU (nah, ganz)
  const RUHE = [.18, .93, 'relax'], BEREIT = { L: F(.3, .3, .72, 'open'), R: F(.12, .24, .78, 'open') };

  const TIEF = { L: F(.3, .55, .5, 'open'), R: F(.12, .5, .56, 'open') };   // noch bereit, aber unter Beckers Gesicht

  // ---------- eigene Requisiten ----------
  // Teigschuessel mit eigenem Kochloeffel: kipp 0 = steht senkrecht im Teig, 1 = liegt auf dem Rand
  P.reg('c19_schuessel', (c, o, t) => {
    P.draw(c, 'e9_teigschuessel', { loeffel: 0 }, t); const a = (4 + 66 * (o.kipp || 0)) * Math.PI / 180;
    c.save(); c.translate(4, -90); c.rotate(a); line(c, [[0, 4], [0, -150]], 25, RAND); line(c, [[0, 4], [0, -150]], 15, '#c98f52'); c.restore();
    shape(c, smooth([[-30, -90], [4, -100], [38, -90], [22, -76], [-18, -76]]), '#f4dfae', { lw: 5, sh: false });
  });
  P.reg('c19_teigfleck', c => { shape(c, smooth([[-104, -4], [-70, -20], [-20, -14], [26, -26], [84, -14], [108, -2], [40, 8], [-50, 8]]), '#f4dfae', { lw: 7, shW: 6 }); });
  P.reg('c19_teller', (c, o, t) => { shape(c, smooth([[-84, -6], [0, -15], [84, -6], [52, 6], [-52, 6]]), '#ffffff', { lw: 7, shW: 6 }); c.translate(0, -48);
    for (let i = 0; i < 4; i++) { const u = (t * .5 + i / 4) % 1; c.save(); c.globalAlpha *= Math.sin(u * Math.PI) * .6; c.fillStyle = 'rgb(70,64,84)'; c.beginPath(); c.ellipse(6 - u * 58 + Math.sin(t * 1.7 + i * 2) * 7, -44 - u * 62, 9 + 13 * u, 9 + 12 * u, 0, 0, 7); c.fill(); c.restore(); }   // niedrig und nach links: nicht vor Schild und Kochloeffel
    P.draw(c, 'e9_waffel', { rauch: 0 }, t); });
  const tisch = (k, kipp = 0, abgelegt = kipp === 1) => { k.prop('c19_schuessel', { welt: [-5.4, 5.98, TZ], kipp, schatten: 0 }); k.prop('c19_teller', { welt: [-5.98, 5.86, TZ], s: 1.12, schatten: 0 }); if (abgelegt) k.prop('e9_loeffel', { welt: [-6.25, 6.08, TZ + .02], s: 1.5, schatten: 0 }); };
  const unten = k => { k.prop('c19_teigfleck', { welt: [-4.95, 5.85, .4], breit: .1 }); k.prop('e9_schuerze', { welt: [-5.8, 6.0, .4], breit: .3 }); };
  // der Euro steckt halb im Gras; sein Schatten ist die Pointe von Z8 und faellt wie alle nach links hinten (von Hand, der gerechnete ist bei so kleinen Dingen kaum zu sehen)
  P.reg('c19_euro', (c, o, t) => { c.save(); c.rotate(.06); c.globalAlpha *= .62; c.fillStyle = 'rgb(6,40,36)'; c.beginPath(); c.moveTo(16, -4); c.bezierCurveTo(-20, -26, -60, -34, -104, -30); c.bezierCurveTo(-150, -26, -150, 4, -104, 8); c.bezierCurveTo(-60, 12, -20, 12, 16, 6); c.closePath(); c.fill(); c.restore(); c.translate(0, -24); P.draw(c, 'e9_muenze', { s2: 1.6 }, t); });
  const euro = (k, w = EURO) => k.prop('c19_euro', { welt: w, schatten: 0 });

  // ---------- Figuren ----------
  const RIG = require('../../engine/rig.js'), lerp = (a, b, u) => a + (b - a) * u, D = Math.PI / 180;
  // Aermel einzeln hochschieben: l, r = 0..1 (0 = unten, 1 = am Ellbogen)
  const aermel = (l, r) => (c, i) => { const q = cast.du.skin, w = i.B.aw; for (const [a, u] of [[i.aL, l], [i.aR, r]]) { if (!a || u < .02 || /^hinten/.test(a.eb)) continue; const p = v => [a.k[0] + (a.h[0] - a.k[0]) * v, a.k[1] + (a.h[1] - a.k[1]) * v], e = .94 - .74 * u; line(c, [p(e), p(.94)], w * 1.02 + rd(), RAND); line(c, [p(e), p(.94)], w * 1.02, q); line(c, [p(e - .12), p(e)], w * 1.22 + rd(), RAND); line(c, [p(e - .12), p(e)], w * 1.22, shade(PETROL, .12)); } };
  // hochgekrempelt: beide Arme kurz (short), dazu der umgeschlagene Rand
  const umschlag = (c, a, w) => { const p = v => [a.s[0] + (a.k[0] - a.s[0]) * v, a.s[1] + (a.k[1] - a.s[1]) * v]; line(c, [p(.56), p(.74)], w * 1.12 + rd(), RAND); line(c, [p(.56), p(.74)], w * 1.12, shade(PETROL, .12)); };
  const krempel = (c, i) => { for (const a of [i.aL, i.aR]) if (a && !/^hinten/.test(a.eb)) umschlag(c, a, i.B.aw); };
  const du = (k, { welt = DUW, extra, ...o } = {}) => H.du(k, welt, 150, { talk: false, front: krempel, ...o, extra: extra || { aermelhoch: 0, short: 1 } });
  const becker = (k, w, b, o = {}) => H.A(k, 'beckerschuerze', w, b, o);
  const LOEFFEL = { R: H.halt('becker', 'e9_loeffel', { rot: -75, s: 1.55 }) }, HAELT = { L: RUHE, R: F(.35, .06, .6) };   // Beckers Kochloeffel: von Z3 bis zum Ende von Z4 immer in derselben Hand, dann liegt er auf dem Tisch
  const hinten = k => becker(k, TISCH, -102, { talk: false, emo: 'neutral', look: [.1, .8], pitch: .3, arms: H.BEIDE(.5, .7) });   // raeumt auf, guckt auf den Tisch
  const uhr = (k, o) => H.uhr(k, U0, o);

  // 1 DU kommt ueber die Wiese auf den Stand zu
  Z(1, 'FW.stand', k => {
    k.sfx('bell', .15, .16); C.stangenwiebke(k); unten(k); tisch(k);
    H.gang(k, 'du', [-4.5, 5.15], DUW, 0, k.d * .66, { talk: false, emo: 'neutral', look: [-.45, .25], pitch: .1, kopf: -24, extra: { aermelhoch: 0 } });
    becker(k, TISCH, -110, { talk: false, look: [0, .6], pitch: .25, arms: H.BEIDE(.5, .7) }); uhr(k, { ein: 1 });
  }, { mood: 'ruhig', weg: [0, .5, 'lin'] });
  // 2 Aermel hoch, einer, dann der andere, wie vor einer Operation
  Z([1, 'krempelst'], 'FW.stand', k => { uhr(k);
    const a = .15, m = k.d * .5, e = k.d * .93, l = kf([[a + .1, 0], [m - .1, 1]], k.t), r = kf([[m + .15, 0], [e, 1]], k.t); k.sfx('swish', a + .1, .25); k.sfx('swish', m + .15, .25); C.stangenwiebke(k); unten(k); becker(k, TISCH, -112, { talk: false, look: [0, .6], pitch: .25, arms: H.BEIDE(.5, .7) }); tisch(k);
    // die andere Hand laeuft am Bund mit: eigener Arm von der Schulter zum Bund, der echte steckt solange hinter dem Ruecken
    const V = F(.38, .74, .72, 'fist'), HINTEN = [-.22, .84, 'relax', 0, 'weg'], eins = k.t < m, u = eins ? l : r;
    const zieht = (c, i) => { aermel(l, r)(c, i); const a = eins ? i.aL : i.aR, b = eins ? i.aR : i.aL, w = i.B.aw, e = .94 - .74 * u, p = v => [lerp(a.k[0], a.h[0], v), lerp(a.k[1], a.h[1], v)], Z0 = p(Math.max(.1, e - .06)), S = b.s, q = RIG.ik(S, Z0, 108, 104, eins ? 1 : -1);
      if (eins) RIG.tube(c, S, q.k, q.b, w, PETROL); else { RIG.tube(c, S, q.k, q.b, w * .72, cast.du.skin); const o = [lerp(S[0], q.k[0], .6), lerp(S[1], q.k[1], .6)]; line(c, [S, o], w * 1.02 + rd(), RAND); line(c, [S, o], w * 1.02, PETROL); umschlag(c, { s: S, k: q.k }, w); }
      RIG.hand(c, 'grip', q.b[0], q.b[1], Math.atan2(q.b[1] - q.k[1], q.b[0] - q.k[0]), 1, w / 54 * 1.05, cast.du.skin); };
    du(k, { emo: 'determined', look: [.1, .7], pitch: .25, extra: { aermelhoch: 0 }, front: zieht, arms: eins ? { L: V, R: HINTEN } : { L: HINTEN, R: V } });
  }, { weg: [.6, 1, 'lin'], cam: [1130, 600, 1.2] });
  // 3 Finger spielen lassen
  Z(2, 'FW.standnah', k => { // ohne grosse Uhr: DUs Haare im Eck
    const f = h => ({ L: [.4, -.02, h, .05, 'front', undefined, .7], R: [.4, -.02, h, .05, 'front', undefined, .7] }); becker(k, TISCH, -112, { talk: false, noblink: true, look: [.1, .7], pitch: .25, arms: H.BEIDE(.5, .7) }); tisch(k);
    du(k, { emo: 'smug', look: [-.35, .1], pitch: .05, arms: [[0, f('open')], [.35, f('grip')], [.6, f('open')], [.85, f('grip')], [1.1, f('open')]] });
  }, { weg: [.35, .6, 'lin'] });
  // 4 Hinter dem Tisch nur Frau Becker
  Z(3, 'FW.stand', k => {
    C.stangenwiebke(k); unten(k); becker(k, TISCH, -112, { talk: false, emo: 'awkward', look: [.2, .3], arms: HAELT, hold: LOEFFEL }); tisch(k);
    du(k, { blick: 128, emo: [[0, 'smug'], [k.w('nur') + .1, 'neutral'], [k.w('Becker') + .2, 'confused']], look: [-.5, .1], pitch: 0, arms: BEREIT }); uhr(k);
  }, { weg: [.3, .65, 'lin'] });
  // 5 Die Waffel, kohlschwarz
  Z([3, 'schwarze'], 'FW.standnah', k => { uhr(k);
    k.sfx('hiss', .1, .18); becker(k, TISCH, -112, { talk: false, emo: 'awkward', look: [-.3, .7], pitch: .25, arms: HAELT, hold: LOEFFEL }); tisch(k);
  }, { weg: .3, scharf: [2.9, 4], cam: [[0, 800, 600, 1.15], [1.3, 790, 610, 1.2, 'lin']] });
  // 6 Der Kochloeffel zeigt in alle Richtungen
  Z(4, 'FW.standnah', k => { uhr(k);
    const w = k.w('Weg'), p = (a, u, v) => ({ L: RUHE, R: F(a, u, v) });
    becker(k, TISCH, -112, { emo: [[0, 'confused'], [w, 'annoyed']], look: [.1, .1], arms: [[0, p(.3, -.1, .6)], [Math.max(.42, w), p(.75, -.35, .5)], [Math.max(.84, w + .42), p(-.3, -.1, .7)]], hold: LOEFFEL }); tisch(k);
  }, { weg: [.3, .6, 'lin'], cam: [860, 500, 1.2] });
  // 7 Unter dem Tisch liegt Wiebkes Schuerze
  Z([4, 'Seit'], 'FW.stand', k => {
    C.stangenwiebke(k); becker(k, TISCH, -112, { emo: 'annoyed', look: [0, .4], arms: HAELT, hold: LOEFFEL }); unten(k); tisch(k); du(k, { blick: 128, emo: 'confused', look: [-.5, .5], arms: BEREIT }); uhr(k);
  }, { weg: .3, cam: [[0, 960, 590, 1.05], [1.2, 955, 600, 1.09, 'lin']] });
  // 8 Der Loeffel im Teig kippt um
  Z([4, 'Mitten'], 'FW.standnah', k => { uhr(k);
    const t1 = k.le(4) - .1; k.sfx('plopp', t1 + .42, .3); becker(k, TISCH, -112, { emo: 'annoyed', look: [-.1, .7], pitch: .25, arms: HAELT, hold: LOEFFEL }); tisch(k, k.kf([[.3, 0], [t1 - .1, .22, 'in'], [t1 + .4, 1, 'in']]), false);
  }, { weg: .6, cam: [820, 580, 1.2] });
  // 9 DU bleibt stehen, Finger noch bereit
  Z(5, 'FW.stand', k => {
    C.stangenwiebke(k); unten(k);
    const g = k.d * .45, zu = [-6.75, 6.95]; becker(k, [[0, ...TISCH], [g, ...TISCH, 'lin'], [k.d, ...zu, 'lin']], [[0, -102], [g - .1, -102], [g + .25, -158]], { talk: false, noblink: true, look: [[0, .1, .8], [g - .3, .1, .8], [g - .1, .5, .1]], pitch: [[0, .3], [g, 0]], legs: [[0, 'stand'], [g, 'walk']], arms: [[0, H.BEIDE(.5, .7)], [g, 'walk']] }); tisch(k, 1); du(k, { emo: 'sad', look: [-.3, .5], arms: BEREIT }); uhr(k);
  }, { mood: 'neugierig', weg: [.2, .5, 'lin'] });
  // 10 Frau Becker sieht genauer hin
  Z([5, 'Frau'], 'FW.standnah', k => {
    const w = d => ({ L: F(-.1, .5 + d, .62, 'open'), R: F(-.1, .46 - d, .7, 'palm') }); tisch(k, 1);
    const g = Math.min(.5, k.d * .4); becker(k, [[0, -7.45, 6.3], [g, ...NEBEN, 'out']], -48, { talk: false, noblink: true, emo: 'curious', look: [.3, .2], legs: [[0, 'walk'], [g, 'stand']], lean: [[0, 0], [g, 0], [k.d * .85, 14]], arms: [[0, w(.05)], [.42, w(-.05)], [.84, w(.05)]] });
    du(k, { emo: 'deadpan', look: [-.2, .6], arms: TIEF, noblink: true });
  }, { weg: [.4, .7, 'lin'] });
  // 11 legt einen Euro ins Gras
  Z([5, 'Euro'], 'FW.stand', k => {
    const t0 = .55; k.sfx('kasse', t0 + .16, .22); C.stangenwiebke(k); unten(k); tisch(k, 1); const FALL = .18; if (k.t >= t0 + FALL) euro(k);
    const tief = { L: F(-.1, .72, .92, k.t < t0 - .06 ? 'grip' : 'open'), R: RUHE }, hoch = { L: F(-.1, .5, .6, 'relax'), R: RUHE };
    du(k, { emo: 'deadpan', look: [-.35, .8], arms: TIEF, noblink: true });
    const B = becker(k, [-7.2, 6.12], -45, { talk: false, emo: 'smile', look: [.2, .7], lean: [[0, 66], [t0 + .1, 70], [t0 + .7, 10]], arms: [[0, tief], [t0 + .25, tief], [t0 + .65, hoch]], hold: k.t < t0 ? { L: H.halt('becker', 'e9_muenze', { s2: 1.6 }) } : {} });
    if (k.t >= t0 && k.t < t0 + FALL) k.draw(c => { const u = (k.t - t0) / FALL, z = k.p3(EURO[0], EURO[1], .46), g = z.ppm / 400; c.save(); c.translate(lerp(B.handL[0], z.x, u), lerp(B.handL[1], z.y, u * u)); c.scale(g, g); P.draw(c, 'e9_muenze', { s2: 1.6 }, 0); c.restore(); }); uhr(k);   // faellt in etwa 5 Bildern von der offenen Hand ins Gras
  }, { weg: 0 });
  // 12 Frau Becker, geruehrt vor Kunst
  Z(6, 'FW.standnah', k => {
    const w = k.w('Und'); tisch(k, 1);
    becker(k, NEBEN, -56, { emo: [[0, 'touched'], [w + .1, 'curious']], look: [.4, .1], arms: [[0, { L: F(-.3, .12, .5, 'open'), R: F(-.3, .2, .42, 'open') }], [w, { L: F(-.3, .12, .5, 'open'), R: RUHE }]] });
    du(k, { emo: 'deadpan', look: [-.2, .6], arms: TIEF, noblink: true });
  }, { weg: [.3, .6, 'lin'] });
  // 13 Sie sucht den Schatten. Ihrer geht mit
  Z([6, 'Schatten'], 'FW.stand', k => {
    const d = k.d * .8, p = [[0, ...NEBENW], [d * .5, -7.3, 5.6, 'lin'], [d, -7.0, 6.2, 'lin']]; C.stangenwiebke(k); unten(k); tisch(k, 1); euro(k);
    becker(k, p, [[0, -60], [d * .12, -112], [d * .45, -112], [d * .62, -230], [k.d, -230]], { emo: 'curious', look: [0, .9], pitch: .4, lean: 16, legs: [[0, 'walk'], [d, 'stand']], arms: 'hips' });
    du(k, { emo: 'deadpan', look: [-.4, .7], arms: TIEF }); uhr(k);
  }, { weg: 0 });
  // 14 DU legt sich die Hand flach auf den Kopf, dahin, wo der Ellenbogen war. Eigener Arm (der echte steckt hinter dem Rumpf): aussen am Ohr vorbei, Hand liegt auf dem Scheitel. u 0 = haengt, 1 = liegt oben
  const WEG = { L: RUHE, R: [-.22, .84, 'relax', 0, 'weg'] };
  const kopfarm = (u, druck = 0) => {
    const teil = vorn => (c, i) => { const r = i.B.hr, n = i.neck, w = i.B.aw, z = Math.cos(i.dreh * D), hx = n[0] + Math.sin(i.dreh * D) * r * .05, hy = n[1] - r * .9, S = [n[0] + (i.B.tw * .5 - w * .22) * z, n[1] + w * .62], b = Math.sin(u * Math.PI) * 60;
      const K = [lerp(S[0] + 16, hx + r * 1.36, u) + b * .5, lerp(S[1] + 88, hy + r * .12, u)], h = [lerp(S[0] + 12, hx + r * .42, u) + b * 2.4, lerp(S[1] + 172, hy - r * 1.42 + druck, u)], a = Math.atan2(h[1] - K[1], h[0] - K[0]), top = '#1f9d8f';
      if (!vorn || u < .45) { const e = [lerp(S[0], K[0], .6), lerp(S[1], K[1], .6)]; for (const [f, d] of [[RAND, rd()], [cast.du.skin, 0]]) line(c, [S, K, K, h], w * .72 + d, f); line(c, [S, e], w * 1.02 + rd(), RAND); line(c, [S, e], w * 1.02, top); umschlag(c, { s: S, k: K }, w); }
      if (vorn) RIG.hand(c, 'relax', h[0] - (u > .45 ? 14 : 0), h[1] + (u > .45 ? 4 : 12), u > .45 ? lerp(a, Math.PI - .5, Math.min(1, (u - .45) / .4)) : a, 1, w / 54 * lerp(1.05, 1.5, u), cast.du.skin); };
    return { arms: WEG, behind: u >= .45 ? teil(false) : undefined, front: teil(true) }; };
  Z(7, 'FW.stand', k => {
    const h = k.w('Hand') - .1; C.stangenwiebke(k); unten(k); euro(k); uhr(k);
    const g = Math.min(1.25, k.d * .6); becker(k, [[0, -6.95, 6.9], [g, ...TISCH, 'lin']], [[0, -32], [g * .85, -32], [g + .3, -102]], { talk: false, noblink: true, look: [.1, .7], pitch: .25, legs: [[0, 'walk'], [g, 'stand']], arms: [[0, 'walk'], [g, H.BEIDE(.5, .7)]] }); tisch(k, 1);
    du(k, { emo: 'neutral', look: [-.1, .5], ...kopfarm(k.kf([[h, 0], [h + .55, 1, 'io']])), noblink: true });
  }, { mood: 'keine', weg: [.1, .4, 'lin'], cam: [1040, 640, 1.15] });
  // 15 da ist nichts
  Z([7, 'nichts'], 'FW.standnah', k => {
    const dr = H.eingesunken(k, .2); tisch(k, 1); hinten(k); du(k, { welt: [-6.0, 5.32], emo: 'sad', look: [-.1, .2], pitch: 0, ...kopfarm(1), dy: dr, noblink: true });
  }, { weg: .3, scharf: [2.6, 4] });
  // 16 DU guckt nach unten: der Euro hat einen Schatten
  const schluss = (k, u, o) => { C.stangenwiebke(k); unten(k); hinten(k); tisch(k, 1); euro(k); du(k, { emo: 'worried', ...(u > 0 ? kopfarm(u) : { arms: 'down' }), noblink: true, ...o }); uhr(k); };
  const runter = [-.45, 2.5], NEIG = -14;   // Blick nach links: vorgebeugt ist negativ
  Z(8, 'FW.stand', k => { const a = .12, b = Math.min(.75, k.w('nach') + .35); schluss(k, k.kf([[0, 1], [.38, 0, 'io']]), { look: [[0, -.1, .2], [a, -.1, .2], [b, ...runter]], pitch: [[0, 0], [a, 0], [b, .3, 'io']], lean: [[0, 0], [a, 0], [b, NEIG, 'io']] }); }, { weg: [0, .15, 'lin'] });
  // 17 sonst nichts. Halten
  Z([8, 'auch'], 'FW.stand', k => schluss(k, 0, { look: runter, pitch: .3, lean: NEIG }), { weg: 0, cam: [1010, 640, 1.2] });
};
