// Folge "qrfalle", Teil 1: Aufkleber (1, 2), Lena (3, 4), Mittag (5), Code (6, 7)
import * as H from './qrfalle_hilfe.js';
import { V, THREE, GH, AX, AZ, CODE, TAG, GAUNER, LENA, SCHLANGE, klemm, weich, stoss, misch, effekt, schnitte, Figur, Kamera, redet, mische } from './qrfalle_hilfe.js';
const haende = (hd, sicht, P, cam, t) => { hd.g.visible = !!sicht; if (sicht) hd.zeige(P, cam, t); };
const SCHRITT = 1.9;

// ---------- 1, 2 ----------
const tat = (plan) => ({ id: 'tat', ab: 0, bau(R, plan, S) {
  const o = H.platz(R), cam = new Kamera(44), g = new Figur(GAUNER, { licht: TAG }); o.scene.add(g.g);
  const tK = plan.an('Aufkleber'), tP = plan.an('Parkautomaten'), tH = plan.an('Und holt') - 0.1, tE = plan.an('Euro'), TE = S.bis;
  const regen = effekt.geldregen({ ort: [AX + 0.4, GH, AZ - 0.6], breite: 4.4, tiefe: 2.6, hoehe: 4.4, t0: tH + 0.25, t1: TE + 1, n: 240, sorte: H.euro() }), gl = effekt.glanz({ ort: () => g.kopfpunkt().add(new V(-0.16, 0.06, -0.35)).toArray(), t0: tP + 0.45, dauer: 0.7, groesse: 0.34 }), st = effekt.staub({ ort: [CODE.x, CODE.y, CODE.z - 0.1], t0: tP + 0.12, dauer: 0.5, groesse: 0.35, n: 8 }); o.scene.add(regen.g, gl.g, st.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [0, [[0, [1.86, 1.5, 3.35], [1.98, 1.36, 7], 42], [tH, [1.92, 1.48, 3.75], [2.0, 1.38, 7], 42]], { schlag: 0.25 * stoss(t, tP + 0.12, 0.25, 9) }],
      [tH, [[tH, [1.5, 0.72, 2.0], [1.66, 1.3, 7], 50], [TE, [1.6, 0.72, 2.7], [1.6, 1.34, 7], 50]]]], t);
    const auf = weich(0.05, tK + 0.25, t), los = 0.42 * (1 - auf); o.kleber.zeige(los, { ecke: -1, flatter: (1 - auf) * (0.5 + 0.5 * Math.sin(t * 9)) });
    const schlag = weich(tP - 0.12, tP + 0.12, t) * (1 - weich(tP + 0.35, tP + 0.7, t)), hol = weich(tP - 0.35, tP - 0.14, t) * (1 - weich(tP - 0.12, tP + 0.1, t));
    const wisch = o.kleber.g.localToWorld(new V(misch(0.12, -0.06, auf), misch(0.14, -0.1, auf) + 0.02 * Math.sin(t * 14) * (1 - auf), 0.05)), hand = wisch.add(new V(0.3 * hol, 0.1 * hol, -0.25 * hol));
    g.g.position.set(2.28, GH, 6.45); const lacht = i === 1 ? 0.5 + 0.5 * Math.sin(t * 15) : 0;
    g.zeige(i === 0 ? { haltung: 'steht', hand: { r: { ziel: hand, vor: true, form: 'offen', zeig: 0.5 } }, arme: { l: 'inhueften' }, schaut: t < tK - 0.15 ? new V(AX + 0.25, 1.35, 4.2) : cam, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, neigung: 0.1 * (1 - auf) + 0.05 * schlag, kopfneig: 0.07 * Math.sin(t * 2.6), stoss: -0.12 * schlag } : { haltung: 'haendereiben', schaut: t < tE ? cam : new V(AX + 1, 4, 4), brille: 'auf', gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, versatz: [0, 0.02 * lacht], stoss: 0.07 * lacht, kopfneig: 0.1 * Math.sin(t * 5) }, cam, t);
    regen.zeige(t, cam); gl.zeige(t, cam); st.zeige(t, cam); o.zeige(t, cam);
  } };
} });

