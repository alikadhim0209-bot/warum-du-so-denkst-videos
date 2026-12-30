import {T,V,W,kf,lerp,clamp,stufe,zufall,rausch,flach,frei,kuppe,misch,armMisch,kamBahn,PI,sin,cos,abs,exp,s1,haut,mund,achsen,mix,stoffpunkt,L,F,S,haeng,wo,steh,geh,Q,mess,pulse,nach,nick,kopfP,mf} from './platz.js';
import * as D from './dinge.js';import * as K from './koerper.js';import {schaf} from './schaf.js';
const GG=9.81;
// Wollflusen im Bart und auf der Weste
export function flusen(b,m){const mt=b.mat('#5b402e',{rau:.98});m.updateMatrixWorld(true);const kP=m.k.kopf;for(let i=0;i<9;i++){const g=new T.IcosahedronGeometry(.0105+.006*zufall(i,3),2),p=g.attributes.position;for(let j=0;j<p.count;j++){const v=V().fromBufferAttribute(p,j),k=1+.28*rausch(v.x*160+i,v.y*160,v.z*160);p.setXYZ(j,v.x*k,v.y*k*.8,v.z*k)}g.computeVertexNormals();const o=new T.Mesh(g,mt);o.castShadow=true;const s=m.scale.x,M=mund(m),A=achsen(m);const u=(i/8-.5)*2;o.position.copy(M).addScaledVector(A.li,.050*u*s).addScaledVector(A.auf,(-.034-.016*zufall(i,4)+.030*u*u)*s).addScaledVector(A.vor,(.006-.034*u*u)*s);b.s.add(o);o.scale.setScalar(s);kP.attach(o)}}
export default [
S('umriss',6,'Da',0,null,b=>{const O=F.lava(b,{ziel:[0,1,-2],weite:4.2,rx:2.6,rz:5.5,moosN:44,moosUm:6,bus:null,ketteO:{n:22,z:-22,kegel:5,breit:15,luecke:[-1.6,1.6]},felsen:[[-3.0,-6.6,1.2,1.2,2,1],[2.9,-7.2,1.3,1.3,4,2]],frei:(x,z)=>abs(x)<1.1&&z<-3,licht:{sonne:[.40,.74,.52],ziel:[0,1,-2],nebel:.05,schwaden:20}});
  const k=L.kalle(b),m=L.helferin(b),l=D.taschenlampe(b),Li=F.licht(b,{st:16,laenge:4.4,r2:.95,winkel:.20,kegel:.40}),sch=schaf(b,{ton:2,nah:0});F.moos(b,O.H,[[-.55,-5.3,1.15,.4,1.25],[.42,-5.15,1.3,2,1.15],[-.05,-5.0,1.0,4,1.0]]);b.punkt([-1.2,2.2,1.6],'#ffd3a2',3.0,4.2);sch.position.set(-.05,0,-5.75);sch.rotation.y=PI-.25;
  const TD=b.zeit(6,'Da'),TK=b.zeit(7,'Klein'),TU=b.zeit(8,'Dunkel'),TC=TU+.62,E=b.dauer;
  sch.traverse(o=>{if(o.isMesh)o.material=[].concat(o.material).map(x=>{const q=x.clone();q.color?.multiplyScalar(.10);if(q.sheen)q.sheen=0;q.roughness=1;q.onBeforeCompile=x.onBeforeCompile;q.customProgramCacheKey=x.customProgramCacheKey;return q}).reduce((a,q,i,l)=>l.length>1?l:q,null)});
  return t=>{O.tick(t);sch.setze(t,{senk:.95,kau:.2});sch.scale.set(1,.92,.92);
    const vorn=t<TK-.05||t>=TC;
    if(t<TK-.05){steh(k,-.26,-.6,.05,t,{beugen:.12,tief:.05,kopf:[.02,0,.02*sin(t*30)*(t<.4)]});steh(m,.40,-1.05,-.05,t+1,{beugen:.06})}
    else{const g0=TK-.05,s=.30*(t-g0)*1.02;const ph=.9+(t-g0)*.86;for(const [q,x,z,o] of [[k,t<TC?-.46:-.30,-1.1,0],[m,t<TC?.64:.52,-.75,.8]]){q.position.set(x,0,z);q.rotation.set(0,PI,0);q.updateMatrixWorld(true);const w=q.gestikWeg('schleichen',ph+o)[0]-q.gestikWeg('schleichen',.9+o)[0];q.position.z=z-w;q.updateMatrixWorld(true);if(q===k){q.gestik('schleichen',ph+o,{mimik:false});q.updateMatrixWorld(true)}else geh(q,x,q.position.z,PI,w,{laenge:.42,beugen:.24,ph:.3})}}
    k.stirn.an(.9);
    if(t<TK-.05){const u=stufe(-.05,.16,t);armMisch(k,'r',()=>haeng(k,'r'),()=>K.zeige(k,'r',[-.18,1.31,.52],[.22,.06,1],[.3,-1,0],[1,-.8,-.1]),u)}
    const LP=vorn&&t<TC?m._p(-.26,1.12,.34):m._p(-.24,1.32,.32),LZ=vorn&&t<TC?V(.15,.7,6):sch.position.clone().add(V(.05,.55,.3));K.lampeHalten(m,'r',l,Li,LP,LZ.clone().sub(LP).add(V(.10*sin(t*7),.05*sin(t*5),0)),1);
    const ziel=t<TK-.05?V(.1,1.2,6):sch.position.clone().add(V(0,.6,0));k.schauFolge(t,[[0,ziel,.7]]);m.schauFolge(t,[[0,ziel,.7]]);mf(k,t,[[0,'verdacht'],[TU,'gespannt',1,.15]]);mf(m,t,[[0,'gespannt']]);
    if(t<TK-.05)kamBahn(b,t,[[0,[.02,1.50,2.35],[-.04,1.42,-.8],37,0],[TK-.05,[.0,1.50,2.05],[-.05,1.43,-.8],37,0]]);
    else if(t<TC)kamBahn(b,t,[[TK-.05,[.08,1.66,2.2],[.08,1.02,-4],43,0],[TC,[.08,1.62,1.75],[.06,.98,-4],41,0]]);
    else kamBahn(b,t,[[TC,[.25,.95,-5.05],[.02,1.18,-1.8],40,0],[E,[.25,.97,-4.95],[.02,1.20,-1.8],37,0]]);
    b.fokus(vorn?k.k.kopf:(t<TU?sch:sch),{blende:vorn?.5:.25})}}),
S('sprung',9,'Kalle',0,null,b=>{const O=F.lava(b,{ziel:[0,.8,-.6],weite:3.6,rx:2.5,rz:4.6,moosN:40,moosUm:5,bus:null,ketteO:{n:26,z:-18,kegel:6,breit:14},felsen:[[-2.8,-3.2,1.2,1.2,2,1],[2.9,-3.6,1.2,1.3,4,2]],frei:(x,z)=>abs(x)<1.0&&z>-4,licht:{sonne:[-.38,.72,.60],ziel:[0,.8,-.6]}});
  F.moos(b,O.H,[[-.22,-.62,1.25,.4,.55],[-.30,.10,1.15,2,.60],[-.05,-.25,1.2,4,.50],[-.45,-1.25,1.0,1,.5]]);
  const k=L.kalle(b),sch=schaf(b,{ton:0,nah:15000}),fl=[];b.punkt([-.9,1.5,2.0],'#ffd3a2',3.2,4);b.punkt([.9,1.3,1.4],'#ffd9b0',1.8,3);
  const TJ=b.zeit(9,'springt')-.03,TF=.66,TL=TJ+TF,TE=b.zeit(10,'Ein'),TS=b.zeit(10,'Schaf'),E=b.dauer,sk=k.scale.y;const C0=V(-.20,.98*sk,-3.05),C1=V(-.20,.335,-.62),v=V((C1.x-C0.x)/TF,(C1.y-C0.y+.5*GG*TF*TF)/TF,(C1.z-C0.z)/TF);const vR=v.z;
  b.staubwolke([-.3,.15,-.2],{start:TL,groesse:.55,farbe:'#6f7f96',dauer:1.1});b.spritzer([-.3,.22,.15],{start:TL,n:60,tempo:2.1,farbe:'#7d9a4c',groesse:.012,auf:.8,leben:.8,boden:.02});
  const mts=[];sch.traverse(o=>{if(o.isMesh)for(const x of [].concat(o.material))if(x.color&&!mts.some(q=>q[0]===x))mts.push([x,x.color.clone(),x.sheen])});
  return t=>{O.tick(t);const f=t-TJ;let rot=0;
    if(f<0){const s=Math.max(0,vR*.80*(t))+.0;const z=C0.z+vR*.80*f;k.position.set(C0.x,0,z);k.rotation.set(0,0,0);k.updateMatrixWorld(true);k.gehen(k.gehPhase(z*1.0+20,{laenge:.78,rennen:1}),{laenge:.78,rennen:1,beugen:.18+.10*stufe(-.18,0,f)});k.updateMatrixWorld(true)}
    else{const u=clamp(f/TF),C=f<TF?C0.clone().addScaledVector(v,f).add(V(0,-.5*GG*f*f,0)):C1.clone().add(V(0,.030*exp(-(t-TL)*9)*abs(sin((t-TL)*17)),.16*(1-exp(-(t-TL)*8))));const hb=stufe(TL+.24,TL+.62,t),kn=stufe(TL+.42,TE+.20,t);rot=f<TF?lerp(.28,1.50,1-(1-u)**1.7):lerp(1.50,1.42,hb);
      k.position.set(C.x,0,C.z);k.rotation.set(0,0,0);k.updateMatrixWorld(true);const hy=C.y/sk;const auf=f<TF?-.25*u:lerp(.02,-.56,hb);
      const liegt=()=>{k.position.set(C.x,0,C.z);k.updateMatrixWorld(true);K.lage(k,t,[rot,0,0],[0,hy,0],{beugen:auf,kopf:[f<TF?-.55*u:lerp(.10,-.42,hb),0,0]});
      const nl=clamp((t-TL)/.5),kick=f>TF?sin(PI*clamp((t-TL)/.42))*.28:0;for(const [n,o] of [['l',.0],['r',.06]]){const len=.78,a=rot+(f<TF?.25*sin(u*PI+o*20):0);const ky=hy-cos(a)*len*(1)+kick*(n==='l'?1:.6)+.0,kz=-sin(a)*len;bein2(k,n,Math.max(.085,ky),kz,f>=TF?stufe(0,.1,t-TL):0)}};
      // nach der Landung: Knie anziehen, auf die Fersen setzen (Beine bleiben im Bild)
      const kniet=()=>K.knieend(k,C1.x-.08,-.20,0,t,{y:.15,hoch:.20,beugen:.26+.55*sin(PI*kn)+.02*sin(t*2.2),kopf:[-.10,0,0]});if(f<TF)liegt();else{misch(k,liegt,kniet,kn);k.position.y+=.16*sin(PI*kn);k.updateMatrixWorld(true)}
      const w=stufe(0,.16,f);for(const n of ['l','r']){const s=n==='l'?1:-1;const flug=()=>frei(k,n,[.20,hy+.62*cos(rot)+.20,.62*sin(rot)+.36],[-.1,.12,1],[-.25,-1,.1],[.9,-.3,-.3],.10,{spreiz:.6});const moosP=()=>{flach(k,n,V(C1.x+s*lerp(.30,.27,hb),.285-.02*hb,C1.z+.16*(1-exp(-Math.max(0,t-TL)*8))+.62*sk+lerp(.36,.02,hb)-.22*kn),{finger:V(-s*.25,.02,1),flaeche:V(0,-1,0),ellbogen:V(s,.12,-.5)},.14,{spreiz:.4})};if(f<TF)armMisch(k,n,()=>haeng(k,n),flug,w);else if(kn<=0)armMisch(k,n,flug,moosP,stufe(0,.10,t-TL));else armMisch(k,n,moosP,()=>flach(k,n,k._p(s*.17,.43,.02),{finger:k._r_(-s*.25,-.25,1),flaeche:V(0,-1,0),ellbogen:k._r_(s,.1,-.4)},.18),stufe(.25,.85,kn))}}
    // Schaf: erst dunkler runder Rücken, dann dreht es sich um
    const dr=stufe(TE-.02,TS+.16,t),hell=lerp(.13,1,stufe(TE-.10,TS+.10,t));mts.forEach(([x,c,s])=>{x.color.copy(c).multiplyScalar(hell);if(s)x.sheen=s*hell});const auf0=stufe(TE-.12,TE+.22,t);sch.position.set(.50+.09*auf0,-.36*(1-auf0),-.42+.10*dr);sch.rotation.y=lerp(PI-.35,.10-.50,dr);const KP=kopfP(k);const bl=nach(t,[TS+.55],3.2,8)*0+pulse(t,[TS+.50],.07,.26);
    const schn=stufe(TS+.95,TS+1.35,t);sch.setze(t,{geh:dr>0&&dr<1?dr*.95:null,kau:1-bl,senk:lerp(1.25,.10+.55*schn,dr)-.25*bl,blick:dr>.35?KP.clone().add(V(0,.10,.1)):null});if(bl>.02)sch.bloek?.(bl);
    if(f<TF)k.schau(V(.1,.4,1.6),.4);else k.schauFolge(t,[[TL,k._p(0,.1,1.2),.2],[TE-.05,sch.kopf.getWorldPosition(V()).add(V(-.05,.15,.75)),.9,.25],[TS+1.15,b.cam.position.clone(),.85,.40]]);
    mf(k,t,[[0,'gespannt'],[TJ-.1,'sprung',1,.12],[TL-.02,'bong',1,.05],[TE-.25,'verdutzt',1,.2],[TS-.05,'kugelrund',1.05,.12]]);k.stirn.an(1);
    kamBahn(b,t,[[0,[.20,.98,4.0],[-.10,.92,-1.6],38,0],[TJ+.1,[.20,.92,3.7],[-.12,.88,-1.2],38,0],[TL+.05,[.12,1.52,3.20],[.08,.46,-.25],38,0],[TE+.15,[.12,1.36,3.35],[.10,.76,-.1],38,0],[E,[.10,1.32,3.05],[.10,.80,-.1],38,0]]);b.fokus(k.k.kopf,{blende:.3})}}),
S('keinwort',11,'„Kein',0,null,b=>{const O=F.lava(b,{ziel:[0,.8,-.3],weite:3.6,rx:3.0,rz:2.6,moosN:34,bus:null,ketteO:{n:36,z:-17,kegel:7},felsen:[[1.5,-2.2,.9,1.0,3,.4]],licht:{sonne:[-.45,.68,.55]}});
  const k=L.kalle(b),k2=L.kalle(b,{muetze:false}),m=L.helferin(b),l=D.taschenlampe(b),bm=K.baumel(b,l),sch=schaf(b,{ton:0,nah:14000}),ki=D.kiste(b),H=K.losHut(b,k);b.punkt([.5,1.7,2.1],'#ffd3a2',4.2,4);b.punkt([-1.2,1.6,1.4],'#ffdcb4',2.4,3.4);
  const X=.06,Z=.12;ki.position.set(X-.66,0,Z-.62);ki.rotation.y=.0;F.moos(b,O.H,[[-1.9,-1.2,1,.4,.8],[1.9,-1.0,1.1,2,.8]]);
  const TW=b.zeit(11,'Wort'),E=b.dauer,TB=TW+.40,TZ=TB+.20,TP=E-.93,We=b.worte(11).filter(w=>w.t0<TW+.05);flusen(b,k);flusen(b,k2);
  return t=>{O.tick(t);const oh=t>=TZ,q=oh?k2:k,sie=t>=TP-.12;k.visible=!oh;k2.visible=oh;
    const pz=pulse(t,[b.zeit(11,'Kein'),TW],.07,.14),ru=oh?exp(-(t-TZ)*6)*.12:0;K.knieend(q,X,Z,.34,t,{hoch:.86,beugen:.10+.05*pz-ru,kopf:[.02-.25*ru*4,0,0],neigen:.02*sin(t*2)});
    const HM=V(.95,1.30,.75),SK=sch.kopf.getWorldPosition(V());q.schauFolge(t,[[0,HM,.85],[TZ+.30,SK,.95,.22]]);mf(q,t,[[0,'streng'],[TZ-.02,'verdutzt',1,.06],[TZ+.50,'kugelrund',.9,.2]]);if(t<TW+.45)q.reden(t,{worte:We});q.stirn.an(.8);
    const zg=1-stufe(TZ+.02,TZ+.25,t);armMisch(q,'l',()=>{const P=kopfP(q).add(V(0,.112,.0)).addScaledVector(q._r_(1,0,0),.055);flach(q,'l',P,{finger:q._r_(-.55,.45,-.6),flaeche:q._r_(-.35,-1,0),ellbogen:q._r_(1,.1,.1)},.22)},()=>K.zeige(q,'l',[.13,1.10+.05*pz,.46],[-.10,.92,.30],[.15,.1,-1],[1,-.8,0]),zg);frei(q,'r',[.25,.66,.12],[-.4,-.7,.5],[-.7,-.2,-.6],[1,0,-.5],.4);
    // Schaf steht auf der Kiste, packt die Spitze, zieht, kaut
    const zu=stufe(TB-.55,TB,t),weg=stufe(TB+.02,TZ+.40,t);sch.position.set(X-.40,D.KIH,Z-.60);sch.rotation.y=.26;sch.updateMatrixWorld(true);sch.setze(t,{kau:t>TZ+.25?1:t<TB-.5?.7:0,senk:lerp(-.05,.02,zu)-.18*weg,zieh:pulse(t,[TB+.05],.1,.3),blick:t<TB-.5?b.cam.position.clone():t<TZ+.3?kopfP(q).add(V(-.02,.24,-.05)):b.cam.position.clone()});
    H.visible=t>=TB;if(!oh){k.hutTeil.visible=t<TB;if(t>=TB){H.auf();const u=stufe(TB,TZ,t);H.position.lerp(sch.maul(),u);H.quaternion.slerp(Q(-.35,.9,.25),u*.5)}}else{H.position.copy(sch.maul());H.quaternion.copy(Q(-.35+.10*sin(t*9),.9,.25+.12*sin(t*8.6)))}
    // Helferin prustet (eigene Einstellung)
    m.visible=l.visible=sie;const wa=t>TP?exp(-(t-TP)*.4)*.018*sin(t*32):0;steh(m,1.15,.95,-1.75,t,{beugen:.05+.18*stufe(TP+.02,TP+.26,t)+wa,kopf:[.02,0,.03*sin(t*2)]});m.schauFolge(t,[[0,SK,.8],[TP+.45,V(-1.2,1.1,3.4),.7,.3]]);mf(m,t,[[0,'verbeisst'],[TP+.10,'prustet',1,.08],[TP+.50,'lacht',1,.25]]);
    armMisch(m,'l',()=>haeng(m,'l'),()=>{const M=mund(m),A=achsen(m);flach(m,'l',M.clone().addScaledVector(A.vor,.035).addScaledVector(A.auf,-.03),{finger:A.li.clone().multiplyScalar(-.7).addScaledVector(A.auf,.66).normalize(),flaeche:A.vor.clone().negate(),ellbogen:m._r_(.8,-1,.1)},.18,{spreiz:.05})},1-stufe(TP+.02,TP+.22,t));bm(m,'r',t,{sw:.14});if(!sie)bm(m,'r',t);
    if(!sie)kamBahn(b,t,[[0,[-.20,1.18,4.25],[-.20,.94,-.1],37,0],[TB,[-.20,1.20,4.18],[-.20,.96,-.1],37,0],[TP-.12,[-.22,1.24,3.80],[-.22,1.0,-.1],37,0]]);else kamBahn(b,t,[[TP-.12,[-.55,1.34,2.35],[1.02,1.20,.93],32,0],[E,[-.42,1.34,2.25],[1.02,1.21,.93],32,0]]);b.fokus(sie?m.k.kopf:q.k.kopf,{blende:.3});if(!sie)mess(b,ki.zeichen,t,'Kiste')}}),
];
function bein2(m,n,ky,kz,l){K.bein(m,n,[.12,ky,kz],[.10,-.6,.5+.0*l],[.05,-.75*(1-l)-.12*l,-.6-.4*l],[0,.6*(1-l)+1*l,-1+.8*l])}
