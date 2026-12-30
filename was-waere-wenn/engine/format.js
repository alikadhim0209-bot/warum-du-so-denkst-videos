// Bildgroesse, einzige Stelle fuer alle JS-Werkzeuge (Python: format.py). Folgen epNN- bleiben 1920x1080, Kurzgeschichten kNN- rechnen echt hochkant 1080x1920.
// Reihenfolge: Umgebung FORMAT=hoch|quer, sonst Ordnername aus dem Aufruf. LB = Bezugsbreite fuer Linsen: gleiche Linse = gleiche Groesse der Figuren in beiden Formaten.
const hoch = process.env.FORMAT ? process.env.FORMAT === 'hoch' : process.argv.slice(2).some(a => /(?:^|\/)k\d\d-/.test(a));
process.env.FORMAT = hoch ? 'hoch' : 'quer'; // fuer fahrt.py und Unterprozesse
module.exports = { W: hoch ? 1080 : 1920, H: hoch ? 1920 : 1080, LB: 1920, hoch };
