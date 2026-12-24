// Gemeinsame Teile fuer die Kapitel post, spiel, frage, ohren, schild (Folge 3, Teil C).
/*
Einbinden (in jeder Kapiteldatei, mehrfach harmlos):
  const E3 = require('./_e3c');
  module.exports = (S, T) => { E3.init(T); ... };
400 Einheiten = 1 m. k.prop-Optionen duerfen Keyframes sein. Alles ist eine reine Funktion der Zeit.

AUTO
  E3.auto(k, { welt | at, blick | zu | dreh, fahrer, raus, ... })  Auto mit Fahrer; heisst auch E3.autoMitFahrer
    welt: [x, y, z] oder Keyframes = Boden unter der Automitte (im Teich: Punkt auf dem WASSERSPIEGEL, z. B. z = -.25)
    blick: Fahrtrichtung in Grad (0 = +x, 90 = +y, -90 = -y), auch Keyframes; zu: [x, y]; dreh: Winkel zur Kamera (0 = Front, 90 = Profil nach rechts, -90 = nach links, 180 = Heck)
    Der Fahrer sitzt links (deutsches Auto): sein Fenster sieht man, wenn das Auto im Bild nach LINKS zeigt oder schraeg nach links wegfaehrt.
    fahrer: { name: 'fahrer', emo, kopf, look, talk, ... } alle Optionen von k.actor (kopf relativ zur Fahrtrichtung: Auto nach links, kopf 60 = schaut zur Kamera); fahrer: false = leer
    raus: 0..1 lehnt sich aus dem Fenster (zum Reden .6-1); arm: false = kein Ellbogen auf der Tuer; fenster: 'zu'
    rad: Radwinkel (fehlt er, rollen die Raeder passend zum Weg), nick: Grad (+ = Nase runter), farbe, s, licht: true (Scheinwerfer), ruettel: 1 (Motor laeuft)
    wasser: 0..1 sinkt ein (1 = bis zu den Tueren) mit Wasserlinie und Ringen; seerose: true/false (Vorgabe: ab wasser .6)
    -> { x, y, head: [x, y], ppm, punkt(vor, links, hoch) } ; punkt liefert Bildpunkte am Auto in m, z. B. Dach punkt(-.4, 0, 1.5), Haube punkt(1.3, 0, .88)
  k.prop('e3c_auto', { at | welt, dreh, rad, wasser, ... })  dasselbe ohne Fahrer (ohne echte Perspektive)
TIERE
  k.prop('e3c_ente', { welt | at, blick | dreh, kopf, art: 'erpel' | 'ente', steht, schnabel: 0..1, lid: .5, look: [x, y], ruhig })  Ursprung = Wasserlinie (steht: true = Fuesse)
    dreh wie bei Figuren (90 = nach rechts), kopf Grad relativ zum Koerper, bis +-150
    auf dem Wasser schatten: 0 angeben
  E3.kuh(k, { welt | at, kopf, kauen: 0..1, lid: .45, look: [x, y], ohren: -1..1, heben, fressen: 0..1, halm: true, phase, flip })  Ursprung = Boden unter dem Bauch, Koerper nach rechts
    kopf ABSOLUT im Bild: 90 = Profil nach rechts, 0 = in die Kamera, -40 = darueber hinaus. flip: true spiegelt alles. mit blick/zu waehlt sie die Seite selbst.
    Aufhoeren zu kauen: kauen: [[2, 1], [2.25, 0]]; mitten im Kauen erstarren: kauen: 1, phase: 1.6 (Unterkiefer steht schief)
    Kopfmitte: etwa 1.18 m vor der Koerpermitte, 1.62 m hoch (fuer Grossaufnahmen).
    -> { x, y, s, ppm, kopf: [x, y] im Bild } ; k.prop('e3c_kuh', {...}) geht auch, dann breit: .85, kontakt: 0, weit: 2.4 mitgeben (sonst sitzt ein dunkler Fleck unter dem Bauch)
KLEINES (Ursprung = Mitte, gehen auch in hold)
  'e3c_brief' { farbe, rueck, herz, n: 3 = Faecher }   'e3c_posttasche' { farbe }   'e3c_heft' { farbe }   'e3c_ohrenschuetzer' { dreh }   'e3c_ball' { spin, platt }   'e3c_halm' { farbe, l, bieg }
AUSSEHEN (sp) und Zusaetze
  k.actor('du14', { sp: E3.SP.ohren, ... })     Gehoerschutz auf dem Kopf (sp.gehoer), alle Winkel
  k.actor('du14', { sp: E3.SP.trikot, ... })    Torwart: Bild-links rot, Bild-rechts gruen, Rueckennummer, Handschuhe
  k.actor('lotte', { sp: E3.SP.schlafanzug, ... })
  k.actor('du14', { ...E3.tasche(), ... })      Umhaengetasche (belegt behind + mid); { seite: 'L' | 'R', farbe, briefe }
  mehrere sp mischen: sp: { ...E3.SP.trikot, ...E3.SP.ohren }
MUETZE UEBER DIE NASE
  k.actor('lotte', { welt, ruhig: true, ...E3.muetzeZug(k, t0, dauer = 1, { name: 'lotte', arme: 'down', sp }) })
    liefert arms (Haende gehen ab t0 - .45 an den Rand, ziehen t0..t0+dauer, sinken) und sp { muetze, runter, dims }. Eigenes arms/sp danach NICHT mehr angeben (sp als Zusatz oben mitgeben).
    { zurueck: true } schiebt sie wieder hoch. Fester Zustand: sp: { runter: 1 } (Muetze der Leitung). sp.bommel (Radius, Vorgabe 28) macht den Bommel groesser.
PUBLIKUM
  E3.menge(k, { x0, x1, y, z, reihen, stufe, tiefe, dichte, jubel, blick })   zuerst zeichnen, danach die Figuren davor
    Reihe 0 steht bei y auf Hoehe z, jede weitere tiefe m dahinter (+y) und stufe m hoeher; dichte = Abstand in m (.55); jubel 0..1 (0 ruhig, 1 Arme hoch, auch Keyframes)
    blick: Welt-Blickrichtung in Grad (-90 = nach vorn) oder [x, y] = alle schauen dorthin (auch Ball); rot: Drehung der ganzen Tribuene; fans: 'gemischt' | 'rot' | 'gruen' | false; seed; luecken: 0..1
    Tribuene Sportplatz: E3.menge(k, { x0: -40, x1: 40, y: 28.4, z: .4, reihen: 7, stufe: .4, tiefe: .8, jubel: 1 })
*/
const R = require('../../engine/rig'), R2 = require('../../engine/rig2'), P = require('../../engine/props'), F3 = require('../../engine/fahrt');
const { createCanvas } = require('@napi-rs/canvas');
const { shape, line, rr, ell, poly, smooth, tube, col, shade, INK, hand } = R;
const D = Math.PI / 180, W = 1920, H = 1080, lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), st01 = R2.st01, sgn = v => v < 0 ? -1 : 1, norm = R2.norm;
const isKf = v => Array.isArray(v) && Array.isArray(v[0]) && typeof v[0][0] === 'number', wert = (v, t, d) => v === undefined ? d : isKf(v) ? require('../../engine/core').kf(v, t) : v;
const zufall = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function huelle(pts) { // konvexe Huelle
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), q = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = L => { const s = []; for (const v of L) { while (s.length > 1 && q(s[s.length - 2], s[s.length - 1], v) <= 0) s.pop(); s.push(v); } s.pop(); return s; }; return h(p).concat(h(p.reverse()));
}
const strichzug = (c, L, w, f, o = {}) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (o.zu) c.closePath(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col(f || INK); c.lineWidth = w * (f ? 1 : R.Look.strich); c.stroke(); };

const doppel = (c, L, w, f) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col(INK); c.lineWidth = w + 16 * R.Look.strich; c.stroke(); c.strokeStyle = col(f); c.lineWidth = w; c.stroke(); };

