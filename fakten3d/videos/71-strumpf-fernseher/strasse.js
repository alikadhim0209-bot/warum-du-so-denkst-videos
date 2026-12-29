// Gegenüber: schmales Haus mit drei großen Fenstern (je ein Zimmer) und die ganze Straße in der Dämmerung
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';import {fernseher} from './geraet.js';import * as D from './dinge.js';
const {sin,cos,abs,PI,floor}=Math;
export const ET=[.55,3.45,6.35],FW=2.1,FH=1.75,FS=.50;       // Fußböden, Fenster: Breite, Höhe, Brüstung
const TAPF=[['#7f9a86','#d9c9a0'],['#a9785a','#e2d2a8'],['#6d7fa0','#d8c48c']];
export const himmelAbend=b=>{W.himmelswelt(b,{art:'abend',sonne:[-.55,.42,.70],weite:7,ziel:[0,3.5,0],st:1.15,um:.50,fern:24,wolken:7,sf:'#ffb98a',nebel:.004});b.look('klar',{farbtreu:.8,bloom:.32})};
// Zimmer: Kasten hinter dem Fenster, y0 = Fußboden. tv: {x,z,rot}
export function zimmer(b,B,i,y0,{tv=[-.52,-1.30,.50],lampe=[1.02,-1.7],t=2.5,hell=1,truhe=true,fern=true}={}){const [fa,mu]=TAPF[i],Z=-.24,w=3.4;
  B.fl(w,t,'parkett:#8a5c3a',[0,y0,Z-t/2],[-PI/2,0,0]);B.fl(w,t,'putz:#e4d9c0',[0,y0+2.65,Z-t/2],[PI/2,0,0]);B.fl(w,2.65,'wand:'+fa,[0,y0+1.325,Z-t],0);for(const s of [-1,1])B.fl(t,2.65,'wand:'+fa,[s*w/2,y0+1.325,Z-t/2],[0,-s*PI/2,0]);
  for(let k=0;k<17;k++)B.q(.018,2.4,.004,'matt:'+mu,[-1.6+k*.2,y0+.13,Z-t+.003],null,{r:.001});B.q(w,.13,.02,'seide:#ece2cb',[0,y0,Z-t+.01]);
  W.bilderrahmen(B,{pos:[.10,y0+1.62,Z-t+.02],b:.42,h:.34,motiv:i+1,rahmen:'holz:#5b3a26'});W.bilderrahmen(B,{pos:[-1.15,y0+1.55,Z-t+.02],b:.30,h:.38,motiv:i,rahmen:'gold:#a98445'});
  if(lampe)W.stehlampe(B,{pos:[lampe[0],y0,lampe[1]],h:1.62,schirm:['#ffdca6','#ffc98a','#ffe6c0'][i]});W.teppich(B,{pos:[.1,y0,-1.35],b:2.2,l:1.5,farbe:['#3f5f7a','#7f3b3a','#4f6a4a'][i]});
  const li=b.punkt([.35,y0+2.15,-1.0],'#ffd9a0',3.6*hell,3.2);const R={li,y0};if(fern)R.tv=fernseher(b,{pos:[tv[0],y0,tv[1]],rot:tv[2],holz:['holz:#8a5a34','holz:#6b4226','holz:#a06a3c'][i]});return R}
