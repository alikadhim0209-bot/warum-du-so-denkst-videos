// Kapitel 22 "zehn" (Teil D). Zwei Haelften: _22a.js = Zeile 1 bis 16, _22b.js = Zeile 17 bis 36. TEILD=a|b laedt zum Bauen nur eine.
module.exports = (S, T) => { const t = process.env.TEILD; if (t !== 'b') require('./_22a')(S, T); if (t !== 'a') require('./_22b')(S, T); };
