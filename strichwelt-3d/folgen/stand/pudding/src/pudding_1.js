// Folge "pudding", Teil 1: Opa kippt, Rico rast, die harte Schwelle
import { Kamera } from './folge.js';
import { anAuto } from './fahrten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { imWagen } from './helfer.js';
import { Figur, redet } from './figur.js';
import * as H from './pudding_hilfe.js';
import { V, THREE, X0, OPA, ERNA, RICO, klemm, weich, stoss, misch, effekt, requisite, schnitte, licht, W3 } from './pudding_hilfe.js';
export const BLAU = 0x2456d8, wagen = (o = {}) => new Fahrzeug('sport', { farbe: BLAU, schild: 'RICO 80', glasSeite: 0.45, glasFront: 0.45, ...o });
const { Ding } = await import('./aussen_basis.js');

// ---------- 1: Opa kippt Pudding auf die Strasse ----------
const kippen = (plan) => ({ id: 'kippen', ab: 0, bau(R, plan, S) {
  const o = H.welt(R, 'tag'), li = licht(o, 'tag'), cam = new Kamera(44), opa = new Figur(OPA, { licht: li }), M = new H.Matte(o), e = H.eimer(o.W), st = new H.Strahl(); o.scene.add(opa.g, M.g, e, st.g);
  const e2 = H.eimer(o.W, 0xd8452e), e3 = H.eimer(o.W, 0x3f9a58); e2.position.set(X0 - 2.1, 0, 1.55); e3.position.set(X0 - 1.75, 0, 2.15); o.scene.add(e2, e3);
  const tS = plan.an('Straße') - 0.1, tM = plan.an('Mit') - 0.2, tA = plan.an('Absicht'), zz = 0.2, K1 = H.klecks(o, { ort: [X0 - 0.3, 0.2, zz], t0: 0.32, n: 14, seed: 2, tempo: 1.1, hoch: 1.6 }), K2 = H.klecks(o, { ort: [X0 - 0.3, 0.2, zz], t0: tS + 0.1, n: 18, seed: 9, tempo: 1.3, hoch: 2 });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[0, [X0 + 1.9, 0.75, -2.7], [X0 - 1.0, 1.02, 0.25], 44], [tS, [X0 + 1.35, 0.9, -1.95], [X0 - 0.95, 1.08, 0.25], 44]]],
      [tS, [[tS, [X0 + 1.5, 1.25, 1.55], [X0 - 0.35, 0.2, 0.15], 42], [tM, [X0 + 1.1, 0.75, 1.2], [X0 - 0.3, 0.22, 0.15], 42]]],
      [tM, [[tM, [X0 + 0.35, 1.15, -1.75], [X0 - 1.15, 1.18, 0.25], 42], [S.bis, [X0 - 0.05, 1.25, -1.15], [X0 - 1.18, 1.3, 0.25], 42]]]], t);
    // Eimer: kippt gleich zu Beginn weiter, Strahl laeuft bis kurz vor "Mit"
    const k = 1.75 + 0.35 * weich(0, 0.5, t) + 0.06 * Math.sin(t * 5), ab = weich(tM - 0.1, tM + 0.35, t), a = k * (1 - ab * 0.72), schw = 0.03 * Math.sin(t * 3.1);
    opa.g.position.set(X0 - 1.42, 0, 0.3); e.position.set(X0 - 0.86 - 0.12 * ab, 0.9 + schw - 0.12 * ab, 0.12); e.rotation.set(0, 0, -a); e.updateMatrixWorld(true); e.userData.inhalt.visible = t < 2.2;
    const rand = e.localToWorld(new V(0.15, 0.3, 0)), bod = new V(X0 - 0.3, 0.24, zz); st.zeige(rand, bod, 0.35 + t * 3.2, t, 1 - weich(tM - 0.35, tM - 0.02, t));
    const v = 0.3 + 0.55 * klemm(t / 3.4), auf = 1 - weich(tM - 0.1, tM + 0.4, t); M.zeige({ voll: v, wackel: 2.2 * auf + 0.4, berg: [{ x: 0.62 - 0.0, z: zz, r: 0.42 + 0.06 * Math.sin(t * 4), h: 0.13 * auf * klemm(t * 4 + 0.4), ring: 0.05 * auf, w: 1.3 + 0.5 * Math.sin(t * 6) }].map((b) => ({ ...b, x: -0.3 })) }, t);
    K1(t); K2(t);
    const hl = e.localToWorld(new V(-0.17 + 0.05 * ab, 0.1, 0.0)), hr = e.localToWorld(new V(0.03, -0.02, 0)); const red = 0, blin = t > tA + 0.15 && t < tA + 0.5;
    opa.zeige({ haltung: 'steht', beine: 'breit', nach: 0, neigung: 0.13 * (1 - ab), schaut: i === 2 || t < 0.9 ? cam : bod, hand: { l: { ziel: hl, vor: true, form: 'faust' }, r: { ziel: hr, vor: true, form: 'offen' } }, gesicht: blin ? { augenL: 'gekniffen', augen: 'offen', brauen: 'frech', mund: 'grinsen' } : i === 2 ? { augen: 'offen', brauen: 'frech', mund: 'grinsen' } : { augen: 'weit', brauen: 'frech', mund: 'grinsen' }, blick: i === 2 ? [0, 0.15] : undefined, kopfneig: 0.08 * Math.sin(t * 2.2) - 0.1 * weich(tA, tA + 0.2, t), stoss: 0.3 * stoss(t, 0.05, 0.6, 3) + 0.25 * stoss(t, tM, 0.5, 3) }, cam, t);
    o.zeige(t, cam);
  } };
} });

