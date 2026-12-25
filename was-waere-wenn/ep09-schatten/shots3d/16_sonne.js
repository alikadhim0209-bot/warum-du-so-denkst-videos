// Kapitel 16 - Sonne. Die gute Nachricht (Sonne) ist die schlechte. Ueberall klare Schatten, neben DU nur Gras.
// DU steht hier vorn (y 2.35), Jule 1,5 m dahinter: So faellt Jules Schatten von DU weg, und die Stelle neben DU ist wirklich leer.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 16), C = require('./_teil_c')(H), { Z, PL, F } = H, DU = [-7.0, 2.35], JULE = [-6.95, 3.95], DUNAH = [-7.0, 3.35], HAENGT = [.18, .93, 'relax'], schuluhr = k => H.zeiger(k, [17.76, -25.65, 7.53], 14, 4, .85, { breit2: .95, tiefe: -.4 });
  const uhr = (k, a = 56, o = {}) => H.uhr(k, [[0, a], [k.d, a - .02 * k.d, 'lin']], o);

  Z(1, 'FW.wiese', k => { C.schuessel(k); k.sfx('tick', .3, .1); H.jule(k, JULE, 205, { emo: [[0, 'curious'], [k.w('Klo'), 'smile']], look: [.3, .1], arms: [[0, 'down'], [.3, { L: HAENGT, R: F(.4, .3, .55, 'palm') }]] }); H.du(k, DU, 168, { emo: 'neutral' }); uhr(k, 56, { ein: 1 }); }, { mood: 'spannung', weg: [0, .5, 'lin'] });
  Z(2, 'FW.wiesenah', k => { C.schuessel(k); H.du(k, DUNAH, 160, { emo: 'deadpan', look: [-.2, .6], arms: H.TASCHEN }); uhr(k); }, { weg: [.2, .5, 'lin'], cam: [960, 560, 1.02] });
  Z(3, 'FW.gegenwiese', k => { C.zaunballons(k, { bis: 2 }); H.jule(k, JULE, -62, { emo: 'happy', look: [-.3, 0], arms: [[0, 'down'], [.16, { L: F(.72, -.3, .3, 'pointup'), R: F(.72, -.3, .3, 'pointup') }]] }); H.du(k, DU, 20, { emo: 'neutral' }); uhr(k); }, { weg: [0, .5, 'lin'], cam: [980, 540, 1.04] });
  Z([3, 'Wie'], 'FW.gegenwiese', k => { C.zaunballons(k, { bis: 2 }); const c = k.w('abends') + .12; k.sfx('click', c, .3); H.jule(k, JULE, -48, { emo: 'smug', look: [[0, .5, -.4], [c + .15, 0, 0]], arms: [[0, { L: HAENGT, R: F(.9, -.42, .2, 'pointup') }], [c, { L: HAENGT, R: F(.86, -.05, .25, 'fist') }]] }); uhr(k); }, { weg: [.5, .7, 'lin'], cam: [1130, 460, 1.22] });
  Z(4, 'FW.wiese', k => { C.schuessel(k); H.jule(k, JULE, -50, { emo: 'curious', talk: false }); H.du(k, DU, -102, { emo: [[0, 'determined'], [.6, 'neutral']], look: [.3, 0], pitch: -.05, lean: [[0, 0], [.2, 5]], arms: [[0, 'down'], [.16, { L: F(.5, -.92, .25, 'open'), R: HAENGT }]] }); uhr(k); }, { weg: [.5, .75, 'lin'], cam: [1140, 520, 1.12] });

  const PAPA = [-1.25, -9.3];
  Z(5, 'FW.monika', k => { schuluhr(k); H.papa(k, PAPA, 98, { emo: 'happy', look: [[0, 0, -.5], [.5, -.2, 0]], arms: [[0, { L: HAENGT, R: F(.5, -.2, .3, 'pointup') }], [.15, { L: HAENGT, R: F(.32, -.95, .2, 'pointup') }]], lean: -3 }); uhr(k); }, { mood: 'gross', weg: [0, .5, 'lin'] });
  // Schnittlinie um Papas Schatten: [m vom Fuss in Lichtrichtung, halbe Breite]
  const RISS = [[.05, .24], [.75, .24], [.85, .36], [1.5, .34], [1.66, .26], [1.8, .42], [2.2, .5], [2.6, .42], [2.86, .12]], PLATZ = [-1.32, -12.2];
  Z([5, 'scharf'], 'FW.monika', k => { schuluhr(k); const a = .3, u = Math.max(0, Math.min(1, (k.t - a) / (k.d * .72))); k.sfx('zip', a, .22); k.sfx('zip', a + k.d * .36, .16);
    H.papa(k, PLATZ, 112, { emo: 'happy', look: [-.2, .7], pitch: .25, lean: [[0, 0], [.4, 8]], arms: [[0, 'down'], [.2, { L: F(.35 + Math.sin(u * 6.28) * .12, .4 + Math.cos(u * 6.28) * .08, .75, k.t % .32 < .16 && u < 1 ? 'peace' : 'pointup'), R: HAENGT }]] });
    const L = [...RISS.map(([m, v]) => [m, -v]), ...RISS.slice().reverse()].map(([m, v]) => k.p3(PLATZ[0] + .12 * m + v * .99, PLATZ[1] + .99 * m - v * .12, .42)); k.draw(c => { let rest = u * L.slice(1).reduce((q, p, i) => q + Math.hypot(p.x - L[i].x, p.y - L[i].y), 0); if (rest < 2) return; c.beginPath(); c.moveTo(L[0].x, L[0].y); for (let i = 1; i < L.length && rest > 0; i++) { const d = Math.hypot(L[i].x - L[i - 1].x, L[i].y - L[i - 1].y), q = Math.min(1, rest / d); c.lineTo(L[i - 1].x + (L[i].x - L[i - 1].x) * q, L[i - 1].y + (L[i].y - L[i - 1].y) * q); rest -= d; } c.lineWidth = 7; c.lineJoin = c.lineCap = 'round'; c.setLineDash([22, 17]); c.strokeStyle = '#fffdf4'; c.stroke(); c.setLineDash([]); }); }, { weg: .5, cam: [1100, 610, 1.18] });

  Z(6, 'FW.haus', k => { k.sfx('wind', .1, .16); C.turm(k, 14, 4, .94, .34); C.publikum(k, { je: (i, n, p) => p[0] < 0 ? { s: .001, schatten: 0 } : {} }); uhr(k); }, { mood: 'keine', weg: [0, .6, 'lin'] });
  Z([6, 'Nur'], 'FW.stange', k => { k.sfx('flap', .3, .14); C.turm(k, 14, 4, .86, .51); uhr(k); }, { weg: .5, cam: [[0, 960, 540, 1], [3, 960, 520, 1.05, 'lin']] });

  Z(7, 'FW.gegenwiese', k => { C.zaunballons(k, { bis: 2 }); H.jule(k, JULE, -80, { emo: [[0, 'smile'], [.9, 'worried']], look: [[0, -.4, 0], [.5, -.5, .75]], talk: false, noblink: true });
    const d = H.du(k, DU, -5, { emo: 'neutral', look: [[0, .3, -.35], [.85, .3, -.35], [1.15, .4, .75]], pitch: [[0, -.1], [.85, -.1], [1.2, .3]], arms: [[0, 'down'], [.15, { L: HAENGT, R: F(.55, -.5, .5, 'open') }]], noblink: true }); if (d && k.t > .35) k.fx('glow', { x: d.handR[0], y: d.handR[1], r: 95, rgb: [255, 236, 170], a: .55 }); uhr(k); }, { weg: [.2, .5, 'lin'], cam: [950, 560, 1.06] });
  Z(8, 'FW.wiese', k => { C.schuessel(k); H.du(k, DU, 172, { emo: 'neutral', look: [-.35, .75], pitch: .35, noblink: true }); H.jule(k, JULE, 190, { emo: 'worried', look: [.3, .7], talk: false, noblink: true }); uhr(k); }, { weg: .5, cam: [885, 600, 1.1] });
};
