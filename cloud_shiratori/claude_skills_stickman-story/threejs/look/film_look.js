// Look „film“ für Stickman-Renderer (film.js-Familie: blitz01 → atm01 → barber01 …), Ali 14.12.2026.
// Ziel (Vorlage v8): schummrige Räume, Licht aus sichtbaren Lampen mit Lichtkegeln, dunkle Ecken, hoher Kontrast,
// warme satte Farben, Gesichter warm und lesbar (nie überstrahlt), leichte Tiefenunschärfe, Staub im Licht, dunkle Ränder,
// Kamera näher/tiefer. Aus = Standard: ohne ?look=film wird dieses Modul nicht geladen (Bilder bleiben pixelgleich).
// Einbau in film.js (Vorbild barber01\voll\three\film.js, grep LOOK): erstelle() nach hash/scene, post() nach dem Post-Shader, licht() nach mischLicht,
// figur() in setzeTafeln, bild() vor dem Rendern, dof() auf die Blendenstärke; render_three.mjs: --look film, --port, Route /look/ -> dieser Ordner.
// Einschalten: node render_three.mjs ... --look film   (Server liefert /look/ aus diesem Ordner)
// Feinsteuerung je Produktion: rg.look = { innen: ['salon','dunkel','morgen'], kam_nah: 1.12, kam_tief: .15, deko: [...] }

// Varianten: film = v3 (barber01 v3_look, unverändert abrufbar), film2 = v4 (MASTER_PROMPT_VISUELL.md: weniger Gelb/Orange,
// neutrales Weiß, natürliche Haut, Schatten angehoben, weniger Überstrahlung, Figuren heller als der Hintergrund, Dunst nach hinten, kein Korn)
const VARIANTEN = {};
VARIANTEN.film = { innen: null, aussen: null,
  post: { knie: .62, kontrast: .34, satt: 1.18, vig: .55, korn: .012, schI: [.90, 1.0, .97], schA: [.94, .98, 1.0], hi: [1.06, .99, .87],
          liftM: .975, liftA: [.020, .016, .012], dunstF: [.6, .66, .76], dunstI: [0, 3, 12], dunstA: [0, 15, 150] },
  himmelInnen: .8, figK: [1, .97, .9] };
const PROFIL = {
  innen: { amb: .17, ambF: [1.0, .84, .66], sonne: .40, sf: [1, .86, .66], lampe: 1.0, spot: 7.0, lampeF: [1, .72, .42], fig: [.78, .70, .60], figMax: .96,
           kegel: .10, staub: 260, dof: 1.9, bel: 1.0 },
  aussen: { amb: .64, ambF: [1.0, .92, .80], sonne: .96, sf: [1, .88, .70], lampe: 1.0, spot: 0, lampeF: [1, .8, .55], fig: [.94, .88, .78], figMax: .98,
            kegel: 0, staub: 0, dof: 1.4, bel: 1.0 },
};
VARIANTEN.film.innen = PROFIL.innen; VARIANTEN.film.aussen = PROFIL.aussen;
VARIANTEN.film2 = {
  innen: { amb: .27, ambF: [1.0, .94, .86], sonne: .46, sf: [1, .94, .84], lampe: 1.0, spot: 5.8, lampeF: [1, .84, .64], fig: [.95, .93, .90], figMax: 1.0,
           kegel: .085, staub: 200, dof: 1.6, bel: 1.0 },
  aussen: { amb: .70, ambF: [1.0, .96, .92], sonne: .94, sf: [1, .95, .87], lampe: 1.0, spot: 0, lampeF: [1, .88, .72], fig: [.99, .97, .94], figMax: 1.0,
            kegel: 0, staub: 0, dof: 1.3, bel: .97 },
  post: { knie: .72, kontrast: .22, satt: 1.10, vig: .26, korn: 0, schI: [.98, 1.0, 1.02], schA: [.98, 1.0, 1.03], hi: [1.03, 1.0, .96],
          liftM: .955, liftA: [.034, .034, .038], dunstF: [.50, .57, .68], dunstI: [.10, 3.5, 11], dunstA: [.20, 18, 160] },
  himmelInnen: .9, figK: [1, 1, 1] };
