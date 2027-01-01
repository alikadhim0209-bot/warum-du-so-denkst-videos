// Pruefstand fuer fahrzeuge.js: jede ganze Sekunde t ist eine Ansicht. Q="alt=1" zeigt die alten Wagen aus car.js.
import * as THREE from 'three';
import { Kamera } from './folge.js';
import { makeCar } from './car.js';
import * as W from './world.js';
import { TYPEN, Fahrzeug, Kralle, Reifenstapel, Rad, Scherben, Schlauch, schleppe } from './fahrzeuge.js';
import { mesh, mat, canvasTex } from './engine.js';
// Platzhalterkopf (die richtigen Figuren kommen aus einem anderen Teil)
export function kopf(gesicht = 0, haar = '#653c30', hemd = '#f0c016', brille = false) {
  const t = canvasTex(512, 768, (c) => {
    c.lineWidth = 16; c.strokeStyle = '#1c0f10'; c.lineCap = 'round';
    c.fillStyle = hemd; c.beginPath(); c.roundRect(150, 430, 212, 300, 70); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(256, 246, 205, 0, 7); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.arc(256, 246, 205, 0, 7); c.clip(); c.fillStyle = haar; c.beginPath(); c.ellipse(256, 70, 260, 120, 0, 0, 7); c.fill(); c.stroke(); c.restore();
    c.beginPath(); c.arc(256, 246, 205, 0, 7); c.stroke();
    c.fillStyle = '#111'; for (const x of [185, 330]) { c.lineWidth = 9; c.beginPath(); c.moveTo(x - 40, 205); c.lineTo(x + 34, 215); c.stroke(); c.beginPath(); c.ellipse(x, 240, 20, 24, 0, 0, 7); c.fill(); }
    c.lineWidth = 10; c.beginPath(); c.moveTo(210, 340); c.quadraticCurveTo(270, 370, 320, 325); c.stroke();
    if (brille) { c.fillStyle = '#d6b84a'; c.fillRect(140, 205, 110, 60); c.fillRect(275, 205, 110, 60); }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.93), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4 }));
  m.userData.kind = 'figure'; m.position.y = 0.36;
  const g = new THREE.Group(); g.add(m); g.userData.platte = m; return g;
}
W.MOODS.autonacht ??= { top: 0x04083a, mid: 0x0a1470, hor: 0x2438a8, sun: 0xbcd0ff, sunI: 0.9, sky: 0x4a62ff, gnd: 0x1a1838, hemi: 0.75, fog: 0x101a5a, fogD: [40, 260], cloud: ['#26327a', '#141c54'], sunPos: [-10, 18, 12], look: { sat: 1.2, con: 1.1, lift: [0, 0, 0.04] }, fig: 0xe0e4ff, env: 0.5 };
const alt = (typ, farbe, o) => { const g = makeCar(typ, farbe, o); return { g, sitz: null, zeige() {} }; };
const neu = (typ, o = {}, z = {}, fahrer = [0, '#653c30', '#f0c016']) => { const a = new Fahrzeug(typ, o); a.zeige(z, z.t ?? 0.1); if (fahrer) { const k = kopf(...fahrer), s = a.sitz('fahrer'); s.add(k); a.kopf = k; const q = Math.min(1, s.userData.kopfhoehe / 0.72); k.scale.setScalar(q); k.userData.platte.position.y = (s.userData.kopfhoehe - 0.02) / q - 0.415; } return a; };
const hin = (a, x, z, dreh = 0) => { a.g.position.set(x, 0, z); a.g.rotation.y = dreh; return a; };
const LISTEN = {
  teile: [
    ['day', () => [neu('limo', { schild: 'PAYLTR' }, {}), (() => { const k = new Kralle(); k.zeige(1); const g = new THREE.Group(); g.add(k.g); g.position.set(1.45, 0.37, -0.93); g.rotation.y = Math.PI; return { g }; })()], [3.0, 1.0, -3.0], [1.4, 0.45, -0.8], 34],
    ['day', () => [neu('limo', { schild: 'PAYLTR' }, {}), (() => { const k = new Kralle(); k.zeige(0.5); const g = new THREE.Group(); g.add(k.g); g.position.set(1.45, 0.37, -0.93); g.rotation.y = Math.PI; return { g }; })()], [3.0, 1.0, -3.0], [1.4, 0.45, -0.8], 34],
    ['day', () => { const st = new Reifenstapel({}); const r = new Rad({}); r.g.position.set(1.3, 0.37, 0); return [st, r]; }, [2.6, 1.6, -3.2], [0.5, 0.5, 0], 36],
    ['day', () => { const a = neu('limo', {}, { bruchFL: 1, bruchFR: 1 }); const s = new Schlauch({ P: [[-1, 0.05, -4], [0.1, 0.4, -2.6], [0.2, 1.13, -1.2], [0.1, 1.15, 0], [0.2, 1.13, 1.2], [0.1, 0.4, 2.6], [1, 0.05, 4]], r: 0.09 }); s.zeige({ voll: 1 }, 0.3); const c = new Scherben({ art: 'glas', ort: [0.2, 1.2, -0.9], flaeche: [0.8, 0.35, 0.05], wurf: [0, 1.2, -3] }); c.zeige(0.25); return [a, s, c]; }, [2.6, 2.0, -4.2], [0.2, 0.8, 0], 40],
    ['day', () => [neu('limo', {}, { qualm: { reifen: 1, motor: 1 }, motorhaube: 1, strecke: 4 })], [4.6, 2.2, -4.2], [0, 0.9, 0], 48],
    ['day', () => [neu('taxi', { farbe: 0xffb703, schmutz: 0.6 }, { neulack: 0.5, geist: 0.35 })], [1.6, 1.8, -5.4], [0, 0.8, 0], 52],
  ],
  innen: [
    ['dusk', () => [neu('limo', {}, { licht: 1 })], [6.6, 1.3, -0.9], [0, 0.85, -0.1], 28],
    ['autonacht', () => [neu('lieferwagen', {}, { licht: 1 })], [6.4, 1.6, -3.4], [0.6, 1.2, 0], 40],
    ['day', () => [neu('limo', {}, {}, [0, '#8a4a2a', '#429a26'])], [0.72, 1.12, 0.32], [0.1, 1.02, -0.36], 62],
    ['day', () => [neu('limo', {}, { kofferraum: 1 }, null)], [-1.5, 0.62, 0.15], [-3.4, 1.7, -0.1], 70],
    ['day', () => [neu('limo', {}, { lenk: 0.3 }, null)], [-0.45, 1.15, -0.05], [1.2, 0.98, -0.1], 72],
    ['day', () => [neu('feuerwehr', {}, { blaulicht: 0.05 })], [8.6, 2.2, -4.2], [1.2, 1.4, 0], 40],
  ],
  pruefung: [
    ['day', () => { const F = [], P = {}; for (const n of Object.keys(TYPEN)) for (const grob of [false, true]) try { const a = new Fahrzeug(n, { grob, nass: true, lichtkegel: true, schleife: n === 'sport', schild: 'TEST 1' }); const voll = { strecke: 3, lenk: 0.3, nick: 0.02, roll: 0.02, federn: -0.02, zittern: 1, licht: 2, bremslicht: 1, blinker: 'warn', tuerFL: 1, tuerFR: 1, tuerHL: 1, tuerHR: 1, fluegel: 1, kofferraum: 1, motorhaube: 1, stossstange: 1.5, wischer: true, fensterFL: 1, bruchFL: 0.4, bruchFR: 1, bruchHL: 1, bruchF: 0.4, bruchH: 1, platt: { vorderradL: 1 }, ohneRad: ['hinterradR'], neulack: 0.5, abwaschen: 0.5, schmutz: 0.5, geist: 0.3, dellen: 0.7, qualm: { reifen: 1, vorn: 1, motor: 1, auspuff: 1 }, blaulicht: true, ausleger: 0.8, seil: 0.5, hub: 1, pendeln: 1, warnlicht: true, dachschild: 1, leiter: 0.5 };
      const bild = () => { a.g.updateMatrixWorld(true); let h = 0; a.g.traverseVisible((x) => { const e = x.matrixWorld.elements; for (const q of e) { if (!Number.isFinite(q)) throw new Error('NaN Matrix ' + x.name); h += q * 1.37; } if (x.isMesh) { const p = x.geometry.attributes.position; h += p.getX(0) + p.getY(Math.floor(p.count / 2)); if (!Number.isFinite(h)) throw new Error('NaN Geo'); } }); return h.toFixed(3); };
      a.zeige({}, 0); const h0 = bild(); a.zeige(voll, 1.3); bild(); a.zeige({}, 0); const h1 = bild(); if (h0 !== h1) F.push(n + (grob ? '-grob' : '') + ' Rueckkehr ' + h0 + '/' + h1); if (!grob) P[n] = Object.keys(a.S).join(',') + ' :: ' + Object.keys(a.P).filter((k) => !k.startsWith('sitz')).join(','); a.schleife?.({}); a.setzeSchild?.('NEU'); } catch (e) { F.push(n + (grob ? '-grob ' : ' ') + e.message + ' ' + (e.stack || '').split('\n')[1]); } throw new Error('FEHLER ' + JSON.stringify(F).slice(0, 1200)); }, [6, 2.4, -5.6], [0, 0.8, 0], 44],
  ],
  schlepp: [
    ['day', () => { const a = neu('abschlepp', {}, { hub: 1, ausleger: 0.25, seil: 0.35, warnlicht: 0.02 }), b = neu('limo', { schild: 'PAYLTR' }, {}, null); a.g.rotation.y = 0.3; a.g.position.set(3, 0, 0); schleppe(a, b, 1); return [a, b]; }, [2.6, 3.0, -9.0], [-0.4, 1.0, 0.6], 52],
    ['day', () => { const a = neu('abschlepp', {}, { hub: 0.6, ausleger: 0.9, seil: 0.7 }), b = neu('limo', { schild: 'PAYLTR' }, {}, null); a.g.position.set(3, 0, 0); schleppe(a, b, 0.6, { ende: 'heck' }); return [a, b]; }, [-8.6, 2.6, -5.4], [-1, 0.9, 0], 48],
    ['day', () => [neu('kombi', {}, { kofferraum: 1 }, null)], [-5.4, 2.0, -3.2], [-0.8, 0.9, 0], 44],
    ['day', () => [neu('gelaende', { farbe: 0x25cf97 }, { kofferraum: 1, tuerFL: 0.8 })], [-5.0, 2.0, -3.6], [-0.4, 0.95, 0], 46],
    ['day', () => [neu('lieferwagen', { text: 'FAST PARCEL' }, { kofferraum: 1 })], [-6.6, 2.4, -4.6], [-0.4, 1.2, 0], 46],
    ['day', () => [neu('polizei', {}, { tuerFL: 1, motorhaube: 1, kofferraum: 1 })], [4.6, 2.4, -5.0], [0, 0.9, 0], 48],
  ],
  orig3: [
    ['day', () => [hin(neu('gelaende', { farbe: 0x59c3cf }, {}, [0, '#8a4a2a', '#429a26']), -2.6, 1.6, 0.25), hin(neu('limo', {}, {}), 2.6, -1.4, 0.25)], [6.6, 2.7, -5.4], [0.6, 0.7, 0.4], 46],
    ['autonacht', () => [hin(neu('sport', { schleife: true, schild: 'DRV 0001' }, { licht: 1, fluegelL: 1 }), 0, 0, 0.5), hin(neu('lieferwagen', {}, { licht: 2 }), -5.6, -1.2, 0.35)], [2.4, 2.0, -8.0], [-1.2, 1.0, 0], 46],
    ['dusk', () => [hin(neu('gelaende', { farbe: 0x1fce90 }, { licht: 1 }), -1.2, 0.4, 0.2), hin(neu('limo', {}, {}), 3.4, -2.6, 0.2)], [7.4, 2.9, -5.8], [0.8, 0.8, -0.6], 40],
    ['rain', () => [hin(neu('kombi', {}, { licht: 1 }, [0, '#3a2622', '#9a2348']), 0, 0), hin(neu('limo', { farbe: 0xb00a1c }, {}), -1.8, 3.6)], [1.6, 1.7, -3.2], [0.1, 1.05, 0], 50],
    ['day', () => [hin(neu('limo', { schild: 'WHPLSH' }, { dellen: { heck: 0.6 }, stossstange: 1 }), 0, 0, 0)], [-2.6, 1.5, -7.4], [0.2, 1.4, 0], 40],
    ['autonacht', () => [hin(neu('sport', { schild: 'DRV 0001' }, { licht: 1 }), 0, 0, 0)], [-4.4, 1.9, -3.4], [-0.6, 0.9, 0], 48],
  ],
  schau: [
    ['day', () => [neu('limo', { schild: 'PAYLTR' }, { dellen: 0.8, stossstange: 1, bruchHL: 0.4, bruchFL: 1 })], [-4.8, 1.8, -3.8], [-0.5, 0.75, 0], 46],
    ['day', () => [neu('limo', { schild: 'PAYLTR' }, { kofferraum: 1, tuerHL: 0.8, tuerFL: 0.6, motorhaube: 1, qualm: { motor: 1 } }, null)], [-5.2, 2.6, -4.4], [0, 0.9, 0], 48],
    ['day', () => [neu('limo', {}, { platt: { vorderradL: 1 }, ohneRad: ['hinterradL'], fensterFL: 1, lenk: 0.5, strecke: 0.7 })], [4.8, 1.7, -4.4], [0, 0.7, 0], 46],
    ['day', () => [neu('limo', {}, { qualm: { reifen: 1, auspuff: 1 }, strecke: 3, nick: 0.03 })], [-5.4, 1.5, -4.0], [-0.6, 0.8, 0], 46],
    ['day', () => [neu('sport', { schleife: true, schild: 'LOUDR' }, { fluegel: 1 })], [4.8, 2.4, -4.4], [0, 0.95, 0], 52],
    ['autonacht', () => [neu('pickup', { lichtkegel: true }, { licht: 2 })], [6.2, 1.9, -3.4], [0.6, 1.0, 0], 46],
    ['day', () => [neu('taxi', { farbe2: 0x2f6fd0 }, { neulack: 0.55, geist: 0.4 })], [2.2, 1.8, -5.4], [0, 0.8, 0], 50],
    ['day', () => [neu('taxi', { schmutz: 1 }, { dachschild: 0.5 })], [2.2, 1.8, -5.4], [0, 0.8, 0], 50],
  ],
  bogen: [
    ['day', () => { const a = neu('limo', { schild: 'PAYLTR' }, {}), k = new Kralle(); k.zeige(1); a.punkt('vorderradL').add(k.g); return [a]; }, [3.4, 1.1, -3.2], [1.3, 0.5, -0.8], 38],
    ['day', () => { const a = neu('limo', { schild: 'PAYLTR' }, { bruchFL: 1, bruchFR: 1 }), s = new Schlauch({ P: [[-1, 0.05, -4], [0.1, 0.4, -2.6], [0.2, 1.13, -1.2], [0.1, 1.15, 0], [0.2, 1.13, 1.2], [0.1, 0.4, 2.6], [1, 0.05, 4]], r: 0.09 }); s.zeige({ voll: 1 }, 0.3); const c = new Scherben({ art: 'glas', ort: [0.2, 1.2, -0.9] }); c.zeige(0.25); return [a, s, c]; }, [3.0, 2.0, -4.6], [0.2, 0.8, 0], 42],
  ],
  doku: [ // Beispiele aus doc_auto.md
    ['day', () => { const truck = neu('abschlepp', {}, {}), limo = neu('limo', { schild: 'PAYLTR' }, {}); truck.g.position.x = 3; truck.zeige({ strecke: 3, hub: 1, ausleger: 0.25, seil: 0.35, warnlicht: true }, 0.1); schleppe(truck, limo, 1, { schwank: 0.05 }); return [truck, limo]; }, [-1.5, 2.4, -8.6], [-0.4, 1.0, 0], 56],
    ['day', () => { const x = neu('taxi', { farbe2: 0xd01030 }, { neulack: 1, abwaschen: 0.35, geist: 0.3 }), st = new Reifenstapel({ n: 4 }), r = new Rad({ r: 0.37, stil: 'taxi' }); st.zeige({ wackeln: 0.5 }, 0.2); st.g.position.set(-2.9, 0, -1.9); r.g.position.set(1.9, 0, -2.2); r.g.rotation.y = Math.PI; r.zeige({ strecke: 1, eiern: 0.6, kippen: 0 }, 0.2); return [x, st, r]; }, [0.4, 2.0, -6.6], [-0.2, 0.7, 0], 52],
    ['day', () => { const f = neu('feuerwehr', {}, { leiter: 0.5, blaulicht: 0.05 }); f.punkt('trittL').add(kopf(0, '#222', '#c02020')); f.punkt('trittR').add(kopf(0, '#222', '#c02020')); return [f]; }, [-9.0, 2.6, -5.2], [-1.0, 1.7, 0], 50],
    ['day', () => { const a = neu('sport', { schleife: true, schild: 'LOUDR' }, { strecke: 1, nick: 0.12 }); a.g.position.y = 1.2; return [a]; }, [-5.6, 1.4, -3.6], [0, 1.6, 0], 48],
  ],
  zeit: [
    ['day', () => [], [6, 2.4, -5.6], [0, 0.8, 0], 44],
    ['day', () => [neu('limo', {}, {})], [6, 2.4, -5.6], [0, 0.8, 0], 44],
    ['day', () => { const T0 = performance.now(), L = ['limo', 'gelaende', 'pickup', 'kombi', 'stufe', 'taxi'].map((n, i) => hin(new Fahrzeug(n, { grob: true, farbe: [0xf00a22, 0x25cf97, 0x3344cc, 0xd6d5be, 0x888888, 0xffb703][i] }).zeige({}, 0), -i * 6.5, -(i % 2) * 3.4)); window.BAUZEIT = performance.now() - T0; document.title = String(window.BAUZEIT); return L; }, [6, 2.4, -5.6], [0, 0.8, 0], 44],
  ],
  farb: [
    ['day', () => [neu('limo', {}, { }, null)], [-3.4, 2.2, -4.6], [0, 0.8, 0], 50],
    ['day', () => [neu('limo', {}, { blinker: 'L' }, null)], [-3.4, 2.2, -4.6], [0, 0.8, 0], 50],
    ['day', () => [neu('limo', {}, { tuerFR: 0.6, tuerHL: 0.7 }, null)], [-3.4, 2.2, -4.6], [0, 0.8, 0], 50],
    ['day', () => [neu('limo', {}, { platt: { hinterradL: 1 }, kofferraum: 1 }, null)], [-3.4, 2.2, -4.6], [0, 0.8, 0], 50],
  ],
  teile2: [
    ['rain', () => [neu('taxi', { farbe2: 0xd01030, nass: true }, { neulack: 1, abwaschen: 0.5, geist: 0.3, licht: 1 })], [1.6, 1.8, -5.4], [0, 0.8, 0], 52],
    ['autonacht', () => [neu('polizei', { umlicht: true, lichtkegel: true }, { licht: 1, blaulicht: 0.18 })], [5.0, 1.8, -4.4], [0, 0.9, 0], 50],
    ['day', () => [neu('limo', {}, { fensterFL: 1, tuerFR: 0.6, tuerHL: 0.7, blinker: 'L', wischer: 0.6, kofferraum: 1, platt: { hinterradL: 1 } }, null)], [-3.4, 2.2, -4.6], [0, 0.8, 0], 50],
    ['day', () => [neu('bus', {}, { tuerFR: 1 })], [9.4, 2.6, 6.4], [1.6, 1.4, 0], 50],
    ['day', () => [neu('abschlepp', {}, { ausleger: 0.7, seil: 0.4, warnlicht: 0.02 })], [-6.6, 2.6, -5.4], [-0.6, 1.3, 0], 50],
    ['day', () => [neu('feuerwehr', {}, { blaulicht: 0.05 })], [-7.4, 2.8, 6.0], [-0.4, 1.3, 0], 50],
  ],
  lupe: [
    ['day', () => [neu('limo', {}, {})], [3.0, 1.2, -3.0], [1.4, 0.8, -0.8], 24],
    ['day', () => [neu('limo', { schild: 'PAYLTR' }, { })], [-4.2, 0.9, -2.2], [-2.0, 0.55, -0.5], 26],
    ['day', () => [neu('gelaende', {}, {})], [4.4, 0.9, -2.2], [2.0, 0.7, -0.4], 32],
  ],
  nah: [
    ['day', () => [neu('sport', { schleife: true, schild: 'DRV 0001' }, {})], [1.5, 1.6, -4.2], [0, 0.75, 0], 44],
    ['autonacht', () => [neu('sport', { schleife: true, schild: 'DRV 0001' }, { licht: 1 })], [-5.0, 1.6, -1.9], [-1.2, 0.7, 0], 34],
    ['rain', () => [neu('kombi', {}, {}, [0, '#3a2622', '#9a2348'])], [0.6, 1.4, -4.6], [0, 0.8, 0], 46],
    ['day', () => [neu('gelaende', {}, { licht: 1 }, [0, '#8a4a2a', '#429a26'])], [5.4, 1.5, -1.9], [0.8, 0.9, 0], 36],
    ['day', () => [neu('limo', { schild: 'PAYLTR' }, { })], [-5.0, 1.6, -2.2], [-0.8, 0.7, 0], 36],
    ['dusk', () => [neu('pickup', {}, { licht: 1 }, [0, '#b02020', '#333', true])], [5.6, 2.2, -2.9], [0.6, 1.0, 0], 40],
  ],
  sport2: [
    ['day', () => [neu('sport', {}, {})], [5.4, 1.5, -0.6], [1.5, 0.5, 0], 34],
    ['day', () => [neu('sport', { schleife: true }, {})], [3.4, 2.7, -3.6], [0.4, 0.9, 0], 36],
    ['autonacht', () => [neu('sport', { schleife: true, schild: 'DRV 0001' }, { licht: 1 })], [-5.0, 1.6, -1.9], [-1.2, 0.7, 0], 34],
  ],
  sport: [
    ['day', () => [neu('sport', { schleife: true, schild: 'DRV 0001' }, {})], [0.3, 1.5, -6.2], [0, 0.7, 0], 46],
    ['day', () => [neu('sport', { schild: 'DRV 0001' }, { bremslicht: 1 })], [-5.2, 1.9, -3.4], [0, 0.6, 0], 46],
    ['day', () => [neu('sport', {}, { licht: 1 })], [5.2, 1.7, -3.2], [0, 0.6, 0], 46],
    ['day', () => [neu('sport', {}, { fluegelL: 1, fluegelR: 0.5 })], [4.2, 2.2, -4.6], [0, 0.9, 0], 50],
  ],
  orig: [
    ['day', () => [hin(neu('gelaende', {}, {}, [0, '#8a4a2a', '#429a26']), 0, 0), hin(neu('limo', {}, { dellen: { heck: 0.35 }, stossstange: 1 }), 4.3, 1.1, -0.12)], [4.9, 2.6, -1.6], [1.6, 0.75, 0.55], 48],
    ['dusk', () => [hin(neu('gelaende', { farbe: 0x25cf97 }, { licht: 1 }), 0, 0), hin(neu('pickup', {}, { licht: 1 }, [0, '#b02020', '#333', true]), -1.6, 3.4), hin(neu('limo', {}, {}), 4.4, -1.9)], [5.6, 2.6, -5.2], [0.4, 0.9, -0.3], 44],
    ['autonacht', () => [neu('sport', { schleife: true }, { licht: 1 })], [-2.4, 1.7, -6.0], [-0.3, 0.9, 0], 36],
    ['rain', () => [neu('kombi', {}, {}, [0, '#3a2622', '#9a2348'])], [1.4, 1.75, -3.4], [0.2, 1.05, 0], 46],
    ['rain', () => [neu('limo', { farbe: 0xb00a1c, schild: 'WHPLSH', nass: true }, { licht: 1, bremslicht: 1 })], [-9.5, 1.5, 0.3], [0, 0.9, 0], 34],
    ['autonacht', () => [neu('sport', { schleife: true, schild: 'DRV 0001' }, { fluegelL: 1, licht: 1 })], [-4.8, 1.7, -3.6], [-0.4, 0.8, 0], 40],
  ],
  typen: ['limo', 'gelaende', 'pickup', 'sport', 'kombi', 'stufe', 'taxi', 'polizei', 'abschlepp', 'lieferwagen', 'bus', 'feuerwehr'].map((n) => { const k = { bus: 1.75, feuerwehr: 1.45, abschlepp: 1.3, lieferwagen: 1.3 }[n] || 1.1; return ['day', () => [neu(n, {}, { blaulicht: true })], [5.6 * k, 2.3 * k, -5.0 * k], [0, 0.75 * k, 0], 46]; }),
  typenh: ['limo', 'gelaende', 'pickup', 'sport', 'kombi', 'stufe', 'taxi', 'polizei', 'abschlepp', 'lieferwagen', 'bus', 'feuerwehr'].map((n) => { const k = { bus: 1.75, feuerwehr: 1.45, abschlepp: 1.3, lieferwagen: 1.3 }[n] || 1.1; return ['day', () => [neu(n, {}, { blaulicht: true })], [-5.6 * k, 2.3 * k, 5.0 * k], [0, 0.75 * k, 0], 46]; }),
  limo2: [
    ['day', () => [neu('limo', { schild: 'WHPLSH' })], [2.2, 1.6, -4.0], [0.3, 0.95, 0], 38],
    ['day', () => [neu('limo', { schild: 'WHPLSH' }, { kofferraum: 1, tuerFL: 1 })], [-5.4, 2.4, -2.2], [-1.4, 0.75, 0], 34],
    ['day', () => [neu('limo', { schild: 'WHPLSH' }, { bruchFL: 1, bruchFR: 1, dellen: 0.8, stossstange: 1 })], [-4.6, 1.5, -2.4], [-1.0, 0.8, 0], 38],
    ['day', () => [neu('limo', { schild: 'WHPLSH' }, { motorhaube: 1 })], [4.6, 2.3, -2.4], [1.0, 0.8, 0], 38],
  ],
  limo: [
    ['day', () => [neu('limo', { schild: 'WHPLSH' })], [2.9, 1.75, -6.0], [-0.5, 1.0, 0], 38],
    ['dusk', () => [neu('limo', { schild: 'WHPLSH' }, { licht: 1 })], [7.6, 1.9, -0.5], [0, 0.95, -0.1], 26],
    ['rain', () => [neu('limo', { farbe: 0xc00a1c, schild: 'WHPLSH', nass: true }, { licht: 1, bremslicht: 1 })], [-7.2, 1.5, 0.6], [0, 0.85, 0], 30],
    ['day', () => [neu('limo', { schild: 'WHPLSH' })], [-3.4, 1.4, 6.6], [-0.9, 0.85, 0], 36],
    ['day', () => [neu('limo', { schild: 'WHPLSH' }, { tuerFL: 1, tuerHL: 0.8, kofferraum: 1, motorhaube: 1 })], [-4.6, 3.0, -6.2], [-0.2, 0.9, 0], 40],
    ['day', () => [neu('limo', { schild: 'WHPLSH' }, { bruchFL: 1, bruchFR: 1, bruchHL: 0.4, dellen: 0.8, stossstange: 1 })], [-5.0, 1.9, -4.6], [-0.4, 0.9, 0], 38],
  ],
};
export async function build(R, plan, q) {
  const cache = new Map(), LISTE = LISTEN[q.get('l') || 'limo'];
  return { duration: 60, frames: (t) => [{ szene: Math.floor(t + 1e-6), alpha: 1, dx: 0, dy: 0, zieh: 0 }],
    shot(i, t) {
      if (!cache.has(i)) {
        const [mood, bau, p, z, fov] = LISTE[i];
        const S = new THREE.Scene(), k = W.sky(S, mood, R); S.add(W.highway(mood)); const L = bau(S); for (const a of L) S.add(a.g);
        const cam = new Kamera(fov); cam.stelle([[0, p, z, fov]], 0, { wackeln: 0 });
        for (const a of L) if (a.kopf) { a.g.updateMatrixWorld(true); const v = cam.position.clone(); a.kopf.parent.worldToLocal(v); a.kopf.rotation.y = Math.atan2(v.x, v.z); }
        cache.set(i, { scene: S, cam, look: k.M.look });
      }
      return cache.get(i);
    } };
}
