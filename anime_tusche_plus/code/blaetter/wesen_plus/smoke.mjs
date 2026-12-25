// smoke.mjs – baut jede genannte Funktion eines Moduls und zeichnet einmal (fängt Ausnahmen/kaputte Formen). Aufruf: node smoke.mjs <modul> [fn …]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [modul, ...fns] = process.argv.slice(2), F = path.resolve(import.meta.dirname, '../../flach2d'), THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../../node_modules/three');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'smoke-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}'); const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
for (const f of fs.readdirSync(F).filter((n) => n.endsWith('.js'))) fs.writeFileSync(`${tmp}/${f}`, fs.readFileSync(`${F}/${f}`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href); const M = await lade(modul), { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d');
let bad = 0, wo = ''; const alt = Tusche.prototype._poly; Tusche.prototype._poly = function (p, ...r) { if (p.length < 3 || p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) { bad++; if (bad < 6) console.log('kaputte Form in', wo); } return alt.call(this, p, ...r); };
for (const fn of (fns.length ? fns : Object.keys(M).filter((k) => /^erstelle|^menge/.test(k)))) { wo = fn; try { const f = M[fn]({ ...STILE[3], _ss: 2 }, {}); f.aktualisiere(); console.log('ok', fn); } catch (e) { console.log('FEHLER', fn, e.message, (e.stack || '').split('\n').slice(1, 4).join(' | ').replace(/file:[^ ]*\//g, '')); } }
console.log(bad ? `${bad} kaputte Formen` : 'smoke ok'); fs.rmSync(tmp, { recursive: true, force: true });
