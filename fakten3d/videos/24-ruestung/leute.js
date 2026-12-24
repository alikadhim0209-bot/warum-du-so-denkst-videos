// Menschen um 1600: Kleidung aus dem Engine-Bestand plus Lederschürze, Halskrause, Federhut
import {T,V,lerp,clamp,stufe} from 'fakten3d';
import {Mensch,KNOCHEN} from 'mensch';
import {feder_} from './harnisch.js';
const KI=n=>KNOCHEN.findIndex(k=>k.name===n);
// Schürze: legt sich vor die Kleidung, gewichtet auf Rumpf und Hüfte
export function schuerze(b,m,{farbe='#6d4526',lang=.62}={}){const f=m.ur[KI('oa_l')][1]/1.44,nx=26,ny=46,Y0=lang*f,Y1=1.33*f,P=[],U=[],I=[],SI=[],SW=[],pk=[];const beine=new Set(['schuhe','sohle']);
  for(const n in m.teile){if(beine.has(n)||/gesicht|haar|hand|zaehne|zunge|brau|wimp/.test(n))continue;const g=m.teile[n].geometry,p=g.attributes.position;if(!g.attributes.skinIndex)continue;for(let i=0;i<p.count;i+=1){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z>-.02&&Math.abs(x)<.24&&y>Y0-.05&&y<Y1+.05)pk.push([x,y,z])}}
  const br=y=>{const h=y/f;return h>1.12?lerp(.185,.125,stufe(1.12,1.30,h)):h>1.0?.19:lerp(.215,.19,stufe(Y0/f,1.0,h))};
  const Z=[];for(let j=0;j<=ny;j++){const y=lerp(Y0,Y1,j/ny);for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*br(y);let z=-.05;for(const q of pk){const dx=q[0]-x,dy=q[1]-y;if(dx*dx+dy*dy<.0008&&q[2]>z)z=q[2]}Z.push(z)}}
  // unterhalb des Schritts hängt der Stoff glatt: Höchstwert der Zeile, seitlich fallend
  const n=nx+1;for(let j=0;j<=ny;j++){const y=lerp(Y0,Y1,j/ny)/f;if(y<1.0){let mx=0;for(let i=4;i<=nx-4;i++)mx=Math.max(mx,Z[j*n+i]);const w=stufe(1.0,.9,y);for(let i=0;i<=nx;i++){const q=Math.abs(i/nx*2-1);Z[j*n+i]=lerp(Z[j*n+i],mx+.022-.050*q**2.5+.007*Math.sin(i*1.1),w)}}}
  for(let r=0;r<5;r++){const Q=Z.slice();for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=(a,c)=>Q[clamp(c,0,ny)*n+clamp(a,0,nx)];Z[j*n+i]=Math.max(r<4?Q[j*n+i]-.001:Q[j*n+i]-.006,(k(i-1,j)+k(i+1,j)+k(i,j-1)+k(i,j+1)+k(i,j)*2)/6)}}
  const h=KI('huefte'),b1=KI('bauch'),b2=KI('bauch2'),b3=KI('brust1'),b4=KI('brust');const yk=[h,b1,b2,b3,b4].map(k=>m.ur[k][1]);
  for(const o of [.010,.007])for(let j=0;j<=ny;j++){const y=lerp(Y0,Y1,j/ny);for(let i=0;i<=nx;i++){P.push((i/nx*2-1)*br(y),y,Z[j*n+i]+o);U.push((i/nx-.5)*.42/.5,y/.5);const K=[h,b1,b2,b3,b4];let a=0;while(a<4&&y>yk[a+1])a++;const e=a<4?clamp((y-yk[a])/(yk[a+1]-yk[a])):0;if(y<yk[0]){SI.push(h,0,0,0);SW.push(1,0,0,0)}else{SI.push(K[a],K[Math.min(4,a+1)],0,0);SW.push(1-e,e,0,0)}}}
  const N=(ny+1)*n;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*n+i;I.push(a,a+1,a+n+1,a,a+n+1,a+n,a+N,a+N+n+1,a+N+1,a+N,a+N+n,a+N+n+1)}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('uv',new T.Float32BufferAttribute(U,2));ge.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));ge.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));ge.setIndex(I);ge.computeVertexNormals();
  const ma=b.stoff('leder',{farbe,wdh:[2,2],rau:.75});ma.side=T.DoubleSide;return m.netzTeil('schuerze',ge,ma)}
