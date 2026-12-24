// Kapitel 22 loslassen, Haelfte b (Zeile 14 bis 28)
module.exports = (H, D, T, S) => {
  const { Z } = H, { P, shape, rr } = T;
  // ---------- DU steckt im Schlitz, Mama haelt: Griff, Finger und Haltung genau wie in _teil_d_22a.js ----------
  const h = (x, y, f) => [x, y, 'grip', 0, 'front', undefined, f], GRIFF = { L: h(.02, .07, .72), R: h(0, .13, .88) }, HAUT = require('../cast.js').mama10s.skin, LOSE = [[.37, -.14, .72], [.29, -.16, .62], [.2, -.14, .7]];
  const finger = (k, a) => { const A = a.gel.L, B = a.gel.R, q = a.ppm, cx = Math.cos(A.ang), sy = Math.sin(A.ang), oben = Math.min(A.y, B.y) - A.aw * .56, unten = Math.max(A.y, B.y) + A.aw * .5, ho = unten - oben;
    for (const i of [1, 0]) { const d = (i ? .185 : .075) * q, X = A.x - cx * d, Y = (oben + unten) / 2 - sy * d, b = .0235 * q; H.schicht(k, [{ x: X, y: Y, r: ho * .95, z: a.z - (i ? .3 : .13) }], c => { c.translate(X, Y); c.rotate(A.ang + (i ? .05 : -.04)); for (let j = 0; j < 4; j++) { const x = (j - 1.5) * b * .96, y0 = -ho * .5 - b * (.32 - Math.abs(j - 1.3) * .1), l = ho * (.86 - Math.abs(j - 1.4) * .06) + b * .3; shape(c, rr(x - b / 2, y0, b, l, b / 2), HAUT, { lw: Math.max(3.5, b * .17), shW: b * .25 }); } }); } };
  // DUs Blick liegt quer: look [0, -1] = zur Tuer, [0, 1] = weg von ihr, [1, 0] = nach unten.   o.zwei (ab Zeile 19): zweiter Grauer, Knoten an ihrem rechten Gelenk, Schlaufe an DUs linkem
  const paar = (k, du = {}, mama = {}, o = {}) => {
    const r = D.arme(k, { koerper: { emo: 'neutral', schatten: 0, noblink: true, wackel: .5, schnuere: { ohne: ['faden', 'mama'], alle: { schatten: 0 } }, ...du }, arme: { x: .33, z: .85 }, schnur: false, mama: { blick: 180, kopf: 26, noblink: true, arms: GRIFF, ...mama, extra: { schlaufe: 0, knopf: 'schief', dick: 0 } } });
    finger(k, r.a);
    H.schnur(k, [r.a, 'rechts'], [r.m, 'links'], { farbe: 'gruen', dick: 0, schatten: 0, enden: ['knoten', 'band'], ueber: LOSE });
    if (o.zwei) H.schnur(k, [r.m, 'rechts'], [r.a, 'links'], { farbe: 'gruen', dick: 0, schatten: 0, enden: ['knoten', 'schlaufe'], ueber: [[.3, -.15, .74], [.23, -.16, .67], [.16, -.14, .74]] });
    return r;
  };
  const zwei = { zwei: 1 };
  // die beiden Grauen oben an der Tuer: von a (Tuer oder Mamas Gelenke) die Treppe hinunter aus dem Bild
  const hinab = (k, a, b) => { for (const [i, p] of [a, b].entries()) H.schnur(k, p, [-3.3, -.1 + i * .22, .05], { farbe: 'gruen', dick: 0, zug: 0, enden: [i ? 'knoten' : 'leer', 'leer'], ueber: [[-1.8, -.05 + i * .2, .03]], hang: .5 }); };

  Z('14', 'TU.s_rechts', k => paar(k, {}, { emo: 'smile', look: [[.35, -.5, 0], [.75, -.3, 1]], pitch: [[.35, 0], [.8, .4]] }), { weg: .3, cam: [960, 540, 1.1] });
  Z('15', 'TU.s_links', k => paar(k, { emo: [[0, 'neutral'], ['15.oder', 'curious']], look: [[0, 0, -.8], [k.at('15.selber'), 0, -.8], [k.at('15.selber') + .25, .3, .7], [k.at('15.auf'), .3, .7], [k.at('15.auf') + .3, 0, -.8]] }), { weg: [0, .5] });
  Z('16', 'TU.s_rechts', k => paar(k, {}, { emo: 'annoyed', look: [-.5, -.1], tilt: [[0, 0], [.4, -4]] }), { weg: .8 });
  Z('17', 'TU.s_links', k => paar(k, { emo: [[0, 'neutral'], ['17.Ist', 'smile']], look: [0, -.8] }), { weg: [.4, .9], cam: [960, 540, 1.08] });
  Z('18', 'TU.s_schlitz', k => { const f = k.at('18.flüstert'), e = k.at('18.Schlitz') + .4;
    paar(k, { emo: [[0, 'neutral'], ['18.dir', 'calm']], tilt: [[f, 0], [f + .7, 7]] }, { emo: 'smile', lean: [[.1, 0], [.8, 11]], look: [-.5, .1], talk: k.t > f && k.t < e ? .09 + .06 * Math.sin(k.t * 17) : 0 });
    k.screen(c => { const u = k.t > f && k.t < e ? 1 : 0; for (let i = 0; i < 7; i++) { const a = k.p3(0, -.03, .992), x = a.x + (i - 3) * .009 * a.ppm; T.line(c, [[x, a.y], [x + u * Math.sin(k.t * 31 + i * 1.3) * .012 * a.ppm - u * .008 * a.ppm, a.y + .045 * a.ppm]], 5, i % 3 ? '#2c2838' : '#4a4558'); } }); }, { weg: [0, .15] });
  H.bild('19', k => { const X0 = 448, Y0 = 500, g = 1.3 + .05 * k.t / k.d; // Platz der drei Dicken an DUs Gelenk (Reihenfolge Pferd, Leine, Jule)
    const z = H.zupp(k, '19.Zupp', { hoch: 4 }); const t = k.t - z.t0, q = Math.exp(-t * 6) * Math.cos(t * 26);
    k.draw(c => { c.translate(960, 540); c.scale(g, g); c.translate(-960, -520); c.save(); c.translate(960, 540); c.scale(-1, 1); P.draw(c, 'e10_gelenk', { wer: 'mama', wer2: 'du', ende: 'knoten', ende2: 'schlaufe', farbe: 'gruen', dick: 0, zug: .15 + .75 * q, ran: 1, tt: k.t }, k.t); c.restore();
      for (const [i, f] of ['orange', 'gelb', 'orange'].entries()) { const x = X0 - i * 28, zi = Math.sin(k.t * 88 + i) * 1.5; H.strang(c, [[x, Y0 + 58], [x - 30, Y0 + 100 + zi], [x - 130, Y0 + 130 + i * 10 + zi], [-60, Y0 + 170 + i * 40]], { farbe: f, dick: 2, w: 20 }); c.save(); c.translate(x, Y0); c.rotate(-Math.PI / 2); H.kringel(c, 'knoten', f, 2, 20, 116); c.restore(); } }, true); });
  Z('20', 'TU.s_links', k => paar(k, { emo: 'smile', look: [[0, 0, -.8], [k.at('20.schon') + .25, 0, -.8], [k.at('20.schon') + .55, .8, -.2]] }, {}, zwei), { weg: .95, cam: [960, 540, 1.04] });
  H.bild('21', k => { k.sfx('tick', .1, .3); k.sfx('tick', 1.1, .3); H.uhr(k, 10, 52, { rahmen: 'kueche' }); }, { mood: 'pause', cam: [[0, 960, 540, 1.02], [1.6, 960, 540, 1.07]] });
  Z('21.Solange', 'TU.s_tot', k => { k.sfx('streng', .2, .2); paar(k, { emo: 'deadpan', wackel: 1 }, { emo: 'neutral' }, zwei); }, { weg: [0, 1] });
  Z('22', 'TU.s_rechts', k => paar(k, {}, { emo: 'worried', look: [-.5, .2] }, zwei), { weg: .1 });
  Z('23', 'TU.s_links', k => paar(k, { emo: 'neutral', look: [0, -.8], talk: [[0, 0], [k.at('23.Mund') - .1, 0], [k.at('23.auf') + .15, .42]] }, {}, zwei), { weg: [0, .25] });
  Z('23.Und', 'TU.s_links', k => paar(k, { emo: 'neutral', look: [[0, 0, -.8], [k.at('23.zu'), 0, -.8], [k.at('23.zu') + .35, .7, .3]], talk: [[0, .42], [k.at('23.wieder'), .42], [k.at('23.zu') + .1, 0]] }, {}, zwei), { weg: [.25, .4] });
  Z('24', 'TU.s_links', k => paar(k, { emo: [[0, 'neutral'], [k.at('24.nichts') + .3, 'smile']], look: [0, -.8] }, {}, zwei), { weg: .95, cam: [960, 540, 1.12] });
  // e10_schlitznah kennt keinen schiefen Knopf und nur einen Faden: das richtige Loch bleibt leer; links der zweite Graue
  const nah = (k, o) => { H.voll(k, 'e10_schlitznah', { arme: 2, zu: 1, dick: 0, ...o });
    k.draw(c => { const g = T.kf(o.s, k.t); c.translate(960, 540); c.scale(g, g); T.line(c, [[655, 72], [745, 96]], 13); T.line(c, [[664, 74], [736, 94]], 4, '#f0b93a'); H.strang(c, Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [-1000 + 622 * u, 400 - 245 * u + 40 * Math.sin(u * 3.14)]; }), { farbe: 'gruen', dick: 0, w: 5 }); }, true); };
  H.bild('25', k => nah(k, { griff: [[0, .94], [.8, 1]], s: [[0, 1.02], [k.d, 1.06, 'lin']] }));
  H.bild('25.Dann', k => nah(k, { griff: 1, s: [[0, 1.06], [1, 1.06]], los: [[k.at('25.lässt'), 0], [k.at('25.los') + .1, 1]] }));

  // ---------- Flug ----------
  const straff = weit => Object.fromEntries(['pferd', 'leine', 'jule'].map((n, i) => [n, { nach: weit ? [-9, .15, 1 - i * .05] : [-4.7, -.12, .86 - i * .06], ueber: weit ? [] : [[-4.02, -.2, .86 - i * .06]], zug: 1 }])), oben = [4.4, .6, 2.75];
  // welt = Verlauf der Haende; der Schweif weht nach rechts hinterher. offen: DU fliegt durch die offene Haustuer, links vom Pfosten ist nichts mehr von DU zu sehen
  const flug = (k, welt, { offen, ...o } = {}) => { const c = k.ctx; if (offen) { c.save(); c.beginPath(); c.rect(k.p3(-4.1, -.17, 1).x, -100, 2600, 1400); c.clip(); }
    const [x, y, z] = T.kf(welt, k.t), tiefe = offen ? Math.min(0, x + 3.4) * .64 - .1 : 0; // die Tafel steht so tief wie der Koerper, nicht wie die Haende draussen
    const du = H.fliegt(k, 'du12s', welt, { koerper: 'rechts', arm: 'beide', emo: 'surprised', noblink: true, tiefe, ...o, schnuere: { ...straff(offen), faden: { nach: oben, ueber: [[2.1, .4, 2.3], [-.7, .4, .6]] }, mama: { nach: oben, ueber: [[2.1, .5, 2.3], [-.7, .5, .6]] } } });
    if (offen) c.restore();
    const W = H.SN.zurueck(k.q3.kam, du.hip[0] + .1 * du.ppm, du.hip[1], k.p3(x + 1.1, y, z).z - .1), w = l => [W[0] + l, W[1], W[2] - l * .08 + Math.sin(k.t * 15 - l * 3.4) * .1 * Math.min(1, l)];
    const sw = H.schnur(k, W, w(2.9), { farbe: 'schweif', dick: 1.75, enden: ['leer', 'leer'], ueber: [.3, .6, .95, 1.3, 1.65, 2, 2.3, 2.6].map(w), hang: 0, zug: .6, boden: null });
    if (sw) H.anSchnur(k, sw, 1, (c, t) => { const e = sw.an(.97), f = sw.an(1); c.rotate(Math.atan2(f.y - e.y, f.x - e.x)); P.draw(c, 'e10_quaste', {}, t); }, { gross: .4 });
    return du; };
  Z('26', 'TH.t_flug', k => { k.sfx('whoosh', 0, .4); flug(k, [[0, 2.5, .3, 3.2], [k.d, -3.3, .3, 1.35, 'lin']]); }, { weg: [0, .95, 'lin'], mood: 'froehlich' });
  Z('26.durch', 'TH.t_haus', k => { flug(k, [[0, -1.2, .25, 1.3], [k.d, -3.4, .25, 1.15, 'lin']]); }, { weg: .4, off: -.07 });
  Z('26.Tür', 'TH.t_hausoffen', k => { k.sfx('door', 0, .4); k.sfx('whoosh2', .05, .35); flug(k, [[0, -3.7, .25, 1.15], [k.d, -6.2, .25, 1.05, 'lin']], { offen: 1 }); }, { weg: .4 });
  Z('26.nicht', 'TH.t_haus', k => {
    for (const i of [0, 1]) H.schnur(k, oben, [-4.6, -.1, .8 - i * .06], { farbe: 'gruen', dick: 0, zug: 0, enden: ['leer', 'leer'], hang: .4, ueber: [[2.1, .4 + i * .1, 2.3], [-.7, .4 + i * .1, .6], [-3.72, -.3 + i * .08, .7], [-4.02, -.2, .8 - i * .06]] });
    const x = T.kf([[0, -1.9], [k.d * .55, -3.45, 'aus']], k.t);  // das Ende des Schweifs rutscht nach und klemmt in der Tuer
    const s = H.schnur(k, [-4.5, -.12, .5], [x, -.35, .03], { farbe: 'schweif', dick: 1.75, enden: ['leer', 'leer'], ueber: [[-4.02, -.18, .3], [Math.min(-3.7, x - .3), -.3, .05]], hang: .3 });
    H.anSchnur(k, s, 1, 'e10_quaste', { gross: .4 }); }, { weg: .4 });
  // ---------- oben ----------
  Z('27', 'TU.a_aussen', k => hinab(k, [-.03, .05, .95], [-.03, -.05, .95]), { weg: [0, .5] });
  Z('27.Wohnungstür', 'TU.o_tuer', k => { k.sfx('creak', 0, .22); const m = H.mama(k, [.18, .1, 0], 190, { emo: 'neutral', extra: { knopf: 'schief', dick: 0 } }); hinab(k, [m, 'links'], [m, 'rechts']); }, { weg: [0, .5] });
  Z('27.Mama', 'TU.o_schuh', k => { const m = H.gang(k, 'mama10s', [.2, .08], [-.45, .05], .1, k.at('27.Schritt') + .1, { extra: { knopf: 'schief', dick: 0 } }); hinab(k, [m, 'links'], [m, 'rechts']); }, { weg: .5, mood: 'ruhig' });
  Z('28', 'TU.o_tuer', k => { const m = H.mama(k, [-.55, .05, 0], 205, { emo: 'smile', look: [[.3, -.2, .1], [.9, -.6, .75]], pitch: [[.3, 0], [.9, .3]], noblink: true, extra: { knopf: 'schief', dick: 0 } }); hinab(k, [m, 'links'], [m, 'rechts']); }, { weg: .9 });
};
