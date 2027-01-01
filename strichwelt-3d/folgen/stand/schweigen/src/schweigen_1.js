// Folge "schweigen", Teil 1: Mama rennt, der Schein, das Spiel, die Pause, Koepfe zaehlen, die Jacke
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import * as H from './schweigen_hilfe.js';
import { V, THREE, klemm, weich, stoss, misch, Figur, PAPA, MAMA, MILA, OLE, STROH, F, GF, GMI, GOL, h, licht, schnitte, PX, SZ, BZ } from './schweigen_hilfe.js';
const W = (t, v = 1) => Math.sin(t * v);
// ---------- 1a: aus dem Heckfenster: Mama rennt ----------
const heck = (plan) => ({ id: 'heck', ab: 0, ueber: (x, t) => H.titelkarte(x, t, ['PSSST!'], [0, 1.9], 300, { gross: 190 }), bau(R, plan, S) {
  const c = H.innen(R), { o, mi, ol } = c, cam = new Kamera(47), ma = new Figur(MAMA, { groesse: 1, licht: licht() }); o.add(ma.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[-9, [[0, [0.12, 1.66, -0.1], [0.06, 1.12, -2.2], 52], [S.bis, [0.05, 1.63, -0.25], [0.07, 1.09, -2.2], 52]]]], t, { wackeln: 0.014 });
    c.stell(t, { sitze: false, hund: false, jacke: false }); c.weg(c.p, c.m, ol); o.lenkrad.visible = false; c.sc.visible = false;
    ma.g.position.set(0.55 + 0.06 * W(t, 3), -0.62, -7.2 - 0.5 * t); mi.g.position.set(-0.27, 0.22 + 0.01 * W(t, 15), -1.98); o.scene.updateMatrixWorld();
    ma.zeige({ haltung: 'rennt', laufphase: t * 2.1, hand: { l: h([-0.56, 1.5 + 0.1 * W(t, 15)], 'offen', { ellbogen: 1 }), r: h([0.66, 1.42 - 0.1 * W(t, 15)], 'offen', { ellbogen: -1 }) }, gesicht: F.bruell, vorne: H.klopapier(t, 1), wind: -0.6 * W(t, 9), versatz: [0, 0.07 * Math.abs(W(t, 13.2))], raum: 1.6 }, cam, t);
    mi.zeige({ richtung: 0.25, blick: [0.85, -0.2], hand: { l: h([-0.2, 0.42], 'faust', { ellbogen: -1 }), r: h([0.03, 0.82], 'offen', { ellbogen: -1, zeig: 2.9 }) }, gesicht: { augen: 'weit', brauen: 'traurig', mund: 'zu' }, kopfneig: 0.06 * W(t, 6), stoss: 0.03 * W(t, 11) }, cam, t);
  } };
} });
// ---------- 1b: von aussen: Nase an der Scheibe ----------
const nase = (c, S) => { c.save(); c.translate(S.kopf[0], -S.kopf[1]); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(0.02, 0.42, 0.42, 0.26, 0, 0, 7); c.fill(); c.fillStyle = '#ffb8a8'; c.strokeStyle = '#1c1320'; c.lineWidth = 0.045; c.beginPath(); c.ellipse(0, 0.16, 0.24, 0.17, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1c1320'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.085, 0.2, 0.035, 0.05, 0, 0, 7); c.fill(); } c.restore(); };
const aussen = (plan) => ({ id: 'aussen', ab: 1.85, ueber: (x, t) => H.titelkarte(x, t, ['PSSST!'], [0, 2.0], 300, { gross: 190 }), bau(R, plan, S) {
  const o = H.welt(R, { weite: 5 }), l = H.autobahn(o, { dreh: Math.PI / 2 }), a = H.bus(o), cam = new Kamera(47), mi = a.setz(MILA, 'mila', GMI), ol = a.setz(OLE, 'ole', GOL), pa = a.setz(PAPA, 'fahrer', 0.84), ma = new Figur(MAMA, { groesse: 1, licht: licht() }); o.add(ma.g); a.g.rotation.y = Math.PI / 2; const t2 = plan.an('darf') - 0.06;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [[-9, [[S.ab, [0.5, 2.3, 9.2], [0.35, 1.0, 2], 47], [t2, [0.45, 2.2, 8.6], [0.33, 1.0, 2], 47]]], [t2, [[t2, [0.0, 1.55, 5.7], [0, 0.98, 2.1], 47], [S.bis, [0.02, 1.5, 5.0], [0.0, 0.98, 2.1], 47]]]], t, { wackeln: 0.012 });
    l.zeige(22 * t); a.zeige(22 * t, t); mi.g.position.set(-1.84, 0.5, -0.24); ol.g.position.set(-1.84, 0.56, 0.3); ma.g.visible = s === 0; ma.g.position.set(1.05, 0, 2.6 + 0.3 * (t - S.ab)); o.scene.updateMatrixWorld(); const w = W(t, 13);
    if (s === 0) ma.zeige({ haltung: 'rennt', hinten: true, laufphase: t * 2.1, hand: { l: h([-0.56, 1.5 + 0.1 * w], 'offen', { ellbogen: 1 }), r: h([0.56, 1.5 - 0.1 * w], 'offen', { ellbogen: -1 }) }, vorne: H.klopapier(t, 1, 1.9), versatz: [0, 0.07 * Math.abs(w)], raum: 1.4 }, cam, t);
    mi.zeige({ haltung: 'sitzt', schaut: cam, hand: { l: h([-0.2, 0.5], 'faust', { ellbogen: -1 }), r: h([0.02, 0.79], 'offen', { ellbogen: -1, zeig: 2.9 }) }, gesicht: { augen: 'weit', brauen: 'traurig', mund: 'zu' }, vorne: nase, kopfneig: 0.05 * W(t, 5) }, cam, t);
    ol.zeige({ haltung: 'sitzt', schaut: cam, hand: { l: h([-0.34, 0.98 + 0.02 * w], 'offen', { ellbogen: 1 }), r: h([0.34, 0.98 - 0.02 * w], 'offen', { ellbogen: -1 }) }, gesicht: F.platt, vorne: H.backen(0.6, t) }, cam, t); pa.zeige({ hinten: true, hand: { l: h([-0.2, 0.9], 'faust'), r: h([0.2, 0.9], 'faust') } }, cam, t);
  } };
} });
const zip = (u) => [misch(-0.13, 0.11, u), 1.2]; // Reissverschluss-Geste vor dem Mund
// ---------- 2: der Schein und das Spiel ----------
const spiel = (plan) => ({ id: 'spiel', ab: plan.an('Würdest') - 0.06, bau(R, plan, S) {
  const c = H.innen(R), { o, p, m, mi, ol, hu, sc } = c, cam = new Kamera(47), tF = plan.an('Für') - 0.06, tD = plan.an('Denn') - 0.06, tS = plan.an('Schweigespiel'), tW = plan.an('Wer') - 0.06, tA = plan.an('Auch') - 0.06;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.2, 1.32, 2.2], [0.3, 1.12, -0.35], 47], [tF, [0.24, 1.3, 1.9], [0.33, 1.13, -0.35], 47]]],
      [tF, [[tF, [-0.1, 1.48, 1.35], [0.06, 1.42, 0.13], 46], [tD, [0.02, 1.46, 1.02], [0.03, 1.43, 0.13], 46]]],
      [tD, [[tD, [0.1, 1.45, 3.75], [0, 1.1, -0.4], 48], [tW, [0.02, 1.4, 3.35], [0, 1.12, -0.4], 48]]],
      [tW, [[tW, [0.05, 1.3, 1.5], [0, 0.94, -1.4], 48], [tA, [0, 1.25, 1.2], [0, 0.95, -1.4], 48]]],
      [tA, [[tA, [0.7, 1.24, 1.5], [0.58, 1.05, -0.35], 46], [S.bis, [0.64, 1.22, 1.2], [0.58, 1.06, -0.35], 46]]]], t, { schlag: 0.25 * stoss(t, tS + 0.25, 0.4, 6) });
    c.stell(t, { jacke: false, eng: s !== 3, sitze: s !== 3 && s !== 1 }); const L = c.griff(0.05 * W(t, 2)), w = W(t, 12), klemmt = s === 2 ? weich(tS - 0.55, tS - 0.1, t) * (1 - weich(tS + 0.5, tS + 0.8, t)) : 0; if (s === 2) { const u = weich(tS - 0.35, tS + 0.1, t); sc.position.lerpVectors(new V(0.42, 1.0, 0.16), new V(0, 1.585, 0.13), u); p.g.position.x -= 0.24 * klemmt; p.g.position.y += 0.13 * klemmt; } o.scene.updateMatrixWorld();
    if (s === 3 || s === 1) c.weg(p); else p.zeige({ haltung: 'steht', richtung: s === 1 ? -0.3 : 0, schaut: s === 0 || s === 4 ? cam : undefined, blick: [-0.9, s === 1 ? -0.3 : 0], hand: { l: s === 0 ? h([-0.02, 1.2 + 0.01 * w], 'finger', { zeig: 1.57, ellbogen: -1 }) : s === 2 && t > tS - 0.6 && t < tS + 0.75 ? h(t < tS + 0.15 ? sc.position.clone().add(new V(0.06, -0.02, 0.03)) : new V(misch(0.06, PX - 0.2, weich(tS + 0.15, tS + 0.7, t)) - 0.3 * Math.sin(Math.PI * weich(tS + 0.15, tS + 0.7, t)), misch(1.56, 0.68, weich(tS + 0.15, tS + 0.7, t)), 0.16), 'faust', { ellbogen: 1 }) : s === 4 ? h(zip(weich(tA + 0.1, tA + 0.55, t)), 'faust', { ellbogen: -1 }) : L.l, r: L.r }, gesicht: s === 0 ? { augen: 'offen', brauen: 'frech', mund: 'zu' } : s === 1 ? { augen: 'halb', brauen: 'frech', mund: 'laecheln' } : s === 2 ? (t < tS ? F.sauer : F.stolz) : t > tA + 0.55 ? { augen: 'zu', brauen: 'hoch', mund: 'zu' } : { augen: 'halb', brauen: 'frech', mund: 'zu' }, kopfneig: s === 4 ? 0.06 * W(t, 6) : 0.03 * W(t, 3) }, cam, t, s === 1 ? '' : 'lr');
    if (s === 2) { const laut = t < tS + 0.1; m.zeige({ haltung: 'steht', hut: STROH, richtung: 0.2, blick: [0.9, 0], hand: { l: h([-0.2, 0.75], 'faust', { ellbogen: -1 }), r: h([0.2, 0.75], 'faust', { ellbogen: 1 }) }, gesicht: laut ? { augen: 'zu', brauen: 'traurig', mund: 'wellig' } : F.suess, kopfneig: 0.05 * w * (laut ? 1 : 0) }, cam, t, ''); } else c.weg(m);
    const ruft = s === 2 && t < tS + 0.1, gy = (k) => weich(tW + 0.35 * k + 0.1, tW + 0.35 * k + 0.6, t);
    [[mi, 0], [ol, 1]].forEach(([k, i]) => k.zeige(ruft ? { gesicht: { augen: i ? 'zu' : 'wuetend', brauen: i ? 'hoch' : 'wuetend', mund: 'schrei' }, hand: { l: h([-0.34, 1.0 + 0.1 * W(t + i, 17)], 'offen', { ellbogen: 1 }), r: h([0.34, 1.0 - 0.1 * W(t + i, 17)], 'offen', { ellbogen: -1 }) }, stoss: 0.08 * W(t + i, 15) } : s === 3 ? { schaut: cam, hand: { l: h([-0.16, 0.45], 'faust', { ellbogen: -1 }), r: h([misch(-0.1, 0.15, gy(i)), i ? 0.64 : 0.78], 'faust', { ellbogen: -1 }) }, gesicht: { augen: i ? 'gross' : 'offen', brauen: 'hoch', mund: 'zu' }, vorne: i ? H.backen(gy(1), t) : undefined, kopfneig: 0.06 * W(t + i, 5) } : { hand: c.ruh, gesicht: F.stumm, blick: [0, 0] }, cam, t));
    hu.zeige(t, { gier: 0.3 * W(t, 2), zungeRaus: s === 2 ? 1 : 1 });
  } };
} });
// ---------- 3: Rastplatz: Mama geht, Papa zaehlt ----------
const pause = (plan) => ({ id: 'pause', ab: plan.an('Dann war') - 0.06, bau(R, plan, S) {
  const o = H.rastplatz(R), a = H.bus(o, { schild: false }), cam = new Kamera(47), mi = a.setz(MILA, 'mila', GMI), ol = a.setz(OLE, 'ole', GOL), ma = new Figur(MAMA, { groesse: GF, licht: licht() }), p = new Figur(PAPA, { licht: licht() }), li = H.strichliste(o); o.add(ma.g, p.g); o.klo.position.set(1.25, 0, -6.6); o.bank.position.set(-1.35, 0, 0.9); o.bank.rotation.y = 0.5; a.g.position.set(-0.75, 0, -3.0); a.g.rotation.y = -1.0;
  const tP = plan.an('Papa zählte') - 0.06, tK = plan.an('Köpfe'), t1 = plan.an('zählte'), t3 = plan.an('Drei'), tM = plan.an('Mama ging');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [
      [-9, [[S.ab, [0.3, 2.4, 8.2], [0.15, 1.5, -2.5], 47], [tP, [0.4, 2.3, 7.4], [0.25, 1.5, -2.5], 47]]],
      [tP, [[tP, [-0.08, 1.45, 4.3], [-0.06, 1.17, 1.2], 47], [S.bis, [-0.06, 1.4, 3.8], [-0.05, 1.15, 1.2], 47]]]], t);
    a.zeige(0, t, { u: 0, tuer: 1 }); const u = klemm((t - S.ab) / (tP - S.ab)); ma.g.visible = s === 0; ma.g.position.set(misch(1.05, 1.8, u), 0, misch(-0.6, -5.0, u)); p.g.visible = li.g.visible = s === 1; p.g.position.set(0.16, 0, 1.2); li.g.position.set(-0.27, 1.02, 1.62); li.g.rotation.set(-0.08, 0.16, 0.04 * W(t, 2)); li.n(weich(t1 - 0.1, t1 + 0.1, t) + weich(tK - 0.1, tK + 0.1, t) + weich(t3 - 0.1, t3 + 0.1, t)); o.scene.updateMatrixWorld();
    if (s === 0) ma.zeige({ haltung: 'geht', hinten: u > 0.28, richtung: 0.35, laufphase: u * 4.6, gesicht: F.platt, hand: u > 0.28 ? undefined : { r: h([0.5, 1.5 + 0.08 * W(t, 14)], 'offen', { ellbogen: -1 }) } }, cam, t);
    const n = (t > t1 - 0.1) + (t > tK - 0.1) + (t > t3 - 0.1), st = [t1, tK, t3].reduce((q, x) => q + stoss(t, x, 0.3, 7), 0);
    if (s === 1) p.zeige({ haltung: 'steht', richtung: n === 3 ? 0 : -0.15, schaut: n === 3 && t > t3 + 0.2 ? cam : undefined, blick: [[-0.9, 0], [-0.9, 0.1], [0.1, 0.1], [0.9, 0.1]][n], hand: { l: h(li.g.localToWorld(new V([-0.1, -0.06, 0.03, 0.12][n], -0.19 + 0.03 * st, 0.06)), 'faust', { ellbogen: -1 }), r: h(li.g.localToWorld(new V(0.21, -0.22, 0.03)), 'faust', { ellbogen: 1 }) }, haelt: { l: { was: 'stift', winkel: 0.4 } }, gesicht: n === 3 ? F.stolz : { augen: 'offen', brauen: 'skeptisch', mund: 'schief' }, kopfneig: 0.08 * st }, cam, t);
    mi.zeige({ hand: { l: h([-0.14, 0.5], 'faust'), r: h([0.14, 0.5], 'faust') }, gesicht: F.stumm }, cam, t); ol.zeige({ hand: { l: h([-0.14, 0.5], 'faust'), r: h([0.14, 0.5], 'faust') }, gesicht: F.stumm }, cam, t);
  } };
} });
const koepfe = (plan) => ({ id: 'koepfe', ab: plan.an('Einer davon') - 0.06, bau(R, plan, S) {
  const c = H.innen(R, { fahrt: false }), { o, mi, ol, hu } = c, cam = new Kamera(47), tH = plan.an('Hund') - 0.3;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[-9, [[S.ab, [-0.1, 1.3, 1.35], [0, 0.96, -1.4], 48], [tH, [0, 1.25, 1.0], [0, 0.97, -1.4], 48]]], [tH, [[tH, [0.06, 1.12, 0.05], [0, 0.98, -1.2], 47], [S.bis, [0.0, 1.08, -0.15], [0, 0.98, -1.2], 47]]]], t);
    c.stell(t, { eng: false, sitze: false, jacke: false }); c.weg(c.p, c.m); c.sc.visible = false; const g = weich(tH - 0.1, tH + 0.25, t); hu.g.position.y += 0.03 + 0.05 * Math.abs(W(t, 9)) * (1 - g); hu.g.position.z += 0.18 * g;
    mi.zeige({ blick: [0.9, 0], richtung: 0.25, hand: c.ruh, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'zu' } }, cam, t); ol.zeige({ blick: [-0.9, 0], richtung: -0.25, hand: c.ruh, gesicht: F.stumm, vorne: H.backen(0.5, t) }, cam, t); hu.zeige(t, { gier: 0.1 * W(t, 3), neig: 0.16 * W(t, 2.6), nick: 0.05 });
  } };
} });
// ---------- 4: von hinten sieht die Jacke aus wie Mama ----------
const ruecken = (plan) => ({ id: 'ruecken', ab: plan.an('Jetzt sitzt') - 0.06, bau(R, plan, S) {
  const c = H.hinten(R), { o, p } = c, cam = new Kamera(48);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[-9, [[S.ab, [-0.15, 1.45, 3.1], [0, 1.1, -0.4], 48], [S.bis, [0.1, 1.42, 2.7], [0.06, 1.1, -0.4], 48]]]], t, { wackeln: 0.01 }); c.stell(t); for (const k of [c.m, c.mi, c.ol]) k.g.visible = false; o.scene.updateMatrixWorld();
    p.zeige({ haltung: 'steht', hinten: true, richtung: 0.25, hand: { l: { ziel: new V(-0.7, 0.92, -0.9), vor: false }, r: { ziel: new V(-0.34, 0.92, -0.9), vor: false } }, kopfneig: 0.05 * W(t, 4) }, cam, t);
  } };
} });
export const teil1 = (plan) => [heck(plan), aussen(plan), spiel(plan), pause(plan), koepfe(plan), ruecken(plan)];
