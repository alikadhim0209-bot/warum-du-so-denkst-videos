// Gemeinsames: Kürzel, Haltungen, Anker für alle Szenen
import {T,V,kf,lerp,clamp,stufe,zufall} from 'fakten3d';
import * as W from 'welt';
import {umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp} from './griffe.js';
import {kneif} from './griffe2.js';
import {s1,haut,mund,achsen,mix,strecken,stoffpunkt} from './spiel.js';
import {hook} from './hook.js';
import * as L from './leute.js';import * as D from './dinge.js';import * as O from './orte.js';
import {marke,markePixel} from '../../engine/marke.js';
export {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,stoffpunkt,hook,L,D,O,marke,markePixel};
export const {mf}=L;
export const S=(name,satz,wort,nr,versatz,bau)=>({name,ab:satz!=null?{satz,...(wort?{wort}:{}),...(nr?{nr}:{}),...(versatz!=null?{versatz}:{})}:0,bau});
export const haeng=(m,n,o={})=>{m._haengen(n,{vor:.10,ab:.17,beuge:.05,...o});m.finger(n,.30,{zei:.2,dau:.3})};
export const steh=(m,x,z,yaw,t,op={})=>{const {y=0,...r}=op;m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);m.stehen(t,r);m.updateMatrixWorld(true);haeng(m,'l');haeng(m,'r')};
// Gehen/Trippeln von A nach B: s = Weg
export const geh=(m,x,z,yaw,s,op={})=>{m.position.set(x,op.y||0,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true);const laenge=op.laenge||.62;m.gehen(m.gehPhase(s,{laenge}),{laenge,rennen:op.rennen||0,beugen:op.beugen??.04});m.updateMatrixWorld(true)};
export const Q=(x,y,z,o='YXZ')=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,o));
export const mess=(b,o,t,n)=>{const k=Math.round(t*4);if(b._mk===n+k)return;b._mk=n+k;const p=markePixel(b,o);console.log('ZEICHEN',n,'S'+b._nr,t.toFixed(2),p.breite,p.mitte.join('/'),p.richtig?'':'GESPIEGELT')};
export const nick=(t,T0,n=2,per=.34,a=.16)=>{const x=(t-T0)/per;return x<0||x>n?0:a*sin(PI*(x%1))**2};
export const pulse=(t,H,b=.05,c=.10)=>H.reduce((a,h)=>Math.max(a,stufe(h-b,h,t)*(1-stufe(h,h+c,t))),0);
export const nach=(t,H,k=9,f=24)=>H.reduce((a,h)=>a+(t>h?exp(-(t-h)*k)*sin((t-h)*f):0),0);
export const hz=(m,n)=>m.k['ha_'+n].getWorldPosition(V());
// Mehrere Kameraeinstellungen mit hartem Schnitt: [[t0,[[z,pos,ziel,fov,roll]…]],…]
export const schnitt=(b,t,L_)=>{let i=0;while(i+1<L_.length&&t>=L_[i+1][0])i++;kamBahn(b,t,L_[i][1]);return i};

import {Pony,lebt,kaut,schuettelt} from './pony.js';export {Pony,lebt,kaut,schuettelt};
export const wo=(m,x,z,yaw,y=0)=>{m.position.set(x,y,z);m.rotation.set(0,yaw,0);m.updateMatrixWorld(true)};
// Zimmer mit allem, was immer da ist: Kiste und großes Kissen. zk: Zeichen auf Kiste, zp: Zeichen auf Kissen
export const zimmer=(b,o={})=>{const {zk=true,zp=true,kiste=true,...r}=o,R=O.wohn(b,r);if(kiste)R.kiste=D.bastelkiste(b,{zeichen:zk});R.kissen=D.kissen(b,{zeichen:zp});R.kissen.position.copy(O.aufSofa(.46,.70,-.045));R.kissen.rotation.set(-.24,O.SOFA[2],0,'YXZ');return R};
// auf dem Sofa / im Sessel sitzen
export const sofaSitz=(m,t,q=-.14,op={})=>{const p=O.aufSofa(q,0,.10+(op.vor||0));wo(m,p.x,p.z,O.SOFA[2]+(op.yaw||0));const {vor,yaw,...r}=op;m.sitzen(t,.445,r);m.updateMatrixWorld(true)};
export const sesselSitz=(m,t,op={})=>{const p=O.aufSessel(0,0,.10);wo(m,p.x,p.z,O.SESSEL[2]+(op.yaw||0));const {yaw,...r}=op;m.sitzen(t,.445,r);m.updateMatrixWorld(true)};
// Knien: sitz 0 aufrecht … 1 auf den Fersen; einbein: rechter Fuß steht vorn
export const knien=(m,t,{sitz=1,ein=false,op={}}={})=>{const s=m.scale.x,hg=m._r('os_l').y+m.sohle,L1=m._r('os_l').distanceTo(m._r('us_l')),L2=m._r('us_l').distanceTo(m._r('fu_l')),kn=.055/s,hoch=kn+L1*.985,tiefS=.15/s+.02,h=lerp(hoch,tiefS,sitz);m.pose({atem:sin(t*1.9),tief:hg-h,...op});m.updateMatrixWorld(true);for(const [n,q] of [['l',1],['r',-1]]){const H=m.k['os_'+n].getWorldPosition(V());m.worldToLocal(H);if(ein&&n==='r'){m.fuss(n,m._p(H.x-.01,0,H.z+L1*.92),{knie:m._r_(q*.1,.3,1)});continue}const dy=H.y-kn,kz=H.z+Math.sqrt(Math.max(0,L1*L1-dy*dy)),d=V(q*.02,.035/s,-L2).applyMatrix4(new T.Matrix4());const A=V(H.x+q*.03+d.x,kn+.02,kz-L2*.985);
    // Sohle zeigt nach hinten oben: Ziel so wählen, dass das Gelenk auf A liegt
    const sp=1.45,sz=m._r('fu_'+n).y+m.sohle;m.fuss(n,m._p(A.x,A.y-sz,A.z),{knie:m._r_(q*.10,-1,.6),spitze:sp,drehung:.05})}m.updateMatrixWorld(true);haeng(m,'l');haeng(m,'r')};
