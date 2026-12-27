// Kapitel 07 strand. Kulisse e11_strand t (Kabine bei 0,0; Meer liegt bei -y; Wasserlinie y -9). Z15 beim Zahnarzt.
// Klinke: steckt in der Kabinentuer (Ring ab dem Klack), bis DU sie in Z11 abzieht. Danach in DUs Hand, dann in der gruenen Tuer.
// Nils kommt nie vor: nur die Tuer, die ploetzlich im Meer steht, seine Hausschuhspuren und der Keil.
// Leben in jeder Einstellung: rollende Wellen und Auslauf (meer), Moewen, Wimpel, Boje, Sandflug. Wind weht immer nach Welt +x.
module.exports = (S, T) => {
  const H = require('./_h')(T), B = require('./_teil_b')(T, H), { A } = H, { P, shape, line, ell, poly, rr, smooth, rnd, clamp } = T, mix = H.mix, { createCanvas } = require('@napi-rs/canvas');
  const du = (k, w, o) => H.du(k, 7, w, o), M = 'e11_strand_t', F = n => ({ fahrt: 'e11_strand_t_' + n }), START = 324.74;
  // ---------- Orte (Kulisse ist noch Entwurf: nur hier aendern) ----------
  const KAB = [0, 0, .12], GRUEN = [1.2, -14, -.80], WZ = -.35;
  const AM_GRIFF = [.78, -.42, .12], LINKS = [-.13, -.44, .12], WART = [-2.3, -3.3], WART2 = [-2.45, -2.75], NEBEN = [-.75, -2.75], KEIL = [1.36, -7.86], HOCKE = [1.12, -7.62], KEILROT = 145, ABDRUCK = [.36, -4.75];
  const PFAD = [[0, -1.35], [.8, -9.0]], MASTEN = [[0, -.41, 3.36, 1], [-7.0, -3.4, 5.3, 1.5], [6.6, -1.6, 4.72, 1.4]], BOJEN = [[5.2, -17.5], [-3.6, -18.5]];
  // Zahnarzt: Kulisse e11_zahnarzt a, Orte aus sets/E11.md. Wanduhr ohne Zeiger, H.uhr deckt das Zifferblatt ab (16:00). Krebs sitzt auf dem Lampenruecken.
  const ZAHNARZT = { set: 'e11_zahnarzt_a', fahrt: 'e11_zahnarzt_a_b_nass', hinter: 'e11_zahnarzt_a_tot', sitz: [.3, 2.45, .20], blick: -110, arzt: [-.78, 2.55], lache: [.08, 1.95, .004], lampe: [.2, 2.14, 2.08], uhr: [-.2, 4.346, 2.14] };
  const CAST = require('../cast.js'), ARZT = 'st_zahnarzt'; CAST.st_zahnarzt = { ...CAST.ehemann, outfit: 'coat', top: '#f6f8f8', collar: '#ffffff', btn: '#8fb8c0', pants: '#8fc4bc', shoes: '#f4f4ee', hair: 'side', hairC: '#c9ccd0', stubble: 0 }; // derselbe Zahnarzt wie in 03_bad.js (Z5)
  // DUs Haare nass: derselbe Schopf, flach angeklatscht, Straehnen haengen tiefer
  const H2 = require('../../engine/rig2.js').H2, platt = L => L.map(([x, y]) => [x * (y < -70 ? .97 : 1), y < -70 ? -70 + (y + 70) * .72 : y]); if (!H2.st_nass) H2.st_nass = [H2.wirbel[0], { ...H2.wirbel[1], gl: undefined, F: platt(H2.wirbel[1].F), S: platt(H2.wirbel[1].S), B: platt(H2.wirbel[1].B), kante: H2.wirbel[1].kante.map(([a, y]) => [a, y > -80 ? y + 20 : y + 6]) }];
  const BAUMARKT = { fahrt: 'e11_baumarkt_a_b_seite', bei: .15 };

  // ---------- Boden wie in sets/e11_strand.py (ohne feines Rauschen) ----------
  const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, bucht = x => (.55 * Math.sin(x * .21 + .6) + .3 * Math.sin(x * .53 + 2)) * sm(3, 14, Math.abs(x - 1));
  const boden = (x, y) => { const q = y + bucht(x); return q > -9 ? -.35 * sm(-2.2, -11.4, q) / sm(-2.2, -11.4, -9) : -.35 + (q + 9) * .09; };
  const auf = (x, y) => [x, y, boden(x, y)];

  // ---------- Requisiten ----------
  P.reg('st_wimpel', (c, o, t) => { const ri = o.ri === undefined ? 1 : o.ri, L = 250, n = 14, a = [], b = []; line(c, [[0, 10], [0, -120]], 9, '#fff6e4'); for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(t * 7.5 - u * 7) * 26 * u + Math.sin(t * 2.1 - u * 2) * 16 * u, h = 34 * (1 - u) + 5; a.push([ri * L * u, -92 + w + 14 * u - h]); b.unshift([ri * L * u, -92 + w + 14 * u + h]); } shape(c, poly([...a, ...b]), o.farbe || '#ff6a3d', { lw: 6, shW: 8 }); shape(c, ell(0, -122, 9, 9), '#ffcf3a', { lw: 4, sh: false }); });
  P.reg('st_boje', (c, o, t) => { c.rotate(Math.sin(t * 1.5 + (o.seed || 0)) * .13); line(c, [[0, -60], [0, -330]], 10, '#fff6e4'); const n = 9, a = [], b = []; for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(t * 7 - u * 6) * 15 * u; a.push([(o.ri || 1) * 150 * u, -322 + w]); b.unshift([(o.ri || 1) * 150 * u, -232 - 26 * u + w]); } shape(c, poly([...a, ...b]), '#ffcf3a', { lw: 6, shW: 8 }); shape(c, ell(0, -34, 88, 66), '#ff6a2e', { lw: 9, shW: 22 }); shape(c, rr(-86, -46, 172, 24, 10), '#fffaf0', { lw: 5, sh: false }); });
  P.reg('st_moewe', (c, o, t) => { const n = Math.sin(t * 1.7) > .5 ? 7 : 0, f = o.auf || 0; for (const d of [-9, 9]) line(c, [[d, 0], [d, -26]], 5, '#f0a030'); shape(c, smooth([[-66, -34], [-20, -66], [34, -62], [44, -36], [8, -20], [-30, -22]]), '#fdfdfa', { lw: 6, shW: 12 }); shape(c, smooth([[-78, -38 - f * 60], [-26, -62 - f * 50], [18, -50], [-10, -34]]), '#9aa6b8', { lw: 5, sh: false }); shape(c, ell(42, -84 + n, 23, 21), '#fdfdfa', { lw: 6, shW: 6 }); shape(c, ell(49, -88 + n, 4, 5), '#2a1a50', { lw: 0, sh: false }); shape(c, poly([[62, -88 + n], [92, -78 + n], [62, -74 + n]]), '#f0a030', { lw: 4.5, sh: false }); });
  P.reg('st_karte', (c, o, t) => { const w = Math.sin(t * 9) * 7 + Math.sin(t * 5.3) * 5; shape(c, poly([[-66, -44], [66, -44 + w], [66, 44 + w], [-66, 44]]), '#fffdf4', { lw: 6, shW: 8 }); c.save(); c.transform(1, w / 132, 0, 1, 0, w / 2); c.fillStyle = '#58a9d6'; c.fillRect(-62, -40, 124, 25); B.text(c, 'ZAHNARZT', 0, -20, 22, '#ffffff'); B.text(c, 'Mi 16:00', 6, 18, 29, '#c0392b'); c.restore(); });
  P.reg('st_zettel', c => { shape(c, rr(-36, -36, 72, 72, 3), '#fffaf0', { lw: 5, shW: 6 }); B.text(c, '47', 0, 19, 54, '#33406e'); });
  P.reg('st_eis', (c, o) => { shape(c, rr(-5, -10, 10, 62, 5), '#e2b67a', { lw: 5, sh: false }); shape(c, k => { k.moveTo(-26, 0); k.lineTo(-26, -70); if (o.biss) { k.quadraticCurveTo(-24, -96, -8, -98); k.quadraticCurveTo(-8, -76, 8, -74); k.quadraticCurveTo(12, -60, 26, -60); } else { k.quadraticCurveTo(-24, -98, 0, -98); k.quadraticCurveTo(24, -98, 26, -70); } k.lineTo(26, 0); k.closePath(); }, '#ff7f6a', { lw: 7, shW: 10 }); line(c, [[-13, -56], [-13, -14]], 5, 'rgba(255,255,255,.65)'); });
  const KARTE = { p: 'st_karte', griff: 'pinz', bei: [13, 46], an: [-62, 34], lage: 'steht', s: 1.25 };
  P.reg('st_klinke', (c, o, t) => { const u = o.u || 0; c.transform(mix(1, .2, u), -.62 * u, -u * (o.raus === undefined ? 1 : o.raus), mix(1, .1, u), 0, 0); P.draw(c, 'tuerklinke', {}, t); }); // u = 1: Vierkant zeigt waagerecht ins Loch, der Griff ist verkuerzt; u = 0: wie sonst in der Hand
  const EIS = biss => ({ R: { p: 'st_eis', griff: 'kraft', bei: [0, 18], an: [0, 30], lage: 'steht', s: 1.3, biss } });
  P.reg('st_krebs', (c, o, t) => { const kl = Math.max(0, Math.sin(t * 3.1)) * 14; for (const d of [-1, 1]) { const q = d > 0 ? kl : 4; for (let i = 0; i < 3; i++) line(c, [[d * 30, -26], [d * (56 + i * 6), -40 + i * 9 + Math.sin(t * 6 + i + d) * 3], [d * (64 + i * 8), -2]], 7, '#c8402c'); line(c, [[d * 34, -38], [d * 62, -66 - q]], 11, '#c8402c'); shape(c, smooth([[d * 54, -70 - q], [d * 60, -100 - q], [d * 76, -86 - q], [d * 92, -98 - q], [d * 82, -64 - q]]), '#e8593c', { lw: 6, shW: 8 }); line(c, [[d * 12, -48], [d * 13, -66]], 5, '#c8402c'); shape(c, ell(d * 13, -70, 8, 9), '#ffffff', { lw: 4, sh: false }); shape(c, ell(d * 13 + 2, -69, 3.4, 4.4), '#1d1050', { lw: 0, sh: false }); } shape(c, ell(0, -32, 46, 27), '#e8593c', { lw: 8, shW: 16 }); line(c, [[-10, -26], [0, -22], [10, -26]], 4, '#7a1f18'); });

  // ---------- Meer: rollende Kaemme, Auslauf auf dem Sand, Glitzern. Liegt genau auf der Wasserflaeche und wird von der Kulisse verdeckt. VOR Tueren und Figuren aufrufen ----------
  let lage = null;
  const verdecken = (k, c, z0) => { if (!k.q3.tiefe) return; const K = k.q3.kam, z = k.q3.tiefe().z, im = c.getImageData(0, 0, 1920, 1080), d = im.data, f = 1 / K[12], gx = K[5] * f, gy = K[8] * f; for (let y = 0; y < 1080; y++) { const v = (y + .5 - 540) * gy + K[11]; for (let x = 0, i = y * 1920; x < 1920; x++, i++) { if (!d[i * 4 + 3]) continue; const tz = (z0 - K[2]) / ((x + .5 - 960) * gx + v); if (tz > 0 && z[i] < tz * .9 - .12) d[i * 4 + 3] = 0; } } c.putImageData(im, 0, 0); }; // was vor der waagerechten Ebene z0 steht, deckt ab
  const XS = []; for (let x = -26; x <= 28; x += Math.abs(x - .5) < 7 ? .08 : .35) XS.push(x);
  const meer = k => {
    if (k.ctx.canvas.width < 100) return; if (!lage) lage = createCanvas(1920, 1080); const c = lage.getContext('2d'), t = k.T - START + 40, N = 5, PER = 12; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, 1920, 1080);
    const pt = (x, y, z) => { const p = k.p3(x, y, z); return p.z > .35 ? p : null; }, band = (L, f, a) => { if (L.length < 2 || a <= 0) return; c.globalAlpha = a; c.fillStyle = f; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p[0].x, p[0].y) : c.moveTo(p[0].x, p[0].y)); for (let i = L.length - 1; i >= 0; i--) c.lineTo(L[i][1].x, L[i][1].y); c.closePath(); c.fill(); };
    for (let j = 0; j < N; j++) { // Auslauf mit Schaumkante
      const v = ((t / PER + j / N) % 1) * PER / 3.4; if (v > 1) continue; const lauf = .95 * Math.sin(Math.PI * Math.pow(v, .72)), n0 = Math.floor(t / PER + j / N) * 7 + j, a1 = .42 * (1 - v * .6), a2 = .9 * (1 - v * .7); let L = [], R = []; const raus = () => { band(L, '#c4f0f2', a1); band(R, '#ffffff', a2); L = []; R = []; };
      for (const x of XS) { const r = lauf * (.72 + .28 * Math.sin(x * 1.1 + n0) + .1 * Math.sin(x * 3.7 + n0 * 2) + .035 * Math.sin(x * 9.3 + n0) + .015 * Math.sin(x * 24 + n0 * 5)), y1 = -9.1 - bucht(x), y2 = y1 + Math.max(0, r), a = pt(x, y1, WZ + .01), b = pt(x, y2, boden(x, y2) + .012), q = pt(x, y2 - .05 - .03 * (1 + Math.sin(x * 9 + n0) * Math.sin(x * 23 + n0 * 2)), boden(x, y2) + .012); if (!a || !b || !q) { raus(); continue; } L.push([b, a]); R.push([b, q]); } raus(); }
    for (let j = 0; j < N; j++) { // Kaemme rollen auf den Strand zu, werden breiter und brechen
      const u = (t / PER + j / N) % 1, n0 = Math.floor(t / PER + j / N) * 11 + j, y0 = -20 + 11 * u, h = .03 + .06 * u, al = sm(0, .2, u) * (1 - sm(.96, 1, u)); let L = [], R = []; const raus = () => { band(R, '#2a86b4', .3 * al); band(L, '#ffffff', .88 * al); L = []; R = []; };
      for (const x of XS) { const y = y0 - bucht(x) * sm(.4, 1, u) + .28 * Math.sin(x * .45 + n0) + .1 * Math.sin(x * 1.7 + n0 * 3), dicht = .5 + .5 * Math.sin(x * .62 + n0 * 1.9) + .35 * Math.sin(x * 2.3 + n0), b = (.03 + .16 * u * u) * clamp(dicht * 1.4 + u - .35), p1 = pt(x, y + b, WZ + h), p2 = pt(x, y - b * (.7 + .25 * (1 + Math.sin(x * 7 + n0) * Math.sin(x * 19 + n0 * 3))), WZ + h), p3 = pt(x, y + b + .16 + .2 * u, WZ); if (!p1 || !p2 || !p3) { raus(); continue; } R.push([p3, p1]); if (b < .008) { band(L, '#ffffff', .88 * al); L = []; } else L.push([p1, p2]); } raus(); }
    c.fillStyle = '#ffffff'; for (let i = 0; i < 150; i++) { const g = Math.sin(t * (1.6 + 1.7 * rnd(i)) + i * 2.4), p = g > .55 && pt(-24 + 50 * rnd(i + 3) + Math.sin(t * .4 + i) * .2, -10.4 - 40 * Math.pow(rnd(i + 90), 1.6), WZ + .02); if (!p) continue; const r = clamp(p.ppm * .035, 1.2, 9); c.globalAlpha = (g - .55) * 1.9; c.beginPath(); c.ellipse(p.x, p.y, r * 1.8, r * .45, 0, 0, 7); c.fill(); }
    verdecken(k, c, WZ + .06);
    k.draw(x => x.drawImage(lage, 0, 0)); };
  // Figur im Wasser. mal(extra) zeichnet sie; unter Wasser schimmert sie durch, an der Wasserlinie liegt dauernd ein gewellter Schaumkragen mit Ringen. w = welt der Figur, b = halbe Breite in m
  const FR = require('../../engine/fahrt.js');
  const imWasser = (k, w, b, mal, an = 1) => { if (!an || k.ctx.canvas.width < 100) return mal({}); const P = FR.ortWelt(k, w, k.wt), m = k.p3(P[0], P[1], WZ), pm = m.ppm, t = k.T, c0 = k.ctx, rx = b * pm, ry = rx * .28;
    const kante = x => m.y - .01 * pm + ry * .5 * Math.sqrt(Math.max(0, 1 - Math.pow((x - m.x) / (rx * 1.5), 2))) + (Math.sin((x - m.x) / pm * 21 + t * 3.1) * .011 + Math.sin((x - m.x) / pm * 37 - t * 2.4) * .006) * pm;
    const halb = (oben, f) => { c0.save(); c0.beginPath(); c0.moveTo(m.x - 3 * pm, oben ? -900 : 2000); for (let i = -60; i <= 60; i++) c0.lineTo(m.x + i / 20 * pm, kante(m.x + i / 20 * pm)); c0.lineTo(m.x + 3 * pm, oben ? -900 : 2000); c0.closePath(); c0.clip(); const r = f(); c0.restore(); return r; };
    const f = halb(1, () => mal({})), zb = k.zb && k.zb.slice(); halb(0, () => mal({ tiefe: -4, alpha: .36, ton: '#6fc9d2', schatten: 0 })); if (zb) k.zb.set(zb);
    k.draw(c => { for (let j = 0; j < 3; j++) { const u = ((t * .55 + j / 3) % 1), q = 1.25 + u * 1.4; c.globalAlpha = .55 * (1 - u) * Math.min(1, u * 6); c.beginPath(); c.ellipse(m.x, m.y + ry * .3, rx * q, ry * q, 0, 0, 7); c.lineWidth = Math.max(1.5, .012 * pm * (1 - u * .6)); c.strokeStyle = '#ffffff'; c.stroke(); }
      const o = [], u = []; for (let i = -30; i <= 30; i++) { const x = m.x + i / 30 * rx * 1.22, y = kante(x), d = Math.sqrt(1 - Math.pow(i / 30.5, 2)); o.push([x, y - (.012 + .007 * Math.sin(i * .55 + t * 3.3)) * pm * d]); u.unshift([x, y + (.017 + .009 * Math.sin(i * .8 - t * 2.6) + .005 * Math.sin(i * .37 + t * 1.7)) * pm * d]); } c.globalAlpha = .95; c.beginPath(); [...o, ...u].forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); c.globalAlpha = .55; c.strokeStyle = '#5fb4cf'; c.lineWidth = Math.max(1, .006 * pm); c.stroke(); }); return f; };
  const richtung = (k, w) => { const a = k.p3(...w), b = k.p3(w[0] + .4, w[1], w[2]); return clamp((b.x - a.x) / (.4 * a.ppm), -1, 1); };
  // Alles Lebendige einer Einstellung. moewen: [[von, nach, Start, Dauer], ...]
  const leben = (k, o = {}) => { meer(k); for (const w of BOJEN) { const p = [w[0], w[1], WZ - .03 + .06 * Math.sin(k.T * 1.1 + w[0])]; if (k.p3(...p).z > .8) k.prop('st_boje', { welt: p, ri: richtung(k, p), seed: w[0], schatten: 0 }); } for (const [x, y, z, s] of MASTEN) { const p = [x, y, z]; if (k.p3(...p).z > .8) k.prop('st_wimpel', { welt: p, ri: richtung(k, p), s, schatten: 0, farbe: x ? undefined : '#ffcf3a' }); }
    H.wehen(k, [-8, 9], [-8, -1.4], (x, y) => boden(x, y) + .02, o.sand === undefined ? 26 : o.sand, { farbe: '#fff0cc', tempo: 1.9, hoch: .5 });
    (o.moewen || [[[-9, 6, 5], [12, -4, 4.4], -1, 7], [[13, -22, 3.6], [-9, -19, 4.6], -2, 8]]).forEach((m, i) => H.moewe(k, i + 1, ...m)); };

  // ---------- Hausschuhspuren mit Karomuster ----------
  const sohle = [[-.045, -.13], [-.052, -.06], [-.038, .0], [-.05, .07], [-.043, .13], [-.012, .158], [.026, .15], [.05, .11], [.05, .05], [.034, -.01], [.04, -.07], [.034, -.13], [0, -.15]];
  const abdruck = (k, x, y, w, seite) => { const C = Math.cos(w), Z = Math.sin(w), z = boden(x, y) + .006, q = (u, v, h = 0) => k.p3(x + C * v + Z * u * seite, y + Z * v - C * u * seite, z + h), m = q(0, 0); if (m.z < .5 || m.ppm < 26) return; k.draw(c => { const zug = (L, h) => { c.beginPath(); L.forEach(([u, v], i) => { const p = q(u, v, h); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }); c.closePath(); };
    zug(sohle.map(([u, v]) => [u * 1.2 + .004, v * 1.1 + .006]), .004); c.fillStyle = 'rgba(255,240,205,.55)'; c.fill(); zug(sohle, 0); c.fillStyle = 'rgba(158,112,66,.62)'; c.fill();
    if (m.ppm > 130) { c.save(); zug(sohle, 0); c.clip(); const strich = (u0, v0, u1, v1, f, b) => { const a = q(u0, v0), e = q(u1, v1); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(e.x, e.y); c.strokeStyle = f; c.lineWidth = m.ppm * b; c.stroke(); }; for (let i = -9; i <= 9; i++) for (const s of [-1, 1]) { const a = i * .028 - .2 * s, b = i * .028 + .2 * s; strich(a, -.2, b, .2, 'rgba(112,72,42,.6)', .0055); strich(a + .006, -.2, b + .006, .2, 'rgba(255,236,196,.5)', .003); } c.restore(); zug(sohle, 0); c.strokeStyle = 'rgba(96,58,38,.75)'; c.lineWidth = Math.max(1.5, m.ppm * .006); c.stroke(); } }); };
  const PW = Math.atan2(PFAD[1][1] - PFAD[0][1], PFAD[1][0] - PFAD[0][0]);
  const spuren = k => { const [a, b] = PFAD, L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -Math.sin(PW), ny = Math.cos(PW); for (const [weg, ri] of [[-.2, 1], [.24, -1]]) for (let s = .1, i = 0; s < L; s += .56, i++) { const d = ri > 0 ? s : L - s - .2, q = i % 2 ? .1 : -.1; abdruck(k, a[0] + (b[0] - a[0]) * d / L + nx * (weg + q), a[1] + (b[1] - a[1]) * d / L + ny * (weg + q), PW + (ri > 0 ? 0 : Math.PI) + (rnd(i + 5) - .5) * .16, (i % 2 ? 1 : -1) * ri); } };
  // DUs eigene Schuhspuren hinter sich: von a nach b, bis zum Bruchteil u
  const eigene = (k, a, b, u) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.atan2(b[1] - a[1], b[0] - a[0]); k.draw(c => { for (let s = 0, i = 0; s < L * u - .2; s += .42, i++) { const q = i % 2 ? .08 : -.08, x = a[0] + (b[0] - a[0]) * s / L - Math.sin(w) * q, y = a[1] + (b[1] - a[1]) * s / L + Math.cos(w) * q, p = k.p3(x, y, boden(x, y) + .005), e = k.p3(x + Math.cos(w) * .12, y + Math.sin(w) * .12, boden(x, y) + .005); if (p.z < .5) continue; c.beginPath(); c.ellipse(p.x, p.y, Math.max(2, Math.hypot(e.x - p.x, e.y - p.y)), Math.max(1.2, p.ppm * .02), Math.atan2(e.y - p.y, e.x - p.x), 0, 7); c.fillStyle = 'rgba(146,102,62,.55)'; c.fill(); } }); };

  // ---------- Tueren ----------
  const kabine = (k, { ring = 1, ...o } = {}) => k.tuer({ welt: KAB, blick: -90, freistehend: false, farbe: 'kabine', anschlag: 'links', klinke: 1, ...(ring === 'lauf' ? {} : { ring }), ...o }); // ring: 'lauf' = kommt aus T.verbrauchen
  const zettelAn = (k, t, u = 1) => { if (u <= 0 || k.ctx.canvas.width < 100) return; k.draw(c => { const E = [[.33, 1.42], [.53, 1.42], [.53, 1.21], [.33, 1.21]].map(([a, z]) => { const p = k.p3(...t.blatt(a, z, .03)); return [p.x, p.y, p.ppm]; }), s = E[0][2] / 400; if ((E[1][0] - E[0][0]) * (E[3][1] - E[0][1]) - (E[1][1] - E[0][1]) * (E[3][0] - E[0][0]) <= 0) return; c.beginPath(); E.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = '#fffaf0'; c.fill(); c.strokeStyle = '#2a1468'; c.lineWidth = Math.max(1.6, 5 * s); c.lineJoin = 'round'; c.stroke(); if (E[0][2] < 60) return; const d = (i, j) => (E[i][j] - E[0][j]) / 84; c.transform(d(1, 0), d(1, 1), d(3, 0), d(3, 1), E[0][0], E[0][1]); B.text(c, '47', 42, 64, 62, '#33406e'); c.fillStyle = 'rgba(120,190,230,.75)'; for (const [x, y] of [[8, 2], [76, 2], [8, 82], [76, 82]]) c.fillRect(x - 12, y - 7, 24, 14); }); };
  const gruen = (k, o = {}) => { const { zettel = 0, ...r } = o, t = k.tuer({ welt: GRUEN, blick: 90, wasser: .45, farbe: 'gruen', nass: 1, anschlag: 'links', oeffnet: 'innen', ...r }); zettelAn(k, t, zettel); return t; };
  // nach dem Waten: dunkler, nasser Hosensaum und ein paar Tropfen
  const nasserSaum = (k, f) => { if (!f || k.ctx.canvas.width < 100) return f; const s = f.s; k.draw(c => { const x = f.hip[0], y = f.hip[1] + 92 * s; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(x + (-36 + 9 * i) * s, y - (16 + 7 * Math.sin(i * 1.7)) * s); c.lineTo(x + 74 * s, y + 11 * s); c.lineTo(x - 39 * s, y + 13 * s); c.closePath(); c.fillStyle = 'rgba(18,20,52,.4)'; c.fill(); }); for (const [d, t0, takt] of [[-1, .1, 1.1], [1, .6, 1.3], [-.4, .9, 1.2]]) k.fx('tropfen', { x: f.hip[0] + (17 + d * 42) * s, y: f.hip[1] + 106 * s, ppm: f.ppm, t0, n: 3, takt, hoch: Math.max(.1, (f.y - f.hip[1] - 106 * s) / f.ppm), r: .013 }); return f; };
  const waerter = (k, w, o) => A(k, 'bademeister', w, o), T1 = '#fff6e6', T15 = '#ffecce', T2 = '#ffe8c8'; // Licht wird waermer: 15:30, dann der Weg am Strand, dann 15:50

  // 1  Flug vom Meer herein auf die einzige Kabine · Koerper: noch keiner, erst am Ende geht hinten die Tuer auf und DU steht darin · Neu nach 2 s: die Tuer · Meer, Moewen, Tuer · Wellen, Wimpel, Moewen
  S(1, M, F('flug'), k => {
    k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, .9, { was: 'r_meer' }); k.sfx('welle', .5, .5, { dist: 6 }); k.mood('m_ukulele'); k.hand(3, .9);
    const a = k.w('Meer') - .5; k.weg([.42, 1, 'aus']); leben(k, { moewen: [[[9, -20, 4.2], [-6, -9, 3.2], -.4, 4.5], [[-8, -14, 3.4], [6, -6, 4.2], .4, 5]] });
    const t = kabine(k, { ring: 0, lauf: T.oeffnen(a, .8, { bis: .82, klinke: false }), hinter: BAUMARKT }); t.figur('du', { welt: [[a, .05, .9, .12], [a + 1, .05, .12, .12]], blick: -88, ruhig: true, sp: { aermel: 1 }, legs: [[0, 'walk'], [a + 1, 'stand']], arms: 'walk', emo: 'smile' }); t.davor();
  });
  // 2  Koerper: DU in der offenen Tuer, ein Schritt auf die Schwelle · Haende: rechte haelt die Terminkarte, der Wind zerrt daran · Blick: Karte, dann Meer · Gesicht: pflichtbewusst, dann strahlend · Papier flattert
  S([1, 'Um'], M, F('b_schwelle'), k => {
    const z = k.w('Zahnarzt') + .15; k.weg([0, .3, 'lin']); k.schaerfe(3.2, 4); k.hand(4, 1.1); leben(k); const t = kabine(k, { ring: 0, auf: .82, hinter: BAUMARKT });
    t.figur('du', { welt: [[0, .08, -.3, .12], [.5, .12, -.52, .12]], blick: -76, ruhig: true, sp: { aermel: 1 }, legs: [[0, 'walk'], [.5, 'stand']], arms: { L: [-.12, .36, 'pinz', 0, 'front'], R: [.24, .95, 'relax'] }, hold: { L: KARTE }, emo: [[0, 'neutral'], [z, 'happy']], look: [[0, -.4, .7], [z, -.4, .7], [z + .25, .1, -.1]], pitch: [[0, .4], [z, .4], [z + .35, -.05]] }); t.davor(); k.sfx('papier', .15, .5); k.sfx('papier', .85, .35);
  });
  // 3  Koerper: DU laeuft vom Podest in den Sand, bleibt stehen, Arme gehen weit auf · Gesicht: tief einatmen, Freude · Neu: Kamera zieht zurueck, ringsum nichts als Strand · Holzschritte, dann Sand
  S(2, M, F('ankunft'), k => {
    const e = k.w('einzigen'), g = k.w('ganzen'); k.weg([[0, 0, 'lin'], [k.d, .92, 'io']]); k.hand(4, 1); leben(k); const t = kabine(k, { ring: 0, auf: [[0, .82], [2, .74]], hinter: BAUMARKT });
    t.figur('du', { welt: [[0, .12, -.52, .12], [.3, .1, -.82, .12, 'lin'], [.75, .0, -1.35, 0, 'lin'], [1.3, -.35, -2.4, boden(-.35, -2.4), 'lin']], blick: [[0, -76], [.6, -70], [1.4, -62]], ruhig: true, sp: { aermel: 1 }, legs: [[0, 'walk'], [1.3, 'stand']], arms: [[0, { L: [-.12, .36, 'pinz', 0, 'front'], R: [.24, .95, 'relax'] }], [.06, { L: [.02, .8, 'fist', 0, 'front'], R: [.24, .95, 'relax'] }], [.6, 'walk'], [e - .1, { L: [.92, -.32, 'open'], R: [.92, -.32, 'open'] }]], hold: [[0, { L: KARTE }], [.36, null]], emo: [[0, 'happy'], [e, 'joy']], pitch: [[e, 0], [e + .5, -.4]], kopf: [[g, 0], [g + .6, 25], [g + 1.4, -20]] }); t.davor();
    k.sfx('schritte_holz', .1, .6); k.sfx('schritte_holz', .45, .5); k.sfx('schritte_sand', .85, .6); k.sfx('schritte_sand', 1.2, .5); k.sfx('atem', e, .5);
  });
  // 4  Koerper: DU vorn, Arme noch oben, Augen zu, atmet tief ein; hinten faellt die Tuer zu, klack, der schwarze Ring brennt sich um die Klinke · Haende: bleiben oben, werden schlaff · Augen gehen nach hinten, der Kopf nicht · danach Stille mit Wellen
  S([2, 'und'], M, F('b_klack'), k => {
    const a = k.w('klack'), f = .75; k.weg([0, 1, 'lin']); k.hand(3, 1); k.shake(a, .2, 6); k.sfx('atem', .1, .7); leben(k);
    kabine(k, { ring: 'lauf', lauf: T.folge(T.zufallen(a - f, f, { von: .74 }), T.verbrauchen(a + .12)), hinter: BAUMARKT });
    du(k, auf(-.35, -2.4), { blick: -58, arms: [[0, { L: [.92, -.32, 'open'], R: [.92, -.32, 'open'] }], [a + .75, { L: [.86, -.12, 'relax'], R: [.86, -.12, 'relax'] }]], emo: [[0, 'calm'], [.95, 'smile'], [a + .05, 'surprised'], [a + .5, 'awkward']], crouch: [[0, .08], [.8, 0]], look: [[0, 0, -.2], [a + .2, 0, -.2], [a + .4, -1, .1]], pitch: [[0, -.1], [.8, -.45], [a + .1, 0]], kopf: [[a + .6, 0], [a + 1.1, -14]] });
  });
  // 5  Leitbild Ruetteln: DU neben der Klinke, Blick links, rechts, dann ruetteln, Schultern rucken mit · Hand: rechte am Griff · Gesicht: verdutzt, dann entschlossen · Neu nach 2 s: die Klinke dreht durch · Metall
  S(3, M, F('ruettel'), k => {
    const r = k.w('rüttelst') - .05; k.weg([0, .75, 'lin']); k.hand(4, 1.1); leben(k); const t = kabine(k, { lauf: T.folge(T.leerdrehen(r - .75, .6, 1), T.ruetteln(r, .95)) });
    t.figur('du', { welt: [[0, -1.35, -.8, .1], [.12, -1.1, -.76, .12, 'lin'], [.95, ...AM_GRIFF, 'lin']], blick: [[0, 10], [.75, 10], [1.15, 158]], ruhig: true, sp: { aermel: 1 }, legs: [[0, 'walk'], [1.0, 'stand']], arms: [[0, 'walk'], [1.0, 'down']], kopf: [[0, 0], [.4, -60], [.8, -20], [1.2, 30], [1.6, 0]], greif: { hand: 'L', an: [[r - 1.2, 0], [r - .85, 1]] }, emo: [[0, 'worried'], [r - .8, 'confused'], [r - .1, 'determined']], pitch: .25, lean: [[r - .1, 0], [r + .15, 5]] }); k.sfx('klinke_leerdreh', r - .75, .7); k.sfx('schritte_holz', .4, .5); k.sfx('schritte_holz', .75, .45);
  });
  // 6  Halb vier, waermeres Licht: DU ruettelt noch immer im selben Takt, haengt schon halb an der Klinke · dahinter steht der Bademeister mit Eis · Gesicht: Anstrengung, dann nur noch Pflicht
  S(4, M, { ...F('b_seit'), tint: T1 }, k => {
    k.weg([0, 1, 'lin']); k.hand(4, 1.1); leben(k); waerter(k, auf(...WART), { zu: [.5, -.4], arms: { L: [.24, .95, 'relax'], R: [.12, .46, 'kraft', 0, 'front'] }, hold: EIS(), emo: 'deadpan', talk: false });
    const t = kabine(k, { lauf: T.ruetteln(.1, k.d - .1) });
    t.figur('du', { welt: [-.1, -.46, .12], blick: 6, ruhig: true, sp: { aermel: 1 }, greif: { hand: 'R', an: 1, weg: false }, emo: [[0, 'strain'], [1.2, 'deadpan']], pitch: .15, lean: [[0, -4], [.9, -8], [1.6, -5]], crouch: .1 });
  });
  // 7  Ueber die Schulter des Bademeisters: er isst Eis am Stiel, der Kopf neigt sich · hinten ruettelt DU klein · Neu: er beisst ab, danach fehlt die Ecke
  S([4, 'und'], M, { ...F('b_schulter'), tint: T1 }, k => {
    const b = k.w('Weile') - .1, hin = { L: [.24, .95, 'relax'], R: [-.15, .4, 'kraft', 0, 'front'] }; k.weg([0, 1, 'lin']); k.hand(3, 1); leben(k); const t = kabine(k, { lauf: T.ruetteln(0, k.d) });
    t.figur('du', { welt: LINKS, blick: -4, ruhig: true, sp: { aermel: 1 }, greif: { L: { welt: [.33, -.1, 1.05], k: 1 }, R: { welt: [.33, -.1, 1.02], k: 1 } }, emo: 'strain', lean: [[0, -17], [1.2, -22], [2.2, -18]] });
    waerter(k, auf(...WART), { blick: 58, weich: 2, arms: [[0, hin], [b - .3, { ...hin, R: [-.42, -.22, 'kraft', 0, 'front'] }], [b + .7, hin]], hold: EIS(k.t > b + .2), kopf: [[0, 18], [b, 26]], tilt: [[0, 0], [.7, 7]], emo: 'deadpan', talk: false }); k.sfx('zaehne', b + .1, .35);
  });
  // 8  Bademeister nah, Meer dahinter: sagt es trocken, das Eis zeigt die Richtung · Hand: Eis vor, zurueck · Augen halb zu
  S(5, M, { ...F('b_waerter'), tint: T1, lead: .2 }, k => {
    const d = k.w('Drücken'), z = k.w('nicht'), h = [-.02, .74, 'fist', 0, 'mid', 1]; k.weg([0, .8, 'sanft']); k.schaerfe(3.6, 5); k.hand(3, 1); leben(k);
    waerter(k, auf(...WART), { blick: 52, kopf: -4, arms: [[0, { L: h, R: [.1, .48, 'kraft', 0, 'front'] }], [d - .05, { L: h, R: [.42, .3, 'kraft', 0, 'front'] }], [z + .1, { L: h, R: [.1, .5, 'kraft', 0, 'front'] }]], hold: EIS(1), emo: 'deadpan', pitch: .12, tilt: [[z, 0], [z + .4, 5]] });
  });
  // 9  DU haelt mitten im Ruetteln inne, sieht langsam ueber die Schulter, laesst los, stapft aus dem Bild · Hand loest sich vom Griff · Gesicht: sehr beherrscht
  S([5, 'ziehen'], M, { ...F('b_seit'), tint: T1, off: .62 }, k => {
    const g = k.w('läufst') + .1; k.weg([.6, 1, 'lin']); k.hand(4, 1.1); leben(k); waerter(k, auf(...WART), { zu: [.5, -.4], arms: { L: [.24, .95, 'relax'], R: [.12, .46, 'kraft', 0, 'front'] }, hold: EIS(1), emo: 'deadpan', talk: false }); const t = kabine(k);
    t.figur('du', { welt: [[0, -.1, -.46, .12], [g, -.1, -.46, .12], [g + .55, .1, -1.2, .1, 'an'], [k.d + .1, .2, -2.5, -.03, 'lin']], blick: [[g - .1, 6], [g + .4, -82]], kopf: [[0, 0], [.35, -52], [g, -52], [g + .4, 0]], ruhig: true, sp: { aermel: 1 }, legs: [[0, 'stand'], [g, 'walk']], greif: { hand: 'R', weg: false, an: [[g - .3, 1], [g, 0]] }, arms: [[0, 'down'], [g, 'walk']], emo: [[0, 'deadpan'], [g + .2, 'determined']] }); B.schritte(k, 'schritte_sand', g + .2, k.d, .4, .5);
  });
  // 10  Totale vom Wasser: DU stapft winzig den ganzen Strand entlang, eigene Spuren hinter sich · Bademeister dreht nur den Kopf mit · Wimpel, Moewen · schnelle Schritte im Sand
  S([6, 'ganzen'], M, { ...F('tot'), tint: T15 }, k => {
    const a = [6.0, -7.3], b = [2.3, -7.6]; k.weg([0, .7, 'lin']); k.hand(3, 1); leben(k); kabine(k); eigene(k, a, b, k.t / k.d); waerter(k, auf(-3.0, -3.2), { blick: -90, kopf: [[0, 40], [k.d, -20]], arms: 'behind', emo: 'deadpan', talk: false });
    du(k, [[0, ...auf(...a), 'lin'], [k.d, ...auf(...b), 'lin']], { blick: Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3, legs: 'run', arms: 'run', emo: 'determined' }); B.schritte(k, 'schritte_sand', .1, k.d, .27, .4, { dist: 7 });
  });
  // 11  Leeres Meer, genau der Ausschnitt, in dem gleich die Tuer steht · DU am Wasser, sieht hinaus, dreht sich um, zeigt die leeren Haende
  S([6, 'Keine'], M, { ...F('b_meer'), tint: T15 }, k => {
    k.weg([0, .3, 'lin']); k.hand(3, 1); leben(k, { sand: 14 }); du(k, auf(-.55, -7.2), { blick: [[0, -100], [.1, -100], [.65, -285]], arms: [[0, 'down'], [.4, 'shrug']], emo: 'confused' });
  });
  // 12  Zehn vor vier: DU kommt zur Kabine zurueck, Haende auf die Knie, keucht; hebt den Kopf, die Augen werden gross (Blick an der Kamera vorbei aufs Meer) · Musik aus
  S([6, 'Um'], M, { ...F('b_klack'), tint: T2 }, k => {
    const z = k.d - .5; k.mood('keine'); k.weg([.75, .3, 'lin']); k.hand(4, 1.2); leben(k); spuren(k); kabine(k);
    du(k, [[0, ...auf(.95, -2.95)], [.55, ...auf(-.25, -2.45), 'lin']], { blick: [[0, 150], [.45, 150], [.9, -70]], legs: [[0, 'walk'], [.55, 'stand']], arms: [[0, 'walk'], [.75, 'stuetzen']], lean: [[.6, 0], [.95, 20], [z - .1, 20], [z + .25, 2]], crouch: [[.6, 0], [.95, .25], [z, .25], [z + .25, 0]], emo: [[0, 'strain'], [z, 'shocked']], pitch: [[.6, 0], [.9, .4], [z - .05, .4], [z + .2, 0]] }); k.sfx('atem', .7, .8); B.schritte(k, 'schritte_sand', .05, .6, .3, .5);
  });
  // 13  Derselbe Ausschnitt wie 11: Jetzt steht die gruene Tuer im Meer · DU von hinten links, Arme haengen · Spuren fuehren zum Wasser und zurueck, niemand sagt es · nur Wellen, eine schlaegt an die Tuer
  S([6, 'und'], M, { ...F('b_meer'), tint: T2 }, k => {
    const s = k.w('steht'); k.weg([.1, .5, 'sanft']); k.cam([[0, 960, 540, 1.05], [k.d, 930, 520, 1.16]]); k.hand(2.5, .9); leben(k, { sand: 14, moewen: [[[6, -20, 2.6], [-4, -18, 3.6], .2, 5]] }); spuren(k); gruen(k);
    du(k, [[0, ...auf(-.85, -5.0)], [s + .2, ...auf(-.85, -5.0)], [s + .9, ...auf(-.8, -5.55)]], { blick: -88, legs: [[0, 'stand'], [s + .2, 'walk'], [s + .9, 'stand']], arms: 'down', emo: 'shocked', kopf: [[s, 0], [s + .5, -10]], tilt: [[s + .9, 0], [s + 1.4, -7]] }); k.sfx('welle', s, .7, { dist: 5 });
  });
  // 14  Flach ueber das Wasser an die Tuer: Wellen schlagen bis zu den „Knien“, Gischt, das Holz tropft · Neu bei „wenn“: eine Moewe landet auf dem Rahmen
  S(7, M, { ...F('gruen'), tint: T2 }, k => {
    const m = k.w('wenn') - .2; k.weg([0, 1, 'lin']); k.hand(4, .9); leben(k, { moewen: [] }); gruen(k); const ri = richtung(k, [1, -14, 0]);
    for (const [x, t0, s] of [[.7, .5, .3], [1.7, 1.5, .36], [1.0, 2.7, .28], [.6, 3.7, .33]]) { k.fx('gischt', { welt: [x, -13.8, WZ], t0, s, breit: .5, wind: 1.1 * ri, n: 34 }); k.sfx('welle', t0, .35); }
    const O = [1.3, -14, WZ + 1.64]; if (k.t < m) H.moewe(k, 3, [O[0] + 33, O[1] - 42, O[2] + 9], [O[0], O[1], O[2] + .22], m - 3.4, 3.4); else k.prop('st_moewe', { welt: O, flip: ri < 0, s: .95, auf: clamp(1 - (k.t - m) / .35), schatten: 0, tiefe: -.1 });
    for (const [x, t0] of [[.86, .3], [1.5, .9]]) k.fx('tropfen', { welt: [x, -13.93, WZ + 1.5], t0, hoch: 1.5, n: 5, takt: 1.3 }); k.sfx('tropfen', 1.1, .3);
  });
  // 15  DU neben dem Bademeister, zeigt schraeg nach vorn aufs Meer hinaus, Blick kurz mit, dann zurueck zu ihm · Gesicht: sehr vorsichtig · er sieht auf den Block
  S(8, M, { ...F('b_kreis'), tint: T2 }, k => {
    k.weg([0, 1, 'lin']); k.hand(4, 1.1); leben(k); spuren(k); kabine(k);
    waerter(k, auf(...WART2), { zu: NEBEN, arms: { L: [-.02, .74, 'fist', 0, 'mid', 1], R: [-.05, .5, 'platte', 0, 'front'] }, hold: { R: { p: 'zettelblock', innen: true, s: 1.5, nummer: 44 } }, emo: 'deadpan', pitch: .35, talk: false });
    du(k, auf(...NEBEN), { blick: [[0, -112], [.55, -112], [1.0, -165]], kopf: [[0, 0], [.55, 0], [.95, -15]], arms: { L: [.24, .95, 'relax'], R: [.3, .35, 'point', 0, 'front'] }, greif: { R: { welt: [-.36, -3.2, .5], k: [[0, .6], [.3, 1]] } }, emo: 'worried', pitch: -.2 });
  });
  // 16  Bademeister nah: „Nein.“ Pause. Sieht nicht einmal hin, blaettert im Nummernblock 45, 46, 47 · Haende: linke haelt den Block, rechte blaettert oben um, reisst 47 ab, darunter 48 · dann sieht er auf · Papier
  S(9, M, { ...F('b_waerter'), tint: T2 }, k => {
    const v = k.w('verboten'), Q = [1.05, 1.5, 1.95], R0 = 2.2, nr = 44 + Q.filter(q => k.t >= q).length + (k.t >= R0 ? 1 : 0), hub = Math.max(0, ...Q.map(q => 1 - Math.abs(k.t - q) / .2)), ab = H.gl((k.t - R0) / .35); k.weg([.1, 1, 'lin']); k.schaerfe(3.6, 5); k.hand(3, 1); leben(k);
    waerter(k, auf(...WART), { blick: 48, arms: { L: [-.42 + .92 * ab, .5 - .12 * hub - .12 * Math.sin(Math.PI * ab) - .1 * ab, 'pinz', 0, 'front'], R: [-.12, .68, 'platte', 0, 'front'] }, hold: { R: { p: 'zettelblock', innen: true, s: 1.5, nummer: nr }, ...(k.t >= R0 ? { L: { p: 'st_zettel', griff: 'pinz', bei: [13, 46], an: [30, 30], lage: 'steht', s: 1.5 } } : {}) }, emo: 'deadpan', pitch: [[0, .1], [.7, .1], [1, .45], [R0 + .3, .4], [R0 + .6, .05]], look: [[.7, 0, 0], [.9, 0, .7], [R0 + .3, -.3, .6], [R0 + .55, 0, 0]] }); for (const q of Q) k.sfx('papier', q - .05, .5); k.sfx('papier', R0, 1);
  });
  // 17  Im Wasser an der Tuer: der Bademeister setzt Zettel 47 an, streicht ihn glatt, prueft mit schiefem Kopf, ob er gerade haengt · Hand: rechte drueckt an, streicht nach unten · Wasser um die Waden
  S(10, M, { ...F('b_tuer'), tint: T2 }, k => {
    const a = .35, s = a + .4, e = s + .5; k.weg([.55, .9, 'lin']); k.hand(3, 1); leben(k); const t = gruen(k, { zettel: k.t >= a ? 1 : 0 }), W = [1.83, -13.42], z = -.66, WE = [[0, W[0] + .14, W[1] + .3, z], [.36, ...W, z]], q = t.blatt(.43, 1.36 - .16 * k.wkf([[s - .25, 0], [s + .4, 1]]), .05), zi = k.p3(...q);
    k.fx('spritzwasser', { welt: [W[0] + .05, W[1], WZ], L: [.02, .3], ri: 0, s: .8 }); k.sfx('waten', 0, .7); k.sfx('waten', .3, .5);
    imWasser(k, WE, .22, x => waerter(k, WE, { ...x, blick: -132, legs: [[0, 'walk'], [.36, 'stand']], arms: { L: [-.05, .5, 'flach', 0, 'front'], R: [-.02, .74, 'fist', 0, 'mid', 1] }, greif: { L: { px: [zi.x, zi.y], k: [[0, .55], [a, 1], [e, 1], [e + .35, 0]] } }, hold: k.t < a ? { L: { p: 'st_zettel', griff: 'flach', bei: [6, 40], an: [0, 0], lage: 'steht', s: .82 } } : null, emo: [[0, 'deadpan'], [e + .3, 'proud']], pitch: .2, tilt: [[e, 0], [e + .35, 9]], lean: [[0, 5], [e, 5], [e + .3, -3]] })); k.sfx('papier', a, .7); k.sfx('stoff', s, .4);
  });
  // 18  DU zieht die Klinke aus der Kabinentuer (nur Ring und Loch bleiben), sieht dabei nach unten und stutzt: Spuren · Hand: rechte, Klinke zwischen den Fingern · Metall
  S(11, M, { ...F('ruettel'), tint: T2 }, k => {
    const z = .55; k.mood('m_ukulele'); k.weg([.3, 1, 'lin']); k.hand(4, 1.1); leben(k); spuren(k); const t = kabine(k, { klinke: k.t < z ? 1 : 0 });
    t.figur('du', { welt: [AM_GRIFF[0] + .06, AM_GRIFF[1] - .03, .12], blick: [[z + .4, 160], [1.3, 215]], ruhig: true, sp: { aermel: 1 }, greif: { L: { welt: [[0, .35, -.09, 1.04], [z, .35, -.09, 1.04], [z + .26, .33, -.36, 1.0, 'aus'], [z + .6, .4, -.7, .66]], k: [[0, 1], [z + .45, 1], [z + .8, 0]] } }, arms: { L: [-.1, .45, 'pinz', 0, 'front'], R: [.24, .95, 'relax'] }, hold: [[0, null], [z, { L: { p: 'st_klinke', griff: 'pinz', bei: [13, 46], an: [0, 0], lage: 'steht', s: 1.35, u: 1 - H.gl((k.t - z - .35) / .4), raus: mix(.12, 1, H.gl((k.t - z) / .24)) } }]], emo: [[0, 'determined'], [1.15, 'curious']], pitch: [[0, .2], [.95, .2], [1.25, .75]], look: [[.85, 0, 0], [1.05, -.5, 1]], lean: [[0, -3], [z, -3], [z + .15, 3], [z + .5, 0]] }); k.sfx('klinke_einstecken', z, .8);
  });
  // 19  Kamera faehrt der Spur nach: aus der Kabine, zum Wasser, wieder zurueck · beide Richtungen liegen nebeneinander · Sand weht darueber
  S([11, 'Sie'], M, { ...F('spuren'), tint: T2 }, k => {
    const w = k.w('Wasser') + .2, r = k.w('zurück'); k.weg([[0, .96], [w, .04, 'io'], [k.d, .55, 'io']]); k.hand(3, .9); leben(k, { sand: 40 }); spuren(k); kabine(k, { klinke: 0 }); k.sfx('schlurfen', k.w('aus'), .22, { dist: 4 }); k.sfx('schlurfen', r - .3, .22, { dist: 4 });
  });
  // 20  Ein Abdruck gross, schraeg von oben: Hausschuh, Karomuster · Sand weht darueber
  S([11, 'Es'], M, { ...F('b_abdruck'), tint: T2 }, k => { k.weg([0, 1, 'lin']); k.hand(3, .9); meer(k); abdruck(k, ABDRUCK[0] - .11, ABDRUCK[1] + .1, PW + .04, 1); abdruck(k, ABDRUCK[0] + .1, ABDRUCK[1] - .24, PW - .05, -1); abdruck(k, ABDRUCK[0] + .02, ABDRUCK[1] + .62, PW + .02, -1); H.wehen(k, [-.8, 1.6], [-5.4, -4.2], (x, y) => boden(x, y) + .01, 24, { farbe: '#fff0cc', tempo: 1.5, hoch: .3 }); k.sfx('sand_schuettet', .2, .2); });
  // 21  DU hockt zwischen dem Bademeister und der Spur: Finger auf einen Abdruck, Klinke in der rechten Hand, erst der Blick nach unten, dann hoch zu ihm · er steht mit nassem Hosensaum da, tropft noch
  S(12, M, { ...F('b_hock'), tint: T2 }, k => {
    k.weg([0, 1, 'lin']); k.hand(4, 1.1); leben(k); spuren(k); kabine(k, { klinke: 0 }); const D0 = [-.42, -3.92], W0 = [-1.75, -3.85];
    nasserSaum(k, waerter(k, auf(...W0), { zu: D0, arms: 'behind', emo: 'deadpan', pitch: .3, talk: false }));
    const z = k.p3(.02, -4.12, boden(.02, -4.12) + .16); du(k, auf(...D0), { blick: -72, legs: 'crouch', arms: { L: [-.1, .42, 'pinz', 0, 'front'], R: [.42, .7, 'point', 0, 'front'] }, greif: { R: { px: [z.x, z.y], k: 1 } }, hold: { L: 'klinke' }, kopf: [[0, 30], [.55, 30], [1.05, -52]], pitch: [[0, .6], [.55, .6], [1.05, -.35]], look: [[0, .5, .9], [.5, .5, .9], [.8, -.5, -.3]], emo: [[0, 'curious'], [1, 'confused']] });
  });
  // 22  Bademeister, voellig sicher: „Touristen.“ Lider halb zu, sieht aufs Meer hinaus · halten, nur der Wind
  S(13, M, { ...F('b_waerter'), tint: T2 }, k => {
    const w = k.w('Touristen'); k.weg([.4, 1, 'lin']); k.schaerfe(3.6, 5); k.hand(3, 1); leben(k); nasserSaum(k, waerter(k, auf(...WART), { blick: 48, kopf: [[w + .5, 0], [w + 1.0, -62]], arms: 'hips', emo: 'deadpan', pitch: [[0, .25], [w + .4, .1]], tilt: [[w, 0], [w + .3, 4]] }));
  });
  // 23  Der Keil ganz nah: Bleistiftdreieck auf der Schraege, der Auslauf leckt fast heran · hinten treten DUs Schuhe ins Bild und bleiben stehen · niemand sagt etwas dazu · Schritte im nassen Sand
  S(14, M, { ...F('b_keilnah'), tint: T2 }, k => {
    k.weg([0, 1, 'lin']); k.hand(3, .9); leben(k, { sand: 30 }); spuren(k); H.keil(k, [KEIL[0], KEIL[1], boden(...KEIL) + .006], KEILROT, { g: 1.5 });
    const steht = H.gl((k.t - .9) / .14), sohlen = f => { if (k.ctx.canvas.width < 100) return; const p = k.p3(...auf(...HOCKE)); k.draw(c => { c.globalAlpha = steht; for (const d of [-1, 1]) f(c, p.x + d * .137 * p.ppm, p.y, p.ppm); }); };
    sohlen((c, x, y, m) => { for (const [q, a] of [[1.25, .22], [1.08, .4], [.95, .5]]) { c.beginPath(); c.ellipse(x + .015 * m, y - .012 * m, .125 * m * q, .05 * m * q, 0, 0, 7); c.fillStyle = `rgba(74,42,34,${a})`; c.fill(); } });
    du(k, [[0, ...auf(.95, -6.6), 'lin'], [.75, HOCKE[0], HOCKE[1], boden(...HOCKE) - .012, 'lin']], { blick: -60, legs: [[0, 'walk'], [.75, 'stand']], arms: { L: [-.05, .5, 'pinz', 0, 'front'], R: [.24, .95, 'relax'] }, hold: { L: 'klinke' }, emo: 'curious', pitch: .5 }); sohlen((c, x, y, m) => { c.beginPath(); for (let i = 0; i <= 16; i++) c.lineTo(x + (i / 8 - 1) * .135 * m, y + (-.004 - .012 * Math.sin(Math.PI * i / 16) + .003 * Math.sin(i * 2.7 + x)) * m); for (let i = 16; i >= 0; i--) c.lineTo(x + (i / 8 - 1) * .137 * m, y + (.006 + .014 * Math.sin(Math.PI * i / 16)) * m); c.closePath(); c.fillStyle = '#b98f5e'; c.fill(); }); B.schritte(k, 'schritte_sand', .1, .8, .36, .5); k.sfx('welle', .5, .3);
  });
  // 23b  Koerper: DU hockt, hebt den Keil auf und steckt ihn weg, ohne das Zeichen anzusehen · Haende: linke nimmt ihn mit Daumen und Zeigefinger, rechte haelt die Klinke · Blick: schon wieder aufs Meer hinaus
  S([14, 'Holzkeil'], M, { ...F('b_keil'), tint: T2, off: .12 }, k => {
    const n = .34, O = [KEIL[0], KEIL[1], boden(...KEIL) + .006], KL = { L: 'klinke' }, RA = [.34, .26, 'pinz', 0, 'front'], LA = [-.05, .5, 'pinz', 0, 'front']; k.weg([0, .3, 'lin']); k.hand(3, 1); leben(k); spuren(k); kabine(k, { klinke: 0 }); if (k.t < n) H.keil(k, O, KEILROT, { g: 1.5 });
    const zi = k.p3(O[0], O[1], O[2] + .05); du(k, auf(...HOCKE), { blick: -52, legs: 'crouch', arms: [[0, { L: LA, R: RA }], [.6, { L: LA, R: [-.02, .62, 'fist', 0, 'front'] }]], greif: { R: { px: [zi.x, zi.y], k: [[0, .55], [n - .06, 1], [n + .05, 1], [n + .26, 0]] } }, hold: [[0, KL], [n, { ...KL, R: 'holzkeil' }], [.88, KL]], emo: [[0, 'curious'], [n + .25, 'neutral']], pitch: [[n, .48], [n + .4, 0]], look: [[n, .2, .8], [n + .25, .1, -.1]] }); k.sfx('holz', n, .4); k.sfx('stoff', .95, .5);
  });
  // 24  DU watet hinaus: Wasser bis ueber die Knie, jeder Schritt spritzt, Ringe bleiben zurueck · Haende: rechte haelt die Klinke hoch und steckt sie an
  S([14, 'nimmst'], M, { ...F('b_tuer'), tint: T2, off: .12 }, k => {
    const e = k.d - .22, y = v => mix(-12.35, -13.55, v), L = [.06, .4, .74]; k.weg([0, .55, 'lin']); k.hand(5, 1.2); leben(k); const t = gruen(k, { zettel: 1, klinke: k.t >= e ? 1 : 0 }), G = t.griff(k, 'loch'), WE = [[0, 1.5, y(0), boden(1.5, y(0)), 'lin'], [e - .25, 1.3, y(1), boden(1.3, y(1)), 'lin']];
    imWasser(k, WE, .2, x => du(k, WE, { ...x, blick: [[0, -92], [e - .4, -92], [e, -112]], legs: [[0, 'walk'], [e - .25, 'stand']], arms: { L: [.45, .2, 'pinz', 0, 'front'], R: [.6, .35, 'open'] }, greif: { L: { px: [G.x, G.y], k: [[e - .4, 0], [e, 1]] } }, hold: [[0, { L: 'klinke' }], [e, null]], emo: 'determined', lean: [[0, 6], [e, 2]] }));
    for (const q of L) { k.fx('spritzwasser', { welt: [1.4, y(q / (e - .25)), WZ], L: [q], ri: 0, s: 1.05 }); k.sfx('waten', q, .7); } k.sfx('klinke_einstecken', e, .8);
  });
  // 25  Nah an der Tuer: Klinke runter, auf, helles Zimmer dahinter; der rechte Aermel schleift am nassen Pfosten entlang, das Gruen waechst neben dem Rot · Kopf und Augen auf den Aermel, dann durch · Neu: die Tuer faellt hinter DU zu, der schwarze Ring frisst sich um die Klinke (laeuft in den naechsten Satz) · Tuer, Stoff
  S([14, 'hast'], M, { ...F('b_tuer'), tint: T2, off: -.1 }, k => {
    const g = k.w('grünen') - .1, geh = g + .62, zu = geh + .62; k.weg([.62, 1, 'lin']); k.hand(4, 1.1); k.shake(zu + .42, .2, 6); leben(k); const t = gruen(k, { zettel: 1, klinke: 1, lauf: T.folge(T.oeffnen(0, .6), T.zufallen(zu, .42), T.verbrauchen(zu + .46)), hinter: ZAHNARZT.hinter, mitbringsel: { art: 'wasser', menge: .5 } });
    const RU = [.24, .95, 'relax'], u = H.gl((k.t - g - .02) / .24), hex = (a, b) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, '0')).join('');
    const WE = [[0, 1.3, -13.55, boden(1.3, -13.55)], [.4, 1.3, -13.55, boden(1.3, -13.55)], [g - .1, 1.06, -13.66, boden(1.06, -13.66), 'lin'], [g + .24, 1.04, -13.76, boden(1.04, -13.76), 'lin'], [geh, 1.04, -13.76, boden(1.04, -13.76)], [zu + .05, 1.18, -15.2, -.8, 'an'], [k.d + 1, 1.18, -16.6, -.8, 'lin']];
    if (k.t < zu + .4) imWasser(k, WE, .2, x => t.figur('du', { ...x, welt: WE, blick: [[0, -112], [.4, -112], [g - .2, -92], [geh, -92], [zu, -84]], ruhig: true, sp: { aermel: k.t >= g + .26 ? 2 : 1, nass: 1, farbeDazu: u > 0 && u < 1 ? [{ farbe: hex('#3a66b2', '#3f9b57'), wo: 'aermelL', i: 1, nass: 0 }] : [] }, legs: [[0, 'stand'], [.4, 'walk'], [g + .24, 'stand'], [geh, 'walk']],
      arms: [[0, { L: [.5, .5, 'relax'], R: RU }], [g - .42, { L: [.78, .02, 'relax'], R: RU }], [g + .32, { L: [.7, -.14, 'open'], R: RU }], [geh - .16, { L: RU, R: RU }]], ...(k.t < .56 ? { greif: { hand: 'L', an: [[.32, 1], [.55, 0]] } } : {}), emo: [[0, 'determined'], [g + .2, 'confused']], kopf: [[g + .12, 0], [g + .32, -58], [geh - .15, -58], [geh + .1, 0]], look: [[g, 0, 0], [g + .15, .8, .5], [geh - .15, .8, .5], [geh, 0, 0]], pitch: [[g + .1, 0], [g + .3, .35], [geh, 0]] }), k.t < geh + .12); t.davor();
    k.fx('spritzwasser', { welt: [1.15, -13.62, WZ], L: [.6], ri: 0, s: .8 }); k.sfx('waten', .6, .6); k.sfx('stoff', g, .8); k.sfx('waten', geh, .5);
  });
  // 26  Zahnarzt: DU sitzt kerzengerade im Stuhl, puenktlich, triefend; Lache waechst, Tropfen von Aermeln und Haaren, Haende auf den Knien, brav · Uhr 16:00 · Neu bei „nass“: der Krebs winkt von der Lampe, nur DUs Augen gehen hoch · Tropfen, Uhr
  S([15, 'bist'], ZAHNARZT.set, { fahrt: ZAHNARZT.fahrt }, k => {
    const n = k.w('nass'), ort = v => k.p3(...(typeof v === 'string' ? [v] : v)); k.sfx('hall', 0, 1, { was: 'zimmer' }); k.sfx('raum', 0, .5, { was: 'r_uhr' }); k.mood('keine'); k.weg([0, 1, 'sanft']); k.hand(3, .9);
    const lz = ort(ZAHNARZT.lache), r = lz.ppm * mix(.42, .72, clamp(k.t / 3)); if (k.ctx.canvas.width > 100) { if (!lage) lage = createCanvas(1920, 1080); const c = lage.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, 1920, 1080); const g = (q, f) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const w = i / 40 * 6.2832, e = r * q * (1 + .1 * Math.sin(w * 3 + 1) + .05 * Math.sin(w * 7)); c.lineTo(lz.x + Math.cos(w) * e, lz.y + Math.sin(w) * e * .3); } c.closePath(); c.fillStyle = f; c.fill(); }; g(1, 'rgba(70,130,180,.38)'); g(.93, 'rgba(190,232,248,.5)'); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.ellipse(lz.x, lz.y, r * .7, r * .19, 0, 3.5, 4.6); c.stroke(); verdecken(k, c, 0); k.draw(x => x.drawImage(lage, 0, 0)); }
    A(k, ARZT, [...ZAHNARZT.arzt, 0], { zu: ZAHNARZT.sitz, arms: 'behind', emo: [[0, 'neutral'], [1.1, 'deadpan']], pitch: [[0, .1], [.9, .5]], look: [[0, 0, .2], [.9, .2, 1], [n + .5, .2, 1], [n + .8, 0, -.6]] });
    const f = du(k, ZAHNARZT.sitz, { streifen: 2, blick: ZAHNARZT.blick, legs: 'sit', seat: 150, dangle: true, arms: { L: [-.2, .62, 'relax', 0, 'front'], R: [-.2, .62, 'relax', 0, 'front'] }, emo: [[0, 'smile'], [n - .1, 'worried']], look: [[0, 0, 0], [n + .1, 0, 0], [n + .3, 0, -1]], pitch: [[n + .3, 0], [n + .8, -.4]], sp: { nass: 1, hair: 'st_nass', hairC: '#54290f', pants: '#23264a', sleeve: '#2f56a0' }, front: (c, i) => { c.save(); const h = i.hip || [0, -150]; c.translate(h[0], h[1]); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 88, -34); for (let q = 0; q <= 5; q++) c.lineTo(d * (88 - q * 9), -34 - 8 * Math.sin(q * 1.7)); c.lineTo(d * 43, 12); c.lineTo(d * 88, 12); c.closePath(); c.fillStyle = 'rgba(14,20,66,.38)'; c.fill(); } c.restore(); } });
    if (f) for (const [q, x, y, t0, takt] of [[f.handL, 0, 0, .1, .7], [f.handR, 0, 0, .35, .8], [f.head, -.16, .1, .05, .75], [f.head, .17, .12, .4, .85], [f.head, -.02, .2, .6, .9], [f.hip, -.16, .03, .2, .65], [f.hip, .17, .03, .5, .7]]) k.fx('tropfen', { x: q[0] + x * f.ppm, y: q[1] + y * f.ppm, ppm: f.ppm, t0, n: 4, takt, hoch: Math.max(.2, (lz.y - q[1]) / f.ppm - y) }); for (const t0 of [.6, 1.3, 2.0, 2.8]) k.sfx('tropfen', t0, .5);
    k.prop('st_krebs', { welt: ZAHNARZT.lampe, s: .62, tiefe: -.2, schatten: 0, rot: [[n, 0], [n + .3, -5], [n + .6, 4]] });
    H.uhr(k, { welt: ZAHNARZT.uhr, h: 16, m: 0, s: .95, schatten: 0, tiefe: -.08 });
  });
};
