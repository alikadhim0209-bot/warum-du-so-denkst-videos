// 51 Tippfehler: die Sekretärin, die ihre Fehler übermalt
import {T,V,kf,lerp,clamp,stufe,zufall,rausch,malTex} from 'fakten3d';
import {hook} from './hook.js';
import * as D from './dinge.js';
import * as O from './orte.js';
import * as L from './leute.js';
import * as M from './mehr.js';
import * as W from 'welt';
import {tonliste} from './klang.js';
import {S5,S6,S7,S8,S9,S10,S11,macheS12} from './szene2.js';
const {TH,PI,s1}=D,{kamBahn,kneif,kuppe,blattgriff,haltBlatt}=L,sin=Math.sin,cos=Math.cos,exp=Math.exp,abs=Math.abs;
const X1=V(1,0,0),Y1=V(0,1,0),Z1=V(0,0,1);
const F0=[13,24],FO=D.fehlerOrt(F0),HB=.212,P0=V(-.02,TH+HB+.0034,.385);
const KAM0=[[.075,1.165,1.14],[.06,1.028,.2],43];
// ================= Bild 1 und Schlussbild: gleiche Stapel, gleiche Haltung, gleiche Kamera
const DABS=[[.0012,.0010,.0026,-.5,.3],[-.0016,.0006,.0027,.12,.25],[.0004,-.0016,.0026,.72,.25],[-.0024,-.0014,.0024,1.52,.24],[.0022,-.0010,.0025,1.98,.24]];
function stapel(b,tx){const tv=D.varianten(6,800,D.FEHLERV),tl=D.varianten(6,800,D.FEHLERL);const L0=[{pos:[-.36,0,-.30],n:560,saat:2,lehn:[.05,0],amp:.018,fahnen:7,ab:.52},{pos:[.42,0,-.55],n:470,saat:5,lehn:[-.03,0],amp:.022,fahnen:6,ab:.5},{pos:[-.345,TH,.40],n:128,saat:8,lehn:[.01,0],amp:.010,fahnen:4,ab:.3},{pos:[.435,TH,.34],n:150,saat:11,lehn:[-.01,0],amp:.012,fahnen:5,ab:.3},{pos:[-.112,TH,.338],n:96,saat:21,amp:0,fahnen:4,ab:.30,bis:.93,tex:tl},{pos:[.108,TH,.345],n:96,saat:23,amp:0,fahnen:4,ab:.25,bis:.90,tex:tv},{pos:[-.72,0,-.95],n:760,saat:14,lehn:[.04,0],amp:.02,fahnen:6,ab:.5}];return L0.map(p=>D.turm(b,{tex:tx,...p}))}
function hookBild(b,{alt=false,dabs=DABS}={}){const o=O.buero(b,{eigen:alt,licht:{ziel:[0,1.0,.1],weite:1.7}});O.tischDeko(b,{telefon:true,lampe:false,eigen:alt});const m=(alt?L.sieAlt:L.sie)(b),pi=D.pinselHand(b,m),tx=D.varianten(6),tw=stapel(b,tx);
  const ma=D.maschine(b);ma.position.set(.62,TH,.62);ma.rotation.y=-.5;ma.einspannen(tx[2],.5);
  const br=D.blatt(b,D.briefTex('s0',{nr:3,fehler:F0},1536));D.liegend(br,P0.clone().add(V(0,-.0008,0)),...FO);const pa=D.blatt(b,D.briefTex('s0p',{nr:3,fehler:F0},1700,[.27,.36,.30,.24]),{w:.063,h:.0504});pa.rotation.set(-PI/2,PI,0,'YXZ');pa.position.copy(br.position).add(V(-(.42-.5)*.21,.0003,(.707-.48)*.21));pa.castShadow=false;
  const kl=D.klecks(b,dabs);kl.position.copy(P0);const fl=D.flasche(b,{abdruck:true,offen:true});fl.position.set(.158,TH+HB+.0004,.375);fl.rotation.y=-.1;
  return{o,m,pi,tw,br,pa,kl,fl,ma,setze(t,tk=t){tw.forEach(q=>q.setze(t));kl.setze(tk)}}}
