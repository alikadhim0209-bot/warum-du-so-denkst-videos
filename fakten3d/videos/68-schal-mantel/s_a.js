// Szenen 0 bis 3: Mantel aus dem Paket, nimmt kein Ende, geizig, Schrank zu
import {T,V,kf,lerp,clamp,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,mix,strecken,hook,L,D,P,ST,M,mf,S,steh,haengt,mess,TH,PT,PR,PL,Y1,mantelGriff,zeigArm,huefte,buehne,auge} from './ort.js';
export const KA=[[0,1.55,1.42],[0,1.315,-.5],43];
export const PK=[0,TH,-.12];
export const empoert=[[0,'empoert',1.05]];
// gemeinsame Lage: Rosi hält den Mantel über dem Paket. h = Höhe des Halsansatzes
// Stoff unterhalb der Paketkante bleibt innerhalb der Wände (cx,cz = Paketmitte in Mantelmaßen, yo = Oberkante)
export const imKasten=(fn,yo,cx,cz)=>(x,y,z,i)=>{const q=fn(x,y,z,i),w=1-s1(q[1],yo+.005,yo+.10);if(w>0){const X=q[0]-cx,Z=q[2]-cz;q[0]=cx+lerp(X,.232*Math.tanh(X/.232),w);q[2]=cz+lerp(Z,.128*Math.tanh(Z/.128),w)}return q};
export const mantelImPaket=(g,h,t,o={})=>{g.position.set(o.x||0,h,-.17+(o.z||0));const fn=imKasten(ST.aufBoden(ST.gehalten({t,w:o.w||0,sack:.022,eng:.93}),TH+.012-h,.20,.115),TH+.27-h,-(o.x||0),.05-(o.z||0));g.setze(fn);g.updateMatrixWorld(true);return fn};
// Preisschild am Kragen, hängt frei vor dem Revers
export const schildAn=(mt,fn,ps,ab,dreh,nei)=>{const Q=mt.localToWorld(V(...fn(.088,.004,.083,0)));ps.setze(Q,ab,dreh,nei)};
const alles=S('0_alles',null,b=>{const r=buehne(b),R=L.rosi(b),A=L.tim(b),pk=D.paket(b),mt=ST.mantel(b),ps=ST.schild(b,'55 €',{b:.135,h:.088}),h=hook(b,'NUR 55 EURO?',{oben:.085,bis:1.62,breite:.80,akzent:'55'}),W=[...b.worte(0),...b.worte(1).slice(0,3)];pk.position.set(...PK);D.gedeck(b,{tassen:[[.46,.10],[-.52,.14]]});const T1=b.zeit(1,'alles');
  return t=>{r.tick(t);const hoch=1.18+.17*s1(t,-.25,.30)+.018*sin(t*9)*exp(-t*1.6)+.012*exp(-Math.pow((t-T1-.12)/.09,2)),kipp=.10*exp(-Math.pow((t-1.25)/.16,2));
    steh(R,[0,0,-.74],0,t,{beugen:.10-.05*s1(t,0,.4)+.05*s1(t,1.6,1.9),kopf:[.02+.05*sin(t*4),.05*sin(t*2.6),.05*sin(t*3.1)]});L.schaukel(R,t,.25);const fn=mantelImPaket(mt,hoch,t,{w:.03*sin(t*5)});mantelGriff(R,mt,fn);
    schildAn(mt,fn,ps,V(.10*sin(t*6)*exp(-t*1.2),-1,.05),lerp(2.5,-.04,s1(t,-.10,.34))+.16*sin(t*5)*exp(-t),-.05);
    R.schauFolge(t,[[0,V(0,1.52,1.6),.9],[1.35,V(-.36,1.75,-.6),.85,.22],[2.2,V(.0,1.5,1.6),.8,.25]]);mf(R,t,[[0,'empoert',1.1],[1.25,'empoert',.9,.1],[1.7,'empoert',1.25,.12]]);R.reden(t,{worte:W});
    // Tim: Arme stolz ausgebreitet, sinken
    steh(A,[-.50,0,-1.22],.42,t,{beugen:.03+.10*s1(t,1.2,2.2),kopf:[.05+.16*s1(t,1.5,2.4),0,-.05]});const u=s1(t,1.05,1.9);armMisch(A,'r',()=>frei(A,'r',[.24,1.30+.02*sin(t*5),.30],[.30,.55,.75],[-.25,.80,.45],[.8,-.8,-.1],.12,{spreiz:.3}),()=>haengt(A,'r'),u);haengt(A,'l');
    A.schauFolge(t,[[0,V(.05,1.45,-.5),.8]]);mf(A,t,[[0,'stolz',1.1],[1.0,'faellt',1.0,.35],[2.2,'gekraenkt',.9,.3]]);
    const e=s1(t,.10,2.5);b.kamera([lerp(.02,0,e),lerp(1.52,1.53,e),lerp(1.32,1.21,e)],[0,lerp(1.215,1.185,e),-.5],43,{t,wackeln:.002});b.fokus(R,{blende:.004});h(t);mess(b,pk.z,t,'0 Paket')}});
