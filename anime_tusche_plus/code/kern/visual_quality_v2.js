// visual_quality_v2.js – Upgrade v2 der Visual Quality Engine (14.12.2026, opt-in, je Modul ein Schalter).
// Wird NUR geladen, wenn ?vq2=… oder erstelleBuehne({ vq2: … }) gesetzt ist (sonst bleibt jedes Bild exakt wie v1).
// Schalter (Komma-Liste oder 'alle'):  licht | grading | material | dekor
//   licht    – Licht-Rig v2: Fuelllicht schwaecher + kuehler, Hauptlicht staerker + neutral, weiche gerichtete Schatten,
//              Schatten fuer die naechsten Lampen (Licht-Pfuetzen mit Abfall), AO auch in PREVIEW, Ecken dunkler
//   grading  – Farbe v2: eigene Ausgabe (Tonemapping + Grading) nur fuer die WELT; Figuren-Pixel bekommen exakt die
//              v1-Kette (AgX + v1-Grading) ueber eine Figuren-Maske -> Figuren bleiben pixelgleich. Weissabgleich (Gelbstich
//              raus), S-Kurve, Vibrance statt pauschaler Saettigung, warm/kalt-Trennung, Lichter weich (keine Ausbrenner)
//   material – strukturierte Oberflaechen ohne neue Texturen: prozedurale Maserung/Putz/Gewebe/Buerstung/Fliesen-Rauheit
//              (Weltkoordinaten, triplanar, Bump + Rauheit + leichte Albedo-Variation), Klassen aus visual_quality.json v2
//   dekor    – Tiefe: Dunst in die Ferne (Tiefennebel nur Welt), Requisiten-Bibliothek (Blender -> vq_requisiten.glb)
//              per vq.dekor(...) platzieren
// Alle Werte: visual_quality.json -> "v2". Figuren (THREE.Bone, SkinnedMesh, userData.vqFigur) werden nie veraendert.
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { klemme } from './zeit.js';

export const MODULE = ['licht', 'grading', 'material', 'dekor'];

const istFigur = (o) => { for (let p = o; p; p = p.parent) if (p.isBone || p.isSkinnedMesh || p.userData?.vqFigur) return true; return false; };
const mats = (o) => [].concat(o.material).filter(Boolean);
const sichtbar = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };

export function leseSchalter(w) {
  const s = new Set(String(w ?? '').toLowerCase().split(/[,+ ]+/).map((x) => x.replace(/_v2$/, '')).filter(Boolean));
  if (s.has('alle') || s.has('all') || s.has('1') || s.has('an')) return new Set(MODULE);
  return new Set([...s].filter((x) => MODULE.includes(x)));
}

export function installiereV2(vq, wunsch) {
  const sw = leseSchalter(wunsch);
  if (!sw.size) return null;
  sw._roh = String(wunsch);
  const v2 = new V2(vq, sw);
  vq.v2 = v2;
  // bequeme API an der Engine
  vq.stimmung = (name) => { v2.stimmung(name); return vq; };
  vq.dekor = (...a) => v2.dekor(...a);
  window.vq2 = v2;
  return v2;
}

