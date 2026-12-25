// Kapitel 21 "kreis", Zeile 15 bis 28 (Teil D). Wird von 21_kreis.js geladen.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 21), D = require('./_teil_d')(H), { Z, A } = H, PL = H.PL.GO, LE = { leucht: 'koschel' }, B = D.b21(T), K21 = require('./_21h')(H, D, T);
  // Haltungen an der Stange. RE = rechte Hand (Rig L)
  const FRAGT = { [H.LI]: H.STANGE.R, [H.RE]: [.3, .5, 'palm', 0, 'front', undefined, .55] };

  // 15 DU ganz leise
  Z([15, 'Und'], 'GO.n_du', k => { k.mood('pause');
    K21.stange(k, { edda: false, du: { ...LE, blick: -172, kopf: 46, welt: [.57, .05, 0], armlang: .88, emo: [[0, 'confused'], [k.w('nie') - .05, 'sad']], look: [[0, -.2, .7], [k.w('nie'), -.5, .1]], pitch: [[0, .3], [k.w('nie'), .06]], tilt: 4 } });
  }, { weg: .5, cam: [[0, 1010, 560, 1.04], [2.4, 1025, 545, 1.09]] });

  // 16 EDDA sieht DU an, ohne Vorwurf
  Z([16, 'Hat'], 'GO.n_edda', k => { B.sonne(k);
    K21.stange(k, { du: false, edda: { blick: -48, emo: [[0, 'neutral'], [k.w('Da') - .05, 'smile']], look: [[0, .7, .05], [k.w('Da'), .75, 0]], tilt: [[0, 0], [k.w('Da'), -5]] } });
  }, { cam: [860, 560, 1.12] });

  // 16.Bus aus der Heckscheibe
  Z([16, 'Bus'], 'BU.d_heck', k => { k.sfx('engine', 0, .2);
    H.sitz(k, 'mann', { ...H.PL.BU.MANN, welt: [1.15, 1.72, 0] }, { talk: false, emo: 'sleep', noblink: true, lean: 62 });
    H.sitz(k, 'eddaf', { ...H.PL.BU.EDDA, welt: [2.72, 1.68, 0] }, { talk: false, look: [[0, .5, 0], [.8, .1, .5]], emo: [[0, 'neutral'], [.8, 'sad']] });
    H.voll(k, 'e8_heck', {});
  }, { weg: [0, .6, 'lin'], tint: '#dcd6ec' });

  // 17 DU
  Z([17, 'Und'], 'GO.n_du', k => {
    K21.stange(k, { edda: false, du: { ...LE, welt: [.6, .05, 0], blick: -172, kopf: 34, emo: 'curious', look: [-.6, -.1], tilt: -6 } });
  }, { weg: .8, cam: [[0, 960, 500, 1.16], [1, 950, 495, 1.2]] });

  // 18 EDDA minimal verlegen
  Z([18, 'Davor'], 'GO.n_edda', k => { const g = k.we('gemessen'); B.sonne(k);
    K21.stange(k, { du: false, edda: { blick: -100, emo: [[0, 'neutral'], [g + .05, 'smile']], sp: { blush: .55 }, look: [[0, -.6, .3], [g + .1, -.7, .35], [g + .45, .8, .1]], pitch: .12, noblink: true } });
  }, { weg: .4, cam: [[0, 760, 520, 1.16], [2, 775, 515, 1.2]] });

  // 19 Gondel gegen die Sonne
  Z([19, 'Deins'], 'GO.n_tot', k => { k.mood('spannung'); k.sfx('wind', 0, .3); B.sonne(k);
    K21.stange(k, { edda: { talk: false, look: [[0, 0, .5], [k.w('Sonne'), .6, -.2]], emo: [[0, 'worried'], [k.w('Sonne'), 'neutral']] }, du: { ...LE, look: [[0, -.6, 0], [k.w('Sonne'), -.2, -.4]], emo: [[0, 'neutral'], [k.w('weg'), 'worried']] } });
  });

  // 19.Ausgerechnet Sonne sitzt auf dem Dachfirst
  Z([19, 'Ausgerechnet'], 'GO.n_paar', k => { B.sonne(k);
    K21.stange(k, { edda: { talk: false, welt: [-.5, .05, 0], crouch: .85, armlang: 1.2, hoch: [.72, .6], look: [.5, .6] }, du: { ...LE, welt: [.84, -.1, 0], blick: -158, arms: 'down', emo: [[0, 'worried'], [.8, 'deadpan']], look: [-.95, -.25], noblink: true } });
  }, { weg: [.75, 1, 'lin'], cam: [[0, 930, 470, 1.1], [1.7, 920, 440, 1.2]] });

  // 19.Noch Haende an der Stange
  Z([19, 'Noch'], 'GO.n_stange', k => { k.sfx('tock', .1, .3); k.sfx('tock', Math.min(.75, k.d - .3), .3); B.sonne(k); const q = k.p3(0, 0, 1.16), r = .036 * q.ppm; k.draw((c, t) => { B.hand(c, { x: q.x, y: q.y + 165, s: .62, r, t, nr: 1 }); B.hand(c, { lang: 1700, x: q.x, y: q.y - 150, s: .62, r, t, rot: -8 }); }); H.lampe(k, 'rot'); K21.rotlicht(k, [0, -.1, 1.8], .75, .55); });

  // 20 DU fragt
  Z([20, 'Und'], 'GO.n_paar', k => {
    K21.stange(k, { edda: { talk: false, look: [[0, 0, .6], [k.w('dein'), .7, 0]], emo: [[0, 'worried'], [k.w('Tag'), 'surprised']] }, du: { ...LE, welt: [.52, .05, 0], arms: FRAGT, emo: [[0, 'curious'], [k.w('dein'), 'touched']], lean: -4, look: [-.6, .1] } });
  }, { weg: [0, .55, 'lin'], cam: [980, 510, 1.14] });

  // 21 Kantine
  Z([21, 'Neun'], 'KL.k_edda', k => { k.sfx('munch', .1, .12);
    const P = [['mit1', .1, 2.34], ['mit2', .7, 2.34], ['mit3', 1.8, 2.34], ['mit4', 2.32, 2.34], ['mit5', -.15, 1.42], ['mit6', 2.15, 1.42], ['mit7', 2.6, 1.42], ['mit8', 3.05, 1.42]];
    P.slice(0, 2).forEach(([n, x, y], i) => H.sitz(k, n, { welt: [x, y, 0], blick: -90, z: .45 }, { talk: false, emo: 'calm', phase: i, look: [.4, .1] }));
    H.sitz(k, 'mit4', { welt: [2.32, 2.34, 0], blick: -100, z: .45 }, { talk: false, emo: 'smile', look: [-.5, 0] });
    H.sitz(k, 'mit3', { welt: [1.8, 2.34, 0], blick: -90, z: .45 }, { talk: false, emo: 'sleep', tilt: -16, lean: -10, noblink: true });
    H.sitz(k, 'eddaf', H.PL.KL.KEDDA, { talk: false, emo: 'deadpan', look: [[0, -.5, 0], [.9, .5, 0]] });
    P.slice(4).forEach(([n, x, y], i) => H.sitz(k, n, { welt: [x, y, 0], blick: 90, z: .45 }, { talk: false, emo: 'calm', phase: i }));
  });

  // 21.Keiner EDDA weit weg, froh
  Z([21, 'Keiner'], 'GO.n_edda', k => {
    B.sonne(k); K21.stange(k, { du: false, edda: { welt: [-.54, .05, 0], blick: -34, emo: [[0, 'smile'], [k.w('übersehen'), 'touched']], look: [.4, -.5], pitch: -.12 } });
  }, { weg: [.1, .9, 'lin'], cam: [930, 545, 1.02] });

  // 22 Fleck
  Z([22, 'Einer'], 'GO.n_edda', k => {
    B.sonne(k); K21.stange(k, { du: false, edda: { blick: -75, hoch: [.6, .4], emo: [[0, 'neutral'], [k.we('gesabbert'), 'smile']], look: [[0, .5, .9], [k.we('gesabbert') + .1, .5, 1]], pitch: .4, tilt: 7, noblink: true } });
  }, { weg: .6, cam: [[0, 800, 640, 1.15], [2, 805, 660, 1.2]] });

  // 23 Boe
  Z([23, 'Eine'], 'GO.n_tot', k => { k.sfx('wind', 0, .5); k.sfx('creak', .35, .4); B.sonne(k); B.neige(k, .25, 6);
    const q = k.kf([[.25, 0], [1.1, 1, 'io']]), dr = a => { const w = a * Math.PI / 180; return [Math.cos(w) * .48, Math.sin(w) * .48, 0]; };
    K21.stange(k, { edda: { talk: false, welt: dr(180 - 50 * q), blick: -30 - 40 * q, emo: 'scared' }, du: { ...LE, welt: dr(-50 * q), blick: -150 - 18 * q, emo: 'shocked', arms: H.STANGE } });
    k.sfx('flap', .4, .35); k.draw((c, t) => { for (let i = 0; i < 9; i++) { const u = (t - .1 - i * .07) / .75; if (u < 0 || u > 1) continue; const x = -80 + u * 2100, y = 180 + (i * 211) % 760 + Math.sin(u * 7 + i) * 60; c.save(); c.translate(x, y); c.rotate(u * 9 + i); c.scale(.55, .55); T.P.draw(c, 'e8_laub', { art: 'blatt', gr: 1.1 + i % 3 * .4, w: 0, f: ['#d9822b', '#c4532f', '#e0b04a'][i % 3] }, t); c.restore(); } for (let i = 0; i < 6; i++) { const u = (t - .15 - i * .09) / .5; if (u < 0 || u > 1) continue; const y = 150 + i * 150, x = -300 + u * 2300; T.line(c, [[x, y], [x + 150, y - 16], [x + 330, y + 6]], 7, `rgba(255,255,255,${.55 * Math.sin(u * Math.PI)})`); } });
  }, { weg: [[0, .1], [.25, .1], [1.1, .95, 'io']] });

  // 23.Eddas Schuhe rutschen
  Z([23, 'Eddas'], 'GO.n_boden', k => { k.sfx('skid', k.w('rutschen'), .3); const r = k.w('rutschen');
    const u = k.kf([[0, 0], [r, .06], [r + .35, .5, 'io'], [r + .5, .52], [Math.min(r + 1, k.d - .3), 1, 'io']]), z = Math.sin(k.t * 40) * .004, f = (x, y) => { const q = k.p3(x + z, y, 0); return [q.x, q.y, q.ppm]; };
    const a = f(-.42 - .56 * u, .02 - .03 * u), b = f(-.27 - .56 * u, -.14 - .03 * u), h = k.p3(-.2, .02, .62);
    k.draw(c => B.schuhe(c, [a, b], [h.x, -60]));
    k.draw((c, t) => { const v = (t - .05) / (k.d * .92), L = [k.p3(.35, -.6, 0), k.p3(-.8, -.42, .02), k.p3(-1.12, .36, .08)]; L.push({ x: L[2].x - 80, y: L[2].y - 30 }); if (v > 0 && v < 1) { const w = (v < .6 ? v / .6 * 2 : 2 + (v - .6) / .4), i = Math.min(2, Math.floor(w)), e = w - i, x = L[i].x + (L[i + 1].x - L[i].x) * e, y = L[i].y + (L[i + 1].y - L[i].y) * e - (i < 2 ? Math.abs(Math.sin(w * Math.PI)) * 40 : Math.sin(e * Math.PI) * 60); c.save(); c.translate(x, y); c.rotate(-v * 8); const g = i < 2 ? 1.1 - .12 * w : .86 - .7 * e; c.globalAlpha *= i < 2 || e < .7 ? 1 : (1 - e) / .3; c.scale(g, g); T.P.draw(c, 'e8_laub', { art: 'blatt', gr: 1.8, w: 0, f: '#e8a23a' }, t); c.restore(); } });
    H.lampe(k, 'rot'); K21.rotlicht(k, [0, -.1, .3], 1.1, .36);
  }, { cam: [860, 520, 1.1] });

  // 24 EDDA, Lippen blau
  Z([24, 'Ich'], 'GO.n_edda', k => { k.mood('pause');
    B.sonne(k); K21.stange(k, { du: false, edda: { blick: -50, sp: { lips: '#6d86d0' }, emo: [[0, 'worried'], [k.w('Zählt'), 'deadpan']], look: [[0, .5, .8], [k.w('Zählt'), .8, -.1]], pitch: [[0, .25], [k.w('Zählt'), 0]] } });
  }, { weg: [0, .6, 'lin'], cam: [880, 550, 1.06] });

  // 25 DU
  Z([25, 'Nein'], 'GO.n_du', k => {
    K21.stange(k, { edda: false, du: { ...LE, blick: -172, kopf: 60, welt: [.57, .05, 0], armlang: .88, emo: 'determined', look: [-.7, 0], noblink: true } });
  }, { weg: .2, cam: [[0, 985, 500, 1.18], [.8, 985, 498, 1.2]] });

  // 26 EDDA enttaeuscht
  Z([26, 'Schade'], 'GO.n_edda', k => {
    B.sonne(k); K21.stange(k, { du: false, edda: { blick: -82, sp: { lips: '#6d86d0' }, emo: [[0, 'deadpan'], [k.we('Schade'), 'sad']], look: [[0, .3, 0], [k.we('Schade'), 0, .7]], pitch: [[0, 0], [k.we('Schade') + .2, .3]], noblink: true } });
  }, { weg: .2, cam: [[0, 790, 560, 1.18], [1, 790, 566, 1.2]] });

  // 27 Zaehlwerk 10 auf 9
  H.bild([27, 'Ein'], k => { H.finger(k, { wer: 'edda', kante: 'stange', licht: 'nachmittag', n: [[0, 10], [k.w('rutscht'), 9]], zaehler: true, grundlos: 0 }); });

  // 27.Sie Kinn schiebt zurueck
  Z([27, 'Sie'], 'GO.n_edda', k => { const a = k.w('Kinn') - .15; const p = k.p3(0, 0, .885), u = k.kf([[0, 0], [a, 0], [a + .4, 1, 'io']]); k.sfx('squeak', a + .15, .2);
    B.sonne(k); K21.stange(k, { du: false, edda: { talk: false, welt: [[0, -.36, .1, .2], [a, -.36, .1, .2], [a + .4, -.29, .1, .085, 'io']], tiefe: -.35, blick: -60, arms: 'down', sp: { lips: '#6d86d0' }, emo: [[0, 'worried'], [a, 'determined'], [a + .6, 'deadpan']], look: [[0, .5, .8], [a + .7, .6, 0]], tilt: [[0, 0], [a, 0], [a + .4, -13]], pitch: [[0, .2], [a, 0], [a + .4, .35]], noblink: true } });
    k.draw((c, t) => B.hand(c, { x: p.x, y: p.y + 232, s: .47, r: .036 * p.ppm, t, rot: 14, lang: 1100, nr: 1 })); /* die andere Hand haelt weiter fest: erst mit ihr sind es neun, dann wieder zehn */
    k.draw((c, t) => B.hand(c, { x: p.x, y: p.y, s: .47, r: .036 * p.ppm, t, rot: 32, lang: 1100, auf: [u, 1, 1, 1, 1] })); }, { weg: .3, cam: [1020, 605, 1.15] });

  // 28 DU hilflos
  Z([28, 'Du'], 'GO.n_paar', k => { k.sfx('wind', 0, .25);
    const z = Math.sin(k.t * 34) * .006;
    K21.stange(k, { edda: { talk: false, welt: [-.44 + z, .05, 0], sp: { lips: '#6d86d0' }, emo: [[0, 'worried'], [k.w('hilft'), 'sad']], look: [.3, .6], pitch: .2 }, du: { ...LE, welt: [.72, .02, 0], blick: -140, arms: H.BITTE, emo: [[0, 'worried'], [k.w('überhaupt'), 'sad']], look: [[0, -.7, .1], [k.w('hilft'), 0, .8], [k.w('überhaupt'), -.7, .1]] } });
  }, { weg: [.3, .9, 'lin'], cam: [960, 510, 1.06] });

  // 28.Du#2 von aussen
  Z([28, 'Du', 2], 'GO.n_tot', k => { B.sonne(k); const s = k.w('trotzdem');
    K21.stange(k, { edda: { talk: false, emo: [[0, 'worried'], [s + .6, 'sad']], look: [[0, 0, .6], [s + .6, .6, 0]] }, du: { ...LE, welt: [[0, .78, .0, 0], [s, .78, 0, 0], [s + .5, .5, .02, 0]], blick: -160, legs: [[0, 'stand'], [s, 'walk'], [s + .5, 'stand']], emo: [[0, 'worried'], [s, 'determined'], [s + .9, 'neutral']], arms: [[0, 'down'], [s + .5, H.STANGE]], look: [-.6, 0] } });
  }, { weg: [0, .8, 'lin'] });
};