// Der Mantel nimmt kein Ende
const ende=S('1_kein_ende',1,b=>{const r=buehne(b),R=L.rosi(b),A=L.tim(b),pk=D.paket(b),mt=ST.mantel(b),ps=ST.schild(b,'55 €',{b:.135,h:.088}),sv=D.serviette(b);pk.position.set(...PK);D.gedeck(b,{tassen:[[-.52,.14]]});const T1=1.32;
  return t=>{r.tick(t);const z=[.12,.55,.98].reduce((a,x)=>a+s1(t,x,x+.26),0)/3,k=s1(t,T1,T1+.55),h=1.33+.09*z+.05*sin(PI*k);const dx=-.05*s1(t,0,.6)+.06*k;
    steh(R,[.03+.04*s1(t,0,.6),0,-.70],.10+.25*k,t,{beugen:.05-.06*z,tief:.0,neigen:.05,kopf:[-.02,0,-.10+.06*sin(t*3)]});L.schaukel(R,t,.4);mt.position.set(dx,h,-.17);let fn;const G=ST.gehalten({t,w:.22*k*(1+.25*sin((t-T1)*6)*exp(-(t-T1)*1.5)),sack:.022,eng:.95});
    const f0=imKasten(ST.aufBoden(G,TH+.012-h,.20,.115),TH+.27-h,-dx,.05);if(t<T1)fn=f0;else{const H=(x,zz)=>{const X=x+dx,Z=zz-.17;const bx=s1(.27-X,-.04,.03)*s1(X+.27,-.02,.02);return lerp(TH,TH+.275,bx*1)-h};const f1=f0,f2=ST.aufFlaeche(G,H,[.95,.30],.80),q=s1(t,T1,T1+.30);fn=(x,y,zz,i)=>{const a=f1(x,y,zz,i),c=f2(x,y,zz,i);const u=q;return[lerp(a[0],c[0],u),max(lerp(a[1],c[1],u)+.24*sin(PI*u)*clamp(-y*1.1),H(lerp(a[0],c[0],u),0)*(u>.5?1:0)-9*(u<=.5?1:0)),lerp(a[2],c[2],u)]}}
    mt.setze(fn);mt.updateMatrixWorld(true);mantelGriff(R,mt,fn);schildAn(mt,fn,ps,V(.18*sin(t*7)*exp(-Math.abs(t-T1)),-1,.05),.35+.22*sin(t*4),0);
    R.schauFolge(t,[[0,V(.0,1.5,1.2),.8],[.25,V(.15,.85,.0),.75,.25],[1.2,V(.75,.80,.2),.75,.25]]);mf(R,t,[[0,'empoert',.9],[.7,'meckert',1,.2],[1.5,'baff',.8,.2],[2.1,'meckert',1.1,.25]]);
    // Serviette: vom Saum gefegt, fliegt mit Formel vom Tisch
    const t0=T1+.30,f=Math.max(0,t-t0);if(f<=0){sv.position.set(.58,TH+.001,.10);sv.rotation.set(0,.3,0);sv.wehe(0)}else{const sz=1-exp(-f*2.2);sv.position.set(.58+1.05*sz*.55,Math.max(.02,TH+.02+.95*f-1.9*f*f),.10+.75*sz*.55);sv.rotation.set(1.6*sin(f*4)*exp(-f*.4),.3+2*f,1.1*sin(f*5+1)*Math.min(1,f*5));sv.wehe(Math.min(1,f*4),t)}
    steh(A,[-.44,0,-.88],.50,t,{beugen:.05-.16*s1(t,.9,1.4)+.05*sin(t*2),kopf:[.10,0,-.08],drehen:.05});haengt(A,'r',{vor:.05});const Kn=mt.localToWorld(V(...fn(...mt.punkt(-.02,.40,.10),0)));armMisch(A,'l',()=>haengt(A,'l'),()=>strecken(A,'l',Kn.add(V(-.20,.02,.05)),{st:.90,f:.75,je:{zei:.03,mit:.7,rin:.8,kle:.8,dau:.5},fl:V(.2,-.9,.2)}),s1(t,.35,.8)*(1-s1(t,1.25,1.6)));
    A.schauFolge(t,[[0,V(.05,1.45,-.5),.8],[.4,V(.02,1.0,-.2),.7,.25],[1.2,V(.6,.9,.1),.75,.25]]);mf(A,t,[[0,'faellt',1],[.4,'fleht',1,.25],[1.3,'schreck',.9,.2],[2.0,'peinlich',1.1,.3]]);
    const e=s1(t,0,2.5);b.kamera([lerp(.62,.80,e),1.54,lerp(1.62,1.52,e)],[lerp(-.04,.02,e),lerp(1.22,1.16,e),-.42],45,{t,wackeln:.002});b.fokus(R,{blende:.003});mess(b,pk.z,t,'1 Paket')}},'Tante');
