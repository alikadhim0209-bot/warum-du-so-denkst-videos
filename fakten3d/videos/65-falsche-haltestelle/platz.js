// Der Ort: Gehweg mit Bank, Hecke, große Linde, Schildmast; Straße und Allee; goldener Herbstnachmittag. Heim und Garten nur mit heim:true
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';import {mast} from './dinge.js';import {heim,tor} from './heim.js';
const PI=Math.PI,{sin,cos,abs}=Math;
export const SITZ=.43,BZ=.03,DX=-.44,MX=.42,MAST=V(.86,0,1.0),LI=V(2.35,0,-1.05),HZ=-1.95,HH=2.2,LUX=[3.75,4.95],SONNE=[-5.4,4.3,5.2],ST=-.12;
const GOLD=['#e3a21f','#d98a1c','#c9601a','#eab93a','#b8842a','#d8b23c','#a8501c','#c9a02a'];
const ort=W.ort((B,o,b)=>{
  B.boden(70,3.62,'gehweg:#d8cbb4',[0,0,.19]);B.q(70,.13,.15,'stein:#cfc5b0',[0,-.128,2.075],null,{r:.012});
  B.boden(70,.62,'erde:#a08a66',[0,.004,-1.72]);
  // Bank mit Fundamentplatten
  W.bank(B,{l:1.95,pos:[0,0,0],holz:'#a8713f'});
  if(!o.vorn){B.boden(90,6.5,'asphalt:#a39a8f',[0,ST,5.40]);for(let i=-14;i<=14;i++)B.q(1.5,.004,.11,'matt:#efe9da',[i*3.2+.6,ST+.001,5.35],null,{r:.001});B.q(70,.13,.15,'stein:#c9bfaa',[0,-.128,8.70],null,{r:.012})}
  else B.boden(60,3.4,'asphalt:#a39a8f',[0,ST,3.85]);
  // Hecke: vorn mit Lücke, dahinter versetzt ein zweites Stück (kein Durchblick von der Straße)
  const h=(x0,x1,z,d=o.dicht||70)=>W.hecke(B,{l:x1-x0,h:HH,t:.66,pos:[(x0+x1)/2,0,z],farbe:'#5f7f33',dicht:d});
  const nah=o.hecke??[-4.2,LUX[0]];h(nah[0],nah[1],HZ);h(LUX[1],LUX[1]+3.2,HZ);
  if(!o.eng){B.fern(Q=>{W.hecke(Q,{l:14,h:HH,t:.66,pos:[nah[0]-7,0,HZ],farbe:'#5f7f33',dicht:34});W.hecke(Q,{l:14,h:HH,t:.66,pos:[LUX[1]+3.2+7,0,HZ],farbe:'#5f7f33',dicht:34})})}
  h(LUX[0]-1.1,LUX[1]+.7,HZ-1.55,60);for(const x of [nah[1],LUX[1]])for(const y of [.05,.75,1.45])W.busch(B,{pos:[x+(x===LUX[1]?.05:-.05),y,HZ],hoehe:.95,breit:.8,dicht:34,farbe:'#5f7f33'});
  if(o.heim)heim(B,b,o);else if(o.tor)tor(B);
  return{}},{});
