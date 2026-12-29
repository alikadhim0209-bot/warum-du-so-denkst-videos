// Bilder 0–4: Auftritt, Gang durch den Salon, Trinkgelddose, Gehweg, Nasen an der Scheibe
import {T,V,W,kf,lerp,clamp,stufe,zufall,feder,flach,frei,kuppe,misch,armMisch,kamBahn,lauf,kurve,PI,sin,cos,abs,exp,kneif,s1,haut,mund,achsen,mix,strecken,hook,L,D,SA,HU,S,steh,auge,mf,salon,huhn,haltHuhn,haltDose,umfass,mess,marke,Y1,Z1,X1} from './ort.js';
const YAW=PI;                                   // Dieb geht nach -z auf die Kamera zu
const FX=.955,DX=1.47;
// ---------- 0
const hookS=S('0_hook',0,b=>{const R=salon(b,{sonne:[-1.6,3.2,-3.0],ziel:[1.2,1,1.2],weite:3.0,auf:.75}),d=L.dieb(b),f=L.friseurin(b),k=L.kundin(b),h=huhn(b),ka=D.kamm(b),ho=hook(b,'Dümmster Dieb\nder Stadt?',{oben:.105,bis:2.2,breite:.84,akzent:'Dieb'});const TS=b.zeit(0,'ein')-.10;
  const Z=t=>kf(t,[[-.2,2.05],[0,1.93],[1.30,1.10],[3.2,.72]],x=>x);
  return t=>{const z=Z(t),q=1.93-z+.35;R.tuer(-1.05*exp(-t*1.15)*(1-.0*t));R.vorhang(0,t);
    d.position.set(DX,0,z);d.rotation.set(0,YAW,0);d.updateMatrixWorld(true);d.gehen(d.gehPhase(q,{laenge:.66}),{laenge:.66,beugen:.02});
    const u=s1(t,TS,TS+.30),nach=t>TS+.20?.42*exp(-(t-TS-.2)*3.2)*sin((t-TS-.2)*8.5):0,geh=.10*sin(q*9.5);
    const P=d._p(lerp(-.015,-.205,u),lerp(1.955,1.255,u)+.07*sin(PI*u)+.008*sin(q*19),lerp(.335,.365,u));
    const ab=d._r_(-(.10*(1-u)*sin(t*4.4+.6)+.55*sin(PI*clamp(u*1.05))*(1-u)*1.2+nach*.6),-1,.05+geh*.5+.06*sin(t*5)*(1-u));
    haltHuhn(d,'r',h,P,{ab,brust:d._r_(.0,0,1),fl:d._r_(.75,.05,.35),ell:d._r_(-.95,lerp(-.35,-.75,u),-.10)});d.finger('l',.35);
    d.schauFolge(t,[[-9,b.cam.position.clone(),.9],[9,b.cam.position.clone(),.9]]);mf(d,t,[[-9,'grinst',.9],[TS+.1,'grinst',1.0],[2.55,'spott',1.05]]);
    // Friseurin: Kamm erhoben, erstarrt, Blick folgt dem Huhn
    steh(f,[FX,0,1.22],PI-.10,t,{drehen:.06,neigen:-.03+.02*sin(t*2),atem:sin(t*5)});const H=h.w(.03,-.29,0);f.schau(H,.72);mf(f,t,[[-9,'baff',.8],[.7,'huch',1.0]]);L.schaukel(f,t,.12);
    const KP=f._p(.235,1.33+.006*sin(t*9),.24);D.lege(ka,KP,f._r_(.15,1,.12),f._r_(-.9,0,.3));kneif(f,'l',ka.localToWorld(V(0,-.02,0)),{finger:f._r_(-.35,.55,.75).normalize(),flaeche:f._r_(-.85,0,-.45).normalize(),ellbogen:f._r_(.8,-.8,-.1)});
    frei(f,'r',[.10,1.32,.215],[-.75,.6,.1],[-.1,.1,-1],[.7,-.8,0],.2,{spreiz:.2});
    // Kundin hinten links, Mund offen
    steh(k,[1.84,0,2.05],PI+.32,t,{neigen:.02});k.schau(H,.75);mf(k,t,[[-9,'baff',1.1]]);k.folie(t,.05);for(const n of ['l','r'])frei(k,n,[.13,1.18,.27],[-.55,.8,.2],[-.2,.1,-1],[.8,-.6,0],.2);k.umhang({t,arme:[.92,.92]});
    kamBahn(b,t,[[0,[DX-.04,1.61,.52],[DX-.02,1.60,2.0],43],[1.45,[1.235,1.58,-.74],[1.235,1.46,1.2],45],[3.2,[1.225,1.575,-.86],[1.225,1.45,1.2],43.5]]);b.fokus(t<.9?h.w(.03,-.29,.05):auge(d),{blende:.010});ho(t);mess(b,f.teile.schuerze,t,'0 Schürze')}});