const max=Math.max;
// "Bist du geizig!": Finger tippt auf Tims Oberarm
const geizig=S('2_geizig',2,b=>{const r=buehne(b),R=L.rosi(b),A=L.tim(b),W=b.worte(2).slice(0,3),TT=[b.zeit(2,'Bist')+.10,b.zeit(2,'geizig')+.02];D.gedeck(b,{});
  return t=>{r.tick(t);const ti=TT.reduce((a,x)=>a+exp(-Math.pow((t-x)/.055,2)),0);
    steh(A,[-.42,0,-.80],.50,t,{beugen:.02,neigen:.03*ti,kopf:[.20,0,-.10]});haengt(A,'r');haengt(A,'l');A.updateMatrixWorld(true);
    steh(R,[.10,0,-.66],-1.05,t,{beugen:.02,tief:-.015,kopf:[-.16,0,.06*sin(t*6)]});haengt(R,'l');L.schaukel(R,t,.3);const Z=A.k.oa_l.getWorldPosition(V()).lerp(A.k.ua_l.getWorldPosition(V()),.42).add(V(.052,.01,.030));kuppe(R,'r',Z.add(V(.075*(1-ti*.96),.012*(1-ti),.03*(1-ti))),{finger:V(-.93,.12,-.22).normalize(),flaeche:V(-.1,-.95,.2),ellbogen:V(.5,-.9,.3)});
    R.schau(auge(A),.9);mf(R,t,[[0,'meckert',1.1]]);R.reden(t,{worte:W});A.schauFolge(t,[[0,V(.05,1.45,-.6),.7],[.12,Z,.75,.14]]);mf(A,t,[[0,'fleht',.8],[.2,'gekraenkt',1.15,.2]]);
    b.kamera([.02-.05*t,1.62,.95],[-.13,1.54,-.76],40,{t,wackeln:.003});b.fokus(A,{blende:.004})}});
// Schranktür mit der Hüfte zu
const schrank=S('2b_schrank',2,b=>{const r=buehne(b,{schrank:[2.6,1.7]}),R=L.rosi(b),A=L.tim(b),mt=ST.mantel(b);const s0=r.stange(.03);mt.position.set(s0.x,s0.y-.101+.0,s0.z);mt.rotation.y=.35;ST.buegel(b,mt);mt.setze(ST.gehalten({sack:.01,eng:.86}));D.gedeck(b,{});const T1=.42;
  return t=>{r.tick(t);const zu=clamp(t/T1),w=lerp(1.75,0,zu*zu*(1.6-.6*zu)),pr=t>T1?.035*exp(-(t-T1)*9)*abs(sin((t-T1)*26)):0;r.schrankAuf(0,w+pr);mt.rotation.z=.05*sin(t*8)*exp(-t);
    b.kamera([.15-.10*s1(t,0,.8),1.52,.55],[-.58,1.18,-1.9],44,{t,wackeln:.003});
    const hd=r.fl[1],hin=s1(t,0,T1);const bx=lerp(-.10,-.42,hin),bz=lerp(-1.10,-1.58,hin);steh(R,[bx,0,bz],2.3+.35*sin(t*2),t,{neigen:-.10*exp(-Math.pow((t-T1)/.12,2)),kopf:[.05,-.5*hin,0]});L.schaukel(R,t,.6);
    haengt(R,'l');const G=hd.localToWorld(V(-(hd.bw-.045),.98,.045));umfass(R,'l',G,{achse:Y1,flaeche:hd.getWorldDirection(V()).multiplyScalar(-1),ellbogen:R._r_(.8,-.5,-.2)},{r:.012,f:.75});huefte(R,'r');
    R.schau(V(-.2,1.45,.6),.7);mf(R,t,[[0,'meckert',1.1],[.7,'schnute',1.2,.15]]);
    steh(A,[-.98,0,-1.05],.75,t,{beugen:.10,kopf:[.28,0,-.05]});haengt(A,'l',{vor:.14});haengt(A,'r',{vor:.14});A.schau(V(-.3,.9,-1.2),.7);mf(A,t,[[0,'gekraenkt',1.2]]);b.fokus(R,{blende:.003})}},'Sein',-.53);
export default{alles,ende,geizig,schrank};
