// Folge 6, Kapitel 16 bahnsteig: Donnerstag 21:58. DU sitzt am leeren Bahnsteig, Matti ruft heimlich unter der Decke an. Klack.
module.exports = (S, T) => {
  const H = require('./_h')(S, T), { Z, A } = H, { P, shape, line, smooth, rr, ell, shade, col, clamp } = T;
  const U = [.18, .93, 'relax'], TINT = '#b0b5e8';

  // Handy ganz vorn: Name Mama, gruener Knopf, der Daumen schwebt darueber
  P.reg('e6c_anruf', (c, o) => {
    shape(c, rr(-150, -270, 300, 560, 44), '#33344e', { lw: 11, shW: 26 }); shape(c, rr(-126, -236, 252, 480, 22), '#bfe6ff', { lw: 7, sh: false });
    H.tx(c, 'Mama', 0, -150, 78, '#2a1468'); shape(c, ell(0, -20, 62), '#1f7f8c', { lw: 7, sh: false }); shape(c, ell(0, -38, 22), '#f0c09c', { lw: 5, sh: false }); shape(c, smooth([[-42, 24], [-26, -8], [26, -8], [42, 24], [0, 36]]), '#f0b6b0', { lw: 5, sh: false });
    shape(c, ell(0, 142, 54), '#5cc08a', { lw: 8, shW: 10 }); line(c, [[-20, 128], [-14, 150], [4, 164], [22, 158]], 13, '#ffffff');
    const f = H.C.du13s.top, d = o.d; // DUs Arm kommt von links, der Daumen liegt quer ueber dem Handy
    T.tube(c, [-532, 60], [-452, 344], [-262, 268], 118, f); c.save(); c.translate(-256, 264); c.rotate(-.48); shape(c, rr(-22, -74, 46, 148, 16), shade(f, -.14), { lw: 10, shW: 14 }); c.restore();
    shape(c, smooth([[-236, 200], [-170, 176], [-118, 196], [-104, 250], [-118, 306], [-170, 330], [-226, 316]]), o.haut, { lw: 11, shW: 22 });
    shape(c, smooth([[-216, 196], [-180, 160 + d * .4], [-146, 126 + d], [-102, 126 + d], [-87, 150 + d], [-104, 172 + d], [-146, 188 + d * .8], [-150, 234], [-200, 250]]), o.haut, { lw: 11, shW: 20 }); line(c, [[-108, 134 + d], [-97, 149 + d], [-108, 163 + d]], 6, shade(o.haut, .35)); });

  P.reg('e6c_uhr', c => { P.draw(c, 'e6_bahnhofsuhr', { arm: 0, h: 22, m: 0 }, 0); line(c, [[0, 24], [0, -127]], 19); shape(c, ell(0, 0, 12), '#ffd23e', { lw: 4, sh: false }); }); // 22:00, beide Zeiger dunkel

  // ---------- DU auf der Bank ----------
  const RUH = [.06, .66, 'relax', 0, 'front', undefined, .4], OHR = [.42, -.6, 'grip', 0, 'front', undefined, -.1];
  const HL = (k, o = {}) => ({ p: 'e6_handy', y: -16, s: .72, hinten: 1, under: true, leuchtet: .15 + .8 * H.stimme(k, 'MATTI'), ...o });
  const BANK = [0, -.17, 0], du = (k, blick, o = {}) => H.sitzt(k, 'du13s', BANK, blick, { z: .45, noblink: true, talk: .55 * H.stimme(k, 'DU'), arms: { L: RUH, R: RUH }, ...o });
  const tel = (k, blick, o = {}) => du(k, blick, { arms: { L: OHR, R: RUH }, hold: { L: HL(k, { x: -4, rot: -8 }) }, ...o });
  const tel2 = (k, blick, o = {}) => tel(k, blick, { arms: { L: [.46, -.62, 'grip', 0, 'front', undefined, 0], R: [.14, .82, 'relax', 0, 'front', undefined, .3] }, ...o }); // Kamera nah: dasselbe Ohr, im Bild links
  const kuchen = k => k.prop('e6_kuchen', { welt: [.68, -.02, .45], s: .8, schatten: .5 });

  // ---------- Matti unter der Decke: ein Zelt aus der Bettdecke (dunkelblau, orange Striche) ----------
  const D = '#2f78ab', MO = [.95, -.6, 'grip', 0, 'front', undefined, 0];
  const zelt = (k, o = {}) => { const { p = [-1.3, 1.95, .6], blick = -48, a = .16, saum, ...q } = o;
    const r = A(k, 'mattiz', p, blick, { legs: 'sitfloor', noblink: true, schatten: .4, talk: .55 * H.stimme(k, 'MATTI'), arms: { L: [.02, .6, 'relax', 0, 'front', undefined, .4], R: MO }, hold: { R: HL(k, { leuchtet: .7, rot: 8, x: 6, s: .62 }) },
      behind: (c, i) => { const [x, y] = i.hip, h = -(i.B.th + i.B.hr * 2 + 50); shape(c, smooth([[x - 250, y + 62], [x - 244, y - 90], [x - 222, y + h * .72], [x - 120, y + h - 14], [x + 20, y + h - 30], [x + 150, y + h + 2], [x + 226, y + h * .68], [x + 246, y - 80], [x + 252, y + 62]]), shade(D, -.4), { lw: 11, shW: 40 }); },
      front: (c, i) => { const [x, y] = i.hip, h = -(i.B.th + i.B.hr * 2 + 50);
        for (const d of [-1, 1]) { shape(c, smooth([[x + d * 268, y + 66], [x + d * 256, y - 90], [x + d * 234, y + h * .72], [x + d * 128, y + h - 14], [x, y + h - 34], [x + d * 96, y + h + 22], [x + d * 190, y + h * .7], [x + d * 182, y - 120], [x + d * 70, y - 24], [x + d * 40, y + 70]]), D, { lw: 11, shW: 24 }); for (const [u, v, w] of [[218, -60, .2], [212, h * .45, .1], [160, h * .93, 1.0]]) { c.save(); c.translate(x + d * u, y + v); c.rotate(d * w); c.fillStyle = col('#ffa53a'); c.fillRect(-15, -5, 30, 11); c.restore(); } }
        shape(c, smooth([[x - 190, y + 70], [x - 140, y - 14], [x, y - 38], [x + 140, y - 14], [x + 190, y + 70]]), shade(D, .1), { lw: 10, shW: 20 }); for (const [u, v] of [[-86, 12], [10, 30], [96, 8]]) { c.fillStyle = col('#ffa53a'); c.fillRect(x + u - 15, y + v, 30, 11); }
        if (saum) { c.save(); c.translate(x + 40, y + 92); c.scale(.8, .8); P.draw(c, 'e6_stiefel', { vorn: 1 }, 0); c.restore(); shape(c, smooth([[x - 300, y + 60], [x - 268, y + 26], [x - 170, y + 2], [x - 60, y - 34], [x + 60, y - 34], [x + 170, y + 2], [x + 268, y + 26], [x + 300, y + 60], [x + 200, y + 72], [x + 50, y + 60], [x - 120, y + 74], [x - 220, y + 68]]), shade(D, .1), { lw: 10, shW: 16, hi: false }); for (const [u, v] of [[-190, 30], [-70, 10], [60, 4], [190, 32]]) { c.fillStyle = col('#ffa53a'); c.fillRect(x + u - 15, y + v, 30, 11); } } },
      ...q });
    k.fx('glow', { x: r.head[0] + r.r * .75, y: r.head[1] + r.r * .2, r: r.r * 2, rgb: '190,225,255', a }); return r; };

  // Nachtfalter an der einzigen Lampe: im stehenden Bild bewegt sich nur er
  const falter = k => k.draw(c => { const t = k.t, p = k.p3(.3 + Math.sin(t * 2.3) * .34, -.25, 3.02 + Math.sin(t * 3.7) * .16), f = Math.abs(Math.sin(t * 26)); c.fillStyle = '#fff6e0'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(p.x + s * 4 * f, p.y - 2, 5 * f + 1.5, 5, s * .5, 0, 7); c.fill(); } });
  // 1 Bahnsteig
  Z(1, 'bahnhof_n_tot', k => { H.uhr(k, '21:58', .25); du(k, -90, { look: [0, .5], pitch: .3 }); kuchen(k); falter(k); k.sfx('wind', 0, .3); }, { mood: 'traurig' });
  Z([1, '=ein'], 'bahnhof_n_tot', k => { du(k, -90, { look: [0, .5], pitch: .3 }); kuchen(k); falter(k); k.sfx('tick', .3, .4); k.sfx('tick', 1.3, .4); }, { cam: [[0, 1060, 470, 1.2], [1.7, 1050, 480, 1.27, 'lin']] });
  Z([1, 'Seit'], 'bahnhof_n_nah', k => { const w = k.w('schon') || 2; du(k, -98, { arms: { L: RUH, R: [-.05, .42, 'grip', 0, 'front', undefined, .7] }, hold: { R: { p: 'e6_kuchen', y: -8, s: .8, under: false } }, noblink: k.t > 2.2, pitch: [[0, .4], [w, .4], [w + .4, 0]], look: k.t < w ? [.1, .7] : [-.8, .1], kopf: [[0, 14], [w, 14], [w + .5, -14]] }); }, { weg: 0, cam: [[0, 960, 540, 1], [3.7, 925, 520, 1.09, 'lin']] });
  Z([1, 'Angerufen'], 'bahnhof_n_prof', k => { kuchen(k); du(k, -90, { look: [.6, .8], pitch: .45, arms: { L: [.1, 1, 'relax'], R: [.1, 1, 'relax'] } }); H.gross(k, 'e6c_anruf', { x: 1665, y: 660, s: 1.1, rot: 5, pop: 0, haut: H.C.du13s.skin, d: [[0, -34], [.5, -4], [1.0, -20], [1.5, -30]] }); }, { cam: [1080, 395, 1.2] });
  Z([1, '=Du'], 'bahnhof_n_prof', k => { kuchen(k); du(k, -90, { kopf: [[0, -4], [.35, -4], [1.1, -42]], look: [-.9, -.05] }); });
  // 2 Das Handy klingelt
  Z(2, 'bahnhof_n_nah', k => { const u = k.t < .4 ? 0 : 1, r = du(k, -98, { kopf: 14, arms: { L: RUH, R: [.05, .4, 'grip', 0, 'front', undefined, .8] }, hold: { R: HL(k, { hinten: 0, brummt: 1, leuchtet: 1, y: -30, rot: -6 }) }, look: u ? [-.1, .8] : [.4, 0], pitch: [[0, 0], [.35, 0], [.7, .45]] }); kuchen(k); if (k.t > .25) k.fx('glow', { x: r.head[0], y: r.head[1] + r.r, r: r.r * 2, rgb: '190,225,255', a: .2 }); k.sfx('ding', .25, .6); }, { weg: 0, cam: [[0, 930, 530, 1.04], [1.5, 915, 520, 1.1, 'lin']] });
  Z([2, 'Matti'], 'zimmer_ma_bett', k => { zelt(k, { saum: 1, p: [-1.56, 1.84, .6], tiefe: -.35, s: .88, look: [.3, .1], blick: -40 }); }, { tint: TINT });
  // 3 Wo bist du?
  Z(3, 'zimmer_ma_bett', k => { zelt(k, { p: [-.84, .74, .3], blick: -34, look: [.3, -.1] }); }, { tint: TINT, weg: [.25, .5, 'lin'], scharf: [1.9, 5] });
  Z(4, 'bahnhof_n_nah', k => { tel2(k, -82, { kopf: 14, lean: [[0, 8], [.4, 0]], look: [.2, 0] }); kuchen(k); }, { weg: 1, cam: [[0, 960, 540, 1], [1, 950, 535, 1.03, 'lin']] });
  Z(5, 'zimmer_ma_bett', k => { zelt(k, { p: [-.72, .66, .3], blick: -72, look: [.4, -.3], emo: 'smile' }); }, { tint: TINT, weg: [.75, .5, 'lin'], scharf: [1.8, 6] });
  Z(6, 'bahnhof_n_prof', k => { kuchen(k); tel(k, -90, { kopf: -14, look: [.2, .5], pitch: .3 }); });
  // 7 Ist es knapp? Daumen und Zeigefinger, obwohl es keiner sieht
  Z(7, 'zimmer_ma_bett', k => { zelt(k, { p: [-.86, .74, .34], blick: -50, look: [-.35, .25], emo: 'deadpan', arms: { L: [.5, .0, 'fist', 0, 'front', undefined, .5], R: MO }, hold: { L: { p: 'e6_fingerspalt', under: false }, R: HL(k, { leuchtet: .7, rot: 8, x: 6, s: .62 }) } }); }, { tint: TINT, weg: .5, scharf: [2, 5], cam: [[0, 900, 500, 1.04], [1.2, 900, 495, 1.09, 'lin']] });
  Z(8, 'bahnhof_n_nah', k => { tel2(k, -82, { kopf: [[0, 14], [.2, 2], [.42, 26], [.64, 8], [.85, 14]], look: [0, .4], pitch: .2 }); kuchen(k); }, { weg: 1, cam: [[0, 980, 470, 1.18], [1.5, 975, 468, 1.21, 'lin']] });
  // 9 Er liegt jetzt, das Handy lehnt am Kissen
  Z(9, 'zimmer_ma_bett', k => { const r = H.schlaeft(k, 'mattiz', { emo: 'neutral', mund: .55 * H.stimme(k, 'MATTI'), f: D, dreh: 10 }); k.prop('e6_handy', { at: [r.head[0] + r.r * .5, r.head[1] - r.r * .98, r.ppm], rot: 80, s: .6, hinten: 1, leuchtet: .6 }); }, { tint: TINT, weg: [.2, .5, 'lin'], cam: [700, 500, 1.2] });
  Z(10, 'bahnhof_n_prof', k => { const z = k.w('Zu'), b = k.t > z + .1; kuchen(k); tel(k, -90, { kopf: [[0, -30], [z, -30], [z + .5, -8]], look: b ? [.4, .8] : [-.4, 0], pitch: [[0, 0], [z, 0], [z + .5, .4]] }); }, { cam: [760, 450, 1.15] });
  Z(11, 'zimmer_ma_bett', k => { zelt(k, { p: [-.6, .5, .22], blick: -44, look: [.1, .15], a: .12 }); }, { tint: TINT, weg: .5, scharf: [1.5, 7], cam: [[0, 960, 540, 1], [2.1, 950, 535, 1.05, 'lin']] });
  Z(12, 'bahnhof_n_nah', k => { tel2(k, -82, { kopf: 14, look: [0, 1], pitch: .5, talk: .55 * H.stimme(k, 'DU') }); kuchen(k); }, { mood: 'keine', weg: 1, scharf: [2.4, 5], cam: [[0, 890, 352, 1.33], [1.6, 888, 352, 1.4, 'lin']] });
  // Klack: kurz vorher noch gruen
  Z(13, 'flur_a_schloss', k => { H.uhr(k, '22:00', .06, 'rechts'); H.klack(k, k.w('Klack')); }, { off: -.24 });
  Z(14, 'bahnhof_n_tot', k => { k.prop('e6c_uhr', { welt: 'uhr', s: .84, schatten: 0, tiefe: -.3 }); tel(k, -90, { look: [0, .3] }); kuchen(k); falter(k); const f = [1.55, 1.75, 2.3, 2.44]; if ((k.t > f[0] && k.t < f[1]) || (k.t > f[2] && k.t < f[3])) k.screen(c => { c.fillStyle = 'rgba(12,14,46,.5)'; c.fillRect(0, 0, 1920, 1080); }); for (const n of [1, 2, 3]) k.sfx('tock', k.w('Tut', n), .3); });
};