// ---------- 1: Kran von oben
const gang=S('1_gang',{satz:0,wort:'in'},b=>{const R=salon(b,{sonne:[-2.4,3.6,-2.2],ziel:[1,1,0],weite:3.4,auf:.7}),d=L.dieb(b),f=L.friseurin(b),k=L.kundin(b),h=huhn(b),ka=D.kamm(b);const B=kurve([[1.36,1.35],[1.22,.55],[.98,-.25],[1.12,-.95],[1.72,-1.05],[2.1,-.6]]),G=B.getLength(),TK=.42;
  return t=>{R.tuer(0);R.vorhang(0,t);const q=.12+1.28*t+.0*t;lauf(d,B,q,{laenge:.74,rennen:.12,beugen:.0,L:G});d.position.y=0;d.updateMatrixWorld(true);const sw=.30*sin(q*8.5);haltHuhn(d,'r',h,d._p(-.40,1.24+.02*sin(q*17),.18+.10*sin(q*8.5)),{ab:d._r_(.10*sin(q*4.2),-1,sw),brust:d._r_(0,0,1),fl:d._r_(.55,0,.8),ell:d._r_(-.8,-.8,-.2)});d.schau(d._p(-.15,1.75,3),.6);mf(d,t,[[0,'grinst',1]]);
    const H=h.w(.03,-.29,0);steh(f,[.48,0,.70],lerp(PI-.4,PI+.35,s1(t,.1,1.0)),t,{beugen:.05});f.schau(H,.85);mf(f,t,[[0,'huch',1.1]]);L.schaukel(f,t,.25);
    const P0=f._p(.27,1.27,.24);const fa=Math.max(0,t-TK),yb=.012;let y=P0.y-4.905*fa*fa,ro=fa*7;const tf=Math.sqrt(2*(P0.y-yb)/9.81);if(fa>tf){const a=fa-tf;y=yb+Math.max(0,1.05*a-4.905*a*a);ro=tf*7+Math.min(a,.214)*5}
    if(fa<=0){D.lege(ka,P0,f._r_(.15,1,.12),f._r_(-.9,0,.3))}else{ka.position.set(P0.x-.06*Math.min(fa,tf+.2),y,P0.z-.05*Math.min(fa,tf+.2));const l=clamp(fa/tf);ka.rotation.set(l>=1?PI/2:ro*.6,.5+ro*.3,l>=1?.6:ro*.4);ka.updateMatrixWorld(true)}
    const lo=s1(t,TK-.05,TK+.12);const Q=f._p(.27,1.25,.24);if(lo<=0)kneif(f,'l',Q,{finger:f._r_(-.35,.55,.75).normalize(),flaeche:f._r_(-.85,0,-.45).normalize(),ellbogen:f._r_(.8,-.8,-.1)});else frei(f,'l',[.25,1.20,.19],[-.2,.5,.8],[-.75,.1,-.4],[.8,-.8,-.1],lerp(.45,.14,lo),{spreiz:.4*lo});frei(f,'r',[.20,1.20,.24],[-.3,.85,.4],[-.4,.1,.9],[.8,-.6,-.2],.2,{spreiz:.35});
    steh(k,[1.98,0,.98],lerp(PI+.9,PI-.05,s1(t,.2,1.1)),t,{neigen:.02});k.schau(H,.85);mf(k,t,[[0,'baff',1.1]]);k.folie(t,.05);for(const n of ['l','r'])frei(k,n,[.13,1.18,.27],[-.55,.8,.2],[-.2,.1,-1],[.8,-.6,0],.2);k.umhang({t,arme:[.92,.92]});
    kamBahn(b,t,[[0,[.55,2.66,-2.55],[1.12,1.10,.55],50],[1.28,[.42,2.36,-2.72],[1.22,1.02,.05],48]]);b.fokus(auge(d),{blende:.004})}});
