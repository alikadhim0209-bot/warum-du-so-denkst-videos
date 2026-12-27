// Kapitel 14 hut (Teil C). Samstagvormittag, Sonne. Kueche (t), dann Wohnungstuer und Treppenhaus (tk), ein Blick unter DUs Bett.
// Aufbau: Alles ist leicht, bis der Bote DU ansieht (Z14). Ab da keine Musik, bis Mama hinter der Tuer ruft.
// Seiten: DU sitzt auf dem rechten Stuhl und schaut zu Mama nach links. Loeffel und Klinke immer in der eigenen rechten Hand (L, bunter Aermel).
// Die Wohnungstuer wurde am Mittwoch verbraucht: schwarzer Ring innen, sie geht aber mit der eigenen Klinke normal auf.
module.exports = (S, T) => {
  const H = require('./_h')(T), C = require('./_teil_c')(T, H), { A, mix, gl } = H, { P, shape, line, ell, poly, rr, smooth, rnd, clamp, shade } = T, TU = require('../../engine/tuer'), HA = require('../../engine/haende'), D = Math.PI / 180;
  const kue = (n, o) => ({ fahrt: 'e11_kueche_t_' + n, ...o }), fl = (n, o) => ({ fahrt: 'e11_flur_tk_' + n, ...o });

  // Mienen ohne aufgeklebten Schweisstropfen (scared und awkward haben ihn fest eingebaut)
  Object.assign(T.EMO, { c14_auf: { eyes: 'open', brow: [16, 6], mouth: 'O' }, c14_kaut: { eyes: 'happy', brow: [16, 6], mouth: 'smile', blush: 1 }, c14_scared: { eyes: 'wide', brow: [24, 26], mouth: 'wavy' }, c14_ertappt: { eyes: 'open', brow: [17, 14], mouth: 'crooked' }, c14_verlegen: { eyes: 'open', brow: [10, 16], mouth: 'crooked' }, c14_still: { eyes: 'open', brow: [8, 13], mouth: 'flat' }, c14_ahnt: { eyes: 'open', brow: [16, 20], mouth: 'flat' }, c14_mild: { eyes: 'open', brow: [5, 5], mouth: 'smile', lid: .1 } });

  // ---------- Requisiten (400 Einheiten = 1 m) ----------
  // Kleiderbuerste mit Stiel, 24 cm: Ursprung = Griff, Kopf zeigt nach rechts, Borsten unten
  P.reg('c14_buerste', c => { shape(c, rr(24, 2, 56, 17, 3), '#f3e8cd', { lw: 5, sh: false }); for (let i = 0; i < 9; i++) line(c, [[29 + i * 5.8, 5], [29 + i * 5.9, 18]], 2, '#a88a5c'); shape(c, k => { k.moveTo(-24, -7); k.quadraticCurveTo(0, -11, 20, -8); k.quadraticCurveTo(50, -17, 80, -9); k.quadraticCurveTo(89, -1, 80, 5); k.lineTo(22, 5); k.quadraticCurveTo(0, 7, -24, 5); k.quadraticCurveTo(-31, -1, -24, -7); k.closePath(); }, '#c47a3f', { lw: 6, shW: 6 }); line(c, [[28, -5], [70, -5]], 3, 'rgba(255,255,255,.45)'); });
  // Loeffel, 17 cm. Ursprung = Griffstelle, Schoepfer zeigt nach oben. o.voll = etwas drauf
  P.reg('c14_loeffel', (c, o) => { c.rotate((o.nei || 0) * D); line(c, [[0, 14], [0, -48]], 11); line(c, [[0, 14], [0, -48]], 5, '#d5dbe6'); shape(c, ell(0, -62, 11, 16), '#d5dbe6', { lw: 5, shW: 4 }); if (o.voll) { shape(c, ell(0, -63, 9, 12), '#fffaf0', { lw: 2, sh: false }); shape(c, ell(-2, -67, 5.4, 4.4), '#dc9a45', { lw: 2.5, sh: false }); shape(c, ell(3, -58, 4.4, 3.8), '#c97f35', { lw: 2.5, sh: false }); } });
  // Muesli-Schale, 17 cm breit. Ursprung = Boden
  P.reg('c14_schale', (c, o, t) => { if (!o.vorn) { shape(c, ell(0, -27, 35, 8), '#e9e2d2', { lw: 5, sh: false }); shape(c, ell(0, -26, 29, 5.6), '#fffaf0', { lw: 2.5, sh: false }); for (let i = 0; i < 9; i++) shape(c, ell(-22 + i * 5.4 + rnd(i) * 3, -26 + (rnd(i + 5) - .5) * 5 + Math.sin(t * 2 + i) * .4, 4.6, 2.6), ['#dc9a45', '#c97f35', '#b8433f'][i % 3], { lw: 2.2, sh: false }); } shape(c, k => { k.moveTo(-35, -27); k.quadraticCurveTo(-32, -4, -15, 0); k.lineTo(15, 0); k.quadraticCurveTo(32, -4, 35, -27); k.quadraticCurveTo(0, -12, -35, -27); k.closePath(); }, '#58a5c8', { lw: 6, shW: 9 }); line(c, [[-27, -14], [0, -8], [27, -14]], 4, '#fff6e6'); });
  // Schlaghose, ueber die Vorderkante des Bretts gelegt: man sieht die Beine ab dem Knie
  P.reg('c14_hose', (c, o, t) => { c.save(); c.beginPath(); c.rect(-220, 0, 440, 400); c.clip(); c.translate(0, -140); P.draw(c, 'c11_hose', {}, t * .6); c.restore(); });
  // Weste quer ueber dem Brett: Schultern liegen oben (o.oben), die Knopfreihen haengen ueber die Vorderkante
  P.reg('c14_weste', (c, o, t) => { c.save(); c.beginPath(); c.rect(-120, o.oben ? 8 : 0, 240, o.oben ? 122 : 200); c.clip(); if (!o.oben) c.translate(0, -128); P.draw(c, 'c11_weste', {}, o.oben ? 0 : t * .5); c.restore(); if (o.oben) line(c, [[-78, 128], [78, 128]], 4, '#5a5870'); });
  // Postkarte mit Pinguin, 15 x 10 cm
  P.reg('c14_karte', (c, o, t) => { shape(c, rr(-31, -21, 62, 42, 2), '#fffdf6', { lw: 4.5, shW: 0 }); c.save(); c.beginPath(); c.rect(-28, -18, 56, 36); c.clip(); c.fillStyle = '#8fd0f0'; c.fillRect(-28, -18, 56, 36); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-28, 6); c.quadraticCurveTo(-8, 0, 28, 7); c.lineTo(28, 18); c.lineTo(-28, 18); c.fill(); c.fillStyle = '#d5eefb'; c.beginPath(); c.moveTo(6, 4); c.lineTo(15, -9); c.lineTo(21, -3); c.lineTo(28, 5); c.fill(); c.translate(-7, 15); c.scale(.07, .07); P.draw(c, 'pinguin', { dreh: 14, streif: 1, fluegel: .7 }, 0); c.restore(); });
  const namen = (c, w) => { c.rotate(-.06); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#2347a8'; c.lineWidth = w; c.beginPath(); c.moveTo(0, -13); c.bezierCurveTo(1, -6, 0, 0, -1, 3); c.bezierCurveTo(12, 3, 13, -15, -3, -13); c.moveTo(14, -7); c.bezierCurveTo(11, 4, 19, 4, 21, -6); c.bezierCurveTo(20, 1, 22, 4, 27, 0); c.bezierCurveTo(33, -5, 38, -9, 41, -14); c.moveTo(5, 8); c.quadraticCurveTo(20, 4, 36, 6); c.stroke(); };
  // Klemmbrett gross: Zettel, Unterschrift, Sand. o: { name, sand: Zeit seit dem Rieseln, karte }
  P.reg('c14_brett', (c, o, t) => {
    if (o.kipp) c.scale(Math.max(.06, Math.abs(Math.cos(o.kipp * Math.PI))), 1); P.draw(c, 'klemmbrett', { ...o, name: 0 }, t); if (o.seite ? o.seite === 'hinten' : o.inHand && !o.innen) return;
    if (o.name) { c.save(); c.translate(-23, 33); namen(c, o.gross ? 1.5 : 3); c.restore(); }
    if (o.koerner) { const u = o.sand === undefined ? -1 : o.sand; for (let i = 0; i < 240; i++) { // liegt auf der Zeile, rutscht erst langsam, faellt dann frei
      const x0 = -29 + 58 * rnd(i), y0 = 40 - Math.abs(rnd(i + 200) - .5) * 9 * (1 - Math.abs(x0) / 40), a = rnd(i + 77) * 1.5, s = u - a, bleibt = i % 5 === 0; let y = y0, x = x0; if (s > 0 && !bleibt) { const k0 = 60 - y0, tk = Math.sqrt(2 * k0 / 420); y = s < tk ? y0 + 210 * s * s : 60 + 420 * tk * (s - tk) + 1962 * (s - tk) ** 2; x += Math.sin(i * 3) * s * 2.2; }
      if (y > 260) continue; c.beginPath(); c.arc(x, y, (o.gross ? .38 : .7) + rnd(i + 9) * .5, 0, 7); c.fillStyle = ['#e9b866', '#d79a45', '#f4d08a'][i % 3]; c.fill(); if (y <= 60) { c.lineWidth = .16; c.strokeStyle = 'rgba(110,60,20,.7)'; c.stroke(); } } }
    if (o.karte) { c.save(); c.translate(0, -24); c.rotate(-.05); P.draw(c, 'c14_karte', {}, t); c.restore(); const z = Math.cos((o.klapp === undefined ? 1 : o.klapp) * Math.PI); if (o.klapp !== undefined) { c.save(); c.translate(0, -47); c.scale(1, z < 0 ? z * .24 : Math.max(.02, z)); shape(c, rr(-36, 0, 72, 98, 2), z < 0 ? '#e9e6f0' : '#ffffff', { lw: 4.5, sh: false }); if (z > .05) { for (let i = 0; i < 5; i++) line(c, [[-27, 17 + i * 13], [i % 2 ? 10 : 26, 17 + i * 13]], 3.2, 'rgba(60,70,140,.5)'); c.translate(-23, 80); namen(c, 1.5); } c.restore(); } shape(c, rr(-19, -68, 38, 17, 5), '#aeb6c8', { lw: 5.5, shW: 5 }); }
  });
  HA.GRIFFE.c14_brett = { griff: 'platte', bei: [4, 24], an: [0, 60], lage: 'steht', rand: 1 };

  // ---------- Helfer ----------
  // Figur hinter Brett oder Tisch: zweiter Durchgang nur fuer Unterarme und Haende, die ueber die Platte reichen (sonst verdeckt die Platte sie)
  const reicht = (k, zeig, o, arme, zwischen, zusatz) => { const r = zeig(o); if (zwischen) zwischen(); if (k.ctx.canvas.width < 100) return r; const c = k.ctx, s = r.s; c.save(); c.beginPath(); for (const [S, w = 24, l = .5, h = 44, dx = 0] of arme) { const a = r['hand' + S], b = [r.neck[0] + (S === 'L' ? -1 : 1) * 70 * s, r.neck[1] + 40 * s], g = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * l, n = [Math.sin(g) * w * s, -Math.cos(g) * w * s]; c.moveTo(a[0] + (h + dx) * s, a[1]); c.arc(a[0] + dx * s, a[1], h * s, 0, 7); c.moveTo(a[0] + n[0], a[1] + n[1]); c.lineTo(a[0] + Math.cos(g) * L + n[0], a[1] + Math.sin(g) * L + n[1]); c.lineTo(a[0] + Math.cos(g) * L - n[0], a[1] + Math.sin(g) * L - n[1]); c.lineTo(a[0] - n[0], a[1] - n[1]); c.closePath(); } c.clip(); zeig({ ...o, tiefe: -1.1, schatten: 0 }); c.restore(); if (zusatz) { c.save(); c.beginPath(); zusatz(c, r); c.clip(); zeig({ ...o, tiefe: -1.1, schatten: 0 }); c.restore(); } return r; };
  // Ding liegt flach in der Welt: x-Achse des Dings zeigt in Richtung dreh (Welt-Grad), y-Achse 90 Grad im Uhrzeigersinn dazu
  const liegt = (k, n, [x, y, z], dreh, s = 1, o = {}) => { const e = .2, w = dreh * D, a = k.p3(x, y, z), b = k.p3(x + Math.cos(w) * e, y + Math.sin(w) * e, z), d = k.p3(x + Math.sin(w) * e, y - Math.cos(w) * e, z), q = s / (400 * e); k.draw((c, t) => { c.transform((b.x - a.x) * q, (b.y - a.y) * q, (d.x - a.x) * q, (d.y - a.y) * q, a.x, a.y); P.draw(c, n, o, t); }); };
  const sonnenstaub = (k, n = 46) => H.staub(k, [-1.8, 2.6], [-.7, 1.5], [.8, 2.2], n, { wind: .05, r: .005 });
  const BZ = .927, TAKT = .95;                                              // Oberflaeche des Bretts, Dauer eines Buerstenstrichs
  const strich = t => { const p = ((t / TAKT) % 1 + 1) % 1; return p < .56 ? { x: mix(-.88, -.62, gl(p / .56)), z: 0, p } : { x: mix(-.62, -.88, gl((p - .56) / .44)), z: Math.sin((p - .56) / .44 * Math.PI) * .07, p }; };
  const wolke = (k, seit, bis = 1e9) => k.draw(c => { const t = k.wt; for (let n = Math.floor((t - seit) / TAKT); n >= 0 && n > (t - seit) / TAKT - 3.2; n--) { const t0 = seit + n * TAKT + .3; if (t0 > bis) continue; const u = t - t0; if (u < 0 || u > 2.6) continue; for (let i = 0; i < 16; i++) { const h = rnd(n * 31 + i), p = k.p3(-.6 + .2 * rnd(i + n * 7) + (.5 * h - .42) * (1 - Math.exp(-2.2 * u)), .3 + .14 * rnd(i + 3), .95 + (.02 + .15 * rnd(i + n) + (h < .3 ? .1 : 0)) * (1 - Math.exp(-1.5 * u)) + .03 * Math.sin(t * 1.7 + i)); c.globalAlpha = .75 * Math.min(1, u * 8) * (1 - u / 2.6); c.beginPath(); c.arc(p.x, p.y, Math.max(1.3, p.ppm * .0052 * (.6 + h)), 0, 7); c.fillStyle = '#fff3cf'; c.fill(); } } });
  // Mama am Brett. o.buerst = [von, bis] Zeitfenster, in dem gestrichen wird; sonst ruht die Buerste auf der Weste
  const MW = [-.56, .84];
  const mama = (k, o = {}) => { const { buerst = [-9, 1e9], arm = {}, ...r } = o, an = clamp((k.t - buerst[0]) / .3) * clamp((buerst[1] - k.t) / .3), q = strich(k.t), x = mix(-.74, q.x, an), z = mix(0, q.z, an);
    for (let n = 0; n * TAKT < k.d; n++) if (n * TAKT + .1 > buerst[0] && n * TAKT + .4 < buerst[1]) k.sfx('stoff', n * TAKT + .06, .5, { halbton: n % 2 ? 1 : 0 });
    const zeig = q2 => A(k, 'mama', MW, { blick: -78, arms: { L: [.3, .3, 'kraft', 0, 'front', undefined, .7], R: [.3, .3, 'flach', 0, 'front', undefined, .7] }, hold: { L: { p: 'c14_buerste', griff: 'kraft', bei: [0, 18], an: [0, 0], lage: 'steht', rot: mix(0, -4, an) } }, greif: { L: [x, .37, BZ + .045 + z], R: [-.4, .28, BZ + .01], ...arm }, ...q2 });
    wolke(k, 0, buerst[1]); const f = reicht(k, zeig, r, [['L', 26, .55, k.shot.opt.fahrt.endsWith('_tot') ? 34 : 46, -4], ['R', 21, .4, 30, k.shot.opt.fahrt.endsWith('_tot') ? 0 : -14]], () => { k.prop('c14_hose', { welt: [-1.03, .2, BZ], schatten: 0, s: .72, tiefe: -.1, unten: 1.2 }); liegt(k, 'c14_weste', [-.6, .49, BZ], 0, 1, { oben: 1 }); k.prop('c14_weste', { welt: [-.6, .17, BZ], schatten: 0, tiefe: -.1, unten: 1.2 }); }, (c, q) => { const e = q.ppm / 400; c.rect(q.handL[0] + 8 * e, q.handL[1] - 20 * e, 104 * e, (k.shot.opt.fahrt.endsWith('_tot') ? 38 : 66) * e); }); return f; };
  // DU am Tisch. iss = Keyframes 0 (Loeffel in der Schale) bis 1 (am Mund)
  const SITZ = 625 / 1.45 * .47, DW = [2.63, .55], SCH = [2.23, .42, .75];
  const u0 = L => L[0][1], bissen = (iss, emo) => { let E = typeof emo === 'string' ? [[0, emo]] : [...emo]; for (let i = 1; i < iss.length; i++) if (iss[i][1] > .96 && iss[i - 1][1] < .96) { const a = iss[i][0] - .2, b = iss[i][0] + .12, nach = E.filter(e => e[0] <= b).pop()[1]; E = [...E.filter(e => e[0] < a), [a, 'c14_auf'], [b, nach === 'joy' ? 'c14_kaut' : nach], ...E.filter(e => e[0] > b)]; } return E; };
  const duTisch = (k, iss, o = {}) => { const { arm = {}, voll = 1, links, mund = [2.415, .5, .925], ...r } = o, u = k.kf(iss), rq = Math.sin(k.t * 3.4) * .012 * (1 - clamp(u * 5)), a = [SCH[0] + .1, SCH[1] + .02, SCH[2] + .185], g = u, fuell = T0 => { let f = u0(iss) > .1; for (let x = 0, m = -9; x <= T0 + .001; x += .02) { const v = T.kf(iss, x); if (v < .07) f = true; if (v > .96) { if (m < 0) m = x; if (x - m > .12) f = false; } else m = -9; } return f; }, l = [mix(a[0], mund[0], g) + rq * 2, mix(a[1], mund[1], g), mix(a[2], mund[2], g) + Math.sin(g * Math.PI) * .03];
    const zeig = q2 => H.du(k, 14, DW, { legs: 'sit', seat: SITZ, blick: 203, talk: undefined, arms: { L: [.2, .3, 'pinz', 0, 'front', undefined, .6], R: links || [.16, .84, 'relax', 0, 'front', undefined, .32] }, hold: { L: { p: 'c14_loeffel', griff: 'pinz', bei: [13, 46], an: [0, 0], lage: 'steht', nei: mix(-152, -8, gl(clamp((g - .1) / .8))), voll: voll && fuell(k.t) } }, greif: { L: l, ...arm }, ...q2, ...(o.talk === false ? { emo: bissen(iss, o.emo || 'neutral') } : {}) });
    const f = reicht(k, zeig, r, [['L', 25, .5, 60]], () => k.prop('c14_schale', { welt: SCH, s: 1.1, breit: .09, tiefe: -.05 })); k.prop('c14_schale', { welt: SCH, s: 1.1, schatten: 0, tiefe: -1.2, vorn: 1 }); return f; };
  // Tueren. innen = Vorderseite (Ring), aussen eigene Klinke ohne Ring
  const WT = (k, o = {}) => k.tuer({ welt: [1.05, -8.75, 0], blick: 90, freistehend: false, raum: true, farbe: '#3f6f8f', klinke: 1, klinke2: 1, ring: 1, ...o });
  const nachbarn = (k, was = 'bo') => { if (was.includes('b')) k.tuer({ welt: [2.95, -9.85, 0], blick: 180, freistehend: false, raum: true, farbe: '#a85a4a', klinke: 1, schatten: 0 }).davor(); if (was.includes('o')) k.tuer({ welt: [.62, -11.55, 0], blick: 90, freistehend: false, raum: true, farbe: '#4f6f5a', klinke: 1, schatten: 0 }).davor(); if (was.includes('k')) k.tuer({ welt: [2.15, -7.2, 0], blick: 180, freistehend: false, raum: true, farbe: '#c9a86a', klinke: 1, schatten: 0 }).davor(); };
  const BRETT = { p: 'c14_brett', s: 1.25, bei: [4, 24], an: [44, 6] }, SCAN = { p: 'handscanner', s: 1.2 };
  const HALT = { L: [.32, .62, 'griff', 0, 'front', undefined, .4], R: [.1, .56, 'platte', 0, 'front', undefined, .5] };
  const bote = (k, welt, o = {}) => A(k, 'bote', welt, { arms: HALT, hold: { L: SCAN, R: { ...BRETT, name: 1 } }, ...o });
  const RU = [1.05, -9.02], BO = [1.85, -9.95];                             // DU mit dem Ruecken an der Tuer, Bote davor
  const duRueck = (k, { welt = RU, ...o }) => H.du(k, 14, welt, { blick: -52, arms: { L: [.34, .82, 'flach', 0, 'back'], R: [.34, .82, 'flach', 0, 'back'] }, ...o });

  // 1 Mama buerstet die Weste auf dem Brett: rechte Hand Buerste, linke haelt den Saum · Blick auf den Stoff, zufrieden · nach 2 s blaest sie einen Fussel weg und sieht hoch · Buerste auf Stoff, Uhr · Staub im Sonnenlicht, Hose haengt ueber die Kante
  S(1, 'e11_kueche_t', kue('kluft'), k => {
    const f = k.w('Kluft'); k.weg([.2, .85, 'lin']); k.hand(4, .8); k.schaerfe(3, 3); k.mood('m_verspielt'); k.sfx('hall', 0, 1, { was: 'zimmer' }); k.sfx('raum', 0, .8, { was: 'r_wohnung' }); k.sfx('r_uhr', 0, .3, { dist: 5 });
    sonnenstaub(k); mama(k, { emo: [[0, 'smile'], [f, 'happy']], look: [[0, -.2, .9], [f + .2, -.2, .9], [f + .45, .6, .1]], pitch: [[0, .4], [f + .2, .4], [f + .6, 0]], lean: [[0, 4], [f + .3, 4], [f + .7, 0]] });
  });

  // 2 Zweier: Mama links am Brett redet ueber die Buerste hinweg, DU rechts am Tisch loeffelt, Mund zu, nickt hoeflich · DU sieht hoch, dann in die Schale · neu: DU haelt bei „Dienstag" kurz inne · Loeffel, Buerste
  S(2, 'e11_kueche_t', kue('tot'), k => {
    const h = k.w('Hut'), d = k.w('Dienstag'); k.weg([.35, .95, 'lin']); k.hand(4, .8); k.sfx('ding', 1.5, .12, { dist: 4, halbton: 7 });
    mama(k, { blick: [[0, -78], [h - .3, -78], [h + .4, -66]], kopf: [[h - .4, 0], [h + .1, 24]], arm: { R: [-.16, .44, BZ + .01] }, buerst: [-9, h - .1], emo: [[0, 'neutral'], [h, 'worried'], [d, 'annoyed']], look: [[0, 0, .8], [h - .45, 0, .8], [h - .25, .6, 0]], pitch: [[0, .35], [h - .4, .35], [h, 0]] });
    sonnenstaub(k); duTisch(k, [[0, 0], [.95, 0], [1.55, 1], [1.85, 1], [2.35, 0]], { talk: false, emo: [[0, 'smile'], [d, 'curious'], [d + .7, 'worried']], look: [[0, 0, .8], [1.4, 0, .5], [d - .1, 0, .6], [d + .1, -.6, -.1]], pitch: [[0, .3], [d, .3], [d + .4, 0]] });
  });

  // 3 Mama halbnah ueber die Weste gebeugt: aeufft Nils nach, Kopf wackelt, dann Seufzer und ein harter Strich · Blick zu DU, dann nach oben zur Decke · Buerste
  S([2, 'Und'], 'e11_kueche_t', kue('c_mama'), k => {
    const w = k.w('Der'); k.weg([0, .6, 'lin']); k.hand(4, .8); k.schaerfe(2.2, 4);
    sonnenstaub(k, 34); mama(k, { blick: -66, buerst: [w + .6, 1e9], emo: [[0, 'annoyed'], [w - .1, 'smug'], [w + .85, 'worried']], look: [[0, .5, 0], [w - .15, .5, 0], [w, .1, -.7], [w + .85, 0, .8]], tilt: [[w - .1, 0], [w + .12, -7], [w + .42, 6], [w + .75, 0]], pitch: [[w + .7, 0], [w + 1, .3]] });
  });

  // 4 DU am Tisch, Loeffel schwebt voll ueber der Schale · fragt so nebenbei wie moeglich, sieht dabei in die Schale, erst danach hoch
  S(3, 'e11_kueche_t', kue('c_muesli'), k => {
    const n = k.w('nicht'); k.weg([.1, .45, 'lin']); k.hand(3.5, .8); k.schaerfe(2.6, 4);
    sonnenstaub(k, 24); duTisch(k, [[0, 0], [n - .1, 0], [n + .3, .35]], { emo: [[0, 'curious'], [n + .35, 'worried']], look: [[0, 0, .7], [n - .15, 0, .7], [n, -.6, -.1]], pitch: [[0, .25], [n + .2, 0]] });
  });

  // 5 Mama streicht mit der flachen Buerste einmal durch die Luft: streng · hebt sie wie einen Zeigefinger, klopft sie am Brett aus, Staub · Blick auf DU, ernst wie bei einer Behoerde
  S(4, 'e11_kueche_t', kue('kluft'), k => {
    const o = k.w('Ohne'), d = k.w('Da'), st = k.w('streng'); k.weg([.95, .5, 'lin']); k.hand(4, .8); k.schaerfe(3, 3);
    const hoch = clamp((k.t - o + .1) / .35) * clamp((d + .1 - k.t) / .35), u = gl(hoch), kl = k.t > st ? Math.max(0, Math.sin((k.t - st) * 14)) * Math.exp(-(k.t - st) * 3) * .05 : 0; k.sfx('holz', st + .22, .35, { dist: 3 });
    sonnenstaub(k); mama(k, { blick: [[0, -50], [d, -50], [d + .5, -70]], buerst: [d + .25, st - .1], arm: u > .001 ? { L: [mix(-.74, -1.0, u), .4, mix(BZ + .045, 1.22 + Math.sin(k.t * 9) * .012, u)] } : kl ? { L: [-.74, .37, BZ + .045 + kl] } : {}, emo: [[0, 'determined'], [d, 'neutral'], [st, 'determined']], look: [[0, .6, 0], [d + .1, .6, 0], [d + .3, 0, .8], [st - .1, 0, .8], [st + .05, .6, 0]], tilt: [[0, 0], [k.w('keine'), -3], [k.w('Walz') + .3, 0]], pitch: [[d, 0], [d + .4, .25], [st, 0]] });
  });

  // 6 DU: Kopf schief, ehrliche Hoffnung, Loeffel zeigt nach oben · Blick zu Mama
  S(5, 'e11_kueche_t', kue('c_muesli'), k => {
    const m = k.w('Mütze'); k.weg([.45, .75, 'lin']); k.hand(3.5, .8); k.schaerfe(2.6, 4);
    sonnenstaub(k, 24); duTisch(k, [[0, .35], [m, .5]], { emo: [[0, 'think'], [m - .05, 'happy']], look: [-.6, -.1], tilt: [[0, 0], [m, 8]], lean: [[0, 0], [m + .2, 5]] });
  });

  // 7 POINTE Mama nah: ohne aufzusehen, trocken · Buerste laeuft bis „Muetze", steht dann · bei „Ausflug" hebt sie nur die Augen · 0,6 s stehen lassen, ein Lidschlag, Staub sinkt
  S(6, 'e11_kueche_t', kue('c_mama'), k => {
    const m = k.w('Mütze'), a = k.w('Ausflug'); k.weg([.72, 1, 'lin']); k.hand(2, .6); k.schaerfe(1.9, 4);
    sonnenstaub(k, 34); mama(k, { blick: -66, buerst: [-9, m + .3], emo: 'deadpan', look: [[0, -.35, 1], [a - .12, -.35, 1], [a + .02, .55, 0]], pitch: [[0, .6], [a - .05, .6], [a + .3, 0]] });
  });

  // 8 DU atmet zum ersten Mal seit gestern auf: Schultern sinken, Augen zu, tief ein, tief aus · dann ein grosser Loeffel, strahlt in die Schale · Sonne auf dem Tisch · Atem, Loeffel
  S(7, 'e11_kueche_t', kue('c_muesli'), k => {
    const g = k.w('gestern'), l = k.w('Luft'); k.weg([.2, .95, 'lin']); k.hand(3, .7); k.schaerfe(2.4, 4); k.sfx('atem', .55, .7, { dist: 1.5 }); k.sfx('atem', g + .1, .6, { dist: 1.5 });
    sonnenstaub(k, 40); duTisch(k, [[0, .4], [.55, 0], [l - .5, 0], [l + .1, 1], [l + .4, 1], [l + .9, 0]], { talk: false, emo: [[0, 'worried'], [.45, 'calm'], [g + .7, 'happy'], [l + .1, 'joy']], look: [[0, -.5, 0], [.5, 0, .2], [g + .7, 0, .8]], squash: [[0, .03], [.5, .03], [1.25, -.045, 'io'], [g, -.045], [g + .7, .03, 'io'], [l, 0]], lean: [[0, 3], [1.2, -6], [g + .6, 3]], pitch: [[0, 0], [1.2, -.3], [g + .6, .25]] });
  });

  // 9 Zweier: DU loeffelt jetzt doppelt so schnell, die Fuesse baumeln, Mama haelt die Weste fest und buerstet weiter, ahnungslos · beide im selben Sonnenlicht
  S([7, 'Kein'], 'e11_kueche_t', kue('tot'), k => {
    k.weg([1, .6, 'lin']); k.hand(4, .8); k.sfx('ding', .5, .12, { dist: 4, halbton: 7 }); k.sfx('ding', 1.2, .12, { dist: 4, halbton: 6 });
    sonnenstaub(k); mama(k, { arm: { R: [-.16, .44, BZ + .01] }, emo: [[0, 'neutral'], [.7, 'smile']], look: [0, .8], pitch: .35 }); duTisch(k, [[0, 0], [.08, 0], [.42, 1], [.62, 1], [.92, 0], [1.02, 0], [1.36, 1], [1.7, 1]], { talk: false, emo: 'joy', look: [0, .6], pitch: .2, lean: [[0, 0], [.4, 4], [.8, 0], [1.2, 4]], swing: .6 });
  });

  // 10 Kamera auf Hoehe der Tischkante: oben strahlt DU in die Schale, unten ballt sich bei „bleibt" die Faust und zuckt einmal nach unten · Mama merkt nichts
  S([7, '=Er'], 'e11_kueche_t', kue('c_tisch'), k => {
    const b = k.w('bleibt') + .02; k.weg([.1, .9, 'lin']); k.hand(3, .8); k.schaerfe(2, 5); k.sfx('stoff', b + .02, .5);
    const z = .47 + .08 * k.kf([[0, 0], [b - .16, 1, 'io'], [b + .04, -1, 'in'], [b + .22, .15], [b + .4, 0]]);
    sonnenstaub(k, 20); duTisch(k, [[0, 0]], { talk: false, voll: 0, links: [.3, .8, 'fist', 0, 'front', undefined, .3], arm: { R: [2.2, .06, z] }, emo: [[0, 'happy'], [b - .05, 'joy']], look: [0, .7], pitch: [[0, .2], [b, .3]], squash: [[b - .1, 0], [b + .05, .035], [b + .3, 0]] });
  });

  // 11 Klingel: Loeffel bleibt auf halbem Weg in der Luft stehen · erst die Augen zur Tuer, dann der Kopf · Laecheln haengt noch, die Brauen nicht mehr
  S(8, 'e11_kueche_t', kue('c_muesli'), k => {
    const g = k.w('klingelt') - .12; k.weg([.75, 1, 'lin']); k.hand(3, .7); k.schaerfe(2.3, 4); k.sfx('klingel', g, .9, { dist: 5 }); k.sfx('stopp', g, 1, { was: 'stoff' });
    sonnenstaub(k, 24); duTisch(k, [[-.3, .14], [g + .02, .72, 'lin']], { talk: false, emo: [[0, 'joy'], [g + .1, 'surprised']], look: [[0, 0, .6], [g + .1, 0, .6], [g + .2, -1.1, -.3]], kopf: [[0, 0], [g + .25, 0], [g + .6, -46]], noblink: 1 });
  });

  // 12 Flur: DU zieht die Wohnungstuer auf (Klinke in der Hand), draussen steht der Bote, freundlich, Brett und Scanner · tippt bei „Hut" mit dem Scanner an die eigene Kappe · Schwarzer Ring um die Klinke · Tuer, Treppenhaus-Hall
  const LOS = TU.oeffnen(-.62, .95, { bis: .84 });
  S(9, 'e11_flur_tk', fl('wtuer'), k => {
    const gt = k.w('Guten'), w = k.w('Ich'); k.weg([.1, .75, 'lin']); k.hand(4, .8); k.schaerfe(4, 3); k.sfx('hall', 0, 1, { was: 'flur' }); k.sfx('raum', 0, .8, { was: 'r_flur' });
    nachbarn(k, 'ok'); const t = WT(k, { lauf: LOS });
    t.figur('bote', { welt: [1.0, -9.62], blick: 90, ruhig: true, arms: HALT, hold: { L: SCAN, R: BRETT }, emo: [[0, 'smile'], [gt, 'happy'], [w, 'smile']], look: [[0, .3, .4], [w, .35, .35]], tilt: [[w, 0], [w + .4, 5]], lean: [[gt - .1, 0], [gt + .2, 6], [gt + .7, 0]] });
    t.figur('du', { welt: [[0, .8, -7.82], [.3, .74, -7.72], [.95, .42, -7.7]], blick: [[0, -62], [.8, -68]], ruhig: true, talk: false, sp: { aermel: 3 }, legs: [[0, 'walk'], [.98, 'stand']], greif: { hand: 'R', an: [[0, 1], [.28, 1], [.55, 0]] }, arms: 'down', emo: 'curious' }); t.davor();
  });

  // 13 Von draussen: DU in der offenen Tuer, der Bote davor · bei „Hut" gehen DUs Schultern hoch, Augen weit, Blick ueber die eigene Schulter in die Wohnung · Bote wartet freundlich
  S([9, 'ob'], 'e11_flur_tk', fl('podest'), k => {
    const h = k.w('Hut'), a = k.w('ist'); k.weg([.1, .5, 'lin']); k.hand(4, .8); nachbarn(k, 'bk'); const t = WT(k, { auf: .84 });
    t.figur('du', { welt: [1.05, -8.5], blick: -50, ruhig: true, talk: false, sp: { aermel: 3 }, emo: [[0, 'curious'], [h + .12, 'shocked'], [a + .2, 'c14_scared']], look: [[0, .3, -.4], [a + .1, .3, -.4], [a + .25, -.8, 0]], kopf: [[a + .3, 0], [a + .6, -40]], squash: [[h, 0], [h + .15, -.05]], lean: [[h, 0], [h + .3, -5]] });
    bote(k, [[0, 1.36, -9.7], [.55, 1.66, -9.86]], { blick: 138, legs: [[0, 'walk'], [.56, 'stand']], emo: 'happy', look: [0, .3], tilt: [[h, 0], [h + .4, 5]] }); t.davor();
  });

  // 14 DU schiebt sich an der Tuer vorbei hinaus, Bote weicht hoeflich zurueck · Schritte
  S(10, 'e11_flur_tk', fl('wtuer'), k => {
    k.weg([.75, .95, 'lin']); k.hand(5, 1); k.schaerfe(4, 3); for (const q of [.1, .38, .66]) k.sfx('schritte_holz', q, .5, { dauer: .25, dist: 3 });
    nachbarn(k, 'ok'); const t = WT(k, { auf: .84 });
    t.figur('bote', { welt: [[0, 1.66, -9.86], [.6, ...BO]], blick: 105, ruhig: true, arms: HALT, hold: { L: SCAN, R: BRETT }, legs: [[0, 'walk'], [.72, 'stand']], emo: [[0, 'surprised'], [.5, 'smile']], look: [0, .4] });
    t.figur('du', { welt: [[0, 1.05, -8.5], [.9, 1.06, -8.98, 'lin']], blick: -72, ruhig: true, sp: { aermel: 3 }, legs: 'walk', arms: [[0, 'walk']], emo: 'c14_scared', lean: 6 }); t.davor();
  });

  // 15 Von draussen: DU steht auf dem Podest, greift hinter sich an die Klinke und zieht die Tuer zu, bis sie schnappt, Ruecken dagegen · Blick zum Boten, viel zu freundlich · Tuer
  const ZU = TU.zufallen(.05, .78, { von: .3 });
  S([10, 'ziehst'], 'e11_flur_tk', fl('podest'), k => {
    k.weg([.5, .85, 'lin']); k.hand(4, .8); k.shake(.83, .2, 6); nachbarn(k, 'bk'); const t = WT(k, { lauf: ZU });
    t.figur('du', { welt: [[0, 1.1, -8.84], [.75, 1.12, -9.0], [1.15, ...RU]], blick: [[0, -28], [.8, -52]], ruhig: true, sp: { aermel: 3 }, greif: { hand: 'L', an: [[0, 1], [.95, 1], [1.2, 0]], weg: true }, arms: 'down', legs: [[0, 'walk'], [1.15, 'stand']], emo: [[0, 'c14_scared'], [.95, 'c14_verlegen']], look: [[0, -.7, 0], [.8, -.7, 0], [.95, .3, -.4]] });
    bote(k, BO, { zu: RU, emo: 'smile', look: [0, .4] }); t.davor();
  });

  // 16 DU nah, Ruecken an der Tuer, beide Haende flach dahinter: Unschuld, eine Braue zu hoch · Stimme leise
  S(11, 'e11_flur_tk', fl('c_rueck'), k => {
    const w = k.w('Welcher'); k.weg([.15, .45, 'lin']); k.hand(3.5, .8); k.schaerfe(1.9, 3); nachbarn(k, 'b'); WT(k).davor();
    duRueck(k, { emo: [[0, 'c14_verlegen'], [w, 'curious'], [k.we('Hut') + .05, 'c14_verlegen']], look: [[0, .15, -.5]], tilt: [[0, 0], [w + .3, 6]] });
  });

  // 17 Bote ueber DUs Schulter: blaettert mit dem Daumen am Brett, zeigt mit dem Scanner zum Fenster hinaus (Dienstag, Nachbar) · Gesicht: reine Hilfsbereitschaft
  S(12, 'e11_flur_tk', fl('c_bote'), k => {
    const n = k.w('Nils'), h = k.w('Hab'), b = k.w('beim'), e = k.we('abgegeben'); k.weg([0, .55, 'lin']); k.hand(3.5, .8); k.schaerfe(2.4, 3); k.sfx('papier', .15, .4, { dist: 2 }); k.sfx('scanner', n + .1, .3, { dist: 2 }); nachbarn(k, 'b');
    bote(k, BO, { zu: RU, emo: [[0, 'neutral'], [n - .1, 'happy'], [b, 'happy']], look: [[0, .1, .9], [n - .1, .1, .9], [n + .05, 0, .3], [h, 0, .3], [h + .15, .5, -.4], [b, .5, -.4], [b + .15, 0, .3]], pitch: [[0, .3], [n, 0]], arms: [[0, HALT], [h - .05, { ...HALT, L: [.62, .05, 'griff', 0, 'front', undefined, .3] }], [e, HALT]], tilt: [[b, 0], [b + .4, 5]] });
    duRueck(k, { talk: false, weich: 4, welt: [.95, -8.93], emo: 'c14_verlegen' });
  });

  // 18 DU: Frage kommt langsam, die Augen rechnen schon · schluckt nach „Nachbarn" · Blick kurz weg, wieder hin
  S(13, 'e11_flur_tk', fl('c_rueck'), k => {
    const n = k.w('Nachbarn'), e = k.we('Nachbarn'); k.weg([.45, .85, 'lin']); k.hand(3, .7); k.schaerfe(1.8, 3); nachbarn(k, 'b'); WT(k).davor();
    duRueck(k, { emo: [[0, 'c14_ertappt'], [n, 'curious'], [e + .05, 'c14_verlegen']], look: [[0, .5, .4], [k.w('welchem') + .1, .5, .4], [n - .1, .1, -.5]], squash: [[e, 0], [e + .2, .03], [e + .4, 0]] });
  });

  // 19 STILLE. Der Bote sieht DU an. Freundlich. Nichts sonst: beide atmen, ein Lidschlag, sein Kopf neigt sich ein kleines Stueck
  S(14, 'e11_flur_tk', fl('c_bote'), k => {
    const g = k.w('guckt'); k.weg([.55, .85, 'lin']); k.hand(1.6, .5); k.schaerfe(2.3, 4); k.mood('keine'); k.sfx('stille', 0, 1, { dauer: k.d }); nachbarn(k, 'b');
    bote(k, BO, { zu: RU, emo: 'c14_mild', look: [[0, .15, 1], [g + .05, .15, 1], [g + .2, 0, .32]], pitch: [[0, .4], [g + .1, .4], [g + .4, .05]], tilt: [[g + .3, 0], [g + 1.1, 4, 'io']] });
    duRueck(k, { weich: 4, welt: [.95, -8.93], emo: 'c14_still' });
  });

  // 20 STILLE. DU haelt den Blick nicht aus und sieht doch nicht weg · Brust hebt und senkt sich · Atem
  S([14, 'an'], 'e11_flur_tk', fl('c_rueck', { off: 1.0 }), k => {
    k.weg([.82, 1, 'lin']); k.hand(1.6, .5); k.schaerfe(1.6, 4); k.sfx('stille', 0, 1, { dauer: k.d }); k.sfx('atem', .1, .4, { dist: 1.5 }); nachbarn(k, 'b'); WT(k).davor();
    duRueck(k, { emo: 'c14_still', look: [0, -.45], squash: [[0, 0], [.18, .03, 'io'], [.42, -.012, 'io']], pitch: [[0, 0], [.18, .12, 'io'], [.42, 0, 'io']] });
  });

  // 21 STILLE. Bote dreht das Brett ohne Eile um, haelt es DU auf Augenhoehe hin · DU sieht darauf · Papier
  S(15, 'e11_flur_tk', fl('podest'), k => {
    const d = k.w('dreht'), u = k.kf([[d, 0], [d + .75, 1, 'io']]); k.weg([.6, .95, 'lin']); k.hand(2, .6); k.sfx('stille', 0, 1, { dauer: k.d }); k.sfx('papier', d + .1, .5, { dist: 2 }); nachbarn(k, 'b'); WT(k).davor();
    duRueck(k, { emo: [[0, 'c14_still'], [d + .6, 'curious'], [d + .95, 'surprised']], look: [[0, .3, -.4], [d + .5, .3, -.4], [d + .65, .4, .1]] });
    bote(k, BO, { zu: RU, emo: 'happy', look: [0, .4], arms: [[0, HALT], [d, { ...HALT, R: [.3, .12, 'platte', 0, 'front', undefined, .55] }]], hold: { L: SCAN, R: { ...BRETT, name: 1, koerner: 1, kipp: u, seite: u > .5 ? 'vorn' : 'hinten' } } });
  });

  // 22 Ganz nah das Brett: DUs Unterschrift, Sandkoerner auf der Zeile; bei „Sand" rutschen sie los und rieseln ueber die Kante · Daumen des Boten am Rand · Sand
  const gross = (k, o, dy = 0) => k.draw(c => { const b = Math.sin(k.t * 1.1) * .012; c.translate(960, 520 + dy + Math.sin(k.t * 1.7) * 3); c.rotate(-.035 + b); const s = 8.4, haut = '#c98f66', hand = teil => { c.save(); c.translate(56, 26); c.rotate(118 * D); c.scale(.66, .66); HA.teile(c, HA.HAND.platte.v, teil, haut, 0); c.restore(); }; T.Look.strich = .3; c.scale(s, s); c.translate(0, -34);
    shape(c, poly([[58, 14], [150, 58], [150, 104], [50, 40]]), '#c99b4d', { lw: 7, shW: 12 }); shape(c, poly([[60, 12], [74, 19], [65, 47], [49, 39]]), '#2f6f80', { lw: 7, sh: false }); hand('PKRMZ'); c.translate(0, 34); P.draw(c, 'c14_brett', { ...o, gross: 1 }, k.t); c.translate(0, -34); hand('D'); T.Look.strich = 1; });
  S([15, 'steht'], 'e11_flur_tk', fl('c_bote'), k => {
    const s = k.w('Sand') - .25; k.weg([.85, 1, 'lin']); k.cam([[0, 960, 540, 1.02], [1.3, 960, 640, 1.1], [k.d, 960, 690, 1.17]]); k.hand(2.5, .6); k.schaerfe(.1, 13); k.sfx('stille', 0, 1, { dauer: k.d }); k.sfx('sand_schuettet', s + .15, .5, { dauer: 1.3, dist: 1.5 }); nachbarn(k, 'b');
    gross(k, { name: 1, koerner: 1, sand: k.t - s }, 30);
  });

  // 23 STILLE. DUs Zimmer, tief ueber den Boden unters Bett: da steht das Paket, gelber Zettel, Staubflusen · die Kamera wird langsamer
  S(16, 'e11_klein_zimmer', { fahrt: 'e11_klein_zimmer_paket' }, k => {
    k.weg([0, 1, 'aus']); k.hand(2, .6); k.sfx('stille', 0, 1, { dauer: k.d }); k.sfx('raum', 0, .6, { was: 'r_wohnung' }); k.sfx('r_uhr', 0, .35, { dist: 3 });
    k.prop('paket', { welt: [-1.62, -1.5, 0], dreh: -24, breit: .3, ton: '#b7a3b0' }); H.staub(k, [-2.2, .4], [-2, -1], [.05, .5], 26, { wind: .03, r: .004 });
  });

  // 24 DUs Augen: sie wandern vom Brett zur Tuer hinter sich, der Kopf dreht nur halb mit · ganz langsam ein Verstehen · Atem
  S([16, 'Seit'], 'e11_flur_tk', fl('c_rueck', { off: .28 }), k => {
    k.weg([.9, 1, 'lin']); k.cam([[0, 960, 500, 1.1], [k.d, 960, 480, 1.18]]); k.hand(1.8, .5); k.schaerfe(1.6, 4); k.sfx('stille', 0, 1, { dauer: k.d - .1 }); k.sfx('raum', 0, .8, { was: 'r_flur' }); nachbarn(k, 'b'); WT(k).davor();
    duRueck(k, { emo: [[0, 'surprised'], [.45, 'c14_ahnt'], [1.15, 'worried']], look: [[0, .1, .3], [.45, .1, .3], [.55, -.75, .05]], kopf: [[.6, 0], [1.2, -20]] });
  });

  // 25 Mamas Stimme dumpf hinter der Tuer: DU faehrt zusammen, presst sich mit dem Ruecken dagegen · Bote schaut ueber DU hinweg zur Tuer, dann zu DU
  S(17, 'e11_flur_tk', fl('podest'), k => {
    const w = k.w('Wer'); k.weg([.95, .7, 'lin']); k.hand(4, .8); k.mood('m_verspielt'); k.sfx('stimme', w - .1, 1, { dauer: k.d, was: 'tuer' }); k.sfx('stoff', w + .15, .5); nachbarn(k, 'b'); WT(k).davor();
    duRueck(k, { emo: [[0, 'worried'], [w + .08, 'c14_scared']], look: [[0, .2, 0], [w + .1, .2, 0], [w + .2, -.8, 0]], squash: [[w, 0], [w + .1, -.05], [w + .35, .03]], lean: [[w, 0], [w + .12, -7], [w + .6, -4]] });
    bote(k, BO, { zu: RU, emo: [[0, 'smile'], [w + .25, 'curious']], look: [[0, 0, .4], [w + .2, 0, .4], [w + .32, -.1, -.1]] });
  });

  // 26 DU ruft ueber die Schulter gegen die Tuer, Stimme hell, Laecheln festgenagelt, die Augen bleiben beim Boten
  S(18, 'e11_flur_tk', fl('c_rueck'), k => {
    const n = k.w('Nur'), e = k.we('Paketbote'); k.weg([.25, .6, 'lin']); k.hand(3.5, .9); k.schaerfe(1.8, 3); nachbarn(k, 'b'); WT(k).davor();
    duRueck(k, { kopf: [[0, 0], [n - .1, 0], [n + .2, -34], [e, -34], [e + .3, 0]], emo: [[0, 'c14_scared'], [n, 'happy'], [e + .05, 'c14_verlegen']], look: [[0, .1, -.4], [n, .75, -.35], [e, .75, -.35], [e + .2, .1, -.5]], lean: [[n, 0], [n + .3, -5], [e + .2, 0]] });
  });

  // 27 Bote hoert die Tuer an, sieht DU an, begreift, spielt sofort mit: beugt sich vor, Hand mit Scanner an den Mund, ruft hoeflich · danach ein Zwinkern
  const lidzu = (haut, u) => (gm, mt, talk) => { if (u() < .5) return; gm.beginPath(); gm.ellipse(22, -74, 48, 42, 0, 0, 7); gm.fillStyle = haut; gm.fill(); line(gm, [[-14, -78], [2, -66], [20, -62], [38, -66], [54, -78]], 9); line(gm, [[46, -50], [32, -44]], 4, 'rgba(90,30,60,.5)'); };
  S(19, 'e11_flur_tk', fl('c_bote'), k => {
    const u = k.w('Und'), b = k.w('Bringt'), h = k.l(20), e = k.le(20); k.weg([.2, .8, 'lin']); k.hand(3.5, .8); k.schaerfe(2.4, 3); k.sfx('stimme', u - .1, 1, { dauer: h - u - .1, was: 'tuer' }); nachbarn(k, 'b');
    bote(k, BO, { zu: RU, emo: [[0, 'curious'], [b + .2, 'smug'], [h, 'happy']], look: [[0, -.1, -.15], [b, -.1, -.15], [b + .15, 0, .4], [h - .2, 0, .4], [h - .05, -.1, -.15], [e + .05, 0, .35]], lean: [[h - .3, 0], [h, 7], [e, 7], [e + .3, 0]], arms: [[0, HALT], [h - .3, { ...HALT, L: [.32, -.2, 'griff', 0, 'front', undefined, .55] }], [e + .05, HALT]], sp: { mundteil: lidzu('#c98f66', () => k.t > e + .1 && k.t < e + .4 ? 1 : 0) }, tilt: [[e, 0], [e + .18, 6]] });
    duRueck(k, { weich: 4, welt: [.95, -8.93], talk: false, emo: 'c14_scared' });
  });

  // 28 Ganz nah das Brett: das oberste Blatt klappt hoch, darunter klemmt eine Postkarte: der Pinguin mit gelbem Streifen
  S(21, 'e11_flur_tk', fl('c_bote'), k => {
    k.weg([.7, .95, 'lin']); k.cam([[0, 960, 400, 1.12], [k.d, 960, 380, 1.18]]); k.hand(3, .7); k.schaerfe(.1, 13); k.sfx('papier', .05, .5, { dist: 1.5 }); nachbarn(k, 'b'); gross(k, { karte: 1, klapp: gl((k.t - .12) / .42) }, 100);
  });

  // 29 Er dreht sich um und geht mit ruhigen Schritten die Treppe hinunter, hebt noch einmal den Scanner zum Gruss · DU bleibt an der Tuer, der Atem kommt zurueck, dann kippt das Gesicht: der Hut liegt unterm Bett
  S([21, 'gut'], 'e11_flur_tk', fl('c_treppe'), k => {
    const G = [[0, 1.0, -10.45]], st = .43; let t = 1.15; k.weg([.1, .9, 'lin']); k.hand(3.5, .8); nachbarn(k, 'o');
    const W = [[0, 1.0, -10.5, 0], [.4, 1.0, -10.5, 0], [t, .02, -10.75, 0, 'lin']]; for (let i = 1; i < 6; i++) W.push([t + i * st, .02 - i * .29, -10.75, -.18 * i, 'lin']); const welt = W.map(([a, x, y, z, e]) => [a, [x, y, z], e]);
    for (let q = .45; q < k.d; q += .42) k.sfx('schritte_stein', q, .5, { dauer: .3, dist: 2 + q });
    bote(k, welt, { blick: [[0, 95], [.5, 184]], legs: [[0, 'stand'], [.38, 'walk']], emo: 'happy', hold: { L: SCAN, R: { ...BRETT, karte: 1, klapp: 1 } }, arms: [[0, HALT], [.5, { ...HALT, L: [.42, -.35, 'griff', 0, 'front', undefined, .2] }], [1.25, HALT]] });
    WT(k).davor(); duRueck(k, { welt: [.85, -8.95], talk: false, blick: -110, emo: [[0, 'c14_verlegen'], [.9, 'worried']], look: [[0, -.5, -.1], [1.1, -.4, .5]], squash: [[.3, 0], [.8, -.03, 'io'], [1.4, .04, 'io']] });
  });
};