// ---------- 2: Rico rast ----------
const raser = (plan) => ({ id: 'raser', ab: plan.an('Denn') - 0.08, bau(R, plan, S) {
  const o = H.welt(R, 'tag'), P = o.punkte, li = licht(o, 'tag'), cam = new Kamera(48), a = wagen(), rico = imWagen(a, RICO, 'fahrer', { licht: li, kopf: 0.84 }), opa = new Figur(OPA, { licht: li }), A = H.anzeige(o); o.scene.add(a.g, opa.g, A.g); A.g.position.set(X0 - 16, 0.05, 5.0); A.g.rotation.y = -Math.PI / 2 - 0.25;
  const tR = plan.an('Rico') - 0.12, tA = plan.an('Achtzig') - 0.12, tB = plan.an('Der Briefkasten') - 0.1, tW = plan.an('Weg'), tG = plan.an('Der Gartenzwerg') - 0.12, tG2 = plan.an('Auch weg'), Vv = 22, BK = P.briefkaesten[4], bx = BK.gruppe.position.x, bz = BK.gruppe.position.z, GX = bx + 2.6;
  const zw = requisite('gartenzwerg', { gesicht: 'froh' }); zw.scale.setScalar(1.5); zw.position.set(GX, 0.07, 5.1); zw.rotation.y = Math.PI + 0.35; o.scene.add(zw); const ZW = new Ding(zw, { boden: 0.12 });
  const AX = X0 - 16, xv = (t) => t < tR ? 6.5 + 26 * (t - (tR - 0.18)) : t < tA ? -30 + Vv * (t - tR) : t < tB ? AX + Vv * (t - (plan.an('Achtzig') + 0.62)) : t < tG ? bx - 2.35 + Vv * (t - tW) : GX - 2.35 + Vv * (t - tG2);
  const holz = effekt.splitter({ ort: [bx, 1.05, bz], t0: tW, n: 40, v: [9, 3, 0.5], farben: ['#f6f6f2', '#b9773e', '#d8102a'] }), st1 = effekt.staub({ ort: [bx, 0.1, bz], t0: tW, n: 18, richtung: [1, 0.2, 0], groesse: 1.3 }), st2 = effekt.staub({ ort: [GX, 0.1, 5.1], t0: tG2, n: 18, richtung: [1, 0.2, 0], groesse: 1.2 }), gras = effekt.splitter({ ort: [GX - 0.2, 0.15, 5.0], t0: tG2, n: 34, v: [7, 3.4, 0], farben: ['#5fa83a', '#7ac04a', '#6b4a2e'] }), qu = effekt.reifenqualm({ quelle: [(t) => [xv(t) - 1.4, 0, a.g.position.z + 0.8], (t) => [xv(t) - 1.4, 0, a.g.position.z - 0.8]], t0: S.ab - 2, t1: S.bis, art: 'zart', groesse: 1.2 }), br = effekt.papier?.({}) || null; for (const e of [holz, st1, st2, gras, qu]) o.scene.add(e.g);
  const brief = Array.from({ length: 7 }, (_, i) => { const q = H.mesh(new THREE.BoxGeometry(0.2, 0.012, 0.13), H.mat(i % 3 ? 0xfdfcf6 : 0xf4c8a0), { oid: H.newId() }); o.scene.add(q); return q; });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xv(t), rasen = t >= tB, z = rasen ? 3.95 : 2; a.g.position.set(x, 0, z); a.g.rotation.y = 0; const holp = rasen ? 1 : 0;
    const nahT = { p: [x, 0, z], r: 0 }; let i;
    if (t >= tR && t < tA) { i = 1; anAuto(cam, nahT, [[tR, [3.0, 1.12, -1.55], [-0.1, 0.8, -0.3], 38], [tA, [2.25, 1.14, -1.2], [-0.1, 0.84, -0.34], 38]], t, { wackeln: 0.012 }); }
    else i = schnitte(cam, [[0, [[S.ab, [8.6, 0.42, -0.35], [0, 0.95, 1.6], 50], [tR, [9.0, 0.36, -0.1], [0.6, 0.85, 2.0], 50]]],
      [tA, [[tA, [AX - 3.9, 1.35, 1.7], [AX, 2.28, 4.8], 47], [tB, [AX - 3.0, 1.5, 2.6], [AX, 2.3, 4.95], 47]]],
      [tB, [[tB, [bx + 4.6, 0.75, 7.1], [bx - 0.6, 1.0, 4.5], 48], [tG, [bx + 5.6, 0.62, 6.9], [bx + 0.2, 1.12, 4.7], 48]], { schlag: 1.2 * stoss(t, tW, 0.5, 9) }],
      [tG, [[tG, [bx + 8.7, 0.5, 5.75], [bx + 2.0, 0.92, 5.6], 42], [S.bis, [bx + 8.1, 0.62, 5.8], [bx + 1.8, 1.06, 5.85], 42]], { schlag: 1.2 * stoss(t, tG2, 0.5, 9) }]], t);
    a.zeige({ strecke: x, zittern: 1, nick: 0.012 * Math.sin(t * 19) + (rasen ? 0.02 * Math.sin(t * 31) : 0), roll: rasen ? -0.03 + 0.02 * Math.sin(t * 23) : 0, federn: 0.012 * Math.sin(t * 27) * (1 + holp), fensterFL: 1, licht: 1, dellen: { bug: 0.0 } }, t);
    rico.zeige({ gesicht: i === 1 ? { augen: t > tR + 0.65 ? 'strahlend' : 'offen', brauen: 'frech', mund: t > tR + 0.65 ? 'offen' : 'grinsen' } : 'freude', wind: -1, brille: 'hoch', schaut: i === 1 && t > tR + 0.35 ? cam : undefined, kopfneig: 0.07 * Math.sin(t * 9), stoss: 0.12 * Math.sin(t * 17), ...(i === 1 ? {} : {}) }, cam, t);
    A.zeige(t > plan.an('Achtzig') - 0.02 && t < tB, t); BK.flug(t - tW, [13, 5.2, -1.2], [3, 5, 9]); ZW.flug(t - tG2, [6.6, 4.9, 0.42], [2, 3, 8]);
    if (BK.pfosten) BK.pfosten.rotation.z = -1.1 * weich(tW, tW + 0.12, t) + 0.1 * stoss(t, tW, 0.6, 5);
    brief.forEach((q, k) => { const s = t - tW; q.visible = s > 0; const w = H.wurf(s, 1.1, [6 + k * 1.1, 3.2 + (k % 3), (k % 4 - 1.5) * 1.1], { boden: 0.06, g: 4.5, prall: 0, reib: 0.2 }); q.position.set(bx + w.x, w.y, bz + w.z); q.rotation.set(w.liegt ? 0 : s * (4 + k), k + s * 2, w.liegt ? 0 : s * (7 - k)); });
    // Opa im Vorgarten: Wind reisst ihn mit, dann wuetend
    const wi = t > tG ? t - tG2 : t - tW, wd = wi > -0.02 ? Math.exp(-klemm(wi, 0, 9) * 1.6) : 0, ox = t > tG ? bx + 1.1 : bx - 2.6; opa.g.position.set(ox, 0.06, t > tG ? 7.0 : 9.4);
    opa.zeige({ sichtbar: t > tB, haltung: wi < 0 ? 'steht' : wi < 1.0 && t < tG ? 'haendehoch' : wi < 0.55 ? 'haendehoch' : 'steht', arme: wi > 0.55 && t > tG ? { l: 'haeltauf', r: 'haeltauf' } : undefined, wind: wd, neigung: 0.28 * wd, schaut: a.g, gesicht: wi < 0 ? { augen: 'weit', brauen: 'traurig', mund: 'klein' } : wi < 0.8 ? 'schreck' : { augen: 'wuetend', brauen: 'wuetend', mund: 'zaehne' }, brille: 'nase', stoss: 0.5 * stoss(wi, 0, 0.6, 3), kopfneig: 0.05 * Math.sin(t * 4) }, cam, t);
    for (const e of [holz, st1, st2, gras, qu]) e.zeige(t, cam); qu.g.visible = t < tB; o.zeige(t, cam);
  } };
} });