// ---------- 2: Theke
const theke=S('2_theke',{satz:1},b=>{const R=salon(b,{sonne:[-2.6,3.4,-2.6],ziel:[2,1,1],weite:3.0,auf:.8,schild:true}),d=L.dieb(b),h=huhn(b),o=R.dose;const TT=b.zeit(1,'Trinkgeld'),A=TT+.02,WE=b.zeit(2,'Weg'),TL=.24;const B=kurve([[1.96,.58],[1.72,1.10],[1.66,1.9],[1.68,3.1],[1.66,4.6]]),G=B.getLength();
  const PL=V(2.50,1.0+.070,.88);// Griffpunkt des liegenden Huhns
  const liegt=()=>({P:PL,ab:V(-.45,0,-1).normalize(),brust:V(0,1,0)});
  return t=>{R.vorhang(0,t);const g=s1(t,WE-.20,WE+.05),q=Math.max(0,kf(t,[[WE-.22,0],[WE+.02,.20],[WE+.62,1.70],[WE+1.2,3.2]],x=>x));const LA=PI/2+.30;
    if(q<=0){steh(d,[1.96,0,.58],LA,t,{beugen:.04+.10*s1(t,.02,TL)*(1-s1(t,.35,.6))+.05*s1(t,A-.25,A),drehen:-.05,atem:sin(t*4)})}else{lauf(d,B,q,{laenge:.80,rennen:.35,beugen:.03,L:G});const y=d.rotation.y,w=s1(t,WE-.22,WE+.12);d.rotation.y=lerp(LA,y>0?y:y+2*PI*(y<-1?1:0),w);d.updateMatrixWorld(true)}
    const T3=q-1.70;R.tuer(-1.45*s1(T3,-.18,.42)*(1-0));
    // Huhn: Schwung auf die Theke, liegt, unter den Arm
    const u=s1(t,.02,TL),k=s1(t,A+.18,A+.50),L0=liegt(),P1=V(2.16,1.60,.95).lerp(L0.P,u),ar=d._p(-.255,1.225,.06);const ab0=V(.2,-1,.1).lerp(L0.ab,u),arA=d._r_(.12,-.22,-.95);
    const P=mix(P1,d._p(-.235,1.165,.255),k),ab=mix(ab0.normalize(),arA.normalize(),k).normalize(),br=mix(mix(V(-1,0,0),L0.brust,u),d._r_(-1,.15,0),k);if(k>0&&k<1)P.y+=.10*sin(PI*k);
    haltHuhn(d,'r',h,P,{ab,brust:br,fl:k>.5?d._r_(.55,-.35,.2):d._r_(.35,-.75,.45),ell:d._r_(-.95,-.5,-.45)});
    // Dose greifen, hochnehmen
    const DO=V(...SA.DOSE),v=s1(t,A+.02,A+.42),zg=s1(t,.30,A),DP=mix(DO,d._p(.20,1.10,.31),v);o.position.copy(DP);o.rotation.set(.05*sin(t*22)*v*(1-s1(t,A+.6,A+1)),-PI/2+(d.rotation.y-LA)*v,.06*sin(t*19)*v);o.updateMatrixWorld(true);
    const griff=()=>haltDose(d,'l',o,d._r_(-.50,0,.85),d._r_(.9,-.55,-.2));armMisch(d,'l',()=>frei(d,'l',[.27,1.10,.14],[-.1,.2,1],[-.6,-.7,0],[.7,-.8,-.3],.3),griff,zg);
    d.schauFolge(t,[[-9,V(2.5,1.05,.8),.8],[.36,V(...SA.DOSE),.85,.2],[A+.35,b.cam.position.clone().add(V(0,.1,0)),.95,.22],[WE+.12,V(1.7,1.6,4.5),.7,.3]]);mf(d,t,[[0,'stolz',.8],[.5,'spott',1],[A+.3,'grinst',1.1]]);
    const x=s1(t,WE-.05,WE+.9);kamBahn(b,t,[[0,[2.30,1.60,-1.32],[2.31,1.20,.62],46],[WE-.24,[2.28,1.60,-1.26],[2.27,1.24,.62],45],[WE+.12,[2.16,1.59,-1.18],[2.00,1.24,.90],44],[WE+.75,[2.02,1.58,-1.06],[1.74,1.22,2.0],42],[2.52,[1.98,1.57,-1.0],[1.70,1.22,2.4],42]]);b.fokus(t<.42?h.w(.03,-.29,0):auge(d),{blende:.006});mess(b,R.kartonMarke,t,'2 Karton')}});
