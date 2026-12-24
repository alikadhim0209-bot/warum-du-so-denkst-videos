// 22 Splitter: von der Diele bis zur vergessenen Kugel
import {T,V,kf,lerp,clamp,stufe,raus,feder,zufall as z} from 'fakten3d';
import {Mensch} from 'mensch';
import {netz,smin,smax,kugel,ellipsoid,kapsel,faerben} from 'sdf';
import * as W from 'welt';
import * as M from './mikro.js';

// ================= Figuren
const FRAU={gesicht:55,haar:'langpony',barfuss:true,teile:[{schnitt:'shorts',farbe:'#3f6a86'},{schnitt:'hemdkurz',farbe:'#e9b33c',muster:'streifen',farbe2:'#f6e3b4',rein:true}]};
const BAUER={gesicht:32,teile:['schnuerstiefel',{schnitt:'hemdkurz',farbe:'#8c5a48',muster:'vichy',farbe2:'#eadfcf'},{schnitt:'latzhose',farbe:'#4d5f74'}]};
const handHaut=m=>['haut','hand_l','hand_r'].map(n=>m.teile[n]?.material).filter(Boolean);
// Fuß frei in den Raum legen: Knöchel, Zehenrichtung, Sohlenrichtung, Knierichtung (Weltmaß)
function fussFrei(m,n,knoechel,zehen,sohle,knie){m._glied('os_'+n,'us_'+n,'fu_'+n,knoechel,knie);m._drallVerteilen('os_'+n,'us_'+n);const zz=zehen.clone().normalize(),y=sohle.clone().negate();y.addScaledVector(zz,-y.dot(zz)).normalize();const x=y.clone().cross(zz);m._welt(m.k['fu_'+n],new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,zz)));m.k['ze_'+n].quaternion.identity();m.k['ze_'+n].updateMatrixWorld(true)}
// Punkt auf der Fußsohle: laengs 0 = unter dem Knöchel, 1 = Zehenansatz; quer + = Figur links
const sohlenPunkt=(m,n,laengs,quer=0,ab=0)=>{const f=m._r('fu_'+n),q=m._r('ze_'+n);return m.k['fu_'+n].localToWorld(V(quer,-m.sohle-f.y-ab,(q.z-f.z)*laengs))};