const hebung=(t,dabs)=>{let h=.006;for(const [,,,ab,d] of dabs)h=Math.min(h,.006*(1-s1(t,ab-.12,ab)*(1-s1(t,ab+d,ab+d+.1))));return h};
const spitze=(t,dabs=DABS)=>{const k=kf(t,dabs.flatMap(([x,z,,ab,d])=>[[ab-.10,[x-.0006,z]],[ab+d,[x+.0006,z]]]));return P0.clone().add(V(k[0],hebung(t,dabs),k[1]))};
const AUGE_TUER=[.62,1.05,-.1],AUGE_BLATT=[-.02,TH+HB,.40];
// Körperhaltung beim Tupfen. th = Sekunde im ersten Bild
function tupfHaltung(m,q,t,ziel,{heb=0}={}){m.sitzen(t,.47,{beugen:.46-.03*heb,neigen:.04+.006*sin(t*1.7),kopf:[.05,0,.05+.01*sin(t*2.3)]});D.auflegen(m,'l',V(.075,TH+HB+.003,.36),{f:[-.5,-.06,.8]});D.male(m,q.pi,ziel)}

const S0={name:'hook',ab:{satz:0},bau(b){const q=hookBild(b),{m}=q,H=hook(b,'Das darf keiner sehen',{oben:.052,bis:1.75,breite:.95,akzent:'keiner'});
  return t=>{q.setze(t);const weg=s1(t,2.30,2.55),st=s1(t,2.72,2.86);const z=spitze(t).lerp(P0.clone().add(V(-.035,.05,-.02)),weg);tupfHaltung(m,q,t,z,{heb:1.6*st});
    q.o.tuer.schatten(kf(t,[[0,.16],[1.2,.05],[3.3,.0]]),kf(t,[[0,.78],[1.3,.84],[2.4,.90],[3.31,1.16]]),kf(t,[[0,.06],[2.4,.05],[3.3,.022]]),.92);
    m.schauFolge(t,[[0,AUGE_TUER,.35],[.42,AUGE_BLATT,.30,.22],[2.74,[.50,1.35,-1.6],.42,.20]]);
    m.mimikFolge(t,[[0,'tupfen51',1],[2.32,'pusten',.8,.14],[2.72,'starr51',1.1,.12]],{kopf:false});
    kamBahn(b,t,[[0,...KAM0],[1.15,[.070,1.15,1.10],[.05,1.03,.2],42],[1.75,[.045,1.10,.60],[-.015,TH+HB+.004,.385],25],[2.30,[.035,1.09,.56],[-.018,TH+HB+.004,.385],23],[2.72,[.09,1.17,1.10],[.10,1.05,.12],43],[3.31,[.11,1.17,1.03],[.13,1.07,.10],42]]);
    if(t<1.3)b.fokus(m.kopf,{blende:.45});else if(t<2.45)b.fokus(P0,{blende:.22});else b.fokus(m.kopf,{blende:lerp(.45,.18,s1(t,2.7,3.1))});H(t)}}};

