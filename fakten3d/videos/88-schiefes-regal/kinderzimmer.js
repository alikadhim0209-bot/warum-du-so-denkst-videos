// Tagtraum: das schiefe Hochbett bei Nacht, daneben ein riesiger Korb voller Kissen
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';import {bau,gr} from './raum.js';import {WINKEL} from './regal.js';import {korb} from './dinge.js';
const {PI,sin,cos,abs}=Math;
export const BL=1.62,BY=1.30,BM=V(0,BY,-.55),MD=.15;
const D=V(cos(WINKEL),-sin(WINKEL),0),N=V(sin(WINKEL),cos(WINKEL),0);
// Punkt auf der Matratze: s vom hohen Ende
export const matte=(s,h=0,z=0)=>BM.clone().addScaledVector(D,s-BL/2).addScaledVector(N,MD+h).add(V(0,0,z));
export const KORB=V(1.36,0,-.50);
export const kissenForm=(B,b,h,t,f,p,r)=>B.polster(b,h,t,'stoff:'+f,p,r,{r:t*.45,bauch:.55});
export function kinderzimmer(b){const g=gr(b),O={g};b.umgebung('wohnung',{staerke:.42});bau(b,g,B=>{B.boden(7,5,'dielen:#7d5a42',[0,0,.6]);B.q(7,3.6,.06,'wand:#3d5680',[0,0,-1.25],null,{r:.001});B.q(7,.12,.02,'seide:#c9c4b8',[0,0,-1.21],null,{r:.004});
   for(let i=0;i<26;i++){const x=-2.6+5.2*zufall(i,1),y=.7+2.6*zufall(i,2),r=.018+.014*zufall(i,3);B.form(Array.from({length:10},(_,k)=>{const a=k*PI/5+PI/2,q=k%2?r*.45:r;return[cos(a)*q,sin(a)*q]}),.003,'matt:#e8d28c',[x,y,-1.219])}
   // Bettgestell
   const h='holz:#d9a566',xl=-BL/2-.05,xr=BL/2+.05,yl=BY+sin(WINKEL)*BL/2,yr=BY-sin(WINKEL)*BL/2;for(const z of [-1.02,-.08]){B.q(.065,yl+.52,.065,h,[xl,0,z],null,{r:.008});B.q(.065,yr+.10,.065,h,[xr,0,z],null,{r:.008})}
   B.in([BM.x,BM.y,BM.z],[0,0,-WINKEL],1,()=>{for(const z of [-.47,.47]){B.q(BL+.08,.13,.030,h,[0,-.10,z],null,{r:.006});if(z<0)for(const y of [.24,.40])B.q(BL+.08,.05,.026,h,[0,y,z],null,{r:.006});else B.q(.62,.05,.026,h,[-.50,.26,z],null,{r:.006})}B.q(BL+.04,.03,.92,h,[0,-.03,0]);B.polster(BL,MD,.90,'stoff:#dfe7ef',[0,0,0],null,{r:.05,bauch:.05});});
   B.in(matte(.24,.0,0).toArray(),[0,0,-WINKEL],1,()=>B.polster(.40,.12,.56,'stoff:#fbf6ea',[0,0,0],null,{r:.055,bauch:.45}));
   // Leiter
   for(const x of [.12,.44])B.stab([x,0,.12],[x,BY+.02-sin(WINKEL)*x,-.05],.019,h,{seg:14});for(let i=0;i<4;i++){const y=.22+i*.26,z=lerp(.12,-.05,y/BY);B.stab([.12,y,z],[.44,y,z],.016,h,{seg:14})}
   // unter dem Bett: Höhle mit Kissen, Bücher
   B.polster(.52,.16,.40,'stoff:#c8653f',[-.42,0,-.45],[0,.3,0],{r:.07,bauch:.5});W.buecher?.(B,{pos:[-.05,0,-.95],w:.5,h:.24,t:.17});
   // Mondlampe an der Wand
   B.kug(.13,'leucht:#ffd98e',[-1.35,2.15,-1.16],{seg:36});},33);
  // Kissenkorb: weich gepolstert, Rand genau an der Bettkante
  const k=korb(b,{r:.58,h:.80});k.position.copy(KORB);O.korb=k;const F=['#f3ead6','#8fb7d9','#e9b45e','#d97a6a','#9cc4a2','#c9a3c9','#f3ead6','#e08a4a'];O.kissen=[];for(let i=0;i<15;i++){const q=gr(b),a=i*2.4,r=i<9?.29:.17,sz=.36+.08*zufall(i,3);bau(b,q,B=>B.polster(sz,.20,sz*.8,'stoff:'+F[i%8],[0,-.10,0],null,{r:.085,bauch:.75}),40+i);q.P=V(KORB.x+cos(a)*r,.74+(i<9?0:.13)+.05*zufall(i,5),KORB.z+sin(a)*r);q.R=[.35*sin(a)*1.0+.2*(zufall(i,7)-.5),a,-.35*cos(a)];q.position.copy(q.P);q.rotation.set(...q.R);O.kissen.push(q)}
  b.licht({sonne:[-1.8,3.6,3.2],farbe:'#ffd9a0',staerke:1.75,umgebung:.55,weite:2.6,ziel:[.3,.9,-.4],weich:7});b.aufheller(.45,'#a9c4ff');b.punkt([-1.35,2.1,-.8],'#ffcc80',2.0,3);return O}
