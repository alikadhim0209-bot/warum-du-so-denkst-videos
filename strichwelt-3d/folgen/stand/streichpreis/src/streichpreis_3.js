// Folge "streichpreis", Teil 3: Handy (20 bis 22), Daumen (23 bis 28), Stift und Eis (29 bis 32)
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import * as H from './streichpreis_hilfe.js';
import { V, THREE, TV, SCH, VP, KP, KALLE, VERK, KIND, LICHT_T, klemm, weich, stoss, misch, effekt, schnitte, Figur, mesh, canvasTex } from './streichpreis_hilfe.js';
const PB = 900, PH = 1680, F9 = '"Libre Franklin"';

// Blick in den Laden als Bild (Foto). Gibt Zeichenflaeche zurueck
function ablichten(R, scene, cam, b = PB, h = PH) {
  const rr = R.isWebGLRenderer ? R : R.renderer || R.gl || R; const rt = new THREE.WebGLRenderTarget(b, h, { samples: 4 }), alt = rr.getRenderTarget(), vp = new THREE.Vector4(); rr.getViewport(vp); cam.aspect = b / h; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); rr.setRenderTarget(rt); rr.clear(); rr.render(scene, cam); const a = new Uint8Array(b * h * 4); rr.readRenderTargetPixels(rt, 0, 0, b, h, a); rr.setRenderTarget(alt); rt.dispose();
  const c = document.createElement('canvas'); c.width = b; c.height = h; const x = c.getContext('2d'), I = x.createImageData(b, h); for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) { const p = ((h - 1 - j) * b + i) * 4, q = (j * b + i) * 4; for (let k = 0; k < 3; k++) { const v = a[p + k] / 255; I.data[q + k] = 255 * Math.min(1, v <= 0.0031 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055); } I.data[q + 3] = 255; } x.putImageData(I, 0, 0); return c;
}
const grossEis = (c, x, y, s, u, sorte, t = 0, tropft = false) => { c.save(); c.translate(x, y); c.scale(s, s); H.eis(u, sorte, 0.75, tropft)(c, { t }); c.fillStyle = '#17131c'; c.beginPath(); c.arc(0, 4.6, 4.3, 0, 7); c.fill(); c.lineWidth = 4; c.strokeStyle = '#17131c'; c.beginPath(); c.moveTo(-1, 5); c.quadraticCurveTo(-7, 13, -15, 32); c.stroke(); c.restore(); };
const leiste = (c, s, farbe = '#17131c') => { c.fillStyle = 'rgba(255,255,255,.94)'; c.fillRect(0, 0, PB, 190); c.fillStyle = farbe; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 112px ${F9}`; c.fillText(s, PB / 2, 102, PB - 60); };
// Fotos: Schild ohne Zettel, davor riesiges Eis
function fotos(R, o) {
  const k = new THREE.PerspectiveCamera(40, PB / PH, 0.1, 60), mach = (preis, sorte, titel, pos, ziel) => { o.schild.mal({ zettel: false, preis, klein: false }); o.zeige(3); k.position.set(...pos); k.lookAt(new V(...ziel)); const c = ablichten(R, o.scene, k), x = c.getContext('2d'); leiste(x, titel); grossEis(x, 320, 1420, 33, 0.03, sorte); return c; };
  const a = mach('500 €', 'gestern', 'GESTERN', [SCH[0] + 0.05, 1.35, 2.35], [SCH[0] - 0.02, 1.1, -0.3]), b = mach('480 €', 'woche', 'LETZTE WOCHE', [SCH[0] - 0.25, 1.4, 2.3], [SCH[0] - 0.05, 1.11, -0.3]); o.schild.mal({}); return { a, b };
}
const haende = (hd, sicht, H2, cam, t) => { hd.g.visible = !!sicht; if (sicht) hd.zeige(H2, cam, t); };
const schirm = () => canvasTex(PB, PH, (c) => { c.fillStyle = '#222'; c.fillRect(0, 0, PB, PH); });

// ---------- 20 bis 22 ----------
const handyszene = (plan) => ({ id: 'handy', ab: plan.an('Da zieht') - 0.12, bau(R, plan, S) {
  const o = H.laden(R, 'tag'), F = fotos(R, o), cam = new Kamera(44), kalle = new Figur(KALLE, { licht: LICHT_T }), ver = new Figur(VERK, { licht: LICHT_T }), kind = new Figur(KIND, { licht: LICHT_T }), D = new H.Daumen(o.schild), T = schirm(), ph = H.handy(o.W, T), hd = new H.IchHaende({ licht: LICHT_T }); o.scene.add(kalle.g, ver.g, kind.g, ph, hd.g); let key = '';
  const t0 = S.ab, tG = plan.an('Foto von gestern') - 0.1, tW = plan.an('Foto von letzter') - 0.05, tV = plan.an('vierhundertachtzig') - 0.12, TE = S.bis;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const zk = new V(1.95, 1.18, 2.35), i = schnitte(cam, [
      [t0, [[t0, [2.35, 0.85, 2.5], [KP[0] - 0.05, 0.8, 0.4], 44], [tG, [2.55, 0.92, 2.05], [KP[0] - 0.02, 0.84, 0.4], 44]]],
      [tG, [[tG, [zk.x, zk.y + 0.02, zk.z + 1.12], [zk.x, zk.y - 0.03, zk.z], 44], [tW, [zk.x, zk.y + 0.02, zk.z + 0.98], [zk.x, zk.y - 0.03, zk.z], 44]]],
      [tW, [[tW, [zk.x, zk.y + 0.02, zk.z + 0.96], [zk.x, zk.y - 0.03, zk.z], 44], [tV, [zk.x, zk.y + 0.02, zk.z + 0.92], [zk.x, zk.y - 0.02, zk.z], 44], [tV + 0.45, [zk.x + 0.015, zk.y + 0.09, zk.z + 0.62], [zk.x + 0.012, zk.y + 0.075, zk.z], 44], [TE, [zk.x + 0.015, zk.y + 0.09, zk.z + 0.58], [zk.x + 0.012, zk.y + 0.075, zk.z], 44]]]], t);
    D.zeige({ t, druck: 0.3 }); const nah = i > 0, wi = weich(tW + 0.12, tW + 0.5, t);
    kalle.g.position.set(-0.5, 0, 0.32); kalle.zeige({ gurt: H.druck, sichtbar: !nah, haltung: 'steht', haelt: { r: H.beutel(1) }, hand: { r: [0.16, 1.0] }, schaut: kind.g, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'klein' } }, cam, t);
    ver.g.position.set(VP[0], 0, VP[1]); ver.zeige({ haltung: 'steht', hand: { l: { ziel: D.wurzel(), vor: true, form: 'faust' } }, arme: { r: 'haelt' }, haelt: { r: H.stiftHand }, schaut: nah ? cam : kind.g, schweiss: 0.9, gesicht: { augen: 'weit', brauen: 'traurig', mund: 'zaehne' }, kopfneig: 0.03 * Math.sin(t * 16) }, cam, t);
    const u = H.schmilzt(plan, t), zieh = weich(plan.an('Mädchen', 2) - 0.1, plan.an('Handy') + 0.05, t), hoch = weich(plan.an('Handy') + 0.05, plan.an('Handy') + 0.4, t); kind.g.position.set(KP[0], 0, KP[1]);
    kind.zeige({ sichtbar: !nah, haltung: 'steht', arme: { l: 'haelt', r: 'haelt' }, haelt: { l: H.eis(u), ...(zieh > 0.35 ? { r: H.handyKlein } : {}) }, hand: { l: [-0.37, 0.74 + 0.01 * Math.sin(t * 2)], r: [misch(0.16, 0.34, hoch), misch(misch(0.4, 0.5, zieh), 0.84, hoch)] }, schaut: t < t0 + 0.7 ? new V(1.2, 1, 2.6) : cam, gesicht: { augen: 'offen', brauen: hoch > 0.5 ? 'frech' : 'normal', mund: hoch > 0.5 ? 'grinsen' : 'laecheln' }, kopfneig: 0.06 * Math.sin(t * 2.2) }, cam, t);
    ph.visible = nah; if (nah) { const w = 0.012 * Math.sin(t * 2.1); ph.position.copy(zk).add(new V(0, w * 0.5, 0)); ph.rotation.set(-0.04, 0.03 * Math.sin(t * 1.4), w); ph.updateMatrixWorld(true); const k2 = wi.toFixed(3); if (k2 !== key) { key = k2; const c = T.image.getContext('2d'); c.fillStyle = '#17131c'; c.fillRect(0, 0, PB, PH); c.drawImage(F.a, -wi * (PB + 40), 0); c.drawImage(F.b, (1 - wi) * (PB + 40), 0); T.needsUpdate = true; } }
    // rechts haelt und wischt mit dem Daumen, links bleibt das Eis
    const wisch = weich(tW - 0.15, tW + 0.1, t) * (1 - weich(tW + 0.5, tW + 0.9, t)), zug = weich(tW + 0.1, tW + 0.48, t) * (1 - weich(tW + 0.5, tW + 0.9, t)); haende(hd, nah, { l: { ziel: [-0.74, -0.78 + 0.012 * Math.sin(t * 2) - 0.6 * weich(tV, tV + 0.4, t)], von: [-0.95, -1.3], haelt: H.eis(u) }, r: { ziel: ph.localToWorld(new V(0.16 - 0.03 * wisch - 0.06 * zug, -0.2 + 0.03 * wisch, 0.02)), form: 'finger', zeig: 1.75 + 0.35 * wisch + 0.3 * zug } }, cam, t);
    o.kunden(cam, t, { schreck: t0, da: true }); o.zeige(t);
  } };
} });

// ---------- 23 bis 28 ----------
const daumen = (plan) => ({ id: 'daumen', ab: plan.an('Kalle schaut') - 0.12, bau(R, plan, S) {
  const o = H.laden(R, 'tag'), cam = new Kamera(44), kalle = new Figur(KALLE, { licht: LICHT_T }), ver = new Figur(VERK, { licht: LICHT_T }), kind = new Figur(KIND, { licht: LICHT_T }), D = new H.Daumen(o.schild), hd = new H.IchHaende({ licht: LICHT_T }); o.scene.add(kalle.g, ver.g, kind.g, hd.g);
  const t0 = S.ab, tU = plan.an('Unten') - 0.1, tE = plan.an('Er schiebt') - 0.08, tS = plan.an('schiebt'), tW = plan.an('weg'), tD = plan.an('Da steht') - 0.1, tN = plan.an('Niedrigster') - 0.05, tA = plan.an('Vierhundertachtzig', 2) - 0.1, tB = plan.an('Das muss') - 0.1, T = S.bis, E = H.ECKE;
  const gl = effekt.schreck ? effekt.schreck({ ort: () => kalle.kopfpunkt().toArray(), t0: tA }) : null; if (gl) o.scene.add(gl.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    o.g.updateMatrixWorld(true); const ec = o.schild.wo(E[0] + E[2] / 2, E[1] + E[3] / 2), i0 = t < tD ? 0 : 3, dk = D.zeige({ da: i0 < 3, weg: weich(tS + 0.1, tW + 0.12, t), t, druck: 0.5 + 0.4 * Math.sin(t * 9) }).kuppe();
    const i = schnitte(cam, [
      [t0, [[t0, [0.4, 1.35, 2.6], [0.5, 1.25, -0.1], 46], [tU, [0.6, 1.3, 2.15], [0.72, 1.2, -0.1], 46]]],
      [tU, [[tU, [SCH[0] + 0.05, 1.3, 1.5], [SCH[0] + 0.08, 1.2, -0.3], 42], [plan.an('klebt'), [ec.x, ec.y + 0.12, 0.72], [ec.x, ec.y - 0.03, -0.3], 42], [tE, [ec.x, ec.y + 0.1, 0.6], [ec.x, ec.y - 0.03, -0.3], 42]]],
      [tE, [[tE, [1.3, 1.3, 3.2], [1.3, 1.16, -0.2], 44], [tD, [1.32, 1.2, 2.55], [1.36, 1.1, -0.2], 44]]],
      [tD, [[tD, [ec.x - 0.05, ec.y + 0.08, 1.1], [ec.x - 0.05, ec.y - 0.02, -0.3], 42], [tN, [ec.x, ec.y + 0.02, 0.47], [ec.x, ec.y - 0.03, -0.3], 42], [tA, [ec.x, ec.y + 0.02, 0.42], [ec.x, ec.y - 0.035, -0.3], 42]]],
      [tA, [[tA, [0.75, 1.3, 1.9], [0.52, 1.36, 0.1], 42], [tB, [0.72, 1.32, 1.35], [0.52, 1.4, 0.1], 42]], { schlag: 0.6 * stoss(t, tA + 0.05, 0.35, 9) }],
      [tB, [[tB, [1.5, 1.5, 5.9], [1.68, 1.15, -0.4], 46], [T, [1.55, 1.45, 5.3], [1.72, 1.1, -0.4], 46]]]], t);
    // Kalle: kommt zum Schild, schiebt den Daumen weg
    const geh = weich(t0, t0 + 1.1, t), x = i === 0 ? misch(-0.3, 0.42, geh) : 0.5, rein = weich(tE, tS + 0.12, t), raus = weich(tW + 0.2, tD + 0.3, t), nah = i === 1 || i === 3; kalle.g.position.set(x, 0, 0.3);
    const stups = dk.clone().add(new V(-0.03, 0.03, 0.03));
    kalle.zeige({ gurt: H.druck, sichtbar: !nah, haltung: i === 0 && geh < 0.98 ? 'geht' : 'steht', laufphase: x / 0.96, neigung: i === 0 ? 0.22 * weich(t0 + 0.9, t0 + 1.4, t) : i === 2 ? 0.2 : 0.02, nach: i === 0 && geh < 0.98 ? 1 : undefined, haelt: i < 2 ? { l: H.beutel(0) } : i < 4 ? { l: H.beutel(0) } : undefined, hand: i === 2 ? { r: { ziel: new V(0.95, 0.95, 0.4).lerp(stups, rein).lerp(new V(0.95, 1.0, 0.35), raus), vor: true, form: 'finger' }, l: [-0.3, 0.72] } : i < 2 ? { l: [-0.3, 0.72] } : undefined, arme: i === 4 ? { l: 'haareraufen', r: 'haareraufen' } : i === 5 ? 'verschraenkt' : undefined, schaut: i === 0 ? o.schild.wo(900, 1200, 0.9) : i === 2 ? new V(1.3, 1.0, 0.9) : i === 4 ? (t < tA + 0.35 ? new V(1.3, 1.2, 1.1) : cam) : ver.g, gesicht: i === 4 ? { augen: 'weit', brauen: 'hoch', mund: 'offen' } : i === 5 ? { augen: 'wuetend', brauen: 'wuetend', mund: 'traurig' } : { augen: 'offen', brauen: i === 2 ? 'frech' : 'hoch', mund: 'klein' }, sprechen: i === 4 ? redet(plan, t, tA, plan.ende('Vierhundertachtzig', 2)) : 0, kopfneig: 0.05 * Math.sin(t * 3) }, cam, t);
    haende(hd, i === 3 && t > tN - 0.3, { abstand: 0.24, r: { ziel: o.schild.wo(E[0] + misch(0.1, 0.96, klemm((t - tN) / (tA - tN))) * E[2], E[1] + E[3] + 78, 0.02), form: 'finger', zeig: 1.45 } }, cam, t);
    // Verkaeufer wird kleiner und kleiner
    const schrumpf = i === 5 ? weich(tB, T - 0.2, t) : 0; ver.g.position.set(VP[0] + (i === 5 ? 0.1 : 0), 0, VP[1]); ver.zeige({ sichtbar: i !== 3, haltung: 'steht', hand: i < 3 ? { l: { ziel: D.wurzel(), vor: true, form: 'faust' } } : undefined, arme: i === 5 ? { l: 'haengt', r: 'locker' } : { r: 'haelt' }, haelt: { r: H.stiftHand }, beine: schrumpf > 0.1 ? 'hockt' : 'steht', versatz: [0, -0.18 * schrumpf], schaut: i === 2 ? (t < tS ? new V(0.9, 1.6, 2) : D.wurzel()) : i === 5 ? cam : kalle.g, schweiss: 1, gesicht: { augen: 'weit', brauen: 'traurig', mund: i === 2 ? 'zaehne' : 'traurig' }, kopfneig: 0.04 * Math.sin(t * 17), stoss: 0.06 * Math.sin(t * 19) }, cam, t);
    const u = H.schmilzt(plan, t); kind.g.position.set(KP[0], 0, KP[1]); kind.zeige({ sichtbar: !nah, haltung: 'steht', arme: { l: 'haelt', r: 'haelt' }, haelt: { l: H.eis(u), r: H.handyKlein }, hand: { l: [-0.37, 0.74 + 0.01 * Math.sin(t * 2)], r: [0.34, 0.7] }, schaut: i === 5 ? new V(1.6, 1.2, 2.4) : kalle.g, gesicht: { augen: 'offen', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.06 * Math.sin(t * 2.2) }, cam, t);
    o.kunden(cam, t, { schreck: t0, nah: klemm((t - tE) / (tB + 1.0 - tE)) }); if (gl) gl.zeige(t, cam); o.zeige(t);
  } };
} });

// ---------- 29 bis 32 ----------
const ende = (plan) => ({ id: 'ende', ab: plan.an('Dem Verkäufer') - 0.12, bau(R, plan, S) {
  const o = H.laden(R, 'tag'), cam = new Kamera(44), kalle = new Figur(KALLE, { licht: LICHT_T }), ver = new Figur(VERK, { licht: LICHT_T }), kind = new Figur(KIND, { licht: LICHT_T }), D = new H.Daumen(o.schild), st = H.stift3d(o.W, true), T = schirm(), ph = H.handy(o.W, T), hd = new H.IchHaende({ licht: LICHT_T }); o.scene.add(kalle.g, ver.g, kind.g, st, ph, hd.g); D.zeige({ da: false });
  const t0 = S.ab, tF = plan.an('fällt', 1), tA = plan.an('Hand'), tW = plan.an('Warum') - 0.12, tM = plan.an('Mach ich') - 0.1, tI = plan.an('Ich fotografiere') - 0.1, tK = plan.an('Eis', 2) + 0.06, TE = plan.dauer;
  const P = new V(2.02, 1.3, 1.55), foto = new THREE.PerspectiveCamera(42, PB / PH, 0.1, 60); 
    return { scene: o.scene, look: o.look, cam, zeige(t) {
    const zu = weich(tK + 0.22, tK + 0.62, t);
    const i = schnitte(cam, [
      [t0, [[t0, [2.0, 0.3, 2.9], [2.22, 0.86, -0.1], 46], [tW, [2.15, 0.3, 2.3], [2.26, 0.74, -0.1], 46]], { schlag: 0.25 * stoss(t, tA, 0.25, 10) }],
      [tW, [[tW, [1.95, 1.45, 1.9], [2.1, 1.28, -0.3], 44], [tM, [2.0, 1.45, 1.4], [2.1, 1.34, -0.3], 44]]],
      [tM, [[tM, [2.35, 0.92, 2.0], [KP[0] - 0.12, 0.82, 0.4], 42], [tI, [2.45, 0.95, 1.7], [KP[0] - 0.12, 0.85, 0.4], 42]]],
      [tI, [[tI, [P.x, P.y + 0.02, P.z + 1.25], [P.x, P.y - 0.03, P.z], 44], [tK + 0.22, [P.x, P.y + 0.01, P.z + 1.05], [P.x, P.y - 0.02, P.z], 44], [tK + 0.62, [P.x, P.y, P.z + 0.64], [P.x, P.y, P.z], 44], [TE, [P.x, P.y, P.z + 0.6], [P.x, P.y, P.z], 44]]]], t);
    // Stift: faellt aus der Hand, prallt auf, kullert nach vorn
    const fa = tF + 0.16, L = tA - 0.02, h0 = new V(2.62, 0.95, 0.15), q = klemm((t - fa) / (L - fa)), roll = t > L ? 1 - Math.exp(-(t - L) * 1.6) : 0, hop = t > L ? 0.09 * Math.abs(Math.sin(Math.min((t - L) * 9, 6.28))) * Math.exp(-(t - L) * 3.2) : 0;
    st.visible = t > fa || i > 0; st.position.set(misch(h0.x, 2.42, q) - 0.16 * roll, t < L ? misch(h0.y, 0.03, q * q) : 0.03 + hop, misch(h0.z, 0.42, q) + 0.45 * roll); st.rotation.set(t < L ? q * 7 : Math.PI / 2, 0, t < L ? q * 3 : 1.35 + roll * 0.5); if (t > L) st.rotateY(roll * 14);
    const red = redet(plan, t, tW, plan.ende('Preise')), klar = i === 1;
    ver.g.position.set(VP[0], 0, VP[1]); const zs = Math.sin(t * 17);
    const pv = { haltung: 'steht', arme: i === 0 ? { l: 'haengt', r: 'haelt' } : i === 1 ? { l: 'haendehoch', r: 'haendehoch' } : { l: 'haareraufen', r: 'haareraufen' }, hand: i === 0 ? { r: { ziel: t < fa ? h0 : h0.clone().add(new V(0, 0.05, 0)), vor: true, form: t < fa ? 'faust' : 'offen' } } : undefined, haelt: i === 0 && t <= fa ? { r: H.stiftHand } : undefined, schaut: i === 0 ? (t < fa ? cam : st.position) : i === 1 ? new V(2.5, 1.2, 2.2) : cam, sprechen: red, schweiss: 1, traenen: i === 1 ? 0.5 : 0, gesicht: { augen: 'weit', brauen: 'traurig', mund: i === 3 ? 'schrei' : 'traurig' }, kopfneig: 0.04 * zs + (klar ? 0.06 * Math.sin(t * 5) : 0), stoss: 0.05 * zs };
    const u = H.schmilzt(plan, t), sagt = redet(plan, t, tM, plan.ende('nicht', 2) || tI); kind.g.position.set(KP[0], 0, KP[1]);
    kind.zeige({ sichtbar: i === 1 || i === 2, haltung: 'steht', arme: { l: 'haelt', r: 'haelt' }, haelt: { l: H.eis(u), r: H.handyKlein }, hand: { l: [-0.37, 0.74 + 0.01 * Math.sin(t * 2)], r: [0.34, 0.7] }, schaut: i === 2 ? (t < plan.an('sagt') ? new V(1.9, 1.3, 2) : cam) : ver.g, sprechen: i === 2 ? sagt : 0, gesicht: { augen: i === 2 && t > plan.an('sagt') ? 'halb' : 'offen', brauen: 'normal', mund: 'laecheln' }, kopfneig: 0.06 * Math.sin(t * 2.2) }, cam, t);
    const kl = (c2) => { const laeuft = i === 3; kalle.g.position.set(0.5, 0, 0.3); kalle.zeige({ gurt: H.druck, sichtbar: !laeuft, haltung: 'verschraenkt', schaut: ver.g, gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'traurig' }, kopfneig: 0.04 * Math.sin(t * 2) }, c2, t); };
    kl(cam); ver.zeige(pv, cam, t); o.kunden(cam, t, { schreck: t0, nah: 1 });
    // Handy auf das Eis: Livebild, dann eingefrorenes Foto
    ph.visible = i === 3; if (i === 3) {
      const tt = Math.min(t, tK); ph.position.copy(P).add(new V(0.004 * Math.sin(t * 2) * (1 - zu), 0.006 * Math.sin(t * 2.6) * (1 - zu), 0)); ph.rotation.set(0, 0, 0.02 * Math.sin(t * 1.7) * (1 - zu)); ph.updateMatrixWorld(true);
      const c = T.image.getContext('2d'); if (!this.fk) { ph.visible = false; hd.g.visible = false; foto.position.set(1.7, 1.45, 2.4); foto.lookAt(new V(2.34, 1.12, -0.34)); ver.zeige(pv, foto, t); this.fk = ablichten(R, o.scene, foto); ver.zeige(pv, cam, t); ph.visible = true; }
      const dx = 10 * Math.sin(tt * 2.2), dy = 8 * Math.sin(tt * 3.1); c.drawImage(this.fk, -30 + dx, -40 + dy, PB + 60, PH + 80); grossEis(c, 560 + dx * 2, 1420 + dy * 2, 34, H.schmilzt(plan, tt), 'heute', tt, true);
      if (t < tK) { c.strokeStyle = '#ffffff'; c.lineWidth = 10; const s = 1 + 0.02 * Math.sin(t * 9), a = 300 * s; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(570 + sx * a, 1060 + sy * (a + 40) - sy * 90); c.lineTo(570 + sx * a, 1060 + sy * (a + 40)); c.lineTo(570 + sx * a - sx * 90, 1060 + sy * (a + 40)); c.stroke(); } c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, PH - 210, PB, 210); c.fillStyle = '#fff'; c.beginPath(); c.arc(PB / 2, PH - 105, 74, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = '#17131c'; c.beginPath(); c.arc(PB / 2, PH - 105, 60, 0, 7); c.stroke(); } else { const b = Math.max(0, 1 - (t - tK) / 0.3); if (b > 0) { c.fillStyle = `rgba(255,255,255,${b})`; c.fillRect(0, 0, PB, PH); } } T.needsUpdate = true; }
    const druckt = weich(tK - 0.35, tK - 0.05, t) * (1 - weich(tK + 0.08, tK + 0.25, t)), weg = zu * 0.6; haende(hd, i === 3 && zu < 0.9, { r: { ziel: ph.localToWorld(new V(misch(0.16, 0.07, druckt) + weg, -0.22 - weg, 0.02)), form: 'finger', zeig: misch(1.7, 2.45, druckt) } }, cam, t);
    o.zeige(t);
  } };
} });
export const teil3 = (plan) => [handyszene(plan), daumen(plan), ende(plan)];