// ============================================================================================== Ausgabe-Shader (grading)
// Eingang: lineares HDR-Bild (nach AO/Bloom/DOF). Welt: Weissabgleich -> Belichtung -> Tonemapping (Neutral|AgX) -> S-Kurve,
// Vibrance, Split-Toning. Figuren (Maske): AgX + exakt die v1-Grading-Formel (FinishShader), damit sie wie v1 aussehen.
// Danach laeuft der v1-FinishShader nur noch mit Schaerfe/CA/Vignette/Korn (Grading-Werte neutral).
function ausgabeMaterial() {
  return new THREE.RawShaderMaterial({
    name: 'vq2_ausgabe',
    uniforms: {
      tDiffuse: { value: null }, tMaske: { value: null }, maskeAn: { value: 0 },
      toneMappingExposure: { value: 1 }, weltBelichtung: { value: 1 }, agxWelt: { value: 0 }, weltVignette: { value: 0 },
      wb: { value: new THREE.Vector3(1, 1, 1) },
      kurve: { value: 1 }, pivot: { value: 0.45 }, vibrance: { value: 0 }, saettigung: { value: 1 },
      schattenTon: { value: new THREE.Color(0.5, 0.5, 0.5) }, lichterTon: { value: new THREE.Color(0.5, 0.5, 0.5) }, tonung: { value: 0 },
      schwarz: { value: 0 }, lichterWeich: { value: 0 },
      // v1-Werte (Figuren-Pfad)
      v1Sat: { value: 1 }, v1Kontrast: { value: 1 }, v1Temp: { value: 0 }, v1Tonung: { value: 0 },
      v1Schatten: { value: new THREE.Color(0.5, 0.5, 0.5) }, v1Lichter: { value: new THREE.Color(0.5, 0.5, 0.5) },
    },
    vertexShader: /* glsl */`
      precision highp float;
      uniform mat4 modelViewMatrix; uniform mat4 projectionMatrix;
      attribute vec3 position; attribute vec2 uv; varying vec2 vUv;
      void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      precision highp float;
      uniform sampler2D tDiffuse; uniform sampler2D tMaske; uniform float maskeAn;
      uniform float weltBelichtung, agxWelt, weltVignette;
      uniform vec3 wb; uniform float kurve, pivot, vibrance, saettigung, tonung, schwarz, lichterWeich;
      uniform vec3 schattenTon, lichterTon;
      uniform float v1Sat, v1Kontrast, v1Temp, v1Tonung; uniform vec3 v1Schatten, v1Lichter;
      #include <tonemapping_pars_fragment>
      #include <colorspace_pars_fragment>
      varying vec2 vUv;
      float luma(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
      vec3 srgb(vec3 c){ return sRGBTransferOETF(vec4(c, 1.0)).rgb; }
      // v1-Kette (identisch zu FinishShader in visual_quality.js)
      vec3 v1Grading(vec3 c){
        c *= vec3(1.0 + v1Temp, 1.0, 1.0 - v1Temp);
        float l = luma(c);
        vec3 ton = mix(v1Schatten, v1Lichter, smoothstep(0.08, 0.7, l));
        c = mix(c, c * (ton * 2.0), v1Tonung * (1.0 - abs(l - 0.45)));
        c = (c - 0.42) * v1Kontrast + 0.42;
        l = luma(c);
        return mix(vec3(l), c, v1Sat);
      }
      float sKurve(float x){
        x = clamp(x, 0.0, 1.0);
        return x < pivot ? pivot * pow(x / pivot, kurve) : 1.0 - (1.0 - pivot) * pow((1.0 - x) / (1.0 - pivot), kurve);
      }
      vec3 v2Grading(vec3 c){
        // Schwarzpunkt (satte Schatten ohne Absaufen)
        c = max(c - schwarz, 0.0) / (1.0 - schwarz);
        // S-Kurve auf der Helligkeit, Farbabstand bleibt (keine Farbverschiebung)
        float l = luma(c);
        c += sKurve(l) - l;
        // Split-Toning: kuehle Schatten, warme Lichter (Overlay um Mittelgrau, schwach)
        l = clamp(luma(c), 0.0, 1.0);
        vec3 ton = mix(schattenTon, lichterTon, smoothstep(0.1, 0.75, l));
        c = mix(c, c * ton * 2.0, tonung * (1.0 - abs(l - 0.45)));
        // Vibrance (wenig gesaettigte Farben staerker) + Saettigung
        l = luma(c);
        float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
        float s = (mx - mn) / max(mx, 1e-4);
        c = mix(vec3(l), c, saettigung * (1.0 + vibrance * (1.0 - s) * (1.0 - s)));
        // Lichter weich (nichts brennt weiss aus)
        vec3 k = vec3(1.0 - lichterWeich * 0.5);
        c = mix(c, k + (1.0 - k) * (1.0 - exp(-(c - k) / max(1.0 - k, 1e-3))), step(k, c));
        return clamp(c, 0.0, 1.0);
      }
      void main(){
        vec3 hdr = texture2D(tDiffuse, vUv).rgb;
        float m = maskeAn > 0.5 ? texture2D(tMaske, vUv).a : 0.0;
        // Figuren: v1 (AgX mit Produktions-Belichtung)
        vec3 fig = v1Grading(srgb(AgXToneMapping(hdr)));
        // Welt: v2
        vec3 w = hdr * wb * weltBelichtung;
        vec3 tw = agxWelt > 0.5 ? AgXToneMapping(w) : NeutralToneMapping(w);
        vec3 welt = v2Grading(srgb(tw));
        welt *= mix(1.0, smoothstep(0.85, 0.2, length((vUv - 0.5) * vec2(0.8, 1.0))), weltVignette);   // nur Welt, Figuren bleiben hell
        gl_FragColor = vec4(mix(welt, fig, clamp(m, 0.0, 1.0)), 1.0);
      }`,
  });
}

// Tiefendunst (dekor): additiv-gemischter Nebel aus dem Tiefenpuffer, nur Welt (Figuren-Maske spart aus)
// – wird als Nebel ueber scene.fog geloest (siehe _dunst), kein eigener Pass noetig.

