// 22 Splitter: von der Diele bis zur vergessenen Kugel
import {T,V,kf,lerp,clamp,stufe,raus,feder,zufall as z} from 'fakten3d';
import {Mensch} from 'mensch';
import {netz,smin,smax,kugel,ellipsoid,kapsel,faerben} from 'sdf';
import * as W from 'welt';
import * as M from './mikro.js';
import {hookText} from './hooktext.js';

// ================= Figuren
const FRAU={gesicht:55,haar:'langpony',barfuss:true,teile:[{schnitt:'shorts',farbe:'#3f6a86'},{schnitt:'polo',dick:.007,farbe:'#e9b33c',muster:'streifen',farbe2:'#f6e3b4',rein:true}]};
const BAUER={gesicht:32,teile:['schnuerstiefel',{schnitt:'hemdkurz',farbe:'#8c5a48',muster:'vichy',farbe2:'#eadfcf'},{schnitt:'latzhose',farbe:'#4d5f74'}]};
const handHaut=m=>['haut','hand_l','hand_r'].map(n=>m.teile[n]?.material).filter(Boolean);
// Fuß frei in den Raum legen: Knöchel, Zehenrichtung, Sohlenrichtung, Knierichtung (Weltmaß)
function fussFrei(m,n,knoechel,zehen,sohle,knie){m._glied('os_'+n,'us_'+n,'fu_'+n,knoechel,knie);m._drallVerteilen('os_'+n,'us_'+n);const zz=zehen.clone().normalize(),y=sohle.clone().negate();y.addScaledVector(zz,-y.dot(zz)).normalize();const x=y.clone().cross(zz);m._welt(m.k['fu_'+n],new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,zz)));m.k['ze_'+n].quaternion.identity();m.k['ze_'+n].updateMatrixWorld(true)}
// Punkt auf der Fußsohle: laengs 0 = unter dem Knöchel, 1 = Zehenansatz; quer + = Figur links
const sohlenPunkt=(m,n,laengs,quer=0,ab=0)=>{const f=m._r('fu_'+n),q=m._r('ze_'+n);return m.k['fu_'+n].localToWorld(V(quer,-m.sohle-f.y-ab,(q.z-f.z)*laengs))};

// ================= Alter Flur mit echten Dielen
function flur(b,{span=true}={}){const holz=b.stoff('altholz',{meter:true,farbe:'#ffffff',rau:.66}),dunkel=b.mat('#3a2718',{rau:1});holz.color.setRGB(1.75,1.40,1.05);const nah=M.holzMat(1.75,13);b.quader(9,.02,5,dunkel,[0,-.05,0]);
  for(let i=0;i<22;i++){const zz=-1.62+i*.166;let x=-4.4-z(i)*1.6;for(let k=0;k<4;k++){const l=2.2+z(i*7+k)*1.1;const mk=i>6&&i<16,d=mk?b.netz(new T.BoxGeometry(.160,l-.006,.04,1,1,1),nah,[0,0,0]):b.quader(l-.006,.04,.160,holz,[0,0,0],null,{r:.005});if(mk){const n=d.geometry.attributes.position.count,o=(i*1.37+k*.61);d.geometry.translate(o*3.1,o*5.7,o*2.3);d.userData.o=o;d.geometry.setAttribute('aQ',new T.Float32BufferAttribute(new Float32Array(n).fill(1),1))}const lage=[[x+l/2,-.02+(z(i,k+3)-.5)*.005,zz],[(z(i,k+7)-.5)*.018,0,(z(i,k+9)-.5)*.002]];d.position.set(...lage[0]);d.rotation.set(...lage[1]);if(mk)d.quaternion.multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(0,0,1),V(1,0,0),V(0,1,0))));if(mk){const o=d.userData.o;d.translateX(-o*3.1);d.translateY(-o*5.7);d.translateZ(-o*2.3);if(!k)b.quader(9,.0016,.0042,dunkel,[0,.0004,zz+.083],null,{r:.0004});b.quader(.004,.0016,.158,dunkel,[x,.0006,zz],null,{r:.0004})}d.castShadow=false;x+=l;for(const s of [-.045,.045])b.zylinder(.0035,.003,b.mat('#3a332c',{metall:.7,rau:.5}),[x-l+.05,.0015,zz+s])}}
  const hw=-1.62;const wand=b.stoff('putz',{meter:true,farbe:'#dfe5d6'});b.quader(9,2.8,.08,wand,[0,1.4,hw-.04]);b.quader(9,.95,.03,b.mat('#7f9a8c',{rau:.55}),[0,.5,hw+.012]);b.quader(9,.14,.05,b.mat('#6d8779',{rau:.5}),[0,.07,hw+.03]);b.quader(9,.04,.06,b.mat('#6d8779',{rau:.5}),[0,.99,hw+.03]);for(let i=-9;i<10;i++)b.quader(.014,.82,.012,b.mat('#6d8779',{rau:.5}),[i*.42+.1,.56,hw+.03]);
  W.kommode(b,{pos:[-1.55,0,hw+.27],b:.9,h:.82});W.vase(b,{pos:[-1.75,.82,hw+.27],h:.24,farbe:'#3f7f8f',blumen:['#e88a3a','#f2d15a','#e9e2cf']});W.bilderrahmen(b,{pos:[-1.5,1.55,hw+.01],b:.5,h:.62});W.bilderrahmen(b,{pos:[.95,1.6,hw+.01],b:.36,h:.46});W.zimmertuer?.(b,{pos:[2.5,0,hw+.02]});W.topfpflanze(b,{pos:[1.35,0,hw+.36],s:1.15,art:'monstera'});
  b.quader(.08,2.8,5,wand,[-4.4,1.4,0]);b.quader(.03,.95,5,b.mat('#7f9a8c',{rau:.55}),[-4.34,.5,0]);const th=b.mat('#d9c39a',{rau:.55});b.quader(.05,2.05,.88,th,[-4.32,1.02,-.15]);b.quader(.07,2.15,.10,b.mat('#efe8d8'),[-4.31,1.07,-.64]);b.quader(.07,2.15,.10,b.mat('#efe8d8'),[-4.31,1.07,.34]);
  b.umgebung('wohnung');b.hintergrund('#d9cfba');
  // Fensterkreuz wirft Lichtfelder auf den Boden
  const so=[-3.4,2.7,2.6];b.licht({sonne:so,farbe:'#ffd9a2',staerke:5.0,umgebung:1.0,weite:1.9,ziel:[.1,.2,-.2],weich:3,kante:.55,kantenfarbe:'#ffe9c8'});const g=new T.Group();g.position.set(so[0]*.86+.1,so[1]*.86+.2,so[2]*.86-.2);g.lookAt(.1,.2,-.2);b.add(g);const r=b.mat('#fff');for(const x of [-1.5,-.5,.5,1.5])b.quader(.10,4,.03,r,[x,0,0],null,{eltern:g});for(const y of [-1.4,-.45,.5,1.45])b.quader(4,.10,.03,r,[0,y,0],null,{eltern:g});
  b.staub({mitte:[0,.6,0]});
  if(span){const s=b._span=M.splitter(b,[-.074,.066,.118],[.052,-.005,.10],.0085,{saat:3,spitzen:9,hell:1.9,mass:14});for(let i=0;i<6;i++){const l=.018+.03*z(i,3),x=-.03+.028*i,zz=.075+.05*z(i,5);M.splitter(b,[x-l,.004+.012*z(i,6),zz],[x+l*.4,-.004,zz+.004],.0017,{saat:i+7,seg:24,n:26,spitzen:6,hell:1.8,mass:20})}
    // ausgefaserte Kerbe in der Diele
    const kerbe=b.netz(faerben(netz((x,y,zz)=>smax(ellipsoid(x,y,zz,[.02,.001,.105],[.10,.0035,.016]),-y-.02,.004)+.0012*Math.sin(zz*900+Math.sin(x*60)*2),[[-.1,-.01,.08],[.14,.01,.13]],.0022),()=>[.055,.024,.010]),b.mat('#ffffff',{vertexColors:true,rau:.9}));kerbe.castShadow=false;return s}}
// Pinzette, Spitze im Ursprung, Griff nach +y
function pinzette(b){const g=new T.Group(),me=b.mat('#d5dbe0',{metall:1,rau:.24});for(const s of [-1,1]){const p=[];for(let i=0;i<=20;i++){const u=i/20;p.push(V(s*(.0006+.0075*Math.sin(Math.min(1,u*1.25)*Math.PI*.5)*(u<.8?1:1-(u-.8)*4.6)),u*.105,0))}const c=new T.CatmullRomCurve3(p),q=new T.TubeGeometry(c,40,.0011,8);const P=q.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);P.setZ(i,P.getZ(i)*lerp(1.0,2.5,stufe(0,.035,y)));P.setX(i,P.getX(i)+Math.sign(P.getX(i)-s*.004)*.0002)}q.computeVertexNormals();b.netz(q,me,null,null,g)}b.quader(.004,.012,.009,me,[0,.103,0],null,{eltern:g,r:.001});g.userData.zu=u=>{g.scale.x=lerp(1,.45,u)};b.add(g);return g}

