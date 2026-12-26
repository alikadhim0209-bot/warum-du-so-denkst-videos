// Bilder pro Sekunde, einzige Stelle fuer alle JS-Werkzeuge (Python: bildrate.py). Folgen 1 bis 10 bleiben bei 30, alles Neue 60.
// Reihenfolge: Umgebung BILDRATE=30|60, sonst Folgenname (epNN-...) aus dem Aufruf, sonst 60.
const m = process.argv.slice(2).map(a => /(?:^|\/)ep(\d+)-/.exec(a)).find(Boolean);
const f = +process.env.BILDRATE || (m && +m[1] <= 10 ? 30 : 60);
if (f !== 30 && f !== 60) throw new Error('BILDRATE muss 30 oder 60 sein');
module.exports = f;
