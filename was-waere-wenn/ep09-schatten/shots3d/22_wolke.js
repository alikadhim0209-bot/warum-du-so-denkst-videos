// Kapitel 22, zwei Haelften in eigenen Dateien. HALB=a|b laedt zum Bauen nur eine davon.
module.exports = (S, T) => { const h = process.env.HALB; if (h !== 'b') require('./_wolke_a')(S, T); if (h !== 'a') require('./_wolke_b')(S, T); };
