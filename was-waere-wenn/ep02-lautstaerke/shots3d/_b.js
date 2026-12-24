// Folge 2, Teil B: Requisiten und Helfer (kein Kapitel, der Unterstrich am Anfang haelt die Datei aus der Kapitelsuche).
//   const B = require('./_b');        einmal oben im Kapitel, danach gibt es alle 'e2b_...' fuer k.prop, hold: und P.draw.
// 400 Einheiten = 1 m. Ursprung = Fusspunkt (Boden, Mitte). Dinge fuer die Hand: griff: 1 legt den Ursprung in den Griff/die Mitte (fuer hold:).
// dreh wie bei Figuren: 0 = zur Kamera, 90 = nach rechts, -90 = nach links, 180 = von hinten. In Fahrten geht auch blick / zu.
// nah: 1 = feine Linien fuer Grossaufnahmen mit at: [x, y, 2000] (Handy, Zettel, Heft).
//
// REQUISITE              WICHTIGE WERTE
// e2b_katze              pose 'sitz'|'steh'|'schau'|'lauf'|'renn', fell 0..11, dreh (Standard 90; flip geht auch), kopf -1..1 (0 = schaut in die Kamera), auge 'halb'|'auf'|'zu', schwanz 'hoch'|'ruhig', freq, seed, s (.8 jung .. 1.1 Kater), band '#farbe'
// e2b_handwagen          teil 'hinten'|'vorn' (ohne = ganz), dreh, wheel (Radwinkel), matratzen 0..3, deichsel (Grad hoch, Standard 38) oder hand [x, y] (Griff in Einheiten ab Fusspunkt). Einfacher: B.handwagen(k, {...})
// e2b_keks               biss 0..3, griff. Im Mund: ...B.keksImMund({ biss, kopf })
// e2b_protokoll          offen: n (Zeilen, auch Kommazahl = schreibt gerade), zeilen [...], titel; zu: 1 Deckel, rueck: 1 Heft von aussen (Quast haelt es zu sich); griff, nah
// e2b_stift              Ursprung = Spitze, zeigt nach rechts oben; griff: 1 = Ursprung in der Mitte
// e2b_matratze           n (Stapel), dreh (0 = Kopfende zu uns, 90 = laengs), huegel 0..1 (jemand liegt darunter/darin), steht: 1 lehnt hochkant, len, br, dicke
// e2b_fernglas           dreh, griff. Vor den Augen: ...B.fernglasAugen({ kopf }), arms: 'cheeks'
// e2b_thermoskanne       offen: 1, becher 2|1|0 (stecken oben drauf), dampf, glanz 0..1 (Lichtstern), griff
// e2b_deckel             abgenommener Deckel von schraeg oben: becher 2|1|0, benutzt: 1 (Kakaorand)
// e2b_becher             inhalt '#6b3b22'|0, dampf, griff
// e2b_reiher             dreh (90 rechts), schau 0|1 (Kopf zur Kamera), kopf (Grad Neigung), wasser: 1 Ringe am Bein, still
// e2b_startfahne         farbe, kariert: 1, griff, weht 0..1
// e2b_taschenlampe       an: 1, len (Kegel in Einheiten), oeffnung (Grad), griff; zeigt nach rechts, mit rot drehen. In Fahrten schatten: 0, weit: 5 (oder nur e2b_lichtkegel dazu)
// e2b_schild             titel, zeilen [...], preis, erledigt: 1, pfahl: 1, griff, nah
// e2b_handy              text '3 neue Aufträge', brumm 0..1, rueck: 1, aus: 1, griff, nah
// e2b_scherben           n, breit, seed, flug 0..1 (fliegen auseinander; 1 = liegen)
// e2b_feuerwehrschlauch  rolle: 1 aufgerollt | pfad [[x, y], ...] am Boden, spitze: 1, strahl: 0..1
//
// HELFER
// B.schall(k, { x, y, db, t0, dur, richtung })   PLATZHALTER fuer die Schallringe der Leitung; einziger Zugang. x/y Bildpunkt oder welt: [x, y, z]; richtung in Grad (0 rechts, 90 unten), ohne = rundum
// B.menge(k, liste, opt)        viele Figuren in der Welt, tief sortiert; siehe dort. B.reihen({...}) baut die Liste, B.WER = m1..m24
// B.beide('e2b_protokoll', { rueck: 1, stift: 1 })   arms + hold: Ding ruhig in beiden Haenden
// B.katzen(k, liste, opt)       viele Katzen: [{ welt, pose, fell, blick }]
// B.handwagen(k, {...})         Wagen samt Fahrgast; Raeder drehen sich aus dem Weg
const path = require('path'), E = path.join(__dirname, '../../engine/');
const R = require(E + 'rig'), P = require(E + 'props'), { shape, line, rr, ell, poly, smooth, tube, col, shade, INK, Look } = R;
const F3 = () => require(E + 'fahrt');
const rad = Math.PI / 180, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const norm = w => { w = ((w + 180) % 360 + 360) % 360 - 180; return w === -180 ? 180 : w; }, sgn = v => v < 0 ? -1 : 1;
const isKf = v => Array.isArray(v) && Array.isArray(v[0]) && typeof v[0][0] === 'number';
const B = {};

// ---------- Kleine 3D-Hilfen: l = seitlich (bei dreh 0 rechts im Bild), y = Hoehe (oben negativ), v = nach vorn (Blickrichtung) ----------
const ansicht = (w = 0, K = .2) => { const s = Math.sin(w * rad), z = Math.cos(w * rad); return { s, z, K, V: (l, y, v) => [l * z + v * s, y + (v * z - l * s) * K], t: (l, v) => v * z - l * s }; };
const kreuz = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
function huelle(P0) { const p = P0.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), h = l => { const o = []; for (const q of l) { while (o.length > 1 && kreuz(o[o.length - 2], o[o.length - 1], q) <= 0) o.pop(); o.push(q); } o.pop(); return o; }; return h(p).concat(h(p.slice().reverse())); }
const rund = (H, r = 9) => k => { const n = H.length; H.forEach((p, i) => { const b = H[(i + 1) % n], v = H[(i + n - 1) % n], e = (x, y) => { const L = Math.hypot(y[0] - x[0], y[1] - x[1]) || 1, u = Math.min(r, L / 2) / L; return [x[0] + (y[0] - x[0]) * u, x[1] + (y[1] - x[1]) * u]; }, A = e(p, v), C = e(p, b); i ? k.lineTo(...A) : k.moveTo(...A); k.quadraticCurveTo(p[0], p[1], C[0], C[1]); }); k.closePath(); };
// Quader mit sichtbaren Flaechen. o.bretter = Zahl der Bretter je Seitenflaeche
function kasten(c, A, [l0, l1], [y0, y1], [v0, v1], f, o = {}) {
  const V = A.V, F = [], fl = (n, p, hell) => { if (n > .015) F.push([n, p.map(q => V(...q)), hell]); };
  fl(-A.s, [[l1, y0, v0], [l1, y0, v1], [l1, y1, v1], [l1, y1, v0]], A.s < 0 ? -.1 : 0); fl(A.s, [[l0, y0, v0], [l0, y0, v1], [l0, y1, v1], [l0, y1, v0]], A.s > 0 ? -.1 : 0);
  fl(A.z, [[l0, y0, v1], [l1, y0, v1], [l1, y1, v1], [l0, y1, v1]], 0); fl(-A.z, [[l0, y0, v0], [l1, y0, v0], [l1, y1, v0], [l0, y1, v0]], 0);
  for (const [n, p, h] of F) { shape(c, poly(p), h ? shade(f, h) : f, { lw: 6, shW: o.shW || 14 }); for (let i = 1; i < (o.bretter || 1); i++) { const u = i / o.bretter, q = [0, 1].map(j => p[j].map((x, m) => mix(x, p[3 - j][m], u))); if (n > .12) line(c, q, 5, 'rgba(42,20,104,.55)'); } }
  shape(c, poly([[l0, y0, v0], [l1, y0, v0], [l1, y0, v1], [l0, y0, v1]].map(q => V(...q))), o.oben || shade(f, .16), { lw: 6, sh: false });
  const P0 = []; for (const l of [l0, l1]) for (const y of [y0, y1]) for (const v of [v0, v1]) P0.push(V(l, y, v)); c.beginPath(); rund(huelle(P0), 5)(c); c.strokeStyle = col(INK); c.lineWidth = 9 * Look.strich; c.lineJoin = 'round'; c.stroke();
}
// Zylinder/Kegelstumpf zwischen zwei Punkten [l, y, v]; gibt die Ellipse am Ende zurueck, das zu uns zeigt
function zyl(c, A, p0, p1, r0, r1, f, o = {}) {
  const a = A.V(...p0), b = A.V(...p1), ta = A.t(p0[0], p0[2]), tb = A.t(p1[0], p1[2]), dx = b[0] - a[0], dy = p1[1] - p0[1], dt = tb - ta, L = Math.hypot(dx, dy, dt) || 1, m = Math.abs(dt) / L, w = Math.hypot(dx, dy) < 1 ? 0 : Math.atan2(dy, dx);
  const rand = (q, r) => Array.from({ length: 28 }, (_, i) => { const e = i / 28 * Math.PI * 2, u = Math.cos(e) * r * m, v = Math.sin(e) * r; return [q[0] + u * Math.cos(w) - v * Math.sin(w), q[1] + u * Math.sin(w) + v * Math.cos(w)]; });
  shape(c, poly(huelle([...rand(a, r0), ...rand(b, r1)])), f, { lw: o.lw || 8, shW: o.shW || 14, sh: o.sh });
  const E2 = tb >= ta ? { m: b, r: r1, ende: 1 } : { m: a, r: r0, ende: 0 }; Object.assign(E2, { rx: E2.r * m, ry: E2.r, w, off: m }); if (o.kappe && m > .06) shape(c, ell(E2.m[0], E2.m[1], E2.rx, E2.ry, w), o.kappe, { lw: o.lw || 8, sh: false }); return E2;
}
const strichStil = (c, w, f) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = col(f); c.stroke(); };
function band(c, pts, w, f, o = {}) { // dickes weiches Band durch Punkte (Schwanz, Schlauch, Hals)
  const p = () => { c.beginPath(); smooth(pts, false)(c); }; p(); strichStil(c, w + 17 * Look.strich, INK); p(); strichStil(c, w, f); if (o.sh !== false) { c.save(); c.translate(-w * .22, w * .1); p(); strichStil(c, w * .4, 'rgba(52,16,130,.18)'); c.restore(); } }
