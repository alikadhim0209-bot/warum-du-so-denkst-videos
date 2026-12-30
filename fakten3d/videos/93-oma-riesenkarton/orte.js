// Orte des Films 93: Hof mit offenem Umzugswagen, Treppenhaus um ein Auge, oberster Absatz, helle leere Wohnung, blauer Versuch
import {T,V,lerp,clamp,stufe,zufall as zf} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';
import {gr,bau,netz,ph,KAN,holzkiste} from './dinge.js';
const {sin,cos,abs,PI,max,min,floor}=Math;
// ================= Hof: Laderaum z>0, Ladekante z=0, Hof z<0
export const FL=.62,HZ=-8.2,HT=1.15;// Ladeboden, Hausfront, Haustür-Mitte
export function hof(b,{innen=true,sonne=[2.2,4.6,3.6],kiste=true,breite=.40,nah=true,weite=3.4,ziel=[0,.9,-.4]}={}){const O={};
  const wg=bau(b,null,B=>{const w=1.12,L=3.3,H=2.15,pl='holz:#40566b',la='lack:#f4efe2';
    B.q(2*w,.07,L,'altholz:#8d7458',[0,FL-.07,L/2],null,{r:.004});for(let i=0;i<7;i++)B.q(.006,.002,L,'matt:#5f4a33',[-w+.32*(i+.5),FL,L/2]);
    B.q(2*w+.10,.12,.10,'metall:#8b9094',[0,FL-.115,-.02],null,{r:.015});B.q(2*w+.06,.10,.02,'gummi:#26282a',[0,FL-.10,-.075],null,{r:.01});
    for(const s of [-1,1]){B.q(.05,H,L,la,[s*(w+.025),FL-.05,L/2],null,{r:.006});B.q(.012,H-.1,L-.05,pl,[s*(w-.010),FL,L/2],null,{r:.002});for(let i=0;i<3;i++)B.q(.022,.09,L-.05,'holz:#e0a24e',[s*(w-.022),FL+.45+i*.55,L/2],null,{r:.005});B.q(.07,H,.05,la,[s*(w+.02),FL-.05,-.005],null,{r:.01});
      // Türflügel ganz aufgeklappt
      B.in([s*(w+.05),FL-.02,-.03],[0,s*-.22,0],1,()=>{B.q(1.02,H-.06,.045,la,[s*.53,0,0],null,{r:.012});for(const y of [.30,1.55])B.q(.98,.07,.03,'metall:#b9bec2',[s*.53,y,-.03],null,{r:.01});B.stab([s*.90,.02,-.045],[s*.90,H-.10,-.045],.014,'metall:#c8cccf');B.q(.05,.16,.04,'gummi:#2a2c2e',[s*.90,.78,-.06],null,{r:.01});B.q(1.0,.34,.006,'lack:#f08a2c',[s*.53,.90,-.026],null,{r:.002})})}
    B.q(2*w+.10,.05,L,la,[0,FL+H-.05,L/2],null,{r:.01});B.q(2*w,H,.05,pl,[0,FL,L],null,{r:.004});B.q(2*w+.10,.10,.06,la,[0,FL+H-.09,-.01],null,{r:.02});
    for(const s of [-1,1]){B.q(.20,.10,.03,'plast:#c8262c',[s*(w-.16),FL-.24,-.05],null,{r:.02});B.q(.10,.10,.032,'plast:#f0a020',[s*(w-.33),FL-.24,-.05],null,{r:.02});B.zyl(.33,.22,'gummi:#1d1e20',[s*(w-.16),.33,1.1],[0,0,PI/2],{mitte:true,seg:36});B.zyl(.17,.225,'metall:#c2c6c9',[s*(w-.16),.33,1.1],[0,0,PI/2],{mitte:true,seg:28})}B.q(2*w-.2,.34,2.9,'gummi:#2c2e31',[0,.26,1.65],null,{r:.03});
  },4);wg.traverse(o=>{if(o.isMesh)o.castShadow=false});
  // Umzugsdecke: weich, rutscht über die Kante
  {const n=60,m=70,w=1.34,l=1.75,ge=new T.PlaneGeometry(w,l,n,m),A=ge.attributes.position,D=[];for(let i=0;i<A.count;i++){const x=A.getX(i),v=.5-A.getY(i)/l,s=v*l-.24,fz=s,fa=.010*sin(x*11+s*5)+.008*sin(s*17+x*4)+.006*sin(x*23-s*9);let y,z;if(fz<0){z=-.105-.012*sin(x*19)*min(1,-fz*8);y=FL+.012+fz}else{z=fz-.105+.02*sin(x*6);y=FL+.024+max(0,fa)*1.4}D.push(x,y,z);A.setXYZ(i,x,y,z)}ge.computeVertexNormals();const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');g.fillStyle='#e9803a';g.fillRect(0,0,512,512);g.strokeStyle='#c85f22';g.lineWidth=5;for(let i=-8;i<16;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64+512,512);g.stroke();g.beginPath();g.moveTo(i*64+512,0);g.lineTo(i*64,512);g.stroke()}g.strokeStyle='#ffd9a8';g.lineWidth=16;g.strokeRect(8,8,496,496);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const q=netz(b.s,ge,new T.MeshPhysicalMaterial({map:tx,roughness:.95,side:T.DoubleSide,sheen:.3}));q.castShadow=false;O.decke=q}
  if(kiste){O.kiste=holzkiste(b,{breite,w:.60,h:.25,t:.36});O.kiste.position.set(.38,FL+.02,.80)}
  // ---------- Hof
  bau(b,null,B=>{B.boden(20,12,'pflaster:#cdb998',[0,0,-3.6]);B.boden(80,60,'pflaster:#bdb09a',[0,-.012,-20]);
    B.boden(3.2,7.6,'stein:#dccfb6',[HT,.004,-4.4]);
    W.haus(B,{pos:[-.6,0,HZ],b:11.5,stock:3,eg:3.2,hs:2.9,art:'altbau',farbe:'#e9b48c',balkon:2,balkonachse:1,blumen:true,tiefe:6});
    B.in([HT,0,HZ+.10],null,1,()=>{const f='seide:#f6efe0';for(const s of [-1,1])B.q(.22,2.75,.30,f,[s*.86,0,0],null,{r:.02});B.q(2.10,.26,.40,f,[0,2.62,.02],null,{r:.03});B.q(2.3,.14,.9,'stein:#cfc2aa',[0,0,.42],null,{r:.02});B.q(1.52,2.62,.04,'wand:#f3cf96',[0,.14,-.06]);B.q(1.50,.02,.2,'fliesen:#a88a6a',[0,.14,.04]);B.kug(.11,'leucht:#ffe2ae',[0,2.25,.02],{seg:18});for(let i=0;i<5;i++)B.q(1.02,.17*(i+1),.012,'holz:'+(i%2?'#b57d45':'#c08a50'),[-.22,.16,.02-i*.013],null,{r:.004});B.stab([.36,.16,.02],[.36,1.15,.02],.03,'holz:#8a4f2a');B.stab([.36,1.10,.02],[-.70,2.05,.0],.022,'holz:#8a4f2a');
      B.in([.78,.14,.06],[0,-1.95,0],1,()=>{const d='holz:#2f7d6d';B.q(1.42,2.44,.05,d,[-.71,0,0],null,{r:.006});for(const y of [.16,1.28])B.q(1.08,.94,.016,'holz:#3b9482',[-.71,y,.026],null,{r:.006});B.kug(.035,'gold:#d9b05a',[-1.30,1.05,.055],{seg:14})});B.q(1.2,.014,.55,'teppich:#7a4a34',[0,.142,.45],null,{r:.004})});
    // Nachbarhäuser, Mauer, Bäume
    B.fern(F=>{W.haus(F,{pos:[-10.6,0,HZ+2.5],drehung:.55,rot:.55,b:9,stock:2,eg:3.1,hs:2.8,art:'schlicht',farbe:'#a9c3b4'});W.haus(F,{pos:[11.2,0,HZ+2.0],drehung:-.6,b:10,stock:3,eg:3.1,hs:2.8,art:'schlicht',farbe:'#e6cf8c'})});
    W.fahrrad(B,{pos:[-2.35,0,-6.9],drehung:1.35,farbe:'#d8432f',starr:true});W.fahrrad(B,{pos:[-3.5,0,-6.85],drehung:1.45,farbe:'#2f78b8',starr:true});B.rohr([[-1.6,0,-7.25],[-1.6,.75,-7.25],[-4.4,.75,-7.25],[-4.4,0,-7.25]],.025,'metall:#9aa0a4',{seg:30});
    for(const [x,z,h,c] of [[-.55,-7.35,1.15,'#4f8a45'],[2.85,-7.35,1.15,'#4f8a45'],[4.6,-6.6,1.3,'#5a9448'],[-5.6,-6.2,1.5,'#4a7f42']]){W.topf(B,{pos:[x,0,z],r:.30,h:.42,stoff:'matt:#b8623a'});W.busch(B,{pos:[x,.36,z],hoehe:h*.8,farbe:c,dicht:46,bluete:x>0?'#f26a8d':'#ffd23f',bluetenzahl:16})}
    B.in([3.7,0,-4.6],[0,-.4,0],1,()=>{B.q(1.5,.05,.36,'holz:#b9803f',[0,.44,0],null,{r:.01});B.q(1.5,.22,.04,'holz:#b9803f',[0,.68,-.20],[-.15,0,0],{r:.01});for(const s of [-1,1])B.q(.06,.44,.36,'metall:#3a4044',[s*.6,0,0],null,{r:.01})});
    if(nah){for(const [x,z,s] of [[-1.9,-2.2,1],[-2.15,-1.7,2]]){}B.in([-2.2,0,-3.1],[0,.5,0],1,()=>{B.q(.55,.012,.40,'metall:#7d8488',[0,.05,.18],null,{r:.004});for(const s of [-1,1]){B.stab([s*.20,.10,0],[s*.20,1.15,-.12],.014,'lack:#d8432f');B.zyl(.10,.05,'gummi:#26282a',[s*.24,.10,-.04],[0,0,PI/2],{mitte:true,seg:22})}B.stab([-.2,1.15,-.12],[.2,1.15,-.12],.014,'lack:#d8432f')})}
  },12);
  b.himmel('#4a9be2','#e4eff2',{nebel:.004,wolken:.55,umgebung:'park'});b.licht({sonne,farbe:'#fff0d2',staerke:2.7,umgebung:.72,weite,ziel,weich:5,kante:.3});b.aufheller(.72,'#fff0de');return O}
// ================= Treppenhaus: quadratisches Auge, Läufe rechtsherum hinauf
export const TC=1.30,TE=.76,TW=1.86,TS=1.02,NT=6,RH=1.02;
export const ecke=k=>{const [x,z]=[[1,1],[1,-1],[-1,-1],[-1,1]][((k%4)+4)%4];return V(x*TC,k*TS,z*TC)};
export const TL=2*TC;// Weg je Seite
export function treppenOrt(s){const k=floor(s/TL),u=s-k*TL,a=ecke(k),c=ecke(k+1),d=c.clone().sub(a).setY(0).normalize(),p=a.clone().addScaledVector(d,u),x=clamp((u-(TC-TE))/(2*TE));p.y=k*TS+TS*x;return{p,d,k,x,yaw:Math.atan2(d.x,d.z)}}
export function treppenhaus(b,{n=9,schild=null,von=0,hoch=0,viel=false}={}){const O={};const wa='wand:#8fc7c4',so='seide:#2f7d86',st='holz:#c68d52',ei='lack:#33605a',ha='holz:#8a4f2a';
  O.g=bau(b,null,B=>{for(let k=von;k<n;k++){const a=ecke(k),y=k*TS,yaw=-k*PI/2;/* Seite k: lokale +x = Laufrichtung, +z = nach außen */const c0=ecke(k),c1=ecke(k+1),dx=(c1.x-c0.x)/TL,dz=(c1.z-c0.z)/TL,ya=Math.atan2(-dz,dx);
      const mx=(c0.x+c1.x)/2,mz=(c0.z+c1.z)/2,W2=(TW-TE);
      // Podest an der Ecke
      B.q(W2,.10,W2,'terrazzo:#cbbba2',[Math.sign(c0.x)*(TE+TW)/2,y-.10,Math.sign(c0.z)*(TE+TW)/2],null,{r:.006});
      const aus=V(mx,0,mz).normalize(),lok=V(0,0,1).applyAxisAngle(V(0,1,0),ya),sg=Math.sign(aus.dot(lok));
      B.in([mx,y,mz],[0,ya,0],1,()=>{const zi=-sg*(TC-TE),za=sg*(TW-TC),tr=2*TE/NT;
        for(let i=0;i<NT;i++){const x=-TE+tr*(i+.5),h=TS/NT;B.q(tr+.03,.04,W2,st,[x-.01,h*(i+1)-.04,sg*((TW+TE)/2-TC)],null,{r:.008});B.q(.02,h,W2-.01,'seide:#efe6d2',[x-tr/2,h*i,sg*((TW+TE)/2-TC)],null,{r:.002});B.q(tr+.02,.006,.62,'teppich:#b8453a',[x-.008,h*(i+1),sg*((TW+TE)/2-TC)],null,{r:.002});B.q(.006,h-.02,.62,'teppich:#b8453a',[x-tr/2-.012,h*i+.004,sg*((TW+TE)/2-TC)],null,{r:.001})}
        // Unterseite und Wange
        B.form([[-TE,-.12],[-TE,.18],[TE,TS+.05],[TE,TS-.22]],.05,ei,[0,0,zi-.025],null,{fase:.004});B.form([[-TE,-.10],[-TE,.0],[TE,TS-.02],[TE,TS-.18]],W2-.06,'putz:#efe2c6',[0,0,sg*((TW+TE)/2-TC)-(W2-.06)/2],null,{fase:0});
        // Geländer 1,05 m hoch
        for(let i=0;i<=NT*2;i++){const x=-TE+2*TE*i/(NT*2),yy=TS*i/(NT*2);B.stab([x,yy+.05,zi],[x,yy+1.03,zi],i%(NT*2)===0?.022:.0085,ei);if(i%2)B.kug(.018,'gold:#cfa24e',[x,yy+.55,zi],{seg:10,ringe:7})}
        B.stab([-TE,1.06,zi],[TE,TS+1.06,zi],.029,ha,{seg:20});B.kug(.034,ha,[-TE,1.06,zi],{seg:14});B.kug(.034,ha,[TE,TS+1.06,zi],{seg:14});
        // Wand mit Sockelband
        B.q(2*TW+.1,hoch?hoch-k*TS:TS*4.0,.08,wa,[0,k===von?-.12:TS*(-0)+0,za+sg*.04],null,{r:.001});
        B.form([[-TE-.2,.02],[-TE-.2,1.05],[-TE,1.05],[TE,TS+1.05],[TE+.2,TS+1.05],[TE+.2,TS-.0],[TE,TS-.0],[-TE,.0]],.012,so,[0,0,za-sg*.004-.006],null,{fase:.001});B.stab([-TE,1.06,za-sg*.014],[TE,TS+1.06,za-sg*.014],.014,'seide:#3f766e');
      });
      // Tür an jeder zweiten Ecke, Matte, Fenster über dem Lauf
      if(k%2===1||viel){if(viel)B.in([Math.sign(c0.x)*(TW-.02),y+2.35,Math.sign(c0.z)*(TE+TW)/2],[0,-Math.sign(c0.x)*PI/2,0],1,()=>{B.zyl(.05,.04,'gold:#d9b05a',[0,0,0],[PI/2,0,0],{seg:18});B.kug(.10,'leucht:#ffe9b8',[0,.02,.13],{seg:20})});B.in([Math.sign(c0.x)*(TW-.012),y,Math.sign(c0.z)*(TE+TW)/2],[0,-Math.sign(c0.x)*PI/2,0],1,()=>{const f=['#c9553d','#3d6fa8','#d79a2e','#6b8f3f'][(viel?k:k>>1)%4];B.q(.82,1.98,.03,'seide:#f6efe0',[0,0,.0],null,{r:.01});B.q(.70,1.90,.04,'seide:'+f,[0,0,.008],null,{r:.01});for(const yy of [.14,1.02])B.q(.48,.72,.012,'seide:'+f,[0,yy,.030],null,{r:.006,ton:()=>.86});B.kug(.026,'gold:#d9b05a',[.27,.98,.05],{seg:12});B.q(.62,.012,.36,'teppich:#6a5a48',[0,.0,.26],null,{r:.004})})}
      }},9);
  // letztes Podest oben, Boden im Auge mit Stern
  bau(b,O.g,B=>{const c0=ecke(n),W2=TW-TE;B.q(W2,.10,W2,'terrazzo:#cbbba2',[Math.sign(c0.x)*(TE+TW)/2,n*TS-.10,Math.sign(c0.z)*(TE+TW)/2],null,{r:.006});if(von===0){B.boden(4,4,'terrazzo:#d8c8ae',[0,-.004,0]);for(let i=0;i<8;i++)B.in([0,.002,0],[0,i*PI/4,0],1,()=>B.form([[0,0],[.13,.18],[0,i%2?.42:.62],[-.13,.18]],.002,'terrazzo:'+(i%2?'#5f9c93':'#b8453a'),[0,0,0],[-PI/2,0,0],{fase:0}))}},3);
  O.fenster=(k,h=1.75)=>{const c0=ecke(k),c1=ecke(k+1),m=c0.clone().add(c1).multiplyScalar(.5),aus=V(m.x,0,m.z).normalize();bau(b,null,B=>B.in([aus.x*(TW-.006),k*TS+h,aus.z*(TW-.006)],[0,Math.atan2(-aus.x,-aus.z),0],1,()=>{B.q(.98,1.16,.05,'seide:#fbf6ea',[0,-.06,0],null,{r:.01});B.q(.86,1.04,.06,'leucht:#bfe3f7',[0,0,0],null,{r:.002});B.q(.03,1.04,.075,'seide:#fbf6ea',[0,0,0]);B.q(.86,.03,.075,'seide:#fbf6ea',[0,.62,0]);B.q(1.08,.04,.16,'seide:#fbf6ea',[0,-.08,.06],null,{r:.01})}))};
  if(schild){const k=schild.k,c0=ecke(k),c1=ecke(k+1),m=c0.clone().add(c1).multiplyScalar(.5),aus=V(m.x,0,m.z).normalize(),d=c1.clone().sub(c0).normalize();d.y=0;d.normalize();const p=aus.clone().multiplyScalar(TW-.012).addScaledVector(d,schild.x||0);O.schild=marke(KAN,{breite:schild.breite||.62,stil:'emaille',pos:[p.x,k*TS+(schild.h||1.9),p.z],rot:[0,Math.atan2(-aus.x,-aus.z),0]});b.s.add(O.schild)}
  b.hintergrund('#e9dcc0');b.umgebung('wohnung');return O}
// ================= Oberster Absatz: offene Wohnungstür hinten rechts, Hängelampe, Geländer links
export const AT=.62,ATB=.52,AZ=-1.55,LAMPE=[-.26,2.80,-.98];
export function absatz(b){const O={};O.g=bau(b,null,B=>{const wa='wand:#f0dcb4',so='seide:#5f9c93',h=3.5;B.boden(5.2,4.4,'terrazzo:#cbbba2',[.0,0,.5]);
    for(const [x0,x1,y0,y1] of [[-2.5,AT-ATB,0,h],[AT+ATB,2.5,0,h],[AT-ATB,AT+ATB,2.16,h]])B.q(x1-x0,y1-y0,.12,wa,[(x0+x1)/2,y0,AZ-.06],null,{r:.001});
    for(const [x0,x1] of [[-2.5,AT-ATB-.09],[AT+ATB+.09,2.5]]){B.q(x1-x0,1.05,.014,so,[(x0+x1)/2,0,AZ+.006],null,{r:.002});B.q(x1-x0,.03,.03,'seide:#3f766e',[(x0+x1)/2,1.05,AZ+.012],null,{r:.006});B.q(x1-x0,.12,.024,'seide:#3f766e',[(x0+x1)/2,0,AZ+.012],null,{r:.004})}
    for(const s of [-1,1])B.q(.10,2.22,.05,'seide:#f8f2e4',[AT+s*(ATB+.045),0,AZ+.014],null,{r:.01});B.q(ATB*2+.29,.10,.05,'seide:#f8f2e4',[AT,2.16,AZ+.014],null,{r:.01});
    B.in([AT+ATB-.01,0,AZ-.05],[0,1.95,0],1,()=>{B.q(1.0,2.13,.045,'seide:#d9603f',[-.5,.008,0],null,{r:.006});for(const y of [.16,1.12])B.q(.72,.80,.012,'seide:#e67a57',[-.5,y,.024],null,{r:.006});B.kug(.03,'gold:#d9b05a',[-.92,1.02,.05],{seg:14})});
    // Wohnung dahinter, hell
    B.boden(3.2,2.6,'parkett:#d2a265',[AT,.004,AZ-1.35]);B.q(3.4,3,.05,'wand:#fdf2da',[AT,0,AZ-2.6]);B.q(.05,3,2.6,'wand:#f7e8cb',[AT+1.35,0,AZ-1.3]);B.q(.05,3,2.6,'wand:#f7e8cb',[AT-1.35,0,AZ-1.3]);B.q(.95,1.35,.04,'leucht:#d6eefa',[AT-.25,.85,AZ-2.56]);for(const s of [-1,1])B.q(.06,1.47,.07,'seide:#ffffff',[AT-.25+s*.50,.79,AZ-2.55]);B.q(1.06,.06,.07,'seide:#ffffff',[AT-.25,.79,AZ-2.55]);B.q(1.06,.06,.07,'seide:#ffffff',[AT-.25,2.20,AZ-2.55]);B.q(.03,1.4,.06,'seide:#ffffff',[AT-.25,.82,AZ-2.55]);
    // Nachbartür links, Matte, Klingel, Pflanze
    B.in([-1.55,0,AZ+.004],null,1,()=>{B.q(1.02,2.16,.05,'seide:#f8f2e4',[0,0,0],null,{r:.01});B.q(.86,2.06,.06,'seide:#3d6fa8',[0,0,0],null,{r:.008});for(const y of [.16,1.10])B.q(.60,.78,.012,'seide:#5385bd',[0,y,.032],null,{r:.006});B.kug(.028,'gold:#d9b05a',[.34,1.0,.06],{seg:14});B.q(.70,.014,.40,'teppich:#8a6a48',[0,0,.36],null,{r:.004})});
    B.q(.86,.014,.48,'teppich:#7a8f4a',[AT,0,AZ+.42],null,{r:.005});B.zyl(.028,.014,'gold:#d9b05a',[AT-ATB-.19,1.30,AZ],[PI/2,0,0],{seg:20});B.zyl(.012,.02,'porzellan:#f8f2e4',[AT-ATB-.19,1.30,AZ+.004],[PI/2,0,0],{seg:16});
    W.topf(B,{pos:[1.62,0,AZ+.34],r:.19,h:.30,stoff:'matt:#3f7f8c'});W.busch(B,{pos:[1.62,.26,AZ+.34],hoehe:.85,farbe:'#4d8a48',dicht:40});
    // Treppenloch links vorn mit Geländer
    B.q(.05,3.5,4.4,wa,[2.5,0,.5]);const ei='lack:#33605a';for(let i=0;i<=22;i++)B.stab([-2.02,.0,-1.35+i*.13],[-2.02,1.02,-1.35+i*.13],i%11===0?.022:.0085,ei);B.stab([-2.02,1.05,-1.45],[-2.02,1.05,1.7],.029,'holz:#8a4f2a',{seg:18});
  },21);
  // Lampe an langem Kabel: schwing(x,z) in Bogenmaß
  const l=gr(b);l.position.set(LAMPE[0],3.5,LAMPE[2]);bau(b,l,B=>{B.stab([0,0,0],[0,-(3.5-LAMPE[1]),0],.004,'matt:#22201e');B.zyl(.05,.025,'gold:#d9b05a',[0,-.025,0],null,{seg:20});B.dreh([[.20,0],[.185,.06],[.12,.13],[.04,.17],[.022,.21]],'lack:#f2c230',[0,-(3.5-LAMPE[1])-.02,0],null,{seg:36});B.kug(.055,'leucht:#fff0c4',[0,-(3.5-LAMPE[1])+.02,0],{seg:18})},3);O.lampe=l;O.schwing=(x=0,z=0)=>l.rotation.set(x,0,z);const li=b.punkt([LAMPE[0],LAMPE[1]-.12,LAMPE[2]],'#ffdc9a',1.6,3.2);O.licht=li;
  b.hintergrund('#e9dcc0');b.umgebung('wohnung');b.licht({sonne:[-1.6,3.6,4.2],farbe:'#fff0d8',staerke:2.2,umgebung:.62,weite:2.8,ziel:[0,1,-.4],weich:7,kante:.25});b.aufheller(.6,'#fff0de');return O}
// ================= Die Wohnung: hell, leer. Waage rechts hinten, Holzkiste unterm Fenster
export const WAAGE=[.92,0,-1.62],KW=[-.42,0,-1.96],WB=-2.45;
export function wohnung(b,{breite=.56,kiste=true,weite=2.8,ziel=[0,.8,-.4],vorn=false}={}){const O={};O.g=bau(b,null,B=>{const wa='wand:#fbeccb',wf='wand:#8ecbc8',le='seide:#fffaf0',h=2.95;B.boden(6.4,6.2,'parkett:#d3a063',[0,0,.6]);
    const fx0=-2.05,fx1=-.42,fy0=.62,fy1=2.42;for(const [x0,x1,y0,y1] of [[-3,fx0,0,h],[fx1,3,0,h],[fx0,fx1,0,fy0],[fx0,fx1,fy1,h]])B.q(x1-x0,y1-y0,.16,wf,[(x0+x1)/2,y0,WB-.08],null,{r:.001});B.q(6,.12,.024,le,[0,0,WB+.012],null,{r:.005});
    // Fenster
    for(const x of [fx0+.035,(fx0+fx1)/2,fx1-.035])B.q(.075,fy1-fy0,.07,le,[x,fy0,WB-.06],null,{r:.01});for(const y of [fy0,fy1-.075])B.q(fx1-fx0,.075,.07,le,[(fx0+fx1)/2,y,WB-.06],null,{r:.01});B.q(fx1-fx0,.035,.05,le,[(fx0+fx1)/2,1.86,WB-.06]);B.q(fx1-fx0+.24,.05,.24,le,[(fx0+fx1)/2,fy0-.05,WB+.06],null,{r:.015});
    for(const s of [-1,1])B.q(.10,fy1-fy0+.18,.03,le,[(fx0+fx1)/2+s*((fx1-fx0)/2+.04),fy0-.02,WB+.014],null,{r:.008});B.q(fx1-fx0+.28,.10,.03,le,[(fx0+fx1)/2,fy1,WB+.014],null,{r:.008});
    // Seitenwände, Tür rechts
    B.q(.1,h,6.2,wa,[-3.0,0,.6],null,{r:.001});B.q(.1,h,6.2,wa,[3.0,0,.6],null,{r:.001});for(const s of [-1,1])B.q(.024,.12,6.2,le,[s*2.94,0,.6],null,{r:.005});B.in([2.93,0,-.6],[0,-PI/2,0],1,()=>{B.q(1.02,2.16,.05,le,[0,0,0],null,{r:.01});B.q(.86,2.06,.06,'seide:#d9603f',[0,0,0],null,{r:.008});for(const y of [.16,1.10])B.q(.60,.78,.012,'seide:#e67a57',[0,y,.032],null,{r:.006});B.kug(.028,'gold:#d9b05a',[-.34,1.0,.06],{seg:14})});
    if(vorn){B.q(6.2,h,.1,wa,[0,0,3.4]);B.q(6,.12,.024,le,[0,0,3.33],null,{r:.005});B.q(1.5,1.7,.03,'matt:#a6cfe8',[-.2,.75,3.34]);for(const x of [-.98,-.2,.58])B.q(.08,1.86,.06,le,[x,.67,3.32],null,{r:.01});for(const y of [.67,1.60,2.45])B.q(1.64,.08,.06,le,[-.2,y,3.32],null,{r:.01})}
    // Kleinkram: gerollter Teppich, Leiter, Stehlampe ohne Schirm, Farbeimer
    B.in([2.45,0,WB+.24],[.13,0,-.05],1,()=>{B.zyl(.11,1.85,'teppich:#4d8fa8',[0,0,0],null,{seg:26});B.zyl(.05,1.852,'matt:#2f5f70',[0,0,0],null,{seg:18});for(const y of [.4,1.4])B.zyl(.1125,.025,'stoff:#f2e6cc',[0,y,0],null,{seg:26})});
    B.in([-2.62,0,-1.35],[0,.9,.0],1,()=>{B.zyl(.13,.24,'metall:#d9dcde',[0,0,0],null,{seg:28});B.zyl(.122,.01,'lack:#3fa9a0',[0,.232,0],null,{seg:28});B.zyl(.11,.20,'metall:#d9dcde',[.30,0,.08],null,{seg:28});B.zyl(.102,.01,'lack:#f2a63a',[.30,.194,.08],null,{seg:28});B.stab([.30,.20,.08],[.42,.42,.02],.010,'holz:#c98d4c')});
    // draußen: Dächer und Bäume
    B.fern(F=>{W.haus(F,{pos:[-3.5,-9,-14],b:9,stock:3,eg:3,hs:2.8,art:'schlicht',farbe:'#e9a98a'});W.haus(F,{pos:[4.5,-9,-16],b:9,stock:3,eg:3,hs:2.8,art:'schlicht',farbe:'#a9c8c4'})});
    // Deckenlampe: nackte Birne
    B.q(6,.06,3.0,'wand:#fffaf0',[0,h,WB+1.4]);B.stab([.15,h,-.7],[.15,2.52,-.7],.004,'matt:#2a2826');B.zyl(.022,.06,'gold:#c79a4a',[.15,2.47,-.7],null,{seg:16});B.kug(.042,'leucht:#fff3cf',[.15,2.43,-.7],{seg:18});
  },31);
  if(vorn){const d=new T.Mesh(new T.PlaneGeometry(8,8),new T.MeshBasicMaterial({color:'#efe2c6',side:T.DoubleSide}));d.position.set(0,2.94,.6);d.rotation.x=PI/2;b.s.add(d)}
  if(kiste){O.kiste=holzkiste(b,{breite,w:.66,h:.34,t:.42});O.kiste.position.set(...KW);O.kiste.rotation.y=.12;const p=bau(b,null,B=>{W.topf(B,{r:.13,h:.20,stoff:'matt:#f0b32c'});W.busch(B,{pos:[0,.17,0],hoehe:.52,farbe:'#4f9048',dicht:40})},6);p.position.set(KW[0]-.12,O.kiste.h,KW[2]-.02);O.topf=p}
  // Sonnenflecken auf dem Parkett
  {const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.filter='blur(5px)';g.fillStyle='#fff3c8';for(const x of [30,134])for(const [y,hh] of [[24,56],[94,138]])g.fillRect(x,y,90,hh);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(1.7,2.3),new T.MeshBasicMaterial({map:t,transparent:true,opacity:.70,depthWrite:false,blending:T.AdditiveBlending}));m.rotation.set(-PI/2,0,-.42);m.position.set(-1.15,.006,-.55);m.renderOrder=2;b.s.add(m)}
  b.himmel('#5aa8e6','#eef4f2',{nebel:.0,wolken:.4,umgebung:'wohnung'});b.umgebung('wohnung');b.licht({sonne:[-2.0,3.9,3.6],farbe:'#fff0d4',staerke:2.5,umgebung:.70,weite,ziel,weich:6,kante:.28});b.aufheller(.62,'#fff0de');return O}
// ================= Der Versuch
export const STI=.80;
export function studio(b){b.umgebung('studio',{staerke:.55});b.studio('#2c5f96');bau(b,null,B=>{B.q(1.72,.045,.62,'holz:#d2a468',[0,STI-.045,0],null,{r:.012});B.q(1.62,.50,.022,'seide:#2f7f86',[0,.22,.27],null,{r:.004});for(const s of [-1,1]){B.q(.05,STI-.05,.05,'holz:#a5723f',[s*.80,0,-.26],null,{r:.005});B.q(.05,STI-.05,.05,'holz:#a5723f',[s*.80,0,.26],null,{r:.005})}},7);b.licht({sonne:[1.6,4.4,4.6],farbe:'#fff1dc',staerke:2.5,umgebung:.6,weite:2.0,ziel:[0,1,0],weich:6});b.aufheller(.85,'#fff0dc')}
