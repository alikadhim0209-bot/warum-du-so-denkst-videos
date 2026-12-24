// Akt 3: Gericht, neun Stoppuhren gegen eine Medaille, vier Minuten bis nach Hause
import * as THREE from 'three';
import { Kamera, klemm, weich, spur, stoss, zitter } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { gericht } from './orte_innen.js';
import { Fahrzeug } from './fahrzeuge.js';
import { Figur, Ding, LOOKS, posenspur, redet, variante } from './figur.js';
import { imWagen, bewegung } from './helfer.js';
import { effekt, requisite } from './effekte.js';
import { V, welt, buehne, bogen, u01, puls, feder, DALE, DALEB, waage, amKopf } from './blitzer_hilfe.js';

const MED = { text: 'SAFEST DRIVER', r: 0.5 };
const COPS = ['polizistOhneHut', 'polizist2', 'polizist3', 'polizist4', 'polizist5', 'polizist6', 'polizist7', 'polizist8', 'polizist9'];
export const szenen = (plan) => {
  const an = (w, n) => plan.an(w, n), T8 = an('the police', 2) - 0.08 || 28, T8b = an('nine') - 0.08, T9 = an('your honor') - 0.06, T9b = an('watches') + 0.34, T10 = an("it's nine") - 0.06 || 33.33, T10b = an('so they let') - 0.06, T11 = an("he's home") - 0.08;
  return [
    { id: 'gericht', ab: an('drag') - 0.42, rein: { art: 'blende', dauer: 0.26 }, bau(R, plan, S) {
      const o = gericht(R, { karte: { name: 'DALE', n: 9 } }), P = o.punkte, W = o.gruppe, cam = new Kamera(), SH = 0.42;
      const f = COPS.map((l, i) => { const q = new Figur(LOOKS[l], { licht: 'innen', schatten: false, bodenschatten: false }), e = P.polizisten[i]; q.g.position.set(e.p[0], e.p[1] - SH, e.p[2]); W.add(q.g); return q; });
      const c1 = new Figur(LOOKS.polizist3, { licht: 'innen' }), c2 = new Figur(LOOKS.polizist6, { licht: 'innen' }), d = new Figur(DALEB, { licht: 'innen' }), dz = new Figur(DALEB, { licht: 'innen', schatten: false, bodenschatten: false }), ri = new Figur(LOOKS.richterin, { licht: 'innen', schatten: false, bodenschatten: false }); W.add(c1.g, c2.g, d.g, dz.g, ri.g); dz.g.position.set(P.zeuge[0], P.zeuge[1] - SH, P.zeuge[2]);
      const TT = an('drag'), zug = (t) => spur([[S.ab, 6.1], [TT - 0.05, 5.5, 'linear'], [T8b + 0.1, 3.75, 'linear']], t);
      const spu = effekt.bremsspur({ bahn: [[0, 6.2], [0.02, 4.4], [0, 2.0]], spur: 0.3, breite: 0.07, t0: S.ab, t1: T8b, fort: (t) => klemm((6.2 - zug(t) + 0.42) / 4.2) }), rq = effekt.reifenqualm({ quelle: [(t) => [-0.15, 0.03, zug(t) - 0.42], (t) => [0.15, 0.03, zug(t) - 0.42]], t0: S.ab, t1: T8b, art: 'zart', richtung: [0, 0.4, 1], groesse: 0.55 }); o.scene.add(spu.g, rq.g);
      const wa = waage(); wa.position.set(-0.42, 1.42, -2.3); wa.scale.setScalar(0.76); W.add(wa); const uhren = Array.from({ length: 9 }, (_, i) => { const u = requisite('stoppuhr', { r: 0.052 }); W.add(u); u.stelle({ sek: i * 7 }); return u; }), med = requisite('medaille', { text: ['SAFEST', 'DRIVER'], r: 0.13 }); W.add(med); const kp = new V(); o.teile.karte.updateWorldMatrix(true, false); o.teile.karte.getWorldPosition(kp); const spot = new THREE.PointLight(0xfff2d8, 0, 3, 1.6); spot.position.set(kp.x + 0.2, kp.y + 0.9, kp.z + 0.5); o.scene.add(spot); const frei = effekt.stempel({ text: 'FREE TO GO', t0: an('let') + 0.1, ort: [kp.x + 0.03, kp.y + 0.012, kp.z + 0.02], normale: [0, 1, 0], w: 0.17, dreh: 0.22 }); o.scene.add(frei.g);
      const t1 = an('stopwatches') - 0.42, tM = an('medal', 2) + 0.06, gl = effekt.glanz({ ort: [-0.16, 1.8, -2.1], t0: tM + 0.05, groesse: 0.3 }), st = effekt.staub({ ort: [-0.18, 1.45, -2.2], t0: tM + 0.05, groesse: 0.25, n: 8 }); o.scene.add(gl.g, st.g);
      const tP = an('watches') + 0.02, feu = (z, u, x, y) => { z.save(); z.translate(x, y); z.rotate(-0.25); z.beginPath(); const L = 1.5 * u * (1 + 0.12 * Math.sin(u * 40)); for (let i = 0; i <= 60; i++) { const v = i / 60, a = v * 38; const xx = Math.cos(a) * 0.17 * (1 - 0.3 * v), yy = -L * v + Math.sin(a) * 0.06; i ? z.lineTo(xx, yy) : z.moveTo(xx, yy); } z.lineWidth = 0.13; z.strokeStyle = '#17121f'; z.stroke(); z.lineWidth = 0.06; z.strokeStyle = '#c9d2e2'; z.stroke(); for (let i = 0; i < 4; i++) { z.beginPath(); z.arc(-0.5 + i * 0.36, -L - 0.2 - 0.5 * u * (i % 2) - 0.25, 0.13, 0, 7); z.fillStyle = '#e9b43a'; z.fill(); z.lineWidth = 0.045; z.strokeStyle = '#17121f'; z.stroke(); z.beginPath(); z.arc(-0.5 + i * 0.36, -L - 0.2 - 0.5 * u * (i % 2) - 0.25, 0.045, 0, 7); z.fillStyle = '#17121f'; z.fill(); } z.restore(); };
      return { ...o, cam, zeige(t) {
        const A = t < T8b, B = t >= T8b && t < T9, Z = t >= T9 && t < T9b, B2 = t >= T9b && t < T10, G = t >= T10 && t < T10b, K = t >= T10b;
        const tF = an('flying') - 0.04, sD = (0.06 * t * 9) % 1;
        if (A) cam.stelle([[S.ab, [-0.8, 1.45, 1.9], [0.0, 1.3, 6.2], 52], [T8b, [-0.9, 1.5, 1.05], [0.02, 0.98, 4.0], 52]], t, { wackeln: 0.015, schlag: 1.2 * stoss(t, S.ab + 0.1, 0.35, 9) });
        else if (B) cam.stelle([[T8b, [-1.55, 1.62, 4.75], [-2.95, 1.42, 3.0], 48], [an('say') + 0.05, [-1.0, 1.75, 5.5], [-3.1, 1.25, 1.9], 54], [T9, [-0.45, 1.9, 6.0], [-3.35, 1.15, 1.1], 58]], t, { wackeln: 0.008 });
        else if (Z) cam.stelle([[T9, [0.95, 1.62, 0.55], [2.38, 1.46, -1.8], 44], [T9b, [1.2, 1.6, 0.15], [2.5, 1.62, -1.8], 46]], t, { wackeln: 0.008, schlag: 0.6 * stoss(t, tP, 0.3, 10) });
        else if (B2) cam.stelle([[T9b, [-1.2, 1.68, 3.9], [-2.95, 1.38, 1.7], 50], [T10, [-1.3, 1.66, 3.7], [-2.95, 1.38, 1.6], 49]], t, { wackeln: 0.01 });
        else if (G) cam.stelle([[T10, [-0.05, 1.95, 0.72], [-0.18, 1.8, -2.5], 44], [tM, [-0.08, 1.96, 0.45], [-0.17, 1.82, -2.5], 43], [T10b, [-0.05, 1.94, 0.3], [-0.13, 1.84, -2.5], 42]], t, { schlag: 1.4 * stoss(t, tM, 0.45, 9) });
        else { const k = o.kameras.karte; cam.stelle([[T10b, [kp.x + 0.1, kp.y + 0.72, kp.z + 0.5], [kp.x + 0.01, kp.y, kp.z - 0.03], 32], [T11, [kp.x + 0.02, kp.y + 0.7, kp.z + 0.36], [kp.x, kp.y, kp.z - 0.02], 29]], t, { schlag: 1.1 * stoss(t, an('let') + 0.1, 0.35, 10) }); }
        // 8a: hereingeschleift
        const zz = zug(t); for (const [c, x, s] of [[c1, -0.66, 1], [c2, 0.66, -1]]) { c.g.position.set(x, 0, zz + 0.12); c.zeige({ sichtbar: A, haltung: 'geht', nach: cam, laufphase: (6.2 - zz) / 0.96 + (s > 0 ? 0.5 : 0), gesicht: s > 0 ? 'streng' : 'wut', hand: { [s > 0 ? 'r' : 'l']: [s * 0.2, 1.12] }, schweiss: 0.4 }, cam, t); }
        d.g.position.set(0, 0, zz); d.zeige({ sichtbar: A, haltung: 'steht', gesicht: { augen: 'weit', brauen: 'hoch', mund: 'zaehne' }, brille: 'nase', versatz: [0, -0.2 + 0.015 * Math.sin(t * 31)], hand: { l: [-0.5, 1.28], r: [0.5, 1.28] }, fuss: { l: [-0.24, 0.07 + 0.015 * Math.sin(t * 37)], r: [0.24, 0.07 + 0.015 * Math.cos(t * 41)] }, medaille: { ...MED, pendel: 0.3 * Math.sin(t * 7) }, dreh: 0.05 * Math.sin(t * 7), wind: 0.3, neigung: 0 }, cam, t);
        spu.zeige(t, cam); rq.zeige(t, cam); spu.g.visible = rq.g.visible = A;
        // 8b: neun Stoppuhren, dann neun Flieger; 9b: alle pruefen ihre Uhr
        f.forEach((q, i) => { const hoch = weich(T8b + 0.02 + (8 - i) * 0.07, T8b + 0.2 + (8 - i) * 0.07, t), fl = t > tF + (8 - i) * 0.02, w = Math.sin((t - tF) * 8 - i * 0.12); if (Z && i > 4) { q.zeige({ sichtbar: false }, cam, t); return; }
          q.zeige({ sichtbar: !A && !G && !K, haltung: 'sitzt', sitzhoehe: SH, nach: B ? -0.25 : -0.3, ...(B2 ? { schaut: undefined, gesicht: i % 3 === 0 ? 'staunt' : i % 3 === 1 ? 'schreck' : { augen: 'halb', brauen: 'skeptisch', mund: 'wellig' }, blick: [0.3, 0.7], hand: { r: [0.36 + 0.02 * Math.sin(t * 46 + i), 0.98 + 0.05 * Math.sin(t * 40 + i * 2)] }, haelt: { r: { was: 'stoppuhr', gross: 1.45, tempo: 0.05, zeit: i } } } : fl ? { gesicht: { augen: 'weit', brauen: 'hoch', mund: 'schrei' }, sprechen: 0.5 + 0.5 * Math.sin(t * 22 + i), hand: { l: [-0.5, 0.8 - 0.15 * w], r: [0.5, 0.8 + 0.15 * w] }, handform: 'offen', neigung: -0.2 * w, kopfneig: -0.12 * w } : { gesicht: 'streng', hand: { r: [0.3, 0.78 + 0.78 * hoch] }, haelt: { r: { was: 'stoppuhr', gross: 0.7 + 0.9 * hoch, zeit: 0.6 + i * 0.13, tempo: 1 } }, stoss: 0.25 * Math.sin(Math.PI * hoch) }) }, cam, t); });
        // 9: Dale im Zeugenstand
        const tN = an('nine', 2) - 0.12, uh = weich(tN - 0.22, tN, t), sch = puls(t, tN + 0.05, tP, 0.05), pop = u01(t, tP, tP + 0.16), hx = 0.4 + 0.05 * Math.sin(t * 50) * sch, hy = 0.8 + 0.62 * uh;
        dz.zeige({ sichtbar: Z, haltung: 'sitzt', sitzhoehe: SH, richtung: -0.12, brille: 'hoch', medaille: MED, gesicht: pop > 0 ? { augen: 'gross', brauen: 'traurig', mund: 'klein' } : uh > 0.5 ? { augen: 'halb', brauen: 'skeptisch', mund: 'schief' } : 'unschuld', blick: uh > 0.5 && !pop ? [0.8, 0] : [-0.4, 0], arme: { l: uh < 0.5 ? 'aufsherz' : 'schoss' }, sprechen: redet(plan, t, T9, T9b), hand: { r: [hx, hy] }, haelt: uh > 0.05 ? { r: { was: 'stoppuhr', gross: 0.6 + 1.3 * uh, zeit: 0.3, tempo: 0 } } : null, stoss: 0.3 * Math.exp(-Math.max(0, t - tP) * 7) * (pop > 0 ? 1 : 0), kopfneig: 0.12 * uh * (1 - pop), vorne: pop > 0 ? (z) => feu(z, pop + 0.15 * Math.sin((t - tP) * 30) * Math.exp(-(t - tP) * 6), hx / 0.3, -hy / 0.3 - 0.55) : undefined }, cam, t);
        // 10: Waage
        const n = 9, neig = spur([[t1, 0], [t1 + 0.7, -0.3, 'linear'], [tM, -0.33], [tM + 0.09, 0.42, 'rein'], [tM + 0.3, 0.36], [tM + 0.5, 0.4]], t); wa.visible = med.visible = G; wa.stelle(neig, 0.05 * Math.sin(t * 9)); wa.updateMatrixWorld(true);
        uhren.forEach((u, i) => { u.visible = G; const ti = t1 + i * 0.075, s = t - ti, a = i * 2.4, r = i < 6 ? 0.075 : 0.03, L = new V(Math.cos(a) * r, 0.035 + (i >= 6 ? 0.05 : 0) + i * 0.004, Math.sin(a) * r), ziel = wa.schale[0].localToWorld(L.clone()); if (s < 0) { u.visible = false; return; } const uu = klemm(s / 0.13); if (t < tM + 0.06) { u.position.set(ziel.x, ziel.y + 0.5 * (1 - uu * uu), ziel.z); u.rotation.set(-0.9 + 0.3 * Math.sin(i * 3), i, 0.4 * Math.sin(i * 5)); } else { const e = t - tM - 0.06, vx = -0.5 + ((i * 37) % 10) / 9, vy = 2.3 + ((i * 53) % 10) / 9; u.position.set(-0.72 + (vx + 0.35) * e * 1.3, 1.7 + vy * e - 3.6 * e * e, -2.25 + (0.5 + ((i * 29) % 10) / 10) * e); u.rotation.set(e * 7 + i, e * 9, e * 5); } });
        { const e = u01(t, tM - 0.16, tM), z2 = wa.schale[1].localToWorld(new V(0, 0.06, 0)); med.position.set(z2.x, z2.y + 1.1 * (1 - e) ** 1.0 * (1 - e), z2.z + 0.02); med.rotation.set(-0.35, 0, 0.12 * Math.sin(t * 9) * Math.exp(-Math.max(0, t - tM) * 5)); med.visible = G && t > tM - 0.16; }
        ri.g.position.set(P.richter[0] + (G ? 0.32 : 0), P.richter[1] - SH, P.richter[2]); ri.zeige({ sichtbar: G || Z || K, haltung: 'sitzt', sitzhoehe: SH, nach: G ? undefined : cam, richtung: G ? -0.2 : 0, gesicht: G && t > tM ? { augen: 'weit', brauen: 'hoch', mund: 'staunen' } : { augen: 'halb', brauen: 'skeptisch', mund: 'zu' }, brille: 'nase', blick: t < tM ? [-0.8, 0.3] : [0.3, 0.3], stoss: t > tM ? 0.35 * Math.exp(-(t - tM) * 5) * Math.cos((t - tM) * 24) : 0 }, cam, t);
        spot.intensity = K ? 2.2 : 0; frei.zeige(t, cam); frei.g.visible = K; gl.zeige(t, cam); st.zeige(t, cam); gl.g.visible = st.g.visible = G; const go = an('let') + 0.1;
        o.zeige(t, cam, { schlaege: [go], karte: t > go + 0.02 ? 10 : 9, tuer: A ? weich(S.ab - 0.02, S.ab + 0.16, t) : 0 });
      } };
    } },
    // 11: in vier Minuten zu Hause
    { id: 'heim', ab: T11, rein: { art: 'reiss', dauer: 0.24 }, bau(R, plan, S) {
      const o = vorstadt(R, { stimmung: 'tag', kreuzung: false }), W = o.scene, cam = new Kamera(), a = new Fahrzeug('sport', { schild: 'IM SLOW', glasFront: 0.35, glasSeite: 0.4 }), d = new Figur(DALEB, { licht: 'tag' }); W.add(a.g, d.g);
      const tA = S.ab + 0.32, tV = an('four') - 0.04, z = (t) => spur([[S.ab - 0.1, -14, 'linear'], [tA, 9.6, 'linear'], [tA + 0.14, 10.6, 'raus']], t), hm = requisite('hammer', {}); a.punkt('heck').add(hm);
      const q = effekt.reifenqualm({ quelle: [(t) => [-4.4, 0.05, z(t) - 1.4], (t) => [-2.4, 0.05, z(t) - 1.4]], t0: S.ab - 0.1, t1: tA + 0.25, art: 'dick', groesse: 0.8 }), st = effekt.staub({ ort: [-3.4, 0.05, 11.5], t0: tA + 0.08, groesse: 1.1 }), sp = effekt.bremsspur({ bahn: [[-3.4, -6], [-3.4, 4], [-3.4, 9.4]], spur: 1.6, breite: 0.2, t0: S.ab, t1: tA }); W.add(q.g, st.g, sp.g);
      return { scene: W, look: o.look, cam, zeige(t) {
        const Z = z(t); a.g.position.set(-3.4, 0.03, Z); a.g.rotation.y = -Math.PI / 2; a.zeige({ strecke: Z, licht: 0, nick: t > tA - 0.1 ? -0.05 * Math.exp(-Math.max(0, t - tA) * 5) * Math.cos(Math.max(0, t - tA) * 20) : 0, bremslicht: 1, fluegelL: feder(u01(t, tA + 0.08, tA + 0.5)) }, t); hm.position.set(0.1, 0.12, -0.45); hm.rotation.set(0.3, 0, 2.1);
        cam.stelle([[S.ab, [2.2, 1.35, 5.0], [-3.2, 1.7, 10.9], 54], [tA + 0.1, [1.9, 1.4, 5.3], [-2.9, 1.7, 10.7], 52], [an('then early') + 0.15, [1.1, 1.5, 6.1], [-1.95, 1.7, 9.95], 46]], t, { schlag: 1.1 * stoss(t, tA + 0.05, 0.4, 9) });
        const u = u01(t, tA + 0.08, tV); d.g.position.set(-2.2 + 0.75 * u, 0.05, 9.7 - 0.2 * u); d.zeige({ sichtbar: t > tA + 0.08, ...(t < tV ? { haltung: 'rennt', richtung: -0.7, gesicht: 'freude', versatz: [0, 0.35 * Math.sin(Math.PI * u)] } : { haltung: 'steht', richtung: -0.15, schaut: cam, gesicht: 'dreist', hand: { r: [0.5, 1.45] }, arme: { l: 'inhueften' }, haelt: { r: { was: 'stoppuhr', text: '4:00', gross: 2.3 } }, stoss: 0.3 * Math.exp(-(t - tV) * 8) * Math.cos((t - tV) * 20) }), brille: 'auf', medaille: MED }, cam, t);
        for (const e of [q, st, sp]) e.zeige(t, cam); o.zeige(t, cam);
      } };
    } },
  ];
};
