// Kapitel 08 nachts. Kulissen e11_klein zimmern (DUs Bett) und e11_flur n (vor Nils' Tuer). Keine Musik, nur Nacht, Saege und Hammer durch die Wand.
// Roter Faden: die gelbe Farbe. Form und Stand haengen nur an der Kapitelzeit (gelb), sie waechst also ueber jeden Schnitt hinweg weiter: unter der Tuer hervor, bis an die Teppichkante, an ihr entlang zu DUs Zehen.
module.exports = (S, T) => {
  const H = require('./_h')(T), B = require('./_teil_b')(T, H), { shape, line, ell, rr, smooth, rnd, clamp, shade, INK } = T, { A, gl, mix } = H, FL = 'e11_flur_n', TINT = '#e9e6ff', F = n => ({ fahrt: 'e11_flur_n_' + n, tint: TINT });
  const EMO = require('../../engine/rig.js').EMO;                   // eigene Mienen dieses Kapitels
  EMO.b_braue = { eyes: 'half', brow: [0, 0, 26], mouth: 'flat', lid: .15 }; EMO.b_schreck = { eyes: 'open', brow: [22, 8], mouth: 'flat' };
  const uhr = k => k.t - k.l(1) + .24;                             // Kapitelzeit in s, laeuft ueber die Schnitte
  const KANTE = .628;                                              // Teppichkante (x): hier staut sich die Farbe

  // ---------- Gelb ----------
  // Kugelfeld entlang des Wegs: [x, y, ab wann, Radius am Ende, Traegheit]. Jede Kugel schiebt sich aus der vorigen heraus, so reisst nichts ab.
  const WEG = [[.0, .10, 5.0, .17, 1.6], [.02, -.10, 5.3, .15, 1.8], [.10, .02, 5.5, .17, 1.8], [.21, -.03, 6.1, .17, 1.9], [.32, .04, 6.6, .14, 2.0], [.41, -.05, 6.9, .15, 1.9], [.51, -.03, 7.3, .15, 1.9], [.55, -.14, 7.8, .15, 2.0], [.53, .10, 8.3, .11, 2.6], [.57, -.26, 8.2, .11, 1.5], [.575, -.37, 8.7, .10, 1.4], [.57, -.47, 9.2, .11, 1.4], [.56, -.57, 9.7, .12, 1.4], [.545, -.67, 9.8, .15, 1.2], [.535, -.78, 10.1, .17, 1.3], [.46, -.74, 10.6, .17, 2.0], [.41, -.78, 11.9, .18, 2.6], [.52, -.88, 12.6, .16, 2.8]];
  const feld = (u, x, y) => { let f = 0; const n = 1 + .13 * Math.sin(x * 31 + y * 17) + .09 * Math.sin(y * 47 - x * 23 + 2); for (let i = 0; i < WEG.length; i++) { const [a0, b0, t0, R, tr] = WEG[i]; if (u <= t0) continue; const v = WEG[Math.max(0, i - 1)], q = i < 2 ? 1 : gl((u - t0) / 1.3), a = mix(v[0], a0, q), b = mix(v[1], b0, q), r = R * n * (1 - Math.exp(-(u - t0) / tr)) * 1.55, d = ((x - a) ** 2 + (y - b) ** 2) / (r * r); if (d < 1) f += (1 - d) ** 2; } const w = x > KANTE - .02 ? clamp((KANTE + .012 * Math.sin(y * 60) * .5 - x) / .02) : 1; return f * w; };
  const DX = .0125, NX = 53, NY = 124, Y0 = -1.12; let merk = null;
  const netz = u => { if (merk && merk.u === u) return merk.g; const g = []; for (let j = 0; j <= NY; j++) { const z = []; for (let i = 0; i <= NX; i++) z.push(i === 0 || j === 0 || j === NY || i === NX ? 0 : feld(u, i * DX - .012, Y0 + j * DX)); g.push(z); } merk = { u, g }; return g; };
  const umriss = (u, s) => { // Hoehenlinie des Felds, als geschlossene Zuege
    const g = netz(u), V = new Map(), key = p => p[2], aus = []; const pt = (i, j, q) => { const [a, b, c, d] = q ? [i, j, i, j + 1] : [i, j, i + 1, j], v = g[b][a], w = g[d][c], h = (s - v) / (w - v); return [(a + (c - a) * h) * DX - .012, Y0 + (b + (d - b) * h) * DX, (q ? 'v' : 'h') + i + '_' + j]; };
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = (g[j][i] > s) | (g[j][i + 1] > s) << 1 | (g[j + 1][i + 1] > s) << 2 | (g[j + 1][i] > s) << 3; if (!c || c === 15) continue; const u_ = () => pt(i, j, 0), o = () => pt(i, j + 1, 0), l = () => pt(i, j, 1), r = () => pt(i + 1, j, 1); const E = { 1: [[l, u_]], 2: [[u_, r]], 3: [[l, r]], 4: [[r, o]], 5: [[l, o], [r, u_]], 6: [[u_, o]], 7: [[l, o]], 8: [[o, l]], 9: [[o, u_]], 10: [[u_, l], [o, r]], 11: [[o, r]], 12: [[r, l]], 13: [[r, u_]], 14: [[u_, l]] }[c]; for (const [a, b] of E) { const p = a(), q = b(); V.set(key(p), [p, q]); } }
    while (V.size) { const [k0] = V.keys(); let e = V.get(k0); const Z = []; V.delete(k0); while (e) { Z.push(e[0]); const n = key(e[1]); e = V.get(n); V.delete(n); } if (Z.length > 5) aus.push(Z); } const m = Math.max(0, ...aus.map(Z => Z.length)); return aus.filter(Z => Z.length === m || Z.length > 26); }; // abgerissene Kruemel weglassen, sie wuerden flackern
  const gelb = (k, o = {}) => { const u = uhr(k); if (u < 5.1) return; const L = umriss(u, .2), M = umriss(u, .62), pfad = (c, Z, z) => { c.beginPath(); for (const P of Z) { const q = P.map(p => k.p3(Math.max(0, p[0]), p[1], z)); if (q.some(p => p.z < .1)) continue; const n = q.length, m = i => [(q[i % n].x + q[(i + 1) % n].x) / 2, (q[i % n].y + q[(i + 1) % n].y) / 2]; c.moveTo(...m(0)); for (let i = 1; i <= n; i++) c.quadraticCurveTo(q[i % n].x, q[i % n].y, ...m(i)); c.closePath(); } }, s = k.p3(.35, -.2, 0).ppm;
    k.draw(c => { c.save(); c.lineJoin = 'round'; pfad(c, L, 0); c.filter = `blur(${(.006 * s).toFixed(1)}px)`; c.strokeStyle = 'rgba(50,16,30,.55)'; c.lineWidth = .016 * s; c.stroke(); c.filter = 'none';
      pfad(c, L, 0); c.fillStyle = '#8f5a12'; c.fill(); c.strokeStyle = '#7a4a12'; c.lineWidth = .004 * s; c.stroke();                     // dicker Rand: zaehe Farbe hat eine Kante
      pfad(c, L, .007); const a = k.p3(0, 0, 0), b = k.p3(.62, -.75, 0), g = c.createLinearGradient(a.x, a.y, b.x, b.y); g.addColorStop(0, '#ffd23c'); g.addColorStop(.35, '#f7bd24'); g.addColorStop(1, '#e2a21e'); c.fillStyle = g; c.fill(); c.save(); c.clip();
      pfad(c, M, .009); c.filter = `blur(${(.012 * s).toFixed(1)}px)`; c.fillStyle = 'rgba(255,226,110,.5)'; c.fill(); c.filter = 'none';
      c.lineCap = 'round'; c.setLineDash([.05 * s, .035 * s, .012 * s, .11 * s]); pfad(c, M, .009); c.lineWidth = .0075 * s; c.strokeStyle = 'rgba(255,252,228,.85)'; c.stroke(); c.setLineDash([]); c.restore(); c.restore(); }); };
  // Schatten im Lichtspalt: hinter der Tuer geht jemand hin und her, nur zwei dunkle Stellen im Streifen
  const spaltschatten = (k, y) => k.draw(c => { for (const d of [-.09, .10]) { const P = [[.0, y + d - .05], [.24, y + d * 1.8 - .09], [.24, y + d * 1.8 + .09], [.0, y + d + .05]].map(p => k.p3(p[0], p[1], .003)); if (P.some(p => p.z < .1)) continue; c.save(); c.filter = `blur(${(P[0].ppm * .014).toFixed(1)}px)`; const g = c.createLinearGradient(P[0].x, P[0].y, P[1].x, P[1].y); g.addColorStop(0, 'rgba(48,18,18,.9)'); g.addColorStop(1, 'rgba(60,24,20,0)'); c.fillStyle = g; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.fill(); c.restore(); } });
  const tuer = (k, o = {}) => k.tuer({ welt: [-.05, 0, 0], blick: 0, freistehend: false, farbe: '#7a8f5f', schild: 'ANKLOPFEN', klinke: 0, spalt: 1, schein: '#ffd27a', anschlag: 'links', oeffnet: 'innen', ...o });

  // ---------- nackter Fuss mit fuenf Zehen ----------   g = Farbe an den Zehen 0..1 je Fuss { L, R }, krumm = Zehen ziehen sich ein
  const SKIN = T.C && T.C.dun ? T.C.dun.skin : '#f0bd94';
  const dick = () => require('../../engine/rig.js').Look.strich || 1;
  const fuss = (g, krumm = 0, hinten = 0) => (c, i) => { if (g.ohneR && i.d > 0) return; const { L, d, sp } = i, haut = sp.skin, dun = shade(haut, -.1), q = clamp(d < 0 ? g.L : g.R), kr = krumm * 5, G = '#f3b51f';
    if (hinten) { const form = k => { k.moveTo(-23, -40); k.lineTo(23, -40); k.quadraticCurveTo(27, -20, 31, -4); k.quadraticCurveTo(34, 15, 14, 15); k.lineTo(-14, 15); k.quadraticCurveTo(-34, 15, -31, -4); k.quadraticCurveTo(-27, -20, -23, -40); k.closePath(); }; shape(c, form, haut, { shW: 12, lw: 7 }); line(c, [[-9, -34], [-7, -14]], 4, dun); line(c, [[9, -34], [7, -14]], 4, dun); return; } // Ferse
    if (L < .7) { const r = [[-25, 9], [-11, 9.5], [2, 10], [15, 11], [31, 14]].map(([x, s]) => [x * (d < 0 ? 1 : -1) * i.m, s]), form = k => { k.moveTo(-23, -40); k.lineTo(23, -40); k.quadraticCurveTo(32, -18, 42, 2); k.quadraticCurveTo(44, 14, 30, 15); k.lineTo(-30, 15); k.quadraticCurveTo(-44, 14, -42, 2); k.quadraticCurveTo(-32, -18, -23, -40); k.closePath(); };
      shape(c, form, haut, { shW: 10, lw: 7 }); if (q > .02) { c.save(); c.beginPath(); form(c); c.clip(); c.fillStyle = G; c.beginPath(); const h = 17 - 26 * q; c.moveTo(-60, 30); c.lineTo(-60, h); for (let x = -48; x <= 48; x += 8) c.lineTo(x, h + 4 * Math.sin(x * .3 + d)); c.lineTo(60, 30); c.fill(); c.restore(); c.beginPath(); form(c); c.lineWidth = 7 * dick(); c.strokeStyle = INK; c.stroke(); }
      for (const [x, s] of r) { const y = 12 - s * .35 - kr; shape(c, ell(x, y, s * .95, s), q > .35 ? G : haut, { lw: 5, sh: false }); if (q <= .35 && q > .02) { c.save(); c.beginPath(); c.ellipse(x, y, s * .8, s * .85, 0, 0, 7); c.clip(); c.fillStyle = G; c.fillRect(x - 20, y + s * (1 - q * 6), 40, 40); c.restore(); } shape(c, ell(x, y - s * .35, s * .45, s * .34), q > .8 ? '#ffe07a' : '#ffe9dc', { lw: 2.2, sh: false }); } return; }
    const w = 36 + 80 * L, form = k => { k.moveTo(-26, -38); k.lineTo(20 * L, -38); k.quadraticCurveTo(34 * L, -20, 58 * L, -9); k.quadraticCurveTo(76 * L, -4, 72 * L, 14); k.lineTo(-24, 14); k.quadraticCurveTo(-42, 10, -34, -8); k.quadraticCurveTo(-28, -18, -26, -38); k.closePath(); };
    shape(c, form, haut, { shW: 12, lw: 7 }); if (q > .02) { c.save(); c.beginPath(); form(c); c.clip(); c.fillStyle = G; c.beginPath(); c.moveTo(90, 40); c.lineTo(90, -30); const x0 = 74 * L - 96 * L * q; c.lineTo(x0 + 22, -14 + 8 * (1 - q)); c.lineTo(x0 + 14, -4); c.lineTo(x0 + 4, 2); c.lineTo(x0 - 12, 7); c.lineTo(x0 - 26, 40); c.fill(); c.restore(); c.beginPath(); form(c); c.lineWidth = 7 * dick(); c.strokeStyle = INK; c.stroke(); }
    for (let j = 0; j < 5; j++) { const s = j === 4 ? 13 : 7 + j * .7, x = -36 + w * [.60, .68, .765, .86, 1][j] - 6, y = 9 - (j === 4 ? 2 : 0) - kr; shape(c, ell(x, y, s, s), q > .12 + (4 - j) * .1 ? G : haut, { lw: 5, sh: false }); if (j === 4) shape(c, ell(x + 5, y - 5, 5, 4), '#ffe9dc', { lw: 2, sh: false }); } };
  // Das gehobene rechte Bein (im Bild rechts): Knie nach vorn, Fuss etwa 17 cm ueber dem Boden, Zehen zu uns. Das Bein der Figur verschwindet unter der Jacke (legs 'high', Fuss dort unsichtbar)
  const bein = (u, g, krumm) => (c, i) => { const q = gl(u), hx = 40, hy = (i && i.hip ? i.hip[1] : -112) - 6, kn = [mix(44, 118, q), mix(hy * .5, hy + 14, q)], an = [mix(38, 132, q), mix(-22, -92, q)], HO = '#8a7fd6'; c.save(); c.beginPath(); const ob = hy + 21 - 90 * clamp(q * 2.2); c.moveTo(62, ob); c.lineTo(900, ob); c.lineTo(900, 300); c.lineTo(-400, 300); c.lineTo(-400, hy + 21); c.lineTo(62, hy + 21); c.closePath(); c.clip(); c.lineCap = 'round'; c.lineJoin = 'round'; const weg = () => { c.beginPath(); c.moveTo(hx, hy); c.quadraticCurveTo(mix(hx, kn[0], .6), kn[1] - 6 * q, kn[0], kn[1]); c.lineTo(mix(kn[0], an[0], .5), mix(kn[1], an[1], .5)); };
    weg(); c.lineWidth = 56 + 14 * dick(); c.strokeStyle = INK; c.stroke(); weg(); c.lineWidth = 56; c.strokeStyle = HO; c.stroke(); c.save(); c.translate(9, -9); weg(); c.lineWidth = 12; c.strokeStyle = '#a49bee'; c.stroke(); c.restore();
    c.save(); c.translate(an[0], an[1]); c.rotate(-.08 * q); c.scale(mix(.84, 1.08, q), mix(.84, 1.08, q)); fuss({ L: g, R: g }, krumm)(c, { L: .4, m: 1, d: 1, sp: { skin: SKIN } }); c.restore(); c.restore(); };
  const DU = [.42, -.77];                                          // hier steht DU ab Z1 Ende
  const du = (k, w, o = {}) => { const { g = { L: 0, R: 0 }, krumm = 0, hinten = 0, ...r } = o; return H.du(k, 8, w, { ...r, sp: { schuh: fuss(g, krumm, hinten), ...(o.sp || {}) } }); };
  const zehen = k => { const u = uhr(k); return { L: gl((u - 10.98) / 1.6), R: gl((u - 11.9) / 2.2) * .95 }; }; // erst der Fuss an der Teppichkante, dann der andere
  // Mama kommt den Flur herauf, immer an der Kapitelzeit
  const KREUZ = { L: [-.36, .47, 'fist', 0, 'front', undefined, .3], R: [-.36, .55, 'fist', 0, 'front', undefined, .2] };
  const mama = (k, o = {}) => { const c = uhr(k) - k.t, w = [[9.1 - c, .90, -4.35, 'lin'], [11.5 - c, o.x || .88, -1.92, 'lin']]; return A(k, 'mamab', w, { blick: [[10.6 - c, 91], [11.2 - c, 62]], kopf: [[10.6 - c, 4], [11.2 - c, 38]], legs: uhr(k) < 11.5 ? 'walk' : 'stand', arms: KREUZ, emo: 'deadpan', ...o }); };
  const mond = (k, n = 26) => H.staub(k, [.2, 1.9], [-3.2, 1.2], [.2, 2.0], n, { farbe: '#cfd8ff', r: .004 });
  const wand = (k, was, t, v, d = .6) => k.sfx(was, t, v, { dumpf: d, dist: 5 });

  // ---------- Decke ueber DU (Bett: x -2.25..-1.25, y -2.55..-.55, Liegeflaeche .52) ----------
  const decke = k => { const at = Math.sin(k.wt * 1.7) * .008, q = (v, h) => { const y = -2.5 + v * 1.36, b = Math.sin(Math.PI * clamp(v * 1.08)) ** .6, wulst = .655 + (.15 + at) * b * (.8 + .2 * Math.sin(v * 9)); return h === 0 ? k.p3(-1.21, y, .42 + .012 * Math.sin(y * 15)) : h === 1 ? k.p3(-1.30, y, .62 + .03 * b) : k.p3(-1.66, y, wulst + .05 * b); };
    k.draw(c => { const n = 26, oben = [], mitte = [], unten = []; for (let i = 0; i <= n; i++) { oben.push(q(i / n, 2)); mitte.push(q(i / n, 1)); unten.push(q(i / n, 0)); } const s = oben[20].ppm, weg = L => L.forEach(p => c.lineTo(p.x, p.y)), flaeche = (a, b, f) => { c.beginPath(); weg(a); weg([...b].reverse()); c.closePath(); c.fillStyle = f; c.fill(); };
      const a = oben[13], b = unten[13], g = c.createLinearGradient(a.x, a.y - .05 * s, b.x, b.y); g.addColorStop(0, '#94736a'); g.addColorStop(.45, '#77564f'); g.addColorStop(1, '#43304a'); flaeche(oben, unten, g);
      for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) { const u = (i + .5 + (j % 2) * .4) / 7.6, p = oben[Math.floor(u * n)], r = unten[Math.floor(u * n)], h = .16 + j * .27, x = mix(p.x, r.x, h), y = mix(p.y, r.y, h); c.save(); c.translate(x, y); c.scale(1, .8); c.beginPath(); for (let m = 0; m < 10; m++) { const w = m * Math.PI / 5 + i, e = (m % 2 ? .02 : .046) * s; c.lineTo(Math.cos(w) * e, Math.sin(w) * e); } c.closePath(); c.fillStyle = 'rgba(58,84,140,.85)'; c.fill(); c.restore(); }
      for (const v of [.25, .5, .72]) { const p = oben[Math.round(v * n)], m = mitte[Math.round((v + .03) * n)], r = unten[Math.round((v + .01) * n)]; c.beginPath(); c.moveTo(p.x, p.y + .03 * s); c.quadraticCurveTo(m.x, m.y, r.x, r.y); c.strokeStyle = 'rgba(40,20,48,.28)'; c.lineWidth = .014 * s; c.lineCap = 'round'; c.stroke(); }
      const e = oben[n], f = unten[n], l = oben[n - 3], m = unten[n - 3]; c.beginPath(); c.moveTo(l.x, l.y - .012 * s); c.lineTo(e.x, e.y - .01 * s); c.quadraticCurveTo(mix(e.x, f.x, .5) + .03 * s, mix(e.y, f.y, .5), f.x, f.y); c.lineTo(m.x, m.y); c.closePath(); c.fillStyle = '#aeabd0'; c.fill();
      c.beginPath(); weg(oben); c.strokeStyle = INK; c.lineWidth = Math.min(6, .012 * s); c.lineJoin = 'round'; c.stroke(); c.beginPath(); c.moveTo(e.x, e.y); c.quadraticCurveTo(mix(e.x, f.x, .5) + .03 * s, mix(e.y, f.y, .5), f.x, f.y); c.stroke(); }); };
  const kissen = k => k.draw(c => { const m = k.p3(-1.62, -.86, .60), s = m.ppm * 1.32; c.save(); c.translate(m.x, m.y); c.scale(s, s); c.beginPath(); c.moveTo(-.34, .50); c.bezierCurveTo(-.46, .2, -.38, -.08, -.24, -.11); c.bezierCurveTo(.02, -.06, .26, -.08, .50, -.17); c.bezierCurveTo(.66, -.05, .58, .22, .63, .44); c.bezierCurveTo(.4, .54, 0, .50, -.34, .50); c.closePath(); const g = c.createLinearGradient(0, -.15, 0, .5); g.addColorStop(0, '#7f90d0'); g.addColorStop(1, '#3f4a88'); c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.min(.012, 6 / s); c.stroke(); c.lineWidth = .02; c.lineCap = 'round'; c.strokeStyle = 'rgba(38,40,100,.35)'; for (const [x, y, q] of [[.52, .0, -.1], [.55, .3, -.12], [-.3, .3, .1]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + q / 2, y + .02, x + q, y + .06); c.stroke(); } c.restore(); });
  const liegt = (k, o) => H.du(k, 8, [-1.80, -1.69, .73 - .62], { ton: '#d2d4f6', dick: 3, rot: 90, dreh: -62, arms: 'behind', legs: 'stand', schatten: 0, tiefe: -.2, weit: 2.4, ...o });

  // 1  Koerper: DU liegt flach unter der Decke, Atem hebt sie · Haende: unter der Decke · Blick: Augen gehen auf, starren an die Decke, dann schraeg zur Wand · nach 3 s: das Saegen bricht ab · Saege dumpf durch die Wand, Nacht · Mondlicht, Staub, Stoff mit Falten
  S(1, 'e11_klein_zimmern', { fahrt: 'e11_klein_zimmern_b_bett', tint: TINT }, k => {
    k.weg([0, .42, 'sanft']); k.hand(3, .9); k.mood('keine'); k.sfx('raum', 0, 1, { was: 'r_nacht' }); k.sfx('hall', 0, 1, { was: 'zimmer' }); const h = k.w('hinten');
    wand(k, 'saege', .15, .9, .7); k.sfx('stopp', 3.3, 1, { was: 'saege' }); H.staub(k, [-1.6, .3], [-2.4, -.4], [.7, 1.9], 24, { farbe: '#cfd8ff', r: .004 });
    kissen(k); liegt(k, { emo: [[0, 'sleep'], [.62, 'tired'], [h + .3, 'deadpan']], kopf: [[h - .1, 0], [h + .5, 26]], look: [[0, 0, 0], [h - .2, 0, -.4], [h + .05, .7, 0]] }); decke(k); k.sfx('stoff', h, .35);
  });
  // 2  Dicht am Gesicht: jeder Hammerschlag ein Blinzeln, sonst regt sich nichts · nach dem letzten gehen die Augen zur Tuer · Hammer dumpf, das Bett gibt ein wenig nach
  S([1, 'Dann'], 'e11_klein_zimmern', { fahrt: 'e11_klein_zimmern_b_bett', tint: TINT }, k => {
    const Z = [.22, .60, .98]; k.weg([.78, .92, 'lin']); k.hand(2, .9); for (const t of Z) { k.shake(t, .1, 2.5); wand(k, 'hammer', t, 1, .55); }
    H.staub(k, [-1.6, .3], [-2.4, -.4], [.7, 1.9], 24, { farbe: '#cfd8ff', r: .004 });
    kissen(k); liegt(k, { blinz: .04, emo: [[0, 'deadpan'], [Z[0], 'b_braue'], [Z[1], 'deadpan'], [Z[1] + .15, 'b_braue'], [Z[2], 'deadpan']], look: [[0, .1, -.3], [Z[2] + .2, .1, -.3], [Z[2] + .32, .7, .2]], kopf: [[Z[2] + .18, 8], [k.d, 26]] }); decke(k);
  });
  // 3  Flach ueber dem Laeufer: DU tappt barfuss auf den Lichtstreifen zu, von hinten · Arme haengen schlaftrunken · Neu: das Licht, das Gelb quillt schon · nackte Sohlen, Saege lauter · lange Mondschatten
  S([1, 'unter'], FL, F('b_tapp'), k => {
    k.weg([0, 1, 'lin']); k.hand(4, 1); k.sfx('raum', 0, .8, { was: 'r_nacht' }); k.sfx('hall', 0, 1, { was: 'flur' }); wand(k, 'saege', .1, .8, .4); const t = tuer(k); spaltschatten(k, -.3); gelb(k); mond(k);
    du(k, [[0, .92, -1.88, 'lin'], [k.d, .65, -1.25, 'lin']], { hinten: 1, blick: 113, legs: 'walk', arms: 'walk', emo: 'tired' }); t.davor(); B.schritte(k, 'schritte_flur', .15, k.d, .46, .28);
  });
  // 4  Boden vor der Tuer: Gelb quillt unter dem Blatt hervor, zaeh, staut sich an der Teppichkante und sucht sich den Weg an ihr entlang · DUs nackte Fuesse kommen links ins Bild und halten an · ein Schatten geht durch den Lichtspalt · Schmatzen
  S([1, 'Farbe'], FL, F('teller'), k => {
    k.weg([.02, .42, 'sanft']); k.hand(3, .9); k.sfx('stopp', 1.0, 1, { was: 'saege' }); k.sfx('plopp', .25, .35, { halbton: -9 }); k.sfx('plopp', 1.5, .3, { halbton: -7 }); const t = tuer(k); spaltschatten(k, k.kf([[0, -.30], [.9, -.30], [1.7, -.16]])); gelb(k);
    du(k, [[0, .65, -1.25, 'lin'], [1.35, ...DU, 'lin']], { blick: [[1.0, 105], [1.7, 72]], legs: [[0, 'walk'], [1.35, 'stand']], arms: 'behind', emo: 'tired', krumm: k.kf([[1.7, 0], [1.9, 1], [2.2, 0]]) }); t.davor(); k.sfx('schritte_flur', .95, .3); k.sfx('schritte_flur', 1.38, .3);
  });
  // 5  DU von vorn, Tuer rechts: beugt sich, sieht genau hin, nickt fachmaennisch · Haende: auf den Ruecken wie ein Meister auf der Baustelle · hinten kommt Mama den Flur herauf · Saege setzt noch einmal an
  S(2, FL, { ...F('b_gesicht'), off: -.32 }, k => {
    const a = k.w('Ach'), s = k.w('Der'); k.weg([.14, .5, 'sanft']); k.schaerfe(2.9, 5); k.hand(4, 1); const t = tuer(k); mond(k); gelb(k); wand(k, 'saege', a + .3, .55, .5); mama(k);
    du(k, DU, { noblink: k.t < s, blick: 72, kopf: [[0, 14], [s - .1, 14], [s + .3, -6]], g: zehen(k), arms: [[0, 'down'], [.3, 'behind']], lean: [[0, 0], [.1, 0], [.55, 13], [s - .1, 13], [s + .35, 0]], pitch: [[0, .5], [.5, .9], [s - .15, .9], [s + .1, .25], [s + .3, .55], [s + .5, .1], [s + .68, .45], [s + .9, .1]], emo: [[0, 'tired'], [a - .15, 'b_braue'], [s + .75, 'smug']], look: [[0, .3, .9], [s, .2, .8], [s + .4, 0, .2]] }); t.davor(); for (let i = 0; i < 5; i++) k.sfx('schlurfen', .4 + i * .46, .16 + i * .05, { dist: 6 - i, dauer: .3 });
  });
  // 6  Nackte Fuesse, ganz tief: Das Gelb schiebt sich an der Kante entlang gegen die Zehen, sie ziehen sich ein, zu spaet · leises Schmatzen
  S([2, 'streicht'], FL, { ...F('b_zehen'), off: .55 }, k => {
    k.weg([0, .8, 'lin']); k.hand(3, .9); const t = tuer(k); gelb(k); mama(k); du(k, DU, { blick: 58, g: zehen(k), arms: 'behind', emo: 'smug', krumm: k.kf([[.45, 0], [.6, 1]]) }); t.davor(); k.sfx('plopp', .4, .45, { halbton: -5 });
  });
  // 7  Mama steht hinter DU, Arme verschraenkt, ohne ein Wort zu viel · DU erstarrt, erst die Augen, dann der Kopf · Neu: Mama · hinter der Tuer ist es sofort still
  S(3, FL, { ...F('b_gesicht'), lead: .1 }, k => {
    k.weg([.2, .42, 'lin']); k.schaerfe(3.6, 4); k.hand(4, 1); const t = tuer(k); mond(k); gelb(k); k.sfx('stopp', 0, 1, { was: 'saege' }); k.sfx('schlurfen', 0, .35, { dauer: .3 });
    mama(k, { pitch: .2, tilt: [[0, 0], [.4, 5]], noblink: k.t < .4 });
    du(k, DU, { noblink: k.t < 1, blick: 72, g: zehen(k), kopf: [[.35, -6], [.95, -62]], look: [[0, 0, .3], [.15, -.8, 0], [.9, -.2, -.3]], arms: 'behind', emo: [[0, 'smug'], [.2, 'b_schreck'], [1.02, 'deadpan']], pitch: [[.35, .1], [.9, -.2]] }); t.davor();
  });
  // 8  DU dreht sich ganz zu Mama um, die Fuesse treten dabei mitten ins Gelb · Haende: eine winkt ab · Gesicht: verschlafen sicher
  S(4, FL, { ...F('b_gesicht'), lead: .1 }, k => {
    const m = k.w('morgen'); k.weg([.42, .6, 'lin']); k.schaerfe(3.2, 5); k.hand(4, 1); const t = tuer(k); mond(k); gelb(k); mama(k, { pitch: .25, emo: 'deadpan', tilt: 5 });
    du(k, DU, { blick: [[.05, 72], [.7, 40]], kopf: [[.05, -62], [.7, -34]], look: [[0, -.45, -.15], [k.d, -.35, -.1]], g: zehen(k), arms: [[0, 'behind'], [m - .25, { L: [.46, .12, 'open', 0, 'front'], R: [.2, .92, 'relax'] }], [m + .28, 'down']], emo: [[0, 'deadpan'], [m - .1, 'smile']], pitch: -.12 }); t.davor(); k.sfx('stoff', m - .2, .3);
  });
  // 9  Mama, naeher: sachlich wie eine Uhr · Arme bleiben verschraenkt, nur eine Braue · DU angeschnitten vorn
  S(5, FL, { ...F('b_gesicht'), lead: .08 }, k => {
    k.weg([.45, .3, 'lin']); k.schaerfe(4, 5); k.hand(3, 1); k.cam([[0, 850, 490, 1.12], [k.d, 830, 480, 1.18]]); const t = tuer(k); mond(k); gelb(k);
    mama(k, { pitch: .28, emo: [[0, 'deadpan'], [k.w('halb') - .05, 'b_braue']], tilt: [[0, 5], [k.w('halb'), -3]] }); du(k, DU, { blick: 40, kopf: -34, look: [[0, -.35, -.1], [k.d, -.45, -.15]], g: zehen(k), arms: 'down', emo: [[0, 'smile'], [k.w('halb') + .1, 'deadpan']], pitch: -.12 }); t.davor();
  });
  // 10  Beide quer im Flur, die Farbe zwischen Tuer und DU: Mama setzt den Punkt · kurz ruehrt sich niemand · beide sehen hinunter, DU hebt den Fuss: gelbe Zehen · Schmatzen
  S([5, 'schon'], FL, { ...F('b_paar2'), off: -.5 }, k => {
    const e = k.w('morgen') + .34, b = e + .28, f = b + .17; k.weg([[0, 0], [b, .25, 'lin'], [k.d, .45, 'io']]); k.hand(3, .9); const t = tuer(k); mond(k); gelb(k);
    mama(k, { x: .66, arms: { L: [-.4, .45, 'fist', 0, 'front', undefined, .1], R: [-.36, .55, 'fist', 0, 'front', undefined, .14] }, blick: 48, kopf: [[0, 58], [b, 58], [b + .3, 34]], emo: [[0, 'deadpan'], [b, 'neutral']], pitch: [[b, .2], [b + .3, 1.5]], look: [[0, 0, .1], [b - .06, 0, .1], [b, 0, 1.4]], noblink: true });
    du(k, DU, { noblink: true, blick: -22, kopf: [[0, -30], [b, -30], [b + .3, 0]], g: { L: .12, R: .12, ohneR: k.t >= f - .14 }, front: k.t >= f - .14 ? bein((k.t - f) / .3, mix(.3, 1, clamp((k.t - f) / .15)), k.t > f + .42 ? .5 - .5 * Math.cos((k.t - f - .42) * 22) : 0) : undefined, legs: [[0, 'stand'], [f - .14, 'high']], arms: [[0, 'down'], [b - .02, 'balance']], emo: [[0, 'deadpan'], [b, 'neutral']], pitch: [[b, -.15], [b + .3, 1.6]], look: [[0, 0, -.2], [b - .06, 0, -.2], [b, 0, 1.4]], lean: [[f, 0], [f + .35, 4]] }); t.davor();
    k.sfx('plopp', f + .1, .7, { halbton: -4 });
  });
};
