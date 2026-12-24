// Kapitel 14, Version 2: Fussball ohne Ton in Irmis Gartenhaus. Eine Stunde spaeter sitzt DU mit dem Ruecken zur Tuer.
// Raum: Schreibtisch an der vierten Wand, DU schaut nach -y, Irmi steht in der Tuer hinter ihm (y = 2,3). Sie sieht nur den nickenden Hinterkopf, seinen Mund sehen nur wir.
// Fahrten: e2c_gartenhaus_e2c_gh1-6, kinderzimmer_e2c_kh1-6 (kh5 = Tuer offen ohne Blatt, kh5z = gleicher Blick, Tuer zu).
const path = require('path'), fs = require('fs'), { loadImage, createCanvas } = require('@napi-rs/canvas');
const F3 = require('../../engine/fahrt.js'), ZU = path.join(__dirname, '../../build/fahrten/kinderzimmer_e2c_kh5z/k0.png');
let zuBild = null; (global.WARTE = global.WARTE || []).push(fs.existsSync(ZU) ? loadImage(ZU).then(b => { zuBild = b; }) : Promise.resolve());
module.exports = (S, L) => {
  const { P, shape, line, rr, ell, poly, smooth, col, INK, Look, BUILDS, unitsTall } = L, E2 = require('./_ep2.js')(L), { fig, punkt } = E2, D = Math.PI / 180;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;

  // ================= Fernsehbild (440 x 330, Ursprung oben links) =================
  const publikum = (c, t) => { c.fillStyle = '#3d4f8f'; c.fillRect(0, 0, 440, 110); for (let r = 0; r < 4; r++) for (let i = 0; i < 19; i++) punkt(c, i * 25 + (r % 2) * 12, 16 + r * 25 + Math.sin(t * 5 + i * 1.9 + r) * 2.5, 9, ['#f2b53a', '#ef8f9e', '#8fd0c5', '#f6e3c4', '#b99ae6'][(i * 3 + r * 2) % 5]); c.fillStyle = '#fff1d2'; c.fillRect(0, 104, 440, 30); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ef6a4c' : '#3aa0a6'; c.fillRect(i * 74, 108, 70, 22); } };
  const spieler = (c, x, y, s, f, f2, t, dir, haut, haar) => { const w = Math.sin(t * 11), q = Math.cos(t * 11); c.save(); c.translate(x, y); c.scale(dir * s, s);
    for (const b of [w, -w]) { line(c, [[0, -44], [b * 17, -22], [b * 22 - 7 * (b < 0), b > 0 ? -2 : -9]], 13); line(c, [[0, -44], [b * 17, -22], [b * 22 - 7 * (b < 0), b > 0 ? -2 : -9]], 7, f2); }
    line(c, [[0, -80], [-w * 18, -62], [-w * 12 + 12, -52]], 12); line(c, [[0, -80], [-w * 18, -62], [-w * 12 + 12, -52]], 7, haut);
    shape(c, rr(-15, -92 + q * 2, 30, 46, 9), f, { lw: 5, shW: 6 }); line(c, [[-14, -70], [14, -70]], 6, f2); shape(c, rr(-15, -52, 30, 14, 4), f2, { lw: 4, sh: false });
    shape(c, ell(3, -108 + q * 2, 18), haut, { lw: 5, shW: 5 }); shape(c, smooth([[-17, -106], [-14, -126], [6, -130], [20, -118], [2, -114]]), haar, { lw: 4, sh: false }); punkt(c, 12, -107, 2.6, INK); c.restore(); };
  const spiel = (c, t) => { c.fillStyle = '#4fb85a'; c.fillRect(0, 0, 440, 330); for (let i = 0; i < 5; i += 2) { c.fillStyle = '#5fc868'; c.fillRect(((i * 88 - t * 40) % 440 + 440) % 440, 130, 88, 200); } publikum(c, t); line(c, [[0, 150], [440, 150]], 5, '#f4fff0');
    const u = t * .9, bx = 215 + Math.sin(u * 2.1) * 95; spieler(c, bx - 118, 218, .92, '#8a5fd0', '#fff1d2', t + .3, 1, '#e8b48c', '#5a3a26'); spieler(c, bx + 96, 236, 1, '#ff8a3c', '#1f7f86', t + .1, -1, '#b57a50', '#2b2030');
    spieler(c, bx - 42, 292, 1.28, '#ff8a3c', '#1f7f86', t, 1, '#f2c6a2', '#e0a63c'); spieler(c, bx - 170, 318, 1.34, '#8a5fd0', '#fff1d2', t + .2, 1, '#8c5a3a', '#1e1720');
    const by = 290 - Math.abs(Math.sin(t * 5.5)) * 14; shape(c, ell(bx + 24, by, 13), '#ffffff', { lw: 5, shW: 4 }); punkt(c, bx + 24, by, 4.5, INK); };
  // Trainer am Spielfeldrand: tobt lautlos; Mundformen klar lesbar. a = Erregung 0..1
  const trainer = (c, t, a = 1) => { c.fillStyle = '#4fb85a'; c.fillRect(0, 0, 440, 330); publikum(c, t); line(c, [[0, 168], [440, 150]], 6, '#f4fff0'); const w = Math.sin(t * 9) * a, h = Math.sin(t * 4.3) * 5 * a, X = 214 + h, Y = 142 + Math.abs(Math.sin(t * 9)) * -5 * a, H = '#eebb98';
    for (const d of [-1, 1]) { const e = [X + d * 116, 236 - 12 * a], f = [X + d * (124 + w * 9 * d), mix(286, 128, a) - w * 22 * d]; line(c, [[X + d * 56, 236], e, f], 47); line(c, [[X + d * 56, 236], e, f], 36, '#2f8f96'); shape(c, ell(f[0], f[1] - 6, 25, 24), H, { lw: 6, shW: 8 }); for (let i = -1; i < 2; i++) line(c, [[f[0] + i * 11, f[1] - 22], [f[0] + i * 11, f[1] - 8]], 4); }
    shape(c, smooth([[X - 86, 340], [X - 78, 236], [X - 30, 210], [X + 30, 210], [X + 78, 236], [X + 86, 340]]), '#2f8f96', { lw: 7, shW: 18 }); line(c, [[X, 226], [X, 330]], 5, '#fff1d2'); shape(c, rr(X - 44, 205, 88, 27, 13), '#f2b53a', { lw: 6, shW: 6 }); shape(c, rr(X + 18, 222, 24, 60, 7), '#f2b53a', { lw: 6, sh: false });
    for (const d of [-1, 1]) shape(c, ell(X + d * 74, Y + 8, 14, 19), H, { lw: 6, shW: 4 }); shape(c, ell(X, Y, 74, 80), H, { lw: 7, shW: 16 }); c.save(); c.globalAlpha *= .3 * a; for (const d of [-1, 1]) punkt(c, X + d * 46, Y + 20, 19, '#e2392f'); c.restore();
    shape(c, smooth([[X - 76, Y - 24], [X - 66, Y - 74], [X, Y - 98], [X + 66, Y - 74], [X + 76, Y - 24], [X, Y - 40]]), '#d9513f', { lw: 7, shW: 12 }); shape(c, smooth([[X - 70, Y - 32], [X, Y - 48], [X + 70, Y - 32], [X + 52, Y - 18], [X, Y - 28], [X - 52, Y - 18]]), '#a8362c', { lw: 6, sh: false });
    for (const d of [-1, 1]) { shape(c, ell(X + d * 27, Y - 2, 16, 14), '#ffffff', { lw: 5, sh: false }); punkt(c, X + d * 24, Y, 6, INK); line(c, [[X + d * 50, Y - 25], [X + d * 9, Y - 10]], 10); }
    shape(c, ell(X, Y + 17, 13, 11), '#e29a7c', { lw: 5, sh: false });
    const V = [[30, 25], [16, 20], [36, 9], [32, 28], [12, 12], [37, 20], [26, 5]], i = Math.floor(t * 7.5), v = V[(i * 3) % 7], n = V[(i * 3 + 3) % 7], u = cl((t * 7.5 % 1) * 2 - .6), mw = mix(v[0], n[0], u), mh = mix(v[1], n[1], u) * mix(.4, 1, a), my = Y + 48; const m = ell(X, my, mw, mh);
    shape(c, m, '#7a1f33', { lw: 6, sh: false }); c.save(); c.beginPath(); m(c); c.clip(); c.fillStyle = '#ffffff'; c.fillRect(X - 40, my - mh - 4, 80, 6 + mh * .42); punkt(c, X, my + mh + 6, 16, '#ff7f86'); c.restore(); };
  // Ton aus: kleiner Lautsprecher mit Strich, unten rechts im Bild
  const stumm = c => { c.save(); c.translate(388, 282); shape(c, rr(-34, -30, 68, 60, 14), 'rgba(30,28,70,.82)', { lw: 0, sh: false }); shape(c, poly([[-20, -9], [-8, -9], [8, -21], [8, 21], [-8, 9], [-20, 9]]), '#ffffff', { lw: 0, sh: false }); line(c, [[-23, 22], [24, -22]], 9, '#ff5a4a'); c.restore(); };
  const tv = (k, was, o = {}) => k.draw(c => { const X = -1.5895, y0 = .01, y1 = .45, z0 = 1.055, z1 = .725, a = k.p3(X, y0, z0), b = k.p3(X, y1, z0), d = k.p3(X, y0, z1), keep = Look.strich; c.save(); c.transform((b.x - a.x) / 440, (b.y - a.y) / 440, (d.x - a.x) / 330, (d.y - a.y) / 330, a.x, a.y); c.beginPath(); rr(1, 1, 438, 328, 48)(c); c.clip(); Look.strich = .8;
    was(c, k.T * 1); if (o.stumm !== 0) stumm(c); Look.strich = keep; const g = c.createLinearGradient(0, 0, 330, 330); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(.3, 'rgba(255,255,255,.06)'); g.addColorStop(.31, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 440, 330); c.fillStyle = 'rgba(20,20,60,.09)'; for (let y = 0; y < 330; y += 9) c.fillRect(0, y, 440, 3); c.restore(); });

  // ================= Kopfhoerer, drehbar: rechtes Ohr (im Bild links) bedeckt, linkes frei, Muschel dahinter =================
  const band = w => c => { const s = Math.sin(w * D), z = Math.cos(w * D), V = (l, y, v) => [l * z + v * s, y, v * z - l * s], pts = [];
    for (let i = 0; i <= 28; i++) { const u = i / 28 * Math.PI, l = -Math.cos(u) * 166, y = 6 - Math.sin(u) * 200 - 8 * (i / 28), v = mix(4, -84, i / 28) * (1 - .25 * Math.sin(u)); pts.push(V(l, y, v)); }
    const auf = pts.filter(p => Math.abs(z) < .6 ? p[2] > -14 : p[2] > -70 || p[1] < -138); if (auf.length > 1) { line(c, auf, 32 + 9 * Look.strich); line(c, auf, 27, '#e8553c'); line(c, auf.map(p => [p[0], p[1] - 5]), 7, '#ff9a7c'); }
    for (const d of [-1, 1]) { const p = V(d * 160, d < 0 ? 16 : 4, d < 0 ? 4 : -84), b = 22 + 30 * Math.abs(s), male = q => { shape(q, ell(0, 0, b, 56), '#2f3f8f', { lw: 9, shW: 12 }); if (p[2] > 0) shape(q, ell(d * z * 6, 0, b * .55, 31), '#ffd23e', { lw: 6, sh: false }); };
      if (p[2] > -30) { c.save(); c.translate(p[0], p[1]); male(c); c.restore(); } else if (Math.abs(z) > .3) { const m = createCanvas(400, 400), q = m.getContext('2d'); q.translate(200, 200); q.scale(2, 2); male(q); c.save(); c.globalCompositeOperation = 'destination-over'; c.drawImage(m, p[0] - 100, p[1] - 100, 200, 200); c.restore(); } } };

  // ================= Held am Schreibtisch =================
  const SITZ = [-.35, -1.28], TAKT = .62;
  // 0..1: Nicken im Takt, laeuft ueber alle Schnitte durch
  const nick = k => Math.pow(.5 - .5 * Math.cos(k.T / TAKT * 2 * Math.PI), 1.4);
  const bild = (k, blick) => { const K = k.q3.kam; return blick - Math.atan2(K[1] - SITZ[1], K[0] - SITZ[0]) / D; };
  // o.n Staerke des Nickens 0..1, o.blick / o.kopf Zahlen. Nicken = Gesicht senkt sich, Kopf wird kuerzer und sinkt ein (auch von hinten lesbar)
  const held = (k, o = {}) => { const { n = 1, blick = -90, kopf = 0, pitch = 0, tilt = 0, ohne, ...r } = o, q = nick(k) * n, sp = k.E.cast.du13, B = { ...BUILDS[sp.build], ...(sp.dims || {}) }, th = B.th - 26 * q, U = unitsTall(B), dr = bild(k, blick), si = Math.sin(dr * D);
    return fig(k, 'du13', SITZ[0], SITZ[1], blick, { h: .45, kopf, emo: 'calm', noblink: true, arms: { L: [.05, .72, 'relax', 0, 'front', 0, .5], R: [.05, .72, 'relax', 0, 'front', 0, .5] }, db: 60, pitch: pitch + q * 1.15, tilt: tilt + si * q * 9, overHead: ohne ? undefined : band(dr + kopf), sp: { dims: { ...(sp.dims || {}), th }, h: sp.h * (U - 26 * q) / U, headS: [1 + .012 * q, 1 - .07 * q] }, ...r }); };
  // ================= Irmi in der Tuer =================
  const KANNE = (k, g, o = {}) => ({ L: { p: 'e2_kanne', s: .74, y: 58, x: 6, glanz: g, ...o } }), HALT = { L: [-.1, .56, 'grip', 0, 'front', 0, .55], R: [-.12, .64, 'palm', 0, 'front', 0, .5] };
  const irmi = (k, o = {}) => { const { x = .42, y = 2.3, blick, ...r } = o, b = blick === undefined ? Math.atan2(SITZ[1] - y, SITZ[0] - x) / D : blick; return fig(k, 'irmi', x, y, b, { emo: 'happy', arms: HALT, hold: KANNE(k), ...r }); };
  // Tuerblatt aus dem Bild der geschlossenen Tuer (kh5z), um die Angel gedreht: 0 = zu, 84 = offen
  const AX = .915, AY = 2.3475, BR = .9, HO = 2.06;
  const blatt = (k, g) => k.draw(c => { if (!zuBild) return; const K0 = F3.leer({ opt: { fahrt: 'kinderzimmer_e2c_kh5z' } }).kam, a = g * D, n = 70, wx = f => AX - Math.cos(a) * BR * f, wy = f => AY - Math.sin(a) * BR * f, hell = cl(g / 60);
    // Stirnkante
    if (g > 8) { const e = .045, p = [[1, 0], [1, e]].map(([f, q]) => [wx(f) - Math.sin(a) * q, wy(f) + Math.cos(a) * q]), Q = [k.p3(p[0][0], p[0][1], .01), k.p3(p[0][0], p[0][1], HO), k.p3(p[1][0], p[1][1], HO), k.p3(p[1][0], p[1][1], .01)]; c.beginPath(); poly(Q.map(q => [q.x, q.y]))(c); c.fillStyle = '#ffdca6'; c.fill(); }
    for (let i = 0; i < n; i++) { const f0 = i / n, f1 = (i + 1) / n, s0 = F3.projekt(K0, [AX - BR * f0, AY, HO]), s1 = F3.projekt(K0, [AX - BR * f1, AY, HO]), sb = F3.projekt(K0, [AX - BR * f0, AY, .008]), d0 = k.p3(wx(f0), wy(f0), HO), d1 = k.p3(wx(f1), wy(f1), HO), b0 = k.p3(wx(f0), wy(f0), .008), b1 = k.p3(wx(f1), wy(f1), .008);
      const l = Math.min(d0.x, d1.x) - .6, r = Math.max(d0.x, d1.x) + .6; c.save(); c.beginPath(); c.moveTo(d0.x + (d0.x > d1.x ? .6 : -.6), d0.y); c.lineTo(d1.x + (d0.x > d1.x ? -.6 : .6), d1.y); c.lineTo(b1.x + (d0.x > d1.x ? -.6 : .6), b1.y); c.lineTo(b0.x + (d0.x > d1.x ? .6 : -.6), b0.y); c.closePath(); c.clip();
      const sx = (d1.x - d0.x) / (s1.x - s0.x), hy = (b0.y - d0.y) / (sb.y - s0.y); c.transform(sx, ((d1.y - d0.y) - hy * (s1.y - s0.y)) / (s1.x - s0.x), 0, hy, 0, 0); c.setTransform(c.getTransform()); const M = [sx, ((d1.y - d0.y) - hy * (s1.y - s0.y)) / (s1.x - s0.x), (b0.x - d0.x - sx * (sb.x - s0.x)) / (sb.y - s0.y), hy]; c.restore();
      c.save(); c.beginPath(); c.moveTo(d0.x + (d0.x > d1.x ? .6 : -.6), d0.y); c.lineTo(d1.x + (d0.x > d1.x ? -.6 : .6), d1.y); c.lineTo(b1.x + (d0.x > d1.x ? -.6 : .6), b1.y); c.lineTo(b0.x + (d0.x > d1.x ? .6 : -.6), b0.y); c.closePath(); c.clip(); c.transform(M[0], M[1], M[2], M[3], d0.x - M[0] * s0.x - M[2] * s0.y, d0.y - M[1] * s0.x - M[3] * s0.y); c.drawImage(zuBild, -48, -27); c.restore(); }
    if (hell > 0) { const e = [[0, HO], [1, HO], [1, .008], [0, .008]].map(([f, z]) => { const p = k.p3(wx(f), wy(f), z); return [p.x, p.y]; }); c.beginPath(); poly(e)(c); c.globalCompositeOperation = 'screen'; c.globalAlpha = hell; c.fillStyle = '#a86a22'; c.fill(); } });
  // Zimmer wird dunkler, wenn das Flurlicht verschwindet: Bild der geschlossenen Tuer rund um die Oeffnung einblenden (nur bei k.weg(0))
  const dunkler = (k, u) => k.draw(c => { if (!zuBild || u <= 0) return; const e = [[.0, 0], [.0, 2.08], [.92, 2.08], [.92, 0]].map(([x, z]) => { const p = k.p3(x, 2.4, z); return [p.x, p.y]; }); c.beginPath(); c.rect(0, 0, 1920, 1080); poly(e)(c); c.clip('evenodd'); c.globalAlpha = u; c.drawImage(zuBild, -48, -27); });

  // ================= Gartenhaus =================
  const IS = [1.02, .3], DS = [.0, .98], TISCH = [.74, 1.0, .535], GUCKT = 188;
  const LEHNE = { L: [.32, .5, 'relax', 0, 'front', 0, .45], R: [.32, .5, 'relax', 0, 'front', 0, .45] };
  const oma = (k, o = {}) => fig(k, 'irmi', IS[0], IS[1], 180, { h: .46, arms: LEHNE, ...o });
  const du = (k, o = {}) => fig(k, 'du13', DS[0], DS[1], -38, { emo: 'neutral', db: 60, ...o });
  const TELLER = { L: { p: 'e2_teller', s: .72, x: 34, y: -14, under: false, brot: 1, dampf: 1 } }, TRAG = { L: [-.05, .42, 'palm', 0, 'front', 0, .6], R: [.05, .46, 'palm', 0, 'front', 0, .5] };
  const teller = k => k.prop('e2_teller', { welt: TISCH, s: .72, brot: 1, dampf: 1, schatten: .5 });

  // 1 DU kommt mit dem Teller durch die Tuer. Irmi sitzt mit dem Gesicht zum Fernseher und merkt nichts.
  S(1, 'e2c_gartenhaus_a', { fahrt: 'e2c_gartenhaus_e2c_gh1' }, k => { k.mood('gemuetlich'); k.trans('fade', .3); k.weg([0, .8, 'lin']);
    du(k, { welt: [[0, -.42, 2.35], [2.3, -.12, 1.15, 'lin']], blick: -72, legs: 'walk', arms: TRAG, hold: TELLER }); oma(k, { emo: 'smug', noblink: true }); });
  // 2 Teller aufs Tischchen; sie schaut nicht hin
  S([1, 'Teller'], 'e2c_gartenhaus_a', { fahrt: 'e2c_gartenhaus_e2c_gh2' }, k => { k.weg([0, .3, 'lin']); const a = .5;
    du(k, { welt: [[0, .12, 1.42], [.4, .38, 1.42, 'out']], blick: -40, legs: k.t < .4 ? 'walk' : 'stand', lean: [[0, 0], [.35, 0], [a + .1, 10], [1.0, 2]], look: [.6, .7], arms: k.t < a ? TRAG : { L: [-.2, .3, 'open', 0, 'front', 0, .7], R: [.1, .9, 'relax'] }, hold: k.t < a ? TELLER : null });
    if (k.t >= a) teller(k); oma(k, { emo: 'smug', noblink: true }); k.sfx('thud', a, .2); });
  // 3 Ueber ihre Schulter: Fussball
  S([1, 'Sie'], 'e2c_gartenhaus_a', { fahrt: 'e2c_gartenhaus_e2c_gh4', off: -.05 }, k => { k.weg([.1, .55, 'lin']); k.cam([1010, 590, 1.2]); tv(k, spiel, { stumm: 0 }); oma(k, { weich: 2.5 }); });
  // 4 "Ohne Ton." Der Trainer tobt, man hoert nichts
  S([1, 'Ohne'], 'e2c_gartenhaus_a', { fahrt: 'e2c_gartenhaus_e2c_gh6', off: -.1 }, k => { k.mood('pause'); k.weg([.2, .6, 'lin']); k.cam([1120, 610, 1.2]); tv(k, trainer); });
  // 5 Irmi liest mit: Augen fest auf dem Bildschirm
  S(2, 'e2c_gartenhaus_a', { fahrt: 'e2c_gartenhaus_e2c_gh2', off: -.1 }, k => { k.weg([0, .5, 'lin']); teller(k); oma(k, { noblink: true, emo: 'neutral', lean: 5, look: [-.2, 0] }); });
  // 6 "schlimmes Wort": Trainer auf dem Schirm, sie schuettelt den Kopf
  S([2, 'ganz'], 'e2c_gartenhaus_a', { fahrt: 'e2c_gartenhaus_e2c_gh4', off: -.06 }, k => { k.weg([.55, 1, 'lin']); k.cam([1010, 590, 1.2]); tv(k, trainer); oma(k, { weich: 2.5, kopf: k.on(.6, 1.5) ? Math.sin((k.t - .6) * 9) * 9 : 0 }); });
  // 7 DU, trocken. Irmi hat sich zu ihm gedreht und schaut ihm auf den Mund
  S(3, 'e2c_gartenhaus_a', { fahrt: 'e2c_gartenhaus_e2c_gh5', off: -.1 }, k => { k.weg([.45, .8, 'lin']); teller(k); du(k, { zu: IS, emo: 'deadpan', noblink: true, look: [.5, 0] }); oma(k, { kopf: -32, emo: 'neutral', noblink: true, look: [-.3, 0] }); });
  // 8 "Ja, zum Glueck." Blick wandert zurueck zum Fernseher
  S(4, 'e2c_gartenhaus_a', { fahrt: 'e2c_gartenhaus_e2c_gh2', off: -.08 }, k => { const e = k.le(4) + .12; k.weg([.6, 1, 'lin']); teller(k); oma(k, { emo: 'smug', noblink: true, kopf: [[0, -26], [e, -26], [e + .45, 4]] }); });

  // ================= Zimmer des Helden =================
  // 9 Tiefer Raum: vorn nickt DU, hinten tritt Irmi in die Tuer
  S(5, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh1' }, k => { const a = k.w('steht') - .35; k.mood('ruhig'); k.weg([0, .3, 'lin']);
    irmi(k, { welt: [[a, 1.35, 2.85], [a + .75, .52, 2.72, 'lin'], [a + 1.15, .42, 2.3, 'out']], blick: [[a, 180], [a + .6, 180], [a + 1.0, 258]], legs: [[0, 'walk'], [a + 1.15, 'stand']], freq: undefined });
    held(k); k.sfx('creak', a + .5, .2); });
  // 10 Kanne: noch ein Wischer mit dem Aermel, dann blitzt sie
  S([5, 'Die'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh3' }, k => { const p = k.w('poliert'), w = k.t < p - .1 ? Math.sin(k.t * 11) * .13 : 0; k.weg([0, .5, 'lin']); k.schaerfe(2.6, 4);
    irmi(k, { emo: [[0, 'neutral'], [p + .2, 'smile']], noblink: true, look: [[0, .1, .9], [p + .1, .1, .9], [p + .4, 0, 0]], pitch: [[0, .7], [p + .1, .7], [p + .45, 0]], arms: { L: [-.05, .47, 'grip', 0, 'front', 0, .55], R: [k.kf([[0, -.2], [p - .1, -.2], [p + .2, .15]]), k.kf([[0, .42], [p - .1, .42], [p + .2, .66]]) + w, 'fist', 0, 'front', 0, .6] }, hold: KANNE(k, k.p01(p, p + .6)) }); k.sfx('squeak', .3, .25); k.sfx('ding', p + .1, .4); });
  // 11 "Morgen um drei?" Sie spricht zu seinem Hinterkopf
  S(6, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh2', off: -.08 }, k => { k.weg([0, .35, 'lin']); held(k, { n: 1.2 }); irmi(k, { x: .02, y: 2.7, weich: 2 }); });
  // 12 Ihr Gesicht: hoffnungsvoll
  S([6, 'Da'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh5', off: -.1 }, k => { k.weg([0, .5, 'lin']); irmi(k, { emo: 'happy' }); blatt(k, 84); });
  S([6, 'Dann'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh3', off: -.1 }, k => { k.weg([.45, .9, 'lin']); k.schaerfe(2.6, 4); irmi(k, { emo: 'happy', noblink: true, tilt: [[0, 0], [1.2, 5]] }); });
  // 14 "mit dem Ruecken zu ihr": beide im Bild, ruhig
  S(7, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh1', off: -.08 }, k => { k.weg([.35, .55, 'lin']); irmi(k); held(k); });
  // 15 Kopfhoerer nah
  S([7, 'Kopfhörer'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh4', off: -.1 }, k => { k.weg([0, .7, 'lin']); held(k); k.fx('notes', { x: 1290, y: 330 }); });
  // 16 "Du nickst im Takt": was Irmi sieht
  S([7, 'Du', 2], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh2', off: -.08 }, k => { k.weg([.45, .75, 'lin']); k.cam([950, 480, 1.12]); held(k, { n: 1.7 }); irmi(k, { x: .02, y: 2.7, weich: 2 }); });
  // 17 Sein Mund, nur fuer uns. Irmi wartet hinter ihm auf die Antwort
  S(8, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh1', off: -.1 }, k => { k.mood('pause'); k.weg(.55); held(k, { emo: 'neutral' }); irmi(k, { emo: 'curious', noblink: true }); }); // Irmi zuletzt: Ringe laufen hinter ihr, nicht ueber ihr Gesicht
  // 18 Von der Tuer aus: kein Mund, nur ein Nicken
  S([8, 'Irmi'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh2', off: -.04 }, k => { k.weg([.75, 1, 'lin']); k.cam([960, 470, 1.2]); held(k, { n: 1.8 }); irmi(k, { x: .02, y: 2.7, weich: 2 }); });
  // 19 Sie sieht das Nicken und freut sich
  S(9, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh3', off: -.4 }, k => { k.weg(.8); k.schaerfe(2.6, 4); irmi(k, { emo: [[0, 'curious'], [.2, 'joy']], noblink: true }); });
  // 20 DU dreht sich um
  S([9, 'umdrehst'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh4', off: -.05 }, k => { k.weg(.7); held(k, { n: 0, blick: k.kf([[0, -90], [.1, -90], [.8, 12, 'io']]), kopf: k.kf([[0, 0], [.55, 44, 'io']]), emo: 'neutral', noblink: false }); });
  // 21 Sie laechelt noch. Dann zieht sie leise die Tuer zu
  S([9, 'lächelt'], 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh5', off: -.08 }, k => { const a = k.w('Dann') + .1, z = k.w('zu') + .2, g = k.kf([[a, 84], [z, 0, 'io']]); k.weg(0); dunkler(k, k.p01(z - .6, z));
    irmi(k, { emo: [[0, 'joy'], [a - .15, 'happy']], welt: [[a - .3, .42, 2.3], [a + .5, .48, 2.72, 'io']], legs: [[0, 'stand'], [a - .3, 'walk'], [a + .5, 'stand']], noblink: true, arms: [[0, HALT], [a, { L: HALT.L, R: HALT.R }]] }); blatt(k, g); k.sfx('creak', a + .3, .15); k.sfx('door', z - .05, .22); });
  // 22 Zu.
  S(9, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh5z', off: 4.35 }, k => { k.weg([0, .35, 'an']); });
  // 23 "Nimmt sie gut auf": er dreht sich zurueck und nickt weiter, hinter ihm die geschlossene Tuer. Stehen lassen.
  S(10, 'kinderzimmer_b', { fahrt: 'kinderzimmer_e2c_kh6' }, k => { const u = k.w('nickst') - .25; k.mood('traurig'); k.weg([0, .75, 'lin']);
    held(k, { n: k.p01(u, u + .5), blick: k.kf([[0, -40], [.7, -90, 'io']]), kopf: k.kf([[0, 40], [.15, 40], [.9, 0, 'io']]), emo: [[0, 'neutral'], [1.2, 'smug'], [u, 'calm']] }); });
};
