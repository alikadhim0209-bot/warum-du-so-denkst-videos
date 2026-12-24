// Kapitel 23, erste Haelfte (Zeilen 1 bis 11): sechzehn Haustueren, sechzehn Klappen, eine Umarmung, zwei Broetchen.
// Aufbau vor der Baeckerei: _bordstein_c.js (gemeinsam mit _bordstein_b.js).
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 23), { Z, A } = H, B = require('./_bordstein_c')(H, T), { P, shape, line, rr, ell, poly, smooth, kf, clamp, INK } = T;
  const D = Math.PI / 180, lerp = (a, b, u) => a + (b - a) * u;

  // ---------- eigene Requisiten ----------
  // bord_tuer (WELT, Ursprung = Schwelle Mitte): offene Haustuer ueber der 3D-Tuer; auf 0..1
  P.reg('bord_tuer', (c, o) => { const u = clamp(o.auf || 0); if (u < .02) return; const s = o.dreh === undefined ? 1 : Math.max(.3, Math.cos(o.dreh * D)), w = 356 * s, h = 780, t = w * (1 - u * .82); shape(c, rr(-w / 2, -h, w, h, 4), '#ffdf94', { lw: 7, sh: false }); shape(c, rr(-w / 2, -h, w, h * .3, 4), '#fff0c0', { lw: 0.01, sh: false }); shape(c, poly([[-w / 2, -h], [-w / 2 + t, -h + 26 * u], [-w / 2 + t, 26 * u], [-w / 2, 0]]), o.f || '#7a4ac0', { lw: 7, shW: 12 }); });

  // ---------- die sechzehn ----------
  const NB = ['n5', 'n9', 'brandtp', 'n12', 'n3', 'n4', 'n1', 'n6', 'n7', 'n10', 'n2', 'n11', 'n13', 'n14', 'n15', 'n16'], KX = i => 5.8 + 3.2 * i, KIND = n => n === 'n5' || n === 'n15';
  const TF = ['#c23a28', '#6a3fb0', '#3f7a4a', '#2a8a8a'];
  // graue Klappe als echte Flaeche in der Welt: Scharnier an der Kastenfront, schwingt zur Strasse hin hoch
  const klappe = (k, i, w) => { const a = kf(Array.isArray(w) ? w : [[0, w]], k.t) * D, x = KX(i), y = 4.565, z = 1.225, q = (dx, dy, dz) => { const p = k.p3(x + dx, y + dy, z + dz); return [p.x, p.y]; }, pm = k.p3(x, y, z).ppm / 400, l = .125 + .05 * Math.sin(a), sy = -l * Math.sin(a), sz = -l * Math.cos(a), b = .155;
    k.draw(c => { const L = Math.max(1.2, 7 * pm); shape(c, poly([q(-b + .015, 0, 0), q(b - .015, 0, 0), q(b - .015, 0, -.12), q(-b + .015, 0, -.12)]), '#2a2140', { lw: L * .7, sh: false }); shape(c, poly([q(-b, 0, 0), q(b, 0, 0), q(b, sy, sz), q(-b, sy, sz)]), a > .2 ? '#a9b8cf' : '#93a3bd', { lw: L, sh: false }); }); };
  const HEB = n => ({ L: KIND(n) ? [.74, -.68, 'grip', 0, 'front', undefined, .2] : [.86, .16, 'grip', 0, 'front', undefined, .35], R: [.2, .93, 'relax'] });
  const extraVon = i => i === 1 ? { extra: { wickler: 1 } } : {};
  const nachbar = (k, i, o = {}) => A(k, NB[i], [KX(i) + (i ? .62 : .5), 4.25, .14], 190, { phase: i * .41, ...extraVon(i), ...o });
  const kasten40 = k => k.prop('e7_klappe', { welt: [.55, 4.57, 1.21], blick: -90, winkel: 0, schatten: 0, tiefe: -.05 });
  const tueren = (k, n = 16) => { for (let i = n - 1; i >= 0; i--) k.prop('bord_tuer', { welt: [6.6 + 3.2 * i, 6.46, .15], blick: -90, auf: 1, f: TF[i % 4], schatten: 0 }); };
  const uhr = (k, h, m) => H.uhr(k, [62.22, -1.5, 14.18], h, m, 1.43, { art: 'zeiger' });

  // stehende Kamera: kaum merklich heran (x, y, Anfangszoom)
  const nah = (k, x = 960, y = 540, z = 1.005, dz = .022) => k.cam([[0, x, y, z], [2.2, x, y, z + dz, 'lin']]);

  // 1 Eine Flucht grauer Kaesten, eine Haustuer nach der anderen geht auf
  Z(1, 'ST.d_reihe', k => { uhr(k, 6, 1); const FOLGE = [1.55, .3, .95, .6, 1.3, .8, 1.6, 1.1, .7, 1.45, 1.0, 1.7, 1.2, .9, 1.5, 1.35];
    for (let i = 15; i >= 0; i--) { const t0 = FOLGE[i], tx = 6.6 + 3.2 * i; k.prop('bord_tuer', { welt: [tx, 6.46, .15], blick: -90, auf: [[t0, 0], [t0 + .35, 1, 'out']], f: TF[i % 4], schatten: 0 });
      if (k.t > t0 + .15) H.gang(k, NB[i], [tx, 6.3, .14], [KX(i) + (i ? .62 : .5), 4.25, .14], t0 + .2, t0 + 2.0, { ...extraVon(i), phase: i * .41, blick: [[0, -92], [t0 + 1.7, -92], [t0 + 2.2, i ? -150 : -134, 'io']] }); }
    k.sfx('door', .3, .35); k.sfx('door', .95, .28); k.sfx('door', 1.55, .22);
  }, { weg: [0, .8, 'lin'], mood: 'spannung' });
  // 2 Eine guckt hinein. Leer. Dann guckt sie uns an
  Z([1, 'fehlt'], 'ST.d_kasten', k => { tueren(k, 4); const u = 1.2, zu = [[0, 0], [.2, 0], [.5, 62, 'out'], [u + .55, 62], [u + .85, 24, 'io']];
    nachbar(k, 1, { blick: undefined, dreh: [[0, -62], [u, -62], [u + .6, -14, 'io']], noblink: true, arms: HEB('n9'), lean: [[0, 0], [.35, 0], [.75, -9, 'io'], [u, -9], [u + .5, 0, 'io']], look: [[0, -.4, .5], [u, -.4, .5], [u + .12, 0, 0]] });
    klappe(k, 1, zu); k.sfx('creak', .2, .35);
  }, { weg: [0, .6, 'lin'], off: -.1 });
  // 3 An ihnen vorbei: Brandt mit Pfeife, Lockenwickler, ein Kind mit Zahnbuerste. Alle stehen schon da, wo sie in 4 die Klappe heben
  Z([1, 'Sechzehn', 2], 'ST.d_e7d_renn', k => { tueren(k, 5); const dreh = { 3: -30, 2: -22, 0: -12 }; for (const i of [3, 2, 1, 0]) klappe(k, i, 0); for (const i of [3, 2, 1, 0]) nachbar(k, i, { noblink: i < 2, blick: undefined, dreh: i === 1 ? [[0, -40], [.6, -40], [1.3, -9, 'io']] : dreh[i], ...(i === 0 ? { look: [[0, -.3, -.6], [1.3, -.3, -.6], [1.45, 0, 0]] } : {}) });
  }, { weg: [.38, .65, 'lin'], off: -.6 });
  // 4 Alle zugleich. Dann eine Sekunde nichts
  Z([1, 'stehen'], 'ST.d_reihe', k => { tueren(k); const w = k.w('halten') + .02; uhr(k, 6, 1);
    for (let i = 15; i >= 0; i--) { nachbar(k, i, { noblink: true, noidle: k.t > w + .45, arms: [[0, 'down'], [w - .25, HEB(NB[i])]] }); klappe(k, i, [[0, 0], [w, 0], [w + .22, 72, 'out']]); }
    k.sfx('flap', w, .55);
  }, { weg: [[0, .35], [1.55, .6, 'aus']] });

  // 5 DU und Jule gucken die Strasse hoch
  const DUP = [1.3, 4.15, .14], JUP = [-.2, 4.2, .14];
  Z(2, 'TO.d_prof', k => { tueren(k, 2); kasten40(k); const w = k.w('War') - .25;
    H.jule(k, JUP, -30, { extra: { tasche: 1 }, kopf: [[0, -4], [w + .3, -4], [w + .8, 8, 'io']] });
    H.du(k, DUP, [[0, -48], [w, -48], [w + .75, -178, 'io']], { n: 'du14n' });
    k.mood('pause');
  }, { weg: [0, .9, 'lin'], off: -.1 });
  // 6 Jule, sachlich
  Z(3, 'TO.d_profr', k => { nah(k); kasten40(k); H.jule(k, JUP, -5, { extra: { tasche: 1 }, look: [[0, .3, 0], [.5, .3, .5], [1.2, .3, 0]] }); H.du(k, [1.5, 4.05, .14], 165, { n: 'du14n', noblink: true, weich: 3 });
  }, { weg: .5 });
  // 7 Probe: nebeneinander. Einer steht auf der Strasse
  Z([3, 'dafür'], 'ST.d_e7d_lang', k => { tueren(k); const a = .15, b = .95; uhr(k, 6, 1); for (let i = 9; i >= 0; i--) { nachbar(k, i, { noblink: true, arms: HEB(NB[i]) }); klappe(k, i, 72); }
    H.jule(k, [.6, 4.05, .14], 0, { extra: { tasche: 1 }, kopf: [[0, -55], [b, -80, 'io']], look: [[0, 0, 0], [b + .2, 0, .5]] });
    H.du(k, [[a, .5, 3.25, .14], [b - .12, .5, 2.8, .14, 'lin'], [b, .5, 2.62, 0, 'in']], 0, { n: 'du14n', legs: [[0, 'stand'], [a, 'walk'], [b, 'stand']], kopf: [[0, 60], [b + .1, 60], [b + .5, 80, 'io']], look: [[0, 0, 0], [b, 0, 0], [b + .15, 0, 1]], pitch: [[0, 0], [b, 0], [b + .35, .4, 'io']] }); k.sfx('thud', b, .15);
  }, { weg: [0, .1, 'lin'], off: -.05, cam: [900, 650, 1.2] });

  // 8 Jules Mutter rennt
  Z(4, 'ST.d_drueb', k => { k.prop('bord_tuer', { welt: [-.6, -9.5, .1], blick: 90, auf: 1, f: '#7a4a2b', schatten: 0 });
    A(k, 'julemama', [[0, -.6, -5.6, .14], [1.0, -.85, -2.35, .14, 'lin'], [1.1, -.88, -2.0, 0, 'lin'], [2.3, -1.15, 1.7, 0, 'lin']], 128, { legs: 'run', arms: [[0, 'run'], [1.35, H.BITTE]], emo: 'worried', noblink: true, lean: 5 });
  }, { weg: [0, .6, 'lin'] });
  // 9 Sie haelt Jule. Sehr fest. Mutter hinter Jule, Wange auf Jules Haar; ihre Arme sind von Hand gezeichnet (Jule-Einheiten, 400 = 1 m)
  const MF = '#f0975f', MH = '#b87a50';
  const glied = (c, p, w, f) => { const q = []; for (let i = 0; i <= 16; i++) { const u = i / 16, v = 1 - u; q.push([v * v * p[0][0] + 2 * u * v * p[1][0] + u * u * p[2][0], v * v * p[0][1] + 2 * u * v * p[1][1] + u * u * p[2][1]]); } const zug = (b, g) => { c.beginPath(); q.forEach((p2, i) => i ? c.lineTo(p2[0], p2[1]) : c.moveTo(p2[0], p2[1])); c.lineCap = c.lineJoin = 'round'; c.lineWidth = b; c.strokeStyle = g; c.stroke(); }; zug(w + 22 * T.Look.strich, INK); zug(w, f); c.save(); c.translate(4, -9); zug(9, 'rgba(255,220,180,.4)'); c.restore(); return q; };
  const griff = (c, x, y, w) => { c.save(); c.translate(x, y); c.rotate(w); shape(c, ell(0, 0, 27, 24), MH, { lw: 8, shW: 8 }); for (let i = 0; i < 4; i++) { const y0 = -19 + i * 13; line(c, [[10, y0], [40 - Math.abs(i - 1.4) * 4, y0 + 2]], 11 + 12 * T.Look.strich, '#2a1468'); } for (let i = 0; i < 4; i++) { const y0 = -19 + i * 13; line(c, [[8, y0], [40 - Math.abs(i - 1.4) * 4, y0 + 2]], 11, MH); } c.restore(); };
  Z([4, 'Sie'], 'TO.d_prof', k => { nah(k, 900, 560, 1.12); tueren(k, 2); kasten40(k); const e = k.kf([[0, 0], [.4, 1, 'out']]), an = .8, C = [.1, 3.6], r = [.85, -.52], d = .3 - .02 * e;
    H.du(k, [2.4, 4.0, .14], 185, { n: 'du14n', look: [[0, 0, 0], [.9, 0, 0], [1.0, .3, .6]], weich: 1.5 });
    A(k, 'julemama', [C[0] - r[0] * d, C[1] - r[1] * d + .06, .14], undefined, { dreh: 2, tilt: 13, lean: 5, emo: 'sleep', noblink: true, sp: { dims: { arm: [2, 2], aw: 1 }, handS: .01 } });
    H.jule(k, [C[0] + r[0] * d, C[1] + r[1] * d - .06, .14], undefined, { extra: { tasche: 1 }, dreh: -24, tilt: -9, lean: -4, crouch: .06, noblink: true, emo: [[0, 'neutral'], [an + .35, 'sleep']], arms: [[0, 'down'], [an, { L: [.9, .42, 'palm', 0, 'front', undefined, .3], R: [-.82, .1, 'palm', 0, 'front', undefined, .5] }]],
      front: (c, i) => { const n = i.neck, z = 6 * (1 - e); glied(c, [[n[0] - 277, n[1] - 55], [n[0] - 232, n[1] + 142], [n[0] + 6 + z, n[1] + 92]], 54, MF); line(c, [[n[0] - 5 + z, n[1] + 68], [n[0] - 1 + z, n[1] + 115]], 12, '#f8bf94'); griff(c, n[0] + 32 + z, n[1] + 90, -.06); } });
  }, { weg: .5, off: -.2 });

  // 10 Sieben Uhr, zwei Broetchen
  const RUHE = 'relax', HL = [-.02, .74, RUHE, 0, 'front', undefined, .5], schoss = { L: HL, R: HL };
  // Jule guckt aufs Broetchen, DU guckt Jule an
  const aufs = [-.35, .85], jj = (k, o = {}) => B.jule(k, { blick: -140, look: aufs, pitch: .25, ...o }), dd = (k, o = {}) => B.du(k, { blick: -20, ...o });
  Z(5, 'BA.bord', k => { B.szene(k, { druck: 0 }); dd(k, { druck: 0, blick: [[0, -70], [1.0, -70], [1.8, -28, 'io']] }); B.jule(k, { druck: 0, blick: -105, look: [[0, -.2, 0], [1.4, -.2, 0], [1.6, -.2, .8]] });
    k.sfx('chirp', .4, .3); k.sfx('chirp', 1.8, .2);
  }, { weg: [0, .55, 'lin'], mood: 'ruhig' });
  // 11 Sie sinken ein
  Z([5, 'jeder'], 'BA.bord', k => { const dr = [[0, 0], [.2, 0], [1.15, 1, 'io']]; B.szene(k, { druck: dr }); dd(k, { druck: dr, blick: -28, look: [[0, 0, 0], [.3, 0, 0], [.45, .1, .9]] }); jj(k, { druck: dr, blick: -112, look: [0, .9] }); k.sfx('squeak', .3, .16);
  }, { weg: [.55, .8, 'lin'], cam: [860, 660, 1.2] });
  // 12 DU, vorsichtig
  Z(6, 'BA.du', k => { nah(k); B.szene(k); jj(k, { weich: 3, noblink: true }); dd(k, { blick: [[0, -30], [.3, -30], [1.0, -14, 'io']], look: [[0, .2, .6], [.5, .2, .6], [.65, .2, 0]], tilt: [[0, 0], [1.1, 0], [1.6, 4, 'io']] }); }, { weg: .5 });
  // 13 Eine von vierzig. Halten
  Z([6, 'Eine'], 'BA.bordr', k => { nah(k); B.szene(k); dd(k, { noblink: true, blick: -12 }); jj(k, { noblink: true, blick: -116, look: [[0, -.35, .85], [.9, -.35, .85], [1.0, .5, -.1]] }); }, { weg: .15 });
  // 14 Die lange Strasse hoch. Und wieder runter
  const FRUEH = '#ffe9c6', gold = k => k.screen(c => { c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,130,60,.34)'; c.fillRect(0, 0, 1920, 1080); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(0, 0, 1500, 900); g.addColorStop(0, 'rgba(255,150,90,.26)'); g.addColorStop(1, 'rgba(255,170,80,.04)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); }), taube = (k, w, o = {}) => k.prop('pigeon', { welt: w, s: .8, ...o });
  Z(7, 'ST.t_e7d_lang', k => { gold(k); uhr(k, 7, 0); kasten40(k); taube(k, [[0, 3.2, 2.2, 0], [2.2, 8, -.5, 0, 'lin']], { hoch: [[0, 1.9], [2.2, 3.4, 'lin']], fly: 1, schatten: 0 }); }, { weg: [0, .45, 'lin'], tint: FRUEH });
  Z([7, 'Und'], 'ST.t_rueck', k => { gold(k); kasten40(k); taube(k, [[0, 7.6, 3.5, .14], [.4, 7.6, 3.5, .14], [1.2, 7.25, 3.45, .14, 'lin']]); }, { weg: [0, .3, 'lin'], tint: FRUEH });
  // 16 Jule atmet aus. Halten
  Z(8, 'BA.jule', k => { nah(k); B.szene(k); dd(k, { weich: 3, noblink: true, blick: 0 }); jj(k, { blick: [[0, -88], [.35, -88], [.95, -135, 'io']], look: [[0, .4, -.1], [.3, .4, -.1], [.5, -.35, .8]], noblink: true, emo: [[0, 'neutral'], [.95, 'calm']], dy: [[0, -8], [.75, -8], [1.45, 9, 'io']], pitch: [[0, 0], [.7, 0], [1.4, .35, 'io']] }); }, { weg: .5 });
  // 17 DU
  Z(9, 'BA.du', k => { nah(k, 900, 500, 1.1); B.szene(k); jj(k, { weich: 3, noblink: true }); dd(k, { blick: -14, look: [.2, .05] }); }, { weg: .5 });
  // 18 Jule zupft am Broetchen
  Z([9, 'trotzdem'], 'BA.bordr', k => { nah(k, 900, 620, 1.14); B.szene(k); dd(k, { blick: -10 }); const z = k.kf([[0, 0], [.35, 0], [.5, 1], [.62, 0], [.85, 0], [1.0, 1], [1.12, 0]]); const r = jj(k, { blick: -108, look: [.3, .95], arms: { L: HL, R: [.34 + .05 * z, .8 - .09 * z, 'grip', 0, 'front', undefined, .1] } });
    k.draw(c => { for (const [t0, v] of [[.5, 26], [1.0, 40]]) { const u = k.t - t0; if (u < 0 || u > .45) continue; shape(c, ell(r.handR[0] + v * u * 2, r.handR[1] + 10 - 60 * u + 420 * u * u, 6, 5), '#f8dca4', { lw: 3, sh: false }); } });
  }, { weg: .3 });
  // 19 bis 21 Vierzigmal
  Z(10, 'BA.jule', k => { nah(k, 960, 520, 1.1); B.szene(k); dd(k, { weich: 3, noblink: true, blick: 0 }); jj(k, { tilt: [[0, 0], [.8, 0], [1.2, -3, 'io']] }); }, { weg: .5 });
  H.bild([10, 'Ich'], k => { const f = k.w('Fahrrad') - .35; H.voll(k, 'e7_kastennah', { nacht: 1, rad: 1, finger: 'jule', fp: 1, platt: 1, klappe: [[0, 34], [.5, 34], [.7, 42, 'io'], [1.0, 42], [1.08, 34, 'lin']], zitter: [[0, 0], [1.07, 0], [1.08, .6], [1.6, 0, 'lin']], zt: [[0, 0], [60, 60, 'lin']] });
    k.cam([[0, 960, 540, 1.02], [f, 940, 545, 1.03], [f + .7, 620, 660, 1.42, 'io'], [2.4, 610, 664, 1.45, 'lin']]); });
  Z([10, 'zweimal'], 'BA.jule', k => { nah(k, 980, 520, 1.17); B.szene(k); dd(k, { weich: 3, noblink: true, blick: 0 }); jj(k, { noblink: true, blick: -128, look: [[0, -.35, .8], [.2, -.35, .8], [.32, -.55, 0]], pitch: [[0, .25], [.2, .25], [.5, 0, 'io']] }); k.sfx('click', .02, .3); k.sfx('click', .26, .3); }, { weg: .5 });
  // 22 Das Rad steht heil daneben. Halten
  Z(11, 'BA.bord', k => { nah(k, 1080, 600, 1.12); B.szene(k); dd(k, { noblink: true, blick: -34, look: [[0, .6, 0], [1.0, .6, 0], [1.12, .2, 0]] }); B.jule(k, { noblink: true, blick: -100, kopf: [[0, 0], [.35, 0], [.95, 45, 'io']], look: [[0, 0, .4], [.3, .6, .2]] }); }, { weg: .85 });
};
