// Kapitel 16 leuchtturm, Zeilen 1 bis 6 (Teil C). Heller Nachmittag (n), ab „halb fuenf" Sturm (s). Aufruf aus 16_leuchtturm.js.
// Durchlaeufer: Paket steht ab Z2 rechts neben der Tuer (.62, -.62). Klinke ab Z2 in der Jacke, Tuer zu, schwarzer Ring. DU sitzt auf der Schwelle, rueckt in Z4 nach links, damit die Tuer Platz hat.
// Wind immer nach +x (im Bild von vorn nach rechts). Moewe sitzt auf dem rechten Gelaender (2,85, -1,3), solange es noch geht.
module.exports = (S, T, H, C, W) => {
  const { P, shape, line, ell, poly, rr, smooth, tube, rnd, clamp, shade, INK } = T, D = Math.PI / 180, { mix, gl } = H, N = 'e11_leuchtturm_n', ST = 'e11_leuchtturm_s';
  const f = (n, o) => ({ fahrt: 'e11_leuchtturm_' + n, ...o }), W3 = L => L.map(([t, x, y, z, e]) => e ? [t, [x, y, z], e] : [t, [x, y, z]]), PAK = [.62, -.62], MOE = [2.85, -1.48, 1.03], FLUR = 'e11_flur_ak_kreis';
  // Wind im Haar: schert den Schopf nach rechts, in Boeen
  const wehen = (k, a) => ({ kopfteil: (c, vorn, i) => { if (!vorn) i.st.schwH = (i.st.schwH || 0) + a * (9 + 7 * W.wind(k)) + a * 2.5 * Math.sin(k.T * 17); } });
  const du = (k, welt, o = {}) => { const { wind, ...r } = o; return H.du(k, 16, welt, { ...r, sp: { ...(wind ? wehen(k, wind) : {}), ...(o.sp || {}) } }); };
  const tuer = (k, o) => k.tuer({ welt: [0, 0, 0], freistehend: false, farbe: 'leuchtturm', oeffnet: 'aussen', anschlag: 'links', ring: 1, klinke: 0, ...o });
  const paket = (k, o) => k.prop('paket', { welt: PAK, dreh: -14, breit: .24, ...o });
  // Knie am Kinn: angezogene Beine ueber dem Rumpf, unter Armen und Kopf (an: 0 lang .. 1 angezogen)
  const knie = (an = 1) => (c, i) => { const w = i.dreh * D, s = Math.sin(w), z = Math.cos(w), L = i.B.leg, g = i.B.tw * .27, V = (l, h, v) => [l * z + v * s, -h - v * .1 * z * -1]; for (const d of s > 0 ? [-1, 1] : [1, -1]) { const h = [i.hip[0] + d * g * z, i.hip[1] + 4], k = V(d * g * 1.25, mix(18 + L * .2, L * 1.02, an), L * mix(.46, .5, an)), q = V(d * g * 1.45, 26, L * .8); tube(c, h, [(h[0] + k[0]) / 2, (h[1] + k[1]) / 2], k, i.B.lw * 1.04, HOSE); tube(c, k, [(k[0] + q[0]) / 2, (k[1] + q[1]) / 2], q, i.B.lw, HOSE); shape(c, rr(q[0] - 32 + s * 10, q[1] - 34, 64 + 14 * Math.abs(s), 60, 26), SCHUH, { lw: 9, shW: 10 }); shape(c, rr(q[0] - 35 + s * 10, q[1] + 14, 70 + 14 * Math.abs(s), 15, 7), '#fff6e6', { lw: 6, sh: false }); } };
  // kleine Armbanduhr am linken Handgelenk (R)
  const uhram = (c, i) => { const a = i.aR, h = a.h, e = a.e || a.k; c.save(); c.translate(h[0], h[1]); if (e) { const n = Math.hypot(e[0] - h[0], e[1] - h[1]) || 1; c.translate((e[0] - h[0]) / n * 26, (e[1] - h[1]) / n * 26); } c.scale(.27, .27); P.draw(c, 'e11_uhr', { h: 17, m: 0 }, 0); c.restore(); };
  T.EMO.c16_kalt = { eyes: 'half', brow: [2, 22], mouth: 'teeth' };
  const HOSE = '#3b3f63', SCHUH = '#ff7a3d';

  // ---------- Moewe, sitzt: 42 cm hoch, Ursprung = Fuesse. kopf -1 Profil links .. 0 zu uns .. 1 Profil rechts, lid 0..1, neig Grad, wind 0..1 ----------
  P.reg('c16_moewe', (c, o, t) => { const w = o.kopf === undefined ? -1 : o.kopf, wi = o.wind || 0, a = 1 - Math.abs(w), at = Math.sin(t * 2.2) * 1.5; 
    for (const x of [-8, 12]) { line(c, [[x, -34], [x - 2, -4]], 7, '#f0a030'); line(c, [[x - 14, -1], [x + 7, -1]], 7, '#f0a030'); }
    shape(c, poly([[62, -66], [128, -50], [120, -40 + wi * 6 * Math.sin(t * 19)], [58, -44]]), '#2f3140', { lw: 6, sh: false });
    shape(c, poly([[-62, -140 - at], [-8, -140 - at], [16, -100], [-56, -84]]), '#fdfdfa', { lw: 7, sh: false });
    shape(c, k => { k.moveTo(-46, -112); k.bezierCurveTo(-78, -78, -52, -30, 4, -28 + at * .4); k.bezierCurveTo(48, -28, 84, -46, 88, -62); k.bezierCurveTo(50, -104 - at, 6, -122, -20, -128); k.closePath(); }, '#fdfdfa', { lw: 7, shW: 16 });
    shape(c, k => { k.moveTo(-14, -98 - at); k.bezierCurveTo(24, -112, 74, -84, 112, -56 - wi * 10 * Math.abs(Math.sin(t * 13))); k.bezierCurveTo(66, -46, 6, -44, -16, -66); k.closePath(); }, '#9aa7ba', { lw: 6, shW: 12 }); line(c, [[2, -66], [70, -62]], 4, '#77859b');
    c.save(); c.translate(-34 - 6 * -w * a, -140 - at); c.rotate((o.neig || 0) * D); shape(c, k => { k.moveTo(-23, 4); k.lineTo(-17, 38); k.lineTo(15, 40); k.lineTo(25, 4); k.closePath(); }, '#fdfdfa', { lw: 0.01, sh: false }); shape(c, ell(0, -6, 33, 30), '#fdfdfa', { lw: 7, shW: 10 });
    const bx = w * 28, bl = mix(12, 40, Math.abs(w)); if (a > .6) { shape(c, k => { k.moveTo(bx - 11, -6); k.quadraticCurveTo(bx, -13, bx + 11, -6); k.quadraticCurveTo(bx + 8 + w * 10, 8, bx + w * 16, 17); k.quadraticCurveTo(bx - 8 + w * 10, 8, bx - 11, -6); k.closePath(); }, '#f0a030', { lw: 5.5, sh: false }); } else shape(c, k => { k.moveTo(bx, -9); k.quadraticCurveTo(bx + w * bl, -10, bx + w * (bl + 6), 4 + a * 10); k.lineTo(bx + w * (bl - 4), 9 + a * 10); k.lineTo(bx, 6); k.closePath(); }, '#f0a030', { lw: 5.5, sh: false }); if (Math.abs(w) > .4) shape(c, ell(bx + w * (bl - 6), 5, 4, 3), '#d8432f', { lw: 0.01, sh: false });
    for (const d of [-1, 1]) { const x = w * 11 + d * 17 * a, sicht = Math.abs(w) > .55 ? d === Math.sign(w) : 1; if (!sicht) continue; const ex = Math.abs(w) > .55 ? w * 9 : x; shape(c, ell(ex, -13, 7.5, 7.5), '#ffe9a0', { lw: 4.5, sh: false }); shape(c, ell(ex + w * 1.5, -13, 3.6, 3.6), '#1a0f3a', { lw: 0.01, sh: false }); if (o.lid > .02) { c.save(); c.beginPath(); c.arc(ex, -13, 9, 0, 7); c.clip(); c.fillStyle = '#e4e0dc'; c.fillRect(ex - 10, -23, 20, 20 * o.lid); c.restore(); line(c, [[ex - 7, -23 + 20 * o.lid], [ex + 7, -23 + 20 * o.lid]], 3.5); } line(c, [[ex - 9, -23], [ex + 8, -21]], 4); }
    c.restore(); });
  const moewe = (k, o = {}) => { const b = (o.blinz || []).reduce((m, z) => Math.max(m, clamp(1 - Math.abs(k.t - z) / .09)), 0); k.prop('c16_moewe', { welt: MOE, breit: .06, schatten: .5, s: .68, lid: b, ...o }); };

  // ---------- Wal, 8 m, zieht nach links durchs Bild. Ursprung = Wasserlinie (was darunter liegt, zeigt die Engine nicht). u = Sekunden, blas = Zeit des Atemstosses ----------
  P.reg('c16_wal', (c, o) => { const m = 400, u = o.u, tb = o.blas, S1 = 5.2, L = 8, kopfX = 5.5 - S1 * u; // Kopf laeuft mit 5,2 m/s nach -x; der Koerper folgt auf derselben Bahn wie ein Rad
    const bahn = x => 1.25 * Math.cos(clamp((x - 1) / 6.2, -1, 1) * Math.PI / 2) - .95 - 1.6 * clamp((Math.abs(x - 1) - 5.4) / 1.6), rad = s => s < 1.6 ? mix(.5, 1.0, Math.sqrt(s / 1.6)) : s < 3.6 ? mix(1.0, 1.1, (s - 1.6) / 2) : mix(1.1, .2, Math.pow((s - 3.6) / 4.4, .85));
    const O = [], n = 44; for (let i = 0; i <= n; i++) { const s = i / n * L, x = kopfX + s; O.push([x * m, -(bahn(x) + rad(s)) * m]); } const oben = O.filter(p => p[1] < 40); 
    if (oben.length > 2) { const w = k => { k.moveTo(O[0][0] - .2 * m, 1.4 * m); k.lineTo(O[0][0] - .1 * m, O[0][1] + .5 * m); O.forEach(p => k.lineTo(...p)); k.lineTo(O[n][0], 1.4 * m); k.closePath(); }; shape(c, w, '#4c6076', { lw: 34, shW: 120 }); c.save(); c.beginPath(); w(c); c.clip(); line(c, O.map(([x, y]) => [x, y + .2 * m]), 60, 'rgba(255,255,255,.28)'); for (let i = 0; i < 26; i++) { const s = 1 + rnd(i) * 4.5, j = Math.round(s / L * n); shape(c, ell(O[j][0], O[j][1] + (.35 + .8 * rnd(i + 5)) * m, 26 + 30 * rnd(i + 9), 16 + 18 * rnd(i + 3)), 'rgba(214,226,232,.4)', { lw: 0.01, sh: false }); } c.restore();
      const f0 = O[Math.round(5.0 / L * n)], f1 = O[Math.round(5.7 / L * n)]; shape(c, k => { k.moveTo(f0[0], f0[1] + 20); k.quadraticCurveTo(f0[0] + .25 * m, f0[1] - .42 * m, f1[0] + .22 * m, f1[1] - .36 * m); k.quadraticCurveTo(f1[0], f1[1] - .1 * m, f1[0] + .1 * m, f1[1] + 30); k.closePath(); }, '#41546a', { lw: 28, shW: 40 }); }
    // Fluke: steigt am Ende hoch, kippt nach links, gleitet senkrecht hinein
    const v = u - o.fluke; if (v > 0 && v < 1.8) { const h = 2.5 * Math.sin(Math.PI * clamp(v / 1.75)) ** .8, x0 = (2.6 - 2.3 * v) * m, ne = mix(24, -10, gl(v / 1.3)); c.save(); c.translate(x0, -(h - .5) * m); c.rotate(ne * D); shape(c, k => { k.moveTo(-.16 * m, .1 * m); k.quadraticCurveTo(-.34 * m, 1.6 * m, -.7 * m, 3.4 * m); k.lineTo(.7 * m, 3.4 * m); k.quadraticCurveTo(.34 * m, 1.6 * m, .16 * m, .1 * m); k.closePath(); }, '#41546a', { lw: 32, shW: 60 });
      const bi = .16 * Math.sin(v * 3); for (const d of [-1, 1]) shape(c, k => { k.moveTo(0, .32 * m); k.bezierCurveTo(d * .6 * m, .16 * m, d * 1.2 * m, (-.1 + bi) * m, d * 1.62 * m, (-.62 + bi) * m); k.bezierCurveTo(d * 1.15 * m, (-.55 + bi) * m, d * .5 * m, -.36 * m, 0, -.12 * m); k.closePath(); }, d < 0 ? '#4c6076' : '#41546a', { lw: 32, shW: 60 });
      c.restore(); for (let i = 0; i < 34; i++) { const tt = (v * .9 + rnd(i)) % 1, x = x0 + (rnd(i + 7) - .5) * 3.0 * m, y0 = (h + .1 - .3 * rnd(i + 2)), y = y0 - 4.9 * tt * tt; if (y < 0 || v > 1.9) continue; c.globalAlpha = .85; c.beginPath(); c.ellipse(x, -y * m, 14, 26 + 50 * tt, 0, 0, 7); c.fillStyle = '#f2fbff'; c.fill(); } c.globalAlpha = 1; }
    // Blas: Druckstoss, steigt schnell, wird breiter und duenner, zieht mit dem Wind
    const q = u - tb; if (q > 0 && q < 2.4) for (let i = 0; i < 46; i++) { const e = q - .32 * rnd(i); if (e < 0) continue; const y = 4.2 * (1 - Math.exp(-3.4 * e)) * (.35 + .65 * rnd(i + 20)) - .5 * e * e, x = (6.6 - S1 * (tb + .32 * rnd(i))) + (rnd(i + 40) - .5) * .9 * (1 - Math.exp(-2 * e)) * 2 + .7 * e * e, r = (.12 + .5 * Math.sqrt(e)) * (.6 + .6 * rnd(i + 60)), al = .62 * clamp(1.15 - e / 1.7); if (al <= 0) continue; const g = c.createRadialGradient(x * m, -y * m - .9 * m, 0, x * m, -y * m - .9 * m, r * m); g.addColorStop(0, `rgba(255,255,255,${al})`); g.addColorStop(1, 'rgba(236,248,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x * m, -y * m - .9 * m, r * m, 0, 7); c.fill(); }
  });
  const wal = (k, X, Y, o) => k.draw(c => { const p = k.p3(X, Y, -1), s = p.ppm / 400; c.translate(p.x, p.y); c.beginPath(); c.moveTo(-1900, -900); c.lineTo(1900, -900); for (let i = 40; i >= -40; i--) c.lineTo(i * 48, 2.2 * Math.sin(i * 1.1 + k.t * 2.4)); c.closePath(); c.clip(); c.scale(s, s); P.draw(c, 'c16_wal', o, k.t); });   // direkt gemalt, die Requisitentafel waere zu klein
  // Schaum, Ringe und Schatten auf dem Wasser um den Wal (liegt auf der Wasserflaeche, vor dem Wal zeichnen: hinten, danach vorn)
  const walwasser = (k, X, Y, u, vorn) => k.draw(c => { const S1 = 5.2, a = clamp(u / .5) * clamp((4.4 - u) / .8), x0 = X - Math.max(-7, 5.2 - S1 * u), x1 = X - Math.min(6, 13 - S1 * u); c.lineCap = 'round'; if (!vorn) { const p = k.p3(X - .3, Y - .2, -1), q = p.ppm; c.globalAlpha = .3 * a; c.beginPath(); c.ellipse(p.x, p.y + q * .1, q * 6.2, q * .42, 0, 0, 7); c.fillStyle = '#0d3f66'; c.fill(); }
    for (let i = 0; i < 30; i++) { const x = mix(x0, Math.min(x0 - .5, x1), rnd(i)) + .25 * Math.sin(k.t * 2 + i), y = Y + (vorn ? -1 : 1) * (.3 + 1.6 * rnd(i + 30)), b = .3 + 1.1 * rnd(i + 9), p = k.p3(x - b, y, -1), q = k.p3(x + b, y, -1); c.globalAlpha = a * (.3 + .6 * rnd(i + 12)); c.strokeStyle = '#f3fbff'; c.lineWidth = Math.max(1.5, p.ppm * (.05 + .1 * rnd(i + 3))); c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo((p.x + q.x) / 2, p.y - p.ppm * .1, q.x, q.y); c.stroke(); } });

  // ---------- Bildfuellend: Handy ohne Netz, Armbanduhr ----------
  const handybild = k => k.draw(c => { const wo = 5 * Math.sin(k.t * 1.7), an = 1 - gl(k.t / .3); c.translate(960 + wo, 560 + an * 260 + 3 * Math.sin(k.t * 2.6)); c.rotate((-5 + 1.2 * Math.sin(k.t * 1.3) + an * 6) * D); c.scale(1.12, 1.12);
    shape(c, rr(70, 60, 250, 520, 90), '#e9b48a', { lw: 13, shW: 30 }); shape(c, rr(-265, -400, 530, 960, 66), '#2c2f4a', { lw: 15, shW: 20 }); c.save(); c.beginPath(); c.roundRect(-236, -366, 472, 900, 44); c.clip(); const g = c.createLinearGradient(0, -366, 0, 534); g.addColorStop(0, '#5b7fd6'); g.addColorStop(1, '#b9d4f7'); c.fillStyle = g; c.fillRect(-236, -366, 472, 900); c.fillStyle = 'rgba(20,16,60,.34)'; c.fillRect(-236, -366, 472, 112); 
    c.fillStyle = '#fff'; c.font = '700 50px "Baloo 2", "Fredoka", sans-serif'; c.textAlign = 'left'; c.fillText('15:04', -208, -292); const puls = .55 + .45 * Math.sin(k.t * 7); for (let i = 0; i < 4; i++) { const h = 20 + i * 15; c.beginPath(); c.roundRect(20 + i * 30, -282 - h, 21, h, 5); c.lineWidth = 4.5; c.strokeStyle = `rgba(255,255,255,${.5 + .4 * puls})`; c.stroke(); } line(c, [[8, -350], [140, -276]], 15, '#2a1a5e'); line(c, [[8, -350], [140, -276]], 8, '#ff5a4d'); c.beginPath(); c.roundRect(164, -328, 48, 28, 6); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#7ee08a'; c.fillRect(169, -323, 27, 18);
    for (let i = 0; i < 12; i++) { const x = -190 + (i % 3) * 140, y = -170 + Math.floor(i / 3) * 150; c.fillStyle = ['#ffd84a', '#ff8a5c', '#7ee08a', '#ffffff', '#c58bff', '#4db4ff'][(i * 5) % 6]; c.globalAlpha = .82; c.beginPath(); c.roundRect(x, y, 100, 100, 26); c.fill(); } c.globalAlpha = .22; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-236 + 90, -366); c.lineTo(60, -366); c.lineTo(-150, 534); c.lineTo(-236, 534); c.lineTo(-236, -60); c.fill(); c.restore();
    c.save(); c.rotate(0); for (let i = 0; i < 4; i++) shape(c, rr(-318, 60 + i * 98, 128, 82, 40), '#e9b48a', { lw: 12, shW: 14 }); shape(c, k2 => { k2.moveTo(330, 520); k2.bezierCurveTo(360, 380, 320, 250, 246, 226); k2.bezierCurveTo(196, 214, 186, 262, 214, 300); k2.bezierCurveTo(240, 350, 214, 440, 200, 600); k2.closePath(); }, '#e9b48a', { lw: 13, shW: 16 }); c.restore(); });
  const uhrbild = (k, L) => { let i = 0; while (i + 1 < L.length && k.t >= L[i + 1][0]) i++; const u = k.t - L[i][0], ende = (L[i + 1] ? L[i + 1][0] : 99) - k.t, y = 760 * (1 - gl(u / .22)) * (i ? 1 : 0) + 760 * (1 - gl(ende / .16)), zi = Math.sin(k.t * 43) * 5 + Math.sin(k.t * 61 + 1) * 4;
    k.draw(c => { c.translate(960 + zi, 560 + y + zi * .6); c.rotate(-9 * D); shape(c, rr(120, -150, 1300, 300, 60), '#e9b48a', { lw: 15, shW: 46 }); shape(c, rr(-1500, -205, 1290, 410, 50), '#3f6fc0', { lw: 15, shW: 60 }); shape(c, rr(-300, -222, 110, 444, 34), shade('#3f6fc0', -.18), { lw: 14, shW: 20 }); shape(c, rr(-196, -150, 420, 300, 30), '#e9b48a', { lw: 0.01, sh: false }); line(c, [[-196, -150], [224, -150]], 15); line(c, [[-196, 150], [224, 150]], 15); });
    H.uhr(k, { at: [975 + zi, 555 + y + zi * .6, 400], s: 2.7, arm: 1, h: 17, m: L[i][1], rot: -9 });
    k.draw(c => { for (let n = 0; n < 16; n++) { const x = 560 + rnd(n) * 1000, yy = 440 + rnd(n + 8) * 230 + y, r = 5 + 9 * rnd(n + 3); shape(c, ell(x, yy, r, r * .85), '#dff0fa', { lw: 4, sh: false }); } }); };   // Wassertropfen von der Gischt

  // ================================================== Zeile 1 ==================================================
  // 1 BILD 1: DUs Gesicht in der offenen Tuer, dahinter der Flur · Paket unter dem linken Arm, rechte Hand an der Tuer · Augen gross, erst Meer, dann hoch am Turm · tritt heraus · Tuer, Brandung, Moewen
  S(1, N, f('n_c_tuer'), k => {
    k.weg([.1, .8, 'lin']); k.hand(4, .9); k.schaerfe(3.4, 4); k.mood('m_ukulele'); k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, .9, { was: 'r_meer' }); k.sfx('turmtuer_auf', 0, .7, { dist: 2 }); k.sfx('schritte_stein', .5, .5, { dauer: .9, dist: 2 });
    W.meer(k, { sturm: 0 }); const t = tuer(k, { ring: 0, klinke: 1, auf: [[0, .76], [.6, .95, 'aus'], [9, .97]], hinter: FLUR, schein: '#ffe2b0' });
    t.figur('du', { welt: [[0, .27, -.1], [.75, .28, -.38, 'sanft']], blick: [[0, -90], [.9, -90], [1.5, -112]], ruhig: true, sp: { aermel: 3, ...wehen(k, .3) }, legs: [[0, 'walk'], [.75, 'stand']], arms: { L: [.5, .4, 'relax', 0, 'front'], R: [.1, .5, 'griff', 0, 'front', undefined, .3] }, hold: { R: { p: 'paket', griff: 'flach', lage: 'steht', bei: [0, 20], an: [30, -46], M: [170, 96, 110], dreh: 24 } }, greif: { L: { welt: t.griff(k).welt || [-.33, -.7, .95], k: [[0, 1], [.7, 1], [1.05, 0]] } }, emo: [[0, 'curious'], [.35, 'surprised'], [1.2, 'shocked']], look: [[0, 0, 0], [.7, -.4, -.05], [1.15, .5, -.1], [1.55, 0, -.6]] }); t.davor();
  });

  // 2 FLUG: winzige Insel, Turm, ringsum nur Meer · DU klein vor der offenen Tuer, dreht sich · Moewen ziehen vorbei · Glitzer auf dem Wasser · Wind
  S([1, 'Ringsum'], N, f('n_flug'), k => {
    k.weg([.1, .86, 'lin']); k.hand(4, .7); k.sfx('wusch_sanft', 0, .5); W.meer(k, { sturm: 0, n: 200 });
    const t = tuer(k, { ring: 0, klinke: 1, auf: .8, hinter: FLUR }); t.figur('du', { welt: [.25, -1.0], blick: [[0, -70], [2, -120]], ruhig: true, sp: { aermel: 3 }, arms: 'paket_tragen', hold: { B: 'paket' }, emo: 'surprised' }); t.davor();
    H.moewe(k, 1, [-9, -7, 8.5], [8, -5, 9.6], -.4, 3.4); H.moewe(k, 4, [7, -8, 5.5], [-6, -9, 7], .2, 3.2);
  });

  // 3 WAL: Blick uebers Gelaender aufs leere Meer, DU von hinten links · der Ruecken kommt hoch, bei „Wal" blaest er, rollt ab, Fluke hoch, weg · DU dreht nur den Kopf mit · Blas, Wasser · Spritzwasser, Ringe, Schatten
  S([1, 'Der'], N, f('n_gegen'), k => {
    const b = k.w('Wal') + .05, u = k.t + (1.25 - b), X = 2.2, Y = -20; k.weg([0, .7, 'lin']); k.hand(4, .8); k.sfx('atem', b, 1, { dist: 3, halbton: -9 }); k.sfx('welle', b - .7, .5, { dist: 6 }); k.sfx('zisch', b, .4, { dist: 5 }); k.sfx('platsch', b + 1.75, .8, { dist: 7, halbton: -5 });
    W.meer(k, { sturm: 0 }); walwasser(k, X, Y, u, 0); wal(k, X, Y, { u, blas: 1.25, fluke: 2.05 }); walwasser(k, X, Y, u, 1);
    du(k, [-.35, -2.7], { blick: [[0, -86], [b + .3, -86], [b + 1.3, -66]], kopf: [[0, 4], [b, 8], [b + 1.7, 24]], wind: .3, arms: 'paket_tragen', hold: { B: 'paket' }, emo: 'surprised', squash: [[b - .02, 0], [b + .1, .05], [b + .4, 0]] });
  });

  // ================================================== Zeile 2 ==================================================
  // 4 KLACK: DU stellt das Paket neben die Tuer, richtet sich auf, sieht hinaus · hinter ihm faellt die Tuer zu, immer schneller · bei „klack" zuckt er, Augen zur Seite, dreht sich nicht um · Karton, Tuer
  S([2, 'und'], N, f('n_kreis'), k => {
    const z = k.w('klack') + .06; k.weg([.74, .62, 'lin']); k.cam([[0, 990, 600, 1.14], [k.d, 980, 590, 1.2]]); k.hand(3.5, .9); k.shake(z, .25, 9); k.sfx('karton', .12, .6, { dist: 2 }); k.sfx('turmtuer_zu', z - .04, .9, { dist: 2 });
    W.meer(k, { sturm: 0 }); const t = tuer(k, { ring: 0, klinke: 1, hinter: FLUR, lauf: T.zufallen(z - 1.0, 1.0, { von: .8 }) }); paket(k);
    t.figur('du', { welt: [.16, -1.02], blick: [[0, 22], [.4, 22], [1.0, -84]], ruhig: true, sp: { aermel: 3, ...wehen(k, .3) }, legs: [[0, 'crouch'], [.3, 'stand']], arms: [[0, { L: [.3, .8, 'flach', 0, 'front'], R: [.3, .8, 'flach', 0, 'front'] }], [.36, 'down'], [z + .02, { L: [.3, .82, 'open'], R: [.3, .82, 'open'] }], [z + .55, 'down']], greif: { L: { welt: [.52, -.76, .25], k: [[0, 1], [.2, 1], [.42, 0]] }, R: { welt: [.6, -.5, .25], k: [[0, 1], [.2, 1], [.42, 0]] } }, emo: [[0, 'smile'], [z + .02, 'shocked'], [z + .42, 'worried']], look: [[0, .3, .5], [.5, 0, 0], [z + .02, 0, 0], [z + .3, .8, .1]], squash: [[z, 0], [z + .07, .08], [z + .3, 0]] }); t.davor();
  });

  // 5 SCHLOSS NAH: der schwarze Ring frisst sich ums Schluesselloch · DUs rechte Hand (bunter Aermel) fasst die Klinke, zieht sie ab, steckt sie in die Jacke · Zischen, Messing · Glut, Russ, Rauchfaden
  S([2, 'Schwarzer'], N, f('n_c_schloss', { off: -.25 }), k => {
    const r = k.w('Schwarzer') - .12, a = r + .62, weg = k.t > a; k.weg([0, 1, 'lin']); k.cam([[0, 880, 620, 1.16], [k.d, 870, 620, 1.2]]); k.hand(2.5, .8); k.schaerfe(1.5, 4); k.sfx('zisch', r, .6, { dist: 1.5 }); k.sfx('klinke_einstecken', a - .05, .8, { dist: 1.5 }); k.sfx('stoff', a + .3, .5, { dist: 1.5 });
    const t = tuer(k, { ring: [[r, 0], [r + .45, 1, 'out']], klinke: weg ? 0 : 1 }), g = [.3, -.07, .95];
    k.draw(c => { for (let i = 0; i < 9; i++) { const u = (k.t - r - i * .07) / 1.1; if (u < 0 || u > 1) continue; const p = k.p3(.37 + .05 * Math.sin(u * 5 + i) + .12 * u * u, -.05, 1.0 + .34 * u); c.globalAlpha = .26 * Math.sin(Math.PI * u); c.beginPath(); c.arc(p.x, p.y, p.ppm * (.014 + .05 * u), 0, 7); c.fillStyle = '#3a3048'; c.fill(); } });
    t.figur('du', { welt: [-.24, -.44], blick: 62, ruhig: true, sp: { aermel: 3 }, arms: [[0, { L: [.4, .5, 'pinz', 0, 'front'], R: [.2, .92, 'relax'] }]], hold: weg ? { L: { p: 'klinke', s: .8 } } : {}, greif: { L: { welt: W3([[0, .2, -.42, .9], [a - .3, ...g, 'sanft'], [a, ...g], [a + .2, .14, -.4, .84, 'sanft'], [a + .5, -.12, -.6, .62, 'sanft']]), k: 1 } }, emo: 'worried', look: [[0, .2, .4]] }); t.davor();
  });

  // 6 KEIN NETZ: Handy bildfuellend, vier leere Balken, durchgestrichen, wandert suchend hoch · Himmel dahinter
  S([2, 'Kein'], N, f('n_gegen'), k => { k.weg([.2, .6, 'lin']); k.hand(4, 1); k.schaerfe(.4, 9); k.sfx('handy', .02, .5, { dist: 1.5 }); W.meer(k, { sturm: 0 }); handybild(k); });

  // 7 KEINE KLINGEL: DU im Profil, der Finger tippt neben der Tuer auf nackten Stein, zweimal, streicht darueber · Handy in der anderen Hand sinkt · Braue hoch · Tippen auf Stein
  S([2, 'keine'], N, f('n_c_tuer'), k => {
    k.weg([.35, .8, 'lin']); k.hand(3.5, .9); const a = .3, b = .52; for (const q of [a, b]) k.sfx('ablegen', q, .4, { dist: 2 }); W.meer(k, { sturm: 0 }); const t = tuer(k); paket(k); const y = -.11 - .05 * Math.max(0, Math.abs(Math.sin(clamp((k.t - .19) / .44) * Math.PI * 2)));
    t.figur('du', { welt: [-.06, -.44], blick: 172, kopf: 14, ruhig: true, sp: { aermel: 3, ...wehen(k, .3) }, arms: { L: [.6, .1, 'point', 0, 'front'], R: [.2, .7, 'handy', 0, 'front'] }, hold: { R: { p: 'handy', schirm: '#cfeaff' } }, greif: { L: { welt: W3([[0, -.62, y, .8], [.56, -.68, y, .82], [.9, -.7, y, .7, 'sanft']]), k: 1 } }, emo: [[0, 'curious'], [.55, 'confused']], look: [[0, 0, 0], [.6, .1, .3]] }); t.davor();
  });

  // 8 KEINE MAMA, PERFEKT: DU von vorn, horcht, die Schultern fallen, langes Ausatmen, dann breitet sich ein sehr zufriedenes Gesicht aus · Augen zu · Kamera langsam heran · 0,8 s stehen lassen
  S([2, 'keine', 2], N, f('n_c_tuer'), k => {
    const m = k.w('Mama'), p = k.w('Perfekt'); k.weg([.6, 1, 'sanft']); k.cam([[0, 960, 540, 1], [k.d, 975, 500, 1.07]]); k.hand(3, .8); k.schaerfe(2.2, 4); k.sfx('atem', m + .25, .6, { dist: 1.5 }); W.meer(k, { sturm: 0 }); const t = tuer(k); paket(k);
    t.figur('du', { welt: [.04, -.62], blick: -106, ruhig: true, sp: { aermel: 3, ...wehen(k, .35) }, arms: [[0, { L: [.24, .84, 'relax'], R: [.24, .84, 'relax'] }], [m + .15, 'down'], [p + .1, 'hips']], emo: [[0, 'worried'], [m + .2, 'calm'], [p + .05, 'smug']], look: [[0, -.7, 0], [m, .5, 0], [m + .3, 0, 0]], squash: [[0, -.05], [m + .1, -.05], [m + .6, .05], [p, .03], [p + .3, -.01]], tilt: [[0, 0], [p, 0], [p + .4, 5]] }); t.davor();
  });

  // ================================================== Zeile 3 ==================================================
  // 9 WUERDE: DU steht gerade wie ein Pfoertner, eine Hand auf der Brust, spricht sehr ernst schraeg an uns vorbei (zur Moewe) · Halbkreis langsam · Meer
  S(3, N, f('n_kreis'), k => {
    const h = k.w('Hier'); k.weg([.62, .72, 'lin']); k.cam([[0, 960, 520, 1.14], [k.d, 960, 515, 1.2]]); k.hand(3, .8); k.sfx('stoff', .1, .3); W.meer(k, { sturm: 0 }); const t = tuer(k); paket(k);
    t.figur('du', { welt: [.05, -.8], blick: -30, ruhig: true, sp: { aermel: 3, ...wehen(k, .35) }, arms: [[0, 'down'], [.12, { L: [-.42, .44, 'flach', 0, 'front', undefined, .4], R: [.18, .93, 'relax'] }]], emo: [[0, 'deadpan'], [h - .1, 'determined']], look: [.1, -.12], pitch: -.12, squash: -.03 }); t.davor();
  });

  // 10 MOEWE: ueber die Moewe auf dem Gelaender hinweg zu DU · sie sieht ihn an, blinzelt, dreht langsam den Kopf zu uns, wieder zu ihm · DU wartet auf Antwort · stehen lassen
  S([3, 'Hier'], N, f('n_seite', { off: -.02 }), k => {
    const e = k.we('Hut'); k.weg([.08, .28, 'lin']); k.hand(3, .8); W.meer(k, { sturm: 0 }); const t = tuer(k); paket(k);
    t.figur('du', { welt: [.0, -.85], zu: [2.85, -1.3], ruhig: true, sp: { aermel: 3, ...wehen(k, .35) }, arms: { L: [-.42, .44, 'flach', 0, 'front', undefined, .4], R: [.18, .93, 'relax'] }, emo: [[0, 'determined'], [e + .55, 'deadpan']], look: [0, -.05], pitch: -.1 }); t.davor();
    moewe(k, { kopf: [[0, -1], [e + .28, -1], [e + .5, 0, 'aus'], [e + 1.0, 0], [e + 1.2, -1, 'aus']], neig: [[e + .5, 0], [e + .68, 14], [e + 1.0, 14], [e + 1.15, 0]], blinz: [.35, e + .74, e + .9] });
  });

  // ================================================== Zeile 4 ==================================================
  // 11 DU laesst sich auf der Schwelle nieder, streckt die Beine aus, sieht neben sich ins Leere · Stoff, kleiner Seufzer · Halbkreis
  S([4, 'kommst'], N, f('n_seite'), k => {
    k.weg([.88, 1, 'lin']); k.cam([[0, 960, 560, 1.06], [k.d, 960, 570, 1.12]]); k.hand(3, .8); k.sfx('stoff', .3, .5, { dist: 2.5 }); k.sfx('atem', .7, .4, { dist: 2.5 }); W.meer(k, { sturm: 0 }); const t = tuer(k); paket(k);
    t.figur('du', { welt: [[0, .04, -.62], [.55, .04, -.5, 'sanft']], blick: -90, ruhig: true, sp: { aermel: 3, ...wehen(k, .35) }, legs: [[0, 'crouch'], [.3, 'sitfloor']], arms: [[0, 'down'], [.3, 'lap']], emo: [[0, 'neutral'], [.5, 'smile']], look: [[0, 0, .4], [.65, 0, 0], [.95, .7, .1]], lean: [[0, 10], [.3, 10], [.75, 0]] }); t.davor();
  });

  // 12 PLATZ MACHEN: sieht erwartungsvoll neben sich, rutscht zweimal nach links, klopft einladend auf den Stein, sieht wieder hin, wartet · Klopfen mit der flachen Hand · Pointe: der leere Stein
  S([4, 'steht'], N, f('n_kreis'), k => {
    const a = .45, b = .8, p = 1.35; k.weg([.42, .54, 'lin']); k.cam([[0, 930, 640, 1.16], [k.d, 930, 650, 1.2]]); k.hand(3, .8); k.sfx('stoff', a, .5, { dist: 2 }); k.sfx('stoff', b, .5, { dist: 2 }); for (const q of [p + .1, p + .36]) k.sfx('ablegen', q, .5, { dist: 2 }); W.meer(k, { sturm: 0 }); const t = tuer(k); paket(k);
    const kl = .12 * Math.abs(Math.sin(clamp((k.t - p + .16) / .52) * Math.PI * 2));
    t.figur('du', { welt: [[0, .04, -.5], [a, .04, -.5], [a + .24, -.16, -.5, 'sanft'], [b, -.16, -.5], [b + .24, -.36, -.5, 'sanft']], blick: -90, ruhig: true, sp: { aermel: 3, ...wehen(k, .4) }, legs: 'sitfloor', arms: [[0, 'lap'], [a - .12, 'stuetzen'], [b + .3, { L: [.1, .8, 'relax', 0, 'front'], R: [.5, .7, 'flach', 0, 'front'] }]], greif: { R: { welt: [.17, -.62, .04 + kl], k: [[b + .3, 0], [p - .1, 1], [p + .75, 1], [p + 1.05, 0]] } }, squash: [[a, 0], [a + .1, -.05], [a + .24, .05], [b, 0], [b + .1, -.05], [b + .24, .05], [b + .45, 0]], emo: [[0, 'curious'], [a, 'determined'], [b + .3, 'happy'], [p + 1.1, 'curious']], look: [[0, .7, .1], [a, 0, .2], [b + .3, .7, .45], [p + .8, .7, .45], [p + 1.05, .7, -.2]], lean: [[p - .3, 0], [p, 5], [p + .7, 5], [p + 1, 0]] }); t.davor();
  });

  // ================================================== Zeile 5 ==================================================
  // 13 VIER: selbe Stelle, dunkler, Wind · DU mit verschraenkten Armen, Haare und Jacke wehen, die Moewe kaempft gegen den Wind, gibt auf und laesst sich wegtragen · Gelber Zettel flattert
  S(5, N, f('n_seite', { tint: '#b9c3da' }), k => {
    const w = k.w('Wind'); k.weg([.3, .46, 'lin']); k.hand(5, 1.2); k.mood('keine'); k.sfx('raum', 0, 1, { was: 'r_sturm' }); k.sfx('r_brandung', 0, .5, { dauer: 2.4 }); k.sfx('stoff', .5, .5, { dist: 2.5 }); k.sfx('stoff', w, .5, { dist: 2.5 }); W.meer(k, { sturm: .6, n: 130 }); const t = tuer(k); paket(k);
    t.figur('du', { welt: [-.3, -.5], blick: -84, ruhig: true, sp: { aermel: 3, ...wehen(k, 1) }, legs: 'sitfloor', arms: [[0, 'lap'], [.55, 'crossed']], emo: [[0, 'neutral'], [.5, 'worried'], [w + .2, 'annoyed']], look: [[0, .6, .1], [.9, 0, -.1], [w + .3, .7, 0]], lean: [[0, 0], [w, 2], [w + .35, 7], [k.d, 4]] }); t.davor();
    if (k.t < w) moewe(k, { kopf: -1, neig: 8 * Math.sin(k.t * 9), wind: 1, blinz: [.6] }); else H.moewe(k, 2, [2.85, -1.48, 1.2], [3.1, -.5, 2.2], w, 1.4, { s: .8 }); H.wehen(k, [-3, 4], [-3.2, 0], .02, 50, { farbe: '#e8f4fa', tempo: 5, hoch: 2 });
  });

  // 14 HALB FUENF: vom Wasser aus, Welle laeuft die Treppe hoch · DU sitzt auf der Plattform an der Treppe, zieht die Fuesse an, rutscht zurueck · Brandung, Gischt, Sturmlicht
  S([5, 'halb'], ST, f('s_treppe', { off: -.05 }), k => {
    const w = k.w('Welle') + .12; k.weg([.15, .85, 'lin']); k.cam([[0, 1000, 500, 1.1], [k.d, 1000, 490, 1.16]]); k.hand(6, 1.2); k.shake(w, .3, 7); k.sfx('raum', 0, 1, { was: 'r_sturm' }); k.sfx('r_brandung', 0, .7, { dauer: 3.2 }); k.sfx('welle', w - .5, .9, { dist: 3 }); W.meer(k, { sturm: 1 }); const t = tuer(k), an = gl((k.t - w - .02) / .22);
    paket(k); t.figur('du', { welt: [[0, .05, -2.55], [w + .3, .05, -2.55], [w + .7, .05, -2.2, 'sanft']], blick: -92, ruhig: true, sp: { aermel: 3, sole: SCHUH, ...wehen(k, 1) }, legs: 'sitfloor', mid: an > .01 ? knie(an) : undefined, arms: [[0, 'lap'], [w - .25, 'stuetzen']], emo: [[0, 'annoyed'], [w - .5, 'worried'], [w, 'shocked']], look: [[0, 0, .1], [w - .6, 0, .7]], squash: [[w, 0], [w + .1, -.07], [w + .4, .03]], lean: [[w, 0], [w + .2, -9], [w + .9, -3]] }); t.davor();
    W.stufen(k, .95, { t0: w }); W.gischt(k, [w - .06], { s: 1.0, x: -.9, y: -3.9 }); W.gischt(k, [w + .1], { s: .7, x: 1.1, y: -3.9 });
  });

  // 15 FUENF: Knie am Kinn, Arme darum, zittert, Atem weiss · hebt bei „guckst" das linke Handgelenk, sieht auf die Uhr · Zaehneklappern · Laterne brennt, Regen beginnt
  S([5, 'Um', 3], ST, f('s_sitz'), k => {
    const g = k.w('guckst') - .25; k.weg([.45, .95, 'lin']); k.cam([[0, 940, 540, 1.1], [k.d, 940, 530, 1.13]]); k.hand(5, 1.1); k.sfx('zaehne', .2, .7, { dist: 2 }); k.sfx('stoff', g, .4, { dist: 2 }); W.meer(k, { sturm: 1 }); W.regen(k, .25, { tiefe: 'hinten' }); const t = tuer(k); paket(k); const z = Math.sin(k.t * 47) * .9 + Math.sin(k.t * 31) * .6;
    t.figur('du', { welt: [0, -.5], dx: z, blick: -90, ruhig: true, sp: { aermel: 3, sole: SCHUH, ...wehen(k, 1) }, legs: 'sitfloor', mid: knie(1), arms: { L: [-.3, .5, 'relax', 0, 'front'], R: [-.3, .5, 'fist', 0, 'front'] }, front: uhram, greif: { L: { welt: [.1, -.86, .25], k: 1 }, R: { welt: W3([[0, -.1, -.86, .3], [g, -.1, -.86, .3], [g + .35, -.03, -.8, .44, 'sanft']]), k: 1 } }, emo: [[0, 'worried'], [.4, 'c16_kalt'], [g + .1, 'worried']], look: [[0, 0, -.1], [g, 0, -.1], [g + .2, .1, .4]], noblink: 1, pitch: [[g, .1], [g + .35, .18]], tilt: z * 1.2 }); t.davor(); W.regen(k, .25, { tiefe: 'vorn' });
  });

  // 16 UHR: linkes Handgelenk nah, dreimal hingesehen: 17:02, 17:04, 17:06 · Hand zittert, Tropfen auf Glas und Haut · dahinter unscharf die See · Ticken
  S([5, 'alle'], ST, f('s_sitz'), k => {
    const a = k.w('Minuten') - .06, b = k.w('Uhr') - .16; k.weg([.1, .5, 'lin']); k.hand(6, 1.3); k.schaerfe(.3, 14); k.sfx('r_uhr', 0, .6, { dist: 1.5, dauer: 2.2 }); for (const q of [0, a, b]) k.sfx('stoff', q, .4, { dist: 1.5 }); W.meer(k, { sturm: 1 }); tuer(k).davor(); uhrbild(k, [[0, 2], [a, 4], [b, 6]]); W.regen(k, .25, { tiefe: 'vorn' });
  });

  // ================================================== Zeile 6 ==================================================
  const sitz = (k, t, o) => { const { sp, wer, ...r } = o; return t.figur(wer || 'du', { welt: [0, -.5], blick: -90, ruhig: true, legs: 'sitfloor', ...r, sp: { aermel: 3, ...wehen(k, wer ? 0 : .8), ...(sp || {}) } }); };
  const sturm = (k, a = .3) => { W.meer(k, { sturm: 1 }); W.regen(k, a, { tiefe: 'hinten' }); };
  // Karton auf dem Schoss, an der Figur: mid = ganzer Kasten hinter Armen und Haenden, front = nur die Vorderwand vor dem, was drinsteckt
  const KM = [168, 82, 140], platz = (c, i) => { const s = Math.sin(i.dreh * D); c.translate(i.hip[0] + s * 34, i.hip[1] - 12); };
  const imSchoss = (auf, seide) => (c, i) => { c.save(); platz(c, i); P.draw(c, 'paket', { M: KM, dreh: 10, offen: auf }, 0); if (seide !== undefined) { c.translate(4, -KM[1] - 2); c.scale(1.05, 1); P.draw(c, 'c16_seide', { auf: seide }, seide * 0 + uhrzeit.t); } c.restore(); };
  const vorderwand = auf => (c, i) => { c.save(); platz(c, i); c.beginPath(); c.moveTo(-130, 40); c.lineTo(-130, -KM[1] + 17); c.lineTo(130, -KM[1] + 17); c.lineTo(130, 40); c.closePath(); c.clip(); P.draw(c, 'paket', { M: KM, dreh: 10, offen: auf }, 0); c.restore(); }, uhrzeit = { t: 0 };
  // Hut in beiden Haenden: sitzt zwischen den Haenden der Figur (greif L/R), Finger liegen vorn um die Krempe. s = Groesse (auf dem Kopf 1.9)
  const hutHaende = (s, hub = 0) => (c, i) => { const A = [i.aL.h, i.aR.h], x = (A[0][0] + A[1][0]) / 2, y = (A[0][1] + A[1][1]) / 2; c.save(); c.translate(x, y - 2 - hub); c.scale(s, s); P.draw(c, 'hut', {}, 0); c.restore(); for (const [h, d] of [[A[0], 1], [A[1], -1]]) for (let n = 0; n < 4; n++) shape(c, rr(h[0] + (d > 0 ? -16 : -30) + d * (n === 0 || n === 3 ? -3 : 3), h[1] - 34 + n * 15, 46, 17, 8), '#e9b48a', { lw: 6, sh: false }); };
  const greifHut = (L, s) => { const b = s => .17 * s; return { L: { welt: L.map(([t, z, e]) => e ? [t, [-b(s), -.5, z], e] : [t, [-b(s), -.5, z]]), k: 1 }, R: { welt: L.map(([t, z, e]) => e ? [t, [b(s), -.5, z], e] : [t, [b(s), -.5, z]]), k: 1 } }; };
  // Klebeband: vom Kartonrand bis zu den Fingern, das lose Ende rollt sich
  const band = (k, F, u) => k.draw(c => { if (!F || u <= 0) return; const q = F.ppm / 400, h = F.spitzeR, a = [mix(F.hip[0] - 60 * q, F.hip[0] + 20 * q, u), F.hip[1] - 100 * q]; c.lineJoin = c.lineCap = 'round'; for (const [w, f] of [[25, INK], [17, '#e9d3a4']]) { c.lineWidth = w * q; c.strokeStyle = f; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + h[0]) / 2 + 8 * Math.sin(k.t * 23) * q, Math.min(a[1], h[1]) + 34 * q, h[0], h[1]); c.stroke(); } });

  // 17 KLEBEBAND: Paket auf dem Schoss, linke Hand zieht das Band ab, ruckt, reisst · Seitenblick, ob jemand zusieht · Klebeband, Karton
  S(6, ST, f('s_c_schoss'), k => {
    const a = k.w('das'), e = k.w('auf') + .1, u = clamp((k.t - a) / (e - a)); k.weg([0, .3, 'lin']); k.hand(4, 1); k.sfx('papier', a, .8, { dist: 1.5 }); k.sfx('karton', .1, .5, { dist: 1.5 }); sturm(k); const t = tuer(k);
    const hoch = gl(u), F = sitz(k, t, { mid: imSchoss(0), arms: { L: [.1, .6, 'flach', 0, 'front'], R: [.1, .6, 'pinz', 0, 'front'] }, greif: { L: { welt: [-.36, -.5, .24], k: 1 }, R: { welt: W3([[0, .22, -.5, .27], [a - .25, .22, -.5, .27], [a, .06, -.5, .33, 'sanft'], [e, .52, -.5, .5, 'sanft']]), k: 1 } }, emo: [[0, 'curious'], [a, 'determined'], [e + .1, 'curious']], look: [[0, .8, 0], [.35, -.7, 0], [a, 0, .6]], pitch: .15, lean: [[a, 2], [e, -3], [e + .3, 0]] }); band(k, F, hoch); t.davor(); W.regen(k, .3, { tiefe: 'vorn' });
  });

  // 18 NUR MAL GUCKEN: Klappen gehen auf, DU beugt sich mit schiefem Kopf darueber · Augen gross · Karton, Papierrascheln
  S([6, 'nur'], ST, f('s_sitz'), k => {
    k.weg([.9, 1, 'lin']); k.cam([[0, 950, 540, 1.06], [k.d, 950, 540, 1.1]]); k.hand(4, 1); k.sfx('karton', .08, .7, { dist: 2 }); sturm(k); const t = tuer(k);
    sitz(k, t, { mid: imSchoss(gl((k.t - .05) / .5)), arms: { L: [.1, .6, 'flach', 0, 'front'], R: [.1, .6, 'flach', 0, 'front'] }, greif: { L: { welt: W3([[0, -.08, -.5, .31], [.55, -.38, -.5, .34, 'sanft']]), k: 1 }, R: { welt: W3([[0, .08, -.5, .31], [.55, .46, -.5, .34, 'sanft']]), k: 1 } }, emo: [[0, 'curious'], [.45, 'surprised']], look: [0, .7], pitch: [[0, .1], [.5, .3]], tilt: [[0, 0], [.6, 9]], lean: [[0, 0], [.6, 7]] }); t.davor(); W.regen(k, .3, { tiefe: 'vorn' });
  });

  // Seidenpapier: weisse, duenne Lagen, die aus dem Karton stehen, flattern nach rechts
  P.reg('c16_seide', (c, o, t) => { const a = o.auf || 0; for (let i = 0; i < 6; i++) { const x = -68 + i * 25, h = 34 + 26 * rnd(i + 2), wi = (8 + 10 * a) * Math.sin(t * 9 + i * 1.3) + 10 + 16 * a, sp = (i - 2.5) * 13 * a; shape(c, k => { k.moveTo(x - 18, 6); k.lineTo(x - 10 + sp + wi * .5, -h * .7); k.lineTo(x + sp + wi, -h); k.lineTo(x + 16 + sp + wi * .6, -h * .6); k.lineTo(x + 24, 6); k.closePath(); }, i % 2 ? '#ffffff' : '#eaf0fb', { lw: 4.5, shW: 8 }); } });
  // 19 DRIN: offener Karton auf dem Schoss, Papier raschelt auseinander · beide Haende greifen hinein und heben den schwarzen Hut an der Krempe heraus · Gesicht dahinter: Staunen · bei „Krempe" ist er ganz zu sehen
  S([6, 'Drin'], ST, f('s_c_schoss'), k => {
    const a = k.w('schwarzer') - .1, b = k.w('Hut') + .1, h = k.t > a; k.weg([.3, .85, 'sanft']); k.hand(4, 1); k.sfx('papier', .1, .8, { dist: 1.5 }); k.sfx('papier', a, .5, { dist: 1.5 }); k.sfx('stoff', b, .4, { dist: 1.5 }); sturm(k); const t = tuer(k), z = mix(.1, .3, gl((k.t - a) / 1.0)), hs = mix(1.15, 1.5, gl((k.t - a) / .9)); uhrzeit.t = k.t;
    sitz(k, t, { mid: imSchoss(1, gl(k.t / .7)), front: (c, i) => { if (h) hutHaende(hs)(c, i); vorderwand(1)(c, i); }, arms: h ? { L: [.3, .4, 'fist', 0, 'front'], R: [.3, .4, 'fist', 0, 'front'] } : { L: [0, .6, 'relax', 0, 'front'], R: [0, .6, 'relax', 0, 'front'] }, greif: h ? greifHut([[0, z]], hs) : { L: { welt: [-.1, -.5, .2 - .03 * Math.sin(k.t * 9)], k: 1 }, R: { welt: [.12, -.5, .2 + .03 * Math.sin(k.t * 9)], k: 1 } }, emo: [[0, 'curious'], [a, 'surprised'], [b + .8, 'happy']], look: [[0, 0, .7], [a, 0, .6], [b + .4, 0, .2]], pitch: [[0, .3], [a, .3], [b + .4, .05]], lean: [[0, 6], [a, 6], [b, -2]] });
    t.davor(); W.regen(k, .3, { tiefe: 'vorn' });
  });

  // 20 AUFSETZEN und RUTSCHEN: Karton steht schon daneben, beide Haende heben den Hut ueber den Kopf, setzen ihn auf, lassen los, stolz eine Sekunde · bei „rutscht" faellt er bis auf die Nase (0,16 s), Haende bleiben in der Luft stehen · Nase und Mund bleiben sichtbar · Stoffplumps, dann nur Wind
  S([6, 'Krempe'], ST, f('s_c_schoss', { off: -.05 }), k => {
    const auf = .62, r = k.w('rutscht') + .12, u = clamp((k.t - r) / .17), tief = u * u, an = k.t >= auf; k.weg([.85, 1, 'lin']); k.cam([[0, 960, 540, 1], [r, 960, 500, 1.06], [k.l(7) - .12, 960, 480, 1.18]]); k.hand(3.5, .9); k.sfx('stoff', auf, .5, { dist: 1.5 }); k.sfx('landung', r + .16, .5, { dist: 1.5 }); k.sfx('stille', r + .2, 1, { dauer: 1.2 }); sturm(k); const t = tuer(k); paket(k, { offen: 1 });
      if (!an) sitz(k, t, { arms: { L: [.3, .2, 'fist', 0, 'front'], R: [.3, .2, 'fist', 0, 'front'] }, front: hutHaende(mix(1.5, 2.45, gl(k.t / .45)), 88 * gl(k.t / .45)), greif: greifHut([[0, .3], [.36, 1.08, 'sanft'], [.46, 1.1], [auf, .97, 'an']], mix(1.5, 2.6, gl(k.t / .4))), emo: 'happy', look: [0, -.5], pitch: -.1 });
    else sitz(k, t, { wer: 'duhut', sp: { hutTief: tief }, arms: [[auf, { L: [.62, -.42, 'open', 0, 'front'], R: [.62, -.42, 'open', 0, 'front'] }], [r - .35, 'lap'], [r + .02, { L: [.5, .3, 'open', 0, 'front'], R: [.5, .3, 'open', 0, 'front'] }]], emo: [[auf, 'smug'], [r + .02, 'surprised'], [r + .9, 'deadpan']], look: [0, 0], squash: [[r + .1, 0], [r + .2, .05], [r + .45, 0]] });
    t.davor(); W.regen(k, .3, { tiefe: 'vorn' });
  });
};
