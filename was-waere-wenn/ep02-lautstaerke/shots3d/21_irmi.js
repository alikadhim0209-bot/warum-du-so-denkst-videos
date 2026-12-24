// Kapitel 21, irmi – DU begreift: Irmi hoert gar nichts, sie liest von den Lippen. Also Licht aufs Gesicht.
// See: Ansicht m3 (DU im Schwan 7, 80 m vor dem Steg) und leer (Irmi am Steg). Irmi schaut zum Reiher = im Bild von vorn nach rechts, zu uns = nach links zurueck.
// Knopf auf Null: DU hat nie Ringe. DU schaut zum Steg, die Sonne steht dabei in DUs Ruecken (dunkles Gesicht bis Zeile 16).
module.exports = (S, H) => {
  const E = require('./_teil_e')(S, H), { P, shape, line, rr, ell, poly, INK, Look, EASE } = H;
  const DU = 'du13', IRMI = 'irmimantel', QUAST = 'quastangel';
  const ZUM_REIHER = 130, ZU_UNS = 90, STEG = [0, 8.5];

  // ---------- RUECKBLICK: Kulissen (vorlaeufig, hier tauschen) ----------
  const RT = '#fbeeda'; // leichter warmer Ton fuer alle Erinnerungen
  const KUECHE = ['kueche_a', 'kueche_pau5'];         // spaeter: Kueche aus Kap. 05/16 (runder Tisch, Haengelampe)
  const GARTENHAUS = ['garten_a', 'garten_p3'];       // spaeter: Gartenhaus aus Kap. 02
  const QUASTFENSTER = ['strasse_a', 'strasse_pau11']; // spaeter: Quasts Fenster aus Kap. 08
  const PARK = ['e2d_see_leer', 'e2d_see_e21p'];       // spaeter: Parkbank aus Kap. 01
  const STRASSE = ['strasse_a', 'strasse_pau11'];     // spaeter: Haustuer mit Nachbarn aus Kap. 08
  const KINDERZIMMER = ['kinderzimmer_a', 'kinderzimmer_cs2']; // spaeter: Bett aus Kap. 02
  const T_DU = [1.06, .6], T_IRMI = [2.9, .56];       // Plaetze am Kuechentisch, genau gegenueber
  const R = (q, o = {}) => ({ fahrt: q[1], tint: RT, ...o });

  // ---------- Requisiten ----------
  P.reg('e21_karte', (c, o) => { shape(c, rr(-78, -104, 156, 104, 14), '#7fb86a', { shW: 16 }); c.setLineDash([12, 9]); c.strokeStyle = '#e9f5d8'; c.lineWidth = 4; rr(-67, -93, 134, 82, 8)(c); c.stroke(); c.setLineDash([]); c.font = '54px Lilita'; c.textAlign = 'center'; c.fillStyle = '#fffdf2'; c.fillText('NEIN', 0, -34); });
  P.reg('e21_giess', (c, o, t) => { if (o.giesst) for (let i = 0; i < 12; i++) { const u = (t * 1.7 + i / 12) % 1, x = 116 + u * 62 + (i % 3) * 9, y = -74 + u * 40 + u * u * 330; line(c, [[x, y], [x + 5, y + 20]], 9, '#bfe9ff'); } line(c, [[-34, -70], [-78, -62], [-72, -18], [-34, -14]], 17); line(c, [[-34, -70], [-78, -62], [-72, -18], [-34, -14]], 8, '#3f8fd1'); shape(c, poly([[30, -26], [104, -84], [112, -72], [34, -6]]), '#3f8fd1', { shW: 8 }); shape(c, rr(-40, -82, 78, 82, 10), '#4fa3e6', { shW: 18 }); shape(c, poly([[96, -96], [122, -74], [110, -62], [88, -84]]), '#2f6fa8', { lw: 7, sh: false }); });
  P.reg('e21_wecker', (c, o, t) => { if (o.tisch) { for (const x of [-80, 80]) line(c, [[x * .8, 0], [x, 330]], 26), line(c, [[x * .8, 0], [x, 330]], 13, '#b5703a'); shape(c, rr(-124, -2, 248, 26, 8), '#c98748', { shW: 12 }); } const a = Math.sin(t * 70) * (o.still ? 0 : 5); c.translate(a, Math.abs(Math.sin(t * 47)) * (o.still ? 0 : -8)); c.rotate(a * .012); for (const x of [-46, 46]) line(c, [[x, -8], [x, 0]], 14); shape(c, rr(-72, -84, 144, 78, 14), '#d9822f', { shW: 20 }); shape(c, rr(-58, -70, 78, 40, 6), '#2b2e46', { lw: 6, sh: false }); c.font = '30px Lilita'; c.textAlign = 'center'; c.fillStyle = '#ff6a4a'; c.fillText('7:00', -19, -40); shape(c, ell(46, -48, 17), '#fff1d2', { lw: 6, sh: false }); line(c, [[46, -48], [46, -61]], 5); if (!o.still) for (let i = 0; i < 3; i++) for (const d of o.tisch ? [-1] : [-1, 1]) { const u = (t * 2.2 + i / 3) % 1; c.beginPath(); c.arc(0, -46, 90 + u * 130, d > 0 ? -.6 : Math.PI - .6, d > 0 ? .6 : Math.PI + .6); c.strokeStyle = `rgba(255,255,255,${.95 * (1 - u)})`; c.lineWidth = 12 * (1 - u) + 3; c.stroke(); } });
  P.reg('e21_lampe', (c, o) => { line(c, [[0, -900], [0, -70]], 9); c.save(); c.translate(0, -60); c.rotate((o.kipp || 0) * Math.PI / 180); shape(c, poly([[-26, -14], [26, -14], [84, 54], [-84, 54]]), '#e8553c', { shW: 22 }); shape(c, ell(0, 54, 84, 15), '#fff6cf', { lw: 8, sh: false }); c.restore(); });

  // ---------- Helfer ----------
  // Figur bildfuellend auf Bildpunkte gesetzt: Kopfmitte (cx, cy), Kopfradius rad in px (ohne Welt, nur fuer Rueckblick-Nahaufnahmen)
  const gross = (k, name, cx, cy, rad, o = {}) => { const alt = Look.amb; Look.amb = [.99, .94, .86]; const q = { ruhig: true, noblink: true, legs: 'sit', arms: 'lap', emo: 'neutral', shadow: false, ...o }, a = k.actor(name, { ...q, at: [-9000, 0, 400] }), f = rad / a.r, px = 9 * a.s * f; Look.strich = (4.5 + (px - 4.5) * .2) / px; const r = k.actor(name, { ...q, at: [cx - (a.head[0] + 9000) * f, cy - a.head[1] * f, 400 * f] }); Look.amb = alt; Look.strich = 1; return r; };
  const mix = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u)), DUNKEL = [.5, .5, .74];
  const heckXY = E.boot('m3')(-.76, .34, .45), saum = k => E.saum(k, heckXY[0], heckXY[1], .17);
  const mitAmb = (a, f) => { const alt = Look.amb; Look.amb = a; const r = f(); Look.amb = alt; return r; };
  // DU im Schwan. dunkel 0..1 = Gegenlicht (Gesicht im Schatten, heller Rand von hinten)
  const du = (k, o = {}, dunkel = 0) => { const r = mitAmb(dunkel ? DUNKEL.map(v => mix(1, v, dunkel)) : null, () => E.duBoot(k, 'm3', { ...(dunkel > .3 ? { licht: [.02, o.rand || 0, '#fff2c4', .95 * dunkel] } : {}), ...o })); saum(k); return r; };
  // DU im Gegenlicht, dazu ein heller Fleck von der Kanne: u = 0 noch auf dem Wasser unter dem Kinn, 1 = auf dem Gesicht. gr = Groesse in Kopfradien
  const licht = (k, o, u, gr = 1.02) => {
    const r = du(k, o, 1), [hx, hy] = r.head, z = (k.t * 1.3), x = hx + Math.sin(z * 2.1) * r.r * .035 + mix(-.9, 0, u) * r.r, y = hy + r.r * (mix(2.9, .1, u) + Math.sin(z * 1.7) * .025);
    if (u > .01) for (let i = 0; i < 5; i++) { const c = k.ctx, q = r.r * gr * (1.13 - i * .055); c.save(); c.beginPath(); c.ellipse(x, y, q * 1.05, q, 0, 0, 7); c.clip(); mitAmb([1.06, 1.03, .96], () => E.duBoot(k, 'm3', { ...o, alpha: .5, schatten: 0 })); c.restore(); }
    saum(k); E.fleck(k, x, y, r.r * gr * 1.25, .2 * Math.min(1, u * 4)); return r;
  };
  const KANNE_HOCH = { L: [.62, -.2, 'grip', 0, 'front', undefined, .35], R: [.2, .8, 'relax', 0, 'front'] };
  const kanne = (glanz, rot = 0, q = {}) => ({ L: { p: 'e_kanne', y: 58, x: 0, rot, glanz, s: 1.1, ...q } });
  // Irmi mit Fernglas; o.blitz
  const irmi = (k, o = {}) => { const { blitz, ohne, ...q } = o; return E.irmi(k, ohne ? { arms: 'lap', ...q } : { arms: 'glas', overHead: E.glas({ blitz }), noblink: true, ...q }); };
  const leute = (k, o = {}) => E.angler(k, { arms: E.RUTE, ...o });
  // Blick durchs Fernglas: zwei Kreise, Rest schwarz, weicher Rand
  let MASKE = null; const maske = k => k.screen(c => { if (!MASKE) { MASKE = require('@napi-rs/canvas').createCanvas(2000, 1160); const m = MASKE.getContext('2d'); m.fillStyle = '#0d0a1c'; m.fillRect(0, 0, 2000, 1160); m.globalCompositeOperation = 'destination-out'; for (const [r, a] of [[545, .25], [536, .35], [527, .5], [518, 1]]) { m.fillStyle = `rgba(0,0,0,${a})`; m.beginPath(); for (const x of [730, 1270]) { m.moveTo(x + r, 580); m.arc(x, 580, r, 0, 7); } m.fill('nonzero'); } }
    c.drawImage(MASKE, -40 + Math.sin(k.t * 1.1) * 7, -40 + Math.sin(k.t * 1.7) * 6); });
  // Sonne hinter DU
  const sonne = (k, x, y, r = 120) => k.draw((c, t) => { c.translate(x, y); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 6); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(.16, 'rgba(255,244,190,.95)'); g.addColorStop(.3, 'rgba(255,232,150,.45)'); g.addColorStop(1, 'rgba(255,220,130,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 6, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; c.rotate(t * .04); for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillStyle = 'rgba(255,248,210,.33)'; c.beginPath(); c.moveTo(-r * .16, r * 1.2); c.lineTo(0, r * (i % 2 ? 2.6 : 3.6)); c.lineTo(r * .16, r * 1.2); c.fill(); } c.fillStyle = '#fffbe6'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); });

  // ================= Z1 =================
  // 1 Ueber DUs Schulter: der See, der Hals, ganz hinten der Steg
  S(1, 'e2d_see_m3', { fahrt: 'e2d_see_e21a' }, k => {
    k.mood('ruhig'); k.weg([0, .5, 'lin']); leute(k, { weit: 110 }); irmi(k, { blick: ZUM_REIHER });
    du(k, { emo: 'worried' }); k.sfx('drip', .5, .3);
  });
  // 2 Tele: Tante Irmi, klein am Steg, schaut zum Reiher
  S([1, 'Tante'], 'e2d_see_leer', { fahrt: 'e2d_see_e21b', off: -.05 }, k => {
    k.weg([0, .4, 'lin']); leute(k, { weit: 80 }); irmi(k, { blick: ZUM_REIHER });
  });
  // 3 DU: der Satz faellt ihm ein
  S([1, 'Auf'], 'e2d_see_m3', { fahrt: 'e2d_see_ei2', off: -.05 }, k => {
    const f = k.w('fällt'); k.weg([0, .7, 'lin']);
    du(k, { emo: [[0, 'worried'], [f, 'neutral'], [k.w('Satz') + .2, 'worried']], look: [[0, .1, 0], [f, .6, -.55]], pitch: [[0, 0], [f, 0], [f + .5, -.12]], noblink: true });
  });
  // RUECKBLICK: 4 Kueche, gestern Abend (Kap. 16): Mantel tropft, sie haelt die Karte. Spaeter Kulisse/Fahrt KUECHE von Kap. 16, Licht abends
  S(2, KUECHE[0], R(KUECHE, { tint: '#d6cfe6', off: -.05 }), k => {
    const g = k.w('nicht') - .1; k.trans('fade', .25); k.mood('traurig'); k.weg(1);
    k.actor(IRMI, { welt: T_IRMI, blick: [[0, 200], [g, 200]], kopf: [[0, 14], [g, 14], [g + .5, 38, 'io']], legs: 'sit', seat: E.sitzE(k, IRMI, .46), ruhig: true, noblink: true, emo: 'sad', look: [[0, 0, 1], [g, 0, 1], [g + .15, 0, .25]], pitch: [[0, .5], [g, .5], [g + .5, .05, 'io']], arms: { L: [.12, .5, 'grip', 0, 'front', undefined, .5], R: [-.1, .78, 'relax', 0, 'front', undefined, .3] }, hold: { L: { p: 'e21_karte', y: 16, x: 66, s: .92, rot: 4, under: true } }, sp: { top: '#5f3d85' } });
    const m = k.p3(T_IRMI[0], T_IRMI[1], .5); k.draw((c, t) => { for (let i = 0; i < 5; i++) { const u = (t * .9 + i * .37) % 1, x = m.x + (i - 2) * m.ppm * .11, y = m.y + u * u * m.ppm * .42; shape(c, ell(x, y, m.ppm * .011, m.ppm * .019), '#a9dcff', { lw: 3, sh: false }); } }); k.sfx('drip', .3, .5); k.sfx('drip', 1.2, .4);
  });
  // ================= Z3 =================
  // 5 "Hingeguckt." DU gross, die Stirn arbeitet
  S(3, 'e2d_see_m3', { fahrt: 'e2d_see_ei3', off: -.1 }, k => {
    k.trans('fade', .25); k.mood('neugierig'); k.weg(0); du(k, { emo: [[0, 'neutral'], [.45, 'determined']], look: [.35, .35], tilt: [[0, 0], [.5, 0], [1.0, 4, 'io']], noblink: true });
  });
  // 6 Halbprofil, er redet mit sich
  S([3, 'Wer'], 'e2d_see_m3', { fahrt: 'e2d_see_e21h', off: -.05 }, k => {
    k.weg([0, 1, 'lin']); du(k, { emo: 'neutral', look: [[0, .2, -.2], [.9, .2, -.2], [1.05, .2, .3]], tilt: [[0, 0], [.4, -5, 'io']], arms: { L: [.2, .8, 'relax', 0, 'front'], R: [-.5, -.02, 'fist', 0, 'front'] } });
  });
  // ================= Z4 bis Z6: schnelle Rueckblicke =================
  // RUECKBLICK: 7 Gartenhaus: der Wecker rasselt, Irmi giesst seelenruhig. Spaeter Gartenhaus von Kap. 02 (Wecker auf dem Fensterbrett)
  S(4, GARTENHAUS[0], R(GARTENHAUS, { off: -.05 }), k => {
    k.trans('fade', .2); k.weg(.6); k.schaerfe(3, 5);
    k.actor(IRMI, { welt: [.92, .15], blick: 215, ruhig: true, noblink: true, emo: 'calm', look: [0, .8], pitch: .35, arms: { L: [.3, .9, 'relax'], R: [.12, .34, 'grip', 0, 'front', undefined, .62] }, hold: { R: { p: 'e21_giess', x: 44, y: 52, s: 1.15, giesst: 1, rot: 16 } } });
    k.prop('e21_wecker', { welt: [-.32, -.35], hoch: .72, s: 1.35, tisch: 1, schatten: .6 }); for (let i = 0; i < 8; i++) k.sfx('bell', i * .32, .32);
  });
  // RUECKBLICK: 8 Herr Quast am Fenster, Kissen auf beiden Ohren. Spaeter Quasts Fenster von Kap. 08
  S([4, 'Und'], QUASTFENSTER[0], R(QUASTFENSTER, { off: -.06 }), k => {
    k.weg(.5); k.schaerfe(2.5, 9); const z = Math.sin(k.t * 46) * 2, M = [-.2, -4.9], H0 = 1.32;
    k.actor(QUAST, { welt: [M[0], M[1], -.02], dreh: 6, dx: z, ruhig: true, noblink: true, emo: 'tired', look: [0, .1], arms: { L: [.62, -.42, 'fist', 0, 'front'], R: [.62, -.42, 'fist', 0, 'front'] }, sp: { outfit: 'shirt', pattern: 'stripes', top: '#cfe0f5', top2: '#8fb0dc', hat: undefined }, front: (c, i) => { for (const d of [-1, 1]) { c.save(); c.translate(i.head[0] + d * 158, i.head[1] + 6); c.rotate(d * .08); shape(c, rr(-52, -118, 104, 236, 46), '#fffaf0', { shW: 34 }); line(c, [[d * 14, -70], [d * 24, 0], [d * 10, 74]], 5, '#cdd6ea'); c.restore(); } } });
    const a = k.p3(M[0], M[1] - .35, 0), m = a.ppm; k.draw(c => { const x0 = a.x - .72 * m, x1 = a.x + .72 * m, y = a.y - .92 * m; for (const x of [x0, x1]) shape(c, rr(x - .05 * m, -60, .1 * m, y + 60, 6), '#fffaf0', { lw: 9, shW: 12 }); shape(c, rr(x0 - .16 * m, y, x1 - x0 + .32 * m, .14 * m, 10), '#fffaf0', { lw: 10, shW: 18 }); });
    for (let i = 0; i < 7; i++) k.sfx('bell', i * .32, .14);
  });
  // RUECKBLICK: 9 Park (Kap. 01): zweihundert Tauben gehen hoch, sie streut Kruemel. Spaeter Parkbank von Kap. 01
  const bank = (k, o) => k.actor(IRMI, { welt: [-6.2, -5.17, .566], blick: 138, kopf: -32, legs: 'sit', seat: E.sitzE(k, IRMI, .49), tiefe: -.14, ruhig: true, noblink: true, emo: 'neutral', ...o });
  const streut = (k, ab = 0) => { const u = ((k.t - ab) % 1.05 + 1.05) % 1.05; return { L: [-.2, .8, 'relax', 0, 'front'], R: [.34 + .22 * Math.sin(Math.min(1, u / .5) * Math.PI), .42, 'open', 0, 'front', undefined, .5] }; };
  const kruemel = (k, r) => k.draw((c, t) => { for (let i = 0; i < 9; i++) { const u = (t / 1.05 + i * .045) % 1; if (u < .22 || u > .85) continue; const q = (u - .22) / .63, x = r.handR[0] + (30 + i * 13) * q * r.s * 2.6, y = r.handR[1] + (q * q * 300 - q * 30) * r.s * 1.6; c.fillStyle = '#c98f4a'; c.beginPath(); c.arc(x, y, 7 * r.s * 1.6, 0, 7); c.fill(); } });
  const tauben = (k, n, t0, o = {}) => k.draw((c, t) => { for (let i = 0; i < n; i++) { const w = H.rnd(i * 3 + 1), v = H.rnd(i * 7 + 2), g = H.rnd(i * 5 + 3), u = t - t0 - w * .35; if (u < -.6) continue; const f = Math.max(0, u), x = 960 + (v - .5) * 2300 + (v - .5) * 900 * f, y = 1010 + g * 130 - f * (820 + 620 * w) - f * f * 160, s = .55 + g * 1.0; if (y < -120) continue; c.save(); c.translate(x, y); c.scale((v < .5 ? -1 : 1) * s, s); c.rotate(-.35 * Math.min(1, f * 4)); P.draw(c, 'pigeon', { fly: u > 0 ? 1 : 0, seed: i, color: ['#8f9cc4', '#a9b3d0', '#7f8ab0', '#c4c0cf'][i % 4] }, t); c.restore(); } });
  S(5, PARK[0], R(PARK, { off: -.05 }), k => {
    k.weg(0); const r = bank(k, { arms: streut(k), look: [0, .5] }); kruemel(k, r); tauben(k, 70, .12); k.sfx('flap', .1, 1); k.sfx('flap', .4, .9); k.sfx('flap', .8, .6);
  });
  // RUECKBLICK: 10 ... und sie streut weiter. Eine Feder
  S([5, 'und'], PARK[0], R(PARK, { off: -.04 }), k => {
    k.weg(1); const r = bank(k, { arms: streut(k, .1), look: [0, .5], emo: 'smile' }); kruemel(k, r);
    k.draw((c, t) => { for (const [x, y0, p] of [[620, 60, 0], [1290, -120, 1.5]]) { const y = y0 + t * 210; c.save(); c.translate(x + Math.sin(t * 2.6 + p) * 70, y); c.rotate(Math.sin(t * 2.6 + p + 1.2) * .7); shape(c, ell(0, 0, 46, 12), '#dfe4f2', { lw: 6, sh: false }); line(c, [[-56, 0], [40, 0]], 4); c.restore(); } });
  });
  // RUECKBLICK: 11 Vierzig Nachbarn mit Augenringen vor der Tuer (Kap. 08). Spaeter Haustuer von Kap. 08
  const N = ['m1', 'm2', 'm3', 'm4', 'm6', 'm7', 'm8', 'm9', 'm11', 'm12', 'm13', 'm14', 'm16', 'm17', 'm18', 'm19', 'm21', 'm22', 'm23', 'm24'];
  const nachbarn = (k, o = {}) => { for (let r = 3; r >= 0; r--) for (let i = 0; i < 9 + r; i++) { const j = r * 11 + i, n = N[(j * 7 + r) % 20], x = -.2 + (i - (8 + r) / 2) * (.74 + r * .05), y = -3.05 + r * .62; k.actor(n, { welt: [x, y, .05], zu: o.zu || [-.35, -6.6], ruhig: true, noblink: true, emo: ['tired', 'deadpan', 'tired'][j % 3], arms: ['down', 'crossed', 'down', 'down', 'hips'][j % 5], tilt: (H.rnd(j) - .5) * 9, sp: { bags: 1 }, schlag: r ? 0 : undefined, ...(o.mehr ? o.mehr(j) : {}) }); } };
  S(6, STRASSE[0], R(STRASSE, { off: -.05 }), k => { k.weg(.5); nachbarn(k); });
  // RUECKBLICK: 12 Irmi davor, streckt sich
  S([6, 'und'], STRASSE[0], R(STRASSE, { off: -.04 }), k => {
    k.weg(.5); const s = .35, e = k.w('geschlafen') + .15; nachbarn(k, { zu: [-.3, -4.9], mehr: () => ({ weich: 3.5 }) });
    k.actor(IRMI, { welt: [-.32, -4.75, .05], dreh: 8, ruhig: true, noblink: true, emo: [[0, 'calm'], [s, 'calm'], [e + .5, 'smile']], arms: [[0, 'down'], [s, 'up'], [e + .35, 'hips']], lean: [[0, 0], [s, 0], [s + .5, -5, 'io'], [e, -5], [e + .4, 0, 'io']], sp: { outfit: 'cardigan', top: '#f2c9d8', top2: '#fff6ea', pants: '#f2c9d8', shoes: '#e88aa8' } }); k.sfx('chirp', .3, .4);
  });
  // ================= Z7 =================
  // 13 DU versteht. Nichts bewegt sich ausser den Augen
  S(7, 'e2d_see_m3', { fahrt: 'e2d_see_ei3', off: -.08 }, k => {
    k.trans('fade', .25); k.mood('keine'); k.weg(0); const n = k.w('nicht'); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.06, 'lin']]);
    du(k, { emo: [[0, 'neutral'], [n + .1, 'surprised']], look: [[0, .35, .3], [n, 0, 0]], noblink: true });
  });
  // 14 Sie hoert gar nichts. Irmi, Stille. Stehen lassen
  S([7, 'Sie'], 'e2d_see_leer', { fahrt: 'e2d_see_el2', off: -.06 }, k => {
    k.weg([0, .5, 'lin']); k.schaerfe(2.4, 6); leute(k, { weit: 30 }); irmi(k, { ohne: 1, blick: 100, kopf: 8, look: [.35, 0], emo: 'neutral', noblink: true });
  });
  // ================= Z8 bis Z10 =================
  const stuhl = (k, xy, dreh) => k.prop('e_klappstuhl', { welt: xy, dreh, schatten: .5 });
  const amTisch = (k, name, xy, o) => k.actor(name, { welt: xy, legs: 'sit', seat: E.sitzE(k, name, .46), ruhig: true, tiefe: -.1, arms: 'lap', ...o });
  const lampe = (k, o = {}) => k.prop('e21_lampe', { welt: [1.98, .5], hoch: 1.62, s: .9, schatten: 0, ...o });
  // RUECKBLICK: 15 Kueche, Abendbrot (Kap. 05): Irmi schaut auf DUs Mund. Spaeter Kueche von Kap. 05
  S(8, KUECHE[0], R(KUECHE, { off: -.06 }), k => {
    k.trans('fade', .25); k.mood('neugierig'); k.weg(1); amTisch(k, IRMI, T_IRMI, { blick: 200, kopf: 14, look: [0, .3], emo: [[0, 'neutral'], [k.w('verstanden'), 'smile']], noblink: true });
  });
  // RUECKBLICK: 16 Beide am Tisch, genau gegenueber: DU redet, sie liest
  S([8, 'Bei'], KUECHE[0], R(KUECHE, { off: -.06 }), k => {
    const g = k.w('Lampe') - .45; k.weg([0, .12, 'lin']); stuhl(k, T_IRMI, -76); amTisch(k, IRMI, T_IRMI, { blick: 182, look: [0, .25], emo: 'neutral', noblink: true, arms: [[0, 'lap'], [g, { L: [.2, .85, 'relax'], R: [.2, -.35, 'grip', 0, 'front', undefined, .8] }]] });
    amTisch(k, DU, T_DU, { blick: 0, emo: 'neutral', talk: k.t < 1.1 ? .35 + .35 * Math.sin(k.t * 17) : 0, noblink: true }); lampe(k, { kipp: k.kf([[0, 0], [g + .2, 0], [g + .7, 24, 'io']]) }); k.sfx('squeak', g + .3, .4);
  });
  // DU am Tisch, Lampe voll im Gesicht (gleicher Ausschnitt wie Zeile 16 auf dem See)
  const lampengesicht = (k, o = {}, cx = 1000, cy = 610, rad = 500) => { const r = gross(k, DU, cx, cy, rad, { dreh: 10, ...o }); k.draw(c => { c.translate(cx + rad * 1.42, cy - rad * 1.0); c.scale(rad / 330, rad / 330); c.rotate(.75); P.draw(c, 'e21_lampe', {}, 0); }); E.fleck(k, cx + rad * 1.05, cy - rad * .62, rad * .7, .4); E.fleck(k, cx + rad * .15, cy, rad * 1.2, .16); return r; };
  // RUECKBLICK: 17 Lampe in DUs Gesicht. Wie bei der Polizei
  S([8, 'Lampe'], KUECHE[0], R(KUECHE, { off: -.02 }), k => { k.weg(1); k.schaerfe(1.6, 7); lampengesicht(k, { emo: [[0, 'annoyed'], [.7, 'deadpan']] }); k.sfx('click', .02, .6); });
  // RUECKBLICK: 18 Kinderzimmer (Kap. 02): DU steckt halb unterm Bett, Irmi wartet. Spaeter Bett von Kap. 02
  S(9, KINDERZIMMER[0], R(KINDERZIMMER, { off: -.12 }), k => {
    k.weg(0); k.draw(c => { c.beginPath(); c.moveTo(1404, 300); c.lineTo(1920, 300); c.lineTo(1920, 1080); c.lineTo(1404, 1080); c.closePath(); c.clip(); const w = Math.sin(k.t * 5) * 1.5 * (k.t < 1.9 ? 1 : 0); k.actor(DU, { at: [1395, 912, 620], rot: -82 + w, dreh: -80, ruhig: true, legs: 'stand', arms: 'up', shadow: false }); });
    k.actor(IRMI, { welt: [-.1, -.42], blick: -6, ruhig: true, noblink: true, emo: 'neutral', look: [0, .8], pitch: .25, arms: [[0, 'down'], [.35, 'hips']] });
  });
  // RUECKBLICK: 19 Irmis Augen gross: sie gleiten auf den Mund
  S(10, KUECHE[0], R(KUECHE, { off: -.12 }), k => {
    k.weg(1); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.07, 'lin']]); k.schaerfe(1.3, 7); const a = k.w('liest');
    gross(k, IRMI, 950, 640, 600, { dreh: -14, look: [[0, -.1, -.1], [a, -.15, .6]], pitch: [[0, 0], [a, 0], [a + .4, .1, 'io']] });
  });
  // RUECKBLICK: 20 DUs Mund formt "Oslo". Eine Sekunde stehen
  S([10, 'Mund'], KUECHE[0], R(KUECHE, { off: -.1 }), k => {
    k.weg(1); k.schaerfe(1.2, 8); const o = .5; lampengesicht(k, { dreh: 8, talk: [[0, 0], [o, 0], [o + .16, .62, 'io'], [o + .36, .3, 'io'], [o + .52, .12, 'io'], [o + .7, .7, 'io'], [o + .98, 0, 'io']] }, 960, 250, 860);
  });
  // ================= Z11 =================
  // 21 Wasser am Bauch
  S(11, 'e2d_see_m3', { fahrt: 'e2d_see_ei1', off: -.05 }, k => {
    k.trans('fade', .25); k.mood('spannung'); k.weg([0, .35, 'lin']); du(k, { emo: 'worried', look: [[0, 0, .9], [k.w('Bauch') + .15, 0, 0]], arms: { L: [.55, .3, 'open'], R: [.55, .3, 'open'] } }); k.sfx('bubbles', .3, .6);
  });
  const paddel = k => { const p = k.t * 7.5, a = s => .52 + .24 * Math.sin(p + s), v = s => .35 + .4 * Math.cos(p + s); return { L: [.5, a(0), 'open', 0, 'front', undefined, v(0)], R: [.5, a(Math.PI), 'open', 0, 'front', undefined, v(Math.PI)] }; };
  const spritz = (k, r) => k.draw((c, t) => { for (const [h, s] of [[r.handL, 0], [r.handR, Math.PI]]) { const u = ((t * 7.5 + s - 1.2) / 6.2832 % 1 + 1) % 1; if (u > .55) continue; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .33, q = u * 2.0, R0 = r.r * (.6 + (i % 3) * .18) * q; shape(c, ell(h[0] + Math.cos(a) * R0, h[1] + 14 + Math.sin(a) * R0 * 1.1 + q * q * r.r * .4, r.r * .055 * (1.3 - q)), '#d9f3ff', { lw: 3, sh: false }); } } });
  // 22 Paddeln mit beiden Haenden
  S([11, 'Du'], 'e2d_see_m3', { fahrt: 'e2d_see_ei2', off: -.06 }, k => {
    k.weg([.2, .9, 'lin']); const r = du(k, { emo: 'determined', arms: paddel(k), lean: Math.sin(k.t * 7.5) * 3, noblink: true }); spritz(k, r); k.sfx('splash', .2, .5); k.sfx('splash', .62, .45); k.sfx('splash', 1.04, .5); k.sfx('splash', 1.46, .4);
  });
  // 23 Der Schwan dreht: die Kamera schwingt mit herum, bis Irmi genau vorn liegt
  S([11, 'drehst'], 'e2d_see_m3', { fahrt: 'e2d_see_e21c', off: -.06 }, k => {
    const e = k.w('genau'); k.weg([[0, 0], [e + .35, .97, 'io'], [k.d, 1, 'lin']]); if (k.t > e - .6) { leute(k, { weit: 110 }); irmi(k, { blick: ZUM_REIHER }); }
    const r = du(k, { emo: 'determined', arms: k.t < e - .1 ? paddel(k) : 'lap', lean: k.t < e ? Math.sin(k.t * 7.5) * 3 : 0 }); if (k.t < e - .1) spritz(k, r); k.sfx('splash', .15, .5); k.sfx('splash', .6, .45); k.sfx('splash', 1.05, .4); k.sfx('creak', .5, .4);
  });
  // ================= Z12: Gegenlicht =================
  // 24 Tief von vorn, die Sonne genau hinter ihm
  S(12, 'e2d_see_m3', { fahrt: 'e2d_see_e21i', off: -.05 }, k => {
    const s = k.w('Sonne') - .1; k.weg([0, .8, 'lin']); const p = k.p3(...E.boot('m3')(-3.2, 1.35, 2.35)); sonne(k, p.x, p.y, 74);
    du(k, { rand: .022, emo: [[0, 'neutral'], [s + .3, 'worried']], blick: E.O.schwan.m3.kurs, look: [[0, 0, 0], [s, -.7, -.6], [k.w('Rücken') + .3, 0, 0]] }, 1); E.fleck(k, p.x, p.y, 520, .28);
  });
  // 25 Dein Gesicht ist dunkel. Der Mund geht, man sieht ihn kaum
  S([12, 'Dein'], 'e2d_see_m3', { fahrt: 'e2d_see_ei3', off: -.05 }, k => {
    k.weg(0); du(k, { emo: 'worried', talk: [[0, 0], [.15, .5], [.4, .1], [.65, .6], [.95, 0]], noblink: true }, 1);
  });
  // 26 Und Irmi guckt auf den Reiher
  S([12, 'Und'], 'e2d_see_leer', { fahrt: 'e2d_see_el1', off: -.05 }, k => { k.weg([0, .6, 'lin']); k.schaerfe(3.4, 5); leute(k, { weit: 30 }); irmi(k, { blick: ZUM_REIHER }); });
  // 27 Der Reiher. Er macht nichts. Wie jeden Sonntag
  S([12, 'Reiher'], 'e2d_see_leer', { fahrt: 'e2d_see_e21r', off: -.12 }, k => { k.weg(0); k.prop('e2d_reiher', { welt: [E.ort.reiher[0], E.ort.reiher[1], E.ort.reiher[2] + .02], s: 1.25 }); maske(k); });
  // ================= Z13: die Kanne =================
  const kannePos = (k, a, b) => { const u = k.kf([[0, 0], [k.d, 1, 'lin']]), q = E.boot('m3')(mix(a[0], b[0], u), mix(a[1], b[1], u), 0); return [q[0], q[1], E.WZ - .1 + Math.sin(k.t * 2.6) * .012]; };
  // 28 Da schwimmt sie vorbei, DU schaut hinterher
  S(13, 'e2d_see_m3', { fahrt: 'e2d_see_e21j', off: -.05 }, k => {
    k.weg([0, .6, 'lin']); k.mood('neugierig'); const w = kannePos(k, [.12, -.42], [-.62, -.52]), p = k.p3(w[0], w[1], E.WZ);
    du(k, { look: [k.kf([[0, .7], [k.d, -.15, 'lin']]), .5], kopf: k.kf([[0, 25], [k.d, -5, 'lin']]), emo: [[0, 'neutral'], [k.w('Thermoskanne') + .1, 'curious']], noblink: true }, .8);
    k.draw((c, t) => { for (let i = 0; i < 3; i++) { const u = (t * .4 + i / 3) % 1; c.beginPath(); c.ellipse(p.x, p.y, p.ppm * (.1 + u * .22), p.ppm * (.04 + u * .09), 0, 0, 7); c.strokeStyle = `rgba(235,250,255,${.8 * (1 - u)})`; c.lineWidth = 5; c.stroke(); } });
    k.prop('e_kanne', { welt: w, rot: 16 + Math.sin(k.t * 2.1) * 6, s: 1.25, schatten: 0, glanz: k.kf([[0, .1], [1.2, .1], [1.6, .55, 'io'], [k.d, .3]]), weit: 3 }); k.sfx('drip', .2, .5);
  });
  // 29 Silber. Blitzblank: er haelt sie vor sich, das Licht laeuft ueber den Bauch
  S([13, 'Silber'], 'e2d_see_m3', { fahrt: 'e2d_see_ei2', off: -.1 }, k => {
    const b = k.w('Blitzblank'); k.weg([.3, .8, 'lin']); du(k, { emo: [[0, 'curious'], [b + .5, 'smug']], look: [[0, -.6, .35], [b + .35, -.6, .35], [b + .5, 0, 0]], kopf: [[0, -14], [b + .35, -14], [b + .85, 0, 'io']], noblink: true, arms: { L: [.75, -.12, 'grip', 0, 'front', undefined, .35], R: [.2, .8, 'relax', 0, 'front'] }, hold: kanne(k.kf([[0, .12], [b, .12], [b + .2, .75, 'out'], [b + .6, .4, 'io']]), -8) }, .85); k.sfx('ding', b + .05, .5);
  });
  // ================= Z14: der Fleck =================
  // 30 Kanne in die Sonne
  S(14, 'e2d_see_m3', { fahrt: 'e2d_see_e21h', off: -.05 }, k => {
    const h = k.w('hältst'), s = k.w('Sonne'); k.weg([0, .5, 'lin']); du(k, { emo: 'determined', noblink: true, look: [[0, .2, -.1], [s, .5, 0]], arms: [[0, { L: [.2, .45, 'grip', 0, 'front', undefined, .8], R: [.2, .8, 'relax', 0, 'front'] }], [h, { L: [.0, -.14, 'grip', 0, 'front', undefined, 1.25], R: [.2, .8, 'relax', 0, 'front'] }]], hold: kanne(k.kf([[0, .2], [s - .05, .2], [s + .15, 1.15, 'out'], [k.d, .85]]), k.kf([[0, 0], [s - .1, 0], [s + .2, 14, 'io']])) }, .85); k.sfx('ding', s, .5);
  });
  // 31 Der Fleck springt uebers Wasser
  S([14, 'Ein'], 'e2d_see_m3', { fahrt: 'e2d_see_e21a', off: -.05 }, k => {
    const a = k.w('Fleck') - .1, b = k.we('Wasser') + .1; k.weg([.5, 1, 'lin']); leute(k, { weit: 110 }); irmi(k, { blick: ZUM_REIHER });
    const V = [[4.5, -1.6], [9, -1.5], [17, -1.0], [34, -.6], [79.2, .2]].map(q => { const w = E.boot('m3')(q[0], q[1], 0); return k.p3(w[0], w[1], E.WZ); }); V[4].y -= V[4].ppm * 1.2;
    const u = Math.max(0, Math.min(3.999, k.kf([[a, 0], [b, 4, 'lin']]))), i = Math.floor(u), q = u - i, A = V[i], B = V[i + 1], x = mix(A.x, B.x, q), y = mix(A.y, B.y, q) - Math.sin(q * Math.PI) * [230, 150, 90, 50][i], gr = mix(A.ppm, B.ppm, q), rad = Math.max(36, gr * .3), fl = 1 - .7 * Math.pow(Math.abs(q - .5) * 2, 6);
    if (k.t > a) { k.draw(c => { for (let j = 0; j <= i; j++) { const p = V[j], z = (k.t - a) - j * (b - a) / 4; if (z < 0 || z > .7 || j > 3) continue; c.save(); c.translate(p.x, p.y); c.scale(1, .22); c.beginPath(); c.arc(0, 0, p.ppm * (.25 + z * .8), 0, 7); c.strokeStyle = `rgba(255,252,220,${.9 * (1 - z / .7)})`; c.lineWidth = Math.max(3, p.ppm * .06); c.stroke(); c.restore(); } }); E.fleck(k, x, y, rad * 2.6, .8, fl); E.fleck(k, x, y, rad, 1, fl); }
    du(k, { emo: 'determined', arms: { L: [1.0, -.1, 'grip', 0, 'front', undefined, .3], R: [.2, .8, 'relax', 0, 'front'] }, hold: kanne(k.kf([[0, .7], [a, .8], [a + .3, .4]]), 14) }); for (let j = 0; j < 4; j++) k.sfx('plopp', a + j * (b - a) / 4, .45);
  });
  // 32 Genau in ihr Fernglas
  S([14, 'Genau'], 'e2d_see_leer', { fahrt: 'e2d_see_el1', off: -.05 }, k => {
    const f = k.w('Fernglas'); k.weg([.6, 1, 'lin']); k.schaerfe(3.4, 5); leute(k, { weit: 30 });
    const r = irmi(k, { blick: ZUM_REIHER, blitz: k.kf([[0, 0], [f, 0], [f + .1, 1.3, 'out'], [f + .5, .6, 'io'], [k.d, .7]]) }); if (k.t < f) { const u = Math.max(0, k.t - f + .55) / .55; if (u > 0) E.fleck(k, mix(1700, r.head[0] + r.r * .8, u), mix(980, r.head[1], u), 110, .95); } k.sfx('ding', f, .7);
  });
  // ================= Z15 =================
  // 33 Das Fernglas zuckt. Es dreht sich. Zu dir
  S(15, 'e2d_see_leer', { fahrt: 'e2d_see_el2', off: -.05 }, k => {
    const z = k.w('zuckt'), d = k.w('dreht'), e = k.w('Zu', 2) + .05; k.mood('spannung'); k.weg([0, 1, 'lin']); k.schaerfe(2.4, 6); leute(k, { weit: 30 });
    irmi(k, { blick: [[0, ZUM_REIHER], [d - .1, ZUM_REIHER], [e, 82, 'io']], kopf: [[0, 0], [z, 0], [z + .08, -7, 'out'], [z + .28, 0, 'io'], [z + .38, -4, 'out'], [z + .55, 0, 'io']], blitz: k.kf([[0, .7], [z + .3, .7], [z + .5, 0], [e - .1, 0], [e + .1, .7, 'out'], [k.d, .25, 'io']]) }); k.sfx('squeak', d, .3);
  });
  // ================= Z16: das Licht auf DUs Gesicht =================
  // 34 DU kippt die Kanne. Der Fleck wandert vom Wasser hoch, ueber das Kinn, aufs Gesicht
  S(16, 'e2d_see_m3', { fahrt: 'e2d_see_e21d', off: -.05 }, k => {
    const g = k.w('kippst'), a = k.w('Jetzt') - .1, e = k.w('Gesicht') + .1; k.mood('gross'); k.weg([[0, 0], [a, .12, 'lin'], [e + .3, .95, 'io'], [k.d, 1, 'lin']]);
    licht(k, { noblink: true, emo: [[0, 'determined'], [e - .1, 'neutral']], look: [[0, -.4, .4], [a + .2, -.2, .5], [e - .1, 0, 0]], arms: { L: [.42, .2, 'grip', 0, 'front', undefined, .5], R: [.2, .8, 'relax', 0, 'front'] }, hold: kanne(k.kf([[0, .9], [g, .9], [g + .5, .5, 'io']]), k.kf([[0, 14], [g, 14], [a + .3, -26, 'io']])) }, k.kf([[0, 0], [a, .06], [e, 1, 'io']])); k.sfx('shiver', a, .25);
  });
  // RUECKBLICK: 35 Wie die Lampe in der Kueche (gleicher Ausschnitt). Spaeter Kueche von Kap. 05
  S([16, 'Wie'], KUECHE[0], R(KUECHE, { off: -.05 }), k => { k.weg(1); k.schaerfe(1.6, 7); lampengesicht(k, { emo: 'neutral' }); });
  // ================= Z17 bis Z19: DU spricht, Irmi liest =================
  // 36 "Irmi."
  S(17, 'e2d_see_m3', { fahrt: 'e2d_see_ei3', off: -.42 }, k => { k.weg(0); licht(k, { emo: 'neutral', noblink: true }, 1); });
  // 37 Durchs Fernglas: "Mein Fuss klemmt."
  S(18, 'e2d_see_m3', { fahrt: 'e2d_see_e21f', off: -.12 }, k => { k.weg(0); licht(k, { emo: 'worried', noblink: true }, 1, 1.1); maske(k); });
  // 38 "Der Schwan geht unter." Halbprofil, das Wasser am Bauch
  S([18, 'Der'], 'e2d_see_m3', { fahrt: 'e2d_see_e21h', off: -.06 }, k => { k.weg([0, .7, 'lin']); licht(k, { emo: 'worried', noblink: true }, 1); });
  // 39 "Hilf mir." Ganz gross
  S(19, 'e2d_see_m3', { fahrt: 'e2d_see_ei3', off: -.3 }, k => { k.weg(0); k.cam([[0, 960, 560, 1.1], [k.d, 960, 560, 1.18, 'lin']]); licht(k, { emo: 'sad', noblink: true }, 1); });
  // 40 Irmi nimmt das Fernglas herunter. Ihre Lippen gehen mit: Hilf mir.
  S(19, 'e2d_see_leer', { fahrt: 'e2d_see_e21n', off: .82 }, k => {
    const r = .12; k.weg([0, .3, 'lin']); k.schaerfe(2.4, 6); leute(k, { weit: 30 }); const v = k.kf([[0, 0], [r, 0], [r + .8, 1, 'io']]);
    irmi(k, { ohne: 1, blick: 84, noblink: true, emo: 'neutral', look: [0, .15], talk: [[0, 0], [r + .8, 0], [r + .9, .3], [r + 1.03, .07], [r + 1.14, .26], [r + 1.28, 0]], arms: { L: [mix(.02, -.12, v), mix(-.5, .52, v), 'grip', 0, 'front', undefined, .45], R: [mix(.02, -.12, v), mix(-.5, .52, v), 'grip', 0, 'front', undefined, .45] }, front: (c, i) => { c.save(); c.translate((i.aL.h[0] + i.aR.h[0]) / 2, (i.aL.h[1] + i.aR.h[1]) / 2 - 6); P.draw(c, 'e_glas', { lose: 1, w: 0 }, 0); c.restore(); } });
  });
  // ================= Z20 =================
  // 41 Achtzig Meter: der ganze See von der Seite
  S([20, 'Meter'], 'e2d_see_m3', { fahrt: 'e2d_see_e21g', off: .02 }, k => { k.mood('keine'); k.weg(0); leute(k, { weit: 200 }); irmi(k, { ohne: 1, blick: 90 }); du(k, {}); k.sfx('wind', .1, .3); });
  // 42 Null Dezibel: weit hinter DU, winzig, still
  S([20, 'Null'], 'e2d_see_m3', { fahrt: 'e2d_see_e21k', off: -.06 }, k => { k.weg([0, .5, 'lin']); leute(k, { weit: 200 }); irmi(k, { ohne: 1, blick: 90 }); du(k, {}); });
  // ================= Z21, Z22 =================
  // 43 Tante Irmi nickt. Einmal, langsam. Dann steht das Bild
  S(21, 'e2d_see_leer', { fahrt: 'e2d_see_e21n', off: -.1 }, k => {
    const n = k.w('nickt') - .1; k.mood('gross'); k.weg([[0, .3], [k.d, 1, 'lin']]); k.schaerfe(2.4, 6); leute(k, { weit: 30 });
    irmi(k, { ohne: 1, blick: 84, noblink: true, emo: 'neutral', look: [0, .15], pitch: [[0, 0], [n, 0], [n + .65, 1.5, 'io'], [n + .85, 1.5], [n + 1.6, 0, 'io']], tilt: 0, arms: { L: [-.12, .52, 'grip', 0, 'front', undefined, .45], R: [-.12, .52, 'grip', 0, 'front', undefined, .45] }, front: (c, i) => { c.save(); c.translate((i.aL.h[0] + i.aR.h[0]) / 2, (i.aL.h[1] + i.aR.h[1]) / 2 - 6); P.draw(c, 'e_glas', { lose: 1, w: 0 }, 0); c.restore(); } });
  });
};
