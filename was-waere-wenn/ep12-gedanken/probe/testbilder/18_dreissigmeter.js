module.exports = (S, X) => { const { schein, kegel } = require('./_gedanke.js')(X);
  S(1, 'maisnacht_b', k => { k.cam([960, 540, 1]);
    const b = k.a('baer'), m = k.a('masch'), h = 30 * b.ppm; // 30 m hoch, steht mit den Fuessen IM Mais: die Reihen davor liegen im Vordergrund (k.fg)
    k.draw(c => { schein(c, b.x, b.y - h * .52, h * 1.35, '205,228,255', .42); });
    k.prop('denkbaer', { at: [b.x, b.y, 400], s: h / 1000, shadow: false, lw: 1.0 });
    k.draw(c => { c.globalCompositeOperation = 'screen'; c.translate(b.x, b.y - 6); c.scale(1, .16); schein(c, 0, 0, h * .8, '214,232,255', .5); }); // Schein auf den Spitzen
    k.fg();
    k.draw(c => { c.globalCompositeOperation = 'screen'; c.translate(b.x, b.y + 46); c.scale(1, .17); schein(c, 0, 0, h * .72, '206,226,255', .34); });
    kegel(k, [[m.x - 16, m.y - 42, m.x - 120, m.y + 44, 50, .9], [m.x + 14, m.y - 42, m.x - 60, m.y + 56, 50, .9]], .34, 22);
  });
};