// ================= 2 Der Chef
const S1={name:'chef',ab:{satz:1},bau(b){const q=hookBild(b,{dabs:DABS.map(d=>[d[0],d[1],d[2],-9,.1])}),{m,fl,br,pa}=q,c=L.chef(b),lp=D.pinselLose(b);lp.position.set(.115,TH+HB+.0045,.40);lp.rotation.set(0,.35,-PI/2+.012,'YXZ');
  // Deckblatt mit Beule über dem Fläschchen
  const db=D.blatt(b,D.briefTex('leer',{nr:9,voll:1},512),{biege:(u,v)=>{const x=(u-.5)*.21,y=(.5-v)*.297,r=Math.hypot(x*1.0,y);return .056*exp(-Math.pow(r/.040,2.6))+.0015*sin(x*40)}});
  // Brief im Gegenlicht: vor den Augen des Chefs
  const tg=D.briefTex('s1',{nr:3},1200),lb=D.blatt(b,tg,{hell:.34,biege:(u,v)=>.006*sin(u*3)+.004*v*v});lb.material.side=T.FrontSide;const fk=new T.Mesh(new T.CircleGeometry(.0046,24),new T.MeshStandardMaterial({color:'#ffffff',emissive:'#ffffff',emissiveIntensity:.45,roughness:.3}));lb.add(fk);fk.scale.set(1.25,.9,1);fk.position.set((FO[0]-.5)*.21,(.707-FO[1])*.21,.0075);
  // Rückseite: Schrift scheint nur ganz schwach durch
  const rs=new T.Mesh(lb.geometry,D.papierMat(malTex('b51-s1rueck',900,1273,(g,w,h)=>{g.save();g.scale(w,w);D.brief(g,{nr:3});g.restore();g.fillStyle='rgba(248,243,230,.90)';g.fillRect(0,0,w,h)}),{side:T.BackSide}));rs.castShadow=false;rs.receiveShadow=true;lb.add(rs);
  const A=.86,B=1.36,C=1.88;const TU=[O.TX,0,O.ZH];
  return t=>{q.setze(t+3.3,9);const a=t<A,bb=t>=A&&t<B,cc=t>=B&&t<C,d=t>=C;
    // sie
    const zu=s1(t,.10,.46),sack=s1(t,C-.02,C+.26);
    m.sitzen(t+3.31,.47,{beugen:lerp(lerp(.412,.16,zu),.62,sack),neigen:.04+.10*sack,kopf:[lerp(.05*(1-zu),.30,sack),0,lerp(.045,.22,sack)]});q.pi.visible=t<.16;lp.visible=!q.pi.visible;
    if(t<.16){D.auflegen(m,'l',V(.075,TH+HB+.003,.36),{f:[-.5,-.06,.8]});D.male(m,q.pi,lerpV(P0.clone().add(V(-.035,.05,-.02)),V(.105,TH+HB+.012,.39),s1(t,0,.15)))}
    const S=V(lerp(.33,.150,zu),TH+HB+.002+.085*sin(PI*Math.min(1,zu*1.0))*(1-zu)+.03*(1-zu),lerp(.30,.372,zu));db.position.copy(S);db.rotation.set(-PI/2+.10*(1-zu),PI,-.10*(1-zu),'YXZ');db.visible=true;
    if(t>=.16){const druck=.010+.004*sin(t*9);D.auflegen(m,'l',S.clone().add(V(.075,.004+druck*.3,.055)),{f:[-.60,-.10,.7]});D.auflegen(m,'r',lerpV(V(.02,TH+HB+.05,.38),S.clone().add(V(-.080,.004,.045)),s1(t,.16,.42)),{f:[-.50,-.10,.8]})}
    // Tür und Chef
    const auf=s1(t,.16,.52);q.o.tuer.auf(-1.25*auf*(1-s1(t,2.25,2.6)));q.o.tuer.schatten(lerp(0,-.12,auf),1.16+.05*s1(t,0,.2),.022,.92*(1-s1(t,.2,.45)));
    if(a){const w=lerp(-.95,.95,clamp((t-.10)/.95));c.position.set(TU[0]+.02,0,TU[2]+w);c.rotation.y=.12;c.gehen(c.gehPhase(w+2,{laenge:.60}),{laenge:.60});c.schau([.05,1.05,.3],.7);c.mimik('misstrauisch',.8,{t,kopf:false})}
    if(bb||cc){c.position.set(.10,0,bb?1.20:1.36);c.rotation.y=PI;const kn=cc?.07*Math.max(0,sin((t-B-.14)*2*PI*3.1))*s1(t,B+.12,B+.2)*(1-s1(t,B+.44,B+.5)):0,ge=s1(t,C-.12,C);c.stehen(t,{beugen:.04,kopf:[0,0,0],drehen:0});c.rotation.y=PI-.5*ge;
      const u=s1(t,A-.1,A+.16),sen=s1(t,B+.02,B+.26);const mitte=bb?V(.10,1.105-.08*(1-u)+.003*sin(t*6),.755):V(.10,lerp(1.35,1.30,sen),lerp(.93,.98,sen)),nk=bb?-.50:lerp(.08,.55,sen);
      lb.visible=true;lb.position.copy(mitte);lb.rotation.set(nk,0,0);lb.updateMatrixWorld(true);
      const nx=V(0,1,0).applyQuaternion(lb.quaternion),vo=V(0,0,1).applyQuaternion(lb.quaternion);for(const [n,s] of [['l',-1],['r',1]])haltBlatt(c,n,mitte.clone().add(V(s*.105,0,0)).addScaledVector(nx,bb?.0:-.055),V(-s,0,0),vo,nx,{auf:bb?.12:.75,tief:bb?.125:.150,ab:bb?.027:.020,fi:bb?.04:.14,spreiz:-.35,ellbogen:c._r_(n==='l'?.8:-.8,-1,0)});
      c.schau(cc?lerpV(mitte,V(0,1.2,.2),s1(t,B+.05,B+.25)).toArray():mitte.toArray(),.7);c.k.kopf.rotation.x+=kn;c.k.kopf.updateMatrixWorld(true);c.mimikFolge(t,[[0,'skeptisch',.9],[B+.05,'zufrieden',.8,.2]],{kopf:false})}else{lb.visible=false}
    if(d){const w=1.15*(t-C)+.55;c.position.set(TU[0]-.02,0,TU[2]+1.1-w);c.rotation.y=PI;c.gehen(c.gehPhase(w,{laenge:.60}),{laenge:.60});c.schau([.5,1.6,-6],.6)}
    br.visible=pa.visible=q.kl.visible=t<.30;
    // Blick und Miene
    const AU=c.kopf.getWorldPosition(V());m.schauFolge(t,[[0,[.50,1.35,-1.6],.42],[.03,[.158,TH+HB,.375],.35,.14],[.34,[AU.x*.5,AU.y,AU.z+.4],a?.30:.75,.22],[C,[.1,.9,1.2],.5,.15]]);if(bb||cc)m.schau([.10,1.60,1.3],.75);
    m.mimikFolge(t,[[0,'starr51',1.1],[.34,'zubreit51',1,.16],[C-.02,'erleichtert',.95,.12]],{kopf:false,regler:bb||cc?{}:null});
    if(a){kamBahn(b,t,[[0,[.11,1.17,1.03],[.13,1.07,.10],42],[.34,[.115,1.185,1.12],[.15,1.075,.1],43],[A,[.10,1.20,1.10],[.17,1.10,.1],43]],{});b.fokus(m.kopf,{blende:lerp(.35,.12,s1(t,.2,.6))})}
    else if(bb){b.kamera([.10+.004*sin(t*5),1.46,1.03],[.085,1.195,.60],60,{t});b.fokus(m.kopf,{blende:.08})}
    else if(cc){kamBahn(b,t,[[B,[-.17,1.33,.34],[.08,1.46,1.25],44],[C,[-.15,1.34,.37],[.08,1.47,1.25],43]]);b.fokus(c.kopf,{blende:.4})}
    else{kamBahn(b,t,[[C,[.02,1.17,1.10],[.05,1.03,.15],42],[2.4,[.03,1.14,1.04],[.05,1.01,.15],41]]);b.fokus(m.kopf,{blende:.35})}}}};
