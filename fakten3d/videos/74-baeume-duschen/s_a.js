// Bilder 1–6: Dusche, Absicht, Eis (in s_e), Bernd entsetzt, Resi geht, Haustür
import {T,V,W,kf,lerp,clamp,stufe,zufall,umfass,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,D,ort,strahlAuf,eisMat,M,S,kopf,stell,reden,haeng,haltBecher,atem,wa,we,DAUER} from './ort.js';
const E=[];const G=PI/180;
// ---------- Drehen am Rad. x = Sekunden seit dem Schnitt (Bild 1 beginnt mitten in der Drehung), liefert Radwinkel
const X0=.26;export const ruck=x=>{const u=clamp((x+X0)/.62);return lerp(72,-42,1-Math.pow(1-u,2.4))*G};
export const KAM0=[[.05,1.46,1.96],[.02,1.375,0],37.5],KAMW=[[.16,1.34,3.55],[.12,1.03,0],41];
// Hände am Kranz: Winkel a der linken Hand (Bild rechts), rechte Hand gegenüber
export function radGriff(m,r,a,n){const s=n==='l'?1:-1,w=n==='l'?a:a+PI,P=r.punkt(w),c=cos(w),si=sin(w);umfass(m,n,P,{achse:r.tang(w).multiplyScalar(1),flaeche:V(-c*.45,-si*.45,.85),ellbogen:m._r_(s*1,-.55,-.15)},{r:.015,f:.78,dau:.55,d:.006})}
// Körper beim Reißen
export const radKoerper=(m,t,a,o={})=>{const k=(a/G-15)/57;stell(m,0+.03*k,-.17,0);m.stehen(t,{beugen:.10+.05*abs(k),drehen:-.16*k,neigen:-.10*k,tief:.045+.02*abs(k),atem:sin(t*5),...o});m.fuss('l',V(.19,0,-.10),{drehung:.3});m.fuss('r',V(-.20,0,-.26),{drehung:.3})};
const DU=wa(0,'duscht'),E0=wa(1)-.10;
E.push(S('dusche',0,b=>{const O=ort(b,{ziel:[0,1.2,-1.5],weite:7,nah:[0,-2.2],regen:(q,i)=>({an:[-.55,-.42,.25,.75,.2,.05,.6,.7,3,3,3,3][i]}),bernd:'an',hahn:null,zwerg:false,ohneHaus:true});const m=L.resiNacht(b),hk=hook(b,'Spinnt die?',{oben:.085,bis:1.9,breite:.72,akzent:'Spinnt'}),at=atem(b,m,{per:1.25});b.punkt([.9,1.9,1.9],'#ffd9ae',1.9,3.4);
  return (F,t)=>{O.tick(t);const zieh=s1(F,.35,.60);
    // Rad läuft nach dem Loslassen aus
    const wr=F<.36?ruck(F):ruck(.36)-3.6*(1-exp(-(F-.36)*1.05))*1.6;O.rad.setze(wr);
    const u=s1(F,0,DU-.1);kamBahn(b,F,[[0,...KAM0],[.75,[.05,1.47,2.02],[.02,1.38,0],37.5],[1.55,...KAMW],[DU-.15,[.15,1.36,3.50],[.11,1.05,0],41],[DU+.70,[.08,2.15,3.55],[0,1.22,-1.4],43],[E0,[.10,2.75,3.75],[0,1.02,-2.6],46]]);
    if(F<DU-.12){const a=ruck(Math.min(F,.36));const lo=s1(F,.40,.72),ja=s1(F,.85,1.15)*(1-s1(F,2.15,2.5)),z=sin((F-1.0)*10.5);radKoerper(m,t,a,{beugen:lerp(.12,-.05,s1(F,.4,.9))+.05*ja*abs(z),tief:lerp(.05,.012,lo)+.03*ja*abs(z),drehen:lerp(-.12,.18,s1(F,1.0,1.4)*(1-s1(F,2.1,2.5)))});
      // rechte Faust jubelt, linke Hand gibt dem Rad noch einen Schwung
      armMisch(m,'r',()=>radGriff(m,O.rad,a,'r'),()=>frei(m,'r',[.30,1.28+.24*ja+.05*ja*z,.26+.04*ja],[.12,1,.12],[.75,0,.3],[.9,-.6,-.2],.95,{dau:.75}),lo);
      const sw=s1(F,.5,.8)*(1-0);armMisch(m,'l',()=>radGriff(m,O.rad,a,'l'),()=>{const q=s1(F,1.62,1.80),w=lerp(80,-20,s1(F,1.78,2.05))*G,h=1-s1(F,2.05,2.35);armMisch(m,'l',()=>frei(m,'l',[.30,1.12,.24],[.25,.55,.7],[-.4,-.7,.3],[.9,-.6,-.2],.35),()=>flach(m,'l',O.rad.punkt(w).add(V(0,0,-.005)),{finger:V(-sin(w)*.2-.25,.85,.35),flaeche:V(-cos(w)*.5,-sin(w)*.5,.8),ellbogen:m._r_(.9,-.6,-.2)},.45),q*h)},sw);
      if(F>1.78)O.rad.setze(wr-3.4*(1-exp(-(F-1.80)*1.4))*(F>1.80?1:0));
      m.schauFolge(F,[[-9,b.cam.position.clone().add(V(0,-.04,0)),.85],[.62,V(.9,2.7,-2.2),.62,.35],[1.42,b.cam.position.clone(),.88,.3],[2.25,V(-.8,2.4,-1.0),.55,.35],[2.75,b.cam.position.clone(),.85,.3]]);m.mimikFolge(F,[[-9,'irre74',1.05],[.8,'lacht74',1.1],[1.5,'irre74',1],[2.3,'lacht74',1.1]])}
    else{// Arme auf, Drehung unter dem Bogen, ein Schritt nach hinten in die Gasse
      const x=F-(DU-.12),u=s1(x,.05,1.55),y=u*2*PI,zi=lerp(-.17,-.62,s1(x,0,1.2)),wi=s1(x,.0,.30);O.rad.setze(wr-3.4*(1-exp(-(F-1.8)*1.4)));stell(m,.06*sin(y),zi,y);const ph=x*1.9;m.gehen(ph,{laenge:.22*(1-s1(x,1.35,1.6)),beugen:-.10});const wv=.10*sin(x*7);
      for(const [n,s] of [['l',1],['r',-1]])armMisch(m,n,()=>frei(m,n,[.30,1.1,.26],[.2,.8,.4],[-.5,-.5,.3],[.9,-.6,-.2],.4),()=>frei(m,n,[.62,1.62+wv*s,.02],[.85,.45,.05],[.1,.6,.75],[.5,-.9,-.3],.12,{spreiz:.6,dau:.1}),wi);
      m.gurtw?.(.7*sin(PI*clamp(x/1.6)),.35*sin(PI*clamp(x/1.6)));m.schau(m._p(.1,2.3,1.2),.75);m.mimik('lacht74',1.15,{t})}
    b.fokus(m.k.kopf,{blende:.42});hk(F)}}));
