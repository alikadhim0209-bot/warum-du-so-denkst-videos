// Requisiten Teil E (Kapitel 20-24). 400 Einheiten = 1 m. Kein Kapitel: der Lader sucht nur Dateien namens <nn>_<kapitel>.js.
// Einbinden am Anfang der Kapiteldatei:
//   module.exports = (S, T) => { const { P } = T, H = require('./_requisiten_e')(P, T); ... k.prop('e4e_dachs', { welt: [x, y] }) ... }
// Mehrfach einbinden ist erlaubt. Zahlen duerfen Keyframes sein. NICHT hier: Gloeckchen/Klinke/Birne (_d_teile.js), Tassen/Koffer/Stuhl (_petersen.js), Muellauto (sets/).
//
// NAME               OPTIONEN (Vorgabe)                                                              URSPRUNG
// e4e_scherben       u 0 heile Tasse am Boden .. 1 liegt (1), farbe ('#4a86d8'), kaffee (1)          Boden, Aufschlagpunkt
// e4e_heft           offen 0..1 (0), seite (0), blaettern (0; 0..1 = ein Blatt, 0..12 = zwoelf)      Mitte
// e4e_decke          art 'liegend' | 'getragen' | 'schultern', farbe, farbe2, muster 'karo'|'streifen'|'glatt', falten 0..1 (.6), dreh (nur schultern)
//                                                                       liegend: Boden Mitte; getragen: Mitte des Stapels; schultern: Hals
// e4e_matratze       art 'liegend' | 'hochkant', muster 'streifen'|'punkte'|'blumen'|'karo', farbe, farbe2, delle 0..1       Boden Mitte
// e4e_zeitung        offen 0|1 (1), seite 'wetter'|'titel' ('wetter'), stapel n (Buendel)            Mitte; Buendel: Boden Mitte
// e4e_plan           neu 0|1 (0), tage [['Montag','Kalle'], ...], name ('Du')                        Mitte
// e4e_gipsbein       (auch e4e_gips) schlinge 0|1 (1), seil Laenge (330), kissen 0|1 (0), winkel Grad (14), wackel 0..1 Zehen, hose Farbe
//                                                                       Huefte; Bein zeigt nach rechts (flip: links)
// e4e_naehzeug       ziel [x,y] Fadenende (-90,70), faden Farbe, rolle 0|1 (0)                       Mitte der Nadel (Fingergriff), Spitze rechts oben
// e4e_wecker         zeit ('3:12'), klingelt 0..1 (0), farbe                                         Unterkante Mitte
// e4e_dachs          art 'aufrecht' (1,9 m) | 'steht' (vier Pfoten, 1,6 m lang), look [x,y] -1..1, lid 0..1 (.5), kopf Grad (0), nick -1..1 (0), arme 'gefaltet'|'haengend'|'gruss'
//                                                                       Boden Mitte; 'steht' schaut nach rechts, Gesicht zur Kamera; blinzelt selbst (noblink:1 = nie)
// e4e_rasenmaeher    an 0|1 (0), wheel Radwinkel (0), farbe                                          Boden Mitte; faehrt nach rechts, Griff links oben (-292,-392)
// e4e_kaffeekanne    dampf 0|1 (0), farbe                                                            Unterkante Mitte, Tuelle rechts
// e4e_kopfkissen     farbe, muster 'streifen'|'punkte'|'glatt', delle 0..1 (0)                       Unterkante Mitte
// e4e_gluehschein    r Einheiten (300), rgb ('255,205,120'), a (.6)  additiv                         Mitte. In der Welt besser H.schein (siehe unten)
// e4e_leuchtturmbild licht 0..1 (1)                                                                  Mitte
//
// HELFER (Rueckgabe von require(...)(P, T)):
// H.bademantel(farbe, { hose, streifen, puschen, ...sp })  sp mit Bademantel, Guertel und Puschen:  k.actor('n1', { sp: H.bademantel('#c94f6d') })
// H.schlafanzug(farbe, farbe2, sp) / H.nachthemd(farbe, sp)  weitere Nachtkleidung (sp)
// H.nachbar(name)                    feste Nachtkleidung je Figur (mama, papa, zoellner, kalle, marquardt, timo, n1..n8), in allen Kapiteln gleich
// H.nachtgesicht({ ...st })          Spiel-Optionen fuer muede Leute: { emo:'tired', ruhig:true, ... }:  k.actor(n, { ...H.nachtgesicht(), sp: H.nachbar(n) })
// H.umhang(farbe, farbe2)            Decke um die Schultern als Haken:  k.actor('du14n', { front: H.umhang('#d9674a') })
// H.schein(k, [x,y,z], { r Meter (.8), rgb, a })  additiver Lichtkreis an einem Weltpunkt (nach den Figuren aufrufen)
const RIG = require('../../engine/rig');
const NACHT = { mama: ['b', '#e58aa5'], papa: ['b', '#4f78b8'], zoellner: ['b', '#3f8f7b'], kalle: ['s', '#ffb066', '#ffe0b8'], marquardt: ['b', '#c98ad0'], timo: ['s', '#8ec96a', '#e6f5d2'], n1: ['b', '#d9674a'], n2: ['b', '#7a6bc4'], n3: ['s', '#8fc4e6', '#e4f3fc'], n4: ['b', '#e0a83c'], n5: ['b', '#5aa7a0'], n6: ['s', '#e6a0b4', '#fbe6ec'], n7: ['b', '#8c5f4a'], n8: ['b', '#6d8f4e'] };
module.exports = (P, T = {}) => {
  const { shape, line, rr, ell, poly, smooth, tube, col, INK, Look } = { ...RIG, ...T }, shade = RIG.shade;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, def = (v, d) => v === undefined ? d : v, D = Math.PI / 180;
  const txt = (c, s, x, y, g, f = INK, font = 'Baloo', al = 'left', max) => { c.save(); c.translate(x, y); c.scale(.1, .1); c.font = `${g * 10}px ${font}`; c.textAlign = al; c.fillStyle = col(f); c.strokeStyle = c.fillStyle; c.lineJoin = 'round'; c.lineWidth = g * .22; for (const m of ['strokeText', 'fillText']) max ? c[m](s, 0, 0, max * 10) : c[m](s, 0, 0); c.restore(); }; // zehnfach gross gesetzt: bleibt in Nahaufnahmen sauber
  const punkt = (c, x, y, r, f, r2) => { c.beginPath(); c.ellipse(x, y, r, r2 || r, 0, 0, 7); c.fillStyle = col(f); c.fill(); };
  const voll = (c, path, f) => { c.beginPath(); path(c); c.fillStyle = col(f); c.fill(); };
  const innen = (c, path, fn) => { c.save(); c.beginPath(); path(c); c.clip(); fn(); c.restore(); };
  const rand = (c, path, lw = 9) => { c.beginPath(); path(c); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col(INK); c.lineWidth = lw * Look.strich; c.stroke(); };
  const band = (c, p, b, i, f) => { line(c, p, b); line(c, p, i, f); }; // Strich mit Kontur

  // ---------- Zerbrochene Kaffeetasse ----------
  P.reg('e4e_scherben', (c, o) => {
    const u = cl(def(o.u, 1)), f = o.farbe || '#4a86d8', w = '#fff6e6', aus = 1 - Math.pow(1 - u, 2.4);
    if (u <= 0) { c.translate(0, -32); return P.draw(c, 'cup', { color: f }); }
    if (def(o.kaffee, 1)) { const g = .25 + .75 * aus, pf = smooth([[-128, 2], [-96, -17], [-44, -14], [-8, -25], [48, -19], [92, -22], [136, -4], [112, 13], [58, 13], [22, 25], [-34, 18], [-84, 21]].map(([x, y]) => [x * g, y * g]));
      shape(c, pf, '#6b3b22', { lw: 7, shW: 12 }); innen(c, pf, () => { line(c, [[-70 * g, -5 * g], [-30 * g, -11 * g], [6 * g, -11 * g]], 5, 'rgba(255,230,200,.55)'); line(c, [[52 * g, -8 * g], [70 * g, -9 * g], [88 * g, -7 * g]], 4, 'rgba(255,230,200,.45)'); });
      for (const [x, y, r] of [[-166, 6, 10], [170, 9, 8], [150, -20, 6], [-138, -22, 6]]) shape(c, ell(x * aus, y * aus, r * 1.5 * g, r * .75 * g), '#6b3b22', { lw: 5, sh: false });
      if (u < .8) for (let i = 0; i < 9; i++) { const a = -Math.PI * (.1 + .1 * i), q = u / .8, v = 120 + (i * 47 % 70); shape(c, ell(Math.cos(a) * v * q * 1.3, Math.sin(a) * v * q * 1.5 + 190 * q * q, 7 + i % 3 * 2, 9 + i % 3 * 2), '#6b3b22', { lw: 5, sh: false }); } }
    const T0 = [ // [Ende x, y, Drehung, Flughoehe, Form, innen?]
      [-104, -8, -200, 90, [[-20, -20], [6, -24], [22, -6], [12, 16], [-14, 14]], 0], [96, -12, 260, 120, [[-22, -14], [4, -22], [24, -8], [14, 14], [-12, 18]], 1], [44, -16, 150, 150, [[-18, -14], [16, -18], [20, 8], [-2, 18]], 0],
      [-58, 10, -320, 70, [[-14, -10], [10, -14], [16, 6], [-6, 14]], 1], [70, 16, 400, 60, [[-12, -8], [10, -10], [12, 8], [-8, 10]], 0], [-20, 16, 210, 105, [[-10, -8], [9, -9], [7, 9], [-9, 7]], 1]];
    const flug = (x, y, r, h, fn) => { c.save(); c.translate(x * aus, mix(-34, y, aus) - h * 4 * u * (1 - u)); c.rotate(r * aus * D); fn(); c.restore(); };
    flug(134, 2, 380, 100, () => { c.beginPath(); c.arc(0, 0, 14, -2, 1.9); c.lineCap = 'round'; c.strokeStyle = col(INK); c.lineWidth = 11 + 12 * Look.strich; c.stroke(); c.strokeStyle = col(f); c.lineWidth = 10; c.stroke(); }); // Henkel
    for (const [x, y, r, h, p, i] of T0.slice(0, 3)) flug(x, y, r, h, () => { shape(c, poly(p), i ? w : f, { lw: 6, shW: 8 }); if (!i) line(c, [p[0], p[1]], 5, w); });
    flug(-6, -14, 8, 26, () => { shape(c, k => { k.moveTo(-31, -4); k.lineTo(-20, -15); k.lineTo(-9, -2); k.lineTo(5, -22); k.lineTo(15, -7); k.lineTo(32, -20); k.lineTo(27, 18); k.quadraticCurveTo(0, 27, -27, 18); k.closePath(); }, f, { lw: 7, shW: 12 }); line(c, [[-20, -6], [-9, 6], [5, -13], [15, 2], [27, -9]], 4, w); }); // Boden bleibt stehen
    for (const [x, y, r, h, p, i] of T0.slice(3)) flug(x, y, r, h, () => shape(c, poly(p), i ? w : f, { lw: 6, shW: 6 }));
  });

  // ---------- Heft (Nachtwache-Buch) ----------
  const TINTE = ['#2f3f9e', '#1f1a4a', '#7a2f5a', '#2f6b52', '#a33a2e'];
  const seiteMalen = (c, w, h, n) => { // Papier 0..w, -h/2..h/2
    voll(c, rr(0, -h / 2, w, h, 3), '#fdf3d8'); punkt(c, w * (.3 + n * .37 % .5), h * (n % 2 ? .26 : -.2), 13, 'rgba(176,120,60,.12)'); line(c, [[15, -h / 2 + 2], [15, h / 2 - 2]], 1.4, 'rgba(226,80,90,.5)');
    for (let i = 0; i < 12; i++) { const y = -h / 2 + 18 + i * 11.6, s = (n * 12 + i) >> 1; line(c, [[3, y + 2.4], [w - 3, y + 2.4]], .9, 'rgba(70,100,180,.32)'); c.save(); c.translate(19 + (s * 7 % 3), y); c.rotate(((s * 13 % 5) - 2) * .006); txt(c, i % 2 ? '3:50 geht heim' : '3:12 geht zu Petersen', 0, 0, 9.6, TINTE[(s * 3 + (s >> 2)) % 5], 'Baloo', 'left', w - 26); c.restore(); } };
  P.reg('e4e_heft', (c, o) => {
    const u = cl(def(o.offen, 0)), W = 118, h = 164, f = '#a8433a', bl = Math.max(0, o.blaettern || 0), vor = Math.floor(bl), br = bl - vor, n = (o.seite || 0) + vor, q = Math.cos(u * Math.PI);
    c.translate(-W / 2 * (1 - u), 0);
    const deckel = (x0, x1, r = 7) => rr(Math.min(x0, x1), -h / 2, Math.abs(x1 - x0), h, r);
    shape(c, deckel(-4, W + 4, 9), shade(f, -.25), { lw: 8, shW: 12 }); // Rueckdeckel
    const block = (d, dick) => { for (let i = 3; i >= 0; i--) { c.save(); c.scale(d, 1); shape(c, rr(0, -h / 2 + 5, W - 3 + (i * dick) * .55 - (i * 5 % 3), h - 9 + i * dick * .5, 3), i % 2 ? '#e6d5ab' : '#f6e8c6', { lw: 4, sh: false }); c.restore(); } };
    block(1, 5);
    if (u > .02) { const seiteR = n * 2 + 1; c.save(); c.beginPath(); c.rect(0, -h / 2, W, h); c.clip(); seiteMalen(c, W - 4, h - 9, br > .001 ? seiteR + 2 : seiteR); c.restore(); }
    if (q < 0) { c.save(); c.scale(-q, 1); shape(c, rr(-W - 4, -h / 2, W + 4, h, 9), shade(f, -.25), { lw: 8, sh: false }); block(-1, 4); c.save(); c.translate(-W + 4, 0); seiteMalen(c, W - 4, h - 9, n * 2); c.restore(); c.restore(); }
    if (u > .5) { // Falz und Eselsohren
      const g = c.createLinearGradient(-26, 0, 26, 0); g.addColorStop(0, 'rgba(90,40,60,0)'); g.addColorStop(.5, 'rgba(90,40,60,.38)'); g.addColorStop(1, 'rgba(90,40,60,0)'); c.fillStyle = g; c.fillRect(-26, -h / 2 + 5, 52, h - 9);
      if (br > .001) { const a = br * Math.PI, x = Math.cos(a) * (W - 4), hub = Math.sin(a) * 26, zeig = br < .5, bi = Math.sin(a) * 14, blatt = k => { k.moveTo(0, -h / 2 + 5); k.quadraticCurveTo(x * .5 + bi, -h / 2 + 5 - hub * 1.1, x, -h / 2 + 5 - hub); k.lineTo(x, h / 2 - 5 - hub * .5); k.quadraticCurveTo(x * .5 + bi, h / 2 - 5 - hub * .75, 0, h / 2 - 5); k.closePath(); };
        shape(c, blatt, '#fdf3d8', { lw: 5, shW: 8 }); if (Math.abs(x) > 14) innen(c, blatt, () => { c.save(); if (zeig) c.scale(x / (W - 4), 1); else c.translate(x, 0), c.scale(-x / (W - 4), 1); c.translate(0, -hub * .6); seiteMalen(c, W - 4, h - 9, zeig ? n * 2 + 1 : n * 2 + 2); c.restore(); }); rand(c, blatt, 5); }
      else { voll(c, poly([[W - 18, h / 2 - 5], [W - 5, h / 2 - 18], [W - 5, h / 2 - 5]]), '#dcc997'); shape(c, k => { k.moveTo(W - 18, h / 2 - 5); k.lineTo(W - 5, h / 2 - 18); k.lineTo(W - 15, h / 2 - 18); k.quadraticCurveTo(W - 18, h / 2 - 18, W - 18, h / 2 - 15); k.closePath(); }, '#f3e4bd', { lw: 4, sh: false }); } }
    if (q > 0) { c.save(); c.scale(q, 1); shape(c, rr(0, -h / 2, W + 4, h, 9), f, { lw: 8, shW: 18 }); const dk = shade(f, -.32);
      innen(c, rr(0, -h / 2, W + 4, h, 9), () => { c.fillStyle = col(dk); c.fillRect(0, -h / 2, 20, h); for (const [x, y, r] of [[W + 4, -h / 2, 17], [W + 4, h / 2, 21]]) { voll(c, ell(x, y, r), '#e2b89a'); } for (const p of [[[34, 62], [52, 50], [70, 56]], [[88, -66], [96, -52], [92, -40]], [[30, -20], [38, -4], [34, 10]]]) line(c, p, 2.5, 'rgba(255,225,200,.45)'); c.beginPath(); c.arc(82, 46, 17, 0, 7); c.strokeStyle = col('rgba(70,30,20,.4)'); c.lineWidth = 3.5; c.stroke(); }); // Kaffeering
      line(c, [[20, -h / 2 + 4], [20, h / 2 - 4]], 4); c.save(); c.translate(70, -30); c.rotate(-.035); shape(c, rr(-38, -23, 76, 46, 4), '#fff3d6', { lw: 5, shW: 6 }); txt(c, 'NACHTS', 0, -2, 18, INK, 'Lilita', 'center'); txt(c, '22 – 6 Uhr', 0, 14, 11, '#a33a2e', 'Baloo', 'center'); c.restore(); rand(c, rr(0, -h / 2, W + 4, h, 9), 8); c.restore(); }
  });

  // ---------- Stoff ----------
  const stoff = (c, o, x0, y0, x1, y1, m = def(o.muster, 'karo')) => { const f2 = o.farbe2 || '#ffe0a8'; // Muster in eine Flaeche (vorher clip)
    if (m === 'karo') { for (let x = x0 + 22; x < x1; x += 62) { c.fillStyle = col('rgba(255,255,255,.26)'); c.fillRect(x, y0, 20, y1 - y0); line(c, [[x + 38, y0], [x + 38, y1]], 4, f2); } for (let y = y0 + 16; y < y1; y += 62) { c.fillStyle = col('rgba(60,20,100,.16)'); c.fillRect(x0, y, x1 - x0, 20); line(c, [[x0, y + 38], [x1, y + 38]], 4, f2); } }
    if (m === 'streifen') for (let x = x0 + 16; x < x1; x += 44) { c.fillStyle = col(f2); c.fillRect(x, y0, 17, y1 - y0); }
    if (m === 'punkte') for (let y = y0 + 14, i = 0; y < y1; y += 30, i++) for (let x = x0 + (i % 2 ? 34 : 12); x < x1; x += 44) punkt(c, x, y, 7, f2);
    if (m === 'blumen') for (let y = y0 + 22, i = 0; y < y1; y += 42, i++) for (let x = x0 + (i % 2 ? 58 : 22); x < x1; x += 72) { for (let j = 0; j < 5; j++) punkt(c, x + Math.cos(j * 1.257) * 8, y + Math.sin(j * 1.257) * 8, 6, f2); punkt(c, x, y, 5, '#ffd23e'); } };
  P.reg('e4e_decke', (c, o) => {
    const a = o.art || 'liegend', f = o.farbe || '#d9674a', fa = cl(def(o.falten, .6)), dk = shade(f, -.3);
    if (a === 'getragen') { // drei Lagen, sauber gefaltet
      for (let i = 2; i >= 0; i--) { const y = -44 + i * 36, w = 108 - (i === 1 ? 4 : 0), p = rr(-w, y, w * 2, 40, 19); shape(c, p, i % 2 ? shade(f, .1) : f, { lw: 0, shW: 14 }); innen(c, p, () => stoff(c, o, -110, y - 8, 110, y + 44)); rand(c, p, 8); line(c, [[-w + 22, y + 21], [0, y + 23 + fa * 4], [w - 34, y + 20]], 4, dk); }
      for (let i = 0; i < 9; i++) line(c, [[-96 + i * 24, 66], [-97 + i * 24 + (i % 2) * 4, 80]], 7), line(c, [[-96 + i * 24, 64], [-97 + i * 24 + (i % 2) * 4, 79]], 3, o.farbe2 || '#ffe0a8'); return; }
    if (a === 'schultern') { const w = (o.breite || 146) * .5, z = Math.cos((o.dreh || 0) * D), s = Math.sin((o.dreh || 0) * D), B = w * mix(1.5, 1.18, s * s), L = o.lang || 250, offen = z > .15 ? 30 * z : 0, m = s * w * .62, wer = x => x + s * 6;
      const teil = p => { shape(c, p, f, { lw: 0, shW: 24 }); innen(c, p, () => stoff(c, o, -B - 40, -30, B + 40, L + 30)); rand(c, p, 9); };
      if (!offen) teil(smooth([[-w * .5, -14], [w * .5, -14], [B * .96, 34], [B * 1.12, L * .6], [B * 1.05, L], [B * .4, L + 12], [-B * .3, L + 4], [-B * 1.05, L + 6], [-B * 1.12, L * .6], [-B * .96, 34]]));
      else for (const d of s > 0 ? [1, -1] : [-1, 1]) teil(k => { k.moveTo(m * .6 + d * 4, 22); k.quadraticCurveTo(d * w * .3, -20, d * w * .62, -14); k.quadraticCurveTo(d * B * .98, 6, d * B * 1.04, L * .4); k.quadraticCurveTo(d * B * 1.16, L * .8, d * B * 1.04, L); k.quadraticCurveTo(d * B * .7, L + 18, m + d * offen, L + 2); k.quadraticCurveTo(m + d * offen * .4, L * .5, m * .6 + d * 4, 22); k.closePath(); });
      for (const d of [-1, 1]) line(c, [[wer(d * B * .7), 60], [wer(d * B * .82), L * .5], [wer(d * B * .74), L * .86]], 5, dk); return; }
    const w = 300, top = [[-w, -34], [-w * .8, -84], [-w * .45, -112], [-w * .1, -104], [w * .16, -140], [w * .34, -136], [w * .56, -92], [w * .86, -88], [w, -40]], p = k => { smooth(top, false)(k); k.lineTo(w + 12, -6); for (let i = 0; i < 6; i++) { const x = w + 12 - i * (2 * w + 24) / 6, n = x - (2 * w + 24) / 6; k.quadraticCurveTo((x + n) / 2, i % 2 ? -12 - fa * 8 : 12, n, -4); } k.closePath(); }; // ueber einem Liegenden: Knie rechts
    shape(c, p, f, { lw: 0, shW: 40 }); innen(c, p, () => { c.save(); c.transform(1, 0, -.18, 1, 0, 0); stoff(c, o, -w - 60, -170, w + 60, 20); c.restore(); }); rand(c, p, 9);
    const F = [[[-216, -76], [-200, -40], [-222, -14]], [[-60, -92], [-84, -56], [-62, -18]], [[52, -112], [78, -70], [50, -20]], [[122, -116], [150, -70], [140, -24]], [[222, -78], [212, -44], [232, -16]]]; for (let i = 0; i < Math.round(fa * 5); i++) line(c, F[i], 6, dk);
  });
  P.reg('e4e_matratze', (c, o) => {
    const f = o.farbe || '#eef3ff', q = { ...o, muster: o.muster || 'streifen', farbe2: o.farbe2 || '#8fb0e6' }, d = cl(o.delle || 0);
    if (o.art === 'hochkant') { const p = rr(-172, -760, 330, 752, 44), s = rr(-150, -768, 344, 756, 46); shape(c, s, shade(f, -.16), { lw: 9, shW: 20 }); shape(c, p, f, { lw: 0, shW: 40 }); innen(c, p, () => stoff(c, q, -172, -760, 160, 0)); rand(c, p, 9); for (let y = 0; y < 5; y++) for (const x of [-92, 78]) shape(c, ell(x, -660 + y * 140, 9), '#ffffff', { lw: 5, sh: false }); band(c, [[186, -440], [212, -400], [186, -360]], 18, 8, q.farbe2); return; }
    const oben = k => { k.moveTo(-352, -172); k.quadraticCurveTo(0, -172 + d * 34, 372, -172); k.quadraticCurveTo(398, -168, 396, -148); k.lineTo(384, -82); k.quadraticCurveTo(0, -78 + d * 40, -384, -82); k.lineTo(-376, -150); k.quadraticCurveTo(-374, -170, -352, -172); k.closePath(); }, vorn = k => { k.moveTo(-384, -92); k.quadraticCurveTo(0, -84 + d * 40, 386, -92); k.quadraticCurveTo(402, -50, 382, -6); k.quadraticCurveTo(0, 4, -380, -6); k.quadraticCurveTo(-402, -50, -384, -92); k.closePath(); };
    shape(c, oben, f, { lw: 0, shW: 26 }); innen(c, oben, () => { c.save(); c.transform(1, 0, -.1, 1, -14, 0); stoff(c, q, -430, -176, 430, -70); c.restore(); }); rand(c, oben); for (const [x, y] of [[-230, -138], [-70, -132], [90, -132], [250, -138], [-150, -106], [10, -100], [170, -106]]) shape(c, ell(x, y + d * 14, 11, 6), '#ffffff', { lw: 5, sh: false });
    shape(c, vorn, shade(f, -.1), { lw: 0, shW: 24 }); innen(c, vorn, () => stoff(c, q, -410, -100, 410, 10)); rand(c, vorn); line(c, [[-378, -22], [0, -14], [378, -22]], 5, shade(q.farbe2, -.25)); band(c, [[-240, -52], [-200, -34 ], [-160, -52]], 18, 8, q.farbe2);
  });
  P.reg('e4e_kopfkissen', (c, o) => { const d = cl(o.delle || 0), p = k => { k.moveTo(-118, -128); k.quadraticCurveTo(0, -136 + d * 62, 118, -128); k.quadraticCurveTo(104, -64, 122, -4); k.quadraticCurveTo(0, 10, -122, -4); k.quadraticCurveTo(-104, -64, -118, -128); k.closePath(); }; shape(c, p, o.farbe || '#ffffff', { lw: 0, shW: 30 }); innen(c, p, () => stoff(c, { farbe2: o.farbe2 || '#a9c8f0' }, -124, -140, 124, 10, def(o.muster, 'streifen'))); rand(c, p); for (const q of [[[-104, -116], [-84, -98], [-78, -80]], [[104, -116], [86, -100], [80, -84]], [[-106, -16], [-88, -30], [-72, -34]], [[106, -16], [90, -30], [76, -32]]]) line(c, q, 5, 'rgba(42,20,104,.45)'); });

  // ---------- Zeitung ----------
  const spalte = (c, x, y, w, n) => { for (let i = 0; i < n; i++) line(c, [[x, y + i * 8], [x + w * (i === n - 1 ? .55 : 1 - (i * 7 % 3) * .05), y + i * 8]], 2.6, 'rgba(42,20,104,.42)'); };
  const wetter = (c, x, y, w, h) => { txt(c, 'WETTER', x + 8, y + 26, w > 130 ? 20 : 18, INK, 'Lilita'); txt(c, '14. März', x + w - 8, y + 25, w > 130 ? 15 : 11.5, '#c4303f', 'Baloo', 'right'); line(c, [[x + 8, y + 33], [x + w - 8, y + 33]], 3.5);
    const F = rr(x + 8, y + 41, w - 16, 84, 6); shape(c, F, '#bcd6ee', { lw: 5, sh: false }); const X = x + w / 2, Y = y + 72; for (let i = 0; i < 6; i++) { const a = X - 38 + i * 15, b = Y + 21 + (i % 2) * 6; band(c, [[a, b], [a - 5, b + 13]], 8.5, 4.5, '#3f8fe0'); } shape(c, k => { k.moveTo(X - 34, Y + 15); k.bezierCurveTo(X - 62, Y + 15, X - 58, Y - 16, X - 33, Y - 12); k.bezierCurveTo(X - 28, Y - 36, X + 10, Y - 36, X + 14, Y - 15); k.bezierCurveTo(X + 40, Y - 24, X + 58, Y + 14, X + 32, Y + 15); k.closePath(); }, '#8e9ab8', { lw: 5.5, shW: 10 });
    txt(c, 'Morgen Regen', X, y + 146, 17.5, INK, 'Lilita', 'center', w - 16); spalte(c, x + 10, y + 158, (w - 28) / 2, Math.max(1, Math.floor((h - 166) / 8))); spalte(c, X + 5, y + 158, (w - 28) / 2, Math.max(1, Math.floor((h - 166) / 8))); };
  const titel = (c, x, y, w, h) => { txt(c, 'TAGBLATT', x + w / 2, y + 29, 29, INK, 'Lilita', 'center', w - 14); line(c, [[x + 8, y + 36], [x + w - 8, y + 36]], 3.5); txt(c, 'DACHS GESICHTET?', x + w / 2, y + 55, 15, '#c4303f', 'Lilita', 'center', w - 16); shape(c, rr(x + 9, y + 63, w - 18, 60, 4), '#cfe0c0', { lw: 4.5, sh: false }); innen(c, rr(x + 9, y + 63, w - 18, 60, 4), () => { voll(c, ell(x + w / 2, y + 128, w * .6, 26), '#7da868'); voll(c, smooth([[x + w * .36, y + 108], [x + w * .44, y + 90], [x + w * .6, y + 90], [x + w * .68, y + 108]]), '#5a5574'); }); spalte(c, x + 10, y + 134, (w - 28) / 2, Math.floor((h - 140) / 8)); spalte(c, x + w / 2 + 5, y + 134, (w - 28) / 2, Math.floor((h - 140) / 8)); };
  const anzeigen = (c, x, y, w, h) => { txt(c, 'ANZEIGEN', x + 9, y + 24, 19, INK, 'Lilita'); line(c, [[x + 8, y + 33], [x + w - 8, y + 33]], 3.5); for (let i = 0; i < 4; i++) { const X = x + 9 + (i % 2) * (w - 14) / 2, Y = y + 42 + (i >> 1) * 74, b = (w - 26) / 2; shape(c, rr(X, Y, b, 66, 3), i === 1 ? '#ffe9a8' : '#fbf6ea', { lw: 3.5, sh: false }); if (i === 1) { txt(c, 'PFERD', X + b / 2, Y + 25, 15, '#c4303f', 'Lilita', 'center', b - 8); txt(c, 'zu verkaufen', X + b / 2, Y + 41, 9, INK, 'Baloo', 'center', b - 6); spalte(c, X + 7, Y + 51, b - 14, 2); } else spalte(c, X + 7, Y + 12, b - 14, 6); } };
  P.reg('e4e_zeitung', (c, o) => {
    const g = '#f1ecdf';
    if (o.stapel) { const n = Math.round(o.stapel); for (let i = 0; i < n; i++) { const y = -i * 17, v = (i * 37 % 7) - 3; shape(c, rr(-92 + v, y - 19, 184, 19, 7), i % 3 === 1 ? '#e2dccb' : g, { lw: 6, sh: false }); line(c, [[-78 + v, y - 9], [70 + v, y - 9]], 2.5, 'rgba(42,20,104,.35)'); } const H0 = -n * 17 - 2; shape(c, poly([[-92, H0], [-70, H0 - 32], [104, H0 - 32], [92, H0]]), g, { lw: 6, shW: 8 }); txt(c, 'TAGBLATT', 8, H0 - 9, 24, INK, 'Lilita', 'center'); for (const x of [-40, 40]) band(c, [[x, -2], [x, H0], [x + 12, H0 - 30]].slice(0, 2), 10, 4.5, '#c98a3a'); return; }
    if (!def(o.offen, 1)) { shape(c, rr(-64, -86, 128, 172, 5), g, { lw: 7, shW: 14 }); c.save(); c.translate(-62, -84); (o.seite === 'titel' ? titel : wetter)(c, 0, 0, 124, 168); c.restore(); line(c, [[-60, 78], [0, 82], [60, 78]], 3, 'rgba(42,20,104,.35)'); return; }
    const w = 156, h = 208, blatt = d => k => { k.moveTo(0, -h / 2 + 8); k.quadraticCurveTo(d * w * .5, -h / 2 - 8, d * w, -h / 2); k.lineTo(d * (w + 3), h / 2 - 4); k.quadraticCurveTo(d * w * .5, h / 2 - 10, 0, h / 2 + 6); k.closePath(); };
    for (const d of [-1, 1]) { c.save(); c.translate(d * 5, 5); shape(c, blatt(d), '#ddd6c4', { lw: 6, sh: false }); c.restore(); } for (const d of [-1, 1]) shape(c, blatt(d), g, { lw: 7, shW: 14 });
    if (o.seite === 'titel') { c.save(); c.transform(1, .03, 0, 1, 0, 0); anzeigen(c, -w + 4, -h / 2 + 6, w - 10, h - 14); c.restore(); c.save(); c.transform(1, -.03, 0, 1, 0, 0); titel(c, 6, -h / 2 + 6, w - 10, h - 14); c.restore(); } else { c.save(); c.transform(1, .03, 0, 1, 0, 0); wetter(c, -w + 4, -h / 2 + 6, w - 10, h - 14); c.restore(); c.save(); c.transform(1, -.03, 0, 1, 0, 0); anzeigen(c, 6, -h / 2 + 6, w - 10, h - 14); c.restore(); }
    line(c, [[0, -h / 2 + 10], [0, h / 2 + 4]], 4, 'rgba(42,20,104,.5)');
  });

  // ---------- Wochenplan ----------
  P.reg('e4e_plan', (c, o) => {
    const neu = o.neu, w = 226, h = 296, tage = Array.isArray(o.tage) ? o.tage : [['Montag', 'Kalle'], ['Dienstag', 'Marquardt'], ['Mittwoch', 'Zöllner'], ['Donnerstag', 'Petersen'], ['Freitag', 'Mama'], ['Samstag', 'Timo'], ['Sonntag', 'Papa']];
    const p = neu ? rr(-w / 2, -h / 2, w, h, 6) : k => { k.moveTo(-w / 2, -h / 2); k.lineTo(w / 2, -h / 2 + 3); k.lineTo(w / 2 - 2, h / 2 - 30); k.lineTo(w / 2 - 30, h / 2); k.lineTo(-w / 2 + 4, h / 2 - 2); k.closePath(); };
    shape(c, p, neu ? '#ffffff' : '#f6e7bf', { lw: 8, shW: 16 });
    if (!neu) { innen(c, p, () => { voll(c, ell(-70, 118, 40, 26), 'rgba(170,110,50,.13)'); line(c, [[-w / 2, 8], [w / 2, 4]], 3, 'rgba(120,80,40,.25)'); }); shape(c, poly([[w / 2 - 2, h / 2 - 30], [w / 2 - 30, h / 2], [w / 2 - 28, h / 2 - 27]]), '#e0cb96', { lw: 5, sh: false });
      txt(c, 'PLAN', -92, -98, 40, INK, 'Lilita'); txt(c, '22 – 6 Uhr', 96, -100, 21, '#c4303f', 'Baloo', 'right'); line(c, [[-94, -88], [94, -88]], 5); const st = Math.min(33, 224 / tage.length); tage.forEach(([a, b], i) => { const y = -60 + i * st; txt(c, a, -95, y, 17.5, INK, 'Baloo', 'left', 100); txt(c, b, 13, y, 20.5, TINTE[i % 5], 'Lilita', 'left', 84); if (i < tage.length - 1) line(c, [[-94, y + 9], [94, y + 9]], 2.5, 'rgba(42,20,104,.3)'); }); line(c, [[5, -80], [5, -64 + st * (tage.length - 1) + 8]], 2.5, 'rgba(42,20,104,.3)');
    } else { txt(c, 'PLAN', 0, -84, 44, INK, 'Lilita', 'center'); line(c, [[-88, -70], [88, -70]], 5); txt(c, tage.length === 1 ? tage[0][0] : 'Donnerstag', 0, -8, 38, INK, 'Baloo', 'center', 196); txt(c, tage.length === 1 ? tage[0][1] : o.name || 'Du', 0, 88, 92, '#e2563a', 'Lilita', 'center', 196); line(c, [[-50, 106], [0, 114], [54, 102]], 7, '#e2563a'); }
    for (const x of [-w / 2 + 18, w / 2 - 18]) { shape(c, ell(x, -h / 2 + 15, 9), neu ? '#4db4ff' : '#c9ccd8', { lw: 6, shW: 5 }); }
  });

  // ---------- Gipsbein ----------
  const gips = (c, o, t) => {
    const a = -def(o.winkel, 14) * D, wk = o.wackel || 0, haut = o.haut || '#e2a67f', L = 356, wo = (x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    if (def(o.kissen, 0)) { const [x, y] = wo(250, 0); c.save(); c.translate(x, y + 146); c.scale(1.15, 1); P.draw(c, 'e4e_kopfkissen', { delle: .75, muster: 'glatt', farbe: '#dbe8fb' }); c.restore(); }
    c.save(); c.rotate(a); tube(c, [-6, 0], [30, 0], [64, 0], 72, o.hose || '#cfe0f5');
    for (let i = 0; i < 5; i++) { const y = -132 + i * 14.5, r = [15, 11, 10, 9, 8][i], q = Math.sin(t * 5 + i * .5) * 3 * wk; void y; shape(c, ell(L + 24 - i * 15.5, -124 + (i ? 3 : -2) + i * 1.5 + q, r * .85, r * 1.25), haut, { lw: 6, shW: 6 }); }
    const g = k => { k.moveTo(48, -46); k.quadraticCurveTo(160, -52, L - 52, -42); k.quadraticCurveTo(L - 46, -84, L - 46, -112); k.quadraticCurveTo(L - 4, -128, L + 40, -112); k.quadraticCurveTo(L + 52, -40, L + 40, 14); k.quadraticCurveTo(L + 30, 48, L - 14, 48); k.quadraticCurveTo(170, 54, 48, 48); k.quadraticCurveTo(38, 0, 48, -46); k.closePath(); };
    shape(c, g, '#f7f8ff', { lw: 0, shW: 34 });
    innen(c, g, () => { for (const x of [104, 176, 244]) line(c, [[x, -56], [x + 13, 0], [x - 2, 60]], 3, 'rgba(90,90,160,.2)'); line(c, [[L - 52, -78], [L, -70], [L + 48, -80]], 3, 'rgba(90,90,160,.2)');
      c.save(); c.translate(103, 8); c.rotate(-.3); shape(c, smooth([[-46, 6], [-38, -14], [-6, -20], [30, -16], [47, 2], [36, 13], [6, 6], [-24, 14]]), '#5fae3f', { lw: 5, shW: 9 }); for (const [x, y] of [[-30, -4], [22, -8], [35, 2]]) punkt(c, x, y, 2.4, '#d6f0a8'); for (const x of [-10, 4]) { punkt(c, x, -9, 4.2, '#ffffff'); punkt(c, x + .6, -8.4, 2, INK); } line(c, [[-9, 0], [-3, 1], [4, -1]], 2.6); c.restore(); // die Gurke
      c.save(); c.translate(68, -26); c.rotate(-.03); txt(c, 'Gute Besserung!', 0, 0, 17, '#c4303f', 'Lilita'); c.restore(); c.save(); c.translate(160, 4); c.rotate(-.1); txt(c, 'Kalle', 0, 0, 23, '#e2762a', 'Lilita'); c.restore(); c.save(); c.translate(162, 34); c.rotate(.05); txt(c, 'Zöllner', 0, 0, 16, '#2f6b52', 'Baloo'); c.restore(); c.save(); c.translate(206, -20); c.rotate(-.06); txt(c, 'Timo', 0, 0, 17, '#2f3f9e', 'Baloo'); c.restore(); c.save(); c.translate(L - 34, 20); c.scale(.32, .32); shape(c, k => { k.moveTo(0, 40); k.bezierCurveTo(-78, -10, -40, -60, 0, -25); k.bezierCurveTo(40, -60, 78, -10, 0, 40); }, '#ff5d86', { lw: 13, sh: false }); c.restore(); txt(c, 'Mama', L - 18, 25, 17, '#a03a78', 'Baloo'); c.save(); c.translate(L + 4, -38); c.rotate(.06); txt(c, '2×3', 0, 0, 25, '#2f3f9e', 'Lilita', 'center'); txt(c, '= ?', 0, 24, 21, '#2f3f9e', 'Lilita', 'center'); c.restore(); });
    rand(c, g, 9); shape(c, rr(38, -50, 24, 101, 11), '#ffffff', { lw: 7, shW: 8 }); shape(c, rr(L - 52, -121, 98, 20, 10), '#ffffff', { lw: 6, shW: 6 }); c.restore();
    if (def(o.schlinge, 1)) { const S = def(o.seil, 330), [x, y] = wo(273, 0), h = 56; for (const d of [-1, 1]) band(c, [[x + d * 18, y - h + 4], [x, y - h - 74]], 11, 5, '#dfe4ee'); band(c, [[x, y - h - 74], [x, y - h - S]], 11, 5, '#dfe4ee'); shape(c, ell(x, y - h - 74, 11), '#8b93ad', { lw: 6, sh: false }); c.save(); c.translate(x, y); c.rotate(a); const b = k => { k.moveTo(-21, -58); k.lineTo(21, -58); k.quadraticCurveTo(29, 0, 21, 58); k.quadraticCurveTo(0, 66, -21, 58); k.quadraticCurveTo(-13, 0, -21, -58); k.closePath(); }; shape(c, b, '#7fb4e0', { lw: 7, shW: 10 }); c.restore(); }
  };
  P.reg('e4e_gipsbein', gips); P.reg('e4e_gips', gips);

  // ---------- Naehzeug ----------
  P.reg('e4e_naehzeug', (c, o, t) => { const z = o.ziel || [-90, 70], f = o.faden || '#e2263c', e = [-31, 22];
    if (o.rolle) { c.save(); c.translate(z[0], z[1]); shape(c, rr(-21, -26, 42, 52, 6), f, { lw: 6, shW: 10 }); for (let i = 0; i < 5; i++) line(c, [[-17, -15 + i * 8], [17, -18 + i * 8]], 2.5, shade(f, -.3)); for (const y of [-32, 24]) shape(c, rr(-28, y, 56, 12, 5), '#e2b06a', { lw: 6, sh: false }); c.restore(); }
    const w = Math.sin(t * 1.6) * 4, p = [[e[0], e[1]], [e[0] - 34, e[1] + 50 + w], [z[0] + (o.rolle ? 18 : 0), z[1]]]; line(c, p, 7); line(c, p, 3.4, f);
    c.save(); c.rotate(-35.4 * D); shape(c, k => { k.moveTo(46, 0); k.quadraticCurveTo(0, -5.5, -34, -5.5); k.quadraticCurveTo(-46, -5, -46, 0); k.quadraticCurveTo(-46, 5, -34, 5.5); k.quadraticCurveTo(0, 5.5, 46, 0); k.closePath(); }, '#e6ebf5', { lw: 5, sh: false }); line(c, [[-39, 0], [-31, 0]], 4); line(c, [[-22, -1.5], [18, -1]], 2, '#ffffff'); c.restore(); line(c, [[-34, 28], [-28, 18]], 3.4, f); });

  // ---------- Wecker ----------
  P.reg('e4e_wecker', (c, o, t) => {
    const k = cl(o.klingelt || 0), f = o.farbe || '#3fa7a0', [hh, mm] = String(o.zeit || '3:12').split(':').map(Number), z = k ? Math.sin(t * 74) : 0; c.translate(k * z * 4, -k * Math.abs(Math.sin(t * 37)) * 7); c.rotate(k * Math.sin(t * 61) * .05);
    for (const d of [-1, 1]) band(c, [[d * 40, -26], [d * 56, -4]], 22, 10, '#8b93ad'); band(c, [[-36, -164], [0, -204], [36, -164]], 17, 7, '#8b93ad');
    for (const d of [-1, 1]) { band(c, [[d * 38, -128], [d * 50, -148]], 15, 6, '#8b93ad'); c.save(); c.translate(d * 50, -146); c.rotate(d * .62); shape(c, q => { q.moveTo(-34, 6); q.bezierCurveTo(-34, -36, 34, -36, 34, 6); q.quadraticCurveTo(0, 14, -34, 6); q.closePath(); }, '#ffd23e', { lw: 7, shW: 12 }); punkt(c, 0, -28, 5, INK); c.restore(); }
    c.save(); c.translate(0, -138); c.rotate(k * z * .5); line(c, [[0, 0], [0, -24]], 9); shape(c, ell(0, -27, 10, 8), '#e2563a', { lw: 6, sh: false }); c.restore();
    shape(c, ell(0, -74, 72), f, { lw: 9, shW: 22 }); shape(c, ell(0, -74, 55), '#fffaf0', { lw: 7, shW: 12 }); for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI, r = i % 3 ? 46 : 43; line(c, [[Math.sin(a) * r, -74 - Math.cos(a) * r], [Math.sin(a) * 49, -74 - Math.cos(a) * 49]], i % 3 ? 3.5 : 6); }
    shape(c, rr(-24, -58, 48, 22, 5), '#2c2850', { lw: 4, sh: false }); txt(c, o.zeit || '3:12', 0, -40.5, 19, '#ffb347', 'Lilita', 'center');
    const H1 = ((hh % 12) + mm / 60) / 6 * Math.PI, M1 = mm / 30 * Math.PI, zg = (a, l, b) => line(c, [[-Math.sin(a) * 6, -74 + Math.cos(a) * 6], [Math.sin(a) * l, -74 - Math.cos(a) * l]], b); zg(H1, 27, 9); zg(M1, 41, 6); shape(c, ell(0, -74, 5.5), '#e2563a', { lw: 4, sh: false }); line(c, [[-44, -100], [-36, -114], [-22, -121]], 5, 'rgba(255,255,255,.9)');
    if (k > .05) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const r = 112 + i * 21 + (t * 8 % 1) * 8, a0 = -Math.PI / 2 + d * .62; c.beginPath(); c.arc(0, -84, r, a0 + d * .06 - .2, a0 + d * .06 + .2); c.lineCap = 'round'; c.globalAlpha = k * (1 - i * .24); c.strokeStyle = col(INK); c.lineWidth = 8 * Look.strich; c.stroke(); c.globalAlpha = 1; } });

  // ---------- Der Dachs ----------
  const FELL = '#9198b2', DUNKEL = '#4b4668', HELL = '#cdd1de', KRALLE = '#fff1d0';
  const pfote = (c, x, y, s = 1, w = 0) => { c.save(); c.translate(x, y); c.rotate(w); c.scale(s, s); for (let i = 0; i < 5; i++) { const q = (i - 2) * 19; shape(c, k => { k.moveTo(q - 7, -6); k.quadraticCurveTo(q - 6, 12, q, 20); k.quadraticCurveTo(q + 6, 12, q + 7, -6); k.closePath(); }, KRALLE, { lw: 5, sh: false }); } shape(c, smooth([[-50, -34], [0, -48], [50, -34], [54, -6], [38, 5], [19, 2], [0, 6], [-19, 2], [-38, 5], [-54, -6]]), DUNKEL, { lw: 8, shW: 12 }); for (const q of [-29, -10, 10, 29]) line(c, [[q, -13], [q, 0]], 4.5); c.restore(); }; // fuenf Zehen!
  const dachskopf = (c, o, t) => { // Mitte = zwischen den Augen; Gesicht zur Kamera
    const [lx, ly] = o.look || [0, 0], tu = lx * 9, ni = (o.nick || 0) * 10, z = o.noblink ? 0 : (() => { const q = (t + .8) % 4.7; return q < .2 ? Math.sin(q / .2 * Math.PI) : 0; })(), lid = Math.max(cl(def(o.lid, .5)), z);
    for (const d of [-1, 1]) { shape(c, ell(d * 92, -92, 33, 32), DUNKEL, { lw: 8, shW: 10 }); voll(c, ell(d * 95, -95, 19, 18), '#f7e6e2'); }
    const K = smooth([[0, -124], [66, -114], [114, -62], [132, 2], [146, 42], [110, 48], [98, 72], [64, 84], [48, 122], [0, 140], [-48, 122], [-64, 84], [-98, 72], [-110, 48], [-146, 42], [-132, 2], [-114, -62], [-66, -114]]); shape(c, K, '#ffffff', { lw: 0, shW: 30 });
    innen(c, K, () => { for (const d of [-1, 1]) voll(c, smooth([[d * 30, -132], [d * 92, -122], [d * 104, -56], [d * 98, 2], [d * 82, 42], [d * 54, 74], [d * 34, 98], [d * 26, 78], [d * 30, 34], [d * 25, -30]].map(([x, y]) => [x + tu * .6, y])), DUNKEL); }); rand(c, K, 9);
    for (const d of [-1, 1]) { const x = d * 60 + tu, y = -4 + ni; punkt(c, x, y, 25, INK, 25); punkt(c, x, y, 20, '#ffffff', 20.5); innen(c, ell(x, y, 20, 20.5), () => { punkt(c, x + lx * 9, y + 2 + ly * 7, 11.5, '#a8683a'); punkt(c, x + lx * 9, y + 2 + ly * 7, 7, INK); punkt(c, x + lx * 9 + 4, y - 2 + ly * 7, 3, '#ffffff'); const u = y - 21 + lid * 42; c.fillStyle = col('#78729a'); c.fillRect(x - 24, y - 26, 48, u - y + 26); line(c, [[x - 24, u], [x + 24, u]], 6.5); });
      line(c, [[x - 15, y + 31], [x, y + 35], [x + 15, y + 31]], 4, '#a29dbd'); const hb = d > 0 ? -9 : 0; band(c, [[x - d * 19, y - 38 + hb * .5], [x + d * 4, y - 46 + hb], [x + d * 24, y - 36 + hb]], 15, 8, '#e9ebf3'); } // Augenbrauen: rechts eine Spur hoeher
    const n = [tu * 1.7, 88 + ni * 1.2]; line(c, [[n[0], n[1] + 14], [n[0], n[1] + 28]], 6); line(c, [[n[0] - 25, n[1] + 31], [n[0], n[1] + 28], [n[0] + 25, n[1] + 31]], 7); shape(c, smooth([[n[0] - 30, n[1] - 9], [n[0], n[1] - 19], [n[0] + 30, n[1] - 9], [n[0] + 19, n[1] + 12], [n[0], n[1] + 18], [n[0] - 19, n[1] + 12]]), '#332a52', { lw: 6, sh: false }); voll(c, ell(n[0] - 9, n[1] - 8, 9, 4.5, -.2), 'rgba(255,255,255,.7)');
    for (const d of [-1, 1]) for (const [a, b] of [[62, 4], [58, 17]]) line(c, [[n[0] + d * 36, n[1] + 4 + b * .4], [n[0] + d * (36 + a * .5), n[1] + b], [n[0] + d * (36 + a), n[1] + b * 1.6 - 4]], 3.2, 'rgba(42,20,104,.6)');
  };
  const zottel = (c, L, f = 'rgba(42,20,104,.42)') => { for (const [x, y, d] of L) line(c, [[x, y], [x + d * 7, y + 12], [x + d * 3, y + 26]], 5, f); };
  P.reg('e4e_dachs', (c, o, t) => {
    const at = Math.sin(t * 1.5) * 3, kopf = (x, y, s) => { c.save(); c.translate(x, y); c.rotate((o.kopf || 0) * D); c.scale(s, s); dachskopf(c, o, t); c.restore(); };
    if (o.art === 'steht') {
      shape(c, smooth([[-300, -214], [-366, -232], [-404, -196], [-376, -172], [-398, -150], [-344, -140], [-296, -160]]), HELL, { lw: 8, shW: 12 });
      for (const [x, y] of [[-196, -6], [120, -6]]) { shape(c, rr(x - 40, -150, 80, 136, 26), shade(DUNKEL, -.18), { shW: 14 }); pfote(c, x + 8, y - 14, .86); }
      const B = smooth([[-322, -150], [-312, -262], [-214, -346 - at], [-50, -372 - at], [120, -352 - at], [232, -290], [262, -190], [214, -104], [100, -76], [-90, -66], [-262, -84]]); shape(c, B, FELL, { lw: 0, shW: 60 }); innen(c, B, () => { voll(c, smooth([[-340, -110], [-220, -128], [-60, -112], [120, -124], [280, -150], [280, -20], [-340, -20]]), DUNKEL); voll(c, smooth([[-250, -330], [-60, -356], [140, -330], [60, -306], [-120, -300]]), 'rgba(255,255,255,.2)'); }); rand(c, B); zottel(c, [[-250, -236, -1], [-188, -286, -1], [-196, -200, -1], [-110, -254, -1], [-40, -310, -1], [-48, -204, -1], [40, -262, -1], [82, -198, -1], [-120, -176, -1]]);
      for (const x of [-260, 190]) { shape(c, rr(x - 44, -166, 88, 154, 30), DUNKEL, { shW: 18 }); pfote(c, x + 10, -17, .98); }
      kopf(236, -300 + at * .5, 1.08); return; }
    // aufrecht: 1,9 m Wuerde
    shape(c, smooth([[128, -168], [206, -190], [236, -146], [206, -138], [222, -106], [160, -106], [112, -130]]), HELL, { lw: 8, shW: 12 });
    for (const d of [-1, 1]) { shape(c, smooth([[d * 34, -160], [d * 140, -170], [d * 142, -70], [d * 122, -18], [d * 46, -18], [d * 30, -80]]), DUNKEL, { shW: 20 }); pfote(c, d * 86, -20, 1.16); }
    const B = smooth([[-70, -520 - at], [70, -520 - at], [140, -452 - at], [172, -330], [188, -214], [146, -112], [0, -84], [-146, -112], [-188, -214], [-172, -330], [-140, -452 - at]]); shape(c, B, FELL, { lw: 0, shW: 54 }); const b = smooth([[0, -470], [74, -440], [108, -320], [116, -206], [74, -122], [0, -104], [-74, -122], [-116, -206], [-108, -320], [-74, -440]]); innen(c, B, () => { voll(c, b, HELL); }); rand(c, B); zottel(c, [[-142, -300, -1], [-150, -236, -1], [-136, -180, -1], [146, -300, 1], [154, -236, 1], [140, -180, 1]]); zottel(c, [[-40, -232, -1], [38, -228, 1], [0, -186, 1], [-52, -170, -1], [54, -166, 1]], 'rgba(42,20,104,.3)');
    const a = o.arme || 'gefaltet', arm = (d, k, h, w, v = 22) => { tube(c, [d * 124, -440 - at], k, h, 70, DUNKEL); pfote(c, h[0] - Math.sin(w) * v, h[1] + Math.cos(w) * v, .92, w); };
    if (a === 'haengend') for (const d of [-1, 1]) arm(d, [d * 186, -340], [d * 176, -236], d * -.08, 26); else if (a === 'gruss') { arm(-1, [-186, -340], [-176, -236], .08); arm(1, [212, -400], [204, -520], Math.PI + .1, 26); } else { arm(1, [214, -322], [44, -290], .3); arm(-1, [-214, -322], [-26, -276], -.16); }
    kopf(0, -606 - at, 1.06);
  });

  // ---------- Rasenmaeher ----------
  P.reg('e4e_rasenmaeher', (c, o, t) => {
    const an = o.an || 0, f = o.farbe || '#e2563a', y = an * Math.sin(t * 70) * 1.8; const rad = (x, r) => { shape(c, ell(x, -r, r), '#2b2a4a', { lw: 8, shW: 10 }); shape(c, ell(x, -r, r * .52), '#ffd23e', { lw: 6, shW: 6 }); for (let i = 0; i < 4; i++) { const q = (o.wheel || 0) + i * Math.PI / 2; line(c, [[x, -r], [x + Math.cos(q) * r * .4, -r + Math.sin(q) * r * .4]], 4.5); } };
    c.save(); c.translate(0, y); band(c, [[-104, -84], [-262, -384]], 24, 11, '#8b93ad'); band(c, [[-262, -384], [-322, -400]], 32, 18, '#2b2a4a'); band(c, [[-176, -222], [-150, -240], [-128, -170]], 9, 4, '#2b2a4a'); band(c, [[-228, -344], [-250, -326]], 16, 8, '#e2263c');
    shape(c, smooth([[-248, -216], [-120, -158], [-96, -84], [-128, -48], [-220, -60], [-268, -130]]), '#5a6088', { shW: 22 }); for (let i = 0; i < 4; i++) line(c, [[-238 + i * 32, -186 + i * 13], [-230 + i * 27, -72 + i * 3]], 3.5, 'rgba(255,255,255,.35)');
    shape(c, k => { k.moveTo(-132, -46); k.quadraticCurveTo(-130, -112, -76, -116); k.lineTo(84, -116); k.quadraticCurveTo(142, -108, 150, -46); k.quadraticCurveTo(0, -30, -132, -46); k.closePath(); }, f, { shW: 26 }); shape(c, rr(-58, -186, 116, 74, 18), '#3b3f55', { lw: 8, shW: 18 }); for (let i = 0; i < 4; i++) line(c, [[-34 + i * 22, -168], [-34 + i * 22, -134]], 6, '#8b90a8'); shape(c, rr(-30, -206, 60, 24, 10), '#ffd23e', { lw: 7, shW: 8 }); shape(c, rr(58, -154, 34, 24, 8), '#8b93ad', { lw: 7, sh: false }); line(c, [[-90, -72], [104, -72]], 6, '#ffffff'); c.restore(); rad(-98, 42); rad(112, 36);
    if (an) for (let i = 0; i < 7; i++) { const p = (t * 2.6 + i / 7) % 1; c.save(); c.globalAlpha = 1 - p; c.translate(-150 - p * (90 + i * 9), -34 - Math.sin(p * Math.PI) * (50 + i % 3 * 22)); c.rotate(i + p * 6); shape(c, smooth([[-11, 0], [0, -5], [12, 0], [0, 5]]), '#6abb42', { lw: 4, sh: false }); c.restore(); } });

  // ---------- Kaffeekanne ----------
  P.reg('e4e_kaffeekanne', (c, o, t) => { const f = o.farbe || '#3f6fb5';
    c.beginPath(); c.moveTo(-50, -128); c.bezierCurveTo(-122, -136, -118, -36, -58, -40); c.lineCap = 'round'; c.strokeStyle = col(INK); c.lineWidth = 14 + 16 * Look.strich; c.stroke(); c.strokeStyle = col(f); c.lineWidth = 14; c.stroke();
    shape(c, k => { k.moveTo(44, -66); k.quadraticCurveTo(88, -74, 92, -128); k.lineTo(116, -138); k.quadraticCurveTo(116, -52, 48, -24); k.closePath(); }, f, { lw: 8, shW: 12 }); const p = k => { k.moveTo(-44, -142); k.lineTo(44, -142); k.quadraticCurveTo(54, -80, 68, -12); k.quadraticCurveTo(66, 0, 50, 0); k.lineTo(-50, 0); k.quadraticCurveTo(-66, 0, -68, -12); k.quadraticCurveTo(-54, -80, -44, -142); k.closePath(); }; shape(c, p, f, { lw: 0, shW: 26 }); innen(c, p, () => { for (const [x, y] of [[-26, -110], [8, -120], [28, -92], [-6, -84], [-38, -66], [18, -56], [44, -38], [-14, -34], [-48, -22], [14, -12]]) punkt(c, x, y, 4.5, '#ffffff'); }); rand(c, p); shape(c, rr(-54, -152, 108, 17, 8), '#ffffff', { lw: 7, sh: false }); shape(c, k => { k.moveTo(-42, -152); k.quadraticCurveTo(0, -192, 42, -152); k.closePath(); }, f, { lw: 8, shW: 10 }); shape(c, ell(0, -180, 11), '#2b2a4a', { lw: 6, sh: false });
    if (o.dampf) { c.save(); c.translate(106, -142); P.draw(c, 'steam', {}, t); c.restore(); } });

  // ---------- Licht und Bild ----------
  const schein = (c, x, y, r, rgb = '255,205,120', a = .6) => { const g = c.createRadialGradient(x, y, 0, x, y, r); for (const [p, v] of [[0, 1], [.18, .72], [.42, .32], [.7, .09], [1, 0]]) g.addColorStop(p, `rgba(${rgb},${(a * v).toFixed(3)})`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };
  P.reg('e4e_gluehschein', (c, o) => schein(c, 0, 0, o.r || 300, o.rgb, def(o.a, .6)));
  P.reg('e4e_leuchtturmbild', (c, o) => { const l = cl(def(o.licht, 1)); line(c, [[-60, -146], [0, -184], [60, -146]], 5); shape(c, ell(0, -183, 7), '#dfe4ee', { lw: 5, sh: false }); shape(c, rr(-118, -148, 236, 296, 8), '#a8693a', { shW: 18 }); const p = rr(-94, -124, 188, 248, 3); voll(c, p, '#31508f');
    innen(c, p, () => { c.fillStyle = col('#4a72b4'); c.fillRect(-94, -30, 188, 80); punkt(c, -58, -92, 13, '#fff3c4'); for (const [x, y] of [[-18, -104], [62, -110], [-76, -44], [78, -38]]) punkt(c, x, y, 2.6, '#ffffff'); c.globalAlpha = .85 * l; voll(c, poly([[16, -70], [-120, -96], [-120, -22]]), '#ffe9a0'); voll(c, poly([[24, -70], [120, -88], [120, -42]]), '#ffe9a0'); c.globalAlpha = 1; c.fillStyle = col('#2f7fa8'); c.fillRect(-94, 48, 188, 80); for (const [x, y] of [[-78, 66], [-44, 86], [-80, 104], [-20, 68]]) line(c, [[x, y], [x + 11, y - 7], [x + 22, y]], 4.5, '#bfe6f2');
      shape(c, smooth([[-34, 128], [-22, 88], [14, 64], [60, 60], [100, 80], [100, 140], [-34, 140]]), '#6b5a5a', { lw: 6, shW: 14 }); const tu = k => { k.moveTo(5, -52); k.lineTo(35, -52); k.lineTo(46, 70); k.lineTo(-6, 70); k.closePath(); }; voll(c, tu, '#ffffff'); innen(c, tu, () => { c.fillStyle = col('#d8413c'); for (const y of [-52, -4, 44]) c.fillRect(-10, y, 60, 24); }); rand(c, tu, 6); shape(c, rr(-1, -59, 42, 10, 3), '#3b3f55', { lw: 5, sh: false }); shape(c, rr(8, -82, 24, 23, 3), l > .3 ? '#ffe36e' : '#8fa8c4', { lw: 5, sh: false }); shape(c, poly([[2, -82], [20, -101], [38, -82]]), '#d8413c', { lw: 5, sh: false }); shape(c, rr(14, 46, 13, 24, 6), '#3b3f55', { lw: 4, sh: false });
      const s = [-64, 62]; shape(c, poly([[s[0] - 17, s[1]], [s[0] + 17, s[1]], [s[0] + 10, s[1] + 11], [s[0] - 10, s[1] + 11]]), '#8a4a2f', { lw: 4.5, sh: false }); shape(c, poly([[s[0], s[1] - 3], [s[0], s[1] - 28], [s[0] + 14, s[1] - 6]]), '#ffffff', { lw: 4, sh: false }); }); rand(c, p, 7); line(c, [[-80, 60], [-80, -86], [-80, -104]].slice(1), 5, 'rgba(255,255,255,.55)'); });

  // ---------- Helfer ----------
  const guertel = f => v => { const d = shade(f, -.22); for (const s of [-1, 1]) line(v, [[0, -84], [s * 26, -58], [s * 4, 30]], 6, d); for (const [b, k] of [[26, INK], [14, d]]) { line(v, [[-134, 40], [134, 40]], b, k); for (const s of [-1, 1]) line(v, [[0, 42], [s * 12, 66], [s * 16, 92]], b - 3, k); } RIG.shape(v, ell(0, 41, 14, 12), d, { lw: 6, sh: false }); };
  const H = {
    bademantel: (f = '#4f78b8', { hose = '#cfe0f5', puschen, ...sp } = {}) => ({ outfit: 'coat', pattern: undefined, top: f, collar: shade(f, .35), cuff: shade(f, .3), btn: f, badge: guertel(f), pants: hose, shoes: puschen || shade(f, -.25), sole: '#fff1dc', hat: undefined, bags: 1, short: undefined, shorts: undefined, ...sp }),
    schlafanzug: (f = '#8fc4e6', f2 = '#ffffff', sp = {}) => ({ outfit: 'shirt', pattern: 'stripes', top: f, top2: f2, pants: f, shoes: shade(f, -.35), hat: undefined, bags: 1, short: undefined, shorts: undefined, badge: undefined, ...sp }),
    nachthemd: (f = '#f3d9e6', sp = {}) => ({ outfit: 'dress', pattern: 'dots', top: f, top2: '#ffffff', shoes: shade(f, -.3), hat: undefined, bags: 1, badge: undefined, ...sp }),
    nachbar: (n, sp = {}) => { const e = NACHT[n]; if (!e) throw new Error('H.nachbar kennt nicht: ' + n); return e[0] === 'b' ? H.bademantel(e[1], sp) : H.schlafanzug(e[1], e[2], sp); },
    nachtgesicht: (st = {}) => ({ ruhig: true, emo: 'tired', arms: 'down', ...st }),
    umhang: (farbe = '#d9674a', farbe2, o = {}) => (c, i) => { c.save(); c.translate(i.neck[0], i.neck[1] + 8); P.draw(c, 'e4e_decke', { art: 'schultern', farbe, farbe2, breite: i.B.tw, lang: i.B.th * 1.5, dreh: i.dreh || 0, ...o }); c.restore(); },
    schein: (k, w, { r = .8, rgb, a = .6 } = {}) => { const p = k.p3(w); if (p.z > .12) k.draw(c => schein(c, p.x, p.y, r * p.ppm, rgb, a)); },
  };
  return H;
};
