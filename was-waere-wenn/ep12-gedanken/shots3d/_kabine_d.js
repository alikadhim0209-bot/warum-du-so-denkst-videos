// Kabine des Maehdreschers fuer Kapitel 15, 16, 25 (Teil D).  const K = require('./_kabine_d')(X);   Bilder: sets/e12d_kabine.py (build/plates/e12d_kabine_<ansicht>*, build/kabine/<ansicht>/m000.jpg ...)
// Kulissen fuer S(...):  'e12d_kabine_vorn'  Blick auf Papa von vorn, Funkgeraet im Bild rechts neben seinem Kopf (vertraegt k.cam-Zoom bis 1.7: Zoom 1.6 = Gesicht und Funk nah)
//                        'e12d_kabine_seite' Papa im Profil, schaut nach links; das Handmikrofon haengt vorn gross im Bild
//                        'e12d_kabine_hinten' ueber seine Schulter nach vorn, Mais kommt auf das Schneidwerk zu und faellt; Funk links neben dem Kopf
//                        'e12d_kabine_weit'  von aussen: kleine beleuchtete Kabine in der Nacht, Papa klein darin
// K.kabine(k, o)   zeichnet ALLES (Mais in Bewegung, Kabine, Papa, Funk). Einmal je Bild, danach nur noch H.meter, Schein usw. Rueckgabe = Papa (k.actor) + { mikro: [x, y] }
//   mik: Keyframes 0..3   0 = Hand am Lenkrad · 1 = Hand kurz vor dem Mikrofon (offen, zoegert) · 2 = Mikrofon gegriffen am Haken, Daumen auf der Taste · 3 = Mikrofon vor dem Kinn (sprechen, Mund frei)
//        z. B. [[0, 0], [1, 1], [2, 1], [2.5, 2], [3.1, 3]]; zurueck genauso rueckwaerts. Mindestens .45 s je Stufe
//   taste: 0..1 Daumen drueckt (rotes Licht am Geraet leuchtet)     tief: Schirm 0..1 (Vorgabe .86 wie H.kabine: Augen weg, Pflaster schaut hervor)     dreh, kopf (Grad, kopf > 0 = schaut im Bild nach rechts), figur: { emo, look, pitch, lean, tilt, ... }
//   licht: 0..1 Helligkeit in der Kabine (Vorgabe 1; .55 = dunkel, spaet)   tempo: 1 = Fahrt, 0 = steht   ruettel: 1   schein: Leuchten von oben 0..1 (Eisbaer)   papa: false = leere Kabine
module.exports = X => {
  const { P, shape, line, ell, rr, INK, clamp, col } = X, G = require('./_gedanke.js')(X), HA = require('../../engine/haende.js'), fs = require('fs'), path = require('path'), { Image, createCanvas } = require('@napi-rs/canvas'), ROOT = path.join(__dirname, '../..'), K = {};
  const mix = (a, b, u) => a + (b - a) * u, mixp = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)], gl = u => { u = clamp(u); return u * u * (3 - 2 * u); }, wert = (k, v, d) => v === undefined ? d : Array.isArray(v) ? k.kf(v) : v, PW = 2112, PH = 1188, OX = 96, OY = 54;
  // ---------- Bilder ----------
  const LAGER = new Map(), hol = (p, muss) => { if (LAGER.has(p)) { const i = LAGER.get(p); LAGER.delete(p); LAGER.set(p, i); return i; } if (!fs.existsSync(p)) { if (muss) throw new Error('fehlt: ' + p + ' (sets/e12d_kabine.py, siehe Kopf)'); return null; } const i = new Image(); i.src = fs.readFileSync(p); LAGER.set(p, i); if (LAGER.size > 24) LAGER.delete(LAGER.keys().next().value); return i; };
  const platte = n => hol(path.join(ROOT, 'build/plates', n + '.png'), true), mais = (v, f) => { const d = path.join(ROOT, 'build/kabine', v); for (let i = 0; i < 4; i++) { const b = hol(path.join(d, `m${String(f - f % (i ? i === 3 ? 4 : 2 : 1)).padStart(3, '0')}.jpg`)); if (b) return b; } return null; };
  // ---------- Handmikrofon: 400 Einheiten = 1 m, Ursprung = Griffmitte, Kabel oben ----------
  P.reg('e12funk', (c, o) => { if (o.merk) o.merk.T = c.getTransform(); c.rotate((o.kipp || 0) * Math.PI / 180); const a = clamp(o.taste || 0);
    shape(c, rr(-11, -60, 22, 22, 6), '#3b404d', { lw: 7, sh: false }); shape(c, g => { g.moveTo(-31, -40); g.quadraticCurveTo(-33, -50, -22, -50); g.lineTo(22, -50); g.quadraticCurveTo(33, -50, 31, -40); g.lineTo(25, 44); g.quadraticCurveTo(24, 54, 14, 54); g.lineTo(-14, 54); g.quadraticCurveTo(-24, 54, -25, 44); g.closePath(); }, '#343946', { lw: 8, shW: 12 });
    for (let i = 0; i < 4; i++) line(c, [[-15, 16 + i * 9], [15, 16 + i * 9]], 4, '#171a22'); shape(c, ell(0, -34, 5.5), a > .5 ? '#ff4a32' : '#6d2a26', { lw: 3, sh: false }); shape(c, rr(-13 + a * 1.5, -22 + a * 1.5, 26 - a * 3, 26 - a * 3, 7), '#ff9a3a', { lw: 5, shW: a > .5 ? 0 : 6 }); line(c, [[-22, -36], [-19, 30]], 3, 'rgba(255,255,255,.28)'); });
  HA.GRIFFE.e12funk = { griff: 'handy', bei: [8, 30], an: [0, 0], lage: 'steht', s: 1.15 };
  // Spiralkabel: Windungen bleiben gleich viele, ziehen sich beim Strecken auseinander
  const kabel = (k, a, b, r, dick, durch = 0) => k.draw(c => { const L = [], n = 13, N = n * 12, len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = [(a[0] + b[0]) / 2 + 6 * Math.sin(k.t * 2.3), (a[1] + b[1]) / 2 + durch]; for (let i = 0; i <= N; i++) { const u = i / N, v = 1 - u, x = v * v * a[0] + 2 * u * v * m[0] + u * u * b[0], y = v * v * a[1] + 2 * u * v * m[1] + u * u * b[1], tx = 2 * v * (m[0] - a[0]) + 2 * u * (b[0] - m[0]), ty = 2 * v * (m[1] - a[1]) + 2 * u * (b[1] - m[1]), q = Math.hypot(tx, ty) || 1, e = r * Math.min(1, 9 * u, 9 * v), w = u * n * 6.2832; L.push([x - ty / q * Math.sin(w) * e + tx / q * Math.cos(w) * e * .55, y + tx / q * Math.sin(w) * e + ty / q * Math.cos(w) * e * .55]); } c.lineJoin = c.lineCap = 'round'; line(c, L, dick + 3.4, INK); line(c, L, dick, '#565d6e'); });
  // ---------- Ansichten ----------
  const V = { vorn: { dreh: 0, kopf: 2, fg: 1, s: .82, dy: .10 }, seite: { dreh: -52, kopf: 0, fg: 1, s: .82, dy: .10, mikVorn: 1 }, hinten: { dreh: 180, kopf: 0, fg: 1, s: .82, dy: .10, sitz: 1 }, weit: { dreh: 12, kopf: 0, fg: 1, s: .82, dy: -.02 } };
  const fahrzeit = (k, tempo) => { if (!Array.isArray(tempo)) return (k.T) * (tempo === undefined ? 1 : tempo); let s = 0; const n = Math.round(k.t * 60); for (let i = 0; i < n; i++) s += X.kf(tempo, i / 60) / 60; return k.T - k.t + s; };
  K.kabine = (k, o = {}) => { k._kabine = true; // wie H.kabine: H.meter spielt danach r_kabine
    const name = k.plate && k.plate.name || 'e12d_kabine_vorn', v = o.ansicht || (name.match(/_(vorn|seite|hinten|weit)$/) || [, 'vorn'])[1], N = 'e12d_kabine_' + v, D = V[v], t = k.T, rt = wert(k, o.ruettel, 1) * (o.tempo === 0 ? .35 : 1), leicht = v === 'weit' ? .35 : 1;
    const by = rt * leicht * (2.0 * Math.sin(t * 19.3) + 1.1 * Math.sin(t * 43.1 + 1) + 2.4 * Math.sin(t * 3.4)), bx = rt * leicht * (1.0 * Math.sin(t * 14.1 + 2) + 1.4 * Math.sin(t * 2.3)), A = n => { const p = k.a(n); return [p.x, p.y]; };
    // Mais zieht vorbei, Kabine wackelt davor
    const f = ((Math.round(fahrzeit(k, o.tempo) * 60) % 120) + 120) % 120, I = mais(v, f); if (I) k.draw(c => { c.imageSmoothingQuality = 'high'; const z = 1.012; c.translate(960 - bx * .4, 540 - by * .4); c.scale(z, z); c.drawImage(I, -960 - OX, -540 - OY, PW, PH); });
    const c0 = k.ctx; c0.save(); c0.translate(bx, by); k.draw(c => { c.imageSmoothingQuality = 'high'; c.drawImage(platte(N + '_kab'), -OX, -OY, PW, PH); });
    if (o.papa === false) { k.draw(c => c.drawImage(platte(N + '_fg'), -OX, -OY, PW, PH)); c0.restore(); return null; }
    // ----- Papa -----
    const F = k.a('fahrer'), m = F.ppm, sf = D.s * m, at = [F.x, F.y + D.dy * m, sf], mik = wert(k, o.mik, 0), tief = wert(k, o.tief, .86), dreh = D.dreh + wert(k, o.dreh, 0), kopf = D.kopf + wert(k, o.kopf, 0) * (v === 'hinten' ? -1 : 1), taste = wert(k, o.taste, 0), W = A('radR'), WL = A('radL'), mm = k.a('haken').ppm, box = A('funk'), haken = [A('haken')[0] + (v === 'hinten' ? .07 : v === 'seite' ? .015 : -.07) * mm, A('haken')[1] + .17 * mm], fig = o.figur || {}, amb0 = k.R.Look.amb;
    const pend = .055 * Math.sin(t * 5.6) + .03 * Math.sin(t * 7.9 + 1) + .02 * Math.sin(t * 2.2), ruhe = 1 - gl((mik - 1.35) / .5), pw = pend * ruhe * rt, l = haken[1] - box[1], H = [box[0] + Math.sin(pw) * l, box[1] + Math.cos(pw) * l];
    const art = q => q < .3 ? 'grip' : q < 1.45 ? 'open' : 'handy', merk = {};
    const male = (ziel, halt) => k.actor('papa', { ruhig: true, legs: 'sitzbank', seat: 200, beine: { L: { aus: 2, knie: 2 }, R: { aus: 2, knie: 2 } }, shadow: false, emo: 'neutral', look: [0, .5], ...fig, at, dreh, kopf, sp: { hat: undefined, h: 1.72, ...(fig.sp || {}) },
      arms: { L: [.2, .5, 'grip', 0, 'front'], R: [.2, .5, halt ? 'handy' : art(mik), 0, 'front', undefined, undefined, ...(mik > 1.9 ? [[.35, 1, .15]] : [])] }, greif: { L: { px: [WL[0], WL[1] - 4] }, R: { px: ziel } }, ...(halt ? { hold: { R: { p: 'e12funk', merk, taste, kipp: (v === 'hinten' ? 4 : 10) * gl(mik - 2), innen: v !== 'hinten' } } } : {}),
      overHead: (g, i) => { G.kappe(g, dreh + kopf, tief); if (k.ctx !== c0 || v === 'hinten') return; g.save(); g.setTransform(T0); g.imageSmoothingQuality = 'high'; g.drawImage(platte(N + '_fg'), -OX, -OY, PW, PH); g.restore(); if (fig.overHead) fig.overHead(g, i); } });
    const T0 = c0.getTransform(); k.R.Look.amb = o.amb || (v === 'hinten' ? [.62, .62, .72] : v === 'weit' ? [.82, .78, .74] : [.96, .90, .80]);
    // Ziel der Hand: Lenkrad -> neben das Mikrofon -> am Mikrofon -> vor dem Kinn. Mit dem Mikrofon in der Hand wird je Bild nachgerechnet, bis es genau an der Stelle liegt.
    k.ctx = createCanvas(8, 8).getContext('2d'); let a = male(W, true); const s = a.r, seitl = v === 'hinten' ? -1 : 1, hx = a.head[0], hy = a.head[1], mund = v === 'seite' ? [hx + .30 * s, hy + 1.12 * s] : v === 'hinten' ? [hx - .62 * s, hy + .72 * s] : [hx + .66 * s, hy + .98 * s], nah = [H[0] + seitl * .005 * mm, H[1] + .175 * mm];
    const zitt = .010 * mm * gl(mik) * (1 - gl(mik - 1.2)); let Z = mik <= 1 ? mixp(W, nah, gl(mik)) : mik <= 2 ? mixp(nah, H, gl(mik - 1)) : mixp(H, mund, gl(mik - 2)); if (mik < 1) Z[0] += seitl * Math.sin(clamp(mik) * Math.PI) * .07 * mm; if (mik > 2) Z[1] += Math.sin(gl(mik - 2) * Math.PI) * .03 * mm; Z = [Z[0] + zitt * Math.sin(t * 9), Z[1] + zitt * Math.sin(t * 11.3)];
    const halt = mik >= 1.9; let q = [...Z], T; if (mik > 1) { for (let i = 0; i < 7; i++) { male(q, true); T = merk.T; q = [q[0] + (Z[0] - T.e) * .85, q[1] + (Z[1] - T.f) * .85]; } male(q, true); T = merk.T; if (!halt) q = mixp(Z, q, gl((mik - 1) / .9)); } else { male(Z, true); T = merk.T; }
    k.ctx = c0; const sm = Math.hypot(T.a, T.b), ende = halt ? [T.e + 56 * sm * Math.sin((v === 'hinten' ? 4 : 10) * gl(mik - 2) * Math.PI / 180), T.f - 56 * sm] : [H[0], H[1] - 58 * sm], rk = Math.max(1.5, .016 * mm), dk = Math.max(1.2, .008 * mm);
    const frei = () => { kabel(k, [box[0], box[1] + 2], ende, rk, dk); k.draw(c => { c.translate(H[0], H[1]); c.rotate(-pw); c.scale(sm, sm); P.draw(c, 'e12funk', { taste: 0 }, k.t); }); };
    if (halt) { if (v === 'hinten') kabel(k, [box[0], box[1] + 2], ende, rk, dk, .05 * mm * gl(mik - 2)); } else if (!D.mikVorn || mik > .3) frei();
    a = male(q, halt); if (halt && v !== 'hinten') kabel(k, [box[0], box[1] + 2], ende, rk, dk, .05 * mm * gl(mik - 2)); if (!halt && D.mikVorn && mik <= .3) frei();
    k.R.Look.amb = amb0;
    if (taste > .4) k.draw(c => { c.globalCompositeOperation = 'screen'; G.schein(c, Z[0], Z[1] - 34 * sm, 70 * sm, '255,80,50', .55 * taste); });
    if (v === 'hinten') k.draw(c => c.drawImage(platte(N + '_fg'), -OX, -OY, PW, PH));
    const sch = wert(k, o.schein, 0); if (sch > 0) k.draw(c => { c.globalCompositeOperation = 'screen'; G.schein(c, v === 'weit' ? 700 : 520, -260, 1150, '205,228,255', .75 * sch); });
    c0.restore(); const li = wert(k, o.licht, 1); if (li < 1) k.draw(c => { c.globalCompositeOperation = 'multiply'; const z = x => Math.round(255 * clamp(x)); c.fillStyle = `rgb(${z(li)},${z(li * 1.06 + .02)},${z(li * 1.2 + .06)})`; c.fillRect(-200, -200, 2320, 1480); });
    return { ...a, mikro: halt ? Z : H };
  };
  return K;
};
