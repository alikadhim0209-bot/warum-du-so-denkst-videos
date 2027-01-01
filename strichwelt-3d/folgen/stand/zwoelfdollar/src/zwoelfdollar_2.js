// Folge "zwoelfdollar", Teil 2: die Nachrichten, der Tagtraum, das Foto, Plopp, der Arm (Einstellungen 11 bis 22)
import * as H from './zwoelfdollar_hilfe.js';
import { THREE, V, PI, SAMI, LN, LTRAUM, ZS, MP, klemm, weich, stoss, misch, Kamera, schnitte, effekt, Figur, redet } from './zwoelfdollar_hilfe.js';
const Q0 = [MP[0] + 0.05, MP[1], MP[2] + 0.08], HF = 0.72;
// Sami steckt auf dem Stuhl im Haufen: gemeinsame Grundhaltung
const sitzt = (t) => ({ haltung: 'sitzt', sitzhoehe: H.SITZ, gurt: H.druck, kopfneig: 0.05 * Math.sin(t * 2.2) });

const flutSz = (plan) => ({ id: 'flut', ab: plan.an('Dann piept') - 0.05, bau(R, plan, S) {
  const o = H.zimmer(R), cam = new Kamera(46), sa = new Figur(SAMI, { licht: LN }), { schirm } = o; o.scene.add(sa.g);
  const p1 = plan.an('piept', 1), p2 = plan.an('piept', 2), p3 = plan.an('piept', 3), tN = plan.an('Nachrichten für') - 0.05, tC = plan.an('Und der Chef') - 0.05, tEr = plan.an('er', 3), tSch = plan.an('Im Schlafanzug') - 0.03, tD = plan.an('Denk mal') - 0.05;
  const zeit = (u) => (u < 0.03 ? p3 + u * 8 : misch(tN - 0.15, tC - 0.55, ((u - 0.03) / 0.97) ** 0.85)), fl = new H.Flut(o.W, { H: HF, zeit, quelle: Q0 }); o.scene.add(fl.g);
  // einzelne Briefe bei den ersten Toenen: [Zeit, Ziel, Hoehe]
  const E = [[p1, [0.2, 0.62, 0.3], 0.5], [p2, [-0.3, 0.03, 0.75], 0.5], [p2 + 0.12, [0.45, 0.03, 0.85], 0.75], [p2 + 0.25, [-0.72, 0.78, 0.5], 0.3]].map(([a, z, h], i) => { const g = H.einBrief(o.W); o.scene.add(g); return { a, z, h, g, i }; });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [S.ab, [[S.ab, [-0.1, 1.15, 3.0], [-0.42, 1.08, 0], 46], [tN, [-0.05, 1.2, 2.55], [-0.36, 1.12, 0], 46]]],
      [tN, [[tN, [0.9, 2.1, 4.1], [0.05, 1.05, -0.3], 50], [tC, [0.75, 1.8, 3.75], [0.05, 1.15, -0.3], 50]], { schlag: 0.12 * Math.sin(t * 31) * klemm((t - tN) * 3) }],
      [tC, [[tC, [0.1, 1.5, 2.9], [0, 1.0, 0], 44], [tSch, [0.06, 1.4, 1.85], [0, 1.24, 0], 44]]],
      [tSch, [[tSch, [-0.5, 1.75, 2.7], [0.02, 1.02, 0], 46], [tD, [-0.35, 1.65, 2.9], [0.02, 1.04, 0], 46]]],
      [tD, [[tD, [0.34, 1.25, 2.5], [0.1, 1.16, 0], 44], [S.bis, [0.2, 1.32, 2.0], [0.1, 1.24, 0], 44]]]], t);
    schirm.zeige('post', { n: t < p2 ? 1 : t < p3 ? 4 : t < tN ? 22 : Math.min(1000, 22 + Math.floor((t - tN) * 520)) }); fl.zeige(t);
    for (const e of E) { const s = klemm((t - e.a) / 0.6); e.g.visible = t > e.a && fl.lv < 0.5; e.g.position.set(misch(Q0[0], e.z[0], s), misch(Q0[1], e.z[1], s) + e.h * 4 * s * (1 - s), misch(Q0[2], e.z[2], s)); e.g.rotation.set(-PI / 2 * s + 6 * (1 - s), 5 * (1 - s), e.i + 7 * (1 - s)); e.g.scale.setScalar(0.3 + 0.8 * s); }
    const auf = weich(tC + 0.15, tC + 0.6, t), P = sitzt(t); H.setz(sa); // taucht aus dem Haufen auf
    if (i === 0) Object.assign(P, { ...(t > p3 + 0.1 ? { schaut: cam } : ZS), hand: { l: { ziel: [-0.27, 0.72], form: 'faust', vor: true }, r: { ziel: [0.48, t > p2 ? 0.92 + 0.03 * Math.sin(t * 15) : 0.74], form: t > p2 ? 'offen' : 'faust' } }, gesicht: { augen: t > p2 ? 'weit' : 'gross', brauen: 'hoch', mund: t > p3 ? 'zaehne' : t > p2 ? 'offen' : 'klein' }, versatz: [0, 0.05 * (stoss(t, p1, 0.35, 3) + stoss(t, p2, 0.35, 3) + stoss(t, p3, 0.35, 3))] });
    else if (i === 1) Object.assign(P, { schaut: cam, hand: { l: { ziel: [-0.62, 1.3 + 0.1 * Math.sin(t * 15)], form: 'offen' }, r: { ziel: [0.62, 1.3 - 0.1 * Math.sin(t * 15)], form: 'offen' } }, gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, kopfneig: 0.1 * Math.sin(t * 9) });
    else if (i === 2) Object.assign(P, { schaut: cam, versatz: [0, -0.75 * (1 - auf) + 0.04 * Math.max(0, stoss(t, tC + 0.55, 0.4, 3))], hand: { l: [-0.5, 0.82], r: t > tEr - 0.1 ? { ziel: [0.2, 0.92], form: 'finger', zeig: 2.6, vor: true } : [0.5, 0.82] }, gesicht: { augen: t > tEr - 0.1 ? 'gross' : 'weit', brauen: 'hoch', mund: t > tEr ? 'klein' : 'wellig' } });
    else if (i === 3) Object.assign(P, { ...(t > tSch + 0.75 ? { schaut: cam } : { nick: 0.35, blick: [0, 1] }), hand: { l: { ziel: [-0.36, 0.88], form: 'faust', vor: true }, r: { ziel: [0.36, 0.88], form: 'faust', vor: true } }, gesicht: { augen: t > tSch + 0.75 ? 'halb' : 'gross', brauen: t > tSch + 0.75 ? 'frech' : 'hoch', mund: t > tSch + 0.75 ? 'grinsen' : 'klein' } });
    else Object.assign(P, { schaut: cam, neigung: 0.06, hand: { r: { ziel: [0.5, 1.28 + 0.015 * Math.sin(t * 12)], form: 'finger', zeig: 2.7, vor: true }, l: [-0.45, 0.85] }, gesicht: { augen: 'halb', brauen: 'frech', mund: 'schief' } });
    sa.zeige(P, cam, t); o.stuhl.visible = i !== 2;
  } };
} });

