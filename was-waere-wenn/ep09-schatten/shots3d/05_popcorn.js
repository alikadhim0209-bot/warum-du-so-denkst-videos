// Kapitel 5: Weil alle fuer die Arbeit lernen, gibt es die Arbeit.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 5), TA = require('./_teil_a')(H, T), { Z, PL, F } = H, { P, shape, line, rr, ell, poly, smooth, rnd } = T, tl = Math.max;
  const DU = TA.HOF.DU, JU = [-1.2, -3.85], blau = { ...H.POSE.schreibt };
  // Klasse: feste Plaetze an den Nebentischen, dahinter auf der Bank an der Rueckwand
  const TISCH = [['mit1', -.62, 2.62], ['freund2', .3, 2.62], ['mit2', -2.75, 1.52], ['mit3', -1.88, 1.52], ['kind3', 1.52, 2.4], ['mit4', 2.42, 2.4]], BANK = [['mit5', -3.0, 3.0], ['freund1', -2.1, 3.0], ['mit7', -1.2, 3.0]];
  const SCHREIB = { L: F(-.1, .5, .7, 'relax'), R: F(-.05, .46, .8) }, HOCH = 'up', TISCHHAND = { L: F(0, .5, .7, 'relax'), R: F(0, .5, .7, 'relax') };
  const klasse = (k, o = {}) => { for (const [i, [n, x, y]] of [...BANK, ...TISCH].entries()) if (i > 2 || /_klasse$/.test(k.shot.opt.fahrt)) H.sitz(k, n, { welt: [x, y], blick: -90, seat: i < 3 ? undefined : 150, z: .45 }, { talk: false, phase: i * .4, ...(o.f ? o.f(i, n) : { arms: SCHREIB, pitch: .3, look: [0, .7], stift: 1 }) }); };
  const uhr2 = (k, h, m) => zeiger(k, 'uhr2', h, m, .25);
  // Zeiger flach auf dem Zifferblatt gemalt (als Requisit schneidet die schraege Wand den Minutenzeiger an); re = Richtung nach rechts auf dem Blatt
  const zeiger = (k, anker, h, m, rad, re = [1, 0]) => { const f = k.q3.F.anker || {}, q = f[anker]; if (!q) throw new Error('Anker fehlt: ' + anker); const e = (a, b) => [q[0] + re[0] * a * rad + re[1] * .012, q[1] + re[1] * a * rad - re[0] * .012, q[2] + b * rad]; H.inwelt(k, [e(-1, 1), e(1, 1), e(-1, -1)], 2 * rad, 2 * rad, c => { c.translate(rad, rad); c.scale(rad / 100, rad / 100); P.draw(c, 'e9_zeiger', { h, m }, 0); }, { hinter: 0 }); };
  const EIMER = [.58, 1.92], PULT = .77;

  // Besen, Griff im Ursprung, Borsten unten
  P.reg('pop_besen', c => { line(c, [[0, -190], [0, 330]], 26); line(c, [[0, -190], [0, 330]], 14, '#d9a45a'); shape(c, poly([[-62, 330], [62, 330], [78, 420], [-78, 420]]), '#e8b84f', { lw: 8, shW: 16 }); for (let i = -2; i <= 2; i++) line(c, [[i * 22, 352], [i * 27, 412]], 5, '#b57f2c'); shape(c, rr(-68, 312, 136, 30, 8), '#e2483d', { lw: 8, shW: 8 }); });

  // Stulle fuer den Umriss: runde Scheibe, biss 0..2 = angebissene Stellen links oben (vom Mund her)
  P.reg('pop_brot', (c, o) => { const B = [[-70, -6, 40], [-52, -58, 36]].slice(0, o.biss || 0), q = []; for (let i = 0; i < 120; i++) { const a = i / 120 * 2 * Math.PI, dx = Math.cos(a), dy = Math.sin(a); let r = 76 - 8 * Math.abs(dy); for (const [u, v, R] of B) { const b = dx * u + dy * v, d = b * b - (u * u + v * v - R * R); if (b > 0 && d > 0) r = Math.min(r, b - Math.sqrt(d)); } q.push([dx * r, -56 + dy * r]); } shape(c, poly(q), '#e8b84f', { lw: 5, sh: false }); });
  P.reg('pop_blaetter', c => { for (let i = 0; i < 9; i++) shape(c, rr(-88 + (rnd(i) - .5) * 16, -14 - i * 11, 176, 14, 3), i % 3 ? '#fffdf4' : '#f1ead6', { lw: 6, sh: false }); });

  // Umriss im Profil, Ursprung = Schuhe: sitzt auf nichts, Ruecken krumm, Zunge raus; schreib 0 | 1 = Hand kritzelt mit Stift
  const glied = (c, p, w) => { c.beginPath(); c.moveTo(...p[0]); for (const q of p.slice(1)) c.lineTo(...q); c.lineCap = c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = '#000'; c.stroke(); };
  P.reg('pop_sitzt', (c, o, t) => { const u = o.schreib ? 1 : 0, wx = u * (Math.sin(t * 17) * 15 + ((t * 40) % 34) - 17), wy = u * Math.sin(t * 23) * 9, n = u * Math.sin(t * 8.5) * 5, fl = f => { c.beginPath(); f(c); c.fillStyle = '#000'; c.fill(); };
    glied(c, [[0, -24], [-6, -176], [-222, -186]], 62); fl(smooth([[-34, 2], [-34, -44], [10, -56], [66, -30], [78, 2]]));
    c.beginPath(); c.moveTo(-222, -190); c.quadraticCurveTo(-296, -330, -176, -420); c.lineCap = 'round'; c.lineWidth = 104; c.strokeStyle = '#000'; c.stroke();
    c.save(); c.translate(-96, -492 + n); c.rotate(.2); fl(ell(0, 0, 118, 110)); for (const [x, y, q] of [[-112, 10, 44], [-104, -52, 50], [-60, -104, 52], [4, -122, 52], [62, -96, 44]]) fl(ell(x, y, q)); fl(ell(122, 14, 24, 19)); if (u) fl(ell(116, 66, 30, 15, .25)); c.restore();
    if (u) { const h = [86 + wx, -300 + wy]; glied(c, [[-170, -388], [-66, -282], h], 44); fl(ell(h[0], h[1], 32, 28)); glied(c, [[h[0] + 34, h[1] - 62], [h[0] + 6, h[1] + 62]], 13); } else glied(c, [[-170, -388], [-100, -268], [-20, -236]], 44); });
  const sitzschatten = (k, o = {}) => k.prop('pop_sitzt', { welt: DU, dick: .02, weit: 2, umriss: { rgb: [22, 40, 122], kraft: .8, kante: 1.2, sonne: [.86, -.34, -.42], karte: false, weit: 7, nur: true }, ...o });
  // Schreibende Arme ueber der Tischplatte (die Figur selbst verschwindet hinter dem Pult)
  const HAUT = require('../cast.js').du.skin, STOFF = require('../cast.js').du.top;
  const armeImSpiel = { L: [-.1, .45, 'relax', 0, 'back', undefined, -.2], R: [-.1, .45, 'relax', 0, 'back', undefined, -.2] };
  const schreibarme = (k, f, zunge) => k.draw((c, t) => { const g = f.ppm, p = (x, y, z) => { const q = k.p3(x, y, z); return [q.x, q.y]; }, wx = Math.sin(t * 17) * .012 + ((t * .11) % .09), wy = Math.sin(t * 23) * .008, w = .115 * g, nx = f.neck[0], ny = f.neck[1] + .1 * g;
    const hand = (h, q) => { shape(c, ell(h[0], h[1], .062 * g, .05 * g), HAUT, { lw: 7 * T.Look.strich, shW: 8 }); for (let i = 0; i < 2; i++) line(c, [[h[0] - .02 * g + i * .03 * g, h[1] + .012 * g], [h[0] - .024 * g + i * .03 * g, h[1] + .04 * g]], 4, '#2a2140'); };
    const h1 = p(-.62, .06, .76), h2 = p(-.42 + wx, .0 + wy, .775);
    T.tube(c, [nx - .16 * g, ny], p(-.74, .34, .84), h1, w, STOFF); hand(h1);
    const sp = p(-.45 + wx, -.07 + wy, .715), e = [h2[0] + .06 * g, h2[1] - .13 * g]; T.tube(c, [nx + .16 * g, ny], p(-.16, .34, .84), h2, w, STOFF); line(c, [sp, e], .034 * g); line(c, [sp, e], .02 * g, '#ffc52e'); hand(h2);
    if (zunge) { const m = [f.head[0] + zunge[0] * f.r, f.head[1] + zunge[1] * f.r]; shape(c, smooth([[m[0] - .1 * f.r, m[1]], [m[0] + .1 * f.r, m[1]], [m[0] + .1 * f.r, m[1] + .14 * f.r], [m[0], m[1] + .19 * f.r], [m[0] - .1 * f.r, m[1] + .14 * f.r]]), '#f07a8c', { lw: 6 * T.Look.strich, sh: false }); } });
  // male nur ausserhalb des Pults (Platte und alles darunter)
  const ohnePult = (k, male) => { const c = k.ctx, p = (x, y) => { const q = k.p3(x, y, .72); return [q.x, q.y]; }, a = p(-.87, .3), b = p(.87, .3), d = p(.87, -.3), e = p(-.87, -.3); c.save(); c.beginPath(); c.rect(-500, -500, 3000, 2200); poly([a, b, d, [d[0], 1700], [Math.min(a[0], e[0]) - 200, 1700], [Math.min(a[0], e[0]) - 200, a[1]]])(c); c.clip('evenodd'); male(); c.restore(); };

  // ---------- Hof, fuenf vor acht ----------
  const hofuhr = k => zeiger(k, 'uhr', 7, 55, .42, [.669, -.743]);
  const jule = (k, o = {}, w = JU) => H.jule(k, w, 145, { umriss: { rgb: [62, 40, 62], kraft: .34, kante: 7, sonne: [.86, -.34, -.42], karte: false, weit: 7 }, look: [.5, .5], pitch: .15, ...o }), ZEIGT = { L: [.6, -.02, 'point', 0, 'front', undefined, .4], R: [.18, .93, 'relax'] };
  Z(1, 'HO.f_atot', k => { hofuhr(k); sitzschatten(k); H.du(k, DU, 25, {}); jule(k, { emo: 'curious' }, [-1.7, -4.45]); }, { weg: [0, .6, 'lin'], mood: 'spannung', cam: [960, 580, 1.08] });
  Z([1, 'Jule'], 'HO.f_a5nah', k => { sitzschatten(k); jule(k, { emo: 'curious', look: [.6, .4] }); H.du(k, DU, 25, {}); TA.uhr(k, '8:55', [1.5, -1.95, 0]); }, { weg: .5 });
  Z([1, 'schneller'], 'HO.f_aboden', k => { sitzschatten(k, { schreib: 1 }); H.du(k, DU, 25, {}); jule(k, { emo: 'annoyed', lean: [[.15, 0], [.6, 10]], arms: [[0, 'down'], [.2, ZEIGT]], look: [.6, .5] }); }, { cam: [1060, 560, 1.1], weg: [.5, .9, 'lin'] });
  Z(2, 'HO.f_a5nah', k => { sitzschatten(k, { schreib: 1 }); jule(k, { emo: 'determined', lean: 5, arms: ZEIGT }); H.du(k, DU, 25, {}); }, { weg: [.1, .7, 'lin'] });
  Z([2, 'Wir'], 'HO.f_atot', k => { hofuhr(k); sitzschatten(k, { schreib: 1 }); H.du(k, DU, 25, { kopf: [[.3, 0], [.8, -40]], look: [0, .2] }); jule(k, { emo: 'shocked', lean: [[0, 8], [.35, 0]], arms: [[0, 'down'], [.15, 'call']], look: [0, 0], pitch: -.1 }, [-1.7, -4.45]); }, { weg: [.6, .95, 'lin'], cam: [960, 580, 1.08] });

  // ---------- Alle lernen ----------
  const hochbuch = (c, i) => { const u = H.mass('mit1').U * 1.05; c.save(); c.translate(i.neck[0] + Math.sin(i.dreh * Math.PI / 180) * 34, i.neck[1] + 6); c.scale(u, u); P.draw(c, 'e9_buch', { art: 'offen' }, 0); c.restore(); };
  const stufe = (k, hm) => { const R = [[8.05, .45, [-6.35, -5.45, -4.55, -3.65]], [7.5, .15, [-6.7, -5.8, -4.95, -4.1, -3.3]]]; let i = 0; for (const [y, z, xs] of R) for (const x of xs) { const n = H.KLASSE[(i * 3 + 1) % 14], j = i++; H.sitz(k, n, { welt: [x, y, z], blick: -90, z: .34 }, { arms: H.BEIDE(0, .72), pitch: .35, look: [Math.sin(k.t * 4 + j * 1.3) * .5, .7], emo: ['worried', 'determined', 'neutral', 'confused'][j % 4], front: hochbuch, talk: false, phase: j * .4 }); } };
  Z(3, 'HO.f_treppe', k => { stufe(k); k.sfx('paper', .3, .25); k.sfx('paper', 1.3, .2); }, { weg: [0, .7, 'lin'] });
  // Klo: Tuer von aussen, unten offen (gemalt, die Klassentuer reicht bis zum Boden)
  P.reg('pop_klo', (c, o, t) => {
    shape(c, rr(-1200, -900, 2400, 1500, 0), '#dfeee6', { lw: 0, sh: false }); for (let i = -8; i <= 8; i++) line(c, [[i * 140, -900], [i * 140, 330]], 5, '#bcd6cb'); for (let j = -6; j <= 2; j++) line(c, [[-1200, j * 140 + 40], [1200, j * 140 + 40]], 5, '#bcd6cb');
    shape(c, rr(-1200, 330, 2400, 600, 0), '#a9b7c4', { lw: 8, sh: false }); shape(c, rr(-420, 130, 840, 210, 0), '#5d7286', { lw: 0, sh: false }); shape(c, rr(-420, 280, 840, 62, 0), '#8496a6', { lw: 0, sh: false });
    const FU = [['#e2557a', '#40508a'], ['#ffc52e', '#6b5a4b'], ['#4f8fe0', '#3f6b5a'], ['#5db04a', '#4b5266']];
    FU.forEach(([s, h], i) => { const x = -300 + i * 200, tip = Math.max(0, Math.sin(t * 5 + i * 1.7)) * 12 * (i % 2); for (const d of [-1, 1]) { const X = x + d * 34; shape(c, rr(X - 22, 90, 44, 190, 6), h, { lw: 9, shW: 12 }); shape(c, rr(X - 19, 246, 38, 26, 5), '#fffdf4', { lw: 7, sh: false }); const y = d > 0 ? tip : 0; shape(c, smooth([[X - 32, 322], [X - 30, 276 - y * .3], [X, 262 - y], [X + 30, 276 - y], [X + 36, 316 - y], [X, 326 - y * .5]]), s, { lw: 9, shW: 12 }); } });
    c.save(); c.translate(120, 210); c.rotate(-.3 + Math.sin(t * 2) * .05); c.scale(1.5, 1.5); P.draw(c, 'e9_mathebuch', {}, t); c.restore();
    for (const d of [-1, 1]) shape(c, rr(d * 480 - 60, -900, 120, 1240, 4), '#3f8f88', { lw: 10, shW: 20 });
    shape(c, rr(-420, -900, 840, 1040, 8), '#57aaa2', { lw: 12, shW: 40 }); c.beginPath(); rr(-340, -330, 680, 400, 12)(c); c.lineWidth = 8; c.strokeStyle = '#3f8f88'; c.stroke(); shape(c, rr(300, -170, 80, 40, 14), '#e0b04a', { lw: 8, shW: 8 }); shape(c, ell(340, -60, 24, 24), '#fffdf4', { lw: 8, sh: false }); shape(c, rr(322, -66, 36, 14, 3), '#e2483d', { lw: 0, sh: false });
    c.save(); c.translate(0, -190); c.scale(2.3, 2.3); P.draw(c, 'e9_klotuerschild', {}, t); c.restore(); });
  H.bild([3, 'Auf', 2], k => { H.voll(k, 'pop_klo', { x: 960, y: 640, s: [[0, 1], [k.d, 1.05, 'lin']] }); k.sfx('paper', .35, .25); }, { grund: '#dfeee6' });
  Z([3, 'Hausmeister'], 'HO.f_treppe', k => { stufe(k); H.ente(k, [-3.25, 5.75], 20); const u = Math.max(.5, k.w('sicherheitshalber')), kipp = 180 + 14 * Math.sin(T.clamp((k.t - u) / .35) * Math.PI);
    H.A(k, 'hausmeister', [-2.55, 6.2], -118, { emo: 'worried', noblink: true, talk: false, pitch: .45, look: [-.55 + Math.sin(k.t * 4) * .2, 1], kopf: -14, arms: { L: F(-.1, .12, .75), R: [.66, .42, 'grip', 0, 'front', undefined, .15] }, hold: { R: H.halt('hausmeister', 'pop_besen', { rot: -5, under: true }), L: H.halt('hausmeister', 'e9_mathebuch', { rot: kipp, y: 30, s: 1.35, under: true }) } }); k.sfx('paper', u, .2); k.sfx('flap', u + .2, .12); }, { weg: [0, .15, 'lin'] });

  // ---------- Brandt ----------
  Z(4, 'KS.tuerauf', k => { H.inwelt(k, [[2.5, 3.52, 2.06], [3.4, 3.52, 2.06], [2.5, 3.52, 1.94]], .9, .12, c => { c.fillStyle = '#f0b45c'; c.fillRect(0, 0, .9, .12); }, { hinter: 0 }); H.gang(k, 'brandt', [2.86, 3.0], [2.1, 2.3], .15, tl(1, k.d - .5), { emo: 'happy', talk: false, schlag: 0, arms: { L: F(.3, .45, .6), R: F(.3, .45, .6) }, hold: { L: H.halt('brandt', 'e9_popcorn', { y: 60, s: 1.35, under: true }), R: H.halt('brandt', 'e9_filmrolle', { y: 0 }) } }); k.sfx('bell', .15, .4); k.sfx('door', .1, .3); }, { weg: .5, mood: 'froehlich' });
  const LANG = f => ({ dims: { ...(H.mass('brandt').sp.dims || {}), arm: H.mass('brandt').B.arm.map(v => v * f) } }), taf = (k, m) => { zeiger(k, 'uhr', 8, m, .25); k.prop('e9_filmrolle', { welt: [1.2, 2.2, PULT + .13], schatten: 0, s: .72 }); }, RUH = [.16, .7, 'relax'];
  const brandt = (k, b, o, w = PL.KS.BRANDT.welt) => H.A(k, 'brandt', w, b, { extra: LANG(1.3), ...o }), eimer = (k, o = {}) => k.prop('e9_popcorn', { welt: [...EIMER, PULT], schatten: 0, s: 1.05, ...o }), korn = (k, o = {}) => k.prop('e9_popkorn', { welt: [.9, 1.8, PULT + .02], schatten: 0, s: 1.3, ...o });
  // Hand am Eimerrand: am Pult, angehoben, hinter das Pult
  const EIM = H.halt('brandt', 'e9_popcorn', { x: 50, y: 88, s: 1.05, under: true });
  Z([4, 'Popcorn'], 'KS.tafel', k => { taf(k, 15); const t = .32, da = k.t >= t; if (da) eimer(k); brandt(k, -60, { emo: 'happy', talk: false, tiefe: -.7, noblink: true, arms: { L: RUH, R: [T.kf([[0, .82], [t, .95]], k.t), T.kf([[0, -.05], [t, .18, 'in']], k.t), 'grip', 0, 'front', undefined, .1] }, hold: da ? undefined : { R: EIM } }); if (k.t > t - .05) korn(k, { welt: [[0, .8, 1.8, 1.2], [t - .05, .8, 1.8, 1.2], [t + .2, .9, 1.8, PULT + .02, 'in'], [99, .9, 1.8, PULT + .02]] }); k.sfx('plopp', t, .3); }, { weg: .5 });
  const igel = (k, p) => H.inwelt(k, [[.16, 3.35, 2.05], [1.26, 3.35, 2.05], [.16, 3.35, 1.3]], 1.1, .75, c => { c.translate(.55, .36); c.scale(.00112, .00112); P.draw(c, 'e9_igel', { p }, k.t); }, { spiel: .12 });
  Z(5, 'KS.tafel', k => { taf(k, 15); eimer(k); korn(k); brandt(k, -65, { emo: 'happy', extra: undefined, arms: [[0, 'down'], [.2, { L: F(-.12 + .03 * Math.sin(k.t * 9), .42, .6, 'open'), R: F(-.12 - .03 * Math.sin(k.t * 9), .42, .6, 'open') }]] }); }, { weg: .5, cam: [900, 560, 1.15] });
  Z([5, 'Wie'], 'KS.tafel', k => { taf(k, 15); const e = tl(.8, k.w('Igel') - .1), u = T.clamp((k.t - .1) / (e - .3)), v = Math.min(1, u / .55), w = (196 + 176 * v) * Math.PI / 180, z = T.clamp((u - .55) / .08), zx = T.kf([[0, 0], [1, 1]], z), hx = .25 + .49 * Math.cos(w) + zx * (-.06 + .1 * Math.sin(k.t * 21)), hy = -.83 + .3 * Math.sin(w) + zx * (-.02 + .07 * Math.cos(k.t * 27)), zu = k.t > e - .15; igel(k, u); brandt(k, [[0, 62], [e - .2, 62], [e + .3, -60]], { emo: 'smile', legs: [[0, 'stand'], [e - .15, 'walk'], [e + .3, 'stand']], arms: zu ? [[0, 'down']] : { R: RUH, L: [hx, hy, 'grip', 0, 'front', undefined, .1] }, extra: LANG(1.3 - .3 * T.clamp((k.t - e + .2) / .3)), hold: zu ? undefined : { L: H.halt('brandt', 'e9_kreide', { rot: -50, s: 2, x: 16, y: -30 }) } }, [[0, .02, 2.8], [e - .15, .02, 2.8], [e + .3, -.5, 2.5]]); eimer(k); korn(k); k.sfx('zip', .2, .3); }, { weg: [.5, .8, 'lin'] });
  const melden = (k, ab, auf) => { zeiger(k, 'uhr', 8, 16, .25); const f = i => { const q = tl(.15, ab + rnd(i * 3) * .14); return { arms: auf ? [[0, TISCHHAND], [q, HOCH]] : [[0, HOCH], [q, TISCHHAND]], emo: auf ? 'happy' : [[0, 'happy'], [q + .15, 'deadpan']], lang: 1 + .42 * T.clamp((auf ? k.t - q : q + .3 - k.t) / .3) }; }; const L = (n, i) => { const { lang, ...q } = f(i), { B, sp } = H.mass(n); return { ...q, talk: false, extra: { dims: { ...(sp.dims || {}), arm: B.arm.map(v => v * lang) } } }; }; klasse(k, { f: (i, n) => L(n, i) }); H.sitz(k, 'jule', PL.KS.JULE, L('jule', 11)); H.sitz(k, 'du', PL.KS.DU, { ...L('du', 12), look: [0, 0], pitch: 0 }); };
  Z(6, 'KS.klasse', k => { melden(k, .2, true); k.sfx('whoosh', .2, .35); }, { weg: [0, .5, 'lin'], mood: 'keine' });
  Z([6, 'hoch'], 'KS.tafel', k => { taf(k, 15); igel(k, 1); eimer(k); korn(k); brandt(k, -70, { extra: undefined, talk: false, noblink: true, emo: [[0, 'neutral'], [.45, 'smug']] }); }, { weg: .5 });
  Z(7, 'KS.tafel', k => { taf(k, 16); const t = k.t, e = tl(1.35, k.d - .6), da = t < .5, weg = [[0, .3, .7], [.4, .95, .18], [.6, .95, .18], [.9, .93, -.06], [1.0, .92, -.06], [e, .6, 1.05]], q = i => T.kf(weg.map(v => [v[0], v[i]]), t); igel(k, 1); if (da) eimer(k); korn(k);
    brandt(k, -68, { talk: false, noblink: true, emo: 'smug', tiefe: t < .95 ? -.7 : 0, arms: { L: RUH, R: [q(1), q(2), 'grip', 0, 'front', undefined, .1] }, hold: da ? undefined : { R: EIM } }); k.sfx('creak', .6, .15); }, { weg: .5, cam: [900, 560, 1.15] });
  // Stapel: rechte Hand traegt von unten, linke haelt die linke Kante; auf dem Pult gehen die Haende auf
  Z(8, 'KS.tafel', k => { taf(k, 16); const t = k.t, auf = .26, da = t >= auf, h = T.kf([[0, -.1], [auf, .3, 'in']], t), v = T.kf([[auf + .25, 0], [auf + .6, 1]], t); igel(k, 1); korn(k); if (da) k.prop('pop_blaetter', { welt: [.47, 1.86, PULT], schatten: 0 });
    brandt(k, -52, { emo: 'determined', tiefe: -.8, arms: { L: F(-.62 + .3 * v, h + .35 * v, .5, da ? 'open' : 'grip'), R: [.98 - .5 * v, h + .1 + .35 * v, da ? 'open' : 'palm', 0, 'front', undefined, .1] }, hold: da ? undefined : { R: H.halt('brandt', 'pop_blaetter', { x: 0, y: -8, under: true }) } });
    k.sfx('thud', auf, .4); k.sfx('paper', auf + .02, .3); k.shake(auf, .2, 5); }, { weg: .5 });
  Z([8, 'schade'], 'KS.klasse', k => { melden(k, .25, false); k.sfx('slide_down', .25, .2); }, { weg: [.5, .8, 'lin'] });

  // ---------- Fuenf vor neun ----------
  // Sonnenfleck der Kulisse an der rechten Wand uebermalen: dort muesste sonst DUs Schatten zu sehen sein, der kommt erst in Z12
  const fleckweg = k => H.inwelt(k, [[3.77, 3.35, .93], [3.77, -1.6, .93], [3.77, 3.35, .13]], 4.95, .8, c => { c.fillStyle = '#5a8c68'; c.fillRect(0, .04, 4.95, .76); }, { spiel: .14, weich: 5 });
  const paar = (k, d, j) => { const ju = H.sitz(k, 'jule', PL.KS.JULE, { arms: SCHREIB, stift: 1, pitch: .3, look: [0, .7], ...j }), { zunge, still, ...dd } = d, du = H.sitz(k, 'du', PL.KS.DU, { arms: armeImSpiel, pitch: .5, look: [0, .8], ...dd }); if (!still) schreibarme(k, du, zunge); return [du, ju]; };
  Z(9, 'KS.beide', k => { fleckweg(k); uhr2(k, 8, 55); klasse(k); const [du] = paar(k, { emo: 'neutral', noblink: true, zunge: [.12, .52], look: [.1, 1] }, {}); ohnePult(k, () => H.einrasten(k, du, tl(.3, Math.min(k.w('krumm'), k.d - .9)))); }, { weg: [0, .6, 'lin'], mood: 'schleich' });
  Z(10, 'KS.du', k => { fleckweg(k); uhr2(k, 8, 55); klasse(k); paar(k, { emo: 'annoyed', look: [.7, .1], pitch: .25, kopf: 22 }, { talk: false }); }, { weg: .5 });
  Z([10, 'weil'], 'KS.beide', k => { fleckweg(k); uhr2(k, 8, 55); klasse(k); paar(k, { emo: 'annoyed', look: [.7, 0], kopf: 30 }, { talk: false }); }, { weg: [.4, .8, 'lin'] });
  Z(11, 'KS.jule', k => { zeiger(k, 'uhr', 8, 55, .25); klasse(k); const m = k.w('damit'); paar(k, { talk: false, emo: 'neutral' }, { stift: 1, pitch: 0, noblink: true, emo: 'deadpan', kopf: [[0, 30], [m - .2, 30], [m + .3, -35]], look: [[0, .7, 0], [m - .2, .7, 0], [m, -.7, 0]] }); }, { weg: .5 });
  const wand = (k, o) => H.schatten(k, [3.66, .95, 0], { sonne: [1, 0, -.04], s: 1.28, kraft: .85, weit: 1.5, ...o });
  const guck = (k, a, b) => { uhr2(k, 8, 55); klasse(k); paar(k, { still: 1, arms: H.POSE.schreibt.arms, talk: false, emo: 'neutral', noblink: true, pitch: 0, kopf: a, look: b }, { talk: false, pitch: 0, noblink: true, emo: 'neutral', kopf: a, look: b }); };
  const ISST = [.2, .85, 'relax'], NAH = F(0, .07, .97), MUND = F(0, -.22, .84), geh = (n, R) => ({ legs: 'walk', freq: 1.6, arms: { L: ISST, R }, hold: { R: H.halt('du', 'pop_brot', { biss: n, x: 14, y: 8, s: 1.05 }) }, extra: TA.lang(1.25, 1.45) });
  Z(12, 'KS.wand', k => { guck(k, [[.2, 0], [.7, 65]], [[.1, 0, .6], [.3, .8, 0]]); wand(k, geh(0, NAH)); }, { weg: [0, .6, 'lin'] });
  Z([12, 'Der'], 'KS.wand', k => { guck(k, 65, [.8, 0]); const B1 = .5, B2 = 1.3, u = T.kf([[.12, 0], [B1 - .06, 1], [B1 + .08, 1], [B1 + .4, 0], [B2 - .4, 0], [B2 - .06, 1], [B2 + .08, 1], [B2 + .4, 0]], k.t), R = NAH.map((v, i) => typeof v === 'number' && i !== 3 ? v + (MUND[i] - (i === 6 && k.t > .9 ? .13 : 0) - v) * u : v); wand(k, geh(k.t > B2 ? 2 : k.t > B1 ? 1 : 0, R)); TA.uhr(k, '9:55', [3.75, -.55, 1.95]); k.sfx('munch', B1, .25); k.sfx('munch', B2, .18); }, { weg: .8, cam: [1090, 510, 1.15] });
};
