// Helfer fuer die Kulisse e2d_see (Teil D). Benutzung oben in der Shot-Datei:
//   const See = require('../e2d_see')({ P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK });
// See.O = Orte, See.im(ansicht, [vorn, links, hoch]) = Weltpunkt im Schwan, See.sitzt(k, 'du13', 'm0', 'du', {...}), See.angler(k, i => ({...})),
// See.schild(k, 'm0', wendung), See.schwan(k, {...}) = fahrender Schwan als Tafel, See.wellen(k, ...), See.spur(k, ...), Requisiten e2d_reiher, e2d_kanne, e2d_schild.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { createCanvas, ImageData } = require('@napi-rs/canvas');
const J = JSON.parse(fs.readFileSync(path.join(__dirname, 'e2d_see.json'))), G = Math.PI / 180, WZ = J.orte.wasser;
const bilder = new Map(), BD = path.join(__dirname, 'e2d_schwan');
let info = null, eb = null;
function bild(name) {
  let c = bilder.get(name); if (c) return c; info = info || JSON.parse(fs.readFileSync(path.join(BD, 'info.json')));
  const w = info.breite, h = info.hoehe, r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(BD, name + '.webp'), '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1e8 });
  if (r.status || r.stdout.length !== w * h * 4) throw new Error('Schwanbild ' + name + ': ' + r.stderr);
  c = createCanvas(w, h); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(r.stdout), w, h), 0, 0); bilder.set(name, c); return c;
}
// 16 Anglertypen (Besetzung wird hier ergaenzt, cast.js bleibt unberuehrt)
const T = [
  { build: 'big', hair: 'buzz', hairC: '#8a8ea6', stache: 'big', stacheC: '#8a8ea6', hat: 'straw', hatC: '#e6cf8f', outfit: 'overall', top: '#c9d6a8', over: '#4f7a4a', pants: '#4f7a4a', skin: '#e2a67f', nose: 'rund', old: 1, wrinkles: 1 },
  { build: 'woman', hair: 'bob', hairC: '#b9bdd0', hat: 'flat', hatC: '#7a4a5a', outfit: 'cardigan', top: '#a86a8a', top2: '#fff', pants: '#4a5a6e', skin: '#f0c9a8', lash: 1, old: 1, glasses: 'round', glassC: '#7a4a5a' },
  { build: 'adult', hair: 'short', hairC: '#3a2a20', hat: 'cap', hatC: '#3f6fb0', outfit: 'shirt', pattern: 'plaid', top: '#c9563f', pants: '#4a5a6e', skin: '#c98f66', stubble: 1 },
  { build: 'fat', hair: 'buzz', hairC: '#6b4a2c', beard: 1, stacheC: '#a8703a', outfit: 'overall', top: '#e8d8b0', over: '#3f6f8a', pants: '#3f6f8a', skin: '#e8a582', nose: 'breit' },
  { build: 'adult', hair: 'side', hairC: '#dfe3ee', stache: 'small', outfit: 'cardigan', top: '#7a8a4a', top2: '#fff3d6', pants: '#5a4b3e', skin: '#f3cdb4', old: 1, wrinkles: 1, glasses: 'square', glassC: '#3b3f55' },
  { build: 'woman', hair: 'ponytail', hairC: '#c9702b', hat: 'straw', hatC: '#f0dc9a', outfit: 'shirt', top: '#5fb0a0', pants: '#5a4b6e', skin: '#f6d2b8', freckles: 1, lash: 1 },
  { build: 'big', hair: 'curly', hairC: '#2f2350', outfit: 'hoodie', top: '#d9a23a', cord: '#fff', pants: '#3b3f63', skin: '#7d4c30', nose: 'breit', beard: 1, stacheC: '#2f2350' },
  { build: 'adult', hair: 'buzz', hairC: '#b9bdd0', hat: 'flat', hatC: '#5a6a4a', outfit: 'shirt', pattern: 'stripes', top: '#cfe0e8', top2: '#8ab0c8', pants: '#4a4a3e', skin: '#e9b48a', stache: 'big', stacheC: '#dfe3ee', old: 1, wrinkles: 1 },
].flatMap((a, i) => [{ ...a, seed: 200 + i, nose: a.nose || 'rund', bags: .8 }, { ...a, seed: 220 + i, nose: 'lang', bags: .6, top: ['#6f8fb0', '#7fa86a', '#b08a5a', '#c97a6a', '#6a7a9a', '#d98a9a', '#5a8a6a', '#c9b06a'][i], hat: a.hat ? undefined : ['cap', 'straw', 'flat', 'cap'][i % 4], hatC: ['#c9503c', '#dcc88a', '#4a5a6e', '#3f7f5a'][i % 4], shoes: '#4a3a2a' }]);

