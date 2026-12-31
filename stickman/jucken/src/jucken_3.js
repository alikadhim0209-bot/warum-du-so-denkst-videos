// Folge "jucken", Nr. 10 bis 13: Riesenauge durch die Lupe, Glatze blitzt, der Bus wackelt, das Dach geht auf.
import * as THREE from 'three';
import { canvasTex } from './engine.js';
import { Kamera, klemm, weich, misch, stoss } from './folge.js';
import { Koerper, LOOKSJ, steht3, sitzt3, kniet3, kratze, v3, UP, TAU, busort, Fahrgaeste, Haengelupe, Durchblick, lupe, rucksack, Bau, rund, KRATZPLAN, STANGE, zustand, zeiten } from './jucken_hilfe.js';
import { welt, anteil, flug, sw, puls, mitgehen, benstange, funkeln, FENSTERSEITE } from './jucken_1.js';
import { fahrer } from './jucken_2.js';

// Lupe genau auf der Blicklinie zum Punkt X: k = Anteil des Weges von der Kamera, roll = Richtung des Griffs (0 = nach unten, + = nach +x)
const linse = (L, cam, X, k, roll) => { L.position.copy(cam.position).lerp(X, k); L.up.set(0, 1, 0); L.lookAt(cam.position); L.rotateZ(roll); L.updateMatrixWorld(true); const g = v3(0, L.userData.griff * 0.92, 0).applyQuaternion(L.quaternion).add(L.position), a = v3(0, 1, 0).applyQuaternion(L.quaternion); return { g, a }; };

// ---------- Nr. 10: "Haare her!" ----------
export function riesenauge(R, plan, S) {
  const T = zeiten(plan), o = busort(R, { fokus: [0.1, 0.8, 1.6], schatten: 5 }), cam = new Kamera(42), w = welt(o, plan, { schild: false, front: false, kabine: false }), G = new Fahrgaeste(o, ['dame', 'gast1', 'gast2', 'schueler', 'gast3']), ben = new Koerper(LOOKSJ.ben), L = lupe(o, { r: 0.155 }); o.scene.add(ben.g); o.dazu(L); const D = new Durchblick(L, { m: 2.1, koepfe: [ben.kopf, G.f.dame.kopf] });
  return { scene: o.scene, look: { ...o.look, vig: 0.22 }, cam, zeige(t) {
    const Z = zustand(t, plan); w.zeige(Z); const f = anteil(S, t); flug(cam, [[-0.05, 1.86, 3.5], [0.14, 1.03, 1.85], 45], [[0.12, 1.74, 3.35], [0.21, 1.05, 1.85], 46], f, t);
    const zuck = stoss(t, S.ab + 0.1, 0.6, 3), s = ben.s, B = kniet3(s, v3(-0.08, 0, 2.02), v3(0.1, 0, 1).normalize(), { tief: 0.22, lehn: 0.04, blick: v3(0.35, 1.45, 3.6), kippt: 0.05 * sw(t, 1.2) + 0.05 * zuck, hand: { l: v3(0.16, 0.42, 2.34), r: v3(-0.32, 0.42, 2.34) } }), auge = weich(T.lupe + 0.15, T.lupe + 0.55, t), nix = weich(T.nichts - 0.32, T.nichts - 0.18, t);
    ben.zeige({ ...B, gesicht: { augen: t > S.ab + 1.2 && t < S.ab + 1.3 ? 'zu' : 'gross', brauen: 'traurig', mund: 'wellig', blick: [0.25, 0.7] } }, cam, t);
    const d = G.f.dame, q = d.s, dp = v3(0.56, 0, 1.62), dd = v3(-0.3, 0, 1).normalize(), such = 0.03 + 0.06 * sw(t, 0.9, -0.6), hy = 0.03 * sw(t, 1.6);
    const H0 = steht3(q, dp, dd, { ab: -0.03, lehn: 0.14, blick: v3(misch(0.0, 0.16, auge), misch(1.15, 1.62, auge), misch(2.4, 3.3, auge)), kippt: 0.1 + 0.03 * sw(t, 1.3) }), km = d.kopfmitte(H0), vor = v3(0, 0, 1).applyQuaternion(H0.kq), seit = v3(1, 0, 0).applyQuaternion(H0.kq), AU = km.clone().addScaledVector(vor, 0.26 * q).addScaledVector(seit, -0.085 * q), HA = v3(-0.05 + such, 1.31 + hy, 2.16), X = HA.lerp(AU, auge), l = linse(L, cam, X, misch(0.84, 0.76, auge), misch(0.95, 0.3, auge));
    H0.hand = { r: l.g, l: v3(0.62, 0.72, 1.98) }; H0.pol.ar = v3(-0.2, -1, 0.1); H0.pol.al = v3(1, -0.3, 0);
    const bl = [S.ab + 1.75], zu = bl.some((x) => t > x && t < x + 0.1), ruft = t < plan.ende('Haare her') + 0.02; const E = { dame: { haltung: { ...H0, griff: { r: l.a }, stange: 0.03 }, kratzt: false, gesicht: ruft ? { augen: 'wuetend', brauen: 'wuetend', maul: 0.3 + 0.6 * Math.abs(sw(t, 3.4)) } : zu ? { augen: 'zu', brauen: 'hoch', mund: 'klein' } : nix > 0.5 ? { augen: 'halb', brauen: 'skeptisch', mund: 'schief' } : { augen: 'gross', brauen: 'hoch', mund: 'o', blick: [0.25 * sw(t, 1.1), -0.4 * (1 - auge)] } } };
    for (const n of ['gast1', 'schueler', 'gast2', 'gast3']) E[n] = { blick: v3(0.1, 1.3, 2), gesicht: { augen: 'gross', brauen: 'hoch', mund: 'o' } }; G.zeige(Z, cam, E); for (const n in G.str) G.str[n].visible = false;
    o.zeige(t, cam); D.zeige(R, o.scene, cam);
  } };
}

