#!/usr/bin/env node
// visual_qa.mjs – Visual-Quality-Pruefung gerenderter Bilder (Teil der Visual Quality Engine, 12.12.2026).
// Ohne npm-Pakete: ffmpeg liest PNG/JPG/MP4 als Rohdaten, Node rechnet.
//
//   node visual_qa.mjs <bild.png|ordner|video.mp4> [...] [--fps 1] [--json bericht.json] [--szene vq_bericht.json]
//
//   Prueft je Bild: Ueber-/Unterbelichtung, Schwarz-/Weissbild, flaches Licht (fehlende Schatten/Lichtfuehrung),
//   Lichthof (zu starker Bloom), Rauschen, Unschaerfe, Farbstich, schwarze Raender (Renderfehler).
//   --szene: Szenen-Bericht aus render.mjs --bericht (Licht, Schatten, Materialien, Bloom, Kamera) mit einlesen.
//   Grenzen: kern/visual_quality.json -> qa.  Ausgabe: ERROR / WARNING / INFO / PASS je Pruefung, am Ende Gesamtstufe.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const CFG = JSON.parse(fs.readFileSync(path.resolve(HIER, '..', 'kern', 'visual_quality.json'), 'utf8'));
const Q = CFG.qa;

const argv = process.argv.slice(2);
const opt = (n, std) => { const i = argv.indexOf('--' + n); return i < 0 ? std : argv[i + 1]; };
const FPS = Number(opt('fps', 1));
const JSON_AUS = opt('json', null);
const SZENE = opt('szene', null);
const eingaben = argv.filter((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')));
if (!eingaben.length) { console.error('Aufruf: node visual_qa.mjs <bild|ordner|video> [...] [--fps 1] [--json datei] [--szene bericht.json]'); process.exit(1); }

const BILD = /\.(png|jpe?g|webp|bmp)$/i, VIDEO = /\.(mp4|mov|mkv|webm)$/i;
const dateien = [];
for (const e of eingaben) {
  const p = path.resolve(e);
  if (fs.statSync(p).isDirectory()) for (const n of fs.readdirSync(p).sort()) { if (BILD.test(n)) dateien.push(path.join(p, n)); }
  else dateien.push(p);
}

function groesse(datei) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', datei], { encoding: 'utf8' });
  const [w, h] = r.stdout.trim().split(',').map(Number);
  return { w, h };
}
/** Rohbilder (rgb24) einer Datei: Bild -> 1, Video -> fps Bilder je Sekunde. */
function lese(datei) {
  const { w, h } = groesse(datei);
  const args = ['-v', 'error', '-i', datei];
  if (VIDEO.test(datei)) args.push('-vf', `fps=${FPS}`);
  args.push('-f', 'rawvideo', '-pix_fmt', 'rgb24', '-');
  const r = spawnSync('ffmpeg', args, { maxBuffer: 2 ** 31 });
  if (r.status !== 0) throw new Error('ffmpeg: ' + r.stderr);
  const n = w * h * 3, bilder = [];
  for (let o = 0; o + n <= r.stdout.length; o += n) bilder.push(r.stdout.subarray(o, o + n));
  return { w, h, bilder };
}

function pruefe(px, w, h) {
  const N = w * h;
  const L = new Float32Array(N);
  let summe = 0, clip = 0, schwarz = 0, sr = 0, sg = 0, sb = 0;
  const hist = new Uint32Array(256);
  for (let i = 0, j = 0; i < N; i++, j += 3) {
    const r = px[j], g = px[j + 1], b = px[j + 2];
    const l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    L[i] = l; summe += l; hist[Math.min(255, Math.round(l * 255))]++;
    if (r >= 254 || g >= 254 || b >= 254) clip++;
    if (l < 0.02) schwarz++;
    sr += r; sg += g; sb += b;
  }
  const pz = (q) => { let a = 0; const z = q * N; for (let k = 0; k < 256; k++) { a += hist[k]; if (a >= z) return k / 255; } return 1; };
  const mittel = summe / N, p1 = pz(0.01), p5 = pz(0.05), p95 = pz(0.95), p99 = pz(0.99);
  // Lichthof (Bloom): Helligkeit im nahen Ring um sehr helle Kerne (> 0.92) minus Helligkeit im fernen Ring.
  // Ein starker Bloom hebt den nahen Ring weich an; helle Waende ohne Kerne zaehlen nicht.
  const K = new Uint8Array(N); let kern = 0;
  for (let i = 0; i < N; i++) if (L[i] > 0.92) { K[i] = 1; kern++; }
  const R1 = Math.max(4, Math.round(w * 0.015)), R2 = Math.max(10, Math.round(w * 0.05));
  const ii = new Uint32Array((w + 1) * (h + 1)); // Integralbild der Kerne
  for (let y = 0; y < h; y++) { let z = 0; for (let x = 0; x < w; x++) { z += K[y * w + x]; ii[(y + 1) * (w + 1) + x + 1] = ii[y * (w + 1) + x + 1] + z; } }
  const kasten = (x, y, r) => { const x0 = Math.max(0, x - r), y0 = Math.max(0, y - r), x1 = Math.min(w, x + r + 1), y1 = Math.min(h, y + r + 1);
    return ii[y1 * (w + 1) + x1] - ii[y0 * (w + 1) + x1] - ii[y1 * (w + 1) + x0] + ii[y0 * (w + 1) + x0]; };
  let n1 = 0, s1 = 0, n2 = 0, s2 = 0;
  if (kern) for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    const i = y * w + x; if (K[i]) continue;
    if (kasten(x, y, R1) > 0) { n1++; s1 += L[i]; } else if (kasten(x, y, R2) > 0) { n2++; s2 += L[i]; }
  }
  const hof = n1 && n2 ? s1 / n1 - s2 / n2 : 0;
  // Rauschen (Immerkaer 1996) und Schaerfe (Varianz des Laplace) auf Luminanz 0..255
  let rs = 0, lapS = 0, lapQ = 0, m = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    const v = (L[i - w - 1] - 2 * L[i - w] + L[i - w + 1] - 2 * L[i - 1] + 4 * L[i] - 2 * L[i + 1] + L[i + w - 1] - 2 * L[i + w] + L[i + w + 1]) * 255;
    rs += Math.abs(v);
    const lap = (L[i - w] + L[i + w] + L[i - 1] + L[i + 1] - 4 * L[i]);
    lapS += lap; lapQ += lap * lap; m++;
  }
  const rauschen = Math.sqrt(Math.PI / 2) * rs / (6 * (w - 2) * (h - 2));
  const lapVar = lapQ / m - (lapS / m) ** 2;
  // schwarze Raender (Zeilen/Spalten komplett schwarz)
  const zeileSchwarz = (y) => { for (let x = 0; x < w; x += 2) if (L[y * w + x] > 0.006) return false; return true; };
  let rand = 0; for (let y = 0; y < h && zeileSchwarz(y); y++) rand++; for (let y = h - 1; y >= 0 && zeileSchwarz(y); y--) rand++;
  const mr = sr / N / 255, mg = sg / N / 255, mb = sb / N / 255;
  const stich = { rot: (mr - mg) / Math.max(mittel, 0.02), blau: (mb - mg) / Math.max(mittel, 0.02) };
  return { mittel, p1, p5, p95, p99, clip: clip / N, schwarz: schwarz / N, kern: kern / N, hof, rauschen, lapVar, rand: rand / h, stich };
}

