// Folge 8, Teil C: eigene Helfer.   const C = require('./_teil_c')(H, T);
//   C.hebelhand(k, [[0, 'weiss'], [.6, 'gelb']], { grau: 1, griff: 0 })   Koschels rechte Hand gross ueber den Hebeln (nur RU.t_pult). Ziel 'gelb' | 'weiss' | 'blau' | 'weg' | [x, y] im Bild; griff 1 = umfasst den Knauf, sonst zeigt der Finger; zug [[t, 0], [t, 1]] = zieht nach vorn unten; mit Fahrt RU.t_pulth bewegt sich der Hebel wirklich mit; unten: ['weiss'] = steht schon gezogen
//   C.sonne(k, z)   tiefe Sonne ueber der Stadt in RU.t_tot (links hinten), z = Hoehe in m (62 = zwei Handbreit ueber den Daechern, 30 = am Rand); VOR den Figuren aufrufen
//   C.tisch(k, { e, schlaf, pudding, heft, unruhe })   Kantine: EDDA mit neun Leuten (KL.k_edda, KL.k_tot, KL.k_du)
//   C.tritt(k)      kleiner Holztritt an Eddas Platz (RU.EDDA); Edda danach mit z = C.TRITT zeichnen
module.exports = (H, T) => {
  const { P, shape, smooth, ell, line, col } = T, { E8, GRAU } = H, { finger, aermel, WER } = E8;
  const hebelhand = (k, weg, o = {}) => {
    const { grau = 1, griff = 0, zug, ab = 0 } = o, W = { ...WER.koschel }, h = grau ? GRAU : W.haut, na = T.shade(h, .3);
    const frei = /pulth$/.test((k.shot.opt.fahrt || '')), HX = { gelb: [1.66, '#ffc928'], weiss: [1.9, '#fbfbf5'], blau: [2.14, '#2f6fe0'] }, ziel = weg[weg.length - 1][1];
    // Knauf eines Hebels; u 0 = Ruhelage nach hinten, 1 = nach vorn gezogen
    const knauf = (f, u) => { const w = (13 - 58 * u) * Math.PI / 180, x = HX[f][0]; return [x, 3.14 + Math.sin(w) * .32, 1.0 + Math.cos(w) * .32]; }, zieht = t => zug ? Math.max(0, Math.min(1, T.kf(zug, t))) : 0;
    if (frei) k.draw((c, t) => { for (const f of ['blau', 'weiss', 'gelb']) { const q = k.p3(...knauf(f, f === ziel ? zieht(t) : (o.unten || []).includes(f) ? 1 : 0)), b = k.p3(HX[f][0], 3.14, .99), r = .064 * q.ppm, lw = .042 * q.ppm;
      const st = c.createLinearGradient(b.x - lw / 2, 0, b.x + lw / 2, 0); st.addColorStop(0, '#8d93a6'); st.addColorStop(.4, '#c9cedb'); st.addColorStop(1, '#7e8498'); c.lineCap = 'round'; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(q.x, q.y); c.lineWidth = lw; c.strokeStyle = st; c.stroke();
      const g = c.createRadialGradient(q.x - r * .35, q.y - r * .4, r * .1, q.x, q.y, r * 1.05); g.addColorStop(0, T.shade(HX[f][1], .35)); g.addColorStop(.45, HX[f][1]); g.addColorStop(1, T.shade(HX[f][1], -.28)); c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.fillStyle = g; c.fill(); } });
    k.draw((c, t) => {
      const ort = q => { if (Array.isArray(q)) return q; const b = k.p3('hebel_' + (q === 'weg' ? 'blau' : q)); return q === 'weg' ? [b.x + 900, b.y + 260] : [b.x, b.y]; };
      let p = ort(weg[0][1]); for (let i = 1; i < weg.length; i++) { const d = weg[i][2] || .32, u = Math.max(0, Math.min(1, (t - weg[i][0]) / d)), g = u * u * (3 - 2 * u), z = ort(weg[i][1]); p = [p[0] + (z[0] - p[0]) * g, p[1] + (z[1] - p[1]) * g - Math.sin(g * Math.PI) * 22]; }
      const m = k.p3('hebel_weiss').ppm, s = m / 1500, u = zieht(t), z0 = frei && u > 0 ? k.p3(...knauf(ziel, 0)) : 0, z1 = z0 ? k.p3(...knauf(ziel, u)) : 0, y = (z0 ? z1.y - z0.y : frei ? 0 : u * .12 * m) + Math.sin(t * 2.1) * 2; if (z0) p = [p[0] + z1.x - z0.x, p[1]];
      c.save(); c.translate(p[0], p[1] + y); c.scale(s, s); c.rotate(.16);
      if (griff) { // Faust um den Knauf, kommt von rechts
        aermel(c, 250, 30, 6, 4200, 250, W); finger(c, 70, 96, 172, 190, 84, h, { nagel: 0 });
        shape(c, smooth([[262, -84], [120, -140], [0, -136], [-60, -70], [-64, 40], [-30, 120], [90, 150], [262, 132]]), h, { lw: 11, shW: 50, hi: false });
        for (const [x, y0] of [[-34, -96], [-48, -28], [-40, 40], [-14, 98]]) finger(c, 130, y0, 180, 160 - x * .1, 70, h, { nagel: na });
      } else { // Zeigefinger tippt an
        aermel(c, 470, 90, 8, 4200, 250, W); finger(c, 260, 30, 184, 268, 78, h, { nagel: na });
        shape(c, smooth([[480, -30], [340, -62], [226, -30], [200, 60], [230, 170], [340, 206], [480, 190]]), h, { lw: 11, shW: 46, hi: false });
        for (const y0 of [84, 140, 186]) finger(c, 330, y0, 180, 128 - (y0 - 84) * .3, 66, h, { nagel: na, falten: false }); finger(c, 380, 10, 206, 150, 74, h, { nagel: na });
      }
      c.restore();
    });
  };
  P.reg('e8c_sonne', c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1600); g.addColorStop(0, 'rgba(255,236,180,.85)'); g.addColorStop(.32, 'rgba(255,216,140,.4)'); g.addColorStop(1, 'rgba(255,206,130,0)'); c.fillStyle = g; c.fillRect(-1600, -1600, 3200, 3200); c.beginPath(); c.arc(0, 0, 400, 0, 7); c.fillStyle = col('#fff1c4'); c.fill(); });
  const sonne = (k, z = 62, gr = 12) => k.draw((c, t) => { const q = k.p3(-118, 260, z), e = q.ppm * gr / 400; c.save(); c.translate(q.x, q.y); c.scale(e, e); P.draw(c, 'e8c_sonne', {}, t); c.restore(); });
  // Holztritt hinter dem Gelaender: Edda ist klein, ohne ihn liegt das gelbe Rohr genau vor ihrem Mund. Edda steht dann auf z = TRITT
  const TRITT = .2;
  P.reg('e8c_tritt', c => { shape(c, k => k.rect(-150, -80, 300, 80), '#c98d55', { lw: 9, shW: 30 }); line(c, [[-150, -52], [150, -52]], 6, 'rgba(90,45,15,.45)'); shape(c, k => k.rect(-162, -92, 324, 26), '#dba56c', { lw: 9, shW: 8 }); });
  const tritt = (k, x = -2.25, y = 2.95) => k.prop('e8c_tritt', { welt: [x, y + .02, 0] });
  // ---------- Kantine: EDDA und neun Leute am vollen Tisch (Kapitel 14, wieder in 21) ----------
  // tisch(k, { e: Werte fuer EDDA, schlaf: 0..1 (mit1 kippt an ihre Schulter, Standard 1), wach: 1 (sitzt noch gerade), pudding: 0..1 (mit5 schiebt ihn zu EDDA, Standard 1), heft: 0, unruhe: 1 (zwei Unruhige vor der Tuer, nur k_tot) })
  T.EMO.schnarcht = T.EMO.schnarcht || { eyes: 'closed', brow: [6, 8], mouth: 'O' };
  const TK = { L: [-.03, .33, 'relax', 0, 'front', undefined, .66], R: [-.03, .33, 'relax', 0, 'front', undefined, .66] }, KE = H.PL.KL.KEDDA, { RE, LI, SCHOSS } = H;
  const heftAuf = (k, x, y, z, b = .34) => { const m = b / 1260, p0 = k.p3(x, y, z), px = k.p3(x - 100 * m, y, z), py = k.p3(x, y + 100 * m, z); k.draw((c, t) => { c.save(); c.transform((px.x - p0.x) / 100, (px.y - p0.y) / 100, (py.x - p0.x) / 100, (py.y - p0.y) / 100, p0.x, p0.y); P.draw(c, 'e8_heft', { seite: 'leer', grundlos: 1, stift: 1 }, t); c.restore(); }); };
  const tisch = (k, o = {}) => {
    const { e = {}, wach, pudding = 1, unruhe } = o, t = k.wt, u = wach ? 0 : o.schlaf === undefined ? 1 : o.schlaf;
    const setz = (n, x, y, b, { tief = 0, ...q } = {}) => H.A(k, n, [x, y, -tief], b, { talk: false, legs: 'sit', seat: H.sitzhoehe(n, .45), arms: TK, phase: x * 3, ...q });
    const kaut = f => ({ emo: 'kaut', talk: .16 + .16 * Math.sin(t * 8 + f) });
    if (unruhe) [['freund1', 3.5, .3, 190, 1], ['mit7', 2.95, .5, 262, 6]].forEach(([n, x, y, b, s]) => H.A(k, n, [x, y, 0], b, { ...H.pose(k, false, s, n), ...(n === 'freund1' ? { arms: 'hips', emo: 'angry' } : {}) })); // mehr als 2,40 m von EDDA
    // Kopfende rechts, hintere Bank (fern zuerst), EDDA, Schlaefer, Kopfende links
    k.prop('e8_stuhl', { welt: [3.2, 1.38, 0], blick: 170, f: '#e2553f' }); setz('freund3', 3.18, 1.4, 172, { emo: 'smile', look: [-.2, .1] });
    setz('mit9', 2.58, 2.34, -108, { emo: 'neutral', look: [-.3, .2] });
    setz('mit5', .78, 2.34, -84, { emo: 'smile', look: [.6, .3], arms: { [RE]: TK.L, [LI]: [-.12, .34, 'open', 0, 'front', undefined, .62 + .3 * pudding] } });
    setz('mit2', .1, 2.34, -70, { ...kaut(0), arms: { [RE]: [-.3, .1, 'grip', 0, 'front', undefined, .6], [LI]: TK.R } });
    // Reihenfolge fest: Schlaefer zuerst (steht rund .5 m tiefer), EDDA zuletzt. Keine tiefe setzen, sonst liegen beide gleich tief und zerschneiden sich
    setz('mit1', 2.24 + .19 * u, 2.34, -100, { tief: .2 * u, emo: u < .5 ? 'neutral' : 'schnarcht', noblink: u > .3, lean: -10 * u, tilt: (-26 + 1.2 * Math.sin(t * 1.6)) * u, pitch: .15 * u, arms: u > .5 ? SCHOSS : TK, look: [.1, .3] });
    const r = H.sitz(k, 'eddaf', KE, { grau: 1, arms: { L: [.12, .32, 'relax', 0, 'front', undefined, .7], R: TK.R }, emo: 'neutral', ...e });
    for (const [x, b] of [[.3, 1], [2.15, 0], [2.6, 0]]) k.prop('e8_tablett', { welt: [x, 1.96, .745], pudding: 0, brot: b, schatten: 0 });
    if (o.heft !== 0) heftAuf(k, 1.42, 1.86, .745);
    k.prop('e8_pudding', { welt: [.74 + .22 * pudding, 1.9, .745], s: 1.9, wackel: pudding > 0 && pudding < 1 ? 1 : .15, schatten: 0 });
    k.prop('e8_stuhl', { welt: [-.36, 1.86, 0], blick: 10, f: '#4fa8a0' }); setz('mit6', -.34, 1.86, 12, { emo: 'smile', look: [.3, .1] });
    // vordere Bank von hinten, ganz rechts, damit EDDA und der Schlaefer frei bleiben
    setz('mit8', 2.76, 1.42, 122, kaut(2)); setz('mit3', 2.6, 1.42, 118, { emo: 'calm' }); setz('mit4', 2.44, 1.42, 116, { emo: 'doest' });
    return r; };
  // Haende fest um die Gondelstange: an jeder Rig-Hand reicht der Handruecken bis zur Stange, die Finger liegen vorn darum. e, d = Rueckgaben von EDDA (links) und DU (rechts), eines darf fehlen. pink: 1 = DUs Rechte
  const umStange = (k, e, d, o = {}) => { const { pink = 1, nur = 'beide', welt = [0, .05, 1] } = o, st = k.p3(...welt), m = (e || d).ppm / 400, DUH = WER.du ? WER.du.haut : H.E8.wer('du').haut, ED = '#7a4a2e', L = [];
    if (e) { if (nur !== 'rechts') L.push([e.links, ED, 1]); if (nur !== 'links') L.push([e.rechts, ED, 1]); } if (d) { if (nur !== 'rechts') L.push([d.links, DUH, -1]); if (nur !== 'links') L.push([d.rechts, pink ? H.mixc(DUH, H.FARBE.koschel, .4) : DUH, -1]); }
    k.draw(c => { for (const [h, f, s] of L.sort((a, b) => a[0][1] - b[0][1])) { const w = Math.max(40, Math.abs(st.x - h[0]) / m + 26); c.save(); c.translate(st.x, h[1]); c.scale(m * s, m); shape(c, T.rr(-w, -27, w, 54, 24), f, { lw: 5, shW: 6 }); for (let i = 0; i < 4; i++) shape(c, T.rr(-16, -27 + i * 13.5, 42 - Math.abs(i - 1.5) * 4, 14.5, 7), f, { lw: 4, shW: 3 }); c.restore(); } }); if (d && pink && nur !== 'links') H.glimm(k, d, 'koschel', .8); };
  return { umStange, hebelhand, sonne, tritt, TRITT, tisch };
};