// ---------- 3, 4 ----------
const morgen = (plan) => ({ id: 'morgen', ab: plan.an('Morgens') - 0.1, bau(R, plan, S) {
  const o = H.platz(R), cam = new Kamera(44), l = new Figur(LENA, { licht: TAG }), T = H.schirm(), ph = H.handy(o.W, T, 0x8a5ab0), hd = new H.IchHaende({ licht: TAG }); o.scene.add(l.g, ph, hd.g); o.kleber.zeige(0);
  const t0 = S.ab, tC = plan.an('Code scannen'), tN = plan.an('Kartennummer') - 0.1, tZ = plan.an('zwei Euro'), tF = plan.an('Fertig'), TE = S.bis, an = tC - 0.25;
  const blitz = effekt.glanz({ ort: [CODE.x, CODE.y, CODE.z - 0.15], t0: plan.an('scannen') + 0.12, dauer: 0.5, groesse: 0.5 }), staub = effekt.staub({ ort: [2.3, GH, 6.3], t0: an - 0.3, dauer: 0.8, groesse: 0.7, n: 12 }); o.scene.add(blitz.g, staub.g);
  const P = new V(2.5, 1.5, 5.6);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [3.2, 1.35, 1.9], [3.3, 1.05, 7], 46], [an, [2.3, 1.35, 2.6], [2.15, 1.15, 7], 46], [tN, [2.1, 1.4, 3.0], [2.08, 1.22, 7], 46]]],
      [tN, [[tN, [P.x + 0.01, P.y + 0.03, P.z - 1.06], [P.x, P.y - 0.035, P.z], 42], [TE, [P.x, P.y + 0.02, P.z - 0.9], [P.x, P.y - 0.035, P.z], 42]]]], t);
    const u = klemm((t - t0) / (an - t0)), x = misch(4.7, 2.32, 1 - (1 - u) ** 1.5), lauf = u < 1, zeig = weich(tC - 0.1, tC + 0.25, t); l.g.position.set(x, GH, misch(6.3, 7.05, weich(3.0, 4.2, x)));
    const schnur = (c, Sx) => { const f = Sx.fl; c.save(); c.strokeStyle = '#ffffff'; c.lineCap = 'round'; for (const [q, w] of [[0.1, '#17131c'], [0.055, '#ffffff']]) { c.lineWidth = q; c.strokeStyle = w; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(f[0], -f[1] - 0.16); c.quadraticCurveTo(f[0] + s * 0.25, -f[1] - 0.4 + 0.1 * Math.sin(t * 13 + s), f[0] + s * 0.5, -f[1] + 0.02 - 0.12 * Math.abs(Math.sin(t * 11 + s))); c.stroke(); } } c.restore(); };
    l.zeige({ sichtbar: i === 0, haltung: lauf ? 'rennt' : 'steht', richtung: lauf ? 1 : 0.35, laufphase: (4.7 - x) / SCHRITT, neigung: lauf ? 0.12 : 0.06 * zeig - 0.16 * stoss(t, an, 0.5, 3), haelt: { l: 'becher', r: H.handyHand('rueck', { farbe: '#8a5ab0' }) }, hand: lauf ? { l: [-0.42, 1.05 + 0.04 * Math.sin(t * 16)] } : { l: [-0.44, 1.02], r: { ziel: new V(CODE.x + 0.42, CODE.y + 0.12, CODE.z - 0.3).lerp(new V(2.0, 0.95, 6.1), 1 - zeig), vor: true } }, schaut: lauf ? undefined : CODE, gesicht: { augen: 'weit', brauen: 'hoch', mund: lauf ? 'offen' : 'o' }, schweiss: 0.7, wind: lauf ? -0.8 : -0.2, vorne: schnur, kopfneig: 0.05 * Math.sin(t * 7) }, cam, t);
    ph.visible = i === 1; if (i === 1) {
      const k = klemm((t - tN - 0.15) / (tZ - tN - 0.25)), dr = weich(tF - 0.35, tF - 0.12, t) * (1 - weich(tF - 0.1, tF + 0.1, t)); ph.position.copy(P).add(new V(0, 0.004 * Math.sin(t * 2.4), 0)); ph.rotation.set(0.03, Math.PI + 0.03 * Math.sin(t * 1.5), 0.015 * Math.sin(t * 1.9)); ph.updateMatrixWorld(true); H.seite(T.image.getContext('2d'), { nr: Math.floor(k * 16.01), fertig: klemm((t - tF + 0.08) / 0.35), druck: dr, t }); T.needsUpdate = true;
      const tipp = Math.abs(Math.sin(k * 16 * Math.PI)) * (k < 1 ? 1 : 0), ruht = weich(tZ - 0.3, tZ, t), ziel = ph.localToWorld(new V(misch(0.07 + 0.02 * Math.sin(t * 7), misch(0.13, 0.08, dr), ruht), misch(-0.02 - 0.02 * tipp, misch(-0.235, -0.15, dr), ruht), 0.02)), weg = weich(tF + 0.1, tF + 0.45, t);
      haende(hd, true, { l: { ziel: ph.localToWorld(new V(-0.17, -0.2, 0.0)), von: [-0.95, -1.35], form: 'faust' }, r: { ziel: ziel.add(new V(-0.3 * weg, -0.35 * weg, 0)), form: 'finger', zeig: 1.9, von: [0.95, -1.3] } }, cam, t);
    } else haende(hd, false);
    blitz.zeige(t, cam); staub.zeige(t, cam); o.zeige(t, cam);
  } };
} });

