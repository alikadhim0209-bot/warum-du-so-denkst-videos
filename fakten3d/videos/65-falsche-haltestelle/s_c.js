// Bild 13 bis 18: seine Frau, Apfelkuchen, die Augen in der Hecke, Kaffee, der gelogene Bus, der leere Fahrplan
import {T,V,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,L,D,P,mf,S,steh,haengt,mess,geht,sitzt,dameSitzt,mannSitzt,halt,auge,W,DX,MX,MAST,ST,SITZ,O,becherHalt,taschHand,kurve} from './ort.js';
const KEHR={mastOpt:{kehrt:1}},FO={z:[-1.3,1.3]};
// ---------- Bild 13: Wie ist denn Ihre Frau so? Da wird er leise
const frau=S('13_frau',19,b=>{const r=P.platz(b,{weite:6,mast:0,fallOpt:FO}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.55}),ta=D.tasche(b,{zeichen:false}),W1=b.worte(19).slice(0,6),T1=b.zeit(19,'Da')-.10;
  return t=>{r.tick(t+33);const u=s1(t,T1-.2,T1+.7);mannSitzt(M,st,t+33,{yaw:-.08,op:{beugen:.05+.09*u,kopf:[.02*u,0,.05*u]},dreh:.9*sin(t*1.5)*(1-.6*u),G:[.0,.74,.31],A:[-.25,.86,.40]});dameSitzt(A,ta,t+33,{yaw:.12,op:{drehen:.10,kopf:[0,0,-.05]}});
    M.schauFolge(t,[[0,V(3,1.2,4),.7],[.35,auge(A),.9,.35],[T1-.12,st.localToWorld(V(0,.24,0)),.75,.55]]);mf(M,t,[[0,'normal',1],[.4,'verwirrt',.5,.3],[T1-.1,'leise',1.25,.55]]);
    A.schau(auge(M),.9);mf(A,t,[[0,'sanft',1.1]]);A.reden(t,{worte:W1,staerke:.8});
    if(t<T1){kamBahn(b,t,[[0,[.42,1.30,1.72],[-.30,1.15,.05],33],[1.6,[.36,1.30,1.60],[-.32,1.16,.05],32]],{t:t+33});b.fokus(auge(A),{blende:.006})}
    else{kamBahn(b,t-T1,[[0,[.06,1.24,1.62],[.40,1.14,.08],32],[1.3,[.12,1.23,1.42],[.40,1.14,.08],31]],{t:t+33});b.fokus(auge(M),{blende:.007})}}});
// ---------- Bild 14: Keine backt so guten Apfelkuchen
const keine=S('14_keine',20,b=>{const r=P.platz(b,{weite:6,mast:0,fallOpt:FO}),M=L.mann(b),A=L.dame(b),st=D.strauss(b,{k:.55}),ta=D.tasche(b),W1=b.worte(20).slice(0,5),T1=b.zeit(20,'Apfelkuchen')+.02;
  return t=>{r.tick(t+36);const a=t<T1;const h=s1(t,-.45,.32);mannSitzt(M,st,t+36,{yaw:-.08,op:{beugen:.13-.07*h,kopf:[-.05*h,0,.05]},G:[.02,lerp(.74,.90,h),.31],A:[-.10,.95,.18],dreh:.2*sin(t*1.3)});dameSitzt(A,ta,t+36,{yaw:.05});
    M.schauFolge(t,[[0,st.localToWorld(V(0,.22,0)),.6],[.22,V(1.6,1.62,4),.7,.45],[1.55,st.localToWorld(V(0,.22,0)),.55,.4]]);mf(M,t,[[0,'leise',1],[.35,'schwaermt',1.15,.5]]);M.reden(t,{worte:W1,staerke:.85});
    const k=t-T1;A.schauFolge(t,[[0,auge(M),.88],[T1+.22,V(-2.6,1.25,3.4),.92,.20]]);mf(A,t,[[0,'sanft',1],[T1+.12,'ertappt',1.1,.12],[T1+.62,'unschuld',1,.3]]);
    if(a){kamBahn(b,t,[[0,[.80,1.30,1.10],[.40,1.20,.10],33],[1.7,[.74,1.31,.98],[.40,1.22,.10],33]],{t:t+36});b.fokus(auge(M),{blende:.007})}
    else{kamBahn(b,k,[[0,[-.52,1.24,1.78],[-.36,.93,.05],33],[1.1,[-.52,1.24,1.62],[-.38,.95,.05],33]],{t:t+36});b.fokus(auge(A),{blende:.007})}}});