// ---------- Mit Absicht: Tropfen, Schielen, Pusten, Daumen
{const a0=E0,W1=wa(1,'Absicht'),TR=wa(1)-.02+.02,PU=lerp(TR,W1,.95),DA=we(1)-.12;
E.push(S('absicht',a0,b=>{const O=ort(b,{ziel:[0,1.4,-1],weite:4,nah:[0,-3],hahn:null,zwerg:false,ohneHaus:true,gras:[]});const m=L.resiNacht(b),at=atem(b,m,{per:9,start:PU-a0,laut:()=>1.3});b.punkt([.7,1.9,1.4],'#ffd9ae',1.7,3);const tm=eisMat({glanz:.5,mitte:.35,rand:.95}),tr=b.kugel(.0085,tm);tr.castShadow=false;
  const sp=b.teilchen(18,'tropfen',(i,t)=>{const F=t+a0,x=F-PU-.06;if(x<0||x>.5)return null;const p=sp0.clone(),w=zufall(i,1)*6.28;return{p:[p.x+(zufall(i,2)-.5)*.5*x*2,p.y+.9*x*zufall(i,3)-4.9*x*x+.1*x,p.z+x*(1.2+.8*zufall(i,4))],s:.0035,a:1-x*1.9}});let sp0=V();
  return (F,t)=>{O.tick(t);kamBahn(b,F,[[a0,[.03,1.62,1.18],[.0,1.585,-.2],33],[we(1)+.5,[.02,1.62,1.06],[.0,1.60,-.2],31.5]]);stell(m,0,-.17,.04);const pu=s1(F,PU-.16,PU-.02)*(1-s1(F,PU+.20,PU+.34)),wk=exp(-Math.max(0,F-TR)*7)*(F>TR?1:0);m.stehen(t,{beugen:.02-.05*pu*0+.06*s1(F,PU,PU+.1)*(1-s1(F,PU+.2,PU+.4)),atem:sin(t*3),kopf:[-.05-.10*wk-.05*pu,0,.04*sin(t*2)]});haeng(m,'l');
    const da=s1(F,DA-.26,DA)+.0,ho=.10*sin(PI*clamp((F-DA+.26)/.4));armMisch(m,'r',()=>haeng(m,'r'),()=>{frei(m,'r',[.185,1.40+ho*.4,.36],[.65,.10,.55],[.55,.05,-.60],[.85,-.75,.05],.95,{dau:0})},da);
    const nase=haut(m,0,6.86,.0065);sp0=nase;const fall=F-TR;if(fall<0){tr.position.copy(nase).add(V(0,.5*9.81*0+(-fall)*3.4,0));tr.scale.set(.8,1.9,.8);tr.visible=true}else{tr.visible=F<PU+.05;tr.position.copy(nase).add(V(0,.001-.003*s1(F,TR,PU),.002));const z=1+.35*exp(-fall*9)*cos(fall*40);tr.scale.set(1.1*z,.9/z,1)}
    const cam=b.cam.position.clone();m.schauFolge(F,[[-9,cam,.85],[TR+.10,nase.clone().add(V(0,0,.12)),.35,.12],[PU+.18,cam,.9,.15]]);m.mimikFolge(F,[[-9,'lacht74',1],[TR+.02,'schielt74',1,.08],[PU-.16,'pustet74',1.1,.12],[PU+.26,'frech74',1.1,.16]]);if(F>TR+.08&&F<PU+.18){m._ziel=null;}
    b.fokus(m.k.kopf,{blende:.6})}}))}