// ---------- 3: harte Schwelle, Rico faehrt drum herum, Erna faehrt drauf ----------
const umweg = (plan) => ({ id: 'umweg', ab: plan.an('Eine harte') - 0.08, bau(R, plan, S) {
  const o = H.welt(R, 'tag'), P = o.punkte, li = licht(o, 'tag'), cam = new Kamera(48), a = wagen(), rico = imWagen(a, RICO, 'fahrer', { licht: li, kopf: 0.84 }), opa = new Figur(OPA, { licht: li }), erna = new Figur(ERNA, { licht: li }), mo = H.mobil(o.W), to = H.torte(); o.scene.add(a.g, opa.g, erna.g, mo.g, to); P.schwellen[3].hoch(1, X0);
  const tS = plan.an('Schwelle'), tR = plan.an('Rico', 2) - 0.12, tU = plan.an('drum'), tO = plan.an('Oma') - 0.1, tN = plan.an('nicht', 1), tT = plan.an('Und ihre') - 0.1, tK = plan.an('Torte') + 0.12, tH = tN + 0.12, HM = 0.92;
  const tN2 = plan.an('drum') - 0.02; const vv = 8, xr = (t) => X0 + 1.5 + vv * (t - (plan.an('Rasen') + 0.12)), zr = (x) => 2 + 6.1 * Math.exp(-(((x - X0) / 6.6) ** 4)), xe = (t) => { const v = 1.9, x = X0 - HM - 0.52 + v * (t - tH); return t < tH ? x : X0 - HM - 0.52 + 0.1 * (1 - Math.exp(-(t - tH) * 9)) - 0.12 * weich(tH + 0.2, tH + 0.7, t); };
  const B = Array.from({ length: 40 }, (_, k) => { const x = X0 - 12 + k * 0.62; return [x, zr(x)]; }), sp = effekt.bremsspur({ bahn: B, spur: 1.6, breite: 0.22, t0: tR, fort: (t) => klemm((xr(t) - 1.4 - B[0][0]) / (B[39][0] - B[0][0])) }), gr = [0, 0.18, 0.36, 0.54].map((d, k) => effekt.splitter({ ort: [X0 - 4 + k * 2.6, 0.12, zr(X0 - 4 + k * 2.6)], t0: plan.an('Rasen') - 0.78 + d * 1.8, n: 30, v: [4, 3.2, 1], farben: ['#5fa83a', '#7ac04a', '#6b4a2e'], seed: k + 3 })), stb = effekt.staub({ ort: [X0 - HM, 0.1, 1.3], t0: tH, n: 12, groesse: 0.6 }); for (const e of [sp, ...gr, stb]) o.scene.add(e.g);
  const KL = H.klecks(o, { ort: [X0 - 1.35, 1.45, 1.2], t0: tK, farbe: 0xfffaf0, tempo: 1.6, hoch: 1.6, r: 0.014, seed: 6, n: 34 });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = xr(t), z = zr(x), dz = (zr(x + 0.3) - zr(x - 0.3)) / 0.6, oben = t >= tR && t < tO; a.g.visible = oben; a.g.position.set(x, z > 4.2 ? 0.05 : 0, z); a.g.rotation.y = -Math.atan(dz);
    const nahR = t >= tR && t < tN2; if (nahR) anAuto(cam, { p: [x, 0, z], r: a.g.rotation.y }, [[tR, [2.1, 1.12, -0.7], [-0.1, 0.84, -0.32], 38], [tN2, [2.0, 1.1, -1.25], [-0.1, 0.86, -0.34], 38]], t, { wackeln: 0.012 });
    else schnitte(cam, [[0, [[S.ab, [X0 - 2.4, 0.36, -0.4], [X0 + 0.5, 0.86, 3.6], 48], [tR, [X0 - 1.7, 0.42, 0.3], [X0 + 0.45, 0.92, 3.7], 48]], { schlag: 0 }],
      [tN2, [[tN2, [X0 - 4.0, 8.6, -5.4], [X0 - 5.6, 0.3, 3.4], 50], [tO, [X0 + 0.5, 9.4, -6.2], [X0 + 3.4, 0.3, 5.2], 50]]],
      [tO, [[tO, [X0 + 2.0, 0.55, -1.7], [X0 - 1.35, 0.82, 1.25], 47], [tT, [X0 + 1.55, 0.6, -1.3], [X0 - 1.25, 0.86, 1.25], 47]], { schlag: 1.0 * stoss(t, tH, 0.5, 8) }],
      [tT, [[tT, [X0 + 0.55, 1.35, -0.75], [X0 - 1.5, 1.22, 1.22], 42], [S.bis, [X0 + 0.15, 1.35, -0.4], [X0 - 1.55, 1.25, 1.22], 42]]]], t);
    a.zeige({ strecke: x, lenk: 0.35 * dz, roll: 0.07 * dz, nick: 0.01 * Math.sin(t * 20), federn: z > 4.2 ? 0.03 * Math.sin(t * 34) : 0, licht: 1, fensterFL: 1, zittern: 1 }, t); if (oben) rico.zeige({ gesicht: nahR ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : 'freude', wind: -1, brille: 'hoch', lenk: nahR ? 0.9 * weich(tR + 0.45, tN2, t) : 0, kopfneig: nahR ? -0.14 * weich(tR + 0.45, tN2, t) : 0, schaut: nahR && t < tR + 0.55 ? cam : undefined }, cam, t);
    // Opa: klopft stolz auf die Schwelle, springt dann zur Seite
    const stolz = t < tR, sp2 = t - (plan.an('Rasen') - 0.45); opa.g.position.set(stolz ? X0 + 0.75 : X0 + 1.2 + 1.6 * weich(0, 0.35, sp2), stolz ? 0 : 0.06, stolz ? 3.6 : 8.3 + 1.9 * weich(0, 0.35, sp2));
    const tr = stolz ? Math.max(0, Math.sin((t - tS + 0.12) * 11)) * (t > tS - 0.15 && t < tS + 0.75 ? 1 : 0) : 0;
    opa.zeige({ sichtbar: t < tO, haltung: stolz ? 'inhueften' : sp2 > 0 ? 'haendehoch' : 'inhueften', beine: !stolz && sp2 > 0 && sp2 < 0.5 ? 'springt' : 'steht', versatz: [0, !stolz && sp2 > 0 ? 0.5 * Math.sin(Math.PI * klemm(sp2 / 0.45)) : 0], fuss: tr > 0.02 ? { l: [-0.34, 0.06 + 0.16 * tr] } : undefined, schaut: stolz ? (t < tS + 0.6 ? new V(X0, 0, 2.6) : cam) : a.g, gesicht: stolz ? 'zufrieden' : 'schreck', stoss: 0.12 * tr }, cam, t);
    // Erna
    const mx = xe(t), hub = t > tH ? 0.075 * Math.sin(Math.PI * klemm((t - tH) / 0.32)) + 0.012 : 0, hinten = t > tH ? 0.16 * Math.sin(Math.PI * klemm((t - tH - 0.03) / 0.5)) : 0; mo.g.visible = erna.g.visible = to.visible = t >= tO; mo.zeige(mx, 1.25, mx, t, hub, hinten);
    const im = weich(tK - 0.02, tK + 0.04, t);
    if (t >= tO) {
      H.setzErna(erna, mo, { schaut: t < tH ? (t < tO + 0.45 ? cam : undefined) : t < tK ? to : cam, gesicht: t < tH ? 'freude' : t < tK ? { augen: 'gross', brauen: 'hoch', mund: 'schrei' } : { augen: 'tot', brauen: 'keine', mund: 'zu' }, stoss: 0.7 * stoss(t, tH, 0.5, 4) - 0.7 * stoss(t, tK, 0.5, 4), neigung: 0.25 * stoss(t, tH, 0.8, 1.6), vorne: H.sahne(im * 1.02, t > tK + 0.42 ? weich(tK + 0.42, tK + 0.56, t) * (Math.sin((t - tK) * 7.5) > 0.96 ? 0.1 : 1) : 0, t) }, cam, t);
      const kp = W3(mo.korb), kopf = erna.kopfpunkt(), u = klemm((t - tH) / (tK - tH)); if (t < tH) { to.position.copy(kp); to.rotation.set(0, 0, 0); } else { to.position.set(misch(kp.x, kopf.x + 0.1, u), misch(X0 && 0.66, kopf.y - 0.1, u) + 1.15 * 4 * u * (1 - u), misch(1.25, kopf.z - 0.12, u)); to.rotation.set(0, 0, 2.05 * weich(0.1, 1, u) + 0); } to.visible = t < tK + 0.02;
    }
    KL(t); for (const e of [sp, ...gr, stb]) e.zeige(t, cam); o.zeige(t, cam);
  } };
} });
export const teil1 = (plan) => [kippen(plan), raser(plan), umweg(plan)];