// ============================================================================================== Material-Patch (material)
// Prozedurale Struktur im Fragment-Shader: Welt-Position (triplanar), Hoehe h -> Bump (Bildschirm-Ableitungen),
// Rauheit +/- und Albedo +/-. Feine Frequenzen werden mit fwidth ausgeblendet (kein Flimmern in der Ferne).
const MAT_GLSL = /* glsl */`
  varying vec3 vVqW; varying vec3 vVqN;
  uniform float vq2Bump, vq2Albedo, vq2Rau, vq2Skala, vq2HolzBump, vq2HolzAlbedo; uniform vec3 vq2Achse;
  float vq2h(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vq2n(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(vq2h(i), vq2h(i + vec3(1,0,0)), f.x), mix(vq2h(i + vec3(0,1,0)), vq2h(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(vq2h(i + vec3(0,0,1)), vq2h(i + vec3(1,0,1)), f.x), mix(vq2h(i + vec3(0,1,1)), vq2h(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float vq2fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++) { s += a * vq2n(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }
  // Fade fuer Frequenz f (Perioden pro Meter) nach Pixelgroesse
  float vq2fade(float f){ float px = length(fwidth(vVqW)); return 1.0 - smoothstep(0.25, 0.6, px * f); }
  // Hoehe + Albedo-Faktor + Rauheits-Delta je Art
  vec3 vq2Feld(int art, vec3 p, vec3 n){
    float h = 0.0, a = 0.0, r = 0.0;
#if VQ2_ART == 1 || VQ2_ART == 2
    if (art == 1) { // Holz: Maserung entlang der Achse (Linien quer), verwirbelt
      vec3 ax = normalize(vq2Achse - n * dot(vq2Achse, n) + 1e-4);
      vec3 q = p - ax * dot(p, ax);                       // Abstand quer zur Faser
      float w = vq2fbm(p * vec3(2.0) + ax * dot(p, ax) * 0.6) * 1.6;
      float lin = sin((dot(q, vec3(1.0)) * 38.0 + w * 6.0)) * 0.5 + 0.5;
      float fein = vq2n(p * 120.0 + ax * dot(p, ax) * -90.0);
      float f1 = vq2fade(38.0), f2 = vq2fade(120.0);
      h = (lin * 0.6 * f1 + fein * 0.4 * f2);
      a = (lin - 0.5) * 0.9 * f1 + (vq2fbm(p * 3.0) - 0.5) * 0.6;
      r = (lin - 0.5) * 0.12 * f1;
    }
#endif
#if VQ2_ART == 2
    if (art == 2) { // Putz/Farbe: weiche Flecken + feines Korn
      float g = vq2fbm(p * 1.4), k = vq2n(p * 90.0);
      h = vq2fbm(p * 18.0) * 0.7 * vq2fade(18.0) + k * 0.3 * vq2fade(90.0);
      a = (g - 0.5) * 0.8 + (vq2n(p * 6.0) - 0.5) * 0.25;
      r = (g - 0.5) * 0.15;
    }
#endif
#if VQ2_ART == 3
    if (art == 3) { // Stoff: Gewebe (zwei Richtungen) + Flaum
      vec3 t = normalize(cross(n, abs(n.y) < 0.9 ? vec3(0,1,0) : vec3(1,0,0))), b = cross(n, t);
      float f = 260.0, fd = vq2fade(f);
      float web = (sin(dot(p, t) * f) * sin(dot(p, b) * f)) * 0.5 + 0.5;
      h = web * fd * 0.7 + vq2fbm(p * 30.0) * 0.3 * vq2fade(30.0);
      a = (vq2fbm(p * 4.0) - 0.5) * 0.7 + (web - 0.5) * 0.25 * fd;
      r = 0.0;
    }
#endif
#if VQ2_ART == 4
    if (art == 4) { // Metall gebuerstet: Streifen entlang der Achse
      vec3 ax = normalize(vq2Achse - n * dot(vq2Achse, n) + 1e-4);
      float s = vq2n((p - ax * dot(p, ax)) * 400.0 + ax * dot(p, ax) * 3.0);
      h = s * vq2fade(400.0);
      a = (vq2fbm(p * 5.0) - 0.5) * 0.4;
      r = (s - 0.5) * 0.25 * vq2fade(400.0) + (vq2fbm(p * 2.0) - 0.5) * 0.15;
    }
#endif
#if VQ2_ART == 5
    if (art == 5) { // glatt/Fliese/Glanz: leichte Wellen + Flecken (Rauheit)
      h = vq2fbm(p * 8.0) * vq2fade(8.0);
      a = (vq2fbm(p * 2.5) - 0.5) * 0.35;
      r = (vq2fbm(p * 5.0 + 3.0) - 0.5) * 0.3;
    }
#endif
#if VQ2_ART == 6
    if (art == 6) { // Stein/Beton/Asphalt: grob + Poren
      h = vq2fbm(p * 6.0) * 0.6 * vq2fade(6.0) + vq2n(p * 70.0) * 0.4 * vq2fade(70.0);
      a = (vq2fbm(p * 2.0) - 0.5) * 0.9 + (vq2n(p * 25.0) - 0.5) * 0.3;
      r = (vq2fbm(p * 3.0) - 0.5) * 0.12;
    }
#endif
    return vec3(h, a, r);
  }
  // Farbton (0..1) und Saettigung einer Farbe
  vec2 vq2hs(vec3 c){ float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), d = mx - mn;
    float h = 0.0; if (d > 1e-4) { if (mx == c.r) h = mod((c.g - c.b) / d, 6.0); else if (mx == c.g) h = (c.b - c.r) / d + 2.0; else h = (c.r - c.g) / d + 4.0; }
    return vec2(h / 6.0, mx > 1e-4 ? d / mx : 0.0); }
  // Feld in 3D-Weltkoordinaten (kein UV noetig). Sammelmaterial (putz) mit holzfarbener Vertexfarbe -> Holzmaserung.
  vec3 vq2Triplanar(vec3 p, vec3 n, vec3 grund){
    vec3 f = vq2Feld(VQ2_ART, p * vq2Skala, n);
#if VQ2_ART == 2
    if (vq2HolzAlbedo > 0.0) {
      vec2 hs = vq2hs(grund); float v = max(grund.r, max(grund.g, grund.b));
      float holz = smoothstep(0.045, 0.065, hs.x) * (1.0 - smoothstep(0.105, 0.125, hs.x)) * smoothstep(0.25, 0.35, hs.y) * (1.0 - smoothstep(0.75, 0.85, hs.y)) * smoothstep(0.04, 0.08, v);
      if (holz > 0.0) {
        vec3 h = vq2Feld(1, p * vq2Skala, n);
        h.x *= vq2HolzBump / max(vq2Bump, 1e-3); h.y *= vq2HolzAlbedo / max(vq2Albedo, 1e-3); h.z *= 1.5;
        f = mix(f, h, holz);
      }
    }
#endif
    return f;
  }
`;

