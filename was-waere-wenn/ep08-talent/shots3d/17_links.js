// Kapitel 17 "links" (Teil C): Fr 7:20 Kueche, 8:00 Klasse. DU gibt sich selbst die Hand, danach suchen zwei Eltern ein Wort.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 17), { Z, A, RE, LI, PL } = H, { clamp } = T;
  const gl = u => { u = clamp(u); return u * u * (3 - 2 * u); }, RUHT = [.18, .93, 'relax'], TISCH = [.1, .5, 'relax', 0, 'front', undefined, .72];
  const AUF = { L: TISCH, R: TISCH };
  // GEIGE sitzt draussen auf der Haustuerstufe, durchs Fenster zu sehen
  const geige = (k, o = {}) => H.sitz(k, 'geige', { welt: [-.85, 5.6, .14], blick: -90, z: .36 }, { talk: false, emo: 'neutral', schatten: 0, arms: { [RE]: [.1, .7, 'grip', 0, 'front', undefined, .55], [LI]: H.SCHOSS[LI] }, hold: { [RE]: H.halt('geige', 'e8_bohrmaschine', { s: 1.1 }) }, ...o });
  const du = (k, o = {}) => H.sitz(k, 'du14', PL.KU.DU, { arms: AUF, ...o });
  const brotteller = (k, x, y, o = {}) => { k.prop('e8_teller', { welt: [x, y, .748], kekse: 0, schatten: 0 }); if (!o.leer) k.prop('e8_brot', { welt: [x, y, .765], art: 'scheibe', s: .9, schatten: 0, ...o }); };

  // ---------- 1 bis 3: Links stellt sich rechts vor ----------
  Z(1, 'KU.t_fenster', k => { k.cam([[0, 960, 540, 1], [k.d, 975, 530, 1.07, 'lin']]); k.sfx('chirp', .3, .2); k.sfx('chirp', Math.max(.8, k.d - .7), .14);
    A(k, 'du14', H.vor(k, 1.35, -.12, -.42), 78, { schatten: 0, weich: 2, noblink: true, dx: 6 * Math.sin(k.t * 1.3), kopf: [[0, -8], [k.d, 10, 'io']] }); }, { mood: 'gemuetlich' });
  Z([1, 'gibst'], 'KU.t_du', k => { const w = Math.min(.5, k.d * .35), v = k.t < w ? 0 : Math.sin(clamp((k.t - w) / Math.max(.75, k.d * .55)) * Math.PI), z = gl((k.t - .12) / .6);
    du(k, { blick: -28, emo: [[0, 'neutral'], [w, 'smile']], look: [0, .75], pitch: .05 + .55 * v, lean: 9 * v, noblink: true, arms: { [RE]: [.16, .5, 'open', 0, 'front', undefined, .62], [LI]: [.62 - .66 * z, .1 + .26 * z, 'open', 0, 'front', undefined, .55 + .08 * z] } }); });
  H.bild([1, 'Links'], k => H.druck(k, { links: 'du', rechts: 'du', nichts: 1, bleibt: 1, t: Math.min(.4, k.d * .45), grund: 'kueche' }), { grund: 'creme' });
  Z(2, 'KU.t_du', k => { du(k, { blick: -28, emo: 'smile', tilt: [[0, 0], [.3, 4, 'io']], pitch: [[0, 0], [.25, .32, 'io'], [.7, .08, 'io']], look: [0, .35], noblink: true, arms: { [RE]: [-.3, .5, 'grip', 0, 'front', undefined, .66], [LI]: [-.34, .5, 'grip', 0, 'front', undefined, .66] } }); });
  H.bild(3, k => { H.druck(k, { links: 'du', rechts: 'du', nichts: 1, steht: 1, ton: 0, grund: 'kueche' }); k.cam([[0, 960, 540, 1.04], [k.d, 960, 540, 1.12, 'lin']]); k.sfx('tick', Math.min(1.1, k.d * .45), .2); if (k.d > 1.9) k.sfx('tick', k.d * .8, .16); }, { grund: 'creme', mood: 'pause' });

  // ---------- 4 bis 8: Fruehstueck ----------
  const TELLER = [1.85, .55]; // hier steht DUs Brot in Shot 9 und 11
  const tisch = (k, { mama = {}, papa = {}, kind = {}, brot, vorn } = {}) => { geige(k); const r = {}; r.mama = A(k, 'mama', [1.95, 1.42, 0], -95, { talk: undefined, ...mama }); r.du = du(k, { blick: -20, ...kind }); r.papa = H.sitz(k, 'papa', PL.KU.PAPA, { blick: 205, arms: { [LI]: TISCH, [RE]: [-.1, .16, 'grip', 0, 'front', undefined, .55] }, hold: { [RE]: H.halt('papa', 'e8_pausenbrot', { biss: 1 }) }, ...papa }); brotteller(k, 2.5, .5, { leer: 1 }); if (brot) brot(); return r; };
  const KANNE = { arms: { [RE]: RUHT, [LI]: [.05, .3, 'grip', 0, 'front', undefined, .7] }, hold: { [LI]: H.halt('mama', 'e8_kanne', { x: 0, y: 20 }) } };
  Z(4, 'KU.t_tisch', k => { const z = k.w('zwei'); tisch(k, { mama: { ...KANNE, emo: [[0, 'smile'], [z, 'neutral']], look: [-.4, .2] }, papa: { emo: [[0, 'kaut'], [z, 'curious']], talk: k.t < z ? .2 + .2 * Math.sin(k.t * 9) : 0, look: [-.4, 0] }, kind: { emo: [[0, 'neutral'], [z - .4, 'curious']], look: k.t < z + .6 ? [.2, -.3] : [.6, .1], arms: AUF } }); }, { mood: 'neugierig' });
  Z(5, 'KU.t_du', k => { geige(k); du(k, { blick: [[0, -30], [.5, -20, 'io']], emo: [[0, 'neutral'], [k.w('besten') - .1, 'worried']], look: [.35, -.15], arms: { L: [-.1, .36, 'relax', 0, 'front', undefined, .97], R: [.0, .27, 'relax', 0, 'front', undefined, .97] }, lean: [[0, 0], [k.d * .6, 5, 'io']] }); k.cam([[0, 960, 540, 1], [k.d, 950, 530, 1.05, 'lin']]); });
  const SUCHT = [[0, { [LI]: [.05, .3, 'grip', 0, 'front', undefined, .7], [RE]: [.3, .3, 'open', 0, 'front', undefined, .6] }], [.12, { [LI]: [.05, .3, 'grip', 0, 'front', undefined, .7], [RE]: [.42, -.25, 'open', 0, 'front', undefined, .4] }]];
  Z(6, 'KU.t_tisch', k => { tisch(k, { mama: { hold: KANNE.hold, arms: SUCHT, emo: 'think', look: [k.kf([[0, .2], [.35, .7, 'io'], [k.d, -.5, 'io']]), -.75], pitch: -.18, tilt: 4 }, papa: { emo: 'neutral', look: [-.5, -.2], talk: false }, kind: { emo: 'curious', look: [.45, -.55] } }); k.cam([[0, 900, 395, 1.45], [k.d, 900, 390, 1.5, 'lin']]); }, { weg: [.2, .4, 'lin'] });
  Z([6, 'Du', 2], 'KU.t_tisch', k => { const h = k.w('da'), g = Math.max(.3, k.w('halt') - .25), u = gl((k.t - g) / .5); // Brot aus MAMAs Hand vor DU
    tisch(k, { mama: { blick: [[0, -95], [g, -95], [g + .4, -108, 'io']], hold: {}, arms: [[0, { [LI]: RUHT, [RE]: [-.05, .12, 'open', 0, 'front', undefined, .92] }], [g, { [LI]: RUHT, [RE]: [-.05, .42, 'open', 0, 'front', undefined, .92] }], [Math.max(g + .75, h + .35), 'down']], emo: [[0, 'happy']], look: [-.4, .3] }, papa: { emo: [[0, 'neutral'], [h, 'smile']], look: [-.5, 0], talk: false }, kind: { emo: [[0, 'curious'], [h + .1, 'deadpan']], look: [.35, .5] },
      brot: () => { const a = [1.73, 1.1, 1.03], b = [...TELLER, .748], q = a.map((v, i) => v + (b[i] - v) * u); k.prop('e8_teller', { welt: q, kekse: 0, schatten: 0 }); k.prop('e8_brot', { welt: [q[0], q[1] - .01, q[2] + .02], art: 'scheibe', s: .9, schatten: 0 }); } });
    k.sfx('tock', g + .5, .15); k.cam([[0, 960, 540, 1], [k.d, 965, 540, 1.03, 'lin']]); }, { weg: .4 });
  Z(7, 'KUALT.e2k4', k => { H.sitz(k, 'papa', PL.KU.PAPA, { blick: 215, emo: [[0, 'kaut'], [.25, 'smug']], pitch: .22 * Math.pow(Math.sin(k.t * 3.6), 2), look: [-.2, 0], arms: { [LI]: TISCH, [RE]: [.02, .2, 'grip', 0, 'front', undefined, .62] }, hold: { [RE]: H.halt('papa', 'e8_pausenbrot', { biss: 1, s: 2.1, x: -4, y: -26 }) } }); k.sfx('munch', .05, .2); });
  Z(8, 'KU.t_du', k => { const a = k.w('Anwesenheit') - .1, e = k.we('Anwesenheit'), v = gl((k.t - e + .3) / .42); // Kopf sinkt auf die Platte, Stirn am Holz
A(k, 'geige', [-1.87, 5.2, .3], -70, { talk: false, schatten: 0, emo: 'smile', arms: { [LI]: RUHT, [RE]: [.72 + .08 * Math.sin(k.t * 8), -.62, 'grip', 0, 'front', undefined, .3] }, hold: { [RE]: H.halt('geige', 'e8_bohrmaschine', { s: 1.4 }) } }); // aufgestanden, sonst verdeckt ihn DUs Kopf
    if (v > .3) k.draw(c => { const q = k.p3(1.72, .58, .752); c.fillStyle = `rgba(90,50,20,${.2 * v})`; c.beginPath(); c.ellipse(q.x, q.y, .17 * q.ppm, .035 * q.ppm, 0, 0, 7); c.fill(); });
    du(k, { blick: [[0, -22], [e - .3, -22], [e + .12, -8, 'io']], emo: [[0, 'deadpan'], [e + .1, 'tired']], look: [.1, .2], noblink: true, arms: { L: [.2, .56, 'relax', 0, 'front', undefined, .8], R: [.2, .56, 'relax', 0, 'front', undefined, .8] }, lean: 48 * v, pitch: .1 * v, kopf: 0 }); brotteller(k, ...TELLER); k.sfx('knock', e + .1, .22); });

  // ---------- 9: Klasse, der leere Platz ----------
  const KANTE2 = { L: [.38, .3, 'grip', 0, 'front', undefined, .8], R: [.38, .3, 'grip', 0, 'front', undefined, .8] };
  const klasse = (k, o = {}) => { const e = H.sitz(k, 'eddaf', PL.KL.WAND, { emo: 'sad', talk: false, look: [-.4, .1], arms: KANTE2, pitch: .1, ...o }); return e; };
  Z(9, 'KL.c_tot', k => { /* EDDA erst in Shot 14 */ k.cam([[0, 800, 560, 1.2], [k.d, 800, 565, 1.24, 'lin']]); H.sitz(k, 'du14', PL.KL.DU, { emo: [[0, 'neutral'], [k.d * .55, 'sad']], look: [k.kf([[0, 0], [k.d * .5, 0], [k.d * .7, .7, 'io']]), .35], arms: AUF }); }, { mood: 'traurig', off: .2 });
  Z([9, 'Platz'], 'KLALT.e2k2', k => { H.sitz(k, 'du14', PL.KL.DU, { blick: -72, emo: 'sad', look: [.75, .75], kopf: 16, pitch: .2, noblink: true, arms: { [RE]: TISCH, [LI]: [.1 + .06 * gl((k.t - .1) / .5), .5 - .22 * gl((k.t - .1) / .5), 'point', 0, 'front', undefined, .85] } }); k.cam([[0, 960, 540, 1], [k.d, 1000, 560, 1.07, 'lin']]); });
  Z([9, 'Edda'], 'KL.c_tot', k => { const r = k.w('Wand'); klasse(k, { emo: [[0, 'worried'], [r, 'sad']], look: [k.kf([[0, -.7], [r, -.7], [r + .4, -.1, 'io']]), k.kf([[r, .1], [r + .4, .6, 'io']])] }); H.sitz(k, 'du14', PL.KL.DU, { emo: 'sad', look: [.2, .5], arms: AUF, noblink: true }); k.cam([[0, 1047, 530, 1.1], [k.d * .7, 1118, 505, 1.2, 'io'], [k.d, 1119, 505, 1.2, 'lin']]); }, { weg: [.6, .78, 'lin'] });
};
