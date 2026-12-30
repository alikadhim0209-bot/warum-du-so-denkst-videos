// 11 schritt. Der Bach bei der Weide, Nacht. Links DUs Seite: Polizist mit Mira. Rechts Miras Seite: Einbrecher mit DU, dahinter die Reihe, Frau Lindner, Vater mit Baby.
// Alle Zaehler 0, nur das Baby 1000. Umarmung bei Z10. Keine Musik bis Z9, nach „Dann schon.“ Stille.
module.exports = (S, T) => {
  const H = require('./_h')(T), { A, gl, mix, rampe } = H, B = 'e18_bach_n', f = n => ({ fahrt: B + '_' + n }), nacht = (k, v = .4) => { H.raum(k, 'r_nacht', v); H.raum(k, 'r_bach', v * .7); };
  const HOCH = { L: [.62, -.7, 'relax', 0, 'front'], R: [.16, .92, 'relax', 0, 'front'] };
  // Die Reihe auf Miras Seite, von vorn nach hinten. rechts vom Bach laengs des Pfads
  const REIHE = [['leute5', 2.15, .5], ['leute7', 2.75, .1], ['vater', 3.3, .3], ['braut', 4.1, .1], ['lindner', 4.85, -.15], ['leute11', 5.6, .3], ['schlafanzug', 6.4, .1], ['busfahrer', 7.2, .3], ['leute17', 8.0, .1]];
  const reihe = (k, o = {}) => { for (const [n, x, y] of [...REIHE].sort((a, b) => b[2] - a[2])) { if (o.ohne && o.ohne.includes(n)) continue; const i = REIHE.findIndex(r => r[0] === n), t0 = o.hoch === undefined ? 99 : o.hoch + i * .13, q = { blick: 180 + 40 * Math.sin(i * 2.1), emo: o.emo || (i % 3 ? 'curious' : 'happy'), look: [-.4, 0], arms: t0 > 90 ? H.leer : [[0, H.leer], [t0, HOCH]], sp: { zahl: 0, zahlan: 'L', zahlgross: 1.25 } }; if (n === 'vater') H.traegt(k, { wer: n, kind: 'baby', welt: [x, y], blick: -100, seite: 1, emo: 'curious', kindemo: o.babyemo || 'curious', sp: { zahl: 0 }, kindsp: { zahl: 1000, zahlgross: 1.1 }, ...(o.baby || {}) }); else A(k, n, [x, y], { ...H.fest(), ...q, ...(k.t > t0 ? { greif: { L: { welt: [x - .22, y, 2.05], streck: 1.75, k: rampe(k, t0, t0 + .28) } } } : {}) }); } };
  const pol = (k, o = {}) => H.traegt(k, { wer: 'polizist', kind: 'mira', welt: [-.86, 0], blick: -30, seite: -1, emo: 'curious', kindemo: 'happy', kindlook: [.5, 0], sp: { zahl: 0 }, ...o }), ein = (k, o = {}) => H.traegt(k, { wer: 'einbrecher', kind: 'du', welt: [.86, 0], blick: -150, seite: 1, emo: 'curious', kindemo: 'happy', kindlook: [-.5, 0], sp: { zahl: 0 }, ...o });
  const enten = (k, o = {}) => { for (let i = 0; i < 4; i++) k.prop('ente18', { welt: [-.32 + i * .21, .75 + (i % 2) * .5, -.3], schwimmt: 1, nr: i, links: i > 1, guck: o.guck || 0, s: .62, erpel: i === 2, hoch: .01 * Math.sin(k.wt * 1.7 + i) }); };

  // 1a weit: beide Ufer, vier Gesichter, das Wasser dazwischen
  S(1, B, f('weit'), k => { k.mood('keine'); nacht(k); k.weg([0, .6, 'sanft']); enten(k); reihe(k); pol(k); ein(k); });
  // 1b tief ueber dem Wasser: die Luecke
  S([1, 'Und'], B, f('tief'), k => { k._nah = 6; nacht(k); k.weg([0, .8, 'lin']); pol(k, { emo: 'worried', look: [.5, .4], kindemo: 'worried', kindlook: [.4, .6] }); ein(k, { emo: 'worried', look: [-.5, .4], kindemo: 'worried', kindlook: [-.4, .6] }); });
  // 2 Polizist ruft nach hinten
  S(2, B, f('mira'), k => { nacht(k); k.weg([.1, .9, 'sanft']); reihe(k); ein(k, { emo: 'worried', kindemo: 'worried', kindlook: [-.6, 0] }); });
  S([2, 'Einen', 2], B, f('halb'), k => { nacht(k); k.weg([0, .4, 'sanft']); reihe(k); ein(k, { emo: 'worried', kindemo: 'worried' }); pol(k, { emo: 'worried', look: [.8, 0], lean: 6 }); });
  // 3 die ganze Reihe hebt den Arm, rote Nullen bis hinten
  S(3, B, f('reihe'), k => { nacht(k); k.weg([0, 1, 'lin']); const h = k.w('hält'); for (let i = 0; i < 9; i++) k.sfx('stoff', h + i * .13, .25); reihe(k, { hoch: h, emo: 'worried' }); });
  // 4, 5 das Baby hebt stolz den Arm
  S(4, B, f('baby'), k => { nacht(k); k.weg([0, .7, 'sanft']); const h = k.w('tausend') - .25; reihe(k, { ohne: ['braut', 'lindner', 'leute7'], babyemo: [[0, 'curious'], [h, 'joy']], baby: { kindlook: [0, 0], kindarme: k.t > h ? { R: [.42, -1.0, 'open', .04, 'front'] } : {}, kindsp: { zahl: 1000, zahlan: 'R', zahlgross: 1.7 } } }); k.sfx('baby_lacht', h + .1, .6); });
  S(5, B, f('baby'), k => { nacht(k); k.weg([.7, 1, 'sanft']); reihe(k, { ohne: ['braut', 'lindner', 'leute7'], babyemo: 'joy', baby: { emo: [[0, 'curious'], [.5, 'deadpan']], look: [.7, 0], kindarme: { R: [.42, -1.0, 'open', .06, 'front'] }, kindsp: { zahl: 1000, zahlan: 'R', zahlgross: 1.7 } } }); });
  // 6a Blickwechsel
  S(6, B, f('halb'), k => { nacht(k, .3); k.weg([0, .3, 'sanft']); const p = k.w('Polizisten'); ein(k, { emo: 'curious', look: [-.9, 0], kopf: 8, kindemo: 'curious' }); pol(k, { emo: [[0, 'worried'], [p, 'curious'], [p + .5, 'determined']], look: [.9, 0], kindemo: 'curious' }); });
  // 6b beide beugen sich vor, die Kinder haengen ueber dem Wasser
  S([6, 'Er'], B, f('halb'), k => { nacht(k, .3); k.weg([.3, .9, 'sanft']); k.sfx('riser', 0, .5); const a = k.w('beugt'), b = k.w('auch') + .2; H.umarmung(k, { vor: .55 * rampe(k, a, b), griff: 0, u: 0, ein: 'worried', pol: 'worried', mira: 'surprised', du: 'surprised' }); });
  // 6c von unten: noch weiter, Zehenspitzen
  S([6, 'Noch'], B, f('tief'), k => { k._nah = 6; nacht(k, .3); k.weg([0, .7, 'sanft']); k.sfx('knack', .15, .5); H.umarmung(k, { vor: .55 + .25 * rampe(k, .05, .8), griff: 0, u: 0, mira: 'scared', du: 'scared' }); });
  // 6d der Griff an den Kragen, nah
  S([6, 'Dann'], B, f('kragen'), k => { const g = k.w('packt'); k.weg([0, .8, 'sanft']); k.shake(g + .16, .3, 9); k.sfx('stoff', g + .14, .9); H.umarmung(k, { vor: .8 + .2 * rampe(k, 0, g + .1), griff: rampe(k, g - .1, g + .16), u: 0, ein: k.t < g + .14 ? 'scared' : 'shocked', pol: 'determined', ohneKinder: 1 }); });
  // 7 trocken
  S(7, B, f('halb'), k => { nacht(k, .3); k.weg([.55, .8, 'sanft']); H.umarmung(k, { u: 0, ein: [[0, 'surprised'], [1.0, 'worried']], pol: 'happy', mira: 'surprised', du: 'surprised' }); });
  // 8 weit, dann die Kinder
  // 8a ganz nah: die beiden Zaehler der Maenner, beide 0, beide halten fest
  S(8, B, f('nah'), k => { nacht(k, .3); k.weg([.5, .7, 'lin']); H.zweiZaehler(k, 0, 0, { h1: '#3f6fd0', h2: '#2f2c55' }); });
  S([8, 'In'], B, f('unten'), k => { nacht(k, .3); k.weg([0, 1, 'sanft']); H.umarmung(k, { u: 0, mira: [[0, 'surprised'], [1.2, 'happy']], du: [[0, 'surprised'], [1.5, 'happy']] }); });
  S([8, 'seid'], B, f('tief'), k => { k._nah = 6; nacht(k, .3); k.weg([.2, .8, 'sanft']); H.umarmung(k, { u: 0, mira: 'happy', du: 'happy' }); });
  // 9 Uhr, dann Arme: zu hoch, zu tief
  S(9, B, f('reihe'), k => { nacht(k, .3); k.weg([0, .5, 'sanft']); reihe(k, { emo: 'curious', ohne: ['leute5', 'leute7'] }); k.prop('uhr18', { welt: [1.75, -.35], h: 21, m: 58, s: .74 }); });
  S([9, 'Ihr'], B, f('wange'), k => { nacht(k, .25); k.weg([0, .4, 'sanft']); const t = k.t, w = Math.sin(t * 3.1), v = Math.sin(t * 2.6 + 1), z = -.6; k.sfx('stoff', .5, .3); k.sfx('stoff', 1.5, .3); H.umarmung(k, { u: .12, mira: 'curious', du: 'curious', sm: { greif: { R: { welt: [.1, -.25, z + .72 + .16 * w] } } }, sd: { greif: { L: { welt: [-.1, -.25, z + .62 - .18 * v] } } } }); });
  // 10 Dann schon. Eine einzige ruhige Einstellung, nichts sonst
  S(10, B, { ...f('wange'), off: -.3 }, k => { H.raum(k, 'r_nacht', .15); k.mood('m_abschied'); k.weg([.3, .8, 'sanft']); k.sfx('stoff', .35, .4); H.umarmung(k, { u: rampe(k, .1, 1.0), mira: [[0, 'happy'], [.7, 'touched'], [1.6, 'calm']], du: [[0, 'happy'], [.7, 'touched']], pol: 'calm', ein: 'touched' }); });
  // 11 bis 13 nah, Wange an Wange
  S(11, B, f('halb'), k => { nacht(k, .25); k.weg([.6, 1, 'sanft']); H.umarmung(k, { du: 'touched', mira: 'happy', pol: 'calm', ein: 'touched' }); });
  S(12, B, f('mschulter'), k => { nacht(k, .25); k.weg([0, 1, 'sanft']); H.umarmungVonMira(k, { du: [[0, 'touched'], [1.4, 'surprised'], [2.3, 'happy']] }); });
  S(13, B, f('wange'), k => { nacht(k, .25); k.weg([.8, 1, 'sanft']); H.umarmung(k, { du: 'happy', mira: 'happy', pol: 'calm', ein: 'touched' }); });
  // 14 die Enten sehen nach oben, warten auf Broetchen
  S(14, B, f('enten'), k => { nacht(k, .35); k.weg([0, .8, 'sanft']); enten(k, { guck: rampe(k, .3, 1.0) }); k.sfx('ente', 1.1, .5); });
};
