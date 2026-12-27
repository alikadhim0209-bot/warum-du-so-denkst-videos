// "Zwei Finger an den Schirm. Hoch." Papa guckt zum ersten Mal hin und sieht sich selbst.
module.exports = (S, X) => { const { denk, schirm, kegel } = require('./_gedanke.js')(X);
  S(13, 'maisnacht_a', { amb: [.90, .94, 1] }, k => { k.cam([960, 540, 1]); k.fg();
    kegel(k, [0, 1, 2, 3, 4, 5].map(i => { const p = k.a('lampe' + i), s = [-1, -.45, .45, 1, -1, 1][i]; return [p.x, p.y, p.x + s * 330, p.y + (i < 4 ? 640 : 380), i < 4 ? 190 : 130, .55]; }), .30, 70);
    denk(k, { kopf: [560, 505], w: 400, h: 190, hoch: 70, mitte: [560, 238], wolke: 1, farbe: '215,232,255', a: .5, mal: () => {} });
    const q = k.actor('papa', { sp: { hat: undefined }, at: [470, 338, 118], ruhig: true, dreh: -20, pitch: .6, look: [0, 1], emo: 'neutral', arms: 'down', shadow: false, strich: .6 }); schirm(k, q, -20, .95);
    const z = k.actor('du4', { at: [655, 338, 118], ruhig: true, dreh: -40, emo: 'smile', look: [-.7, -.5], arms: { L: [.7, .1, 'open'], R: [-.6, .1, 'open', 0, 'front'] }, shadow: false });
    k.draw(c => { c.save(); c.translate(z.handL[0] - 6, z.handL[1] - 8); c.rotate(-.1); X.shape(c, X.rr(-20, -26, 40, 50, 4), '#fff7dc', { lw: 5, sh: false }); X.shape(c, X.ell(0, -6, 9), '#e8553c', { lw: 0, sh: false }); X.line(c, [[-10, 14], [10, 14]], 5, '#3f8a4e'); c.restore(); });
    k.actor('du', { at: [560, 1010, 400], ruhig: true, dreh: 34, lean: -9, legs: 'sitboden', arms: { L: [.60, -.16, 'stuetz', 0, 'back', undefined, undefined, [.3, .2, -.6]], R: [.12, .40, 'relax', 0, 'front', undefined, .46, [.8, .5, -.2]] }, emo: 'worried', look: [.9, -.2] });
    k.actor('papafrei', { at: [1130, 1150, 440], ruhig: true, dreh: -40, legs: 'kneel', arms: { L: [.42, -1.0, 'fist', 0, 'front'], R: [.24, .95, 'relax'] }, emo: 'touched', look: [-.8, -.9] });
  });
};
