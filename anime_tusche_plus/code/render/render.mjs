#!/usr/bin/env node
// render.mjs – rendert eine Three.js-Produktion Bild fuer Bild (deterministisch) zu MP4.
// Paket-Fassung (Linux/Cloud, macOS, Windows): Chromium/Chrome/Edge headless + DevTools-Protokoll (globales WebSocket, Node 22+) + ffmpeg.
// Einziges npm-Paket: three (npm install im Paket-Ordner). Keine festen Pfade: alles relativ zu diesem Ordner oder per Umgebungsvariable.
//   THREE_PFAD        Ordner von three (Standard ../node_modules/three)
//   CHROME_PFAD       Browser-Programm (sonst Suche in den üblichen Pfaden und im PATH)
//   RENDER_GPU        auto (Standard) | swiftshader (Software, läuft ohne Grafikkarte) | gpu (echte Grafikkarte erzwingen)
//   RENDER_NO_SANDBOX 1 = Browser mit --no-sandbox starten (Container/root; auch als Schalter --no-sandbox; als root automatisch)
//   RENDER_WARTE_S    Sekunden, die auf window.bereit gewartet wird (Standard 180)
//
//   node render.mjs <produktion_ordner> --sekunden 5 [--vorschau] [--ton ton.wav] [--aus datei.mp4]
//                   [--von 0] [--pngs] [--bild 45] [--param name=wert] [--server]
//
//   --vorschau  halbe Aufloesung (540x960), schneller zum Pruefen
//   --ton       fertige Tonspur (WAV/MP3) wird angelegt (AAC 192k)
//   --pngs      Einzelbilder zusaetzlich nach <ordner>/ausgabe/bilder/ speichern
//   --bild n    nur Bild n als PNG speichern (Standbild-Pruefung)
//   --bilder l  viele Standbilder mit EINEM Browser-Start: Liste "10,45,300" und/oder "0-300-15" (von-bis-schritt).
//               --aus ist dann ein Ordner (b00010.png ...). Mit --breite 360 werden sie zusätzlich verkleinert (ffmpeg).
//   --server    nur Webserver starten (Produktion im normalen Browser ansehen)
//   --no-sandbox  Browser ohne Sandbox (in Containern oft nötig)
//   --bericht d nur mit --bild: Visual-Quality-Bericht der Szene (window.vqBericht, nur mit qualitaet=…) als JSON nach d
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const KERN = path.resolve(HIER, '..', 'kern');
const PAKET = path.resolve(HIER, '..');
const THREE_DIR = path.resolve(process.env.THREE_PFAD || path.join(PAKET, 'node_modules', 'three'));
if (!fs.existsSync(path.join(THREE_DIR, 'build', 'three.module.js'))) {
  console.error('three fehlt: ' + THREE_DIR + '\nBitte im Paket-Ordner "npm install" ausführen (oder THREE_PFAD setzen).');
  process.exit(1);
}
if (typeof WebSocket === 'undefined') { console.error('Node 22 oder neuer nötig (globales WebSocket fehlt). Aktuell: ' + process.version); process.exit(1); }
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
const FLACH2D = path.resolve(process.env.FLACH2D_PFAD || path.join(PAKET, 'flach2d'));
// '/schrift/': freie Ersatzschriften (npm-Pakete @fontsource/…), falls dem System Arial Black bzw. Georgia fehlen (Linux). Siehe index.html der Produktion.
const SCHRIFT = path.join(PAKET, 'node_modules', '@fontsource');
const WURZELN = { '/kern/': KERN, '/three/': THREE_DIR, '/flach2d/': FLACH2D, '/schrift/': SCHRIFT, '/prod/': ORDNER };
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
  const heim = os.homedir(), env = process.env;
  const fest = [
    env.CHROME_PFAD, env.CHROME_BIN, env.PUPPETEER_EXECUTABLE_PATH,
    // Linux
    '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
    '/usr/bin/microsoft-edge', '/snap/bin/chromium', '/opt/google/chrome/chrome', '/usr/lib/chromium/chromium',
    // macOS
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    // Windows
    ...[env['ProgramFiles(x86)'], env.ProgramFiles, env.LOCALAPPDATA].filter(Boolean).flatMap((w) => [
      path.join(w, 'Microsoft/Edge/Application/msedge.exe'), path.join(w, 'Google/Chrome/Application/chrome.exe')]),
  ].filter(Boolean);
  // von Puppeteer/Playwright geladene Browser (~/.cache/…)
  for (const [ordner, muster] of [[path.join(heim, '.cache', 'puppeteer', 'chrome'), ['chrome-linux64/chrome', 'chrome-linux/chrome']],
    [path.join(heim, '.cache', 'ms-playwright'), ['chrome-linux64/chrome', 'chrome-linux/chrome', 'chrome-linux/headless_shell']]]) {
    try { for (const n of fs.readdirSync(ordner).sort().reverse()) for (const m of muster) fest.push(path.join(ordner, n, m)); } catch { /* fehlt */ }
  }
  // im PATH
  const namen = ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable', 'chrome', 'microsoft-edge', 'msedge'];
  for (const d of (env.PATH || '').split(path.delimiter).filter(Boolean)) for (const n of namen) fest.push(path.join(d, n), path.join(d, n + '.exe'));
  const f = fest.find((p) => { try { return fs.statSync(p).isFile(); } catch { return false; } });
  if (!f) throw new Error('Kein Chromium/Chrome/Edge gefunden. Installieren (z. B. apt-get install -y chromium) oder CHROME_PFAD setzen.');
  return f;
}
// Grafik: Windows nimmt die Grafikkarte (D3D11). Linux/Cloud hat meist keine: dann rechnet SwiftShader (Software) – langsamer, Bild gleich.
function grafikSchalter() {
  const art = (process.env.RENDER_GPU || 'auto').toLowerCase();
  const soft = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  if (art === 'swiftshader' || art === 'software') return soft;
  if (process.platform === 'win32') return ['--enable-gpu', '--use-angle=d3d11'];
  if (process.platform === 'darwin') return ['--enable-gpu'];
  if (art === 'gpu') return ['--enable-gpu', '--use-gl=angle', '--use-angle=gl'];
  return soft;                                                   // Linux, auto: sicherer Rückfall ohne Grafikkarte
}
const OHNE_SANDBOX = argv.includes('--no-sandbox') || process.env.RENDER_NO_SANDBOX === '1' || (process.platform !== 'win32' && process.getuid?.() === 0);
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
  '--ignore-gpu-blocklist', '--enable-webgl', ...grafikSchalter(),
  ...(OHNE_SANDBOX ? ['--no-sandbox', '--disable-setuid-sandbox'] : []),
  ...(process.platform === 'linux' ? ['--disable-dev-shm-usage', '--font-render-hinting=none'] : []),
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
for (let i = 0; i < 300 && !devPort; i++) {
  try { devPort = fs.readFileSync(path.join(profil, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch { await warte(100); }
}
if (!devPort) throw new Error('Browser startet nicht (' + browserPfad + '). In Containern: --no-sandbox bzw. RENDER_NO_SANDBOX=1 versuchen.');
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
let bereit = false;
const WARTE_S = Number(process.env.RENDER_WARTE_S || 180);
async function ladeSeite() {
  bereit = false; const vorher = fehlerListe.length;
  await cdp('Page.navigate', { url: `${SEITE}?render=1${VORSCHAU ? '&vorschau=1' : ''}${EXTRA ? '&' + EXTRA : ''}` });
  for (let i = 0; i < WARTE_S * 10 && !bereit; i++) {
    await warte(100);
    try { bereit = await auswerten('window.bereit === true'); } catch {}
    if (fehlerListe.length > vorher && !bereit && i > 20) break;
  }
  // Verlust des Grafik-Kontexts mitzählen (Speichermangel): danach bliebe jedes weitere Bild schwarz.
  if (bereit) await auswerten("(() => { const c = document.querySelector('canvas'); window.kontextWeg = 0; c.addEventListener('webglcontextlost', () => { window.kontextWeg++; }); return true; })()");
}
await ladeSeite();
if (!bereit) { console.error('Seite nicht bereit (window.bereit fehlt). Fehler:', fehlerListe); aufraeumen(); process.exit(1); }
const info = await auswerten('window.bildInfo');
console.log(`Browser: ${path.basename(browserPfad)} | GPU: ${info.gpu} | ${info.breite}x${info.hoehe} @ ${FPS} fps`);
if (/swiftshader/i.test(info.gpu)) console.log('  Hinweis: Software-Rendering (SwiftShader) – langsamer, Ergebnis gleich.');

const holeRoh = (n) => auswerten(
  `window.zeichneBild(${n}).then(() => document.querySelector('canvas').toDataURL('image/png'))`
).then((url) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
const kontextWeg = () => auswerten("(() => { const c = document.querySelector('canvas'), g = c.getContext('webgl2') || c.getContext('webgl'); return window.kontextWeg > 0 || !g || g.isContextLost(); })()");
// Ein Bild holen. Ging der Grafik-Kontext verloren, Seite neu laden und genau dieses Bild noch einmal zeichnen (sonst schwarze Bilder bis zum Ende).
async function holeBild(n) {
  for (let versuch = 0; versuch < 6; versuch++) {
    let png = null, weg = true;
    try {
      png = await holeRoh(n);
      if (png.length < 60000) await warte(600);                       // fast leeres Bild: dem Verlust-Ereignis Zeit geben, anzukommen
      weg = await kontextWeg();
    } catch (e) { console.log(`\n  Bild ${n}: ${String(e && e.message || e).slice(0, 160)}`); }
    if (png && !weg) return png;
    console.log(`\n  Grafik-Kontext bei Bild ${n} verloren – Seite wird neu geladen (Versuch ${versuch + 1})`);
    await warte(1500 * (versuch + 1));
    await ladeSeite();
  }
  console.error(`Bild ${n}: Grafik-Kontext mehrmals verloren, Abbruch.`); aufraeumen(); process.exit(3);
}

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

// ---------- viele Standbilder ----------
const BILDER = opt('bilder', null);
if (BILDER && BILDER !== true) {
  const liste = String(BILDER).split(',').flatMap((x) => {
    const [a, b, s] = x.split('-').map(Number);
    if (b === undefined) return [a];
    const r = []; for (let n = a; n <= b; n += s || 15) r.push(n); return r;
  });
  const breite = Number(opt('breite', 0));
  fs.mkdirSync(AUSGABE, { recursive: true });
  for (const n of liste) {
    const ziel = path.join(AUSGABE, `b${String(n).padStart(5, '0')}.png`), png = await holeBild(n);
    if (breite) {
      const f = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-i', '-', '-vf', `scale=${breite}:-2:flags=area`, ziel], { stdio: ['pipe', 'inherit', 'inherit'] });
      const zu = new Promise((r) => f.on('close', r));
      f.stdin.end(png); await zu;
    } else fs.writeFileSync(ziel, png);
  }
  console.log(`${liste.length} Bilder gespeichert: ${AUSGABE}`);
  if (fehlerListe.length) console.log(`Achtung: ${fehlerListe.length} Browser-Meldungen (siehe oben).`);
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
