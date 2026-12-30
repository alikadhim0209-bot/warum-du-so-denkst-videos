// Blauer Bus 11,6 m, eigener Entwurf ohne Marke (nach 42-ampelpfeil). Vorn = +z, Boden y=0. Türen auf der rechten Fahrzeugseite (−x).
import {T,V,clamp,lerp,zufall} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';
const PI=Math.PI,B2=1.25,L2=5.8,YR=.47,VA=3.1,HA=-3.0;export const BODEN=.42;
// Grundriss mit runden Ecken, dichte Punkte an den Radläufen
function umriss(){const r=.34,P=[];const g=(x,z,nx,nz,s)=>P.push({x,z,nx,nz,s});const zs=[];for(let i=0;i<=74;i++)zs.push(-L2+r+(2*L2-2*r)*i/74);
  for(const z of zs)g(B2,z,1,0,1);for(let i=1;i<8;i++){const a=PI/2*i/8;g(B2-r+r*Math.cos(a),L2-r+r*Math.sin(a),Math.cos(a),Math.sin(a),0)}
  for(let i=0;i<=10;i++)g((B2-r)*(1-2*i/10),L2,0,1,2);for(let i=1;i<8;i++){const a=PI/2+PI/2*i/8;g(-B2+r+r*Math.cos(a),L2-r+r*Math.sin(a),Math.cos(a),Math.sin(a),0)}
  for(const z of [...zs].reverse())g(-B2,z,-1,0,-1);for(let i=1;i<8;i++){const a=PI+PI/2*i/8;g(-B2+r+r*Math.cos(a),-L2+r+r*Math.sin(a),Math.cos(a),Math.sin(a),0)}
  for(let i=0;i<=10;i++)g(-(B2-r)*(1-2*i/10),-L2,0,-1,-2);for(let i=1;i<8;i++){const a=PI*1.5+PI/2*i/8;g(B2-r+r*Math.cos(a),-L2+r+r*Math.sin(a),Math.cos(a),Math.sin(a),0)}
  P.push(P[0]);let s=0;P.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-P[i-1].x,p.z-P[i-1].z);p={...p}});return P}

// Streifen zwischen y0 und y1; ein(y) = Einzug nach innen
function band(B,mt,P,y0,y1,{n=2,ein=()=>0,von=()=>true,innen=0,ton}={}){const Q=[],N=[],U=[],I=[];const w=P.length;let s=0;P.forEach((p,i)=>{if(i)s+=Math.hypot(p.x-P[i-1].x,p.z-P[i-1].z);const a=typeof y0==='function'?y0(p):y0,b=typeof y1==='function'?y1(p):y1;for(let k=0;k<=n;k++){const y=lerp(a,b,k/n),e=ein(y,p)+innen,d=(ein(y+.01,p)-ein(y-.01,p))/.02,l=Math.hypot(1,d);Q.push(p.x-p.nx*e,y,p.z-p.nz*e);const v=innen>0?-1:1;N.push(v*p.nx/l,v*d/l,v*p.nz/l);U.push(s,y)}});
  for(let i=0;i<w-1;i++){if(!von(P[i],P[i+1]))continue;for(let k=0;k<n;k++){const A=i*(n+1)+k,D=A+n+1;innen>0?I.push(A,D+1,A+1,A,D,D+1):I.push(A,A+1,D+1,A,D+1,D)}}B.roh(Q,N,U,I,mt,null,null,{ton,streu:0,fest:true})}
