// Akt 4: Regenmorgen, zwei Schlaeuche, der Blitz, das Foto, und wie es funktioniert
import * as THREE from 'three';
import { mat, mesh, canvasTex } from './engine.js';
import { Kamera, klemm, weich, spur, stoss, zitter } from './folge.js';
import { cockpit } from './orte_innen.js';
import { Figur, Ding, LOOKS, posenspur, redet } from './figur.js';
import { effekt, requisite } from './effekte.js';
import { V, buehne, imCockpit, u01, puls, feder, DALEB, schnappschuss, bildTex, SCHRIFT } from './blitzer_hilfe.js';
import { wald, TEE, MED } from './blitzer_wald.js';

export const szenen = (plan) => {
  const an = (w, n) => plan.an(w, n), T12 = an('then early') - 0.08, T12b = an('there', 2) - 0.1, T12c = an('just') - 0.04, T13 = an('so he floors') - 0.06, T13b = an('something') - 0.1, tB = an('flashes', 2) + 0.03, T14 = an('he backs') - 0.06, T15 = an('the guy nods') - 0.08, tF = an('photo') + 0.1, T16 = an('the first') - 0.1, T16b = an('starts') - 0.06, T16c = an('the second') - 0.05, T16d = an('stops', 1) - 0.06, T16e = an('and a camera') - 0.08, tK = an('picture') + 0.06;
  const regenfahrt = (R) => { const o = cockpit(R, { typ: 'sport', blick: 'seite', stimmung: 'rain', anhaenger: null, handy: null }); return o; };
  return [
    // 12a: der gruene Wagen im Regen
    { id: 'regen', ab: T12, rein: { art: 'blende', dauer: 0.34 }, bau(R, plan, S) {
      const o = wald(R), w = o.w, cam = new Kamera(), B = buehne(o), s = (t) => -94 + 25 * (t - S.ab), q = effekt.pfuetze({ art: 'rad', ort: (t) => w(s(t) - 1.4, 0, 1.75), t0: S.ab - 1, t1: 1e9, fahrt: [1, 0, 0.35], seiten: [1, -1] }); B.add(q.g);
      return { scene: o.scene, look: o.look, cam, zeige(t) { B.vor(); const X = s(t); cam.stelle([[S.ab, w(-50, 0.85, -1.4), w(-72, 2.4, 1.4), 46], [T12b + 0.1, w(-52, 0.7, -1.7), w(-68, 1.5, 1.6), 50]], t, { wackeln: 0.01 }); o.stelle(t, cam, { auto: [X, 1.75, { licht: 2 }], dale: {}, ruhig: TEE(t) }); q.zeige(t, cam); o.zeige(t, cam); } };
    } },
    // 12b: keine Polizei weit und breit
    { id: 'keinecops', ab: T12b, bau(R, plan, S) {
      const o = regenfahrt(R), cam = new Kamera(), d = imCockpit(o, DALEB, 'regeninnen', 'huefte', 0.8);
      return { ...o, cam, zeige(t) { const s = t - S.ab, no = an('no', 1) - 0.02;
        cam.stelle([[S.ab, ...o.kameras.seite], [T12c + 0.1, ...o.kameras.seiteNah]], t, { wackeln: 0.012 });
        d.zeige({ brille: 'nase', medaille: MED, ...(t < S.ab + 0.24 ? { gier: 0.95, gesicht: 'misstrauisch', blick: [0.9, 0] } : t < S.ab + 0.46 ? { gier: -0.1, gesicht: 'misstrauisch', blick: [-0.9, 0] } : { schaut: cam, gesicht: { augen: 'strahlend', brauen: 'frech', mund: 'grinsen' }, brille: 'auf' }) }, cam, t); o.zeige(t, cam, { tempo: 48, drehzahl: 2.5, strecke: -120 + 20 * s, regen: 0.7, wischer: 1, lenk: 0.03 * Math.sin(t * 3) }); } };
    } },
    // 12c: ein stiller Mann auf einem Klappstuhl, zwei Schlaeuche
    { id: 'stuhl', ab: T12c, bau(R, plan, S) {
      const o = wald(R), w = o.w, cam = new Kamera(), B = buehne(o), dm = effekt.dampf({ ort: [0, 0, 0], groesse: 0.16 }); B.add(dm.g); const tz = an('two', 1) - 0.1, tn = an('across') - 0.05;
      return { scene: o.scene, look: o.look, cam, zeige(t) { B.vor(); const licht = weich(tn, T13, t);
        cam.stelle(t < tz ? [[S.ab, w(0.2, 1.38, 6.0), w(4.0, 1.42, 5.15), 42], [tz, w(0.7, 1.34, 6.0), w(4.0, 1.42, 5.2), 35]] : [[tz, w(-1.6, 0.36, 2.2), w(2.2, 0.62, 3.9), 46], [tn, w(-2.6, 0.5, 1.5), w(2.8, 0.95, 4.1), 48], [T13 + 0.1, w(-3.4, 0.55, 1.1), w(3.0, 1.1, 4.0), 48]], t, { wackeln: 0.005 });
        const rühr = t < an('folding'); o.stelle(t, cam, { ruhig: { ...TEE(t), ...(t > an('chair') - 0.02 && t < tz ? { hand: { l: [-0.34, 0.8], r: [0.36 - 0.43 * u01(t, an('chair'), an('chair') + 0.16), 0.72 + 0.38 * u01(t, an('chair'), an('chair') + 0.16)] } } : rühr ? { hand: { l: [-0.34, 0.8], r: [0.36 + 0.03 * Math.cos(t * 9), 0.72 + 0.015 * Math.sin(t * 9)] } } : {}), schaut: t > tn + 0.25 ? cam : undefined, gesicht: { augen: 'halb', brauen: t > tn + 0.3 ? 'hoch' : 'normal', mund: 'zu' } } });
        o.zeige(t, cam); } };
    } },
    // 13a: Vollgas
    { id: 'vollgas', ab: T13, rein: { art: 'reiss', dauer: 0.24 }, bau(R, plan, S) {
      const o = regenfahrt(R), cam = new Kamera(), d = imCockpit(o, DALEB, 'regeninnen', 'huefte', 0.8), tl = effekt.tempolinien({ art: 'bild', staerke: 0.8 }); o.scene.add(tl.g); const tG = an('floors') + 0.02;
      return { ...o, cam, zeige(t) { const g = weich(tG, tG + 0.12, t), s = t - S.ab, N = o.kameras.seiteNah;
        cam.stelle([[S.ab, ...N], [tG, ...N], [tG + 0.12, [N[0][0] + 0.06, N[0][1], N[0][2] + 0.14], N[1], N[2] + 16, 'raus'], [T13b + 0.1, [N[0][0] + 0.06, N[0][1], N[0][2] + 0.12], N[1], N[2] + 18]], t, { wackeln: 0.01 + 0.04 * g, rollen: 0.06 * g, schlag: 1.2 * stoss(t, tG, 0.4, 9) });
        d.zeige({ brille: 'auf', medaille: { ...MED, pendel: -0.5 * g }, wind: -0.9 * g, neigung: 0.12 * (1 - g) - 0.12 * g, gesicht: { augen: 'strahlend', brauen: 'wuetend', mund: g ? 'grinsen' : 'schief' } }, cam, t); tl.zeige(t, cam); tl.g.visible = g > 0.5;
        o.zeige(t, cam, { tempo: 48 + 64 * weich(tG, tG + 0.6, t), drehzahl: 2.5 + 4.5 * g, gas: g, strecke: -120 + 20 * s + 40 * Math.max(0, t - tG) ** 1.6, regen: 0.8, wischer: 1, nick: 0.06 * g, lenk: 0.05 * Math.sin(t * 13) }); } };
    } },
    // 13b: es blitzt
    { id: 'blitz', ab: T13b, bau(R, plan, S) {
      const o = wald(R), w = o.w, cam = new Kamera(), B = buehne(o), t1 = tB - 0.055, XB = -1.3 + 44 * 0.055, s = (t) => (t < tB ? -1.3 + 44 * (t - t1) : t < tB + 0.62 ? XB + 0.45 * (t - tB) : XB + 0.28 + 40 * (t - tB - 0.62)), q = effekt.pfuetze({ art: 'rad', ort: (t) => w(s(t) - 1.4, 0, 1.75), t0: S.ab - 0.4, t1: 1e9, fahrt: [1, 0, 0], seiten: [1, -1], staerke: 1 }), bl = effekt.kamerablitz({ t0: tB, dauer: 0.26, halt: 0.03 }); B.add(q.g, bl.g);
      return { scene: o.scene, look: o.look, cam, zeige(t) { B.vor(); const X = s(t), hop = (a) => { const u = (X + 1.4 - a) / 3.2; return u > 0 && u < 1 ? 0.22 * Math.sin(Math.PI * u) : 0; };
        if (t >= tB) cam.stelle([[tB, w(XB + 6.4, 1.62, 2.3), w(XB + 0.3, 1.0, 1.52), 25], [tB + 0.5, w(XB + 6.1, 1.6, 2.2), w(XB + 0.3, 1.02, 1.46), 21], [T14 + 0.1, w(XB + 6.2, 1.55, 2.6), w(XB + 1.0, 1.2, 2.2), 40]], t, { wackeln: 0.01, schlag: 0.8 * stoss(t, tB, 0.4, 9) }); else cam.stelle([[S.ab, w(11.4, 0.62, 3.5), w(-8, 1.9, 2.6), 46], [tB, w(10.4, 0.7, 3.6), w(-1, 1.2, 3.3), 44]], t, { wackeln: 0.02, schlag: 0.8 * stoss(t, tB, 0.4, 9) });
        o.stelle(t, cam, { auto: [X, 1.75, { licht: 2, wischer: t < tB ? 1 : 0, hub: hop(0) + hop(1.5) * 0.7, nick: 0.035 * Math.sin(X * 1.7) * (X > -1.6 && X < 8 ? 1 : 0) }], dale: { gesicht: t < tB ? { augen: 'strahlend', brauen: 'wuetend', mund: 'grinsen' } : { augen: 'weit', brauen: 'hoch', mund: 'staunen' }, brille: t < tB ? 'auf' : 'hoch', wind: -0.5, schaut: t < tB ? undefined : cam }, ruhig: { ...TEE(t), wind: 0.6 * puls(t, t1, tB + 0.6, 0.1), schaut: cam }, schild: t < tB, druck: [t1, t1 + 0.034], blitz: 0.6 * Math.exp(-Math.max(0, t - tB) * 7) * (t >= tB ? 1 : 0), zeitlupe: t > tB && t < tB + 0.52 ? 0.12 : 1 });
        q.zeige(t, cam); bl.zeige(t, cam); o.zeige(t, cam); } };
    } },
    // 14: rueckwaerts und Schwur
    { id: 'schwur', ab: T14, rein: { art: 'reissrechts', dauer: 0.24 }, bau(R, plan, S) {
      const o = wald(R), w = o.w, cam = new Kamera(), B = buehne(o), tS = an('up') + 0.12, s = (t) => spur([[S.ab - 0.1, 15], [tS, 3.9, 'raus']], t), tR = an('swears') - 0.08, t3 = an('thirty', 2) - 0.02, q = effekt.reifenqualm({ quelle: [(t) => w(s(t) + 1.4, 0, 2.0)], t0: S.ab, t1: tS, art: 'zart' }), gl = effekt.glanz({ ort: w(4.7, 1.12, 3.95), t0: t3 + 0.05, groesse: 0.3 }), rk = effekt.rauch({ ort: w(2.0, 1.75, 4.75), t0: S.ab - 2, groesse: 0.16, hoehe: 0.5, dichte: 0.5 }); B.add(q.g, gl.g, rk.g);
      return { scene: o.scene, look: o.look, cam, zeige(t) { B.vor(); const X = s(t), au = feder(u01(t, tS - 0.05, tS + 0.4)), da = u01(t, tS + 0.05, tR);
        cam.stelle([[S.ab, w(9.9, 1.5, 4.4), w(3.6, 1.32, 4.1), 50], [tR, w(8.6, 1.42, 4.75), w(4.1, 1.3, 4.5), 42], [T15, w(8.1, 1.4, 4.75), w(4.15, 1.3, 4.52), 40]], t, { wackeln: 0.008, schlag: 0.5 * stoss(t, tS, 0.35, 8) });
        o.stelle(t, cam, { auto: [X, 2.35, { licht: 1, bremslicht: t < tS ? 0 : 1, fluegelR: au, nick: 0.03 * stoss(t, tS, 0.4, 6), lenk: 0.1 }], dale: t < tS + 0.05 ? {} : null, schild: false, ruhig: { ...TEE(t), nach: undefined, richtung: 0.75, blick: [0.8, 0], gesicht: { augen: 'halb', brauen: t > t3 ? 'skeptisch' : 'normal', mund: 'zu' } }, blitz: 0,
          dalelehnt: t < tS + 0.05 ? null : { ort: o.v(4.3 + 0.1 * da, 0.14 - 0.08 * da + 0.12 * Math.sin(Math.PI * da), 3.2 + 0.72 * da), haltung: 'steht', richtung: -0.35, dreh: -0.12 * da, brille: 'hoch', gesicht: t < tR ? 'frech' : t < t3 ? 'betroffen' : 'unschuld', sprechen: redet(plan, t, tR, T15), arme: { r: 'aufsherz' }, hand: { l: [-0.5, 1.28 + 0.24 * weich(tR, tR + 0.15, t)] }, handform: { l: t > t3 ? 'drei' : 'offen' }, stoss: 0.25 * stoss(t, t3, 0.3, 7) } });
        for (const e of [q, gl, rk]) e.zeige(t, cam); o.zeige(t, cam); } };
    } },
    // 15: nicken, Foto
    { id: 'foto', ab: T15, bau(R, plan, S) {
      const o = wald(R), w = o.w, cam = new Kamera(), B = buehne(o);
      // das Beweisfoto: echte Szene, einmal fotografiert
      const fc = new THREE.PerspectiveCamera(23, 9 / 16, 0.05, 900); fc.position.set(...w(3.4, 1.25, 4.2)); fc.lookAt(...w(-5.0, 0.95, 1.55)); fc.updateMatrixWorld(); for (const b of o.buehnen) b.visible = false;
      o.stelle(0, fc, { auto: [-4.2, 1.75, { licht: 1 }], dale: { schaut: fc, gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, brille: 'auf', haltung: 'sitztamsteuer', hand: { r: [0.55, 0.98] }, handform: { r: 'offen' } }, ruhig: null, stuhl: false, schild: false, regen: 0.7, blitz: 0.35 }); o.zeige(0, fc);
      const roh = schnappschuss(R, o.scene, fc, { ...o.look }, { sw: 0.8, con: 1.0 }), foto = document.createElement('canvas'); foto.width = 1024; foto.height = 1230; { const c = foto.getContext('2d'); c.fillStyle = '#f7f4ec'; c.fillRect(0, 0, 1024, 1230); const bw = 944, bh = 930, sk = bw / roh.width, sy = roh.height * sk; c.save(); c.beginPath(); c.rect(40, 40, bw, bh); c.clip(); c.drawImage(roh, 40, 40 - (sy - bh) * 0.52, bw, sy); c.fillStyle = 'rgba(30,34,60,.26)'; c.globalCompositeOperation = 'multiply'; c.fillRect(40, 40, bw, bh); c.globalCompositeOperation = 'source-over'; c.restore(); c.strokeStyle = '#17121f'; c.lineWidth = 8; c.strokeRect(40, 40, bw, bh); c.fillStyle = '#17121f'; c.textBaseline = 'middle'; c.font = `900 150px ${SCHRIFT}`; c.fillStyle = '#c3202c'; c.textAlign = 'left'; c.fillText('112 MPH', 44, 1066); c.fillStyle = '#17121f'; c.font = `900 58px ${SCHRIFT}`; c.fillText('LIMIT 30   PLATE: IM SLOW', 46, 1176); c.save(); c.translate(872, 1070); c.rotate(-0.1); c.font = `900 62px ${SCHRIFT}`; c.textAlign = 'center'; c.fillText(':)', 0, 0); c.restore(); }
      o.foto = foto; const blatt = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.6), new THREE.MeshBasicMaterial({ map: bildTex(foto), side: THREE.DoubleSide })); blatt.userData.kind = 'noink'; blatt.material.color.setScalar(0.97); const rand = mesh(new THREE.BoxGeometry(0.5, 0.6, 0.004), mat(0xf4f1ea)); blatt.position.z = 0.0035; const F = new THREE.Group(); F.add(rand, blatt); B.add(F); const tn = an('nods') + 0.02, th = an('hands') - 0.05;
      return { scene: o.scene, look: o.look, cam, zeige(t) { B.vor(); const n = u01(t, tn, tn + 0.36), h = weich(th, tF - 0.12, t), v = weich(tF - 0.12, tF + 0.2, t);
        const K0 = w(2.2, 1.42, 1.9), Z0 = w(4.1, 1.38, 5.2); cam.stelle([[S.ab, K0, Z0, 40], [th, w(2.3, 1.42, 2.1), Z0, 40], [an('the first') + 0.1, w(2.35, 1.42, 2.2), Z0, 40]], t, { wackeln: 0.005 * (1 - v) });
        o.stelle(t, cam, { auto: null, ruhig: { ...TEE(t), nach: undefined, richtung: -0.12, schaut: cam, nick: 0.42 * Math.sin(Math.PI * n) + 0.0, gesicht: { augen: n > 0 && n < 1 ? 'zu' : 'halb', brauen: 'normal', mund: t > th ? 'laecheln' : 'zu' }, ...(h > 0 ? { hand: { l: [-0.34, 0.8], r: [0.38 + 0.08 * h, 0.74 + 0.16 * h] }, haelt: { l: { was: 'regenschirm', gross: 1.25, farbe: '#c3303a' } } } : {}) } });
        cam.updateMatrixWorld(); const vor = new V(0, 0, -1).applyQuaternion(cam.quaternion), re = new V(1, 0, 0).applyQuaternion(cam.quaternion), ho = new V(0, 1, 0).applyQuaternion(cam.quaternion), hp = o.mr.hand('r'), A = (hp?.clone ? hp.clone() : new V(...w(3.8, 1.0, 5.0))), zu = cam.position.clone().addScaledVector(vor, 1.02).addScaledVector(ho, 0.095), start = A.addScaledVector(vor, -0.12).addScaledVector(ho, 0.24).addScaledVector(re, 0.02); F.visible = h > 0.02; F.position.lerpVectors(start, zu, v); F.quaternion.copy(cam.quaternion); F.rotateZ((1 - v) * (-0.12 + 0.03 * Math.sin(t * 9)) + v * (0.02 + 0.008 * Math.sin(t * 2.3))); F.rotateX(-0.25 * (1 - v)); F.scale.setScalar((0.75 + 0.02 * v) * (0.6 + 0.4 * weich(th, th + 0.16, t)) * (1 + 0.05 * u01(t, tF + 0.2, T16)));
        o.zeige(t, cam); } };
    } },
    // 16: Schlauch eins startet die Uhr, Schlauch zwei stoppt sie, die Kamera macht das Bild
    { id: 'schlauch', ab: T16, rein: { art: 'blende', dauer: 0.3 }, bau(R, plan, S) {
      const o = wald(R), w = o.w, cam = new Kamera(), B = buehne(o), P = o.punkte, kast = P.stativ; const K = new THREE.Group(); B.add(K); K.position.copy(kast.position); K.rotation.copy(kast.rotation); K.updateMatrixWorld(true); const uq = o.v(1.0, 1.5, 3.6);
      const t1 = an('first') + 0.12, t2 = an('second') + 0.08, tS1 = an('clock') - 0.02, tS2 = an('it', 2) - 0.02 > t2 ? an('it', 2) - 0.02 : t2 + 0.4, s = (t) => spur([[T16, -2.15], [t1, -1.38, 'linear'], [T16c, -0.35, 'linear'], [t2, 0.12, 'linear'], [T16e, 0.9, 'linear'], [T16e + 2, 2.4, 'linear']], t), bl = effekt.kamerablitz({ t0: tK, dauer: 0.24, halt: 0.0 }); B.add(bl.g); const gl = effekt.glanz({ ort: K.localToWorld(new V(0.4, 1.38, 0.08)).toArray(), t0: T16e + 0.35, groesse: 0.16 }); B.add(gl.g);
      const spr = [[t1, 0], [t2, 1.5]].map(([a, x]) => { const e = effekt.pfuetze({ ort: w(x, 0.02, 2.55), t0: a, staerke: 0.5 }); B.add(e.g); return e; });
      return { scene: o.scene, look: o.look, cam, zeige(t) { B.vor(); const X = s(t), a = t < T16b, b = t >= T16b && t < T16c, c = t >= T16c && t < T16d, d = t >= T16d && t < T16e, e = t >= T16e && t < tK + 0.02, ge = t >= tK + 0.02;
        const hp = (x0, X) => { const u = (X + 1.38 - x0) / 0.16; return Math.abs(u) < 1 ? 0.045 * Math.cos((u * Math.PI) / 2) : 0; };
        if (a) cam.stelle([[T16, w(1.7, 0.6, 4.1), w(-0.5, 0.36, 2.5), 44], [t1, w(1.5, 0.52, 4.2), w(-0.1, 0.24, 2.8), 42], [T16b, w(1.35, 0.5, 4.5), w(0.1, 0.16, 3.4), 42]], t, { schlag: 0.4 * stoss(t, t1, 0.3, 10) });
        else if (c) cam.stelle([[T16c, w(3.1, 0.55, 4.0), w(1.1, 0.34, 2.5), 44], [t2, w(3.0, 0.5, 4.1), w(1.4, 0.24, 2.8), 42], [T16d, w(2.9, 0.48, 4.4), w(1.6, 0.16, 3.4), 42]], t, { schlag: 0.4 * stoss(t, t2, 0.3, 10) });
        else if (b || d) { const u = b ? u01(t, T16b, T16c) : 1 + 0.5 * u01(t, T16d, T16e), pu = K.localToWorld(new V(-0.02 - 0.3 + 0.25 * u, 1.42, 1.55 - 0.16 * u)), zi = K.localToWorld(new V(-0.02, 1.3, 0.2)); cam.stelle([[T16b, pu.toArray(), zi.toArray(), 38]], t, { wackeln: 0.003, schlag: 0.5 * stoss(t, b ? tS1 : tS2, 0.3, 11) }); }
        else if (ge) cam.stelle([[tK, w(8.4, 1.22, 4.0), w(2.4, 1.02, 1.62), 25], [plan.an("the guy's") + 0.1, w(8.1, 1.22, 3.9), w(2.4, 1.04, 1.62), 23]], t, { wackeln: 0.003 });
        else { const p0 = K.localToWorld(new V(1.75, 1.42, -0.42)), p1 = K.localToWorld(new V(1.15, 1.42, -0.12)), zi = K.localToWorld(new V(0.2, 1.43, 0.0)); cam.stelle([[T16e, p0.toArray(), zi.toArray(), 40], [tK, p1.toArray(), zi.toArray(), 38], [plan.an("the guy's") + 0.1, p1.toArray(), zi.toArray(), 40]], t, { wackeln: 0.003, schlag: 0.8 * stoss(t, tK, 0.3, 11) }); }
        const zu = u01(t, tS1, tS2); 
        o.stelle(t, cam, { auto: [X, 1.75, { licht: 1, hub: 0, zittern: 0 }], dale: ge ? { schaut: cam, brille: 'auf', gesicht: { augen: 'strahlend', brauen: 'hoch', mund: 'grinsen' }, hand: { r: [0.6, 1.0 + 0.03 * Math.sin(t * 5)] }, handform: { r: 'offen' } } : { gesicht: 'freude' }, ruhig: ge ? null : { ...TEE(t), schaut: cam }, druck: [t1, t2], lupe: 0.42, rad: 2.6, v: 7, uhr: t < tS1 ? 0 : 0.75 * zu + 0.02 * stoss(t, tS2, 0.3, 14), uhrgross: 1 + 0.1 * Math.abs(stoss(t, tS1, 0.2, 9)) + 0.12 * Math.abs(stoss(t, tS2, 0.25, 9)), zeitlupe: 0.12, blitz: t >= tK ? 0.55 * Math.exp(-(t - tK) * 5) : 0 });
        for (const q of spr) q.zeige(t < a ? t : t, cam); bl.zeige(t, cam); gl.zeige(t, cam); o.zeige(t, cam); } };
    } },
  ];
};
