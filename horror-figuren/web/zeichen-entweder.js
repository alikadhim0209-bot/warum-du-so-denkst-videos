// Wasserzeichen des Kanals (Ali, 28.12.): fest in der Szene, auf Kens Pulli aufgedruckt und als kleines Plakat an der Wand. Nie ueber dem Bild
export async function zeichen({ THREE, F, R, O }) {
  const L = new THREE.TextureLoader(), [auf, pl] = await Promise.all([L.loadAsync('/bilder/wz-entweder-hell.png'), L.loadAsync('/bilder/wz-entweder-plakat.jpg')]); for (const t of [auf, pl]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
  // Druck auf dem Pulli: von vorn auf die Ruhelage gelegt, geht mit jeder Falte mit, Blut liegt darueber
  const mass = window.WZK = { value: new THREE.Vector4(.018, 1.30, .245, .080) };   // Mitte x, y, Breite, Hoehe
  for (const o of F.ken.netze) { if (!/^kleidung/.test(o.name)) continue; const m = o.material; if (m.userData.zeichen) continue; m.userData.zeichen = 1; const alt = m.onBeforeCompile, ak = m.customProgramCacheKey;
    m.onBeforeCompile = function (s, r) { alt?.call(this, s, r); s.uniforms.uWz = { value: auf }; s.uniforms.uWzM = mass; s.fragmentShader = 'uniform sampler2D uWz; uniform vec4 uWzM;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n { vec2 wu = (vBlu.xy - uWzM.xy) / uWzM.zw + .5; if (vBlu.z > .0 && wu.x > 0. && wu.x < 1. && wu.y > 0. && wu.y < 1.) { vec4 wt = texture2D(uWz, wu); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95,.94,.89), wt.a * .96); } }'); };
    m.customProgramCacheKey = function () { return (ak?.call(this) ?? '') + 'wz'; }; m.needsUpdate = true; }
  // Plakat: Papier an der Wand, oben zwei Klebestreifen
  const papier = O.stoff ? O.stoff('#ffffff', { map: pl, gl: 6, k: .4 }) : null, haengt = (w, x, y, z, ry, b, schief = 0) => { const g = w.gruppe(x, y, z, ry); g.rotation.z = schief; const n = w.dazu(new THREE.PlaneGeometry(b, b * .8), 0, 0, .004, papier, { in: g }); n.castShadow = false; return g; };
  window.WZP = [haengt(R.kueche, 2.088, 1.72, 2.355, -Math.PI / 2, .40, .02), haengt(R.zimmer, 1.688, 1.63, -.20, -Math.PI / 2, .27, -.03)];
}
