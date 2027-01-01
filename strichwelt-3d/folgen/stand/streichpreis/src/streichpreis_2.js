// Folge "streichpreis", Teil 2: heute Nacht (11 bis 14), dann Geschimpfe und Geldbeutel (15 bis 19)
import { Kamera } from './folge.js';
import { redet } from './figur.js';
import * as H from './streichpreis_hilfe.js';
import { V, THREE, TV, SCH, VP, KP, KALLE, VERK, KIND, LICHT_T, LICHT_N, LICHT_L, klemm, weich, stoss, misch, effekt, schnitte, Figur, mesh } from './streichpreis_hilfe.js';

// Stift so stellen, dass die Spitze auf p liegt und der Schaft zur Hand zeigt. Ergebnis: Handort
const UP = new V(0, 1, 0);
export function fuehre(st, p, nach = [0.62, -0.34, 0.5], griff = 0.17) { const d = new V(...nach).normalize(); st.position.copy(p); st.quaternion.setFromUnitVectors(UP, d); return p.clone().addScaledVector(d, griff); }

const nacht = (plan) => ({ id: 'nacht', ab: plan.an('Denn') - 0.14, bau(R, plan, S) {
  const o = H.laden(R, 'nacht'), cam = new Kamera(44), ver = new Figur(VERK, { licht: LICHT_N }), D = new H.Daumen(o.schild), st = H.stift3d(o.W); o.scene.add(ver.g, st); D.zeige({ da: false });
  const t0 = S.ab, tM = plan.an('Mit einem dicken') - 0.1, tT = plan.an('Die tausend') - 0.12, tF = plan.an('Frei') - 0.08, tE = plan.an('erfunden') - 0.02, T = S.bis;
  // Taschenlampe: Lichtkegel, Fleck, echtes Licht
  const sp = new THREE.SpotLight(0xffe2a8, 5.5, 9, 0.36, 0.55, 1.3); sp.castShadow = false; o.scene.add(sp, sp.target);
  const beam = H.kegel([0, 0, 0], [0, -2.1, 0], 0.62, { farbe: 0xffe6b0, k: 0.22, r0: 0.05 }); o.scene.add(beam);
  const lampe = new THREE.Group(), B = new H.Bau(o.W); B.rohr('glanz', 0.03, 0.03, 0.18, [0, 0, 0], { c: 0x3a3a48 }); B.rohr('glanz', 0.05, 0.032, 0.07, [0, 0.12, 0], { c: 0xd9a020 }); lampe.add(B.fertig(), mesh(new THREE.CircleGeometry(0.045, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.5, 1.6) }), { p: [0, 0.158, 0], kind: 'noink', cast: false })); o.scene.add(lampe);
  const leuchte = (p, z) => { const d = z.clone().sub(p).normalize(); lampe.position.copy(p); lampe.quaternion.setFromUnitVectors(UP, d); sp.position.copy(p).addScaledVector(d, 0.17); sp.target.position.copy(z); sp.target.updateMatrixWorld(); beam.position.copy(sp.position); beam.quaternion.setFromUnitVectors(new V(0, -1, 0), d); };
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [-0.9, 1.1, 5.2], [1.45, 1.35, -0.4], 46], [tM, [0.3, 1.2, 4.1], [1.68, 1.3, -0.4], 46]]],
      [tM, [[tM, [1.95, 1.0, 2.7], [2.2, 1.36, 0.1], 44], [tT, [2.02, 1.08, 2.2], [2.22, 1.4, 0.1], 44]]],
      [tT, [[tT, [SCH[0] - 0.3, 1.76, 1.72], [SCH[0] + 0.02, 1.66, -0.3], 42], [tF, [SCH[0] - 0.16, 1.74, 1.6], [SCH[0] + 0.03, 1.66, -0.3], 42]]],
      [tF, [[tF, [SCH[0] + 0.15, 1.45, 3.0], [SCH[0] + 0.24, 1.42, -0.3], 46], [T, [SCH[0] + 0.25, 1.35, 3.6], [SCH[0] + 0.34, 1.32, -0.3], 46]], { schlag: 0.7 * stoss(t, tE, 0.35, 9) }]], t);
    const schr = i < 2 ? 0 : i === 2 ? klemm((t - tT) / (tF - tT - 0.06)) : 1, str = i < 3 ? 0 : weich(tE, tE + 0.22, t); o.schild.mal({ klein: false, schrift: schr, strich: str, stern: i < 3 ? 0 : 1 });
    const s = Math.sin(t * 2.4); let hr, hl;
    if (i === 0) { const u = klemm((t - t0) / (tM - t0)), x = misch(2.55, 2.0, u); ver.g.position.set(x, 0, 0.25); const p = new V(x - 0.42, 1.0 + 0.04 * s, 0.5), z = new V(misch(2.0, 1.1, u) + 0.3 * Math.sin(t * 3.1), 1.35 + 0.15 * Math.sin(t * 2.3), -0.3); leuchte(p, z); st.visible = false;
      ver.zeige({ haltung: 'geht', beine: 'schleicht', laufphase: -x / 0.7, nach: -1, schaut: Math.sin(t * 4.2) > 0.3 ? cam : z, hand: { l: { ziel: p, vor: true, form: 'faust' } }, arme: { r: 'haelthoch' }, haelt: { r: H.stiftHand }, neigung: 0.1, gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' } }, cam, t); return ende(); }
    ver.g.position.set(i === 1 ? 2.0 : 2.02, 0, i === 1 ? 0.1 : -0.05);
    if (i === 1) { const u = weich(tM, tT, t), p = new V(1.76, 0.98, 0.42); leuchte(p, new V(1.97, 1.5, 0.12)); beam.visible = false; const sp2 = new V(2.45 - 0.02 * u, 1.34 + 0.06 * u + 0.015 * s, 0.32); hr = fuehre(st, sp2, [0.1, -1, 0.05], 0.15); st.visible = true; hl = p; st.scale.setScalar(1.7); hr = sp2.clone().add(new V(0.02, -0.22, 0.01)); }
    else { st.scale.setScalar(1); st.visible = true; beam.visible = i === 3; const p = i === 2 ? o.schild.spitze(schr) : str < 1 ? o.schild.strichspitze(str) : o.schild.strichspitze(1).add(new V(0.1 * weich(tE + 0.25, tE + 0.5, t), 0.08 * weich(tE + 0.25, tE + 0.5, t), 0.1)); hr = fuehre(st, p); hl = new V(i === 2 ? 1.75 : 1.72, 1.02, i === 2 ? 0.75 : 0.35); leuchte(hl, i === 2 ? new V(SCH[0] + 0.05, 1.7, -0.3) : new V(SCH[0] + 0.1, 1.55, -0.3).lerp(new V(2.0, 1.75, 0.1), weich(tE + 0.25, tE + 0.55, t))); }
    const hell = i === 1 || (i === 3 && t > tE + 0.4);
    ver.zeige({ sichtbar: i !== 2, licht: hell ? LICHT_L : LICHT_N, haltung: 'steht', hand: { r: { ziel: hr, vor: i === 1, form: 'faust' }, l: { ziel: hl, vor: true, form: 'faust' } }, schaut: i === 1 ? (t < tM + 0.9 ? st.position : cam) : str > 0.9 ? cam : new V(1.2, 1.7, -0.3), sprechen: i === 3 ? 0.35 + 0.35 * Math.sin(t * 19) : 0, gesicht: { augen: i === 1 ? 'verrueckt' : 'boese', brauen: 'frech', mund: 'grinsen' }, kopfneig: 0.06 * Math.sin(t * 3), stoss: i === 3 ? 0.1 * Math.sin(t * 19) : 0 }, cam, t); D.zeige({ da: false }); ende();
    function ende() { o.zeige(t); }
  } };
} });

