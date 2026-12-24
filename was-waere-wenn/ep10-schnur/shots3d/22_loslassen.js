// Kapitel 22 loslassen, Teil D. Zwei Haelften: _teil_d_22a.js und _teil_d_22b.js
module.exports = (S, T) => { const H = require('./_h')(S, T, 22), D = require('./_teil_d')(H); require('./_teil_d_22a')(H, D, T, S); require('./_teil_d_22b')(H, D, T, S); };
