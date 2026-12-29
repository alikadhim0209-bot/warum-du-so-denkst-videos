// Pflegeheim hinter der Hecke: gelbes Haus mit weißen Fenstern, Garten, Dahlienbeete, Kiesweg zur Lücke, Gartentor
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';import * as W from 'welt';
const PI=Math.PI,{sin,cos,abs}=Math;
export const WEG=[[4.35,-1.2],[4.3,-2.35],[5.95,-2.75],[6.1,-4.1],[4.6,-6.2],[2.8,-9.6],[1.2,-17.6]];
export function heim(B,b,o){
  const g=(x,y,z,w,t,m)=>B.boden(w,t,m,[x,y,z]);g(0,-.01,-17,64,30,'wiese:#b8c065');
  // Kiesweg als Band
  const K=new T.CatmullRomCurve3(WEG.map(([x,z])=>V(x,.012,z)),false,'centripetal'),P=[],N=[],U=[],I=[],n=60;for(let i=0;i<=n;i++){const p=K.getPointAt(i/n),t=K.getTangentAt(i/n),q=V(t.z,0,-t.x).setLength(.62+.25*stufe(.4,.8,i/n));for(const s of [-1,1]){P.push(p.x+q.x*s,.014,p.z+q.z*s);N.push(0,1,0);U.push(p.x+q.x*s,p.z+q.z*s)}if(i<n){const A=i*2;I.push(A,A+1,A+3,A,A+3,A+2)}}B.roh(P,N,U,I,'putz:#e6d6b4',null,null,{fest:true,streu:0});{const J=[];for(let i=0;i<I.length;i+=3)J.push(I[i],I[i+2],I[i+1]);B.roh(P,N,U,J,'putz:#e6d6b4',null,null,{fest:true,streu:0})}
  g(1.0,.012,-18.6,12,1.8,'putz:#e6d6b4');
  // Haupthaus und Seitenflügel
  const H=(p,rot,x)=>W.haus(B,{pos:p,rot,eg:3.1,hs:2.8,nr:' ',schilder:false,laden:null,tiefe:7,...x});
  H([1.0,0,-20.0],0,{b:11.5,stock:2,art:'altbau',farbe:'#f3cf7e',laeden:'#4f8a6a',blumen:true,dachfarbe:'#a8503a',balkon:1});H([-9.2,0,-19.0],.18,{b:8,stock:1,art:'altbau',farbe:'#f0d9a0',laeden:'#4f8a6a',blumen:true,dachfarbe:'#a8503a'});H([11.4,0,-18.8],-.18,{b:8,stock:1,art:'altbau',farbe:'#f0d9a0',laeden:'#4f8a6a',blumen:true,dachfarbe:'#a8503a'});
  // Beete mit Dahlien (dieselben Farben wie im Strauß)
  const beet=(x,z,l,t,s)=>{B.q(l+.1,.09,t+.1,'stein:#d8ccb4',[x,0,z],null,{r:.02});B.q(l,.03,t,'erde:#7a5a3c',[x,.075,z]);const m=Math.round(l*t*15);for(let i=0;i<m;i++)W.blumen(B,{pos:[x+(zufall(i,s)-.5)*(l-.2),.08,z+(zufall(i,s+1)-.5)*(t-.15)],n:4,r:.13,hoehe:.52+.16*zufall(i,s+2),farben:['#f07a1c','#f6b41c','#ee5a18','#fbcf3a'],rot:i})};
  beet(-1.4,-4.2,3.4,1.0,3);beet(1.4,-6.6,2.6,1.0,13);beet(-3.6,-7.6,2.6,1.1,23);beet(6.6,-7.6,2.6,1.1,33);beet(-1.8,-12.6,3.0,1.1,43);beet(5.2,-13.0,3.0,1.1,53);
  // Bänke im Garten, Tisch
  W.bank(B,{l:1.7,pos:[-1.6,0,-8.9],rot:.25,holz:'#a5703f'});W.bank(B,{l:1.7,pos:[4.6,0,-9.9],rot:-.35,holz:'#a5703f'});
  for(const [x,z,h] of [[-6.4,-5.4,1.1],[8.6,-5.2,1.2],[-5.6,-11.6,.9],[7.2,-11.4,.9]])W.busch(B,{pos:[x,0,z],hoehe:h,breit:1.5,dicht:40,farbe:'#8f9a3a'});
  tor(B)}
export function tor(B){
  // niedriges Gartentor in der Heckenlücke (steht offen)
  for(const x of [3.80,4.90]){B.q(.10,1.05,.10,'lack:#f2ece0',[x,0,-1.62],null,{r:.01});B.kug(.055,'lack:#f2ece0',[x,1.10,-1.62])}
  B.in([3.86,0,-1.60],[0,1.75,0],1,()=>{for(let i=0;i<7;i++)B.q(.075,.80+.10*sin(i/6*PI),.022,'lack:#f2ece0',[.08+i*.145,.06,0],null,{r:.005});for(const y of [.24,.66])B.q(.98,.07,.026,'lack:#f2ece0',[.50,y,-.022],null,{r:.005})})}
