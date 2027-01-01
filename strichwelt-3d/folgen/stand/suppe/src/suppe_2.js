// Folge "suppe", Teil 2: der Versuch, das Portemonnaie, Lena und Tom (Einstellungen 13 bis 21)
import * as H from './suppe_hilfe.js';
import { V, THREE, LICHT, klemm, weich, stoss, misch, Figur, Kamera, blick, auf, PLATZ, TY, LAGE } from './suppe_hilfe.js';
import { LOOKS, PASSANTEN } from './figur.js';
import { Bau, tafel } from './aussen_bau.js';

const PLATZ_T = [PLATZ.tom[0] + 0.5, 1.2, PLATZ.tom[1]], PLATZ_L = [PLATZ.lena[0] + 0.2, 1.2, PLATZ.lena[1]];
const versuch = (plan) => ({ id: 'versuch', ab: plan.an('Und das ist kein Zufall') - 0.12, bau(R, plan, S) {
  const o = H.raum(R, { tisch: false, gaeste: false }), cam = new Kamera(60), B = new Bau(o.W);
  const t0 = S.ab, tF = plan.an('Forscher haben es'), tP = plan.an('ausprobiert'), tW = plan.an('Wird die Rechnung') - 0.12, tG = plan.an('geteilt bestellen'), tM = plan.an('mehr Über ein'), tU = plan.an('Über ein Drittel') - 0.12, tDr = plan.an('Drittel mehr'), TE = S.bis;
  const X = [-0.8, 0.8], Z = -3.3, TH = 0.62; for (const x of X) { B.rohr('farbe', 0.5, 0.47, 0.34, [x, TH - 0.17, Z], { c: x < 0 ? 0xcfe6f2 : 0xffdcb0, n: 40 }); B.rohr('glanz', 0.47, 0.47, 0.02, [x, TH, Z], { c: 0xfffaf0, n: 40 }); B.rohr('schalung', 0.14, 0.1, 0.4, [x, 0.2, Z], { c: 0x6a3a22, n: 18 }); }
  for (const [x, a, b, c] of [[X[0], 'JEDER', 'ZAHLT SELBST', '#2f6f9a'], [X[1], 'ALLES', 'GETEILT', '#c8502a']]) { const m = tafel(0.98, 0.42, [[a, 1, '#fff'], [b, 1, '#fff']], { grund: c, rand: '#fff6e0', px: 900, leucht: 0.4 }); m.position.set(x, 2.24, Z + 0.1); o.g.add(m); for (const s of [-0.42, 0.42]) B.stange('metall', 0.008, [x + s, 2.46, Z + 0.08], [x + s, 2.95, Z + 0.08], { c: 0xd9a25c }); B.kasten('glanz', [1.02, 0.46, 0.03], [x, 2.24, Z + 0.075], { c: 0x5e3320 }); }
  o.g.add(B.fertig()); const A = H.turm(o.W, 8, 1), C = H.turm(o.W, 11, 1); A.g.position.set(X[0], TH + 0.012, Z + 0.12); C.g.position.set(X[1], TH + 0.012, Z + 0.12); o.g.add(A.g, C.g);
  // Laeufer vor den Tischen (damit der Boden nicht leer ist)
  { const H2 = 1400, W2 = 1000, cv = document.createElement('canvas'); cv.width = W2; cv.height = H2; const c = cv.getContext('2d'); c.fillStyle = '#f3d9a4'; c.fillRect(0, 0, W2, H2); c.fillStyle = '#1f6f5c'; for (let a = 0; a < 10; a++) for (let b = 0; b < 14; b++) if ((a + b) % 2 === 0) c.fillRect(a * 100, b * 100, 100, 100); c.strokeStyle = '#f2b632'; c.lineWidth = 50; c.strokeRect(25, 25, W2 - 50, H2 - 50); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.66).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95 })); m.position.set(0, 0.035, -1.35); m.receiveShadow = true; o.g.add(m); }
  // Leuchtlinie auf Hoehe des linken Turms
  const ly = TH + 8 * LAGE + 0.02, li = []; for (let k = 0; k < 15; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.01), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.15, 0.2) })); m.position.set(-1.05 + k * 0.165, ly, Z + 0.36); m.userData.kind = 'noink'; o.scene.add(m); li.push(m); }
  const G = [], L = [0, 1, 2, 4, 5, 7, 8, 3, 6, 9, 1, 4]; X.forEach((x, s) => [[-0.6, 0.02], [-0.44, -0.5], [0.0, -0.72], [0.44, -0.5], [0.6, 0.02], [-0.56, 0.42]].forEach(([dx, dz], k) => { if (k === 5) { dx = s ? 0.56 : -0.56; } const f = new Figur({ ...PASSANTEN[L[s * 6 + k]], groesse: 0.7 }, { licht: LICHT }); f.g.position.set(x + dx, 0, Z + dz); o.scene.add(f.g); G.push([f, s, k, dx]); B.kasten('schalung', [0.3, 0.34, 0.3], [x + dx, 0.17, Z + dz - 0.05], { c: 0x8a4f2a }); })); o.g.add(B.fertig());
  const F = H.FORSCHER.map((l, i) => { const f = new Figur({ ...l, groesse: i ? 0.95 : 1 }, { licht: LICHT }); o.scene.add(f.g); return f; }); F[0].g.position.set(0.0, 0, -4.55); F[1].g.position.set(0, 0.035, -0.95);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = blick(cam, [
      [t0, [[t0, [0, 1.62, 1.45], 0, -5, 64], [tW, [0, 1.6, 1.2], 0, -5, 63]]],
      [tW, [[tW, [0, 1.57, 0.7], 0, -5, 66], [tU, [0, 1.55, 0.45], 0, -5, 65]]],
      [tU, [auf(tU, [0.1, 1.42, -0.75], [0.68, 1.42, Z], 56), auf(TE, [0.2, 1.42, -0.95], [0.74, 1.46, Z], 54)]]], t);
    // linker Turm steht, rechter waechst
    const s0 = tP - 0.5, s1 = tG, s2 = tM - 0.05; C.T.forEach((q, k) => { q.userData.s = 1; const z = k < 8 ? t0 - 2 : misch(s1, s2, (k - 8) / 2); H.fallrein(q, k * LAGE, t, z); }); const w = t > tDr - 0.1 ? 0.05 * Math.sin(t * 5.5) : 0.012 * Math.sin(t * 3); C.T.forEach((q, k) => { q.position.x = w * Math.max(0, k - 5) * 0.16; q.rotation.z = -w * 0.3 * (k > 5 ? 1 : 0); }); A.T.forEach((q, k) => (q.position.x = 0.004 * Math.sin(t * 2 + k)));
    li.forEach((m, k) => { m.visible = t > tU + 0.03 * k; m.material.color.setRGB(1.5, 1.15 + 0.2 * Math.sin(t * 8 - k * 0.6), 0.2); });
    G.forEach(([f, s, k, dx]) => { const ge = s && t > s1 - 0.2, zi = new V(X[s] + dx * 0.55, TH + 0.05, Z + 0.25); f.zeige({ haltung: 'sitzt', sitzhoehe: 0.36, richtung: k === 5 ? 0 : dx > 0.1 ? -0.5 : dx < -0.1 ? 0.5 : 0, tiefe: 0.05, sichtbar: !(k === 5 && i === 1), schatten: !(k === 5 && i === 1), bodenschatten: !(k === 5 && i === 1), kopfneig: 0.05 * Math.sin(t * (s ? 3.4 : 1.7) + k * 2), ...(ge ? { gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, versatz: [0, 0.025 * Math.max(0, Math.sin(t * 9 + k * 1.9))], arme: k % 2 ? 'haendehoch' : undefined } : { gesicht: { augen: s ? 'offen' : 'halb', brauen: 'normal', mund: s ? 'laecheln' : 'zu' } }) }, cam, t); });
    const no = Math.sin(t * 9); F[0].zeige({ haltung: 'steht', hand: { l: [-0.16, 1.0], r: [0.12 + 0.03 * no, 1.02] }, haelt: { l: { was: 'klemmbrett' }, r: 'stift' }, gesicht: { augen: t > tU ? 'weit' : 'offen', brauen: 'hoch', mund: t > tU ? 'o' : 'zu' }, richtung: t < tW ? -0.3 : 0.5, kopfneig: 0.05 * Math.sin(t * 2) }, cam, t);
    const ps = weich(t0 + 0.1, t0 + 0.45, t), vo = i === 0; F[1].zeige({ haltung: 'steht', schaut: cam, arme: { l: 'inhueften' }, hand: { r: { ziel: [misch(0.4, 0.03, ps), misch(0.8, 1.065, ps)], form: 'faust', zeig: 1.57, vor: true } }, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'klein' }, kopfneig: 0.06 * Math.sin(t * 2.2), sichtbar: vo, schatten: vo, bodenschatten: vo }, cam, t);
    o.zeige(t, cam);
  } };
} });