// ======================================================= AUTO =======================================================
// Kleiner Drahtkoerper in Metern: v = nach vorn, l = nach links (Fahrerseite), h = hoch. pr(v, l, h) -> [x, y, naehe] in Einheiten; auge = Blick zum Betrachter
const rund = (p, n) => { const o = [], N = p.length; for (let i = 0; i < N - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(N - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, u = 1 - t; o.push([0, 1].map(k => u * u * u * b[k] + 3 * u * u * t * (b[k] + (d[k] - a[k]) / 6) + 3 * u * t * t * (d[k] - (e[k] - b[k]) / 6) + t * t * t * d[k])); } } o.push(p[N - 1]); return o; };
const UMRISS = rund([[1.66, .25], [1.87, .34], [1.90, .56], [1.85, .71], [1.68, .80], [1.25, .86], [.86, .89], [-1.50, .885], [-1.70, .855], [-1.84, .75], [-1.88, .52], [-1.84, .34], [-1.66, .25]], 4);
const innen = (a, b) => UMRISS.map(([v, h]) => [v * a, lerp(h, .56, b)]), LAGEN = [[.66, UMRISS], [.765, innen(.982, .025)], [.81, innen(.942, .085)]], SEITE = LAGEN[2][1], LS = .81, LM = .66; // Kante in zwei Stufen gerundet
const DACH = rund([[.84, .885], [.52, 1.165], [.24, 1.385], [.08, 1.455], [-.45, 1.49], [-1.0, 1.465], [-1.22, 1.395], [-1.42, 1.15], [-1.61, .885]], 3), HAUS = { v0: .84, v1: .22, w0: -1.61, w1: -1.21, h0: .885, h1: 1.40, l0: .745, l1: .635 }, hl = h => lerp(HAUS.l0, HAUS.l1, (h - HAUS.h0) / (HAUS.h1 - HAUS.h0));
const FENSTER = [[[.60, .93], [.17, 1.39], [-.44, 1.39], [-.44, .93]], [[-.56, .93], [-.56, 1.39], [-1.16, 1.39], [-1.43, 1.10], [-1.43, .93]]];
function autoMalen(c, o, t, pr, auge, pw) {
  const f = o.farbe || '#a7afbf', f2 = shade(f, -.34), glas = '#cfeeff', rad = o.rad || 0, X = (a) => pr(a[0], a[1], a[2]), eps = 1e-6;
  const sieht = (n, m) => { const e = auge.dir || [auge.pos[0] - m[0], auge.pos[1] - m[1], auge.pos[2] - m[2]]; return n[0] * e[0] + n[1] * e[1] + n[2] * e[2] > eps; };
  const normale = (q, mitte) => { let n = [0, 0, 0]; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }); const g = q.reduce((s, p) => s.map((v, i) => v + p[i] / q.length), [0, 0, 0]), L = Math.hypot(...n) || 1; n = n.map(v => v / L); if (n.reduce((s, v, i) => s + v * (g[i] - mitte[i]), 0) < 0) n = n.map(v => -v); return [n, g]; };
  const flaechen = (F, mitte) => F.map(q => { const [n, g] = normale(q.p, mitte); return { ...q, n, g, da: sieht(n, g), x: q.p.map(X) }; }).filter(q => q.da);
  const ton = q => q.f || (q.n[2] > .55 ? shade(f, .24) : Math.abs(q.n[1]) > .8 ? f : q.n[2] > .2 ? shade(f, .08) : shade(f, q.n[0] > 0 ? -.07 : -.14));
  const malen = L => { for (const q of L) { c.beginPath(); poly(q.x)(c); c.lineJoin = 'round'; c.strokeStyle = col(INK); c.lineWidth = 18 * R.Look.strich + 8; c.stroke(); } for (const q of L) { c.beginPath(); poly(q.x)(c); c.fillStyle = c.strokeStyle = col(ton(q)); c.lineWidth = 8; c.fill(); c.stroke(); } };
  const flach = (pts, fuell, lw = 6) => { const [n, g] = normale(pts, [0, 0, .7]); if (!sieht(n, g)) return false; const x = pts.map(X); c.beginPath(); poly(x)(c); if (fuell) { c.fillStyle = col(fuell); c.fill(); } if (lw) strichzug(c, x, lw, null, { zu: 1 }); return x; };
  const linie3 = (pts, w, fa) => strichzug(c, pts.map(X), w, fa);
  // ---- Karosserie
  const K = [], n = UMRISS.length, streifen = (A, B, la, lb, ff) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (const d of [-1, 1]) K.push({ p: [[A[i][0], d * la, A[i][1]], [A[j][0], d * la, A[j][1]], [B[j][0], d * lb, B[j][1]], [B[i][0], d * lb, B[i][1]]], f: i === n - 1 ? '#2b2a4a' : undefined }); } }; streifen(LAGEN[0][1], LAGEN[1][1], LAGEN[0][0], LAGEN[1][0]); streifen(LAGEN[1][1], LAGEN[2][1], LAGEN[1][0], LAGEN[2][0]); for (let i = 0; i < n; i++) { const j = (i + 1) % n, [a, b] = [UMRISS[i], UMRISS[j]], ff = i === n - 1 ? '#2b2a4a' : undefined; K.push({ p: [[a[0], -LM, a[1]], [a[0], LM, a[1]], [b[0], LM, b[1]], [b[0], -LM, b[1]]], f: ff }); }
  for (const d of [-1, 1]) K.push({ p: SEITE.map(q => [q[0], d * LS, q[1]]), f });
  const mK = [0, 0, .56], mH = [-.4, 0, 1.15], H0 = HAUS, korp = flaechen(K, mK), nahSeite = [-1, 1].filter(d => sieht([0, d, 0], [0, d * LS, .6]));
  const vorne = sieht([1, 0, 0], [.6, 0, 1]), weitS = sieht([0, 1, 0], [0, 0, 1]) ? 1 : -1;
  // ---- Raeder
  const RV = [1.16, -1.17], RR = .30, kreis = (v, l, r, h = .30) => { const p = []; for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; p.push([v + Math.cos(a) * r, l, h + Math.sin(a) * r]); } return p; };
  const reifen = (v, d) => { shape(c, poly(huelle([...kreis(v, d * .80, RR), ...kreis(v, d * .58, RR)].map(X))), '#2f2d4d', { shW: 16 }); };
  for (const v of RV) for (const d of [-1, 1]) reifen(v, d);
  // ---- Haus (Dach und Scheiben)
  const hausF = () => { const h = H0, F = [], lr = q => hl(Math.min(q[1], h.h1)) - .035 - .16 * cl((q[1] - 1.36) / .1), hs = q => Math.min(q[1], h.h1), m = DACH.length;
    for (const d of [-1, 1]) { F.push({ p: DACH.map(q => [q[0], d * hl(hs(q)), hs(q)]), f }); for (let i = 0; i < m - 1; i++) { const a = DACH[i], b = DACH[i + 1]; F.push({ p: [[a[0], d * hl(hs(a)), hs(a)], [b[0], d * hl(hs(b)), hs(b)], [b[0], d * lr(b), b[1]], [a[0], d * lr(a), a[1]]] }); } }
    for (let i = 0; i < m - 1; i++) { const a = DACH[i], b = DACH[i + 1]; F.push({ p: [[a[0], -lr(a), a[1]], [a[0], lr(a), a[1]], [b[0], lr(b), b[1]], [b[0], -lr(b), b[1]]] }); }
    malen(flaechen(F, mH));
    const quer = (va, vb) => { const p = (l, u) => [lerp(va, vb, u), l * lerp(h.l0, h.l1, u), lerp(h.h0, h.h1, u)]; return [p(-.86, .10), p(.86, .10), p(.84, .92), p(-.84, .92)]; };
    const scheiben = [{ p: quer(h.v0, h.v1), art: 'vorn' }, { p: quer(h.w0, h.w1), art: 'heck' }]; for (const d of [-1, 1]) FENSTER.forEach((q, i) => scheiben.push({ p: q.map(([v, hh]) => [v, d * hl(hh), hh]), art: i ? 'hinten' : d > 0 ? 'fahrer' : 'beifahrer', d }));
    for (const s of scheiben) { const [nn, g] = normale(s.p, mH); if (!sieht(nn, g)) continue; const x = s.p.map(X), offen = s.art === 'fahrer' && o.fenster !== 'zu'; c.save(); c.beginPath(); poly(x)(c); c.clip(); c.fillStyle = col('#4d5480'); c.fillRect(-3000, -3000, 6000, 6000);
      for (const q of scheiben) { if (q === s) continue; const [n2, g2] = normale(q.p, mH); if (sieht(n2, g2)) continue; c.beginPath(); poly(q.p.map(X))(c); c.fillStyle = col('#a9cfe6'); c.fill(); strichzug(c, q.p.map(X), 5, 'rgba(42,20,104,.55)', { zu: 1 }); } // Fenster gegenueber
      const sitz = (v, l) => { const b = [[v, l - .2, .7], [v, l + .2, .7], [v - .12, l + .2, 1.10], [v - .12, l - .2, 1.10], [v - .16, l + .11, 1.12], [v - .16, l - .11, 1.12], [v - .17, l + .11, 1.27], [v - .17, l - .11, 1.27], [v - .27, l - .1, 1.2], [v - .2, l - .2, .7]].map(X); shape(c, poly(huelle(b)), '#5f6284', { lw: 6, shW: 14 }); };
      const blickVon = d => sieht([0, d, 0], [0, 0, 1.1]); const reihe = blickVon(1) ? [-1, 1] : [1, -1]; for (const d of reihe) { sitz(-.34, d * .36); if (d > 0) { const fahr = () => { if (o.fahrerMalen && !(o.fenster !== 'zu' && o.raus > .12)) o.fahrerMalen(c, 0); }; if (vorne) fahr(); const lk = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 2; lk.push([.44 - Math.sin(a) * .06, .36 + Math.cos(a) * .17, .99 + Math.sin(a) * .15]); } doppel(c, lk.map(X), 11, '#4a4a6e'); if (!vorne) fahr(); } }
      if (!offen) { c.fillStyle = col(glas); c.globalAlpha = o.fahrerMalen ? .22 : .42; c.fillRect(-3000, -3000, 6000, 6000); c.globalAlpha = .6; const [a, b, , d] = x, m = (u, w) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * w, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * w]; c.beginPath(); poly([m(.08, .95), m(.08, .55), m(.55, -.2), m(.85, -.2)])(c); c.fillStyle = col('rgba(255,255,255,.55)'); c.fill(); c.globalAlpha = 1; }
      c.restore(); strichzug(c, x, 9, null, { zu: 1 }); } };
  const unten = auge.pos && auge.pos[2] < .95; if (unten) hausF(); malen(korp);
  // ---- Einzelheiten auf den Flaechen
  for (const d of nahSeite) { const S = SEITE.map(q => X([q[0], d * LS, q[1]])), L = LS + .002; c.save(); c.beginPath(); poly(S)(c); c.clip(); // Schattenkante unten, Lichtkante oben
    c.beginPath(); poly([[2, .26], [2, .47], [0, .43], [-2, .47], [-2, .2]].map(q => X([q[0], d * L, q[1]])))(c); c.fillStyle = col('rgba(52,16,130,.18)'); c.fill(); c.beginPath(); poly([[1.7, .80], [.8, .845], [-1.7, .845], [-1.7, .80], [.8, .79]].map(q => X([q[0], d * L, q[1]])))(c); c.fillStyle = col('rgba(255,255,255,.34)'); c.fill();
    for (const v of RV) { c.beginPath(); poly(kreis(v, d * L, .375).map(X))(c); c.fillStyle = col('#26233f'); c.fill(); strichzug(c, kreis(v, d * L, .375).map(X), 7, null, { zu: 1 }); } c.restore();
    linie3([[.64, d * L, .82], [.60, d * L, .42], [.52, d * L, .32], [-.46, d * L, .32], [-.50, d * L, .82]], 6); linie3([[-.50, d * L, .82], [-.52, d * L, .52], [-.72, d * L, .36]], 0.01);
    linie3([[-.40, d * (L + .02), .74], [-.22, d * (L + .02), .74]], 17); linie3([[-.40, d * (L + .02), .74], [-.22, d * (L + .02), .74]], 7, shade(f, .3));
    for (const v of RV) { const m = X([v, d * .83, .3]), q = kreis(v, d * .83, RR).map(X); shape(c, poly(q), '#2f2d4d', { shW: 16 }); shape(c, poly(kreis(v, d * .835, .175).map(X)), '#dfe4ee', { lw: 7, shW: 12 }); for (let i = 0; i < 5; i++) { const a = -rad + i * Math.PI * .4; linie3([[v + Math.cos(a) * .05, d * .84, .3 + Math.sin(a) * .05], [v + Math.cos(a) * .13, d * .84, .3 + Math.sin(a) * .13]], 8); } }
  }
  const vf = l => 1.875 - .10 * Math.pow(cl((Math.abs(l) - .4) / .4), 2), vr = l => -1.865 + .08 * Math.pow(cl((Math.abs(l) - .4) / .4), 2), quer = (v, l0, l1, h0, h1, k = 4) => { const p = []; for (let i = 0; i <= k; i++) p.push([v(lerp(l0, l1, i / k)), lerp(l0, l1, i / k), h0]); for (let i = k; i >= 0; i--) p.push([v(lerp(l0, l1, i / k)) - (h1 > .7 ? .02 * sgn(v(0)) : 0), lerp(l0, l1, i / k), h1]); return p; };
  const fr = flach(quer(vf, -.70, .70, .30, .42), f2); if (fr) { flach(quer(vf, -.34, .34, .52, .60), '#3b3f66'); flach(quer(vf, -.25, .25, .31, .43), '#ffffff', 5); linie3([[1.89, -.16, .37], [1.89, -.05, .37]], 7); linie3([[1.89, .02, .37], [1.89, .16, .37]], 7); }
  const he = flach(quer(vr, -.70, .70, .30, .44), f2); if (he) { flach(quer(vr, -.25, .25, .52, .64), '#ffffff', 5); linie3([[-1.89, -.16, .58], [-1.89, -.05, .58]], 7); linie3([[-1.89, .02, .58], [-1.89, .16, .58]], 7); linie3([[-1.85, -.12, .76], [-1.85, .12, .76]], 15); linie3([[-1.85, -.12, .76], [-1.85, .12, .76]], 6, shade(f, .3)); shape(c, ell(...X([-1.87, -.5, .27]).slice(0, 2), 14, 11), '#3b3f66', { lw: 6, sh: false }); }
  // Leuchten laufen um die Ecke: vorn/hinten + nahe Seite als eine Form
  for (const [vq, da, seite, fa] of [[1, fr, [1.735, 1.69], o.licht ? '#fffbe0' : '#fff1c4'], [-1, he, [-1.745, -1.66], o.bremse ? '#ff3b3b' : '#ff6a6a']]) for (const d of [-1, 1]) { const nah = nahSeite.includes(d), p = []; if (!da && !nah) continue; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, C = Math.cos(a), S = Math.sin(a), l = d * (.575 + (vq > 0 ? C * .125 : cl(C * 1.5, -1, 1) * .115)), h = vq > 0 ? .655 + S * .092 : .68 + cl(S * 1.5, -1, 1) * .09; if (da) p.push([(vq > 0 ? vf(l) : vr(l)) + vq * .005, l, h]); if (nah) p.push([lerp(seite[0], seite[1], .5 + .5 * C), d * (LS + .004), h * .98 + .01]); } if (nah && !da) for (const h of [.6, .72]) p.push([vq * (vq > 0 ? 1.80 : 1.79), d * .76, h]); shape(c, poly(huelle(p.map(X))), fa, { lw: 7, shW: 12 }); }
  if (!unten) { if (sieht([.1, 0, 1], [1.2, 0, .87])) linie3([[1.62, -.42, .815], [.92, -.5, .885]], 5, 'rgba(42,20,104,.45)'), linie3([[1.62, .42, .815], [.92, .5, .885]], 5, 'rgba(42,20,104,.45)'); if (o.seerose && !vorne) seerose(c, X([1.22, .10, .87]), 1); spiegel(-weitS); hausF(); }
  // ---- Spiegel, Fahrer aus dem Fenster
  if (o.seerose && (vorne || unten)) seerose(c, X([1.22, .10, .87]), 1);
  if (vorne || unten) spiegel(-weitS); spiegel(weitS);
  function spiegel(d) { const q = X([.60, d * .90, .97]), an = X([.60, d * .74, .93]); line(c, [an.slice(0, 2), q.slice(0, 2)], 16); shape(c, poly(huelle([[.66, .86, .91], [.66, .99, .91], [.56, .86, .91], [.56, .99, .91], [.65, .86, 1.03], [.65, .97, 1.03], [.57, .86, 1.03], [.57, .97, 1.03]].map(p => X([p[0], d * p[1], p[2]])))), f, { lw: 8, shW: 12 }); }
  if (nahSeite.includes(1) && o.fahrerMalen && o.fenster !== 'zu') { const a = X([.62, .76, .925]), b = X([-.46, .76, .925]);
    if (o.raus > .12) { c.save(); c.beginPath(); const ax = [a, b].sort((p, q) => p[0] - q[0]), m = (ax[1][1] - ax[0][1]) / Math.max(1, ax[1][0] - ax[0][0]), Y = x => ax[0][1] + (x - ax[0][0]) * cl(m, -1, 1); c.moveTo(-3000, -4000); c.lineTo(-3000, Y(-3000)); c.lineTo(3000, Y(3000)); c.lineTo(3000, -4000); c.closePath(); c.clip(); o.fahrerMalen(c, o.raus); c.restore(); }
    if (o.arm) { const e = X([-.40, .80, .955]), q = X([.10, .86, .945]), m = X([-.2, .86, .955]), g = Math.hypot(q[0] - e[0], q[1] - e[1]) / 200; tube(c, e, m, q, 42, o.arm.c); hand(c, 'relax', q[0], q[1], Math.atan2(q[1] - e[1] + 14, q[0] - e[0]), sgn(q[0] - e[0]), .78, o.arm.haut); } }
  if (o.licht && fr) for (const d of [-1, 1]) { const q = X([1.9, d * .56, .655]); c.beginPath(); c.arc(q[0], q[1], 95, 0, 7); const gr = c.createRadialGradient(q[0], q[1], 8, q[0], q[1], 95); gr.addColorStop(0, 'rgba(255,248,200,.75)'); gr.addColorStop(1, 'rgba(255,248,200,0)'); c.fillStyle = gr; c.fill(); }
}
function seerose(c, q, s) { s *= q[3] || 1; c.save(); c.translate(q[0], q[1]); c.scale(s, s); shape(c, k => { k.moveTo(0, 0); k.ellipse(0, 0, 104, 34, 0, .5, 5.95); k.closePath(); }, '#4fae5b', { lw: 8, shW: 18 }); line(c, [[0, 0], [-70, -8]], 4, '#2f8a45'); line(c, [[0, 0], [-40, 18]], 4, '#2f8a45'); line(c, [[0, 0], [-30, -20]], 4, '#2f8a45'); c.translate(18, -8); for (const [a, l] of [[-64, 44], [64, 44], [-36, 56], [36, 56], [0, 60]]) { c.save(); c.rotate(a * D); shape(c, smooth([[0, 4], [-15, -l * .5], [0, -l], [15, -l * .5]]), a % 60 ? '#ffd0e2' : '#ffb3d1', { lw: 6, shW: 8 }); c.restore(); } shape(c, ell(0, -10, 13, 10), '#ffd23e', { lw: 5, sh: false }); c.restore(); }
// Wasser: Ringe unter dem Auto, dann Auto oberhalb der Wasserlinie, dann Schaumkante. pw(v, l) = Bildpunkt auf dem Wasserspiegel
function imWasser(c, t, pw, k, male) {
  const fuss = q => { const p = []; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, C = Math.cos(a), S = Math.sin(a); p.push(pw(1.90 * sgn(C) * Math.pow(Math.abs(C), .5) * q[0], .82 * sgn(S) * Math.pow(Math.abs(S), .5) * q[1])); } return p; };
  const a = fuss([1.01, 1.03]); c.save(); c.globalAlpha *= k; c.beginPath(); smooth(fuss([1.12, 1.35]))(c); c.fillStyle = col('rgba(24,58,96,.28)'); c.fill();
  for (let i = 0; i < 3; i++) { const u = (t * .33 + i / 3) % 1, q = fuss([1.05 + u * .34, 1.12 + u * .95]); c.globalAlpha = k * Math.sin(Math.PI * Math.min(1, u * 1.08)) * .8; c.beginPath(); smooth(q)(c); c.strokeStyle = col('#eafaff'); c.lineWidth = 9 - 4 * u; c.stroke(); } c.restore();
  let i0 = 0, i1 = 0; a.forEach((p, i) => { if (p[0] < a[i0][0]) i0 = i; if (p[0] > a[i1][0]) i1 = i; }); const bogen = (i, j) => { const o = []; for (let q = i; ; q = (q + 1) % a.length) { o.push(a[q]); if (q === j) break; } return o; }, m = L => L.reduce((s, p) => s + p[1], 0) / L.length;
  let A = bogen(i0, i1), B = bogen(i1, i0).reverse(), u = m(A) > m(B) ? A : B; u = u.map((p, i) => [p[0], p[1] + Math.sin(t * 2.6 + i * .5) * 5 * k]);
  const f = u[0], l = u[u.length - 1]; c.save(); c.beginPath(); c.moveTo(f[0] - 200, -4000); c.lineTo(f[0] - 200, f[1]); u.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(l[0] + 200, l[1]); c.lineTo(l[0] + 200, -4000); c.closePath(); if (k > .02) c.clip(); male(); c.restore();
  if (k > .02) { strichzug(c, u.map(p => [p[0], p[1] + 3]), 22, 'rgba(60,140,180,.45)'); strichzug(c, u.map(p => [p[0], p[1] + 2]), 11, '#f2fcff'); }
}
const orthoAuto = (w, s, off, nick) => { const S = Math.sin(w * D), Z = Math.cos(w * D), K = .07, cn = Math.cos(nick * D), sn = Math.sin(nick * D), roh = (v, l, h) => { const d = v * Z - l * S; return [(l * Z + v * S) * 400 * s, (-h + d * K) * 400 * s, d]; }; return { pr: (v, l, h) => roh(v * cn + (h - .3) * sn, l, (h - .3) * cn - v * sn + .3 + off), pw: (v, l) => roh(v, l, 0), auge: { dir: [Z * cn - K * sn, -S, K * cn + Z * sn] } }; };
const autoWerte = (o, t) => { const wa = cl(o.wasser || 0), ru = o.ruettel ? Math.sin(t * 61) * .004 : 0; return { wa, off: -.50 * wa + ru + (wa > .3 ? Math.sin(t * 1.5) * .008 : 0), nick: (o.nick || 0) + wa * 2.2 + (wa > .3 ? Math.sin(t * 1.1) * .5 : 0), seerose: o.seerose === undefined ? wa > .6 : o.seerose }; };
function autoZeichnen(c, o, t, p) { const v = autoWerte(o, t), m = () => autoMalen(c, { ...o, seerose: v.seerose }, t, p.pr, p.auge, p.pw); if (v.wa > .001) imWasser(c, t, p.pw, cl(v.wa * 3), m); else m(); }