function bewerte(m) {
  const e = [];
  const add = (stufe, pruefung, text) => e.push({ stufe, pruefung, text });
  const pc = (v) => (v * 100).toFixed(1) + ' %';
  // Schwarz-/Weissbild (A2: erstes und letztes Bild zeigen Inhalt)
  if (m.p99 < 0.03) add('ERROR', 'schwarzbild', `Bild fast ganz schwarz (99 % < 0,03)`);
  else if (m.p1 > 0.97) add('ERROR', 'weissbild', 'Bild fast ganz weiss');
  // Ueberbelichtung
  if (m.clip > Q.ueberbelichtet.fehler) add('ERROR', 'ueberbelichtung', `${pc(m.clip)} ausgebrannt (>= 254)`);
  else if (m.clip > Q.ueberbelichtet.warnung) add('WARNING', 'ueberbelichtung', `${pc(m.clip)} ausgebrannt`);
  else add('PASS', 'ueberbelichtung', `${pc(m.clip)} ausgebrannt`);
  // Unterbelichtung (Horror darf dunkel sein)
  if (m.mittel < Q.unterbelichtet.mittelFehler || m.schwarz > Q.unterbelichtet.schwarzAnteilFehler) add('ERROR', 'unterbelichtung', `Mittel ${m.mittel.toFixed(3)}, ${pc(m.schwarz)} schwarz`);
  else if (m.mittel < Q.unterbelichtet.mittelWarnung) add('WARNING', 'unterbelichtung', `sehr dunkel: Mittel ${m.mittel.toFixed(3)}, ${pc(m.schwarz)} schwarz`);
  else add('PASS', 'unterbelichtung', `Mittel ${m.mittel.toFixed(3)}, ${pc(m.schwarz)} schwarz`);
  // Flaches Licht: kaum Spanne zwischen Schatten und Licht (fehlende Schatten / Licht ohne Richtung)
  const spanne = m.p95 - m.p5;
  if (spanne < Q.flach.spanneWarnung) add('WARNING', 'licht_schatten', `flaches Licht: Spanne 5–95 % nur ${spanne.toFixed(3)} (Schatten/Lichtrichtung fehlen?)`);
  else add('PASS', 'licht_schatten', `Tonwertspanne ${spanne.toFixed(3)} (p5 ${m.p5.toFixed(2)}, p95 ${m.p95.toFixed(2)})`);
  // Bloom / Lichthof
  if (m.kern > 0.0003) {
    const idx = m.hof;
    if (idx > Q.bloom.fehler) add('ERROR', 'bloom', `starker Lichthof um helle Stellen (+${idx.toFixed(2)})`);
    else if (idx > Q.bloom.warnung) add('WARNING', 'bloom', `Lichthof gross (+${idx.toFixed(2)})`);
    else add('PASS', 'bloom', `Lichthof +${idx.toFixed(2)}`);
  } else add('INFO', 'bloom', 'keine hellen Lichtkerne');
  // Rauschen
  if (m.rauschen > Q.rauschen.fehler) add('ERROR', 'rauschen', `Rauschen sigma ${m.rauschen.toFixed(2)}`);
  else if (m.rauschen > Q.rauschen.warnung) add('WARNING', 'rauschen', `Rauschen sigma ${m.rauschen.toFixed(2)}`);
  else add('PASS', 'rauschen', `Rauschen sigma ${m.rauschen.toFixed(2)}`);
  // Schaerfe
  if (m.lapVar < Q.unschaerfe.warnung) add('WARNING', 'schaerfe', `wenig Details/unscharf (Laplace-Varianz ${m.lapVar.toExponential(2)})`);
  else add('PASS', 'schaerfe', `Laplace-Varianz ${m.lapVar.toExponential(2)}`);
  // Farbstich
  const st = Math.max(Math.abs(m.stich.rot), Math.abs(m.stich.blau));
  if (st > Q.farbstich.warnung) add('INFO', 'farbtemperatur', `deutliche Toenung (rot ${m.stich.rot.toFixed(2)}, blau ${m.stich.blau.toFixed(2)}) – Absicht pruefen`);
  else add('PASS', 'farbtemperatur', `neutral (rot ${m.stich.rot.toFixed(2)}, blau ${m.stich.blau.toFixed(2)})`);
  // Renderfehler: schwarze Raender
  if (m.rand > 0.02) add('WARNING', 'artefakte', `${pc(m.rand)} schwarze Zeilen oben/unten`);
  return e;
}

