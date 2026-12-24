// Der Wald mit dem ersten Blitzer: ein Ort fuer alle Einstellungen der Akte 4 und 5 (stiller Mann, Kasten, Schlaeuche, gruener Sportwagen, Kombi)
import * as THREE from 'three';
import { mat, mesh, canvasTex, newId } from './engine.js';
import { klemm, weich, spur, stoss } from './folge.js';
import { landstrasse } from './orte_aussen.js';
import { temposchild } from './aussen_vorstadt.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, LOOKS, variante } from './figur.js';
import { imWagen } from './helfer.js';
import { requisite, effekt } from './effekte.js';
import { schwung } from './fahrten.js';
import { V, welt, DALEB, Huete, SCHRIFT } from './blitzer_hilfe.js';

export const RUHIG = variante(LOOKS.rennfahrer, { kleidung: 'regenmantel', farbe: '#8a9a6a', streifen: null, hut: null, gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' } });
export const RENN = LOOKS.rennfahrer;
export const MED = { text: 'SAFEST DRIVER', r: 0.42 };

// Messuhr am Kasten: grosses Zifferblatt, stelle(sek 0..)
export function messuhr(r = 0.2) {
  const g = new THREE.Group(), T = canvasTex(512, 512, (c) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(256, 256, 256, 0, 7); c.fill(); c.translate(256, 256); c.fillStyle = '#17121f'; for (let i = 0; i < 60; i++) { c.save(); c.rotate((i / 60) * 6.2832); c.fillRect(i % 5 ? -3 : -7, -240, i % 5 ? 6 : 14, i % 5 ? 22 : 46); c.restore(); } c.font = `900 66px ${SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.2832; c.fillText(['0', '.01', '.02', '.03'][i], Math.sin(a) * 146, -Math.cos(a) * 146 + 6); } c.font = `800 34px ${SCHRIFT}`; c.fillStyle = '#c3202c'; c.fillText('SECONDS', 0, 62); });
  const rand = mat(0xd9b04a, { roughness: 0.3, metalness: 0.5, emissive: 0x4a3008, emissiveIntensity: 0.4 }), rot = mat(0xe0262e, { emissive: 0x801018, emissiveIntensity: 0.6 }); g.add(mesh(new THREE.CylinderGeometry(r * 1.08, r * 1.12, 0.07, 44).rotateX(Math.PI / 2), rand), mesh(new THREE.TorusGeometry(r * 1.02, r * 0.09, 12, 48), rand, { p: [0, 0, 0.035] }), mesh(new THREE.CircleGeometry(r * 0.97, 44), mat(0xffffff, { map: T, emissive: 0xffffff, emissiveMap: T, emissiveIntensity: 0.6 }), { p: [0, 0, 0.038], cast: false, kind: 'noink' })); const Z = new THREE.Group(); Z.position.z = 0.05; g.add(Z); Z.add(mesh(new THREE.BoxGeometry(r * 0.09, r * 0.9, 0.012), rot, { p: [0, r * 0.32, 0] }), mesh(new THREE.CylinderGeometry(r * 0.13, r * 0.13, 0.02, 20).rotateX(Math.PI / 2), rot)); for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.2, 0.05, 24, 1, false, 0, 6.3), rand, { p: [s * r * 0.5, r * 1.12, 0], r: [Math.PI / 2, 0, 0] }));
  g.stelle = (u) => { Z.rotation.z = -u * 6.2832; }; g.stelle(0); return g;
}

export function wald(R) {
  return welt('wald', () => {
    const o = landstrasse(R, { stimmung: 'regen', tafeltext: [['LEARN TO DRIVE', 0.8], ['SLOWLY', 1.4, '#c3202c']], hutbaum: true, bucht: true }), W = o.scene, P = o.punkte, bahn = o.bahn, L = { licht: 'regen' };
    o.w = (s, y, q) => bahn(s, q, y).p.toArray(); o.v = (s, y, q) => bahn(s, q, y).p.clone();
    const a = new Fahrzeug('sport', { schild: 'IM SLOW', glasFront: 0.35, glasSeite: 0.4 }), k = new Fahrzeug('kombi', { schild: 'OLD 1', glasFront: 0.45, glasSeite: 0.5 }), d = imWagen(a, DALEB, 'fahrer', L), rk = imWagen(k, LOOKS.rennfahrerHelm, 'fahrer', L), ds = new Figur(DALEB, L), mr = new Figur(RUHIG, L), st = requisite('klappstuhl', { farbe: 0xd8402a }); W.add(a.g, k.g, ds.g, mr.g, st); const dc = new Figur(DALEB, { ...L, schatten: false, bodenschatten: false }); W.add(dc.g);
    { const b = bahn(4.1, 5.3, 0.07); P.stuhl = { p: b.p, r: b.r }; } st.position.copy(P.stuhl.p); st.rotation.y = P.stuhl.r + Math.PI + 0.5; const sch = temposchild(o.W, '30'); { const b = bahn(5.6, 4.6, 0.05); sch.position.copy(b.p); sch.rotation.y = b.r - Math.PI / 2 - 0.12; sch.scale.setScalar(0.94); W.add(sch); }
    // die beiden Gummischlaeuche deutlich lesbar: orange Huelle ueber den dunklen Schlaeuchen
    { const HB = 3.5, m = mat(0xf07a18, { roughness: 0.35, emissive: 0x7a2c04, emissiveIntensity: 0.55 }); for (const i of [0, 1]) { const pt = []; for (let j = 0; j <= 22; j++) { const q = -HB - 0.7 + ((4.62 + HB + 0.7) * j) / 22; pt.push(bahn(i * 1.5 + 0.03 * Math.sin(j * 1.7 + i), q, 0.026 + (Math.abs(q) > HB + 0.4 ? 0.05 : 0)).p); } pt.push(bahn(1.9 + i * 0.12, 4.75, 0.3).p, bahn(2.0 + i * 0.08, 4.75, 0.98).p); const kv = new THREE.CatmullRomCurve3(pt); (o.schlauchbahn ??= [])[i] = kv; W.add(mesh(new THREE.TubeGeometry(kv, 130, 0.044, 10), m)); P.schlaeuche[i].gruppe.children.at(-1).traverse((x) => { if (x.isMesh) x.material = m; }); } }
    // grosse Messuhr oben auf dem Kasten, ein Zifferblatt je Fahrtrichtung: aus jeder Fahrt lesbar
    const uhr = new THREE.Group(), U2 = [1, -1].map((v) => { const u = messuhr(0.27); u.position.x = v * 0.035; u.rotation.y = (v * Math.PI) / 2; uhr.add(u); return u; }); uhr.stelle = (x) => U2.forEach((u) => u.stelle(x)); uhr.position.set(-0.02, 1.94, 0); P.stativ.add(uhr, mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.14, 14), mat(0x2a2d34), { p: [-0.02, 1.64, 0] }));
    Object.assign(o, { a, k, d, rk, ds, dc, mr, st, sch });
    // steht: { auto:[s,q,{..}], kombi:[s,q,dreh,{..}], ruhig: pose|null, stuhl: true, regen: 0..1, klar: 0..1, blitz: 0..1, druck:[t0,t1], zeitlupe }
    o.stelle = (t, cam, z) => {
      o.klart(z.klar || 0); o.staerke = z.regen ?? 1; o.zeitlupe = z.zeitlupe ?? 1; P.blitz(z.blitz || 0); uhr.stelle(z.uhr || 0); uhr.scale.setScalar(z.uhrgross || 1); const D = z.druck || [1e9, 1e9]; P.schlaeuche.forEach((h, i) => h.druck((t - D[i]) * (z.lupe || 1), z.rad ?? 2.6, z.v ?? 7));
      P.tafel.gruppe.visible = !!z.tafel; a.g.visible = !!z.auto; if (z.auto) { const [s, q, p = {}, dr = 0] = z.auto, b = bahn(s, q); a.g.position.copy(b.p); a.g.position.y += p.hub || 0; a.g.rotation.y = b.r + dr; a.zeige({ strecke: s, licht: 1, wischer: (z.klar || 0) < 0.5, ...p }, t); }
      { const [s, q, dr, p] = z.kombi || [15.5, 7.0, 0, {}], b = bahn(s, q, q > 4 ? 0.07 : 0); k.g.position.copy(b.p); k.g.rotation.y = b.r + (dr || 0); k.g.visible = z.kombi !== null; k.zeige({ strecke: s, ...p }, t); rk.zeige({ sichtbar: !!(p && p.fahrer), gesicht: 'streng', ...(p?.fahrer || {}) }, cam, t); }
      st.visible = z.stuhl !== false; sch.visible = z.schild !== false; mr.g.position.copy(z.ruhigort || P.stuhl.p); const r = z.ruhig; mr.zeige(r ? { haltung: 'sitzt', nach: P.stuhl.r + 1.35, ...r } : { sichtbar: false }, cam, t);
      const m = z.dale; d.zeige(m ? { brille: 'auf', medaille: MED, gesicht: 'dreist', ...m } : { sichtbar: false }, cam, t); if (z.dalesteht) ds.g.position.copy(z.dalesteht.ort); ds.zeige(z.dalesteht ? { medaille: MED, ...z.dalesteht } : { sichtbar: false }, cam, t); if (z.dalelehnt) dc.g.position.copy(z.dalelehnt.ort); dc.zeige(z.dalelehnt ? { medaille: MED, ...z.dalelehnt } : { sichtbar: false }, cam, t);
    };
    return o;
  });
}
// Haltungen des stillen Mannes: Schirm links, Tee rechts
// Fahrt in Strassenkoordinaten: K = [[t, [s,y,quer], [s,y,quer], fov], ...]; s0/z0 = mitfahrender Anteil (z. B. Ort des Wagens)
// Blitz fuers ganze Bild: hoechstens ein Bild ganz weiss, dann ausklingen
export const weissblitz = (t0, dauer = 0.34, staerke = 0.2) => effekt.kamerablitz({ t0, dauer, halt: 0, staerke });
// Glanzstern, der von Baeumen und Wagen verdeckt wird
export const glanzstern = (p) => { const st = effekt.glanz(p); st.g.traverse((x) => { if (x.material) { x.material.depthTest = true; x.material.needsUpdate = true; } }); return st; };
export function strassenfahrt(cam, o, K, t, { s0 = 0, ruheAus = false, ruheAn = false, ...r } = {}) {
  const W = schwung(K.map(([a, p, z, f = 50]) => [a, [...p, ...z, f]]), t, { ruheAus, ruheAn }), hoch = Math.max(0.28, W[1]);
  return cam.stelle([[0, o.w(W[0] + s0, hoch, W[2]), o.w(W[3] + s0, W[4], W[5]), W[6]]], t, r);
}
export const TEE = (t, k = 1) => ({ gesicht: { augen: 'halb', brauen: 'normal', mund: 'zu' }, hand: { l: [-0.34, 0.8], r: [0.36, 0.72 + 0.015 * Math.sin(t * 3)] }, haelt: { l: { was: 'regenschirm', gross: 1.25, farbe: '#c3303a' }, r: { was: 'tasse', gross: 1.15 } } });
