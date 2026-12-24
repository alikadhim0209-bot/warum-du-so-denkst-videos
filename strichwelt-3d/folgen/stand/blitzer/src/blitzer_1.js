// Akt 1: Gas, Hut im Baum, Stoppuhr, Tempo 30, Medaille
import * as THREE from 'three';
import { Kamera, klemm, weich, spur, zitter } from './folge.js';
import { autobahn } from './orte_aussen.js';
import { cockpit } from './orte_innen.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, Ding, LOOKS, posenspur, redet } from './figur.js';
import { imWagen, bewegung } from './helfer.js';
import { effekt, requisite } from './effekte.js';
import { schwung, umkreise } from './fahrten.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, mesh } from './engine.js';
import { fernwelt } from './fernwelt.js';
import { leben } from './leben.js';
import { stoss, V, welt, buehne, imCockpit, Huete, bogen, schnecke, podest, kanone, u01, puls, feder, COP, DALE, DALEB } from './blitzer_hilfe.js';

const HB = 7.2; // x des Hutbaums
const strasse = (R) => welt('autobahntag', () => autobahn(R, { stimmung: 'tag', eigene: 0, hutbaum: [HB], werbung: [58], donut: [], bruecken: [170], portal: [], sonne: [-8, 20, -10], tafeltext: [['TIRED OF BEING', 0.7], ['LATE?', 1.5, '#ffe04a'], ['SO IS EVERYONE.', 0.7]] }));
// Polizist, Streifenwagen, rote Limousine und der Hut im Baum fuer alle Einstellungen an dieser Strasse
function truppe(R) {
  const o = strasse(R); if (o.truppe) return o.truppe;
  fernwelt(o, { ort: 'autobahn', skyline: [[980, 210, 1.25], [-1060, 620, 0.8]] }); leben(o, { ort: 'autobahn', autos: 0, raeder: 0 });
  const B = buehne(o), pol = new Fahrzeug('polizei', {}), rot = new Fahrzeug('limo', { schild: 'IM SLOW', glasFront: 0.35, glasSeite: 0.4 }), da = imWagen(rot, DALE, 'fahrer', { licht: 'tag' }), c = new Figur(COP, { licht: 'tag' }), hut = new Ding({ hut: 'polizei' });
  B.add(pol.g, rot.g, c.g, hut.g); pol.g.position.set(-1.3, 0, 7.15);
  const ast = new V(3.5, 7.75, 8.7); // vorn aussen auf der Krone, in der Sonne
  // Leitplanke am Mittelstreifen (Schneckenbahn), von x=-60 bis 140
  { const stahl = mat(0xc6ced8, { roughness: 0.4, metalness: 0.3 }), prof = new THREE.Shape([[0.02, 0.88], [-0.05, 0.92], [-0.05, 1.04], [0.0, 1.08], [0.06, 1.08], [0.06, 0.88]].map((q) => new THREE.Vector2(...q))), pf = Array.from({ length: 50 }, (_, i) => new THREE.BoxGeometry(0.12, 0.9, 0.12).translate(-58 + i * 4, 0.45, 0.1)), kz = Array.from({ length: 25 }, (_, i) => new THREE.BoxGeometry(0.1, 0.07, 0.03).translate(-56 + i * 8, 0.98, -0.085)); const g = new THREE.Group(); g.position.z = -5.7; g.add(mesh(new THREE.ExtrudeGeometry(prof, { depth: 200, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-60, 0, 0), stahl), mesh(mergeGeometries(pf), stahl), mesh(mergeGeometries(kz), mat(0xffa21a, { emissive: 0xb05a00, emissiveIntensity: 0.6 }), { cast: false })); B.add(g); }
  return (o.truppe = { o, B, pol, rot, da, c, hut, ast });
}

// Mitfahrer, die vorbeiziehen: L = [[farbe, z, tempo, t0, x bei t0], ...]; liefert zeige(t, cam)
function verkehr(eltern, L) { const A = L.map(([farbe, z, v, t0, x0], i) => { const a = new Fahrzeug(['stufe', 'kombi', 'gelaende', 'lieferwagen'][i % 4], { farbe, grob: true }); eltern.add(a.g); return { a, z, v, t0, x0 }; }); return (t) => { for (const { a, z, v, t0, x0 } of A) { const X = x0 + v * (t - t0); a.g.position.set(X, 0, z); a.g.visible = X > -150 && X < 190; a.zeige({ strecke: X, licht: 0 }, t); } }; }

// Urkunde in der Hand des Polizisten: gross genug zum Lesen
const urkunde = (c) => { c.save(); c.rotate(0.05); c.translate(0, -26); c.beginPath(); c.rect(-25, -21, 50, 42); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#17121f'; c.stroke(); c.lineWidth = 1.3; c.strokeStyle = '#c3202c'; c.strokeRect(-22, -18, 44, 36); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#17121f'; c.font = '900 11px "Libre Franklin"'; c.fillText('SAFEST', 0, -8.5, 37); c.fillText('DRIVER', 0, 3, 37); c.fillStyle = '#c3202c'; c.font = '900 6.4px "Libre Franklin"'; c.fillText('0 TICKETS', 0, 12.6); c.restore(); };
export const szenen = (plan) => {
  const an = (w, n) => plan.an(w, n), tK = an('fast') + 0.24, tH = an('tree') + 0.2, T4 = an('on paper') - 0.1;
  return [
    // 1+2: EINE Fahrt von 9 s. Neben Dale her, er zieht davon und am Streifenwagen vorbei, die Kamera steigt mit dem Hut ueber die Autobahn, sinkt mit ihm in den Baum,
    //      weiter hinab zum Polizisten mit der Stoppuhr und an ihm vorbei nach vorn, wo Dale mit dreissig schleicht und die Schnecke ihn ueberholt
    { id: 'raser', ab: 0, bau(R, plan, S) {
      const { o, B, pol, rot, da, c, hut, ast } = truppe(R), cam = new Kamera(), X1 = new THREE.Group(); B.add(X1); X1.userData.nur = 'raser';
      const tB = an('comes'), tW = an("weren't"), v = 50, c0 = new V(0.35, 0, 5.9), c1 = new V(1.35, 0, 5.55), tL = tH + 0.25;
      const x = (t) => (t < tL ? (t - tK) * v : spur([[tL, 4, 'linear'], [tB, 19, 'linear'], [tB + 0.85, 26, 'raus'], [tB + 6, 26 + 2.1 * 5.15, 'linear']], t)), spurz = (t) => (t < tL ? 3.7 - 5 * weich(tK + 0.35, tK + 1.5, t) : 0.2 - 3.6 * weich(tB + 0.5, tB + 2.3, t));
      const becher = new Ding({ was: 'becher' }); X1.add(becher.g);
      const kaffee = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.012 + 0.034 * (((i * 7) % 11) / 11) ** 2, 10, 8), new THREE.MeshStandardMaterial({ color: 0x6a3414, roughness: 0.25 })); X1.add(m); return m; });
      const q1 = effekt.reifenqualm({ quelle: [(t) => [x(t) - 1.6, 0, 3.0], (t) => [x(t) - 1.6, 0, 4.4]], t0: tK - 0.5, t1: tK + 0.7, art: 'zart' }), st = effekt.staub({ ort: [0.9, 0, 4.9], t0: tK, groesse: 0.8, n: 9, richtung: [1, 0.3, 0] });
      const q2 = effekt.reifenqualm({ quelle: [(t) => [x(t) - 1.5, 0, spurz(t) - 0.7], (t) => [x(t) - 1.5, 0, spurz(t) + 0.7]], t0: tB - 0.1, t1: tB + 0.5, art: 'dick', groesse: 0.6 }); const lb = effekt.geldexplosion({ ort: ast.toArray(), t0: tH - 0.03, dauer: 0.12, n: 26, hoch: 0.7, weit: 2.6, radius: 0.5, sorte: 'laub' }); X1.add(q1.g, st.g, q2.g, lb.g);
      const sn = schnecke(); X1.add(sn);
      const mit = verkehr(X1, [[0x2f6fd0, 3.7, 30, 7.4, 27], [0xf2efe6, 3.7, 27, 8.35, 34], [0x35a06a, 0, 33, 2.45, 20], [0xe8a020, -3.7, 31, 1.9, -46]]);
      const flug = (t) => new V(...schwung([[tK, [c0.x, 1.9, c0.z]], [tK + 0.36, [0.9, 8.2, 4.6]], [tK + 0.85, [2.8, 14.6, 3.1]], [tK + 1.15, [4.3, 13.2, 3.9]], [tH, ast.toArray()]], Math.min(t, tH), { ruheAus: true }));
      // Grundlauf der Kamera: erst mit dem Wagen mit, dann rollt sie aus
      const lauf = (t) => { const u = klemm((t - 0.6) / 2); return -tK * v + v * Math.min(t, 2.6) - 100 * (u ** 3 - u ** 4 / 2); };
      const XE = x(T4 + 0.1), K = [
        [0, [-1.5, 1.5, -0.6], [0.55, 1.25, 3.7], 52], [0.55, [-3.0, 1.62, -0.9], [2.0, 1.27, 3.1], 52], [1.15, [-6.2, 1.95, 0.0], [9, 1.35, 4.3], 52], [tK, [-9 - lauf(tK), 2.2, 1.6], [1.2 - lauf(tK), 1.75, 4.9], 50],
        [tK + 0.36, [-7 + 8.5, 6.2, 1.2], [3 + 8.5, 6.6, 4.2], 52], [tK + 0.85, [-5.6 + 8.5, 14.8, 0.6], [6.5 + 8.5, 11.9, 2.6], 56], [tK + 1.15, [-4.6 + 8.5, 13.2, 0.6], [6 + 8.5, 9.6, 4.4], 56], [tH, [-5.4 + 8.5, 7.4, 1.0], [4.2 + 8.5, 5.0, 7.3], 54], [tH + 0.42, [-5.6 + 8.5, 4.3, 2.4], [3.5 + 8.5, 3.6, 5.75], 53],
        [an('stopwatch') + 0.05, [-5.2 + 8.5, 1.75, 4.5], [3.2 + 8.5, 1.35, 4.75], 49], [an('doing') + 0.3, [-4.7 + 8.5, 1.65, 4.0], [3.8 + 8.5, 1.25, 4.35], 49], [an('because') - 0.08, [x(an('because')) - 6.6 - 8.5 + 17, 2.05, -5.0], [x(an('because')) + 2 + 8.5, 1.1, -3.7], 49],
        [an('clocks') - 0.05, [x(an('clocks')) - 4.4 + 8.5, 1.85, -7.0], [x(an('clocks')) + 0.9 + 8.5, 1.05, -4.3], 47], [tW, [x(tW) - 3.9 + 8.5, 1.8, -7.15], [x(tW) + 0.9 + 8.5, 1.05, -4.3], 47], [T4 + 0.1, [XE - 3.4 + 8.5, 1.72, -7.2], [XE + 1.1 + 8.5, 1.05, -4.3], 46]];
      return { scene: o.scene, look: o.look, cam, zeige(t) {
        B.vor(); B.children.forEach((k) => { if (k.userData.nur) k.visible = k === X1; }); const s = t - tK, X = x(t), b = bewegung(x, t);
        rot.g.position.set(X, 0, spurz(t)); rot.g.rotation.y = t < tL ? 0.1 * puls(t, tK + 0.4, tK + 1.4, 0.4) : 0;
        rot.zeige({ strecke: X, licht: 1, zittern: t < tL ? 0.4 : 0, fensterFL: 1, nick: t < tL ? 0.012 : -0.05 * puls(t, tB - 0.02, tB + 0.85, 0.12), bremslicht: t > tB - 0.05 ? 1 : 0 }, t);
        pol.zeige({ blaulicht: s > 0.5, roll: s > 0 ? 0.05 * Math.exp(-s * 4) * Math.sin(s * 24) : 0 }, t);
        const L = lauf(t), W = schwung(K.map(([a, p, z, f]) => [a, [...p, ...z, f]]), t);
        cam.stelle([[0, [L + W[0], W[1], W[2]], [L + W[3], W[4], W[5]], W[6]]], t, { wackeln: 0.012, schlag: 0.8 * stoss(t, tK, 0.3) });
        // Polizist: lehnt am Wagen, wird herumgewirbelt, starrt dem Hut nach, zerrt die Stoppuhr heraus
        const wach = s > -0.3, dr = s <= 0 ? 0 : 6.2832 * 2 * (1 - (1 - klemm(s / 1.0)) ** 2.4), geh = weich(tK + 0.85, tH - 0.1, t), T0 = an('stopwatch');
        c.g.position.lerpVectors(c0, c1, geh); c.g.position.z += 0.38 * weich(tK + 0.85, tH, t) * (1 - weich(tH + 0.5, T0 - 0.02, t)); const hops = t > tH - 0.2 && t < T0 - 0.25 ? Math.abs(Math.sin((t - tH + 0.2) * 7.6)) : 0;
        const zieh = weich(T0 + 0.0, tB, t), klick = weich(tB + 0.12, tB + 0.2, t) - weich(tB + 0.22, tB + 0.34, t), uhr = [-0.68, 1.32], hx = -0.27 + (uhr[0] + 0.27) * zieh, hy = 0.72 + (uhr[1] - 0.72) * zieh + 0.16 * Math.sin(Math.PI * zieh) - 0.03 * klick;
        const nach = t - tH, uh = klemm(s / (tH - tK)); hut.g.position.copy(flug(t)); if (nach > 0) hut.g.position.y += 0.18 * Math.exp(-nach * 6) * Math.sin(nach * 24); hut.g.updateMatrixWorld(true);
        c.zeige(s <= 0.02 ? { haltung: 'lehnt', nach: wach ? new V(-9, 1, 3.7) : new V(-9, 1, 0), haelt: { r: 'becher' }, gesicht: wach ? 'staunt' : 'zufrieden', arme: { r: 'trinkt' }, trink: wach ? 0.3 : 0.9 }
          : t < T0 - 0.2 ? { haltung: s < 0.85 ? 'fassungslos' : geh < 0.98 ? 'geht' : 'steht', ...(geh > 0 && geh < 0.98 ? { laufphase: geh * 1.1, nach: hut.g } : geh >= 0.98 ? { richtung: 0.5, nick: -0.45, versatz: [0, 0.3 * hops], beine: hops > 0.25 ? 'springt' : 'steht', arme: 'haendehoch', hand: { l: [-0.2, 1.95], r: [0.34, 2.0] }, handform: 'offen' } : { nach: -1.9 + dr }), gesicht: 'schreck', hut: null, wind: Math.exp(-s * 1.5), stoss: 0.6 * Math.exp(-s * 6) * Math.sin(s * 30), dreh: 0.16 * Math.exp(-s * 2) * Math.sin(s * 9) }
          : { haltung: 'steht', richtung: -0.3, gier: -0.35 - 0.75 * puls(t, an('doing') - 0.1, an('thirty') + 0.6, 0.15), gesicht: t < T0 ? 'schreck' : t < tB + 0.2 ? { augen: 'halb', brauen: 'wuetend', mund: 'zaehne' } : t > an('doing') ? { augen: 'weit', brauen: 'traurig', mund: 'o' } : 'streng', blick: t < tB + 0.35 ? [-0.5, 0.6] : [-0.9, 0], hut: null, wind: 0.3 * Math.sin(t * 3), hand: { l: [hx, hy] }, arme: { r: 'inhueften' }, haelt: zieh > 0.2 ? { l: { was: 'stoppuhr', gross: 0.9 + 2.0 * zieh, zeit: Math.max(0, t - tB - 0.15), tempo: 0.35 } } : null, stoss: 0.25 * klick,
            vorne: (z) => { if (zieh < 0.05) return; const x0 = -0.75, y0 = -2.35, x1 = hx / 0.3, y1 = -hy / 0.3 + 0.55; for (let i = 0; i <= 11; i++) { const u = i / 11, xx = x0 + (x1 - x0) * u, yy = y0 + (y1 - y0) * u + 0.55 * 4 * u * (1 - u); z.beginPath(); z.ellipse(xx, yy, i % 2 ? 0.075 : 0.05, 0.05, 0.6, 0, 7); z.fillStyle = '#f4c63a'; z.lineWidth = 0.035; z.strokeStyle = '#17121f'; z.fill(); z.stroke(); } } }, cam, t);
        // Hut
        hut.zeige({ sichtbar: s > 0.02, dreh: uh < 1 ? s * 9 : 0.2 + Math.exp(-nach * 3) * Math.sin(nach * 15) * 0.8, gross: 1 + 0.6 * Math.min(1, uh * 2) + 0.5 * weich(0.7, 1, uh) }, cam, t);
        const bp = new V(0.95 + 2.6 * s, 1.2 + 3.0 * s - 4.9 * s * s, 5.2 - 1.6 * s); becher.g.position.copy(bp); becher.zeige({ sichtbar: s > 0.02 && bp.y > 0.05, dreh: s * 11, gross: 1.1 }, cam, t);
        kaffee.forEach((m, i) => { const a = i * 2.4, r = 0.4 + ((i * 13) % 7) / 6, e = s - 0.02 - (i % 6) * 0.012; m.visible = e > 0 && e < 0.75; m.position.set(0.85 + (2.0 + Math.cos(a) * r) * e, 1.3 + (3.2 + Math.sin(a) * r * 1.4) * e - 4.9 * e * e, 5.2 - (0.8 + Math.sin(a * 1.7) * r * 0.7) * e); m.scale.set(1, 1 + 2 * Math.abs(3.2 - 9.8 * e) * 0.12, 1); });
        // Schnecke auf der Leitplanke
        const rel = spur([[an('if'), -1.6], [an('you'), -1.15, 'linear'], [tW + 0.1, -0.55, 'linear'], [T4 + 0.1, 0.1, 'linear']], t), schiel = t >= tW - 0.02; sn.position.set(X + rel + 0.012 * Math.sin(t * 9), 1.08, -5.7); sn.kriecht(t); sn.scale.multiplyScalar(2); sn.rotation.y = 0.12; sn.schaut(0.9 * puls(t, tW + 0.35, T4 + 1, 0.15)); sn.visible = t > tL;
        const zu = t > an('clocks') - 0.06 && t < tW - 0.02;
        da.zeige(t < tL ? { gesicht: t < 0.12 ? 'frech' : { augen: 'strahlend', brauen: 'wuetend', mund: 'grinsen' }, wind: -0.8, lenk: 0.12 * Math.sin(t * 9), neigung: 0.08, ...(t < 0.9 ? { gier: 0.2 } : {}) } : { haltung: 'sitztamsteuer', gesicht: zu ? { augen: 'halb', augenR: t > an('clocks') + 0.1 ? 'zu' : 'halb', brauen: 'frech', mund: 'grinsen' } : schiel ? { augen: 'weit', brauen: 'hoch', mund: 'klein' } : 'unschuld', schaut: cam, ...(schiel ? { blick: [-0.75 - 0.2 * weich(tW, T4, t), 0.75] } : {}), kopfversatz: [0, 0.015 * Math.sin(t * 6)] }, cam, t);
        mit(t, cam); for (const e of [q1, q2, st, lb]) e.zeige(t, cam); o.zeige(t, cam);
      } };
    } },
    // 3: Siegerpodest vor dem Hutbaum
    { id: 'medaille', ab: T4, bau(R, plan, S) {
      const { o, B, pol, rot, da, c, hut, ast } = truppe(R), cam = new Kamera(), X3 = new THREE.Group(); X3.userData.nur = 'medaille'; B.add(X3);
      const px = 3.3, pz = 5.0, po = podest(), ka = kanone(), d = new Figur(DALE, { licht: 'tag' }), c2 = new Figur(LOOKS.polizist4, { licht: 'tag' }); X3.add(po, ka, d.g, c2.g); po.position.set(px, 0, pz); ka.position.set(5.5, 0, 3.7); ka.rotation.y = Math.PI - 0.5;
      const mit = verkehr(X3, [[0x2f6fd0, -3.7, 30, 11.0, -3], [0xf2efe6, 0, 27, 11.75, -4], [0x35a06a, -3.7, 28, 12.0, -3], [0xe8a020, 0, 26, 12.55, -3]]);
      const tM = an('medal'), tG = an('give') - 0.05, mund = [4.95, 1.05, 3.45], ko = effekt.konfetti({ ort: mund, t0: tG, n: 520, hoch: 7.5, weit: 3.2 }), ko2 = effekt.geldregen({ ort: [3.1, 0, 1.6], breite: 3.4, tiefe: 2.6, hoehe: 4.4, sorte: 'konfetti', n: 520, t0: tG + 0.25, t1: tG + 1.4 }), ra = effekt.rauch({ ort: mund, t0: tG, t1: tG + 0.1, art: 'weiss', groesse: 0.5, hoehe: 1 }), qm = effekt.rauch({ ort: [10.77, 0.5, 4.3], t0: S.ab - 2, groesse: 0.35, hoehe: 1.1, dichte: 0.6 }), gp = new V(px, 2, pz), gl = effekt.glanz({ ort: () => gp.toArray(), t0: tM + 0.12, groesse: 0.32 }), st = effekt.staub({ ort: [px, 0, pz - 0.6], t0: S.ab + 0.02, groesse: 0.8, n: 12 }); X3.add(ko.g, ko2.g, ra.g, qm.g, gl.g, st.g);
      return { scene: o.scene, look: o.look, cam, zeige(t) {
        B.vor(); B.children.forEach((k) => { if (k.userData.nur) k.visible = k === X3; });
        rot.g.position.set(12.2, 0, 5.4); rot.g.rotation.y = 0; rot.zeige({ strecke: 0, licht: 0 }, t); pol.zeige({ blaulicht: true }, t); hut.g.position.copy(ast); hut.zeige({ dreh: 0.2 + 0.05 * Math.sin(t * 2), gross: 2.1 }, cam, t);
        const u = u01(t, S.ab - 0.05, S.ab + 0.6), s = t - S.ab, kl = t - tM - 0.1;
        umkreise(cam, [px, pz], [[S.ab, -74, 6.5, 1.2, 1.8, 52, 0.1], [S.ab + 1.5, -104, 6.5, 1.6, 1.95, 50, 0.05], [tM, -152, 6.3, 2.15, 1.85, 49, -0.1], [plan.an('so the next') + 0.2, -172, 6.4, 2.5, 1.75, 50, -0.15]], t, { schlag: 0.5 * stoss(t, S.ab + 0.02, 0.3) + 0.6 * stoss(t, tM + 0.1, 0.3) }); mit(t, cam);
        po.hoch(u); po.visible = true; const oben = po.position.y + po.oben; d.g.position.set(px, oben, pz - 0.1);
        const tB = an('safest'), auf = weich(tB - 0.25, tB, t), kippt = kl > 0 ? Math.min(1, kl / 0.18) : 0;
        d.zeige(kl > 0 ? { haltung: 'beugtvor', richtung: 0.35, dreh: 0.42 * kippt + 0.05 * Math.sin(kl * 24) * Math.exp(-kl * 5), gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, brille: 'nase', medaille: { text: 'SAFEST DRIVER', r: 0.98, tief: -1.15, pendel: 0.25 * Math.sin(kl * 13) * Math.exp(-kl * 3) }, arme: 'haendehoch', stoss: -0.5 * Math.exp(-kl * 6) }
          : posenspur([[0, { haltung: 'steht', gesicht: 'staunt', brille: 'hoch', stoss: 0.5 * Math.sin(s * 14) * Math.exp(-s * 4) }], [tB - 0.42, { haltung: 'steht', gesicht: 'frech', arme: 'inhueften', nick: 0.35 * Math.sin(Math.PI * auf), brille: auf > 0.6 ? 'auf' : 'hoch' }, 0.18], [tB + 0.12, { haltung: 'inhueften', gesicht: 'dreist', brille: 'auf' }, 0.2], [an('state'), { haltung: 'jubelt', gesicht: 'freude', brille: 'auf' }, 0.22], [tG - 0.1, { haltung: 'inhueften', gesicht: 'dreist', brille: 'auf', kopfneig: 0.12 }, 0.2]], t), cam, t);
        // der Beamte bleibt auf Stufe 3; damit Arm und Medaille trotzdem VOR Dale liegen, wird er auf dem Sehstrahl zur Kamera geschoben und dabei gleich stark verkleinert (im Bild aendert sich nichts)
        const hebt = weich(an('they') - 0.3, tM - 0.02, t), vor = 0.2 * weich(0, 0.25, hebt) * (1 - weich(tM + 0.25, tM + 0.5, t)); c.g.position.set(px + 1.12, po.position.y + 0.39, pz - 0.4).lerp(cam.position, vor); c.g.scale.setScalar(1 - vor);
        c.zeige({ bodenschatten: vor < 0.02, haltung: 'steht', richtung: 0.55, hut: null, gesicht: t < an('they') ? 'streng' : 'neutral', ...(t < an('they') - 0.35 ? { arme: { l: 'haelt', r: 'haelt' }, hand: { r: { ziel: [0.46, 0.93 + 0.02 * Math.sin(t * 5)], vor: true } }, haelt: { r: urkunde } } : kl > 0 ? { haltung: 'klatscht', gesicht: 'neutral' } : { hand: { r: [0.4 + 0.52 * hebt, 1.42 + 0.42 * hebt] }, haelt: { r: { was: 'medaille', gross: 2.5 } } }) }, cam, t);
        c2.g.position.set(10.1, 0, 4.1); c2.zeige({ haltung: 'kniet', richtung: 0.6, gesicht: 'zufrieden', hand: { r: [0.42 + 0.1 * Math.sin(t * 15), 0.42 + 0.12 * Math.cos(t * 15)] }, haelt: { r: 'lappen' }, schweiss: 0.4 }, cam, t);
        { const re = new V().setFromMatrixColumn(cam.matrixWorld, 0), ho = new V().setFromMatrixColumn(cam.matrixWorld, 1); gp.copy(d.kopfpunkt()).addScaledVector(re, -0.1).addScaledVector(ho, -0.5).lerp(cam.position, 0.12); } // Glanzstern sitzt am Rand der Medaille
        ka.rohr.position.x = t > tG ? -0.16 * Math.exp(-(t - tG) * 5) : 0;
        for (const e of [ko, ko2, ra, qm, gl, st]) e.zeige(t, cam); da.zeige({ sichtbar: false }, cam, t); o.zeige(t, cam);
      } };
    } },
  ];
};