// film3 (barber01 v6_look, Ali 14.12.): weniger Gelb, sanftere Lampen (Bloom/Lichthof), Figuren heller als der etwas zurückgenommene Hintergrund,
// weniger Tiefenunschärfe, weichere Schatten, kühlere Gebäude außen, kräftigerer blauer Himmel
VARIANTEN.film3 = {
  innen: { amb: .23, ambF: [1.0, .96, .92], sonne: .42, sf: [1, .96, .90], lampe: .9, spot: 5.0, lampeF: [1, .89, .74], fig: [1.0, .99, .97], figMax: 1.03,
           kegel: .06, staub: 200, dof: .55, bel: 1.0 },
  aussen: { amb: .66, ambF: [.96, .97, .99], sonne: .92, sf: [1, .97, .93], lampe: 1.0, spot: 0, lampeF: [1, .9, .76], fig: [1.02, 1.01, 1.0], figMax: 1.04,
            kegel: 0, staub: 0, dof: .55, bel: .97 },
  post: { knie: .66, kontrast: .22, satt: 1.08, vig: .24, korn: 0, schI: [.99, 1.0, 1.01], schA: [.98, 1.0, 1.03], hi: [1.01, 1.0, .985],
          liftM: .955, liftA: [.034, .034, .037], dunstF: [.50, .58, .72], dunstI: [.10, 3.5, 11], dunstA: [.18, 18, 160] },
  himmelInnen: .9, himmelA: [.86, .97, 1.16], figK: [1, 1, 1], bloomF: .35, hof: { s: .7, o: .45 }, schattenR: 9 };

