// Kapitel 9 theorie: DU hat die Loesung (und meint es ernst). Schule, dann abends im Bett: Schulhof, Schulhof, Schulhof. Matti kommt in Gummistiefeln.
// Eigene Requisiten: theorie_heft (Zeichnung waechst mit), theorie_liegt (DU liegt auf dem Ruecken, Arme frei ueber der Decke), theorie_tablet, theorie_klinke.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A } = H, { P, INK, shape, line, rr, ell, poly, smooth, shade, clamp } = T, C = H.C;
  const { createCanvas } = require('@napi-rs/canvas'), R2 = require('../../engine/rig2'), RG = require('../../engine/rig'), { BUILDS, unitsTall } = require('../../engine/rig');

  // ---------- Heft: links Kopf mit Gedankenstrichen zum Haus (u 0..1), rechts die Schule (v 0..1) ----------
  const teil = (u, a, b) => clamp((u - a) / (b - a)), zug = (c, p, u, w, f) => { // Linie waechst
    if (u <= 0) return; const L = []; let s = 0; for (let i = 1; i < p.length; i++) { L.push(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); s += L[i - 1]; } let r = s * Math.min(1, u); const q = [p[0]];
    for (let i = 1; i < p.length && r > 0; i++) { const e = Math.min(1, r / L[i - 1]); q.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * e, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * e]); r -= L[i - 1]; } if (q.length > 1) line(c, q, w, f); };
  const kreis = (x, y, r, a0 = -90) => Array.from({ length: 25 }, (_, i) => { const a = (a0 + i * 15) * Math.PI / 180; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  P.reg('theorie_heft', (c, o) => { const u = o.u === undefined ? 1 : o.u, v = o.v || 0, B = '#2b4a9a', W = 116, h = 84;
    shape(c, rr(-W - 7, -h - 6, 2 * W + 14, 2 * h + 12, 9), '#e8553c', { lw: 7, shW: 10 });
    for (const d of [-1, 1]) shape(c, rr(d < 0 ? -W : 0, -h, W, 2 * h, 5), '#fffdf4', { lw: 5, shW: 8 });
    for (let i = 0; i < 6; i++) for (const d of [-1, 1]) line(c, [[d < 0 ? -W + 8 : 8, -h + 24 + i * 25], [d < 0 ? -8 : W - 8, -h + 24 + i * 25]], 2, '#cfe0f4');
    // Kopf, Augen zu
    zug(c, kreis(-76, 26, 27), teil(u, 0, .3), 6, B); if (u > .3) { line(c, [[-90, 24], [-80, 27]], 5, B); line(c, [[-71, 27], [-61, 24]], 5, B); line(c, [[-81, 39], [-71, 39]], 4, B); }
    // drei Gedankenstriche
    for (let i = 0; i < 3; i++) zug(c, [[-58 + i * 5, -4 + i * 11], [-40 + i * 4, -20 + i * 11]], teil(u, .35 + i * .09, .44 + i * .09), 5, '#e2453a');
    // Haus
    zug(c, [[-54, -30], [-54, -52], [-33, -74], [-12, -52], [-12, -30], [-54, -30]], teil(u, .64, .95), 6, B); if (u > .95) shape(c, rr(-39, -46, 12, 16, 1), '#e2453a', { lw: 3, sh: false });
    // Pfeil und Schule
    zug(c, [[-4, -44], [22, -44], [14, -52], [22, -44], [14, -36]], teil(v, 0, .2), 5, '#e2453a');
    zug(c, [[30, 16], [30, -30], [70, -58], [106, -30], [106, 16], [30, 16]], teil(v, .2, .7), 6, B); for (let i = 0; i < 3; i++) if (v > .72 + i * .06) line(c, [[43 + i * 21, -16], [53 + i * 21, -16], [53 + i * 21, -4], [43 + i * 21, -4], [43 + i * 21, -16]], 4, B);
    zug(c, [[24, 40], [112, 40]], teil(v, .9, 1), 5, B); });

  // ---------- Tablet: gruener Rasen, kleiner Ball ----------
  P.reg('theorie_tablet', (c, o, t) => { shape(c, rr(-92, -62, 184, 124, 14), '#3b3f63', { lw: 8, shW: 10 }); c.save(); c.beginPath(); rr(-80, -51, 160, 102, 6)(c); c.clip(); for (let i = 0; i < 6; i++) { c.fillStyle = T.col(i % 2 ? '#6cc65c' : '#58b34c'); c.fillRect(-80 + i * 27, -51, 28, 102); }
    line(c, [[0, -51], [0, 51]], 4, '#ffffff'); line(c, kreis(0, 0, 20), 4, '#ffffff'); for (let i = 0; i < 6; i++) shape(c, ell(-56 + i * 23 + Math.sin(t * 1.3 + i * 2) * 9, -26 + (i * 37) % 60 + Math.cos(t * 1.1 + i) * 7, 6, 8), i % 2 ? '#e2453a' : '#ffffff', { lw: 3, sh: false }); shape(c, ell(Math.sin(t * 1.9) * 58, Math.cos(t * 2.6) * 26, 5), '#ffffff', { lw: 3, sh: false }); c.restore(); });

  // ---------- Klinke mit Langschild, deckt den Tuerknauf; Ursprung = Drehpunkt ----------
  P.reg('theorie_klinke', c => { const m = '#e2ab3c'; shape(c, rr(-13, -200, 26, 240, 11), m, { lw: 6, shW: 7 }); shape(c, ell(0, 22, 4, 7), INK, { lw: 2, sh: false }); shape(c, rr(-88, -9, 98, 18, 9), '#f0c25a', { lw: 6, shW: 6 }); });

  // ---------- DU liegt auf dem Ruecken: Kopf links auf dem Kissen, Decke bis zur Huefte, beide Arme frei ----------
  // Ursprung wie e6_schlaefer: Kissen unten Mitte auf der Matratze. arms wie bei Figuren (Schluessel [[t, haltung], ...] gehen), rot 0..1, zitter 0..1
  const wechsel = (l, t) => { if (!Array.isArray(l)) return { a: l, b: null, k: 1 }; let i = 0; while (i + 1 < l.length && t >= l[i + 1][0]) i++; const u = clamp((t - l[i][0]) / .38); return { a: l[i][1], b: i && u < 1 ? l[i - 1][1] : null, k: 1 - Math.pow(1 - u, 2.6) }; };
  const misch = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u).toString(16).padStart(2, '0')).join('');
  P.reg('theorie_liegt', (c, o, t) => {
    const rot = o.rot || 0, sp = { ...C.du13p, skin: o.schein ? misch(C.du13p.skin, '#6fe06a', o.schein) : misch(C.du13p.skin, '#f0503c', .5 * Math.min(1, rot)) }, B = BUILDS.teen, s = sp.h * 400 / unitsTall(B), kr = B.hr * s, w = o.winkel === undefined ? 80 : o.winkel, H0 = B.leg + B.th + B.hr * .9, atem = Math.sin(t * 1.7) * 3, z = o.zitter || 0, zx = Math.sin(t * 47) * 2.6 * z, zy = Math.sin(t * 61 + 1) * 1.8 * z;
    shape(c, smooth([[-176, -6], [-196, -48], [-124, -80], [0, -66], [104, -76], [152, -40], [138, -4], [0, 4]]), '#fff6e2', { lw: 9, shW: 24 });
    const y0 = -34 - kr * .95, arm = wechsel(o.arms, t), emo = wechsel(o.emo, t), xh = (B.hr * .9 + B.th * .62) * s;
    const fig = nur => { c.save(); c.translate(zx, y0 + zy); c.rotate(-w * Math.PI / 180); c.scale(s, s); c.translate(0, H0);
      R2.drawChar(c, sp, { v2: 1, ruhig: 1, dreh: o.dreh === undefined ? 44 : o.dreh, kopf: o.kopf || 0, emo: emo.a, emo2: emo.b, emoK: emo.k, faceO: { red: 0, ...(o.lider ? { eyes: nur ? 'half' : 'closed', mouth: 'flat', brow: [2, 0] } : {}), ...(nur ? { lid: .25 * (1 - o.auge) } : {}) }, look: o.look || [0, 0], noblink: true, talk: o.mund || 0, legs: 'stand', arms: arm.a, arms2: arm.b, armsK: arm.k, tilt: o.tilt || 0,
        front: o.psst > 0 ? q => { const y = (1 - o.psst) * 130, h = [48, -H0 + 122 + y]; RG.tube(q, [8, -B.leg - 10 + y], [38, -B.leg - 76 + y], h, B.aw, sp.top); RG.hand(q, 'point', h[0] - 5, h[1] - 14, -1.85, 1, 1.02, sp.skin); } : undefined }, t); c.restore(); }; // Unterarm vor der Brust, Zeigefinger auf den Lippen
    c.save(); c.beginPath(); c.rect(-900, -1400, 900 + xh + (o.psst > 0 ? 30 : 8), 1700); if (!(o.psst > 0)) c.rect(xh, -1400, 170, 1400 - 172 - 16); c.clip(); fig(); if ((o.auge || 0) > .3) { // offenes Auge aus einer zweiten, fertigen Zeichnung (einzeln beschnitten gaebe es eine Naht)
      const b = createCanvas(c.canvas.width, c.canvas.height), q = c, m = c.getTransform(); c = b.getContext('2d'); c.setTransform(m); fig(1); c = q;
      c.save(); c.translate(zx, y0 + zy); c.rotate(-w * Math.PI / 180); c.scale(s, s); c.beginPath(); c.rect(-4, -40, 86, 72); c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(b, 0, 0); c.restore(); } c.restore();
    // Decke ab der Huefte, mit Sternen wie auf dem Bett
    const L = 268, h = 172, f = '#6f8fe0', W = smooth([[-6, 10], [-26, -h * .5], [0, -h - atem], [L * .24, -h * 1.06 - atem], [L * .56, -h * 1.16 - atem], [L * .84, -h * 1.02], [L + 14, -h * .5], [L + 26, 8], [L * .5, 14]]);
    c.save(); c.translate(xh, 0); shape(c, W, f, { lw: 9, shW: 36 }); c.save(); c.beginPath(); W(c); c.clip(); for (let i = 0; i < 8; i++) { const x = 74 + (i % 4) * 52 + (i > 3 ? -22 : 8), y = i > 3 ? -h * .3 : -h * .74 - (i % 4) * 9, st = []; for (let j = 0; j < 10; j++) { const a = j * 36 * Math.PI / 180 + i, r = j % 2 ? 8 : 17; st.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } c.beginPath(); poly(st)(c); c.fillStyle = T.col('#c5d0f3'); c.fill(); } c.restore();
    shape(c, smooth([[-14, 6], [-38, -h * .5], [-12, -h - 10 - atem], [44, -h * 1.04 - 8 - atem], [18, -h * .5], [40, 8]]), '#c5d0f3', { lw: 8, sh: false }); c.restore(); });
  const ORT = [-1.75, 1.25, .57];
  const liegt = (k, o = {}) => { const r = k.prop('theorie_liegt', { welt: ORT, weit: 2.6, gross: 3, breit: .5, dick: .3, schatten: 0, emo: 'strain', ...o, s: .92 * (o.s || 1) }), q = r.s * 400; return { ...r, q, kopf: [r.x, r.y - .42 * q], rk: .37 * q }; };
  // Denkblase rechts neben dem Kopf (darueber ist kein Platz), hinter den Faeusten: VOR liegt() aufrufen. g = Groesse, z = Zittern, gf = Groesse der Figur
  P.reg('theorie_blase', (c, o, t) => { const u = o.u === undefined ? 1 : o.u, g = o.g || 1, z = o.z || 0, sx = 1 + Math.sin(t * 43) * .02 * z, sy = 1 - Math.sin(t * 43) * .02 * z, e = clamp((u - .3) / .7); if (e <= 0) return; c.translate(Math.sin(t * 34) * 4 * z, Math.sin(t * 41) * 3 * z); c.scale(g * e * sx, g * e * sy); c.translate(-60, 230); c.beginPath(); c.rect(-300, -500, 720, 405); c.clip(); P.draw(c, 'e6_denkblase', { art: 'schulhof' }, t); });
  const blase = (k, gf, g, z, u = 1) => { const p = k.p3(...ORT), q = p.ppm * .92 * gf, e = q / 400, x = p.x + (.45 * q + 232 * g * e), y = Math.max(p.y - .95 * q, k.oben + 178 * g * e), a = [p.x + .27 * q, p.y - .42 * q - .3 * q], b = [x - 200 * g * e, y + 60 * g * e];
    k.draw((c, t) => [.12, .5].forEach((v, i) => { if (u > .1 + i * .25) shape(c, ell(a[0] + (b[0] - a[0]) * v + Math.sin(t * 38 + i) * 2 * z, a[1] + (b[1] - a[1]) * v - 14 * e, (13 + i * 8) * e), '#ffffff', { lw: 7 * e, sh: false }); })); k.prop('theorie_blase', { at: [x, y, q], g, z, u }); };
  // Armhaltungen: Zeigefinger an den Schlaefen, Finger auf den Lippen (Ziele am Kopf wie 'cheeks' im Rig)
  const { ARMS } = require('../../engine/rig');
  R2.A3.theorie_schlaefe = { k: [142, 50] }; ARMS.theorie_schlaefen = { L: [.1, -.5, 'point', 0, 'front'], R: [.1, -.5, 'point', 0, 'front'] };
  R2.A3.theorie_schlaefen = R2.A3.theorie_schlaefe;
  const FAUST = { L: [.04, .12, 'fist', 0, 'front', undefined, .55], R: [-.2, .56, 'fist', 0, 'front', undefined, .42] };

  // ================= Schule =================
  // Heft in jeder Einstellung in derselben Hand (R), Stift und Gesten in der anderen (L)
  const HEFTR = (u, v = 0) => ({ p: 'theorie_heft', s: 1.1, x: -84, y: -48, rot: -3, u, v }), HAELT = [.16, .62, 'grip', 0, 'front', undefined, .6];
  // linker Arm samt Stift noch einmal ueber das Heft gemalt
  const vornArm = (c, i) => { const a = i.aL, x = a.h[0] + Math.cos(a.ang) * 16, y = a.h[1] + Math.sin(a.ang) * 16; RG.tube(c, a.s, a.k, a.h, i.B.aw, C.du13s.top); c.save(); c.translate(x, y); c.rotate(Math.PI + .7); c.scale(1.25, 1.25); c.translate(0, 50); P.draw(c, 'e6_bleistift', {}, 0); c.restore(); RG.hand(c, 'grip', x, y, a.ang, 1, 1.02, C.du13s.skin); };
  const HEFT = (u, v = 0) => ({ p: 'theorie_heft', s: .92, x: -62, y: -40, rot: -4, u, v }), RECHTS = [.06, .4, 'grip', 0, 'front', undefined, .6];
  const malt = (t, m = 1, x = -.42, y = .42) => [x + Math.sin(t * 9) * .035 * m, y + Math.cos(t * 7) * .03 * m, 'grip', 0, 'front', undefined, .8], ZEIGT = [.62, .02, 'palm', 0, 'front', undefined, .5];
  // 1 DU zeichnet: Kopf, Striche, Haus
  Z(1, 'klasse_n1', k => { const u = clamp((k.t + .25) / 1.7);
    A(k, 'jule', [.28, 1.75], -138, { look: [-.7, .5], pitch: .35, blinz: .5 });
    A(k, 'du13s', [-.72, 1.65], -72, { look: [.3, .7], pitch: .4, arms: { R: HAELT, L: malt(k.t, u < 1 ? 1 : 0, k.kf([[.3, .5], [.8, .4], [1.2, .4], [1.6, .5]]), k.kf([[.3, .68], [.8, .5], [1.2, .48], [1.6, .84]])) }, hold: { R: HEFTR(u) }, front: vornArm });
  }, { mood: 'neugierig', weg: [0, .5, 'lin'] });
  const paar = (k, du, jule) => { A(k, 'k3', [-2.3, 2.3], 175, { look: [.2, 0] });
    A(k, 'jule', [.62, .72], -128, { noblink: true, arms: 'mouth', hold: { R: { p: 'e6_bleistift', under: false, rot: 72 } }, ...jule }); A(k, 'du13s', [-.5, .6], -50, { hold: { R: HEFT(1) }, ...du }); };
  // 2 DU erklaert, Jule kaut am Stift
  Z(2, 'klasse_n3', k => paar(k, { look: [.5, 0], arms: { L: ZEIGT, R: RECHTS } }, { look: [-.5, .2] }), { weg: [0, .3, 'lin'] });
  // 3 Rueckblick Mittwoch: Tablet
  Z([2, 'Bett'], 'e6_zimmer_da_bett', k => { const f = liegt(k, { schein: .17 + .03 * Math.sin(k.t * 5), emo: 'neutral', look: [.5, .2], arms: { L: [-.1, .3, 'grip', 0, 'front', undefined, .72], R: [-.1, .3, 'grip', 0, 'front', undefined, .72] } });
    k.prop('theorie_tablet', { at: [f.x + .72 * f.q, f.y - .82 * f.q, f.q], s: .9, rot: 14 + Math.sin(k.t * 2) }); k.fx('glow', { x: f.kopf[0] + 80, y: f.kopf[1] - 40, r: 330, rgb: '40,230,70', a: .14 }); k.sfx('applause', .05, .2); }, { weg: [0, .3, 'lin'] });
  // 4 Rueckblick Donnerstag: Haus im leeren Stadion
  Z([2, 'Am', 2], 'e6_stadion_m_weit', k => { for (let i = 0; i < 3; i++) { const x = 560 + i * 74 + k.t * 120, y = 250 - i * 34 - k.t * 16, h = Math.sin(k.t * 11 + i * 2) * 13; k.draw(c => line(c, [[x - 20, y - h], [x, y], [x + 20, y - h]], 7, '#ffffff')); } });
  // 5 Fachmann: Finger an die Schlaefe
  Z([2, 'Das'], 'klasse_n3', k => { const e = k.w('Einschlafen') - .25; paar(k, { look: [.5, 0], emo: 'neutral', arms: [[0, { L: ZEIGT, R: RECHTS }], [e, { L: [.5, -.55, 'point', 0, 'front', undefined, .2], R: RECHTS }]] }, { look: [-.6, 0], noblink: true }); k.sfx('tick', e + .38, .4); }, { weg: [.4, .9, 'lin'], cam: [860, 500, 1.18] });
  // 6 Jule denkt nach, dann praktisch; DU schreibt es auf
  Z(3, 'klasse_n1', k => { const a = k.w('Schulhof'), v = clamp((k.t - a - .1) / 1.6), m = k.t > a && v < 1 ? 1 : 0;
    A(k, 'jule', [.28, 1.75], -138, { look: [[0, .3, -.5], [a - .3, .3, -.5], [a, -.7, .1]], emo: [[0, 'think'], [a - .1, 'neutral']], arms: 'down', noblink: k.t > 2.4 });
    A(k, 'du13s', [-.72, 1.65], -72, { look: [[0, .8, 0], [a, .8, 0], [a + .3, .3, .7]], pitch: [[0, 0], [a, 0], [a + .3, .4]], noblink: k.t > 2.4, arms: { R: HAELT, L: malt(k.t, m, k.kf([[a - .25, .5], [a + .15, -.1], [a + .5, -.2], [a + 1.65, -.42], [a + 2.1, .5]]), k.kf([[a - .25, .84], [a + .15, .54], [a + 1.65, .56], [a + 2.1, .84]])) }, hold: { R: HEFTR(1, v) }, front: vornArm }); k.sfx('paper', a + .1, .3);
  }, { weg: .8, cam: [960, 590, 1.17] });

  // ================= Abend im Bett =================
  Z(4, 'e6_zimmer_da_bett', k => { liegt(k, { arms: FAUST, zitter: .3, rot: .1 }); }, { mood: 'schleich', weg: [0, .8, 'lin'], cam: [[0, 960, 540, 1], [3.6, 905, 505, 1.07, 'lin']] });
  const versuch = (n, gf, g, rot, z, ton, cam) => Z(n > 1 ? [4, 'Schulhof', n] : [4, 'Schulhof'], 'e6_zimmer_da_bett', k => { k.oben = cam[1] - 540 / cam[2] + 14; blase(k, gf, g * (1 + .07 * Math.min(1, k.t)), z, n > 1 ? 1 : clamp(k.t / .25)); liegt(k, { arms: FAUST, zitter: z, rot, s: gf }); k.sfx(...ton); }, { weg: .5, cam });
  versuch(1, 1.04, .5, .35, .5, ['squeak', .05, .2], [880, 492, 1.1]);
  versuch(2, 1.12, .66, .7, 1.1, ['squeak', .05, .3], [840, 470, 1.15]);
  versuch(3, 1.13, .74, 1, 2, ['balloon', .05, .4], [900, 450, 1.2]);

  // ================= Matti in der Tuer =================
  const matti = (k, o = {}) => { k.prop('theorie_klinke', { welt: [.61, 1.56, .555], schatten: 0, unten: .4 }); return A(k, 'matti', [.06, 1.5], -138, { arms: { L: [.2, .92, 'relax'], R: [1, -.26, 'grip', 0, 'front', undefined, .1] }, look: [-.5, 0], ...o }); };
  Z([5, 'In'], 'e6_zimmer_da_tuer', k => { matti(k); k.sfx('creak', 0, .3); }, { weg: [0, .8, 'lin'] });
  // 12 Stiefel gross: Boden der Kulisse als weicher Hintergrund, Matti in voller Schaerfe davor gezeichnet
  Z([5, 'Gummistiefeln'], 'e6_zimmer_da_tuer', k => { k.schaerfe(.3, 1.5); k.screen((c, t) => { const g = 1 + .025 * t / k.d, a = T.Look.strich, x = 1010, y = 880; c.save(); c.translate(x, y); c.scale(g, g);
      c.save(); c.scale(1, .15); const v = c.createRadialGradient(30, 60, 90, 30, 60, 540); v.addColorStop(0, 'rgba(70,20,40,.6)'); v.addColorStop(1, 'rgba(70,20,40,0)'); c.fillStyle = v; c.beginPath(); c.arc(30, 60, 540, 0, 7); c.fill(); c.restore();
      T.Look.strich = .6; H.figur(c, 'matti', 0, 0, 2350, { dreh: -48, arms: { L: [.3, .8, 'relax'], R: [1, -.26, 'grip', 0, 'front', undefined, .1] }, legs: 'stand' }); T.Look.strich = a; c.restore(); }); }, { weg: .9, cam: [[0, 785, 950, 4], [1, 785, 950, 4.1]] });
  // 13 DU macht ein Auge auf
  Z(6, 'e6_zimmer_da_bett', k => { liegt(k, { arms: FAUST, emo: 'neutral', lider: 1, auge: clamp((k.t - .25) / .15), look: [.1, .9], mund: H.stimme(k, 'DU') }); }, { weg: .4, cam: [860, 500, 1.18] });
  Z(7, 'e6_zimmer_da_tuer', k => matti(k, { noblink: true }), { weg: .5, cam: [880, 600, 1.2] });
  Z(8, 'e6_zimmer_da_tuer', k => matti(k, {}), { weg: [.5, .9, 'lin'] });
  Z(9, 'e6_zimmer_da_bett', k => { liegt(k, { emo: 'neutral', lider: 1, arms: [[0, FAUST], [k.w('Da') - .15, { L: FAUST.L, R: [.7, .1 + Math.sin(k.t * 7) * .16, 'open', 0, 'front', undefined, .35] }], [k.w('selber') + .3, FAUST]], mund: H.stimme(k, 'DU') }); }, { weg: [.2, .7, 'lin'] });
  Z([9, 'Und'], 'e6_zimmer_da_bett', k => { const l = k.w('Ich') - .3; liegt(k, { emo: 'neutral', lider: 1, dreh: 24, arms: [[0, { L: [.2, .93, 'relax'], R: [-.3, .85, 'relax', 0, 'back', undefined, -.3] }], [l, 'theorie_schlaefen']], psst: 1 - clamp((k.t - l + .15) / .2), mund: H.stimme(k, 'DU') }); k.sfx('creak', .3, .3); }, { weg: .5, cam: [860, 540, 1.18] });
};
