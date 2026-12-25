// Kapitel 15 - Zwei. DUs letzter Schatten: huepft, rennt, bueckt sich, Ente, dreht sich um. Dann ist er weg, und nur bei DU.
// Schattenfolge, Zaunballons und Publikum liegen in _teil_c.js (Kapitel 20 und Teil D benutzen sie auch).
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 15), C = require('./_teil_c')(H), { Z, PL, F } = H, { P, rnd, ell, shape } = T, FW = PL.FW;
  const JV = [-15.75, 6.35], JZ = [-15.0, 7.3], DZ = [-14.1, 6.35], WIESENSONNE = [.288, .646, -.707] /* zaunnah: Licht etwas gedreht, damit der blaue Schatten ganz auf dem Gras liegt statt auf den Latten */, DUNKEL = '#c6cdee', PTON = { ton: 'rgb(205,211,240)', licht: [-.03, -.02, '#dff3ff', .6] };
  const berg = (k, x, y, z = .4, o = {}) => k.prop('e9_ballonberg', { welt: [x, y, z], breit: .9, kontakt: 0, ...o });
  const uhr0 = (k, m = 60, o = {}) => H.uhr(k, m, o), kirchuhr = (k, h, m) => C.turm(k, h, m, .9);
  // Mund einer schon gezeichneten Figur (Bildpunkte), volle Backen
  const mund = r => { const d = ((r.dreh === undefined ? r.o.dreh || 0 : r.dreh)) * Math.PI / 180; return [r.head[0] + Math.sin(d) * r.r * .72, r.head[1] + r.r * .5]; };
  const volk = (k, o = {}) => { H.menge(k, [-11.5, -3.4], 13, { schatten: 1, reihen: 3 }); C.publikum(k, { seiten: ['links'], ...o }); };
  // Ein Ballon wird aufgepustet (t0 .. t0 + .7) und schwebt dann zur hellen Tuer hinaus
  const flug = (k, t0, f, i) => { if (k.t < t0) return; k.prop('e9_ballon', { welt: [[0, -1.15, .35, 1.5], [t0, -1.15, .35, 1.5], [t0 + .7, -2.0, -.2, 1.35, 'in'], [t0 + 1.5, -3.6, -.75, 1.75, 'lin'], [t0 + 2.3, -5.4, -1.2, 2.6, 'lin']], f, faden: 40, rot: Math.sin(k.t * 4 + i) * 6, schatten: 0, s: 1.15 }); };
  const pusten = (k, r, t0, f, dauer = .75) => { const u = (k.t - t0) / dauer; if (u < 0 || u > 1) return; const [x, y] = mund(r), z = r.ppm / 400 * 1.15; k.draw((c, t) => { c.save(); c.translate(x, y); c.rotate(-1.9); c.scale(z, z); P.draw(c, 'e9_ballon', { pust: Math.min(1, u * 1.15), f }, t); c.restore(); }); };

  // Medizinball: dunkles Leder mit Naehten und Gewicht. Papa pustet ihn auf: gespitzter Mund, dicke Backen, Ball an den Lippen (nach der Figur aufrufen)
  P.reg('c15_medizinball', (c, o) => { const R = 74; shape(c, ell(0, 0, R), '#7d4526', { lw: 9, shW: 30 }); c.save(); c.beginPath(); ell(0, 0, R - 4)(c); c.clip(); for (const y of [-30, 30]) { c.beginPath(); c.moveTo(-R, y); c.quadraticCurveTo(0, y * 1.7, R, y); c.lineWidth = 6; c.strokeStyle = '#4e2814'; c.stroke(); } for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 22, -50); c.lineTo(i * 22, -38); c.moveTo(i * 22, 38); c.lineTo(i * 22, 50); c.lineWidth = 4; c.strokeStyle = '#d9b27a'; c.stroke(); } c.fillStyle = '#f2dcae'; c.font = '40px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('3 KG', 0, 2); if (o.dunkel) { c.fillStyle = 'rgba(34,32,84,.36)'; c.fillRect(-R, -R, 2 * R, 2 * R); } c.restore(); });
  const HAUT = '#8c6d66';
  const blasen = (k, r, u) => { if (u <= .02) return; const R0 = r.r, x = mund(r)[0], y = mund(r)[1] + R0 * .16, t = k.t, v = u * (1 + .07 * Math.sin(t * 15)); k.draw(c => { const lw = Math.max(5, R0 * .05); for (const d of [-1, 1]) { const X = x + d * R0 * (.32 + .1 * v) + R0 * .06, Y = y - R0 * .02; c.beginPath(); c.ellipse(X, Y, R0 * .27 * v, R0 * .25 * v, 0, 0, 7); c.fillStyle = T.col(HAUT); c.fill(); c.beginPath(); c.ellipse(X, Y, R0 * .27 * v, R0 * .25 * v, 0, d < 0 ? 1.2 : -.36, d < 0 ? 3.5 : 1.94); c.lineWidth = lw; c.lineCap = 'round'; c.strokeStyle = T.col(T.INK); c.stroke(); } /* Umriss nur aussen und unten, sonst sehen die Backen aus wie eine zweite Brille */ shape(c, ell(x, y + R0 * .02, R0 * .1, R0 * .1), '#96605c', { lw, sh: false }); c.save(); c.translate(x - R0 * .2, y + R0 * .66); const z = r.ppm / 400 * 1.12; c.scale(z, z); P.draw(c, 'c15_medizinball', { dunkel: 1 }, t); c.restore(); }); };

  // 1 Feuerwehrtag
  Z(1, 'FW.volk', k => { k.sfx('applause', .1, .18); volk(k, { arms: 'down', je: i => i % 4 === 1 ? { arms: 'waveN', emo: 'happy' } : i % 4 === 3 ? { emo: 'smile' } : {} }); }, { mood: 'froehlich', weg: [0, .45, 'lin'] });
  const papadreh = -112;
  Z([1, 'Umkleide'], 'UM.d_ballons', k => { const a = .1, b = 1.2; k.sfx('balloon', a, .3); k.sfx('balloon', b, .3);
    flug(k, -.55, C.BALLONF[1], 0); flug(k, a + .75, C.BALLONF[0], 1);
    const r = H.papa(k, [-.6, .7, 0], papadreh, { ...PTON, emo: 'think', pitch: -.1, look: [0, -.2], arms: { L: F(.05, -.02, .55), R: F(-.05, .02, .6) }, talk: false, lean: [[0, -3], [a + .6, 4], [b, -3], [b + .7, 4]] }); pusten(k, r, a, C.BALLONF[0]); pusten(k, r, b, C.BALLONF[2]); }, { weg: [0, .5, 'lin'], tint: DUNKEL });
  const MBALL = [.25, .72, .47];
  const ballhand = { R: H.halt('papa', 'c15_medizinball', { x: -34, y: 14, s: 1.12 }) };
  Z([1, 'Dunkeln'], 'UM.d_ballons', k => { const g = k.d * .42, p = g + .45; k.sfx('streng', p, .14); const greif = { L: [.18, .9, 'relax'], R: [.75, .42, 'open', 0, 'front', undefined, .1] };
    if (k.t < g) k.prop('c15_medizinball', { welt: [MBALL[0], MBALL[1], MBALL[2] + .19], schatten: 0 });
    const u = Math.max(0, Math.min(1, (k.t - p) / .2)), r = H.papa(k, [-.6, .7, 0], -70, { ...PTON, emo: [[0, 'neutral'], [p, 'think']], look: [[0, 0, -.1], [.25, .9, .1], [g, 0, 0], [p, -.1, .3]], talk: false, noblink: true, arms: [[0, 'down'], [.12, greif], [g, H.BEIDE(.02, .62)]], hold: [[0, null], [g, u > 0 ? null : ballhand]] }); blasen(k, r, u); }, { weg: [.5, .7, 'lin'], tint: DUNKEL, cam: [960, 420, 1.2] });
  Z(2, 'UM.d_ballons', k => { const e = k.le(2) + .04; k.sfx('streng', e + .05, .12); const u = Math.max(0, Math.min(1, (k.t - e) / .16)); const r = H.papa(k, [-.6, .7, 0], -78, { ...PTON, emo: [[0, 'smug'], [e, 'think']], look: [[0, 0, 0], [e, -.1, .3]], kopf: 14, arms: [[0, H.BEIDE(.3, .62)], [e - .1, H.BEIDE(.02, .62)]], hold: u > 0 ? {} : ballhand, noblink: true }); blasen(k, r, u); }, { weg: [.7, .75, 'lin'], tint: DUNKEL, cam: [1000, 330, 1.2] });

  // 3 Der Berg: vom Boden (und vom Schatten) ist nichts zu sehen
  Z(3, 'FW.kabine', k => { kirchuhr(k, 13, 55); berg(k, -15.9, 10.1, .4, { n: 34, b: 2.6 }); H.du(k, [-16.2, 9.5], -100, { emo: 'tired', arms: H.BEIDE(.4, .6), talk: false }); berg(k, -16.2, 9.42, .6, { n: 26, b: 1.7 }); }, { weg: [.05, .5, 'lin'] });
  Z([3, 'knotest'], 'FW.zaunnah', k => { k.sfx('squeak', .12, .2); k.sfx('squeak', .55, .18); const z = Math.sin(k.t * 13) * .04; berg(k, -14.7, 7.3, .5, { n: 40, b: 3.4 });
    const kn = Math.sin(k.t * 15); H.du(k, FW.DU15, -40, { emo: 'tired', pitch: .4, look: [0, .9], talk: false, arms: { L: F(-.02 + kn * .05, .28 + kn * .05, .74), R: F(-.02 - kn * .05, .28 - kn * .05, .74) }, hold: { L: H.halt('du', 'e9_ballon', { pust: 1, f: C.BALLONF[0], rot: 172, s: 1.15, under: true }) } });
    berg(k, -14.0, 6.1, -.22, { n: 34, b: 3.0 }); }, { weg: [0, .3, 'lin'], cam: [900, 520, 1.2] });
  Z([3, 'Vor'], 'FW.rasen', k => { // Blick nach unten: Ballons bis zum Rand. Kein Boden, kein Schatten
    k.draw((c, t) => { const L = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 11; i++) L.push([i * 205 - 60 + (j % 2) * 100 + (rnd(i * 7 + j) - .5) * 70, j * 178 + 40 + (rnd(i + j * 13) - .5) * 60, i * 3 + j * 5]); L.sort((a, b) => rnd(a[2] * 3.1 + a[0]) - rnd(b[2] * 3.1 + b[0])); c.fillStyle = '#7a2f55'; c.fillRect(-200, -200, 2400, 1500);
      for (const [x, y, i] of L) { c.save(); c.translate(x + Math.sin(t * 1.4 + i) * 9, y + 130 + Math.cos(t * 1.1 + i * 2) * 7); c.rotate((rnd(i) - .5) * 1.1); const s = 2.25 + rnd(i + 4) * .4; c.scale(s, s); P.draw(c, 'e9_ballon', { faden: 0, f: C.BALLONF[i % 6] }, t); c.restore(); } }); }, { weg: .5, cam: [[0, 960, 540, 1.02], [4, 960, 560, 1.12, 'lin']] });

  // 4 Der letzte haengt
  const wiebkestand = (k, o = {}) => { const a = k.wt * 5; H.wiebke(k, FW.STANDWIEBKE, 205, { talk: false, emo: 'neutral', look: [0, 0], arms: { L: F(-.1, .5, .5), R: F(Math.cos(a) * .1, .42 + Math.sin(a) * .04, .62) }, hold: { R: H.halt('wiebke', 'e9_loeffel', { rot: 160 }) }, ...o }); C.schuessel(k, { loeffel: 0, ...(o.weich ? { weich: o.weich } : {}) }); };
  Z(4, 'FW.kirche', k => { k.sfx('tick', .3, .12); C.turm(k, 13, 58); }, { weg: .5, cam: [[0, 960, 420, 1.1], [3, 960, 400, 1.2, 'lin']] });
  Z([4, 'hängt'], 'FW.zaun', k => { const e = Math.min(.9, k.d * .55); k.sfx('squeak', .15, .2); wiebkestand(k, { weich: 3 }); C.zaunballons(k); H.schatten(k, [-14.35, 7.75], { legs: 'stand', arms: 'down', sonne: [.9, -.18, -.62], karte: true, dreh: 60 }); H.du(k, [-14.35, 7.75], 142, { emo: 'neutral', pitch: [[0, 0], [e, 0], [e + .4, .2]], look: [0, -.1], talk: false, arms: [[0, { L: F(.05, -.12, .8), R: F(-.05, -.08, .84) }], [e, 'down']] }); }, { weg: [0, .3, 'lin'], cam: [900, 620, 1.12] }); // vor zwei Uhr: DUs Schatten liegt ruhig neben DU im Gras, sein Verschwinden um zwei faellt dann auf
  Z([4, 'Ganz'], 'FW.zaun', k => { wiebkestand(k); C.zaunballons(k, { weich: 2.5 }); }, { weg: [.3, .65, 'lin'], cam: [1240, 505, 1.38] });

  // 5 Der Boden ist frei: der letzte Schatten
  const rasen = (k, was, o = {}, cam = C.RASENCAM) => { k.cam(cam); const du = C.rasendu(k); if (was) C.zukunft(k, du, was, o); return du; };
  Z(5, 'FW.rasen', k => { k.sfx('hop', .02, .2); k.sfx('hop', .52, .2); rasen(k, 'huepft', { uhr: '14:58' }); }, { weg: .5, mood: 'neugierig' });
  Z([5, 'keine'], 'FW.zaunnah', k => { C.zaunballons(k); const du = H.du(k, FW.DU15, -48, { emo: [[0, 'neutral'], [.5, 'deadpan']], pitch: .5, look: [0, .9], talk: false, legs: 'stand', lean: 6 }); H.schatten(k, du, { ...H.POSE.kartoffel, sonne: WIESENSONNE, karte: true, dreh: 80, dy: Array.from({ length: 12 }, (_, i) => [[i * .5 + .02, 0, 'in'], [i * .5 + .24, -125, 'out'], [i * .5 + .46, 0, 'in']]).flat() }); }, { weg: [.2, .5, 'lin'], cam: [1020, 620, 1.12] });
  Z(6, 'FW.zaunnah', k => { C.zaunballons(k); const lies = { L: F(.35, .28, .72, 'open'), R: [.18, .93, 'relax'] }; const du = H.du(k, FW.DU15, -80, { emo: 'deadpan', pitch: .3, look: [-.3, .7], talk: false }); H.schatten(k, du, { ...H.POSE.kartoffel, sonne: WIESENSONNE, karte: true, dreh: 80 });
    H.jule(k, JV, -14, { emo: [[0, 'neutral'], [k.w('Kartoffel'), 'smug']], look: [.35, .5], pitch: .15, arms: [[0, { ...lies, L: F(.2, .5, .5, 'relax') }], [.2, lies]] }); }, { weg: [.4, .7, 'lin'], cam: [900, 560, 1.06] });
  Z(7, 'FW.rasen', k => { k.sfx('swish', .02, .25); rasen(k, 'rennt', { uhr: '14:59' }); }, { weg: .5 });
  Z([7, 'bückt'], 'FW.rasen', k => rasen(k, 'bueckt', { t0: .08 }, C.RASENNAH), { weg: .5 });
  Z([7, 'Ente'], 'FW.rasen', k => rasen(k, 'ente', { t0: .35 }), { weg: .5 });
  const E8 = [-15.3, 6.3];
  Z(8, 'FW.zaunnah', k => { C.zaunballons(k); const du = H.du(k, FW.DU15, -72, { emo: 'tired', pitch: .4, look: [-.35, .85] }); H.schatten(k, du, { legs: 'stand', sonne: WIESENSONNE, karte: true, dreh: -80, arms: { L: F(-.1, .42, .62), R: F(-.1, .36, .7) }, hold: { R: H.halt('du', 'e9_ente', { s: 1.4, mode: 'arm', dreh: -90 }) } }); H.ente(k, E8, -60, { kopf: [[0, 60], [.45, 60], [.7, -70]] }); }, { weg: [.6, .75, 'lin'], cam: [1000, 620, 1.12] });
  Z(9, 'FW.rasen', k => rasen(k, 'steht', {}), { weg: .5 });
  Z([9, 'dreht'], 'FW.rasen', k => rasen(k, 'dreht', { t0: .12, dauer: .75 }, C.RASENNAH), { weg: .5 });
  Z([9, 'Kirchturmuhr'], 'FW.kirche', k => { const j = k.w('schlägt'); k.sfx('tick', j - .02, .2); k.sfx('bell', j, .35); k.sfx('bell', Math.min(j + .75, k.d - .3), .35); const u = Math.max(0, Math.min(1, (k.t - j + .08) / .1)); H.zeiger(k, [14.6989, 28.6989, 10.7269], 13, 59 + u, 1.2); uhr0(k, 60, { ein: 1, t0: j }); }, { weg: .5, cam: [[0, 960, 540, 1], [4, 960, 540, 1.1, 'lin']] });
  Z(10, 'FW.rasen', k => { k.sfx('spark', .1, .1); rasen(k, 'weg', { t0: .1 }, C.RASENNAH); uhr0(k); }, { weg: .5, mood: 'keine' });

  // 11 Ab hier: neben DU nur Gras
  Z(11, 'FW.zaunnah', k => { k.sfx('knock', .5, .1); k.sfx('knock', .95, .1); C.zaunballons(k); H.ente(k, E8, -60, { kopf: 20 }); H.du(k, FW.DU15, -35, { emo: 'neutral', pitch: .35, look: [.1, .8], legs: [[0, 'stand'], [.18, 'oneleg'], [.46, 'stand'], [.64, 'oneleg'], [.92, 'stand']] }); uhr0(k); }, { weg: [0, .4, 'lin'], cam: [1020, 620, 1.12] });
  Z(12, 'FW.zaun', k => { k.sfx('tick', .3, .1); k.sfx('tick', 1.3, .1); C.schuessel(k); C.zaunballons(k); const blickuhr = { R: [.18, .93, 'relax'], L: F(-.25, .12, .62, 'fist') };
    H.jule(k, JZ, 238, { emo: [[0, 'neutral'], [1.4, 'curious']], look: [0, .6], pitch: .3, talk: false, arms: [[0, 'down'], [.25, blickuhr]] }); H.du(k, DZ, 186, { emo: 'neutral', look: [[0, 0, .6], [1.5, -.3, .75]], talk: false }); uhr0(k); }, { weg: [.05, .4, 'lin'], cam: [860, 625, 1.16] });
  Z([12, 'zählst'], 'FW.zaunnah', k => { const s = k.w('sechzig'); for (const i of [0, 1, 2]) k.sfx('tick', .1 + i * .42, .14); C.zaunballons(k); const z = []; for (let i = 0; i < 14; i++) z.push([i * .3, 0], [i * .3 + .13, .42 - i * .015]);
    H.du(k, FW.DU15, -32, { emo: [[0, 'smile'], [s, 'neutral'], [s + .75, 'sad']], pitch: .2, look: [[0, .1, .55], [s + .3, .15, .8]], talk: z, noblink: true }); uhr0(k, [[0, 60], [s + .1, 60], [s + .3, 59]]); H.einblend(k, '60', s, Math.min(1.1, k.d - s - .08), { at: [430, 250] }); }, { weg: [.4, .75, 'lin'], cam: [930, 470, 1.22] });

  // 13 Alle anderen haben einen
  Z(13, 'FW.volk', k => { volk(k); uhr0(k, 59); }, { weg: [.3, .75, 'lin'] });
  const E13 = [-14.6, 7.45], ente13 = (k, o) => H.ente(k, E13, 205, { umriss: { rgb: [6, 32, 34], kraft: .62, kante: 1, sonne: [-.38, .79, -.47], karte: true }, ...o }) /* Licht etwas gedreht, sonst liegt ihr Schatten genau hinter ihr */;
  Z([13, 'Sogar'], 'FW.rasen', k => { k.cam([850, 660, 1.35]); k.sfx('quack', .35, .12); C.rasendu(k); ente13(k, { kopf: [[0, 0], [.6, 0], [.85, 40]], schnabel: [[0, 0], [.33, 0], [.4, 1], [.62, 0]] }); uhr0(k, 59); }, { weg: .5 });
  Z(14, 'FW.rasen', k => { const h = k.d - .95; k.cam([[0, 1150, 692, 1.38], [h, 1165, 706, 1.42, 'io']]); C.rasendu(k, { noblink: true }); ente13(k, { kopf: [[0, 40], [.7, 40], [.95, 95]] }); uhr0(k, 59); }, { weg: .5 });
};
