#!/usr/bin/env node
// render.mjs – rendert eine Three.js-Produktion Bild fuer Bild (deterministisch) zu MP4.
// Ohne npm-Pakete: Edge/Chrome headless + DevTools-Protokoll (globales WebSocket von Node) + ffmpeg.
//
//   node render.mjs <produktion_ordner> --sekunden 5 [--vorschau] [--ton ton.wav] [--aus datei.mp4]
//                   [--von 0] [--pngs] [--bild 45] [--param name=wert] [--server]
//
//   --vorschau  halbe Aufloesung (540x960), schneller zum Pruefen
//   --ton       fertige Tonspur (WAV/MP3) wird angelegt (AAC 192k)
//   --pngs      Einzelbilder zusaetzlich nach <ordner>/ausgabe/bilder/ speichern
//   --bild n    nur Bild n als PNG speichern (Standbild-Pruefung)
//   --server    nur Webserver starten (Produktion im normalen Browser ansehen)
//   --bericht d nur mit --bild: Visual-Quality-Bericht der Szene (window.vqBericht, nur mit qualitaet=…) als JSON nach d
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const KERN = path.resolve(HIER, '..', 'kern');
const THREE_DIR = process.env.THREE_PFAD || 'C:/Users/Alika/three-js/node_modules/three';
const FPS = 30;

// ---------- Argumente ----------
const argv = process.argv.slice(2);
if (!argv[0] || argv[0].startsWith('--')) {
  console.error('Aufruf: node render.mjs <produktion_ordner> --sekunden 5 [--vorschau] [--ton datei] [--aus datei.mp4]');
  process.exit(1);
}
const ORDNER = path.resolve(argv[0]);
const opt = (name, std) => {
  const i = argv.indexOf('--' + name);
  if (i < 0) return std;
  const n = argv[i + 1];
  return n === undefined || n.startsWith('--') ? true : n;
};
const VORSCHAU = !!opt('vorschau', false);
const SEKUNDEN = Number(opt('sekunden', 5));
const VON = Number(opt('von', 0));
const TON = opt('ton', null);
const PNGS = !!opt('pngs', false);
const EINZELBILD = opt('bild', null);
const NUR_SERVER = !!opt('server', false);
const EXTRA = opt('param', ''); // z. B. --param ansicht=vorn (an die URL angehaengt)
const AUSGABE = path.resolve(
  opt('aus', path.join(ORDNER, 'ausgabe', VORSCHAU ? 'vorschau.mp4' : 'final.mp4'))
);

// ---------- Webserver (Produktion + Kern + three) ----------
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json',
  '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.hdr': 'application/octet-stream', '.ttf': 'font/ttf', '.woff2': 'font/woff2' };
