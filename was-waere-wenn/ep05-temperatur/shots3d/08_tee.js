// Kapitel 8 - Tee. Fahrten: e5_hallenbad w1, e5_kueche s2 s3 s5 s6 s7.
// Beweis fuer das Finale: beide halten dieselbe Tasse, das Kochen hoert auf, die Anzeige sagt 54.
// Welt Kueche: Tisch (1.98, .62), Radius .54, Hoehe TZ. DU sitzt links (Sicht von vorn), Papa und Mama stehen hinter dem Tisch, damit alle an die Tasse kommen. In den Nahbildern (Blick wie s3): Papa links, DU rechts.
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), { P, EASE, rnd, shape, line, rr, ell, poly, smooth, col, shade, INK } = T;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, io = u => { u = cl(u); return u * u * (3 - 2 * u); };
  const D = Math.PI / 180, TEE = '#b5652a', BLAU = '#4a86d8', TZ = .75, HUNDERT = 100;
  const TASSE = [1.76, .66], DU = [1.15, .32], PAPA = [1.8, 1.2], MAMA = [2.52, 1.08];

  // =====================================================================================================================
  // Grosse Tasse fuer die Nahbilder. Ursprung = Mitte des Bodens, in Bildpunkten. Zwei Teile, damit Thermometer und hintere Haende dazwischen passen
  // =====================================================================================================================
  const RO = 236, RU = 196, TH = 430, RY = 50; // Radius oben, unten, Hoehe, Ellipse
  P.reg('tee_hinten', (c, o, t) => { // Innenwand und Teespiegel; o.ko 0..1 Kochen
    const ko = o.ko; shape(c, p => p.ellipse(0, -TH, RO, RY, 0, 0, 7), '#eef4fb', { lw: 13, sh: false }); c.save(); c.beginPath(); c.ellipse(0, -TH, RO - 14, RY - 8, 0, 0, 7); c.clip();
    c.fillStyle = col(TEE); c.beginPath(); c.ellipse(0, -TH + 10, RO - 16, RY - 8, 0, 0, 7); c.fill();
    c.fillStyle = `rgba(255,214,160,${.35 + .25 * ko})`; c.beginPath(); c.ellipse(-30, -TH + 2, 150, 20, 0, 0, 7); c.fill();
    if (ko < .5) { const a = 1 - ko * 2; c.globalAlpha = a; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(-74, -TH - 2, 74, 9, -.03, 0, 7); c.fill(); c.beginPath(); c.ellipse(46, -TH + 12, 26, 4.5, -.03, 0, 7); c.fill(); c.globalAlpha = 1; }
    c.restore(); });
  P.reg('tee_vorn', (c, o, t) => { // Vorderwand
    c.lineJoin = 'round'; if (o.henkel !== 0) { c.beginPath(); c.ellipse(RO - 8, -TH * .55, 92, 112, 0, 0, 7); c.lineWidth = 62; c.strokeStyle = INK; c.stroke(); c.lineWidth = 38; c.strokeStyle = col(shade(BLAU, -.08)); c.stroke(); }
    shape(c, p => { p.moveTo(-RO, -TH); p.bezierCurveTo(-RO, -TH + RY * 1.33, RO, -TH + RY * 1.33, RO, -TH); p.lineTo(RU, -36); p.quadraticCurveTo(RU - 8, 0, RU - 60, 6); p.quadraticCurveTo(0, 22, -RU + 60, 6); p.quadraticCurveTo(-RU + 8, 0, -RU, -36); p.closePath(); }, BLAU, { lw: 13, shW: 60 });
    c.save(); c.globalAlpha *= .3; line(c, [[-RO + 42, -TH + 74], [-RU + 26, -70]], 20, '#ffffff'); c.restore();
    c.beginPath(); c.moveTo(-RO + 8, -TH + 4); c.bezierCurveTo(-RO + 8, -TH + RY * 1.33, RO - 8, -TH + RY * 1.33, RO - 8, -TH + 4); c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke(); });
  P.reg('tee_kocht', (c, o, t) => { // Blasen, Ueberlaufen, Spritzer; o.ko 0..1, o.lache 0..1
    const ko = o.ko; if (ko <= .02) return;
    for (const [x, l, w] of [[-196, 250, 30], [-96, 190, 24], [18, 330, 34], [120, 210, 24], [204, 300, 30]]) { const L = l * ko * (.9 + .1 * Math.sin(t * 5 + x)), y0 = -TH + RY * Math.sqrt(Math.max(0, 1 - (x / RO) ** 2)) - 6, x1 = x * .9; if (L < 14) continue; c.beginPath(); c.moveTo(x - w, y0 - 8); c.quadraticCurveTo(x - w * .5, y0 + 24, x1 - w * .42, y0 + L); c.arc(x1, y0 + L, w * .46, Math.PI, 0, true); c.quadraticCurveTo(x + w * .5, y0 + 24, x + w, y0 - 8); c.closePath(); c.fillStyle = col(TEE); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); line(c, [[x1 - 5, y0 + L - 14], [x1 - 6, y0 + L * .6]], 5, 'rgba(255,220,170,.8)'); }
    const B = []; for (let i = 0; i < 26; i++) { const ph = (t * (1.5 + rnd(i) * 1.2) + rnd(i + 40)) % 1, a = rnd(i + 9) * 6.283, q = Math.sqrt(rnd(i + 70)); B.push([Math.cos(a) * q * (RO - 22), -TH + Math.sin(a) * q * (RY - 6) - Math.sin(ph * 3.14) * 34 * ko, (16 + rnd(i + 5) * 30) * Math.sin(ph * 3.14) * (.35 + .65 * ko)]); }
    for (const [x, y, r] of B.sort((a, b) => a[1] - b[1])) if (r > 4) { shape(c, ell(x, y, r, r * .92), '#d98a4a', { lw: 7, sh: false }); c.beginPath(); c.arc(x - r * .3, y - r * .32, r * .24, 0, 7); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); }
    if (ko > .5) for (let i = 0; i < 9; i++) { const ph = (t * 1.5 + rnd(i + 3)) % 1, d = (rnd(i + 21) - .5) * 2, x = d * (120 + 250 * ph), y = -TH - 20 - Math.sin(ph * 3.14) * (120 + 90 * rnd(i)) + ph * 60; shape(c, ell(x, y, 11 - ph * 4), '#d98a4a', { lw: 6, sh: false }); } });
  // Tischdecke ueber den unscharfen Grund, darauf Schatten und Pfuetze
  const tisch = (k, y = 860, o = {}) => k.draw((c, t) => { c.save(); c.filter = 'blur(2.5px)'; const g = c.createLinearGradient(0, y - 60, 0, 1100); g.addColorStop(0, '#fbf1dc'); g.addColorStop(1, '#ecd9b6'); c.fillStyle = g; c.beginPath(); c.ellipse(960, y + 520, 1750, 620, 0, 0, 7); c.fill(); c.restore();
    c.save(); c.filter = 'blur(16px)'; c.fillStyle = 'rgba(120,70,60,.34)'; c.beginPath(); c.ellipse(1000, y + 62, 300, 40, 0, 0, 7); c.fill(); c.restore();
    if (o.lache > .03) { c.save(); c.translate(960, y + 66); c.scale(o.lache, o.lache); shape(c, smooth([[-330, 4], [-250, -26], [-60, -34], [170, -30], [330, -8], [300, 28], [120, 40], [-40, 34], [-210, 44]]), '#c9793a', { lw: 0.01, sh: false }); c.fillStyle = 'rgba(255,235,205,.6)'; c.beginPath(); c.ellipse(-190, 8, 70, 7, 0, 0, 7); c.fill(); c.restore(); } }, true);
  const dampfG = (k, x, y, s, a) => { if (a > .03) k.draw((c, t) => { for (let i = 0; i < 7; i++) { const u = (t * .42 + i / 7) % 1, r = (46 + 74 * u) * s, X = x + (rnd(i) - .5) * 330 * s + Math.sin(u * 5 + i) * 26 * s, Y = y - u * 420 * s, g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(255,255,255,${.62 * a * Math.sin(u * 3.14)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); } }, true); };
  // Hand seitlich an der Tasse. wer 'papa' kommt von links, 'du' von rechts. u 0 = weit weg, 1 = liegt an
  const griff = (k, wer, u, hinten) => { const pa = wer === 'papa', e = io(u), d = pa ? 1 : -1; if (u <= 0) return;
    const x = 960 - d * mix(1080, hinten ? 318 : 352, e), y = (hinten ? 568 : 690) + (1 - e) * 60, rot = d * (hinten ? 74 : 80), seite = pa === !hinten ? 'R' : 'L', s = .98;
    H.handruecken(k, { wer, x, y, s, rot, seite, dreh: hinten ? -1 : 1, lang: 1500, zahl: false, beug: [.1, .05, .08, .1, .1], spreiz: .8, ...(pa ? { handschuh: 1, loch: hinten ? 0 : 1, aermel: '#a8442f' } : { wert: HUNDERT }) });
    if (!pa && !hinten) k.draw(c => zahlT(c, '100', x + 34, y + 4, 128, -8), true); };
  const zahlT = (c, s, x, y, sz, rot) => { c.save(); c.translate(x, y); c.rotate(rot * D); c.font = `${sz}px Lilita`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = sz * .17; c.strokeStyle = '#9a4412'; c.strokeText(s, 0, 0); c.fillStyle = '#fff3c0'; c.fillText(s, 0, 0); c.restore(); };
  // Das ganze Nahbild. o: ko (Kochen), papa, du (Naehe der Haende 0..1), lache, thermo { wert, tief 0..1 }
  const nah = (k, o = {}) => { const ko = cl(o.ko || 0), y = 906; tisch(k, 850, { lache: o.lache }); griff(k, 'papa', o.papa || 0, 1); griff(k, 'du', o.du || 0, 1);
    H.gross(k, 'tee_hinten', { x: 960, y, s: 1, strich: 1, ko }); dampfG(k, 960, y - TH - 20, 1.1, ko);
    if (o.thermo) H.gross(k, 'e5_thermo', { x: 1010, y: mix(-330, 318, io(o.thermo.tief)), s: 1.18, rot: 7, messen: 1, wert: o.thermo.wert });
    H.gross(k, 'tee_vorn', { x: 960, y, s: 1, strich: 1 }); H.gross(k, 'tee_kocht', { x: 960, y, s: 1, strich: 1, ko });
    griff(k, 'papa', o.papa || 0); griff(k, 'du', o.du || 0); };

  // =====================================================================================================================
  // Figuren am Tisch
  // =====================================================================================================================
  const tasse = (k, o = {}) => k.prop('e5_tasse', { welt: TASSE, hoch: TZ, s: 1.35, schatten: 0, dick: .1, ...o });
  const HAELT = (t = .5, v = .8) => ({ L: [-.05, t, 'grip', 0, 'front', undefined, v], R: [-.05, t, 'grip', 0, 'front', undefined, v] });
  const DUHAND = HAELT(.14, .98);
  const du = (k, o = {}) => H.sitzt(k, 'du13', DU, undefined, .46, { zu: TASSE, wert: HUNDERT, emo: 'deadpan', arms: 'lap', look: [0, .4], ...o });
  const papa = (k, o = {}) => H.A(k, 'papal', PAPA, undefined, { zu: TASSE, look: [0, .5], ...o });
  // Mama mit Schnauzbart aus Tee (o.bart) ; dreh wird aus dem Haken gemerkt
  const mama = (k, o = {}) => { let dr = 0; const { bart, ...r } = o; return H.A(k, 'mama', MAMA, undefined, { zu: TASSE, look: [0, .3], ...r, behind: (c, i) => { dr = i.dreh; }, overHead: c => { if (!bart) return; const s = Math.sin(dr * D), z = Math.max(.35, Math.cos(dr * D)); c.save(); c.translate(Math.sin(dr * .72 * D) * 132, 64); c.scale(z, 1); shape(c, smooth([[0, -12], [30, -24], [66, -14], [92, 14], [60, 12], [28, 14], [0, 6], [-28, 14], [-60, 12], [-92, 14], [-66, -14], [-30, -24]]), '#c9793a', { lw: 6, shW: 8 }); for (const [x, y, q] of [[-40, -8, 6], [18, -8, 5], [54, -2, 6]]) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fillStyle = 'rgba(255,240,215,.8)'; c.fill(); } c.restore(); } }); };

  // =====================================================================================================================
  // 1 Schwimmbad: ein sehr grosses Becken, ein sehr duenner Strahl
  // =====================================================================================================================
  const bad = k => { H.aufBoden(k, (c, t) => { for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; c.beginPath(); c.arc(0, 0, 30 + u * 300, 0, 7); c.lineWidth = 9 * (1 - u) + 1; c.strokeStyle = `rgba(245,255,255,${.75 * (1 - u)})`; c.stroke(); } }, [3.38, 5, -1.49]);
    H.wandbild(k, [4, 4.4, 0], [4, 3.4, 0], [4, 4.4, 1], c => { c.save(); c.filter = 'blur(9px)'; c.fillStyle = 'rgba(8,52,84,.42)'; c.beginPath(); c.moveTo(-92, 4); c.lineTo(100, 4); c.lineTo(128, 210); c.quadraticCurveTo(40, 250, -56, 210); c.closePath(); c.fill(); c.restore(); });
    H.aufBoden(k, c => { c.save(); c.filter = 'blur(9px)'; c.fillStyle = 'rgba(40,60,80,.5)'; c.beginPath(); c.ellipse(60, 0, 100, 118, 0, 0, 7); c.fill(); c.restore(); }, [4.04, 4.4, .005]);
    return H.sitzt(k, 'brandt', [4.04, 4.4, -.45], 176, .46, { schatten: 0, tiefe: -.4, arms: { L: [.0, .62, 'relax', 0, 'front'], R: [.02, .3, 'grip', 0, 'front', undefined, .55] }, hold: { R: { p: 'e5_stoppuhr', s: 1.5, y: -26, under: false } }, look: [[0, -.3, .5], [1.1, -.3, .5], [1.25, 0, .8]], noblink: true }); };
  H.S(1, 'bad.w1', k => { k.sfx('drip', .25, .5); k.sfx('drip', 1.35, .4); bad(k); }, { weg: .5, mood: 'gemuetlich', cam: [[0, 960, 540, 1.02], [3, 975, 535, 1.05, 'lin']] });
  H.S([1, 'Mit'], 'bad.w1', k => { k.sfx('tick', .3, .35); k.sfx('tick', .8, .35); bad(k); }, { weg: .5, cam: [[0, 1290, 318, 1.7], [1.4, 1310, 316, 1.74, 'lin']] });

  // 2 Am Kuechentisch, alle drei. Die Tasse ist noch ruhig
  H.S(2, 'kueche.s2', k => { papa(k, { noblink: true }); mama(k); du(k, { zahl: true }); tasse(k, { dampf: 1 }); }, { weg: [.6, .9, 'lin'], cam: [[0, 1010, 520, 1.12]] });
  H.S([2, 'hundert'], 'kueche.s2', k => { H.handruecken(k, { wer: 'du', wert: HUNDERT, x: 960, y: 640, hoch: 800, seite: 'L', rot: [[0, 9], [.5, 4, 'out']] }); }, { weg: .8, scharf: [.4, 12], cam: [[0, 960, 540, 1], [1.4, 950, 550, 1.05, 'lin']] });
  H.S([2, 'Der'], 'kueche.s3', k => { const g = k.w('kocht'), u = cl((k.t - g + .42) / .42); k.sfx('bubbles', g, .7); k.sfx('splat', k.w('über'), .25); nah(k, { du: u, ko: k.p01(g, g + .3, 'out'), lache: k.p01(g + .25, g + 1.1, 'out') }); }, { weg: .5, scharf: [.4, 12], cam: [[0, 960, 560, 1.02]] });
  H.S([2, 'sobald'], 'kueche.s2', k => { k.sfx('bubbles', 0, .4); papa(k); mama(k); du(k, { zahl: true, arms: DUHAND, noblink: true, look: [[0, 0, .5], [.75, 0, .5], [.9, .2, 0]] }); tasse(k, { art: 'kocht' }); }, { weg: [1, .75, 'lin'], cam: [[0, 830, 540, 1.4]] });

  // 3 Papa will mal
  H.S(3, 'kueche.s3', k => { papa(k, { welt: [1.95, 1.3], tiefe: -.4, noblink: true, arms: [[0, 'down'], [.2, { L: [.18, .93, 'relax'], R: [.2, .3, 'open', 0, 'front', undefined, .5] }]] }); tasse(k, { art: 'kocht' }); du(k, { weich: 3, arms: { L: [-.42, -.12, 'grip', 0, 'front', undefined, 1], R: [.2, .92, 'relax'] } }); }, { weg: .5, cam: [[0, 960, 540, 1], [1, 960, 535, 1.03, 'lin']] });
  // 4 Handschuh mit Loch, dann vier Haende an einer Tasse
  H.S(4, 'kueche.s3', k => { const l = k.w('Loch'); H.handruecken(k, { wer: 'papa', handschuh: 1, loch: 1, aermel: '#a8442f', x: 960, y: 640, hoch: 800, seite: 'R', rot: [[0, -12], [2.4, -4, 'lin']], beug: [0, 0, 0, 0, 0].map((v, i) => i === 1 ? k.kf([[l - .1, 0], [l + .06, .38, 'io'], [l + .24, 0], [l + .36, .3, 'io'], [l + .52, 0]]) : k.p01(l - .2, l, 'io') * .8) }); }, { weg: .5, scharf: [.4, 12], cam: [[0, 960, 540, 1], [2.6, 945, 520, 1.07, 'lin']] });
  H.S([4, 'Kurz'], 'kueche.s3', k => { const h = k.w('haltet'); k.sfx('bubbles', 0, .5); nah(k, { du: 1, papa: cl((k.t - h + .45) / .5), ko: 1, lache: 1 }); }, { weg: .5, scharf: [.4, 12], cam: [[0, 960, 560, 1.02], [2.4, 960, 550, 1.09, 'lin']] });
  // 5 Das Kochen stirbt ab, der Tee wird zum Spiegel
  H.S(5, 'kueche.s3', k => { const a = k.w('hört'); nah(k, { du: 1, papa: 1, ko: 1 - k.p01(a, a + .75, 'io'), lache: 1 }); }, { weg: .5, scharf: [.4, 12], cam: [[0, 960, 500, 1.5], [1.9, 960, 495, 1.42, 'lin']] });
  H.S([5, 'Mama'], 'kueche.s2', k => { const r = k.w('Thermometer'); papa(k, { arms: HAELT(.42, .85) }); const m = mama(k, { welt: [2.48, 1.06], arms: [[0, { R: [.18, .93, 'relax'], L: [.1, -.5, 'grip', 0, 'front', undefined, .7] }], [r, { R: [.18, .93, 'relax'], L: [.0, -.36, 'grip', 0, 'front', undefined, 1.05] }]], lean: [[0, 0], [r, -9, 'io']], hold: { L: { p: 'e5_thermo', s: .3, y: 26, rot: 24, messen: 1, wert: 20 } } }); du(k, { arms: DUHAND, zahl: true }); tasse(k, { art: 'glatt' }); k.draw(c => { const [x, y] = m.handL, a = [x - 43, y + 80], b = [x - 63, y + 121]; line(c, [a, b], 15, INK); line(c, [a, b], 8, '#cfd8e4'); if (k.t > r + .25) { c.beginPath(); c.ellipse(b[0], b[1] + 2, 15, 4.5, 0, 0, 7); c.lineWidth = 3; c.strokeStyle = 'rgba(255,225,180,.95)'; c.stroke(); } }, true); }, { weg: [.7, 1, 'lin'], cam: [[0, 960, 500, 1.3]] });
  // 6 Vierundfuenfzig
  H.S(6, 'kueche.s3', k => { const v = k.w('Vier'); k.sfx('ding', v, .3); nah(k, { du: 1, papa: 1, ko: 0, lache: 1, thermo: { tief: 1, wert: H.messwert([[0, 41], [v, 54]]) } }); }, { weg: .5, scharf: [.4, 12], cam: [[0, 975, 500, 1.02], [1.3, 985, 495, 1.08, 'lin']] });
  H.S([6, 'Genau'], 'kueche.s2', k => { const e = k.le(6); k.sfx('sip', e - .12, .6); papa(k, { arms: HAELT(.42, .85), noblink: true }); mama(k, { welt: [[0, 2.5, 1.06], [e - .42, 2.5, 1.06], [e - .06, 2.21, 1.04, 'io']], emo: 'smile', bart: k.t > e + .06, look: [[0, 0, 0], [e - .4, 0, 0], [e - .3, -.4, .8]], lean: [[0, 0], [e - .4, 0], [e - .06, -31, 'io']] }); du(k, { arms: DUHAND, zahl: true }); tasse(k, { art: 'glatt' }); }, { weg: .85, cam: [[0, 1342, 452, 1.66]] });
  // 7 Papa laesst los
  H.S(7, 'kueche.s3', k => { const l = k.w('los'); k.sfx('bubbles', l + .12, .7); nah(k, { du: 1, papa: 1 - k.p01(l - .05, l + .4, 'in'), ko: k.p01(l + .12, l + .4, 'out'), lache: 1 }); }, { weg: .5, scharf: [.4, 12], cam: [[0, 960, 560, 1.02], [1.3, 960, 555, 1.06, 'lin']] });
  H.S([7, 'Der'], 'kueche.s2', k => { k.sfx('bubbles', .1, .5); papa(k, { noblink: true }); mama(k, { bart: 1, noblink: true, zu: [1.5, .2] }); du(k, { zahl: true, arms: DUHAND, noblink: true }); tasse(k, { art: 'kocht' }); }, { weg: [1, .65, 'lin'], cam: [[0, 1000, 500, 1.2]] });
  // 8 Schade
  H.S(8, 'kueche.s2', k => { mama(k, { bart: 1, emo: 'deadpan', noblink: true, zu: [1.9, -.9], look: [[0, 0, .5], [.3, 0, .5], [.4, 0, 0]] }); }, { weg: 1, scharf: [4.2, 5], cam: [[0, 1300, 390, 1.65]] });
  // 9 Papa liest den Boden der Tasse. Der Tee ist damit auch weg
  P.reg('tee_kopfueber', (c, o, t) => { c.save(); c.translate(0, -34); c.rotate(180 * D); P.draw(c, 'e5_tasse', { art: 'leer' }, t); c.restore(); shape(c, ell(0, -36, 24, 7), shade(BLAU, .25), { lw: 5, sh: false }); for (let i = 0; i < 2; i++) line(c, [[-12 + i * 3, -38 + i * 4], [12 - i * 3, -38 + i * 4]], 2, INK); });
  H.S(9, 'kueche.s3', k => { const n = k.w('Tasse'); k.sfx('drip', .1, .5); k.sfx('splat', .3, .3);
    const p = papa(k, { welt: [1.95, 1.3], tiefe: -.4, zu: undefined, blick: 216, emo: 'deadpan', noblink: true, arms: { L: [.18, .93, 'relax'], R: [.16, .02, 'grip', 0, 'front', undefined, .85] }, hold: { R: { p: 'tee_kopfueber', s: 1.5, y: 34 } }, look: [[0, .5, .9], [n - .1, .5, .9], [n + .05, 0, 0]], pitch: [[0, .5], [n - .1, .5], [n + .2, 0, 'io']] });
    H.aufBoden(k, (c, t) => { const u = cl(t / .9); c.beginPath(); c.ellipse(0, 0, 24 + 44 * u, 24 + 36 * u, 0, 0, 7); c.fillStyle = '#c9793a'; c.fill(); }, [1.912, .86, TZ + .003]);
    k.draw((c, t) => { const [x, y] = p.handR; const X = x + 28, B = k.p3(1.912, .86, TZ), y0 = y + 174, a = cl(1 - (t - .9) / .6); if (a > 0) for (const [w, f] of [[26 * a + 8, INK], [26 * a, TEE]]) line(c, [[X, y0], [mix(X, B.x, .7), mix(y0, B.y, .5)], [B.x, B.y]], w, f); }, true);
    du(k, { weich: 3, zu: [1.95, 1.3], pitch: [[n, 0], [n + .3, .9, 'io'], [n + .55, 0, 'io'], [n + .8, .7, 'io'], [n + 1.05, 0, 'io']] }); }, { weg: .5, cam: [[0, 960, 540, 1.03], [1.6, 960, 540, 1, 'lin']] });

  // =====================================================================================================================
  // 10-12 Das Fenster. Alles wie in Kapitel 3, nur dass diesmal nichts uebrig bleibt
  // =====================================================================================================================
  const SCH = [.34, 2.47, 1.56], MITTE = [.34, 2.47, 1.5075], AUSSEN = [-.12, 3.2], WEG = [.557, 3.65];
  const draussen = (k, o = {}) => H.A(k, 'papajl', WEG, undefined, { zu: [.45, 1.75], ...o });
  // DUs Zeigefinger von innen an der Scheibe. u = 1 beruehrt, r = Radius des Lochs im Beschlag
  const finger = (k, u, x = 0) => { const m = k.p3(...MITTE), s = .64 * m.ppm / 1700, a = -14 * D, tx = -118 * s, ty = -272 * s, X = tx * Math.cos(a) - ty * Math.sin(a), Y = tx * Math.sin(a) + ty * Math.cos(a), w = 1 - u; H.handruecken(k, { wer: 'du', wert: HUNDERT, seite: 'R', x: m.x - X + w * 230 + x, y: m.y - Y + w * 420, s, rot: -14, beug: [.75, 0, 1, 1, 1], lang: 900 }); };
  const beschlag = (k, r, a = .75) => { if (r < 11) H.wandbild(k, SCH, [SCH[0] + 1, SCH[1], SCH[2]], [SCH[0], SCH[1], SCH[2] + 1], (c, t) => P.draw(c, 'e5_nebelhand', { a, punkt: r }, t)); };
  const rinnsal = (k, t0) => { const u = k.t - t0; if (u > 0) H.wandbild(k, MITTE, [MITTE[0] + 1, MITTE[1], MITTE[2]], [MITTE[0], MITTE[1], MITTE[2] + 1], c => { const y = 14 + 52 * Math.min(1, u * .55) ; line(c, [[-5, 12], [-4, y * .6], [-6, y]], 1.8, 'rgba(235,248,255,.4)'); c.beginPath(); c.ellipse(-6, y, 2, 3, 0, 0, 7); c.fillStyle = 'rgba(232,247,255,.9)'; c.fill(); }); };
  H.S(10, 'kueche.s7', k => { k.sfx('door', 0, .3); k.sfx('snow', .45, .3); du(k, { welt: [.55, 1.75], legs: 'stand', seat: undefined, tiefe: 0, arms: 'down', zu: [-.02, 3.2] }); H.gang(k, 'papajl', [1.75, 3.35], [-.02, 3.2], -1.12, .33, { noblink: true }); }, { weg: .5, mood: 'ruhig' });
  H.S([10, 'Hand'], 'kueche.s5', k => { draussen(k); H.nebelhand(k, { drauf: k.w('drauf'), weg: k.w('weg') }); }, { weg: .5, scharf: [1.4, 5] });
  H.S([10, 'Du'], 'kueche.s6', k => { k.draw(c => { c.fillStyle = '#c47060'; for (const q of [[[690, 350], [802, 351], [802, 470], [690, 471]], [[846, 351], [1046, 353], [1046, 467], [846, 470]]]) { c.beginPath(); poly(q)(c); c.fill(); } line(c, [[993, 350], [993, 468]], 4, '#8f4a42'); }, true); // Schild des Lieferwagens in Wagenfarbe, sonst Weiss auf Weiss (gilt nur fuer weg .78)
    H.A(k, 'papajl', AUSSEN, undefined, { zu: [.45, 1.75] }); beschlag(k, 0); H.A(k, 'du13', [.64, 1.86, .12], undefined, { zu: [.36, 2.5], wert: HUNDERT, emo: 'deadpan', arms: [[0, 'down'], [k.w('Punkt') - .3, { L: [.18, .93, 'relax'], R: [.05, -.6, 'point', 0, 'front', undefined, 1.25] }]] }); }, { weg: .78 });
  H.S([10, 'Mit', 2], 'kueche.s5', k => { const p = k.w('hundert'); k.sfx('plopp', p, .35); k.sfx('hiss', p + .06, .4); draussen(k); beschlag(k, k.kf([[p, 0], [p + .08, 1], [p + .7, 11, 'io']])); rinnsal(k, p + .25); finger(k, k.p01(p - .35, p, 'out')); const m = k.p3(...MITTE), dz = (k.t - p - .04) / .9; if (dz > 0 && dz < 1) H.gross(k, 'e5_dampfball', { x: m.x + 20, y: m.y - 60, s: .75, u: dz, a: .5 });  }, { weg: .5, scharf: [1.4, 5] });
  H.S(11, 'kueche.s5', k => { draussen(k, { noblink: true }); rinnsal(k, -1.1); finger(k, 1 - k.p01(.35, 1.5, 'io')); }, { weg: .5, scharf: [1.4, 5], cam: [[0, 1070, 540, 1.22]] });
  H.S(12, 'kueche.s7', k => { k.sfx('wind', 0, .15); const r = k.w('guckt'); du(k, { welt: [.55, 1.75], legs: 'stand', seat: undefined, tiefe: 0, arms: 'down', zu: [-.02, 3.2], emo: 'neutral', look: [0, 0], noblink: true }); H.A(k, 'papajl', [-.02, 3.2], undefined, { zu: [.45, 1.9], noblink: true, arms: [[0, 'down'], [r + .5, { L: [.2, .9, 'relax'], R: [.4, .12, 'relax', 0, 'front', undefined, .5] }], [r + 1.5, 'down']] }); }, { weg: .5, cam: [[0, 960, 540, 1], [3.2, 940, 530, 1.06, 'lin']] });
};
