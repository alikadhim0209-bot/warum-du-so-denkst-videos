// Folge "malgeld", Teil 1: ein Strich ein Euro, frueher einfach so, das Versprechen, die Woche
import { Kamera } from './folge.js';
import { fliege } from './fahrten.js';
import { effekt } from './effekte.js';
import { Figur, LOOKS, redet } from './figur.js';
import * as H from './malgeld_hilfe.js';
import { AmTisch, V, weich, klemm, stoss, THREE, GR, TY, TZ, ZW, KIND, ARTEN } from './malgeld_hilfe.js';
// Kamera mit harten Schnitten: [[ab, Punkte], ...]
export const schnitte = (cam, L, t, o = { wackeln: 0.006 }) => { let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; fliege(cam, L[i][1], t, o); return i; };
export const SITZ = 0.41, KX = -0.22, KZ = TZ - 0.5; // Kind am Tisch
export const papaP = [0.56, 0, TZ - 0.46];
// Blatt, das jemand mit beiden Haenden hochhaelt: setzt Netz m und liefert Handziele
export const halte = (m, cam, x, y, z, b, dreh = 0) => { m.position.set(x, y, z); m.lookAt(cam.position); m.rotateZ(dreh); m.updateMatrixWorld(); const h = (s) => m.localToWorld(new V(s * b * 0.46, -b * 0.16, 0.01)); return { l: { ziel: h(-1), vor: true, form: 'faust' }, r: { ziel: h(1), vor: true, form: 'faust' } }; };
// Muenzhaufen auf dem Tisch: n Muenzen, die i-te ist ab u(i) zu sehen und faellt
export function haufen(o, n, x0, z0, seed = 3, r = 0.16) { const Z = H.rng(seed), L = Array.from({ length: n }, (_, i) => { const m = H.muenze3(o.W, 0.042), w = Z() * 6.283, q = Math.sqrt(Z()) * r * (1 - 0.5 * i / n); m.userData.p = [x0 + Math.cos(w) * q * 1.25, TY + 0.009 + 0.012 * Math.floor(i / 5) * (1 - q / r * 0.5), z0 + Math.sin(w) * q * 0.7]; m.rotation.set((Z() - 0.5) * 0.25, 0, (Z() - 0.5) * 0.25); o.add(m); return m; });
  return (t, ab) => L.forEach((m, i) => { const w = t - ab(i); m.visible = w > 0; if (!m.visible) return; const T = 0.2, y = w < T ? 0.3 * (1 - (w / T) ** 2) : 0.04 * Math.max(0, 1 - ((w - T - 0.07) / 0.07) ** 2) * (w < T + 0.14 ? 1 : 0); m.position.set(m.userData.p[0], m.userData.p[1] + y, m.userData.p[2]); }); }

