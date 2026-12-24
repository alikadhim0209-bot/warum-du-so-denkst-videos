// Kapitel 17 "fragen": Papa sitzt die ganze Zeit mit am Tisch, hinter der Kuehlschrank-Anleitung. Abends faellt das Thermometer unter seiner Fingerkuppe auf acht. Danach faltet er allein.
const _h = require('./_h');
module.exports = (S, T) => {
  const H = _h(S, T), { P, shape, line, rr, ell, poly, smooth, tube, col, shade, INK, clamp, rnd, kf } = T, F3 = require('../../engine/fahrt'), R = require('../../engine/rig'), Look = R.Look;
  const TI = .765, DU = [1.2, .35], PA = [2.05, 1.35], MA = [2.75, .7]; // Tischhoehe, Plaetze
    const tt = (k, n, x, y, o = {}) => k.prop(n, { welt: [x, y, TI], schatten: .5, schlag: 0, tiefe: -.05, ...o });

  // ---------- Personen am Tisch ----------
  const du = (k, { ort, ...o } = {}) => H.sitzt(k, 'du13', ort || DU, 40, .46, { emo: 'deadpan', arms: { L: [.05, .62, 'relax', 0, 'front', undefined, .7], R: [.05, .62, 'relax', 0, 'front', undefined, .7] }, ...o });
  // Die Anleitung vor dem Gesicht: tief 0 = nur Haare schauen heraus, 1 = vor der Brust. Finger im grauen Handschuh greifen um die Kanten, an der Bildseite des Lochhandschuhs (R) guckt die Kuppe heraus
  const heft = (tief, blatt, hinten) => (c, i) => { if (Math.cos(i.dreh * Math.PI / 180) < 0 !== hinten) return; const t = i.dreh * Math.PI / 180, u = kf(tief, jetzt), si = Math.sin(t), g = 2.05; c.save(); c.translate(i.neck[0] + si * 62, i.neck[1] - 128 + u * 205 + Math.sin(jetzt * 1.3) * 2.5); c.rotate(.015); c.scale(g * .96, g);
    if (hinten) { for (const d of [-1, 1]) { shape(c, poly([[0, -58], [d * 78, -66], [d * 80, 44], [0, 54]]), '#fffaf0', { lw: 4, shW: 10 }); for (let j = 0; j < 6; j++) line(c, [[d * 14, -42 + j * 15], [d * (j % 3 === 2 ? 44 : 64), -45 + j * 15]], 3.4, '#b9b2c8'); } line(c, [[0, -58], [0, 54]], 4); c.restore(); return; }
    const b = Array.isArray(blatt) ? kf(blatt, jetzt) : 0; if (b > 0 && b < 1) { const X = 74 * Math.cos(b * Math.PI), h = 36 * Math.sin(b * Math.PI); shape(c, poly([[0, -56], [X * .55, -60 - h * .75], [X, -60 - h], [X, 40 - h], [0, 50]]), '#fffaf0', { lw: 4, shW: 8 }); } // Seite klappt auf Papas Seite um, nur die Oberkante schaut ueber den Heftrand
    P.draw(c, 'e5_anleitung', { offen: 1 }, jetzt);
    for (const d of [-1, 1]) for (let j = 0; j < 4; j++) { const y = -8 + j * 12, loch = d === 1 && j === 0; shape(c, rr(d > 0 ? 60 : -86, y - 6.5, 26, 13, 6.5), '#8f97a3', { lw: 3.6, shW: 4 }); if (loch) shape(c, rr(58, y - 5, 12, 10, 5), '#d9b49c', { lw: 2.6, sh: false }); }
    c.restore(); };
  let jetzt = 0;
  const LIEST = y => ({ L: [.16, y, 'grip', 0, 'front', undefined, .5], R: [.16, y, 'grip', 0, 'front', undefined, .5] }); // die Haende stecken hinter dem Heft
  const papa = (k, o = {}) => { jetzt = k.t; const { tief = 0, blatt, ort, ...r } = o, L = Array.isArray(tief) ? tief : [[0, tief]]; return H.sitzt(k, 'papal', ort || PA, -130, .46, { arms: LIEST(-.3 + .62 * kf(L, k.t)), front: heft(L, blatt, false), behind: heft(L, blatt, true), look: [0, .5], ...r }); };
  const schael = (k, bis = 1e9) => { const u = t => Math.min(t, bis), a = Math.sin(u(k.t) * 7.5) * .09; return { L: [.0, .47, 'grip', 0, 'front', undefined, .62], R: [-.02, .36 + a, 'grip', 0, 'front', undefined, .7] }; };
  const mama = (k, o = {}) => { const { bis, ort, ...r } = o; return H.sitzt(k, 'mama', ort || MA, 190, .46, { arms: schael(k, bis), hold: { L: { p: 'e5_kartoffel', s: .85, y: 4 }, R: { p: 'e5_schaeler', s: .85, rot: 200 } }, look: [0, .8], ...r }); };
  // Papa in a3: rechts der Tischkante hinter dem Tisch, links davon vor der Stuhllehne (zwei Durchgaenge mit Beschnitt)
  const amTisch = (k, male) => { male(.25); const x = k.p3(1.9, 1.143, TI).x; k.ctx.save(); k.ctx.beginPath(); k.ctx.rect(-4000, -4000, 4000 + x, 9000); k.ctx.clip(); male(-.2, { schatten: 0 }); k.ctx.restore(); };
  // Arm S1 noch einmal ueber Tisch und Tellern (die Figur selbst liegt mit tiefe .25 sauber hinter der Tischkante); mer = Merker aus der Option arme
  const LOCH = { point: [6, 60], relax: [3, 42], grip: [14, 26] };
  const armVor = (k, f, mer, S1, mit) => { const { i, sp, m } = mer[0], a = S1 === 'L' ? i.aL : i.aR, fa = sp.sleeve || sp.top, g = i.B.aw / 54 * (sp.handS || 1) * 1.02 * (sp.handschuh ? 1.42 : 1), sn = Math.sin(i.dreh * Math.PI / 180), hd = Math.abs(sn) > .5 ? Math.sign(sn) : a.d, hx = a.h[0] + Math.cos(a.ang) * 16, hy = a.h[1] + Math.sin(a.ang) * 16, haut = sp.handschuh || sp.skin;
    H.imBild(k, f.welt, c => { const alt = c.getTransform(), st = Look.strich; c.setTransform(m); Look.strich = F3.strich(f.s); tube(c, a.s, a.k, a.h, i.B.aw, fa); if (mit) mit(c, hx, hy);
      c.save(); c.translate(...a.h); c.rotate(a.ang - Math.PI / 2); c.translate(0, 16); if (sp.handschuh) P.draw(c, 'e5_arm', { aw: i.B.aw, haut: null, aermel: fa, lang: i.B.arm[1] * .74, bundF: sp.e5.bund }, k.t); else shape(c, rr(-i.B.aw * .54, -22, i.B.aw * 1.08, 18, 7), sp.cuff || shade(fa, -.12), { lw: 7, shW: 8 }); c.restore();
      R.hand(c, a.type, hx, hy, a.ang, hd, g, haut);
      if (S1 === 'R' && sp.handschuh) { c.save(); c.translate(hx, hy); c.rotate(a.ang - Math.PI / 2); c.scale(hd * g, g); c.translate(...(LOCH[a.type] || LOCH.relax)); shape(c, ell(0, -3, 13, 9), shade(sp.handschuh, -.22), { lw: 0, sh: false }); shape(c, ell(0, 4, 8.5, 10), '#d9b49c', { lw: 4, sh: false }); line(c, [[-3, 8], [3, 8]], 2.4, '#f3dccb'); c.restore(); }
      Look.strich = st; c.setTransform(alt); }, { tiefe: -1.2 }); };
  const kartoffeln = k => { for (const [x, y, g] of [[2.2, .72, 0], [2.3, .62, 0], [2.18, .56, 0], [2.36, .9, 1], [2.28, .96, 1]]) tt(k, 'e5_kartoffel', x, y, { geschaelt: g, s: .8 }); };

  // ---------- Abendbrot ----------
  P.reg('e5c_fragen_brot', (c, o) => { shape(c, rr(-62, -26, 124, 30, 15), '#c98a4a', { lw: 6, shW: 10 }); shape(c, rr(-56, -34, 112, 20, 10), '#ffe9a8', { lw: 5, shW: 6 }); shape(c, rr(-48, -42, 82, 14, 6), '#e89a94', { lw: 5, shW: 5 }); });
  P.reg('e5c_fragen_brothand', c => { shape(c, smooth([[-46, -8], [-40, -44], [0, -54], [40, -44], [46, -8], [36, 10], [-36, 10]]), '#d9a05a', { lw: 6, shW: 12 }); shape(c, smooth([[-34, -8], [-30, -36], [0, -44], [22, -38], [16, -26], [32, -20], [30, 0], [-26, 2]]), '#fff0bd', { lw: 4, sh: false }); });
  const gedeckt = (k, o = {}) => { for (const [x, y] of [[1.98, 1.0], [2.3, .62], [1.66, .42]]) { tt(k, 'e5_teller', x, y, { thermo: 0, s: .5 }); if (!(o.ohne && x < 1.7)) tt(k, 'e5c_fragen_brot', x, y, { s: .55, hoch: .015, tiefe: -.08 }); } tt(k, 'e5_glas', 2.2, .95, { pegel: .6, s: .8 }); };
  const kaut = () => ({ R: { p: 'e5c_fragen_brothand', s: 1.25, y: 6 } });
  const brotL = { L: { p: 'e5c_fragen_brothand', s: 1.25, y: 6 } }, ISSTP = { L: [-.02, .3, 'grip', 0, 'front', undefined, .62], R: [.12, .62, 'relax', 0, 'front', undefined, .2] };
  const ISST = { L: [.12, .4, 'relax', 0, 'front', undefined, .6], R: [-.02, .3, 'grip', 0, 'front', undefined, .62] };
  // Tisch von oben fuer die Nahaufnahmen: Tuch im Lampenlicht, Rand von DUs leerem Teller
  const tuch = (k, x, y, g) => /* links: DUs leerer Teller */ k.draw((c, t) => { const v = c.createRadialGradient(900, 420, 80, 960, 540, 1250); v.addColorStop(0, '#fbe6bd'); v.addColorStop(.55, '#f0cf9c'); v.addColorStop(1, '#c08a62'); c.fillStyle = v; c.fillRect(-200, -200, 2320, 1480);
    c.lineCap = 'round'; for (let i = 0; i < 46; i++) { c.beginPath(); c.moveTo(-200, i * 34 * g - 160); c.lineTo(2120, i * 34 * g - 190); c.lineWidth = 2; c.strokeStyle = 'rgba(150,100,60,.10)'; c.stroke(); c.beginPath(); c.moveTo(i * 52 * g - 200, -200); c.lineTo(i * 52 * g - 170, 1300); c.stroke(); }
    c.save(); c.translate(x, y); c.scale(g, g); c.save(); c.filter = 'blur(14px)'; c.fillStyle = 'rgba(70,30,60,.35)'; c.beginPath(); c.arc(16, 24, 372, 0, 7); c.fill(); c.restore(); shape(c, ell(0, 0, 370, 370), '#ffffff', { lw: 12, shW: 30 }); shape(c, ell(0, 0, 262, 262), '#eef4fa', { lw: 6, sh: false });
    c.restore(); }, true);
  // Thermometer und Finger: die blosse Kuppe liegt am unteren Glasrohr. (x, y) = Mitte des Thermometers, s = Groesse, da 0..1 = Finger liegt an
  const messung = (k, x, y, s, wert, da = 1, rot = -7, dreh = -98) => { const g = s * .62, a = rot * Math.PI / 180, bx = 8, by = 84, zx = x + (bx * Math.cos(a) - by * Math.sin(a)) * s, zy = y + (bx * Math.sin(a) + by * Math.cos(a)) * s, w = dreh * Math.PI / 180, kx = -112, ky = -268, ox = (kx * Math.cos(w) - ky * Math.sin(w)) * g, oy = (kx * Math.sin(w) + ky * Math.cos(w)) * g, weg = 1 - da, lebt = Math.sin(k.t * 1.7) * 1.2;
    k.draw(c => { c.save(); c.translate(x + 16 * s * .5, y + 22 * s * .5); c.rotate(a); c.scale(s, s); c.filter = 'blur(12px)'; c.fillStyle = 'rgba(70,30,60,.4)'; c.beginPath(); rr(-88, -210, 200, 440, 78)(c); c.fill(); c.restore(); }, true);
    H.gross(k, 'e5_thermo', { x, y, s, rot, wert, messen: 1, strich: .7 });
    k.draw(c => { c.save(); c.filter = 'blur(10px)'; c.globalAlpha = .35 * da; c.fillStyle = '#461e3c'; c.beginPath(); c.ellipse(zx + 60 * s, zy + 26 * s, 90 * s, 22 * s, .1, 0, 7); c.fill(); c.restore(); }, true);
    H.gross(k, 'e5_handruecken', { x: zx - ox + weg * 700, y: zy - oy - weg * 330 + lebt, s: g, rot: dreh, wer: 'papa', handschuh: 1, loch: 1, aermel: '#a8442f', lang: 1500, spreiz: .5, beug: [.55, 0, .95, 1, 1], strich: .7 }); return [zx, zy]; };

  // 1 Kuechentisch. Papa ist nur ein Heft mit Handschuhen.
  H.S(1, 'kueche.a2', k => {
    papa(k); mama(k); kartoffeln(k); du(k, { blick: 15, kopf: -12, look: [.6, 0], arms: 'lap' });
  }, { weg: [.55, .9, 'lin'], mood: 'pause', cam: [1010, 520, 1.12] });
  // ueber Papas Schulter auf DU
  const PV = [1.95, 1.63];
  H.S([1, 'Papa'], 'kueche.a4', k => {
    du(k, { blick: 30, kopf: 14, look: [-.5, 0], noblink: true }); papa(k, { ort: PV, weich: 3.5 });
  }, { weg: 0, cam: [[0, 900, 540, 1.08], [2, 900, 540, 1.13]] });
  // 2 Mama, neben ihr das Heft
  H.S(2, 'kueche.a3', k => {
    amTisch(k, (tiefe, m) => papa(k, { noblink: true, tiefe, ...m })); mama(k, { ort: [2.85, .42], bis: .75, look: [[0, 0, .7], [.05, -.3, 0]], tilt: [[.3, 0], [.6, -5]] }); kartoffeln(k);
  }, { weg: 0, cam: [1010, 520, 1.1] });
  // 3 DU dreht den Kopf ein Stueck
  H.S(3, 'kueche.a4', k => {
    du(k, { blick: 30, kopf: [[.25, 14], [.75, -14]], look: [[0, -.4, 0], [.3, .3, 0]], emo: 'neutral', noblink: true }); papa(k, { ort: PV, weich: 3.5 });
  }, { weg: 0, cam: [860, 480, 1.32] });
  // 4 Papa, ueber den Rand
  H.S(4, 'kueche.a3', k => {
    k.sfx('paper', .85, .5); papa(k, { emo: 'neutral', tief: [[0, .1], [.4, 1.28]], look: [[0, .3, 0], [.8, 0, .8]], blatt: [[.75, 0], [1.2, 1]], noblink: true });
  }, { weg: 0, cam: [740, 500, 1.22] });
  // 5 Er steht auf
  H.S(5, 'kueche.a2', k => {
    jetzt = k.t; mama(k, { look: [[0, 0, .7], [.5, -.4, -.3]], bis: .3 }); const ab = .5, LH = [[0, 1.28], [.3, 1.28], [ab, 2.1, 'in']], HOLT = { L: [.16, .5, 'grip', 0, 'front', undefined, .5], R: [.16, .5, 'grip', 0, 'front', undefined, .5] }, H2 = { L: [.16, .85, 'grip', 0, 'front', undefined, .5], R: [.16, .85, 'grip', 0, 'front', undefined, .5] };
    H.A(k, 'papal', [[.62, ...PA, 0], [1.3, 1.72, 1.75, 0, 'lin']], [[0, -130], [.5, -130], [.74, -195]], { legs: [[0, 'sit'], [.06, 'stand'], [.62, 'walk']], seat: H.sitz(1.78, 'adult', .36), dy: [[0, 34], [.08, 34], [.36, -6, 'io'], [.46, 0]], lean: [[0, 4], [.12, 10], [.38, 0]], arms: [[0, HOLT], [.28, HOLT], [ab, H2], [ab + .2, 'walk']], front: (c, i) => { if (k.t < ab) heft(LH, 0, false)(c, i); }, look: [[0, 0, .6], [.3, 0, .9], [.6, 0, 0]], noblink: true });
    if (k.t >= ab) H.aufBoden(k, 'e5_anleitung', [1.9, .92, TI], { dreh: 160, s: .95 }); kartoffeln(k); du(k, { ort: [1.12, .3], blick: 35, kopf: -10, look: [[0, .6, 0], [.6, .2, -.3]], arms: 'lap' }); k.sfx('paper', ab, .3);
  }, { weg: .8, cam: [930, 500, 1.2] });
  // am Fenster: linker Fluegel als bewegliche Zeichnung genau ueber den Sprossen der Kulisse (Angel links, Griff in der Mitte), auf = Grad nach innen
  const FX = -.55, FB = .66, FU = 1.19, FO = 2.21, FY = 2.46, RAHMEN = '#dcc0b4';
  const fluegel = (k, auf, griff) => { const pt = (u, zz) => { const w = auf * Math.PI / 180, p = k.p3(FX + u * FB * Math.cos(w), FY - u * FB * Math.sin(w), zz); return [p.x, p.y]; }, d = .055 / FB;
    k.draw(c => { const fl = (L, f) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = col(f); c.fill(); }, st = (u0, z0, u1, z1, f) => fl([pt(u0, z0), pt(u1, z0), pt(u1, z1), pt(u0, z1)], f);
      if (auf > .3) { fl([pt(0, FU), pt(1, FU), pt(1, FO), pt(0, FO)], 'rgba(190,210,250,' + (.1 + Math.min(.3, auf * .006)) + ')'); fl([pt(.25, FU), pt(.5, FU), pt(.8, FO), pt(.55, FO)], 'rgba(255,255,255,' + Math.min(.16, auf * .004) + ')'); }
      st(0, FU, 1, FU + .05, RAHMEN); st(0, FO - .05, 1, FO, shade(RAHMEN, -.06)); st(0, 1.735, 1, 1.77, RAHMEN); st(0, FU, d, FO, shade(RAHMEN, -.05)); st(1 - d, FU, 1, FO, shade(RAHMEN, .12)); st(1, FU, 1.008, FO, shade(RAHMEN, -.3)); st(1 - d, FU, 1 - d - .008, FO, shade(RAHMEN, -.22));
      const g = pt(1 - d * .5, 1.38), m = k.p3(FX + FB, FY, 1.38).ppm / 400; c.save(); c.translate(...g); c.scale(m, m); shape(c, rr(-9, -34, 18, 68, 7), '#c9922f', { lw: 4, shW: 5 }); c.rotate(-(griff || 0) * Math.PI / 180); shape(c, rr(-7, -7, 14, 62, 7), '#e8b64a', { lw: 4, shW: 5 }); c.restore(); }, true); return pt(1 - d * .5, 1.33); };
  // offenes Fenster: die Sprossen des Kulissenfluegels mit Nachbarpixeln fuellen, dann Nachtluft darueber; am Rahmen links der dunkle Spalt
  const draussen = (k, auf) => k.draw(c => { const P0 = (x, z) => { const p = k.p3(x, FY, z); return [p.x, p.y]; }, m = c.getTransform(), Q = [P0(FX, FU), P0(FX + FB, FU), P0(FX + FB, FO), P0(FX, FO)], weg = (a, b, dx, dy) => { const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]), w = Math.abs(a[0] - b[0]), h = Math.abs(a[1] - b[1]); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(c.canvas, m.a * (x + dx) + m.e, m.d * (y + dy) + m.f, m.a * w, m.d * h, x, y, w, h); c.restore(); };
    c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.clip(); const v = (Q[1][1] - Q[2][1]) / (FO - FU), n = .075 * v;
    for (let i = 0; i < 16; i++) { const x0 = FX + FB * i / 16, x1 = x0 + FB / 16 + .004, z = (a, b, d) => weg(P0(x0, a), P0(x1, b), 0, d); z(1.79, 1.715, -n * 1.15); z(FU + .08, FU - .02, -n * 1.6); z(FO + .02, FO - .09, n * 1.7); }
    weg(P0(FX + FB + .01, FO + .1), P0(FX + FB - .09, FU - .1), -.12 * v, 0); weg(P0(FX - .02, FO + .1), P0(FX + .09, FU - .1), .13 * v, 0);
    c.fillStyle = 'rgba(12,16,58,' + (.42 * clamp(auf / 20, 0, 1)) + ')'; c.fillRect(-3000, -3000, 9000, 9000);
  }, true);
  const ZIEHT = t => ({ L: [.2, .9, 'relax'], R: [0, t, 'grip', 0, 'front', undefined, 1] });
  H.S([5, 'das'], 'kueche.a6', k => {
    const zu = k.w('zu'), r = k.t < zu ? Math.sin(k.t * 34) * 1.3 * clamp((k.t - .2) * 6, 0, 1) : 0, g = fluegel(k, Math.max(0, r), kf([[.05, 80], [.2, 40], [zu - .06, 40], [zu, 0, 'lin']], k.t));
    const f = H.A(k, 'papal', [.5, 1.74], 150, { arms: ZIEHT(-.3), dx: r * 2, lean: -4, look: [0, -.1], emo: 'neutral' });
    k.sfx('squeak', .2, .2); k.sfx('click', zu, .5);
  }, { weg: [.3, .8, 'lin'], scharf: [9, 0] });
  H.S([5, 'Es'], 'kueche.a6', k => {
    const zu = k.w('zu'), auf = kf([[.1, 0], [.34, 84, 'out'], [zu - .18, 84], [zu, 0, 'in']], k.t); if (auf > .3) draussen(k, auf);
    const g = fluegel(k, auf, kf([[0, 0], [.08, 60], [zu, 60], [zu + .1, 0]], k.t)), dx = g[0] - k.p3(FX + FB * .958, FY, 1.33).x, dy = g[1] - k.p3(FX + FB * .958, FY, 1.33).y;
    k.draw(c => { for (let i = 0; i < 26; i++) { const t0 = .2 + rnd(i) * (zu - .4), u = (k.t - t0) / .6; if (u < 0 || u > 1 || k.t > zu + .2) continue; const p = k.p3(FX + .1 + rnd(i + 9) * .5 + u * .25, FY - .05 - u * .5, FU + .1 + rnd(i + 5) * .9 - u * u * .3); c.globalAlpha = Math.min(1, (1 - u) * 2.2, (zu + .2 - k.t) * 5); c.beginPath(); c.arc(p.x + Math.sin(u * 7 + i) * 10, p.y, 4 + rnd(i + 2) * 5, 0, 7); c.fillStyle = '#ffffff'; c.fill(); } }, true);
    H.A(k, 'papal', [.5, 1.74], 150, { arms: ZIEHT(-.3), dx, dy, lean: -4, kopf: [[0, 0], [.1, 0]], look: [0, 0], emo: 'neutral', noblink: true });
    k.sfx('click', .1, .5); k.sfx('wind', .2, .15); k.sfx('click', zu, .6);
  }, { weg: .8, cam: [940, 500, 1.35] });
  // 6 Abendbrot
  H.S(6, 'kueche.a2', k => {
    H.sitzt(k, 'papal', PA, -115, .46, { arms: ISSTP, hold: brotL, look: [.1, .7] }); H.sitzt(k, 'mama', MA, 190, .46, { arms: ISST, hold: kaut(k), look: [0, .6] }); gedeckt(k, { ohne: 1 });
    du(k, { blick: 30, kopf: -8, arms: [[0, { L: [.05, .5, 'relax', 0, 'front', undefined, .3], R: [0, .2, 'grip', 0, 'front', undefined, .62] }], [.5, { L: [.05, .5, 'relax', 0, 'front', undefined, .3], R: [0, .3, 'grip', 0, 'front', undefined, .8] }]], hold: { R: { p: 'e5_thermo', s: .42, wert: 24, messen: 1, y: -20 } }, look: [[0, .4, .7], [.5, .6, 0]] });
  }, { weg: [0, .3, 'lin'] });
  H.S([6, 'Thermometer'], 'kueche.a3', k => {
    const ab = k.w('neben'); amTisch(k, (tiefe, m) => H.sitzt(k, 'papal', PA, -130, .46, { arms: ISSTP, hold: brotL, tiefe, look: [[0, .2, .7], [ab + .2, -.1, .9]], noblink: true, ...m })); gedeckt(k, { ohne: 1 });
    H.sitzt(k, 'mama', [2.85, .42], 190, .46, { arms: ISST, hold: kaut(k), look: [0, .6] });
    const an = clamp(k.t / (ab - .05), 0, 1), zur = clamp((k.t - ab - .12) / .45, 0, 1), e = an * an * (3 - 2 * an), f = zur * zur * (3 - 2 * zur), wx = 1.45 + .27 * e, wy = .5 + .3 * e;
    H.aufBoden(k, 'e5_thermo', [wx, wy, TI + .012 + .1 * (1 - e)], { dreh: -78, s: .42, wert: 24, messen: 1 });
    const h = k.p3(1.6 - .32 * f, .74 - .5 * f, TI + .03 + .1 * (1 - e) + .1 * Math.sin(f * 3.14)), g = h.ppm / 400 * .8, X = h.x + (e - 1) * -260, Y = h.y + (1 - e) * 90 + f * 420; if (zur < 1) k.draw(c => { const m = Look.strich; Look.strich = F3.strich(g); tube(c, [1900, 1420], [X + 420, Y + 330], [X + 60 * g, Y + 46 * g], 82 * g, '#1f9d8f'); c.save(); c.translate(X + 40 * g, Y + 30 * g); c.rotate(-.85); shape(c, rr(-22 * g, -44 * g, 40 * g, 88 * g, 14 * g), '#17877b', { lw: 7, shW: 10 }); c.restore(); R.hand(c, zur > .25 ? 'relax' : 'grip', X, Y, Math.PI + .75, -1, 1.5 * g, '#e9b48a'); Look.strich = m; }, true); k.sfx('tock', ab, .3);
  }, { weg: 0 });
  // Finger mit Loch
  H.S([6, 'Er'], 'kueche.a3', k => {
    const a = k.w('schiebt'), b = k.we('weg'), u = clamp((k.t - a) / (b - a), 0, 1), e = u * u * (3 - 2 * u); tuch(k, 330, 250, 1.05);
    messung(k, 1120 - 190 * e, 520 + 110 * e, 1.5, 24, kf([[0, .25], [a - .02, 1, 'out']], k.t), -7 - 9 * e); k.sfx('paper', a, .2);
  }, { weg: 0, cam: [[0, 960, 540, 1], [2.8, 990, 580, 1.09]] });
  // Anzeige rutscht
  H.S([6, 'Die'], 'kueche.a3', k => {
    const t = k.w('rutscht'); tuch(k, -260, 120, 1.9); messung(k, 830, 520, 2.45, [[t - .1, 24], [t + .4, 21, 'lin']], 1, -10, -92);
  }, { weg: 0, cam: [[0, 960, 540, 1], [1.2, 940, 500, 1.06]] });
  // 7 Zwanzig, zwoelf, acht
  H.S(7, 'kueche.a3', k => {
    const z20 = k.w('Zwanzig'), z12 = k.w('Zwölf'), z8 = k.w('Acht'); tuch(k, 90, 40, 1.4); for (const z of [z20, z12, z8]) k.sfx('tick', z, .7);
    messung(k, 900, 560, 2.1, H.messwert([[0, 21], [z20, 20], [z12, 12], [z8, 8]]), 1, -5);
  }, { weg: 0, cam: [[0, 960, 540, 1], [2.9, 950, 500, 1.07]] });
  // 8 Kaputt: er nimmt den Finger weg
  H.S(8, 'kueche.a3', k => {
    const mer = [], ziel = [1.72, .72], ZEIG = { L: ISSTP.L, R: [.02, .52, 'point', 0, 'front', undefined, .95] }, HOCH = { L: ISSTP.L, R: [.08, .24, 'point', 0, 'front', undefined, .55] };
    let f; amTisch(k, (tiefe, m) => { f = H.sitzt(k, 'papal', PA, -130, .46, { arms: [[0, ZEIG], [.18, HOCH]], hold: brotL, arme: mer, tiefe, look: [[0, 0, .9], [.35, .3, 0]], noblink: true, ...m }); }); gedeckt(k, { ohne: 1 });
    H.sitzt(k, 'mama', [2.85, .42], 190, .46, { arms: ISST, hold: kaut(k), look: [[0, 0, .6], [.4, -.5, 0]] });
    H.aufBoden(k, 'e5_thermo', [...ziel, TI + .012], { dreh: -78, s: .42, wert: 8, messen: 1 }); armVor(k, f, mer, 'R');
  }, { weg: 0, off: -.28, cam: [[0, 800, 590, 1.15], [1, 800, 590, 1.18]] });
  // DU: Finger, Zahl, kommt nicht drauf
  H.S([8, 'Kaputt'], 'kueche.a4', k => {
    gedeckt(k, { ohne: 1 }); H.aufBoden(k, 'e5_thermo', [1.72, .72, TI + .012], { dreh: -78, s: .42, wert: 8, messen: 1 }); du(k, { blick: 30, kopf: [[0, 34], [.24, 34], [.46, 12]], noblink: true, look: [[0, 1, -.7], [.22, 1, -.7], [.36, .5, 1]], pitch: [[.2, -.15], [.46, .9]] });
  }, { weg: 0, off: .66, cam: [[0, 880, 480, 1.25], [1, 880, 480, 1.29]] });

  // ---------- 9 Papa faltet allein: eine Ecke haengt an der Klinke, die andere haelt die Grillzange ----------
  const KL = [-2.72, -.07, 1.06];
  // A = Klinke, B = Zangenspitze (Welt). o.lang = Laenge der Oberkante, o.fuss = [x, y] Welt, bis dorthin schleift der Saum am Boden; k.t-Bewegung kommt aus B
  const tuchLein = (k, A, B, o) => { const a = k.p3(...A), b = k.p3(...B), welt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0], g0 = k.p3(A[0], A[1], 0), g1 = k.p3(...o.fuss, 0), gb = k.p3(B[0], B[1], 0); H.imBild(k, welt, c => { const m = (a.ppm + b.ppm) / 2, U = m / 400, n = 20, w = Math.hypot(A[0] - B[0], A[1] - B[1]), sack = Math.min(.8, Math.sqrt(Math.max(0, o.lang * o.lang - w * w)) * .42) * m, naht = [], saum = [];
      for (let i = 0; i <= n; i++) { const u = i / n, h = 4 * u * (1 - u), x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u + sack * h + Math.sin(k.t * 2 + u * 6) * .008 * m * h, s = clamp((u - .45) / .55, 0, 1), e = s * s; naht.push([x, y]);
        const frei = y + .86 * m * (1 - .22 * Math.pow(Math.abs(2 * u - 1), 3)), grund = g0.y + (gb.y - g0.y) * u - .02 * m * (1 - u), xs = x + (g1.x - gb.x) * e + (u < .3 ? .05 * m * (1 - u / .3) : 0), ys = Math.min(frei, grund); saum.push([xs, (ys + (g1.y + .035 * m - ys) * e) + Math.sin(u * 15 + 1) * .014 * m]); }
      const p = poly([...naht, ...saum.slice().reverse()]); shape(c, p, '#fbf7ec', { lw: 8 * U, shW: 26 * U }); c.save(); c.beginPath(); p(c); c.clip(); for (const v of [.84, .92]) line(c, naht.map((q, i) => [q[0] + (saum[i][0] - q[0]) * v, q[1] + (saum[i][1] - q[1]) * v]), 12 * U, '#7fb2dd'); for (const i of [3, 7, 11, 15]) line(c, [naht[i], [(naht[i][0] + saum[i][0]) / 2 + 7 * U, (naht[i][1] + saum[i][1]) / 2], saum[i]], 9 * U, 'rgba(110,115,160,.2)');
      const j = o.druck || 14; c.translate(naht[j][0] + (saum[j][0] - naht[j][0]) * .42, naht[j][1] + (saum[j][1] - naht[j][1]) * .42); c.rotate(.2); c.scale(1.15 * U, 1.15 * U); P.draw(c, 'e5_abdruck', {}, 0); c.restore(); c.beginPath(); p(c); c.lineJoin = 'round'; c.strokeStyle = col(INK); c.lineWidth = 8 * U * Look.strich; c.stroke();
      const v = a.ppm / 400; shape(c, smooth([[a.x - 24 * v, a.y + 4 * v], [a.x - 14 * v, a.y - 14 * v], [a.x + 16 * v, a.y - 12 * v], [a.x + 26 * v, a.y + 14 * v], [a.x + 2 * v, a.y + 26 * v]]), '#fbf7ec', { lw: 6 * v, shW: 8 * v }); }, { tiefe: o.tiefe === undefined ? .1 : o.tiefe, unten: 1 }); };
  // Grillzange in der Handschuhhand, Backen klemmen die Lakenecke
  const zange = (k, f, B) => { const h = f['hand' + f.nah], b = k.p3(...B); H.imBild(k, f.welt, c => { const w = Math.atan2(b.y - h[1], b.x - h[0]), l = Math.hypot(b.x - h[0], b.y - h[1]), s = l / 118; c.save(); c.translate(...h); c.rotate(w - Math.PI / 2); c.beginPath(); c.rect(-300, 30 * f.s, 600, 900); c.clip(); c.scale(Math.min(s, f.ppm / 400 * 1.25), s); P.draw(c, 'e5_zange', { auf: .02 }, k.t); c.restore(); }, { tiefe: -.5 }); };
  // der Zipfel zwischen den Backen, vor der Zangenspitze
  const zipfel = (k, f, B) => { const h = f['hand' + f.nah], b = k.p3(...B), w = Math.atan2(b.y - h[1], b.x - h[0]) - Math.PI / 2; H.imBild(k, f.welt, c => { const v = b.ppm / 400 * .8; c.save(); c.translate(b.x, b.y); c.rotate(w); c.scale(v, v); shape(c, smooth([[-13, -16], [13, -16], [30, 24], [10, 36], [-8, 28], [-28, 34]]), '#fbf7ec', { lw: 7, shW: 8 }); for (const d of [-1, 1]) line(c, [[d * 4, -8], [d * 8, 14]], 4, 'rgba(110,115,160,.5)'); c.restore(); }, { tiefe: -.6 }); };
  H.S([9, 'Laken'], 'wohn.a5', k => {
    k.mood('ruhig'); const t1 = k.w('allein') + .1, x0 = -.15, x1 = -.72, y = -.45, X = kf([[t1 - .45, x0], [t1, x1, 'io']], k.t), ruck = kf([[t1 + .3, 0], [t1 + .42, .07, 'out'], [t1 + .6, .02]], k.t), B = [X - .92, y, 1.12 + ruck];
    tuchLein(k, KL, B, { lang: 1.95, fuss: [-.62, y] });
    const f = H.A(k, 'papal', [[t1 - .45, x0, y, 0], [t1, x1, y, 0, 'io']], 180, { arms: { L: [.1, .8, 'relax'], R: [0, .16 - ruck, 'grip', 0, 'front', undefined, .92] }, legs: [[0, 'stand'], [t1 - .45, 'walk'], [t1, 'stand']], look: [[0, 0, .2], [t1 + .3, 0, .2], [t1 + .4, 0, 1]], pitch: [[t1 + .25, 0], [t1 + .5, .8]], noblink: true });
    zange(k, f, B); k.sfx('thud', t1, .15); k.sfx('creak', t1 + .32, .2);
  }, { weg: 0 });
  // DU geht am Flur vorbei, schaut, geht weiter
  H.S([9, 'Er', 2], 'wohn.a4', k => {
    H.A(k, 'du13', [[0, -3.95, -1.15, 0], [.55, -3.95, -.28, 0, 'lin'], [1.45, -3.95, -.28, 0], [2.35, -3.95, .75, 0, 'lin']], [[.4, 90], [.75, -10], [1.3, -10], [1.6, 90]], { legs: [[0, 'walk'], [.55, 'stand'], [1.45, 'walk']], arms: [[0, 'walk'], [.55, 'down'], [1.45, 'walk']], noblink: true });
    const ruck = kf([[.2, 0], [.35, .05, 'out'], [.6, 0], [1.0, 0], [1.15, .05, 'out'], [1.4, 0]], k.t), P0 = [-1.5, -.35], B = [P0[0] - .62, P0[1], 1.1 + ruck];
    tuchLein(k, KL, B, { lang: 1.35, fuss: [-1.85, -.35], druck: 13 });
    const f = H.A(k, 'papal', P0, 180, { arms: { L: [.1, .8, 'relax'], R: [0, .2 - ruck, 'grip', 0, 'front', undefined, .5] }, look: [[0, 0, 1], [1.7, 0, 1], [1.8, 0, 0]], pitch: [[0, .7], [1.7, .7], [1.95, 0]], noblink: true });
    zange(k, f, B); zipfel(k, f, B); k.sfx('creak', 1.0, .15);
  }, { weg: 0, cam: [[0, 1010, 540, 1.06], [2.3, 1020, 540, 1.1]] });
};
