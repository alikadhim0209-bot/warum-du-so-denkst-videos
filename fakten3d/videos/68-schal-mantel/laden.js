// Die zwei Läden aus den Prospekten: gleicher Bau, gleicher Münzmaßstab (eine Münze = 5 Euro). Bauen in einer Gruppe, damit sie auch als Puppenstube taugen
import {T,V,W,PI,sin,cos,lerp,clamp,s1,ST,D,marke} from './ort.js';
export const AB=.42,MR=.072,MH=.012;
export const MAENTEL=[[50,'#8a8172'],[55,'#5c1026'],[150,'#22345c'],[240,'#b07a3a'],[330,'#24523f'],[420,'#3b2546'],[500,'#eadfc6']];
export const SCHALS=[[10,'#7d8f9c'],[15,'#a9503f'],[10,'#55734f'],[20,'#8a5f93'],[15,'#c98a5a'],[45,'#f2c012'],[50,'#e8e0d0']];
export function laden(b,art,{eltern,s=1,schilder=true,zeichen=false}={}){const g=new T.Group();(eltern||b.s).add(g);g.scale.setScalar(s);const man=art==='mantel',B=new W.Bauer(b,man?200:201);if(s<1)B.schatten=false;const mx=AB*3,w=3.5,h=2.95,zw=-.55;
  const wand=man?'wand:#e6cfae':'wand:#24525c',leist=man?'seide:#7a1730':'seide:#e0a818',bo=man?'parkett:#6a4630':'parkett:#8a6844';
  B.fl(w,2.6,bo,[mx,0,zw+1.3],[-PI/2,0,0]);B.fl(w,h,wand,[mx,h/2,zw],[0,0,0]);for(const q of [-1,1])B.fl(2.6,h,wand,[mx+q*w/2,h/2,zw+1.3],[0,-q*PI/2,0]);
  B.q(w,.16,.03,leist,[mx,0,zw+.015],null,{r:.006});B.q(w,.07,.05,leist,[mx,h-.10,zw+.025],null,{r:.012});for(let i=0;i<4;i++){const x=mx-w/2+(i+.5)*w/4;for(const [a,c,e,f] of [[w/4-.16,.02,0,.30],[w/4-.16,.02,0,h-.32]])B.q(a,c,.014,leist,[x+e,f,zw+.007]);for(const q of [-1,1])B.q(.02,h-.60,.014,leist,[x+q*(w/8-.09),.30,zw+.007])}
  const P=man?MAENTEL:SCHALS,X=i=>man?i*AB:(6-i)*AB;g.x=X;g.dinge=[];g.tuerme=[];
  if(man){B.stab([-.32,2.36,0],[6*AB+.32,2.36,0],.017,'gold:#b08a48');for(const x of [-.32,6*AB+.32]){B.stab([x,2.36,0],[x,2.36,zw],.012,'gold:#b08a48')}B.q(6*AB+.75,.12,.62,'holz:#7a5236',[mx,0,.32],null,{r:.012})}
  else{B.q(6*AB+.70,.10,.035,'holz:#c89a5a',[mx,1.93,zw+.03],null,{r:.012});for(let i=0;i<7;i++){B.stab([X(i),1.985,zw+.04],[X(i),1.965,zw+.13],.011,'gold:#d9b45a');B.kug(.018,'gold:#d9b45a',[X(i),1.972,zw+.135])}B.q(6*AB+.75,.95,.44,'holz:#8a6038',[mx,0,zw+.24],null,{r:.012});B.q(6*AB+.80,.035,.50,'holz:#c89a5a',[mx,.95,zw+.25],null,{r:.012})}
  const y0=man?.12:.985,z0=man?.40:zw+.32;g.y0=y0;g.z0=z0;
  P.forEach(([e,f],i)=>{const n=e/5;if(man){const m=ST.mantel(b,{eltern:g,farbe:f,mat:ST.mantelMat(f,{mat:{vertexColors:true}}),...(e===500?{knopf:'#e2b04a'}:{})});m.position.set(X(i),2.36-.101,0);m.rotation.y=-.42;m.setze(ST.gehalten({sack:.008,eng:.84,w:.0,t:i}));ST.buegel(b,m);g.dinge.push(m)}
    else{const m=ST.schal(b,{eltern:g,farbe:f,n:70});const x=X(i),l1=.74+.05*sin(i*2),l2=.60+.05*sin(i*3+1),K=[];for(let k=5;k>0;k--)K.push([V(x-.052-.010*k/5,1.985-l1*k/5,zw+.150+.018*sin(k+i)),V(1,0,.12),lerp(.085,.150,Math.min(1,k/2.5)),.012,4]);K.push([V(x-.026,2.004,zw+.110),V(.75,0,.5),.075,.010,5],[V(x+.012,2.010,zw+.095),V(0,0,1),.070,.008,5],[V(x+.040,1.985,zw+.115),V(-.75,0,.55),.075,.010,5]);for(let k=1;k<=5;k++)K.push([V(x+.056+.012*k/5,1.985-l2*k/5,zw+.165+.015*sin(k+i*2)),V(-1,0,-.12),lerp(.085,.150,Math.min(1,k/2.5)),.012,4]);m.setze(ST.bahn(K));g.dinge.push(m)}
    const t=D.turm(b,n,{r:MR,d:MH,eltern:g,...((e===55&&man)?{schleife:'#9c1c3c'}:(e===45&&!man)?{schleife:'#f2c012'}:{})});t.position.set(X(i),y0,z0);t.rotation.y=man?-.35:0;g.tuerme.push(t)});
  g.add(B.ende());
  if(schilder){g.schilder=[];if(man)for(const [i,t] of [[1,'55 €'],[6,'500 €']]){const p=ST.schild(b,t,{b:i===6?.26:.20,h:i===6?.145:.125,faden:.05,eltern:g});p.setze(V(X(i)-.045,2.13,.125),V(0,-1,.08),-.42,0);g.schilder.push(p)}else{const p=ST.schild(b,'45 €',{b:.20,h:.125,faden:.05,eltern:g});p.setze(V(X(5)-.035,1.80,zw+.250),V(0,-1,.05),0,0);g.schilder.push(p)}}
  if(zeichen)g.z=marke('die-psyche',{breite:.52,stil:'emaille',pos:[X(5)+.02,2.37,zw+.02],eltern:g});
  return g}
export const ladenLicht=(b,man)=>{b.umgebung('wohnung',{staerke:.42});b.hintergrund(man?'#5a3a2a':'#1a3a42');b.licht({sonne:[-1.6,3.2,3.4],farbe:'#ffe6c4',staerke:2.5,umgebung:.45,weite:2.8,ziel:[AB*3,1.1,0],weich:5,kante:.2});b.aufheller(.55,'#ffe8d0');b.dunst('#8a7258',{dichte:.006,hoehe:0,abfall:.1,sonne:.2});b.cam.near=.05};
