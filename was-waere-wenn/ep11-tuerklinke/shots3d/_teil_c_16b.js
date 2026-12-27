// Kapitel 16 leuchtturm, Zeilen 7 bis 12 (Teil C). Sonntag, etwa 17:20, Ansicht s. DU sitzt auf der Schwelle, der offene Karton steht im Bild rechts daneben.
// Aufbau: unter dem Hut ist es dunkel · der Zettel · zweimal zurueck in die Wueste (dieselbe Fahrt t_c_bote), beim zweiten Mal faehrt die Kamera auf und man sieht dahinter DU ruetteln · DUs Gesicht.
// Nils sieht man nie, nur Beine, Haende und Hausschuhe (H.traegt).
const hilfe = (T, H, W) => {
  const { A } = H, { P, clamp, rnd, shape, line, poly, rr, ell, col, shade, INK } = T, D = Math.PI / 180, OB = -.38, X = { OB, NAH: { fahrt: 'e11_leuchtturm_s_c_nah' } };
  Object.assign(T.EMO, { c_auge: { eyes: 'open', brow: [14, 12], mouth: 'flat' }, c_falten: { eyes: 'open', brow: [2, 22], mouth: 'flat' }, c_feucht: { eyes: 'half', brow: [10, 28], mouth: 'flat' } });   // leise Gesichter fuer 16 und 17: der Mund bleibt gerade
  X.tuer = (k, o = {}) => k.tuer({ welt: [0, 0, 0], freistehend: false, farbe: 'leuchtturm', oeffnet: 'aussen', anschlag: 'links', ring: 1, klinke: 0, ...o });
  const wehen = (k, a) => ({ kopfteil: (c, vorn, i) => { if (!vorn) i.st.schwH = (i.st.schwH || 0) + a * (9 + 7 * W.wind(k)) + a * 2.5 * Math.sin(k.T * 17); } }); X.wehen = wehen;   // Haar im Wind wie in Teil a
  // Sitzbild wie in Teil a: eigene Beine, Uhr am linken Handgelenk. arms fehlt oder 'lap' = Haende ruhen auf den Knien. o.beinblick: Richtung der Beine, wenn sich nur der Oberkoerper dreht
  const Q = require('./_teil_c_16a').hilfe(T, H), mehr = (...f) => (c, i) => f.forEach(q => q && q(c, i)); X.uhram = Q.uhram; X.mehr = mehr; X.RUHE = { L: [.1, .7, 'relax', 0, 'front'], R: [.1, .7, 'relax', 0, 'front'] };
  X.knie = (k, d, o = {}) => ({ welt: Q.beine(k, o.x || 0, o.y === undefined ? -.5 : o.y, 'sitz', { blick: o.blick }).knie(d), k: o.k || 1 });
  X.sitz = (k, o = {}) => { const { wer, sp, arms, greif, front, beinblick, x = 0, y = -.5, ...r } = o, ruhe = !arms || arms === 'lap', p = { x, y, blick: beinblick }; return A(k, wer || 'duhut', [x, y], { blick: -90, legs: 'sitfloor', mid: Q.beine(k, x, y, 'sitz', { blick: beinblick }).mid, ...r, front: mehr(front, Q.uhram), arms: ruhe ? X.RUHE : arms, greif: ruhe ? { L: X.knie(k, -1, p), R: X.knie(k, 1, p), ...greif } : greif, sp: { aermel: 3, ...Q.SITZSP, ...(wer ? wehen(k, .8) : {}), ...(sp || {}) } }); };
  X.meer = (k, a = .3) => { W.meer(k, { sturm: 1 }); W.regen(k, a, { tiefe: 'hinten' }); };
  X.wetter = (k, a = .3) => W.regen(k, a, { tiefe: 'vorn' });
  X.HOCH = { L: [.62, -.62, 'griff', 0, 'front', undefined, .5], R: [.1, .7, 'relax', 0, 'front'] };       // rechte Hand an der Krempe
  X.HOCH2 = { L: [.78, -.86, 'griff', 0, 'front', undefined, .45], R: X.HOCH.R };
  X.REICH = { L: [.8, .3, 'stift', 0, 'front', undefined, .55], R: [-.1, .42, 'griff', 0, 'front', undefined, .5] };       // Stift hinhalten
  X.bote = (k, o) => A(k, 'bote', [3.9, -2.9, .03], { blick: 205, ...o });
  // Hut gross in beiden Haenden (wie hutHaende/greifHut in Teil a): s = Massstab (auf dem Kopf etwa 2,6, vor dem Bauch 1,9), hub = Einheiten ueber den Haenden
  X.hutHand = (s, hub = 0) => (c, i) => { const A = [i.aL.h, i.aR.h], x = (A[0][0] + A[1][0]) / 2, y = (A[0][1] + A[1][1]) / 2; c.save(); c.translate(x, y - 2 - hub); c.scale(s, s); P.draw(c, 'hut', {}, 0); c.restore(); for (const [h, d] of [[A[0], 1], [A[1], -1]]) for (let n = 0; n < 4; n++) shape(c, rr(h[0] + (d > 0 ? -16 : -30) + d * (n === 0 || n === 3 ? -3 : 3), h[1] - 34 + n * 15, 46, 17, 8), '#e9b48a', { lw: 6, sh: false }); };
  X.greifHut = ([x, y, z], s) => ({ L: { welt: [x - .17 * s, y, z], k: 1 }, R: { welt: [x + .17 * s, y, z], k: 1 } });
  X.FAUST = { L: [.3, .3, 'fist', 0, 'front'], R: [.3, .3, 'fist', 0, 'front'] };
  X.paketSand = (k, zettel) => k.prop(zettel ? 'c11_karton' : 'paket', { welt: [3.32, -2.3, .02], dreh: -20, offen: 0, zettel: false, u: .3, breit: .24 });
  X.duenen = k => H.wehen(k, [-4, 9], [-1, 7], 0, 60, { tempo: 1.6, blick: 1 });
  X.sand = k => H.wehen(k, [0, 7], [-5, -3.2], 0, 34, { tempo: 1.8, blick: 1 });

  // ---- Handschrift aus Strichen (keine Schreibschrift vorhanden): Buchstaben in 10 Einheiten Hoehe ----
  const G = { D: [7.6, [[.6, .2], [.4, 10]], [[-.9, .4], [3, .1], [6.2, 3], [5.6, 7.2], [2.4, 9.9], [-.6, 10]]], i: [2.8, [[.2, 4.2], [.1, 9], [1.2, 10]], [[.3, 1.4], [.5, 1.9]]], 7: [6.4, [[0, .7], [5, .3], [2, 10.2]], [[1.2, 5.2], [4.7, 4.8]]], ':': [2.8, [[.2, 4], [.4, 4.5]], [[.1, 8.6], [.3, 9.1]]], 5: [6.4, [[4.9, .1], [.9, .4], [.5, 4.4], [3.1, 3.9], [5, 6.2], [3.8, 9.4], [0, 9.6]]], 4: [6.6, [[2.7, 0], [0, 6.5], [5.6, 6.2]], [[4.2, 3.7], [3.8, 10.4]]],
    a: [6, [[4.4, 4.7], [2, 3.9], [.1, 6.6], [1.2, 9.8], [3.2, 9.2], [4.4, 4.8], [4.3, 9], [5.8, 9.9]]], n: [5.7, [[0, 4.2], [.2, 10]], [[.2, 6.4], [2.4, 4.1], [4, 5.2], [4, 9], [5.4, 9.9]]], g: [5.9, [[4.4, 4.7], [2, 3.9], [.1, 6.4], [1.2, 9.3], [3.2, 9], [4.4, 5], [4.2, 12.4], [2, 14.2], [0, 12.8]]], e: [5.2, [[.4, 7.3], [4, 6.3], [3.2, 4.1], [1.2, 4.3], [.1, 7.2], [1.7, 10], [4.8, 9]]], t: [4.1, [[1.7, .8], [1.4, 8.6], [3.4, 9.9]], [[-.1, 4.1], [3.8, 3.7]]], r: [4.3, [[0, 4.2], [.2, 10]], [[.2, 6.6], [1.8, 4.2], [3.8, 4.4]]], o: [5.3, [[2.4, 4], [.1, 6.7], [1.7, 9.9], [4.3, 8.3], [4, 5], [2.2, 4]]], f: [4.1, [[4.2, 1], [2.5, .4], [1.7, 3], [1.4, 12.4]], [[0, 4.7], [3.8, 4.2]]], ' ': [3.6], T: [6.6, [[-.4, .6], [6, .1]], [[2.9, .4], [2.5, 10.1]]], u: [5.6, [[0, 4.2], [.1, 8.6], [1.8, 10], [3.9, 8.2], [4.2, 4.2]], [[4.2, 4.2], [4.1, 8.8], [5.4, 9.9]]] };
  G['ä'] = [...G.a, [[1.4, 1.2], [1.5, 1.8]], [[3.6, 1], [3.7, 1.6]]]; G['ü'] = [...G.u, [[.9, 1.2], [1, 1.8]], [[3.3, 1], [3.4, 1.6]]];
  const strich = (c, p, w, f) => { c.beginPath(); c.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(...p[p.length - 1]); c.strokeStyle = col(f); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const schreib = (c, text, x, y, h, w, f = '#2b3a78') => { const s = h / 10; let q = x; [...text].forEach((b, i) => { const g = G[b], z = (rnd(i + text.length) - .5) * .5; for (const l of g.slice(1)) strich(c, l.map(p => [q + (p[0] - (p[1] - 10) * .12) * s, y + (p[1] + z) * s]), w, f); q += (g[0] + 1.1) * s; }); return q - x; };
  // Zettel, 54 x 46 Einheiten um den Ursprung, oben festgeklebt, die untere linke Ecke hebt sich. u 0..1 Ecke, gross: feine Einzelheiten
  X.papier = (c, u, t, gross) => { const wl = u * (Math.sin(t * 9) + .6 * Math.sin(t * 14.3 + 1)), ex = 27 - 5 * u - 2.4 * wl, ey = 23 - 9 * u - 4 * wl, rx = 27 - u * 1.2 - .5 * wl, sx = gross ? .42 : 1, blatt = p => { p.moveTo(-27, -23); p.lineTo(27, -23); p.quadraticCurveTo(27.6, -4, rx, 7); p.quadraticCurveTo(rx - 1, (7 + ey) / 2 + 2, ex, ey); p.quadraticCurveTo((ex + 2) / 2, 23.5 + u * .8, 4, 23); p.lineTo(-27, 23); p.closePath(); };
    c.save(); c.globalAlpha *= .3; c.translate(1.4, 2 + u * 1.8); c.scale(-1, 1); c.beginPath(); blatt(c); c.fillStyle = '#3a1c10'; c.fill(); c.restore(); c.save(); c.scale(-1, 1); shape(c, blatt, '#ffd84a', { lw: 4.6 * sx, sh: false });
    c.save(); c.beginPath(); blatt(c); c.clip(); const v = c.createLinearGradient(8, 4, 27, 23); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(.55, `rgba(255,246,190,${.6 * u})`); v.addColorStop(1, `rgba(150,90,10,${.35 * u + .08})`); c.fillStyle = v; c.fillRect(-30, -26, 60, 52); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-27, -23, 54, 5); c.restore();
    c.restore(); c.save();
    if (gross) { for (let i = 0; i < 90; i++) { c.globalAlpha = .1; c.fillStyle = i % 2 ? '#a86a10' : '#ffffff'; c.fillRect(-27 + rnd(i) * 54, -23 + rnd(i + 200) * 46, .3 + rnd(i + 9) * 1.6, .16); } c.globalAlpha = 1; for (const y of [-6.2, 5, 16]) line(c, [[-23, y], [22, y]], .28, 'rgba(150,95,20,.55)'); }
    c.translate(-22, 0); c.rotate(-.035); schreib(c, 'Di 7:54', .4, -16, 8.6, gross ? 1.35 : 1.9); schreib(c, 'angetroffen', .4, -2.6, 6, gross ? .9 : 1.25); schreib(c, 'trägt eine Tür', .2, 9.2, 5.35, gross ? .85 : 1.15); strich(c, [[24, 17.6], [34, 16.9], [44, 17.5]], gross ? .8 : 1.1, '#2b3a78'); c.restore(); };
  P.reg('c11_karton', (c, o, t) => { P.draw(c, 'paket', { dreh: o.dreh, offen: o.offen, trag: o.trag, zettel: false }, t); if (!o.trag) c.translate(0, -50); ecken(o.dreh, (x0, y0, ax, ay, bx, by) => c.transform(ax, ay, bx, by, x0, y0)); c.translate(180 * .74, 55); c.rotate(.07); X.papier(c, o.u, t); });
  const ecken = (w, f) => { const s = Math.sin(w * D), z = Math.cos(w * D), V = (l, y, v) => [l * z + v * s, y + (v * z - l * s) * .12], p = V(-90, -50, 80), q = V(90, -50, 80), r = V(-90, 50, 80); return f(p[0], p[1], (q[0] - p[0]) / 180, (q[1] - p[1]) / 180, (r[0] - p[0]) / 100, (r[1] - p[1]) / 100); };
  // offener Karton neben DU, Zettel zur Kamera. o.flatter: 0..1 (Schluesselbilder). Rueckgabe ecke = Bildpunkt der losen Ecke
  X.karton = (k, o = {}) => { const w = -14, u = o.flatter ? k.kf(o.flatter) : .6 + .4 * Math.max(0, W.wind(k)); k.prop('c11_karton', { welt: [.62, -.62], dreh: w, offen: 1, u, breit: .24 }); const p = k.p3(.62, -.62, 0), s = p.ppm / 400; const ort = (dl, dh) => ecken(w, (x, y, ax, ay, bx, by) => { const l = 180 * .74 + dl, h = 55 + dh; return [p.x + (x + ax * l + bx * h) * s, p.y + (y - 50 + ay * l + by * h) * s]; }); return { ecke: ort(-20, 16), innen: ort(-10, 8) }; };
  X.zettelgross = k => k.draw(c => { const t = k.t, u = .25 + .2 * Math.max(0, Math.sin(t * 1.9 + .6)); c.fillStyle = 'rgba(30,18,40,.32)'; c.fillRect(-100, -100, 2200, 1300); c.save(); c.translate(960 + Math.sin(t * .7) * 5, 545); c.rotate(-.045 + .008 * Math.sin(t * 2.3)); c.scale(20.5 + t * .35, 20.5 + t * .35);
    shape(c, rr(-60, -40, 130, 90, 1), '#c8935a', { lw: 1, sh: false }); for (let i = 0; i < 26; i++) line(c, [[-60, -39 + i * 3.4], [70, -39.4 + i * 3.4]], .35, i % 3 ? 'rgba(122,74,32,.16)' : 'rgba(255,230,190,.22)'); X.papier(c, u, t, 1); c.restore(); });

  // Aermel riesig: DUs rechter Unterarm quer durchs Bild (Hand rechts), der Zeigefinger der anderen Hand faehrt ueber die drei trockenen Farbstreifen. weg = Schluesselbilder 0 (rot, an der Hand) .. 1 (gelb)
  const HA = require('../../engine/haende.js'), haut = '#e9b48a';
  X.aermelnah = (k, weg, an) => k.draw(c => { const t = k.t, u = k.kf(weg), da = k.kf(an), f = '#3f6fc0', dk = shade(f, -.2); c.translate(960, 640 + 5 * Math.sin(t * 1.7)); c.rotate((-7 + .7 * Math.sin(t * 1.7 + 1)) * D);
    // Hand rechts, locker, Handruecken zu uns
    c.save(); c.translate(640, -4); c.rotate(-88 * D); c.scale(5.4, 5.4); HA.teile(c, HA.HAND.relax.r, 'KRMZPD', haut); c.restore();
    const arm = p => { p.moveTo(-1200, -205); p.bezierCurveTo(-700, -215, -100, -176, 470, -150); p.lineTo(478, 150); p.bezierCurveTo(-100, 186, -700, 222, -1200, 214); p.closePath(); }; shape(c, arm, f, { lw: 17, shW: 74 });
    c.save(); c.beginPath(); arm(c); c.clip(); c.lineCap = 'round'; for (const [x, y, l, b] of [[-760, -90, 170, 30], [-620, 60, 210, -34], [-20, 96, 170, 22], [330, -70, 90, 34], [340, 40, 110, -22], [-880, 130, 160, 20]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * .5, y + b, x + l, y + b * .2); c.strokeStyle = dk; c.lineWidth = 9; c.stroke(); c.beginPath(); c.moveTo(x + 6, y - 13); c.quadraticCurveTo(x + l * .5, y + b - 13, x + l, y + b * .2 - 12); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 8; c.stroke(); }
    c.globalAlpha = .1; for (let i = 0; i < 160; i++) line(c, [[-960 + i * 9.3, -230], [-985 + i * 9.3, 230]], 1.6, i % 2 ? '#ffffff' : '#10204a'); c.globalAlpha = 1; c.beginPath(); c.moveTo(-1100, -150); c.bezierCurveTo(-600, -160, -100, -126, 440, -104); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 26; c.stroke();
    // Farbe: mit dem Tuerrahmen gestreift, Raender ausgefranst, Laeufer nach unten, matt mit wenigen Glanzstellen
    [['#d23b2f', 210, 1], ['#3f9b57', 0, 2], ['#f0b92e', -215, 3]].forEach(([fa, x, n]) => { const L = [], Rr = []; for (let i = 0; i <= 12; i++) { const y = -215 + i * 36; L.push([x - 62 + (rnd(i + n * 30) - .5) * 30 + y * .06, y]); Rr.push([x + 62 + (rnd(i + n * 50) - .5) * 34 + y * .06, y]); } const p = [...L, ...Rr.reverse()]; c.beginPath(); c.moveTo(...p[0]); p.forEach((q, i) => { const r = p[(i + 1) % p.length]; c.quadraticCurveTo(q[0], q[1], (q[0] + r[0]) / 2, (q[1] + r[1]) / 2); }); c.closePath(); c.fillStyle = fa; c.fill(); c.strokeStyle = shade(fa, -.28); c.lineWidth = 7; c.stroke();
      for (let i = 0; i < 5; i++) { const q = x - 38 + i * 20 + rnd(i + n * 7) * 8; line(c, [[q, -150 + rnd(i + n) * 70], [q + 4, 40 + rnd(i + n * 3) * 110]], 4, shade(fa, i % 2 ? .22 : -.12)); } line(c, [[x - 30, -112], [x - 25, -30]], 11, 'rgba(255,255,255,.34)'); for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(x - 95 + rnd(i + n * 11) * 200, -110 + rnd(i + n * 13) * 230, 6 + 6 * rnd(i + n), 5 + 4 * rnd(i), 0, 0, 7); c.fillStyle = fa; c.fill(); } });
    c.restore(); c.beginPath(); arm(c); c.strokeStyle = INK; c.lineWidth = 17; c.lineJoin = 'round'; c.stroke(); shape(c, rr(452, -172, 92, 344, 30), dk, { lw: 16, shW: 26 }); for (const y of [-120, -70, -20, 30, 80, 125]) line(c, [[478, y], [518, y + 2]], 5, shade(f, -.4));
    // Zeigefinger von rechts oben, drueckt leicht auf, eigener Schatten
    const x = 205 - 420 * u, y = 0 + 26 * Math.sin(u * 7) - 520 * (1 - da), dreh = 34 + 5 * u; c.save(); c.globalAlpha = .28 * da; c.beginPath(); c.ellipse(x + 26, y + 34, 66, 34, .5, 0, 7); c.fillStyle = '#120a30'; c.fill(); c.restore();
    c.save(); c.translate(x, y); c.rotate(dreh * D); c.translate(-8 * 5.2, -58 * 5.2); shape(c, p => { p.moveTo(-105, -70); p.lineTo(-165, -1100); p.lineTo(235, -1100); p.lineTo(118, -62); p.closePath(); }, f, { lw: 17, shW: 50 }); shape(c, rr(-118, -112, 244, 84, 28), dk, { lw: 16, shW: 18 }); c.scale(5.2, 5.2); HA.teile(c, HA.HAND.point.r, 'DKRMZP', haut); c.restore(); });
  X.uhrbild = (k, h, m) => { const y = 760 * (1 - H.gl(k.t / .22)), zi = Math.sin(k.t * 43) * 5 + Math.sin(k.t * 61 + 1) * 4, f = '#3f6fc0';     // gleiches Bild wie die Uhr in Teil a
    X.uhrarm(k, zi, y); H.uhr(k, { at: [945 - zi, 555 + y + zi * .6, 400], s: 2.05, h, m, rot: 9 }); k.draw(c => { for (let n = 0; n < 16; n++) { const r = 5 + 9 * rnd(n + 3); shape(c, ell(1360 - rnd(n) * 1000, 440 + rnd(n + 8) * 230 + y, r, r * .85), '#dff0fa', { lw: 4, sh: false }); } }); };
  // linker Arm (ohne Farbstreifen): Aermel kommt von rechts, die Hand liegt links ausserhalb; das Armband liegt auf dem Handgelenk und hoert an seinem Rand auf
  X.uhrarm = (k, zi = 0, y = 0) => k.draw(c => { const f = '#3f6fc0'; c.translate(960 - zi, 560 + y + zi * .6); c.scale(-1, 1); c.rotate(-9 * D); shape(c, rr(120, -150, 1300, 300, 60), haut, { lw: 15, shW: 46 }); shape(c, rr(-1500, -205, 1290, 410, 50), f, { lw: 15, shW: 60 }); shape(c, rr(-300, -222, 110, 444, 34), shade(f, -.18), { lw: 14, shW: 20 }); shape(c, rr(-196, -150, 420, 300, 30), haut, { lw: 0.01, sh: false });
    c.save(); c.beginPath(); c.rect(-300, -150, 700, 300); c.clip(); shape(c, rr(-92, -190, 214, 380, 10), '#7a4a34', { lw: 14, shW: 34 }); for (const q of [-1, 1]) line(c, [[-58, q * 176], [-58, q * 60]], 4, '#a8714f'); c.restore(); line(c, [[-196, -150], [224, -150]], 15); line(c, [[-196, 150], [224, 150]], 15); });
  X.KEILDIR = 62;   // zum dicken Ende: Spitze des Dreiecks im Bild nach oben

  // ---- Blick unter den Hut: Gesicht in Riesengroesse, fast schwarz; darueber Filzkuppel mit Schweissband, unten die Krempe mit schwachem kaltem Rand ----
  X.unterHut = (k, o) => { const t = k.t, au = k.kf([[0, 0], [o.auf, 0], [o.auf + .5, 1, 'io']]);
    k.draw(c => { c.fillStyle = '#0d0a14'; c.fillRect(-200, -200, 2400, 1500); });
    k.actor('du', { at: [930, 2530, 1800], ruhig: true, dreh: 44, kopf: 0, strich: .8, talk: false, schatten: 0, emo: [[0, 'sleep'], [o.auf, 'c_falten']], look: o.blick, tilt: Math.sin(t * 1.6) * .5, noblink: k.t > o.auf - .3 ? 1 : 0, dy: Math.sin(t * 1.9) * 9 });
    k.draw(c => { c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createRadialGradient(1130, 620, 40, 1130, 620, 700); g.addColorStop(0, `rgb(${72 + 34 * au},${67 + 32 * au},${96 + 36 * au})`); g.addColorStop(.42, '#38324f'); g.addColorStop(1, '#0b0912'); c.fillStyle = g; c.fillRect(-200, -200, 2400, 1500); const g2 = c.createLinearGradient(1390, 0, 1600, 0); g2.addColorStop(0, '#ffffff'); g2.addColorStop(1, '#3a3648'); c.fillStyle = g2; c.fillRect(1390, -200, 900, 1500); c.restore();
      // Filz und Schweissband
      const bo = (x, y) => y - 250 * ((x - 960) / 1100) ** 2 * -1; c.beginPath(); c.moveTo(-200, -200); c.lineTo(2120, -200); c.lineTo(2120, bo(2120, 170)); for (let x = 2120; x >= -200; x -= 60) c.lineTo(x, bo(x, 170)); c.closePath(); c.fillStyle = '#171320'; c.fill(); c.save(); c.clip(); for (let i = 0; i < 700; i++) { const x = rnd(i) * 2100 - 80, y = rnd(i + 900) * 460 - 60, a = rnd(i + 400) * 6.3; c.globalAlpha = .1 + .16 * rnd(i + 31); c.strokeStyle = i % 3 ? '#3b3550' : '#07060b'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14, x + Math.cos(a + .8) * 30, y + Math.sin(a + .8) * 26); c.stroke(); } c.restore();
      c.lineCap = 'round'; for (const [d, w, f] of [[0, 74, '#2a1d1c'], [-30, 4, '#4a3530'], [36, 6, '#0a070c']]) { c.beginPath(); for (let x = -200; x <= 2120; x += 60) { const y = bo(x, 170) + d; x < -190 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = f; c.lineWidth = w; c.stroke(); } c.setLineDash([20, 17]); c.beginPath(); for (let x = -200; x <= 2120; x += 60) { const y = bo(x, 170) + 20; x < -190 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = '#59423a'; c.lineWidth = 3.5; c.stroke(); c.setLineDash([]);
      // Krempe unten
      const kr = x => 1010 + 60 * ((x - 960) / 1000) ** 2 * -1 + Math.sin(t * 1.9) * 3; c.beginPath(); c.moveTo(-200, 1300); for (let x = -200; x <= 2120; x += 60) c.lineTo(x, kr(x)); c.lineTo(2120, 1300); c.closePath(); c.fillStyle = '#08070d'; c.fill(); const v = c.createLinearGradient(0, 900, 0, 1015); v.addColorStop(0, 'rgba(120,140,190,0)'); v.addColorStop(1, 'rgba(120,140,190,.13)'); c.fillStyle = v; c.fillRect(-200, 880, 2400, 140); c.beginPath(); for (let x = -200; x <= 2120; x += 60) x < -190 ? c.moveTo(x, kr(x)) : c.lineTo(x, kr(x)); c.strokeStyle = 'rgba(140,160,205,.24)'; c.lineWidth = 5; c.stroke();
      for (const t0 of [.45, 2.9]) { const u = (t - t0) / 1.5; if (u < 0 || u > 1) continue; for (let i = 0; i < 5; i++) { const x = 1180 + i * 60 + u * 170, y = 900 - u * 120 + Math.sin(i * 2) * 40, r = 90 + 130 * u, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(170,185,220,${.1 * Math.sin(Math.PI * u)})`); g.addColorStop(1, 'rgba(170,185,220,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } } }); };
  return X;
};
module.exports = (S, T, H, C, W) => {
  const X = hilfe(T, H, W), { tuer, sitz, karton, wetter, NAH } = X, ZET = { fahrt: 'e11_leuchtturm_s_c_zettel' }, WUE = { fahrt: 'e11_wueste_t_c_bote', ...H.rueck };
  const sturm = (k, v = .55, d = 0) => { k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, v, { was: 'r_sturm', dumpf: d }); };

  // 7 Unter dem Hut: alles dunkel, oben Filz und Schweissband, unten ein schwacher kalter Rand · Atem · bei „dunkel" geht ein Auge auf, sucht links, rechts, unten am Rand: kein Spalt · 0,9 s halten · Sturm nur dumpf
  S(7, 'e11_leuchtturm_s', NAH, k => {
    const auf = k.w('dunkel') + .35, sp = k.w('Spalt'); k.weg([0, .1, 'lin']); k.hand(3, .7); k.schaerfe(.1, 14); k.mood('keine'); sturm(k, .4, .85); k.sfx('atem', .25, .7, { dist: 1 }); k.sfx('atem', 2.7, .6, { dist: 1 });
    X.unterHut(k, { auf, blick: [[0, 0, .2], [auf + .45, 0, .2], [auf + .6, -.75, .1], [sp - .35, -.75, .1], [sp - .2, .6, .05], [sp + .3, .6, .05], [sp + .45, .1, .85], [k.d, .1, .85]] });
  });

  // 8 DU schiebt mit der rechten Hand die Krempe hoch, blinzelt ins Licht, sieht neben sich auf den Karton · neu: das Gesicht kommt frei · Sturm wieder offen, Stoff
  S(8, 'e11_leuchtturm_s', NAH, k => {
    k.weg([.12, .3, 'lin']); k.hand(3, .8); sturm(k); k.sfx('stoff', .3, .5); X.meer(k); tuer(k); const u = [[0, 1], [.28, 1], [.8, -.08, 'io']];
    sitz(k, { sp: { hutTief: k.kf(u), hutSchief: k.kf([[.28, 0], [.8, -5]]) }, arms: [[0, X.HOCH], [1.0, X.RUHE]], greif: { L: { welt: [[0, -.31, -.62, .73], [.28, -.31, -.62, .73], [.8, -.31, -.62, 1.0, 'io'], [.95, -.31, -.62, 1.0], [1.4, ...X.knie(k, -1).welt, 'io']], k: 1 }, R: X.knie(k, 1) }, emo: [[0, 'neutral'], [.7, 'tired'], [1.0, 'neutral']], kopf: [[0, 0], [.85, 0], [1.25, 24]], look: [[0, 0, .1], [.8, 0, .1], [.92, .7, .55]], pitch: [[.9, 0], [1.3, .25]] }); karton(k); wetter(k);
  });

  // 9 Nah am Karton: der gelbe Zettel flattert an der losen Ecke, ein Finger faehrt hin und drueckt sie fest · DUs Knie links im Bild · neu: die Ecke liegt still, man sieht Schrift · Papier, Wind
  S([8, 'Zettel'], 'e11_leuchtturm_s', ZET, k => {
    const p = k.w('hast') - .05; k.weg([[0, 0], [.55, .06, 'lin'], [p, .85, 'io'], [k.d, .92, 'lin']]); k.hand(3, .8); k.sfx('papier', .15, .35, { dist: 1.5 }); k.sfx('papier', p, .5, { dist: 1 }); tuer(k);
    const E = karton(k, { flatter: [[0, 1], [p, 1], [p + .25, .12]] });
    sitz(k, { sp: { hutTief: X.OB }, blick: -72, beinblick: -82, arms: [[0, X.RUHE], [p - .95, { L: X.RUHE.L, R: [.55, .84, 'point', 0, 'front', undefined, .05] }]], greif: { L: X.knie(k, -1, { blick: -82 }), R: k.t < p - .45 ? X.knie(k, 1, { blick: -82, k: [[p - .95, 1], [p - .65, 0]] }) : { px: [E.innen[0] + 46, E.innen[1] - 78], k: [[p - .4, 0], [p, 1]] } }, emo: 'neutral', look: [.6, .8], pitch: .3 }); wetter(k, .2);
  });

  // 10 Zettel bildfuellend, Handschrift: „Di 7:54", darunter „angetroffen" unterstrichen · Daumen haelt die Ecke, das Papier zittert im Wind · Stimme des Boten · Musik kommt ganz leise
  S(9, 'e11_leuchtturm_s', ZET, k => {
    k.weg([.92, 1, 'lin']); k.hand(5, .9); k.schaerfe(.1, 14); k.mood('m_teppich'); k.sfx('papier', .3, .4, { dist: 1 }); X.zettelgross(k);
  });

  // 11 RUECKBLENDE Wueste, Dienstag: der Bote mit Klemmbrett, freundlich wie immer, vor ihm steht eine rote Tuer auf zwei Beinen in Hausschuhen · der Bote sieht an ihr hinunter bis zu den Schuhen und wieder hoch
  S([9, 'Empfänger'], 'e11_wueste_t', WUE, k => {
    k.weg([0, .1, 'lin']); k.hand(3, .8); k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, .7, { was: 'r_wueste' }); X.duenen(k);
    H.traegt(k, 'rot', [2.6, -2.6, 0], { blick: -8, legs: 'stand', sp: { hair: 'nilsflach' }, neig: k.kf([[0, 2], [1.9, 3.5]]) });
    X.paketSand(k); X.bote(k, { arms: { L: [.12, .8, 'relax'], R: [-.1, .42, 'griff', 0, 'front', undefined, .5] }, hold: { R: 'klemmbrett' }, emo: [[0, 'smile'], [.9, 'curious']], look: [[0, 0, 0], [.35, 0, 0], [.5, -.1, .9], [1.15, -.1, .9], [1.3, 0, 0]] }); X.sand(k);
  });

  // 12 DU: „Angetroffen? In der Wueste?" Stirn in Falten, Blick vom Zettel hoch ins Leere, beim Wort Wueste rutscht er zur Seite · neu: eine Braue geht hoch
  S(10, 'e11_leuchtturm_s', NAH, k => {
    const w = k.w('Wüste'); k.weg([.45, .62, 'lin']); k.hand(3, .8); sturm(k); X.meer(k); tuer(k);
    sitz(k, { sp: { hutTief: X.OB }, arms: 'lap', kopf: [[0, 24], [.9, 6]], pitch: [[0, .3], [.8, 0]], emo: [[0, 'neutral'], [.35, 'c_falten'], [w - .1, 'confused']], look: [[0, .5, .8], [.7, .5, .8], [.85, 0, 0], [w, 0, 0], [w + .15, -.6, -.2]], tilt: [[w, 0], [w + .4, 5]] }); karton(k); wetter(k);
  });

  // 13 RUECKBLENDE naeher: Tuer mit zwei Haenden links und rechts, Hausschuhe · der Bote haelt den Stift hin, sieht auf die linke Hand, auf die rechte Hand: keine frei · bei „Traegt" schreibt er es selbst auf · danach 1 s: die Tuer sackt, wird hochgeruckt
  S(11, 'e11_wueste_t', WUE, k => {
    const f = k.w('Hand'), tr = k.w('Trägt') - .1, e = k.we('Tür'); k.weg([[0, .17], [k.d, .27, 'lin']]); k.hand(3, .8); k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, .7, { was: 'r_wueste' }); k.sfx('stift', tr + .2, .6, { dist: 2.5, dauer: 1.1 }); k.sfx('holz', e + .55, .35, { dist: 3 }); k.sfx('schritte_sand', e + .6, .35, { dist: 3 }); X.duenen(k);
    H.traegt(k, 'rot', [2.6, -2.6, 0], { blick: -8, legs: 'stand', sp: { hair: 'nilsflach' }, neig: k.kf([[0, 2], [e, 5, 'lin'], [e + .5, 6], [e + .75, .5]]), dy: [[e + .3, 0], [e + .5, 7], [e + .7, -4], [e + 1, 0]] });
    X.paketSand(k); X.bote(k, { arms: [[0, { L: [.12, .8, 'relax'], R: [-.1, .42, 'griff', 0, 'front', undefined, .5] }], [.15, X.REICH], [tr, 'unterschreiben']], hold: { L: 'stift', R: 'klemmbrett' }, schreiben: [tr + .2, tr + 1.4], emo: [[0, 'smile'], [f - .3, 'curious'], [tr, 'neutral'], [e + .35, 'smile']], look: [[0, 0, 0], [.7, 0, 0], [.85, -.5, .3], [f, -.5, .3], [f + .15, .2, .35], [tr - .05, .2, .35], [tr + .1, 0, .9], [e + .25, 0, .9], [e + .4, 0, 0]], pitch: [[tr, 0], [tr + .3, .3], [e + .2, .3], [e + .5, 0]] }); X.sand(k);
  });

  // 14 Aufloesung im selben Bild: der Bote sieht ueber die Tuer hinweg, die Kamera zieht auf, hinten an der Huette steht DU mit dem Ruecken zu ihnen und ruettelt · bei „das da" zeigt der Bote mit dem Stift hin · Klinke klappert fern
  S(12, 'e11_wueste_t', WUE, k => {
    const d = k.w('Kind') - .15; k.weg([[0, .31], [k.w('sagt'), .34, 'lin'], [k.w('Kind') + .15, .98, 'io'], [k.d, 1, 'lin']]); k.hand(3, .8); k.sfx('hall', 0, 1, { was: 'aussen' }); k.sfx('raum', 0, .7, { was: 'r_wueste' }); X.duenen(k);
    const L = T.folge(T.ruetteln(.2, 1.1), T.ruetteln(1.7, k.d - 1.75)); k.tuer({ welt: [0, 0, .05], freistehend: false, farbe: 'huette', ring: 1, klinke: 1, lauf: L });
    H.du(k, 1, [-.08, -.5], { blick: 62, dx: k.t > 1.75 || k.t < 1.3 ? 3 * Math.sin(k.t * 24) : 0, arms: 'ruetteln', greif: { B: [.3, -.08, 1] }, ruetteln: [[.15, 0], [.25, 1], [1.3, 1], [1.4, 0], [1.65, 0], [1.75, 1], [9, 1]], emo: 'determined' });
    H.traegt(k, 'rot', [2.6, -2.6, 0], { blick: -8, legs: 'stand', sp: { hair: 'nilsflach' }, neig: k.kf([[0, 1], [k.d, 4.5, 'lin']]) });
    const es = k.w('Geben') - .1; X.paketSand(k, 1); X.bote(k, { arms: [[0, 'unterschreiben'], [es, { L: [.62, .72, 'point', 0, 'front', undefined, .3], R: [.1, .45, 'griff', 0, 'front', undefined, .5] }], [d, { L: [1.15, -.05, 'point', 0, 'front', undefined, .25], R: [.2, .82, 'griff', 0, 'front', undefined, .1] }]], greif: { L: { welt: [2.95, -2.75, 1.22], k: [[d, 0], [d + .35, 1]] } }, hold: k.t < es ? { L: 'stift', R: 'klemmbrett' } : { R: 'klemmbrett' }, schreiben: [-2, -1], kopf: [[0, 0], [d, 0], [d + .35, 14]], emo: [[0, 'smile'], [.4, 'curious'], [d + .3, 'smile']], look: [[0, 0, .1], [es, 0, .1], [es + .12, -.2, .9], [d - .05, -.2, .9], [d + .1, -.45, -.1], [k.d, -.45, -.1]], pitch: [[es, 0], [es + .25, .25], [d, .25], [d + .25, -.05], [d + .7, -.05], [d + .85, .2], [d + 1.05, 0]], lean: [[d, 0], [d + .35, 5]], noblink: k.t > d ? 1 : 0 }); X.sand(k);
  });

  // 15 Zurueck: DUs Gesicht unter der Krempe, 1,4 s und mehr. Erst gehen die Augen auf, dann, viel spaeter, der Mund · sonst nur Wind und Atem · sehr langsam heran
  S([12, 'rüttelt'], 'e11_leuchtturm_s', { ...NAH, off: .56 }, k => {
    k.weg([.72, .92, 'lin']); k.hand(2.5, .7); sturm(k, .45); k.sfx('atem', .95, .5, { dist: 1 }); X.meer(k); tuer(k);
    sitz(k, { sp: { hutTief: X.OB }, arms: 'lap', emo: [[0, 'neutral'], [.42, 'c_auge']], laute: [[0, 'zu'], [1.05, 'zu'], [1.35, 'o', .4], [2.6, 'o', .4]], look: [[0, -.5, .2], [.38, -.5, .2], [.5, 0, 0], [k.d, 0, 0]], pitch: [[0, .12], [.6, 0]], noblink: 1, squash: [[.95, 0], [1.3, -.02], [1.7, 0]] }); karton(k); wetter(k);
  });
};
module.exports.hilfe = hilfe;
