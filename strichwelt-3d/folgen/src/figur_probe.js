// Pruefszenen fuer figur.js: --q "s=o7" (Vergleich mit dem Original), "s=raster&seite=0" (Besetzung), "s=posen&seite=0", "s=mienen", "s=lauf", "s=requisiten&seite=0", "s=auto", "s=ich", "s=menge"
import * as THREE from 'three';
import { folge, Kamera } from './folge.js';
import * as W from './world.js';
import { makeCar } from './car.js';
import { mat, mesh } from './engine.js';
import { Figur, Ding, LOOKS, HALTUNGEN, REQUISITEN, GESICHTER, LICHT, menge, IchHaende, insAuto, mische, posenspur, plappert, PASSANTEN, FRISUREN } from './figur.js';

const strasse = (R, mood = 'day') => { const S = new THREE.Scene(), k = W.sky(S, mood, R); S.add(W.highway(mood)); return { S, k }; };
const wand = (R, farbe = 0x9ec4e6, boden = 0x8a8794) => {
  const S = new THREE.Scene(), k = W.sky(S, 'day', R); S.fog = null;
  S.add(mesh(new THREE.PlaneGeometry(60, 60), mat(boden), { r: [-Math.PI / 2, 0, 0] }), mesh(new THREE.PlaneGeometry(60, 30), mat(farbe), { p: [0, 10, -2.2] }));
  return { S, k };
};
const seiten = {
  o7(R) {
    const { S, k } = strasse(R), a = new Figur(LOOKS.kid), b = new Figur(LOOKS.dale); S.add(a.g, b.g);
    const rot = makeCar('coupe', 0xf00a24, { plate: 'WHPLSH' }); rot.position.set(2.4, 0, -0.4); S.add(rot); const w = makeCar('rover', 0xf4f6fa, {}); w.position.set(-3.4, 0, -3.2); w.rotation.y = 0.5; S.add(w);
    a.g.position.set(-0.62, 0, 0.7); b.g.position.set(0.55, 0, 1.0); const cam = new Kamera();
    return { scene: S, cam, look: k.M.look, zeige: (t) => {
      cam.stelle([[0, [-0.3, 1.5, 8.2], [-0.05, 1.0, 0], 36]], t);
      a.zeige({ haltung: 'steht', richtung: 0.75, gier: 0.12, kopfneig: 0.09, neigung: 0.08, schweiss: 0.9, hand: { r: [1.0, 1.05], l: [0.62, 0.92] }, blinzeln: false }, cam, t);
      b.zeige({ haltung: 'kniet', beine: 'faellt', richtung: -0.4, gier: -0.05, kopfneig: 0.22, neigung: 0.12, gesicht: 'schmerz', schweiss: 0.9, hand: { r: [0.62, 1.25], l: [-0.72, 0.62] }, fuss: { r: [0.05, 0], l: [-0.78, 0.12] } }, cam, t);
    } };
  },
  o37(R) {
    const S = new THREE.Scene(), k = W.sky(S, 'dusk', R); S.background = new THREE.Color(0x182046); k.g.visible = false; const f = new Figur(LOOKS.daleHoch, { licht: 'tag' }); S.add(f.g); const cam = new Kamera();
    return { scene: S, cam, look: {}, zeige: (t) => { cam.stelle([[0, [0, 1.1, 5.0], [0, 1.0, 0], 40]], t); f.zeige({ haltung: 'telefoniert', haelt: { was: 'telefonrueck' }, gesicht: { augen: 'halb', mund: 'schief', brauen: 'normal' }, sprechen: 0.75 * plappert(t), gier: 0.05, kopfneig: -0.05 }, cam, t); } };
  },
  o33(R) {
    const { S, k } = wand(R, 0x5a92cf), f = new Figur(LOOKS.chef, { licht: 'innen' }); S.add(f.g); const cam = new Kamera();
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 1.35, 5.2], [0.1, 1.2, 0], 34]], t); f.zeige({ haltung: 'telefoniert', haelt: 'hoerer', gier: 0.0, sprechen: t > 1 ? 0.35 : 0, gesicht: t > 1 ? {} : { augen: 'zu', mund: 'laecheln' } }, cam, t); } };
  },
  o42(R) {
    const S = new THREE.Scene(), k = W.sky(S, 'dusk', R); k.g.visible = false; S.background = new THREE.Color(0x101645); S.add(mesh(new THREE.PlaneGeometry(60, 60), mat(0x4a4766), { r: [-Math.PI / 2, 0, 0] }));
    const a = new Figur(LOOKS.polizist, { licht: 'nacht' }), b = new Figur(LOOKS.kid2, { licht: 'nacht' }), d = new Figur(LOOKS.daleHoch, { licht: 'nacht' }); S.add(a.g, b.g, d.g); a.g.position.set(-0.3, 0, 0); b.g.position.set(0.65, 0, 0.5); d.g.position.set(-1.3, 0, -2.2); const cam = new Kamera();
    return { scene: S, cam, look: {}, zeige: (t) => { cam.stelle([[0, [0, 1.5, 8.4], [0.05, 0.98, 0], 37]], t);
      a.zeige({ haltung: 'steht', gier: -0.05, haelt: { r: { was: 'zettel', winkel: 0.55 } }, hand: { r: [0.05, 1.02], l: [0.1, 0.9] } }, cam, t); b.zeige({ haltung: 'steht', gier: -0.25, koerper: -0.3, schweiss: 0.7, hand: { r: [0.62, 0.78] } }, cam, t); d.zeige({ haltung: 'inhueften' }, cam, t); } };
  },
  o55(R) {
    const { S, k } = strasse(R, 'rain'), f = new Figur(LOOKS.daleHoch, { licht: 'regen' }); S.add(f.g); const cam = new Kamera();
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 1.35, 2.3], [0, 1.28, 0], 42]], t); f.zeige({ haltung: 'steht', gesicht: 'ertappt', schweiss: 0.9, nass: t > 1 ? 1 : 0, hand: { r: [0.42, 1.0], l: [-0.42, 1.0] } }, cam, t); } };
  },
  o51(R) {
    const { S, k } = wand(R, 0x5a6a62, 0x3a3e44), f = new Figur(LOOKS.ruhigeFrau, { licht: 'regeninnen' }); S.add(f.g); const cam = new Kamera();
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0.2, 1.1, 4.2], [0.3, 0.98, 0], 40]], t); f.zeige({ haltung: 'sitztamsteuer', gurt: 'l', gier: 0.12, koerper: 0.3, sitzhoehe: 0.5 }, cam, t); } };
  },
  raster(R, q) {
    const { S, k } = wand(R, 0xa9cbe8), n = Object.keys(LOOKS), s = +(q.get('seite') || 0), L = (q.get('nur') || '').split(',').filter(Boolean), A = L.length ? L : n.slice(s * 12, s * 12 + 12), F = A.map((x) => new Figur(LOOKS[x], { bodenschatten: false }));
    F.forEach((f, i) => { f.g.position.set(((i % 4) - 1.5) * 1.15, 4.75 - Math.floor(i / 4) * 2.2, 0); S.add(f.g); }); const cam = new Kamera();
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 3.6, 13], [0, 3.6, 0], 32.5]], t); F.forEach((f) => f.zeige({ haltung: q.get('h') || 'steht', gier: t * 0.5, koerper: t * 0.35, blinzeln: false, hinten: q.get('hinten') === '1' }, cam, t)); } };
  },
  posen(R, q) {
    const { S, k } = wand(R, 0xbcd6ea), n = q.get('nur') ? q.get('nur').split(',') : Object.keys(HALTUNGEN), s = +(q.get('seite') || 0), A = n.slice(s * 12, s * 12 + 12), look = LOOKS[q.get('look') || 'dale'], F = A.map(() => new Figur(look, { bodenschatten: true }));
    F.forEach((f, i) => { f.g.position.set(((i % 3) - 1) * 1.75, 6.6 - Math.floor(i / 3) * 2.1, 0); S.add(f.g); }); const cam = new Kamera(); console.log(A.join(' | '));
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 4.35, 15.4], [0, 4.35, 0], 32]], t); F.forEach((f, i) => f.zeige({ haltung: A[i], ...(q.get('nach') ? { nach: +q.get('nach') } : {}), ...(q.get('r') ? { richtung: +q.get('r') } : {}) }, cam, t)); } };
  },
  requisiten(R, q) {
    const { S, k } = wand(R, 0xbcd6ea), n = Object.keys(REQUISITEN), s = +(q.get('seite') || 0), A = n.slice(s * 16, s * 16 + 16), F = A.map((_, i) => new Figur(PASSANTEN[i % 10], { bodenschatten: false }));
    F.forEach((f, i) => { f.g.position.set(((i % 4) - 1.5) * 1.35, 6.1 - Math.floor(i / 4) * 1.95, 0); S.add(f.g); }); const cam = new Kamera(); console.log(A.join(' | '));
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 4.1, 15.4], [0, 4.1, 0], 32]], t); F.forEach((f, i) => f.zeige({ haltung: 'haelthoch', haelt: { was: A[i], text: ['foto', 'zettel'].includes(A[i]) ? undefined : A[i] === 'handtasche' ? '$40' : undefined } }, cam, t)); } };
  },
  mienen(R) {
    const { S, k } = wand(R, 0xbcd6ea), A = Object.keys(GESICHTER), F = A.map((_, i) => new Figur(LOOKS[['dale', 'kid', 'ruhigeFrau', 'chef'][i % 4]], { bodenschatten: false }));
    F.forEach((f, i) => { f.g.position.set(((i % 4) - 1.5) * 0.76, 5.2 - Math.floor(i / 4) * 0.82, Math.floor(i / 4) * -0.15); S.add(f.g); }); const cam = new Kamera(); console.log(A.join(' | '));
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 4.6, 11.6], [0, 4.6, 0], 28]], t); F.forEach((f, i) => f.zeige({ gesicht: A[i], gier: 0.2, blinzeln: false, sprechen: t > 1 ? plappert(t, i) : 0, nurKopf: true, schatten: false }, cam, t)); } };
  },
  lauf(R, q) {
    // oben: Gehzyklus, Rennen, Hinken, Schleichen; darunter eine Figur, die sich einmal dreht
    const { S, k } = wand(R, 0xbcd6ea), L = ['dale', 'kid', 'ruhigeFrau', 'mietoma'], F = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { const f = new Figur(LOOKS[j < 2 ? 'dale' : q.get('look') || 'dale'], { bodenschatten: false }); f.g.position.set((i - 2) * 1.12, 6.4 - j * 2.1, 0); S.add(f.g); F.push(f); }
    const cam = new Kamera(), W2 = ['kaeuferin', 'chef', 'polizist', 'ruhigeFrau', 'geiger'], G = W2.map((n, i) => { const f = new Figur(LOOKS[n], { bodenschatten: false }); f.g.position.set((i - 2) * 1.12, 0.1, 0); S.add(f.g); return f; });
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 4.1, 15], [0, 4.1, 0], 33]], t);
      F.forEach((f, i) => { const j = Math.floor(i / 5), n = i % 5; f.zeige(j < 2 ? { haltung: ['geht', 'rennt'][j], laufphase: n / 5 + t, richtung: 1 } : { haltung: 'geht', laufphase: 0.1, nach: -Math.PI / 2 + (n + 0) * 0.785 + t }, cam, t); });
      G.forEach((f, n) => f.zeige({ hinten: true, haltung: 'steht', richtung: (n - 2) * 0.4 }, cam, t)); } };
  },
  auto(R, q) {
    const { S, k } = strasse(R, q.get('m') || 'day'), art = (q.get('art') || 'coupe'), C = [makeCar(art, 0xf0b41c, { plate: 'DALE 1' }), makeCar(art === 'coupe' ? 'rover' : 'coupe', 0x3a7fd0, {})]; C[0].position.set(0, 0, 0.9); C[1].position.set(0.4, 0, -2.6); C[1].rotation.y = Math.PI; S.add(...C);
    const li = { licht: q.get('m') === 'rain' ? 'regen' : 'tag' }, f = insAuto(C[0], LOOKS.dale, 'fahrer', li), b = insAuto(C[0], LOOKS.kumpel, 'beifahrer', li), h = insAuto(C[1], LOOKS.ruhigeFrau, 'fahrer', li), cam = new Kamera();
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [3.6, 1.6, 4.2], [0.1, 0.8, 0.4], 34], [1, [3.8, 1.5, 0.95], [0, 0.8, 0.9], 30], [2, [0.3, 1.25, 4.4], [0, 0.9, 0.9], 30], [3, [-3.4, 1.7, 3.6], [0.1, 0.8, 0.4], 34]], t);
      f.zeige({ brille: 'auf', gesicht: 'dreist' }, cam, t); b.zeige({ schaut: C[0].position.clone().add(new THREE.Vector3(0, 0.9, 1)) , gesicht: 'panik' }, cam, t); h.zeige({}, cam, t); } };
  },
  ich(R) {
    const { S, k } = strasse(R), H = new IchHaende({ licht: 'tag' }), f = new Figur(LOOKS.dale), cam = new Kamera(); S.add(H.g, f.g);
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 1.5, 4.4], [0, 1.0, 0], 44]], t); f.zeige({ haltung: 'fassungslos' }, cam, t);
      H.zeige(t < 1 ? { l: { ziel: [-0.5, -0.5] }, r: { ziel: [0.5, -0.5] } } : { r: { ziel: [0.1, -0.35], form: 'finger', zeig: 1.9 }, l: { ziel: [-0.45, -0.4], haelt: { was: 'klemmbrett', winkel: -0.1 } } }, cam, t); } };
  },
  menge(R) {
    const { S, k } = strasse(R), O = []; for (let i = 0; i < 18; i++) O.push({ x: -4 + (i % 6) * 1.5 + (i % 5) * 0.13, z: -Math.floor(i / 6) * 2.2 + 1, nach: undefined }); const m = menge(PASSANTEN, O), cam = new Kamera(); S.add(m.g);
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 2.0, 10], [0, 1.0, 0], 40]], t); const t0 = performance.now(); m.zeige(cam, t); console.log('menge ms', Math.round(performance.now() - t0)); } };
  },
  wirkung(R) {
    const { S, k } = wand(R, 0xbcd6ea), A = [['fahrgast', { wind: 1, gesicht: 'panik' }], ['chef', { wind: -1, haltung: 'inhueften' }], ['daleHoch', { nass: 1, gesicht: 'betroffen', schweiss: 0.6 }], ['nachbarin', { traenen: 1, gesicht: 'weint' }],
      ['kid', { stoss: 0.8, gesicht: 'schreck' }], ['kid', { stoss: -0.8, gesicht: 'schmerz' }], ['dale', { roetung: 1, gesicht: 'zorn' }], ['toupetmann', { hutversatz: [0.3, -0.9, 0.7], gesicht: 'schreck' }],
      ['daleVerkaeufer', { bartrutsch: 1, gesicht: 'nervoes', haltung: 'daumen' }], ['polizist', { hut: null, haltung: 'zeigt', haelt: { l: { was: 'klemmbrett' } } }], ['daleMedaille', { haltung: 'jubelt' }], ['rennfahrer', { hut: { art: 'rennhelm', brilleAuf: true }, haltung: 'verschraenkt' }],
      ['kaeuferin', { wind: 0.8, haltung: 'rennt', laufphase: 0.6 }], ['richterin', { haltung: 'haemmert', haelt: 'hammer', beine: 'sitzt' }], ['regenmann', { haltung: 'schirm' }], ['geiger', { haltung: 'geigt', haelt: { r: 'bogen', l: 'geige' }, wind: 0.6, gesicht: 'zufrieden' }]];
    const F = A.map((a, i) => { const f = new Figur(LOOKS[a[0]], { bodenschatten: false }); f.g.position.set(((i % 4) - 1.5) * 1.4, 6.15 - Math.floor(i / 4) * 2.05, 0); S.add(f.g); return f; }), cam = new Kamera();
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 4.1, 16.2], [0, 4.1, 0], 32]], t); F.forEach((f, i) => f.zeige({ gier: 0.2, ...A[i][1] }, cam, t)); } };
  },
  nahreq(R, q) {
    const { S, k } = wand(R, 0xbcd6ea), A = (q.get('nur') || 'grossstempel,aktenkofferoffen,klemmbrett,kuchen,strafliste,handtasche,kralle,stoppuhr,strafzettel').split(','), D = A.map((a, i) => { const d = new Ding({ was: a }); d.g.position.set(((i % 3) - 1) * 0.95, 2.5 - Math.floor(i / 3) * 0.95, 0); S.add(d.g); return d; }), cam = new Kamera();
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 1.5, 6.2], [0, 1.5, 0], 36]], t); D.forEach((d) => d.zeige({}, cam, t)); } };
  },
  o28(R) {
    const S = new THREE.Scene(), k = W.sky(S, 'dusk', R); k.g.visible = false; S.add(mesh(new THREE.PlaneGeometry(60, 60), mat(0xb9b3c4), { r: [-Math.PI / 2, 0, 0] }), mesh(new THREE.PlaneGeometry(60, 30), mat(0xb8a6b8), { p: [0, 10, -1.6] }));
    const f = new Figur(LOOKS.daleBrille, { licht: 'abend' }), cam = new Kamera(); S.add(f.g);
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0.3, 1.5, 6.6], [0.2, 0.9, 0], 38]], t); f.zeige({ haltung: 'daumen', arme: { r: 'zeigt', l: 'inhueften' }, zeigwinkel: 0.12, gesicht: { mund: 'schief' }, gier: 0.2, hand: { r: [0.72, 1.18] } }, cam, t); } };
  },
  o11(R) {
    const { S, k } = strasse(R), a = new Figur(LOOKS.daleBrille), b = new Figur(LOOKS.chef), cam = new Kamera(); S.add(a.g, b.g); const c = makeCar('coupe', 0xf00a24, { plate: 'DALE 1' }); c.position.set(-0.6, 0, -1.6); S.add(c); a.g.position.set(-0.75, 0, 0.9); b.g.position.set(0.75, 0, 0.4);
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 1.6, 8.6], [0, 1.05, 0], 34]], t); a.zeige({ haltung: 'verschraenkt', gier: 0.3, gesicht: { mund: 'schief' } }, cam, t);
      b.zeige({ haltung: 'steht', richtung: -0.5, haelt: { r: { was: 'grossstempel', winkel: -0.25, gross: 0.8 }, l: 'aktenkoffer' }, hand: { r: [0.42, 1.75], l: [-0.34, 0.62] } }, cam, t); } };
  },
  ding(R) {
    const { S, k } = strasse(R), D = [new Ding({ hut: 'polizei' }), new Ding({ was: 'strafzettel' }), new Ding({ was: 'foto' }), new Ding({ hut: 'toupet' }), new Ding({ was: 'geldschein', flach: true }), new Ding({ was: 'aktenkoffer' })], cam = new Kamera();
    D.forEach((d, i) => { d.g.position.set(((i % 3) - 1) * 0.9, i === 4 ? 0.02 : 1.7 - Math.floor(i / 3) * 1.1, 0); S.add(d.g); });
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 1.6, 4.4], [0, 1.0, 0], 40]], t); D.forEach((d, i) => d.zeige({ dreh: i === 0 ? t * 2 + 0.4 : i * 0.1 }, cam, t)); } };
  },
  vogel(R) {
    const { S, k } = strasse(R), a = new Figur(LOOKS.dale), b = new Figur(LOOKS.polizist), c = new Figur(LOOKS.kaeuferin), cam = new Kamera(); S.add(a.g, b.g, c.g); b.g.position.set(1.2, 0, 0.4); c.g.position.set(-1.1, 0, -0.4);
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0.5, 6, 3.2], [0, 0.6, 0], 34], [1, [0.4, 0.25, 3.6], [0, 1.0, 0], 46], [2, [4, 1.5, -3], [0, 0.9, 0], 36], [3, [-3, 1.4, 4], [0, 0.9, 0], 36]], t);
      a.zeige({ haltung: 'steht', nach: b.g, gesicht: 'unschuld' }, cam, t); b.zeige({ haltung: 'zeigt', nach: a.g, hand: { l: null } }, cam, t); c.zeige(posenspur([[0, { haltung: 'steht', nach: 0 }], [0.9, { haltung: 'verschraenkt', nach: 0 }, 0.3], [2.9, { haltung: 'winkt', nach: 0 }, 0.2]], t), cam, t); } };
  },
  nah(R, q) {
    const { S, k } = wand(R, 0x6aa4d8), f = new Figur(LOOKS[q.get('look') || 'dale']), cam = new Kamera(); S.add(f.g);
    return { scene: S, cam, look: k.M.look, zeige: (t) => { cam.stelle([[0, [0, 1.42, 1.15], [0, 1.36, 0], 40]], t); const t0 = performance.now(); f.zeige({ gier: 0.25 + t * 0.3, sprechen: 0.6, schweiss: 0.8 }, cam, t); console.log('nah', f.cv.width, f.cv.height, Math.round(performance.now() - t0)); } };
  },
};
export async function build(R, plan, q) {
  const s = q.get('s') || 'o7';
  return folge(R, { dauer: 10 }, [{ id: 'a', ab: 0, bau: (R) => seiten[s](R, q) }]);
}
