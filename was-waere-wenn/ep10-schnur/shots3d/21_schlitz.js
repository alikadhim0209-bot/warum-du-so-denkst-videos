// Kapitel 21 schlitz, Teil D. Zwei Haelften: _teil_d_21a.js und _teil_d_21b.js
module.exports = (S, T) => { const H = require('./_h')(S, T, 21), D = require('./_teil_d')(H); require('./_teil_d_21a')(H, D, T, S); require('./_teil_d_21b')(H, D, T, S); };