const traumSz = (plan) => ({ id: 'traum', ab: plan.an('Die halbe Welt') - 0.05, rein: { art: 'blende', dauer: 0.3 }, bau(R, plan, S) {
  const o = H.traum(R), cam = new Kamera(46), sa = new Figur(SAMI, { licht: LTRAUM }), tK = plan.an('Und sie gehört') - 0.05, tW = plan.an('Was machst du') - 0.05, tDir = plan.an('dir'); o.scene.add(sa.g); const gl = effekt.glanz({ ort: () => [0.05, 2.06, 0.3], t0: tDir, dauer: 0.8, groesse: 0.4 }), zs = H.suchfeld(o.W, '', 0.5, 0.2); o.scene.add(gl.g, zs);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [S.ab, [[S.ab, [-0.6, 1.5, 4.6], [0, 1.3, -0.2], 46], [tK, [0.45, 1.5, 3.9], [0, 1.32, -0.2], 46]]],
      [tK, [[tK, [0.25, 0.7, 4.6], [0, 1.22, 0], 46], [tW, [0.05, 1.0, 3.3], [0, 1.28, 0], 46]]],
      [tW, [[tW, [-0.35, 1.5, 3.0], [0.04, 1.2, 0], 46], [S.bis, [-0.1, 1.5, 2.5], [0.04, 1.26, 0], 46]]]], t);
    o.zeige(t, i ? 1 : 0); // Suchfelder ploppen rund um die halbe Kugel auf
    o.felder.forEach(({ q, i: k }) => { q.visible = i === 0; const a = 0.35 + k * 0.62 + t * 0.12, u = klemm((t - S.ab - 0.1 - k * 0.13) / 0.25), y = 1.55 + [0.95, 0.5, 0.1, 0.72, -0.28][k % 5] * 1.0, x = (k % 2 ? 1 : -1) * (0.3 + 0.07 * (k % 3)) + 0.04 * Math.sin(t * 2 + k); q.position.set(x, y + (k > 4 ? -0.22 : 0) + 0.03 * Math.sin(t * 2.6 + a), 0.72 + 0.05 * (k % 4)); q.scale.setScalar(Math.max(0.001, 0.8 * u * (1 + 0.3 * Math.sin(u * PI)))); q.rotation.z = 0.05 * Math.sin(t * 2 + k); });
    sa.g.position.set(0, 0, 0.22); const vor = weich(tW, tW + 0.4, t); zs.visible = i > 0;
    sa.zeige({ sichtbar: i > 0, haltung: 'sitzt', sitzhoehe: 0.5, gurt: H.druck, hut: null, raum: 1, vorne: H.krone(1), schaut: cam, hand: { l: { ziel: [-0.62, 0.86], form: 'faust', vor: true }, r: i === 2 ? { ziel: [0.5, 0.98 + 0.03 * Math.sin(t * 4)], form: 'finger', zeig: 1.1, vor: true } : { ziel: [0.62, 0.9 + 0.02 * Math.sin(t * 5)], form: 'offen' } }, gesicht: i === 2 ? { augen: 'halb', brauen: Math.sin(t * 5) > 0 ? 'hoch' : 'frech', mund: 'grinsen' } : { augen: t > tDir ? 'dollar' : 'strahlend', brauen: 'hoch', mund: 'grinsen' }, neigung: 0.05 * vor, kopfneig: 0.07 * Math.sin(t * 2.4) }, cam, t); zs.visible = false; gl.zeige(t, cam);
  } };
} });