// ---------- Bild 15: Da raschelt die Hecke. Zwei Augen
const HX=1.42,HY=1.462,HB=.42;
const hecke=S('15_hecke',20,b=>{const T1=b.zeit(21)-.12,Tr=b.zeit(20,'raschelt')-.12,Tb=b.zeit(21,'beobachtet');const r=P.platz(b,{weite:6,mast:0,linde:1,fallOpt:FO,eng:1,hecke:[HX+HB,P.LUX[0]]}),M=L.mann(b),A=L.dame(b),F=L.pflege(b),st=D.strauss(b,{k:.6}),ta=D.tasche(b,{zeichen:false});
  const E=new W.Bauer(b,5);W.hecke(E,{l:5.6,h:P.HH,t:.66,pos:[HX-HB-2.8,0,P.HZ],farbe:'#5f7f33',dicht:70});b.s.add(E.ende());const E2=new W.Bauer(b,6);W.hecke(E2,{l:2*HB+.3,h:P.HH,t:.62,pos:[HX,0,P.HZ],farbe:'#5f7f33',dicht:80});const zu=E2.ende();b.s.add(zu);const rw=b.flaeche?null:0;const rm=new T.Mesh(new T.PlaneGeometry(1.6,2.4),b.mat('#33461f',{rau:1}));rm.position.set(HX,1.2,P.HZ-.42);b.s.add(rm);
  // Blätter vor dem Gesicht: lassen einen Schlitz für die Augen frei und gehen auf „beobachtet“ weiter auseinander
  const lg=P.laubGeo(),lm=b.mat('#6d9038',{rau:.7});lm.side=T.DoubleSide;const zit=t=>{let s=0;for(const [a,l,e] of [[Tr,.55,1],[T1+.1,.35,.5],[Tb-.1,.5,.8]])if(t>a)s+=e*exp(-(t-a)/l)*(1-exp(-(t-a)*30));return s};
  const N=1100,I=b.viele(N,lg,lm,(i,t)=>{const o=.017+.009*s1(t,T1+.25,T1+.6)+.007*s1(t,Tb-.05,Tb+.25);let x=(zufall(i,2)-.5)*.56,y=(zufall(i,3)-.5)*.78;const ov=(x/.115)**2+(y/o)**2;const sg=y<0?-1:1;const f=clamp(1.5-ov/1.6);y+=sg*f*o*1.25;if((x/.10)**2+(y/o)**2<1)return null;const z=zit(t);return{p:[HX+x+.012*z*sin(t*46+i),HY+y+.010*z*sin(t*39+i*2),P.HZ+.20+.16*zufall(i,4)],r:[-.5+1.0*zufall(i,5)+.5*z*sin(t*41+i),(zufall(i,6)-.5)*1.7,zufall(i,7)*6.28],s:.034+.022*zufall(i,8)}},{schatten:true}),c=new T.Color();for(let i=0;i<N;i++)I.setColorAt(i,c.set(['#ffffff','#cfe0a0','#b8d080','#f0e0a0'][i%4]).multiplyScalar(.55+.4*zufall(i,9)));
  // Laub fliegt aus der Hecke
  const fl=b.viele(26,lg,lm,(i,t)=>{const z=t-Tr-.35*zufall(i,3);if(z<0)return null;const k=(1-exp(-2*z))/2;return{p:[HX+(zufall(i,4)-.5)*.9+.5*(zufall(i,5)-.5)*k,Math.max(.01,1.75+.3*zufall(i,6)+1.2*k-.62*z-.9*z*z),P.HZ+.36+1.6*k*zufall(i,7)],r:[z*6+i,z*4,i],s:.05}},{schatten:true});
  const li=new T.PointLight('#ffdca8',.9,1.6,1.6);li.position.set(HX-.35,HY+.12,P.HZ+.75);b.s.add(li);
  return t=>{r.tick(t+38);const z=t>=T1;zu.visible=!z;I.visible=rm.visible=z;I.setze?.(t);fl.setze?.(t);mannSitzt(M,st,t+38,{op:{beugen:.05,drehen:.38*s1(t,Tr+.12,Tr+.5)}});dameSitzt(A,ta,t+38,{op:{drehen:.12*s1(t,Tr+.2,Tr+.6)}});
    M.schauFolge(t,[[0,st.localToWorld(V(0,.2,0)),.6],[Tr+.10,V(HX,1.6,P.HZ),.95,.28]]);mf(M,t,[[0,'schwaermt',.8],[Tr+.08,'lauscht',1.25,.18]]);A.schauFolge(t,[[0,V(-1,1.2,4),.7],[Tr+.22,V(HX,1.6,P.HZ),.85,.3]]);mf(A,t,[[0,'unschuld',1],[Tr+.35,'schmunzelt',.6,.3]]);
    steh(F,HX,P.HZ-.10,0,t,{beugen:.02});F.visible=z;const dy=HY-auge(F).y;F.position.y+=dy;F.updateMatrixWorld(true);F.schauFolge(t,[[0,V(.4,1.3,.1),.25],[Tb+.12,V(-.5,1.3,.1),.25,.22],[Tb+.52,V(.9,1.4,.3),.25,.22]]);mf(F,t,[[0,'lauscht',.9],[Tb+.4,'schmunzelt',.8,.3]]);
    if(!z){kamBahn(b,t,[[0,[-.30,1.34,3.05],[.42,1.30,-.2],41],[1.2,[-.18,1.36,2.85],[.62,1.36,-.4],40]],{t:t+38});b.fokus(mix(auge(M),V(HX,1.7,P.HZ),s1(t,Tr+.2,Tr+.6)),{blende:.0035})}
    else{const k=t-T1;kamBahn(b,k,[[0,[HX-.10,HY+.02,-.72],[HX,HY-.035,P.HZ],24],[1.7,[HX-.05,HY+.01,-.90],[HX,HY-.03,P.HZ],21]],{t:t+38});b.fokus(auge(F),{blende:.0045})}}},'Da');