const lerpV=(a,c,u)=>a.clone().lerp(c,u);

// ================= 3 Rückblick: tippen, radieren, Flecken
const S2={name:'radieren',ab:{satz:3},bau(b){const o=O.buero(b,{licht:{ziel:[0,1.0,.3],weite:1.7}});O.tischDeko(b,{});const m=L.sie(b),ma=D.maschine(b);ma.position.set(0,TH,.46);const ZL=24,FZ=[24,39],XF=(D.RA+39.5*D.CW-.5)*.21,yz=D.zy(ZL)+.012;const tx0=D.briefTex('s2o',{nr:5},1400),tx=D.briefTex('s2',{nr:5,fehler:FZ,glut:.06},1400);const mb=ma.einspannen(tx0,yz);let mats=[];ma.papier.traverse(o=>{if(o.isMesh&&o.material.map===tx0)mats.push(o.material)});if(!mats.length)console.log('kein Blatt');
  const folge=[...D.tippfolge(-.6,11,9.5,3),...D.tippfolge(.64,3,9,8)],stop=.98;const rot=new T.Mesh(new T.CircleGeometry(.011,24),new T.MeshBasicMaterial({color:'#ff4a1e',transparent:true,opacity:0,depthWrite:false}));
  const lt=M&&D.lebendBrief(2000,[.22,.28,.46,.42]),lp=D.blatt(b,D.briefTex('s2b',{nr:5},1024)),LP=V(-.0,TH+.0035,.30);D.liegend(lp,LP,.45,D.zy(12));const pp=D.blatt(b,lt,{w:.46*.21,h:.42*.21});pp.rotation.set(-PI/2,PI,0,'YXZ');pp.position.copy(lp.position).add(V(-(.45-.5)*.21,.0004,(.707-.49)*.21));pp.castShadow=false;
  const ra=M.radierer(b),kr=b.viele(46,new T.SphereGeometry(1,6,5),b.mat('#a8828a',{rau:.95}),(i,t)=>{const u=t-1.36-i*.013;if(u<0)return null;const w=zufall(i,3)*6.3,r=(.012+.035*zufall(i,4))*(1-exp(-u*7));return{p:[LP.x+cos(w)*r*1.4,TH+.0052,LP.z+sin(w)*r+.004],r:[w,w*2,0],s:[.0006+.0007*zufall(i,5),.0006,.0013+.0014*zufall(i,6)]}});
  const hb=D.blatt(b,D.briefTex('s2c',{nr:5,fleck:1,fleckort:[.45,D.zy(13)],fg:1.7},1200),{biege:(u,v)=>.010*sin(u*3.1)+.006*sin(v*5+u*3)});
  const korb=D.drahtkorb(b,[-1.05,0,1.15]),KK=Array.from({length:19},(_,i)=>{const q=D.knaeuel(b,i%5+1,.036+.008*zufall(i,2));const e=i<6?0:i<12?1:2,a=i*2.4,r=[.075,.082,.055][e]*(.6+.4*zufall(i,1));q.position.set(-1.05+cos(a)*r,.20+e*.052+.012*zufall(i,4),1.15+sin(a)*r);q.rotation.set(i,i*2,i*3);return q}),bo=[[-1.26,.034,1.33],[-.80,.032,1.38],[-1.33,.030,1.02]].map((p,i)=>{const q=D.knaeuel(b,i+2,.034);q.position.set(...p);q.rotation.set(i,2*i,1);return q}),ku=D.knaeuel(b,7,.040);
  const B=.64,C=1.42,E=2.02,G=2.42;const TOP=V(-1.045,.375,1.155);
  return t=>{const a=t<B,bb=t>=B&&t<C,c=t>=C&&t<E,d=t>=E&&t<G,g=t>=G;
    ma.visible=a||bb||d||g;ma.papier.visible=!d;lp.visible=pp.visible=kr.visible=ra.visible=c;hb.visible=d;ma.position.z=d?.70:.46;kr.setze(t);
    if(a||bb){m.sitzen(t,.47,{beugen:.20+.03*s1(t,stop,stop+.15),kopf:[.03,0,.03*sin(t*3)]});const nE=folge.filter(k=>k.t<=.34).length,tE=folge[nE-1].t+.02,w=XF+.0026*(folge.filter(k=>k.t<=t).length-nE);for(const q of mats)q.map=t>=tE?tx:tx0;const w0=0,z=L.tippen(m,ma,t>stop+.05?[]:folge,t);ma.setze({wagen:w,...z});const E1=[.0,TH+.13,.50];
      m.schauFolge(t,[[0,E1,.55],[stop+.02,[.02,TH+.17,.50],.5,.12]]);m.mimikFolge(t,[[0,'zufrieden',.6],[stop+.02,'schock',.95,.09]],{kopf:false});
      if(a){kamBahn(b,t,[[0,[-.17,1.06,.22],[.0,.885,.49],34],[B,[-.13,1.04,.245],[.005,.895,.50],31]],{schuettel:.0006});b.fokus(ma.localToWorld(V(0,.13,.04)),{blende:.3})}
      else{kamBahn(b,t,[[B,[.10,1.22,1.22],[.0,1.07,.2],40],[C,[.07,1.22,1.12],[.0,1.09,.2],39]]);b.fokus(m.kopf,{blende:.4})}}
    if(c){const u=t-C,ru=sin(u*2*PI*5.2),f=clamp((u-.03)/.38);lt.zeichne({nr:5,fleck:Math.round(f*24)/24,fleckort:[.45,D.zy(12)],fg:1.7});m.sitzen(t,.47,{beugen:.42,kopf:[.10,0,0]});const R=LP.clone().add(V(.0105*ru,.0135,.002*sin(u*21)));const hoch=s1(u,.43,.58);R.add(V(-.050*hoch,.030*hoch,-.030*hoch));ra.position.copy(R);ra.rotation.set(-.62,.5+.05*ru,0,'YXZ');
      const hin=V(0,0,-1).applyQuaternion(ra.quaternion);kneif(m,'r',R.clone().addScaledVector(hin,-.014).add(V(0,.004,0)),{finger:m._r_(.30,-.62,.62),flaeche:m._r_(.72,-.30,-.45),ellbogen:m._r_(-.9,-.3,-.4)},{f:.80,zei:.50,mit:.62,rin:.8,kle:.86,dau:.45});D.auflegen(m,'l',V(.075,TH+.004,.285),{f:[-.7,-.06,.7]});
      kamBahn(b,t,[[C,[.12,1.02,.60],[.0,TH+.016,.305],27],[E,[.10,.99,.555],[.0,TH+.012,.305],25]],{schuettel:.0008});b.fokus(LP.clone().add(V(0,.006,.005)),{blende:.3})}
    if(d){const u=s1(t,E,E+.14);m.sitzen(t,.47,{beugen:.02,kopf:[-.02,0,.04]});const Mi=V(.0,lerp(.925,.955,u),.42),nk=.10;hb.position.copy(Mi);hb.rotation.set(-nk+.02*sin(t*30)*exp(-(t-E)*6),0,.05);hb.updateMatrixWorld(true);const h=V(0,1,0).applyQuaternion(hb.quaternion),r=V(1,0,0).applyQuaternion(hb.quaternion),v=V(0,0,1).applyQuaternion(hb.quaternion);for(const [n,s] of [['l',1],['r',-1]])haltBlatt(m,n,Mi.clone().addScaledVector(r,s*.105).addScaledVector(h,.050),r.clone().multiplyScalar(-s),v,h,{hinten:false,ellbogen:m._r_(.9*s,-.9,-.1)});
      m.schau([.0,1.0,.45],.5);m.mimik('schock',1.05,{t,kopf:false});kamBahn(b,t,[[E,[.03,1.12,1.22],[.0,1.018,.3],42],[G,[.02,1.12,1.12],[.0,1.018,.3],41]]);b.fokus(m.kopf,{blende:.25})}
    if(g){m.sitzen(t,.47,{});m.schau([-1,.4,1.2],.6);const u=t-G,T1=.17,v0=3.2;let p,r;const zu=s1;if(u<T1){const e=u/T1;p=V(lerp(-.86,TOP.x,e),0,lerp(1.02,TOP.z,e));p.y=TOP.y+v0*(T1-u)-4.9*(T1-u)**2+ .0;p.y=TOP.y+(T1-u)*1.9-0*u;r=u*14}else{const w=u-T1;/* kleiner Hüpfer, dann über den Rand */const vx=-.62,vy=.72;p=V(TOP.x+vx*w*.55,Math.max(.040,TOP.y+vy*w-4.905*w*w),TOP.z+.85*w);r=T1*14+w*9}ku.position.copy(p);ku.rotation.set(r,.3,r*.6);const wa=.02*exp(-Math.max(0,u-T1)*9)*(u>T1?sin((u-T1)*55):0);korb.rotation.z=wa;KK.forEach((q,i)=>{q.position.y=.20+(i<6?0:i<12?1:2)*.052+.012*zufall(i,4)-(u>T1?.006*exp(-(u-T1)*10)*sin((u-T1)*60+i):0)});
      kamBahn(b,t,[[G,[-.62,.62,1.95],[-1.03,.30,1.16],38],[2.9,[-.64,.58,1.92],[-1.03,.26,1.18],38]]);b.fokus(korb.position.clone().add(V(0,.3,0)),{blende:.3})}else ku.visible=false;if(g)ku.visible=true}}};