function auto(k, o = {}) {
  const tt = o.free ? k.t : k.wt, n = (v, d) => wert(v, tt, d), q3 = k.q3 && o.welt !== undefined, s = n(o.s, 1), e = { ...o, wasser: n(o.wasser, 0), nick: n(o.nick, 0), raus: n(o.raus, 0), rad: n(o.rad, undefined) }, v = autoWerte(e, tt), sp0 = o.fahrer === false ? null : { name: 'fahrer', ...(o.fahrer || {}) };
  let p, w, pm, bild, fx, fy, pmS = null;
  if (q3) { // echte Perspektive der Fahrtkamera
    p = F3.stand(k, o, tt, 1.5); const K = k.q3.kam, g = Math.atan2(K[1] - p.P[1], K[0] - p.P[0]) / D; let b; if (o.zu !== undefined) { const z = F3.ortWelt(k, o.zu, tt); b = Math.atan2(z[1] - p.P[1], z[0] - p.P[0]) / D; } else b = o.blick !== undefined ? n(o.blick) : g + n(o.dreh, -90);
    w = norm(b - g); fx = Math.cos(b * D); fy = Math.sin(b * D); const cn = Math.cos(v.nick * D), sn = Math.sin(v.nick * D), ca = Math.cos(p.nei), sa = Math.sin(p.nei), U = 400 / p.ppm;
    const lok = q => { const X = q.x - p.x, Y = q.y - p.y; return [(X * ca + Y * sa) * U, (-X * sa + Y * ca) / p.ys * U, -q.z, q.ppm / p.ppm]; }, welt = (a, l, h) => [p.P[0] + (fx * a - fy * l) * s, p.P[1] + (fy * a + fx * l) * s, p.P[2] + h * s];
    const nick = (a, h) => [a * cn + (h - .3) * sn, (h - .3) * cn - a * sn + .3 + v.off], dx = (K[0] - p.P[0]) / s, dy = (K[1] - p.P[1]) / s, av = dx * fx + dy * fy, al = -dx * fy + dy * fx, ah = (K[2] - p.P[2]) / s - v.off - .3;
    bild = (a, l, h) => { const [A, B] = nick(a, h), q = F3.projekt(K, welt(A, l, B)); return [q.x, q.y]; };
    pm = { pr: (a, l, h) => { const [A, B] = nick(a, h); return lok(F3.projekt(K, welt(A, l, B))); }, pw: (a, l) => lok(F3.projekt(K, welt(a, l, 0))), auge: { pos: [av * cn - ah * sn, al, av * sn + ah * cn + .3] } };
    if (e.rad === undefined) { const a = F3.ortWelt(k, o.welt, 0), q = isKf(o.welt) ? Math.hypot(p.P[0] - a[0], p.P[1] - a[1]) : 0; e.rad = q / .3 / s * (((p.P[0] - a[0]) * fx + (p.P[1] - a[1]) * fy) < 0 ? -1 : 1); }
  } else { p = k._at(o.at || [960, 940, 330], tt); w = n(o.dreh, -90); pm = orthoAuto(w, s, v.off, v.nick); if (e.rad === undefined) { const a = k._at(o.at || [960, 940, 330], 0); e.rad = Math.hypot(p.x - a.x, p.y - a.y) / p.ppm / .3 / s; } bild = (a, l, h) => { const q = pm.pr(a, l, h); return [p.x + n(o.dx, 0) + q[0] * p.ppm / 400, p.y + n(o.dy, 0) + q[1] * p.ppm / 400]; }; }
  let kopfLokal = null;
  if (sp0) { const { name, kopf = 0, ...rest } = sp0, sp = { ...k.E.cast[name], ...(rest.sp || {}) }, B = { ...R.BUILDS[sp.build || 'teen'], ...(sp.dims || {}) }; if (!k.E.cast[name]) throw new Error('Figur fehlt in cast.js: ' + name);
    e.raus = cl(e.raus); e.arm = o.arm === false || v.wa > .99 && o.arm === undefined && 0 ? null : { c: sp.sleeve || sp.top || '#b9c0cf', haut: sp.skin || '#f3c6a0' };
    e.fahrerMalen = (c, raus) => { const g = lerp(.60, .78, raus), u = (sp.h || B.h) / R.unitsTall(B) * g, S = pm.pr(lerp(-.10, .02, raus), lerp(.36, .74, raus), lerp(1.150, 1.225, raus)), rel = (S[3] || 1) * s, alt = k.ctx; c.save(); c.translate(S[0], S[1] + (B.leg + B.th + B.hr * .9) * u * 400 * rel); k.ctx = c;
      try { k.actor(name, { ruhig: true, noidle: false, arms: 'down', ...rest, dreh: w, kopf, at: [0, 0, 400 * g * rel], shadow: false, welt: undefined }); } finally { k.ctx = alt; } c.restore(); }; }
  if (q3) { const so = k.q3.F.sonne; let ws = w; if (so) { const L = Math.hypot(so[0], so[1]) || 1e-3, K = k.q3.kam; let rx = -so[1] / L, ry = so[0] / L; if (rx * K[3] + ry * K[4] < 0) { rx = -rx; ry = -ry; } ws = Math.asin(cl(fx * rx + fy * ry, -1, 1)) / D; } pmS = orthoAuto(ws, s, v.off, v.nick); } // Schattenriss: das Auto aus Richtung der Sonne
  const malen = c => { c.save(); c.scale(p.ppm / 400, p.ppm / 400); if (pmS && c.canvas.width < 600) autoZeichnen(c, { ...e, fahrerMalen: null, arm: null }, tt, pmS); else autoZeichnen(c, e, tt, pm); c.restore(); }, keep = R.Look.freeze, ks = R.Look.strich; if (o.free) R.Look.freeze = 0;
  if (q3) { const tiefe = Math.abs(Math.cos(w * D)) * 1.7 + Math.abs(Math.sin(w * D)) * .7; R.Look.strich = F3.strich(p.ppm / 400, o.strich); if (v.wa < .3 && o.schatten !== 0) bodenschatten(k, (a, l) => F3.projekt(k.q3.kam, [p.P[0] + (fx * a - fy * l) * s, p.P[1] + (fy * a + fx * l) * s, p.P[2]]), .42 * n(o.schatten, 1) * (1 - v.wa * 3));
    F3.setzen(k, p, malen, { dx: n(o.dx, 0), dy: n(o.dy, 0), alpha: o.alpha === undefined ? undefined : n(o.alpha), schatten: v.wa > .3 ? 0 : n(o.schatten, 1), breit: .95 * s, kontakt: .5, dick: o.dick === undefined ? tiefe + .1 : o.dick, tiefe: o.tiefe, weit: 4.4 * s, gross: 2.8 * s, unten: 2.2 * s, licht: o.lichtkante }); }
  else { const c = k.ctx; c.save(); if (o.alpha !== undefined) c.globalAlpha = n(o.alpha); c.translate(p.x + n(o.dx, 0), p.y + n(o.dy, 0)); if (v.wa < .3 && o.shadow !== false) { c.beginPath(); c.save(); c.scale(p.ppm / 400, p.ppm / 400); smooth([[1.9, .8], [1.9, -.8], [-1.9, -.8], [-1.9, .8]].map(q => pm.pw(q[0], q[1])))(c); c.fillStyle = 'rgba(34,14,52,.34)'; c.fill(); c.restore(); } malen(c); c.restore(); }
  R.Look.freeze = keep; R.Look.strich = ks; const g = lerp(1.150, 1.225, e.raus || 0);
  return { x: p.x, y: p.y, z: p.z, ppm: p.ppm, dreh: w, punkt: bild, head: bild(-.04, lerp(.36, .74, e.raus || 0), g) };
}
function bodenschatten(k, proj, a) { if (a <= .01 || !k.q3.roh) return; const c = k.ctx, p = []; for (let i = 0; i < 28; i++) { const q = i / 28 * Math.PI * 2, C = Math.cos(q), S = Math.sin(q), r = proj(1.86 * sgn(C) * Math.pow(Math.abs(C), .4), .8 * sgn(S) * Math.pow(Math.abs(S), .4)); if (r.z < .3) return; p.push([r.x, r.y]); } c.save(); c.filter = 'blur(5px)'; c.beginPath(); poly(p)(c); c.fillStyle = `rgba(30,16,54,${a})`; c.fill(); c.restore(); }