// ================= Alter Flur mit echten Dielen
function flur(b,{span=true}={}){const holz=b.stoff('altholz',{meter:true,farbe:'#e2b98a',rau:.62}),dunkel=b.mat('#1c120c',{rau:1});b.quader(9,.02,5,dunkel,[0,-.05,0]);
  for(let i=0;i<22;i++){const zz=-1.62+i*.166;let x=-4.4-z(i)*1.6;for(let k=0;k<4;k++){const l=2.2+z(i*7+k)*1.1;const d=b.quader(l-.006,.04,.160,holz,[x+l/2,-.02+(z(i,k+3)-.5)*.005,zz],[(z(i,k+7)-.5)*.018,0,(z(i,k+9)-.5)*.002],{r:.005});d.castShadow=false;x+=l;for(const s of [-.045,.045])b.zylinder(.0035,.003,b.mat('#3a332c',{metall:.7,rau:.5}),[x-l+.05,.0015,zz+s])}}
  const hw=-1.62;const wand=b.stoff('putz',{meter:true,farbe:'#dfe5d6'});b.quader(9,2.8,.08,wand,[0,1.4,hw-.04]);b.quader(9,.95,.03,b.mat('#7f9a8c',{rau:.55}),[0,.5,hw+.012]);b.quader(9,.14,.05,b.mat('#6d8779',{rau:.5}),[0,.07,hw+.03]);b.quader(9,.04,.06,b.mat('#6d8779',{rau:.5}),[0,.99,hw+.03]);for(let i=-9;i<10;i++)b.quader(.014,.82,.012,b.mat('#6d8779',{rau:.5}),[i*.42+.1,.56,hw+.03]);
  W.kommode(b,{pos:[-1.55,0,hw+.27],b:.9,h:.82});W.vase(b,{pos:[-1.75,.82,hw+.27],h:.24,farbe:'#3f7f8f',blumen:['#e88a3a','#f2d15a','#e9e2cf']});W.bilderrahmen(b,{pos:[-1.5,1.55,hw+.01],b:.5,h:.62});W.bilderrahmen(b,{pos:[.95,1.6,hw+.01],b:.36,h:.46});W.zimmertuer?.(b,{pos:[2.5,0,hw+.02]});W.topfpflanze(b,{pos:[1.35,0,hw+.36],s:1.15,art:'monstera'});
  b.quader(.08,2.8,5,wand,[-4.4,1.4,0]);b.quader(.03,.95,5,b.mat('#7f9a8c',{rau:.55}),[-4.34,.5,0]);const th=b.stoff('nussbaum',{meter:true});b.quader(.05,2.05,.88,th,[-4.32,1.02,-.15]);b.quader(.07,2.15,.10,b.mat('#efe8d8'),[-4.31,1.07,-.64]);b.quader(.07,2.15,.10,b.mat('#efe8d8'),[-4.31,1.07,.34]);
  b.umgebung('wohnung');b.hintergrund('#d9cfba');
  // Fensterkreuz wirft Lichtfelder auf den Boden
  const so=[-3.4,2.7,2.6];b.licht({sonne:so,farbe:'#ffd9a2',staerke:4.6,umgebung:.62,weite:1.9,ziel:[.1,.2,-.2],weich:3,kante:.55,kantenfarbe:'#ffe9c8'});const g=new T.Group();g.position.set(so[0]*.86+.1,so[1]*.86+.2,so[2]*.86-.2);g.lookAt(.1,.2,-.2);b.add(g);const r=b.mat('#fff');for(const x of [-1.5,-.5,.5,1.5])b.quader(.10,4,.03,r,[x,0,0],null,{eltern:g});for(const y of [-1.4,-.45,.5,1.45])b.quader(4,.10,.03,r,[0,y,0],null,{eltern:g});
  b.staub({mitte:[0,.6,0]});
  if(span){const s=M.splitter(b,[-.060,.036,.115],[.045,-.004,.10],.0052,{saat:3,spitzen:9});for(let i=0;i<6;i++){const l=.018+.03*z(i,3),x=-.03+.028*i,zz=.075+.05*z(i,5);M.splitter(b,[x-l,.004+.012*z(i,6),zz],[x+l*.4,-.004,zz+.004],.0017,{saat:i+7,seg:24,n:26,spitzen:6})}
    // ausgefaserte Kerbe in der Diele
    const kerbe=b.netz(faerben(netz((x,y,zz)=>smax(ellipsoid(x,y,zz,[.02,.001,.105],[.10,.0035,.016]),-y-.02,.004)+.0012*Math.sin(zz*900+Math.sin(x*60)*2),[[-.1,-.01,.08],[.14,.01,.13]],.0022),()=>[.055,.024,.010]),b.mat('#ffffff',{vertexColors:true,rau:.9}));kerbe.castShadow=false;return s}}
// Pinzette, Spitze im Ursprung, Griff nach +y
function pinzette(b){const g=new T.Group(),me=b.mat('#d5dbe0',{metall:1,rau:.24});for(const s of [-1,1]){const p=[];for(let i=0;i<=20;i++){const u=i/20;p.push(V(s*(.0006+.0075*Math.sin(Math.min(1,u*1.25)*Math.PI*.5)*(u<.8?1:1-(u-.8)*4.6)),u*.105,0))}const c=new T.CatmullRomCurve3(p),q=new T.TubeGeometry(c,40,.0011,8);const P=q.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i);P.setZ(i,P.getZ(i)*lerp(1.0,5.2,stufe(0,.035,y)));P.setX(i,P.getX(i)+Math.sign(P.getX(i)-s*.004)*.0002)}q.computeVertexNormals();b.netz(q,me,null,null,g)}b.quader(.004,.012,.009,me,[0,.103,0],null,{eltern:g,r:.001});g.userData.zu=u=>{g.scale.x=lerp(1,.45,u)};b.add(g);return g}

