#!/usr/bin/env node
/* V2=1 node engine/regeln.js <ep> [kapitel ...]   misst die Bildregeln aus LANGFILM.md nach, ohne ein Bild zu rechnen (wenige Sekunden).
   FEHLER (Ende mit Code 1): Beine laufen, der Koerper bleibt stehen (ab 0,4 s, Fuesse im Bild). Absicht (Laufband, Eis): in k.actor aufDerStelle: 'Grund' setzen.
   ANSEHEN: dasselbe, solange die Kamerafahrt noch fehlt.
   HINWEIS: Schnitttempo, lange Einstellungen, zweimal dasselbe Bild hintereinander (Absicht: Shot-Option wieder: 'Grund').
   Kapitel ohne fertige Szenendatei und Einstellungen, die sich nicht auswerten lassen, werden genannt und zaehlen nicht mit. */
if (process.env.V2 === undefined) process.env.V2 = '1';
const C = require('./core'), F3 = C.F3, W = C.W, H = C.H, [, , ep, ...nur] = process.argv;
if (!ep) { console.error('Aufruf: V2=1 node engine/regeln.js <ep> [kapitel ...]'); process.exit(2); }
const KURZ = 1.5, LANG = 6, DT = .1, GEHT = ['walk', 'run'], isKf = v => Array.isArray(v) && Array.isArray(v[0]) && typeof v[0][0] === 'number';
const E = C.loadEpisode(ep), unbekannt = nur.filter(n => !E.chapters.some(c => c.id === n));
if (unbekannt.length) { console.error('Kapitel unbekannt:', unbekannt.join(' '), '| vorhanden:', E.chapters.map(c => c.id).join(' ')); process.exit(2); }
const alle = E.shots.filter(s => !nur.length || nur.includes(s.ch.id)), S = alle.filter(s => !s.id.endsWith('#0')), leer = alle.filter(s => s.id.endsWith('#0')).map(s => s.ch.id);
// Kamerafahrt noch nicht gerechnet: Ersatzkamera, damit wenigstens die Wege der Figuren pruefbar sind
const echt = F3.leer, ohneFahrt = new Set(); F3.leer = s => { try { return echt(s); } catch (e) { ohneFahrt.add(s.id); return { ersatz: true, kam: ERSATZ, F: { name: s.opt.fahrt, anker: {}, stuetzen: [] } }; } };
const ERSATZ = [0, -8, 1.5, 1, 0, 0, 0, 0, -1, 0, 1, 0, 1600]; // Ort, rechts, unten, vorn, Brennweite
// Hier zaehlen nur Wege und Zeiten: nichts wirklich zeichnen
const R = require('./rig'), PR = require('./props'), FX = require('./fx'), nix = () => { }; R.drawChar = () => ({ head: [0, -600], hip: [0, -300], neck: [0, -480], handL: [-90, -300], handR: [90, -300], nah: 1, tempo: 0 });
require('./rig2').spiel = nix; F3.setzen = nix; PR.draw = nix; for (const f in FX) if (typeof FX[f] === 'function') FX[f] = nix;
// Alte 2D-Kulissen: nur die Anker lesen, kein Bild
const fs = require('fs'), path = require('path'), ohneKulisse = new Set(); for (const s of S) if (!s.opt.fahrt && !C.plates.has(s.set)) { const f = path.join(C.ROOT, 'build/plates', s.set + '.json'); if (fs.existsSync(f)) C.plates.set(s.set, { name: s.set, anchors: JSON.parse(fs.readFileSync(f)).anchors, v: new Map() }); else ohneKulisse.add(s.id); }
const wtBei = (rec, t) => { let w = t; for (const [a, b] of rec.freeze) { const A = Math.max(0, a); if (t > A) w -= Math.min(t, b) - A; } return Math.max(0, w); };
const beinBei = (l, t) => { if (!isKf(l)) return l; let i = 0; while (i + 1 < l.length && t >= l[i + 1][0]) i++; return l[i][1]; };
const nenntAnker = at => typeof at === 'string' || (Array.isArray(at) && at.some(q => Array.isArray(q) && typeof q[1] === 'string'));
const fehler = [], ansehen = [], offen = [];
for (const s of S) {
  const fn = s.fn, lauf = new Map(); // Figur -> [[t, Beine bewegen sich?, Ort, Uhr der Figur (steht sie, ist die Figur eingefroren)]]
  s.fn = k => {
    fn(k); const rec = k.rec; k.rec = null; const actor = k.actor; let n;
    k.actor = (name, o = {}) => {
      const r = actor.call(k, name, o), frei = o.free === undefined ? !!(E.cast[name] || {}).free : o.free, tt = frei ? k.t : k.wt, key = name + '|' + n++;
      if (o.aufDerStelle || (rec.freeze.some(([a, b]) => k.t >= a && k.t < b) && !frei)) return r;
      const welt = k.q3 && o.welt !== undefined, zahl = (v, t) => v === undefined ? 0 : isKf(v) ? C.kf(v, t) : v;
      let p; if (welt) { const q = F3.ortWelt(k, o.welt, tt); p = [q[0] + zahl(o.dx, tt) / r.ppm, q[1], 0]; } else { const q = k._at(o.at || [960, 940, 330], tt); p = [(q.x + zahl(o.dx, tt)) / q.ppm, q.y / q.ppm, 3 * Math.log(q.ppm)]; } // Ort in Metern, dritte Zahl: naeher kommen in alten 2D-Kulissen
      const v2 = o.dreh !== undefined || o.blick !== undefined || o.zu !== undefined || o.kopf !== undefined || !!o.ruhig, ausWeg = v2 && o.freq === undefined && (welt ? isKf(o.welt) : isKf(o.dx) || isKf(o.at)); // Schritte kommen aus dem Weg: Beine stehen mit dem Koerper
      const sichtbar = (k.q3 && k.q3.ersatz) || (r.y < H + 20 && r.x > -80 && r.x < W + 80);
      const st = GEHT.includes(beinBei(o.legs, tt)) && !ausWeg && sichtbar && !(ohneKulisse.has(s.id) && !welt && nenntAnker(o.at)) && zahl(o.alpha === undefined ? 1 : o.alpha, tt) > .05;
      if (!lauf.has(key)) lauf.set(key, []); lauf.get(key).push([k.t, st, p, tt + (o.phase || 0)]); return r;
    };
    for (let t = 0; t < s.d; t += DT) { k.t = t; k.T = s.t0 + t; k.wt = wtBei(rec, t); n = 0; k.hud = []; fn(k); }
    k.actor = actor; k.rec = rec;
  };
  globalThis.regelnEins = () => { C.recOf(E, s); }; try { require('vm').runInThisContext('regelnEins()', { timeout: 1500 }); } catch (e) { offen.push(`${s.id}: ${e.message.split('\n')[0].slice(0, 90)}`); s.fn = fn; continue; }
  s.fn = fn;
  const je = new Map();
  for (const [key, L] of lauf) {
    const steht = L.map(([t, geht], i) => { if (!geht) return [t, false]; const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)]; return [t, b[0] > a[0] && Math.abs(b[3] - a[3]) > .02 && Math.hypot(...b[2].map((v, j) => v - a[2][j])) / (b[0] - a[0]) < .1]; }); // langsamer als 0,1 m/s
    let von = null, vor = 0; for (const [t, st] of [...steht, [Infinity, false]]) { if (von !== null && (!st || t - vor > 2.5 * DT)) { if (vor + DT - von >= .4 - 1e-6) { const z = `${von.toFixed(1)}-${Math.min(s.d, vor + DT).toFixed(1)} s`; je.set(z, (je.get(z) || new Set()).add(key.split('|')[0])); } von = null; } if (st && von === null) von = t; vor = t; }
  }
  for (const [z, wer] of je) (ohneFahrt.has(s.id) ? ansehen : fehler).push(`${s.id} (Zeile ${s.line}) ${z}: ${[...wer].join(', ')}`);
}
// ---------- Schnitt ----------
const pro = (a, b) => b ? Math.round(100 * a / b) + ' %' : '-', med = L => { const q = [...L].sort((a, b) => a - b), n = q.length; return n ? (q[(n - 1) >> 1] + q[n >> 1]) / 2 : 0; };
const zeile = (n, L) => console.log(`  ${n.padEnd(16)} ${String(L.length).padStart(4)} Einstellungen | Median ${med(L).toFixed(2)} s | unter ${KURZ} s: ${pro(L.filter(d => d < KURZ).length, L.length)} | laengste ${Math.max(...L).toFixed(1)} s`);
console.log(`Schnitt ${ep}: Ziel etwa die Haelfte unter ${KURZ} s (45 bis 55 %), stille und ernste Kapitel duerfen darunter liegen`);
for (const c of E.chapters) { const L = S.filter(s => s.ch === c).map(s => s.d); if (L.length) zeile(c.id, L); } if (S.length) zeile('GESAMT', S.map(s => s.d));
const lang = S.filter(s => s.d > LANG); if (lang.length) console.log(`HINWEIS laenger als ${LANG} s:`, lang.map(s => `${s.id} ${s.d.toFixed(1)}`).join(', '));
const bild = s => s.rec && JSON.stringify([s.opt.fahrt || s.set, s.rec.cam || 0, s.rec.weg === undefined ? 0 : s.rec.weg]), dop = S.filter((s, i) => i && S[i - 1].ch === s.ch && !s.opt.wieder && s.rec && bild(s) === bild(S[i - 1]));
if (dop.length) console.log('HINWEIS gleiches Bild wie die Einstellung davor:', dop.map(s => s.id).join(', '));
if (leer.length) console.log('NICHT GEPRUEFT, keine Szenendatei:', leer.join(' '));
if (offen.length) console.log(`NICHT GEPRUEFT, nicht auswertbar (${offen.length} Einstellungen):\n  ` + offen.join('\n  '));
if (ohneKulisse.size) console.log(`HINWEIS ${ohneKulisse.size} Einstellungen mit fehlender 2D-Kulisse: Figuren an benannten Ankern nicht auf Laufen geprueft`);
if (ohneFahrt.size) console.log(`HINWEIS ${ohneFahrt.size} Einstellungen ohne gerechnete Fahrt, mit Ersatzkamera geprueft`);
if (ansehen.length) console.log(`ANSEHEN Beine laufen, Koerper steht, Kamera noch unbekannt (${ansehen.length}): Fahrt als Entwurf rechnen und neu pruefen\n  ` + ansehen.join('\n  '));
console.log(fehler.length ? `FEHLER Beine laufen, Koerper steht (${fehler.length}):\n  ` + fehler.join('\n  ') : `Laufen auf der Stelle: kein Fehler in ${S.length - offen.length} geprueften Einstellungen`);
process.exit(fehler.length ? 1 : 0);
