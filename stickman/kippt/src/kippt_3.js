// Folge "kippt", Nr. 10 bis 13: Links zu tief, unter der Buehne, Turm im Zeitraffer, Zylinder.
import * as THREE from 'three';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { kram, haltung, steht3, kniet3, mische3, v3, UP, aulaort, aula, aulatuer, kulisse, Buehne, Turm, Koenig, setzeKoenig, kostuemkiste, zustand, zeiten, lichtstaub, kegel, BEINE, Bau } from './kippt_hilfe.js';
import { V, TAU, w3, glatt, glattV, puls, figur, wanduhr, saal, staubwolke, hutding, notenblaetter } from './kippt_teile.js';

// ---------- Nr. 10: "Links zu tief?" Bleistift zeigt links, wandert nach rechts, ihre Augen leuchten ----------
export function links(R, plan, S) {
  const o = aulaort(R, { sonne: [-5, 8, 7], kraft: 2.2, hemi: 1.5, fokus: [0, 0, 0.8] }), cam = new Kamera(52), sc = o.scene; aula(o); aulatuer(o); kulisse(o, { loch: true }); kostuemkiste(o); const b = new Buehne(o), k = new Koenig(o), l = figur(o, 'lehrerin', { sonne: [-0.45, 0.7, 0.6] }), uhr = wanduhr(o), st = lichtstaub(60, [-2, 2.4, 0.4, 2.8, -2, 2], { gross: 0.012, k: 0.6 }); o.dazu(k.g); sc.add(st); const t1 = plan.an('tief') - 0.12, da = plan.ende('zu tief') - 0.1;
  return { scene: sc, look: { ...o.look, vig: 0.36 }, cam, zeige(t) {
    const Z = zustand(t, plan), f = weich(t1, da + 0.1, t), jub = weich(da - 0.02, da + 0.14, t), hop = 0.07 * Math.sin(Math.PI * klemm((t - da) / 0.26)); b.zeige(Z); uhr.stelle(Z.uhr);
    cam.stelle([[0, [misch(0.0, 0.32, f), 1.24, misch(4.75, 4.45, weich(S.ab, S.bis, t))], [misch(0.06, 0.24, f), 1.12, 0.6], 52]], t, { wackeln: 0.006, rollen: -0.015 * (1 - f) });
    setzeKoenig(k, Z, { wind: [0, -0.1, -0.15], kippt: [0, 0.015 * Math.sin(t * 2.2)], auge: [misch(-0.6, 0.7, f), 0.15], krone: [0, 0.01, 0.06] });
    // Bleistift: Bogen vor dem Bauch entlang, nie vor dem Gesicht
    const p = v3(0.38, 0, 1.5), hr = glattV([[S.ab, [-0.02, 0.98, 1.95]], [t1, [-0.04, 0.93 + 0.0, 1.95]], [misch(t1, da, 0.55), [0.42, 0.84, 2.04]], [da + 0.04, [0.86, 1.02, 1.86]], [S.bis, [0.85, 1.07, 1.84]]], t); hr.y += 0.02 * Math.sin(t * 14) * (1 - f); const sp = v3(-1, -0.42, 0.1).lerp(v3(0.55, 1, 0.1), f), d = v3(misch(-0.25, 0.25, f), 0, 1).normalize();
    l.zeige(steht3(l.s, p.clone().setY(hop), d, { lehn: 0.04, hand: { l: p.clone().add(v3(misch(0.33, 0.3, f), misch(0.7, 0.62, f), 0.14)), r: hr }, blick: v3(misch(-1.6, 1.9, f), misch(0.75, 1.0, f), 3.0).lerp(v3(0.75, 1.25, 4.4), jub), kippt: 0.05 * (1 - f) - 0.04 * f }), cam, t, { sa: sp, gesicht: t < t1 + 0.1 ? { augen: 'offen', brauen: 'skeptisch', mund: 'offen', sprechen: 0.35 + 0.35 * Math.sin(t * 19), blick: [-0.6, 0.35] } : jub < 0.5 ? { augen: 'gross', brauen: 'hoch', mund: 'o', blick: [0.6, 0.2] } : { augen: 'strahlend', brauen: 'hoch', maul: 0.6, froh: 1 }, kopfopt: { stauch: 0.06 * stoss(t, da, 0.4, 5) } });
    st.userData.zeig(t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 11: unter der Buehne entlang bis zur geschlossenen Schuerze, dann hinaus: rechts kracht die Kiste drauf ----------
export function drunter(R, plan, S) {
  const o = aulaort(R, { sonne: [-4, 7, 8], kraft: 2.2, hemi: 1.45, fokus: [0, 0, 0.4] }), cam = new Kamera(70), sc = o.scene; aula(o); aulatuer(o); kulisse(o, { loch: true }); const b = new Buehne(o), T0 = new Turm(o, b), k = new Koenig(o), p = figur(o, 'papa'), T = zeiten(plan), zu = T.kiste, wolke = staubwolke(o, 7), riesel = lichtstaub(70, [-1.0, 1.0, 0.02, 0.42, -0.8, 0.8], { gross: 0.012, k: 1, farbe: 0xffe2b0 }); o.dazu(k.g); sc.add(riesel);
  // Kram unter der Buehne: Ball, Kreide, vergessener Fetzen. Nichts davon weist auf den Keil hin
  const B = new Bau(o.W); B.geo('glanz', new THREE.SphereGeometry(0.09, 24, 16), { p: [-0.28, 0.09, -0.35], c: 0xffc62a }); B.geo('farbe', new THREE.TorusGeometry(0.0905, 0.008, 8, 32), { p: [-0.28, 0.09, -0.35], r: [0.4, 0.5, 0], c: 0xd8283c }); B.rohr('farbe', 0.016, 0.016, 0.11, [-0.5, 0.016, 0.42], { c: 0xfffdf6, n: 10, r: [Math.PI / 2, 0, 0.6] }); B.rohr('farbe', 0.016, 0.016, 0.09, [-0.36, 0.016, 0.5], { c: 0x7ad0ff, n: 10, r: [Math.PI / 2, 0, -0.5] }); o.dazu(B.fertig()); kram(o, [['schwert', 0.3, 2.3, 0.35], ['eimer', 0.85, 1.95, 0.4, 0x2f8ee0], ['rolle', 0.1, 2.75, -0.2, 0x9a5fd8], ['buch', 0.75, 2.7, 0.5, 0x4fb85e]]);
  return { scene: sc, look: { ...o.look, vig: 0.4 }, cam, zeige(t) {
    const Z = zustand(t, plan), ruck = stoss(t, zu, 0.6, 5); b.zeige(Z); T0.zeige(Z, { t }); const r1 = zu - 0.58;
    cam.stelle([[0, glatt([[S.ab, [-1.95, 0.3, 0.5]], [r1 - 0.1, [-1.0, 0.22, 0.34]], [r1 + 0.1, [-0.55, 0.3, 1.2]], [zu - 0.18, [0.3, 1.14, 4.95]], [S.bis, [0.34, 1.12, 4.75]]], t), glatt([[S.ab, [0.7, 0.24, -0.25]], [r1 - 0.1, [0.75, 0.24, -0.05]], [r1 + 0.1, [0.6, 0.4, 0.0]], [zu - 0.18, [0.49, 0.98, 0]], [S.bis, [0.5, 0.95, 0]]], t), glatt([[S.ab, 70], [r1, 70], [zu - 0.18, 58], [S.bis, 57]], t)]], t, { wackeln: 0.006, schlag: ruck * 1.0 });
    setzeKoenig(k, Z, { wind: [0, -0.1, -0.1], kippt: [-0.05 * ruck, 0.05 * ruck], auge: [0.7, 0], krone: [0, 0.01 + 0.14 * Math.abs(ruck), 0.06 + 0.2 * ruck] });
    // Papa laesst die Kiste fallen und springt zurueck, Lehrerin zeigt drauf
    const ab = weich(zu - 0.14, zu + 0.02, t), pp = v3(1.42 + 0.06 * ab, 0.1 * Math.sin(Math.PI * klemm((t - zu) / 0.3)), 0.5), kh = Z.auf(0.52, 0.26, 0.55 + 0.9 * (1 - klemm(Z.turm))); p.zeige(steht3(p.s, pp, v3(-0.8, 0, 0.5).normalize(), { lehn: 0.02 - 0.08 * ab, hand: { l: v3(0.98, 1.42, 0.55).lerp(pp.clone().add(v3(-0.3, 0.95, 0.42)), ab), r: v3(1.0, 1.42, 0.12).lerp(pp.clone().add(v3(0.42, 1.0, 0.1)), ab) }, blick: v3(0.3, 0.9, 1.4) }), cam, t, { gesicht: t < zu ? { augen: 'gekniffen', mund: 'zaehne' } : { augen: 'weit', brauen: 'hoch', maul: 0.6 }, kopfopt: { stauch: 0.1 * ruck, schweiss: 1 } }); void kh;
    riesel.userData.zeig(t); riesel.position.y = 0; wolke(v3(0.6, 0.02, 0.95), t < zu ? 0 : (t - zu) / 0.6, 0.6); o.zeige(t, cam);
  } };
}

// ---------- Nr. 12: Zeitraffer. Der Turm waechst in vier Spruengen, Saal, Uhr und Fensterlicht springen mit ----------
export function zeitraffer(R, plan, S) {
  const o = aulaort(R, { sonne: [-6, 8, 6], kraft: 2.3, hemi: 1.5, fokus: [0.2, 0, 0.6], schatten: 7 }), cam = new Kamera(50), sc = o.scene, A = aula(o); aulatuer(o); kulisse(o, { loch: true }); kostuemkiste(o); const b = new Buehne(o), T0 = new Turm(o, b), k = new Koenig(o), p = figur(o, 'papa', { sonne: [-0.5, 0.7, 0.5] }), l = figur(o, 'lehrerin', { sonne: [-0.5, 0.7, 0.5] }), uhr = wanduhr(o), P = saal(o, { bis: 1, halb: 3, stimmung: 'ruhig', rangfolge: (i) => [0.2, 0.3, 0.5, 0.95, 0.9, 0.3, 0.4][i] }), T = zeiten(plan), st = lichtstaub(60, [-2, 2.4, 0.4, 3.2, -2, 2.4], { gross: 0.012, k: 0.6 }); o.dazu(k.g); sc.add(st);
  return { scene: sc, look: { ...o.look, vig: 0.36 }, cam, zeige(t) {
    const Z = zustand(t, plan), n = Math.max(1, Z.turm), g = Math.floor(n + 1e-6), u = n - g; b.zeige(Z); T0.zeige(Z, { t }); A.abend(Z.abend); uhr.stelle(Z.uhr); P.zeige(Z.saal); P.P.userData.stimmung(u > 0.02 ? 'luft' : 'ruhig');
    const f = weich(T.turm0 - 0.1, T.turm1 + 0.15, t), lan = Array.from({ length: 4 }, (_, i) => stoss(t, T.turm0 + 0.2 + ((i + 1 / 2.6) * (T.turm1 - T.turm0 - 0.2)) / 4, 0.4, 7)).reduce((a, x) => a + x, 0);
    cam.stelle([[0, [misch(-0.3, -0.05, f), misch(1.7, 2.65, f ** 0.6), misch(6.6, 7.0, f) - 0.5 * klemm((t - T.turm1 - 0.05) / 0.9) ** 1.3], [misch(0.12, 0.08, f), misch(1.1, 1.5, f), 0], misch(56, 58, f)]], t, { wackeln: 0.005, schlag: lan * 0.45 });
    setzeKoenig(k, Z, { wind: [0, -0.1, -0.1], kippt: [-0.03 * lan, 0.03 * lan], auge: [0.6, -0.2 - 0.6 * f], krone: [0, 0.01 + 0.05 * Math.abs(lan), 0.06] });
    // Posen springen je Stufe weiter (Zeitraffer), dazwischen bewegen sich beide zuegig
    const pose = (i, e) => { const h = 1.05 + 0.18 * Math.min(4, i), s = i % 2 ? 1 : -1, pp = v3(1.5, 0, 0.42 + 0.08 * s), kopf = pp.clone().setY(1.2); return steht3(p.s, pp, v3(-0.6, 0, 0.7 + 0.2 * s).normalize(), { lehn: 0.02 + 0.05 * s, hand: { l: v3(1.0, Math.min(1.75, h), 0.62), r: v3(1.02, Math.min(1.7, h - 0.1 * s), 0.1) }, blick: v3(0.4, h + 0.4, 0.9) }); void kopf; };
    const uu = weich(0, 0.85, u); p.zeige(mische3(pose(g), pose(g + 1), uu, 0.03), cam, t, { gesicht: u > 0.02 && u < 0.98 ? { augen: 'gekniffen', mund: 'zaehne' } : { augen: 'weit', brauen: 'hoch', mund: 'wellig' }, kopfopt: { schweiss: klemm(f * 1.4), stauch: 0.06 * lan } });
    const lpose = (i) => { const s = i % 2 ? 1 : -1, lp = v3(-1.3, 0, 0.62), hh = 1.2 + 0.09 * s; return steht3(l.s, lp, v3(0.7, 0, 0.7 + 0.1 * s).normalize(), { lehn: 0.03 * s, hand: { l: lp.clone().add(v3(0.2, 0.68 + 0.12 * s, 0.45)), r: lp.clone().add(v3(-0.38, hh, 0.16)) }, blick: v3(0.5, 0.9 + 0.3 * i, 0.6) }); }; l.zeige(mische3(lpose(g), lpose(g + 1), uu, 0.02), cam, t, { sa: v3(-0.2 + 0.4 * Math.sin(t * 7), 1, 0.1), gesicht: g < 4 ? { augen: 'offen', brauen: 'hoch', maul: 0.45, froh: 1 } : { augen: 'gross', brauen: 'hoch', mund: 'schief' } });
    st.userData.zeig(t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 13: aus dem Zylinder heraus; Hausmeister sucht darin, setzt ihn Papa verkehrt herum auf, Tuer knallt, Turm huepft ----------
export function zylinder(R, plan, S) {
  const o = aulaort(R, { sonne: [-5, 7, 7], kraft: 1.9, hemi: 1.3, fokus: [0.8, 0, 0.8] }), cam = new Kamera(54), sc = o.scene, A = aula(o, { matten: false }); const tu = aulatuer(o); kulisse(o, { loch: true }); kostuemkiste(o); const b = new Buehne(o), T0 = new Turm(o, b), k = new Koenig(o), p = figur(o, 'papa', { sonne: [-0.45, 0.7, 0.55] }), h = figur(o, 'hausmeister', { sonne: [-0.45, 0.7, 0.55] }), hut = hutding(o, 0.27), uhr = wanduhr(o), T = zeiten(plan), st = lichtstaub(50, [-2, 2.6, 0.4, 3, -2, 2], { gross: 0.012, k: 0.6 }), wolke = staubwolke(o, 5); o.dazu(k.g); sc.add(st);
  const a = S.ab, raus = a + 0.62, auf = a + 1.16, zu = T.zug2, H0 = v3(1.92, 1.0, 1.62), PP = v3(1.36, 0, 0.42);
  return { scene: sc, look: { ...o.look, vig: 0.38 }, cam, zeige(t) {
    const Z = zustand(t, plan), ruck = stoss(t, zu, 0.7, 4.5), hop = 0.09 * Math.sin(Math.PI * klemm((t - zu - 0.03) / 0.24)); b.zeige(Z); T0.zeige(Z, { t, wackel: 1 + 2.2 * Math.exp(-Math.max(0, t - zu) * 1.5) * (t > zu ? 1 : 0), lage: (L) => L.forEach((q, i) => { q.position.y += hop * (0.35 + 0.3 * i) * (i ? 1 : 0.2); q.rotation.z += 0.03 * i * ruck; }) }); A.abend(1); uhr.stelle(Z.uhr); tu.userData.auf(Z.tuer);
    // Kamera: vom Hutboden hinauf in sein Gesicht, durch die Oeffnung hinaus und zurueck
    const e = weich(raus - 0.16, raus + 0.42, t), kp = glatt([[a, [1.95, 1.04, 1.74]], [a + 0.42, [1.94, 1.12, 1.76]], [raus, [1.85, 1.55, 2.35]], [raus + 0.42, [1.18, 1.42, 4.95]], [S.bis, [1.17, 1.4, 4.85]]], t), kz = glatt([[a, [1.95, 1.7, 1.4]], [a + 0.42, [1.95, 1.72, 1.36]], [raus, [1.9, 1.5, 1.0]], [raus + 0.42, [1.3, 1.3, 0.4]], [S.bis, [1.3, 1.32, 0.4]]], t);
    cam.stelle([[0, kp, kz, misch(88, 59, e)]], t, { wackeln: 0.006, schlag: ruck * 0.9 });
    setzeKoenig(k, Z, { wind: [0, -0.1, -0.1], kippt: [-0.03 * ruck, 0.04 * ruck], auge: [0.7, -0.6], krone: [0, 0.01 + 0.08 * Math.abs(ruck), 0.06] });
    // Papa stemmt sich mit beiden Haenden gegen den Turm
    const keuch = Math.sin(t * 8.5), hk = v3(1.36, 1.32, 0.42), pH = steht3(p.s, PP, v3(-0.88, 0, 0.5).normalize(), { lehn: 0.12 + 0.02 * keuch + 0.06 * ruck, ab: 0.02 + 0.012 * keuch, hand: { l: Z.auf(0.86, 0.3, 0.62).add(v3(0, 0.02 * ruck, 0)), r: Z.auf(0.84, -0.02, 0.92) }, blick: t < auf - 0.15 ? v3(0.4, 1.9, 1.5) : t < zu ? v3(1.0, 2.4, 2.6) : v3(0.4, 1.6, 2.6) });
    p.zeige(pH, cam, t, { finger: { l: v3(-0.3, 0.9, 0.2), r: v3(-0.3, 0.9, 0.2) }, handnormale: { l: v3(1, 0.1, 0.2), r: v3(1, 0.1, 0.2) }, gesicht: { ohnehut: 1, ...(t < auf ? { augen: 'gekniffen', brauen: 'traurig', maul: 0.25 + 0.2 * keuch, froh: 0 } : t < zu ? { augen: 'halb', brauen: 'skeptisch', mund: 'schief', blick: [0.3, -0.9] } : { augen: 'weit', brauen: 'hoch', maul: 0.7 }) }, kopfopt: { schweiss: 1, stauch: 0.14 * stoss(t, auf, 0.35, 8) + 0.06 * ruck } }); hk.copy(p.k.K?.kopf || pH.kopf || hk);
    // Hut: erst vor dem Hausmeister, dann im Bogen auf Papas Kopf, Oeffnung nach oben
    const u = weich(raus + 0.02, auf, t), sitz = hk.clone().add(v3(0, 0.27 * p.s * 0.98, 0)); hut.position.copy(H0).lerp(sitz, u); hut.position.x -= 0.1 * Math.sin(Math.PI * u); hut.position.y += 0.34 * Math.sin(Math.PI * u) + 0.03 * Math.abs(stoss(t, zu, 0.4, 5)); hut.rotation.set(0.05 * Math.sin(t * 9) * (1 - u), 0, -0.1 * u + 0.1 * ruck);
    const hs = v3(1.96, 0, 1.08), griff = hut.position.clone().add(v3(0.25, 0.13, 0.05)), wueh = Math.sin((t - a) * 13) * (1 - weich(raus - 0.12, raus, t)), los = weich(auf + 0.02, auf + 0.25, t), zuck = Math.max(0, ruck), hd = v3(misch(0.05, -0.35, u) * (1 - 0.8 * los), 0, misch(1, 0.75, u)).normalize();
    h.zeige(steht3(h.s, hs, hd, { lehn: misch(0.2, 0.0, weich(raus - 0.05, auf - 0.1, t)) - 0.06 * zuck, hand: { l: griff.clone().lerp(hs.clone().add(v3(0.42, 0.78, 0.22)), los), r: hut.position.clone().add(v3(-0.2 + 0.04 * wueh, 0.3 - 0.08 * Math.abs(wueh), -0.1)).lerp(hut.position.clone().add(v3(-0.25, 0.12, 0.06)), weich(raus - 0.1, raus + 0.05, t)).lerp(hs.clone().add(v3(-0.5, 0.8, 0.12)), los) }, blick: t < raus ? H0.clone().add(v3(0.08 * wueh, 0.12, 0.25)) : hk.clone().lerp(v3(1.5, 1.3, 4), los) }), cam, t, { gesicht: t < raus - 0.05 ? { augen: 'gross', brauen: 'skeptisch', mund: 'schief', blick: [0.4 * wueh, 0.4] } : t < zu ? { augen: 'halb', brauen: 'traurig', mund: 'schief' } : { augen: 'weit', brauen: 'hoch', mund: 'o' }, kopfopt: { stauch: 0.07 * ruck } });
    wolke(v3(0.55, 0.02, 1.0), t < zu ? 0 : (t - zu) / 0.6, 0.5); st.userData.zeig(t); o.zeige(t, cam);
  } };
}
const an = (w, n) => (plan) => plan.an(w, n) - 0.06;
export const TEIL3 = [
  { id: 'n10', ab: an('Links zu tief'), bau: links },
  { id: 'n11', ab: (plan) => plan.an('Dann muss rechts'), bau: drunter },
  { id: 'n12', ab: (plan) => plan.ende('Gewicht drauf') + 0.3, bau: zeitraffer },
  { id: 'n13', ab: (plan) => plan.an('In einem echten Versuch') - 2.1, bau: zylinder },
];