// ---------- Bernd hinter dem Zaun
export const BZ=1.62;
{const a0=lerp(we(2),wa(3),.42),TA=we(3)-.55,RE=wa(4),e1=wa(4,'Sie')-.22;
E.push(S('entsetzt',a0,b=>{const O=ort(b,{ziel:[6.4,1.3,1.4],weite:4,nah:[6.2,1.2],zwerg:false,fensterB:0,kiste:false,ohneHaus:true,gras:[[4,5,5,1.5]]});const m=L.berndNacht(b),l=D.taschenlampe(b),at=atem(b,m,{per:1.0});b.punkt([4.9,1.9,2.6],'#ffd2a0',2.6,3.6);const kg=b.strahl([0,0,0],[0,0,-3.2],{r1:.03,r2:.62,farbe:'#fff0cc',staerke:.55});const lp=b.punkt([5,1.6,.5],'#ffe9c0',1.5,2.6);
  // trauriger vereister Zweig neben ihm, ein Zapfen bricht ab
  const zw=new T.Group();b.s.add(zw);b.rohr([[.55,.25,0],[.25,.16,.02],[.0,-.02,.03],[-.07,-.22,.03]],.008,b.mat('#8f9198',{rau:.6}),{eltern:zw});const em=eisMat({glanz:.6,mitte:.12,rand:.8});const Z=[[.02,-.06],[-.07,-.25],[.22,.10],[-.03,-.15]];O.zweig(zw,Z);const zf=b.netz(new T.ConeGeometry(.011,.13,10),em,null,[PI,0,0]);zf.castShadow=false;const ZB=TA+.62;zw.position.set(6.62,1.98,.98);
  return (F,t)=>{O.tick(t);const auf=s1(F,a0-.02,a0+.42),zi=.014*sin(F*31)+.010*sin(F*47);kamBahn(b,F,[[a0,[4.55,1.42,2.05],[6.95,1.33,1.52],35],[e1,[4.95,1.46,1.95],[6.95,1.40,1.55],31]]);
    stell(m,7.02,BZ,-PI/2-.12);m.stehen(t,{tief:.42*(1-auf),beugen:.12+.05*s1(F,RE,RE+.4),neigen:.03*sin(t*2)+.05*s1(F,TA,TA+.3),atem:sin(t*6),kopf:[0,0,.10*s1(F,TA,TA+.4)]});
    const w=lerp(-.55,.30,s1(F,a0+.35,a0+1.15))+zi,ri=V(-1,.12+.8*zi+.10*sin(t*1.7),-w).normalize();const P=m._p(-.27,1.24,.36);D.lageZ(l,P,ri);umfass(m,'r',l.localToWorld(V(0,0,-.015)),{achse:ri,flaeche:m._r_(.2,-1,.05),ellbogen:m._r_(-.8,-.6,-.1)},{r:.018,f:.62,dau:.5});const sp=l.spitze();kg.position.copy(sp);kg.quaternion.setFromUnitVectors(V(0,0,-1),ri);lp.position.copy(sp).addScaledVector(ri,1.2);
    armMisch(m,'l',()=>flach(m,'l',V(6.52,.985,1.86),{finger:V(-.9,-.3,-.1),flaeche:V(0,-1,0),ellbogen:m._r_(.8,.1,-.5)},.5),()=>flach(m,'l',haut(m,.62,6.70,.012),{finger:m._r_(-.12,.92,-.2),flaeche:m._r_(-.95,0,-.35),ellbogen:m._r_(.75,-.8,.2)},.12,{spreiz:.25}),s1(F,TA-.20,TA+.05)*(1-s1(F,RE-.25,RE+.05)));if(F>RE-.25)armMisch(m,'l',()=>flach(m,'l',haut(m,.62,6.70,.012),{finger:m._r_(-.12,.92,-.2),flaeche:m._r_(-.95,0,-.35),ellbogen:m._r_(.75,-.8,.2)},.12,{spreiz:.25}),()=>frei(m,'l',[.40,1.20+.05*sin(F*7),.34],[.35,.25,.85],[-.25,.9,.1],[.8,-.8,-.2],.22,{spreiz:.4}),s1(F,RE-.25,RE+.05));
    const T1=V(4.7,2.2,-.4);m.schauFolge(F,[[-9,T1,.75],[TA+.30,V(4.6,2.0,3.0),.6,.3],[RE-.05,b.cam.position.clone(),.85,.3],[we(4,'Dinger')+.05,zw.position.clone(),.7,.3]]);m.mimikFolge(F,[[-9,'mundauf74',.8],[a0+.45,'entsetzt74',1.05],[RE-.1,'leidet74',1.0]]);if(F>RE-.1&&F<we(4,'Dinger')+.15)reden(b,m,t,4,0,3,1.5);brilleRutscht(m,s1(F,TA+.02,TA+.22)*.012);
    const q=F-ZB,y=q>0?4.905*q*q:0;zf.position.set(6.62-.03,1.98-.40-y,.98+.02);zf.visible=y<1.9;zw.rotation.z=.05*sin(t*1.6)+(q>0?.05*exp(-q*4)*sin(q*30):0);b.fokus(m.k.kopf,{blende:.55})}}))}
