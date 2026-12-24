// Einstellungen 14-15: der kleine Huegel waechst im Zeitraffer in den Sonnenaufgang, der Kombi rollt mit Tempo 20 darueber
import { Kamera } from './folge.js';
import { vorstadt, schwelle as streifen } from './orte_aussen.js';
import { effekt } from './effekte.js';
import { requisite } from './requisiten.js';
import { Fahrzeug } from './fahrzeuge.js';
import { fliege, anAuto } from './fahrten.js';
import { imWagen } from './helfer.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import * as BW from './schwelle_b.js';
import * as H from './schwelle_hilfe.js';
import { LOOKS, RUHIGER, Figur, V, THREE, an, weich, klemm, feder, licht, stoss } from './schwelle_hilfe.js';

// Huegel mit Stirnseiten; stelle(u) waechst quer ueber die Strasse (von +z nach -z), farbe(u) malt die gelben Winkel auf
export function huegel(o, { b = 6.9, w = 1.9, h = 0.16 } = {}) {
  const g = new THREE.Group(), prof = (k) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); for (let i = 1; i < 24; i++) s.lineTo((i / 24 - 0.5) * w, k * Math.pow(Math.sin((Math.PI * i) / 24), 0.9)); s.lineTo(w / 2, 0); return s; };
  const roh = H.mesh(new THREE.ExtrudeGeometry(prof(h), { depth: 1, bevelEnabled: false }).translate(0, 0, -1), H.mat(0x4b4854, { roughness: 0.95 })), bunt = [], n = 14, sm = streifen(o.W, b, w, h).children[0]; roh.receiveShadow = true;
  // gestreifte Lage in Scheiben, damit sie Stueck fuer Stueck erscheinen kann
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(sm.geometry.clone(), sm.material), P = m.geometry.attributes.position, U = m.geometry.attributes.uv, z0 = b / 2 - (i * b) / n, z1 = z0 - b / n; for (let j = 0; j < P.count; j++) { const z = P.getZ(j) > 0 ? z0 : z1; P.setZ(j, z); U.setY(j, z / 1.3); } m.position.y = 0.004; m.receiveShadow = true; bunt.push(m); g.add(m); }
  roh.position.z = b / 2 - 0.02; g.add(roh); o.scene.add(g);
  return { g, h, b, w, stelle(u, farbe = 0, hoch = 1, um = false) { roh.visible = u > 0.003; roh.scale.set(1, hoch, Math.max(0.01, u * (b - 0.04))); bunt.forEach((m, i) => { m.visible = ((um ? n - 1 - i : i) + 0.5) / n < farbe; m.scale.y = hoch; }); } };
}
export const XH = 34; // Ort des ersten Huegels in der Strasse

