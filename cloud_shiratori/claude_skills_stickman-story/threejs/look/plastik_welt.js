// plastik_welt.js – „3D-PLASTISCH“ fuer die ganze Welt (Ali 14.12., passend zu den Glanz-Sprites, Vinyl-/Spielzeug-Look)
// Zentral, kein Handbau je Objekt. Schalter im Render: Param  welt:plastisch  (z. B. --param "o=q:HIGH;ss:2;welt:plastisch").
// Wirkung je Mesh (Standard-/Phong-/Lambert-Materialien, nicht: Figuren-Ebenen, Basic-, transparente und Himmels-Materialien):
//   - MeshPhysicalMaterial mit Clearcoat (kraeftiger Glanzpunkt/-streifen), Grundfarbe und Texturen bleiben
//   - Fresnel: heller Randlicht-Saum + leicht dunklerer Rand (Kugelwirkung wie die Sprites)
//   - dezente dunkle Aussenlinie (Inverted Hull, Rueckseiten, entlang der Normalen aufgeblasen)
//   - Glanz in Kamerasicht (Param pgl, Standard 0.9): Glanzpunkt + Glanzband, unabhaengig vom Szenenlicht
//   - Runde 3: eigene Studio-Spiegelumgebung (Param penv, 0 = aus) fuer kraeftige Glanzpunkte/-baender; keine Linie an Teilen < 3 cm hoch
// Benutzung:  import { plastikWelt } from '<pfad>/plastik_welt.js';  plastikWelt(THREE, szene, { staerke: 1 });
export function plastikWelt(THREE, wurzel, opt = {}) {
  // URL-Param ueberschreibt (Probe ohne Aenderung der Szene):  o=...;welt:plastisch;pst:0.6;pli:0.008
  let U = {}; try { U = Object.fromEntries((new URLSearchParams(location.search).get('o') || '').split(';').filter(Boolean).map((s) => s.split(':'))); } catch (e) {}
  const st = U.pst != null ? +U.pst : (opt.staerke ?? 1.0);
  const linie = U.pli != null ? +U.pli : (opt.linie ?? 0.012 * Math.min(1, st));                 // Linienbreite in m (Welt)
  const linienFarbe = new THREE.Color(opt.linienFarbe ?? 0x2a1c22);
  const ausnahme = opt.ausnahme ?? /himmel|sterne|mond|aussen_|regen_|kegel_|led_wand|_glas|glas_|wasser|meer|welle|schatten|blob|licht|lampe$|birnen|lichterkette/i;
  const cache = new Map();
  const hulls = [];
  const linieGross = U.plg != null ? +U.plg : (opt.linieGross ?? (opt.gross ?? 3.0));   // 15.12.: Linie auch an grossen Teilen (Haeuser) bis zu diesem Radius (m); Standard wie bisher
  const gross = opt.gross ?? 3.0;                  // Radius (m) ab dem eine Flaeche als Boden/Wand/Feld gilt: nur dezenter Glanz, keine Linie
  // Runde 3: Studio-Spiegelumgebung (weicher Verlauf + 2 helle Softbox-Baender) nur fuer die Spiegelung der Welt-Materialien
  const envSt = U.penv != null ? +U.penv : (opt.umgebung ?? 1.0);
  const EW = 256, EH = 128, ed = new Uint8Array(EW * EH * 4);
  for (let y = 0; y < EH; y++) for (let x = 0; x < EW; x++) {
    const v = y / (EH - 1);                                   // 0 unten .. 1 oben
    let c = 0.18 + 0.55 * Math.pow(v, 1.2);                   // dunkler Boden -> heller Himmel
    const u = x / EW;
    c += 2.2 * Math.exp(-Math.pow((v - 0.78) / 0.05, 2)) * (0.6 + 0.4 * Math.cos(u * 6.283));   // breites Softbox-Band oben
    c += 1.6 * Math.exp(-Math.pow((v - 0.55) / 0.025, 2)) * Math.max(0, Math.cos((u - 0.3) * 6.283 * 2)); // schmale Streifen
    const i = (y * EW + x) * 4; const b = Math.min(255, c * 110);
    ed[i] = b; ed[i + 1] = Math.min(255, b * 0.99); ed[i + 2] = Math.min(255, b * 0.97); ed[i + 3] = 255; }
  const envTex = new THREE.DataTexture(ed, EW, EH); envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace; envTex.magFilter = envTex.minFilter = THREE.LinearFilter; envTex.needsUpdate = true;
  const umbau = (m, flaeche) => {
    const key = flaeche ? 'F' : 'K'; m.userData._pw = m.userData._pw || {};
    if (m.userData._pw[key]) return m.userData._pw[key];
    const sk = flaeche ? 0.25 : 1.0;
    let n = m;
    if ((m.isMeshStandardMaterial || m.isMeshPhongMaterial || m.isMeshLambertMaterial) && !m.transparent && !m.isMeshBasicMaterial) {
      n = new THREE.MeshPhysicalMaterial({
        name: m.name, color: m.color?.clone() ?? new THREE.Color(1, 1, 1), map: m.map ?? null, normalMap: m.normalMap ?? null,
        emissive: m.emissive?.clone() ?? new THREE.Color(0, 0, 0), emissiveMap: m.emissiveMap ?? null, emissiveIntensity: m.emissiveIntensity ?? 1,
        vertexColors: m.vertexColors, side: m.side, alphaTest: m.alphaTest, flatShading: false,
        metalness: Math.min(m.metalness ?? 0, 0.3), roughness: flaeche ? Math.max(0.5, m.roughness ?? 0.7) : Math.min(0.55, Math.max(0.28, (m.roughness ?? 0.6) * 0.6)),
        clearcoat: Math.min(1, 0.85 * st) * sk, clearcoatRoughness: flaeche ? 0.35 : 0.06,
        envMap: envSt > 0 ? envTex : null, envMapIntensity: envSt * st * (flaeche ? 0.15 : 0.9),
      });
      n.userData = { ...m.userData, plastisch: true };
      n.onBeforeCompile = (sh) => {
        sh.uniforms.uGlanz = { value: (U.pgl != null ? +U.pgl : (opt.glanz ?? 0.9)) * st * sk * sk }; sh.uniforms.uRand = { value: 0.30 * st * sk }; sh.uniforms.uDunkel = { value: 0.22 * st * sk };
        sh.fragmentShader = 'uniform float uRand; uniform float uDunkel; uniform float uGlanz;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
          `{ float fr = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
             outgoingLight *= 1.0 - uDunkel * smoothstep(0.35, 0.85, fr);                               // dunklerer Rand (Kugel)
             outgoingLight += vec3(1.0, 0.97, 0.92) * uRand * pow(smoothstep(0.55, 1.0, fr), 2.0);     // heller Randlicht-Saum
             // Vinyl-Glanz in Kamerasicht (wie die Sprites): kraeftiger Glanzpunkt oben links + weiches Glanzband
             vec3 N = normalize(normal), V = normalize(vViewPosition);
             float pk = pow(max(dot(N, normalize(normalize(vec3(-0.45, 0.75, 0.5)) + V)), 0.0), 90.0);
             float band = smoothstep(0.30, 0.55, N.y) * (1.0 - smoothstep(0.62, 0.85, N.y)) * smoothstep(0.0, 0.4, dot(N, V));
             outgoingLight += vec3(1.0, 0.98, 0.95) * uGlanz * (0.9 * pk + 0.22 * band);
           }
           #include <opaque_fragment>`);
      };
    }
    m.userData._pw[key] = n; cache.set(n, 1); return n;
  };
  const hullMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { farbe: { value: linienFarbe }, breite: { value: linie } },
    vertexShader: `uniform float breite; void main(){ vec3 p = position + normalize(normal) * breite;
      vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'uniform vec3 farbe; void main(){ gl_FragColor = vec4(farbe, 1.0); }',
  });
  // Huelle braucht geglaettete Normalen (sonst reissen flach schattierte Koerper als Sechsecke auf)
  const glatt = new Map();
  const hullGeo = (g) => { if (glatt.has(g)) return glatt.get(g);
    const pos = g.attributes.position, idx = new Map(), acc = [], n = g.attributes.normal;
    const k = (i) => `${Math.round(pos.getX(i) * 1e3)},${Math.round(pos.getY(i) * 1e3)},${Math.round(pos.getZ(i) * 1e3)}`;
    for (let i = 0; i < pos.count; i++) { const kk = k(i); if (!idx.has(kk)) { idx.set(kk, acc.length); acc.push(new THREE.Vector3()); }
      acc[idx.get(kk)].add(new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i))); }
    const h = new THREE.BufferGeometry(); h.setAttribute('position', pos); if (g.index) h.setIndex(g.index);
    const nn = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) { const v = acc[idx.get(k(i))].clone().normalize(); nn[i * 3] = v.x; nn[i * 3 + 1] = v.y; nn[i * 3 + 2] = v.z; }
    h.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); h.groups = g.groups; glatt.set(g, h); return h; };
  const liste = [];
  wurzel.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.vqFigur && !ausnahme.test(o.name) && !o.isSkinnedMesh) liste.push(o); });
  for (const o of liste) {
    const ms = [].concat(o.material);
    if (ms.some((m) => ausnahme.test(m.name || ''))) continue;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const sc = o.getWorldScale(new THREE.Vector3()); const rad = (o.geometry.boundingSphere?.radius ?? 0) * Math.max(sc.x, sc.y, sc.z);
    const flaeche = rad > gross;
    const bb = new THREE.Box3().setFromObject(o); const dim = bb.getSize(new THREE.Vector3());
    const duenn = Math.min(dim.x, dim.y, dim.z) < (opt.duenn ?? 0.03) && dim.y < 0.05;   // Teppich, Matte, Fugen: keine Linie
    o.material = Array.isArray(o.material) ? ms.map((m) => umbau(m, flaeche)) : umbau(o.material, flaeche);
    if (linie > 0 && (!flaeche || rad <= linieGross) && !duenn && o.geometry?.attributes?.normal && ms.every((m) => !m.transparent && !m.isMeshBasicMaterial)) {
      const h = new THREE.Mesh(hullGeo(o.geometry), hullMat); h.name = o.name + '_linie'; h.castShadow = h.receiveShadow = false;
      h.userData.plastikLinie = true; h.renderOrder = o.renderOrder; o.add(h); hulls.push(h);
    }
  }
  return { staerke: st, linie, materialien: cache.size, linien: hulls.length };
}
