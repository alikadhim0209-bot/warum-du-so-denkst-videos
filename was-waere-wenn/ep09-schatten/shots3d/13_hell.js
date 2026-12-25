// Kapitel 13 - Hell (Mittwoch 20:50, eine Lampe). Der Streit: leise spielen, viel Halten. Fahrten: e9_sportnacht r_tot, r_prof, r_du, r_tot1.
// Licht: DU steht in Wiebkes Schatten (dunkel(k, 1)), bis sie bei „Schritt" zur Seite geht. DU hat hier nie einen Schatten.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 13), { Z, F, PL } = H, C = require('./_teil_c')(H), { P, shape, line, rr, ell, poly, smooth, kf } = T, EMO = require('../../engine/rig').EMO;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, gl = u => { u = cl(u); return u * u * (3 - 2 * u); };
  const DUP = PL.SN.DUR.welt, WP = PL.SN.WIEBKER.welt, NAH = [-9.05, 1.5];     // NAH: Wiebke beim Ellenbogen, so weit weg, dass beide Gesichter frei bleiben; der Arm wird dafuer laenger
  EMO.blend13 = { eyes: 'squint', brow: [-10, -12], mouth: 'flat' };            // geblendet, ohne Zaehne
  EMO.betroffen13 = { eyes: 'half', brow: [8, 18], mouth: 'flat' };
  EMO.ich13 = { eyes: 'half', brow: [5, 2], mouth: 'small' };                   // der Mund formt schon das „Ich"

  // ---------- Requisiten ----------
  P.reg('e9c_schloss', c => { c.beginPath(); c.moveTo(-6, 22); c.bezierCurveTo(-60, 60, -70, 190, -8, 200); c.bezierCurveTo(56, 206, 58, 80, 12, 24); for (const [w, f] of [[26, T.INK], [15, '#3b3f55']]) { c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = f; c.stroke(); } shape(c, rr(-34, -24, 68, 50, 14), '#ffc52e', { lw: 8, shW: 12 }); line(c, [[-14, 0], [-14, 8]], 10); });
  P.reg('e9c_pappe', c => { shape(c, poly([[-84, -10], [84, -10], [70, 18], [-70, 18]]), '#fffaf0', { lw: 8, shW: 9 }); line(c, [[-44, -11], [-20, -17], [0, -10], [26, -16]], 11, '#f2b81e'); });
  const schloss = (o = {}) => H.halt('duschal', 'e9c_schloss', { s: .62, y: 6, ...o }), pappe = (o = {}) => H.halt('duschal', 'e9c_pappe', { y: -6, ...o }), key = (o = {}) => H.halt('duschal', 'e9_fahrradschluessel', { s: 1.05, rot: 100, ...o });

  // ---------- Licht ----------
  const LAMPE = '#ffe2a0', SCHWARZ = v => `rgb(${Math.round(lerp(255, 138, v))},${Math.round(lerp(255, 150, v))},${Math.round(lerp(255, 212, v))})`;
  // DU: d 1 = in Wiebkes Schatten, 0 = volles Lampenlicht von links
  const du = (k, o = {}) => { const { d = 1, ...q } = o, v = cl(kf(Array.isArray(d) ? d : [[0, d]], k.wt)); return H.du(k, DUP, /r_prof/.test(k.shot.opt.fahrt) ? -152 : -118, { imschatten: 0, ...(v > .01 ? { ton: SCHWARZ(v) } : {}), licht: v > .5 ? [.02, .03, '#8fa4ee', .4] : [-.026, .018, LAMPE, .75 * (1 - v)], noblink: true, talk: false, ...q }); };
  // Wiebkes Schatten faellt ueber DUs Fuesse: normale Farbe, weicher Rand, vom Lampenmast her
  const wschatten = { umriss: { rgb: [10, 12, 44], kraft: .6, kante: 3.2, sonne: [1, .1, -.95], karte: false, weit: 3.2 } }, WL = { licht: [-.028, .02, LAMPE, .7] };
  const wiebke = (k, w, b, o = {}) => H.wiebke(k, w, b, { ...wschatten, ...WL, talk: false, noblink: true, ...o });
  const HAND = { L: F(-.04, .46, .7), R: F(-.02, .34, .56) };                      // DU: Schloss links, Schluessel rechts
  const LENKER = { L: [.18, .93, 'relax'], R: F(.05, .46, .8) }, HAENGT = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] };
  const sucht = t => ({ L: schloss(), R: key({ x: [[0, 0], [.35, 12], [.7, -8], [1.1, 10], [1.6, -4], [2.2, 8], [3, 0]] }) });
  const TIEF = { look: [.1, .75], pitch: .32 };

  const kfOrt = (L, t) => [kf(L.map(q => [q[0], q[1], ...q.slice(3)]), t), kf(L.map(q => [q[0], q[2], ...q.slice(3)]), t)];
  // warmer Schein von der Lampe links; d wie bei du
  const schein = (k, d) => k.draw(c => { const v = 1 - cl(kf(d, k.wt)); if (v < .01) return; const p = k.p3(-9.6, .66, 2.96), g = c.createRadialGradient(p.x, p.y, 20, p.x, p.y, 1700); g.addColorStop(0, `rgba(255,226,160,${.42 * v})`); g.addColorStop(.6, `rgba(255,214,140,${.16 * v})`); g.addColorStop(1, 'rgba(255,214,140,0)'); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(-300, -300, 2520, 1680); c.restore(); });

  // Hand als Schirm gegen die Lampe: die ferne Hand (L), so bleibt das Gesicht frei; Arme dafuer etwas laenger
  const MD = H.mass('duschal'), STIRN = { L: F(.12, -.8, .8, 'palm'), R: [.18, .93, 'relax'] }, LANG = { dims: { ...(MD.sp.dims || {}), arm: MD.B.arm.map(v => v * 1.4) } };
  // 1 Der Platz geht aus, ein Flutlicht nach dem anderen
  Z(1, 'SN.r_tot', k => { const A = [k.d * .3, k.d * .68]; for (const t of A) k.sfx('click', t, .35);
    wiebke(k, WP, -152, { arms: LENKER, look: [0, .3] }); du(k, { arms: HAND, hold: sucht(), ...TIEF });
    k.draw(c => { const n = A.reduce((s, t) => s + (1 - gl((k.t - t) / .09)), 0) / 2; if (n < .01) return; c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(1500, -100, 500, 1100); g.addColorStop(0, `rgba(190,214,255,${.62 * n})`); g.addColorStop(1, `rgba(120,150,225,${.26 * n})`); c.fillStyle = g; c.fillRect(-300, -300, 2520, 1680); c.restore(); });
  }, { weg: [0, .2, 'lin'], mood: 'ruhig' });
  // 2 Lichtinsel, zwei Raeder
  Z([1, 'Fahrradständer'], 'SN.r_tot', k => { wiebke(k, WP, -152, { arms: LENKER, look: [0, .3] }); du(k, { arms: HAND, hold: sucht(), ...TIEF }); }, { weg: [.2, .75, 'lin'], cam: [960, 580, 1.16] });
  // 3 Wiebke zwischen Lampe und DU, DU sucht das Schluesselloch
  Z([1, 'Wiebke'], 'SN.r_prof', k => { k.sfx('metal', .5, .12); k.sfx('metal', 1.3, .1); wiebke(k, WP, -152, { arms: LENKER, look: [0, .35] }); du(k, { arms: HAND, hold: sucht(), ...TIEF }); }, { weg: [0, .3, 'lin'] });
  // 4 Sie sagt es ihrem Lenker
  Z(2, 'SN.r_prof', k => { const g = k.w('gesehen'); wiebke(k, WP, -152, { talk: true, arms: LENKER, look: [[0, 0, .35], [g + .5, 0, .35], [g + .8, .1, .1]], emo: 'neutral' }); du(k, { arms: HAND, hold: { L: schloss(), R: key() }, look: [[0, .1, .75], [g, .1, .75], [g + .35, -.1, .5]], pitch: .3, emo: [[0, 'neutral'], [g + .1, 'awkward']] }); }, { weg: [.3, .7, 'lin'], cam: [860, 520, 1.12] });
  // 5 Die Wurst
  Z(3, 'SN.r_du', k => { const w = k.w('Wurst'); wiebke(k, WP, -152, { arms: LENKER, look: [0, .3], weich: 3 }); const d = du(k, { talk: true, emo: 'awkward', arms: { L: F(.0, .5, .55), R: F(-.05, .2, .74) }, hold: { L: schloss(), R: pappe({ rot: [[0, 0], [w, 0], [w + .3, -10], [w + .8, -4]] }) }, look: [[0, .2, .4], [w - .1, .2, .4], [w + .3, .1, .8]], pitch: .25 }); k.draw(c => { const x = d.head[0] - d.r * .3, y = d.head[1] + d.r * .82, r = d.r * .07; for (const [q, f] of [[r + 4, T.INK], [r, '#c89a34']]) { c.beginPath(); c.ellipse(x, y, q * 1.25, q, -.3, 0, 7); c.fillStyle = f; c.fill(); } }); }, { weg: .5 });
  // 6 Abgerutscht
  Z(4, 'SN.r_du', k => { const r = Math.max(.5, k.w('schon')); k.sfx('metal', r, .25); wiebke(k, WP, -152, { arms: LENKER, look: [0, .3], weich: 3 });
    du(k, { talk: true, emo: [[0, 'awkward'], [r + .05, 'annoyed']], arms: [[0, HAND], [r, { L: F(-.04, .46, .7), R: F(.12, .56, .74) }], [r + .45, HAND]], hold: { L: schloss({ rot: [[r, 0], [r + .08, 16], [r + .4, 0]] }), R: key() }, look: [.1, .75], pitch: .3 }); }, { weg: .5, cam: [960, 540, 1.12] });
  // 7 Laut, zum Schloss. Wiebke dreht nur den Kopf
  Z([4, 'Kannst'], 'SN.r_prof', k => { wiebke(k, WP, [[.15, -152], [1.0, -34]], { arms: [[0, LENKER], [.3, HAENGT]], look: [[0, 0, .3], [.5, .2, .25]], emo: [[0, 'neutral'], [.6, 'sad']] });
    du(k, { talk: true, emo: 'angry', arms: HAND, hold: { L: schloss(), R: key() }, look: [.1, .75], pitch: .3, lean: [[0, 0], [.3, 5], [k.d, 4]] }); }, { weg: [.2, .4, 'lin'] });
  // 8 Ein bisschen zu laut gewesen. Der Mund bleibt offen
  Z([4, 'woanders'], 'SN.r_du', k => { const e = k.le(4); wiebke(k, WP, -34, { arms: HAENGT, look: [.1, .3], emo: 'sad', weich: 3 });
    du(k, { talk: k.t < e ? true : [[e, .3], [e + .5, .22]], emo: [[0, 'angry'], [e - .1, 'worried']], arms: [[0, HAND], [e, { L: F(-.02, .58, .62), R: F(0, .56, .6) }]], hold: { L: schloss(), R: key() }, look: [[0, .1, .75], [e, .1, .75], [e + .3, .35, .5]], pitch: .22 }); }, { weg: .5 });

  // 9 Wiebke holt Luft (beginnt in der Stille davor und reicht ueber das Wort hinaus)
  Z(5, 'SN.r_prof', k => { const a = k.w('Luft') - .25; wiebke(k, WP, -28, { arms: HAENGT, look: [.15, .15], emo: [[0, 'deadpan'], [a + .3, 'ich13']], squash: [[0, 0], [a, 0], [a + .5, -.045, 'out'], [9, -.045]], dy: [[0, 0], [a, 0], [a + .5, -9, 'out']], talk: [[0, 0], [a + .1, 0], [a + .45, .2], [9, .16]] });
    du(k, { emo: 'betroffen13', arms: HAND, hold: { L: schloss(), R: key() }, look: [.15, .6], pitch: .25 }); }, { off: -.4, weg: .5, cam: [820, 500, 1.18], mood: 'keine' });
  // 10 DU nickt den Satz schon ab
  Z([5, 'Luft'], 'SN.r_du', k => { wiebke(k, WP, -28, { arms: HAENGT, look: [.15, .15], emo: 'ich13', squash: -.045, dy: -9, weich: 3 });
    du(k, { emo: 'annoyed', arms: HAND, hold: { L: schloss(), R: key() }, look: [.1, .6], pitch: [[0, .2], [.2, .2], [.42, .42], [.68, .2], [.88, .36], [1.1, .22]] }); }, { off: .62, weg: .5, cam: [960, 540, 1.08] });
  // 11 Doch. Halten
  Z(6, 'SN.r_prof', k => { const e = k.le(6); wiebke(k, WP, -28, { talk: true, arms: HAENGT, look: [.2, .3], emo: [[0, 'neutral'], [e + .15, 'sad']], squash: [[0, -.045], [.12, -.045], [.55, 0]] });
    du(k, { emo: [[0, 'annoyed'], [e + .1, 'neutral']], arms: HAND, hold: { L: schloss(), R: key() }, look: [[0, .1, .65], [e, .1, .65], [e + .25, -.05, .35]], pitch: .2 }); }, { weg: .5 });

  // ---------- Ellenbogen ----------
  // Eigene Fassung von H.ellenbogen: ohne Helm muss der Arm deutlich hoeher stehen (HOCH = Unterarm in m ueber dem Boden), und er soll auch weich wieder herunterkommen.
  // v: 0 = Arm haengt, 1 = Unterarm steht waagerecht ueber DUs Scheitel. Der linke Arm steckt so lange unter der Jacke, sonst wuerde er mit verlaengert.
  const M = H.mass('wiebketorj'), E = (M.sp.h || M.B.h) / T.unitsTall(M.B), HOCH = 1.83;
  const arm = (k, v, o = {}) => { const { platz = NAH, tasche = 9, ...q } = o, u = gl(kf(v, k.wt)), st = lerp(1, 2.1, gl(u * 1.5)), B = M.B, a = B.arm.map(x => x * st), LEN = a[0] + a[1], auf = Math.min(a[0] * .95, HOCH / E - (B.leg + B.th - B.aw * .62)), quer = Math.sqrt(a[0] ** 2 - auf ** 2) + a[1] * .92, ruhe = [.18, .93, 'relax'];
    // Hand schwingt gestreckt nach vorn hoch (Winkel und Laenge ueberblendet), sonst faehrt der Ellenbogen durchs Gesicht
    const zu = -auf / LEN, zv = quer / LEN, r = lerp(.935, Math.hypot(zu, zv), u ** 3), w = lerp(.05, Math.atan2(zv, zu), u), R = [lerp(.1, 0, u), Math.cos(w) * r, 'relax', 0, 'front', u > .6 ? 'oben' : undefined, Math.sin(w) * r];
    return wiebke(k, platz, -14, { arms: u > .01 ? { L: [.05, .5 / st, 'relax', 0, 'weg', 1], R } : k.wt > tasche ? [[0, HAENGT], [tasche + .02, H.TASCHEN]] : HAENGT, extra: { dims: { ...(M.sp.dims || {}), arm: a } }, ...q }); };
  const WART = { arms: { L: F(-.02, .58, .62), R: F(0, .56, .6) }, hold: { L: schloss(), R: key() } };
  // 12 Der Ellenbogen kommt hoch, wie immer
  Z(7, 'SN.r_prof', k => { const e = Math.max(.35, k.w('Ellenbogen') - .15), g = [[0, ...WP], [.12, ...WP], [e + .1, ...NAH, 'io']], f = kfOrt(g, k.wt), geht = k.wt > .12 && k.wt < e + .1;
    du(k, { ...WART, crouch: [[0, 0], [e, 0], [e + .4, .5]], emo: 'neutral', look: [.05, .6], pitch: .25, dy: 0 }); arm(k, [[0, 0], [e, 0], [e + .45, 1]], { platz: f, legs: geht ? 'walk' : 'stand', freq: 1.5, emo: 'neutral', look: [.2, .35] }); }, { weg: [.4, .6, 'lin'] });
  // 13 Bleibt auf halber Hoehe stehen. Und geht wieder runter
  Z([7, 'halber'], 'SN.r_du', k => { const r = k.w('runter') - .45; du(k, { ...WART, emo: [[0, 'neutral'], [r + .7, 'betroffen13']], look: [[0, .05, .6], [r + .3, .05, .6], [r + .7, -.1, .45]], pitch: .22, dy: [[0, 118], [r + .2, 118], [r + .8, 0]] });
    arm(k, [[0, 1], [r, 1], [r + .8, 0]], { tasche: r + .85, emo: 'sad', look: [.2, .45] }); }, { weg: .5 });
  // 14 Ein Schritt zur Seite, aus dem Licht
  const WEG = [-9.35, .72];
  Z([7, 'Schritt'], 'SN.r_prof', k => { k.sfx('thud', .5, .18); const L = [[0, 1], [.32, 1], [.62, 0, 'out']];
    du(k, { ...WART, d: L, emo: [[0, 'betroffen13'], [.5, 'blend13']], look: [[0, .05, .5], [.6, 0, .2]], pitch: [[0, .22], [.6, .05]] });
    wiebke(k, [[0, ...NAH], [.1, ...NAH], [.75, ...WEG]], [[0, 0], [.1, -40], [.7, -140]], { arms: H.TASCHEN, legs: [[0, 'stand'], [.1, 'walk'], [.75, 'stand']], emo: 'sad', look: [0, .4] }); schein(k, L); }, { weg: .5 });
  // 15 Licht voll ins Gesicht
  Z(8, 'SN.r_du', k => { du(k, { d: 0, extra: LANG, emo: 'blend13', arms: [[0, { L: F(.02, .7, .45, 'relax'), R: F(.02, .6, .5, 'relax') }], [.2, STIRN]], look: [0, .1], pitch: [[0, .1], [.3, -.05]] }); schein(k, [[0, .3], [.35, 0, 'out']]); }, { weg: .5, cam: [[0, 960, 540, 1.1], [1.4, 960, 540, 1.13, 'lin']] });
  // 16 Nur noch ein Rad
  Z([8, 'hell'], 'SN.r_tot1', k => { k.sfx('click', .3, .12); du(k, { d: 0, emo: [[0, 'blend13'], [.75, 'neutral']], arms: [[0, STIRN], [.75, 'down']], look: [[0, 0, .1], [.8, 0, .1], [1.2, 0, .4]], pitch: .05 }); schein(k, [[0, .6]]); }, { weg: [.2, .4, 'lin'] });
};
