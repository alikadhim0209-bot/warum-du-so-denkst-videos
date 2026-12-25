// markenzeichen.js – Alis Markenzeichen „HORROR_STORIES“ + „22“ (Ali 13.12.2026, CLAUDE.md Teil B).
// Gehoert in jedes Horror-Video und jedes Video auf Dunkle.Akte / Eng.AliClips:
// unauffaellig als Teil der Welt (Shirt rechts auf der Brust, Bild/Rahmen an der Wand, Gegenstand),
// nie als Einblendung, nie auf Gesichtern. Alles fest an einem Objekt -> bewegt sich mit, rutscht nie.
// ACHTUNG (Ali 23.12.): Diese flache Fassung wirkt aufgeklebt. Fuer neue Videos nur als Notloesung; Machart je Traeger nach
// CLAUDE.md Teil B „Eingearbeitet statt aufgeklebt“ bauen (Relief, Stoffstruktur, Woelbung, eigenes Logo je Kanal).
import * as THREE from 'three';

// Standard = Horror-Kanäle; für andere Marken text/zahl als Option übergeben.
const TEXT = 'HORROR_STORIES';
const ZAHL = '22';
const cache = new Map();

/** Canvas-Textur des Zeichens. stil: 'druck' (Shirt-Druck, transparent), 'schild' (heller Grund), 'neon' (rot, leuchtend). */
export function markenTextur({ stil = 'druck', farbe = '#e8e2d6', grund = null, abgenutzt = 0.25, text = TEXT, zahl = ZAHL } = {}) {
  const key = [stil, farbe, grund, abgenutzt, text, zahl].join('|');
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  if (grund) { g.fillStyle = grund; g.fillRect(0, 0, 1024, 512); }
  const f = stil === 'neon' ? '#ff2a2a' : farbe;
  if (stil === 'neon') { g.shadowColor = '#ff0000'; g.shadowBlur = 28; }
  g.fillStyle = f;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '900 118px "Arial Black", Impact, sans-serif';
  g.fillText(text, 512, 175, 880);
  g.fillRect(222, 262, 580, 10); // feine Linie zwischen Name und Zahl
  g.font = '900 190px "Arial Black", Impact, sans-serif';
  g.fillText(zahl, 512, 392);
  g.shadowBlur = 0;
  // leichter Abrieb wie echter Druck (deterministisch, kein Math.random)
  if (abgenutzt > 0 && stil !== 'neon') {
    g.globalCompositeOperation = 'destination-out';
    let s = 22;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2600 * abgenutzt; i++) {
      g.globalAlpha = 0.25 + r() * 0.5;
      g.fillRect(r() * 1024, r() * 512, 1 + r() * 4, 1 + r() * 3);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  cache.set(key, tex);
  return tex;
}

/** Flaeche mit dem Zeichen (Breite in m, Seitenverhaeltnis 2:1). */
export function markenFlaeche(breite = 0.12, opt = {}) {
  const mat = new THREE.MeshStandardMaterial({
    map: markenTextur(opt), transparent: !opt.grund, alphaTest: opt.grund ? 0 : 0.05,
    roughness: 0.9, metalness: 0, depthWrite: !!opt.grund,
    polygonOffset: true, polygonOffsetFactor: -2,
    emissive: opt.stil === 'neon' ? new THREE.Color('#ff1a1a') : new THREE.Color(0),
    emissiveMap: opt.stil === 'neon' ? markenTextur(opt) : null,
    emissiveIntensity: opt.stil === 'neon' ? 1.6 : 0,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(breite, breite / 2), mat);
  m.name = 'markenzeichen';
  m.castShadow = false;
  m.receiveShadow = true;
  return m;
}

/**
 * Shirt-Druck rechts auf der Brust: an den Brust-Knochen/-Mesh haengen.
 * eltern: Object3D (Brustknochen oder Rumpf-Mesh), pos: lokale Lage auf der Oberflaeche (vor der Brust),
 * Blick der Figur = +Z (Kern-Konvention), „rechts“ der Figur = -X.
 */
export function aufShirt(eltern, { pos = new THREE.Vector3(-0.075, 0.15, 0.104), breite = 0.11, normale = new THREE.Vector3(0, 0, 1), ...opt } = {}) {
  const m = markenFlaeche(breite, opt);
  m.position.copy(pos);
  m.lookAt(pos.clone().add(normale));
  eltern.add(m);
  return m;
}

/** Gerahmtes Bild an der Wand (Rahmen + Passepartout + Zeichen). pos/blick in Weltkoordinaten. */
export function wandRahmen(szene, { pos, blick = new THREE.Vector3(0, 0, 1), breite = 0.45, rahmenFarbe = '#2a1c14', grund = '#d9d2c4', farbe = '#1b1b1b', stil = 'schild', text = TEXT, zahl = ZAHL } = {}) {
  const gruppe = new THREE.Group();
  const h = breite / 2;
  const rahmen = new THREE.Mesh(new THREE.BoxGeometry(breite + 0.06, h + 0.06, 0.03),
    new THREE.MeshStandardMaterial({ color: rahmenFarbe, roughness: 0.6 }));
  rahmen.castShadow = true; rahmen.receiveShadow = true;
  gruppe.add(rahmen);
  const bild = markenFlaeche(breite, { stil, grund, farbe, abgenutzt: 0.15, text, zahl });
  bild.position.z = 0.0155;
  gruppe.add(bild);
  // Glas: leichte Spiegelung
  const glas = new THREE.Mesh(new THREE.PlaneGeometry(breite, h),
    new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.06, roughness: 0.05, metalness: 0.4 }));
  glas.position.z = 0.017;
  gruppe.add(glas);
  gruppe.position.copy(pos);
  gruppe.lookAt(pos.clone().add(blick));
  gruppe.name = 'markenzeichen_rahmen';
  szene.add(gruppe);
  return gruppe;
}

/** Aufdruck/Aufkleber auf einem Gegenstand (Tasse, Kiste, Schild …): an das Objekt haengen. */
export function aufGegenstand(objekt, { pos, normale = new THREE.Vector3(0, 0, 1), breite = 0.08, ...opt } = {}) {
  const m = markenFlaeche(breite, { farbe: '#151515', ...opt });
  m.position.copy(pos);
  m.lookAt(pos.clone().add(normale));
  objekt.add(m);
  return m;
}
