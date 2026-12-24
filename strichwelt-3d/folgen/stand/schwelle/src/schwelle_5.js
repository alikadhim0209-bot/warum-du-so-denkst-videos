// Einstellungen 14-16: der kleine Huegel vor Sonnenaufgang, der Kombi mit Tempo 20, das Notizbuch wird lebendig
import { Kamera } from './folge.js';
import { vorstadt, schwelle as streifen } from './orte_aussen.js';
import { cockpit, nahaufnahme, zeichne } from './orte_innen.js';
import { effekt } from './effekte.js';
import { requisite } from './requisiten.js';
import * as H from './schwelle_hilfe.js';
import { LOOKS, RUHIGER, Figur, V, THREE, an, weich, klemm, feder, licht, stoss } from './schwelle_hilfe.js';

// Huegel mit Stirnseiten; stelle(u) waechst quer ueber die Strasse (von +z nach -z), farbe(u) malt die gelben Winkel auf
export function huegel(o, { b = 6.9, w = 1.9, h = 0.11 } = {}) {
  const g = new THREE.Group(), prof = (k) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); for (let i = 1; i < 24; i++) s.lineTo((i / 24 - 0.5) * w, k * Math.pow(Math.sin((Math.PI * i) / 24), 0.9)); s.lineTo(w / 2, 0); return s; };
  const roh = H.mesh(new THREE.ExtrudeGeometry(prof(h), { depth: 1, bevelEnabled: false }).translate(0, 0, -1), H.mat(0x4b4854, { roughness: 0.95 })), bunt = [], n = 14, sm = streifen(o.W, b, w, h).children[0]; roh.receiveShadow = true;
  // gestreifte Lage in Scheiben, damit sie Stueck fuer Stueck erscheinen kann
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(sm.geometry.clone(), sm.material), P = m.geometry.attributes.position, U = m.geometry.attributes.uv, z0 = b / 2 - (i * b) / n, z1 = z0 - b / n; for (let j = 0; j < P.count; j++) { const z = P.getZ(j) > 0 ? z0 : z1; P.setZ(j, z); U.setY(j, z / 1.3); } m.position.y = 0.004; m.receiveShadow = true; bunt.push(m); g.add(m); }
  roh.position.z = b / 2 - 0.02; g.add(roh); o.scene.add(g);
  return { g, h, b, w, stelle(u, farbe = 0, hoch = 1, um = false) { roh.visible = u > 0.003; roh.scale.set(1, hoch, Math.max(0.01, u * (b - 0.04))); bunt.forEach((m, i) => { m.visible = ((um ? n - 1 - i : i) + 0.5) / n < farbe; m.scale.y = hoch; }); } };
}
export const XH = 34; // Ort des ersten Huegels in der Strasse

