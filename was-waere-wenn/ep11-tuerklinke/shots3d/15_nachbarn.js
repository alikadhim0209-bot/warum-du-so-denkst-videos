// Kapitel 15 nachbarn (Teil C). Sonntag, 15 Uhr: Mama sucht den Hut, DU hilft mit. Ab Zeile 7 leise: DU mit dem Paket, dann die letzte freie Tuer.
// Aufbau: Kueche (Suchfolge, zweimal dieselbe Waschmaschine) -> Bett -> Mama im Flur -> OPA -> Frau Becker -> Zimmer -> Abstellkammer -> Meer.
// Seiten: DUs eigene rechte Hand ist L (bunter Aermel) und fuehrt die Klinke. Das Paket steckt unter dem linken Arm (R).
// Tueren: Wohnungstuer, DUs Zimmertuer und Bad tragen schon einen schwarzen Ring, die Abstellkammer keinen.
module.exports = (S, T) => {
  const H = require('./_h')(T), C = require('./_teil_c')(T, H), HA = require('../../engine/haende.js'), { A, mix, gl } = H, { P, shape, line, ell, poly, rr, smooth, clamp, rnd, shade, INK } = T, D = Math.PI / 180;
  const du = (k, welt, o) => H.du(k, 15, welt, o), mama = (k, welt, o) => A(k, 'mama', welt, o);
  const f = (n, o) => ({ fahrt: 'e11_' + n, ...o });

  // Eigene Mienen ohne Schweisstropfen
  const M = require('../../engine/rig.js').EMO; Object.assign(M, { c15_klamm: { ...M.awkward, sweat: 0 }, c15_starr: { eyes: 'open', brow: [15, 8], mouth: 'flat' }, c15_zu: { eyes: 'closed', brow: [10, 26], mouth: 'frown' } });

  // ---- Tueren ----
  const WAND = { freistehend: false, raum: true };
  const wohnung = (k, o) => k.tuer({ welt: [1.05, -8.75, 0], blick: 90, ...WAND, farbe: '#3f6f8f', ring: 1, ring2: 1, klinke: 0, oeffnet: 'aussen', ...o });
  const dutuer = (k, o) => k.tuer({ welt: [2.15, -4.8, 0], blick: 180, ...WAND, farbe: '#4f7fb0', ring: 1, klinke: 0, ...o });
  const badtuer = (k, o) => k.tuer({ welt: [-.05, -2.6, 0], blick: 0, ...WAND, farbe: '#8fbfd2', ring: 1, klinke: 0, ...o });
  const kammer = (k, o) => k.tuer({ welt: [2.15, -7.2, 0], blick: 180, ...WAND, farbe: '#c9a86a', klinke: 0, oeffnet: 'innen', ...o });
  const opatuer = (k, o) => k.tuer({ welt: [.62, -11.55, 0], blick: 90, ...WAND, farbe: '#4f6f5a', klinke: 1, ...o });
  const becker = (k, o) => k.tuer({ welt: [2.95, -9.85, 0], blick: 180, ...WAND, farbe: '#a85a4a', klinke: 0, klinke2: 0, oeffnet: 'innen', auf: .84, ...o });

  // ---- Requisiten ----
  P.reg('c15_orange', c => { shape(c, ell(0, 0, 17, 16.5), '#f59a2c', { lw: 6, shW: 8 }); shape(c, ell(1, -15, 3.4, 2.6), '#5f8a3a', { lw: 3.5, sh: false }); });
  P.reg('c15_waesche', (c, o) => { const w = o.farbe || '#5f8fb0'; if (o.liegt) c.scale(1.15, .34);
    if (o.art === 'socke') { shape(c, k => { k.moveTo(-13, -46); k.lineTo(13, -46); k.lineTo(13, 0); k.quadraticCurveTo(16, 12, 40, 14); k.quadraticCurveTo(52, 28, 34, 32); k.lineTo(0, 32); k.quadraticCurveTo(-18, 26, -13, 0); k.closePath(); }, w, { lw: 7, shW: 8 }); line(c, [[-13, -34], [13, -34]], 8, '#ffffff'); }
    else if (o.art === 'hemd') shape(c, poly([[-34, -52], [-14, -58], [0, -48], [14, -58], [34, -52], [66, -18], [46, 0], [34, -12], [36, 54], [-36, 50], [-34, -12], [-48, 2], [-66, -16]]), w, { lw: 7, shW: 14 });
    else { shape(c, smooth([[-52, -34], [0, -42], [54, -30], [48, 34], [4, 28], [-48, 40]]), w, { lw: 7, shW: 14 }); line(c, [[-46, -18], [0, -26], [48, -14]], 6, '#fff6e6'); line(c, [[-46, 20], [2, 12], [46, 18]], 6, '#fff6e6'); } });
  const LOCKEN = (c, vorn, i) => { if (!vorn) return; for (const [y, n, v] of [[-92, 5, 0], [-132, 4, .5], [-160, 2, .5]]) for (let j = 0; j < n; j++) { const a = (j + .5 - n / 2) * (y < -150 ? 50 : 36) + i.w * .9, l = ((a + 180) % 360 + 360) % 360 - 180; if (Math.abs(l) > 84) continue; const q = Math.sqrt(Math.max(3000, 172 * 172 - y * y)), z = Math.cos(l * D), x = Math.sin(l * D) * q; c.save(); c.translate(x, y); c.rotate(l * .35 * D); c.scale(Math.max(.4, z), 1); shape(c, rr(-29, -17, 58, 34, 15), '#ff9ec2', { lw: 7, shW: 9 }); for (const d of [-15, 0, 15]) line(c, [[d, -13], [d, 13]], 4, '#d9628f'); c.restore(); } };
  const beckerin = (k, welt, o) => A(k, 'becker', welt, { ...o, sp: { kopfteil: LOCKEN, ...(o.sp || {}) } });

  // Paket unter dem linken Arm (R): Hand unter der Kante, Karton an der Huefte
  const UNTERM = [.34, .66, 'platte', 0, undefined, undefined, .16], PAKET = { p: 'paket', griff: 'platte', lage: 'steht', bei: [0, 22], an: [-34, 46], dreh: -62, s: .8 };
  const staub = (k, x, y, n = 24, z = [.4, 2.1]) => H.staub(k, x, y, z, n);
  const SCH = (k, L, vol = .6, o = {}) => { for (const t of L) k.sfx('schritte_holz', t, vol, { dauer: .3, ...o }); };

  // Geworfenes: fliegt im Bogen mit 9,81, bleibt liegen
  const wurf = (k, t0, von, bis, hoch, o) => { if (k.t < t0) return; const s = k.sprung(t0, von, bis, hoch), l = k.t >= s.t1; const g = l ? .03 : .16; k.prop('c15_waesche', { welt: l ? bis : s.welt.map(([t, w, e]) => [t, [w[0], w[1], w[2] - .16], e || 'lin']), hoch: g, schatten: l ? 1 : 0, liegt: l && !o.haengt, rot: l ? (o.ende || 0) : (k.t - t0) * (o.dreh || 260), ...o }); return s; };
  const wuehlt = [[0, { L: [.12, .3, 'griff', .05, 'front', undefined, .8], R: [.16, .4, 'griff', .05, 'front', undefined, .8] }]];

  // Mama wuehlt im Korb auf der Waschmaschine: beide Haende vorn unten, eine bleibt immer drin. Zu den Zeiten W holt die andere etwas heraus und wirft es ueber die Schulter (Abstand mindestens .8 s). W: [Zeit, Art, Farbe]
  const KORB = [3.1, 2.12, .98], korb = (k, W) => { const an = W.flatMap(([t]) => [[t - .2, 1], [t - .05, 0], [t + .05, 0], [t + .25, 1]]), g = (x, p, q) => ({ welt: [x + .035 * Math.sin(k.t * 7 + p), KORB[1], KORB[2] + .035 * Math.sin(k.t * 10 + p)], k: q }), h = W.find(([t]) => k.t >= t - .17 && k.t < t);
    mama(k, [3.14, 1.56], { blick: 112, talk: false, arms: { L: [.12, .42, 'griff', 0, 'front', undefined, .7], R: [.95, -.62, 'griff', 0, 'front', undefined, -.1] }, greif: { L: g(KORB[0] + .1, 0, 1), R: g(KORB[0] - .1, 2, W.length ? an : 1) }, hold: h ? { R: { p: 'c15_waesche', art: h[1], farbe: h[2], griff: 'kraft', bei: [0, 20], an: [0, -44], lage: 'haengt', s: .9 } } : {}, emo: 'determined', lean: W.length ? W.flatMap(([t]) => [[t - .25, 8], [t, -3], [t + .28, 8]]) : 8, look: [0, .8], pitch: .3 }); };
  const kuechenuhr = k => H.uhr(k, { welt: [1.27, 2.42, 2.1], hoch: .3, h: 3, m: 0, s: .86, tiefe: -.12, schatten: 0, farbe: '#f0604d' });     // die eingebaute Uhr steht auf neun
  const HEMD = ['hemd', '#d9624a'], TUCH = ['tuch', '#5f8fb0'], SOCKE = ['socke', '#f2b63c'], LILA = ['socke', '#a56bd6'], WURF = [2.92, 1.42, 1.62], liegt = (k, welt, [art, farbe], s) => k.prop('c15_waesche', { welt, hoch: .03, liegt: 1, art, farbe, s });

  // 1 Uhr drei ganz nah, dann Schwenk hinunter: Mama steht bis zu den Ellenbogen im Waeschekorb und wirft alles hinter sich · Gesicht weg von uns, Kopf ruckt · neu ab 1,5 s: Mama, dann jede halbe Sekunde ein Waeschestueck · Uhr, Stoff · echter Wurf, Fliesen, Sonne mit Staub
  S(1, 'e11_kueche_t', f('kueche_t_c_uhr'), k => {
    const n = k.w('Noch'); k.weg([[0, 0], [n - .35, .05, 'lin'], [n + 1.0, .93, 'sanft'], [k.d, 1, 'lin']]); k.cam([[0, 955, 500, 1.34], [n - .35, 955, 480, 1.4, 'lin'], [n + .8, 960, 540, 1, 'sanft'], [k.d, 960, 540, 1.03, 'lin']]); k.hand(3, .8); k.mood('m_schleich'); k.sfx('hall', 0, 1, { was: 'zimmer' }); k.sfx('raum', 0, .8, { was: 'r_wohnung' }); k.sfx('r_uhr', 0, .9, { dist: 1.5, dauer: 2 });
    kuechenuhr(k);
    const W = [[n + .95, ...HEMD], [n + 1.8, ...TUCH], [n + 2.65, ...SOCKE]]; for (const [t] of W) k.sfx('stoff', t - .05, .6, { dist: 3 });
    korb(k, W); const w = (i, bis, h, o) => wurf(k, W[i][0], WURF, bis, h, { art: W[i][1], farbe: W[i][2], s: .9, ...o });
    w(0, [2.22, .5, .76], .4); w(1, [1.35, 1.5, 0], .45, { dreh: -300, s: .8 }); w(2, [1.05, .95, 0], .4, { dreh: 420 });
    staub(k, [-.6, 2.4], [.2, 2.2]);
  });

  // 2 DU steht vorn und hilft mit: hebt eine Orange am Stiel hoch, sieht gruendlich darunter · linke Hand in der Huefte · Mamas naechste Socke landet geknickt auf dem Kopf, DU schuettelt sie nach einem Moment ab, ohne hinzusehen · auf dem Tisch liegt noch das rote Hemd · Stoff
  S([1, 'Du'], 'e11_kueche_t', f('kueche_t_suchen'), k => {
    k.weg([.74, .8, 'lin']); k.hand(3.5, .9); const t0 = .28, ab = 1.0; k.sfx('stoff', t0 + .55, .5, { dist: 1.5 }); k.sfx('stoff', ab, .4, { dist: 1.5 });
    kuechenuhr(k); liegt(k, [2.22, .5, .76], HEMD, .9); liegt(k, [1.35, 1.5, 0], TUCH, .8); korb(k, [[t0, ...LILA]]);
    const d = du(k, [.62, .86], { blick: -74, talk: false, arms: { L: [.86, -.2, 'pinz', 0, 'front', undefined, .3], R: [-.02, .74, 'fist', 0, undefined, 1, .05] }, hold: { L: { p: 'c15_orange', griff: 'pinz', bei: [13, 48], an: [0, -13], lage: 'steht', s: 1.5 } }, emo: 'think', kopf: -30, look: [-1, .3], tilt: [[0, 9], [ab - .05, 9], [ab + .06, -9], [ab + .2, 12], [ab + .34, 6]], noblink: 1 });
    const s = k.sprung(t0, WURF, [.66, .86, 1.5], .35); if (k.t < t0) return; if (k.t < s.t1) { k.prop('c15_waesche', { welt: s.welt.map(([t, w, e]) => [t, [w[0], w[1], w[2] - .16], e || 'lin']), hoch: .16, tiefe: -1, art: 'socke', farbe: LILA[1], s: 1.25, rot: (k.t - t0) * 500, schatten: 0 }); return; }
    k.draw(c => { const q = d.s, u = k.t - s.t1, v = Math.max(0, k.t - ab - .06), W = Math.exp(-7 * u) * Math.sin(u * 20) * 9; c.translate(d.head[0] + (10 + 620 * v) * q, d.head[1] - (176 + 120 * v - 1900 * v * v) * q); c.rotate((W + v * 380) * D); c.scale(q * 1.05, q * 1.05);
      shape(c, z => { z.moveTo(-78, 22 + W); z.quadraticCurveTo(-58, -12, -20, -16); z.quadraticCurveTo(22, -20, 52, -4); z.quadraticCurveTo(84, 10, 92, 36 - W); z.quadraticCurveTo(90, 56, 70, 52 - W); z.quadraticCurveTo(50, 46, 46, 34); z.quadraticCurveTo(24, 16, -10, 18); z.quadraticCurveTo(-38, 20, -56, 46 + W); z.closePath(); }, LILA[1], { lw: 7, shW: 8 }); line(c, [[-70, 13 + W], [-48, 34 + W]], 8, '#ffffff'); });
  });

  // 3 Aus dem Kuehlschrank heraus: DU sucht mit ernstem Gesicht zwischen Milch und Kaese, hinten hebt Mama etwas hoch · Augen links, rechts · kaltes Licht, Dunst
  S([1, 'guckst'], 'e11_kueche_t', f('kueche_t_c_kuehl'), k => {
    k.weg([0, .9, 'lin']); k.hand(3, .9); k.sfx('schublade', .02, .35, { dumpf: .3 });
    mama(k, [-1.3, -2.1], { blick: 205, talk: false, arms: { L: [.34, .1, 'griff', 0, 'front', undefined, .7], R: [.1, .5, 'griff', 0, 'front', undefined, .6] }, hold: { L: { p: 'c15_waesche', art: 'tuch', farbe: '#f2b63c', griff: 'kraft', bei: [0, 20], an: [0, -34], lage: 'haengt', s: .9 } }, emo: 'determined', look: [0, .3] });
    du(k, [-2.9, .34], { blick: 90, talk: false, arms: 'down', emo: 'determined', lean: 6, look: [[0, .7, .3], [.42, .7, .3], [.54, -.7, .2], [.95, -.7, .2]], tilt: [[0, -5], [.42, -5], [.62, 6]], noblink: 1 });
    k.screen(c => { const w = Math.sin(k.t * 1.7) * 3, X0 = 250 + w, X1 = 1670 + w, Y0 = 118, Y1 = 850; const g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#f4fbff'); g.addColorStop(1, '#b9d6ea');
      const teil = (p, q) => { c.beginPath(); p.forEach((a, i) => i ? c.lineTo(...a) : c.moveTo(...a)); c.closePath(); c.fillStyle = q; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); };
      teil([[-20, -20], [X0, Y0], [X0, Y1], [-20, 1100]], '#cfe4f1'); teil([[1940, -20], [X1, Y0], [X1, Y1], [1940, 1100]], '#c3dcec'); teil([[-20, -20], [1940, -20], [X1, Y0], [X0, Y0]], g); teil([[-20, 1100], [X0, Y1], [X1, Y1], [1940, 1100]], '#a9cbe2');
      for (let i = 0; i < 4; i++) for (const d of [0, 1]) { const x = d ? 1940 - i * 60 : -20 + i * 60; line(c, [[x, 300 + (d ? 1 : 1) * 0], [d ? X1 : X0, 330]], 3, 'rgba(60,110,150,.0)'); }
      const st = (x, y, s, h) => { c.save(); c.translate(x, y); c.scale(s, s); h(); c.restore(); };
      st(1590, 985, 2.3, () => { shape(c, poly([[-60, -230], [60, -230], [60, 0], [-60, 0]]), '#ffffff', { lw: 6, shW: 20 }); shape(c, poly([[-60, -230], [0, -290], [60, -230]]), '#dcebf7', { lw: 6, sh: false }); shape(c, rr(-60, -150, 120, 74, 2), '#4db4ff', { lw: 5, sh: false }); shape(c, ell(0, -112, 24, 20), '#ffffff', { lw: 4, sh: false }); });
      st(760, 1010, 1.9, () => { shape(c, poly([[-120, 0], [120, 0], [120, -58], [-120, -96]]), '#ffc93c', { lw: 6, shW: 14 }); for (const [x, y, r] of [[-70, -34, 15], [0, -46, 11], [56, -24, 13], [-26, -16, 8]]) shape(c, ell(x, y, r, r * .85), '#e0a11f', { lw: 4, sh: false }); });
      st(1210, 1030, 1.8, () => { shape(c, rr(-62, -120, 124, 120, 16), '#d9efc9', { lw: 6, shW: 14 }); shape(c, rr(-66, -146, 132, 30, 8), '#e2453a', { lw: 6, sh: false }); for (const [x, y] of [[-28, -60], [6, -70], [34, -48], [-6, -30]]) shape(c, ell(x, y, 11, 30), '#7aa83a', { lw: 4, sh: false }); });
      st(300, 1030, 2.2, () => { shape(c, smooth([[-84, -10], [-90, -70], [-40, -112], [20, -108], [80, -84], [92, -30], [60, 0], [-40, 4]]), '#8ccb3e', { lw: 6, shW: 16 }); line(c, [[-50, -20], [-20, -70], [10, -96]], 5, '#5a9a2e'); line(c, [[10, -10], [30, -56], [60, -74]], 5, '#5a9a2e'); });
      const v = c.createRadialGradient(960, 60, 40, 960, 60, 900); v.addColorStop(0, 'rgba(235,248,255,.5)'); v.addColorStop(1, 'rgba(235,248,255,0)'); c.fillStyle = v; c.fillRect(0, 0, 1920, 1080);
      for (let i = 0; i < 9; i++) { const u = (rnd(i) + k.t * .16) % 1; c.globalAlpha = .16 * Math.sin(Math.PI * u); c.beginPath(); c.ellipse(200 + i * 190, 640 + u * 330, 150, 44, 0, 0, 7); c.fillStyle = '#ffffff'; c.fill(); } });
  });

  // 4 Briefkasten von innen: dunkel, im Schlitz zwei Augen, die Hand mit den bunten Streifen kommt herein und tastet ueber die Post · Papier · Licht nur durch den Schlitz
  S([1, 'Briefkasten'], 'e11_flur_tk', f('flur_tk_podest', { off: -.15 }), k => {
    k.weg([0, .1, 'lin']); k.hand(3, 1); k.sfx('papier', .16, .7, { dist: 1.5 }); k.sfx('klinke', .02, .25, { dumpf: .4 });
    const W = [.5, -10.2, .4]; du(k, W, { blick: 232, talk: false, emo: 'curious', arms: 'down', look: [[0, .3, .2], [.35, -.4, .5]], noblink: 1 }); const p = { y: k.p3(W[0], W[1], W[2] + 1.1).y };
    k.screen(c => { const y = p.y, x0 = 330, x1 = 1590, h = 105; c.beginPath(); c.rect(-20, -20, 1960, 1120); c.roundRect(x0, y - h, x1 - x0, 2 * h, 22); const g = c.createRadialGradient(960, y, 200, 960, y + 200, 1150); g.addColorStop(0, '#5b5672'); g.addColorStop(1, '#1d1930'); c.fillStyle = g; c.fill('evenodd');
      c.lineWidth = 16; c.strokeStyle = '#8d8aa6'; c.beginPath(); c.roundRect(x0 - 8, y - h - 8, x1 - x0 + 16, 2 * h + 16, 28); c.stroke(); c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.roundRect(x0, y - h, x1 - x0, 2 * h, 22); c.stroke();
      const u = gl(k.t / .3), tast = Math.sin(k.t * 15) * 26 * u, hx = mix(1330, 1060, u) + tast, hy = mix(y + 60, 790, u) + Math.abs(Math.sin(k.t * 15)) * -16;
      const brief = (x, yy, r, f2, m) => { c.save(); c.translate(x, yy); c.rotate(r * D); shape(c, rr(-250, -150, 500, 300, 8), f2, { lw: 8, shW: 30 }); if (m) { shape(c, rr(150, -120, 70, 84, 3), m, { lw: 5, sh: false }); for (const q of [-10, 24, 58]) line(c, [[-60, q], [130 - q, q]], 7, '#6a6f94'); } else line(c, [[-246, -146], [0, 20], [246, -146]], 7); c.restore(); };
      brief(470, 1040, -9, '#f7efe0', '#e2453a'); brief(1450, 1060, 7, '#dfeaf6'); brief(960, 1050 + tast * .15, 2 + tast * .1, '#fff8ea', '#4db4ff');
      c.translate(1920, 0); c.scale(-1, 1); const sx = 1400, sy = y + 40, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy), w = Math.atan2(dy, dx); c.save(); c.beginPath(); c.rect(-20, y - h + 6, 1960, 1200); c.clip(); c.translate(sx, sy); c.rotate(w); shape(c, rr(-160, -92, L + 60, 184, 34), '#3f6fc0', { lw: 14, shW: 44 }); ['#d23b2f', '#3f9b57', '#f0b92e'].forEach((q, i) => { c.fillStyle = q; c.fillRect(L - 330 + i * 62, -86, 34, 172); }); shape(c, rr(L - 108, -98, 34, 196, 14), shade('#3f6fc0', -.18), { lw: 10, sh: false }); c.restore();
      c.save(); c.translate(hx - Math.cos(w) * 40, hy - Math.sin(w) * 40); c.rotate(w - Math.PI / 2 + tast * .004); c.scale(-4.6, 4.6); HA.teile(c, HA.seite('open', false), 'DKRMZP', k.E.cast.du.skin, false); c.restore(); });
  });

  // 5 und 6 Aus der Waschmaschine heraus, zweimal dieselbe Einstellung, dasselbe Gesicht: Tuer auf, DU schaut, Tuer zu · Blech, Klappe
  const trommel = (k, zu) => {
    k.weg([.3, .5, 'lin']); k.hand(2, .8); k.sfx('schublade', 0, .5, { dumpf: .2, halbton: -4 }); if (zu) k.sfx('tuer_zu', k.d - .05, .35, { halbton: 5 });
    du(k, [3.06, .5], { tiefe: -.6, blick: 90, legs: 'crouch', talk: false, arms: 'down', emo: 'determined', look: [[0, 0, .1], [.3, 0, .1], [.4, -.55, .25]], noblink: 1 });
    k.screen(c => { const X = 960, Y = 530, R = 452; c.beginPath(); c.rect(-20, -20, 1960, 1120); c.moveTo(X + R, Y); c.arc(X, Y, R, 0, Math.PI * 2, true); c.closePath(); const g = c.createRadialGradient(X, Y, R, X, Y, 1150); g.addColorStop(0, '#aeb7c6'); g.addColorStop(.35, '#7f889b'); g.addColorStop(1, '#3a3d52'); c.fillStyle = g; c.fill('evenodd');
      const w = .1 * Math.sin(k.t * 5) * Math.exp(-2 * k.t); for (let j = 0; j < 4; j++) for (let i = 0; i < 30; i++) { const a = (i + j * .5) / 30 * Math.PI * 2 + w, q = R + 120 + j * 118; c.beginPath(); c.arc(X + Math.cos(a) * q, Y + Math.sin(a) * q, 15 + j * 4, 0, 7); c.fillStyle = '#25243a'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(230,238,250,.35)'; c.stroke(); }
      for (const a of [.5, 2.6, 4.71]) { c.save(); c.translate(X, Y); c.rotate(a + w); shape(c, rr(R + 78, -34, 700, 68, 30), '#98a2b5', { lw: 9, shW: 20 }); c.restore(); }
      c.lineWidth = 78; c.strokeStyle = '#4b4d62'; c.beginPath(); c.arc(X, Y, R + 32, 0, 7); c.stroke(); c.lineWidth = 7; c.strokeStyle = INK; for (const q of [R - 6, R + 72]) { c.beginPath(); c.arc(X, Y, q, 0, 7); c.stroke(); } c.lineWidth = 8; c.strokeStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.arc(X, Y, R + 44, 3.6, 5.2); c.stroke();
      const auf = clamp(k.t / (zu ? .18 : .27)) * (zu ? clamp((k.d - k.t) / .12) : 1), b = Math.cos(auf * Math.PI / 2); if (b > .02) { c.save(); c.translate(X - R, Y); c.scale(b, 1); shape(c, ell(R, 0, R, R), 'rgba(60,84,112,.93)', { lw: 12, sh: false }); shape(c, ell(R, 0, R * .74, R * .74), 'rgba(120,160,190,.9)', { lw: 8, sh: false }); line(c, [[R * .62, -R * .4], [R * .9, -R * .58]], 26, 'rgba(255,255,255,.5)'); c.restore(); } });
  };
  S([1, 'zweimal'], 'e11_kueche_t', f('kueche_t_c_trommel'), k => trommel(k, 1));
  S([1, 'Waschmaschine'], 'e11_kueche_t', f('kueche_t_c_trommel'), k => trommel(k, 0));

  // Tagesdecke, die vorn tiefer herunterhaengt (Maske vor allem, was unterm Bett liegt). hem(y) = Hoehe des Saums
  const decke = (k, hem, f0 = '#a87029', f1 = '#85561f') => k.draw(c => { const Y = [], n = 36; for (let i = 0; i <= n; i++) Y.push(-2.56 + 1.42 * i / n); const o = k.p3(-1.165, -1.9, .44), u = k.p3(-1.165, -1.9, .18), g = c.createLinearGradient(0, o.y, 0, u.y); g.addColorStop(0, f0); g.addColorStop(1, f1);
    const P0 = Y.map(y => k.p3(-1.165, y, .46)), P1 = Y.map((y, i) => k.p3(-1.165 + .012 * Math.sin(y * 21), y, hem(y) + .01 * Math.sin(y * 17))); c.beginPath(); P0.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); [...P1].reverse().forEach(p => c.lineTo(p.x, p.y)); c.closePath(); c.fillStyle = g; c.fill();
    c.save(); c.clip(); for (let i = 2; i < n; i += 4) { const a = P0[i], b = P1[i + 1] || P1[i]; line(c, [[a.x, a.y + (b.y - a.y) * .35], [b.x, b.y]], 9, 'rgba(80,45,10,.16)'); line(c, [[a.x + 9, a.y + (b.y - a.y) * .4], [b.x + 9, b.y]], 6, 'rgba(255,215,130,.12)'); } c.restore();
    c.beginPath(); P1.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.lineWidth = 5; c.strokeStyle = 'rgba(70,38,8,.55)'; c.stroke(); });

  // 7 DU schlendert pfeifend am eigenen Bett vorbei, Haende auf dem Ruecken, bleibt stehen, tastet mit der Ferse nach hinten: Erst als sie den Karton beruehrt, rutscht er unter die Decke, nur eine Ecke bleibt zu sehen · Augen an der Decke, Mund gespitzt · Karton schleift, Schritte
  S(2, 'e11_klein_zimmer', f('klein_zimmer_c_bett'), k => {
    const a = .8, b = .95, tr = b + .2, e = 1.68; k.weg([0, .9, 'lin']); k.hand(3, .8); SCH(k, [.12, .42, .7, e + .12, e + .42, e + .72], .5); k.sfx('karton', tr, .9, { dist: 2 }); k.sfx('stoff', tr + .05, .3);
    const PX = [[tr, -1.36], [tr + .26, -1.86, 'out']], px = k.t < tr ? -1.36 : k.t > tr + .26 ? -1.86 : -1.36 - .5 * (1 - (1 - (k.t - tr) / .26) ** 2), q = (px + 1.36) / -.5;
    k.prop('paket', { welt: [px, -1.62, 0], dreh: 62, s: .92, breit: .24 }); decke(k, y => .2 + (.075 * (1 - q)) * Math.exp(-(((y + 1.6) / .3) ** 2)) + .06 * q * Math.exp(-(((y + 1.86) / .1) ** 2)));
    du(k, [[0, -.78, -2.75], [a, -1.0, -1.42, 'lin'], [e, -1.0, -1.42], [k.d, -.72, -.55, 'lin']], { blick: [[0, 86], [a - .1, 86], [a + .16, 24], [e - .12, 24], [e + .12, 80]], talk: false, laute: [[0, 'u', .8], [.5, 'u', 1], [.8, 'o', .5], [1.3, 'u', .8], [1.6, 'o', .5], [2.0, 'u', 1], [3, 'u', 1]], legs: [[0, 'walk'], [a, 'stand'], [b, 'klettern2'], [tr + .34, 'stand'], [e, 'walk']], arms: 'behind', emo: 'curious', look: [[0, .1, -.8], [e, .3, -.8]], lean: [[b - .1, 0], [b + .2, -12], [tr + .3, -12], [tr + .55, 0]] });
    staub(k, [-1, 1], [-2.4, -.6], 20, [.3, 1.6]);
  });

  // 8 Vor der Wohnungstuer: Mama, Haende in den Hueften, DU steht sehr gerade · DU nickt viel zu eifrig · neu: Mama beugt sich vor · Stoff
  S(3, 'e11_flur_tk', f('flur_tk_wtuer'), k => {
    const j = k.w('jeden'); k.weg([.3, .95, 'lin']); k.hand(3, .8); k.sfx('hall', 0, 1, { was: 'flur' }); k.sfx('raum', 0, .8, { was: 'r_wohnung' }); k.sfx('stoff', .05, .5); k.sfx('stoff', j, .3);
    wohnung(k); kammer(k);
    mama(k, [.6, -8.15], { blick: 24, arms: 'hips', emo: [[0, 'determined'], [j, 'angry']], lean: [[0, 0], [j - .15, 0], [j + .2, 6]], look: [0, .35] });
    du(k, [1.5, -8.0], { blick: 150, kopf: -12, talk: false, arms: 'down', emo: [[0, 'smile'], [j + .3, 'c15_klamm']], squash: -.035, look: [0, -.35], pitch: [[j + .1, 0], [j + .22, .28], [j + .36, 0], [j + .5, .28], [j + .66, 0]] });
  });

  // 9 DU nah, der ganze Flur dahinter: das Laecheln haelt, bis „Bett“ faellt, dann werden die Augen gross, DU schluckt · Mama nur zu hoeren, DU sieht zu ihr hoch
  S([3, 'Und'], 'e11_flur_tk', f('flur_tk_c_duz'), k => {
    const b = k.w('Bett'); k.weg([0, 1, 'lin']); k.hand(3, .8); k.schaerfe(2.6, 4); k.sfx('atem', b + .3, .5, { dist: 1.5 }); C.nilstuer(k); badtuer(k); dutuer(k); kammer(k);
    du(k, [1.42, -7.12], { zu: [.72, -8.1], kopf: -6, talk: false, arms: 'down', emo: [[0, 'smile'], [b + .02, 'c15_starr'], [b + .3, 'worried']], noblink: 1, squash: [[0, -.03], [b, -.03], [b + .1, .02], [b + .3, -.03]], look: [[0, -.6, -.45], [b + .32, -.6, -.45], [b + .42, .6, .35]], pitch: [[b + .4, 0], [b + .5, .2], [b + .66, 0]] });
  });

  // 10 Besetzt!: Mama klopft bei OPA, die Stimme kommt nach dem ersten Schlag, die Faust bleibt in der Luft, sie sieht zu DU · DU daneben, stocksteif · Treppenhaus hallt
  S(4, 'e11_flur_t', f('flur_t_opa'), k => {
    const b = k.w('Besetzt'); k.weg([.15, .75, 'lin']); k.hand(3, .8); k.sfx('hall', 0, 1, { was: 'halle' }); k.sfx('raum', 0, .7, { was: 'r_flur' }); k.sfx('klopfen', .1, .8, { dist: 2 }); k.sfx('stimme', b - .1, 1, { dauer: 1.1, was: 'tuer' });
    const t = opatuer(k), Z = [.24, -11.46, 1.36];
    t.figur('mama', { welt: [1.28, -11.0], tiefe: -.3, blick: [[0, -104], [b + .75, -104], [b + 1.15, -150]], kopf: [[b + .42, 0], [b + .74, -62], [b + .85, -62], [b + 1.15, -40]], ruhig: true, talk: false, arms: [[0, 'klopfen_anL'], [b + .42, 'down']], greif: { L: { welt: Z, k: [[b + .3, 1], [b + .62, 0]] } }, klopfen: [.1], abstand: [[0, 4], [.25, 8], [b + .3, 8], [b + .5, 0]], emo: [[0, 'determined'], [b + .15, 'surprised'], [b + .6, 'deadpan']], look: [0, 0] }); t.davor();
    du(k, [.12, -10.66], { blick: -22, kopf: [[0, 0], [b + .3, 0], [b + .65, 30]], talk: false, arms: 'behind', emo: [[0, 'curious'], [b + .3, 'smile']], look: [0, 0] });
  });

  // 11 Frau Becker in ihrer Tuer, Lockenwickler, Tasse: denkt kurz nach, schuettelt den Kopf · Mama davor, DU hinter Mama · Lampe in der Diele
  const HB = [2.98, -9.95], MB = [2.1, -10.7], MB2 = [1.95, -10.42], DB = [2.1, -9.3];
  const tasse = { R: { p: 'tasse' } }, TA = [-.1, .42, 'griff', 0, 'front', undefined, .55], TR = [.1, .9, 'relax'];
  S(5, 'e11_flur_tk', f('flur_tk_c_becker'), k => {
    const n = k.w('Nein'); k.weg([0, .4, 'lin']); k.hand(3, .8); k.sfx('stoff', .1, .3); const t = becker(k);
    beckerin(k, HB, { zu: MB, arms: { R: TA, L: TR }, hold: tasse, emo: [[0, 'confused'], [n - .1, 'deadpan']], tilt: [[0, 6], [n - .1, 6], [n + .05, -4], [n + .22, 4], [n + .4, 0]], look: [0, -.1] }); t.davor();
    mama(k, MB, { zu: HB, talk: false, arms: [[0, { L: [.78, -.5, 'pinz', 0, 'front', undefined, .1], R: [.78, -.5, 'pinz', 0, 'front', undefined, .1] }], [n + .1, 'down']], emo: 'curious' });
    du(k, DB, { blick: -122, talk: false, arms: 'behind', emo: 'smile', look: [0, -.2] });
  });

  // 12 Naeher auf Frau Becker: „nur ein Croissant“, neben der Tasse zeigt sie zwischen Daumen und Fingern die Groesse, wundert sich nicht · DU ganz im Bild, die Augen wandern weg · Mama angeschnitten rechts
  S([5, 'Bei'], 'e11_flur_tk', f('flur_tk_c_becker'), k => {
    const c0 = k.w('Croissant'); k.weg([.45, .85, 'lin']); k.cam([[0, 960, 520, 1.04], [k.d, 960, 510, 1.09, 'lin']]); k.hand(2.5, .8); const t = becker(k);
    beckerin(k, HB, { zu: [1.2, -9.97], arms: [[0, { R: [.3, .62, 'griff', 0, 'front', undefined, .4], L: TR }], [c0 - .35, { R: [.3, .62, 'griff', 0, 'front', undefined, .4], L: [.42, .12, 'open', 0, 'front', undefined, .45] }]], hold: tasse, emo: [[0, 'think'], [c0 - .1, 'deadpan']], look: [[0, .4, -.3], [c0 - .3, .4, -.3], [c0 - .15, -.3, .5], [c0 + .4, 0, 0]] }); t.davor();
    mama(k, MB, { zu: HB, talk: false, arms: 'down', emo: 'curious' });
    du(k, DB, { blick: -122, talk: false, arms: 'behind', emo: [[0, 'smile'], [c0 + .1, 'c15_klamm']], look: [[0, .6, 0], [c0 + .15, .6, 0], [c0 + .28, -.5, -.6]] });
  });

  // 13 Gegenblick aus der Diele: „In der Dusche.“ · Mama versteht nichts · DU hinter ihr sieht sehr interessiert die Decke an und rueckt einen Schritt zur Wohnungstuer
  S([5, 'In'], 'e11_flur_tk', f('flur_tk_c_diele'), k => {
    k.weg([0, .35, 'lin']); k.hand(3, .8); wohnung(k, { auf: .8 });
    mama(k, MB2, { zu: [3.0, -9.95], talk: false, arms: 'down', emo: [[0, 'curious'], [.35, 'confused']], tilt: [[.3, 0], [.6, 7]] });
    du(k, [[0, 2.15, -9.42], [.55, 2.15, -9.42], [.95, 1.85, -9.42, 'lin']], { blick: -28, talk: false, arms: 'behind', legs: [[0, 'stand'], [.55, 'walk'], [.95, 'stand']], freq: 1.6, emo: 'c15_klamm', look: [[0, 0, 0], [.2, 0, 0], [.32, .5, -.95]] }); k.sfx('schritte_stein', .7, .4, { dauer: .3 });
  });

  // 14 Frau Becker zeigt mit dem Finger an Mama vorbei auf DU · Mama folgt dem Finger · DU erstarrt, nur die Augen wandern vom Finger zu Mama
  S(6, 'e11_flur_tk', f('flur_tk_c_becker'), k => {
    const i = k.w('Ihr'); k.weg([.4, .8, 'lin']); k.hand(3, .8); k.sfx('stoff', i - .1, .4); const t = becker(k);
    beckerin(k, HB, { zu: MB, arms: [[0, { R: TA, L: TR }], [i - .4, { R: TA, L: [.95, .16, 'point', 0, 'front', undefined, .5] }]], greif: { L: { welt: [2.74, -9.6, .87], k: [[i - .4, 0], [i - .1, 1]] } }, tiefe: -1.2, hold: tasse, emo: 'deadpan', look: [[0, 0, 0], [i - .3, 0, 0], [i - .15, -.7, .2]] }); t.davor();
    mama(k, MB, { zu: HB, kopf: [[0, 0], [i - .1, 0], [i + .3, 58]], talk: false, arms: 'down', emo: [[0, 'curious'], [i + .2, 'surprised']] });
    du(k, DB, { blick: -122, talk: false, arms: 'behind', emo: [[0, 'smile'], [i, 'c15_starr']], look: [[0, .5, -.1], [i, .5, -.1], [i + .12, .1, .3], [i + .55, .1, .3], [i + .66, .8, -.2]], noblink: 1 });
  });

  // 15 „Das kommt da oefter raus.“ Aus der Diele: Mama dreht sich um, DU schleicht auf Zehenspitzen schon halb durch die Wohnungstuer, haelt an, geht schneller weiter
  S([6, 'Das'], 'e11_flur_tk', f('flur_tk_c_diele'), k => {
    const o = k.w('öfter'); k.weg([.4, 1, 'lin']); k.hand(3, .9); for (const q of [.12, .42]) k.sfx('schritte_stein', q, .35, { dauer: .3 }); SCH(k, [o + .75, o + .95, o + 1.15], .5, { dist: 3 }); const t = wohnung(k, { auf: .8 });
    t.figur('du', { welt: [[0, 1.8, -9.42], [.55, 1.14, -9.36, 'lin'], [o + .55, 1.14, -9.36], [o + 1.35, 1.0, -7.4, 'lin']], blick: [[0, 165], [.3, 160], [.6, 110], [o + .5, 98]], kopf: [[0, 0], [o - .2, 0], [o + .05, -78], [o + .4, -78], [o + .6, 0]], ruhig: true, talk: false, sp: { aermel: 3 }, legs: [[0, 'walk'], [.55, 'stand'], [o + .55, 'run']], arms: [[0, { L: [.5, .5, 'open'], R: [.5, .5, 'open'] }], [o + .55, 'run']], emo: 'c15_klamm', lean: 4 });
    mama(k, MB2, { blick: [[0, 30], [o - .3, 30], [o + .3, 72]], kopf: [[0, 0], [o - .5, 0], [o - .1, 44], [o + .3, 24]], talk: false, arms: [[0, 'down'], [o + .4, 'hips']], emo: [[0, 'surprised'], [o + .45, 'annoyed']], lean: [[o + .4, 0], [o + .7, 6]] });
  });

  // ==== ab hier leise ====
  // DU sitzt weit genug auf der Matratze: Mulde und Schatten unter dem Po und Falten links und rechts davon, Beine haengen vor der Decke
  const SITZ = [-1.3, -1.5, .55], sitzt = (k, o) => { const V = (x, y, z) => k.p3(x, y, z); decke(k, () => .2);
    k.draw(c => { const r = V(-1.3, -1.5, .57).ppm, fleck = (p, w, h, a) => { c.save(); c.translate(p.x, p.y); c.scale(w * r, h * r); const g = c.createRadialGradient(0, 0, .25, 0, 0, 1); g.addColorStop(0, `rgba(58,26,6,${a})`); g.addColorStop(1, 'rgba(58,26,6,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
      fleck(V(-1.32, -1.5, .57), .5, .2, .62); fleck(V(-1.165, -1.47, .38), .34, .26, .5);
      for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { const a = V(-1.24 - i * .09, -1.5 + e * .17, .575), b = V(-1.2 - i * .14, -1.5 + e * (.44 + .05 * i), .58), m = V(-1.24 - i * .1, -1.5 + e * .3, .565); c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(m.x, m.y + .02 * r, b.x, b.y); c.lineCap = 'round'; c.lineWidth = 7 - i; c.strokeStyle = 'rgba(80,42,8,.34)'; c.stroke(); c.beginPath(); c.moveTo(a.x, a.y - 7); c.quadraticCurveTo(m.x, m.y + .02 * r - 8, b.x, b.y - 3); c.lineWidth = 4; c.strokeStyle = 'rgba(255,214,130,.3)'; c.stroke(); } });
    const d = du(k, SITZ, { legs: 'sit', seat: 16, dangle: 'tief', arms: 'paket_schoss', hold: { B: { p: 'paket', dreh: 0 } }, talk: false, blick: -14, sp: { h: 1.59, dims: { leg: 162 } }, ...o });   // Beine beim Sitzen etwas laenger, sonst liegen die Schuhe auf der Decke
    return d; };
  // Papiermond am Regal: haengt still, zittert jedes Mal leicht, wenn drueben etwas abgelegt wird (Pendel 25 cm)
  P.reg('c15_mond', (c, o) => { c.rotate((o.w || 0) * D); line(c, [[0, 0], [0, 74]], 3, '#fff3dc'); c.translate(0, 98); shape(c, z => { z.arc(0, 0, 27, -.9, 3.6); z.quadraticCurveTo(-4, 8, 17, -21); z.closePath(); }, '#ffe08a', { lw: 6, shW: 7 }); });
  const mond = (k, Z = []) => k.prop('c15_mond', { welt: [-.62, -.36, .82], hoch: .36, schatten: 0, tiefe: -.1, w: Math.sin(k.t * 1.1) * .8 + Z.reduce((q, t) => k.t > t ? q + 7 * Math.exp(-2.2 * (k.t - t)) * Math.sin((k.t - t) * 6.28) : q, 0) });
  // Sonnenfleck wandert langsam ueber Boden und Bett
  const sonne = (k, a, u0) => C.warm(k, a, 700 + (u0 + k.t * .06) * 900, 760, 720, '255,214,140');

  // 16 DU auf dem Bett, Paket auf dem Schoss, Haende an den Seiten, Fuesse haengen · Blick auf den Karton, bei „Dann geht er“ hoch ins Leere · Licht wandert · Uhr, Atem
  S(7, 'e11_klein_zimmer', f('klein_zimmer_kreis'), k => {
    const g = k.w('geht'); k.weg([.18, .5, 'lin']); k.hand(2.5, .6); k.mood('m_abschied'); k.sfx('hall', 0, 1, { was: 'zimmer' }); k.sfx('raum', 0, .6, { was: 'r_wohnung' }); k.sfx('r_uhr', 0, .35, { dist: 4 }); k.sfx('atem', g + .5, .35, { dist: 2 });
    sitzt(k, { emo: 'worried', look: [[0, 0, .8], [1.9, 0, .8], [2.1, .35, .5], [g - .1, .35, .5], [g + .1, .1, -.1]], pitch: [[0, .5], [g, .5], [g + .5, .1]], lean: [[0, 3], [g + .3, 3], [g + .9, 0]] }); mond(k); sonne(k, .34, 0); staub(k, [-1.4, 1], [-2.6, -.6], 30, [.4, 1.7]);
  });

  // 17 „Drei Jahre und einen Tag.“ DU dreht den Kopf zur Wand, dahinter packt Nils leise sein Werkzeug ein · Augen zuerst, dann der Kopf · Hammer, Schublade gedaempft
  S([7, 'Drei'], 'e11_klein_zimmer', f('klein_zimmer_kreis'), k => {
    k.weg([.5, .4, 'lin']); k.hand(2.5, .6); for (const [n, t, v] of [['ablegen', .1, .5], ['schublade', .75, .45], ['ablegen', 1.45, .45], ['holz', 1.95, .4]]) k.sfx(n, t, v, { dumpf: .8, dist: 5 });
    sitzt(k, { emo: 'worried', look: [[0, 0, .3], [.2, 0, .3], [.32, .8, -.1]], kopf: [[.3, 0], [.95, 52]] }); mond(k, [.1, 1.45, 1.95]); sonne(k, .34, .3); staub(k, [-1.4, 1], [-2.6, -.6], 30, [.4, 1.7]);
  });

  // 18 Enger, nur Gesicht, Haende, Karton: Die Haende rutschen nach und greifen enger, die Schultern gehen hoch · nur Angst, bei „kurz“ die Augen kurz zu, danach auf den Karton · langsam heran · Karton knarrt, Herz leise
  S(8, 'e11_klein_zimmer', f('klein_zimmer_c_schoss'), k => {
    const b = k.w('behältst'), n = k.w('kurz'); k.weg([.8, 1, 'sanft']); k.cam([[0, 960, 500, 1.1], [k.d, 960, 490, 1.2, 'lin']]); k.hand(2, .6); k.sfx('karton', b + .1, .4, { dist: 1.5 }); k.sfx('herz', b, .5, { dauer: k.d - b }); k.sfx('atem', n + .3, .4, { dist: 1.5 });
    const fest = gl(clamp((k.t - b) / .55)), zit = Math.sin(k.t * 31) * .5 * fest;
    sitzt(k, { hold: { B: { p: 'paket', dreh: 0, M: [180 - 30 * fest, 100, 160] } }, emo: [[0, 'worried'], [n, 'c15_zu'], [n + .4, 'worried']], look: [[0, .1, .8], [b + .5, .1, .8], [b + .65, -.4, .3], [n - .15, -.4, .3], [n, 0, .9]], pitch: [[0, .4], [b + .4, .4], [b + .8, .15], [n, .15], [n + .4, .45]], squash: [[b, 0], [b + .5, -.05]], lean: [[0, 1], [b, 1], [b + .6, 5]], dx: zit }); sonne(k, .3, .5); staub(k, [-1.3, .6], [-2.2, -.8], 22, [.5, 1.6]);
  });

  // 19 DU kommt mit dem Paket unterm linken Arm aus dem Zimmer, sieht zurueck den Flur hinunter, geht auf uns zu · Schritte auf Zehenspitzen
  S(9, 'e11_flur_tk', f('flur_tk_dutuer'), k => {
    k.weg([0, .3, 'lin']); k.hand(3.5, .9); k.sfx('hall', 0, 1, { was: 'flur' }); SCH(k, [.18, .52, .86, 1.2], .4); C.nilstuer(k); badtuer(k); dutuer(k, { auf: .8, oeffnet: 'innen' });
    du(k, [[0, 1.72, -4.72], [k.d, 1.2, -5.3, 'lin']], { blick: [[0, 200], [.4, 232]], kopf: [[0, 0], [.15, -62], [.6, -62], [1.0, 0]], talk: false, legs: 'walk', arms: { L: [.16, .88, 'fist'], R: UNTERM }, hold: { R: PAKET, L: { p: 'klinke' } }, emo: 'worried', look: [0, 0] }); staub(k, [.2, 1.8], [-4, -1]);
  });

  // 20 An der Abstellkammer: rechte Hand steckt die Klinke ins leere Loch, Paket unterm linken Arm · Augen auf dem Schloss · klack · neu: die Klinke sitzt, Hand laesst los und prueft
  const KX = 1.66, KY = -7.12;
  const hand = (k, t, von, an) => ({ hand: 'L', an: [[von, 0], [an, 1]] });
  S([9, 'steckst'], 'e11_flur_tk', f('flur_tk_c_klinke'), k => {
    const z = k.w('Klinke') + .3; k.weg([0, .45, 'lin']); k.hand(3, .8); k.sfx('klinke_einstecken', z, 1, { dist: 1.5 }); k.sfx('stoff', .1, .3);
    dutuer(k, { auf: .8, oeffnet: 'innen' }); const t = kammer(k, { klinke: [[z - .12, 0], [z, 1, 'lin']] });
    t.figur('du', { welt: [[0, KX - .16, KY + .16], [.35, KX, KY, 'sanft']], blick: -14, ruhig: true, talk: false, sp: { aermel: 3 }, legs: [[0, 'walk'], [.35, 'stand']], arms: { L: [.2, .5, 'pinz', 0, 'front', undefined, .5], R: UNTERM }, hold: k.t < z - .1 ? { R: PAKET, L: { p: 'klinke' } } : { R: PAKET }, greif: hand(k, t, .3, z - .15), emo: [[0, 'worried'], [z, 'determined']], look: [0, .4] }); t.davor();
  });

  // 21 „Die letzte freie Tuer“: DU haelt die Klinke fest und sieht ueber die Schulter zurueck zur Tuer hinten links · nur Augen und Kopf · Stille, eine Diele
  S([9, 'Das', 2], 'e11_flur_tk', f('flur_tk_kammer'), k => {
    k.weg([.35, .8, 'lin']); k.hand(2.5, .7); k.sfx('diele', .5, .35, { dist: 4 });
    wohnung(k); const t = kammer(k, { klinke: 1 });
    t.figur('du', { welt: [KX, KY], blick: -14, kopf: [[0, 20], [.4, 100]], ruhig: true, talk: false, sp: { aermel: 3 }, arms: { L: [.2, .5, 'fist', 0, 'front', undefined, .5], R: UNTERM }, hold: { R: PAKET }, greif: { hand: 'L', an: 1 }, emo: 'worried', noblink: 1, look: [[0, .7, 0], [.45, .4, -.05]] }); t.davor();
  });

  // 21b Was DU sieht: die Tuer hinten links, ANKLOPFEN, Licht darunter, ein Schatten geht drinnen vorbei · Kamera atmet · Ablegen gedaempft
  S([9, 'Tür'], 'e11_flur_tk', f('flur_tk_c_ntuer'), k => {
    k.weg([0, .8, 'lin']); k.hand(3, .7); k.sfx('ablegen', .1, .45, { dumpf: .8, dist: 5 }); C.nilstuer(k, { spalt: [[0, 1], [.2, 1], [.34, .45], [.5, 1]] }).davor(); badtuer(k); staub(k, [.2, 1.6], [-2.4, 0]);
  });

  // 22 Augen fest zu, die Hand bleibt auf der Klinke, Mamas Schritte kommen naeher · Atem geht flach, die Schultern steigen · bei „Ort“ drueckt die Hand
  S([9, 'Und', 2], 'e11_flur_tk', f('flur_tk_c_klinke'), k => {
    const den = k.w('denkst'); k.weg([.45, .85, 'lin']); k.hand(2.5, .7);
    [den + .05, den + .42, den + .78].forEach((q, i) => k.sfx('schritte_flur', q, .35 + i * .1, { dist: 8 - i, dauer: .35, dumpf: .5 - i * .06 })); k.sfx('atem', den - .1, .5, { dist: 1.5 });
    dutuer(k, { auf: .8, oeffnet: 'innen' }); const t = kammer(k, { klinke: 1, druck: [[k.d - .18, 0], [k.d, .8, 'lin']] });
    t.figur('du', { welt: [KX, KY], blick: -14, kopf: -34, ruhig: true, talk: false, sp: { aermel: 3 }, arms: { L: [.2, .5, 'fist', 0, 'front', undefined, .5], R: UNTERM }, hold: { R: PAKET }, greif: { hand: 'L', an: 1 }, emo: [[0, 'worried'], [den - .3, 'c15_zu']], look: [0, 0], pitch: [[den - .1, 0], [den + .3, .12]], squash: [[den, 0], [den + .5, -.03]] }); t.davor();
  });

  // 23 Von der anderen Seite: die Tuer geht auf, helles Meer, Licht faellt auf Gesicht und Karton · DU macht die Augen auf, geht hindurch und wird draussen klein, die Klinke bleibt stecken · Tuer, Brandung, Schritte, Mama ist fast da · echte Tuer mit Gewicht
  S([9, 'Ort'], 'e11_flur_tk', f('flur_tk_kammer'), k => {
    const o = 0, geh = 1.0; k.weg([.1, .8, 'sanft']); k.hand(3, .8); [.1, .45, .78, 1.1, 1.4, 1.7, 2.0].forEach((q, i) => k.sfx('schritte_flur', q, .6 + i * .06, { dist: 5.5 - i * .5, dauer: .35, dumpf: .3 - i * .04 })); k.sfx('raum', .3, .8, { was: 'r_meer' }); SCH(k, [geh + .1, geh + .42], .5);
    wohnung(k); const t = kammer(k, { klinke: 1, lauf: T.oeffnen(o, .95, { bis: .86 }), hinter: 'e11_leuchtturm_n_c_schwelle', schein: '#e8f6ff' });
    t.figur('du', { welt: [[0, KX, KY], [geh, KX, KY], [geh + .3, 1.88, -7.06, 'an'], [geh + .75, 2.5, -7.1, 'lin'], [k.d + .3, 3.4, -7.95, 'lin']], blick: [[0, -10], [geh, -10], [geh + .3, 0], [geh + .7, 0], [geh + 1.0, -38]], kopf: [[0, 0], [.42, 0], [.62, 72], [.92, 72], [geh + .22, 0]], ruhig: true, talk: false, sp: { aermel: 3 }, legs: [[0, 'stand'], [geh, 'walk']], arms: [[0, { L: [.2, .5, 'fist', 0, 'front', undefined, .5], R: UNTERM }], [.5, { L: [.2, .84, 'relax'], R: UNTERM }]], hold: { R: PAKET }, greif: { hand: 'L', an: [[0, 1], [.38, 1], [.7, 0]] }, noblink: 1, emo: [[0, 'c15_zu'], [.28, 'worried']], look: [0, 0] }); t.davor();
    const h = clamp((k.t - .2) / .7); C.warm(k, .5 * h, 760, 460, 900, '225,244,255');
  });
};