// ============================================================================================== V2
class V2 {
  constructor(vq, sw) {
    this.vq = vq;
    this.sw = sw;
    this.dbg = /dbg/.test(String(sw._roh ?? ''));
    this.C = vq.cfg.v2 ?? {};
    // Presets (z. B. kino): Schalter-Wort im Wunsch ('alle+kino') -> Werte ueber v2 legen
    const misch = (a, b) => { const o = Array.isArray(a) ? [...a] : { ...a }; for (const [k, v] of Object.entries(b ?? {})) o[k] = (v && typeof v === 'object' && !Array.isArray(v) && a?.[k] && typeof a[k] === 'object') ? misch(a[k], v) : v; return o; };
    this.presets = Object.keys(this.C.presets ?? {}).filter((n) => new RegExp(`(^|[,+ ])${n}([,+ ]|$)`).test(String(sw._roh ?? '').toLowerCase()));
    for (const n of this.presets) this.C = misch(this.C, this.C.presets[n]);
    this.an = (m) => this.sw.has(m);
    this._stimmung = this.C.grading?.standard ?? 'neutral';
    this._lichter = new Map();
    this._maske = null;
    this._dekorGlb = null;
    this.P0 = vq.P;
    // Profil-Ergaenzungen (vor dem Composer, bevor die Produktion vq.P klont)
    const P = JSON.parse(JSON.stringify(vq.P));
    if (this.an('licht')) {
      const L = this.C.licht ?? {};
      const aoV = L.ao?.[vq.profil];
      if (aoV) P.ao = { ...(P.ao ?? {}), ...aoV, an: true };
      const sR = L.schattenRadius?.[vq.profil];
      if (sR !== undefined) P.schatten = { ...P.schatten, radius: Math.max(P.schatten.radius, sR) };
      const ps = L.punktSchatten?.[vq.profil];
      if (ps !== undefined) P.schatten = { ...P.schatten, punktSchatten: ps, punktGroesse: Math.max(P.schatten.punktGroesse, L.punktGroesse ?? 512) };
    }
    vq.P = P;
    console.log(`[VQ2] Upgrade v2 aktiv: ${[...sw].join(', ')}${this.presets.length ? ' + ' + this.presets.join(', ') : ''} (Profil ${vq.profil})`);
  }

  stimmung(name) { this._stimmung = name || (this.C.grading?.standard ?? 'neutral'); }

  // ---------------------------------------------------------------- einmal je Szene
  bereiteSzene(z) {
    if (this.an('material')) this._materialien(z);
  }

  // ---------------------------------------------------------------- je Bild (nach dem v1-Rig)
  vorBild(z, kamera, w) {
    if (this.an('licht')) this._licht(z, kamera, w);
    if (this.an('dekor')) this._dunst(z, kamera);
  }

  // Basiswert merken: hat die Produktion seit unserem letzten Setzen nichts geaendert, gilt der alte Basiswert
  _basis(o, key, wert, istFarbe = false) {
    const e = this._lichter.get(o) ?? {};
    this._lichter.set(o, e);
    const g = e[key];
    const gleich = g && (istFarbe ? g.gesetzt.equals(wert) : Math.abs(g.gesetzt - wert) < 1e-6);
    if (!gleich) e[key] = { basis: istFarbe ? wert.clone() : wert, gesetzt: istFarbe ? wert.clone() : wert };
    return e[key];
  }
  _setze(o, key, eintrag, neu, istFarbe = false) {
    if (istFarbe) { o[key].copy(neu); eintrag.gesetzt.copy(neu); } else { o[key] = neu; eintrag.gesetzt = neu; }
  }

