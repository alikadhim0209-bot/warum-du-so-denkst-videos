// =====================================================================================================
// Gemeinsame Teile fuer Kapitel 14-24:  const D = require('./_d_teile'); D.init(tools);   (mehrfach erlaubt)
// Alle Figurenhelfer liefern Optionen fuer k.actor. blick = Weltrichtung in Grad, zu = [x, y] Weltpunkt, dreh = zur Kamera.
// Zahlenwerte duerfen Keyframes sein: [[t, wert], ...]. Bei Requisiten rechnet k.prop das um.
//
// LIEGEN  D.liegend(k, { welt:[0,1.75], blick:-40, kopfzu:[-.6,.4], licht:D.nacht.licht })      Bodenschatten + Figur
//         k.actor('petersen', D.liegt(k, { welt:[0,1.75], blick:-40 }))                          nur die Figur
//   welt = Gesaess am Boden, blick = Richtung der Beine. flach 0..1 (Fernblick), auf (Rumpf in Grad, 46), knie 0..1,
//   heil 'F'|'N' (gesundes Bein fern/nah), fuss [x,y,z] Weltziel des gesunden Fusses, schub in Metern (2 cm = .02),
//   arme { N|F|L|R: Rig-Arm oder { welt:[x,y,z], hand } }, kopfneig, kopf (Grad) oder kopfzu [x,y], look, emo ('neutral')
//   Stuhl schieben: D.liegend(k, { welt:[0,1.75], blick:-40, fuss:[.7,1.2,.1], schub:[[1,0],[1.6,.02]] })
// KNIEN   k.actor('du14nacht', D.kniet(k, { welt:[1,1.5], zu:[0,1.7] }))      hocke:'fersen' = beide Knie, sonst ein Knie;
//         auf (Rumpf, 99), bar:false = mit Schuhen, arme, kopfzu, kopfneig wie oben
// SCHLAF  k.actor('du14nacht', D.schlafgang(k, { welt:[[0,-2,0],[4,1,0,'lin']], blick:0 }))      bar:false = mit Schuhen;
//         ohne Weg: freq = Schritte je Sekunde. Schritt passt sich dem Weg an.
// BARFUSS k.actor('du14nacht', D.barfuss({ welt:[0,0], dreh:0 }))      sauber: sp: D.BARSAUBER   (sonst schwarz: D.BARFUSS)
//         k.prop('e4d_fuesse', { at:[960,560,1300], ansicht:'oben' })  oben|vorn, sauber, hose (Farbe), wackel 0..1, g
// SCHATTEN D.bodenschatten(k, [x,y], [x,y], breite, staerke, 'r,g,b')
// LAMPE   const L = D.lampe(k, { welt:[0,3.75,2.9], an:1, flacker:true })     VOR den Figuren aufrufen. Gibt { an, p, welt }.
//         an 0..1, flacker true|{ stark }, saat, kraft, weite (m), rgb, kegel, kegelbis, birne (Groesse, 0 = ohne), boden:false
//         licht: D.licht(k, [x,y], L) = warme Kante, bei Lampe aus Mondkante.   D.flackerwert(t, { stark }) -> 0..1
// NACHT   licht: D.nacht.licht | D.nacht.lichtlinks.  In die Shot-Optionen: ...D.nacht.tag (Kulisse bei Tag gerendert)
//         oder ...D.nacht.nacht (Kulisse schon bei Nacht gerendert)
// GLOCKE  k.actor('du14', D.mitGlocke({ welt:[0,0], dreh:20 }, { schwung:0 }))   am Kragen; oder mid: D.kragenglocke({...})
//         k.prop('e4d_glocke', { at:[960,300,900], gross:1, klinke:1, schwung:[[0,0],[.2,24],[.5,-18],[.9,0]], kling:0 })
//         klinke 1|'ohne' (nur Faden), laenge, schwung (Grad), faden, schleife (1 oder Farbe), kling 0..1, dick, gross
// SCHERE  k.prop('e4d_schere', { at:[960,540,600], gross:1, auf:[[0,1],[.4,0]] })      auf 0..1
// BIRNE   k.prop('e4d_birne_kaputt', { welt:[.7,.7] })                                   g = Groesse
// HANDY   k.prop('e4d_handy', { at:[960,540,700], gross:1, ansicht:'vorn', brummt:1, zeit:'19:42', name:'Jule', text:'Kommst du?' })
//         ansicht 'hinten'|'vorn', an 0|1, farbe
// TELLER  k.prop('e4d_teller', { welt:[0,0,.75], nr:2 })   0 Streusel 1 Erdbeer 2 Schoko 3 Marmor 4 Kaese 5 Zitrone 6 Bienenstich
//         gabel, leer, rand (Farbe)
// PLAN    k.prop('e4d_plan', { at:[960,540,900], gross:1, hell:'Donnerstag', hellK:[[1,0],[1.4,1]] })
// DENKEN  D.denkblase(k, { bild:'gras', at:[500,330], to:[900,700], r:210, t0:.5, t1:4 })   gras|spur|brillen|plan
//         nur das Bild: k.prop('e4d_denkbild', { bild:'spur', at:[960,540,600], gross:1 })
// gross:1 = Zeichenmass fuer Nahaufnahmen, ohne gross echte Groesse in der Welt.
// =====================================================================================================
const F3 = require('../../engine/fahrt'), RIG = require('../../engine/rig');
const G = Math.PI / 180, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, weich = u => { u = cl(u); return u * u * (3 - 2 * u); };
const isKf = v => Array.isArray(v) && Array.isArray(v[0]) && typeof v[0][0] === 'number';
let T = null; const fertig = new WeakSet();
const D = {};

