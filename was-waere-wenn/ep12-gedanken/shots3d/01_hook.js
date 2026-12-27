// Erstes Bild der Folge: DU mit Gesicht mitten in der Handlung, dahinter der Maehdrescher, am Steuer Papa mit dem Schirm im Gesicht.
module.exports = (S, X) => { const { kegel, schirm } = require('./_gedanke.js')(X);
  S(1, 'maisnacht_a', k => {
    k.cam([960, 560, 1.03]);
    k.ctx.save(); k.ctx.beginPath(); k.ctx.rect(700, 150, 560, 340); k.ctx.clip(); // sitzt hinter der Bruestung der Kabine
    const p = k.actor('papa', { sp: { hat: undefined }, at: [958, 716, 205], ruhig: true, dreh: 0, pitch: .4, look: [0, 1], emo: 'neutral', legs: 'stand', arms: { L: [.05, .42, 'fist', 0, 'front'], R: [.05, .42, 'fist', 0, 'front'] }, shadow: false });
    schirm(k, p, 0, .9); k.ctx.restore();
    k.fg();
    kegel(k, [[806, 234, 420, 900, 230], [878, 234, 700, 980, 230], [1016, 230, 1230, 980, 230], [1090, 226, 1540, 900, 230], [764, 562, 300, 980, 170], [1158, 562, 1640, 980, 170]], .15);
    k.actor('du', { at: [640, 1130, 455], ruhig: true, dreh: 24, kopf: -8, lean: -10, legs: 'sitfloor', arms: { L: [.7, .55, 'open'], R: [.95, -.62, 'open'] }, emo: 'scared', look: [.5, -.3], talk: true });
  });
};
