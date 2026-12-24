// Teil E, gemeinsame Bausteine fuer 21 irmi, 22 auswerfen, 23 ufer, 24 epilog: Orte, Angler, Requisiten, Schnuere, Lichtfleck.
const fs = require('fs'), path = require('path'), O = JSON.parse(fs.readFileSync(path.join(__dirname, '../e2d_see.json')));
const D = Math.PI / 180;
module.exports = (S, { P, EASE, kf, rnd, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, Look }) => {
  // ---------- Orte ----------
  const WZ = O.orte.wasser, A = O.angler, ort = O.orte;
  // Punkt im Boot (x zum Schnabel, y links, z ueber Wasserlinie) -> Welt; wie sets/e2d_see.py: Rz(kurs) Ry(-nick) Rx(roll)
  const boot = v => { const s = O.schwan[v], a = s.kurs * D, n = -s.nick * D, r = s.roll * D; return (x, y, z) => { const y1 = y * Math.cos(r) - z * Math.sin(r), z1 = y * Math.sin(r) + z * Math.cos(r), x2 = x * Math.cos(n) + z1 * Math.sin(n), z2 = -x * Math.sin(n) + z1 * Math.cos(n); return [s.x + x2 * Math.cos(a) - y1 * Math.sin(a), s.y + x2 * Math.sin(a) + y1 * Math.cos(a), WZ + s.z + z2]; }; };

  // ---------- Requisiten (400 Einheiten = 1 m) ----------
  const reg = (n, f) => { if (!P.names().includes(n)) P.reg(n, f); };
  // Thermoskanne: Silber, blitzblank; Ursprung = Boden. o.glanz 0..1 = Sonne auf dem Bauch, o.zu=false: ohne Deckel
  reg('e_kanne', (c, o, t) => {
    shape(c, rr(-29, -118, 58, 118, 13), '#cfd6e2', { shW: 20 }); c.save(); rr(-26, -115, 52, 112, 11)(c); c.fillStyle = col('rgba(255,255,255,.85)'); c.fillRect(-18, -110, 10, 100); c.fillStyle = col('rgba(90,105,140,.35)'); c.fillRect(12, -110, 9, 102); c.restore();
    line(c, [[-28, -100], [28, -100]], 6, '#8d97ab'); line(c, [[-28, -18], [28, -18]], 5, '#8d97ab');
    if (o.zu !== false) { shape(c, rr(-25, -158, 50, 44, 11), '#e8ecf3', { shW: 14 }); line(c, [[-24, -138], [24, -138]], 5, '#9aa3b6'); }
    if (o.glanz) { const g = o.glanz, q = c.createRadialGradient(-6, -70, 0, -6, -70, 150 * g); q.addColorStop(0, 'rgba(255,255,240,1)'); q.addColorStop(.18, 'rgba(255,248,200,.9)'); q.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = q; c.beginPath(); c.arc(-6, -70, 150 * g, 0, 7); c.fill(); c.save(); c.translate(-6, -70); c.rotate((t || 0) * .25); c.fillStyle = '#fffdf0'; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(-7 * g, 0); c.lineTo(0, -210 * g * (i % 2 ? .62 : 1)); c.lineTo(7 * g, 0); c.fill(); } c.restore(); }
  });
  // Becher aus dem Deckel; o.voll 0..1 Kakao, o.dampf
  reg('e_becher', (c, o, t) => { shape(c, poly([[-21, -44], [21, -44], [17, 0], [-17, 0]]), '#e8ecf3', { shW: 12 }); shape(c, ell(0, -44, 21, 7), o.voll ? '#7a4526' : '#b9c1d0', { lw: 6, sh: false }); if (o.dampf) for (let i = 0; i < 2; i++) { const u = ((t || 0) * .5 + i / 2) % 1; c.globalAlpha = .55 * Math.sin(u * Math.PI); line(c, ([[-6 + i * 12, -54 - u * 50], [2 + i * 12, -70 - u * 50], [-6 + i * 12, -86 - u * 50]]), 6, '#ffffff'); } c.globalAlpha = 1; });
  // Fernglas vor den Augen, Kopfkoordinaten (Radius 150). o.w = Kopfwinkel im Bild (Grad), o.blitz 0..1 = Sonne in den Linsen. o.lose: 1 = haelt es in der Hand (Ursprung Mitte)
  reg('e_glas', (c, o) => { const w = (o.w || 0) * D, z = Math.cos(w), s = Math.sin(w), T = [-1, 1].map(d => { const a = d * 23 * D + w; return { x: o.lose ? d * 34 * Math.max(.35, Math.abs(z)) : Math.sin(a) * 150, t: Math.cos(a) }; }).sort((a, b) => a.t - b.t), k = Math.max(.34, Math.abs(z)), L = s * 84;
    if (!o.lose && z < -.25) return; const m = T.map(q => q.x + L * .4); shape(c, rr(Math.min(...m) - 6, -15, Math.abs(m[0] - m[1]) + 12, 30, 8), '#3a3f58', { lw: 7, sh: false });
    for (const q of T) { if (!o.lose && q.t < -.1) continue; const x = q.x, e = x + L; shape(c, poly([[x - 26 * k, -26], [x + 26 * k, -26], [e + 35 * k, -35], [e + 35 * k, 35], [x + 26 * k, 26], [x - 26 * k, 26]]), '#3a3f58', { shW: 12, lw: 8 }); shape(c, ell(e, 0, 38 * k, 38), '#2b2e46', { shW: 8, lw: 8 }); shape(c, ell(e, 0, 27 * k, 27), '#7fb0e6', { lw: 5, sh: false }); c.save(); c.beginPath(); ell(e, 0, 25 * k, 25)(c); c.clip(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(e - 9 * k, -10, 9 * k, 6, -.5, 0, 7); c.fill(); c.restore();
      if (o.blitz) { const g = o.blitz, Q = c.createRadialGradient(e, 0, 0, e, 0, 170 * g + 1); Q.addColorStop(0, 'rgba(255,255,248,1)'); Q.addColorStop(.25, 'rgba(255,248,200,.85)'); Q.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = Q; c.beginPath(); c.arc(e, 0, 170 * g + 1, 0, 7); c.fill(); } } });
  // Quasts Heft; o.auf 0 zu .. 1 offen
  reg('e_heft', (c, o) => { const a = o.auf === undefined ? 1 : o.auf; shape(c, poly([[0, 0], [74, 4], [74, -96], [0, -100]]), '#3f6fb0', { shW: 12 }); if (a > .02) { const w = 74 * (2 * a - 1); shape(c, poly([[0, 0], [-w, 6], [-w, -94], [0, -100]]), a > .5 ? '#fffdf2' : '#3f6fb0', { shW: 10 }); shape(c, poly([[2, -4], [70, 0], [70, -92], [2, -96]]), '#fffdf2', { lw: 5, sh: false }); for (let i = 0; i < 5; i++) line(c, [[12, -80 + i * 16], [60, -78 + i * 16]], 3, '#8fa3c0'); } });
  // Angelhaken gross, Ursprung = Oese
  reg('e_haken', c => { line(c, [[0, 0], [0, 34], [4, 44], [14, 48], [23, 42], [24, 28]], 13); line(c, [[0, 0], [0, 34], [4, 44], [14, 48], [23, 42], [24, 28]], 6, '#d5dbe6'); shape(c, ell(0, -4, 6), '#d5dbe6', { lw: 5, sh: false }); shape(c, ell(0, -26, 11, 14), '#e8453c', { lw: 6, sh: false }); });
  // Schuh (Farbe wie DU), Ursprung = Sohle
  reg('e_schuh', (c, o) => { shape(c, smooth([[-34, 0], [-36, -34], [-14, -46], [10, -38], [44, -26], [58, -4]]), o.farbe || '#ff7a3d', { shW: 14 }); line(c, [[-36, -2], [58, -2]], 9, '#ffffff'); line(c, [[-6, -42], [6, -28]], 5, '#ffffff'); line(c, [[8, -38], [18, -25]], 5, '#ffffff'); });
  // Klappstuhl von Irmi, dreh wie Figur (0 = Lehne hinten, von vorn), teil 'hinten' | 'vorn' | undefined; Sitzhoehe .43 m
  reg('e_klappstuhl', (c, o) => { const w = (o.dreh || 0) * D, z = Math.cos(w), s = Math.sin(w), X = (l, v) => (l * z + v * s) * 400, R = '#d9527a', st = '#9aa5b3', q = (l, v, y) => [X(l, v), -y * 400 + v * z * 26]; const T = o.teil;
    const lehne = () => { for (const d of [-1, 1]) line(c, [q(d * .27, -.2, .42), q(d * .27, -.36, .98)], 16), line(c, [q(d * .27, -.2, .42), q(d * .27, -.36, .98)], 7, st); shape(c, poly([q(-.27, -.26, .56), q(.27, -.26, .56), q(.27, -.36, .96), q(-.27, -.36, .96)]), R, { shW: 14 }); };
    const sitz = () => { for (const d of [-1, 1]) for (const [a, b] of [[.24, -.2], [-.2, .24]]) { line(c, [q(d * .27, a, 0), q(d * .27, b, .42)], 16); line(c, [q(d * .27, a, 0), q(d * .27, b, .42)], 7, st); } shape(c, poly([q(-.27, -.22, .42), q(.27, -.22, .42), q(.27, .24, .42), q(.27, .24, .37), q(-.27, .24, .37)]), R, { shW: 10 }); };
    if (T !== 'vorn' && z >= 0) lehne(); if (T !== 'vorn') sitz(); if (T !== 'hinten' && z < 0) lehne(); });

  // ---------- Figuren ----------
  const SITZ = { legs: 'sit', ruhig: true, noblink: undefined };
  // Irmi auf ihrem Klappstuhl am Stegende (Kulissenstuhl), Blick zum See (90) oder o.blick
  const IRMI = [0, 8.52, 0], stuhlSitz = .43;
  const sitzE = (k, name, m) => { const sp = k.E.cast[name], B = k.R.BUILDS[sp.build || 'teen']; return m * k.R.unitsTall(B) / (sp.h || B.h); }; // Sitzhoehe in m -> Einheiten der Figur
  const irmi = (k, o = {}) => k.actor('irmi', { welt: IRMI, blick: 90, legs: 'sit', seat: sitzE(k, 'irmi', stuhlSitz), ruhig: true, arms: 'lap', emo: 'neutral', tiefe: -.1, ...o });
  // Arme am Fernglas: arms: 'glas' zusammen mit overHead: glas({ blitz })
  const R2 = require('../../engine/rig2'), R1 = require('../../engine/rig'); if (!R1.ARMS.glas) { R1.ARMS.glas = { L: [.1, -.6, 'grip', 0, 'front'], R: [.1, -.6, 'grip', 0, 'front'] }; R2.A3.glas = { k: [88, 34] }; }
  const glas = (o = {}) => (c, i) => { c.save(); c.translate(0, 4); P.draw(c, 'e_glas', { w: i ? i.w : 0, ...o }, 0); c.restore(); };
  // 64 Angler auf ihren Hockern. o.nur(a, i) filtert, o.emo/o.arms/o.blick/o.mehr(a, i) je Figur. Ueberspringt alles ausserhalb des Bildes.
  const NAMEN = Array.from({ length: 24 }, (_, i) => 'm' + (i + 1)).filter(n => !['m5', 'm10', 'm15', 'm20'].includes(n));
  const RUTE = { L: [.1, .56, 'grip', 0, 'front', undefined, .5], R: [-.1, .62, 'grip', 0, 'front', undefined, .55] };
  const angler = (k, o = {}) => { const L = [];
    A.forEach((a, i) => { if (o.nur && !o.nur(a, i)) return; const p = k.p3(a.x, a.y, a.z + .8); if (p.z < .7 || p.z > (o.weit || 60) || p.x < -160 || p.x > 2080 || p.y < -200 || p.y > 1280) return; L.push([p.z, a, i]); });
    L.sort((a, b) => b[0] - a[0]); for (const [z, a, i] of L) { const n = NAMEN[(i * 7) % NAMEN.length], f = v => typeof v === 'function' ? v(a, i) : v; k.actor(n, { welt: [a.x, a.y, a.z], blick: a.blick, legs: 'sit', seat: sitzE(k, n, .43), ruhig: true, noblink: z > 14, emo: ['neutral', 'deadpan', 'tired', 'neutral'][i % 4], arms: RUTE, tiefe: -.08, schatten: z > 22 ? 0 : 1, ...(o.emo ? { emo: f(o.emo) } : {}), ...(o.arms ? { arms: f(o.arms) } : {}), ...(o.blick !== undefined ? { blick: f(o.blick) } : {}), ...(o.mehr ? o.mehr(a, i) : {}) }); } };
  // DU im Schwan (Bank am Heck), v = Ansicht; Fuss klemmt
  const duBoot = (k, v, o = {}) => { k.nass = 1; const b = boot(v), s = O.schwan[v], sitz = b(-.76, .34, .45); return k.actor('du', { welt: [sitz[0], sitz[1], sitz[2] - .43 + (o.hoeher === undefined ? v === 'm4' ? .3 : 0 : o.hoeher)], blick: s.kurs, legs: 'sit', seat: sitzE(k, 'du', .43), ruhig: true, schatten: 0, tiefe: -.06, emo: 'worried', arms: 'lap', ...o }); };

  // ---------- Effekte ----------
  // Angelschnur von a nach b (Bildpunkte aus k.p3), durchhang in px, u = Anteil schon ausgeworfen; Haken an der Spitze
  const schnur = (k, a, b, o = {}) => { const u = o.u === undefined ? 1 : Math.max(0, Math.min(1, o.u)); if (u <= 0) return; k.draw(c => { const h = o.durchhang || 0, Q = t => [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - 4 * h * t * (1 - t)]; c.beginPath(); for (let i = 0; i <= 24; i++) { const q = Q(i / 24 * u); i ? c.lineTo(...q) : c.moveTo(...q); } c.strokeStyle = o.farbe || 'rgba(255,255,255,.92)'; c.lineWidth = o.breit || 2.5; c.stroke(); if (o.haken) { const q = Q(u); c.translate(...q); c.scale(o.haken, o.haken); P.draw(c, 'e_haken', {}, 0); } }); };
  // Heller Lichtfleck (Bildpunkt), a Staerke, r Radius px, flach = Hoehe/Breite (auf Wasser .3)
  const fleck = (k, x, y, r, a = 1, flach = 1) => k.draw(c => { c.translate(x, y); c.scale(1, flach); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(255,252,225,${a})`); g.addColorStop(.45, `rgba(255,244,180,${a * .75})`); g.addColorStop(1, 'rgba(255,235,150,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); });
  // Wasserlinie um einen Koerper: heller Saum mit Wellenringen VOR der Figur (nach der Figur aufrufen). x, y = Weltpunkt, r = halbe Breite in m
  const saum = (k, x, y, r = .17, a = 1) => { const p = k.p3(x, y, WZ), q = k.p3(x, y - .3, WZ), f = Math.min(.45, Math.max(.06, Math.abs(k.q3.kam[2] - WZ) / p.z)), R = r * p.ppm; k.draw((c, t) => { c.translate(p.x, p.y); c.scale(1, f); for (let i = 0; i < 3; i++) { const u = (t * .35 + i / 3) % 1; c.beginPath(); c.arc(0, 0, R * (1.05 + u * 1.3), 0, 7); c.strokeStyle = `rgba(235,250,255,${.55 * a * (1 - u)})`; c.lineWidth = p.ppm * .018 / f * .6; if (i) { c.beginPath(); c.arc(0, 0, R * (1.05 + u * 1.3), -.1, Math.PI + .1); } else { c.beginPath(); c.arc(0, 0, R * (1.05 + u * 1.3), -.1, Math.PI + .1); } c.stroke(); } c.beginPath(); c.ellipse(0, 0, R * 1.08, R * 1.02, 0, 0, Math.PI); c.lineTo(-R * 1.08, -R * .1 / f * .3); c.lineTo(R * 1.08, -R * .1 / f * .3); c.closePath(); c.fillStyle = `rgba(74,164,206,${.75 * a})`; c.fill(); c.beginPath(); c.ellipse(0, 0, R * 1.08, R * 1.02, 0, 0, Math.PI); c.strokeStyle = `rgba(240,252,255,${.9 * a})`; c.lineWidth = Math.max(2, p.ppm * .02); c.stroke(); }); };
  // Decke um Schultern und Rumpf; als Haken nah: benutzen
  const decke = (f = '#4f8fd0') => (c, i) => { const s = Math.sin((i && i.dreh || 0) * D); shape(c, smooth([[-96 + s * 10, -176], [-60, -206], [60, -206], [96 + s * 10, -176], [118, -60], [112, 34], [0, 48], [-112, 34], [-118, -60]]), f, { shW: 34 }); line(c, [[s * 40, -196], [s * 46 + 6, -80], [s * 40, 40]], 7, shade(f, -.3)); for (const y of [-120, -40]) line(c, [[-108, y], [108, y]], 6, shade(f, .3)); };
  // Wort nur mit den Lippen: Mundoeffnung als talk-Keyframes ab t0
  const lippen = (t0, silben = 2, je = .34) => { const L = [[0, 0]]; for (let i = 0; i < silben; i++) L.push([t0 + i * je, 0], [t0 + i * je + je * .4, .75, 'io'], [t0 + i * je + je * .85, .05, 'io']); return L; };
  return { O, ort, A, WZ, boot, irmi, IRMI, glas, angler, RUTE, duBoot, schnur, fleck, saum, decke, lippen, sitzE, stuhlSitz, SITZ };
};