// ================= Rechnen im Raum =================
const figur = (k, name, sp) => { if (!k.E.cast[name]) throw new Error('Figur fehlt in cast.js: ' + name); return { ...k.E.cast[name], ...(sp || {}) }; };
const zahl = (k, v, d) => v === undefined ? d : isKf(v) ? k.wkf(v) : v;
// Standort + Blick einer Figur -> { dreh, pr(vor, lat, hoch) } ; Einheiten = Figureneinheiten, pr liefert Figurenkoordinaten (Ursprung Fusspunkt, y nach unten)
function raum(k, o, sp) {
  const B = Object.assign({}, RIG.BUILDS[sp.build || 'teen'], sp.dims || {}), gross = RIG.unitsTall(B), U = (sp.h || B.h) / gross * zahl(k, o.s, 1); // U = Meter je Einheit
  if (k.q3 && o.welt !== undefined) {
    const p = F3.stand(k, o, k.wt, 1.5), K = k.q3.kam; let dreh = o.dreh; if (o.blick !== undefined || o.zu !== undefined) dreh = F3.drehung(k, o, p, k.wt); dreh = zahl(k, dreh, 0);
    const g = Math.atan2(K[1] - p.P[1], K[0] - p.P[0]), w = g + dreh * G, f = [Math.cos(w), Math.sin(w)], l = [-Math.sin(w), Math.cos(w)], s = p.ppm * U, cn = Math.cos(p.nei), sn = Math.sin(p.nei);
    const welt = (v, a, h) => [p.P[0] + (f[0] * v + l[0] * a) * U, p.P[1] + (f[1] * v + l[1] * a) * U, p.P[2] + h * U];
    const lok = q => { const X = q.x - p.x, Y = q.y - p.y; return [(X * cn + Y * sn) / s, (-X * sn + Y * cn) / s / p.ys]; };
    return { B, U, gross, dreh, p, f, l, welt, pr: (v, a, h) => lok(F3.projekt(K, welt(v, a, h))), lok, zurueck: P => { const x = (P[0] - p.P[0]) / U, y = (P[1] - p.P[1]) / U; return [x * f[0] + y * f[1], x * l[0] + y * l[1], ((P[2] || 0) - p.P[2]) / U]; }, g };
  }
  const dreh = zahl(k, o.dreh, 0), S = Math.sin(dreh * G), Z = Math.cos(dreh * G); return { B, U, gross, dreh, pr: (v, a, h) => [a * Z + v * S, -h * .97 + (v * Z - a * S) * .25], zurueck: P => P };
}
const huelle = P => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const q = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = l => { const r = []; for (const p of l) { while (r.length > 1 && q(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return h(P).concat(h(P.reverse())); };
const plus = (a, ...r) => { const o = a.slice(); for (const [v, f] of r) for (let i = 0; i < 3; i++) o[i] += v[i] * f; return o; };
const einh = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
// Fuss/Schuh im Raum. A = Knoechel, t = Richtung der Zehen, n = Richtung der Sohle (Koerperachsen vor, lat, hoch); bar = barfuss
function fuss3(c, r, A, t, n, sp, s, bar) {
  const { shape, poly, ell, shade } = T; t = einh(t); n = einh(n); const q = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]], P = (a, b, h) => r.pr(...plus(A, [t, a * s], [q, b * s], [n, h * s])), vorn = bar ? 66 : 78, f = sp.shoes && sp.shoes !== 'none' ? sp.shoes : '#ffffff', so = sp.sole || '#ffffff';
  const platte = (h, e = 0) => { const o = []; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), X = x > 0 ? 38 + (vorn - 38 - e) * x : -6 + (30 - e) * x, b = x > 0 ? 29 : 25; o.push(P(X, y * (b - e) * (.92 + .08 * Math.abs(x)), h)); } return o; };
  const ob = platte(3), un = platte(bar ? 12 : 16), ring = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ring.push(P(-4 + Math.cos(a) * 27, Math.sin(a) * 23, -36), P(44 + Math.cos(a) * 20, Math.sin(a) * 19, -14)); }
  const nn = r.nah3(n), sohle = () => { shape(c, poly(huelle(ob.concat(un))), so, { lw: 7, sh: false }); if (nn > .3) shape(c, poly(platte(bar ? 12 : 16, 7)), bar ? shade(so, .14) : shade(f, -.3), { lw: 0, sh: false }); };
  const zehen = () => { for (let i = 0; i < 5; i++) { const g = [15, 11, 10, 9, 8][i], p = P(vorn + 2 - i * i * 1.1, (r.innen || 1) * (-20 + i * 10.5), 2); shape(c, ell(p[0], p[1], g * s), nn > .3 ? shade(so, .14) : f, { lw: 5, sh: false }); } };
  if (nn < -.1) sohle(); shape(c, poly(huelle(ob.concat(ring))), f, { shW: 16, lw: 8 }); if (bar) zehen(); if (nn >= -.1) sohle();
}
// Knie im Raum: a = Huefte, b = Knoechel, l1/l2 = Laengen, h = Richtung, in die es zeigt
function knie3(a, b, l1, l2, h) { let u = plus(b, [a, -1]), L = Math.hypot(...u) || .01; const mx = (l1 + l2) * .998; u = u.map(v => v / L); if (L > mx) { L = mx; b = plus(a, [u, L]); } const x = (l1 * l1 - l2 * l2 + L * L) / 2 / L, H = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = h[0] * u[0] + h[1] * u[1] + h[2] * u[2], n = einh(h.map((v, i) => v - p * u[i])); return [plus(a, [u, x], [n, H]), b]; }

