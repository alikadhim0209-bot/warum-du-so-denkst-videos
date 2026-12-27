// Haut der Hauptfigur in "Menge: null": Hautzeichnung je Bildpunkt an der Ruhelage (Meter). Im Mittel bleibt der Hautton gleich, damit Gesicht, Nacken und Haende zusammenpassen
import { THREE } from '/maschine.js'; import { RAUSCH } from '/wesen-menge.js';
export const HAUTL = { value: { r: 1, g: 1, b: 1 } };   // Farbe des Restlichts auf der Haut (rot im Notlicht)
export function hautzeichnung(f) { for (const o of f.netze) { const kopf = o.name === 'kopf'; if (!kopf && o.name !== 'koerper') continue; const alt = o.material.onBeforeCompile, key = o.material.customProgramCacheKey?.call(o.material);
  o.material.onBeforeCompile = (s, r) => { alt?.call(o.material, s, r); s.uniforms.uHautL = HAUTL; s.vertexShader = 'varying vec3 vHz;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHz = position;'); s.fragmentShader = 'varying vec3 vHz; uniform vec3 uHautL;\n' + RAUSCH + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    { vec3 p = vHz, k = vec3(1.); float fw = length(fwidth(p)), n1 = wn(p*55.), n2 = wn(p*170.+3.), n3 = wn(p*620.+9.);
      k *= 1. + .10*(n1-.5) + .09*(n2-.5) + .13*(n3-.5)*(1.-smoothstep(.0004,.0012,fw)); k *= mix(vec3(1.), vec3(1.045,.985,.965), smoothstep(.5,.75,wn(p*32.+20.)));
      ${kopf ? `float ax = abs(p.x), v_ = step(.05, p.z), sx = p.x > 0. ? 1. : .86;
      // muede Augen: weiche Schatten unter und innen neben dem Auge, feine Tasche
      { vec2 q = vec2((ax-.0275)/.0185, (p.y-1.7758-.0012*sx)/.0088); float a = exp(-dot(q,q)*1.1)*v_; k *= mix(vec3(1.), vec3(.58,.49,.55), a*.88*sx); vec2 i = vec2((ax-.0140)/.0055, (p.y-1.7850)/.0100); k *= mix(vec3(1.), vec3(.74,.68,.70), exp(-dot(i,i))*.7*v_);
        float yb = 1.7728 + 7.5*(ax-.029)*(ax-.029); float b = exp(-pow((p.y-yb)/.00075,2.))*smoothstep(.013,.019,ax)*smoothstep(.045,.036,ax); k *= 1. - .36*b*v_*sx; k *= 1. + .10*exp(-pow((p.y-yb+.0022)/.0017,2.))*smoothstep(.014,.020,ax)*smoothstep(.043,.034,ax)*v_; }
      // Nase: heller Ruecken, dunklere Flanken, Fluegel; Wangen und Nasenspitze waermer
      { float h = smoothstep(1.752,1.764,p.y)*smoothstep(1.812,1.796,p.y)*v_; k *= 1. + h*(.11*exp(-pow((p.x-.0006)/.0040,2.)) - .11*exp(-pow((ax-.0105)/.0038,2.))); vec2 s1 = vec2(p.x/.011, (p.y-1.758)/.008); k *= mix(vec3(1.), vec3(1.09,.93,.90), exp(-dot(s1,s1))*v_); vec2 w = vec2((ax-.045)/.017, (p.y-1.757)/.014); k *= mix(vec3(1.), vec3(1.10,.94,.90), exp(-dot(w,w))*.8); vec2 fl = vec2((ax-.0185)/.0022, (p.y-1.7600)/.0070); k *= 1. - .22*exp(-dot(fl,fl))*v_; float ph = exp(-pow(p.x/.0022,2.))*smoothstep(1.7205,1.7240,p.y)*smoothstep(1.7470,1.7400,p.y); k *= 1. - .12*ph*v_; }
      // Bartschatten und Stoppeln um Kinn und Kiefer, etwas ueber der Lippe
      { float b = max(smoothstep(1.722,1.700,p.y)*smoothstep(.035,.075,p.z), smoothstep(1.7215,1.7245,p.y)*smoothstep(1.7400,1.7330,p.y)*smoothstep(.030,.022,ax)*v_); b *= smoothstep(.25,.6,wn(p*48.+4.)+.25); float st = smoothstep(.66,.80,wn(p*vec3(1150.,820.,1150.))); k *= 1. - b*(.10 + .30*st*(1.-smoothstep(.0003,.0009,fw))); }
      // Muttermale, kleine Narbe am Kinn, Stirnglanz
      { float m = 1.-smoothstep(.0011,.0016,length(p.xy-vec2(.0385,1.7475))); m = max(m, .8*(1.-smoothstep(.0006,.0010,length(p.xy-vec2(-.0245,1.7395))))); m = max(m, .7*(1.-smoothstep(.0006,.0010,length(p.xy-vec2(.0470,1.7690))))); k *= 1. - .55*m*v_; vec2 n = vec2((p.x+.0125-(p.y-1.690)*.35)/.0009, (p.y-1.690)/.0060); k *= 1. + .20*exp(-dot(n,n))*v_; vec2 g = vec2(p.x/.030, (p.y-1.838)/.013); k *= 1. + .05*exp(-dot(g,g)); }
      // zarte Stirnlinien, leicht schief
      { float l = exp(-pow((p.y-1.8345-.0012*sin(p.x*90.+1.))/.0006,2.)) + .7*exp(-pow((p.y-1.8425-.0010*sin(p.x*70.))/.0006,2.)); k *= 1. - .10*l*smoothstep(.034,.018,ax+.004*sin(p.x*300.))*v_; }` : ''}
      diffuseColor.rgb *= k; }`).replace('#include <opaque_fragment>', `// Haut im Schatten bleibt Haut: hoechstens etwa ein Drittel dunkler, gleicher Farbton
    { vec3 q = diffuseColor.rgb; float haut = step(1.9, q.r/max(q.g, .001)) * step(q.r/max(q.g, .001), 4.) * step(q.r, .42) * step(.06, q.r); outgoingLight = max(outgoingLight, q*.58*haut*uHautL); }
    #include <opaque_fragment>`); };
  o.material.customProgramCacheKey = () => 'hautzeichnung' + kopf + key; o.material.needsUpdate = true; } }
