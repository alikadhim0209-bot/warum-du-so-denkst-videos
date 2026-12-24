// Kapitel 21 "kreis" (Teil D). Zwei Haelften: _21a.js = Zeile 1 bis 14, _21b.js = Zeile 15 bis 28. TEILD=a|b laedt zum Bauen nur eine.
module.exports = (S, T) => { const t = process.env.TEILD; if (t !== 'b') require('./_21a')(S, T); if (t !== 'a') require('./_21b')(S, T); };
