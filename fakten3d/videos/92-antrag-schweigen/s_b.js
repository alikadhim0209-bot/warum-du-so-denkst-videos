// Bilder 6–8: das Hörstudio
import {S,T,V,W,kf,lerp,clamp,s1,kfade,PI,sin,cos,abs,exp,L,D,mf,steh,sitz,frei,umfass,flach,armMisch,kamBahn,mess,leg,feder,nick,haut} from './platz.js';import {marke} from '../../engine/marke.js';
const TZ=.62,TY=.76,FX=.215,FZ=TZ+.10,FS=.98;
// gemeinsame Bühne: Tisch, Figuren, Frau mit Kopfhörer
const studio=(b,zeichen)=>{b.studio('#2c5f96');b.licht?.({});const g=new T.Group();b.s.add(g);b.quader(1.7,.05,.62,b.mat('#e9c58c',{roughness:.55}),[0,TY-.025,TZ],null,{r:.012});b.quader(1.62,.40,.04,b.mat('#f3e7d2',{roughness:.7}),[0,TY-.25,TZ+.26],null,{r:.01});for(const x of [-.76,.76])b.quader(.06,TY-.05,.5,b.mat('#c99a5c',{roughness:.6}),[x,(TY-.05)/2,TZ],null,{r:.01});
 const f=L.hoererin(b),r={f,g};D.hoerer(b,f,haut);if(zeichen)r.zeichen=marke(L.KAN,{breite:.30,stil:'gemalt',farbe:'#1d3a5c',pos:[0,TY-.140,TZ+.2815],eltern:g});
 r.a=D.figur(b,'#e8a13c');r.c=D.figur(b,'#3f9a78');for(const [q,x,ry] of [[r.a,-FX,.85],[r.c,FX,-.85]]){q.scale.setScalar(FS);q.position.set(x,TY,FZ);q.rotation.y=ry}
 b.fokus(null,{blende:.12});return r};
const s6=b=>{const r=studio(b,true),bl=D.blase(b),{f}=r,TA=b.zeit(7),TJ=b.zeit(7,'Ja'),d=b.dauer;
 return t=>{kamBahn(b,t,[[0,[0,1.42,2.42],[0,.94,.4],41,0],[TA,[0,1.40,2.28],[0,.94,.4],41,0],[d,[0,1.39,2.16],[0,.94,.4],41,0]]);
  const w=1-s1(t,TJ-.5,TJ-.1);sitz(f,0,.02,0,t,{beugen:.06+.03*sin(t*8.5)*w,neigen:.05*sin(t*4.25)*w,kopf:[.07*sin(t*8.5)*w+nick(t,TJ+.28,1,.4,.14),0,.13*sin(t*4.25)*w]});f.hoerer();
  const dau=s1(t,TJ+.10,TJ+.32);for(const [n,s] of [['l',1],['r',-1]]){const T0=()=>flach(f,n,V(s*.17,TY+.004+.02*Math.max(0,sin(t*8.5+(s>0?0:1.6)))*w,TZ-.17),{finger:V(-s*.35,-.05,1),flaeche:V(0,-1,0),ellbogen:V(s*.9,-.3,-.4)},.25,{spreiz:.2});if(n==='r')armMisch(f,n,T0,()=>frei(f,n,[.27,1.13+.03*feder(t,TJ+.3,1,16,6),.30],[-.75,.15,.55],[-.55,0,-.85],[.8,-.8,0],.95,{dau:0}),dau);else T0()}
  const re=t<TA+.2?V(-FX,1.0,.72):t<TJ-.1?V(.1,1.2,.8):V(FX,1.0,.72);f.schau(t>TJ+.25?b.cam.position:re,.5);mf(f,t,[[0,'geniesst',1.4],[.55,'froh',1.6,.2],[TA+.1,'horcht',1.5,.2],[TJ+.06,'jubel',1.4,.14]]);
  // linke Figur fragt, Blase fliegt hinüber
  const mu=x=>Math.max(0,sin(x*17))*.8;const fr=kfade(t,TA-.05,TA+.05,TA+.75,TA+.85);r.a.mund(fr*mu(t));r.a.kopf.rotation.set(.08*sin(t*17)*fr,0,.05*sin(t*6));r.a.position.y=TY+.012*abs(sin(t*8.5))*w*(1-fr);
  const p=s1(t,TA-.02,TA+.28),q=s1(t,TA+.45,TA+1.0),weg=s1(t,TJ-.22,TJ-.06);bl.visible=p>.01&&weg<1;bl.scale.setScalar(Math.max(.01,(p+.12*sin(PI*p))*(1-weg)*.60));bl.position.set(lerp(-.045,.035,q),TY+.245+.02*sin(q*PI)-.06*weg,FZ+.13);bl.rotation.set(0,lerp(.10,-.10,q),lerp(.03,-.03,q)+.02*sin(t*5));
  const ja=s1(t,TJ-.03,TJ+.05);const zu=s1(t,TJ+.34,TJ+.46);r.c.mund(ja*(1-zu*.55)*1.05);r.c.kopf.rotation.set(nick(t,TJ+.05,3,.26,.42)-.10*ja,0,0);r.c.position.y=TY+Math.max(0,.055*sin(PI*clamp((t-TJ+.02)/.24)))+.012*abs(sin(t*8.5))*w*(1-ja);
  mess(b,r.zeichen,t,'tisch')}};