// '/flach2d/': gemeinsamer 2D-Comic-Baukasten (stile/bau2d/form2d), damit Produktionen ihn importieren statt kopieren (13.12.2026).
const FLACH2D = process.env.FLACH2D_PFAD || path.resolve(HIER, '..', '..', '..', 'skills', 'stickman-story', 'threejs', 'flach2d');
const LOOK = path.resolve(HIER, '..', '..', '..', 'skills', 'stickman-story', 'threejs', 'look');   // '/look/': gemeinsame Look-Bausteine (plastik_welt.js, 14.12.)
const WURZELN = { '/kern/': KERN, '/three/': THREE_DIR, '/flach2d/': FLACH2D, '/look/': LOOK, '/prod/': ORDNER };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  for (const [pre, dir] of Object.entries(WURZELN)) {
    if (!url.startsWith(pre)) continue;
    const datei = path.resolve(dir, url.slice(pre.length));
    if (!datei.startsWith(path.resolve(dir))) break;
    return fs.readFile(datei, (err, data) => {
      if (err) { res.writeHead(404); return res.end('fehlt: ' + url); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(datei)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(data);
    });
  }
  res.writeHead(404); res.end();
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const PORT = server.address().port;
const SEITE = `http://127.0.0.1:${PORT}/prod/index.html`;
if (NUR_SERVER) {
  console.log(`Ansehen: ${SEITE}?sekunden=${SEKUNDEN}${VORSCHAU ? '&vorschau=1' : ''}  (Strg+C beendet)`);
  await new Promise(() => {});
}

// ---------- Browser starten ----------
function findeBrowser() {
  const kandidaten = [
    process.env.CHROME_PFAD,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    path.join(os.homedir(), 'AppData/Local/Google/Chrome/Application/chrome.exe'),
  ].filter(Boolean);
  const f = kandidaten.find((p) => fs.existsSync(p));
  if (!f) throw new Error('Kein Edge/Chrome gefunden (CHROME_PFAD setzen).');
  return f;
}
// Alte Browser-Profile (älter als 6 h) wegräumen; früher blieben sie liegen und füllten C: (12.12.2026).
try {
  for (const n of fs.readdirSync(os.tmpdir())) {
    if (!n.startsWith('threejs-render-')) continue;
    const p = path.join(os.tmpdir(), n);
    try { if (Date.now() - fs.statSync(p).mtimeMs > 6 * 3600e3) fs.rmSync(p, { recursive: true, force: true }); } catch {}
  }
} catch {}
const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'threejs-render-'));
const browserPfad = findeBrowser();
const browser = spawn(browserPfad, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profil}`,
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--hide-scrollbars',
  '--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--enable-webgl',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--window-size=600,1000', 'about:blank',
], { stdio: 'ignore' });

let beendet = false;
function aufraeumen() {
  if (beendet) return;
  beendet = true;
  try { browser.kill(); } catch {}
  server.close();
  // Synchron löschen: im 'exit'-Ereignis laufen keine Timer mehr. Browser braucht kurz, um Dateien freizugeben.
  for (let i = 0; i < 20; i++) {
    try { fs.rmSync(profil, { recursive: true, force: true }); break; }
    catch { const t = Date.now() + 150; while (Date.now() < t) {} }
  }
}
process.on('exit', aufraeumen);
process.on('SIGINT', () => { aufraeumen(); process.exit(130); });

const warte = (ms) => new Promise((r) => setTimeout(r, ms));
let devPort = null;
for (let i = 0; i < 100 && !devPort; i++) {
  try { devPort = fs.readFileSync(path.join(profil, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { await warte(100); }
}
if (!devPort) throw new Error('Browser startet nicht.');
let ziele = [];
for (let i = 0; i < 50; i++) {
  ziele = await (await fetch(`http://127.0.0.1:${devPort}/json/list`)).json();
  if (ziele.some((z) => z.type === 'page')) break;
  await warte(100);
}
const seite = ziele.find((z) => z.type === 'page');