// ---------- 3: Gehweg
const gehweg=S('3_gehweg',{satz:3},b=>{const R=salon(b,{sonne:[-2.4,5.2,8.5],ziel:[-1.5,1,3.8],weite:4.6,staerke:2.9,auf:.50,um:.80,strasse:false,mitKorb:false,mitKarton:false,mitDose:false,schild:true});SA.fassade(b);b.himmel('#5ea6e4','#f3e6d2',{nebel:0,wolken:.5});b.umgebung('park',{staerke:.62});R.schrift=fensterschrift(b);const d=L.dieb(b),f=L.friseurin(b),k=L.kundin(b),h=huhn(b),o=D.dose(b);const B=kurve([[.40,4.18],[-1.2,4.15],[-2.6,4.12],[-3.55,4.02],[-4.15,3.55],[-4.35,2.4],[-4.35,.6]]),G=B.getLength(),ZW=b.zeit(4,'dümmste')-.05;
  const Q=t=>kf(t,[[-.1,.25],[0,.42],[1.5,2.72],[2.6,4.2]],x=>x);
  return t=>{R.tuer(-.25*exp(-t*2)*cos(t*5));R.vorhang(0,t);const q=Q(t);lauf(d,B,q,{laenge:.72,rennen:.05,beugen:-.02,L:G});const um=1-s1(q,2.9,3.7);
    haltHuhn(d,'r',h,d._p(-.250,1.165,.245),{ab:d._r_(.12,-.22,-.95),brust:d._r_(-1,.15,0),fl:d._r_(.55,-.35,.2),ell:d._r_(-.95,-.5,-.45)});o.position.copy(d._p(.185,1.13+.012*sin(q*18),.30));o.rotation.set(0,d.rotation.y,.05*sin(q*18));haltDose(d,'l',o,d._r_(-.50,0,.85),d._r_(.9,-.55,-.2));
    d.schau(um>.5?b.cam.position.clone().add(V(0,.02,0)):d._p(.2,1.6,3),.95);if(t>ZW&&t<ZW+.72)d.mimik('zwinkern',1.1,{t:t-ZW+.02});else mf(d,t,[[0,'grinst',1],[ZW+.7,'spott',1.1]]);
    // drinnen stürzen beide ans Fenster
    const e=s1(t,1.15,1.95),g=[[f,-1.95,.0],[k,-1.25,.10]];for(const [m,x,ve] of g){const w=clamp(e+0-ve*(1-e)),z=lerp(1.2,2.93,w);m.position.set(x+.35*(1-w),0,z);m.rotation.set(0,-.15,0);m.updateMatrixWorld(true);if(w<1&&w>0)m.gehen(m.gehPhase(z-1.2,{laenge:.9}),{laenge:.9,rennen:.7});else m.stehen(t,{beugen:.05});for(const [n,s] of [['l',1],['r',-1]])if(w>.6)flach(m,n,m._p(s*.24,1.30,.27),{finger:m._r_(s*.12,1,0),flaeche:m._r_(0,0,1),ellbogen:m._r_(s*.8,-.8,-.2)},.05,{spreiz:.4});m.schau(auge(d),.8);mf(m,t,[[0,'huch',1]]);m.folie?.(t,.12);m.umhang?.({t,arme:[.92,.92]})}
    const xk=kf(t,[[0,-1.62],[1.3,-3.20],[2.55,-3.55]]);const px=.40-q,zx=Math.max(-2.95,px),u=s1(q,2.6,4.2);b.kamera([lerp(zx-.95,-3.02,u),1.555,lerp(6.05,6.5,u)],[lerp(zx-.10,-2.98,u),lerp(1.45,1.42,u),4.0],37.5,{t,wackeln:.003});b.cam.updateMatrixWorld(true);b.fokus(q<3.6?auge(d):V(-1.5,1.5,3.1),{blende:.006});mess(b,R.schrift,t,'3 Fenster')}});
