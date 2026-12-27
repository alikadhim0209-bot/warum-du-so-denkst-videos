// Der Mond im schwarzen See: keine Scheibe, sondern ein langer, zerrissener Lichtstreif aus waagerechten Wellenflecken. Beim Aufprall zittert er und reisst auf (k 0..1).
import { THREE } from '/maschine.js';
export function mondstreif(gruppe) { const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 }, st: { value: .5 } }, vertexShader: 'varying vec2 u_; void main(){ u_=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float t,k,st; varying vec2 u_;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float y=u_.y, w=mix(.13,.36,abs(y)); 
 float x=u_.x+(n(vec2(y*9.,t*1.3))-.5)*(.16+.55*k)+(n(vec2(y*26.,t*3.1+7.))-.5)*(.10+.60*k);
 float a=exp(-x*x/(w*w)*(1.6-.9*k))*exp(-y*y*3.2);
 float r=n(vec2(x*3.2+t*.5,y*34.-t*1.1))*.65+n(vec2(x*8.-t*.8,y*78.+t*2.))*.35; 
 a*=smoothstep(.40+.14*k+.22*abs(y),.74+.10*k,r+.16*exp(-y*y*14.)*(1.-k)); gl_FragColor=vec4(vec3(.62,.74,.95)*a*st,1.); }` }); mat.userData = { art: 'glas', kante: 0 };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(17, 40), mat); m.position.set(-14, 25, 78); m.rotation.y = Math.PI + .178; m.renderOrder = 1; m.visible = false; m.userData = { kante: 0 }; gruppe.add(m);
  return { an: (t, k) => { m.visible = true; mat.uniforms.t.value = t; mat.uniforms.k.value = k; }, aus: () => { m.visible = false; } }; }