// ================= Gewebe im Schnitt
const TIP=[-.42,-1.05,0],END=[.52,2.30,.02],ROSE='#c98088';
function tiefe(b,{fasern=420,holz=true,zellReihen=4,oeffnung=()=>0,nebel=.13,ziel=[0,0,0],weite=3,aderU=true,frei=.40,vorn=null,tip=TIP,end=END,saat=0}={}){b.umgebung('studio');b.hintergrund(ROSE);M.hinter(b);b.s.fog=new T.FogExp2(ROSE,nebel);b.licht({sonne:[2.6,4.2,3.6],weite,ziel,farbe:'#fff1de',staerke:3.1,kante:.85,kantenfarbe:'#a9e2ff',umgebung:.55});
  const o={};o.punkt=b.punkt([-1.6,-.6,-1.6],'#ffb27a',14,6);b.punkt([1.8,.6,-1.8],'#ff9fc0',10,6);const A=V(...tip),D=V(...end).sub(A),achse=y=>tip[0]+D.x*(y-tip[1])/D.y;
  if(holz)o.holz=M.splitter(b,tip,end,.27,{saat:2});
  const fr0=M.freiUm(tip,end,frei),frei1=vorn===null?fr0:p=>{fr0(p);const w=1-stufe(1.1,1.7,Math.abs(p.x));p.z=lerp(p.z,Math.min(p.z,vorn-.5*Math.abs(p.z)),w)},L=M.geflecht(fasern,[-2.7,2.7,-2.7,1.35,-2.9,.42],{frei:frei1,saat,r:[.008,.034]});L.push(...M.geflecht(Math.round(fasern*.12),[-2.6,2.6,-2.6,1.2,-1.8,-.35],{frei:frei1,saat:saat+5,r:[.045,.07],laenge:4,neig:.2}));o.fasern=b.netz(M.buendel(L),M.faserMat());
  if(aderU){o.ader=M.ader(b,[[-3.4,-2.05,-.9],[-1.2,-1.72,-.35],[.9,-1.9,-.25],[3.4,-1.55,-1]],.42);}
  o.haut=M.oberhaut(b,{x0:-3,x1:3,reihen:zellReihen,N:6,w:.30,y0:1.18,papille:.16,tiefe:.30,z0:.12,mat:M.zellMat({farbe:'#ffffff',tief:'#f0a898',rand:'#fff1e2',kern:'#9c4a78',kerne:[[0,-.05,.25,.36]],wob:.05,korn:.35,randS:.42,glanz:.42,innen:.13,kernHoehe:[1.9,2.15]}),
    oeffnung:(p,t)=>{const dz=Math.abs(p[2]-.02),r=.30+.34*oeffnung(t),x0=achse(p[1]),d=p[0]-x0;if(dz<.55&&Math.abs(d)<r+.55){const w=1-stufe(.25,.55,dz),k=Math.sign(d||1),n=k*(r+.02+(Math.abs(d))*(.55/(r+.55)));p=[lerp(p[0],x0+n,w),p[1]+.05*w,p[2]]}return p}});
  o.t=t=>{M.UT.value=t;o.ader?.setze(t);o.haut.setze(t)};o.achse=achse;b.staub?.({mitte:[0,0,.6],weite:2});b.fokus(null,{blende:1.1});return o}
const ABWEHR={farbe:'#e3f4f8',tief:'#7cc3dc',rand:'#f4feff',kern:'#5b3fae',arme:.42,wob:.13,korn:.55,randS:.9};
const FRESS={farbe:'#c4efe2',tief:'#4fb8a4',rand:'#f2fff9',kern:'#7a3f9c',wob:0,korn:.32,randS:.95,glanz:.24};

// ================= Zeitreise-Hände
function handBild(b,m,U,{y=1.02}={}){const cx=m.position.x;const u=(t,dy=0)=>{m.stehen(t,{beugen:.08});const p=m._p(.36,y+dy,.36);m.hand('l',p,{finger:m._r_(-.72,.55,.42),flaeche:m._r_(.10,.42,1),ellbogen:m._r_(.9,-1,-.2)}).finger('l',.13,{dau:.15});const c=m.handpunkt('l',.075,.016,-.012);U.uFc.value.copy(c);U.uFr.value=.010;U.uFh.value=.0045;U.uFrot.value=.18;U.uFa.value.copy(c);U.uFb.value.copy(c).add(V(.0004,0,0));U.uFpt.value=1;U.uFs.value=.0042;U.uFd.value=.55;U.uFsc.value.set('#3a3f52');U.uFn.value.copy(m.handpunkt('l',.075,.05,-.012)).sub(c).normalize();return c};return u}

