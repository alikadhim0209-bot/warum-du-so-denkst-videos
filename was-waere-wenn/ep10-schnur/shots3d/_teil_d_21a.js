// Kapitel 21 schlitz, Haelfte a: Zeilen 1 bis 12. Schlitz, DU links, Mama rechts; Rueckblicke nur Kinn und Finger.
// DU liegt waagerecht: im Gesicht ist look [0, -1] = zur Tuer (Bild rechts), [0, 1] = weg von ihr, [1, 0] = nach unten.
module.exports = (H, D, T, S) => {
  const { Z } = H, clamp = T.clamp, cast = require('../cast.js');
  const ZUR = [0, -.7], RUHT = { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [-.02, .74, 'relax', 0, 'front', undefined, .5] };
  // leise sprechen: Mund geht nur ein Stueck auf
  const leise = (k, n, f = .55) => { const l = k.E.active, t = k.shot.t0 + k.t; return l && l.sp === cast[n].voice ? (l.env[Math.floor((t - l.t0) * k.E.tl.fps_env)] || 0) * f : 0; };
  // DU an der Klinke. hoch = Neigung in Grad, damit das Gesicht in der Nahaufnahme ganz im Bild ist; ran 0..1 = zieht sich an die Klinke heran
  const du = (k, o = {}) => { const { hoch = 0, ...q } = o; return H.klinke(k, { noblink: true, look: ZUR, neigung: hoch, schatten: .3, schnuere: { alle: { schatten: 0 } }, talk: leise(k, 'du12s'), ...q }); };
  // Mama kniet bis Zeile 7 am Schlitz, danach sitzt sie auf dem Hocker. Die Gruene geht durch den Schlitz
  const paar = (k, o = {}) => { const d = du(k, o.du); if (!o.kniet) k.prop('e10_hocker', { welt: D.HOCKER }); const q = { noblink: true, arms: RUHT, talk: leise(k, 'mama10s', .6), ...(o.mama || {}) }, m = o.kniet ? H.mama(k, [.62, .05, 0], 180, { legs: 'kneel', ...q }) : H.sitz(k, 'mama10s', H.PL.TU.MAMA, q); H.faden(k, d, m, { schatten: 0 }); return { d, m }; };
  const farbe = (k, f = 'rgba(255,233,201,.18)') => k.screen(c => { c.fillStyle = f; c.fillRect(0, 0, 1920, 1080); }); // Rueckblick: warm und blass

  // ---------- 1, 2: durch den Schlitz ----------
  Z('1', 'TU.a_aussen', k => { const u = T.EASE.io(clamp((k.t - .2) / .9)), kurz = .12 * u, { B, U } = H.mass('du12s'), W0 = [-.08, -.36, 1.05];
    // zieht sich mit angewinkelten Armen heran: Haende bleiben an der Klinke, der Koerper rueckt nach
    const vor = kurz * (B.hr * 2.35 + B.aw * 1.3) / U / 400, je = (k.p3(W0[0] + .1, W0[1], W0[2]).x - k.p3(...W0).x) / .1 / k.p3(...W0).ppm, arm = [-.015, -.98 + kurz, 'fist', 0, 'mid', undefined, .04];
    const d = H.fliegt(k, 'du12s', [W0[0] + vor / je, W0[1], W0[2]], { koerper: 'links', noblink: true, schatten: .3, emo: 'curious', wackel: 1 - .6 * u, look: [0, -.3 - .7 * u], arms: { L: arm, R: arm } });
    const P = d.ppm, hinten = i => H.SN.zurueck(k.q3.kam, d.hip[0] - .42 * P, d.hip[1] + (.1 + i * .06) * P, d.z + .16), weg = i => ({ nach: ['links', 800 + i * 75], ueber: [hinten(i)], randz: 1.5, rund: .3, schatten: 0 }); // hinter DU entlang, dann die Treppe hinunter
    H.duSchnuere(k, d, { faden: { nach: [.5, .02, .7], ueber: [H.SN.zurueck(k.q3.kam, d.gel.L.x, d.gel.L.y + 14, d.z + .2), ...H.WEG.schlitz], rund: .04, enden: ['knoten', 'leer'], schatten: 0 }, pferd: weg(0), leine: weg(1), jule: weg(2) }); H.schweif(k, d); k.sfx('streng', .25, .2); }, { mood: 'pause', weg: [0, .9, 'lin'] });
  const schlitz = (k, o) => H.voll(k, 'e10_schlitz', { blick: 'innen', schnur: { farbe: 'gruen', dick: 1.76 }, ...o });
  H.bild('1.Mama', k => schlitz(k, { dreh: 0 }), { cam: [[0, 930, 540, 1.02], [1.6, 990, 540, 1.05]] });
  H.bild('1.=Da', k => schlitz(k, { dreh: [[.1, 0], [1.3, 1]], gelenk: [[.4, 0], ['1.Nadelkissen', 1]] }), { cam: [[0, 990, 540, 1.05], [2, 990, 540, 1.05]] });
  H.bild('1.sitzt', k => schlitz(k, { dreh: 1, gelenk: 1 }), { cam: [[0, 975, 540, 1.09], [1.5, 965, 540, 1.13]] });
  H.bild('2', k => schlitz(k, { dreh: 1, gelenk: 1, glanz: [[0, .1], [.5, .42]] }), { cam: [[0, 900, 545, 1.22], [1.6, 895, 545, 1.25]] });

  // ---------- 3 bis 7: DU links, Mama rechts ----------
  Z('3', 'TU.s_links', k => { paar(k, { kniet: 1, du: { hoch: 8, emo: [[0, 'neutral'], ['3.deine', 'worried']] } }); }, { weg: [.1, .5, 'lin'] });
  Z('4', 'TU.s_rechts', k => { paar(k, { kniet: 1, mama: { emo: 'neutral', look: [-.4, 0], kopf: [[.05, 0], [.25, 16], [.5, -12], [.75, 0]] } }); }, { weg: .4 });
  Z('4.deine', 'TU.s_schlitz', k => { paar(k, { kniet: 1, mama: { emo: 'neutral', look: [-.4, 0] }, du: { emo: 'neutral' } }); }, { weg: [0, .5, 'lin'] });
  Z('4.andere', 'TU.s_rechts', k => { paar(k, { kniet: 1, mama: { emo: [[0, 'neutral'], [.5, 'smile']], look: [[.3, -.4, 0], [.6, -.3, .8], [1.15, -.3, .8], [1.3, -.5, 0]], arms: [[0, RUHT], [.45, { L: RUHT.L, R: [.05, .2, 'open', 0, 'front', undefined, .8] }]] } }); }, { weg: [.6, .9, 'lin'] });
  Z('5', 'TU.s_links', k => { paar(k, { kniet: 1, du: { hoch: 8, emo: [[0, 'worried'], ['5.denken', 'sad']], look: [[0, 0, -.7], ['5.seit', 0, -.7], ['5.denken', .4, .3]] } }); }, { weg: [.5, 1, 'lin'], cam: [[0, 930, 560, 1.02], [3, 900, 575, 1.08]] });
  Z('6', 'TU.s_rechts', k => { paar(k, { kniet: 1, mama: { emo: [[0, 'neutral'], ['7.Seit', 'deadpan']], look: [[0, -.5, 0], ['7.heute', -.5, 0], ['7.früh', -.2, .3]], talk: undefined } }); }, { weg: [.4, .6, 'lin'], cam: [900, 520, 1.06] }); // 6 und 7 in einem Stueck: Nein. Seit heute frueh.
  Z('7$', 'TU.s_links', k => { paar(k, { kniet: 1, du: { hoch: 8, emo: 'neutral', wackel: .3, look: [[.15, 0, -.7], [.3, .7, .5], [.55, .7, .5], [.7, -.7, .4], [.9, -.7, .4], [1.02, 0, -.8]] } }); }, { weg: .9, cam: [890, 580, 1.1] });

  // ---------- 8, 9: der Hocker, das Kinn ----------
  Z('8', 'TU.s_hocker', k => { const e = k.d - .15, x = [[.15, 1.3], [e, .75, 'io']], hx = T.kf(x, k.t); const d = du(k, { schatten: 0 }); const m = H.mama(k, [hx + .5, .12, 0], 180, { noblink: true, legs: 'crouch', crouch: .3, lean: 14, look: [0, .7], arms: { L: [-.1, .75, 'open', 0, 'front', undefined, .7], R: [-.1, .75, 'open', 0, 'front', undefined, .7] } }); k.prop('e10_hocker', { welt: [hx, .15, 0] }); H.faden(k, d, m, { schatten: 0 }); k.sfx('skid', .15, .12); }, { mood: 'ruhig', weg: .5 });
  Z('8.Schlitz', 'TU.s_tot', k => { const s = k.at('8.setzt'), sitzt = k.t > s; k.prop('e10_hocker', { welt: D.HOCKER }); const d = du(k); const m = H.sitz(k, 'mama10s', H.PL.TU.MAMA, { noblink: true, arms: RUHT, legs: [[0, 'stand'], [s, 'sit']], look: [0, .3] }); H.faden(k, d, m, { schatten: 0 }); H.schweif(k, d); }, { weg: [0, .6, 'lin'] });
  Z('8.Dann', 'TU.s_rechts', k => { paar(k, { mama: { emo: 'neutral', pitch: [[.1, .4], [1.2, -.9]], tilt: [[.1, -4], [1.2, 9]], look: [[.1, -.3, .5], [1.2, -.4, -.1]] } }); }, { weg: [.3, .6, 'lin'] });
  H.bild('9', k => H.knopf(k, { ort: 'tuer', finger: 'keine', zu: 0 }), { cam: [[0, 960, 540, 1.001], [2.6, 960, 530, 1.04]] });

  // ---------- 10 bis 12: was die Finger immer schon taten ----------
  H.bild('10', k => { H.knopf(k, { ort: 'markt', finger: 'du', schnur: 1, fern: [[0, .35], [.5, 0]], zu: [[.5, 0], [1.7, .4]], kinn: .2 }); farbe(k); k.sfx('tick', .1, .15); });
  Z('10.Links', 'TU.s_links', k => { paar(k, { du: { hoch: 8, emo: 'think', look: [[.1, 0, -.4], [.3, 0, 1], ['10.rechts', 0, 1], ['10.rechts+.22', 0, -1]] } }); }, { weg: [.2, .6, 'lin'] });
  H.bild('10.=Und', k => { H.knopf(k, { ort: 'markt', finger: 'du', schnur: 1, kinn: [['10.raus', .2], ['10.Kinn', 1]], zu: [['10.hebt', .2], ['10$', 1]] }); farbe(k); });
  // drei Morgen: dreimal dasselbe Bild, dreimal anderes Licht
  H.bild('11', k => { const l = k.d / 3, n = Math.min(2, Math.floor(k.t / l)), u = (k.t - n * l) / l; H.knopf(k, { ort: 'steg', finger: 'klein', fern: .3 * clamp(1 - u * 4), zu: clamp((u - .1) * 1.9) }); farbe(k, ['rgba(255,150,130,.3)', 'rgba(255,205,90,.28)', 'rgba(175,205,240,.34)'][n]); for (let i = 0; i < 3; i++) k.sfx('plopp', (i + .5) * l, .14); }, { off: -.3 });
  H.bild('11.=Und', k => { H.knopf(k, { ort: 'steg', leer: true }); // derselbe Ausschnitt ohne Kragen: Steg und Wasser im Nebel
    k.screen(c => { c.save(); const w = c.createLinearGradient(0, 430, 0, 1080); w.addColorStop(0, 'rgba(120,160,185,0)'); w.addColorStop(.22, 'rgba(120,160,185,.32)'); w.addColorStop(1, 'rgba(120,160,185,.1)'); c.fillStyle = w; c.fillRect(0, 430, 1920, 650); c.filter = 'blur(5px)'; c.globalAlpha = .4; c.fillStyle = '#a98d78'; c.beginPath(); c.moveTo(905, 500); c.lineTo(1015, 500); c.lineTo(1500, 1100); c.lineTo(420, 1100); c.fill(); c.strokeStyle = '#7d6658'; c.lineWidth = 5; for (let i = 0; i < 9; i++) { const v = Math.pow((i + 1) / 9, 1.9), y = 500 + v * 600; c.beginPath(); c.moveTo(905 - 485 * v, y); c.lineTo(1015 + 485 * v, y); c.stroke(); } c.fillStyle = '#7d6658'; for (const [x, y, b] of [[890, 500, 12], [1030, 500, 12], [760, 680, 26], [1160, 680, 26]]) c.fillRect(x - b / 2, y - b * 5, b, b * 6); c.restore(); for (let i = 0; i < 4; i++) { const x = ((i * 700 + k.t * 45) % 2800) - 400, y = 470 + (i % 2) * 260, g = c.createRadialGradient(x, y, 30, x, y, 480); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - 480, y - 480, 960, 960); } }); farbe(k, 'rgba(255,233,201,.12)'); });
  H.bild('12', k => { H.knopf(k, { ort: 'treppe', finger: 'du', handy: 1, fern: [[0, .3], [.4, 0]], zu: [[.4, 0], ['12.machen', 1]] }); farbe(k); });
  Z('12.allein', 'TU.s_links', k => { paar(k, { du: { hoch: 8, emo: [[0, 'neutral'], [.7, 'sad']], look: [[.1, 0, -.1], [.4, -.3, -1]] } }); }, { weg: [.6, .9, 'lin'], cam: [1030, 550, 1.1] });
};