const leise = (plan) => ({ id: 'leise', ab: plan.an('Du machst dein Portemonnaie') - 0.12, bau(R, plan, S) {
  const o = H.raum(R), cam = new Kamera(60), r = new H.Runde(o), hd = new H.Haende(); o.scene.add(hd.g);
  const t0 = S.ab, tA = plan.an('auf Ein einziger'), tE = plan.an('Ein einziger Schein'), tF = plan.an('Fünfzig Euro Der sollte'), tDe = plan.an('Der sollte eigentlich') - 0.12, tFr = plan.an('Freitag'), tSt = plan.an('Da stupst dich') - 0.12, tSu = plan.an('stupst dich jemand'), tTi = plan.an('Tisch an'), tL = plan.an('Lena Sie dreht') - 0.12, tS = plan.an('Sie dreht ganz leise') - 0.1, tT = plan.an('Teller zu dir'), tNu = plan.an('Nur ein Brötchen') - 0.1, tTo = plan.an('Und Tom neben') - 0.12, tP = plan.an('Nur kleine Pommes'), tD = plan.an('Drei von sechs') - 0.12, tV = plan.an('von sechs Und'), tK = plan.an('Und keiner sagt') - 0.1, TE = S.bis;
  // Knie und Lenas Bein
  const un = new THREE.Group(), B = new Bau(o.W); for (const s of [-1, 1]) { B.stange('farbe', 0.085, [s * 0.14, 0.5, 0.5], [s * 0.15, 0.52, -0.3], { c: 0x5f9a52, n: 20 }); B.geo('farbe', new THREE.SphereGeometry(0.088, 20, 14), { p: [s * 0.15, 0.52, -0.3], c: 0x5f9a52 }); B.stange('farbe', 0.07, [s * 0.15, 0.5, -0.32], [s * 0.16, 0.05, -0.28], { c: 0x4f8444, n: 18 }); } B.kasten('schalung', [0.5, 0.05, 0.5], [0, 0.4, 0.3], { c: 0x8a4f2a }); un.add(B.fertig()); o.scene.add(un);
  const be = new THREE.Group(); { const b = new Bau(o.W); b.stange('farbe', 0.05, [-0.42, -0.1, -0.5], [-0.08, 0, -0.05], { c: 0x3f5a94, n: 16 }); b.stange('farbe', 0.04, [-0.1, 0, -0.07], [-0.035, 0.012, -0.01], { c: 0xffd24a, n: 14 }); b.geo('glanz', new THREE.SphereGeometry(0.062, 18, 12), { p: [0.005, 0.005, 0.025], s: [0.85, 0.8, 1.55], r: [0, 0.75, 0], c: 0xe8503c }); b.geo('glanz', new THREE.SphereGeometry(0.062, 18, 12), { p: [0.008, -0.028, 0.027], s: [0.9, 0.35, 1.62], r: [0, 0.75, 0], c: 0xfffaf0 }); be.add(b.fertig()); o.scene.add(be); }
  const KL = [PLATZ.lena[0] + 0.1, 1.17, PLATZ.lena[1] + 0.3], KT = [PLATZ.tom[0], 1.17, PLATZ.tom[1] + 0.3], TL = [-0.26, 0.8, -1.38];
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = blick(cam, [
      [t0, [[t0, [0, 1.42, 0.16], 0, -33, 58], [tDe, [0, 1.38, 0.1], 0, -35, 55]]],
      [tDe, [auf(tDe, [0.55, 1.5, -0.1], [-1.42, 1.62, H.WZ], 38), auf(tSt, [0.5, 1.5, -0.35], [-1.42, 1.65, H.WZ], 32)]],
      [tSt, [auf(tSt, [0.12, 1.2, 0.34], [-0.1, 0.52, -0.22], 52), auf(tL, [0.08, 1.14, 0.3], [-0.12, 0.52, -0.22], 48)]],
      [tL, [auf(tL, [-0.1, 1.4, -0.2], KL, 44), auf(tS, [-0.14, 1.4, -0.28], KL, 42), auf(tS + 0.9, [-0.16, 1.42, -0.5], [-0.36, 0.84, -1.4], 46), auf(tNu, [-0.16, 1.4, -0.58], [-0.34, 0.74, -1.36], 44), auf(tTo, [-0.18, 1.34, -0.7], [-0.31, 0.7, -1.34], 40)], { ruheAn: true }],
      [tTo, [auf(tTo, [0.02, 1.48, -1.0], [-0.44, 1.06, -2.25], 50), auf(tD, [-0.02, 1.48, -1.12], [-0.42, 0.98, -2.25], 48)]],
      [tD, [auf(tD, [-0.02, 1.95, -0.25], [-0.15, 0.74, -1.18], 60), auf(tK, [-0.04, 2.0, -0.5], [-0.17, 0.74, -1.38], 60)]],
      [tK, [auf(tK, [0.15, 1.42, -0.2], [-0.64, 1.16, -1.75], 54), auf(TE, [0.13, 1.42, -0.35], [-0.64, 1.16, -1.75], 52)]]], t);
    un.visible = be.visible = i === 2; const st = t < tSu ? 0 : Math.max(0, Math.sin((t - tSu) * 8.5)) * (t < tTi + 0.5 ? 1 : 0.15); be.position.set(-0.325 + 0.05 * st - 0.25 * (1 - weich(tSt - 0.1, tSu, t)), 0.56 + 0.012 * st, -0.33 + 0.02 * st); un.rotation.z = -0.02 * st;
    const P = { mia: { gesicht: { augen: 'halb', brauen: 'hoch', mund: 'laecheln' }, schaut: undefined, richtung: -0.9 }, jan: { gesicht: { augen: 'halb', brauen: 'hoch', mund: 'laecheln' }, richtung: -0.9, schaut: undefined }, ronny: { vorne: H.backen(Math.sin(t * 15)), gesicht: { augen: 'zu', brauen: 'hoch', mund: 'zu' }, schaut: undefined } };
    // Lena dreht den Teller: Hand am Rand
    const dr = i >= 3 ? weich(tS + 0.75, tT + 0.9, t) : 0, wi = 0.9 - 0.9 * (1 - dr); o.mahl.lena.rotation.y = wi; const ra = 2.3 + 0.9 * dr, sx = i === 3 ? -0.03 * (1 - dr) : 0, sz = i === 3 ? -0.15 * (1 - dr) : 0; o.mahl.lena.position.x = -0.26 + sx; o.mahl.lena.position.z = -1.38 + sz; P.lena = { tiefe: i === 3 ? misch(0.3, 0.55, weich(tS + 0.4, tS + 0.85, t)) : 0.3, gesicht: { augen: 'offen', brauen: 'traurig', mund: i === 3 && t < tS ? 'wellig' : 'zu' }, blick: [0, i === 3 && t > tS + 0.3 && t < tNu ? 0.5 : 0.03], hand: { l: null, r: { ziel: i === 5 ? [0.3, 1.02] : new V(TL[0] + sx + 0.125 * Math.cos(ra), TY + 0.03, TL[2] + sz - 0.125 * Math.sin(ra)), form: 'faust', zeig: -0.6, vor: true } }, kopfneig: 0.1 * Math.sin(t * 1.6) * (i === 3 ? 1 : 0.3) };
    const ze = weich(tP - 0.5, tP, t); P.tom = { gesicht: { augen: 'offen', brauen: 'traurig', mund: 'wellig' }, hand: { r: { ziel: new V(misch(-0.27, -0.2, ze), TY + misch(0.1, 0.03, ze), misch(-2.2, -2.34, ze)), form: 'offen', zeig: -0.6, vor: true } }, kopfneig: -0.1 * weich(tP, tP + 0.5, t), roetung: 0.8 };
    if (i === 6) { const a = weich(tK + 0.25, tK + 0.6, t), b = weich(tK + 1.0, tK + 1.35, t); P.lena = { hand: { l: null }, gesicht: { augen: b > 0.5 ? 'halb' : 'offen', brauen: 'traurig', mund: 'zu' }, schaut: PLATZ_T, blick: [0.7 * a * (1 - b), 0.5 * b], nick: 0.1 * b }; P.tom = { gesicht: { augen: b > 0.5 ? 'halb' : 'offen', brauen: 'traurig', mund: 'zu' }, roetung: 0.8, schaut: a < 0.5 ? cam : PLATZ_L, blick: [-0.7 * a * (1 - b), 0.5 * b], nick: 0.1 * b }; }
    r.zeige(cam, t, P, { nur: i === 2 ? [] : i === 4 ? ['tom', 'ronny'] : i === 6 ? ['lena', 'tom'] : null });
    // drei Haeppchen huepfen nacheinander
    ['suppe', 'lena', 'tom'].forEach((k, n) => { const m = o.mahl[k], z = tD + 0.15 + (n * (tK - 0.35 - tD)) / 3, h = i === 5 && t > z ? Math.max(0, Math.sin(Math.min(Math.PI, (t - z) * 9))) : 0; m.position.y = TY + 0.004 + 0.06 * h; m.scale.setScalar(m.userData.s * (1 + 0.25 * h)); }); o.loeffel.visible = i !== 5;
    if (i === 0) hd.boerse(cam, t, { auf: weich(t0 + 0.15, tA + 0.15, t), zieh: weich(tE + 0.1, tF, t), motte: t - tA, y: -0.44 });
    else if (i === 1) hd.schein(cam, t, { o: [0.66, -0.86 + 0.03 * stoss(t, tFr, 0.6, 3)], gr: 1.05, dreh: -0.08, links: false });
    else if (i === 2 || i === 3 || i === 4 || i === 6) hd.zeige({}, cam, t); else hd.zeige({}, cam, t);
    o.zeige(t, cam);
  } };
} });
export const teil2 = (plan) => [versuch(plan), leise(plan)];