Object.assign(T[15], { hairC: '#9a9caa', hat: 'cap', hatC: '#3f7f5a' });

module.exports = R => {
  const { P, EASE, rnd, clamp, shape, line, rr, ell, poly, smooth, tube, col, shade, INK } = R, U = require('../engine/rig'), F3 = require('../engine/fahrt');
  const im = (v, p) => { // Punkt im Schwan -> Welt; v = Ansicht oder { x, y, z, kurs, nick, roll }
    const s = typeof v === 'string' ? J.schwan[v] : v, q = typeof p === 'string' ? J.imschwan[p] : p; let [a, b, c] = q;
    const r = (s.roll || 0) * G, n = -(s.nick || 0) * G, k = s.kurs * G; [b, c] = [b * Math.cos(r) - c * Math.sin(r), b * Math.sin(r) + c * Math.cos(r)]; [a, c] = [a * Math.cos(n) + c * Math.sin(n), -a * Math.sin(n) + c * Math.cos(n)];
    return [s.x + a * Math.cos(k) - b * Math.sin(k), s.y + a * Math.sin(k) + b * Math.cos(k), WZ + (s.z || 0) + c];
  };
  const sitzE = (k, name, m) => { const sp = k.E.cast[name], B = Object.assign({}, U.BUILDS[sp.build || 'teen'], sp.dims || {}); return m * U.unitsTall(B) / (sp.h || B.h); };
  const besetzen = k => { T.forEach((a, i) => { k.E.cast['e2d_a' + i] = k.E.cast['e2d_a' + i] || a; }); };
  // Figur sitzt im Schwan. platz: 'du' (Heck, schaut zum Hals) | 'gegenueber' (Bug, schaut zum Heck). Alle Optionen von k.actor gehen durch.
  function sitzt(k, name, v, platz = 'du', o = {}) {
    const s = typeof v === 'string' ? J.schwan[v] : v, K = k.q3.kam, kurs = s.kurs + (platz === 'gegenueber' ? 180 : 0), quer = Math.cos(kurs * G) * K[3] + Math.sin(kurs * G) * K[4];
    return k.actor(name, { welt: im(s, platz), blick: kurs, ruhig: true, legs: 'sit', seat: sitzE(k, name, .4), arms: 'lap', schatten: 0, tiefe: -.24, rot: -(s.nick || 0) * quer * (platz === 'gegenueber' ? -1 : 1) * .8, ...o });
  }
  // Alle 64 Angler. fn(i, a) -> Optionen fuer k.actor oder null (weglassen). Ferne werden schlicht gezeichnet (schnell), nahe (< nah m) mit Schatten und Verdeckung.
  function angler(k, fn = () => ({}), { nah = 13, von = 0, bis = 64 } = {}) {
    besetzen(k); const flach = Object.create(k), L = []; flach.q3 = null; flach.ctx = k.ctx;
    J.angler.forEach((a, i) => { if (i < von || i >= bis) return; const p = k.p3(a.x, a.y, a.z); if (p.z < .5 || p.x < -260 || p.x > 2180) return; L.push([p.z, i, a, p]); });
    const out = {}; for (const [z, i, a, p] of L.sort((a, b) => b[0] - a[0])) {
      const q = fn(i, a); if (!q) continue; const n = 'e2d_a' + (i * 7 % 16), o = { ruhig: true, legs: 'sit', seat: sitzE(k, n, .42), arms: 'lap', phase: rnd(i) * 9, blick: a.blick, ...q };
      const d = F3.drehung(k, o, { P: [a.x, a.y, a.z] }, k.wt), h = Array.isArray(d) ? 0 : ((d % 360) + 540) % 360 - 180;
      if (Math.abs(h) > 112) { // von hinten: unterhalb der Sitzflaeche ist nur der Hocker zu sehen
        const y = p.y - .405 * p.ppm, x0 = Math.max(0, p.x - 1.1 * p.ppm | 0), x1 = Math.min(1920, p.x + 1.1 * p.ppm | 0), y0 = Math.max(0, y - 1.9 * p.ppm | 0), y1 = Math.min(1080, y | 0); if (x1 - x0 < 2 || y1 - y0 < 2) continue;
        if (!eb) eb = createCanvas(1920, 1080); const c = eb.getContext('2d'); c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.clearRect(x0, y0, x1 - x0, y1 - y0); flach.ctx = c;
        out[i] = flach.actor(n, { ...o, at: [p.x, p.y, p.ppm], dreh: d, shadow: false, blick: undefined, zu: undefined }); flach.ctx = k.ctx; c.restore();
        if (k.q3.tiefe && z < 40) { k.q3.tiefe(); const Z = k.q3.z, m = c.getImageData(x0, y0, x1 - x0, y1 - y0), D = m.data, w = x1 - x0; let um = 0; for (let v = 0, j = 3; v < y1 - y0; v++) for (let u = 0, g = (v + y0) * 1920 + x0; u < w; u++, j += 4, g++) if (D[j] && Z[g] < z - .3) { D[j] = 0; um = 1; } if (um) c.putImageData(m, x0, y0); }
        k.ctx.drawImage(eb, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); continue; }
      if (z < nah) { out[i] = k.actor(n, { welt: [a.x, a.y, a.z], tiefe: -.16, ...o }); continue; }
      out[i] = flach.actor(n, { ...o, at: [p.x, p.y, p.ppm], dreh: d, shadow: false, blick: undefined, zu: undefined });
    } return out;
  }
  // Schild am Hals. wendung 0 = deine Seite leer, 180 = deine Seite DEFEKT
  function schild(k, v, wendung = 0, o = {}) {
    const s = typeof v === 'string' ? J.schwan[v] : v, w = im(s, 'schild'), K = k.q3.kam, g = (s.kurs + wendung) * G, L = Math.hypot(K[0] - w[0], K[1] - w[1]), c = (Math.cos(g) * (K[0] - w[0]) + Math.sin(g) * (K[1] - w[1])) / L;
    return k.prop('e2d_schild', { welt: w, breit2: c, schatten: 0, tiefe: -.1, ...o });
  }
  // Fahrender Schwan als freigestellte Tafel. { welt: [x, y] | Keyframes, kurs, zustand: 'heil' | 'tief', du: Optionen | null, gast: ['irmi', Optionen], wippen }
  function schwan(k, { welt, kurs = -90, zustand = 'heil', du = {}, figur = 'du13', gast, wippen = 1, ...o }) {
    const [x, y] = F3.ortWelt(k, welt, k.wt), K = k.q3.kam, t = k.wt, b = Math.sin(t * 2.1) * .018 * wippen; let dr = kurs - Math.atan2(K[1] - y, K[0] - x) / G; dr = ((dr % 360) + 360) % 360;
    const r = Math.round(dr / 30) % 12 * 30, nm = `${zustand}_${String(r).padStart(3, '0')}_`, q = { welt: [x, y, WZ], hoch: b, schatten: 0, weit: 3, dick: .3, ...o };
    const s = { x, y, z: b + (zustand === 'tief' ? -.42 : 0), kurs, nick: zustand === 'tief' ? 9 : 0 };
    k.prop('e2d_schwanbild', { ...q, bild: nm + 'ganz', tiefe: .3 }); let a = null;
    const hinten = () => gast && sitzt(k, gast[0], s, 'gegenueber', gast[1]), vorn = () => { if (du) a = sitzt(k, figur, s, 'du', du); };
    if (dr > 90 && dr < 270) { hinten(); vorn(); } else { vorn(); hinten(); }
    k.prop('e2d_schwanbild', { ...q, bild: nm + 'vorn', tiefe: -.9 }); return a;
  }
  const frei = (k, p) => { const q = k.q3; if (p.x < 0 || p.y < 0 || p.x >= 1920 || p.y >= 1080) return false; if (!q.tiefe) return true; q.tiefe(); return q.z[(p.y | 0) * 1920 + (p.x | 0)] > p.z - .12 - p.z * .01; };
  // Kreis auf dem Wasser (Verdeckung durch die Kulisse wird beachtet)
  function kreis(k, x, y, r, a, br = .02, farbe = '#eafaff', ex = 1) {
    const c = k.ctx, n = 72; c.save(); c.strokeStyle = farbe; c.lineCap = 'round'; c.globalAlpha = clamp(a); let v = null;
    for (let i = 0; i <= n; i++) { const w = i / n * 6.2832, p = k.p3(x + Math.cos(w) * r * ex, y + Math.sin(w) * r, WZ + .01), g = frei(k, p) && p.z > .3; if (g && v) { c.beginPath(); c.moveTo(v.x, v.y); c.lineTo(p.x, p.y); c.lineWidth = Math.max(1.2, br * p.ppm); c.stroke(); } v = g ? p : null; } c.restore();
  }
  // Sanfte Ringe um einen Punkt: laufen immer (t0 = undefined) oder einmal ab t0
  function wellen(k, x, y, { t0, r0 = 1.2, r1 = 3.2, n = 3, tempo = .35, a = .4 } = {}) { for (let i = 0; i < n; i++) { const u = t0 === undefined ? (k.wt * tempo + i / n) % 1 : (k.wt - t0) * tempo * 2 - i * .22; if (u > 0 && u < 1) kreis(k, x, y, r0 + (r1 - r0) * u, a * (1 - u) * Math.min(1, u * 6), .03 * (1 - u * .5)); } }
  // Wasserrand um einen Koerper, der im Schwan im Wasser steckt (nach der Figur aufrufen)
  function saum(k, v, platz = 'du', r = .27) { const s = typeof v === 'string' ? J.schwan[v] : v, [x, y] = im(s, platz), q = 1 + Math.sin(k.wt * 2.4) * .05; kreis(k, x, y, r * q, .85, .022); kreis(k, x, y, r * 1.45 * q, .35, .014); }
  // Kielspur hinter einem fahrenden Schwan (V aus hellen Strichen)
  function spur(k, x, y, kurs, { laenge = 9, a = .5 } = {}) {
    const c = k.ctx, f = [Math.cos(kurs * G), Math.sin(kurs * G)]; c.save(); c.strokeStyle = '#eafaff'; c.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const u = (i + (k.wt * 1.3) % 1) / 16, d = 1.0 + u * laenge, e = .8 + u * laenge * .22, A = k.p3(x - f[0] * d - f[1] * e * s, y - f[1] * d + f[0] * e * s, WZ + .01), d2 = d + .34, e2 = e + .08, B = k.p3(x - f[0] * d2 - f[1] * e2 * s, y - f[1] * d2 + f[0] * e2 * s, WZ + .01); if (A.z < .4 || B.z < .4 || !frei(k, A)) continue; c.globalAlpha = a * (1 - u); c.lineWidth = Math.max(1.2, .05 * A.ppm * (1 - u * .5)); c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke(); } c.restore();
  }
  // ---------- Requisiten ----------
  P.reg('e2d_schwanbild', (c, o) => { const b = bild(o.bild), f = 400 / info.ppm; c.save(); c.scale(f, f); c.drawImage(b, -info.breite / 2, -info.fuss); c.restore(); });
  P.reg('e2d_schild', (c, o) => { // Ursprung Unterkante Mitte, .52 x .34 m, Schnur bis zum Halsring
    const w = o.breit2 === undefined ? 1 : o.breit2, b = Math.max(.05, Math.abs(w)); for (const s of [-1, 1]) line(c, [[s * 84 * b, -130], [0, -196]], 7, '#c98d4a');
    c.save(); c.scale(b, 1); shape(c, rr(-104, -138, 208, 138, 12), w > 0 ? '#fff3d2' : '#e9d3a2', { shW: 18 }); for (const s of [-1, 1]) { c.fillStyle = col('#8a6a3a'); c.beginPath(); c.arc(s * 84, -120, 7, 0, 7); c.fill(); }
    if (w > 0) { c.font = '56px Lilita'; c.textAlign = 'center'; c.fillStyle = col('#d8342c'); c.fillText('DEFEKT', 0, -48); } c.restore(); });
  P.reg('e2d_kanne', (c, o) => { // Irmis Thermoskanne: Silber, zwei Becher im Deckel; .32 m hoch
    shape(c, rr(-27, -104, 54, 104, 12), '#d3dbe6', { shW: 18 }); c.save(); c.globalAlpha = .9; c.fillStyle = col('#ffffff'); c.fillRect(-15, -92, 9, 80); c.restore(); line(c, [[-27, -22], [27, -22]], 6, '#8d99ad'); shape(c, rr(-22, -120, 44, 20, 6), '#aab6c6', { lw: 7, sh: false }); if (o.deckel !== 0) shape(c, rr(-25, -146, 50, 30, 9), '#c4ceda', { lw: 7, shW: 10 }); });
  P.reg('e2d_reiher', (c, o, t) => { // steht einfach da. 1 m hoch; o.kopf = Drehung des Kopfes -1..1
    const w = Math.sin(t * .7) * 2; for (const x of [-9, 12]) { line(c, [[x, 0], [x + 3, -92], [x - 2, -170]], 13); line(c, [[x, 0], [x + 3, -92], [x - 2, -170]], 6, '#c9a94a'); }
    shape(c, smooth([[-100, -150], [-60, -218], [10, -252], [56, -226], [50, -180], [0, -150], [-50, -146]]), '#8fa3b8', { shW: 26 }); shape(c, smooth([[-112, -140], [-60, -200], [6, -214], [-20, -168], [-70, -146]]), '#5f7690', { lw: 7, sh: false });
    const H = [58 + w, -392]; tube(c, [38, -218], [96, -300], [H[0] - 12, H[1] + 8], 24, '#dfe6ee'); line(c, [[H[0] - 16, H[1] - 6], [H[0] - 74, H[1] + 12]], 9);
    shape(c, poly([[H[0] + 18, H[1] - 8], [H[0] + 104, H[1] + 10], [H[0] + 18, H[1] + 14]]), '#e8a93c', { lw: 7, sh: false }); shape(c, ell(H[0], H[1], 28, 22), '#f2f5f8', { lw: 8, sh: false }); line(c, [[H[0] - 24, H[1] - 14], [H[0] + 12, H[1] - 14]], 8); c.fillStyle = col(INK); c.beginPath(); c.arc(H[0] + 10, H[1] - 2, 4.5, 0, 7); c.fill(); });
  return { J, O: J.orte, WZ, A: J.angler, S: J.schwan, im, sitzt, sitzE, angler, schild, schwan, kreis, saum, wellen, spur, besetzen };
};
