// pruef_skelett.mjs – prüft alle Haltungen von Blackbeard (Tusche Plus) ohne Rendern, in beiden Outfits. Aufruf: node blaetter/blackbeard_plus/pruef_skelett.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const F = path.resolve(import.meta.dirname, '../../flach2d'), THREE = process.env.THREE_PFAD || path.resolve(import.meta.dirname, '../../node_modules/three');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skelett-')); fs.writeFileSync(tmp + '/package.json', '{"type":"module"}');
const url = JSON.stringify(pathToFileURL(THREE + '/build/three.module.js').href);
for (const n of ['figur_blackbeard_plus', 'tusche_plus', 'tusche2d', 'form2d', 'stile']) fs.writeFileSync(`${tmp}/${n}.js`, fs.readFileSync(`${F}/${n}.js`, 'utf8').replace(/from 'three'/g, `from ${url}`));
const lade = (n) => import(pathToFileURL(`${tmp}/${n}.js`).href);
const { erstelleBlackbeard, GRENZEN, POSEN, MASSE, VERKUERZT, BEUGE_MAX } = await lade('figur_blackbeard_plus'), { STILE } = await lade('stile'), { Tusche } = await lade('tusche2d');
const fehler = new Map(), melde = (t) => fehler.set(t, (fehler.get(t) || 0) + 1);
let wo = ''; const alt = Tusche.prototype._poly;
Tusche.prototype._poly = function (p, ...r) { if (p.length < 3 || p.some((q) => !Number.isFinite(q[0]) || !Number.isFinite(q[1]))) melde(`${wo}: kaputte Form`); return alt.call(this, p, ...r); };
const GLIEDER = [['oberarm', 'unterarm', MASSE.oberarm], ['unterarm', 'hand', MASSE.unterarm], ['oberschenkel', 'unterschenkel', MASSE.oberschenkel], ['unterschenkel', 'fuss', MASSE.unterschenkel]];
// Zustände, mit denen jede Pose zusätzlich gezeichnet wird (Mund offen, Finsternis, Wind, Kopf gedreht, Dinge in der Hand)
const ZUSATZ = [{}, { mundAuf: 1 }, { dunkel: 0.5, dunkelT: 1.3 }, { dunkel: 1, dunkelHand: 'beide', dunkelT: 2.2 }, { wind: 1, windY: -1, dreh: 0.4, nick: -1 }, { wind: -1, dreh: -0.4, nick: 1, wackel: 1, lid: 0 }, { halt: { L: 'teller', R: 'kuchen' } }, { hand: { L: 'zeigen', R: 'faust' } }, { hand: { L: 'offen', R: 'zeigen' }, dunkel: 0.8 }];
for (const outfit of ['bord', 'mantel']) {
  const fig = erstelleBlackbeard({ ...STILE[3], _ss: 2 }, { outfit });
  for (const p of Object.keys(POSEN)) for (const g of fig.gesichter) for (const [zi, zu] of ZUSATZ.entries()) {
    if (zi && g !== 'standard' && g !== 'lachen') continue;
    wo = `${outfit}/${p}/${g}/${zi}`; fig.pose(p).gesicht(g); Object.assign(fig.zustand, { mundAuf: 0, dunkel: 0, wind: 0, windY: 0, dreh: 0, wackel: 0 }, JSON.parse(JSON.stringify(zu))); fig.aktualisiere();
    if (zi) continue;
    const w = fig.punkte(), kurz = VERKUERZT.includes(p);
    for (const X of ['L', 'R']) {
      for (const [a, b, soll] of GLIEDER) {
        const u = w[`${a}_${X}`].p, v = w[`${b}_${X}`].p, l = Math.hypot(u[0] - v[0], u[1] - v[1]);
        if (kurz && a === 'oberschenkel') { if (l > soll + 0.5) melde(`${p}: ${a}_${X} ist ${l.toFixed(0)}, länger als ${soll}`); continue; }
        if (Math.abs(l - soll) > (kurz ? 6 : 0.5)) melde(`${p}: ${a}_${X} ist ${l.toFixed(0)} statt ${soll} lang`);
      }
      const s = X === 'L' ? 1 : -1; if (s * (w['oberarm_' + X].p[0] - w.brust.p[0]) < 60) melde(`${p}: Schulter ${X} auf der falschen Seite`);
      if (s * w['hand_' + X].p[0] < 0) melde(`${p}: Hand ${X} über der Körpermitte`);
      if (Math.abs(w['fuss_' + X].p[1] - MASSE.knoechel) > 3) melde(`${p}: Fuß ${X} nicht am Boden (${(w['fuss_' + X].p[1] - MASSE.knoechel).toFixed(1)})`);
    }
    for (const n in fig.knochen) { const gr = GRENZEN[n.split('_')[0]]; if (gr && Math.abs(fig.knochen[n].rotation.z) > gr - 1e-6) melde(`${p}: ${n} am Anschlag`); }
    for (const X of ['L', 'R']) if (Math.abs(fig.knochen['unterarm_' + X].rotation.z) > BEUGE_MAX) melde(`${p}: Ellbogen ${X} zu stark gebeugt (${fig.knochen['unterarm_' + X].rotation.z.toFixed(2)})`);
  }
}
// ÜBERGÄNGE: posenFolge im Film mischt die ROHEN Gelenkwinkel zweier Posen. Hier wird jedes Paar in 30 Schritten gemischt (ohne Zeichnen).
// Fehler: ein Gelenk läuft über seine Grenze (die Figur stellt es zurück → die Hand springt), eine Hand wandert über die Körpermitte,
// der Unterarm dreht mehr als 3,6 (fast eine ganze Runde), oder die Hand springt zwischen zwei Schritten.
// NIE = Paare, die im Film nicht direkt hintereinander stehen dürfen (stehen so auch im Kopf der Figur-Datei). Jedes andere Paar muss sauber sein.
const zuTeller = ['kuchen', 'essen', 'lachen_teller', 'abwinken_teller'];
const NIE = (a, b) => (a === 'essen' || b === 'essen') && [a, b].some((p) => /^abwinken|reichen/.test(p));
{
  const fig = erstelleBlackbeard({ ...STILE[3], _ss: 2 }, { outfit: 'bord' }), K = fig.knochen, nw = (v) => Math.atan2(Math.sin(v), Math.cos(v)), lies = (p) => {
    fig.pose(p); const r = { rot: {}, pos: {} }; for (const n in K) { r.rot[n] = K[n].rotation.z; r.pos[n] = [K[n].position.x, K[n].position.y]; } return r; };
  const T = Object.fromEntries(Object.keys(POSEN).map((p) => [p, lies(p)])), schlecht = [];
  for (const a of Object.keys(POSEN)) for (const b of Object.keys(POSEN)) {
    if (a === b) continue;
    const A = T[a], Bp = T[b], grund = new Set(); let alt = null;
    for (const X of ['L', 'R']) if (Math.abs(Bp.rot['unterarm_' + X] - A.rot['unterarm_' + X]) > 3.6) grund.add(`Unterarm ${X} dreht ${Math.abs(Bp.rot['unterarm_' + X] - A.rot['unterarm_' + X]).toFixed(1)}`);
    for (let i = 0; i <= 30; i++) {
      const k = i / 30;
      for (const n in K) { K[n].rotation.z = A.rot[n] + (Bp.rot[n] - A.rot[n]) * k; K[n].position.set(A.pos[n][0] + (Bp.pos[n][0] - A.pos[n][0]) * k, A.pos[n][1] + (Bp.pos[n][1] - A.pos[n][1]) * k, 0); }
      for (const n in K) { const g = GRENZEN[n.split('_')[0]]; if (g && Math.abs(nw(K[n].rotation.z)) > g + 0.02) grund.add(`${n} über der Grenze`); }
      const w = fig.punkte(), h = { L: [...w.hand_L.p], R: [...w.hand_R.p] };
      for (const X of ['L', 'R']) {
        if ((X === 'L' ? 1 : -1) * h[X][0] < 0) grund.add(`Hand ${X} über der Körpermitte`);
        if (alt && Math.hypot(h[X][0] - alt[X][0], h[X][1] - alt[X][1]) > 110) grund.add(`Hand ${X} springt`);
      }
      alt = h;
    }
    if (grund.size && !NIE(a, b)) melde(`Übergang ${a} → ${b}: ${[...grund].join(', ')}`);
    if (!grund.size && NIE(a, b)) melde(`Übergang ${a} → ${b} steht in NIE, ist aber sauber`);
    if (grund.size) schlecht.push(`${a} → ${b}`);
  }
  console.log(`Übergänge: ${Object.keys(POSEN).length * (Object.keys(POSEN).length - 1)} Paare gemischt, ${schlecht.length} davon gesperrt (NIE): ${schlecht.join(' · ')}`);
  void zuTeller;
}
fs.rmSync(tmp, { recursive: true, force: true });
for (const [t, n] of fehler) console.log('FEHLER', t, `(${n}x)`); console.log(fehler.size ? `${fehler.size} Fehlerarten` : 'OK: Skelett, Gelenkgrenzen, Füße und Formen in Ordnung');
process.exitCode = fehler.size ? 1 : 0;
