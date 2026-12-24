// Einstellungen 11-13: Nebelabend an der letzten Tuer, "Ninety.", das Notizbuch und die Medaille
import { Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { buero } from './orte_innen.js';
import { effekt } from './effekte.js';
import { requisite } from './requisiten.js';
import { Fahrzeug } from './fahrzeuge.js';
import * as H from './schwelle_hilfe.js';
import { LOOKS, BRILLE, VERKAEUFER, RUHIGER, Figur, V, THREE, an, weich, klemm, feder, limo, licht, stoss } from './schwelle_hilfe.js';

const TX = 49.55, TZ = 18.85;
// grosse Schraube am Briefkasten: Sechskant mit Scheibe
const schraube = () => { const g = new THREE.Group(), m = H.mat(0xc9ced8, { roughness: 0.3, metalness: 0.6, envMapIntensity: 1.6 }), d = H.mat(0x8f96a4, { roughness: 0.4, metalness: 0.5 }); g.add(H.mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.014, 24).rotateX(Math.PI / 2), d), H.mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.045, 6).rotateX(Math.PI / 2), m, { p: [0, 0, 0.03] }), H.mesh(new THREE.BoxGeometry(0.07, 0.012, 0.012), H.mat(0x2a2632), { p: [0, 0, 0.054], r: [0, 0, 0.5] })); return g; };

