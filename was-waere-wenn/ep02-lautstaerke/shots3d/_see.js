// Folge 2, Schlussteil am See: Angler auf ihren Hockern, Innenraum des Schwans, steigendes Wasser, Fernglas.
module.exports = L => {
  const { P, shape, rr, ell, poly, smooth, line, INK } = L, E2 = require('./_ep2.js')(L), { fig } = E2;
  const HOCKER = [[-9.6, -1.3], [-8.1, -1.1], [-6.6, -1.35], [-5.1, -1.1], [-3.6, -1.3], [-2.1, -1.1], [-.3, -1.0], [1.5, -1.2], [3.0, -1.35], [4.5, -1.15], [9.2, -1.3], [10.7, -1.1], [12.2, -1.3]];
  const NAMEN = ['m3', 'm12', 'feuer', 'm8', 'brandt', 'm5', null, 'hausmeister', 'm10', 'm16', 'm22', 'm14', 'm19'];
  const ANG = { L: [.5, .45, 'relax', 0, 'front', 0, .35], R: [.55, .3, 'fist', 0, 'front', 0, .4] }, SCH = { L: [.5, .62, 'relax', 0, 'front', 0, .35], R: [.5, .62, 'relax', 0, 'front', 0, .35] }, FG = { L: [.42, -.22, 'fist', 0, 'front', 0, .3], R: [.42, -.22, 'fist', 0, 'front', 0, .3] };
  // Reihe der Angler; f(i) liefert Zusatz oder null (Platz leer); steht: aufgestanden
  const angler = (k, f = {}, b = 90) => HOCKER.forEach(([x, y], i) => { if (!NAMEN[i]) return; const o = typeof f === 'function' ? f(i) : f; if (!o) return; const { steht, ...r } = o; fig(k, NAMEN[i], x, y + (steht ? .3 : 0), b, { ...(steht ? {} : { h: .45 }), arms: ANG, emo: ['calm', 'neutral', 'tired'][i % 3], noblink: true, ...r }); });
  const glas = () => c => { c.save(); c.translate(0, -8); c.scale(1.75, 1.75); P.draw(c, 'e2_fernglas', { vorn: 1 }); c.restore(); };
  const irmi = (k, o = {}) => fig(k, 'irmimantel', -.3, -1.0, o.b === undefined ? 78 : o.b, { h: .45, arms: SCH, emo: 'calm', ...o });
  const irmiglas = (k, o = {}) => irmi(k, { arms: FG, overHead: glas(), ...o });
  const KNIE = { L: [.5, .5, 'relax', 0, 'front', 0, .4], R: [.5, .5, 'relax', 0, 'front', 0, .4] };
  // Im Boot (Ansicht b): DU auf der Heckbank, Blick zum Bug; Boden z -.37, Sitz .43 hoeher
  const duboot = (k, o = {}) => fig(k, 'du13', o.x || 0, 70.8, -90, { z: -.37, h: .44, arms: KNIE, schatten: 0, ...o });
  const irmiboot = (k, o = {}) => fig(k, 'irmi', 0, 69.2, 90, { z: -.37, h: .44, arms: KNIE, schatten: 0, ...o });
  // Wasser im Boot: Flaeche auf Hoehe z (Boden -.37, Sitz .06, Rand .15)
  const wasser = (k, z, o = {}) => k.draw(c => { const p = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, X = Math.cos(a), Y = Math.sin(a), q = k.p3((o.x || 0) + Math.sign(X) * Math.abs(X) ** .8 * (o.rx || .5), (o.y || 70) + Math.sign(Y) * Math.abs(Y) ** .8 * (o.ry || (z < .05 ? .66 : 1.05)), z + Math.sin(k.t * 3 + i) * .008); if (q.z > .25) p.push([q.x, q.y, q.ppm]); } if (p.length < 5) return; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = 'rgba(38,142,196,.8)'; c.fill(); c.lineWidth = Math.max(3, .014 * p[0][2]); c.strokeStyle = 'rgba(235,250,255,.85)'; c.stroke(); });
  // Loch im Boden mit sprudelndem Wasser
  const loch = (k, t0 = 0) => k.draw(c => { if (k.t < t0) return; const q = k.p3(-.17, 69.82, -.36), R = .17 * q.ppm * Math.min(1, (k.t - t0) * 8), p = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = R * (i % 2 ? .78 : 1.12 + L.rnd(i) * .25); p.push([q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * .72]); } shape(c, poly(p), '#12335c', { lw: 8, sh: false }); for (const a of [.4, 1.9, 3.3, 5.1]) line(c, [[q.x + Math.cos(a) * R, q.y + Math.sin(a) * R * .72], [q.x + Math.cos(a + .1) * R * 1.7, q.y + Math.sin(a + .1) * R * 1.2]], 7, '#1b3f6b'); for (let i = 0; i < 7; i++) { const u = (k.t * 1.3 + i / 7) % 1; c.beginPath(); c.arc(q.x + Math.sin(i * 2.6) * R * .6, q.y - u * R * 1.1, R * (.12 + .1 * L.rnd(i)) * (1 - u * .5), 0, 7); c.fillStyle = `rgba(215,244,255,${.95 - u * .8})`; c.fill(); } });
  // Rufen: beide Haende am Mund, Mund offen
  const RUF = { L: [.34, -.12, 'open', 0, 'front', 0, .35], R: [.34, -.12, 'open', 0, 'front', 0, .35] };
  // Kreis des Fernglases
  const maske = k => k.screen(c => { const e = L.maskeC || (L.maskeC = (() => { const q = new c.canvas.constructor(1920, 1080), x = q.getContext('2d'); x.fillStyle = '#100a28'; x.fillRect(0, 0, 1920, 1080); x.globalCompositeOperation = 'destination-out'; for (const X of [700, 1220]) { x.beginPath(); x.arc(X, 540, 480, 0, 7); x.fill(); } return q; })()); c.drawImage(e, 0, 0); });
  // Lichtfleck
  const blitz = (k, x, y, r, a = 1) => k.screen(c => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,240,${a})`); g.addColorStop(.35, `rgba(255,246,190,${.75 * a})`); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.save(); c.translate(x, y); c.rotate(k.t * .6); c.fillStyle = `rgba(255,255,255,${a})`; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(-r * .05, 0); c.lineTo(0, -r * 1.1); c.lineTo(r * .05, 0); c.fill(); } c.restore(); });
  // Klapphocker und Haken
  if (!P.REG_SEE) { P.REG_SEE = 1;
    P.reg('e2_hocker', (c, o) => { for (const s of [-1, 1]) { line(c, [[-76 * s, 0], [76 * s, -166]], 20); line(c, [[-76 * s, 0], [76 * s, -166]], 9, '#8d95a8'); } shape(c, rr(-96, -182, 192, 24, 8), o.f || '#5db04a', { lw: 8, shW: 8 }); });
    P.reg('e2_haken', (c, o) => { c.beginPath(); c.moveTo(0, -34); c.lineTo(0, 10); c.arc(-14, 10, 14, 0, Math.PI * .9); c.lineWidth = 13; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#dfe5ef'; c.stroke(); shape(c, ell(0, -52, 15, 19), o.f || '#e8453c', { lw: 6, shW: 6 }); });
    P.reg('e2_schuh', c => { shape(c, smooth([[-70, -10], [-66, -66], [-30, -74], [0, -44], [60, -34], [74, -8], [60, 4], [-62, 4]]), '#ff6a2e', { lw: 9, shW: 14 }); line(c, [[-66, -4], [72, -4]], 12, '#ffffff'); line(c, [[-22, -56], [6, -34]], 6, '#ffffff'); });
    P.reg('e2_schluesselkakao', () => {});
  }
  // Decke um die Schultern (mid-Funktion einer Figur: vor dem Rumpf, unter dem Kopf)
  const umhang = (f = '#6f8fd8', b = 1) => (c, q) => { const n = q.neck, h = q.hip, w = q.B.tw * b, H = h[1] - n[1], X = v => n[0] + (h[0] - n[0]) * v, Y = v => n[1] + H * v; shape(c, smooth([[X(0) - w * .3, Y(-.06)], [X(.2) - w * .74, Y(.2)], [X(.7) - w * .98, Y(.75)], [X(1) - w * 1.02, Y(1.18)], [X(1) - w * .45, Y(1.27)], [X(1), Y(1.2)], [X(1) + w * .45, Y(1.27)], [X(1) + w * 1.02, Y(1.18)], [X(.7) + w * .98, Y(.75)], [X(.2) + w * .74, Y(.2)], [X(0) + w * .3, Y(-.06)]]), f, { shW: 30 }); for (const x of [-1, 1]) line(c, [[X(1) + x * w * .72, Y(1.16)], [X(.5) + x * w * .62, Y(.55)], [X(.2) + x * w * .42, Y(.22)]], 9, '#ffd98a'); line(c, [[X(0), Y(.06)], [X(.5) + w * .1, Y(.5)], [X(1) - w * .04, Y(1.18)]], 7, L.shade ? L.shade(f, -.35) : INK); };
  return { ...E2, loch, RUF, HOCKER, NAMEN, ANG, SCH, FG, KNIE, angler, glas, irmi, irmiglas, duboot, irmiboot, wasser, maske, blitz, umhang };
};