// ================= Gewebe im Schnitt
const TIP=[-.42,-1.05,0],END=[.52,2.30,.02],ROSE='#c98088';
function tiefe(b,{fasern=420,holz=true,zellReihen=4,oeffnung=()=>0,nebel=.13,ziel=[0,0,0],weite=3,aderU=true,frei=.40,vorn=null,glatt=false,dunkel=false,tip=TIP,end=END,saat=0}={}){b.umgebung('studio');const gr=dunkel?'#3b1230':ROSE;b.hintergrund(gr);M.hinter(b,dunkel?{unten:'#1d0a22',hell:'#6a2342',y1:2.1}:{});b.s.fog=new T.FogExp2(gr,nebel*(dunkel?1.25:1));b.licht({sonne:[2.6,4.2,3.6],weite,ziel,farbe:dunkel?'#ffd0a8':'#fff1de',staerke:dunkel?1.5:3.1,kante:dunkel?2.6:.85,kantenfarbe:dunkel?'#6fd0ff':'#a9e2ff',umgebung:dunkel?.20:.55});if(dunkel){b.punkt([.9,2.2,1.4],'#fff0d8',9,3.4);b.punkt([-1.2,-1.5,.9],'#ff5a4a',7,3.2)}
  const o={};o.punkt=b.punkt([-1.6,-.6,-1.6],'#ffb27a',14,6);b.punkt([1.8,.6,-1.8],'#ff9fc0',10,6);const A=V(...tip),D=V(...end).sub(A),achse=y=>tip[0]+D.x*(y-tip[1])/D.y;
  if(holz)o.holz=M.splitter(b,tip,end,.27,{saat:2});
  const fr0=M.freiUm(tip,end,frei),frei1=vorn===null?fr0:p=>{fr0(p);const w=1-stufe(1.1,1.7,Math.abs(p.x));p.z=lerp(p.z,Math.min(p.z,vorn-.5*Math.abs(p.z)),w)},L=M.geflecht(fasern,[-2.7,2.7,-2.7,1.35,-2.9,.42],{frei:frei1,saat,r:[.008,.034]});L.push(...M.geflecht(Math.round(fasern*.12),[-2.6,2.6,-2.6,1.2,-1.8,-.35],{frei:frei1,saat:saat+5,r:[.045,.07],laenge:4,neig:.2}));o.fasern=b.netz(M.buendel(L),M.faserMat());
  if(aderU){o.ader=M.ader(b,[[-3.4,-2.05,-.9],[-1.2,-1.72,-.35],[.9,-1.9,-.25],[3.4,-1.55,-1]],.42);}
  o.haut=M.oberhaut(b,{x0:-3,x1:3,reihen:zellReihen,N:6,w:.30,y0:1.18,papille:.16,tiefe:.30,z0:.12,glatt,mat:M.zellMat({farbe:'#ffffff',tief:'#f0a898',rand:'#fff1e2',kern:'#9c4a78',kerne:[[0,-.05,.25,.36]],wob:.05,korn:.35,randS:.42,glanz:.42,innen:.13,kernHoehe:[1.9,2.15]}),
    oeffnung:(p,t)=>{const dz=Math.abs(p[2]-.02),r=.30+.34*oeffnung(t),x0=achse(p[1]),d=p[0]-x0;if(dz<.55&&Math.abs(d)<r+.55){const w=1-stufe(.25,.55,dz),k=Math.sign(d||1),n=k*(r+.02+(Math.abs(d))*(.55/(r+.55)));p=[lerp(p[0],x0+n,w),p[1]+.05*w,p[2]]}return p}});
  o.t=t=>{M.UT.value=t;o.ader?.setze(t);o.haut.setze(t)};o.achse=achse;b.staub?.({mitte:[0,0,.6],weite:2});b.fokus(null,{blende:1.1});return o}
const ABWEHR={farbe:'#e3f4f8',tief:'#7cc3dc',rand:'#f4feff',kern:'#5b3fae',arme:.42,wob:.13,korn:.55,randS:.9};
const FRESS={farbe:'#c4efe2',tief:'#4fb8a4',rand:'#f2fff9',kern:'#7a3f9c',wob:0,korn:.32,randS:.95,glanz:.24};

// ================= Zeitreise-Hände
function handBild(b,m,U,{y=1.02}={}){const cx=m.position.x;const u=(t,dy=0)=>{m.stehen(t,{beugen:.08});const p=m._p(.36,y+dy,.36);m.hand('l',p,{finger:m._r_(-.72,.55,.42),flaeche:m._r_(.10,.42,1),ellbogen:m._r_(.9,-1,-.2)}).finger('l',.13,{dau:.15});const c=m.handpunkt('l',.075,.016,-.012);U.uFc.value.copy(c);U.uFr.value=.010;U.uFh.value=.0045;U.uFrot.value=.18;U.uFa.value.copy(c);U.uFb.value.copy(c).add(V(.0004,0,0));U.uFpt.value=1;U.uFs.value=.0042;U.uFd.value=.55;U.uFsc.value.set('#3a3f52');U.uFn.value.copy(m.handpunkt('l',.075,.05,-.012)).sub(c).normalize();return c};return u}