// ================= 4 Am Bankfenster, 5 drüber
const ST={x:.16,y:1.78},MX=ST.x+.31;
function fensterBau(b){const o=O.buero(b,{licht:{ziel:[0,1.4,2.6],weite:2.0}});const m=L.sie(b),c=L.maler(b),fb=M.fensterbild(b,O.ZV-.005),top=M.farbtopf(b);{const B=new W.Bauer(b,3);O.schreibtisch(B,{pos:[0,0,.52]});W.leiter(B,{pos:[MX,.02,O.ZV+.86],rot:PI,h:1.5,stoff:'holz:#b08a58'});b.s.add(B.ende())}
  const g=new T.Mesh(new T.PlaneGeometry(O.FE.w,O.FE.h),new T.MeshPhysicalMaterial({color:'#eef6fa',transparent:true,opacity:.05,roughness:.02,clearcoat:1,clearcoatRoughness:.02,side:T.DoubleSide,depthWrite:false}));g.material.userData.tiefe=false;g.position.set(0,O.FE.y+O.FE.h/2,O.ZV+.004);b.s.add(g);return{o,m,c,fb,top}}
const STUFE=.295;
function malerSteht(c,t,o={}){c.position.set(MX+(o.dx||0),STUFE,O.ZV+.51);c.rotation.y=PI;c.stehen(t,o);for(const [n,s] of [['l',1],['r',-1]])c.fuss(n,c._p(.075*s,0,.0),{drehung:.05})}
// linke Hand führt den Pinsel, rechte hält den Farbtopf
function malerHand(c,g){g.updateMatrixWorld(true);kneif(c,'l',g.localToWorld(V(0,.122,0)),{finger:c._r_(-.35,.35,1),flaeche:c._r_(-.8,-.5,.1),ellbogen:c._r_(.35,-1,-.1)},{f:.75,zei:.45,mit:.6,rin:.7,kle:.75,dau:.5})}
function malerTopf(c,top,P){top.position.copy(P).add(V(0,-.215,0));top.rotation.y=.4;kneif(c,'r',P.clone(),{finger:c._r_(.3,-.35,1),flaeche:c._r_(.4,.9,.2),ellbogen:c._r_(-.9,-.8,-.3)},{f:.95,zei:.9,mit:.95,rin:.95,kle:.95,dau:.7})}
const S3={name:'fenster',ab:{satz:4},bau(b){const q=fensterBau(b),{m,c,fb,top}=q,sp=M.malerpinsel(b,.022,'#ffc62b');const B=1.36,C=2.24;
  return t=>{const a=t<B,bb=t>=B&&t<C,cc=t>=C;const kr=clamp((t+.35)/1.15);fb.setze({sx:ST.x,sy:ST.y,krumm:Math.min(1,kr)});
    m.position.set(bb?-.10:-.13,0,bb?2.90:2.55);m.rotation.y=bb?.10:.32;const w=bb?s1(t,B+.08,B+.28)*(1-s1(t,C-.14,C)):0;m.stehen(t,{beugen:.03+.05*w,neigen:.03*sin(t*1.4)});
    m.hand('r',m._p(-.10,1.05,.27),{finger:m._r_(.8,.35,.2),flaeche:m._r_(.2,.1,-1),ellbogen:m._r_(-.8,-1,-.1)});m.finger('r',.3);
    if(bb){const wi=.055*sin((t-B)*2*PI*2.6)*w;m.hand('l',lerpV(m._p(.16,1.05,.24),V(ST.x-.02+wi,1.44,O.ZV-.09),w),{finger:lerpV(m._r_(-.2,.2,1),V(.1+wi*2,1,.25),w),flaeche:lerpV(m._r_(-.8,-.5,0),V(0,-.1,1),w),ellbogen:m._r_(.8,-1,.1)});m.finger('l',.14,{spreiz:.1})}
    // Maler
    const zuck=cc?s1(t,2.40,2.60)*(1-s1(t,2.94,3.12)):0;malerSteht(c,t,{beugen:.05+.05*(1-s1(t,.70,1.2)),neigen:.03*sin(t*2)+.03*zuck,kopf:[0,0,-.16*zuck]});for(const s of ['l','r'])c.k['sb_'+s].rotation.z+=(s==='l'?.46:-.46)*zuck;c.k.brust.updateMatrixWorld(true);
    const an=clamp(kr*1.6)*10,w0=-PI/2+an*PI/5,mal=1-s1(t,.78,1.02);const SP=V(ST.x+cos(w0)*.10,ST.y-sin(w0)*.10,O.ZV+.012);const ruhe=c._p(bb?-.02:.27+.04*zuck,(bb?1.12:1.22)+.14*zuck,.34);sp.rotation.set(-1.05*mal+.35*(1-mal),PI,-.3+.6*zuck,'YXZ');sp.position.copy(ruhe).lerp(SP,mal);malerHand(c,sp);
    malerTopf(c,top,c._p(-.24-.03*zuck,1.02+.10*zuck,.28));
    const kM=m.kopf.getWorldPosition(V());c.schauFolge(t,[[0,[ST.x,ST.y,O.ZV],.6],[1.06,[ST.x,ST.y+.03,O.ZV],.8,.2],[2.36,[kM.x+.1,kM.y+.12,kM.z],.8,.2]]);c.mimikFolge(t,[[0,'schmunzeln',.8],[1.02,'verwirrt',.8,.15],[2.42,'schmunzeln',1.1,.2]],{kopf:false});
    m.schauFolge(t,[[0,[ST.x,ST.y+.05,O.ZV+.1],.75],[1.10,[ST.x,ST.y,O.ZV],.7,.2]]);m.mimikFolge(t,[[0,'neugierig',.9],[1.12,'skeptisch',1,.2]],{kopf:false});
    if(a){kamBahn(b,t,[[0,[.14,1.58,1.18],[.19,1.66,3.4],49],[B,[.14,1.61,1.40],[.19,1.68,3.4],46]]);b.fokus(V(ST.x,ST.y,O.ZV),{blende:.16})}
    else if(bb){kamBahn(b,t,[[B,[-.01,1.65,4.60],[.040,1.625,3.2],44],[C,[-.02,1.65,4.52],[.040,1.625,3.2],43]]);b.fokus(m.kopf,{blende:.18})}
    else{kamBahn(b,t,[[C,[-.12,1.66,2.00],[.36,1.78,3.8],46],[3.2,[-.08,1.68,2.10],[.37,1.79,3.8],44]]);b.fokus(c.kopf,{blende:.2})}}}};