// Spiegelung der blanken Glatze: Busfenster mit Himmel, gebogen wie die Kugel, dazu ein Glanzstern. Liegt im Bild als Fleck auf dem Kopf, die Lupe vergroessert ihn mit
function glatzenglanz(o) {
  const tex = canvasTex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.save(); c.translate(128, 128); c.rotate(-0.12); const feld = (x0, x1) => { c.beginPath(); c.moveTo(x0, -58 + x0 * x0 * 0.0022); c.quadraticCurveTo((x0 + x1) / 2, -66 + ((x0 + x1) / 2) ** 2 * 0.0022, x1, -58 + x1 * x1 * 0.0022); c.lineTo(x1 * 0.9, 46 - x1 * x1 * 0.001); c.quadraticCurveTo(((x0 + x1) / 2) * 0.9, 52, x0 * 0.9, 46 - x0 * x0 * 0.001); c.closePath(); }; for (const [a, b] of [[-104, -38], [-32, 32], [38, 104]]) { feld(a, b); c.save(); c.clip(); const v = c.createLinearGradient(0, -60, 0, 50); v.addColorStop(0, '#6cc4f6'); v.addColorStop(1, '#d6f0ff'); c.fillStyle = v; c.fillRect(-128, -128, 256, 256); c.fillStyle = '#8ccf6a'; c.beginPath(); c.arc(a + 22, 62, 38, 0, 7); c.arc(b, 66, 32, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc((a + b) / 2, -24, 11, 0, 7); c.arc((a + b) / 2 + 13, -20, 9, 0, 7); c.arc((a + b) / 2 - 12, -19, 8, 0, 7); c.fill(); c.restore(); feld(a, b); c.lineWidth = 4; c.strokeStyle = '#5a7fa6'; c.stroke(); } c.restore(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.17), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })), st = funkeln(o, 0.062, 0xffffff), hof = funkeln(o, 0.09, 0xffd84a); m.userData.kind = 'noink'; m.renderOrder = 5; hof.renderOrder = 5; o.dazu(m);
  return { zeige(p, cam, an, k, t) { m.visible = an; if (an) { m.position.copy(p); m.quaternion.copy(cam.quaternion); } const q = p.clone().add(v3(0.045, 0.02, 0)).addScaledVector(cam.position.clone().sub(p).normalize(), 0.01), a = an ? k * (0.85 + 0.25 * sw(t, 2.2)) : 0; hof.userData.zeige(q, a, cam, 0.35 * t); st.userData.zeige(q.addScaledVector(cam.position.clone().sub(p).normalize(), 0.004), a, cam, 0.35 * t); } };
}
// ---------- Nr. 11: die Glatze blitzt in der Sonne und blendet sie ----------
export function glatze(R, plan, S) {
  const blitz = S.ab + 0.62, o = busort(R, { fokus: [-0.2, 0.8, 1.7], schatten: 5, sonne: [2, 9, 6] }), cam = new Kamera(52), w = welt(o, plan, { schild: false, front: false, kabine: false }), G = new Fahrgaeste(o), ben = new Koerper(LOOKSJ.ben), L = lupe(o, { r: 0.145 }), ha = new Haengelupe(o), D = new Durchblick(L, { m: 1.9 }), fu = funkeln(o, 0.27, 0xfff6c8), f2 = funkeln(o, 0.16), B = new Bau(o.W), tuch = new THREE.Group(), gl = glatzenglanz(o); B.geo('farbe', rund(0.17, 0.15, 0.03, 0.05, 0.012), { c: 0xffe04a }); tuch.add(B.fertig()); o.scene.add(ben.g); o.dazu(L, tuch); G.f.mann.kopf.scharf = 1.4;
  return { scene: o.scene, look: { ...o.look, vig: 0.24 }, cam, zeige(t) {
    const Z = zustand(t, plan); w.zeige(Z); const f = anteil(S, t), a = misch(0.42, -0.42, f), M = v3(-0.16, 1.2, 1.85), r = 2.05 - 0.12 * f; cam.stelle([[0, [M.x + r * Math.sin(a), 2.16, M.z + r * Math.cos(a)], [M.x + 0.15, M.y - 0.06, M.z], 55]], t, { wackeln: 0.004 });
    const bl = weich(blitz - 0.02, blitz + 0.1, t), nach = stoss(t, blitz, 1.0, 2.4), auf = weich(blitz + 0.85, blitz + 1.05, t), po = sw(t, 1.9), m = G.f.mann, fr = G.f.frau, d = G.f.dame;
    const HM = steht3(m.s, v3(-0.2, 0, 1.82), v3(0, 0, 1), { ab: 0.04 + 0.01 * po, lehn: 0.16, blick: v3(-0.05, 0.55, 3.4), kippt: 0.05 * po, hand: { l: v3(-0.02, 0.62, 2.16), r: v3(-0.38, 0.62, 2.16) } });
    let HF = steht3(fr.s, v3(-0.86, 0, 1.78), v3(0.55, 0, 0.8).normalize(), { ab: -0.02, lehn: 0.05, quer: 0, blick: v3(-0.2, 1.3, 2.05), kippt: -0.05 + 0.05 * po, hand: { r: v3(-1.08, 0.66, 2.0), l: v3(-0.5, 0.9, 2.1) } }); HF = kratze(fr, HF, { hand: 'l', an: { f: m, o: HM }, ort: { teil: 'kopf', dir: [-0.72, 0.68, 0.3] }, art: 'kreist', takt: 1.9, weite: 0.075, f: [0.8, 0.6, 0], pol: [0.2, 0.9, -0.3] }, t); const z = HF.zug.l; tuch.position.copy(z.p).addScaledVector(z.n, 0.012).addScaledVector(z.f, 0.03); tuch.quaternion.setFromUnitVectors(v3(0, 0, 1), z.n); tuch.rotateZ(0.4 * po);
    const mk = m.kopfmitte(HM), P = v3(0.18, 0.86, 0.42).normalize().multiplyScalar(0.285 * m.s).add(mk), l = linse(L, cam, P.clone().add(v3(0.015 * sw(t, 1.4), 0.01 * sw(t, 1.9), 0)), 0.86, 0.5), halt = t < blitz + 0.06; L.visible = halt; ha.L.visible = !halt; ha.K.forEach((k) => (k.visible = !halt));
    const dl = v3(-0.45, 0, 0.9).normalize(), HD = steht3(d.s, v3(0.57 - 0.08 * bl, 0, 1.76 - 0.04 * bl), dl, { ab: 0.0, lehn: 0.12 - 0.3 * bl * (1 - 0.7 * auf) - 0.05 * nach, blick: v3(0.0, 1.45, 2.9).lerp(v3(0.5, 1.75, 3.2), bl * (1 - auf)), kippt: 0.12 * bl + 0.04 * sw(t, 1.6), hand: halt ? { r: l.g, l: v3(0.56, 0.7, 2.05) } : { r: v3(0.2 - 0.03 * nach, 0.98 + 0.05 * nach, 2.1), l: v3(0.72, 0.98 + 0.05 * nach, 2.05) }, pol: { ar: v3(-0.15, -1, 0.6), al: v3(1, -0.4, 0) } }), DH = halt ? { ...HD, griff: { r: l.a }, stange: 0.028 } : { ...HD, finger: { l: UP, r: UP }, handnormale: { l: dl, r: dl } };
    const E = { mann: { haltung: HM, kratzt: false, gesicht: { augen: 'zu', brauen: 'hoch', mund: 'grinsen', roetung: 0.6 } }, frau: { haltung: HF, kratzt: false, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen', roetung: 0.4 } }, dame: { haltung: DH, kratzt: false, gesicht: t < blitz ? { augen: 'gross', brauen: 'skeptisch', mund: 'klein', blick: [-0.4, -0.5] } : auf < 0.5 ? { augen: 'gekniffen', brauen: 'hoch', mund: 'zaehne' } : { augen: 'halb', brauen: 'skeptisch', mund: 'wellig', blick: [-0.5, -0.4] } } };
    for (const n of ['gast1', 'schueler', 'gast2', 'gast3']) E[n] = { blick: v3(-0.1, 1.3, 1.9) }; G.zeige(Z, cam, E); if (G.str.mann) G.str.mann.visible = G.str.frau.visible = G.str.dame.visible = false; if (!halt) ha.zeige(d, HD, 0.55 * Math.sin((t - blitz) * 7.5) * Math.exp(-(t - blitz) * 0.7));
    const k = Math.max(0, 1 - Math.abs(t - blitz - 0.08) / 0.3), v = cam.position.clone().sub(P).normalize(); fu.userData.zeige(P.clone().addScaledVector(v, 0.42), k * 1.65, cam, t * 1.2); gl.zeige(P.clone().addScaledVector(v, 0.035), cam, halt, 0.5 + 0.5 * weich(S.ab, blitz, t), t); f2.userData.zeige(P.clone().addScaledVector(v, 0.06), halt ? 0 : 0.5 + 0.5 * sw(t, 1.9), cam, 0.3 * po);
    ben.zeige(benstange(ben, { ...Z }, { reib: 0, tief: -0.08, greif: 0, gesicht: { augen: 'gross', brauen: 'hoch', mund: 'o' } }), cam, t); ben.g.visible = false; o.zeige(t, cam); if (halt) D.zeige(R, o.scene, cam);
  } };
}

// ---------- Nr. 12: der stehende Bus schaukelt, Ellbogen in allen Fenstern ----------
export function buswackelt(R, plan, S) {
  const o = busort(R, { sonne: [-6, 8, 4], schatten: 9, fokus: [-1.5, 0, 0] }), cam = new Kamera(56), w = welt(o, plan, { schild: false }), G = new Fahrgaeste(o), ben = new Koerper(LOOKSJ.ben), fa = new Koerper(LOOKSJ.fahrer); o.scene.add(ben.g, fa.g); const M = new THREE.Matrix4(), q = new THREE.Quaternion();
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan), a = weich(S.ab - 0.5, S.ab + 0.1, t); Z.wippe = { y: a * (0.03 * sw(t, 3.3) + 0.012 * sw(t, 5.1)), roll: a * (0.03 * sw(t, 2.1) + 0.01 * sw(t, 4.3)) }; w.zeige(Z); const f = klemm((t - S.ab) / (S.bis - S.ab));
    cam.stelle([[0, misch([-3.55, 1.45, 2.9], [-3.45, 1.5, 2.0], f), misch([-1.0, 1.12, -1.35], [-1.0, 1.14, -1.85], f), 50]], t, { wackeln: 0.003 }); M.makeRotationZ(-Z.wippe.roll); q.setFromRotationMatrix(M); cam.position.applyMatrix4(M); cam.position.y -= Z.wippe.y; cam.quaternion.premultiply(q); cam.updateMatrixWorld(true); // die Strasse steht, der Bus schaukelt
    const E = mitgehen(Z, Object.keys(KRATZPLAN).filter((n) => Z.kratzt[n] && n !== 'fahrer' && n !== 'baecker'), 1.9); Object.assign(E.schueler, FENSTERSEITE.schueler); Object.assign(E.gast1, { kratzt: { ...FENSTERSEITE.gast1.kratzt, weite: 0.09, takt: 2.6 } }); Object.assign(E.mann, { kratzt: { hand: 'r', an: undefined, ort: { teil: 'kopf', dir: [-0.9, 0.35, 0.1] }, f: [0.1, 1, 0], weite: 0.09, takt: 2.9 } }); Object.assign(E.frau, { kratzt: { an: undefined, hand: 'r', ort: { teil: 'kopf', dir: [-0.8, 0.6, 0.1] }, f: [0.2, 1, 0], weite: 0.08 } });
    G.zeige(Z, cam, E); ben.zeige(benstange(ben, Z), cam, t); fa.zeige({ ...fahrer(fa, t), gesicht: { augen: 'zu', brauen: 'hoch', mund: 'grinsen' } }, cam, t); o.zeige(t, cam);
  } };
}

