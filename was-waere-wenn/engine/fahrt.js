// Version 2, Kamera: Shots mit { fahrt: '<set>_<id>' } haben eine echte bewegte Kamera, Tiefe je Pixel, Verdeckung und gerichtete Schatten.
// Bilder kommen aus engine/fahrt.py (build/fahrten/<fahrt>/c_*.mp4 + .tz + .json). Beschreibung: ENGINE.md, "Version 2: Kamera".
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), { spawnSync } = require('child_process');
const { createCanvas, ImageData, loadImage } = require('@napi-rs/canvas');
const ROOT = path.join(__dirname, '..'), DIR = process.env.FAHRTEN || path.join(ROOT, 'build/fahrten');
const { W, H, LB } = require('./format'), FPS = require('./bildrate'), GOP = 15, D = Math.PI / 180;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const isKf = v => Array.isArray(v) && Array.isArray(v[0]) && typeof v[0][0] === 'number';

// ---------- Fahrt + Kamera ----------
const fahrten = new Map();
function laden(name) {
  if (fahrten.has(name)) return fahrten.get(name);
  const f = path.join(DIR, name, 'fahrt.json');
  if (!fs.existsSync(f) && process.argv[2] === 'events') { // Geraeuschliste: Bilder egal, irgendeine Fahrt vertritt die fehlende
    const e = fs.readdirSync(DIR).find(n => n !== name && fs.existsSync(path.join(DIR, n, 'fahrt.json'))); if (e) { const F = { ...laden(e) }; fahrten.set(name, F); return F; }
  }
  if (!fs.existsSync(f)) throw new Error(`Fahrt fehlt: ${name} (python3 sets/${name.replace(/_[^_]+$/, '')}.py --fahrt ${name.replace(/^.*_/, '')} --final)`);
  const F = JSON.parse(fs.readFileSync(f)); if (!!F.hoch !== (H > W) && !process.env.FORMAT_EGAL) throw new Error(`Fahrt ${name} ist ${F.hoch ? 'hochkant' : 'quer'}, die Folge nicht`); F.name = name; F.dir = path.join(DIR, name); fahrten.set(name, F); return F;
}
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
function kamAus(k) { // Stuetzpunkt -> [Ort 3, Achsen rechts/unten/vorn 9, Brennweite px]
  const v = norm(k.ziel.map((z, i) => z - k.pos[i])), r = norm(kreuz(v, [0, 0, 1])), u = kreuz(v, r); return [...k.pos, ...r, ...u, ...v, k.linse / 36 * LB];
}
// Weltpunkt -> Bild: x, y (1920x1080), z = Abstand in m, ppm = Pixel je Meter dort
function projekt(K, p) {
  const a = p[0] - K[0], b = p[1] - K[1], c = (p[2] || 0) - K[2], z = Math.max(.05, K[9] * a + K[10] * b + K[11] * c);
  return { x: W / 2 + K[12] * (K[3] * a + K[4] * b + K[5] * c) / z, y: H / 2 + K[12] * (K[6] * a + K[7] * b + K[8] * c) / z, z, ppm: K[12] / z };
}

// ---------- welche Bilder braucht ein Shot? ----------
const EASE2 = { sanft: x => { const a = .22; return x < a ? x * x / (2 * a * (1 - a)) : x > 1 - a ? 1 - (1 - x) * (1 - x) / (2 * a * (1 - a)) : (x - a / 2) / (1 - a); }, aus: x => 1 - Math.pow(1 - x, 1.8), an: x => Math.pow(x, 1.8), flug: x => { x = x * .985 + .015; const p = 2.1, q = 2.6; return 1 - Math.pow(1 - Math.pow(x, p), q); } }; // flug: schnell hinein, lang und weich ausgebremst
function wegAn(weg, t, d, C) { // weg: undefined | [u0, u1, ease] | [[t, u, ease], ...]
  if (typeof weg === 'number') return weg;
  const ez = n => EASE2[n] || C.EASE[n] || EASE2.sanft;
  if (!isKf(weg)) { const [a, b, e] = weg || [0, 1, 'sanft']; return a + (b - a) * ez(e)(cl(t / Math.max(d, .1))); }
  if (t <= weg[0][0]) return weg[0][1];
  for (let i = 1; i < weg.length; i++) if (t < weg[i][0]) { const a = weg[i - 1], b = weg[i]; return a[1] + (b[1] - a[1]) * ez(b[2])((t - a[0]) / Math.max(1e-6, b[0] - a[0])); }
  return weg[weg.length - 1][1];
}
const hash = x => crypto.createHash('md5').update(JSON.stringify(x)).digest('hex').slice(0, 10);
function plan(s, C) { // -> { f0, n, u: [...], schaerfe, clip }
  if (s.plan3d) return s.plan3d;
  const F = laden(s.opt.fahrt), rec = s.rec, f0 = Math.ceil(s.t0 * FPS - 1e-6), f1 = Math.max(f0 + 1, Math.ceil(s.t1 * FPS - 1e-6)), weg = rec.weg !== undefined ? rec.weg : s.opt.weg, sch = rec.schaerfe !== undefined ? rec.schaerfe : s.opt.schaerfe || null;
  let u = []; for (let f = f0; f < f1; f++) u.push(+cl(wegAn(weg, f / FPS - s.t0, s.d, C)).toFixed(5));
  if (u.every(v => v === u[0])) u = [u[0]];
  return s.plan3d = { F, f0, u, schaerfe: sch, clip: 'c_' + hash(FPS === 30 || u.length === 1 ? [F.stand, u, sch] : [F.stand, u, sch, FPS]) };
}
const da = (F, clip) => fs.existsSync(path.join(F.dir, clip + '.json'));
const einzel = (P, i) => 'c_' + hash([P.F.stand, [P.u[i]], P.schaerfe]);
function bildNr(P, T) { return cl(Math.floor(T * FPS + 1e-4) - P.f0, 0, P.u.length - 1); }
function backen(auftraege) {
  const gesehen = new Set(), L = auftraege.filter(a => !gesehen.has(a.fahrt + a.clip) && gesehen.add(a.fahrt + a.clip)); if (!L.length) return;
  const f = path.join(DIR, `auftrag_${process.pid}.json`); fs.writeFileSync(f, JSON.stringify(L)); console.error(`Fahrten: ${L.length} Clips, ${L.reduce((n, a) => n + a.u.length, 0)} Bilder werden berechnet ...`);
  const r = spawnSync('python3', [path.join(__dirname, 'fahrt.py'), f, '--jobs', process.env.JOBS || '4'], { stdio: ['ignore', 2, 2], env: { ...process.env, BILDRATE: String(FPS) } }); fs.rmSync(f, { force: true }); if (r.status) throw new Error('fahrt.py ist gescheitert');
}
// Alle Bilder fuer diese Shots bereitstellen. zeiten (globale Sekunden): nur diese Einzelbilder (Kontaktbogen, Standbild).
function vorbereiten(E, shots, C, zeiten) {
  const A = []; for (const s of shots) if (s.opt.fahrt) {
    C.recOf(E, s); const P = plan(s, C); if (da(P.F, P.clip)) continue;
    if (!zeiten) A.push({ fahrt: P.F.name, clip: P.clip, u: P.u, schaerfe: P.schaerfe });
    else for (const T of zeiten.filter(T => T >= s.t0 - 1e-6 && T < s.t1 + 1e-6)) { const i = bildNr(P, T), c = einzel(P, i); if (!da(P.F, c)) A.push({ fahrt: P.F.name, clip: c, u: [P.u[i]], schaerfe: P.schaerfe }); }
  }
  backen(A);
}

