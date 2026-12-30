import {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,umfass,flach,frei,kuppe,kneif,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,s1,haut,achsen,mix,L,SH,D,K,S,haeng,wo,steh,geh,mess,nick,pulse,nach,kopfP,hz,mf,zehen,legS,marke} from './platz.js';
import {brache,hochgras} from './brache.js';import {Fuchs} from './fuchs.js';
const paar=b=>[SH.schuh(b,'latsche',SH.F1.blau),SH.schuh(b,'latsche',SH.F1.blau,{seite:'r'})];
// Latschen hüpfen über den Halmspitzen: Ort, Richtung der Spitzen, Takt
const huepfL=(l,r,P,yaw,ph,k=1,am=.040)=>{for(const [g,s,o] of [[l,1,0],[r,-1,.5]]){const h=abs(sin(PI*(ph+o*.5)));g.position.copy(P).add(V(.066*s,am*h*k,0).applyAxisAngle(V(0,1,0),yaw));g.rotation.set(-.16*cos(PI*(ph+o*.5)*2)*k,yaw,.10*s*k,'YXZ');g.updateMatrixWorld(true)}};
export default [
// 11 lauert hinter dem Holzschild
S('lauert',7,'finden!',0,.98,b=>{const O=brache(b,{box:[-2.0,2.4,-2.2,2.2],n:900,aus:(x,z)=>(abs(x)<.62&&z<.10&&z>-1.0)||(abs(x)<.55&&z>1.35)||(abs(x)<.56&&z>=.1&&z<.22),ziel:[0,.8,0],weite:3}),s=D.schild(b),m=L.oskar(b,{zeichen:false}),e=b.dauer,li=b.punkt([.8,1.3,1.8],'#ffd9b0',2.2,4);
  return t=>{const p=s1(t,.25,e-.25),X=lerp(1.75,.55,p),Z=lerp(1.75,.55,p);O.gras.setze(t,[{x:X,z:Z,r:.26,k:.55,zit:.12},{x:X+.35,z:Z+.35,r:.30,k:.30,zit:.05}]);kamBahn(b,t,[[0,[.42,1.02,3.35],[.02,.93,0],36],[b.dauer,[.34,1.02,2.85],[.02,.95,0],35]]);
    const du=s1(t,.0,.30)-.35*pulse(t,[1.0],.12,.2);K.hocke(m,.02,-.42,.05,t,{k:lerp(.55,.80,du),beug:.10,kopf:[-.05,.10*sin(t*1.7),0]});for(const [n,q] of [['l',1],['r',-1]]){const P=V(.02+q*.27,.985,-.005);flach(m,n,P,{finger:V(-q*.12,.05,1),flaeche:V(0,-1,.05),ellbogen:m._r_(q*.9,-.5,-.3)},.42,{dau:.2},.062,.014)}
    m.schau(V(X,.35,Z),.9);mf(m,t,[[0,'gespannt',1],[.9,'angst',.9,.2]]);b.fokus(m.k.kopf,{blende:.3});mess(b,s.zeichen,t,'Schild')}}),
// 12 die Badelatschen laufen durchs Gras
S('latschen',8,'Am',0,-.06,b=>{const C=1.7,O=brache(b,{box:[-.6,4.0,-2.4,2.3],n:1050,aus:(x,z)=>(abs(x-C)<.34&&abs(z+.35)<.40)||(abs(x-C)<.55&&z>1.75),ziel:[C,.7,.4],weite:3}),m=L.oskar(b),[l,r]=paar(b),li=b.punkt([C+.7,1.3,2.0],'#ffd9b0',2.0,4),T1=b.zeit(8,'Badelatschen'),T2=b.zeit(8,'Gras!'),e=b.dauer,HG=hochgras(b,{box:[C-1.5,C+1.5,.22,.52],n:330,h:.66,saat:50});
  return t=>{const x=kf(t,[[0,C-.95],[T1-.05,C-.12],[T1+.75,C-.08],[e-.25,C+.50],[e,C+.56]]),z=.70,geht=t<T1-.05||t>T1+.75,hop=1-.85*s1(t,T1-.10,T1+.05)*(1-s1(t,T1+.70,T1+.85));O.gras.setze(t,[{x,z:z-.05,r:.26,k:.14,zit:.06*hop},{x:x-.35,z:z-.25,r:.30,k:.20,zit:.04}]);HG.setze(t,[{x,z:z-.2,r:.22,k:.10,zit:.07*hop},{x:x-.35,z:z-.25,r:.30,k:.16,zit:.04}]);
    huepfL(l,r,V(x,.455,z),lerp(1.15,.75,s1(t,T1-.1,T1+.2)),t*2.9,hop);
    kamBahn(b,t,[[0,[C-.22,.60,3.10],[C-.18,.565,.2],36],[T1,[C-.05,.60,3.0],[C-.02,.565,.2],35],[b.dauer,[C+.18,.60,2.95],[C+.10,.565,.2],35]]);
    const re=s1(t,T1+.85,T1+1.10)*(1-s1(t,T2+.62,T2+.90)),vo=s1(t,T2+.75,T2+1.05);K.hocke(m,C,-.38,.0,t,{k:lerp(.62,.52,vo),beug:.06+.10*vo,kopf:[.04-.06*re,0,.05*sin(t*22)*re]});
    for(const [n,q] of [['l',1],['r',-1]]){const A=achsen(m),au=haut(m,q*.33,7.05,.028).add(A.li.clone().multiplyScalar(.006*sin(t*26)));armMisch(m,n,()=>frei(m,n,[.26,.78,.30],[-.2,.1,1],[-.4,-.7,-.2],[.7,-.7,-.3],.3),()=>flach(m,n,au,{finger:A.auf.clone().multiplyScalar(.75).addScaledVector(A.li,-q*.65),flaeche:A.vor.clone().negate(),ellbogen:m._r_(q*.9,-.8,.3)},.95,{dau:.6},.058,.02),re)}
    m.schau(l.position.clone().lerp(r.position,.5),.95);mess(b,b._marken[0],t,'Shirt');mf(m,t,[[0,'verdutzt',1],[T1-.1,'staunt',1.1,.15],[T1+.80,'kneift',1,.15],[T2+.68,'schreck',1.05,.12]]);b.fokus(re>.3?m.k.kopf:mix(V(x,.6,z),kopfP(m),.45),{blende:.20})}}),
// 13 „Im Maul von einem Fuchs!“
S('fuchs',9,'Im',0,-.06,b=>{const O=brache(b,{box:[-1.7,1.7,-3.6,.4],n:820,aus:(x,z)=>(abs(x)<.13&&z>-1.75&&z<-.95)||(z>-.40&&x<.95)||(x>.25&&z>-.45),ziel:[0,.4,-1.2],weite:2.4}),f=new Fuchs(b,{dicht:.75}),[l,r]=paar(b),li=b.punkt([-.7,1.0,.6],'#ffe0bc',1.7,3.4),TF=b.zeit(9,'Fuchs!');b.s.add(f);
  return t=>{const ua=s1(t,TF-.45,TF-.08),u=s1(t,TF-.06,TF+.20),FX=.0,FZ=-1.42,zu=s1(t,TF,b.dauer);f.visible=u>.10;O.gras.setze(t,[{linie:[.34,1.1,.04,-1.42],r:.50,k:1.45*u,z0:-1.20},{x:.0,z:-1.3,r:.40,k:.25*(1-u),zit:.10*(1-u)+.03*pulse(t,[TF],.1,.3)}]);
    kamBahn(b,t,[[0,[.16,.66,1.30],[.0,.46,-1.3],33],[TF-.34,[.16,.66,1.24],[.0,.45,-1.3],33],[TF+.10,[.14,.60,1.02],[.02,.30,-1.4],31],[b.dauer,[.13,.58,.92],[.085,.29,-1.4],31]]);
    f.position.set(FX,0,FZ);f.rotation.y=.42;const ne=.26*s1(t,TF+.75,TF+1.05);f.stell({t:t+1,maul:.85,neig:ne,dreh:-.42+.05*sin(t*1.2),nick:.02,hals:.04,ohr:[1,1-.5*pulse(t,[TF+1.35],.08,.18)],blick:[.05,0],lid:.80});f.updateMatrixWorld(true);
    if(ua<.98){huepfL(l,r,V(0,.395,-1.25),lerp(1.5,1.2,t),t*2.9,1-ua);if(ua>0){const P=[l,r].map(g=>[g.position.clone(),g.quaternion.clone()]);f.traegtLatschen(l,r,legS);[l,r].forEach((g,i)=>{const p=g.position.clone(),q=g.quaternion.clone();g.position.copy(P[i][0]).lerp(p,ua);g.quaternion.copy(P[i][1]).slerp(q,ua);g.updateMatrixWorld(true)})}}else f.traegtLatschen(l,r,legS,.03*sin(t*2.4));
    b.fokus(u>.3?f.ko:l,{blende:.32})}}),
// 14 „Hinterher!“
S('hinterher',10,'Hinterher!',0,-.06,b=>{const O=brache(b,{box:[-2.4,2.6,-2.0,-.62],n:420,ziel:[.2,.5,0],weite:3,buesche:true}),f=new Fuchs(b,{dicht:.7}),m=L.oskar(b,{zeichen:false}),A=D.ast(b,{n:30,r:.042,farbe:'#8a6a4a',blaetter:34}),la=D.laubflug(b,{n:44}),li=b.punkt([-.2,1.5,2.0],'#ffe0bc',2.2,4.5);b.s.add(f);f.traverse(o=>{if(o.isMesh)o.visible=false});f.sw.traverse(o=>{if(o.isMesh)o.visible=true});
  const bu=[];for(const [x,z,h,w,c] of [[1.42,.36,1.25,1.1,'#5f8538'],[1.50,-.35,1.45,1.3,'#547c34'],[-1.7,-1.15,1.8,1.7,'#5a8238'],[-.35,-1.45,2.0,1.9,'#628a3c'],[.9,-1.35,2.1,1.8,'#547c34'],[2.6,-.5,2.0,1.8,'#5f8538']]){const g=new T.Group();g.position.set(x,0,z);b.s.add(g);W.busch(b,{pos:[0,0,0],hoehe:h,breit:w,dicht:60,farbe:c,eltern:g});bu.push(g)}
  const T1=1.02,T2=b.dauer-1.02,T3=T2+.52,XH=-.06;
  return t=>{O.gras.setze(t);kamBahn(b,t,[[0,[-.02,.80,4.55],[.0,.50,0],36],[T1,[.0,.78,4.35],[.0,.49,0],36],[T2,[.05,.78,4.35],[.05,.50,0],36],[b.dauer,[.42,.78,4.40],[.42,.50,0],36]],{schuettel:.008*pulse(t,[T3],.05,.25)});
    f.position.set(1.22+1.1*stufe(.05,.80,t),0,.02);f.rotation.y=PI/2;f.stell({t:t*2,wedel:.6});f.sw.visible=t<.8;
    const v=t<T1?lerp(-.36,XH-.02,s1(t,-.35,T1)):t<T2?XH+.03*sin((t-T1)*7):XH+.70*(t-T2)+.75*(t-T2)**2,s=t<T1?(v+.36):.30+(t-T1)*.75;const flug=t>T2?Math.max(0,.30*sin(PI*clamp((t-T2)/.55))):0;K.kriecht(m,v,.02,PI/2,t,s,{kopf:t>T2?-.25:-.60,y:flug*.55});
    // Ast hakt hinten in den Jackenkragen, biegt sich, schnellt zurück
    const Ha=m.k.brust.localToWorld(V(0,.17,-.105)),W0=V(-.86,-.05,-.34),ru=V(-.10,1.05,-.05);const h=s1(t,T1-.42,T1-.22)*(t<T2?1:0),x=t-T2;let S_=ru.clone();if(h>0)S_.lerp(Ha,h);if(x>0){const k=exp(-x*3.2)*cos(x*17);S_=ru.clone().add(V(.55*k,-.30*k,.10*k))}S_.add(V(0,.02*sin(t*2),0));const M=W0.clone().lerp(S_,.45).add(V(-.16,.50,-.06));A.setze([W0,W0.clone().lerp(M,.55).add(V(-.05,.22,-.02)),M,S_],t,x>0?exp(-x*3)*.5:.04+.12*h);
    const wa=t>T3-.1?exp(-(t-T3+.1)*3.5)*sin((t-T3+.1)*26)*.16:(t<.9?.05*sin(t*24)*(1-t/.9):0);bu[0].rotation.z=wa;bu[1].rotation.z=-wa*.8;m.visible=v<1.9;la(t,T3-.12,V(1.10,.62,.45),{v:2.4,weit:1.2});
    m.schau(V(3,.45,.1),.7);mf(m,t,[[0,'held',1],[T1-.05,'verdutzt',1,.1],[T1+.30,'hektik',1.2,.15],[T2,'schreck',1.2,.06]]);b.fokus(m.k.kopf,{blende:.25})}}),
];
const kopfP2=f=>f.ko.getWorldPosition(V());
