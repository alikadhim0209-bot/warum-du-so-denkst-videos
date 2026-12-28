// Teil E (26 hochgucken, 28 sommersprossen): Figuren, Licht und das grosse Bild am Himmel. Kamerafahrten: sets/fahrten/maisnacht.py, Ansicht c.
//   module.exports = (S, X) => { const E = require('./_teil_e')(X), { fa } = E;
//   S(3, 'maisnacht_a', fa('totale'), k => { k.weg([0, .6, 'lin']); k.hand(3); E.hinten(k, 1); const d = E.du(k, {...}), p = E.kniet(k, {...}); E.vorn(k, 1); });
// Reihenfolge je Bild: E.hinten (Licht, Himmel, Lampen) -> Figuren -> E.vorn (Staub, Falter).
// E.hinten(k, hell, o)   hell 0..1 (Zahl oder Keyframes): wie stark das Gedankenbild ueber DU leuchtet. 1 = Kapitel 26, 0 = nur noch die Lampen. Faerbt Kulisse UND Figuren. o.kegel: 0 = ohne Lichtkegel
// E.du(k, o)             DU sitzt links auf dem Boden (Ort 'du'), schaut zu Papa. o wie k.actor
// E.steht(k, o) E.kniet(k, o) E.sitzt(k, o)   Papa rechts. o.tief = Schirm (E.ZU = Augen ganz weg, 0 normal, -.25 hochgeschoben), Zahl oder Keyframes
// E.himmelbild(k, o)     Papa ohne Gesicht, davor ein Kind mit Zeichnung, gross am Himmel, leuchtend. o: { davor: 1 = ohne Verdeckung, m (Hoehe in Metern, Standard 17), welt [x, y, z] der Fuesse, a, papa: {...}, kind: {...} }. Rueckgabe { x, y, ppm }
// E.schein(k, fig, a)    Licht des Bildes von oben auf einem Gesicht (kuehl, weich)
module.exports = X => {
  const H = require('./_h')(X), { P, shape, line, ell, rr, poly, smooth, rnd, clamp, INK, Look } = X, { createCanvas } = require('@napi-rs/canvas'), { wert, mix, gl } = H, E = { ...H, H };
  E.fa = (id, o = {}) => ({ fahrt: 'maisnacht_e_' + id, ...o });
  E.ZU = 1.12; E.DU = [-.95, -2.9, 0]; E.PAPA = [.35, -2.65, 0]; E.NEBEN = [-.12, -2.95, 0];

  // ---------- Licht ----------
  const tiefe = k => { const q = k.q3; if (!q || !q.tiefe) return null; q.tiefe(); return q.z; };
  const frei = (k, p, Z = tiefe(k)) => { if (!Z) return true; if (p.x < 0 || p.y < 0 || p.x >= 1920 || p.y >= 1080) return true; return Z[(p.y | 0) * 1920 + (p.x | 0)] > p.z * .97; };
  E.frei = frei;
  E.hinten = (k, hell = 1, o = {}) => { const h = clamp(wert(k, hell)) * (1 + .012 * Math.sin(k.T * 2.3) + .008 * Math.sin(k.T * 5.1)), f = [mix(.40, 1, h), mix(.42, 1, h), mix(.60, 1, h)], A = [mix(.62, .97, h), mix(.60, .99, h), mix(.72, 1, h)];
    if (h < .995) k.draw(c => { c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgb(${f.map(v => Math.round(255 * clamp(v))).join()})`; c.fillRect(-60, -60, 2040, 1200); });
    Look.amb = A.map(v => clamp(v)); k.hell = h;
    k.draw(c => { for (let i = 0; i < 26; i++) { const u = .5 + .5 * Math.sin(k.T * (1.1 + 2 * rnd(i)) + i * 2.4), p = k.p3(-60 + 120 * rnd(i + 40), 110, 14 + 70 * rnd(i + 80)); if (p.z < 20 || !frei(k, p)) continue; c.globalAlpha = .15 + .75 * u * u; c.fillStyle = '#e8eeff'; c.beginPath(); c.arc(p.x, p.y, 1.3 + 1.5 * rnd(i + 9), 0, 7); c.fill(); } }); // Sterne funkeln
    if (o.kegel === 0) return; const L = []; [0, 1, 2, 3, 4, 5].forEach(i => { const p = k.p3('lampe' + i); if (p.z < .5 || p.x < -200 || p.x > 2120 || p.y < -200 || p.y > 1280 || ![[0, 0], [-.05, 0], [.05, 0], [0, .05]].some(([u, v]) => frei(k, { x: p.x + u * p.ppm, y: p.y + v * p.ppm, z: p.z * .96 }))) return; const s = [-1, -.45, .45, 1, -1, 1][i], g = p.ppm / 180; L.push([p.x, p.y, p.x + s * 330 * g, p.y + (i < 4 ? 640 : 380) * g, (i < 4 ? 190 : 130) * g, .5 + .4 * (1 - h)]); });
    if (L.length) H.kegel(k, L, .26, 62 * Math.min(2.2, k.p3('lampe0').ppm / 180)); };
  // Staub im Licht, Falter an den Lampen: es lebt immer etwas, auch wenn alle still sind
  E.vorn = (k, o = {}) => { const Z = tiefe(k), K = k.q3.kam; k.draw(c => {
    for (let i = 0; i < 70; i++) { const t = k.T * .16 + rnd(i) * 9, x = K[0] + K[9] * 3 + (rnd(i + 5) - .5) * 5 + .25 * Math.sin(t * 2 + i), y = K[1] + K[10] * 3 + (rnd(i + 15) - .5) * 4, z = ((rnd(i + 25) * 3.2 + t * .35) % 3.2) + .05, p = k.p3(x, y, z); if (p.z < .5 || !frei(k, p, Z)) continue; c.globalAlpha = (.10 + .28 * rnd(i + 3)) * (.6 + .4 * Math.sin(t * 7 + i)); c.fillStyle = '#fff2cf'; c.beginPath(); c.arc(p.x, p.y, clamp(p.ppm * .0045, 1, 4), 0, 7); c.fill(); }
    for (let i = 0; i < 9; i++) { const l = k.p3('lampe' + (i % 6)), t = k.T * (2.2 + rnd(i)) + i * 3, r = (.18 + .3 * rnd(i + 2)) * l.ppm, x = l.x + Math.cos(t) * r + Math.sin(t * 2.7) * r * .4, y = l.y + Math.sin(t * 1.3) * r * .7, f = Math.abs(Math.sin(k.T * 26 + i)); if (l.z < 1 || !frei(k, { x: l.x, y: l.y, z: l.z * .96 }, Z)) continue; c.globalAlpha = .85; c.fillStyle = '#fff6da'; const s = clamp(l.ppm * .022, 2, 7); c.beginPath(); c.ellipse(x - s * .6, y, s * (.3 + .7 * f), s * .7, .5, 0, 7); c.ellipse(x + s * .6, y, s * (.3 + .7 * f), s * .7, -.5, 0, 7); c.fill(); } }); };
  // Licht des Bildes von oben auf Haar und Stirn
  E.schein = (k, a, st = .3, f = '205,226,255') => k.draw(c => { c.globalCompositeOperation = 'screen'; H.schein(c, a.head[0], a.head[1] - a.r * .9, a.r * 1.9, f, wert(k, st)); });

  // ---------- Figuren ----------
  const RAND = [-.007, .014, '#ffe9b8', .42];
  E.du = (k, o = {}) => k.actor('du', { welt: E.DU, zu: [.35, -3.2], ruhig: true, legs: 'sitboden', lean: -5, licht: RAND, arms: { L: [.60, -.16, 'stuetz', 0, 'back', undefined, undefined, [.3, .2, -.6]], R: [.12, .40, 'relax', 0, 'front', undefined, .46, [.8, .5, -.2]] }, emo: 'worried', look: [.8, -.2], ...o });
  const papa = (k, o) => H.papa(k, { tief: E.ZU, licht: RAND, arms: 'down', emo: 'neutral', ...o, sp: { sole: '#8a7458', ...(o.sp || {}) } }); // erdige Sohle: die weisse leuchtete neben dem Knie
  E.steht = (k, o = {}) => papa(k, { welt: E.PAPA, zu: [-.95, -3.2], pitch: .15, look: [-.4, 1], ...o });
  E.kniet = (k, o = {}) => papa(k, { welt: E.PAPA, zu: [-.95, -3.2], legs: 'kneel', arms: { L: [.10, .62, 'relax', 0, 'front', undefined, .4], R: [.16, .80, 'relax'] }, pitch: .15, look: [-.5, .9], ...o });
  E.sitzt = (k, o = {}) => papa(k, { welt: E.NEBEN, zu: [-.3, -6], legs: 'sitboden', tief: -.18, arms: { L: [.10, .52, 'relax', 0, 'front', undefined, .46], R: [.55, -.16, 'stuetz', 0, 'back', undefined, undefined, [.3, .2, -.6]] }, emo: 'touched', ...o });

  // Der Schirm dreht mit dem Kopf: E.mitSchirm(k, E.kniet, {...}). H.papa kennt den Winkel bei zu/blick nicht, darum wird die Figur einmal probeweise gerechnet
  E.mitSchirm = (k, f, o) => { const kk = Object.create(k); kk.ctx = createCanvas(8, 8).getContext('2d'); kk.q3 = Object.create(k.q3, { tiefe: { value: null } }); kk.rec = null; return f(k, { ...o, mdreh: f(kk, o).dreh + wert(k, o.kopf, 0) }); };

  // ---------- Zeichnung und grosses Bild ----------
  P.reg('e_zeichnung', c => { shape(c, rr(-150, -190, 300, 380, 12), '#fff7dc', { lw: 20, sh: false }); // Kinderbild: Mann mit gruener Muetze und sehr grossen braunen Schuhen
    shape(c, ell(0, -78, 40, 40), '#f2c49a', { lw: 9, sh: false }); shape(c, g => { g.moveTo(-46, -92); g.bezierCurveTo(-44, -150, 44, -150, 46, -92); g.closePath(); }, '#3f8a4e', { lw: 9, sh: false }); line(c, [[-70, -92], [48, -92]], 14, '#357544'); line(c, [[0, -36], [0, 56]], 30, '#2f5f7a'); line(c, [[-62, -6], [0, -20], [62, -6]], 12, '#2f5f7a'); line(c, [[-8, 54], [-40, 116]], 16, '#2f5f7a'); line(c, [[8, 54], [40, 116]], 16, '#2f5f7a'); for (const d of [-1, 1]) shape(c, ell(d * 66, 136, 58, 28), '#6b3f28', { lw: 10, sh: false }); });
  let tafel = null, sil = null, rand = null;
  E.himmelbild = (k, o = {}) => { const m = o.m || 17, w = o.welt || [-1.2, 20, 13.5], F = k.p3(...w), ppm = F.ppm * m / 1.85, a0 = wert(k, o.a, 1), t = k.T; if (a0 < .01) return { x: F.x, y: F.y, ppm }; const q = F.ppm * m;
    if (!tafel) { tafel = createCanvas(1920, 1080); sil = createCanvas(1920, 1080); rand = createCanvas(1920, 1080); } const g = tafel.getContext('2d'), s = sil.getContext('2d'), r = rand.getContext('2d'), alt = k.ctx, amb = Look.amb, q3 = k.q3; for (const c of [g, s, r]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, 1920, 1080); }
    const wie = Math.sin(t * .9) * q * .006, Y = F.y + wie; Look.amb = null; k.ctx = g;
    const p = H.papa(k, { at: [F.x + q * .12, Y, ppm], sp: { hat: undefined }, dreh: -20, tief: 1.12, pitch: .15, look: [0, 1], emo: 'neutral', arms: 'down', shadow: false, strich: .8, licht: undefined, talk: false, ...(o.papa || {}) });
    const z = k.actor('du4', { at: [F.x - q * .34, Y, ppm], ruhig: true, dreh: 42, emo: 'happy', look: [.7, -.7], arms: { L: [-.35, .05, 'open', 0, 'front', undefined, .5], R: [.62, -.12, 'open', 0, 'front', undefined, .4] }, shadow: false, talk: false, ...(o.kind || {}) });
    const zx = (z.handL[0] + z.handR[0]) / 2 + q * .012, zy = (z.handL[1] + z.handR[1]) / 2 + q * .01; k.prop('e_zeichnung', { at: [zx, zy, 400 * q * .00052], rot: 4 * Math.sin(t * 1.3), s: 1 });
    for (const [h, d] of [[z.handL, -1], [z.handR, 1]]) shape(g, ell(h[0], h[1], q * .017, q * .014), '#f2c49a', { lw: Math.max(1.5, q * .003), sh: false });
    k.ctx = alt; Look.amb = amb; s.drawImage(tafel, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#ffffff'; s.fillRect(0, 0, 1920, 1080); const b = clamp(q * .012, 2, 13); for (let i = 0; i < 20; i++) r.drawImage(sil, Math.cos(i / 20 * 6.283) * b, Math.sin(i / 20 * 6.283) * b);
    r.drawImage(tafel, 0, 0); r.globalCompositeOperation = 'source-atop'; r.fillStyle = 'rgba(225,238,255,.16)'; r.fillRect(0, 0, 1920, 1080); // selbst leuchtend: etwas aufgehellt
    k.draw(c => { H.schein(c, F.x, Y - q * .5, q * 1.25, '205,226,255', .55 * a0); }); const Z = o.davor ? null : tiefe(k); if (Z) { const im = r.getImageData(0, 0, 1920, 1080), d = im.data; for (let i = 0; i < Z.length; i++) if (d[i * 4 + 3] && Z[i] < F.z) d[i * 4 + 3] = 0; r.putImageData(im, 0, 0); }
    k.draw(c => { c.globalAlpha = a0; c.drawImage(rand, 0, 0); }); return { x: F.x, y: Y, ppm, q, papa: p, kind: z, zeichnung: [zx, zy] }; };
  return E;
};
