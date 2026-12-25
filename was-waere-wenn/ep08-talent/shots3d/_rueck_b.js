// Folge 8, Teil B: Rueckblenden R.pfosten (10), R.keks (09), R.stuehle (11), wieder in Kapitel 21 mit Ring.
//     const R = require('./_rueck_b')(H);
//     Z(8,  'ST.pfosten', k => R.pfosten(k, { ring: 1 }), { weg: R.WEG.pfosten, tint: '#fff4e4' });
//     Z(9,  'KU.a_tisch', k => R.keks(k, { ring: 1 }),    { weg: R.WEG.keks });
//     Z(10, 'WZ.tot',     k => R.stuehle(k, { ring: 1 }), { weg: R.WEG.stuehle });
// ring: 1 | { t0: .3 }     ton: 0 = ohne die Geraeusche von damals
// R.pfosten  ab = Zeit, ab der BRANDT den Zeigefinger herunternimmt (Standard .35)
// R.keks     ab = Zeit, ab der MAMA den Teller schiebt (.1); teller steht nach .6 s, PAPA nimmt nach 1.0 s, beide kauen ab 1.7 s
// R.stuehle  ab = Zeit, ab der die Stuehle rutschen (.05), dauer (1.6)
// Zusaetzliche Werte je Figur: torwart, brandt, edda | mama, papa | du, eddaS, aerztin
const P = require('../../engine/props'), { shape, ell } = require('../../engine/rig');
P.reg('e8b_keks', (c, o) => { if (o.biss) shape(c, k => { k.arc(0, 0, 27, .35, 5.2); k.arc(20, -20, 14, 3.6, 1.5, true); k.closePath(); }, '#d99a52', { lw: 5, shW: 8 }); else shape(c, ell(0, 0, 27, 25), '#d99a52', { lw: 5, shW: 8 }); for (const [x, y] of [[-10, -8], [8, -10], [-2, 6], [13, 7]].filter(p => !(o.biss && p[0] === 8))) shape(c, ell(x, y, 3.6, 3.2), '#5a3320', { lw: 0, sh: false }); }); // wie 21a_keks in Teil D
module.exports = H => {
  const { A, RE, LI, sitz, PL, halt } = H, RUHT = [.18, .93, 'relax'], cl = u => Math.max(0, Math.min(1, u)), g = u => { u = cl(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
  const WEG = { pfosten: [.1, .7, 'lin'], keks: [0, .7, 'lin'], stuehle: [0, .8, 'lin'] }, R = r => typeof r === 'object' ? r : {};

  const pfosten = (k, o = {}) => { const { ab = .35, ring } = o; if (ring) H.ring(k, [-.4, 0], R(ring));
    A(k, 'edda', [1.35, 1.78, .4], -100, { emo: 'neutral', look: [-.3, .1], arms: { [RE]: [.02, .4, 'grip', 0, 'front', undefined, .6], [LI]: [.02, .44, 'grip', 0, 'front', undefined, .6] }, hold: { [LI]: halt('edda', 'e8_heftzu') }, talk: false, ...(o.edda || {}) });
    const t = A(k, 'torwart', [-.4, 0], -100, { emo: 'calm', look: [.5, 0], lean: 3, grau: 1, talk: false, arms: { [RE]: RUHT, [LI]: RUHT }, ...(o.torwart || {}) });
    const b = A(k, 'brandt', [.6, .3], -120, { emo: [[-1, 'confused'], [ab + .3, 'calm']], look: [[0, .85, -.35], [ab + .2, .85, -.35], [ab + .6, -.3, .1]], arms: [[-1, FINGER], [ab, { L: RUHT, R: RUHT }]], talk: false, ...(o.brandt || {}) });
    return { torwart: t, brandt: b, mitte: [-.4, 0] }; };
  const FINGER = { [LI]: [.66, -.5, 'pointup', 0, 'front', undefined, .1], [RE]: RUHT };

  const keks = (k, o = {}) => { const { ab = .1, ring, ton = 1 } = o, t = k.wt, M = PL.KU.MAMA, P = PL.KU.PAPA; if (ring) H.ring(k, [2.85, .7], R(ring));
    if (ton) k.sfx('munch', ab + 1.7, .35);
    const s = g((t - ab) / .55), zur = 1 - g((t - ab - .75) / .4), nimm = g((t - ab - .8) / .35) * (1 - g((t - ab - 1.2) / .35)), iss = g((t - ab - 1.25) / .4);
    const kau = t > ab + 1.6 ? .2 + .2 * Math.sin(t * 10) : 0;
    const m = sitz(k, 'mama', M, { emo: 'smile', look: [.7, .1], talk: kau * .8, arms: { [RE]: RUHT.concat([0, 'front', undefined, .3]), [LI]: [mix(.05, -.05, s * zur), mix(.5, .34, s * zur), 'open', 0, 'front', undefined, mix(.5, .95, s * zur)] }, ...(o.mama || {}) });
    const p = sitz(k, 'papa', P, { emo: 'smile', look: [-.6, .2], grau: 1, talk: kau, ...(t > ab + .98 ? { hold: { [RE]: halt('papa', 'e8b_keks', { y: -44, s: 1.25 }) } } : {}), arms: { [RE]: [-.05, mix(.6, mix(.5, .08, iss), Math.max(nimm, iss)), iss > .05 || nimm > .9 ? 'grip' : 'open', 0, 'front', undefined, mix(.55, mix(.95, .6, iss), Math.max(nimm, iss))], [LI]: [0, .7, 'relax', 0, 'front', undefined, .5] }, ...(o.papa || {}) });
    k.prop('e8_teller', { welt: [mix(1.75, 2.15, s), .6, .75], kekse: nimm > .9 || iss > 0 ? 4 : 5, schatten: 0 });
    return { mama: m, papa: p, mitte: [2.85, .7] }; };

  const stuehle = (k, o = {}) => { const { ab = .05, dauer = 1.6, ring, ton = 1 } = o; if (ring) H.ring(k, [3.0, 1.5], R(ring)); if (ton) { k.sfx('skid', ab, .35); k.sfx('squeak', ab + .4, .25); k.sfx('skid', ab + dauer * .55, .3); }
    H.stuehle(k, { u: o.u || [[ab, 0], [ab + dauer, 1, 'lin']], vorn: [
      { welt: PL.WZ.DU.welt, fn: k => sitz(k, 'du14', PL.WZ.DU, { emo: [[-1, 'neutral'], [ab + .5, 'surprised']], look: [[ab, 0, 0], [ab + dauer, .8, 0]], leucht: 'aerztin', talk: false, ...(o.du || {}) }) },
      { welt: PL.WZ.EDDA.welt, fn: k => sitz(k, 'edda', PL.WZ.EDDA, { emo: 'worried', look: [.7, .1], talk: false, ...(o.eddaS || {}) }) },
      { welt: PL.WZ.AERZTIN.welt, fn: k => A(k, 'aerztin', [3.0, 1.5, .28], -130, { emo: [[-1, 'neutral'], [ab + .6, 'confused']], look: [[ab, -.4, 0], [ab + dauer, -.2, .3]], grau: 1, talk: false, ...(o.aerztin || {}) }) }] });
    return { mitte: [3.0, 1.5] }; };
  return { pfosten, keks, stuehle, WEG };
};