// Halskrause: gefaltete Rüsche
export function krause(b,m,{r=.150,farbe='#f4f1e8',n=26,hoch=.0}={}){const P=[],I=[],S=n*10,K=6;for(let k=0;k<=K;k++)for(let i=0;i<=S;i++){const a=i/S*2*Math.PI,u=k/K,R=lerp(.060,r,u),h=Math.sin(a*n)*.017*stufe(0,.5,u);P.push(Math.sin(a+Math.cos(a*n)*.02*u)*R,h+.012*u*Math.cos(a)*-1.2+hoch,Math.cos(a+Math.cos(a*n)*.02*u)*R*1.02)}for(let k=0;k<K;k++)for(let i=0;i<S;i++){const a=k*(S+1)+i;I.push(a,a+S+1,a+1,a+1,a+S+1,a+S+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const e=new T.Mesh(g,new T.MeshStandardMaterial({color:farbe,roughness:.85,side:T.DoubleSide}));e.castShadow=e.receiveShadow=true;e.position.set(0,-.006,.006);e.rotation.x=.20;m.k.hals.add(e);return e}
const T_=(schnitt,farbe,x={})=>({schnitt,farbe,...x});
const STIEFEL=(f='#3a2819')=>T_('gummistiefel',f,{gewebe:'leder',farbe_z:'#241710'}),HOSE=(f,x={})=>T_('stoffhose',f,{gewebe:'wolle',rein:'gummistiefel',...x});
export const SCHMIED={gesicht:18,haar:'geheimrat',bart:'voll',teile:[T_('hemdarbeit','#d8cdb4',{rein:true}),HOSE('#4a3f35'),STIEFEL('#33241a')]};
export const LEHRLING={gesicht:16,teile:[T_('hemdstehkragen','#d9cfb8',{rein:true}),HOSE('#5d4a34'),STIEFEL('#4a3524'),T_('weste','#6e4a2c',{gewebe:'wolle'})]};
export const SCHUETZE={gesicht:30,hut:{form:'hut',farbe:'#2d2621',band:'#7a1f28',krempe:.085},teile:[HOSE('#4a2f22'),STIEFEL(),T_('hemdstehkragen','#8c2f2a',{rein:true}),T_('weste','#a98a55',{gewebe:'leder'}),T_('guertel','#3a2415')]};
export const SOLDAT={gesicht:26,hut:{form:'hut',farbe:'#4b3a28',band:'#1f4a5a',krempe:.080},teile:[HOSE('#3f4438'),STIEFEL('#33241a'),T_('hemdstehkragen','#b9a884',{rein:true}),T_('weste','#8a5a34',{gewebe:'leder'}),T_('guertel','#3a2415')]};
export const KAEUFER={gesicht:54,hut:{form:'hut',farbe:'#17171b',band:'#c8a24a',krempe:.070},teile:[HOSE('#1f1c26',{gewebe:'tuch'}),STIEFEL('#1d1715'),T_('hemdstehkragen','#4a1626',{gewebe:'seide',rein:true}),T_('weste','#4a1626',{gewebe:'tuch'}),T_('guertel','#2a1a12')]};
export const REITER={gesicht:34,hut:true,teile:[HOSE('#5a2126'),STIEFEL('#33241a'),T_('hemdstehkragen','#a8834f',{gewebe:'leder'})]};
export function leute(b,o,{leder,rand,feder,...x}={}){const m=new Mensch({...o,...x});b.add(m);if(leder)schuerze(b,m,typeof leder==='object'?leder:{});if(rand)krause(b,m,typeof rand==='object'?rand:{});if(feder)m.kopf.add(feder_(b,feder,[.085,.085,-.03],.95));return m}