export default{stimmung:'neugier',szenen:[
{name:'Kontakt',ab:{satz:0},bau:b=>hook(b)},
{name:'Zack',ab:{satz:0,wort:'zack'},bau(b){flur(b,{span:false});const m=new Mensch(FRAU);b.add(m);const U=M.fleck([m.teile.haut.material]);m.rotation.y=.25;m.position.set(0,0,.1);
  const mix=(a,c,u)=>a.clone().lerp(c,u);return t=>{const e=stufe(-.12,.26,t),n=Math.max(0,(t-.18)*2.7),k=Math.floor(n),q=n-k,p=clamp(q/.65),hop=t>.18?.07*4*p*(1-p):0,w=k+p,ld=t>.18?Math.sin(Math.PI*clamp((q-.65)/.35)):0;m.position.set(-.03*w,hop,.1);m.rotation.y=.12+.045*w;
    m.stehen(t,{beugen:.92*e,tief:.16*e-.03*e*Math.sin(Math.PI*p)+.022*e*ld,neigen:-.05*e,versatz:[.05*e,0,0]});m.fuss('l',m._p(lerp(.108,.05,e),0,.01),{spitze:.25*hop/.07*e});
    const kn=mix(m._p(-.108,.08,.05),m._p(-.055,.89,.40),e);fussFrei(m,'r',kn,mix(m._r_(-.1,0,1),m._r_(.88,.40,.22),e),mix(m._r_(0,-1,0),m._r_(.12,-.18,1),e),m._r_(-.9,.35,.7));
    strich(m,U);const P=(l,qu,ab)=>sohlenPunkt(m,'r',l,qu,ab),g=stufe(.05,.34,t);m.hand('l',mix(m._p(.36,1.0,.25),P(1.05,-.035,-.055).add(m._r_(.085,.045,-.02)),g),{finger:m._r_(-.72,-.62,.25),flaeche:m._r_(-.45,.1,1),ellbogen:m._r_(1,-.25,-.4)}).finger('l',lerp(.3,.52,g),{dau:.35});
    m.hand('r',mix(m._p(-.36,1.0,.25),P(-.05,.0,-.075).add(m._r_(-.112,.022,-.015)),g),{finger:m._r_(.70,-.62,.30),flaeche:m._r_(.45,.1,1),ellbogen:m._r_(-1,-.25,-.4)}).finger('r',lerp(.3,.50,g),{dau:.35});
    m.schau([.4,1.3,2.4],.62);m.mimikFolge(t,[[0,'schock',.9],[.22,'schmerz',1.1,.12],[1.0,'schreien',.75,.15]]);const sr=Math.exp(-t*7);b.fahrt('zoomcrash',t,{ziel:[-.03,.955,.2],abstand:3.4,abstandNach:lerp(2.6,2.48,clamp(t/b.dauer)),hoehe:.16,winkel:.10+t*.06,dauer:.45,fov:34,schuettel:.02*sr})}}},
{name:'Pinzette',ab:{satz:1},bau(b){return treppe(b,(o,t)=>{const {spot:sp,mitte}=o,spot=sp.clone().lerp(mitte,.40);const r=stufe(.55,.72,t);b.fokus(sp,{blende:1.2});b.kamera([spot.x-.06-.03*t,spot.y+.10,spot.z+.64-.02*t],[spot.x-.060-.020*r,spot.y-.028,spot.z],33,{t,wackeln:.008})})}},
{name:'Schafft er das',ab:{satz:2},bau(b){return treppe(b,(o,t)=>{const k=o.kopf;b.fokus(k,{blende:.9});const e=raus(t/b.dauer);b.kamera([k.x+lerp(.30,.12,e),k.y+.02,k.z+lerp(1.0,.80,e)],[k.x-.01,k.y-.105,k.z],33,{t})},2)}},
{name:'Winzig',ab:{satz:3},bau(b){return rolltreppe(b,0)}},
{name:'Rolltreppe',ab:{satz:4},bau(b){return rolltreppe(b,1)}},
{name:'Sturz',ab:{satz:5},bau(b){const o=tiefe(b,{dunkel:true});return t=>{o.t(t);const u=raus(clamp(t/.95)),s=Math.exp(-Math.max(0,t-.72)*7)*stufe(.6,.74,t);b.fokus(o.holz,{blende:.6});b.kamera(kf(u,[[0,[1.5,3.6,3.4]],[.45,[1.2,1.9,4.0]],[1,[-.65,-.55,3.3]]]),kf(u,[[0,[.5,2.2,0]],[.45,[.35,1.0,0]],[1,[-.12,-.62,0]]]),lerp(48,40,u),{t,schuettel:.03*s,roll:.10*(1-u)})}}},
{name:'Abwehrzellen',ab:{satz:5,wort:'rücken'},bau(b){const o=tiefe(b,{dunkel:true,fasern:230,ziel:[0,-.8,.2],saat:3});const n=24,ax=V(...TIP),ad=V(...END).sub(ax).normalize();
  const weg=(i,t)=>{const s=clamp((t*.62+z(i,2)*1.15-.18)*(.8+.4*z(i,3))),u=.12+.76*z(i,4),a=o.ader.kurve.getPointAt(u).add(V((z(i,6)-.5)*.1,.36,.22+.15*z(i,7))),q=ax.clone().addScaledVector(ad,.15+1.7*z(i,5)),w=(i*2.4)%3.6-1.8,e=q.add(V(Math.sin(w)*.50,.0,Math.cos(w)*.50+.06)),m=a.clone().lerp(e,.5).add(V((z(i,8)-.5)*.5,.1,.45*z(i,9)));const p=a.multiplyScalar((1-s)**2).addScaledVector(m,2*s*(1-s)).addScaledVector(e,s*s);return[p,s]};
  let P=[],Pt=-1;const fern=M.abstand(TIP,END,.27),alle=t=>{if(Pt===t)return P;Pt=t;return P=M.entzerren(Array.from({length:n},(_,i)=>{const [p,s]=weg(i,t);return{p,s,r:.165+.05*z(i,1),fest:s<.04}}),fern)};
  const c=M.zellen(b,n,M.zellMat(ABWEHR),(i,t)=>{const {p,s}=alle(t)[i],g=.165+.05*z(i,1),k=stufe(0,.16,s),w=.10*Math.sin(t*6+i);return{p:p.toArray(),s:[g*lerp(.45,1,k)*(1-w),g*lerp(1.5,1,k)*(1+w),g],r:[z(i,10)*.8,z(i,11)*6+t*.4,z(i,12)*.8]}});
  return t=>{o.t(t+1.2);c.setze(t);const u=t/b.dauer;b.fokus([-.1,-.9,.45],{blende:.9});b.kamera([lerp(1.3,.45,u),lerp(-1.75,-1.15,u),lerp(3.9,3.8,u)],[lerp(.05,-.12,u),lerp(-1.72,-1.36,u),0],42,{t,wackeln:.008,roll:lerp(-.06,.02,u)})}}},
{name:'Rot und dick',ab:{satz:5,wort:'und'},bau(b){return treppe(b,(o,t)=>{const {mitte,spot}=o,e=stufe(0,b.dauer,t),c=mitte.clone().lerp(spot,.02+.16*e);b.fokus(spot,{blende:.9});b.kamera([c.x+.16-.05*t,c.y+.06,c.z+lerp(.62,.55,e)],[c.x,c.y-lerp(.062,.05,e),c.z],33,{t,wackeln:.006})},1)}},
{name:'Eiter',ab:{satz:6},bau(b){const t1=b.zeit(6,'Eiter'),t2=b.zeit(6,'raus'),auf=t=>stufe(t1-.35,t1+.45,t)*(1-.25*stufe(t2+.2,t2+.7,t));const o=tiefe(b,{oeffnung:t=>.22*auf(t)-.02,frei:.62,saat:6,ziel:[0,.6,0],glatt:true});const d=o.holz.userData.d,p0=o.holz.userData.p0;
  const saft=b.netz(new T.BufferGeometry(),M.saftMat({farbe:'#fff6d2',deck:.50}));saft.renderOrder=4;saft.castShadow=false;const film=b.netz(new T.BufferGeometry(),M.saftMat({farbe:'#fff6d2',deck:.62}));film.renderOrder=5;film.castShadow=false;film.material.userData.u.uW.value=0;film.material.userData.u.uTief.value.set('#ffe79a');const sm=saft.material.userData.u;sm.uW.value=0;sm.uTief.value.set('#ffe79a');sm.uKern.value.set('#fffdf0');
  const c=M.zellen(b,16,M.zellMat(ABWEHR),(i,t)=>{const y=-1.2+2.3*z(i,4),s=i%2?1:-1,x=o.achse(y)+s*(.72+.5*z(i,5));return{p:[x+s*.12*auf(t),y+.05*Math.sin(t*2+i),.25*(z(i,6)-.2)],s:.19+.05*z(i,7),r:[i,t*.3,i*2]}});
  return t=>{const raw=Math.max(0,t-t1),wegS=2.6*stufe(t1-.15,t2+.45,t)**1.25*1.75+.10*stufe(0,t1,t)*Math.sin(t*16)*.12;o.t(t);c.setze(t);o.holz.position.copy(p0).addScaledVector(d,wegS);
    const pr=stufe(0,t1,t)*(1-.45*stufe(t2,t2+.6,t))+.05*Math.sin(t*9);const mit=lerp(.55,1.45,stufe(0,t1+.2,t)),lh=lerp(.8,1.75,stufe(0,t1+.3,t));const ku=stufe(t1+.1,t2,t),yo=lerp(.35,2.12,stufe(.1,t1+.35,t)),yu=lerp(-.85,-1.15,pr);
    const N=34,bl=Array.from({length:N},(_,i)=>{const da=stufe(-.35+.75*z(i,2),.35+.8*z(i,2),t/t1*.95),w=z(i,3)*6.28+.5*Math.sin(t*.9+i),y=-1.0+1.75*z(i,4)+.09*Math.sin(t*1.7+i*2.1),weit=(.16+.62*Math.sqrt(z(i,5)))*(.55+.55*pr)*(1-.35*stufe(.2,.8,y)),R=(.13+.15*z(i,6))*da*(.85+.25*pr);return[o.achse(y)+Math.cos(w)*weit,y,Math.sin(w)*weit*.55+.06,R]});
    // schmaler Weg nach oben und weiche Lache auf der Haut
    const steig=stufe(t1-.35,t1+.4,t),yh=o.haut.oben+.01,ya=.45+(yh-.50)*steig;for(let i=0;i<7;i++){const y=lerp(.45,ya,i/6);bl.push([o.achse(y)+.055*Math.sin(i*2.3+t*1.6),y,.0+.05*Math.sin(i*4.1),(lerp(.19,.26,stufe(.7,1.7,y))+.05*Math.sin(i*1.9+1)+.14*stufe(yh-.45,yh-.02,y))*(.35+.65*steig)])}
    const da=bl.filter(k=>k[3]>.02),nB=N,oben=new Set(bl.slice(N));void nB;const f=(x,y,q)=>{let v=9;for(const k of da){const e=kugel(x,y,q,k,k[3]),g=oben.has(k)?.26:.34;if(e<v+g)v=smin(v,e,g)}return v+.010*Math.sin(x*6+t*3)*Math.sin(y*5-t*2.2)*Math.sin(q*7+t)};
    saft.geometry.dispose();saft.geometry=netz(f,[[-1.75,-1.55,-.75],[1.95,2.65,.85]],.06);for(let i=0;i<8;i++){const k=bl[i];sm.uK.value[i].set(k[0],k[1],k[2],.035+.03*z(i,8))}
    // dünner Film: quillt aus der Öffnung und läuft flach über die Haut aus
    film.visible=ku>.02;if(film.visible){const x0=o.achse(yh),fl=[[x0,yh+.03,-.02,.44+.16*ku,.070,.32]];for(let i=0;i<12;i++){const w=i/12*6.283+.4*z(i,21),l=stufe(.05+.3*z(i,22),1,ku)*(.30+.95*z(i,23)**1.4);fl.push([x0+Math.cos(w)*l,yh+.045-.012*l,Math.sin(w)*l*.32-.08+.10*z(i,26),.13+.24*ku*(.35+.9*z(i,24)),.034+.016*z(i,25)+.018*(1-l),.10+.13*ku*z(i,27)])}
      const g=(x,y,q)=>{let v=9;for(const k of fl){const e=ellipsoid(x,y,q,k,[k[3],k[4],k[5]]);if(e<v+.13)v=smin(v,e,.13)}return v+.004*Math.sin(x*5+t*3)*Math.sin(q*7-t*2)};film.geometry.dispose();film.geometry=netz(g,[[x0-1.5,yh-.14,-.75],[x0+1.5,yh+.17,.62]],.036)}

    const u=stufe(.1,t2+.2,t);b.fokus(null,{blende:.7});b.kamera([lerp(-.9,.9,u),lerp(-.2,3.75,u),lerp(4.5,5.9,u)],[lerp(-.05,.5,u),lerp(-.75,1.55,u),0],40,{t,schuettel:.008*pr*(1-u)})}}},
{name:'Steckt noch',ab:{satz:7},bau(b){const o=tiefe(b,{saat:9});const c=M.zellen(b,22,M.zellMat(ABWEHR),(i,t)=>{const y=-1.3+2.4*z(i,4),w=z(i,3)*4.4-2.2,r=.50+.55*z(i,5);return{p:[o.achse(y)+Math.sin(w)*r,y+.06*Math.sin(t*2+i),Math.cos(w)*r],s:.15+.06*z(i,7),r:[i,t*.3+i,0]}});
  return t=>{o.t(t);c.setze(t);const u=raus(t/b.dauer);b.kamera([lerp(1.7,.5,u),lerp(1.4,-.3,u),lerp(5.6,3.8,u)],[lerp(.15,-.2,u),lerp(.1,-.95,u),0],40,{t})}}},
{name:'Zu groß',ab:{satz:8},bau(b){return fresszelle(b)}},
{name:'Einmauern',ab:{satz:9},bau(b){return kapselBau(b)}},
{name:'Kinderhand',ab:{satz:10},bau(b){W.wiese(b,{zeit:'mild'});return zeitHand(b,{gesicht:4,alter:9,teile:['schnuerstiefel',{schnitt:'shorts',farbe:'#6b5a45'},{schnitt:'hemdkurz',farbe:'#d9d2bd'},'hosentraeger']},0)}},
{name:'Junge Hand',ab:{satz:10,wort:'fünf'},bau(b){return pflugBild(b)}},
{name:'Alte Hand',ab:{satz:10,wort:'Jahre'},bau(b){W.wiese(b,{zeit:'abend'});return zeitHand(b,BAUER,2)}},
{name:'Kugel',ab:{satz:10,wort:'eine'},bau(b){return roentgen(b)}},
{name:'Schale',ab:{satz:11},bau(b){return praxis(b,0)}},
{name:'Vergessen',ab:{satz:11,wort:'hatte'},bau(b){return praxis(b,1)}},
{name:'Schleife',ab:{satz:11,wort:'vergessen',versatz:.20},bau:b=>hook(b,true)}
],ton:[
{sfx:'knack',ab:0,vol:.7,versatz:.07},{sfx:'holz',ab:0,vol:.35,versatz:.12},{sfx:'whoosh',ab:0,vol:.3,versatz:.72},
{sfx:'schnitt',ab:{satz:0,wort:'zack'},vol:.6,versatz:-.05},{sfx:'wumms',ab:{satz:0,wort:'zack'},vol:.4},
{sfx:'metall',ab:{satz:1,wort:'nicht'},vol:.35,versatz:-.08},{sfx:'klick',ab:{satz:1,wort:'nicht'},vol:.5,versatz:-.05},
{sfx:'whoosh',ab:{satz:3},vol:.45,versatz:-.1},{sfx:'plopp',ab:{satz:4,wort:'draußen'},vol:.5},
{sfx:'whoosh',ab:{satz:5},vol:.6,versatz:-.05},{sfx:'grollen',ab:{satz:5,wort:'tiefer'},vol:.5,versatz:.2},{sfx:'blubb',ab:{satz:5,wort:'Abwehr'},vol:.5,versatz:-.2},{sfx:'blubb',ab:{satz:5,wort:'Abwehr'},vol:.4,versatz:.45},
{sfx:'herz',ab:{satz:5,wort:'Stelle'},vol:.65},{sfx:'blubb',ab:{satz:6},vol:.4},{sfx:'plopp',ab:{satz:6,wort:'raus'},vol:.65,versatz:-.1},
{sfx:'spannung',ab:{satz:7},vol:.35},{sfx:'boing',ab:{satz:8,wort:'den'},vol:.4},{sfx:'whoosh',ab:{satz:9},vol:.4,versatz:-.05},{sfx:'klack',ab:{satz:9,wort:'Körper'},vol:.4},{sfx:'wumms',ab:{satz:9,wort:'einmauern'},vol:.55,versatz:.25},
...[0,.55,1.05,1.45,1.8,2.1,2.35,2.55].map(v=>({sfx:'tick',ab:{satz:10},vol:.4,versatz:v})),{sfx:'zisch',ab:{satz:10,wort:'eine'},vol:.35},{sfx:'ding',ab:{satz:10,wort:'Kugel'},vol:.45},
{sfx:'metall',ab:{satz:11},vol:.35},{sfx:'richtig',ab:{satz:11,wort:'vergessen'},vol:.35},{sfx:'schritt',ab:{satz:11,wort:'vergessen'},vol:.5,versatz:.45},{sfx:'spannung',ab:{satz:11,wort:'vergessen'},vol:.3,versatz:.5}]};