// Fassade mit drei Fensteröffnungen übereinander
export function fassade(B,{nur}={}){const m='putz:#c08a63',s='putz:#d9d2c6',r='seide:#f3efe6',H=ET[2]+3.1,X=3.3;const o=ET.map(y=>[y+FS,y+FS+FH]);const w=(a,c,y0,y1)=>B.q(c-a,y1-y0,.22,m,[(a+c)/2,y0,-.11],null,{r:.004});w(-X,-FW/2,0,H);w(FW/2,X,0,H);let y=0;for(const [a,c] of o){w(-FW/2,FW/2,y,a);y=c}w(-FW/2,FW/2,y,H);
  for(const [a,c] of o){for(const q of [-1,1])B.q(.12,FH+.10,.10,s,[q*(FW/2+.05),a-.05,.02],null,{r:.012});B.q(FW+.44,.13,.14,s,[0,c+.03,.03],null,{r:.02});B.q(FW+.40,.07,.24,s,[0,a-.09,.07],null,{r:.015});for(const q of [-1,1])B.q(.06,FH,.07,r,[q*(FW/2-.03),a,-.08],null,{r:.01});for(const yy of [a,c-.06])B.q(FW,.06,.07,r,[0,yy,-.08],null,{r:.01});
    // Blumenkasten
    B.q(1.2,.15,.16,'holz:#7a4a2a',[0,a-.24,.20],null,{r:.01});for(let k=0;k<4;k++)W.topfpflanze(B,{pos:[-.42+k*.28,a-.17,.20],art:'blueten',topf:'erde:#5a3a24',s:.34})}
  // dunkle Nebenfenster
  for(const y0 of ET)for(const q of [-1,1]){B.q(.80,1.35,.05,'scheibe:#33405a',[q*2.25,y0+.75,.0]);B.q(.94,.09,.10,s,[q*2.25,y0+2.10,.03]);B.q(.96,.06,.16,s,[q*2.25,y0+.68,.05]);B.q(.05,1.35,.07,r,[q*2.25,y0+.75,.01]);for(const e of [-1,1])B.q(.06,1.4,.07,r,[q*2.25+e*.41,y0+.73,.01])}
  B.q(2*X+.3,.24,.34,s,[0,H,.02],null,{r:.03});for(const y0 of ET.slice(1))B.q(2*X,.10,.08,s,[0,y0+.02,.03],null,{r:.02});
  for(const q of [-1,1]){B.q(5.5,H-1.2,.2,q>0?'putz:#8fa7a0':'putz:#b9694e',[q*(X+2.8),0,-.2]);for(let j=0;j<3;j++)for(let k=0;k<3;k++){B.q(.85,1.35,.05,(j+k)%2?'leucht:#e8b070':'scheibe:#33405a',[q*(X+1.1+k*1.6),1.2+j*2.8,-.08]);B.q(1.0,.08,.12,s,[q*(X+1.1+k*1.6),1.12+j*2.8,-.05])}}
  B.boden(26,9,'pflaster:#8f8a84',[0,-.02,4.4]);B.q(26,.12,1.7,'stein:#b8b2a6',[0,-.02,.85],null,{r:.02})}