// ======================================================= ENTE =======================================================
function ente(c, o, t) {
  const er = o.art !== 'ente', F = er ? { kopf: '#2f8f5f', brust: '#93603f', leib: '#dfe3ea', flug: '#aab3c4', spiegel: '#3f6fd8', schnabel: '#ffc531', schwanz: '#3b3f55' } : { kopf: '#c4935c', brust: '#b98350', leib: '#cf9f6a', flug: '#a97a48', spiegel: '#5f8fe0', schnabel: '#f2953a', schwanz: '#b98350' };
  let w = norm(o.dreh === undefined ? 90 : o.dreh), Wk = norm(w + (o.kopf || 0)); const sp = w < 0; if (sp) { c.scale(-1, 1); w = -w; Wk = -Wk; } const s = Math.sin(w * D), z = Math.cos(w * D), idle = o.ruhig ? .3 : 1, wo = o.steht ? 0 : Math.sin(t * 1.9 + (o.seed || 0)) * 4 * idle;
  if (o.steht) { for (const d of [1, -1]) { const x = d * 24 * z + (d < 0 ? 6 : -14) * s, m = s > .3 ? 1 : 0; line(c, [[x, -52], [x, -8]], 20); line(c, [[x, -52], [x, -8]], 9, '#ff9a3a'); shape(c, m ? smooth([[x - 12, -10], [x + 12, -14], [x + 42, -2], [x + 40, 6], [x - 14, 6]]) : smooth([[x - 24, 4], [x - 8, -14], [x + 8, -14], [x + 24, 4], [x, 8]]), '#ff9a3a', { lw: 7, shW: 8 }); } c.translate(0, -58); }
  else { for (let i = 0; i < 3; i++) { const u = (t * .3 + i / 3) % 1; c.save(); c.globalAlpha *= Math.sin(Math.PI * u) * .8; c.beginPath(); c.ellipse(-10 * s, 6, (lerp(78, 122, Math.abs(s))) * (1 + u * .75), 20 * (1 + u * .9), 0, 0, 7); c.strokeStyle = col('#eafaff'); c.lineWidth = 7 - 3 * u; c.stroke(); c.restore(); } c.save(); c.beginPath(); c.moveTo(-400, -500); c.lineTo(400, -500); c.lineTo(400, 4); for (let x = 400; x >= -400; x -= 20) c.lineTo(x, 4 + Math.cos(x / 95) * 10 + Math.sin(x * .05 + t * 3) * 2.5); c.closePath(); c.clip(); }
  c.save(); c.translate(0, wo);
  const S = [[-138, -92], [-102, -60], [-50, -74], [8, -84], [58, -84], [96, -58], [104, -14], [74, 26], [0, 40], [-72, 28], [-110, -8], [-128, -52]], V = [[-34, -90], [-20, -98], [0, -102], [22, -98], [48, -84], [72, -52], [78, -8], [54, 28], [0, 42], [-54, 28], [-78, -8], [-70, -56]], HB = [[-22, -104], [-10, -112], [0, -114], [12, -110], [44, -82], [72, -50], [78, -8], [54, 28], [0, 42], [-54, 28], [-78, -8], [-66, -58]];
  const kk = w <= 90 ? st01(w, 0, 90) : st01(w, 90, 180), L = w <= 90 ? V.map((p, i) => [lerp(p[0], S[i][0], kk), lerp(p[1], S[i][1], kk)]) : S.map((p, i) => [lerp(p[0], HB[i][0], kk), lerp(p[1], HB[i][1], kk)]), leib = smooth(L);
  const hx = s * 72 + (o.kopfx || 0), hy = -166 + (o.recken || 0) * -30 + Math.sin(t * 1.9 + 1) * 2 * idle, vornK = z > -.2;
  const kopf = () => {
    const hs = smooth([[s * 46 - 38, -58], [s * 58 - 33, -100], [hx - 32, hy + 24], [hx, hy + 6], [hx + 32, hy + 24], [s * 70 + 30, -96], [s * 74 + 36, -50], [s * 58, -34]]); shape(c, hs, F.kopf, { shW: 18 }); if (er) { c.save(); c.beginPath(); hs(c); c.clip(); line(c, [[s * 52 - 60, -84], [s * 62, -72], [s * 72 + 60, -88]], 22); line(c, [[s * 52 - 60, -84], [s * 62, -72], [s * 72 + 60, -88]], 11, '#ffffff'); c.restore(); }
    c.save(); c.translate(hx, hy); c.rotate((o.neig || 0) * D); const sk = Math.sin(Wk * D), ck = Math.cos(Wk * D), B = (v, l, y) => [l * ck + v * sk, y + (v * ck - l * sk) * .30], auf = cl(o.schnabel || 0), hin = Math.abs(Wk) > 96;
    const schn = () => { const un = [[38, 17], [66, 17], [86, 9], [86, -9], [66, -17], [38, -17]].flatMap(([v, l]) => [B(v * (1 - .06 * auf), l * .86, 14 + (v - 34) * auf * .62), B(v * (1 - .10 * auf), l * .8, 21 + (v - 34) * auf * .56)]); if (auf > .03) { shape(c, poly(huelle([...un, B(36, 12, 8), B(36, -12, 8)])), shade(F.schnabel, -.18), { lw: 7, shW: 8 }); const zu = [B(48, 8, 10 + auf * 8), B(74, 0, 12 + auf * 20)]; line(c, zu, 9, '#e2556a'); }
      const ob = [[36, 23, 6], [62, 21, 8], [84, 17, 12], [95, 7, 12], [95, -7, 12], [84, -17, 12], [62, -21, 8], [36, -23, 6], [40, 7, -9], [40, -7, -9], [62, 0, -2], [36, 20, 13], [84, 14, 16], [84, -14, 16], [36, -20, 13]].map(([v, l, y]) => B(v, l, y - (v - 34) * auf * .22)); shape(c, smooth(duenn(huelle(ob))), F.schnabel, { lw: 8, shW: 12 }); for (const d of [-1, 1]) { const a = B(52, d * 8, 0); if (-d * sk > -.35) { c.beginPath(); c.ellipse(a[0], a[1], 3.4, 2.6, 0, 0, 7); c.fillStyle = col(INK); c.fill(); } } };
    if (hin) schn(); shape(c, ell(0, 0, 47, 45), F.kopf, { shW: 20 }); if (!er) { c.save(); c.beginPath(); c.ellipse(0, 0, 45, 43, 0, 0, 7); c.clip(); c.fillStyle = col(shade(F.kopf, -.2)); c.beginPath(); c.ellipse(0, -44, 60, 26, 0, 0, 7); c.fill(); c.restore(); }
    const lk = o.look || [0, 0], bt = (t + (o.seed || 0) * 1.3) % 3.7, zw = bt < .15 ? Math.sin(bt / .15 * Math.PI) : 0, lid = cl(Math.max(o.lid === undefined ? .5 : o.lid, zw));
    for (const d of [-1, 1]) { const a = d * 48 + Wk, C = Math.cos(a * D); if (C < .12) continue; const x = Math.sin(a * D) * 44, y = -11, rx = 17 * (.35 + .65 * C), ry = 18; c.save(); shape(c, ell(x, y, rx, ry), '#ffffff', { lw: 7, sh: false }); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.clip(); c.beginPath(); c.ellipse(x + cl(sk * .35 + lk[0], -1, 1) * rx * .42, y + 3 + lk[1] * 6, 8 * (.5 + .5 * C), 9, 0, 0, 7); c.fillStyle = col(INK); c.fill(); if (lid > 0) { const ly = y - ry + ry * 2 * lid; c.fillStyle = col(shade(F.kopf, er ? .16 : -.12)); c.fillRect(x - 40, y - 40, 80, ly - y + 40); line(c, [[x - 40, ly], [x + 40, ly]], 7); } c.restore(); strichzug(c, [...Array(20)].map((_, i) => [x + Math.cos(i / 20 * 6.2832) * rx, y + Math.sin(i / 20 * 6.2832) * ry]), 7, null, { zu: 1 }); }
    if (!hin) schn(); c.restore(); };
  if (!vornK) kopf(); shape(c, leib, F.leib, { shW: 30 }); c.save(); c.beginPath(); leib(c); c.clip(); if (z > -.6) { c.beginPath(); c.ellipse(s * 96, -20, lerp(96, 50, Math.abs(s)), 78, 0, 0, 7); c.fillStyle = col(F.brust); c.fill(); if (er) strichzug(c, [...Array(24)].map((_, i) => [s * 96 + Math.cos(i / 24 * 6.2832) * lerp(96, 50, Math.abs(s)), -20 + Math.sin(i / 24 * 6.2832) * 78]), 5, 'rgba(42,20,104,.5)', { zu: 1 }); } if (s > .3 || z < 0) { c.beginPath(); c.ellipse(-s * 132, -86 + Math.max(0, -z) * -14, 44, 40, 0, 0, 7); c.fillStyle = col(F.schwanz); c.fill(); } c.beginPath(); leib(c); c.strokeStyle = col(INK); c.lineWidth = 9 * R.Look.strich; c.stroke(); c.restore(); strichzugPfad(c, leib);
  const fl = (x, br, m) => { c.save(); c.translate(x, 0); c.scale(br * m, 1); const p = smooth([[58, -44], [34, -72], [-20, -70], [-84, -66], [-104, -50], [-66, -14], [-6, 0], [44, -12]]); shape(c, p, F.flug, { lw: 8, shW: 18 }); c.save(); c.beginPath(); p(c); c.clip(); shape(c, poly([[-66, -40], [-26, -40], [-34, -10], [-74, -14]]), F.spiegel, { lw: 6, sh: false }); c.restore(); line(c, [[-84, -56], [-30, -52], [16, -50]], 5, shade(F.flug, -.3)); line(c, [[2, -14], [22, -26], [36, -44]], 5, shade(F.flug, -.3)); c.restore(); };
  if (s > .28) fl(-12 * s, lerp(.45, 1, st01(s, .28, 1)), 1); else for (const d of [-1, 1]) { shape(c, smooth([[d * 56, -66], [d * 80, -50], [d * 84, -14], [d * 66, 4], [d * 58, -22]]), F.flug, { lw: 8, shW: 10 }); }
  if (er && s > .4) line(c, [[-112 * s, -70], [-124 * s, -116], [-92 * s, -108]], 9);
  if (vornK) kopf(); c.restore();
  if (!o.steht) { c.restore(); const b = lerp(80, 112, Math.abs(s)), u = [...Array(15)].map((_, i) => { const x = lerp(-b, b, i / 14); return [x, 4 + Math.cos(x / 95) * 10 + Math.sin(x * .05 + t * 3) * 2.5]; }); strichzug(c, u, 14, 'rgba(60,140,180,.4)'); strichzug(c, u, 7, '#f2fcff'); }
}
const duenn = p => { const o = []; for (const q of p) if (!o.length || Math.hypot(q[0] - o[o.length - 1][0], q[1] - o[o.length - 1][1]) > 7) o.push(q); return o.length > 3 ? o : p; };
const strichzugPfad = (c, p, w = 9, f) => { c.beginPath(); p(c); c.lineJoin = 'round'; c.strokeStyle = col(f || INK); c.lineWidth = w * (f ? 1 : R.Look.strich); c.stroke(); };

