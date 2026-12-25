// pruef_skelett.mjs (Gruppe crew1x) – prüft alle Haltungen aller Fassungen ohne Rendern. Aufruf: node pruef_skelett.mjs <zorox|namix|lysopx|sanjix> [fassung …]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [name, ...fassungen] = process.argv.slice(2);
const TAB = { zorox: ['figur_zorox_plus', 'erstelleZoroX', [228, 212, 372, 356]], namix: ['figur_namix_plus', 'erstelleNamiX', [205, 192, 360, 350]], lysopx: ['figur_lysopx_plus', 'erstelleLysopX', [220, 208, 370, 350]], sanjix: ['figur_sanjix_plus', 'erstelleSanjiX', [226, 210, 388, 370]] };
const [datei, fn, M] = TAB[name];
const F = path.resolve(import.meta.dirname, '../../flach2d'), THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../../node_modules/three');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skelett-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
for (const n of [datei, 'tusche_plus', 'tusche2d', 'form2d', 'stile']) fs.writeFileSync(`${tmp}/${n}.js`, fs.readFileSync(`${F}/${n}.js`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const mod = await lade(datei), { GRENZEN, POSEN } = mod, LUFT = mod.POSEN_LUFT ?? [], { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d');
const fehler = new Map(), melde = (t) => fehler.set(t, (fehler.get(t) || 0) + 1);
let wo = ''; const alt = Tusche.prototype._poly;
Tusche.prototype._poly = function (p, ...r) { if (p.length < 3 || p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) melde(`${wo}: kaputte Form`); return alt.call(this, p, ...r); };
const GLIEDER = [['oberarm', 'unterarm', M[0]], ['unterarm', 'hand', M[1]], ['oberschenkel', 'unterschenkel', M[2]], ['unterschenkel', 'fuss', M[3]]];
const liste = fassungen.length ? fassungen : [undefined]; let n = 0;
for (const fa of liste) {
  const fig = mod[fn]({ ...STILE[3], _ss: 2 }, { fassung: fa });
  for (const p of Object.keys(POSEN)) for (const g of fig.gesichter) {
    wo = `${fa ?? ''}/${p}/${g}`; n++; fig.pose(p).gesicht(g).aktualisiere(); const w = fig.punkte();
    for (const X of ['L', 'R']) {
      for (const [a, b, soll] of GLIEDER) { const u = w[`${a}_${X}`].p, v = w[`${b}_${X}`].p, l = Math.hypot(u[0] - v[0], u[1] - v[1]); if (Math.abs(l - soll) > 0.5 && !(fig.zustand.dehn?.[X] > 1 && a === 'unterarm')) melde(`${fa}/${p}: ${a}_${X} ist ${l.toFixed(0)} statt ${soll} lang`); }
      if (!LUFT.includes(p) && Math.abs(w['fuss_' + X].p[1] - 70) > 3) melde(`${fa}/${p}: Fuß ${X} nicht am Boden (${(w['fuss_' + X].p[1] - 70).toFixed(1)})`);
    }
    for (const k in fig.knochen) { const gr = GRENZEN[k.split('_')[0]]; if (gr && Math.abs(fig.knochen[k].rotation.z) > gr - 1e-6) melde(`${fa}/${p}: ${k} am Anschlag`); }
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
for (const [t, c] of fehler) console.log('FEHLER', t, `(${c}x)`); console.log(fehler.size ? `${fehler.size} Fehlerarten (${n} Bilder)` : `OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung (${n} Bilder)`); process.exitCode = fehler.size ? 1 : 0;
