// Folge 4, Kapitel "koffer": Krankenhausflur, das dicke Heft, warum der Koffer stehen blieb.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A, HALTEN, BEIDE } = H, HELL = [.98, 1, 1];
  const M = { zoellnerb: ['adult', 1.64], papab: ['adult', 1.8], kalleb: ['big', 1.95], mamab: ['woman', 1.72], marquardtb: ['woman', 1.66], timob: ['adult', 1.84], n8: ['woman', 1.62] };
  const LEUTE = ['n2', 'timob', 'n1', 'kalleb', 'mamab', 'papab', 'zoellnerb', 'marquardtb', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8'];
  const N8 = { hair: 'bun', hairC: '#c9572f', stache: undefined, lash: 1, build: 'woman', h: 1.62, skin: '#8a5636', top: '#e2c04a', collar: '#f3dc8a', pants: '#8a5636', nose: 'rund', seed: 38 }; // 14. Nachbarin, gezeichnet auf n5
  const NACHT4 = { sp: { badge: undefined } }; // erste Nacht: Schlafanzug, noch ohne Gloeckchen
  const REIHE = (k, von, o = {}) => LEUTE.forEach((n, i) => { const x = von + i * .62, m = M[n] || ['adult', 1.72]; A(k, n === 'n8' ? 'n5' : n, [x, 1.0], -90, { ...(n === 'n8' ? { sp: N8 } : {}), legs: 'sit', seat: H.sitz(m[1], m[0]), arms: 'lap', emo: 'tired', ...(typeof o === 'function' ? o(n, i, x) : o) }); });
  // Hinter DU sitzt die ganze Reihe und sieht dich an (DU steht bei .25/.25 davor)
  const HINTEN = (k, o = {}) => { k.schaerfe(1.9, 5); REIHE(k, -4.4, (n, i, x) => ({ emo: 'tired', noblink: true, talk: false, blick: Math.max(-125, Math.min(-55, Math.atan2(-.75, .25 - x) * 180 / Math.PI)), look: [x < .25 ? .3 : -.3, -.1], ...o })); };
  // Aufgeschlagenes Heft; o.zeile = hervorgehobene Zeile (0/1), o.blatt 0..1 = Seite wird umgeblaettert
  T.P.reg('heftoffen_e', (c, o) => { const { shape, poly, line, col, INK } = T;
    for (const d of [-1, 1]) { shape(c, poly([[0, -100], [d * 170, -108], [d * 174, 104], [0, 112]]), '#fffaf0', { lw: 6, shW: 8 });
      for (let i = 0; i < 8; i++) { const y = -80 + i * 23; if (o.zeile === i % 2) { c.fillStyle = col(o.zeile ? '#dccdf2' : '#ffe08a'); c.fillRect(d < 0 ? -158 : 12, y - 11, 146, 21); } line(c, [[d < 0 ? -156 : 14, y + 12], [d < 0 ? -14 : 156, y + 12]], 1.2, 'rgba(90,140,210,.45)'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '14px Baloo'; c.fillStyle = col(i % 2 ? '#7a5fa8' : INK); c.fillText(i % 2 ? '3:50  geht heim' : '3:12  geht zu Petersen', d * 85, y); } }
    const b = o.blatt || 0; if (b > 0 && b < 1) { const x = Math.cos(b * Math.PI) * 170, h = Math.sin(b * Math.PI) * 26; shape(c, poly([[0, -100], [x, -106 - h], [x, 104 - h], [0, 112]]), '#fffaf0', { lw: 6, shW: 10 }); } });
  const DU = (k, o = {}) => A(k, 'du14s', [.1, -.25], 95, { emo: 'confused', noblink: true, ...o });
  const P = (k, o = {}) => { A(k, 'petersenk', [-1.45, 1.95, .56], -72, { legs: 'sitfloor', emo: 'neutral', arms: 'lap', look: [.4, 0], ...o }); k.prop('gipsbein', { welt: [-1.35, 1.15, .6], s: 1, schatten: 0, name: 'Kalle' }); };
  const ST = (k, o = {}) => { k.prop('stuhl', { welt: [.12, 1.28], f: '#e9dcc0' }); A(k, 'du14s', [.1, 1.2], 165, { legs: 'sit', seat: H.duSitz(14), arms: 'lap', emo: 'neutral', ...o }); };
  Z(1, 'p.hf1', k => { k.mood('gemuetlich'); REIHE(k, -2.9); }, { weg: [0, .6, 'lin'], amb: HELL });
  Z([1, 'Und'], 'p.hf1', k => { REIHE(k, -2.9, (n, i) => ({ emo: 'neutral', noblink: true, blick: [[0, -90], [.3, -110, 'io']], look: [-.3, 0] })); }, { weg: [.6, .9, 'lin'], amb: HELL });
  Z(2, 'p.hf2', k => { HINTEN(k); A(k, 'du14s', [.25, .25], -72, { emo: 'surprised', noblink: true, look: [[0, 0, 0], [1.2, -.7, 0], [2.0, .7, 0]] }); }, { weg: [0, .6, 'lin'], amb: HELL });
  const NAH = (k, wer, f) => { const x0 = { kalleb: -.25 - 3 * .62, mamab: -.2 - 4 * .62, zoellnerb: -.2 - 6 * .62 }[wer]; REIHE(k, x0, (n, i) => n === wer ? f : { emo: 'tired', look: [i < 5 ? .4 : -.4, 0] }); };
  Z(3, 'p.hf2', k => { NAH(k, 'kalleb', { emo: 'neutral', noblink: true, blick: -72 }); }, { weg: [.2, .6, 'lin'], amb: HELL });
  Z(4, 'p.hf2', k => { NAH(k, 'mamab', { emo: 'touched', blick: -72 }); }, { weg: [.2, .7, 'lin'], amb: HELL });
  Z([4, 'Du', 2], 's.snw1', k => { k.prop('spur', { welt: [9, 9] }); H.schlaf(k, 'du4p', [-.3, .2], -80, { ...NACHT4, emo: 'sleep' }); }, { weg: [.4, .7, 'lin'], tint: '#ece6fb', trans: ['white', .3] });
  Z([4, 'Und'], 's.snn9', k => { A(k, 'du4p', [-.35, 1.9], -75, { ...NACHT4, emo: 'sleep', arms: H.SCHLAF.arms }); }, { weg: .6, tint: '#ece6fb' });
  Z(5, 'p.hf2', k => { HINTEN(k); A(k, 'du14s', [.25, .25], -72, { emo: 'worried', noblink: true }); }, { weg: [.6, .8, 'lin'], amb: HELL });
  Z(6, 'p.hf2', k => { NAH(k, 'zoellnerb', { emo: 'tired', blick: -60, arms: [[0, BEIDE(.5, .5)], [.7, BEIDE(.4, .95)]], hold: { R: { p: 'heft', s: 1.2 } } }); }, { weg: [.1, .4, 'lin'], amb: HELL });
  Z([6, 'Auf'], 'p.hf2', k => { k.screen(c => { c.fillStyle = 'rgba(30,20,60,.25)'; c.fillRect(-60, -60, 2040, 1200); c.save(); c.translate(960, 560); const s = k.kf([[0, 3.9], [7, 4.4]]), z = k.w('Zwölf'), h = k.w('Zehn'), q = [.1, .75, 1.35].map(b => (k.t - b) / .45).find(u => u > 0 && u < 1); c.scale(s, s); T.P.draw(c, 'heftoffen_e', { zeile: k.t < z ? undefined : k.t < h ? 0 : 1, blatt: q || 0 }, k.t); c.restore(); }); k.sfx('paper', .1, .6); }, { weg: .4, amb: HELL });
  Z([6, 'Dreitausend'], 'p.hf2', k => { HINTEN(k); A(k, 'du14s', [.25, .25], -72, { emo: [[0, 'surprised'], [1.0, 'touched']], noblink: true, look: [0, .8], pitch: .5, arms: BEIDE(.45, .7), hold: { R: { p: 'heft', s: 1.1 } } }); k.sfx('paper', .3, .4); k.sfx('paper', .7, .4); }, { weg: [.4, .7, 'lin'], amb: HELL });
  Z(7, 'x.sk1', k => { P(k, { look: [.5, 0] }); }, { weg: [0, .5, 'lin'], amb: HELL });
  Z([7, 'Du'], 'x.sk1', k => { const z = k.w('ziehst') + .2, s = k.w('setzt'), x = k.kf([[0, 1.2], [z, 1.2], [z + .8, .12, 'io']]); P(k); k.prop('stuhl', { welt: [x, 1.28], f: '#e9dcc0' }); if (k.t < s) A(k, 'du14s', [.1, .75], [[0, 10], [z + .8, 10], [s, 150, 'io']], { emo: 'neutral', look: [0, .5], legs: k.t > z - .2 && k.t < z + .8 ? 'oneleg' : 'stand' }); else ST(k); k.sfx('creak', z + .1, .7); }, { weg: [.5, .9, 'lin'], amb: HELL });
  Z(8, 'x.sk3', k => { ST(k, { blick: 185, emo: 'curious' }); }, { weg: .5, amb: HELL });
  Z(9, 'x.sk2', k => { P(k, { emo: [[0, 'neutral'], [1.6, 'calm']] }); }, { weg: [.1, .5, 'lin'], amb: HELL });
  Z(10, 'x.sk3', k => { ST(k, { blick: 185, emo: 'curious', noblink: true }); }, { weg: .5, amb: HELL });
  Z(11, 'x.sk2', k => { P(k, { emo: 'deadpan', noblink: true }); }, { weg: [.5, .7, 'lin'], amb: HELL });
  Z(12, 'x.sk3', k => { ST(k, { blick: 185, emo: 'worried', noblink: true }); }, { weg: .5, amb: HELL });
  Z(13, 'x.sk2', k => { k.mood('traurig'); P(k, { emo: 'neutral', noblink: true, look: [0, .8], pitch: .45 }); }, { weg: [.3, .7, 'lin'], amb: HELL });
  Z(14, 'x.sk2', k => { P(k, { emo: 'sad', look: [[0, 0, .7], [1.6, .3, .2]] }); }, { weg: [.7, .9, 'lin'], amb: HELL });
  Z([14, 'Ich'], 'p.ek4', k => { k.sfx('tick', .4, .3); k.sfx('tick', 1.4, .3); }, { weg: [0, .8, 'lin'], trans: ['white', .3], tint: '#cfc4ee' });
  Z([14, 'Um'], 'p.ek1', k => { A(k, 'petersen0', [1.24, .2], 180, { legs: 'sit', seat: H.sitz(1.76, 'old'), arms: 'lap', emo: 'sad', look: [0, .6] }); }, { weg: [0, .5, 'lin'], tint: '#cfc4ee', amb: [.85, .78, .8] });
  Z(15, 'p.ek1', k => { A(k, 'petersen0', [1.24, .2], 180, { legs: 'sit', seat: H.sitz(1.76, 'old'), arms: 'lap', emo: 'surprised', noblink: true }); H.schlaf(k, 'du4p', [[0, -.9, -1.6], [2.6, -.62, -.6, 'lin']], 60, { ...NACHT4, legs: 'walk' }); k.sfx('bling', .3, .5); k.sfx('bling', 1.2, .4); }, { weg: [.4, .8, 'lin'], tint: '#cfc4ee', amb: [.85, .78, .8] });
  Z([15, 'Im'], 'p.ek3', k => { A(k, 'du4p', [-.62, .2], -20, { ...NACHT4, legs: 'sit', seat: H.duSitz(4, .46), emo: 'sleep', arms: 'lap' }); }, { weg: [.2, .6, 'lin'], tint: '#cfc4ee', amb: [.85, .78, .8] });
  Z([15, 'Und', 2], 'p.ek2', k => { A(k, 'petersen0', [1.24, .2], -155, { legs: 'sit', seat: H.sitz(1.76, 'old'), arms: 'lap', emo: [[0, 'surprised'], [.9, 'calm']], noblink: true, look: [-.2, .3] }); }, { weg: [.2, .6, 'lin'], tint: '#cfc4ee', amb: [.85, .78, .8] });
  Z(16, 'x.sk1', k => { k.mood('ruhig'); P(k, { emo: 'neutral', look: [.4, 0] }); ST(k, { emo: 'touched', noblink: true }); }, { weg: [.6, .9, 'lin'], amb: HELL });
  Z(17, 'x.sk2', k => { const e = k.we('weg'); P(k, { noblink: k.t < e + 1.2, emo: [[0, 'neutral'], [e + 1.1, 'calm']], look: [.4, .05] }); }, { weg: [.7, 1, 'lin'], amb: HELL, cam: [[0, 1010, 470, 1.12], [3.4, 1015, 440, 1.3, 'io']] }); // lange auf seinem Gesicht bleiben
};
