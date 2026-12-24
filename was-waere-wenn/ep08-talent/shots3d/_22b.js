// Kapitel 22 "zehn", zweite Haelfte: Zeile 17 bis 36. Zehn Finger wechseln den Besitzer.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 22), D = require('./_teil_d')(H), K22 = require('./_22h')(H, T), { Z, A } = H, { clamp } = T, G = H.PL.GO;
  const lerp = (a, b, u) => a + (b - a) * u, sanft = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const AUS = { [H.RE]: [.18, .93, 'relax'], [H.LI]: [.18, .93, 'relax'] };

  // Beide an der Stange, zwei Zaehlwerke: wie H.zwei, dazu lupf = wie weit ihr linker Daumen schon abhebt (0..1)
  const zwei = (k, { edda, du, lupf = 0, fest, dazuFest = 0, vol = .25, ton = 1, tafel = 0 }) => { K22.abend(k); const fall = tafel ? -330 * (1 - sanft((k.t - .1) / .35)) : 0; const N = H.verlauf(edda), Y = H.verlauf(du), a = N.auf(k.t), s = a.reduce((x, y) => x + y, 0); a[0] = Math.min(a[0], 1 - lupf);
    if (ton) for (const e of [...N.ev, ...Y.ev]) k.sfx('tick', e.t, vol);
    H.voll(k, 'e8_haende', { wer: 'edda', kante: 'stange', grundlos: 1, licht: 'abend', n: s, auf: a, fest: fest === undefined ? clamp(s - 9) : fest, dazu: Y.auf(k.t, 1), dazuFest, ...(tafel ? {} : { zaehler: N.zahl(k.t), ruck: N.ruck(k.t), zaehler2: Y.zahl(k.t), ruck2: Y.ruck(k.t) }) }); if (tafel) { H.voll(k, 'e8_zaehler', { x: 1390, y: 160 + fall, n: N.zahl(k.t), wer: 'edda', ruck: N.ruck(k.t) }); H.voll(k, 'e8_zaehler', { x: 1690, y: 160 + fall, n: Y.zahl(k.t), wer: 'du', ruck: Y.ruck(k.t) }); } };
  T.EMO.warm22b = { eyes: 'open', brow: [9, 9], mouth: 'smile', lid: .22 }; // offen und freundlich, nicht verschmitzt
  const BANKE = { ...G.EDDA, welt: [-.68, .66, 0] }; // etwas weiter links als G.EDDA, damit die Stange ihr Gesicht frei laesst
  // EDDA auf der Bank, DU noch an der Stange (edda oder du false: weglassen)
  const halb = (k, edda = {}, du = {}) => { const R = {}; if (edda) { const { welt = BANKE.welt, ...q } = edda; R.edda = H.sitz(k, 'eddaf', { ...BANKE, welt }, { sp: K22.sitz('eddaf'), dick: .6, ...q }); } if (du) { const { welt = G.STANGED.welt, blick = G.STANGED.blick, ...q } = du; R.du = A(k, 'du14', welt, blick, { arms: H.STANGE, emo: 'worried', talk: false, ...q }); } H.lampe(k, 'rot'); return R; };

  // 17 bis 19 in einer ruhigen Einstellung (alle Finger im Bild, nichts springt): ihre zehn, dein einer; ihr linker Daumen hebt ab; neun, acht, sieben, sechs auf ihr Wort, fuer jeden Finger legt sich einer von DU dazu
  H.bild([17], k => { k.mood('ruhig'); const g = k.w('weg'), n = k.w('Neun'), l = k.w('legst'), a = k.w('Acht'), s = k.w('Sieben'), e = k.w('Sechs'); k.cam([[0, 960, 540, 1], [k.d, 962, 548, 1.035, 'lin']]);
    zwei(k, { edda: [[0, 10], [n, 9], [a, 8], [s, 7], [e, 6]], du: [[0, 1], [Math.max(l, n + .3), 2], [a + .15, 3], [s + .15, 4], [e + .15, 5]], lupf: .5 * sanft((k.t - g) / .5), tafel: 1 }); }, { grund: 'abend', vig: 0 });
  // 20 Bei drei macht sie die Augen auf, erst eins
  Z([20], 'GO.s_edda', k => { const t = k.w('Augen'), u = k.w('auf', 1) + .35; D.stange(k, { edda: { emo: [[0, 'sleep'], [t, 'neutral']], talk: false, noblink: true, look: [[t, .1, 0], [u, .7, .05]], blick: -52, sp: K22.lid(k.t < t ? 0 : -1, k.t < u) }, du: false }); });
  // 21 Nur noch der kleine
  H.bild([21], k => { k.sfx('tock', k.w('kleine'), .3); k.cam([[0, 960, 540, 1], [k.d, 960, 550, 1.035, 'lin']]); zwei(k, { edda: 1, du: 9, fest: 0 }); }, { grund: 'abend' });
  // 22, 23 wie an der Kasse
  Z([22], 'GO.s_du', k => { D.stange(k, { edda: false, du: { emo: [[0, 'neutral'], [k.we('auch') + .1, 'curious']], look: [-.6, .15] } }); });
  Z([23], 'GO.s_edda', k => { D.stange(k, { edda: { emo: [[0, 'neutral'], [k.we('auch') + .15, 'smile']], look: [.6, -.1], blick: -52, noblink: true }, du: false }); }, { cam: [[0, 960, 540, 1.12], [2, 960, 540, 1.16, 'lin']] });
  // 24 Sie laesst los und setzt sich
  Z([24], 'GO.s_paar', k => { const a = k.w('setzt') - .1, b = a + .75; k.sfx('tick', .05, .25); k.sfx('creak', b, .15);
    const s = k.t >= b - .15; A(k, 'eddaf', [[a, -.48, .05], [b, -.68, .66, 'io']], [[a, -30], [b, -90]], { emo: [[0, 'neutral'], [b, 'calm']], talk: false, legs: [[0, 'stand'], [a, 'walk'], [b - .15, 'sit']], seat: H.sitzhoehe('eddaf', .45), arms: [[0, H.STANGE], [.08, AUS], [b, H.SCHOSS]], ...(s ? { dick: .6, sp: K22.sitz('eddaf') } : {}) });
    A(k, 'du14', G.STANGED.welt, G.STANGED.blick, { arms: H.STANGE, emo: 'worried', look: [[0, -.5, 0], [b, -.8, .4]], talk: false }); H.lampe(k, 'rot'); });
  // 25 Rot
  Z([25], 'GO.s_dach', k => { k.sfx('tock', k.w('rot'), .3); H.lampe(k, 'rot'); }, { cam: [[0, 960, 540, 1], [2, 960, 540, 1.04, 'lin']] });
  // 26 EDDA von der Bank aus
  Z([26], 'GO.s_bank', k => { k.mood('pause'); halb(k, { emo: [[0, 'neutral'], [k.we('noch'), 'deadpan']], blick: -65, look: [.6, -.7] }); });
  // 27 Zehn Finger, alles deine
  H.bild([27], k => { k.cam([[0, 960, 550, 1.035], [k.d, 960, 540, 1, 'lin']]); zwei(k, { edda: 0, du: 10, dazuFest: 1 }); }, { grund: 'abend' });
  // 28 Ehrlich, ein bisschen Panik
  Z([28], 'GO.s_du', k => { halb(k, false, { talk: undefined, emo: [[0, 'worried'], [k.w('Ich', 1), 'awkward']], look: [[0, -.5, .5], [k.w('neben'), -.1, .6]] }); }, { cam: [[0, 960, 540, 1.06], [3, 960, 540, 1.12, 'lin']] });
  // 29, 30 Nein. Ich.
  Z([29], 'GO.s_edda', k => { halb(k, { emo: 'neutral', blick: -70, look: [.6, -.5], noblink: true }, false); }, { weg: .2 });
  Z([30], 'GO.s_edda', k => { halb(k, { emo: [[0, 'neutral'], [k.we('Ich') + .05, 'warm22b']], blick: -70, look: [.6, -.5], noblink: true }, false); }, { cam: [[0, 960, 540, 1.3], [2, 960, 540, 1.36, 'lin']], weg: .7 });
  // 31 Sie haelt DU die Hand hin
  const HIN = { [H.RE]: [-.4, .3, 'open', 0, 'front', undefined, .98], [H.LI]: [.14, .8, 'relax', 0, 'front', undefined, .3] };
  Z([31], 'GO.s_bank', k => { k.mood('ruhig'); halb(k, { emo: 'smile', talk: false, blick: -50, look: [.6, -.6], arms: [[0, H.SCHOSS], [k.w('hält'), HIN]] }, { emo: [[0, 'worried'], [k.w('Hand'), 'curious']], look: [[0, -.5, .1], [k.w('Hand'), -.5, .6]] }); });
  H.bild([31, 'Trotz'], k => { K22.abend(k); H.druck(k, { links: 'edda', rechts: 'du', nichts: 1, warten: 1, zu: .6, nur: 'links', grundlos: 1 }); k.cam([[0, 900, 540, 1.08], [k.d, 905, 540, 1.13, 'lin']]); });
  // 32, 33
  Z([32], 'GO.s_du', k => { halb(k, false, { talk: undefined, emo: [[0, 'neutral'], [k.w('Die'), 'sad']], look: [[0, -.6, .6], [k.w('Sonne'), .5, -.1], [k.we('weg') + .1, -.6, .5]] }); });
  Z([33], 'GO.s_bank', k => { halb(k, { emo: [[0, 'neutral'], [k.we('ich') + .1, 'smile']], blick: -50, look: [.6, -.6], arms: HIN, noblink: true }, { emo: [[0, 'worried'], [k.we('ich') + .5, 'neutral']], look: [[0, -.5, .1], [k.we('ich') + .5, -.5, .6]] }); }, { cam: [[0, 880, 485, 1.12], [2.5, 880, 485, 1.16, 'lin']] });
  // 34 DU nimmt sie. Kein Punkt, kein Glanz. In der Stadt gehen die Lichter an
  H.bild([34], k => { const n = k.w('nimmst') + .15; k.cam([[0, 960, 540, 1], [k.d, 960, 545, 1.1, 'lin']]); K22.abend(k, [[0, 0], [n + .3, .05], [k.d - .4, 1, 'lin']]); H.druck(k, { links: 'edda', rechts: 'du', nichts: 1, bleibt: 1, t: n, grundlos: 1 }); });
  // 35 DU setzt sich neben sie
  Z([35], 'GO.s_bank', k => { const b = .5, B = { ...G.DU, welt: [[0, .45, .42], [b, .43, .66, 'io']] }; k.sfx('creak', b, .15);
    const R = halb(k, { emo: 'warm22b', welt: [-.54, .68, 0], blick: -42, look: [[0, .6, -.5], [b, .6, 0]], arms: { [H.RE]: [-.3, .5, 'open', 0, 'front', undefined, .95], [H.LI]: HIN[H.LI] }, talk: false }, false);
    const d = H.sitz(k, 'du14', B, { sp: K22.sitz('du14'), dick: .6, talk: false, blick: [[0, -135], [b, -112]], legs: [[0, 'stand'], [.12, 'sit']], crouch: [[0, .15], [.3, 0]], emo: [[0, 'neutral'], [b + .1, 'smile']], look: [-.5, .1], noblink: true, arms: { [H.RE]: [1.12, .52, 'open', 0, 'front', undefined, .3], [H.LI]: [.1, .6, 'relax', 0, 'front', undefined, .5] } });
 });
  // 36 Klick. Gruen.
  Z([36], 'GO.s_dach', k => { const g = k.w('Grün'); k.mood('froehlich'); k.sfx('click', k.w('Klick'), .4); k.sfx('ding', g, .3); H.lampe(k, 'gruen', { t: g, von: 'rot', ton: 0 }); }, { cam: [[0, 960, 540, 1.12], [2, 960, 540, 1.16, 'lin']] });
};