// ---------- 14: Zeitraffer aus Bodenhoehe ----------
const huegelbau = (plan) => ({ id: 'huegelbau', ab: plan.an('By morning') - 0.06, rein: { art: 'blende', dauer: 0.26 }, bau(R, plan, S) {
  const st = 'nebelabend', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), cam = new Kamera(48), li = licht(o, st, { ton: '#e6e2ee', rand: '#ffc890' }), tR = plan.an('a little') + 0.05, tRe = plan.ende('hump') + 0.12, tF = plan.an('the road') - 0.05, tN = plan.an('no taller') - 0.04, tT = plan.an('coffee') - 0.02;
  const H1 = huegel(o); H1.g.position.set(XH, 0, 0); const er = new Figur(RUHIGER, { licht: li }), tasse = requisite('kaffeetasse', { text: '' }); o.scene.add(er.g, tasse); tasse.stelle?.({ voll: 0.9 }); tasse.scale.setScalar(1.12); const satt = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x14121e, transparent: true, opacity: 0.55, depthWrite: false })); satt.scale.set(0.074, 1, 0.074); o.scene.add(satt);
  // Schubkarre
  const karre = new THREE.Group(), blech = H.mat(0x3f7a4a, { roughness: 0.5, metalness: 0.2 }), holz = H.mat(0xb98046), gummi = H.mat(0x24222a), asph = H.mat(0x3b3844, { roughness: 1 }); { const s = new THREE.Shape(); s.moveTo(-0.42, 0); s.lineTo(0.3, 0); s.lineTo(0.55, 0.36); s.lineTo(-0.55, 0.36); s.closePath(); karre.add(H.mesh(new THREE.ExtrudeGeometry(s, { depth: 0.56, bevelEnabled: false }).translate(0, 0.32, -0.28), blech), H.mesh(new THREE.TorusGeometry(0.15, 0.055, 12, 28), gummi, { p: [0.62, 0.2, 0] }), H.mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12).rotateX(Math.PI / 2), blech, { p: [0.62, 0.2, 0] }), H.mesh(new THREE.SphereGeometry(0.4, 20, 12, 0, 6.3, 0, 1.5).scale(1.15, 0.55, 0.62), asph, { p: [0, 0.66, 0] })); for (const z of [-0.24, 0.24]) karre.add(H.mesh(new THREE.BoxGeometry(1.5, 0.05, 0.05), holz, { p: [-0.42, 0.4, z], r: [0, 0, -0.1] }), H.mesh(new THREE.BoxGeometry(0.05, 0.34, 0.05), holz, { p: [-0.45, 0.17, z] })); o.scene.add(karre); }
  const haufen = H.mesh(new THREE.SphereGeometry(1, 28, 14, 0, 6.3, 0, 1.57), asph); o.scene.add(haufen); const dampf = effekt.dampf({ ort: [XH, 0.15, 2.6], t0: S.ab, staerke: 0.5, groesse: 0.8, n: 10 }); o.scene.add(dampf.g);
  // Nudelholz in Uebergroesse
  const rolle = new THREE.Group(); rolle.add(H.mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.15, 28).rotateZ(Math.PI / 2), H.mat(0xe6b06a, { roughness: 0.55 })), H.mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.75, 16).rotateZ(Math.PI / 2), H.mat(0xc98a42))); for (const x of [-0.84, 0.84]) rolle.add(H.mesh(new THREE.SphereGeometry(0.07, 16, 12), H.mat(0xc98a42), { p: [x, 0, 0] })); o.scene.add(rolle);
  // Wasserwaage: liegt am Ende waagrecht auf Tassenrand und Huegelkuppe
  const waage = new THREE.Group(), gelb = H.mat(0xffcf2e, { roughness: 0.5, emissive: 0xffb010, emissiveIntensity: 0.35 }), blase = H.mesh(new THREE.SphereGeometry(0.011, 12, 10).scale(1, 0.7, 1.6), H.mat(0xeaffb0, { emissive: 0xc8ff50, emissiveIntensity: 0.7 })); waage.add(H.mesh(new THREE.BoxGeometry(0.03, 0.055, 0.74), gelb), H.mesh(new THREE.BoxGeometry(0.034, 0.03, 0.1), H.mat(0x3f9a2a, { emissive: 0x2f7a1a, emissiveIntensity: 0.5 }), { p: [0, 0.006, 0] }), blase); blase.position.set(0.018, 0.008, 0); for (const z of [-0.018, 0.018]) waage.add(H.mesh(new THREE.BoxGeometry(0.037, 0.032, 0.004), H.mat(0x181420), { p: [0, 0.006, z] })); for (const z of [-0.365, 0.365]) waage.add(H.mesh(new THREE.BoxGeometry(0.036, 0.061, 0.03), H.mat(0x2a2632), { p: [0, 0, z] })); o.scene.add(waage);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const tq = Math.floor(t * 12) / 12, roll = an(tR, tRe, t), far = an(tF, tN - 0.1, t), z0 = 3.45, zR = z0 - 6.9 * roll, zF = -3.0 + 3.6 * far, A = t < tR - 0.02, B = !A && t < tF, C = !A && !B && t < tN - 0.02, D = t >= tN - 0.02;
    cam.stelle([[S.ab, [XH + 3.3, 0.5, 3.7], [XH - 1.5, 0.78, 2.75], 52], [tR, [XH + 3.1, 0.46, 3.6], [XH - 0.4, 0.7, 2.9], 52], [tRe, [XH + 3.0, 0.42, 0.6], [XH - 0.1, 0.7, -2.6], 50], [tF + 0.02, [XH + 3.0, 0.42, 0.3], [XH - 0.1, 0.66, -2.6], 50], [tN - 0.06, [XH + 2.9, 0.36, 1.8], [XH - 0.1, 0.62, 0.4], 48], ...(D ? [[tN - 0.02, [XH + 2.0, 0.36, 4.25], [XH - 0.7, 0.32, 3.14], 48], [tN + 0.24, [XH + 1.76, 0.29, 4.2], [XH - 0.7, 0.24, 3.16], 47], [S.bis, [XH + 1.5, 0.25, 4.12], [XH - 0.7, 0.17, 3.2], 47]] : [])], t, { wackeln: 0.003 });
    H1.stelle(A ? 0 : roll, far, 1, true);
    // Schubkarre: heran, kippen, weg
    const kx = XH - 2.9 + 2.2 * weich(S.ab - 0.3, S.ab + 0.55, t, 1), kipp = weich(S.ab + 0.55, S.ab + 0.85, t); karre.visible = A; karre.position.set(kx, 0.02 + 0.02 * Math.abs(Math.sin(t * 24)), 2.7); karre.rotation.set(0, 0, -0.95 * kipp + 0.1 * (1 - kipp)); 
    const hf = weich(S.ab + 0.62, S.ab + 0.95, t) * (1 - weich(tR, tR + 0.3, t)); haufen.visible = hf > 0.02; haufen.position.set(XH + 0.1, 0, 2.7); haufen.scale.set(0.85 * hf + 0.01, 0.42 * hf + 0.01, 0.75 * hf + 0.01);
    rolle.visible = B; rolle.position.set(XH, 0.27, zR + 0.1); rolle.rotation.set(-zR / 0.15, 0, 0);
    // der Ruhige
    const nick = stoss(t, tT + 0.62, 0.16) - 0 * tq, setz = weich(tN - 0.02, tN + 0.2, t);
    const legt = weich(tN + 0.16, tN + 0.36, t), YW = 0.147, wz = 3.36; waage.visible = D; waage.position.set(XH, YW + 0.5 * (1 - legt), wz - 0.25 * (1 - legt)); waage.rotation.set(0.5 * (1 - legt) + 0.03 * stoss(t, tN + 0.36, 0.3), 0, 0); blase.position.z = 0.034 * Math.cos((t - tN) * 9) * Math.exp(-Math.max(0, t - tN - 0.36) * 4.5);
    er.g.position.set(A ? kx - 1.25 : B ? XH - 0.25 : C ? XH - 0.9 : XH - 1.15, 0.0, A ? 2.7 : B ? zR + 0.75 : C ? zF - 0.35 : 2.72);
    const ho = A ? { haltung: 'schiebt', laufphase: (kx - XH) / 0.9, richtung: 1, hand: { r: new V(kx - 0.75, 0.72 + 0.5 * kipp, 2.9), l: new V(kx - 0.72, 0.72 + 0.5 * kipp, 2.5) } } : B ? { haltung: 'beugtvor', richtung: 0.45, hand: { l: new V(XH - 0.84, 0.3, zR + 0.12), r: new V(XH + 0.84, 0.3, zR + 0.12) }, versatz: [0, 0.03 * Math.sin(t * 40)] } : C ? { haltung: 'buecktsich', richtung: 0.4, haelt: { r: { was: 'stift', gross: 2.2 } }, hand: { r: new V(XH - 0.1, 0.24, zF + 0.3) } } : { haltung: 'hockt', richtung: -0.35, hand: { r: t < tN + 0.62 ? new V(XH, waage.position.y + 0.03, waage.position.z - 0.32) : [0.4, 0.5], l: t < tN + 0.22 ? new V(XH - 0.05, 0.1 + 0.25 * (1 - setz), 3.62) : [-0.42, 0.42] } };
    er.zeige({ gesicht: D && t > tT + 0.55 ? 'zufrieden' : 'gleichgueltig', blick: D ? [-0.5, 0.8] : [0.2, 0.7], kopfneig: 0.0, versatz: [0, -0.07 * nick], ...ho }, cam, t);
    tasse.visible = D; tasse.position.set(XH, 0.002 + 0.22 * (1 - setz), 3.62); satt.visible = D; satt.position.set(XH, 0.012, 3.62); satt.material.opacity = 0.55 * setz; tasse.rotation.y = 0.6;
    dampf.zeige(t, cam); dampf.g.visible = t > S.ab + 0.6 && t < tR + 0.5; o.K.zieh?.(t * 14); o.mische('morgen', 0.55 * weich(S.ab, S.bis, t, 1)); o.fokus = new V(XH, 0, 3); o.zeige(t, cam);
  } };
} });