// Kreidefantasie: Pony mit Umriss, Sonne, gestrichelte Gedankenlinie von K (Kopf) zum Pony
export const fantasie=(b,K,{linie=true}={})=>{const p=new Pony({kreide:true});b.s.add(p);p.position.set(PX,0,PZ);p.rotation.y=PYAW;const so=D.kreide(b,D.sonne(.56,1.74,-1.62,.17));let li=null;if(linie){const E=V(PX-.18,1.16,PZ+.10),c=new T.CatmullRomCurve3([K,K.clone().lerp(E,.25).add(V(.02,.17,0)),K.clone().lerp(E,.65).add(V(0,.17,0)),E]),n=9;li=D.kreide(b,Array.from({length:n},(_,i)=>({p:[0,.5,1].map(q=>c.getPoint((i+q*.55)/n).toArray()),f:D.KF[i%5],r:.0105-.0005*i})))}return{p,so,li,setze(t,zeig=1,weg=0){so.setze(t,zeig,weg);if(li)li.setze(t+.06,zeig,weg);p.uk&&(p.uk.d.value=weg)}}};
export const PX=.05,PZ=-.86,PYAW=.70;
// echtes und erträumtes Pony stehen gleich da: Kopfhaltung im ersten und letzten Bild
export const ponySteht=(p,t,h={})=>{p.position.set(PX,0,PZ);p.rotation.y=PYAW;p.steht(t,{});p.halt({...lebt(t),...kaut(t,1),gier:-.18+.03*sin(t*.8),hals:.02,kopf:.06,schweif:.10*sin(t*2.1),t,...h})};
export const KAM0=[[.13,1.60,4.86],[.125,.545,1.3],42];
// Erinnerung: ganze Gruppe blass und kreidig färben (eigene Stoffkopien, andere Figuren bleiben)
export const geist=(g,o={})=>{const M=new Map(),{ton='#c9d4ea',st=.74}=o,c=new T.Color(ton),u={value:0};g.traverse(q=>{if(!q.isMesh||!q.material)return;const f=m=>{if(M.has(m))return M.get(m);const n=m.clone();n.onBeforeCompile=(s,r)=>{m.onBeforeCompile&&m.onBeforeCompile.call(m,s,r);s.uniforms.uGa=u;s.fragmentShader='uniform float uGa;\n'+s.fragmentShader.replace(/#include <opaque_fragment>/,`#include <opaque_fragment>
{float gl=dot(gl_FragColor.rgb,vec3(.3,.55,.15));vec3 gk=vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)});gl_FragColor.rgb=mix(gl_FragColor.rgb,gk*(.22+1.05*sqrt(max(gl,0.))),${st.toFixed(2)});float gh=fract(sin(dot(floor(gl_FragCoord.xy/3.),vec2(12.9,78.2)))*4375.5);if(gh<uGa)discard;}`)};n.customProgramCacheKey=()=>'geist80'+(m.customProgramCacheKey?m.customProgramCacheKey():'');n.userData=m.userData;M.set(m,n);return n};q.material=Array.isArray(q.material)?q.material.map(f):f(q.material)});g.weg=u;return g};
