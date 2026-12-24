// Kapitel 12, Rede: dreitausend Leute hinter DU, vor DU nur der Brunnen. Kulisse e7_markt b (MA.a_*).
// Die Menge steht auf festen Plaetzen (Tabelle LEUTE, BAND), in jedem Shot gleich. Ausgelassen wird nur, wer direkt vor der Linse stuende.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 12), { Z, A } = H, { P, shape, line, rr, tube, hand, rnd, col, BUILDS, unitsTall, drawChar, Look } = T, D = Math.PI / 180, cast = require('../cast.js');
  const { createCanvas } = require('@napi-rs/canvas');
  const MIK = [-.32, 3.78, .47]; // links neben dem Mikrofon (0, 3.4), sonst steht die Kapsel vor dem Mund
  const MIKT = [.2, 3.78, .47], MIKB = [-.5, 3.78, .47]; // dasselbe fuer die Kameras a_tot (von rechts) und a_brunnen

  // ---------- eigene Requisite: Jules Hand mit drei Pflastern (Ursprung Handgelenk, Arm nach unten) ----------
  P.reg('e7b_12_hand', (c, o) => {
    const l = o.arm || 260; c.save(); c.rotate((o.neig || 0) * D);
    tube(c, [0, l], [0, l * .5], [0, 20], 58, '#6fd0c4'); shape(c, rr(-36, 2, 72, 26, 9), '#ffffff', { lw: 7, shW: 8 });
    c.translate(0, -14); c.scale(1.25, -1.25); hand(c, 'open', 0, 0, Math.PI / 2, 1, 1, cast.jule14z.skin);
    for (const [a, b, d, e] of [[14, 16, 22, 48], [-3, 20, -5, 56], [-20, 14, -30, 44]]) { const p = u => [a + (d - a) * u, b + (e - b) * u]; c.lineCap = 'butt'; for (const [u, v, w, f] of [[.2, .86, 27, '#4a2a4a'], [.28, .78, 22, '#f2c79a'], [.4, .66, 13, '#fff6e6']]) { c.beginPath(); c.moveTo(...p(u)); c.lineTo(...p(v)); c.lineWidth = w; c.strokeStyle = col(f); c.stroke(); } }
    c.restore();
  });

  // Gemaltes Band aus Koepfen wie e7_menge, aber mit eigenem, sofort ausgelesenem Zwischenbild (e7_menge wird mit Tiefenpuffer schwarz) und ohne die Gesichter der ersten Reihen
  const REST = [3, 6, 7, 10, 13, 16, 17, 19, 20, 23, 24], merk = new Map();
  const reihe = (n, b, r, reihen, saat, emo) => { const key = [n, b, r, reihen, saat, emo].join(); let q = merk.get(key); if (q) return q; const W = b * 400, Hh = 1000; q = createCanvas(Math.ceil((W + 500) * .5), Hh / 2); const x = q.getContext('2d'); x.scale(.5, .5); x.translate(W / 2 + 250, Hh - 30);
    for (let i = 0; i < n; i++) { const sp = cast['m' + REST[(saat * 5 + i * 3 + r * 4) % REST.length]], B = { ...BUILDS[sp.build || 'teen'], ...sp.dims }, s = (sp.h || B.h) * 400 / unitsTall(B); x.save(); x.translate((i - (n - 1) / 2) * W / n + (rnd(i + r * 5 + saat) - .5) * 60 + (r % 2 ? 1 : -1) * W / n * .25, 0); x.scale(s, s); drawChar(x, sp, { v2: 1, ruhig: true, dreh: (rnd(i * 3 + r + saat) - .5) * 40, kopf: 0, emo: emo || ['neutral', 'smile', 'happy', 'neutral'][i % 4], arms: 'down', legs: 'stand', noidle: true, noblink: true, freezeFace: true }, 0); x.restore(); }
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(70,50,110,${.16 + (reihen - 1 - r) * .1})`; x.fillRect(-W, -Hh, 2 * W, 2 * Hh); const d = x.getImageData(0, 0, q.width, q.height), z = createCanvas(q.width, q.height); z.getContext('2d').putImageData(d, 0, 0); merk.set(key, z); return z; };
  P.reg('e7b_12_band', (c, o, t) => { const b = o.b, W = b * 400, n = Math.round(b * 1.3); for (let r = 0; r < o.reihen; r++) { const h = o.reihen - 1 - r; c.save(); c.translate((o.schwank || 0) * Math.sin(t * 2.2 + r * 1.3), -h * (o.stufe === undefined ? 90 : o.stufe)); c.drawImage(reihe(n, b, r, o.reihen, o.saat, o.emo), -W / 2 - 250, -970, W + 500, 1000); c.restore(); } });

  // ---------- die Menge ----------
  const LEUTE = [ // [Figur, x, y, z]
    ['m1', -3.4, 4.75, .52], ['m8', -2.35, 4.85, .5], ['m12', -1.25, 4.75, .48], ['m11', 1.4, 4.8, .48], ['m4', 2.45, 4.7, .5], ['m21', 3.5, 4.85, .53],
    ['m14', -3.9, 5.7, .53], ['m5', -2.9, 5.7, .51], ['m15', -1.8, 5.75, .49], ['m2', -.7, 5.6, .48], ['m22', .4, 5.65, .47], ['m9', 1.95, 5.7, .49], ['m18', 3.0, 5.6, .51]];
  const HINTEN = [['m3', -2.25, 7.35, 0], ['m16', -4.6, 7.25, 0], ['m7', -5.8, 6.9, 0]]; // auf dem Pflaster, nur in MA.a_hinten zu sehen
  const BAND = [[0, 6.3, .5, 7.4, 1, 3], [0, 7.3, .75, 8.5, 2, 5], [-6.9, 4.7, 0, 3.8, 2, 2], [-7.6, 5.9, .1, 5, 2, 9], [-7.8, 7.0, .3, 5.4, 2, 6], [6.9, 5.2, 0, 3, 2, 4], [7.2, 6.4, .2, 4, 2, 8]];
  // zum Umlaufen in Dreiergruppen zerlegt, sonst dreht sich die Menge wie eine Pappwand
  const GRUPPEN = BAND.flatMap(([x, y, z, b, r, s], i) => { const n = Math.round(b / 2.4), w = b / n; return Array.from({ length: n }, (_, j) => [x + (j - (n - 1) / 2) * w, y, z, w, r, s + j * 2, i]); });
  const EMO = ['neutral', 'smile', 'neutral', 'happy'];
  const g01 = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, boden = (x, y) => .5 * g01((4.5 - Math.abs(x)) / .5) * g01((y - 2.5) / .5) * g01((6.9 - y) / .5);
  // o: ohne [Namen], baender [Nummern] | false, hinten, emo (i, n), sink (m), hops(t) (m), still, dreh [[t, Grad]] = die ganze Menge laeuft um DU herum
  const menge = (k, o = {}) => {
    const lauf = o.dreh, um = (x, y, t, rand = 0) => { const a = T.kf(lauf, t) * D, R = Math.hypot(x, y - 3.8), e = 1 + (Math.min(R, 3.4 + R * .17) / R - 1) * Math.min(1, Math.abs(Math.sin(a / 2)) * 1.6), X = x * e, Y = (y - 3.8) * e; /* unterwegs enger um DU, sonst laufen die Aeussersten durch die Kamera */ const u = X * Math.cos(a) - Y * Math.sin(a), v = X * Math.sin(a) + Y * Math.cos(a);
      const zu = g01((-Math.cos(a) - .75) / .2), l = u * .52 - v * .854, q = u * .854 + v * .52, weit = rand + .75, p = l > 0 && Math.abs(q) < 2 * weit ? (q < 0 ? -1 : 1) * (weit + Math.abs(q) / 2) - q : 0; /* steht die Menge vor DU, macht sie zur Kamera (Richtung .52, -.854) eine Gasse auf */
      return [u + p * .854 * zu, 3.8 + v + p * .52 * zu]; };
    const ab = o.sink ? T.kf(o.sink, k.t) : 0, h = o.hops ? o.hops(k.t) : 0, L = [];
    const daheim = () => lauf ? Math.max(0, 1 - 4 * Math.abs(Math.sin(T.kf(lauf, k.t) * D / 2))) : 1; // 1 = auf dem eigenen Platz, 0 = unterwegs; weicher Uebergang, sonst springt die Menge beim Loslaufen in der Hoehe
    const ort = (x, y, z, rand) => { if (!lauf) return [x, y, z - ab * Math.max(.3, 1 - (x / 4) ** 2) + h]; const [a, b] = um(x, y, k.t, rand); const e = boden(a, b); return [a, b, e + (z - e) * daheim()]; };
    const wende = (w, a, v) => { const ruhe = Math.atan2(3.8 - 2.2 * Math.cos(a) - w[1], 2.2 * Math.sin(a) - w[0]) / D, r = Math.atan2(w[1] - 3.8, w[0]) / D + 90 * Math.sign(v), u = g01(Math.abs(v) / 12); return ruhe + ((r - ruhe + 540) % 360 + 360) % 360 * u - 180 * u; }; // beim Loslaufen und Ankommen drehen, nicht springen
    LEUTE.concat(o.hinten ? HINTEN : []).forEach(([n, x, y, z], i) => { if ((o.ohne || []).includes(n)) return; const w = ort(x, y, z), v = lauf ? T.kf(lauf, k.t + .05) - T.kf(lauf, k.t - .05) : 0, g = Math.abs(v) > 1.5;
      const q = k.p3(...w); if (q.z < .3 || q.x < -.9 * q.ppm || q.x > 1920 + .9 * q.ppm) return; L.push({ d: q.z, f: () => A(k, n, w, lauf ? wende(w, T.kf(lauf, k.t) * D, v) : Math.atan2(1.6 - y, -x) / D, { emo: o.emo ? o.emo(i, n) : EMO[i % 4], strich: .9, phase: i * .37, noblink: !!o.still, noidle: !!o.still, ...(o.sink ? { dick: 3 } : {}), ...(lauf ? { legs: g ? 'run' : 'stand', arms: g ? 'run' : 'down', freq: 3 } : {}), ...(o.weich ? { weich: o.weich } : {}), ...(o.je ? o.je(i, n) : {}) }) }); });
    if (o.baender !== false) (lauf ? GRUPPEN : BAND.map((q, i) => [...q, i])).forEach(([x, y, z, b, r, s, i]) => { if (o.baender && !o.baender.includes(i)) return; const w = ort(x, y, z, b / 2); if (lauf) w[2] = Math.max(0, w[2]); const q = k.p3(...w); if (q.z < 1.5 || q.x + (b / 2 + .8) * q.ppm < 0 || q.x - (b / 2 + .8) * q.ppm > 1920) return; L.push({ d: q.z, f: () => k.prop('e7b_12_band', { welt: w, b, reihen: r, saat: s, emo: o.bandEmo, schwank: o.still ? 0 : 4, schatten: 0, weit: b / 2 + .8, ...(i < 2 ? { dick: .06 + (i ? 2 : 1.5) * daheim() } : {}), /* sonst schneidet die Turmwand die Baender senkrecht ab */ ...(lauf ? { stufe: 90 - 75 * Math.min(1, Math.abs(Math.sin(T.kf(lauf, k.t) * D / 2)) * 1.6) } : {}), ...(o.weich ? { weich: o.weich } : {}), ...(ab ? { dick: 3 } : {}) }) }); });
    L.sort((a, b) => b.d - a.d).forEach(q => q.f());
  };
  const du = (k, o = {}, blick = -90, welt = MIK) => H.du(k, welt, blick, { n: 'du14s', ...o });
  const KARTEN = n => ({ R: H.halt('du14s', 'e7_karten', { n, y: 14, under: false }) });
  const HK = { L: [.2, .92, 'relax'], R: [-.12, .5, 'grip', 0, 'front', undefined, .55] };           // eine Hand haelt die Karten
  const REDE = (a, b) => ({ L: [a, b, 'open'], R: HK.R });                  // die andere redet mit
  const takt = t => Math.abs(Math.sin(t * 7.5)) * .045;

  // Buehne, die nachgibt (nur MA.a_tot): Bretter und Stoffbahn neu gemalt, Mitte s Meter tiefer; danach das Mikrofon
  const mix = (a, b, u) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(',') + ')';
  const buehne = (k, s) => k.draw(c => { const zz = x => .55 - (.08 + s) * (1 - (x / 4) ** 2), n = 32, X = i => -4 + 8 * i / n, flaeche = (p, f, st) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y)); c.closePath(); c.fillStyle = f; c.fill(); c.lineWidth = 1.2; c.strokeStyle = st || f; c.stroke(); };
    for (let j = 13; j >= 0; j--) for (let i = 0; i < n; i++) { const y0 = 3 + j * 3.4 / 14, y1 = y0 + 3.4 / 14, a = X(i), b = X(i + 1), u = Math.sin((i + .5) / n * Math.PI * .8); flaeche([k.p3(a, y0, zz(a)), k.p3(b, y0, zz(b)), k.p3(b, y1, zz(b)), k.p3(a, y1, zz(a))], mix([112, 62, 41], [158, 88, 54], u * (.85 + .15 * (j % 3) / 2))); }
    c.strokeStyle = 'rgba(45,20,20,.45)'; c.lineWidth = 1.6; for (let j = 0; j < 14; j++) { c.beginPath(); for (let i = 0; i <= n; i++) { const q = k.p3(X(i), 3 + j * 3.4 / 14, zz(X(i))); i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); } c.stroke(); }
    for (let i = 0; i < 20; i++) { const a = -4 + i * .4, b = a + .4; flaeche([k.p3(a, 2.98, zz(a) - .07), k.p3(b, 2.98, zz(b) - .07), k.p3(b, 2.98, .02), k.p3(a, 2.98, .02)], i % 2 ? 'rgb(112,81,78)' : 'rgb(97,27,22)'); }
    for (let i = 0; i < n; i++) { const a = X(i), b = X(i + 1); flaeche([k.p3(a, 2.98, zz(a)), k.p3(b, 2.98, zz(b)), k.p3(b, 2.98, zz(b) - .07), k.p3(a, 2.98, zz(a) - .07)], 'rgb(96,52,36)'); } });
  const mikro = (k, s) => k.draw(c => { const p = z => k.p3(0, 3.4, z - s), a = p(.47), b = p(1.62), d = p(1.74), m = a.ppm; c.fillStyle = '#23263c'; c.beginPath(); c.ellipse(a.x, a.y, .15 * m, .05 * m, 0, 0, 7); c.fill(); line(c, [[a.x, a.y], [b.x, b.y]], .035 * m, '#8a8494'); line(c, [[b.x, b.y], [d.x, d.y]], .07 * m, '#2b2f4a'); c.fillStyle = '#6d7386'; c.beginPath(); c.arc(d.x, d.y, .06 * m, 0, 7); c.fill(); });
  // Abendschatten ueber allem hinter DU: vor DU aufrufen, dann steht DU allein im Licht
  const allein = (k, a, r, w = MIK) => { if (Array.isArray(a)) a = T.kf(a, k.t); if (a < .01) return; const p = k.p3(w[0], w[1], w[2] + .9), f = k.p3(...w); k.draw(c => { const q = c.createRadialGradient(p.x, p.y, r * .25, p.x, p.y, r); q.addColorStop(0, `rgba(18,10,48,${a * .72})`); q.addColorStop(1, `rgba(18,10,48,${a})`); c.fillStyle = q; c.fillRect(-300, -300, 2520, 1680); c.fillStyle = `rgba(255,214,150,${a * .5})`; c.beginPath(); c.ellipse(f.x, f.y, .8 * f.ppm, .2 * f.ppm, 0, 0, 7); c.fill(); }); };
  const JULE = [-3.5, 7.1, 0], VORN = ['m8', 'm12', 'm1', 'm15'], FREI = [...VORN, 'm5', 'm14'];   // wer in MA.a_hinten direkt vor der Linse stuende
  const HOCH = a => ({ L: [.62, -.8, a], R: [.2, .92, 'relax'] });
  const seit = (x, y, h, v) => [x, y, h, 0, 'front', undefined, v], KASTEN = { breit: { L: seit(.26, .3, 'open', .9), R: seit(.26, .3, 'open', .9) }, hoch: { L: seit(.12, .02, 'relax', .8), R: seit(.12, .55, 'open', .8) } }; // misst einen Kasten ab: so breit, so hoch

  // 1
  Z(1, 'MA.a_tot', k => { menge(k); allein(k, .2, 620, MIKT); du(k, { emo: 'smile', arms: HK, hold: KARTEN(8) }, -90, MIKT); }, { mood: 'gross', weg: [0, .3, 'lin'], cam: [[0, 960, 540, 1], [1.05, 960, 540, 1], [2.13, 1152, 600, 1.25, 'io']] });
  Z([1, 'deine'], 'MA.a_rede', k => { menge(k); du(k, { arms: HK, hold: KARTEN(8), emo: 'happy', noblink: true }); }, { weg: [0, .3, 'lin'], scharf: [3.3, 7] });
  Z([1, 'Vor'], 'MA.a_ueber', k => { du(k, { arms: HK, weich: 2 }); }, { weg: [0, .5, 'lin'] });
  // 2
  Z(2, 'MA.a_brunnen', k => { menge(k); du(k, { emo: 'smile', noblink: true, arms: HK, hold: KARTEN(8) }, -90, MIKB); }, { weg: [0, .6, 'lin'] });
  Z([2, 'Bühne'], 'MA.a_tot', k => { const f = [[.35, 0], [.7, .24, 'in'], [.85, .17], [1.05, .22]], s = T.kf(f, k.t); k.sfx('creak', .35, .45); buehne(k, s); menge(k, { sink: f }); allein(k, .2, 620, MIKT); du(k, { emo: 'smile', arms: HK, hold: KARTEN(8), dick: 3 }, -90, [MIKT[0], MIKT[1], MIKT[2] - s]); mikro(k, s); }, { weg: .5, cam: [1152, 620, 1.25] });
  // 3
  Z(3, 'MA.a_rede', k => { menge(k); du(k, { emo: 'smile', talk: k.t < .1 ? 0 : .15 + .75 * Math.abs(Math.sin(k.t * 9) * Math.sin(k.t * 3.7 + 1)), arms: [[0, HK], [.4, REDE(.62, .3)], [1.2, REDE(.5, .5)]], hold: KARTEN(4) }); }, { weg: [.3, .6, 'lin'], scharf: [3.3, 7] });
  Z([3, 'Der'], 'MA.a_brunnen', k => { k.sfx('drip', .4, .4); menge(k); du(k, { arms: HK, hold: KARTEN(1) }, -90, MIKB); }, { mood: 'pause', weg: .1, scharf: [4, 5], cam: [560, 620, 1.2] });
  // 4
  Z(4, 'MA.a_rede', k => { menge(k); du(k, { emo: 'happy', noblink: true, arms: [[0, HK], [.5, REDE(.62, .3)]], hold: KARTEN(1) }); }, { weg: [.5, .9, 'lin'], scharf: [3.3, 7] });
  Z([4, 'schreib'], 'MA.a_ueber', k => { du(k, { arms: [[0, HK], [.25, { L: [.9, .15, 'open'], R: [.9, .15, 'open'] }]], weich: 2 }); }, { weg: .4 });
  // 5
  const arm = (k, z) => k.prop('e7b_12_hand', { welt: [JULE[0], JULE[1], 0], hoch: z, s: 1.05, schatten: 0, arm: z.map(([t, h, e]) => [t, (h - 1) * 400, e || 'io']) });
  Z(5, 'MA.a_hinten', k => { menge(k, { hinten: 1, baender: false, ohne: VORN }); arm(k, [[.5, 1.2], [1.05, 1.95, 'out'], [1.35, 1.88]]); }, { weg: [0, .3, 'lin'] });
  Z([5, 'Drei'], 'MA.a_hinten', k => { menge(k, { hinten: 1, baender: false, ohne: FREI }); k.screen(c => { c.translate(990, 690 + Math.sin(k.t * 2) * 5); c.rotate(-.05); c.scale(5.6, 5.6); const v = Look.strich; Look.strich = .5; P.draw(c, 'e7b_12_hand', {}, k.t); Look.strich = v; }); }, { weg: .4, scharf: [.5, 11] });
  // 6
  Z(6, 'MA.a_hinten', k => { menge(k, { hinten: 1, baender: false, ohne: FREI }); H.jule(k, JULE, -60, { emo: 'smile', noblink: true, arms: [[0, HOCH('open')], [.9, 'down']] }); }, { weg: [.5, 1, 'lin'], cam: [960, 640, 1.15] });
  Z(6, 'MA.a_rede', k => { menge(k, { still: 1, emo: () => 'surprised', bandEmo: 'surprised' }); du(k, { emo: 'surprised', noblink: true, noidle: true, arms: HK, hold: KARTEN(1) }); }, { off: 1.9, mood: 'keine', weg: .9, scharf: [3.3, 7], cam: [[0, 960, 540, 1], [1.17, 914, 520, 1.05, 'lin']] });
  // 7
  const FEDER = Array.from({ length: 55 }, (_, i) => [i / 30, .1 - .1 * Math.cos(i / 30 * 15), 'lin']); // die Buehne federt im Takt des Lachens, 20 cm
  Z(7, 'MA.a_rede', k => { k.sfx('laugh', .3, .25); menge(k, { emo: (i, n) => n === 'm12' ? [[0, 'surprised'], [.25, 'laugh']] : 'surprised', bandEmo: 'surprised' }); du(k, { emo: 'surprised', noblink: true, arms: HK, hold: KARTEN(1) }); }, { weg: .9, scharf: [6, 3], cam: [[0, 914, 520, 1.05], [1.6, 890, 510, 1.09, 'lin']] });
  Z([7, 'Dann'], 'MA.a_tot', k => { for (const t of [.05, .5, 1]) k.sfx('laugh', t, .5); const f = FEDER, s = T.kf(f, k.t); buehne(k, s); menge(k, { emo: () => 'laugh', bandEmo: 'laugh', sink: f }); allein(k, .2, 620, MIKT); du(k, { emo: 'happy', arms: HK, hold: KARTEN(1), dick: 3 }, -90, [MIKT[0], MIKT[1], MIKT[2] - s]); mikro(k, s); }, { weg: [.4, 1, 'lin'], cam: [1152, 620, 1.25] });
  // 8
  Z(8, 'MA.a_hinten', k => { k.sfx('laugh', 0, .5); menge(k, { hinten: 1, baender: false, emo: () => 'laugh', bandEmo: 'laugh', hops: takt, ohne: FREI }); H.jule(k, JULE, -60, { noblink: true, arms: [[0, KASTEN.breit], [.5, KASTEN.hoch], [1.0, HOCH('open')]] }); }, { cam: [960, 640, 1.15], weg: [.3, .7, 'lin'] });
  // 9
  // Jule hat sich bis hinter die Reihen auf die Buehne (.5) vorgearbeitet: Handgelenk 2 m ueber den Brettern, Zehenspitzen
  Z(9, 'MA.a_rede', k => { k.sfx('laugh', 0, .4); menge(k, { emo: () => 'laugh', bandEmo: 'laugh', hops: takt }); k.prop('e7b_12_hand', { welt: [-.35, 6.15, 0], hoch: 2.5 + .07 * Math.abs(Math.sin(k.t * 5)), s: 1.35, arm: 400, neig: Math.sin(k.t * 5) * 6, schatten: 0 }); du(k, { emo: 'joy', noblink: true, arms: HK, hold: KARTEN(1) }); }, { weg: [.9, 1, 'lin'], scharf: [6, 2] });
  // 10
  const RUND = [[.35, 0], [1.25, 180, 'io'], [1.5, 180], [2.3, 360, 'io']], RDU = [[.15, -90], [.8, 90], [1.45, 90], [2.05, 270]];
  Z(10, 'MA.a_tot', k => { k.sfx('rumble', .35, .5); menge(k, { dreh: RUND, hops: t => t > .4 && t < 2.25 ? Math.abs(Math.sin(t * 14)) * .06 : 0 }); du(k, { noblink: true, arms: HK, hold: KARTEN(1) }, RDU, MIKT); }, { weg: [0, .5, 'lin'], cam: [1090, 600, 1.12] });
  Z([10, 'Vor'], 'MA.a_ueber', k => { k.sfx('drip', 1.5, .4); du(k, { weich: 2 }); }, { weg: [.4, 1, 'lin'] });
  // 11
  Z(11, 'MA.a_brunnen', k => { menge(k, { still: 1, emo: () => 'neutral', bandEmo: 'neutral', weich: 1.5 }); allein(k, [[.05, 0], [.45, .84, 'io']], 700, MIKB); du(k, { arms: HK, hold: KARTEN(1) }, -90, MIKB); }, { mood: 'traurig', weg: [.6, .9, 'lin'], cam: [960, 660, 1.2] });
  Z([11, 'Man'], 'MA.a_rede', k => { const t = k.w('schluckst'); k.sfx('sip', t, .3); menge(k, { still: 1, emo: () => 'neutral', bandEmo: 'neutral', weich: 5 }); allein(k, .84, 1000); du(k, { noblink: true, arms: HK, hold: KARTEN(1), pitch: [[t, 0], [t + .18, .3], [t + .5, 0]], emo: [[0, 'neutral'], [t, 'worried']] }); }, { weg: [.6, 1, 'lin'], scharf: [3.3, 9] });
};
