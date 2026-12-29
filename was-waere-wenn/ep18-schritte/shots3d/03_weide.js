// 03 weide. Bach bei der Weide, Tag. DU links, Mira rechts, beide immer gleichzeitig. Zaehler am Ufer 500, vorher 1000. Handy-lesbar: zahlgross 1.4
module.exports = (S, T) => {
  const H = require('./_h')(T), { A, gl, mix, rampe } = H, { line } = T, B = 'e18_bach_t', f = n => ({ fahrt: B + '_' + n }), tag = (k, v = .4) => { H.raum(k, 'r_garten', v); H.raum(k, 'r_bach', v * .7); };
  const Z = (n, x = {}) => ({ zahl: n, zahlgross: 1.35, ...x }), DU = (k, o = {}) => A(k, 'du', [-.82, 0], { blick: -22, emo: 'happy', look: [.6, 0], ...H.fest(), arms: 'down', sp: Z(500), ...o }), MI = (k, o = {}) => A(k, 'mira', [.82, 0], { blick: -158, emo: 'happy', look: [-.6, 0], ...H.fest(), arms: 'down', sp: Z(500), ...o });
  const enten = (k, o = {}) => { for (let i = 0; i < 4; i++) k.prop('ente18', { welt: [-.3 + i * .2, 1.0 + (i % 2) * .5, -.3], schwimmt: 1, nr: i, links: i > 1, erpel: i === 2, s: o.s || .62, guck: o.guck || 0, sinkt: i === 1 ? o.sinkt || 0 : 0 }); };
  const nass = (k, x) => { for (const [dx, z] of [[-.18, 1.0], [.1, .75], [.22, .95]]) k.fx('tropfen', { welt: [x + dx, -.1, z], hoch: z, n: 5, takt: .5, t0: 0 }); };
  // 1 der Weg ist kurz: DU kommt mit Riesenschritten, vor dem Bach ist Schluss
  S(1, B, f('lang'), k => { k.mood('m_ukulele'); tag(k); k.weg([0, .85, 'lin']); H.geht(k, 'du', { weg: [[0, -5.2, 0], [k.d, -1.5, 0]], emo: 'happy', sp: Z(H.zahl(k, [[0, 508], [k.d * .25, 507], [k.d * .5, 506], [k.d * .75, 505]])) }); });
  // 2 Mira
  S(2, B, f('mira'), k => { tag(k); k.weg([0, .8, 'sanft']); const m = k.w('Mira'); MI(k, { arms: [[0, 'down'], [m - .1, 'waveN'], [m + 1.3, 'down']], emo: [[0, 'curious'], [m - .1, 'joy'], [m + 1.4, 'happy']], look: [0, 0], blick: [[0, -150], [m, -115]] }); });
  S([2, 'Von'], B, f('weit'), k => { tag(k); k.weg([0, .5, 'sanft']); enten(k); DU(k, { arms: 'waveN' }); MI(k, { arms: 'waveN' }); });
  // 3 beide kommen, genau gleichzeitig: der letzte Schritt vor der Kante
  S(3, B, f('weit'), k => { tag(k); const a = k.w('Du') + .1, e = k.w('sie') + 1.0; k.weg([.1, .8, 'sanft']); enten(k); const z = k.t < e ? H.zahl(k, [[0, 503], [a + .4, 502], [a + 1, 501]]) : 500; H.geht(k, 'du', { weg: [[0, -2.6, 0], [e, -.82, 0]], emo: 'happy', sp: Z(z) }); H.geht(k, 'mira', { weg: [[0, 2.6, 0], [e, .82, 0]], emo: 'happy', sp: Z(z), ton: 0 }); });
  S([3, 'Dann'], B, f('halb'), k => { tag(k); k.weg([0, .7, 'sanft']); const e = k.w('fehlt'); DU(k, { look: [[0, .6, 0]].length ? [.5, k.t > e ? .7 : 0] : 0, emo: [[0, 'happy'], [e, 'curious']] }); MI(k, { look: [-.5, k.t > e ? .7 : 0], emo: [[0, 'happy'], [e, 'curious']] }); });
  S([3, 'Der'], B, f('kante'), k => { tag(k); k.weg([0, 1, 'sanft']); DU(k, {}); });
  // 4 strecken: beide kippen vor ... Schnitt: beide klitschnass
  S(4, B, f('halb'), k => { tag(k); k.weg([.3, .8, 'sanft']); const u = rampe(k, 0, k.d * .9); k.sfx('stoehnen', .2, .4); DU(k, { lean: 24 * u, arms: 'reachN', emo: 'strain', legs: 'stand' }); MI(k, { lean: -24 * u, arms: 'reachN', emo: 'strain' }); });
  S([4, 'Ihr'], B, { ...f('halb'), off: 0 }, k => { tag(k); k.weg([0, .3, 'sanft']); k.sfx('platsch', 0, .9); enten(k, { guck: .4 }); const q = { emo: 'deadpan', look: [0, 0], arms: { L: [.42, .62, 'open', 0, 'front'], R: [.42, .62, 'open', 0, 'front'] } }; DU(k, { ...q, blick: -80 }); MI(k, { ...q, blick: -100 }); nass(k, -.82); nass(k, .82); });
  // 5 keine Bruecke
  S(5, B, f('tief'), k => { tag(k); k.weg([0, .8, 'lin']); enten(k); DU(k, { emo: 'curious', look: [.2, .5] }); MI(k, { emo: 'curious', look: [-.2, .5] }); });
  // 6 Karten mit der Angel
  S(6, B, f('halb'), k => { tag(k); k.weg([.1, .7, 'sanft']); const s = Math.sin(k.wt * 2) * .05; DU(k, { arms: { L: [.1, .2, 'kraft', 0, 'front', undefined, .7], R: [.1, .3, 'kraft', 0, 'front', undefined, .6] }, emo: 'determined' }); MI(k, { arms: 'reachN', emo: 'curious' }); const g = k.p3(-.6, -.12, .78), sp = k.p3(.42, -.12, 1.62), h = k.p3(.42 + s, -.12, .98); k.draw(c => { line(c, [[g.x - 40, g.y + 24], [(g.x + sp.x) / 2, (g.y + sp.y) / 2 - 26], [sp.x, sp.y]], 13); line(c, [[g.x - 40, g.y + 24], [(g.x + sp.x) / 2, (g.y + sp.y) / 2 - 26], [sp.x, sp.y]], 6, '#c98a4a'); line(c, [[sp.x, sp.y], [h.x, h.y]], 3, '#f4f0ff'); }); k.prop('karte18', { welt: [.42 + s, -.14, .74], rot: s * 160, s: 1.1, schatten: 0 }); });
  S([6, 'Ihr', 2], B, f('weit'), k => { tag(k); k.weg([.3, .7, 'sanft']); enten(k, { guck: .3 }); const h = { hold: { L: { p: 'broetchen18' } }, arms: { L: [.2, .3, 'kraft', 0, 'front'], R: [.14, .62, 'relax', 0, 'front'] } }; DU(k, h); MI(k, { hold: { R: { p: 'broetchen18' } }, arms: { R: [.2, .3, 'kraft', 0, 'front'], L: [.14, .62, 'relax', 0, 'front'] } }); });
  // 7, 8 beide zugleich: die Broetchen treffen sich in der Mitte
  S(7, B, f('halb'), k => { tag(k); k.weg([.4, .8, 'sanft']); enten(k); const t0 = k.l(8) + .12; DU(k, { arms: H.wirft(k, t0, 'L'), emo: [[0, 'determined'], [t0 + .45, 'surprised']], lean: k.t < t0 - .05 ? -6 : 7 }); MI(k, { arms: H.wirft(k, t0, 'R'), emo: [[0, 'determined'], [t0 + .45, 'surprised']], lean: k.t < t0 - .05 ? 6 : -7 }); H.wurf(k, t0); });
  // 9 die Enten sind dick
  S(9, B, f('enten'), k => { tag(k); k.weg([0, .9, 'sanft']); const d = k.w('Enten'); enten(k, { s: .95, sinkt: rampe(k, d, d + .8) }); k.sfx('ente', d + .1, .5); });
  // 10 Flur bei Nacht: Matratze an der Haustuer, die Schuhe schauen heraus
  S(10, 'e18_klein_fn', { fahrt: 'e18_klein_fn_matratze' }, k => { H.raum(k, 'r_wohnung', .3); k.weg([0, .5, 'sanft']); H.schlaeft(k, { schuhe: 1 }); });
  S([10, 'In'], 'e18_klein_fn', { fahrt: 'e18_klein_fn_schuhe' }, k => { H.raum(k, 'r_wohnung', .3); k.weg([0, 1, 'sanft']); H.schlaeft(k, { schuhe: 1 }); });
  // 11 wieder am Bach, beide winken genau gleich
  S(11, B, f('weit'), k => { tag(k); k.weg([.8, .2, 'sanft']); enten(k); DU(k, { arms: 'waveN' }); MI(k, { arms: 'waveN' }); });
  S([11, 'Umarmt'], B, f('halb'), k => { tag(k); k.weg([.5, 1, 'sanft']); DU(k, { emo: [[0, 'happy'], [.9, 'worried']], look: [.7, 0], arms: [[0, 'waveN'], [.6, 'down']] }); MI(k, { emo: [[0, 'happy'], [.9, 'worried']], look: [-.7, 0], arms: [[0, 'waveN'], [.6, 'down']] }); });
};