export default{stimmung:'neugier',szenen:[
{name:'Dielen',ab:{satz:0},bau(b){flur(b);b.aufheller(1.0);const m=new Mensch(FRAU);b.add(m);
  return t=>{const D=b.dauer,ph=lerp(-2.09,.0,Math.pow(t/D,.95)),x=ph*1.24;m.position.set(x-.33,0,.0);m.rotation.y=Math.PI/2;m.gehen(ph+1.53);m.mimik({laecheln:.4,lid:m.blinzeln(t)});const u=stufe(1.15,D,t);b.fokus(kf(t,[[0,[x-.12,.06,.0]],[1.1,[x-.12,.05,.0]],[1.5,[-.02,.03,.11]]]),{blende:.8});
    b.kamera([lerp(x+.52,.40,u),lerp(.085,.075,u),lerp(.24,.30,u)],[lerp(x-.42,-.12,u),lerp(.075,.038,u),lerp(-.02,.05,u)],lerp(46,38,u),{t,wackeln:.014})}}},
{name:'Zack',ab:{satz:0,wort:'zack'},bau(b){flur(b,{span:false});const m=new Mensch(FRAU);b.add(m);m.rotation.y=.25;m.position.set(0,0,.1);
  return t=>{m.gestik('fuss_stossen',Math.min(t+.18,1.95),{seite:'r'});const s=Math.exp(-t*7);b.fahrt('zoomcrash',t,{ziel:[0,.80,.1],abstand:4.8,abstandNach:3.6,hoehe:.05,winkel:.12+t*.09,dauer:.5,fov:34,schuettel:.02*s})}}},
{name:'Pinzette',ab:{satz:1},bau(b){return treppe(b,(o,t)=>{const {spot}=o;const r=stufe(.55,.72,t);b.fokus(spot,{blende:1.2});b.kamera([spot.x-.02-.03*t,spot.y+.11,spot.z+.47-.03*t],[spot.x-.035,spot.y-.040,spot.z],33,{t,wackeln:.008})})}},
{name:'Schafft er das',ab:{satz:2},bau(b){return treppe(b,(o,t)=>{const k=o.kopf;b.fokus(k,{blende:.9});const e=raus(t/b.dauer);b.kamera([k.x+lerp(.30,.12,e),k.y+.02,k.z+lerp(1.55,1.2,e)],[k.x-.01,k.y-.20,k.z],33,{t})},2)}},
{name:'Winzig',ab:{satz:3},bau(b){return rolltreppe(b,0)}},
{name:'Rolltreppe',ab:{satz:4},bau(b){return rolltreppe(b,1)}},
{name:'Sturz',ab:{satz:5},bau(b){const o=tiefe(b);return t=>{o.t(t);const u=raus(clamp(t/.95)),s=Math.exp(-Math.max(0,t-.72)*7)*stufe(.6,.74,t);b.fokus(o.holz,{blende:.6});b.kamera(kf(u,[[0,[1.5,3.6,3.4]],[.45,[1.2,1.9,4.0]],[1,[-.65,-.55,3.3]]]),kf(u,[[0,[.5,2.2,0]],[.45,[.35,1.0,0]],[1,[-.12,-.62,0]]]),lerp(48,40,u),{t,schuettel:.03*s,roll:.10*(1-u)})}}},
{name:'Abwehrzellen',ab:{satz:5,wort:'rücken'},bau(b){const o=tiefe(b,{fasern:230,ziel:[0,-.8,.2],saat:3});const n=24,ax=V(...TIP),ad=V(...END).sub(ax).normalize();
  const weg=(i,t)=>{const s=clamp((t*.62+z(i,2)*1.15-.18)*(.8+.4*z(i,3))),u=.12+.76*z(i,4),a=o.ader.kurve.getPointAt(u).add(V((z(i,6)-.5)*.1,.36,.22+.15*z(i,7))),q=ax.clone().addScaledVector(ad,.15+1.7*z(i,5)),w=(i*2.4)%3.6-1.8,e=q.add(V(Math.sin(w)*.50,.0,Math.cos(w)*.50+.06)),m=a.clone().lerp(e,.5).add(V((z(i,8)-.5)*.5,.1,.45*z(i,9)));const p=a.multiplyScalar((1-s)**2).addScaledVector(m,2*s*(1-s)).addScaledVector(e,s*s);return[p,s]};
  let P=[],Pt=-1;const fern=M.abstand(TIP,END,.27),alle=t=>{if(Pt===t)return P;Pt=t;return P=M.entzerren(Array.from({length:n},(_,i)=>{const [p,s]=weg(i,t);return{p,s,r:.165+.05*z(i,1),fest:s<.04}}),fern)};
  const c=M.zellen(b,n,M.zellMat(ABWEHR),(i,t)=>{const {p,s}=alle(t)[i],g=.165+.05*z(i,1),k=stufe(0,.16,s),w=.10*Math.sin(t*6+i);return{p:p.toArray(),s:[g*lerp(.45,1,k)*(1-w),g*lerp(1.5,1,k)*(1+w),g],r:[z(i,10)*.8,z(i,11)*6+t*.4,z(i,12)*.8]}});
  return t=>{o.t(t+1.2);c.setze(t);const u=t/b.dauer;b.fokus([-.1,-.9,.45],{blende:.9});b.kamera([lerp(1.3,.45,u),lerp(-1.75,-1.15,u),lerp(3.9,3.8,u)],[lerp(.05,-.12,u),lerp(-1.72,-1.36,u),0],42,{t,wackeln:.008,roll:lerp(-.06,.02,u)})}}},
{name:'Rot und dick',ab:{satz:5,wort:'und'},bau(b){return treppe(b,(o,t)=>{const {spot}=o;b.fokus(spot,{blende:1.1});b.kamera([spot.x+.10-.03*t,spot.y+.12,spot.z+.42-.05*t],[spot.x-.02,spot.y-.036,spot.z],33,{t,wackeln:.006})},1)}},
{name:'Eiter',ab:{satz:6},bau(b){const t1=b.zeit(6,'Eiter'),t2=b.zeit(6,'raus'),auf=t=>stufe(t1-.35,t1+.45,t)*(1-.25*stufe(t2+.2,t2+.7,t));const o=tiefe(b,{oeffnung:auf,frei:.62,saat:6,ziel:[0,.6,0]});const d=o.holz.userData.d,p0=o.holz.userData.p0;
  const saft=b.netz(new T.BufferGeometry(),M.saftMat({farbe:'#fff4c4',deck:.52}));saft.renderOrder=4;saft.castShadow=false;const sm=saft.material.userData.u;sm.uW.value=0;sm.uTief.value.set('#ffe79a');sm.uKern.value.set('#fffdf0');
  const c=M.zellen(b,16,M.zellMat(ABWEHR),(i,t)=>{const y=-1.2+2.3*z(i,4),s=i%2?1:-1,x=o.achse(y)+s*(.72+.5*z(i,5));return{p:[x+s*.12*auf(t),y+.05*Math.sin(t*2+i),.25*(z(i,6)-.2)],s:.19+.05*z(i,7),r:[i,t*.3,i*2]}});
  return t=>{const raw=Math.max(0,t-t1),wegS=2.6*stufe(t1-.15,t2+.45,t)**1.25*1.75+.10*stufe(0,t1,t)*Math.sin(t*16)*.12;o.t(t);c.setze(t);o.holz.position.copy(p0).addScaledVector(d,wegS);
    const pr=stufe(0,t1,t)*(1-.45*stufe(t2,t2+.6,t))+.05*Math.sin(t*9);const mit=lerp(.55,1.45,stufe(0,t1+.2,t)),lh=lerp(.8,1.75,stufe(0,t1+.3,t));const ku=stufe(t1+.1,t2,t),yo=lerp(.35,2.12,stufe(.1,t1+.35,t)),yu=lerp(-.85,-1.15,pr);
    const bl=Array.from({length:14},(_,i)=>{const y=lerp(yu+.1,yo-.15,(z(i,4)+t*.22)%1),w=z(i,3)*6.28;return[o.achse(y)+Math.cos(w)*(.30+.10*pr),y,Math.sin(w)*.28+.04,.07+.08*z(i,6)]}),a=[o.achse(yu),yu,.02],e=[o.achse(yo),yo,.02];
    const f=(x,y,q)=>{const m=clamp((y-yu)/(yo-yu)),ha=.5+.5*Math.cos(clamp((y-1.05)/.35,-1,1)*3.1416);let v=kapsel(x,y,q,a,e,.17+.10*pr,.15+.08*pr)-.15*pr*Math.sin(m*3.1416)*(1-.6*ha);for(const k of bl)v=smin(v,kugel(x,y,q,k,k[3]*.8),.30);if(ku>.01)v=smin(v,ellipsoid(x,y,q,[o.achse(2.2)+.05,2.16+.03*ku,.05],[.08+.36*ku,.03+.19*ku,.08+.34*ku]),.30);return v+.012*Math.sin(x*7+t*3)*Math.sin(y*6-t*2.2)*Math.sin(q*8+t)};
    saft.geometry.dispose();saft.geometry=netz(f,[[-1.35,-1.6,-.8],[1.45,2.6,.85]],.058);for(let i=0;i<8;i++){const k=bl[i];sm.uK.value[i].set(k[0]*.92,k[1],k[2]*.5,.045+.03*z(i,8))}
    const u=stufe(.1,t2+.2,t);b.fokus(null,{blende:.7});b.kamera([lerp(-.9,.9,u),lerp(-.2,2.75,u),lerp(4.5,6.2,u)],[lerp(-.05,.5,u),lerp(-.75,1.55,u),0],40,{t,schuettel:.008*pr*(1-u)})}}},
{name:'Steckt noch',ab:{satz:7},bau(b){const o=tiefe(b,{saat:9});const c=M.zellen(b,22,M.zellMat(ABWEHR),(i,t)=>{const y=-1.3+2.4*z(i,4),w=z(i,3)*4.4-2.2,r=.50+.55*z(i,5);return{p:[o.achse(y)+Math.sin(w)*r,y+.06*Math.sin(t*2+i),Math.cos(w)*r],s:.15+.06*z(i,7),r:[i,t*.3+i,0]}});
  return t=>{o.t(t);c.setze(t);const u=raus(t/b.dauer);b.kamera([lerp(1.7,.5,u),lerp(1.4,-.3,u),lerp(5.6,3.8,u)],[lerp(.15,-.2,u),lerp(.1,-.95,u),0],40,{t})}}},
{name:'Zu groß',ab:{satz:8},bau(b){return fresszelle(b)}},
{name:'Einmauern',ab:{satz:9},bau(b){return kapselBau(b)}},
{name:'Kinderhand',ab:{satz:10},bau(b){W.wiese(b,{zeit:'mild'});return zeitHand(b,{gesicht:4,alter:9,teile:['schnuerstiefel',{schnitt:'shorts',farbe:'#6b5a45'},{schnitt:'hemdkurz',farbe:'#d9d2bd'},'hosentraeger']},0)}},
{name:'Junge Hand',ab:{satz:10,wort:'fünf'},bau(b){W.wiese(b,{zeit:'tag'});return zeitHand(b,{gesicht:0,alter:28,teile:['stiefel',{schnitt:'arbeitshose',farbe:'#5a5446'},{schnitt:'hemdkurz',farbe:'#7f98a8'},'hosentraeger']},1)}},
{name:'Alte Hand',ab:{satz:10,wort:'Jahre'},bau(b){W.wiese(b,{zeit:'abend'});return zeitHand(b,BAUER,2)}},
{name:'Kugel',ab:{satz:10,wort:'eine'},bau(b){return roentgen(b)}},
{name:'Schale',ab:{satz:11},bau(b){return praxis(b,0)}},
{name:'Vergessen',ab:{satz:11,wort:'hatte'},bau(b){return praxis(b,1)}}
],ton:[
{sfx:'schritt',ab:0,vol:.6,versatz:.22},{sfx:'schritt',ab:0,vol:.6,versatz:.86},{sfx:'holz',ab:0,vol:.3,versatz:.95},{sfx:'schritt',ab:0,vol:.65,versatz:1.5},
{sfx:'schnitt',ab:{satz:0,wort:'zack'},vol:.6,versatz:-.05},{sfx:'wumms',ab:{satz:0,wort:'zack'},vol:.4},
{sfx:'metall',ab:{satz:1,wort:'nicht'},vol:.35,versatz:-.08},{sfx:'klick',ab:{satz:1,wort:'nicht'},vol:.5,versatz:-.05},
{sfx:'whoosh',ab:{satz:3},vol:.45,versatz:-.1},{sfx:'plopp',ab:{satz:4,wort:'draußen'},vol:.5},
{sfx:'whoosh',ab:{satz:5},vol:.6,versatz:-.05},{sfx:'grollen',ab:{satz:5,wort:'tiefer'},vol:.5,versatz:.2},{sfx:'blubb',ab:{satz:5,wort:'Abwehr'},vol:.5,versatz:-.2},{sfx:'blubb',ab:{satz:5,wort:'Abwehr'},vol:.4,versatz:.45},
{sfx:'herz',ab:{satz:5,wort:'Stelle'},vol:.65},{sfx:'blubb',ab:{satz:6},vol:.4},{sfx:'plopp',ab:{satz:6,wort:'raus'},vol:.65,versatz:-.1},
{sfx:'spannung',ab:{satz:7},vol:.35},{sfx:'boing',ab:{satz:8,wort:'den'},vol:.4},{sfx:'whoosh',ab:{satz:9},vol:.4,versatz:-.05},{sfx:'klack',ab:{satz:9,wort:'Körper'},vol:.4},{sfx:'wumms',ab:{satz:9,wort:'einmauern'},vol:.55,versatz:.25},
...[0,.55,1.05,1.45,1.8,2.1,2.35,2.55].map(v=>({sfx:'tick',ab:{satz:10},vol:.4,versatz:v})),{sfx:'zisch',ab:{satz:10,wort:'eine'},vol:.35},{sfx:'ding',ab:{satz:10,wort:'Kugel'},vol:.45},
{sfx:'metall',ab:{satz:11},vol:.35},{sfx:'richtig',ab:{satz:11,wort:'vergessen'},vol:.35,versatz:.1}]};

