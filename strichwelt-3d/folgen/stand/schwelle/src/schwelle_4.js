// Einstellungen 11-13: Nebelabend an der letzten Tuer, "Ninety.", das Notizbuch und die Medaille
import { Kamera } from './folge.js';
import { vorstadt } from './orte_aussen.js';
import { nebel as nebelbank, scheine as effektScheine } from './aussen_wetter.js';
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
  const st = 'nebelabend', o = vorstadt(R, { stimmung: st, zaun: false, kreuzung: false }), P = o.punkte, H8 = P.haeuser[8], cam = new Kamera(44), li = licht(o, st), tK = plan.an('rings') + 0.02, tL = plan.an('last') + 0.1, tA = plan.ende('doorbell') - 0.12, t2 = plan.an('The quiet guy inside') - 0.06, tW = [plan.an('The quiet guy inside') + 0.16, plan.an('inside') + 0.1, plan.an('mailbox', 3)], tF = plan.an('He just') - 0.05, tZ = plan.an('that car') - 0.04, tN = plan.an('Ninety') - 0.1, tC = plan.ende('Ninety') - 0.02;
  P.tonnen.forEach((k) => k.zeige(false)); const kasten = P.briefkaesten[8]; kasten.zeige(false); kasten.pfosten.visible = false;
  const heil = H.briefkasten(o.W, { c: 0xf6f6f2, nummer: 26 }), sr = schraube(); heil.gruppe.position.set(TX + 1.7, 0.05, 8.75); heil.gruppe.rotation.y = Math.PI - 0.25; heil.gruppe.scale.setScalar(1.15); sr.scale.setScalar(1.35); sr.position.set(-0.06, 0.99, 0.0); sr.position.set(0, 0.8, 0.055); heil.gruppe.add(sr); o.scene.add(heil.gruppe);
  const kombi = new Fahrzeug('kombi', { schild: 'E=MC2' }); o.scene.add(kombi.g); kombi.g.position.set(TX - 5.6, 0.03, 10.2); kombi.g.rotation.y = Math.PI / 2; const L = limo(o, null, li, { zwerg: true }); L.g.position.set(TX - 0.9, 0.05, 7.4); L.g.rotation.y = -Math.PI / 2 + 0.34;
  const dale = new Figur(VERKAEUFER, { licht: li }), daleB = new Figur(BRILLE, { licht: { ...li, ton: '#f4e2e4' } }), er = new Figur(RUHIGER, { licht: { ...li, ton: '#ffe9d2' } }), koffer = requisite('koffer', { art: 'muster', farbe: 0xc9762f }); o.scene.add(dale.g, daleB.g, er.g, koffer); koffer.scale.setScalar(1.15);
  const ware = [requisite('briefkasten', { farbe: 0xd8323c, pfosten: false, nummer: 1 }), requisite('gartenzwerg'), H.mesh(new THREE.BoxGeometry(0.12, 0.8, 0.03), H.mat(0xfbf6ec))]; { const s = new THREE.Shape(); s.moveTo(-0.055, 0); s.lineTo(0.055, 0); s.lineTo(0, 0.1); ware[2].add(H.mesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }).translate(0, 0.4, -0.015), H.mat(0xfbf6ec))); } ware.forEach((w) => o.scene.add(w)); ware[1].scale.setScalar(1.15);
  const tuerlicht = o.licht([TX, 1.9, TZ + 1.2], { k: 9, weite: 7, farbe: 0xffc27a }), hell = H.vorhang(0xffd9a0), lampe = o.licht([TX + 0.5, 2.3, TZ - 1.9], { k: 3.2, weite: 6, farbe: 0xffcf94 }), zwl = o.licht([TX - 0.5, 1.15, 11.0], { k: 0, weite: 2.6, farbe: 0xffe2b8 }); tuerlicht.userData.k = 0;
  // echter Nebel: Tiefendunst und treibende Baenke in mehreren Lagen, dazu Scheine an Laterne, Scheinwerfern und Tuer
  const grau = new THREE.Color(0x6f8a9c), Z = H.rng(6); o.scene.fog = new THREE.Fog(0x4c6476, 5, 34);
  const BA = [[6.2, 1.0, 13, 2.6, 0.75], [8.6, 0.55, 11, 1.7, 0.8], [10.4, 0.6, 10, 1.6, 0.75], [11.9, 0.35, 9, 1.2, 0.7], [13.4, 0.55, 9, 1.3, 0.6], [15.2, 0.35, 8, 1.0, 0.6], [16.7, 0.32, 7, 0.9, 0.55], [3.0, 2.4, 22, 5.5, 0.7], [-6, 3.2, 40, 9, 0.8], [21.5, 5.2, 24, 4.2, 0.45]], bank = nebelbank(BA.map(([z, y, b, h, k], i) => [TX + (Z() - 0.5) * 4, y, z, b, h, k, (Z() - 0.5) * 0.12]), grau); bank.children.forEach((m, i) => { m.userData.x = m.position.x; m.userData.v = (i % 2 ? -1 : 1) * (0.25 + 0.3 * Z()); m.renderOrder = 9; }); o.scene.add(bank);
  const hof = effektScheine([[TX - 0.35, 0.72, 9.78, 1.0], [TX - 1.85, 0.72, 9.3, 1.0]], { farbe: 0xfff2d8, k: 0.8 }); o.scene.add(hof);
  const tG = plan.an('evening') + 0.12;
  return { scene: o.scene, look: { ...o.look, sat: (o.look.sat ?? 1.2) * 1.02 }, cam, zeige(t) {
    const A = t < tA + 0.16, A1 = t < tG, auf = weich(tA - 0.02, tA + 0.32, t), zu = weich(tC, tC + 0.34, t), zD = A1 ? 8.6 + 3.7 * (t - S.ab + 0.1) : Math.min(16.9 + 5.1 * (t - tG), 18.1), geht = zD < 18.09;
    const B = !A && t < tF, F1 = !A && t >= tF && t < tZ, C = !A && t >= tZ && t < tN - 0.02, D = t >= tN - 0.02;
    H8.tuer(auf * (1 - zu)); tuerlicht.intensity = 9 * auf * (1 - zu); zwl.intensity = C ? 3.2 : 0; bank.children.forEach((m) => { m.position.x = m.userData.x + m.userData.v * (t - S.ab - 3); }); bank.children[4].visible = !C && (!A1 || t < S.ab + 0.9); bank.children[2].visible = !C; hof.visible = A1 || C;
    if (A) {
      if (A1) cam.stelle([[S.ab, [TX + 1.1, 0.62, 14.6], [TX + 0.1, 1.15, 9], 42], [tG, [TX + 0.75, 0.72, 15.6], [TX + 0.12, 1.3, 10], 42]], t, { wackeln: 0.006 });
      else cam.stelle([[tG, [TX - 0.32, 1.0, 13.6], [TX - 0.24, 1.36, 19], 42], [tK, [TX - 0.3, 1.2, 14.7], [TX - 0.27, 1.45, 19], 42], [tA, [TX - 0.28, 1.26, 14.95], [TX - 0.24, 1.46, 19], 42], [tA + 0.2, [TX - 0.18, 1.3, 14.7], [TX - 0.08, 1.42, 19], 42]], t, { wackeln: geht ? 0.008 : 0.002 });
      dale.g.position.set(TX + 0.18 + (A1 ? 0.1 : 0), zD > 16.2 ? 0.34 : 0.05, zD); const rk = weich(tK - 0.3, tK - 0.22, t) * (1 - weich(tK - 0.16, tK - 0.08, t)), kl = Math.max(weich(tK - 0.14, tK, t) * (1 - weich(tK + 0.18, tK + 0.3, t)), weich(tL + 0.16, tL + 0.28, t) * (1 - weich(tL + 0.42, tL + 0.56, t)));
      if (A1) { daleB.g.position.copy(dale.g.position); dale.zeige({ sichtbar: false }, cam, t); daleB.zeige({ haltung: 'geht', richtung: 0.12, gier: 0.05, laufphase: zD / 0.96, hand: { l: [-0.42, 0.62] }, brille: 'auf', gesicht: { augen: 'halb', brauen: 'frech', mund: 'grinsen' }, versatz: [0, 0.03 * Math.abs(Math.sin((zD / 0.96) * 6.28))] }, cam, t); }
      else { daleB.zeige({ sichtbar: false }, cam, t); dale.zeige({ haltung: geht ? 'geht' : 'steht', hinten: true, laufphase: zD / 0.96, richtung: 0.12, hand: geht ? { l: [-0.42, 0.62] } : { l: [-0.42, 0.62], ...(kl > 0.05 ? { r: { ziel: new V(TX - 0.72, 1.46, 19.45), form: 'finger' } } : rk > 0.05 ? { r: [0.05, 1.05] } : {}) }, versatz: [0, 0.02 * Math.abs(Math.sin((zD / 0.96) * 6.28))] }, cam, t); }
      const h = (A1 ? daleB : dale).hand('l'); koffer.position.set(h.x, h.y - 0.56, h.z - (A1 ? 0.06 : 0.03)); koffer.stelle({ offen: 0 }); koffer.rotation.set(0.06 * Math.sin(zD * 6.5), A1 ? Math.PI + 0.35 : 0.45, 0); koffer.visible = true; ware.forEach((w) => (w.visible = false)); er.zeige({ sichtbar: false }, cam, t);
    } else {
      if (B) cam.stelle([[tA, [TX - 0.14, 1.5, 14.2], [TX - 0.12, 1.36, 19], 42], [tW[1] - 0.05, [TX - 0.16, 1.5, 14.6], [TX - 0.12, 1.4, 19], 41], [tW[2], [TX - 0.12, 1.55, 14.85], [TX - 0.12, 1.44, 19], 40], [tF, [TX - 0.06, 1.56, 15.05], [TX - 0.1, 1.48, 19], 40]], t, { schlag: 0.25 * stoss(t, tW[2], 0.25) });
      else if (F1) cam.stelle([[tF, [TX - 0.05, 1.58, 16.35], [TX + 0.26, 1.56, 19.1], 43], [tZ, [TX - 0.02, 1.6, 16.6], [TX + 0.22, 1.58, 19.1], 41]], t);
      else if (C) cam.stelle([[tZ, [TX + 0.75, 1.75, 16.6], [TX - 1.6, 0.8, 9.0], 40], [tZ + 0.22, [TX + 0.4, 1.3, 15.2], [TX - 1.0, 0.45, 9.0], 38], [tN, [TX + 0.0, 0.95, 13.6], [TX - 0.42, 0.36, 9.0], 36]], t);
      else cam.stelle([[tN - 0.02, [TX - 0.2, 1.5, 14.6], [TX - 0.42, 1.52, 18.4], 40], [tN + 0.16, [TX - 0.22, 1.52, 15.35], [TX - 0.42, 1.6, 18.4], 39], [S.bis, [TX - 0.24, 1.54, 15.6], [TX - 0.38, 1.6, 18.4], 39]], t, { schlag: 0.25 * stoss(t, tN + 0.12, 0.25) });
      const tr = tW.findIndex((q, i) => t >= q && (i === 2 || t < tW[i + 1])), i = B ? tr : -1; koffer.position.set(TX - 1.02, 0.34, 17.4); koffer.rotation.set(0, Math.PI - 0.5, 0); koffer.stelle({ offen: t > tA + 0.4 && !D ? 1 : 0 }); koffer.visible = !C;
      // der Ruhige: unbewegt, Tasse; schuettelt beim Briefkasten den Kopf, dann zeigt nur der Finger an Dale vorbei
      const zeigt = weich(tF + 0.28, tF + 0.5, t) * (D ? 0 : 1), nein = weich(tW[2] + 0.16, tW[2] + 0.26, t) * (1 - weich(tW[2] + 0.72, tW[2] + 0.84, t)); er.g.position.set(TX + 0.42, 0.34, 19.15); er.zeige({ haltung: 'steht', richtung: -0.35, gier: nein > 0.02 ? -0.3 + 0.75 * nein * Math.sin((t - tW[2]) * 19) : undefined, gesicht: 'gleichgueltig', haelt: { l: 'tasse' }, hand: { l: [-0.12, 1.02], ...(zeigt > 0.05 ? { r: H.misch2([0.25, 0.7], [0.52, 1.24], zeigt) } : {}) }, handform: { r: zeigt > 0.3 ? 'finger' : 'faust' }, blick: zeigt > 0.5 ? [0.45, 0] : [0.2 , 0.1], blinzeln: t > t2 + 0.5, sprechen: t > tF ? H.redet(plan, t, tF, tZ + 0.7) * 0.6 : 0, sichtbar: zu < 0.35 }, cam, t);
      // Dale bietet nacheinander an; das Letzte ist auf "mailbox" der Briefkasten
      const hub = i >= 0 ? feder(an(tW[i] - 0.12, tW[i] + 0.22, t)) : 0, stolz = D ? weich(tN, tN + 0.16, t) : 0, dreh = nein > 0.4 || t > tW[2] + 0.6 ? 1 : 0; dale.zeige({ sichtbar: false }, cam, t); daleB.g.position.set(TX - (D ? 0.6 : 0.56), 0.34, 18.1);
      daleB.zeige({ sichtbar: !F1 && !C, haltung: D ? (stolz > 0.4 ? 'inhueften' : 'steht') : 'steht', richtung: D ? -0.3 : -0.55, brille: D && t > tN + 0.04 ? 'auf' : 'hoch', gesicht: D ? { augen: 'halb', brauen: 'frech', mund: 'grinsen' } : dreh > 0.4 ? { augen: 'offen', brauen: 'traurig', mund: 'o' } : ['unschuld', 'frech', 'freude'][Math.max(0, i)], hand: D ? undefined : { l: H.misch2([-0.36, 0.72], i === 2 ? [-0.5, 0.84] : [-0.44, 1.06], i >= 0 ? hub : 0), r: [0.3, 0.72] }, sprechen: D ? H.redet(plan, t, tN, tC + 0.1) : 0, neigung: D ? 0.08 * stolz * (t < tC ? 1 : 0) : -0.08 * hub, stoss: D ? 0.55 * stolz * Math.exp(-(t - tN) * 2) : 0.3 * (1 - hub), kopfneig: D ? 0.06 : 0, schweiss: 0 }, cam, t);
      const h = B ? daleB.hand('l') : new V(); ware.forEach((w, j) => { w.visible = B && j === [2, 1, 0][i]; const q = j === 2 ? 0.1 : 0.02; w.position.set(h.x + 0.06, h.y + q - 0.3 * (1 - hub), h.z - 0.14); w.rotation.set(0, j === 2 ? 0.2 : Math.PI + 0.35, j === 2 ? 0.12 : 0); w.scale.setScalar(j === 0 ? 1.12 : j === 1 ? 1.0 : 1); });
    }
    L.a.zeige({ licht: A1 ? 1.2 : t > tF ? 0.9 : 0 }, t); kombi.zeige({ licht: 0 }, t); hell.zeige(weich(tA + 0.02, tA + 0.16, t) * (1 - weich(tA + 0.16, tA + 0.42, t)) * 0.95, cam);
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
