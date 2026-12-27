// Kapitel 16 leuchtturm (Teil C). Zeilen 1 bis 6 stehen in _teil_c_16a.js, Zeilen 7 bis 12 in _teil_c_16b.js
module.exports = (S, T) => { const H = require('./_h')(T), C = require('./_teil_c')(T, H), W = require('./_teil_c_sturm')(T, H); for (const f of ['./_teil_c_16a', './_teil_c_16b']) require(f)(S, T, H, C, W); };