// ======================================================= KUH =======================================================
const KF = [[0, -128], [58, -122], [94, -84], [98, -36], [82, 14], [74, 58], [84, 100], [66, 142], [0, 158], [-66, 142], [-84, 100], [-74, 58], [-82, 14], [-98, -36], [-94, -84], [-58, -122]];
const KS = [[6, -130], [56, -112], [84, -66], [106, -16], [132, 32], [160, 72], [174, 110], [158, 146], [112, 158], [62, 142], [18, 108], [-20, 80], [-64, 48], [-98, 0], [-98, -62], [-56, -116]];
const MF = [[0, 58], [52, 56], [90, 80], [90, 122], [58, 154], [0, 164], [-58, 154], [-90, 122], [-90, 80], [-52, 56]], MS = [[120, 46], [154, 50], [180, 80], [184, 116], [162, 150], [116, 164], [80, 152], [68, 124], [76, 90], [94, 58]];
const JF = [[-58, 118], [58, 118], [64, 160], [40, 190], [0, 198], [-40, 190], [-64, 160]], JS = [[52, 118], [158, 124], [154, 164], [132, 188], [98, 194], [60, 178], [36, 146]];
function kuhkopf(c, o, t, W) {
  if (W < 0) { c.scale(-1, 1); W = -W; o = { ...o, look: o.look ? [-o.look[0], o.look[1]] : undefined }; } W = Math.min(W, 100);
  const fell = o.fell || '#a8643c', dunkel = shade(fell, -.3), hell = '#fff4e2', rosa = '#f6b9b0', k = st01(W, 0, 90), s = Math.sin(W * D), z = Math.cos(W * D), mi = (A, B) => A.map((p, i) => [lerp(p[0], B[i][0], k), lerp(p[1], B[i][1], k)]);
  const ka = cl(o.kauen || 0), ph = o.phase === undefined ? t * 5.4 : o.phase, jx = Math.sin(ph) * 30 * ka, jy = (.5 + .5 * Math.sin(ph * 1 + 1.9)) * 20 * ka, jw = Math.sin(ph) * .10 * ka, quer = lerp(1, .42, k);
  const ohr = d => { const L = d * 88 + W, x = Math.sin(L * D) * 95, y = -98, zu = (o.ohren || 0), zk = Math.max(0, Math.sin(t * .9 + d * 1.7) - .93) * 14 * Math.sin(t * 24), l = d * 104, v = -78, h = 22 - zu * 46 + zk * 14, tx = l * z + v * s, a = Math.atan2(h, tx), len = Math.max(66, Math.hypot(tx, h)); c.save(); c.translate(x, y); c.rotate(a); c.scale(1, a > Math.PI / 2 || a < -Math.PI / 2 ? -1 : 1); shape(c, smooth([[-8, -20], [len * .45, -36], [len * .9, -18], [len + 8, 8], [len * .7, 28], [len * .25, 26], [-8, 16]]), fell, { shW: 16 }); shape(c, smooth([[14, -6], [len * .5, -18], [len * .86, -2], [len * .6, 14], [len * .24, 14]]), rosa, { lw: 0, shW: 10 }); c.restore(); };
  const horn = d => { const bx = d * 46 * z + 0 * s - 14 * s, tx = d * 74 * z - 2 * s; shape(c, smooth([[bx - 16, -112], [bx - 13, -138], [tx, -178], [tx + 5, -176], [bx + 15, -138], [bx + 16, -112]]), '#ffe9c2', { lw: 8, shW: 10 }); };
  const fern = 1; if (z < .98) ohr(fern); horn(1); horn(-1);
  c.save(); c.translate(jx * quer, jy); c.translate(0, 120); c.rotate(jw * quer); c.translate(0, -120); const J = smooth(mi(JF, JS)); shape(c, J, shade(rosa, -.10), { shW: 18 }); c.restore();
  if (ka > .05 || o.kauen !== undefined) { c.beginPath(); const mx = lerp(0, 104, k); c.ellipse(mx + jx * quer * .5, 146 + jy * .5, lerp(50, 40, k), 14 + jy * .35, 0, 0, 7); c.fillStyle = col('#7a2f4a'); c.fill(); }
  const KP = mi(KF, KS), kopf = smooth(KP); shape(c, kopf, fell, { shW: 44 });
  c.save(); c.beginPath(); kopf(c); c.clip(); // Blesse
  const nas = y => lerp(0, y < -62 ? lerp(48, 80, (y + 128) / 66) : y < 32 ? lerp(80, 126, (y + 62) / 94) : 140, k), br = u => lerp(26, 13, k) * (1 + .5 * Math.abs(u - .4)), Bl = []; for (let i = 0; i <= 8; i++) { const y = lerp(-104, 80, i / 8); Bl.push([nas(y) - br(i / 8) + (k > .5 ? 10 * k : 0), y]); } for (let i = 8; i >= 0; i--) { const y = lerp(-104, 80, i / 8); Bl.push([nas(y) + br(i / 8) + 30 * k, y]); } c.beginPath(); smooth(Bl)(c); c.fillStyle = col(hell); c.fill();
  const bk = Math.sin(ph + .6) * ka; for (const d of [-1, 1]) { const x = lerp(d * 62, d < 0 ? 26 : 400, k); c.beginPath(); c.ellipse(x + jx * .3, 60, 26, 30, 0, 0, 7); c.fillStyle = col(`rgba(255,255,255,${(.10 + .16 * Math.max(0, bk * d * -1)).toFixed(3)})`); c.fill(); } c.restore(); strichzugPfad(c, kopf);
  const MP = mi(MF, MS).map(p => [p[0] - jx * .16 * quer, p[1] - jy * .12]), maul = smooth(MP); shape(c, maul, rosa, { shW: 26 }); const mcx = 98 * k - jx * .16 * quer;
  for (const d of [-1, 1]) { const L = d * 31 + W, C = Math.cos(L * D); if (C < .08) continue; const x = mcx + Math.sin(L * D) * 80, y = 96; c.save(); c.translate(x, y); c.rotate(d * .35 * z - .2 * s); c.beginPath(); c.ellipse(0, 0, 13 * (.45 + .55 * C), 17, 0, 0, 7); c.fillStyle = col('#8a3f5a'); c.fill(); c.beginPath(); c.ellipse(-3, -7, 6 * (.45 + .55 * C), 5, 0, 0, 7); c.fillStyle = col('rgba(255,255,255,.28)'); c.fill(); c.restore(); }
  c.save(); c.beginPath(); maul(c); c.clip(); { const x = mcx - lerp(0, -18, k), w2 = lerp(44, 40, k); line(c, [[x - w2, 134], [x + lerp(0, 12, k), 150 + lerp(0, -4, k)], [x + w2, 134 - 8 * k]], 6, 'rgba(110,40,80,.65)'); for (const [a, b] of [[-60, 116], [60, 116], [-70, 100], [70, 102]]) { if (k > .4 && a > 0) continue; c.beginPath(); c.arc(mcx + a * (1 - .3 * k), b + 6, 3.4, 0, 7); c.fillStyle = col('rgba(120,50,80,.45)'); c.fill(); } } c.restore();
  if (o.halm !== false && (o.halm || ka > 0 || o.kauen !== undefined)) { const x = lerp(46, 128, k) + jx * quer, y = 148 + jy; for (const [a, b, q] of [[54, -20, '#6fbf4a'], [48, 14, '#4fa53f']]) { const L = [[x, y], [x + a * .6, y + b * .2 + 6], [x + a + Math.sin(ph) * 8 * ka, y + b + Math.cos(ph) * 12 * ka]]; line(c, L, 17); line(c, L, 8, q); } }
  const bt = (t * 1 + 1.4) % 4.3, zw = bt < .22 ? Math.sin(bt / .22 * Math.PI) : 0, lid = cl(Math.max(o.lid === undefined ? .45 : o.lid, zw)), lk = o.look || [0, 0];
  for (const d of [-1, 1]) { const L = d * 45 + W, C = Math.cos(L * D); if (C < .10) continue; const x = Math.sin(L * D) * 93 + 6 * k, y = -34, rx = 28 * (.38 + .62 * C), ry = 30; shape(c, ell(x, y, rx + 9, ry + 8), shade(fell, .12), { lw: 0, sh: false }); shape(c, ell(x, y, rx, ry), '#ffffff', { lw: 8, sh: false }); c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.clip(); const px = x + cl(lk[0] + s * .25, -1.1, 1.1) * rx * .38, py = y + 5 + lk[1] * 9; c.beginPath(); c.ellipse(px, py, 18 * (.45 + .55 * C), 20, 0, 0, 7); c.fillStyle = col('#3a2018'); c.fill(); c.beginPath(); c.ellipse(px + 5, py - 5 + lid * 8, 5 * (.5 + .5 * C), 5, 0, 0, 7); c.fillStyle = '#ffffff'; c.fill(); const ly = y - ry + 2 * ry * lid; if (lid > .02) { c.beginPath(); c.moveTo(x - 60, y - 60); c.lineTo(x + 60, y - 60); c.lineTo(x + 60, ly - 3); c.quadraticCurveTo(x, ly + 7, x - 60, ly - 3); c.closePath(); c.fillStyle = col(shade(fell, -.12)); c.fill(); line(c, [[x - 40, ly - 1], [x, ly + 5], [x + 40, ly - 1]], 9); } c.restore(); strichzug(c, [...Array(60)].map((_, i) => [x + Math.cos(i / 60 * 6.2832) * rx, y + Math.sin(i / 60 * 6.2832) * ry]), 8, null, { zu: 1 });
    const o2 = sgn(Math.sin(L * D) + .001), q = Math.sqrt(Math.max(.08, 1 - (2 * lid - 1) ** 2)); for (let i = 0; i < 3; i++) { const u = .98 - i * .32, sx = x + o2 * rx * q * u, sy = ly + (1 - u) * 3 + 1; line(c, [[sx, sy], [sx + o2 * (14 - i * 2), sy + 1 - i], [sx + o2 * (22 - i * 5), sy - 9 - i * 3]], 6); }
    line(c, [[x - 24 * (.5 + .5 * C), y - 45 - (o.braue || 0) * 14], [x, y - 52 - (o.braue || 0) * 18], [x + 24 * (.5 + .5 * C), y - 45 - (o.braue || 0) * 14]], 8, dunkel); }
  { const q = lerp(0, 38, k); shape(c, smooth([[q - 54, -112], [q - 44, -146], [q - 14, -156], [q + 20, -152], [q + 48, -136], [q + 44, -104], [q + 30, -78], [q + 16, -96], [q + 2, -66], [q - 14, -94], [q - 30, -80]]), dunkel, { lw: 8, shW: 16 }); line(c, [[q - 6, -138], [q - 4, -112], [q + 2, -92]], 5, shade(dunkel, -.25)); line(c, [[q + 22, -134], [q + 26, -116], [q + 26, -100]], 5, shade(dunkel, -.25)); }
  ohr(-1); if (z >= .98) ohr(1);
}
function kuh(c, o, t) {
  let W = o.kopf === undefined ? 90 : o.kopf; if (o.dreh !== undefined) { const s = Math.sin(o.dreh * D); if (s < 0) { c.scale(-1, 1); W = -W; if (o.kopf === undefined) W = 90; } c.scale(Math.max(.72, Math.abs(s)), 1); }
  const fell = o.fell || '#a8643c', hell = '#fff4e2', at = Math.sin(t * 1.5) * 3, fr = st01(cl(o.fressen || 0), 0, 1);
  const bein = (x, hint, fern) => { const f = fern ? shade(hell, -.16) : hell, a = hint ? [[-58, -330], [62, -330], [44, -210], [20, -168], [26, -60], [30, -22], [-30, -22], [-26, -60], [-34, -160], [-56, -220]] : [[-54, -330], [54, -330], [38, -190], [34, -150], [27, -60], [31, -22], [-31, -22], [-27, -60], [-34, -150], [-40, -190]]; c.save(); c.translate(x, 0); shape(c, poly([[-32, -30], [32, -30], [40, 0], [-38, 0]]), '#5a4a58', { lw: 9, shW: 12 }); line(c, [[2, -20], [2, -3]], 5); shape(c, smooth(a), f, { shW: 24 }); c.restore(); };
  for (const [x, y] of [[-262, 0], [196, 0], [-336, 4], [268, 4]]) { c.beginPath(); c.ellipse(x, y, 64, 13, 0, 0, 7); c.fillStyle = 'rgba(20,14,50,.30)'; c.fill(); }
  bein(-262, 1, 1); bein(196, 0, 1);
  const sw = Math.sin(t * 1.15) * 34 + Math.sin(t * 2.6) * 10, T = [[-424, -548], [-470, -470], [-462 + sw * .4, -340], [-470 + sw, -236]]; doppel(c, bez(T), 24, hell); c.save(); c.translate(T[3][0], T[3][1]); c.rotate(-sw * .008); shape(c, smooth([[-18, -12], [18, -12], [32, 40], [10, 92], [-12, 88], [-30, 38]]), fell, { shW: 14 }); c.restore();
  shape(c, smooth([[-262, -262], [-120, -262], [-122, -212], [-150, -184], [-232, -186], [-262, -214]]), '#f6b9b0', { shW: 18 }); for (const x of [-222, -168]) shape(c, rr(x - 11, -194, 22, 34, 10), '#ef9f9c', { lw: 7, shW: 8 });
  // Hals zuerst hinter den Rumpf legen, dann Rumpf, dann Halsansatz darueber
  const hx = lerp(lerp(478, 440, Math.cos(Math.min(90, Math.abs(W)) * D)), 520, fr), hy = lerp(-650 - (o.heben || 0) * 60, -190, fr) + at, HS = 1.12;
  const rumpf = smooth([[-428, -540], [-376, -596], [-240, -604], [-60, -588 + at], [120, -590 + at], [262, -616], [352, -572], [380, -470], [360, -350], [286, -270], [130, -236], [-60, -222], [-200, -240], [-330, -270], [-416, -340], [-450, -450]]); shape(c, rumpf, hell, { shW: 64 });
  c.save(); c.beginPath(); rumpf(c); c.clip(); for (const q of [[[-460, -640], [-250, -640], [-196, -540], [-236, -430], [-330, -400], [-400, -440], [-470, -420]], [[-90, -640], [120, -640], [150, -520], [90, -420], [0, -396], [-80, -450], [-120, -540]], [[-60, -290], [10, -320], [70, -290], [60, -210], [-40, -200]], [[-360, -320], [-290, -340], [-250, -290], [-280, -240], [-350, -250]]]) { c.beginPath(); smooth(q)(c); c.fillStyle = col(fell); c.fill(); } c.beginPath(); smooth([[-470, -330], [-200, -300], [100, -290], [400, -340], [420, -180], [-470, -180]])(c); c.fillStyle = col('rgba(52,16,130,.13)'); c.fill(); c.restore(); strichzugPfad(c, rumpf);
  bein(-336, 1, 0); c.save(); c.beginPath(); c.rect(-460, -344, 240, 90); c.clip(); c.beginPath(); smooth([[-394, -330], [-274, -330], [-292, -210], [-316, -168], [-370, -160], [-392, -220]])(c); c.fillStyle = col(hell); c.fill(); c.restore(); line(c, [[-404, -330], [-394, -270], [-388, -224]], 8); line(c, [[-270, -330], [-282, -270], [-294, -216]], 8);
  bein(268, 0, 0); c.beginPath(); c.rect(222, -350, 92, 60); c.fillStyle = col(hell); c.fill(); line(c, [[214, -340], [220, -280], [230, -196]], 8); line(c, [[322, -340], [318, -280], [306, -196]], 8);
  const hals = smooth([[196, -560], [250, -620], [hx - 120, lerp(hy - 6, hy - 110, fr) - 60 * (1 - fr)], [hx - 30, hy - 96 * (1 - fr) - 20 * fr], [hx + 20, hy + 30], [hx - 24, hy + 126 * (1 - fr) + 20 * fr], [lerp(400, 430, fr), -400], [356, -330], [270, -350], [208, -440]]); shape(c, hals, fell, { shW: 40 }); c.save(); c.beginPath(); hals(c); c.clip(); line(c, [[lerp(372, 420, fr), -520], [370, -440], [340, -370]], 7, shade(fell, -.28)); line(c, [[lerp(410, 440, fr), -500], [404, -440], [380, -390]], 7, shade(fell, -.28)); c.restore();
  c.save(); c.translate(hx, hy); c.rotate((fr * 38 * (W < 0 ? -1 : 1) + (o.neig || 0) + Math.sin(t * .8) * .8) * D); c.scale(HS, HS); kuhkopf(c, { kauen: 0, ...o, kauen: o.kauen === undefined ? 1 : o.kauen }, t, W); c.restore();
}
function kuhActor(k, o = {}) { // wie k.prop('e3c_kuh'), mit passendem Schatten; liefert zusaetzlich kopf: [x, y] im Bild
  const tt = o.free ? k.t : k.wt, r = k.prop('e3c_kuh', { breit: .85, kontakt: 0, weit: 2.4, ...o }), fr = st01(cl(wert(o.fressen, tt, 0)), 0, 1), W = wert(o.kopf, tt, 90), x = lerp(lerp(478, 440, Math.cos(Math.min(90, Math.abs(W)) * D)), 520, fr) * (o.flip ? -1 : 1), y = lerp(-630 - wert(o.heben, tt, 0) * 60, -190, fr); return { ...r, kopf: [r.x + x * r.s, r.y + y * r.s] }; }
