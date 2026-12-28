// Folge 16: eigene Helfer von Teil G (Kapitel 07 bis 12).  const G = require('./_teil_g')(T, H)
// Masse der Haustreppe: H.TREPPEN.haus (_h.js)
// G.sitz(name, hoehe)   seat fuer eine Sitzhoehe in Metern       G.tc(k)  Sekunde im Kapitel       G.acht(t0, takt)  lauf 0..8
module.exports = (T, H) => {
  const { P, shape, line, ell, poly, rr, smooth, rnd, clamp, INK, shade } = T, C = require('../cast.js'), HA = require('../../engine/haende.js'), G = {}, A = H.A, mix = H.mix, gl = H.gl;
  G.tc = k => k.T - k.shot.ch.t0;
  G.sitz = (n, h = .49) => h * C.TEILE.einheiten({ ...C[n] });
  // Sitzen mit wippendem rechtem Bein (Bildseite R): w 0..1. -> { legs, bein }
  G.wippbein = (n, h, w = 0) => ({ legs: 'frei', bein: B => { const L = B.leg, g = B.tw * .27, s = G.sitz(n, h), e = v => v; return { L: [-g * 1.12, 0, L * .56, 0], R: [g * 1.12, 22 * w, L * .6 + 10 * w, 22 * w], kL: [-g * 1.2, s - L * .02, L * .5], kR: [g * 1.2, s - L * .02 + 14 * w, L * .52], hipAbs: -s, sitz: 1 }; } });
  G.lauf = (t0, takt, a, b) => { const L = [[t0 - 9, a]], d = b > a ? 1 : -1; for (let s = a + d, i = 0; d > 0 ? s <= b : s >= b; s += d, i++) L.push([t0 + i * takt, s]); return L; };

  // ---------- Tortenstueck auf dem Teller ---------- 400 Einheiten = 1 m, Ursprung = Mitte Tellerrand; rest 1 = ganz, .7 = ein Bissen fehlt
  P.reg('torte16', (c, o) => { const r = o.rest === undefined ? 1 : o.rest; shape(c, ell(0, 4, 62, 15), '#eef2f7', { lw: 7, shW: 10 }); shape(c, ell(0, 1, 42, 9), '#d5dde8', { lw: 3, sh: false });
    if (r > .1) { const x1 = mix(-6, 38, r); shape(c, poly([[-36, 0], [-36, -46], [x1, -38], [x1, 2]]), '#f6d59a', { lw: 7, shW: 8 }); shape(c, poly([[-36, -46], [-30, -58], [x1, -48], [x1, -36], [-36, -44]]), '#fff6e8', { lw: 6, sh: false }); shape(c, rr(-34, -27, x1 + 32, 8, 3), '#e2708a', { lw: 3.5, sh: false }); shape(c, ell(-20, -62, 9), '#d8323f', { lw: 5, sh: false }); } });
  HA.GRIFFE.torte16 = { griff: 'platte', bei: [0, 20], an: [0, 14], lage: 'steht', s: 1.25 };
  // Pappteller-Gabel mit Bissen
  P.reg('gabel16', (c, o) => { line(c, [[0, 40], [0, -34]], 13); line(c, [[0, 40], [0, -34]], 6, '#dfe5ee'); for (const x of [-8, 0, 8]) { line(c, [[x, -34], [x, -58]], 9); line(c, [[x, -34], [x, -58]], 3.6, '#dfe5ee'); } line(c, [[-8, -34], [8, -34]], 6, '#dfe5ee'); if (o.bissen) { shape(c, rr(-15, -74, 30, 24, 7), '#f6d59a', { lw: 5, sh: false }); shape(c, rr(-15, -78, 30, 10, 5), '#fff6e8', { lw: 4, sh: false }); } });
  HA.GRIFFE.gabel16 = { griff: 'pinz', bei: [8, 40], an: [0, 22], lage: 'steht', s: 1.2 };

  // ---------- Fest ---------- Konfetti, Lampionschein, Kerzen auf der Torte (12)
  G.kerzen = (k, an = 1) => { for (let i = 0; i < 5; i++) { const p = k.p3(1.2 + (i - 2) * .035, -1.46, .753 + .447); if (p.z < .3) continue; const s = p.ppm / 400, f = Math.sin(k.wt * 13 + i * 2.1) * 1.4; k.draw(c => { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 46 * s); g.addColorStop(0, `rgba(255,200,110,${.34 * an})`); g.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = g; c.fillRect(p.x - 46 * s, p.y - 46 * s, 92 * s, 92 * s); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#ffdf7a'; c.beginPath(); c.moveTo(p.x - 3.4 * s, p.y + 4 * s); c.quadraticCurveTo(p.x - 5 * s, p.y - 5 * s, p.x + f * s, p.y - 14 * s); c.quadraticCurveTo(p.x + 5 * s, p.y - 5 * s, p.x + 3.4 * s, p.y + 4 * s); c.fill(); }); } };
  // Staub im warmen Licht: ruhig treibende Punkte im Raum, damit nie etwas steht
  G.staub = (k, [x0, x1], [y0, y1], [z0, z1], n = 34, f = '255,236,190') => { for (let i = 0; i < n; i++) { const t = k.wt * (.03 + .03 * rnd(i * 3 + 1)), x = x0 + ((rnd(i) + t) % 1) * (x1 - x0), y = y0 + rnd(i + 50) * (y1 - y0), z = z0 + ((rnd(i + 90) + 1 - t * .6 % 1) % 1) * (z1 - z0) + .03 * Math.sin(k.wt + i), p = k.p3(x, y, z); if (p.z < .4) continue; const r = Math.max(.8, p.ppm * .0045), a = .32 * (.5 + .5 * Math.sin(k.wt * .9 + i * 2)); k.draw(c => { c.fillStyle = `rgba(${f},${a})`; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); }); } };
  // Luftschlange/Konfettiregen, fallend mit Luftwiderstand
  G.konfetti = (k, t0, [x0, x1], [y0, y1], z = 2.5, n = 70) => { const F = ['#d9604a', '#f2b63c', '#5fae8a', '#4f8fc0', '#e2708a']; for (let i = 0; i < n; i++) { const u = k.t - t0 - rnd(i) * 1.6; if (u < 0) continue; const h = z - .62 * u; if (h < .02) continue; const p = k.p3(x0 + rnd(i + 9) * (x1 - x0) + .07 * Math.sin(u * 3 + i), y0 + rnd(i + 31) * (y1 - y0), h); if (p.z < .4) continue; const s = p.ppm * .012; k.draw(c => { c.save(); c.translate(p.x, p.y); c.rotate(u * 4 + i); c.scale(1, .3 + .7 * Math.abs(Math.cos(u * 6 + i))); c.fillStyle = F[i % 5]; c.fillRect(-s, -s * .6, 2 * s, 1.2 * s); c.restore(); }); } };

  // ---------- Keller ---------- Weg des Babys, siehe BAUPLAN_G.md. Kante y 7.43
  G.K = 'e16_keller_f'; G.fk = n => ({ fahrt: G.K + '_g_' + n }); G.Z = -2.2; G.BALLON = [.12, 7.78, -1.25];
  // Zaehler: eine Fliese nach der anderen bis zur Kante leuchtet auf. n = verbleibende Meter, t0 = Beginn. Das Baby sitzt vor der ersten.
  G.fliesen = (k, n, t0, takt = .2) => { for (let i = 0; i < n; i++) { const y0 = 7.43 - n + i, u = k.t - t0 - i * takt; if (u < 0) continue; const a = .62 * (u < .1 ? u / .1 : Math.max(.42, 1 - (u - .1) * .9)); const E = [[-.72, y0 + .03], [.72, y0 + .03], [.72, y0 + .97], [-.72, y0 + .97]].map(([x, y]) => k.p3(x, y, -2.196)); if (E.some(e => e.z < .2)) continue; k.draw(c => { c.globalCompositeOperation = 'lighter'; c.beginPath(); E.forEach((e, j) => j ? c.lineTo(e.x, e.y) : c.moveTo(e.x, e.y)); c.closePath(); c.fillStyle = `rgba(255,190,80,${a * .5})`; c.fill(); c.globalCompositeOperation = 'source-over'; c.lineWidth = Math.max(3, E[0].ppm * .022); c.lineJoin = 'round'; c.strokeStyle = `rgba(255,236,170,${a})`; c.stroke(); }); if (Math.abs(k.t - t0 - i * takt) < 1) k.sfx('tick', t0 + i * takt, .5); } };
  // Nebel aus der Kohlenkammer: fliesst ueber die Kante, wenige weiche Schwaden
  G.nebel = (k, kraft = 1) => { for (let i = 0; i < 9; i++) { const u = (k.wt * .06 + rnd(i)) % 1, p = k.p3(-.9 + 1.8 * rnd(i + 20) + .2 * Math.sin(k.wt * .5 + i), 8.3 - u * 1.9, -2.34 + .16 * u + .08 * rnd(i + 7)); if (p.z < .5) continue; const r = p.ppm * (.28 + .2 * rnd(i + 3)), a = kraft * .17 * Math.sin(u * Math.PI); k.draw(c => { c.save(); c.translate(p.x, p.y); c.scale(1.9, .55); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(196,206,236,${a})`); g.addColorStop(1, 'rgba(196,206,236,0)'); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); }); } };
  G.herz = (k, takt, vol = .6, von = .1) => { for (let t = von; t < k.d - .05; t += takt) k.sfx('herz', t, vol, { dauer: Math.min(.8, takt) }); };
  G.platte = (k, vol = .5, wo = 'keller') => { k.mood('schallplatte'); k.sfx('raum', 0, .4, { was: wo === 'keller' ? 'r_keller' : 'r_flur' }); };
  // ---------- Fotos an der Treppenwand ---------- dunkel: [f1, f2, f3, f4] 0 hell .. 1 vergessen (Lage: FOTOS in sets/e16_treppe.py). Vor den Figuren aufrufen
  G.FOTO = [[.42, .95], [.86, .56], [1.31, .19], [1.77, .10]];
  G.fotos = (k, dunkel) => G.FOTO.forEach(([y, z], i) => { const a = dunkel[i]; if (a < .01 || k.q3.kam[0] > .55) return; const E = [[y + .15, z + .125], [y - .15, z + .125], [y - .15, z - .125], [y + .15, z - .125]].map(([b, c]) => k.p3(.55, b, c)); if (E.some(e => e.z < .12)) return; k.draw(c => { c.beginPath(); E.forEach((e, j) => j ? c.lineTo(e.x, e.y) : c.moveTo(e.x, e.y)); c.closePath(); c.fillStyle = `rgba(30,20,34,${.9 * a})`; c.fill(); }); });
  // je Foto die Stufe, auf der Oma es vergisst: 3 Fahrrad, 5 Schultag, 8 Dreirad, 10 erstes Wort
  G.dunkel = (t, weg) => [-3, -5, -8, -10].map(s => { const e = weg.find(w => w[1] === s); return e ? gl((t - e[0] - .35) / .7) : 0; });
  // Hand am Gelaender: gleitet mit
  G.handlauf = (t, weg) => { let y = 0; for (let i = 0; i < weg.length; i++) { const Y = s => .27 * (-s - .5) + .22; if (t >= weg[i][0]) { y = Y(weg[i][1]); const n = weg[i + 1]; if (n) y = mix(y, Y(n[1]), gl((t - (n[0] - .5)) / .5)); } } y = clamp(y, .14, 2.36); return [-.5, y, .84 - y * .22 / .27]; };

  // ---------- Oma traegt DU ---------- Das Kind sitzt vor ihr auf den Unterarmen, Arme um ihren Hals, Beine haengen. Es waechst, sie haelt.
  // G.traegt(k, { wer, welt | lauf, alter (Zahl), blick, emo, kind (emo), kindlook, kindkopf, hoch 0..1 (0 = kniet und greift, 1 = steht mit Kind), hemd, ... })
  const R2 = require('../../engine/rig2.js'), V4 = require('../../engine/version4.js');
const KF = (k, v) => Array.isArray(v) && Array.isArray(v[0]) ? k.wkf(v) : v;
  G.traegt = (k, o = {}) => { const { wer = 'omaf60', alter = .83, kind = 'happy', kindlook = [0, 0], kindkopf, hoch, lauf, seite = 1, blick, sp = {}, kindlaute, ...r } = o, a = typeof alter === 'number' ? alter : KF(k, alter), nm = 'du' + Math.max(.83, Math.round(a * 50) / 50), K = C[nm], h = hoch === undefined ? 1 : KF(k, hoch), uK = C.TEILE.einheiten({ ...K });
    const kin = (c, i) => { const uO = C.TEILE.einheiten({ ...C[wer.replace(/[\d.]+$/, '') + '60'] }), m = uO / uK, w = i.dreh || 0, D = Math.PI / 180, q = { ...K, hose: 0, schuhe: 0 }, bein = q.dims.leg, rumpf = q.dims.th, gr = clamp((a - .83) / 10); // hier haelt sie: Unterarme unter dem Po
      const em = Array.isArray(kind) ? kind : [[0, kind]]; let j = 0; while (j + 1 < em.length && k.wt >= em[j + 1][0]) j++; const ek = j ? gl((k.wt - em[j][0]) / .24) : 1, sprichtJetzt = k.spricht ? 0 : 0;
      const x0 = seite * mix(86, 104, gr) * Math.cos(w * D) + mix(46, 64, gr) * Math.sin(w * D), y0 = i.hip[1] - mix(62, 4, gr), kp = kindkopf === undefined ? -seite * 10 : KF(k, kindkopf), schwung = Math.sin(k.wt * 2.1) * mix(3, 9, gr);
      c.save(); c.translate(i.hip[0] + x0, y0); c.rotate(seite * Math.abs(Math.cos(w * D)) * mix(17, 15, gr) * D); c.scale(m, m);
      const st = { emo: em[j][1], emo2: j ? em[j - 1][1] : undefined, emoK: ek, dreh: w + (o.kinddreh === undefined ? -seite * 14 : o.kinddreh), kopf: kp, look: KF(k, kindlook) || [0, 0], pitch: 0, ruhig: true, neu: 1, leben: 1, squash: 0, lean: 0, talk: k.mundVon ? 0 : 0, arms: { L: [.06, .16, 'relax', 0, seite > 0 ? 'front' : 'mid'], R: [.1, .3, 'relax', 0, 'front'] }, legs: 'frei', noblink: 0, lidschlag: V4.blinzeln((k.shot ? k.shot.t0 : 0) + k.t, 77), schwH: schwung * .5,
        bein: B => { const g = B.tw * .3, z = B.leg * mix(.35, .22, gr); return { L: [-g * 1.25, B.leg * 0 - 0, z + schwung, -18], R: [g * 1.25, 4, z - schwung, -18], hip: 0 }; } };
      const mu = kindlaute || (o.kindspricht && k.stimme ? k.stimme(K.voice) : null); if (mu) st.mund = mu; c.translate(0, bein * mix(.55, .72, gr)); R2.drawChar(c, q, st, k.wt); c.restore(); };
    const g1 = clamp((a - .83) / 10), sL = seite > 0 ? 'L' : 'R', sR = seite > 0 ? 'R' : 'L', ARM = { [sL]: [mix(-.62, -.7, g1), mix(.6, .78, g1), 'flach', 0, 'front', undefined, .5], [sR]: [mix(.22, .3, g1), mix(.62, .6, g1), 'flach', 0, 'front', undefined, .55] }, gem = { blick, arms: ARM, nah: kin, lean: -seite * mix(1, 7, g1), sp, ...r };
    return lauf ? H.stufe(k, wer.replace(/[\d.]+$/, ''), { lauf, ...gem }) : A(k, wer, o.welt, gem); };

  // ---------- DU mit vier im Schlafanzug ----------
  G.PYJAMA = { _du: 0, koerperteil: undefined, short: undefined, hosenbein: undefined, unterhose: undefined, schulter: undefined, outfit: 'tshirt', pattern: 'stripes', top: '#7fb0dc', top2: '#eaf4ff', sleeve: '#7fb0dc', pants: '#7fb0dc', schuhe: 0 };
  // Kinderbett (e11_klein zimmer/zimmern, Fahrt g_bett, Blick nach -x): DU liegt, Kopf rechts, Decke; Oma sitzt davor auf dem Boden und haelt die Hand
  G.kinderbett = (k, o = {}) => { k.actor('du4', { welt: [-1.72, -1.36, .16], ruhig: true, rot: 90, dreh: -30, arms: { L: [.1, .8, 'relax'], R: [.1, .8, 'relax'] }, legs: 'stand', schatten: 0, dick: 3, tiefe: -.2, weit: 2.4, sp: G.PYJAMA, emo: o.emo, traenen: o.traenen, noblink: o.emo === 'sleep' ? 1 : undefined });
    const at = Math.sin(k.wt * 1.6) * .008, L = []; for (let i = 0; i <= 14; i++) { const v = i / 14, y = -2.45 + v * 1.12; L.push(k.p3(-1.55, y, .70 + (.13 + at) * Math.sin(Math.PI * clamp(v * .95)) ** .6 + .012 * Math.sin(v * 17))); } const U = []; for (let i = 14; i >= 0; i--) U.push(k.p3(-1.22, -2.45 + i / 14 * 1.12, .40 + .012 * Math.sin(i * 1.3)));
    k.draw(c => { const f = p => { L.concat(U).forEach((q, i) => i ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y)); p.closePath(); }; shape(c, f, '#e2a33f', { lw: 8, shW: 30 }); c.save(); c.beginPath(); f(c); c.clip(); for (let i = 2; i < 14; i += 3) line(c, [[L[i].x, L[i].y], [U[14 - i].x, U[14 - i].y]], 5, 'rgba(120,58,10,.3)'); c.restore(); });
    k.actor('oma63', { welt: [-.82, -1.5, 0], ruhig: true, blick: [[0, 150], [1, 146]], legs: 'sitfloor', emo: o.oma, look: [.2, -.1], arms: { L: [.2, .6, 'relax', 0, 'front'], R: [.3, .3, 'flach', 0, 'front'] }, greif: { R: [-1.24, -1.22, .66] } }); };

  // ---------- Hand des Postboten, gross ---------- Ursprung Handmitte; u = wie weit KIND HOLEN geschrieben ist, stift 1 = die andere Hand schreibt
  P.reg('hand16', (c, o, t) => { const HAUT = C.post25.skin, dk = shade(HAUT, -.4), F = '#f2bd27', d = 1; c.save(); c.scale(1, 1);
    shape(c, p => { p.moveTo(-104, 330); p.lineTo(-116, 640); p.lineTo(150, 640); p.lineTo(120, 330); p.closePath(); }, F, { lw: 15, shW: 40 }); shape(c, rr(-124, 310, 262, 62, 22), '#2f3f63', { lw: 14, sh: false });
    shape(c, p => { p.moveTo(-70, 330); p.quadraticCurveTo(-92, 250, -150, 150); p.lineTo(-150, -60); p.lineTo(140, -70); p.quadraticCurveTo(150, 160, 90, 330); p.closePath(); }, HAUT, { lw: 15, shW: 44 });
    const fi = (x0, y0, x1, y1, w) => { c.lineCap = 'round'; line(c, [[x0, y0], [(x0 + x1) / 2 + 4, (y0 + y1) / 2], [x1, y1]], w + 26); line(c, [[x0, y0], [(x0 + x1) / 2 + 4, (y0 + y1) / 2], [x1, y1]], w, HAUT); line(c, [[mix(x0, x1, .5) - w * .3, mix(y0, y1, .5)], [mix(x0, x1, .5) + w * .3, mix(y0, y1, .5) + 3]], 6, dk); };
    fi(-116, -40, -150, -236, 62); fi(-44, -50, -58, -300, 68); fi(32, -50, 36, -306, 70); fi(104, -40, 128, -258, 66); fi(130, 150, 262, 6, 74);
    shape(c, p => { p.moveTo(-140, -30); p.quadraticCurveTo(0, -78, 134, -40); p.quadraticCurveTo(170, 110, 96, 250); p.quadraticCurveTo(0, 300, -84, 240); p.quadraticCurveTo(-158, 120, -140, -30); p.closePath(); }, HAUT, { lw: .01, sh: false });
    line(c, [[118, 40], [60, 120], [72, 236]], 7, dk); c.save(); c.globalAlpha = .5; line(c, [[-132, 22], [-40, -14], [70, -8]], 5, dk); c.restore();
    const sp = H.malen(c, ['KIND', 'HOLEN'], { x0: -122, y0: 24, b: 226, h: 176, farbe: '#24307a', dick: 13, u: o.u === undefined ? 1 : o.u, wackel: .07, seed: 5 });
    if (o.stift) { const [x, y, hub] = sp, e = o.stift, X = x + (1 - e) * 300, Y = y - hub * 26 + (1 - e) * 200; c.save(); c.translate(X, Y); c.rotate(-.62); line(c, [[0, 0], [0, -26]], 16); line(c, [[0, -26], [0, -330]], 38); line(c, [[0, -30], [0, -324]], 24, '#3a8fe0'); shape(c, poly([[-12, -26], [12, -26], [0, 0]]), '#24307a', { lw: 6, sh: false }); c.restore();
      c.save(); c.translate(X + 78, Y - 108); c.rotate(-.35); shape(c, p => { p.moveTo(60, 20); p.lineTo(440, 330); p.lineTo(330, 470); p.lineTo(-10, 130); p.closePath(); }, F, { lw: 15, shW: 34 }); shape(c, rr(-30, -20, 176, 176, 74), HAUT, { lw: 14, shW: 26 }); for (const [a, b, q, r] of [[26, 104, -78, 116], [14, 62, -92, 74], [18, 16, -84, 22]]) { line(c, [[a, b], [q, r]], 66); line(c, [[a, b], [q, r]], 42, HAUT); } c.restore(); }
    c.restore(); });
  return G;
};