// ================= Treppe: Fuß auf dem Knie. art 0 Pinzette, 1 rot und dick, 2 fragender Blick
function treppe(b,kam,art=0){W.treppenhaus(b,{licht:{ziel:[.98,.7,.4],weite:1.5}});b.aufheller(.55);const m=new Mensch(FRAU);b.add(m);m.position.set(.98,0,.12);const U=M.fleck(handHaut(m)),pz=pinzette(b);
  return t=>{const atm=Math.sin(t*1.9)*.004;m.sitzen(t,.516,{beugen:art===2?.30:.56});m.fuss('l',m._p(.15,0,.66));
    const zuck=art===1?.018*Math.exp(-Math.max(0,t-1.32)*6)*stufe(1.28,1.34,t):0;const kn=m._p(.10,.745+atm+zuck,.50);fussFrei(m,'r',kn,m._r_(.95,.34,.02),m._r_(.16,.10,1),m._r_(-1,.35,.75));
    const spot=sohlenPunkt(m,'r',.80,-.004),laengs=V(0,0,1).applyQuaternion(m.k.fu_r.getWorldQuaternion(new T.Quaternion())),quer=V(1,0,0).applyQuaternion(m.k.fu_r.getWorldQuaternion(new T.Quaternion())),nrm=V(0,-1,0).applyQuaternion(m.k.fu_r.getWorldQuaternion(new T.Quaternion()));
    const sw=art===1?stufe(.1,1.0,t):0,puls=1+.07*Math.sin(t*7.5)*sw;U.uFc.value.copy(spot);U.uFr.value=.017;U.uFh.value=.0115*sw*puls;U.uFrot.value=art===1?.95*sw*puls:.25;U.uFd.value=.9;U.uFs.value=.0011;U.uFn.value.copy(nrm);U.uFa.value.copy(spot).addScaledVector(laengs,-.009).addScaledVector(quer,-.0045);U.uFb.value.copy(spot).addScaledVector(laengs,.009).addScaledVector(quer,.0045);
    // linke Hand hält den Vorfuß von hinten
    const halt=spot.clone().addScaledVector(nrm,-.075).addScaledVector(laengs,.055).addScaledVector(quer,.02);m.hand('l',halt.clone().add(V(.055,.055,-.03)),{finger:[-.75,-.65,.15],flaeche:[-.35,.25,1],ellbogen:[1,-.3,-.4]}).finger('l',.34,{dau:.25});
    if(art===0){const r=stufe(.52,.66,t),za=stufe(.0,.3,t)*(1-r),zieh=.004*stufe(.3,.52,t)*(1-r);const sp=spot.clone().addScaledVector(nrm,.0006+zieh+.030*r).addScaledVector(laengs,-.009-.045*r).addScaledVector(quer,-.004-.02*r);const ri=V(-.70,.55,.30).normalize();pz.position.copy(sp);pz.quaternion.setFromUnitVectors(V(0,1,0),ri);pz.rotateY(.5);pz.userData.zu(za);
      const g=sp.clone().addScaledVector(ri,.058);greif(m,g,ri)}
    else if(art===1){pz.visible=false;const an=stufe(.85,1.28,t)*(1-stufe(1.34,1.5,t)),zi=spot.clone().addScaledVector(nrm,.024+.06*(1-an)).addScaledVector(laengs,-.027).addScaledVector(quer,.004);zeigeAuf(m,zi,V(-.62,-.50,-.60).normalize(),'l');m.hand('r',spot.clone().add(V(-.20,.05,.03)),{finger:[.6,-.75,-.1],flaeche:[.3,-.2,-1],ellbogen:[-1,-.3,-.2]}).finger('r',.4)}
    else{pz.position.copy(m._p(-.30,.60,.40));pz.quaternion.setFromUnitVectors(V(0,1,0),V(-.2,.3,-1).normalize());m.hand('r',m._p(-.27,.655,.30),{finger:m._r_(.1,-.15,1),flaeche:m._r_(.2,-1,0)}).finger('r',.45)}
    const blick=spot.clone();if(art===2)blick.lerp(V(1.25,1.45,2.2),stufe(.55,.85,t));m.schau(blick,art===2?.75:.8);if(art===0)m.mimik('konzentriert',1,{t});else if(art===1)m.mimik(t>1.3?'schmerz':'besorgt',1,{t});else{m.mimikFolge(t,[[0,'genervt',.7],[.45,'skeptisch',1,.3]]);}
    const kopf=m.kopf.getWorldPosition(V());kam({m,spot,nrm,kopf},t)}}
