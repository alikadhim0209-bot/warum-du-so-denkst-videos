// Haut der Einfluesterer: feucht, faltig, mit Poren und Adern (Relief haengt an der Ruhepose). Dazu die Bewegung: Haende gleiten, Finger krabbeln, Trichter pumpt.
import { THREE } from '/maschine.js';
export function wesenHaut(G) {
  G.netze.forEach((o) => { const zahn = o.name.includes('zahn'); const m = o.material; m.onBeforeCompile = (s) => {
    s.uniforms.uNass = { value: zahn ? .55 : .85 };
    s.vertexShader = 'varying vec3 vRuhe;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRuhe = position*10.;');
    s.fragmentShader = `varying vec3 vRuhe; uniform float uNass;
      float wh(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
      float wn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(wh(i),wh(i+vec3(1,0,0)),f.x),mix(wh(i+vec3(0,1,0)),wh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wh(i+vec3(0,0,1)),wh(i+vec3(1,0,1)),f.x),mix(wh(i+vec3(0,1,1)),wh(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float wfalt(vec3 p){ vec3 q=p+.35*vec3(wn(p*1.7),wn(p*1.7+9.),wn(p*1.7+20.)); float a=abs(wn(q*vec3(5.,9.,5.))-.5)*2.; float b=abs(wn(q*vec3(13.,17.,13.)+7.)-.5)*2.; return .62*pow(1.-a,3.)+.30*pow(1.-b,3.)+.18*wn(q*46.); }\n` + s.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float e=.012, w0=wfalt(vRuhe); vec3 g=vec3(wfalt(vRuhe+vec3(e,0,0))-w0,wfalt(vRuhe+vec3(0,e,0))-w0,wfalt(vRuhe+vec3(0,0,e))-w0)/e; normal=normalize(normal+(viewMatrix*vec4(g,0.)).xyz*${zahn ? '.0' : '.062'}); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${zahn ? '' : `{ float w0=wfalt(vRuhe); diffuseColor.rgb*=1.05-.42*smoothstep(.42,.86,w0); float ad=abs(wn(vRuhe*2.6+4.)-.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.10,.17),.34*(1.-smoothstep(.0,.030,ad))); }`}`)
      .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition); float gl=0.; 
          #if NUM_DIR_LIGHTS > 0
          for(int i=0;i<NUM_DIR_LIGHTS;i++){ vec3 h=normalize(directionalLights[i].direction+V); gl=max(gl,pow(max(dot(normal,h),0.),70.)*min(1.,length(directionalLights[i].color)*.5)); }
          #endif
          #if NUM_SPOT_LIGHTS > 0
          for(int i=0;i<NUM_SPOT_LIGHTS;i++){ vec3 h=normalize(normalize(spotLights[i].position+vViewPosition)+V); gl=max(gl,pow(max(dot(normal,h),0.),70.)*.8); }
          #endif
          outgoingLight+=vec3(1.,.97,.90)*smoothstep(.25,.7,gl)*uNass*.45; }
        #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'wesen' + (zahn ? 1 : 0); m.needsUpdate = true; }); return G; }
export function wesenAn(G, f) { f.obj.updateMatrixWorld(true); G.obj.position.copy(f.obj.position); G.obj.quaternion.copy(f.obj.quaternion); G.obj.scale.copy(f.obj.scale); for (const k in G.knochen) { const a = f.knochen[k]; if (a) { G.knochen[k].position.copy(a.position); G.knochen[k].quaternion.copy(a.quaternion); } } G.obj.updateMatrixWorld(true); }
const DE = [0, .55, 1.1, 1.7, 2.4, 3.2, 4.2];
export function wegMorph(d) { const m = {}; if (d <= 0) return m; d = Math.min(d, 4.2); for (let i = 1; i < 7; i++) if (d <= DE[i]) { const u = (d - DE[i - 1]) / (DE[i] - DE[i - 1]); m['weg' + i] = u; if (i > 1) m['weg' + (i - 1)] = 1 - u; return m; } return m; }
