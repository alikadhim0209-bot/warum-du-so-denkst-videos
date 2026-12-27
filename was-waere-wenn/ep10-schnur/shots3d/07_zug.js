// Kapitel 07 - Zug. Ein Mann verspricht anzurufen; nach hundert Metern faehrt der Zug ohne ihn weiter. Teil B.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 7), { Z, A } = H, B = require('./_teil_b')(T, H), { shape, line, rr, ell, col, clamp } = T;
  const JU = [-4.22, -1.0], DU = [-2.95, -.9], FR = [.5, .4], lerp = B.lerp;
  const EIS = { L: [.18, .93, 'relax'], R: [-.05, .3, 'grip', 0, 'front', undefined, .7] };
  // Anzeigetafel: fuenf Zeilen, hinter jedem Zug dasselbe lange Wort; klappert bis t0 + 1
  const tafel = (k, t0 = -9) => B.flaeche(k, [-1.6, -.3, 2.7], [1, 0, 0], [0, 0, 1], c => { for (let i = 0; i < 4; i++) { const y = -96 + i * 64, u = (k.t - t0) / .13 - i, auf = u > 0 && u < 4 ? Math.abs(Math.cos(u * Math.PI)) : 1; B.fl(c, rr(-390, y - 13, 56, 9, 3), '#fff3c8'); B.fl(c, rr(-318, y - 13, 56, 9, 3), '#fff3c8'); B.fl(c, rr(-235, y - 24, 190 - (i * 53) % 70, 32, 6), '#fff3c8'); B.fl(c, rr(-20, y - 8 - 20 * auf, 400, 40 * auf, 6), '#ffd23e'); } });
  const uhr = (k, m) => H.uhr(k, 16, m, { welt: [-3.6, -.52, 2.8], r: .4, tiefe: -.6 });
  const zweie = (k, d = {}, j = {}) => { const J = A(k, 'jule12', JU, 0, { hold: { L: H.halt('jule12', 'e10_eis', { f: '#ffe3a0' }), R: H.halt('jule12', 'e10_stoppuhr') }, arms: { R: [.0, .52, 'grip', 0, 'front', undefined, .75], L: [.05, .34, 'grip', 0, 'front', undefined, .7] }, ...j }), Du = H.du(k, DU, 180, { hold: { L: H.halt('du12', 'e10_eis') }, arms: { R: [.18, .93, 'relax'], L: [.05, .34, 'grip', 0, 'front', undefined, .7] }, ...d }); return { J, Du }; };
  const frau = (k, o = {}) => A(k, 'zugfrau', [-1.0, .85], 35, { ...o });
  const blau = (k, m, f, o = {}) => H.schnur(k, [m, 'rechts'], [f, 'rechts'], { farbe: 'blau', dick: 1, schatten: 0, ...o });
  const mann = (k, dx, o = {}) => { const s = k.p3(.5 + dx, 2.1, .84).y; return B.oben(k, s, () => H.fenster(k, 'zugmann', [.5 + dx, 1.95, 1.22], -115, { tiefe: -.7, ...o })); };

  const warten = k => { A(k, 'zugfrau', FR, 180, { look: [0, -.6] }); A(k, 'reisender', [2.0, -1.15], 165, { look: [0, -.7], emo: 'neutral' }); };
  Z('1', 'BH.t_tot', k => {
    k.sfx('flap', .1, .35); tafel(k, .15); uhr(k, 4);
    warten(k);
  }, { mood: 'neugierig' });

  H.bild('1.voraussichtlich', k => { for (let i = 0; i < 4; i++) k.sfx('click', .08 + i * .22, .3); H.voll(k, 'e10_anzeige', { klapp: .05, s: [[0, 1], [2, 1.04, 'lin']] }); }, { grund: 'blau' });

  Z('1.Die', 'BH.t_tot', k => {
    tafel(k); uhr(k, 4); warten(k);
    A(k, 'schaffner', [[0, -3.7, -2.6], ['1.keine', -2.75, -2.6, 'lin']], [[0, 0], ['1.keine', 0], ['1.keine+.45', -105]], { legs: [[0, 'walk'], ['1.keine', 'stand']], arms: [[0, 'walk'], ['1.keine', { L: [.72, -.12, 'open', 0, 'front', undefined, .2], R: [.72, -.12, 'open', 0, 'front', undefined, .2] }]], emo: [[0, 'neutral'], ['1.keine', 'proud']], noblink: true, front: (c, i) => { for (const a of [i.aL, i.aR]) { if (!a || /^hinten/.test(a.eb)) continue; const p = v => [lerp(a.k[0], a.h[0], v), lerp(a.k[1], a.h[1], v)], w = i.B.aw * .72; line(c, [p(.42), p(.96)], w + 13); line(c, [p(.42), p(1.03)], w, '#f0c9a8'); } } });
  }, { weg: .8, cam: [800, 575, 1.05] });

  Z('2', 'BH.t_paar', k => {
    B.zug(k, 0); const m = mann(k, 0, { emo: 'smile', lean: [[0, 0], [.7, 5]], arms: { L: [.2, .3, 'relax', 0, 'front', undefined, .6], R: [.2, .3, 'relax', 0, 'front', undefined, .6] } }); frau(k, { blick: 100, arms: { L: [.05, .45, 'grip', 0, 'front', undefined, .5], R: [.18, .9, 'relax'] } }); void m;
  });

  Z('2.verspricht', 'BH.t_paar', k => {
    B.zug(k, 0); mann(k, 0, { emo: 'smile', kopf: [[0, 0], [.35, 7], [.8, 0]], arms: { L: [.35, .1, 'open', 0, 'front', undefined, .6], R: [.2, .3, 'relax', 0, 'front', undefined, .6] } });
  }, { cam: [[0, 1010, 500, 1.95], [2, 1010, 490, 2.1, 'lin']] });
  // Knoten bei ihm, Schlaufe bei ihr: hier wird aus dem Versprechen die Schnur
  H.bild('2.dass', k => { const z = H.zupp(k, '2.anruft', { wort: 0 }); H.handgelenk(k, { wer: 'zugmann', wer2: 'zugfrau', ran: 1, schnuere: [{ farbe: 'blau', dick: 1, zug: .1, ende: 'knoten', t0: z.t0 }], ende2: 'schlaufe', ort: 'bahnhof' }); }, { cam: [[0, 960, 540, 1.02], [2, 960, 540, 1.06, 'lin']] });

  Z('2.Der', 'BH.t_paar', k => {
    k.sfx('horn', .05, .3); k.sfx('engine', .3, .3); const dx = k.kf([[0, 0], [.2, 0], [Math.max(1.1, k.d), 1.9, 'in']]); B.zug(k, dx);
    const m = mann(k, dx, { emo: 'smile', arms: { L: [.72, -.3, 'open', 1, 'front', undefined, .3], R: [.2, .3, 'relax', 0, 'front', undefined, .6] } }), f = frau(k, { blick: 60, emo: 'smile', arms: { R: [.2, .9, 'relax'], L: [.7, -.45, 'open', 1, 'front', undefined, .2] } });
    blau(k, m, f, { zug: .1 });
  }, { weg: .6 });

  const seite = (k, x) => k.draw(c => { const q = (a, z) => { const p = k.p3(x + a, .8, z); return [p.x, p.y]; }, f = (a, b, u, o, farbe, lw) => { const L = [q(a, o), q(b, o), q(b, u), q(a, u)]; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = col(farbe); c.fill(); if (lw) { c.lineWidth = lw; c.lineJoin = 'round'; c.strokeStyle = col(T.INK); c.stroke(); } };
    f(0, 24, .02, 2.5, '#3f7a93', 4); f(0, 24, .72, .86, '#d9cdb2'); for (let i = 0; i < 6; i++) f(1.2 + i * 3.8, 3.8 + i * 3.8, 1.05, 2.0, i ? '#6a7f94' : '#2f3350', 2.5); });
  Z('3', 'BH.t_fern', k => {
    k.sfx('engine', .05, .22); H.einblend(k, '100 m', '3.hundert');
    const x = k.kf([[0, 17], [Math.max(1, k.d), 34, 'lin']]);
    seite(k, x);
    k.prop('e10b_zugende', { welt: [x, 2.18, -.8], schatten: 0, weit: 2, gross: 4, mann: 0 });
    H.schnur(k, [8.6, .75, .72], [x + 2.6, .7, 1.3], { farbe: 'blau', dick: 1, dickE: .6, zug: [[0, .35], ['3.Metern', .97]], enden: ['leer', 'leer'], boden: 0, vorn: 1 });
  }, { weg: .5, cam: [815, 455, 1.19] });

  // Er bleibt in der Luft stehen, der Sitz faehrt weg
  const abteil = (k, dx, o = {}) => { H.voll(k, 'e10_abteil', { teil: 'hinten', v: 1 }); H.voll(k, 'e10_abteil', { teil: 'sitz', dx, v: 1, x: 900 });
    const r = A(k, 'zugmann', undefined, undefined, { at: [900, 985, 330], dreh: 70, legs: 'sit', seat: H.sitzhoehe('zugmann', .46), schatten: 0, shadow: 0, arms: { L: [.1, .02, 'open', 0, 'front', undefined, -.95], R: [.0, .6, 'relax', 0, 'mid', undefined, .6] }, ...o }); return r; };
  H.bild('3.bleibt', k => {
    k.sfx('creak', .1, .35); const m = abteil(k, k.kf([[0, 0], [.18, 0], [1.1, 1500, 'in']]), { emo: [[0, 'neutral'], [.35, 'curious']], talk: false });
    H.schnur(k, [m, 'rechts'], ['links', 800], { farbe: 'blau', dick: 1, zug: 1 }); H.voll(k, 'e10_abteil', { teil: 'vorn' });
  }, { mood: 'pause' });
  H.bild('3.Der#2', k => {
    H.voll(k, 'e10_abteil', { teil: 'hinten', v: 1 }); const x = k.kf([[0, -60], [Math.max(1.2, k.d + .1), 1720, 'lin']]);
    { const c = k.ctx; c.save(); c.translate(x, 0); c.scale(.8, .8); c.translate(-960, 200); H.voll(k, 'e10_abteil', { teil: 'sitz' }); c.restore(); }
    A(k, 'kaffeefrau', undefined, undefined, { at: [x + 10, 1000, 270], dreh: 35, kopf: -10, legs: 'sit', seat: H.sitzhoehe('kaffeefrau', .6), shadow: 0, emo: 'smile', hold: { R: H.halt('kaffeefrau', 'e10_kaffeebecher') }, arms: { R: [.12, .4, 'grip', 0, 'front', undefined, .6], L: [.62, -.2, 'open', .6, 'mid', undefined, .1] } });
    const m = A(k, 'zugmann', undefined, undefined, { at: [900, 985, 330], dreh: 70, kopf: [[0, -40], [.3, -40], [1.0, 20]], legs: 'sit', seat: H.sitzhoehe('zugmann', .46), shadow: 0, emo: 'deadpan', noblink: true, arms: { L: [.1, .02, 'open', 0, 'front', undefined, -.95], R: [.0, .6, 'relax', 0, 'mid', undefined, .6] } });
    H.schnur(k, [m, 'rechts'], ['links', 800], { farbe: 'blau', dick: 1, zug: 1 }); H.voll(k, 'e10_abteil', { teil: 'vorn' });
  });

  H.bild('4', k => { for (const v of [.25, .5, .75]) k.sfx('door', v * k.d, .3); H.voll(k, 'e10_zugschnitt', { u: [[0, 1.14], [Math.max(1, k.d), .12, 'lin']] }); k.draw(c => H.strang(c, [[-80, 512], [400, 506 + Math.sin(k.t * 80) * 2], [712, 500 + Math.sin(k.t * 6) * 6]], { farbe: 'blau', dick: 1, w: 13 })); });
  // Letzte Scheibe: der Mann als Figur dahinter, breitgedrueckt; nick 0..1 = Nase aufs Handy
  const heck = (k, o = {}) => { const c = k.ctx, n = o.nick || 0; H.voll(k, 'e10b_heck', {}); c.save(); c.translate(940, 0); c.scale(1.17, .97); c.translate(-940, 0);
    const m = A(k, 'zugmann', undefined, undefined, { at: [940, 1960, 1010], dreh: 0, shadow: 0, emo: 'deadpan', noblink: true, talk: false, look: [o.wahl ? .3 : 0, 0], arms: { L: [.62, .1, 'open', 0, 'front', undefined, .3], R: [.5, .3, 'relax', 0, 'front', undefined, .4] } }); c.restore();
    const kx = 940, ky = m.head[1] + n * 14;
    k.draw(c => { const q = c.createRadialGradient(kx, ky + 40, 40, kx, ky + 40, 420); for (const d of [-1, 1]) { c.beginPath(); c.ellipse(kx + d * 205, ky + 105, 98, 78, 0, 0, 7); c.fillStyle = 'rgba(255,214,190,.75)'; c.fill(); c.lineWidth = 6; c.strokeStyle = 'rgba(190,110,80,.55)'; c.stroke(); } q.addColorStop(0, 'rgba(240,248,255,.22)'); q.addColorStop(1, 'rgba(240,248,255,0)'); c.fillStyle = q; c.fillRect(400, 100, 1100, 700); });
    if (o.wahl) k.draw(c => { c.save(); c.translate(1376, 500 + n * 5); c.rotate(.1); c.scale(3.2, 3.6); T.P.draw(c, 'e10_handyklein', { hinten: 1 }); c.restore(); for (let i = 0; i < 4; i++) shape(c, rr(1306, 430 + i * 42 + n * 5, 92, 44, 22), '#e8b48c', { lw: 8, shW: 8 }); }); // Telefon am Ohr
    else k.draw(c => { c.save(); c.translate(1335, 690); c.rotate(.2); c.scale(3, 3); T.P.draw(c, 'e10_handyklein', { hinten: 1 }); c.restore(); for (let i = 0; i < 4; i++) shape(c, rr(1375 - i * 7, 630 + i * 38, 74, 40, 20), '#e8b48c', { lw: 7, shW: 8 }); });
    H.voll(k, 'e10b_heck', { teil: 'vorn' }); return m; };
  H.bild('4.klebt', k => { k.sfx('splat', .05, .25); heck(k); }, { cam: [[0, 960, 540, 1.14], [.14, 960, 540, 1.0], [3, 960, 540, 1.05, 'lin']] });

  // Die Frau haelt sich waagerecht an der Fahrplansaeule fest
  const haelt = (k, o = {}) => { const f = H.fliegt(k, 'zugfrau', [2.52, .1, 1.42], { koerper: 'rechts', arm: 'einer', emo: 'deadpan', noblink: true, ...o }); return f; };
  const leser = (k, o = {}) => A(k, 'reisender', [1.3, .05], -12, { look: [.3, 0], arms: { L: [-.1, .5, 'relax', 0, 'front', undefined, .5], R: [-.1, .5, 'relax', 0, 'front', undefined, .5] }, ...o });
  Z('4.Auf', 'BH.t_saeule', k => {
    k.sfx('streng', .1, .3); const f = haelt(k); H.schnur(k, 'rechts', [f, 'links'], { farbe: 'blau', dick: 1, zug: 1, vorn: 1 });
  }, { weg: .5 });
  Z('4.Fahrplan', 'BH.t_saeule', k => {
    const f = haelt(k); leser(k, { look: [[0, .3, -.4], [1.2, .3, .5, 'lin']], emo: 'neutral' }); H.schnur(k, 'rechts', [f, 'links'], { farbe: 'blau', dick: 1, zug: 1, vorn: 1 });
  }, { weg: .5, cam: [1000, 530, 1.12] });

  H.bild('5', k => { k.sfx('click', .2, .3); k.sfx('click', .6, .3); heck(k, { wahl: 1 }); }, { cam: [[0, 990, 500, 1.14], [2, 1000, 500, 1.2, 'lin']] });
  Z('5.Fensterplatz', 'BH.t_fern', k => {
    const x = k.kf([[0, 38], [Math.max(1.2, k.d), 41, 'lin']]); seite(k, x); k.prop('e10b_zugende', { welt: [x, 2.18, -.8], schatten: 0, weit: 2, gross: 4 }); H.schnur(k, [8.6, .75, .95], [x - .1, 1.45, .95], { farbe: 'blau', dick: 1, dickE: .55, zug: 1, enden: ['leer', 'leer'], boden: null });
  }, { weg: .5, cam: [[0, 815, 470, 1.19], [2, 850, 480, 1.3, 'lin']] });

  Z('6', 'BH.t_saeule', k => {
    const f = A(k, 'zugfrau', [2.95, -.05], -60, { emo: 'neutral', arms: { L: [.42, -.4, 'phone', 0, 'front', undefined, .1], R: [.2, .85, 'relax'] }, hold: { L: H.halt('zugfrau', 'e10_handyklein', { s: 1.9, y: -14, hinten: 1 }) } }); H.schnur(k, 'rechts', [f, 'rechts'], { farbe: 'blau', dick: 1, zug: .2, schatten: 0, ...H.flutsch(k, '6.Flutsch+.1') });
  }, { weg: .5, cam: [1060, 540, 1.1] });

  Z('7', 'BH.t_zwei', k => { zweie(k, { emo: 'neutral' }, { emo: 'deadpan', pitch: .3, look: [0, .6] }); }, { mood: 'gemuetlich' });
  Z('7.Warum', 'BH.t_zwei', k => { zweie(k, { emo: 'deadpan' }, { blick: -35, emo: 'confused', tilt: [[0, 0], [.5, 5]] }); }, { weg: .5, cam: [820, 500, 1.15] });
  Z('8', 'BH.t_zwei', k => { zweie(k, { blick: 215, emo: 'smug', kopf: [[0, 0], [.35, 14], [.7, -12], [1.05, 10], [1.4, 0]] }, { emo: 'deadpan' }); }, { weg: .8, cam: [1080, 480, 1.2] });
  H.bild('9', k => { H.handgelenke(k, { n: 1, wer: 'du', eis: 1 }); }, { grund: 'holz' });
  Z('9.deinen', 'BH.t_zwei', k => { k.sfx('munch', .85, .2); const E = v => [v ? .02 : .05, v ? .1 : .34, 'grip', 0, 'front', undefined, v ? .62 : .7];
    zweie(k, { emo: 'deadpan', noblink: true, pitch: [[0, 0], [.55, 0], [.85, .75]], look: [-.2, .5], schnuere: { faden: { nach: [-2.8, -.72, .5] } }, blick: 208, arms: [[0, { R: [.18, .93, 'relax'], L: E(0) }], [.15, { R: [.0, .62, 'fist', 0, 'back', undefined, -.7], L: E(0) }], [.6, { R: [.0, .62, 'fist', 0, 'back', undefined, -.7], L: E(1) }]] }, { emo: 'deadpan', look: [.7, 1], pitch: .5, kopf: 8, noblink: true }); }, { weg: .5 });
};