export async function erstelle({ THREE, scene, rg, B, hash }, variante = 'film') {
  const VA = VARIANTEN[variante] || VARIANTEN.film, PV = VA.post;
  if (VA.schattenR && arguments[0].sonne) arguments[0].sonne.shadow.radius = VA.schattenR;   // weichere Schattenkanten (nur film3)
  const CFG = Object.assign({ innen: ['salon', 'dunkel', 'morgen', 'innen', 'restaurant', 'familie', 'zimmer', 'wohnzimmer', 'buero', 'ruhe'],
    kam_nah: 1.10, kam_tief: .12, kam_max_brenn: 30 }, rg.look || {});
  const istInnen = b => { const m = b.licht_mix || (typeof b.licht === 'string' ? { [b.licht]: 1 } : b.licht) || {};
    let s = 0, g = 0; for (const [n, v] of Object.entries(m)) { g += v; if (CFG.innen.includes(n)) s += v; } return g ? s / g : (b.licht === 'innen' ? 1 : 0); };
  const sm = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  const mix3 = (a, b, u) => a.map((v, j) => v + (b[j] - v) * u);
  const prof = u => { const A = VA.aussen, I = VA.innen, o = {};
    for (const k of Object.keys(A)) o[k] = Array.isArray(A[k]) ? mix3(A[k], I[k], u) : A[k] + (I[k] - A[k]) * u; return o; };

  // ---- Kamera: näher (Brennweite) und tiefer, nur innen, einmal beim Laden auf alle Bilder (Bewegungsunschärfe bleibt stimmig)
  for (const b of B) { const k = b.kamera; if (!k || k.look_frei) continue; const u = istInnen(b); if (u <= 0) continue;
    if (k.brenn < CFG.kam_max_brenn) k.brenn *= 1 + (CFG.kam_nah - 1) * u;
    if (k.pos[2] > 1.25) { const dz = Math.min(CFG.kam_tief, k.pos[2] - 1.1) * u; k.pos = [k.pos[0], k.pos[1], k.pos[2] - dz]; } }

  // ---- Lichtkegel unter jeder Lampe (additiv, weicher Rand, nach unten auslaufend) + Staub im Kegel
  const kegelMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { farbe: { value: new THREE.Color(1, .78, .5) }, staerke: { value: 0 } },
    vertexShader: 'varying float h; varying vec3 wn,wp; void main(){ h=uv.y; wn=normalize(mat3(modelMatrix)*normal); wp=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.); }',
    fragmentShader: 'uniform vec3 farbe; uniform float staerke; varying float h; varying vec3 wn,wp; void main(){ vec3 V=normalize(cameraPosition-wp); float r=abs(dot(normalize(wn),V)); float a=pow(r,1.6)*pow(h,1.4)*staerke; gl_FragColor=vec4(farbe*a,1.); }' });
  const staubMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { farbe: { value: new THREE.Color(1, .82, .58) }, skala: { value: 1000 }, staerke: { value: 0 } },
    vertexShader: 'attribute float gr,al; uniform float skala; varying float a; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=max(1.5,gr*skala/-mv.z); a=al; }',
    fragmentShader: 'uniform vec3 farbe; uniform float staerke; varying float a; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q); if(d>.5) discard; gl_FragColor=vec4(farbe*a*staerke*smoothstep(.5,.0,d),1.); }' });
  const KEGEL = (rg.lampen || []).map((d, li) => {
    const boden = d.boden ?? .3, hoehe = Math.max(.5, d.pos[2] - boden - .05), r0 = .09, r1 = d.kegel_r || Math.min(1.5, hoehe * .55);
    const g = new THREE.CylinderGeometry(r0, r1, hoehe, 40, 1, true); g.rotateX(Math.PI / 2);   // Achse Z; uv.y: 1 oben (Lampe), 0 unten
    const m = new THREE.Mesh(g, kegelMat.clone()); m.position.set(d.pos[0], d.pos[1], d.pos[2] - .05 - hoehe / 2); m.renderOrder = 7; m.frustumCulled = false; m.visible = false;
    scene.add(m);
    const n = VA.innen.staub, pos = new Float32Array(n * 3), gr = new Float32Array(n), al = new Float32Array(n);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('gr', new THREE.BufferAttribute(gr, 1)); pg.setAttribute('al', new THREE.BufferAttribute(al, 1));
    const p = new THREE.Points(pg, staubMat.clone()); p.frustumCulled = false; p.renderOrder = 8; p.visible = false; scene.add(p);
    const sp = new THREE.SpotLight(0xffc888, 0, 0, Math.atan2(r1 * 1.6, hoehe), .75, 2);   // gerichteter Lichtkegel nach unten (ohne Schattenkarte)
    sp.position.set(d.pos[0], d.pos[1], d.pos[2] - .05); sp.target.position.set(d.pos[0], d.pos[1], boden); scene.add(sp, sp.target);
    return { d, m, p, sp, hoehe, r0, r1, n, li };
  });
  const staubSetzen = (K, t) => {                                   // deterministisch aus t: langsames Schweben, Funkeln
    const P = K.p.geometry.attributes.position.array, G = K.p.geometry.attributes.gr.array, A = K.p.geometry.attributes.al.array;
    for (let k = 0; k < K.n; k++) {
      const s = K.li * 1000 + k, u = hash(71, s), a0 = hash(72, s) * 6.2832, rr = Math.sqrt(hash(73, s));
      const zz = ((u + t * (.010 + .02 * hash(74, s))) % 1);                // sinkt/steigt langsam, wickelt um
      const hz = 1 - zz, rad = (K.r0 + (K.r1 - K.r0) * zz) * rr * .92, a = a0 + t * (.15 + .3 * hash(75, s)) * (hash(76, s) < .5 ? -1 : 1);
      P[3 * k] = K.d.pos[0] + Math.cos(a) * rad + .04 * Math.sin(t * .7 + s);
      P[3 * k + 1] = K.d.pos[1] + Math.sin(a) * rad + .04 * Math.cos(t * .6 + s * 1.3);
      P[3 * k + 2] = K.d.pos[2] - .1 - zz * K.hoehe;
      G[k] = .006 + .010 * hash(77, s) ** 2;
      A[k] = (.35 + .65 * hz) * (.5 + .5 * Math.sin(t * (1.5 + 2 * hash(78, s)) + s)) * (1 - rr * .5);
    }
    K.p.geometry.attributes.position.needsUpdate = K.p.geometry.attributes.gr.needsUpdate = K.p.geometry.attributes.al.needsUpdate = true;
  };

  // ---- Nachbearbeitung: Schulter (keine weißen Gesichter), Kontrast, warme Lichter / grünliche Schatten, Sättigung, Vignette, feines Korn
  const V3_ = a => new THREE.Vector3(...a);
  const uniforms = { lkKnie: { value: PV.knie }, lkKontrast: { value: PV.kontrast }, lkSatt: { value: PV.satt }, lkVig: { value: PV.vig }, lkInnen: { value: 0 }, lkSeed: { value: 0 },
    lkKorn: { value: PV.korn }, lkSchI: { value: V3_(PV.schI) }, lkSchA: { value: V3_(PV.schA) }, lkHi: { value: V3_(PV.hi) }, lkLiftM: { value: PV.liftM }, lkLiftA: { value: V3_(PV.liftA) },
    lkDunstF: { value: V3_(PV.dunstF) }, lkDunst: { value: new THREE.Vector3(...PV.dunstA) } };
  const GLSL_LIN = `
  vec3 lkSchulter(vec3 c){ float k=lkKnie; vec3 x=max(c-k,0.); return min(c,vec3(k))+(1.-k)*(1.-exp(-x/(1.-k))); }`;
  const GLSL_SRGB = `
  vec3 lkGrade(vec3 c, vec2 v){
    vec3 s=smoothstep(0.,1.,c); c=mix(c,s,lkKontrast);                              // S-Kurve
    float l=dot(c,vec3(.2126,.7152,.0722));
    vec3 sch=mix(lkSchI,lkSchA,1.-lkInnen), hi=lkHi;   // Schatten kühl-grün, Lichter warm
    c*=mix(sch,hi,smoothstep(.15,.75,l));
    l=dot(c,vec3(.2126,.7152,.0722)); c=max(vec3(0.),mix(vec3(l),c,lkSatt));
    c=c*lkLiftM+lkLiftA;                                                  // Schwarz minimal angehoben (filmisch, nicht tot)
    vec2 q=v-.5; c*=1.-lkVig*smoothstep(.28,.92,length(q*vec2(1.,.62)));
    float rn=fract(sin(dot(gl_FragCoord.xy+lkSeed*37.1,vec2(12.9898,78.233)))*43758.5453); c+=(rn-.5)*lkKorn;
    return c; }`;
  const post = fs => fs
    .replace('varying vec2 v;', 'uniform float lkKnie,lkKontrast,lkSatt,lkVig,lkInnen,lkSeed,lkKorn,lkLiftM; uniform vec3 lkSchI,lkSchA,lkHi,lkLiftA,lkDunstF,lkDunst; varying vec2 v;' + GLSL_LIN + GLSL_SRGB)
    .replace('float l=dot(col,vec3(.2126,.7152,.0722)); col=max(vec3(0.),mix(vec3(l),col,satt));', 'col=mix(col,lkDunstF*belicht,lkDunst.x*smoothstep(lkDunst.y,lkDunst.z,d0)); col=lkSchulter(col); float l=dot(col,vec3(.2126,.7152,.0722)); col=max(vec3(0.),mix(vec3(l),col,satt));')
    .replace('col=mix(col,vec3(1.,.96,.86),weiss);', 'col=lkGrade(clamp(col,0.,1.),v); col=mix(col,vec3(1.,.96,.86),weiss);');

  let P = prof(0), innen = 0;
  return {
    name: variante, uniforms, post,
    licht(L, b) {                                                   // nach mischLicht: dunkler, wärmer, Lampen tragen den Raum
      innen = istInnen(b); P = prof(innen);
      L.amb = L.amb.map((v, j) => v * P.amb * P.ambF[j]); L.sonne *= P.sonne; L.sf = L.sf.map((v, j) => v * P.sf[j]);
      L.fig = L.fig.map((v, j) => v * P.fig[j]); L.belicht *= P.bel;
      if (innen > .5) { L.himmel = L.himmel.map(v => v * VA.himmelInnen); }
      if (VA.himmelA) L.himmel = L.himmel.map((v, j) => v * (1 + (VA.himmelA[j] - 1) * (1 - innen)));
      if (VA.post.dunstI[0] || VA.post.dunstA[0]) { const d = mix3(VA.post.dunstA, VA.post.dunstI, innen); uniforms.lkDunst.value.set(d[0], d[1], d[2]); }
      uniforms.lkInnen.value = innen;
    },
    figur(c) { c.r = Math.min(P.figMax * VA.figK[0], c.r); c.g = Math.min(P.figMax * VA.figK[1], c.g); c.b = Math.min(P.figMax * VA.figK[2], c.b); },
    dof() { return P.dof; },
    bild(t, i, cam, b, LAMPEN, H, post) {
      if (VA.bloomF !== undefined && post) post.uniforms.bloom.value *= VA.bloomF;
      uniforms.lkSeed.value = i % 61;
      const skala = H / (2 * Math.tan(cam.fov * Math.PI / 360));
      for (const L of LAMPEN) { if (L.a > .001) { L.l.intensity *= P.lampe; L.l.color.setRGB(...mix3([1, .82, .6], P.lampeF, innen)); }
        if (L.h.visible || (L.a > .01 && innen > .5)) { L.h.visible = true; L.h.scale.setScalar(Math.max(L.h.scale.x, .32 * Math.min(1, L.a))); }
        if (VA.hof && L.h.visible) { L.h.scale.multiplyScalar(VA.hof.s); L.h.material.opacity = VA.hof.o; } }
      for (const K of KEGEL) { const L = LAMPEN[K.li], a = L ? L.a : 0, on = a > .01 && P.kegel > 0;
        K.sp.intensity = (K.d.staerke || 40) * a * P.spot * innen; K.sp.color.setRGB(...P.lampeF);   // immer sichtbar (kein Shader-Neubau), aus = 0
        K.m.visible = K.p.visible = on; if (!on) continue;
        K.m.material.uniforms.staerke.value = P.kegel * Math.min(1, a); K.p.material.uniforms.staerke.value = Math.min(1, a) * innen;
        K.p.material.uniforms.skala.value = skala; staubSetzen(K, t); }
    },
  };
}