// ---------- DevTools-Protokoll ----------
const ws = new WebSocket(seite.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let naechsteId = 1;
const offen = new Map();
const fehlerListe = [];
ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && offen.has(msg.id)) {
    const { r, j } = offen.get(msg.id);
    offen.delete(msg.id);
    msg.error ? j(new Error(msg.error.message)) : r(msg.result);
  } else if (msg.method === 'Runtime.consoleAPICalled') {
    const text = msg.params.args.map((a) => a.value ?? a.description).join(' ');
    if (msg.params.type === 'error' || msg.params.type === 'warning') fehlerListe.push(text);
    console.log(`  [browser ${msg.params.type}] ${text}`);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails;
    const text = d.exception?.description || d.text;
    fehlerListe.push(text);
    console.error('  [browser FEHLER] ' + text);
  }
};
const cdp = (method, params = {}) => new Promise((r, j) => {
  const id = naechsteId++;
  offen.set(id, { r, j });
  ws.send(JSON.stringify({ id, method, params }));
});
const auswerten = async (ausdruck) => {
  const res = await cdp('Runtime.evaluate', { expression: ausdruck, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
  return res.result.value;
};

await cdp('Runtime.enable');
await cdp('Page.enable');
await cdp('Page.navigate', { url: `${SEITE}?render=1${VORSCHAU ? '&vorschau=1' : ''}${EXTRA ? '&' + EXTRA : ''}` });
let bereit = false;
for (let i = 0; i < 600 && !bereit; i++) {
  await warte(100);
  try { bereit = await auswerten('window.bereit === true'); } catch {}
  if (fehlerListe.length && !bereit && i > 20) break;
}
if (!bereit) { console.error('Seite nicht bereit (window.bereit fehlt). Fehler:', fehlerListe); aufraeumen(); process.exit(1); }
const info = await auswerten('window.bildInfo');
console.log(`Browser: ${path.basename(browserPfad)} | GPU: ${info.gpu} | ${info.breite}x${info.hoehe} @ ${FPS} fps`);
if (/swiftshader/i.test(info.gpu)) console.log('  Hinweis: Software-Rendering (SwiftShader) – langsamer, Ergebnis gleich.');

const holeBild = (n) => auswerten(
  `window.zeichneBild(${n}).then(() => document.querySelector('canvas').toDataURL('image/png'))`
).then((url) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));

// ---------- Einzelbild ----------
if (EINZELBILD !== null && EINZELBILD !== true) {
  const n = Number(EINZELBILD);
  const ziel = opt('aus', null) ? AUSGABE : path.join(ORDNER, 'ausgabe', `bild_${String(n).padStart(5, '0')}.png`);
  fs.mkdirSync(path.dirname(ziel), { recursive: true });
  fs.writeFileSync(ziel, await holeBild(n));
  console.log('Bild gespeichert: ' + ziel);
  const berichtDatei = opt('bericht', null);
  if (berichtDatei && berichtDatei !== true) {
    const bericht = await auswerten('window.vqBericht ? window.vqBericht() : null');
    fs.writeFileSync(path.resolve(berichtDatei), JSON.stringify(bericht, null, 1));
    console.log('Bericht gespeichert: ' + path.resolve(berichtDatei));
  }
  aufraeumen();
  process.exit(0);
}

// ---------- ffmpeg ----------
fs.mkdirSync(path.dirname(AUSGABE), { recursive: true });
const bilderOrdner = path.join(ORDNER, 'ausgabe', 'bilder');
if (PNGS) fs.mkdirSync(bilderOrdner, { recursive: true });
const ffArgs = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-'];
if (TON) ffArgs.push('-ss', String(VON / FPS), '-i', path.resolve(TON));
ffArgs.push('-map', '0:v');
if (TON) ffArgs.push('-map', '1:a', '-c:a', 'aac', '-b:a', '192k');
ffArgs.push('-c:v', 'libx264', '-preset', VORSCHAU ? 'veryfast' : 'slow', '-crf', VORSCHAU ? '23' : '17',
  '-pix_fmt', 'yuv420p', '-r', String(FPS), '-t', String(SEKUNDEN), '-movflags', '+faststart', AUSGABE);
const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
const ffFertig = new Promise((r) => ff.on('close', r));

const anzahl = Math.round(SEKUNDEN * FPS);
const t0 = Date.now();
for (let i = 0; i < anzahl; i++) {
  const n = VON + i;
  const png = await holeBild(n);
  if (PNGS) fs.writeFileSync(path.join(bilderOrdner, `bild_${String(n).padStart(5, '0')}.png`), png);
  if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
  if ((i + 1) % 15 === 0 || i === anzahl - 1) {
    const s = (Date.now() - t0) / 1000;
    const proSek = (i + 1) / s;
    process.stdout.write(`\r  Bild ${i + 1}/${anzahl} | ${proSek.toFixed(1)} Bilder/s | Rest ca. ${Math.ceil((anzahl - i - 1) / proSek)} s   `);
  }
}
ff.stdin.end();
const code = await ffFertig;
console.log(`\n${code === 0 ? 'Fertig' : 'ffmpeg-FEHLER ' + code}: ${AUSGABE} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
if (fehlerListe.length) console.log(`Achtung: ${fehlerListe.length} Browser-Meldungen (siehe oben).`);
aufraeumen();
process.exit(code === 0 ? 0 : 1);