  _licht(z, kamera, w) {
    if (this.dbg && !this._dbg) { this._dbg = 1; const l = []; z.szene.traverse((o) => { if (o.isLight) l.push(`${o.type} ${o.name} I=${o.intensity.toFixed(2)} vis=${sichtbar(o)} sch=${o.castShadow} p=${o.getWorldPosition(new THREE.Vector3()).toArray().map((v) => v.toFixed(1))}`); }); console.log('[VQ2dbg] ' + l.join(' | ')); }
    const L = this.C.licht ?? {};
    const szene = z.szene;
    const kamPos = kamera.getWorldPosition(new THREE.Vector3());
    const punkte = [];
    const kuehl = new THREE.Color(L.fuellFarbe ?? '#c3d3f2');
    const neutral = new THREE.Color(L.hauptFarbe ?? '#fff6ea');
    szene.traverse((o) => {
      if (!o.isLight || o.userData.vqIntern || /^vq_/.test(o.name) || o.isLightProbe || !sichtbar(o)) return;
      if (o.isHemisphereLight) {
        const ei = this._basis(o, 'intensity', o.intensity);
        this._setze(o, 'intensity', ei, ei.basis * (L.fuellFaktor ?? 0.6));
        const ec = this._basis(o, 'color', o.color, true);
        this._setze(o, 'color', ec, ec.basis.clone().lerp(kuehl, L.fuellKuehl ?? 0.35), true);
      } else if (o.isAmbientLight) {
        const ei = this._basis(o, 'intensity', o.intensity);
        this._setze(o, 'intensity', ei, ei.basis * (L.fuellFaktor ?? 0.6));
      } else if (o.isDirectionalLight) {
        const ei = this._basis(o, 'intensity', o.intensity);
        this._setze(o, 'intensity', ei, ei.basis * (L.hauptFaktor ?? 1.4));
        const ec = this._basis(o, 'color', o.color, true);
        this._setze(o, 'color', ec, ec.basis.clone().lerp(neutral, L.hauptNeutral ?? 0.5), true);
        if (o.castShadow) {
          o.shadow.radius = Math.max(o.shadow.radius, this.vq.P.schatten.radius);
          o.shadow.blurSamples = Math.max(o.shadow.blurSamples ?? 8, L.blurSamples ?? 16);
        }
      } else if (o.isPointLight || o.isSpotLight) {
        // Lampe mit sichtbarer Quelle (leuchtendes Objekt in der Naehe) = Hauptlicht mit Schatten,
        // sonst unsichtbares Fuelllicht der Produktion = schwaecher (sonst bleibt alles gleich hell)
        const praktisch = this._istPraktisch(z, o);
        const ei = this._basis(o, 'intensity', o.intensity);
        this._setze(o, 'intensity', ei, ei.basis * (praktisch ? (L.punktFaktor ?? 2) : (L.fuellPunktFaktor ?? 0.5)));
        o.userData.vq2Praktisch = praktisch;
        punkte.push(o);
      }
    });
    // Schatten fuer die naechsten K Lampen der Produktion (feste Anzahl -> keine Shader-Neuuebersetzung)
    const K = this.vq.P.schatten.punktSchatten ?? 0;
    if (K > 0 && L.produktionsSchatten !== false) {
      const g = this.vq.P.schatten.punktGroesse ?? 512;
      // Lampen mit sichtbarer Quelle zuerst; Anzahl Schattenlichter bleibt immer gleich (sonst Shader-Neuuebersetzung)
      const kand = punkte.map((l) => ({ l, d: l.getWorldPosition(new THREE.Vector3()).distanceTo(kamPos) + (l.userData.vq2Praktisch ? 0 : 500) + (l.intensity > 0 ? 0 : 1000) }))
        .sort((a, b) => a.d - b.d);
      kand.forEach((e, i) => {
        const l = e.l;
        if (!l.userData.vq2Sch) {
          l.userData.vq2Sch = true;
          l.shadow.mapSize.set(g, g); l.shadow.map?.dispose(); l.shadow.map = null;
          l.shadow.bias = -0.002; l.shadow.normalBias = 0.03; l.shadow.radius = L.punktRadius ?? 3;
          l.shadow.camera.near = L.punktNah ?? 0.12;
        }
        l.castShadow = i < K;
      });
    }
    // indirektes Licht und Umgebungslicht der Engine leicht anheben (Schatten saufen nicht ab)
    if (L.fenster?.an) this._fensterLicht(z, kamPos, L.fenster);
    if (z.probe) z.probe.intensity *= L.giFaktor ?? 1.2;
    if (z.himmel) { z.himmel.intensity *= L.fuellFaktor ?? 0.6; z.himmel.color.lerp(kuehl, L.fuellKuehl ?? 0.35); }
  }

