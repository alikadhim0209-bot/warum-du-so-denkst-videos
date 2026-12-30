// Der eine feste Ort: Altbaufassade (Vorderkante z=0, Blick +z), Stockböden alle 3,2 m, Balkon im 4. Stock (12,8 m), Hof davor, Treppenhausflur im 2. Stock
import {T,V,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';
const {PI,sin,cos,abs}=Math;
export const ST=3.2,BY=12.8,GZ=1.47,GH=1.50,BB=1.95,XS=0,ZS=1.66,TY=.62,LY=.80,TR=.75,AX=[-3.75,-1.35,1.35,3.75],FB=1.05,FH=1.80,FY=.82;
const WAND='putz:#c3cdb4',WAND2='putz:#aebca3',STUCK='putz:#f3eee0',RAHM='seide:#f6f3ea',EIS='eisen:#23262a';
// Mauerstreifen mit rechteckigen Löchern [x,b,y0,y1], alles in einem Stock
const mauer=(B,x0,x1,y0,y1,L,mt,d=.30)=>{let x=x0;for(const [m,b,a,c] of [...L].sort((p,q)=>p[0]-q[0])){const l=m-b/2,r=m+b/2;if(l>x)B.q(l-x,y1-y0,d,mt,[(x+l)/2,y0,-d/2],null,{r:.001,streu:.02});if(a>y0)B.q(b,a-y0,d,mt,[m,y0,-d/2],null,{r:.001,streu:.02});if(c<y1)B.q(b,y1-c,d,mt,[m,c,-d/2],null,{r:.001,streu:.02});x=r}if(x<x1)B.q(x1-x,y1-y0,d,mt,[(x+x1)/2,y0,-d/2],null,{r:.001,streu:.02})};
const fensterAlt=(B,x,y,{w=FB,h=FH,giebel=0,offen=false,nr=0}={})=>{// Stuckrahmen, Sohlbank, Verdachung, Doppelflügel
  for(const s of [-1,1])B.q(.15,h+.02,.07,STUCK,[x+s*(w/2+.075),y,.030],null,{r:.012});B.q(w+.34,.10,offen?.10:.22,STUCK,[x,y-.10,offen?.02:.07],null,{r:.02});B.q(w+.20,.10,.05,STUCK,[x,y-.21,.02],null,{r:.012});B.q(w+.32,.20,.08,STUCK,[x,y+h,.035],null,{r:.012});
  for(const s of [-1,1])B.dreh([[.0,-.07],[.05,-.03],[.058,.02],[.03,.07],[0,.08]],STUCK,[x+s*(w/2+.06),y+h+.08,.085],null,{seg:14});
  if(offen);else if(giebel)B.form([[-w/2-.26,0],[w/2+.26,0],[0,.36]],.16,STUCK,[x,y+h+.22,-.0],null,{fase:.012});else B.q(w+.50,.09,.20,STUCK,[x,y+h+.20,.08],null,{r:.02});
  if(offen)return;B.scheibe(w-.06,h-.06,[x,y+.03,-.150],null,{nacht:false});const q=(a,c,X,Y,d=.05)=>B.q(a,c,d,RAHM,[X,Y,-.12],null,{r:.008});for(const s of [-1,1])q(.07,h,x+s*(w/2-.035),y);q(w,.07,x,y);q(w,.07,x,y+h-.07);q(.08,h,x,y);q(w,.055,x,y+h*.70)};
const topfblume=(B,x,y,z,f,s=1)=>B.in([x,y,z],null,s,()=>{W.topf(B,{r:.10,h:.17,stoff:'matt:#c9785a'});W.busch(B,{pos:[0,.13,0],hoehe:.30,breit:.30,dicht:22,karte:'fein',farbe:'#7f9f63',bluete:f,bluetenzahl:12})});
export const feld=(B,L)=>{// Geländerfeld der Länge L entlang x, Mitte 0
        B.q(L,.022,.052,EIS,[0,BY+GH-.022,0],null,{r:.008});B.q(L,.014,.022,EIS,[0,BY+1.335,0],null,{r:.003});B.q(L,.016,.026,EIS,[0,BY+.085,0],null,{r:.003});const n=Math.floor(L/2/.15);for(let i=-n;i<n;i++){const x=.075+i*.15;if(abs(x)>L/2-.02)continue;B.stab([x,BY+.09,0],[x,BY+GH-.02,0],.0068,EIS,{seg:8});if(((i%4)+4)%4===1){B.dreh([[0,-.05],[.010,-.045],[.024,-.01],[.024,.01],[.010,.045],[0,.05]],EIS,[x,BY+.40,0],null,{seg:10})}}
        for(let i=-n;i<=n;i++){const x=i*.15;if(abs(x)>L/2-.06)continue;const q=i%2?1:-1;B.rohr(Array.from({length:18},(_,k)=>{const a=k/17*2.35*PI,r=.056*(1-k/24);return[x+cos(a)*r*q,BY+1.414+sin(a)*r,0]}),.0050,EIS,{seg:22,rund:5})}
        for(let i=-n+1;i<n;i+=4)B.rohr([[-.070,.10,0],[-.03,.19,0],[-.052,.26,0],[0,.33,0],[.052,.26,0],[.03,.19,0],[.070,.10,0]].map(p=>[p[0]+i*.15,BY+p[1],0]),.0045,EIS,{seg:18,rund:5})};
export function haus(b,{hof=true,rueck=false,innen=true,fassade=[0,4],flur=false,licht={},weite=3,ziel=[0,BY+.7,.9],fern=true,sofa=true,pflanzen=true,laub=true,vorhang=true,gel=true}={}){const O={};
  W.himmelswelt(b,{art:'tag',weite,ziel,sonne:[-.46,.72,.62],st:2.9,sf:'#ffe9c8',um:.62,oben:'#8fb9d6',mitte:'#cfe0e6',unten:'#f3ead6',nebel:.004,nebelfarbe:'#e8ecdf',wolken:5,wolkenArt:'natur',weich:3,...licht});b.aufheller(licht.fuell??.42,'#ffe8d2');
  W.requisit((B)=>{const [s0,s1]=fassade;
    for(let k=s0;k<=s1;k++){const y0=k*ST,y1=y0+ST,L=[];
      if(k===0){L.push([1.35+2.4,1.25,.0,2.55]);for(const x of [AX[0],AX[1],AX[2]])L.push([x,FB,1.02,2.62])}
      else if(k===4)L.push([AX[0],FB,y0+FY,y0+FY+FH],[0,1.56,y0+.02,y0+2.50],[AX[3],FB,y0+FY,y0+FY+FH]);
      else for(const x of AX)L.push([x,FB,y0+FY,y0+FY+FH]);
      mauer(B,-5.2,5.2,y0,y1,L,k===0?WAND2:WAND);
      if(k===0){for(let i=0;i<8;i++){const y=.42+i*.36;if(y>2.95)break;B.q(10.4,.018,.012,'putz:#8f9e86',[0,y,.002],null,{r:.002,streu:0})}
        for(const x of [AX[0],AX[1],AX[2]])fensterAlt(B,x,1.02,{h:1.60});B.q(10.4,.42,.06,'stein:#b5b3a6',[0,0,.03],null,{r:.01});
        // Hoftür
        const tx=3.75;for(const s of [-1,1])B.q(.18,2.62,.10,STUCK,[tx+s*.70,0,.04],null,{r:.012});B.q(1.70,.26,.14,STUCK,[tx,2.58,.05],null,{r:.015});B.q(1.22,2.5,.06,'holz:#6d8a78',[tx,.03,-.16],null,{r:.006});for(const s of [-1,1])for(const [y,h] of [[.22,.70],[1.10,1.15]])B.q(.42,h,.02,'holz:#5f7b6a',[tx+s*.29,y,-.120],null,{r:.008});B.q(.02,2.4,.03,'holz:#57705f',[tx,.05,-.12]);B.stab([tx+.09,1.04,-.12],[tx+.09,1.04,-.06],.009,'gold:#b98d3e');B.stab([tx+.09,1.04,-.06],[tx+.22,1.04,-.06],.009,'gold:#b98d3e');B.q(1.6,.14,.42,'stein:#c2bcae',[tx,0,.22],null,{r:.015})}
      else for(const x of (k===4?[AX[0],AX[3]]:AX)){const fl=flur&&k===2&&x===AX[3];fensterAlt(B,x,y0+FY,{giebel:k===1||k===3,offen:fl})}
      // Stockgesims auf jeder Bodenhöhe
      if(k>0){B.q(10.5,.12,.13,STUCK,[0,y0-.10,.055],null,{r:.02});B.q(10.46,.07,.08,STUCK,[0,y0-.20,.03],null,{r:.015})}}
    // Ecklisenen, Traufe, Dach
    for(const s of [-1,1])for(let k=Math.max(0,s0);k<=s1;k++)for(let i=0;i<6;i++)B.q(i%2?.42:.56,.46,.08,STUCK,[s*4.95,k*ST+.05+i*.50,.03],null,{r:.012});
    if(s1>=4){B.q(10.9,.16,.50,STUCK,[0,15.92,.18],null,{r:.03});B.q(10.7,.12,.34,STUCK,[0,15.80,.12],null,{r:.02});for(let i=0;i<34;i++)B.q(.14,.14,.26,STUCK,[-5.1+i*.31,15.66,.13],null,{r:.01});B.stab([-5.5,16.10,.46],[5.5,16.10,.46],.06,'metall:#8f999c');B.fern(Q=>Q.q(10.8,.08,3.8,'dach:#b98a78',[0,17.2,-1.35],[.62,0,0],{mitte:true}))}
    // Fallrohr
    B.stab([-4.55,0,.13],[-4.55,Math.min(16,(s1+1)*ST),.13],.045,'metall:#8f999c');
    // ---- Balkon
    if(s1>=4){B.q(BB*2,.13,1.56,STUCK,[0,BY-.13,.78],null,{r:.02});B.q(BB*2-.10,.10,1.48,STUCK,[0,BY-.23,.74],null,{r:.02});B.q(BB*2-.04,.012,1.50,'gehweg:#d9d2c2',[0,BY-.004,.77],null,{r:.002});
      for(const x of [-1.62,1.62]){B.form([[0,0],[1.20,0],[1.14,-.16],[.80,-.22],[.60,-.40],[.40,-.62],[.10,-.86],[0,-.90]],.18,STUCK,[x+.09,BY-.23,0],[0,-PI/2,0],{fase:.012});B.dreh([[0,-.10],[.09,-.09],[.11,0],[.09,.09],[0,.10]],STUCK,[x,BY-.42,.98],[0,0,PI/2],{seg:22})}
      for(const s of [-1,1])B.in([s*(BB-.05),0,GZ/2+.01],PI/2,1,()=>feld(B,GZ-.04));
      for(const s of [-1,1]){B.stab([s*(BB-.05),BY,GZ],[s*(BB-.05),BY+GH+.05,GZ],.017,EIS);B.kug(.032,EIS,[s*(BB-.05),BY+GH+.075,GZ],{seg:16})}
      // Balkontür: Rahmen, zwei Flügel nach innen offen
      const h=2.48;for(const s of [-1,1])B.q(.17,h+.04,.08,STUCK,[s*(.78+.085),BY+.01,.03],null,{r:.012});B.q(2.0,.22,.10,STUCK,[0,BY+h+.03,.04],null,{r:.015});B.form([[-1.10,0],[1.10,0],[.72,.26],[0,.40],[-.72,.26]],.16,STUCK,[0,BY+h+.24,0],null,{fase:.012});B.q(1.56,.03,.34,'stein:#c2bcae',[0,BY-.005,-.14],null,{r:.004});
      for(const s of [-1,1]){B.q(.06,h,.10,RAHM,[s*.75,BY+.02,-.10],null,{r:.008});B.in([s*.72,BY+.03,-.14],[0,-s*1.92,0],1,()=>{const w=.70,H=2.40;const q=(a,c,X,Y)=>B.q(a,c,.045,RAHM,[-s*X,Y,0],null,{r:.006});q(.08,H,.04,0);q(.08,H,w-.04,0);q(w,.42,w/2,0);q(w,.08,w/2,H-.08);q(w,.05,w/2,1.35);B.q(w-.16,1.90,.008,'klarglas:#dfeaec',[-s*w/2,.42,0],null,{r:.001})})}B.q(1.5,.06,.10,RAHM,[0,BY+2.44,-.10],null,{r:.008});
      if(innen){// Zimmer hinter der Tür: warm, einfach
        const Z=-3.2;B.boden(4.2,2.95,'dielen:#b98a5c',[0,BY,Z/2-.13]);B.q(4.2,3.0,.05,'wand:#dcb48e',[0,BY,Z],null,{r:.001});for(const s of [-1,1])B.q(.05,3.0,2.9,'wand:#d2a883',[s*2.1,BY,Z/2-.15],null,{r:.001});B.q(4.2,.05,2.9,'wand:#efe4d0',[0,BY+2.95,Z/2-.15]);B.q(4.2,.12,.03,RAHM,[0,BY,Z+.04]);
        W.bilderrahmen(B,{pos:[.62,BY+1.72,Z+.05],b:.52,h:.66});if(sofa){B.in([-.55,BY,Z+.55],null,1,()=>W.sofa(B,{l:1.5,t:.8,stoff:'stoff:#8a9fa8',sitze:2}))}W.stehlampe(B,{pos:[1.35,BY,Z+.45]});B.q(1.3,.012,.9,'teppich:#c98f6a',[.1,BY,-1.4],null,{r:.004})}
      if(pflanzen){// Blumenkasten seitlich am Boden mit steifen Plastikblumen
        B.in([1.62,BY,.42],[0,-PI/2,0],1,()=>{B.q(.74,.20,.22,'matt:#b9765c',null,null,{r:.014});B.q(.70,.01,.18,'erde:#7a5a44',[0,.185,0]);const F=['#f0a63a','#d873a8','#f4f0e4'];for(let i=0;i<9;i++){const x=-.29+i*.073,z=.035*(i%2?1:-1),h=.27+.05*(i%3);B.stab([x,.18,z],[x,.18+h,z],.006,'plast:#4e9a58',{seg:8});for(let k=0;k<6;k++){const a=k/6*2*PI;B.kug(.024,'plast:'+F[i%3],[x+.032*cos(a),.18+h+.032*sin(a),z+.004],{seg:10,ringe:6,s:[1,1,.45]})}B.kug(.019,'plast:#8a5a2a',[x,.18+h,z+.014],{seg:10,ringe:6});for(const q of [-1,1])B.form([[0,0],[.035,.018],[.075,.008],[.035,-.012]],.003,'plast:#4e9a58',[x,.22+.03*(i%3),z],[0,q>0?0:PI,.5],{fase:0})}})}}
    // ---- Hof
    if(hof){B.boden(13,11.5,'pflaster:#c9c4b6',[0,0,5.6]);const zh=11.2;
      for(const x of [AX[0]+.2,AX[1]-.25])W.busch(B,{pos:[x,0,.62],hoehe:.62,breit:1.3,dicht:26,farbe:'#8da679',bluete:x<-2?'#f3e7ea':'#e9c7d2',bluetenzahl:16});W.busch(B,{pos:[2.05,0,.52],hoehe:.5,breit:.9,dicht:22,farbe:'#8da679',bluete:'#f3e7ea',bluetenzahl:12});
      B.in([-3.2,0,.62],null,1,()=>B.q(3.0,.10,.10,'stein:#c2bcae',[0,0,.52],null,{r:.015}));
      if(laub)W.efeu(B,{pos:[-5.0,0,.06],n:90,w:.9,h:3.0,farbe:'#86a070'});
      // Fahrrad-Ersatz: Regentonne, Kübel
      B.in([-4.2,0,1.0],null,1,()=>{W.topf(B,{r:.26,h:.42,stoff:'matt:#c79a80'});W.busch(B,{pos:[0,.36,0],hoehe:1.05,breit:.8,dicht:34,farbe:'#87a273'})});B.in([2.72,0,.55],null,1,()=>{W.topf(B,{r:.20,h:.34,stoff:'matt:#c79a80'});W.busch(B,{pos:[0,.29,0],hoehe:.75,breit:.55,dicht:26,farbe:'#93ab7e'})});
      for(const s of [-1,1])W.hecke(B,{l:8.5,h:1.5,t:.6,pos:[s*6.1,0,5.6],rot:PI/2,farbe:'#8aa376'});
      if(rueck){W.hecke(B,{l:12.6,h:1.6,t:.7,pos:[0,0,zh],farbe:'#8aa376'});if(fern)B.fern(Q=>{for(const [x,z,f,st] of [[-9,25,'#e2d3bd',3],[1.5,27,'#d3d8d6',3],[12,25,'#dcc7b2',4]])W.haus(Q,{pos:[x,0,z],rot:PI,b:10,stock:st,art:'altbau',farbe:f,detail:0})})}
      B.fern(Q=>{Q.boden(70,60,'wiese:#c6cfa6',[0,-.03,18])})}
    // Topf am Fenster im 1. Stock (Höhenmarke), Kleinigkeiten an anderen Fenstern
    if(s0<=1&&s1>=1){topfblume(B,AX[2]-.18,ST+FY,.10,'#f3c25a',1.15);topfblume(B,AX[1]+.2,ST+FY,.10,'#e9c7d2',.9)}if(s0<=3&&s1>=3)topfblume(B,AX[1]-.2,3*ST+FY,.10,'#f7efe2',1);
    return{}},{})(b,{});
  if(fassade[1]>=4){O.gitter=W.requisit(B=>{B.in([0,0,GZ],null,1,()=>feld(B,BB*2-.06));return{}},{})(b,{});O.platte=W.requisit(B=>{B.q(BB*2-.04,.012,2.6,'gehweg:#d9d2c2',[0,BY-.004,2.80],null,{r:.002});return{}},{})(b,{});O.offen=u=>{O.gitter.visible=!u;O.platte.visible=!!u};O.offen(!gel)}
  if(rueck&&fern)for(const [x,z,h,s] of [[-7,15,8.5,1],[-1.5,17,9.5,2],[4.5,15.5,8.8,3],[9.5,18,10,4]]){const t=W.baumGruppe(b,{art:'linde',hoehe:h,saat:s,lod:1,farbe:'#93ab7c'});t.position.set(x,0,z);b.s.add(t)}
  // wehende Vorhänge im 3. Stock (Ventilatorluft) und am 1. Stock
  if(vorhang&&fassade[1]>=3){O.vor=[[AX[1],2],[AX[2],3]].map(([x,k])=>{const g=new T.PlaneGeometry(.62,1.05,14,16),m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#fbf6ea',roughness:.95,side:T.DoubleSide,transparent:true,opacity:.92}));m.castShadow=true;m.position.set(x,k*ST+FY+FH-.10,.02);b.s.add(m);const p0=g.attributes.position.array.slice();m.visible=false;return{m,weh:(t,a)=>{m.visible=a>.01;const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p0[i*3],y=p0[i*3+1]-.525,v=-y/1.05;p.setXYZ(i,x+.05*v*sin(t*5+v*4),y+.5*a*v*v+0,a*(.62*v+.10*v*sin(t*9-v*6+x*5))+.03*sin(x*38)*(1-.4*v))}p.needsUpdate=true;g.computeVertexNormals()}}})}
  return O}