export function laubGeo(){const s=new T.Shape();s.moveTo(0,-.5);s.bezierCurveTo(.28,-.46,.52,-.16,.40,.12);s.bezierCurveTo(.30,.34,.10,.36,0,.62);s.bezierCurveTo(-.10,.36,-.30,.34,-.40,.12);s.bezierCurveTo(-.52,-.16,-.28,-.46,0,-.5);const g=new T.ShapeGeometry(s,5);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.42*x*x+.16*y*y)}g.computeVertexNormals();return g}
let LG=null,LM=null;const laub=()=>[LG??=laubGeo(),LM??=new T.MeshStandardMaterial({color:'#ffffff',roughness:.82,side:T.DoubleSide})];
const c0=new T.Color();
// liegendes Laub
export function teppich(b,n,wo,{saat=1,s=[.055,.10]}={}){const [g,m]=laub(),I=b.viele(n,g,m,i=>{const q=wo(i);if(!q)return null;return{p:[q[0],q[1]??.008,q[2]],r:[-PI/2+.5*(zufall(i,saat+3)-.5),.45*(zufall(i,saat+4)-.5),zufall(i,saat+5)*6.28],s:lerp(s[0],s[1],zufall(i,saat+6))}},{schatten:false});I.receiveShadow=true;for(let i=0;i<n;i++)I.setColorAt(i,c0.set(GOLD[Math.floor(zufall(i,saat+7)*8)]).multiplyScalar(.85+.3*zufall(i,saat+8)));return I}
// Blatt, das von der Kamera aus vor einem Gesicht läge, weich um den Kopf herumführen (nur aus t, Kamera und Figur). Abstand wächst mit der scheinbaren Blattgröße
function vorbei(b,e,P){const c=V(e.x,e.y,e.z);for(const f of e.k){const d=f.clone().sub(c),L=d.length();d.divideScalar(L);const v=P.clone().sub(c),s=v.dot(d);if(s<.2||s>L+.12)continue;const q=v.clone().addScaledVector(d,-s),r=q.length()*L/s,R0=.11+.06*L/s,R=R0+.07;if(r>=R)continue;P.copy(c).addScaledVector(d,s).addScaledVector(r<1e-4?V(1,0,0):q.divideScalar(q.length()),(R0+.07*r/R)*s/L)}return P.toArray()}
// fallendes Laub: T = laufende Zeit
export function fall(b,n,{x=[-4.5,4.5],z=[-1.3,6],y=5.6,saat=31,v=.62,wind=.30}={}){const [g,m]=laub(),I=b.viele(n,g,m,(i,t)=>{const per=y/(v*(.75+.5*zufall(i,saat))),q=((t/per+zufall(i,saat+1))%1+1)%1,k=Math.floor(t/per+zufall(i,saat+1)),h=y*(1-q);if(h<.02)return null;const X=lerp(x[0],x[1],zufall(i+k*17,saat+2))+wind*q*per*.5+.22*sin(t*1.9+i*2.1),Z=lerp(z[0],z[1],zufall(i+k*13,saat+3))+.18*cos(t*1.5+i);const e=b._meide;if(e&&Math.hypot(X-e.x,h-e.y,Z-e.z)<e.r)return null;return{p:e?.k?vorbei(b,e,V(X,h,Z)):[X,h,Z],r:[1.2*sin(t*2.3+i),t*1.4+i,1.1*cos(t*1.9+i*3)],s:.060+.045*zufall(i,saat+5)}},{schatten:true});for(let i=0;i<n;i++)I.setColorAt(i,c0.set(GOLD[Math.floor(zufall(i,saat+6)*8)]).multiplyScalar(1.05));return I}
export function platz(b,o={}){
  b.licht({sonne:o.sonne||SONNE,farbe:o.lichtfarbe||'#ffe3b6',staerke:o.staerke??2.9,umgebung:o.um??.50,weite:o.weite||6.5,ziel:o.ziel||[.2,.9,.4],weich:4,kante:.34,kantenfarbe:'#ffd9a0',karte:o.karte||2048});b.aufheller(o.auf??.40,'#ffe2c4');
  W.himmelswelt(b,{art:'mild',sonne:o.sonne||SONNE,licht:false,wolkenArt:'natur',oben:'#4f8cc8',mitte:'#a9cbe0',unten:'#ffe3b8',nebel:.0035,...(o.himmel||{})});b.look('warm',{farbtreu:.75,bloom:.5,...(o.look||{})});b.dunst(o.dunst||'#ffe0ae',{dichte:o.dichte??.004,hoehe:0,abfall:.18,sonne:.8,max:.85});
  const G=ort(b,{licht:false,vorn:o.vorn,eng:o.eng,dicht:o.dicht,hecke:o.hecke,heim:o.heim,tor:o.tor});
  // große Linde
  if(o.linde!==0)W.baeume(b,[{art:'linde',hoehe:8.6,saat:5,farbe:'#dfa52a',dichte:1.0,rinde:'altholz:#7d6a52'}],[{pos:[LI.x,0,LI.z],s:1,rot:.9}],{nah:30});
  // Allee
  const al=[];for(const k of [-4,-3,-2,-1,1,2,3,4,5])if(!o.vorn||abs(k)<3)al.push({pos:[k*8.2+(k>0?1.8:-1.6),0,1.18],s:.92+.16*zufall(k+9,1)});
  if(!o.vorn)for(let k=-5;k<=6;k++)al.push({pos:[k*7.6+1.2,0,10.0],s:.95+.18*zufall(k+20,1)});
  W.baeume(b,[{art:'linde',hoehe:7.4,saat:3,farbe:'#dc9a24'},{art:'ahorn',hoehe:7.0,saat:8,farbe:'#cf6a1e'},{art:'linde',hoehe:7.2,saat:11,farbe:'#c9ae38'}],al,{nah:o.vorn?4:11});
  if(!o.vorn){W.gelaende(b,{weite:70,tiefe:36,n:50,mitte:[0,-.06,44.6],h:(x,z)=>.0+1.6*stufe(14,60,z)*(.6+.4*sin(x*.06+z*.03)),stoff:'wiese:#d8c06a'});W.gelaende(b,{weite:60,tiefe:1.0,n:20,m:2,naht:1,mitte:[0,-.02,9.8],stoff:'wiese:#d4bf62'});const f=[];for(let i=0;i<26;i++)f.push({pos:[-62+i*5+2*zufall(i,3),1.0,46+16*zufall(i,4)],s:.9+.7*zufall(i,5)});W.baeume(b,[{art:'eiche',hoehe:6,saat:2,farbe:'#b98a34'},{art:'ahorn',hoehe:6,saat:4,farbe:'#c0662a'}],f,{nah:1})}
  if(!o.heim)W.gelaende(b,{weite:40,tiefe:14,n:16,mitte:[0,-.03,-16],stoff:'wiese:#d4bf62'});
  if(o.gras!==0)W.gras(b,{weite:o.vorn?5:9,tiefe:.36,mitte:[0,0,-1.52],dichte:.8,hoehe:.10,farbe:['#6f7a2a','#c9b84e'],max:1500});
  // Laub am Boden: dicht unter Bank und Hecke, lichter auf dem Weg, am Bordstein angeweht
  const N=o.laub??520,u=(i,k)=>zufall(i,k);teppich(b,N,i=>{const a=u(i,41),x=lerp(-5.2,5.2,u(i,42));if(a<.42)return[x,.008+.02*u(i,43),lerp(-1.6,-.25,Math.pow(u(i,44),1.3))];if(a<.62)return[x,.010+.03*u(i,43),2.0-.35*Math.pow(u(i,44),2)];if(a<.82)return[x,.008,lerp(-.3,1.9,u(i,44))];return[x,ST+.012,lerp(2.2,4.4,Math.pow(u(i,44),1.6))]},{saat:50});
  if(!o.vorn)teppich(b,260,i=>[lerp(-16,16,u(i,62)),ST+.01,u(i,61)<.5?lerp(2.2,3.2,u(i,63)):lerp(7.4,8.6,u(i,63))],{saat:70,s:[.07,.12]});
  const F=o.fall===0?null:fall(b,o.fall||44,o.fallOpt);const M=o.mast===0?null:mast(b,o.mastOpt||{});if(M){M.position.copy(MAST);M.rotation.y=o.mastDreh??0}
  let zt=0;const f0=b.fokus.bind(b);
  // fallende Blätter nie dicht vor die Linse: nach dem Setzen der Kamera noch einmal stellen (rein aus t und Kamera)
  b.fokus=(...a)=>{if(F){const c=b.cam.position;b._meide={x:c.x,y:c.y,z:c.z,r:.85,k:o.frei&&(b._koepfe||[]).filter(m=>m.visible).map(m=>m.k.kopf.localToWorld(V(0,.06,.04)))};F.setze(zt);b._meide=null}return f0(...a)};
  return{M,tick(t){G.tick(t);zt=t+40;F&&F.setze(zt)}}}
