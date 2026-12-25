// pruef_skelett.mjs (Gruppe dorf) – prüft alle Haltungen × Gesichter ohne Rendern. Aufruf: node pruef_skelett.mjs [figurname …]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const F = path.resolve(import.meta.dirname, '../../flach2d'), THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../../node_modules/three');
const REG = {
  garp: ['figur_garp_plus', 'erstelleGarp', {}], dadan: ['figur_dadan_plus', 'erstelleDadan', {}],
  higuma: ['figur_bandit_plus', 'erstelleBandit', { nr: 0 }], bandit1: ['figur_bandit_plus', 'erstelleBandit', { nr: 1 }], bandit2: ['figur_bandit_plus', 'erstelleBandit', { nr: 2 }], bandit3: ['figur_bandit_plus', 'erstelleBandit', { nr: 3 }], bandit4: ['figur_bandit_plus', 'erstelleBandit', { nr: 4 }], bandit5: ['figur_bandit_plus', 'erstelleBandit', { nr: 5 }],
  ben: ['figur_shankscrew_plus', 'erstelleShanksCrew', { nr: 0 }], lou: ['figur_shankscrew_plus', 'erstelleShanksCrew', { nr: 1 }], yasopp: ['figur_shankscrew_plus', 'erstelleShanksCrew', { nr: 2 }], crew3: ['figur_shankscrew_plus', 'erstelleShanksCrew', { nr: 3 }], crew4: ['figur_shankscrew_plus', 'erstelleShanksCrew', { nr: 4 }], crew5: ['figur_shankscrew_plus', 'erstelleShanksCrew', { nr: 5 }],
  rayleigh: ['figur_rayleigh_plus', 'erstelleRayleigh', {}], rayleighnass: ['figur_rayleigh_plus', 'erstelleRayleigh', { nass: true }],
  corby: ['figur_corby_plus', 'erstelleCorby', {}], alvida: ['figur_corby_plus', 'erstelleAlvida', {}],
};
const welche = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(REG);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skelett-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
for (const n of ['tusche_plus', 'tusche2d', 'form2d', 'stile', 'hilf_dorf_plus', ...new Set(welche.map((w) => REG[w][0]))]) fs.writeFileSync(`${tmp}/${n}.js`, fs.readFileSync(`${F}/${n}.js`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d'), { GRENZEN } = await lade('hilf_dorf_plus');
const fehler = new Map(), melde = (t) => fehler.set(t, (fehler.get(t) || 0) + 1);
let wo = ''; const alt = Tusche.prototype._poly;
Tusche.prototype._poly = function (p, ...r) { if (p.length < 3 || p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) melde(`${wo}: kaputte Form`); return alt.call(this, p, ...r); };
for (const name of welche) {
  const [d, fn, op] = REG[name], mod = await lade(d), fig = mod[fn]({ ...STILE[3], _ss: 2 }, op), M = fig.masse;
  const GLIEDER = [['oberarm', 'unterarm', M.oberarm], ['unterarm', 'hand', M.unterarm], ['oberschenkel', 'unterschenkel', M.oberschenkel], ['unterschenkel', 'fuss', M.unterschenkel]];
  const POS = name === 'alvida' ? mod.POSEN_ALVIDA : mod.POSEN; for (const p of Object.keys(POS)) for (const g of fig.gesichter) {
    wo = `${name}/${p}/${g}`; fig.pose(p).gesicht(g).aktualisiere(); const w = fig.punkte();
    for (const X of ['L', 'R']) {
      for (const [a, b, soll] of GLIEDER) { const u = w[`${a}_${X}`].p, v = w[`${b}_${X}`].p, l = Math.hypot(u[0] - v[0], u[1] - v[1]); if (Math.abs(l - soll) > 0.5) melde(`${name}/${p}: ${a}_${X} ist ${l.toFixed(0)} statt ${soll.toFixed(0)} lang`); }
      const s = X === 'L' ? 1 : -1; if (s * (w['oberarm_' + X].p[0] - w.brust.p[0]) < 40) melde(`${name}/${p}: Schulter ${X} auf der falschen Seite`);
      if (Math.abs(w['fuss_' + X].p[1] - M.knoechel) > 3 && !(name.startsWith('rayleigh') && p === 'schwimmen_ankommen' && X === 'R')) melde(`${name}/${p}: Fuß ${X} nicht am Boden (${(w['fuss_' + X].p[1] - M.knoechel).toFixed(1)})`);
    }
    for (const n in fig.knochen) { const gr = GRENZEN[n.split('_')[0]]; if (gr && Math.abs(fig.knochen[n].rotation.z) > gr - 1e-6) melde(`${name}/${p}: ${n} am Anschlag`); }
  }
  console.log(name, 'geprüft:', Object.keys(POS).join(','));
}
fs.rmSync(tmp, { recursive: true, force: true });
for (const [t, n] of fehler) console.log('FEHLER', t, `(${n}x)`); console.log(fehler.size ? `${fehler.size} Fehlerarten` : 'OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung'); process.exitCode = fehler.size ? 1 : 0;
