// Stoffmuster je Bildpunkt an der Ruheform: gestreifter Schlafanzug (Emil und sein halbes Ebenbild), helle Leuchtstreifen am Overall. Saeume sind dadurch glatt, nichts rutscht bei Bewegung.
import { THREE } from '/maschine.js';
const GL = `varying vec3 vRu; uniform vec3 uSc, uEl, uHa; uniform vec4 uKo; uniform float uAr;
float strf(float x, float w, float p){ return smoothstep(w+p,w-p,abs(x)); }
vec4 armw(vec3 r){ vec3 q=vec3(abs(r.x),r.y,r.z); vec3 d=uEl-uSc; float L=length(d); d/=L; float l=min(dot(q-uSc,d),L); vec3 a=q-uSc-d*l; vec3 e=uHa-uEl; float M=length(e); e/=M; float m=max(0.,dot(q-uEl,e)); vec3 b=q-uEl-e*m; bool o=length(a)<length(b); vec3 k=o?a:b, ax=o?d:e; vec3 u=normalize(cross(ax,vec3(0.,0.,1.))), w=cross(ax,u); return vec4(length(k), o?l:L+m, atan(dot(k,w),dot(k,u)), L+M); }
`;
const ART = {
  hemd: `{ vec3 r=vRu; float px=max(length(vec3(dFdx(r).x,dFdx(r).y,dFdx(r).z)),length(dFdy(r))); vec4 a=armw(r); bool arm=a.x<.098 && a.y>.085; float f=arm? a.z*9./6.28318 : atan(r.x,r.z-uKo.z)*30./6.28318; float R=arm? .40/9. : 1.02/30.; float x=(fract(f)-.5)*R, p=min(px*.75,.009); float s=smoothstep(R*.20+p,R*.20-p,abs(x)); s=mix(s,.40,smoothstep(.010,.024,px)); vec3 rot=vec3(.50,.052,.040); vec3 c=diffuseColor.rgb; float hell=clamp(dot(c,vec3(.36,.5,.14))/.78,0.,1.15); c=mix(c,rot*hell,s); if(arm) c=mix(c,rot*hell*.95,strf(a.y-(a.w-.030),.012,px)); c*=1.-.30*strf(a.y-.085,.0016,px)*step(a.x,.098); diffuseColor.rgb=c; }`,
  hose: `{ vec3 r=vRu; float px=max(length(dFdx(r)),length(dFdy(r))); vec3 c=diffuseColor.rgb; c=mix(c,vec3(.82,.76,.64),strf(r.y-uKo.w,.0075,px)); diffuseColor.rgb=c; }`,
  overall: `{ vec3 r=vRu; float px=max(length(dFdx(r)),length(dFdy(r))); vec4 a=armw(r); vec3 c=diffuseColor.rgb; bool arm=a.x<.13 && a.y>.12; float b=0., g=0.; if(arm){ float y=a.y-(a.w-.115); b=strf(y,.028,px); g=strf(y,.013,px); } else if(r.y<uKo.y-.2){ float y=r.y-uKo.w; b=strf(y,.034,px); g=strf(y,.016,px); } c=mix(c,vec3(.80,.42,.06),b); c=mix(c,vec3(.72,.74,.70),g); diffuseColor.rgb=c; }`,
};
export function kleidmuster(f, wer) {
  f.obj.updateMatrixWorld(true); const J = {}; f.obj.traverse((n) => { if (n.isSkinnedMesh) n.skeleton.bones.forEach((b, i) => { const k = b.name.replace(/mixamorig:?/, ''); J[k] ||= new THREE.Vector3().setFromMatrixPosition(n.skeleton.boneInverses[i].clone().invert()); }); });
  let unten = 9; f.netze.forEach((o) => { if (/^kleidung/.test(o.name)) { o.geometry.computeBoundingBox(); unten = Math.min(unten, o.geometry.boundingBox.min.y); } });
  const U = { uSc: { value: J.LeftArm }, uEl: { value: J.LeftForeArm }, uHa: { value: J.LeftHand }, uKo: { value: new THREE.Vector4(0, J.Hips.y, 0, wer === 'papa' ? J.LeftLeg.y - .16 : unten + .035) }, uAr: { value: 1 } };
  for (const o of f.netze) { const art = wer === 'papa' ? (o.name === 'kleidung0' && 'overall') : { kleidung0: 'hose', kleidung1: 'hemd' }[o.name]; if (!art) continue; const m = o.material, alt = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m);
    m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vRu;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRu = position;'); s.fragmentShader = GL + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + ART[art]); };
    m.customProgramCacheKey = () => 'kleid' + art + f.nm + (key ? key() : ''); m.needsUpdate = true; } }
