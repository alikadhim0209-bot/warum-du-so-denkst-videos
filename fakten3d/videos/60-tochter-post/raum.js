// Der Paketraum am Gleis: Waage links vorn, Tresen, Regale, Schiebetür zum dampfenden Zug, Ofen, Karte an der Wand
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';import * as D from './dinge.js';import * as Z from './zug.js';import {kistchen} from './zeichen.js';
const {sin,cos,abs,PI,floor}=Math;
export const XL=-.62,XR=3.0,ZH=-2.7,ZV=2.45,RH=3.0,TH=.93,T0={x0:.10,x1:1.50,z0:-1.28,z1:-.80},TOR={x0:.42,x1:1.95,h:2.25},OFEN=[2.55,-2.15],KART={z:.06,y:1.02,b:.86,h:.70};
export const KISTE=[.17,TH,-1.04];
const holz='holz:#7a5636',dkl='holz:#573a24',wd='putz:#b9a583';
// Kartenpunkt u,v (0..1) → Welt
export const kartenPunkt=(u,v,ab=.0)=>V(XL+.028+ab,KART.y-KART.h/2+KART.h*(1-v),KART.z+KART.b/2-u*KART.b);
export const LINIE=[[.13,.80],[.20,.66],[.32,.62],[.40,.47],[.53,.50],[.62,.34],[.75,.32],[.84,.18]];
export const linie=new T.CatmullRomCurve3(LINIE.map(p=>V(p[0],p[1],0)),false,'centripetal');
const karteMal=(c,w,h)=>{c.fillStyle='#e3d3aa';c.fillRect(0,0,w,h);for(let i=0;i<160;i++){c.fillStyle=`rgba(140,104,52,${.03+.05*zufall(i,3)})`;c.beginPath();c.arc(w*zufall(i,1),h*zufall(i,2),8+40*zufall(i,4),0,7);c.fill()}c.strokeStyle='#7c97a3';c.lineWidth=15;c.beginPath();c.moveTo(0,h*.30);c.bezierCurveTo(w*.2,h*.42,w*.25,h*.18,w*.45,h*.22);c.bezierCurveTo(w*.6,h*.25,w*.62,h*.7,w*.8,h*.72);c.lineTo(w,h*.8);c.stroke();c.fillStyle='#7f8a5c';for(let i=0;i<46;i++){const x=w*(.45+.5*zufall(i,7)),y=h*(.55+.4*zufall(i,8));if(abs(y-h*.72)<30&&x>w*.7)continue;c.beginPath();c.moveTo(x,y-20);c.lineTo(x+11,y+8);c.lineTo(x-11,y+8);c.fill()}c.fillStyle='#a08a60';for(let i=0;i<13;i++){const x=w*(.05+.42*zufall(i,17)),y=h*(.05+.14*zufall(i,18));c.beginPath();c.moveTo(x,y-26);c.lineTo(x+30,y+18);c.lineTo(x-30,y+18);c.fill();c.fillStyle='#efe6d0';c.beginPath();c.moveTo(x,y-26);c.lineTo(x+10,y-11);c.lineTo(x-10,y-11);c.fill();c.fillStyle='#a08a60'}
  const P=linie.getSpacedPoints(120);c.strokeStyle='#2c231a';c.lineWidth=9;c.beginPath();P.forEach((p,i)=>i?c.lineTo(p.x*w,p.y*h):c.moveTo(p.x*w,p.y*h));c.stroke();c.lineWidth=4;for(let i=1;i<P.length;i+=2){const a=P[i-1],q=P[i],dx=(q.x-a.x)*w,dy=(q.y-a.y)*h,l=Math.hypot(dx,dy);c.beginPath();c.moveTo(q.x*w-dy/l*13,q.y*h+dx/l*13);c.lineTo(q.x*w+dy/l*13,q.y*h-dx/l*13);c.stroke()}
  const haus=(x,y,s,f)=>{c.fillStyle='#efe2c4';c.strokeStyle='#33251a';c.lineWidth=5;c.fillRect(x-24*s,y-10*s,48*s,34*s);c.strokeRect(x-24*s,y-10*s,48*s,34*s);c.fillStyle=f;c.beginPath();c.moveTo(x-32*s,y-10*s);c.lineTo(x,y-40*s);c.lineTo(x+32*s,y-10*s);c.closePath();c.fill();c.stroke();c.fillStyle='#5b3a22';c.fillRect(x-6*s,y+4*s,12*s,20*s)};haus(w*.13,h*.86,1.2,'#6e6a62');haus(w*.87,h*.13,1.5,'#a8322a');for(const [x,y] of [[.33,.60],[.52,.48],[.64,.345]]){c.fillStyle='#efe2c4';c.beginPath();c.arc(w*x,h*y,10,0,7);c.fill();c.stroke()}c.strokeStyle='#8a6a3a';c.lineWidth=8;c.strokeRect(14,14,w-28,h-28)};
