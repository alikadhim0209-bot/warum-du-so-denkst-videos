// Hautlicht (Baustein): Das Raumlicht bestimmt nur, wie hell die Haut ist, kaum ihre Farbe. Ohne das wird Haut unter warmen Lampen orange und im Dunkeln graubraun.
// hautlicht(netz, THREE, { grund, ton, faerbt }): grund = Helligkeit im Schatten, ton = Farbe des Schattens (leicht roetlich), faerbt = Anteil der Lampenfarbe (0..1). Werte sind { value } und duerfen je Bild wechseln.
export function hautlicht(o, THREE, u = {}) {
  if (o.material.isMeshBasicMaterial) return; const m = o.material = o.material.clone(), alt = m.onBeforeCompile, w = { grund: { value: .62 }, ton: { value: new THREE.Vector3(1.07, .96, .88) }, faerbt: { value: .30 }, ...u };
  m.onBeforeCompile = (q, g) => { alt?.call(m, q, g); q.uniforms.uHaut = w.grund; q.uniforms.uHton = w.ton; q.uniforms.uHfb = w.faerbt;
    q.fragmentShader = 'uniform float uHaut, uHfb; uniform vec3 uHton;\n' + q.fragmentShader.replace('#include <opaque_fragment>', `{ const vec3 L_ = vec3(.4, .4, .2); vec3 d_ = max(diffuseColor.rgb, vec3(.001)); float h_ = dot(outgoingLight, L_) / dot(d_, L_), s_ = smoothstep(uHaut * .85, uHaut * 1.25, h_);
      vec3 f_ = clamp(outgoingLight / (d_ * max(h_, .001)), .5, 1.6);                      // Farbe des Lichts ohne seine Helligkeit
      float k_ = h_ < .85 ? h_ : .85 + .32 * (1. - exp(-(h_ - .85) / .32));                 // Lichter laufen weich aus, nie Orange durch Ueberlauf
      outgoingLight = d_ * mix(uHton * uHaut, vec3(max(k_, uHaut)), s_) * mix(vec3(1.), f_, uHfb); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'hautlicht' + o.name; m.needsUpdate = true;
}