const text = (c, s, x, y, gr, o = {}) => { c.font = `${gr}px ${o.font || 'Lilita'}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; if (o.max) { const b = c.measureText(s).width; if (b > o.max) c.font = `${gr * o.max / b}px ${o.font || 'Lilita'}`; } c.fillStyle = col(o.f || INK); c.fillText(s, x, y); c.textBaseline = 'alphabetic'; };
const stern = (c, x, y, r, a, dr = 0) => { if (a <= .02) return; c.save(); c.translate(x, y); c.rotate(dr); c.globalAlpha *= a; const p = []; for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, u = i % 2 ? r * .16 : r; p.push([Math.sin(q) * u, -Math.cos(q) * u]); } c.beginPath(); poly(p)(c); c.fillStyle = col('#ffffff'); c.fill(); c.restore(); };
const metall = (c, x0, x1, warm) => { const g = c.createLinearGradient(x0, 0, x1, 0); for (const [u, f] of [[0, '#7c86a6'], [.14, '#c8d0e2'], [.27, '#ffffff'], [.38, '#dbe2ef'], [.56, '#98a3c0'], [.72, '#aeb8d0'], [.86, '#f3f6fc'], [1, '#7c86a6']]) g.addColorStop(u, col(f)); return g; };
const blinzel = (t, seed, takt = 3.7) => { const q = (t + seed * 1.93) % (takt + seed % 1.7); return q < .17 ? Math.sin(q / .17 * Math.PI) : 0; };

// ---------- Katze ----------
// m = Muster: tiger | flecken | siam | smoking | schildpatt | glatt ; k Grundfarbe, d Musterfarbe, e zweite Farbe, p Pfoten, a Augen
B.FELLE = [
  { name: 'rottiger', k: '#f0a04a', d: '#c9682a', m: 'tiger', bauch: '#ffe3bd', a: '#9ad24a' }, { name: 'grautiger', k: '#a9b1c6', d: '#626a88', m: 'tiger', bauch: '#e6eaf4', a: '#f2c53d' }, { name: 'schwarz', k: '#3d3a5c', d: '#2b2947', m: 'glatt', a: '#ffd23e' }, { name: 'smoking', k: '#37355a', d: '#ffffff', m: 'smoking', p: '#ffffff', a: '#8ee07a' },
  { name: 'weiss', k: '#fbf7f2', d: '#e8dfe6', m: 'glatt', a: '#5cb8f2' }, { name: 'dreifarbig', k: '#fff6e8', d: '#e58a3a', e: '#4a4262', m: 'flecken', a: '#8fcf55' }, { name: 'siam', k: '#f2e2c8', d: '#6a4a48', m: 'siam', p: '#6a4a48', a: '#58b4ff' }, { name: 'creme', k: '#f6d49a', d: '#dfa860', m: 'glatt', bauch: '#fff2d8', a: '#e09a2e' },
  { name: 'brauntiger', k: '#a87850', d: '#5e3d2c', m: 'tiger', bauch: '#e5c8a4', a: '#b8dc5a' }, { name: 'blaugrau', k: '#7d8bb0', d: '#5f6c92', m: 'glatt', a: '#ffb63e' }, { name: 'kuh', k: '#ffffff', d: '#38345a', e: '#38345a', m: 'flecken', a: '#ffd23e' }, { name: 'schildpatt', k: '#5b3f45', d: '#d97f3a', e: '#f0bd7c', m: 'schildpatt', a: '#ffcf4a' },
];
const fleckL = (c, L, f) => { for (const [x, y, a, b, r] of L) { c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, 7); c.fillStyle = col(f); c.fill(); } };
const FLECK = { // Lage der Flecken je Koerperteil
  seite: [[[-44, -104, 34, 22, .2], [58, -80, 20, 26, -.3]], [[8, -108, 26, 20, 0], [-72, -70, 16, 16, 0]]], sitz: [[[-46, -46, 28, 34, .3], [20, -110, 20, 20, 0]], [[-14, -96, 24, 22, .5], [-10, -8, 26, 14, 0]]],
  vorn: [[[-34, -78, 24, 30, .2], [32, -30, 20, 20, 0]], [[34, -88, 22, 20, 0], [-36, -18, 18, 18, 0]]], kopf: [[[-30, -30, 26, 24, .3]], [[32, -24, 22, 26, -.3]]] };
function muster(c, f, wo, tx = 0) { // wird in der Umrissform (Clip) gezeichnet
  const st = (L, w = 9) => { for (const p of L) { c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); strichStil(c, w, f.d); } };
  if (f.bauch && wo === 'seite') fleckL(c, [[0, -50, 66, 16]], f.bauch); if (f.bauch && wo === 'vorn') fleckL(c, [[0, -66, 24, 44]], f.bauch); if (f.bauch && wo === 'sitz') fleckL(c, [[42, -78, 18, 42, -.1]], f.bauch);
  if (f.m === 'tiger') { if (wo === 'seite') st([[-56, -120, -60, -96, -50, -80], [-32, -120, -36, -94, -26, -76], [-8, -118, -12, -94, -2, -78], [16, -118, 12, -96, 22, -80], [40, -122, 36, -100, 44, -86]]); if (wo === 'sitz') st([[-48, -92, -34, -80, -20, -78], [-60, -66, -44, -56, -26, -58], [-66, -40, -48, -32, -30, -36], [-30, -112, -18, -100, -6, -98]]); if (wo === 'vorn') st([[-54, -80, -40, -76, -32, -70], [-54, -56, -42, -52, -34, -46], [54, -80, 40, -76, 32, -70], [54, -56, 42, -52, 34, -46]]); if (wo === 'ruecken') st([[-54, -86, 0, -74, 54, -86], [-54, -62, 0, -50, 54, -62], [-50, -36, 0, -26, 50, -36]]);
    if (wo === 'kopf') st([[tx - 12, -44, tx - 11, -34, tx - 9, -24], [tx, -46, tx, -34, tx, -22], [tx + 12, -44, tx + 11, -34, tx + 9, -24], [-52, 0, -42, 2, -33, 6], [52, 0, 42, 2, 33, 6]], 7); if (wo === 'kopfhinten') st([[-14, -44, -14, -20, -10, 0], [0, -46, 0, -20, 0, 6], [14, -44, 14, -20, 10, 0]], 8); }
  const w2 = wo === 'ruecken' ? 'vorn' : wo === 'kopfhinten' ? 'kopf' : wo;
  if (f.m === 'flecken') { fleckL(c, FLECK[w2][0], f.d); fleckL(c, FLECK[w2][1], f.e); }
  if (f.m === 'schildpatt') { const g = FLECK[w2][0].concat(FLECK[w2][1]); g.forEach(([x, y, a, b, r], i) => fleckL(c, [[x, y, a * .8, b * .55, (r || 0) + 1]], i % 2 ? f.e : f.d)); g.forEach(([x, y, a, b], i) => fleckL(c, [[x + 24, y + 22, a * .4, b * .3, .5], [x - 20, y + 8, a * .3, b * .3]], i % 2 ? f.d : f.e)); }
  if (f.m === 'smoking') { if (wo === 'seite') fleckL(c, [[60, -58, 22, 26, .4], [0, -48, 60, 9]], f.d); if (wo === 'sitz') fleckL(c, [[44, -84, 20, 34, -.15]], f.d); if (wo === 'vorn') fleckL(c, [[0, -80, 21, 36]], f.d); if (wo === 'kopf') fleckL(c, [[tx * 1.2, 24, 24, 20], [tx * 1.1, -6, 6, 26]], f.d); }
  if (f.m === 'siam' && wo === 'kopf') fleckL(c, [[tx * 1.15, 8, 31, 29]], f.d);
}
const teil = (c, f, pfad, wo, o = {}) => { shape(c, pfad, o.f || f.k, { lw: 0, shW: o.shW || 20 }); c.save(); c.beginPath(); pfad(c); c.clip(); muster(c, f, wo, o.tx); c.restore(); c.beginPath(); pfad(c); c.lineJoin = 'round'; c.strokeStyle = col(INK); c.lineWidth = 8 * Look.strich; c.stroke(); };
function katzenkopf(c, f, q, o, t) { // q -1..1 Kopfdrehung im Bild, 0 = zur Kamera; o.hinten = Hinterkopf
  const tx = q * 15, ohr = f.m === 'siam' ? f.d : f.m === 'flecken' ? null : f.k, zuck = Math.max(0, Math.sin(t * .9 + o.seed * 2.1) - .96) * 5;
  for (const d of [-1, 1]) { const nah = 1 - Math.max(0, d * q) * .28, x = d * 27 * nah + tx * .3, z = d === 1 ? zuck : 0; shape(c, poly([[x - d * 19 * nah, -30], [x + d * (13 + z * 6), -74 + z * 6], [x + d * 17 * nah, -10]]), ohr || (d < 0 ? f.d : f.e), { lw: 8, shW: 10 }); if (!o.hinten) shape(c, poly([[x - d * 8 * nah, -32], [x + d * 10, -58 + z * 6], [x + d * 11 * nah, -22]]), '#f59bb0', { lw: 0, sh: false }); }
  teil(c, f, smooth([[-49, 0], [-42, -28], [-20, -41], [20, -41], [42, -28], [49, 0], [36, 27], [0, 36], [-36, 27]]), o.hinten ? 'kopfhinten' : 'kopf', { tx, shW: 18 });
  if (o.hinten) return;
  const hellM = f.m === 'siam' ? shade(f.d, .18) : f.bauch || (f.m === 'smoking' ? '#ffffff' : shade(f.k, .3)), art = o.auge || (o.pose === 'schau' ? 'auf' : 'halb'), bz = o.still ? 0 : blinzel(t, o.seed);
  for (const d of [-1, 1]) { c.beginPath(); c.ellipse(tx * 1.35 + d * 9, 16, 12, 10, 0, 0, 7); c.fillStyle = col(hellM); c.fill(); }
  for (const d of [-1, 1]) for (const i of [0, 1]) line(c, [[tx * 1.35 + d * 18, 14 + i * 7], [tx * 1.35 + d * 44, 9 + i * 12]], 3, 'rgba(42,20,104,.5)');
  const mx = tx * 1.45; line(c, [[mx - 13, 19], [mx - 8, 27], [mx, 18]], 5); line(c, [[mx, 18], [mx + 8, 27], [mx + 13, 19]], 5); shape(c, poly([[mx - 7, 7], [mx + 7, 7], [mx, 15]]), '#ff8fa6', { lw: 4.5, sh: false }); if (o.maunz) shape(c, ell(mx, 27, 9, 4 + 8 * o.maunz), '#a02848', { lw: 5, sh: false });
  for (const d of [-1, 1]) { const g = 1 - Math.max(0, d * q) * .4, x = tx + d * 20 * (1 - Math.max(0, d * q) * .18), a = 13.5 * g, b = 14; const li = art === 'zu' ? 1 : Math.max(bz, art === 'auf' ? 0 : .42);
    if (li > .9) { line(c, [[x - a, -6], [x, 1], [x + a, -6]], 6); continue; }
    c.save(); c.beginPath(); c.ellipse(x, -6, a, b, 0, 0, 7); c.clip(); c.fillStyle = col(f.a); c.fillRect(x - 20, -26, 40, 40); const lk = o.blickX === undefined ? q * 4 : o.blickX * 5; c.beginPath(); c.ellipse(x + lk, -5, (art === 'auf' ? 7 : 4.6) * g, 11, 0, 0, 7); c.fillStyle = col('#1e1038'); c.fill(); c.beginPath(); c.arc(x + lk + 3, -10 + li * 9, 2.8, 0, 7); c.fillStyle = col('#ffffff'); c.fill(); c.fillStyle = col(shade(f.m === 'siam' ? f.d : f.k, -.16)); c.fillRect(x - 20, -26, 40, 6 + li * b * 2); c.restore();
    c.beginPath(); c.ellipse(x, -6, a, b, 0, 0, 7); c.lineWidth = 5 * Look.strich; c.strokeStyle = col(INK); c.stroke(); if (li > .05) { const ly = -20 + li * b * 2, h = Math.sqrt(Math.max(0, 1 - ((ly + 6) / b) ** 2)) * a; line(c, [[x - h - 1, ly], [x + h + 1, ly]], 5.5); } }
}
function katzenbein(c, f, h, fuss, w = 19, dunkel, dir = 1) { const k = dunkel ? shade(f.k, -.2) : f.k, kn = [(h[0] + fuss[0]) / 2 + dir * 7, (h[1] + fuss[1]) / 2]; tube(c, h, kn, [fuss[0], fuss[1] - 9], w, k, { lw: 8 }); shape(c, ell(fuss[0] + 5, fuss[1] - 7, 15, 8.5), f.p ? (dunkel ? shade(f.p, -.18) : f.p) : k, { lw: 7, sh: false }); }
function schwanz(c, f, pts, w = 15) { const p = f.m === 'siam' || f.m === 'schildpatt' ? f.d : f.m === 'flecken' ? f.e : f.k; band(c, pts, w, p); if (f.m === 'tiger' || f.m === 'smoking') { const n = pts.length, a = pts[n - 1], b = pts[n - 2]; line(c, [[mix(a[0], b[0], .35), mix(a[1], b[1], .35)], a], w, f.d); } }
P.reg('e2b_katze', (c, o, t) => {
  const seed = o.seed === undefined ? (o.fell || 0) * 1.7 + 1 : o.seed, f = { ...B.FELLE[(o.fell || 0) % B.FELLE.length], ...(o.farben || {}) }, pose = o.pose || 'sitz', w = norm(o.dreh === undefined ? 90 : o.dreh), aw = Math.abs(w), geht = pose === 'lauf' || pose === 'renn', renn = pose === 'renn', T = o.still ? seed : t + seed * .7;
  const O = { ...o, seed, pose }, fr = o.freq || (renn ? 3.1 : 1.7), ph = T * fr * Math.PI * 2, wed = Math.sin(T * 1.6) * 9 + Math.sin(T * 3.7) * 4, hb = (x, y) => { if (o.band) { c.save(); c.translate(x, y); shape(c, rr(-25, -5, 50, 11, 5), o.band, { lw: 6, sh: false }); shape(c, ell(6, 9, 6), '#ffd23e', { lw: 5, sh: false }); c.restore(); } };
  if (o.schatten2d) { c.fillStyle = 'rgba(30,12,70,.28)'; c.beginPath(); c.ellipse(0, 0, 92, 13, 0, 0, 7); c.fill(); }
  const kopf = (x, y, q, n = 0) => { c.save(); c.translate(x, y); c.rotate((n + (o.neig || 0) + (o.still ? 0 : Math.sin(T * .7) * 1.5)) * rad); c.scale(1.08, 1.08); katzenkopf(c, f, o.kopf === undefined ? q : o.kopf * (w < 0 && aw >= 32 && aw <= 148 ? -1 : 1), O, t); c.restore(); };
  if (aw < 32 || aw > 148) { // ---- von vorn / von hinten
    const hinten = O.hinten = aw > 148, q = Math.sin(w * rad) * .9, schw = hinten ? [[2, -92], [4 + wed * .4, -128], [-10 + wed, -166], [6 + wed * 2, -200]] : [[16, -92], [28 + wed * .4, -130], [20 + wed, -168], [36 + wed * 1.6, -198]];
    if (pose === 'sitz') {
      if (!hinten) schwanz(c, f, [[30, -14], [66, -10], [84, -20 - Math.abs(wed)], [78 + wed * .5, -46 - Math.abs(wed)]]);
      const k = smooth([[-42, -2], [-54, -36], [-34, -92], [0, -116], [34, -92], [54, -36], [42, -2], [0, 2]]); if (hinten) { kopf(q * 10, -142, 0); } teil(c, f, k, hinten ? 'ruecken' : 'vorn');
      if (hinten) { schwanz(c, f, [[0, -14], [34, -6], [70, -12 - Math.abs(wed) * .5], [84 + wed * .4, -40 - Math.abs(wed)]]); return; }
      for (const d of [-1, 1]) { line(c, [[d * 46, -44], [d * 24, -34], [d * 26, -8]], 6); shape(c, ell(d * 39, -7, 15, 8), f.p || f.k, { lw: 7, sh: false }); } for (const d of [-1, 1]) { tube(c, [d * 12, -62], [d * 13, -34], [d * 13, -12], 17, f.k, { lw: 7 }); shape(c, ell(d * 14, -7, 14, 8.5), f.p || f.k, { lw: 7, sh: false }); } shape(c, ell(0, -72, 25, 24), f.bauch || (f.m === 'smoking' ? f.d : f.k), { lw: 0, sh: false });
      hb(0, -100); kopf(q * 14, -142, q); return;
    }
    const hub = geht ? Math.abs(Math.sin(ph)) * (renn ? 12 : 4) : 0, y = -hub, L = d => { const a = Math.sin(ph + (d > 0 ? Math.PI : 0)); return geht ? Math.max(0, a) * (renn ? 34 : 18) : 0; }; c.translate(0, y);
    if (hinten) kopf(q * 20, -118, 0); else schwanz(c, f, schw);
    for (const d of [-1, 1]) katzenbein(c, f, [d * 24, -66], [d * 25 - 5, -y - L(-d) - 6], 18, true, 0);
    if (hinten) for (const d of [-1, 1]) katzenbein(c, f, [d * 22, -66], [d * 23 - 5, -y - L(d)], 20, false, d * .3);
    teil(c, f, smooth([[-48, -78], [-36, -110], [0, -120], [36, -110], [48, -78], [34, -50], [0, -42], [-34, -50]]), hinten ? 'ruecken' : 'vorn');
    if (hinten) schwanz(c, f, schw); else { for (const d of [-1, 1]) katzenbein(c, f, [d * 17, -70], [d * 18 - 5, -y - L(d)], 19, false, 0); hb(q * 8, -92); kopf(q * 18, -122 + hub * .5, q, 0); }
    return;
  }
  // ---- Seite
  if (w < 0) c.scale(-1, 1); const sq = .8 + .2 * Math.sin(aw * rad), q0 = cl((aw - 8) / 82) * .85; c.scale(sq, 1);
  if (pose === 'sitz') {
    schwanz(c, f, [[-40, -14], [-78, -8], [-104, -16 - Math.abs(wed) * .6], [-112 + wed * .6, -44 - Math.abs(wed)]]); katzenbein(c, f, [36, -66], [42, 0], 18, true, 0);
    teil(c, f, smooth([[-56, -8], [-66, -44], [-42, -90], [-2, -120], [32, -112], [44, -72], [36, -20], [10, -2], [-30, 0]]), 'sitz'); line(c, [[-46, -58], [2, -62], [4, -14]], 6); shape(c, ell(-2, -7, 20, 9), f.p || f.k, { lw: 7, sh: false }); katzenbein(c, f, [26, -72], [28, 0], 19, false, 0); hb(20, -106); kopf(24, -146, o.schau ? 0 : q0); return;
  }
  const hoch = o.schwanz === 'ruhig' ? 0 : 1, hub = geht ? Math.abs(Math.sin(ph)) * (renn ? 16 : 4) : 0, nick = renn ? Math.sin(ph) * 7 : 0, A = geht ? (renn ? 46 : 22) : 0, hf = renn ? 26 : 13;
  // Schrittfolge: hinten nah, vorn nah, hinten fern, vorn fern je eine Viertelperiode versetzt; im Galopp Paare
  const fuss = (x, p) => { const a = ph + p * Math.PI * 2; return geht ? [x + Math.cos(a) * A, -Math.max(0, -Math.sin(a)) * hf] : [x, 0]; }, PH = renn ? [0, .5, .08, .58] : [0, .25, .5, .75]; // Fuss am Boden: Cosinus faellt (sin > 0) = Fuss geht nach hinten
  c.save(); c.translate(0, -hub); c.rotate(nick * rad * .6);
  schwanz(c, f, renn ? [[-66, -96], [-104, -108 + wed * .4], [-138, -100 + wed], [-168, -112 + wed * 1.4]] : hoch ? [[-66, -96], [-94, -116], [-92 + wed * .7, -152], [-108 + wed * 1.6, -184]] : [[-66, -92], [-98, -84], [-120 + wed * .4, -60], [-146 + wed, -66]]);
  const Bn = [[-50, -72, -52, PH[0]], [46, -74, 46, PH[1]], [-36, -72, -36, PH[2]], [60, -74, 62, PH[3]]]; const un = p => [p[0], p[1] + hub];
  for (const i of [2, 3]) katzenbein(c, f, [Bn[i][0], Bn[i][1]], un(fuss(Bn[i][2], Bn[i][3])), 18, true, i === 2 ? -1 : .6);
  teil(c, f, smooth([[-80, -84], [-66, -110], [-20, -110], [30, -114], [66, -116], [78, -92], [62, -60], [10, -52], [-54, -54]]), 'seite');
  for (const i of [0, 1]) { if (i === 1 && pose === 'schau') { katzenbein(c, f, [46, -74], [62, -34], 19, false, 1); continue; } katzenbein(c, f, [Bn[i][0], Bn[i][1]], un(fuss(Bn[i][2], Bn[i][3])), 19, false, i === 0 ? -1 : .6); }
  c.save(); c.translate(64, -112); c.rotate(.5); hb(0, 0); c.restore(); kopf(78, -136 + (renn ? Math.sin(ph) * 4 : 0), pose === 'schau' ? 0 : q0, pose === 'schau' ? 8 : 0); c.restore();
});

// ---------- Matratze ----------
function matratzeLage(c, A, l, v, y0, d, f, huegel = 0, i = 0) { // Matratze mit gewoelbter Oberseite: l, v halbe Masse; y0 Unterkante; d Dicke
  const n = 14, H = u => huegel * Math.exp(-((u - .05) ** 2) * 9) * 74, oben = (L, V0, u) => A.V(L, y0 - d - H(u), V0), kante = (L, V0, u) => A.V(L, y0 - H(u) * .55, V0), U = Array.from({ length: n + 1 }, (_, j) => -1 + j * 2 / n);
  const seite = (fn, hell, k) => { const p = [...U.map(u => fn(oben, u)), ...U.slice().reverse().map(u => fn(kante, u))]; shape(c, rund(p, 7), hell ? shade(f, hell) : f, { lw: 7, shW: 12 }); for (const q of [.3, .7]) { c.beginPath(); U.forEach((u, j) => { const a = fn(oben, u), b = fn(kante, u), x = mix(a[0], b[0], q), y = mix(a[1], b[1], q); j ? c.lineTo(x, y) : c.moveTo(x, y); }); strichStil(c, 4, k); } }, B2 = 'rgba(60,90,190,.55)';
  const top = [...U.map(u => oben(-l, u * v, u)), ...U.slice().reverse().map(u => oben(l, u * v, u))]; shape(c, rund(top, 9), shade(f, .35), { lw: 5, shW: 10 });
  if (o_knopf(A)) for (const a of [-.5, 0, .5]) for (const b of [-.66, -.22, .22, .66]) { const p = oben(a * l, b * v, b); c.beginPath(); c.ellipse(p[0], p[1] + 1, 6, 3, 0, 0, 7); c.fillStyle = col('rgba(60,90,190,.6)'); c.fill(); }
  if (Math.abs(A.s) > .02) { const L = A.s > 0 ? -l : l; seite((g, u) => g(L, u * v, u), -.06, B2); }
  if (Math.abs(A.z) > .02) { const V0 = A.z > 0 ? v : -v; seite((g, u) => { const a = g(u * l, V0, 1); return a; }, 0, B2); }
}
const o_knopf = A => A.K > .1, MF = ['#ffffff', '#fbe6ea', '#e3f0ff'];
P.reg('e2b_matratze', (c, o) => { // Laenge laeuft entlang v (Blickrichtung)
  const n = o.n || 1, L = (o.len || 780) / 2, b = (o.br || 360) / 2, d = o.dicke || 74, A = ansicht(o.dreh === undefined ? 90 : o.dreh, o.K === undefined ? .13 : o.K);
  if (o.steht) { c.rotate((o.neig === undefined ? 7 : o.neig) * rad); shape(c, rr(-b - 22, -L * 2 + 14, b * 2, L * 2 - 14, 26), shade(MF[0], -.12), { lw: 9, shW: 20 }); shape(c, rr(-b, -L * 2, b * 2, L * 2, 30), o.farbe || MF[0], { lw: 9, shW: 34 }); for (let i = 1; i < 8; i++) line(c, [[-b + 18, -L * 2 + i * L / 4], [b - 18, -L * 2 + i * L / 4]], 4, 'rgba(60,90,190,.35)'); for (const x of [-.55, 0, .55]) for (let i = 0; i < 5; i++) shape(c, ell(x * b, -L * 2 + L * (.22 + i * .39), 8), '#8fa8e8', { lw: 4, sh: false }); return; }
  for (let i = 0; i < n; i++) { c.save(); const q = i ? (rnd(i * 3 + (o.seed || 0)) - .5) * 26 : 0; c.translate(q, 0); matratzeLage(c, A, b, L, -i * d, d, o.farbe || MF[i % 3], (o.huegel || 0) * (.75 + i * .12)); c.restore(); }
});

// ---------- Handwagen ----------
const HW = { L: 210, b: 118, boden: 108, wand: 232, r: 64, achse: 138 }; B.HW = HW;
B.sitzhoehe = n => (HW.boden + 6 + (n || 0) * 56) / 400; // m ueber der Strasse
P.reg('e2b_handwagen', (c, o) => {
  const w = norm(o.dreh === undefined ? 90 : o.dreh), A = ansicht(w, o.K === undefined ? .16 : o.K), { s, z } = A, nah = s >= 0 ? -1 : 1, holz = o.farbe || '#c98644', dk = shade(holz, -.16), hin = o.teil !== 'vorn', vor = o.teil !== 'hinten', a = (o.wheel || 0) * (o.wheelGrad ? rad : 1);
  const rad_ = (d, v) => { const p0 = [d * (HW.b + 8), -HW.r, v], p1 = [d * (HW.b + 34), -HW.r, v], e = zyl(c, A, p0, p1, HW.r, HW.r, '#3b3656', { shW: 10 }); if (e.off < .08) { const m = A.V(d * (HW.b + 21), -HW.r, v); shape(c, rr(m[0] - 7, m[1] - 40, 14, 80, 5), '#e8453c', { lw: 5, sh: false }); return; }
    shape(c, ell(e.m[0], e.m[1], e.rx * .76, e.ry * .76), '#e8453c', { lw: 6, shW: 8 }); for (let i = 0; i < 8; i++) { const q = a * sgn(s) + i * Math.PI / 4; c.beginPath(); c.moveTo(e.m[0], e.m[1]); c.lineTo(e.m[0] + Math.cos(q) * e.rx * .7, e.m[1] + Math.sin(q) * e.ry * .7); strichStil(c, i % 2 ? 6 : 9, i % 2 ? 'rgba(42,20,104,.55)' : '#ffd9a0'); } shape(c, ell(e.m[0], e.m[1], 5 + 9 * e.off, 14), '#ffd23e', { lw: 6, sh: false }); };
  const deichsel = () => { const v0 = HW.L * .9, a0 = A.V(0, -HW.r - 6, v0), g = (o.deichsel === undefined ? 38 : o.deichsel) * rad, b = o.hand || A.V(0, -HW.r - 6 - Math.sin(g) * 350, v0 + Math.cos(g) * 350), k = [mix(a0[0], b[0], .5), mix(a0[1], b[1], .5) + 14], q = [A.z * 34, -A.s * 34 * A.K]; line(c, [a0, k, b], 25); line(c, [a0, k, b], 11, shade(holz, .1)); const h = Math.hypot(...q) < 16 ? [0, 16] : q; line(c, [[b[0] - h[0], b[1] - h[1]], [b[0] + h[0], b[1] + h[1]]], 29); line(c, [[b[0] - h[0], b[1] - h[1]], [b[0] + h[0], b[1] + h[1]]], 14, '#e8453c'); };
  const innen = shade(holz, -.34), wandS = (d, f = holz) => kasten(c, A, d < 0 ? [-HW.b, -HW.b + 14] : [HW.b - 14, HW.b], [-HW.wand, -HW.boden + 8], [-HW.L, HW.L], f, { bretter: 3, shW: 22, oben: shade(holz, .16) }), wandE = (e, f = dk) => kasten(c, A, [-HW.b, HW.b], [-HW.wand, -HW.boden + 8], e < 0 ? [-HW.L, -HW.L + 14] : [HW.L - 14, HW.L], f, { bretter: 3, shW: 18, oben: shade(holz, .16) });
  const achsen = [-HW.achse, HW.achse].sort((p, q) => A.t(0, p) - A.t(0, q)), ez = z >= 0 ? 1 : -1;
  if (hin) { if (z < -.1) deichsel(); for (const v of achsen) rad_(-nah, v); for (const v of achsen) { const p = A.V(-HW.b, -HW.r, v), q = A.V(HW.b, -HW.r, v); line(c, [p, q], 20); } kasten(c, A, [-HW.b, HW.b], [-HW.boden, -HW.boden + 20], [-HW.L, HW.L], dk, { oben: shade(holz, -.22) }); wandE(-ez, innen); wandS(-nah, shade(holz, -.26));
    for (let i = 0; i < (o.matratzen || 0); i++) matratzeLage(c, A, HW.b - 10 + (i > 1 ? 14 : 0), HW.L - 14 + (i > 1 ? 18 : 0), -HW.boden - i * 56, 56, MF[i % 3]); }
  if (vor) { wandE(ez); wandS(nah); for (const v of achsen) rad_(nah, v); if (z >= -.1) deichsel(); }
});
// Wagen mit Fahrgast. o: welt (wie ueberall) + blick, oder at + dreh; figur 'du', st { emo, hold, ... }, matratzen, hand = Bildpunkt der ziehenden Hand (r.handL von k.actor), wheel, prop {...}
// Die ziehende Figur vorher zeichnen, wenn sie weiter weg steht, sonst danach. Rueckgabe: { x, y, s, figur, vor(m) = Weltpunkt m Meter vor der Wagenmitte (Zugfigur: vor(1.35)) }
B.handwagen = (k, o) => {
  const t = k.wt, F = F3(), num = (v, d) => v === undefined ? d : isKf(v) ? k.wkf(v) : v, nM = o.matratzen || 0, hoehe = B.sitzhoehe(nM), sitz = { arms: 'lap', legs: 'sitfloor', ruhig: true, ...(o.st || {}) }; let P0, bl = num(o.blick, 0), wheel = o.wheel === undefined ? 0 : num(o.wheel, 0), roll = 0;
  if (o.welt !== undefined) {
    P0 = F.ortWelt(k, o.welt, t); const r = [Math.cos(bl * rad), Math.sin(bl * rad)];
    if (o.wheel === undefined && isKf(o.welt)) { let a = F.ortWelt(k, o.welt, 0); for (let i = 1; i <= 40; i++) { const b = F.ortWelt(k, o.welt, t * i / 40); wheel += (b[0] - a[0]) * r[0] + (b[1] - a[1]) * r[1]; a = b; } wheel /= HW.r / 400; const b = F.ortWelt(k, o.welt, t + .05), c = F.ortWelt(k, o.welt, t); roll = Math.min(1, Math.hypot(b[0] - c[0], b[1] - c[1]) / .05); }
    const rueck = o.rueck === undefined ? .16 : o.rueck, wk = roll * Math.sin(t * 31) * .006, G = k.p3(...P0), q = { welt: [P0[0], P0[1], P0[2] + wk], blick: bl, wheel, matratzen: nM, breit: .5, weit: 3, ...(o.prop || {}) }; if (o.hand) q.hand = [(o.hand[0] - G.x) / G.ppm * 400, (o.hand[1] - G.y) / G.ppm * 400];
    k.prop('e2b_handwagen', { ...q, teil: 'hinten', tiefe: .25 }); let fig = null; if (o.figur) fig = k.actor(o.figur, { welt: [P0[0] - r[0] * rueck, P0[1] - r[1] * rueck, P0[2] + hoehe + wk], blick: bl, tiefe: 0, ...sitz }); if (o.zwischen) o.zwischen(k);
    k.prop('e2b_handwagen', { ...q, teil: 'vorn', tiefe: -.32, schatten: 0 });
    return { x: G.x, y: G.y, s: G.ppm / 400, figur: fig, vor: m => [P0[0] + r[0] * m, P0[1] + r[1] * m, P0[2]] };
  }
  const p = k._at(o.at || [960, 940, 330], t), dr = num(o.dreh, 90), s = p.ppm / 400, A = ansicht(dr), q = { at: [p.x, p.y, p.ppm], dreh: dr, wheel, matratzen: nM, ...(o.prop || {}) }; if (o.hand) q.hand = [(o.hand[0] - p.x) / s, (o.hand[1] - p.y) / s];
  k.prop('e2b_handwagen', { ...q, teil: 'hinten', shadow: 260 }); const v = A.V(0, -hoehe * 400, -64); let fig = null; if (o.figur) fig = k.actor(o.figur, { at: [p.x, p.y, p.ppm], dx: v[0] * s, dy: v[1] * s, dreh: dr, shadow: false, ...sitz }); if (o.zwischen) o.zwischen(k); k.prop('e2b_handwagen', { ...q, teil: 'vorn' }); return { x: p.x, y: p.y, s, figur: fig };
};

// ---------- Keks ----------
const KR = 36;
function keks(c, o = {}) { const r = KR, n = Math.min(3, o.biss || 0), Bi = [[.72, -.72], [1.02, .2], [.2, -1.05]].slice(0, n).map(([x, y]) => [x * r, y * r, r * .5]);
  const pts = []; for (let i = 0; i < 80; i++) { const a = i / 80 * Math.PI * 2, rr2 = r * (1 + Math.sin(a * 11 + 1) * .014); let p = [Math.cos(a) * rr2, Math.sin(a) * rr2]; for (const [x, y, q] of Bi) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < q) { const L = Math.hypot(x, y), g = Math.atan2(p[1] - y, p[0] - x), h = q * (.9 + .1 * Math.abs(Math.sin(g * 5))); const u = [-x / L, -y / L], s = u[0] * (p[1] - y) - u[1] * (p[0] - x), k = Math.sqrt(Math.max(0, h * h - s * s)); p = [x + u[0] * k - u[1] * s, y + u[1] * k + u[0] * s]; } } pts.push(p); }
  shape(c, poly(pts), '#dd9a4c', { lw: 7, shW: 14 }); c.save(); c.beginPath(); poly(pts)(c); c.clip(); for (const [x, y, q] of [[-13, -10, 6.5], [9, -14, 5], [-2, 12, 7], [15, 9, 5.5], [-20, 9, 4.5], [2, -3, 4]]) { c.beginPath(); c.ellipse(x, y, q, q * .85, x, 0, 7); c.fillStyle = col('#5b2f16'); c.fill(); c.beginPath(); c.arc(x + 1.5, y - 1.5, q * .3, 0, 7); c.fillStyle = col('rgba(255,255,255,.35)'); c.fill(); } c.restore(); }
P.reg('e2b_keks', (c, o) => { if (!o.griff) c.translate(0, -KR); if (o.flach) c.scale(1, .3); keks(c, o); if (o.kruemel) for (let i = 0; i < 6; i++) { c.beginPath(); c.arc((rnd(i) - .5) * 110, KR - 3 - rnd(i + 5) * 5, 3 + rnd(i + 9) * 3, 0, 7); c.fillStyle = col('#b87430'); c.fill(); } });
// Teile, die am Kopf sitzen: merkt sich die Drehung aus behind und zeichnet in overHead. kopf = dieselbe Zahl wie bei der Figur
const gesicht = w => w - 14 * Math.sin(w * rad);
const amKopf = (mal, o = {}) => { const m = { w: 0 }; return { behind: (c, i) => { m.w = norm(i.dreh + (o.kopf || 0)); if (o.behind) o.behind(c, i); }, overHead: c => { c.save(); mal(c, m.w); c.restore(); if (o.overHead) o.overHead(c); } }; };
B.keksImMund = (o = {}) => amKopf((c, w) => { const a = Math.abs(w); if (a > 118) return; const q = a > 90 ? 90 * sgn(w) : w, wm = q * .72 - 12 * Math.sin(q * rad) * .55, s = Math.sin(wm * rad), y = 78 + (o.dy || 0), g = o.s || 1.25; c.translate(s * 144 + Math.sin(q * rad) * 16, y); c.scale(g * (1 - .3 * Math.abs(Math.sin(q * rad))), g);
  shape(c, ell(0, -5, 45, 15), '#5a1236', { lw: 7, sh: false }); c.save(); c.beginPath(); c.rect(-90, -8, 180, 140); c.clip(); c.translate(0, 16); keks(c, o); c.restore(); line(c, [[-30, -8], [0, -12], [30, -8]], 8); }, o);

// ---------- Laermprotokoll und Stift ----------
const einheit = (c, o, f, fn) => { c.save(); c.scale(f, f); fn(o.nah ? 1 : Math.min(2.2, .66 / f)); c.restore(); }; // zeichnet gross und skaliert; L = Linienfaktor
B.PROTOKOLL = ['23:16  Einatmen', '23:16  Ausatmen', '23:17  Einatmen', '23:17  Ausatmen', '23:18  Einatmen', '23:18  Ausatmen', '23:19  Pause', '23:19  Doch nicht'];
P.reg('e2b_protokoll', (c, o) => einheit(c, o, .3, L => { // Heft offen 2 x (210 x 300); Fusspunkt = Unterkante Mitte
  if (!o.griff) c.translate(0, -160); const BL = '#3f6fc4', et = (y = -60) => { shape(c, rr(-82, y - 46, 164, 92, 10), '#fff6dc', { lw: 5 * L, sh: false }); text(c, 'LÄRM-', 0, y - 18, 36); text(c, 'PROTOKOLL', 0, y + 20, 30, { max: 140 }); };
  if (o.zu || o.rueck) { if (o.rueck) { shape(c, rr(-216, -156, 432, 312, 16), BL, { lw: 9 * L, shW: 26 }); line(c, [[0, -150], [0, 150]], 7 * L); c.save(); c.translate(-108, 10); et(-30); c.restore(); return; } shape(c, rr(-112, -156, 228, 312, 14), '#ffffff', { lw: 7 * L, sh: false }); shape(c, rr(-118, -160, 226, 312, 14), BL, { lw: 9 * L, shW: 26 }); shape(c, rr(-118, -160, 34, 312, 12), '#e8453c', { lw: 7 * L, sh: false }); c.save(); c.translate(14, 0); et(-50); c.restore(); return; }
  shape(c, rr(-222, -152, 444, 316, 14), BL, { lw: 9 * L, sh: false }); for (const d of [-1, 1]) shape(c, k => { k.moveTo(0, -144); k.quadraticCurveTo(d * 60, -166, d * 208, -150); k.lineTo(d * 208, 146); k.quadraticCurveTo(d * 60, 130, 0, 152); k.closePath(); }, '#fffdf4', { lw: 6 * L, shW: 16 }); line(c, [[0, -142], [0, 150]], 5 * L, 'rgba(42,20,104,.55)');
  const z = o.zeilen || B.PROTOKOLL, n = o.n === undefined ? 4 : o.n; text(c, o.titel || 'Lärmprotokoll', -106, -116, 30, { max: 184 }); line(c, [[-190, -94], [-24, -94]], 4 * L, '#e8453c'); const jeS = 7;
  for (let i = 0; i < jeS; i++) for (const d of [0, 1]) line(c, [[d ? 22 : -194, -52 + i * 30 - d * 45], [d ? 194 : -22, -52 + i * 30 - d * 45]], 2.2, 'rgba(80,120,210,.35)');
  c.textAlign = 'left'; for (let i = 0; i < Math.min(z.length, Math.ceil(n)); i++) { const d = i >= jeS ? 1 : 0, u = cl(n - i), s = z[i].slice(0, Math.ceil(z[i].length * u)); text(c, s, d ? 26 : -190, (d ? -110 + (i - jeS) * 30 : -66 + i * 30), 23, { align: 'left', font: 'Baloo', f: '#2f3f8f', max: 168 }); }
}));
B.stiftOrt = (n, o = {}) => { const i = Math.max(0, Math.ceil(n) - 1), z = (o.zeilen || B.PROTOKOLL)[i] || '', d = i >= 7 ? 1 : 0, u = cl(n - i); return [((d ? 26 : -190) + Math.min(168, z.length * 11) * u) * .3, ((d ? -110 + (i - 7) * 30 : -66 + i * 30) + 8) * .3 - (o.griff ? 0 : 48)]; }; // Spitze des Stifts passend zu n, in Einheiten ab Ursprung des Hefts
P.reg('e2b_stift', (c, o) => { if (o.griff) c.translate(-34, 40); c.rotate(.7); shape(c, poly([[-7, -18], [7, -18], [0, 0]]), '#f7d9a8', { lw: 5, sh: false }); shape(c, rr(-8, -92, 16, 75, 3), o.farbe || '#ffb23e', { lw: 6, shW: 7 }); shape(c, rr(-8, -106, 16, 15, 5), '#ff8fa6', { lw: 6, sh: false }); });

// Heft oder Fernglas ruhig in beiden Haenden vor dem Bauch: k.actor('quast', { ruhig: true, dreh: 15, ...B.beide('e2b_protokoll', { rueck: 1 }) }); weit = halber Abstand der Haende in Einheiten, hoch = Lage (.3 Brust .. .6 Bauch), stift: 1 = schreibt (Figur dabei nach rechts drehen, dreh 10..45; nach links gedreht seite: 'L')
B.beide = (p, o = {}) => { const { weit = 62, hoch = .4, stift, seite = stift ? 'R' : 'L', vor = .45, ...q } = o, a = [(weit - 22) / 215, hoch, 'grip', 0, 'front', undefined, vor], b = stift ? [-.12, hoch - .12, 'grip', 0, 'front', undefined, vor + .2] : a, z = seite === 'L' ? 'R' : 'L'; return { arms: { [seite]: a, [z]: b }, hold: { [seite]: { p, griff: 1, under: true, x: (seite === 'L' ? 1 : -1) * (weit + 22), y: -8, s: 1.15, ...q }, ...(stift ? { [z]: { p: 'e2b_stift', under: true, x: -4, y: 24 } } : {}) } }; };

// ---------- Fernglas ----------
function glas(c, A, o = {}) { // Augenabstand +-54, Okulare bei v = 0, Objektive bei v = 96
  const k = o.farbe || '#4a4672', n = A.s >= 0 ? -1 : 1, rohr = d => { const vorne = A.z > 0; const a = () => zyl(c, A, [d * 54, 0, -6], [d * 54, 0, 34], 30, 34, '#2c2946', { kappe: '#1a1636' }), b = () => { const e = zyl(c, A, [d * 57, 0, 30], [d * 57, 0, 112], 38, 50, k, { shW: 18 }); if (A.z > 0) { shape(c, ell(e.m[0], e.m[1], Math.max(5, e.rx * .8), e.ry * .8, e.w), o.linse || '#7fd0ff', { lw: 6, sh: false }); if (e.off > .3) { c.save(); c.beginPath(); c.ellipse(e.m[0], e.m[1], e.rx * .78, e.ry * .78, e.w, 0, 7); c.clip(); if (o.bild) o.bild(c, e, d); c.fillStyle = col('rgba(255,255,255,.55)'); c.beginPath(); c.ellipse(e.m[0] - e.rx * .3, e.m[1] - e.ry * .34, e.rx * .3, e.ry * .16, -.6, 0, 7); c.fill(); c.restore(); } if (o.glanz) stern(c, e.m[0] + 8, e.m[1] - 8, 78 * o.glanz, o.glanz, .2); } }; if (vorne) { a(); b(); } else { b(); a(); } };
  rohr(-n); { const p = A.V(-34, -4, 44), q = A.V(34, -4, 44); line(c, [p, q], 34); line(c, [p, q], 19, k); const m = A.V(0, -14, 54); shape(c, ell(m[0], m[1], 8 + 8 * Math.abs(A.z), 13), '#ffd23e', { lw: 6, sh: false }); } rohr(n);
}
P.reg('e2b_fernglas', (c, o) => { if (!o.griff) c.translate(0, -30); c.scale(.58, .58); if (o.riemen) { const r = o.riemen === 1 ? 170 : o.riemen; line(c, [[-60, -6], [0, -r * 2], [60, -6]], 15); line(c, [[-60, -6], [0, -r * 2], [60, -6]], 6, '#c98a3a'); } glas(c, ansicht(o.dreh === undefined ? 90 : o.dreh, .16), o); });
B.fernglasAugen = (o = {}) => amKopf((c, w) => { if (Math.abs(w) > 125) return; const g = gesicht(w), A = ansicht(g, 0), p = A.V(0, 0, 118); c.translate(p[0], p[1] + 4 + (o.dy || 0)); glas(c, A, o); }, o);

// ---------- Thermoskanne, Deckel, Becher ----------
function becher(c, y0, y1, b0, b1, o = {}) { const g = metall(c, -b0, b0); shape(c, k => { k.moveTo(-b0, y0); k.lineTo(-b1, y1 - 4); k.quadraticCurveTo(0, y1 + 8, b1, y1 - 4); k.lineTo(b0, y0); k.closePath(); }, g, { lw: 7, sh: false }); }
P.reg('e2b_thermoskanne', (c, o, t) => { // 64 breit, zu 196 hoch (etwa 0,5 m, bewusst gross)
  if (o.griff) c.translate(0, 78); const n = o.becher === undefined ? 2 : o.becher, g = metall(c, -33, 33), b = o.band || '#e8453c';
  shape(c, k => { k.moveTo(-33, -8); k.quadraticCurveTo(0, 8, 33, -8); k.lineTo(33, -118); k.quadraticCurveTo(32, -136, 23, -142); k.lineTo(-23, -142); k.quadraticCurveTo(-32, -136, -33, -118); k.closePath(); }, g, { lw: 8, sh: false });
  shape(c, k => { k.moveTo(-33, -30); k.quadraticCurveTo(0, -18, 33, -30); k.lineTo(33, -14); k.quadraticCurveTo(0, -2, -33, -14); k.closePath(); }, b, { lw: 6, shW: 8 }); c.beginPath(); c.moveTo(-32, -116); c.quadraticCurveTo(0, -106, 32, -116); strichStil(c, 4, 'rgba(42,20,104,.45)');
  if (o.offen) { shape(c, rr(-21, -158, 42, 20, 5), '#5a6488', { lw: 7, sh: false }); shape(c, ell(0, -158, 21, 7), '#3a1f1a', { lw: 6, sh: false }); if (o.dampf !== 0) { c.save(); c.translate(0, -176); P.draw(c, 'steam', {}, t); c.restore(); } }
  else { shape(c, rr(-22, -154, 44, 16, 5), '#3b3f55', { lw: 7, sh: false }); if (n >= 1) becher(c, -146, -178, 31, 27); if (n >= 2) { becher(c, -166, -200, 34, 28); } if (n) { const y = n > 1 ? -200 : -178, w = n > 1 ? 28 : 27; shape(c, ell(0, y + 4 - 4, w, 6), '#e9eef8', { lw: 6, sh: false }); } else shape(c, ell(0, -155, 22, 7), '#4a5070', { lw: 6, sh: false }); }
  const gl = o.glanz === undefined ? Math.max(0, Math.sin(t * 1.3 + 1) - .86) * 6 : o.glanz; stern(c, -14, -96, 20 + 34 * gl, Math.min(1, gl), .12);
});
P.reg('e2b_becher', (c, o, t) => { if (o.griff) c.translate(0, 26); becher(c, -52, 0, 28, 21); shape(c, ell(0, -52, 28, 9), '#7a84a4', { lw: 6, sh: false }); const inh = o.inhalt === undefined ? '#7a4526' : o.inhalt; if (inh) shape(c, ell(0, -49, 22, 6), inh, { lw: 0, sh: false }); if (o.benutzt) { c.save(); c.beginPath(); c.ellipse(0, -52, 25, 7, 0, 0, 7); c.clip(); c.fillStyle = col('#5b2f16'); c.beginPath(); c.ellipse(0, -44, 21, 7, 0, 0, 7); c.fill(); c.restore(); c.beginPath(); c.moveTo(11, -45); c.lineTo(11, -27); strichStil(c, 6, '#6b3b22'); c.beginPath(); c.moveTo(2, -44); c.lineTo(3, -37); strichStil(c, 6, '#6b3b22'); } if (o.dampf) { c.save(); c.translate(0, -62); c.scale(.8, .8); P.draw(c, 'steam', {}, t); c.restore(); } });
P.reg('e2b_deckel', (c, o) => { // liegt umgedreht, Blick schraeg hinein; 150 breit
  const n = o.becher === undefined ? 2 : o.becher; shape(c, k => { k.moveTo(-76, -46); k.lineTo(-64, -10); k.quadraticCurveTo(0, 18, 64, -10); k.lineTo(76, -46); k.closePath(); }, metall(c, -76, 76), { lw: 8, sh: false }); shape(c, ell(0, -46, 76, 27), '#8c96b4', { lw: 7, sh: false }); shape(c, ell(0, -42, 62, 20), '#4c5478', { lw: 0, sh: false });
  for (let i = 0; i < n; i++) { c.save(); c.translate(i ? 30 : -30, -36 + i * 5); c.scale(.96, .96); P.draw(c, 'e2b_becher', { inhalt: 0, benutzt: o.benutzt && i === 1 }); c.restore(); } if (n === 1) shape(c, ell(30, -40, 22, 7), '#39405f', { lw: 0, sh: false });
  c.save(); c.beginPath(); c.rect(-90, -42, 180, 80); c.clip(); shape(c, k => { k.moveTo(-76, -46); k.quadraticCurveTo(-70, -19, 0, -19); k.quadraticCurveTo(70, -19, 76, -46); k.lineTo(64, -10); k.quadraticCurveTo(0, 18, -64, -10); k.closePath(); }, metall(c, -76, 76), { lw: 8, sh: false }); c.restore(); });

// ---------- Reiher ----------
P.reg('e2b_reiher', (c, o, t) => { // etwa 1 m hoch, Fusspunkt des Standbeins; atmet kaum, sonst nichts
  const w = o.dreh === undefined ? 90 : norm(o.dreh); if (w < 0) c.scale(-1, 1); const T = o.still ? 0 : t, br = Math.sin(T * 1.1) * 1.6, ruck = o.kopf === undefined ? 0 : o.kopf, kn = (() => { const p = (T + 2) % 9.4; return p < .3 ? p / .3 : p < 2.6 ? 1 : p < 2.9 ? (2.9 - p) / .3 : 0; })() * 2.6 + ruck, G = '#93a5c4', H = '#eef2fb', S = '#38406a', BE = '#e59a3c';
  if (o.wasser) for (let i = 0; i < 3; i++) { const u = (T * .22 + i / 3) % 1; c.beginPath(); c.ellipse(4, 0, 22 + u * 90, 5 + u * 17, 0, 0, 7); c.globalAlpha = (1 - u) * .7; strichStil(c, 5, '#ffffff'); c.globalAlpha = 1; }
  const bein = p => { line(c, p, 17); line(c, p, 8, BE); }; { const p = [[-6, -176], [38, -128], [-14, -112]]; c.beginPath(); c.moveTo(...p[0]); c.lineTo(...p[1]); c.lineTo(...p[2]); strichStil(c, 17, INK); c.beginPath(); c.moveTo(...p[0]); c.lineTo(...p[1]); c.lineTo(...p[2]); strichStil(c, 8, BE); line(c, [[-14, -112], [-34, -102]], 12); line(c, [[-14, -112], [-34, -102]], 4, BE); }
  bein([[6, -180], [4, -92]]); bein([[4, -92], [4, -4]]); shape(c, ell(4, -92, 9, 11), BE, { lw: 6, sh: false }); if (!o.wasser) for (const [x, y] of [[36, 0], [24, 5], [-20, 0]]) { line(c, [[4, -4], [x, y - 3]], 14); line(c, [[4, -4], [x, y - 3]], 6, BE); }
  c.translate(0, br); const hals = [[46, -236], [84, -262], [74, -306], [44, -340], [56, -384]]; band(c, hals, 30, H); c.beginPath(); smooth([[56, -238], [92, -262], [84, -304], [56, -338]], false)(c); c.setLineDash([10, 13]); c.lineCap = 'butt'; c.lineWidth = 6; c.strokeStyle = col(S); c.stroke(); c.setLineDash([]);
  shape(c, smooth([[-126, -170], [-84, -224], [-20, -262], [44, -262], [72, -232], [52, -190], [0, -164], [-60, -162]]), G, { shW: 30 }); shape(c, smooth([[-138, -160], [-96, -210], [-30, -244], [30, -238], [26, -204], [-30, -178], [-90, -162]]), shade(G, -.14), { lw: 8, shW: 18 }); for (const p of [[[-122, -166], [-70, -186], [-24, -212]], [[-104, -160], [-52, -174], [4, -196]]]) line(c, p, 6, 'rgba(42,20,104,.55)'); shape(c, smooth([[-138, -160], [-104, -194], [-84, -186], [-100, -164]]), S, { lw: 7, sh: false });
  for (const [x, y] of [[62, -214], [52, -196], [70, -226]]) line(c, [[x - 8, y - 14], [x, y + 26]], 6, H);
  c.save(); c.translate(56, -386); c.rotate(kn * rad); const bz = o.still ? 0 : blinzel(t, 2, 4.4), auge = (x, y, r) => { shape(c, ell(x, y, r, r), '#ffd23e', { lw: 5.5, sh: false }); c.beginPath(); c.arc(x + (o.schau ? 0 : 2), y + 1, r * .42, 0, 7); c.fillStyle = col('#1e1038'); c.fill(); const li = Math.max(.42, bz); c.save(); c.beginPath(); c.ellipse(x, y, r, r, 0, 0, 7); c.clip(); c.fillStyle = col('#c3cde2'); c.fillRect(x - r - 2, y - r - 2, r * 2 + 4, 2 + li * r * 2.1); c.restore(); const ly = y - r + li * r * 2.1; line(c, [[x - r, ly], [x + r, ly]], 5.5); };
  if (o.schau) { band(c, [[-8, -16], [-34, -20], [-58, -8]], 6, S, { sh: false }); shape(c, ell(0, -8, 33, 29), H, { lw: 8, shW: 14 }); shape(c, smooth([[-32, -14], [-20, -37], [0, -26], [20, -37], [32, -14], [16, -20], [0, -12], [-16, -20]]), S, { lw: 5, sh: false }); auge(-17, -8, 9.5); auge(17, -8, 9.5); shape(c, poly([[-11, 2], [11, 2], [2, 62], [-2, 62]]), '#ffb23e', { lw: 7, shW: 8 }); line(c, [[0, 8], [0, 50]], 4, 'rgba(42,20,104,.5)'); }
  else { band(c, [[-6, -18], [-44, -20], [-78, -4]], 7, S, { sh: false }); shape(c, poly([[22, -19], [138, 6], [22, 9]]), '#ffb23e', { lw: 7, shW: 10 }); line(c, [[26, -3], [122, 5]], 4.5, 'rgba(42,20,104,.65)'); shape(c, smooth([[-28, -6], [-14, -28], [16, -28], [34, -12], [30, 8], [6, 16], [-18, 12]]), H, { lw: 8, shW: 14 }); shape(c, smooth([[-28, -10], [-14, -29], [14, -29], [22, -20], [-2, -16], [-20, -4]]), S, { lw: 5, sh: false }); auge(13, -6, 10); }
  c.restore();
});

// ---------- Startfahne ----------
P.reg('e2b_startfahne', (c, o, t) => { // Fusspunkt = unteres Ende des Stocks (300 lang); griff: Hand 50 ueber dem Ende
  if (o.griff) c.translate(0, 50); const a = o.weht === undefined ? 1 : o.weht, f = o.farbe || '#e8453c', W = i => Math.sin(t * 7 - i * 1.15) * 13 * a * i / 3; line(c, [[0, 0], [0, -300]], 19); line(c, [[0, 0], [0, -300]], 8, '#e2b071');
  const n = 8, X = i => 4 + i * 23 * (1 - .06 * a), O = [], U = []; for (let i = 0; i <= n; i++) { O.push([X(i), -292 + W(i) + i * i * .5 * (1 - a)]); U.push([X(i) - (1 - a) * i * 3, -172 + W(i) + i * i * .6 * (1 - a)]); } const pf = poly([...O, ...U.slice().reverse()]); shape(c, pf, o.kariert ? '#ffffff' : f, { lw: 0, shW: 18 });
  if (o.kariert) { c.save(); c.beginPath(); pf(c); c.clip(); for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) { const q = u => [mix(O[i][0], U[i][0], u), mix(O[i][1], U[i][1], u)], r = u => [mix(O[i + 1][0], U[i + 1][0], u), mix(O[i + 1][1], U[i + 1][1], u)]; c.beginPath(); poly([q(j / 5), r(j / 5), r((j + 1) / 5), q((j + 1) / 5)])(c); c.fillStyle = col('#2b2947'); c.fill(); } c.restore(); }
  c.beginPath(); pf(c); c.lineJoin = 'round'; c.lineWidth = 8 * Look.strich; c.strokeStyle = col(INK); c.stroke(); shape(c, ell(0, -304, 10), '#ffd23e', { lw: 6, sh: false }); });

// ---------- Taschenlampe ----------
P.reg('e2b_lichtkegel', (c, o, t) => { const L = o.len || 1500, w = (o.oeffnung || 26) / 2 * rad, fl = 1 - (o.flacker || 0) * Math.max(0, Math.sin(t * 31) * Math.sin(t * 13)); for (const [k, a] of [[1, .26], [.72, .24], [.42, .22]]) { const g = c.createRadialGradient(0, 0, 10, 0, 0, L); g.addColorStop(0, `rgba(255,244,190,${a * 1.7 * fl * (o.staerke || 1)})`); g.addColorStop(.5, `rgba(255,240,170,${a * .75 * fl * (o.staerke || 1)})`); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -16 * k); c.arc(0, 0, L, -w * k, w * k); c.lineTo(0, 16 * k); c.closePath(); c.fill(); } });
P.reg('e2b_taschenlampe', (c, o, t) => { if (!o.griff) c.translate(56, -22); if (o.an) { c.save(); c.translate(64, 0); P.draw(c, 'e2b_lichtkegel', o, t); c.restore(); } shape(c, rr(-56, -15, 86, 30, 9), o.farbe || '#e8453c', { lw: 7, shW: 12 }); for (let i = 0; i < 3; i++) line(c, [[-44 + i * 11, -8], [-44 + i * 11, 8]], 4, 'rgba(42,20,104,.5)'); shape(c, rr(-4, -20, 20, 9, 4), '#ffd23e', { lw: 5, sh: false }); shape(c, poly([[26, -15], [58, -25], [58, 25], [26, 15]]), '#3b3f55', { lw: 7, shW: 10 }); shape(c, ell(60, 0, 8, 24), o.an ? '#fff7cf' : '#a9c8e0', { lw: 6, sh: false }); });

// ---------- Auftragszettel ----------
P.reg('e2b_schild', (c, o) => { const pf = o.pfahl; if (pf) { line(c, [[0, 0], [0, -330]], 26); line(c, [[0, 0], [0, -330]], 13, '#c98644'); c.translate(0, -250); } einheit(c, o, .34, L => { // Zettel 300 x 380; Fusspunkt = Unterkante Mitte
  if (!o.griff) c.translate(0, -195); const n = 9, u = Array.from({ length: n + 1 }, (_, i) => [150 - i * 300 / n, 184 + (i % 2 ? 9 : -3)]); shape(c, poly([[-150, -190], [150, -190], ...u]), o.farbe || '#fff3b8', { lw: 9 * L, shW: 26 }); shape(c, rr(-150, -190, 300, 74, 4), o.kopfC || '#e8453c', { lw: 7 * L, sh: false }); text(c, o.titel || 'AUFTRAG', 0, -150, 52, { f: '#ffffff', max: 270 });
  const z = o.zeilen || ['Katze Mimi', 'einmal rufen', '120 Dezibel']; z.forEach((s, i) => text(c, s, -124, -78 + i * 48, 36, { align: 'left', font: 'Baloo', max: 250 })); if (o.preis !== 0) { line(c, [[-124, 74], [124, 74]], 4 * L, 'rgba(42,20,104,.5)'); text(c, o.preis || '20 €', 120, 122, 62, { align: 'right', f: '#2a8a5a' }); }
  if (o.erledigt) { c.save(); c.translate(-10, 10); c.rotate(-.22); c.beginPath(); rr(-138, -40, 276, 80, 12)(c); strichStil(c, 9, '#2a8a5a'); text(c, 'ERLEDIGT', 0, 2, 56, { f: '#2a8a5a', max: 250 }); c.restore(); } shape(c, ell(0, -188, 13), '#4db4ff', { lw: 5 * L, sh: false }); }); });

// ---------- Handy ----------
P.reg('e2b_handy', (c, o, t) => einheit(c, o, .3, L => { // 180 x 340; Fusspunkt = Unterkante Mitte
  if (!o.griff) c.translate(0, -170); const br = o.brumm === undefined ? 0 : +o.brumm, z = br * Math.sin(t * 92); c.save(); c.translate(z * 5, 0); c.rotate(z * .035); shape(c, rr(-92, -170, 184, 340, 30), '#2f2c50', { lw: 9 * L, shW: 16 });
  if (o.rueck) { shape(c, rr(-74, -150, 66, 76, 18), '#4a4672', { lw: 6 * L, sh: false }); for (const y of [-130, -96]) shape(c, ell(-41, y, 12), '#8fd0ff', { lw: 5 * L, sh: false }); c.restore(); }
  else { const g = c.createLinearGradient(0, -150, 0, 150); if (o.aus) { g.addColorStop(0, col('#27304f')); g.addColorStop(1, col('#151a33')); } else { g.addColorStop(0, col('#5a7cf0')); g.addColorStop(1, col('#a067e0')); } shape(c, rr(-78, -152, 156, 304, 18), g, { lw: 6 * L, sh: false });
    if (!o.aus) { text(c, o.uhr || '10:24', 0, -108, 44, { f: '#ffffff' }); const y = -62; for (const i of [2, 1]) shape(c, rr(-66 + i * 6, y + i * 11, 132 - i * 12, 94, 14), i === 2 ? '#c9d0f2' : '#e6eafc', { lw: 5 * L, sh: false }); shape(c, rr(-68, y, 136, 94, 14), '#ffffff', { lw: 6 * L, sh: false }); const s = (o.text || '3 neue Aufträge').split(' '), za = /^\d+$/.test(s[0]) ? s.shift() : null; if (za) { shape(c, ell(-38, y + 47, 24), '#e8453c', { lw: 5 * L, sh: false }); text(c, za, -38, y + 49, 36, { f: '#ffffff' }); } const m = Math.ceil(s.length / 2), zl = s.length > 1 ? [s.slice(0, m).join(' '), s.slice(m).join(' ')] : s; c.font = '26px Lilita'; const gr = 26 * Math.min(1, (za ? 66 : 108) / Math.max(...zl.map(q => c.measureText(q).width))); zl.forEach((q, i) => text(c, q, za ? -8 : -54, y + (zl.length > 1 ? 34 + i * 27 : 47), gr, { align: 'left' })); for (const x of [-1, 0, 1]) shape(c, rr(x * 44 - 15, 104, 30, 30, 8), ['#ffd23e', '#7ee08a', '#ff8fb1'][x + 1], { lw: 4 * L, sh: false }); }
    c.restore(); }
  if (br > .05) for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { c.globalAlpha = br * (.8 + .2 * Math.sin(t * 40 + i)); c.beginPath(); c.arc(d * (60 + i * 34), 0, 74, d > 0 ? -.55 : Math.PI - .55, d > 0 ? .55 : Math.PI + .55); strichStil(c, 13, INK); c.beginPath(); c.arc(d * (60 + i * 34), 0, 74, d > 0 ? -.55 : Math.PI - .55, d > 0 ? .55 : Math.PI + .55); strichStil(c, 5, '#ffffff'); c.globalAlpha = 1; }
}));

// ---------- Scherben ----------
P.reg('e2b_scherben', (c, o) => { const n = o.n || 14, b = (o.breit || 420) / 2, sd = o.seed || 0, u = o.flug === undefined ? 1 : cl(o.flug); const L = Array.from({ length: n }, (_, i) => i).sort((p, q) => rnd(p + sd * 31 + 60) - rnd(q + sd * 31 + 60)); for (const i of L) { const r = j => rnd(i * 7 + j + sd * 31), x = (r(0) * 2 - 1) * b * (.15 + .85 * u), y = (rnd(i + sd * 31 + 60) - .6) * (o.tief || 46), h = u < 1 ? -(o.hoehe || 420) * (1 - u) * (.5 + r(5) * .8) - Math.sin(u * Math.PI) * 60 : 0, g = 13 + r(1) * 27, a0 = r(2) * 6.28 + (1 - u) * 9 * (r(6) - .5), m = u < 1 ? .9 : .42, p = [0, 1, 2].map(j => { const a = a0 + j * 2.09 + (r(3 + j) - .5) * .9; return [x + Math.cos(a) * g, y + h + Math.sin(a) * g * m]; }); shape(c, poly(p), i % 4 ? 'rgba(196,236,250,.86)' : 'rgba(150,212,240,.9)', { lw: 5, sh: false }); line(c, [[mix(p[0][0], p[1][0], .3), mix(p[0][1], p[1][1], .3) + 2], [mix(p[0][0], p[2][0], .5), mix(p[0][1], p[2][1], .5)]], 3.5, '#ffffff'); if (i % 5 === 0) stern(c, p[0][0], p[0][1] - 3, 13, .9); } });

// ---------- Feuerwehrschlauch ----------
P.reg('e2b_feuerwehrschlauch', (c, o, t) => { const f = o.farbe || '#e8e2d4', st = '#e8453c', sp = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); if (o.strahl) { const S = 620 * o.strahl; for (const [w, k] of [[46, '#8fd6ff'], [22, '#ffffff']]) { c.beginPath(); c.moveTo(60, -7); c.quadraticCurveTo(S * .55, -w * .5, S, S * .1 - w); c.lineTo(S * .96, S * .1 + w); c.quadraticCurveTo(S * .5, w * .4, 60, 7); c.closePath(); c.globalAlpha = .85; c.fillStyle = col(k); c.fill(); c.globalAlpha = 1; } for (let i = 0; i < 12; i++) { const u = (t * 1.6 + i / 12) % 1; shape(c, ell(60 + u * S * 1.05, u * u * S * .1 + (rnd(i) - .5) * u * 130, 6 + rnd(i + 3) * 7), '#bfe8ff', { lw: 5, sh: false }); } } shape(c, rr(-10, -17, 30, 34, 6), '#c9a13a', { lw: 7, sh: false }); shape(c, poly([[18, -13], [62, -8], [62, 8], [18, 13]]), '#ffd23e', { lw: 7, shW: 8 }); c.restore(); };
  if (o.rolle) { const y = -92; shape(c, ell(0, y, 92), f, { lw: 8, shW: 24 }); for (let r = 76; r > 20; r -= 17) { c.beginPath(); c.arc(0, y, r, 0, 7); strichStil(c, 5, 'rgba(42,20,104,.6)'); c.beginPath(); c.arc(0, y, r + 8, 0, 7); strichStil(c, 3, st); } shape(c, ell(0, y, 19), '#8b93ad', { lw: 7, sh: false }); band(c, [[20, -10], [70, -12], [118, -12]], 22, f); sp(124, -12, 0); return; }
  const p = o.pfad || [[-460, -14], [-300, -34], [-190, -12], [-60, -36], [40, -16], [170, -30], [280, -16]]; band(c, p, 24, f); c.beginPath(); smooth(p, false)(c); strichStil(c, 4, st); if (o.spitze !== 0) { const a = p[p.length - 2], b = p[p.length - 1], g = o.winkel === undefined ? Math.atan2(b[1] - a[1], b[0] - a[0]) : o.winkel * rad; sp(b[0], b[1], g); } });

// ---------- Schall (PLATZHALTER) ----------
// Bei 0 dB nichts. Unter 120 kleine Ringe um die Quelle, ab 120 mehrere dicke Ringe, die ueber das ganze Bild laufen.
B.schallFarbe = db => db < 40 ? '#8fd6ff' : db < 70 ? '#7ee08a' : db < 100 ? '#ffd23e' : db < 120 ? '#ff9a2e' : db < 160 ? '#ff4d4d' : '#d63bb0';
B.schall = (k, o) => {
  const db = o.db === undefined ? 60 : o.db, u0 = k.t - (o.t0 || 0); if (db <= 0) return; const gross = db >= 120, n = o.n || (gross ? 3 + Math.floor((db - 120) / 25) : 1 + Math.floor(db / 45)), ab = gross ? .15 : .13, leb = gross ? .95 : .55 + db / 400, dur = o.dur === undefined ? n * ab + leb : o.dur; if (u0 < 0 || u0 > dur) return;
  const q = o.welt ? k.p3(...o.welt) : o, rm = o.r || (gross ? 2300 : 90 + db * 4.2), dick = gross ? 26 + (db - 120) * .5 : 4 + db * .13, f = o.farbe || B.schallFarbe(db), ri = o.richtung, w = (o.oeffnung || 95) / 2 * rad, a0 = ri === undefined ? 0 : ri * rad - w, a1 = ri === undefined ? Math.PI * 2 : ri * rad + w, zahl = Math.max(n, Math.ceil((dur - leb) / ab) + 1);
  k.draw(c => { c.lineCap = 'round'; for (let i = 0; i < zahl; i++) { const v = (u0 - i * ab * (zahl > n ? 1.6 : 1)) / leb; if (v <= 0 || v >= 1) continue; const r = 24 + (rm - 24) * (gross ? v : 1 - (1 - v) ** 2), al = (gross ? Math.min(1, (1 - v) * 3) : 1 - v) * (1 - i * .08), d = dick * (gross ? .45 + v : 1 - v * .4); c.globalAlpha = Math.max(0, al); c.strokeStyle = INK; c.lineWidth = d + (gross ? 12 : 7); c.beginPath(); c.arc(q.x, q.y, r, a0, a1); c.stroke(); c.strokeStyle = f; c.lineWidth = d; c.beginPath(); c.arc(q.x, q.y, r, a0, a1); c.stroke(); if (gross) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = d * .22; c.beginPath(); c.arc(q.x, q.y, r - d * .22, a0, a1); c.stroke(); } } c.globalAlpha = 1; }, true);
};

// ---------- Menschenmenge ----------
B.WER = Array.from({ length: 24 }, (_, i) => 'm' + (i + 1));
const STOFF = ['#ff8a5a', '#4db4ff', '#7ee08a', '#ffd23e', '#c58bff', '#ff9ec2', '#6fd0c4', '#f2f2f2', '#e8553c', '#3f7fd1', '#b8a2e0', '#f2b35a'], HOSE = ['#31406e', '#5a4b6e', '#6b5a4b', '#3f6b5a', '#7a3f5a', '#4a5a8f'], HAAR = ['#5a3320', '#2f2350', '#c9702b', '#e0b04a', '#8a4a26', '#b9bdd0', '#a8442f'];
B.kleid = i => ({ top: STOFF[(i * 5 + 3) % STOFF.length], top2: i % 3 ? '#ffffff' : '#ffe9a8', pants: HOSE[(i * 7 + 1) % HOSE.length], hairC: HAAR[(i * 3 + 2) % HAAR.length], pattern: [undefined, 'stripes', 'dots', 'plaid', undefined, 'band'][(i * 5 + 2) % 6], seed: 90 + i * 3 }); // andere Kleidung fuer dieselbe Figur
// Schlafanzug fuer die Nachbarn am Morgen: sp: B.schlafanzug(i)
B.schlafanzug = i => { const f = ['#bcd3f0', '#f6c9d6', '#cfe8c8', '#f7e3ae', '#d9ccf2', '#f4cfae'][i % 6], g = ['#7f9fd0', '#e08aa4', '#7fbf8a', '#d8ae4a', '#9a82d0', '#d08a5a'][i % 6]; return { outfit: 'shirt', pattern: i % 3 === 1 ? 'dots' : 'stripes', top: f, top2: g, pants: f, hat: undefined, glasses: undefined, bags: 1, shoes: ['#ff9ec2', '#7a4a2b', '#6fd0c4'][i % 3], seed: 90 + i * 3 }; };
// Liste mit n Plaetzen: x0..x1 (m), y0 = vorderste Reihe, jede weitere Reihe `tief` m dahinter und versetzt; zu/blick, sp(i), st(i)
B.reihen = ({ n = 40, x0 = -4, x1 = 4, y0 = 0, tief = .75, jeReihe, seed = 1, sp, st, zu, blick, frei }) => { const J = jeReihe || Math.max(1, Math.round((x1 - x0) / .72)), L = []; for (let i = 0, p = 0; i < n && p < n * 4; p++) { const r = Math.floor(p / J), s = p % J, x = x0 + (x1 - x0) * (s + .5 + (r % 2 ? .25 : -.25)) / J + (rnd(p + seed * 17) - .5) * .2, y = y0 + r * tief + (rnd(p + seed * 29) - .5) * tief * .45; if (frei && frei(x, y)) continue; const e = { wer: B.WER[(i * 7 + seed) % 24], welt: [x, y], i }; if (zu !== undefined) e.zu = zu; if (blick !== undefined) e.blick = blick; e.sp = sp ? sp(i) : i >= 24 ? B.kleid(i) : undefined; if (st) Object.assign(e, st(i)); L.push(e); i++; } return L; };
// menge(k, liste, o): liste = [{ wer: 'm4', welt: [x, y] | Keyframes, zu | blick | dreh, emo, arms, legs, sp, ... alles was k.actor kennt }] oder kurz ['m4', x, y, zusatz].
// o.st = fuer alle, o.leben 0..1 (kleines Wiegen), o.fein = 1 volle Schatten fuer alle. Weit entfernte Figuren (unter o.klein = 170 px je Meter) bekommen nur einen einfachen Bodenschatten.
// o.zwischen = [{ y, mal(k) }] zeichnet Hauptfiguren an der richtigen Stelle der Tiefe mit: { welt: [x, y], mal: k => k.actor(...) }. Rueckgabe: Liste der k.actor-Ergebnisse, Reihenfolge wie liste
const ERSATZ = () => { try { return require('../../ep01-ein-bein/cast.js'); } catch (e) { return {}; } };
const tiefe = (k, w) => { const F = F3(), p = F.ortWelt(k, w, k.wt), a = F.projekt(k.q3.kam, p), h = F.projekt(k.q3.kam, [p[0], p[1], p[2] + 1.8]); return { p, a, h, weg: Math.max(a.y, h.y) < -30 || Math.min(a.y, h.y) > 1110 || a.x < -a.ppm * 1.1 || a.x > 1920 + a.ppm * 1.1 || a.z < .3 }; };
const bodenschatten = (k, p, a, r) => { const F = F3(), K = k.q3.kam, q = F.projekt(K, [p[0], p[1] - r, p[2]]), h = F.projekt(K, [p[0], p[1] + r, p[2]]), ry = Math.max(2, Math.abs(q.y - h.y) / 2), rx = r * a.ppm; k.draw(c => { c.translate(a.x, a.y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx * 1.35); g.addColorStop(0, 'rgba(30,16,60,.6)'); g.addColorStop(.55, 'rgba(30,16,60,.36)'); g.addColorStop(1, 'rgba(30,16,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx * 1.35, 0, 7); c.fill(); }); };
B.menge = (k, liste, o = {}) => {
  const cast = k.E.cast, aus = [], L = liste.map((e, i) => { const q = Array.isArray(e) ? { wer: e[0], welt: [e[1], e[2]], ...(e[3] || {}) } : { ...e }; return { q, i, T: tiefe(k, q.welt) }; }).concat((o.zwischen || []).map(z => ({ z, T: tiefe(k, z.welt) }))).sort((a, b) => b.T.a.z - a.T.a.z);
  for (const e of L) { if (e.z) { e.z.mal(k); continue; } if (e.T.weg) continue; const { wer, i: _, ...q } = e.q, i = e.i, le = o.leben === undefined ? .5 : o.leben, weit = !o.fein && e.T.a.ppm < (o.klein || 170), st = { ruhig: true, phase: i * 1.37, ...(o.st || {}), ...q }; let sp = st.sp; if (!cast[wer]) sp = { ...(ERSATZ()[wer] || ERSATZ().m4), ...(sp || {}) }; if (sp) st.sp = sp; if (st.tilt === undefined && le) st.tilt = Math.sin(k.wt * .8 + i * 2.1) * 2.2 * le;
    if (weit) { bodenschatten(k, e.T.p, e.T.a, .27); st.schatten = 0; st.shadow = false; } aus[i] = k.actor(wer, st); }
  return aus;
};
B.katzen = (k, liste, o = {}) => { const L = liste.map((q, i) => ({ q, i, T: tiefe(k, q.welt) })).filter(e => !e.T.weg).sort((a, b) => b.T.a.z - a.T.a.z); for (const { q, i, T } of L) { const g = o.fein || T.a.ppm > (o.klein || 260); if (!g) bodenschatten(k, T.p, T.a, .15); k.prop('e2b_katze', { fell: (i * 5 + 2) % B.FELLE.length, seed: i * 1.31 + 1, s: .86 + rnd(i) * .28, breit: .2, ...(o.st || {}), ...q, schatten: g ? (q.schatten === undefined ? 1 : q.schatten) : 0 }); } };
B.init = () => B; // damit auch das Muster aus _markt3 (init({...})) geht
Object.assign(B, { ansicht, kasten, zyl, band, stern, metall, blinzel, rnd });
module.exports = B;