const RANG = { ERROR: 3, WARNING: 2, INFO: 1, PASS: 0 };
const gesamt = [];
for (const d of dateien) {
  const { w, h, bilder } = lese(d);
  bilder.forEach((px, k) => {
    const m = pruefe(px, w, h);
    const e = bewerte(m);
    const name = path.basename(d) + (bilder.length > 1 ? ` @${(k / FPS).toFixed(1)}s` : '');
    const stufe = Object.keys(RANG).find((s) => RANG[s] === Math.max(...e.map((x) => RANG[x.stufe])));
    gesamt.push({ datei: d, bild: name, stufe, messwerte: m, eintraege: e });
    console.log(`\n== ${name} (${w}x${h}) -> ${stufe}`);
    for (const x of e) console.log(`  ${x.stufe.padEnd(7)} ${x.pruefung.padEnd(16)} ${x.text}`);
  });
}
if (SZENE) {
  const s = JSON.parse(fs.readFileSync(path.resolve(SZENE), 'utf8'));
  console.log(`\n== Szene (${s?.profil ?? '?'})`);
  for (const x of s?.eintraege ?? []) console.log(`  ${x.stufe.padEnd(7)} ${x.pruefung.padEnd(16)} ${x.text}`);
  gesamt.push({ datei: SZENE, bild: 'szene', stufe: (s?.eintraege ?? []).reduce((a, x) => (RANG[x.stufe] > RANG[a] ? x.stufe : a), 'PASS'), eintraege: s?.eintraege ?? [] });
}
const schlimmste = gesamt.reduce((a, g) => (RANG[g.stufe] > RANG[a] ? g.stufe : a), 'PASS');
const zaehl = (s) => gesamt.reduce((a, g) => a + g.eintraege.filter((x) => x.stufe === s).length, 0);
console.log(`\nGESAMT: ${schlimmste} | ERROR ${zaehl('ERROR')} · WARNING ${zaehl('WARNING')} · INFO ${zaehl('INFO')} · PASS ${zaehl('PASS')} | ${gesamt.length} Pruefungen`);
if (JSON_AUS) fs.writeFileSync(path.resolve(JSON_AUS), JSON.stringify({ gesamt: schlimmste, bilder: gesamt }, null, 1));
process.exit(schlimmste === 'ERROR' ? 2 : 0);