export function regalwand(B){// Fächerregal links hinten bis zur Tür
  const x0=XL+.02,x1=TOR.x0-.16,b=x1-x0,t=.38,z=ZH+t/2+.02;for(const x of [x0+.015,x0+b/2,x1-.015])B.q(.03,2.35,t,dkl,[x,0,z],null,{r:.004});for(const y of [.12,.62,1.08,1.54,1.98,2.33])B.q(b,.028,t,holz,[(x0+x1)/2,y,z],null,{r:.004});B.fl(b,2.3,'matt:#3a2a1c',[(x0+x1)/2,1.18,ZH+.022]);
  let k=0;for(const y of [.148,.648,1.108,1.568,2.008])for(const h of [0,1]){let x=x0+.04+h*b/2;const e=x+b/2-.07;while(x<e-.08){const w=Math.min(e-x,.12+.15*zufall(++k,1)),hh=.12+.22*zufall(k,2);D.paket(B,w,Math.min(hh,y>1.9?.27:.36),.22+.08*zufall(k,3),[x+w/2,y,z+.02],(zufall(k,4)-.5)*.10,['#a98253','#c09b68','#8f6f49','#b59a7a','#7f6a50'][k%5],zufall(k,5)>.25);x+=w+.014}}}
export function paketraum(b,o={}){const {tor=1,buch=false,karteAn=true,zug=true,kiste=true,stapel=true,dampf=1,zugfahrt,anstrich,wagenX=1.9}=o,R={};const B=new W.Bauer(b,31);B.schatten=false;const br=XR-XL,ti=ZV-ZH,mx=(XL+XR)/2,mz=(ZH+ZV)/2;
  B.fl(br,ti,'dielen:#a17a52',[mx,0,mz],[-PI/2,0,PI/2*0]);
  const wand=(w,h,p,r,q=1.0)=>B.in(p,r,1,()=>{B.fl(w,h,wd,[0,h/2,0]);B.fl(w,q+.1,'matt:#2e2015',[0,q/2+.05,.003]);const n=Math.round(w/.145);for(let i=0;i<n;i++)B.q(w/n-.004,q,.014,holz,[-w/2+(i+.5)*w/n,.11,.007],null,{r:.004,streu:.10});B.q(w,.11,.024,dkl,[0,0,.012],null,{r:.004});B.q(w,.05,.036,dkl,[0,q+.11,.016],null,{r:.008})});
  wand(TOR.x0-XL,RH,[(XL+TOR.x0)/2,0,ZH],0);wand(XR-TOR.x1,RH,[(XR+TOR.x1)/2,0,ZH],0);B.fl(TOR.x1-TOR.x0,RH-TOR.h,wd,[(TOR.x0+TOR.x1)/2,(RH+TOR.h)/2,ZH]);wand(ti,RH,[XL,0,mz],PI/2,.42);wand(ti,RH,[XR,0,mz],-PI/2);wand(br,RH,[mx,0,ZV],PI);
  B.fl(br,ti,'holz:#8d6b49',[mx,RH,mz],[PI/2,0,0]);for(let i=0;i<5;i++)B.q(br,.16,.12,dkl,[mx,RH-.15,ZH+.5+i*1.05],null,{r:.01});
  b.add(B.ende());
  const C=new W.Bauer(b,32);// alles, was Schatten wirft
  // Tor: Rahmen, Laufschiene, Schiebetür
  const tb=TOR.x1-TOR.x0,tm=(TOR.x0+TOR.x1)/2;for(const x of [TOR.x0-.06,TOR.x1+.06])C.q(.14,TOR.h+.06,.24,dkl,[x,0,ZH-.03],null,{r:.012});C.q(tb+.26,.16,.24,dkl,[tm,TOR.h,ZH-.03],null,{r:.012});C.q(tb+1.7,.05,.03,'eisen:#33373a',[tm+.75,TOR.h+.20,ZH+.075],null,{r:.004});C.q(tb,.03,.34,'eisen:#4a4e50',[tm,-.012,ZH-.05]);
  const tx=lerp(tm,TOR.x1+tb/2+.02,tor);C.in([tx,0,ZH+.075],0,1,()=>{const n=8;for(let i=0;i<n;i++)C.q(tb/n-.005,TOR.h+.03,.034,'holz:#5d6b52',[-tb/2+(i+.5)*tb/n,.03,0],null,{r:.005,streu:.10});for(const y of [.35,1.15,1.95])C.q(tb-.04,.12,.028,'holz:#4e5b45',[0,y,.030],null,{r:.006});for(const s of [-1,1]){C.q(.05,.26,.012,'eisen:#26292b',[s*tb*.36,TOR.h-.06,.022]);C.zyl(.045,.02,'eisen:#26292b',[s*tb*.36,TOR.h+.20,.022],[PI/2,0,0],{mitte:true,seg:20})}C.rohr([[-tb/2+.10,1.02,.045],[-tb/2+.10,1.03,.085],[-tb/2+.10,1.20,.085],[-tb/2+.10,1.21,.045]],.010,'eisen:#26292b',{seg:14})});
  regalwand(C);
  // Tresen: Bretterfront, dicke Platte, Aufsatz
  const cx=(T0.x0+T0.x1)/2,cz=(T0.z0+T0.z1)/2,cl=T0.x1-T0.x0,ct=T0.z1-T0.z0;C.kontakt(cl*1.15,ct*1.6,[cx,0,cz]);C.q(cl+.06,.045,ct+.06,holz,[cx,TH-.045,cz],null,{r:.010});C.q(cl-.02,TH-.05,ct-.05,dkl,[cx,0,cz],null,{r:.004});for(let i=0;i<5;i++)C.q(cl/5-.05,TH-.24,.012,holz,[T0.x0+(i+.5)*cl/5,.12,T0.z1-.018],null,{r:.008,streu:.08});C.q(cl+.02,.09,ct,dkl,[cx,0,cz],null,{r:.006});
  if(stapel){D.paket(C,.30,.17,.24,[1.29,TH,-1.05],.06,'#b08a58');D.paket(C,.24,.13,.20,[1.28,TH+.175,-1.06],-.15,'#8f6f49');D.paket(C,.17,.10,.14,[1.30,TH+.31,-1.05],.25,'#c5a272')}
  if(!buch)D.kissen(C,{pos:[.84,TH,-1.16],rot:.12});
  C.in([buch?1.115:.96,TH,buch?-.87:-1.17],null,1,()=>{C.dreh([[0,0],[.030,0],[.032,.030],[.020,.036],[.018,.044]],'glas:#26343a',null,null,{seg:20});C.stab([0,.012,0],[.045,.17,-.02],.0032,'holz:#7a3a22')});
  // Lampe über dem Tresen, Wanduhr, Haken, Bank, Ofen, Pakete am Boden
  C.stab([1.05,RH,-1.0],[1.05,2.20,-1.0],.006,'eisen:#26292b');C.dreh([[.03,.16],[.05,.14],[.17,.02],[.175,0]],'seide:#38513f',[1.05,2.04,-1.0],null,{seg:30});C.dreh([[.168,.004],[.046,.134],[.028,.150]],'matt:#f4ead2',[1.05,2.036,-1.0],null,{seg:30});C.kug(.036,'leucht:#ffdf9a',[1.05,2.09,-1.0]);
  W.uhr(C,{pos:[2.35,2.18,ZH+.02],r:.17,rahmen:dkl});
  C.in([OFEN[0],0,OFEN[1]],null,1,()=>{const e='eisen:#25272a';C.kontakt(.9,.9);C.q(.8,.02,.8,'eisen:#4a4640',[0,0,0]);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;C.zyl(.022,.16,e,[cos(a)*.16,0,sin(a)*.16],null,{oben:.03,seg:10})}C.dreh([[0,.15],[.20,.15],[.235,.19],[.215,.24],[.215,.80],[.245,.84],[.245,.88],[.16,.92],[0,.93]],e,null,null,{seg:34});C.zyl(.065,RH-.90,e,[0,.90,-.05],null,{seg:20});C.zyl(.08,.03,e,[0,1.6,-.05],null,{seg:20});C.in([0,.42,.212],null,1,()=>{C.q(.20,.18,.02,e,[0,0,0],null,{r:.008});for(let i=0;i<4;i++)C.q(.024,.10,.005,'leucht:#ff8a34',[-.054+i*.036,.04,.0105])});C.dreh([[0,0],[.075,0],[.085,.03],[.07,.10],[.03,.125],[0,.13]],'eisen:#3d5a66',[.05,.93,.04],null,{seg:24});C.rohr([[.11,.96,.04],[.16,1.0,.04],[.18,1.05,.04]],.011,'eisen:#3d5a66')});
  // Bank mit Fahrgast-Platz an der rechten Wand
  C.in([XR-.26,0,-.55],-PI/2,1,()=>{C.kontakt(1.5,.6);C.q(1.35,.045,.38,holz,[0,.42,0],null,{r:.01});for(const s of [-1,1])C.q(.05,.42,.34,dkl,[s*.6,0,0],null,{r:.008});for(const y of [.60,.76])C.q(1.35,.09,.022,holz,[0,y,-.18],[-.08,0,0],{r:.008});for(const s of [-1,1])C.q(.05,.50,.03,dkl,[s*.6,.40,-.195],[-.05,0,0],{r:.006})});
  D.paket(C,.52,.38,.42,[.62,0,-.52],.12,'#a47f52');D.paket(C,.40,.26,.34,[1.72,0,-.95],-.2,'#8b6d48');W.kiste(C,{pos:[2.05,0,-1.6],b:.62,h:.46,t:.48,rot:.1});D.paket(C,.36,.24,.30,[2.02,.48,-1.6],-.12,'#b99465');
  // Fenster rechts (Schneelicht) und Fensterscheibe
  for(const z of [.75]){C.in([XR-.005,1.25,z],-PI/2,1,()=>{C.fl(1.0,1.15,'leucht:#c4d3e2',[0,.575,.002]);for(const [w,h,x,y] of [[1.1,.07,0,-.035],[1.1,.07,0,1.115],[.03,1.12,0,0],[1.0,.03,0,.56]])C.q(w,h,.06,'seide:#e6dcc4',[x,y,.03],null,{r:.006});for(const s of [-1,1])C.q(.07,1.2,.06,'seide:#e6dcc4',[s*.53,-.03,.03],null,{r:.006});C.q(1.2,.04,.20,holz,[0,-.07,.08],null,{r:.008})})}
  // Landkarte links
  if(karteAn)C.in([XL+.016,KART.y,KART.z],PI/2,1,()=>{C.q(KART.b+.07,KART.h+.07,.018,dkl,[0,0,0],null,{r:.005,mitte:true});C.tafel(KART.b,KART.h,'karte60gross',karteMal,[0,0,.0105],null,{px:1200,rau:.92})});
  // Haken mit Schlüsseln, Besen hinten links in der Ecke bei der Waage
  for(let i=0;i<4;i++){C.rohr([[XL+.02,1.62,.62+i*.12],[XL+.055,1.60,.62+i*.12],[XL+.055,1.635,.62+i*.12]],.004,'gold:#a8874c')}
  b.add(C.ende());R.C=C;
  // Zug vor dem Tor
  if(zug){R.wagen=Z.wagen(b,{tuer:0,fern:true});R.wagen.g.position.set(wagenX,0,Z.ZW)/* Ladetür vor dem Tor */;Z.bahnsteig(b,{klein:true,vorn:ZH-.14});if(dampf)Z.dampfwolken(b,{n:26,ort:(i)=>[lerp(-.6,2.8,zufall(i,1)),-.35,Z.ZW+1.55],st:dampf})}
  b.umgebung('wohnung',{staerke:.55});b.hintergrund('#cdd8e2');b.cam.near=.05;
  b.licht({sonne:[2.4,2.9,2.6],farbe:'#ffe7c8',staerke:2.3,umgebung:.50,weite:2.4,ziel:[.2,.9,-.3],weich:5,...(o.licht||{})});b.aufheller(.40,'#ffe2c4');R.lampe=b.punkt([1.05,2.0,-1.0],'#ffcf8e',4.2,4.2);R.glut=b.punkt([OFEN[0],.55,OFEN[1]+.45],'#ff8a44',2.4,2.6);
  R.waage=D.waage(b);if(kiste){R.kiste=D.bienenkiste(b);R.kiste.position.set(...KISTE);R.kistchen=kistchen(b,{pos:[.004,D.KH,-.005],rot:-.03,eltern:R.kiste})}
  R.tick=(t,{wut=0}={})=>{R.kiste?.tick(t,wut);R.glut.intensity=2.4*(1+.15*sin(t*17)+.1*sin(t*29))};return R}
