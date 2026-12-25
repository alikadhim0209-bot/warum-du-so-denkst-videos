// figur.js – prozedurale Figur mit ECHTEM SKELETT (THREE.Bone-Hierarchie).
// Koerperteile haengen fest an ihren Knochen (Segment-Figur, kein Verziehen).
// Koordinaten: Figur schaut nach +Z, oben = +Y, LINKS der Figur = +X.
// Hierarchie:
//   becken -> wirbel -> brust -> hals -> kopf
//                       brust -> schulter_L/R -> oberarm -> unterarm -> hand -> finger (4x2 Glieder) + daumen (2)
//   becken -> oberschenkel_L/R -> unterschenkel -> fuss -> zehen
// Gelenkgrenzen (Grad) in echter Richtung; setze() klemmt jede Drehung darauf.
import * as THREE from 'three';
import { grad, klemme } from './zeit.js';

// Masse in Metern (Figur ca. 1,76 m)
export const MASSE = {
  beckenHoehe: 1.0,
  hueftAbstand: 0.095, hueftTiefe: -0.035,
  oberschenkel: 0.45, unterschenkel: 0.44, knoechel: 0.075,
  ballVor: 0.12, ferseHinten: 0.045, zehenLaenge: 0.065, fussBreite: 0.095,
  wirbel: 0.10, brust: 0.22, hals: 0.22, kopf: 0.09,
  schulterVersatz: [0.035, 0.19, 0], schulterBreite: 0.15,
  oberarm: 0.29, unterarm: 0.255, hand: 0.085,
};

// Gelenkgrenzen fuer die LINKE Seite bzw. die Mitte (Grad).
// Vorzeichen: Gliedmassen zeigen nach -Y -> x negativ = nach vorn.
// Wirbel/Hals/Kopf zeigen nach +Y -> x positiv = nach vorn beugen / nicken.
const GRENZEN = {
  becken: { x: [-30, 30], y: [-180, 180], z: [-20, 20] },
  wirbel: { x: [-25, 50], y: [-35, 35], z: [-25, 25] },
  brust: { x: [-20, 40], y: [-35, 35], z: [-25, 25] },
  hals: { x: [-45, 45], y: [-60, 60], z: [-30, 30] },
  kopf: { x: [-25, 30], y: [-30, 30], z: [-20, 20] },
  schulter: { x: [-15, 15], y: [-20, 20], z: [-10, 30] },
  oberarm: { x: [-170, 60], y: [-90, 90], z: [-20, 170] },
  unterarm: { x: [-150, 0], y: [-80, 80], z: [0, 0] }, // Ellbogen beugt nur nach vorn
  hand: { x: [-70, 70], y: [-25, 25], z: [-30, 20] },
  finger1: { x: [-10, 10], y: [0, 0], z: [-90, 10] }, // Beugen zur Handflaeche (links = -Z)
  finger2: { x: [0, 0], y: [0, 0], z: [-100, 0] },
  daumen1: { x: [-40, 20], y: [-30, 30], z: [-50, 10] },
  daumen2: { x: [0, 0], y: [0, 0], z: [-80, 0] },
  oberschenkel: { x: [-125, 30], y: [-40, 40], z: [-25, 45] },
  unterschenkel: { x: [0, 150], y: [-5, 5], z: [-3, 3] }, // Knie beugt nur nach hinten
  fuss: { x: [-25, 45], y: [-20, 20], z: [-20, 20] },
  zehen: { x: [-60, 20], y: [0, 0], z: [0, 0] },
};

function grenzeFuer(name) {
  // name z. B. 'oberarm_R' / 'finger2_L_1'
  const teile = name.split('_');
  const basis = teile[0];
  const seite = teile[1];
  const g = GRENZEN[basis];
  if (!g) return null;
  if (seite !== 'R') return g;
  // Spiegeln fuer rechts: y und z kehren um
  const sp = ([a, b]) => [-b, -a];
  return { x: g.x, y: sp(g.y), z: sp(g.z) };
}

const MAT = (farbe, rau = 0.75) => new THREE.MeshStandardMaterial({ color: farbe, roughness: rau });

/**
 * erstelleFigur({ farben }) -> figur
 * farben: { haut, hemd, hose, schuh, haar, augen }
 */
