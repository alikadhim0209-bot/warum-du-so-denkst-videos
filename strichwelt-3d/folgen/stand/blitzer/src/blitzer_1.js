// Akt 1: Gas, Hut im Baum, Stoppuhr, Tempo 30, Medaille
import * as THREE from 'three';
import { Kamera, klemm, weich, spur, zitter } from './folge.js';
import { autobahn } from './orte_aussen.js';
import { cockpit } from './orte_innen.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, Ding, LOOKS, posenspur, redet } from './figur.js';
import { imWagen, bewegung } from './helfer.js';
import { effekt, requisite } from './effekte.js';
import { mat, mesh } from './engine.js';
import { stoss, V, welt, buehne, imCockpit, Huete, bogen, schnecke, podest, kanone, u01, puls, feder, COP, DALE, DALEB } from './blitzer_hilfe.js';

const HB = 7.2; // x des Hutbaums
const strasse = (R) => welt('autobahntag', () => autobahn(R, { stimmung: 'tag', eigene: 0, hutbaum: [HB], werbung: [58], donut: [], bruecken: [170], portal: [], sonne: [-8, 20, -10], tafeltext: [['TIRED OF BEING', 0.7], ['LATE?', 1.5, '#ffe04a'], ['SO IS EVERYONE.', 0.7]] }));
// Polizist, Streifenwagen, rote Limousine und der Hut im Baum fuer alle Einstellungen an dieser Strasse
function truppe(R) {
  const o = strasse(R); if (o.truppe) return o.truppe;
  const B = buehne(o), pol = new Fahrzeug('polizei', {}), rot = new Fahrzeug('limo', { schild: 'IM SLOW', glasFront: 0.35, glasSeite: 0.4 }), da = imWagen(rot, DALE, 'fahrer', { licht: 'tag' }), c = new Figur(COP, { licht: 'tag' }), hut = new Ding({ hut: 'polizei' });
  B.add(pol.g, rot.g, c.g, hut.g); pol.g.position.set(-1.3, 0, 7.15);
  const ast = new V(HB - 0.75, 5.75, 6.75);
  return (o.truppe = { o, B, pol, rot, da, c, hut, ast });
}

