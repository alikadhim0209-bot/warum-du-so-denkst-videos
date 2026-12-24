// Schau- und Pruefszenen fuer effekte.js / requisiten.js:  Q "s=<szene>"
import * as THREE from 'three';
import { mat, mesh, glow, canvasTex } from './engine.js';
import * as W from './world.js';
import { effekt, requisite, REQUISITEN } from './effekte.js';
import { makeCar } from './car.js';
const V3 = THREE.Vector3, misch3 = (a, b, u) => a + (b - a) * u;
function kam(p, z, fov = 40) { const c = new THREE.PerspectiveCamera(fov, 9 / 16, 0.05, 2000); c.position.set(...p); c.lookAt(...z); c.updateMatrixWorld(); return c; }
function boden(farbe = 0xd9d6d0) { const m = mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), mat(farbe), { cast: false }); return m; }
const tag = (R, look) => { const S = new THREE.Scene(), k = W.sky(S, 'day', R); return { S, k, look: { ...k.M.look, ...look } }; };
// Nachtszene zum Pruefen: dunkles Blau, warmes Garagenlicht von links, kuehles Mondlicht
const nacht = (R) => { const S = new THREE.Scene(), k = W.sky(S, 'dusk', R, { clouds: 12 }); k.g.visible = false; S.background = new THREE.Color(0x060a3a); S.fog = null; k.sun.color.set(0xb9a8e8); k.sun.intensity = 0.95; k.sun.position.set(8, 22, 14); k.hemi.color.set(0x5a58c8); k.hemi.groundColor.set(0x2a2458); k.hemi.intensity = 0.75; const l = new THREE.SpotLight(0xfff0c0, 34, 14, 1.0, 0.7, 1.4); l.position.set(-3.4, 3.6, 1.5); l.target.position.set(0, 0.4, 0); S.add(l, l.target); return { S, k, look: { sat: 1.2, con: 1.12, lift: [0.01, 0, 0.05] } }; };
const SZ = {
  // Requisitenbogen: 6 je Bild, t = Seitennummer
  req(R) {
    const { S, k } = tag(R); S.add(boden()); const cam = kam([0, 1.75, 6.4], [0, 1.42, 0], 36.5), N = REQUISITEN.filter((n) => n !== 'schlauch'); let alt = null;
    const O = { schild: { text: '20', form: 'tempo' }, geigenkasten: { offen: 0.9 }, uhrschachtel: { offen: 1 }, faxgeraet: { papier: 0.5 }, koffer: { offen: 0 }, verkaufstisch: { text: "DALE'S MAILBOXES", dach: true }, kasse: { lade: 0.8 }, fernseher: { schleife: true }, briefkasten: { flagge: 0.8, nummer: 14 }, geldbuendel: { lagen: 3 }, parkkralle: {} };
    return { scene: S, cam, look: k.M.look, zeige(t) { if (alt) S.remove(alt); alt = new THREE.Group(); S.add(alt); const s = Math.round(t) * 6; for (let i = 0; i < 6; i++) { const n = N[s + i]; if (!n) break; const q = requisite(n, O[n] || {}), b = new THREE.Box3().setFromObject(q), g = b.getSize(new V3()), c = b.getCenter(new V3()), f = 0.92 / Math.max(g.x * 0.95, g.y * 0.95, g.z * 0.7); const h = new THREE.Group(); q.position.sub(new V3(c.x, b.min.y, c.z)); const d = new THREE.Group(); d.add(q); d.rotation.y = 0.5; d.scale.setScalar(f); h.add(d); h.position.set(i % 2 ? 0.56 : -0.56, 0, 0); h.position.y = 2.05 - Math.floor(i / 2) * 1.05; alt.add(h); const p = mesh(new THREE.BoxGeometry(1.08, 0.04, 0.9), mat(0x9fb3c8)); p.position.set(h.position.x, h.position.y - 0.02, 0); alt.add(p); } } };
  },
  // orig 15.4/15.6: Scheine-Berg und Geldexplosion im Vorgarten
  geldtag(R) {
    const { S, k } = tag(R); S.add(boden(0x5fae3a)); const h = W.house(); h.position.set(0, 0, -7); S.add(h);
    const b = effekt.geldberg({ art: 'scheine', rx: 1.9, rz: 1.8, h: 2.1, t0: 0, t1: 0.8 }), x = effekt.geldexplosion({ ort: [0, 1.6, 0], t0: 0.05, dauer: 1.4, n: 2200, hoch: 9, weit: 5 }); S.add(b.g, x.g); const cam = kam([0.6, 2.4, 9], [0.4, 2.9, 0], 42);
    return { scene: S, cam, look: k.M.look, zeige(t) { b.zeige(t, cam); x.zeige(t, cam); } };
  },
  // orig 28.4/28.8/31.6: Buendelberg bei Nacht
  geldnacht(R) {
    const { S, k, look } = nacht(R); S.add(boden(0x9a92b0)); const b = effekt.geldberg({ rx: 1.9, rz: 1.7, h: 1.35, t0: 0, t1: 0.9 }), x = effekt.geldexplosion({ sorte: 'buendel', ort: [-0.8, 1, -0.8], t0: 0, dauer: 0.5, n: 260, hoch: 8, weit: 4 }), y = effekt.geldexplosion({ ort: [0, 1, -0.5], t0: 0.1, dauer: 0.5, n: 220, hoch: 6, weit: 4, glimm: 0 }); S.add(b.g, x.g, y.g); const cam = kam([0.9, 1.9, 5.4], [0.1, 1.0, 0], 44);
    return { scene: S, cam, look, zeige(t) { b.zeige(t, cam); x.zeige(t, cam); y.zeige(t, cam); } };
  },
  // orig 3.0/3.4/31.6: Aufprall mit Lackteilen, Rauch, Reifenqualm, Bremsspur, Funken
  krach(R) {
    const { S, k } = tag(R); S.add(W.highway('day')); const a = makeCar('coupe', 0xf00a24, { plate: 'DALE' }), c = makeCar('rover', 0xf2f3f5); S.add(a, c); const x = (t) => (t < 0.6 ? misch3(-9, -0.2, t / 0.6) : -0.2 + (1 - Math.exp(-(t - 0.6) * 3)) * 1.2), ax = (t) => (t < 0.6 ? 4.7 : 4.7 + (1 - Math.exp(-(t - 0.6) * 3)) * 1.8);
    const E = [effekt.splitter({ ort: [2.3, 0.75, 0.5], t0: 0.6, v: [-1.5, 2.6, 1.2], n: 60 }), effekt.reifenqualm({ quelle: [(t) => [ax(t) - 1.4, 0, 0.8], (t) => [ax(t) - 1.4, 0, -0.8]], t0: 0, t1: 1.3 }), effekt.rauch({ ort: [2.6, 1.0, 0.2], t0: 0.7, stoss: true, groesse: 1.1, art: 'grau' }), effekt.bremsspur({ bahn: [[-9, 0], [1.6, 0]], t0: 0, t1: 0.6 }), effekt.funken({ ort: [2.3, 0.6, 0.8], t0: 0.6, richtung: [0, 1, 0.6] }), effekt.staub({ ort: [2.3, 0, 0], t0: 0.62, groesse: 1.6 })]; for (const e of E) S.add(e.g); const cam = kam([8.2, 1.9, 7.4], [1.2, 1.0, 0], 42);
    return { scene: S, cam, look: k.M.look, zeige(t) { a.position.x = ax(t); c.position.x = x(t); for (const e of E) e.zeige(t, cam); } };
  },
  wasser(R) {
    const { S, k } = tag(R); S.add(boden(0x8f8f98)); const w = W.house(); w.position.set(0, 0, -9); S.add(w); const y = requisite('hydrant'); y.position.set(-1.1, 0, 0); S.add(y); const rad = (t) => [misch3(-3.5, 3.5, t / 1.6), 0, 2.2];
    const r = mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 30).rotateX(Math.PI / 2), mat(0x1b1a22)); S.add(r);
    const E = [effekt.hydrant({ ort: [-1.1, 0.72, 0], hoehe: 3, t0: 0.2 }), effekt.wasserstrahl({ ort: [0.9, 1.1, 0.4], richtung: [0.75, 0.75, 0.4], tempo: 6.5, t0: 0.1 }), effekt.pfuetze({ ort: rad, t0: 0.2, t1: 1.5, art: 'rad' }), effekt.lache({ ort: [0, 0, 2.2], r: 1.3 }), effekt.pfuetze({ ort: [1.4, 0, 3.2], t0: 0.5 })]; for (const e of E) S.add(e.g); const cam = kam([0.3, 1.9, 8.6], [0.1, 1.8, 0], 42);
    return { scene: S, cam, look: k.M.look, zeige(t) { r.position.set(rad(t)[0], 0.33, 2.2); for (const e of E) e.zeige(t, cam); } };
  },
  glas(R) {
    const { S, k } = tag(R); S.add(boden(0xb9b6bd)); const a = makeCar('coupe', 0xf00a24, { plate: 'PAYLTR' }); S.add(a);
    const E = [effekt.glasbruch({ ort: [0.1, 1.12, 0.82], w: 0.95, h: 0.42, normale: [0, 0.25, 1], t0: 0.2, ganz: true, seed: 2 }), effekt.dampf({ ort: [1.6, 1.0, 0.4], groesse: 0.5 }), effekt.flamme({ ort: [-2.35, 0.32, 0.5], richtung: [-1, 0.05, 0.2], t0: 0.2, t1: 2 }), effekt.glanz({ ort: [1.9, 0.8, 0.7], t0: 0.3, dauer: 0.7 })]; for (const e of E) S.add(e.g); const cam = kam([0.2, 1.7, 5.2], [-0.1, 0.9, 0], 50);
    return { scene: S, cam, look: k.M.look, zeige(t) { for (const e of E) e.zeige(t, cam); } };
  },
  stempel(R, q) {
    const { S, k } = tag(R); S.add(boden(0xe6e2da)); const p = mesh(new THREE.BoxGeometry(1.1, 0.03, 1.4), mat(0xfffdf4)); p.position.set(-0.05, 0.015, 0); S.add(p); const bild = q.get('a') === 'bild';
    const E = [effekt.stempel({ text: 'PAID', t0: 0.6, ort: [0, 0.03, 0], w: 0.85 }), ...(bild ? [effekt.stempel({ art: 'bild', text: q.get('x') || 'SOLD', t0: 0.6 })] : [])]; for (const e of E) S.add(e.g); const cam = kam([0.6, 1.9, 2.4], [0, 0.35, 0], 48);
    return { scene: S, cam, look: k.M.look, zeige(t) { for (const e of E) e.zeige(t, cam); } };
  },
  overlay(R, q) {
    const S = new THREE.Scene(), k = W.sky(S, 'rain', R); S.add(W.highway('rain')); const a = makeCar('coupe', 0xb00a18, { plate: 'IM SLOW', lights: true }); S.add(a); a.position.x = 3; const w = q.get('a') || 'rec', L = { rec: () => [effekt.rec({ tempo: (t) => 54 - t * 10 })], sucher: () => [effekt.fadenkreuz({ ziel: (t) => [420 + t * 80, 980], sperre: 1.2, text: '112 MPH' })], foto: () => [effekt.blitzerfoto({ kennzeichen: 'IM SLOW', ziel: [545, 1090, 210, 110] })], linse: () => [effekt.linsenregen({ erster: { t: 0.2 } })], tempo: () => [effekt.tempolinien({ art: 'bild', staerke: 0.9 }), effekt.tempolinien({ ort: [2, 0.8, 0], richtung: [1, 0, 0] })], blitz: () => [effekt.kamerablitz({ t0: 0.2, dauer: 0.6, negativ: 0.8 })] }, E = L[w](); for (const e of E) S.add(e.g); const cam = kam([-6.5, 1.5, 0.5], [6, 1.6, 0], 50);
    return { scene: S, cam, look: { ...k.M.look, ...(w === 'foto' ? { sat: 0.2, con: 1.25 } : {}) }, zeige(t) { for (const e of E) e.zeige(t, cam); } };
  },
  licht(R) {
    const { S, look } = nacht(R); S.add(boden(0x8a86a0)); const a = makeCar('sedan', 0xf2f4f8, { lights: true }); S.add(a); const E = [effekt.blaulicht({ ort: [0, 1.62, 0], bild: 0.5 }), effekt.scheinwerfer({ ort: [2.3, 0.68, 0.6] }), effekt.scheinwerfer({ ort: [2.3, 0.68, -0.6] }), effekt.wirbel({ ort: [-0.5, 2.4, 0] }), effekt.schweiss({ ort: [-0.5, 2.9, 0] })]; for (const e of E) S.add(e.g); const cam = kam([6, 2.4, 6.6], [0.8, 1.1, 0], 46);
    return { scene: S, cam, look, zeige(t) { for (const e of E) e.zeige(t, cam); } };
  },
  wurf(R) {
    const { S, k } = tag(R); S.add(boden(0x6cb23f)); const N = ['briefkasten', 'muelltonne', 'gartenzwerg', 'fernseher', 'klavierfluegel', 'hut', 'toupet', 'koffer'], E = N.map((n, i) => effekt.wurf({ objekt: n, opt: n === 'klavierfluegel' ? { mass: 0.7 } : {}, von: [-3 + (i % 4) * 1.6, 0.4 + Math.floor(i / 4) * 1.4, -2 + Math.floor(i / 4) * -1.5], v: [1 + i * 0.12, 5.5, 1], dreh: [3, i - 3, 5], t0: 0 })), Z = effekt.zettelsturm({ art: 'wirbel', ort: [0, 2, -1] }); S.add(Z.g); for (const e of E) S.add(e.g); const cam = kam([0, 1.8, 8.5], [0, 1.9, 0], 46);
    return { scene: S, cam, look: k.M.look, zeige(t) { Z.zeige(t, cam); for (const e of E) e.zeige(t, cam); } };
  },
  rauch(R) {
    const { S, look } = nacht(R); S.add(boden(0x9a92b0)); const a = makeCar('coupe', 0x86d020), c = makeCar('rover', 0xd8d4e8, { lights: true }); S.add(a, c); a.position.x = -2; c.position.x = 3.6; c.rotation.y = Math.PI; const E = [effekt.rauch({ ort: [-0.3, 1.0, 0], t0: 0.1, stoss: true, groesse: 1.15 }), effekt.splitter({ ort: [0.4, 0.7, 0.6], t0: 0, v: [0.5, 2, 2], farben: ['#0c0b12', '#0c0b12', '#0c0b12', '#8fd020', '#c01020'] }), effekt.funken({ ort: [0.3, 0.9, 0.6], t0: 0, n: 90 })]; for (const e of E) S.add(e.g); const cam = kam([0.6, 1.7, 7.2], [0.2, 1.35, 0], 46);
    return { scene: S, cam, look, zeige(t) { for (const e of E) e.zeige(t, cam); } };
  },
  feuer(R, q) {
    const { S, k } = q.get('n') ? nacht(R) : tag(R); S.add(boden(0xb9b6bd)); const ku = requisite('kuchen', { text: ['MY', 'HERO'], mass: 2.5 }); ku.position.set(-0.6, 0, 0.6); const ta = requisite('kaffeetasse', { mass: 4 }); ta.position.set(0.35, 0, 0.8); const u = requisite('uhrschachtel', { mass: 3 }); u.position.set(-0.55, 0, -0.6); S.add(ku, ta, u); const E = [effekt.dampf({ ort: [-0.6, 0.35, 0.6], groesse: 0.5 }), effekt.dampf({ ort: [0.35, 0.42, 0.8], groesse: 0.3 }), effekt.flamme({ ort: [0.5, 0.5, -0.4], richtung: [1, 0.1, 0.1], t0: 0, t1: 5, laenge: 0.8 }), effekt.flamme({ ort: [0.35, 0, -0.9], richtung: [0, 1, 0], t0: 0, t1: 5, laenge: 1, dicke: 0.24 }), effekt.glanz({ ort: [-0.45, 0.42, -0.45], t0: 0.3, dauer: 0.7 })]; for (const e of E) S.add(e.g); const cam = kam([0.1, 1.5, 4.2], [0.05, 0.55, 0], 42);
    return { scene: S, cam, look: k.M.look, zeige(t) { for (const e of E) e.zeige(t, cam); } };
  },
  // Zettelwand, Scheine in der Luft, Konfetti, Laub
  luft(R) {
    const { S, k } = tag(R); S.add(boden(0xc9b79a)); const E = [effekt.zettelwand({ w: 5, h: 2.4, fuell: (t) => t / 1.5 }), effekt.konfetti({ ort: [-1.5, 0.3, 2.2], t0: 0.2, n: 260, hoch: 5 }), effekt.laub({ ort: [1.6, 0, 2], breite: 2, n: 40 }), effekt.geldregen({ ort: [0, 0, 2.6], breite: 4, tiefe: 1.5, n: 60 })]; E[0].g.position.set(0, 0, 0); for (const e of E) S.add(e.g); const cam = kam([0.4, 1.7, 7.2], [0, 1.5, 0], 42);
    return { scene: S, cam, look: k.M.look, zeige(t) { for (const e of E) e.zeige(t, cam); } };
  },
  // Bewegliche Requisiten: Parkkralle am Rad, Geigenkasten auf, Klappstuhl, Faxpapier, Stativkamera, Koffer
  beweg(R) {
    const { S, k } = tag(R); S.add(boden(0xa9a8b0)); const a = makeCar('coupe', 0xf0c400); a.position.set(-1.6, 0, -1.8); S.add(a); const n = {}; const ad = (name, o, p, dy = 0) => { const r = requisite(name, o); r.position.set(...p); r.rotation.y = dy; S.add(r); return (n[name] = r); };
    ad('parkkralle', { r: 0.34 }, [-0.12, 0.34, -0.86]); ad('geigenkasten', {}, [-0.9, 0, 1.2], 0.3); ad('klappstuhl', {}, [1.5, 0, 0.2], -0.6); ad('faxgeraet', { text: 'APPROVED' }, [0.4, 0, 1.5], -0.2); ad('stativkamera', { art: 'kasten' }, [2.3, 0, -0.8], -0.7); ad('koffer', {}, [1.35, 0, 1.6], 0.2);
    const cam = kam([1.4, 1.9, 6.6], [0.45, 0.75, 0], 40); return { scene: S, cam, look: k.M.look, zeige(t) { const u = Math.min(1, t); n.parkkralle.stelle({ zu: u, schloss: u }); n.geigenkasten.stelle({ offen: u, klick1: 1, klick2: 1 }); n.klappstuhl.stelle({ geklappt: 1 - u }); n.faxgeraet.stelle({ papier: u }); n.stativkamera.stelle({ blitz: t > 0.9 && t < 1.1 ? 1 : 0 }); n.koffer.stelle({ offen: u }); } };
  },
  ein(R, q) { const { S, k } = tag(R); S.add(boden()); const n = q.get('n'), o = JSON.parse(q.get('o') || '{}'), x = requisite(n, o); S.add(x); const b = new THREE.Box3().setFromObject(x), c = b.getCenter(new V3()), r = b.getSize(new V3()).length(); const cam = kam([0, 1, 1], [0, 0, 0], 26); return { scene: S, cam, look: k.M.look, zeige(t) { cam.position.set(c.x + Math.sin(t) * r * 2.6, c.y + r * (+q.get('h') || 0.9), c.z + Math.cos(t) * r * 2.6); cam.lookAt(c); cam.updateMatrixWorld(); } }; },
};
export async function build(R, plan, q) {
  const n = q.get('s') || 'req'; let a;
  return { duration: 10, frames: () => [{ szene: n, alpha: 1, dx: 0, dy: 0, zieh: 0 }], shot: (s, t) => { a ??= SZ[n](R, q); a.zeige(t); return a; } };
}
