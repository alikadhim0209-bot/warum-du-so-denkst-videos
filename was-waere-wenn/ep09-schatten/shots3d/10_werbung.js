// Kapitel 10 werbung (Teil B): Der Schatten isst schon Chips. Eine Stunde spaeter steht Wiebke vor dem Gruselfilm.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 10), { Z, PL, POSE, F, lerp, gl, fl } = H, { P, shape, line, ell, poly, smooth, rr, INK, rnd, clamp, col } = T, W = PL.WZ;
  const HAENGT = [.18, .93, 'relax'], WANDX = [-3.36, .72, 0];
  // ---------- Requisiten ----------
  const faust = (c, x, y, d) => { shape(c, smooth([[x - d * 20, y - 32], [x + d * 16, y - 34], [x + d * 26, y], [x + d * 16, y + 32], [x - d * 20, y + 28]]), '#dba27c', { lw: 7, shW: 10 }); for (const q of [-14, 2, 17]) line(c, [[x - d * 20, y + q], [x + d * 2, y + q]], 4.5); };
  P.reg('e9b_zeitung', (c, o) => { P.draw(c, 'e9_zeitung', {}, 0); if (o.links !== 0) faust(c, -152, 40, -1); if (o.rechts !== 0) faust(c, 152, 40, 1); });
  P.reg('e9b_blatt', (c, o) => { shape(c, ell(0, 0, 45, 45), '#fff6e4', { lw: 3, sh: false, ink: '#e8d9b8' }); c.scale(.42, .42); P.draw(c, 'e9_zeiger', { h: o.h, m: o.m }, 0); });
  P.reg('e9b_kruemel', (c, o) => { for (let i = 0; i < 9; i++) { const x = (rnd(i) - .5) * 104, y = (rnd(i + 5) - .5) * 46, g = 3 + rnd(i + 2) * 6; c.save(); c.translate(x, y); c.rotate(i * 1.9); shape(c, poly([[-g, -g * .5], [g * .3, -g * .8], [g, g * .1], [g * .1, g * .7]]), i % 2 ? '#ffd25a' : '#e8a93a', { lw: 1.5, sh: false }); c.restore(); } });
  P.reg('e9b_schlafente', (c, o, t) => P.draw(c, 'e9_ente', { mode: 'liegt', zu: 1, dreh: o.w }, t));   // eigener Name, weil k.prop `zu` als Weltpunkt liest
  // ---------- Lampenabend ----------
  const uhr = (k, h, m) => k.prop('e9b_blatt', { welt: [-.42, 2.36, 2.25], h, m, schatten: 0 });
  // Der sitzende Schatten: von Hand gezeichneter Umriss auf der linken Wand (Meter; x = nach hinten, y = nach unten). Hand -> Tuete -> Mund, kaut
  const sitzt = (k, o = {}) => { const { an = 1, uhr: u0 } = o, st = Array.isArray(an) ? k.kf(an) : an; if (u0) H.schatten(k, WANDX, { an: 0, uhr: u0, uhrbei: [-3.45, 1.12, 1.45] }); if (st < .01) return;
    const u = (k.t * .55 + .1) % 1, v = gl(clamp(u < .5 ? (u - .12) / .2 : (.82 - u) / .2)), ka = Math.sin(k.t * 17) * .008, hx = lerp(.31, .53, v), hy = lerp(.80, .60, v), y0 = .06, z1 = 1.74, w = 1.36, h = 1.56;
    H.inwelt(k, [[-3.42, y0, z1], [-3.42, y0 + w, z1], [-3.42, y0, z1 - h]], w, h, c => { c.fillStyle = c.strokeStyle = 'rgb(22,40,122)'; c.lineCap = c.lineJoin = 'round'; const E = (x, y, a, b = a, q = 0) => { c.beginPath(); c.ellipse(x, y, a, b, q, 0, 7); c.fill(); }, L = (p, d) => { c.lineWidth = d; c.beginPath(); p.forEach((e, i) => i ? c.lineTo(...e) : c.moveTo(...e)); c.stroke(); };
      E(.86, .40, .255, .265); E(.83, .53 + ka, .21, .165); E(.60, .47, .055, .042); for (const [x, y, q] of [[.66, .22, .09], [.76, .14, .1], [.89, .12, .105], [1.02, .17, .1], [1.11, .28, .09], [1.13, .41, .08], [1.08, .52, .06]]) E(x, y, q);   // Kopf, Kinn, Nase, Locken
      c.beginPath(); smooth([[.80, .70], [.96, .70], [1.05, .84], [1.08, 1.06], [1.02, 1.17], [.84, 1.16], [.78, .95]])(c); c.fill();   // Rumpf
      L([[.96, 1.08], [.56, 1.06], [.55, 1.40]], .145); c.beginPath(); smooth([[.62, 1.36], [.62, 1.50], [.34, 1.50], [.33, 1.44], [.48, 1.38]])(c); c.fill();   // Schenkel, Wade, Schuh
      c.save(); c.translate(.30, .90); c.rotate(-.12); c.beginPath(); poly([[-.115, -.13], [-.09, -.115], [-.06, -.13], [-.03, -.115], [0, -.13], [.03, -.115], [.06, -.13], [.09, -.115], [.115, -.13], [.095, 0], [.12, .14], [-.12, .14], [-.095, 0]])(c); c.fill(); c.restore();   // Tuete
      L([[.88, .80], [.70, .975], [.42, .945]], .08); L([[.86, .78], [lerp(.62, .68, v), lerp(.86, .82, v)], [hx, hy]], .078); E(hx, hy, .05); if (v > .15 && u < .6) E(hx - .015, hy - .055, .04, .024, -.5); }, { alpha: .74 * st, weich: .8, spiel: .16 }); };
  const du = (k, o = {}) => H.du(k, W.DU, o.blick === undefined ? 45 : o.blick, { ...o, blick: undefined });
  const liest = (k, o = {}) => { const { runter = 0, links, rechts, ...q } = o; const f = H.sitz(k, 'papa', { ...W.PAPA, blick: 262 }, { arms: { L: F(.2, .02, .6), R: F(.2, .02, .6) }, look: [0, .3], ...q }); k.prop('e9b_zeitung', { welt: [.40, .88, 0], hoch: Array.isArray(runter) ? runter : 1.12 - runter, schatten: 0, dick: .5, rot: [[0, -1], [1.2, 1.5], [2.6, -1]], links, rechts }); return f; };

  // 1 Abend
  Z(1, 'WZ.l_tot', k => { uhr(k, 8, 15); sitzt(k); liest(k); du(k, { blick: 40, look: [[0, 0, .55], [1.6, 0, .55], [1.75, .4, .1]], pitch: .15 }); }, { mood: 'gemuetlich', weg: [0, .5, 'lin'] });
  // 2 Sachlich wie vor Gericht
  Z(2, 'WZ.l_papa', k => { uhr(k, 8, 15); liest(k); du(k, { blick: 15, kopf: -25, arms: [[0, 'down'], [.25, { L: HAENGT, R: F(.25, .3, .6, 'palm') }]], look: [.3, 0], pitch: 0, noblink: true }); }, { weg: [0, .6, 'lin'] });
  // 3 Nein.
  Z(3, 'WZ.l_papa', k => { uhr(k, 8, 15); const u = gl(clamp((k.t - .12) / .28)); liest(k, { arms: { L: F(.2, .02, .6), R: [lerp(.5, .92, u), lerp(.12, -.5, u), 'palm'] }, rechts: u < .12 ? 1 : 0 }); du(k, { blick: 15, kopf: -25, look: [.3, 0], pitch: 0, noblink: true }); }, { weg: .6, cam: [1080, 500, 1.2] });
  // 4 DU zeigt auf die Wand
  Z(4, 'WZ.l_tot', k => { const z = Math.min(.5, k.d * .35); uhr(k, 8, 15); sitzt(k); liest(k); du(k, { blick: [[0, 40], [.1, 40], [.7, 175]], kopf: [[0, 0], [.7, 0], [1.0, 30]], arms: [[0, 'down'], [z, { L: [.95, .0, 'point'], R: [.95, .0, 'point'] }]], look: [0, 0], pitch: 0 }); }, { weg: [.5, .8, 'lin'] });
  // 5 Der Schatten sitzt und isst
  Z([4, 'sitzt'], 'WZ.l_wand', k => { sitzt(k, { uhr: '21:15', uhrbei: [-3.45, 1.0, 1.42] }); for (const t of [.3, 1.4]) if (t < k.d - .3) k.sfx('munch', t, .3); }, { weg: .5, cam: [[0, 960, 540, 1.06], [2.8, 960, 540, 1.14, 'lin']] });
  // 6 Mist.
  Z(5, 'WZ.l_papa', k => { uhr(k, 8, 15); liest(k, { runter: [[0, 1.12], [.05, 1.12], [.4, .62, 'io']], arms: [[0, { L: F(.2, .02, .6), R: F(.2, .02, .6) }], [.1, { L: F(.2, .7, .6), R: F(.2, .7, .6) }]], emo: [[0, 'neutral'], [.2, 'annoyed']], kopf: -50, look: [-.5, 0], noblink: true }); du(k, { blick: 175, kopf: 20, pitch: 0, look: [0, .1], noblink: true }); }, { weg: .8, cam: [1060, 500, 1.2] });
  // 7 Flackern, weg
  Z(6, 'WZ.l_wand', k => { const t = k.w('flackert') - .03; sitzt(k, { an: H.wackelkontakt(k, t) }); k.mood('keine'); }, { weg: .5, cam: [960, 540, 1.14] });
  // 8 Papa haut gegen die Lampe
  const LP = [.62, .78], LANG = { dims: { arm: H.mass('papa').B.arm.map(v => v * 1.32) } }, hieb = (u, v) => ({ L: HAENGT, R: F(.05, u, v, 'palm') });
  const flack = (k, t0, a = .35) => k.draw(c => { const u = k.t - t0; if (u < 0 || u > .4) return; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a * Math.abs(Math.sin(u * 23)) * (1 - u / .4); c.fillStyle = '#6a5a88'; c.fillRect(-300, -300, 2520, 1680); c.restore(); });
  // Arm von Hand gefuehrt, damit Schlag, Striche, Flackern und Ton auf dasselbe Bild fallen (tr = Beruehrung)
  Z([6, 'Papa'], 'WZ.l_papa', k => { const tr = Math.min(Math.max(.72, k.w('gegen') + .3), k.d - .6), a = gl(clamp((k.t - .15) / .34)), b = Math.pow(clamp((k.t - tr + .1) / .1), 1.6), nach = k.t > tr ? .06 * Math.exp(-(k.t - tr) * 9) * Math.sin((k.t - tr) * 34) : 0; uhr(k, 8, 15); du(k, { blick: 30, kopf: 0, look: [.2, .3], pitch: .1 });
    H.papa(k, LP, 34, { emo: 'determined', noblink: true, arms: { L: HAENGT, R: [lerp(.18, .05, a), lerp(lerp(.93, -.75, a), -.66, b), a > .6 ? 'palm' : 'relax', 0, a > .3 ? 'front' : undefined, undefined, lerp(lerp(.12, -.1, a), .86, b) + nach] }, extra: LANG, schlag: 0, lean: [[0, 0], [tr - .12, -3], [tr, 7, 'in'], [tr + .3, 3]] }); flack(k, tr);
    const o = k.p3(.80, 1.86, 1.70); k.draw(c => { const u = (k.t - tr) / .3; if (u < 0 || u > 1) return; c.save(); c.translate(o.x, o.y); c.globalAlpha *= 1 - u * u; for (const w of [-118, -88, -58, -28]) { const g = w * Math.PI / 180, q = 74 + u * 34, p = [[Math.cos(g) * q, Math.sin(g) * q], [Math.cos(g) * (q + 38), Math.sin(g) * (q + 38)]]; line(c, p, 11, INK); line(c, p, 6, '#ffffff'); } c.restore(); });
    const tu = k.t, te = gl(clamp(Math.min(tu / .14, (.7 - tu) / .14))); if (te > 0) k.screen(c => { c.translate(1950, 1080 + lerp(330, 62, te)); c.scale(.64, .64); P.draw(c, 'e9_tasche', { dreh: tu }, k.t); });   // kleiner und tiefer als H.tasche, wie in 07
    k.sfx('creak', .05, .08); k.sfx('thud', tr, .4); k.shake(tr, .15, 5); }, { weg: .4 });
  // 9 Noch einmal, sanfter
  Z([6, 'acht'], 'WZ.l_papa', k => { uhr(k, 8, 15); du(k, { blick: 30, look: [.2, .3], pitch: .1 }); const s = k.t > .15 && k.t < .65 ? Math.abs(Math.sin((k.t - .15) * 12.6)) : 0;
    H.papa(k, LP, 34, { emo: 'curious', arms: { R: F(.05, -.6, .70 + .07 * s, 'fist'), L: HAENGT }, extra: LANG, schlag: 0, lean: 6, tilt: 8, look: [.4, 0] }); k.sfx('knock', .27, .15); k.sfx('knock', .52, .12); }, { weg: .4, cam: [1100, 440, 1.2] });
  // 10 Wieder da
  Z([6, 'wieder'], 'WZ.l_wand', k => { sitzt(k, { an: H.wackel(.12, { an: 1 }) }); k.sfx('spark', .12, .08); k.sfx('munch', .75, .25); }, { weg: .5, cam: [960, 540, 1.14] });
  // 11 Repariert!
  Z(7, 'WZ.l_papa', k => { const e = k.we('Repariert') + .02; uhr(k, 8, 15); du(k, { blick: 30, look: [.1, .55] }); const f = H.papa(k, LP, -30, { emo: [[0, 'smug'], [e, 'calm'], [e + .5, 'smug']], arms: { L: HAENGT, R: F(-.22, -.02, .8, 'fist') }, extra: { handS: .001 }, schlag: 0, noblink: true }); k.draw(c => { const [x, y] = f.handR, z = f.r / 150; c.save(); c.translate(x, y); c.scale(z, z); shape(c, rr(-17, -112, 34, 92, 17), '#dba27c', { lw: 4.5, shW: 9 }); line(c, [[-6, -98], [7, -98]], 5, '#f0c8a8'); shape(c, ell(2, -14, 38, 34), '#dba27c', { lw: 4.5, shW: 14 }); for (const q of [-14, 2, 18]) line(c, [[-26, q - 14], [0, q - 12]], 5);
      const u = (k.t - e) / .6; if (u > 0 && u < 1) { c.globalAlpha *= Math.sin(u * Math.PI); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(4 + i * 10 + u * 24 + Math.sin(i * 2 + u * 5) * 8, -132 - i * 22 - u * 34, 9 + i * 5, 0, 7); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); } } c.restore(); }); k.sfx('wind', e, .12); }, { weg: .5, cam: [1040, 480, 1.15] });

  // ---------- Nur der Fernseher ----------
  const TON = '#8f9fe6', RAND = [-.02, .02, '#cfe0ff', .6], KISTE = b => ({ ton: TON, licht: [b * .022, .012, '#d5e4ff', .7] });
  const sofa = (k, o = {}) => H.sitz(k, 'dup', { welt: [-.9, 1.66], z: .53, blick: -116 }, { tiefe: -.7, kopf: 34, ton: '#c2cdfa', licht: [.018, -.012, '#d5e4ff', .55], arms: { L: F(-.1, .42, .5), R: POSE.chips.arms.R }, chips: 1, look: [.25, .05], pitch: 0, schatten: 0, ...o });
  const bildflaeche = (k, male) => { const [x, y, z] = W.TV, b = 1.13, h = .668; H.inwelt(k, [[x + b / 2, y + .004, z + h / 2], [x - b / 2, y + .004, z + h / 2], [x + b / 2, y + .004, z - h / 2]], b, h, c => { c.scale(b / 1100, b / 1100); c.translate(550, 325); male(c); }, { spiel: .1 }); };
  // Filmtuer gross im Bild; Schleier wie Bildschirmlicht, danach der schwarze Spalt
  const tuerbild = (c, auf, t) => { c.save(); c.translate(0, 22); c.scale(1.28, 1.28); P.draw(c, 'e9_film', { szene: 'tuer', auf }, t); c.restore(); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(20, -20, 60, 0, 0, 640); g.addColorStop(0, 'rgba(150,180,255,.36)'); g.addColorStop(1, 'rgba(90,115,215,.2)'); c.fillStyle = g; c.fillRect(-550, -325, 1100, 650); c.restore();
    const u = gl(auf), b = -148 + lerp(296, 214, u); if (u > .01) { c.save(); c.translate(0, 22); c.scale(1.28, 1.28); c.beginPath(); poly([[b + 5, -238], [150, -238], [150, 210], [b + 5, 210]])(c); c.fillStyle = '#04040a'; c.fill(); c.restore(); } };
  const blickdreh = (k, w, b) => { w = w.welt || w; const K = k.q3.kam; return b - Math.atan2(K[1] - w[1], K[0] - w[0]) / Math.PI * 180; };   // Ansicht wie `blick` in der Engine
  const wieb = (k, w, b, o = {}) => { const { dunkel = '#4a5498', ...q } = o, g = {}, f = H.wiebke(k, w, b, { ton: dunkel, licht: [.016, -.01, '#dce8ff', .8], schatten: .6, noblink: true, overHead: c => { g.m = c.getTransform(); }, ...q }); g.w = norm(blickdreh(k, w, b)); f.ohr = g; return f; };
  // Ohren im Gegenlicht: rot, von hinten durchleuchtet
  // Genau die Ohrform aus rig2 (ohr()): Rand glueht, Innenlinie wieder darueber. Die Lage wird beim Zeichnen des Kopfes gemerkt
  const norm = v => { while (v > 180) v -= 360; while (v < -180) v += 360; return v; };
  const ohren = (k, f, a = 1) => { const { m, w } = f.ohr; if (!m) return; k.draw(c => { c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f); c.scale(.95, 1.06); for (const d of [-1, 1]) { const L = norm(d * 97 + w) * Math.PI / 180, S = Math.sin(L), z = Math.cos(L), e = 1.62; if (z < -.35 && Math.abs(w) < 100) continue; const sd = S < 0 ? -1 : 1, x = S * (150 + 4 * e), W0 = 27 * e * (1 + .06 * clamp(z)), H0 = 37 * e, auf = gl(clamp(z / .6)), dr = lerp(sd * .16, .16 * -(w < 0 ? -1 : 1) * .6, auf), vonhinten = Math.abs(w) > 100, nah = auf > .5 && !vonhinten; c.save(); if (z <= 0) { c.beginPath(); c.rect(-420, -320, 840, 640); c.arc(0, 0, 152, 0, Math.PI * 2, true); c.clip('evenodd'); }
      c.save(); c.translate(x, 14); c.rotate(dr); c.scale(W0, H0); if (!nah) { const o = c.createRadialGradient(0, 0, .8, 0, 0, 1.8); o.addColorStop(0, `rgba(255,70,40,${.3 * a})`); o.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = o; c.beginPath(); c.arc(0, 0, 1.8, 0, 7); c.fill(); }
      const g = c.createRadialGradient(0, 0, nah ? .62 : .1, 0, 0, 1); g.addColorStop(0, `rgba(255,80,50,${(nah ? 0 : .26) * a})`); g.addColorStop(1, `rgba(255,64,36,${(nah ? .55 : .72) * a})`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, .95, 0, 7); c.fill(); c.restore(); const q = nah ? -(w < 0 ? -1 : 1) : sd; line(c, [[x + q * W0 * .1, -6], [x + q * W0 * .55, 12], [x - q * W0 * .05, 28]], 5, 'rgba(70,14,40,.6)'); c.restore(); } c.restore(); }); };
  // Lichtkante rundum (steht vor dem Bildschirm)
  const kante = (k, f, px = 6, alpha = .85) => { const { schlag, kontakt, ...q } = f.o; k.actor(f.n, { ...q, schatten: 0, umriss: { nur: true, linie: { farbe: '#dce8ff', px, rand: 0, alpha } } }); };

  const hinten = (k, o = {}) => H.sitz(k, 'dup', { ...W.SOFA, welt: [-1.12, 1.05] }, { ton: '#3c4684', licht: [0, -.014, '#cfe0ff', .8], chips: 1, schatten: 0, dy: 110, ...o });
  // 12 Viertel nach neun, Gruselfilm
  Z(8, 'WZ.f_sofa', k => { const t = Math.max(.3, k.w('nach')); const d = sofa(k, { noblink: true }); H.bildschirmlicht(k); H.einrasten(k, d, t); }, { mood: 'spannung', weg: [0, .5, 'lin'] });
  // 13 Eine Tuer geht auf
  Z([8, 'Sonst'], 'WZ.f_tv', k => { const g = Math.min(k.w('Film'), k.d * .62); bildflaeche(k, c => tuerbild(c, k.kf([[0, 0], [g, 0], [k.d - .2, .7]]), k.t)); const tv = k.p3(...W.TV); k.fx('glow', { x: tv.x, y: tv.y, r: 330, rgb: [150, 180, 255], a: .3 }); hinten(k); H.bildschirmlicht(k, { staerke: .7 }); k.sfx('creak', g, .3); }, { weg: [0, .6, 'lin'], cam: [[0, 960, 560, 1.05], [2.5, 930, 570, 1.2, 'lin']] });
  // 14 DU rutscht tiefer
  Z([8, 'langsam'], 'WZ.f_sofa', k => { sofa(k, { lean: [[0, 0], [.15, 0], [k.d - .1, 20, 'io']], dy: [[0, 0], [.15, 0], [k.d - .1, 62, 'io']], emo: 'worried', arms: { L: F(-.1, .42, .5), R: F(.12, -.2, .72, 'grip') }, noblink: true }); H.bildschirmlicht(k); }, { weg: .5, cam: [860, 470, 1.15] });
  // 15 Der Spalt, eine Hand
  Z([8, 'hinter'], 'WZ.f_film', k => { const h = k.w('Tür') - .05, auf = k.kf([[0, .7], [k.d, 1, 'lin']]), u = gl(clamp((k.t - h) / .5));
    bildflaeche(k, c => { tuerbild(c, auf, k.t); if (u > 0) { c.save(); c.beginPath(); c.rect(-550, -325, 1100, 650); c.clip(); c.translate(0, 22); c.scale(1.28, 1.28); const x = -148 + lerp(296, 214, gl(auf)); for (let i = 0; i < 4; i++) { const y = -70 + i * 30; shape(c, rr(x + 6 - 40 * u, y, 58, 25, 12), '#b9c2e4', { lw: 5, shW: 8 }); } c.restore(); } });
    H.bildschirmlicht(k, { staerke: .6 }); k.sfx('suspense_hit', h, .2); H.eieruhr(k, Math.max(h + .2, k.w('steht') - .1), 'ding', { vol: .1 }); }, { weg: [0, .8, 'lin'] });
  // 16 Wiebke.
  const vorn = (k, w, o = {}) => { const f = wieb(k, w, 90, { emo: 'neutral', look: [0, .1], ...o }); return f; };
  Z(9, 'WZ.f_tv', k => { H.film(k, { szene: 'weiss' }); const tv = k.p3(...W.TV); k.fx('glow', { x: tv.x, y: tv.y - 20, r: 620, rgb: [170, 195, 255], a: .5 }); k.mood('keine');
    const f = vorn(k, W.WIEBKETV, { dunkel: '#262c5a', kopf: 0, licht: [.02, -.012, '#e6eeff', .9] }); kante(k, f); ohren(k, f); hinten(k, { ton: '#20264e' }); }, { weg: .6, cam: [930, 560, 1.18] });
  // 17 Also, davor. Licht kommt links vom Fernseher und endet an Wiebke, dahinter Dunkel
  const SITZ = [-.9, 1.39];
  const profil = (k, o = {}) => { if (o.weiss) H.film(k, { szene: 'weiss' }); else bildflaeche(k, c => tuerbild(c, 1, k.t)); const p = (x, y, z) => { const q = k.p3(x, y, z); return [q.x, q.y]; }, [wx, wy] = W.WIEBKE.welt, fl2 = .92 + .08 * Math.sin(k.t * 23) * Math.sin(k.t * 7);
    k.draw(c => { const A = p(.1, -3.5, 1.32), B = p(.1, -3.5, .64), C0 = p(wx, wy - .05, 1.98), E0 = p(wx, wy - .05, .02), S1 = p(wx + .28, wy, .01), S2 = p(wx - .3, wy, .01), T1 = p(wx + .75, 2.5, .01), T2 = p(wx - .9, 2.5, .01), T3 = p(wx, 2.6, 2.7);
      c.save(); c.filter = 'blur(26px)'; c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(24,28,74,.62)'; c.beginPath(); poly([C0, T3, [2300, T3[1]], [2300, T1[1] + 200], T1, S1, E0])(c); c.fill(); c.filter = 'blur(9px)'; c.fillStyle = 'rgba(12,14,44,.7)'; c.beginPath(); poly([S1, T1, T2, S2])(c); c.fill(); c.restore();
      c.save(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(12px)'; const g = c.createLinearGradient(A[0], 0, C0[0], 0), a = (o.weiss ? .75 : .5) * fl2; g.addColorStop(0, `rgba(165,195,255,${a})`); g.addColorStop(1, `rgba(110,145,245,${a * .62})`); c.fillStyle = g; c.beginPath(); poly([A, C0, E0, B])(c); c.fill(); c.filter = 'none'; c.restore(); });
    const f = wieb(k, W.WIEBKE, 90, { dunkel: '#6470b8', licht: [-.03, -.004, '#f0f5ff', .95], schatten: 0, kopf: 0, ...o.w }); return f; };
  const dusitzt = (k, o = {}) => H.sitz(k, 'dup', { ...W.SOFA, welt: SITZ }, { ton: '#3c4588', licht: [-.008, -.012, '#8fa4ea', .5], arms: { L: F(-.1, .42, .5), R: F(-.02, .74, .5, 'relax') }, chips: 1, schatten: 0, look: [.2, .55], pitch: .2, noblink: true, ...o });
  Z(10, 'WZ.f_e9b_prof', k => { profil(k, { w: { emo: 'neutral', look: [.3, 0] } }); dusitzt(k); }, { weg: .5, cam: [[0, 960, 540, 1], [1.8, 985, 545, 1.02, 'lin']] });
  // 18 Du stehst mir im Licht! DU bleibt sitzen und beugt sich vor
  const chips = (k, d, t0) => { const [x0, y0] = d.handL; k.draw(c => { const u = k.t - t0; if (u < 0) return; for (let i = 0; i < 14; i++) { const a = -Math.PI * (.6 + .36 * rnd(i)), v = 1.8 + 2 * rnd(i + 4), y = (Math.sin(a) * v * u + 4.9 * u * u) * d.ppm; if (y > .55 * d.ppm) continue; c.save(); c.translate(x0 - 24 + Math.cos(a) * v * u * d.ppm * .5, y0 - 20 + y); c.rotate(u * 9 * (rnd(i + 2) - .5)); const z = d.ppm / 400 * 1.5; c.scale(z, z); shape(c, smooth([[-16, 4], [-10, -10], [6, -12], [17, -2], [8, 9], [-8, 10]]), '#8d794a', { lw: 4, shW: 5 }); c.restore(); } }); };
  Z(11, 'WZ.f_e9b_prof', k => { profil(k, { w: { emo: 'neutral', look: [.3, -.1] } }); const t = Math.max(.1, k.w('Licht') - .05), d = dusitzt(k, { emo: 'angry', lean: [[0, 4], [.15, 4], [t - .1, 10], [t + .08, 24, 'out'], [t + .5, 18]] }); chips(k, d, t); k.sfx('gasp', t, .15); }, { weg: .5, cam: [960, 540, 1] });
  // 19 Ich weiss.
  Z(12, 'WZ.f_e9b_prof', k => { const e = k.we('weiß') + .12, w = k.t > e && k.t < e + .32; profil(k, { weiss: w, w: { emo: 'deadpan', look: [.3, -.1] } }); dusitzt(k, { emo: 'angry', lean: 18 }); H.bildschirmlicht(k, { staerke: 0, weiss: [[0, 0], [e, 0], [e + .05, .35], [e + .2, .12], [e + .34, 0]] }); k.sfx('glass', e, .15); k.sfx('gasp', e + .05, .12); }, { weg: .5, cam: [960, 540, 1] });
  // 20 Was war denn da hinter der Tuer?
  Z(13, 'WZ.f_sofa', k => { sofa(k, { lean: [[0, 0], [.35, 0], [.9, 10]], emo: 'curious', look: [.2, -.1], arms: { L: F(-.1, .42, .5), R: F(-.02, .74, .5, 'relax') } });
    if (k.t < .55) H.gang(k, 'wiebke', [-.1, -.35], [2.4, -.5], -.25, .55, { ton: '#1d2350', weich: 5, schatten: 0 }); k.draw(c => { const a = 1 - gl(clamp((k.t - .1) / .4)); if (a < .01) return; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a * .7; c.fillStyle = '#39427e'; c.fillRect(-300, -300, 2520, 1680); c.restore(); }); H.bildschirmlicht(k); }, { weg: [.6, 1, 'lin'], cam: [860, 480, 1.12] });
  // 21 Werbung.
  Z(14, 'WZ.f_tv', k => { H.film(k, { szene: 'flasche' }); const f = wieb(k, [.78, -1.1], -96, { kopf: 0, emo: 'neutral', licht: [-.016, -.01, '#dce8ff', .8] }); ohren(k, f, .9);
    hinten(k); H.bildschirmlicht(k, { staerke: .5 }); k.sfx('ding', .2, .12); }, { weg: .5, cam: [930, 560, 1.15] });
  // 22 Bei Wiebke brennt Licht
  H.bild(15, k => { H.voll(k, 'e9_tuerstreif', { schritt: [[0, 0], [.9, 0], [1.2, 22], [2.2, 22], [2.5, -14]], s: [[0, 1], [3.4, 1.06, 'lin']] }); }, { grund: 'nacht', mood: 'ruhig' });
  // 23 Bei dir nicht
  // Bettdecke der Kulisse mit Beule, als Gitter (wie Folge 5, Kapitel 12)
  const PROF = [[-1.86, .03], [-1.79, .38], [-1.62, .37], [-1.3, .27], [-1.0, .2], [-.86, .13], [-.68, 0]], st = u => { u = clamp(u); return u * u * (3 - 2 * u); }, hoehe = x => { if (x <= PROF[0][0] || x >= PROF[6][0]) return 0; let i = 1; while (x > PROF[i][0]) i++; return lerp(PROF[i - 1][1], PROF[i][1], st((x - PROF[i - 1][0]) / (PROF[i][0] - PROF[i - 1][0]))); };
  const decke = k => { const x0 = -1.86, x1 = -.68, y0 = 1.43, y1 = 2.24, N = 30, M = 12, at = 1 + .025 * Math.sin(k.t * 2.2), z = (x, v) => .606 + hoehe(x) * at * Math.pow(Math.sin(Math.PI * clamp(v)), .7), G = [], Q = [];
    for (let i = 0; i <= N; i++) { G.push([]); for (let j = 0; j <= M; j++) { const w = [lerp(x0, x1, i / N), lerp(y0, y1, j / M), z(lerp(x0, x1, i / N), j / M)]; G[i].push({ w, p: k.p3(...w) }); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = G[i][j], b = G[i + 1][j], d = G[i][j + 1], e = G[i + 1][j + 1], u = b.w.map((v, q) => v - a.w[q]), v = d.w.map((x, q) => x - a.w[q]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); Q.push({ q: [a, b, e, d], t: a.p.z + e.p.z, hell: (n[0] * .22 - n[1] * .5 + n[2] * .84) / l, i }); } Q.sort((a, b) => b.t - a.t);
    k.draw(c => { c.save(); c.lineJoin = 'round'; for (const f of Q) { c.beginPath(); f.q.forEach((e, i) => i ? c.lineTo(e.p.x, e.p.y) : c.moveTo(e.p.x, e.p.y)); c.closePath(); const g = T.shade(f.i < 3 ? '#8a86b8' : '#93603f', (clamp(f.hell, -.2, 1) - .84) * .62); c.fillStyle = c.strokeStyle = g; c.lineWidth = 1.6; c.fill(); c.stroke(); }
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const x = -1.72 + i * .2 + (j % 2) * .1, v = .1 + j * .25; if (x > x1 - .08 || x < x0 + .2) continue; const m = k.p3(x, lerp(y0, y1, v), z(x, v)), n = k.p3(x, lerp(y0, y1, v - .15), z(x, v - .15)); if (n.y < m.y + 1) continue; c.beginPath(); for (let q = 0; q < 10; q++) { const a = q / 10 * 6.283 + i, ra = .042 * (q % 2 ? .45 : 1), X = x + Math.cos(a) * ra, V = v + Math.sin(a) * ra / (y1 - y0), e = k.p3(X, lerp(y0, y1, V), z(X, V) + .003); q ? c.lineTo(e.x, e.y) : c.moveTo(e.x, e.y); } c.closePath(); c.fillStyle = '#9088a8'; c.fill(); } c.restore(); }); };
  Z([15, 'Bei', 2], 'KZ.e2b4', k => {
    H.du(k, [-1.3, 1.9, .2], undefined, { n: 'dup', dreh: 16, rot: -58, emo: 'sleep', arms: { L: [.02, .8, 'relax'], R: [.02, .8, 'relax'] }, noblink: true, schatten: 0, tiefe: 0, look: [0, 0], pitch: 0, overHead: c => { c.save(); c.translate(34, 66); P.draw(c, 'e9b_kruemel', {}, 0); c.restore(); } });
    decke(k); k.prop('e9b_schlafente', { welt: [-1.02, 1.72, .79], w: -50, ton: '#8f9ad8', schatten: 0, dick: .5, tiefe: -.9, dy: [[0, 0], [1, -3], [2, 0], [3, -3]] });
    k.sfx('snore', .3, .25); }, { weg: .5, tint: '#8f9ad8', cam: [835, 470, 1.15] });
};
