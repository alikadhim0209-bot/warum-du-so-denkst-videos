// 26 hochgucken (Teil E): Papa sieht DU zum ersten Mal an. Drei Abschnitte: _26a (Z1-Z4), _26b (Z5-Z11), _26c (Z12-Z19). Gemeinsames in _teil_e.js.
module.exports = (S, X) => { const E = require('./_teil_e')(X); for (const t of ['a', 'b', 'c']) require('./_26' + t)(S, X, E); };
