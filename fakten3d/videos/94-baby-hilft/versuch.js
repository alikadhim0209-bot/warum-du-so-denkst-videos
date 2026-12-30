// Versuchszimmer: blauer Grund, Wäscheleine auf Ständern, Forscher, Kleinkind, Mutter auf dem Hocker
import {T,V,W,kf,lerp,clamp,stufe,s1,PI,sin,cos,abs,exp,L,D,mf,frei,flach,strecken,armMisch,misch,kamBahn,wisch,haut,steh,wo,feder} from './platz.js';import * as K from './klein.js';
export const MX=.40,MZ=-1.45;export const LX=-.42,LZ=-.12,KL=V(-.05,.0,.44);// Leine und Lage der Klammer
export function zimmer(b,dx=0){b.umgebung('studio',{staerke:.55});b.studio('#2c5f96');const g=new T.Group();g.position.x=dx;b.s.add(g);W.requisit((B)=>{for(const x of [-1.25,.55]){B.rohr([[x,0,-.62],[x,1.62,-.62]],.018,'lack:#f3f1ea',{seg:14});B.rohr([[x,.02,-.86],[x,.02,-.38]],.018,'lack:#f3f1ea',{seg:12})}B.rohr(Array.from({length:15},(_,i)=>{const u=i/14;return[lerp(-1.25,.55,u),1.60-.07*4*u*(1-u),-.62]}),.006,'seide:#ffffff',{seg:6});
   // Hocker der Mutter
   for(const [x,z] of [[MX-.17,MZ-.16],[MX+.17,MZ-.16],[MX-.17,MZ+.16],[MX+.17,MZ+.16]])B.rohr([[x,0,z],[lerp(x,MX,.15),.44,lerp(z,MZ,.15)]],.016,'holz:#d9ab72',{seg:10});B.q(.42,.035,.40,'holz:#e2b880',[MX,.44,MZ],null,{r:.02});return{plaetze:{}}},{})(b,{eltern:g});
  const tu=[[-.92,.44,.62,'#fdfbf4'],[-.18,.40,.5,'#f7c65a']].map(([x,w,h,f],i)=>{const q=D.tuch(b,{farbe:f,streifen:null,nu:18,nv:16,eltern:g});q.form((u,v)=>[x+(u-.5)*w+.005*sin(v*5),1.545-v*h*(1-.02*abs(sin(u*9))),-.60+.030*sin(u*13+i)*v]);return q});return g}
