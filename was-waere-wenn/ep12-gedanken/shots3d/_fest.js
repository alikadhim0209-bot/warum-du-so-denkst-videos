// Folge 12, Erntefest: Helfer fuer Kamerafahrten auf dem Festplatz (Teil C, auch fuer Kapitel 25). Aufruf: const FE = require('./_fest')(X, H)
// FE.menge(k, o)       300 Leute in einer Fahrt, sitzend, blicken zur Buehne. Zuerst zeichnen, danach die Hauptfiguren mit welt.
//                      o: steht (0..1, Zahl oder Keyframes: springt auf und jubelt), schau ([x, y] oder 'buehne': wohin alle sehen), wende: { t, ziel, ruck } (alle drehen zugleich den Kopf), hoch 0..1 (Blick zum Bild), emo, ohne(x, y) => true laesst einen Platz frei, bis (nur Reihen bis Nr.)
// FE.baer(k, o)        Eisbaer als Bild in der Welt: { welt, h (Meter), kipp (Grad, faellt zur Seite wie eine Pappwand), alpha }, wird von Buehne und Mais verdeckt
// FE.papabild(k, o)    das Bild dahinter: Papa riesig mit Muetze im Gesicht, davor DU ganz klein mit Zeichnung. { welt, h, arm 0..1 (Zeichnung hochhalten), alpha }. Auch 2D: FE.papabildBei(k, x, y, ppm, o)
// FE.weiss(k, a, o)    weisses Licht des Bildes auf der Szene, a 0..1, o.von [x, y] in Bildpunkten
// FE.lichter(k)        Motten und Staub im Licht der Ketten (etwas bewegt sich immer)
module.exports = (X, H) => {
  const { P, shape, line, ell, rr, poly, smooth, rnd, clamp, INK, col } = X, { wert, mix, gl, schein } = H, { createCanvas } = require('@napi-rs/canvas');
  const { BUILDS, unitsTall } = require('../../engine/rig.js'), cast = require('../cast.js'), GR = require('../../engine/haende.js').GRIFFE, FE = {};
  const KNIE = [-.02, .62, 'relax', 0, 'front', undefined, .55], KN2 = [-.24, .66, 'relax', 0, 'front', undefined, .5], HAND = ['lap', { L: KNIE, R: KNIE }, 'crossed', { L: KNIE, R: KN2 }, 'think', 'lap', { L: KNIE, R: KNIE }, { L: KNIE, R: KN2 }], MIEN = ['smile', 'neutral', 'happy', 'curious', 'smile', 'neutral', 'happy'];
  const kurz = a => { while (a > 180) a -= 360; while (a < -180) a += 360; return a; }, W = 1920, HH = 1080;

  // ---------- Plaetze: fest, je Reihe zwei Bloecke zu 9 ----------
  const PLATZ = []; for (let nr = 1; nr <= 15; nr++) for (const seite of [0, 1]) for (let i = 0; i < 9; i++) { const z = nr * 97 + seite * 41 + i * 7; if (rnd(z + 9.1) < .05) continue; PLATZ.push({ nr, seite, i, z, x: (seite ? 3.3 : -3.3) + (i - 4) * .5 + (rnd(z) - .5) * .07, y: -3.6 - 1.15 * (nr - 1), id: 'm' + (1 + (i * 5 + nr * 11 + seite * 7 + Math.floor(i / 5) * 2) % 24), q: rnd(z), q2: rnd(z + 3.3), q3: rnd(z + 5.7) }); }
  FE.PLATZ = PLATZ;
  FE.menge = (k, o = {}) => { if (!k.q3) return; const K = k.q3.kam, L = [];
    for (const p of PLATZ) { if (o.bis && p.nr > o.bis || o.ohne && o.ohne(p.x, p.y, p)) continue; const q = k.p3(p.x, p.y, 0); if (q.z < (o.nah || .9)) continue; const r = q.ppm * 1.2; if (q.x < -r || q.x > W + r || q.y - 2.2 * q.ppm > HH || q.y < -200) continue; L.push([q, p]); }
    L.sort((a, b) => b[0].z - a[0].z); const hoch = wert(k, o.hoch, 0), sprung = wert(k, o.steht, 0);
    for (const [q, p] of L) { const f = cast[p.id], B = { ...BUILDS[f.build || 'teen'], ...(f.dims || {}) }, t = k.wt + p.q * 9, ziel = o.schau && o.schau !== 'buehne' ? o.schau : [0, 1.7];
      const zuK = Math.atan2(K[1] - p.y, K[0] - p.x) * 180 / Math.PI, win = (zx, zy) => kurz(Math.atan2(zy - p.y, zx - p.x) * 180 / Math.PI - zuK), kb = kurz(90 - zuK) + (p.q - .5) * 16; // Koerper schaut nach +y
      let kopf = kurz(win(ziel[0], ziel[1]) - kb) + (p.q2 - .5) * 16 + 4 * Math.sin(t * .7), dreh = kb;
      if (o.wende) { const u = gl(k.t, o.wende.t + p.q * .1, o.wende.t + .42 + p.q * .16), z2 = kurz(win(o.wende.ziel[0], o.wende.ziel[1]) - kb); dreh += clamp(z2, -75, 75) * .55 * u; kopf = mix(kopf, clamp(z2, -140, 140) - clamp(z2, -75, 75) * .55, u); }
      const auf = o.steht === undefined ? 0 : clamp((sprung * 1.6 - p.q2 * .55) / .45), st = auf > .35, hupf = st ? Math.max(0, Math.sin(k.wt * (6.2 + p.q) + p.q2 * 6)) * .10 * auf : 0, kipp = clamp(.10 + .5 * (K[2] - 1) / Math.max(1.6, q.z), .1, .36);
      k.actor(p.id, { at: [q.x, q.y - hupf * q.ppm, q.ppm], ruhig: true, dreh, kopf: clamp(kopf, -98, 98), pitch: hoch * -.7, tilt: (p.q2 - .5) * 8 + 2 * Math.sin(t * .9), lean: (p.q3 - .5) * 6 + 1.4 * Math.sin(t * .5),
        ...(st ? { legs: 'stand', crouch: auf < .9 ? .3 * (1 - auf) : 0, arms: p.q > .62 ? 'cheer' : p.q > .4 ? 'up' : p.q > .2 ? 'cheer' : 'pointup' } : { legs: 'sitzbank', seat: .46 * unitsTall(B) / (f.h || B.h), kipp, beine: { L: { vor: .42 + .2 * p.q, aus: 1.1 + .5 * p.q2 }, R: { vor: .42 + .2 * p.q2, aus: 1.1 + .5 * p.q } }, arms: HAND[(p.i * 3 + p.nr * 5 + p.seite) % HAND.length] }),
        emo: typeof o.emo === 'function' ? o.emo(p) : o.emo || MIEN[(p.i * 2 + p.nr * 3 + p.seite) % MIEN.length], look: [0, -.8 * hoch], phase: p.q * 5, shadowA: .6 }); } };

  // ---------- Bilder in der Welt ----------
  P.reg('fest_frei', (c, o) => { if (o.mal) o.mal(c); });
  FE.inWelt = (k, welt, mal, o = {}) => k.prop('fest_frei', { welt, mal, schatten: 0, dick: .05, weit: 40, gross: 40, unten: 2, weich: 0, ...o }); // mal(c): 400 Einheiten = 1 m, Ursprung am Fuss
  FE.baer = (k, o) => { const h = wert(k, o.h, 6), al = wert(k, o.alpha, 1), kp = wert(k, o.kipp, 0), w = Array.isArray(o.welt[0]) ? null : o.welt; if (h < .02 || al < .01) return; const p = k.p3(w || o.welt); k.draw(c => schein(c, p.x, p.y - h * .52 * p.ppm, Math.min(2600, h * p.ppm * 1.15), '205,228,255', (o.schein === undefined ? .42 : wert(k, o.schein)) * al * (1 - Math.min(1, Math.abs(kp) / 95))));
    FE.inWelt(k, w || o.welt, c => { c.save(); const d = Math.sign(kp) * .33 * h * 400; c.translate(d, 0); c.rotate(kp * Math.PI / 180); c.translate(-d, 0); const s = h * 400 / 1000; c.scale(s, s); P.draw(c, 'denkbaer', { lw: 1 }, k.t); c.restore(); }, { alpha: al }); return p; };
  // Zeichnung: krakelig, ein Mann mit gruener Muetze, davor ein kleiner Mensch; unten die Schuhe besonders gross
  FE.zeichnung = (c, s = 1) => { c.save(); c.scale(s, s); shape(c, poly([[-40, -52], [41, -50], [39, 52], [-41, 50]]), '#fff7dc', { lw: 7, shW: 6 }); shape(c, ell(-8, -18, 12), '#f3cdb0', { lw: 3.4, sh: false }); shape(c, smooth([[-23, -22], [-8, -37], [8, -22]]), '#3f8a4e', { lw: 3.4, sh: false }); line(c, [[-8, -6], [-8, 18]], 9, '#2f5f7a'); shape(c, ell(-17, 27, 13, 8), '#6b3f2a', { lw: 3.4, sh: false }); shape(c, ell(6, 27, 13, 8), '#6b3f2a', { lw: 3.4, sh: false }); shape(c, ell(25, 6, 7), '#f3cdb0', { lw: 3, sh: false }); line(c, [[25, 14], [25, 30]], 6, '#ffb52e'); line(c, [[-2, 4], [20, 16]], 3.4, '#e8453c'); c.restore(); };
  const bildMalen = (k, c, m, o) => { const g = k.ctx, q3 = k.q3, zb = k.zb; k.ctx = c; k.q3 = null; const arm = wert(k, o.arm, 1), blick = wert(k, o.dreh, -16); // m = Einheiten je Bildmeter, Papa 1,78 m hoch
    H.papa(k, { at: [-.12 * m, 0, m], dreh: blick, kopf: 0, pitch: .5, look: [0, 1], emo: 'neutral', arms: 'down', shadow: false, tief: .95, leben: .4 });
    const z = k.actor('du4', { at: [.62 * m, .02 * m, m * .46], dreh: -62, kopf: -8, ruhig: true, emo: 'smile', look: [-.7, -.9], pitch: -.6, shadow: false, arms: { L: [.62, .55 - .95 * arm, 'pinz', 0, 'front', undefined, .5], R: [-.5, .6 - .95 * arm, 'pinz', 0, 'front', undefined, .5] } });
    c.save(); c.translate((z.handL[0] + z.handR[0]) / 2, (z.handL[1] + z.handR[1]) / 2 - .06 * m * .46); c.rotate(-.08 + .03 * Math.sin(k.t * 2)); FE.zeichnung(c, m * .46 / 210); c.restore(); k.ctx = g; k.q3 = q3; k.zb = zb; return z; };
  FE.papabild = (k, o) => { const h = wert(k, o.h, 20), p = k.p3(o.welt), al = wert(k, o.alpha, 1); if (al < .01) return; k.draw(c => schein(c, p.x, p.y - h * .5 * p.ppm, Math.min(2600, h * p.ppm * 1.0), '215,232,255', .5 * al)); return FE.inWelt(k, o.welt, c => bildMalen(k, c, h * 400 / 1.78, o), { alpha: al }); };
  FE.papabildBei = (k, x, y, ppm, o = {}) => { let z; k.draw(c => { c.translate(x, y); z = bildMalen(k, c, ppm, o); }); return z; };

  // ---------- Licht ----------
  FE.weiss = (k, a, o = {}) => { const v = wert(k, a), [x, y] = o.von || [960, -200]; if (v < .01) return; k.draw(c => { c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 60, x, y, o.r || 1900); g.addColorStop(0, `rgba(205,226,255,${.62 * v})`); g.addColorStop(.5, `rgba(190,215,255,${.30 * v})`); g.addColorStop(1, `rgba(170,200,255,${.10 * v})`); c.fillStyle = g; c.fillRect(-60, -60, 2040, 1200); }); };
  FE.lichter = (k, n = 26, o = {}) => k.draw(c => { for (let i = 0; i < n; i++) { const t = k.wt * (.35 + .5 * rnd(i)) + rnd(i + 5) * 60, x = (rnd(i + 11) * 2100 + 60 * Math.sin(t * 1.3 + i) + 34 * Math.sin(t * 3.1 + i * 2)) - 90, y = rnd(i + 21) * (o.hoch || 560) + 40 * Math.sin(t * 1.7 + i * 3), r = 1.6 + 2.6 * rnd(i + 31); c.fillStyle = `rgba(255,232,180,${.25 + .35 * Math.abs(Math.sin(t * 4 + i))})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });

  // ---------- Requisiten ----------
  P.reg('fest_mikro', (c, o) => { shape(c, rr(-8, -14, 16, 78, 7), '#2b2e3c', { lw: 6, shW: 5 }); shape(c, ell(0, -28, 17, 19), '#9aa0ad', { lw: 6, shW: 7 }); line(c, [[-13, -24], [13, -24]], 2.6, '#5e6472'); line(c, [[-11, -34], [11, -34]], 2.6, '#5e6472'); line(c, [[0, -44], [0, -12]], 2.6, '#5e6472'); shape(c, rr(-9, -13, 18, 7, 2), '#e2ae2c', { lw: 3, sh: false }); });
  GR.fest_mikro = { griff: 'kraft', bei: [0, 18], an: [0, 34], lage: 'steht', s: 1.05 };
  P.reg('fest_brot', (c, o) => { const b = clamp(o.biss || 0); c.save(); c.rotate((o.kipp || 0) * Math.PI / 180); shape(c, smooth([[-66, 10], [-20, 16], [40, 14], [78, 6], [60, 24], [0, 30], [-52, 26]]), '#c26a34', { lw: 6, shW: 6 }); shape(c, smooth([[-44, 2], [0, -4], [46, 4], [40, 18], [-40, 18]]), '#e2a552', { lw: 6, shW: 7 }); line(c, [[-30, 5], [-14, 1], [0, 6], [16, 1], [30, 6]], 5, '#f2c53a'); shape(c, smooth([[-46, 14], [0, 10], [46, 14], [40, 34], [0, 40], [-40, 34]]), '#e8b56a', { lw: 6, shW: 8 }); c.restore(); }); // Wurst im Broetchen
  GR.fest_brot = { griff: 'kante', bei: [0, 30], an: [0, 30], lage: 'steht', s: 1.0 };
  // Gummistiefel fuers Maedchen: sp: FE.STIEFEL (Knoechel (0, -34), Sohle y 16, Spitze 80 L, vorn = +x)
  FE.STIEFEL = { schuh: (c, q) => { const L = q.L, [kx, ky] = q.knie, n = Math.hypot(kx, ky + 34) || 1, h = Math.min(74, n * .62), ux = kx / n, uy = (ky + 34) / n, tx = ux * h, ty = -34 + uy * h, b = 27, f = '#e8453c'; shape(c, k => { k.moveTo(tx - b, ty); k.lineTo(tx + b, ty); k.lineTo(24, -26); k.quadraticCurveTo(40 * L, -16, 66 * L, -12); k.quadraticCurveTo(80 * L, -4, 76 * L, 8); k.lineTo(-32, 8); k.lineTo(-27, -30); k.closePath(); }, f, { shW: 16, lw: 8 }); shape(c, rr(-36, 2, 36 + 82 * L, 15, 7), '#fff3d6', { lw: 7, sh: false }); line(c, [[tx - b, ty + 5], [tx + b, ty + 5]], 9, '#ffd23e'); line(c, [[-14, -22], [-13, -6]], 6, 'rgba(255,255,255,.6)'); } };
  return FE;
};