const S4={name:'drueber',ab:{satz:5,wort:'die'},bau(b){const q=fensterBau(b),{m,c,fb,top}=q,br=M.malerpinsel(b,.062),sp=M.malerpinsel(b,.022,'#ffc62b');M.spiegelung(b,O.ZV+.006);const D0=.10,D1=.50,N0=.62,N1=1.02;
  const fu=b.viele(16,new T.OctahedronGeometry(1,0),b.leucht('#fff3b0',1.1),(i,t)=>{const u=(t-1.0-.012*i)/.45;if(u<=0||u>=1)return null;const a=i*2.4,r=.10+.10*u*(.6+zufall(i,1));return{p:[ST.x+cos(a)*r,ST.y+sin(a)*r,O.ZV+.02],s:.0055*sin(PI*u)*(.6+zufall(i,2))}},{schatten:false});
  return t=>{fu.setze(t);const d=clamp((t-D0)/(D1-D0)),n=clamp((t-N0)/(N1-N0));fb.setze({sx:ST.x,sy:ST.y,krumm:1,deck:d,neu:n});m.position.set(-.10,0,2.90);m.rotation.y=.16;m.stehen(t,{beugen:.05+.05*s1(t,.5,.9)});
    const ha=s1(t,.62,.88);for(const [k,s] of [['l',1],['r',-1]]){m.hand(k,lerpV(m._p(.12*s,1.06,.26),m._p(.115*s,1.335,.155),ha),{finger:lerpV(m._r_(-.6*s,.3,.6),m._r_(-.25*s,1,.10),ha),flaeche:lerpV(m._r_(-.3*s,.1,-1),m._r_(-.7*s,.0,-.6),ha),ellbogen:m._r_(.9*s,-1,.0)});m.finger(k,.18,{dau:.1})}
    malerSteht(c,t,{beugen:.08,dx:.17});c.schau([ST.x,ST.y,O.ZV],.6);c.mimik('schmunzeln',.8,{t});
    const u=d,st=t<.57,w0=-PI/2+n*1.6*2*PI,P=st?V(ST.x+lerp(-.15,.15,u),ST.y+.075*sin(u*PI*5),O.ZV+.010):V(ST.x+cos(w0)*.10,ST.y-sin(w0)*.10,O.ZV+.012),weg=s1(t,N1,N1+.25),vor=1-s1(t,-.02,D0),geg=s1(t,.50,.56)*(1-s1(t,.57,.63));P.add(V(.16*geg+.12*weg+.05*vor,-.10*geg-.14*weg-.03*vor,.10*geg+.12*weg+.06*vor));br.visible=st;sp.visible=!st;const g=st?br:sp;g.position.copy(P);{const ys=V(.74,-.34+(st?.06*cos(u*PI*5):0),.58).normalize(),xs=V(-ys.y,ys.x,0).normalize();g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xs,ys,xs.clone().cross(ys)))}g.updateMatrixWorld(true);kneif(c,'l',g.localToWorld(V(0,.125,0)),{finger:c._r_(.55,.35,.6),flaeche:c._r_(.3,-.9,.25),ellbogen:c._r_(.4,-1,-.1)},{f:.75,zei:.45,mit:.6,rin:.7,kle:.75,dau:.5});malerTopf(c,top,c._p(-.26,1.02,.24));
    m.schau([ST.x-.05,ST.y,O.ZV],.75);m.mimikFolge(t,[[0,'verwirrt',.9],[.34,'staunen',1.05,.22],[.98,'geistesblitz',1.05,.2]],{kopf:false,regler:{eyeWide:.85*s1(t,.4,.8)}});
    kamBahn(b,t,[[0,[-.03,1.66,4.55],[.050,1.635,3.2],43],[.6,[-.03,1.655,4.50],[.050,1.63,3.2],42.5],[1.02,[-.035,1.65,4.44],[.045,1.625,3.2],42],[1.55,[-.02,1.63,4.05],[.0,1.615,3.1],41]]);const f=s1(t,.62,1.0);b.fokus(V(ST.x,ST.y,O.ZV).lerp(m.kopf.getWorldPosition(V()),f),{blende:.26})}}};
const S12=macheS12({hookBild,tupfHaltung,spitze,DABS,KAM0,P0,AUGE_TUER,AUGE_BLATT,HB});
export default{stimmung:'neugier',musik:'musik-verspielt_1',ton:tonliste(),szenen:[S0,S1,S2,S3,S4,S5,S6,S7,S8,S9,S10,S11,S12]};