// ---------- 15: Kombi mit Tempo 20 ----------
const kombiWelt = (R) => { const w = vorstadt(R, { stimmung: 'morgen', zaun: false, kreuzung: false }); return w; };
const WEG = (plan) => { const tV = plan.an('over') - 0.05, v = 8.9; return { tV, v, x: (t) => XH - 1.75 + v * (t - tV) }; };
// Wagen hebt sich ueber dem Huegel: Vorderachse bei tV, Hinterachse 0.31 s spaeter
const wiege = (t, tV) => { const a = Math.exp(-(((t - tV) / 0.15) ** 2)), b = Math.exp(-(((t - tV - 0.36) / 0.17) ** 2)); return { nick: 0.055 * a - 0.05 * b, hub: 0.05 * a + 0.05 * b }; };
const kombi1 = (plan) => ({ id: 'kombi1', ab: plan.an('The quiet guy rolls') - 0.06, bau(R, plan, S) {
  const w = kombiWelt(R), o = cockpit(R, { typ: 'kombi', blick: 'fahrer', stimmung: 'day', welt: { scene: w.scene, k: w.K }, aussen: null, handy: null, anhaenger: 'zwerg', tasse: { voll: 0.97, r: 0.062, h: 0.13 } }), cam = new Kamera(), K = o.kameras, W1 = WEG(plan), HG = huegel(w), li = licht(w, 'morgen'), ich = new H.IchHaende({ licht: li, dick: 0.07 }); w.scene.add(ich.g); HG.g.position.set(XH, 0, 0); HG.stelle(1, 1);
  const z0 = 1.6; o.gruppe.traverse((q) => { if (q.userData?.schwapp) q.position.x -= 0.13; });
  return { scene: w.scene, look: w.look, cam, zeige(t) {
    const x = W1.x(t), g = wiege(t, W1.tV), s = t - W1.tV; o.gruppe.position.set(x, g.hub, z0); o.gruppe.rotation.z = g.nick; o.gruppe.updateMatrixWorld(true);
    const v = (p, d = [0, 0, 0]) => [p[0] + x + d[0], p[1] + d[1] + g.hub * 0.6, p[2] + z0 + d[2]], F = K.fahrer;
    const q = (a, y, c) => [a, y, c]; const wl = (rx, y, rz) => { const p = o.ort ? o.ort(rx, y, rz) : [-rz, y, rx]; return [p[0] + x, p[1] + g.hub * 0.6, p[2] + z0]; };
    cam.stelle([[S.ab, wl(-0.33, 1.35, 0.22), wl(-0.32, 1.02, -0.66), 66], [S.ab + 0.6, wl(-0.31, 1.36, 0.24), wl(-0.31, 1.03, -0.66), 65], [S.bis, wl(-0.27, 1.34, 0.14), wl(-0.27, 1.04, -0.66), 62]], t, { wackeln: 0.002 });
    const sw = s > 0 ? Math.exp(-s * 1.9) * Math.sin(s * 9.5) : 0; o.zeige(t, cam, { tempo: 20 + 0.4 * Math.sin(t * 3), drehzahl: 0.25, strecke: x, lenk: 0.03 * Math.sin(t * 2), schwapp: [0.34 * sw, 0.1 * Math.cos(s * 7) * (s > 0 ? Math.exp(-s * 2) : 0)], pendel: [s > 0 ? 0.9 * Math.exp(-s * 1.2) * Math.sin(s * 19) : 0.05 * Math.sin(t * 5), s > 0 ? 0.3 * Math.exp(-s) * Math.sin(s * 13) : 0] });
    const ha = o.punkte.haende(0).map((q) => new V(q[0] + x, q[1] + g.hub, q[2] + z0)); ich.zeige({ l: { ziel: ha[0] }, r: { ziel: ha[1] } }, cam, t); w.fokus = new V(x + 6, 0, 0); w.zeige(t, cam);
  } };
} });
const kombi2 = (plan) => ({ id: 'kombi2', ab: plan.an("and doesn't") - 0.04, rein: { art: 'schnitt' }, bau(R, plan, S) {
  const w = kombiWelt(R), o = cockpit(R, { typ: 'kombi', blick: 'seite', stimmung: 'day', welt: { scene: w.scene, k: w.K }, aussen: null, handy: null, anhaenger: 'zwerg' }), cam = new Kamera(), K = o.kameras.seite, W1 = WEG(plan), z0 = 1.6, er = new Figur(RUHIGER, { licht: 'innen', schatten: false, bodenschatten: false, groesse: 0.92 }), tT = plan.an('spill') - 0.12, tasse = requisite('kaffeetasse', { text: '' }); w.scene.add(er.g, tasse);
  return { scene: w.scene, look: w.look, cam, zeige(t) {
    const x = W1.x(t), s = t - W1.tV - 0.36; o.gruppe.position.set(x, 0.03 * Math.exp(-Math.max(0, s) * 3) * Math.sin(s * 8), z0); o.gruppe.updateMatrixWorld(true); const v = (p, d = [0, 0, 0]) => [p[0] + x + d[0], p[1] + d[1], p[2] + z0 + d[2]];
    cam.stelle([[S.ab, v(K[0], [-0.02, 0.0, 0.05]), v(K[1], [-0.15, -0.08, 0]), K[2] - 8], [S.bis, v(K[0], [-0.04, 0.0, -0.04]), v(K[1], [-0.17, -0.06, 0]), K[2] - 9]], t, { wackeln: 0.003 });
    o.zeige(t, cam, { tempo: 20, strecke: x, lenk: 0.02, pendel: [0.8 * Math.exp(-Math.max(0, s) * 0.8) * Math.sin(s * 19), 0.35 * Math.sin(s * 12)] });
    const h = o.punkte.huefte, ha = o.punkte.haende(0).map((q) => new V(q[0] + x, q[1], q[2] + z0)), tr = weich(tT, tT + 0.3, t) * (1 - weich(S.bis - 0.35, S.bis, t)); er.g.position.set(h[0] + x, h[1] - 0.45, h[2] + z0);
    er.zeige({ haltung: 'sitztamsteuer', sitzhoehe: 0.45, gurt: 'l', richtung: 0.12, gesicht: tr > 0.7 ? 'zufrieden' : 'gleichgueltig', haelt: { l: 'tasse' }, hand: { r: ha[0], l: H.misch2([0.3, 0.92], [0.12, 1.12], tr) }, kopfneig: -0.06 * tr }, cam, t); tasse.visible = false; w.fokus = new V(x, 0, 0); w.zeige(t, cam);
  } };
} });