// Daumen und Zeigefinger um Punkt g schließen, Griff läuft nach ri aus
function greif(m,g,ri){const f=ri.clone().negate().add(V(.35,.15,-.5)).normalize(),fl=V(.55,-.2,-.6);let w=g.clone().addScaledVector(ri,.09);for(let i=0;i<4;i++){m.hand('r',w,{finger:f,flaeche:fl,ellbogen:[-1,-.5,.1]}).finger('r',.62,{zei:.42,dau:.42,mit:.55});const a=spitze(m,'zei'),d=spitze(m,'dau'),c=a.add(d).multiplyScalar(.5);w.add(g.clone().sub(c))}}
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
  else if(i===1){const e=b.stoff('erde',{meter:true,farbe:'#e6b98c'});for(let k=0;k<9;k++){const q=b.zylinder(.26,9,e,[-1.6+k*.52,-.06,-5.2],[Math.PI/2,0,0],{seg:18});q.scale.set(1,1,.8)}const h=b.stoff('holz',{meter:true,farbe:'#a97b4e'});for(const s of [0,.44])b.rohr([[.42+s,1.16,-.55],[.46+s,1.10,-.72],[.52+s*.8,.82,-1.05],[.66+s*.3,.35,-1.6]],.024,h);b.rohr([[.50,.86,-1.0],[.92,.86,-1.0]],.016,h);b.quader(.09,.09,1.6,h,[.70,.36,-2.1])}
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
  const sch=new T.Group();b.add(sch);const st=b.mat('#cfd6da',{metall:1,rau:.22});b.dreh([[0,0],[.055,0],[.078,.012],[.088,.034],[.092,.035],[.081,.010],[.056,-.004],[0,-.004]],st,null,null,{eltern:sch});st.side=T.DoubleSide;const ku=b.kugel(.0095,b.stoff('rost',{meter:.12}),null,sch);
  const ti=teil?.62:9;return t=>{const tz=t;if(teil)t+=0;const tr=teil?t+.78:t;m.stehen(t,{beugen:.10*(1-stufe(1.0,1.4,t))});d.stehen(t+1,{beugen:.06});const p=V(.10,1.24,.30);sch.position.copy(p);const a=tr*9*Math.exp(-tr*.4),r=.055*Math.exp(-tr*.6);ku.position.set(Math.cos(a)*r,.0135,Math.sin(a)*r);ku.rotation.set(a*3,0,a*2);
    d.hand('r',p.clone().add(V(.125,-.062,-.03)),{finger:[-.96,.05,.2],flaeche:[.05,1,0]}).finger('r',.12,{dau:-.1});d.schau(m.kopf.getWorldPosition(V()),.7);d.mimik('schmunzeln',.9,{t});
    if(t>ti-.5)m.gestik('zeigefinger',t-ti+.35,{seite:'r',mimik:false});m.schau(t<ti-.35?p:V(.35,2.0,1.6),.75);m.mimikFolge(t,[[0,'neugierig',.8],[.12,'nachdenklich',1,.2],[ti,'geistesblitz',.8,.2],[ti+.75,'verlegen',.9,.35]]);
    const k=m.kopf.getWorldPosition(V()),e=stufe(.1,1.5,t);if(!teil){b.fokus(p,{blende:.8});b.kamera([p.x-.10+.05*t,p.y+.17-.02*t,p.z+.36-.05*t],[p.x+.01,p.y-.035,p.z],36,{t});return}b.fokus(k,{blende:1});b.kamera(kf(e,[[0,[.10,1.60,2.1]],[1,[-.12,1.62,1.42]]]),kf(e,[[0,[.08,1.40,0]],[1,[k.x-.02,1.47,0]]]),kf(e,[[0,37],[1,34]]),{t})}}