export function fensterschrift(b){return marke('die-psyche',{breite:.50,stil:'gemalt',farbe:'#fdf6e4',pos:[-1.12,1.02,SA.ZV+.036],eltern:b.s})}
// ---------- 4: Nasen platt an der Scheibe
const nasen=S('4_nasen',9.45,b=>{const R=salon(b,{sonne:[-1.6,4.0,7.5],ziel:[-1.1,1,2.6],weite:2.6,staerke:2.6,auf:.45,um:.72,strasse:false,mitDose:false,mitKarton:false,plakat:false,schild:false});SA.fassade(b);R.schrift=fensterschrift(b);R.vorhangLicht=b.punkt([-1.16,1.9,-1.9],'#ffe2b8',5,3.4);const f=L.friseurin(b,{zeichen:false}),k=L.kundin(b);const GZ=SA.ZV+.03;
  // Druckstellen der Nasen und Hauch
  const fleck=(farbe)=>{const m=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshStandardMaterial({color:farbe,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2}));m.scale.set(.0135,.0105,1);b.add(m);return m},nf=fleck('#f0b9a4'),nk=fleck('#7d5240');
  const tx=malHauch(),hau=[0,1].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(.26,.20),new T.MeshBasicMaterial({map:tx,transparent:true,opacity:0,depthWrite:false,color:'#eef4f4'}));b.add(m);return m});
  return t=>{R.vorhang(1.9*clamp(s1(t,.92,1.28)*(1-s1(t,1.38,1.85))),t);R.tuer(0);
    // Rutschen in zwei Rucken nach links (Bild)
    const rx=-.075*s1(t,.22,.42)-.085*s1(t,.72,.94)-.006*sin(t*3);for(const [m,x,fl,hz,ph] of [[f,-1.335,nf,hau[0],0],[k,-.80,nk,hau[1],.09]]){const r=rx+(ph?-.075*(s1(t,.30,.50)-s1(t,.22,.42))-.085*(s1(t,.80,1.02)-s1(t,.72,.94)):0),X=x+r;steh(m,[X+.02,0,GZ-(m===k?.34:.265)],0,t,{beugen:m===k?.25:.10,neigen:-.02+.10*(r+.06),versatz:[0,0,0]});
      for(const [n,s] of [['l',1],['r',-1]])flach(m,n,V(X+s*(m===k?(s<0?.150:.225):(s>0?.150:.205)),1.265+(n==='l'?.02:-.01),GZ-.024),{finger:V(s*.10,1,0),flaeche:V(0,0,1),ellbogen:m._r_(s*.75,-.9,-.1)},.03,{spreiz:.55,dau:0},.075,.012);
      m.schau(V(-2.6,1.45,5.0),.32);mf(m,t,[[0,'platt',1],[.72,'platt',1.25]]);m.updateMatrixWorld(true);
      // Kopf so weit vor, dass die Nase das Glas berührt
      for(let i=0;i<3;i++){let z=-9,p=null;for(const y of [6.86,6.92,6.98,7.04])for(const xx of [-.06,0,.06]){const q=haut(m,xx,y);if(q.z>z){z=q.z;p=q}}m.position.z+=GZ-.0012-z;m.updateMatrixWorld(true);if(i===2){fl.position.set(p.x,p.y,GZ-.0008);}}
      for(const [n,s] of [['l',1],['r',-1]])flach(m,n,V(X+s*(m===k?(s<0?.150:.225):(s>0?.150:.205)),1.265+(n==='l'?.02:-.01),GZ-.024),{finger:V(s*.10,1,0),flaeche:V(0,0,1),ellbogen:m._r_(s*.75,-.9,-.1)},.03,{spreiz:.55,dau:0},.075,.012);
      const mu=mund(m);hz.position.set(mu.x+(r-rx),mu.y-.02,GZ+.0012);const a=stufe(0,.35,(t*1.05+ph)%1.0)*(1-.55*stufe(.5,1,(t*1.05+ph)%1.0));hz.material.opacity=.30+.42*a;hz.scale.setScalar(.8+.25*a);
      m.folie?.(t,.04);m.umhang?.({t,arme:[.92,.92]})}
    L.schaukel(f,t,.12);kamBahn(b,t,[[0,[-1.14,1.50,5.16],[-1.14,1.385,3.2],41],[2.06,[-1.18,1.49,4.94],[-1.18,1.385,3.2],40]]);b.fokus(V(-1.13,1.5,GZ-.05),{blende:.0035});mess(b,R.schrift,t,'4 Fenster')}});
function malHauch(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.5,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
export default {hookS,gang,theke,gehweg,nasen};