// Splitter als dunkler Strich in der Ferse, gleiche Stelle und Größe wie auf der Treppe
function strich(m,U){const Q=m.k.fu_r.getWorldQuaternion(new T.Quaternion()),l=V(0,0,1).applyQuaternion(Q),q=V(1,0,0).applyQuaternion(Q),s=sohlenPunkt(m,'r',-.03,.002);U.uFc.value.copy(s);U.uFr.value=.017;U.uFrot.value=.25;U.uFd.value=.9;U.uFs.value=.0011;U.uFn.value.set(0,-1,0).applyQuaternion(Q);U.uFa.value.copy(s).addScaledVector(l,-.009).addScaledVector(q,-.0045);U.uFb.value.copy(s).addScaledVector(l,.009).addScaledVector(q,.0045)}

// ================= Treppe: Fuß auf dem Knie. art 0 Pinzette, 1 rot und dick, 2 fragender Blick
function treppe(b,kam,art=0){if(art===1)b.punkt([.55,1.05,.95],'#ffe2bf',1.5,2.2);W.treppenhaus(b,{licht:{ziel:[.98,.7,.4],weite:1.5}});b.aufheller(art===1?.12:.55);const m=new Mensch(FRAU);b.add(m);m.position.set(.98,0,.12);const U=M.fleck(handHaut(m)),pz=pinzette(b);
  return t=>{const atm=Math.sin(t*1.9)*.004;m.sitzen(t,.516,{beugen:art===2?.30:.56,drehen:art===1?.42:art===0?.36:0});m.fuss('l',m._p(.15,0,.66));
    const zuck=art===1?.018*Math.exp(-Math.max(0,t-1.36)*6)*stufe(1.30,1.36,t):0;const kn=art<2?m._p(.02,.745+atm+zuck,.43+zuck*.5):m._p(.10,.745+atm+zuck,.50);if(art<2)fussFrei(m,'r',kn,m._r_(.60,.80,-.02),m._r_(.10,.06,1),m._r_(-1,.35,.75));else fussFrei(m,'r',kn,m._r_(.95,.34,.02),m._r_(.16,.10,1),m._r_(-1,.35,.75));
    const spot=sohlenPunkt(m,'r',-.03,.002),vorn=sohlenPunkt(m,'r',.80,-.004),laengs=V(0,0,1).applyQuaternion(m.k.fu_r.getWorldQuaternion(new T.Quaternion())),quer=V(1,0,0).applyQuaternion(m.k.fu_r.getWorldQuaternion(new T.Quaternion())),nrm=V(0,-1,0).applyQuaternion(m.k.fu_r.getWorldQuaternion(new T.Quaternion()));
    const sw=art===1?stufe(.1,1.0,t):0,puls=1+.07*Math.sin(t*7.5)*sw;U.uFc.value.copy(spot);U.uFr.value=art===1?.0155:.017;U.uFh.value=.016*sw*puls;[[.98,.026,.030],[.92,-.022,.026],[-.10,0,.032],[.45,-.026,.020],[1.36,.030,.013],[1.30,.004,.009]].forEach((q,i)=>{const w=sohlenPunkt(m,'r',q[0],q[1]);U.uSo.value[i].set(w.x,w.y,w.z,q[2])});U.uFrot.value=art===1?.95*sw*puls:.25;U.uFd.value=.9;U.uFs.value=.0011;U.uFn.value.copy(nrm);U.uFa.value.copy(spot).addScaledVector(laengs,-.009).addScaledVector(quer,-.0045);U.uFb.value.copy(spot).addScaledVector(laengs,.009).addScaledVector(quer,.0045);
    // linke Hand hält den Vorfuß von hinten
    const halt=vorn.clone().addScaledVector(nrm,-.075).addScaledVector(laengs,.055).addScaledVector(quer,.02);m.hand('l',halt.clone().add(V(.055,.055,-.03)),{finger:[-.75,-.65,.15],flaeche:[-.35,.25,1],ellbogen:[1,-.3,-.4]}).finger('l',.34,{dau:.25});
    if(art===0){const r=stufe(.52,.66,t),za=stufe(.0,.3,t)*(1-r),zieh=.004*stufe(.3,.52,t)*(1-r);const sp=spot.clone().addScaledVector(nrm,.0006+zieh+.030*r).addScaledVector(laengs,-.009-.045*r).addScaledVector(quer,-.004-.02*r);const ri=V(-.62,.72,.34).normalize();pz.position.copy(sp);pz.quaternion.setFromUnitVectors(V(0,1,0),ri);pz.rotateY(.5);pz.userData.zu(za);
      const g=sp.clone().addScaledVector(ri,.072);greif(m,g,ri,pz)}
    else if(art===1){pz.visible=false;const an=stufe(.55,1.0,t),weg=stufe(1.36,1.85,t),tip=.004*Math.sin(clamp((t-1.02)/.3)*Math.PI),zi=spot.clone().addScaledVector(nrm,.0125+.03*(1-an)+.02*weg-tip).add(V(-.0235-.14*(1-an)-.17*weg,-.006-.05*(1-an)-.05*weg,0));zeigeAuf(m,zi,V(.93,.20,-.30).normalize());}
    else if(art===9){const an=stufe(.85,1.28,t)*(1-stufe(1.34,1.5,t)),zi=spot.clone().addScaledVector(nrm,.024+.06*(1-an)).addScaledVector(laengs,-.027).addScaledVector(quer,.004);zeigeAuf(m,zi,V(-.62,-.50,-.60).normalize(),'l');m.hand('r',spot.clone().add(V(-.20,.05,.03)),{finger:[.6,-.75,-.1],flaeche:[.3,-.2,-1],ellbogen:[-1,-.3,-.2]}).finger('r',.4)}
    else{pz.position.copy(m._p(-.30,.60,.40));pz.quaternion.setFromUnitVectors(V(0,1,0),V(-.2,.3,-1).normalize());m.hand('r',m._p(-.27,.655,.30),{finger:m._r_(.1,-.15,1),flaeche:m._r_(.2,-1,0)}).finger('r',.45)}
    const blick=spot.clone();if(art===2)blick.lerp(V(1.25,1.45,2.2),stufe(.55,.85,t));m.schau(blick,art===2?.75:.8);if(art===0)m.mimik('konzentriert',1,{t});else if(art===1)m.mimik(t>1.05?'schmerz':'besorgt',1,{t});else{m.mimikFolge(t,[[0,'genervt',.7],[.45,'skeptisch',1,.3]]);}
    const kopf=m.kopf.getWorldPosition(V());kam({m,spot,nrm,kopf,mitte:sohlenPunkt(m,'r',.45)},t)}}
