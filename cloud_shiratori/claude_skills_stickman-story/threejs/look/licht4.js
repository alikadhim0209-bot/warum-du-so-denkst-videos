// Licht-Modul „licht4“ für den Look film4 (Ali 14.12.2026, Plan referenz_look/PLAN.md Modul 2).
//  - Umgebungsverdeckung (SSAO aus der Tiefenkarte, halbe Auflösung, tiefenbewusst weichgezeichnet): dunkle Ecken, Kontakt unter Möbeln/Füßen
//  - Bloom als weiche Glocke (Helligkeits-Auszug, 2 Stufen Gauß) statt der 24 Ring-Kopien in film.js (die „Wolken“ um Lampen)
//  - Lampen: kleiner Lichthof, warm, nie ausgebrannt (Schulter bleibt aus film_look.js)
// Wird von film4_look.js eingebunden; film.js ruft LOOK.nachSzene(r, ziel, cam, post) nach jedem Szenen-Render.
// Tiefe: film.js nutzt logarithmicDepthBuffer -> Abstand = exp2(d*log2(far+1))-1 (wie z() im Post-Shader).

export function lichtModul({ THREE, rg }) {
  const CFG = Object.assign({ ao: .85, ao_r: .55, ao_r_fern: .02, bloom: .22, bloom_schwelle: 1.05, hof: .28, innen_amb: .84, innen_lampe: 1.55,
    innen: ['salon', 'dunkel', 'morgen', 'innen', 'restaurant', 'familie', 'zimmer', 'wohnzimmer', 'buero', 'ruhe'] }, (rg.look && rg.look.licht4) || {});
  const W = 1080, H = 1920, AW = W / 2, AH = H / 2, BW = W / 4, BH = H / 4;
  const rt = (w, h, typ = THREE.HalfFloatType) => new THREE.WebGLRenderTarget(w, h, { type: typ, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const maske = new THREE.WebGLRenderTarget(AW, AH, { type: THREE.UnsignedByteType, depthBuffer: true }), aoA = rt(AW, AH), aoB = rt(AW, AH), blA = rt(BW, BH), blB = rt(BW, BH), bl2A = rt(BW / 2, BH / 2), bl2B = rt(BW / 2, BH / 2);
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sz = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); sz.add(quad);
  const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const TIEFE = `uniform sampler2D tiefe; uniform float fern, tx, ty;
    float zl(vec2 p){ float d=texture2D(tiefe,p).x; return exp2(d*log2(fern+1.))-1.; }
    vec3 vp(vec2 p){ float z=zl(p); return vec3((p*2.-1.)*vec2(tx,ty)*z, -z); }`;
  const aoMat = new THREE.ShaderMaterial({ vertexShader: VS, uniforms: { tiefe: { value: null }, fern: { value: 8000 }, tx: { value: 1 }, ty: { value: 1 }, R: { value: CFG.ao_r }, Rf: { value: CFG.ao_r_fern }, px: { value: new THREE.Vector2(1 / AW, 1 / AH) } },
    fragmentShader: TIEFE + `uniform float R, Rf; uniform vec2 px; varying vec2 v;
    void main(){
      float z0=zl(v); if(z0>1500.){ gl_FragColor=vec4(1.); return; }
      vec3 P=vp(v);
      vec3 pr=vp(v+vec2(px.x,0.))-P, pl=P-vp(v-vec2(px.x,0.)), pu=vp(v+vec2(0.,px.y))-P, pd=P-vp(v-vec2(0.,px.y));
      vec3 dx=abs(pr.z)<abs(pl.z)?pr:pl, dy=abs(pu.z)<abs(pd.z)?pu:pd; vec3 n=normalize(cross(dx,dy));
      float rr=R+z0*Rf; float ruv=rr/(2.*z0*ty);                              // Radius in Bild-Einheiten (Höhe)
      float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      float occ=0.; const int NS=16;
      for(int i=0;i<NS;i++){ float a=(float(i)+ign)*2.39996323, s=sqrt((float(i)+.5)/float(NS));
        vec2 o=vec2(cos(a),sin(a))*s*ruv*vec2(${(H / W).toFixed(4)},1.);
        vec3 Q=vp(v+o)-P; float d=length(Q);
        occ+=max(0.,dot(n,Q)/max(d,1e-4)-.12)*(1.-smoothstep(rr*.6,rr*1.4,d)); }
      float ao=pow(clamp(1.-occ/float(NS)*2.2,0.,1.),1.3);
      gl_FragColor=vec4(ao,ao,ao,1.); }` });
  const blurAO = new THREE.ShaderMaterial({ vertexShader: VS, uniforms: { bild: { value: null }, tiefe: { value: null }, fern: { value: 8000 }, tx: { value: 1 }, ty: { value: 1 }, dir: { value: new THREE.Vector2() } },
    fragmentShader: TIEFE + `uniform sampler2D bild; uniform vec2 dir; varying vec2 v;
    void main(){ float z0=zl(v), s=0., w=0.;
      for(int i=-4;i<=4;i++){ vec2 p=v+dir*float(i); float z=zl(p); float g=exp(-float(i*i)/8.)*exp(-abs(z-z0)/(.05*z0+.02)*3.);
        s+=texture2D(bild,p).r*g; w+=g; }
      float a=s/max(w,1e-4); gl_FragColor=vec4(a,a,a,1.); }` });
  const hell = new THREE.ShaderMaterial({ vertexShader: VS, uniforms: { bild: { value: null }, schw: { value: CFG.bloom_schwelle }, px: { value: new THREE.Vector2() } },
    fragmentShader: `uniform sampler2D bild; uniform float schw; uniform vec2 px; varying vec2 v;
    void main(){ vec3 c=vec3(0.); for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) c+=texture2D(bild,v+vec2(float(i),float(j))*px).rgb; c/=9.;
      float l=max(c.r,max(c.g,c.b)); float k=smoothstep(schw,schw+.6,l)*smoothstep(.15,.45,min(c.r,min(c.g,c.b))/max(l,1e-3)+.0); gl_FragColor=vec4(min(c*k,vec3(6.)),1.); }` });
  const gauss = new THREE.ShaderMaterial({ vertexShader: VS, uniforms: { bild: { value: null }, dir: { value: new THREE.Vector2() } },
    fragmentShader: `uniform sampler2D bild; uniform vec2 dir; varying vec2 v;
    void main(){ vec3 c=vec3(0.); float w=0.; for(int i=-7;i<=7;i++){ float g=exp(-float(i*i)/18.); c+=texture2D(bild,v+dir*float(i)).rgb*g; w+=g; } gl_FragColor=vec4(c/w,1.); }` });
  // Figurenmaske: 2D-Tafeln bekommen keine Verdeckung (Gesichter bleiben sauber); film.js meldet die Tafeln über LOOK.setzeFiguren(FIG)
  let FIG = null, innen = 0; const MM = new Map();
  const maskMat = tex => { if (!MM.has(tex)) MM.set(tex, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: tex } },
    vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D map; varying vec2 u; void main(){ if(texture2D(map,u).a<.4) discard; gl_FragColor=vec4(1.); }' })); return MM.get(tex); };
  const lauf = (mat, ziel, r) => { quad.material = mat; r.setRenderTarget(ziel); r.render(sz, ortho); };

  const uniforms = { lkMaskT: { value: maske.texture }, lkAOT: { value: aoB.texture }, lkAOk: { value: CFG.ao }, lkBlT: { value: blB.texture }, lkBl2T: { value: bl2B.texture }, lkBlK: { value: CFG.bloom } };
  return {
    uniforms,
    post: fs => (typeof location !== 'undefined' && location.search.includes('aodebug') ? fs.replace('gl_FragColor=vec4(col*gew,1.); }', 'gl_FragColor=vec4(vec3(texture2D(lkAOT,v).r)*gew,1.); }') : fs)
      .replace('varying vec2 v;', 'uniform sampler2D lkMaskT,lkAOT,lkBlT,lkBl2T; uniform float lkAOk,lkBlK; varying vec2 v;')
      .replace('vec3 col=sum/n*belicht;', 'vec3 col=sum/n*belicht; col*=mix(1.,texture2D(lkAOT,vv).r,lkAOk*(1.-texture2D(lkMaskT,vv).r)); col+=(texture2D(lkBlT,vv).rgb*.55+texture2D(lkBl2T,vv).rgb*.45)*lkBlK*belicht;'),
    rechne(r, ziel, cam) {
      const ty = Math.tan(cam.fov * Math.PI / 360), tx = ty * cam.aspect;
      for (const m of [aoMat, blurAO]) { m.uniforms.tiefe.value = ziel.depthTexture; m.uniforms.fern.value = cam.far; m.uniforms.tx.value = tx; m.uniforms.ty.value = ty; }
      const altAuto = r.autoClear; r.autoClear = true;
      if (uniforms.lkAOk.value > 0) {
        r.setRenderTarget(maske); r.setClearColor(0x000000, 1); r.clear();
        if (FIG) { r.autoClear = false;
          for (const F of Object.values(FIG)) if (F.vorn.visible && F.tex.image) { const alt = F.vorn.material; F.vorn.material = maskMat(F.tex); r.render(F.vorn, cam); F.vorn.material = alt; }
          r.autoClear = true; }
        lauf(aoMat, aoA, r);
        blurAO.uniforms.bild.value = aoA.texture; blurAO.uniforms.dir.value.set(1.5 / AW, 0); lauf(blurAO, aoB, r);
        blurAO.uniforms.bild.value = aoB.texture; blurAO.uniforms.dir.value.set(0, 1.5 / AH); lauf(blurAO, aoA, r);
        blurAO.uniforms.bild.value = aoA.texture; blurAO.uniforms.dir.value.set(1.5 / AW, 0); lauf(blurAO, aoB, r);   // Ergebnis in aoB
      }
      hell.uniforms.bild.value = ziel.texture; hell.uniforms.px.value.set(1 / (BW * 2), 1 / (BH * 2)); lauf(hell, blA, r);
      gauss.uniforms.bild.value = blA.texture; gauss.uniforms.dir.value.set(1 / BW, 0); lauf(gauss, blB, r);
      gauss.uniforms.bild.value = blB.texture; gauss.uniforms.dir.value.set(0, 1 / BH); lauf(gauss, blA, r);
      gauss.uniforms.bild.value = blA.texture; gauss.uniforms.dir.value.set(2 / BW, 0); lauf(gauss, bl2A, r);
      gauss.uniforms.bild.value = bl2A.texture; gauss.uniforms.dir.value.set(0, 2 / BH); lauf(gauss, bl2B, r);
      gauss.uniforms.bild.value = blA.texture; gauss.uniforms.dir.value.set(1 / BW, 0); lauf(gauss, blB, r);   // blB = feine Stufe
      r.autoClear = altAuto;
    },
    bild(t, i, cam, b, LAMPEN, post) {
      if (post) post.uniforms.bloom.value = 0;                     // alter Ring-Bloom aus film.js aus (machte „Wolken“ um Lampen)
      for (const L of LAMPEN) if (L.a > .001) L.l.intensity *= 1 + (CFG.innen_lampe - 1) * innen;   // Lampen tragen den Raum (Lichtpfützen)
      for (const L of LAMPEN) if (L.h.visible) { L.h.scale.multiplyScalar(CFG.hof); L.h.material.opacity = Math.min(L.h.material.opacity, .38); }
      const k = b.kamera || {}; uniforms.lkAOk.value = k.ao ?? CFG.ao;
    },
    licht(Lc, b) {                                               // innen: weniger flaches Umgebungslicht, damit Lampen und Fenster modellieren
      const m = b.licht_mix || (typeof b.licht === 'string' ? { [b.licht]: 1 } : b.licht) || {}; let g = 0, s_ = 0;
      for (const [n, v] of Object.entries(m)) { g += v; if (CFG.innen.includes(n)) s_ += v; } innen = g ? s_ / g : 0;
      const f = 1 + (CFG.innen_amb - 1) * innen; Lc.amb = Lc.amb.map(v => v * f);
    },
    setzeFiguren(f) { FIG = f; },
  };
}
