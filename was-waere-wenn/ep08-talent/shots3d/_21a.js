// Kapitel 21 "kreis", erste Haelfte (Zeile 1 bis 14): die Aufloesung. Von oben ein Kreis: "Deins."
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 21), D = require('./_teil_d')(H), K21 = require('./_21h')(H, D, T), { Z, A, RE, LI, PL } = H, { EMO, P, shape, ell } = T;
  EMO.blinzelt = EMO.blinzelt || { eyes: 'squint', brow: [10, 20], mouth: 'small' }; EMO.kaut = EMO.kaut || { eyes: 'half', brow: [5, 3], mouth: 'small' };
  const KO = [2.7, 3.2], PINK = { leucht: 'koschel' }, RUHT = [.18, .93, 'relax'], TUETE = n => ({ [LI]: H.halt(n, 'e8_tuete', { y: -14, s: 1.9 }) });
  const ESSEN = { [RE]: [-.34, .06, 'grip', 0, 'front', undefined, .6], [LI]: [-.1, .5, 'grip', 0, 'front', undefined, .6] }, HAELT = { [RE]: RUHT, [LI]: [-.1, .5, 'grip', 0, 'front', undefined, .6] };
  const mampf = k => .16 + .16 * Math.sin(k.wt * 9), ruf = k => .45 + .4 * Math.sin(k.wt * 12) * Math.sin(k.wt * 3.7);

  // ---------- Rueckblenden: pfosten, keks, stuehle aus _rueck_b.js (Teil B), hand aus _rueck_c.js (Teil C). Zusatzwerte nur hier ----------
  const RB = require('./_rueck_b')(H), RC = require('./_rueck_c')(H), B = require('./_teil_b')(H, T);
  const rueck = {
    pfosten: k => { const ab = Math.min(.7, k.d * .25); K21.zone(k, [-.4, 0]); return RB.pfosten(k, { ab, brandt: { emo: [[-1, 'confused'], [ab + .3, 'calm'], [ab + 1.2, 'doest']] }, edda: { welt: [1.35, 1.78, .4], look: [[0, -.5, 0], [ab + .7, -.2, .6]] } }); },
    keks: k => { B.abend(k, 0); K21.zone(k, [2.85, .7]); // Abendrot im Fenster und Stand wie in Kapitel 09 kurz vor dem Schnitt: beide haben schon abgebissen und kauen
      const hin = Math.max(0, Math.min(1, (k.wt - .15) / .3)), arms = { [RE]: [-.24, .2 + .14 * hin, 'grip', 0, 'front', undefined, .6], [LI]: [-.02, .74, 'relax', 0, 'front', undefined, .5] }, kaut = .025 * Math.sin(k.wt * 13), keks = n => ({ hold: { [RE]: H.halt(n, 'e8b_keks', { y: -44, s: 1.25, biss: 1 }) } });
      const M = PL.KU.MAMA, PA = PL.KU.PAPA, emo = [[0, 'kaut'], [1.3, 'smile']];
      H.sitz(k, 'mama', M, { emo, look: [.6, 0], squash: kaut, arms, ...keks('mama') });
      const p = H.sitz(k, 'papa', PA, { emo, look: [-.5, 0], squash: -kaut, grau: 1, arms, ...keks('papa') });
      k.prop('e8_teller', { welt: [2.15, .6, .75], kekse: 3, schatten: 0 }); return p; },
    stuehle: k => { K21.zone(k, [3.0, 1.5]); return RB.stuehle(k, { ab: .05, dauer: Math.min(1.6, k.d - .3) }); },
    hand: k => { K21.zone(k, [.1 + .16 * Math.min(k.wt, 1.1) + 1.24, 3.98], { breit: 18, dunkel: .26 }); return RC.hand(k); } };

  // ---------- Gondel: beide an der Stange, wer vorn ist, bekommt die Kamera ----------
  const duNah = (k, du, edda = {}) => K21.stange(k, { edda: { talk: false, hoch: [.77, .67], ...edda }, du: { ...PINK, hoch: [.87, .74], blick: -172, kopf: 24, welt: [.57, .05, 0], armlang: .88, ...du } });
  const eddaNah = (k, edda, du = {}) => K21.stange(k, { edda, du: { talk: false, ...PINK, ...du } });

  // Draufsicht: der Rand muss auch ohne Ton lesbar sein. Ueber die Koepfe: heller Strich genau auf 2,40 m, draussen eine Spur dunkler
  const rand = (k, t0) => { const e = t0 === undefined ? 1 : Math.max(0, Math.min(1, (k.wt - t0) / .8)); if (e <= 0) return; k.draw(c => { const kreis = () => { for (let i = 0; i <= 96; i++) { const w = i / 96 * Math.PI * 2, q = k.p3(KO[0] + Math.cos(w) * 2.4, KO[1] + Math.sin(w) * 2.4, .02); i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); } c.closePath(); }; c.beginPath(); c.rect(-400, -400, 2720, 1880); kreis(); c.fillStyle = `rgba(58,30,92,${.3 * e})`; c.fill('evenodd'); for (const [w, a] of [[34, .16], [20, .3], [8, .95]]) { c.beginPath(); kreis(); c.lineWidth = w; c.strokeStyle = `rgba(255,248,222,${a * e})`; c.stroke(); } }); };
  // ---------- Rummel ----------
  const koschel = (k, o = {}) => { const h = Math.abs(Math.sin(k.wt * 5.4)); return A(k, 'koschel', [...KO, 0], -100, { talk: ruf(k), grau: 1, emo: 'shocked', dy: -62 * h, look: [.1, -.8], pitch: -.3, legs: h > .25 ? 'jump' : 'stand', arms: Math.sin(k.wt * 5.4 / 2) > 0 ? { L: [.72, -.42, 'open', 0, 'back'], R: [.86, .1, 'open', 0, 'back'] } : { L: [.86, .1, 'open', 0, 'back'], R: [.72, -.42, 'open', 0, 'back'] }, ...o }); };
  // Standbesetzung: wer im Kreis steht, kaut; wer draussen ist, rennt und zeigt hoch
  const stand = (k, vorn = [], o = {}) => { const t = k.wt, L = [
    { n: 'm3', welt: [4.5, 4.62], blick: -100, emo: 'smile', arms: 'down', hold: undefined },
    { n: 'm7', welt: [4.36, 3.47], blick: -105, arms: ESSEN, emo: 'kaut', talk: mampf(k), hold: TUETE('m7') },
    { n: 'm9', welt: [[-1, -4 + (o.v || 0) * .4, 8.5], [6, 9 + (o.v || 0) * .4, 8.5, 'lin']], blick: 0, legs: 'run', arms: 'cheer', emo: 'scared' },
    { n: 'm15', welt: [6.1, 2.95], blick: -150, emo: 'scared', arms: { L: RUHT, R: [.55, -.6, 'point', 0, 'back'] }, look: [-.2, -.9] }].filter(e => !(o.ohne || []).includes(e.n));
    return H.ruhe(k, L, KO, { vorn: [{ welt: [...KO, 0], fn: q => koschel(q, o.koschel) }, ...vorn] }); };

  // ==================== Zeile 1 ====================
  Z(1, 'GO.n_du', k => { duNah(k, { talk: false, emo: [[0, 'blinzelt'], [.24, 'scared']], look: [[0, .3, .6], [.35, .5, .95]], pitch: .35, noblink: true }, { emo: 'worried' }); k.sfx('wind', 0, .3); }, { mood: 'neugierig' });
  Z([1, 'der'], 'OB.t_tief', k => { H.kreis(k, { drin: 13, draussen: 60, wer: ['opa', 'becker', 'polizist', 'brandt'], schuhe: 1 }); k.sfx('whoosh', 0, .2); }, { cam: [[0, 960, 545, 1.22], [2.7, 960, 575, 1.42]] });
  Z([1, 'Ein'], 'RU.t_platz', k => { const p = Math.max(.35, k.w('springt') - .1), b = Math.min(p + .55, k.d - .4), a = H.vor(k, 7.4, 1.0), z = H.vor(k, 6.4, .3), w = H.vor(k, 5.6, -.9);
    k.prop('e8_feuerwehr', { welt: H.vor(k, 9.2, 3.0), flip: 1, blau: 1 });
    H.ruhe(k, [0, 1, 2, 3, 4].map(i => ({ n: 'm' + (4 + i * 3), welt: [[-1, ...H.vor(k, 11 + i * 1.3, -7 + i * 1.6).slice(0, 2)], [5, ...H.vor(k, 11 + i * 1.3, -1 + i * 2.2).slice(0, 2), 'lin']], blick: -40, legs: 'run', arms: i % 2 ? 'cheer' : 'run', emo: 'scared' })), KO);
    A(k, 'feuerwehrmann', [[p, a[0], a[1], .75], [p + .22, (a[0] + z[0]) / 2, (a[1] + z[1]) / 2, 1.0, 'out'], [b, z[0], z[1], 0, 'in'], [k.d + .3, w[0], w[1], 0, 'lin']], [[0, -110], [b, -130]], { talk: false, emo: 'determined', legs: [[0, 'stand'], [p, 'jump'], [b, 'run']], arms: { [RE]: [.6, -.2, 'fist', 0, 'back'], [LI]: RUHT }, hold: { [RE]: H.halt('feuerwehrmann', 'e8_beil') } }); k.sfx('thud', b, .45); });
  const FEU = { hold: { [RE]: H.halt('feuerwehrmann', 'e8_beil') } }, HOCH = { [RE]: [.05, .2, 'fist', 0, 'front', undefined, .92], [LI]: [.3, .6, 'fist', 0, 'front'] }, TIEF = { [RE]: [.24, .9, 'fist', 0, 'mid'], [LI]: RUHT };
  Z([1, 'stürmt'], 'RU.t_stand', k => { stand(k, [{ welt: [6, 2.2, 0], fn: q => A(q, 'feuerwehrmann', [[0, 6.7, 1.8], [k.d, 5.3, 2.35, 'lin']], 162, { talk: false, emo: 'furious', legs: 'run', arms: HOCH, ...FEU }) }], { ohne: ['m7'] }); k.sfx('drum', 0, .3); });
  Z(2, 'RU.t_stand', k => { const g = Math.max(.6, k.w('wird')), e = k.d; stand(k, [{ welt: [5, 2.6, 0], fn: q => A(q, 'feuerwehrmann', [[0, 6.0, 2.2], [g, 5.15, 2.5, 'lin'], [e + .4, 4.85, 3.05, 'lin']], 158, { talk: false, emo: [[0, 'furious'], [g, 'surprised'], [g + .5, 'doest']], legs: [[0, 'run'], [g, 'walk']], arms: [[0, HOCH], [g, TIEF]], ...FEU }) }], { v: 2, ohne: ['m7'] }); k.sfx('skid', g, .25); }, { cam: [[0, 1180, 560, 1.18], [2.2, 1080, 560, 1.22]] });
  Z(3, 'RU.t_stand', k => { const m = k.w('Mandeln'); stand(k, [{ welt: [4.75, 3.15, 0], fn: q => A(q, 'feuerwehrmann', [4.75, 3.15, 0], [[0, 130], [m - .05, 130], [m + .5, 255]], { talk: q.t > m + .5 ? mampf(q) : false, emo: [[0, 'neutral'], [m + .3, 'kaut']], legs: 'stand', arms: [[0, { [RE]: [-.05, .3, 'grip', 0, 'front', undefined, .92], [LI]: RUHT }], [m + .1, ESSEN]], hold: q.t > m - .05 ? TUETE('feuerwehrmann') : {}, noblink: true }) }], { v: 4, ohne: ['m7'] }); k.sfx('kasse', m, .3); }, { cam: [1150, 560, 1.3] });

  // ==================== Zeile 4: Mama ====================
  const PANIK = { [RE]: [.62, -.62, 'open', 0, 'back'], [LI]: [.66, -.55, 'open', 0, 'back'] };
  const menge = k => H.ruhe(k, [0, 1, 2, 3].map(i => ({ n: 'm' + (2 + i * 5), welt: [[-1, ...H.vor(k, 9 + i * 1.6, 5 - i * 2.4).slice(0, 2)], [5, ...H.vor(k, 9 + i * 1.6, 1 - i * 2.4).slice(0, 2), 'lin']], blick: 150, legs: 'run', arms: i % 2 ? 'run' : 'cheer', emo: 'scared' })), KO);
  Z([4], 'RU.t_platz', k => { menge(k); const a = H.vor(k, 5.2, -1.9), b = H.vor(k, 4.3, -.3); A(k, 'mamam', [[0, a[0], a[1]], [k.w('Sie') - .1, b[0], b[1], 'lin']], -78, { talk: ruf(k), emo: [[0, 'scared'], [k.w('schreit') - .1, 'shocked']], legs: [[0, 'run'], [k.w('Sie') - .1, 'stand']], arms: PANIK, look: [.2, -.7] }); k.sfx('gasp', k.w('Sie'), .4); }, { cam: [[0, 860, 680, 1.35], [2, 900, 680, 1.45]] });
  Z([4, 'Sie', 2], 'RU.t_platz', k => { menge(k); const a = H.vor(k, 6.4, -2.6), b = H.vor(k, 5.2, 1.7); A(k, 'mamam', [[0, a[0], a[1]], [k.d + .1, b[0], b[1], 'lin']], -54, { talk: ruf(k), emo: 'shocked', legs: 'run', arms: 'run' }); }, { cam: [960, 580, 1.15] });
  const ENGER = { arms: { [RE]: [.72, -.42, 'open', 0, 'back'], [LI]: [.5, -.72, 'open', 0, 'back'] } }; // Mama steht dicht daneben: KOSCHELs linker Arm bleibt oben, sonst liegt er auf ihr
  const FEUISST = q => A(q, 'feuerwehrmann', [4.75, 3.15, 0], -105, { talk: mampf(q), emo: 'kaut', arms: ESSEN, hold: TUETE('feuerwehrmann'), look: [-.4, 0] });
  Z([4, 'Sie', 3], 'RU.t_stand', k => stand(k, [{ welt: [4.75, 3.15, 0], fn: FEUISST }, { welt: [3.3, 2.4, 0], fn: q => A(q, 'mamam', [[0, 3.25, 2.2], [k.d + .1, 3.5, 2.6, 'lin']], -35, { talk: false, emo: 'calm', legs: 'walk', arms: 'down' }) }], { v: 1, ohne: ['m7'], koschel: ENGER }), { cam: [930, 560, 1.08] });
  Z([4, 'Sie', 4], 'RU.t_stand', k => { const g = Math.min(k.w('Tüte') - .1, k.d - .8); let f; stand(k, [{ welt: [4.75, 3.15, 0], fn: q => { f = A(q, 'feuerwehrmann', [4.85, 3.15, 0], [[0, -110], [g, -125]], { talk: mampf(q), emo: [[0, 'kaut'], [g, 'smile']], arms: [[0, ESSEN], [g + .1, { [RE]: [.24, .3, 'grip', 0, 'front', undefined, .55], [LI]: ESSEN[LI] }]], hold: TUETE('feuerwehrmann') }); return f; } },
    { welt: [3.55, 2.85, 0], fn: q => A(q, 'mamam', [3.55, 2.85, 0], [[0, -20], [g + .1, -60]], { talk: q.t > g + .5 ? mampf(q) : false, emo: [[0, 'calm'], [.35, 'smile'], [g + .5, 'kaut']], arms: HAELT, hold: TUETE('mamam') }) }], { v: 3, ohne: ['m7'], koschel: ENGER }); if (f && k.t > g + .2) H.an(k, f, 'rechts', 'e8_taschentuch', { dy: 4, s: 1.8 * Math.min(1, (k.t - g - .2) / .2) }); k.sfx('paper', .15, .35); }, { cam: [1110, 560, 1.4] });

  // ==================== Zeile 5: der Kreis ====================
  Z(5, 'OB.t_platz', k => { const r = k.w('Kreis'); H.kreis(k, { drin: 30, draussen: 44, rand: r, hinein: [[.15, 7, 205], [.5, 12, 330], [.8, 15, 95], [1.05, 20, 265], [1.35, 23, 20]].map(([t, wer, winkel]) => ({ t: t * Math.min(1, k.d / 1.9), wer, winkel, tempo: 4.4 })) }); rand(k, r); k.sfx('ding', r, .15); }, { cam: [[0, 960, 540, 1.25], [2.1, 960, 540, 1.55]] });
  Z([5, 'Leute'], 'OB.t_kreis', k => { H.kreis(k, { rand: true }); rand(k); k.sfx('munch', k.w('kauen'), .3); }, { cam: [[0, 960, 540, 1.12], [1.3, 960, 540, 1.2]] });
  Z([5, 'In'], 'OB.t_kreis', k => { H.kreis(k, { rand: true }); rand(k); k.sfx('boing', k.w('hüpft'), .25); k.sfx('boing', k.w('Koschel'), .2); }, { weg: .6, cam: [[0, 960, 540, 1.5], [3.0, 960, 540, 1.66]] });

  // ==================== Zeile 6 und 7: Deins. ====================
  Z(6, 'GO.n_du', k => { duNah(k, { emo: [[0, 'confused'], [k.we('denn') + .15, 'annoyed']], look: [[0, .5, .9], [k.we('denn') + .1, -.7, 0]], pitch: [[0, .3], [k.we('denn') + .1, 0]], noblink: true }, { emo: 'worried', look: [.6, .1] }); }, { mood: 'pause' });
  Z(7, 'GO.n_edda', k => { const e = k.we('Deins'); eddaNah(k, { emo: [[0, 'worried'], [.12, 'deadpan']], look: [[0, .7, 0], [e + .5, .75, .05]], noblink: true }, { emo: [[0, 'confused'], [e + .35, 'surprised']], look: [-.7, 0], noblink: true }); }, { weg: [.2, .45, 'lin'] });

  // ==================== Zeile 8 bis 10: Rueckblenden ====================
  Z(8, 'ST.pfosten', k => { rueck.pfosten(k); k.sfx('whoosh2', 0, .2); }, { mood: 'ruhig', weg: RB.WEG.pfosten, tint: '#fff4e4' });
  Z(9, 'KU.a_tisch', k => { rueck.keks(k); k.sfx('whoosh2', 0, .2); }, { weg: RB.WEG.keks });
  Z(10, 'WZ.tot', k => { rueck.stuehle(k); k.sfx('whoosh2', 0, .2); }, { weg: RB.WEG.stuehle });
  Z([10, 'rutschen'], 'RU.t_einst', k => rueck.hand(k), { off: .45, mood: 'pause', weg: RC.WEG, cam: [[0, 960, 600, 1.2], [1.4, 960, 600, 1.27]] });

  // ==================== Zeile 11: Referat an der Stange ====================
  Z([11, 'Meter'], 'GO.n_edda', k => { eddaNah(k, { emo: [[0, 'deadpan']], look: [.6, 0] }, { emo: 'surprised', look: [-.6, 0] }); }, { off: -.4, cam: [900, 520, 1.1] });
  Z([11, 'Da'], 'OB.t_kreis', k => { H.kreis(k, { rand: true }); rand(k); H.massband(k, [...KO, .02], [KO[0] + 2.4, KO[1], .02], { u: [[.05, 0], [.5, 1, 'out']], breit: .17 }); k.sfx('zip', .05, .35); }, { weg: [0, .5, 'lin'], cam: [1010, 540, 1.45] });
  Z([11, 'Da', 2], 'GO.n_edda', k => { const h = k.w('hab'); eddaNah(k, { emo: [[0, 'deadpan'], [k.we('Brandt') + .1, 'smug'], [h, 'deadpan']], look: [[0, .6, 0], [h - .1, -.1, .9]], pitch: [[0, 0], [h, .4]] }, { emo: [[0, 'surprised'], [.9, 'think']], look: [-.6, 0] }); });
  H.bild([11, 'zwölfmal'], k => { H.voll(k, 'e8_heft', { seite: 'zwoelf', u: [[0, .15], [Math.min(.8, k.d - .45), 1, 'lin']] }); [.1, .3, .5].forEach(t => k.sfx('tick', t, .25)); }, { grund: 'gelb', mood: 'pause', cam: [[0, 960, 540, 1], [1.4, 960, 540, 1.06]] });

  // ==================== Zeile 12 bis 14 ====================
  Z(12, 'GO.n_du', k => { const n = k.w('nichts'); duNah(k, { emo: [[0, 'annoyed'], [n, 'determined'], [k.we('gemerkt'), 'confused']], look: [-.7, 0], pitch: [[0, 0], [n, -.1]], noblink: true }, { emo: 'deadpan', look: [.6, 0] }); }, { mood: 'ruhig' });
  Z(13, 'GO.n_edda', k => { const i = k.w('Ich'); eddaNah(k, { emo: [[0, 'deadpan'], [i, 'worried']], look: [[0, .7, 0], [i, .3, .5], [k.w('auch'), .6, 0]] }, { emo: [[0, 'confused'], [i, 'surprised']], look: [-.6, 0] }); }, { cam: [[0, 820, 560, 1.18], [2.8, 810, 560, 1.24]] });
  H.bild([13, 'Elf'], k => { H.voll(k, 'e8_heft', { seite: 'elf', u: [[0, .1], [Math.max(.8, k.w('zehn')), 1, 'lin']] }); k.sfx('tick', k.w('zehn'), .25); }, { grund: 'gelb', cam: [[0, 960, 540, 1], [3, 960, 560, 1.1]] });
  Z(14, 'GO.n_edda', k => { const e = k.we('sich'); eddaNah(k, { emo: [[0, 'deadpan'], [e + .1, 'sad']], look: [[0, .65, 0], [k.w('neben'), .3, .4], [e + .1, .7, 0]], noblink: true }, { emo: [[0, 'surprised'], [e, 'sad']], look: [-.6, .1] }); }, { weg: .5, cam: [840, 550, 1.12] });
};