// Daumen und Zeigefinger um Punkt g schließen, Griff läuft nach ri aus
const GRIFF={a:.60,d:.94};   // Krümmung, bei der Daumen- und Zeigefingerkuppe genau eine Pinzettenbreite Abstand haben
function greif(m,g,ri,pz){const f=ri.clone().negate().add(V(.10,-.25,-.35)).normalize(),fl=V(.85,.25,-.45);let w=g.clone().addScaledVector(ri,.12);const setz=(a,d)=>m.hand('r',w,{finger:f,flaeche:fl,ellbogen:[-1,-.2,-.1]}).finger('r',.55,{zei:a,dau:d,mit:a+.08,rin:a+.2,kle:a+.28});
  for(let i=0;i<5;i++){setz(GRIFF.a,GRIFF.d);w.add(g.clone().sub(spitze(m,'zei').add(spitze(m,'dau')).multiplyScalar(.5)))}setz(GRIFF.a,GRIFF.d);
  const x=spitze(m,'zei').sub(spitze(m,'dau'));x.addScaledVector(ri,-x.dot(ri)).normalize();pz.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,ri,x.clone().cross(ri)))}
const spitze=(m,f,n='r')=>{const k=m.k[f+'3_'+n],p=m._r(f+'3_'+n),q=m._r(f+'2_'+n);return k.localToWorld(p.sub(q).multiplyScalar(.85))};
function zeigeAuf(m,ziel,ri,n='r'){let w=ziel.clone().addScaledVector(ri,-.17);for(let i=0;i<4;i++){const q=n==='l'?-1:1;m.hand(n,w,{finger:ri,flaeche:V(.5*q,-.7,-.2),ellbogen:[-q,-.5,.1]}).finger(n,.8,{zei:.10,dau:.5});w.add(ziel.clone().sub(spitze(m,'zei',n)))}}

// ================= Haut als Rolltreppe
function rolltreppe(b,teil){b.umgebung('studio');b.hintergrund('#f6dfc8');M.hinter(b,{y1:.6,unten:'#c9737c',z:-3.4});b.licht({sonne:[2.4,3.6,3.6],weite:2.4,ziel:[0,teil?2:1.9,0],farbe:'#fff0dc',staerke:3.2,kante:.9,kantenfarbe:'#d6f0ff',umgebung:.7});const N=10,v=1.62;
  const h=M.oberhaut(b,{x0:-2.6,x1:2.6,N,w:.40,reihen:6,wandern:v,papille:.14,mat:M.zellMat({farbe:'#ffffff',tief:'#f0a898',rand:'#fff4e8',kern:'#a24d80',kerne:[[0,-.05,.25,.36]],wob:.06,korn:.35,randS:.45,glanz:.40,innen:.13,kernHoehe:[1.75,2.35]})});
  // Lederhaut unter der Keimschicht
  const L=M.geflecht(150,[-2.6,2.6,-1.5,-.12,-1.6,.3],{r:[.03,.07],laenge:2.2,neig:.18});b.netz(M.buendel(L),M.faserMat());b.quader(8,3,.2,b.mat('#b8626e',{rau:.9}),[0,-1.6,-2.2]);
  const s=M.splitter(b,[0,0,0],[0,1.05,0],.062,{saat:4,seg:80,n:60,spitzen:8});s.scale.setScalar(.95);const q0=teil?4.6:2.4,dt=teil?0:0;
  return t=>{M.UT.value=t;const tt=t+(teil?1.54:0);h.setze(tt);const q=4.7+tt*v*.98,top=N-.25,y=h.hoehe(Math.min(q,top))+.10,f=Math.max(0,q-top)/v;let p=V(.10+.05*Math.sin(t),y,.31),r=lerp(-.95,-1.45,stufe(4,9,q));if(f>0){p.x-=f*.12;p.y+=.75*f-.95*f*f;p.z+=f*.8;r-=f*2.4}s.position.copy(p).add(V(-.42*Math.sin(-r),-.42*Math.cos(r),0));s.rotation.set(f*1.2,.4+f*2,r);
    b.fokus([p.x,p.y,.25],{blende:.9});if(!teil){const u=raus(t/1.2);b.kamera([lerp(1.9,.35,u),lerp(h.oben+1.0,2.35,u),lerp(2.6,4.6,u)],[lerp(.3,.0,u),lerp(h.oben-.3,1.75,u),0],lerp(44,36,u),{t})}
    else b.kamera([lerp(-.6,.75,t/b.dauer),Math.min(y,h.oben)+lerp(.05,.45,stufe(1.2,2.6,t)),lerp(3.0,3.5,t/b.dauer)],[.05,Math.min(y,h.oben)-.22,0],38,{t})}}

// ================= Fresszelle am Splitterende (Netz je Bild neu)
function fresszelle(b){const tip=[-.05,-.60,0],end=[1.0,2.9,-.25];const o=tiefe(b,{tip,end,saat:12,frei:.75,vorn:-.55,ziel:[0,-.4,0],weite:2.4,fasern:240});const tg=b.zeit(8,'groß');const mat=M.zellMat({...FRESS,kerne:[]}),K=mat.userData.u.uK.value;const geo=new T.Mesh(new T.BufferGeometry(),mat);geo.receiveShadow=geo.castShadow=true;b.add(geo);
  const A=V(...tip),D=V(...end).sub(A).normalize(),S=D.clone().cross(V(0,0,1)).normalize(),Z=S.clone().cross(D);const P=(s,q,r)=>A.clone().addScaledVector(D,s).addScaledVector(S,q).addScaledVector(Z,r).toArray();
  const andere=M.zellen(b,12,M.zellMat({...ABWEHR,arme:.3}),(i,t)=>{const s=i%2?1:-1;return{p:[s*(1.0+.8*z(i))-.1,-1.6+2.6*z(i,1),-.5-.5*z(i,2)],s:.17+.05*z(i,3),r:[i,t*.3+i,0]}});
  return t=>{o.t(t);andere.setze(t);const w=1+.02*Math.sin(t*5);
    // Phase 1 anlegen, 2 dehnen, 3 abrutschen, 4 verschmelzen
    const d=stufe(.0,.95,t),ab=stufe(1.10,1.30,t),st=d*(1-ab),me=stufe(1.38,2.0,t),zit=.02*Math.sin(t*38)*stufe(.75,1.05,t)*(1-ab);const bo=lerp(-.36,-.62,ab)+.34*me+.05*Math.sin(clamp((t-1.2)*6)*3.14)*ab;
    const L=[[P(bo,0,0),.46*w]],arm=[];for(let i=0;i<7;i++){const a=i/7*6.283+.55,h=(.15+1.05*st*(.8+.35*z(i,4))+zit*(i%2?1:-1)),r0=.32,r1=.17+.13*h;arm.push([P(bo+.12,Math.cos(a)*r0*.8,Math.sin(a)*r0*.8),P(bo+.35+h,Math.cos(a)*r1,Math.sin(a)*r1),.15-.03*st,.075])}
    const an=[];for(let i=0;i<4;i++){const a=i/4*6.283+.7,e=lerp(1.55,.52,me);{const w=[-2.75,-.95,-2.05,-.35][i]+.0;an.push([P(-.42+Math.sin(w)*e*.62-.02,Math.cos(w)*e*1.05,.16+.1*(i%2)),.29+.03*z(i,5)])}}
    const k=lerp(.05,.42,me),Lh=3;const hp=(x,y,zz)=>{const px=x-A.x,py=y-A.y,pz=zz-A.z,s=px*D.x+py*D.y+pz*D.z,q=Math.hypot(px-D.x*s,py-D.y*s,pz-D.z*s);const R=.27*(.30+.70*stufe(0,2.2,s));return Math.max(q-R-.015,-s-.01)};
    const f=(x,y,zz)=>{let v=kugel(x,y,zz,L[0][0],L[0][1]);for(const q of arm)v=smin(v,kapsel(x,y,zz,q[0],q[1],q[2],q[3]),.15);let u=1e9;for(const q of an)u=smin(u,kugel(x,y,zz,q[0],q[1]),.04+.3*me);v=smin(v,u,k);v+=.030*Math.sin(x*8+t*2)*Math.sin(y*7-t)*Math.sin(zz*8+1)+.012*Math.sin(x*19-t*2)*Math.sin(y*17+t)*Math.sin(zz*18);return smax(v,-hp(x,y,zz),.05)};
    geo.geometry.dispose();geo.geometry=netz(f,[[-2.3,-2.55,-1.0],[2.0,1.05,1.05]],.056);const kk=[P(bo-.08,-.12,.05),P(bo-.02,.13,.0)];K.forEach(q=>q.set(9,9,9,.0001));K[0].set(...kk[0],.17);K[1].set(...kk[1],.15);an.forEach((q,i)=>K[2+i].set(...q[0],.125));
    const u=stufe(1.2,b.dauer,t);b.fokus(null,{blende:.7});b.kamera([lerp(-.55,.55,t/b.dauer),lerp(-.45,-.15,u),lerp(3.7,5.2,u)],[lerp(.05,.1,u),lerp(-.98,-1.02,u),0],40,{t,schuettel:.02*Math.exp(-Math.max(0,t-1.12)*9)*stufe(1.08,1.13,t)})}}