const geschimpf = (plan) => ({ id: 'geschimpf', ab: plan.an('Das Kind') - 0.14, bau(R, plan, S) {
  const o = H.laden(R, 'tag'), cam = new Kamera(44), kalle = new Figur(KALLE, { licht: LICHT_T }), ver = new Figur(VERK, { licht: LICHT_T }), kind = new Figur(KIND, { licht: LICHT_T }), D = new H.Daumen(o.schild), st = H.stift3d(o.W, true); o.scene.add(kalle.g, ver.g, kind.g, st);
  const t0 = S.ab, tA = plan.an('Tausend! Steht') - 0.12, tU = plan.an('Und Kalle') - 0.08, tS = plan.an('Starrt') - 0.06, tH = plan.an('Und holt') - 0.1, T = S.bis;
  const sp = effekt.schweiss({ ort: () => ver.kopfpunkt().add(new V(0, 0.12, 0.1)).toArray(), art: 'spritz' }); o.scene.add(sp.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [
      [t0, [[t0, [2.3, 1.2, 2.35], [2.43, 1.12, 0], 46], [tA, [2.35, 1.22, 2.0], [2.42, 1.16, 0], 46]]],
      [tA, [[tA, [1.3, 1.45, 3.3], [1.52, 1.35, -0.3], 46], [tU, [1.3, 1.5, 2.95], [1.5, 1.42, -0.3], 46]], { schlag: 0.35 * stoss(t, plan.an('da') , 0.3, 9) }],
      [tU, [[tU, [-0.15, 1.45, 1.75], [-0.48, 1.38, 0.32], 42], [tS, [-0.25, 1.46, 1.35], [-0.49, 1.42, 0.32], 42]]],
      [tS, [[tS, [SCH[0] - 0.3, 1.5, 2.7], [SCH[0], 1.5, -0.3], 44], [tH, [SCH[0] - 0.06, 1.7, 1.42], [SCH[0], 1.69, -0.3], 44]]],
      [tH, [[tH, [-0.1, 0.62, 2.9], [-0.3, 1.05, 0.2], 46], [T, [-0.2, 0.7, 2.35], [-0.32, 1.12, 0.2], 46]]]], t);
    o.L.updateMatrixWorld(true); D.zeige({ t, druck: 0.3 });
    // Verkaeufer schimpft, zeigt aufs Kind, klopft dann mit dem Stift auf die Tausend
    const tap = i === 1 ? Math.max(0, Math.sin((t - tA) * 15)) : 0, red = redet(plan, t, t0, plan.ende('da')); let hand = {};
    if (i >= 1) { const p = o.schild.wo(880, 400, 0.01 + 0.09 * tap); hand = { r: { ziel: fuehre(st, p, [0.8, 0.25, 0.3], 0.16), vor: false, form: 'faust' } }; st.visible = true; } else { st.visible = false; const w = weich(t0, t0 + 0.2, t); hand = { r: { ziel: new V(misch(2.5, 2.62, w), 1.02 + 0.03 * Math.sin(t * 16), 0.12), vor: true, form: 'finger' } }; }
    ver.g.position.set(VP[0], 0, VP[1]); ver.zeige({ haltung: 'steht', hand: { l: { ziel: D.wurzel(), vor: true, form: 'faust' }, ...hand }, schaut: i === 0 ? (t < t0 + 0.55 ? new V(3.4, 1.0, 1.6) : new V(1.9, 1.4, 3)) : i === 1 ? new V(0.9, 1.5, 2.2) : kalle.g, vorne: i === 0 ? H.stiftOhr(1) : undefined, sprechen: red, schweiss: 0.7, gesicht: { augen: 'wuetend', brauen: 'wuetend', mund: 'schrei' }, kopfneig: 0.06 * Math.sin(t * 13) * (red ? 1 : 0.2), stoss: 0.12 * red * Math.sin(t * 15) }, cam, t);
    const u = H.schmilzt(plan, t); kind.g.position.set(KP[0], 0, KP[1]); kind.zeige({ haltung: 'steht', arme: { l: 'haelt', r: 'inhueften' }, haelt: { l: H.eis(u) }, hand: { l: [-0.37, 0.74 + 0.01 * Math.sin(t * 2)] }, schaut: i === 0 ? (t < t0 + 1.1 ? ver.g : cam) : ver.g, gesicht: { augen: 'halb', brauen: 'normal', mund: 'klein' }, kopfneig: 0.06 * Math.sin(t * 2.2), neigung: 0.05 * Math.sin(t * 2) }, cam, t);
    // Kalle: erst am Fernseher, dann Geldbeutel
    const holt = i === 4 ? weich(tH + 0.1, tH + 0.55, t) : 0, auf = weich(plan.an('Geldbeutel') - 0.05, plan.an('Geldbeutel') + 0.3, t), steht = i === 4 || i === 2; kalle.g.position.set(-0.5, steht ? 0 : 0.2, steht ? 0.32 : 0.1);
    kalle.zeige({ gurt: H.druck, haltung: 'steht', beine: steht ? 'steht' : 'springt', neigung: steht ? 0.03 * Math.sin(t * 3) : 0.2 + 0.03 * Math.sin(t * 4), hand: i === 2 ? undefined : steht ? { r: [misch(0.34, 0.16, holt), misch(0.72, 1.0, holt) + 0.012 * Math.sin(t * 9) * auf], l: { ziel: o.L.localToWorld(new V(-0.3, 0.92, 0.05)), vor: false, form: 'faust' } } : { l: { ziel: o.L.localToWorld(new V(-0.69, 0.72, 0.06)), vor: true, form: 'faust' }, r: { ziel: o.L.localToWorld(new V(0.12, 0.93, 0.05)), vor: true, form: 'faust' } }, haelt: steht && holt > 0.25 ? { r: H.beutel(auf) } : undefined, schaut: i === 2 ? new V(0.5, 1.5, 1.6) : steht && t > tH + 0.5 ? cam : new V(1.1, 1.7, 1.2), gesicht: i === 2 ? { augen: 'gross', brauen: 'hoch', mund: 'o' } : { augen: steht && t > plan.an('raus') - 0.1 ? 'strahlend' : 'gross', brauen: 'hoch', mund: 'grinsen' }, kopfneig: 0.05 * Math.sin(t * 2.6) }, cam, t);
    o.kunden(cam, t, { schreck: t0 }); sp.zeige(t, cam); o.zeige(t);
  } };
} });
export const teil2 = (plan) => [nacht(plan), geschimpf(plan)];
