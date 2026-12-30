// Sohlenform der grauen Stiefel und passende Abdrücke im schwarzen Sand
import {T,V,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';
const {sin,cos,abs,PI,exp}=Math;
// halbe Breite der Sohle bei v=0 (Ferse) .. 1 (Spitze)
const hb=v=>{const b=.78*Math.sqrt(clamp(1-((v-.17)/.175)**2))*(v<.17?1:0)+(v>=.17?lerp(.78,.62,stufe(.17,.42,v)):0);const w=v>.42?lerp(.62,1,stufe(.42,.70,v)):0;let r=Math.max(v>=.17&&v<=.42?b:0,v<.17?b:0,w);if(v>.70)r=Math.sqrt(clamp(1-((v-.70)/.302)**2));return r};
const mx=(v,s)=>s*(-.10*stufe(.45,1,v)+.03*stufe(.45,.1,v)); // Spitze leicht nach innen
export const SOHLE={L:.252,B:.092}; // Welt, bei 1,47 m gemessen (siehe leute.js sohlen)
const pt=(v,a,L,B,s)=>[(mx(v,s)+a*hb(v))*B/2,(v-.5)*L];
const stern=(r,n=5)=>Array.from({length:n*2},(_,i)=>{const a=i/(n*2)*2*PI,q=i%2?r*.42:r;return[sin(a)*q,cos(a)*q]});
export const VS=.70; // Lage des Sterns (Ballen)
export function sternform(r){const s=new T.Shape();stern(r).forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s}
export function sohlenform(L,B,s){const n=46,q=new T.Shape(),P=[];for(let i=0;i<=n;i++)P.push(pt(i/n,1,L,B,s));for(let i=n;i>=0;i--)P.push(pt(i/n,-1,L,B,s));P.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));const st=[];for(const v of [.06,.14,.22,.44,.90,.97])for(const k of [-1,1]){const h=new T.Shape(),d=.022;const a=pt(v-d,k*.12,L,B,s),c=pt(v-d,k*.80,L,B,s),e=pt(v+d,k*.80,L,B,s),f=pt(v+d,k*.12,L,B,s);h.moveTo(...a);h.lineTo(...c);h.lineTo(...e);h.lineTo(...f);h.closePath();st.push(h)}return{rand:q,stollen:st,sz:(VS-.5)*L}}
// Abstand zum Umriss (vereinfachte Formel): >0 innen
const innen=(x,z,L,B,s)=>{const v=z/L+.5;if(v<=0||v>=1)return -Math.max(-v,v-1)*L;const w=hb(v)*B/2,d=w-abs(x-mx(v,s)*B/2);return Math.min(d,Math.max(.0,Math.min(v,1-v))*L*1.4+.0)};
const imStern=(x,z,r)=>{const R=Math.hypot(x,z);if(R>r)return -(R-r);let a=Math.atan2(x,z);const p=PI/5;a=abs(((a+PI*4)%(2*p))-p);a=p-a;/* 0 = Zacke */const o=[0,r],i=[sin(p)*r*.42,cos(p)*r*.42],q=[sin(a)*R,cos(a)*R];const ex=i[0]-o[0],ey=i[1]-o[1],l=Math.hypot(ex,ey);return ((q[0]-o[0])*-ey+(q[1]-o[1])*ex)/l*-1*-1};
// Vorzeichenabstand zu einem Vieleck (innen > 0)
const sdP=(P,x,y)=>{let d=1e9,c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [ax,ay]=P[i],[bx,by]=P[j],ex=bx-ax,ey=by-ay,wx=x-ax,wy=y-ay,h=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey||1e-9));d=Math.min(d,Math.hypot(wx-ex*h,wy-ey*h));if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)c=!c}return c?d:-d};
const UM=new Map(),umriss=(L,B,s)=>{const k=[L,B,s].join();if(!UM.has(k)){const P=[],n=40;for(let i=0;i<=n;i++)P.push(pt(i/n,1,L,B,s));for(let i=n;i>=0;i--)P.push(pt(i/n,-1,L,B,s));UM.set(k,{P,S:stern(B*.36)})}return UM.get(k)};
// Höhe des Abdrucks: Rand aufgeworfen, innen Profil. liefert [y, Helligkeit]
export function druck(x,z,L,B,s,saat=0){const U=umriss(L,B,s),d=sdP(U.P,x,z),k=rausch(x*90+saat,z*90,3),g=rausch(x*28+saat*3,z*28,7);if(d<=0){const o=-d,y=(.0125+.0035*g+.0012*k)*exp(-(((o-.0045)/.0105)**2));return[y,.95+.30*exp(-(((o-.004)/.008)**2))+.10*k,o]}
  const kan=stufe(0,.0075,d);let y=lerp((.0125+.0035*g)*exp(-.184),.0014,kan),h=lerp(1.1,.55,kan);const zs=z-(VS-.5)*L,xs=x-mx(VS,s)*B/2,st=sdP(U.S,xs,zs);if(st>-.0015){const q=stufe(-.0015,.0022,st);y+=.0068*q;h=lerp(h,2.0,q)}else if(Math.hypot(xs,zs)>B*.36+.004){const v=z/L+.5;for(const c of [.06,.14,.22,.44,.90,.97]){const e=.022-abs(v-c);const w=hb(v)*B/2,a=abs(x-mx(v,s)*B/2);const f=Math.min(e*L,a-w*.12,w*.80-a);if(f>-.001){const q=stufe(-.001,.0025,f);y+=.0034*q;h=lerp(h,1.05,q)}}}return[y+.0006*k,h+.08*k,0]}
// Ein Abdruck: n = Feinheit
const GC=new Map();
export function abdruck(b,{s=1,n=60,L=SOHLE.L,B=SOHLE.B,saat=1,mat,eltern}={}){const key=[s,n,L,B,saat].join();let g=GC.get(key);if(!g){const w=B/2+.034,h=L/2+.034,m=Math.round(n*h/w);g=new T.PlaneGeometry(2*w,2*h,n,m);g.rotateX(-PI/2);const p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const [y,c]=druck(p.getX(i),p.getZ(i),L,B,s,saat);p.setY(i,y+.0012);const o=Math.max(0,-sdP(umriss(L,B,s).P,p.getX(i),p.getZ(i)));C.push(c,c,c*1.02,stufe(.031,.015,o))}g.setAttribute('color',new T.Float32BufferAttribute(C,4));g.computeVertexNormals();GC.set(key,g)}
  const q=new T.Mesh(g,mat);q.receiveShadow=true;q.castShadow=false;(eltern||b.s).add(q);return q}
// Spur entlang einer Bahn: orte = [[x,z,winkel,seite]]
export function schritte(P,{schritt=.52,breit=.085,von=0,bis}={}){const c=new T.CatmullRomCurve3(P.map(([x,z])=>V(x,0,z)),false,'centripetal'),G=c.getLength(),O=[];let k=0;for(let s=von;s<(bis??G);s+=schritt,k++){const u=clamp(s/G),p=c.getPointAt(u),t=c.getTangentAt(u),se=k%2?1:-1;O.push([p.x+t.z*breit*se,p.z-t.x*breit*se,Math.atan2(t.x,t.z)+.07*se,se,s])}return O}