// Mutter sitzt hinten und schaut zu
export const mutterSitzt=(m,t,dx=0)=>{m.position.set(dx+MX,0,MZ-.02);m.rotation.set(0,-.05,0);m.sitzen(t,.475);for(const [n,s] of [['l',1],['r',-1]])flach(m,n,m._p(s*.10,.60,.36),{finger:m._r_(-s*.3,-.2,1),flaeche:m._r_(0,-1,0),ellbogen:m._r_(s,-.4,-.4)},.2);mf(m,t,[[0,'froh',1.6]],{kopf:false})};
export const klammerLiegt=(k,dx=0)=>{k.position.set(dx+KL.x,.012,KL.z);k.rotation.set(0,.35,0)};
// Forscher streckt sich über die Leine hinweg vergeblich nach der Klammer
export const strecktSich=(f,t,k,dx=0,u=1)=>{steh(f,dx-.52,.12,.95,t,{beugen:.10+.66*u,tief:.05+.13*u,kopf:[-.30*u,0,.05*sin(t*3)],neigen:.03*sin(t*4)});const Z=k.clone().add(V(0,.05,0));strecken(f,'l',V(lerp(f.position.x+.4,Z.x-.10,u),lerp(1.0,.30,u)+.03*sin(t*8),lerp(.4,Z.z-.04,u)),{st:.985,f:.10+.18*(1+sin(t*8)),je:{spreiz:.45},fl:V(0,-1,.1),ell:V(-.2,.3,-1)});frei(f,'r',[.34,1.02,-.16],[.35,-.3,-.7],[0,-1,0],[.6,-.2,-.8],.25);f.gl()};
export const kindSitzt=(c,t,dx=0,yaw=-1.0,o={})=>{c.position.set(dx+.46,0,.46);c.rotation.set(0,yaw,0);c.updateMatrixWorld(true);K.sitzt(c,t,{kopf:[-.10,0,.16*sin(t*1.6)],...o});for(const n of ['l','r'])frei(c,n,[.24,.44,.40],[.0,-.3,.9],[-.3,-1,.1],[.8,-.3,-.6],.3)};
export function versuch(b){const f=L.forscher(b),c=L.probekind(b),m=L.mutter(b),k=D.klammer(b),E=b.dauer;zimmer(b);const TH=b.zeit(13,'halfen'),TS=b.zeit(13,'Sache')+.30;const P0=[.92,.44],P1=[.27,.44];
 return t=>{mutterSitzt(m,t);const KP=V(KL.x,.02,KL.z);
  if(t<TS){const TG=Math.max(.7,TH-.75),TN=TG+.35,TR=TH+.55,gx=s1(t,0,TG),he=s1(t,TN,TR),u=1-.45*he;strecktSich(f,t,KP,0,u);
   const s=lerp(0,P0[0]-P1[0],gx);c.position.set(P0[0]-s,0,P0[1]);c.rotation.set(0,-PI/2-.05,0);c.updateMatrixWorld(true);const hk=s1(t,TG-.10,TN)*(1-he);if(t<TG-.12){K.taps(c,s/K.jePh(c)+.02,{kopf:[-.02,0,0]});K.balance(c,t*1.5,'l')}else K.hockt(c,t,hk,{beugen:.5,kopf:[-.18*(1-hk),0,.06*sin(t*4)]});frei(c,'l',[.36,.95,.18],[.3,.2,.9],[-.1,-1,.1],[.8,-.6,-.4],.25);
   const H=V(lerp(KL.x+.10,.10,he),lerp(.07,.46,he),lerp(KL.z,.34,he));strecken(c,'r',H,{st:.97,f:lerp(.2,.6,s1(t,TN-.1,TN+.05)),u:s1(t,TG-.25,TN-.05)});
   if(t<TN+.02)klammerLiegt(k);else{const hp=c.handpunkt('r',.085,.02);const w=s1(t,TN+.02,TN+.25);k.position.lerpVectors(V(KL.x,.012,KL.z),hp.clone().add(V(-.10,-.01,0)),w);k.rotation.set(0,.35*(1-w),.12*w);if(he>.5)strecken(f,'l',k.position.clone().add(V(-.10,.05,0)),{st:.985,f:.5*s1(t,TR-.1,TR+.1),fl:V(.2,-1,0),ell:V(-.2,.3,-1),u:s1(t,TR-.35,TR)})}
   f.schau(t<TR-.2?k.position:haut(c,0,6.9),1);mf(f,t+2,[[0,'aechzt',1.7],[2+TR-.15,'strahlt',1.8,.2]],{kopf:false,lidschlag:false});c.schau(t<TN?k.position:haut(f,0,6.9),1);mf(c,t+2,[[0,'eifrig',1.4],[2+TR-.1,'milagrinst',1.3,.2]],{kopf:false,lidschlag:false});f.gl()}
  else{const x=t-TS;klammerLiegt(k);strecktSich(f,t+1,KP,0,s1(x,-.2,.35)*(.93+.07*sin(x*5)));kindSitzt(c,t,0,-1.15,{kopf:[-.12,0,lerp(0,.30,s1(x,.8,1.2))],wipp:.3});f.schau(x<1.0?k.position:haut(c,0,6.9),1);mf(f,t+2,[[0,'aechzt',1.7],[2+TS+1.0,'verzweifelt',1.8,.2]],{kopf:false,lidschlag:false});c.schau(haut(f,0,6.9),1);mf(c,t+2,[[0,'wach',1.2],[2+TS+.7,'egal',1.4,.2]],{kopf:false,lidschlag:false})}
  m.schau(haut(c,0,6.9),1);
  // harter Schnitt statt Reißschwenk: Kind und Klammer sind in jedem Bild zu sehen
  if(t<TS)kamBahn(b,t,[[0,[.06,.98,3.35],[.03,.60,0],36],[TS,[.05,.95,3.2],[.02,.58,0],36]]);else kamBahn(b,t,[[TS,[.10,.86,3.05],[.19,.52,.1],37],[E,[.12,.84,2.88],[.20,.51,.1],37]]);
  b.fokus(haut(c,0,6.9))}}