// Brille auf der Nase verschieben (Meter nach unten/vorn)
export function brilleRutscht(m,d){const g=m.brille||m.k.kopf.getObjectByName?.('brille');if(!g)return;g.userData.y0??=g.position.y;g.userData.z0??=g.position.z;g.position.y=g.userData.y0-d;g.position.z=g.userData.z0+d*.35}
// ---------- Resi schlendert zum Haus und winkt den Bäumen
{const a0=wa(4,'Sie')-.22,e1=wa(4,'Kaffee')-.10;
E.push(S('geht',a0,b=>{const O=ort(b,{ziel:[0,1.2,1.2],weite:8,nah:[-1.5,3],fensterB:.7,tuer:0,gras:[[7,6,-1,1.5]],kiste:true});const m=L.resiNacht(b),c=D.becher(b,{kaffee:false,zeichen:false}),n=L.berndNacht(b),l=D.taschenlampe(b),at=atem(b,m,{per:1.1});b.punkt([-3.6,2.2,2.6],'#ffcf98',4.5,5.5);b.punkt([6.0,1.9,2.4],'#ffdfb0',1.4,2);
  return (F,t)=>{O.tick(t);const v=1.05,x=-1.55-v*(F-a0),z=1.75;stell(m,x,z,-PI/2);const ph=m.gehPhase((F-a0)*v,{laenge:.60})+.1;m.gehen(ph,{laenge:.60,beugen:.02});
    const w=s1(F,a0+.05,a0+.35),wi=sin((F-a0)*11);armMisch(m,'r',()=>haeng(m,'r'),()=>frei(m,'r',[.36+.09*wi,1.66,.16],[.22*wi,1,.05],[0,.05,1],[.8,-.8,-.1],.10,{spreiz:.5,dau:.1}),w);
    haltBecher(m,'l',c,m._p(.26,1.10+.02*sin(t*9),.30),{vorn:m._r_(-.6,0,1),oben:m._r_(-.05,1,.12),ellbogen:m._r_(.8,-.8,-.1)});
    const k=m.position;kamBahn(b,F,[[a0,[-4.15,1.52,2.62],[-1.6,1.42,1.65],37],[e1,[-5.10,1.52,2.55],[-2.95,1.45,1.70],36]]);
    m.schauFolge(F,[[-9,V(-2.2,1.9,-3.4),.8],[a0+.75,V(-3.5,1.8,5.6),.75,.35],[a0+1.35,b.cam.position.clone(),.8,.3]]);m.mimik('lacht74',1.05,{t});m.gurtw?.(.12*sin(ph*2*PI));
    stell(n,7.02,BZ,-PI/2);n.stehen(t,{beugen:.08});n.schau(V(-3+6*sin(t*3.2)*.7,1.6,-3+7*sin(t*3.2)),.9);n.mimik('mundauf74',1.15,{t});const P=n._p(-.27,1.2,.34);D.lageZ(l,P,V(-1,.1,-.4));umfass(n,'r',P,{achse:V(-1,.1,-.4).normalize(),flaeche:n._r_(.2,-1,.05),ellbogen:n._r_(-.8,-.6,-.1)},{r:.018,f:.62});flach(n,'l',V(6.50,.985,1.86),{finger:V(-.9,-.3,-.1),flaeche:V(0,-1,0),ellbogen:n._r_(.8,.1,-.5)},.5);b.fokus(m.k.kopf,{blende:.22})}}))}