// ---------- 11 und 12: letzte Klingel, die Tuer, die Frage ----------
const klingel = (plan) => ({ id: 'klingel', ab: plan.an('Then one foggy') - 0.05, rein: { art: 'blende', dauer: 0.3 }, bau(R, plan, S) {
  const st = 'nebelabend', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), P = o.punkte, H8 = P.haeuser[8], cam = new Kamera(44), li = licht(o, st), tK = plan.an('rings') + 0.02, tL = plan.an('last') + 0.1, tA = plan.ende('doorbell') - 0.12, t2 = plan.an('The quiet guy inside') - 0.06, tW = [plan.an('inside') - 0.1, plan.an("doesn't want") + 0.02, plan.an('mailbox', 3) + 0.06], tF = plan.an('He just') - 0.05, tZ = plan.an('that car') - 0.04, tN = plan.an('Ninety') - 0.1, tC = plan.ende('Ninety') - 0.02;
  P.tonnen.forEach((k) => k.zeige(false)); const kasten = P.briefkaesten[8]; kasten.zeige(false); kasten.pfosten.visible = false;
  const heil = H.briefkasten(o.W, { c: 0xf6f6f2, nummer: 26 }), sr = schraube(); heil.gruppe.position.set(TX + 1.7, 0.05, 8.75); heil.gruppe.rotation.y = Math.PI - 0.25; heil.gruppe.scale.setScalar(1.15); sr.scale.setScalar(1.35); sr.position.set(-0.06, 0.99, 0.0); sr.position.set(0, 0.8, 0.055); heil.gruppe.add(sr); o.scene.add(heil.gruppe);
  const kombi = new Fahrzeug('kombi', { schild: 'E=MC2' }); o.scene.add(kombi.g); kombi.g.position.set(TX - 5.6, 0.03, 10.2); kombi.g.rotation.y = Math.PI / 2; const L = limo(o, null, li, { zwerg: true }); L.g.position.set(TX - 0.9, 0.05, 7.4); L.g.rotation.y = -Math.PI / 2 + 0.34;
  const dale = new Figur(VERKAEUFER, { licht: li }), daleB = new Figur(BRILLE, { licht: { ...li, ton: '#f4e2e4' } }), er = new Figur(RUHIGER, { licht: { ...li, ton: '#ffe9d2' } }), koffer = requisite('koffer', { art: 'muster', farbe: 0xc9762f }); o.scene.add(dale.g, daleB.g, er.g, koffer); koffer.scale.setScalar(1.15);
  const ware = [requisite('briefkasten', { farbe: 0xd8323c, pfosten: false, nummer: 1 }), requisite('gartenzwerg'), H.mesh(new THREE.BoxGeometry(0.12, 0.8, 0.03), H.mat(0xfbf6ec))]; { const s = new THREE.Shape(); s.moveTo(-0.055, 0); s.lineTo(0.055, 0); s.lineTo(0, 0.1); ware[2].add(H.mesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }).translate(0, 0.4, -0.015), H.mat(0xfbf6ec))); } ware.forEach((w) => o.scene.add(w)); ware[1].scale.setScalar(1.15);
  const tuerlicht = o.licht([TX, 1.9, TZ + 1.2], { k: 26, weite: 9, farbe: 0xffc27a }), hell = H.vorhang(0xffd9a0), lampe = o.licht([TX + 0.5, 2.4, TZ - 0.9], { k: 7, weite: 6, farbe: 0xffcf94 }); tuerlicht.userData.k = 0;
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const A = t < tA + 0.16, auf = weich(tA - 0.02, tA + 0.32, t), zu = weich(tC, tC + 0.34, t), z0 = 9.4, weg = 7.7 * weich(S.ab - 0.6, tK - 0.32, t, 1), zD = Math.min(z0 + 5.1 * (t - S.ab + 0.15), 17.55), geht = zD < 17.54;
    H8.tuer(auf * (1 - zu)); tuerlicht.intensity = 26 * auf * (1 - zu); 
    if (A) {
      cam.stelle([[S.ab, [TX + 1.75, 0.72, 6.9], [TX + 0.75, 1.0, 11.5], 46], [S.ab + 0.55, [TX + 1.35, 0.68, 8.3], [TX + 0.3, 1.15, 15], 46], [tK - 0.1, [TX + 0.55, 0.62, 13.2], [TX - 0.05, 1.25, 19], 48], [tA, [TX + 0.35, 0.72, 14.0], [TX - 0.02, 1.32, 19], 46], [tA + 0.2, [TX + 0.1, 0.9, 14.9], [TX, 1.4, 19], 44]], t, { wackeln: geht ? 0.012 : 0.003 });
      dale.g.position.set(TX + 0.18, zD > 16.2 ? 0.34 : 0.05, zD); const rk = weich(tK - 0.5, tK - 0.36, t) * (1 - weich(tK - 0.2, tK - 0.1, t)), kl = Math.max(weich(tK - 0.14, tK, t) * (1 - weich(tK + 0.18, tK + 0.3, t)), weich(tL + 0.16, tL + 0.28, t) * (1 - weich(tL + 0.42, tL + 0.56, t)));
      dale.zeige({ haltung: geht ? 'geht' : 'steht', hinten: true, laufphase: zD / 0.96, richtung: 0.12, hand: geht ? { l: [-0.42, 0.62] } : { l: [-0.42, 0.62], ...(kl > 0.05 ? { r: { ziel: new V(TX - 0.72, 1.46, 19.45), form: 'finger' } } : rk > 0.05 ? { r: [0.05, 1.05] } : {}) }, versatz: [0, 0.02 * Math.abs(Math.sin((zD / 0.96) * 6.28))] }, cam, t);
      const h = dale.hand('l'); koffer.position.set(h.x, h.y - 0.56, h.z - 0.03); koffer.stelle({ offen: 0 }); koffer.rotation.set(0.06 * Math.sin(zD * 6.5), 0.45, 0); koffer.visible = true; ware.forEach((w) => (w.visible = false)); er.zeige({ sichtbar: false }, cam, t); daleB.zeige({ sichtbar: false }, cam, t);
    } else {
      const B = t < tZ, C = t >= tZ && t < tN - 0.02, D = t >= tN - 0.02;
      if (B) cam.stelle([[tA, [TX - 0.1, 1.55, 13.7], [TX - 0.1, 1.22, 19], 45], [t2, [TX - 0.15, 1.5, 13.9], [TX - 0.1, 1.2, 19], 44], [tF - 0.05, [TX - 0.3, 1.48, 14.1], [TX - 0.1, 1.2, 19], 43], [tF + 0.45, [TX - 0.2, 1.5, 14.9], [TX + 0.0, 1.32, 19], 40], [tZ, [TX - 0.15, 1.5, 15.2], [TX + 0.02, 1.35, 19], 39]], t);
      else if (C) cam.stelle([[tZ, [TX + 0.55, 1.62, 17.9], [TX + 2.6, 1.3, 14], 44], [tZ + 0.2, [TX + 0.3, 1.55, 16.6], [TX - 0.35, 0.8, 9.0], 42], [tN, [TX + 0.05, 0.95, 12.7], [TX - 0.22, 0.5, 9.0], 38]], t);
      else cam.stelle([[tN - 0.02, [TX + 0.05, 1.35, 14.3], [TX - 0.06, 1.3, 19], 42], [tN + 0.2, [TX + 0.02, 1.35, 14.7], [TX - 0.06, 1.33, 19], 40], [S.bis, [TX + 0.0, 1.36, 14.9], [TX - 0.08, 1.34, 19], 40]], t);
      const zw = Math.round(1), tr = tW.findIndex((q, i) => t >= q && (i === 2 || t < tW[i + 1])), i = B ? tr : -1; koffer.position.set(TX - 1.02, 0.34, 17.4); koffer.rotation.set(0, Math.PI - 0.5, 0); koffer.stelle({ offen: t > tA + 0.4 && !D ? 1 : 0 }); koffer.visible = !C;
      // der Ruhige: unbewegt, Tasse; dann zeigt nur der Finger an Dale vorbei
      const zeigt = weich(tF + 0.18, tF + 0.42, t) * (D ? 0 : 1); er.g.position.set(TX + 0.42, 0.34, 19.15); er.zeige({ haltung: 'steht', richtung: -0.35, gesicht: 'gleichgueltig', haelt: { l: 'tasse' }, hand: { l: [-0.12, 1.02], ...(zeigt > 0.05 ? { r: H.misch2([0.25, 0.7], [0.52, 1.24], zeigt) } : {}) }, handform: { r: zeigt > 0.3 ? 'finger' : 'faust' }, blick: zeigt > 0.5 ? [0.3, 0] : [0.2 , 0.1], blinzeln: t > t2 + 0.5, sprechen: t > tF ? H.redet(plan, t, tF, tZ + 0.7) * 0.6 : 0, sichtbar: zu < 0.35 }, cam, t);
      // Dale bietet nacheinander an
      const F = VERKAEUFER, hub = i >= 0 ? feder(an(tW[i] - 0.12, tW[i] + 0.22, t)) : 0, stolz = D ? weich(tN, tN + 0.16, t) : 0, dreh = weich(tF + 0.3, tF + 0.5, t) * (B ? 1 : 0); dale.zeige({ sichtbar: false }, cam, t); daleB.g.position.set(TX - 0.6, 0.34, 18.1);
      daleB.zeige({ haltung: D ? (stolz > 0.4 ? 'inhueften' : 'steht') : 'steht', richtung: D ? -0.45 : -0.55, brille: D ? 'auf' : 'hoch', gesicht: D ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : dreh > 0.4 ? { augen: 'offen', brauen: 'hoch', mund: 'o' } : ['freude', 'frech', 'unschuld'][Math.max(0, i)], hand: D ? undefined : { l: H.misch2([-0.36, 0.72], [-0.44, 1.1], i >= 0 ? hub * (1 - dreh) : 0), r: [0.3, 0.72] }, sprechen: D ? H.redet(plan, t, tN, tC + 0.1) : 0, neigung: D ? 0.1 * stolz * (t < tC ? 1 : 0) : -0.08 * hub, stoss: D ? 0.55 * stolz * Math.exp(-(t - tN) * 2) : 0.3 * (1 - hub), kopfneig: D ? 0.07 : 0, schweiss: 0 }, cam, t);
      const h = daleB.hand('l'); ware.forEach((w, j) => { w.visible = B && j === i && dreh < 0.5; w.position.set(h.x + 0.06, h.y + (j === 2 ? 0.1 : 0.02) - 0.3 * (1 - hub), h.z - 0.14); w.rotation.set(0, j === 2 ? 0.2 : Math.PI + 0.35, j === 2 ? 0.12 : 0); });
    }
    L.a.zeige({ licht: t > tF ? 0.7 : 0 }, t); kombi.zeige({ licht: 0 }, t); hell.zeige(weich(tA + 0.02, tA + 0.16, t) * (1 - weich(tA + 0.16, tA + 0.42, t)) * 0.95, cam);
    o.fokus = new V(TX, 0, A ? Math.min(16, zD + 1) : 15); o.zeige(t, cam);
  } };
} });