// 7: die Figur schweigt, Uhr läuft in den roten Bereich
const s7=b=>{const r=studio(b,false),{f}=r,u=D.taschenuhr(b,{r:.082,kette:false}),TS=b.zeit(8,'Sekunde'),d=b.dauer;r.a.visible=true;
 return t=>{kamBahn(b,t,[[0,[.03,1.36,2.10],[.02,1.05,.4],41,0],[TS,[.03,1.34,1.98],[.02,1.06,.4],41,0],[d,[.03,1.33,1.90],[.02,1.07,.4],41,0]]);
  const lehn=s1(t,.75,1.35),zie=s1(t,TS+.15,TS+.75);sitz(f,0,.02,0,t,{beugen:.04+.30*lehn+.03*sin(t*8.5)*(1-s1(t,.35,.75)),drehen:.10*lehn,kopf:[-.10*lehn+.05*sin(t*8.5)*(1-s1(t,.35,.75)),.10*lehn,.05*sin(t*4.25)*(1-lehn)-.14*zie]});f.hoerer(.085*zie+.006*sin(t*9)*zie,0);
  const Tl=()=>flach(f,'l',V(.20,TY+.004,TZ-.16),{finger:V(-.35,-.05,1),flaeche:V(0,-1,0),ellbogen:V(.9,-.3,-.4)},.25,{spreiz:.2});flach(f,'r',V(-.19,TY+.004,TZ-.16),{finger:V(.35,-.05,1),flaeche:V(0,-1,0),ellbogen:V(-.9,-.3,-.4)},.25+.2*lehn,{spreiz:.2});
  const gr=s1(t,TS-.28,TS+.12);if(gr>0){Tl();const mz=f.muschel[0].getWorldPosition(V());armMisch(f,'l',Tl,()=>{const X=f._r_(1,0,0);umfass(f,'l',mz.clone().addScaledVector(X,.026),{achse:f._r_(0,.95,-.3),flaeche:X.clone().negate(),ellbogen:f._r_(1,-.8,.3)},{r:.040,f:.45,dau:.4})},gr)}else Tl();
  f.schau(t<.7?V(-.2,1.1,.8):V(.38,1.0,.72),.5);mf(f,t,[[0,'geniesst',1.4],[.45,'lauscht',1.6,.16],[1.15,'horcht',1.7,.2],[TS+.1,'bemerktz',1.6,.2],[d-.55,'angewidert',1.1,.4]]);
  r.a.kopf.rotation.y=.12*sin(t*1.7);r.c.mund(0);r.c.kopf.rotation.set(.02*sin(t*2),lerp(0,.55,kfade(t,.9,1.1,1.5,1.7))-.55*kfade(t,1.9,2.1,2.5,2.7),.05*sin(t*1.4));
  const ein=s1(t,-.05,.28);u.position.set(lerp(.62,.188,ein),1.455+.008*sin(t*3)+.006*sin(t*21)*s1(t,TS,TS+.2),TZ+.12);u.rotation.set(0,-.10,.10*sin(t*2.6)+.05*sin(t*37)*kfade(t,TS-.1,TS,TS+.35,TS+.6));u.zeiger(lerp(lerp(.01,D.GRUEN,clamp(t/TS)),.80,clamp((t-TS)/(d-TS))**.9));u.scale.setScalar(1+.10*kfade(t,TS-.08,TS+.05,TS+.2,TS+.5))}};
