// Kapitel 20 nebenan: DU haengt draussen an der Klinke, Mama ist drinnen. Von Mama hoert man nur die Stimme, ihr Gesicht kommt nie ins Bild.
// Alles an der Klinke (Haende, Schweif, Schnuere) ueber KL(): in 14 ist das zugleich der Anschluss fuer Kapitel 21.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 20), { Z } = H, { P } = T;
  const brezeln = (k, s, n, a = .3, b = .85, o = {}) => { for (let i = 0; i < n; i++) H.anSchnur(k, s, a + (b - a) * (n > 1 ? i / (n - 1) : 0), 'e10_brezel', { s: .8, ph: i, mit: 1, ...o }); };
  // Gruen vom Gelenk durch den Aussenschlitz der Wohnungstuer (TH)
  const TUER = [4.4, .6, 2.75], WEG0 = [[-4.02, -.2, .8], [-3.72, -.34, .8], [-.7, .3, .6], [2.1, .3, 2.3]];
  const LINKS = { alle: { nach: 'links', zug: 1 } };
  // DU an der Klinke; der Schweif steht wie ein Faehnchen mit im Zug
  const KL = (k, o = {}) => { const du = H.klinke(k, { emo: 'deadpan', noblink: true, wackel: .6, ...o }); H.schweif(k, du, { nach: [-3.9, -.3, .62], zug: .7, quaste: 0 }); return du; };
  const gruenInnen = (k, nach, o = {}) => H.schnur(k, [-.02, 0, .95], nach, { ueber: [[.05, 0, .95]], farbe: 'gruen', dick: 2, zug: .7, enden: ['leer', 'leer'], ...o });

  Z('1', 'SR.t_ecke', k => { const x1 = 2.6, du = H.du(k, [[0, .1, 1.2], [k.d, x1, 1.35, 'lin']], -14, { legs: 'run', emo: 'determined', arms: { L: [-.1, .1, 'fist', 0, 'front', undefined, .95], R: [.3, .5, 'fist', 0, 'mid', undefined, -.4] }, schnuere: { alle: { nach: [-3.2, 1.2, .85], zug: 1 }, faden: false } }); H.schweif(k, du);
    const s = H.schnur(k, [du, 'rechts'], [8.2, 3.2, .95], { ueber: [[4.3, 1.1, .9]], farbe: 'gruen', dick: 2, zug: .8, enden: ['knoten', 'leer'] }); brezeln(k, s, 4, .22, .7); }, { mood: 'spannung' });
  const HAUS = (k, x0, x1) => { const du = H.du(k, [[0, x0, .25], [k.d, x1, .25, 'lin']], 0, { legs: 'walk', freq: 1.5, lean: 9, emo: 'determined', arms: { L: [-.1, .1, 'fist', 0, 'front', undefined, .95], R: [.3, .6, 'fist', 0, 'mid', undefined, -.3] }, schnuere: { alle: { nach: [-4.7, .2, .8], zug: 1 }, faden: false } }); H.schweif(k, du, { weg: [[-4.3, .3], [-4.8, .3]], quaste: 0 }); const s = H.schnur(k, [du, 'rechts'], 'rechts', { ueber: [[-.7, .3, .75]], farbe: 'gruen', dick: 2, zug: .8, enden: ['knoten', 'leer'] }); brezeln(k, s, 3, .3, .8); };
  Z('1.Durch', 'TH.t_hauszu', k => { const s = H.schnur(k, [-4.05, -.14, .97], 'rechts', { ueber: [[-.7, .3, .75]], farbe: 'gruen', dick: 2, zug: .8, enden: ['leer', 'leer'] }); brezeln(k, s, 3, .3, .8); }, { weg: [.2, .3, 'lin'] });
  Z('1.Haustür+.1', 'TH.t_hausoffen', k => { HAUS(k, -3.75, -2.5); k.sfx('creak', 0, .3); }, { weg: [.3, .7, 'lin'] });
  Z('1.Treppe', 'TH.t_tot', k => { const st = u => u, w = []; const N = 4; for (let i = 0; i <= N; i++) w.push([k.d * i / N, .75 + i * .32, .5, .62 + i * .2, 'lin']); const du = H.du(k, w, 0, { legs: 'walk', freq: 2, lean: 8, emo: 'determined', arms: { L: [-.1, .1, 'fist', 0, 'front', undefined, .95], R: [.3, .6, 'fist', 0, 'mid', undefined, -.3] }, schnuere: { alle: { nach: [-4.6, -.1, .8], ueber: [[-.7, .3, .6], [-3.72, -.2, .8]], zug: .9 }, faden: { nach: TUER, ueber: [[2.4, .4, 2.75]], zug: .8 } } }); H.schweif(k, du, { weg: [[-.4, .4], [-1.8, .3], [-3, .2]] }); k.sfx('thud', .15, .3); k.sfx('thud', .6, .3); });

  Z('2', 'TH.t_ober', k => { const du = H.du(k, [[0, 2.45, .5, 1.8], [.7, 2.85, .5, 1.8]], [[0, 0], [.6, 0], [1.0, -28]], { legs: [[0, 'walk'], [.7, 'stand']], emo: [[0, 'determined'], [.7, 'neutral']], look: [[0, .6, 0], [.8, .7, .5]], arms: [[0, 'walk'], [.7, 'down']], schnuere: { alle: { zug: .8 }, faden: { nach: TUER, zug: .7, enden: ['knoten', 'leer'] } } }); });
  H.bild('2.Durch', k => { H.voll(k, 'e10_schlitz', { blick: 'aussen', s: [[0, 1], [2.4, 1.06]] }); k.sfx('swish', .1, .2); });
  Z('3', 'TH.t_oberr', k => { H.du(k, [2.85, .5, 1.8], -20, { emo: [[0, 'neutral'], ['3.heute', 'surprised'], ['3.losgelaufen', 'deadpan']], kopf: [[0, 0], [.15, 0], [.9, 16]], look: [[0, .5, -.2], ['3.heute', .5, -.2], ['3.früh', .1, -.3]], schnuere: { alle: { zug: .8 }, faden: { nach: TUER, zug: .7, enden: ['knoten', 'leer'] } } }); }, { weg: .5, mood: 'pause' });

  H.bild('4', k => { H.uhr(k, 10, 46, { rahmen: 'turm' }); k.sfx('tick', .1, .3); });
  Z('4.Drei', 'TU.a_aussen', k => { KL(k, { emo: 'surprised' }); k.shake(.05, .25, 5); k.sfx('creak', .05, .35); }, { mood: 'spannung' });
  Z('4.Im', 'KG.s_rutsche', k => { rutsche(k); k.sfx('streng', .1, .3); }, { cam: [1130, 560, 1.12] });
  Z('4.=Du', 'TU.a_aussen', k => { KL(k, { emo: 'deadpan' }); k.sfx('streng', .1, .22); }, { weg: [.3, .6, 'lin'] });
  Z('4.Schuhe', 'TU.a_aussen', k => { KL(k, { emo: 'worried', look: [-.6, .5] }); k.sfx('squeak', .25, .25); k.sfx('squeak', .9, .2); }, { weg: .8, cam: [[0, 760, 600, 1.18], [2, 740, 610, 1.2]] });
  Z('5', 'TU.a_aussen', k => { const du = KL(k, { emo: [[0, 'deadpan'], [.4, 'surprised']] }); handy(k, du); k.sfx('bell', '5.klingelt', .3); }, { weg: [.6, .8, 'lin'] });
  Z('5.Diesmal', 'TU.s_links', k => { KL(k, { emo: 'smile', look: [-.5, .5] }); }, { weg: [0, .4, 'lin'] });
  H.bild('5.Finger', k => { H.voll(k, 'e10_finger', { s: [[0, 1], [1.5, 1.05]] }); k.sfx('bell', .1, .16); });

  // Schnitt durch die Tuer: die erste Brezel rutscht durch die Buerste
  Z('6', 'TU.s_schlitz', k => { KL(k, { look: [[0, .3, .2], [.5, .2, -.9]], schnuere: { faden: { nach: [2.6, .1, .8], ueber: H.WEG.schlitz, enden: ['knoten', 'leer'] } } }); const t0 = k.at('6.verschwindet'), t1 = k.at('6.Schlitz');
    const u = k.kf([[0, 0], [t0, .12], [t1, 1, 'in']]), sw = Math.sin(k.t * 6) * 9 * (1 - u * .6), a = k.p3(-.17, -.4, .98), b = k.p3(.09, -.1, .94), kante = k.p3(-.024, -.05, .95), x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u;
    if (k.t < t1 + .1) k.draw(c => { c.save(); c.beginPath(); c.rect(0, 0, kante.x, 1080); c.clip(); c.translate(x, y); c.rotate(sw * Math.PI / 180); const m = a.ppm / 400 * .95; c.scale(m * (1 - u * .35), m); P.draw(c, 'e10_brezel', {}, k.t); c.restore(); }); k.sfx('plopp', '6.Schlitz', .35); }, { weg: .5, mood: 'pause' });
  Z('7', 'TU.a_innen', k => { const s = gruenInnen(k, 'rechts'); H.anSchnur(k, s, k.kf([[0, .12], [.7, .3, 'out']]), 'e10_brezel', { s: 1, mit: 1, rot: k.kf([[0, 24], [.4, -14], [.8, 8], [1.2, 0]]) }); }, { weg: .5 });
  Z('8', 'TU.s_links', k => { KL(k, { emo: [[0, 'curious'], ['8.Wieso', 'confused']], look: [.8, 0] }); }, { weg: .5 });
  const MA = (k, o = {}) => H.mama(k, H.vor(k, 1.35, .5, 0), 150, { talk: false, noblink: true, weich: 1.5, extra: { schlaufe: 'gruen', knopf: undefined }, ...o });
  Z('9', 'TU.a_innen', k => { const m = MA(k, { arms: { L: [.2, .9, 'relax'], R: [.62, .02, 'grip', 0, 'front', undefined, .5] } }); gruenInnen(k, [m, 'links']); H.an(k, m, 'R', 'e10_brezel', { s: .62, dx: -78, dy: -40 }); }, { weg: [.2, .4, 'lin'] });
  Z('10', 'TU.s_links', k => { KL(k, { emo: [[0, 'deadpan'], ['10.rein', 'smile']], look: [.6, 0] }); }, { weg: .5, mood: 'gemuetlich', cam: [900, 600, 1.08] });
  Z('11', 'TU.a_innen', k => { const u = k.kf([[0, 0], [k.at('11.Tür'), 0], [k.at('11.innen'), 1]]); spalt(k, u); gruenInnen(k, [.5, -1.5, .3], { vorn: 1 }); greifen(k, k.kf([[0, 0], [.9, 1]]), u); k.sfx('click', '11.aufmachen', .3); }, { weg: .5, cam: [[0, 800, 560, 1.1], [3, 780, 560, 1.18]] });
  Z('11.Drei', 'TU.a_aussen', k => { KL(k, { emo: [[0, 'deadpan'], ['11.ziehen', 'strain']] }); k.shake(k.at('11.ziehen'), .3, 8); k.sfx('streng', .05, .25); k.sfx('knock', '11.ziehen', .45); }, { weg: [.1, .4, 'lin'] });
  Z('12', 'TU.a_innen', k => { const m = MA(k, {}); gruenInnen(k, [m, 'links']); }, { weg: .5, cam: [900, 540, 1.12] });
  Z('13', 'TU.s_links', k => { KL(k, { emo: 'deadpan', look: [-.4, -.2] }); }, { weg: .5, cam: [880, 620, 1.12] });
  // Anschluss fuer 21: ruhig, waagerecht, Klinke, kein cam
  Z('14', 'TU.s_links', k => { KL(k, { emo: 'deadpan', look: [.6, 0] }); }, { weg: .5 });
  Z('14.Becker', 'KG.s_rutsche', k => { rutsche(k, { becker: { emo: 'smile', pitch: [[.3, 0], [.6, .35], [.9, 0]] } }); k.sfx('creak', .1, .22); }, { weg: .8, cam: [1160, 590, 1.2] });

  // ---------- Kleinteile ----------
  function rutsche(k, o = {}) { const r = H.rutsche(k, { oskar: { noblink: true, ...o.oskar }, jule12k: { noblink: true }, becker: { noblink: true, ...o.becker } }); H.schnur(k, 'rechts', [r.oskar, 'rechts'], { farbe: 'orange', dick: 2, zug: 1, enden: ['leer', 'schlaufe'] }); H.schnur(k, 'rechts', [r.jule, 'rechts'], { farbe: 'orange', dick: 2, zug: 1, enden: ['leer', 'schlaufe'] }); H.schnur(k, 'rechts', [r.becker, 'rechts'], { farbe: 'gelb', dick: 2, zug: 1, enden: ['leer', 'schlaufe'] }); return r; }
  function handy(k, du) { const t = k.t, an = Math.sin(t * 22) * 3; H.schicht(k, [{ x: du.hip[0], y: du.hip[1], r: .3 * du.ppm, z: du.z - .2 }], c => { c.translate(du.hip[0], du.hip[1] - .12 * du.ppm); c.rotate((-78 + an) * Math.PI / 180); c.scale(du.ppm * .00045, du.ppm * .00045); P.draw(c, 'e10_handy', { bild: 'ohr', klingelt: 1, grund: 0, hand: 0 }, t); }); }
  // Mamas rechter Arm kommt von links unten ins Bild und legt sich auf die Klinke
  function greifen(k, u, druck) { const K = k.p3(.1, -.38, 1.05), pm = K.ppm, w = .1 * pm, hx = K.x - (1 - u) * .5 * pm, hy = K.y + (1 - u) * .55 * pm + druck * .025 * pm, a = -1.05, C = Math.cos(a), N = Math.sin(a), p = l => [hx - C * l * pm, hy - N * l * pm], cast = require('../cast.js'), m = cast.mama10;
    k.draw(c => { T.line(c, [p(.06), p(1.2)], w + 12); T.line(c, [p(.06), p(1.2)], w, m.skin); T.line(c, [p(.34), p(1.2)], w * 1.5 + 12); T.line(c, [p(.34), p(1.2)], w * 1.5, m.top); T.line(c, [p(.31), p(.36)], w * 1.5 + 12); T.line(c, [p(.31), p(.36)], w * 1.5, m.collar); T.hand(c, 'grip', hx, hy, a, 1, pm * .0026, m.skin); }); }
  function spalt(k, u) { if (u < .02) return; const a = [0, 2.03].map(z => k.p3(.01, -.5, z)), b = [2.03, 0].map(z => k.p3(.01, -.5 + .085 * u, z)); k.draw(c => { c.beginPath(); [...a, ...b].forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.fillStyle = '#fff3cf'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#6a4a5a'; c.stroke(); }); }
};