// ================= Einmauern: Fasern legen sich Schicht um Schicht
function kapselBau(b){const tip=[-.20,-.80,0],end=[.20,.72,0];const o=tiefe(b,{tip,end,saat:15,frei:.92,vorn:-.55,ziel:[0,-.1,0],weite:2.4,fasern:260,aderU:false});o.haut.position.y=1.0;const A=V(...tip),D=V(...end).sub(A),L=D.length();D.normalize();const S=D.clone().cross(V(0,0,1)).normalize(),Z=S.clone().cross(D);
  const P=(s,a,r)=>A.clone().addScaledVector(D,s).addScaledVector(S,Math.cos(a)*r).addScaledVector(Z,Math.sin(a)*r);const hz=b.dauer,schicht=[];
  const huelle=(s,r)=>{const u=clamp((s+.22)/(L+.44));return r*Math.pow(Math.max(0,4*u*(1-u)),.42)};
  const mach=(n,r,start,dau,ton,saat,dick,vorn)=>{const l=[];for(let i=0;i<n;i++){const ri=vorn||i%2?1:-1,dreh=ri*(2.6+2.2*z(i,saat+1)),a0=vorn?1.02+(i/n-.5)*2.0-dreh/2:i/n*6.283+z(i,saat)*.3,s0=-.21+.5*z(i,saat+2),s1=L+.21-.5*z(i,saat+3),p=[];for(let k=0;k<=16;k++){const u=k/16,s=lerp(s0,s1,ri>0?u:1-u);p.push(P(s,a0+dreh*u,huelle(s,r)*(1+.05*Math.sin(k*1.7+i))))}l.push({p,r:dick*(.8+.5*z(i,saat+4)),ton:ton[i%ton.length],start:start+z(i,saat+5)*.35+(saat===13?.45*Math.max(0,Math.cos(a0+dreh*.5-1.0)):0),seg:70})}return b.netz(M.buendel(l,{rund:7}),M.faserMat({farbe:'#ffffff',wuchs:true,dauer:dau,schwank:.004,innen:.30}))};
  const T1=['#ffd2b0','#f7b995','#ffe0c4'],T2=['#ffe9cf','#ffd6b4','#fff3e0'];mach(34,.36,-.30,.8,T1,1,.028);mach(56,.45,.25,.8,T1,7,.034);mach(90,.54,.75,.75,T2,13,.040);mach(30,.565,1.25,.55,T2,29,.042,true);
  // Maurerzellen: spindelförmig, laufen auf der Hülle
  const c=M.zellen(b,18,M.zellMat({farbe:'#ffd9a8',tief:'#e79a5a',rand:'#fff2dc',kern:'#7a3a6c',kerne:[[0,0,.2,.34]],wob:.10,korn:.5,randS:.7}),(i,t)=>{const s=.1+(L-.2)*z(i,3),a=z(i,4)*6.28+(i%2?1:-1)*t*.9,r=huelle(s,lerp(.52,.64,stufe(0,1.6,t)))+.10;const p=P(s,a,r);return{p:p.toArray(),s:[.065,.22,.065],r:[Math.sin(a)*.5,-a,(i%2?1:-1)*.75]}},{fein:12});
  return t=>{o.t(t);M.UT.value=t;c.setze(t);const w=lerp(-1.0,.55,stufe(0,hz,t)),r=lerp(4.9,4.2,stufe(0,hz*.8,t));b.fokus(null,{blende:.6});b.kamera([Math.sin(w)*r,.25-.2*t,Math.cos(w)*r],[0,-.36,0],38,{t,schuettel:.012*Math.exp(-Math.max(0,t-1.85)*8)*stufe(1.8,1.86,t)})}}

// Hintergrund je Lebensalter: Blumen, Pflug im Acker, Stock am Gartenzaun
function requisite(b,i){if(i===0){W.zaun(b,{pos:[.2,0,-3.4],l:7,h:.9,art:'weide'});W.blumen(b,{pos:[.75,.2,-.7],n:16,r:.5,hoehe:.62,farben:['#f0f0f0','#e8593f','#f2c230']});W.baum(b,{pos:[1.6,0,-6],art:'obst',hoehe:4})}
  else{W.zaun(b,{pos:[.3,0,-2.2],l:6,h:1.0,art:'latten',stoff:'holz:#d9d2c2'});W.busch(b,{pos:[1.5,0,-3],hoehe:1.5});const h=b.mat('#5a3218',{rau:.35,lack:.6});b.rohr([[.60,0,-.35],[.60,.86,-.35],[.60,.95,-.36],[.57,1.0,-.38],[.52,.99,-.40],[.50,.94,-.40]],.012,h)}}
// ================= Zeitreise: gleiche Handhaltung in drei Lebensaltern
function zeitHand(b,op,i){const m=new Mensch(op);b.add(m);b.aufheller(.22);const U=M.fleck(handHaut(m));const h=handBild(b,m,U,{y:1.02});requisite(b,i);
  return t=>{const c=h(t);U.uFh.value=[.0022,.0028,.0038][i];U.uGl.value=.10+.08*Math.sin(t*7);const gr=.42;m.schau(c.clone(),.7);m.mimik({laecheln:.1,lid:m.blinzeln(t,i)});b.fokus(c,{blende:1.3});b.kamera([c.x-.02,c.y+.06,c.z+gr+[-.04,.09,.03][i]-.05*t],[c.x-.030,c.y-.045,c.z],33,{t})}}

