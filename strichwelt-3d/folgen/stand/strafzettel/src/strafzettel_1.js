// Folge "strafzettel", Teil 1: Haken, steinreich (Wohnzimmer, Sofaritze), Garage
import * as H from './strafzettel_hilfe.js';
import { V, klemm, weich, misch, stoss, schnitte, S } from './strafzettel_hilfe.js';
import { wohnzimmer } from './orte_innen.js';
import { vorstadt } from './orte_aussen.js';
import { fernwelt } from './fernwelt.js';
// Lachen: Kopf in den Nacken, Schultern huepfen
export const lacht = (t, k = 1) => ({ sprechen: 0.35 + 0.5 * Math.abs(S(t * 13)) * k, stoss: 0.16 * k * S(t * 26), kopfneig: 0.07 * S(t * 6.5), versatz: [0, 0.018 * k * Math.abs(S(t * 13))] });
const haken = (plan) => ({ id: 'haken', ab: 0, ueber: (c, t, B) => H.haken(c, t, B, 0, 2.0, [['WIE VIEL?!', '#ffd21f', 1.35]], 0.085), bau(R, plan, Sz) {
  const s = H.buehne(R), { cam } = s, t1 = plan.an('Er sammelt') - 0.06, t2 = plan.an('Bis er') - 0.04, tD = plan.an('diesen') + 0.14, tF = tD + 0.36, x = -3.0, z = 4.55;
  return { scene: s.scene, look: s.look, cam, zeige(t) {
    s.ruhe(t, { px: null }); const i = schnitte(cam, [[0, [[0, [-5.35, 1.5, 3.75], [-2.92, 1.14, 4.82], 50], [t1, [-5.15, 1.5, 3.85], [-2.92, 1.16, 4.82], 50]]], [t1, [[t1, [-5.9, 0.7, 4.9], [-2.9, 1.2, 4.6], 50], [t2, [-5.6, 0.8, 5.0], [-2.9, 1.22, 4.6], 50]]], [t2, [[t2, [-4.95, 1.5, 4.3], [-2.95, 1.32, 4.76], 48], [Sz.bis, [-4.78, 1.5, 4.3], [-2.95, 1.32, 4.87], 49]]]], t);
    const k1 = klemm(1 - Math.abs(t - 0.28) / 0.2), k2 = klemm(1 - Math.abs(t - 1.55) / 0.2), ku = Math.max(k1, k2);
    if (i === 0) s.figur(s.hen, x, 0, z, { gier: misch(0.25, 1.05, weich(0, 1, ku)), koerper: 0.1, neigung: -0.05 + 0.08 * ku, gesicht: ku > 0.35 ? { augen: 'zu', brauen: 'hoch', mund: 'o' } : { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, ...(ku > 0.35 ? { sprechen: 0.1 } : lacht(t)), haelt: { r: H.zettelGriff(0.08, { gross: 1.05 }), l: H.faecher(3, -1) }, hand: { r: { ziel: [misch(0.5, 0.29, ku), misch(0.98, 1.02, ku) + 0.03 * S(t * 9) * (1 - ku)], winkel: misch(-0.1, -0.12, ku), ellbogen: -1, vor: true }, l: { ziel: [-0.44, 0.86 + 0.02 * S(t * 11)], winkel: 0.12 } } }, t);
    if (i === 1) { const w = S((t - t1) * 9); s.figur(s.hen, x, 0, z, { gier: 0.1, gesicht: { augen: 'zu', brauen: 'hoch', mund: 'grinsen' }, ...lacht(t, 1.2), neigung: -0.08, haelt: { r: H.faecher(5, 1), l: H.faecher(5, -1) }, hand: { r: { ziel: [0.5, 1.04 + 0.07 * w], winkel: 0.1 + 0.1 * w, ellbogen: -1 }, l: { ziel: [-0.5, 1.04 - 0.07 * w], winkel: -0.1 + 0.1 * w, ellbogen: -1 } }, beine: 'breit' }, t); }
    if (i === 2) { const u = weich(tD, tD + 0.34, t), fr = t > tF, zu = [0.3, 0.44, 0.6].some((d) => t > tF + d && t < tF + d + 0.07), q = weich(tF, tF + 0.1, t); s.figur(s.hen, x, 0, z, { gier: 0.55, blick: [0.9, 0.3], gesicht: fr ? { augen: 'weit', ...(zu ? { augenR: 'gekniffen' } : {}), brauen: 'hoch', mund: 'grinsen' } : { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, ...(fr ? { sprechen: 0, blinzeln: false, stoss: -0.25 * stoss(t, tF, 0.3, 9), schweiss: 0.6 * q } : lacht(t, 0.8)), neigung: -0.03, kopfneig: fr ? 0.06 : 0.05 * S(t * 6.5), haelt: { r: H.zettelGriff(1 - u, { gross: 1.1, wenden: true }) }, hand: { r: { ziel: [0.46, 1.02 + 0.06 * S(u * Math.PI) + (fr ? 0.006 * S(t * 41) : 0)], winkel: -0.05 + 0.12 * S(u * Math.PI) }, l: [-0.46, 0.72] } }, t); }
    s.ende(t);
  } };
} });
const reich = (plan) => ({ id: 'reich', ab: plan.an('Henrik ist') - 0.1, rein: { art: 'reiss', dauer: 0.25 }, bau(R, plan, Sz) {
  const rb = (c, w, h) => { c.fillStyle = '#fbe9b4'; c.fillRect(0, 0, w, h); c.fillStyle = '#e2452f'; c.fillRect(0, 0, w, h * 0.2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `900 ${w * 0.12}px "Libre Franklin"`; c.fillText('STRAFZETTEL', w / 2, h * 0.1); c.fillStyle = '#c9302a'; c.font = `900 ${w * 0.34}px "Libre Franklin"`; c.fillText('50 €', w / 2, h * 0.55); };
  const o = wohnzimmer(R, { stimmung: 'tag', tapete: ['#6a4a9a', '#7d5cb0', '#f2c437'], vorhang: 0xd9a93a, rahmenbild: rb, tv: (c, w, h) => { c.fillStyle = '#ffd21f'; c.fillRect(0, 0, w, h); } }), cam = new H.Kamera(50), li = { ton: '#ffffff', seite: 1, stufe: { sat: o.look.sat, con: o.look.con, lift: o.look.lift } }, hen = new H.Figur(H.HENRIK, { licht: li }); o.scene.add(hen.g);
  const Rh = []; const gold = H.mat(0xe2a92c, { roughness: 0.3, metalness: 0.4 }), tex = H.canvasTex(300, 420, rb); [[-1.55, 1.95], [-1.12, 1.45], [-1.6, 1.32], [-0.1, 1.95], [0.32, 1.5], [-0.12, 1.4], [0.45, 2.15], [-1.1, 2.1]].forEach(([x, y], i) => { const g = new H.THREE.Group(); g.add(H.mesh(new H.THREE.BoxGeometry(0.34, 0.46, 0.03), gold, {}), H.mesh(new H.THREE.PlaneGeometry(0.28, 0.4), new H.THREE.MeshBasicMaterial({ map: tex, color: 0xdddddd }), { p: [0, 0, 0.017] })); g.position.set(x, y, -2.18); g.rotation.z = 0.05 * S(i * 3); o.scene.add(g); Rh.push(g); });
  const t1 = plan.an('Fünfzig') - 0.08, tg = plan.an('in der') - 0.05, tz = plan.an('Sofaritze') + 0.25, P = o.punkte.sofa;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const i = schnitte(cam, [[0, [[Sz.ab, [-0.15, 1.0, 1.7], [-0.6, 1.25, -1.7], 54], [t1, [-0.35, 1.1, 1.35], [-0.6, 1.25, -1.7], 54]]], [t1, [[t1, [0.3, 1.08, 0.75], [-0.46, 0.93, -1.55], 48], [Sz.bis, [0.16, 1.04, 0.6], [-0.36, 0.97, -1.55], 48]]]], t);
    hen.g.position.set(P[0] + (i ? -0.05 : 0), 0, P[2] + 0.1); const sitz = 0.5;
    if (i === 0) hen.zeige({ haltung: 'sitzt', sitzhoehe: sitz, schaut: cam, neigung: -0.1, brille: 'hoch', gesicht: 'dreist', ...lacht(t, 0.5), arme: 'hintermkopf' }, cam, t);
    else { const g = weich(t1 + 0.15, tg, t) * (1 - weich(tz, tz + 0.22, t)), wu = g > 0.9 ? 0.02 * S(t * 24) : 0, z = weich(tz, tz + 0.22, t); hen.zeige({ haltung: 'sitzt', sitzhoehe: sitz, neigung: 0.14 * g - 0.06 * z, gier: 0.7 * (1 - z) + 0.2, blick: [0.6, 0.6 * g], brille: 'hoch', gesicht: z > 0.5 ? { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' } : { augen: 'halb', brauen: 'frech', mund: 'schief' }, ...(z > 0.9 ? lacht(t, 0.8) : {}), haelt: z > 0.05 ? { r: H.scheinGriff(0.3 * S(t * 12) * z) } : undefined, hand: { r: { ziel: [misch(misch(0.45, 0.47, g), 0.44, z) + wu, misch(misch(0.75, 0.5, g), 1.08, z)], vor: z < 0.1 ? undefined : true }, l: [-0.45, 0.62] } }, cam, t); }
    o.zeige(t, cam, { tapete: 0, lampe: 0.6 });
  } };
} });
const garage = (plan) => ({ id: 'garage', ab: plan.an('Also rast') - 0.1, rein: { art: 'schnitt' }, bau(R, plan, Sz) {
  const o = vorstadt(R, { stimmung: 'tag' }); fernwelt(o, { ort: 'vorstadt' }); const P = o.punkte, a = H.goldwagen({ land: H.MARKE, schild: '22' }), cam = new H.Kamera(55), li = { ton: '#ffffff', seite: -1, stufe: { sat: o.look.sat, con: o.look.con, lift: o.look.lift } }, im = H.imWagen(a, H.HENRIK, 'fahrer', { licht: li, kopf: 0.94 }); o.scene.add(a.g); a.g.rotation.y = Math.PI / 2; const t0 = Sz.ab + 0.55, zf = (t) => 10.6 - 2.2 * Math.max(0, t - t0) ** 2 * 3.1 - 1.2 * Math.max(0, t - t0), qu = H.effekt.reifenqualm({ quelle: [(t) => [-4.2, 0.1, zf(t) + 1.35], (t) => [-2.6, 0.1, zf(t) + 1.35]], t0: t0 - 0.35, t1: Sz.bis, art: 'dick', richtung: [0, 0, 1] }); o.scene.add(qu.g);
  const tv = t0 + 1.06;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const z = zf(t); a.g.position.set(-3.4, 0.03, z); P.haus?.tor?.(weich(Sz.ab - 0.3, t0 - 0.05, t)); { const q = [misch(-5.6, -6.5, weich(t0 - 0.2, t0 + 0.7, t)), misch(0.7, 1.25, weich(t0 - 0.2, t0 + 0.7, t)), 1.5], zi = [-3.7, 1.02, Math.max(-8, zf(t - 0.03) + 0.1)], f = misch(50, 56, weich(t0, t0 + 0.9, t)); H.fliege(cam, [[t - 1, q, zi, f], [t + 1, q, zi, f]], t, { wackeln: 0.01, schlag: 0.5 * stoss(t, tv, 0.4, 8) }); } a.zeige({ strecke: 10.6 - z, licht: 1, fensterFL: 1, nick: 0.035 * weich(t0, t0 + 0.15, t), zittern: 1 }, t); im.zeige({ brille: 'auf', gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' }, ...lacht(t, 0.5) }, cam, t); qu.zeige(t, cam); o.zeige(t, cam);
  } };
} });
export const teil = (plan) => [haken(plan), reich(plan), garage(plan)];