// ---------- Bild und Tiefe lesen (synchron, stueckweise) ----------
const ZT = new Float32Array(16384); for (let i = 0; i < 16384; i++) ZT[i] = i === 16383 ? 1e6 : .1 * Math.exp(i * Math.log(5000) / 16383);
let stuecke = [], metas = new Map();
function meta(F, clip) { const k = F.name + '/' + clip; let m = metas.get(k); if (!m) { m = JSON.parse(fs.readFileSync(path.join(F.dir, clip + '.json'))); if (metas.size > 60) metas.clear(); metas.set(k, m); } return m; }
function rohbild(F, clip, i, n) {
  const g = Math.floor(i / GOP), k = F.name + '/' + clip + '#' + g; let q = stuecke.find(q => q.k === k);
  if (!q) {
    const zahl = Math.min(GOP, n - g * GOP), r = spawnSync('ffmpeg', ['-v', 'error', ...(g ? ['-ss', ((g * GOP - .3) / FPS).toFixed(5)] : []), '-i', path.join(F.dir, clip + '.mp4'), '-frames:v', String(zahl), '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 2 ** 31 - 1 });
    if (r.status || r.stdout.length !== zahl * W * H * 4) throw new Error(`Clip ${k}: ${r.stderr} (${r.stdout.length} Bytes)`);
    stuecke.push(q = { k, b: r.stdout }); if (stuecke.length > 2) stuecke.shift();
  }
  const o = (i - g * GOP) * W * H * 4; return new Uint8ClampedArray(q.b.buffer, q.b.byteOffset + o, W * H * 4);
}
function tiefe(F, clip, i, m) { // -> { z: Float32 (m), s: Uint8 (Sonne 0..3) }
  const fd = fs.openSync(path.join(F.dir, clip + '.tz')), n = m.tiefe[i + 1] - m.tiefe[i], b = Buffer.alloc(n); fs.readSync(fd, b, 0, n, m.tiefe[i]); fs.closeSync(fd);
  const q = zlib.inflateSync(b), N = W * H, z = new Float32Array(N), s = new Uint8Array(N);
  for (let y = 0, p = 0; y < H; y++) for (let x = 0, v = 0, vs = 0; x < W; x++, p++) { const hi = q[N + p], d = q[p] | (hi & 63) << 8; v = (v + ((d >>> 1) ^ -(d & 1))) & 16383; vs ^= hi >> 6; z[p] = ZT[v]; s[p] = vs; }
  return { z, s };
}
const vorschau = new Map();
async function grobLaden(E, shots) { for (const s of shots) if (s.opt.fahrt) { let F; try { F = laden(s.opt.fahrt); } catch (e) { console.error(e.message.split(' (')[0]); continue; } if (!vorschau.has(F.name)) vorschau.set(F.name, await Promise.all(F.stuetzen.map((q, i) => q.nur_bild ? null : loadImage(path.join(F.dir, 'k' + i + '.png'))))); } }

// Alles, was ein Filmbild braucht: { kam, bild: canvas, frost: canvas, z, s, zb }
let letzte = [];
function rahmen(s, T, C) {
  const P = plan(s, C), i = bildNr(P, T), key = s.id + '|' + P.clip + '|' + i; let q = letzte.find(q => q.key === key); if (q) return q;
  if (vorschau.has(P.F.name)) { let n0 = 0; P.F.stuetzen.forEach((q, j) => { if (!q.nur_bild && Math.abs(q.u - P.u[i]) < Math.abs(P.F.stuetzen[n0].u - P.u[i])) n0 = j; }); const im = vorschau.get(P.F.name)[n0], c = createCanvas(W, H), k = W * P.F.mass; c.getContext('2d').drawImage(im, (im.width - k) / 2, (im.height - k * H / W) / 2, k, k * H / W, 0, 0, W, H); q = { key, kam: kamAus(P.F.stuetzen[n0]), bild: c, F: P.F }; }
  else {
    let clip = P.clip, nr = i, n = P.u.length; if (!da(P.F, clip)) { clip = einzel(P, i); nr = 0; n = 1; if (!da(P.F, clip)) backen([{ fahrt: P.F.name, clip, u: [P.u[i]], schaerfe: P.schaerfe }]); }
    const m = meta(P.F, clip), c = createCanvas(W, H), roh = rohbild(P.F, clip, nr, n); c.getContext('2d').putImageData(new ImageData(roh, W, H), 0, 0);
    q = { key, kam: m.kamera[nr], bild: c, roh, F: P.F, schaerfe: P.schaerfe, tiefe() { if (!q.z) Object.assign(q, tiefe(P.F, clip, nr, m)); return q; } };
  }
  letzte.push(q); if (letzte.length > 3) letzte.shift(); return q;
}
// Einstellung { haus: '270>20,150>210' } faerbt nur Flaechen eines Farbtons um (gleiche Kulisse, anderes Haus). von>nach in Grad, dahinter |breite (Standard 38)
function hausfarbe(x, tint) {
  const L = tint.slice(10).split(',').map(t => { const [a, b] = t.split('>'), [n, w] = b.split('|'); return [+a, +n, +(w || 38)]; }), d = x.getImageData(0, 0, W, H), p = d.data;
  const T = new Float32Array(360 * 2); for (let h = 0; h < 360; h++) for (const [a, n, w] of L) { let q = Math.abs(((h - a + 540) % 360) - 180); q = 1 - Math.min(1, Math.max(0, (q - w * .6) / (w * .4))); if (q > T[h * 2]) { T[h * 2] = q; T[h * 2 + 1] = ((n - a + 540) % 360) - 180; } }
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], g = p[i + 1], b = p[i + 2], hi = Math.max(r, g, b), lo = Math.min(r, g, b), c = hi - lo; if (c < 12) continue;
    let h = hi === r ? (g - b) / c : hi === g ? 2 + (b - r) / c : 4 + (r - g) / c; h *= 60; if (h < 0) h += 360; const j = (h | 0) % 360, w = T[j * 2]; if (!w) continue;
    const s = c / hi, v = w * Math.min(1, Math.max(0, (s - .14) / .1)); if (!v) continue;
    const m = ((h + T[j * 2 + 1]) % 360 + 360) % 360 / 60, f = k => { const u = (k + m) % 6; return hi - c * Math.max(0, Math.min(u, 4 - u, 1)); }, R = f(5), G = f(3), B = f(1), l0 = .3 * r + .59 * g + .11 * b, l1 = .3 * R + .59 * G + .11 * B, e = Math.min(255 / hi, l1 ? 1 + (l0 / l1 - 1) * .7 : 1);
    p[i] = r + (R * e - r) * v; p[i + 1] = g + (G * e - g) * v; p[i + 2] = b + (B * e - b) * v;
  }
  x.putImageData(d, 0, 0);
}
function hintergrund(q, frozen, tint) {
  if (!frozen && !tint) return q.bild; const k = (frozen ? 'f' : '') + (tint || ''); if (q[k]) return q[k];
  const c = createCanvas(W, H), x = c.getContext('2d'); x.drawImage(q.bild, 0, 0); if (tint && tint.startsWith('hausfarbe:')) hausfarbe(x, tint); else if (tint) { x.globalCompositeOperation = 'multiply'; x.fillStyle = tint; x.fillRect(0, 0, W, H); }
  if (frozen) { const d = x.getImageData(0, 0, W, H), p = d.data; for (let i = 0; i < p.length; i += 4) { const r = p[i], g = p[i + 1], b = p[i + 2], l = .3 * r + .55 * g + .15 * b; p[i] = (l * .66 + 22) * .86 + r * .14; p[i + 1] = (l * .82 + 38) * .86 + g * .14; p[i + 2] = (l * .92 + 66) * .86 + b * .14; } x.putImageData(d, 0, 0); }
  return q[k] = c;
}
function kamera2d(C, rec, t, d) { // zusaetzlicher 2D-Ausschnitt (k.cam) und Wackeln ueber der echten Fahrt
  let [cx, cy, z] = rec.cam ? (rec.cam.length === 1 ? rec.cam[0].slice(1) : C.kf(rec.cam, t)) : [W / 2, H / 2, 1];
  for (const [t0, dur, amp] of rec.shakes) if (t >= t0 && t < t0 + dur) { const q = 1 - (t - t0) / dur; z *= 1 + 2.1 * amp * q / H; cx += Math.sin(t * 71) * amp * q; cy += Math.cos(t * 83) * amp * q; }
  if (rec.hand) { const [a, v] = rec.hand, s = t * v + (d * 7.3) % 9; z *= 1 + 2.6 * a / H; cx += a * (Math.sin(s * 1.31) * .6 + Math.sin(s * 2.17 + 1.3) * .4); cy += a * (Math.sin(s * 1.07 + 2) * .6 + Math.sin(s * 2.63) * .3); }
  z = Math.max(1, z); const hw = W / 2 / z, hh = H / 2 / z; return [cl(cx, hw, W - hw), cl(cy, hh, H - hh), z];
}

