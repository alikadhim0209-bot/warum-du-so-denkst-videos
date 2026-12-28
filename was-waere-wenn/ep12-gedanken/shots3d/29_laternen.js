// 29 laternen (Teil D). Schluss der Folge: Papa traegt DU huckepack durch den Regen. Kulisse und Fahrten: e12d_regenstrasse. Kein Gedankenbild: Es ist aus.
// Elf Laternen haben eine Delle auf Nasenhoehe, die zwoelfte bekommt ihre im letzten Bild.
module.exports = (S, X) => {
  const H = require('./_h')(X), FE = require('./_fest')(X, H), N = require('./_regen_d')(X), { A, mix, gl } = H, { shape, line, ell, tube, rnd, clamp } = X, fs = require('fs'), path = require('path'), { Image } = require('@napi-rs/canvas');
  const HA = require('../../engine/haende.js'), { shoe } = require('../../engine/rig.js').intern, C = require('../cast.js'), D = Math.PI / 180;
  const SET = 'e12d_regenstrasse_n', F = n => ({ fahrt: 'e12d_regenstrasse_' + n }), LX = i => 17.6 + 3.4 * i, LY = .55, LAMPEN = Array.from({ length: 12 }, (_, i) => [LX(i), LY]), V = 1.12;
  const EP = 1.85 / (222 + 226 + 146 * 1.86), ED = 1.58 / (168 + 182 + 148 * 1.86), Q = ED / EP;   // Meter je Rig-Einheit; Q = Massstab DU in Papas Einheiten

  // ---------- Huckepack ----------
  // Papa ist die Figur, DU wird in seinen Haken mitgezeichnet: gleicher Gang, gleicher Schatten. Reihenfolge: DU (Rumpf, Kopf) - Papas Rumpf - DUs Beine und Arme - Papas Kopf - Papas Haende unter den Kniekehlen.
  // o: Papa wie k.actor; o.du: { kopf, emo, look, tilt, vor, laute } ; o.du.dreh = Koerper gegen Papa
  const GRIFF = [.26, .62, 'kraft', 0, 'mid', undefined, -.02], HALTEN = { L: GRIFF, R: GRIFF };
  const trag = (k, welt, o = {}) => { const { du = {}, arms, seite, ...r } = o, HO = H.wert(k, du.hoch, 0), RU = H.wert(k, du.rueck, 0), HOSE = C.du.pants, AERM = C.du.sleeve || C.du.top, HAUT = C.du.skin;
    const lage = i => { const w = i.dreh * D, s = Math.sin(w), z = Math.cos(w), nah = o.seite || (s > .02 ? -1 : 1), h = i.hip, n = (a, v, u) => [h[0] + a * z + v * s, h[1] - u + (v * z - a * s) * .06]; return { s, z, nah, n, w }; };   // a = seitlich, v = nach vorn, u = ueber Papas Huefte
    const beinDu = (c, L, a) => { const t = k.wt, sw = Math.sin(t * 6.1 + a) * 7, hu = L.n(a * 62, -136 - RU, 148 + HO), kn = L.n(a * 112, 66 + (a === L.nah ? 0 : -6), 62), fu = L.n(a * 118, 34 + sw, -84); tube(c, hu, [mix(hu[0], kn[0], .5), mix(hu[1], kn[1], .5) - 8], kn, 62, HOSE); tube(c, kn, [mix(kn[0], fu[0], .5) + 6 * L.s, mix(kn[1], fu[1], .5)], fu, 54, HOSE);
      const erde = (x, y, a2, b2, q) => { c.save(); c.globalAlpha *= .8; c.fillStyle = '#6b4a31'; c.beginPath(); c.ellipse(x, y, a2, b2, q, 0, 7); c.fill(); c.restore(); }; erde(mix(kn[0], fu[0], .3) - 6, mix(kn[1], fu[1], .3), 13, 9, .4); erde(mix(kn[0], fu[0], .72) + 7, mix(kn[1], fu[1], .72), 11, 16, .2); erde(mix(hu[0], kn[0], .72), mix(hu[1], kn[1], .72) + 6, 17, 9, .5);   /* Erde vom Feld */
      shoe(c, fu[0], fu[1] + 46, Math.abs(L.s) > .25 ? L.s : 0, (18 + sw * .5) * D * (L.s < 0 ? -1 : 1), C.du, .92, a * (L.z < 0 ? -1 : 1)); erde(fu[0] + 14 * L.s, fu[1] + 40, 15, 7, .3); };
    const armDu = (c, L, a) => { const sch = L.n(a * 58 + (du.dx || 0) * .3, -140 - RU, 318 + HO), el = L.n(a * 92, 0, 236), ha = L.n(a * 26, 98, 150); tube(c, sch, el, ha, 50, AERM); const an = Math.atan2(ha[1] - el[1], ha[0] - el[0]); c.save(); c.translate(ha[0], ha[1]); c.rotate(an - Math.PI / 2); c.scale(L.s * a > 0 ? -.92 : .92, .92); HA.teile(c, HA.HAND.kraft.v, HA.HAND.kraft.v.ord, HAUT, false); c.restore(); };
    let KOPF = [0, 0]; const malDu = (c, i, nurKopf) => { const L = lage(i), g = k.ctx, [x, y] = L.n((du.a === undefined ? L.nah * 110 * Math.abs(L.z) : du.a), -150 - RU, 160 + HO), m = Q / ED; k.ctx = c;
        try { c.save(); c.beginPath(); if (nurKopf) { const [hx, hy] = i.duKopf, q = 148 * Q; c.rect(-2000, -2000, 4000, 2000 + hy + q * .25); c.moveTo(hx + q * 1.04, hy); c.arc(hx, hy, q * 1.04, 0, 7); } else c.rect(-2000, -2000, 4000, 2000 + y + 14); c.clip(); const { dreh = 0, a, vor = -8, hoch, rueck, obenauf, ...q } = du;
          const f = k.actor('du', { at: [x, y + 168 * Q, m], shadow: false, ruhig: true, legs: 'stand', arms: { L: [-.05, .5, 'relax', 0, 'weg'], R: [-.05, .5, 'relax', 0, 'weg'] }, dreh: i.dreh + dreh, lean: H.wert(k, vor) * L.s + L.nah * 20 * Math.abs(L.z), emo: 'smile', ...q }); KOPF = f.head; c.restore(); if (!nurKopf) shape(c, ell(x, y - 6, 66, 52), HOSE, { shW: 20 }); } finally { k.ctx = g; } };   /* nurKopf: DU legt den Kopf ueber Papas nahe Schulter, vor den Schirm */
    return FE.papa(k, { welt, tief: -.24, legs: 'walk', lean: 7, breit: .34, ...r,
      arms: arms || HALTEN,
      behind: (c, i) => { const L = lage(i); malDu(c, i);
        if (Math.abs(L.s) < .8) { beinDu(c, L, -L.nah); } },
      nah: (c, i) => { const L = lage(i); if (Math.abs(L.s) < .8) { armDu(c, L, -L.nah); } beinDu(c, L, L.nah); armDu(c, L, L.nah); if (r.nah) r.nah(c, i); }, front: (c, i) => { if (du.obenauf) malDu(c, { ...i, duKopf: KOPF }, true); } }); };

  const OBEN = -.62;   // Schirm hochgeschoben, Stirn frei
  const gang = (k, x0, y0 = 1.2, y1 = y0, v = V) => [[0, x0, y0], [k.d, x0 + v * k.d, y1, 'lin']];
  const wetter = (k, o = {}) => { N.ringe(k, o.x || [40, 58], o.y || [-4, 3], 0, 2, { n: 90, a: .8 }); N.regen(k, { tiefe: 'hinten', lampen: LAMPEN, ...o.r }); };
  const vorn = (k, f, o = {}) => { if (f) N.triefe(k, f, 2, { breit: 240, ab: -70, ...o }); N.regen(k, { tiefe: 'vorn', lampen: LAMPEN }); };
  const ton = (k, o = {}) => { k.sfx('r_dorfregen', 0, .32, { dauer: k.d }); if (o.schritt !== 0) k.sfx('schritte_stein', 0, .45, { dauer: o.schritt || k.d }); };

  // 1a die ganze Reihe: zwei Koepfe unter elf Laternen
  S(1, SET, F('r_tot'), k => { k.weg([0, 1]); k.hand(3); k.schaerfe(11, 2); ton(k);
    wetter(k, { x: [38, 56], y: [-4.6, 3] }); const f = trag(k, gang(k, 44.4), { blick: 0, emo: 'smile', du: { emo: 'smile', kopf: -10 } }); vorn(k); });
  // 1b Dellen nah, eine nach der anderen
  S([1, 'An'], SET, F('r_reihe'), k => { k.weg([0, 1, 'lin']); k.hand(3); k.schaerfe(1.7, 4); ton(k, { schritt: 0 }); k.sfx('tropfen', .3, .4); wetter(k, { x: [22, 34], y: [-3, 3] }); vorn(k); });
  // 1c Papas Nase zieht hinter der Delle vorbei: gleiche Hoehe
  S([1, 'genau'], SET, F('r_nase'), k => { const x = LX(6), n = k.w('Nase'); k.weg([0, 1]); k.hand(3); k.schaerfe(2.6, 3); ton(k); wetter(k, { x: [34, 44] });
    const f = trag(k, [[0, x - .47 - .8 * k.d, 1.2], [k.d, x - .47, 1.2, 'lin']], { blick: 0, emo: 'smile', look: [.3, 0], du: { emo: [[0, 'smile'], [n - .5, 'curious']], kopf: -58, look: [.5, 0] } }); vorn(k, f); });
  // 2 DU fragt
  S(2, SET, { ...F('r_zwei'), lead: .28 }, k => { k.weg([0, 1, 'lin']); k.hand(4); k.schaerfe(2.8, 3); ton(k); wetter(k);
    const f = trag(k, gang(k, 42.35, 1.42), { seite: -1, blick: -8, emo: 'smile', kopf: [[0, 0], [.7, -14]], look: [-.2, 0], du: { emo: 'curious', kopf: 0, look: [.5, .1], tilt: -5 } }); vorn(k, f); });
  // 3 Papa antwortet
  S(3, SET, F('r_nah'), k => { k.weg([0, 1, 'lin']); k.hand(4); k.schaerfe(2.2, 3); ton(k); wetter(k);
    const f = trag(k, gang(k, 44.0, 1.38, 1.38, .95), { seite: -1, blick: -12, emo: [[0, 'deadpan'], [.9, 'smile']], look: [[0, 0, 0], [.9, -.5, -.1]], du: { emo: [[0, 'curious'], [.75, 'happy']], kopf: 4, look: [.5, .1], tilt: -5 } }); vorn(k, f); });
  // 4a Schirm oben: seine Augen
  S(4, SET, F('r_schirm'), k => { const o = k.w('oben'); k.weg([0, 1, 'lin']); k.hand(4); k.schaerfe(2, 3); ton(k); k.sfx('stoff', o - .1, .4); wetter(k);
    const f = trag(k, gang(k, 47.7, 1.38, 1.38, V), { seite: -1, blick: -4, tief: [[0, -.2], [o - .02, -.2], [o + .2, OBEN]], arms: [[0, HALTEN], [o - .5, { L: GRIFF, R: [.27, -.68, 'peace', 0, 'front', undefined, .42, [.7, .8, .2]] }], [o - .06, { L: GRIFF, R: [.27, -.98, 'peace', 0, 'front', undefined, .42, [.7, .8, .2]] }], [o + .4, HALTEN]], emo: 'smile', look: [[0, .1, -.1], [o - .4, .1, -.5], [o + .2, .1, -.5], [o + .4, -1, -.55]], kopf: [[0, 0], [o + .25, 0], [o + .6, -34]], tilt: [[0, 0], [o + .25, 0], [o + .6, -5]], du: { emo: [[0, 'curious'], [o + .1, 'smile']], kopf: 8, look: [.8, .35], tilt: -5, hoch: 20, obenauf: 1, noblink: true }, noblink: true }); vorn(k, f, { bis: 300 }); });
  const ZURUECK = { obenauf: 1, hoch: 45, rueck: 45, vor: -12, kopf: -22, look: [.9, .45] };   // DU sieht hinunter in Papas Gesicht
  // 4b er guckt DU an, den ganzen Weg. Rechts kommt die naechste Laterne
  S([4, 'Und'], SET, F('r_lang'), k => { const g = k.w('guckt'); k.weg([0, 1, 'lin']); k.hand(3); k.schaerfe(4, 3); ton(k); wetter(k, { x: [48, 58] });
    const f = trag(k, gang(k, LX(10) - .4, 1.2, 1.0), { blick: -20, tief: OBEN, kopf: [[0, 0], [g - .15, 0], [g + .25, -98]], tilt: [[0, 0], [g, 0], [g + .35, -7]], emo: 'smile', look: [[0, .3, 0], [g - .15, -1.25, -.8]], pitch: [[0, 0], [g, 0], [g + .35, -.3]], noblink: true, du: { ...ZURUECK, emo: 'smile', noblink: true } }); vorn(k, f); });

  // 5 die zwoelfte Laterne
  const LAT = {}; let MASS; const lat = n => { if (!LAT[n]) { const i = new Image(); i.src = fs.readFileSync(path.join(__dirname, '../plates/laterne_d_' + n + '.png')); LAT[n] = i; MASS = JSON.parse(fs.readFileSync(path.join(__dirname, '../plates/laterne_d.json'))); } return LAT[n]; };
  S([4, 'Weg'], SET, F('r_bong'), k => { const a = k.w('Aua'), b = a - .16, u = k.t - b, x = LX(11), HALT = x - .53, nach = u > 0;
    k.weg([[0, 0], [b - .1, .42], [b + .5, .86], [k.d, 1]]); k.hand(3); k.schaerfe(3.4, 3); k.shake(b, .35, 13); ton(k, { schritt: b }); k.sfx('laterne_bong', b, 1); k.sfx('tropfen', b + .3, .6); wetter(k, { x: [50, 58] });
    const zit = nach ? Math.exp(-u * 2.6) * Math.sin(u * 46) : 0, I = lat(nach ? 'delle' : 'heil'), fu = k.p3(x, LY, 0), ko = k.p3(x, LY, 3.5), m = (fu.y - ko.y) / (3.5 * MASS.ppm);
    k.draw(c => { c.translate(fu.x, fu.y); c.rotate(zit * .022 + Math.atan2(ko.x - fu.x, fu.y - ko.y)); c.scale(m, m); c.drawImage(I, -MASS.x, -MASS.y); });
    const f = trag(k, [[0, HALT - V * b, .8], [b, HALT, LY, 'lin'], [b + .14, HALT - .10, LY], [b + .6, HALT - .13, LY]], { noblink: true, blick: -20, tief: [[0, OBEN], [b, OBEN], [b + .06, -.25], [a + .4, -.25], [a + .7, -.5]], legs: [[0, 'walk'], [b, 'stand']], kopf: [[0, -98], [b - .7, -98], [b - .55, -92], [b - .4, -98], [b - .13, -98], [b - .005, 0], [a + .4, 0], [a + .75, -30]], tilt: [[0, -7], [b - .13, -7], [b, 0]], pitch: [[0, -.3], [b - .13, -.3], [b, 0]], lean: [[0, 7], [b, 9], [b + .12, -4], [b + .6, 3]], squash: [[0, 0], [b - .02, 0], [b + .05, .07], [b + .25, 0]],
      emo: [[0, 'smile'], [b - .02, 'strain'], [a + .42, 'smile']], look: [[0, -1.25, -.8], [b - .13, -1.25, -.8], [b, .3, 0], [a + .45, .2, 0], [a + .65, -1, -.3]],
      du: { emo: [[0, 'smile'], [b - .55, 'shocked'], [b + .1, 'worried'], [a + .45, 'happy']], noblink: true, obenauf: 1, hoch: 45, rueck: 45, kopf: [[0, -22], [b - .65, -22], [b - .5, -14], [a + .4, -14], [a + .7, -30]], look: [[0, .9, .45], [b - .62, .9, .45], [b - .55, 1, 0], [b + .1, 1, 0], [a + .5, .8, .3]], vor: [[0, -12], [b, -12], [b + .1, 8], [b + .5, -10], [a + .8, -14]] } });
    if (nach) k.draw(c => { for (let i = 0; i < 46; i++) { const z0 = 3.2 + .5 * rnd(i), v = (rnd(i + 3) - .5) * 1.3, w = u - .12 * rnd(i + 8); if (w < 0) continue; const z = z0 - 4.9 * w * w; if (z < 0) continue; const p = k.p3(x + (rnd(i + 1) - .5) * .5 + v * w, LY + (rnd(i + 2) - .5) * .5, z), r = p.ppm * (.009 + .007 * rnd(i + 5)); c.globalAlpha = .9; c.fillStyle = '#ffeec6'; c.beginPath(); c.ellipse(p.x, p.y, r, r * (1.2 + 3 * w), 0, 0, 7); c.fill(); }      /* Tropfen vom Laternendach */
      for (let i = 0; i < 9; i++) { const vx = -(.4 + 1.1 * rnd(i + 31)), z = 1.4 + (.9 * rnd(i + 32)) * u - 4.9 * u * u; if (z < 0) continue; const p = k.p3(x - .07 + vx * u, LY - .05, z), r = p.ppm * .011; c.save(); c.globalAlpha = 1; c.translate(p.x, p.y); c.rotate(u * 14 + i); c.fillStyle = i % 3 ? '#26425a' : '#c9ced6'; c.fillRect(-r, -r * .6, r * 2, r * 1.2); c.restore(); } });      /* Lack platzt ab */
    if (nach) k.draw(c => { const h = Math.exp(-u * 2.2) * (.5 + .5 * Math.sin(u * 39)) * .5; c.globalAlpha = h; c.fillStyle = '#0c1130'; c.fillRect(-200, -200, 2400, 1600); });
    vorn(k, f); });
};
