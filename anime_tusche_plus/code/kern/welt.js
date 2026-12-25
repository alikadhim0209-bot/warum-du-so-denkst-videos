// welt.js – Boden, Himmel, Nebel und einfache Requisiten (alles per Code, A4).
// Requisiten sind vollstaendig (Baum: Stamm+Krone, Laterne: Fuss+Mast+Kopf+Birne)
// und bewegen sich lebendig ueber aktualisiere(t) (Wind, Wolken).
import * as THREE from 'three';
import { zufall, rauschen1d } from './zeit.js';

/** Boden mit prozeduraler Textur (gras | asphalt | erde | fliesen). Oberkante y = 0. */
export function boden(szene, { art = 'gras', groesse = 200, wiederholung = 60, seed = 3 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const r = zufall(seed);
  const basis = { gras: [86, 128, 62], asphalt: [70, 72, 76], erde: [120, 96, 66], fliesen: [180, 176, 168] }[art];
  g.fillStyle = `rgb(${basis})`;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const d = (r() - 0.5) * 40;
    g.fillStyle = `rgba(${basis[0] + d},${basis[1] + d},${basis[2] + d * 0.6},0.6)`;
    const s = art === 'gras' ? 2 + r() * 3 : 1 + r() * 2;
    g.fillRect(r() * 512, r() * 512, s * (art === 'gras' ? 0.6 : 1), s);
  }
  if (art === 'fliesen') {
    g.strokeStyle = 'rgba(90,90,90,0.8)';
    g.lineWidth = 4;
    for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(wiederholung, wiederholung);
  tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(groesse, groesse), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }));
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  szene.add(m);
  return m;
}

/** Himmel als Kuppel mit Farbverlauf + Nebel in Horizontfarbe. */
export function himmel(szene, { oben = 0x3d7fd6, horizont = 0xcfe6fb, nebel = true, nebelDichte = 0.012 } = {}) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { oben: { value: new THREE.Color(oben) }, horizont: { value: new THREE.Color(horizont) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `uniform vec3 oben; uniform vec3 horizont; varying vec3 vP;
      void main(){ float h = clamp(vP.y,0.0,1.0); gl_FragColor = vec4(mix(horizont, oben, pow(h,0.6)),1.0);
      #include <colorspace_fragment>
      }`,
  });
  const kuppel = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), mat);
  kuppel.renderOrder = -1;
  szene.add(kuppel);
  szene.background = new THREE.Color(horizont);
  if (nebel) szene.fog = new THREE.FogExp2(horizont, nebelDichte);
  return { kuppel, folge(kameraPos) { kuppel.position.copy(kameraPos); } };
}

/** Wolken, die langsam ziehen. */
export function wolken(szene, { anzahl = 8, hoehe = 60, seed = 5, geschwindigkeit = 1.5 } = {}) {
  const r = zufall(seed);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, fog: false, transparent: true, opacity: 0.95 });
  const liste = [];
  for (let i = 0; i < anzahl; i++) {
    const w = new THREE.Group();
    for (let j = 0; j < 5; j++) {
      const k = new THREE.Mesh(new THREE.SphereGeometry(4 + r() * 4, 12, 8), mat);
      k.position.set(j * 5 - 10, r() * 2, (r() - 0.5) * 4);
      k.scale.y = 0.55;
      w.add(k);
    }
    w.userData.start = new THREE.Vector3((r() - 0.5) * 300, hoehe + r() * 20, -80 - r() * 150);
    szene.add(w);
    liste.push(w);
  }
  return {
    liste,
    aktualisiere(t) { for (const w of liste) { w.position.copy(w.userData.start); w.position.x += t * geschwindigkeit; } },
  };
}

/** Baum: Stamm + Krone (mehrere Kugeln), Krone wiegt im Wind. */
export function baum(szene, { position = [0, 0, 0], hoehe = 4, seed = 1 } = {}) {
  const r = zufall(seed);
  const g = new THREE.Group();
  g.position.set(...position);
  const stammH = hoehe * 0.45;
  const stamm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12 * hoehe / 4, 0.18 * hoehe / 4, stammH, 10),
    new THREE.MeshStandardMaterial({ color: 0x5a3d26, roughness: 1 })
  );
  stamm.position.y = stammH / 2;
  g.add(stamm);
  const krone = new THREE.Group();
  krone.position.y = stammH;
  const gruen = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.27 + r() * 0.05, 0.45, 0.3), roughness: 0.9 });
  for (let i = 0; i < 6; i++) {
    const k = new THREE.Mesh(new THREE.IcosahedronGeometry(hoehe * (0.22 + r() * 0.1), 1), gruen);
    k.position.set((r() - 0.5) * hoehe * 0.4, hoehe * (0.15 + r() * 0.35), (r() - 0.5) * hoehe * 0.4);
    krone.add(k);
  }
  g.add(krone);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  szene.add(g);
  const phase = r() * 10;
  return {
    gruppe: g,
    aktualisiere(t, wind = 1) {
      krone.rotation.z = (rauschen1d(t * 0.6 + phase, seed) - 0.5) * 0.06 * wind;
      krone.rotation.x = (rauschen1d(t * 0.5 + phase + 7, seed) - 0.5) * 0.04 * wind;
    },
  };
}

/** Strassenlaterne: Fuss, Mast, Ausleger, Kopf mit Birne (optional leuchtend). */
export function laterne(szene, { position = [0, 0, 0], hoehe = 4, an = false } = {}) {
  const g = new THREE.Group();
  g.position.set(...position);
  const metall = new THREE.MeshStandardMaterial({ color: 0x2b2f33, metalness: 0.6, roughness: 0.5 });
  const fuss = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.3, 12), metall);
  fuss.position.y = 0.15;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, hoehe, 10), metall);
  mast.position.y = hoehe / 2;
  const kopf = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.25, 0.25, 8), metall);
  kopf.position.y = hoehe + 0.05;
  const birne = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 8),
    new THREE.MeshStandardMaterial({ color: 0xfff2cc, emissive: 0xffd98a, emissiveIntensity: an ? 4 : 0.2 })
  );
  birne.position.y = hoehe - 0.1;
  g.add(fuss, mast, kopf, birne);
  g.traverse((o) => { if (o.isMesh && o !== birne) { o.castShadow = true; o.receiveShadow = true; } });
  if (an) {
    const l = new THREE.PointLight(0xffd59a, 8, 10, 2);
    l.position.y = hoehe - 0.2;
    g.add(l);
  }
  szene.add(g);
  return { gruppe: g, birne };
}

/** Stein (unregelmaessig, liegt auf dem Boden). */
export function stein(szene, { position = [0, 0, 0], groesse = 0.4, seed = 2 } = {}) {
  const geo = new THREE.IcosahedronGeometry(groesse, 1);
  // Verformung aus der Position (nicht pro Eckpunkt zufaellig) -> keine Risse zwischen Dreiecken
  const h = (x, y, z, k) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed * 4.1 + k) * 43758.5453; return v - Math.floor(v); };
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = +p.getX(i).toFixed(4), y = +p.getY(i).toFixed(4), z = +p.getZ(i).toFixed(4);
    const f = 0.8 + h(x, y, z, 0) * 0.4;
    p.setXYZ(i, x * f, y * (0.55 + h(x, y, z, 1) * 0.15), z * f);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x8a8580, roughness: 1, flatShading: true }));
  m.position.set(position[0], position[1] + groesse * 0.25, position[2]);
  m.castShadow = m.receiveShadow = true;
  szene.add(m);
  return m;
}
