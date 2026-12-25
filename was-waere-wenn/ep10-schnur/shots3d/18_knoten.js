// Kapitel 18 knoten: Der Faden wird dick und gruen. Am eigenen Gelenk sitzt keine Schlaufe, sondern ein Knoten. Vor Zeile 7 ist er nicht zu erkennen.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 18), { Z } = H, { shape, ell, line, poly, col } = T, HAUT = require('../cast.js').du12.skin, G2 = '#35d948';
  const PL = [4.7, -2.2, 0];
  // Die Gruene faellt vom rechten Gelenk auf den Boden und laeuft nach rechts aus dem Bahnhof hinaus
  const GRUEN = { nach: [13, -2.6, .02], ueber: [[5.0, -2.5, .02], [6.3, -2.62, .02]], enden: ['fluse', 'leer'], hang: .3 };
  // Die vier anderen liegen am Boden und laufen links aus dem Bild (immer in voller Farbe, nie ausgeblendet)
  const VIER = f => ({ runden: f(0), pferd: f(1), leine: f(2), jule: f(3) }), weg = (x, y) => VIER(i => ({ nach: [1.2, .1 + i * .16, .015], ueber: [[x, y + i * .1, .015], [3.0, -1.35 + i * .13, .015]], enden: ['knoten', 'leer'] }));
  const HAENGT = { L: [.18, .93, 'relax'], R: [.18, .93, 'relax'] };
  // Eigene rechte Hand ('L', links im Bild) haelt DU sich vor die Augen
  const ZEIGT = { L: [.06, .12, 'open', 0, 'front', undefined, .72], R: [.18, .93, 'relax'] };
  const vorn = r => { if (r.gel) r.gel.R.eb = 'vorn'; return r; }; // die vier Knoten sitzen sichtbar am linken Gelenk
  const DU = (k, o = {}) => vorn(H.du(k, PL, -76, { arms: HAENGT, noblink: true, schnuere: { ...weg(4.35, -2.1), ...(k.shot.line >= 4 ? { faden: GRUEN } : {}) }, ...o }));
  // Rechtes Gelenk nah. Der Knoten sitzt hinten am Gelenk; bis Zeile 7 schaut nur seine Rundung ueber den Rand.
  // rho = Drehung der Hand in Grad (0 Handruecken, 180 Handflaeche). Der Knoten wandert mit: von hinten ueber den oberen Rand nach vorn.
  const rho2dreh = q => { const d = Math.acos(q) / Math.PI, u = .5 - Math.sin(Math.asin(1 - 2 * d) / 3); return (u + .1) / 1.2; };
  const gelenk = (k, o = {}) => { const rho = o.rho === undefined ? 0 : Array.isArray(o.rho) ? k.kf(o.rho) : o.rho, f = H.buch(18, null, k).find(q => q.hand === 'rechts'), d = f.dick, m = 1.32 * (o.nah || 1), w = d > 1.9 ? 66 : 30, X = -6 - w / 2;
    let q = Math.cos(rho * Math.PI / 180); if (Math.abs(q) < .5) q = q < 0 ? -.5 : .5; // nie flach gestaucht: die schmalste Stelle wird uebersprungen
    H.handgelenk(k, { seite: 'rechts', ort: 'bahnhof', nah: o.nah, dreh: rho > .5 ? rho2dreh(q) : undefined, schnuere: [{ ...f, zug: 0, ende: 'band' }] });
    k.draw(c => { c.save(); c.translate(960, 540); c.scale(-1, 1); c.translate(-90, -50); c.scale(m, m); // Arm waagerecht, Hand nach +x, Ursprung = Gelenk
      const band = () => { c.save(); c.translate(X, 0); c.rotate(-Math.PI / 2); H.kringel(c, 'band', 'gruen', d, w, 186, {}); c.restore(); };
      if (Math.abs(q) < .8) { const b = 92 * Math.abs(q), oben = v => [[-40, v * 93], [14, v * 96], [27, v * 93], [56, v * (b * .97 + 2)]]; c.beginPath(); poly([...oben(-1), ...oben(1).reverse()])(c); c.fillStyle = col(HAUT); c.fill(); for (const v of [-1, 1]) line(c, oben(v), 10); band(); }
      if (d < .35) { const t = k.t, a = Math.sin(t * 3.1) * 4, b = Math.sin(t * 4.3 + 1) * 3; c.save(); c.filter = 'blur(6px)'; c.fillStyle = '#a9a7b0'; for (const [x, y, r] of [[0, 0, 22], [16, 11, 15], [-18, 15, 13], [7, -16, 13]]) { c.beginPath(); c.arc(X + 24 + x + a, -19 + y + b, r, 0, 7); c.fill(); } c.restore(); }
      if (o.beule) { const gr = 54 + rho * .7, ph = gr * Math.PI / 180, vorne = gr > 90, y = -(4 + 95 * Math.sin(ph)), x = X + 30 * Math.max(.2, Math.min(1, (gr - 60) / 50)), kn = 63, u = Math.max(0, Math.min(1, (gr - 80) / 70));
        const ball = () => { if (u > 0) for (const [dx, dy] of [[107, 76], [126, -57]]) H.strang(c, [[x, y], [x + dx * u, y + dy * u]], { farbe: 'gruen', dick: 2, w: 66 }); c.save(); c.translate(x, y); c.rotate(-.12); shape(c, ell(0, 0, kn * (1.4 - .4 * u), kn * 1.25), G2, { lw: 11, shW: 26 }); if (u > .3) { c.globalAlpha *= (u - .3) / .7; c.beginPath(); c.moveTo(-9, 54); c.quadraticCurveTo(40, 0, -16, -57); c.moveTo(-46, 24); c.quadraticCurveTo(-6, -18, 46, -18); c.lineWidth = 10; c.lineCap = 'round'; c.strokeStyle = col('#159a35'); c.stroke(); } c.restore(); };
        if (vorne) ball(); else { c.save(); c.beginPath(); c.rect(-500, -600, 1000, 600 - 99); c.clip(); ball(); c.restore(); band(); } }
      c.restore(); }, true); };
  // Die leuchtende Linie: rechts von der Saeule, im breiten freien Streifen, liegt sie schnurgerade am Boden bis zum Horizont. DU steht rechts davon im Profil und sieht ihr nach.
  const LINIE = (k, w, { ende = 'knoten', ...o } = {}) => vorn(H.du(k, w, 104, { arms: { L: [.02, .52, 'relax', 0, 'front', undefined, .72], R: [.1, .9, 'relax', 0, 'front', undefined, .1] }, noblink: true, schnuere: { ...VIER(i => ({ nach: [.35, w[1] + .35 - i * .12, .015], ueber: [[w[0] - .55, w[1] + .1 - i * .06, .015]], enden: ['knoten', 'leer'] })), faden: { ...GRUEN, nach: [29.5, -3.62, .03], ueber: [[w[0] - .12, -3.8, .045], [w[0] + .12, -3.73, .045], [w[0] + .6, -3.71, .045], [9, -3.68, .045], [16, -3.65, .045]], hang: .15, rund: .8, enden: [ende, 'leer'] } }, ...o }));
  // Gruen spiegelt sich auf der Wange: weicher Verlauf, nur auf dem Kopf
  const SCHEIN = (k, o) => { const r = DU(k, o), [x, y] = r.head, R = r.r || .3 * r.ppm; k.draw(c => { c.save(); c.beginPath(); c.ellipse(x, y + R * .1, R * .97, R * .9, 0, 0, 7); c.clip(); const g = c.createRadialGradient(x + R * .15, y + R * 1.25, R * .1, x + R * .15, y + R * 1.25, R * 1.35), a = .3 + .04 * Math.sin(k.t * 5); g.addColorStop(0, `rgba(70,230,95,${a})`); g.addColorStop(.55, `rgba(70,230,95,${a * .5})`); g.addColorStop(1, 'rgba(70,230,95,0)'); c.fillStyle = g; c.fillRect(x - 2 * R, y - 2 * R, 4 * R, 4 * R); c.restore(); }); return r; };
  const uhr = k => H.uhr(k, 10, 10, { welt: [7.1, -1.62, 2.5], blick: -90, r: .3 });

  Z('1', 'BH.t_laden', k => { uhr(k); const e = k.at('1.letzte'), du = vorn(H.du(k, [[e, 5.75, -1.75], [k.d - .1, 5.1, -2.55, 'lin']], [[e - .85, 84], [e + .1, -120]], { kopf: [[.25, 0], [.7, 28], [1.05, 0]], legs: [[0, 'stand'], [e, 'walk'], [k.d - .1, 'stand']], arms: [[0, 'down'], [e, 'walk']], emo: 'neutral', schnuere: weg(4.6, -2.2) })); H.schweif(k, du, { weg: [[4.9, -2.75], [4.0, -2.6], [2.8, -2.2]] }); k.sfx('ding', e - .4, .3); }, { mood: 'gemuetlich' });
  Z('1.Auch', 'BH.t_laden', k => { uhr(k); const a = .22, zu = k.kf([[0, .75], [a, 0, 'in']]), ru = k.t < a ? 0 : Math.exp(-(k.t - a) * 6) * Math.sin((k.t - a) * 20); k.prop('e10_ladentuer', { welt: [5.95, -1.42, 0], auf: zu, innen: 0, f: '#b8553f', schatten: 0, s: .82 }); const du = vorn(H.du(k, [4.95, -2.5, 0], -72, { arms: { L: [.5, .3, 'open', 0, 'front', undefined, .55], R: [.62, .34, 'open', 0, 'front', undefined, .45] }, look: [[0, 0, .2], [.35, 0, .9]], pitch: [[0, .1], [.4, .45]], emo: 'deadpan', lean: ru * -7, schnuere: weg(4.4, -2.3) })); H.schweif(k, du, { nach: [6.25, -1.45, .1], ueber: k.t < a ? [[5.5, -1.95, .03]] : [], zug: k.t < a ? .5 : .97, quaste: 0 }); k.sfx('knock', a, .35); k.sfx('creak', a + .15, .2); }, { weg: .5, cam: [900, 560, 1.2] });
  Z('2', 'BH.t_knoten', k => { const z = k.at('2.zieht'); const RUCK = { L: [-.5, .3, 'relax', 0, 'front', undefined, .75], R: [.18, .93, 'relax'] }, NACH = { L: [-.12, .52, 'relax', 0, 'front', undefined, .7], R: [.18, .93, 'relax'] }; DU(k, { arms: [[0, HAENGT], [z, RUCK], [z + .55, NACH]], dx: [[z, 0], [z + .12, 26, 'out'], [z + .6, 6]], lean: [[z, 0], [z + .12, 7, 'out'], [z + .6, 1]], emo: [[0, 'neutral'], [z + .1, 'curious']], look: [[z, 0, 0], [z + .3, .25, .85]], kopf: [[z, 0], [z + .4, 12]], pitch: [[z, 0], [z + .4, .3]], schnuere: { ...weg(4.35, -2.1), ...(k.t > z ? { faden: { nach: ['rechts', 800], dick: k.kf([[z, .1], [z + .1, .48], [z + .7, .3]]), zug: k.kf([[z, .4], [z + .1, .96], [z + .8, .45]]), enden: ['fluse', 'leer'] } } : {}) } }); k.sfx('creak', z, .22); }, { mood: 'pause', weg: [0, .3, 'lin'] });
  H.bild('3', k => H.handgelenk(k, { seite: 'links', ort: 'bahnhof' }), { cam: [[0, 960, 540, 1.0009], [2.2, 975, 545, 1.05]] });
  Z('3.Es', 'BH.t_knoten', k => { const f = k.at('3.Faden'); DU(k, { arms: [[0, HAENGT], [.3, ZEIGT]], emo: [[0, 'neutral'], [f, 'curious']], look: [[0, .1, .4], [.5, .2, .95]], pitch: [[0, .1], [.5, .3]], kopf: -6 }); }, { weg: .5, cam: [950, 520, 1.1] });

  H.bild('4', k => { gelenk(k); k.sfx('creak', k.at('4.Faden'), .22); }, { mood: 'spannung' });
  H.bild('4.Paketschnur', k => { gelenk(k); k.sfx('creak', .05, .3); }, { cam: [[0, 960, 540, 1.04], [1.4, 960, 540, 1.09]] });
  Z('4.Gartenschlauch', 'BH.t_weg', k => { const du = LINIE(k, [3.7, -4.3, 0], { emo: 'surprised', ende: 'band', kopf: -30, look: [.3, .1] }); H.schweif(k, du); k.sfx('streng', .05, .2); });
  Z('4.Knallgrün', 'BH.t_knoten', k => { SCHEIN(k, { arms: ZEIGT, emo: 'surprised', look: [.2, .95], pitch: .3, kopf: -6 }); }, { weg: .5, cam: [950, 520, 1.12] });
  Z('5', 'BH.t_knoten', k => { DU(k, { arms: [[0, ZEIGT], [.4, { L: [-.08, .06, 'open', 0, 'front', undefined, .8], R: [.18, .93, 'relax'] }]], emo: 'curious', look: [.2, .95], kopf: [[0, -6], [.6, -2]], pitch: .3 }); }, { weg: [.2, .6, 'lin'] });
  H.bild('5.ersten', k => gelenk(k, { nah: 1.05, beule: 1 }), { cam: [[0, 960, 540, 1.0009], [2.2, 930, 520, 1.14]] });
  Z('5.Handgelenk', 'BH.t_knoten', k => { DU(k, { arms: { L: [-.08, .06, 'open', 0, 'front', undefined, .8], R: [.18, .93, 'relax'] }, emo: 'surprised', look: [.2, .95], kopf: -2, pitch: .3 }); }, { weg: .5, cam: [950, 500, 1.18] });

  // Ab hier fast nichts mehr. Die Hand dreht sich auf, dann steht das Bild.
  H.bild('6', k => gelenk(k, { nah: 1.05, beule: 1, rho: [[.35, 0], [1.3, 24]] }), { mood: 'pause', cam: [930, 520, 1.14] });
  H.bild('7', k => gelenk(k, { nah: 1.05, beule: 1, rho: [[.03, 24], [.36, 180]] }), { cam: [930, 520, 1.14] });
  Z('8', 'BH.t_laden', k => { uhr(k); const du = vorn(H.du(k, [5.35, -1.95, 0], -96, { arms: { L: [.18, .93, 'relax'], R: [.42, .84, 'relax', 0, 'front', undefined, .2] }, noblink: true, emo: 'deadpan', look: [[0, 0, 0], ['8.Pferd', 0, .5]], schnuere: { faden: { ...GRUEN, nach: [13, -3.3, .02], ueber: [[5.7, -2.3, .02], [7.2, -2.75, .02]] }, ...weg(4.9, -2.6) } })); H.schweif(k, du, { weg: [[5.0, -2.1], [4.2, -2.5], [2.9, -2.3]] }); }, { weg: .5 });
  Z('9', 'BH.t_knoten', k => { DU(k, { arms: { L: [-.1, .3, 'open', 0, 'front', undefined, .8], R: [.18, .93, 'relax'] }, emo: [[0, 'neutral'], ['9.wartet', 'curious']], look: [[0, .3, .8], [.35, .3, .8], [.9, .8, .35]], kopf: [[.3, 0], [1.0, 26]], pitch: [[.3, .25], [.9, .1]], schnuere: { ...weg(4.35, -2.1), faden: { nach: ['rechts', 640], zug: .8, enden: ['band', 'leer'] } } }); }, { weg: .5, cam: [960, 500, 1.14] });
  Z('9.Seit', 'BH.t_weg', k => { const du = LINIE(k, [4.3, -4.45, 0], { kopf: -34, look: [.3, 0] }); H.schweif(k, du); });
};
