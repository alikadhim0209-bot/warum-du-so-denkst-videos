// Kleidung des Jungen, in jeder Einstellung gleich: Jeans mit hellem Seitenstreifen und Naehten, helle Turnschuhe mit weisser Sohle, Pullover mit geripptem Buendchen.
//   anziehen(netz)  einmal je Netz von mm-kind.glb, vor dem Aufteilen in Arme und Beine. Das Muster haengt an der Ruhelage (aRuh) und wandert deshalb mit dem Stoff.
import * as THREE from 'three'; const F = (h) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const TEIL = {
  kleidung0: `float by=vRuh.y, sx=abs(vRuh.x), cx=.103+(.884-by)*.1024, aussen=step(cx-.006,sx), cz=mix(.030,.006,smoothstep(.45,.88,by))+aussen*.026, dz=vRuh.z-cz;
    vec3 g=${F('#46639a')}; float st=sin((vRuh.x+vRuh.y)*1500.)*sin((vRuh.y-vRuh.z)*1500.); g*=1.+.10*st+.14*sin(by*61.+dz*40.)*sin(by*23.+1.);
    float naht=0., strich=step(-.15,sin(by*760.));
    if(aussen>.5){ float a=abs(dz); g=mix(g,${F('#dfe5ee')},1.-smoothstep(.0125,.0140,a)); g=mix(g,${F('#c23b3f')},(1.-smoothstep(.0028,.0040,a))); naht=(1.-smoothstep(.0010,.0019,abs(a-.0200)))*strich; g=mix(g,g*.55,1.-smoothstep(.0008,.0016,abs(a-.0150))); }
    else { naht=(1.-smoothstep(.0010,.0019,abs(abs(dz)-.0045)))*strich; g=mix(g,g*.55,1.-smoothstep(.0008,.0018,abs(dz))); }
    float vorn=step(.02,dz), k=by-(.515+.06*pow(abs(sx-cx)/.07,2.)); g=mix(g,g*.72,vorn*(1.-smoothstep(.0010,.0022,abs(k)))); naht=max(naht,vorn*(1.-smoothstep(.0010,.0019,abs(k-.0055)))*step(-.15,sin(sx*760.)));
    float ta=by-(.80+(sx-.08)*.9); g=mix(g,g*.6,vorn*step(.08,sx)*(1.-smoothstep(.0010,.0022,abs(ta)))); naht=max(naht,vorn*step(.08,sx)*(1.-smoothstep(.0010,.0019,abs(ta+.0055)))*step(-.15,sin(sx*900.)));
    float saum=abs(by-.128); naht=max(naht,(1.-smoothstep(.0010,.0019,saum))*step(-.15,sin(atan(vRuh.z-.02,sx-cx)*46.))); if(by<.112) g*=1.14; g=mix(g,${F('#d9a35c')},naht); float fa=falte(vRuh); g*=1.+clamp(fa*95.,-.55,.38);`,
  kleidung1: `vec3 g=${F('#c9ced6')}; float lx=abs(vRuh.x)-.186, lz=vRuh.z; g=mix(g,${F('#c23b3f')},smoothstep(.002,.0,abs(abs(lx)-.030-.10*(vRuh.y-.045))-.0055)*step(lz,.10)*step(-.02,lz)*step(.035,vRuh.y));
    float sn=step(.0,sin(lz*330.))*step(abs(lx),.020)*step(.045,lz)*step(lz,.125); g=mix(g,${F('#ffffff')},sn); if(lz>.165) g=mix(g,${F('#8f98a6')},.6); if(vRuh.y>.095) g=mix(g,${F('#7d879a')},.55);`,
  kleidung2: `vec3 g=${F('#f3f1ea')}; g=mix(g,${F('#c23b3f')},1.-smoothstep(.0016,.0026,abs(vRuh.y-.024))); g*=.93+.07*step(0.,sin(vRuh.z*500.))*step(vRuh.y,.016);`,
  kleidung3: `vec3 g=${F('#2b4178')}, h=vec3(abs(vRuh.x),vRuh.yz)-vec3(.331,1.142,.018), a=vec3(.122,-.117,.172); float q=dot(h,a)/dot(a,a), r=dot(h,normalize(vec3(.69,.72,0.)));
    g*=1.+.07*sin((vRuh.x+vRuh.y)*1300.)*sin((vRuh.y-vRuh.z)*1300.); g=mix(g,${F('#dfe5ee')},step(.52,q)*step(q,.60)*step(.30,abs(vRuh.x))); g=mix(g,${F('#c23b3f')},step(.635,q)*step(q,.66)*step(.30,abs(vRuh.x)));
    if(abs(vRuh.x)>.30&&q>.80){ g=${F('#8fa3cc')}*(.80+.20*smoothstep(-.4,.4,sin(r*900.))); g=mix(g,${F('#2b4178')}*.5,1.-smoothstep(.0,.02,q-.80)); }`,
};
TEIL.kapuze = `vec3 g=${F('#2b4178')};`;
// Falten: zwei Druckstellen (Ruhelage xyz, Staerke) am rechten Hosenbein; der Stoff wird unter der Hand eingedrueckt und wirft davor strahlenfoermige Falten
export const DRUCK = { uDr: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] } };
const FALTEN = `uniform vec4 uDr[2];
  float falte(vec3 q){ if(q.x>0.) return 0.; float h=0.; for(int i=0;i<2;i++){ float s=uDr[i].w; if(s<.001) continue; vec3 e=q-uDr[i].xyz; float d=length(e), w=atan(e.x*1.2+e.z,e.y), r=smoothstep(.028,.052,d)*(1.-smoothstep(.07,.125,d));
    h+=s*(-.0075*exp(-(d*d)/.0018)+.0085*r*(sin(w*7.+float(i)*2.1+d*38.)*.6+sin(w*12.-d*60.+float(i))*.4)); } return h*smoothstep(.350,.385,q.y); }
`;
// Dreiecke um das rechte Knie teilen, damit die Falten echte Form haben
function verfeinern(g) {
  const A = g.attributes, ix = [...g.index.array], n0 = A.position.count, V = {}, nm = Object.keys(A), drin = (i) => A.position.getX(i) < 0 && A.position.getY(i) > .28 && A.position.getY(i) < .74; for (const n of nm) { V[n] = []; for (let i = 0; i < n0; i++) for (let j = 0; j < A[n].itemSize; j++) V[n].push(A[n].getComponent(i, j)); }
  let L = [], fest = []; for (let i = 0; i < ix.length; i += 3) (drin(ix[i]) && drin(ix[i + 1]) && drin(ix[i + 2]) ? L : fest).push([ix[i], ix[i + 1], ix[i + 2]]); let n = n0;
  for (let r = 0; r < 2; r++) { const K = {}, mitte = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (k in K) return K[k]; for (const q of nm) { const z = A[q].itemSize; if (q === 'skinIndex' || q === 'skinWeight') continue; for (let j = 0; j < z; j++) V[q].push((V[q][a * z + j] + V[q][b * z + j]) / 2); }
      const w = new Map(); for (const e of [a, b]) for (let j = 0; j < 4; j++) { const x = V.skinWeight[e * 4 + j]; if (x > 0) w.set(V.skinIndex[e * 4 + j], (w.get(V.skinIndex[e * 4 + j]) || 0) + x); } const W = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4), su = W.reduce((x, y) => x + y[1], 0); for (let j = 0; j < 4; j++) { V.skinIndex.push(W[j]?.[0] || 0); V.skinWeight.push((W[j]?.[1] || 0) / su); } return (K[k] = n++); };
    L = L.flatMap(([a, b, c]) => { const x = mitte(a, b), y = mitte(b, c), z = mitte(c, a); return [[a, x, z], [x, b, y], [z, y, c], [x, y, z]]; }); }
  for (const q of nm) g.setAttribute(q, new THREE.BufferAttribute(new (q === 'skinIndex' ? Uint16Array : Float32Array)(V[q]), A[q].itemSize)); g.setIndex([...fest, ...L].flat());
}
export function anziehen(o) {
  const teil = TEIL[o.name], g = o.geometry, m = o.material; if (!teil || g.attributes.aRuh) return; if (o.name === 'kleidung0') verfeinern(g); g.setAttribute('aRuh', g.attributes.position.clone());
  const c = g.attributes.color; if (c) { const n = c.count, lu = (i) => c.getX(i) * .3 + c.getY(i) * .59 + c.getZ(i) * .11, a = new Float32Array(n * 4); let s = 0; for (let i = 0; i < n; i++) s += lu(i) / n; for (let i = 0; i < n; i++) { const k = Math.min(1.25, Math.max(.6, lu(i) / (s || 1))); a.set([k, k, k, 1], i * 4); } g.setAttribute('color', new THREE.BufferAttribute(a, 4)); }
  m.color.set('#ffffff'); const alt = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = function (s, r) { alt?.call(m, s, r); s.vertexShader = 'attribute vec3 aRuh; varying vec3 vRuh;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRuh = aRuh;');
    if (o.name === 'kleidung0') { s.uniforms.uDr = DRUCK.uDr; s.vertexShader = FALTEN + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += normal*falte(aRuh);').replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      if(uDr[0].w+uDr[1].w>.001){ vec3 n0=normalize(normal), t1=normalize(cross(n0,vec3(.13,.2,.97))), t2=cross(n0,t1); float f0=falte(aRuh), e=.0035; objectNormal=normalize(n0-t1*(falte(aRuh+t1*e)-f0)/e*.8-t2*(falte(aRuh+t2*e)-f0)/e*.8); }`); } s.fragmentShader = 'varying vec3 vRuh;\n' + (o.name === 'kleidung0' ? FALTEN : '') + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n { ${teil}\n diffuseColor.rgb *= g; }`); };
  m.customProgramCacheKey = () => key + o.name + 'kleid'; m.needsUpdate = true; o.userData.kleid = 1;
}
