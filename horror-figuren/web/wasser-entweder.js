// Wasserstrahl: durchsichtig, bewegt, zieht sich zusammen, schlaegt im Becken auf (Ringe, Schaum, Tropfen). setze(t, k): k = wie weit der Hahn offen ist
import * as THREE from 'three';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const N_ = `float wh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float wn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y); }`;
const mat = (vs, fs) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uK: { value: 1 }, uH: { value: 1 } }, vertexShader: vs, fragmentShader: N_ + fs }); m.userData = { art: 'glas', kante: 0 }; return m; };
export function wasser([x, z, y0], y1) {
  const g = new THREE.Group(), S = 22, H = 70, G_ = new THREE.CylinderGeometry(1, 1, 1, S, H, true), p = G_.attributes.position, r0 = Float32Array.from(p.array);
  const M = mat('varying vec2 vU; varying vec3 vN; varying vec3 vP; void main(){ vU=uv; vN=normalMatrix*normal; vec4 q=modelViewMatrix*vec4(position,1.); vP=-q.xyz; gl_Position=projectionMatrix*q; }',
    `varying vec2 vU; varying vec3 vN; varying vec3 vP; uniform float uT,uK,uH; void main(){ float c=abs(dot(normalize(vN),normalize(vP))), f=pow(1.-c,1.7); float s=wn(vec2(vU.x*13.,vU.y*7.+uT*11.)), s2=wn(vec2(vU.x*29.+3.,vU.y*19.+uT*15.)); float hell=smoothstep(.60,.86,.6*s+.4*s2+.10*f); float a=.05+.34*f+.55*hell; vec3 col=mix(vec3(.24,.32,.36),vec3(.95,.97,1.),max(hell,f*.45)); float ende=smoothstep(0.,.03,vU.y); gl_FragColor=vec4(col*uH,a*(.55+.45*ende)); #include <colorspace_fragment>\n }`.replace(' #include', '\n#include'));
  const st = new THREE.Mesh(G_, M); st.frustumCulled = false; g.add(st);
  const R = mat('varying vec2 vU; void main(){ vU=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    `varying vec2 vU; uniform float uT,uK,uH;
    float ho(vec2 p){ vec2 h=p-vec2(0.,.03); float d=length(h); vec2 zu=normalize(vec2(0.,-.04)-p+1e-4); float r=dot(h,normalize(h+1e-4))*62.; vec2 q=p*95.; return wn(q+vec2(0.,uT*7.)*1.)*.55+wn(q*2.3+vec2(uT*2.,uT*12.))*.30+wn(vec2(atan(h.y,h.x)*4.,r-uT*13.))*.35*smoothstep(.075,.01,d); }
    void main(){ vec2 p=vU*.26; vec2 h=p-vec2(0.,.03); float d=length(h), w=atan(h.y,h.x); float n=wn(vec2(w*2.2+3.,uT*1.6)), n2=wn(p*70.+vec2(0.,uT*4.));
      float rund=1.-smoothstep(.034,.046,d+.012*(n-.5)+.010*(n2-.5)); float l=clamp((.03-p.y)/.07,0.,1.); float br=mix(.030,.021,l)+.006*(wn(vec2(p.y*60.+uT*5.,2.))-.5); float bahn=(1.-smoothstep(br*.72,br,abs(p.x+.004*sin(p.y*90.+uT*2.))))*step(p.y,.03)*step(-.066,p.y); float rand=max(rund,bahn);
      float loch=smoothstep(.027,.031,length(p-vec2(0.,-.04))); float e=.0011; float a0=ho(p); vec2 g=vec2(ho(p+vec2(e,0.))-a0,ho(p+vec2(0.,e))-a0); vec3 N=normalize(vec3(-g*2.6,1.)); float gl=pow(max(0.,dot(N,normalize(vec3(.35,.45,1.)))),26.); float gz=smoothstep(.62,.95,gl)*.0+smoothstep(.10,.32,length(g))*smoothstep(.2,1.,N.y+.6);
      float kante=rand*(1.-rand)*4.; float auf=1.-smoothstep(.004,.012+.004*n,d);
      float blitz=smoothstep(.55,.90,gl)*smoothstep(.45,.75,n2); float a=uK*loch*(.13*rand+.10*kante+.26*rand*blitz+.10*rand*gz+.30*auf);
      vec3 c=mix(vec3(.30,.34,.34),vec3(.90,.94,.96),clamp(blitz+auf*.7+kante*.35,0.,1.)); gl_FragColor=vec4(c*uH,a);
#include <colorspace_fragment>
 }`);
  const ri = new THREE.Mesh(new THREE.PlaneGeometry(.26, .26), R); ri.rotation.x = -PI / 2; ri.position.set(x, y1 + .0022, z + .03); g.add(ri);
  const tm = new THREE.MeshPhongMaterial({ color: '#dfeaf0', transparent: true, opacity: .62, shininess: 90, specular: '#ffffff' }); tm.userData = { art: 'glas', kante: 0 }; const T = Array.from({ length: 16 }, (_, i) => { const n = new THREE.Mesh(new THREE.SphereGeometry(.0016 + .0012 * ((i * 7) % 5) / 5, 8, 6), tm); g.add(n); return n; });
  const tr = new THREE.Mesh(new THREE.SphereGeometry(.0042, 12, 10), tm); g.add(tr); g.visible = false;
  g.setze = (t, k, zu = -1, hell = 1, o = {}) => { g.visible = true; const w = Math.sqrt(Math.max(0, k)), y = o.y1 ?? y1; if (o.von) { x = o.von[0]; y0 = o.von[1]; z = o.von[2]; ri.position.set(x, y1 + .0022, z + .03); } for (const m of [M, R]) { m.uniforms.uT.value = t; m.uniforms.uK.value = Math.min(1, k * 1.3); m.uniforms.uH.value = hell; } st.visible = k > .01; ri.visible = k > .01 && !o.y1;
    if (st.visible) { for (let i = 0; i < p.count; i++) { const u = .5 - r0[3 * i + 1], Y = y0 + (y - y0) * u, a = Math.atan2(r0[3 * i + 2], r0[3 * i]), q = Y * 100 + t * 95, R_ = (.0074 - .0030 * Math.min(1, u * 1.6)) * w * (1 + .10 * sin(q * .55) + .09 * sin(q * .23 + 2 * a) + .07 * sin(q * 1.1 + a) + .16 * sin(q * .31) * u + (u > .93 ? 1.6 * ((u - .93) / .07) ** 2 : 0)), d = u * .0011; p.setXYZ(i, x + cos(a) * R_ + d * sin(q * .17), Y, z + sin(a) * R_ + d * cos(q * .13 + 1)); } p.needsUpdate = true; G_.computeVertexNormals(); }
    T.forEach((n, i) => { const D = .20 + .012 * i, s = ((t + i * .137) % D) / D * D, zt = Math.floor((t + i * .137) / D), z1 = (((zt * 131 + i * 71) % 97) / 97), a = z1 * 2 * PI, v = .18 + .24 * (((zt * 17 + i * 29) % 13) / 13), h = .5 + .5 * z1; n.visible = k > .3; n.position.set(x + cos(a) * v * s, y + .004 + h * s - 4.9 * s * s, z + sin(a) * v * s); if (n.position.y < y) n.visible = false; });
    tr.visible = false; if (zu > 0 && t > zu + .35) { const e = t - zu - .35, P = 1.15, s = e % P, w_ = Math.min(1, s / .8); tr.visible = true; const f = Math.max(0, s - .82); tr.position.set(x, y0 - .003 - .004 * w_ - 4.9 * f * f, z); tr.scale.set(.6 + .4 * w_, (.6 + .6 * w_) * (f ? .95 : 1), .6 + .4 * w_); if (tr.position.y < y) tr.visible = false; } };
  return g; }
