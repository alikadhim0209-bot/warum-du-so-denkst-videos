// Kapitel 5 - runden. Sportplatz: e2p1 Totale, e2p2 halbnah, hoo2 seitliche Totale, hoo8 hoch und weit, hoo9 neben Herrn Brandt.
// Alle laufen gegen den Uhrzeiger (von oben gesehen): die eigene linke Hand zeigt zur Mitte, dort sitzt der Knoten.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 5), { Z, A } = H, { P, shape, line, ell, smooth, tube, hand, col, shade, INK, Look, clamp, rnd, kf } = T, R2 = require('../../engine/rig2');
  const D = Math.PI / 180, lerp = (a, b, u) => a + (b - a) * u, gl = u => { u = clamp(u); return u * u * (3 - 2 * u); }, an = (k, v) => Array.isArray(v) ? kf(v.map(([t, ...r]) => [H.wann(k, t), ...r]), k.t) : v;
  const ORANGE = '#ff8a2b', DUNKEL = '#c25a10';

  // ==================== Die Umwicklung ====================
  // a_runden_wickel: u 0..1 stufenlos. Masse in Figureneinheiten von Herrn Brandt, Ursprung zwischen den Fuessen.
  // kopf [x, y] Kopfmitte (die Achse des Kegels folgt ihm, darum nickt er mit), lauf = Zeit, in der die Schnur weiterkriecht
  const REIHEN = 27, W0 = 30, START = .46;                                           // Reihen, Schnurbreite, Hoehe des Handgelenks (Anteil)
  const ab = v => v < START ? (START - v) / START * .3 : (v - START) / (1 - START) * .86 + .02;    // wann die Reihe in Hoehe v kommt
  const koerper = y => y > -190 ? 112 : y > -260 ? lerp(112, 178, (-190 - y) / 70) : y > -440 ? 188 : lerp(188, 158, clamp((-440 - y) / 60));
  const kegel = v => lerp(318, 172, Math.pow(v, .82));
  const reihe = (j, u, m) => { const v = j / (REIHEN - 1), y0 = -16, y = lerp(y0, m.oben, v), a = ab(v), da = clamp((u - a) / .07), g = gl((u - a) / Math.min(.42, 1 - a + .03)), w = lerp(koerper(y) + 6, kegel(v), g) + (rnd(j * 7 + 3) - .5) * 15 * (1 - v * .6);
    return { v, y, da, w, ax: m.kx * Math.pow(clamp(y / m.ky), 1.4), sag: lerp(30, 13, v), schief: (rnd(j * 5 + 1) - .5) * 24 }; };
  const bogen = (r, von = 0, bis = 1, dy = 0, stg = 0) => { const p = []; for (let i = 0; i <= 18; i++) { const f = lerp(-90, 90, lerp(von, bis, i / 18)) * D, s = Math.sin(f); p.push([r.ax + r.w * s, r.y + r.sag * Math.cos(f) + (r.schief + stg) * s * .5 + dy]); } return p; };
  const wickel = (c, o) => { const u = clamp(o.u); if (u <= 0) return; const m = { kx: o.kopf ? o.kopf[0] : 0, ky: o.kopf ? o.kopf[1] : -603, oben: (o.kopf ? o.kopf[1] : -603) - 56 }, L = []; for (let j = 0; j < REIHEN; j++) { const r = reihe(j, u, m); if (r.da > 0) L.push(r); } if (!L.length) return;
    const lw = 9 * Look.strich, q = [...L].sort((a, b) => a.y - b.y), voll = L.filter(r => r.da >= 1), kriech = ((o.lauf || 0) * 46) % 37;
    for (const r of L) H.SN.strang(c, bogen(r, 0, r.da), { farbe: 'orange', dick: 1.2, w: W0, kontur: lw });                                                      // Umriss
    if (voll.length > 1) { const s = [...voll].sort((a, b) => b.y - a.y); c.beginPath(); s.forEach((r, i) => c[i ? 'lineTo' : 'moveTo'](r.ax - r.w * .97, r.y)); [...s].reverse().forEach(r => c.lineTo(r.ax + r.w * .97, r.y)); c.closePath(); c.fillStyle = col(DUNKEL); c.fill(); }
    // von oben nach unten malen, damit jede Lage auf der naechsten aufliegt
    for (const r of q) { const p = bogen(r, 0, r.da); c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y + 3)); c.lineWidth = W0 + 6; c.lineCap = 'round'; c.strokeStyle = col('#8a3d0c'); c.stroke(); H.SN.strang(c, p, { farbe: 'orange', dick: 1.2, w: W0, kontur: 0, lauf: kriech }); }
    // Lagen, die quer darueber laufen
    for (let i = 0; i < 9; i++) { const v = .1 + i * .098, a = ab(v) + .1, d = clamp((u - a) / .09); if (d <= 0) continue; const r = { ...reihe(Math.round(v * (REIHEN - 1)), u, m) }; if (r.da < 1) continue; const p = bogen(r, 0, d, 0, (i % 2 ? 1 : -1) * (54 + 36 * rnd(i + 20))); c.beginPath(); p.forEach(([x, y], n) => c[n ? 'lineTo' : 'moveTo'](x, y)); c.lineWidth = W0 + 10; c.lineCap = 'round'; c.strokeStyle = col('#8a3d0c'); c.stroke(); H.SN.strang(c, p, { farbe: 'orange', dick: 1.2, w: W0, kontur: 0, lauf: kriech }); }
    // Rundung: links Licht, rechts Schatten
    if (voll.length > 2) { const s = [...voll].sort((a, b) => b.y - a.y), w = Math.max(...s.map(r => r.w)); c.save(); c.beginPath(); s.forEach((r, i) => c[i ? 'lineTo' : 'moveTo'](r.ax - r.w - 8, r.y)); [...s].reverse().forEach(r => c.lineTo(r.ax + r.w + 8, r.y)); c.closePath(); c.clip(); const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, 'rgba(255,240,200,.05)'); g.addColorStop(.28, 'rgba(255,240,200,.24)'); g.addColorStop(.55, 'rgba(80,20,90,0)'); g.addColorStop(1, 'rgba(80,20,90,.36)'); c.fillStyle = g; c.fillRect(-w * 1.2, -900, w * 2.4, 920); c.restore(); } };
  P.reg('a_runden_wickel', (c, o) => wickel(c, o));

  // Herr Brandt mit Umwicklung. o.u Fortschritt (Zahl oder Verlauf), o.frei 'L' | 'R' Arm, der aus den Schnueren schaut, o.uhr Stoppuhr in dieser Hand, o.pfeife 0..1 Pfeife im Mund, o.pfiff [von, bis]
  const brandt = (k, welt, blick, o = {}) => { const { u = 0, frei, uhr, pfeife = 0, pfiff, ...q } = o, U = an(k, u), PF = an(k, pfeife), F = k.E.cast.brandt; return A(k, 'brandt', welt, blick, { noblink: U > .8 ? true : undefined, ...q, extra: { stoppuhr: uhr || U > .3 ? 0 : 1, ...(q.extra || {}) },
    front(c, i) { if (U > 0) wickel(c, { u: U, kopf: i.head, lauf: k.wt });
      const a = frei && i['a' + frei]; if (a) { const B = i.B, HS = B.aw / 54 * 1.02, s = [lerp(a.s[0], a.k[0], .3), lerp(a.s[1], a.k[1], .3)]; tube(c, s, a.k, a.h, B.aw, F.top); line(c, [s, a.k, a.h], 7, '#ffffff'); c.save(); c.translate(a.h[0], a.h[1]); c.rotate(a.ang); shape(c, T.rr(-6, -B.aw * .54, 18, B.aw * 1.08, 7), shade(F.top, -.12), { lw: 7, shW: 8 }); c.restore();
        const X = a.h[0] + Math.cos(a.ang) * 16, Y = a.h[1] + Math.sin(a.ang) * 16; hand(c, a.type, X, Y, a.ang, frei === 'R' ? 1 : -1, HS, F.skin);
        if (U > .3) { const n = [a.k[0] - a.s[0], a.k[1] - a.s[1]], l = Math.hypot(...n) || 1, x = -n[1] / l, y = n[0] / l; for (const v of [-14, 14]) { const p = [-1, -.5, 0, .5, 1].map(e => [s[0] + x * e * B.aw * .74 + n[0] / l * (v + 10 * (1 - e * e)), s[1] + y * e * B.aw * .74 + n[1] / l * (v + 10 * (1 - e * e))]); H.SN.strang(c, p, { farbe: 'orange', dick: 1.2, w: W0, kontur: 7 * Look.strich }); } }
        if (uhr) { c.save(); c.translate(X + Math.cos(a.ang) * 40, Y + Math.sin(a.ang) * 40 - 12); P.draw(c, 'e10_stoppuhr', { gross: 1.35 }, k.wt); c.restore(); } }
      if (PF > .02) { const w = R2.gesicht(i.dreh), [mx, my] = R2.kugel(w, 156)(0, 74), sg = Math.sin(w * D) < -.05 ? -1 : 1, seit = Math.abs(Math.sin(w * D)), ks = i.B.hr / 150, x = i.head[0] + mx * ks, y = i.head[1] + my * ks, z = pfiff && k.t > H.wann(k, pfiff[0]) && k.t < H.wann(k, pfiff[1]) ? 1 : 0; c.save(); c.translate(x + z * Math.sin(k.t * 70) * 2.5, y); c.scale(sg * PF, PF);
        if (U > .75) { c.beginPath(); c.ellipse(8, 0, 40, 26, 0, 0, 7); c.fillStyle = col('#5a2408'); c.fill(); }
        c.translate(lerp(24, 48, seit), 2); c.rotate(.1); c.scale(1.75, 1.75); P.draw(c, 'e10_pfeife', {}); c.restore();
        if (z) { c.save(); c.translate(x + sg * lerp(74, 112, seit), y - 8); c.lineCap = 'round'; for (let j = 0; j < 3; j++) { const b = (-.75 + j * .55), v = (k.t * 3.2 + j * .3) % 1, r0 = 26 + v * 26, r1 = r0 + 34; for (const [g, f] of [[15, INK], [8, '#fffdf4']]) { c.beginPath(); c.moveTo(sg * Math.cos(b) * r0, Math.sin(b) * r0); c.lineTo(sg * Math.cos(b) * r1, Math.sin(b) * r1); c.lineWidth = g * Look.strich; c.strokeStyle = col(f); c.stroke(); } } c.restore(); } } } }); };

  // ==================== Klasse, Kreis, Schnuere ====================
  const KL = H.KLASSE, KF = ['#f2c14a', '#4db4ff', '#ff8a5a', '#ff9ec2'];
  const klammer = i => function (c) { const w = ((this.dreh || 0) + (this.kopf || 0)) * D, x = Math.sin(.5 + i * .4 + w) * 74; c.save(); c.translate(x, -152 + Math.abs(x) * .22); H.klammer(c, 0, 0, KF[i % 4], 1.75, (i % 2 ? -.5 : .45)); c.restore(); }; // die Waescheklammer von gestern steckt noch im Haar
  const wer = (k, n, i, welt, blick, o = {}) => { const q = { overHead: klammer(i), phase: i * .29, ...o }; return n === 'du' ? H.du(k, welt, blick, q) : A(k, n, welt, blick, { ...q, schnuere: undefined }); };
  // Laeufer auf dem Kreis: Mitte C, Halbmesser r, Winkel g bei t 0 (Grad, 0 = +x, 90 = hinten), v = Grad je Sekunde
  const VG = 52, kreis = (k, n, i, C, r, g, o = {}) => { const { v = VG, nah, ...q } = o, m = Math.max(2, Math.ceil((k.d + .1) / .1)), w = [], b = []; for (let j = 0; j <= m; j++) { const t = j * .1, a = g + v * t; w.push([t, C[0] + r * Math.cos(a * D), C[1] + r * Math.sin(a * D), 0, 'lin']); b.push([t, a + 92, 'lin']); } const f = wer(k, n, i, w, b, { legs: 'run', arms: 'run', emo: ['neutral', 'smile', 'neutral', 'happy', 'neutral'][i % 5], ...q }); f.w = g + v * k.t; return f; };
  // Punkt auf der Umwicklung, an dem die Schnur aus Richtung w ankommt (sie laeuft an der Rundung aus)
  const ansatz = (C, w, u, i, breit = 1) => { const h = lerp(.78, 1.28, gl((u - .2) / .8)) - (i * .37 % 1) * lerp(.12, .7, u), r = lerp(.3, .52, u) * breit * (1 - h * .22), a = (w - 72) * D; return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a), h]; };
  // dasselbe fuer nahe Einstellungen: die Schnur verschwindet hinter der Rundung (s -1 links, 1 rechts im Bild), damit kein Ende zu sehen ist
  const hinter = (k, C, s, h) => { const K = k.q3.kam, r = kegel(clamp(h * 418 / 640)) / 418 * .86, f = Math.hypot(K[9], K[10]) || 1; return [C[0] + K[3] * r * s + K[9] / f * .34, C[1] + K[4] * r * s + K[10] / f * .34, h]; };
  const nahSeil = (k, f, C, i) => H.schnur(k, [f, 'links'], hinter(k, C, f.x < k.p3(...C, 0).x ? -1 : 1, .82 - (i % 3) * .12), { farbe: 'orange', dick: 1, zug: .72, enden: ['knoten', 'leer'], boden: null, phase: i });
  const seil = (k, f, C, u, i, o = {}) => H.schnur(k, [f, 'links'], ansatz(C, f.w, u, i), { farbe: 'orange', dick: 1, zug: .72, enden: ['knoten', 'leer'], boden: null, phase: i, ...o });
  const duSeil = (C, w, u, i, o = {}) => ({ runden: { nach: ansatz(C, w, u, i), zug: .72, enden: ['knoten', 'leer'], boden: null, ...o } });
  // ganzer Kreis: L = [[Name, Winkel, Zusatz], ...]; DU bekommt Faden und Runden aus der Buchhaltung
  const runde = (k, C, r, L, u, o = {}) => { const f = L.map(([n, g, q = {}], i) => { const v = q.v || o.v || VG; return kreis(k, n, i, C, q.r || r, g, { ...o, ...q, ...(n === 'du' ? { schnuere: o.nah ? { runden: { nach: hinter(k, C, k.p3(C[0] + r * Math.cos((g + v * k.t) * D), C[1] + r * Math.sin((g + v * k.t) * D), 0).x < k.p3(...C, 0).x ? -1 : 1, .8), zug: .72, enden: ['knoten', 'leer'], boden: null } } : duSeil(C, g + v * k.t, u, i) } : {}) }); }); f.forEach((x, i) => { if (L[i][0] !== 'du') (o.nah ? nahSeil(k, x, C, i) : seil(k, x, C, u, i)); }); return f; };
  const RING = ['kl1', 'kl2', 'jule12', 'kl3', 'kl4', 'kl5', 'du', 'kl6', 'kl7', 'kl8', 'kl9', 'kl10'], ring = (g0, luecke = 0, je) => RING.map((n, i) => [n, g0 + luecke / 2 + i * (360 - luecke) / (RING.length - (luecke ? 1 : 0)), je ? je(n, i) : {}]);
  const HAND = { L: [.5, .5, 'palm', 0, 'front', undefined, .55], R: [.14, .93, 'relax'] }, UHR = { L: [.1, .93, 'relax'], R: [-.16, .3, 'grip', 0, 'front', undefined, .8] }, AN = { L: [.08, .94, 'relax'], R: [.08, .94, 'relax'] };

  // 1  Appell: die Klasse in einer Reihe, Waescheklammern im Haar. Herr Brandt pfeift, alle stehen gerade
  const ROW = ['kl9', 'kl4', 'kl1', 'kl7', 'jule12', 'du', 'kl2', 'kl5', 'kl10', 'kl3', 'kl8', 'kl6'], platz = i => [-4.0 + i * .67, 2.75 - i * .2];
  Z('1', 'SP.e2p1', k => { k.sfx('whistle', .12, .3); const g = k.at('1.Gestern'), b = k.at('1.Bettlaken') - .5;
    ROW.forEach((n, i) => wer(k, n, i, platz(i), -84 + (i % 3) * 9, { arms: AN, emo: [[0, i % 3 ? 'neutral' : 'surprised'], [g + i * .05, i % 4 === 2 ? 'awkward' : 'neutral']], pitch: [[0, -.15], [g, -.15], [g + .45 + (i % 4) * .1, .8, 'io']], look: [[0, .5, 0], [g, .5, 0], [g + .4, i % 2 ? .3 : -.3, .9]] }));
    brandt(k, [4.4, .1], [[0, 172], [b, 172], [b + .5, 200]], { pfeife: [[0, 1], [.85, 1], [1.05, 0]], pfiff: [.12, .8], arms: 'hips', emo: 'neutral', look: [[0, 0, 0], [g, 0, 0], [g + .3, 0, .4]], lean: [[0, -4], [.7, -4], [1.1, 0]] });
  }, { cam: [[0, 1035, 490, 1.09], [3.6, 1035, 490, 1.13]], mood: 'froehlich', weg: [0, .6, 'lin'] });
  // 2  Das Laken am Auspuff
  H.bild('1.Bettlaken', k => { k.sfx('engine', 0, .28); H.voll(k, 'e10_auspuff', { an: 1 }); }, { cam: [[0, 960, 540, 1.02], [1.6, 990, 560, 1.09]] });
  // 3  Er streckt sein Handgelenk hin, hinten nicken alle
  const HINTEN = (k, l, o = {}) => l.map(([n, d, s, q = {}], i) => { const w = H.vor(k, d, s); return wer(k, n, i + 2, w, undefined, { zu: [1.25, 1.8], ...o, ...q }); });
  Z('1.Dafür', 'SP.hoo9', k => { HINTEN(k, [['kl2', 4.9, -2.5], ['kl5', 4.1, -1.55], ['kl10', 4.1, 1.6], ['kl9', 4.9, 2.55]].map((q, i) => [...q, { arms: AN, pitch: [[0, 0], [.25 + i * .07, 0], [.45 + i * .07, .9, 'io'], [.7 + i * .07, 0, 'io'], [.9 + i * .07, .9, 'io'], [1.15 + i * .07, 0, 'io']] }]));
    brandt(k, [1.25, 1.8], -158, { arms: [[0, 'down'], [.12, HAND]], emo: 'neutral', kopf: [[0, 0], [.6, 0], [.95, 12]] });
  }, { cam: [960, 560, 1.04], weg: [0, .3, 'lin'], scharf: [2.7, 5] });
  // 4  Zehn Runden, von jedem: alle Schnuere auf einmal
  Z('1.zehn', 'SP.e2p1', k => { const z = k.at('1.zehn') - 2 / 30, vers = i => z + .03 + (i * 5 % 12) * .022; H.zupp(k, '1.zehn', { hoch: 1 }); H.zupp(k, z + .13, { hoch: 3, leise: .8, wort: 0 }); H.zupp(k, z + .26, { hoch: 5, leise: .8, wort: 0 });
    const b = brandt(k, [4.4, .1], 170, { arms: [[0, { L: [.5, .28, 'open', 0, 'front', undefined, .7], R: [.14, .93, 'relax'] }]], emo: [[0, 'neutral'], [.3, 'surprised'], [.95, 'neutral']], lean: [[0, 0], [.28, 0], [.42, -13, 'out'], [.68, 9, 'io'], [.95, -4, 'io'], [1.2, 0, 'io']], legs: [[0, 'stand'], [.34, 'wide']] });
    const f = ROW.map((n, i) => wer(k, n, i, [platz(i)[0] - .1, platz(i)[1]], -40, { arms: { L: [.08, .94, 'relax'], R: [.3, .35, 'open', 0, 'front', undefined, .6] }, emo: 'neutral', look: [.6, 0], ...(n === 'du' ? { schnuere: { runden: { nach: [b, 'rechts'], zug: .8, enden: ['knoten', 'leer'], boden: null } } } : {}) }));
    f.forEach((x, i) => { if (ROW[i] !== 'du') H.schnur(k, [x, 'links'], [b, 'rechts'], { farbe: 'orange', dick: 1, zug: .72 + (i % 4) * .07, boden: null, t0: vers(i), enden: ['knoten', i % 4 ? 'leer' : 'schlaufe'] }); });
    for (let i = 0; i < 16; i++) H.schnur(k, ['links', 500 + i * 13], [b, 'rechts'], { farbe: 'orange', dick: 1, zug: .7 + (i % 5) * .06, boden: null, randz: 8.4 + (i % 3) * .5, t0: vers(i + 3), enden: ['leer', 'leer'], phase: i });
  }, { cam: [1195, 490, 1.2], weg: .75 });
  // 5  Sehr zufrieden
  Z('1.Jeder', 'SP.hoo9', k => { const b = brandt(k, [1.25, 1.8], -122, { arms: { L: [.2, .27, 'fist', 0, 'front', undefined, .75], R: [.14, .93, 'relax'] }, emo: 'smug', kopf: [[0, -6], [.25, -6], [.6, 8]], noblink: true });
    for (let i = 0; i < 14; i++) H.schnur(k, ['links', 330 + i * 46], [b, 'rechts'], { farbe: 'orange', dick: 1, zug: .8, boden: null, randz: 2 + (i % 4) * .5, nrB: i % 3, enden: ['leer', i % 5 ? 'leer' : 'schlaufe'], phase: i });
  }, { cam: [975, 480, 1.2], weg: .9, scharf: [2.6, 6] });

  // 6  Das Karussell von oben
  Z('2', 'SP.hoo8', k => { [0, .53, 1.06].forEach(t => { if (t < k.d - .2) k.sfx('drum', t + .05, .2); }); const C = [0, 2], u = lerp(.06, .3, clamp(k.t / k.d)); brandt(k, C, [[0, -120], [k.d, -100]], { u, arms: AN, emo: 'neutral' }); runde(k, C, 2.25, ring(10), u); }, { cam: [985, 625, 1.2], weg: [0, .5, 'lin'] });
  // 7  Bis zur Brust. Er guckt auf die Stoppuhr
  const FERN = (k, C, u, l, o = {}) => runde(k, C, 2.35, l, u, { nah: 1, ...o }), RAND = (k, C, u, n = 4) => { for (let i = 0; i < n; i++) for (const s of ['links', 'rechts']) { const y = 640 + i * 105 + Math.sin(k.t * 1.6 + i * 2 + (s === 'links' ? 0 : 1.7)) * 50; H.schnur(k, [s, y], hinter(k, C, s === 'links' ? -1 : 1, .95 - i * .12 - (s === 'links' ? 0 : .05)), { farbe: 'orange', dick: 1, zug: .8, boden: null, randz: 1.7 + i * .2, enden: ['leer', 'leer'], phase: i }); } };
  Z('2.steht', 'SP.hoo9', k => { const C = [1.25, 1.8], n = k.at('2.achtundzwanzig'), u = kf([[0, .3], [n, .42, 'lin'], [k.d, .6, 'lin']], k.t); k.sfx('swish', .25, .25); k.sfx('swish', n, .25);
    FERN(k, C, u, [['kl2', -58], ['kl7', -22], ['kl1', 12], ['kl8', 46], ['kl3', 80]]); brandt(k, C, -118, { u, frei: 'R', uhr: 1, arms: UHR, emo: [[0, 'neutral'], [n + .3, 'deadpan']], look: [[0, .1, .8], [n + .5, .1, .8], [n + .62, 0, 0]], pitch: [[0, .6], [n + .5, .6], [n + .85, 0, 'io']] }); RAND(k, C, u);
  }, { cam: [960, 540, 1.03], weg: [.1, .7, 'lin'], scharf: [2.7, 5] });
  // 8  Ein orangefarbener Kegel, oben die Kappe
  Z('2.Nach', 'SP.hoo2', k => { const C = [-.3, 2.3], u = lerp(.68, .97, gl(k.t / k.d)); k.sfx('swish', .15, .25); k.sfx('swish', .75, .25); brandt(k, C, -62, { u, arms: AN, emo: 'neutral', pfeife: 1 }); runde(k, C, 2.5, ring(-117, 118), u, { v: 36, nah: 1 }); }, { cam: [1000, 560, 1.2], weg: [.85, 1, 'lin'] });
  // 9  Nur noch die Pfeife. Sie pfeift
  Z('2.Pfeife', 'SP.hoo9', k => { const C = [1.25, 1.8], p = .45 * k.d; k.sfx('whistle', p, .2); FERN(k, C, 1, [['kl4', -40], ['kl10', 8], ['kl5', 52]]); brandt(k, C, -160, { u: 1, arms: AN, pfeife: 1, pfiff: [p, p + .6], tilt: [[0, 0], [p, 0], [p + .12, -4, 'out'], [p + .6, 0, 'io']] }); RAND(k, C, 1, 3); }, { cam: [960, 470, 1.2], weg: .35, scharf: [2.6, 6] });
  // 10  Jule, sachlich. Der Kegel nickt
  Z('3', 'SP.e2p2', k => { const C = [2.5, 1.3], e = k.at('3$') + .05, N = [[0, 0], [e, 0], [e + .16, 11, 'io'], [e + .34, 0, 'io'], [e + .5, 8, 'io'], [e + .68, 0, 'io']]; k.sfx('creak', e, .15); const b = brandt(k, C, -140, { u: 1, arms: AN, pfeife: 1, lean: N.map(([t, v, z]) => [t, -v, z || 'io']) });
    const j = wer(k, 'jule12', 2, [[0, ...H.vor(k, 3.3, -1.45), 'lin'], [2.2, ...H.vor(k, 3.2, -.2), 'lin']], undefined, { dreh: 58, kopf: [[0, 10], [.3, 22]], legs: 'run', arms: 'run', emo: 'deadpan' }); H.schnur(k, [j, 'links'], hinter(k, C, -1, .8), { farbe: 'orange', dick: 1, zug: .72, boden: null, enden: ['knoten', 'leer'] });
    runde(k, C, 2.3, [['kl6', 40], ['kl1', 75]], 1, { nah: 1 }); }, { weg: .5, scharf: [6.3, 4] });
  // 11  DU laeuft daneben, das Handy brummt in der Hand
  Z('4', 'SP.e2p2', k => { const C = [2.6, 2.2], f = k.at('4.Frau'); k.sfx('rumble', .3, .18); k.sfx('rumble', .85, .18); brandt(k, C, -140, { u: 1, arms: AN, pfeife: 1 }); runde(k, C, 2.3, [['kl2', 60], ['kl3', 100], ['kl7', 140]], 1, { nah: 1 });
    H.du(k, [[0, ...H.vor(k, 2.9, -1.15), 'lin'], [1.8, ...H.vor(k, 2.9, -.3), 'lin']], undefined, { noblink: true, dreh: 48, kopf: [[0, 0], [.35, 0], [.6, 8]], overHead: klammer(5), legs: 'run', arms: [[0, 'run'], [.4, { L: [.2, .3, 'grip', 0, 'front', undefined, .7], R: [.1, .6, 'fist', 0, 'mid', undefined, .2] }]], look: [[0, 0, 0], [.45, 0, 0], [.6, .1, .42]], emo: [[0, 'neutral'], [.6, 'curious']], hold: k.t > .55 ? { L: H.halt('du12', 'e10_handyklein', { bild: 'klammer', s: 2, x: 6 + Math.sin(k.t * 60) * 3, y: -16, under: false }) } : undefined, schnuere: { runden: { nach: hinter(k, C, -1, .85), zug: .72, enden: ['knoten', 'leer'], boden: null } } }); }, { cam: [930, 520, 1.12], weg: .5, scharf: [4, 6] });
  // 12  Waescheklammer = Frau Becker
  H.bild('4.Becker', k => { const b = [[0, 1], [.45, 1], [.55, 0], [.95, 0], [1.05, 1], [1.5, 1], [1.6, 0]]; H.voll(k, 'e10_handy', { bild: 'klammer', klingelt: b }); }, { cam: [[0, 960, 540, 1.0], [2.2, 960, 540, 1.06]] });
  // 13  DU fragt den halb ausgewickelten Kegel
  Z('5', 'SP.hoo9', k => { const C = H.vor(k, 2.75, .62), u = kf([[0, .66], [.5, .54, 'io'], [k.d, .49, 'lin']], k.t); k.sfx('swish', .1, .18); FERN(k, C, u, [['kl6', -66]]); brandt(k, C, -170, { u, arms: AN, emo: 'neutral', look: [-.5, .3], kopf: -8 });
    H.du(k, H.vor(k, 2.35, -.62), undefined, { dreh: 60, kopf: [[0, 4], [.4, -8]], overHead: klammer(5), legs: 'run', freq: 2, emo: [[0, 'neutral'], [k.at('5.woanders'), 'awkward']], arms: { L: [.3, .1, 'grip', 0, 'front', undefined, .3], R: [.2, .5, 'fist', 0, 'mid', undefined, .3] }, schnuere: { runden: { nach: hinter(k, C, -1, .75), zug: .6, enden: ['knoten', 'leer'], boden: null } } }); }, { cam: [960, 520, 1.05], weg: .5, scharf: [3, 5] });
  // 14  Aber von vorne! Ein Arm frei, Finger fuer Finger
  const ZEIGE = h => ({ L: [.08, .94, 'relax'], R: [.42, -.62, h, 0, 'front', undefined, .3] });
  Z('6', 'SP.hoo9', k => { const C = [1.25, 1.8]; FERN(k, C, .5, [['kl4', -30], ['kl9', 28]]); brandt(k, C, -140, { u: .5, frei: 'R', arms: [[0, ZEIGE('pointup')], [.6 * k.d, ZEIGE('peace')]], emo: 'angry', noblink: true, lean: [[0, 0], [.2, -3], [.5 * k.d, 0], [.62 * k.d, -3]] }); RAND(k, C, .5, 2); }, { cam: [975, 500, 1.18], weg: .05, scharf: [2.7, 6] });
  // 15  4000 m: DU verlaesst den Kreis, die Schnur laeuft hinterher
  Z('6.Viertausend', 'SP.hoo8', k => { const C = [0, 2], t1 = .25, w0 = 232; k.sfx('pop', k.at('6.Viertausend') + .05, .25); H.einblend(k, '4000 m', '6.Viertausend', 1.2); brandt(k, C, -120, { u: .55, frei: 'R', arms: ZEIGE('pointup'), emo: 'neutral' }); runde(k, C, 2.25, ring(262).filter(q => q[0] !== 'du'), .55);
    const p = [C[0] + 2.25 * Math.cos(w0 * D), C[1] + 2.25 * Math.sin(w0 * D)]; H.du(k, [[t1, ...p, 'lin'], [t1 + 2.4, p[0] - 3.3, p[1] + .3, 'lin']], 176, { overHead: klammer(5), legs: 'run', arms: 'run', schnuere: { runden: { nach: ansatz(C, 232, .55, 1), zug: .55, enden: ['knoten', 'leer'], boden: 0 } } }); }, { cam: [900, 610, 1.1], weg: [.5, 1, 'lin'] });
  // 16  Mir egal, wo. Er wird schon wieder eingewickelt
  Z('6.Mir', 'SP.hoo2', k => { const C = [-.3, 2.0], e = k.at('6.wo') + .25, u = kf([[0, .47], [e, .49, 'lin'], [e + .8, .7, 'io']], k.t); brandt(k, C, -66, { u, arms: AN, emo: 'neutral', look: [[0, 0, 0], [e, 0, 0], [e + .1, .5, .1]] }); runde(k, C, 2.5, ring(-117, 118).filter(q => q[0] !== 'du'), u, { v: 34, nah: 1 }); }, { cam: [950, 570, 1.2], weg: 0 });
};