// ---------- 14: Zeitraffer: die Nacht wird Morgen, waehrend die Kamera ueber die Strasse auf Huegel und Tasse herabsinkt ----------
const huegelbau = (plan) => ({ id: 'huegelbau', ab: plan.an('By morning') - 0.06, rein: { art: 'blende', dauer: 0.26 }, bau(R, plan, S) {
  const st = 'nebelabend', az = 0.08, o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false, schatten: 30, sonne: [Math.cos(az) * 10, 3.6, Math.sin(az) * 10] }), cam = new Kamera(48), li = licht(o, st, { ton: '#f2e2e0', rand: '#ffc890' }), sonne = BW.sonnenscheibe(o, { az: 4.5, el: 7.5, gross: 0.9, vorn: 0.6 }), tR = plan.an('a little') + 0.05, tRe = plan.ende('hump') + 0.12, tF = plan.an('the road') - 0.05, tN = plan.an('no taller') - 0.04, tT = plan.an('coffee') - 0.02;
  o.scene.traverse((m) => { if (m.isMesh && m.material?.metalness > 0.25 && m.material.isMeshStandardMaterial) { m.material.roughness = 1; m.material.metalness = 0; m.material.envMapIntensity = 0.3; } }); // Kanaldeckel spiegelt sonst weiss
  fernwelt(o, { ort: 'vorstadt', ballon: false }); const H1 = huegel(o); H1.g.position.set(XH, 0, 0); const er = new Figur(RUHIGER, { licht: li }), tasse = requisite('kaffeetasse', { text: '' }); o.scene.add(er.g, tasse); tasse.stelle?.({ voll: 0.9 }); tasse.scale.setScalar(1.6); const satt = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x14121e, transparent: true, opacity: 0.55, depthWrite: false })); satt.scale.set(0.105, 1, 0.105); o.scene.add(satt);
  // Kegel und Farbeimer im Vordergrund
  for (const [m, x, z, r] of [[H.leitkegel(1.1), -3.4, 3.7, 0.3], [H.leitkegel(1.1), -2.4, -3.75, 0], [H.leitkegel(1.1), -1.3, 4.55, 0.5], [H.farbeimer(), -3.7, -0.35, 2.6]]) { m.position.set(XH + x, 0, z); m.rotation.y = r; o.scene.add(m); }
  // Schubkarre
  const karre = new THREE.Group(), blech = H.mat(0x3f7a4a, { roughness: 0.5, metalness: 0.2 }), holz = H.mat(0xb98046), gummi = H.mat(0x24222a), asph = H.mat(0x3b3844, { roughness: 1 }); { const s = new THREE.Shape(); s.moveTo(-0.42, 0); s.lineTo(0.3, 0); s.lineTo(0.55, 0.36); s.lineTo(-0.55, 0.36); s.closePath(); karre.add(H.mesh(new THREE.ExtrudeGeometry(s, { depth: 0.56, bevelEnabled: false }).translate(0, 0.32, -0.28), blech), H.mesh(new THREE.TorusGeometry(0.15, 0.055, 12, 28), gummi, { p: [0.62, 0.2, 0] }), H.mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12).rotateX(Math.PI / 2), blech, { p: [0.62, 0.2, 0] }), H.mesh(new THREE.SphereGeometry(0.4, 20, 12, 0, 6.3, 0, 1.5).scale(1.15, 0.55, 0.62), asph, { p: [0, 0.66, 0] }), H.mesh(new THREE.BoxGeometry(1.0, 0.02, 0.5), asph, { p: [0, 0.678, 0] })); karre.userData.ladung = karre.children[3]; for (const z of [-0.24, 0.24]) karre.add(H.mesh(new THREE.BoxGeometry(1.5, 0.05, 0.05), holz, { p: [-0.42, 0.4, z], r: [0, 0, -0.1] }), H.mesh(new THREE.BoxGeometry(0.05, 0.34, 0.05), holz, { p: [-0.45, 0.17, z] })); o.scene.add(karre); }
  const haufen = H.mesh(new THREE.SphereGeometry(1, 28, 14, 0, 6.3, 0, 1.57), asph); o.scene.add(haufen); const dampf = effekt.dampf({ ort: [XH, 0.15, 2.35], t0: S.ab, staerke: 0.5, groesse: 0.8, n: 10 }); o.scene.add(dampf.g);
  // Nudelholz in Uebergroesse
  const rolle = new THREE.Group(); rolle.add(H.mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.15, 28).rotateZ(Math.PI / 2), H.mat(0xe6b06a, { roughness: 0.55 })), H.mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.75, 16).rotateZ(Math.PI / 2), H.mat(0xc98a42))); for (const x of [-0.84, 0.84]) rolle.add(H.mesh(new THREE.SphereGeometry(0.07, 16, 12), H.mat(0xc98a42), { p: [x, 0, 0] })); o.scene.add(rolle);
  // Wasserwaage: liegt am Ende waagrecht auf Tassenrand und Huegelkuppe
  const waage = new THREE.Group(), gelb = H.mat(0xffcf2e, { roughness: 0.5, emissive: 0xffb010, emissiveIntensity: 0.35 }), blase = H.mesh(new THREE.SphereGeometry(0.011, 12, 10).scale(1, 0.7, 1.6), H.mat(0xeaffb0, { emissive: 0xc8ff50, emissiveIntensity: 0.7 })); waage.add(H.mesh(new THREE.BoxGeometry(0.03, 0.055, 0.74), gelb), H.mesh(new THREE.BoxGeometry(0.034, 0.03, 0.1), H.mat(0x3f9a2a, { emissive: 0x2f7a1a, emissiveIntensity: 0.5 }), { p: [0, 0.006, 0] }), blase); blase.position.set(0.018, 0.008, 0); for (const z of [-0.018, 0.018]) waage.add(H.mesh(new THREE.BoxGeometry(0.037, 0.032, 0.004), H.mat(0x181420), { p: [0, 0.006, z] })); for (const z of [-0.365, 0.365]) waage.add(H.mesh(new THREE.BoxGeometry(0.036, 0.061, 0.03), H.mat(0x2a2632), { p: [0, 0, z] })); o.scene.add(waage);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const tq = Math.floor(t * 12) / 12, roll = an(tR + 0.07, tRe, t), far = an(tF - 0.1, tN - 0.1, t), z0 = 3.45, zR = z0 - 6.9 * roll, zF = -3.0 + 5.8 * far, eB = weich(tR - 0.08, tR + 0.18, t), A = t < tR - 0.08, B = !A && t < tF, C = !A && !B && t < tN - 0.02, D = t >= tN - 0.02;
    const hell = weich(S.ab, tN + 0.4, t, 1); fliege(cam, [[S.ab, [XH - 12.2, 3.9, 1.0], [XH + 6, 1.7, 3.0], 52], [tR + 0.1, [XH - 9.6, 2.6, 0.9], [XH + 3, 1.3, 1.1], 51], [tF + 0.05, [XH - 8.0, 1.85, 0.3], [XH + 2, 1.2, -1.7], 50], [tN - 0.1, [XH - 5.6, 1.25, 1.9], [XH + 1.5, 1.0, 2.2], 49], [tT - 0.05, [XH - 2.6, 0.58, 4.05], [XH + 0.7, 0.32, 3.2], 48], [S.bis, [XH - 2.1, 0.46, 4.0], [XH + 0.7, 0.2, 3.27], 47]], t, { wackeln: 0.002 });
    sonne.zeige(t, hell); sonne.g.position.y = 99 * (0.25 + 0.75 * hell);
    H1.stelle(A ? 0 : roll, far, 1, true);
    // Schubkarre: heran, vor dem Huegelplatz auskippen, dann bleibt sie dort stehen (sackt auf die Stuetzen zurueck) und wandert mit dem Schwenk aus dem Bild
    const kx = XH - 3.75 + 2.2 * weich(S.ab - 0.3, S.ab + 0.55, t, 1), kipp = weich(S.ab + 0.55, S.ab + 0.8, t), sackt = klemm((t - tR + 0.04) / 0.2) ** 2, rollt = 1 - weich(S.ab + 0.5, S.ab + 0.56, t); karre.visible = t < tF; karre.position.set(kx, 0.02 + 0.02 * rollt * Math.abs(Math.sin(t * 24)), 2.15); karre.rotation.set(0, 0, (-0.95 * kipp + 0.1 * (1 - kipp)) * (1 - sackt) + 0.05 * stoss(t, tR + 0.16, 0.2)); karre.userData.ladung.scale.set(1, 1 - 0.88 * weich(S.ab + 0.6, S.ab + 0.8, t), 1);

    const hf = weich(S.ab + 0.62, S.ab + 0.95, t) * (1 - weich(tR, tR + 0.3, t)); haufen.visible = hf > 0.02; haufen.position.set(XH + 0.05, 0, 2.4); haufen.scale.set(0.85 * hf + 0.01, 0.42 * hf + 0.01, 0.75 * hf + 0.01);
    rolle.visible = t < tF + 0.4; rolle.position.set(XH, 0.15 + 0.12 * eB, zR + 0.1 + 0.2 * (1 - eB) - 6 * Math.max(0, t - tF)); /* liegt von Anfang an am Strassenrand, rollt nach dem Loslassen aus dem Bild */ rolle.rotation.set(-(zR + 0.2 * (1 - eB)) / 0.15, 0, 0);
    // der Ruhige
    const nick = stoss(t, tT + 0.62, 0.16) - 0 * tq, setz = weich(tN - 0.02, tN + 0.2, t);
    const legt = weich(tN + 0.16, tN + 0.36, t), YW = 0.199, wz = 3.36; waage.visible = D; waage.position.set(XH, YW + 0.5 * (1 - legt), wz - 0.25 * (1 - legt)); waage.rotation.set(0.5 * (1 - legt) + 0.03 * stoss(t, tN + 0.36, 0.3), 0, 0); blase.position.z = 0.034 * Math.cos((t - tN) * 9) * Math.exp(-Math.max(0, t - tN - 0.36) * 4.5);
    er.g.position.set(A ? kx - 1.25 : B ? THREE.MathUtils.lerp(kx - 1.25, XH + 0.45, eB) : C ? XH + 0.9 : XH + 1.15, 0.0, A ? 2.15 : B ? THREE.MathUtils.lerp(2.15, zR + 0.4 + 0.35 * weich(0, 0.2, roll), eB) + 0.12 * Math.sin(Math.PI * eB) : C ? zF - 0.35 : 2.72);
    const ho = A ? { haltung: 'schiebt', laufphase: (kx - XH) / 0.9, richtung: 1, hand: { r: new V(kx - 0.75, 0.72 + 0.5 * kipp, 2.35), l: new V(kx - 0.72, 0.72 + 0.5 * kipp, 1.95) } } : B && eB < 0.75 ? { haltung: 'geht', laufphase: eB * 1.5, richtung: 0.5 } : B ? { haltung: 'beugtvor', richtung: 0.45, hand: { l: new V(XH - 0.84, 0.3, zR + 0.12), r: new V(XH + 0.84, 0.3, zR + 0.12) }, versatz: [0, 0.03 * Math.sin(t * 40)] } : C ? { haltung: 'buecktsich', richtung: 0.4, haelt: { r: { was: 'stift', gross: 2.2 } }, hand: { r: new V(XH - 0.1, 0.24, zF + 0.3) } } : { haltung: 'hockt', richtung: 0.35, hand: { l: t < tN + 0.62 ? new V(XH, waage.position.y + 0.03, waage.position.z - 0.32) : [-0.4, 0.5], r: t < tN + 0.22 ? new V(XH + 0.05, 0.1 + 0.25 * (1 - setz), 3.62) : [0.42, 0.42] } };
    er.zeige({ gesicht: D && t > tT + 0.55 ? 'zufrieden' : 'gleichgueltig', blick: D ? [0.5, 0.8] : [0.2, 0.7], kopfneig: 0.0, versatz: [0, -0.07 * nick], ...ho }, cam, t);
    tasse.visible = D; tasse.position.set(XH, 0.002 + 0.22 * (1 - setz), 3.62); satt.visible = D; satt.position.set(XH, 0.012, 3.62); satt.material.opacity = 0.55 * setz; tasse.rotation.y = 0.6 + 1.5 * Math.PI;
    dampf.zeige(t, cam); dampf.g.visible = t > S.ab + 0.6 && t < tR + 0.5; o.K.zieh?.(S.ab + (t - S.ab) * 22 * (1 - 0.5 * hell)); o.mische('morgen', hell); o.fokus = new V(XH, 0, 3); o.zeige(t, cam);
  } };
} });

