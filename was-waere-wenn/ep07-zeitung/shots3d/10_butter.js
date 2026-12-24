// Kapitel 10 "butter": Opa ist gelaunt (Kueche, Mo 7:15), dann faellt DU am Gartentor der Knick auf (7:35). Teil B.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 10), { Z, A } = H, { P, shape, line, rr, ell, poly, smooth } = T, D = Math.PI / 180;

  // ---------- eigene Requisiten ----------
  // Kissen fuer die Butterdose (WELT, Ursprung = Tischflaeche)
  P.reg('e7b_10_kissen', c => { for (const d of [-1, 1]) { line(c, [[d * 92, -20], [d * 100, -4]], 7); for (const q of [-7, 0, 7]) line(c, [[d * 100, -6], [d * 100 + q, 9]], 6, '#e0a81e'); shape(c, ell(d * 98, -9, 6, 6), '#ffd84a', { lw: 4, sh: false }); }
    shape(c, c => { c.moveTo(-96, -24); c.quadraticCurveTo(-62, -46, -40, -44); c.quadraticCurveTo(0, -36, 40, -44); c.quadraticCurveTo(62, -46, 96, -24); c.quadraticCurveTo(66, 8, 0, 8); c.quadraticCurveTo(-66, 8, -96, -24); c.closePath(); }, '#d8557a', { lw: 6, shW: 14 });
    line(c, [[-88, -22], [-50, -13], [0, -10], [50, -13], [88, -22]], 4, '#ffd84a'); for (const [x, y, u, v] of [[-52, -36, -44, -24], [52, -36, 44, -24], [-26, -34, -23, -26], [26, -34, 23, -26]]) line(c, [[x, y], [u, v]], 3, 'rgba(110,20,60,.55)'); });
  // Kasten 40 gross von vorn, freigestellt aus e7_kastennah (BILD)
  P.reg('e7b_10_kasten', (c, o, t) => { c.save(); c.beginPath(); poly([[-668, -393], [-564, -567], [564, -567], [668, -393], [567, -393], [567, 700], [-567, 700], [-567, -393]])(c); c.clip(); P.draw(c, 'e7_kastennah', { klappe: 0 }, t); c.fillStyle = T.col('#d8432f'); c.fillRect(-464, -384, 324, 180); c.font = '170px Lilita'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = T.col('#2a2140'); c.strokeText('40', 350, -290); c.fillStyle = T.col('#e0b04a'); c.fillText('40', 350, -290); c.restore(); }); // die 40 rechts, links liegt die Hand
  // breites Buttermesser mit Opas ganzem Gesicht (BILD, Ursprung = Klingenmitte)
  const KL = [[330, -62], [60, -104], [-240, -112], [-400, -70], [-440, 10], [-380, 88], [-200, 116], [80, 108], [330, 58]];
  P.reg('e7b_10_messer', c => { shape(c, rr(320, -46, 1100, 92, 40), '#8a5230', { lw: 12, shW: 24 }); shape(c, rr(300, -58, 46, 116, 12), '#e0b04a', { lw: 10, shW: 14 }); shape(c, smooth(KL), '#e4ebf4', { lw: 13, shW: 18 });
    c.save(); c.beginPath(); smooth(KL)(c); c.clip(); c.globalAlpha *= .7; c.translate(-90, 6); c.scale(1.5, .62); const sp = T.P && require('../cast.js').opasteht, B = Object.assign({}, T.BUILDS[sp.build || 'old'], sp.dims), k = 100 / B.hr * 1.35; c.scale(k, k); c.translate(0, B.leg + B.th + B.hr * .95); T.drawChar(c, sp, { v2: 1, ruhig: true, dreh: 6, kopf: 0, emo: 'happy', arms: 'down', legs: 'stand', noidle: true, noblink: true }, 0); c.restore();
    line(c, [[-330, -78], [180, -78]], 9, 'rgba(255,255,255,.85)'); });

  // ---------- Kueche ----------
  const PL = H.PL.KU, TZ = .752, BEST = [2.02, .3], ARM = (a, u, h = 'relax', v = .5) => [a, u, h, 0, 'front', undefined, v];
  const opa = (k, o = {}) => H.sitz(k, 'opasteht', PL.OPA, { emo: 'happy', arms: { L: ARM(.12, .56), R: ARM(.12, .56) }, ...o });
  const butter = k => { k.prop('e7b_10_kissen', { welt: [...BEST, TZ], breit: .1 }); k.prop('e7_butterdose', { welt: [BEST[0], BEST[1] - .01, TZ + .09], s: .95, schatten: 0 }); }; // thront vorn in der Mitte
  const du = (k, o = {}) => H.sitz(k, 'du14', PL.DU, { look: [.2, .55], pitch: .25, ...o });
  const papa = (k, o = {}) => H.sitz(k, 'papa', PL.PAPA, { look: [-.2, .55], pitch: .25, ...o });

  const uhrKU = k => H.uhr(k, [1.9, 2.38, 2.5], 7, 15, .2, { art: 'wand' }); // deckt die gemalte Uhr zu

  // 1 Montag frueh: Opa lacht seinen Toast an
  Z(1, 'KU.e2k3', k => {
    opa(k, { emo: 'laugh', blick: -75, arms: { L: ARM(.12, .56), R: ARM(.16, .3, 'grip', .75) }, hold: { R: H.halt('opasteht', 'e7_toast', { y: -34 }) }, look: [.2, .3] });
    butter(k); du(k);
  }, { weg: .5, mood: 'froehlich', cam: [[0, 1000, 560, 1.0], [2.2, 1000, 560, 1.03, 'lin']] });
  // 2 Der beste Platz am Tisch ist fuer die Butter: Opa bietet ihn an, mit Verbeugung
  Z([1, 'Tisch'], 'KU.e2k1', k => {
    uhrKU(k); k.sfx('laugh', .55, .25);
    opa(k, { emo: 'joy', look: [0, .6], lean: 0, pitch: [[0, 0], [.3, 0], [.65, .45, 'io'], [1.1, .1, 'io']], arms: [[0, { L: ARM(.12, .56), R: ARM(.12, .56) }], [.15, { L: ARM(.62, .12, 'open', .45), R: ARM(.62, .12, 'open', .45) }]] });
    du(k, { noblink: true }); papa(k, { noblink: true }); butter(k);
  }, { weg: [0, .3, 'lin'] });
  // 3 Die Butter von oben, Opa im Messer
  Z(2, 'KU.e2k8', k => {
    butter(k);
    H.voll(k, 'e7b_10_messer', { x: [[0, 820], [k.d, 850, 'lin']], y: 875, s: 1.2, rot: -4 });
  }, { weg: .5 });
  // 4 Sie ist gelb. Halten
  Z([2, 'Die', 2], 'KU.e2k1', k => {
    uhrKU(k); opa(k, { emo: 'happy', look: [0, .5], arms: { L: ARM(.62, .12, 'open', .45), R: ARM(.62, .12, 'open', .45) }, noblink: true });
    du(k, { noblink: true, look: [.2, .8] }); papa(k, { noblink: true, look: [-.2, .8] }); butter(k);
  }, { weg: .8, cam: [[0, 960, 560, 1.12], [2.2, 960, 560, 1.145, 'lin']] });
  // 5 Berichtigung
  // ohne Welle: das neue Wort ist die Pointe und steht bis zum harten Schnitt frei (H.berichtigung legt sonst die Rasterwelle darueber)
  H.bild(3, k => { k.sfx('swish', .2, .2); k.sfx('plopp', .52, .25); H.voll(k, 'e7_rueckseite', { alt: 'drauf', neu: 'gelaunt', hand: 'JULE', y: 520, rot: -2, s: [[0, 1], [2.6, 1.03, 'lin']], strich: [[.2, 0], [.5, 1, 'lin']], rein: [[.5, 0], [.501, .2], [.8, 1, 'lin']] }); });
  // 6 Papa: hinten viel mehr Muehe
  Z(4, 'KU.e2k4', k => {
    const w = k.kf([[0, 180], [.4, 180], [.95, 0, 'io']]), U = H.mass('papa').U, tipp = k.w('Mühe'); k.sfx('paper', .4, .35);
    const HALT = ARM(.0, .2, 'grip', .85);
    papa(k, { welt: [2.95, .82], schlag: 0, phase: .5, look: [-.5, .5], arms: [[0, { L: HALT, R: HALT }], [tipp - .45, { L: ARM(-.12, .02, 'point', .93), R: HALT }], [tipp + .75, { L: HALT, R: HALT }]],
      nah: (c, i) => { const x = i.neck[0] + Math.sin(i.dreh * D) * 285, y = i.neck[1] - 40, q = Math.cos(w * D); c.save(); c.translate(x, y); c.rotate(-5 * D); c.scale(U * 1.15 * Math.max(.04, Math.abs(q)), U * 1.15); P.draw(c, 'e7_zeitung', { seite: q < 0 ? 'v' : 'h', ecke: 1, alt: 'drauf', neu: 'gelaunt' }, k.t); c.restore(); } });
  }, { off: .24, weg: .5, cam: [[0, 900, 540, 1.0], [2.2, 900, 540, 1.03, 'lin']] });

  // ---------- Gartentor ----------
  const JW = [-.33, 4.2], DW = [1.35, 4.15];
  const klappe = k => k.prop('e7_klappe', { welt: [.55, 4.575, 1.21], winkel: 0, schatten: 0 });
  const LEHNT = { L: ARM(-.05, -.19, 'relax', .97), R: ARM(.12, .9) };
  const jule = (k, blick, o = {}) => H.jule(k, JW, blick, { emo: 'sleep', noblink: true, ...o, extra: { tasche: 1, ...(o.extra || {}) } });
  // DU mit der offenen Zeitung vor dem Bauch, liest im Reden, guckt nie zu Jule
  const zeitung = (k, w, b, ecke, o = {}) => H.liest(k, 'du14', w, b, { seite: 'v', ecke, tief: .56, look: [0, .85], pitch: .3, noblink: true, blatt: { glatt: ecke ? 0 : 1 }, ...o });
  // glatte Zeitung unter dem Arm
  const blatt = (c, i, dx) => { const U = H.mass('du14').U, z = Math.cos(i.dreh * D); c.save(); c.translate((i.neck[0] + i.hip[0]) / 2 + z * i.B.tw * .5 + dx, i.neck[1] * .62 + i.hip[1] * .38); c.rotate(-16 * D); c.scale(U * 1.05, U * .92); P.draw(c, 'e7_zeitung', { gefaltet: 1, seite: 'h' }); c.restore(); };
  const KLEMM = { L: ARM(.14, .92), R: ARM(.2, .8, 'relax', .14) }, arm = { arms: KLEMM, mid: (c, i) => blatt(c, i, 0) };
  // 7 Jule lehnt am Kasten und schlaeft im Stehen, die Tasche rutscht
  Z(5, 'TO.t_prof', k => { k.sfx('snore', .9, .35); klappe(k); const n = k.kf([[0, 0], [1.3, 0], [2.0, 5, 'io'], [2.3, 5], [2.55, 1, 'io']]);
    jule(k, -32, { arms: LEHNT, lean: 5, tilt: 7 + n, extra: { tief: k.kf([[0, 0], [1.2, 0], [1.75, 38, 'io']]) } }); }, { weg: [0, .5, 'lin'], mood: 'ruhig' });
  // 8 Drei Pflaster
  Z([5, 'Drei'], 'TO.t_nah', k => { H.voll(k, 'e7b_10_kasten', { x: 1160, y: 900, s: .8 }); k.screen(c => { c.save(); c.translate(960, 540); c.rotate(-6 * D); c.fillStyle = 'rgba(60,8,30,.35)'; c.beginPath(); c.ellipse(60, 40, 270, 60, 0, 0, 7); c.fill(); c.restore(); c.save(); c.translate(1290, k.kf([[0, 344], [1, 358, 'lin']])); c.scale(-1.45, 1.45); c.rotate(-8 * D); P.draw(c, 'e7_hand', { wer: 'jule', art: 'flach', pflaster: 3 }); c.restore(); }); }, { weg: .5, scharf: [.4, 9] });
  // 9 DU kommt aus dem Tor und redet mit der Zeitung
  Z(6, 'TO.t_prof', k => { klappe(k); zeitung(k, [[0, 1.6, 5.2, 0], [.15, 1.5625, 5.0425, 0, 'lin'], [.3, 1.525, 4.885, .14, 'lin'], [1.0, ...DW, .14, 'lin']], [[0, -105], [.7, -105], [1.2, -145, 'io']], 1, { legs: [[0, 'walk'], [1.0, 'stand']] }); jule(k, -32, { arms: LEHNT, lean: 5, tilt: 8 }); }, { weg: [.5, .8, 'lin'] });
  // 10 Er buegelt die Ecke im Reden glatt
  Z([6, 'jeden'], 'TO.t_nah', k => {
    const a = .75, b = 1.25; k.sfx('swish', a, .25);
    H.voll(k, 'e7_zeitung', { x: 800, y: 60, s: 8, rot: -3, fein: 1, seite: 'v', ecke: [[0, 1], [a, 1], [b, 0, 'io']], glatt: [[0, 0], [b - .1, 0], [b + .05, 1]] });
    k.screen(c => { c.save(); c.translate(270, 700); c.scale(-.95, .95); c.rotate(12 * D); P.draw(c, 'e7_hand', { wer: 'du', art: 'halt' }); c.restore();
      c.save(); c.translate(k.kf([[0, 1330], [.3, 1330], [a, 1060, 'io'], [b, 1330, 'io'], [1.75, 1440, 'io']]), k.kf([[0, 1000], [.3, 1000], [a, 680, 'io'], [b, 830, 'io'], [1.75, 960, 'io']])); c.scale(1.05, 1.05); P.draw(c, 'e7_hand', { wer: 'du', art: 'flach' }); c.restore(); });
  }, { weg: .5, scharf: [.4, 9] });
  // 11 Augen auf, ganz weit
  Z(7, 'TO.t_gegen', k => { const t = .7; H.du(k, DW, 205, { noblink: true, look: [.1, .9], pitch: .3, arms: { L: ARM(-.05, .3, 'grip', .92), R: ARM(-.05, .3, 'grip', .92) }, nah: (c, i) => { const U = H.mass('du14').U; c.save(); c.translate(i.neck[0] + Math.sin(i.dreh * D) * 215, i.neck[1] + 20); c.rotate(14 * D); c.scale(U * .5, U * .85); P.draw(c, 'e7_zeitung', { seite: 'h', glatt: 1 }); c.restore(); } }); jule(k, 15, { emo: [[0, 'sleep'], [t, 'surprised']], tilt: [[0, 9], [t, 9], [t + .25, 0, 'out']], look: [.2, 0], sp: {} }); }, { weg: [0, .4, 'lin'] });
  // 12 Jule, vorsichtig
  Z(8, 'TO.t_gegen', k => { jule(k, 20, { emo: 'curious', look: [[0, -.5, 0], [.9, -.5, 0], [1.1, .3, .1]] }); }, { weg: .5, cam: [[0, 1230, 480, 1.17], [2.2, 1230, 480, 1.2, 'lin']] });
  // 13 Ja. DU nickt
  Z(9, 'TO.t_prof', k => { klappe(k); H.du(k, DW, 200, { ...arm, look: [.9, .9], kopf: 32, pitch: [[0, .2], [.15, .2], [.35, .5, 'io'], [.65, .3, 'io']] }); jule(k, -62, { emo: 'curious', look: [.3, 0] }); }, { weg: .8, cam: [[0, 1120, 460, 1.15], [2.2, 1120, 460, 1.17, 'lin']] });
  // 14 Nervt ein bisschen. Halten
  Z([9, 'bisschen'], 'TO.t_prof', k => { klappe(k); H.du(k, DW, 200, { ...arm, look: [.9, .9], kopf: 32, pitch: .3, noblink: true }); jule(k, -62, { emo: 'curious', look: [.3, 0] }); }, { weg: .8, cam: [[0, 960, 540, 1.0], [2.2, 960, 540, 1.025, 'lin']] });
  // 15 Gut zu wissen. DU geht schon los
  Z(10, 'TO.t_gegen', k => { H.gang(k, 'du14', [1.0, 3.1], [1.95, 3.05], 0, k.d + .1, { behind: (c, i) => blatt(c, i, 30) }); jule(k, 25, { emo: 'neutral', look: [.1, .3], pitch: [[0, 0], [1.0, 0], [1.35, .45, 'io'], [1.75, .1, 'io']] }); }, { weg: .5, cam: [[0, 1140, 490, 1.12], [2.2, 1140, 490, 1.15, 'lin']] });
};
