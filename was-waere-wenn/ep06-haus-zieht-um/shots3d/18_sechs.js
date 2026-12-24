// Folge 6, Kapitel 18 "sechs": DU wartet die Nacht in der Luecke. Um sechs steht das Haus vor der Nase.
// Vor der Tuer immer gleich: DU links, Matti rechts (Kameras linde_m_tuer und linde_m_tuern).
module.exports = (S, T) => {
  const { P, INK, clamp, col, line, shape, shade, rr, ell } = T, H = require('./_h')(S, T), { Z, A } = H;
  const mix = (a, b, u) => a + (b - a) * u, io = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const farbe = (a, b, u) => 'rgb(' + a.map((v, i) => Math.round(mix(v, b[i], io(u)))).join(',') + ')';
  const mal = (k, f, art = 'multiply') => k.screen(c => { c.globalCompositeOperation = art; c.fillStyle = f; c.fillRect(0, 0, 1920, 1080); });
  const N0 = [255, 255, 255], N1 = [150, 155, 205], N2 = [165, 170, 215];
  const SITZ = [0, -.62, .02], du = (k, n, blick, o = {}) => A(k, n, SITZ, blick, { legs: 'sitfloor', arms: 'lap', ...o });
  const schuhe = k => k.prop('e6_skischuhe', { welt: [.75, -.68, 0], vorn: 1, s: .9 });

  // 1 Rueckblick: Matti schlaeft bei Papas Stimme ein
  const matti = (k, o = {}, h = {}) => { const m = H.schlaeft(k, 'matti', o); k.prop('e6_handy', { at: [m.x - .02 * m.ppm, m.y - .06 * m.ppm, m.ppm], anruf: 1, leuchtet: .5 + .3 * Math.sin(k.t * 9) * Math.sin(k.t * 2.3), rot: 78, s: .9, ...h }); return m; };
  Z(1, 'zimmer_ma_bett', k => { matti(k, { emo: 'tired', mund: 0 }); }, { mood: 'ruhig', trans: ['fade', .35] });
  Z([1, 'Papa'], 'zimmer_ma_karte', k => { k.prop('e6_karte', { welt: 'karte', tiefe: -.5, laster: [[.1, 0], [k.d - .15, 4, 'lin']] }); for (const t of [.45, .9, 1.35, 1.75]) k.sfx('tick', t, .3); });
  Z([1, '=Matti'], 'zimmer_ma_bett', k => { matti(k, { emo: k.t < .3 ? 'tired' : 'sleep', mund: k.t < .3 ? 0 : .16 }); }, { cam: [900, 560, 1.2], weg: .5 });
  // 2 DU lenkt
  const lenkt = k => H.schlaeft(k, 'du13tb', { s: .85, emo: 'deadpan', mund: 0, f: '#6f8fe0', arms: { L: [.42, -.62, 'point', 0, 'front', undefined, .2], R: [.42, -.62, 'point', 0, 'front', undefined, .2] } });
  Z(2, 'zimmer_da_bett', k => { lenkt(k); }, { weg: [0, .7, 'lin'] });
  Z([2, 'lenkst'], 'zimmer_da_bett', k => { lenkt(k); }, { weg: [.7, 1, 'lin'], cam: [860, 560, 1.2] });

  // wie in Kapitel 17: ganze Figur in w_nah sitzt weiter hinten, Matte und Schuhe wandern mit
  const Q = [-.62, .32], neben = (m, v = 0) => [Q[0] + .8 * m + .6 * v, Q[1] + .6 * m - .8 * v, 0];
  const lager = (k, n, blick, o = {}) => { k.prop('e6_matte', { welt: neben(0, .05), s: 1.15 }); k.prop('e6_skischuhe', { welt: neben(.85), vorn: 1, s: .9 }); return A(k, n, [...neben(0), .02], blick, { legs: 'sitfloor', arms: 'lap', ...o }); };
  P.reg('se_decke', (c, o) => { const f = o.f || '#c9b0e0', h = shade(f, .4), d = shade(f, -.16); // gefaltet, weich, vorn haengt ein Zipfel
    shape(c, T.smooth([[-118, -6], [-134, -38], [-112, -78], [-30, -90], [60, -82], [118, -88], [136, -46], [122, -6], [0, 0]]), f, { lw: 8, shW: 20 }); line(c, [[-120, -34], [-20, -40], [124, -32]], 6, d); line(c, [[-108, -62], [0, -66], [122, -60]], 6, d); line(c, [[-96, -80], [-20, -84], [60, -76], [108, -80]], 6, h);
    shape(c, T.smooth([[34, -84], [98, -84], [104, -44], [78, -2], [44, -38]]), shade(f, .12), { lw: 7, shW: 8 }); line(c, [[48, -44], [78, -10], [98, -46]], 5, h); });

  // 3 Nacht in der Luecke
  Z(3, 'linde_w_tot', k => { schuhe(k); du(k, 'du13', -70, { look: [[0, -.2, .3], [.35, -.2, .3], [.6, .6, 0]], kopf: [[0, -12], [.4, -12], [1.05, 42, 'io']] }); }, { mood: 'schleich', fahrt: 'e6c_linde_w_luecke', weg: 0, cam: [[0, 960, 540, 1], [2.3, 900, 610, 1.18, 'lin']] });
  Z([3, 'Du'], 'linde_w_nah', k => { const u = io((k.t - .35) / .35), zu = [.1, .06, 'grip', 0, 'front', undefined, .35], d = lager(k, 'du13', -48, { emo: 'neutral', look: [.3, .2], arms: [[0, 'lap'], [.35, { L: zu, R: zu }], [.75, { L: [.1, -.06, 'grip', 0, 'front', undefined, .35], R: [.1, -.06, 'grip', 0, 'front', undefined, .35] }]] }), r = d.r, [x, y] = d.head; // Kragen hoch
    if (u > 0) k.draw(c => { const h = u * r * .34, b = r * .5, y0 = y + r * 1.1; for (const q of [-1, 1]) shape(c, T.poly([[x + q * b * 1.12, y0], [x + q * b * 1.2, y0 - h - .1 * r], [x + q * b * .5, y0 - h * .7 - .04 * r], [x, y0 - .02 * r], [x + q * .1 * r, y0 + .06 * r]]), '#1f9d8f', { lw: 9, shW: 14 }); }); k.sfx('wind', 0, .3); });
  // ab zwei Uhr: alles dunkler, Laternen und Nachbarfenster aus, der Mond bleibt (Bildpunkte in linde_w_tot)
  const nacht = (k, u) => { if (u > 0) k.draw(c => { c.globalCompositeOperation = 'multiply'; c.fillStyle = farbe(N0, N1, u); c.fillRect(0, 0, 1920, 1080); c.globalAlpha = io(u); c.fillStyle = '#4a5590'; for (const [x, y, b, h] of [[8, 440, 98, 124], [196, 716, 98, 130], [1656, 716, 98, 130]]) c.fillRect(x, y, b, h); c.globalCompositeOperation = 'source-over'; for (const [x, y] of [[88, 407], [1872, 407]]) { const g = c.createRadialGradient(x - 9, y - 11, 3, x, y, 37); g.addColorStop(0, '#9aa1cf'); g.addColorStop(.7, '#6d74a8'); g.addColorStop(1, '#565d92'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 36.5, 0, 7); c.fill(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(853, 379, 47, 0, 7); c.fill(); }); };
  // 4 Zwei Uhr, vier Uhr
  Z(4, 'linde_w_tot', k => { const a = k.w('aus') - .1; schuhe(k); du(k, 'du13', -62, { look: [[0, 0, .2], [.45, 0, .2], [.75, .8, -.8]], kopf: [[0, 0], [.45, 0], [1.05, 34, 'io']], pitch: [[0, .2], [.45, .2], [1.05, -.55, 'io']], noblink: true });
    k.draw(c => { for (let i = 0; i < 3; i++) for (const X of [88, 1872]) { if (k.t > a + .05) return; const w = k.t * (4.6 + i) + i * 2.1 + X, x = X + Math.cos(w) * (46 + 12 * i), y = 409 + Math.sin(w * 1.37) * (34 + 9 * i), f = 5 + 3 * Math.abs(Math.sin(k.t * 34 + i)); c.fillStyle = i ? '#fff3c4' : '#ffffff'; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(x + q * f * .6, y, f, 4, q * .6, 0, 7); c.fill(); } } }); // Motten an der Laterne
    nacht(k, (k.t - a) / .18); k.text('2:00', { at: [960, 150], size: 110, t0: .1, t1: a + .3, color: '#ffe28a', style: 'pop' }); k.sfx('tick', .1, .5); k.sfx('click', a, .4); });
  Z([4, 'Um', 2], 'linde_w_becker', k => { const p = Math.max(0, Math.sin((k.t - .5) * 5)) * .05 * (k.t > .5 && k.t < 1.8); A(k, 'becker', [-.46, .1], -100, { tiefe: -.75, emo: 'neutral', look: [.9, .55], pitch: .2, arms: { L: [-.72, .52 - p, 'palm', 0, 'front', undefined, .45], R: [.62, .34 + p, 'palm', 0, 'front', undefined, .5] } }); A(k, 'du13d', [.12, -.5, .32], -110, { legs: 'sitfloor', schatten: 0, emo: [[0, 'tired'], [1, 'neutral']], look: [[0, 0, .4], [.8, 0, .4], [1, -.6, -.5]] }); mal(k, farbe(N1, N1, 1)); H.uhr(k, '4:00', .1); }, { weg: 0, cam: [[0, 960, 540, 1], [2.3, 960, 560, 1.06, 'lin']] });
  Z([4, 'Dem'], 'linde_w_tot', k => { const X = .22, Y = 1.25, s1 = k.t > .8 ? Math.sin((k.t - .8) * 10.5) : 0, leg = io(k.t / .5); // zweimal glattstreichen
    k.prop('se_decke', { welt: [X, Y, 0], s: 1.9, f: '#f1e6ff', hoch: .34 * (1 - leg), rot: 5 * (1 - leg) });
    A(k, 'becker', [X + .78, Y + .1], 176, { legs: 'kneel', lean: 2 + 10 * leg + 9 * s1, emo: 'neutral', look: [.5, .9], pitch: .35, noblink: true, arms: { L: [-.3, .42 + .12 * leg, 'palm', 0, 'front', undefined, .7 + .25 * s1], R: [-.1, .5 + .12 * leg, 'palm', 0, 'front', undefined, .72 + .28 * s1] } });
    mal(k, farbe(N1, N1, 1)); }, { fahrt: 'e6c_linde_w_decke', weg: 0, cam: [[0, 960, 560, 1.04], [2.1, 960, 570, 1.12, 'lin']] });
  // 5 Luft anhalten
  Z(5, 'linde_w_nah', k => { const d = du(k, 'du13d', -45, { emo: 'sleep', talk: 0, noblink: true }), r = d.r, [x, y] = d.head, z = Math.sin(k.t * 22) * r * .008; // dicke Backen
    k.draw(c => { const s = H.C.du13.skin, m = x + .05 * r; for (const q of [-1, 1]) shape(c, ell(m + q * r * .56 + q * z, y + .5 * r, r * .4, r * .35), s, { lw: 9, sh: false }); c.fillStyle = col(s); c.beginPath(); c.ellipse(m, y + .55 * r, r * .62, r * .25, 0, 0, 7); c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.ellipse(m + q * r * .58, y + .5 * r, r * .2, r * .14, 0, 0, 7); c.fillStyle = 'rgba(232,90,90,.4)'; c.fill(); } shape(c, ell(m, y + .52 * r, r * .07, r * .05), '#a8443a', { lw: 8, sh: false }); shape(c, ell(m + .06 * r, y + .255 * r, r * .112, r * .1), '#d99b76', { lw: 8, sh: false }); });
    mal(k, farbe(N2, N0, k.t / k.d)); mal(k, 'rgba(255,170,110,.16)', 'source-over'); k.text('6:00', { at: [270, 190], size: 170, t0: .05, t1: 1.55, color: '#ffe28a', style: 'pop' }); k.sfx('tick', .05, .5); }, { weg: .5 });
  // 6 RUMS
  Z(6, 'linde_m_totz', k => { A(k, 'du13d', [.0, -1.45, 0], 92, {}); H.rums(k, 0); H.staub(k, [-3.0, -.5], 0, { links: 1, s: 3, tiefe: -2.8 }); H.staub(k, [4.15, -.5], 0, { s: 3, tiefe: -2.8 }); }, { weg: .5 });

  // 7 Nase an der Tuer
  const D = [-.8, -.45, .3], M = [.3, -.2, .3];
  Z(7, 'linde_m_tuernz', k => { A(k, 'du13d', [-.42, -.36, .3], 28, { emo: [[0, 'sleep'], [.75, 'neutral']], talk: 0, look: [[0, 0, 0], [1.0, 0, 0], [1.3, .2, .5], [1.9, .3, -.2]], noblink: true }); }, { weg: [0, .6, 'lin'] });
  const mz = (k, blick, o = {}) => A(k, 'mattiz', M, blick, o), dd = (k, blick, o = {}) => A(k, 'du13d', D, blick, o);
  const LANG = { dims: { ...H.C.matti.dims, arm: [98, 92] } }; // Mattis Arm ist sonst kuerzer als sein Kopf
  Z([7, 'Matti'], 'linde_m_tuer', k => { mz(k, 158, { welt: [.12, -.34, .3], sp: LANG, emo: 'deadpan', look: [.3, -.4], arms: [[0, { L: [.05, .45, 'relax'], R: [.05, .5, 'relax'] }], [.5, { L: [.05, .45, 'relax'], R: [.0, -1.05, 'fist', 0, 'front', undefined, 1] }]], hold: [[0, {}], [.45, { R: { p: 'e6_fingerspalt', links: 1, under: false } }]] }); dd(k, -22, { look: [[0, .4, 0], [.8, .4, .3]] }); k.sfx('door', 0, .5); });
  Z(8, 'linde_m_tuer', k => { mz(k, -108, { ...H.KNAPP, sp: LANG, arms: { R: [.12, .55, 'relax'], L: [.5, -.95, 'fist', 0, 'front', undefined, .2] }, kopf: -14, look: [-.35, -.2] }); dd(k, 20, { look: [.3, .3] }); }, { weg: .8, cam: [1040, 500, 1.2] });
  Z(9, 'linde_m_tuern', k => { A(k, 'mamah', [-.045, 1.1, .3], -80, { emo: 'neutral', arms: 'hips' }); mz(k, 200, { welt: [.84, -.34, .3], noblink: true, look: [-.3, -.4] }); dd(k, -5, { emo: 'neutral', look: [[0, .4, -.2], [.7, .4, .4]] }); }, { weg: .3 });
  Z(10, 'linde_m_tuer', k => { nah(k, 1.72, -92, { welt: [...H.vor(k, 1.72, .1, .8), .42], talk: .55 * H.stimme(k, 'MATTI'), emo: 'neutral', look: [-.3, -.2], noblink: true }); }, { weg: [.6, 1, 'lin'], mood: 'gross' });
  const liegt = k => k.prop('se_decke', { welt: [-.95, -.24, .3], s: .85 }), d2 = (k, blick, o = {}) => { liegt(k); return A(k, 'du13', D, blick, o); }; // Decke rutscht herunter
  const nah = (k, d, blick, o) => A(k, 'mattiz', [...H.vor(k, d, .1, .8), .3], blick, { schatten: 0, ...o }); // Matti allein, dicht vor der Kamera
  const zug = k => k.w('Schnur') - .2;
  Z(11, 'linde_m_tuern', k => { mz(k, 200, { look: [-.3, -.4] }); d2(k, -30, { arms: H.SCHNUR(zug(k), 'L'), noblink: true, look: [.4, .3], emo: 'neutral' }); }, { weg: [.3, .9, 'lin'] });
  Z([11, 'Er'], 'linde_m_tuer', k => { mz(k, -125, { arms: [[0, 'down'], [.3, 'crossed']], emo: 'deadpan', look: [[0, -.3, -.3], [.9, .3, -.5]], noblink: true }); d2(k, 20, { look: [.3, .3] }); }, { weg: .2 });
  Z(12, 'linde_m_tuer', k => { nah(k, 2.2, -88, { arms: 'crossed', emo: 'deadpan', look: [-.3, -.1], noblink: true, pitch: [[0, 0], [.1, .3], [.6, .3], [.9, 0]] }); A(k, 'du13', [...H.vor(k, 1.25, -.74, .8), .1], 72, { schatten: 0, weich: 3 }); }, { weg: [.7, .95, 'lin'], cam: [1000, 520, 1.12] });
  // 13, 14 auf der Stufe
  const stufe = (k, du, ma) => { liegt(k); H.sitzt(k, 'mattiz', 'stufe4', -72, { talk: .55 * H.stimme(k, 'MATTI'), ...ma }); H.sitzt(k, 'du13', 'stufe2>stufe3@.55', -80, { ...du }); };
  Z(13, 'linde_m_tuer', k => { stufe(k, { look: [.4, .3], emo: 'neutral' }, { look: [[0, -.5, -.4], [1.35, -.5, -.4], [1.7, 0, .3]], emo: 'neutral' }); }, { mood: 'ruhig', weg: [.1, .8, 'lin'] });
  Z(14, 'linde_m_tuer', k => { stufe(k, { look: [.5, .2] }, { arms: H.BEIDE(.5, .7), hold: { L: { p: 'e6_holzlaster', s: .8, rot: 7 * Math.sin(k.t * 2.1), under: false } }, emo: 'neutral', look: [[0, .7, -.1], [2, .7, -.1], [2.3, .1, .7]], noblink: true }); }, { weg: .5, cam: [1200, 660, 1.2] });
};