  // Gerichtetes Tageslicht durchs Fenster (Preset kino): EIN Spot mit Schatten (feste Anzahl -> keine Neuuebersetzung),
  // steht draussen vor dem naechsten Fensterglas und faellt schraeg nach unten in den Raum (Lichtfleck + Sprossenschatten).
  _fensterLicht(z, kamPos, F) {
    if (!this._spot) {
      const s = new THREE.SpotLight(0xffffff, 0, 0, F.winkel ?? 0.55, F.weich ?? 0.85, 0);
      s.name = 'vq_fenster'; s.userData.vqIntern = true; s.castShadow = true;
      const g = F.groesse ?? 2048; s.shadow.mapSize.set(g, g);
      s.shadow.bias = -0.0004; s.shadow.normalBias = 0.02; s.shadow.camera.near = 0.3; s.shadow.camera.far = 20;
      this._spot = s; this._spotZiel = new THREE.Object3D(); this._spotZiel.name = 'vq_fenster_ziel'; s.target = this._spotZiel;
    }
    const s = this._spot;
    if (s.parent !== z.szene) { z.szene.add(s); z.szene.add(this._spotZiel); }
    if (!z.vq2Glas) {
      const re = new RegExp(F.muster ?? 'glas_fenster', 'i');
      z.vq2Glas = [];
      for (const o of z.weltMeshes) {
        const n = o.name + ' ' + mats(o).map((m) => m.name).join(' ');
        if (/regen|aussen_/.test(n)) o.castShadow = false;            // Regentropfen/Aussenbild werfen keinen Schatten
        if (re.test(n)) { o.castShadow = false; z.vq2Glas.push(new THREE.Box3().setFromObject(o)); }
      }
    }
    let best = null, bd = F.reichweite ?? 12;
    for (const b of z.vq2Glas) { const d = b.distanceToPoint(kamPos); if (d < bd) { bd = d; best = b; } }
    const st = this._stimmung;
    const I = best ? (F.staerke?.[st] ?? F.staerke?.neutral ?? 2) : 0;
    s.intensity = I; s.visible = true;
    s.shadow.radius = this.vq.P.schatten.radius;
    if (!best) return;
    s.color.set(F.farbe?.[st] ?? F.farbe?.neutral ?? '#fff4e6');
    const c = best.getCenter(new THREE.Vector3()), gr = best.getSize(new THREE.Vector3());
    const n = gr.x < gr.z ? new THREE.Vector3(Math.sign(kamPos.x - c.x) || 1, 0, 0) : new THREE.Vector3(0, 0, Math.sign(kamPos.z - c.z) || 1);
    const seit = new THREE.Vector3(-n.z, 0, n.x).multiplyScalar(F.seitlich ?? 0.35);   // leicht schraeg -> Schatten laufen diagonal
    const A = F.abstand ?? 4.5, T = F.tiefe ?? 3.0;
    s.position.copy(c).addScaledVector(n, -A).addScaledVector(seit, -A).setY(c.y + (F.hoch ?? 2.2));
    this._spotZiel.position.copy(c).addScaledVector(n, T).addScaledVector(seit, T).setY(0);
    this._spotZiel.updateMatrixWorld();
  }

  _istPraktisch(z, l) {
    if (!z.vq2Leucht) {
      z.vq2Leucht = [];
      for (const o of z.weltMeshes) {
        const m = mats(o).find((mm) => mm.emissive && Math.max(mm.emissive.r, mm.emissive.g, mm.emissive.b) * (mm.emissiveIntensity ?? 1) > 0.05 && !mm.map && !mm.emissiveMap);
        if (m && !/aussen_|fenster|himmel|regen/.test(o.name + ' ' + m.name)) z.vq2Leucht.push(new THREE.Box3().setFromObject(o));
      }
      // Lampenschirme/Pendel werfen keinen eigenen Schatten (sonst harter Schirm-Schatten an Decke/Wand ueber der Lampe)
      for (const o of z.weltMeshes) if (/pendel|lampe|leuchte|schirm/i.test(o.name)) o.castShadow = false;
      z.vq2Cache = new Map();
    }
    const p = l.getWorldPosition(new THREE.Vector3());
    const key = p.toArray().map((v) => v.toFixed(2)).join(',');
    if (!z.vq2Cache.has(key)) z.vq2Cache.set(key, z.vq2Leucht.some((b) => b.distanceToPoint(p) < (this.C.licht?.praktischAbstand ?? 0.45)));
    return z.vq2Cache.get(key);
  }

  // ---------------------------------------------------------------- dekor: Dunst
  _dunst(z, kamera) {
    const D = this.C.dekor?.dunst;
    const f = z.szene.fog;
    if (!D || !f) return;
    // Innen: leichter Raumdunst ab ein paar Metern, aussen: Luftperspektive. Farbe = Fuelllicht (kuehl/hell).
    const innen = z.zonen.some((zz) => zz.innen && zz.box.containsPoint(kamera.getWorldPosition(new THREE.Vector3())));
    const d = innen ? D.innen : D.aussen;
    if (!d) return;
    if (f.isFog) { f.near = Math.min(f.near, d.nah); f.far = Math.min(f.far, d.fern); f.color.set(d.farbe); }
    else if (f.isFogExp2) { f.density = Math.max(f.density, d.dichte ?? 0); f.color.set(d.farbe); }
  }

  // ---------------------------------------------------------------- grading: Ausgabe-Pass + Figuren-Maske
  ausgabePass(Wp, Hp) {
    if (!this.an('grading')) return null;
    const pass = new ShaderPass(ausgabeMaterial());
    pass.needsSwap = true;
    this.ausgabe = pass;
    this._maske = new THREE.WebGLRenderTarget(Wp, Hp, { samples: this.vq.P.msaa ?? 0 });
    return pass;
  }

