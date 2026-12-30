// 09 lindner. Fenster, Haustuer, Nachbar, Uebergabe; dann DUs Haustuer von innen: Papa und Mira. DU bis Z9 bei (.62, -.98) auf null, ohne Handschuhe. Zum Bach geht es nach -x.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A, gl, mix, rampe } = H, B = 'e18_strasse_m', f = (n, o = {}) => ({ fahrt: B + '_' + n, ...o }), D = 'e18_strasse_d', g = (n, o = {}) => ({ fahrt: D + '_' + n, ...o }), nacht = (k, v = .35) => H.raum(k, 'r_nacht', v);
  const NACKT = { handschuhe: 0 }, LIN = (k, o = {}) => A(k, 'lindner', [1, -11.45, .46], { blick: 90, arms: 'stuetzen', emo: 'curious', schatten: 0, ...o }), DU = (k, o = {}) => A(k, 'du', [.62, -.98], { blick: -86, emo: 'worried', ...H.fest(), arms: 'down', ...o, sp: { zahl: 0, zahlgross: 1.4, ...(o.sp || {}) } });
  // 1 ihr Zaehler, dann ihr Blick
  S(1, B, f('gegenauf'), k => { k.mood('keine'); nacht(k); k.weg([0, .4, 'sanft']); LIN(k, { arms: { L: [.1, .1, 'relax', 0, 'front', undefined, .5], R: [.2, .7, 'relax', 0, 'front'] }, look: [-.2, .8], pitch: .4, sp: { zahl: 995, zahlan: 'L', zahlgross: 1.3 } }); });
  S([1, 'Neunhundertfünfundneunzig'], B, f('gegenauf', { blur: 9 }), k => { nacht(k); k.weg([.4, .5, 'lin']); H.zaehler(k, 995, { haut: '#f0c6a4', s: mix(.92, 1.02, rampe(k, 0, k.d)) }); });
  S([1, 'Dann'], B, f('ausfenster'), k => { nacht(k); k.weg([.2, .9, 'sanft']); DU(k, { look: [0, -.2], sp: { zahlgross: 2.2 } }); });
  // 2 Jetzt ist was. Danach macht sie das Fenster zu
  S(2, B, f('gegenauf'), k => { nacht(k); k.weg([.6, 1, 'sanft']); LIN(k, { emo: [[0, 'curious'], [.9, 'determined']], look: [0, .1] }); });
  // 3 sie kommt heraus
  S(3, B, f('lindnertuer'), k => { nacht(k); k.weg([0, .7, 'sanft']); k.sfx('tuer_auf', 0, .6); H.geht(k, 'lindner', { weg: [[0, -1.6, -11.9], [k.d, -1.5, -10.0]], schritt: .32, emo: 'determined', sp: { zahl: H.zahl(k, [[0, 990], [.35, 989], [.7, 988], [1.05, 987]]), zahlgross: 1.3 }, hebe: .3 }); });
  S([3, 'Sie', 2], B, f('tuer'), k => { nacht(k); k.weg([0, .5, 'sanft']); DU(k, { blick: -30, look: [-.4, 0], emo: 'curious', sp: { zahlan: 'L' } }); H.geht(k, 'lindner', { weg: [[0, -1.5, -2.4], [k.d, .05, -1.35]], schritt: .32, hebe: .3, emo: 'determined', sp: { zahl: H.zahl(k, [[0, 961], [.6, 960], [1.2, 959], [1.8, 958]]), zahlgross: 1.3 } }); });
  // sie versucht es trotzdem: DU steht da wie angeschraubt
  S([3, 'Sie', 3], B, f('tuer'), k => { nacht(k); k.weg([.5, .8, 'sanft']); const u = rampe(k, .3, 1.0), z = Math.sin(k.wt * 26) * .012 * u; k.sfx('stoehnen', .35, .5); DU(k, { blick: -40, emo: 'surprised', look: [-.6, 0], dy: -5 * u, dx: z * 300, arms: { L: [.5, .3, 'open', 0, 'front'], R: [.5, .3, 'open', 0, 'front'] }, sp: { zahl: undefined } }); A(k, 'lindner', [-.1, -1.2], { tiefe: -1, blick: 32, emo: 'strain', legs: 'stand', crouch: .5 * u, lean: 8 * u, dx: z * 400, greif: { L: { welt: [.55, -1.1, .62] }, R: { welt: [.7, -1.05, .56] } }, arms: 'reach' }); });
  // 4 Nein.
  S(4, B, f('tuer'), k => { nacht(k); k.weg([.8, 1, 'sanft']); DU(k, { blick: -60, look: [-.6, -.1], sp: { zahl: undefined } }); A(k, 'lindner', [.0, -1.3], { blick: -50, emo: 'deadpan', look: [.2, 0], arms: 'hips', ...H.fest(), sp: { zahl: 958, zahlgross: 1.3 } }); });
  // 5 nebenan
  S(5, B, f('nachbar'), k => { nacht(k); k.weg([0, .5, 'sanft']); const t = k.w('klingeln') + .1; k.sfx('klingel', t, .8); A(k, 'lindner', [-6.0, -.95], { blick: 118, emo: 'determined', arms: { L: [.1, .2, 'point', 0, 'front'], R: [.16, .92, 'relax', 0, 'front'] }, greif: { L: { welt: [-6.35, -.12, 1.15], k: rampe(k, t - .3, t) } }, sp: { zahl: 945, zahlgross: 1.3, zahlan: 'R' }, ...{ legs: 'stand' } }); });
  const NB = (k, o = {}) => A(k, 'schlafanzug', [-7, -.15, .02], { blick: -90, emo: 'tired', ...H.fest(), arms: 'down', ...o, sp: { zahl: 44, zahlgross: 1.35, ...(o.sp || {}) } }), LB = (k, o = {}) => A(k, 'lindner', [-5.35, -.75], { blick: 178, emo: 'determined', look: [-.5, -.2], ...H.fest(), arms: 'hips', sp: { zahl: 945, zahlgross: 1.2 }, ...o });
  S([5, 'Nebenan'], B, f('nachbarauf', { off: .3 }), k => { nacht(k); k.weg([0, .4, 'sanft']); k.sfx('tuer_auf', 0, .6); NB(k, { arms: 'scratch' }); LB(k); });
  S(6, B, f('nachbarauf'), k => { nacht(k); k.weg([.4, .8, 'sanft']); const j = k.l(7) - .1; NB(k, { emo: [[0, 'confused'], [j, 'worried']], look: [k.t < j ? .6 : 0, k.t < j ? .1 : .7], arms: [[0, 'down'], [j, { L: [.1, .15, 'relax', 0, 'front', undefined, .5], R: [.16, .92, 'relax', 0, 'front'] }]], sp: { zahlan: 'L' } }); LB(k); });
  S([7, 'Aber'], B, f('nachbarauf'), k => { nacht(k); k.weg([.8, 1, 'sanft']); const s = k.l(8) - .2; NB(k, { emo: [[0, 'worried'], [s, 'surprised']], look: k.t < s ? [.5, .2] : [1, 0], kopf: [[0, 0], [s - .1, 0], [s + .2, 22]], tiefe: -.6, arms: 'shrug' }); LB(k, { emo: 'deadpan' }); });
  // 8 da sieht er dich
  S(8, B, f('du'), k => { nacht(k); k.weg([.5, 1, 'sanft']); DU(k, { blick: 178, look: [0, 0], emo: 'worried', sp: { zahl: undefined } }); });
  // 9 er traegt. 44 laeuft herunter
  S(9, B, f('laengslang'), k => { nacht(k); k.mood('m_warm2'); k.weg([.36, .56, 'lin']); const e = k.w('Dann'); H.traegt(k, { wer: 'schlafanzug', kind: 'du', seite: -1, geht: { weg: [[0, 3.4, -2], [e, -1.6, -2]] }, emo: 'determined', kindemo: 'happy', kindsp: {}, sp: { zahl: Math.max(1, Math.round(mix(44, 1, k.t / e))) } }); });
  S([9, 'Dann'], B, f('laengslang'), k => { nacht(k); k.weg([.56, .58, 'lin']); k.sfx('zaehler_null', .1, .7); H.traegt(k, { wer: 'schlafanzug', kind: 'du', seite: -1, welt: [-1.9, -2], blick: -110, emo: [[0, 'determined'], [.5, 'happy']], kindemo: 'happy', sp: { zahl: 0 } }); });
  S([9, 'Und'], B, f('nachbarauf', { haus: '265>18,150>210' }), k => { nacht(k); k.weg([.2, .7, 'sanft']); k.sfx('tuer_auf', .1, .6); A(k, 'busfahrer', [-7, -.2, .02], { blick: -80, emo: 'curious', look: [.5, 0], ...H.fest(), arms: 'hips', sp: { zahl: 3, zahlgross: 1.5 } }); });
  // 10 DUs Haustuer: Papa macht auf
  const MI = (k, o = {}) => A(k, 'mira', o.ort || [1.95, -.8], { blick: 110, emo: 'happy', ...H.fest(), arms: 'down', ...o, sp: { zahl: 0, zahlgross: 1.4, backpack: '#5f7fc0', ...(o.sp || {}) } }), PA = (k, o = {}) => A(k, 'papa', [.02, -.12, .02], { blick: -80, emo: 'curious', ...H.fest(), arms: 'down', ...o, sp: { zahl: 34, zahlgross: 1.35, ...(o.sp || {}) } });
  S(10, D, g('tuer'), k => { nacht(k); k.weg([.2, .6, 'sanft']); MI(k, { ort: [.62, -.98], blick: 70, emo: 'shocked', laute: [[0, 'a'], [.6, 'pause'], [.8, 'a'], [1.4, 'pause']] }); k.sfx('ruft_mira', .1, .5); });
  S([10, 'auf'], D, g('tuerauf', { off: -.2 }), k => { nacht(k); k.weg([0, .5, 'sanft']); k.sfx('tuer_auf', 0, .7); PA(k, { emo: [[0, 'annoyed'], [1.2, 'curious']], look: [.8, .3], blick: -50 }); MI(k, { blick: 165, emo: 'happy' }); });
  S(11, D, g('tuerauf'), k => { nacht(k); k.weg([.3, .6, 'sanft']); const w = k.w('Und'); PA(k, { emo: [[0, 'surprised'], [w, 'worried']], look: k.t < w ? [.4, .4] : [1, -.1], kopf: [[0, 0], [w - .1, 0], [w + .2, 20]], lean: [[0, 0], [w - .1, 0], [w + .2, 4]]}); MI(k, { blick: 165, emo: 'curious' }); });
  S(12, D, g('innen'), k => { nacht(k); k.weg([0, .6, 'sanft']); MI(k, { ort: [.3, -1.3], blick: 92, emo: 'happy', look: [0, -.4], pitch: -.4, arms: { L: [.3, .22, 'open', 0, 'front'], R: [.3, .22, 'open', 0, 'front'] } }); });
  // 13 seine 34
  S(13, D, g('papa'), k => { nacht(k, .25); k.weg([0, .5, 'sanft']); PA(k, { blick: -72, emo: 'worried', look: [-.2, .8], pitch: .4, arms: { L: [.1, .06, 'relax', 0, 'front', undefined, .5], R: [.16, .92, 'relax', 0, 'front'] }, sp: { zahlan: 'L', zahlgross: 1.5 } }); });
  S([13, 'vierunddreißig'], D, g('tuer', { blur: 10 }), k => { nacht(k, .25); k.weg([.6, .8, 'lin']); const u = rampe(k, .1, 1.2); H.zaehler(k, 34, { haut: '#dca37a', s: mix(.95, 1.05, u) }); });
  // 14 er nimmt sie hoch
  S(14, D, g('papa'), k => { nacht(k); k.weg([.5, 1, 'sanft']); PA(k, { blick: -62, emo: [[0, 'worried'], [.45, 'determined']], look: k.t < .4 ? [-.2, .7] : [.7, .45], pitch: k.t < .4 ? .3 : 0, sp: { zahl: 34 } }); });
  S([14, 'Halt'], D, g('tuerauf'), k => { nacht(k); k.weg([0, .3, 'sanft']); H.traegt(k, { wer: 'papa', kind: 'mira', seite: 1, geht: { weg: [[.1, .15, -.75], [k.d, 1.55, -1.7]], zahl: [0, 34] }, emo: 'determined', kindemo: 'joy', kindsp: { backpack: '#5f7fc0' }, sp: { zahl: 34 } }); });
};