export function bus(b,{innen=false,klar=false,offen=true,zeichen=false}={}){const tuer=(p)=>!(offen&&p.s===-1&&Math.abs(p.z-4.95)<.62);const B=new W.Bauer(b,7),P=umriss();const T1='lack:#7a2f3a',T2='lack:#dcd6c6',D='matt:#17191b',G='klarglas:#b9cfcf';
  const arch=p=>{if(Math.abs(p.s)!==1)return .30;let y=.30;for(const c of [VA,HA]){const d=Math.abs(p.z-c);if(d<.60)y=Math.max(y,YR+Math.sqrt(Math.max(0,.36-d*d))-.0)}return y};
  const ein=(y)=>.028*Math.pow(clamp((y-1.1)/1.6),2)+.018*Math.pow(clamp((.75-y)/.45),2);
  const schmutz=(x,y,z)=>lerp(.62,1,clamp((y-.28)/.55))*(1-.05*zufall(Math.round(z*3),2));
  band(B,T1,P,arch,.93,{n:5,ein,ton:schmutz,von:tuer});band(B,T2,P,.93,1.13,{n:1,ein,von:tuer});band(B,'gummi:#141516',P,.925,.955,{n:1,ein:y=>ein(y)-.008,von:tuer});
  // Fensterband: dunkler Rahmen oben/unten, Pfosten, Glas
  band(B,D,P,1.12,1.19,{n:1,ein:y=>ein(y)-.001,von:tuer});band(B,D,P,2.38,2.47,{n:1,ein:y=>ein(y)-.001});
  const glas=(p,q)=>true;band(B,G,P,1.18,2.39,{n:3,ein:y=>ein(y)+.012,von:p=>tuer(p)&&!(innen&&p.s===1)&&!(klar&&p.s===2)});
  const pf=[-5.3,-3.95,-2.55,-1.15,.25,1.65,3.05,4.45,5.42];for(const s of [1,-1])for(const z of pf)for(let k=0;k<3;k++){const y=1.17+k*.41;B.q(.035,.42,.075,D,[s*(B2-ein(y+.2)-.012),y,z],[0,0,s*.012*k],{r:.006})}
  for(const s of [1,-1])for(const z of [L2-.10,-L2+.10])B.q(.07,1.25,.07,D,[s*(B2-.10),1.16,z],[0,PI/4,0],{r:.02});
  // Dach
  band(B,T2,P,2.46,2.62,{n:2,ein});const da=[[2.62,.028,1],[2.74,.05],[2.84,.12],[2.90,.24],[2.93,.42]];for(let i=0;i<da.length-1;i++){const [y0,e0]=da[i],[y1,e1]=da[i+1];band(B,T2,P,y0,y1,{n:2,ein:y=>lerp(e0,e1,(y-y0)/(y1-y0))})}
  B.q(1.72,.03,10.8,T2,[0,2.905,0],null,{r:.01});B.polster(1.5,.22,2.3,'plast:#e4ddcb',[0,2.92,-2.6],null,{r:.07});B.polster(1.3,.14,1.4,'plast:#e4ddcb',[0,2.92,1.8],null,{r:.05});
  // Vorn: Zielanzeige, Scheinwerfer, Wischer, Spiegel, Kennzeichenfeld ohne Text
  B.q(1.75,.27,.03,'matt:#0b0b0c',[0,2.12,L2-.045],null,{r:.01});B.tafel(1.62,.22,'bus-ziel82',(g,w,h)=>{g.fillStyle='#0b0b0c';g.fillRect(0,0,w,h);g.fillStyle='#ffb52e';for(let i=0;i<7;i++){g.beginPath();g.arc(w*(.2+i*.1),h*.5,h*.16,0,7);g.fill()}g.globalCompositeOperation='multiply';g.fillStyle='#0b0b0c';for(let i=0;i<w;i+=6)g.fillRect(i,0,1.6,h);for(let i=0;i<h;i+=6)g.fillRect(0,i,w,1.6)},[0,2.255,L2+.004],null,{leucht:.9,px:768});
  for(const s of [-1,1]){B.polster(.34,.17,.05,'scheinwerfer:#ffffff',[s*.88,.60,L2-.012],[0,s*.10,0],{r:.05});B.polster(.12,.07,.05,'lack:#e89a2c',[s*1.08,.80,L2-.055],[0,s*.55,0],{r:.02});B.rohr([[s*1.0,1.165,L2+.02],[s*.55,1.185,L2+.03],[s*.10,1.205,L2+.024]],.008,'matt:#141414',{seg:8});
    B.rohr([[s*(B2-.12),2.42,L2-.1],[s*(B2+.10),2.45,L2+.16],[s*(B2+.13),2.2,L2+.2]],.018,'plast:#17181a',{seg:10});B.polster(.17,.36,.09,'plast:#17181a',[s*(B2+.14),1.86,L2+.2],null,{r:.03});
    B.polster(.16,.36,.04,'glatt:#b5251c',[s*1.02,.78,-L2+.0],[0,s*.18,0],{r:.02})}
  B.q(2.1,.10,.06,'plast:#202326',[0,.32,L2-.01],null,{r:.02});B.q(1.0,.09,.02,'plast:#15171a',[0,.74,L2+.002],null,{r:.01});for(let i=0;i<3;i++)B.q(.92,.008,.006,'metall:#8e9499',[0,.76+i*.022,L2+.012],null,{r:.002});
  B.q(1.5,.75,.05,'matt:#24282a',[0,1.25,-L2+.02],null,{r:.02});
  // Unterboden, Radkästen
  B.q(2.2,.12,11.0,D,[0,.29,0],null,{r:.01});for(const c of [VA,HA])for(const s of [-1,1]){B.q(.26,.8,1.25,D,[s*.70,.30,c],null,{r:.02});B.q(.02,.86,1.24,D,[s*.84,.30,c],null,{r:.002});B.dreh([[.606,-.20],[.606,.19]].reverse(),D,[s*1.02,YR,c],[0,0,PI/2],{seg:24,von:0,weite:PI})}
  // Türen rechts (−x): Doppeltüren mit Glas, dunkler Spalt
  for(const z of offen?[.95]:[4.95,.95])for(const k of [-1,1]){B.q(.012,2.02,.60,D,[-(B2+.004),.36,z+k*.31],null,{r:.004});B.q(.014,1.75,.46,'scheibenglas:#b9cfcc',[-(B2+.008),.5,z+k*.31],null,{r:.004})}
  if(offen){for(const k of [-1]){B.in([-(B2+.02),.36,4.95+k*.66],[0,k*.12,0],1,()=>{B.q(.03,2.02,.10,D,[0,0,0],null,{r:.008})});B.in([-(B2+.16),.38,4.95+k*.70],[0,0,0],1,()=>{B.q(.30,2.0,.030,'plast:#8d2f38',[0,0,0],null,{r:.008});B.q(.20,1.55,.034,'scheibenglas:#b9cfcc',[0,.32,0],null,{r:.004})})}B.q(.42,.22,1.20,'plast:#3a3d42',[-(B2-.12),.20,4.95],null,{r:.01});B.q(.05,.02,1.20,'lack:#e8b91e',[-(B2-.06+.04),.40,4.95],null,{r:.004})}
  // Innenraum
  B.boden(2.38,11.3,'gummi:#5b6063',[0,BODEN,0]);B.fl(2.2,11.3,'plast:#efece3',[0,2.60,0],[PI/2,0,0]);for(const s of [-1,1])for(const [u,o] of [[-5.6,-3.68],[-2.32,2.42],[3.78,5.6]])B.q(.02,.78,o-u,'plast:#d9d6cb',[s*(B2-.055),BODEN,(u+o)/2],null,{r:.004});
  for(const s of [-1,1])for(let i=0;i<5;i++)B.q(.16,.02,1.7,innen?'leucht:#fff2d8':'plast:#fff8e8',[s*.62,2.575,-4.4+i*2.1],null,{r:.004});
  const g='lack:#e8b91e';for(const s of [-1,1]){B.stab([s*.62,2.2,-5.2],[s*.62,2.2,4.4],.017,g);for(const z of [-4.6,-1.9,.0,2.2,4.1])B.stab([s*.62,BODEN,z],[s*.62,2.58,z],.017,g);for(let i=0;i<7;i++){const z=-4+i*1.05;B.stab([s*.62,2.2,z],[s*.62,2.02,z],.012,'gummi:#1b1b1b');B.rohr([[s*.62,2.02,z-.06],[s*.62,1.90,z-.05],[s*.62,1.90,z+.05],[s*.62,2.02,z+.06]],.008,'plast:#e6e2d6',{zu:true,seg:12})}}
  const sitz=(x,z)=>B.in([x,BODEN,z],null,1,()=>{const f='plast:#2a4f58',S='pluesch:#3f7f86';B.stab([0,0,-.02],[0,.38,-.02],.035,'metall:#8e9499');B.polster(.42,.06,.42,f,[0,.37,.02],null,{r:.03});B.polster(.39,.05,.40,S,[0,.405,.03],null,{r:.025,bauch:.3});B.in([0,.42,-.19],[-.16,0,0],1,()=>{B.polster(.42,.62,.05,f,[0,0,-.02],null,{r:.025});B.polster(.37,.52,.05,S,[0,.05,.015],null,{r:.025,bauch:.3})});B.rohr([[-.17,.98,-.33],[-.1,1.08,-.35],[.1,1.08,-.35],[.17,.98,-.33]],.014,g,{seg:12})});
  for(const s of [-1,1])for(const z of [-4.4,-3.55,-1.75,-.92,-.08,1.95])for(const x of [.98,.53]){if(s<0&&(Math.abs(z-.95)<1.2||z>4))continue;if(innen&&s>0&&(z===-.08||z===-.92&&x===.53))continue;sitz(s*x,z)}
  // Fahrerplatz mit Lenkrad
  B.polster(.5,.12,.48,'pluesch:#3a3f45',[.62,.98,4.55],null,{r:.05});B.polster(.5,.7,.12,'pluesch:#3a3f45',[.62,1.05,4.28],[-.12,0,0],{r:.05});B.q(1.1,.7,.05,'plast:#b7b3a6',[.65,.45,4.05],null,{r:.02});B.polster(2.1,.35,.5,'plast:#25282b',[0,.82,5.2],null,{r:.08});B.rohr(Array.from({length:12},(_,i)=>[.62+Math.cos(i/12*2*PI)*.22,1.28+Math.sin(i/12*2*PI)*.16,5.0-Math.sin(i/12*2*PI)*.15]),.014,'plast:#141516',{zu:true,seg:30});
  const g0=B.ende(),G0=new T.Group();G0.add(g0);b.s.add(G0);
  // Räder
  const R=[];for(const z of [VA,HA])for(const s of [-1,1]){const Q=new W.Bauer(b,31);Q.in(null,[0,0,-s*PI/2],1,()=>{Q.dreh([[.27,-.13],[.40,-.14],[.455,-.12],[.47,-.08],[.47,.08],[.455,.12],[.40,.14],[.28,.13],[.27,.06]],'gummi:#1b1c1d',null,null,{seg:40,kante:.7});Q.dreh([[0,.05],[.10,.05],[.11,.10],[.16,.10],[.18,.04],[.25,.06],[.275,.11],[.285,.11]].reverse(),'metall:#b4b8ba',null,null,{seg:36,kante:.7});for(let i=0;i<10;i++){const a=i/10*2*PI;Q.zyl(.013,.035,'metall:#8a8f92',[Math.cos(a)*.135,.095,Math.sin(a)*.135],null,{seg:6})}for(let i=0;i<8;i++){const a=i/8*2*PI;Q.zyl(.028,.012,'matt:#1c1d1e',[Math.cos(a)*.215,.045,Math.sin(a)*.215],null,{seg:12})}});
    const w=Q.ende(),h=new T.Group(),l=new T.Group();h.add(w);l.add(h);l.position.set(s*(B2-.16),YR,z);G0.add(l);R.push({h,l,vorn:z>0})}
  if(zeichen)G0.zeichen=marke('ali-clips',{breite:.40,stil:'gemalt',farbe:'#5a1f2a',pos:[-.02,1.035,L2+.012],rot:[0,0,0],eltern:G0});
  G0.rad=(a,lenk=0)=>{for(const r of R){r.h.rotation.x=a;r.l.rotation.y=r.vorn?lenk:0}};
  return G0}