// ---------- Figuren in der Welt ----------
// Ort zur Zeit t: [x,y,z] | [x,y] | 'anker' | 'a>b@.4' | Keyframes [[t, ort, ease], ...] oder [[t, x, y, z, ease], ...]
function ortWelt(k, w, t) {
  if (typeof w === 'string') { const m = w.match(/^(\w+)>(\w+)@([\d.]+)$/), A = k.q3.F.anker || {}; if (m) { const a = ortWelt(k, m[1], t), b = ortWelt(k, m[2], t); return a.map((v, i) => v + (b[i] - v) * +m[3]); } if (!A[w]) throw new Error(`${k.shot.id}: Welt-Anker "${w}" fehlt in ${k.q3.F.name} (${Object.keys(A)})`); return A[w]; }
  if (!isKf(w)) return [w[0], w[1], w[2] || 0];
  const L = w.map(e => typeof e[1] === 'number' ? [e[0], [e[1], e[2], typeof e[3] === 'number' ? e[3] : 0], typeof e[e.length - 1] === 'string' ? e[e.length - 1] : undefined] : e);
  if (t <= L[0][0]) return ortWelt(k, L[0][1], t);
  for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const a = ortWelt(k, L[i - 1][1], t), b = ortWelt(k, L[i][1], t), u = (k.EASE[L[i][2] || 'io'] || k.EASE.io)((t - L[i - 1][0]) / Math.max(1e-6, L[i][0] - L[i - 1][0])); return a.map((v, j) => v + (b[j] - v) * u); }
  return ortWelt(k, L[L.length - 1][1], t);
}
// Stellung einer Tafel, die senkrecht in der Welt steht: Fusspunkt, Massstab, Neigung, Stauchung
function stand(k, o, tt, hoehe) {
  const K = k.q3.kam, P = ortWelt(k, o.welt, tt), a = projekt(K, P), b = projekt(K, [P[0], P[1], P[2] + hoehe]), zm = (a.z + b.z) / 2, ppm = K[12] / zm, L = Math.hypot(b.x - a.x, b.y - a.y);
  return { x: a.x, y: a.y, ppm, z: a.z, dz: (b.z - a.z) / hoehe, P, hoehe, nei: cl(Math.atan2(b.x - a.x, a.y - b.y), -.5, .5), ys: cl(L / hoehe / ppm, .78, 1.1) };
}
// Blickrichtung in der Welt -> Drehung im Bild. blick in Grad: 0 = +x (rechts), 90 = +y (nach hinten), -90 = -y (nach vorn); auch Keyframes. zu: [x, y] oder Anker = schaut dorthin.
function drehung(k, o, p, tt) {
  const K = k.q3.kam, g = Math.atan2(K[1] - p.P[1], K[0] - p.P[0]) / D, um = b => { let v = b - g; while (v > 180) v -= 360; while (v < -180) v += 360; return v; };
  if (isKf(o.zu)) { // wechselnde Ziele: der Winkel wird ueberblendet, nicht der Ort (sonst springt die Figur, wenn der Punkt durch sie hindurchlaeuft)
    let alt = null; return o.zu.map(([t, z, ...r]) => { const q = ortWelt(k, z, tt), b = Math.atan2(q[1] - p.P[1], q[0] - p.P[0]) / D; let v = um(b); if (alt !== null) { while (v - alt > 180) v -= 360; while (v - alt < -180) v += 360; } alt = v; return [t, v, ...r]; }); }
  if (o.zu !== undefined) { const q = ortWelt(k, o.zu, tt); return um(Math.atan2(q[1] - p.P[1], q[0] - p.P[0]) / D); }
  if (!isKf(o.blick)) return um(o.blick);
  const e = um(o.blick[0][1]) - o.blick[0][1]; return o.blick.map(([t, b, ...r]) => [t, b + e, ...r]);
}
// Weg in Figureneinheiten fuer die Schrittlaenge (rig2.spiel): seitlich und auf die Kamera zu
function schritte(k, o, p, je) {
  if (!isKf(o.welt)) return null; const K = k.q3.kam, c = norm([K[0] - p.P[0], K[1] - p.P[1], 0]);
  return t => { const q = ortWelt(k, o.welt, t); return [(-c[1] * q[0] + c[0] * q[1]) * je, (c[0] * q[0] + c[1] * q[1]) * je / 2.2, 1]; };
}
// Boden je Kulisse: Farbe und Staerke der Figurenschatten; gras = Halme bis zu dieser Hoehe (m) verdecken die Sohlen
const BODEN = Object.assign({
  e17_garten: { rgb: [10, 30, 34], schlag: .56, kontakt: .8, gras: .07 }, e17_garten_t: { rgb: [58, 34, 30], schlag: .54, kontakt: .78, gras: .08 }, e17_garten_f: { rgb: [40, 32, 40], schlag: .26, kontakt: .74, gras: .08 }, e17_garten_b: { rgb: [26, 12, 20], schlag: .2, kontakt: .74, gras: .08 }, e17_garten_r: { rgb: [24, 28, 34], schlag: .18, kontakt: .7, gras: .07 }, e17_garten_n: { rgb: [10, 14, 44], schlag: .36, kontakt: .76, gras: .07 }, e17_garten_m: { rgb: [14, 14, 44], schlag: .36, kontakt: .76, gras: .08 }, e17_stadt: { rgb: [24, 28, 44], schlag: .5, kontakt: .74 }, // Folge 17
  e15_stadt: { rgb: [30, 26, 44], schlag: .3, kontakt: .74 }, e15_stadt_gut: { rgb: [34, 24, 58], schlag: .54, kontakt: .74 }, e15_stadt_do: { rgb: [22, 20, 30], schlag: .16, kontakt: .5 }, e15_stadt_rot: { rgb: [22, 20, 30], schlag: .16, kontakt: .5 }, e15_stadt_flut: { rgb: [10, 14, 36], schlag: 0, kontakt: .3 },
  e15_wache: { rgb: [44, 34, 40], schlag: .46, kontakt: .74 }, e15_wache_mo: { rgb: [30, 30, 46], schlag: .34, kontakt: .74 }, e11_zahnarzt_r: { rgb: [40, 36, 48], schlag: .4, kontakt: .74 }, // Folge 15
  e16_haus: { rgb: [48, 20, 38], schlag: .5, kontakt: .74 }, e16_haus_d: { rgb: [40, 16, 40], schlag: .5, kontakt: .6 }, e16_keller: { rgb: [44, 22, 36], schlag: .5, kontakt: .74 }, // Folge 16
  e11_flur: { rgb: [48, 18, 38], schlag: .5, kontakt: .72 }, e11_nils: { rgb: [44, 22, 30], schlag: .5, kontakt: .72 }, e11_kueche: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, e11_baumarkt: { rgb: [44, 36, 52], schlag: .42, kontakt: .7 }, e11_schule: { rgb: [40, 34, 54], schlag: .46, kontakt: .7 }, e11_klein: { rgb: [46, 24, 42], schlag: .48, kontakt: .72 }, petersen: { rgb: [34, 26, 58], schlag: .52, kontakt: .74 }, bushalt: { rgb: [40, 28, 58], schlag: .54, kontakt: .74 }, krankenhaus: { rgb: [40, 36, 58], schlag: .46, kontakt: .7 }, markt: { rgb: [40, 22, 58], schlag: .54, kontakt: .74 }, sportplatz: { rgb: [6, 32, 34], schlag: .58, kontakt: .8, gras: .09 }, wohnzimmer: { rgb: [46, 16, 40], schlag: .46, kontakt: .7 }, garten: { rgb: [6, 30, 34], schlag: .62, kontakt: .8, gras: .22 }, opazimmer: { rgb: [34, 12, 34], schlag: .56, kontakt: .74 }, kindergarten: { rgb: [46, 14, 44], schlag: .54, kontakt: .74 }, zoo: { rgb: [44, 26, 58], schlag: .5, kontakt: .7 }, strasse: { rgb: [30, 26, 66], schlag: .56, kontakt: .74 }, kueche: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, kinderzimmer: { rgb: [44, 16, 44], schlag: .5, kontakt: .72 }, flur: { rgb: [48, 18, 38], schlag: .5, kontakt: .72 }, hauswinter: { rgb: [58, 74, 130], schlag: .46, kontakt: .6 }, baeckerei: { rgb: [58, 24, 34], schlag: .5, kontakt: .72 }, klasse: { rgb: [50, 24, 40], schlag: .5, kontakt: .72 }, schuhladen: { rgb: [48, 20, 44], schlag: .5, kontakt: .72 }, friseur: { rgb: [40, 24, 54], schlag: .5, kontakt: .7 } }, boden0 = { rgb: [34, 14, 52], schlag: .5, kontakt: .68, e4b_kindergarten: { rgb: [46, 14, 44], schlag: .54, kontakt: .74 }, e4b_petersen: { rgb: [44, 20, 36], schlag: .52, kontakt: .74 }, e4b_timogarten: { rgb: [10, 18, 48], schlag: .5, kontakt: .8, gras: .12 }, e4b_kinderzimmer: { rgb: [44, 16, 44], schlag: .5, kontakt: .72 } },
 { seetag: { rgb: [6, 30, 34], schlag: .6, kontakt: .8, gras: .1 }, ziegelei: { rgb: [6, 32, 34], schlag: .58, kontakt: .8, gras: .09 }, bahnsteig: { rgb: [34, 24, 54], schlag: .5, kontakt: .72 }, kammer: { rgb: [40, 18, 36], schlag: .5, kontakt: .72 }, gehweg: { rgb: [40, 24, 58], schlag: .52, kontakt: .74 }, markt: { rgb: [40, 22, 58], schlag: .54, kontakt: .74 }, sportplatz: { rgb: [6, 32, 34], schlag: .58, kontakt: .8, gras: .09 }, wohnzimmer: { rgb: [46, 16, 40], schlag: .46, kontakt: .7 }, garten: { rgb: [6, 30, 34], schlag: .62, kontakt: .8, gras: .22 }, opazimmer: { rgb: [34, 12, 34], schlag: .56, kontakt: .74 }, kindergarten: { rgb: [46, 14, 44], schlag: .54, kontakt: .74 }, zoo: { rgb: [44, 26, 58], schlag: .5, kontakt: .7 }, strasse: { rgb: [30, 26, 66], schlag: .56, kontakt: .74 }, kueche: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, kinderzimmer: { rgb: [44, 16, 44], schlag: .5, kontakt: .72 }, flur: { rgb: [48, 18, 38], schlag: .5, kontakt: .72 }, hauswinter: { rgb: [58, 74, 130], schlag: .46, kontakt: .6 }, baeckerei: { rgb: [58, 24, 34], schlag: .5, kontakt: .72 }, klasse: { rgb: [50, 24, 40], schlag: .5, kontakt: .72 }, schuhladen: { rgb: [48, 20, 44], schlag: .5, kontakt: .72 }, friseur: { rgb: [40, 24, 54], schlag: .5, kontakt: .7 } }, boden0 = { rgb: [34, 14, 52], schlag: .5, kontakt: .68 },
 {
  // Folge 5 (Werte vom jeweiligen Ausgangsset, Schnee wie hauswinter)
  e5_kueche: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, e5_klasse: { rgb: [50, 24, 40], schlag: .5, kontakt: .72 }, e5_wohnzimmer: { rgb: [46, 16, 40], schlag: .46, kontakt: .7 }, e5_garten: { rgb: [6, 30, 34], schlag: .62, kontakt: .8, gras: .22 }, e5_hallenbad: { rgb: [16, 44, 66], schlag: .48, kontakt: .7 },
  e5_schneehaus: { rgb: [58, 74, 130], schlag: .46, kontakt: .6 }, e5_schulhof: { rgb: [58, 74, 130], schlag: .46, kontakt: .6 }, e5_bushalt: { rgb: [58, 74, 130], schlag: .46, kontakt: .6 }, e5_markt: { rgb: [40, 22, 58], schlag: .54, kontakt: .74 },
  // Folge 6 (Werte vom jeweiligen Ausgangsset)
  e6_kreisel: { rgb: [30, 26, 66], schlag: .56, kontakt: .74 }, e6_linde: { rgb: [30, 26, 66], schlag: .56, kontakt: .74 }, e6_rast: { rgb: [30, 26, 66], schlag: .56, kontakt: .74 }, e6_land: { rgb: [30, 26, 66], schlag: .56, kontakt: .74 }, e6_stadion: { rgb: [6, 32, 34], schlag: .58, kontakt: .8, gras: .09 }, e6_eis: { rgb: [58, 74, 130], schlag: .46, kontakt: .6 }, e6_flur: { rgb: [48, 18, 38], schlag: .5, kontakt: .72 }, e6_zimmer: { rgb: [44, 16, 44], schlag: .5, kontakt: .72 }, e6_kueche: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, e6_klasse: { rgb: [50, 24, 40], schlag: .5, kontakt: .72 }, e6_bahnhof: { rgb: [34, 24, 54], schlag: .5, kontakt: .72 },
  // Folge 7, Kulissen Gruppe 1 (Schluessel mit Ansicht geht vor)
  e7_druckerei: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, e7_kueche: { rgb: [18, 16, 54], schlag: .5, kontakt: .74 }, e7_hausschnitt: { rgb: [22, 18, 58], schlag: .48, kontakt: .74 }, e7_druckhaus: { rgb: [44, 20, 58], schlag: .54, kontakt: .74 },
  e7_klasse: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, e7_klasse_b: { rgb: [6, 32, 34], schlag: .58, kontakt: .8, gras: .1 },
  // Folge 7, Kulissen Gruppe 2
  e7_strasse: { rgb: [34, 24, 58], schlag: .54, kontakt: .74 }, e7_strasse_b: { rgb: [22, 20, 62], schlag: .42, kontakt: .72 }, e7_tor: { rgb: [34, 24, 58], schlag: .54, kontakt: .74 }, e7_tor_b: { rgb: [22, 20, 62], schlag: .42, kontakt: .72 },
  e7_markt: { rgb: [40, 22, 58], schlag: .54, kontakt: .74 }, e7_markt_b: { rgb: [30, 16, 52], schlag: .46, kontakt: .74 }, e7_flur: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, e7_baeckerei: { rgb: [48, 24, 50], schlag: .54, kontakt: .74 },
  e9_festwiese: { rgb: [6, 32, 34], schlag: .58, kontakt: .8, gras: .09 }, e9_garten: { rgb: [6, 32, 34], schlag: .58, kontakt: .8, gras: .09 }, // Folge 9
  e9_bushalt: { rgb: [40, 24, 58], schlag: .52, kontakt: .74 }, e9_schulhof: { rgb: [40, 24, 58], schlag: .52, kontakt: .74 }, e9_markt: { rgb: [40, 24, 58], schlag: .52, kontakt: .74 },
  e9_wohnzimmer: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, e9_klasse: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, e9_umkleide: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, e9_aula: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 },
  e9_sportnacht: { rgb: [14, 16, 48], schlag: .5, kontakt: .74, gras: .05 },
  // Folge 10, Kulissen Gruppe 1
  e10_tuer: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, e10_tuer_c: { rgb: [18, 16, 54], schlag: .44, kontakt: .74 }, e10_treppe: { rgb: [58, 24, 34], schlag: .5, kontakt: .72 }, e10_garderobe: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 },
  e10_garderobe_b: { rgb: [18, 14, 48], schlag: .46, kontakt: .74 }, e10_bahnhof: { rgb: [40, 24, 58], schlag: .5, kontakt: .72 },
  // Folge 10, Kulissen Gruppe 2 (Werte der Vorlagen)
  e10_markt: { rgb: [40, 22, 58], schlag: .54, kontakt: .74 }, e10_markt_b: { rgb: [30, 16, 52], schlag: .46, kontakt: .74 }, e10_strasse: { rgb: [34, 24, 58], schlag: .54, kontakt: .74 },
  e10_kita: { rgb: [6, 30, 34], schlag: .6, kontakt: .8, gras: .1 }, e10_see: { rgb: [6, 30, 34], schlag: .6, kontakt: .8, gras: .1 },
  // Folge 11, Kulissen aussen (Schluessel mit Ansicht geht vor)
  e11_wueste: { rgb: [72, 38, 40], schlag: .5, kontakt: .74 }, e11_strand: { rgb: [70, 44, 44], schlag: .46, kontakt: .72 }, e11_eis: { rgb: [58, 74, 130], schlag: .46, kontakt: .6 }, e11_leuchtturm: { rgb: [38, 30, 48], schlag: .5, kontakt: .74 }, e11_leuchtturm_s: { rgb: [18, 16, 38], schlag: .4, kontakt: .74 },
  e11_zahnarzt: { rgb: [44, 30, 46], schlag: .44, kontakt: .72 },
  e11_schild: { rgb: [48, 24, 48], schlag: .54, kontakt: .76 }, e11_wagen: { rgb: [18, 26, 30], schlag: .4, kontakt: .78, gras: .08 },
  // Folge 17, Teil F
  e17_freibad: { rgb: [44, 26, 58], schlag: .54, kontakt: .74 }, e17_freibad_n: { rgb: [44, 26, 58], schlag: .36, kontakt: .74 }, e17_zimmer: { rgb: [30, 20, 52], schlag: .44, kontakt: .74 }, e17_kueche: { rgb: [58, 24, 34], schlag: .5, kontakt: .74 },
  // Folge 14: Haus mit Vorgarten (Schluessel mit Ansicht geht vor)
  e14_haus: { rgb: [30, 26, 50], schlag: .54, kontakt: .76, gras: .06 }, e14_haus_d: { rgb: [22, 22, 58], schlag: .4, kontakt: .74, gras: .06 }, e14_haus_z: { rgb: [22, 22, 58], schlag: .4, kontakt: .74, gras: .06 }, e14_haus_n: { rgb: [12, 14, 48], schlag: .44, kontakt: .74, gras: .06 }, e14_haus_a: { rgb: [44, 24, 58], schlag: .5, kontakt: .74, gras: .06 },
  // Folge 18 (Schluessel mit Ansicht geht vor)
  e18_bach: { rgb: [10, 26, 40], schlag: .56, kontakt: .8, gras: .1 }, e18_bach_n: { rgb: [10, 14, 46], schlag: .46, kontakt: .76, gras: .08 }, e18_bach_m: { rgb: [10, 14, 46], schlag: .46, kontakt: .76, gras: .08 },
  e18_strasse: { rgb: [22, 20, 60], schlag: .46, kontakt: .74 }, e18_strasse_t: { rgb: [34, 24, 58], schlag: .54, kontakt: .74 },
  e18_klein: { rgb: [58, 24, 34], schlag: .5, kontakt: .72 }, e18_klein_fn: { rgb: [16, 14, 50], schlag: .44, kontakt: .74 }, e18_klein_s: { rgb: [44, 40, 66], schlag: .44, kontakt: .72 }, e18_klein_g: { rgb: [10, 16, 44], schlag: .5, kontakt: .8, gras: .1 }, e18_klein_a: { rgb: [18, 18, 58], schlag: .44, kontakt: .74 }, e18_klein_l: { rgb: [18, 20, 50], schlag: .44, kontakt: .74 },
  // Folge 8, Kulissen Gruppe 2 (Schluessel mit Ansicht geht vor)
  e8_gondel: { rgb: [58, 22, 34], schlag: .5, kontakt: .74 }, e8_gondel_s: { rgb: [44, 18, 60], schlag: .44, kontakt: .74 }, e8_gondel_b: { rgb: [18, 16, 54], schlag: .42, kontakt: .74 },
  e8_strasse: { rgb: [40, 24, 58], schlag: .52, kontakt: .74 }, e8_strasse_h: { rgb: [26, 20, 62], schlag: .44, kontakt: .74 },
  e8_klasse: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, e8_wartezimmer: { rgb: [58, 28, 40], schlag: .48, kontakt: .7 }, e8_kueche: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 },
  e8_garten: { rgb: [20, 30, 24], schlag: .58, kontakt: .8, gras: .16 }, e8_garten_n: { rgb: [10, 16, 44], schlag: .5, kontakt: .8, gras: .16 },
  // Folge 8, Kulissen Gruppe 1 (Schluessel mit Ansicht geht vor)
  e8_rummel: { rgb: [44, 24, 58], schlag: .52, kontakt: .74 }, e8_rummel_d: { rgb: [34, 16, 58], schlag: .44, kontakt: .74 }, e8_rummel_x: { rgb: [16, 16, 56], schlag: .42, kontakt: .74 }, e8_oben: { rgb: [44, 24, 58], schlag: .52, kontakt: .74 },
  e8_stadion: { rgb: [6, 32, 34], schlag: .58, kontakt: .8, gras: .06 }, e8_sportplatz: { rgb: [24, 26, 30], schlag: .56, kontakt: .8, gras: .07 }, e8_bushalt: { rgb: [40, 28, 58], schlag: .54, kontakt: .74 }, e8_bushalt_d: { rgb: [28, 16, 58], schlag: .46, kontakt: .74 },
  e8_treppe: { rgb: [48, 18, 38], schlag: .5, kontakt: .72 },
  e3e_garten: { rgb: [10, 22, 44], schlag: .5, kontakt: .8, gras: .1 },
  e3c_sportplatz: { rgb: [8, 34, 30], schlag: .56, kontakt: .78, gras: .08 },
  e3c_strasse: { rgb: [34, 24, 58], schlag: .54, kontakt: .74 },
  obernicken: { rgb: [40, 22, 58], schlag: .54, kontakt: .74 }, ortsschild: { rgb: [6, 30, 34], schlag: .62, kontakt: .8, gras: .1 }, markt: { rgb: [40, 22, 58], schlag: .54, kontakt: .74 }, sportplatz: { rgb: [6, 32, 34], schlag: .58, kontakt: .8, gras: .09 }, wohnzimmer: { rgb: [46, 16, 40], schlag: .46, kontakt: .7 }, garten: { rgb: [6, 30, 34], schlag: .62, kontakt: .8, gras: .22 }, opazimmer: { rgb: [34, 12, 34], schlag: .56, kontakt: .74 }, kindergarten: { rgb: [46, 14, 44], schlag: .54, kontakt: .74 }, zoo: { rgb: [44, 26, 58], schlag: .5, kontakt: .7 }, strasse: { rgb: [30, 26, 66], schlag: .56, kontakt: .74 }, kueche: { rgb: [58, 22, 34], schlag: .5, kontakt: .72 }, kinderzimmer: { rgb: [44, 16, 44], schlag: .5, kontakt: .72 }, flur: { rgb: [48, 18, 38], schlag: .5, kontakt: .72 }, hauswinter: { rgb: [58, 74, 130], schlag: .46, kontakt: .6 }, baeckerei: { rgb: [58, 24, 34], schlag: .5, kontakt: .72 }, klasse: { rgb: [50, 24, 40], schlag: .5, kontakt: .72 }, schuhladen: { rgb: [48, 20, 44], schlag: .5, kontakt: .72 }, friseur: { rgb: [40, 24, 54], schlag: .5, kontakt: .7 }, e3c_schild: { rgb: [30, 28, 48], schlag: .56, kontakt: .78, gras: .13 } }, boden0 = { rgb: [34, 14, 52], schlag: .5, kontakt: .68 });