// Urkunde in der Hand des Polizisten: gross genug zum Lesen
const urkunde = (c) => { c.save(); c.rotate(0.05); c.translate(0, -26); c.beginPath(); c.rect(-25, -21, 50, 42); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#17121f'; c.stroke(); c.lineWidth = 1.3; c.strokeStyle = '#c3202c'; c.strokeRect(-22, -18, 44, 36); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#17121f'; c.font = '900 11px "Libre Franklin"'; c.fillText('SAFEST', 0, -8.5); c.fillText('DRIVER', 0, 3); c.fillStyle = '#c3202c'; c.font = '900 6.4px "Libre Franklin"'; c.fillText('0 TICKETS', 0, 12.6); c.restore(); };
export const szenen = (plan) => {
  const an = (w, n) => plan.an(w, n), T1 = 1.0, tK = an('fast') + 0.24, tH = an('tree') + 0.2, T2 = an('by the time') - 0.16, tU = an('comes'), T3 = an('thirty') + 0.12, T3b = an('nobody') - 0.04, T4 = an('on paper') - 0.1;
  return [
    // 1a: Vollgas im Cockpit
    { id: 'gas', ab: 0, bau(R, plan, S) {
      const o = cockpit(R, { typ: 'limo', blick: 'seite', stimmung: 'day', anhaenger: null, handy: null }), cam = new Kamera(), d = imCockpit(o, DALE, 'innen'), tl = effekt.tempolinien({ art: 'bild', staerke: 0.75 }), kram = [['becher', 0.5, 0.92, -0.05, 1.0], ['strafzettel', 0.62, 1.3, -0.72, 1.15], ['strafzettel', 0.74, 1.42, -0.3, 0.9], ['donut', 0.58, 1.02, 0.22, 1.1]].map(([was, x, y, z, gr], i) => { const k = new Ding({ was }, { licht: 'innen', schatten: false }); o.scene.add(k.g); return { k, x, y, z, gr, i }; }); o.scene.add(tl.g);
      return { ...o, cam, zeige(t) {
        const g = weich(0.05, 0.3, t), st = -60 + 34 * t + 40 * t * t;
        cam.stelle([[0, [0.42, 1.24, 0.98], [0.1, 1.1, -0.1], 50], [0.09, [0.42, 1.24, 0.98], [0.1, 1.1, -0.1], 50], [0.34, [0.44, 1.25, 0.84], [0.17, 1.02, -0.05], 80, 'raus'], [T1 + 0.2, [0.32, 1.2, 0.6], [0.24, 1.06, -0.5], 76, 'rein']], t, { wackeln: 0.012 + 0.028 * g, rollen: -0.03 - 0.07 * g, schlag: 0.7 * stoss(t, 0.1, 0.45, 9) });
        tl.zeige(t, cam); tl.g.visible = t > 0.14; for (const { k, x, y, z, gr, i } of kram) { const u = Math.max(0, t - 0.1 - i * 0.03); k.g.position.set(x - 2.1 * u * u - 0.5 * u, y + 0.35 * u + 0.05 * Math.sin(t * 11 + i * 2) * (u > 0 ? 1 : 0), z + 0.12 * Math.sin(t * 7 + i)); k.zeige({ dreh: (i % 2 ? 1 : -1) * u * 7, gross: gr }, cam, t); }
        d.zeige({ gesicht: t < 0.16 ? 'frech' : { augen: 'strahlend', brauen: 'wuetend', mund: 'grinsen' }, lenk: 0.12 * Math.sin(t * 9), wind: -0.3 - 0.7 * g, kopfneig: -0.12 * g, neigung: 0.1 * (1 - g) }, cam, t);
        o.zeige(t, cam, { tempo: 55 + 58 * weich(0.1, 0.75, t), drehzahl: 6.4, gas: g, strecke: st, lenk: 0.12 * Math.sin(t * 9), nick: 0.03 * g });
      } };
    } },
    // 1b: Autobahn. Vorbeirauschen, der Hut landet im Baum
    { id: 'hut', ab: T1, rein: { art: 'reiss', dauer: 0.26 }, bau(R, plan, S) {
      const { o, B, pol, rot, da, c, hut, ast } = truppe(R), cam = new Kamera(), X1 = new THREE.Group(); B.add(X1); X1.userData.nur1 = true;
      const cp = new V(0.35, 0, 5.9), becher = new Ding({ was: 'becher' }); X1.add(becher.g);
      const kaffee = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.012 + 0.034 * (((i * 7) % 11) / 11) ** 2, 10, 8), new THREE.MeshStandardMaterial({ color: 0x6a3414, roughness: 0.25 })); X1.add(m); return m; });
      const v = 50, x = (t) => (t - tK) * v, q = effekt.reifenqualm({ quelle: [(t) => [x(t) - 1.6, 0, 3.0], (t) => [x(t) - 1.6, 0, 4.4]], t0: tK - 0.4, t1: tK + 1.2, art: 'zart' }), st = effekt.staub({ ort: [0.9, 0, 4.9], t0: tK, groesse: 0.8, n: 9, richtung: [1, 0.3, 0] }); X1.add(q.g, st.g);
      const flug = (t) => { const u = klemm((t - tK) / (tH - tK)), w = 1 - (1 - u) ** 1.7; return bogen(new V(cp.x, 1.83, cp.z), ast, 1.5, w); };
      return { scene: o.scene, look: o.look, cam, zeige(t) {
        B.vor(); X1.visible = true; o.stoppB && (o.stoppB.visible = false); const s = t - tK, X = x(t); rot.g.position.set(X, 0, 3.7); rot.zeige({ strecke: X, licht: 1, zittern: 0.4 }, t); c.g.position.copy(cp); const lauf = weich(tK + 0.32, tH - 0.2, t); c.g.position.lerp(new V(4.85, 0, 4.15), lauf); const sprung = Math.max(0, t - tH + 0.16), hops = Math.abs(Math.sin(sprung * 7.4));
        pol.zeige({ blaulicht: s > 0.5, roll: s > 0 ? 0.05 * Math.exp(-s * 4) * Math.sin(s * 24) : 0 }, t);
        const dr = s <= 0 ? 0 : 6.2832 * 2 * (1 - (1 - klemm(s / 1.0)) ** 2.4), H = flug(t - 0.02), w = weich(tK + 0.12, tK + 0.5, t), z0 = [0.2 + 0.5 * klemm(s / 0.3), 1.38 + 0.35 * klemm(s / 0.3), 5.7], zz = z0.map((a, i) => a + ((i ? (i > 1 ? H.z : H.y - 0.3 - 2.15 * weich(tK + 0.35, tH - 0.05, t)) : H.x) - a) * w);
        cam.stelle([[S.ab, [3.3, 1.35, 1.35], [0, 0, 0], 47], [tK - 0.02, [3.0, 1.35, 1.6], [0, 0, 0], 45], [tK + 0.3, [3.0, 1.3, 1.6], [0, 0, 0], 50], [tH - 0.12, [3.6, 1.1, 1.9], [0, 0, 0], 57], [T2, [3.95, 1.06, 2.3], [0, 0, 0], 54]].map((k) => (k[2] = t < tK ? [spur([[S.ab, -0.5], [tK, 0.2]], t), 1.4, 5.65] : zz, k)), t, { wackeln: 0.014, schlag: 1.6 * stoss(t, tK, 0.55, 8), rollen: s > 0 ? 0.05 * Math.exp(-s * 5) * Math.sin(s * 20) : 0 });
        const wach = s > -0.3, weg = s > 0.02, uh = klemm(s / (tH - tK));
        c.zeige(s <= 0.02 ? { haltung: 'lehnt', nach: wach ? new V(-9, 1, 3.7) : cam, haelt: { r: 'becher' }, gesicht: wach ? 'staunt' : 'zufrieden', arme: { r: 'trinkt' }, trink: wach ? 0.3 : 0.9 } : { haltung: s < 1.0 ? 'fassungslos' : 'steht', ...(lauf > 0.02 && lauf < 0.98 ? { haltung: 'rennt', laufphase: lauf * 4.2, nach: new V(9, 1, 3) } : lauf >= 0.98 ? { haltung: 'steht', beine: hops > 0.25 ? 'springt' : 'steht', nach: cam, versatz: [0, 0.34 * hops], nick: -0.45, arme: 'haendehoch', hand: { l: [-0.26, 1.95 + 0.1 * hops], r: [0.26, 2.0 + 0.1 * hops] }, handform: 'offen' } : { nach: -1.9 + dr }), gesicht: s < 1.05 ? 'schreck' : { augen: 'weit', brauen: 'hoch', mund: 'wellig' }, hut: null, wind: Math.exp(-s * 1.5), stoss: 0.6 * Math.exp(-s * 6) * Math.sin(s * 30), dreh: 0.16 * Math.exp(-s * 2) * Math.sin(s * 9) }, cam, t);
        const nach = t - tH; hut.g.position.copy(flug(t)); hut.zeige({ sichtbar: weg, dreh: uh < 1 ? s * 13 : 0.2 + Math.exp(-nach * 3) * Math.sin(nach * 15) * 0.8, gross: 1 + 0.5 * uh }, cam, t); if (nach > 0) hut.g.position.y += 0.18 * Math.exp(-nach * 6) * Math.cos(nach * 24);
        const bp = new V(0.95 + 2.6 * s, 1.2 + 3.0 * s - 4.9 * s * s, 5.2 - 1.6 * s); becher.g.position.copy(bp); becher.zeige({ sichtbar: weg && bp.y > 0.05, dreh: s * 11, gross: 1.1 }, cam, t);
        kaffee.forEach((m, i) => { const a = i * 2.4, r = 0.4 + ((i * 13) % 7) / 6, e = s - 0.02 - (i % 6) * 0.012; m.visible = e > 0 && e < 1.2; m.position.set(0.85 + (2.0 + Math.cos(a) * r) * e, 1.3 + (3.2 + Math.sin(a) * r * 1.4) * e - 4.9 * e * e, 5.2 - (0.8 + Math.sin(a * 1.7) * r * 0.7) * e); m.scale.set(1, 1 + 2 * Math.abs(3.2 - 9.8 * e) * 0.12, 1); });
        da.zeige({ gesicht: 'freude', wind: -0.6 }, cam, t); q.zeige(t, cam); st.zeige(t, cam); o.zeige(t, cam);
      } };
    } },
    // 2a: Stoppuhr kommt aus der Tasche, hinten bremst Dale schon
    { id: 'stoppuhr', ab: T2, rein: { art: 'reisshoch', dauer: 0.3 }, bau(R, plan, S) {
      const { o, B, pol, rot, da, c, hut, ast } = truppe(R), cam = new Kamera(), X2 = (o.stoppB = new THREE.Group()); B.add(X2);
      const cp = new V(0.9, 0, 5.05), tB = an('comes'), x = (t) => spur([[S.ab, -6], [tB, 21, 'linear'], [tB + 0.8, 33.5, 'raus'], [tB + 6, 33.5 + 5.2 * 3, 'linear']], t);
      const q = effekt.reifenqualm({ quelle: [(t) => [x(t) - 1.5, 0, 3.0], (t) => [x(t) - 1.5, 0, 4.4], (t) => [x(t) + 1.4, 0, 3.0]], t0: tB - 0.05, t1: tB + 0.85, art: 'dick', groesse: 1.1 }); X2.add(q.g);
      return { scene: o.scene, look: o.look, cam, zeige(t) {
        B.vor(); X2.visible = true; B.children.forEach((k) => { if (k.isGroup && k !== X2 && k.userData.nur1) k.visible = false; });
        const b = bewegung(x, t); rot.g.position.set(b.x, 0, 3.55); rot.zeige({ strecke: b.x, licht: 1, nick: t > tB && t < tB + 0.95 ? -0.05 * puls(t, tB, tB + 0.9, 0.12) : b.nick * 0.3, bremslicht: t > tB - 0.05 ? 1 : 0, qualm: 0 }, t);
        pol.zeige({ blaulicht: true }, t); c.g.position.copy(cp);
        const uhr = [-0.62, 1.3];
        cam.stelle([[S.ab, [-2.3, 1.5, 4.1], [1.5, 1.32, 4.6], 47], [tB + 0.4, [-1.95, 1.42, 4.05], [1.5, 1.22, 4.76], 46], [T3 - 0.42, [-1.75, 1.4, 4.06], [1.5, 1.24, 4.74], 45], [T3 + 0.16, [-0.75, 1.24, 4.32], [0.9, 1.17, 4.47], 17, 'rein']], t, { wackeln: 0.012 });
        const zieh = weich(an('stopwatch') + 0.02, tB, t), klick = weich(tB + 0.12, tB + 0.2, t) - weich(tB + 0.22, tB + 0.34, t), hx = -0.27 + (uhr[0] + 0.27) * zieh, hy = 0.72 + (uhr[1] - 0.72) * zieh + 0.16 * Math.sin(Math.PI * zieh) - 0.03 * klick, sieht = t > an('doing');
        c.zeige({ haltung: 'steht', richtung: -0.3, gier: -0.35 - 0.75 * puls(t, an('doing') - 0.1, an('thirty') + 0.35, 0.15), gesicht: t < an('stopwatch') ? 'schreck' : t < tB + 0.2 ? { augen: 'halb', brauen: 'wuetend', mund: 'zaehne' } : sieht ? { augen: 'weit', brauen: 'traurig', mund: 'o' } : 'streng', blick: t < tB + 0.35 ? [-0.5, 0.6] : [-0.9, 0], hut: null, wind: 0.3 * Math.sin(t * 3), hand: { l: [hx, hy] }, arme: { r: 'inhueften' }, haelt: zieh > 0.25 ? { l: { was: 'stoppuhr', gross: 0.9 + 1.6 * zieh, zeit: Math.max(0, t - tB - 0.15), tempo: 0.35 } } : null, stoss: 0.25 * klick,
          vorne: (z) => { if (zieh < 0.05) return; const x0 = -0.75, y0 = -2.35, x1 = hx / 0.3, y1 = -hy / 0.3 + 0.55; for (let i = 0; i <= 11; i++) { const u = i / 11, xx = x0 + (x1 - x0) * u, yy = y0 + (y1 - y0) * u + 0.55 * 4 * u * (1 - u); z.beginPath(); z.ellipse(xx, yy, i % 2 ? 0.075 : 0.05, 0.05, 0.6, 0, 7); z.fillStyle = '#f4c63a'; z.lineWidth = 0.035; z.strokeStyle = '#17121f'; z.fill(); z.stroke(); } } }, cam, t);
        hut.g.position.copy(ast); hut.zeige({ dreh: 0.2, gross: 1.5 }, cam, t); da.zeige({ gesicht: 'unschuld' }, cam, t); q.zeige(t, cam); o.zeige(t, cam);
      } };
    } },
    // 2b: Tacho faellt auf 30
    { id: 'dreissig', ab: T3, rein: { art: 'blende', dauer: 0.24 }, bau(R, plan, S) {
      const o = cockpit(R, { typ: 'limo', blick: 'tacho', stimmung: 'day', anhaenger: null, handy: null }), cam = new Kamera();
      return { ...o, cam, zeige(t) {
        const s = t - S.ab, f = weich(S.ab - 0.05, S.ab + 0.3, t);
        cam.stelle([[S.ab - 0.2, [0.1, 1.115, -0.24], [0.54, 0.985, -0.265], 32], [T3b + 0.1, [0.06, 1.12, -0.24], [0.54, 0.985, -0.265], 40]], t, { wackeln: 0.004, schlag: 0.25 * stoss(t, S.ab + 0.28, 0.3, 9) });
        o.zeige(t, cam, { tempo: 112 - 82 * f + 3 * Math.exp(-Math.max(0, s - 0.3) * 9) * Math.sin(s * 40) * (f >= 1 ? 1 : 0), drehzahl: 6 - 4.8 * f, strecke: -20 + 3.2 * s, lenk: 0.02 * Math.sin(t * 2) });
      } };
    } },
    // 2c: von aussen: Dale schleicht unschuldig dahin, eine Schnecke auf der Leitplanke ueberholt
    { id: 'schnecke', ab: T3b, bau(R, plan, S) {
      const { o, B, pol, rot, da, c, hut, ast } = truppe(R), cam = new Kamera(), X4 = new THREE.Group(); X4.userData.nur1 = true; B.add(X4);
      const sn = schnecke(), stahl = new THREE.MeshStandardMaterial({ color: 0xc6ced8, roughness: 0.4, metalness: 0.3 }), prof = new THREE.Shape([[0.02, 0.88], [-0.05, 0.92], [-0.05, 1.04], [0.0, 1.08], [0.06, 1.08], [0.06, 0.88]].map((q) => new THREE.Vector2(...q))), planke = mesh(new THREE.ExtrudeGeometry(prof, { depth: 40, bevelEnabled: false }).rotateY(Math.PI / 2), stahl, { p: [2, 0, -5.7] }), knopf = mat(0x7d8698, { roughness: 0.4 }), katze = mat(0xffa21a, { emissive: 0xb05a00, emissiveIntensity: 0.6 }); X4.add(planke); for (let i = 0; i < 60; i++) for (const y of [0.98]) X4.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 10).rotateX(Math.PI / 2), knopf, { p: [14 + i * 0.32, y, -5.76], cast: false })); for (let i = 0; i < 8; i++) X4.add(mesh(new THREE.BoxGeometry(0.1, 0.07, 0.03), katze, { p: [15.6 + i * 1.28, 0.98, -5.785], cast: false })); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), stahl); m.position.set(4 + i * 3, 0.45, -5.6); X4.add(m); } X4.add(sn); sn.scale.setScalar(1.12);
      const x = (t) => 18 + 1.5 * (t - S.ab), tW = an("weren't"), rel = (t) => spur([[S.ab, -0.4], [an('clocks') + 0.1, -0.22, 'linear'], [tW, -0.05, 'linear'], [tW + 0.45, 0.02, 'linear'], [T4 + 0.1, 0.25, 'linear']], t);
      return { scene: o.scene, look: o.look, cam, zeige(t) {
        B.vor(); B.children.forEach((k) => { if (k.isGroup && k.userData.nur1) k.visible = k === X4; }); o.stoppB && (o.stoppB.visible = false);
        const X = x(t), s = t - S.ab; rot.g.position.set(X - 0.35, 0, -3.35); rot.zeige({ strecke: X, licht: 1, fensterFL: 1, nick: 0.004 * Math.sin(t * 5) }, t); pol.zeige({ blaulicht: true }, t); c.g.position.set(0.9, 0, 5.05); c.zeige({ haltung: 'steht', hut: null, gesicht: 'staunt', nach: 0 }, cam, t); hut.g.position.copy(ast); hut.zeige({ dreh: 0.2, gross: 1.5 }, cam, t);
        cam.stelle([[S.ab, [X - 0.1, 1.64, -7.1], [X - 0.04, 0.88, -3.7], 43], [T4 + 0.1, [X - 0.2, 1.62, -6.98], [X - 0.06, 0.88, -3.7], 40]], t, { wackeln: 0.004 });
        const zu = t > an('clocks') - 0.06 && t < tW - 0.02, schiel = t >= tW - 0.02; sn.position.set(X + rel(t) + 0.012 * Math.sin(t * 9), 1.08, -5.7); sn.kriecht(t); sn.scale.multiplyScalar(1.12); sn.rotation.y = 0.42; sn.schaut(schiel && t < tW + 0.62 ? -0.6 : 0.9 * puls(t, tW + 0.62, T4 + 1, 0.12));
        da.zeige({ haltung: 'sitztamsteuer', gesicht: zu ? { augen: 'halb', augenR: t > an('clocks') + 0.1 ? 'zu' : 'halb', brauen: 'frech', mund: 'grinsen' } : schiel ? { augen: 'weit', brauen: 'hoch', mund: 'klein' } : 'unschuld', ...(schiel ? { gier: -0.1, blick: [-0.5 - 0.5 * weich(tW, T4, t), 0.7] } : { schaut: cam }), kopfversatz: [0, 0.015 * Math.sin(t * 6)] }, cam, t);
        o.zeige(t, cam);
      } };
    } },
    // 3: Siegerpodest vor dem Hutbaum
    { id: 'medaille', ab: T4, bau(R, plan, S) {
      const { o, B, pol, rot, da, c, hut, ast } = truppe(R), cam = new Kamera(), X3 = new THREE.Group(); X3.userData.nur1 = true; B.add(X3);
      const px = 3.3, pz = 5.0, po = podest(), ka = kanone(), d = new Figur(DALE, { licht: 'tag' }), c2 = new Figur(LOOKS.polizist4, { licht: 'tag' }); X3.add(po, ka, d.g, c2.g); po.position.set(px, 0, pz); ka.position.set(5.5, 0, 3.7); ka.rotation.y = Math.PI - 0.5;
      const tM = an('medal'), tG = an('give') - 0.05, mund = [4.95, 1.05, 3.45], ko = effekt.konfetti({ ort: mund, t0: tG, n: 520, hoch: 7.5, weit: 3.2 }), ko2 = effekt.geldregen({ ort: [3.1, 0, 1.6], breite: 3.4, tiefe: 2.6, hoehe: 4.4, sorte: 'konfetti', n: 520, t0: tG + 0.25, t1: tG + 1.4 }), ra = effekt.rauch({ ort: mund, t0: tG, t1: tG + 0.1, art: 'weiss', groesse: 0.5, hoehe: 1 }), qm = effekt.rauch({ ort: [0.35, 0.5, 3.4], t0: S.ab - 2, groesse: 0.35, hoehe: 1.1, dichte: 0.6 }), gl = effekt.glanz({ ort: [px - 0.05, 2.0, pz - 0.5], t0: tM + 0.12, groesse: 0.5 }), st = effekt.staub({ ort: [px, 0, pz - 0.6], t0: S.ab + 0.02, groesse: 0.8, n: 12 }); X3.add(ko.g, ko2.g, ra.g, qm.g, gl.g, st.g);
      return { scene: o.scene, look: o.look, cam, zeige(t) {
        B.vor(); B.children.forEach((k) => { if (k.isGroup && k.userData.nur1) k.visible = k === X3; }); o.stoppB && (o.stoppB.visible = false);
        rot.g.position.set(-1.1, 0, 4.5); rot.zeige({ strecke: 0, licht: 0 }, t); pol.zeige({ blaulicht: true }, t); hut.g.position.copy(ast); hut.zeige({ dreh: 0.2 + 0.05 * Math.sin(t * 2), gross: 1.5 }, cam, t);
        const u = u01(t, S.ab - 0.05, S.ab + 0.6), s = t - S.ab, kl = t - tM - 0.1;
        cam.stelle([[S.ab, [1.7, 0.8, 0.3], [px + 0.4, 1.4, pz], 50], [S.ab + 0.7, [2.1, 1.1, 0.5], [px + 0.42, 2.0, pz], 47], [tM + 0.1, [3.9, 1.8, 0.6], [px + 0.25, 1.95, pz], 46], [plan.an('so the next') + 0.2, [4.3, 2.0, 1.0], [px - 0.1, 1.75, pz], 45]], t, { schlag: 0.7 * stoss(t, S.ab + 0.02, 0.3, 9) + 0.9 * stoss(t, tM + 0.1, 0.35, 9) });
        po.hoch(u); po.visible = true; const oben = po.position.y + po.oben; d.g.position.set(px, oben, pz - 0.1);
        const tB = an('safest'), auf = weich(tB - 0.25, tB, t), kippt = kl > 0 ? Math.min(1, kl / 0.18) : 0;
        d.zeige(kl > 0 ? { haltung: 'beugtvor', richtung: 0.35, dreh: 0.42 * kippt + 0.05 * Math.sin(kl * 24) * Math.exp(-kl * 5), gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, brille: 'nase', medaille: { text: 'SAFEST DRIVER', r: 0.98, tief: -1.15, pendel: 0.25 * Math.sin(kl * 13) * Math.exp(-kl * 3) }, arme: 'haendehoch', stoss: -0.5 * Math.exp(-kl * 6) }
          : posenspur([[0, { haltung: 'steht', gesicht: 'staunt', brille: 'hoch', stoss: 0.5 * Math.sin(s * 14) * Math.exp(-s * 4) }], [tB - 0.42, { haltung: 'steht', gesicht: 'frech', arme: 'inhueften', nick: 0.35 * Math.sin(Math.PI * auf), brille: auf > 0.6 ? 'auf' : 'hoch' }, 0.18], [tB + 0.12, { haltung: 'inhueften', gesicht: 'dreist', brille: 'auf' }, 0.2], [an('state'), { haltung: 'jubelt', gesicht: 'freude', brille: 'auf' }, 0.22], [tG - 0.1, { haltung: 'inhueften', gesicht: 'dreist', brille: 'auf', kopfneig: 0.12 }, 0.2]], t), cam, t);
        c.g.position.set(px + 1.02, po.position.y + 0.39, pz - 0.15); const hebt = weich(an('they') - 0.3, tM - 0.02, t);
        c.zeige({ haltung: 'steht', richtung: 0.55, hut: null, gesicht: t < an('they') ? 'streng' : 'neutral', ...(t < an('they') - 0.35 ? { arme: { l: 'haelt', r: 'haelt' }, hand: { r: { ziel: [0.46, 0.93 + 0.02 * Math.sin(t * 5)], vor: true } }, haelt: { r: urkunde } } : kl > 0 ? { haltung: 'klatscht', gesicht: 'neutral' } : { hand: { r: [0.4 + 0.4 * hebt, 1.42 + 0.98 * hebt] }, haelt: { r: { was: 'medaille', gross: 2.5 } } }) }, cam, t);
        c2.g.position.set(0.95, 0, 3.15); c2.zeige({ haltung: 'kniet', richtung: 0.6, gesicht: 'zufrieden', hand: { r: [0.42 + 0.1 * Math.sin(t * 15), 0.42 + 0.12 * Math.cos(t * 15)] }, haelt: { r: 'lappen' }, schweiss: 0.4 }, cam, t);
        ka.rohr.position.x = t > tG ? -0.16 * Math.exp(-(t - tG) * 5) : 0;
        for (const e of [ko, ko2, ra, qm, gl, st]) e.zeige(t, cam); da.zeige({ sichtbar: false }, cam, t); o.zeige(t, cam);
      } };
    } },
  ];
};
