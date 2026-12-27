// Kapitel 22 "wolke", erste Haelfte: Zeile 1 bis 20.Baum. Papa und die Wolke, dann sitzen DU und WIEBKE auf der Boeschungskante unter einer Jacke.
// b_du: DU im Bild, Wiebke links weicher Anschnitt. b_wiebke: Wiebke im Bild, DU rechts weicher Anschnitt, guckt sie an.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 22), D = require('./_teil_d')(H, T), { F } = H, { P, line, shape, ell, INK, rnd, clamp, shade } = T, cast = require('../cast.js'), RUHE = [.18, .93, 'relax'];

  const Z = (at, f, fn, o) => H.Z(at, f, k => { if (/^FW/.test(f)) D.turmuhr(k, [15, 5]); fn(k); }, o);   // Zeiger am Schulhaus
  Object.assign(require('../../engine/rig.js').EMO, { d22_hoch: { eyes: 'open', brow: [20, 4], mouth: 'small' }, d22_empoert: { eyes: 'open', brow: [2, -24], mouth: 'frown' } });

  // ---------- Papa: jedes Auge einzeln auf und zu ----------
  // zu: { L, R } 0..1 je Auge (L = im Bild links in der Vorderansicht)
  const lider = zu => ({ kopfteil: (c, vorn, i) => { const alt = cast.papa.kopfteil; if (alt) alt(c, vorn, i); if (!vorn) return; const g = i.g(151), haut = shade(cast.papa.skin, -.13);
    for (const [d, u] of [[-1, zu.L], [1, zu.R]]) { if (u < .04 || Math.cos((d * 21 + i.w) * Math.PI / 180) < .25) continue; const x = d * 54, y = i.ey, yl = -32 + 58 * u; g.save(); g.beginPath(); g.rect(x - 60, y - 60, 120, 60 + yl); g.clip(); g.beginPath(); g.ellipse(x, y + 1, 38, 33, 0, 0, 7); g.fillStyle = haut; g.fill(); g.restore(); const b = Math.sqrt(Math.max(.1, 1 - (yl / 36) ** 2)) * 38; line(g, [[x - b, y + yl - 5 * u], [x, y + yl + 5 * u], [x + b, y + yl - 5 * u]], 9); } } });
  const papa = (k, w, b, o = {}) => { const { zu, hemd, extra, ...q } = o; return H.papa(k, w, b, { schlag: 0, ...q, extra: { ...(hemd ? { outfit: 'tshirt', pattern: undefined, top: '#efe6d2', cuff: '#dccfb2' } : {}), ...(zu ? lider({ L: k.kf(zu.L), R: k.kf(zu.R) }) : {}), ...(extra || {}) } }); };
  const ARMBANDUHR = 'e9wa_armbanduhr'; // WELT-Einheiten, Ursprung Handgelenk
  P.reg(ARMBANDUHR, c => { line(c, [[-25, 0], [25, 0]], 23); line(c, [[-23, 0], [23, 0]], 13, '#7a4a2b'); shape(c, ell(0, 0, 23, 23), '#fffdf4', { lw: 7, shW: 6 }); line(c, [[0, 0], [0, -13]], 5); line(c, [[0, 0], [11, 5]], 5); });

  // ---------- Kleine Bausteine ----------
  // Tropfen fallen von einem Bildpunkt (Rueckgabe einer Figur) senkrecht: at() => [x, y], L = Startzeiten
  const tropfen = (k, p, ppm, L, h = .5) => k.draw(c => { for (const [t0, dx = 0] of L) { const u = k.t - t0; if (u < 0) continue; const y = 4.9 * u * u; if (y > h) continue; const r = .013 * ppm; c.beginPath(); c.ellipse(p[0] + dx * ppm, p[1] + y * ppm, r * .8, r * 1.35, 0, 0, 7); c.fillStyle = '#d4f3fd'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#5b86a8'; c.stroke(); } });
  const SCHOSS = { L: F(-.02, .74, .5, 'relax'), R: F(-.02, .74, .5, 'relax') };
  // DU guckt Wiebke an (Kopf hoch, Blick in ihr Gesicht)
  const AN = { blick: 65, kopf: -48, look: [-.75, -.4], pitch: -.12 };
  const bdu = (k, du, wiebke = {}, o = {}) => D.paar22(k, { du: { ...AN, ...du }, wiebke: { weich: 3, x: .82, talk: false, noblink: true, look: [.2, .2], ...wiebke }, ...o });
  const bwi = (k, wiebke, du = {}, o = {}) => D.paar22(k, { wiebke: { look: [0, .05], ...wiebke }, du: { weich: 3, x: -.88, blick: 62, kopf: -45, talk: false, noblink: true, look: [-.6, -.3], pitch: -.1, ...du }, ...o });
  const CDU = [1130, 560, 1.15], CWI = [850, 560, 1.1], CDUNAH = [1090, 520, 1.2], CWINAH = [800, 520, 1.2];

  // ==================== Papa ====================
  const PP = [-1.45, -8.6, .4]; // etwas naeher an der Kamera als in Kapitel 21, sonst ist sein Gesicht zu klein
  // 1 Erst das eine, dann das andere Auge
  Z(1, 'FW.b_papa', k => { const a = k.w('Augen'), b = k.w('auf');
    papa(k, PP, 80, { arms: H.HERZ, pitch: -.22, look: [0, 0], noblink: true, talk: false, zu: { L: [[0, 1], [b + .02, 1], [b + .16, 0]], R: [[0, 1], [a, 1], [a + .14, 0]] } });
  }, { weg: .5, mood: 'keine', cam: [1130, 500, 1.1] });
  // Blick nach oben, sofort beleidigt
  Z([1, 'Als'], 'FW.b_papa', k => { const w = Math.min(k.w('Wolke'), k.d - .6);
    papa(k, PP, 80, { arms: [[0, H.HERZ], [w + .1, 'down']], pitch: [[0, -.22], [.2, -.22], [.7, -.95]], look: [[0, 0, 0], [.15, 0, 0], [.4, -.1, -1.7]], emo: [[0, 'neutral'], [.25, 'd22_hoch'], [w + .1, 'd22_empoert']], noblink: true, talk: false });
  }, { weg: .5, cam: [[0, 1180, 450, 1.2], [1.9, 1190, 440, 1.25, 'lin']] });
  // 2 Rechtfertigt sich vor dem Himmel und zeigt die Uhr vor
  Z(2, 'FW.b_papa', k => { const u = k.w('drei') - .1, dn = k.w('Danach'), uhr = { L: RUHE, R: F(-.08, .12, .6, 'fist') }, zeig = { L: F(.06, .12, .62, 'point'), R: F(-.08, .12, .6, 'fist') };
    const f = papa(k, PP, 84, { arms: [[0, 'down'], [Math.max(.12, u - .15), uhr], [u + .55, zeig], [dn, { L: F(.35, .3, .5, 'palm'), R: F(.35, .3, .5, 'palm') }]], pitch: [[0, -.95], [dn, -.85], [dn + .5, -.2]], look: [[0, -.1, -1.7], [dn, -.1, -1.7], [dn + .3, .1, -.5]], emo: [[0, 'd22_empoert'], [dn, 'worried']], tilt: [[0, 0], [dn, 0], [dn + .35, 6]] });
    if (k.t > u && k.t < dn + .1) k.draw(c => { const h = f.handR, q = f.ppm / 400; c.save(); c.globalAlpha *= clamp((k.t - u) / .12); c.translate(h[0] + 40 * q, h[1] + 2 * q); c.rotate(1.5); c.scale(q, q); P.draw(c, ARMBANDUHR, {}, 0); c.restore(); });
  }, { weg: [0, .8, 'lin'], cam: [1130, 480, 1.15] });
  // 3 Er dreht sich um: zwei nasse Leute, ein Haufen Tueren, eine Ente im Pulli. Der Mund geht zu
  Z(3, 'FW.b_seite', k => {
    H.wiebke(k, [.8, -1.8, .4], -108, { schlag: 0, look: [.1, .1], talk: false });
    const d = H.du(k, [-.3, -.95, .4], -118, { look: [.5, -.2], pitch: -.1, talk: false, extra: { tasche: 'ente' } });
    papa(k, [.1, -2.62, .4], [[0, 60], [.12, 60], [.6, 118]], { talk: false, emo: [[0, 'surprised'], [.85, 'neutral']], noblink: true, look: [[0, 0, -.2], [.5, 0, .2]] });
    tropfen(k, d.handL, d.ppm, [[.1, .1], [.7, .02]], .5);
  }, { weg: [0, .5, 'lin'], cam: [1200, 470, 1.2] });
  // 4 Eine Feuerwehrjacke fuer beide. Bei Wiebke reicht sie bis zum Ellenbogen
  const HI = [-1.02, -1.75, .4], AUF = { L: F(.2, .42, .72, 'relax'), R: F(-.25, .4, .75, 'relax') }, HOCH = { L: F(.2, .06, .8, 'grip'), R: F(-.2, .04, .8, 'grip') }, BEUGE = { crouch: .5, lean: 8 };
  Z(4, 'FW.b_zwei', k => { const t = .25, l = t + .34, ab = .95, M = [.4, -1.35, .4], LANG = k.t < ab + .2 ? { dims: { ...(cast.papa.dims || {}), arm: T.BUILDS[cast.papa.build || 'teen'].arm.map(v => v * 1.3) } } : {}, HALT = { L: F(.72, .06, .3, 'grip'), R: F(.72, .06, .3, 'grip') }, LEG = { L: F(.72, .34, .3, 'relax'), R: F(.72, .34, .3, 'relax') }; k.sfx('flap', t + .1, .22);
    // Papa steht hinter beiden, haelt die Jacke an den Schultern hoch, laesst sie sinken und geht dann zu DU hinueber
    const f = papa(k, [[0, ...M], [ab, ...M], [ab + .75, ...HI, 'io']], [[0, 90], [ab, 90], [ab + .3, 20], [ab + .75, 45]], { hemd: 1, extra: LANG, talk: false, legs: [[0, 'stand'], [ab, 'walk'], [ab + .75, 'stand']], noblink: true, crouch: [[0, .12], [t, .12], [l, .35], [ab, .35], [ab + .3, 0]], pitch: .2, look: [0, .4], arms: [[0, HALT], [t, LEG], [ab, 'walk']] });
    if (k.t < l + .16) k.draw(c => { c.save(); c.globalAlpha *= 1 - clamp((k.t - l) / .16); const v = clamp((k.t - t) / (l - t)), h = [f.handL, f.handR].sort((a, b) => a[0] - b[0]), q = k.p3(0, -.5, .8).ppm, a = [h[0][0] - .1 * q, h[0][1] - .02 * q], b = [h[1][0] + .1 * q, h[1][1] - .02 * q], m = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, U = y + .62 * q, P = (x, w) => [x, w]; shape(c, T.smooth([a, P(m, y + .05 * q), b, P(b[0] + .05 * q, U), P(m, U + (.04 + .05 * Math.sin(k.t * 14)) * q), P(a[0] - .05 * q, U)]), '#2c3a6b', { lw: 11 * Math.sqrt(q / 400), shW: 26 }); for (const w of [.62, .8]) line(c, [[a[0] - .03 * q, y + .62 * w * q], [m, y + (.62 * w + .02) * q], [b[0] + .03 * q, y + .62 * w * q]], .035 * q, '#e9f0b8'); c.restore(); });
    D.paar22(k, { jacke: [[0, 0], [l - .04, 0], [l + .18, 1]], uhr: 0, ente: { kopf: [[0, 0], [.6, 0], [1, 20]] },
      wiebke: { kopf: -9, look: [0, .1], talk: false, dy: [[0, 0], [l, 0], [l + .08, 5], [l + .3, 0]] }, du: { kopf: 0, look: [[0, .1, -.2], [t + .5, .1, -.2], [t + .8, .4, .6]], talk: false, dy: [[0, 0], [l, 0], [l + .08, 7], [l + .3, 0]] } });
  }, { weg: [0, .4, 'lin'] });
  // 5 Hand auf DUs Kopf, dann geht er
  Z(5, 'FW.b_zwei', k => { const w = Math.min(.55, k.d * .5);
    D.paar22(k, { uhr: 0, wiebke: { kopf: -9, look: [0, .1], talk: false }, du: { kopf: 0, look: [.1, -.5], talk: false, noblink: true, dy: [[0, 6], [.12, 0], [.24, 6], [.4, 0]] },
      zwischen: () => papa(k, [[0, ...HI], [w, ...HI], [w + 1.1, -2.9, -2.1, .4, 'lin']], [[0, 45], [w - .1, 45], [w + .3, 150]], { hemd: 1, crouch: [[0, .5], [w, .5], [w + .25, 0]], lean: [[0, 8], [w, 8], [w + .2, 0]], legs: [[0, 'stand'], [w, 'walk']], pitch: [[0, .25], [w, .1]], look: [0, .4], emo: 'smile', noblink: true, tiefe: -1.6, arms: [[0, { L: F(.35, -.04, .95, 'palm'), R: RUHE }], [w, 'walk']] }) });
  }, { weg: [.4, .7, 'lin'], cam: [1130, 480, 1.14] });
  // Auf dem Weg zu Monika uebt er schon: ein Auge zu, eins auf
  Z([5, 'Auge'], 'FW.b_papa', k => { const m = Math.min(.62, k.d * .5);
    papa(k, [[0, -2.2, -9.0, .4], [1.9, -.7, -8.2, .4, 'lin']], 34, { hemd: 1, legs: 'walk', arms: 'walk', kopf: 36, look: [-.2, 0], noblink: true, zu: { L: [[0, 1], [m, 1], [m + .12, 0]], R: [[0, 0], [m, 0], [m + .12, 1]] } });
  }, { weg: [.3, .7, 'lin'], cam: [1200, 500, 1.14] });

  // ==================== Zwei auf der Kante ====================
  // 6 DU, zum Gras
  Z(6, 'FW.b_du', k => { bdu(k, { blick: 80, kopf: -14, look: [-.2, .9], pitch: .16, emo: 'neutral' }, { look: [.1, .6], pitch: .2 }, { uhr: 0 }); }, { weg: [0, .3, 'lin'], cam: CDU, mood: 'ruhig' });
  // Wiebke stellt die Eieruhr ins Gras. Sie steht auf null
  Z([6, 'um'], 'FW.b_ente', k => { const t = .3, lg = k.kf([[0, 1.3], [t, 1.52], [t + .1, 1.52], [t + .5, 1]]); k.sfx('click', t, .2);
    D.paar22(k, { uhr: { hoch: [[0, .16], [.08, .16], [t, .055, 'in']] }, ente: { kopf: [[0, 0], [t + .1, 0], [t + .45, -45]] }, du: { talk: false }, wiebke: { talk: false, extra: { dims: { ...cast.wiebke.dims, arm: [118 * lg, 110 * lg] } }, arms: [[0, { L: SCHOSS.L, R: F(.05, 1.0, .3, 'grip') }], [t + .04, { L: SCHOSS.L, R: F(.05, 1.0, .3, 'grip') }], [t + .5, SCHOSS]] } });
  }, { weg: .5, cam: [[0, 850, 640, 1.14], [2.2, 820, 660, 1.2, 'lin']] });
  // 7 Wiebke wringt ihren Zopf aus
  Z(7, 'FW.b_wiebke', k => { const w = Math.sin(k.t * 10); k.sfx('drip', .3, .3); k.sfx('drip', .75, .2);
    // Zopf ueber der Schulter, laeuft durch beide Faeuste (die liegen davor) und dreht sich dazwischen
    const zopf = (c, i) => { const [O, U] = [i.aL.h, i.aR.h].sort((a, b) => a[1] - b[1]), A = [i.neck[0] + 116, i.neck[1] - 26], E = [U[0] - 10, U[1] + 26], weg = u => u < .5 ? [A[0] + (O[0] - A[0]) * u * 2, A[1] + (O[1] - A[1]) * u * 2] : [O[0] + (E[0] - O[0]) * (u - .5) * 2, O[1] + (E[1] - O[1]) * (u - .5) * 2], n = 8; c.save();
      for (let j = n; j >= 0; j--) { const u = j / n, [x, y] = weg(u), r = 34 - 9 * u; for (const e of [-1, 1]) shape(c, ell(x + e * r * .36, y + (e > 0 ? 9 : 0), r * .82, r * .6, e * (.75 + (u > .4 ? w * .6 : 0))), cast.wiebke.hairC, { lw: 8, shW: 9 }); }
      shape(c, T.smooth([[E[0] - 15, E[1] + 12], [E[0] + 15, E[1] + 12], [E[0] + 19, E[1] + 46], [E[0] - 2, E[1] + 60], [E[0] - 21, E[1] + 44]]), cast.wiebke.hairC, { lw: 7, shW: 8 }); shape(c, T.rr(E[0] - 19, E[1] + 4, 38, 20, 8), '#ff8f3a', { lw: 7, sh: false });
      for (const [h, d] of [[O, 1], [U, -1]]) { c.save(); c.translate(h[0], h[1]); c.rotate(-.15 + d * w * .28); shape(c, T.smooth([[-33, -8], [-14, -21], [18, -20], [33, -4], [30, 15], [8, 25], [-24, 20]]), cast.wiebke.skin, { lw: 8, shW: 10 }); for (let q = 0; q < 3; q++) line(c, [[-31, -6 + q * 10], [-8, -7 + q * 10]], 5); c.restore(); } c.restore(); };
    const f = bwi(k, { look: [-.2, .5], tilt: [[0, 0], [.3, 5]], extra: { zopf: 0 }, front: zopf, arms: { L: F(-.9, .1 + .04 * w, .1, 'grip'), R: F(.08, .42 - .04 * w, -.12, 'grip') } }, { x: -.98 });
    const p = f.wiebke, h = p.handL[1] > p.handR[1] ? p.handL : p.handR; tropfen(k, [h[0], h[1] + .16 * p.ppm], p.ppm * 1.7, [[.1, .01], [.24, -.01], [.38, .015], [.54, 0], [.68, -.012], [.84, .01]], .6);
  }, { weg: [0, .25, 'lin'], cam: CWI });
  // 8 Hinter mir. Ohne hinzugucken
  Z(8, 'FW.b_wiebke', k => { bwi(k, { look: [-.15, .1], noblink: true, emo: [[0, 'neutral'], [k.le(8) + .1, 'deadpan']] }); }, { weg: [.25, .5, 'lin'], cam: CWINAH });
  // 9 DU denkt es zum ersten Mal zu Ende
  Z(9, 'FW.b_du', k => { const s = k.w('Schatten'), g = k.w('ganze'); bdu(k, { noblink: true, emo: [[0, 'neutral'], [s, 'curious'], [g + .2, 'neutral']], look: [[0, -.2, .4], [s - .1, -.2, .4], [s + .15, -.75, -.4]], pitch: [[0, .12], [s - .1, .12], [s + .25, -.12]], kopf: [[0, -20], [s - .1, -20], [s + .35, -48]], blick: 68 }); }, { weg: [.3, .8, 'lin'], cam: CDU });
  // 10 Ein Finger, zwei Finger, Finger nach oben
  Z(10, 'FW.b_wiebke', k => { const a = k.w('Dann'), b = Math.max(a + .35, k.w('Wolke') - .05), h = (w, x, u, aus) => ({ R: SCHOSS.R, L: [x, u, w, 0, 'front', aus, aus ? .05 : .45] });
    bwi(k, { noblink: true, arms: [[0, h('pointup', .86, -.32, 1)], [a - .22, h('peace', .86, -.38, 1)], [b, h('pointup', .4, -.78)]], emo: [[0, 'neutral'], [b, 'd22_hoch'], [b + .8, 'neutral']], look: [[0, 0, .05], [b, 0, .05], [b + .15, -.3, -1.6], [b + .75, -.3, -1.6], [b + .95, 0, .05]] });
  }, { weg: [.5, .75, 'lin'], cam: [900, 580, 1.08] });
  // 11 DU
  Z(11, 'FW.b_du', k => { bdu(k, { emo: 'curious' }); }, { weg: .8, cam: CDUNAH });

  // ==================== Rueckblicke, immer von hinter Wiebke ====================
  // 12 Schulhof (Kapitel 01): der Ball trifft genau auf "Ball."
  const hz = (u, z0, v = 0) => { let z = z0 - .115; for (let i = 0; i < 4; i++) { const T = (v + Math.sqrt(v * v + 19.6 * z)) / 9.8; if (u < T) return .115 + z + v * u - 4.9 * u * u; u -= T; v = (9.8 * T - v) * .42; z = 0; } return .115; }, rollt = (u, v, tau) => v * tau * (1 - Math.exp(-u / tau));   // Ball: freier Fall mit Huepfern (Hoehe in m nach u s), Weg in m mit Auslaufen
  Z([11, 'Mit'], 'HO.t_ruecken', k => { const b = D.at(k, 12, 'Ball'), wo = [-.16, .47, 1.22]; H.pock(k, b);
    H.du(k, [.75, .24], 180, { imschatten: 1, ente: { dreh: -25 }, talk: false, look: [-.2, .8], pitch: .3 });
    H.wiebke(k, H.PL.HO.WIEBKE, 0, { n: 'wiebke', flecken: 0, extra: k.t >= b ? { ruecken: D.fleck(0) } : {}, talk: false, noblink: true, arms: H.TASCHEN, lean: [[0, 0], [b, 0], [b + .06, 5, 'out'], [b + .3, 0]] });
    if (k.t < b) H.ball(k, [-3.4, .62, 1.0], wo, b - .3, b, { bogen: .1 }); else { const u = Math.max(0, k.wt - b), s = rollt(u, 2.4, .75); H.ball(k, wo, [-1.25, 1.0, .115], b, b + .5, { welt: [wo[0] - s, wo[1] + s * .49, hz(u, wo[2], .8)], rot: -s * 300 }); }
  }, { weg: [0, .4, 'lin'] });
  // 13 Bushaltestelle (Kapitel 07): der Laster, dann die Pfuetze genau auf "Pfuetze."
  Z(13, 'BU.hinten', k => { const b = D.at(k, 14, 'Pfütze'); k.sfx('engine', Math.max(0, b - .8), .2); k.sfx('splash', b, .25);
    const n = k.t > b + .06 ? 2 : 1;
    H.du(k, [.5, .3], -90, { talk: false, imschatten: 1, look: [.2, .9], pitch: .35, lean: [[0, 0], [b + .15, 0], [b + .55, 26]] });
    H.wiebke(k, H.PL.BU.WIEBKE, 90, { n: 'wiebke', flecken: n, nass: 0, talk: false, noblink: true, arms: 'down', lean: [[0, 0], [b, 0], [b + .08, 6, 'out'], [b + .4, 0]] });
    H.pfuetze(k, b - .1, { ton: 0, hoehe: 1.15, dauer: .46 });
    const x = k.kf([[0, 9], [Math.max(.1, b - .75), 9], [b - .02, -4.1, 'lin'], [b + .35, -10, 'lin']]); if (x < 8.9 && x > -9.9) k.prop('e9_laster', { welt: [x, H.PL.BU.LASTERY, -.12], links: 1, wheel: -x * 140, schatten: 0, weit: 5, gross: 4 });
  }, { weg: .5 });
  // 15 Wohnzimmer (Kapitel 10): ihr Gesicht zum ersten Mal von vorn. Frag nicht
  Z(15, 'WZ.f_prof', k => { const a = k.w('Werbung') - .15; k.sfx('suspense_hit', a, .12);
    H.film(k, { szene: 'weiss' });
    H.sitz(k, 'dup', H.PL.WZ.SOFA, { imschatten: 1, talk: false, look: [0, .7] });
    H.wiebke(k, [.85, -.8], 90, { n: 'wiebke', flecken: 3, nass: 0, talk: false, noblink: true, kopf: [[0, -78], [a, -84], [a + .4, -96]], emo: [[0, 'surprised'], [a, 'scared']], look: [-.9, 0], licht: [-.03, .02, '#cfe0ff', .7], schatten: 0 });
    H.bildschirmlicht(k, { weiss: .08 + .14 * rnd(Math.floor(k.t * 11)) });
  }, { weg: [.3, .6, 'lin'], cam: [900, 470, 1.15] });

  // ==================== Heute ====================
  // 16 Exakt wieder gelangweilt
  Z([16, 'nicht'], 'FW.b_wiebke', k => { bwi(k, { look: [-.15, .05], noblink: true, emo: 'deadpan' }); }, { weg: .75, cam: CWINAH });
  // 17 DU dreht sich ganz zu ihr
  Z(17, 'FW.b_zwei', k => { D.paar22(k, { wiebke: { kopf: -9, look: [0, .15], talk: false }, du: { blick: [[0, 88], [.15, 88], [.9, 62]], kopf: [[0, -26], [.15, -26], [.6, -40]], look: [-.7, -.4], emo: [[0, 'neutral'], [.4, 'curious']], arms: SCHOSS }, ente: { kopf: [[0, 0], [.5, 0], [.9, 35], [1.6, 35], [2, 0]] } }); }, { weg: [.3, .7, 'lin'], cam: [900, 570, 1.06] });
  // 18 Wiebke hebt die Eieruhr kurz an
  Z(18, 'FW.b_wiebke', k => { const n = k.w('Nur') - .1, z = Math.max(n + .7, k.d - .5); k.sfx('tick', n + .25, .2);
    bwi(k, { noblink: true, arms: [[0, SCHOSS], [n, { R: SCHOSS.R, L: F(.12, .08, .5, 'grip') }], [z, SCHOSS]], look: [[0, 0, .05], [n, 0, .05], [n + .2, .1, .4], [z, 0, .05]], hold: { L: H.halt('wiebke', 'e9_eieruhr', { rest: 0, s: 1.7, y: -46 }) } }, {}, { uhr: 0 });
  }, { weg: [0, .4, 'lin'], cam: CWI });
  // 19 DU sucht den Haken an der Sache
  Z(19, 'FW.b_du', k => { const b = k.w('Baum') - .1; bdu(k, { noblink: true, emo: [[0, 'think'], [b, 'curious']], look: [[0, .5, -.5], [.45, .5, -.5], [.7, -.75, -.4]], kopf: [[0, -14], [.4, -14], [.9, -48]], tilt: [[0, 0], [b, 0], [b + .3, -7]] }); }, { weg: [.2, .7, 'lin'], cam: CDU });
  // 20 Deadpan
  Z(20, 'FW.b_wiebke', k => { bwi(k, { emo: 'deadpan', noblink: true, look: [[0, 0, .05], [.5, 0, .05], [.75, .5, .1]] }); }, { weg: [.4, .7, 'lin'], cam: CWINAH });
  // Der Beweis: Wiebke halt neben einem Baum
  H.bild([20, 'Baum'], k => { k.sfx('shutter', .02, .12); H.voll(k, 'e9_foto', { szene: 'baum', x: 960, y: 540, rot: -2, s: [[0, 1.04], [3, 1.18, 'lin']] }); }, { grund: 'creme' });
};
