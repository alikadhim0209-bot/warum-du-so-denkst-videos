// BAUSTEIN "Der Fuss schiebt den leeren Stuhl raus" (Folge 4; kehrt in 07 und 24 wieder). Echter Kulissenstuhl, echter Schatten, gezeichneter Fuss.
//
// KULISSE EINMAL RECHNEN:  python3 sets/e4b_pet.py --view a --fahrt ufuss --final      Tag: Herr Petersen (rechts, ausserhalb des Bildes) schiebt DUs Stuhl nach links raus
//                          python3 sets/e4b_pet.py --view a --fahrt wfuss --final      Nacht (Epilog): DU (links) schiebst Herrn Petersens Stuhl nach rechts raus
// BENUTZEN:  const ST = require('./_stuhl')(S, T);
//   ST.Z([6, 'anderen'], 'ufuss', k => ST.fussSchiebt(k, { t0: k.w('schiebt') }));                                    // Tag
//   ST.Z([10, 'schiebst'], 'wfuss', k => ST.fussSchiebt(k, { t0: .5, wer: 'du14p' }), { off: -.5, amb: K });          // Epilog
//   Optionen: t0 = Beginn des Schiebens (der Fuss setzt vorher an, also t0 >= .5), dauer (1.2 s), wer = Figur aus cast.js (Hose, Schuh, Beindicke), knarz = Lautstaerke (.35, 0 = still).
//   Der Stuhl geht 30 cm von "angeschoben" nach "rausgezogen" und bleibt dort. Danach passen die Kulissen der Leitung (tk.., ek..), davor uk1 (Tag, Stuhl angeschoben).
//   Nur den Stuhl, ohne Fuss:  ST.stuhl(k, u)   u = 0 angeschoben ... 1 rausgezogen; geht nur in den Fahrten ufuss und wfuss (die Kamera steht dort).
const fs = require('fs'), path = require('path'), zlib = require('zlib'), { createCanvas, ImageData } = require('@napi-rs/canvas'), F3 = require('../../engine/fahrt');
const daten = new Map(), cl = v => Math.max(0, Math.min(1, v)), sanft = v => { v = cl(v); return v * v * v * (v * (v * 6 - 15) + 10); };
function laden(F) { // 16 Stellungen des Stuhls und seines Schattens (aus sets/fahrten/e4b_pet.py)
  let q = daten.get(F.dir + F.stand); if (q) return q; const j = path.join(F.dir, 'stuhl.json'); if (!fs.existsSync(j)) throw new Error('Stuhl fehlt: ' + j + ' (nur Fahrten ufuss, wfuss)');
  q = JSON.parse(fs.readFileSync(j)); const b = zlib.inflateSync(fs.readFileSync(path.join(F.dir, 'stuhl.z'))), n = q.x.length, [w, h] = q.bild, [sw, sh] = q.schatten, B = [], S = [];
  for (let i = 0; i < n; i++) { let c = createCanvas(w, h); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(b.subarray(i * w * h * 4, (i + 1) * w * h * 4)), w, h), 0, 0); B.push(c);
    const o = n * w * h * 4 + i * sw * sh, a = new Uint8ClampedArray(sw * sh * 4); for (let p = 0; p < sw * sh; p++) { a[p * 4] = 52; a[p * 4 + 1] = 28; a[p * 4 + 2] = 26; a[p * 4 + 3] = b[o + p]; } c = createCanvas(sw, sh); c.getContext('2d').putImageData(new ImageData(a, sw, sh), 0, 0); S.push(c); }
  Object.assign(q, { B, S }); daten.clear(); daten.set(F.dir + F.stand, q); return q;
}
module.exports = (S, T) => {
  const { P, shape, line, rr, tube, shade } = T;
  P.reg('e4b_stuhl3d', (c, o) => { const [x0, y0, x1, y1] = o.q.feld; c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(o.q.B[o.i], x0 + o.v[0], y0 + o.v[1], x1 - x0, y1 - y0); }); // steht schon perspektivisch richtig im Bild
  P.reg('e4b_schubbein', (c, o) => { // Punkte h (Huefte, ausserhalb des Bildes), m (Knie), f (Knoechel) in Requisiten-Einheiten; r = Richtung des Schuhs
    const { sp, h, m, f, b, r, kipp } = o, hose = sp.pants || '#6a6254', a = Math.atan2(f[1] - m[1], f[0] - m[0]);
    c.save(); c.translate(...f); c.rotate(-kipp * r * Math.PI / 180); c.scale(b / 50 * r, b / 50); c.translate(0, 22); // Schuh wie in rig2 (Seitenansicht)
    shape(c, k => { k.moveTo(-30, -34); k.lineTo(24, -34); k.quadraticCurveTo(38, -18, 66, -12); k.quadraticCurveTo(78, -4, 74, 8); k.lineTo(-32, 8); k.closePath(); }, sp.shoes || '#ffffff', { shW: 16, lw: 8 }); shape(c, rr(-36, 2, 116, 14, 7), sp.sole || '#ffffff', { lw: 7, sh: false }); if (sp.shoeC2) line(c, [[4, -26], [22, -4]], 8, sp.shoeC2); c.restore();
    tube(c, h, m, f, b, hose); c.save(); c.translate(...f); c.rotate(a); shape(c, rr(-b * .1, -b * .58, b * .3, b * 1.16, 8), shade(hose, -.12), { lw: 7, shW: 8 }); c.restore(); });
  P.reg('e4b_haengebein', (c, o) => { const { sp, h, m, f, b, l } = o, hose = sp.pants || '#6a6254';
    c.save(); c.translate(...f); c.rotate(.16 * Math.sign(l)); c.scale(b / 56 * l, b / 56); c.translate(0, 26); shape(c, k => { k.moveTo(-30, -34); k.lineTo(24, -34); k.quadraticCurveTo(38, -18, 66, -12); k.quadraticCurveTo(78, -4, 74, 8); k.lineTo(-32, 8); k.closePath(); }, sp.shoes || '#ffffff', { shW: 16, lw: 8 }); shape(c, rr(-36, 2, 116, 14, 7), sp.sole || '#ffffff', { lw: 7, sh: false }); c.restore();
    tube(c, h, m, f, b, hose); });
  const ST = {
    Z(at, id, fn, o = {}) { const { weg = .5, mood, ...q } = o; S(at, /^[db]v/.test(id) ? 'e4b_pet_b' : 'e4b_pet_a', { fahrt: 'e4b_pet_' + id, ...q }, k => { k.weg(weg); if (mood) k.mood(mood); fn(k); }); }, // alle Fahrten aus sets/fahrten/e4b_pet.py
    stuhl(k, u) { // -> x der vorderen Stuhlkante, Richtung
      if (!k.q3.tiefe) return null; const q = laden(k.q3.F), n = q.x.length - 1, x = q.x[0] + (q.x[n] - q.x[0]) * cl(u), g = cl(u) * n, i = Math.min(n, Math.round(g)), a = Math.floor(g), e = g - a, p = k.p3(x, q.y, .45), p0 = k.p3(q.x[i], q.y, .45);
      k.draw(c => { c.imageSmoothingEnabled = true; c.globalAlpha = 1 - e; c.drawImage(q.S[a], 0, 0, 1920, 1080); if (e > .001) { c.globalAlpha = e; c.drawImage(q.S[a + 1], 0, 0, 1920, 1080); } });
      k.prop('e4b_stuhl3d', { welt: [x, q.y], q, i, v: [p.x - p0.x, p.y - p0.y], schatten: 0, dick: .1, weit: 3 }); return { x, y: q.y, r: q.richtung };
    },
    // Baumelnde Kinderbeine ueber der Stuhlkante (die Beine der Figur enden sonst auf der Sitzflaeche). VOR der Figur aufrufen, Figur mit sp: { shoes: 'none' }.
    // x, y = Fusspunkt der Figur, r = 1 schaut nach rechts (+x), kante = x der vorderen Sitzkante, sitz .475
    haengeBeine(k, o) {
      const { wer = 'du4', x, y, r = 1, kante, schwung = 0 } = o, sp = k.E.cast[wer], B = { ...k.R.BUILDS[sp.build || 'teen'], ...(sp.dims || {}) }, e = (sp.h || B.h) / k.R.unitsTall(B), b = B.lw * e * 400 * .92, K = k.q3.kam, rad = b / 800;
      for (const s of [.065, -.065]) { const Y = y + s, kn = kante + r * (rad + .015), w = Math.sin(k.t * 2.2 + (s > 0 ? 1.6 : 0)) * schwung, f = [kn + r * (.02 + w), .235 + Math.abs(w) * .2], welt = [kn, Y], p = F3.stand(k, { welt }, k.wt, 1), ee = p.ppm / 400, cn = Math.cos(-p.nei), sn = Math.sin(-p.nei);
        const V = (X, Z) => { const a = F3.projekt(K, [X, Y, Z]), dx = a.x - p.x, dy = a.y - p.y; return [(dx * cn - dy * sn) / ee, (dx * sn + dy * cn) / p.ys / ee]; }, l = (V(f[0] + r * .1, f[1])[0] - V(...f)[0]) / 40;
        k.prop('e4b_haengebein', { welt, sp, h: V(x, .475 + rad), m: V(kn, .475 + rad * .9), f: V(...f), b, l: Math.sign(l || 1) * Math.max(.5, Math.abs(l)), dick: .05, tiefe: -.12, breit: .1, weit: 2, lift: .15, schatten: .5 }); }
    },
    fussSchiebt(k, o = {}) {
      const { t0 = .8, dauer = 1.2, wer = 'petersen', knarz = .35 } = o, u = sanft((k.t - t0) / dauer), ran = sanft((k.t - t0 + .6) / .5); if (knarz) k.sfx('creak', t0 + .05, knarz);
      const s = ST.stuhl(k, u); if (!s) return;
      const sp = { ...k.E.cast[wer], ...(o.sp || {}) }, B = { ...k.R.BUILDS[sp.build || 'teen'], ...(sp.dims || {}) }, e = (sp.h || B.h) / k.R.unitsTall(B), b = B.lw * e * 400 * .8, r = s.r, y = s.y - .2;
      const kante = s.x - r * .205, spitze = kante - r * .17 * (1 - ran), kipp = 24 - 6 * u, L = 72 * b / 50 / 400, w = kipp * Math.PI / 180, fx = spitze - r * L * Math.cos(w), fz = .125 + .035 * Math.sin(ran * Math.PI) + .015 * ran;
      const welt = [fx, y], hue = [fx - r * (1.02 + .06 * u), .5], dx = hue[0] - fx, dz = hue[1] - fz, l = Math.hypot(dx, dz), l1 = .56, l2 = .6, ca = (l1 * l1 + l * l - l2 * l2) / (2 * l1 * l), sa = Math.sqrt(Math.max(0, 1 - ca * ca)),
        knie = [fx + l1 * (ca * dx + r * sa * dz) / l, fz + l1 * (ca * dz - r * sa * dx) / l], K = k.q3.kam, p = F3.stand(k, { welt }, k.wt, 1), ee = p.ppm / 400, cn = Math.cos(-p.nei), sn = Math.sin(-p.nei);
      const V = (X, Z) => { const a = F3.projekt(K, [X, y, Z]), dx = a.x - p.x, dy = a.y - p.y; return [(dx * cn - dy * sn) / ee, (dx * sn + dy * cn) / p.ys / ee]; };
      k.prop('e4b_schubbein', { welt, sp, h: V(...hue), m: V(...knie), f: V(fx, fz), b, r, kipp, dick: .05, breit: .12, weit: 3 });
    },
  };
  return ST;
};