const bez = p => { const o = []; for (let i = 0; i <= 16; i++) { const t = i / 16, s = 1 - t; o.push([0, 1].map(j => s * s * s * p[0][j] + 3 * s * s * t * p[1][j] + 3 * s * t * t * p[2][j] + t * t * t * p[3][j])); } return o; };

// ======================================================= KLEINES =======================================================
function brief(c, o) { const n = o.n || 1, F = ['#fffaf0', '#dff0ff', '#ffe3ea', '#fff0b8', '#e4f7dc']; for (let i = n - 1; i >= 0; i--) { c.save(); if (n > 1) { c.rotate((i - (n - 1) / 2) * 13 * D); c.translate(0, -(i % 2) * 6); } shape(c, rr(-58, -38, 116, 76, 5), n > 1 ? F[(i + (o.seed || 0)) % 5] : o.farbe || F[0], { lw: 8, shW: 12 }); if (o.rueck) { line(c, [[-54, 32], [-8, -2]], 5); line(c, [[54, 32], [8, -2]], 5); strichzug(c, [[-54, -34], [0, 12], [54, -34]], 7); if (o.herz) { c.save(); c.translate(0, 8); c.scale(.34, .34); P.draw(c, 'heart', {}); c.restore(); } } else { shape(c, rr(26, -28, 22, 26, 3), o.herz ? '#ff7a9a' : '#ff8a5a', { lw: 5, sh: false }); for (const [y, l] of [[0, 34], [13, 44], [26, 26]]) line(c, [[-30, y], [-30 + l, y]], 5, '#6a6f9a'); line(c, [[-46, -24], [-16, -24]], 4, '#a9adc8'); } c.restore(); } }
function taschenform(c, f, b, briefe) { // Ursprung = Mitte, b = Breite 0..1 (Drehung)
  if (briefe !== false) for (const [x, y, r, q] of [[-34, -52, -9, '#fffaf0'], [-4, -60, 3, '#dff0ff'], [30, -54, 10, '#ffe3ea']]) { c.save(); c.translate(x * b, y); c.rotate(r * D); shape(c, rr(-30 * b, -26, 60 * b, 56, 4), q, { lw: 7, shW: 8 }); c.restore(); }
  shape(c, smooth([[-78 * b, -46], [0, -52], [78 * b, -46], [84 * b, 40], [60 * b, 62], [0, 66], [-60 * b, 62], [-84 * b, 40]]), f, { shW: 26 }); shape(c, k => { k.moveTo(-80 * b, -46); k.lineTo(80 * b, -46); k.lineTo(82 * b, 4); k.quadraticCurveTo(0, 38, -82 * b, 4); k.closePath(); }, shade(f, .12), { lw: 8, shW: 16 });
  c.save(); c.translate(0, -16); c.scale(b, 1); shape(c, rr(-25, -17, 50, 33, 4), '#fff4d6', { lw: 6, sh: false }); strichzug(c, [[-23, -15], [0, 3], [23, -15]], 5); c.restore(); }