// ================= Röntgenblick
const KN=(()=>{const p=[];for(let i=0;i<=24;i++){const u=i/24;p.push(new T.Vector2(i===0||i===24?.001:.52+.48*Math.pow(Math.abs(u*2-1),3.2)-(Math.abs(u*2-1)>.9?(Math.abs(u*2-1)-.9)*4.5:0),u))}return new T.LatheGeometry(p,20)})();
function roentgen(b){W.wiese(b,{zeit:'abend'});requisite(b,2);const m=new Mensch(BAUER);b.add(m);b.aufheller(.22);b.look('neugier',{ao:0,kontakt:0});const U=M.fleck(handHaut(m)),h=handBild(b,m,U);const tk=b.zeit(10,'Kugel');
  // durchleuchtete Haut: dieselben Netze, nur Saum und zarter Schleier
  const xm=new T.MeshStandardMaterial({color:'#000',transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.FrontSide});const uS={value:0};xm.onBeforeCompile=s=>{s.uniforms.uS=uS;s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vFw;\nvoid main() {').replace('#include <project_vertex>','vFw=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 vFw;uniform float uS;\nvoid main() { if(vFw.x<uS)discard;').replace('#include <opaque_fragment>','float nv=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);gl_FragColor=vec4(vec3(.10,.42,.78)*(.16+1.25*pow(1.-nv,1.8)),1.);')};xm.customProgramCacheKey=()=>'x22';
  const xs=['haut','hand_l'].map(n=>m.teile[n]).filter(Boolean).map(q=>{const c=q.clone();c.material=xm;c.castShadow=c.receiveShadow=false;c.renderOrder=8;q.parent.add(c);return c});
  const km=new T.ShaderMaterial({transparent:true,depthWrite:true,uniforms:{uS},vertexShader:'varying vec3 n,v,w;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-q.xyz;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 n,v,w;uniform float uS;void main(){if(w.x<uS)discard;float k=abs(dot(normalize(n),normalize(v)));vec3 c=mix(vec3(.86,.96,1.),vec3(.40,.66,.86),pow(k,1.4));gl_FragColor=vec4(c*1.05,.94);}'});
  const g=new T.Group();b.add(g);const kn=[],bone=()=>{const q=new T.Mesh(KN,km);q.renderOrder=6;g.add(q);kn.push(q);return q};const F=['zei','mit','rin','kle'],liste=[];for(const f of F){for(let i=0;i<4;i++)liste.push([f,i,bone()])}for(let i=0;i<3;i++)liste.push(['dau',i+1,bone()]);const elle=bone(),speiche=bone(),wurzel=Array.from({length:8},()=>{const q=new T.Mesh(new T.IcosahedronGeometry(1,5),km);q.renderOrder=6;g.add(q);return q});
  const leg=(q,a,c,r)=>{q.position.copy(a);const d=c.clone().sub(a),l=d.length();q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());q.scale.set(r,l*.96,r*.85)};
  const tafel=b.netz(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({color:'#04121f',fog:false}));tafel.castShadow=tafel.receiveShadow=false;const strich=b.netz(new T.PlaneGeometry(.0022,2),b.leucht('#9fe4ff',1.4));strich.castShadow=false;
  // Kugel: rund, leicht verbeult, rostig, in heller Kapsel
  const ku=b.netz(faerben(netz((x,y,q)=>kugel(x,y,q,[0,0,0],1)+.10*Math.exp(-((x-.7)**2+(y-.5)**2)*3)+.035*Math.sin(x*7+1)*Math.sin(y*6)*Math.sin(q*7),[[-1.2,-1.2,-1.2],[1.2,1.2,1.2]],.07),(x,y,q)=>{const k=.5+.5*Math.sin(x*5+Math.sin(y*7)*2)*Math.sin(q*6+y*3);return new T.Color('#8a4a26').lerp(new T.Color('#e09a55'),k)}),new T.MeshStandardMaterial({vertexColors:true,color:'#ffffff',roughness:.62,metalness:.35,emissive:'#ff9a4a',emissiveIntensity:.35}));ku.renderOrder=9;ku.material.transparent=true;ku.material.depthTest=false;
  const kap=b.netz(new T.IcosahedronGeometry(1,24),M.zellMat({farbe:'#cfeeff',tief:'#8fd0f0',rand:'#ffffff',kerne:[],wob:.05,korn:.2,randS:1.2,innen:.2}));kap.material.transparent=true;kap.material.opacity=.30;kap.material.depthWrite=false;kap.renderOrder=10;kap.material.depthTest=false;kap.castShadow=false;
  return t=>{M.UT.value=t;const c=h(t);U.uFh.value=.0055;U.uGl.value=0;const x=lerp(c.x+.20,c.x-.20,stufe(tk-.45,tk+.35,t));uS.value=x;U.uSp.value.set(-1,0,0,x);const e=stufe(tk,b.dauer,t),zc=lerp(.43,.33,e),kx=c.x-.02;tafel.position.set(kx+(x-kx)*(zc+.075)/(zc-.03)+1,c.y,c.z-.075);strich.position.set(x,c.y,c.z+.03);strich.visible=Math.abs(x-c.x)<.19;
    const w=(n,i)=>m.k[n+i+'_l'].getWorldPosition(V()),H=m.k.ha_l.getWorldPosition(V()),R=(n,i)=>m._r(n+i+'_l');for(const [f,i,q] of liste){let a,e;if(f!=='dau'&&i===0){const e0=w(f,1);a=H.clone().lerp(e0,.36);e=e0}else if(i<3){a=w(f,i);e=w(f,i+1)}else{a=w(f,3);e=m.k[f+'3_l'].localToWorld(R(f,3).sub(R(f,2)).multiplyScalar(.72))}leg(q,a,e,f==='dau'?[0,.0072,.0062,.0052][i]:[.0062,.0058,.0050,.0040][i])}
    const U0=m.k.ua_l.getWorldPosition(V()),d=H.clone().sub(U0).normalize(),s=V(0,0,1).cross(d).normalize();leg(elle,U0.clone().addScaledVector(s,.012),H.clone().addScaledVector(s,.013).addScaledVector(d,-.008),.0085);leg(speiche,U0.clone().addScaledVector(s,-.012),H.clone().addScaledVector(s,-.012).addScaledVector(d,-.004),.0105);
    const M0=w('mit',1),dd=M0.clone().sub(H),l=dd.length();dd.normalize();const ss=V(0,0,1).cross(dd).normalize();wurzel.forEach((q,i)=>{q.position.copy(H).addScaledVector(dd,l*(.08+.17*(i%2))).addScaledVector(ss,((i>>1)-1.5)*.0125+(i%2)*.003);q.scale.set(.0075+.001*(i%3),.0085,.0065)});
    ku.visible=kap.visible=c.x>x-.004;const pu=1+.06*Math.sin(t*9);ku.position.copy(c).add(V(0,0,-.004));ku.scale.setScalar(.0088);ku.rotation.set(.3,t*.6,.2);ku.material.emissiveIntensity=.35+.25*Math.sin(t*9);kap.position.copy(ku.position);kap.scale.setScalar(.0125*pu);
    m.schau(c,.7);b.fokus(c,{blende:.7});b.kamera([c.x-.02,c.y+.06-.03*e,c.z+lerp(.43,.33,e)],[c.x-lerp(.030,.014,e),c.y-lerp(.045,.036,e),c.z],33,{t})}}
// ================= Praxis
function praxis(b,teil){W.labor(b,{});b.aufheller(.2);const m=new Mensch(BAUER),d=new Mensch({gesicht:35,outfit:'pflege'});b.add(m,d);m.position.set(-.18,0,-.25);m.rotation.y=.22;d.position.set(.44,0,-.05);d.rotation.y=-.62;
  const sch=new T.Group();b.add(sch);const st=b.mat('#cfd6da',{metall:1,rau:.22});b.dreh([[0,0],[.055,0],[.078,.012],[.088,.034],[.092,.035],[.081,.010],[.056,-.004],[0,-.004]],st,null,null,{eltern:sch});st.side=T.DoubleSide;const ku=b.kugel(.0125,b.stoff('rost',{meter:.12}),null,sch);
  const ti=teil?.30:9;return t=>{const tz=t;if(teil)t+=0;const tr=teil?t+.78:t;m.stehen(t,{beugen:.10*(1-stufe(1.0,1.4,t))});d.stehen(t+1,{beugen:.06});const p=teil?V(.085,1.435,.24):V(.10,1.30,.30);sch.position.copy(p);sch.rotation.set(teil?.42:.12,0,teil?-.05:0);const a=tr*9*Math.exp(-tr*.4),r=.055*Math.exp(-tr*.6);ku.position.set(Math.cos(a)*r,.0165,Math.sin(a)*r);ku.rotation.set(a*3,0,a*2);
    d.hand('r',p.clone().add(teil?V(.135,-.045,-.035):V(.125,-.062,-.03)),{finger:[-.96,.05,.2],flaeche:teil?[.05,.9,.42]:[.05,1,0]}).finger('r',.12,{dau:-.1});d.schau(m.kopf.getWorldPosition(V()),.7);d.mimik('schmunzeln',.9,{t});
    if(t>ti-.5)m.gestik('zeigefinger',t-ti+.35,{seite:'r',mimik:false});m.schau(t<ti-.35?p:V(.35,2.0,1.6),.75);m.mimikFolge(t,[[0,'neugierig',.8],[.02,'nachdenklich',.8,.1],[ti,'geistesblitz',.8,.2],[ti+1.2,'verlegen',.9,.35]]);
    const k=m.kopf.getWorldPosition(V()),e=stufe(0,.72,t);if(!teil){b.fokus(p,{blende:.8});b.kamera([p.x-.10+.05*t,p.y+.17-.02*t,p.z+.36-.05*t],[p.x+.01,p.y-.035,p.z],36,{t});return}b.fokus(k,{blende:1});b.kamera(kf(e,[[0,[.10,1.66,2.1]],[1,[-.07,1.68,1.80]]]),kf(e,[[0,[.07,1.42,0]],[1,[-.095,1.44,0]]]),kf(e,[[0,36],[1,35]]),{t})}}

// ================= Junger Bauer am Pflug, dann Fahrt auf die linke Handfläche
function pflug(b){const g=new T.Group();b.add(g);const h=b.stoff('holz',{meter:true,farbe:'#fff0dc'}),ei=b.mat('#8d969c',{metall:.85,rau:.34}),dk=b.mat('#4a4f55',{metall:.8,rau:.5});
  // Ursprung: Boden unter der Schar, +z = Fahrtrichtung. Holm, Griesäule, zwei Sterzen mit Griff
  b.rohr([[0,.40,-.42],[0,.47,-.1],[0,.50,.30],[0,.44,.72]],.034,h,{eltern:g});b.quader(.055,.44,.075,h,[0,.27,-.06],[.12,0,0],{eltern:g});
  for(const s of [-1,1]){b.rohr([[s*.03,.18,-.12],[s*.09,.44,-.36],[s*.17,.74,-.62],[s*.205,.885,-.76],[s*.205,.90,-.86]],.021,h,{eltern:g});b.rohr([[s*.205,.898,-.80],[s*.205,.902,-.90]],.0245,b.mat('#5a3a22',{rau:.7}),{eltern:g})}b.rohr([[-.125,.60,-.50],[.125,.60,-.50]],.014,h,{eltern:g});
  // Schar: spitzes Blatt, dahinter gewölbtes Streichblech
  b.form([[-.02,0],[.30,0],[.05,.13],[-.10,.13]],.022,ei,[-.012,-.015,.02],[0,-Math.PI/2,0],{eltern:g,fase:.004});
  const P=[],I=[],N=14;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const u=i/N,v=j/N;P.push(-.02-.24*u*u*(.45+.55*v)-.03*u,.02+.30*v*(.75+.25*u),.24-.50*u-.10*v*(1-u))}for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j;I.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();const bl=ei.clone();bl.side=T.DoubleSide;b.netz(q,bl,null,null,g);
  const rad=new T.Group();rad.position.set(0,.19,.60);g.add(rad);b.netz(new T.TorusGeometry(.18,.014,10,40),dk,null,[0,Math.PI/2,0],rad);for(let i=0;i<6;i++)b.quader(.016,.35,.016,h,[0,0,0],[i*Math.PI/6,0,0],{eltern:rad});b.quader(.02,.30,.03,dk,[.04,.32,.60],null,{eltern:g});return g}
