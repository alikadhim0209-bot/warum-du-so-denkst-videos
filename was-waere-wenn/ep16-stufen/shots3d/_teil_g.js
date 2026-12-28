// Folge 16: eigene Helfer von Teil G (Kapitel 07 bis 12).  const G = require('./_teil_g')(T, H)
// setzt H.TREPPEN.haus auf die echten Masse von e16_haus (Stufe 0 = Fuss der Treppe, 8 = Absatz)
// G.sitz(name, hoehe)   seat fuer eine Sitzhoehe in Metern       G.tc(k)  Sekunde im Kapitel       G.acht(t0, takt)  lauf 0..8
module.exports = (T, H) => {
  const { P, shape, line, ell, poly, rr, smooth, rnd, clamp, INK, shade } = T, C = require('../cast.js'), HA = require('../../engine/haende.js'), G = {}, mix = H.mix, gl = H.gl;
  H.TREPPEN.haus = { ort: s => s <= 0 ? [0, -3.32, 0] : s >= 8 ? [0, -5.86, 1.44] : [0, -3.6 - (s - .5) * .28, .18 * s], ri: [0, -1], tief: .28, hoch: .18 };
  G.tc = k => k.T - k.shot.ch.t0;
  G.sitz = (n, h = .49) => h * C.TEILE.einheiten({ ...C[n] });
  // Sitzen mit wippendem rechtem Bein (Bildseite R): w 0..1. -> { legs, bein }
  G.wippbein = (n, h, w = 0) => ({ legs: 'frei', bein: B => { const L = B.leg, g = B.tw * .27, s = G.sitz(n, h), e = v => v; return { L: [-g * 1.12, 0, L * .56, 0], R: [g * 1.12, 22 * w, L * .6 + 10 * w, 22 * w], kL: [-g * 1.2, s - L * .02, L * .5], kR: [g * 1.2, s - L * .02 + 14 * w, L * .52], hipAbs: -s, sitz: 1 }; } });
  G.lauf = (t0, takt, a, b) => { const L = [[t0 - 9, a]], d = b > a ? 1 : -1; for (let s = a + d, i = 0; d > 0 ? s <= b : s >= b; s += d, i++) L.push([t0 + i * takt, s]); return L; };

  // ---------- Tortenstueck auf dem Teller ---------- 400 Einheiten = 1 m, Ursprung = Mitte Tellerrand; rest 1 = ganz, .7 = ein Bissen fehlt
  P.reg('torte16', (c, o) => { const r = o.rest === undefined ? 1 : o.rest; shape(c, ell(0, 4, 62, 15), '#eef2f7', { lw: 7, shW: 10 }); shape(c, ell(0, 1, 42, 9), '#d5dde8', { lw: 3, sh: false });
    if (r > .1) { const x1 = mix(-6, 38, r); shape(c, poly([[-36, 0], [-36, -46], [x1, -38], [x1, 2]]), '#f6d59a', { lw: 7, shW: 8 }); shape(c, poly([[-36, -46], [-30, -58], [x1, -48], [x1, -36], [-36, -44]]), '#fff6e8', { lw: 6, sh: false }); shape(c, rr(-34, -27, x1 + 32, 8, 3), '#e2708a', { lw: 3.5, sh: false }); shape(c, ell(-20, -62, 9), '#d8323f', { lw: 5, sh: false }); } });
  HA.GRIFFE.torte16 = { griff: 'platte', bei: [0, 20], an: [0, 14], lage: 'steht', s: 1.25 };
  // Pappteller-Gabel mit Bissen
  P.reg('gabel16', (c, o) => { line(c, [[0, 40], [0, -34]], 13); line(c, [[0, 40], [0, -34]], 6, '#dfe5ee'); for (const x of [-8, 0, 8]) { line(c, [[x, -34], [x, -58]], 9); line(c, [[x, -34], [x, -58]], 3.6, '#dfe5ee'); } line(c, [[-8, -34], [8, -34]], 6, '#dfe5ee'); if (o.bissen) { shape(c, rr(-15, -74, 30, 24, 7), '#f6d59a', { lw: 5, sh: false }); shape(c, rr(-15, -78, 30, 10, 5), '#fff6e8', { lw: 4, sh: false }); } });
  HA.GRIFFE.gabel16 = { griff: 'pinz', bei: [8, 40], an: [0, 22], lage: 'steht', s: 1.2 };

  // ---------- Fest ---------- Konfetti, Lampionschein, Kerzen auf der Torte (12)
  G.kerzen = (k, an = 1) => { for (let i = 0; i < 5; i++) { const p = k.p3(1.2 + (i - 2) * .035, -1.46, .753 + .447); if (p.z < .3) continue; const s = p.ppm / 400, f = Math.sin(k.wt * 13 + i * 2.1) * 1.4; k.draw(c => { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 46 * s); g.addColorStop(0, `rgba(255,200,110,${.34 * an})`); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(p.x - 46 * s, p.y - 46 * s, 92 * s, 92 * s); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#ffdf7a'; c.beginPath(); c.moveTo(p.x - 3.4 * s, p.y + 4 * s); c.quadraticCurveTo(p.x - 5 * s, p.y - 5 * s, p.x + f * s, p.y - 14 * s); c.quadraticCurveTo(p.x + 5 * s, p.y - 5 * s, p.x + 3.4 * s, p.y + 4 * s); c.fill(); }); } };
  // Staub im warmen Licht: ruhig treibende Punkte im Raum, damit nie etwas steht
  G.staub = (k, [x0, x1], [y0, y1], [z0, z1], n = 34, f = '255,236,190') => { for (let i = 0; i < n; i++) { const t = k.wt * (.03 + .03 * rnd(i * 3 + 1)), x = x0 + ((rnd(i) + t) % 1) * (x1 - x0), y = y0 + rnd(i + 50) * (y1 - y0), z = z0 + ((rnd(i + 90) + 1 - t * .6 % 1) % 1) * (z1 - z0) + .03 * Math.sin(k.wt + i), p = k.p3(x, y, z); if (p.z < .4) continue; const r = Math.max(.8, p.ppm * .0045), a = .32 * (.5 + .5 * Math.sin(k.wt * .9 + i * 2)); k.draw(c => { c.fillStyle = `rgba(${f},${a})`; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); }); } };
  // Luftschlange/Konfettiregen, fallend mit Luftwiderstand
  G.konfetti = (k, t0, [x0, x1], [y0, y1], z = 2.5, n = 70) => { const F = ['#d9604a', '#f2b63c', '#5fae8a', '#4f8fc0', '#e2708a']; for (let i = 0; i < n; i++) { const u = k.t - t0 - rnd(i) * 1.6; if (u < 0) continue; const h = z - .62 * u; if (h < .02) continue; const p = k.p3(x0 + rnd(i + 9) * (x1 - x0) + .07 * Math.sin(u * 3 + i), y0 + rnd(i + 31) * (y1 - y0), h); if (p.z < .4) continue; const s = p.ppm * .012; k.draw(c => { c.save(); c.translate(p.x, p.y); c.rotate(u * 4 + i); c.scale(1, .3 + .7 * Math.abs(Math.cos(u * 6 + i))); c.fillStyle = F[i % 5]; c.fillRect(-s, -s * .6, 2 * s, 1.2 * s); c.restore(); }); } };
  return G;
};
