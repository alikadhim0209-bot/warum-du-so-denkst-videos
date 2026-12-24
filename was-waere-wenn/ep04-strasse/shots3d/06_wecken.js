// Folge 4, Kapitel 6 "wecken": Timo zieht ein, findet DU schlafend an seinem Grill und lernt die Regeln.
// Kulissen: Strasse der Leitung (sd, Tag), Timos Garten sets/e4b_timogarten.py (a = dunkel, b = Terrassenlicht an; gleiche Kameras). Fahrten wec* gehoeren diesem Kapitel.
// DU schlafwandelt: Augen immer zu, kaut weiter, egal was passiert.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { P, shape, line, rr, ell, tube, hand, shade, INK, BUILDS, clamp } = T, C = require('../cast'), { Z, A } = H;
  const LI = { a: { licht: [.03, .03, '#b4c8ff', .5] }, b: { licht: [-.03, .03, '#ffc27a', .5] } }, TINT = { a: '#c4cbf6', b: '#f1e2dc' };
  let L = LI.b; // Lichtrand der laufenden Ansicht
  const G = (at, id, fn, o = {}) => { const v = o.v || 'b', { weg, scharf, cam, off, lead } = o; S(at, 'e4b_timogarten_' + v, { fahrt: `e4b_timogarten_${id}${v}`, tint: TINT[v], ...(off === undefined ? {} : { off }), ...(lead === undefined ? {} : { lead }) }, k => { L = LI[v]; k.weg(weg === undefined ? [0, Math.min(1, .3 * k.d), 'lin'] : weg); if (scharf) k.schaerfe(...scharf); if (cam) k.cam(cam); fn(k); }); };
  const F = (k, n, welt, o = {}) => k.actor(n, { welt, ruhig: true, emo: 'tired', arms: 'down', ...L, ...o });

  // ---------- Requisiten ----------
  P.reg('e4b_teller', (c, o) => P.draw(c, 'kuchenstueck', { sorte: o.sorte || 0 }));
  P.reg('e4b_drei', (c, o) => { for (const [x, a] of [[-15, -.24], [0, 0], [15, .24]]) { c.save(); c.translate(x, -8); c.rotate(a); line(c, [[0, 0], [0, -44]], 31); line(c, [[0, 0], [0, -44]], 18, o.haut); c.restore(); } shape(c, ell(0, 4, 27, 24), o.haut, { lw: 7, shW: 10 }); line(c, [[-16, 8], [14, 6]], 27); line(c, [[-16, 8], [14, 6]], 15, o.haut); });
  P.reg('e4b_karton', (c, o) => { shape(c, rr(-92, -112, 184, 112, 5), '#d9a566', { lw: 8, shW: 26 }); shape(c, rr(-16, -112, 32, 40, 2), '#efd3a0', { lw: 5, sh: false }); H.tx(c, o.text || 'WICHTIG', 0, -34, 36, '#c0392b'); });
  // Fremde Arme: 1 bis 2 Arme eines Nachbarn, Schulter -> Hand, in Bildpunkten angegeben. Jeder Arm haengt an der Schulter seiner Figur.
  P.reg('e4b_arme', (c, o) => { for (const a of o.arme) { const q = p => [(p[0] - o.p[0]) / o.m, (p[1] - o.p[1]) / o.m], s = q(a.s), z = q(a.z), f = a.f, w = a.aw * f;
    let r = [z[0] - s[0], z[1] - s[1]], l = Math.hypot(...r) || 1; const rk = Math.min(30 * f, l * .3), h = [z[0] - r[0] / l * rk, z[1] - r[1] / l * rk], len = Math.max(a.len * f, Math.hypot(h[0] - s[0], h[1] - s[1]) * 1.03), i = T.ik(s, h, len * .52, len * .48, a.dir), ang = Math.atan2(i.b[1] - i.k[1], i.b[0] - i.k[0]);
    tube(c, s, i.k, i.b, w, a.farbe); c.save(); c.translate(...i.b); c.rotate(ang); shape(c, rr(-6 * f, -w * .54, 18 * f, w * 1.08, 7 * f), shade(a.farbe, -.12), { lw: 7, shW: 8 }); c.restore(); hand(c, a.hand || 'open', i.b[0] + Math.cos(ang) * 14 * f, i.b[1] + Math.sin(ang) * 14 * f, ang, a.seite, f * .92 * Math.min(1.1, a.aw / 54), a.haut); } });

  // ---------- Stellung ----------
  const GRILL = [0, .5], DU = [.62, .42], TI = [-.95, -.35], ZO = [1.3, .3];
  const PL = { zoellnerb: ZO, kalleb: [2.15, -.1], petersenp: [1.85, .95], marquardtb: [1.15, 1.35], mamab: [1.55, -.75], papab: [2.5, -1.0], n1: [.35, 1.75], n3: [-.4, 2.2], n2: [-1.75, 1.3], n4: [-1.95, .3], n5: [-1.75, -.7], n6: [2.65, .85], n7: [1.95, 1.9] };
  const gruppe = (k, namen, o = {}) => namen.forEach((n, i) => F(k, n, PL[n], { zu: 'grill', blinz: i * .23, ...(typeof o === 'function' ? o(n, i) : o) }));
  const alle = Object.keys(PL), ohne = (...x) => alle.filter(n => !x.includes(n));
  // DU: Augen zu, Wurst in der Hand, kaut. weg = wie viel schon gegessen ist
  const kaut = k => .5 + .5 * Math.sin(k.t * 9) > .5 ? .3 : 0;
  const BISS = { L: [.2, .55, 'relax', 0, 'front', undefined, .5], R: [.3, -.22, 'grip', 0, 'front'] }, HALT = { L: [.2, .55, 'relax', 0, 'front', undefined, .5], R: [.1, .42, 'grip', 0, 'front', undefined, .7] };
  const du = (k, o = {}) => { const { weg = .3, ...q } = o; return F(k, 'du7p', DU, { zu: 'grill', emo: 'sleep', noblink: true, talk: kaut(k), tilt: 4, arms: BISS, hold: { R: { p: 'wurst', weg, rot: -8, x: -14, s: 1.35 } }, ...q }); };
  const timo = (k, o = {}) => F(k, 'timob', TI, { zu: 'du', emo: 'neutral', ...o });
  const zeigt = n => ({ L: [.24, .95, 'relax'], R: [.62, -.42, n, 0, 'front', undefined, .1] });

  const TELLER = { arms: { R: [.24, .95, 'relax'], L: [-.05, .5, 'palm', 0, 'front', undefined, .6] }, hold: { L: { p: 'e4b_teller', sorte: 2, under: false, y: -22, s: .95 } } }; // Timo haelt den rosa Kuchen von 17 bis 21

  // ================= Tag: Timo zieht ein =================
  // 1 Totale: Timo traegt Kartons ueber die Strasse
  Z(1, 's.sdw1', k => { k.trans('fade', .3); k.mood('froehlich');
    H.gang(k, 'timo', [.7, -2.9], [2.0, -2.3], 0, 1.85, { emo: 'happy', legs: 'walk', arms: { L: [-.05, .42, 'grip', 0, 'front', undefined, .7], R: [-.05, .42, 'grip', 0, 'front', undefined, .7] }, front: (c, i) => { c.save(); c.translate(i.hip[0] + Math.sin(i.dreh * Math.PI / 180) * 118, i.hip[1] - 60); P.draw(c, 'e4b_karton', { text: 'BÜCHER' }); c.translate(4, -112); P.draw(c, 'e4b_karton', { text: 'WICHTIG' }); c.restore(); } }); k.sfx('tap', .35, .3); k.sfx('tap', .95, .3); }, { weg: [0, .6, 'lin'] });
  // 2 "... nebenan Timo ein." Er stellt ab und winkt
  Z([1, 'Timo'], 's.sdm2', k => { A(k, 'timo', [.15, 1.3], -72, { emo: 'happy', arms: [[0, 'down'], [.25, 'wave']], noblink: true }); k.prop('e4b_karton', { welt: [-.62, 1.5], text: 'BÜCHER' }); k.prop('e4b_karton', { welt: [-.6, 1.5], hoch: .28, text: 'WICHTIG', schatten: 0 }); k.sfx('thud', .02, .35); }, { weg: [.4, .8, 'lin'], off: -.1 });
  // 3 "Dem hat leider keiner was gesagt." Gegenschuss: die Nachbarn winken und gucken dann alle woanders hin
  Z([1, 'Dem'], 's.sdl3', k => { const w = k.w('keiner'); [['kalle', -2.9, -.75, 0], ['zoellner', -2.9, .62, .1], ['marquardt', -2.5, -.08, .2], ['petersen', -2.3, 1.5, .15]].forEach(([n, x, y, v], i) => A(k, n, [x, y], 190 - i * 6, { emo: [[0, 'smile'], [w + v, 'awkward']], arms: i === 1 || i === 2 ? [[0, 'waveN'], [w + .1 + v, 'down']] : 'down', look: [[0, 0, 0], [w + v, 0, 0], [w + .14 + v, i % 2 ? .95 : -.95, -.35]], noblink: true })); }, { weg: [.2, .6, 'lin'] });

  // ================= Nacht =================
  // 4 Der Garten im Dunkeln, DU kommt durchs Tor geschlafwandelt
  G(2, 'totale', k => { k.mood('schleich'); const e = 2.35; F(k, 'du7p', [[0, 2.1, 2.9], [e, .72, .55, 'lin']], { blick: [[0, -120], [e - .5, -120], [e, -170]], emo: 'sleep', noblink: true, legs: [[0, 'walk'], [e, 'stand']], arms: H.SCHLAF.arms, tilt: 5 }); k.sfx('bling', .25, .55); k.sfx('bling', 1.25, .5); k.sfx('snore', .7, .2); }, { v: 'a', weg: [0, .5, 'lin'] });
  // 5 Am Kind vorbei auf das dunkle Haus
  G([2, 'geht'], 'tuer', k => { du(k, { arms: HALT, talk: 0, weg: 0 }); k.sfx('creak', .3, .25); }, { v: 'a', weg: .45 });
  // 6 "Licht": gleiche Kamera, das Licht geht an, Timo steht in der Tuer
  G([2, 'Licht'], 'tuer', k => { du(k, { arms: [[0, HALT], [.3, BISS]], talk: 0, weg: 0 }); F(k, 'timob', 'tuer', { zu: DU, emo: [[0, 'annoyed'], [.75, 'neutral']], noblink: true, arms: { L: [.24, .95, 'relax'], R: [.1, .9, 'relax'] } }); k.sfx('click', .02, .9); }, { weg: .45 });
  // 7 "Du schlaefst." Gesicht nah
  G([2, 'Du'], 'wecgesicht', k => { du(k, { talk: 0, arms: HALT, weg: 0, tilt: [[0, 3], [1.1, 7, 'io']] }); k.sfx('snore', .1, .35); }, { weg: [0, .35, 'lin'] });
  // 8 "Und isst dabei seine kalte Wurst"
  G([2, 'isst'], 'grill', k => { du(k, { weg: k.t < .32 ? 0 : .35, arms: [[0, HALT], [.05, BISS]] }); k.sfx('munch', .32, .8); k.sfx('munch', .95, .5); }, { weg: [.1, .6, 'lin'], scharf: [3, 4] });
  // 9 "... vom Grill." Timo guckt. Mehr nicht.
  G([2, 'vom'], 'wectimo', k => { F(k, 'timob', [-1.35, -.05], { zu: DU, emo: 'deadpan', noblink: k.t < .75 || k.t > 1, look: [[0, .2, .2], [.7, .2, .2], [.8, .1, .7]] }); k.sfx('munch', .5, .3); }, { weg: [0, .4, 'lin'], scharf: [3, 5] });
  // 10 "Hallo? Geht's dir g..." Ueber seine Schulter, die Hand geht nach vorn
  G(3, 'schulter', k => { const g = k.w('Geht') - .1; du(k, { weg: .4 }); F(k, 'timob', [[0, -1.75, -.1], [.5, -1.42, .1, 'io']], { zu: DU, weich: 1.5, emo: 'worried', legs: [[0, 'walk'], [.5, 'stand']], lean: [[g, 0], [g + .5, 7, 'io']], arms: [[0, 'down'], [g, { R: [.24, .95, 'relax'], L: [.42, .28, 'palm', 0, 'front', undefined, .85] }]] }); k.sfx('munch', .3, .4); }, { weg: [.2, .7, 'lin'] });

  // ---------- Elf Haende ----------
  // Bildachsen der Fahrt wecmund: a = Meter nach rechts, b = Meter zur Kamera hin, von Timo aus
  const AX = (a, b) => [TI[0] + .61 * a + .79 * b, TI[1] + .79 * a - .61 * b];
  const PLATZ = [[-.2, .3], [-.66, .2], [-.22, .66], [-.7, .57], [-.2, 1.02], [-.62, .97], [.22, .38], [.66, .18], [.22, .78], [.7, .57], [.58, .97]]; // elf Plaetze auf dem Mund, in Kopfradien ab Kopfmitte
  // Figur, a, b, tiefer (vorn stehende gehen in die Knie, die Fuesse sind ausserhalb des Bildes), [linke, rechte Hand] = Platz
  const ELF = [['n3', -.6, -.55, 0, [0, 1]], ['kalleb', .66, -.55, 0, [6, 7]], ['papab', -1.14, -.05, 0, [2, 3]], ['n2', 1.16, -.05, 0, [8, 9]], ['marquardtb', -.86, .5, .55, [4, 5]], ['n4', .9, .5, .5, [10]]];
  const greifer = (k, auf) => { // auf(i) = 0..1: Hand i liegt auf dem Mund
    const t = auf.timo, m = k.p3(...TI, 0), [hx, hy] = t.head, r = t.r;
    for (const [n, a, b, tief, pl] of ELF) { const ha = a < 0 ? { L: pl[1], R: pl[0] } : { L: pl[0], R: pl[1] };
      const c = C[n], B = BUILDS[c.build], W = [...AX(a, b), -tief], p = k.p3(...W), f = { sp: { dims: { ...(c.dims || {}), arm: [1, 1] }, handS: .001 } };
      const q = F(k, n, W, { zu: TI, kopf: a < 0 ? -6 : 6, noblink: true, emo: 'deadpan', look: [a < 0 ? .4 : -.4, tief ? -.6 : .1], schatten: tief ? 0 : 1, ...f });
      const d = q.dreh * Math.PI / 180, l0 = (B.tw * .5 - B.aw * .22) * Math.cos(d), arme = [], haengt = [];
      for (const s of ['L', 'R']) { const v = s === 'L' ? -1 : 1, sh = [q.neck[0] + v * l0 * q.s, q.neck[1] + B.aw * .66 * q.s], lang = (B.arm[0] + B.arm[1]), e = { s: sh, aw: B.aw, f: q.s / (p.ppm / 400), len: lang, farbe: c.top, haut: c.skin, seite: a < 0 ? 1 : -1, dir: a < 0 ? -1 : 1 }, ruh = [sh[0] + v * 12 * q.s, sh[1] + lang * .97 * q.s];
        if (ha[s] === undefined) { haengt.push({ ...e, z: ruh, hand: 'relax' }); continue; } const [u, w] = PLATZ[ha[s]], z = [hx + u * r, hy + w * r], g = auf(ha[s]); arme[pl.indexOf(ha[s])] = ({ ...e, hand: 'relax', z: [ruh[0] + (z[0] - ruh[0]) * g, ruh[1] + (z[1] - ruh[1]) * g] }); }
      const zu = { welt: W, schatten: 0, p: [p.x, p.y], m: p.ppm / 400, ...L, dick: .02 }; if (haengt.length) k.prop('e4b_arme', { ...zu, arme: haengt, tiefe: -.03 }); if (arme.length) k.prop('e4b_arme', { ...zu, arme, tiefe: Math.min(-.06, m.z - .3 - p.z) });
    } };
  const mund = (k, o, auf) => { auf.timo = F(k, 'timob', TI, { blick: -37, emo: 'shocked', noblink: true, talk: false, ...o }); greifer(k, auf); };
  // 11 "Elf Haende auf einem Mund."
  G([3, 'g', 2], 'wecmund', k => { k.mood('pause'); mund(k, { look: [[0, 0, 0], [1.0, 0, 0], [1.1, -.9, 0], [1.6, -.9, 0], [1.7, .9, 0]] }, i => k.kf([[0, .45], [.1 + (i * 5 % 11) * .018, 1, 'out']])); k.sfx('splat', .06, .6); k.sfx('swish', 0, .5); k.sfx('thud', .2, .4); }, { weg: [.1, .7, 'lin'], off: .03 });
  // 12 Der andere Mund kaut weiter
  G([4, 'Mund'], 'grill', k => { du(k, { weg: .5 }); F(k, 'n1', [.05, 1.75], { zu: DU, look: [.2, .7], noblink: true }); k.sfx('munch', .1, .6); k.sfx('munch', .7, .5); }, { weg: [.7, 1, 'lin'], scharf: [3, 4], off: .12 });
  // 13 Regel eins
  G(5, 'weczoe', k => { k.mood('neugierig'); const e = k.w('nicht'); gruppe(k, ['kalleb', 'petersenp', 'marquardtb', 'n6']); du(k, { weg: .5 }); F(k, 'zoellnerb', ZO, { zu: TI, emo: 'deadpan', noblink: true, look: [[0, 0, 0], [e, 0, 0], [e + .12, .3, .7], [e + .7, .3, .7], [e + .8, 0, 0]], arms: [[0, 'down'], [.08, zeigt('pointup')]] }); k.sfx('tick', .2, .4); }, { weg: [.1, .5, 'lin'], scharf: [3, 3] });
  // 14 Regel zwei: elf Haende, Timo nickt
  G([5, 'Regel', 2], 'wecmund', k => { const n = k.w('verraten'); mund(k, { emo: 'worried', look: [[0, .8, .1], [n + .4, .2, .1]], tilt: 0, pitch: [[n + .3, 0], [n + .45, .5], [n + .62, 0], [n + .78, .5], [n + .95, 0]] }, () => 1); k.sfx('tick', .2, .4); }, { weg: [.8, 1, 'lin'] });
  // 15 Regel drei, Gegenrichtung
  G([5, 'Regel', 3], 'zurueck', k => { const e = k.w('Wenn'); gruppe(k, ['kalleb', 'petersenp', 'mamab', 'papab', 'n5']); du(k, { weg: .6 }); timo(k, { zu: [.12, -.55], emo: 'worried' }); F(k, 'zoellnerb', [.12, -.55], { zu: TI, emo: 'deadpan', noblink: true, look: [[0, 0, 0], [e, 0, 0], [e + .12, 0, .8], [e + .8, 0, .8], [e + .9, 0, 0]], arms: [[0, 'down'], [.08, { R: [.24, .95, 'relax'], L: [.1, .1, 'fist', 0, 'front', undefined, .85] }]], hold: k.t > .2 ? { L: { p: 'e4b_drei', haut: C.zoellnerb.skin, under: false } } : null }); k.sfx('tick', .2, .4); }, { weg: [.1, .5, 'lin'] });
  // 16 "... gibt es Kuchen." Drei Teller von drei Seiten
  G([5, 'gibt'], 'wecmund', k => { const f = (n, a, b, s, v) => F(k, n, AX(a, b), { zu: TI, emo: 'deadpan', noblink: true, look: [a < 0 ? .3 : -.3, 0], arms: [[0, 'down'], [v, { [a < 0 ? 'L' : 'R']: [.0, .3, 'palm', 0, 'front', undefined, .92], [a < 0 ? 'R' : 'L']: [.2, .95, 'relax'] }]], hold: { [a < 0 ? 'L' : 'R']: { p: 'e4b_teller', sorte: s, under: false, y: -22, s: .95 } } }); F(k, 'timob', TI, { blick: -40, emo: 'confused', noblink: true, look: [[0, .8, .4], [.45, .8, .4], [.55, -.8, .4]] }); f('marquardtb', 1.0, .1, 2, 0); f('n1', -.98, .3, 1, .1); k.sfx('plopp', .15, .4); k.sfx('plopp', .32, .35); }, { weg: .9 });
  // 17 "Und warum sagen Sie es ihm nicht einfach?"
  G(6, 'wectimo', k => { const e = k.w('ihm'); timo(k, { zu: ZO, emo: [[0, 'curious'], [e, 'confused']], look: [[0, 0, 0], [e, 0, 0], [e + .1, .4, .5], [e + .7, .4, .5], [e + .8, 0, 0]], arms: { R: [.24, .95, 'relax'], L: [-.05, .5, 'palm', 0, 'front', undefined, .6] }, hold: { L: { p: 'e4b_teller', sorte: 2, under: false, y: -22, s: .95 } } }); }, { weg: [.2, .8, 'lin'], scharf: [3, 5] });
  // 18 "Der Doktor sagt ..." vertraulich
  G(7, 'weczoe', k => { gruppe(k, ['petersenp', 'marquardtb', 'n6']); F(k, 'zoellnerb', [1.2, .1], { zu: TI, emo: 'neutral', lean: [[0, 0], [.6, -6, 'io']], look: [[0, 0, 0], [.9, 0, 0]], arms: [[0, 'down'], [.1, { L: [.24, .95, 'relax'], R: [-.05, .1, 'palm', 0, 'front', undefined, .6] }]] }); }, { weg: [.6, 1, 'lin'], scharf: [3, 3] });
  // 19 "... nie wieder einzuschlafen." Alle Augenringe auf einmal
  G([7, 'nie'], 'totale', k => { const e = k.w('einzuschlafen'); gruppe(k, ohne('mamab', 'papab'), (n, i) => ({ zu: n === 'zoellnerb' ? TI : [.62, .42], tilt: n === 'kalleb' ? [[e, 0], [e + 1, 9, 'io']] : 0, emo: n === 'kalleb' ? 'sleep' : 'tired' })); F(k, 'mamab', [2.1, -1.0], { zu: DU }); F(k, 'papab', [2.9, -.9], { zu: DU }); du(k, { weg: .7 }); timo(k, TELLER); k.sfx('snore', e, .25); }, { weg: [.5, .9, 'lin'] });
  // 20 "Und woher wissen Sie, dass es schlaeft?" DU haelt ihm eine Wurst hin
  G(8, 'zwei', k => { const e = k.w('dass'); F(k, 'zoellnerb', [1.35, .5], { zu: [-.95, .2], emo: 'deadpan' }); du(k, { talk: 0, weg: 0, blick: 184, zu: undefined, arms: [[0, HALT], [e, { L: [.2, .7, 'relax'], R: [0, .18, 'grip', 0, 'front', undefined, .98] }]] }); timo(k, { welt: [-.98, .2], emo: 'curious', look: [[0, 0, -.1], [e + .25, 0, -.1], [e + .35, .2, .8]], noblink: true, ...TELLER }); }, { weg: [0, .8, 'lin'] });
  // 21 "Frau Zoellner beugt sich zu dir runter."
  const ZN = [1.28, -.3], DB = -55; // Zoellner steht jetzt vor DU, DU ist zu ihr gedreht
  G(9, 'schulter', k => { du(k, { zu: undefined, blick: DB, talk: 0, weg: .7, arms: HALT }); F(k, 'timob', [-1.45, .15], { zu: DU, weich: 1.5, ...TELLER }); F(k, 'zoellnerb', ZN, { zu: DU, emo: 'neutral', lean: [[0, 0], [.35, 0], [1.4, -17, 'io']], crouch: [[0, 0], [.35, 0], [1.4, .7, 'io']], arms: 'behind' }); k.sfx('creak', .6, .3); }, { weg: [.4, .8, 'lin'] });
  // 22 "Zwei mal drei?"
  const nase = (k, o = {}, d = {}) => { du(k, { zu: undefined, blick: DB, talk: 0, weg: .7, arms: HALT, ...d }); F(k, 'zoellnerb', ZN, { zu: DU, emo: 'curious', lean: -15, crouch: .75, noblink: true, arms: 'behind', ...o }); };
  G(10, 'wecnase', k => nase(k), { weg: .5 });
  // 23 "Gurke."
  G(11, 'wecgesicht', k => { du(k, { zu: undefined, blick: -92, talk: undefined, weg: .7, arms: HALT, tilt: [[0, 3], [.9, 3], [1.5, 7, 'io']] }); }, { weg: .9, off: -.02 });
  // 24 "Schlaeft."
  G(12, 'weczoe', k => { gruppe(k, ['petersenp', 'n6']); F(k, 'kalleb', [2.3, .05], { zu: TI, emo: 'sleep', noblink: true, tilt: 7 }); du(k, { weg: .7 }); F(k, 'zoellnerb', ZO, { zu: TI, emo: 'deadpan', noblink: true, arms: 'behind' }); }, { weg: .85, scharf: [3, 3], off: -.05 });
  // 25 "Und wann schlafen Sie?"
  G(13, 'wectimo', k => { timo(k, { zu: ZO, emo: 'worried', noblink: true, look: [[0, 0, 0], [.7, 0, 0], [.8, .6, 0]] }); }, { weg: .9, scharf: [3, 5] });
  // 26 "Alle gucken Kalle an." Von oben, ein Kopf nach dem anderen
  G(14, 'oben', k => { const g = k.w('gucken') - .1, KA = [1.72, -.12], ZK = [-.35, -1.3]; k.mood('keine'); gruppe(k, ohne('mamab', 'papab', 'kalleb', 'n6'), (n, i) => ({ ...(n === 'zoellnerb' ? { welt: ZK } : {}), zu: [[g + i * .06, TI], [g + .5 + i * .06, KA, 'io']], noblink: true })); F(k, 'kalleb', KA, { zu: TI, emo: 'sleep', noblink: true, tilt: 8 }); du(k, { weg: .8 }); timo(k, { zu: [[g + .3, ZK], [g + .8, KA, 'io']], noblink: true }); }, { weg: [.2, .6, 'lin'] });
  // 27 "Dienstags."
  G(15, 'weckalle', k => { const e = k.we('Dienstags'); F(k, 'petersenp', [1.45, .75], { zu: PL.kalleb, noblink: true }); F(k, 'kalleb', PL.kalleb, { zu: TI, emo: [[0, 'sleep'], [.12, 'tired'], [e + .75, 'sleep']], noblink: true, tilt: [[0, 7], [.15, 7], [.35, 0, 'out'], [e + .6, 0], [e + 1.1, 6, 'io']] }); k.sfx('snore', e + .75, .35); }, { weg: [.3, .6, 'lin'], scharf: [3, 5], off: -.12 });
};
