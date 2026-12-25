// visual_quality.js – Visual Quality Engine fuer den Three.js-Kern (12.12.2026, opt-in).
// Nur aktiv mit ?qualitaet=PREVIEW|STANDARD|HIGH|CINEMATIC oder erstelleBuehne({ qualitaet }) – sonst wird diese Datei
// nicht einmal geladen und jedes Bild bleibt exakt wie vorher.
//
// Was sie tut (alle Werte zentral in visual_quality.json):
//  - Farbe: AgX-Tonemapping, Belichtungsausgleich, Grading (Temperatur, Split-Toning, Saettigung, Kontrast)
//  - Licht: Licht-Rig je erkannter Umgebung (Schlafzimmer, Bad, Kinderzimmer, Esszimmer, Innenhof, Winterhof, Gasse,
//    Dorfstrasse, Kornfeld, …): Umgebungslicht, indirektes Licht (LightProbe aus Wuerfel-Aufnahme = Farbuebertragung),
//    echte Lichter an leuchtenden Objekten (licht_*), Farbtemperatur; weich gemischt nach Kameraposition
//  - Schatten: weiche PCF-Schatten (groessere Karten, Radius), Punktlicht-Schatten fuer die naechsten Lampen,
//    Kontaktschatten + Ecken/Moebel-Verschattung ueber GTAO (dezent, deterministisches Rauschen)
//  - Reflexionen: Wuerfel-Umgebungskarte je Zone (Rauheit -> Mip-Stufe), in Raeumen box-projiziert (Spiegel, Fliesen,
//    Glas, Keramik, Metall, Schnee, nasse Strasse). Toon-Materialien bleiben Toon (Comic-Stil), nur der Glanz kommt dazu.
//  - Atmosphaere: Nebel/Dunst je Umgebung, sichtbare Lichtkegel unter Laternen (optional)
//  - Post: Bloom, Korn, Vignette, chromatische Aberration, Schaerfe – dezent, je Profil
//  - QA: vq.bericht() / window.vqBericht() -> ERROR / WARNING / INFO / PASS (Szene); Bildpruefung: render/visual_qa.mjs
// Figuren (alles unter einem THREE.Bone, SkinnedMesh oder userData.vqFigur) werden nie umgebaut: Toon + Umriss bleiben.
// Deterministisch: alles nur aus Bildnummer, Kamera und Szene; Rauschen mit festem Seed.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';
import { zufall, klemme } from './zeit.js';

export const VQ_EBENE = 7; // Layer fuer Wuerfel-Aufnahmen (nur Welt + Lichter, keine Figuren)
export const PROFILE = ['PREVIEW', 'STANDARD', 'HIGH', 'CINEMATIC'];

let _cfg = null;
/** Konfiguration laden (einmal). */
export async function ladeKonfiguration() {
  if (!_cfg) _cfg = await (await fetch(new URL('./visual_quality.json', import.meta.url), { cache: 'no-store' })).json();
  return _cfg;
}

/** Engine an eine Buehne haengen. profil: PREVIEW | STANDARD | HIGH | CINEMATIC. */
export async function aktiviereQualitaet(b, { profil = 'STANDARD', v2 = null } = {}) {
  const cfg = await ladeKonfiguration();
  const name = String(profil).toUpperCase();
  if (!cfg.profile[name]) console.warn(`[VQ] Profil ${name} unbekannt – nehme STANDARD`);
  const vq = new QualitaetsEngine(b, cfg, cfg.profile[name] ? name : 'STANDARD');
  // Upgrade v2 (14.12.2026, opt-in): ?vq2=licht,grading,material,dekor|alle oder erstelleBuehne({ vq2 }).
  // Ohne Schalter wird visual_quality_v2.js nicht geladen und alles bleibt exakt wie v1.
  const v2Wunsch = new URLSearchParams(location.search).get('vq2') ?? v2;
  if (v2Wunsch && !/^(aus|0|off|nein)$/i.test(String(v2Wunsch))) {
    const m = await import('./visual_quality_v2.js');
    m.installiereV2(vq, v2Wunsch);
  }
  // Die Buehne ruft vq.bereiteSzene(szene) in registriere() auf: Zustand direkt nach dem Aufbau (deterministisch).
  window.vq = vq;
  window.vqBericht = () => vq.bericht();
  return vq;
}

// ---------------------------------------------------------------------------------------------- Hilfen
const istFigur = (o) => {
  for (let p = o; p; p = p.parent) {
    if (p.isBone || p.isSkinnedMesh || p.userData?.vqFigur) return true;
  }
  return false;
};
const istWeltMesh = (o) => o.isMesh && !o.userData.istUmriss && !o.userData.vqIntern && !o.userData.vqAus && !istFigur(o);
const sichtbar = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
const farbe = (s) => new THREE.Color(s);
const mats = (o) => [].concat(o.material).filter(Boolean);
const quellName = (m) => (m?.name || '').replace(/_toon$/, '');

/** Farbtemperatur (Kelvin) -> lineare Farbe (Tanner-Helland-Naeherung). */
export function kelvinFarbe(k) {
  const t = k / 100;
  let r, g, bl;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
    bl = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    bl = 255;
  }
  const c = (v) => klemme(v, 0, 255) / 255;
  return new THREE.Color().setRGB(c(r), c(g), c(bl), THREE.SRGBColorSpace);
}

let _verlaufWeich = null;
/** Weicher Toon-Verlauf fuer Welt-Materialien (Profil welt.verlauf = weich): 6 Stufen, linear gefiltert. */
function weicherWeltVerlauf() {
  if (_verlaufWeich) return _verlaufWeich;
  const d = new Uint8Array([46, 80, 122, 170, 220, 255]);
  _verlaufWeich = new THREE.DataTexture(d, d.length, 1, THREE.RedFormat);
  _verlaufWeich.minFilter = _verlaufWeich.magFilter = THREE.LinearFilter;
  _verlaufWeich.generateMipmaps = false;
  _verlaufWeich.needsUpdate = true;
  return _verlaufWeich;
}

// GTAO mit festem Rauschen (Original nutzt Math.random -> nicht bildgleich reproduzierbar).
class GTAOFest extends GTAOPass {
  _generateNoise(size = 64) {
    const simplex = new SimplexNoise({ random: zufall(4711) });
    const data = new Uint8Array(size * size * 4);
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const k = (i * size + j) * 4;
        data[k] = (simplex.noise(i, j) * 0.5 + 0.5) * 255;
        data[k + 1] = (simplex.noise(i + size, j) * 0.5 + 0.5) * 255;
        data[k + 2] = (simplex.noise(i, j + size) * 0.5 + 0.5) * 255;
        data[k + 3] = (simplex.noise(i + size, j + size) * 0.5 + 0.5) * 255;
      }
    }
    const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }
  // Glas, Umriss-Huellen und Lichtkegel zaehlen nicht fuer AO (sonst dunkle Flecken hinter Fenstern).
  _overrideVisibility() {
    const cache = this._visibilityCache;
    this.scene.traverse((o) => {
      if (!o.visible) return;
      const weg = o.isPoints || o.isLine || o.isLine2 || o.isSprite || o.userData.istUmriss || o.userData.vqKegel
        || (o.isMesh && mats(o).some((m) => m.transparent && m.opacity < 0.9));
      if (weg) { o.visible = false; cache.push(o); }
    });
  }
}

