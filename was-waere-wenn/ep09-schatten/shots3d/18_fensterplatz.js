// Kapitel 18 - fensterplatz (Samstag 14:36). Jule schenkt den Fensterplatz zurueck, weil sie verstanden hat.
// DU hat keinen Schatten, Jule schon. In wiese und wiesenah steht ganz hinten Wiebke hinter der Fahnenstange: in jedem Bild frei, nie betont. Uhr 24.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 18), { Z, F } = H, C = require('./_teil_c')(H), { P, shape, line, poly } = T;
  // Zettelchen mit Liste, Ursprung am unteren Rand (Hand); haken 0..3
  P.reg('e9c_zettel', (c, o) => { c.translate(0, -34); shape(c, poly([[-30, -40], [28, -42], [32, 38], [-28, 42]]), '#fffdf4', { lw: 6, shW: 8 }); for (let i = 0; i < 3; i++) { const y = -24 + i * 23, h = Math.max(0, Math.min(1, (o.haken || 0) - i)); line(c, [[-2, y], [20, y - 1]], 5, '#8a86a8'); if (h > 0) line(c, h < .5 ? [[-21, y - 2], [-15, y + 6]] : [[-21, y - 2], [-15, y + 6], [-15 + 10 * (h - .5) * 2, y + 6 - 15 * (h - .5) * 2]], 5.5, '#e2483d'); } });
  // Plaetze gegenueber 16 und 20 getauscht: Jules Schatten faellt nach +y und laege sonst genau unter DU, als waere es DUs eigener. So liegt er frei neben ihr, bei DU ist nur Gras.
  // In wiesenah (DU allein) bleibt der alte Platz, sonst stuende DU vor Wiebke.
  const DU = [-7.0, 2.15], DUNAH = [-6.95, 3.75], JULE = [-7.0, 3.75], RUHE = [.18, .93, 'relax'];
  const LESEN = { L: F(-.02, .28, .72), R: F(.02, .3, .72) }, UNTEN = { L: F(.02, .62, .5), R: RUHE };
  const hold = (haken, stift) => ({ L: H.halt('du', 'e9c_zettel', { haken, s: 1.25, rot: 8 }), ...(stift ? { R: H.halt('du', 'e9_stift', { rot: 55, x: -30, y: -3 }) } : {}) });
  const du = (k, o = {}) => H.du(k, /nah/.test(k.shot.opt.fahrt) ? DUNAH : /gegen/.test(k.shot.opt.fahrt) ? [-7.5, 2.25] : DU, o.blick === undefined ? (/nah/.test(k.shot.opt.fahrt) ? 196 : 130) : o.blick, { arms: UNTEN, hold: hold(2), talk: false, ...o, blick: undefined });
  const jule = (k, o = {}) => H.jule(k, JULE, o.blick === undefined ? -128 : o.blick, { talk: false, ...o, blick: undefined });
  // Papas Luftballons am Zaun: Farben und Groesse wie C.zaunballons, dessen erste zwei (x -16.75, -16.3) aber in der Zaunluecke in der Luft und vor den Gesichtern haengen. Hier haengen die zwei am linken Zaunstueck
  const ballons = k => [-18.18, -17.74, -14.45, -14.0, -13.55, -13.1, -12.65, -12.2, -11.75, -11.3].map((x, i) => ({ x, i, z: k.p3(x, 8.4, 1.3).z })).sort((a, b) => b.z - a.z).forEach(({ x, i }) => k.prop('e9_ballon', { welt: [x, 8.36, 1.27], f: C.BALLONF[(i * 5) % 6], faden: 70 + (i % 3) * 22, s: 1.25, kontakt: 0 }));
  const hinten = k => { C.stangenwiebke(k); };

  // 1 DU mit dem Zettelchen, hakt etwas ab. Dazwischen weit hinten die Stange
  Z(1, 'FW.wiese', k => { const h = k.w('vierundzwanzig'); const n = T.kf([[0, 1], [h + .15, 1, 'lin'], [h + .75, 2, 'lin']], k.wt), z = k.wt > h - .1 && k.wt < h + .95 ? 1 : 0, u = Math.min(1, Math.max(0, (n - 1.0))), v = u < .5 ? u * 2 : 2 - u * 2;
    const R = [-.17 + .05 * u, .15 + .06 * v - z * .02, 'grip', 0, 'front', undefined, .74]; k.sfx('swish', h + .15, .1); hinten(k); jule(k, { noblink: true, emo: 'curious', look: [-.1, .2] }); du(k, { arms: { L: LESEN.L, R }, hold: hold(n, 1), look: [[0, -.1, .7], [k.d - .4, -.1, .7], [k.d - .1, -.1, .1]], pitch: .25 }); H.uhr(k, 24); }, { weg: [0, .5, 'lin'], mood: 'ruhig' });
  // 2 DU raeuspert sich, steht gerade
  Z([1, 'regelst'], 'FW.wiesenah', k => { const t = k.d; hinten(k); du(k, { arms: [[0, LESEN], [t * .3, { L: F(.02, .62, .5), R: F(-.2, -.12, .5, 'fist') }], [t * .72, UNTEN]], hold: hold(2), emo: 'neutral', look: [[0, -.1, .7], [t * .3, 0, .3], [t * .8, -.1, 0]], pitch: [[0, .25], [t * .35, .12], [t * .8, -.06]], lean: [[0, 3], [t * .42, 5], [t * .55, 3], [t * .85, -2]] }); H.uhr(k, 24); }, { weg: [0, .4, 'lin'] });
  // 3 geschaeftlich
  Z(2, 'FW.wiesenah', k => { const p = k.w('Fensterplatz'); hinten(k); du(k, { talk: undefined, emo: 'neutral', look: [-.15, -.05], pitch: 0, arms: [[0, UNTEN], [Math.max(.3, p - .35), { L: F(.02, .62, .5), R: [.6, .34, 'palm', 0, 'front', undefined, .4] }]] }); H.uhr(k, 24); }, { weg: [.5, .75, 'lin'], cam: [900, 525, 1.12] });
  // 4 Jules Augen werden gross
  Z([2, 'Ab'], 'FW.gegenwiese', k => { ballons(k); du(k, { blick: 46, talk: undefined, look: [.2, 0], pitch: 0 }); jule(k, { blick: -42, noblink: true, emo: [[0, 'curious'], [.35, 'surprised']], look: [-.3, 0] }); H.uhr(k, 24); }, { weg: [0, .25, 'lin'] });
  // 5 huepft einmal, handelt sofort weiter
  Z(3, 'FW.gegenwiese', k => { ballons(k); const a = .12, b = k.w('Und'); k.sfx('hop', a, .2); du(k, { blick: 46, look: [.2, 0], pitch: 0 }); jule(k, { blick: -42, talk: undefined, emo: [[0, 'surprised'], [.25, 'happy'], [b, 'curious']], look: [-.3, 0], dy: [[0, 0], [a, 0], [a + .17, -62, 'out'], [a + .36, 0, 'in']], arms: [[0, 'down'], [b, { R: RUHE, L: [.66, .1, 'pointup', 0, 'front', undefined, .3] }]] }); H.uhr(k, 24); }, { weg: [.3, .75, 'lin'], cam: [860, 540, 1.12] });
  // 6 grosszuegig
  Z(4, 'FW.wiesenah', k => { hinten(k); du(k, { talk: undefined, emo: 'smug', noblink: true, look: [-.15, 0], pitch: [[0, 0], [.2, .16], [.45, 0]] }); H.uhr(k, 24); }, { weg: .8, cam: [900, 525, 1.12] });
  // 7 Jule freut sich mit beiden Faeusten
  Z(5, 'FW.wiese', k => { const f = v => ({ L: F(.34, v, .5, 'fist'), R: F(.34, v, .5, 'fist') }); hinten(k); jule(k, { noblink: true, emo: 'happy', arms: [[0, f(.35)], [.35, f(-.02)], [.8, f(.3)], [1.2, f(-.02)]], dy: [[.3, 0], [.45, -14], [.6, 0], [1.1, 0], [1.25, -12], [1.4, 0]] }); du(k, { emo: 'smile', look: [-.1, .1], pitch: 0 }); H.uhr(k, 24); }, { weg: [.4, .75, 'lin'] });
  // 8 Ihr Blick rutscht nach unten: ihr Schatten, daneben nur Gras
  Z([5, 'neben'], 'FW.gegenwiese', k => { ballons(k); du(k, { blick: 46, look: [.1, .55], pitch: .25, noblink: true }); jule(k, { blick: -42, emo: 'happy', look: [[0, -.3, 0], [.3, -.3, 0], [.6, -.8, 1]], pitch: [[0, 0], [.25, 0], [.6, .5]], kopf: [[0, 0], [.25, 0], [.6, -14]] }); H.uhr(k, 24); }, { weg: [.5, .75, 'lin'] });
  // 9 Das Laecheln geht aus. Halten (gleiche Kamera wie das Ende von 8: Schuhe und beide Schattenseiten bleiben im Bild)
  Z(6, 'FW.gegenwiese', k => { ballons(k); const a = k.w('freut'); du(k, { blick: 46, look: [.1, .55], pitch: .25, noblink: true }); jule(k, { blick: -42, emo: [[0, 'happy'], [a + .1, 'neutral'], [k.w('nicht') + .1, 'sad']], look: [-.8, 1], pitch: .5, kopf: -14, noblink: true }); H.uhr(k, 24); }, { weg: .75, mood: 'keine' });
  // 10 Jule guckt weg, spricht zum Zaun
  Z(7, 'FW.wiese', k => { hinten(k); jule(k, { talk: undefined, blick: [[0, 212], [.6, 160]], emo: 'neutral', look: [.35, .05] }); du(k, { look: [-.1, .55], pitch: .2 }); H.uhr(k, 24); }, { weg: [.75, .9, 'lin'], cam: [1000, 540, 1.12] });
  // 11 "Da blendet's." DU nickt. Halten, hinten steht Wiebke
  Z(8, 'FW.wiese', k => { const e = k.le(8); hinten(k); jule(k, { talk: undefined, blick: 160, emo: 'neutral', look: [.35, .05], noblink: true }); du(k, { emo: 'neutral', noblink: true, look: [[0, -.1, .55], [e - .35, -.1, .55], [e, -.15, .2]], pitch: [[0, .2], [e, -.05], [e + .26, 1], [e + .58, 0]], lean: [[0, 0], [e, 0], [e + .26, 13], [e + .58, 0]] }); H.uhr(k, 24); }, { weg: .5 });
};