// 8: das späte Ja klingt wie „Keine Lust!“
const s8=b=>{const r=studio(b,false),{f}=r,u=D.taschenuhr(b,{r:.082,kette:false}),TK=b.zeit(8,'klang'),T9=b.zeit(9),d=b.dauer;
 return t=>{kamBahn(b,t,[[0,[.03,1.33,1.90],[.02,1.07,.4],41,0],[T9-.05,[.02,1.34,1.94],[.01,1.06,.4],41,0],[T9+.55,[0,1.36,2.02],[-.01,1.05,.4],41,0],[d,[0,1.36,2.06],[-.01,1.05,.4],41,0]]);
  const J=TK+.05,sn=T9-.30,zu=s1(t,sn,sn+.06),wz=feder(t,sn+.06,.02,40,12);const ek=s1(t,J+.30,J+.62);
  sitz(f,0,.02,0,t,{beugen:.34-.36*ek,drehen:.10*(1-ek),neigen:-.03*ek,kopf:[-.10-.02*ek,.10-.34*ek*(1-s1(t,T9-.1,T9+.25))+.20*sin((t-T9)*7.5)*s1(t,T9+.75,T9+1.0),-.14*(1-zu)+.10*feder(t,sn,1,26,8)]});f.hoerer(Math.max(0,.085*(1-zu)+wz),0);
  const dn=lerp(.95,.95,1),dr=s1(t,T9+.02,T9+.62);const Tr=()=>flach(f,'r',V(-.19,TY+.004,TZ-.16),{finger:V(.35,-.05,1),flaeche:V(0,-1,0),ellbogen:V(-.9,-.3,-.4)},.35,{spreiz:.2});
  // Daumen: erst waagerecht, dann kippt er langsam nach unten
  armMisch(f,'r',Tr,()=>{const a=lerp(.42,1,dr)*PI;frei(f,'r',[.215,1.17-.015*dr+.012*sin(t*7)*dr,.34],[-1,.10*dr,.12],[0,-sin(a),-cos(a)],[1,-.4+.9*dr,-.1],1,{dau:-.15})},s1(t,T9-.34,T9-.02));
  const Tl=()=>flach(f,'l',V(.20,TY+.004,TZ-.16),{finger:V(-.35,-.05,1),flaeche:V(0,-1,0),ellbogen:V(.9,-.3,-.4)},.25,{spreiz:.2});const los=s1(t,sn-.02,sn+.35);if(los<1){Tl();const mz=f.muschel[0].getWorldPosition(V());armMisch(f,'l',()=>{const X=f._r_(1,0,0);umfass(f,'l',mz.clone().addScaledVector(X,.026),{achse:f._r_(0,.95,-.3),flaeche:X.clone().negate(),ellbogen:f._r_(1,-.8,.3)},{r:.040,f:lerp(.45,.1,zu),dau:.4})},Tl,los)}else Tl();
  f.schau(t<T9?V(.38,1.0,.72):b.cam.position,.5);mf(f,t,[[0,'angewidert',1.1],[J+.1,'staunt',1.2,.12],[J+.42,'angewidert',1.7,.2]]);
  const m=s1(t,J,J+.45);r.c.mund(m*.75*(1-.7*s1(t,J+.75,J+.95)));r.c.kopf.rotation.set(nick(t,J+.40,2,.52,.34)+.30*s1(t,T9+.9,T9+1.2),-.25*s1(t,T9+.9,T9+1.2),.04*sin(t*2));
  // die fragende Figur kippt um
  const x=t-(T9+.18),fa=x<0?0:Math.min(1.45,.12*x+7.5*x*x),nb=x>.45?.14*abs(sin((x-.45)*14))*exp(-(x-.45)*6):0;r.a.rotation.set(0,.85,0);r.a.position.set(-FX,TY,FZ);if(x>0){const c=.098*FS;const w=Math.max(0,fa-nb),fr=V(cos(.60),0,sin(.60)),Q=new T.Quaternion().setFromAxisAngle(V(0,1,0).cross(fr),w),pv=V(-FX,TY,FZ).addScaledVector(fr,c);r.a.quaternion.copy(Q).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),.85));r.a.position.copy(pv).add(fr.clone().multiplyScalar(-c).applyQuaternion(Q));r.a.kopf.rotation.set(0,-1.42*s1(w,.2,1.3),0)}else r.a.kopf.rotation.set(0,.1*sin(t*2),0);
  u.position.set(.188+.4*s1(t,T9-.35,T9-.05),1.455+.008*sin(t*3),TZ+.12);u.rotation.set(0,-.10,.08*sin(t*2.6));u.zeiger(lerp(.80,.97,clamp(t/(T9)))) }};
export const A=[S('studio',6,null,null,null,s6),S('warten',8,null,null,null,s7),S('keinelust',8,'klang',null,null,s8)];
