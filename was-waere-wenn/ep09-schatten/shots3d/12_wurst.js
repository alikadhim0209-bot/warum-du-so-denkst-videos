// Kapitel 12 "wurst": Vier Schatten jubeln, aber ueber eine Bratwurst. Sportplatz, Mittwoch 19:20 bis 20:20, vier Flutlichter.
// Die vier Schatten sind etwas kuerzer als H.FLUT (ganz im Bild), schmaler im Rumpf und mit laengeren Armen, damit man das Y der Jubelarme sofort liest.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 12), { Z, PL, F } = H, { P, clamp, rr, ell, shape, line, rnd } = T, SN = PL.SN;
  const DU = [.2, 2.12], NETZ = [-.75, 4.62], WIEBKE = [.3, 6.9], ANNETZ = [.12, 5.64], BALL = [-1.12, 6.12, 0], STEHT = [-.55, 6.5], REL = [.18, .93, 'relax'];
  const io = u => { u = clamp(u); return u * u * (3 - 2 * u); }, lerp = (a, b, u) => a + (b - a) * u, mix2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

  // ---------- vier blaue Schatten ----------
  const B = H.mass('du').B, SCHMAL = q => ({ dims: { ...B, leg: B.leg * 1.25, th: B.th * 1.05, tw: B.tw * .74, hr: B.hr * .82, aw: B.aw * .9, lw: B.lw * .85, arm: B.arm.map(v => v * q) }, schal: 0 });
  const JUB = { L: [.62, -.78, 'open'], R: [.62, -.78, 'open'] };
  const vier = (k, d, o = {}) => { const { lang = 1.12, arm = o.arms === JUB ? 1.55 : 1, ...q } = o; return H.schatten(k, d, { sonne: H.FLUT(k, d).map(([x, y]) => [x / .8, y / .8, -1 / lang]), dreh: 0, legs: 'stand', arms: 'down', kraft: .6, extra: SCHMAL(arm), ...q }); };
  // Am Netz: je Kamera die Richtung, in der neben DU freier Rasen zu sehen ist. s_tor: rechts neben DU, ausserhalb des Tores.
  // Es sind dieselben Minuten wie in der Vorhersage, also jubeln sie noch. s_tornah: der Rasen liegt dort nur hinter dem Netz.
  const R2 = require('../../engine/rig2.js'), { createCanvas } = require('@napi-rs/canvas');
  const WEIT = { L: [.84, -.56, 'open'], R: [.84, -.56, 'open'] };
  const amNetz = (k, d, o = {}) => { const tor = /s_tor$/.test(k.shot.opt.fahrt);
    const { arms = WEIT, arm = 1.7, grad = tor ? -5 : 119, lang = tor ? 1.5 : 1.45 } = o, f = H.fuss(k, d), a = grad * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], q = [u[1], -u[0]], sp = { ...H.mass('duschal').sp, ...SCHMAL(arm) }, g = 1.48 / T.unitsTall(SCHMAL(arm).dims), h = 1.48 * lang * 1.5, w = 3, e = (x, y) => [f[0] + u[0] * y + q[0] * x, f[1] + u[1] * y + q[1] * x, .012];
    H.inwelt(k, [e(-w / 2, h), e(w / 2, h), e(-w / 2, -.2)], w, h + .2, c => { const v = createCanvas(Math.ceil(w * 460), Math.ceil((h + .2) * 460)), x = v.getContext('2d'); x.scale(460, 460); x.translate(w / 2, h); x.scale(g, g * lang); R2.drawChar(x, sp, { dreh: 0, arms, legs: 'stand', emo: 'neutral', ruhig: true, noidle: true }, 0); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgb(18,38,152)'; x.fillRect(0, 0, v.width, v.height); c.drawImage(v, 0, 0, w, h + .2); }, { alpha: .62, spiel: .04 }); };
  // Ab 20:20 zeigen die Bodenschatten schon 21:20 (nach dem Streit): Umriss im Profil, Kopf haengt, Arme haengen
  const TRUEB = { dreh: 80, lean: 10, tilt: 52, arms: { L: [.05, .95, 'relax', 0, 'front', undefined, .3], R: [.05, .95, 'relax', 0, 'front', undefined, .22] }, arm: 1.1, lang: 1.2 };
  // ---------- Anzeigetafel ----------
  const tafel = (k, s) => H.inwelt(k, [[5.3, 34.3, 8.7], [10.7, 34.3, 8.7], [5.3, 34.3, 6.5]], 5.4, 2.2, c => { c.font = '1.9px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffd23e'; c.fillText(s, 2.7, 1.14); }, { spiel: .5 });
  const wiebke = (k, w, b, o = {}) => H.wiebke(k, w, b, { emo: 'deadpan', talk: false, ...o });
  // Zeiger und Wurst am Stand flach zuerst malen: so verdecken alle Figuren sie richtig
  const flach = (k, welt, fn) => { const q = k.p3(...welt); k.draw(c => { c.save(); c.translate(q.x, q.y); c.scale(q.ppm / 400, q.ppm / 400); fn(c); c.restore(); }); };
  const uhr = (k, h, m) => flach(k, [8.98, 5.05, 1.75], c => { c.scale(.64, .64); P.draw(c, 'e9_zeiger', { h, m }, 0); });
  P.reg('e9b_jacke', (c, o) => { c.save(); c.translate(0, -270); P.draw(c, 'e9_jacke', o, 0); c.restore(); });   // Ursprung unten, sonst schneidet die Bodenkante sie ab
  const jacke = k => !/s_tot$/.test(k.shot.opt.fahrt) ? null : k.prop('e9b_jacke', { welt: [-2.5, 5.78, 0], hoch: 1.08, flecken: 3, schatten: 0, s: .95, dreh: 0 });   // haengt das ganze Spiel am Torpfosten (REGIE 2.6); nur in der Totale: nah liegt sie hinter dem dichten Seitennetz und wirkt wie ein Geist
  const wurstArm = { L: JUB.L, R: [.86, -.66, 'grip', 0, 'front', undefined, .1] };

  // 1 Mast fuer Mast geht an
  Z(1, 'SN.s_tot', k => { jacke(k);
    const e = Math.min(k.d - .5, k.w('stehen')), st = [.35, .35 + (e - .35) / 3, .35 + (e - .35) * 2 / 3, e], n = st.filter(t => k.t >= t).length; wiebke(k, STEHT, 90);
    k.draw(c => { const a = [.8, .62, .42, .2, 0][n]; if (!a) return; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.fillStyle = '#1c2358'; c.fillRect(-300, -300, 2520, 1680); c.restore(); });
    st.forEach(t => k.sfx('click', t, .3)); k.sfx('applause', .6, .12);
  }, { mood: 'spannung', weg: [0, .3, 'lin'] });
  // 2 Vier Schatten wie ein Kreuz; ab "Zwanzig nach sieben" steht die Uhrzeit daneben, alle vier stehen noch still
  Z([1, 'Also'], 'SN.s_boden', k => { wiebke(k, STEHT, 90); const a = k.l(2); const d = H.du(k, DU, -108, { emo: [[0, 'curious'], [a, 'neutral']], look: [[0, -.6, .8], [.8, -.6, .8], [1.0, .6, .8], [a, .6, .8], [a + .15, .1, .9]], pitch: .3 }); vier(k, d, { uhr: '20:20', uhrab: a + .1, uhrbei: [2.0, 2.6, 0] }); }, { weg: .5 });
  // 4 Alle vier reissen die Arme hoch
  Z([2, 'reißen'], 'SN.s_boden', k => { wiebke(k, STEHT, 90);
    const h = k.t > .3 ? -26 * Math.abs(Math.sin((k.t - .3) * 7.5)) : 0, d = H.du(k, DU, -108, { emo: [[0, 'neutral'], [.3, 'surprised']], look: [.3, .8], pitch: .25, noblink: true });
    vier(k, d, { arms: [[0, 'down'], [.08, JUB]], arm: lerp(1, 1.55, io((k.t - .08) / .3)), dy: h }); k.sfx('whoosh', .05, .3);
  }, { weg: .5 });
  // 5 Hinters Tor
  Z(3, 'SN.s_tot', k => { jacke(k); wiebke(k, STEHT, 90); const d = H.gang(k, 'du', [2.6, 1.1], [-.9, 4.1], -.2, k.d + .25, { lauf: 'run', emo: 'determined' }); vier(k, d, { legs: 'walk', arms: JUB }); }, { weg: [.3, .6, 'lin'], cam: [1080, 600, 1.2] });
  // 6 Wiebke! Ihr gewinnt! Viermal!
  Z(4, 'SN.s_tornah', k => {
    const v = Math.max(.3, k.w('Viermal') - .2); jacke(k); amNetz(k, NETZ, { grad: 94, lang: 1.6 }); wiebke(k, WIEBKE, 92, { kopf: [[0, 0], [.45, 0], [.9, 62, 'io']], look: [[0, 0, 0], [.5, .4, .3]] });
    H.du(k, NETZ, [[0, 34], [v - .3, 34], [v + .15, -14, 'io']], { emo: 'joy', look: [.3, .7], pitch: .12, arms: [[0, { L: F(.1, .1, .8, 'open'), R: REL }], [v, { L: REL, R: [.66, -.62, 'open', 0, 'front', undefined, .12] }]] });
  }, { mood: 'froehlich', weg: [0, .4, 'lin'] });
  // 7 Dann kann ich ja heim
  Z(5, 'SN.s_tor', k => {
    jacke(k); amNetz(k, [-.35, 4.5]); H.du(k, [-.35, 4.5], 65, { emo: 'happy', talk: false }); H.wiebke(k, [-.55, 6.7], -118, { emo: 'deadpan', noblink: true, look: [.1, -.15], lean: [[0, 7], [.15, 7], [.6, 0, 'io']], arms: [[0, { L: [.4, .7, 'open'], R: [.4, .7, 'open'] }], [.25, 'down']] });
  }, { weg: .5 });
  // 8 Sie dreht dir den Ruecken hin
  Z(6, 'SN.s_tornah', k => {
    const u = k.kf([[0, 0], [.7, 1, 'io']]), w = mix2([.3, 6.1], ANNETZ, u); jacke(k); amNetz(k, NETZ); H.du(k, NETZ, 34, { emo: [[0, 'happy'], [.7, 'awkward']], look: [.4, .8], pitch: .28, talk: false });
    wiebke(k, w, [[0, 10], [.65, 100, 'io']], { lean: [[0, 0], [.6, 0], [.85, -5, 'io']] }); k.sfx('creak', .7, .14);
  }, { weg: .5 });
  // 9 Kratzt du mal? Handschuh ueber der Schulter, kommt nicht hin
  Z(7, 'SN.s_tornah', k => {
    const v = .04 * Math.sin(k.t * 11); jacke(k); amNetz(k, NETZ); H.du(k, NETZ, 34, { emo: 'awkward', look: [.5, .5], pitch: .12, talk: false });
    H.wiebke(k, ANNETZ, 100, { emo: 'strain', lean: -5, arms: [[0, 'down'], [.12, { L: [-.02 + v, .1 + v * 1.4, 'open', 0, 'back', 'oben', -.42], R: REL }]] });
  }, { weg: .5, cam: [980, 540, 1.12] });
  // 10 Mit Torwarthandschuhen geht es nicht: sie bleibt abgewandt, nur der Kopf kommt ueber die Schulter, der dicke Handschuh geht hoch
  Z([7, 'Torwarthandschuhen'], 'SN.s_tor', k => {
    jacke(k); amNetz(k, [-.35, 4.5]); H.du(k, [-.35, 4.5], 65, { emo: 'neutral', talk: false }); const w = .03 * Math.sin(k.t * 7), BW = H.mass('wiebketor').B;
    H.wiebke(k, [-1.0, 6.0], 40, { emo: 'deadpan', schlag: 0, look: [.3, .1], kopf: [[0, 0], [.1, 0], [.45, -98, 'io']], extra: { dims: { ...BW, aw: BW.aw * 1.25 } }, arms: { L: [.8, -.42 + w, 'open', 0, 'back', undefined, -.25], R: REL } });
    k.sfx('squeak', .2, .12);
  }, { weg: .5, cam: [960, 540, 1.06] });
  // 11 Nach dem Spiel: DU guckt schon zum Stand
  Z(8, 'SN.s_tornah', k => {
    jacke(k); amNetz(k, NETZ); wiebke(k, ANNETZ, 100, { lean: -5, noblink: true }); H.du(k, NETZ, [[0, 34], [.1, 34], [.7, -28, 'io']], { emo: 'neutral', look: [.7, .1], pitch: 0 });
  }, { weg: .5 });
  // 12 Zwei zu zwei
  Z(9, 'SN.s_tot', k => { wiebke(k, [.3 + .12 * Math.sin(k.t * 2.6), 6.9], 90, { legs: 'wide' }); jacke(k); tafel(k, '2 : 2'); k.cam([[0, 1010, 370, 1.62], [k.d, 1010, 370, 1.8, 'lin']]); }, { mood: 'spannung', weg: .6 });
  // 13 Vierhundert Leute halten die Luft an: ein ganzer Rang mit dicken Backen
  H.bild([9, 'Vierhundert'], k => {
    k.draw(c => { for (let r = 0; r < 4; r++) { c.fillStyle = ['#333b78', '#3b4486', '#444e94', '#4d58a2'][r]; c.fillRect(-300, 250 + r * 235, 2520, 240); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-300, 250 + r * 235, 2520, 10); } }, true);
    const an = io((k.t - .1) / .25), n0 = [0, 7, 14]; for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
      const j = 1 + (n0[r] + i) % 24, n = 'm' + j, sp = H.mass(n).sp, x = 60 + i * 300 + (r % 2) * 150 - 40, pp = 330, b = an * (1 + .05 * Math.sin(k.t * 9 + j * 2));
      const backe = c => { if (an <= 0) return; for (const s of [-1, 1]) shape(c, ell(s * 74, 72, 54 * b, 46 * b), sp.skin, { lw: 8, shW: 12 }); shape(c, ell(0, 78, 15, 9), '#8a3a4a', { lw: 6, sh: false }); };
      k.actor(n, { at: [x, 700 + r * 270, pp], ruhig: true, dreh: 0, kopf: 0, emo: 'surprised', look: [[0, 0, 0], [.7, 0, 0], [.85, rnd(j) > .5 ? .8 : -.8, 0]], arms: 'down', talk: false, noblink: true, shadow: false, overHead: backe }); }
    k.sfx('gasp', .1, .35);
  }, { grund: 'nacht', cam: [960, 540, 1.04] });
  // 14 Frau Becker und genau eine Bratwurst
  P.reg('e9b_eine', c => { c.save(); c.scale(.85, .85); P.draw(c, 'e9_wurst', { senf: 0 }, 0); c.restore(); });
  const wurstFlach = k => flach(k, [8.78, 4.2, 1.13], c => { c.scale(1.15, 1.15); P.draw(c, 'e9b_eine', {}, 0); });
  const wurstAufRost = k => k.prop('e9b_eine', { welt: [8.85, 4.1, 1.13], schatten: 0 });
  Z([9, 'Becker'], 'SN.s_wurst', k => {
    uhr(k, 8, 5); H.A(k, 'becker', [9.48, 4.62, .04], 200, { emo: [[0, 'neutral'], [k.w('eine'), 'proud']], look: [-.6, .7], pitch: .15, arms: { L: REL, R: F(.05, .32 + .05 * Math.sin(k.t * 5), .8, 'grip') }, hold: { R: H.halt('becker', 'e9_zange', {}) }, talk: false }); wurstAufRost(k); k.sfx('hiss', .1, .12);
  }, { weg: .5, cam: [1180, 560, 1.18] });
  // ---------- Schlange: vom Pommes-Ende der Theke quer durchs Bild, DU ganz links am Ende ----------
  const SCHL = [[9.8, 2.2], [9.3, 2.3], [8.82, 2.42], [8.4, 2.58], [8.02, 2.8], [7.68, 3.05], [7.37, 3.32], [7.08, 3.6], [6.81, 3.89], [6.55, 4.18]], NAM = [2, 5, 9, 12, 16, 7, 20, 3, 11].map(i => 'm' + i);
  const platz = s => { if (s <= 0) return [9.8 - s * 1.5, 2.2 + s * .28]; const i = Math.min(8, Math.floor(s)), u = s - i; return mix2(SCHL[i], SCHL[i + 1], Math.min(1, u)); };   // s < 0: zieht langsam nach rechts ab
  const reihe = (k, v, duO) => { const geht = v !== Math.floor(v), all = [...NAM.map((n, i) => ({ n, s: i - v })).filter(q => q.s > -2.6), { s: 9 - v }].map(q => ({ ...q, w: platz(q.s) })).sort((a, b) => k.p3(b.w[0], b.w[1], 0).z - k.p3(a.w[0], a.w[1], 0).z); let d;
    for (const { s, n, w } of all) { if (!n) { d = H.du(k, w, s > .4 ? -32 : lerp(100, -32, s / .4), duO); vier(k, d, { lang: lerp(.62, 1.12, clamp((s - 1) / 4)) }); continue; }
      const weg = s < 0; H.A(k, n, w, s > .1 ? -25 : s > -.2 ? 80 : -14, { emo: weg ? 'happy' : 'neutral', legs: geht || weg ? 'walk' : 'stand', freq: 2.6, talk: false, arms: weg ? { L: F(.3, .3, .8), R: REL } : 'down', ...(weg ? { hold: { L: { p: 'e9_pommes', s: H.mass(n).U * 1.7, y: -14 } } } : {}) }); } return d; };
  const STAND = [9.2, 4.3, .3];
  // 15 Vor dir warten neun Leute: DU macht sich lang, die Fuesse bleiben am Boden
  Z([9, 'Vor'], 'SN.s_stand', k => { const u = k.kf([[0, 0], [.35, 0], [.6, 1, 'out'], [k.d - .3, 1], [k.d - .08, 0, 'io']]), B2 = { ...B, leg: B.leg * (1 + .2 * u), th: B.th * (1 + .05 * u) }; uhr(k, 8, 10); H.A(k, 'becker', STAND, -100, { talk: false }); wurstFlach(k);
    reihe(k, 0, { emo: [[0, 'neutral'], [.45, 'worried']], look: [.6, -.3], pitch: -.12 * u, extra: { dims: B2 }, s: T.unitsTall(B2) / T.unitsTall(B) }); }, { weg: .5 });
  // 16 Alle neun wollen Pommes: einer nach dem anderen zieht ab, die Wurst liegt immer noch da
  Z([9, 'Alle'], 'SN.s_stand', k => { uhr(k, 8, 12 + 7 * k.t / k.d);
    const T0 = .12, je = (k.d - .3) / 9, q = Math.max(0, (k.t - T0) / je), v = Math.min(9, Math.floor(q) + io((q - Math.floor(q)) / .75)); H.A(k, 'becker', STAND, -100, { talk: false, arms: { L: REL, R: F(.05, .3 - .2 * Math.abs(Math.sin(q * Math.PI)), .8) } }); wurstFlach(k);
    reihe(k, v, { emo: 'determined', look: [.6, 0], pitch: 0, legs: v < 9 ? 'walk' : 'stand', freq: 3 }); for (const i of [0, 3, 6]) k.sfx('kasse', T0 + i * je, .16);
  }, { weg: .5 });
  // 17 Zwanzig nach acht: DU steht noch genau da und kriegt die Wurst wie einen Pokal (s_stand statt s_wurst: dort schneidet der Pfosten die Uebergabe an)
  Z(10, 'SN.s_stand', k => {
    const BE = H.mass('becker').B, g = k.w('kriegst'), u = io((k.t - .5) / Math.max(.4, g - .5)); uhr(k, 8, 20); const hat = k.t > g + .15;
    const f = H.A(k, 'becker', [9.2, 4.25, .3], -80, { extra: { dims: { ...BE, arm: BE.arm.map(v => v * 1.45) } }, emo: 'proud', look: [.3, .3], talk: false, lean: 4 * u, arms: { L: REL, R: F(.0, lerp(.3, .02, u) + (hat ? .8 * io((k.t - g - .15) / .3) : 0), lerp(.6, 1, u)) } });
    const d = H.du(k, [9.45, 2.6], 100, { emo: [[0, 'curious'], [g + .1, 'joy']], tiefe: -.7, look: [-.4, .05], pitch: 0, arms: [[0, 'down'], [Math.max(.2, g - .35), { L: F(-.05, -.4, .95, 'open'), R: F(-.05, -.44, .95, 'open') }], [g + .2, { L: REL, R: F(-.1, -.6, .95) }]] }); vier(k, d, { lang: .75 });
    const w = io((k.t - g) / .22), h = mix2(f.handR, d.handR, w), z = lerp(f.ppm, d.ppm, w) / 400 * 1.15; k.draw(c => { c.save(); c.translate(h[0], h[1] - 8); c.scale(z, z); P.draw(c, 'e9_wurst', {}, 0); c.restore(); }); k.sfx('tick', .2, .15);
  }, { weg: .5, cam: [1150, 590, 1.3] });
  // 18 Du reisst die Arme hoch und jubelst: dasselbe Bild wie bei der Vorhersage, jetzt mit Wurst
  const jubelt = (k, o = {}) => H.du(k, DU, -108, { emo: 'joy', look: [.1, .1], pitch: -.05, arms: wurstArm, wurst: { s: 1.2, x: 34 }, talk: false, ...o });
  // 17b mit der Wurst vom Stand auf den Rasen
  Z([10, 'Wurst'], 'SN.s_stand', k => { uhr(k, 8, 20); H.A(k, 'becker', [9.2, 4.25, .3], -170, { emo: 'proud', talk: false }); const d = H.gang(k, 'du', [8.6, 2.5], [6.3, 4.0], -.12, k.d + .12, { lauf: 'run', emo: 'joy', look: [.2, .1], pitch: 0, arms: { L: [.3, .6, 'fist'], R: F(.05, -.3, 1) }, wurst: { s: 1.2 }, talk: false }); vier(k, d, { ...TRUEB, legs: 'walk' }); }, { weg: .5, off: .1 });
  Z([10, 'reißt'], 'SN.s_boden', k => { wiebke(k, STEHT, 90);
    const h = k.t > .3 ? Math.abs(Math.sin((k.t - .3) * 7.5)) * Math.max(0, 1 - Math.max(0, k.t - 1.1) * 3) : 0, d = jubelt(k, { arms: [[0, { L: F(-.1, 0, .8, 'open'), R: F(-.1, -.02, .8) }], [.1, wurstArm]], dy: -26 * h, emo: [[0, 'star'], [.15, 'joy']] });
    vier(k, d, TRUEB); H.einrasten(k, d, .45);
  }, { weg: .5 });
  // 19 Sonst jubelt keiner: der Ball rollt ins Netz, die Tafel springt um, dann Stille
  Z(11, 'SN.s_tot', k => { const u = 1 - Math.pow(1 - clamp(k.t / .5), 2); jacke(k); wiebke(k, STEHT, -78); tafel(k, k.t < .42 ? '2 : 2' : '2 : 3'); k.prop('ball', { welt: [lerp(-.9, BALL[0], u), lerp(10.5, BALL[1], u), 0], rot: -900 * u, s: 1.25 });
    const d = jubelt(k, { noblink: true, noidle: true, tilt: [[0, 0], [.9, 0], [1.3, -4, 'io']] }); vier(k, d, TRUEB); }, { mood: 'keine', weg: .5, cam: [960, 560, 1.12] });
  // 20 Arme bleiben oben, der Kopf dreht sich langsam zum Ball
  Z(12, 'SN.s_boden', k => { wiebke(k, STEHT, -78); k.prop('ball', { welt: BALL }); const d = jubelt(k, { noblink: true, emo: [[0, 'joy'], [.4, 'awkward']], kopf: [[0, 0], [.15, 0], [Math.max(.8, k.d - .15), -80, 'io']], look: [[0, .1, .1], [.2, -.6, .85]], pitch: [[0, -.05], [.2, -.05], [.8, .3, 'io']] }); vier(k, d, TRUEB); }, { weg: .5, cam: [880, 491, 1.1] });
  // 21 Der Ball liegt im Netz und kippt nur noch aus, 2 : 3
  Z([12, 'Der'], 'SN.s_tor', k => { jacke(k); tafel(k, '2 : 3'); wiebke(k, STEHT, -78, { noblink: true }); k.prop('ball', { welt: BALL, dx: 5 * Math.exp(-k.t * 4) * Math.cos(k.t * 11), rot: 16 * Math.exp(-k.t * 4) * Math.cos(k.t * 11), breit: .14 }); k.sfx('plopp', .1, .2); }, { weg: .5 });
  // 22 Wiebke guckt nicht zum Ball, sie guckt zu DU
  Z([12, 'Wiebke'], 'SN.s_tornah', k => { jacke(k); k.prop('ball', { welt: BALL }); wiebke(k, STEHT, -78, { noblink: true, look: [.35, 0], tilt: [[0, 0], [.85, 0], [1.25, 3, 'io']] }); }, { weg: .5 });
};
