// Kapitel 14 - Gespraech am Bordstein. DU sitzt links im Bild auf dem Bordstein, Opa steht rechts auf Kruecken (wie in zuzweit). Die Welt steht (Opa haelt sie).
const M = require('./_markt');
module.exports = (S, { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, drop }) => {
  M.init({ P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
  // ---------- eigene Requisiten ----------
  P.reg('gespraech_bein', (c, o) => { const k = o.color || '#3b3f63'; shape(c, smooth([[-22, -58], [22, -58], [24, 20], [-16, 20]]), k, { lw: 8, shW: 14 }); shape(c, smooth([[-22, 18], [26, 18], [62, 34], [64, 54], [-26, 54]]), '#ff7a3d', { lw: 8, shW: 12 }); });
  P.reg('gespraech_blitz', (c) => shape(c, poly([[4, -46], [-26, 6], [-4, 4], [-14, 46], [26, -10], [4, -8]]), '#ffd23e', { lw: 7, shW: 8 }));
  P.reg('gespraech_wut', (c) => { line(c, [[-34, -8], [-10, -8], [-10, -32]], 11, '#e2263c'); line(c, [[34, 8], [10, 8], [10, 32]], 11, '#e2263c'); line(c, [[10, -32], [10, -8], [34, -8]], 11, '#e2263c'); line(c, [[-10, 32], [-10, 8], [-34, 8]], 11, '#e2263c'); });
  P.reg('gespraech_schubkarre', (c, o) => { // Ursprung Boden unter der Mulde; Griffe rechts, Rad links
    line(c, [[-150, -70], [70, -118], [250, -196]], 30); line(c, [[-150, -70], [70, -118], [250, -196]], 15, '#b9743a'); shape(c, rr(222, -214, 62, 30, 13), '#2b2a4a', { lw: 7, sh: false });
    line(c, [[86, -104], [104, -6]], 26); line(c, [[86, -104], [104, -6]], 12, '#8b93ad');
    shape(c, poly([[-206, -236], [146, -236], [84, -96], [-122, -96]]), o.color || '#e8553c', { shW: 40 }); shape(c, rr(-222, -252, 384, 32, 14), shade(o.color || '#e8553c', .15), { lw: 9, shW: 10 });
    if (o.snow) shape(c, smooth([[-196, -250], [-120, -284], [-20, -276], [70, -288], [138, -250], [-30, -240]]), '#ffffff', { lw: 8, shW: 14 });
    c.save(); c.translate(-160, -58); c.rotate(o.wheel || 0); shape(c, ell(0, 0, 58), '#2b2a4a', { shW: 14 }); shape(c, ell(0, 0, 31), '#dfe4ee', { lw: 7, shW: 8 }); for (let i = 0; i < 4; i++) line(c, [[0, 0], [Math.cos(i * 1.571) * 26, Math.sin(i * 1.571) * 26]], 7); c.restore(); });
  P.reg('gespraech_leiter', (c, o) => { const h = o.hh || 1500; for (const x of [-60, 60]) { line(c, [[x, 0], [x, -h]], 30); line(c, [[x, 0], [x, -h]], 15, '#d9a05a'); } for (let y = 80; y < h; y += 120) { line(c, [[-60, -y], [60, -y]], 26); line(c, [[-60, -y], [60, -y]], 12, '#c98f52'); } shape(c, rr(-76, -h * .55, 40, 62, 8), '#c9d3e6', { lw: 7, sh: false }); shape(c, rr(-80, -h * .3, 36, 50, 8), '#c9d3e6', { lw: 7, sh: false }); });
  P.reg('gespraech_wasserwaage', (c, o) => { shape(c, rr(-170, -46, 340, 46, 9), '#ffd23e', { shW: 14 }); shape(c, rr(-48, -38, 96, 28, 13), '#c8f59a', { lw: 7, sh: false }); shape(c, ell((o.b || 0) * 30, -24, 12, 9), '#ffffff', { lw: 5, sh: false }); for (const x of [-18, 18]) line(c, [[x, -37], [x, -11]], 5); });
  P.reg('gespraech_nudeln', (c, o) => { // Nudelschwall, der in der Luft haengt
    for (let i = 0; i < 11; i++) { const a = -40 + i * 22, b = 60 + rnd(i) * 150, q = [[a * .4, -10], [a * .8 + 16 * (i % 2 ? 1 : -1), b * .35], [a * 1.1 - 14 * (i % 2 ? 1 : -1), b * .7], [a * 1.4, b]]; line(c, q, 21); line(c, q, 10, '#ffe08a'); } for (const [x, y, r] of [[-70, 120, 12], [90, 210, 10], [20, 244, 13], [150, 150, 9]]) shape(c, ell(x, y, r, r * 1.2), '#bfe6ff', { lw: 6, sh: false }); });
  P.reg('gespraech_deckel', (c) => { shape(c, ell(0, 0, 94, 20), shade('#e8553c', .12), { lw: 8, shW: 12 }); shape(c, ell(0, -26, 14, 12), '#3b3f55', { lw: 7, sh: false }); });
  P.reg('gespraech_wasser', (c, o) => { line(c, [[0, 0], [0, o.len || 90]], 26); line(c, [[0, 0], [0, o.len || 90]], 13, '#9fdcff'); });
  P.reg('gespraech_kanne', (c) => { shape(c, smooth([[-36, -44], [36, -44], [46, 40], [-46, 40]]), '#dfe9f5', { lw: 8, shW: 16 }); shape(c, poly([[34, -40], [70, -58], [46, -8]]), '#dfe9f5', { lw: 7, sh: false }); line(c, [[-40, -30], [-78, -14], [-44, 26]], 15); line(c, [[-40, -30], [-78, -14], [-44, 26]], 5, '#dfe9f5'); });
  P.reg('gespraech_glas', (c, o) => { shape(c, poly([[-26, -40], [26, -40], [20, 36], [-20, 36]]), '#d8f2ff', { lw: 7, shW: 8 }); c.save(); c.beginPath(); poly([[-23, -4], [23, -4], [18, 32], [-18, 32]])(c); c.fillStyle = col('#8fd0ff'); c.fill(); c.restore(); });
  P.reg('gespraech_blume', (c) => { line(c, [[0, 0], [4, 86]], 15); line(c, [[0, 0], [4, 86]], 6, '#5cae4a'); shape(c, ell(20, 48, 17, 8, -.5), '#5cae4a', { lw: 6, sh: false }); for (let i = 0; i < 6; i++) { const a = i * 1.047; shape(c, ell(Math.cos(a) * 24, Math.sin(a) * 24, 16), '#ff8fb1', { lw: 6, sh: false }); } shape(c, ell(0, 0, 15), '#ffd23e', { lw: 6, sh: false }); });
  P.reg('gespraech_muetze', (c) => { shape(c, poly([[-46, 0], [46, 0], [0, -110]]), '#4db4ff', { lw: 8, shW: 14 }); shape(c, ell(0, -112, 17), '#ffd23e', { lw: 7, sh: false }); });
  // ---------- Hilfen ----------
  const A = (k, n, f) => k.plate.anchors[n] ? n : f; // Anker, falls die Kulisse schon da ist
  const F = { du: [520, 1036, 360], opa: [1357, 1067, 376] };
  const soft = (k, px, fn) => { const c = k.ctx; c.save(); c.filter = `blur(${px}px)`; fn(); c.restore(); };
  const KNIE = { L: [.1, .66, 'relax', 0, 'front'], R: [.1, .66, 'relax', 0, 'front'] }, KR = KNIE.R;
  // Spiegeln: die Einstellungen sind fuer "DU rechts, Opa links" notiert, sp() dreht Pose und Blick um (Pflaster und Beinstumpf bleiben, wo sie hingehoeren)
  const NAMEN = { pointL: 'point', point: 'pointL', reachL: 'reach', reach: 'reachL' }, neg = v => typeof v === 'number' ? -v : Array.isArray(v) ? v.map(q => [q[0], -q[1], ...q.slice(2)]) : v;
  const blick = v => Array.isArray(v) ? Array.isArray(v[0]) ? v.map(q => [q[0], -q[1], ...q.slice(2)]) : [-v[0], v[1]] : v;
  const dreh = h => h && typeof h === 'object' && h.rot !== undefined ? { ...h, rot: neg(h.rot) } : h;
  const tausch = v => typeof v === 'string' ? NAMEN[v] || v : Array.isArray(v) ? v.map(q => [q[0], tausch(q[1]), ...q.slice(2)]) : v && (v.L || v.R) ? { ...(v.R ? { L: dreh(v.R) } : {}), ...(v.L ? { R: dreh(v.L) } : {}) } : v;
  const sp = o => { const r = { ...o }; for (const q of ['yaw', 'lean', 'tilt', 'rot', 'dx']) if (r[q] !== undefined) r[q] = neg(r[q]); if (r.look) r.look = blick(r.look); for (const q of ['arms', 'hold']) if (r[q]) r[q] = tausch(r[q]); return r; };
  const camS = (k, l) => k.cam(l.map(q => [q[0], 1920 - q[1], ...q.slice(2)]));
  const staub = c => { c.fillStyle = col('rgba(116,72,48,.36)'); for (const [x, y, a, b, r] of [[-92, 58, 32, 14, -.5], [104, 40, 18, 28, .3], [-44, 108, 26, 11, .1]]) { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); } }; // Schmutz aus tragen/opasteht, wird erst in zuzweit abgewischt
  const sit = (k, o = {}) => { const { overHead: v, ...r } = o, q = sp({ legs: 'crouch', crouch: .55, yaw: -.35, look: [-.6, -.5], arms: KNIE, ...r }); if (q.legs === 'sit') q.yaw = Array.isArray(q.yaw) ? q.yaw.map(w => [w[0], enge(w[1]), ...w.slice(2)]) : enge(q.yaw); return k.actor('du14', { ...q, overHead: c => { staub(c); if (v) v(c); } }); };
  const enge = y => Math.max(-.24, Math.min(.24, y)); // ab .25 klappen die Beine beim Sitzen zur Seite
  const SITZ = { legs: 'sit', seat: 74, crouch: 0 }; // auf der Bordsteinkante, wie in zuzweit
  const opaS = (k, o) => M.opa(k, sp(o));
  const frei = (k, fn) => { const q = k.R.Look.freeze; k.R.Look.freeze = 0; fn(); k.R.Look.freeze = q; };
  const taube = (k, at, o = {}) => k.prop('pigeon', { at, fly: 1, seed: 2, ...o });
  const kr = (c, i, d, o = {}) => { c.save(); c.translate(i.neck[0] + d * 136 + (o.x || 0), i.neck[1] + 166); c.rotate((o.rot === undefined ? -d * 5 : o.rot) * Math.PI / 180); P.draw(c, 'crutch', { len: 212, worn: 1 }); c.restore(); };
  // Opa auf Kruecken, eine Hand frei fuer Gesten: g = Arm-Pose der Hand rechts im Bild (oder links mit side 'L')
  const opaG = (k, g, o = {}) => { const s = o.side || 'R', f = { L: [.34, .66, 'fist', 0, 'front'], R: [.34, .66, 'fist', 0, 'front'] }; const w = v => ({ ...f, [s]: v }); return k.actor('opasteht', { free: true, legs: 'amputee', behind: (c, i) => kr(c, i, s === 'R' ? -1 : 1), ...sp({ arms: Array.isArray(g[0]) ? g.map(q => [q[0], w(q[1])]) : w(g), hold: { [s === 'R' ? 'L' : 'R']: { p: 'crutch', under: true, len: 212, worn: 1, rot: s === 'R' ? 5 : -5 } }, ...o }) }); };
  const opaHop = (k, o = {}) => { const f = o.freq || 3.4, a = Math.sin(k.t * f * Math.PI) * 15, d = (o.yaw || 0) < 0 ? -1 : 1; return opaS(k, { legs: 'amputeehop', freq: f, hold: { L: { p: 'crutch', under: true, len: 212, worn: 1, rot: 4 - a * d }, R: { p: 'crutch', under: true, len: 212, worn: 1, rot: -4 - a * d } }, ...o }); };
  const laster = (k, o = {}) => { k.prop('truckfront', { at: 'laster', s: 1.9, shadow: 330, ...o }); k.prop('sparks', { at: 'laster', dx: -190, dy: -4, s: 1.1 }); k.prop('sparks', { at: 'laster', dx: 200, dy: -4, s: 1.1, flip: true }); };
  const traene = (c, u, x, y, h) => { if (u <= 0) return; const y0 = y + 10, yy = y0 + EASE.io(Math.min(1, u)) * h; c.save(); c.globalAlpha = .55; line(c, [[x, y0], [x + 4, (y0 + yy) / 2], [x + 2, yy]], 8, '#bfeaff'); c.restore(); drop(c, x + 2, yy, .95); };
  // Milchkannen-Chaos aus Kapitel 2 (alles haengt in der Luft)
  const chaos = (k, opa = {}) => {
    k.actor('opa', { at: 'fenster', free: false, yaw: -.35, emo: 'neutral', hold: { R: { p: 'cup' } }, arms: { R: [-.3, .28, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }, ...opa });
    k.actor('papa', { at: 'rechts', dx: -300, yaw: -.5, emo: 'shocked', arms: 'up' });
    k.prop('table', { at: 'rechts', dx: -90, w: 430, hh: 170, cloth: '#fff1d6', shadow: 210 }); k.prop('cake', { at: 'rechts', dx: -150, dy: -160 }); k.prop('cookies', { at: 'rechts', dx: 30, dy: -164, n: 5 });
    k.actor('mama', { at: 'links', dx: 420, yaw: .5, emo: 'shocked', arms: { R: [.8, -.2, 'open'], L: [.7, -.5, 'open'] }, lean: 8 });
    k.prop('jug', { at: 'mitte', dx: -62, dy: -500, rot: 105 }); k.prop('milk', { at: 'mitte', dx: 26, dy: -448, dir: 1, len: 300 });
    k.prop('dog', { at: 'rechts', dx: -510, dy: -70, s: .85, mode: 'jump' });
  };
  const NB = { blur: 6 };
  // Standard-Nahaufnahmen: DU links (Platz dahinter), Opa rechts (Strasse dahinter)
  const duNah = (k, o = {}) => sit(k, { at: [800, 1175, 700], ...o });
  const OP = [1120, 1255, 650];

  // ================= 1  Hinsetzen, Opa kommt =================
  S(1, 'markt_f', k => { // DU plumpst auf den Bordstein
    k.freeze(true); k.mood('pause'); const z = k.w('setzt') + .35; const p = k.a(A(k, 'links', F.du));
    k.cam([[0, p.x + 200, p.y - 400, 1.15], [z + .2, p.x + 180, p.y - 370, 1.3], [k.d, p.x + 170, p.y - 340, 1.5]]);
    taube(k, [p.x + 500, p.y - 520, 420], { flip: true });
    k.actor('du14', { at: { ...p }, legs: [[0, 'stand'], [z - .3, 'crouch'], [z, 'sit']], seat: 74, overHead: staub, crouch: [[0, .15], [z - .3, 0], [z, .75, 'in'], [z + .25, 0]], yaw: [[0, 0], [z, 0], [k.w('Einfach'), .2]], arms: [[0, 'down'], [z - .3, 'balance'], [z + .3, KNIE]], lean: [[0, -4], [z - .3, 5], [z, -4], [z + .4, 3]], emo: [[0, 'tired'], [z, 'dizzy'], [z + .7, 'tired'], [k.w('Einfach'), 'confused'], [k.w('so') + .35, 'curious']], look: [[0, 0, .2], [z + .8, 0, .2], [z + 1.2, .3, .9], [k.d, .2, .9]], pitch: [[z + .8, 0], [z + 1.2, .4]] });
    k.sfx('thud', z, .6); k.fx('dust', { x: p.x, y: p.y, t0: z, s: 1.1, free: true }); k.fx('sweatfly', { x: p.x, y: p.y - 500, r: 150, free: true });
  });
  S([1, 'Und'], 'markt_f', { blur: 4 }, k => { // Taube antippen: alles bleibt, wie es ist
    k.freeze(true); const h = k.w('bleibt') - .1; camS(k, [[0, 960, 500, 1.02], [k.d, 930, 480, 1.14]]);
    const w = k.kf([[h, 0], [h + .1, 9, 'out'], [h + .35, -4], [h + .55, 0]]);
    sit(k, { at: [690, 1230, 720], yaw: -.45, look: [[0, -1, -.2], [k.w('ist'), -1, -.2], [k.w('ist') + .3, 0, 0]], emo: [[0, 'curious'], [h + .15, 'surprised'], [k.w('ist'), 'deadpan']], arms: [[0, { L: [.35, .5, 'point', 0, 'front'], R: KR }], [h - .25, { L: [1.02, -.12, 'point', 0, 'front'], R: KR }], [h + .3, { L: [.5, .3, 'point', 0, 'front'], R: KR }]] });
    k.prop('pigeon', { at: [1452, 822, 820], fly: 1, seed: 2, flip: true, rot: -w }); k.sfx('squeak', h, .45);
  });
  S([1, 'Opa'], 'markt_b', k => { // Bergstrasse: Opa huepft herunter
    k.freeze(true); k.cam([[0, 1230, 455, 2.3], [.7, 1250, 480, 2.0], [k.d, 1140, 590, 1.12]]);

    k.actor('m15', { at: [470, 690, 140], emo: 'joy', arms: 'wave', yaw: .4 }); k.actor('m2', { at: [1610, 790, 170], emo: 'smile', arms: 'carry', hold: { R: { p: 'bag', color: '#e8553c' } }, legs: 'walk', yaw: -.5, sp: { top: '#ffd23e', pants: '#5a4b6e' } });
    const at = [[0, [1245, 478, 57], 'lin'], [.5, [1292, 560, 80], 'lin'], [1.2, [1390, 690, 125], 'lin'], [k.d + .1, [1560, 1120, 360], 'in']];
    const op = () => opaHop(k, { at, freq: 4.6, yaw: -.15, lean: 5, emo: 'determined', look: [0, .4] });
    laster(k); op();
    for (let i = 0; i < 9; i++) k.sfx('hop', .15 + i / 4.6, .2 + i * .04);
    const q = k._at(at, k.t); k.fx('dust', { x: q.x, y: q.y, t0: Math.floor(k.t * 2.3) / 2.3, dur: .42, s: q.ppm / 330, free: true });
  });
  S([1, 'Auf', 2], 'markt_b', { blur: 5 }, k => { // schneller als jeder Laeufer
    k.freeze(true); const u = k.t / k.d; camS(k, [[0, 1000, 560, 1.12], [k.d, 1060, 560, 1.2]]);
    const X = -430 + 1500 * Math.pow(u, .85) * 1.6; // steht in der Welt, zieht am Bild vorbei
    k.prop('dog', { at: [X - 700, 960, 330], s: 1.15, mode: 'run', flip: true, shadow: 120 });
    k.actor('m16', { at: [X, 985, 400], legs: 'run', arms: 'run', yaw: -.8, emo: 'strain', phase: .22, lean: -10, sp: { build: 'adult', hair: 'side', hairC: '#c9702b', beard: 0, stache: 0, lash: 0, hat: undefined, outfit: 'track', top: '#e8553c', pants: '#e8553c', whistle: 0, glasses: undefined, headset: '#ffd23e' } });
    const o = opaHop(k, { at: [[0, [1400, 1010, 420]], [k.d, [740, 1010, 420], 'io']], freq: 5, yaw: .75, lean: 13, emo: [[0, 'determined'], [k.w('schneller'), 'smug']], look: [[0, .6, 0], [k.w('schneller') + .1, .8, -.1]] });
    k.fx('whoosh', { x: o.x + 170, y: o.y - 380, len: 230, n: 5, ang: 180, gap: 74, free: true }); k.hopSfx(0, k.d, 2.5, .5); k.sfx('whoosh', k.w('schneller') - .1, .6);
    k.draw((c, t) => { c.globalAlpha = .5; for (let i = 0; i < 9; i++) { const x = -180 + ((t * 2600 + rnd(i) * 2400) % 2500), y = 180 + rnd(i + 5) * 800; line(c, [[x, y], [x - 240, y]], 7, '#ffffff'); } }, true);
  });
  // ================= 2-4  Zwoelf fehlen =================
  const zwei = (k, o, d, st = {}) => { taube(k, st.taube || [812, 400, 330], { flip: true }); const q = k.a(A(k, 'opa', F.opa)), a = o({ ...q, x: q.x - 200 }), b = d(A(k, 'links', F.du)); return [a, b]; };
  S(2, 'markt_f', k => { // Opa bremst, DU zeigt zurueck
    k.freeze(true); k.trans('whip', .18); k.cam([[0, 850, 640, 1.24], [k.d, 840, 645, 1.32]]); k.sfx('skid', .02, .35);
    zwei(k, p => opaHopStop(k, p), p => sit(k, { at: p, ...SITZ, yaw: [[0, -.4], [.25, .35], [.75, -.4]], emo: 'worried', look: [[0, -.6, -.4], [.25, .8, 0], [.75, -.8, -.5]], arms: [[0, KNIE], [.12, { L: [-.2, .4, 'open', 0, 'front'], R: [1, -.25, 'point'] }]], lean: [[0, 0], [.2, 5], [.8, -8]], dy: [[0, 0], [.15, -22, 'out'], [.32, 0, 'in']] }));
    k.sfx('boing', .1, .3);
  });
  function opaHopStop(k, p) { const q = k.a(p), u = k.p01(0, .32, 'out'); if (k.t < .5) k.fx('dust', { x: q.x - 60, y: q.y, t0: .12, s: 1.1, free: true }); return opaS(k, { at: { ...q, x: q.x + 330 * (1 - u) }, s: 1.06, yaw: .45, lean: [[0, 14], [.3, -11, 'out'], [.6, 0]], emo: [[0, 'determined'], [.35, 'neutral'], [1, 'smile']], look: [.7, .4], legs: k.t < .22 ? 'amputeehop' : 'amputee' }); }
  S(3, 'markt_b', NB, k => {
    k.freeze(true); camS(k, [[0, 900, 500, 1.06], [k.d, 890, 480, 1.16]]);
    opaG(k, [[0, [.62, .1, 'open', 0, 'front']], [k.w('erst'), [.62, .28, 'open', 0, 'front']], [k.w('mal') - .1, [.6, .06, 'open', 0, 'front']], [k.w('mal') + .25, [.62, .28, 'open', 0, 'front']], [k.w('mal') + .7, [.34, .66, 'fist', 0, 'front']]], { at: OP, yaw: .32, look: [.7, .55], emo: [[0, 'neutral'], [k.w('mal') + .2, 'calm'], [k.w('mal') + 1, 'smug']], tilt: [[0, 0], [.5, 5], [1.6, -2]] });
  });
  S([3, 'Der'], 'markt_b', k => { // Pointe: der Laster laeuft nicht weg. Opa klopft dran.
    k.freeze(true); const h = k.w('läuft') + .05; k.cam([[0, 990, 640, 1.2], [k.d, 1010, 680, 1.24]]);
    laster(k); taube(k, [600, 420, 300], { rot: 6, flip: true });
    opaG(k, [[0, [.5, .5, 'fist', 0, 'front']], [h - .28, [.7, -.5, 'fist', 0, 'front']], [h, [1, -.12, 'fist', 0, 'front']], [h + .22, [.7, -.4, 'fist', 0, 'front']], [h + .42, [1, -.12, 'fist', 0, 'front']], [h + .8, [.3, .7, 'fist', 0, 'front']]], { at: [1385, 1100, 295], yaw: [[0, .5], [h + .75, .5], [h + 1, 0]], look: [[0, .6, 0], [h + .8, .6, 0], [h + 1.05, 0, 0]], emo: [[0, 'neutral'], [h + .8, 'deadpan']] });
    k.sfx('metal', h, .5); k.sfx('metal', h + .42, .5); k.fx('impact', { x: 1186, y: 812, t0: h, s: .42, dur: .25, free: true }); k.fx('impact', { x: 1186, y: 812, t0: h + .42, s: .42, dur: .25, free: true });
  });
  S(4, 'markt_f', NB, k => { // ueber Opas Schulter auf DU
    k.freeze(true); camS(k, [[0, 980, 500, 1.03], [k.d, 1000, 490, 1.12]]);
    duNah(k, { at: [670, 1190, 700], emo: [[0, 'worried'], [k.w('erst') - .1, 'angry']], arms: [[0, KNIE], [.25, { L: [.7, .25, 'palm', 0, 'front'], R: [.7, .25, 'palm', 0, 'front'] }]], lean: [[0, 3], [.4, -5]], look: [-.8, -.6] });
    opaS(k, { at: [1590, 1500, 800], yaw: .5, back: true, tilt: [[0, 0], [.7, 3], [1.4, 0]] });
  });
  // ================= 5  Kapelle war endlich still =================
  S(5, 'markt_a', k => { // eingefrorene Kapelle
    k.freeze(true); const p = k.a('buehne'); const g = p.ppm * 1.7, y = p.y + 35; k.cam([[0, p.x + 60, y - 165, 2.0], [k.w('still') - .1, p.x + 20, y - 170, 2.35], [k.d, p.x + 20, y - 170, 2.5]]);
    M.band(k, [p.x, y, g], { gap: 1.02 }); k.fx('notes', { x: p.x + 285, y: y - 70, n: 4 }); k.fx('notes', { x: p.x + 300, y: y - 210, n: 3, color: '#ff9ec2' });
    // eine Fliege krabbelt ... nein: nur eine Note faellt zu Boden
    const s = k.w('still'); k.draw((c, t) => { t = k.t; const u = Math.max(0, Math.min(1, (t - s) / .5)); c.translate(p.x + 150, y - 230 + u * u * 205); c.rotate(u * 1.7); shape(c, q => { q.ellipse(0, 0, 17, 13, -.4, 0, 7); }, '#ffd23e', { lw: 6, sh: false }); line(c, [[15, -4], [15, -58], [38, -46]], 9); }, true); k.sfx('plopp', s + .5, .4); if (k.t > s + .5) k.fx('dust', { x: p.x + 150, y, t0: s + .5, s: .6, free: true });
  });
  S([5, 'Da'], 'markt_c', k => { // Opa im Rollstuhl oben am Brunnen nickt ein
    k.freeze(true); const n = k.w('eingenickt'), p = k.a('opa'); k.cam([[0, p.x + 40, p.y - 300, 1.6], [k.d, p.x + 30, p.y - 290, 1.85]]);
    k.actor('opa', { at: 'opa', dx: 60, free: true, talk: false, crutches: true, yaw: -.12, emo: [[0, 'calm'], [n - .1, 'sleep']], arms: 'lap', tilt: [[0, -3], [n - .2, 3], [n + .15, 17, 'in'], [n + .35, 11], [n + 1.3, 17]], pitch: [[0, 0], [n + .2, .5]] });
    if (k.t > n + .2) k.fx('zzz', { x: p.x + 130, y: p.y - 420, free: true }); k.sfx('snore', n + .2, .5);
  });
  S([5, 'Dann'], 'markt_c', { blur: 3 }, k => { // Gebruell von unten weckt ihn
    k.freeze(true); const h = k.w('dich') - .05, w = k.w('Bein') + .1; k.cam([[0, 960, 540, 1.0], [w, 970, 530, 1.04], [w + .3, 960, 510, 1.12], [k.d, 955, 505, 1.15]]); k.shake(h, .35, 9); k.shake(w - .1, .35, 9);
    k.actor('opa', { at: [720, 1290, 620], free: true, talk: false, crutches: true, yaw: [[0, -.1], [w, -.1], [w + .3, .3]], emo: [[0, 'sleep'], [h + .3, 'annoyed'], [w + .2, 'surprised'], [k.w('hören') + .3, 'worried']], arms: [[0, 'lap'], [w + .3, 'armrest']], tilt: [[0, 13], [h + .1, 13], [h + .3, -3, 'out'], [w, 4]], look: [[0, 0, 0], [h + .4, .9, .2], [k.d, .9, .5]] });
    if (k.t < h) k.fx('zzz', { x: 900, y: 330, free: true });
    frei(k, () => k.bubble('', { at: [1400, 340], to: [1270, 690], w: 520, h: 250, t0: h, draw: (c, W, H, t) => { const j = Math.sin(t * 38) * 4; c.save(); c.translate(-170 + j, -4); c.rotate(-.12 + Math.sin(t * 22) * .05); c.scale(1.25, 1.25); P.draw(c, 'gespraech_bein', {}, t); c.restore(); c.save(); c.translate(-20, -14 - j); c.scale(1.2, 1.2); P.draw(c, 'gespraech_blitz', {}, t); c.restore(); c.save(); c.translate(76, 10 + j); c.scale(1.15, 1.15); P.draw(c, 'gespraech_wut', {}, t); c.restore(); c.font = '150px Lilita'; c.textAlign = 'center'; c.fillStyle = '#e2263c'; c.fillText('!!', 180, 50 + j); } })); k.sfx('pop', h, .6); k.sfx('suspense_hit', w + .2, .25);
  });
  // ================= 6-7  Seit wann / Krankenhaus =================
  S(6, 'markt_f', NB, k => {
    k.freeze(true); camS(k, [[0, 1060, 480, 1.1], [k.d, 1070, 470, 1.22]]);
    duNah(k, { emo: [[0, 'curious'], [k.w('kannst') - .1, 'surprised']], arms: [[0, KNIE], [k.w('kannst') - .15, { L: [.85, .1, 'point', 0, 'front'], R: KR }]], look: [[0, -.7, -.5], [k.w('kannst'), -.8, .5], [k.w('das') + .25, -.8, -.5]], tilt: -6 });
  });
  S(7, 'markt_b', NB, k => {
    k.freeze(true); camS(k, [[0, 860, 480, 1.12], [k.d, 870, 450, 1.34]]);
    opaS(k, { at: OP, yaw: [[0, .3], [k.w('neunzehn'), .3], [k.w('neunzehn') + .5, .05]], emo: [[0, 'neutral'], [k.w('neunzehn') + .2, 'smile']], look: [[0, .7, .5], [k.w('neunzehn'), .7, .5], [k.w('neunzehn') + .5, .4, -1]], tilt: [[0, 0], [k.w('neunzehn') + .6, -7]] });
  });
  const KH = { mitte: [715, 1035, 335], schw: [1206, 1035, 335], kante: [690, 791, 279] };
  const kh = (k, n) => A(k, { mitte: 'bett', schw: 'schwester', kante: 'bettkante' }[n], KH[n]);
  const schwester = (k, o = {}) => { const r = k.actor('schwester', { emo: 'neutral', yaw: -.3, look: [-.4, .1], arms: { L: [-.25, .42, 'grip', 0, 'front'], R: [.66, .02, 'pointup', 0, 'front'] }, hold: { L: { p: 'sheet', rot: -8, y: -20, s: 1.15 } }, ...o }); return r; };
  S([7, 'Ich', 2], 'krankenhaus_a', { tint: '#ffe6bd' }, k => { // aufstehen, wackeln, Pause
    k.trans('dissolve', .35); const a = k.w('aufgestanden') + .1, p = k.a(kh(k, 'mitte')), g = k.a(kh(k, 'schw')), K = k.a(kh(k, 'kante')), KB = [K.x - 205, K.y + .6 * K.ppm + 6, K.ppm * 1.08]; k.freeze([[a + .35, 99]], { from: [p.x, p.y] });
    k.cam([[0, 850, 640, 1.16], [a - .2, 860, 640, 1.18], [k.d, 960, 660, 1.34]]);
    schwester(k, { at: g, arms: { L: [-.25, .42, 'grip', 0, 'front'], R: [.66, .02 + Math.sin(k.wt * 9) * .12, 'pointup', 0, 'front'] }, talk: k.wt < a + .3 ? .25 + .25 * Math.sin(k.wt * 17) : 0 });
    k.actor('opa19', { shadow: k.t > a - .1 ? undefined : false, at: [[0, KB], [a - .28, KB], [a + .02, [p.x, p.y, p.ppm], 'out']], legs: [[0, 'amputeesit'], [a - .25, 'amputee']], seat: 212, dangle: 1, crouch: [[a - .3, 0], [a - .24, .7], [a + .1, 0, 'back']], lean: [[0, 4], [a - .35, 16], [a + .1, -8, 'out'], [a + .4, 6], [a + .7, 0]], arms: [[0, { L: [.35, .66, 'fist', 0, 'front'], R: [.35, .66, 'fist', 0, 'front'] }], [a - .1, 'balance']], emo: [[0, 'determined'], [a - .3, 'strain'], [a + .25, 'joy'], [a + .7, 'surprised']], yaw: .3, look: [[0, .5, .3], [a + .5, .7, 0]] });
    k.sfx('streng', a - .3, .4); k.sfx('ding', a + .2, .3);
  });
  S([7, 'die'], 'krankenhaus_a', { tint: '#ffe6bd' }, k => { // er redet, winkt, wartet hoeflich
    k.freeze(true); const p = k.a(kh(k, 'mitte')), g = k.a(kh(k, 'schw')), n = k.w('nicht'), e = k.we('geantwortet'); k.cam([[0, (p.x + g.x) / 2, p.y - 420, 1.5], [k.d, (p.x + g.x) / 2 + 20, p.y - 440, 1.72]]);
    schwester(k, { at: g });
    k.actor('opa19', { at: { ...p, x: p.x + 60 }, legs: 'amputee', yaw: .5, arms: [[0, { L: [.2, .8, 'relax'], R: [.8, .1, 'palm', 0, 'front'] }], [n - .1, { L: [.2, .8, 'relax'], R: [1.02, -.35 + Math.sin(k.t * 18) * .16, 'open', 0, 'front'] }], [e - .1, 'behind']], emo: [[0, 'happy'], [n, 'confused'], [e, 'awkward'], [e + .7, 'smile']], talk: k.t < n - .1 ? .3 + .3 * Math.sin(k.t * 19) : 0, look: [[0, .8, -.2], [e + .2, .8, -.2], [e + .5, .2, -.9], [e + 1, .8, 0]], tilt: [[n, 0], [n + .3, 9], [e, 0]] });
    k.sfx('tick', e + .2, .5); k.sfx('tick', e + .7, .5); k.sfx('tick', e + 1.2, .5);
  });
  S([7, 'Ich', 3], 'krankenhaus_a', { blur: 6, tint: '#ffe6bd' }, k => { // beleidigt? Blume hinhalten
    k.freeze(true); const b = k.w('beleidigt'); k.cam([[0, 1000, 500, 1.02], [k.d, 1010, 490, 1.14]]);
    schwester(k, { at: [1390, 1400, 690] });
    const x = k.kf([[0, 330], [.4, 600, 'out'], [b, 610], [b + .3, 640]]);
    k.actor('opa19', { at: [x, 1330, 640], legs: 'amputee', yaw: .5, lean: [[0, 14], [.5, 6]], look: [.8, -.1], emo: [[0, 'curious'], [b - .2, 'awkward'], [b + .7, 'smile']], tilt: [[0, 0], [b, 7]], arms: [[0, { L: [.2, .8, 'relax'], R: [.2, .8, 'relax'] }], [b - .15, { L: [.2, .8, 'relax'], R: [.8, .02, 'grip', 0, 'front'] }]], hold: [[0, null], [b - .15, { R: { p: 'gespraech_blume', y: -76, s: 1.35 } }]] });
    k.sfx('pop', b - .1, .5);
  });
  // ================= 8-9  immer eingefroren =================
  S(8, 'markt_f', k => { // DU macht Opa nach: steif wie ein Brett
    k.freeze(true); const e = k.w('eingefroren') - .1; k.cam([[0, 850, 645, 1.26], [e, 830, 655, 1.3], [k.d, 805, 662, 1.36]]);
    zwei(k, p => opaS(k, { at: p, s: 1.06, yaw: .4, look: [.8, .4], emo: [[0, 'neutral'], [e + .2, 'smug']] }), p => sit(k, { at: p, ...SITZ, yaw: [[0, -.35], [e, 0]], emo: [[0, 'confused'], [e, 'shocked']], look: [[0, -.8, -.5], [e, 0, 0]], arms: [[0, 'shrug'], [e, { L: [-.3, .34, 'grip', 0, 'front'], R: [.3, .7, 'fist', 0, 'front'] }]], noidle: k.t > e, noblink: true, lean: [[0, -4], [e, 0, 'out']] }));
    k.sfx('freeze', e, .35);
  });
  S(9, 'wohnzimmer_a', k => { // Opa blau zwischen allen anderen
    k.freeze(true); const p = k.a('fenster'); k.cam([[0, 1000, 545, 1.05], [.4, 1010, 545, 1.08], [k.d - .2, p.x - 90, p.y - 290, 1.95], [k.d, p.x - 90, p.y - 290, 2]]); chaos(k);
  });
  S([9, 'Kann'], 'wohnzimmer_b', { blur: 3 }, k => { // ein Auge schielt zum Zuschauer
    k.freeze(true); const a = .3, c = k.ctx; k.cam([[0, 960, 480, 1.62], [k.d, 960, 475, 1.8]]);
    const o = q => ({ at: 'opa', free: false, yaw: -.15, kopf: 0, emo: 'deadpan', hold: { R: { p: 'cup' } }, arms: { R: [-.3, .34, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }, look: q });
    const r = k.actor('opa', o([-1.5, .3])), e = k.kf([[a, 0], [a + .12, 1, 'out'], [a + 1.5, 1], [a + 1.6, 0]]), X = r.head[0] - 10;
    c.save(); c.beginPath(); c.rect(X, r.head[1] - 70, 300, 130); c.clip(); k.actor('opa', { ...o([-1.5 + e * 1.6, .3 - e * .3]), shadow: false }); c.restore();
    k.sfx('squeak', a, .4);
  });
  // ================= 10-11  Milchkanne =================
  S(10, 'markt_f', NB, k => {
    k.freeze(true); camS(k, [[0, 1050, 470, 1.16], [k.d, 1060, 445, 1.32]]);
    duNah(k, { emo: [[0, 'think'], [k.w('mir') - .1, 'worried']], yaw: [[0, -.2], [.5, -.4]], lean: [[0, 4], [.7, -7]], look: [-.8, -.5], tilt: [[0, 4], [.8, -5]], arms: [[0, KNIE], [k.w('mir') - .2, { L: [-.35, .4, 'open', 0, 'front'], R: KR }]] });
  });
  S(11, 'markt_b', NB, k => {
    k.freeze(true); const m = k.w('Milchkanne'); camS(k, [[0, 860, 480, 1.2], [k.d, 850, 455, 1.36]]);
    opaG(k, [[0, [.34, .66, 'fist', 0, 'front']], [m - .1, [.72, .2, 'point', 0, 'front']], [m + .35, [.8, .1, 'point', 0, 'front']]], { at: OP, yaw: .25, look: [[0, .7, .5], [m, .7, .5], [m + .5, .3, -.3]], emo: [[0, 'neutral'], [m - .1, 'smile'], [m + .7, 'happy']], tilt: [[m, 0], [m + .4, 8]] });
  });
  S([11, 'Alle'], 'wohnzimmer_a', { tint: '#fff0d8' }, k => { // Totale: alles haengt, nur das Baby krabbelt ins Bild
    k.trans('dissolve', .3); k.freeze(true); k.cam([[0, 960, 540, 1.02], [k.d, 1000, 545, 1.14]]); chaos(k);
    k.actor('du1', { at: [[0, 'vornelinks>vornerechts@.02', 'lin'], [k.d, 'vornelinks>vornerechts@.24', 'lin']], dy: -110, s: 1.05, legs: 'hop', freq: 2.6, yaw: .7, arms: 'balance', emo: 'joy' }); k.hopSfx(.1, k.d, 2.6, .35);
  });
  S([11, 'Deine'], 'wohnzimmer_a', { tint: '#fff0d8', blur: 2 }, k => { // Mutter, Vater, Hund
    k.freeze(true); const v = k.w('Vater') - .15, h = k.w('Hund') - .2; k.cam([[0, 690, 420, 2], [v, 710, 420, 2.05], [v + .3, 1190, 430, 2.05, 'out'], [h, 1200, 430, 2.1], [h + .3, 985, 760, 2.1, 'out'], [k.d, 985, 755, 2.25]]); chaos(k); k.sfx('whoosh2', v, .4); k.sfx('whoosh2', h, .4);
  });
  S([11, 'Nur'], 'wohnzimmer_c', { tint: '#fff0d8' }, k => { // nur du nicht
    k.freeze(true); k.cam([[0, 960, 600, 1.12], [k.d, 1000, 610, 1.4]]);
    k.prop('milk', { at: [360, 300, 380], dir: -1, len: 260 }); k.prop('jug', { at: [410, 250, 380], rot: -100 }); k.prop('dog', { at: [1530, 760, 330], mode: 'jump', flip: true });
    k.actor('du1', { at: [[0, [700, 1000, 620], 'lin'], [k.w('nicht') + .1, [1010, 1000, 620], 'lin']], legs: [[0, 'hop'], [k.w('nicht') + .1, 'high']], freq: 2.8, yaw: [[0, .6], [k.w('nicht') + .1, .6], [k.w('nicht') + .4, .1]], arms: 'balance', emo: [[0, 'joy'], [k.w('nicht') + .3, 'curious']], look: [[0, .4, 0], [k.w('nicht') + .4, .9, -.7]] }); k.hopSfx(.1, k.w('nicht') + .1, 2.8, .5);
  });
  S([11, 'Du', 2], 'wohnzimmer_b', { tint: '#fff0d8' }, k => { // Blick Baby -> Opa
    k.freeze(true); const l = k.w('gelacht') - .05; k.cam([[0, 900, 600, 1.06], [k.d, 880, 640, 1.22]]);
    k.actor('opa', { at: [1290, 1160, 560], free: false, yaw: -.35, emo: 'deadpan', look: [-.5, .2], hold: { R: { p: 'cup' } }, arms: { R: [-.3, .34, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] } });
    k.actor('du1', { at: [620, 1090, 640], dx: 0, legs: 'high', yaw: .55, look: [.8, -.8], tilt: [[0, -6], [l, -6], [l + .3, 8]], emo: [[0, 'curious'], [l - .1, 'laugh']], arms: 'balance', dy: [[l, 0], [l + .15, -40, 'out'], [l + .3, 0, 'in'], [l + .45, -26, 'out'], [l + .6, 0, 'in']] });
    k.sfx('boing', l, .35);
  });
  S([11, 'gelacht'], 'wohnzimmer_b', { tint: '#fff0d8', blur: 4, off: .42 }, k => { // ... und Opa laechelt, ganz kurz
    k.freeze(true); const a = .15; k.cam([[0, 960, 480, 1.7], [k.d, 950, 470, 1.86]]);
    k.actor('opa', { at: 'opa', free: false, yaw: -.25, emo: k.t < a + .1 ? 'deadpan' : 'smug', hold: { R: { p: 'cup' } }, arms: { R: [-.3, .34, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }, look: k.kf([[0, -.2, 0], [a, -.9, .8, 'out']]) }); k.sfx('heart', a + .1, .35);
  });
  // ================= 12  Alles noch mal =================
  S(12, 'markt_f', NB, k => {
    k.freeze(true); k.mood('gross'); const u = k.w('alles'); camS(k, [[0, 1070, 430, 1.3], [u, 1080, 415, 1.55], [k.d, 1085, 400, 2.15, 'in']]); k.flash(k.d - .16, .4, '#ffffff', 1);
    duNah(k, { yaw: [[0, -.35], [u, 0]], emo: [[0, 'confused'], [u - .1, 'surprised'], [u + .45, 'shocked']], look: [[0, -.7, -.5], [u - .2, .5, -.5], [u + .2, 0, 0]], arms: KNIE }); k.sfx('whoosh2', k.d - .5, .5);
  });
  // ================= 13  Zimmertuer =================
  const NACHT = { amb: [.86, .88, 1] }, PYJ = { top: '#5a6fc0', top2: '#8fa3e6', pants: '#5a6fc0', shoes: '#ffffff', outfit: 'tshirt', pattern: 'stripes' };
  const flur = (k, o) => { const c = k.ctx; c.save(); c.beginPath(); c.rect(961, 306, 194, 560); c.clip(); const L = k.R.Look.amb; k.R.Look.amb = [1, .95, .84]; const r = k.actor('opa', { at: 'flur', free: true, talk: false, s: 1.08, hold: { R: { p: 'cup', steam: 1 } }, arms: { R: [-.3, .34, 'grip', 0, 'front'], L: [.3, .7, 'relax', 0, 'front'] }, ...o }); k.R.Look.amb = L; c.restore(); return r; };
  const zimmer = k => { k.prop('clock', { at: [865, 330, 270], h: 8, m: 40 }); k.prop('ball', { at: [1500, 470, 330] }); };
  S(13, 'kinderzimmer_b', NACHT, k => {
    k.trans('white', .5); k.freeze(true); k.cam([[0, 960, 560, 1.02], [k.d, 1000, 560, 1.22]]); zimmer(k);
    k.actor('du10', { at: 'mitte', dx: -300, s: 1.1, legs: 'oneleg', yaw: .2, emo: 'neutral', arms: 'behind', look: [[0, .4, -.4], [1.4, .8, -.2]], sp: PYJ });
  });
  S([13, 'Du'], 'kinderzimmer_b', { ...NACHT, blur: 3 }, k => { // DU nah, Lampe und Ball stehen in der Luft
    k.freeze(true); k.cam([[0, 860, 480, 1.18], [k.d, 850, 470, 1.36]]); k.prop('ball', { at: [1440, 330, 640], rot: 20 }); k.prop('book', { at: [330, 360, 560], rot: -24, color: '#e8553c' });
    const w = k.w('ganze') - .1; k.actor('du10', { at: [850, 1230, 660], legs: 'oneleg', yaw: [[0, -.2], [w, .3]], arms: [[0, 'behind'], [w, 'shrug']], emo: [[0, 'smile'], [w, 'deadpan']], look: [[0, -.7, 0], [w, .8, -.2]], sp: PYJ });
  });
  S([13, 'Und'], 'kinderzimmer_b', NACHT, k => { // und Opa rollt einfach vorbei, in Farbe
    k.freeze(true); const m = k.w('einfach'); k.cam([[0, 1040, 560, 1.75], [k.d, 1040, 555, 1.95]]); zimmer(k);
    const X = k.kf([[0, -190], [m, -4, 'out'], [m + .4, 8], [k.d + .1, 190, 'in']]); flur(k, { dx: X, dy: 14, s: 1.05, wheel: X / 50, yaw: [[0, .75], [m, .4], [m + .4, .75]], look: [[0, .3, 0], [m - .3, -.9, .2], [m + .4, .4, 0]], emo: [[0, 'neutral'], [m - .2, 'smug']] });
    k.fx('glow', { x: 1058, y: 590, r: 330, rgb: '255,190,90', a: .28 }); k.sfx('squeak', .2, .3); k.sfx('squeak', m + .5, .3);
    k.actor('du10', { at: [740, 1105, 410], legs: 'oneleg', arms: 'behind', yaw: .6, look: [[0, .9, -.1], [m + .5, .9, -.1], [m + .7, .2, .1]], emo: 'smile', sp: PYJ });
  });
  // ================= 14  Auto + Fenster =================
  S(14, 'strasse_b', k => {
    k.freeze(true); k.trans('dissolve', .3); const p = k.a(A(k, 'mitte', [1060, 895, 335])), e = k.w('Meter'); k.cam([[0, p.x - 230, p.y - 200, 1.2], [k.d, p.x - 170, p.y - 210, 1.42]]);
    k.prop('car', { at: { ...p, x: p.x - p.ppm * 2.0 }, s: 1.35, shadow: 330, color: '#e8553c', dip: 1, driver: c => { c.translate(0, 500); k.R.drawChar(c, k.E.cast.autofahrer, { emo: 'shocked', arms: 'front', noidle: true, noblink: true, freezeFace: true, yaw: .3 }, 0); } }); 
    taube(k, [p.x - 160, p.y - 520, 330]); k.prop('ball', { at: { ...p, x: p.x + p.ppm * .55, y: p.y - 20 }, s: 1.1, shadow: 40 });
    k.actor('du6', { at: p, legs: 'stand', yaw: -.4, emo: 'surprised', arms: { L: [.7, -.1, 'open', 0, 'front'], R: [.7, .1, 'open'] }, look: [[0, -.9, -.1], [e + .3, -.9, -.1], [e + .7, 0, 1]], lean: [[0, 8], [.6, 3]] });
    const u = k.p01(e - .1, e + .4, 'out'); if (u > 0) k.draw(c => { const a = p.x - p.ppm * .72, b = p.x - p.ppm * .24, y = p.y - 50, m = (a + b) / 2, w = (b - a) / 2 * u; line(c, [[m - w, y], [m + w, y]], 15); line(c, [[m - w, y], [m + w, y]], 6, '#ffd23e'); for (const q of [-1, 1]) { line(c, [[m + q * w, y - 20], [m + q * w, y + 20]], 15); line(c, [[m + q * w, y - 20], [m + q * w, y + 20]], 6, '#ffd23e'); } }, true);
    k.text('1 m', { at: [800, 850], size: 96, t0: e, color: '#ffd23e', rot: -3 }); k.sfx('tick', e, .4);
  });
  S([14, 'Und'], 'strasse_c', k => { // am Fenster: Opa auf einem Bein, Hand an der Scheibe
    k.freeze(true); const p = k.a(A(k, 'fenster', [960, 1275, 505])), h = k.w('Hand') - .1, z = 1.6; k.cam([[0, 960, 560, 1.12], [h, 950, 560, 1.4], [k.d, 930, 570, 1.72]]);
    const q = i => Math.sin(k.t * 39 + i) * z;
    k.actor('opasteht', { at: p, free: true, talk: false, legs: 'amputee', yaw: -.12, tilt: q(1) * .5, dx: q(0), dy: -62, emo: [[0, 'scared'], [h + .5, 'worried']], look: [-.3, .9], pitch: .25, behind: (c, i) => { kr(c, i, 1); kr(c, i, -1); }, arms: [[0, { L: [.34, .66, 'fist', 0, 'front'], R: [.34, .66, 'fist', 0, 'front'] }], [h - .1, { L: [.62, -.3, 'open', 0, 'front'], R: [.34, .66, 'fist', 0, 'front'] }]], hold: { L: null, R: null } });
    k.fg(); k.sfx('thud', h + .1, .25); k.sfx('heart', h + .5, .4);
  });
  // ================= 15  Topf =================
  const mamaTopf = (k, o = {}) => k.actor('mama', { at: 'links', dx: 40, dy: 20, yaw: .45, emo: 'shocked', arms: { L: [.5, -.4, 'open'], R: [.95, -.1, 'open', 0, 'front'] }, lean: -8, ...o });
  S(15, 'kueche_b', k => {
    k.freeze(true); k.trans('dissolve', .3); k.cam([[0, 900, 560, 1.02], [k.d, 960, 580, 1.16]]); mamaTopf(k);
    k.prop('pot', { at: [1090, 720, 520], rot: 118 }); k.prop('gespraech_nudeln', { at: [1220, 760, 470], rot: -12 }); k.prop('gespraech_deckel', { at: [740, 350, 520], rot: -34 });
  });
  S([15, 'Und'], 'kueche_b', k => { // Opa huepft heran, faengt, stellt zurueck
    k.freeze(true); const f = k.w('auffängt') + .05, z = k.w('zurückstellt') + .35; k.cam([[0, 1060, 540, 1.12], [f, 1040, 520, 1.18], [k.d, 980, 500, 1.24]]); mamaTopf(k);
    const ox = k.kf([[0, 1900, 'lin'], [f - .35, 1480, 'lin'], [f, 1360], [z - .35, 1330], [z, 1225]]), tr = k.p01(f - .3, f, 'back'), lift = k.p01(z - .4, z, 'io');
    const px = k.kf([[0, 1090], [f - .1, 1090], [f + .25, 1210, 'back'], [z - .4, 1190], [z, 850]]), py = k.kf([[0, 720], [f - .1, 720], [f + .2, 860, 'back'], [z - .4, 850], [z - .15, 636], [z, 664, 'in']]), rot = k.kf([[0, 118], [f - .1, 118], [f + .25, 0, 'back']]);
    if (k.t < f + .15) k.prop('gespraech_nudeln', { at: [1220 - k.p01(f - .15, f + .15) * 10, 760 + k.p01(f - .15, f + .15) * 20, 470], rot: -12, s: 1 - k.p01(f - .15, f + .15) * .8 });
    const hop = k.t < f - .3, s = 590 * 1.68 / 640, sh = [ox, 1085 - 376 * s + 48];
    const grab = d => { const hx = px + d * 128, hy = py - 84 * Math.cos(rot * Math.PI / 180), L = 202 * s, sx = sh[0] + d * 107; return [Math.max(-1, Math.min(1, d * (hx - sx) / L)), Math.max(-1, Math.min(1, (hy - sh[1]) / L)), 'grip', 0, 'front']; };
    const arms = k.t < f - .3 ? { L: [.7, .1, 'open', 0, 'front'], R: [.4, .7, 'fist', 0, 'front'] } : { L: grab(-1), R: grab(1) };
    k.actor('opasteht', { at: [ox, 1085, 590], free: true, talk: false, legs: hop ? 'amputeehop' : 'amputee', freq: 4, yaw: -.45, lean: k.kf([[0, -12], [f - .3, -14], [f, -4], [z - .3, 0], [z, -9]]), emo: [[0, 'determined'], [f, 'strain'], [z + .2, 'smile']], look: [-.7, .2], arms, mid: null });
    k.prop('pot', { at: [px, py, 520], rot, noodles: k.t > f + .1 ? 1 : 0, free: true }); 
    if (k.t < z + 9) k.prop('gespraech_deckel', { at: [740, 350, 520], rot: -34 });
    k.hopSfx(0, f - .3, 4, .5); k.sfx('metal', f + .1, .5); k.sfx('plopp', f + .2, .5); k.sfx('thud', z, .4);
  });
  S([15, 'Deckel'], 'kueche_b', { blur: 2 }, k => { // Deckel drauf
    k.freeze(true); const z = k.w('drauf'); k.cam([[0, 980, 420, 1.36], [k.d, 975, 415, 1.46]]);
    const dy = k.kf([[0, -150], [z - .12, -170], [z + .02, 0, 'in']]), top = 664 - 98 * 1.3 + dy;
    const s = 590 * 1.68 / 640, L = 202 * s, sx = 1215 - 107;
    const o = k.actor('opasteht', { at: [1215, 1085, 590], free: true, talk: false, yaw: -.4, legs: 'amputee', lean: -7, emo: [[0, 'neutral'], [z + .1, 'smug']], look: [-.8, .3], behind: (c, i) => kr(c, i, 1), arms: { L: [-(870 - sx) / L, (top - 60 - (1085 - 376 * s + 48)) / L, 'grip', 0, 'front'], R: [.34, .66, 'fist', 0, 'front'] } });
    k.prop('pot', { at: [850, 664, 520], free: true, noodles: k.t < z ? 1 : 0 }); k.prop('gespraech_deckel', { at: [850, top, 520], free: true });
    k.sfx('metal', z + .02, .7); k.fx('impact', { x: 850, y: 540, t0: z + .02, s: .5, dur: .25, free: true });
  });
  // ================= 16  Papa =================
  const papaH = (k, at, o = {}) => k.actor('papa', { at, rot: -88, emo: 'shocked', legs: 'fly', shadow: false, sp: { hat: undefined }, ...o });
  const flocken = (k, n, z, sd = 0) => k.draw(c => { for (let i = 0; i < n; i++) { const x = rnd(i + sd) * 1920, y = rnd(i + 31 + sd) * 1080; c.beginPath(); c.arc(x, y, z * (3 + rnd(i + 7) * 4), 0, 7); c.fillStyle = col('#ffffff'); c.fill(); } });
  S(16, 'hauswinter_a', k => { // Papa haengt waagerecht in der Luft
    k.freeze(true); k.trans('dissolve', .3); const p = k.a('leiter'), w = k.w('waagerecht'); k.cam([[0, 860, 560, 1.5], [k.d, 830, 580, 1.9]]);
    k.prop('gespraech_leiter', { at: 'leiter', dx: 190, rot: 34, s: 1, hh: 1300 });
    papaH(k, { ...p, x: p.x + 60 }, { dy: -310, arms: 'up' });
    if (k.t > w - .1) k.prop('gespraech_wasserwaage', { at: [p.x + 30, p.y - 494, 222], s: 1, dy: [[w - .1, -120], [w + .12, 0, 'in']], b: [[w, -1], [w + .25, .6], [w + .45, -.25], [w + .6, 0]], free: true }); k.sfx('plopp', w + .12, .4); k.sfx('ding', w + .6, .5);
    flocken(k, 70, 1);
  });
  S([16, 'Und'], 'hauswinter_a', k => { // Opa schiebt die Schubkarre drunter
    k.freeze(true); const p = k.a('leiter'), z = k.w('drunterschiebt') + .3; k.cam([[0, 960, 700, 1.36], [z, 880, 710, 1.5], [k.d, 870, 710, 1.56]]);
    k.prop('gespraech_leiter', { at: 'leiter', dx: 190, rot: 34, s: 1, hh: 1300 });
    const X = k.kf([[0, 640, 'lin'], [z, 50, 'out']]), g = 252;
    const o = k.actor('opasteht', { at: [p.x + X + 230, p.y + 40, g], free: true, talk: false, yaw: -.7, legs: k.t < z ? 'amputeehop' : 'amputee', freq: 4.2, lean: [[0, -14], [z, -14], [z + .3, -4]], emo: [[0, 'determined'], [z + .1, 'smile']], look: [-.8, 0], arms: { L: [.3, .66, 'grip', 0, 'front'], R: [-.7, .62, 'grip', 0, 'front'] }, sp: { outfit: 'cardigan' } });
    k.prop('gespraech_schubkarre', { at: [p.x + X, p.y + 44, 200], s: 1.12, wheel: X / 30, free: true, shadow: 190 });
    papaH(k, { ...p, x: p.x + 60 }, { dy: -310, arms: 'up' });
    k.hopSfx(0, z, 4.2, .4); k.sfx('squeak', .3, .35); k.sfx('squeak', .8, .35); k.sfx('snow', .1, .4); if (k.t < z) k.fx('dust', { x: p.x + X + 230, y: p.y + 40, t0: Math.floor(k.t * 2.1) / 2.1, dur: .45, s: .8, color: '#ffffff', free: true });
    flocken(k, 70, 1);
  });
  S([16, 'und', 2], 'hauswinter_a', { blur: 4 }, k => { // Haende in den Schoss, ganz ordentlich
    k.freeze(true); const a = k.w('Hände') - .1, z = k.w('Schoß') + .1, u = k.p01(a, z, 'io'); k.cam([[0, 930, 560, 1.05], [z, 930, 560, 1.12], [k.d, 960, 540, 1.2]]);
    const g = 470, B = [820, 720]; // Hueftpunkt Papa
    k.prop('gespraech_schubkarre', { at: [860, 1130, 400], s: 1.35, free: true });
    const s = 1.68 * g / 640, ox = 1330, oy = 1230;
    const papa = papaH(k, [B[0], B[1] + 222 * 1.85 * g / 720, g], { arms: { L: [.5 - .7 * u, -.86 + 1.66 * u, u > .5 ? 'relax' : 'open', 0, 'front'], R: [.5 - .7 * u, -.86 + 1.66 * u, u > .5 ? 'relax' : 'open', 0, 'front'] }, legs: 'stand' });
    const done = 1 - k.p01(a + .28, a + .55, 'io') * (1 - k.p01(z + .2, z + .5, 'io')), H = papa.handR, sh = [ox, oy - 376 * s + 48], L = 202 * s, gr = d => { const sx = sh[0] + d * 69 * s; return [d * (H[0] - 25 + d * 26 - sx) / L, (H[1] + 25 - sh[1]) / L]; };
    const l = gr(-1), r = gr(1), mix = (v, q) => [v[0] + (q[0] - v[0]) * done, v[1] + (q[1] - v[1]) * done];
    k.actor('opasteht', { at: [ox, oy, g], free: true, talk: false, legs: 'amputee', yaw: -.4, lean: [[0, -12], [z, -10], [z + .5, 0]], emo: [[0, 'determined'], [z, 'neutral'], [z + .4, 'smug']], look: [-.8, .5], tilt: [[z + .4, 0], [z + .7, -6]], arms: { L: [...mix(l, [.25, .75]), 'open', 0, 'front'], R: [...mix(r, [.25, .75]), 'open', 0, 'front'] } });
    k.sfx('swish', a, .4); k.sfx('plopp', z, .5); flocken(k, 40, 1.8, 90);
  });
  // ================= 17-20  Alter =================
  S(17, 'markt_f', k => {
    k.freeze(true); k.trans('white', .5); k.mood('ruhig'); k.cam([[0, 840, 645, 1.24], [k.d, 830, 660, 1.32]]);
    zwei(k, p => opaS(k, { at: p, s: 1.06, yaw: .4, emo: 'neutral', look: [.8, .4] }), p => sit(k, { at: p, ...SITZ, emo: [[0, 'surprised'], [.6, 'curious']], look: [-.8, -.6], tilt: [[0, 0], [.6, -7]], arms: KNIE }));
  });
  S(18, 'markt_b', NB, k => {
    k.freeze(true); camS(k, [[0, 870, 450, 1.42], [k.d, 870, 445, 1.5]]);
    opaS(k, { at: OP, yaw: .15, emo: 'deadpan', look: [[0, .5, .4], [.35, 0, 0]] }); k.text('65', { at: [415, 400], size: 230, t0: .1, color: '#ffffff', rot: 4 }); k.sfx('tick', .1, .5);
  });
  S(19, 'markt_f', NB, k => {
    k.freeze(true); camS(k, [[0, 1075, 425, 1.32], [k.d, 1080, 410, 1.42]]);
    duNah(k, { emo: 'deadpan', yaw: -.3, look: [-.7, -.5], tilt: [[0, 0], [.35, -9]], arms: KNIE, pitch: -.1 });
  });
  S(20, 'markt_b', NB, k => { // 65 -> 84
    k.freeze(true); const v = k.w('Vierundachtzig'), u = k.w('ungefähr'); camS(k, [[0, 890, 470, 1.24], [v, 890, 460, 1.3], [v + .3, 900, 455, 1.42], [k.d, 900, 450, 1.5]]);
    opaG(k, [[0, [.34, .66, 'fist', 0, 'front']], [u - .1, [.8, -.1, 'palm', 0, 'front']], [u + .2, [.8, .06, 'palm', 0, 'front']], [u + .45, [.8, -.12, 'palm', 0, 'front']], [u + .9, [.34, .66, 'fist', 0, 'front']]], { at: OP, yaw: [[0, .2], [.5, -.25], [v - .2, -.2], [v + .1, .2]], emo: [[0, 'awkward'], [v, 'neutral'], [u, 'think'], [u + 1, 'smile']], look: [[0, 0, 0], [.4, -.7, -.9], [v - .2, -.6, -.8], [v + .15, .6, .3]], tilt: [[0, 0], [.6, -6], [v, 2]] });
    k.text('65', { at: [430, 420], size: 200, t0: 0, t1: v, color: '#ffffff', rot: 4, style: 'none' }); k.text('84', { at: [430, 420], size: 270, t0: v, color: '#ffd23e', rot: -4 }); k.sfx('suspense_hit', v, .35);
  });
  S([20, 'Ein'], 'markt_f', k => {
    k.freeze(true); const m = k.w('mitgeschrieben'); k.cam([[0, 850, 645, 1.24], [k.d, 830, 662, 1.33]]);
    zwei(k, p => opaG(k, [[0, [.34, .66, 'fist', 0, 'front']], [k.w('nicht') - .1, [.85, .3, 'palm', 0, 'front']], [m + .5, [.34, .66, 'fist', 0, 'front']]], { at: p, s: 1.06, yaw: [[0, .1], [m, .4]], emo: 'smile', look: [[0, .1, -.8], [m, .8, .4]], tilt: [[k.w('nicht') - .1, 0], [k.w('nicht') + .1, 8], [m + .5, 0]] }), p => sit(k, { at: p, ...SITZ, emo: [[0, 'shocked'], [m + .2, 'worried'], [m + .9, 'sad']], look: [[0, -.8, -.6], [m + .7, -.8, -.6], [m + 1.1, -.3, .7]], yaw: -.35, arms: [[0, KNIE], [m + .4, { L: [-.35, .4, 'open', 0, 'front'], R: KR }], [m + 1.1, KNIE]], lean: [[0, -3], [.4, 4]] }));
  });
  // ================= 21  Neunzehn Jahre Stille =================
  const jahr = (k, n, x, y, z) => { k.text('Jahr ' + n, { at: [x, y], size: z || 120, t0: .12, color: '#ffd23e', rot: -3 }); k.sfx('tick', .15, .5); };
  const allein = (k, o, hc) => M.opa(k, { talk: false, ...o, sp: { hairC: hc, stacheC: hc } });
  S(21, 'kueche_a', k => { // Kueche: Opa allein, zwei Stellen, Ueberblendung
    k.freeze(true); k.trans('dissolve', .6); k.mood('traurig'); k.cam([[0, 930, 560, 1.18], [k.d, 960, 560, 1.06]]);
    k.actor('mama', { at: 'herd', dx: -50, dy: 40, yaw: -.4, emo: 'joy', arms: 'reach' }); k.actor('papa', { at: 'tisch', dx: 90, dy: -60, yaw: -.5, emo: 'laugh', arms: 'wave' });
    allein(k, { at: 'mitte', dx: 0, dy: 10, s: .95, yaw: [[0, -.35], [.9, .35]], emo: 'neutral', look: [[0, -.6, 0], [.9, .7, 0]] }, '#8d8a96'); k.fg(); jahr(k, 3, 1000, 236, 105); k.sfx('tock', .5, .3); k.sfx('tock', 1.3, .3);
  });
  S([21, 'So'], 'strasse_a', k => {
    k.freeze(true); k.trans('dissolve', .5); const p = k.a(A(k, 'strasse', [1000, 960, 230])); k.cam([[0, p.x, 560, 1.32], [k.d, p.x, 560, 1.12]]);
    k.prop('car', { at: A(k, 'auto', [420, 900, 210]), s: 1.5, shadow: 330, color: '#e8553c' }); taube(k, [1330, 420, 260]);
    allein(k, { at: p, s: 1.45, dy: 40, yaw: 0, emo: 'tired', look: [[0, 0, -.6], [k.d, 0, .5]], tilt: [[0, -4], [k.d, 4]] }, '#b9b7c2'); jahr(k, 11, p.x + 30, 252, 105); k.sfx('tock', .4, .3);
  });
  S([21, 'gestanden'], 'wohnzimmer_a', { off: -.1 }, k => {
    k.freeze(true); k.trans('dissolve', .5); k.cam([[0, 960, 560, 1.32], [k.d, 960, 560, 1.16]]);
    k.actor('papa', { at: 'sofasitz', dx: 90, seat: 96, legs: 'sit', emo: 'sleep', arms: 'lap', tilt: 14, yaw: 0 }); k.actor('mama', { at: 'sofasitz', dx: -90, seat: 96, legs: 'sit', emo: 'laugh', arms: 'lap', yaw: .4 }); k.actor('du5', { at: 'mitte', dx: 390, dy: -10, free: false, legs: 'jump', emo: 'joy', arms: 'balance', yaw: -.3 });
    allein(k, { at: 'mitte', dx: 20, dy: 30, yaw: [[0, -.3], [k.d, .1]], emo: 'tired', look: [-.4, .2] }, '#dfe3ee'); jahr(k, 19, 1010, 192, 105);
  });
  S([21, 'kein'], 'kueche_b', k => { // er haelt den Topf
    k.freeze(true); k.trans('dissolve', .4); k.cam([[0, 960, 640, 1.22], [k.d, 970, 620, 1.34]]);
    mamaTopf(k, { dx: -20 }); k.actor('opasteht', { at: [1130, 1262, 590], free: true, talk: false, legs: 'amputee', yaw: -.2, emo: 'tired', look: [[0, 0, .8], [.6, -.6, -.1]], arms: { L: [-.02, .5, 'grip', 0, 'front'], R: [-.02, .5, 'grip', 0, 'front'] }, tilt: [[0, 5], [.7, -4]] }); k.prop('pot', { at: [1130, 990, 520], free: true, noodles: 1 });
  });
  // ================= 22-24  Jeden Tag =================
  S(22, 'markt_f', NB, k => {
    k.freeze(true); k.trans('dissolve', .3); camS(k, [[0, 1070, 440, 1.26], [k.d, 1080, 420, 1.42]]);
    duNah(k, { emo: [[0, 'worried'], [k.w('nie'), 'sad']], yaw: -.35, look: [-.8, -.6], arms: KNIE, lean: [[0, 2], [k.d, -4]] });
  });
  S(23, 'markt_b', NB, k => {
    k.freeze(true); camS(k, [[0, 860, 455, 1.36], [k.d, 855, 440, 1.52]]); const j = k.w('Jeden');
    opaS(k, { at: OP, yaw: .28, emo: [[0, 'neutral'], [.7, 'smile'], [j + .7, 'touched']], look: [.7, .55], tilt: [[0, 0], [j - .2, 0], [j + .3, 6]] });
  });
  // Gleiches Bild, das Kind waechst: 5, 9, 13
  const echo = (k, wer, sp = {}, o = {}) => {
    k.cam([[0, 1000, 600, 1.08], [k.d, 1000, 600, 1.11]]); const T = k.T - k.shot.ch.lines[23].t0, h = [.24, .24];
    k.actor('opa', { at: [690, 1050, 470], free: true, yaw: .3, look: [.8, .3], emo: 'smile', talk: T > 0 && T < 1.15 ? .28 + .25 * Math.sin(k.T * 21) : 0, hold: { R: 'cup' }, arms: { L: [.3, .7, 'relax', 0, 'front'], R: [-.05, .34 - k.p01(.05, .35) * .14, 'grip', 0, 'front'] } });
    const r = k.actor(wer, { at: [1300, 1065, 470], legs: 'stand', yaw: -.35, look: [-.8, -.1], emo: 'happy', arms: 'balance', sp, ...o }); k.sfx('tick', .3, .4); return r;
  };
  S(24, 'wohnzimmer_b', { lead: .3 }, k => { k.trans('dissolve', .3); echo(k, 'du5', {}, { overHead: c => { c.translate(20, -140); c.rotate(.12); P.draw(c, 'gespraech_muetze', {}, 0); } }); });
  S([24, 'hin'], 'wohnzimmer_b', { off: .02 }, k => echo(k, 'du9', { top: '#e8a23a', top2: '#ffffff' }, { emo: 'annoyed', arms: 'hips' }));
  S([24, 'Kind'], 'wohnzimmer_b', { off: .42 }, k => { echo(k, 'du13', { top: '#4a78c8', top2: '#ffd23e' }, { emo: 'deadpan', arms: 'crossed' }); });
  // ================= 25  Keiner da =================
  S(25, 'markt_f', k => { // zu zweit in der stehenden Welt
    k.freeze(true); k.trans('dissolve', .4); k.mood('ruhig'); const a = k.w('alles'); k.cam([[0, 840, 662, 1.32], [k.d, 880, 590, 1.1]]);
    zwei(k, p => opaG(k, [[0, [.34, .66, 'fist', 0, 'front']], [.3, [.6, .2, 'palm', 0, 'front']], [a, [.78, .12, 'palm', 0, 'front']], [a + .35, [.78, -.02, 'palm', 0, 'front']], [k.d - .3, [.34, .66, 'fist', 0, 'front']]], { at: p, s: 1.06, yaw: [[0, .3], [a - .1, -.25], [k.d - .3, .1]], look: [[0, .7, .3], [a - .1, -.8, -.4], [k.d - .4, .1, .2]], emo: 'smile' }), p => sit(k, { at: p, ...SITZ, emo: 'touched', look: [[0, -.8, -.6], [a, -.8, -.6], [a + .5, .3, -.6]], yaw: [[0, -.35], [a, -.35], [a + .5, .2]] }));
  });
  S([25, 'Aber'], 'markt_a', k => { // zwei Farbtupfer, und sonst keiner
    k.freeze(true); const p = k.a('strasse'); k.cam([[0, p.x - 40, p.y - 40, 3], [.35, p.x - 40, p.y - 40, 2.85], [k.d, 960, 560, 1.03, 'io']]);
    k.prop('truckfront', { at: 'strasse', dx: 20, dy: -10, s: 1.9, shadow: 330 }); M.band(k, 'buehne');
    M.opa(k, { at: 'strasse', dx: -90, dy: 14, talk: false }); k.actor('du14', { at: 'strasse', dx: -164, dy: 12, legs: 'sit', seat: 74, overHead: staub, arms: KNIE, yaw: .2 });
  });
  S([25, 'dem'], 'markt_d', k => { // Jule lacht. Man koennte ihr alles erzaehlen.
    k.freeze(true); const p = k.a(A(k, 'jule', [1093, 1081, 373])); k.cam([[0, p.x - 20, p.y - 370, 1.5], [k.d, p.x - 10, p.y - 400, 1.95]]);
    k.actor('jule14', { at: p, yaw: -.3, emo: 'laugh', arms: { L: [.24, .95, 'relax'], R: [.62, .18, 'grip', 0, 'front'] }, hold: { R: { p: 'markt_zuckerwatte', y: -40, s: 1.1 } } });
  });
  // ================= 26-27  Wenn ich sitze, seid ihr da =================
  S(26, 'markt_b', NB, k => {
    k.freeze(true); camS(k, [[0, 850, 428, 1.56], [k.d, 850, 405, 1.82]]); const a = k.w('aufstehe');
    opaS(k, { at: OP, yaw: .18, emo: [[0, 'neutral'], [k.w('warum'), 'touched']], look: [[0, .1, .8], [.3, .7, .5]], tilt: [[0, 3], [a, -3]] });
  });
  S([26, 'aufstehe'], 'markt_f', { ...NB, off: .72 }, k => {
    k.freeze(true); camS(k, [[0, 1085, 440, 1.36], [k.d, 1085, 432, 1.46]]);
    duNah(k, { yaw: -.25, emo: 'worried', look: [[0, -.7, -.5], [k.d, -.6, -.55]], arms: KNIE, noblink: true });
  });
  S(27, 'markt_b', { blur: 9 }, k => {
    k.freeze(true); const s = k.w('seid'); camS(k, [[0, 865, 425, 1.7], [k.d, 865, 420, 1.9]]);
    const l = k.E.active, v = l ? l.env[Math.floor((k.T - l.t0) * k.E.tl.fps_env)] || 0 : 0;
    opaS(k, { at: OP, yaw: .1, emo: [[0, 'calm'], [s - .15, 'touched']], look: [.5, .4], talk: Math.min(.34, v * .45) });
  });
  S([27, 'da'], 'markt_f', { blur: 9, off: .5 }, k => {
    k.freeze(true); camS(k, [[0, 1085, 432, 1.46], [k.d, 1085, 425, 1.58]]);
    duNah(k, { yaw: -.15, emo: [[0, 'worried'], [.35, 'touched']], look: [-.5, -.45], arms: KNIE, noblink: true, overHead: c => traene(c, (k.t - .3) / 1.15, 72, 28, 50) }); k.sfx('drip', 1.35, .25);
  });
};