// ---------- 1: ein Strich, ein Euro ----------
const strich = (plan) => ({ id: 'strich', ab: 0, bau(R, plan, S) {
  const o = H.zimmer(R), li = H.licht(), cam = new Kamera(46), k = new AmTisch(KIND, { groesse: GR, licht: li }).dazu(o), p = new AmTisch(LOOKS.dale, { licht: li }).dazu(o), hund = H.dackel(o.W); o.add(hund.g); hund.g.position.set(-1.05, 0, -0.75); hund.g.rotation.y = -0.6; hund.g.scale.setScalar(0.62);
  const bl = H.malblatt(0.4), bh = H.blatt('strich', 0.36), G = haufen(o, 26, 0.38, TZ - 0.02); o.add(bl, bh); bl.position.set(-0.16, TY + 0.02, TZ + 0.1);
  const st = [0, 1, 2, 3, 4, 5, 6].map((i) => { const b = H.blatt('strich', 0.34); b.rotation.set(-Math.PI / 2, 0, 0.3 * Math.sin(i * 2.3)); b.position.set(-0.17 + 0.02 * Math.sin(i * 3), TY + 0.004 + i * 0.002, TZ + 0.1); o.add(b); return b; });
  const boden = [[-0.75, 0.35, 0.4], [0.5, 0.5, -0.5], [-0.35, 0.62, 1.1], [0.85, 0.25, 0.2]].map(([x, z, w]) => { const b = H.blatt('strich', 0.3); b.rotation.set(-Math.PI / 2, 0, w); b.position.set(x, 0.045, z); o.add(b); return b; });
  const tS = plan.an('Strich'), tE = plan.an('Euro'), tU = plan.an('Und Papa'), tB = plan.an('bezahlt'), hoch = tS - 0.02;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[0, [0.0, 1.62, 2.25], [0.1, 0.84, -0.5], 46], [tE - 0.2, [0.05, 1.6, 2.35], [0.12, 0.88, -0.5], 46], [tB, [0.25, 1.55, 2.6], [0.17, 0.92, -0.5], 46], [S.bis, [0.32, 1.5, 2.35], [0.17, 0.95, -0.5], 46]], t, { wackeln: 0.006 });
    const u = klemm(0.35 + t / 0.42 * 0.65), auf = weich(hoch + 0.05, hoch + 0.32, t) * (1 - weich(tE + 0.35, tE + 0.7, t)); bl.visible = auf < 0.02 && t < tE; bl.userData.male(['strich', u]); bh.visible = auf >= 0.02;
    let hand, haelt = {}; k.g.position.set(H.GR ? KX : 0, 0, KZ);
    if (bl.visible) { const q = H.blattpunkt(bl, 0.4, 'strich', u); hand = { r: { ziel: q.add(new V(0.03, 0.06, 0)), vor: true, form: 'faust' }, l: { ziel: bl.position.clone().add(new V(-0.17, 0.01, 0.02)), vor: true, form: 'offen' } }; haelt = { r: H.stiftz() }; }
    else if (auf >= 0.02) hand = halte(bh, cam, KX - 0.02, TY + 0.02 + 0.15 * auf, TZ + 0.05, 0.36, 0.06 * Math.sin(t * 5));
    else { const z = weich(tE + 0.7, tE + 1, t); hand = { l: { ziel: [-0.2, 0.5], vor: true, form: 'faust' }, r: { ziel: [0.3, 0.52 + 0.1 * z + 0.03 * Math.sin(t * 9) * z], vor: true, form: 'offen' } }; }
    k.zeige({ haltung: 'sitzt', sitzhoehe: SITZ, nach: cam, schaut: t > tE - 0.1 && t < tB ? p.g : cam, hand, haelt, gesicht: t < hoch ? { augen: 'halb', brauen: 'frech', mund: 'schief' } : t < tU ? { augen: 'offen', brauen: 'frech', mund: 'grinsen' } : { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, nick: t < hoch ? 0.12 : 0, kopfneig: 0.08 * Math.sin(t * 2.6), stoss: 0.1 * stoss(t, tE + 0.3, 0.4, 4) }, cam, t, bl.visible ? 'lr' : auf >= 0.02 ? 'lr' : '');
    // Papa gibt eine Muenze nach der anderen
    const f = (a) => weich(a - 0.35, a, t) * (1 - weich(a + 0.12, a + 0.4, t)), A = [tE + 0.12, tB + 0.05, tB + 0.72], g = Math.max(...A.map(f)), nxt = A.find((a) => t < a + 0.06); p.g.position.set(...papaP); const pu = weich(tU, tU + 0.3, t);
    p.zeige({ haltung: 'kniet', richtung: -0.5, schaut: t > tB + 0.9 ? cam : k.g, hand: { l: { ziel: new V(0.52 - 0.14 * g, TY + 0.4 - 0.17 * g, TZ + 0.1), vor: true, form: 'faust' }, r: { ziel: [0.3, 0.62 + 0.02 * Math.sin(t * 6)], vor: true, form: 'faust' } }, haelt: nxt && t > nxt - 0.6 ? { l: H.muenze(1.1) } : {}, gesicht: { augen: t > tU ? 'strahlend' : 'gross', brauen: 'hoch', mund: t > tU ? 'grinsen' : 'staunen' }, stoss: 0.12 * Math.sin(t * 8) * pu, roetung: 0.4 * pu, traenen: 0 }, cam, t, 'l');
    G(t, (i) => (i < 23 ? -9 : A[i - 23] + 0.04)); hund.zeige({ wedel: 0.7, blick: [0.3, 0.2], kopf: 0.3 }, t);
  } };
} });