const bodenVon = k => BODEN[k.q3.F.set + '_' + k.q3.F.ansicht] || BODEN[k.q3.F.set] || boden0;
// Umrisse: ab 4,5 Bildpunkten waechst der Strich kaum noch mit der Figur (nahe Koepfe behalten eine feine Linie). f = eigener Faktor
function strich(s, f = 1) { const px = 9 * s; return f * (px <= 4.5 ? px : 4.5 + (px - 4.5) * .2) / px; }
let ebene = null, weichE = null, halb = null, sil = null, sil2 = null;
const SM = 110, SW = 460, SH = 360, SX = SW / 2, SY = 320; // Schattenriss: Pixel je Meter
// Zeichnet male(ctx) (Ursprung = Fusspunkt, Einheit Bildpixel bei ppm) als Tafel in die Szene: Schatten, Verdeckung, Schaerfe
function setzen(k, p, male, o = {}) {
  const q = k.q3, K = q.kam, ctx = k.ctx, dx = o.dx || 0, dy = o.dy || 0;
  if (p.z < .12) return;
  const stelle = c => { c.translate(p.x + dx, p.y); c.rotate(p.nei); c.translate(0, dy); c.scale(1, p.ys); };
  if (!q.tiefe) { ctx.save(); stelle(ctx); male(ctx); ctx.restore(); return; }
  q.tiefe(); if (!k.zb) { k.zb = q.zb || (q.zb = new Float32Array(W * H)); k.zb.set(q.z); }
  if (!ebene) { ebene = createCanvas(W, H); halb = createCanvas(W / 2, H / 2); sil = createCanvas(SW, SH); sil2 = createCanvas(SW, SH); weichE = createCanvas(W, H); }
  if (o.schatten !== 0) schatten(k, p, male, o, dx, dy);
  if (o.umriss && o.umriss.nur) { if (o.umriss.linie) umrisslinie(k, p, male, stelle, o.umriss.linie); return; } // nur der Schattenriss (oder seine Linie), keine Figur
  let e = ebene.getContext('2d'), bl = o.weich || 0; e.setTransform(1, 0, 0, 1, 0, 0); e.globalAlpha = 1; e.clearRect(0, 0, W, H); e.save();
  if (q.schaerfe) { const [f, st] = q.schaerfe, r = Math.max(0, st * (1 - f / p.z) - .12 * st) * .8; if (r > .8 && o.weich === undefined) bl = r; }
  stelle(e); male(e); e.restore(); // unscharf erst als Ganzes (ctx.filter gilt sonst je Einzelform)
  const ti = k.rec0 && k.rec0.tint && !k.frozen ? k.rec0.tint : null; // Nacht u. ae.: Figur bekommt genau die Faerbung der Kulisse
  if (ti || o.licht) { const v = weichE.getContext('2d'), X = v2 => { v2.setTransform(1, 0, 0, 1, 0, 0); v2.globalAlpha = 1; v2.globalCompositeOperation = 'source-over'; };
    if (ti) { X(v); v.clearRect(0, 0, W, H); v.drawImage(ebene, 0, 0); X(e); e.globalCompositeOperation = 'multiply'; e.fillStyle = ti; e.fillRect(0, 0, W, H); e.globalCompositeOperation = 'destination-in'; e.drawImage(weichE, 0, 0); X(e); }
    if (o.licht) { const [lx, ly, lc, la] = o.licht; X(v); v.clearRect(0, 0, W, H); v.drawImage(ebene, 0, 0); v.globalCompositeOperation = 'destination-out'; v.filter = 'blur(3px)'; v.drawImage(ebene, -lx * p.ppm, ly * p.ppm); v.filter = 'none'; { const sx = -lx * p.ppm, sy = ly * p.ppm, bx = Math.abs(sx) + 5, by = Math.abs(sy) + 5; v.clearRect(sx < 0 ? W - bx : 0, 0, bx, H); v.clearRect(0, sy < 0 ? H - by : 0, W, by); } /* sonst heller Streifen am Bildrand bei angeschnittenen Figuren */ v.globalCompositeOperation = 'source-in'; v.fillStyle = lc; v.fillRect(0, 0, W, H); X(v); e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-atop'; e.globalAlpha = la; e.drawImage(weichE, 0, 0); e.restore(); X(e); } }
  if (o.ton) { const v = weichE.getContext('2d'); v.setTransform(1, 0, 0, 1, 0, 0); v.globalAlpha = 1; v.globalCompositeOperation = 'source-over'; v.clearRect(0, 0, W, H); v.drawImage(ebene, 0, 0); e.save(); e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'multiply'; e.fillStyle = o.ton; e.fillRect(0, 0, W, H); e.globalCompositeOperation = 'destination-in'; e.drawImage(weichE, 0, 0); e.restore(); } // o.ton: diese eine Figur einfaerben (steht im Schatten)
  if (o.wand) { // weicher Schatten auf die Flaeche dicht dahinter (Schrank, Wand): [m nach rechts, m nach unten, Staerke]
    const [wx, wy, wa] = o.wand, v = halb.getContext('2d'); v.clearRect(0, 0, W / 2, H / 2); v.filter = `blur(${(.012 * p.ppm).toFixed(1)}px)`; v.drawImage(ebene, wx * p.ppm / 2, wy * p.ppm / 2, W / 2, H / 2); v.filter = 'none'; v.globalCompositeOperation = 'source-in'; v.fillStyle = 'rgb(34,14,52)'; v.fillRect(0, 0, W / 2, H / 2); v.globalCompositeOperation = 'source-over'; ctx.save(); ctx.globalAlpha = wa; ctx.drawImage(halb, 0, 0, W, H); ctx.restore(); }
  if (bl) { const v = weichE.getContext('2d'); v.setTransform(1, 0, 0, 1, 0, 0); v.clearRect(0, 0, W, H); v.filter = `blur(${bl.toFixed(1)}px)`; v.drawImage(ebene, 0, 0); v.filter = 'none'; e = v; }
  // Verdeckung: alles, was naeher ist als die Tafel und ueber dem Boden der Figur liegt
  const x0 = Math.max(0, Math.floor(p.x + dx - (o.weit || 1.9) * p.ppm)), x1 = Math.min(W, Math.ceil(p.x + dx + (o.weit || 1.9) * p.ppm)), y0 = Math.max(0, Math.floor(p.y + dy - (o.gross || 3) * p.ppm)), y1 = Math.min(H, Math.ceil(p.y + dy + (o.unten || .5) * p.ppm)), w = x1 - x0, h = y1 - y0;
  if (w <= 0 || h <= 0) return;
  const im = e.getImageData(x0, y0, w, h), a = im.data, zb = k.zb, zs = p.z + (o.tiefe || 0), dick = o.dick === undefined ? .14 : o.dick, f = 1 / K[12], jeH = 1 / (p.ppm * p.ys); let n = 0; const P2 = p.P[2];
  const M = new Uint8Array(w * h), gras = bodenVon(k).gras || 0, boden = p.P[2] + (gras ? .014 : .045);
  for (let y = 0, i = 0; y < h; y++) {
    const Y = y + y0, hoch = (p.y + dy - Y) * jeH, zf = zs + p.dz * hoch, gr = zf - dick, vy = (Y + .5 - H / 2) * f, wz0 = K[8] * vy + K[11], wzx = K[5] * f; let j = Y * W + x0;
    for (let x = 0; x < w; x++, i++, j++) { if (!a[i * 4 + 3]) { M[i] = 2; continue; } const z = zb[j]; if (z < (gras ? zf - .03 : gr)) { const wh = K[2] + z * (wz0 + wzx * (x + x0 + .5 - W / 2)); if (wh > boden && (z < gr || wh < P2 + gras)) { M[i] = 1; n++; } } if (M[i]) continue; if (a[i * 4 + 3] > 140 && z > zf - dick) zb[j] = zf; }
  }
  if (n) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!a[i * 4 + 3]) continue; let m = M[i], u = m, z = 1; // Kante ueber 3x3 glaetten
      if (x && x < w - 1 && y && y < h - 1) { const nb = q => M[q] === 2 ? m : M[q]; u = 2 * m + nb(i - 1) + nb(i + 1) + nb(i - w) + nb(i + w); z = 6; /* leere Nachbarn (M 2) zaehlen wie der Punkt selbst, sonst bleibt der Umriss Verdeckter als feine Linie stehen */ if ((u === 0 || u === 6)) { if (m) a[i * 4 + 3] = 0; continue; } } a[i * 4 + 3] *= 1 - u / z; }
    e.putImageData(im, x0, y0);
  }
  ctx.save(); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha; ctx.drawImage(e.canvas, x0, y0, w, h, x0, y0, w, h); ctx.restore();
}
// ---------- Eigener Umriss (o.umriss, siehe ENGINE.md): der Schatten hat eine andere Haltung, Farbe und Lichtquelle als die Figur. Ohne o.umriss rechnet schatten() genau wie immer. ----------
// { rgb, kraft, kante, sonne: [x, y, z] | [[..], ..], lampe: [x, y, z], karte: false, weit, lift, nur: true, linie: { farbe, px, rand, alpha } }
let riss = null, riss2 = null, linE = null; const UQ = 2; // Schattenriss doppelt aufgeloest (scharfer Rand)
function umrisslinie(k, p, male, stelle, li) { // duenne Linie aussen um die Figur
  if (!linE) linE = createCanvas(W, H); const { farbe = '#4fa8ff', px = 7, rand = 3, alpha = 1 } = li, e = ebene.getContext('2d'), v = weichE.getContext('2d'), l = linE.getContext('2d');
  for (const c of [e, v, l]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); }
  e.save(); stelle(e); male(e); e.restore(); const ring = (c, r, f) => { const n = 28; for (let i = 0; i < n; i++) c.drawImage(ebene, Math.cos(i / n * 2 * Math.PI) * r, Math.sin(i / n * 2 * Math.PI) * r); c.globalCompositeOperation = 'source-in'; c.fillStyle = f; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; };
  ring(l, px + rand, 'rgba(255,255,255,.5)'); ring(v, px, farbe); l.globalCompositeOperation = 'destination-out'; l.drawImage(weichE, 0, 0); l.globalCompositeOperation = 'source-over'; l.drawImage(weichE, 0, 0); l.globalCompositeOperation = 'destination-out'; l.drawImage(ebene, 0, 0); l.globalCompositeOperation = 'source-over';
  const c = k.ctx; c.save(); c.globalAlpha *= alpha; c.drawImage(linE, 0, 0); c.restore();
}
// Wo schon ein Schatten liegt, zaehlt der dunklere (sonst wuerden sich blauer und normaler Schatten addieren). Nur wirksam, sobald im Bild ein eigener Umriss liegt.
const schattenlage = k => { if (!k.sk || k.sk.zb !== k.zb) k.sk = { n: new Float32Array(W * H / 4), u: null, zb: k.zb }; return k.sk; };
// Schlagschatten: von jedem Kulissenpunkt aus zur Sonne schauen; trifft der Strahl die Figur (Schattenriss auf einer Tafel quer zum Licht), wird es dunkler.
// So faellt der Schatten richtig ueber Boden, Stufen, Moebel und Waende. Dazu Kontaktschatten am Fuss. Wo die Kulisse schon im Schatten liegt, wirkt nur der Kontakt.
function schatten(k, p, male, o, dx, dy) {
  const U = o.umriss; if (U) { if (U.sonne && Array.isArray(U.sonne[0])) { for (const sonne of U.sonne) schatten(k, p, male, { ...o, umriss: { ...U, sonne } }, dx, dy); return; } return umrissschatten(k, p, male, o, dx, dy); }
  const q = k.q3, K = q.kam, so = q.F.sonne, sc = sil.getContext('2d'), P = p.P, lift = -dy / p.ppm + (o.lift || 0), st = o.schatten === undefined ? 1 : o.schatten;
  sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, SW, SH); sc.save(); sc.translate(SX, SY); sc.scale(SM / p.ppm, SM / p.ppm); male(sc); sc.restore();
  const s2 = sil2.getContext('2d'); s2.clearRect(0, 0, SW, SH); s2.filter = 'blur(3.2px)'; s2.drawImage(sil, 0, 0); s2.filter = 'none'; const S = s2.getImageData(0, 0, SW, SH).data; for (let i = 3; i < S.length; i += 4) if (S[i]) S[i] = Math.min(255, S[i] * 1.75); // etwas kraeftiger als der Umriss: duenne Beine sollen sichtbar Schatten werfen
  let L = 0, lx = 0, ly = 1, lz = 0, rx = 1, ry = 0; if (so) { L = Math.hypot(so[0], so[1]) || 1e-3; lx = so[0] / L; ly = so[1] / L; lz = -so[2] / L; rx = -ly; ry = lx; if (rx * K[3] + ry * K[4] < 0) { rx = -rx; ry = -ry; } }
  const mx = dx / p.ppm, fx = P[0] + mx * K[3], fy = P[1] + mx * K[4], breit = o.breit || .3, bo = bodenVon(k), kk = bo.kontakt * (o.kontakt === undefined ? 1 : o.kontakt) * st * cl(1 - lift * 1.6, .12, 1), kd = (o.schlag === undefined ? bo.schlag : o.schlag) * st;
  // Bildausschnitt grob: Fuss, Schattenspitze, Koerperhoehe
  const weit = lz > .05 ? Math.min(4.5, 2.3 / lz) : 4.5, B = []; for (const t of [-2.4 * breit, weit]) for (const w of [-Math.max(1.2, 2.4 * breit), Math.max(1.2, 2.4 * breit)]) for (const h of [0, t > 0 ? 2 : .2]) { const u = [fx + lx * t + rx * w, fy + ly * t + ry * w, P[2] + h], z = K[9] * (u[0] - K[0]) + K[10] * (u[1] - K[1]) + K[11] * (u[2] - K[2]); if (z < .15) { B.push({ x: -9, y: -9 }, { x: 9999, y: 9999 }); } else B.push(projekt(K, u)); }
  const x0 = Math.max(0, Math.floor(Math.min(...B.map(b => b.x)) / 2)), x1 = Math.min(W / 2, Math.ceil(Math.max(...B.map(b => b.x)) / 2)), y0 = Math.max(0, Math.floor(Math.min(...B.map(b => b.y)) / 2)), y1 = Math.min(H / 2, Math.ceil(Math.max(...B.map(b => b.y)) / 2)), w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return;
  const f = 1 / K[12], A = new Uint8ClampedArray(w * h * 4), DK = new Float32Array(w * h), Z = q.z, ZB = k.zb, SO = q.s, rgb = k.frozen ? [30, 52, 92] : bo.rgb; let etwas = 0;
  for (let y = 0; y < h; y++) {
    const Y = (y + y0) * 2, vy = (Y + 1 - H / 2) * f; for (let x = 0; x < w; x++) {
      const X = (x + x0) * 2, j = Y * W + X, z = Z[j]; if (z > 80 || ZB[j] < z - .02) continue; const vx = (X + 1 - W / 2) * f;
      const wx = K[0] + z * (K[3] * vx + K[6] * vy + K[9]) - fx, wy = K[1] + z * (K[4] * vx + K[7] * vy + K[10]) - fy, wz = K[2] + z * (K[5] * vx + K[8] * vy + K[11]) - P[2]; let d = 0;
      if (wz > -.12 && wz < .12) { const r = (wx * wx + wy * wy) / (breit * breit); if (r < 5) d = kk * (.5 * Math.exp(-r * 1.1) + .5 * Math.exp(-r * 5)); }
      const li = SO[j]; if (so && li) { const t = wx * lx + wy * ly; if (t > -.02 && t < weit + 1) { const v = wx * rx + wy * ry, hh = wz + t * lz - lift, sx = SX + v * SM, sy = SY - hh * SM; if (sx > 1 && sx < SW - 2 && sy > 1 && sy < SH - 2) { const i = sx | 0, m = sy | 0, a = sx - i, b = sy - m, n = (m * SW + i) * 4 + 3, e = (S[n] * (1 - a) + S[n + 4] * a) * (1 - b) + (S[n + SW * 4] * (1 - a) + S[n + SW * 4 + 4] * a) * b; d = 1 - (1 - d) * (1 - kd * e / 255 * li / 3 * cl(1.15 - t / 6)); } } }
      if (d > .004) { DK[y * w + x] = d; etwas = 1; }
    }
  }
  if (!etwas) return;
  for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) { // 3x3 weich, ohne ueber Figuren oder Tiefenspruenge hinaus Lichthoefe zu machen
    let v = DK[i] * 4; if (x && x < w - 1 && y && y < h - 1) v = (v + 2 * (DK[i - 1] + DK[i + 1] + DK[i - w] + DK[i + w]) + DK[i - w - 1] + DK[i - w + 1] + DK[i + w - 1] + DK[i + w + 1]) / 16; else v /= 4;
    { const lg = schattenlage(k), g = (y + y0) * (W / 2) + x + x0, v0 = v; if (lg.u && lg.u[g] > 0) v = Math.max(0, (v - lg.u[g]) / (1 - lg.u[g])); if (v0 > lg.n[g]) lg.n[g] = v0; }
    const n = i * 4; A[n] = rgb[0]; A[n + 1] = rgb[1]; A[n + 2] = rgb[2]; A[n + 3] = v * 255;
  }
  const hc = halb.getContext('2d'); hc.clearRect(0, 0, W / 2, H / 2); hc.putImageData(new ImageData(A, w, h), x0, y0);
  const c = k.ctx; c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.drawImage(halb, x0, y0, w, h, x0 * 2, y0 * 2, w * 2, h * 2); c.restore();
}
// Schatten mit eigener Haltung. `male` ist hier die Ansicht VON DER LICHTQUELLE AUS (dreh 90 = schaut von der Sonne gesehen nach rechts). Haengt am Fusspunkt, knickt an Stufe und Wand von selbst um.
function umrissschatten(k, p, male, o, dx, dy) {
  const U = o.umriss, q = k.q3, K = q.kam, P = p.P, st = o.schatten === undefined ? 1 : o.schatten, kd = (U.kraft === undefined ? .62 : U.kraft) * st, lift = -dy / p.ppm + (U.lift || 0); if (kd < .004) return;
  const sm = SM * UQ, sw = SW * UQ, sh = SH * UQ, sx0 = SX * UQ, sy0 = SY * UQ; if (!riss) { riss = createCanvas(sw, sh); riss2 = createCanvas(sw, sh); }
  const sc = riss.getContext('2d'); sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, sw, sh); sc.save(); sc.translate(sx0, sy0); sc.scale(sm / p.ppm, sm / p.ppm); male(sc); sc.restore();
  const s2 = riss2.getContext('2d'); s2.clearRect(0, 0, sw, sh); s2.filter = `blur(${((U.kante === undefined ? 1.2 : U.kante) * UQ / 2).toFixed(2)}px)`; s2.drawImage(riss, 0, 0); s2.filter = 'none'; const S = s2.getImageData(0, 0, sw, sh).data; for (let i = 3; i < S.length; i += 4) if (S[i]) S[i] = Math.min(255, S[i] * 1.5);
  const mx = dx / p.ppm, fx = P[0] + mx * K[3], fy = P[1] + mx * K[4], La = U.lampe; let so = U.sonne || q.F.sonne || [.4, .6, -.64], D0 = 0, zl = 0; if (La) { so = [fx - La[0], fy - La[1], 0]; D0 = Math.max(.15, Math.hypot(so[0], so[1])); zl = La[2] - P[2]; }
  const L = Math.hypot(so[0], so[1]) || 1e-3, lx = so[0] / L, ly = so[1] / L, lz = La ? 0 : -so[2] / L, rx = ly, ry = -lx; // rechts, von der Sonne aus gesehen: fest, haengt nicht an der Kamera
  const hoch = 2 + lift, weit = Math.min(U.weit || (La ? 6 : 9), La ? zl > hoch + .1 ? D0 / (1 - hoch / zl) - D0 : 99 : lz > .03 ? hoch / lz : 99), br = 1.3 * (La ? (D0 + weit) / D0 : 1), B = [];
  for (const t of [-.3, weit]) for (const w of [-br, br]) for (const h of [-.1, t > 0 ? 2.4 : .2]) { const u = [fx + lx * t + rx * w, fy + ly * t + ry * w, P[2] + h], z = K[9] * (u[0] - K[0]) + K[10] * (u[1] - K[1]) + K[11] * (u[2] - K[2]); if (z < .15) B.push({ x: -9, y: -9 }, { x: 9999, y: 9999 }); else B.push(projekt(K, u)); }
  const x0 = Math.max(0, Math.floor(Math.min(...B.map(b => b.x)) / 2)), x1 = Math.min(W / 2, Math.ceil(Math.max(...B.map(b => b.x)) / 2)), y0 = Math.max(0, Math.floor(Math.min(...B.map(b => b.y)) / 2)), y1 = Math.min(H / 2, Math.ceil(Math.max(...B.map(b => b.y)) / 2)), w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return;
  const f = 1 / K[12], A = new Uint8ClampedArray(w * h * 4), DK = new Float32Array(w * h), Z = q.z, ZB = k.zb, SO = q.s, rgb = k.frozen ? [30, 52, 92] : U.rgb || [22, 40, 122]; let etwas = 0;
  const wert = (X, Y) => { const j = Y * W + X, z = Z[j]; if (z > 80 || ZB[j] < z - .02) return 0; const li = U.karte === false ? 3 : SO[j]; if (!li) return 0; const vx = (X + .5 - W / 2) * f, vy = (Y + .5 - H / 2) * f, wx = K[0] + z * (K[3] * vx + K[6] * vy + K[9]) - fx, wy = K[1] + z * (K[4] * vx + K[7] * vy + K[10]) - fy, wz = K[2] + z * (K[5] * vx + K[8] * vy + K[11]) - P[2];
    const t = wx * lx + wy * ly; if (t < -.04 || t > weit) return 0; let v = wx * rx + wy * ry, hh; if (La) { const e = D0 / (D0 + Math.max(0, t)); v *= e; hh = zl + (wz - zl) * e - lift; } else hh = wz + t * lz - lift;
    const a0 = sx0 + v * sm, b0 = sy0 - hh * sm; if (!(a0 > 1 && a0 < sw - 2 && b0 > 1 && b0 < sh - 2)) return 0; const i = a0 | 0, m = b0 | 0, a = a0 - i, b = b0 - m, n = (m * sw + i) * 4 + 3, e = (S[n] * (1 - a) + S[n + 4] * a) * (1 - b) + (S[n + sw * 4] * (1 - a) + S[n + sw * 4 + 4] * a) * b; return e / 255 * li / 3 * cl((weit - t) / .4 + (weit < (U.weit || 99) ? 1 : 0)); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = (x + x0) * 2, Y = (y + y0) * 2, d = (wert(X, Y) + wert(X + 1, Y) + wert(X, Y + 1) + wert(X + 1, Y + 1)) / 4 * kd; if (d > .004) { DK[y * w + x] = d; etwas = 1; } }
  if (!etwas) return; const lg = schattenlage(k); if (!lg.u) lg.u = new Float32Array(W * H / 4);
  for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) { let v = DK[i]; const g = (y + y0) * (W / 2) + x + x0, alt = Math.max(lg.n[g], lg.u[g]), v0 = v; if (!v) continue; v = Math.max(0, (v - alt) / (1 - alt)); if (v0 > lg.u[g]) lg.u[g] = v0; const n = i * 4; A[n] = rgb[0]; A[n + 1] = rgb[1]; A[n + 2] = rgb[2]; A[n + 3] = v * 255; }
  const hc = halb.getContext('2d'); hc.clearRect(0, 0, W / 2, H / 2); hc.putImageData(new ImageData(A, w, h), x0, y0);
  const c = k.ctx; c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.drawImage(halb, x0, y0, w, h, x0 * 2, y0 * 2, w * 2, h * 2); c.restore();
}
// Vorschau-Kamera, solange die Bilder noch nicht berechnet sind (Shot wird nur gelesen)
function leer(s) { require('./tuer').anschliessen(s); /* Version 4: k.tuer */ const F = laden(s.opt.fahrt); return { kam: kamAus(F.stuetzen[0]), F }; }
// Nicht mehr benutzte Clips loeschen (nur eigene c_*-Dateien)
function aufraeumen(E, C) {
  const gut = new Set(); for (const s of E.shots) if (s.opt.fahrt) { C.recOf(E, s); const P = plan(s, C); gut.add(P.F.name + '/' + P.clip); } let n = 0, b = 0;
  if (!gut.size) throw new Error('keine Fahrt-Shots geladen (V2=1 vergessen?) - nichts geloescht');
  const geo = new Set();
  for (const d of fs.existsSync(DIR) ? fs.readdirSync(DIR) : []) { const p = path.join(DIR, d); if (!fs.statSync(p).isDirectory()) continue; for (const f of fs.readdirSync(p)) if (/^c_[0-9a-f]{10}\.(mp4|tz|json)$/.test(f) && !gut.has(d + '/' + f.replace(/\..*$/, ''))) { b += fs.statSync(path.join(p, f)).size; fs.rmSync(path.join(p, f)); n++; } }
  // Kulissen-Geometrie frueherer Renderlaeufe, auf die keine fahrt.json mehr zeigt
  for (const d of fs.readdirSync(DIR)) { const j = path.join(DIR, d, 'fahrt.json'); if (fs.existsSync(j)) for (const m of fs.readFileSync(j, 'utf8').matchAll(/(?:geo|sol)_([0-9a-f]{10})/g)) geo.add(m[1]); }
  if (geo.size) for (const f of fs.readdirSync(DIR)) { const m = /^(?:geo|sol)_([0-9a-f]{10})\.npy$/.exec(f); if (m && !geo.has(m[1])) { b += fs.statSync(path.join(DIR, f)).size; fs.rmSync(path.join(DIR, f)); n++; } }
  return [n, b];
}
module.exports = { laden, projekt, plan, vorbereiten, grobLaden, rahmen, hintergrund, kamera2d, strich, stand, drehung, schritte, setzen, ortWelt, leer, aufraeumen, bildNr, bodenVon };
require('./tuer'); // Version 4: Tueren (T.oeffnen, T.zufallen ... in Shots)
