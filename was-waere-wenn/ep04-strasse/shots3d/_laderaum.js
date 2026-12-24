// Kapitel papier, Laderaum des Papierautos: Kulisse sets/muellauto.py (Ansicht innen), Figuren und Requisiten dazu.
module.exports = (S, H) => {
  const { P, shape, line, rr, poly, smooth } = H;
  require('./_requisiten_e')(P, H);
  const DU = 'du14s', PET = 'petersen', DECKE = '#d98c3a';
  const wer = (k, n, o) => k.actor(n, { ruhig: true, emo: 'tired', ...o });
  P.reg('p22_zeitung', (c, q) => { c.transform(q.sch || 1, q.kipp || 0, 0, 1, 0, 0); c.translate(q.vx || 0, -104); P.draw(c, 'e4e_zeitung', { offen: 1, seite: q.seite || 'titel' }); });
  P.reg('p22_buendel', (c, q) => { const w = q.w || 92, h = q.h || 84; shape(c, rr(-w, -h, 2 * w, h, 9), '#ece4d0', { shW: 18 }); for (let y = -h + 13; y < -8; y += 12) line(c, [[-w + 10, y], [w - 12, y + 1]], 4, 'rgba(80,60,120,.38)'); line(c, [[-w * .3, -h], [-w * .3, 0]], 12); line(c, [[-w * .3, -h], [-w * .3, 0]], 5, '#c98a4a'); });
  const BEIN = (c, i) => { const s = i.dreh < 0 ? -1 : 1; c.save(); c.translate(i.hip[0], 0); c.scale(s, 1);
    c.save(); c.translate(318, 6); P.draw(c, 'p22_buendel', { w: 88, h: 104 }); c.restore();
    line(c, [[120, -74], [330, -134]], 62); line(c, [[120, -74], [330, -134]], 46, '#5a4b3c');
    shape(c, poly([[168, -128], [324, -172], [340, -112], [184, -66]]), '#f3ecdb', { lw: 8, shW: 16 }); for (let j = 0; j < 4; j++) line(c, [[186, -112 + j * 12], [322, -151 + j * 12]], 4, 'rgba(60,50,100,.45)'); for (const x of [204, 296]) { const y = -128 + (x - 184) * -.28; line(c, [[x - 4, y - 10], [x + 12, y + 48]], 15); line(c, [[x - 4, y - 10], [x + 12, y + 48]], 7, '#e2263c'); }
    shape(c, smooth([[330, -112], [326, -170], [350, -214], [386, -226], [394, -190], [380, -140], [362, -106]]), '#a34b3c', { shW: 14 });
    shape(c, smooth([[-96, 10], [-104, -62], [-52, -112], [40, -116], [120, -132], [190, -128], [232, -70], [238, 12]]), DECKE, { shW: 32 }); for (const p of [[[-60, -96], [-44, 4]], [[30, -108], [40, 6]], [[124, -122], [134, 6]]]) line(c, p, 9, 'rgba(255,240,205,.55)'); line(c, [[-98, -46], [40, -58], [226, -52]], 9, 'rgba(255,240,205,.55)');
    c.restore(); };
  const buegel = q => [Math.sin(q * 6.1) * .55 + Math.sin(q * 9.7 + 1) * .3 + Math.sin(q * 2.3) * .5, Math.sin(q * 3.4 + .6)]; // Fahrbahn: [hoch, seitlich], etwa -1..1
  const IN = 'muellauto_innen', G = n => ({ fahrt: 'muellauto_e4e_p' + n }), PI = [-.35, .25, .55], DI = [.32, .74, .6], WARM = [-.03, .025, '#ffd08a', .5];
  const fahren = (k, z = 1.035, a = 1) => { const L = []; for (let t = 0; t <= k.d + .1; t += .06) { const [h, s] = buegel(k.shot.t0 + t); L.push([t, 960 + s * 5 * a, 540 + h * 6 * a, z, 'lin']); } k.cam(L); return buegel(k.shot.t0 + k.t - .12); };
  const RUHT = { L: [.12, .8, 'relax', 0, 'front', undefined, .38], R: [0, .64, 'relax', 0, 'front', undefined, .72] };
  const pet = (k, W, q = {}) => wer(k, PET, { welt: PI, blick: -28, legs: 'sitfloor', lean: -56 + W[1] * .6, kopf: -14, tilt: 16, dy: W[0] * 3, emo: 'deadpan', arms: RUHT, mid: BEIN, licht: WARM, schatten: .6, ...q });
  const du = (k, W, q = {}) => wer(k, DU, { welt: DI, zu: [-.6, -1.2], legs: 'sitfloor', dy: W[0] * 3.5, rot: W[1] * .8, emo: 'tired', arms: { L: [.1, .62, 'relax', 0, 'front', undefined, .6], R: [.2, .85, 'relax', 0, 'front', undefined, .2] }, licht: WARM, schatten: .6, ...q });
  const ZTG = (m = {}) => ({ L: { p: 'p22_zeitung', s: 1, sch: .86, kipp: .06, y: 0, x: 40, under: true, ...m } }), HAELT = { L: [0, .5, 'grip', 0, 'front', undefined, .85], R: [0, .64, 'relax', 0, 'front', undefined, .72] };
  return { IN, G, fahren, pet, du, ZTG, HAELT, RUHT };
};
