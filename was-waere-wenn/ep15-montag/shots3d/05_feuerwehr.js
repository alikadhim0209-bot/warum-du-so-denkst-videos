// 05 feuerwehr (Teil D): Z1 bis Z11 in _05a.js, Z12 bis Z20 in _05b.js
module.exports = (S, T) => { for (const f of ['./_05a', './_05b']) { let m; try { m = require(f); } catch (e) { if (e.code === 'MODULE_NOT_FOUND' && e.message.includes(f)) continue; throw e; } m(S, T); } };
