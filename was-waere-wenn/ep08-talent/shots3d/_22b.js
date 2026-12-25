// Kapitel 22 "zehn", zweite Haelfte: Zeile 17 bis 36. Zehn Finger wechseln den Besitzer.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 22), D = require('./_teil_d')(H), K22 = require('./_22h')(H, T), { Z, A } = H, { clamp } = T, G = H.PL.GO, cast = require('../cast.js'), CORE = require('../../engine/core');
  const lerp = (a, b, u) => a + (b - a) * u, sanft = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const AUS = { [H.RE]: [.18, .93, 'relax'], [H.LI]: [.18, .93, 'relax'] };

  // Beide an der Stange, zwei Zaehlwerke: wie H.zwei, dazu lupf = wie weit ihr linker Daumen schon abhebt (0..1)
  const zwei = (k, { edda, du, lupf = 0, fest, dazuFest = 0, vol = .25, ton = 1, tafel = 0 }) => { K22.abend(k); const fall = tafel ? -330 * (1 - sanft((k.t - .1) / .35)) : 0; const N = H.verlauf(edda), Y = H.verlauf(du), a = N.auf(k.t), s = a.reduce((x, y) => x + y, 0); a[0] = Math.min(a[0], 1 - lupf);
    if (ton) for (const e of [...N.ev, ...Y.ev]) k.sfx('tick', e.t, vol);
    H.voll(k, 'e8_haende', { wer: 'edda', kante: 'stange', grundlos: 1, licht: 'abend', n: s, auf: a, fest: fest === undefined ? clamp(s - 9) : fest, dazu: Y.auf(k.t, 1), dazuFest, ...(tafel ? {} : { zaehler: N.zahl(k.t), ruck: N.ruck(k.t), zaehler2: Y.zahl(k.t), ruck2: Y.ruck(k.t) }) }); if (tafel) { H.voll(k, 'e8_zaehler', { x: 1390, y: 160 + fall, n: N.zahl(k.t), wer: 'edda', ruck: N.ruck(k.t) }); H.voll(k, 'e8_zaehler', { x: 1690, y: 160 + fall, n: Y.zahl(k.t), wer: 'du', ruck: Y.ruck(k.t) }); } };
  T.EMO.warm22b = { eyes: 'open', brow: [9, 9], mouth: 'smile', lid: .22 }; // offen und freundlich, nicht verschmitzt
  const BANKE = { ...G.EDDA, welt: [-.68, .66, 0] }; // etwas weiter links als G.EDDA, damit die Stange ihr Gesicht frei laesst
  // EDDA auf der Bank, DU noch an der Stange (edda oder du false: weglassen)
  const halb = (k, edda = {}, du = {}) => { const R = {}; if (edda) { const { welt = BANKE.welt, tief, ...q } = edda; R.edda = H.sitz(k, 'eddaf', { ...BANKE, welt }, { ...(tief ? K22.tief('eddaf') : { sp: K22.sitz('eddaf'), dick: .6 }), ...q }); } if (du) { const { welt = G.STANGED.welt, blick = G.STANGED.blick, ...q } = du; R.du = A(k, 'du14', welt, blick, { arms: H.STANGE, emo: 'worried', talk: false, ...q }); } H.lampe(k, 'rot'); return R; };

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
  // Kirchturmspitze am Horizont genau hinter Eddas Platz (saehe aus wie ein Huetchen, sobald sie sitzt): mit dem Stueck Horizont rechts daneben zudecken. Vor den Figuren aufrufen
  const ohneTurm = k => k.draw(c => { const m = c.getTransform(), f = m.a, w = 156, h = 250, x = 544, y = 352, b = CORE.createCanvas(w, h), g = b.getContext('2d'), da = CORE.createCanvas(w, h), dg = da.getContext('2d'); dg.drawImage(c.canvas, (x + 150) * f + m.e, (y - 26) * f + m.f, w * f, h * f, 0, 0, w, h);
    for (let i = 0; i < w; i++) g.drawImage(da, i, 0, 1, h, i, -4 - 18 * i / w, 1, h + 24); /* Huegellinie links und rechts anschliessen */ g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, w, 0); for (const [u, al] of [[0, 0], [.14, 1], [.8, 1], [1, 0]]) q.addColorStop(u, `rgba(0,0,0,${al})`); g.fillStyle = q; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); for (const [u, al] of [[0, 0], [.08, 1], [.8, 1], [1, 0]]) v.addColorStop(u, `rgba(0,0,0,${al})`); g.fillStyle = v; g.fillRect(0, 0, w, h); c.drawImage(b, x, y); });
  // 24 Sie laesst los und setzt sich
  Z([24], 'GO.s_paar', k => { const a = k.w('setzt') - .1, b = a + .75; k.sfx('tick', .05, .25); k.sfx('creak', b, .15); ohneTurm(k);
    const s = k.wt >= b - .15, u = k.kf([[b - .15, 0], [b + .15, 1.18, 'io'], [b + .3, .95, 'io'], [b + .42, 1, 'io']]); A(k, 'eddaf', [[a, -.48, .05], [b, -.55, .66, 'io']], [[a, -30], [b, -62]], { emo: [[0, 'neutral'], [b, 'calm']], talk: false, legs: [[0, 'stand'], [a, 'walk'], [b - .15, 'sit']], arms: [[0, H.STANGE], [.08, AUS], [b, H.SCHOSS]], ...(s ? K22.tief('eddaf', u) : k.wt > a + .2 ? { dick: .6 } : {}) });
    A(k, 'du14', G.STANGED.welt, G.STANGED.blick, { arms: H.STANGE, emo: 'worried', look: [[0, -.5, 0], [b, -.8, .4]], talk: false }); H.lampe(k, 'rot'); });
  // 25 Rot
  Z([25], 'GO.s_dach', k => { k.sfx('tock', k.w('rot'), .3); H.lampe(k, 'rot'); }, { cam: [[0, 960, 540, 1], [2, 960, 540, 1.04, 'lin']] });
  // 26 EDDA von der Bank aus
  Z([26], 'GO.s_bank', k => { k.mood('pause'); halb(k, { emo: [[0, 'neutral'], [k.we('noch'), 'deadpan']], tief: 1, blick: -58, look: [.6, -.7] }); });
  // 27 Zehn Finger, alles deine
  H.bild([27], k => { k.cam([[0, 960, 550, 1.035], [k.d, 960, 540, 1, 'lin']]); zwei(k, { edda: 0, du: 10, dazuFest: 1 }); }, { grund: 'abend' });
  // 28 Ehrlich, ein bisschen Panik
  Z([28], 'GO.s_du', k => { halb(k, false, { talk: undefined, emo: [[0, 'worried'], [k.w('Ich', 1), 'awkward']], look: [[0, -.5, .5], [k.w('neben'), -.1, .6]] }); }, { cam: [[0, 960, 540, 1.06], [3, 960, 540, 1.12, 'lin']] });
  // 29, 30 Nein. Ich.
  Z([29], 'GO.s_edda', k => { halb(k, { emo: 'neutral', blick: -70, look: [.6, -.5], noblink: true }, false); }, { weg: .2 });
  Z([30], 'GO.s_edda', k => { halb(k, { emo: [[0, 'neutral'], [k.we('Ich') + .05, 'warm22b']], blick: -70, look: [.6, -.5], noblink: true }, false); }, { cam: [[0, 960, 540, 1.3], [2, 960, 540, 1.36, 'lin']], weg: .7 });
  // 31 Sie haelt DU die Hand hin
  const HIN = { [H.RE]: [-.4, .3, 'open', 0, 'front', undefined, .98], [H.LI]: [.14, .8, 'relax', 0, 'front', undefined, .3] };
  Z([31], 'GO.s_bank', k => { k.mood('ruhig'); halb(k, { emo: 'smile', talk: false, tief: 1, blick: -50, look: [.6, -.6], arms: [[0, H.SCHOSS], [k.w('hält'), HIN]] }, { emo: [[0, 'worried'], [k.w('Hand'), 'curious']], look: [[0, -.5, .1], [k.w('Hand'), -.5, .6]] }); });
  H.bild([31, 'Trotz'], k => { K22.abend(k); H.druck(k, { links: 'edda', rechts: 'du', nichts: 1, warten: 1, zu: .6, nur: 'links', grundlos: 1 }); k.cam([[0, 900, 540, 1.08], [k.d, 905, 540, 1.13, 'lin']]); });
  // 32, 33
  Z([32], 'GO.s_du', k => { halb(k, false, { talk: undefined, emo: [[0, 'neutral'], [k.w('Die'), 'sad']], look: [[0, -.6, .6], [k.w('Sonne'), .5, -.1], [k.we('weg') + .1, -.6, .5]] }); });
  Z([33], 'GO.s_bank', k => { halb(k, { emo: [[0, 'neutral'], [k.we('ich') + .1, 'smile']], tief: 1, blick: -50, look: [.6, -.6], arms: HIN, noblink: true }, { emo: [[0, 'worried'], [k.we('ich') + .5, 'neutral']], look: [[0, -.5, .1], [k.we('ich') + .5, -.5, .6]] }); }, { cam: [[0, 880, 485, 1.12], [2.5, 880, 485, 1.16, 'lin']] });
  // 34 DU nimmt sie. Kein Punkt, kein Glanz. In der Stadt gehen die Lichter an
  H.bild([34], k => { const n = k.w('nimmst') + .15; k.cam([[0, 960, 540, 1], [k.d, 960, 545, 1.1, 'lin']]); K22.abend(k, [[0, 0], [n + .3, .05], [k.d - .4, 1, 'lin']]); H.druck(k, { links: 'edda', rechts: 'du', nichts: 1, bleibt: 1, t: n, grundlos: 1 }); });
  // 35 DU setzt sich neben sie
  // geschlossener Griff im Kleinen: ihre Hand von links, die Finger von DU darum (wie im grossen Haendedruck davor)
  const griff = (k, [x, y], q, rot = 0) => k.draw(c => { const e = cast.eddaf.skin, d = cast.du14.skin, F = (p, w, f) => { T.line(c, p, w + 9, '#2a1468'); T.line(c, p, w, f); }; c.save(); c.translate(x, y); c.rotate(rot); c.scale(q, q);
    T.shape(c, c2 => c2.roundRect(-46, -25, 66, 50, 20), e, { lw: 9, shW: 12 }); T.shape(c, c2 => c2.roundRect(-4, -27, 50, 54, 21), d, { lw: 9, shW: 8, shC: 'rgba(150,80,60,.25)' }); for (const [y2, l] of [[-14, 27], [-1, 31], [12, 28], [24, 20]]) F([[10, y2], [10 - l, y2]], 9, d); T.line(c, [[12, -13], [18, 22]], 13, d); F([[-22, -27], [4, -31]], 12, e); c.restore(); });
  Z([35], 'GO.s_bank', k => { const b = .62; k.sfx('creak', b, .15); H.lichter(k, 1); const u = k.kf([[.18, 0], [b, 1.2, 'io'], [b + .18, .93, 'io'], [b + .34, 1, 'io']]), m = k.p3(-.16, .5, lerp(.66, .6, clamp(u))), M = [m.x, m.y];
    const R = D.greif23(k, 'eddaf', [-.58, .68, 0], -42, { L: [M[0] - 34 * m.ppm / 400, M[1]] }, { ...K22.tief('eddaf'), legs: 'sit', emo: 'warm22b', look: [[0, .6, -.6], [b, .6, -.1]], hand: 'fist', arms: { R: HIN[H.LI], L: AUS.L }, talk: false });
    const d = D.greif23(k, 'du14', [[0, .47, .3, 0], [b, .43, .66, 0, 'io']], [[0, -142], [b, -126]], { L: [M[0] + 30 * m.ppm / 400, M[1] - 2] }, { ...(k.wt < .18 ? {} : K22.tief('du14', u)), legs: [[0, 'stand'], [.18, 'sit']], armlang: 1.15, hand: 'fist', vor: .5, talk: false, emo: [[0, 'neutral'], [b + .1, 'smile']], look: [-.5, .1], noblink: true, arms: { R: [.1, .6, 'relax', 0, 'front', undefined, .5], L: AUS.L } });
    griff(k, M, d.r / 150); H.lampe(k, 'rot'); });
  // 36 Klick. Gruen.
  Z([36], 'GO.s_dach', k => { const g = k.w('Grün'); k.mood('froehlich'); k.sfx('click', k.w('Klick'), .4); k.sfx('ding', g, .3); H.lampe(k, 'gruen', { t: g, von: 'rot', ton: 0 }); }, { cam: [[0, 960, 540, 1.12], [2, 960, 540, 1.16, 'lin']] });
};