function tasche(o = {}) {
  const d = o.seite === 'R' ? 1 : -1, f = o.farbe || '#3f6fc0', g = o.gurt || shade(f, -.3);
  const nah = i => -d * Math.sin(i.dreh * D) + (Math.cos(i.dreh * D) * .35) > -.12;
  const beutel = (c, i) => { const s = Math.sin(i.dreh * D), z = Math.cos(i.dreh * D), x = i.hip[0] + d * i.B.tw * .60 * z + (Math.abs(s) > .5 ? 0 : 0), sc = i.B.tw / 146 * .92, sch = Math.sin((i.neck[0] - i.hip[0]) * .02) * .2; c.save(); c.translate(x, i.hip[1] + 6); c.rotate(sch); c.scale(sc, sc); taschenform(c, f, .58 + .42 * Math.abs(s), o.briefe); c.restore(); };
  const gurt = (c, i, hinten) => { const B = i.B, w = hinten ? norm(i.dreh + 180) : i.dreh, m = R2.zylinder(w, B.tw * .53, B.tw * .43), q = hinten ? -1 : 1, L = []; for (let j = 0; j <= 22; j++) { const u = j / 22, x = lerp(-d, d, u) * B.tw * lerp(.30, .50, u) * q, y = lerp(-B.th - 6, -20, u), p = m(x, y); if (p[2]) L.push([i.hip[0] + p[0] + (i.neck[0] - i.hip[0]) * (-y / B.th), i.hip[1] + p[1]]); } if (L.length > 1) doppel(c, L, 14, g); };
  return { behind: (c, i) => { if (!nah(i)) beutel(c, i); if (o.behind) o.behind(c, i); }, mid: (c, i) => { const z = Math.cos(i.dreh * D); if (z > .22) gurt(c, i, false); if (z < -.22) gurt(c, i, true); if (nah(i)) beutel(c, i); if (o.mid) o.mid(c, i); } };
}

// ======================================================= AUSSEHEN =======================================================
const ZIFFER = (v, q) => { const L = [[-15, -20], [3, -40], [3, 34]]; q.line(v, L.slice(0, 2), 30); q.line(v, L.slice(1), 30); q.line(v, L.slice(0, 2), 15, '#ffffff'); q.line(v, L.slice(1), 15, '#ffffff'); };
const SP = {
  ohren: { gehoer: { c: '#ff7a1f', c2: '#d8322f', band: '#3b3f66' } },
  trikot: { outfit: 'tshirt', pattern: undefined, badge: undefined, backpack: undefined, short: undefined, top: '#d8322f', halb: ['#d8322f', '#2e9e57'], sleeveL: '#d8322f', sleeveR: '#2e9e57', cuff: '#ffffff', handschuh: '#f7f3ff', pants: '#2f2c55', shorts: 1, shoes: '#ffffff', shoeC2: '#2f2c55', ruecken: ZIFFER },
  schlafanzug: { outfit: 'shirt', pattern: 'dots', top: '#8fc7f2', top2: '#fff6c8', collar: '#cfe8fb', sleeve: '#8fc7f2', cuff: '#cfe8fb', btn: '#fff6c8', pants: '#8fc7f2', over: undefined, shoes: '#ff9ec2', sole: '#ffd6e6' },
};

// ======================================================= MUETZE ZIEHEN =======================================================
const STUFEN = 48; for (let i = 0; i <= STUFEN; i++) { const u = i / STUFEN, n = 'e3c_zug' + i; R.ARMS[n] = { L: [.1, -.6, 'grip', 0, 'front'], R: [.1, -.6, 'grip', 0, 'front'] }; R2.A3[n] = { k: [lerp(122, 104, u), lerp(-44, 40, u)] }; }
function muetzeWert(t, t0, dauer = 1, zurueck) { const u = cl((t - t0) / dauer), v = u * u * (3 - 2 * u); return zurueck ? 1 - v : v; }
function muetzeZug(k, t0, dauer = 1, o = {}) {
  const t = k.wt === undefined ? k : k.wt, m = muetzeWert(t, t0, dauer, o.zurueck), n = o.name || 'lotte', c = { ...((k.E && k.E.cast[n]) || { build: 'toddler' }), ...(o.sp || {}) }, B = { ...R.BUILDS[c.build || 'teen'], ...(c.dims || {}) }, ende = t0 + dauer + (o.halten === undefined ? .25 : o.halten);
  const noetig = B.hr * 1.36, lang = Math.max(1, noetig / (B.arm[0] + B.arm[1])), g = Math.min(st01(t, t0 - .45, t0 - .08), 1 - st01(t, ende, ende + .34)), q = lerp(1, lang, g); // kurze Kinderarme strecken sich ein wenig, sonst kaemen die Haende nicht an die Muetze
  return { sp: { ...(o.sp || {}), muetze: m, runter: m, dims: { ...(c.dims || {}), arm: B.arm.map(v => v * q) } }, arms: [[-9, o.arme || 'down'], [t0 - .45, 'e3c_zug' + Math.round(m * STUFEN)], [ende, o.danach || o.arme || 'down']] };
}

// ======================================================= MENGE =======================================================
const sprites = new Map(); let pixel = 0, mengeE = null;
const POSEN = [ // [arme A, arme B (Wechselbild), ausdruck, beine]
  [['down', 'down', 'neutral'], ['crossed', 'crossed', 'smile'], ['front', 'front', 'curious'], ['hips', 'hips', 'happy']],
  [['cheer', 'up', 'laugh'], ['up', 'overhead', 'joy'], ['wave', 'pointup', 'laugh'], ['overhead', 'cheer', 'star']]];