function pflugBild(b){W.himmelswelt(b,{art:'tag'});b.boden(b.stoff('erde',{meter:true,farbe:'#e8c39c'}),60);W.hecke(b,{pos:[-2,0,-7],l:12,h:1.1});for(const [x,q,h] of [[-3.2,-8,5],[-.9,-9,6],[1.6,-8.5,5]])W.baum(b,{pos:[x,0,q],art:'obst',hoehe:h,saat:x});b.aufheller(.3);const m=new Mensch({gesicht:0,alter:28,teile:['stiefel',{schnitt:'arbeitshose',farbe:'#6a604e'},{schnitt:'hemdkurz',farbe:'#7f98a8',rein:true},'hosentraeger']});b.add(m);const U=M.fleck(handHaut(m));
  const ry=-.95;m.rotation.y=ry;m.position.y=.09;const pf=pflug(b);pf.rotation.y=ry;const vor=V(Math.sin(ry),0,Math.cos(ry));pf.position.copy(vor).multiplyScalar(1.22).add(V(0,.05,0));
  // gepflügter Acker: Furchen längs der Fahrtrichtung
  const e=b.stoff('erde',{meter:true,farbe:'#e8c39c'});const ac=b.netz(new T.PlaneGeometry(9,4.2,1,1),e,[-1.4,.035,-.4],[-Math.PI/2,0,0]);ac.rotation.z=ry+Math.PI/2;ac.castShadow=false;const li=V(vor.z,0,-vor.x);for(let k=-5;k<6;k++){if(k===0)continue;const w=b.zylinder(.13,9,e,V(-1.4,.0,-.4).addScaledVector(li,k*.36).toArray(),null,{seg:16});w.quaternion.setFromUnitVectors(V(0,1,0),vor);w.scale.set(1,1,1)}
  for(let i=0;i<46;i++){const w=vor.clone().multiplyScalar(-1.5+3*z(i,3)).addScaledVector(li,(z(i,4)-.5)*3.4);b.netz(new T.IcosahedronGeometry(.03+.045*z(i,5),1),e,[w.x,.06,w.z],[i,i*2,0])}
  return t=>{m.stehen(t,{beugen:.16});const gr=pf.localToWorld(V(-.205,.90,-.85));m.hand('r',gr.clone().addScaledVector(vor,-.075).add(V(0,.035,0)),{finger:vor.clone().add(V(0,-.35,0)),flaeche:[0,-1,0]}).finger('r',.72,{dau:.55});
    const p=V(.17,1.17,.42);m.hand('l',p,{finger:[-.72,.55,.42],flaeche:[.10,.42,1],ellbogen:[.8,-1,-.4]}).finger('l',.13,{dau:.15});const c=m.handpunkt('l',.075,.016,-.012);U.uFc.value.copy(c);U.uFr.value=.010;U.uFh.value=.0028;U.uFrot.value=.18;U.uFa.value.copy(c);U.uFb.value.copy(c).add(V(.0004,0,0));U.uFpt.value=1;U.uFs.value=.0042;U.uFd.value=.55;U.uFsc.value.set('#3a3f52');U.uFn.value.copy(m.handpunkt('l',.075,.05,-.012)).sub(c).normalize();U.uGl.value=.10+.08*Math.sin(t*7);
    m.schau(c,.7);m.mimik({laecheln:.2,lid:m.blinzeln(t)});const e2=stufe(.42,.86,t);b.fokus(kf(e2,[[0,[-.35,.7,.4]],[1,c.toArray()]]),{blende:lerp(.35,1.0,e2)});b.kamera(kf(e2,[[0,[-.25,1.25,4.6]],[1,[c.x-.02,c.y+.06,c.z+.52]]]),kf(e2,[[0,[-.42,.62,.3]],[1,[c.x-.03,c.y-.05,c.z]]]),kf(e2,[[0,37],[1,33]]),{t})}}

// Ab dem Hochreißen sieht man von unten ins weite Hosenbein: dann die Haut am Oberschenkel nicht ausblenden, sonst klafft eine Lücke
class MenschHose extends Mensch{verdecke(fn){if(fn.length)this._deck=fn;return super.verdecke(fn)}hosenbein(auf){if(auf===!!this._auf)return;this._auf=auf;const D=this._deck,P=this.form.P;if(!auf){super.verdecke(D);return}const f=v=>P[v*3+1]>.80&&D.some(g=>g(v));f.key='hosenbein80'+D.map(g=>g.key||g.toString()).join('|');super.verdecke([f])}}
// ================= Einstieg: Ferse trifft den Span. vor=true: dieselbe Szene davor (negative Zeit), endet genau vor Bild 0
const TREFF=[-.074,.066,.118];
function hook(b,vor=false){const D=b.dauer;if(!vor)hookText(b,'Raus oder\neingemauert?',{y:.50,breite:.84,wort:'eingemauert',bis:1.05});flur(b);b.aufheller(.85);const m=new MenschHose(FRAU);b.add(m);m.rotation.y=Math.PI/2;const ts=.09;
  // eingesteckter Saum des Hemds soll nicht aus dem weiten Hosenbein schauen
  b.r.localClippingEnabled=true;const saum=new T.Plane(V(0,1,0),-.88);m.teile.oben.traverse(o=>{if(o.isMesh)for(const q of [].concat(o.material))q.clippingPlanes=[saum]});
  const ganz=b._span,stumpf=M.splitter(b,[-.034,.046,.113],[.052,-.005,.10],.0088,{saat:5,spitzen:11,hell:1.9,mass:14}),stueck=M.splitter(b,TREFF,[-.034,.045,.113],.0042,{saat:3,spitzen:9,hell:1.9,mass:14});
  const spaene=b.viele(16,new T.BoxGeometry(.006,.0011,.0016),b.mat('#e0ae6a'),(i,t)=>{const a=t-ts;if(a<0||a>1.2)return null;const v=[.5*(z(i,1)-.3),.35+.7*z(i,2),.6*(z(i,3)-.4)];const y=.05+v[1]*a-3.2*a*a;if(y<.001)return{p:[TREFF[0]+.03+v[0]*.3,.0015,TREFF[2]+v[2]*.3],r:[0,i,0]};return{p:[TREFF[0]+.03+v[0]*a,y,TREFF[2]+v[2]*a],r:[a*9+i,a*7,i]}});
  if(!vor)b.staubwolke([-.03,.03,.12],{start:ts,groesse:.05,n:7,farbe:'#d9c09a',dauer:.8});
  return t0=>{const t=vor?t0-D:t0;m.hosenbein(!vor&&t>.72);const tr=stufe(ts,ts+.03,t),re=stufe(ts+.05,ts+.42,t),dr=clamp(t/ts),zi=.0035*Math.sin(t*46)*Math.exp(-Math.max(0,t-ts)*2.2)*tr,
      // Schreckreflex: Fuß hochreißen, Gewicht auf das linke Bein zurück; f = Fahrt von der ganzen Frau zur Ferse
      ho=stufe(ts+.12,ts+.55,t)+.3*stufe(ts+.55,2,t),gw=stufe(ts+.10,ts+.75,t),f=vor?0:stufe(.72,1.22,t);
    // Höhe und Neigung der Ferse: Schwung -> Kontakt -> Druck -> zurückzucken
    const an=clamp(-t/.9),h=TREFF[1]-.013-.004*dr*(1-re)+.12*an**1.3+.022*re+.050*ho+zi,a=lerp(.33,.14,stufe(0,1,an))+.05*dr-.03*re+zi*4,fx=TREFF[0]+.010-.40*an**1.1-.030*re-.07*ho;
    m.position.set(fx-.12-.10*(1-an)-.06*gw,.0,.045-.05*gw);m.stehen(t,{beugen:.34+.10*tr+.14*gw,tief:.09+.06*gw});const L=V(-.62+.10*0,.0,-.055),lx=vor?L:L;
    m.fuss('l',V(Math.max(lx.x,m.position.x-.46),0,lx.z),{spitze:.55*(1-gw),abrollen:'ballen'});
    const c=Math.cos(a),q=Math.sin(a),hz=m._r('fu_r').y+m.sohle;fussFrei(m,'r',V(fx+c*.042-q*hz,h+q*.042+c*hz,TREFF[2]+.004),V(c,q,-.05),V(q,-c,0),V(.9,.55,.12));spreize(m,lerp(.25,1,1-an)*(1-.35*re));
    ganz.visible=t<ts+.02;stumpf.visible=stueck.visible=!ganz.visible;if(!ganz.visible){const f=m.k.fu_r,w=f.getWorldQuaternion(new T.Quaternion()),p=sohlenPunkt(m,'r',FERSE[0],FERSE[1],-.009);stueck.position.copy(p);stueck.quaternion.setFromUnitVectors(V(0,1,0),V(.62,-.75,-.15).normalize());stueck.scale.set(.62,.36,.62)}
    // Arme fahren beim Stich hoch, Gesicht zeigt den Schreck
    const ar=stufe(ts+.10,ts+.36,t),au=clamp(t/2);for(const [n,s] of [['l',1],['r',-1]])m.hand(n,V(...m._p(s*lerp(.30,.40,ar),lerp(.92,1.12,ar)+.02*Math.sin(t*7+s)*ar,lerp(.16+s*.10*(1-an),.42-s*.05,ar)).toArray()),{finger:m._r_(-s*.15*ar,lerp(-1,.35,ar),lerp(.35,1,ar)),flaeche:m._r_(-s,-.55*ar,-.1),ellbogen:m._r_(s,-.8,-.5)}).finger(n,lerp(.3,.10,ar),{spreiz:.5*ar});void au;
    m.schau(t<ts+.12?V(1.2,.35,.75):V(fx+.05,h+.1,.35),.62);m.mimikFolge(Math.max(0,t),[[0,'neutral',1],[ts+.02,'schock',1.15,.10],[ts+.62,'schmerz',1.1,.15]]);
    spaene.setze(t);const k=stufe(ts,D||1,t),kv=vor?0:k;b.fokus([TREFF[0]+.03,.09,TREFF[2]],{blende:lerp(.06,.28,f)});const sh=t>ts&&t<ts+.3?.0025*(1-(t-ts)/.3):0;
    const u=vor?0:.10*clamp(t/D)+.90*stufe(1.0,D+.1,t),se=an**.8,mi=(p,q)=>p.map((v,i)=>lerp(v,q[i],f)),fr=.05*clamp((t+1)/2);b.kamera(mi([FROSCH[0]-fr,FROSCH[1],FROSCH[2]-fr],[lerp(.260,.130,u),lerp(.070,.055,u),lerp(.590,.440,u)]),[lerp(FROSCH[3],fx+lerp(.065,.050,u),f),lerp(FROSCH[4],h+lerp(-.012,-.004,u),1-(1-f)**1.9),lerp(FROSCH[5],.105,f)],lerp(FROSCH[6],lerp(40,34,u),f),{t,wackeln:.003,schuettel:sh})}}
const FERSE=[-.15,0],FROSCH=[.92,.16,.98,-.12,.66,.06,64];   // Ort, Ziel, Öffnungswinkel der tiefen Kamera
// Zehen spreizen und strecken, soweit das Skelett Zehen kennt
function spreize(m,w){const z0=m.k.ze_r;if(z0){z0.rotation.x=-.40*w;z0.scale.x=1+.30*w}for(const n in m.k){const q=/^zeh?(\d)\w*_r$/.exec(n);if(q)m.k[n].rotation.y=(+q[1]-3)*-.16*w}z0?.updateMatrixWorld(true)}