  _rendereMaske(szene, kamera) {
    const R = this.vq.renderer;
    this._tiefe ??= new THREE.MeshBasicMaterial({ colorWrite: false });
    const tausch = [], weg = [];
    szene.traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      if (istFigur(o)) {
        const m = mats(o)[0];
        // Hilfsflaechen der Figuren (weicher Bodenschatten, Umriss-Glow) gehoeren nicht zur Maske
        if (m && m.transparent && !(m.alphaTest > 0) && !m.isShaderMaterial) { weg.push(o); o.visible = false; }
        else if (m && m.isShaderMaterial && m.transparent) { weg.push(o); o.visible = false; }
        return;
      }
      if (mats(o).some((m) => m.transparent && m.opacity < 0.95) || o.userData.vqKegel) { weg.push(o); o.visible = false; return; }
      tausch.push([o, o.material]); o.material = this._tiefe;
    });
    const bg = szene.background, fog = szene.fog, rt0 = R.getRenderTarget();
    const cc = new THREE.Color(); R.getClearColor(cc); const ca = R.getClearAlpha();
    const sm = R.shadowMap.autoUpdate;
    szene.background = null; szene.fog = null; R.shadowMap.autoUpdate = false;
    this.vq._intern = true;
    try {
      R.setRenderTarget(this._maske); R.setClearColor(0x000000, 0); R.clear(); R.render(szene, kamera);
    } finally {
      this.vq._intern = false;
      R.setRenderTarget(rt0); R.setClearColor(cc, ca); R.shadowMap.autoUpdate = sm;
      szene.background = bg; szene.fog = fog;
      for (const [o, m] of tausch) o.material = m;
      for (const o of weg) o.visible = true;
    }
  }

  vorRender(szene, kamera, n) {
    if (!this.ausgabe) return;
    const vq = this.vq, G = vq._grading, F = vq.cfg.farbe, Gc = this.C.grading ?? {};
    const st = Gc.stimmungen?.[this._stimmung] ?? Gc.stimmungen?.neutral ?? {};
    const u = this.ausgabe.uniforms;
    // Figuren-Maske (nur wenn Figuren da sind)
    let figuren = false;
    szene.traverse((o) => { if (!figuren && o.isMesh && istFigur(o) && sichtbar(o)) figuren = true; });
    if (figuren && Gc.figurenWieV1 !== false) { this._rendereMaske(szene, kamera); u.tMaske.value = this._maske.texture; u.maskeAn.value = 1; }
    else u.maskeAn.value = 0;
    u.toneMappingExposure.value = vq.renderer.toneMappingExposure;
    u.weltBelichtung.value = (st.belichtung ?? 1) * (this.an('licht') ? (this.C.licht?.belichtung ?? 1) : 1);
    u.agxWelt.value = (Gc.tonemapping ?? 'neutral') === 'agx' ? 1 : 0;
    // Weissabgleich (linear): Temperatur (+ waermer / - kuehler) und Tint (+ magenta / - gruen)
    const t = st.temperatur ?? 0, ti = st.tint ?? 0;
    u.wb.value.set(1 + t * 0.5, 1 - ti * 0.5, 1 - t * 0.5).multiplyScalar(1 / ((1 + t * 0.5) * 0.2126 + (1 - ti * 0.5) * 0.7152 + (1 - t * 0.5) * 0.0722));
    u.kurve.value = st.kurve ?? 1.15; u.pivot.value = st.pivot ?? 0.45;
    u.vibrance.value = st.vibrance ?? 0.25; u.saettigung.value = st.saettigung ?? 1.0;
    u.schattenTon.value.set(st.schatten ?? '#808080'); u.lichterTon.value.set(st.lichter ?? '#808080'); u.tonung.value = st.tonung ?? 0;
    u.schwarz.value = st.schwarz ?? 0; u.lichterWeich.value = st.lichterWeich ?? 0.3;
    u.weltVignette.value = Gc.weltVignette ?? 0;
    if (Gc.kurveFaktor) u.kurve.value *= Gc.kurveFaktor;
    // v1-Kette fuer Figuren
    u.v1Sat.value = F.saettigung ?? 1; u.v1Kontrast.value = F.kontrast ?? 1;
    u.v1Temp.value = G?.temperatur ?? 0; u.v1Tonung.value = G?.tonung ?? 0;
    if (G) { u.v1Schatten.value.copy(G.schatten); u.v1Lichter.value.copy(G.lichter); }
    // Neutral-Tonemapping staucht Lichter weniger als AgX -> Bloom etwas zuruecknehmen (kein Lichthof-Klecks)
    if (vq.bloomPass) vq.bloomPass.strength *= Gc.bloomFaktor ?? 0.6;
    // v1-Finish macht danach nur noch Schaerfe/CA/Vignette/Korn
    const f = vq.finishPass?.uniforms;
    if (f) { f.saettigung.value = 1; f.kontrast.value = 1; f.temperatur.value = 0; f.tonung.value = 0; }
  }

  // ---------------------------------------------------------------- material
  _klasseV2(o, m) {
    const K = this.C.material?.klassen ?? {};
    const n = (m.name || '') + ' ' + o.name;
    for (const [name, k] of Object.entries(K)) {
      if (name.startsWith('_')) continue;
      k._re ??= new RegExp(k.muster, 'i');
      if (k._re.test(n)) return { name, ...k };
    }
    return null;
  }

  _materialien(z) {
    const ARTEN = { holz: 1, putz: 2, stoff: 3, metall: 4, glatt: 5, stein: 6 };
    for (const o of z.weltMeshes) {
      for (const m of mats(o)) {
        if (m.userData.vq2Mat !== undefined) continue;
        m.userData.vq2Mat = null;
        if (!(m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.isMeshToonMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) continue;
        if (m.transparent && m.opacity < 0.9) continue;
        if (m.emissive && Math.max(m.emissive.r, m.emissive.g, m.emissive.b) * (m.emissiveIntensity ?? 1) > 0.3) continue;
        if (m.map && !(this.C.material?.mitTextur)) continue; // Bilder/Poster/Fensterblicke nicht anfassen
        const k = this._klasseV2(o, m);
        if (!k || !ARTEN[k.art]) continue;
        m.userData.vq2Mat = k.name;
        const eigen = {
          vq2Bump: { value: k.bump ?? 0.3 }, vq2Albedo: { value: k.albedo ?? 0.1 },
          vq2Rau: { value: k.rau ?? 0.1 }, vq2Skala: { value: k.skala ?? 1 }, vq2Achse: { value: new THREE.Vector3(...(k.achse ?? [1, 0, 0])) },
          vq2HolzBump: { value: k.holzAusFarbe?.bump ?? 0 }, vq2HolzAlbedo: { value: k.holzAusFarbe?.albedo ?? 0 },
        };
        if (k.rauheit !== undefined && m.roughness !== undefined) m.roughness = k.rauheit;
        const alt = m.onBeforeCompile, altKey = m.customProgramCacheKey?.bind(m);
        m.customProgramCacheKey = () => (altKey ? altKey() : '') + '_vq2mat' + ARTEN[k.art];
        m.defines = { ...(m.defines ?? {}), VQ2_ART: ARTEN[k.art] };
        m.onBeforeCompile = (sh, r) => {
          alt?.call(m, sh, r);
          Object.assign(sh.uniforms, eigen);
          sh.vertexShader = sh.vertexShader
            .replace('#include <common>', '#include <common>\nvarying vec3 vVqW; varying vec3 vVqN;')
            .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n  vVqW = (modelMatrix * vec4(transformed, 1.0)).xyz; vVqN = normalize(mat3(modelMatrix) * objectNormal);');
          let fs = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + MAT_GLSL);
          // Albedo-Variation + Feld berechnen (nach der Grundfarbe)
          fs = fs.replace('#include <color_fragment>', `#include <color_fragment>
            vec3 vq2F = vq2Triplanar(vVqW, normalize(vVqN), diffuseColor.rgb);
            diffuseColor.rgb *= clamp(1.0 + vq2F.y * vq2Albedo, 0.6, 1.4);`);
          if (fs.includes('#include <roughnessmap_fragment>')) {
            fs = fs.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
              roughnessFactor = clamp(roughnessFactor + vq2F.z * vq2Rau * 4.0, 0.04, 1.0);`);
          }
          // Bump: Normale aus Bildschirm-Ableitungen der Hoehe (wie perturbNormalArb)
          fs = fs.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
            {
              vec3 vSigmaX = normalize(dFdx(-vViewPosition)), vSigmaY = normalize(dFdy(-vViewPosition));
              vec3 R1 = cross(vSigmaY, normal), R2 = cross(normal, vSigmaX);
              float fDet = dot(vSigmaX, R1) * faceDirection;
              float hx = dFdx(vq2F.x), hy = dFdy(vq2F.x);
              // Staerke relativ zur Pixelgroesse in Metern (Bump in mm, nicht in Pixeln)
              float pxm = max(length(fwidth(vVqW)), 1e-5);
              vec3 vGrad = sign(fDet) * (hx * R1 + hy * R2) * (vq2Bump * 0.0015 / pxm);
              normal = normalize(abs(fDet) * normal - vGrad);
            }`);
          sh.fragmentShader = fs;
        };
        m.needsUpdate = true;
      }
    }
  }

  // ---------------------------------------------------------------- dekor: Requisiten-Bibliothek
  /** Requisiten aus vq_requisiten.glb (Blender-Bibliothek) platzieren.
   *  liste: [{ name: 'pflanze_gross', pos: [x,y,z] (three), rotY: Grad, skala: 1, ziel: Object3D }] */
  async dekor(liste, { glb } = {}) {
    if (!this.an('dekor')) return [];
    const url = glb ?? new URL(this.C.dekor?.bibliothek ?? './vq_requisiten.glb', import.meta.url).href;
    this._dekorGlb ??= await new Promise((ok) => new GLTFLoader().load(url, (g) => ok(g.scene), undefined, () => { console.warn('[VQ2] Requisiten-Bibliothek fehlt', url); ok(null); }));
    if (!this._dekorGlb) return [];
    const neu = [];
    for (const e of liste) {
      const vorlage = this._dekorGlb.getObjectByName(e.name);
      if (!vorlage) { console.warn('[VQ2] Requisit fehlt', e.name); continue; }
      const o = vorlage.clone(true);
      o.position.set(...e.pos);
      o.rotation.set(0, THREE.MathUtils.degToRad(e.rotY ?? 0), 0);
      o.scale.multiplyScalar(e.skala ?? 1);
      o.name = 'dekor_' + e.name + (e.id ? '_' + e.id : '');
      o.traverse((x) => { if (x.isMesh) { x.castShadow = !/licht|glas/.test(x.name); x.receiveShadow = true; } });
      (e.ziel ?? this.vq.b.szene).add(o);
      neu.push(o);
    }
    // Szene neu vorbereiten (Lichter, Materialien, Aufnahmen)
    for (const z of this.vq.szenen.values()) z.neu = true;
    return neu;
  }
}