// ---------- 5 ----------
const mittag = (plan) => ({ id: 'mittag', ab: plan.an('Mittags') - 0.1, bau(R, plan, S) {
  const o = H.platz(R, 'mittag', { nachbarn: false }), cam = new Kamera(44), l = new Figur(LENA, { licht: TAG }), B = o.punkte.wartende[1]; l.g.position.set(B.x, GH, 6.86); o.scene.add(l.g);
  const t0 = S.ab, tF = plan.an('fehlen'), TE = S.bis, sch = effekt.schweiss({ ort: () => l.kopfpunkt().toArray(), t0: tF + 0.1, art: 'spritz' }); o.scene.add(sch.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    schnitte(cam, [[t0, [[t0, [B.x + 0.1, 1.45, 4.1], [B.x + 0.02, 1.16, 7], 42], [TE, [B.x + 0.0, 1.4, 4.55], [B.x - 0.06, 1.2, 7], 42]], { schlag: 0.5 * stoss(t, tF + 0.05, 0.3, 9) }]], t);
    const zu = weich(tF - 0.15, tF + 0.12, t), zi = zu * Math.sin(t * 34);
    l.zeige({ haltung: 'sitzt', sitzhoehe: 0.48, haelt: { l: (c, z) => { const F = z.farbe || ((h) => h); for (const [y, f] of [[-7, '#d9953f'], [-3.4, '#7ccf62'], [-1.4, '#ff6f5a'], [0.6, '#d9953f']]) { c.beginPath(); c.roundRect(-9, y, 18, f === '#d9953f' ? 4 : 2.2, 1.5); c.lineWidth = 1.6; c.strokeStyle = F('#17131c'); c.stroke(); c.fillStyle = F(f); c.fill(); } }, r: H.handyHand(zu > 0.35 ? 'minus' : 'rueck', { gross: misch(1.3, 2.3, zu), farbe: '#8a5ab0', t }) }, hand: { l: [-0.42, misch(0.98, 0.8, zu)], r: { ziel: [0.36 + 0.006 * zi, misch(0.86, 1.02, zu) + 0.006 * zi], vor: true } }, schaut: t < tF - 0.1 ? [B.x - 0.5, 1, 6] : cam, gesicht: zu > 0.5 ? { augen: 'weit', brauen: 'traurig', mund: 'schrei' } : { augen: 'offen', brauen: 'normal', mund: 'laecheln' }, versatz: [0, 0.1 * Math.sin(Math.PI * klemm((t - tF) / 0.3))], stoss: 0.25 * stoss(t, tF, 0.4, 6), kopfneig: 0.04 * Math.sin(t * 20) * zu, sprechen: 0 }, cam, t);
    sch.zeige(t, cam); o.zeige(t, cam);
  } };
} });

// ---------- 6, 7 ----------
const falle = (plan) => ({ id: 'falle', ab: plan.an('Denn der') - 0.1, bau(R, plan, S) {
  const o = H.platz(R), cam = new Kamera(44), T = H.schirm(), ph = H.handy(o.W, T, 0x2f8f5a), hd = new H.IchHaende({ licht: TAG }), P = new V(1.0, 1.42, 5.7); o.scene.add(ph, hd.g);
  const t0 = S.ab, tD = plan.an('darunter'), tO = plan.an('Der obere') - 0.1, tF = plan.an('falsche'), TE = S.bis, laub = effekt.laub ? effekt.scheine({ ort: [AX, 1.4, 6.2], breite: 3, hoehe: 2.2, tiefe: 1, n: 14, wind: [1.6, 0, 0], sorte: 'laub' }) : null; if (laub) o.scene.add(laub.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [CODE.x + 0.12, CODE.y + 0.05, CODE.z - 1.0], [CODE.x, CODE.y - 0.04, CODE.z], 42], [tO, [CODE.x - 0.16, CODE.y - 0.02, CODE.z - 0.8], [CODE.x - 0.01, CODE.y - 0.06, CODE.z], 42]]],
      [tO, [[tO, [P.x, P.y + 0.02, P.z - 1.1], [P.x, P.y - 0.03, P.z], 42], [tF - 0.1, [P.x, P.y + 0.03, P.z - 1.0], [P.x, P.y - 0.02, P.z], 42], [TE, [P.x, P.y + 0.07, P.z - 0.72], [P.x, P.y + 0.06, P.z], 42]], { schlag: 0.4 * stoss(t, tF + 0.1, 0.3, 9) }]], t);
    const q = weich(t0 + 0.3, tD + 0.1, t); o.kleber.zeige(0.72 * q + (q > 0.02 ? 0.03 * Math.sin(t * 8) : 0), { ecke: 1, r: 0.05, flatter: 0.5 + 0.5 * Math.sin(t * 11) });
    ph.visible = i === 1; if (i === 1) { ph.position.copy(P).add(new V(0, 0.004 * Math.sin(t * 2.2), 0)); ph.rotation.set(0.03, Math.PI + 0.04 * Math.sin(t * 1.3), 0.02 * Math.sin(t * 1.8)); ph.updateMatrixWorld(true); H.seite(T.image.getContext('2d'), { nr: 9, boese: klemm((t - tF + 0.1) / 0.55), t }); T.needsUpdate = true; }
    haende(hd, i === 1, { l: { ziel: ph.localToWorld(new V(-0.17, -0.2, 0)), von: [-0.95, -1.35], form: 'faust' }, r: { ziel: ph.localToWorld(new V(0.17, -0.19, 0)), von: [0.95, -1.35], form: 'faust' } }, cam, t);
    if (laub) laub.zeige(t, cam); o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [tat(plan), morgen(plan), mittag(plan), falle(plan)];