// Deckenrolle: sitzt an der Figur, Ruhelage aufrecht von den Füßen bis unter das Kinn
export function deckenrolle(b,m,{farbe='#ee7a1f'}={}){const g=new T.Group(),y1=m._r('hals').y+.012,n=72,k=60,P=[],U=[],I=[];for(let j=0;j<=k;j++){const v=j/k,y=lerp(-.13,y1,v);let r=.245*Math.pow(clamp(v/.10),.5)*lerp(.80,1.06,stufe(0,.75,v));r=lerp(r,.100,stufe(.90,.998,v)**1.5);const tz=lerp(.92,1,v);for(let i=0;i<=n;i++){const a=i/n*2*PI,w=1+.030*sin(a+v*26)+.020*sin(a*5+v*7);P.push(sin(a)*r*w*1.08,y+.012*sin(a*2+v*9),cos(a)*r*w*tz+lerp(.03,.0,v));U.push(i/n*4,v*5)}}for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(I);G.computeVertexNormals();const mt=b.stoff('textil',{farbe,meter:.2});mt.side=T.DoubleSide;const o=new T.Mesh(G,mt);o.castShadow=o.receiveShadow=true;g.add(o);const q=new T.Mesh(new T.TorusGeometry(.100,.020,14,60),mt);q.rotation.x=PI/2;q.position.y=y1-.004;q.castShadow=true;g.add(q);m.add(g);return g}
// Traumrand: helle weiche Kanten vor der Kamera
export function traumrand(b){const t=malTex('traum88',270,480,(c,w,h)=>{c.clearRect(0,0,w,h);const D=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=abs(x/w*2-1),v=abs(y/h*2-1),d=Math.pow(u**4+v**4,.25),a=stufe(.74,1.06,d);const i=(y*w+x)*4;D.data[i]=255;D.data[i+1]=244;D.data[i+2]=222;D.data[i+3]=a*225}c.putImageData(D,0,0)});const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));m.layers.set(1);m.renderOrder=900;m.frustumCulled=false;b.s.add(m);return()=>{const k=b.cam,d=Math.max(.3,k.near*4),H=2*d*Math.tan(k.fov*PI/360);k.updateMatrixWorld();m.scale.set(H*k.aspect*1.01,H*1.01,1);m.position.set(0,0,-d).applyMatrix4(k.matrixWorld);m.quaternion.copy(k.quaternion)}}