const fotoSz = (plan) => ({ id: 'foto', ab: plan.an('Sami macht') - 0.05, rein: { art: 'blende', dauer: 0.25 }, bau(R, plan, S) {
  const o = H.zimmer(R), cam = new Kamera(46), sa = new Figur(SAMI, { licht: LN }), { schirm } = o, fl = new H.Flut(o.W, { H: HF, zeit: () => 0, quelle: Q0, voll: true }), we = new H.Wecker(o.W), qu = H.quittung(), arm = new H.Arm(), um = H.umschlag(o.W); o.scene.add(sa.g, fl.g, we.g, qu, arm.g, um); we.g.position.set(-0.52, 0.74, 0.6); we.g.rotation.y = 0.12;
  const tF = plan.an('Foto'), tG = plan.an('Glaubt ihm') - 0.05, tK = plan.an('keiner'), tU = plan.an('Und dann:') - 0.05, tP = plan.an('Plopp') + 0.06, tM = plan.an('Eine einzige') - 0.05, tMi = plan.an('Minute'), tA = plan.an('Die Firma') - 0.05, tSt = plan.an('storniert'), tB = plan.an('Aber sie schickt') - 0.05, tI = plan.an('ihm', 2), tBe = plan.an('Belohnung');
  const bl = effekt.kamerablitz({ t0: tF, dauer: 0.26, halt: 0.02 }), b2 = effekt.kamerablitz({ t0: tK, dauer: 0.26, halt: 0.02 }), rest = H.einBrief(o.W), puf = [[0.5, 1.0, 0.7], [-0.5, 0.9, 0.9], [0.9, 0.9, -0.2], [0, 0.8, 1.1]].map((p, k) => effekt.staub({ ort: p, t0: tP + k * 0.05, n: 10, groesse: 0.4 })), gl = effekt.glanz({ ort: () => um.position.toArray(), t0: tBe, dauer: 0.8, groesse: 0.35 }); o.scene.add(bl.g, b2.g, rest, gl.g, ...puf.map((p) => p.g));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [S.ab, [[S.ab, [1.45, 1.5, 2.95], [-0.42, 1.14, 0], 44], [tG, [1.25, 1.45, 2.65], [-0.43, 1.15, 0], 44]]],
      [tG, [[tG, [0.55, 1.5, 1.95], [-0.14, 1.2, -0.05], 50], [tU, [0.48, 1.5, 1.75], [-0.14, 1.21, -0.05], 50]]],
      [tU, [[tU, [0.5, 1.9, 4.0], [0.0, 1.05, -0.2], 50], [tM, [0.4, 1.55, 3.3], [-0.05, 1.05, -0.2], 50]], { schlag: 0.35 * stoss(t, tP, 0.5, 7) }],
      [tM, [[tM, [-0.55, 1.05, 2.25], [-0.34, 1.0, 0.3], 44], [tA, [-0.55, 1.03, 1.95], [-0.38, 1.0, 0.3], 44]]],
      [tA, [[tA, [1.25, 1.2, 2.9], [-0.42, 1.14, 0], 46], [tB, [1.1, 1.3, 2.65], [-0.44, 1.15, 0], 46]]],
      [tB, [[tB, [0.75, 1.5, 2.75], [-0.33, 1.12, 0.1], 46], [S.bis, [0.55, 1.42, 2.3], [-0.28, 1.14, 0.1], 46]]]], t);
    const weg = klemm((t - tP) / 0.32); fl.g.visible = weg < 1; if (weg < 1) fl.zeige(t, t > tP ? Math.max(0.001, weg) : 0);
    if (t < tP) schirm.zeige('danke'); else if (t < tSt) schirm.zeige('leer', { s: 0 }); else schirm.zeige('leer', { s: 1 }); schirm.g.rotation.y = H.MW;
    we.g.visible = i === 3; we.zeige('2', '3', weich(tMi, tMi + 0.35, t)); we.g.position.y = 0.74 + 0.02 * Math.abs(stoss(t, tMi + 0.3, 0.5, 5));
    rest.visible = t > tP && i === 2; const f = klemm((t - tP) / (tM - tP)); rest.position.set(0.62 + 0.1 * Math.sin(f * 9), misch(2.0, 0.55, f), 0.55); rest.rotation.set(-1.1 + 0.4 * Math.sin(f * 11), 0.3 * Math.cos(f * 9), 0.5);
    // Quittung: erst in Samis Hand, dann zieht der Arm sie in den Bildschirm
    const P = sitzt(t), zug = weich(tSt - 0.1, tSt + 0.75, t), raus = weich(tA + 0.1, tSt - 0.15, t), M = schirm.punkt(645, 430, 0.0), hq = new V(-0.3, 1.0, 0.45), geb = weich(tB + 0.1, tI, t), hu = new V(-0.34, 1.02, 0.4), zur = weich(tI + 0.35, tBe - 0.05, t);
    qu.visible = um.visible = arm.g.visible = false;
    if (i === 4) { const ziel = hq.clone().lerp(M, zug), u = zug > 0 ? 1 : raus, h = arm.zeige([M.clone(), M.clone().add(new V(0.13, 0.04, 0.2)), ziel.clone().add(new V(-0.06, 0.14, -0.02))].map((p) => p), zug > 0 ? 1 - zug * 0.96 : u * 0.86); qu.visible = zug < 0.97; qu.position.copy(zug > 0.02 ? h : hq).add(new V(0, -0.1, 0.05)); qu.rotation.set(0, 0.55, 0.25 * Math.sin(zug * 12)); qu.scale.setScalar(1.15 - 0.6 * weich(0.7, 1, zug)); }
    if (i === 5) { const u = geb * (1 - 0.97 * zur), h = arm.zeige([M.clone(), M.clone().add(new V(0.14, 0.08, 0.22)), hu.clone().add(new V(-0.14, 0.1, 0))], Math.max(0.03, u) * 0.88); um.visible = geb > 0.08; um.position.copy(zur > 0 ? hu : h.clone().add(new V(0.05, -0.02, 0.03))); um.rotation.set(0, 0.35, 0.08 * Math.sin(t * 6)); um.scale.setScalar(misch(0.5, 1.15, geb)); }
    const sw = [[0, -0.02], [0.6, 0.02]];
    H.setz(sa, { z: i < 2 ? -0.05 : 0 });
    if (i === 0) Object.assign(P, { ...(t > tF - 0.5 ? { schaut: cam } : ZS), haelt: { l: { was: 'telefonrueck', farbe: '#e0305a', gross: 1.5 } }, hand: { l: { ziel: [-0.5, 1.6 + 0.01 * Math.sin(t * 5)], form: 'faust', vor: true, ellbogen: 1 }, r: { ziel: [0.42, 0.9 + 0.02 * Math.sin(t * 6)], form: 'daumen' } }, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } });
    else if (i === 1) Object.assign(P, { schaut: cam, hand: { l: { ziel: [-0.44, 0.94 + 0.02 * Math.sin(t * 7)], form: 'zwei' }, r: { ziel: [0.62, 1.05], form: 'faust' } }, gesicht: { augen: t > tK - 0.5 ? 'strahlend' : 'zu', brauen: 'frech', mund: 'grinsen' }, kopfneig: -0.16 + 0.06 * Math.sin(t * 4) });
    else if (i === 2) Object.assign(P, { schaut: cam, hand: { l: { ziel: [-0.5, t > tP ? 0.95 : 0.9], form: 'offen' }, r: { ziel: [0.5, t > tP ? 0.95 : 0.9], form: 'offen' } }, gesicht: { augen: t > tP ? 'weit' : 'offen', brauen: 'hoch', mund: t > tP ? 'klein' : 'laecheln' }, versatz: [0, 0.14 * Math.max(0, stoss(t, tP, 0.5, 2))], ...(t < tP ? { kopfneig: 0.05 * Math.sin(t * 22) } : {}) });
    else if (i === 3) Object.assign(P, { ...(t > plan.an('gedauert') ? { schaut: cam } : { richtung: -0.3, blick: [-0.9, 0.7], nick: 0.15 }), hand: { l: [-0.3, 0.72], r: { ziel: [0.5, 0.9], form: 'offen' } }, gesicht: { augen: t > tMi ? 'weit' : 'gross', brauen: 'traurig', mund: 'wellig' } });
    else if (i === 4) Object.assign(P, { richtung: -0.35, ...(t > plan.an('Kauf', 1) ? { schaut: cam } : { gier: -0.5, blick: [-1, 0.5] }), hand: { l: { ziel: zug > 0.03 ? new V(-0.33, 0.9, 0.3) : hq.clone().add(new V(0.1, -0.16, 0.06)), form: zug > 0.03 ? 'offen' : 'faust', vor: true }, r: { ziel: [0.42, 0.78], form: 'faust' } }, gesicht: { augen: 'weit', brauen: 'traurig', mund: zug > 0.3 ? 'traurig' : 'staunen' } });
    else Object.assign(P, { richtung: -0.3, ...(t > tBe ? { schaut: cam } : { gier: -0.45, blick: [-1, 0.5] }), hand: { l: { ziel: zur > 0.01 || geb > 0.95 ? hu.clone().add(new V(0.05, -0.12, 0.03)) : new V(-0.3, 0.84, 0.3), form: geb > 0.95 ? 'faust' : 'offen', vor: true }, r: { ziel: geb > 0.95 ? hu.clone().add(new V(0.17, -0.06, 0.03)) : [0.4, 0.78], form: 'faust', vor: true } }, gesicht: { augen: t > tBe ? 'strahlend' : 'gross', brauen: 'hoch', mund: t > tBe ? 'grinsen' : 'staunen' } });
    sa.zeige(P, cam, t); for (const e of [bl, b2, gl, ...puf]) e.zeige(t, cam); gl.g.visible = i === 5; for (const q of puf) q.g.visible = i === 2 && t < tP + 1.0;
  } ,
  };
}, // Sucher der Handykamera
ueber(x, t) { const a = plan.an('Glaubt ihm') - 0.05, b = plan.an('Und dann:') - 0.05; if (t < a || t >= b) return; x.save(); x.strokeStyle = '#15131f'; x.lineWidth = 70; x.beginPath(); x.roundRect(20, 20, 1040, 1880, 120); x.stroke(); x.strokeStyle = '#e0305a'; x.lineWidth = 22; x.beginPath(); x.roundRect(10, 10, 1060, 1900, 130); x.stroke(); x.strokeStyle = '#ffffff'; x.lineWidth = 10; x.lineCap = 'round'; for (const [q, y, sx, sy] of [[130, 190, 1, 1], [950, 190, -1, 1], [130, 1240, 1, -1], [950, 1240, -1, -1]]) { x.beginPath(); x.moveTo(q + sx * 110, y); x.lineTo(q, y); x.lineTo(q, y + sy * 110); x.stroke(); } const k = plan.an('keiner'), d = t > k && t < k + 0.2 ? 0.86 : 1; x.beginPath(); x.arc(540, 1660, 105, 0, 7); x.stroke(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(540, 1660, 80 * d, 0, 7); x.fill(); x.restore(); } });
export const teil2 = (plan) => [flutSz(plan), traumSz(plan), fotoSz(plan)];