// Gemeinsamer Unterbau fuer liegen und knien: eigene Beine im Raum + Rumpfneigung mit richtiger Verkuerzung.
// q: { sitz (Hoehe der Huefte), auf (Grad: 90 = Rumpf senkrecht, 0 = liegt auf dem Ruecken, > 90 nach vorn), beine: { L, R } je { fuss, hoch, zehe, sohle, l1, l2, knie? }, bar, kopfneig }
function koerper(k, o, sp, r, q) {
  const { B, dreh } = r, s = Math.sin(dreh * G), z = Math.cos(dreh * G), nah = s >= 0 ? -1 : 1, S = d => d < 0 ? 'L' : 'R', hip = r.pr(0, 0, q.sitz);
  r.nah3 = n => { const c = r.p ? cl((k.q3.kam[2] - r.p.P[2] - .4) / Math.max(1, r.p.z), -.2, .7) : .2; return n[0] * z - n[1] * s + n[2] * c; };
  const no = r.pr(Math.cos(q.auf * G) * -B.th, 0, q.sitz + Math.sin(q.auf * G) * B.th), dx = no[0] - hip[0], dy = no[1] - hip[1], th = cl(Math.hypot(dx, dy), B.th * .62, B.th * 1.05), lean = Math.atan2(dx, -dy) / G;
  const B2 = { ...B, th, leg: 2, lw: 2 }, sp2 = { ...(o.sp || {}), hunch: 0, dims: { ...(sp.dims || {}), th, leg: 2, lw: 2 }, h: (sp.h || B.h) * RIG.unitsTall(B2) / r.gross, shoes: 'none' };
  const lw = B.lw, bein = (c, d) => { const b = q.beine[S(d)], h3 = [0, d * B.tw * .22, q.sitz], [kn, a] = b.knie ? [b.knie, b.fuss] : knie3(h3, b.fuss, b.l1, b.l2, b.hoch), H = r.pr(...h3), K = r.pr(...kn), A = r.pr(...plus(a, [einh(b.sohle), -26])); H[0] = mix(hip[0], H[0], .9); r.innen = d;
    const u = () => T.tube(c, H, K, A, lw, sp.pants || '#33336b'), f = () => fuss3(c, r, a, b.zehe, b.sohle, sp, lw / 62, q.bar); if (b.fusshinten) { f(); u(); } else { u(); f(); } };
  const po = c => { if (!q.po) return; const a = lean * G; T.shape(c, T.ell(hip[0] - Math.sin(a) * 12, hip[1] + Math.cos(a) * 12, B.tw * mix(.5, .43, s * s), 37, a), sp.pants || '#33336b'); }; // Hosenboden: rundet die Unterkante des gekippten Rumpfs
  const vorn = z > -.25, reihe = Math.abs(s) < .12 ? [-1, 1] : [-nah, nah], mal = (c, w) => { for (const d of reihe) { const b = q.beine[S(d)], hinten = b.hinten !== undefined ? b.hinten : !vorn; if (hinten === w) bein(c, d); } };
  // Haende: Ziel im Bild (Figurenkoordinaten) -> Armangabe fuer das Rig
  const LEN = B.arm[0] + B.arm[1], a = lean * G, schulter = d => { const l0 = d * (B.tw * .5 - B.aw * .22), x = l0 * z * (1 - .1 * s * s) + s * B.tw * .02, y = -th + B.aw * .62; return [hip[0] + x * Math.cos(a) - y * Math.sin(a), hip[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  const arm = (d, ziel, hand = 'grip', lage = 'front') => { const w = schulter(d), X = (ziel[0] - w[0]) / LEN, Y = (ziel[1] - w[1]) / LEN; return [d * X * z, Y, hand, 0, lage, undefined, X * s]; };
  const weit = (d, ziel) => { const w = schulter(d); return Math.hypot(ziel[0] - w[0], ziel[1] - w[1]) / LEN; };
  const kn = q.kopfneig === undefined ? lean * (q.neig || .3) : q.kopfneig;
  let kopf = o.kopf; if (o.kopfzu && r.p) { const P = F3.ortWelt(k, o.kopfzu, k.wt); let v = Math.atan2(P[1] - r.p.P[1], P[0] - r.p.P[0]) / G - r.g / G - dreh; while (v > 180) v -= 360; while (v < -180) v += 360; kopf = cl(v, -75, 75); }
  const an = { ruhig: true, ...o, sp: sp2, dreh, legs: 'sit', seat: -hip[1], dangle: true, lean, tilt: kn - lean * .5 + zahl(k, o.tilt, 0) }; if (kopf !== undefined) an.kopf = kopf;
  for (const n of ['blick', 'zu', 'kopfzu', 'figur', 'auf', 'flach', 'knie', 'schub', 'fuss', 'heil', 'arme', 'hocke', 'bar', 'kopfneig']) delete an[n];
  an.behind = (c, i) => { if (o.behind) o.behind(c, i); mal(c, true); }; an.mid = (c, i) => { if (vorn) po(c); mal(c, false); if (o.mid) o.mid(c, i); };
  return { an, arm, weit, schulter, hip, nah, S, s, z, lean, LEN, lw, th };
}
const armeFertig = (k, r, W, L, o) => { const a = { ...L }; for (const n in o.arme || {}) { const d = n === 'N' ? W.nah : n === 'F' ? -W.nah : n === 'L' ? -1 : 1, v = o.arme[n]; a[W.S(d)] = v && v.welt ? W.arm(d, r.lok(F3.projekt(k.q3.kam, F3.ortWelt(k, v.welt, k.wt))), v.hand || 'open', v.lage || 'front') : v; } return a; };

// ================= Haltungen =================
D.liegt = (k, o = {}) => {
  const sp = figur(k, o.figur || 'petersen', o.sp), r = raum(k, o, sp), { B, dreh } = r, s = Math.sin(dreh * G), nah = s >= 0 ? -1 : 1, fl = zahl(k, o.flach, 0), auf = zahl(k, o.auf, mix(46, 15, fl)), L = B.leg * 1.3; // im Liegen wirken die kurzen Rig-Beine sonst wie Stummel
  const heil = (o.heil === 'N' ? nah : -nah), S = d => d < 0 ? 'L' : 'R', kn = zahl(k, o.knie, mix(1, .55, fl)), schub = zahl(k, o.schub, 0) / r.U, sitz = 30 + 44 * Math.sin((90 - Math.min(90, auf)) * G), hf = 37;
  const beine = {}; // krankes Bein leicht angezogen, gesundes lang
  beine[S(-heil)] = { fuss: [L * mix(1.0, .8, kn), -heil * B.tw * .2, hf], l1: L * .54, l2: L * .54, hoch: [0, -heil * .12, 1], zehe: [.55, -heil * .18, .85], sohle: [.85, 0, -.55] };
  let f = [L * .98, heil * B.tw * .34, hf]; if (o.fuss) { const q = r.zurueck(F3.ortWelt(k, o.fuss, k.wt)); f = [q[0] - 14, q[1], Math.max(hf, q[2])]; }
  const fw = Math.hypot(f[0], f[1]) || 1, fm = Math.min(fw, L * .99) + schub; f = [f[0] / fw * fm, f[1] / fw * fm, f[2]]; // zu fernes Ziel: Bein zeigt hin, schub bleibt sichtbar
  beine[S(heil)] = { fuss: f, l1: L * .54, l2: L * .54, hoch: [0, heil * .5, .8], zehe: [.32, heil * .3, .95], sohle: [.95, 0, -.32] };
  const W = koerper(k, o, sp, r, { sitz, auf, beine, po: 1, kopfneig: zahl(k, o.kopfneig, undefined), neig: mix(.3, .62, fl) });
  // beide Haende ans kranke Bein; so weit vorn, wie die Arme reichen
  const kb = beine[S(-heil)], H = [0, -heil * B.tw * .22, sitz], [K3, A3] = knie3(H, kb.fuss, kb.l1, kb.l2, kb.hoch), punkt = u => { const p = u < 1 ? H.map((v, i) => mix(v, K3[i], u)) : K3.map((v, i) => mix(v, A3[i], u - 1)); return r.pr(p[0], p[1], p[2] + W.lw * .3); };
  const greif = (d, u) => { while (u > .35 && W.weit(d, punkt(u)) > .94) u -= .03; return W.arm(d, punkt(u)); }, arms = {}; arms[S(nah)] = greif(nah, 1.12); arms[S(-nah)] = greif(-nah, 1.42);
  const an = W.an; if (!o.arms) an.arms = armeFertig(k, r, W, arms, o);
  const vorn = o.front, fern = S(-nah); an.front = (c, i) => { if (Math.abs(W.s) > .88 && !(o.arme && (o.arme.F || o.arme[fern])) && !o.arms) { const a = i['a' + fern]; T.hand(c, 'grip', a.h[0] + Math.cos(a.ang) * 16, a.h[1] + Math.sin(a.ang) * 16, a.ang, Math.sign(W.s), B.aw / 54 * (sp.handS || 1) * 1.02, sp.skin || '#f3c6a0'); } if (vorn) vorn(c, i); };
  if (an.emo === undefined) an.emo = 'neutral'; if (an.breit === undefined) an.breit = .34; return an;
};
D.kniet = (k, o = {}) => {
  const sp = figur(k, o.figur || 'du14nacht', { ...(o.bar === false ? {} : D.BARFUSS), ...(o.sp || {}) }), r = raum(k, o, sp), { B, dreh } = r, s = Math.sin(dreh * G), nah = s >= 0 ? -1 : 1, L = B.leg, S = d => d < 0 ? 'L' : 'R', bar = o.bar !== false;
  const l1 = L * .56, l2 = L * .5, lw = B.lw / 2, beine = {}, halb = o.hocke !== 'fersen', sitz = halb ? L * .62 : L * .5, auf = zahl(k, o.auf, 99);
  const unten = (d, vor) => ({ knie: [vor, d * B.tw * .27, lw], fuss: [vor - l2 - 10, d * B.tw * .24, 34], zehe: [-.75, 0, -.66], sohle: [-.66, 0, .75], fusshinten: true });
  const steht = d => ({ fuss: [L * .42, d * B.tw * .3, 26], l1: L * .56, l2: L * .56, hoch: [1, d * .25, .7], zehe: [1, d * .15, 0], sohle: [0, 0, -1] });
  if (halb) { beine[S(-nah)] = steht(-nah); beine[S(nah)] = unten(nah, l1 * .42); } else for (const d of [-1, 1]) beine[S(d)] = unten(d, l1 * .78);
  const W = koerper(k, o, sp, r, { sitz, auf, beine, bar, kopfneig: zahl(k, o.kopfneig, undefined) }), an = W.an;
  if (!o.arms) { const a = {}; a[S(nah)] = W.arm(nah, r.pr(l1 * .55, nah * B.tw * .3, sitz + 6), 'relax'); a[S(-nah)] = W.arm(-nah, r.pr(l1 * .85, -nah * B.tw * .28, L * .62), 'relax'); an.arms = armeFertig(k, r, W, a, o); }
  if (an.emo === undefined) an.emo = 'worried'; return an;
};
// Schatten unter einem langen Koerper am Boden (vor der Figur zeichnen): von a nach b in Weltmetern
D.bodenschatten = (k, a, b, breit = .3, st = .5, rgb = '14,16,52') => { if (!k.q3) return; const P = [], n = 20, w = Math.atan2(b[1] - a[1], b[0] - a[0]), z = a[2] || 0; for (const [m, v] of [[b, -.5], [a, .5]]) for (let i = 0; i <= n; i++) { const u = w + Math.PI * (v + i / n); P.push(k.p3(m[0] + Math.cos(u) * breit, m[1] + Math.sin(u) * breit, z)); }
  const c = k.ctx, m = k.p3(a[0], a[1], z); c.save(); c.filter = `blur(${Math.max(2, m.ppm * breit * .16).toFixed(1)}px)`; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.closePath(); c.fillStyle = `rgba(${rgb},${st})`; c.fill(); c.restore(); };
// Kurzform: Bodenschatten + Figur
D.liegend = (k, o = {}) => { const sp = figur(k, o.figur || 'petersen', o.sp), r = raum(k, o, sp); if (r.p && o.shadow !== false) D.bodenschatten(k, r.welt(-20, 0, 0), r.welt(r.B.leg * 1.25, 0, 0), .2, .42); return k.actor(o.figur || 'petersen', D.liegt(k, o)); };

// ---------- barfuss ----------
D.BARFUSS = { shoes: '#5a4b54', sole: '#2b2430' };       // schwarz vom Strassendreck
D.BARSAUBER = { shoes: '#e9b48a', sole: '#dca07a' };     // sauber (Hautfarbe von DU)
// Das Rig zeichnet Schuhe; aus der Sohle machen wir Zehen. Nur waehrend die Beine gezeichnet werden (behind ... mid).
D.barfuss = (o = {}) => { const b0 = o.behind, m0 = o.mid, sp = { ...D.BARFUSS, ...(o.sp || {}) }, f = sp.shoes, zf = T.shade(f, .1), na = sp.shoes === D.BARSAUBER.shoes ? '#ffe3cf' : '#c9aaa2'; return { ...o, sp,
  behind: (c, i) => { if (b0) b0(c, i); const echt = Object.getPrototypeOf(c).roundRect; let innen = false; c.roundRect = function (x, y, w, h, r) { if (innen || x !== -36 || y !== 2 || h !== 14) return echt.call(this, x, y, w, h, r);
    innen = true; const { shape, smooth, ell } = T, L = (w - 36) / 80, v = 74 * L;
    if (L < .62) { shape(this, smooth([[-35, -38], [24 * L + 4, -38], [v - 2, -8], [v + 8, 8], [v - 4, 17], [-34, 17], [-41, 4]]), f, { lw: 7, shW: 12 }); const b = v + 34; for (let j = 4; j >= 0; j--) { const X = -30 + b * [0, .3, .54, .76, .95][j], g = [11.5, 9, 8.4, 7.8, 7][j]; shape(this, ell(X, 9, g, g * 1.02), zf, { lw: 5, sh: false }); shape(this, ell(X, 6, g * .5, g * .42), na, { lw: 0, sh: false }); } }
    else { shape(this, smooth([[-32, -38], [22 * L, -38], [40 * L, -20], [v - 10, -8], [v, 6], [v - 14, 17], [16, 14], [-26, 17], [-40, 4]]), f, { lw: 7, shW: 14 }); for (let j = 4; j >= 0; j--) { const X = v - 2 - j * 11.5, g = [12, 9, 8.4, 7.8, 7][j]; shape(this, ell(X, 8 + j * .6, g, g * .95), zf, { lw: 5, sh: false }); shape(this, ell(X + g * .3, 4 + j * .6, g * .5, g * .4), na, { lw: 0, sh: false }); } }
    innen = false; this.beginPath(); }; },
  mid: (c, i) => { delete c.roundRect; if (m0) m0(c, i); } }; };
D.schlafgang = (k, o = {}) => {
  const sp = figur(k, o.figur || 'du14nacht', o.sp), B = Object.assign({}, RIG.BUILDS[sp.build || 'teen'], sp.dims || {}), geht = isKf(o.welt) || isKf(o.dx) || o.freq !== undefined;
  let ph = (o.freq || 0) * k.wt / 2; if (k.q3 && isKf(o.welt)) { let weg = 0; const U = (sp.h || B.h) / RIG.unitsTall(B); let p = F3.ortWelt(k, o.welt, 0); const n = Math.ceil(k.wt * 30); for (let i = 1; i <= n; i++) { const q = F3.ortWelt(k, o.welt, Math.min(k.wt, i / 30)); weg += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; } ph = weg / U / (B.leg * 1.2667); }
  const w = geht ? Math.cos(ph * Math.PI * 2) * .13 : 0;
  const a = { ruhig: true, emo: 'sleep', noblink: true, legs: geht ? 'walk' : 'stand', arms: { L: [.15, .96, 'relax', 0, 'mid', undefined, .05 - w], R: [.15, .96, 'relax', 0, 'mid', undefined, .05 + w] }, tilt: Math.sin(k.wt * .8) * 1.2 + 3, pitch: .25, kopf: 0, ...o }; delete a.figur; delete a.bar; return o.bar === false ? a : D.barfuss(a);
};

// ================= Licht =================
D.flackerwert = (t, o = {}) => { // 0..1, ruhiges Grundlicht mit kurzen Aussetzern; o.stark 0..1
  const st = o.stark === undefined ? .7 : o.stark, h = i => { const x = Math.sin(i * 91.7 + 13.3) * 4375.85; return x - Math.floor(x); }; t += 40; const i = Math.floor(t * 9), u = t * 9 - i, a = mix(h(i), h(i + 1), weich(u)), gr = Math.floor(t * 1.35), aus = h(gr + 500) < .55, v = t * 1.35 - gr; let w = .93 + .07 * Math.sin(t * 23); if (aus && v < .55) w = a > .5 ? .85 : .12 + .25 * a; return mix(1, w, st); };
let lk = null, lc = null;
// Licht der Haustuerlampe: leuchtet die echte Kulisse ueber die Tiefe an (Stufen, Wand, Boden), dazu Schein und zarter Kegel. VOR den Figuren aufrufen.
D.lampe = (k, o = {}) => {
  let an = zahl(k, o.an, 1); if (o.flacker) an *= D.flackerwert(k.wt + (o.saat || 0), typeof o.flacker === 'object' ? o.flacker : {}); const W0 = o.welt || [0, 3.75, 2.9], p = k.p3(...W0), rgb = o.rgb || [255, 196, 112], c = k.ctx, kraft = o.kraft === undefined ? 1 : o.kraft; if (an < .004) return { an: 0, p, welt: W0 };
  const q = k.q3, B2 = 480, H2 = 270; if (q.bild && q.tiefe && o.boden !== false) {
    q.tiefe(); const key = q.key + W0.join() + (o.weite || 0); if (!lk || lk.key !== key) { const K = q.kam, Z = q.z, f = 1 / K[12], A = new Float32Array(B2 * H2), R = o.weite || 2.6, wz = (x, y) => { const X = x * 4 + 2, Y = y * 4 + 2, z = Z[Y * 1920 + X], vx = (X - 960) * f, vy = (Y - 540) * f; return [K[0] + z * (K[3] * vx + K[6] * vy + K[9]), K[1] + z * (K[4] * vx + K[7] * vy + K[10]), K[2] + z * (K[5] * vx + K[8] * vy + K[11]), z]; };
      for (let y = 0; y < H2; y++) for (let x = 0; x < B2; x++) { const a = wz(x, y); if (a[3] > 60) continue; const st = (i, j) => { const p = wz(Math.min(B2 - 1, x + 11 * i), Math.min(H2 - 1, y + 11 * j)), m = wz(Math.max(0, x - 11 * i), Math.max(0, y - 11 * j)), e = Math.abs(p[3] - a[3]) < Math.abs(m[3] - a[3]) ? 1 : -1, w = e > 0 ? p : m; return [0, 1, 2].map(n => (w[n] - a[n]) * e); }, u = st(1, 0), v = st(0, 1), n = einh([v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]]), L = [W0[0] - a[0], W0[1] - a[1], W0[2] - a[2]], e = Math.hypot(...L) || .1, co = Math.abs(n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / e, unten = cl((L[2] / e + .35) / .9); A[y * B2 + x] = (.3 + .7 * co) * unten * 3.2 / (1 + (e / R) ** 2 * 3.2) * cl(1.6 - e / (R * 2.6)); }
      lk = { key, A }; }
    if (!lc) lc = [T.neu(B2, H2), T.neu(1920, 1080)]; const [g, m] = lc, gx = g.getContext('2d'), im = gx.createImageData(B2, H2); for (let i = 0, j = 0; i < lk.A.length; i++, j += 4) { const v = Math.min(1, lk.A[i] * an * kraft), z = Math.sin(i * 12.9898) * 43758.5453, r = z - Math.floor(z) - .5; im.data[j] = rgb[0] * v + r; im.data[j + 1] = rgb[1] * v + r; im.data[j + 2] = rgb[2] * v + r; im.data[j + 3] = 255; } gx.putImageData(im, 0, 0);
    const mx = m.getContext('2d'); mx.globalCompositeOperation = 'source-over'; mx.fillStyle = '#000'; mx.fillRect(0, 0, 1920, 1080); mx.filter = 'blur(5px)'; mx.drawImage(g, -16, -9, 1952, 1098); mx.filter = 'none'; mx.globalCompositeOperation = 'multiply'; mx.drawImage(q.bild, 0, 0); mx.globalCompositeOperation = 'source-over'; c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(m, 0, 0, 1920, 1080); c.drawImage(m, 0, 0, 1920, 1080); c.restore(); }
  const s = p.ppm, kl = rgb.join(); c.save(); c.globalCompositeOperation = 'lighter';
  const kegel = (o.kegel === undefined ? .16 : o.kegel) * an; if (kegel) { const u = k.p3(W0[0], W0[1] - .5, o.kegelbis === undefined ? .3 : o.kegelbis), b = .95 * u.ppm, gr = c.createLinearGradient(p.x, p.y, u.x, u.y); gr.addColorStop(0, `rgba(${kl},${kegel})`); gr.addColorStop(1, `rgba(${kl},0)`); c.save(); c.filter = `blur(${(s * .07).toFixed(1)}px)`; c.fillStyle = gr; c.beginPath(); c.moveTo(p.x - .07 * s, p.y); c.lineTo(p.x + .07 * s, p.y); c.lineTo(u.x + b, u.y); c.lineTo(u.x - b, u.y); c.closePath(); c.fill(); c.restore(); }
  for (const [r0, a] of [[.95, .34], [.34, .75]]) { const r = r0 * s, gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gr.addColorStop(0, `rgba(${kl},${a * an})`); gr.addColorStop(.4, `rgba(${kl},${a * an * .35})`); gr.addColorStop(1, `rgba(${kl},0)`); c.fillStyle = gr; c.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); }
  c.globalCompositeOperation = 'source-over'; const r = (o.birne === undefined ? .075 : o.birne) * s; if (r) { const gr = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gr.addColorStop(0, `rgba(255,252,232,${an})`); gr.addColorStop(.7, `rgba(255,232,170,${an * .95})`); gr.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = gr; c.fillRect(p.x - r, p.y - r, 2 * r, 2 * r); } c.restore();
  return { an, p, welt: W0 };
};
// Lichtkante an einer Figur durch die Lampe; lampe = Rueckgabe von D.lampe; ist sie aus: Mondkante
D.licht = (k, w, L) => { if (!L || L.an < .25) return D.nacht.licht; const a = k.p3(w[0], w[1], (w[2] || 0) + .9), dx = L.p.x - a.x, dy = a.y - L.p.y, n = Math.hypot(dx, dy) || 1; return [dx / n * .045, Math.max(.012, dy / n * .045), '#ffd592', .62 * L.an]; };
D.nacht = { licht: [.03, .035, '#cfe0ff', .5], lichtlinks: [-.03, .035, '#cfe0ff', .5],
  tag: { tint: '#8c9bdc' },          // Shot-Optionen fuer eine bei TAG gerenderte Kulisse
  nacht: { amb: [.88, .92, 1] } };   // Shot-Optionen fuer eine schon bei NACHT gerenderte Kulisse: nur Figuren und Requisiten werden kuehl

// ================= Kragen =================
D.kragenglocke = (o = {}) => (c, i) => { const s = Math.sin(i.dreh * G), z = Math.cos(i.dreh * G); if (z < -.12) return; const W = i.B.tw / 2, dx = i.neck[0] - i.hip[0], dy = i.neck[1] - i.hip[1], a = Math.atan2(dx, -dy), ab = o.ab === undefined ? 38 : o.ab, m = .36 * (o.s || 1); c.save(); c.translate(i.neck[0], i.neck[1]); c.rotate(a); c.translate(s * W * .84, ab); c.rotate(-a * .8); c.scale(m, m); T.P.draw(c, 'e4d_glocke', { dick: 2, gross: 1, ...o, s: undefined }, 0); c.restore(); };
D.mitGlocke = (a, o) => { const g = D.kragenglocke(o), n = a.mid; return { ...a, mid: (c, i) => { if (n) n(c, i); g(c, i); } }; };

// ================= Requisiten =================
D.init = tools => { if (!fertig.has(tools.P)) { T = { ...tools, hand: tools.hand || RIG.hand, neu: require('@napi-rs/canvas').createCanvas }; fertig.add(tools.P); requisiten(); } return D; };
function requisiten() {
  const { P, shape, line, rr, ell, poly, smooth, shade, col, INK } = T, W = '#ffffff';
  const schrift = (c, t, x, y, g, f = INK, al = 'center', fo = 'Lilita') => { c.font = `${g}px ${fo}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col(f); c.fillText(t, x, y); };
  // Gloeckchen. Ursprung = Oese oben, haengt nach unten. Zeichenmass: Kugel r 50; ohne gross echte Groesse (3 cm)
  const glocke = (c, o) => { const d = o.dick || 1, l = 9 * d, g = '#ffc93a'; c.save(); if (!o.klinke) c.rotate((o.schwung || 0) * G);
    if (o.schleife) for (const e of [-1, 1]) shape(c, smooth([[0, 2], [e * 34, -24], [e * 62, -10], [e * 56, 18], [e * 26, 16]]), typeof o.schleife === 'string' ? o.schleife : '#e2557a', { lw: l * .8, shW: 12 });
    if (o.faden) for (const q of [[[-4, 8], [-22, -14], [-14, -40]], [[4, 8], [20, -18], [34, -30]]]) { line(c, q, 11 * d); line(c, q, 5 * d, '#f4f0ff'); }
    shape(c, ell(0, 12, 15, 17), '#e59f1e', { lw: l * .8, sh: false }); c.beginPath(); c.ellipse(0, 11, 6, 7, 0, 0, 7); c.fillStyle = col(INK); c.fill();
    c.translate(0, 74); shape(c, ell(0, 0, 50), g, { lw: l, shW: 26 }); c.save(); c.beginPath(); c.arc(0, 0, 50 - l * .4, 0, 7); c.clip(); line(c, [[-54, 4], [0, 27], [54, 4]], 7 * d, '#d58a14'); line(c, [[-54, -8], [0, 15], [54, -8]], 5 * d, '#ffe48a'); c.restore();
    line(c, [[0, 26], [0, 41]], 10 * d); c.beginPath(); c.arc(0, 26, 8, 0, 7); c.fillStyle = col(INK); c.fill(); c.beginPath(); c.ellipse(-20, -24, 13, 8, -.7, 0, 7); c.fillStyle = col('rgba(255,255,255,.85)'); c.fill();
    if (o.kling) for (const e of [-1, 1]) for (const r of [72, 92]) { c.beginPath(); c.arc(0, 0, r, e < 0 ? Math.PI - .5 : -.5, e < 0 ? Math.PI + .5 : .5); c.strokeStyle = col(W); c.globalAlpha = cl(o.kling); c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); c.globalAlpha = 1; } c.restore(); };
  P.reg('e4d_glocke', (c, o) => { c.save(); if (!o.gross) c.scale(.25, .25); if (o.klinke) { // haengt am Faden an der Tuerklinke; Ursprung = Griff
      const l = o.laenge || 90, w = (o.schwung || 0) * G, x = -Math.sin(w) * l, y = Math.cos(w) * l; if (o.klinke !== 'ohne') { shape(c, ell(-118, 6, 46, 58), '#e9d9a8', { lw: 9, shW: 18 }); shape(c, rr(-126, -20, 206, 40, 20), '#f2c84b', { lw: 9, shW: 16 }); } for (const [f, b] of [[INK, 11], ['#f4f0ff', 5]]) for (const e of [-1, 1]) { line(c, [[e * 13, -22], [e * 19 + x * .2, y * .35], [x, y + 6]], b, f); line(c, [[e * 13, -22], [0, -24]], b, f); } c.translate(x, y); c.rotate(w * 1.15); }
    glocke(c, o); c.restore(); });
  // Nagelschere. Ursprung = Gelenk, Spitze nach rechts. auf 0..1. Zeichenmass rund 300 Einheiten lang, sonst 9 cm
  P.reg('e4d_schere', (c, o) => { c.save(); if (!o.gross) c.scale(.13, .13); const a = (o.auf === undefined ? .6 : o.auf) * 19 * G + .02; for (const e of [-1, 1]) { c.save(); c.rotate(e * a); const y = -e; shape(c, smooth([[-26, y * -13], [60, y * -15], [134, y * -2 - 6], [140, y * -1 - 5], [70, y * 7], [-20, y * 12]]), '#dfe6f2', { lw: 8, shW: 12 }); for (const [f, b] of [[INK, 38], ['#ff7a5c', 22]]) { line(c, [[-14, 0], [-70, y * 8], [-104, y * 24]], b, f); c.beginPath(); c.ellipse(-138, y * 40, 40, 32, y * .25, 0, 7); c.strokeStyle = col(f); c.lineWidth = b; c.stroke(); } c.restore(); } shape(c, ell(0, 0, 12), '#ffd23e', { lw: 7, sh: false }); c.restore(); });
  // Zerbrochene Gluehbirne am Boden. Ursprung = Boden, Mitte. Wenige runde Scherben
  P.reg('e4d_birne_kaputt', (c, o) => { const gl = '#dff0ff'; c.save(); c.scale(o.g || .5, o.g || .5);
    for (const [x, y, r, a] of [[-104, -10, 26, .3], [66, -8, 20, -.4], [128, -16, 27, .2], [20, 12, 15, 0]]) { c.save(); c.translate(x, y); c.rotate(a); shape(c, smooth([[-r, r * .25], [-r * .55, -r * .5], [r * .3, -r * .62], [r, 0], [r * .4, r * .45]]), gl, { lw: 6, shW: 9 }); line(c, [[-r * .3, -r * .2], [r * .25, -r * .28]], 4, W); c.restore(); }
    c.save(); c.translate(-26, -36); c.rotate(-.34); shape(c, k => { k.moveTo(-6, -28); k.quadraticCurveTo(34, -58, 66, -50); k.quadraticCurveTo(58, -32, 76, -22); k.quadraticCurveTo(62, -8, 80, 6); k.quadraticCurveTo(64, 16, 70, 36); k.quadraticCurveTo(36, 48, -6, 26); k.closePath(); }, gl, { lw: 7, shW: 16 }); line(c, [[0, -10], [34, -16], [46, -8]], 5, '#8a7a5a'); line(c, [[0, 10], [30, 14], [44, 2]], 5, '#8a7a5a');
    shape(c, rr(-74, -30, 72, 58, 9), '#c9ced9', { lw: 8, shW: 16 }); for (const x of [-56, -38, -20]) line(c, [[x, -28], [x - 5, 26]], 6, '#8b90a8'); shape(c, rr(-90, -15, 20, 28, 6), '#4a4766', { lw: 7, sh: false }); c.restore(); c.restore(); });
  // Handy. Ursprung = Mitte. ansicht 'hinten' | 'vorn'; brummt 0..1; Text auf dem Schirm: zeit, name, text
  P.reg('e4d_handy', (c, o, t) => { const b = o.brummt || 0, f = o.farbe || '#ff7a5c', w = 96, h = 196; c.save(); if (!o.gross) c.scale(.31, .31); c.save(); c.translate(Math.sin(t * 74) * 4 * b, 0); c.rotate(Math.sin(t * 61) * .025 * b); if (o.ansicht === 'vorn') { shape(c, rr(-w - 4, -h, 2 * w + 8, 2 * h, 30), '#2f3550', { lw: 10, shW: 16 }); const an = o.an === undefined ? 1 : o.an; shape(c, rr(-w + 8, -h + 14, 2 * w - 16, 2 * h - 28, 20), an ? '#6fb4ff' : '#1d2036', { lw: 0, shW: 26 }); if (an) { schrift(c, o.zeit || '19:42', 0, -h + 74, 54, W); shape(c, rr(-w + 14, -46, 2 * w - 28, 104, 18), W, { lw: 6, sh: false }); shape(c, ell(-58, -16, 17), '#ffb13d', { lw: 5, sh: false }); schrift(c, o.name || 'Jule', -32, -16, 32, INK, 'left'); schrift(c, o.text || 'Kommst du?', 0, 30, 27, '#5a5a7a', 'center', 'Baloo'); } line(c, [[-20, -h + 26], [20, -h + 26]], 9, '#1d2036'); }
      else { shape(c, rr(-w - 4, -h, 2 * w + 8, 2 * h, 30), f, { lw: 10, shW: 30 }); shape(c, rr(-w + 14, -h + 20, 76, 92, 22), shade(f, -.22), { lw: 7, shW: 12 }); for (const y of [-h + 46, -h + 84]) shape(c, ell(-w + 44, y, 15), '#26304e', { lw: 6, sh: false }); shape(c, ell(-w + 73, -h + 65, 7), '#fff3c0', { lw: 4, sh: false }); shape(c, k => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 48, a = -Math.PI / 2 + i * .6283; k[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, 56 + Math.sin(a) * r); } k.closePath(); }, '#ffd23e', { lw: 8, shW: 12 }); } c.restore();
    if (b) for (const e of [-1, 1]) for (let i = 0; i < 2; i++) { const x = e * (w + 34 + i * 30), u = (t * 5) % 1 < .5 ? 0 : 6, z = 62 - i * 14, p = [[x, -z], [x + e * 14, -z / 3], [x - e * 6, z / 3], [x + e * 8, z]].map(q => [q[0] + e * u, q[1]]); c.globalAlpha = cl(b); line(c, p, 17); line(c, p, 8, W); c.globalAlpha = 1; } c.restore(); });
  // Kuchenteller. Ursprung = Unterkante Teller, Mitte. nr 0..6, gabel, leer, rand (Farbe)
  const stueck = (c, nr) => { const keil = (h, f, ob) => { shape(c, poly([[-78, 0], [-78, -h], [70, -h], [70, 0]]), f, { lw: 8, shW: 18 }); shape(c, poly([[-78, -h], [-30, -h - 34], [92, -h - 16], [70, -h]]), ob, { lw: 8, shW: 12 }); shape(c, poly([[70, 0], [70, -h], [92, -h - 16], [92, -14]]), shade(f, -.16), { lw: 8, sh: false }); }, band = (y, h, f) => { c.fillStyle = col(f); c.fillRect(-74, y, 140, h); };
    switch (((nr % 7) + 7) % 7) {
      case 0: keil(58, '#f3d08a', '#e9b765'); for (let i = 0; i < 15; i++) { const x = -56 + (i * 37) % 128, y = -66 - ((i * 23) % 26); shape(c, ell(x, y, 12 + i % 3 * 2, 10), i % 2 ? '#f6d79a' : '#e6b161', { lw: 5, sh: false }); } break;                         // Streusel
      case 1: keil(74, '#ffe2b0', '#fff6ea'); band(-42, 12, '#ff6f86'); band(-66, 7, '#fff6ea'); for (const x of [-34, 12, 54]) { shape(c, smooth([[x, -74], [x - 20, -96], [x - 11, -116], [x + 11, -116], [x + 20, -96]]), '#f0384f', { lw: 6, shW: 10 }); line(c, [[x - 8, -116], [x, -108], [x + 8, -117]], 7, '#3f9a4a'); } break; // Erdbeer
      case 2: keil(78, '#6b3b26', '#4a2618'); band(-34, 9, '#f6d9b0'); band(-60, 9, '#f6d9b0'); shape(c, smooth([[-30, -100], [-6, -124], [20, -112], [34, -96], [4, -90]]), W, { lw: 6, shW: 10 }); shape(c, ell(4, -124, 13), '#d8243c', { lw: 6, shW: 8 }); break;                       // Schoko mit Kirsche
      case 3: { const f = k => { k.moveTo(-84, 0); k.quadraticCurveTo(-92, -98, -8, -104); k.quadraticCurveTo(84, -98, 80, 0); k.closePath(); }; shape(c, f, '#e8b264', { lw: 8, shW: 18 }); c.save(); c.beginPath(); f(c); c.clip(); line(c, [[-60, -20], [-10, -80], [10, -30]], 24, '#7a4426'); line(c, [[6, -34], [40, -74], [64, -20]], 20, '#7a4426'); c.restore(); c.beginPath(); f(c); c.strokeStyle = col(INK); c.lineWidth = 8; c.stroke(); break; } // Marmor
      case 4: keil(62, '#ffe9a6', '#ffdc7c'); band(-13, 10, '#c98a4a'); for (const [x, y] of [[-20, -76], [30, -72]]) shape(c, ell(x, y, 15, 7), '#e9a94e', { lw: 0, sh: false }); break;                                             // Kaesekuchen
      case 5: keil(66, '#f2c67c', '#fff0a8'); band(-40, 8, '#ffe14d'); shape(c, ell(14, -88, 27, 15), '#ffe14d', { lw: 6, shW: 8 }); for (const a of [0, 1, 2]) line(c, [[14, -88], [14 + Math.cos(a * 1.05) * 19, -88 + Math.sin(a * 1.05) * 9]], 4, W); break;                         // Zitrone
      default: keil(66, '#f1c98e', '#d98f3f'); band(-46, 22, '#fff1c2'); for (let i = 0; i < 9; i++) { c.save(); c.translate(-44 + (i * 31) % 118, -74 - (i * 17) % 20); c.rotate(i); shape(c, ell(0, 0, 12, 6), '#ffe6b8', { lw: 4.5, sh: false }); c.restore(); }                        // Bienenstich
    } };
  P.reg('e4d_teller', (c, o) => { c.save(); c.scale(.62, .62); shape(c, ell(0, -16, 158, 34), W, { lw: 9, shW: 18 }); c.beginPath(); c.ellipse(0, -17, 140, 27, 0, 0, 7); c.strokeStyle = col(o.rand || '#5aa9e6'); c.lineWidth = 6; c.stroke(); shape(c, ell(0, -20, 112, 20), '#e6ecfa', { lw: 5, sh: false }); if (!o.leer) { c.save(); c.translate(-8, -22); stueck(c, o.nr || 0); c.restore(); } if (o.gabel) { const g = [[104, -26], [150, -34], [206, -46]]; line(c, g, 17); line(c, g, 8, '#dfe6f2'); } c.restore(); });
  // Putzplan. Ursprung = Blattmitte; Zeichenmass 560 x 700, ohne gross 42 cm breit. hell: 'Donnerstag' (Zeile leuchtet), hellK 0..1
  const TAGE = [['Montag', 'Kalle'], ['Dienstag', 'Marquardt'], ['Mittwoch', ''], ['Donnerstag', 'Petersen'], ['Freitag', ''], ['Samstag', ''], ['Sonntag', '']];
  P.reg('e4d_plan', (c, o) => { c.save(); if (!o.gross) c.scale(.3, .3); shape(c, poly([[-282, -346], [278, -352], [284, 344], [-276, 352]]), '#fffbe8', { lw: 11, shW: 26 }); schrift(c, 'PUTZPLAN', 0, -284, 96, '#2f5aa8'); line(c, [[-190, -228], [0, -220], [194, -230]], 10, '#ff7a5c');
    TAGE.forEach(([a, b], i) => { const y = -168 + i * 62, h = o.hell && o.hell.toLowerCase() === a.toLowerCase() ? cl(o.hellK === undefined ? 1 : o.hellK) : 0; if (h) { c.globalAlpha = h; shape(c, rr(-262, y - 31, 524, 60, 14), '#ffe14d', { lw: 7, sh: false }); c.globalAlpha = 1; } schrift(c, a, -244, y + 3, 46, INK, 'left'); if (b) schrift(c, b, 14, y + 3, 50, h ? '#c4253c' : '#d0455a', 'left'); else { const n = [0, 0, 1, 0, 2, 3, 4][i], p = []; for (let j = 0; j < 9; j++) p.push([20 + j * (19 + n), y + 3 + ((j * 7 + n * 5) % 3 - 1) * 9]); c.beginPath(); smooth(p, false)(c); c.strokeStyle = col('#8f93b5'); c.lineWidth = 7; c.lineCap = 'round'; c.stroke(); } });
    schrift(c, '22 – 6 Uhr', 0, 298, 74, '#2f5aa8'); shape(c, ell(0, -338, 17), '#e8453c', { lw: 7, shW: 8 }); c.restore(); });
  // Fuesse nah. ansicht 'oben' (Blick an sich hinunter, Zehen zeigen nach oben) | 'vorn' (Zehen zur Kamera). Ursprung = zwischen den Fuessen
  P.reg('e4d_fuesse', (c, o) => { const f = o.sauber ? '#e9b48a' : '#564752', zf = o.sauber ? '#f0bf98' : '#443744', na = o.sauber ? '#ffe3cf' : '#b99a94', ho = o.hose || '#8fb7e8', wk = o.wackel || 0; c.save(); c.scale(o.g || .5, o.g || .5);
    for (const d of [-1, 1]) { c.save(); if (o.ansicht === 'vorn') { c.translate(d * 88, 0); c.scale(d, 1); shape(c, smooth([[-46, -54], [-40, -128], [40, -128], [54, -54], [66, -14], [40, 0], [-44, 0], [-62, -14]]), f, { lw: 11, shW: 24 }); for (let i = 0; i < 5; i++) { const x = -40 + [0, 31, 56, 78, 96][i], r = [25, 18, 16.5, 15, 13][i], y = -14 - (i === 0 ? wk * 12 : 0); shape(c, ell(x, y, r, r * 1.02), zf, { lw: 9, shW: 8 }); shape(c, rr(x - r * .5, y - r * .72, r, r * .72, r * .3), na, { lw: 0, sh: false }); } shape(c, rr(-62, -250, 124, 136, 26), ho, { lw: 11, shW: 26 }); shape(c, rr(-68, -142, 136, 36, 14), shade(ho, .3), { lw: 9, shW: 10 }); }
      else { c.translate(d * 104, 0); c.save(); c.rotate(d * .13); c.scale(d * 1.25, 1.12); shape(c, smooth([[-40, 120], [-42, 40], [-56, -60], [-46, -122], [6, -140], [56, -106], [64, -50], [46, 40], [42, 120], [0, 146]]), f, { lw: 10, shW: 28 }); for (let i = 0; i < 5; i++) { const x = -36 + [0, 34, 59, 80, 98][i], y = -152 + [0, 4, 14, 31, 52][i] - (i === 0 ? wk * 12 : 0), r = [26, 18, 16.5, 15, 13.5][i]; shape(c, ell(x, y, r, r * 1.32, i * .1), zf, { lw: 9, shW: 8 }); shape(c, ell(x, y - r * .55, r * .5, r * .46), na, { lw: 0, sh: false }); } if (!o.sauber) for (const [x, y, r] of [[-14, -60, 17], [20, -20, 12], [-8, 34, 14]]) shape(c, ell(x, y, r, r * .7), 'rgba(30,22,40,.28)', { lw: 0, sh: false }); c.restore(); c.translate(-d * 12, 0); shape(c, smooth([[-62, 74], [0, 54], [62, 74], [70, 300], [-70, 300]]), ho, { lw: 11, shW: 30 }); line(c, [[-58, 100], [0, 82], [58, 100]], 8, shade(ho, -.25)); } c.restore(); } c.restore(); });
  // ---------- runde Erinnerungsbilder (Radius 200) ----------
  const grund = (c, f) => { c.fillStyle = col(f); c.fillRect(-220, -220, 440, 440); };
  const bilder = {
    gras(c) { grund(c, '#ffe0ae'); shape(c, rr(-190, -150, 380, 200, 30), '#c98f52', { lw: 10, shW: 20 }); shape(c, smooth([[-150, -60], [-120, -108], [0, -116], [120, -108], [150, -60], [110, -14], [-110, -14]]), W, { lw: 10, shW: 24 }); shape(c, poly([[-210, -8], [210, -8], [230, 230], [-230, 230]]), '#8ec9f0', { lw: 10, shW: 26 }); shape(c, poly([[-212, -10], [212, -10], [216, 38], [-216, 38]]), W, { lw: 9, shW: 14 });
      for (const [x, y, s, a] of [[-104, 96, 1, -.2], [-10, 70, 1.2, .1], [92, 104, 1, .3], [30, 160, .8, -.3], [-70, 172, .8, .2]]) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); for (const [e, h] of [[-26, 40], [-12, 58], [2, 66], [16, 52], [30, 36]]) { const p = [[e * .5, 8], [e * .8, -h * .5], [e * 1.5, -h]]; line(c, p, 18); line(c, p, 9, '#4fae3a'); } c.restore(); } },
    spur(c) { grund(c, '#7f9be0'); shape(c, smooth([[-230, -70], [-90, -108], [70, -84], [230, -112], [240, 240], [-240, 240]]), '#f2f7ff', { lw: 9, shW: 30, shC: 'rgba(90,120,210,.25)' }); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-170 + (i * 83) % 350, -190 + (i * 37) % 90, 6, 0, 7); c.fillStyle = col(W); c.fill(); }
      for (const [x, y, s, d] of [[-34, 118, 1.15, -1], [52, 44, .85, 1], [-10, -14, .62, -1], [44, -56, .44, 1]]) { c.save(); c.translate(x, y); c.rotate(.14); c.scale(s * d, s * .82); const f = '#8ea9e6', q = { sh: false, ink: '#5f7ac8' }; shape(c, smooth([[-20, 60], [-28, 10], [-34, -36], [0, -54], [34, -34], [26, 14], [22, 60], [0, 74]]), f, { lw: 6, ...q }); for (let i = 0; i < 5; i++) shape(c, ell(-28 + [0, 19, 34, 47, 58][i], -72 + [0, 1, 6, 15, 28][i], [12, 9, 8, 7.5, 7][i]), f, { lw: 5, ...q }); c.restore(); } },
    brillen(c) { grund(c, '#bfe3f5'); c.fillStyle = col('#cdb9a6'); c.fillRect(-220, 130, 440, 100); const L = [['#f0c39c', '#3a2a20', 0], ['#e2a67f', '#b9bdd0', 1], ['#f3cdb4', '#c9702b', 0], ['#c98f66', '#2f2350', 2], ['#eebd95', '#c9b6e6', 1]];
      const kopf = ([h, ha, fr], x, y, s, falsch) => { c.save(); c.translate(x, y); c.scale(s, s); shape(c, ell(0, 0, 52), h, { lw: 9, shW: 20 }); if (fr === 1) for (const [a, b] of [[-38, -30], [-14, -48], [14, -48], [38, -30]]) shape(c, ell(a, b, 22), ha, { lw: 7, sh: false }); else shape(c, k => { k.arc(0, -4, 55, Math.PI, 0); k.quadraticCurveTo(20, -26, fr ? -30 : 0, -24); k.quadraticCurveTo(-40, -22, -55, -4); k.closePath(); }, ha, { lw: 8, shW: 12 }); for (const e of [-1, 1]) shape(c, rr(e * 23 - 21, -17, 42, 29, 11), '#1d1838', { lw: 6, sh: false }); line(c, [[-6, -8], [6, -8]], 8); for (const e of [-1, 1]) line(c, [[e * 23 - 10, -9], [e * 23 + 2, -11]], 5, 'rgba(255,255,255,.75)');
        c.translate(0, 74); if (falsch) c.rotate(Math.PI); shape(c, poly([[-66, -46], [0, -40], [66, -46], [66, 50], [0, 56], [-66, 50]]), '#fffdf2', { lw: 9, shW: 12 }); line(c, [[0, -40], [0, 56]], 6); schrift(c, 'NEWS', -33, -24, 21); for (const [a, b] of [[-54, -10], [12, 54]]) for (const v of [-4, 12, 28]) line(c, [[a, v], [b, v]], 5, '#8f93b5'); shape(c, rr(14, -32, 38, 24, 4), '#9fc6e8', { lw: 4, sh: false }); for (const e of [-1, 1]) shape(c, ell(e * 64, 6, 13, 16), h, { lw: 7, sh: false }); c.restore(); };
      kopf(L[3], -78, -78, .8); kopf(L[4], 78, -78, .8); kopf(L[0], -134, 18, .98); kopf(L[1], 134, 18, .98); kopf(L[2], 0, 26, 1.08, 1); },
    plan(c) { grund(c, '#8fc7a0'); for (let x = -210; x < 230; x += 84) shape(c, k => { k.moveTo(x, 230); k.lineTo(x, -150); k.lineTo(x + 34, -186); k.lineTo(x + 68, -150); k.lineTo(x + 68, 230); k.closePath(); }, W, { lw: 9, shW: 14 }); c.save(); c.rotate(-.05); c.translate(0, -4); c.scale(.44, .44); P.draw(c, 'e4d_plan', { gross: 1 }, 0); c.restore(); },
  };
  P.reg('e4d_denkbild', (c, o) => { const f = bilder[o.bild || 'gras']; if (!f) throw new Error('e4d_denkbild: ' + o.bild); c.save(); if (!o.gross) c.scale(.5, .5); c.save(); c.beginPath(); c.arc(0, 0, 200, 0, 7); c.clip(); f(c); c.restore(); for (const [b, q] of [[34, INK], [18, W]]) { c.beginPath(); c.arc(0, 0, 203, 0, 7); c.strokeStyle = col(q); c.lineWidth = b; c.stroke(); } c.restore(); });
}
// Denkblase mit Erinnerungsbild. at = Mitte, r = Radius (Bildpunkte), to = [x, y] am Kopf, t0/t1
D.denkblase = (k, o) => { const t = k.t, t0 = o.t0 || 0, t1 = o.t1 === undefined ? 1e9 : o.t1; if (t < t0 || t > t1) return; const u = weich((t - t0) / .45) * weich((t1 - t) / .3), r = (o.r || 210) * mix(.6, 1, u), [x, y] = o.at, c = k.ctx, dy = Math.sin(t * 1.1 + x) * 4; c.save(); c.globalAlpha = u;
  if (o.to) [[.0, 25], [.34, 18], [.62, 12]].forEach(([v, g], i) => { const L = Math.hypot(o.to[0] - x, o.to[1] - y), a = (r + 38 + v * (L - r - 38)) / L; if (t > t0 + (2 - i) * .1) T.shape(c, T.ell(x + (o.to[0] - x) * a, y + dy + (o.to[1] - y) * a, g), '#ffffff', { lw: 7, sh: false }); });
  c.translate(x, y + dy); c.scale(r / 200, r / 200); T.P.draw(c, 'e4d_denkbild', { bild: o.bild, gross: 1 }, t); c.restore(); };
module.exports = D;