// Abschluss-Pass (nach Tonemapping, Anzeige-Raum): Grading, Schaerfe, chrom. Aberration, Vignette, Korn.
const FinishShader = {
  name: 'VQFinish',
  uniforms: {
    tDiffuse: { value: null },
    texel: { value: new THREE.Vector2(1 / 1080, 1 / 1920) },
    bild: { value: 0 },
    aufl: { value: new THREE.Vector2(1080, 1920) },
    korn: { value: 0 }, vignette: { value: 0 }, ca: { value: 0 }, schaerfe: { value: 0 },
    saettigung: { value: 1 }, kontrast: { value: 1 }, temperatur: { value: 0 },
    schattenFarbe: { value: new THREE.Color(0.5, 0.5, 0.5) }, lichterFarbe: { value: new THREE.Color(0.5, 0.5, 0.5) }, tonung: { value: 0 },
  },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform vec2 texel; uniform vec2 aufl; uniform float bild;
    uniform float korn, vignette, ca, schaerfe, saettigung, kontrast, temperatur, tonung;
    uniform vec3 schattenFarbe, lichterFarbe;
    varying vec2 vUv;
    float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    vec3 probe(vec2 uv){
      if (ca <= 0.0) return texture2D(tDiffuse, uv).rgb;
      vec2 d = (uv - 0.5) * ca;
      return vec3(texture2D(tDiffuse, uv + d).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - d).b);
    }
    void main(){
      vec3 c = probe(vUv);
      if (schaerfe > 0.0) {
        vec3 n = texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb
               + texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb;
        c = c + schaerfe * (4.0 * c - n) * 0.5;
      }
      // Weissabgleich / Temperatur
      c *= vec3(1.0 + temperatur, 1.0, 1.0 - temperatur);
      // Split-Toning: Schatten kuehl/Lichter warm (Overlay um Mittelgrau)
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      vec3 ton = mix(schattenFarbe, lichterFarbe, smoothstep(0.08, 0.7, l));
      c = mix(c, c * (ton * 2.0), tonung * (1.0 - abs(l - 0.45)));
      // Kontrast (um 0.42) und Saettigung
      c = (c - 0.42) * kontrast + 0.42;
      l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, saettigung);
      // Vignette
      vec2 vd = (vUv - 0.5) * vec2(1.0, 0.8);
      c *= mix(1.0, smoothstep(0.85, 0.2, length(vd)), vignette);
      // Filmkorn (je Pixel und Bild, staerker in den Mitteltoenen)
      vec2 px = floor(vUv * aufl);
      float k = h21(px + vec2(bild * 17.13, bild * 5.71)) + h21(px * 1.37 + bild * 3.1) - 1.0;
      c += k * korn * (0.35 + 0.65 * (1.0 - abs(l * 2.0 - 1.0)));
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }`,
};

// Lichtkegel (sichtbare Lichtstrahlen im Dunst): additiver, weicher Kegel.
function kegelMaterial(farbeLin) {
  return new THREE.ShaderMaterial({
    name: 'vq_lichtkegel',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { farbe: { value: farbeLin.clone() }, staerke: { value: 0 } },
    vertexShader: /* glsl */`
      varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){
        vH = clamp(-position.y / 1.0, 0.0, 1.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 farbe; uniform float staerke; varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){
        float kante = pow(abs(dot(normalize(vN), normalize(vV))), 2.0);
        float a = staerke * kante * pow(1.0 - vH, 1.6) * smoothstep(0.0, 0.08, vH);
        gl_FragColor = vec4(farbe * a, 1.0);
      }`,
  });
}

// ---------------------------------------------------------------------------------------------- Engine
export class QualitaetsEngine {
  constructor(b, cfg, profil) {
    this.b = b;
    this.renderer = b.renderer;
    this.cfg = cfg;
    this.profil = profil;
    this.P = cfg.profile[profil];
    this.rigs = Object.fromEntries(Object.entries(cfg.umgebungen).filter(([k]) => !k.startsWith('_')));
    this.klassen = Object.entries(cfg.materialKlassen).filter(([k]) => !k.startsWith('_'))
      .map(([name, k]) => ({ name, ...k, re: new RegExp(k.muster, 'i') }));
    this.szenen = new Map();
    this.welten = [];         // [{ root, opt }]
    this._fokus = null;
    this._bild = 0;
    this._intern = false;
    this._imRender = false;
    this.letzteGewichte = [];
    // Pruefhilfe: ?vqaus=gi,himmel,praktisch,ao,bloom,post,reflexion,verlauf,kegel schaltet Teile ab (nur zum Testen)
    this.aus = new Set((new URLSearchParams(location.search).get('vqaus') ?? '').split(',').filter(Boolean));
    // Renderer: AgX + Belichtungsausgleich (Ausgangswert der Produktion bleibt die Basis)
    this.belichtungBasis = this.renderer.toneMappingExposure * (cfg.farbe.agxAusgleich ?? 1);
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = this.belichtungBasis;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // gemeinsame Reflexions-Uniforms (alle gepatchten Materialien teilen sie)
    this.U = {
      vqEnvA: { value: null }, vqEnvB: { value: null }, vqMix: { value: 0 }, vqMaxLod: { value: 6 },
      vqBoxMinA: { value: new THREE.Vector3() }, vqBoxMaxA: { value: new THREE.Vector3() }, vqProbeA: { value: new THREE.Vector3() }, vqBoxA: { value: 0 },
      vqBoxMinB: { value: new THREE.Vector3() }, vqBoxMaxB: { value: new THREE.Vector3() }, vqProbeB: { value: new THREE.Vector3() }, vqBoxB: { value: 0 },
      vqReflexion: { value: 1 },
    };
    // Hook: jede Szene, die gerendert wird, bekommt vorher ihr Licht-Rig (auch bei eigenen Composern der Produktion)
    const orig = this.renderer.render.bind(this.renderer);
    this._renderOrig = orig;
    this.renderer.render = (szene, kamera) => {
      if (!this._intern && !this._imRender && szene?.isScene && kamera?.isPerspectiveCamera && !szene.overrideMaterial) {
        this.vorBild(szene, kamera);
      }
      return orig(szene, kamera);
    };
  }

  // ------------------------------------------------------------------ oeffentliche API
  /** Welt-Wurzel anmelden (GLB-Szene o. Gruppe). Am besten VOR stilisiere() aufrufen (dann kommen Rauheit/Metall aus dem GLB).
   *  opt: { umgebung: 'bad' | zonen: [{name, min, max}] | praktisch: 'auto'|'an'|'aus' } */
  welt(root, opt = {}) {
    this.merke(root);
    this.welten.push({ root, opt });
    for (const z of this.szenen.values()) z.neu = true; // Szene beim naechsten Bild neu vorbereiten
    return this;
  }
  /** PBR-Werte aus dem GLB merken (bevor Toon-Materialien sie ersetzen). */
  merke(root) {
    root.traverse((o) => {
      if (!o.isMesh) return;
      const em = mats(o).find((mm) => mm.emissive);
      if (em && o.userData.vqE0 === undefined) o.userData.vqE0 = Math.max(em.emissive.r, em.emissive.g, em.emissive.b) * (em.emissiveIntensity ?? 1);
      if (o.userData.vqPbr) return;
      const m = mats(o)[0];
      if (m && (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) {
        o.userData.vqPbr = { rau: m.roughness, metall: m.metalness, name: m.name, klasse: m.userData?.vq_klasse ?? o.userData?.vq_klasse ?? o.parent?.userData?.vq_klasse ?? null };
      }
    });
    return this;
  }
  /** Fokuspunkt fuer Tiefenschaerfe (HIGH/CINEMATIC); null = aus. */
  fokus(punkt, { blende } = {}) {
    this._fokus = punkt ? (punkt.isVector3 ? punkt.clone() : new THREE.Vector3(...punkt)) : null;
    if (blende) this._blende = blende;
    return this;
  }
  /** Umgebung erzwingen (z. B. 'bad'); null = automatisch nach Kameraposition. */
  umgebung(name) { this._erzwungen = name; return this; }

  // ------------------------------------------------------------------ Szene vorbereiten (einmal je Szene)
  bereiteSzene(szene) {
    let z = this.szenen.get(szene);
    if (z && !z.neu) return z;
    if (z) this._raeumeAuf(szene, z);
    z = { szene, zonen: [], praktisch: [], kegel: [], weltMeshes: [], init: false, neu: false };
    this.szenen.set(szene, z);
    szene.updateMatrixWorld(true);

    // 1. Welt-Meshes: angemeldete Welten dieser Szene, sonst alles ausser Figuren
    const eigene = this.welten.filter((w) => { for (let p = w.root; p; p = p.parent) if (p === szene) return true; return false; });
    z.wurzeln = eigene.length ? eigene : [{ root: szene, opt: {}, auto: true }];
    for (const w of z.wurzeln) {
      this.merke(w.root);
      w.root.traverse((o) => { if (istWeltMesh(o)) z.weltMeshes.push(o); });
    }
    for (const o of z.weltMeshes) {
      o.layers.enable(VQ_EBENE);
      for (const c of o.children) if (c.userData.istUmriss) c.layers.enable(VQ_EBENE);
    }

    // 2. Zonen (Umgebungen)
    for (const w of z.wurzeln) z.zonen.push(...this._erkenneZonen(w, z));
    if (!z.zonen.length) z.zonen.push(this._ersatzZone(z));

    // 3. Rig: Umgebungslicht + indirektes Licht (LightProbe) + Nebel
    z.rig = new THREE.Group();
    z.rig.name = 'vq_rig';
    z.himmel = new THREE.HemisphereLight(0xffffff, 0x000000, 0);
    z.himmel.name = 'vq_umgebungslicht';
    z.probe = new THREE.LightProbe(new THREE.SphericalHarmonics3(), 0);
    z.probe.name = 'vq_gi';
    z.rig.add(z.himmel, z.probe);
    szene.add(z.rig);
    if (!szene.fog) { szene.fog = new THREE.FogExp2(0x000000, 0); z.eigenerNebel = true; }

    // 4. echte Lichter an leuchtenden Objekten
    this._praktischeLichter(z);

    // 5. Schatten der Produktions-Lichter verbessern
    this._schattenVerbessern(szene);

    // 6. Materialien (Reflexionen, weicher Verlauf fuer die Welt)
    this._materialien(z);
    this.v2?.bereiteSzene(z); // Upgrade v2 (nur mit Schalter)

    // 7. Aufnahmen je Zone (Reflexion + indirektes Licht)
    for (const zone of z.zonen) this._nimmAuf(z, zone);
    z.init = true;
    return z;
  }

  _raeumeAuf(szene, z) {
    if (z.rig) szene.remove(z.rig);
    for (const p of z.praktisch) p.licht.parent?.remove(p.licht);
    for (const k of z.kegel) k.mesh.parent?.remove(k.mesh);
    if (z.eigenerNebel) szene.fog = null;
  }

  _rigFuer(name) { return this.rigs[name] ?? this.rigs[/^(innen|aussen)/.test(name) ? name : 'innen_allgemein']; }

  _zone(name, box, innen) {
    const rig = this._rigFuer(name);
    const groesse = box.getSize(new THREE.Vector3());
    const probe = box.getCenter(new THREE.Vector3());
    probe.y = box.min.y + Math.min(1.5, groesse.y * 0.55);
    return { name: this.rigs[name] ? name : (innen ? 'innen_allgemein' : 'aussen_allgemein'), typ: name, rig, box, probe,
      innen: innen ?? !!rig.innen, volumen: Math.max(groesse.x * groesse.y * groesse.z, 1e-3) };
  }

  _erkenneZonen(w, z) {
    const root = w.root;
    root.updateMatrixWorld(true);
    const ud = root.userData ?? {};
    const opt = w.opt ?? {};
    // a) Metadaten: Zonen-Liste (GLB-Extras umgebung_zonen, JSON) oder Option zonen
    let liste = opt.zonen ?? ud.umgebung_zonen ?? null;
    if (typeof liste === 'string') { try { liste = JSON.parse(liste); } catch { liste = null; } }
    if (Array.isArray(liste) && liste.length) {
      return liste.map((e) => {
        const box = new THREE.Box3(new THREE.Vector3(...e.min), new THREE.Vector3(...e.max)).applyMatrix4(root.matrixWorld);
        return { ...this._zone(e.name, box, e.innen), quelle: 'metadaten' };
      });
    }
    // b) eine Umgebung fuer die ganze Welt (Option oder GLB-Extra umgebung)
    const ganz = opt.umgebung ?? ud.umgebung ?? null;
    if (ganz && !w.auto) {
      const box = new THREE.Box3().setFromObject(root);
      return [{ ...this._zone(ganz, box), quelle: 'metadaten' }];
    }
    // c) Objektnamen
    const treffer = new Map();
    const meshes = z.weltMeshes.filter((o) => { for (let p = o; p; p = p.parent) if (p === root) return true; return false; });
    for (const o of meshes) {
      for (const [name, rig] of Object.entries(this.rigs)) {
        if (!rig.erkennen) continue;
        rig._re ??= new RegExp(rig.erkennen, 'i');
        if (rig._re.test(o.name) || (o.parent && o.parent !== root && rig._re.test(o.parent.name))) {
          if (!treffer.has(name)) treffer.set(name, []);
          treffer.get(name).push(o);
          break;
        }
      }
    }
    for (const [name, rig] of Object.entries(this.rigs)) for (const weg of rig.ersetzt ?? []) if (treffer.has(name) && treffer.has(weg)) {
      treffer.get(name).push(...treffer.get(weg)); treffer.delete(weg);
    }
    const zonen = [];
    const ray = new THREE.Raycaster();
    const ziele = meshes.filter((o) => !mats(o).some((m) => m.transparent));
    for (const [name, objs] of treffer) {
      const rig = this.rigs[name];
      const box = new THREE.Box3();
      for (const o of objs) box.expandByObject(o);
      if (rig.innen) {
        // Raum um die Leitobjekte: Strahlen aus der Mitte bis zu den Waenden
        const c = box.getCenter(new THREE.Vector3());
        const o = new THREE.Vector3(c.x, box.min.y + 1.4, c.z);
        const weite = (dir, std) => {
          ray.set(o, dir); ray.far = 12;
          const h = ray.intersectObjects(ziele, false)[0];
          return h ? h.distance : std;
        };
        const raum = new THREE.Box3(
          new THREE.Vector3(o.x - weite(new THREE.Vector3(-1, 0, 0), c.x - box.min.x + 1), box.min.y, o.z - weite(new THREE.Vector3(0, 0, -1), c.z - box.min.z + 1)),
          new THREE.Vector3(o.x + weite(new THREE.Vector3(1, 0, 0), box.max.x - c.x + 1), o.y + weite(new THREE.Vector3(0, 1, 0), 1.4), o.z + weite(new THREE.Vector3(0, 0, 1), box.max.z - c.z + 1)));
        zonen.push({ ...this._zone(name, raum, true), quelle: 'namen', objekte: objs.length });
      } else {
        box.expandByVector(new THREE.Vector3(2, 0, 2));
        box.max.y += 12;
        zonen.push({ ...this._zone(name, box, false), quelle: 'namen', objekte: objs.length });
      }
    }
    return zonen;
  }

  _ersatzZone(z) {
    const box = new THREE.Box3();
    for (const o of z.weltMeshes) box.expandByObject(o);
    if (box.isEmpty()) box.set(new THREE.Vector3(-5, 0, -5), new THREE.Vector3(5, 3, 5));
    const innen = z.weltMeshes.some((o) => /decke|wand|waende|zimmer|raum/i.test(o.name));
    return { ...this._zone(innen ? 'innen_allgemein' : 'aussen_allgemein', box, innen), quelle: 'ersatz' };
  }

  // ------------------------------------------------------------------ Lichter
  _praktischeLichter(z) {
    const C = this.cfg.praktischeLichter;
    const regeln = C.regeln.map((r) => ({ ...r, re: new RegExp(r.muster, 'i') }));
    const fremd = [];
    z.szene.traverse((o) => { if (o.isLight && !o.userData.vqIntern && (o.isPointLight || o.isSpotLight)) fremd.push(o.getWorldPosition(new THREE.Vector3())); });
    const modi = z.wurzeln.map((w) => w.opt?.praktisch).filter(Boolean);
    const modus = modi[0] ?? C.modus;
    if (modus === 'aus') return;
    for (const o of z.weltMeshes) {
      const m = mats(o).find((mm) => mm.emissive && (mm.emissive.r + mm.emissive.g + mm.emissive.b) > 0.01);
      if (!m) continue;
      const n = o.name + ' ' + quellName(m);
      if (!/(^|\s)licht_|blaulicht|rundumlicht|birne/i.test(n)) continue;
      const regel = regeln.find((r) => r.re.test(n));
      if (!regel || regel.art === 'keins') continue;
      const box = new THREE.Box3().setFromObject(o);
      const pos = box.getCenter(new THREE.Vector3());
      if (modus === 'auto' && fremd.some((p) => p.distanceTo(pos) < C.abstandFrei)) continue;
      const e = m.emissive.clone();
      const emax = Math.max(e.r, e.g, e.b);
      const grund = e.multiplyScalar(1 / emax);
      let licht;
      if (regel.art === 'spot') {
        licht = new THREE.SpotLight(grund, 0, regel.reichweite, THREE.MathUtils.degToRad(regel.winkel ?? 60) / 2, 0.55, 2);
        licht.position.copy(pos).add(new THREE.Vector3(0, -0.06, 0));
        licht.target.position.copy(pos).add(new THREE.Vector3(0, -5, 0));
        z.szene.add(licht.target);
        licht.target.userData.vqIntern = true;
      } else {
        licht = new THREE.PointLight(grund, 0, regel.reichweite, 2);
        licht.position.copy(pos).add(new THREE.Vector3(0, /decke|pendel|treppe|flur/.test(n) ? -0.08 : 0, 0));
      }
      licht.name = 'vq_licht_' + o.name;
      licht.userData.vqIntern = true;
      licht.shadow.bias = -0.0015;
      licht.shadow.normalBias = 0.025;
      licht.shadow.radius = Math.min(this.P.schatten.radius, 3);
      licht.shadow.mapSize.set(this.P.schatten.punktGroesse, this.P.schatten.punktGroesse);
      if (licht.isSpotLight) licht.shadow.mapSize.set(this.P.schatten.punktGroesse * 2, this.P.schatten.punktGroesse * 2);
      licht.layers.enable(VQ_EBENE);
      z.szene.add(licht);
      // Bezug fuer "voll an": Leuchten beim Laden (merke), sonst jetzt; ist es jetzt aus, gilt Staerke 1 als voll
      const e0 = o.userData.vqE0 > 0 ? o.userData.vqE0 : emax * Math.max(m.emissiveIntensity ?? 1, 1);
      // Zone der Lampe: Licht wirkt nur, wenn die Kamera in/nahe dieser Zone ist (kein Licht durch Waende anderer Raeume)
      const drin = z.zonen.filter((zz) => zz.innen && zz.box.containsPoint(pos)).sort((a, c) => a.volumen - c.volumen)[0] ?? null;
      const eintrag = { licht, quelle: o, material: m, e0, grund, regel, pos, zone: drin };
      z.praktisch.push(eintrag);
      if (regel.kegel && regel.art === 'spot') {
        // Hoehe bis zum Boden: Strahl nach unten (eigene Lampe ueberspringen)
        const ray = new THREE.Raycaster(pos.clone().add(new THREE.Vector3(0, -0.35, 0)), new THREE.Vector3(0, -1, 0), 0, 30);
        const hit = ray.intersectObjects(z.weltMeshes.filter((mm) => !mats(mm).some((x) => x.transparent)), false)[0];
        const h = Math.max(1.5, hit ? hit.distance + 0.35 : pos.y);
        const r = Math.tan(licht.angle) * h;
        const geo = new THREE.ConeGeometry(r, h, 40, 1, true);
        geo.translate(0, -h / 2, 0);
        geo.scale(1, 1 / h, 1); // Hoehe 1 im Shader, Skalierung am Objekt
        const kegel = new THREE.Mesh(geo, kegelMaterial(grund));
        kegel.scale.set(1, h, 1);
        kegel.position.copy(licht.position);
        kegel.userData.vqIntern = kegel.userData.vqKegel = true;
        kegel.renderOrder = 10;
        kegel.castShadow = kegel.receiveShadow = false;
        z.szene.add(kegel);
        z.kegel.push({ mesh: kegel, eintrag, hoehe: h });
      }
    }
  }

  _schattenVerbessern(szene) {
    const S = this.P.schatten;
    szene.traverse((o) => {
      if (!o.isLight || !o.castShadow || o.userData.vqIntern || o.userData.vqSchatten) return;
      o.userData.vqSchatten = true;
      // Punktlichter: Wuerfel-Schattenkarte, Radius in Texeln -> kleiner halten, sonst verschwimmt der Schatten ganz
      const g = Math.max(o.shadow.mapSize.x, o.isPointLight ? S.punktGroesse : S.groesse);
      if (g !== o.shadow.mapSize.x) { o.shadow.mapSize.set(g, g); o.shadow.map?.dispose(); o.shadow.map = null; }
      o.shadow.radius = Math.max(o.shadow.radius, o.isPointLight ? Math.min(S.radius, 3) : S.radius);
    });
  }

  // ------------------------------------------------------------------ Materialien
  _klasse(o, m) {
    // leuchtende Teile (Lampen) spiegeln nicht
    if (/^licht_/i.test(quellName(m)) || (m.emissive && Math.max(m.emissive.r, m.emissive.g, m.emissive.b) * (m.emissiveIntensity ?? 1) > 0.3)) return null;
    const pbr = o.userData.vqPbr;
    if (pbr?.klasse) { const k = this.klassen.find((kk) => kk.name === pbr.klasse); if (k) return { k, rau: pbr.rau }; }
    const n = quellName(m) + ' ' + o.name;
    if (pbr && pbr.metall >= 0.8 && pbr.rau <= 0.1) return { k: this.klassen.find((kk) => kk.name === 'spiegel'), rau: pbr.rau };
    const k = this.klassen.find((kk) => kk.re.test(n));
    if (!k) return null;
    return { k, rau: pbr?.rau ?? k.rau };
  }

  _materialien(z) {
    const weich = this.P.welt?.verlauf === 'weich' && !this.aus.has('verlauf');
    const reflex = this.P.reflexion?.an && !this.aus.has('reflexion');
    z.patch = new Map();
    for (const o of z.weltMeshes) {
      for (const m of mats(o)) {
        if (z.patch.has(m)) continue;
        if (m.userData.vqGepatcht) { z.patch.set(m, m.userData.vqInfo ?? null); continue; }
        const info = this._klasse(o, m);
        z.patch.set(m, info);
        if (m.isMeshToonMaterial) {
          if (weich && !m.userData.glas && !(m.emissive && m.emissive.getHex() && m.emissiveIntensity > 0.5)) m.gradientMap = weicherWeltVerlauf();
          if (reflex && info && info.k.staerke > 0) this._patchToon(m, info);
          m.needsUpdate = true;
        } else if ((m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) && reflex && info && info.k.staerke > 0) {
          m.userData.vqStd = info;
        }
        m.userData.vqGepatcht = true;
        m.userData.vqInfo = info;
      }
    }
  }

  _patchToon(m, { k, rau }) {
    const U = this.U;
    const glas = !!m.userData.glas || /glas|scheibe/i.test(k.name);
    const box = !!k.box;
    const eigen = { vqStaerke: { value: k.staerke }, vqF0: { value: k.f0 }, vqRau: { value: klemme(rau ?? k.rau, 0, 1) } };
    m.userData.vqU = eigen;
    m.customProgramCacheKey = () => `vq_refl_${glas ? 'g' : 'o'}_${box ? 'b' : 'n'}`;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, eigen);
      if (glas) sh.defines = { ...(sh.defines ?? {}), VQ_GLAS: '' };
      if (box) sh.defines = { ...(sh.defines ?? {}), VQ_BOX: '' };
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform samplerCube vqEnvA; uniform samplerCube vqEnvB; uniform float vqMix; uniform float vqMaxLod; uniform float vqReflexion;
        uniform vec3 vqBoxMinA, vqBoxMaxA, vqProbeA, vqBoxMinB, vqBoxMaxB, vqProbeB; uniform float vqBoxA, vqBoxB;
        uniform float vqStaerke, vqF0, vqRau;
        vec3 vqBoxDir(vec3 r, vec3 p, vec3 mn, vec3 mx, vec3 c) {
          vec3 ir = 1.0 / r; vec3 t1 = (mx - p) * ir; vec3 t2 = (mn - p) * ir; vec3 tf = max(t1, t2);
          float d = min(min(tf.x, tf.y), tf.z);
          return normalize(p + r * max(d, 0.0) - c);
        }`).replace('#include <opaque_fragment>', `{
          vec3 vqV = normalize(vViewPosition);
          vec3 vqN = normalize(normal);
          vec3 vqR = normalize((vec4(reflect(-vqV, vqN), 0.0) * viewMatrix).xyz);
          vec3 vqP = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
          vec3 vqRA = vqR; vec3 vqRB = vqR;
          #ifdef VQ_BOX
            if (vqBoxA > 0.5) vqRA = vqBoxDir(vqR, vqP, vqBoxMinA, vqBoxMaxA, vqProbeA);
            if (vqBoxB > 0.5) vqRB = vqBoxDir(vqR, vqP, vqBoxMinB, vqBoxMaxB, vqProbeB);
          #endif
          float vqLod = pow(vqRau, 0.75) * vqMaxLod;
          vec3 vqEnv = mix(textureLod(vqEnvA, vqRA, vqLod).rgb, textureLod(vqEnvB, vqRB, vqLod).rgb, vqMix);
          float vqNdV = clamp(dot(vqN, vqV), 0.0, 1.0);
          float vqF = (vqF0 + (1.0 - vqF0) * pow(1.0 - vqNdV, 5.0)) * (1.0 - 0.6 * vqRau) * vqStaerke * vqReflexion;
          vqF = clamp(vqF, 0.0, 1.0);
          outgoingLight = mix(outgoingLight, vqEnv, vqF);
          #ifdef VQ_GLAS
            diffuseColor.a = clamp(max(diffuseColor.a, vqF * 0.85), 0.0, 1.0);
          #endif
        }
        #include <opaque_fragment>`);
    };
  }

  // ------------------------------------------------------------------ Aufnahmen (Wuerfelkarte + Licht-Sonde)
  _nimmAuf(z, zone) {
    const R = this.renderer;
    const szene = z.szene;
    const groesse = this.P.reflexion?.an ? this.P.reflexion.groesse : 16;
    // eigene Lichter muessen auf der Aufnahme-Ebene liegen
    szene.traverse((o) => { if (o.isLight) o.layers.enable(VQ_EBENE); });
    const merkH = z.himmel.intensity, merkP = z.probe.intensity;
    z.himmel.intensity = 0; z.probe.intensity = 0;
    for (const k of z.kegel) k.mesh.visible = false;
    this._setzePraktisch(z, 1, null, null, z.zonen.map((zz) => (zz === zone ? 1 : 0)));
    this._intern = true;
    const tm = R.toneMapping;
    try {
      // Reflexion
      zone.cube = new THREE.WebGLCubeRenderTarget(groesse, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
      const cam = new THREE.CubeCamera(0.05, 300, zone.cube);
      cam.position.copy(zone.probe);
      for (const c of cam.children) c.layers.set(VQ_EBENE);
      szene.add(cam);
      cam.update(R, szene);
      szene.remove(cam);
      // Licht-Sonde (kleiner Float-Wuerfel, synchron gelesen -> Kugelfunktionen)
      const s = 16;
      const rt = new THREE.WebGLCubeRenderTarget(s, { type: THREE.FloatType, generateMipmaps: false });
      const cam2 = new THREE.CubeCamera(0.05, 300, rt);
      cam2.position.copy(zone.probe);
      for (const c of cam2.children) c.layers.set(VQ_EBENE);
      szene.add(cam2);
      cam2.update(R, szene);
      szene.remove(cam2);
      zone.sh = this._kugelfunktionen(rt, s);
      rt.dispose();
      // mittlere Helligkeit/Farbe der Aufnahme (fuer Bericht und Boden-Farbe)
      zone.mittel = zone.sh.coefficients[0].clone().multiplyScalar(0.886227);
    } finally {
      this._intern = false;
      R.toneMapping = tm;
      z.himmel.intensity = merkH; z.probe.intensity = merkP;
      for (const k of z.kegel) k.mesh.visible = true;
    }
  }

  _kugelfunktionen(rt, s) {
    const R = this.renderer;
    const sh = new THREE.SphericalHarmonics3();
    const data = new Float32Array(s * s * 4);
    const coord = new THREE.Vector3(), dir = new THREE.Vector3(), col = new THREE.Color();
    const basis = new Array(9).fill(0);
    const flip = -1; // WebGL-Koordinatensystem (wie LightProbeGenerator)
    let gesamt = 0;
    const px = 2 / s;
    for (let f = 0; f < 6; f++) {
      R.readRenderTargetPixels(rt, 0, 0, s, s, data, f);
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (!Number.isFinite(r + g + b)) continue;
        col.setRGB(r, g, b);
        const pi = i / 4;
        const c = (1 - ((pi % s) + 0.5) * px) * flip;
        const row = 1 - (Math.floor(pi / s) + 0.5) * px;
        switch (f) {
          case 0: coord.set(-1 * flip, row, c * flip); break;
          case 1: coord.set(1 * flip, row, -c * flip); break;
          case 2: coord.set(c, 1, -row); break;
          case 3: coord.set(c, -1, row); break;
          case 4: coord.set(c, row, 1); break;
          case 5: coord.set(-c, row, -1); break;
        }
        const l2 = coord.lengthSq();
        const w = 4 / (Math.sqrt(l2) * l2);
        gesamt += w;
        dir.copy(coord).normalize();
        THREE.SphericalHarmonics3.getBasisAt(dir, basis);
        for (let j = 0; j < 9; j++) {
          sh.coefficients[j].x += basis[j] * col.r * w;
          sh.coefficients[j].y += basis[j] * col.g * w;
          sh.coefficients[j].z += basis[j] * col.b * w;
        }
      }
    }
    const norm = (4 * Math.PI) / gesamt;
    for (let j = 0; j < 9; j++) sh.coefficients[j].multiplyScalar(norm);
    return sh;
  }

  // ------------------------------------------------------------------ pro Bild
  _gewichte(z, pos) {
    if (this._erzwungen) {
      const i = z.zonen.findIndex((zz) => zz.name === this._erzwungen || zz.typ === this._erzwungen);
      if (i >= 0) return z.zonen.map((_, j) => (j === i ? 1 : 0));
    }
    const sigma = 0.6;
    const drin = z.zonen.map((zz) => zz.box.containsPoint(pos));
    const kleinsteDrin = Math.min(...z.zonen.filter((_, i) => drin[i]).map((zz) => zz.volumen), Infinity);
    let w = z.zonen.map((zz, i) => {
      const d = zz.box.distanceToPoint(pos);
      let g = Math.exp(-((d / sigma) ** 2));
      if (drin[i] && zz.volumen > kleinsteDrin * 1.5) g *= 0.05; // kleinere Zone (Raum) gewinnt gegen grosse (Haus/Hof)
      return g;
    });
    let s = w.reduce((a, v) => a + v, 0);
    if (s < 1e-4) { // ausserhalb aller Zonen: naechste Zone
      let best = 0, bd = Infinity;
      z.zonen.forEach((zz, i) => { const d = zz.box.distanceToPoint(pos); if (d < bd) { bd = d; best = i; } });
      w = z.zonen.map((_, i) => (i === best ? 1 : 0)); s = 1;
    }
    return w.map((v) => v / s);
  }

  _setzePraktisch(z, faktorRig, kelvinFarbeMisch = null, kamPos = null, gewichte = null) {
    const S = this.P.schatten;
    for (const p of z.praktisch) {
      const zi = p.zone && gewichte ? z.zonen.indexOf(p.zone) : -1;
      const zonenFaktor = zi >= 0 ? Math.sqrt(gewichte[zi]) : 1;
      const anteil = sichtbar(p.quelle) ? klemme(((p.material.emissiveIntensity ?? 1) * Math.max(p.material.emissive.r, p.material.emissive.g, p.material.emissive.b)) / Math.max(p.e0, 1e-6), 0, 3) : 0;
      p.licht.intensity = p.regel.staerke * anteil * faktorRig * zonenFaktor;
      p.licht.color.copy(p.grund);
      if (kelvinFarbeMisch) p.licht.color.lerp(kelvinFarbeMisch, 0.25);
      p.licht.visible = true;
    }
    if (kamPos) {
      // Schatten: die naechsten K eingeschalteten Lampen (feste Anzahl -> keine Shader-Neuuebersetzung)
      const kand = z.praktisch.filter((p) => p.regel.schatten !== false)
        .map((p) => ({ p, d: p.pos.distanceTo(kamPos) + (p.licht.intensity > 0 ? 0 : 1000) }))
        .sort((a, b) => a.d - b.d);
      const k = S.punktSchatten ?? 0;
      kand.forEach((e, i) => { e.p.licht.castShadow = i < k; });
    }
  }

  /** Wird vor jedem Rendern einer Szene aufgerufen (auch ueber den Render-Hook). */
  vorBild(szene, kamera) {
    const z = this.bereiteSzene(szene);
    kamera.updateMatrixWorld();
    const pos = kamera.getWorldPosition(new THREE.Vector3());
    const w = this._gewichte(z, pos);
    this.letzteGewichte = z.zonen.map((zz, i) => ({ zone: zz.name, typ: zz.typ, gewicht: +w[i].toFixed(3) }));
    // Rig-Werte mischen
    const mix = (f) => z.zonen.reduce((a, zz, i) => a + f(zz.rig, zz) * w[i], 0);
    const mixFarbe = (f) => z.zonen.reduce((c, zz, i) => c.add(f(zz.rig, zz).clone().multiplyScalar(w[i])), new THREE.Color(0, 0, 0));
    const boden = (rig, zz) => (rig.umgebungslicht.boden === 'auto'
      ? (zz.mittel ? new THREE.Color(zz.mittel.x, zz.mittel.y, zz.mittel.z).multiplyScalar(1 / Math.max(zz.mittel.x, zz.mittel.y, zz.mittel.z, 1e-4)).multiplyScalar(0.35) : farbe('#202020'))
      : farbe(rig.umgebungslicht.boden));
    z.himmel.color.copy(mixFarbe((r) => farbe(r.umgebungslicht.himmel)));
    z.himmel.groundColor.copy(mixFarbe(boden));
    z.himmel.intensity = this.aus.has('himmel') ? 0 : mix((r) => r.umgebungslicht.staerke);
    // indirektes Licht: Kugelfunktionen gemischt
    if (this.P.gi?.an && !this.aus.has('gi')) {
      const sh = z.probe.sh;
      for (let j = 0; j < 9; j++) sh.coefficients[j].set(0, 0, 0);
      z.zonen.forEach((zz, i) => { if (zz.sh && w[i] > 0) for (let j = 0; j < 9; j++) sh.coefficients[j].addScaledVector(zz.sh.coefficients[j], w[i]); });
      z.probe.intensity = mix((r) => r.gi ?? 0.5);
    } else z.probe.intensity = 0;
    // praktische Lichter
    const kelvin = mix((r) => r.praktisch?.kelvin ?? 3000);
    this._setzePraktisch(z, this.aus.has('praktisch') ? 0 : mix((r) => r.praktisch?.staerke ?? 1), kelvinFarbe(kelvin), pos, w);
    // Lichtkegel
    const kegelAn = this.P.atmosphaere?.lichtkegel && !this.aus.has('kegel') ? mix((r) => (r.lichtkegel ? 1 : 0)) : 0;
    for (const k of z.kegel) {
      k.mesh.visible = kegelAn > 0.01 && k.eintrag.licht.intensity > 0;
      k.mesh.material.uniforms.staerke.value = 0.06 * kegelAn * klemme(k.eintrag.licht.intensity / k.eintrag.regel.staerke, 0, 2);
      k.mesh.material.uniforms.farbe.value.copy(k.eintrag.licht.color);
    }
    // Nebel (nur wenn die Produktion keinen eigenen hat)
    if (z.eigenerNebel && szene.fog) {
      szene.fog.color.copy(mixFarbe((r) => farbe(r.nebelFarbe ?? '#0b0e18')));
      szene.fog.density = mix((r) => r.nebel ?? 0);
    }
    // Belichtung
    this.renderer.toneMappingExposure = this.belichtungBasis * mix((r) => r.belichtung ?? 1);
    // Reflexionen: zwei staerkste Zonen
    const ord = w.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
    const A = z.zonen[ord[0][1]], B = z.zonen[(ord[1] ?? ord[0])[1]];
    const U = this.U;
    U.vqEnvA.value = A.cube?.texture ?? null;
    U.vqEnvB.value = B.cube?.texture ?? U.vqEnvA.value;
    U.vqMix.value = ord[1] ? ord[1][0] / Math.max(ord[0][0] + ord[1][0], 1e-6) : 0;
    U.vqMaxLod.value = Math.log2(A.cube?.width ?? 64);
    U.vqBoxMinA.value.copy(A.box.min); U.vqBoxMaxA.value.copy(A.box.max); U.vqProbeA.value.copy(A.probe); U.vqBoxA.value = A.innen ? 1 : 0;
    U.vqBoxMinB.value.copy(B.box.min); U.vqBoxMaxB.value.copy(B.box.max); U.vqProbeB.value.copy(B.probe); U.vqBoxB.value = B.innen ? 1 : 0;
    U.vqReflexion.value = mix((r) => r.reflexion ?? 1);
    for (const [m, info] of z.patch) {
      if (m.userData.vqStd && A.cube) { m.envMap = A.cube.texture; m.envMapIntensity = info.k.staerke * U.vqReflexion.value; }
    }
    // Grading/Bloom fuer den Abschluss
    this._grading = {
      temperatur: mix((r) => r.grading?.temperatur ?? 0),
      tonung: mix((r) => r.grading?.tonung ?? 0),
      schatten: mixFarbe((r) => farbe(r.grading?.schatten ?? '#808080')),
      lichter: mixFarbe((r) => farbe(r.grading?.lichter ?? '#808080')),
      bloom: mix((r) => r.bloom ?? 1),
    };
    this._kamera = kamera;
    this.v2?.vorBild(z, kamera, w); // Upgrade v2 (nur mit Schalter)
    return z;
  }

  // ------------------------------------------------------------------ Rendern (Buehnen-Weg)
  _baueComposer(szene, kamera) {
    const P = this.P, b = this.b, R = this.renderer;
    const ss = P.ssaa ?? 1;
    const W = b.breite, H = b.hoehe;
    const rt = new THREE.WebGLRenderTarget(W * ss, H * ss, { type: THREE.HalfFloatType, samples: P.msaa ?? 0 });
    const c = new EffectComposer(R, rt);
    c.setPixelRatio(ss);
    c.setSize(W, H);
    this.renderPass = new RenderPass(szene, kamera);
    c.addPass(this.renderPass);
    if (P.ao?.an && !this.aus.has('ao')) {
      const ao = new GTAOFest(szene, kamera, W * ss, H * ss);
      ao.output = GTAOPass.OUTPUT.Default;
      ao.blendIntensity = P.ao.staerke;
      ao.updateGtaoMaterial({ radius: P.ao.radius, distanceExponent: 1.2, thickness: P.ao.dicke, scale: 1, samples: P.ao.samples, distanceFallOff: 1 });
      ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1, rings: 2, samples: P.ao.entrauschen });
      c.addPass(ao);
      this.aoPass = ao;
    }
    if (P.dof?.an) {
      this.dofPass = new BokehPass(szene, kamera, { focus: 3, aperture: P.dof.blende, maxblur: P.dof.maxUnschaerfe });
      this.dofPass.enabled = false;
      c.addPass(this.dofPass);
    }
    if (P.bloom?.an && !this.aus.has('bloom')) {
      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(W * ss, H * ss), P.bloom.staerke, P.bloom.radius, P.bloom.schwelle);
      c.addPass(this.bloomPass);
    }
    c.addPass(this.v2?.ausgabePass?.(W * ss, H * ss) ?? new OutputPass()); // v2 grading ersetzt nur mit Schalter
    if (P.post?.an && !this.aus.has('post')) {
      const f = new ShaderPass(FinishShader);
      f.uniforms.texel.value.set(1 / (W * ss), 1 / (H * ss));
      f.uniforms.aufl.value.set(W, H);
      c.addPass(f);
      this.finishPass = f;
    }
    this.composer = c;
  }

  /** Rendert ein Bild mit allen Effekten des Profils (Ersatz fuer renderer.render). */
  render(szene, kamera, n = this._bild) {
    this._bild = n;
    this.vorBild(szene, kamera);
    if (!this.composer) this._baueComposer(szene, kamera);
    this.renderPass.scene = szene; this.renderPass.camera = kamera;
    if (this.aoPass) { this.aoPass.scene = szene; this.aoPass.camera = kamera; }
    const G = this._grading;
    if (this.bloomPass) this.bloomPass.strength = this.P.bloom.staerke * G.bloom;
    if (this.dofPass) {
      this.dofPass.enabled = !!this._fokus;
      if (this._fokus) {
        this.dofPass.scene = szene; this.dofPass.camera = kamera;
        this.dofPass.uniforms.focus.value = kamera.position.distanceTo(this._fokus);
        if (this._blende) this.dofPass.uniforms.aperture.value = this._blende;
      }
    }
    if (this.finishPass) {
      const u = this.finishPass.uniforms, p = this.P.post, F = this.cfg.farbe;
      u.bild.value = n;
      u.korn.value = p.korn; u.vignette.value = p.vignette; u.ca.value = p.ca; u.schaerfe.value = p.schaerfe;
      u.saettigung.value = F.saettigung ?? 1; u.kontrast.value = F.kontrast ?? 1;
      u.temperatur.value = G.temperatur; u.tonung.value = G.tonung;
      u.schattenFarbe.value.copy(G.schatten); u.lichterFarbe.value.copy(G.lichter);
    }
    this.v2?.vorRender(szene, kamera, n); // Upgrade v2 (nur mit Schalter)
    this._imRender = true;
    try { this.composer.render(0); } finally { this._imRender = false; }
  }

  /** Fuer Produktionen mit eigenem Composer: AO + Bloom hinter deren RenderPass einsetzen. */
  erweitereComposer(composer, renderPass) {
    const P = this.P, b = this.b;
    let i = composer.passes.indexOf(renderPass) + 1;
    if (P.ao?.an) {
      const ao = new GTAOFest(renderPass.scene, renderPass.camera, b.breite, b.hoehe);
      ao.blendIntensity = P.ao.staerke;
      ao.updateGtaoMaterial({ radius: P.ao.radius, distanceExponent: 1.2, thickness: P.ao.dicke, scale: 1, samples: P.ao.samples });
      ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: P.ao.entrauschen });
      composer.insertPass(ao, i++);
      const r = ao.render.bind(ao);
      ao.render = (...a) => { ao.scene = renderPass.scene; ao.camera = renderPass.camera; return r(...a); };
    }
    if (P.bloom?.an) composer.insertPass(new UnrealBloomPass(new THREE.Vector2(b.breite, b.hoehe), P.bloom.staerke, P.bloom.radius, P.bloom.schwelle), i++);
    return composer;
  }

  // ------------------------------------------------------------------ Szenen-QA
  /** Bericht ueber die zuletzt gerenderte Szene: [{stufe: ERROR|WARNING|INFO|PASS, pruefung, text}] */
  bericht(szene = this.b.szene) {
    const z = this.szenen.get(szene);
    const out = [];
    const add = (stufe, pruefung, text) => out.push({ stufe, pruefung, text });
    if (!z) { add('ERROR', 'engine', 'Szene wurde nie vorbereitet'); return { profil: this.profil, eintraege: out }; }
    const lichter = [];
    szene.traverse((o) => { if (o.isLight && sichtbar(o)) lichter.push(o); });
    const direkt = lichter.filter((l) => !l.isHemisphereLight && !l.isAmbientLight && !l.isLightProbe && l.intensity > 0);
    const schatten = direkt.filter((l) => l.castShadow);
    const leuchtend = z.weltMeshes.filter((o) => mats(o).some((m) => m.emissive && m.emissive.getHex() && m.emissiveIntensity > 0));
    if (!direkt.length && !leuchtend.length) add('ERROR', 'licht', 'keine Lichtquelle (weder Licht noch leuchtendes Objekt)');
    else if (!direkt.length) add('WARNING', 'licht', 'nur Umgebungslicht, kein gerichtetes/Punkt-Licht');
    else add('PASS', 'licht', `${direkt.length} Lichter an (${direkt.filter((l) => l.userData.vqIntern).length} von der Engine an leuchtenden Objekten)`);
    if (!schatten.length) add('WARNING', 'schatten', 'kein Licht wirft Schatten');
    else add('PASS', 'schatten', `${schatten.length} Schattenlichter, Radius ${this.P.schatten.radius}, Karten ${this.P.schatten.groesse}`);
    const ohneEmpfang = z.weltMeshes.filter((o) => !o.receiveShadow && !mats(o).some((m) => m.transparent)).length;
    const anteil = ohneEmpfang / Math.max(z.weltMeshes.length, 1);
    if (anteil > 0.5) add('WARNING', 'schatten', `${Math.round(anteil * 100)} % der Welt-Objekte empfangen keine Schatten (receiveShadow)`);
    else add('PASS', 'schatten', `Schattenempfang ${Math.round((1 - anteil) * 100)} % der Welt-Objekte`);
    const ohneLicht = leuchtend.filter((o) => /^licht_/.test(o.name) && !z.praktisch.some((p) => p.quelle === o)
      && !direkt.some((l) => !l.userData.vqIntern && l.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3())) < 1));
    if (ohneLicht.length) add('INFO', 'licht', `leuchtende Objekte ohne echtes Licht (Absicht pruefen): ${ohneLicht.slice(0, 8).map((o) => o.name).join(', ')}`);
    // Materialien
    let kaputt = 0, unsichtbar = 0, zuHell = 0;
    for (const o of z.weltMeshes) for (const m of mats(o)) {
      if (m.color && !Number.isFinite(m.color.r + m.color.g + m.color.b)) kaputt++;
      if (m.transparent && m.opacity <= 0.001 && sichtbar(o)) unsichtbar++;
      if ((m.emissiveIntensity ?? 0) > 12) zuHell++;
    }
    if (kaputt) add('ERROR', 'material', `${kaputt} Materialien mit ungueltiger Farbe (NaN)`);
    if (unsichtbar) add('WARNING', 'material', `${unsichtbar} sichtbare Objekte mit Deckkraft 0`);
    if (zuHell) add('WARNING', 'material', `${zuHell} Materialien mit Leuchtstaerke > 12 (Ueberstrahlen)`);
    if (!kaputt && !unsichtbar && !zuHell) add('PASS', 'material', 'Materialien plausibel');
    const refl = [...z.patch.values()].filter((i) => i && i.k.staerke > 0);
    const proKlasse = {};
    for (const i of refl) proKlasse[i.k.name] = (proKlasse[i.k.name] ?? 0) + 1;
    add('INFO', 'reflexion', `Spiegelnde Materialien: ${Object.entries(proKlasse).map(([k, v]) => `${k} ${v}`).join(', ') || 'keine'}`);
    for (const zz of z.zonen) if (zz.cube && zz.mittel && !(zz.mittel.x + zz.mittel.y + zz.mittel.z > 1e-5)) add('WARNING', 'reflexion', `Aufnahme der Zone ${zz.typ} ist schwarz (Reflexion/indirektes Licht fehlen)`);
    // Bloom / Belichtung / Kamera
    const bloom = this.P.bloom?.an ? this.P.bloom.staerke * (this._grading?.bloom ?? 1) : 0;
    if (bloom > 0.6) add('WARNING', 'bloom', `Bloom-Staerke ${bloom.toFixed(2)} zu hoch (> 0,6)`);
    else add('PASS', 'bloom', `Bloom ${bloom.toFixed(2)}`);
    const bel = this.renderer.toneMappingExposure;
    if (bel > 2.5 || bel < 0.4) add('WARNING', 'belichtung', `Belichtung ${bel.toFixed(2)} ungewoehnlich`);
    else add('PASS', 'belichtung', `AgX, Belichtung ${bel.toFixed(2)}`);
    const k = this._kamera;
    if (k) {
      if (k.fov < 12 || k.fov > 95) add('WARNING', 'kamera', `Bildwinkel ${k.fov.toFixed(0)} Grad: Verzerrung moeglich`);
      if (this.P.dof?.an && !this._fokus) add('INFO', 'kamera', 'Tiefenschaerfe verfuegbar, aber kein Fokuspunkt gesetzt (vq.fokus)');
      else if (this._fokus) add('PASS', 'kamera', `Fokus auf ${k.position.distanceTo(this._fokus).toFixed(2)} m`);
    }
    const temp = z.praktisch.length ? z.praktisch[0].licht.color : null;
    add('INFO', 'umgebung', `Zonen: ${z.zonen.map((zz) => `${zz.typ}(${zz.quelle})`).join(', ')} | aktuell: ${this.letzteGewichte.filter((g) => g.gewicht > 0.01).map((g) => `${g.typ} ${g.gewicht}`).join(', ')}`);
    if (temp) add('INFO', 'farbtemperatur', `praktische Lichter z. B. rgb(${temp.r.toFixed(2)}, ${temp.g.toFixed(2)}, ${temp.b.toFixed(2)})`);
    return { profil: this.profil, zonen: z.zonen.map((zz) => ({ typ: zz.typ, rig: zz.name, quelle: zz.quelle, min: zz.box.min.toArray().map((v) => +v.toFixed(2)), max: zz.box.max.toArray().map((v) => +v.toFixed(2)) })),
      praktisch: z.praktisch.map((p) => ({ name: p.quelle.name, art: p.regel.art, staerke: +p.licht.intensity.toFixed(3), schatten: p.licht.castShadow, zone: p.zone?.typ ?? null })),
      eintraege: out };
  }
}
