// Folge 6, Kapitel 7 "stadion": Donnerstag 6:00 leeres Stadion, 9:30 Schule, 20:30 Flutlicht. Plan: REGIE.md, 07.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A } = H, { P, shape, line, rr, ell, poly, col, clamp, rnd, INK } = T;
  const S_ = Math.sin, RELAX = [.18, .93, 'relax'];

  // ---------- eigene Requisiten ----------
  P.reg('sta_uhr', c => { shape(c, rr(-15, -30, 30, 60, 6), '#7a2f5a', { lw: 5, sh: false }); shape(c, ell(0, 0, 21, 21), '#fff0d8', { lw: 6, sh: false }); line(c, [[0, 0], [0, -12]], 4); line(c, [[0, 0], [9, 3]], 4); });
  P.reg('sta_stecker', c => { line(c, [[0, 14], [-4, 60]], 18); line(c, [[0, 14], [-4, 60]], 8, '#33344e'); shape(c, rr(-20, -20, 40, 40, 12), '#33344e', { lw: 6, sh: false }); });
  P.reg('sta_mappe', (c, o) => { // Federtasche, offen; kuli | stift: 0..1 steckt drin
    shape(c, rr(-150, -74, 300, 74, 26), '#7a3f52', { lw: 8, sh: false });
    for (const [n, x, u] of [['e6_kuli', -62, o.kuli], ['e6_bleistift', 0, o.stift]]) if (u) { c.save(); c.translate(x, -70 - 40 * (1 - u)); c.rotate(.12); P.draw(c, n, {}, 0); c.restore(); }
    shape(c, rr(-156, -58, 312, 60, 22), '#a3586e', { lw: 8, shW: 16 }); line(c, [[-138, -46], [138, -46]], 6, '#e2ab3c'); });
  P.reg('sta_bustuer', c => { // offene Bustuer mit Trittstufen, Masse wie die Tuer in e6_bus
    shape(c, rr(1120, -1080, 330, 890, 24), '#3a2f4a', { lw: 11, sh: false }); shape(c, rr(1140, -330, 290, 60, 6), '#8a93a8', { lw: 7, sh: false }); shape(c, rr(1140, -262, 290, 66, 6), '#aeb6c6', { lw: 7, sh: false }); line(c, [[1400, -900], [1400, -420]], 22); line(c, [[1400, -900], [1400, -420]], 12, '#ffd23e'); });

  // richtige Uhrzeit auf die gebaute Uhr: Zifferblattmitte neu, zwei Zeiger; m Mitte, rx/oz Punkte rechts und oben am Rand
  const zeit = (k, m, rx, oz, h, min, f = '#fffaf0', rad = 80) => k.draw(c => { const a = k.p3(...m), b = k.p3(...rx), d = k.p3(...oz); c.save(); c.transform((b.x - a.x) / 100, (b.y - a.y) / 100, (a.x - d.x) / 100, (a.y - d.y) / 100, a.x, a.y); c.fillStyle = f; c.beginPath(); c.arc(0, 0, rad, 0, 7); c.fill(); for (const [w, l, d2] of [[(h % 12 + min / 60) / 12, 42, 11], [min / 60, 60, 8]]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(S_(w * 2 * Math.PI) * l, -Math.cos(w * 2 * Math.PI) * l); c.lineWidth = d2; c.lineCap = 'round'; c.strokeStyle = '#33344e'; c.stroke(); } c.restore(); });
  const KLASSENUHR = k => zeit(k, [2.585, 3.42, 2.72], [2.825, 3.42, 2.72], [2.585, 3.42, 2.96], 9, 31, '#fbdfb9', 62), STADIONUHR = (k, m) => zeit(k, [-21.96, 41.912, 24.875], [-21.245, 42.14, 24.875], [-21.96, 41.912, 25.625], 20, m, '#ffffff', 86);
  const donnerstag = k => k.draw(c => { const a = k.p3(-2.47, 3.255, 2.06), b = k.p3(-2.373, 3.279, 2.06), d = k.p3(-2.47, 3.255, 2.16); c.save(); c.transform((b.x - a.x) / 100, (b.y - a.y) / 100, (a.x - d.x) / 100, (a.y - d.y) / 100, a.x, a.y); c.fillStyle = '#2f6c49'; c.fillRect(-160, -100, 320, 200); c.fillStyle = '#8fc3d6'; c.font = '170px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Do', 0, 0); c.restore(); }); // gebaute Tafel sagt Mo
  // ---------- Stadion ----------
  // Klingelschild fuellt die Anzeigetafel: Bild auf die vier Ecken der Tafel (Tele, daher genuegt eine schiefe Abbildung)
  const tafel = (k, u = 1, hell = 1) => k.draw(c => {
    const [a, b, d] = ['tafel_ol', 'tafel_or', 'tafel_ul'].map(n => k.p3(n)); if (u <= 0) return;
    c.transform((b.x - a.x) / 1600, (b.y - a.y) / 1600, (d.x - a.x) / 700, (d.y - a.y) / 700, a.x, a.y);
    c.beginPath(); c.rect(22, 22, 1556, 656); c.clip(); c.fillStyle = '#1b1f3a'; c.fillRect(0, 0, 1600, 700);
    c.save(); c.beginPath(); c.rect(0, 0, 1600 * u, 700); c.clip(); c.translate(800, 350); c.scale(4.3, 4.3); P.draw(c, 'e6_klingelschild', {}, 0); c.restore();
    c.fillStyle = 'rgba(27,31,58,.16)'; for (let y = 22; y < 680; y += 14) c.fillRect(0, y, 1600, 3); for (let x = 22; x < 1580; x += 14) c.fillRect(x, 0, 3, 700);
    if (hell < 1) { c.fillStyle = `rgba(11,10,20,${1 - hell})`; c.fillRect(0, 0, 1600, 700); }
  });
  // Blitzlichter auf den Raengen; felder: [x, y, w, h]
  const blitze = (k, felder, n = 16, r = 9) => k.draw((c, t) => { for (let i = 0; i < n; i++) { const p = .5 + rnd(i) * .9, z = Math.floor((t + rnd(i + 40) * 3) / p), u = ((t + rnd(i + 40) * 3) / p) % 1; if (u > .16) continue; const f = felder[Math.floor(rnd(i * 7 + z * 3) * felder.length)], x = f[0] + rnd(i + z * 13) * f[2], y = f[1] + rnd(i * 3 + z * 17) * f[3], g = c.createRadialGradient(x, y, 0, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); } });
  // Welle: Spalten der Raenge werden kurz hoeher (die Leute stehen auf). baender: [x0, x1, oben, unten] oder oben/unten als Funktion von x
  const welle = (k, baender, zeiten, d = .95, amp = 58) => k.draw((c, t) => { const im = k.q3 && k.q3.bild; if (!im || k.rec) return; const W = 10; for (const t0 of zeiten) { const u = (t - t0) / d; if (u <= 0 || u >= 1) continue; const m = -260 + u * 2440; for (const [x0, x1, oben, unten, f = 1] of baender) for (let x = Math.max(x0, Math.floor((m - 240) / W) * W); x < Math.min(x1, m + 240); x += W) { const h = Math.pow(Math.cos(clamp((x - m) / 240, -1, 1) * Math.PI / 2), 2) * amp * f * (.88 + .24 * rnd(x)), a = oben(x), b = unten(x); if (h < 1) continue; c.drawImage(im, x, a, W + 1, b - a, x, a - h, W + 1, b - a); c.fillStyle = `rgba(255,240,190,${.24 * h / amp / f})`; c.fillRect(x, a - h, W, b - a); } } });
  const ring = (x0, y0, a, b, w0, w1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const w = (w0 + (w1 - w0) * i / n) * Math.PI / 180; return [x0 + Math.cos(w) * a, y0 + S_(w) * b]; });
  // Spieler laeuft auf einem Bogen um das Haus
  const laeufer = (k, n, w0, w1, a, b, d, o = {}) => { const p = ring(.6, 3.5, a, b, w0, w1), m = p.length - 1; return A(k, n, p.map((q, i) => [d * i / m, q[0], q[1], ...(i ? ['lin'] : [])]), p.map((q, i) => { const e = p[Math.min(m, i + 1)], f = p[Math.min(m - 1, i)]; return [d * i / m, richtung(f, e, i, p)]; }), { legs: 'run', arms: 'run', noblink: true, ...o }); };
  const richtung = (f, e, i, p) => { let w = 0, v = null; for (let j = 0; j <= Math.min(i, p.length - 2); j++) { let q = Math.atan2(p[j + 1][1] - p[j][1], p[j + 1][0] - p[j][0]) * 180 / Math.PI; if (v !== null) { while (q - v > 180) q -= 360; while (q - v < -180) q += 360; } v = w = q; } return w; };

  // ================= Donnerstag, 6:00 =================
  const putzt = (t, v = 1) => ({ L: RELAX, R: [.12 + S_(t * 15) * .05 * v, -.3, 'grip', 0, 'front', undefined, .62] });
  const BUERSTE = { R: { p: 'e6_zahnbuerste', schaum: 1, rot: -80, x: -30, y: -4, under: false } };
  const kueche = (k, o = {}) => { // Vorhang, Matti auf der Arbeitsplatte, DU
    k.prop('e6_vorhang', { welt: [.1, 2.26, 1.69], auf: o.auf || 0 });
    A(k, 'matti', [1.0, 1.98, .5], -150, { legs: 'sit', seat: H.sitz('matti', .42), dangle: 1, swing: .5, arms: 'lap', look: [-.5, .1], ...o.matti });
    return A(k, 'du13p', o.ort || [-.12, 1.3], o.blick === undefined ? -52 : o.blick, { arms: putzt(k.t), hold: BUERSTE, emo: 'tired', look: [.2, .1], ...o.du });
  };
  Z(1, 'kueche_st_fen', k => { H.uhr(k, '6:00', .15); kueche(k); }, { mood: 'neugierig' });
  Z([1, 'Rums'], 'kueche_st_fen', k => { H.rums(k, .06); const h = k.kf(H.huepf(.06, .05)); kueche(k, { du: { dy: -h * 500, noblink: true }, matti: { dy: -h * 700, noblink: true } }); }, { cam: [1040, 500, 1.17] });
  Z([1, 'gehst'], 'kueche_st_fen', k => {
    const z = k.w('Fenster') - .55; k.sfx('swish', z, .4);
    kueche(k, { auf: [[0, 0], [z, 0], [z + .45, 1, 'out']], ort: [[0, -.3, 1.05], [.75, -.42, 1.42, 'lin']], blick: [[0, 40], [.7, 72]], matti: { blick: [[z + .3, -150], [z + 1, -205]], look: [-.4, 0] },
      du: { legs: [[0, 'walk'], [.75, 'stand']], hold: BUERSTE, arms: [[0, putzt(0, 0)], [z - .3, { L: [.55, -.95, 'grip', 0, 'front', undefined, .95], R: [.12, -.3, 'grip', 0, 'front', undefined, .62] }], [z + .45, { L: [.2, .9, 'relax'], R: [.12, -.3, 'grip', 0, 'front', undefined, .62] }]] } });
  }, { cam: [1010, 500, 1.08] });
  Z([1, 'Davor'], 'stadion_m_weit', k => { k.sfx('wind', 0, .3); A(k, 'du13p', 'kueche', -90, { arms: 'down', noblink: true }); for (const i of [0, 1, 2]) k.prop('pigeon', { at: [330 + i * 74 + k.t * 105, [300, 262, 340][i] - k.t * 14, 66], fly: 1, seed: i }); });

  const mamafenster = (k, o = {}) => A(k, 'mama', 'kueche', -100, { emo: 'smile', ...o });
  const ZEIGT = { L: RELAX, R: [.86, .12, 'palm', 0, 'front', undefined, .45] };
  Z(2, 'stadion_m_halb', k => mamafenster(k, { blick: undefined, arms: [[0, H.EXPOSE], [.5, ZEIGT]], look: [[0, 0, 0], [.5, 0, 0], [.9, .8, -.1]] }), { cam: [1190, 560, 1.2] });
  Z([2, 'Mit'], 'stadion_m_tot', k => { const n = k.w('Sitz') + .25; mamafenster(k, { arms: H.EXPOSE, look: [.5, 0], pitch: [[0, 0], [n, 0], [n + .2, .3], [n + .45, 0]], noblink: true }); });

  // Lieferschein klebt mit der Unterkante an der Rollrasennaht, die obere Ecke flattert
  const schein = k => k.draw((c, t) => {
    const w = .34, x = 2.62, y = -1.62, f = .2 + S_(t * 7) * .012 + S_(t * 11) * .008, Q = z => [k.p3(x, y, .02), k.p3(x + w, y + .12, .02), k.p3(x - .1, y + .36, z)];
    const mal = (z, fn) => { const [u, v, o] = Q(z); c.save(); c.transform((v.x - u.x) / 128, (v.y - u.y) / 128, (u.x - o.x) / 180, (u.y - o.y) / 180, o.x, o.y); c.translate(64, 90); fn(); c.restore(); };
    mal(.02, () => { c.fillStyle = 'rgba(6,32,34,.42)'; c.fillRect(-58, -92, 134, 186); }); mal(f, () => P.draw(c, 'e6_lieferschein', {}, 0));
  });
  const mattikniet = (k, o = {}) => A(k, 'matti', [3.24, -.42], -40, { legs: 'kneel', emo: 'neutral', ...o });
  Z(3, 'stadion_m_spur', k => { k.sfx('paper', .3, .3); schein(k); }, { weg: [0, .8, 'lin'] });
  Z([3, 'Daneben'], 'stadion_m_spur', k => {
    schein(k); mattikniet(k, { look: [.6, .9], pitch: .5, arms: { L: [.1, .5, 'grip', 0, 'front', undefined, .5], R: [.42, .98, 'fist', 0, 'front', undefined, .6] }, lean: 8, hold: { L: { p: 'e6_holzlaster', s: .8, y: 16 }, R: { p: 'e6_fingerspalt', under: false } } });
  }, { weg: [.55, .9, 'lin'] });
  Z(4, 'stadion_m_spur', k => mattikniet(k, { ...H.KNAPP, blick: undefined }), { weg: .7, cam: [1240, 480, 1.2] });

  // ================= Schulweg =================
  Z(5, 'stadion_m_halb', k => {
    H.km(k, 212, .15); k.sfx('engine', k.d - .6, .3); const b = k.d - .7;
    A(k, 'matti', [.75, -2.3], -62, { sp: { backpack: '#ffcf4a' }, look: [[0, .1, -.5], [b, .1, -.5], [b + .3, .9, 0]], arms: 'down' });
    A(k, 'du13sr', [-.1, -2.2], -70, { look: [[0, .1, -.6], [b, .1, -.6], [b + .3, .9, 0]], arms: 'down' });
  }, { weg: [0, .5, 'lin'] });
  Z([5, 'Der'], 'stadion_m_halb', k => {
    k.sfx('engine', 0, .5); const u = .5, d = 7, v = s => H.vor(k, d, s, u), w = s => H.vor(k, 6.2, s, u), geh = (n, s, o = {}) => A(k, n, [[0, ...w(s)], [k.d, ...w(s + .5), 'lin']], -34, { legs: 'walk', arms: 'walk', ...o });
    k.prop('e6_mannschaftsbus', { welt: v(1.9), flip: 1, fahrer: 'busfahrer', leute: ['weiss2', 'rot3', 'weiss4', 'rot5', 'weiss1'] });
    k.prop('sta_bustuer', { welt: v(1.9), flip: 1, tiefe: -.03, weit: 4.8, gross: 3.4, schatten: 0 });
    A(k, 'rot1', [...H.vor(k, 6.7, -1.3, u), .3], 30, { legs: 'walk', freq: 1.4, arms: 'walk' });
    geh('rot4', -4.1); geh('matti', -3.3, { sp: { backpack: '#ffcf4a' }, look: [.3, -.6] }); geh('du13sr', -2.45);
  }, { weg: .5 });

  // ================= Schule, 9:30 =================
  const FORM = { L: { p: 'e6_klemmbrett', y: -20, s: 1.05 }, R: { p: 'e6_kuli', rot: 28, y: -4, under: false } };
  const SCHREIB = { L: [-.05, .4, 'grip', 0, 'front', undefined, .6], R: [-.3, .32, 'grip', 0, 'front', undefined, .72] };
  P.reg('sta_pult', c => { shape(c, rr(-560, 0, 1120, 46, 10), '#c9783c', { lw: 9, shW: 14 }); shape(c, rr(-530, 46, 1060, 300, 6), '#b0632f', { lw: 9, shW: 30 }); });
  const pult = (k, fn) => { const w = { welt: [.42, 2.3, 0], schatten: 0, weit: 1.6 }; k.prop('sta_pult', { ...w, hoch: .92 }); if (fn) fn((n, dx, o = {}) => k.prop(n, { welt: [.42 + dx * .87, 2.24 + dx * .48, 0], hoch: .92, schatten: 0, s: .62, ...o })); };
  const stoll = (k, o = {}) => A(k, 'stoll', [.2, 2.72], -80, { emo: 'deadpan', arms: SCHREIB, hold: FORM, look: [-.2, .1], ...o });
  const dusteht = (k, ort, blick, o = {}) => A(k, 'du13f', ort, blick, { ...o });
  const INMAPPE = { L: SCHREIB.L, R: [.62, .42, 'grip', 0, 'front', undefined, .5] }, HOCH = { L: SCHREIB.L, R: [.62, -.12, 'grip', 0, 'front', undefined, .55] };
  Z(6, 'klasse_e2t2', k => { k.sfx('click', .12, .5); donnerstag(k); stoll(k); pult(k); }, { mood: 'gemuetlich', weg: .5 });
  Z(7, 'klasse_n3', k => dusteht(k, [0, .5], -28, { noblink: true }), { weg: [.2, .6, 'lin'] });
  Z(8, 'klasse_n1', k => { k.sfx('paper', .15, .4); KLASSENUHR(k); stoll(k, { welt: [1.75, 2.75], blick: -140, arms: [[0, SCHREIB], [.15, { L: SCHREIB.L, R: [.05, -.12, 'grip', 0, 'front', undefined, .7] }], [.6, SCHREIB]] }); dusteht(k, [-1.05, 1.55], 18); }, { weg: .5, cam: [1080, 560, 1.15] });
  Z(9, 'klasse_n3', k => dusteht(k, [0, .5], -85, { look: [.35, 0] }), { weg: [.6, 1, 'lin'], cam: [960, 480, 1.18] });
  Z(10, 'klasse_e2t2', k => { const w = k.w('weg') - .22; k.sfx('click', w + .1, .4); const drin = k.t > w + .1;
    stoll(k, { hold: drin ? { L: FORM.L } : FORM, arms: [[0, SCHREIB], [w - .4, INMAPPE], [w + .4, INMAPPE]], look: [[0, -.2, .1], [w - .5, -.2, .1], [w - .2, .35, .9]], pitch: [[0, 0], [w - .5, 0], [w - .15, .45]] });
    pult(k, ding => { ding('sta_mappe', .5, { kuli: drin ? 1 : 0, stift: 1 }); }); }, { weg: .5, cam: [1080, 620, 1.18] });
  Z([10, 'nimmt'], 'klasse_e2t2', k => { const b = .62; k.sfx('tick', k.w('Bleistift') + .1, .3); const da = k.t > .12; donnerstag(k);
    stoll(k, { noblink: true, hold: da ? { L: FORM.L, R: { p: 'e6_bleistift', rot: 28, y: -4, under: false } } : { L: FORM.L }, arms: [[0, INMAPPE], [.2, HOCH]], look: [[0, .35, .9], [.25, .35, .9], [b, .4, 0], [1.1, -.2, .05]], pitch: [[0, .45], [.25, .45], [b, 0]] });
    pult(k, ding => { ding('sta_mappe', .5, { kuli: 1, stift: da ? 0 : 1 }); ding('e6_radiergummi', .22, { hoch: .97 }); }); }, { weg: .5 });

  // ================= Abend, 20:30 =================
  const RANG_TOT = [[10, 340, 500, 160], [10, 560, 520, 140], [1400, 340, 510, 160], [1400, 560, 510, 140]];
  Z(11, 'stadion_a_tot', k => {
    k.sfx('applause', 0, .5); blitze(k, RANG_TOT, 18);
    laeufer(k, 'weiss2', 165, 20, 7.5, 6, 4.4); laeufer(k, 'rot3', 20, 170, 8, 6.4, 4.8);
    const b = laeufer(k, 'rot1', 232, 318, 8.2, 7.7, 3.1), p = ring(.6, 3.5, 8.2, 8, 236, 322); void b;
    k.prop('e6_ball', { welt: p.map((q, i) => [3.1 * i / 14, q[0], q[1], ...(i ? ['lin'] : [])]), hoch: .12 + Math.abs(S_(k.t * 6)) * .1, spin: k.t * 500, breit: .13 });
    laeufer(k, 'weiss4', 212, 300, 8.4, 7.2, 3.2); laeufer(k, 'weiss1', 326, 236, 8.6, 8.2, 3.2);
  }, { mood: 'froehlich' });

  // Haustuer: Schiri auf dem Podest, dieselbe Haltung vor und nach dem Schnitt zu -> auf
  const SORT = [1.2, -.5, .3], GLATT = { L: [-.12, .62, 'open', 0, 'front', undefined, .5], R: [-.12, .5, 'open', 0, 'front', undefined, .5] };
  const schiri = (k, o = {}) => A(k, 'schiri', SORT, 160, { arms: 'down', ...o });
  const mama = (k, o = {}) => A(k, 'mama', [-.06, -.1, .3], -58, { hold: { R: { p: 'e6_besen', rot: 180, under: false } }, arms: { L: RELAX, R: [.3, .3, 'grip', 0, 'front', undefined, .6] }, look: [.6, 0], ...o });
  Z([11, 'Der'], 'stadion_a_tuerz', k => { k.sfx('ding', .42, .6); schiri(k, { arms: [[0, { L: [.05, -.02, 'point', 0, 'front', undefined, .5], R: RELAX }], [.74, GLATT]], look: [0, 0] }); }, { weg: .5 });
  Z([11, 'Von'], 'stadion_a_tuer', k => { k.sfx('door', 0, .4); mama(k, { emo: 'happy', arms: [[0, { L: RELAX, R: [.3, .3, 'grip', 0, 'front', undefined, .6] }], [.25, { L: RELAX, R: [.5, -.12, 'grip', 0, 'front', undefined, .95] }]] }); schiri(k, { arms: GLATT }); }, { weg: .5 });
  Z(12, 'stadion_a_tuer', k => { mama(k, { arms: { L: RELAX, R: [.2, .72, 'grip', 0, 'front', undefined, .35] } }); schiri(k, { arms: { L: [.1, .15, 'palm', 0, 'front', undefined, .8], R: RELAX }, hold: { L: { p: 'e6_muenze', y: -30, s: 1.3, under: false } } }); }, { weg: [.1, .4, 'lin'], cam: [1150, 520, 1.2] });
  Z(13, 'stadion_a_tuer', k => { mama(k, { emo: 'deadpan', noblink: true, arms: { L: RELAX, R: [.2, .72, 'grip', 0, 'front', undefined, .35] } }); schiri(k); }, { weg: .9, cam: [860, 500, 1.2] });
  Z(14, 'stadion_a_tuer', k => { mama(k, { emo: 'deadpan', look: [[0, .1, .8], [.45, .1, .8], [.6, .7, 0]], hold: { L: { p: 'sta_uhr', y: -34, under: false }, R: { p: 'e6_besen', rot: 180, under: false } }, arms: { L: [-.75, .02, 'fist', 0, 'front', undefined, .95], R: [.2, .72, 'grip', 0, 'front', undefined, .35] }, noblink: true }); schiri(k, { hold: { L: { p: 'e6_schirikarte', s: 1.2 }, R: { p: 'e6_kuli', rot: 30, x: S_(k.t * 26) * 5, under: false } }, arms: SCHREIB, look: [0, .7], pitch: .35 }); }, { weg: .5 });

  Z(15, 'stadion_a_halb', k => {
    k.sfx('kick', .05, .5); blitze(k, [[1340, 280, 540, 130], [1340, 470, 540, 120]], 12);
    const a = .5, b = 1.3, x = [[0, -3.4, -2.6], [a, -1, -2, 'lin'], [b, -1, -2], [k.d + .1, 3.2, -3, 'lin']];
    mamafenster(k, { emo: 'neutral', look: [-.4, .3], arms: 'down' });
    A(k, 'rot2', x, [[0, 5], [b, 5], [b + .15, -20]], { legs: [[0, 'run'], [a, 'oneleg'], [b, 'run']], arms: [[0, 'run'], [a, 'down'], [b, 'run']], look: [.2, .8], dx: k.t > a && k.t < b ? S_((k.t - a) * 24) * 7 : 0 });
    k.prop('e6_ball', { welt: [[0, -2.7, -2.7], [a, -.2, -2.15, 'out'], [b, -.2, -2.15], [k.d + .1, 4.1, -3.2, 'lin']], hoch: .12, spin: k.t * 420, breit: .13 });
  }, { weg: [0, .5, 'lin'], cam: [980, 640, 1.2] });

  Z([15, 'Auf'], 'stadion_a_tafel', k => { const t0 = k.w('erscheint') - .1; k.sfx('pop', t0, .6); STADIONUHR(k, 30); tafel(k, k.kf([[0, .001], [t0, .001], [t0 + .5, 1, 'out']])); blitze(k, [[0, 800, 280, 250], [1640, 760, 270, 280]], 8, 14); }, { cam: [960, 540, 1.2] });
  const BAENDER = [[0, 700, () => 24, () => 150], [990, 1920, () => 24, () => 152], [0, 1920, () => 226, () => 322], [0, 1000, x => 800 + x * .29, () => 1080, 1.5]];
  const OBEN = [[0, 30, 680, 150], [1000, 30, 900, 150], [0, 230, 1900, 100], [0, 880, 700, 170]];
  Z([15, 'sechzigtausend'], 'stadion_a_weit', k => { k.sfx('gasp', .1, .4); tafel(k); blitze(k, OBEN, 40, 6); });
  Z(16, 'stadion_a_weit', k => { const a = k.w('Standfest') - .05, b = k.w('Standfest', 2) - .05; tafel(k); k.sfx('applause', 0, .4); k.sfx('drum', a, .6); k.sfx('drum', b, .6); welle(k, BAENDER, [a, b], 1.05); blitze(k, OBEN, 14, 6); }, { cam: [860, 440, 1.18] });
  Z([16, 'Standfest', 3], 'stadion_a_tafel', k => { k.sfx('drum', .06, .7); k.shake(.06, .4, 20); STADIONUHR(k, 30); tafel(k); blitze(k, [[0, 800, 280, 250], [1640, 760, 270, 280]], 8, 14); });
  

  P.reg('sta_tuch', c => { const w = q => { q.moveTo(-26, -34); q.quadraticCurveTo(0, -52, 28, -32); q.quadraticCurveTo(52, 60, 74, 176); q.quadraticCurveTo(50, 192, 30, 178); q.quadraticCurveTo(8, 196, -14, 180); q.quadraticCurveTo(-40, 194, -66, 174); q.quadraticCurveTo(-44, 60, -26, -34); q.closePath(); };
    shape(c, w, '#fffaf0', { lw: 8, shW: 16 }); c.save(); c.beginPath(); w(c); c.clip(); for (const y of [24, 66, 108, 150]) line(c, [[-90, y + 8], [0, y - 4], [90, y + 8]], 14, '#e2453a'); c.restore(); line(c, [[2, -20], [12, 160]], 6, '#d9c9b8'); c.beginPath(); w(c); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); });
  const TUCH = { R: { p: 'sta_tuch', s: .62 } }, ABTR = t => ({ L: [-.12 + S_(t * 9) * .05, .02, 'open', 0, 'front', undefined, .62], R: [-.06, -.04 + S_(t * 9) * .04, 'grip', 0, 'front', undefined, .68] });
  Z([17, 'macht'], 'stadion_a_kfenz', k => { mamafenster(k, { emo: 'neutral' }); }, { weg: .2 });
  Z([17, 'Fenster'], 'stadion_a_kfen', k => { k.sfx('creak', 0, .5); blitze(k, [[1555, 220, 330, 190], [1555, 460, 350, 180]], 5); mamafenster(k, { emo: 'neutral', arms: ABTR(k.t), hold: TUCH, look: [.5, 0] }); }, { weg: .2 });
  Z(18, 'stadion_a_kfen', k => { mamafenster(k, { emo: 'deadpan', noblink: true, blick: -112, arms: ABTR(0), hold: TUCH, pitch: [[0, 0], [.45, 0], [.8, -.12]], tilt: [[0, 0], [.5, 0], [.8, 5]] }); }, { weg: .7, cam: [900, 500, 1.2] });

  Z(19, 'kueche_sf_herd', k => { // Kocher rechts vom Herd; erst Stecker, dann Schalter
    const d = k.we('auf') - .15, an = k.t > d, st = .62; k.sfx('click', d, .7); k.sfx('plopp', st, .3);
    blitze(k, [[1110, 270, 60, 190], [1240, 200, 260, 220]], 6);
    const DOSE = [-1.22, 2.27, 1.16], fuss = [-.8, 2.1, .95], rein = k.t > st;
    k.prop('e6_steckdose', { welt: [DOSE[0], DOSE[1], 0], hoch: DOSE[2], s: .8, schatten: 0 });
    if (rein) { k.prop('sta_stecker', { welt: [DOSE[0], DOSE[1] - .04, 0], hoch: DOSE[2], schatten: 0 }); H.kabel(k, [[DOSE[0], DOSE[1] - .06, DOSE[2]], fuss], { boden: .9, durch: .03, f: '#33344e', dick: .02 }); }
    k.prop('e6_wasserkocher', { welt: [-.72, 2.08, .92], an: an ? 1 : 0, flip: 1, s: 1.05 });
    const m = A(k, 'mama', [-1.42, 1.62], 40, { look: [.3, .4], pitch: .2, noblink: true, arms: [[0, { L: RELAX, R: [.2, .3, 'grip', 0, 'front', undefined, .7] }], [.12, { L: RELAX, R: [.22, -.12, 'grip', 0, 'front', undefined, .74] }], [1.0, { L: RELAX, R: [.34, .1, 'point', 0, 'front', undefined, 1] }]] });
    if (!rein) k.prop('sta_stecker', { at: [m.handR[0] + 8, m.handR[1], m.ppm] });
  }, { weg: [.2, .8, 'lin'] });

  // Vier Masten: ein Viertel des Stadions nach dem anderen faellt weg, am Ende bleibt nur das Kuechenfenster
  Z(20, 'stadion_a_weit', k => {
    const aus = [k.w('Flutlichter'), k.w('Flutlichter') + .38, k.w('gehen') + .16, k.w('aus')], ecke = [[0, 0], [1920, 80], [1920, 1080], [200, 1080]]; tafel(k); blitze(k, OBEN, k.t < aus[0] ? 14 : 0, 6);
    aus.forEach((t, i) => k.sfx(i < 3 ? 'click' : 'bass_drop', t, i < 3 ? .6 : .6));
    k.draw((c, t) => {
      c.globalCompositeOperation = 'multiply'; ecke.forEach(([x, y], i) => { if (t < aus[i] || t >= aus[3]) return; const g = c.createRadialGradient(x, y, 260, x, y, 1330); g.addColorStop(0, '#2a2c55'); g.addColorStop(.6, '#5a5c8c'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
      const n = aus.filter(a => t >= a).length; if (!n) return; if (n > 3) { const f = k.p3(2.88, 0, 1.6), g = c.createRadialGradient(f.x, f.y, 10, f.x, f.y, 210); g.addColorStop(0, '#b98a50'); g.addColorStop(.35, '#54402f'); g.addColorStop(1, '#0b0a14'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); } c.globalCompositeOperation = 'source-over'; c.globalAlpha = n / 4;
      const e = [[2.13, 1.25], [3.63, 1.25], [3.63, 2.35], [2.13, 2.35]].map(([a, b]) => k.p3(a, 0, b)), m = k.p3(2.88, 0, 1.8), g = c.createRadialGradient(m.x, m.y, 4, m.x, m.y, 120);
      g.addColorStop(0, 'rgba(255,190,90,.5)'); g.addColorStop(1, 'rgba(255,190,90,0)'); c.fillStyle = g; c.fillRect(m.x - 130, m.y - 130, 260, 260);
      c.beginPath(); e.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.fillStyle = '#ffcf6a'; c.fill();
      c.save(); c.clip(); c.fillStyle = '#5a3820'; const h = k.p3(2.88, 0, 1.25), q = h.ppm, hx = h.x + S_(t * 2) * .8; for (const [y, r] of [[-.56, .21], [-.82, .1]]) { c.beginPath(); c.arc(hx, h.y + y * q, r * q, 0, 7); c.fill(); } c.beginPath(); c.ellipse(h.x, h.y + .02 * q, .34 * q, .36 * q, 0, 0, 7); c.fill(); c.restore();
    });
  }, { cam: [1000, 555, 1.2] });
};