// ---------- 15: Kombi mit Tempo 20: die Kamera wartet am Huegel, faehrt dann neben dem offenen Fenster mit ----------
const kombi = (plan) => ({ id: 'kombi', ab: plan.an('The quiet guy rolls') - 0.06, rein: { art: 'schnitt' }, bau(R, plan, S) {
  const az = 0.2, o = vorstadt(R, { stimmung: 'morgen', zaun: false, kreuzung: false, schatten: 30, sonne: [Math.cos(az) * 10, 3.6, Math.sin(az) * 10] }), P = o.punkte, cam = new Kamera(48), li = licht(o, 'morgen', { ton: '#fff0e2', rand: '#ffd08a' }), tV = plan.an('over') + 0.2, v = 8.9, tT = plan.an('spill') - 0.1, HG = huegel(o), Z0 = 1.6; HG.g.position.set(XH, 0, 0); HG.stelle(1, 1); BW.fuell(o, [-1, 0.9, -0.5]);
  P.tonnen.forEach((k) => k.zeige(false)); BW.einfahrten(o, [[2, 'stufe', 0x3f7fc0], [4, 'kombi', 0x4f9a5a], [6, 'gelaende', 0xd9a23a], [8, 'stufe', 0xe8e6e2]]);
  const wagen = new Fahrzeug('kombi', { schild: 'E=MC2', glasFront: 0.3, glasSeite: 0.25 }), er = imWagen(wagen, RUHIGER, 'fahrer', { licht: li }); er.g.position.y -= 0.05; o.scene.add(wagen.g); // 5 cm tiefer: Haare bleiben unter dem Dach
  fernwelt(o, { ort: 'vorstadt' }); leben(o, { ort: 'vorstadt', autos: 0, raeder: 0, dichte: 0.8, sperre: [[-130, 130, -4, 4], [XH + 6, XH + 19, 5, 9]] });
  // Reste der Baustelle am Fahrbahnrand
  for (const [m, x, z, r] of [[H.leitkegel(1.0), -4.5, -1.0, 0.3], [H.leitkegel(1.0), -7.4, -1.2, 1.1], [H.farbeimer(), -2.5, -0.75, 0.8], [H.leitkegel(1.0), -2.3, -1.75, 0.5]]) { m.position.set(XH + x, 0, z); m.rotation.y = r; o.scene.add(m); }
  // randvolle Tasse auf der Motorhaube: wackelt nicht, verschuettet nichts
  const kaffee = requisite('kaffeetasse', { text: '' }), KX = 1.3, KZ = -0.27; wagen.zeige({}, 0); wagen.g.updateMatrixWorld(true); const blech = []; wagen.g.traverse((m) => { if (m.isMesh && m.userData.kind !== 'figure') blech.push(m); }); const ray = new THREE.Raycaster(new V(KX, 3, KZ), new V(0, -1, 0)).intersectObjects(blech, false)[0]; kaffee.position.set(KX, (ray?.point.y ?? 0.95) - 0.005, KZ); kaffee.scale.setScalar(2.6); kaffee.rotation.y = -1.35; wagen.g.add(kaffee);
  // schwappt beim Huegel bis ueber den Rand, die Welle haengt kurz und rutscht wieder zurueck
  const welle = H.mesh(new THREE.SphereGeometry(0.0385, 28, 18), H.mat(0x5e2f14, { roughness: 0.35, envMapIntensity: 0.45 })); kaffee.add(welle);
  const dampf = effekt.dampf({ ort: () => kaffee.localToWorld(new V(0, 0.12, 0)).toArray(), t0: S.ab - 2, staerke: 0.8, groesse: 0.35, n: 8 }); o.scene.add(dampf.g);
  const volk = [['nachbarin', XH + 9.5, 6.9], ['nachbar1', XH + 11, 7.2], ['kuchendame', XH - 6, 8.5], ['nachbar4', XH + 17, 6.8], ['nachbar3', XH - 17, 7.0]].map(([n, x, z]) => { const f = new Figur(LOOKS[n], { licht: li }); f.g.position.set(x, 0.05, z); o.scene.add(f.g); return f; });
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const x = XH - 1.42 + v * (t - tV), g = (dx) => Math.exp(-(((x - XH + dx) / 0.75) ** 2)), vorn = g(1.39), hinten = g(-1.37); wagen.g.position.set(x, 0.055 * (vorn + hinten), Z0); wagen.g.rotation.z = 0.045 * (vorn - hinten); wagen.zeige({ strecke: x, licht: 0.4, fensterFL: 1, federn: 0.02 * (vorn + hinten) }, t); wagen.g.updateMatrixWorld(true);
    const A = { p: [x, 0, Z0], r: 0 };
    anAuto(cam, A, [[S.ab, [11.2, 1.0, -3.7], [2.2, 1.2, -0.3], 44], [tV - 0.45, [6.8, 1.45, -3.0], [0.9, 1.15, -0.3], 44], [tV + 0.15, [5.2, 1.85, -1.75], [0.7, 1.12, -0.3], 42], [tV + 0.75, [4.7, 1.95, -1.15], [0.6, 1.1, -0.3], 40], [S.bis, [4.5, 1.9, -0.95], [0.5, 1.1, -0.32], 39]], t, { wackeln: 0.003 });
    const sch = (z, k) => (t > z ? k * Math.exp(-(t - z) * 2.6) * Math.sin((t - z) * 13.5) : 0), sw = klemm(sch(tV + 0.02, 0.85) - sch(tV + 0.31, 0.55), -0.8, 0.8), hebt = Math.abs(sw); kaffee.stelle({ voll: 0.8 }); welle.position.set(-0.012 * sw, 0.0925 + 0.006 * hebt, 0); welle.rotation.z = -0.95 * sw; welle.scale.set(1 + 0.1 * hebt, 0.3 + 0.38 * hebt, 1);
    const tr = weich(tT + 0.1, tT + 0.4, t); dampf.zeige(t, cam); er.zeige({ gesicht: tr > 0.7 ? 'zufrieden' : 'gleichgueltig', arme: { l: 'amsteuer', r: 'amsteuer' }, blinzeln: true }, cam, t);
    volk.forEach((f, i) => f.zeige({ haltung: i % 2 ? 'winkt' : 'steht', nach: new V(x, 0, Z0), haelt: i % 2 ? undefined : { r: 'tasse' }, gesicht: i % 2 ? 'freude' : 'zufrieden' }, cam, t));
    o.fokus = new V(x + 3, 0, 1); o.zeige(t, cam);
  } };
} });

export const teil5 = (plan) => [huegelbau(plan), kombi(plan)];