// ---------- 13: 90, der Nobelpreis als Untersetzer ----------
const notizbuch = (plan) => ({ id: 'notizbuch', ab: plan.an('The guy writes') - 0.08, rein: { art: 'schnitt' }, bau(R, plan, S) {
  const o = buero(R, { art: 'arbeitszimmer' }), cam = new Kamera(), K = o.kameras, tS = plan.an('writes') - 0.05, tSe = plan.ende('down') + 0.12, tM = plan.an('He can', 2) - 0.02, tN = plan.an('Nobel') - 0.05, er = new Figur(RUHIGER, { licht: { ton: '#ffe6c4', seite: 1, rand: '#ffc27a', stufe: { sat: o.look?.sat ?? 1.2, con: o.look?.con ?? 1.06, lift: o.look?.lift ?? [0, 0, 0.02] } }, schatten: false, bodenschatten: false }); o.scene.add(er.g); er.g.position.set(0, 0, 0);
  const mz = K.medaille[1], glanz = effekt.glanz({ ort: [mz[0] - 0.06, mz[1] + 0.01, mz[2] + 0.07], t0: plan.an('Nobel') + 0.02, dauer: 0.6, groesse: 0.06 }), ich = new H.IchHaende({ licht: { ton: '#ffe6c4', seite: 1 }, dick: 0.06 }); o.scene.add(ich.g); o.scene.add(glanz.g);
  return { scene: o.scene, look: o.look, cam, zeige(t) {
    const m = (a, d = [0, 0, 0], e = [0, 0, 0], f = 0) => [a[0].map((v, i) => v + d[i]), a[1].map((v, i) => v + e[i]), a[2] + f], ts = plan.ende('physics') - 0.35;
    cam.stelle([[S.ab, ...m(K.buch, [0, 0.03, 0.05])], [tSe, ...m(K.buch, [-0.02, -0.06, -0.12])], [tM + 0.35, ...m(K.nah, [0, 0.05, 0.1])], [tM + 0.75, ...m(K.nah, [0.05, 0.08, 0.5], [0, 0.06, 0])], [tN - 0.06, ...m(K.medaille, [-0.02, 0.14, -0.02], [0, 0.0, 0.01], 0)], [tN + 0.4, ...m(K.medaille, [-0.02, 0.12, -0.03], [0, 0.01, 0.01], 0)], [S.bis, ...m(K.medaille, [-0.05, -0.02, -0.04], [0, 0.03, 0])]], t, { wackeln: 0.002 });
    const nipp = weich(tM + 0.5, tM + 0.75, t) * (1 - weich(tM + 0.95, tM + 1.15, t)), TO = [0.07 - 0.02 * nipp, 1.12 + 0.06 * nipp, 0.42]; const hoch = 1 - weich(tN + 0.42, tN + 0.74, t), us = an(tS, tSe, t); ich.zeige(t < tSe + 0.35 ? { r: { ziel: [-0.02 + 0.42 * us + 0.05 * Math.sin(us * 40), 0.02 - 0.1 * us + 0.05 * Math.cos(us * 40) - 1.5 * weich(tSe + 0.05, tSe + 0.35, t) - 0.7 * (1 - weich(S.ab + 0.1, tS, t))], haelt: { was: 'stift', gross: 1.0 }, von: [1.1, -1.3] } } : {}, cam, t); o.zeige(t, cam, { lampe: t < S.ab + 0.12 ? 0 : 1, notiz: an(tS, tSe, t), tasseHoch: hoch, tasseOrt: TO });
    er.zeige({ haltung: 'schreibt', hand: hoch > 0.6 ? { r: new V(TO[0] + 0.062, TO[1] - 0.004, TO[2]) } : undefined, sitzhoehe: 0.5, richtung: t > tM ? 0 : 0.1, gesicht: t > tM ? 'zufrieden' : 'gleichgueltig', blick: [0, t < tM ? 0.9 : 0.2] }, cam, t); glanz.zeige(t, cam);
  } };
} });

export const teil4 = (plan) => [klingel(plan), notizbuch(plan)];