// ---------- Bild 16: Sie kommt näher! Mit Kaffee?
const WEG=kurve([[4.42,-2.7],[4.33,-1.3],[3.2,.05],[1.7,.68],[.65,.72],[.04,.88]]),WL=WEG.getLength();
export const pflegeSteht=(F,t,op={})=>steh(F,.04,.88,PI,t,op);
const kaffee=S('16_kaffee',22,b=>{const T1=b.zeit(23)-.10,r=P.platz(b,{frei:1,weite:7,mast:0,fallOpt:FO,tor:1}),M=L.mann(b),A=L.dame(b),F=L.pflege(b),st=D.strauss(b,{k:.6}),ta=D.tasche(b,{zeichen:false}),b1=D.becher(b),b2=D.becher(b,{zeichen:false});
  return t=>{r.tick(t+41);const z=t>=T1,s=z?2.75+(t-T1)*.95:.55+t*1.18;const u=clamp(s/WL,0,1),p=WEG.getPointAt(u),d=WEG.getTangentAt(u),yaw=Math.atan2(d.x,d.z);geht(F,p.x,p.z,yaw,s,{laenge:.56,beugen:.03});F.position.y=.0;F.updateMatrixWorld(true);
    const wi=.006*sin(t*11);becherHalt(F,'l',b1,F._p(.115,1.20+wi,.30),{yaw:F.rotation.y-.56,ell:[.75,-.9,-.3]});becherHalt(F,'r',b2,F._p(-.125,1.16-wi,.31),{yaw:F.rotation.y+.1,ell:[-.75,-.9,-.3]});b1.dampf(t+3);b2.dampf(t+5.3);
    F.schau(z?V(.3,1.3,.2):auge(M),.6);mf(F,t,[[0,'ahnt',.5],[T1-.1,'freundlich',1.15,.3]]);
    mannSitzt(M,st,t+41,{op:{beugen:.05,drehen:.36}});dameSitzt(A,ta,t+41,{op:{drehen:.15}});M.schau(auge(F),.92);A.schau(auge(F),.85);mf(M,t,[[0,'lauscht',1.2]]);mf(A,t,[[0,'sanft',1]]);
    if(!z){kamBahn(b,t,[[0,[-.70,1.50,2.70],[3.3,1.14,-.75],31],[1.1,[-.45,1.48,2.55],[2.95,1.16,-.45],30]],{t:t+41});b.fokus(mix(auge(M),auge(F),s1(t,.05,.45)),{blende:.0035})}
    else{const k=t-T1,B=F.position.clone(),q=(x,y,zz)=>F._p(x,y,zz).toArray();const ti=s1(k,.40,.85);b.kamera(q(lerp(-.34,-.30,ti),lerp(1.30,1.42,ti),lerp(.98,1.11,ti)),q(lerp(.09,.05,ti),lerp(1.25,1.325,ti),.24),lerp(36,38,ti),{t:t+41,wackeln:.003});b.cam.updateMatrixWorld(true);b.fokus(mix(b1.localToWorld(V(0,.06,.04)),auge(F),ti),{blende:.0025});mess(b,b1.zeichen,t,'16 Becher')}}});
