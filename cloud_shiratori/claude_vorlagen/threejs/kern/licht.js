// licht.js – Licht-Presets mit sichtbarer Quelle (A4: jedes Licht hat eine Quelle).
// sonne / mond: gerichtetes Licht + Scheibe am Himmel + Himmelslicht.
// lampe: Punktlicht + sichtbare Birne mit Schirm (an Decke oder auf Fuss).
import * as THREE from 'three';

function gerichtet(szene, o) {
  const richtung = new THREE.Vector3(...o.richtung).normalize(); // zeigt ZUR Quelle
  const licht = new THREE.DirectionalLight(o.farbe, o.staerke);
  licht.castShadow = true;
  const g = o.schattenGroesse ?? 2048;
  licht.shadow.mapSize.set(g, g);
  const r = o.schattenBereich ?? 8;
  Object.assign(licht.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 120 });
  licht.shadow.bias = -0.0004;
  licht.shadow.normalBias = 0.02;
  licht.shadow.radius = 3;
  szene.add(licht);
  szene.add(licht.target);

  // sichtbare Scheibe weit weg in Lichtrichtung
  const scheibe = new THREE.Mesh(
    new THREE.SphereGeometry(o.scheibeRadius, 32, 16),
    new THREE.MeshBasicMaterial({ color: o.scheibeFarbe, fog: false, toneMapped: false })
  );
  scheibe.castShadow = false;
  szene.add(scheibe);

  const himmel = new THREE.HemisphereLight(o.himmelFarbe, o.bodenFarbe, o.umgebung);
  szene.add(himmel);

  const api = {
    licht, scheibe, himmel, richtung,
    /** Schattenkamera und Scheibe auf einen Punkt (z. B. Figur/Kamera) zentrieren. */
    folge(punkt, kameraPos = punkt) {
      const p = punkt.clone ? punkt.clone() : new THREE.Vector3(...punkt);
      licht.target.position.copy(p);
      licht.position.copy(p).addScaledVector(richtung, 40);
      licht.target.updateMatrixWorld();
      const k = kameraPos.clone ? kameraPos : new THREE.Vector3(...kameraPos);
      scheibe.position.copy(k).addScaledVector(richtung, o.scheibeAbstand);
    },
  };
  api.folge(new THREE.Vector3(0, 0, 0));
  return api;
}

/** Sonne (Tag). richtung = Vektor vom Boden zur Sonne. */
export function sonne(szene, opt = {}) {
  return gerichtet(szene, {
    richtung: opt.richtung ?? [-0.5, 0.8, 0.45],
    farbe: opt.farbe ?? 0xfff1dc,
    staerke: opt.staerke ?? 3.0,
    scheibeFarbe: 0xfff6d8,
    scheibeRadius: 18,
    scheibeAbstand: 600,
    himmelFarbe: opt.himmelFarbe ?? 0xbfdcff,
    bodenFarbe: opt.bodenFarbe ?? 0x6b5a3a,
    umgebung: opt.umgebung ?? 1.1,
    schattenGroesse: opt.schattenGroesse,
    schattenBereich: opt.schattenBereich,
  });
}

/** Mond (Nacht): kuehl, schwach, mit sichtbarer Mondscheibe. */
export function mond(szene, opt = {}) {
  return gerichtet(szene, {
    richtung: opt.richtung ?? [0.4, 0.7, -0.6],
    farbe: opt.farbe ?? 0xaac4ff,
    staerke: opt.staerke ?? 0.6,
    scheibeFarbe: 0xe8eeff,
    scheibeRadius: 10,
    scheibeAbstand: 600,
    himmelFarbe: opt.himmelFarbe ?? 0x1a2648,
    bodenFarbe: opt.bodenFarbe ?? 0x0a0a12,
    umgebung: opt.umgebung ?? 0.25,
    schattenGroesse: opt.schattenGroesse,
    schattenBereich: opt.schattenBereich,
  });
}

/**
 * Lampe mit sichtbarer Birne und Schirm.
 * art: 'decke' (haengt an Kabel von deckeHoehe) oder 'stehend' (Fuss + Stange).
 */
export function lampe(szene, opt = {}) {
  const pos = new THREE.Vector3(...(opt.position ?? [0, 2.4, 0]));
  const farbe = opt.farbe ?? 0xffd59a;
  const gruppe = new THREE.Group();
  gruppe.position.copy(pos);

  const birne = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: farbe, emissiveIntensity: 4 })
  );
  gruppe.add(birne);
  const schirm = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.2, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: opt.schirmFarbe ?? 0x333333, side: THREE.DoubleSide, roughness: 0.6 })
  );
  schirm.position.y = 0.06;
  gruppe.add(schirm);

  const schwarz = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });
  if ((opt.art ?? 'decke') === 'decke') {
    const laenge = Math.max(0.05, (opt.deckeHoehe ?? pos.y + 0.6) - pos.y - 0.16);
    const kabel = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, laenge, 6), schwarz);
    kabel.position.y = 0.16 + laenge / 2;
    gruppe.add(kabel);
  } else {
    const stange = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, pos.y, 8), schwarz);
    stange.position.y = -pos.y / 2;
    gruppe.add(stange);
    const fuss = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.03, 24), schwarz);
    fuss.position.y = -pos.y + 0.015;
    gruppe.add(fuss);
  }
  gruppe.traverse((o) => { if (o.isMesh && o !== birne) o.castShadow = true; });

  const licht = new THREE.PointLight(farbe, opt.staerke ?? 12, opt.reichweite ?? 12, 2);
  licht.castShadow = opt.schatten ?? true;
  licht.shadow.mapSize.set(1024, 1024);
  licht.shadow.bias = -0.002;
  licht.position.set(0, -0.02, 0);
  gruppe.add(licht);
  szene.add(gruppe);
  return { gruppe, licht, birne, schirm };
}