function sprite(k, i, jubel, pose, bild, dreh, stufe, fans) {
  const key = [i, jubel, pose, bild, dreh, stufe, fans, Math.round(R.Look.freeze * 16), R.Look.amb ? R.Look.amb.join() : ''].join('|'); let q = sprites.get(key); if (q) return q;
  const sp0 = k.E.cast['m' + i], B = { ...R.BUILDS[sp0.build || 'teen'], ...(sp0.dims || {}) }, h = sp0.h || B.h, u = h * stufe / R.unitsTall(B), w = Math.ceil(stufe * 1.7), hh = Math.ceil(stufe * (h * 1.42 + .2)), c = createCanvas(w, hh), x = c.getContext('2d'), P2 = POSEN[jubel][pose], fan = fans ? ['', '#d8322f', '#2e9e57'][fans] : '';
  const sp = fan ? { ...sp0, top: fan, sleeve: undefined, pattern: undefined, outfit: ['dress', 'coat', 'suit', 'apron', 'uniform', 'shirt'].includes(sp0.outfit) ? 'hoodie' : sp0.outfit, cord: '#ffffff' } : sp0;
  x.translate(w / 2, hh - stufe * .08); x.beginPath(); x.ellipse(0, 0, stufe * .24, stufe * .055, 0, 0, 7); x.fillStyle = 'rgba(30,14,52,.38)'; x.fill(); x.scale(u, u); const ks = R.Look.strich; R.Look.strich = Math.max(1.0, F3.strich(u, 1.15)); R.drawChar(x, sp, { v2: 1, ruhig: 1, dreh, kopf: 0, emo: P2[2], arms: P2[bild], legs: 'stand', talk: jubel ? (bild ? .7 : .35) : 0, noidle: 1, noblink: 1, look: [0, 0], pitch: 0, tilt: bild ? 3 : -3 }, 1.3 + pose); R.Look.strich = ks;
  if (pixel > 90e6) { sprites.clear(); pixel = 0; } pixel += w * hh; sprites.set(key, q = { c, w, hh, stufe }); return q;
}
function menge(k, o = {}) {
  const tt = o.free ? k.t : k.wt, K = k.q3 && k.q3.kam; if (!K) throw new Error('E3.menge nur in Shots mit { fahrt }');
  const { reihen = 6, x0 = -20, x1 = 20, y = 28, z = 0, stufe = .4, tiefe = .8, dichte = .55, seed = 1, luecken = .06, fans = 'gemischt' } = o, jubel = cl(wert(o.jubel, tt, 1)), ra = (o.rot || 0) * D, ax = Math.cos(ra), ay = Math.sin(ra), ort = (u, r) => [u * ax - (y + r * tiefe) * ay, u * ay + (y + r * tiefe) * ax, z + r * stufe];
  if (!mengeE) mengeE = createCanvas(W, H); const c = mengeE.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'medium';
  const L = [], ziel = Array.isArray(o.blick) ? F3.ortWelt(k, o.blick, tt) : null; let ux0 = W, ux1 = 0, uy0 = H, uy1 = 0;
  for (let r = 0; r < reihen; r++) { const n = Math.floor((x1 - x0) / dichte); for (let j = 0; j < n; j++) { const id = r * 997 + j + seed * 7919; if (zufall(id + 5) < luecken) continue; const p = ort(x0 + (j + .5 + (r % 2) * .5 + (zufall(id) - .5) * .45) * dichte, r + (zufall(id + 3) - .5) * .22); p[2] = z + r * stufe; const q = F3.projekt(K, p); if (q.z < .5 || q.x < -q.ppm || q.x > W + q.ppm || q.y < -q.ppm * .2 || q.y > H + 2.6 * q.ppm) continue; L.push({ id, p, q }); } }
  L.sort((a, b) => b.q.z - a.q.z); const kinder = [];
  for (const { id, p, q } of L) {
    const i = 1 + Math.floor(zufall(id + 11) * 24) % 24, pose = Math.floor(zufall(id + 17) * 4), ph = zufall(id + 23), an = zufall(id + 29) < jubel, g = Math.atan2(K[1] - p[1], K[0] - p[0]) / D, b = ziel ? Math.atan2(ziel[1] - p[1], ziel[0] - p[0]) / D : (o.blick === undefined ? -90 + (o.rot || 0) : wert(o.blick, tt)), roh = norm(b - g + (zufall(id + 31) - .5) * 24), dreh = norm(Math.round(roh / 30) * 30), fa = fans === 'rot' ? 1 : fans === 'gruen' ? 2 : fans ? (i % 4 === 0 ? 1 : i % 4 === 2 ? 2 : 0) : 0;
    if (!k.E.cast['m' + i]) continue; const st = q.ppm < 45 ? 60 : q.ppm < 100 ? 110 : q.ppm < 190 ? 200 : 340, f = 2.1 + ph * .9, takt = tt * f + ph * 9, s = sprite(k, i, an ? 1 : 0, pose, an ? Math.floor(takt) % 2 : 0, dreh, st, fa), m = q.ppm / st * (.94 + ph * .12), huepf = an ? Math.pow(Math.abs(Math.sin(takt * Math.PI)), .8) * .10 * q.ppm : 0, neig = Math.sin(takt * Math.PI * .5) * (an ? .05 : .012), dw = s.w * m, dh = s.hh * m, x = q.x, yy = q.y - huepf + s.stufe * .08 * m;
    if (yy - dh > H || x + dw / 2 < 0 || x - dw / 2 > W) continue; c.setTransform(Math.cos(neig), Math.sin(neig), -Math.sin(neig), Math.cos(neig), x, yy); c.drawImage(s.c, -dw / 2, -dh, dw, dh); ux0 = Math.min(ux0, x - dw * .6); ux1 = Math.max(ux1, x + dw * .6); uy0 = Math.min(uy0, yy - dh * 1.02); uy1 = Math.max(uy1, yy + 4); kinder.push(1);
  }
  c.setTransform(1, 0, 0, 1, 0, 0); if (!kinder.length) return 0;
  const X0 = Math.max(0, Math.floor(ux0)), X1 = Math.min(W, Math.ceil(ux1)), Y0 = Math.max(0, Math.floor(uy0)), Y1 = Math.min(H, Math.ceil(uy1)), w = X1 - X0, h = Y1 - Y0; if (w <= 0 || h <= 0) return 0;
  const tint = k.rec0 && k.rec0.tint && !k.frozen ? k.rec0.tint : o.tint; if (tint) { c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 1; const v = createCanvas(w, h), vx = v.getContext('2d'); vx.drawImage(mengeE, X0, Y0, w, h, 0, 0, w, h); vx.globalCompositeOperation = 'multiply'; vx.fillStyle = tint; vx.fillRect(0, 0, w, h); c.drawImage(v, X0, Y0); c.globalCompositeOperation = 'source-over'; }
  if (k.q3.tiefe) { // Verdeckung: was naeher ist als die Ebene der vordersten Reihe (Tornetz, Zaun, Trainerbank) liegt davor; danach gilt die Menge selbst als Hindernis
    k.q3.tiefe(); if (!k.zb) { k.zb = k.q3.zb || (k.q3.zb = new Float32Array(W * H)); k.zb.set(k.q3.z); } const im = c.getImageData(X0, Y0, w, h), a = im.data, zb = k.zb, e = ort(0, -.45), nx = -ay, ny = ax, z0 = (e[0] - K[0]) * nx + (e[1] - K[1]) * ny, f = 1 / K[12]; let weg = 0;
    for (let yy = 0, i = 3; yy < h; yy++) { const vy = (yy + Y0 + .5 - H / 2) * f; for (let xx = 0; xx < w; xx++, i += 4) { if (!a[i]) continue; const vx = (xx + X0 + .5 - W / 2) * f, d = (K[3] * vx + K[6] * vy + K[9]) * nx + (K[4] * vx + K[7] * vy + K[10]) * ny, ze = z0 / d, j = (yy + Y0) * W + xx + X0; if (ze > 0 && zb[j] < ze - .05) { a[i] = 0; weg = 1; } else if (a[i] > 140 && ze > 0) zb[j] = Math.min(zb[j], ze); } } if (weg) c.putImageData(im, X0, Y0); }
  const T = k.ctx; T.save(); if (o.alpha !== undefined) T.globalAlpha = wert(o.alpha, tt); if (o.weich) T.filter = `blur(${o.weich}px)`; T.drawImage(mengeE, X0, Y0, w, h, X0, Y0, w, h); T.restore(); return kinder.length;
}

let fertig = false;
const E3 = {
  SP, auto, autoMitFahrer: auto, tasche, muetzeZug, muetzeWert, menge, kuh: kuhActor,
  init() {
    if (fertig) return E3; fertig = true;
    P.reg('e3c_auto', (c, o, t) => { const v = autoWerte(o, t); autoZeichnen(c, o, t, orthoAuto(o.dreh === undefined ? -90 : o.dreh, 1, v.off, v.nick)); });
    P.reg('e3c_ente', ente); P.reg('e3c_kuh', kuh); P.reg('e3c_brief', brief);
    P.reg('e3c_posttasche', (c, o) => { const f = o.farbe || '#3f6fc0', g = bez([[-66, -40], [-70, -190], [70, -190], [66, -40]]); doppel(c, g, 14, shade(f, -.3)); taschenform(c, f, 1, o.briefe); });
    P.reg('e3c_heft', (c, o) => { shape(c, rr(-48, -62, 96, 124, 7), o.farbe || '#ff8a5a', { lw: 8, shW: 16 }); shape(c, rr(-26, -40, 60, 32, 4), '#fff8e6', { lw: 6, sh: false }); line(c, [[-16, -28], [22, -28]], 4, '#6a6f9a'); line(c, [[-16, -18], [10, -18]], 4, '#6a6f9a'); line(c, [[-36, -58], [-36, 58]], 5); });
    P.reg('e3c_ohrenschuetzer', (c, o) => { c.scale(.42, .42); c.translate(0, 60); R2.gehoer(c, o.farben || SP.ohren.gehoer, o.dreh === undefined ? 25 : o.dreh, null); });
    P.reg('e3c_ball', (c, o, t) => { const q = o.platt || 0; c.scale(1 + q * .4, 1 - q); P.draw(c, 'ball', o, t); });
    P.reg('e3c_halm', (c, o) => { const f = o.farbe || '#5fb04a', l = o.l || 90, b = o.bieg === undefined ? .35 : o.bieg, p = []; for (let i = 0; i <= 12; i++) { const u = i / 12; p.push([b * l * u * u, -l * u * (1 - .12 * Math.abs(b) * u)]); } const L = p.map((q, i) => [q[0] - 10 * (1 - i / 12) - 1, q[1]]), Q = p.map((q, i) => [q[0] + 10 * (1 - i / 12) + 1, q[1]]).reverse(); shape(c, poly([...L, ...Q]), f, { lw: 5, shW: 6 }); });
    return E3;
  },
};
module.exports = E3;