// ---------- 2: frueher einfach so: Papier, Wand, Hund ----------
const frueher = (plan) => ({ id: 'frueher', ab: plan.an('Dabei') - 0.06, rein: { art: 'blende', dauer: 0.35 }, bau(R, plan, S) {
  const o = H.zimmer(R, { alt: 0, wandpx: 300 }), li = H.licht('#fff6e6', '#ffe0a8'), cam = new Kamera(46), k = new AmTisch(KIND, { groesse: GR, licht: li }).dazu(o), hund = H.dackel(o.W); o.add(hund.g);
  const bl = H.malblatt(0.44); o.add(bl); bl.position.set(-0.14, TY + 0.006, TZ + 0.1);
  const fert = ['blume', 'katze', 'herz'].map((a, i) => { const b = H.blatt(a, 0.28); b.rotation.set(-Math.PI / 2, 0, [0.4, -0.3, 0.2][i]); b.position.set([0.36, -0.66, 0.62][i], i ? 0.045 : TY + 0.004, [TZ + 0.06, 0.3, 0.5][i]); o.add(b); return b; });
  const tP = plan.an('Auf Papier'), tW = plan.an('Auf die Wand'), tH = plan.an('Sogar'), tHu = plan.an('Hund'), cW = tW - 0.12, cH = tH - 0.1, t0 = S.ab - 0.1;
  // Zeichnung auf dem Hund: Kringel, Herz und Blume liegen seitlich auf dem Fell
  const fell = ['blume', 'herz', 'sonne'].map((a, i) => { const m = H.malflaeche(0.26, 0.26, (c, w, h, u) => H.kritzel(c, a, 0, 0, w, u, 7), { px: 700, durch: true, leucht: 0.1 }); m.userData.kind = 'noink'; m.position.set([-0.26, 0.0, 0.24][i], 0.5, 0.235); m.rotation.x = -0.12; hund.g.add(m); return m; });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const s = schnitte(cam, [[-9, [[t0, [-0.6, 1.7, 2.2], [-0.16, 0.84, -0.5], 46], [tP, [-0.1, 1.7, 1.75], [-0.14, 0.76, -0.4], 45], [cW, [0.15, 1.65, 1.5], [-0.12, 0.74, -0.4], 45]]], [cW, [[cW, [0.2, 1.15, 1.6], [-0.42, 1.12, ZW], 45], [cH, [-0.2, 1.15, 1.2], [-0.5, 1.12, ZW], 45]]], [cH, [[cH, [0.1, 0.95, 2.6], [0.0, 0.66, 0.0], 42], [S.bis, [0.2, 0.9, 2.25], [0.0, 0.66, 0.0], 42]]]], t);
    o.tisch.visible = o.hocker.visible = s === 0; const froh = { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, summ = 0.08 * Math.sin(t * 7);
    bl.visible = fert[0].visible = s === 0; hund.g.visible = s !== 1 || true;
    hund.g.scale.setScalar(0.66); if (s === 0) { const u = 0.12 + 0.88 * klemm((t - t0) / (cW - t0)), q = H.blattpunkt(bl, 0.44, 'regenbogen', u); bl.userData.male(['regenbogen', u]); k.g.position.set(KX, 0, KZ); k.zeige({ haltung: 'sitzt', sitzhoehe: SITZ, nach: cam, blick: [0.1, 0.9], nick: 0.16, hand: { r: { ziel: q.add(new V(0.03, 0.06, 0)), vor: true, form: 'faust' }, l: { ziel: bl.position.clone().add(new V(-0.2, 0.01, 0.0)), vor: true, form: 'offen' } }, haelt: { r: H.stiftz('#8a4fd0') }, gesicht: froh, kopfneig: 0.12 * Math.sin(t * 4), stoss: summ }, cam, t, 'lr'); hund.g.position.set(-0.98, 0, -0.95); hund.g.rotation.y = -0.3; hund.zeige({ wedel: 0.8, blick: [0.4, 0], kopf: 0.3 }, t); fell.forEach((m) => { m.visible = false; }); }
    else if (s === 1) { const u = klemm(0.2 + (t - cW) / (cH - 0.1 - cW) * 0.8), z = H.SONNE.slice(0, 4); o.wand.userData.male([[...z, Math.round(u * 200) / 200]]); const q = H.wandpunkt(z, u); k.g.position.set(-0.12, 0, ZW + 0.3); k.zeige({ haltung: 'steht', beine: 'breit', richtung: -0.7, blick: [-0.9, -0.2], hand: { l: { ziel: q.add(new V(0.035, 0.02, 0.06)), vor: true, form: 'faust' }, r: { ziel: [0.26, 0.5], vor: true, form: 'faust' } }, haelt: { l: { ...H.stiftz('#ff8a00'), winkel: 0.9 } }, gesicht: froh, stoss: summ, neigung: -0.08 }, cam, t, ''); hund.g.position.set(0.95, 0, ZW + 0.8); hund.g.rotation.y = Math.PI - 0.4; hund.zeige({ wedel: 0.8 }, t); fell.forEach((m) => { m.visible = false; }); }
    else { hund.g.position.set(0.05, 0, 0.2); hund.g.rotation.y = 0.0; const w = weich(tHu + 0.05, tHu + 0.3, t); fell.forEach((m, i) => { m.visible = true; m.userData.male(i < 2 ? 1 : Math.round(klemm((t - cH) / (tHu - cH)) * 100) / 100); m.position.y = 0.47; });
      const u = klemm((t - cH) / (tHu - cH)), [a, b] = H.spitze('sonne', u), q = fell[2].localToWorld(new V((a - 50) / 100 * 0.26, -(b - 50) / 100 * 0.26, 0.02)); k.g.position.set(-0.12, 0, -0.26); k.zeige({ haltung: 'steht', nach: cam, schaut: hund.g, hand: { r: w < 0.5 ? { ziel: q.add(new V(0.03, 0.07, 0.03)), vor: true, form: 'faust' } : { ziel: [0.34, 1.0 + 0.04 * Math.sin(t * 16)], vor: true, form: 'faust' }, l: { ziel: [-0.3, 0.55 + 0.42 * w], vor: true, form: w > 0.5 ? 'offen' : 'faust' } }, haelt: { r: H.stiftz('#ff8a00') }, gesicht: froh, stoss: summ + 0.15 * w * Math.sin(t * 14) }, cam, t, w < 0.5 ? 'r' : ''); hund.zeige({ wedel: 0.4 + 0.6 * w, blick: [0.6, 0.1], kopf: -0.5 - 0.35 * w, nick: 0.05 * Math.sin(t * 6) }, t); }
  } };
} });

