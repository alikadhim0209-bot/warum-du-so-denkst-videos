module.exports = (S, X) => { const { schein, kegel } = require('./_gedanke.js')(X);
  S(2, 'maisnacht_b', k => { k.cam([960, 540, 1]);
    const b = { x: 613.6, y: 764, ppm: 19.18 }; // Anker 'baer', 30 m hoch = 575 Pixel
    kegel(k, [[914, 690, 800, 800, 46], [936, 690, 850, 812, 46]], .3, 20);
    k.draw(c => { schein(c, b.x, b.y - 300, 760, '205,228,255', .6); });
    k.prop('denkbaer', { at: [b.x, b.y, 400], s: 30 * b.ppm / 1000, shadow: false, lw: 1.1 });
  });
};
