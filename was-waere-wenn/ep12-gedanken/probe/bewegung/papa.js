// node ep12-gedanken/probe/bewegung/papa.js [von bis schritt]  -> build/maisfahrt/papa/p0000.png ... (Tafel in der Kabine, vor maisfahrt.py rechnen)
process.env.V2 = '1'; process.env.FPS = '60'; const path = require('path'), fs = require('fs'), R = path.join(__dirname, '../../..'), C = require(path.join(R, 'engine/core.js'));
const d = process.env.PAPA_AUS = path.join(R, 'build/maisfahrt/papa'); fs.mkdirSync(d, { recursive: true });
(async () => { const E = C.loadEpisode('ep12-gedanken/probe/bewegung'); await C.preload(E, E.shots); const x = C.createCanvas(C.W, C.H).getContext('2d'), [a, b, s] = [2, 3, 4].map((i, j) => +(process.argv[i] ?? [0, 480, 1][j])); for (let f = a; f < b; f += s) C.frame(E, x, f / 60); console.log('fertig'); })();