// ---------- 3: das Versprechen ----------
const versprechen = (plan) => ({ id: 'versprechen', ab: plan.an('Papa ist') - 0.08, rein: { art: 'schnitt' }, bau(R, plan, S) {
  const o = H.zimmer(R), li = H.licht(), cam = new Kamera(46), k = new Figur(KIND, { groesse: GR, licht: li }), p = new Figur(LOOKS.dale, { licht: li }), hund = H.dackel(o.W), fu = H.funkeln(12, 0.35); o.add(k.g, p.g, hund.g, fu.g); o.tisch.visible = o.hocker.visible = false;
  const tS = plan.an('stolz'), tV = plan.an('verspricht'), tE = plan.an('einen Euro'), tEu = plan.an('Euro', 2), tJ = plan.an('jedes');
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const kn = weich(tV - 0.55, tV - 0.05, t);
    fliege(cam, [[S.ab, [0.55, 1.45, 2.2], [0.05, 1.18, -1.4], 47], [tS, [0.35, 1.35, 2.15], [0.05, 1.1, -1.4], 47], [tV, [0.1, 1.2, 1.9], [0.06, 0.96, -1.2], 46], [tEu, [0.0, 1.15, 1.6], [0.06, 0.94, -1.1], 46], [S.bis, [-0.1, 1.12, 1.35], [0.05, 0.94, -1.1], 46]], t, { wackeln: 0.006 });
    p.g.position.set(0.44 - 0.02 * kn, 0, -1.2); k.g.position.set(-0.38, 0, -1.05); hund.g.position.set(-0.95, 0, -1.7); hund.g.rotation.y = 0.3; hund.g.scale.setScalar(0.62); hund.zeige({ wedel: 0.6, kopf: 0.2, blick: [0.5, 0] }, t);
    const hub = weich(tE - 0.2, tE + 0.1, t); // Muenze hoch
    const mz = new V(-0.02, 0.86 + 0.02 * Math.sin(t * 5), -0.95);
    p.zeige({ haltung: kn > 0.5 ? 'kniet' : 'steht', richtung: -0.45, schaut: t < tS + 0.2 ? undefined : k.g, blick: t < tS + 0.2 ? [-0.8, 0.2] : undefined, hand: kn < 0.5 ? { l: { ziel: [-0.1, 1.05], vor: true, form: 'offen' }, r: { ziel: [0.12, 1.02], vor: true, form: 'offen' } } : { l: hub > 0.05 ? { ziel: mz.clone().lerp(new V(0.3, 0.75, -0.95), 1 - hub), vor: true, form: 'faust' } : { ziel: [-0.24, 0.8], vor: true, form: 'faust' }, r: { ziel: [0.26, 0.72], vor: true, form: 'faust' } }, haelt: hub > 0.05 ? { l: H.muenze(1.25) } : {}, gesicht: kn < 0.5 ? { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } : { augen: 'offen', brauen: 'hoch', mund: 'grinsen' }, traenen: 0.35 * (1 - kn), roetung: 0.5, stoss: 0.14 * Math.sin(t * 9) * (1 - kn) - 0.2 * stoss(t, tV - 0.25, 0.4, 3), sprechen: redet(plan, t, tE, plan.ende('Bild', 1)) }, cam, t);
    const gr = weich(tEu - 0.1, tEu + 0.2, t); k.zeige({ haltung: 'steht', richtung: 0.45, schaut: gr > 0.3 ? mz : p.g, hand: { l: { ziel: [-0.24, 0.42 + 0.3 * gr], vor: true, form: gr > 0.5 ? 'offen' : 'faust' }, r: { ziel: [0.2, 0.42 + 0.22 * gr], vor: true, form: gr > 0.5 ? 'offen' : 'faust' } }, haelt: { l: gr < 0.5 ? H.stiftz('#ff8a00') : null }, gesicht: gr > 0.4 ? { augen: 'gross', brauen: 'hoch', mund: 'o' } : { augen: 'offen', brauen: 'hoch', mund: 'laecheln' }, stoss: 0.25 * stoss(t, tEu, 0.5, 4) + 0.1 * Math.sin(t * 13) * weich(tJ, tJ + 0.2, t) }, cam, t);
    fu.g.position.copy(mz).add(new V(0, 0.05, 0.05)); fu.zeige(hub, t, cam);
  } };
} });