// ---------- Nr. 13: das Dach geht auf ----------
export function dachauf(R, plan, S) {
  const o = busort(R, { fokus: [0, 0.4, -1], schatten: 10, kraft: 2.8, hemi: 1.8 }), cam = new Kamera(48), w = welt(o, plan, { schild: false }, { eng: 2.6 }), G = new Fahrgaeste(o), ru = rucksack(o), ben = new Koerper(LOOKSJ.ben), fa = new Koerper(LOOKSJ.fahrer), L = new Haengelupe(o); o.scene.add(ben.g, fa.g); o.dazu(ru); ru.position.set(-0.72, 0, 2.2); ru.rotation.y = 0.45;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const Z = zustand(t, plan); w.zeige(Z); const auf = klemm((t - S.ab + 0.15) / 0.46), D = w.b.teil.dach; D.position.set(6.5 * auf ** 1.6, 1.6 * auf, 0); D.rotation.z = -0.35 * auf; D.visible = auf < 1; const f = anteil(S, t); flug(cam, [[-0.55, 8.3, 7.0], [0.12, 0.2, -0.75], 47], [[-0.25, 6.7, 6.4], [0.05, 0.25, -0.72], 48], f, t);
    const E = mitgehen(Z, Object.keys(KRATZPLAN).filter((n) => Z.kratzt[n] && n !== 'fahrer' && n !== 'baecker'), 2.2); for (const n in E) E[n].kratzt = { weite: (KRATZPLAN[n].weite || 0.06) * 1.6 }; const a = sw(t, 2.2); Object.assign(E.frau, { quer: 0.08 * a, blick: v3(-1.5, 1.25, -2.0) }); Object.assign(E.mann, { quer: 0.08 * a, blick: v3(-0.2, 1.25, -2.0) });
    const H = G.zeige(Z, cam, E); for (const n in G.str) for (const c of G.str[n].children) c.scale.multiplyScalar(1.9); L.zeige(G.f.dame, H.dame, 0.05 * a); ben.zeige(benstange(ben, Z), cam, t); fa.zeige({ ...fahrer(fa, t), gesicht: { augen: 'zu', brauen: 'hoch', mund: 'grinsen' } }, cam, t); o.zeige(t, cam);
  } };
}
export const TEIL3 = [
  { id: '10_lupe_riesenauge', ab: (plan) => zeiten(plan).haare, bau: riesenauge },
  { id: '11_glatze_blitzt', ab: (plan) => zeiten(plan).nichts, bau: glatze },
  { id: '12_bus_wackelt', ab: (plan) => zeiten(plan).nichts + 2.1, bau: buswackelt },
  { id: '13_dach_auf', ab: (plan) => zeiten(plan).alle, bau: dachauf },
];