export function erstelleFigur(opt = {}) {
  const f = {
    haut: 0xe2ad86, hemd: 0x2f6fd6, hose: 0x2c3448, schuh: 0x3b2a20, haar: 0x2a1c12, augen: 0x3b2a1a,
    ...(opt.farben ?? {}),
  };
  const m = {
    haut: MAT(f.haut, 0.6), hemd: MAT(f.hemd), hose: MAT(f.hose), schuh: MAT(f.schuh, 0.5),
    sohle: MAT(0x1b1b1b, 0.9), haar: MAT(f.haar, 0.9), weiss: MAT(0xf7f7f2, 0.3),
    iris: MAT(f.augen, 0.3), pupille: MAT(0x050505, 0.2), mund: MAT(0x5a1d1d, 0.6), lippe: MAT(0xb86a5a, 0.6),
    braue: MAT(f.haar, 0.9),
  };
  const M = MASSE;
  const wurzel = new THREE.Group();
  wurzel.name = 'figur';
  const knochen = {};
  const bones = [];

  const kn = (name, eltern, pos) => {
    const b = new THREE.Bone();
    b.name = name;
    b.position.set(...pos);
    (eltern ?? wurzel).add(b);
    knochen[name] = b;
    bones.push(b);
    return b;
  };
  const teil = (bone, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.scale.set(...scale);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    bone.add(mesh);
    return mesh;
  };
  // Kapsel entlang -Y vom Gelenk aus
  const glied = (bone, laenge, r, mat, r2 = r) => {
    const g = new THREE.CapsuleGeometry((r + r2) / 2, Math.max(0.001, laenge - (r + r2) / 2), 6, 14);
    return teil(bone, g, mat, [0, -laenge / 2, 0], [0, 0, 0], [r / ((r + r2) / 2), 1, r / ((r + r2) / 2)]);
  };

  // ---------- Rumpf ----------
  const becken = kn('becken', null, [0, M.beckenHoehe, 0]);
  teil(becken, new THREE.CapsuleGeometry(0.13, 0.08, 6, 16), m.hose, [0, -0.02, 0], [0, 0, Math.PI / 2], [1, 1, 0.72]);
  teil(becken, new THREE.CylinderGeometry(0.155, 0.155, 0.035, 20), MAT(0x1e1e1e, 0.5), [0, 0.06, 0], [0, 0, 0], [1, 1, 0.68]); // Guertel
  const wirbel = kn('wirbel', becken, [0, 0.06, 0]);
  teil(wirbel, new THREE.CapsuleGeometry(0.135, 0.1, 6, 16), m.hemd, [0, 0.08, 0], [0, 0, 0], [1, 1, 0.68]);
  const brust = kn('brust', wirbel, [0, M.wirbel + 0.02, 0]);
  teil(brust, new THREE.CapsuleGeometry(0.15, 0.13, 6, 16), m.hemd, [0, 0.1, 0], [0, 0, 0], [1.08, 1, 0.66]);
  const hals = kn('hals', brust, [0, M.brust + 0.03, 0]);
  teil(hals, new THREE.CylinderGeometry(0.045, 0.05, 0.11, 12), m.haut, [0, 0.04, 0]);
  const kopf = kn('kopf', hals, [0, M.kopf, 0]);

  // ---------- Kopf und Gesicht ----------
  const KZ = 0.1; // Kopfmitte ueber dem Kopfgelenk
  teil(kopf, new THREE.SphereGeometry(0.11, 32, 24), m.haut, [0, KZ, 0.005], [0, 0, 0], [0.92, 1.08, 1.0]);
  // Haar: obere Kappe + Hinterkopf
  teil(kopf, new THREE.SphereGeometry(0.117, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.35), m.haar, [0, KZ + 0.004, 0.003], [-0.15, 0, 0], [0.93, 1.08, 1.0]);
  teil(kopf, new THREE.SphereGeometry(0.116, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.39), m.haar, [0, KZ, 0.0], [-1.373, 0, 0], [0.93, 1.0, 1.06]);
  // Ohren
  for (const s of [1, -1]) teil(kopf, new THREE.SphereGeometry(0.026, 12, 10), m.haut, [s * 0.104, KZ - 0.008, -0.005], [0, 0, 0], [0.45, 1.05, 0.75]);
  // Nase
  teil(kopf, new THREE.SphereGeometry(0.016, 14, 10), m.haut, [0, KZ - 0.01, 0.107], [0.3, 0, 0], [0.75, 1.1, 1.0]);
  // Augen mit Lidern (Lid = hautfarbene Kugel, die zum Blinzeln ueber das Auge faehrt)
  const gesicht = { lider: [], pupillen: [], augen: [] };
  const AR = 0.019;
  for (const s of [1, -1]) {
    const auge = new THREE.Group();
    auge.position.set(s * 0.04, KZ + 0.018, 0.097);
    kopf.add(auge);
    const weiss = new THREE.Mesh(new THREE.SphereGeometry(AR, 20, 14), m.weiss);
    auge.add(weiss);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(AR * 0.55, 16, 12), m.iris);
    iris.position.z = AR * 0.82;
    iris.scale.z = 0.4;
    auge.add(iris);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(AR * 0.28, 12, 8), m.pupille);
    pup.position.z = AR * 0.95;
    pup.scale.z = 0.4;
    auge.add(pup);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(AR * 1.1, 20, 14), m.haut);
    auge.add(lid);
    const braue = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.006, 0.01), m.braue);
    braue.position.set(0, AR + 0.014, 0.008);
    braue.rotation.z = s * -0.12;
    auge.add(braue);
    gesicht.augen.push(auge);
    gesicht.lider.push(lid);
    gesicht.pupillen.push({ iris, pup });
  }
  // Mund: dunkle Oeffnung + Oberlippe/Unterlippe
  const mund = new THREE.Group();
  mund.position.set(0, KZ - 0.052, 0.106);
  kopf.add(mund);
  const mundInnen = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 10), m.mund);
  mundInnen.scale.set(1, 0.12, 0.35);
  mund.add(mundInnen);
  const oberlippe = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, 0.036, 4, 8), m.lippe);
  oberlippe.rotation.z = Math.PI / 2;
  const unterlippe = oberlippe.clone();
  mund.add(oberlippe, unterlippe);
  gesicht.mund = { gruppe: mund, innen: mundInnen, oberlippe, unterlippe };

  kopf.traverse((o) => { if (o.isMesh) o.receiveShadow = false; });

  // ---------- Arme und Haende ----------
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const schulter = kn(`schulter_${S}`, brust, [s * M.schulterVersatz[0], M.schulterVersatz[1], 0]);
    teil(schulter, new THREE.SphereGeometry(0.065, 16, 12), m.hemd, [s * 0.11, 0, 0]);
    const oberarm = kn(`oberarm_${S}`, schulter, [s * M.schulterBreite, 0, 0]);
    glied(oberarm, M.oberarm * 0.55, 0.056, m.hemd, 0.05); // Aermel
    teil(oberarm, new THREE.CapsuleGeometry(0.041, M.oberarm * 0.55, 6, 12), m.haut, [0, -M.oberarm * 0.62, 0]);
    const unterarm = kn(`unterarm_${S}`, oberarm, [0, -M.oberarm, 0]);
    teil(unterarm, new THREE.SphereGeometry(0.043, 12, 10), m.haut); // Ellbogen
    glied(unterarm, M.unterarm, 0.04, m.haut, 0.032);
    const hand = kn(`hand_${S}`, unterarm, [0, -M.unterarm, 0]);
    // Handflaeche: duenn in X (Handflaeche zeigt zum Koerper), breit in Z
    teil(hand, new THREE.CapsuleGeometry(0.014, M.hand * 0.55, 4, 10), m.haut, [0, -M.hand * 0.42, 0], [0, 0, 0], [0.95, 1, 2.3]);
    teil(hand, new THREE.SphereGeometry(0.03, 12, 10), m.haut, [0, -0.012, 0], [0, 0, 0], [0.55, 0.8, 1.25]);
    const fingerZ = [0.027, 0.009, -0.009, -0.027];
    const fingerL = [[0.04, 0.03], [0.045, 0.033], [0.042, 0.031], [0.033, 0.025]];
    fingerZ.forEach((z, i) => {
      const g1 = kn(`finger1_${S}_${i}`, hand, [0, -M.hand * 0.78, z]);
      glied(g1, fingerL[i][0], 0.0095, m.haut, 0.009);
      const g2 = kn(`finger2_${S}_${i}`, g1, [0, -fingerL[i][0], 0]);
      glied(g2, fingerL[i][1], 0.009, m.haut, 0.0075);
    });
    const d1 = kn(`daumen1_${S}`, hand, [-s * 0.004, -0.025, 0.038]);
    d1.rotation.set(grad(-25), 0, 0);
    glied(d1, 0.04, 0.011, m.haut, 0.01);
    const d2 = kn(`daumen2_${S}`, d1, [0, -0.04, 0]);
    glied(d2, 0.03, 0.0098, m.haut, 0.008);
  }

  // ---------- Beine und Fuesse ----------
  for (const [S, s] of [['L', 1], ['R', -1]]) {
    const ob = kn(`oberschenkel_${S}`, becken, [s * M.hueftAbstand, M.hueftTiefe, 0]);
    glied(ob, M.oberschenkel, 0.075, m.hose, 0.058);
    const us = kn(`unterschenkel_${S}`, ob, [0, -M.oberschenkel, 0]);
    teil(us, new THREE.SphereGeometry(0.058, 12, 10), m.hose); // Knie
    glied(us, M.unterschenkel, 0.055, m.hose, 0.043);
    const fu = kn(`fuss_${S}`, us, [0, -M.unterschenkel, 0]);
    // Schuh: Ferse bis Ballen, Sohle unten bei y = -knoechel
    const schuhL = M.ballVor + M.ferseHinten;
    teil(fu, new THREE.CapsuleGeometry(0.042, schuhL - 0.08, 6, 16), m.schuh, [0, -M.knoechel + 0.044, (M.ballVor - M.ferseHinten) / 2], [Math.PI / 2, 0, 0], [1.12, 1, 0.9]);
    teil(fu, new THREE.BoxGeometry(M.fussBreite - 0.004, 0.014, schuhL - 0.01), m.sohle, [0, -M.knoechel + 0.007, (M.ballVor - M.ferseHinten) / 2]);
    teil(fu, new THREE.CylinderGeometry(0.05, 0.055, 0.06, 14), m.hose, [0, 0.0, 0]); // Hosensaum/Knoechel
    // Zehen-Knochen am Ballen, auf Sohlenhoehe
    const ze = kn(`zehen_${S}`, fu, [0, -M.knoechel, M.ballVor]);
    teil(ze, new THREE.SphereGeometry(0.047, 18, 12), m.schuh, [0, 0.033, 0.022], [0, 0, 0], [1, 0.62, 1.35]); // Schuhspitze
    teil(ze, new THREE.BoxGeometry(M.fussBreite - 0.006, 0.014, M.zehenLaenge), m.sohle, [0, 0.007, M.zehenLaenge / 2 - 0.01]);
  }

  const skelett = new THREE.Skeleton(bones);

  const figur = {
    wurzel, knochen, skelett, gesicht, masse: M,
    /** Gelenk setzen in Grad {x,y,z}; fehlende Achsen = 0. Wird auf echte Grenzen geklemmt. */
    setze(name, w = {}) {
      const b = knochen[name];
      if (!b) throw new Error('Knochen fehlt: ' + name);
      const g = grenzeFuer(name);
      const x = w.x ?? 0, y = w.y ?? 0, z = w.z ?? 0;
      const k = (v, r) => (r ? klemme(v, r[0], r[1]) : v);
      b.rotation.set(grad(k(x, g?.x)), grad(k(y, g?.y)), grad(k(z, g?.z)));
    },
    grenze: grenzeFuer,
    /** Grundhaltung: Arme leicht vom Koerper, Finger locker gekruemmt. */
    grundhaltung() {
      for (const b of bones) b.rotation.set(0, 0, 0);
      knochen['daumen1_L'].rotation.set(grad(-25), 0, 0);
      knochen['daumen1_R'].rotation.set(grad(-25), 0, 0);
      for (const [S, s] of [['L', 1], ['R', -1]]) {
        this.setze(`oberarm_${S}`, { z: s * 5 });
        this.setze(`unterarm_${S}`, { x: -8 });
        this.greifen(S, 0.15);
      }
    },
    /** Finger kruemmen: 0 = offen, 1 = Faust. */
    greifen(S, staerke) {
      const s = S === 'L' ? 1 : -1;
      for (let i = 0; i < 4; i++) {
        this.setze(`finger1_${S}_${i}`, { z: -s * 85 * staerke });
        this.setze(`finger2_${S}_${i}`, { z: -s * 95 * staerke });
      }
      const d1 = knochen[`daumen1_${S}`];
      d1.rotation.set(grad(-25 + 10 * staerke), 0, grad(-s * (12 + 30 * staerke)));
      this.setze(`daumen2_${S}`, { z: -s * 60 * staerke });
    },
    /** Augenlider: 0 = offen, 1 = zu. */
    setzeLider(zu) {
      zu = klemme(zu);
      for (const lid of gesicht.lider) {
        const sy = 0.22 + 0.78 * zu; // offen: schmales Oberlid
        lid.scale.set(1, sy, 1);
        lid.position.y = AR * 1.1 * (1 - sy) * 0.92;
      }
    },
    /** Mund: 0 = zu (Linie), 1 = weit offen. */
    setzeMund(offen) {
      offen = klemme(offen);
      const h = 0.004 + 0.016 * offen;
      gesicht.mund.innen.scale.set(1 - 0.15 * offen, 0.12 + 0.7 * offen, 0.35);
      gesicht.mund.oberlippe.position.y = h * 0.55;
      gesicht.mund.unterlippe.position.y = -h * 0.75;
    },
    /** Blick (Pupillen) in Grad: links/rechts (+ = nach links der Figur), hoch/runter (+ = hoch). */
    setzeBlick(seitwaerts = 0, hoch = 0) {
      for (const a of gesicht.augen) a.rotation.set(grad(-klemme(hoch, -25, 25)), grad(klemme(seitwaerts, -35, 35)), 0);
    },
    /** Debug: Skelett sichtbar machen. */
    skelettHelfer() {
      return new THREE.SkeletonHelper(becken);
    },
  };
  figur.grundhaltung();
  figur.setzeLider(0);
  figur.setzeMund(0);
  return figur;
}