// ---------- 4: die Woche im Zeitraffer: zehn, hundert, nur noch Striche ----------
const woche = (plan) => ({ id: 'woche', ab: plan.an('Am Montag') - 0.1, rein: { art: 'reiss', dauer: 0.3 }, bau(R, plan, S) {
  const o = H.zimmer(R), li = H.licht(), cam = new Kamera(48), k = new AmTisch(KIND, { groesse: GR, licht: li }).dazu(o), p = new AmTisch(LOOKS.dale, { licht: li }).dazu(o), hund = H.dackel(o.W); o.add(hund.g); hund.g.position.set(-1.0, 0, -0.7); hund.g.rotation.y = -0.5; hund.g.scale.setScalar(0.62);
  const tZ = plan.an('zehn'), tD = plan.an('Am Dienstag'), tH = plan.an('hundert'), tM = plan.an('Am Mittwoch'), tSt = plan.an('Striche'), tG = plan.an('Geht'), t0 = S.ab + 0.15;
  // genau 100 Blaetter an der Wand: erst die zehn vom Montag (Reihe 5), dann alle
  const Zf = H.rng(9), B = H.hundert(o); for (const b of B) { const { r, c } = b.userData, mo = r === 5; b.userData.ab = mo ? t0 + (tZ + 0.35 - t0) * c / 9 : tD + 0.1 + (tH + 0.45 - tD - 0.1) * ((r * 10 + c * 7 + Zf() * 25) / 125); }
  const bl = H.malblatt(0.42), G = haufen(o, 60, 0.4, TZ - 0.03, 5, 0.19); o.add(bl); bl.position.set(-0.16, TY + 0.02, TZ + 0.1);
  // Mittwoch: Striche-Fliessband. Blatt i entsteht in 0,3 s und segelt vom Tisch auf den Boden
  const TA = 0.31, m0 = tSt - 0.35, n = Math.ceil((S.bis - m0) / TA) + 1, F = Array.from({ length: n }, (_, i) => { const b = H.blatt('strich', 0.32); o.add(b); b.userData.z = [Zf(), Zf(), Zf()]; return b; });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    fliege(cam, [[S.ab, [0.1, 1.5, 2.9], [0.08, 1.12, -0.8], 48], [tD, [0.12, 1.5, 3.6], [0.06, 1.22, -1.0], 49], [tH + 0.5, [0.1, 1.45, 4.5], [0.05, 1.32, -1.2], 50], [tM, [0.05, 1.4, 4.3], [0.05, 1.28, -1.1], 50], [tSt, [0.0, 1.6, 2.4], [0.08, 0.8, -0.4], 47], [S.bis, [0.1, 1.6, 2.2], [0.1, 0.76, -0.35], 47]], t, { wackeln: 0.006 });
    B.forEach((b) => { const u = klemm((t - b.userData.ab) / 0.16); b.visible = u > 0; const s = H.feder(u); b.scale.setScalar(Math.max(0.01, s)); });
    // Zeitraffer: das Licht wandert zwischen den Tagen
    const nacht = Math.max(1 - Math.abs(t - tD) / 0.22, 1 - Math.abs(t - tM) / 0.25, 0); o.li.sonne.intensity = 2.5 * (1 - 0.75 * nacht); o.li.hemi.intensity = 1.3 * (1 - 0.45 * nacht); const tag = t < tD ? 0 : t < tM ? 1 : 2, a0 = [S.ab, tD, tM][tag], a1 = [tD, tM, S.bis][tag], q0 = (t - a0) / (a1 - a0); o.li.sonne.position.x = -5 + 9 * q0;
    let u, art; if (tag === 0) { const x = (t - t0) / ((tZ + 0.35 - t0) / 9); u = klemm(((x % 1) + 1) % 1); art = ARTEN[((Math.floor(x) % 10) + 10) % 10]; } else if (tag === 1) { const x = (t - tD) / 0.12; u = x % 1; art = ARTEN[Math.floor(x) % 10]; } else { const x = (t - m0) / TA; u = t < m0 ? 0 : klemm((x % 1) / 0.55); art = 'strich'; }
    bl.userData.male([art, Math.round(u * 60) / 60]); const q = H.blattpunkt(bl, 0.42, art, u), wild = tag === 1; k.g.position.set(KX, 0, KZ);
    k.zeige({ haltung: 'sitzt', sitzhoehe: SITZ, nach: cam, blick: tag === 2 ? undefined : [0.1, 0.9], schaut: tag === 2 ? cam : undefined, nick: tag === 2 ? 0 : 0.14, hand: { r: { ziel: q.add(new V(0.03, 0.06, 0)), vor: true, form: 'faust' }, l: tag === 2 ? { ziel: [-0.17, 0.66], vor: true, form: 'faust' } : wild ? { ziel: bl.position.clone().add(new V(-0.12 + 0.1 * Math.sin(t * 40), 0.07, 0.03 * Math.cos(t * 40))), vor: true, form: 'faust' } : { ziel: bl.position.clone().add(new V(-0.19, 0.01, 0)), vor: true, form: 'offen' } }, haelt: { r: H.stiftz(), ...(wild ? { l: H.stiftz('#2f8fe0') } : {}) }, kopfneig: tag === 2 ? -0.24 : 0.07 * Math.sin(t * (wild ? 24 : 8)), schweiss: wild ? 0.7 : 0, gesicht: tag === 0 ? { augen: 'offen', brauen: 'hoch', mund: 'grinsen' } : wild ? { augen: 'dollar', brauen: 'wuetend', mund: 'zaehne' } : { augen: 'halb', brauen: 'normal', mund: t > tG ? 'schief' : 'zu' }, stoss: wild ? 0.1 * Math.sin(t * 30) : 0.03 * Math.sin(t * 5) }, cam, t, tag === 2 ? 'r' : 'lr');
    // Papa zahlt im Takt
    const takt = [0.34, 0.15, TA][tag], v = (t / takt) % 1, w = Math.sin(Math.PI * v); p.g.position.set(...papaP); p.zeige({ haltung: 'kniet', richtung: -0.45, schaut: tag === 1 ? [-0.6, 1.9, 1.2] : k.g, hand: { l: { ziel: new V(0.5 - 0.06 * w, TY + 0.16 + 0.12 * w, TZ + 0.12), vor: true, form: 'faust' }, r: { ziel: [0.3, 0.62], vor: true, form: 'faust' } }, haelt: { l: v < 0.6 ? H.muenze(1.0) : null }, gesicht: tag === 0 ? 'freude' : tag === 1 ? { augen: 'gross', brauen: 'hoch', mund: 'schrei' } : { augen: 'weit', brauen: 'traurig', mund: 'wellig' }, schweiss: tag ? 0.8 : 0, stoss: 0.06 * Math.sin(t * 12) }, cam, t, 'l');
    G(t, (i) => (i < 10 ? t0 + 0.1 + (tZ + 0.4 - t0) * i / 10 : i < 45 ? tD + (tH + 0.7 - tD) * (i - 10) / 35 : m0 + TA * 0.5 * (i - 45)));
    F.forEach((b, i) => { const w = t - (m0 + TA * (i + 0.6)); b.visible = w > 0; if (!b.visible) return; const [a, c, d] = b.userData.z, T = 0.75, s = klemm(w / T), x = -0.16 + (a - 0.5) * 1.3 * s, z = TZ + 0.12 + s * (0.45 + 0.35 * c), y = s < 1 ? Math.max(0.05 + i * 0.001, TY + 0.03 + 0.22 * Math.sin(Math.PI * Math.min(1, s * 1.6)) - (TY - 0.02) * s * s) : 0.05 + i * 0.001; b.position.set(x, y, z); b.rotation.set(-Math.PI / 2 + 0.5 * Math.sin(w * 7) * (1 - s), 0.4 * Math.sin(w * 5 + a * 6) * (1 - s), (d - 0.5) * 2 * s); });
    hund.zeige({ wedel: tag === 2 ? 0.1 : 0.6, blick: [0.5, tag === 1 ? -0.6 : 0.2], kopf: 0.3 }, t);
  } };
} });
export const teil1 = (plan) => [strich(plan), frueher(plan), versprechen(plan), woche(plan)];
