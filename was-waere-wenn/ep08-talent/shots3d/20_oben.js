// Kapitel 20 "oben": Stillstand in 42 Metern. Rote Lampe ab Zeile 2, DUs rechte Hand bleibt pink (KOSCHEL).
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 20), { Z, A, RE, LI, PL } = H, GO = PL.GO, C = require('./_teil_c')(H, T), K22 = require('./_22h')(H, T);
  const RUHT = [.18, .93, 'relax'], leer = [.34, .5, 'open', 0, 'front', undefined, .5];
  const UMARMT = { L: [-.2, .2, 'grip', 0, 'front', undefined, 1], R: [-.2, .4, 'grip', 0, 'front', undefined, 1] }, HOCH = { L: [-.2, -.02, 'grip', 0, 'front', undefined, 1], R: [-.2, .2, 'grip', 0, 'front', undefined, 1] }, KURZ = { L: [-.2, .2, 'grip', 0, 'front', undefined, .56], R: [-.2, .42, 'grip', 0, 'front', undefined, .56] }, SG = { L: [-.2, .18, 'grip', 0, 'front', undefined, 1], R: [-.2, .36, 'grip', 0, 'front', undefined, 1] };
  const EINER = { [LI]: [-1.0, .22, 'grip', 0, 'front', undefined, .8], [RE]: [.3, .5, 'relax', 0, 'mid', undefined, .5] };
  const VE = [-.44, -.12, 0], VD = [.44, -.12, 0], KE = -26, KD = 30; // Koerper fast im Profil zur Stange (Reichweite), Kopf dafuer zur Kamera; // einen Schritt vor der Stange: sie schneidet keine Gesichter, die Haende liegen vor ihr
  const LS = .22; // Lampe unterm Dach: schwaecherer Schein, damit Renate und Doris lesbar bleiben
  const schrauben = k => [['renate', -.28], ['doris', .37]].forEach(([wer, x]) => { const q = k.p3(x, 0, 2.2), z = q.ppm / 400 * 1.5; k.draw((c, t) => { c.save(); c.translate(q.x, q.y); c.scale(z, z * .86); T.P.draw(c, 'e8_schraube', { wer }, t); c.restore(); }); });
  const zitt = k => Math.sin(k.wt * 38) * 1.1;
  let HE = null, HD = null; // wer in diesem Bild die Stange haelt; ZG legt danach die Finger herum (C.umStange)
  const edda = (k, { kopf = 0, welt = VE, ...o } = {}) => HE = K22.kopfFrei(k, () => A(k, 'eddaf', welt, -20, { emo: 'scared', arms: UMARMT, crouch: .1, lean: 7, tilt: -5, dx: zitt(k), noblink: true, ...o, kopf: kopf + KE }));
  const eddaSitzt = (k, o = {}) => K22.kopfFrei(k, () => H.sitz(k, 'eddaf', { ...GO.EDDA, z: .4 }, { emo: 'worried', sp: K22.sitz('eddaf'), ...o }));
  const du = (k, { welt = VD, greift, ...o } = {}) => { const r = K22.kopfFrei(k, () => A(k, 'du14', welt, -130, { leucht: 'koschel', ...o })); if (greift) HD = [r, greift]; return r; };
  const duSitzt = (k, o = {}) => K22.kopfFrei(k, () => H.sitz(k, 'du14', GO.DU, { leucht: 'koschel', sp: K22.sitz('du14'), ...o }));

  // Gondelbild mit Lampe: Schein liegt hinter den Figuren, darueber nur die Lampe selbst (rot: ein Hauch auf den Figuren). gruen nur bis Zeile 2 'Unter'
  const ZG = (at, f, fn, o = {}) => { const { lampe = 'rot', ...q } = o, tot = f.endsWith('_tot'); Z(at, f, k => { HE = HD = null; H.lampe(k, lampe, tot ? { staerke: .4 } : {}); fn(k); if (HE) C.umStange(k, HE, null); if (HD) C.umStange(k, null, HD[0], { nur: HD[1], pink: HD[1] === 'links' ? 0 : 1 }); H.lampe(k, lampe, lampe === 'rot' && !tot ? { staerke: .1 } : { nurLampe: 1 }); }, q); };

  // Fingerbilder nach der roten Lampe: ein Hauch Rot am oberen Rand
  const hauch = k => k.draw(c => { const g = c.createLinearGradient(0, -20, 0, 330); g.addColorStop(0, 'rgba(255,74,58,.34)'); g.addColorStop(1, 'rgba(255,74,58,0)'); c.fillStyle = g; c.fillRect(-300, -200, 2520, 560); }, true);
  T.EMO.zu8 = T.EMO.zu8 || { ...T.EMO.strain, sweat: 0, tropfen: 0 };

  // 1 Ganz oben, Ruck
  ZG(1, 'GO.n_tot', k => {
    k.cam([880, 560, 1.15]); const r = k.w('Ruck'); k.shake(r, .55, 16); k.sfx('metal', r, .4); k.sfx('creak', r + .15, .4); k.sfx('wind', 0, .25);
    const n = k.kf([[r, 0], [r + .12, 1, 'out'], [r + .6, .35], [r + 1.1, .15]]);
    eddaSitzt(k, { emo: [[0, 'neutral'], [r + .06, 'scared']], look: [[0, [0, 0]]].length && [.1, .1], lean: 9 * n, arms: [[0, H.SCHOSS], [r + .1, H.KANTE]] });
    duSitzt(k, { emo: [[0, 'smile'], [r + .1, 'surprised']], lean: 8 * n, look: [-.2, -.2] });
  }, { mood: 'spannung', lampe: 'gruen' });
  // 2 Koschels graue Hand am weissen Hebel
  Z([1, 'Herr'], 'RU.t_pulth', k => {
    k.cam([[0, 900, 520, 1.03], [k.d, 850, 500, 1.12, 'lin']]); const g = k.w('genommen'), z = Math.min(.35, g - .5); k.sfx('click', z + .3, .4); C.hebelhand(k, [[0, 'weiss']], { grau: 1, griff: 1, zug: [[z, 0], [z + .35, 1]] });
  });
  // 3 Edda springt auf
  ZG(2, 'GO.n_tot', k => {
    const s = .08, e = Math.max(.75, k.w('auf')); k.sfx('creak', .1, .4);
    const u = k.kf([[s, 0], [s + .34, 1, 'io']]), w = [-.48 - .14 * u, .74 - .86 * u, 0];
    if (u > .3) duSitzt(k, { welt: [.62, .74, 0], emo: 'surprised', look: [-.7, -.1], kopf: -30 });
    A(k, 'eddaf', w, -40, { ...(u < .45 ? { legs: 'sit', seat: H.sitzhoehe('eddaf', .45), dick: .4 } : { legs: 'stand', crouch: .35 * (1 - u) + .1 }), emo: 'scared', arms: [[0, H.SCHOSS], [s + .1, UMARMT]] });
    if (u <= .3) duSitzt(k, { welt: [.62, .74, 0], emo: 'surprised', look: [-.7, -.1], kopf: -30 });

  }, { weg: [.3, .45, 'lin'], cam: [900, 600, 1.15], lampe: 'gruen' });
  // 4 klammert
  ZG([2, 'klammert'], 'GO.n_edda', k => { const s = k.w('Stange'); k.sfx('squeak', .15, .3); duSitzt(k, { emo: 'worried', look: [-.6, 0] }); edda(k, { arms: HOCH, emo: [[0, 'scared'], [s, 'strain']], look: [.3, -.2], tilt: 4, noblink: true }); }, { lampe: 'gruen' });
  // 5 Lampe springt auf Rot
  Z([2, 'Unter'], 'GO.n_dach', k => { const t = k.w('rote'); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.06, 'lin']]); H.lampe(k, 'rot', { von: 'gruen', t, staerke: LS }); schrauben(k); });
  // 6 Stillstand
  ZG([2, 'Das'], 'GO.n_tot', k => { k.sfx('brake', .05, .3); k.sfx('wind', .5, .35); const n = Math.exp(-k.t * 1.6) * Math.sin(k.t * 7) * 6; duSitzt(k, { welt: [.62, .74, 0], emo: 'worried', lean: n, look: [0, -.5], noblink: true }); edda(k, { welt: [-.6, -.12, 0], lean: n * .5, emo: 'scared' }); }, { weg: [.5, .75, 'lin'], cam: [860, 560, 1.06] });
  // 7 Einer steht, alle stehen
  const ZITAT = (y, h) => ({ [RE]: [-.42, y, h, 0, 'front', undefined, .55], [LI]: H.SCHOSS[LI] });
  ZG(3, 'GO.n_bank', k => { edda(k, { emo: 'worried', look: [.5, -.2], talk: false }); duSitzt(k, { emo: 'smile', look: [-.2, 0], arms: ZITAT(.25, 'point'), noblink: true }); }, { mood: 'pause' });
  ZG([3, 'alle'], 'GO.n_du', k => { const a = k.le(3) - .12; duSitzt(k, { emo: [[0, 'smile'], [a, 'shocked']], look: k.t < a ? [-.3, 0] : [.1, .1], arms: ZITAT(.3, 'point'), noblink: true }); }, { cam: [1040, 600, 1.12] });
  // 8 Renate, 9 Doris
  Z(4, 'GO.n_dach', k => { k.cam([[0, 690, 500, 1.7], [k.d, 690, 500, 1.78, 'lin']]); H.lampe(k, 'rot', { staerke: LS }); schrauben(k); }, { off: .22 });
  Z([4, 'Die', 2], 'GO.n_dach', k => { k.sfx('ding', k.w('Doris'), .2); k.cam([[0, 1180, 500, 1.7], [k.d, 1190, 500, 1.78, 'lin']]); H.lampe(k, 'rot', { staerke: LS }); schrauben(k); });
  // 10 Ruf nach unten, Augen zu
  ZG(5, 'GO.n_rand', k => { k.sfx('wind', 0, .25); const d = k.w('Der', 2), p = .06 * Math.sin(k.t * 9);
    edda(k, { arms: KURZ, blick: -40, emo: 'scared', look: [.5, 0], talk: false });
    A(k, 'du14', [.72, -.36, 0], -62, { leucht: 'koschel', emo: 'zu8', lean: 6, arms: [[0, { [RE]: [-.05, .24, 'open', 0, 'front', undefined, .8], [LI]: [-.05, .42, 'grip', 0, 'front', undefined, .8] }], [d, { [RE]: [.62, -.05 + p, 'wave', 0, 'front', undefined, .5], [LI]: [-.05, .42, 'grip', 0, 'front', undefined, .8] }]], noblink: true }); }, { mood: 'schleich' });
  // 11 graue Hand am gelben Hebel
  Z(6, 'RU.t_pulth', k => { const z = k.w('zieht'), l = Math.max(z + .25, k.w('linken')); k.sfx('click', l, .4); C.hebelhand(k, [[0, 'gelb']], { grau: 1, griff: 1, unten: ['weiss'], zug: [[z, 0], [l, 1]] }); });
  // 12 Lampe bleibt rot
  Z([6, 'Es'], 'GO.n_dach', k => { k.sfx('tick', k.w('Lampe'), .25); k.sfx('tick', k.w('rot'), .25); k.cam([[0, 960, 560, 1.12], [k.d, 960, 560, 1.18, 'lin']]); H.lampe(k, 'rot', { staerke: LS }); schrauben(k); });
  // 13 DU steht auf
  ZG(7, 'GO.n_paar', k => { const u = k.kf([[.1, 0], [.8, 1, 'io']]); if (u < .12) duSitzt(k, { emo: 'neutral', look: [-.6, 0] }); edda(k, { look: [.4, -.1] });
    if (u >= .12) A(k, 'du14', [.5, .74 - .86 * u, 0], [[0, -90], [.8, -130]], { leucht: 'koschel', crouch: .85 * (1 - u), emo: [[0, 'neutral'], [.9, 'worried']], look: [-.5, 0] }); });
  // 14 winziges Kopfschuetteln
  ZG([7, 'Edda'], 'GO.n_edda', k => edda(k, { arms: HOCH, emo: 'strain', look: [.7, -.05], kopf: 6 + 9 * Math.sin(k.t * 9) * (k.t > .25 && k.t < 1.25 ? 1 : 0), noblink: true }));
  // 15 DU redet gut zu, die Hand hebt sich von selbst
  ZG([7, 'Du'], 'GO.n_du', k => { const h = k.kf([[.25, 0], [k.d, 1, 'io']]); du(k, { emo: 'smile', look: [-.6, .1], lean: -3, arms: { [RE]: [.1 + .4 * h, .8 - 1.02 * h, 'open', 0, 'front', undefined, .5], [LI]: RUHT }, talk: false }); }, { cam: [880, 525, 1.1] });
  // 16 Koschels Durchsage
  ZG(8, 'GO.n_du', k => { const m = k.w('Damen'), h = k.w('Herren'); k.sfx('horn', 0, .15);
    du(k, { blick: -110, emo: 'shocked', look: k.t < m ? [-.3, .1] : [.35, .1], arms: [[0, { [RE]: [.8, -.22, 'open', 0, 'front', undefined, .3], [LI]: [.3, .5, 'open', 0, 'front', undefined, .5] }], [h, { [RE]: [.62, -.1, 'open', 0, 'front', undefined, .4], [LI]: [.62, -.1, 'open', 0, 'front', undefined, .4] }]], noblink: true }); }, { mood: 'pause' });
  ZG([8, 'Es'], 'GO.n_rand', k => { const h = k.w('hoch');
    edda(k, { arms: KURZ, blick: -40, emo: 'shocked', look: [.7, 0], talk: false }); A(k, 'du14', [.62, -.2, 0], -84, { leucht: 'koschel', emo: 'shocked', look: [-.5, .1], arms: { [RE]: [.6, .3, 'open', 0, 'front', undefined, .3], [LI]: [.95, -.26 - .1 * k.kf([[h - .1, 0], [h + .2, 1, 'out']]), 'open', 0, 'front'] }, noblink: true }); }, { cam: [1010, 560, 1.12] });
  // 18 zehn, noch fester
  H.bild(9, k => { const f = k.w('fester'); k.sfx('squeak', f, .35); k.cam([[0, 960, 540, 1], [f, 960, 540, 1.03], [f + .15, 960, 540, 1.05, 'out'], [k.d, 960, 540, 1.055, 'lin']]); if (k.d > .5) k.shake(f, .3, 5); H.finger(k, { wer: 'edda', kante: 'stange', n: 10, zaehler: true, fest: 1, ton: 0 }); hauch(k); }, { grund: 'gelb' });
  // 19 DU schuettelt die Hand aus
  ZG(10, 'GO.n_paar', k => { const e = Math.min(k.d - .5, .95), s = k.t < e ? Math.sin(k.t * 24) * .1 : 0; edda(k, { look: [.4, .1] });
    du(k, { emo: [[0, 'annoyed'], [e, 'calm']], look: k.t < e ? [-.1, .7] : [-.5, 0], arms: [[0, { [RE]: [-.22 + s, .72, 'relax', 0, 'front', undefined, .3], [LI]: RUHT }], [e, { L: RUHT, R: RUHT }]] }); }, { mood: 'ruhig' });
  // 20 ein Petrolfinger
  H.bild([10, 'Du'], k => { const f = Math.min(k.w('Finger'), k.d - .4); k.sfx('tick', f, .25); k.cam([[0, 960, 540, 1], [k.d, 975, 530, 1.03, 'lin']]);
    k.draw((c, t) => { const W = { wer: 'edda', kante: 'stange', n: 10, auf: Array(10).fill(1), fest: 1 }, u = T.kf([[f - .3, 0], [f, 1, 'out']], t), dx = (1 - u) * 1300;
      c.save(); c.translate(960, 540); T.P.draw(c, 'e8_haende', W, t); if (u > 0) { c.beginPath(); T.rr(-206 + dx, -479, 240, 94, 46)(c); c.rect(-26 + dx, -486, 2600, 1300); c.clip(); c.translate(dx, 0); T.P.draw(c, 'e8_haende', { ...W, grundlos: 1, dazu: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0] }, t); } c.restore(); }, true); hauch(k); }, { grund: 'gelb' });
  // 21 leise, wie auf der Treppe
  ZG(11, 'GO.n_du', k => du(k, { greift: 'links', blick: -138, emo: [[0, 'neutral'], [k.d * .5, 'smile']], look: [-.7, .05], lean: -4, arms: EINER }), { cam: [900, 540, 1.04] });
  // 22 Zehn. Nichts passiert
  H.bild(12, k => { k.sfx('tock', k.w('Zehn'), .3); k.cam([[0, 985, 535, 1.035], [k.d, 985, 535, 1.06, 'lin']]); H.finger(k, { wer: 'edda', kante: 'stange', n: 10, dazu: 1, zaehler: true, fest: 1, ton: 0 }); hauch(k); }, { grund: 'gelb' });
  // 23 DU bricht zusammen
  ZG(13, 'GO.n_du', k => { const n = k.w('nichts'); du(k, { greift: 'links', blick: -138, emo: [[0, 'worried'], [n - .1, 'sad']], look: [-.4, .1], crouch: [[0, 0], [n, .05], [n + .5, .2, 'io']], arms: [[0, EINER], [Math.max(.4, n - .3), { [LI]: EINER[LI], [RE]: leer }]] }); }, { mood: 'pause' });
  // 24 beide an derselben Stange, Blick auf die pinke Hand
  ZG([13, 'Ich', 2], 'GO.n_paar', k => { k.sfx('wind', 0, .2); const n = k.w('nur'); edda(k, { emo: [[0, 'scared'], [n, 'worried']], look: [.7, 0] });
    du(k, { greift: 'links', welt: [.5, -.12, 0], blick: -152, kopf: 24, emo: 'sad', look: [-.3, .6], arms: { [RE]: [.05, .2, 'open', 0, 'front', undefined, .55], [LI]: [-.6, .42, 'grip', 0, 'front', undefined, 1] } }); });
  ZG([13, 'nur'], 'GO.n_du', k => du(k, { blick: -122, kopf: -8, emo: 'worried', look: [-1, .8], pitch: .5, tilt: -6, noblink: true, arms: { [RE]: [.62, .02, 'open', 0, 'front', undefined, .45], [LI]: RUHT } }));
  // 25 Guck mal runter
  ZG(14, 'GO.n_edda', k => { edda(k, { arms: HOCH, emo: 'neutral', look: [.7, 0], kopf: 6, dx: 0, noblink: true }); });
  // 26 DU dreht den Kopf weg
  ZG(15, 'GO.n_du', k => { du(k, { greift: 'beide', emo: [[0, 'sad'], [.5, 'worried']], blick: -156, kopf: [[0, 14], [.25, 14], [.85, 88, 'io']], look: [[0, 0]].length && [k.t < .3 ? -.5 : .5, -.15], arms: SG }); }, { cam: [985, 535, 1.04] });
  // 27 Einmal. Dann beide an der Stange, EDDA links, DU rechts: Kinn Richtung Rand (Anschluss an 21)
  ZG(16, 'GO.n_edda', k => edda(k, { arms: HOCH, emo: 'neutral', look: [.7, 0], kopf: 6, dx: 0, noblink: true }), { cam: [860, 560, 1.12], weg: .5 });
  ZG(16, 'GO.n_paar', k => { const u = k.kf([[.05, 0], [.5, 1, 'io']]); du(k, { greift: 'beide', welt: [.57, -.12, 0], emo: [[0, 'worried'], [.35, 'scared']], look: k.t < .4 ? [-.5, 0] : [.3, -.1], arms: SG, blick: -160, kopf: KD, noblink: true }); edda(k, { welt: [-.47, -.12, 0], emo: 'neutral', look: [.8 - 1.5 * u, .75 * u], kopf: 20 - 72 * u, pitch: .3 * u, dx: 0, noblink: true }); }, { off: .7, cam: [860, 560, 1.2], weg: [.3, .5, 'lin'] });
};