// ---------- Straße der Länge nach (Blick nach -z)
export function strasse(b){himmelAbend(b);const B=new W.Bauer(b,91),FA=['#d9a56a','#b9694e','#8fa7a0','#e0cf9a','#c98a7a','#7f95ad'];B.boden(5.6,64,'pflaster:#87827c',[0,0,-22]);for(const s of [-1,1]){B.q(2.3,.13,64,'stein:#b9b3a8',[s*3.95,0,-22],null,{r:.02});B.q(.16,.15,64,'stein:#cfc9bd',[s*2.80,0,-22],null,{r:.02})}
  const fl=[];for(const s of [-1,1])for(let i=0;i<5;i++){const z=-3.5-i*7.2;const f=Q=>Q.in([s*7.2,0,z],[0,-s*PI/2,0],1,()=>W.haus(Q,{b:6.9,stock:2,eg:3.1,hs:2.9,art:'altbau',farbe:FA[(i*2+(s>0?1:0))%6],nacht:true,schilder:false,detail:i<2?1:0}));i<2?f(B):B.fern(f)}
  B.fern(Q=>Q.in([0,0,-42],null,1,()=>W.haus(Q,{b:12,stock:3,farbe:'#b98a6a',nacht:true,detail:0,schilder:false})));
  W.laterne(B,{pos:[3.15,.13,-5.2],an:true});W.laterne(B,{pos:[-3.15,.13,-12],an:true});
  // Querweg mit Bordstein, darauf Lattenzaun mit Vorgarten
  B.q(9,.13,4.4,'stein:#b9b3a8',[0,0,-.3],null,{r:.02});B.q(9,.145,.16,'stein:#d6d0c4',[0,0,-2.44],null,{r:.02});
  B.boden(2.6,2.0,'erde:#5a4a30',[2.0,.145,-1.0]);b.s.add(B.ende());const Z=new W.Bauer(b,92);
  for(let i=0;i<17;i++){const x=.30+i*.155;if(x>2.9)continue;Z.form([[-.052,0],[.052,0],[.052,.86],[0,.94],[-.052,.86]],.022,'holz:#f2ede0',[x,.05,-.011],null,{fase:.004})}for(const y of [.24,.70])Z.q(2.72,.075,.03,'holz:#e6e0d0',[1.62,y,-.03],null,{r:.006});for(const x of [.22,2.95]){Z.q(.11,1.10,.11,'holz:#f2ede0',[x,0,-.02],null,{r:.012});Z.kug(.065,'holz:#f2ede0',[x,1.14,-.02],{seg:16})}
  W.hecke&&Z.in([1.62,0,-.62],null,1,()=>W.hecke(Z,{l:2.5,h:.62,t:.5,farbe:'#4f7a3a',dicht:60}));{const zg=Z.ende();zg.position.y=.12;b.s.add(zg)}
  const E=new W.Bauer(b,93);E.q(.74,.36,.014,'lack:#1f4f86',[0,-.18,0],null,{r:.012});E.q(.70,.32,.016,'lack:#f4efe0',[0,-.16,0],null,{r:.010});E.q(.68,.30,.018,'lack:#1f4f86',[0,-.15,0],null,{r:.010});for(const x of [-.34,.34])E.kug(.008,'chrom:#d3d6d9',[x,.0,.012]);const g=new T.Group();g.add(E.ende());g.position.set(.80,.70,.030);b.s.add(g);const z=marke('ali-clips',{breite:.60,stil:'emaille',farbe:'#fbf7ea',pos:[0,0,.0115],eltern:g});
  // Fernsehflimmern hinter Fenstern
  const F=[[-1,-3.4,4.35],[1,-4.6,4.35],[-1,-9.7,4.35],[1,-11.6,7.2],[-1,-17.2,7.2],[1,-18.4,4.35],[-1,-24,4.35],[1,-26,7.2]].map(([s,z,y],i)=>{const l=b.punkt?null:0;const m=new T.Mesh(new T.PlaneGeometry(1.0,1.5),new T.MeshBasicMaterial({color:'#9fb8e0',transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending,fog:true}));m.position.set(s*7.05,y+.1,z);m.rotation.y=-s*PI/2;b.s.add(m);return m});
  return{z,schild:g,tick:t=>F.forEach((m,i)=>m.material.opacity=.38+.28*zufall(floor(t*9+i*3.3),i+2)*sin(t*5+i)**2+.10*sin(t*13+i*2))}}
// Bündel Strümpfe
export function buendel(b){const g=new T.Group();b.s.add(g);const L=[];for(let i=0;i<9;i++){const q=D.bausch(b,.075,i+2,['#2f2c33','#4a4038','#3f3b44','#6a5a4c'][i%4]);q.position.set(.09*cos(i*2.4)*(i?1:0),.05*sin(i*1.7),.08*sin(i*2.4));q.rotation.set(i,i*2,0);g.add(q);L.push(q)}g.zip=t=>L.forEach((q,i)=>{q.children[1].visible=i%2===0;q.rotation.set(0,i*2,0);if(i%2===0)q.zipfel(t+i,.20+.05*(i%3),.05,.04*sin(t*7+i))});g.zip(0);return g}
