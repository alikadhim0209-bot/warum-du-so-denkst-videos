// Akt 2: Dales Fahrdienst: LATE?, Braut, Chirurg, Flieger; Lichthupe; Anschnallen; Einsteigen in den Flieger ueber Ohio
import * as THREE from 'three';
import { Kamera, klemm, weich, spur, zitter } from './folge.js';
import { autobahn, vorstadt, tafel } from './orte_aussen.js';
import { cockpit } from './orte_innen.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, Ding, IchHaende, LOOKS, posenspur, redet, variante } from './figur.js';
import { imWagen, bewegung } from './helfer.js';
import { effekt, requisite } from './effekte.js';
import { anAuto, umkreise, schwung, fliege } from './fahrten.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { stoss, V, welt, buehne, imCockpit, Huete, bogen, u01, puls, feder, COP, DALE, DALEB, flugzeug, bahn3d, dachschild, BRAUT, CHIRURG, STEWARDESS, schleier, mundschutz, amKopf } from './blitzer_hilfe.js';

const MED = { text: 'SAFEST DRIVER', r: 0.42 };
export const szenen = (plan) => {
  const an = (w, n) => plan.an(w, n), T4 = an('so the next') - 0.06, T4b = an('late') - 0.06, tA = an('bride'), tB = an('surgeon'), tC = an('guy'), T4c = an('plane') - 0.12, T5 = an('a buddy') - 0.1;
  return [
    // 4: EINE Fahrt neben dem rollenden Wagen durch die Vorstadt: Schild aufs Dach, Braut, Chirurg und Koffermann rennen heran und springen auf, das Flugzeug zieht darueber weg
    { id: 'fahrdienst', ab: T4, rein: { art: 'blende', dauer: 0.3 }, bau(R, plan, S) {
      const o = vorstadt(R, { stimmung: 'nachmittag', kreuzung: false }), W = o.scene, cam = new Kamera(), a = new Fahrzeug('limo', { schild: 'IM SLOW', glasFront: 0.35, glasSeite: 0.4 }); W.add(a.g);
      fernwelt(o, { ort: 'vorstadt', flugzeug: false, skyline: [[-1000, 90, 1.2], [1010, -120, 0.8]] }); const lv = leben(o, { ort: 'vorstadt', autos: 0, raeder: 0, dichte: 0.8, sperre: [[-90, 60, -5.8, 5.6]] });
      const ds = dachschild(); W.add(ds); const dw = imWagen(a, DALEB, 'fahrer', { licht: 'tag' }), br = new Figur(BRAUT, { licht: 'tag' }), ch = new Figur(CHIRURG, { licht: 'tag' }), gu = new Figur(LOOKS.fahrgast, { licht: 'tag' }); W.add(br.g, ch.g, gu.g);
      const brI = imWagen(a, BRAUT, 'hintenL', { licht: 'tag' }), chI = imWagen(a, CHIRURG, 'hintenR', { licht: 'tag' }), guI = imWagen(a, LOOKS.fahrgast, 'beifahrer', { licht: 'tag' });
      const fl = flugzeug({ seite: 1 }); W.add(fl); const zug = bahn3d(); W.add(zug);
      const tw = an('week') + 0.12, sA = tA + 0.3, sB = tB + 0.36, sC = an('left') + 0.06, los = sC + 0.12, V0 = 4.6, X0 = -24;
      const x = (t) => X0 + V0 * (t - T4) + (t > los ? 9 * (t - los) ** 2 : 0);
      const q = effekt.reifenqualm({ quelle: [(t) => [x(t) - 1.5, 0, 1.2], (t) => [x(t) - 1.5, 0, 2.9]], t0: los, t1: T5 + 0.3, art: 'zart' }), rm = effekt.staub({ ort: (t) => [x(t), 1.5, 2], t0: tw, groesse: 0.4, n: 8 }), sg = effekt.glanz({ ort: (t) => [x(t) + 0.45, 2.0, 1.7], t0: tw + 0.05, groesse: 0.5 }), rs = effekt.geldregen({ ort: [X0 + 3, 0, 0.5], breite: 9, tiefe: 5, hoehe: 4.5, sorte: 'konfetti', n: 260, t0: T4 - 1.5, t1: T4 + 0.3 }); W.add(q.g, rm.g, sg.g, rs.g);
      // Lauf der Fahrgaeste in Wagenkoordinaten [vor, quer]: von links heran, dann hinein (Hechtsprung ins Fenster)
      const spr = (s, w) => ({ an: (t) => t > s - 1.35 && t < s + 0.24, p: (t) => { const [r0, z0] = spur([[s - 1.35, [w[0] + 2.4, -4.7]], [s - 0.35, [w[0] + 0.15, -1.95], 'linear'], [s, [w[0] + 0.1, -1.75]], [s + 0.24, [w[0], -0.55], 'rein']], t); return new V(x(t) + r0, 0.62 * Math.sin(Math.PI * 0.62 * u01(t, s, s + 0.24)), 2 + z0); }, u: (t) => u01(t, s, s + 0.24) });
      const A = spr(sA, [-0.95]), B = spr(sB, [-0.95]), C = spr(sC, [0.35]);
      return { scene: W, look: o.look, cam, zeige(t) {
        const X = x(t); o.mische('sonnenuntergang', weich(tC, T5 + 0.1, t) * 0.95); lv.licht?.(t > tC + 0.6 ? 'abend' : 'tag');
        const hieb = t - tw, fed = hieb > 0 ? -0.09 * Math.exp(-hieb * 6) * Math.cos(hieb * 20) : 0, ld = (s) => (t > s ? -0.07 * Math.exp(-(t - s) * 7) * Math.cos((t - s) * 22) : 0);
        a.g.position.set(X, 0, 2); a.zeige({ strecke: X, licht: 1, fensterFL: 1, nick: t > los ? 0.05 * Math.exp(-(t - los) * 2) : 0.006 * Math.sin(t * 9), federn: fed + ld(sA + 0.24) + ld(sB + 0.24) + ld(sC + 0.24), tuerHL: puls(t, sA - 0.45, sA + 0.42, 0.14) + puls(t, sB - 0.4, sB + 0.4, 0.14) }, t);
        anAuto(cam, { p: [X, 0, 2] }, [[T4, [2.9, 1.45, -4.3], [0.1, 1.5, 0], 50], [T4b, [5.2, 1.65, -4.4], [-1.4, 1.4, -0.7], 50], [tB, [6.8, 1.75, -3.7], [-2, 1.45, -0.9], 50], [tC + 0.2, [7.6, 1.7, -3.4], [-3, 2.0, -0.9], 52], [T4c + 0.35, [8.4, 1.45, -3.1], [-4, 3.6, -0.4], 56], [T5 + 0.1, [11.5, 1.3, -3.4], [-2, 4.3, -0.4], 60]], t, { wackeln: 0.014, schlag: 0.3 * stoss(t, tw, 0.3) });
        // Schild: Dale haelt es zum Fenster hinaus und knallt es aufs Dach
        const zu = weich(tw - 0.12, tw, t), hol = weich(tw - 0.5, tw - 0.14, t); a.g.updateWorldMatrix(true, true); const dach = a.punkt('dach').getWorldPosition(new V()); const neben = new V(X + 0.35, 1.5 + 0.55 * hol + 0.03 * Math.sin(t * 11), 0.72);
        ds.position.lerpVectors(neben, dach, zu); ds.rotation.set(0, 0, a.k.rotation.z + (t < tw ? 0.22 * (1 - zu) + 0.05 * Math.sin(t * 7) : 0.06 * Math.exp(-hieb * 5) * Math.sin(hieb * 25))); ds.an(t > tw + 0.12 ? (hieb < 0.5 && Math.sin(hieb * 45) < 0 ? 0.1 : 1) : 0.2);
        const griff = ds.position.clone().add(new V(0.1, 0.06, -0.16)), Cg = t > tC + 0.1 && t < sC;
        dw.zeige({ brille: 'auf', gesicht: Cg ? 'staunt' : t > sA - 0.2 && t < sA + 0.4 ? 'freude' : { augen: 'strahlend', brauen: 'wuetend', mund: 'grinsen' }, medaille: MED, wind: -0.3, nick: Cg ? -0.3 : 0, lenk: 0.08 * Math.sin(t * 5), ...(t < tw + 0.12 ? { hand: { r: { ziel: griff, vor: true } } } : {}) }, cam, t);
        // Fahrgaeste
        const lauf = (P, t) => ({ haltung: 'rennt', nach: 0.35, laufphase: (P.p(t).x + 40) / 1.9 }), flieg = { haltung: 'fliegt', gesicht: 'schreck', dreh: -0.9, stoss: 0.4, nach: undefined, richtung: 0.6 };
        const setz = (f, P, pose, extra) => { f.g.position.copy(P.p(t)); const u = P.u(t); f.zeige({ sichtbar: P.an(t), ...(u > 0 ? flieg : { ...lauf(P, t), ...pose }), ...extra }, cam, t); };
        setz(br, A, { gesicht: { augen: 'weit', brauen: 'traurig', mund: 'schrei' }, schaut: a.g, arme: 'haendehoch' }, { vorne: schleier(0.7, t) });
        setz(ch, B, { gesicht: { augen: 'weit', brauen: 'hoch', mund: 'zu' }, arme: { r: 'telefoniert' }, haelt: { r: 'telefon' }, schweiss: 1 }, { vorne: mundschutz(0.3) });
        setz(gu, C, { gesicht: { augen: 'weit', brauen: 'traurig', mund: 'schrei' }, arme: { r: 'zeigthoch' }, haelt: { l: { was: 'koffer', gross: 1.1 } }, schweiss: 0.7 }, { wind: 0.7 });
        const v5 = t > los ? 1 : 0;
        brI.zeige({ sichtbar: t > sA + 0.2, gesicht: v5 ? 'panik' : 'freude', haltung: 'sitzt', arme: v5 ? 'haendehoch' : 'schoss', vorne: schleier(-0.3, t) }, cam, t); chI.zeige({ sichtbar: t > sB + 0.2, gesicht: v5 ? 'panik' : 'staunt', haltung: 'sitzt', vorne: mundschutz(0) }, cam, t); guI.zeige({ sichtbar: t > sC + 0.2, gesicht: 'panik', haltung: 'sitzt', arme: 'haendehoch' }, cam, t);
        // Brautschleppe klemmt in der Tuer und flattert hinterher
        const bp = A.p(t); zug.visible = t > sA - 1.35; if (t < sA + 0.2) zug.lege((u) => [bp.x - 0.1 - 2.2 * u, 0.6 * (1 - u) ** 2 + 0.08 + bp.y * (1 - u) + 0.12 * u * Math.sin(t * 13 - u * 7), bp.z - 0.05 + 0.1 * Math.sin(u * 6 - t * 9), 0.35 + 0.75 * u, 0.04]); else { const zugv = 0.45 + 0.55 * v5; zug.lege((u) => { const L = 2.6 + 4.4 * klemm(t - sA, 0, 1); return [X - 0.95 - L * u, 0.6 + (0.3 * zugv - 0.2) * Math.min(1, u * 3) + (0.1 + 0.4 * u) * zugv * (0.4 + 0.5 * Math.sin(t * 15 - u * 8)), 0.98 - 0.35 * u * Math.sin(t * 10 - u * 6) * zugv, 0.3 + 0.7 * Math.min(1, u * 2.2), 0.05]; }, [0, 0.5, 0.87]); }
        // Flugzeug: startet weit hinten ueber der Strasse und donnert ueber sie hinweg
        fl.visible = t > tC - 0.4; const fu = spur([[tC - 0.4, [-150, 21, 3], 'linear'], [T5 + 0.2, [30, 15, 1.4], 'linear']], t); fl.position.set(X + fu[0], fu[1], fu[2]); fl.rotation.set(0.05 * Math.sin(t * 2), 0, 0.13); fl.zeigt(t);
        for (const e of [q, rm, sg, rs]) e.zeige(t, cam); o.zeige(t, cam);
      } };
    } },
    // 5: violette Autobahn, EINE Fahrt vor dem Wagen (Original 18.7 s): der Kumpel schiebt sich daneben und blinkt auf, Dale geht vom Gas, hinter der Werbetafel lauert der Streifenwagen
    { id: 'lichthupe', ab: T5, rein: { art: 'reiss', dauer: 0.26 }, bau(R, plan, S) {
      const xd = 60, o = autobahn(R, { stimmung: 'sonnenuntergang', eigene: 0.6, verkehr: 0.7, hutbaum: [], donut: [], werbung: [], bruecken: [], portal: [] }), W = o.scene, cam = new Kamera(), pu = new Fahrzeug('pickup', { glasFront: 0.3, glasSeite: 0.4, schild: 'WATCH IT', lichtkegel: true }), a = new Fahrzeug('limo', { schild: 'IM SLOW', glasFront: 0.35, glasSeite: 0.4, lichtkegel: true }), pol = new Fahrzeug('polizei', {}); a.punkt('dach').add(dachschild()); W.add(pu.g, a.g, pol.g); fernwelt(o, { ort: 'autobahn', skyline: [[-960, 90, 1.25], [820, -640, 1]] });
      const ku = imWagen(pu, LOOKS.kumpel, 'fahrer', { licht: 'abend' }), d = imWagen(a, DALEB, 'fahrer', { licht: 'abend' }), br = imWagen(a, BRAUT, 'hintenL', { licht: 'abend' }), c = new Figur(LOOKS.polizist2, { licht: 'abend', groesse: 1.1 }); W.add(c.g);
      const tF = an('flashes') + 0.05, tL = an('lights') + 0.02, tX = an('cop'), blink = (t) => (t > tF && t < tF + 0.13) || (t > tF + 0.24 && t < tF + 0.4) || (t > tL && t < tL + 0.15) || (t > tL + 0.21 && t < tL + 0.4), T6 = an('you pay') + 0.1;
      const x = (t) => spur([[S.ab - 0.2, xd - 43, 'linear'], [tL, xd - 5, 'linear'], [tX + 0.05, xd + 9.5, 'raus'], [T6, xd + 14, 'linear']], t), rel = (t) => schwung([[S.ab - 0.2, [-3]], [tF, [1.6]], [tL + 0.1, [2.4]], [tX - 0.05, [6]], [T6, [40]]], t)[0];
      const q = effekt.reifenqualm({ quelle: [(t) => [x(t) - 1.4, 0, 2.9], (t) => [x(t) - 1.4, 0, 4.5]], t0: tL + 0.1, t1: tX - 0.1, art: 'zart', groesse: 0.5 }); W.add(q.g); const strahl = o.licht([0, 2, 0], { farbe: 0xe8f0ff, k: 0, weite: 26 });
      return { scene: W, look: o.look, cam, zeige(t) {
        const X = x(t), P = X + rel(t), an_ = blink(t); pu.g.position.set(P, 0, -0.3); pu.zeige({ strecke: P, licht: an_ ? 2 : 0.5, dachlicht: an_ ? 2 : 0, zittern: 0.2 }, t);
        a.g.position.set(X, 0, 3.7); a.zeige({ strecke: X, licht: 1, bremslicht: t > tL ? 1 : 0, nick: -0.045 * puls(t, tL + 0.05, tX, 0.15), fensterFL: 1 }, t); pol.g.position.set(xd + 1.6, 0, 10.9); pol.g.rotation.y = Math.PI / 2 + 0.35; pol.zeige({ licht: 0.4 }, t);
        anAuto(cam, { p: [X, 0, 3.7] }, [[S.ab - 0.1, [12.0, 1.85, -3.2], [-9, 1.9, -2.35], 57], [tF + 0.1, [12.0, 1.9, -3.3], [-9, 1.95, -2.35], 57], [tL + 0.34, [12.4, 1.95, -3.3], [-9, 2.0, -2.2], 57], [tX + 0.12, [7.8, 1.9, -1.9], [-7, 2.05, 2.2], 51], [T6, [7.2, 1.95, -1.7], [-6, 2.0, 3.3], 50]], t, { wackeln: 0.014 });
        strahl.position.set(P + 4, 2.4, 0.6); strahl.intensity = an_ ? 55 : 0;
        ku.zeige({ gesicht: { augen: 'halb', brauen: 'normal', mund: 'grinsen' }, brille: 'auf', nick: 0.1 * Math.sin(t * 8), schaut: cam, sprechen: 0 }, cam, t);
        const brav = t > tL + 0.3; d.zeige(brav ? { gesicht: 'unschuld', brille: 'hoch', schaut: cam, medaille: MED, haltung: 'sitztamsteuer', hand: { r: { ziel: new V(X + 0.55, 1.3 + 0.03 * Math.cos(t * 13), 2.45 + 0.1 * Math.sin(t * 13)), form: 'offen', vor: true } } } : { gesicht: t < tF + 0.1 ? { augen: 'strahlend', brauen: 'wuetend', mund: 'grinsen' } : 'schreck', brille: t < tL ? 'auf' : 'nase', wind: 0.6, medaille: MED, gier: t > tF + 0.1 ? 0.8 : 0 }, cam, t);
        br.zeige({ haltung: 'sitzt', gesicht: brav ? 'unschuld' : 'panik', vorne: schleier(brav ? 0.05 : 0.5, t) }, cam, t);
        c.g.position.set(xd + 1.2, 0, 7.75); c.zeige({ haltung: 'steht', nach: a.g, gesicht: { augen: 'halb', brauen: 'skeptisch', mund: 'zu' }, haelt: { r: { was: 'donut', gross: 1.25 } }, hand: { r: [0.3, 1.18 + 0.05 * Math.sin(t * 9)] }, arme: { l: 'inhueften' } }, cam, t);
        q.zeige(t, cam); o.zeige(t, cam);
      } };
    } },
    // 6: auf der Rueckbank: doppelt zahlen, dann erst klickt der Gurt
    { id: 'gurt', ab: an('you pay') - 0.07, rein: { art: 'reissrechts', dauer: 0.26 }, bau(R, plan, S) {
      const o = cockpit(R, { typ: 'limo', blick: 'rueckbank', stimmung: 'dusk', anhaenger: null, handy: null }), cam = new Kamera(), d = imCockpit(o, DALEB, 'abend'), ich = new IchHaende({ licht: 'abend', dick: 0.07 }); o.scene.add(ich.g);
      o.scene.traverse((m) => { if (m.isGroup && m.children.length === 3 && m.position.x === 0 && m.position.y === 0 && Math.abs(m.position.z - 1.1) < 1e-6) m.visible = false; }); // Rueckbank stuende vor der Kamera
      const tP = an('pay'), tD = an('double'), tG = an('there') + 0.1, tK = an('clicks') + 0.1;
      const schein = (n) => (c) => { for (let i = 0; i < n; i++) { c.save(); c.rotate(-0.22 + i * 0.34 - (n - 1) * 0.12); c.translate(0, -15); c.beginPath(); c.roundRect(-19, -9, 38, 18, 1.5); c.fillStyle = i % 2 ? '#7fb06c' : '#5f9a58'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#17121f'; c.stroke(); c.beginPath(); c.roundRect(-16, -6.3, 32, 12.6, 1); c.lineWidth = 0.8; c.strokeStyle = '#2f6d3a'; c.stroke(); c.beginPath(); c.arc(0, 0, 4.8, 0, 7); c.fillStyle = '#cfe0b8'; c.fill(); c.stroke(); c.font = '900 7px "Libre Franklin"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2f6d3a'; c.fillText('$', 0, 0.4); c.fillText('100', -11.2, 0.3); c.fillText('100', 11.2, 0.3); c.restore(); } };
      const zunge = (c) => { c.save(); c.beginPath(); c.moveTo(-5, 1); c.lineTo(5, 1); c.lineTo(172, -236); c.lineTo(144, -248); c.closePath(); c.fillStyle = '#5b4a66'; c.fill(); c.lineWidth = 1.7; c.strokeStyle = '#17121f'; c.stroke(); c.beginPath(); for (const q of [-0.62, -0.3, 0.3, 0.62]) { c.moveTo(q * 5, -1); c.lineTo(158 + q * 14, -242 + q * 6); } c.lineWidth = 0.9; c.strokeStyle = '#7d6a8c'; c.stroke(); c.beginPath(); c.roundRect(-5.5, 2, 11, 16, 2); c.fillStyle = '#c3c7d2'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#17121f'; c.stroke(); c.beginPath(); c.roundRect(-2.6, 8, 5.2, 5.5, 1); c.fillStyle = '#17121f'; c.fill(); c.restore(); };
      const schloss = (c) => { c.beginPath(); c.moveTo(-6, 6); c.lineTo(6, 6); c.lineTo(10, 60); c.lineTo(-10, 60); c.closePath(); c.fillStyle = '#3b3d4c'; c.fill(); c.lineWidth = 1.7; c.strokeStyle = '#17121f'; c.stroke(); c.beginPath(); c.roundRect(-8.5, -17, 17, 25, 3); c.fillStyle = '#24232c'; c.fill(); c.stroke(); c.beginPath(); c.roundRect(-6, -13, 12, 9, 1.6); c.fillStyle = '#ee2b33'; c.fill(); c.lineWidth = 1.2; c.stroke(); c.font = '900 3.3px "Libre Franklin"'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('PRESS', 0, -7.3); };
      const tH = an('there') - 0.02, ziel = tafel(4.2, 2.1, [['AIRPORT', 1.3]], { grund: '#1c7a3e', farbe: '#fff', rand: '#fff', leucht: 0.5 }), bremst = 0.42, v6 = 62, weg = (t) => { const u = klemm((t - tH) / bremst); return -118 + v6 * (Math.min(t, tH) - S.ab) + v6 * bremst * (u - u * u / 2); };
      ziel.rotation.y = -Math.PI / 2; for (const s of [-1.4, 1.4]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4, 10), new THREE.MeshStandardMaterial({ color: 0x8b92a6 })); p.position.set(s, -2, -0.1); ziel.add(p); } o.scene.add(ziel);
      const fremd = [[0xf2efe6, -3.7, 60, 'kombi'], [0x2f6fd0, 3.7, 84, 'stufe'], [0xe8a020, -3.7, 100, 'lieferwagen'], [0x35a06a, 3.7, 38, 'gelaende'], [0xc23b3b, -9.5, 60, 'kombi', 1], [0xe9e4da, -12.5, 95, 'lieferwagen', 1], [0x3a6ea8, -9.5, 140, 'stufe', 1], [0xe0b030, -12.5, 185, 'gelaende', 1]].map(([farbe, z, x0, art, gegen]) => { const a = new Fahrzeug(art, { farbe, grob: true }); o.scene.add(a.g); if (gegen) a.g.rotation.y = Math.PI; return { a, z, x0, gegen }; }); // werden ueberholt / kommen entgegen
      return { ...o, cam, zeige(t) {
        for (const f of fremd) { const s = weg(t) - weg(S.ab), X = f.gegen ? f.x0 - s - 28 * (t - S.ab) : f.x0 - s * 0.75; f.a.g.position.set(X, 0, f.z); f.a.g.visible = Math.abs(X) < 120; f.a.zeige({ strecke: s, licht: 1 }, t); }
        ziel.position.set(13.5 + weg(99) - weg(t), 2.75, 3.6); const g = 1 - klemm((t - tH) / bremst), ruck = t > tH + bremst ? 1.0 * stoss(t, tH + bremst, 0.4) : -0.25 * weich(tH, tH + 0.2, t), K = o.kameras.rueckbank[0], TE = an('then he') + 0.2;
        fliege(cam, [[S.ab, [K[0] - 0.36, K[1] + 0.0, K[2] + 0.42], [0.45, 1.0, -0.78], 80], [tP + 0.2, [K[0] - 0.38, K[1] + 0.0, K[2] + 0.38], [0.5, 1.0, -0.66], 80], [tH + 0.05, [K[0] - 0.42, K[1] + 0.0, K[2] + 0.12], [0.75, 1.0, -0.12], 80], [tK, [K[0] - 0.36, K[1] + 0.02, K[2] + 0.02], [0.78, 0.98, -0.1], 79], [TE, [K[0] - 0.24, K[1] + 0.03, K[2] - 0.03], [0.8, 0.98, -0.1], 77]], t, { wackeln: 0.004 + 0.008 * g, schlag: 0.8 * ruck + 0.15 * stoss(t, tK, 0.2) });
        const nimmt = t > tD + 0.34, gibt = t > tP - 0.2 && !nimmt;
        d.zeige(t < tG + 0.1 ? { haltung: 'sitzt', nach: undefined, richtung: 0.15, schaut: cam, brille: 'nase', gesicht: nimmt ? { augen: 'dollar', brauen: 'frech', mund: 'grinsen' } : 'frech', hand: { r: [0.66, 1.2] }, handform: { r: nimmt ? 'faust' : 'schale' }, haelt: nimmt ? { r: { was: 'geldfaecher', gross: 1.0 } } : null, sprechen: 0 } : { hinten: true, haltung: 'sitztamsteuer', gesicht: 'dreist', brille: 'auf', kopfneig: 0.05 * Math.sin(t * 5), wind: -0.4 * g }, cam, t);
        const nach = 0; const rein = weich(S.ab, tP + 0.1, t), z1 = t > tD - 0.02 ? 2 : 1, zieh = weich(tG + 0.12, tK - 0.02, t), H = {}; 
        if (t < tG + 0.12) { const weg = weich(tD + 0.3, tG + 0.1, t); H.r = { ziel: [0.44 + 0.3 * weg, -1.33 + 0.62 * rein - 1.2 * weg + 0.03 * stoss(t, tD, 0.3, 8)], ...(nimmt ? { form: 'offen' } : { haelt: Object.assign(schein(z1), {}) }) }; } else { const j = 0.012 * Math.sin(t * 40) * (1 - g); const kl = weich(tK - 0.1, tK, t); H.l = { ziel: [0.06, -0.36 - 0.75 * (1 - weich(tG + 0.12, tG + 0.45, t)) - 0.1 * nach], haelt: schloss }; H.r = { ziel: [0.95 - 0.89 * zieh + j, 0.72 - 0.32 * zieh - 0.16 * kl - 0.1 * nach], haelt: zunge }; }
        H.abstand = 0.17; ich.zeige(H, cam, t); o.zeige(t, cam, { tempo: 112 * g, drehzahl: 1 + 5.5 * g, strecke: weg(t), gas: g > 0.99 ? 1 : 0, bremse: g > 0 && g < 1 ? 1 : 0, nick: 0.03 * ruck, lenk: 0.05 * Math.sin(t * 9) * g });
      } };
    } },
    // 7: im Tempo des Flugzeugs: umsteigen, dann ueber Ohio
    { id: 'flieger', ab: an('then he') - 0.08, rein: { art: 'reiss', dauer: 0.26 }, bau(R, plan, S) {
      const T0 = S.ab, v = 46, TP = an('and the guy') - 0.06, tO = an('over') - 0.05, o = autobahn(R, { stimmung: 'nacht', eigene: 0.5, verkehr: 0.9, hutbaum: [], donut: [], werbung: [], bruecken: [], portal: [], haeuser: true }), W = o.scene, cam = new Kamera(), a = new Fahrzeug('sport', { schild: 'IM SLOW', glasFront: 0.35, glasSeite: 0.4, lichtkegel: true }); W.add(a.g); const ds = dachschild(); ds.scale.setScalar(0.62); fernwelt(o, { ort: 'autobahn', flugzeug: false, ballon: false, skyline: [[560, 940, 1.0], [820, -640, 1]] });
      const x = (t) => v * (t - T0), d = imWagen(a, DALEB, 'fahrer', { licht: 'nacht' }), gu = new Figur(LOOKS.fahrgast, { licht: 'nacht', schatten: false, bodenschatten: false }), sw = new Figur(STEWARDESS, { licht: 'nacht', schatten: false, bodenschatten: false }), fl = flugzeug({ nacht: true, seite: -1 }); W.add(gu.g, sw.g, fl);
      const xO = x(tO + 0.75) + 19, ohio = new THREE.Group(), ta = tafel(5.4, 2.7, [['WELCOME TO', 0.7], ['OHIO', 1.5, '#ffe04a']], { grund: '#1c7a3e', farbe: '#fff', rand: '#fff', leucht: 0.75 }); ohio.add(ta); ta.position.set(0, 3.3, 0); for (const s of [-1.9, 1.9]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.4, 10), new THREE.MeshStandardMaterial({ color: 0x8b92a6 })); p.position.set(s, 1.1, -0.12); ohio.add(p); } ohio.position.set(xO, 0, 10.4); ohio.scale.setScalar(1.35); ohio.rotation.y = -Math.PI / 2 - 0.12; W.add(ohio);
      const f1 = effekt.flamme({ ort: (t) => [x(t) - 2.4, 0.42, -0.2], richtung: [-1, 0.05, 0], t0: T0, t1: 1e9, laenge: 1.2, dicke: 0.15, blau: true }), f2 = effekt.flamme({ ort: (t) => [x(t) - 2.4, 0.42, 0.2], richtung: [-1, 0.05, 0], t0: T0, t1: 1e9, laenge: 1.2, dicke: 0.15, blau: true }); W.add(f1.g, f2.g); const lampe = o.licht([0, 2.4, 3.2], { farbe: 0xffdf9a, k: 26, weite: 9 });
      const tS = an('catches') + 0.12, tR = an('after all') - 0.05;
      return { scene: W, look: o.look, cam, zeige(t) {
        const X = x(t), V0 = t < tS - 0.75, C = t >= tO + 0.35, zi = 0.02 * Math.sin(t * 19), TE = an('the police', 2) + 0.1;
        const [FX, FY, FZ] = schwung([[T0 - 0.1, [38, 11, 3.4]], [TP, [0, 5.6, 3.6]], [tS - 0.12, [-6, 2.14, 3.62]], [tS + 0.72, [-6, 2.16, 3.62]], [tR + 0.35, [-5.6, 5.6, 3.8]], [tO + 0.35, [4, 13.5, 6.0]], [TE, [7.7, 19, 7]]], t).map((v, i) => (i === 0 ? X + v : v)), steig = weich(tR, tO + 0.3, t);
        a.g.position.set(X, 0, 0); a.zeige({ strecke: X, licht: 1, zittern: 0.5, nick: 0.012 * Math.sin(t * 13), roll: 0.02 * stoss(t, tS, 0.5, 6), blinker: C ? 'L' : undefined }, t);
        fl.position.set(FX, FY, FZ); fl.rotation.z = 0.12 * steig; fl.tuer(weich(tS - 0.8, tS - 0.3, t)); fl.zeigt(t);
        umkreise(cam, [X, 0.7], [[T0 - 0.1, -160, 7.0, 1.7, 2.0, 52, 0.5], [TP, -138, 6.8, 2.0, 1.75, 50, 0.2], [tS, -112, 6.9, 2.15, 1.6, 49, 0.0], [tR, -120, 9.5, 3.4, 2.2, 52, 0.2], [tO + 0.35, -119, 30, 13.5, 9.5, 57, 1.5], [TE, -118, 38, 16.5, 13.0, 58, 3.0]], t, { wackeln: 0.02 });
        lampe.position.set(X + 0.6, 2.6, 2.6); lampe.intensity = (8 + 14 * weich(TP, tS, t)) * (1 - steig);
        const T = fl.tuerort, nz = 0.12 * steig, tw = new V(FX + T[0] * Math.cos(nz) - T[1] * Math.sin(nz), FY + T[0] * Math.sin(nz) + T[1] * Math.cos(nz), FZ + T[2]), su = u01(t, tS, tS + 0.42), stand = new V(X - 0.35, 1.2, 0.12), gp = su > 0 ? bogen(stand, tw.clone().add(new V(-0.12, 0, -0.08)), 0.35, weich(0, 1, su)) : stand;
        gu.g.position.copy(gp); gu.g.scale.setScalar(1 + 0.45 * steig); if (V0) gu.g.position.set(X - 1.25, 0.95 + 0.05 * Math.sin(t * 17), 0.05); gu.zeige({ sichtbar: true, ...(V0 ? { haltung: 'fliegt', nach: undefined, richtung: 0, dreh: -1.2 + 0.1 * Math.sin(t * 15), gesicht: { augen: 'weit', brauen: 'traurig', mund: 'schrei' }, wind: 1, hand: { l: new V(X - 0.02, 1.2, -0.2), r: new V(X - 0.02, 1.2, 0.25) } } : su <= 0 ? { haltung: 'breit', richtung: -0.2, dreh: 0.05 * Math.sin(t * 6), schaut: t > an('faster') + 0.2 ? tw : undefined, wind: 0.9 * (cam.position.x > X ? 1 : -1), gesicht: t < an('car') + 0.1 ? 'panik' : { augen: 'weit', brauen: 'hoch', mund: 'offen' }, hand: { r: [0.62, 1.25 + 0.06 * Math.sin(t * 7)] }, handform: { r: 'offen' }, haelt: { l: { was: 'koffer', gross: 0.8 } }, versatz: [0, zi] } : su < 1 ? { haltung: 'fliegt', dreh: 0.4 * Math.sin(Math.PI * su), richtung: -0.4, gesicht: 'freude', wind: 0.9, haelt: { l: { was: 'koffer', gross: 0.9 } } } : { haltung: 'winkt', richtung: 0.2, schaut: steig > 0.5 ? cam : d.g, gesicht: 'freude', wind: 0.5 }) }, cam, t);
        sw.g.position.set(FX + T[0] + 0.32 * (su > 0.6 ? 1 : 0.3), FY + T[1], FZ + T[2] + 0.1); sw.zeige({ sichtbar: !V0 && t < tR + 0.6, haltung: 'steht', richtung: 0.3, gesicht: su > 0.5 ? 'gleichgueltig' : { augen: 'halb', brauen: 'streng', mund: 'zu' }, blick: su > 0.2 ? [-0.6, 0.2] : [0.3, 0.8], uhr: 'l', arme: { l: su > 0.5 ? 'inhueften' : undefined }, ...(su <= 0.5 ? { hand: { l: [-0.1, 1.12] } } : {}), wind: 0.8 }, cam, t);
        d.zeige({ gesicht: t > tS + 0.3 ? 'freude' : 'dreist', brille: 'auf', wind: 0.4, medaille: MED, ...(t > tS + 0.3 && !C ? { schaut: gu.g } : { schaut: cam }) }, cam, t);
        for (const e of [f1, f2]) e.zeige(t, cam); o.zeige(t, cam);
      } };
    } },
  ];
};