// ---------- An der Tür: Schild, letzter Gruß, Tür zu
{const a0=wa(4,'Kaffee')-.10,e1=lerp(we(4),wa(5),.60),ZU=e1-.22;
E.push(S('tuer',a0,b=>{const O=ort(b,{ziel:[-7,1.2,1.6],weite:3.6,nah:[-6,4],zwerg:false,hahn:null,tuer:-1.25,fensterB:0,gras:[[4,4,-6,2]]});const m=L.resiNacht(b),c=D.becher(b,{kaffee:false,zeichen:false});b.punkt([-5.6,2.0,2.4],'#ffcf98',2.6,4);
  return (F,t)=>{O.tick(t);kamBahn(b,F,[[a0,[-3.35,1.50,2.45],[-7.5,1.30,1.84],39.5],[e1,[-3.50,1.50,2.42],[-7.5,1.32,1.85],39]]);
    const T0=a0+.62,geh=s1(F,T0,T0+.75);O.haus.tuer.rotation.y=lerp(-1.25,0,s1(F,ZU-.22,ZU));const x=lerp(-6.98,-8.25,geh),z=lerp(1.40,1.20,s1(F,T0-.05,T0+.35));const y=lerp(.95,-PI/2,s1(F,T0-.12,T0+.28));stell(m,x,z,y,.06*s1(x,-7.0,-7.35)*0);if(geh<=0)m.stehen(t,{neigen:.05,beugen:.02});else m.gehen(m.gehPhase((-6.98-x),{laenge:.5})+.1,{laenge:.5});m.visible=F<ZU+.02;
    haltBecher(m,'l',c,m._p(.22,1.16+.10*sin(PI*clamp((F-a0)/.6)),.33),{vorn:m._r_(.2,0,-1),oben:m._r_(-.05,1,.12),ellbogen:m._r_(.8,-.8,-.1)});c.visible=m.visible;
    armMisch(m,'r',()=>{const wi=sin((F-a0)*13);frei(m,'r',[.34+.07*wi,1.62,.18],[.2*wi,1,.05],[0,.05,1],[.8,-.8,-.1],.10,{spreiz:.5,dau:.1})},()=>haeng(m,'r'),s1(F,T0-.15,T0+.15));
    m.schauFolge(F,[[-9,V(-2.5,1.6,3.2),.8],[T0-.18,V(-9.5,1.4,1.2),.8,.25]]);m.mimik('selig74',1.05,{t});b.fokus(O.schild,{blende:.2})}}))}
export default E;