// ---------- Bild 17: „Der nächste Bus kommt später!“
const spaeter=S('17_spaeter',24,b=>{const Tn=b.zeit(24,'kommt')+.02,r=P.platz(b,{weite:7,mast:0,fallOpt:FO}),M=L.mann(b),A=L.dame(b),F=L.pflege(b),st=D.strauss(b,{k:.65}),ta=D.tasche(b,{zeichen:false}),b1=D.becher(b),b2=D.becher(b,{zeichen:false}),W1=b.worte(24).slice(0,5);
  return t=>{r.tick(t+43);const z=t>=Tn,k=t-Tn;mannSitzt(M,st,t+43,{beide:false,op:{beugen:.04},G:[.09,.68,.28],A:[.35,.82,.35]});dameSitzt(A,ta,t+43);pflegeSteht(F,t,{beugen:.16-.12*s1(t,.35,.8)});F.visible=b2.visible=!z;
    const Ub=M._p(-.10,z?lerp(1.035,1.085,s1(k,.0,.5)):1.02,z?.27:.33);becherHalt(M,'r',b1,Ub,{yaw:z?.56:.3,ell:[-.8,-.85,-.1]});b1.dampf(t+3);
    const lo=s1(t,.10,.50);armMisch(F,'r',()=>flach(F,'r',Ub.clone().add(V(-.052,.075,.0)),{finger:F._r_(.2,.1,1),flaeche:F._r_(-1,0,.1),ellbogen:F._r_(-.8,-.9,-.2)},.25),()=>haengt(F,'r'),lo);
    becherHalt(F,'l',b2,F._p(.17,1.04,.30),{yaw:PI});b2.dampf(t+5);
    F.schauFolge(t,[[0,auge(M),.9],[.62,auge(A),.9,.28]]);mf(F,t,[[0,'freundlich',1.1],[.60,'schalk',.9,.3]]);F.reden(t,{worte:W1});
    M.schauFolge(t,[[0,auge(F),.9],[Tn+.30,b1.localToWorld(V(0,.12,0)),.5,.35]]);mf(M,t,[[0,'freundlich',1],[.25,'strahlt',1.05,.3]]);A.schau(auge(F),.88);mf(A,t,[[0,'sanft',1],[.7,'schmunzelt',1,.3]]);
    if(!z){kamBahn(b,t,[[0,[1.30,1.50,-.62],[.10,1.34,.80],38],[1,[1.22,1.50,-.58],[.08,1.36,.80],37]],{t:t+43});b.fokus(auge(F),{blende:.005})}
    else{kamBahn(b,k,[[0,[.73,1.22,1.02],[.335,1.150,.17],33],[.9,[.72,1.22,1.01],[.335,1.155,.17],33]],{t:t+43});b.fokus(mix(auge(M),b1.localToWorld(V(0,.06,.04)),.6),{blende:.0028});mess(b,b1.zeichen,t,'17 Becher')}}});
// ---------- Bild 18: Stimmt nicht! Hier hält nie ein Bus
const nie=S('18_nie',24,b=>{const Tn=b.zeit(25,'nie'),r=P.platz(b,{weite:6,mastOpt:{zeichen:false},fallOpt:{z:[1.6,3]},fall:16});
  const bl=D.losBlatt(b,1,(i,t)=>{const q=t-Tn;if(q<-.2)return null;const u=q+.2;return{p:[MAST.x+.16+.05*sin(u*4),1.93-.55*u,MAST.z+.11],r:[.3*sin(u*6),.4*sin(u*5),u*2.4]}},{s:.07});
  return t=>{r.tick(t+45);const w=t-Tn;r.M.schlag(w,.55,1);bl.setze(t);
    if(w<0)kamBahn(b,t,[[0,[MAST.x-.62,.55,MAST.z+1.35],[MAST.x,2.02,MAST.z],48],[1.6,[MAST.x-.36,.80,MAST.z+1.42],[MAST.x+.01,2.06,MAST.z],42]],{t:t+45});
    else{const e=exp(-w*9);kamBahn(b,w,[[0,[MAST.x+.02,1.62,MAST.z+1.20],[MAST.x,1.50,MAST.z],33],[.95,[MAST.x+.01,1.60,MAST.z+1.02],[MAST.x,1.51,MAST.z],32]],{t:t+45,wackeln:.003});b.cam.position.x+=.014*e*sin(w*70);b.cam.position.y+=.012*e*cos(w*62);b.cam.updateMatrixWorld(true)}
    b.fokus(w<0?V(MAST.x,2.28,MAST.z+.05):V(MAST.x,1.56,MAST.z+.05),{blende:.006})}},'Stimmt');
export default {frau,keine,hecke,kaffee,spaeter,nie};