// ---------- 16: die Zeichnung wird lebendig ----------
const skizze = (plan) => ({ id: 'skizze', ab: plan.ende('drop') + 0.05, rein: { art: 'schnitt' }, bau(R, plan, S) {
  const t5 = plan.an('fifty', 2) - 0.03, tL = plan.an('leave') - 0.06, tE = plan.ende('ground') - 0.05, a = zeichne.huegelskizze({ v: 20 }), b = zeichne.huegelskizze({ v: 50 });
  const o = nahaufnahme(R, { was: 'eigen', b: 0.3, h: 0.42, haltung: 'tisch', stift: true, zeichne: (c, w, h, k) => { const [z, u] = Array.isArray(k) ? k : [0, 0]; (z ? b : a)(c, w, h, u); } }), cam = new Kamera(), K = o.kameras;
  // Fahrt: x-Anteil 0..1; Schanze bei u = 0.46
  const fahrt = (t) => (t < tL ? 0.46 * an(t5 + 0.12, tL, t) ** 1.0 : 0.46 + 0.31 * (1 - (1 - an(tL, S.bis, t)) ** 1.6));
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const erst = t < t5, u = erst ? 0.2 + 0.85 * an(S.ab - 0.25, t5, t) : fahrt(t), xc = (-0.15 + 1.35 * u - 0.5) * 0.3, d = Math.max(0, -0.15 + 1.35 * u - 0.47), yc = erst ? 0 : 0.42 * (d * 1.05 - d * d * 0.62), nah = K.nah, G = K.gerade; 
    const fz = weich(t5 + 0.3, tL, t), fk = 0.16 + 0.22 * fz; cam.stelle([[0, [fk * xc + 0.01, -0.09 + 0.45 * yc, 0.72 - 0.12 * fz], [fk * xc, 0.012 + 0.5 * yc, 0], 38]], 0, { rollen: erst ? 0 : -0.05 * weich(tL, tL + 0.4, t) }); cam.position.x += 0.02 * Math.sin((t - S.ab) * 1.1); cam.updateMatrixWorld();
    const schr = an(t5 - 0.05, t5 + 0.3, t); o.zeige(t, cam, { inhalt: erst ? [0, u] : [1, u], stift: t < t5 + 0.34 && t > t5 - 0.25 ? [0.2 + 0.08 * schr, 0.13 + 0.02 * Math.sin(schr * 18)] : [1.35, 0.8], rein: 1 });
  } };
} });

export const teil5 = (plan) => [huegelbau(plan), kombi1(plan), kombi2(plan), skizze(plan)];
